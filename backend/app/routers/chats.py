from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import Dict, Set
import jwt

from ..db import get_db
from ..models import Message, User
from ..config import settings

router = APIRouter(prefix="/ws", tags=["chat"])

connections: Dict[str, Set[WebSocket]] = {}

def chat_key(u1: int, u2: int) -> str:
    return f"{min(u1,u2)}-{max(u1,u2)}"

@router.websocket("/chat/{other_user_id}")
async def chat_ws(websocket: WebSocket, other_user_id: int, db: Session = Depends(get_db)):
    await websocket.accept()
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=4001)
        return
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        user_id = int(payload["sub"])
    except Exception:
        await websocket.close(code=4003)
        return

    other = db.query(User).filter(User.id == other_user_id).first()
    if not other:
        await websocket.close(code=4004)
        return

    key = chat_key(user_id, other_user_id)
    connections.setdefault(key, set()).add(websocket)

    try:
        while True:
            data = await websocket.receive_text()
            msg = Message(chat_key=key, sender_id=user_id, content=data)
            db.add(msg)
            db.commit()
            db.refresh(msg)
            dead = set()
            for conn in connections.get(key, set()):
                try:
                    await conn.send_json({
                        "id": msg.id,
                        "sender_id": msg.sender_id,
                        "content": msg.content,
                        "created_at": msg.created_at.isoformat()
                    })
                except Exception:
                    dead.add(conn)
            for d in dead:
                connections[key].discard(d)
    except WebSocketDisconnect:
        connections.get(key, set()).discard(websocket)
