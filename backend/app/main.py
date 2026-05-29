from fastapi import FastAPI

from app.api.documentos import router as documentos_router


app = FastAPI(title="AI Research Assistant")
app.include_router(documentos_router)


@app.get("/")
def read_root():
    return {"message": "AI Research Assistant API"}
