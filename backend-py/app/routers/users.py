# persons.py
from fastapi import APIRouter, Depends, HTTPException, Query

from ..db import run
from ..deps import get_user_by_id, require_admin, require_user
from ..schemas import ProfileIn
from ..security import hash_password, verify_password

router = APIRouter(prefix="/users", tags=["users"])


@router.put("/me")
def update_me(body: ProfileIn, user: dict = Depends(require_user)):
    sent = body.model_fields_set
    props: dict = {}
    for f in ("display_name", "first_name", "last_name"):
        if f in sent and getattr(body, f) is not None:
            props[f] = getattr(body, f).strip()
    if "birthday" in sent:
        props["birthday"] = body.birthday.isoformat() if body.birthday else None
    if "avatar_base64" in sent:
        # хоосон утга эсвэл null -> зураг устгана (property null болно)
        props["avatar_base64"] = body.avatar_base64 or None

    if body.new_password:
        row = run("MATCH (u:User {id:$id}) RETURN u.hashed_password AS hp", id=user["id"])
        if not body.current_password or not verify_password(
            body.current_password, row[0]["hp"]
        ):
            raise HTTPException(400, "Одоогийн нууц үг буруу байна")
        props["hashed_password"] = hash_password(body.new_password)

    if props:
        run("MATCH (u:User {id:$id}) SET u += $props", id=user["id"], props=props)
    return get_user_by_id(user["id"])


@router.get("")
def list_users(
    q: str = "",
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    _: dict = Depends(require_admin),
):
    q = q.strip()
    where = """WHERE $q = '' OR any(f IN [u.username, u.display_name, u.email, u.first_name, u.last_name]
               WHERE f IS NOT NULL AND toLower(f) CONTAINS toLower($q))"""
    total = run(f"MATCH (u:User) {where} RETURN count(u) AS t", q=q)[0]["t"]
    rows = run(
        f"""
        MATCH (u:User) {where}
        RETURN u{{.id, .username, .email, .display_name, .first_name, .last_name,
                 .birthday, .created_at,
                 roles: [(u)-[:HAS_ROLE]->(r:Role) | r.name]}} AS user
        ORDER BY u.created_at SKIP $skip LIMIT $limit
        """,
        q=q, skip=(page - 1) * page_size, limit=page_size,
    )
    return {"items": [r["user"] for r in rows], "total": total, "page": page, "page_size": page_size}


@router.post("/{user_id}/roles/admin")
def grant_admin(user_id: str, _: dict = Depends(require_admin)):
    rows = run(
        """
        MATCH (u:User {id:$id})
        MERGE (r:Role {name:'admin'})
        MERGE (u)-[:HAS_ROLE]->(r)
        RETURN u.id AS id
        """,
        id=user_id,
    )
    if not rows:
        raise HTTPException(404, "Хэрэглэгч олдсонгүй")
    return get_user_by_id(user_id)


@router.delete("/{user_id}/roles/admin")
def revoke_admin(user_id: str, me: dict = Depends(require_admin)):
    if user_id == me["id"]:
        raise HTTPException(400, "Өөрийнхөө admin эрхийг хурааж болохгүй")
    run(
        "MATCH (:User {id:$id})-[h:HAS_ROLE]->(:Role {name:'admin'}) DELETE h",
        id=user_id,
    )
    user = get_user_by_id(user_id)
    if user is None:
        raise HTTPException(404, "Хэрэглэгч олдсонгүй")
    return user
