import type { ThemeId } from "./types";

export interface Theme {
  id: ThemeId;
  name: string;
  desc: string;
  particles: "nieve" | "corazones" | "luces" | "estrellas" | "petalos";
  vars: Record<string, string>;
}

export const THEMES: Theme[] = [
  {
    id: "noche-nevada",
    name: "Noche nevada",
    desc: "Azul medianoche, oro y nieve cayendo",
    particles: "nieve",
    vars: {
      "--bg": "radial-gradient(1200px 700px at 50% -10%, #23407a 0%, #0f1d3d 45%, #070d1f 100%)",
      "--ink": "#f5efe1", "--muted": "#b9c3dc", "--accent": "#e9c46a", "--accent-2": "#f4a6b7",
      "--door": "linear-gradient(145deg,#1b2d5a,#12214a)", "--door-ink": "#f5d98a", "--door-border": "rgba(233,196,106,.55)",
      "--card": "rgba(14,26,56,.82)", "--card-ink": "#f5efe1", "--paper": "#fbf6ea", "--paper-ink": "#3a2c1d",
    },
  },
  {
    id: "rojo-pasion",
    name: "Rojo pasión",
    desc: "Terciopelo rojo, dorado y corazones",
    particles: "corazones",
    vars: {
      "--bg": "radial-gradient(1100px 700px at 50% 0%, #a3122f 0%, #6b0a1f 50%, #3a0410 100%)",
      "--ink": "#fff3ee", "--muted": "#ffc9c9", "--accent": "#ffd27a", "--accent-2": "#ff8fab",
      "--door": "linear-gradient(145deg,#c41e3a,#8d0f27)", "--door-ink": "#ffe2a8", "--door-border": "rgba(255,210,122,.6)",
      "--card": "rgba(70,6,20,.85)", "--card-ink": "#fff3ee", "--paper": "#fff8f1", "--paper-ink": "#5a1020",
    },
  },
  {
    id: "cabana",
    name: "Cabaña acogedora",
    desc: "Madera, cuadros escoceses y chocolate caliente",
    particles: "nieve",
    vars: {
      "--bg": "repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 2px, transparent 2px 46px), linear-gradient(180deg,#5b3a29,#3b2418)",
      "--ink": "#fff4e2", "--muted": "#e8cfae", "--accent": "#f2b56b", "--accent-2": "#d94f4f",
      "--door": "repeating-linear-gradient(45deg,#b23a3a 0 14px,#9b2f2f 14px 28px), #b23a3a", "--door-ink": "#fff4e2", "--door-border": "rgba(255,244,226,.7)",
      "--card": "rgba(59,36,24,.9)", "--card-ink": "#fff4e2", "--paper": "#fffaf0", "--paper-ink": "#4a2c1c",
    },
  },
  {
    id: "bosque-magico",
    name: "Bosque mágico",
    desc: "Pinos, lucecitas y destellos de hada",
    particles: "luces",
    vars: {
      "--bg": "radial-gradient(1000px 600px at 50% 110%, #1f5c3a 0%, #0f3322 45%, #06180f 100%)",
      "--ink": "#eefbe9", "--muted": "#b8dcc0", "--accent": "#ffe08a", "--accent-2": "#ff6b6b",
      "--door": "linear-gradient(145deg,#1d6b45,#11462d)", "--door-ink": "#ffe9a8", "--door-border": "rgba(255,224,138,.55)",
      "--card": "rgba(8,36,22,.86)", "--card-ink": "#eefbe9", "--paper": "#fbfaf2", "--paper-ink": "#1f3a2a",
    },
  },
  {
    id: "rosa-invierno",
    name: "Rosa invierno",
    desc: "Pastel, plata y pétalos suaves",
    particles: "petalos",
    vars: {
      "--bg": "linear-gradient(160deg,#ffe4ec 0%,#f6d3e4 40%,#e5d6f5 100%)",
      "--ink": "#5b2a4a", "--muted": "#8c5a7a", "--accent": "#d6447a", "--accent-2": "#9b7fd1",
      "--door": "linear-gradient(145deg,#ffffff,#fbe3ee)", "--door-ink": "#c0376b", "--door-border": "rgba(214,68,122,.35)",
      "--card": "rgba(255,255,255,.88)", "--card-ink": "#5b2a4a", "--paper": "#ffffff", "--paper-ink": "#5b2a4a",
    },
  },
];

export const THEME_IDS = THEMES.map((t) => t.id);
export const getTheme = (id: string) => THEMES.find((t) => t.id === id) || THEMES[0];
export const themeStyle = (id: string) => getTheme(id).vars as React.CSSProperties;
