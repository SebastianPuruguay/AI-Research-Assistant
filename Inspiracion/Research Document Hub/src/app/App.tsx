import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Microscope, Menu, ChevronDown, FileText, Cpu, Lock, ArrowRight } from "lucide-react";
import { QAPanel } from "./components/QAPanel";
import { DocumentDrawer } from "./components/DocumentDrawer";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { FeaturesSection } from "./components/FeaturesSection";
import type { Document } from "./components/DocumentPanel";

type Mode = "Manual" | "LlamaIndex" | "LangChain";
type Model = "llama3.2:3b" | "mistral:7b" | "gemma2:9b";

const MODES: Mode[] = ["Manual", "LlamaIndex", "LangChain"];
const MODELS: Model[] = ["llama3.2:3b", "mistral:7b", "gemma2:9b"];

const NAV_LINKS = [
  {
    label: "Features",
    items: ["Búsqueda Semántica", "Evidencia Verificable", "Citas Precisas", "Multi-Documento"],
  },
  {
    label: "Integrations",
    items: ["LlamaIndex", "LangChain", "Ollama", "FastAPI", "LangGraph"],
  },
  {
    label: "Pricing",
    items: null,
  },
];

const INITIAL_DOCS: Document[] = [
  { id: "d1", name: "metodologia_investigacion.pdf", pages: 34, chunks: 87, status: "indexed", size: "1.2 MB" },
];

function NavDropdown({ label, items }: { label: string; items: string[] | null }) {
  const [open, setOpen] = useState(false);
  if (!items) {
    return (
      <button className="flex items-center gap-1 px-1 py-1 text-[#3a4a60] hover:text-[#0f1c30] transition-colors" style={{ fontSize: "14px" }}>
        {label}
      </button>
    );
  }
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="flex items-center gap-1 px-1 py-1 text-[#3a4a60] hover:text-[#0f1c30] transition-colors" style={{ fontSize: "14px" }}>
        {label}
        <ChevronDown size={13} className={`text-[#9aa0b0] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 top-full pt-2 z-50"
          >
            <div
              className="rounded-xl border border-[#e2e6ed] bg-white overflow-hidden"
              style={{ minWidth: "180px", boxShadow: "0 8px 28px rgba(30,50,100,0.13)" }}
            >
              {items.map((item) => (
                <button
                  key={item}
                  className="w-full text-left px-4 py-2.5 text-[#3a4a60] hover:bg-[#f4f7fc] hover:text-[#0f1c30] transition-colors"
                  style={{ fontSize: "13px" }}
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [documents, setDocuments] = useState<Document[]>(INITIAL_DOCS);
  const [selectedDocId, setSelectedDocId] = useState<string | null>("d1");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("LlamaIndex");
  const [model, setModel] = useState<Model>("llama3.2:3b");
  const [modeOpen, setModeOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);

  const handleUpload = (doc: Document) => {
    setDocuments((prev) => {
      const exists = prev.find((d) => d.id === doc.id);
      if (exists) return prev.map((d) => (d.id === doc.id ? doc : d));
      return [...prev, doc];
    });
  };

  const handleRemove = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDocId === id) setSelectedDocId(null);
  };

  const indexedCount = documents.filter((d) => d.status === "indexed").length;

  return (
    <div className="size-full flex flex-col overflow-auto" style={{ background: "#ffffff" }}>
      {/* ── NAVBAR ── */}
      <header
        className="shrink-0 sticky top-0 z-30 flex items-center justify-between px-6 border-b"
        style={{
          height: "56px",
          borderColor: "#eaecf2",
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
        }}
      >
        {/* Left: Burger + Logo */}
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-lg border border-[#e2e6ed] bg-white hover:border-[#c8d4e8] hover:bg-[#f4f7fc] transition-all"
            style={{ boxShadow: "0 1px 3px rgba(30,50,100,0.06)" }}
            title="Documentos"
          >
            <Menu size={16} className="text-[#4a5a78]" />
            {indexedCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full flex items-center justify-center text-white"
                style={{ fontSize: "9px", background: "#3b6ea8", fontWeight: 700 }}
              >
                {indexedCount}
              </span>
            )}
          </motion.button>

          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg border border-[#d8e4f0] bg-[#eef4fc]">
              <Microscope size={15} className="text-[#3b6ea8]" />
            </div>
            <span className="text-[#0f1c30]" style={{ fontSize: "15px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              Research<span style={{ color: "#3b6ea8" }}>Lens</span>
            </span>
          </div>
        </div>

        {/* Center: Nav links */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <NavDropdown key={link.label} label={link.label} items={link.items} />
          ))}
        </nav>

        {/* Right: Engine controls + CTA */}
        <div className="flex items-center gap-2">
          {/* Mode selector */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => { setModeOpen(!modeOpen); setModelOpen(false); }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e2e6ed] bg-white hover:border-[#c8d4e8] transition-all"
              style={{ fontSize: "11px", boxShadow: "0 1px 2px rgba(30,50,100,0.05)" }}
            >
              <span className="text-[#5a6a80]">{mode}</span>
              <ChevronDown size={10} className="text-[#9aa0b0]" />
            </button>
            <AnimatePresence>
              {modeOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-full mt-1.5 z-50 rounded-xl border border-[#e2e6ed] bg-white overflow-hidden"
                  style={{ minWidth: "130px", boxShadow: "0 8px 24px rgba(30,50,100,0.12)" }}
                >
                  {MODES.map((m) => (
                    <button
                      key={m}
                      onClick={() => { setMode(m); setModeOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 transition-colors ${mode === m ? "text-[#3b6ea8] bg-[#eef4fc]" : "text-[#6a7a90] hover:bg-[#f8fafc]"}`}
                      style={{ fontSize: "12px" }}
                    >
                      {m}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Model selector */}
          <div className="relative hidden sm:block">
            <button
              onClick={() => { setModelOpen(!modelOpen); setModeOpen(false); }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e2e6ed] bg-white hover:border-[#c8d4e8] transition-all"
              style={{ fontSize: "11px", boxShadow: "0 1px 2px rgba(30,50,100,0.05)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#3a8a5f]" />
              <span className="text-[#5a6a80]">{model}</span>
              <ChevronDown size={10} className="text-[#9aa0b0]" />
            </button>
            <AnimatePresence>
              {modelOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 top-full mt-1.5 z-50 rounded-xl border border-[#e2e6ed] bg-white overflow-hidden"
                  style={{ minWidth: "145px", boxShadow: "0 8px 24px rgba(30,50,100,0.12)" }}
                >
                  {MODELS.map((m) => (
                    <button
                      key={m}
                      onClick={() => { setModel(m); setModelOpen(false); }}
                      className={`w-full text-left px-4 py-2.5 transition-colors flex items-center gap-2 ${model === m ? "text-[#3b6ea8] bg-[#eef4fc]" : "text-[#6a7a90] hover:bg-[#f8fafc]"}`}
                      style={{ fontSize: "12px" }}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${model === m ? "bg-[#3a8a5f]" : "bg-[#c0ccd8]"}`} />
                      {m}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="w-px h-5 bg-[#e2e6ed] mx-1 hidden sm:block" />

          <button className="px-3.5 py-1.5 rounded-lg text-[#3a4a60] hover:text-[#0f1c30] transition-colors" style={{ fontSize: "13px" }}>
            Log In
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white transition-all"
            style={{ fontSize: "13px", fontWeight: 600, background: "#3b6ea8", boxShadow: "0 2px 8px rgba(59,110,168,0.3)" }}
          >
            Empezar gratis
            <ArrowRight size={13} />
          </motion.button>
        </div>
      </header>

      {/* ── HERO SECTION ── */}
      <section
        className="relative flex flex-col items-center px-6 pt-16 pb-20 overflow-hidden"
        style={{ background: "#ffffff", minHeight: "560px" }}
      >
        {/* Gradient blobs */}
        <div
          className="absolute top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(99,130,210,0.18) 0%, transparent 70%)",
            transform: "translate(-120px, -80px)",
            filter: "blur(40px)",
          }}
        />
        <div
          className="absolute top-0 right-0 w-[380px] h-[380px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(100,180,200,0.15) 0%, transparent 70%)",
            transform: "translate(100px, -60px)",
            filter: "blur(40px)",
          }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[300px] h-[300px] rounded-full pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(180,140,220,0.10) 0%, transparent 70%)",
            filter: "blur(50px)",
          }}
        />

        {/* Animated geometry (behind chatbox) */}
        <AnimatedBackground />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center w-full max-w-3xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#d0dff0] bg-white mb-7 cursor-pointer hover:border-[#b0c8e4] transition-colors"
            style={{ boxShadow: "0 2px 8px rgba(30,50,100,0.07)", fontSize: "12px" }}
          >
            <span className="text-[#3b6ea8]">✦</span>
            <span className="text-[#4a6888]" style={{ fontWeight: 500 }}>Prueba el modo LlamaIndex</span>
            <ArrowRight size={12} className="text-[#7a9ab8]" />
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="text-[#0f1c30] text-center mb-5"
            style={{ fontSize: "42px", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.18 }}
          >
            IA para investigación,<br />
            <span style={{ color: "#3b6ea8" }}>anclada en evidencia</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="text-[#6a7a90] text-center max-w-lg mb-10"
            style={{ fontSize: "16px", lineHeight: 1.65 }}
          >
            Sube tus PDFs académicos, formula preguntas en lenguaje natural y obtén
            respuestas verificables con referencias exactas a la fuente.
          </motion.p>

          {/* Chat box */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="w-full"
          >
            <QAPanel documents={documents} />
          </motion.div>

          {/* Trust line */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-center gap-2 mt-6"
          >
            <div
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#e2eaf4] bg-[#f8fafc]"
              style={{ fontSize: "12px" }}
            >
              <Lock size={11} className="text-[#7a9ab8]" />
              <span className="text-[#7a8a9a]">Tus documentos permanecen locales · sin envío a servidores externos</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <FeaturesSection />

      {/* ── FOOTER ── */}
      <footer
        className="border-t px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3"
        style={{ borderColor: "#eaecf2", background: "#ffffff" }}
      >
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#eef4fc] border border-[#d8e4f0]">
            <Microscope size={11} className="text-[#3b6ea8]" />
          </div>
          <span className="text-[#9aa0b0]" style={{ fontSize: "12px" }}>
            Research<span style={{ color: "#3b6ea8" }}>Lens</span> AI · 2026
          </span>
        </div>
        <div className="flex items-center gap-4">
          {["Privacidad", "Términos", "Documentación", "GitHub"].map((l) => (
            <button key={l} className="text-[#9aa0b0] hover:text-[#4a5a78] transition-colors" style={{ fontSize: "12px" }}>
              {l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <motion.span
            className="w-1.5 h-1.5 rounded-full bg-[#3a8a5f]"
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <span className="text-[#9aa0b0]" style={{ fontSize: "12px" }}>Motor activo · {model}</span>
        </div>
      </footer>

      {/* Document Drawer */}
      <DocumentDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        documents={documents}
        onUpload={handleUpload}
        onRemove={handleRemove}
        selectedDocId={selectedDocId}
        onSelect={(id) => setSelectedDocId(id)}
      />

      {/* Close dropdowns */}
      {(modeOpen || modelOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setModeOpen(false); setModelOpen(false); }} />
      )}
    </div>
  );
}
