"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { DayContent, PublicCalendar, PublicDayMeta } from "@/lib/types";
import { getTheme, themeStyle } from "@/lib/themes";
import { dayFontStyle, titleFontStyle } from "@/lib/fonts";
import { celebrate, daysBetween, fmtDate, getOpened, keyFor, markOpened } from "@/lib/client";
import Particles from "./Particles";
import DoorGrid from "./DoorGrid";
import Reveal from "./Reveals";
import Blocks from "./Blocks";

type Phase = "reveal" | "content";

export default function CalendarView({ cal: initial }: { cal: PublicCalendar }) {
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  const [opened, setOpened] = useState<number[]>([]);
  const [active, setActive] = useState<PublicDayMeta | null>(null);
  const [phase, setPhase] = useState<Phase>("reveal");
  const [content, setContent] = useState<DayContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const theme = getTheme(initial.theme);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const k = hash.get("k") || (hash.has("previa") ? keyFor(initial.id) || null : null);
    if (k) { setPreviewKey(k); setIntro(false); }
    setOpened(getOpened(initial.id));
    try { if (sessionStorage.getItem(`adviento:intro:${initial.id}`)) setIntro(false); } catch {}
  }, [initial.id]);

  const cal = useMemo<PublicCalendar>(
    () => (previewKey ? { ...initial, days: initial.days.map((d) => ({ ...d, unlocked: true })) } : initial),
    [initial, previewKey],
  );

  const fetchDay = useCallback(
    async (day: number, answer?: string): Promise<{ data?: DayContent; error?: string }> => {
      const r = await fetch(`/api/calendarios/${cal.id}/dias/${day}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ k: previewKey, answer }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return { error: j.error || "Algo salió mal" };
      return { data: j };
    },
    [cal.id, previewKey],
  );

  const open = async (d: PublicDayMeta) => {
    if (!d.unlocked) {
      const n = daysBetween(cal.today, d.unlockDate);
      setToast(n === 1 ? "Mañana se abre esta puertita… 🌙" : `Faltan ${n} días · se abre el ${fmtDate(d.unlockDate)} ✨`);
      setTimeout(() => setToast(null), 2600);
      return;
    }
    setError(null);
    setContent(null);
    setActive(d);
    // Days with a secret question always ask for the answer (it isn't stored on the device).
    // In preview the owner fetches the day first so the question shows even before its date.
    if (d.reveal === "candado" && d.hasQuestion) {
      setPhase("reveal");
      if (previewKey) { const res = await fetchDay(d.day); if (res.data) setContent(res.data); }
      return;
    }
    setPhase(opened.includes(d.day) ? "content" : "reveal");
    const res = await fetchDay(d.day);
    if (res.error) setError(res.error);
    else setContent(res.data!);
  };

  const onRevealDone = () => {
    if (!active) return;
    markOpened(cal.id, active.day);
    setOpened(getOpened(cal.id));
    setPhase("content");
    celebrate(theme.particles === "corazones" || theme.particles === "petalos" ? "corazones" : "dorado");
  };

  const onRedeem = async (blockId: string) => {
    const r = await fetch(`/api/calendarios/${cal.id}/canjear`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ blockId }) });
    const j = await r.json();
    if (r.ok) {
      setContent((c) => (c ? { ...c, redeemed: { ...c.redeemed, [blockId]: j.at } } : c));
      celebrate("corazones");
    }
  };

  const unlockedCount = cal.days.filter((d) => d.unlocked).length;
  const nextLocked = cal.days.find((d) => !d.unlocked);
  const isCandado = active?.reveal === "candado" && active.hasQuestion;

  if (!cal.paid && !previewKey) {
    return (
      <main className="center-page" style={{ ...themeStyle(cal.theme), ...titleFontStyle(cal.titleFont) }}>
        <Particles kind={theme.particles} density={0.5} />
        <div className="panel">
          <h1>Un regalo en camino 🎁</h1>
          <p>{cal.from || "Alguien especial"} está terminando de preparar este calendario para {cal.to || "ti"}. Vuelve a abrir este enlace en un ratito.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="calendar-page" style={{ ...themeStyle(cal.theme, cal.colors), ...titleFontStyle(cal.titleFont) }}>
      <Particles kind={theme.particles} />
      {previewKey && <div className="preview-banner">👀 Vista previa: ves todos los días abiertos. Tu pareja los verá según la fecha.</div>}

      <AnimatePresence>
        {intro && (
          <motion.section className="intro" exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 0.6 }}>
            <motion.div className="intro-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
              <p className="intro-for">Para <b>{cal.to || "ti"}</b></p>
              <h1>{cal.title}</h1>
              {cal.intro && <p className="intro-text">{cal.intro}</p>}
              <p className="intro-from">con todo mi amor, {cal.from || "yo"} 💝</p>
              <button className="btn btn-lg" onClick={() => { setIntro(false); try { sessionStorage.setItem(`adviento:intro:${cal.id}`, "1"); } catch {} celebrate("corazones"); }}>
                Abrir mi calendario
              </button>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      {!intro && (
        <section className="calendar-wrap">
          <header className="calendar-head">
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>{cal.title}</motion.h1>
            <p className="calendar-sub">
              de <b>{cal.from || "…"}</b> para <b>{cal.to || "…"}</b> · {opened.length}/24 sorpresas abiertas
            </p>
            <div className="progress"><i style={{ width: `${(opened.length / 24) * 100}%` }} /></div>
            {!previewKey && nextLocked && unlockedCount > 0 && <p className="calendar-next">Próxima sorpresa: {fmtDate(nextLocked.unlockDate)}</p>}
            {!previewKey && unlockedCount === 0 && <p className="calendar-next">La primera puertita se abre el {fmtDate(cal.days[0].unlockDate)} 🌟</p>}
          </header>
          <DoorGrid layout={cal.layout} days={cal.days} seed={cal.id} opened={opened} today={cal.today} onOpen={open} />
        </section>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {active && (
          <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setActive(null)}>
            <motion.div className="modal-card" initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "40%", opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
              <button className="modal-close" onClick={() => setActive(null)} aria-label="Cerrar">×</button>
              <p className="modal-day">Día {active.day}</p>
              {phase === "reveal" ? (
                <Reveal
                  type={isCandado ? "candado" : active.reveal === "candado" ? "regalo" : active.reveal}
                  day={active.day}
                  question={active.question || content?.question}
                  onDone={onRevealDone}
                  onAnswer={async (answer) => {
                    const res = await fetchDay(active.day, answer);
                    if (res.error) return res.error;
                    setContent(res.data!);
                    return null;
                  }}
                />
              ) : (
                <div className={`day-content ${content?.font ? "has-day-font" : ""}`} style={dayFontStyle(content?.font)}>
                  {(content?.title || active.title) && (
                    <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{content?.title || active.title}</motion.h2>
                  )}
                  {error ? <p className="lock-err">{error}</p> : content ? <Blocks blocks={content.blocks} redeemed={content.redeemed} onRedeem={previewKey ? undefined : onRedeem} /> : <div className="loader">✨</div>}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
