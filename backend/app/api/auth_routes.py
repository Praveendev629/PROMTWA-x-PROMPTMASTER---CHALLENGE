"""Authentication routes."""
from __future__ import annotations

import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..database import db
from ..security.auth import create_token, get_current_user, hash_password, verify_password
from .helpers import ok

router = APIRouter(prefix="/api/auth", tags=["auth"])

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class RegisterIn(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(min_length=1, max_length=120)


class LoginIn(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)


def _public_user(row: dict) -> dict:
    return {"id": row["id"], "email": row["email"], "name": row["name"], "role": row["role"]}


@router.post("/register")
def register(payload: RegisterIn):
    email = payload.email.strip().lower()
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="Invalid email address")
    if len(payload.password) < 8:
        raise HTTPException(status_code=422, detail="Password must be at least 8 characters")
    if db.query_one("SELECT id FROM users WHERE email = ?", (email,)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    user_id = db.new_id("USR")
    db.execute(
        "INSERT INTO users (id, email, name, role, password_hash, created_at) VALUES (?,?,?,?,?,?)",
        (user_id, email, payload.name.strip(), "user", hash_password(payload.password), db.utcnow()),
    )
    user = {"id": user_id, "email": email, "name": payload.name.strip(), "role": "user"}
    return ok({"token": create_token(user_id), "user": user})


@router.post("/login")
def login(payload: LoginIn):
    email = payload.email.strip().lower()
    row = db.query_one("SELECT * FROM users WHERE email = ?", (email,))
    if not row or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return ok({"token": create_token(row["id"]), "user": _public_user(row)})


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return ok({"user": _public_user(user)})
