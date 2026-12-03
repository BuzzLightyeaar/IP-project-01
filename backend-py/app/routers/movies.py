# movies.py
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query

from ..db import run, write_tx
from ..deps import current_user_optional, require_admin, require_user
from ..schemas import MovieIn, RatingIn 

router = APIRouter(prefix="/movies", tags=["movies"])

PERSON = ".id, .name, .born, .born_date, .picture_url"

SORTS = {
    "imdb_desc": "coalesce(m.imdb_rating, -1) DESC, m.title",
    "imdb_asc": "coalesce(m.imdb_rating, 99) ASC, m.title",
    "user_desc": "coalesce(avg_rating, -1) DESC, m.title",
    "released_desc": "coalesce(m.released, 0) DESC, m.title",
    "title": "m.title",
}

LIST_BASE = """
MATCH (m:Movie)
WHERE ($q = '' OR toLower(m.title) CONTAINS toLower($q))
  AND ($min_imdb IS NULL OR coalesce(m.imdb_rating, 0) >= $min_imdb)
  AND ($actor = ''    OR EXISTS { MATCH (a:Person)-[:ACTED_IN]->(m)  WHERE toLower(a.name) CONTAINS toLower($actor) })
  AND ($director = '' OR EXISTS { MATCH (d:Person)-[:DIRECTED]->(m) WHERE toLower(d.name) CONTAINS toLower($director) })
  AND ($producer = '' OR EXISTS { MATCH (d:Person)-[:PRODUCED]->(m) WHERE toLower(d.name) CONTAINS toLower($producer) })
  AND ($writer = ''   OR EXISTS { MATCH (d:Person)-[:WROTE]->(m)    WHERE toLower(d.name) CONTAINS toLower($writer) })
  AND (size($genre_ids) = 0 OR (
        ($genre_mode = 'all' AND all(gid IN $genre_ids WHERE EXISTS { MATCH (m)-[:HAS_GENRE]->(:Genre {id: gid}) }))
     OR ($genre_mode = 'any' AND any(gid IN $genre_ids WHERE EXISTS { MATCH (m)-[:HAS_GENRE]->(:Genre {id: gid}) }))
  ))
WITH m, [(:User)-[rv:REVIEWED]->(m) | rv.rating] AS ratings
WITH m, ratings,
     CASE WHEN size(ratings) = 0 THEN null
          ELSE reduce(s = 0.0, x IN ratings | s + x) / size(ratings) END AS avg_rating
WHERE $min_user IS NULL OR coalesce(avg_rating, 0) >= $min_user
"""

DETAIL_QUERY = f"""
MATCH (m:Movie {{id:$id}})
RETURN m{{.id, .title, .released, .tagline, .imdb_rating,.trailer_url,
  pictures:  [(m)-[:HAS_PICTURE]->(p:MoviePicture) | p{{.id, .url, .is_main}}],
  cast:      [(a:Person)-[r:ACTED_IN]->(m) | a{{{PERSON}, roles: coalesce(r.roles, [])}}],
  directors: [(d:Person)-[:DIRECTED]->(m) | d{{{PERSON}}}],
  producers: [(d:Person)-[:PRODUCED]->(m) | d{{{PERSON}}}],
  writers:   [(d:Person)-[:WROTE]->(m) | d{{{PERSON}}}],
  genres:    [(m)-[:HAS_GENRE]->(g:Genre) | g{{.id, .name}}],
  reviews:   [(u:User)-[rv:REVIEWED]->(m) |
              {{user_id: u.id, user: u.display_name, rating: rv.rating, comment: rv.summary}}]
}} AS movie
"""


def _avg(values: list) -> float | None:
    values = [v for v in values if v is not None]
    return round(sum(values) / len(values), 1) if values else None


def _get_movie(movie_id: str, user: dict | None) -> dict:
    rows = run(DETAIL_QUERY, id=movie_id)
    if not rows:
        raise HTTPException(404, "Кино олдсонгүй")
    m = rows[0]["movie"]
    ratings = [r["rating"] for r in m["reviews"]]
    m["avg_rating"] = _avg(ratings)
    m["rating_count"] = len(ratings)
    m["my_rating"] = None
    if user:
        m["my_rating"] = next(
            (r for r in m["reviews"] if r["user_id"] == user["id"]), None
        )
    return m


@router.get("")
def list_movies(
    q: str = "",
    actor: str = "",
    director: str = "",
    producer: str = "",
    writer: str = "",
    min_imdb: float | None = None,
    min_user: float | None = None,
    sort: str = "imdb_desc",
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    genres: str = "",   
    genre_mode: str = "all",
):
    params = dict(
        q=q.strip(), actor=actor.strip(), director=director.strip(),
        producer=producer.strip(), writer=writer.strip(),
        min_imdb=min_imdb, min_user=min_user,
        genre_ids=[g for g in genres.split(",") if g],
        genre_mode="any" if genre_mode == "any" else "all",
    )
    order = SORTS.get(sort, SORTS["imdb_desc"])  # whitelist

    total = run(LIST_BASE + "RETURN count(m) AS total", **params)[0]["total"]

    rows = run(
        LIST_BASE
        + f"""
        ORDER BY {order}
        SKIP $skip LIMIT $limit
        RETURN m{{.id, .title, .released, .tagline, .imdb_rating,
          pictures:  [(m)-[:HAS_PICTURE]->(p:MoviePicture) | p{{.id, .url, .is_main}}],
          genres:    [(m)-[:HAS_GENRE]->(g:Genre) | g{{.id, .name}}],
          directors: [(d:Person)-[:DIRECTED]->(m) | d.name],
          producers: [(d:Person)-[:PRODUCED]->(m) | d.name],
          writers:   [(d:Person)-[:WROTE]->(m) | d.name],
          cast:      [(a:Person)-[r:ACTED_IN]->(m) |
                      {{actor: a.name, actor_id: a.id, roles: coalesce(r.roles, [])}}][0..8]
        }} AS movie, avg_rating, size(ratings) AS rating_count
        """,
        **params, skip=(page - 1) * page_size, limit=page_size,
    )
    items = []
    for r in rows:
        m = r["movie"]
        m["avg_rating"] = round(r["avg_rating"], 1) if r["avg_rating"] is not None else None
        m["rating_count"] = r["rating_count"]
        items.append(m)
    return {"items": items, "total": total, "page": page, "page_size": page_size}


@router.get("/{movie_id}")
def get_movie(movie_id: str, user: dict | None = Depends(current_user_optional)):
    return _get_movie(movie_id, user)


def _save(tx, movie_id: str, body: MovieIn):
    tx.run(
        """
        MERGE (m:Movie {id:$id})
        SET m.title=$title, m.released=$released, m.tagline=$tagline,
            m.imdb_rating=$imdb, m.trailer_url=$trailer
        """,
        id=movie_id,
        title=body.title.strip(),
        released=body.released,
        tagline=(body.tagline or "").strip() or None,
        trailer=body.trailer_url,
        imdb=body.imdb_rating,
    )
    # зураг болон холбоосуудыг шинэчилж дахин үүсгэнэ
    tx.run(
        "MATCH (:Movie {id:$id})-[:HAS_PICTURE]->(p:MoviePicture) DETACH DELETE p",
        id=movie_id,
    )
    tx.run(
        """
        MATCH (:Person)-[r:ACTED_IN|DIRECTED|PRODUCED|WROTE]->(:Movie {id:$id})
        DELETE r
        """,
        id=movie_id,
    )
    tx.run("MATCH (:Movie {id:$id})-[r:HAS_GENRE]->(:Genre) DELETE r", id=movie_id)
    if body.genre_ids:
        tx.run(
            """
            MATCH (m:Movie {id:$id})
            UNWIND $gids AS gid
            MATCH (g:Genre {id: gid})
            MERGE (m)-[:HAS_GENRE]->(g)
            """,
            id=movie_id, gids=list(dict.fromkeys(body.genre_ids)),
        )
    pics = [p.model_dump() for p in body.pictures]
    if pics:
        main_idx = next((i for i, p in enumerate(pics) if p["is_main"]), 0)
        for i, p in enumerate(pics):
            p["is_main"] = i == main_idx
            p["pid"] = str(uuid.uuid4())
        tx.run(
            """
            MATCH (m:Movie {id:$id})
            UNWIND $pics AS pic
            CREATE (m)-[:HAS_PICTURE]->(:MoviePicture {id: pic.pid, url: pic.url, is_main: pic.is_main})
            """,
            id=movie_id,
            pics=pics,
        )

    if body.cast:
        tx.run(
            """
            MATCH (m:Movie {id:$id})
            UNWIND $cast AS c
            MATCH (p:Person {id: c.person_id})
            CREATE (p)-[:ACTED_IN {roles: c.roles}]->(m)
            """,
            id=movie_id,
            cast=[{"person_id": c.person_id, "roles": [r for r in c.roles if r]} for c in body.cast],
        )
    for rel, ids in (
        ("DIRECTED", body.directors),
        ("PRODUCED", body.producers),
        ("WROTE", body.writers),
    ):
        if ids:
            tx.run(
                f"""
                MATCH (m:Movie {{id:$id}})
                UNWIND $ids AS pid
                MATCH (p:Person {{id: pid}})
                MERGE (p)-[:{rel}]->(m)
                """,
                id=movie_id,
                ids=list(dict.fromkeys(ids)),
            )


@router.post("", status_code=201)
def create_movie(body: MovieIn, admin: dict = Depends(require_admin)):
    movie_id = str(uuid.uuid4())
    write_tx(lambda tx: _save(tx, movie_id, body))
    return _get_movie(movie_id, admin)


@router.put("/{movie_id}")
def update_movie(movie_id: str, body: MovieIn, admin: dict = Depends(require_admin)):
    if not run("MATCH (m:Movie {id:$id}) RETURN m.id AS id", id=movie_id):
        raise HTTPException(404, "Кино олдсонгүй")
    write_tx(lambda tx: _save(tx, movie_id, body))
    return _get_movie(movie_id, admin)


@router.delete("/{movie_id}", status_code=204)
def delete_movie(movie_id: str, _: dict = Depends(require_admin)):
    run(
        """
        MATCH (m:Movie {id:$id})
        OPTIONAL MATCH (m)-[:HAS_PICTURE]->(p:MoviePicture)
        DETACH DELETE p, m
        """,
        id=movie_id,
    )


@router.put("/{movie_id}/rating")
def rate_movie(movie_id: str, body: RatingIn, user: dict = Depends(require_user)):
    rows = run(
        """
        MATCH (u:User {id:$uid}), (m:Movie {id:$mid})
        MERGE (u)-[r:REVIEWED]->(m)
        SET r.rating = $rating, r.summary = $comment, r.updated_at = toString(datetime())
        RETURN m.id AS id
        """,
        uid=user["id"],
        mid=movie_id,
        rating=body.rating,
        comment=(body.comment or "").strip() or None,
    )
    if not rows:
        raise HTTPException(404, "Кино олдсонгүй")
    return _get_movie(movie_id, user)


@router.delete("/{movie_id}/rating")
def remove_rating(movie_id: str, user: dict = Depends(require_user)):
    run(
        "MATCH (:User {id:$uid})-[r:REVIEWED]->(:Movie {id:$mid}) DELETE r",
        uid=user["id"],
        mid=movie_id,
    )
    return _get_movie(movie_id, user)
