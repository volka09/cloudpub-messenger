import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
    DB_PORT = int(os.getenv("DB_PORT", "3306"))
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "messenger_db")

    JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
    JWT_EXPIRES_MINUTES = int(os.getenv("JWT_EXPIRES_MINUTES", "43200"))

    # CloudPub базовый URL
    BASE_URL = os.getenv("BASE_URL", "https://wwwww.cloudpub.ru")

settings = Settings()
