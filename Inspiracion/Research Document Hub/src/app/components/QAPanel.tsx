import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, RotateCcw, Copy, CheckCheck } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SourcesPanel, type Source } from "./SourcesPanel";
import type { Document } from "./DocumentPanel";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

interface QAPanelProps {
  documents: Document[];
}

const MOCK_RESPONSES = [
  {
    answer:
      "El documento analizado establece como objetivo principal el desarrollo de un marco metodológico para la evaluación sistemática de evidencia empírica en contextos de investigación aplicada. Se identifican tres ejes centrales: (1) la validación de corpus documentales mediante métricas de coherencia semántica, (2) la extracción automatizada de hipótesis implícitas, y (3) la correlación estadística entre hallazgos documentales y variables observacionales externas.",
    sources: [
      { id: "s1", document: "metodologia.pdf", page: 3, score: 0.87, excerpt: "El objetivo central de esta investigación consiste en desarrollar un marco metodológico robusto para la evaluación sistemática de evidencia empírica…" },
      { id: "s2", document: "metodologia.pdf", page: 7, score: 0.74, excerpt: "Los tres ejes de análisis propuestos permiten una cobertura exhaustiva del espacio metodológico disponible en la literatura revisada…" },
      { id: "s3", document: "metodologia.pdf", page: 12, score: 0.61, excerpt: "La correlación entre hallazgos documentales y variables observacionales constituye el núcleo del análisis cuantitativo planteado…" },
    ],
  },
  {
    answer:
      "Los resultados principales indican una correlación estadísticamente significativa (p < 0.01) entre las variables identificadas y los patrones observados. La muestra analizada comprende 847 registros validados. Los hallazgos sugieren que el modelo predictivo propuesto explica el 73.4% de la varianza en los datos de validación, superando los benchmarks establecidos en la literatura de referencia.",
    sources: [
      { id: "s4", document: "resultados.pdf", page: 18, score: 0.91, excerpt: "Los análisis de regresión múltiple revelan una correlación significativa entre los predictores seleccionados y la variable dependiente primaria…" },
      { id: "s5", document: "resultados.pdf", page: 22, score: 0.78, excerpt: "La distribución de la muestra fue validada mediante procedimientos estadísticos estándar, confirmando la normalidad requerida…" },
    ],
  },
  {
    answer:
      "La revisión bibliográfica identifica cuatro corrientes teóricas predominantes: la escuela estructuralista, el enfoque sistémico de segunda generación, los modelos probabilísticos bayesianos y los marcos de análisis crítico-hermenéutico. Cada corriente aporta herramientas conceptuales complementarias que, integradas, configuran el andamiaje teórico de la presente investigación.",
    sources: [
      { id: "s6", document: "marco_teorico.pdf", page: 5, score: 0.83, excerpt: "Las corrientes identificadas en la revisión bibliográfica representan aproximaciones epistemológicamente distintas pero metodológicamente complementarias…" },
      { id: "s7", document: "marco_teorico.pdf", page: 9, score: 0.69, excerpt: "El enfoque bayesiano permite incorporar información previa en la estimación de parámetros, superando las limitaciones del frecuentismo clásico…" },
      { id: "s8", document: "marco_teorico.pdf", page: 14, score: 0.55, excerpt: "La hermenéutica crítica ofrece un marco interpretativo para el análisis de textos con alto grado de ambigüedad semántica y carga ideológica…" },
    ],
  },
];

const SUGGESTED = [
  "¿Cuál es el objetivo principal del documento?",
  "¿Qué metodología se emplea en el estudio?",
  "¿Cuáles son los resultados más relevantes?",
  "Resume las conclusiones del análisis",
];

export function QAPanel({ documents }: QAPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mockIdx = useRef(0);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  const handleSubmit = async (query?: string) => {
    const q = query ?? input.trim();
    if (!q || isGenerating) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsGenerating(true);

    await new Promise((r) => setTimeout(r, 1900));

    const mock = MOCK_RESPONSES[mockIdx.current % MOCK_RESPONSES.length];
    mockIdx.current++;

    const docNames = documents.filter(d => d.status === "indexed").map(d => d.name);
    const sources = mock.sources.map((s, i) => ({
      ...s,
      document: docNames[i % docNames.length] ?? s.document,
    }));

    setMessages((prev) => [...prev, {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: mock.answer,
      sources,
    }]);
    setIsGenerating(false);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isEmpty = messages.length === 0 && !isGenerating;

  return (
    <div className="flex flex-col w-full">
      {/* Messages */}
      {!isEmpty && (
        <div className="w-full max-w-2xl mx-auto space-y-5 mb-4">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "user" ? (
                  <div
                    className="max-w-[80%] rounded-2xl px-4 py-3 border border-[#d8e4f0]"
                    style={{ background: "#eef4fc" }}
                  >
                    <p className="text-[#1a2e48]" style={{ fontSize: "14px", lineHeight: 1.55 }}>
                      {msg.content}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-[90%] w-full group">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 shrink-0 p-1.5 rounded-lg bg-white border border-[#dde4f0] shadow-sm">
                        <Sparkles size={12} className="text-[#3b6ea8]" />
                      </div>
                      <div className="flex-1">
                        <div
                          className="rounded-2xl border border-[#e8eaf0] px-5 py-4"
                          style={{ background: "#ffffff", boxShadow: "0 1px 4px rgba(30,50,100,0.06)" }}
                        >
                          <p className="text-[#2a3548]" style={{ fontSize: "14px", lineHeight: 1.7 }}>
                            {msg.content}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 mt-2 px-1">
                          <button
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            {copiedId === msg.id
                              ? <CheckCheck size={11} className="text-[#3a8a5f]" />
                              : <Copy size={11} className="text-[#a0a8b8]" />}
                            <span className="text-[#a0a8b8]" style={{ fontSize: "10px" }}>
                              {copiedId === msg.id ? "Copiado" : "Copiar"}
                            </span>
                          </button>
                          {msg.sources && (
                            <span className="text-[#c0c8d8]" style={{ fontSize: "10px" }}>
                              {msg.sources.length} fuente{msg.sources.length !== 1 ? "s" : ""} verificada{msg.sources.length !== 1 ? "s" : ""}
                            </span>
                          )}
                        </div>
                        {/* Sources inline under assistant message */}
                        {msg.sources && msg.sources.length > 0 && (
                          <SourcesPanel sources={msg.sources} isLoading={false} />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isGenerating && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="flex items-start gap-3">
                <div className="mt-1 shrink-0 p-1.5 rounded-lg bg-white border border-[#dde4f0] shadow-sm">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
                    <Sparkles size={12} className="text-[#3b6ea8]" />
                  </motion.div>
                </div>
                <div
                  className="rounded-2xl border border-[#e8eaf0] px-5 py-4"
                  style={{ background: "#ffffff", boxShadow: "0 1px 4px rgba(30,50,100,0.06)" }}
                >
                  <div className="flex items-center gap-2">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full"
                        style={{ background: "#a0b4d0" }}
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.7, 1.2, 0.7] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                    <span className="text-[#8090a8] ml-1" style={{ fontSize: "12px" }}>Analizando evidencia…</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Suggested queries (only when empty) */}
      {isEmpty && (
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {SUGGESTED.map((s) => (
            <motion.button
              key={s}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSubmit(s)}
              className="px-3.5 py-2 rounded-xl border border-[#dde4f0] bg-white hover:border-[#b8cfe8] hover:shadow-sm transition-all text-[#5a6a80]"
              style={{ fontSize: "12px", boxShadow: "0 1px 3px rgba(30,50,100,0.05)" }}
            >
              {s}
            </motion.button>
          ))}
        </div>
      )}

      {/* Input bar */}
      <div className="w-full max-w-2xl mx-auto">
        <div
          className="flex items-end gap-3 rounded-2xl border border-[#dde4f0] bg-white px-4 py-3 transition-shadow focus-within:shadow-md focus-within:border-[#b0c8e8]"
          style={{ boxShadow: "0 2px 12px rgba(30,50,100,0.08)" }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Formula tu consulta sobre los documentos…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-[#1a2e48] placeholder-[#b0b8cc] outline-none"
            style={{ fontSize: "14px", lineHeight: 1.5 }}
          />
          <motion.button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || isGenerating}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="shrink-0 p-2.5 rounded-xl transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{ background: input.trim() && !isGenerating ? "#3b6ea8" : "#e8eef6" }}
          >
            <Send size={15} className={input.trim() && !isGenerating ? "text-white" : "text-[#a0b0c8]"} />
          </motion.button>
        </div>
        <p className="text-[#c0c8d8] text-center mt-2" style={{ fontSize: "10px" }}>
          Shift + Enter para nueva línea · Enter para enviar
        </p>
      </div>

      {/* Reset */}
      {messages.length > 0 && (
        <div className="flex justify-center mt-4">
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1.5 text-[#b0b8cc] hover:text-[#7a8898] transition-colors"
            style={{ fontSize: "11px" }}
          >
            <RotateCcw size={11} />
            Nueva sesión
          </button>
        </div>
      )}
    </div>
  );
}
