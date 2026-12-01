import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

const h = (s: string) => createHash("sha256").update(s).digest();

/** True when `clave` matches ADMIN_CLAVE (never when it isn't set). */
export function isAdmin(clave: unknown) {
  const pass = process.env.ADMIN_CLAVE;
  return !!pass && typeof clave === "string" && timingSafeEqual(h(clave), h(pass));
}
