import "server-only";
import type { Calendar } from "./types";

/**
 * Paywall: building and previewing is free; the partner's link (/c/[id]) only
 * works once the owner pays by bank transfer and the admin activates it at /admin.
 *
 * Env (all optional; without PAGOS_ALIAS the paywall is off):
 *  - PAGOS_BANCO, PAGOS_ALIAS, PAGOS_TITULAR: transfer details shown on the bank card.
 *  - PAGOS_WHATSAPP: number (international, digits only) where buyers send the receipt.
 *  - PAGOS_PRECIO / PAGOS_MONEDA: price as a whole number (default 35000 PYG).
 *  - PAGOS_DESDE: ISO date; calendars created before it stay free.
 *  - ADMIN_CLAVE: password for /admin.
 */
export const paywallOn = () => !!process.env.PAGOS_ALIAS;

export function isPaid(cal: Calendar) {
  if (!paywallOn() || cal.paidAt) return true;
  const since = process.env.PAGOS_DESDE;
  return !!since && cal.createdAt < since;
}

export function payInfo() {
  return {
    amount: Number(process.env.PAGOS_PRECIO) || 35000,
    currency: process.env.PAGOS_MONEDA || "PYG",
    banco: process.env.PAGOS_BANCO || "",
    alias: process.env.PAGOS_ALIAS || "",
    titular: process.env.PAGOS_TITULAR || "",
    whatsapp: (process.env.PAGOS_WHATSAPP || "").replace(/\D/g, ""),
  };
}
