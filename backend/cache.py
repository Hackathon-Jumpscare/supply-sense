import json
import os
from pathlib import Path

from config import CACHE_DIR


def _ensure_cache_dir() -> None:
    Path(CACHE_DIR).mkdir(parents=True, exist_ok=True)


def _cache_path(hash_key: str) -> str:
    return os.path.join(CACHE_DIR, f"analysis_{hash_key}.json")


def get_cached(hash_key: str) -> dict | None:
    """Return cached analysis if it exists and is valid JSON."""
    path = _cache_path(hash_key)
    if not os.path.exists(path):
        return None
    try:
        with open(path, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return None


def save_cache(hash_key: str, data: dict) -> None:
    """Save analysis result keyed by CSV content hash."""
    _ensure_cache_dir()
    path = _cache_path(hash_key)
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def clear_other_caches(keep_hash: str) -> int:
    """Delete all cache files except the one matching keep_hash. Returns number deleted."""
    _ensure_cache_dir()
    keep_path = _cache_path(keep_hash)
    deleted = 0
    for p in Path(CACHE_DIR).glob("analysis_*.json"):
        if p.resolve() != Path(keep_path).resolve():
            p.unlink(missing_ok=True)
            deleted += 1
    return deleted


def get_latest_cache() -> dict | None:
    """Return the most recently modified cached analysis."""
    _ensure_cache_dir()
    cache_files = sorted(
        Path(CACHE_DIR).glob("analysis_*.json"),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    if not cache_files:
        return None
    try:
        with open(cache_files[0], "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return None