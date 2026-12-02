from fastapi import Depends, HTTPException, Request

from .db import run

USER_QUERY = """
MATCH (u:User {id:$id})
RETURN u{.id, .username, .email, .display_name, .first_name, .last_name,
         .birthday, .avatar_base64, .created_at,
         roles: [(u)-[:HAS_ROLE]->(r:Role) | r.name]} AS user
"""


def get_user_by_id(user_id: str) -> dict | None:
    rows = run(USER_QUERY, id=user_id)
    return rows[0]["user"] if rows else None


def current_user_optional(request: Request) -> dict | None:
    uid = request.session.get("user_id")
    if not uid:
        return None
    user = get_user_by_id(uid)
    if user is None:
        request.session.clear()
    return user


def require_user(user: dict | None = Depends(current_user_optional)) -> dict:
    if user is None:
        raise HTTPException(401, "Нэвтэрнэ үү")
    return user


def require_admin(user: dict = Depends(require_user)) -> dict:
    if "admin" not in user["roles"]:
        raise HTTPException(403, "Зөвхөн admin эрхтэй хэрэглэгч хийх боломжтой")
    return user
