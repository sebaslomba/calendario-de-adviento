import { useBlob } from "@/lib/storage";

/**
 * Serves uploaded media through our own domain, using the server token.
 * Works whether the Blob store is public or private and avoids the browser
 * depending on the Blob CDN URL directly. Supports Range for audio/video.
 */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams.get("p") || "";
  if (!useBlob || !/^media\/[A-Za-z0-9_-]+\/[^/]+$/.test(p) || p.includes("..")) return new Response("No encontrado", { status: 404 });
  const { get } = await import("@vercel/blob");
  const range = req.headers.get("range");
  for (const access of ["public", "private"] as const) {
    try {
      const res = await get(p, { access, headers: range ? { range } : undefined });
      if (!res || !res.stream) continue;
      const h = new Headers();
      for (const k of ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"]) {
        const v = res.headers.get(k);
        if (v) h.set(k, v);
      }
      h.set("cache-control", "public, max-age=31536000, immutable");
      return new Response(res.stream, { status: res.headers.get("content-range") ? 206 : 200, headers: h });
    } catch (e) {
      console.error("archivo", access, (e as Error).message);
    }
  }
  return new Response("No encontrado", { status: 404 });
}
