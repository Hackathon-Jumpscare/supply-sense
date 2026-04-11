import httpx

from config import OLLAMA_URL, OLLAMA_MODEL, OLLAMA_TIMEOUT, OPENAI_KEY, OPENAI_MODEL, OPENAI_TIMEOUT


def use_openai() -> bool:
    return bool(OPENAI_KEY)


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
    timeout = httpx.Timeout(OLLAMA_TIMEOUT, connect=min(60.0, OLLAMA_TIMEOUT))
    async with httpx.AsyncClient(timeout=timeout) as client:
        r = await client.post(
            f"{OLLAMA_URL.rstrip('/')}/api/chat",
            json={
                "model": OLLAMA_MODEL,
                "messages": messages,
                "stream": False,
                "options": {
                    "repeat_penalty": 1.18,
                    "temperature": 0.3,
                },
            },
        )
        r.raise_for_status()
        data = r.json()
        return (data.get("message") or {}).get("content", "").strip()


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