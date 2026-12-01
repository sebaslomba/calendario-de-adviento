import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { checkKey, loadCalendar, saveLocalFile, useBlob } from "@/lib/storage";

const ALLOWED = ["image/*", "audio/*", "video/*"];
const MAX = 200 * 1024 * 1024;

export async function POST(req: Request) {
  const ct = req.headers.get("content-type") || "";

  // Local development: plain multipart upload stored in ./.data/media
  if (ct.startsWith("multipart/form-data")) {
    if (useBlob) return NextResponse.json({ error: "Usa la subida directa" }, { status: 400 });
    const form = await req.formData();
    const cal = await loadCalendar(String(form.get("id") || ""));
    if (!cal || !checkKey(cal, String(form.get("k") || ""))) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });
    const ext = (file.name.split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").slice(0, 5);
    const url = await saveLocalFile(`${cal.id}-${nanoid(12)}.${ext}`, Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url });
  }

  // Production: Vercel Blob client uploads (the browser uploads straight to Blob)
  const { handleUpload } = await import("@vercel/blob/client");
  const body = await req.json();
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const { id, k } = JSON.parse(clientPayload || "{}");
        const cal = await loadCalendar(id);
        if (!cal || !checkKey(cal, k) || !pathname.startsWith(`media/${id}/`)) throw new Error("Sin permiso");
        return { allowedContentTypes: ALLOWED, maximumSizeInBytes: MAX, addRandomSuffix: true };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
