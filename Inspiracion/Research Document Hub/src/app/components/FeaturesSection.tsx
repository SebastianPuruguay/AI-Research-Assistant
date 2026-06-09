import { motion } from "motion/react";
import { Globe, ShieldCheck, BookMarked, Cpu, Files, Search } from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    color: "#6366f1",
    bg: "#eef2ff",
    title: "Búsqueda Semántica",
    desc: "Encuentra respuestas más allá del texto literal. El motor comprende el significado y el contexto de tus documentos.",
  },
  {
    icon: ShieldCheck,
    color: "#0891b2",
    bg: "#e0f7fa",
    title: "Evidencia Verificable",
    desc: "Cada respuesta está respaldada por fragmentos reales del documento con puntuaciones de relevancia cuantificadas.",
  },
  {
    icon: BookMarked,
    color: "#d97706",
    bg: "#fef3c7",
    title: "Citas Precisas",
    desc: "Referencia exacta a la página y párrafo de origen. Cero alucinaciones, cero ambigüedades en la fuente.",
  },
  {
    icon: Cpu,
    color: "#059669",
    bg: "#d1fae5",
    title: "Modelos Locales",
    desc: "Compatible con llama3.2, mistral, gemma2 y otros modelos de código abierto. Tus datos nunca salen de tu entorno.",
  },
  {
    icon: Files,
    color: "#7c3aed",
    bg: "#ede9fe",
    title: "Multi-Documento",
    desc: "Analiza y cruza información de múltiples PDFs simultáneamente. Indexación paralela con chunking inteligente.",
  },
];

function FeatureCard({ icon: Icon, color, bg, title, desc, index }: typeof FEATURES[0] & { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      whileHover={{ y: -3, boxShadow: "0 8px 28px rgba(30,50,100,0.10)" }}
      className="flex flex-col gap-4 p-5 rounded-2xl border border-[#e8eaf0] bg-white transition-shadow cursor-default"
      style={{ boxShadow: "0 1px 4px rgba(30,50,100,0.05)" }}
    >
      <div className="p-2.5 rounded-xl w-fit" style={{ background: bg }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <h3 className="text-[#0f1c30] mb-1.5" style={{ fontSize: "14px", fontWeight: 600 }}>
          {title}
        </h3>
        <p className="text-[#6a7a90]" style={{ fontSize: "13px", lineHeight: 1.6 }}>
          {desc}
        </p>
      </div>
    </motion.div>
  );
}

export function FeaturesSection() {
  return (
    <section
      className="w-full py-20 px-6"
      style={{
        background: "#f0f2f6",
        backgroundImage: "radial-gradient(circle, #c8cdd8 1px, transparent 1px)",
        backgroundSize: "22px 22px",
        borderTop: "1px solid #e2e6ed",
      }}
    >
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <p className="text-[#3b6ea8] mb-3" style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em" }}>
            CAPACIDADES
          </p>
          <h2 className="text-[#0f1c30] mb-4" style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Más profundidad. Más contexto. Más confianza.
          </h2>
          <p className="text-[#6a7a90] max-w-xl mx-auto" style={{ fontSize: "15px", lineHeight: 1.65 }}>
            Research Lens combina recuperación semántica, generación aumentada y modelos de lenguaje locales
            para producir respuestas verificables sobre cualquier corpus documental.
          </p>
        </motion.div>

        <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} {...f} index={i} />
          ))}
        </div>

        {/* Integration strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-16 rounded-2xl border border-[#dde4f0] bg-white p-8 flex flex-col md:flex-row items-center gap-6 justify-between"
          style={{ boxShadow: "0 2px 12px rgba(30,50,100,0.07)" }}
        >
          <div className="text-center md:text-left">
            <h3 className="text-[#0f1c30] mb-1" style={{ fontSize: "18px", fontWeight: 700 }}>
              Compatible con tu stack actual
            </h3>
            <p className="text-[#6a7a90]" style={{ fontSize: "13px", lineHeight: 1.6 }}>
              Integra Research Lens con LlamaIndex, LangChain, Ollama y cualquier API REST en minutos.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 shrink-0">
            {["LlamaIndex", "LangChain", "Ollama", "FastAPI", "LangGraph"].map((name) => (
              <span
                key={name}
                className="px-3 py-1.5 rounded-lg border border-[#e2e6ed] bg-[#f8fafc] text-[#4a5a78]"
                style={{ fontSize: "12px", fontWeight: 500 }}
              >
                {name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
