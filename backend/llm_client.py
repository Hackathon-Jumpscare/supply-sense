import logging

import httpx

from config import OLLAMA_URL, OLLAMA_MODEL, OLLAMA_TIMEOUT, OPENAI_KEY, OPENAI_MODEL, OPENAI_TIMEOUT

logger = logging.getLogger(__name__)


def use_openai() -> bool:
    return bool(OPENAI_KEY)


async def _resolve_ollama_model() -> str:
    """If OLLAMA_MODEL is empty, auto-detect from Ollama's local model list."""
    if OLLAMA_MODEL:
        return OLLAMA_MODEL
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"{OLLAMA_URL.rstrip('/')}/api/tags")
            r.raise_for_status()
            models = r.json().get("models", [])
            if models:
                name = models[0]["name"]
                logger.info("Auto-detected Ollama model: %s", name)
                return name
    except Exception:
        pass
    raise RuntimeError(
        "No OLLAMA_MODEL set and could not auto-detect. "
        "Set OLLAMA_MODEL in .env or run `ollama pull <model>`."
    )


async def call_llm(messages: list[dict[str, str]]) -> tuple[str, str]:
    """Call LLM and return (response_text, source). Tries Ollama first, falls back to OpenAI."""
    if use_openai():
        try:
            return await _openai_chat(messages), "openai"
        except (httpx.ConnectError, httpx.HTTPStatusError):
            pass  # Fall through to Ollama

    try:
        return await _ollama_chat(messages), "ollama"
    except httpx.ConnectError:
        raise RuntimeError(
            f"Cannot reach Ollama at {OLLAMA_URL}. "
            "Start Ollama with `ollama serve` and pull a model with `ollama pull <model>`. "
            "Or set OPENAI_API_KEY in a .env file."
        )


async def _ollama_chat(messages: list[dict[str, str]]) -> str:
    model = await _resolve_ollama_model()
    logger.info("Calling Ollama at %s with model '%s'", OLLAMA_URL, model)
    timeout = httpx.Timeout(OLLAMA_TIMEOUT, connect=min(60.0, OLLAMA_TIMEOUT))
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            r = await client.post(
                f"{OLLAMA_URL.rstrip('/')}/api/chat",
                json={
                    "model": model,
                    "messages": messages,
                    "stream": False,
                    "options": {
                        "temperature": 0.3,
                    },
                },
            )
            r.raise_for_status()
            data = r.json()
            return (data.get("message") or {}).get("content", "").strip()
    except httpx.HTTPStatusError as e:
        raise RuntimeError(f"Ollama error ({e.response.status_code}): {e.response.text[:500]}") from e


async def _openai_chat(messages: list[dict[str, str]]) -> str:
    timeout = httpx.Timeout(OPENAI_TIMEOUT, connect=30.0)
    async with httpx.AsyncClient(timeout=timeout) as client:
        r = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": OPENAI_MODEL,
                "messages": messages,
                "temperature": 0.3,
            },
        )
        r.raise_for_status()
        data = r.json()
        return data["choices"][0]["message"]["content"].strip()
