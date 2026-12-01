"use client";

export interface SavedCal { id: string; key: string; title: string; to: string; savedAt: string }
const LS = "adviento:mis-calendarios";

export function getSaved(): SavedCal[] {
  try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch { return []; }
}
export function remember(c: SavedCal) {
  try {
    const list = getSaved().filter((x) => x.id !== c.id);
    localStorage.setItem(LS, JSON.stringify([c, ...list].slice(0, 30)));
  } catch {}
}
export function keyFor(id: string) {
  return getSaved().find((x) => x.id === id)?.key;
}

export function openedKey(id: string) { return `adviento:abiertos:${id}`; }
export function getOpened(id: string): number[] {
  try { return JSON.parse(localStorage.getItem(openedKey(id)) || "[]"); } catch { return []; }
}
export function markOpened(id: string, day: number) {
  try {
    const s = new Set(getOpened(id)); s.add(day);
    localStorage.setItem(openedKey(id), JSON.stringify([...s]));
  } catch {}
}

/**
 * Photos are re-encoded in the browser as JPEG (max 2000px): uploads are much
 * faster, and formats some browsers can't show (e.g. iPhone HEIC) become JPEG.
 */
async function prepareImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) return file;
  if (file.type === "image/gif") return file; // keep animations
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  } catch {
    throw new Error("No pudimos leer esta foto (¿formato HEIC?). Prueba con una foto JPG o PNG, o haz una captura de pantalla de ella.");
  }
  const max = 2000;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.86));
  if (!out) return file;
  const base = file.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([out], `${base}.jpg`, { type: "image/jpeg" });
}

export async function uploadFile(rawFile: File, id: string, k: string, blob: boolean, onProgress?: (p: number) => void): Promise<string> {
  const file = await prepareImage(rawFile);
  if (blob) {
    const { upload } = await import("@vercel/blob/client");
    const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60);
    const res = await upload(`media/${id}/${safe}`, file, {
      access: "public",
      handleUploadUrl: "/api/subir",
      clientPayload: JSON.stringify({ id, k }),
      onUploadProgress: (e) => onProgress?.(e.percentage),
    });
    return res.url;
  }
  const fd = new FormData();
  fd.append("file", file); fd.append("id", id); fd.append("k", k);
  const r = await fetch("/api/subir", { method: "POST", body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error || "Error al subir");
  onProgress?.(100);
  return j.url;
}

export async function celebrate(kind: "corazones" | "dorado" = "corazones") {
  const confetti = (await import("canvas-confetti")).default;
  const shapes = kind === "corazones" ? [confetti.shapeFromText({ text: "💖", scalar: 2 }), confetti.shapeFromText({ text: "✨", scalar: 2 })] : undefined;
  const base = { spread: 80, startVelocity: 38, ticks: 160, zIndex: 9999, scalar: kind === "corazones" ? 2 : 1, colors: ["#ffd27a", "#ff8fab", "#ffffff", "#e9c46a"] };
  confetti({ ...base, particleCount: 60, origin: { x: 0.5, y: 0.55 }, shapes });
  setTimeout(() => confetti({ ...base, particleCount: 40, angle: 60, origin: { x: 0, y: 0.7 }, shapes }), 180);
  setTimeout(() => confetti({ ...base, particleCount: 40, angle: 120, origin: { x: 1, y: 0.7 }, shapes }), 300);
}

export function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("es", { day: "numeric", month: "long", timeZone: "UTC" });
}

export function daysBetween(a: string, b: string) {
  const pa = Date.UTC(...(a.split("-").map(Number).map((n, i) => (i === 1 ? n - 1 : n)) as [number, number, number]));
  const pb = Date.UTC(...(b.split("-").map(Number).map((n, i) => (i === 1 ? n - 1 : n)) as [number, number, number]));
  return Math.round((pb - pa) / 86400000);
}
