import { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, FileText, Upload, CheckCircle, Loader, Clock, Trash2 } from "lucide-react";
import type { Document } from "./DocumentPanel";

interface DocumentDrawerProps {
  open: boolean;
  onClose: () => void;
  documents: Document[];
  onUpload: (doc: Document) => void;
  onRemove: (id: string) => void;
  selectedDocId: string | null;
  onSelect: (id: string) => void;
}

export function DocumentDrawer({
  open, onClose, documents, onUpload, onRemove, selectedDocId, onSelect,
}: DocumentDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".pdf")) return;
    const pages = Math.floor(Math.random() * 40) + 3;
    const chunks = pages * Math.floor(Math.random() * 5 + 2);
    const newDoc: Document = {
      id: Math.random().toString(36).slice(2),
      name: file.name,
      pages,
      chunks: 0,
      status: "indexing",
      size: (file.size / 1024).toFixed(0) + " KB",
    };
    onUpload(newDoc);
    setTimeout(() => onUpload({ ...newDoc, status: "indexed", chunks }), 2200);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(30,40,60,0.18)", backdropFilter: "blur(2px)" }}
            onClick={onClose}
          />
          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed top-0 left-0 h-full z-50 flex flex-col"
            style={{
              width: "300px",
              background: "#ffffff",
              borderRight: "1px solid #e2e6ed",
              boxShadow: "4px 0 32px rgba(30,50,100,0.10)",
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#eef0f5]">
              <div>
                <h2 className="text-[#1a2035]" style={{ fontSize: "14px", fontWeight: 600 }}>
                  Documentos
                </h2>
                <p className="text-[#9aa0b0]" style={{ fontSize: "11px", marginTop: "1px" }}>
                  {documents.length} archivo{documents.length !== 1 ? "s" : ""} cargado{documents.length !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-[#f2f4f8] transition-colors"
              >
                <X size={16} className="text-[#8a90a0]" />
              </button>
            </div>

            {/* Upload zone */}
            <div className="p-4">
              <motion.div
                className={`relative border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                  dragging
                    ? "border-[#3b6ea8] bg-[#eef4fc]"
                    : "border-[#dde2ec] hover:border-[#b0bdd0] hover:bg-[#f8fafc]"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                />
                <div className="flex items-center gap-3 px-4 py-4">
                  <div className="p-2.5 rounded-lg bg-[#eef4fc] border border-[#c8d8ee]">
                    <Upload size={15} className="text-[#3b6ea8]" />
                  </div>
                  <div>
                    <p className="text-[#3a4560]" style={{ fontSize: "12px", fontWeight: 500 }}>
                      Subir PDF
                    </p>
                    <p className="text-[#9aa0b0]" style={{ fontSize: "10px", marginTop: "1px" }}>
                      Arrastra o haz clic para seleccionar
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Document list */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
              <AnimatePresence>
                {documents.map((doc) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    onClick={() => { onSelect(doc.id); }}
                    className={`group relative rounded-xl border cursor-pointer transition-all p-3 ${
                      selectedDocId === doc.id
                        ? "border-[#b8cfe8] bg-[#eef4fc]"
                        : "border-[#eaecf2] bg-white hover:border-[#d0d8e8] hover:bg-[#f8fafc]"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className={`mt-0.5 p-1.5 rounded-lg ${selectedDocId === doc.id ? "bg-[#dde8f8]" : "bg-[#f2f4f8]"}`}>
                        <FileText size={13} className="text-[#4a7ab5]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[#1a2035] truncate" style={{ fontSize: "12px", fontWeight: 500 }}>
                          {doc.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[#9aa0b0]" style={{ fontSize: "10px" }}>
                            {doc.pages} págs.
                          </span>
                          {doc.status === "indexed" && (
                            <span className="text-[#9aa0b0]" style={{ fontSize: "10px" }}>
                              {doc.chunks} chunks
                            </span>
                          )}
                          <span className="text-[#c8cdd8]" style={{ fontSize: "10px" }}>
                            {doc.size}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {doc.status === "indexing" && (
                            <>
                              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                                <Loader size={10} className="text-[#5a8ac0]" />
                              </motion.div>
                              <span className="text-[#5a8ac0]" style={{ fontSize: "10px" }}>Indexando…</span>
                            </>
                          )}
                          {doc.status === "indexed" && (
                            <>
                              <CheckCircle size={10} className="text-[#3a8a5f]" />
                              <span className="text-[#3a8a5f]" style={{ fontSize: "10px" }}>Indexado</span>
                            </>
                          )}
                          {doc.status === "pending" && (
                            <>
                              <Clock size={10} className="text-[#a07840]" />
                              <span className="text-[#a07840]" style={{ fontSize: "10px" }}>Pendiente</span>
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); onRemove(doc.id); }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-[#fdeaea]"
                      >
                        <Trash2 size={11} className="text-[#c04848]" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {documents.length === 0 && (
                <div className="text-center py-10">
                  <p className="text-[#bcc2d0]" style={{ fontSize: "12px" }}>
                    Sin documentos cargados
                  </p>
                </div>
              )}
            </div>

            {/* Footer stats */}
            {documents.length > 0 && (
              <div className="border-t border-[#eef0f5] px-5 py-3 flex justify-between">
                <span className="text-[#b0b8c8]" style={{ fontSize: "10px" }}>
                  {documents.filter(d => d.status === "indexed").length} indexado{documents.filter(d => d.status === "indexed").length !== 1 ? "s" : ""}
                </span>
                <span className="text-[#b0b8c8]" style={{ fontSize: "10px" }}>
                  {documents.filter(d => d.status === "indexed").reduce((a, d) => a + d.chunks, 0)} chunks
                </span>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
