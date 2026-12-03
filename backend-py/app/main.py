from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from . import config, db
from .routers import auth, movies, persons, users ,genres


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    db.close()


app = FastAPI(title="Movie API", lifespan=lifespan)

app.add_middleware(
    SessionMiddleware,
    secret_key=config.SESSION_SECRET,
    max_age=60 * 60 * 24 * 7,
    same_site="lax",
    https_only=config.COOKIE_SECURE,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[config.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(persons.router)
app.include_router(movies.router)
app.include_router(genres.router)


@app.get("/")
def root():
    return {"status": "running", "service": "Movie API", "docs": "/docs"}


@app.get("/health")
def health():
    info = {
        "uri": config.NEO4J_URI,
        "user": config.NEO4J_USER,
        "database": config.NEO4J_DATABASE,
    }
    try:
        db.run("RETURN 1 AS ok")
        return {"status": "running", "database": "connected", **info}
    except Exception as e:
        return {"status": "running", "database": "error", "detail": str(e), **info}
