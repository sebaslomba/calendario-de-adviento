"use client";
import { useEffect, useRef } from "react";

type Kind = "nieve" | "corazones" | "luces" | "estrellas" | "petalos";

export default function Particles({ kind = "nieve", density = 1 }: { kind?: Kind; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const count = Math.round((kind === "luces" ? 40 : 70) * density * Math.min(1, (w * h) / (1200 * 800) + 0.15));
    const colors = kind === "luces" ? ["#ffe08a", "#ff6b6b", "#7ee0ff", "#b7ff8a", "#ffb3f0"] : kind === "corazones" ? ["#ff8fab", "#ffd27a", "#ffffff"] : kind === "petalos" ? ["#ffb6cf", "#ffffff", "#e3c8ff"] : ["#ffffff"];
    const ps = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * (kind === "nieve" ? 3 : 6),
      vy: 0.3 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4, p: Math.random() * Math.PI * 2,
      c: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6,
    }));
    const heart = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s / 2, y, x - s / 2, y + s * 0.3);
      ctx.bezierCurveTo(x - s / 2, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s / 2, y + s * 0.6, x + s / 2, y + s * 0.3);
      ctx.bezierCurveTo(x + s / 2, y, x, y, x, y + s * 0.3);
      ctx.fill();
    };
    let t = 0;
    const tick = () => {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        if (kind === "luces") {
          const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 40 + p.p));
          ctx.globalAlpha = a;
          ctx.fillStyle = p.c;
          ctx.shadowColor = p.c; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.6, 0, Math.PI * 2); ctx.fill();
          p.y -= 0.15; p.x += Math.sin(t / 60 + p.p) * 0.2;
          if (p.y < -10) p.y = h + 10;
          continue;
        }
        ctx.shadowBlur = 0;
        p.y += p.vy; p.x += p.vx + Math.sin(t / 50 + p.p) * 0.3;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        ctx.globalAlpha = kind === "nieve" ? 0.8 : 0.55;
        ctx.fillStyle = p.c;
        if (kind === "corazones") heart(p.x, p.y, p.r * 2.2);
        else if (kind === "petalos") {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + t / 80);
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [kind, density]);
  return <canvas ref={ref} className="particles" aria-hidden />;
}
