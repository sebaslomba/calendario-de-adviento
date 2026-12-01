"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { RevealId } from "@/lib/types";

export interface RevealProps {
  day: number;
  onDone: () => void;
  /** candado only: validates the answer on the server; resolves true when correct */
  onAnswer?: (answer: string) => Promise<string | null>;
  question?: string;
}

const vibrate = (ms: number | number[]) => {
  try { navigator.vibrate?.(ms); } catch {}
};

/* ---------------- 🎁 Gift box ---------------- */
function Regalo({ day, onDone }: RevealProps) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const open = () => {
    if (stage) return;
    vibrate(30);
    setStage(1);
    setTimeout(() => setStage(2), 650);
    setTimeout(onDone, 1500);
  };
  return (
    <div className="reveal-stage" onClick={open} role="button" aria-label="Abrir el regalo">
      <motion.div className="gift" animate={stage === 0 ? { rotate: [0, -3, 3, -2, 0] } : { scale: 1.05 }} transition={stage === 0 ? { repeat: Infinity, duration: 1.6, repeatDelay: 0.8 } : {}}>
        <motion.div className="gift-lid" animate={stage === 2 ? { y: -260, rotate: -35, opacity: 0 } : {}} transition={{ duration: 0.8, ease: "easeOut" }}>
          <motion.div className="gift-bow" animate={stage >= 1 ? { scale: [1, 1.3, 0], rotate: 90 } : {}} transition={{ duration: 0.6 }}>
            <span /><span />
          </motion.div>
        </motion.div>
        <div className="gift-box">
          <motion.div className="gift-ribbon-v" animate={stage >= 1 ? { scaleY: 0 } : {}} transition={{ duration: 0.5 }} />
          <div className="gift-tag">{day}</div>
        </div>
        <AnimatePresence>{stage === 2 && <motion.div className="gift-glow" initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1.6 }} transition={{ duration: 0.9 }} />}</AnimatePresence>
      </motion.div>
      <p className="reveal-hint">{stage === 0 ? "Toca el lazo para abrir tu regalo" : "✨"}</p>
    </div>
  );
}

/* ---------------- 💌 Envelope ---------------- */
function Sobre({ day, onDone }: RevealProps) {
  const [stage, setStage] = useState(0);
  const open = () => {
    if (stage) return;
    vibrate(20);
    setStage(1);
    setTimeout(() => setStage(2), 500);
    setTimeout(onDone, 1600);
  };
  return (
    <div className="reveal-stage" onClick={open} role="button" aria-label="Abrir el sobre">
      <div className="envelope">
        <motion.div className="env-letter" animate={stage === 2 ? { y: -120 } : {}} transition={{ duration: 0.8, ease: "easeOut" }}>
          <span>Día {day}</span>
          <i>con amor</i>
        </motion.div>
        <div className="env-body" />
        <motion.div className="env-flap" style={{ transformOrigin: "top" }} animate={stage >= 1 ? { rotateX: 180 } : {}} transition={{ duration: 0.5 }} />
        <motion.div className="env-seal" animate={stage >= 1 ? { scale: [1, 1.2, 0], rotate: 40, opacity: 0 } : { scale: [1, 1.06, 1] }} transition={stage >= 1 ? { duration: 0.4 } : { repeat: Infinity, duration: 1.4 }}>
          ❤
        </motion.div>
      </div>
      <p className="reveal-hint">{stage === 0 ? "Rompe el sello de lacre" : "…"}</p>
    </div>
  );
}

/* ---------------- 🪙 Scratch card ---------------- */
function Raspar({ day, onDone }: RevealProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(false);
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    const W = c.width, H = c.height;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#b8862b"); g.addColorStop(0.3, "#f7dc8b"); g.addColorStop(0.55, "#c9973a"); g.addColorStop(0.8, "#f9e7a8"); g.addColorStop(1, "#a8741c");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    ctx.fillStyle = "rgba(90,55,10,.75)"; ctx.font = "700 30px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(`✦ Día ${day} ✦`, W / 2, H / 2 - 6);
    ctx.font = "600 18px system-ui, sans-serif"; ctx.fillText("raspa aquí con el dedo", W / 2, H / 2 + 24);
  }, [day]);
  const scratch = (e: React.PointerEvent) => {
    if (done.current || (e.buttons === 0 && e.pointerType === "mouse")) return;
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * c.width, y = ((e.clientY - r.top) / r.height) * c.height;
    const ctx = c.getContext("2d")!;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    if (Math.random() < 0.25) {
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      for (let i = 3; i < data.length; i += 64) if (data[i] === 0) clear++;
      const p = clear / (data.length / 64);
      setPct(p);
      if (p > 0.5) { done.current = true; vibrate(40); setTimeout(onDone, 400); }
    }
  };
  return (
    <div className="reveal-stage">
      <div className="scratch">
        <div className="scratch-under">💝<span>¡Sorpresa!</span></div>
        <motion.canvas ref={ref} width={320} height={200} onPointerMove={scratch} onPointerDown={scratch} animate={pct > 0.5 ? { opacity: 0 } : {}} style={{ touchAction: "none" }} />
      </div>
      <p className="reveal-hint">Raspa la escarcha dorada {pct > 0.05 && `· ${Math.min(100, Math.round(pct * 200))}%`}</p>
    </div>
  );
}

/* ---------------- 🃏 Flip card ---------------- */
function Carta({ day, onDone }: RevealProps) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="reveal-stage">
      <motion.div
        className="flipcard"
        onClick={() => { if (!flipped) { setFlipped(true); vibrate(20); setTimeout(onDone, 1300); } }}
        animate={flipped ? { rotateY: 180, scale: [1, 1.15, 1.05] } : { y: [0, -8, 0] }}
        transition={flipped ? { duration: 0.9 } : { repeat: Infinity, duration: 2.2 }}
        role="button" aria-label="Girar la carta"
      >
        <div className="flip-face flip-back"><span>✦</span><b>{day}</b><span>✦</span></div>
        <div className="flip-face flip-front">💖</div>
      </motion.div>
      <p className="reveal-hint">Toca la carta para girarla</p>
    </div>
  );
}

/* ---------------- 🔮 Snow globe ---------------- */
function BolaNieve({ day, onDone }: RevealProps) {
  const [shakes, setShakes] = useState(0);
  const need = 5;
  const [key, setKey] = useState(0);
  const shake = () => {
    if (shakes >= need) return;
    vibrate(25);
    setKey((k) => k + 1);
    const n = shakes + 1;
    setShakes(n);
    if (n >= need) setTimeout(onDone, 1100);
  };
  useEffect(() => {
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (a && Math.abs((a.x || 0)) + Math.abs((a.y || 0)) > 28) shake();
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  });
  const flakes = Array.from({ length: 10 + shakes * 6 });
  return (
    <div className="reveal-stage" onClick={shake} role="button" aria-label="Agitar la bola de nieve">
      <motion.div key={key} className="globe" animate={shakes >= need ? { scale: [1, 1.15, 0], opacity: [1, 1, 0] } : key ? { rotate: [0, -14, 12, -8, 0], x: [0, -10, 10, -4, 0] } : {}} transition={{ duration: shakes >= need ? 1 : 0.5 }}>
        <div className="globe-glass">
          {flakes.map((_, i) => (
            <motion.i key={i} initial={{ x: Math.random() * 160 - 80, y: -70 + Math.random() * 40 }} animate={{ y: 70, x: Math.random() * 160 - 80 }} transition={{ duration: 1.5 + Math.random() * 2, repeat: Infinity, delay: Math.random() }} />
          ))}
          <span className="globe-house">🏠</span>
          <span className="globe-num">{day}</span>
        </div>
        <div className="globe-base" />
      </motion.div>
      <div className="dots">{Array.from({ length: need }).map((_, i) => <b key={i} className={i < shakes ? "on" : ""} />)}</div>
      <p className="reveal-hint">Agítala (o tócala) {need - shakes > 0 ? `${need - shakes} veces más` : "✨"}</p>
    </div>
  );
}

/* ---------------- 💓 Heartbeat (press & hold) ---------------- */
function Corazon({ onDone }: RevealProps) {
  const [p, setP] = useState(0);
  const holding = useRef(false);
  const done = useRef(false);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      setP((v) => {
        if (done.current) return 1;
        const nv = holding.current ? Math.min(1, v + 0.012) : Math.max(0, v - 0.03);
        if (nv >= 1 && !done.current) { done.current = true; vibrate([30, 60, 30]); setTimeout(onDone, 700); }
        return nv;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  const R = 92, C = 2 * Math.PI * R;
  return (
    <div className="reveal-stage">
      <div
        className="hold-heart"
        onPointerDown={() => { holding.current = true; vibrate(10); }}
        onPointerUp={() => (holding.current = false)}
        onPointerLeave={() => (holding.current = false)}
        onContextMenu={(e) => e.preventDefault()}
        style={{ touchAction: "none" }}
      >
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r={R} className="ring-bg" /><circle cx="100" cy="100" r={R} className="ring" strokeDasharray={C} strokeDashoffset={C * (1 - p)} /></svg>
        <motion.span animate={p >= 1 ? { scale: 4, opacity: 0 } : { scale: [1 + p * 0.5, 1.15 + p * 0.6, 1 + p * 0.5] }} transition={p >= 1 ? { duration: 0.6 } : { repeat: Infinity, duration: Math.max(0.25, 0.9 - p * 0.7) }}>
          ❤️
        </motion.span>
      </div>
      <p className="reveal-hint">Mantén pulsado el corazón hasta que se llene</p>
    </div>
  );
}

/* ---------------- 🔐 Secret padlock ---------------- */
function Candado({ onDone, onAnswer, question }: RevealProps) {
  const [value, setValue] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAnswer || busy) return;
    setBusy(true);
    const error = await onAnswer(value);
    setBusy(false);
    if (error) { setErr(error); setShakeKey((k) => k + 1); vibrate([40, 40, 40]); return; }
    setOpen(true); vibrate(40);
    setTimeout(onDone, 900);
  };
  return (
    <div className="reveal-stage">
      <motion.div key={shakeKey} className="padlock" animate={shakeKey ? { x: [0, -12, 12, -8, 8, 0] } : {}} transition={{ duration: 0.45 }}>
        <motion.div className="shackle" animate={open ? { y: -26, rotateY: 180 } : {}} transition={{ duration: 0.5 }} />
        <div className="lock-body">{open ? "🔓" : "♥"}</div>
      </motion.div>
      <form className="lock-form" onSubmit={submit}>
        <p className="lock-q">{question || "¿Cuál es la palabra secreta?"}</p>
        <input autoFocus value={value} onChange={(e) => { setValue(e.target.value); setErr(null); }} placeholder="Tu respuesta…" />
        <button className="btn" disabled={busy || !value.trim()}>{busy ? "…" : "Abrir"}</button>
        {err && <p className="lock-err">{err}</p>}
      </form>
    </div>
  );
}

export default function Reveal({ type, ...props }: RevealProps & { type: RevealId }) {
  switch (type) {
    case "sobre": return <Sobre {...props} />;
    case "raspar": return <Raspar {...props} />;
    case "carta": return <Carta {...props} />;
    case "bola-nieve": return <BolaNieve {...props} />;
    case "corazon": return <Corazon {...props} />;
    case "candado": return <Candado {...props} />;
    default: return <Regalo {...props} />;
  }
}
