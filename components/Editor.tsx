"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Block, BlockType, Calendar, Day } from "@/lib/types";
import { REVEALS } from "@/lib/calendar";
import { themeStyle, getTheme } from "@/lib/themes";
import { FONTS, dayFontStyle, fontCss, titleFontStyle } from "@/lib/fonts";
import { keyFor, remember, uploadFile } from "@/lib/client";
import SettingsForm, { type Settings } from "./SettingsForm";
import { BlockView } from "./Blocks";
import Particles from "./Particles";

type EditableCal = Omit<Calendar, "editKeyHash"> & { paid?: boolean; pago?: { amount: number; currency: string; banco: string; alias: string; titular: string; whatsapp: string } };
const money = (p: { amount: number; currency: string }) =>
  new Intl.NumberFormat("es-PY", { style: "currency", currency: p.currency, maximumFractionDigits: 0 }).format(p.amount);

const BLOCK_TYPES: { type: BlockType; label: string; icon: string }[] = [
  { type: "texto", label: "Mensaje", icon: "✍️" },
  { type: "imagen", label: "Foto", icon: "📷" },
  { type: "audio", label: "Audio", icon: "🎙️" },
  { type: "video", label: "Video", icon: "🎬" },
  { type: "vale", label: "Vale", icon: "🎟️" },
  { type: "enlace", label: "Canción / enlace", icon: "🎵" },
];

const VALE_IDEAS = [
  "Un desayuno en la cama", "Un masaje de 30 minutos", "Una noche de pelis elegida por ti", "Una cita sorpresa",
  "Un día sin lavar los platos", "Un abrazo de 5 minutos", "Una cena a la luz de las velas", "Un paseo para ver las luces de Navidad",
  "Un baile lento en la cocina", "Hacer galletas navideñas juntos", "Un sí a lo que quieras (dentro de lo razonable 😇)", "Una carta escrita a mano",
];
const MSG_IDEAS = [
  "El día que supe que eras tú fue cuando…", "Tres cosas que amo de ti: …", "Mi recuerdo favorito contigo es…",
  "Lo que más quiero vivir contigo el año que viene es…", "Gracias por…", "Si pudiera regalarte cualquier cosa sería…",
];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const uid = () => Math.random().toString(36).slice(2, 10);

function newBlock(type: BlockType): Block {
  switch (type) {
    case "texto": return { id: uid(), type, text: "", style: "carta" };
    case "vale": return { id: uid(), type, title: pick(VALE_IDEAS) };
    case "enlace": return { id: uid(), type, url: "" };
    default: return { id: uid(), type, url: "" } as Block;
  }
}

function MediaInput({ b, accept, calId, k, blob, onUrl }: { b: Extract<Block, { url: string }>; accept: string; calId: string; k: string; blob: boolean; onUrl: (u: string) => void }) {
  const [p, setP] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="media-input">
      <label className="upload-btn">
        <input type="file" accept={accept} hidden onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setErr(null); setP(0);
          try { onUrl(await uploadFile(f, calId, k, blob, setP)); } catch (er) { setErr((er as Error).message); }
          setP(null);
        }} />
        {p !== null ? `Subiendo… ${Math.round(p)}%` : b.url ? "Cambiar archivo" : "Subir archivo"}
      </label>
      <input className="url-input" value={b.url.startsWith("/api/media/") ? "" : b.url} onChange={(e) => onUrl(e.target.value)} placeholder="…o pega un enlace (https://…)" />
      {err && <p className="lock-err">{err}</p>}
    </div>
  );
}

function BlockEditor({ b, onChange, onRemove, onMove, onPatch, calId, k, blob }: { b: Block; onChange: (b: Block) => void; onRemove: () => void; onMove: (dir: -1 | 1) => void; onPatch: (id: string, patch: Partial<Block>) => void; calId: string; k: string; blob: boolean }) {
  const meta = BLOCK_TYPES.find((t) => t.type === b.type)!;
  return (
    <motion.div layout className="block-editor" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }}>
      <div className="block-editor-head">
        <b>{meta.icon} {meta.label}</b>
        <span>
          <button onClick={() => onMove(-1)} aria-label="Subir">↑</button>
          <button onClick={() => onMove(1)} aria-label="Bajar">↓</button>
          <button onClick={onRemove} aria-label="Eliminar">🗑</button>
        </span>
      </div>
      {b.type === "texto" && (
        <>
          <textarea rows={5} value={b.text} onChange={(e) => onChange({ ...b, text: e.target.value })} placeholder="Escribe desde el corazón…" />
          <div className="mini-row">
            {(["carta", "nota", "poema"] as const).map((s) => (
              <button key={s} className={`chip ${b.style === s ? "sel" : ""}`} onClick={() => onChange({ ...b, style: s })}>
                {s === "carta" ? "📜 Carta" : s === "nota" ? "📝 Nota adhesiva" : "🌙 Poema"}
              </button>
            ))}
            <button className="chip ghost" onClick={() => onChange({ ...b, text: (b.text ? b.text + "\n\n" : "") + pick(MSG_IDEAS) })}>💡 Inspírame</button>
          </div>
        </>
      )}
      {(b.type === "imagen" || b.type === "audio" || b.type === "video") && (
        <>
          <MediaInput b={b} accept={`${b.type === "imagen" ? "image" : b.type}/*`} calId={calId} k={k} blob={blob} onUrl={(url) => onPatch(b.id, { url })} />
          <input value={b.caption || ""} onChange={(e) => onChange({ ...b, caption: e.target.value })} placeholder={b.type === "audio" ? "Título (ej: Nuestra canción)" : "Pie de foto / descripción"} />
          {b.type === "imagen" && (
            <div className="day-font-picker">
              <button className={`chip ${!b.font ? "sel" : ""}`} onClick={() => onChange({ ...b, font: undefined })}>Letra de la foto: predeterminada</button>
              {FONTS.map((f) => (
                <button key={f.id} className={`chip font-chip ${b.font === f.id ? "sel" : ""}`} style={fontCss(f.id)} onClick={() => onChange({ ...b, font: f.id })}>{f.name}</button>
              ))}
            </div>
          )}
          {b.url && <div className="block-preview"><BlockView b={b} animate={false} /></div>}
        </>
      )}
      {b.type === "vale" && (
        <>
          <div className="mini-row">
            <input value={b.title} onChange={(e) => onChange({ ...b, title: e.target.value })} placeholder="Vale por…" />
            <button className="chip ghost" onClick={() => onChange({ ...b, title: pick(VALE_IDEAS) })}>🎲 Idea</button>
          </div>
          <input value={b.description || ""} onChange={(e) => onChange({ ...b, description: e.target.value })} placeholder="Detalles o condiciones (opcional)" />
          <input value={b.validUntil || ""} onChange={(e) => onChange({ ...b, validUntil: e.target.value })} placeholder="Válido hasta (opcional, ej: 31 de enero)" />
          <div className="block-preview"><BlockView b={b} animate={false} /></div>
        </>
      )}
      {b.type === "enlace" && (
        <>
          <input value={b.url} onChange={(e) => onChange({ ...b, url: e.target.value })} placeholder="Enlace de Spotify, YouTube o cualquier web" />
          <input value={b.label || ""} onChange={(e) => onChange({ ...b, label: e.target.value })} placeholder="Texto del botón (opcional)" />
          {/^https?:\/\//.test(b.url) && <div className="block-preview"><BlockView b={b} animate={false} /></div>}
        </>
      )}
    </motion.div>
  );
}

function DayEditor({ day, onChange, onPatch, calId, k, blob }: { day: Day; onChange: (d: Day) => void; onPatch: (id: string, patch: Partial<Block>) => void; calId: string; k: string; blob: boolean }) {
  const setBlocks = (blocks: Block[]) => onChange({ ...day, blocks });
  return (
    <div className={`day-editor ${day.font ? "has-day-font" : ""}`} style={dayFontStyle(day.font)}>
      <h2>Día {day.day}</h2>
      <div className="field-row">
        <label className="field">
          <span>Título del día (opcional)</span>
          <input value={day.title || ""} onChange={(e) => onChange({ ...day, title: e.target.value })} placeholder="Ej: Nuestra primera cita" maxLength={120} />
        </label>
        <label className="field">
          <span>Pista en la puertita (visible antes de abrir)</span>
          <input value={day.teaser || ""} onChange={(e) => onChange({ ...day, teaser: e.target.value })} placeholder="Ej: 🎶 o «ponte cómoda»" maxLength={40} />
        </label>
      </div>
      <div className="field">
        <span>Tipografía de este día (título y mensajes)</span>
        <div className="day-font-picker">
          <button className={`chip ${!day.font ? "sel" : ""}`} onClick={() => onChange({ ...day, font: undefined })}>Predeterminada</button>
          {FONTS.map((f) => (
            <button key={f.id} className={`chip font-chip ${day.font === f.id ? "sel" : ""}`} style={fontCss(f.id)} onClick={() => onChange({ ...day, font: f.id })}>
              {f.name}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>¿Cómo se abre?</span>
        <div className="reveal-picker">
          {REVEALS.map((r) => (
            <button key={r.id} className={`chip-card ${day.reveal === r.id ? "sel" : ""}`} onClick={() => onChange({ ...day, reveal: r.id })}>
              <span className="chip-icon">{r.emoji}</span>
              <b>{r.name}</b>
              <small>{r.desc}</small>
            </button>
          ))}
        </div>
      </div>
      {day.reveal === "candado" && (
        <div className="field-row">
          <label className="field">
            <span>Pregunta secreta</span>
            <input value={day.question || ""} onChange={(e) => onChange({ ...day, question: e.target.value })} placeholder="¿Dónde fue nuestro primer beso?" />
          </label>
          <label className="field">
            <span>Respuesta (no importan mayúsculas ni tildes)</span>
            <input value={day.answer || ""} onChange={(e) => onChange({ ...day, answer: e.target.value })} placeholder="en el parque" />
          </label>
        </div>
      )}

      <div className="field">
        <span>Contenido de la sorpresa</span>
        <AnimatePresence initial={false}>
          {day.blocks.map((b, i) => (
            <BlockEditor
              key={b.id} b={b} calId={calId} k={k} blob={blob} onPatch={onPatch}
              onChange={(nb) => setBlocks(day.blocks.map((x) => (x.id === b.id ? nb : x)))}
              onRemove={() => setBlocks(day.blocks.filter((x) => x.id !== b.id))}
              onMove={(dir) => {
                const j = i + dir;
                if (j < 0 || j >= day.blocks.length) return;
                const arr = [...day.blocks];
                [arr[i], arr[j]] = [arr[j], arr[i]];
                setBlocks(arr);
              }}
            />
          ))}
        </AnimatePresence>
        {!day.blocks.length && <p className="field-help">Añade lo que quieras: un mensaje, fotos, un audio con tu voz, un video, un vale… puedes combinar varios.</p>}
        <div className="add-blocks">
          {BLOCK_TYPES.map((t) => (
            <button key={t.type} className="add-block" onClick={() => setBlocks([...day.blocks, newBlock(t.type)])}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Editor({ id, blob }: { id: string; blob: boolean }) {
  const [k, setK] = useState<string | null>(null);
  const [cal, setCal] = useState<EditableCal | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<"dias" | "ajustes">("dias");
  const [sel, setSel] = useState(1);
  const [status, setStatus] = useState<"ok" | "pending" | "saving" | "error">("ok");
  const [share, setShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef<EditableCal | null>(null);

  useEffect(() => {
    const hk = new URLSearchParams(window.location.hash.slice(1)).get("k");
    const key = hk || keyFor(id) || null;
    if (!key) { setErr("Necesitas el enlace de edición (el que termina en #k=…) para editar este calendario."); return; }
    setK(key);
    fetch(`/api/calendarios/${id}?k=${encodeURIComponent(key)}`).then(async (r) => {
      const j = await r.json();
      if (!r.ok) { setErr(j.error); return; }
      setCal(j);
      latest.current = j;
      remember({ id, key, title: j.title, to: j.to, savedAt: new Date().toISOString() });
      if (hk) history.replaceState(null, "", `/editar/${id}`);
    });
  }, [id]);


  const save = useCallback(async () => {
    if (!latest.current || !k) return;
    setStatus("saving");
    const r = await fetch(`/api/calendarios/${id}?k=${encodeURIComponent(k)}`, {
      method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(latest.current),
    });
    setStatus(r.ok ? "ok" : "error");
    if (r.ok) remember({ id, key: k, title: latest.current.title, to: latest.current.to, savedAt: new Date().toISOString() });
  }, [id, k]);

  const update = (next: EditableCal) => {
    setCal(next);
    latest.current = next;
    setStatus("pending");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(save, 900);
  };

  // Async changes (uploads) must apply to the latest state, not to the snapshot
  // taken when the upload started, or they overwrite edits made meanwhile.
  const patchBlock = (blockId: string, patch: Partial<Block>) => {
    const cur = latest.current;
    if (!cur) return;
    update({ ...cur, days: cur.days.map((d) => ({ ...d, blocks: d.blocks.map((x) => (x.id === blockId ? ({ ...x, ...patch } as Block) : x)) })) });
  };

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (status !== "ok") e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  if (err) return <main className="center-page"><div className="panel"><h1>Ups 💔</h1><p>{err}</p><Link className="btn" href="/">Volver al inicio</Link></div></main>;
  if (!cal || !k) return <main className="center-page"><div className="loader big">🎄</div></main>;

  const day = cal.days.find((d) => d.day === sel)!;
  const filled = cal.days.filter((d) => d.blocks.length).length;
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/c/${id}` : `/c/${id}`;
  const editUrl = typeof window !== "undefined" ? `${window.location.origin}/editar/${id}#k=${k}` : "";

  return (
    <main className="editor-page" style={{ ...themeStyle(cal.theme), ...titleFontStyle(cal.titleFont) }}>
      <Particles kind={getTheme(cal.theme).particles} density={0.5} />
      <header className="editor-top">
        <Link href="/" className="brand">💝 Adviento para dos</Link>
        <span className={`save-status ${status}`}>
          {status === "ok" ? "Guardado ✓" : status === "saving" ? "Guardando…" : status === "pending" ? "Cambios sin guardar" : "Error al guardar ⚠️"}
        </span>
        <div className="editor-actions">
          <button className="btn btn-ghost" onClick={async () => { await save(); window.open(`/c/${id}#k=${k}`, "_blank"); }}>👀 Vista previa</button>
          <button className="btn" onClick={async () => { await save(); setShare(true); }}>Compartir 💌</button>
        </div>
      </header>

      <div className="tabs">
        <button className={tab === "dias" ? "sel" : ""} onClick={() => setTab("dias")}>Los 24 días <small>{filled}/24 listos</small></button>
        <button className={tab === "ajustes" ? "sel" : ""} onClick={() => setTab("ajustes")}>Diseño y ajustes</button>
      </div>

      {tab === "ajustes" ? (
        <section className="panel">
          <SettingsForm value={cal as Settings} onChange={(s) => update({ ...latest.current!, ...s })} />
        </section>
      ) : (
        <section className="editor-grid">
          <nav className="day-tiles">
            {cal.days.map((d) => (
              <button key={d.day} className={`day-tile ${d.day === sel ? "sel" : ""} ${d.blocks.length ? "filled" : ""}`} onClick={() => setSel(d.day)}>
                <b>{d.day}</b>
                <small>{d.blocks.length ? `${REVEALS.find((r) => r.id === d.reveal)?.emoji} ${d.blocks.length}` : "vacío"}</small>
              </button>
            ))}
          </nav>
          <div className="panel">
            <DayEditor day={day} calId={id} k={k} blob={blob} onPatch={patchBlock} onChange={(nd) => { const cur = latest.current!; update({ ...cur, days: cur.days.map((x) => (x.day === nd.day ? nd : x)) }); }} />
            <div className="day-nav">
              <button className="btn btn-ghost" style={{ visibility: sel === 1 ? "hidden" : "visible" }} onClick={() => setSel(sel - 1)}>← Día {sel - 1}</button>
              <button className="btn btn-ghost" style={{ visibility: sel === 24 ? "hidden" : "visible" }} onClick={() => setSel(sel + 1)}>Día {sel + 1} →</button>
            </div>
          </div>
        </section>
      )}

      <AnimatePresence>
        {share && (
          <motion.div className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setShare(false)}>
            <motion.div className="modal-card share" initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }}>
              <button className="modal-close" onClick={() => setShare(false)}>×</button>
              {cal.paid === false && cal.pago ? (
                <>
                  <h2>¡Quedó hermoso! 🎄</h2>
                  <p>Falta un último detalle para que {cal.to || "tu pareja"} empiece a abrir sus puertitas: un único aporte de <b>{money(cal.pago)}</b>. Mientras tanto, puedes seguir editándolo y mirarlo en vista previa todo lo que quieras.</p>
                  <div className="pay-box">
                    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
                      <filter id="glass-warp"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="7" /><feDisplacementMap in="SourceGraphic" scale="18" xChannelSelector="R" yChannelSelector="G" /></filter>
                    </svg>
                    <div className="pay-head"><b>{cal.pago.banco}</b><small>{cal.pago.titular}</small></div>
                    <small className="pay-label">Alias</small>
                    <button className="pay-alias" onClick={() => { navigator.clipboard.writeText(cal.pago!.alias); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
                      {cal.pago.alias}
                      <em>{copied ? "¡Copiado! ✓" : "Toca para copiar"}</em>
                    </button>
                  </div>
                  <p className="field-help">Código de tu calendario: <b>{id}</b></p>
                  {cal.pago.whatsapp && (
                    <a className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${cal.pago.whatsapp}?text=${encodeURIComponent(`Hola! Ya transferí para activar mi calendario "${cal.title}" (código ${id}). Te paso el comprobante:`)}`}>Enviar comprobante por WhatsApp</a>
                  )}
                  <p className="field-help">Apenas veamos tu comprobante activamos el enlace ✨ Recarga esta página y aquí te aparecerá para compartirlo.</p>
                </>
              ) : (
                <>
                  <h2>¡Listo para regalar! 💌</h2>
                  <p>Envía este enlace a {cal.to || "tu pareja"}. Cada día se abrirá una nueva puertita.</p>
                  <div className="copy-row">
                    <input readOnly value={shareUrl} onFocus={(e) => e.target.select()} />
                    <button className="btn" onClick={() => navigator.clipboard.writeText(shareUrl)}>Copiar</button>
                  </div>
                  <a className="btn btn-whatsapp" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`Te preparé algo especial para diciembre 💝 ${shareUrl}`)}`}>Enviar por WhatsApp</a>
                </>
              )}
              <hr />
              <p className="field-help"><b>Tu enlace secreto de edición</b> (guárdalo, no lo compartas): con él puedes seguir editando desde otro dispositivo.</p>
              <div className="copy-row">
                <input readOnly value={editUrl} onFocus={(e) => e.target.select()} />
                <button className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(editUrl)}>Copiar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
