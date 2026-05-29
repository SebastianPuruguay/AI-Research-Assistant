import httpx
from openai import OpenAI

from app.config import settings


def build_context(matches: list[dict]) -> str:
    context_parts = []

    for index, match in enumerate(matches, start=1):
        metadata = match["metadata"]
        source = f"{metadata['document_name']}, página {metadata['page']}"
        context_parts.append(f"[Fuente {index}: {source}]\n{match['text']}")

    return "\n\n".join(context_parts)


def build_sources(matches: list[dict]) -> list[str]:
    seen = set()
    sources = []

    for match in matches:
        metadata = match["metadata"]
        source = f"{metadata['document_name']}, página {metadata['page']}"

        if source not in seen:
            sources.append(source)
            seen.add(source)

    return sources


def answer_with_context(question: str, matches: list[dict]) -> dict:
    context = build_context(matches)
    sources = build_sources(matches)

    prompt = f"""
Responde la pregunta usando solamente el contexto proporcionado.
Si el contexto no contiene informacion suficiente, dilo claramente.
No inventes datos.

Contexto:
{context}

Pregunta:
{question}
""".strip()

    answer = generate_answer(prompt)
    formatted_sources = "\n".join(f"- {source}" for source in sources)

    return {
        "answer": answer,
        "sources": sources,
        "formatted": f"Respuesta:\n{answer}\n\nFuentes:\n{formatted_sources}",
    }


def generate_answer(prompt: str) -> str:
    provider = settings.llm_provider.lower()

    if provider == "ollama":
        return generate_with_ollama(prompt)

    if provider == "openai":
        return generate_with_openai(prompt)

    raise ValueError("LLM_PROVIDER debe ser 'ollama' u 'openai'.")


def generate_with_ollama(prompt: str) -> str:
    url = f"{settings.ollama_base_url.rstrip('/')}/api/generate"
    payload = {
        "model": settings.ollama_model,
        "prompt": (
            "Eres un asistente de investigacion. Responde en espanol de forma clara, "
            "breve y usando solamente el contexto proporcionado.\n\n"
            f"{prompt}"
        ),
        "stream": False,
    }

    try:
        response = httpx.post(url, json=payload, timeout=120)
        response.raise_for_status()
    except httpx.HTTPError as exc:
        raise ValueError(
            "No se pudo conectar con Ollama. Verifica que este corriendo en "
            f"{settings.ollama_base_url} y que el modelo {settings.ollama_model} este instalado."
        ) from exc

    data = response.json()
    return data.get("response", "").strip()


def generate_with_openai(prompt: str) -> str:
    if not settings.openai_api_key:
        raise ValueError("Falta configurar OPENAI_API_KEY en backend/.env.")

    client = OpenAI(api_key=settings.openai_api_key)
    response = client.responses.create(
        model=settings.openai_model,
        instructions="Eres un asistente de investigacion. Responde en espanol de forma clara y breve.",
        input=prompt,
    )

    return response.output_text.strip()
