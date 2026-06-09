from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

from app.config import settings
from app.services.chunker import create_chunks_from_pages
from app.services.embeddings import create_embeddings
from app.services.llamaindex_service import (
    build_index_from_pages,
    query_index,
)
from app.services.llm import answer_with_context
from app.services.pdf_extractor import extract_pages_from_pdf
from app.services.vector_store import save_chunks, search_similar_chunks


router = APIRouter(prefix="/documentos", tags=["documentos"])


class QuestionRequest(BaseModel):
    question: str = Field(..., min_length=1)
    top_k: int = Field(default=3, ge=1, le=10)


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="El archivo debe ser un PDF.")

    pdf_bytes = await file.read()

    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="El archivo PDF esta vacio.")

    try:
        pages = extract_pages_from_pdf(pdf_bytes)
        chunks = create_chunks_from_pages(
            pages=pages,
            document_name=file.filename or "documento.pdf",
            chunk_size=settings.chunk_size,
            chunk_overlap=settings.chunk_overlap,
        )
        embeddings = create_embeddings([chunk.text for chunk in chunks])
        upload_id = str(uuid4())
        stored_chunks = save_chunks(chunks, embeddings, upload_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    chunk_results = []
    for chunk in chunks:
        chunk_results.append(
            {
                "text": chunk.text,
                "metadata": chunk.metadata,
                "embedding_saved": True,
            }
        )

    return {
        "upload_id": upload_id,
        "filename": file.filename,
        "content_type": file.content_type,
        "pages": len(pages),
        "chunk_size": settings.chunk_size,
        "chunk_overlap": settings.chunk_overlap,
        "chunks_count": len(chunk_results),
        "stored_chunks": stored_chunks,
        "embedding_model": "sentence-transformers/all-MiniLM-L6-v2",
        "embedding_dimensions": len(embeddings[0]) if embeddings else 0,
        "chunks": chunk_results,
    }


@router.post("/preguntar")
def ask_question(request: QuestionRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="La pregunta no puede estar vacia.")

    try:
        question_embedding = create_embeddings([question])[0]
        matches = search_similar_chunks(
            question_embedding=question_embedding,
            top_k=request.top_k,
        )

        if not matches:
            raise HTTPException(
                status_code=404,
                detail="No hay chunks guardados para responder. Sube un PDF primero.",
            )

        llm_result = answer_with_context(question, matches)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "question": question,
        "top_k": request.top_k,
        "response": llm_result["formatted"],
        "answer": llm_result["answer"],
        "sources": llm_result["sources"],
        "matches": matches,
    }


@router.post("/llamaindex/upload")
async def upload_document_with_llamaindex(file: UploadFile = File(...)):
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="El archivo debe ser un PDF.")

    pdf_bytes = await file.read()

    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="El archivo PDF esta vacio.")

    try:
        pages = extract_pages_from_pdf(pdf_bytes)
        index_result = build_index_from_pages(
            pages=pages,
            document_name=file.filename or "documento.pdf",
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "message": "Indice creado con LlamaIndex.",
        "filename": file.filename,
        "pages": len(pages),
        "upload_id": index_result["upload_id"],
        "documents_count": index_result["documents_count"],
        "indexed_nodes_count": index_result["indexed_nodes_count"],
        "vector_index": "VectorStoreIndex",
        "query_engine": "index.as_query_engine()",
    }


@router.post("/llamaindex/preguntar")
def ask_question_with_llamaindex(request: QuestionRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="La pregunta no puede estar vacia.")

    try:
        result = query_index(question=question, top_k=request.top_k)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "question": question,
        "top_k": request.top_k,
        "response": result["formatted"],
        "answer": result["answer"],
        "sources": result["sources"],
        "retrieved_chunks": result["retrieved_chunks"],
    }
