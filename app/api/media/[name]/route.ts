import { readLocalFile } from "@/lib/storage";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", heic: "image/heic", avif: "image/avif",
  mp3: "audio/mpeg", m4a: "audio/mp4", wav: "audio/wav", ogg: "audio/ogg", aac: "audio/aac", webm: "video/webm", mp4: "video/mp4", mov: "video/quicktime",
};

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const data = await readLocalFile(name);
  if (!data) return new Response("No encontrado", { status: 404 });
  const ext = name.split(".").pop()?.toLowerCase() || "";
  return new Response(new Uint8Array(data), { headers: { "content-type": TYPES[ext] || "application/octet-stream", "cache-control": "public, max-age=31536000" } });
}
