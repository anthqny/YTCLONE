from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from sqlmodel import SQLModel

from app.database import engine

from app.routers import users
from app.routers import videos
from app.routers import categories
from app.routers import comments

app = FastAPI(
    title="Streaming Video Platform API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)


app.include_router(users.router)
app.include_router(videos.router)
app.include_router(categories.router)
app.include_router(comments.router)


@app.get("/")
def root():
    return {
        "message": "Streaming API Running"
    }
