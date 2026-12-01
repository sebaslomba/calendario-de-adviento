"use client";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Block } from "@/lib/types";
import { fontCss } from "@/lib/fonts";

/** Uploaded Blob media is served through /api/archivo on our own domain. */
export function mediaSrc(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith(".blob.vercel-storage.com")) return `/api/archivo?p=${encodeURIComponent(decodeURIComponent(u.pathname.slice(1)))}`;
  } catch {}
  return url;
}

function youtubeId(url: string) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m?.[1];
}
function spotifyEmbed(url: string) {
  const m = url.match(/open\.spotify\.com\/(?:intl-\w+\/)?(track|album|playlist|episode)\/(\w+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
}

function Typewriter({ text }: { text: string }) {
  // Reveal the message letter by letter (fast), tap to skip
  const [n, setN] = useState(0);
  useEffect(() => {
    const step = Math.max(1, Math.ceil(text.length / 160));
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + step)), 22);
    return () => clearInterval(id);
  }, [text]);
  return <span onClick={() => setN(text.length)}>{text.slice(0, n)}<span className="caret">{n < text.length ? "|" : ""}</span></span>;
}

function Vinyl({ url, caption }: { url: string; caption?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const toggle = () => {
    const a = ref.current!;
    if (a.paused) a.play(); else a.pause();
  };
  return (
    <div className="vinyl-wrap">
      <button className={`vinyl ${playing ? "spin" : ""}`} onClick={toggle} aria-label={playing ? "Pausar" : "Reproducir"}>
        <span className="vinyl-label">{playing ? "❚❚" : "▶"}</span>
      </button>
      <div className="vinyl-info">
        <b>{caption || "Escucha esto 🎧"}</b>
        <div className="vinyl-bar"><i style={{ width: `${t * 100}%` }} /></div>
      </div>
      <audio ref={ref} src={mediaSrc(url)} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} />
    </div>
  );
}

function Vale({ b, redeemedAt, onRedeem }: { b: Extract<Block, { type: "vale" }>; redeemedAt?: string; onRedeem?: () => Promise<void> }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className={`ticket ${redeemedAt ? "used" : ""}`}>
      <div className="ticket-left">
        <small>VALE POR</small>
        <h3>{b.title}</h3>
        {b.description && <p>{b.description}</p>}
        {b.validUntil && <small className="ticket-valid">Válido hasta: {b.validUntil}</small>}
      </div>
      <div className="ticket-right">
        {redeemedAt ? (
          <motion.div className="stamp" initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -14 }}>
            CANJEADO
            <small>{new Date(redeemedAt).toLocaleDateString("es")}</small>
          </motion.div>
        ) : onRedeem ? (
          confirm ? (
            <div className="ticket-confirm">
              <span>¿Canjear ahora?</span>
              <button className="btn btn-sm" disabled={busy} onClick={async () => { setBusy(true); await onRedeem(); setBusy(false); }}>Sí 💝</button>
              <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(false)}>Aún no</button>
            </div>
          ) : (
            <button className="btn btn-sm" onClick={() => setConfirm(true)}>Canjear</button>
          )
        ) : (
          <span className="ticket-heart">♥</span>
        )}
      </div>
    </div>
  );
}

export function BlockView({ b, redeemedAt, onRedeem, animate = true }: { b: Block; redeemedAt?: string; onRedeem?: () => Promise<void>; animate?: boolean }) {
  const [zoom, setZoom] = useState(false);
  const [broken, setBroken] = useState(false);
  switch (b.type) {
    case "texto":
      return (
        <div className={`msg msg-${b.style || "carta"}`}>
          {animate && b.text.length < 1200 ? <Typewriter text={b.text} /> : b.text}
        </div>
      );
    case "imagen":
      return (
        <>
          <figure className="polaroid" onClick={() => setZoom(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {broken ? <div className="img-broken">📷 No se pudo cargar esta foto</div> : <img src={mediaSrc(b.url)} alt={b.caption || "Foto"} loading="lazy" onError={() => setBroken(true)} />}
            {b.caption && <figcaption style={b.font ? fontCss(b.font) : undefined}>{b.caption}</figcaption>}
          </figure>
          {zoom && (
            <div className="lightbox" onClick={() => setZoom(false)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaSrc(b.url)} alt={b.caption || "Foto"} />
            </div>
          )}
        </>
      );
    case "audio":
      return <Vinyl url={b.url} caption={b.caption} />;
    case "video": {
      const yt = youtubeId(b.url);
      return (
        <figure className="video-frame">
          {yt ? (
            <iframe src={`https://www.youtube.com/embed/${yt}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen title={b.caption || "Video"} />
          ) : (
            <video src={mediaSrc(b.url)} controls playsInline preload="metadata" />
          )}
          {b.caption && <figcaption>{b.caption}</figcaption>}
        </figure>
      );
    }
    case "vale":
      return <Vale b={b} redeemedAt={redeemedAt} onRedeem={onRedeem} />;
    case "enlace": {
      const sp = spotifyEmbed(b.url);
      const yt = youtubeId(b.url);
      if (sp) return <iframe className="spotify" src={sp} height={152} allow="autoplay; clipboard-write; encrypted-media" loading="lazy" title="Spotify" />;
      // Many music videos block embedding (label/copyright), so songs open in YouTube instead.
      if (yt)
        return (
          <a className="yt-card" href={`https://www.youtube.com/watch?v=${yt}`} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" />
            <span className="yt-play">▶</span>
            <b>{b.label || "Escuchar nuestra canción"}</b>
            <small>Se abre en YouTube</small>
          </a>
        );
      return (
        <a className="link-card" href={b.url} target="_blank" rel="noopener noreferrer">
          <span>🔗</span>
          <b>{b.label || "Abrir enlace"}</b>
          <i>→</i>
        </a>
      );
    }
  }
}

export default function Blocks({ blocks, redeemed, onRedeem }: { blocks: Block[]; redeemed?: Record<string, string>; onRedeem?: (id: string) => Promise<void> }) {
  if (!blocks.length) return <p className="empty-day">Hoy la sorpresa es en persona… 😉 ¡Búscame!</p>;
  return (
    <div className="blocks">
      {blocks.map((b, i) => (
        <motion.div key={b.id} initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.25 + i * 0.25, type: "spring", stiffness: 120, damping: 16 }}>
          <BlockView b={b} redeemedAt={redeemed?.[b.id]} onRedeem={onRedeem ? () => onRedeem(b.id) : undefined} />
        </motion.div>
      ))}
    </div>
  );
}
