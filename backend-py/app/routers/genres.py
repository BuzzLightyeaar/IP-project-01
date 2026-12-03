import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..db import run
from ..deps import require_admin

router = APIRouter(prefix="/genres", tags=["genres"])


class GenreIn(BaseModel):
    name: str = Field(min_length=1, max_length=40)


@router.get("")
def list_genres():
    rows = run(
        """
        MATCH (g:Genre)
        RETURN g{.id, .name, movie_count: COUNT { (g)<-[:HAS_GENRE]-(:Movie) }} AS g
        ORDER BY g.name
        """
    )
    return [r["g"] for r in rows]


@router.post("", status_code=201)
def create_genre(body: GenreIn, _: dict = Depends(require_admin)):
    name = body.name.strip()
    if run("MATCH (g:Genre) WHERE toLower(g.name) = toLower($n) RETURN g.id", n=name):
        raise HTTPException(400, "Энэ төрөл бүртгэгдсэн байна")
    rows = run(
        "CREATE (g:Genre {id:$id, name:$n}) RETURN g{.id, .name, movie_count: 0} AS g",
        id=str(uuid.uuid4()), n=name,
    )
    return rows[0]["g"]


@router.delete("/{genre_id}", status_code=204)
def delete_genre(genre_id: str, _: dict = Depends(require_admin)):
    run("MATCH (g:Genre {id:$id}) DETACH DELETE g", id=genre_id)