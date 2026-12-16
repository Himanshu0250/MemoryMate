from typing import List

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "MemoryMate"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Environment
    ENVIRONMENT: str = "development"

    # Security
    JWT_SECRET: str = "development-only-insecure-secret"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # Database
    MONGODB_URL: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "memorymate"

    # AI Engine Settings
    AI_PROVIDER: str = "gemma"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "gemma2:2b"

    # Open-weight Cloud API
    OPENWEIGHT_API_KEY: str = ""
    OPENWEIGHT_BASE_URL: str = "https://api.groq.com/openai/v1"
    OPENWEIGHT_MODEL: str = "gemma2-9b-it"

    # CORS
    CORS_ORIGINS: List[str] = ["*"]

    @model_validator(mode="after")
    def validate_production_settings(self):
        if self.ENVIRONMENT.lower() == "production":
            if len(self.JWT_SECRET) < 32 or self.JWT_SECRET == "development-only-insecure-secret":
                raise ValueError("A strong JWT_SECRET is required in production.")

            if "localhost" in self.MONGODB_URL or "127.0.0.1" in self.MONGODB_URL:
                raise ValueError("A production MongoDB URL is required.")

            if "*" in self.CORS_ORIGINS:
                raise ValueError("Wildcard CORS origins are not allowed in production.")

        return self

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()
