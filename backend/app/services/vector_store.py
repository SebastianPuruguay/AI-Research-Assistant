from functools import lru_cache

import chromadb

from app.config import settings
from app.services.chunker import TextChunk


COLLECTION_NAME = "research_documents"


@lru_cache(maxsize=1)
def get_collection():
    client = chromadb.PersistentClient(path=settings.chroma_db_path)
    return client.get_or_create_collection(name=COLLECTION_NAME)


def save_chunks(
    chunks: list[TextChunk],
    embeddings: list[list[float]],
    upload_id: str,
) -> int:
    if not chunks:
        return 0

    collection = get_collection()
    ids = []
    documents = []
    metadatas = []

    for chunk, embedding in zip(chunks, embeddings):
        chunk_id = f"{upload_id}-{chunk.metadata['chunk_index']}"
        metadata = {
            **chunk.metadata,
            "upload_id": upload_id,
            "embedding_dimensions": len(embedding),
        }

        ids.append(chunk_id)
        documents.append(chunk.text)
        metadatas.append(metadata)

    collection.add(
        ids=ids,
        documents=documents,
        metadatas=metadatas,
        embeddings=embeddings,
    )

    return len(ids)


def search_similar_chunks(
    question_embedding: list[float],
    top_k: int = 3,
) -> list[dict]:
    collection = get_collection()
    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"],
    )

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]
    ids = results.get("ids", [[]])[0]

    matches = []
    for chunk_id, document, metadata, distance in zip(
        ids,
        documents,
        metadatas,
        distances,
    ):
        matches.append(
            {
                "id": chunk_id,
                "text": document,
                "metadata": metadata,
                "distance": distance,
            }
        )

    return matches
