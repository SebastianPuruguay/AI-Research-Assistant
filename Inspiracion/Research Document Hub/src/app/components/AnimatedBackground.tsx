import { motion } from "motion/react";

const RING_NODES = (r: number, count: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => ({
    cx: 50 + r * Math.cos((2 * Math.PI * i) / count + offset),
    cy: 50 + r * Math.sin((2 * Math.PI * i) / count + offset),
  }));

const OUTER = RING_NODES(40, 20);
const INNER = RING_NODES(24, 12, Math.PI / 12);
const CORE = RING_NODES(10, 6, 0);

export function AnimatedBackground() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      <motion.svg
        viewBox="0 0 100 100"
        className="w-[600px] h-[600px]"
        style={{ opacity: 0.13 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      >
        {/* Outer ring edges */}
        {OUTER.map((node, i) => (
          <line
            key={`oe-${i}`}
            x1={node.cx} y1={node.cy}
            x2={OUTER[(i + 1) % OUTER.length].cx}
            y2={OUTER[(i + 1) % OUTER.length].cy}
            stroke="#3b6ea8" strokeWidth="0.35"
          />
        ))}
        {/* Spokes outer→inner */}
        {OUTER.map((node, i) => (
          <motion.line
            key={`sp-${i}`}
            x1={node.cx} y1={node.cy}
            x2={INNER[i % INNER.length].cx}
            y2={INNER[i % INNER.length].cy}
            stroke="#3b6ea8" strokeWidth="0.25"
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: 3 + (i % 5) * 0.6, repeat: Infinity, delay: i * 0.12 }}
          />
        ))}
        {/* Inner ring */}
        {INNER.map((node, i) => (
          <line
            key={`ie-${i}`}
            x1={node.cx} y1={node.cy}
            x2={INNER[(i + 1) % INNER.length].cx}
            y2={INNER[(i + 1) % INNER.length].cy}
            stroke="#3b6ea8" strokeWidth="0.35"
          />
        ))}
        {/* Inner→core */}
        {INNER.map((node, i) => (
          <line
            key={`ic-${i}`}
            x1={node.cx} y1={node.cy}
            x2={CORE[i % CORE.length].cx}
            y2={CORE[i % CORE.length].cy}
            stroke="#3b6ea8" strokeWidth="0.2"
          />
        ))}
        {/* Core ring */}
        {CORE.map((node, i) => (
          <line
            key={`cr-${i}`}
            x1={node.cx} y1={node.cy}
            x2={CORE[(i + 1) % CORE.length].cx}
            y2={CORE[(i + 1) % CORE.length].cy}
            stroke="#3b6ea8" strokeWidth="0.4"
          />
        ))}
        {/* Nodes */}
        {OUTER.map((node, i) => (
          <motion.circle key={`on-${i}`} cx={node.cx} cy={node.cy} r="1.1"
            fill="#3b6ea8"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
        {INNER.map((node, i) => (
          <motion.circle key={`in-${i}`} cx={node.cx} cy={node.cy} r="1.3"
            fill="#3b6ea8"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
        {CORE.map((node, i) => (
          <circle key={`cn-${i}`} cx={node.cx} cy={node.cy} r="1.5" fill="#3b6ea8" />
        ))}
        {/* Center pulse */}
        <motion.circle cx="50" cy="50" r="3" fill="none" stroke="#3b6ea8" strokeWidth="0.6"
          animate={{ r: [3, 6, 3], opacity: [0.8, 0.1, 0.8] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <circle cx="50" cy="50" r="1.8" fill="#3b6ea8" />
      </motion.svg>
    </div>
  );
}
