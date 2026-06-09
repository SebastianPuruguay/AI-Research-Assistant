"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";

type Mode = "manual" | "llamaindex";

type ApiSourceMatch = {
  text?: string;
  score?: number;
  distance?: number;
  metadata?: {
    document_name?: string;
    page?: number | string;
  };
};

type AskResponse = {
  answer?: string;
  sources?: string[];
  matches?: ApiSourceMatch[];
  retrieved_chunks?: ApiSourceMatch[];
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export default function DemoPage() {
  const [mode, setMode] = useState<Mode>("llamaindex");
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState("Cual es el objetivo del documento?");
  const [uploadStatus, setUploadStatus] = useState("Esperando PDF");
  const [answer, setAnswer] = useState<AskResponse | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState("");

  const endpoints = useMemo(() => {
    if (mode === "llamaindex") {
      return {
        upload: `${API_BASE_URL}/documentos/llamaindex/upload`,
        ask: `${API_BASE_URL}/documentos/llamaindex/preguntar`,
      };
    }

    return {
      upload: `${API_BASE_URL}/documentos/upload`,
      ask: `${API_BASE_URL}/documentos/preguntar`,
    };
  }, [mode]);

  async function uploadDocument() {
    if (!file) {
      setError("Selecciona un PDF primero.");
      return;
    }

    setError("");
    setAnswer(null);
    setIsUploading(true);
    setUploadStatus("Indexando documento...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(endpoints.upload, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail ?? "No se pudo subir el PDF.");
      }

      const chunks = data.indexed_nodes_count ?? data.stored_chunks ?? data.chunks_count ?? 0;
      setUploadStatus(`${data.filename ?? file.name} listo: ${chunks} chunks indexados`);
    } catch (requestError) {
      setUploadStatus("Error al indexar");
      setError(requestError instanceof Error ? requestError.message : "Error inesperado.");
    } finally {
      setIsUploading(false);
    }
  }

  async function askDocument(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!question.trim()) {
      setError("Escribe una pregunta.");
      return;
    }

    setError("");
    setIsAsking(true);

    try {
      const response = await fetch(endpoints.ask, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
          top_k: 3,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail ?? "No se pudo responder la pregunta.");
      }

      setAnswer(data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Error inesperado.");
    } finally {
      setIsAsking(false);
    }
  }

  const retrievedChunks = answer?.retrieved_chunks ?? answer?.matches ?? [];

  return (
    <main className="demo-page">
      <header className="demo-nav">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>ResearchLens AI</span>
        </Link>

        <Link className="secondary-action" href="/">
          Volver a landing
        </Link>
      </header>

      <section className="demo-workspace">
        <div className="demo-intro">
          <span>Demo funcional</span>
          <h1>Prueba tu asistente con un PDF real.</h1>
          <p>
            Sube un documento, espera a que se indexe y haz una pregunta. La app
            consulta el backend FastAPI y muestra respuesta con fuentes.
          </p>
        </div>

        <div className="app-panel">
          <div className="app-controls">
            <div className="mode-toggle demo-mode" aria-label="Modo de backend">
              <button
                className={mode === "manual" ? "active" : ""}
                onClick={() => setMode("manual")}
                type="button"
              >
                Manual
              </button>
              <button
                className={mode === "llamaindex" ? "active" : ""}
                onClick={() => setMode("llamaindex")}
                type="button"
              >
                LlamaIndex
              </button>
            </div>

            <label className="file-drop">
              <input
                accept="application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                type="file"
              />
              <span>PDF</span>
              <strong>{file?.name ?? "Selecciona un documento"}</strong>
              <small>{uploadStatus}</small>
            </label>

            <button
              className="primary-action app-button"
              disabled={isUploading}
              onClick={uploadDocument}
              type="button"
            >
              {isUploading ? "Indexando..." : "Subir e indexar"}
            </button>
          </div>

          <form className="ask-panel" onSubmit={askDocument}>
            <label htmlFor="question">Pregunta al documento</label>
            <textarea
              id="question"
              onChange={(event) => setQuestion(event.target.value)}
              rows={4}
              value={question}
            />
            <button className="primary-action app-button" disabled={isAsking} type="submit">
              {isAsking ? "Consultando..." : "Preguntar"}
            </button>
          </form>

          {error && <p className="error-banner">{error}</p>}
        </div>

        <section className="result-panel" aria-live="polite">
          <div className="result-answer">
            <span>Respuesta</span>
            <p>{answer?.answer ?? "La respuesta aparecera aqui despues de preguntar."}</p>
          </div>

          <div className="result-sources">
            <span>Fuentes</span>
            {answer?.sources?.length ? (
              answer.sources.map((source) => <p key={source}>{source}</p>)
            ) : (
              <p>Sin fuentes todavia.</p>
            )}
          </div>

          <div className="retrieved-panel">
            <span>Chunks recuperados</span>
            {retrievedChunks.length ? (
              retrievedChunks.map((chunk, index) => (
                <article key={`${chunk.metadata?.document_name ?? "chunk"}-${index}`}>
                  <strong>
                    {chunk.metadata?.document_name ?? "documento.pdf"}, pagina{" "}
                    {chunk.metadata?.page ?? "N/A"}
                  </strong>
                  <p>{chunk.text}</p>
                </article>
              ))
            ) : (
              <p>Cuando preguntes, veras aqui los fragmentos usados por el backend.</p>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
