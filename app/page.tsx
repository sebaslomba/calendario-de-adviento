"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Particles from "@/components/Particles";
import StampRope from "@/components/StampRope";
import { Door } from "@/components/DoorGrid";
import type { PublicDayMeta } from "@/lib/types";
import { getSaved, type SavedCal } from "@/lib/client";
import { REVEALS } from "@/lib/calendar";
import { THEMES, themeStyle } from "@/lib/themes";
import { precioTxt } from "@/lib/site";
import Steps from "@/components/Steps";
import Footer from "@/components/Footer";

const FEATURES = [
  { t: "Fotos y videos", d: "Vuestros recuerdos en marcos tipo polaroid o pantalla de cine." },
  { t: "Audios con tu voz", d: "Un vinilo que gira mientras suena tu mensaje o vuestra canción." },
  { t: "Vales canjeables", d: "Masajes, citas, desayunos… tu pareja los canjea con un sello." },
  { t: "Cartas y poemas", d: "Mensajes que se escriben solos, letra por letra." },
  { t: "Spotify y YouTube", d: "Pega un enlace y suena desde el calendario." },
  { t: "Preguntas secretas", d: "Días que solo se abren si recuerda vuestra primera cita." },
];

// Sample stamps for the hero: two already torn off, one opened, one waiting for today
const SAMPLE = [7, 1, 14, 3, 24, 11, 19, 2, 9].map((day, i): PublicDayMeta => ({
  day, reveal: "regalo", unlocked: i < 4, unlockDate: `2026-12-${String(day).padStart(2, "0")}`, hasQuestion: false, empty: false,
}));
const sampleDoor = (d: PublicDayMeta, i: number, opened = false) => (
  <Door key={d.day} d={d} index={i} opened={opened} isToday={i === 3} onClick={() => {}} />
);

export default function Home() {
  const [saved, setSaved] = useState<SavedCal[]>([]);
  useEffect(() => setSaved(getSaved()), []);
  // Landing feel: section pieces fade/slide in when they enter the viewport and back out when they leave (both directions)
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".landing .section > *, .landing .foot");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting)),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
    return () => io.disconnect();
  }, [saved]);
  return (
    <main className="landing" style={themeStyle("noche-nevada")}>
      <Particles kind="nieve" />
      <StampRope anchor=".hero-sheet" />
      <section className="hero">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>Un pliego de 24 sorpresas para la persona que amas</motion.h1>
          <motion.p className="hero-sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            Cada día de diciembre es una estampilla. Detrás hay una carta, una foto, un audio o un vale que preparaste tú. Le mandas el enlace y cada mañana despega una nueva.
          </motion.p>
          <Link className="btn btn-lg" href="/crear">Crear nuestro calendario</Link>
          <p className="price-tag"><b>{precioTxt}</b> pago único · lo armas gratis y pagas al compartir</p>
        </div>
        <div aria-hidden>
          <div className="hero-sheet">
            {SAMPLE.map((d, i) => (i === 0 || i === 4 ? <div key={d.day} className="door gone" /> : sampleDoor(d, i, i < 3)))}
          </div>
          <p className="hero-sheet-note">hoy toca la 3</p>
        </div>
      </section>

      {saved.length > 0 && (
        <section className="section">
          <h2>Tus calendarios</h2>
          <div className="saved-list">
            {saved.map((c) => (
              <div key={c.id} className="saved-item glass">
                <div><b>{c.title}</b><small>para {c.to || "…"}</small></div>
                <Link className="btn btn-sm" href={`/editar/${c.id}`}>Editar</Link>
                <Link className="btn btn-sm btn-ghost" href={`/c/${c.id}#previa`}>Ver</Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section accs">
        {[
          { t: "Todo lo que cabe en una estampilla", items: FEATURES.map((f) => [f.t, f.d]) },
          { t: "Y cada día se abre distinto", items: REVEALS.map((r) => [r.name, r.desc]) },
        ].map((g) => (
          <details key={g.t} className="acc glass">
            <summary><h2>{g.t}</h2><small>{g.items.length} ideas</small><span className="plus">+</span></summary>
            <div className="list-cols">
              {g.items.map(([t, d]) => <div key={t}><b>{t}</b><p>{d}</p></div>)}
            </div>
          </details>
        ))}
      </section>

      <section className="section">
        <h2>Cinco pliegos para elegir</h2>
        <div className="theme-strip">
          {THEMES.map((t) => (
            <div key={t.id} className="theme-preview" style={t.vars as React.CSSProperties}>
              <div className="mini-doors">{SAMPLE.slice(1, 7).map((d, i) => sampleDoor(d, i))}</div>
              <b>{t.name}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="section how glass">
        <h2>Así de simple</h2>
        <Steps />
        <Link className="btn btn-lg" href="/crear">Crear nuestro calendario</Link>
      </section>
      <Footer />
    </main>
  );
}
