import { NextResponse } from "next/server";
import { isUnlocked } from "@/lib/calendar";
import { loadCalendar, saveCalendar } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const { blockId } = await req.json().catch(() => ({}));
  const cal = await loadCalendar(id);
  if (!cal) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  const day = cal.days.find((d) => d.blocks.some((b) => b.id === blockId && b.type === "vale"));
  if (!day || !isUnlocked(cal, day.day)) return NextResponse.json({ error: "Vale inválido" }, { status: 400 });
  cal.redeemed = cal.redeemed || {};
  if (!cal.redeemed[blockId]) {
    cal.redeemed[blockId] = new Date().toISOString();
    await saveCalendar(cal);
  }
  return NextResponse.json({ ok: true, at: cal.redeemed[blockId] });
}
