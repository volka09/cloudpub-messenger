from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import User, Friend
from ..schemas import FriendAdd
from ..auth import get_current_user

router = APIRouter(prefix="/api/friends", tags=["friends"])

@router.post("/add")
def add_friend(body: FriendAdd, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    friend = db.query(User).filter(User.username == body.friend_username).first()
    if not friend:
        raise HTTPException(status_code=404, detail="Friend not found")
    if db.query(Friend).filter(Friend.owner_id == current_user.id, Friend.friend_user_id == friend.id).first():
        raise HTTPException(status_code=400, detail="Already friends")
    relation = Friend(owner_id=current_user.id, friend_user_id=friend.id)
    db.add(relation)
    db.commit()
    return {"message": "Friend added"}

@router.get("/list")
def list_friends(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    friends = db.query(Friend).filter(Friend.owner_id == current_user.id).all()
    result = []
    for f in friends:
        friend_user = db.query(User).filter(User.id == f.friend_user_id).first()
        if friend_user:
            result.append({
                "friend_user_id": friend_user.id,
                "friend_username": friend_user.username,
                "display_name": friend_user.display_name
            })
    return result
