"use client";
import type { Calendar, LayoutId } from "@/lib/types";
import { THEMES, getTheme, themeStyle } from "@/lib/themes";
import { TITLE_FONTS, titleFontStyle } from "@/lib/fonts";

export type Settings = Pick<Calendar, "title" | "from" | "to" | "intro" | "theme" | "titleFont" | "colors" | "layout" | "startDate" | "timeZone" | "unlockMode">;

const LAYOUTS: { id: LayoutId; name: string; icon: string; desc: string }[] = [
  { id: "cuadricula", name: "Clásico", icon: "▦", desc: "Puertitas mezcladas de distintos tamaños" },
  { id: "arbol", name: "Árbol", icon: "🎄", desc: "Un árbol de Navidad con el 24 como estrella" },
  { id: "corazon", name: "Corazón", icon: "❤", desc: "Las 24 puertitas forman un corazón" },
];

const COLOR_FIELDS: [keyof NonNullable<Settings["colors"]>, string][] = [
  ["bg", "Fondo"],
  ["door", "Estampillas"],
  ["ink", "Números"],
  ["accent", "Detalles"],
];

export function defaultSettings(): Settings {
  const year = new Date().getFullYear();
  let tz = "America/Argentina/Buenos_Aires";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch {}
  return { title: "Nuestro adviento", from: "", to: "", intro: "", theme: "noche-nevada", titleFont: "elegante", layout: "cuadricula", startDate: `${year}-12-01`, timeZone: tz, unlockMode: "fecha" };
}

export default function SettingsForm({ value, onChange }: { value: Settings; onChange: (v: Settings) => void }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...value, [k]: v });
  return (
    <div className="settings">
      <div className="field-row">
        <label className="field">
          <span>De parte de</span>
          <input value={value.from} onChange={(e) => set("from", e.target.value)} placeholder="Tu nombre o apodo" maxLength={60} />
        </label>
        <label className="field">
          <span>Para</span>
          <input value={value.to} onChange={(e) => set("to", e.target.value)} placeholder="Tu amor 💕" maxLength={60} />
        </label>
      </div>
      <label className="field">
        <span>Título del calendario</span>
        <input value={value.title} onChange={(e) => set("title", e.target.value)} maxLength={120} />
      </label>
      <label className="field">
        <span>Mensaje de bienvenida (opcional)</span>
        <textarea value={value.intro || ""} onChange={(e) => set("intro", e.target.value)} rows={3} maxLength={1000} placeholder="Cada día de diciembre tendrás una sorpresa nueva…" />
      </label>

      <div className="field">
        <span>Tipografía del título</span>
        <div className="font-picker">
          {TITLE_FONTS.map((f) => (
            <button type="button" key={f.id} className={`font-opt ${(value.titleFont || "elegante") === f.id ? "sel" : ""}`} style={titleFontStyle(f.id)} onClick={() => set("titleFont", f.id)}>
              <b className="title-font">{value.title || "Nuestro adviento"}</b>
              <small>{f.name}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Diseño</span>
        <div className="theme-picker">
          {THEMES.map((t) => (
            <button type="button" key={t.id} className={`theme-opt ${value.theme === t.id ? "sel" : ""}`} onClick={() => set("theme", t.id)} style={t.vars as React.CSSProperties}>
              <span className="theme-swatch"><i /><i /><i /></span>
              <b>{t.name}</b>
              <small>{t.desc}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Colores a tu gusto</span>
        <div className="color-row">
          {COLOR_FIELDS.map(([k, label]) => (
            <label key={k} className="color-pick">
              <input type="color" value={value.colors?.[k] || getTheme(value.theme).base[k]} onChange={(e) => set("colors", { ...value.colors, [k]: e.target.value })} />
              <small>{label}</small>
            </label>
          ))}
          {value.colors && <button type="button" className="chip ghost" onClick={() => set("colors", undefined)}>Volver a los del diseño</button>}
        </div>
        <div className="color-preview" style={themeStyle(value.theme, value.colors)}>
          {[3, 14, 7].map((n) => (
            <span key={n} className={`door ${n === 7 ? "locked" : "unlocked"}`}><span className="door-panel"><span className="door-num">{n}</span></span></span>
          ))}
          <b className="title-font">{value.title || "Nuestro adviento"}</b>
        </div>
      </div>

      <div className="field">
        <span>Forma del calendario</span>
        <div className="layout-picker">
          {LAYOUTS.map((l) => (
            <button type="button" key={l.id} className={`chip-card ${value.layout === l.id ? "sel" : ""}`} onClick={() => set("layout", l.id)}>
              <span className="chip-icon">{l.icon}</span>
              <b>{l.name}</b>
              <small>{l.desc}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="field-row">
        <label className="field">
          <span>El día 1 se abre el</span>
          <input type="date" value={value.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </label>
        <label className="field">
          <span>¿Cómo se abren los días?</span>
          <select value={value.unlockMode} onChange={(e) => set("unlockMode", e.target.value as Settings["unlockMode"])}>
            <option value="fecha">Uno por día, según la fecha</option>
            <option value="libre">Todos abiertos desde ya</option>
          </select>
        </label>
      </div>
      <small className="field-help">Zona horaria: {value.timeZone}. Cada puertita se abre a la medianoche de esa zona.</small>
    </div>
  );
}
