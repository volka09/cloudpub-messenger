from fastapi import APIRouter, Depends
from ..auth import get_current_user
from ..utils.rtc_rooms import rooms

router = APIRouter(prefix="/api/signaling", tags=["signaling"])

@router.post("/offer/{room_id}")
def post_offer(room_id: str, body: dict, current=Depends(get_current_user)):
    rooms.add_offer(room_id, {"from": current.id, "sdp": body})
    return {"status": "ok"}

@router.post("/answer/{room_id}")
def post_answer(room_id: str, body: dict, current=Depends(get_current_user)):
    rooms.add_answer(room_id, {"from": current.id, "sdp": body})
    return {"status": "ok"}

@router.post("/candidate/{room_id}")
def post_candidate(room_id: str, body: dict, current=Depends(get_current_user)):
    rooms.add_candidate(room_id, {"from": current.id, "candidate": body})
    return {"status": "ok"}

@router.get("/room/{room_id}")
def get_room(room_id: str, current=Depends(get_current_user)):
    return rooms.get(room_id)
