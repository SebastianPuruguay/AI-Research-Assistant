import { motion, AnimatePresence } from "motion/react";
import { BookOpen, TrendingUp, Hash } from "lucide-react";

export interface Source {
  id: string;
  document: string;
  page: number;
  score: number;
  excerpt: string;
}

interface SourcesPanelProps {
  sources: Source[];
  isLoading: boolean;
}

function ScoreBar({ score }: { score: number }) {
  const color =
    score >= 0.75 ? "#3a8a5f" : score >= 0.55 ? "#7a8a30" : "#a07840";
  const bg =
    score >= 0.75 ? "#e8f5ee" : score >= 0.55 ? "#f0f5d8" : "#f8f0e0";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: "#eef0f5" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${score * 100}%` }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      </div>
      <span
        className="px-1.5 py-0.5 rounded"
        style={{ fontSize: "10px", color, background: bg, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}
      >
        {score.toFixed(2)}
      </span>
    </div>
  );
}

export function SourcesPanel({ sources, isLoading }: SourcesPanelProps) {
  if (!isLoading && sources.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto mt-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="h-px flex-1 bg-[#e8eaf0]" />
        <span className="text-[#a0a8b8] px-2" style={{ fontSize: "10px", letterSpacing: "0.1em", fontWeight: 600 }}>
          FUENTES VERIFICADAS
        </span>
        <div className="h-px flex-1 bg-[#e8eaf0]" />
      </div>

      <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
        {isLoading &&
          [1, 2].map((i) => (
            <motion.div
              key={i}
              className="rounded-xl border border-[#e8eaf0] bg-white p-3"
              animate={{ opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 1.3, repeat: Infinity, delay: i * 0.25 }}
            >
              <div className="h-2.5 w-3/4 rounded-full bg-[#eef0f5] mb-2" />
              <div className="h-1.5 w-1/2 rounded-full bg-[#f2f4f8]" />
            </motion.div>
          ))}

        <AnimatePresence>
          {!isLoading &&
            sources.map((src, i) => (
              <motion.div
                key={src.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, delay: i * 0.07 }}
                className="rounded-xl border border-[#e8eaf0] bg-white hover:border-[#c8d8ee] hover:shadow-sm transition-all p-3"
              >
                <div className="flex items-start justify-between gap-1 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <BookOpen size={11} className="text-[#4a7ab5] shrink-0" />
                    <span className="text-[#3a4a60] truncate" style={{ fontSize: "11px", fontWeight: 500 }}>
                      {src.document}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0 px-1.5 py-0.5 rounded bg-[#f2f4f8]">
                    <Hash size={9} className="text-[#8a96a8]" />
                    <span className="text-[#6a7a90]" style={{ fontSize: "10px" }}>p.{src.page}</span>
                  </div>
                </div>

                <div className="mb-2">
                  <div className="flex items-center gap-1 mb-1">
                    <TrendingUp size={9} className="text-[#9aa0b0]" />
                    <span className="text-[#9aa0b0]" style={{ fontSize: "9px", letterSpacing: "0.06em" }}>
                      RELEVANCIA
                    </span>
                  </div>
                  <ScoreBar score={src.score} />
                </div>

                <blockquote className="border-l-2 border-[#c8d8ee] pl-2.5">
                  <p className="text-[#8090a8] italic" style={{ fontSize: "10px", lineHeight: 1.55 }}>
                    "{src.excerpt}"
                  </p>
                </blockquote>
              </motion.div>
            ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
