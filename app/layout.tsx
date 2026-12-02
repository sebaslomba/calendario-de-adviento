import type { Metadata, Viewport } from "next";
import { Caveat, Cinzel_Decorative, Cormorant_Garamond, Lora, Quicksand, Dancing_Script, Great_Vibes, Lobster, Mountains_of_Christmas, Nunito, Pacifico, Playfair_Display } from "next/font/google";
import "./globals.css";
import CandleLight from "@/components/CandleLight";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", weight: ["500", "700", "900"], style: ["normal", "italic"] });
const script = Dancing_Script({ subsets: ["latin"], variable: "--font-script", weight: ["500", "700"] });
const vibes = Great_Vibes({ subsets: ["latin"], variable: "--ff-vibes", weight: "400" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], variable: "--ff-cormorant", weight: ["600"], style: ["normal", "italic"] });
const xmas = Mountains_of_Christmas({ subsets: ["latin"], variable: "--ff-xmas", weight: ["700"] });
const cinzel = Cinzel_Decorative({ subsets: ["latin"], variable: "--ff-cinzel", weight: ["700"] });
const pacifico = Pacifico({ subsets: ["latin"], variable: "--ff-pacifico", weight: "400" });
const lobster = Lobster({ subsets: ["latin"], variable: "--ff-lobster", weight: "400" });
const lora = Lora({ subsets: ["latin"], variable: "--ff-lora", weight: ["400", "600"], style: ["normal", "italic"] });
const quicksand = Quicksand({ subsets: ["latin"], variable: "--ff-quicksand", weight: ["500", "600"] });
const caveat = Caveat({ subsets: ["latin"], variable: "--ff-caveat", weight: ["500", "600"] });
const sans = Nunito({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Adviento para dos 💝 Calendarios de adviento para parejas",
  description: "Crea un calendario de adviento romántico: 24 días de mensajes, fotos, audios, videos y vales para tu persona favorita.",
};

export const viewport: Viewport = { themeColor: "#0f1d3d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={[serif, script, sans, vibes, cormorant, xmas, cinzel, pacifico, lobster, lora, quicksand, caveat].map((f) => f.variable).join(" ")}>
      <body>{children}<CandleLight /></body>
    </html>
  );
}
