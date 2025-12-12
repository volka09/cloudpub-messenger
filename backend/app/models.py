from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from .db import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    password_hash = Column(String(128), nullable=False)
    display_name = Column(String(128), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Явно указываем foreign_keys, чтобы убрать двусмысленность
    friends = relationship(
        "Friend",
        back_populates="owner",
        cascade="all, delete-orphan",
        foreign_keys="Friend.owner_id"
    )


class Friend(Base):
    __tablename__ = "friends"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    friend_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    confirmed = Column(Boolean, default=True)

    # Явно указываем foreign_keys для каждой связи
    owner = relationship(
        "User",
        foreign_keys=[owner_id],
        back_populates="friends"
    )
    friend = relationship(
        "User",
        foreign_keys=[friend_user_id]
    )

    __table_args__ = (UniqueConstraint("owner_id", "friend_user_id", name="_owner_friend_uc"),)


class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True)
    chat_key = Column(String(128), index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
