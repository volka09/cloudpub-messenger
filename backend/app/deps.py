from sqlalchemy.orm import Session
from .db import SessionLocal

def get_db_dep() -> Session:
    db = SessionLocal()
    try:
        return db
    finally:
        db.close()
