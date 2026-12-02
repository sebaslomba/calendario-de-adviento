"use client";
import { useEffect, useRef } from "react";

/** Halo cálido que sigue al mouse, como una vela. Solo con mouse (no en táctil). */
export default function CandleLight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      el.style.transform = `translate(${x}px, ${y}px)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY; el.style.opacity = "1";
      if (calm) { x = tx; y = ty; el.style.transform = `translate(${x}px, ${y}px)`; } else if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { el.style.opacity = "0"; };
    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => { removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className="candle-light" aria-hidden />;
}
