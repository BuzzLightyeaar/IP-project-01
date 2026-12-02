# persons.py
from fastapi import APIRouter, Depends, HTTPException, Query

from ..db import run
from ..deps import require_admin
from ..schemas import PersonIn

router = APIRouter(prefix="/persons", tags=["persons"])

LITE = ".id, .name, .born, .born_date, .picture_url"


def _props(body: PersonIn) -> dict:
    born = body.born_date.year if body.born_date else body.born
    return {
        "name": body.name.strip(),
        "born_date": body.born_date.isoformat() if body.born_date else None,
        "born": born,
        "picture_url": (body.picture_url or "").strip() or None,
    }


@router.get("")
def search_persons(
    q: str = "",
    page: int = Query(1, ge=1),
    page_size: int = Query(24, ge=1, le=200),
):
    q = q.strip()
    where = "WHERE $q = '' OR toLower(p.name) CONTAINS toLower($q)"
    total = run(f"MATCH (p:Person) {where} RETURN count(p) AS t", q=q)[0]["t"]
    rows = run(
        f"""
        MATCH (p:Person) {where}
        RETURN p{{{LITE}}} AS p ORDER BY p.name SKIP $skip LIMIT $limit
        """,
        q=q, skip=(page - 1) * page_size, limit=page_size,
    )
    return {"items": [r["p"] for r in rows], "total": total, "page": page, "page_size": page_size}


@router.get("/{person_id}")
def get_person(person_id: str):
    rows = run(
        f"""
        MATCH (p:Person {{id:$id}})
        RETURN p{{{LITE},
          acted:    [(p)-[r:ACTED_IN]->(m:Movie) | m{{.id, .title, .released, roles: coalesce(r.roles, [])}}],
          directed: [(p)-[:DIRECTED]->(m:Movie) | m{{.id, .title, .released}}],
          produced: [(p)-[:PRODUCED]->(m:Movie) | m{{.id, .title, .released}}],
          wrote:    [(p)-[:WROTE]->(m:Movie) | m{{.id, .title, .released}}]
        }} AS p
        """,
        id=person_id,
    )
    if not rows:
        raise HTTPException(404, "Хүн олдсонгүй")
    return rows[0]["p"]


@router.post("", status_code=201)
def create_person(body: PersonIn, _: dict = Depends(require_admin)):
    rows = run(
        f"""
        CREATE (p:Person {{id: randomUUID()}})
        SET p += $props
        RETURN p{{{LITE}}} AS p
        """,
        props=_props(body),
    )
    return rows[0]["p"]


@router.put("/{person_id}")
def update_person(person_id: str, body: PersonIn, _: dict = Depends(require_admin)):
    rows = run(
        f"""
        MATCH (p:Person {{id:$id}})
        SET p += $props
        RETURN p{{{LITE}}} AS p
        """,
        id=person_id,
        props=_props(body),
    )
    if not rows:
        raise HTTPException(404, "Хүн олдсонгүй")
    return rows[0]["p"]
