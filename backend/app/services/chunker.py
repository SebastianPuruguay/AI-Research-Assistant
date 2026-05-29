from dataclasses import dataclass


@dataclass
class TextChunk:
    text: str
    metadata: dict


def split_text_with_overlap(text: str, chunk_size: int, chunk_overlap: int) -> list[str]:
    if chunk_size <= 0:
        raise ValueError("chunk_size debe ser mayor que 0.")

    if chunk_overlap < 0:
        raise ValueError("chunk_overlap no puede ser negativo.")

    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap debe ser menor que chunk_size.")

    clean_text = " ".join(text.split())
    if not clean_text:
        return []

    chunks = []
    start = 0
    text_length = len(clean_text)

    while start < text_length:
        end = start + chunk_size
        chunks.append(clean_text[start:end])

        if end >= text_length:
            break

        start = end - chunk_overlap

    return chunks


def create_chunks_from_pages(
    pages: list[dict],
    document_name: str,
    chunk_size: int,
    chunk_overlap: int,
) -> list[TextChunk]:
    chunks = []
    chunk_index = 0

    for page in pages:
        page_chunks = split_text_with_overlap(
            page["text"],
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
        )

        for page_chunk_index, text in enumerate(page_chunks):
            chunks.append(
                TextChunk(
                    text=text,
                    metadata={
                        "document_name": document_name,
                        "page": page["page"],
                        "chunk_index": chunk_index,
                        "page_chunk_index": page_chunk_index,
                    },
                )
            )
            chunk_index += 1

    return chunks
