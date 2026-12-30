from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ROOT / ".env", extra="ignore"
    )

    llm_api_key: str = ""
    allowed_origins: str = "http://localhost:5173"
    data_db_path: str = "data/processed/transactions.db"

    @property
    def db_file(self) -> Path:
        p = Path(self.data_db_path)
        return p if p.is_absolute() else ROOT / p

    @property
    def origins(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


settings = Settings()