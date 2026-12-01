export type ThemeId = "noche-nevada" | "rojo-pasion" | "cabana" | "bosque-magico" | "rosa-invierno";
export type LayoutId = "cuadricula" | "arbol" | "corazon";
export type RevealId = "regalo" | "sobre" | "raspar" | "carta" | "bola-nieve" | "candado" | "corazon";

export type Block =
  | { id: string; type: "texto"; text: string; style?: "carta" | "nota" | "poema" }
  | { id: string; type: "imagen"; url: string; caption?: string; font?: string }
  | { id: string; type: "audio"; url: string; caption?: string }
  | { id: string; type: "video"; url: string; caption?: string }
  | { id: string; type: "vale"; title: string; description?: string; validUntil?: string }
  | { id: string; type: "enlace"; url: string; label?: string };

export type BlockType = Block["type"];

export interface Day {
  day: number; // 1..24
  title?: string;
  reveal: RevealId;
  /** Font for this day's title and messages (FONTS id); default style when empty */
  font?: string;
  /** Optional riddle for the "candado" reveal */
  question?: string;
  answer?: string;
  /** Optional hint shown on the closed door */
  teaser?: string;
  blocks: Block[];
}

export interface Calendar {
  id: string;
  editKeyHash: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  from: string;
  to: string;
  intro?: string;
  theme: ThemeId;
  titleFont?: string;
  colors?: CalendarColors;
  layout: LayoutId;
  /** YYYY-MM-DD for day 1 */
  startDate: string;
  timeZone: string;
  /** "fecha" = day N unlocks on startDate + N-1; "libre" = everything open */
  unlockMode: "fecha" | "libre";
  days: Day[];
  /** blockIds of vouchers redeemed by the partner, with ISO timestamp */
  redeemed: Record<string, string>;
  /** ISO timestamp of the payment that activated the partner's link */
  paidAt?: string;
}

/** What the partner's browser receives for the grid (no content). */
/** Custom colors chosen by the creator on top of the theme (hex #rrggbb). */
export interface CalendarColors {
  bg?: string;
  door?: string;
  ink?: string;
  accent?: string;
}

export interface PublicDayMeta {
  day: number;
  title?: string;
  teaser?: string;
  reveal: RevealId;
  unlocked: boolean;
  unlockDate: string;
  hasQuestion: boolean;
  question?: string;
  empty: boolean;
}

export interface PublicCalendar {
  id: string;
  title: string;
  from: string;
  to: string;
  intro?: string;
  theme: ThemeId;
  titleFont?: string;
  colors?: CalendarColors;
  layout: LayoutId;
  startDate: string;
  timeZone: string;
  today: string;
  /** false while the paywall is on and the calendar isn't paid: only the owner's preview works */
  paid: boolean;
  days: PublicDayMeta[];
}

export interface DayContent {
  day: number;
  title?: string;
  font?: string;
  question?: string;
  reveal: RevealId;
  blocks: Block[];
  redeemed: Record<string, string>;
}
