# AI Research Assistant

Backend para subir documentos PDF, dividirlos en fragmentos, guardar embeddings en Chroma y hacer preguntas usando un LLM local con Ollama. El objetivo del proyecto es construir un asistente de investigacion capaz de responder usando el contenido de los documentos y mostrar las fuentes utilizadas.

Meta de la semana:

```text
Puedo subir un PDF y hacerle preguntas con citas.
```

## Que Hace

El proyecto implementa un flujo RAG:

```text
PDF
-> extraccion de texto
-> division en chunks
-> embeddings
-> almacenamiento en Chroma
-> pregunta del usuario
-> recuperacion de chunks relevantes
-> respuesta con LLM
-> fuentes
```

Componentes principales:

- FastAPI: API backend.
- pypdf: extraccion de texto desde PDFs.
- sentence-transformers: embeddings locales.
- Chroma DB: base de datos vectorial local.
- Ollama: LLM local para generar respuestas.

## Estructura

```text
backend/
  app/
    api/
      documentos.py
    services/
      chunker.py
      embeddings.py
      llm.py
      pdf_extractor.py
      vector_store.py
    config.py
    main.py
  .env
  requirements.txt
data/
  chroma/
docs/
frontend/
README.md
```

## Conceptos

Un `chunk` es un fragmento pequeno del texto del PDF. Se usa para no enviar documentos completos al modelo.

`chunk_size` es el tamano maximo del fragmento. En este proyecto inicia en:

```text
chunk_size = 800
```

`chunk_overlap` es la cantidad de caracteres que se repiten entre un chunk y el siguiente para no perder contexto en los cortes:

```text
chunk_overlap = 100
```

Un `embedding` es una representacion numerica del significado de un texto. Chroma usa esos vectores para encontrar fragmentos relacionados con una pregunta.

## Instalacion

Desde la raiz del proyecto:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Instala Ollama desde:

```text
https://ollama.com/download
```

Descarga el modelo local recomendado:

```powershell
ollama pull llama3.2:3b
```

Verifica que Ollama este corriendo:

```powershell
curl.exe http://localhost:11434/api/tags
```

## Configuracion

Edita `backend/.env`:

```text
ENVIRONMENT=development
LLM_PROVIDER=ollama
OLLAMA_MODEL=llama3.2:3b
OLLAMA_BASE_URL=http://localhost:11434
```

OpenAI queda como opcion alternativa:

```text
LLM_PROVIDER=openai
OPENAI_API_KEY=tu_api_key
OPENAI_MODEL=gpt-5.2
```

## Como Correrlo

Desde `backend/`:

```powershell
uvicorn app.main:app --reload
```

Abre la documentacion interactiva:

```text
http://127.0.0.1:8000/docs
```

## Ejemplo de Uso

Primero sube un PDF:

```text
POST /documentos/upload
```

Con `curl`:

```powershell
curl.exe -X POST "http://127.0.0.1:8000/documentos/upload" -F "file=@C:\ruta\documento.pdf"
```

Respuesta esperada:

```json
{
  "upload_id": "7c2f5e2a-8c1c-4de0-bb74-ef2c6e33e941",
  "filename": "documento.pdf",
  "pages": 5,
  "chunk_size": 800,
  "chunk_overlap": 100,
  "chunks_count": 18,
  "stored_chunks": 18,
  "embedding_dimensions": 384
}
```

Luego haz una pregunta:

```text
POST /documentos/preguntar
```

Body:

```json
{
  "question": "Cual es el objetivo del documento?",
  "top_k": 3
}
```

Respuesta esperada:

```text
Respuesta:
El objetivo del documento es ...

Fuentes:
- documento.pdf, pagina 3
- documento.pdf, pagina 5
```

La respuesta JSON incluye tambien:

```json
{
  "question": "Cual es el objetivo del documento?",
  "top_k": 3,
  "response": "Respuesta:\n...\n\nFuentes:\n- documento.pdf, pagina 3",
  "answer": "...",
  "sources": ["documento.pdf, pagina 3"],
  "matches": []
}
```

## Donde Se Guarda La Data

Los chunks, embeddings y metadata se guardan localmente en Chroma:

```text
backend/data/chroma
```

Chroma guarda:

- Texto de cada chunk.
- Metadata del documento.
- Embedding numerico.
- Indices internos para busqueda semantica.

## Prueba Correcta

El proyecto esta funcionando si puedes:

1. Subir un PDF en `/documentos/upload`.
2. Ver que se crean varios chunks.
3. Ver que los chunks tienen metadata: documento, pagina e indice.
4. Hacer una pregunta en `/documentos/preguntar`.
5. Recibir una respuesta generada por Ollama.
6. Ver fuentes con formato:

```text
Fuentes:
- documento.pdf, pagina 3
- documento.pdf, pagina 5
```
