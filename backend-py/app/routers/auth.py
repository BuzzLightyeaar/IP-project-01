from fastapi import APIRouter, Depends, HTTPException, Request

from ..db import run
from ..deps import get_user_by_id, require_user
from ..schemas import ForgotPasswordIn, LoginIn, RegisterIn
from ..security import hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
def register(body: RegisterIn, request: Request):
    username = body.username.strip().lower()
    email = body.email.strip().lower()
    exists = run(
        "MATCH (u:User) WHERE u.username = $username OR u.email = $email RETURN u.id AS id LIMIT 1",
        username=username,
        email=email,
    )
    if exists:
        raise HTTPException(409, "Нэвтрэх нэр эсвэл email аль хэдийн бүртгэлтэй байна")
    rows = run(
        """
        MERGE (r:Role {name:'member'})
        CREATE (u:User {
            id: randomUUID(), username:$username, email:$email,
            display_name:$display_name, first_name:$first_name, last_name:$last_name,
            hashed_password:$hp, birthday:$birthday, created_at: toString(datetime())
        })
        CREATE (u)-[:HAS_ROLE]->(r)
        RETURN u.id AS id
        """,
        username=username,
        email=email,
        display_name=body.display_name.strip(),
        first_name=body.first_name.strip(),
        last_name=body.last_name.strip(),
        hp=hash_password(body.password),
        birthday=body.birthday.isoformat() if body.birthday else None,
    )
    request.session["user_id"] = rows[0]["id"]
    return get_user_by_id(rows[0]["id"])


@router.post("/login")
def login(body: LoginIn, request: Request):
    ident = body.identifier.strip().lower()
    rows = run(
        """
        MATCH (u:User) WHERE u.username = $i OR u.email = $i
        RETURN u.id AS id, u.hashed_password AS hp LIMIT 1
        """,
        i=ident,
    )
    if not rows or not verify_password(body.password, rows[0]["hp"]):
        raise HTTPException(401, "Нэвтрэх нэр эсвэл нууц үг буруу байна")
    request.session["user_id"] = rows[0]["id"]
    return get_user_by_id(rows[0]["id"])


@router.post("/logout", status_code=204)
def logout(request: Request):
    request.session.clear()


@router.get("/me")
def me(user: dict = Depends(require_user)):
    return user


@router.post("/forgot-password")
def forgot_password(body: ForgotPasswordIn):
    rows = run(
        """
        MATCH (u:User {username:$username, email:$email})
        SET u.hashed_password = $hp
        RETURN u.id AS id
        """,
        username=body.username.strip().lower(),
        email=body.email.strip().lower(),
        hp=hash_password(body.new_password),
    )
    if not rows:
        raise HTTPException(404, "Нэвтрэх нэр болон email таарахгүй байна")
    return {"ok": True}
