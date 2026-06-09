from pathlib import Path

from pydantic_settings import BaseSettings


PROJECT_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    app_name: str = "AI Research Assistant"
    environment: str = "development"
    chunk_size: int = 800
    chunk_overlap: int = 100
    chroma_db_path: str = str(PROJECT_ROOT / "data" / "chroma")
    llm_provider: str = "ollama"
    ollama_model: str = "llama3.2:3b"
    ollama_base_url: str = "http://localhost:11434"
    llamaindex_collection_name: str = "llamaindex_documents"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    openai_api_key: str | None = None
    openai_model: str = "gpt-5.2"

    class Config:
        env_file = ".env"


settings = Settings()
