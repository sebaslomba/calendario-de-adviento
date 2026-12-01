// TEMPORARY diagnostic: reports whether uploaded media is reachable (no URLs or names returned).
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  if (!process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ blob: false });
  const { list, get } = await import("@vercel/blob");
  const out: unknown[] = [];
  try {
    const { blobs } = await list({ prefix: "media/", limit: 5 });
    for (const b of blobs) {
      const r: Record<string, unknown> = { size: b.size, uploadedAt: b.uploadedAt, ext: b.pathname.split(".").pop() };
      try { const f = await fetch(b.url, { method: "GET" }); r.publicStatus = f.status; r.publicType = f.headers.get("content-type"); } catch (e) { r.publicErr = (e as Error).message; }
      try { const f = await fetch(`${origin}/api/archivo?p=${encodeURIComponent(b.pathname)}`); r.proxyStatus = f.status; r.proxyType = f.headers.get("content-type"); r.proxyBytes = (await f.arrayBuffer()).byteLength; } catch (e) { r.proxyErr = (e as Error).message; }
      for (const access of ["public", "private"] as const) {
        try { const g = await get(b.pathname, { access }); r[`get_${access}`] = g ? (g.stream ? "ok" : "nostream") : "null"; } catch (e) { r[`get_${access}`] = (e as Error).message.slice(0, 160); }
      }
      out.push(r);
    }
  } catch (e) {
    return Response.json({ listErr: (e as Error).message });
  }
  return Response.json(out);
}
