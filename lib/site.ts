// Client-safe business info (values come from PAGOS_* via next.config env).
export const PRECIO = Number(process.env.NEXT_PUBLIC_PRECIO) || 35000;
export const precioTxt = `Gs. ${String(PRECIO).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
export const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, "");
// Links we hand out always use the public domain, never a preview URL.
export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "");
