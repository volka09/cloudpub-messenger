from pydantic import BaseModel

# Регистрация
class RegisterRequest(BaseModel):
    username: str
    password: str
    display_name: str

# Логин
class LoginRequest(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    id: int
    username: str
    display_name: str

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"

# Добавление друга
class FriendAdd(BaseModel):
    friend_username: str

class MessageIn(BaseModel):
    content: str

class MessageOut(BaseModel):
    id: int
    sender_id: int
    content: str
    created_at: str
