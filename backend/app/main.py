from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.documentos import router as documentos_router
from app.config import settings


app = FastAPI(title="AI Research Assistant")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in settings.cors_origins.split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(documentos_router)


@app.get("/")
def read_root():
    return {"message": "AI Research Assistant API"}
