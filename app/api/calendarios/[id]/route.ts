import { NextResponse } from "next/server";
import { sanitizeDays, sanitizeSettings } from "@/lib/sanitize";
import { checkKey, loadCalendar, saveCalendar } from "@/lib/storage";
import { isPaid, payInfo } from "@/lib/payments";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  const key = new URL(req.url).searchParams.get("k");
  const cal = await loadCalendar(id);
  if (!cal) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  if (!checkKey(cal, key)) return NextResponse.json({ error: "Clave incorrecta" }, { status: 403 });
  const { editKeyHash, ...rest } = cal;
  return NextResponse.json({ ...rest, paid: isPaid(cal), pago: payInfo() });
}

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  const key = new URL(req.url).searchParams.get("k");
  const cal = await loadCalendar(id);
  if (!cal) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  if (!checkKey(cal, key)) return NextResponse.json({ error: "Clave incorrecta" }, { status: 403 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  const next = {
    ...cal,
    ...sanitizeSettings(body),
    days: sanitizeDays(body.days),
    updatedAt: new Date().toISOString(),
  };
  await saveCalendar(next);
  return NextResponse.json({ ok: true, updatedAt: next.updatedAt });
}
