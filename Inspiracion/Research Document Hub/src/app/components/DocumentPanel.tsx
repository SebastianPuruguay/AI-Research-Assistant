import { useState, useRef } from "react";
import { FileText, Upload, CheckCircle, Clock, Loader, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface Document {
  id: string;
  name: string;
  pages: number;
  chunks: number;
  status: "indexing" | "indexed" | "pending";
  size: string;
}

interface DocumentPanelProps {
  documents: Document[];
  onUpload: (doc: Document) => void;
  onRemove: (id: string) => void;
  selectedDocId: string | null;
  onSelect: (id: string) => void;
}

export function DocumentPanel({ documents, onUpload, onRemove, selectedDocId, onSelect }: DocumentPanelProps) {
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
    setTimeout(() => {
      onUpload({ ...newDoc, status: "indexed", chunks });
    }, 2200);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-[#2a2f3d]">
        <h2 className="text-[#c8cdd8] tracking-widest uppercase" style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "0.12em" }}>
          Documentos
        </h2>
      </div>

      {/* Upload zone */}
      <div className="p-3">
        <motion.div
          className={`relative border border-dashed rounded cursor-pointer transition-colors select-none ${
            dragging ? "border-[#4a7ab5] bg-[#1a2535]" : "border-[#2e3545] hover:border-[#3d4a5f] hover:bg-[#1d2130]"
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
          <div className="flex flex-col items-center gap-2 py-5 px-3">
            <div className="p-2 rounded bg-[#1e2535] border border-[#2e3545]">
              <Upload size={16} className="text-[#5a7fa8]" />
            </div>
            <div className="text-center">
              <p className="text-[#8890a4]" style={{ fontSize: "12px" }}>Subir PDF</p>
              <p className="text-[#4a5165]" style={{ fontSize: "10px", marginTop: "2px" }}>Arrastra o haz clic</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Document list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
        <AnimatePresence>
          {documents.map((doc) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              onClick={() => onSelect(doc.id)}
              className={`relative group rounded border cursor-pointer transition-colors p-3 ${
                selectedDocId === doc.id
                  ? "border-[#3d5a7a] bg-[#192030]"
                  : "border-[#252b39] bg-[#161b27] hover:border-[#2e3a4f] hover:bg-[#181d2a]"
              }`}
            >
              <div className="flex items-start gap-2">
                <div className="mt-0.5 shrink-0">
                  <FileText size={14} className="text-[#5a7fa8]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#c0c6d4] truncate" style={{ fontSize: "12px", fontWeight: 500 }}>
                    {doc.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[#555f78]" style={{ fontSize: "10px" }}>{doc.pages} págs.</span>
                    {doc.status === "indexed" && (
                      <span className="text-[#555f78]" style={{ fontSize: "10px" }}>{doc.chunks} chunks</span>
                    )}
                    <span className="text-[#3d4658]" style={{ fontSize: "10px" }}>{doc.size}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1.5">
                    {doc.status === "indexing" && (
                      <>
                        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                          <Loader size={10} className="text-[#6a90b8]" />
                        </motion.div>
                        <span className="text-[#6a90b8]" style={{ fontSize: "10px" }}>Indexando…</span>
                      </>
                    )}
                    {doc.status === "indexed" && (
                      <>
                        <CheckCircle size={10} className="text-[#4a8a5f]" />
                        <span className="text-[#4a8a5f]" style={{ fontSize: "10px" }}>Indexado</span>
                      </>
                    )}
                    {doc.status === "pending" && (
                      <>
                        <Clock size={10} className="text-[#8a7850]" />
                        <span className="text-[#8a7850]" style={{ fontSize: "10px" }}>Pendiente</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(doc.id); }}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-[#2a1a1a]"
                >
                  <Trash2 size={11} className="text-[#6a3a3a]" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {documents.length === 0 && (
          <div className="text-center py-8">
            <p className="text-[#3a4055]" style={{ fontSize: "11px" }}>Sin documentos cargados</p>
          </div>
        )}
      </div>

      {/* Stats footer */}
      {documents.length > 0 && (
        <div className="border-t border-[#1e2330] px-4 py-2">
          <div className="flex justify-between">
            <span className="text-[#3d4658]" style={{ fontSize: "10px" }}>
              {documents.length} documento{documents.length !== 1 ? "s" : ""}
            </span>
            <span className="text-[#3d4658]" style={{ fontSize: "10px" }}>
              {documents.filter(d => d.status === "indexed").reduce((a, d) => a + d.chunks, 0)} chunks totales
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
