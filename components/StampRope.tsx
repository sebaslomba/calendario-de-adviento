"use client";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

type Pt = { x: number; y: number; a: number; day: number; depth: number };

/**
 * A string of stamps that hangs from the top-left corner, runs behind the hero text,
 * through the sample sheet and keeps falling down the page as you scroll.
 */
export default function StampRope({ anchor }: { anchor: string }) {
  const box = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [geo, setGeo] = useState<{ w: number; h: number; d: string; start: number } | null>(null);
  const [stamps, setStamps] = useState<Pt[]>([]);
  const [len, setLen] = useState(1);
  const [shown, setShown] = useState(0);
  const { scrollYProgress } = useScroll();

  // Build the path from the real layout, rebuild on resize
  useEffect(() => {
    const el = box.current!;
    const build = () => {
      const host = el.parentElement!;
      const w = host.clientWidth, h = host.scrollHeight;
      const sheet = document.querySelector(anchor)?.getBoundingClientRect();
      const top = host.getBoundingClientRect().top;
      const mobile = w < 760;
      const sx = sheet ? sheet.left + sheet.width / 2 : w * 0.7;
      const sTop = sheet ? sheet.top - top : 400;
      const sBot = sheet ? sheet.bottom - top : 700;
      // On phones the rope swings out to the right edge quickly so it stays clear of the text
      let d = mobile
        ? `M ${w * 0.04} -20 C ${w * 0.6} ${sTop * 0.05}, ${w * 1.02} ${sTop * 0.25}, ${w * 0.96} ${sTop * 0.55} S ${sx} ${sTop * 0.85}, ${sx} ${sTop + 10}`
        : `M ${w * 0.04} -20 C ${w * 0.1} ${sTop * 0.4}, ${w * 0.35} ${sTop * 0.5}, ${sx} ${sTop + 10}`;
      d += ` L ${sx} ${sBot}`;
      const start = sBot;
      let y = sBot, left = true, px = sx;
      const step = mobile ? 520 : 640;
      while (y < h - 200) {
        const ny = Math.min(y + step, h - 60);
        const x = w * (left ? (mobile ? 0.08 : 0.1) : (mobile ? 0.92 : 0.9));
        d += ` C ${px} ${y + step * 0.55}, ${x} ${ny - step * 0.55}, ${x} ${ny}`;
        y = ny; left = !left; px = x;
      }
      setGeo({ w, h, d, start });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, [anchor]);

  // Place stamps along the path once it exists
  useEffect(() => {
    const p = pathRef.current;
    if (!p || !geo) return;
    const total = p.getTotalLength();
    setLen(total);
    const gap = geo.w < 760 ? 230 : 260;
    const pts: Pt[] = [];
    const sheet = document.querySelector(anchor)?.getBoundingClientRect();
    const top = box.current!.parentElement!.getBoundingClientRect().top;
    const sheetTop = sheet ? sheet.top - top : 0;
    let reach = 0;
    while (reach < total && p.getPointAtLength(reach).y < sheetTop - 30) reach += 10;
    // Approach: stamps start small and faint far away and grow as they come close to the sheet
    const near = 6;
    for (let k = 0; k < near; k++) {
      const l = reach * (0.08 + (0.74 * k) / (near - 1));
      const a = p.getPointAtLength(l), b = p.getPointAtLength(Math.min(total, l + 2));
      pts.push({ x: a.x, y: a.y, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90, day: [24, 17, 8, 21, 5, 12][k], depth: k / (near - 1) });
    }
    for (let l = reach + 90, i = 0; l < total; l += gap, i++) {
      const a = p.getPointAtLength(l), b = p.getPointAtLength(Math.min(total, l + 2));
      // skip the stretch hidden behind the sample sheet
      if (sheet && a.y > sheet.top - top - 40 && a.y < sheet.bottom - top + 40 && Math.abs(a.x - (sheet.left + sheet.width / 2)) < sheet.width) continue;
      pts.push({ x: a.x, y: a.y, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90, day: ((i * 7) % 24) + 1, depth: -1 });
    }
    setStamps(pts);
  }, [geo, anchor]);

  // The rope reaches the sheet right away, then unrolls as the page scrolls
  const startFrac = geo ? Math.min(0.9, geo.start / geo.h) : 0.2;
  const drawn = useTransform(scrollYProgress, [0, 1], [startFrac, 1]);
  const offset = useTransform(drawn, (v) => len * (1 - v));
  useMotionValueEvent(drawn, "change", (v) => setShown(v * (geo?.h || 1)));
  useEffect(() => setShown(startFrac * (geo?.h || 1) + (typeof window !== "undefined" ? window.innerHeight * 0.6 : 0)), [startFrac, geo]);

  return (
    <div ref={box} className="rope" aria-hidden>
      {geo && (
        <svg width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
          <defs>
            <linearGradient id="rope-near" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={geo.start}>
              <stop offset="0" stopOpacity="0.15" stopColor="currentColor" />
              <stop offset="1" stopOpacity="1" stopColor="currentColor" />
            </linearGradient>
          </defs>
          <motion.path ref={pathRef} d={geo.d} fill="none" strokeWidth="1.5" strokeDasharray={len} style={{ strokeDashoffset: offset }} />
          <path className="rope-near" d={geo.d} fill="none" stroke="url(#rope-near)" strokeDasharray={`${geo.start * 1.25} ${len * 2}`} />
        </svg>
      )}
      {stamps.map((s, i) => (
        <span
          key={i}
          className={`rope-stamp ${s.depth >= 0 ? "near" : s.y < shown + 200 ? "on" : ""}`}
          style={{ left: s.x, top: s.y, rotate: `${Math.max(-24, Math.min(24, s.a))}deg`, ...(s.depth >= 0 ? ({ "--depth": s.depth, animationDelay: `${0.15 + s.depth * 0.9}s` } as React.CSSProperties) : {}) }}
        >
          <span className="door"><span className="door-panel"><span className="door-num">{s.day}</span></span></span>
        </span>
      ))}
    </div>
  );
}
