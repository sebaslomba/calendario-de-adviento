"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import type { LayoutId, PublicDayMeta } from "@/lib/types";

/** Seeded shuffle so the grid order is stable for a given calendar id. */
function shuffle<T>(arr: T[], seed: string) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Heart: 8 columns, rows of 4/8/6/4/2 = 24 cells
const HEART: [number, number][] = [
  [1, 2], [1, 3], [1, 6], [1, 7],
  [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8],
  [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7],
  [4, 3], [4, 4], [4, 5], [4, 6],
  [5, 4], [5, 5],
];
// Tree: star on top (24), then rows 1..6 = 21 + 2 trunk = 24
const TREE_ROWS = [1, 2, 3, 4, 5, 6, 2];

export interface DoorProps {
  d: PublicDayMeta;
  opened: boolean;
  isToday: boolean;
  onClick: () => void;
  style?: React.CSSProperties;
  className?: string;
  index: number;
}

/** Wavy cancellation mark stamped on days already opened. */
function Postmark({ date }: { date: string }) {
  const [, m, dd] = date.split("-");
  return (
    <svg className="postmark" viewBox="0 0 100 60" aria-hidden>
      <circle cx="30" cy="30" r="22" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <text x="30" y="34" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{Number(dd)}.{m}</text>
      {[18, 26, 34, 42].map((y) => <path key={y} d={`M52 ${y} q6 -5 12 0 t12 0 t12 0 t12 0`} fill="none" stroke="currentColor" strokeWidth="2" />)}
    </svg>
  );
}

export function Door({ d, opened, isToday, onClick, style, className = "", index }: DoorProps) {
  const [peel, setPeel] = useState(false);
  // An unopened stamp lifts off the sheet before the day opens
  const click = () => {
    if (!d.unlocked || opened || peel) return onClick();
    setPeel(true);
    setTimeout(onClick, 420);
    setTimeout(() => setPeel(false), 1100);
  };
  return (
    <motion.button
      className={`door ${d.unlocked ? "unlocked" : "locked"} ${opened ? "opened" : ""} ${isToday ? "today" : ""} ${peel ? "peel" : ""} ${className}`}
      style={style}
      onClick={click}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.025 * index, duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={d.unlocked ? { y: -3 } : undefined}
      whileTap={{ scale: 0.96 }}
      aria-label={`Día ${d.day}${d.unlocked ? "" : " (bloqueado)"}`}
    >
      <span className="door-panel">
        <span className="door-num">{d.day}</span>
        {d.teaser && <span className="door-teaser">{d.teaser}</span>}
        {d.unlocked && !opened && <span className="door-dot" />}
        {opened && <Postmark date={d.unlockDate} />}
      </span>
    </motion.button>
  );
}

export default function DoorGrid({
  layout, days, seed, opened, today, onOpen,
}: { layout: LayoutId; days: PublicDayMeta[]; seed: string; opened: number[]; today: string; onOpen: (d: PublicDayMeta) => void }) {
  const props = (d: PublicDayMeta, i: number) => ({
    d, index: i, opened: opened.includes(d.day), isToday: d.unlockDate === today, onClick: () => onOpen(d),
  });

  if (layout === "corazon") {
    const order = shuffle(days, seed);
    return (
      <div className="grid-heart">
        {order.map((d, i) => (
          <Door key={d.day} {...props(d, i)} style={{ gridRow: HEART[i][0], gridColumn: HEART[i][1] }} />
        ))}
      </div>
    );
  }

  if (layout === "arbol") {
    const star = days.find((d) => d.day === 24)!;
    const rest = shuffle(days.filter((d) => d.day !== 24), seed);
    let k = 0;
    return (
      <div className="grid-tree">
        <div className="tree-row"><Door {...props(star, 0)} className="door-star" /></div>
        {TREE_ROWS.map((n, r) => (
          <div key={r} className={`tree-row ${r === TREE_ROWS.length - 1 ? "trunk" : ""}`}>
            {Array.from({ length: n }).map(() => {
              const d = rest[k++];
              return d ? <Door key={d.day} {...props(d, k)} /> : null;
            })}
          </div>
        ))}
      </div>
    );
  }

  const order = shuffle(days, seed);
  const big = new Set([order[0]?.day, order[7]?.day, order[15]?.day, days[23]?.day]);
  return (
    <div className="grid-classic">
      {order.map((d, i) => (
        <Door key={d.day} {...props(d, i)} className={big.has(d.day) ? "door-big" : ""} />
      ))}
    </div>
  );
}
