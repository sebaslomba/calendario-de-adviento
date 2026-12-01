import type { Calendar, Day, DayContent, PublicCalendar, RevealId } from "./types";

export const REVEALS: { id: RevealId; name: string; emoji: string; desc: string }[] = [
  { id: "regalo", name: "Caja de regalo", emoji: "🎁", desc: "Tira del lazo y la tapa sale volando" },
  { id: "sobre", name: "Sobre lacrado", emoji: "💌", desc: "Rompe el sello y saca la carta" },
  { id: "raspar", name: "Rasca y gana", emoji: "🪙", desc: "Raspa la escarcha dorada con el dedo" },
  { id: "carta", name: "Carta mágica", emoji: "🃏", desc: "Una carta que gira y brilla" },
  { id: "bola-nieve", name: "Bola de nieve", emoji: "🔮", desc: "Agítala varias veces hasta que se abra" },
  { id: "corazon", name: "Latido", emoji: "💓", desc: "Mantén pulsado el corazón hasta que explote" },
  { id: "candado", name: "Candado secreto", emoji: "🔐", desc: "Solo se abre respondiendo una pregunta" },
];

const ROTATION: RevealId[] = ["regalo", "sobre", "raspar", "carta", "bola-nieve", "corazon"];

export function defaultDays(): Day[] {
  return Array.from({ length: 24 }, (_, i) => ({
    day: i + 1,
    reveal: ROTATION[i % ROTATION.length],
    blocks: [],
  }));
}

export function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function todayIn(timeZone: string, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function unlockDateFor(cal: Pick<Calendar, "startDate">, day: number) {
  return addDays(cal.startDate, day - 1);
}

export function isUnlocked(cal: Calendar, day: number, now = new Date()) {
  if (cal.unlockMode === "libre") return true;
  return todayIn(cal.timeZone, now) >= unlockDateFor(cal, day);
}

export function normalizeAnswer(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const FILLER = new Set(["el", "la", "los", "las", "lo", "un", "una", "unos", "unas", "en", "de", "del", "al", "a", "y", "mi", "mis", "tu", "tus", "nuestro", "nuestra"]);
const core = (s: string) => normalizeAnswer(s).split(" ").filter((w) => !FILLER.has(w)).join("");
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]++;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}
/** Forgiving check: ignores case, accents, punctuation, articles and spaces, and allows a small typo. */
export function answerMatches(given: string, expected: string) {
  const g = core(given), e = core(expected);
  if (!g || !e) return normalizeAnswer(given) === normalizeAnswer(expected);
  return g === e || distance(g, e) <= Math.floor(e.length / 6);
}

export function toPublic(cal: Calendar, preview = false, paid = true): PublicCalendar {
  return {
    id: cal.id,
    title: cal.title,
    from: cal.from,
    to: cal.to,
    intro: cal.intro,
    theme: cal.theme,
    titleFont: cal.titleFont,
    colors: cal.colors,
    layout: cal.layout,
    startDate: cal.startDate,
    timeZone: cal.timeZone,
    today: todayIn(cal.timeZone),
    paid,
    days: cal.days.map((d) => {
      const unlocked = preview || isUnlocked(cal, d.day);
      const hasQuestion = d.reveal === "candado" && !!d.answer?.trim();
      return {
        day: d.day,
        title: unlocked ? d.title : undefined,
        teaser: d.teaser,
        reveal: d.reveal,
        unlocked,
        unlockDate: unlockDateFor(cal, d.day),
        hasQuestion,
        question: unlocked && hasQuestion ? d.question : undefined,
        empty: d.blocks.length === 0,
      };
    }),
  };
}

export function toDayContent(cal: Calendar, d: Day): DayContent {
  const ids = new Set(d.blocks.map((b) => b.id));
  const redeemed: Record<string, string> = {};
  for (const [k, v] of Object.entries(cal.redeemed || {})) if (ids.has(k)) redeemed[k] = v;
  return { day: d.day, title: d.title, font: d.font, question: d.question, reveal: d.reveal, blocks: d.blocks, redeemed };
}
