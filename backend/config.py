import os
from dotenv import load_dotenv

load_dotenv()

OLLAMA_URL = os.getenv("OLLAMA_HOST", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b")
OPENAI_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

OLLAMA_TIMEOUT = max(60.0, float(os.getenv("OLLAMA_TIMEOUT", "600")))
OPENAI_TIMEOUT = max(60.0, float(os.getenv("OPENAI_TIMEOUT", "300")))

MAX_UPLOAD_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", str(5 * 1024 * 1024)))

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")
CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", "cache")