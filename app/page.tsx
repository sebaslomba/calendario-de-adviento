"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import Particles from "@/components/Particles";
import { getSaved, type SavedCal } from "@/lib/client";
import { REVEALS } from "@/lib/calendar";
import { THEMES, themeStyle } from "@/lib/themes";

const FEATURES = [
  { icon: "📷", t: "Fotos y videos", d: "Vuestros recuerdos en marcos tipo polaroid o pantalla de cine." },
  { icon: "🎙️", t: "Audios con tu voz", d: "Un vinilo que gira mientras suena tu mensaje o vuestra canción." },
  { icon: "🎟️", t: "Vales canjeables", d: "Masajes, citas, desayunos… tu pareja los canjea con un sello." },
  { icon: "✍️", t: "Cartas y poemas", d: "Mensajes que se escriben solos, letra por letra." },
  { icon: "🎵", t: "Spotify y YouTube", d: "Pega un enlace y se reproduce dentro del calendario." },
  { icon: "🔐", t: "Preguntas secretas", d: "Días que solo se abren si recuerda vuestra primera cita." },
];

export default function Home() {
  const [saved, setSaved] = useState<SavedCal[]>([]);
  useEffect(() => setSaved(getSaved()), []);
  return (
    <main className="landing" style={themeStyle("noche-nevada")}>
      <Particles kind="nieve" />
      <section className="hero">
        <motion.p className="hero-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>24 días · 24 sorpresas · 1 persona favorita</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          Un calendario de adviento <em>hecho a mano</em> para tu amor
        </motion.h1>
        <motion.p className="hero-sub" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          Llena cada día de diciembre con mensajes, fotos, audios, videos y vales. Comparte un enlace y deja que cada mañana abra una puertita nueva.
        </motion.p>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }}>
          <Link className="btn btn-lg" href="/crear">Crear nuestro calendario 💝</Link>
        </motion.div>
        <div className="hero-doors" aria-hidden>
          {[3, 14, 7, 24, 1, 19, 11].map((n, i) => (
            <motion.div key={n} className="hero-door" initial={{ opacity: 0, y: 40, rotate: (i - 3) * 4 }} animate={{ opacity: 1, y: [0, -8, 0], rotate: (i - 3) * 4 }} transition={{ delay: 0.4 + i * 0.08, y: { repeat: Infinity, duration: 3 + i * 0.3, delay: i * 0.2 } }}>
              <span>{n}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {saved.length > 0 && (
        <section className="section">
          <h2>Tus calendarios</h2>
          <div className="saved-list">
            {saved.map((c) => (
              <div key={c.id} className="saved-item">
                <div><b>{c.title}</b><small>para {c.to || "…"}</small></div>
                <Link className="btn btn-sm" href={`/editar/${c.id}`}>Editar</Link>
                <Link className="btn btn-sm btn-ghost" href={`/c/${c.id}#previa`}>Ver</Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <h2>Todo lo que cabe en una puertita</h2>
        <div className="features">
          {FEATURES.map((f, i) => (
            <motion.div key={f.t} className="feature" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <span>{f.icon}</span><b>{f.t}</b><p>{f.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>7 formas mágicas de abrir cada día</h2>
        <div className="reveal-strip">
          {REVEALS.map((r) => (
            <div key={r.id} className="reveal-pill"><span>{r.emoji}</span><b>{r.name}</b><small>{r.desc}</small></div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>5 diseños · 3 formas (clásico, árbol y corazón)</h2>
        <div className="theme-strip">
          {THEMES.map((t) => (
            <div key={t.id} className="theme-preview" style={t.vars as React.CSSProperties}>
              <div className="mini-doors">{[1, 2, 3, 4, 5, 6].map((n) => <i key={n}>{n}</i>)}</div>
              <b>{t.name}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="section how">
        <h2>Cómo funciona</h2>
        <ol>
          <li><b>Elige el diseño</b> y la forma de tu calendario.</li>
          <li><b>Llena los 24 días</b> con lo que quieras y elige cómo se abre cada uno.</li>
          <li><b>Comparte el enlace</b>: cada día se desbloquea una sorpresa nueva.</li>
        </ol>
        <Link className="btn btn-lg" href="/crear">Empezar ahora ✨</Link>
      </section>
      <footer className="foot">Hecho con 💝 para diciembre</footer>
    </main>
  );
}
