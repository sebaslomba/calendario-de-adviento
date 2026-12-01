/** All fonts a creator can pick, for the calendar title and for each day. */
export const FONTS = [
  { id: "elegante", name: "Playfair Display", css: "var(--font-serif), Georgia, serif", weight: 700 },
  { id: "lora", name: "Lora", css: "var(--ff-lora), Georgia, serif", weight: 600 },
  { id: "clasica", name: "Cormorant Garamond", css: "var(--ff-cormorant), Georgia, serif", weight: 600 },
  { id: "nunito", name: "Nunito", css: "var(--font-sans), system-ui, sans-serif", weight: 600 },
  { id: "quicksand", name: "Quicksand", css: "var(--ff-quicksand), system-ui, sans-serif", weight: 600 },
  { id: "caveat", name: "Caveat", css: "var(--ff-caveat), cursive", weight: 600 },
  { id: "caligrafia", name: "Great Vibes", css: "var(--ff-vibes), cursive", weight: 400 },
  { id: "manuscrita", name: "Dancing Script", css: "var(--font-script), cursive", weight: 700 },
  { id: "navidad", name: "Mountains of Christmas", css: "var(--ff-xmas), cursive", weight: 700 },
  { id: "real", name: "Cinzel Decorative", css: "var(--ff-cinzel), serif", weight: 700 },
  { id: "dulce", name: "Pacifico", css: "var(--ff-pacifico), cursive", weight: 400 },
  { id: "retro", name: "Lobster", css: "var(--ff-lobster), cursive", weight: 400 },
] as const;

export const TITLE_FONTS = FONTS;
export const FONT_IDS = FONTS.map((f) => f.id) as string[];
export const TITLE_FONT_IDS = FONT_IDS;
const find = (id?: string) => FONTS.find((x) => x.id === id);

export function titleFontStyle(id?: string): React.CSSProperties {
  const f = find(id) || FONTS[0];
  return { ["--font-title" as string]: f.css, ["--font-title-weight" as string]: String(f.weight) } as React.CSSProperties;
}

/** Per-day font: sets --font-day only when the day has one chosen. */
export function dayFontStyle(id?: string): React.CSSProperties | undefined {
  const f = find(id);
  return f ? ({ ["--font-day" as string]: f.css, ["--font-day-weight" as string]: String(f.weight) } as React.CSSProperties) : undefined;
}
export function fontCss(id: string) {
  const f = find(id);
  return f ? { fontFamily: f.css, fontWeight: f.weight } : undefined;
}
