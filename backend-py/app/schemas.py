from datetime import date
from typing import Optional

from pydantic import BaseModel, EmailStr, Field, field_validator 
import re
from pydantic import field_validator

YT_RE = re.compile(
    r"^https?://(www\.|m\.)?(youtube\.com/(watch\?.*v=|embed/|shorts/)|youtu\.be/)[\w-]{11}"
)


class RegisterIn(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    email: EmailStr
    password: str = Field(min_length=4, max_length=72)
    display_name: str = Field(min_length=1, max_length=64)
    first_name: str = Field(min_length=1, max_length=64)
    last_name: str = Field(min_length=1, max_length=64)
    birthday: Optional[date] = None


class LoginIn(BaseModel):
    identifier: str
    password: str


class ForgotPasswordIn(BaseModel):
    username: str
    email: str
    new_password: str = Field(min_length=4, max_length=72)


class ProfileIn(BaseModel):
    display_name: Optional[str] = Field(default=None, min_length=1, max_length=64)
    first_name: Optional[str] = Field(default=None, min_length=1, max_length=64)
    last_name: Optional[str] = Field(default=None, min_length=1, max_length=64)
    birthday: Optional[date] = None
    avatar_base64: Optional[str] = Field(default=None, max_length=1_500_000)
    current_password: Optional[str] = None
    new_password: Optional[str] = Field(default=None, min_length=4, max_length=72)


class PersonIn(BaseModel):
    name: str = Field(min_length=1, max_length=128)
    born_date: Optional[date] = None
    born: Optional[int] = Field(default=None, ge=1500, le=2100)
    picture_url: Optional[str] = None


class PictureIn(BaseModel):
    url: str
    is_main: bool = False

    @field_validator("url")
    @classmethod
    def check_url(cls, v: str) -> str:
        v = v.strip()
        if not v.startswith(("http://", "https://")):
            raise ValueError("Зургийн холбоос http:// эсвэл https:// -ээр эхлэх ёстой")
        return v


class CastIn(BaseModel):
    person_id: str
    roles: list[str] = []


class MovieIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    released: int = Field(ge=1850, le=2100)
    tagline: Optional[str] = None
    imdb_rating: Optional[float] = Field(default=None, ge=0, le=10)
    pictures: list[PictureIn] = []
    cast: list[CastIn] = []
    directors: list[str] = []
    producers: list[str] = []
    writers: list[str] = []
    genre_ids: list[str] = []
    trailer_url: str | None = None

    @field_validator("trailer_url")
    @classmethod
    def check_trailer(cls, v):
        v = (v or "").strip()
        if not v:
            return None
        if not YT_RE.match(v):
            raise ValueError("YouTube холбоос буруу байна")
        return v


class RatingIn(BaseModel):
    rating: int = Field(ge=1, le=10)
    comment: Optional[str] = Field(default=None, max_length=1000)
