import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.staticfiles import StaticFiles
from sqlalchemy import text

from .db import engine, Base
from .routers.users import router as users_router
from .routers.friends import router as friends_router
from .routers.chats import router as chats_router
from .routers.signaling import router as signaling_router

app = FastAPI(title="CloudPub Messenger")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # разрешаем запросы с любого источника
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def init_db():
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        conn.execute(text("SET NAMES utf8mb4;"))

init_db()

app.include_router(users_router)
app.include_router(friends_router)
app.include_router(signaling_router)
app.include_router(chats_router)

FRONTEND_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "..", "frontend")
app.mount("/", StaticFiles(directory=FRONTEND_PATH, html=True), name="static")

# Добавляем блок запуска на порт 80
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=80, reload=True)
