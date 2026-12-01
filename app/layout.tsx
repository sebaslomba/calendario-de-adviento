import type { Metadata, Viewport } from "next";
import { Dancing_Script, Nunito, Playfair_Display } from "next/font/google";
import "./globals.css";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif", weight: ["500", "700", "900"], style: ["normal", "italic"] });
const script = Dancing_Script({ subsets: ["latin"], variable: "--font-script", weight: ["500", "700"] });
const sans = Nunito({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "600", "800"] });

export const metadata: Metadata = {
  title: "Adviento para dos 💝 Calendarios de adviento para parejas",
  description: "Crea un calendario de adviento romántico: 24 días de mensajes, fotos, audios, videos y vales para tu persona favorita.",
};

export const viewport: Viewport = { themeColor: "#0f1d3d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${serif.variable} ${script.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
