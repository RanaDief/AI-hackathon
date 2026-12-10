"""Environment-backed configuration with safe offline defaults."""
from dataclasses import dataclass
import os

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    # Environment variables can still be provided directly by the host.
    pass


@dataclass(frozen=True)
class Settings:
    llm_provider: str = "mock"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen3:4b"
    gemini_model: str = "gemini-2.5-flash"
    database_path: str = "data/hodhod.sqlite3"
    curriculum_path: str = "data/curriculum"
    chroma_path: str = "data/chroma"
    retrieval_threshold: float = 0.35
    diagnosis_confidence_threshold: float = 0.65
    request_timeout_seconds: float = 20.0
    max_attempts: int = 3
    web_host: str = "127.0.0.1"
    web_port: int = 8000

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            llm_provider=os.getenv("LLM_PROVIDER", "mock").lower(),
            ollama_base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434"),
            ollama_model=os.getenv("OLLAMA_MODEL", "qwen3:4b"),
            gemini_model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            database_path=os.getenv("DATABASE_PATH", "data/hodhod.sqlite3"),
            curriculum_path=os.getenv("CURRICULUM_PATH", "data/curriculum"),
            chroma_path=os.getenv("CHROMA_PATH", "data/chroma"),
            retrieval_threshold=float(os.getenv("RETRIEVAL_THRESHOLD", "0.35")),
            diagnosis_confidence_threshold=float(os.getenv("DIAGNOSIS_CONFIDENCE_THRESHOLD", "0.65")),
            request_timeout_seconds=float(os.getenv("REQUEST_TIMEOUT_SECONDS", "20")),
            max_attempts=int(os.getenv("MAX_ATTEMPTS", "3")),
            web_host=os.getenv("WEB_HOST", "127.0.0.1"),
            web_port=int(os.getenv("WEB_PORT", "8000")),
        )


settings = Settings.from_env()
