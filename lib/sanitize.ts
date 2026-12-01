import type { Block, Calendar, Day, LayoutId, RevealId, ThemeId } from "./types";
import { REVEALS, defaultDays } from "./calendar";
import { THEME_IDS } from "./themes";
import { FONT_IDS, TITLE_FONT_IDS } from "./fonts";

const LAYOUTS: LayoutId[] = ["cuadricula", "arbol", "corazon"];
const str = (v: unknown, max = 4000) => (typeof v === "string" ? v.slice(0, max) : "");
const opt = (v: unknown, max = 4000) => (typeof v === "string" && v.trim() ? v.slice(0, max) : undefined);
const url = (v: unknown) => {
  const s = str(v, 2000).trim();
  if (s.startsWith("/api/media/")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
};

function block(b: any): Block | null {
  if (!b || typeof b !== "object") return null;
  const id = str(b.id, 40) || Math.random().toString(36).slice(2, 10);
  switch (b.type) {
    case "texto":
      return { id, type: "texto", text: str(b.text, 8000), style: ["carta", "nota", "poema"].includes(b.style) ? b.style : "carta" };
    case "imagen":
    case "audio":
    case "video": {
      const u = url(b.url);
      if (!u) return null;
      if (b.type === "imagen") return { id, type: "imagen", url: u, caption: opt(b.caption, 300), font: FONT_IDS.includes(b.font) ? b.font : undefined };
      return { id, type: b.type, url: u, caption: opt(b.caption, 300) };
    }
    case "vale":
      return { id, type: "vale", title: str(b.title, 120) || "Vale por...", description: opt(b.description, 600), validUntil: opt(b.validUntil, 40) };
    case "enlace": {
      const u = url(b.url);
      return u ? { id, type: "enlace", url: u, label: opt(b.label, 120) } : null;
    }
  }
  return null;
}

export function sanitizeDays(input: unknown): Day[] {
  const base = defaultDays();
  if (!Array.isArray(input)) return base;
  const reveals = REVEALS.map((r) => r.id);
  return base.map((d) => {
    const src: any = input.find((x: any) => x && x.day === d.day) || {};
    return {
      day: d.day,
      title: opt(src.title, 120),
      teaser: opt(src.teaser, 120),
      font: FONT_IDS.includes(src.font) ? src.font : undefined,
      reveal: reveals.includes(src.reveal) ? (src.reveal as RevealId) : d.reveal,
      question: opt(src.question, 300),
      answer: opt(src.answer, 120),
      blocks: (Array.isArray(src.blocks) ? src.blocks : []).slice(0, 20).map(block).filter(Boolean) as Block[],
    };
  });
}

function sanitizeColors(c: any) {
  if (!c || typeof c !== "object") return undefined;
  const out: Record<string, string> = {};
  for (const k of ["bg", "door", "ink", "accent"]) if (typeof c[k] === "string" && /^#[0-9a-f]{6}$/i.test(c[k])) out[k] = c[k].toLowerCase();
  return Object.keys(out).length ? out : undefined;
}

export function sanitizeSettings(input: any): Pick<Calendar, "title" | "from" | "to" | "intro" | "theme" | "titleFont" | "colors" | "layout" | "startDate" | "timeZone" | "unlockMode"> {
  const year = new Date().getFullYear();
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(input?.startDate) ? input.startDate : `${year}-12-01`;
  let timeZone = str(input?.timeZone, 80) || "America/Argentina/Buenos_Aires";
  try {
    new Intl.DateTimeFormat("en", { timeZone });
  } catch {
    timeZone = "UTC";
  }
  return {
    title: str(input?.title, 120) || "Nuestro calendario de adviento",
    from: str(input?.from, 60),
    to: str(input?.to, 60),
    intro: opt(input?.intro, 1000),
    titleFont: TITLE_FONT_IDS.includes(input?.titleFont) ? input.titleFont : "elegante",
    colors: sanitizeColors(input?.colors),
    theme: THEME_IDS.includes(input?.theme) ? (input.theme as ThemeId) : "noche-nevada",
    layout: LAYOUTS.includes(input?.layout) ? input.layout : "cuadricula",
    startDate,
    timeZone,
    unlockMode: input?.unlockMode === "libre" ? "libre" : "fecha",
  };
}
