from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "RoadGuard India API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000", "*"]
    DATABASE_URL: str = "sqlite:///./roadguard_demo.db"
    SECRET_KEY: str = "supersecret_hackathon_demo_key_32chars"
    DEMO_MODE: bool = True

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
