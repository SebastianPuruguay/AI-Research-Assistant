from uuid import uuid4

import chromadb
from llama_index.core import Document, Settings, StorageContext, VectorStoreIndex
from llama_index.core.node_parser import SentenceSplitter
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.vector_stores.chroma import ChromaVectorStore

from app.config import settings
from app.services.llm import answer_with_context


def configure_llamaindex() -> None:
    Settings.embed_model = HuggingFaceEmbedding(
        model_name="sentence-transformers/all-MiniLM-L6-v2"
    )
    Settings.node_parser = SentenceSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
    )


def get_llamaindex_vector_store() -> ChromaVectorStore:
    chroma_client = chromadb.PersistentClient(path=settings.chroma_db_path)
    chroma_collection = chroma_client.get_or_create_collection(
        settings.llamaindex_collection_name
    )
    return ChromaVectorStore(chroma_collection=chroma_collection)


def build_index_from_pages(pages: list[dict], document_name: str) -> dict:
    configure_llamaindex()
    upload_id = str(uuid4())

    documents = [
        Document(
            text=page["text"],
            metadata={
                "document_name": document_name,
                "page": page["page"],
                "upload_id": upload_id,
            },
        )
        for page in pages
    ]

    vector_store = get_llamaindex_vector_store()
    storage_context = StorageContext.from_defaults(vector_store=vector_store)

    nodes = Settings.node_parser.get_nodes_from_documents(documents)
    VectorStoreIndex(
        nodes,
        storage_context=storage_context,
        show_progress=False,
    )

    return {
        "upload_id": upload_id,
        "documents_count": len(documents),
        "indexed_nodes_count": len(nodes),
    }


def query_index(question: str, top_k: int = 3) -> dict:
    configure_llamaindex()

    vector_store = get_llamaindex_vector_store()
    index = VectorStoreIndex.from_vector_store(vector_store=vector_store)
    retriever = index.as_retriever(similarity_top_k=top_k)
    source_nodes = retriever.retrieve(question)

    if not source_nodes:
        raise ValueError("No hay chunks guardados en el indice de LlamaIndex. Sube un PDF primero.")

    retrieved_chunks = []
    matches = []

    for source_node in source_nodes:
        metadata = source_node.node.metadata
        text = source_node.node.get_content()

        retrieved_chunks.append(
            {
                "text": text,
                "score": source_node.score,
                "metadata": metadata,
            }
        )

        matches.append(
            {
                "text": text,
                "metadata": metadata,
                "distance": source_node.score,
            }
        )

    llm_result = answer_with_context(question, matches)

    return {
        "answer": llm_result["answer"],
        "sources": llm_result["sources"],
        "retrieved_chunks": retrieved_chunks,
        "formatted": llm_result["formatted"],
    }
