import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import { listCalendarIds, loadCalendar, saveCalendar } from "@/lib/storage";
import { isPaid } from "@/lib/payments";

/** List every calendar (admin only). */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAdmin(body?.clave)) return NextResponse.json({ error: "Clave incorrecta" }, { status: 403 });
  const ids = (await listCalendarIds()).slice(0, 300);
  const cals = await Promise.all(ids.map(loadCalendar));
  return NextResponse.json(
    cals.filter((c) => !!c).map((c) => ({
      id: c.id, title: c.title, from: c.from, to: c.to, createdAt: c.createdAt,
      filled: c.days.filter((d) => d.blocks.length).length, paid: isPaid(c), paidAt: c.paidAt ?? null,
    })),
  );
}

/** Activate (or deactivate) a calendar after checking the transfer. */
export async function PATCH(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!isAdmin(body?.clave)) return NextResponse.json({ error: "Clave incorrecta" }, { status: 403 });
  const cal = await loadCalendar(String(body?.id || "").trim());
  if (!cal) return NextResponse.json({ error: "No existe un calendario con ese código" }, { status: 404 });
  const paidAt = body?.activar ? cal.paidAt || new Date().toISOString() : undefined;
  await saveCalendar({ ...cal, paidAt });
  return NextResponse.json({ ok: true, paidAt: paidAt ?? null });
}
