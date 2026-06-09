"use client";

import { useEffect, useState } from "react";

const capabilities = [
  {
    label: "Ingesta",
    title: "Sube PDFs y crea un indice consultable",
    body: "El backend extrae texto, divide en chunks, calcula embeddings y guarda evidencia en Chroma.",
    metric: "800 / 100",
    metricLabel: "chunk + overlap",
  },
  {
    label: "Retrieval",
    title: "Encuentra pasajes relevantes, no solo palabras",
    body: "La busqueda semantica recupera los fragmentos con mayor similitud antes de llamar al modelo.",
    metric: "Top 3",
    metricLabel: "chunks citables",
  },
  {
    label: "RAG local",
    title: "Responde con Ollama y fuentes visibles",
    body: "La respuesta final se genera con contexto recuperado y muestra documento, pagina y evidencia.",
    metric: "Local",
    metricLabel: "llama3.2:3b",
  },
];

const steps = [
  "Carga documento",
  "Indexa con Chroma o LlamaIndex",
  "Pregunta en lenguaje natural",
  "Recibe respuesta con citas",
];

const productMetrics = [
  {
    value: 3,
    suffix: "",
    label: "fuentes por respuesta",
  },
  {
    value: 2,
    suffix: "",
    label: "motores RAG disponibles",
  },
  {
    value: 800,
    suffix: "",
    label: "caracteres por chunk",
  },
  {
    value: 100,
    suffix: "",
    label: "caracteres de overlap",
  },
];

function CountMetric({
  value,
  suffix,
}: {
  value: number;
  suffix: string;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let frameId = 0;
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(value * eased));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <>
      {count}
      {suffix}
    </>
  );
}

export default function Home() {
  const [mode, setMode] = useState<"Manual" | "LlamaIndex">("LlamaIndex");

  return (
    <main className="site-shell">
      <header className="site-nav">
        <a className="brand" href="#top" aria-label="ResearchLens AI inicio">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>ResearchLens AI</span>
        </a>

        <nav className="nav-links" aria-label="Principal">
          <a href="#workflow">Flujo</a>
          <a href="#evidence">Evidencia</a>
          <a href="#stack">Stack</a>
        </nav>

        <div className="nav-cta-group">
          <button className="login-action" type="button">
            Log in
          </button>
          <button className="register-action" type="button">
            Registrarse
          </button>
          <a className="nav-action" href="/demo">
            <span aria-hidden="true">+</span>
            Probar demo
          </a>
        </div>
      </header>

      <section id="top" className="hero-section">
        <div className="hero-art" aria-hidden="true">
          <div className="hero-image" />
          <div className="light-ribbon ribbon-one" />
          <div className="light-ribbon ribbon-two" />
          <div className="signal-line signal-one" />
          <div className="signal-line signal-two" />
        </div>

        <div className="hero-content">
          <h1 className="hero-title">ResearchLens AI</h1>

          <p className="hero-copy hero-reveal hero-reveal-delay-1">
            Una pagina profesional para subir PDFs, hacer preguntas y obtener
            respuestas con citas claras, usando Chroma, LlamaIndex y Ollama.
          </p>

          <div className="hero-actions hero-reveal hero-reveal-delay-2">
            <a className="primary-action" href="/demo">
              <span aria-hidden="true">+</span>
              Subir documento
            </a>
            <a className="secondary-action" href="#workflow">
              Ver arquitectura
            </a>
          </div>

          <div className="hero-metrics hero-reveal hero-reveal-delay-3" aria-label="Metricas del sistema">
            {productMetrics.map((metric) => (
              <div className="metric-tile" key={metric.label}>
                <strong>
                  <CountMetric value={metric.value} suffix={metric.suffix} />
                </strong>
                <span>{metric.label}</span>
              </div>
            ))}
          </div>
        </div>

        <aside id="demo-preview" className="demo-console" aria-label="Vista previa de minichat animado">
          <div className="console-toolbar">
            <div>
              <span className="console-kicker">Simulación</span>
              
            </div>
            <div className="mode-toggle" aria-label="Modo de indexacion">
              <button
                className={mode === "Manual" ? "active" : ""}
                onClick={() => setMode("Manual")}
                type="button"
              >
                Manual
              </button>
              <button
                className={mode === "LlamaIndex" ? "active" : ""}
                onClick={() => setMode("LlamaIndex")}
                type="button"
              >
                LlamaIndex
              </button>
            </div>
          </div>


          <div className="chat-feed" aria-label="Conversacion de ejemplo">
            <div className="chat-message user-message">
              <span>Usuario</span>
              <p className="typing-line">Cual es el objetivo del documento?</p>
            </div>

            <div className="retrieval-strip">
              <span className="retrieval-dot" />
              <span>Buscando los 3 chunks mas relevantes</span>
            </div>

            <div className="chat-message assistant-message">
              <span>ResearchLens AI</span>
              <p>
                El documento presenta una metodologia para organizar, analizar y
                justificar el proceso de investigacion con base en fuentes verificables.
              </p>
            </div>
          </div>


        </aside>
      </section>

      <section id="workflow" className="workflow-section">
        <div className="section-heading">
          <span>Flujo de trabajo</span>
          <h2>De PDF a respuesta citada en cuatro pasos.</h2>
        </div>

        <div className="process-line">
          {steps.map((step, index) => (
            <div className="process-step" key={step}>
              <span>{index + 1}</span>
              <strong>{step}</strong>
            </div>
          ))}
        </div>
      </section>

      <section id="evidence" className="capabilities-section">
        <div className="section-heading">
          <span>Producto</span>
          <h2>Disenado para competir con herramientas modernas de lectura academica.</h2>
        </div>

        <div className="capability-grid">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.title}>
              <div className="capability-topline">
                <span>{item.label}</span>
                <em>{item.metric}</em>
              </div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <small>{item.metricLabel}</small>
            </article>
          ))}
        </div>
      </section>

      <section id="stack" className="stack-section">
        <div className="stack-copy">
          <span>Stack actual</span>
          <h2>Arquitectura clara, extensible y lista para crecer.</h2>
          <p>
            Mantiene el pipeline manual para aprender cada etapa y suma
            LlamaIndex para trabajar con una arquitectura RAG estandar.
          </p>
        </div>

        <div className="stack-map" aria-label="Mapa tecnologico">
          {["FastAPI", "pypdf", "Sentence Transformers", "Chroma", "LlamaIndex", "Ollama"].map(
            (tech) => (
              <span key={tech}>{tech}</span>
            )
          )}
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-brand">
          <a className="brand" href="#top" aria-label="ResearchLens AI inicio">
            <span className="brand-mark" aria-hidden="true">
              <span />
            </span>
            <span>ResearchLens AI</span>
          </a>
          <p>
            Asistente de investigacion local para consultar PDFs con respuestas
            citadas y trazabilidad de fuentes.
          </p>
        </div>

        <div className="footer-columns">
          <div>
            <span>Producto</span>
            <a href="/demo">Demo</a>
            <a href="#workflow">Flujo RAG</a>
            <a href="#evidence">Evidencia</a>
          </div>
          <div>
            <span>Stack</span>
            <a href="#stack">LlamaIndex</a>
            <a href="#stack">Chroma</a>
            <a href="#stack">Ollama</a>
          </div>
          <div>
            <span>Cuenta</span>
            <button type="button">Log in</button>
            <button type="button">Registrarse</button>
          </div>
        </div>
      </footer>
    </main>
  );
}
