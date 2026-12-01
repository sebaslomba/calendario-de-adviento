import { NextResponse } from "next/server";
import { answerMatches, isUnlocked, toDayContent } from "@/lib/calendar";
import { checkKey, loadCalendar } from "@/lib/storage";
import { isPaid } from "@/lib/payments";
import { isAdmin } from "@/lib/admin";

type Ctx = { params: Promise<{ id: string; dia: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id, dia } = await params;
  const body = await req.json().catch(() => ({}));
  const cal = await loadCalendar(id);
  if (!cal) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  const day = cal.days.find((d) => d.day === Number(dia));
  if (!day) return NextResponse.json({ error: "Día inválido" }, { status: 404 });
  const preview = checkKey(cal, body?.k) || isAdmin(body?.k);
  if (!preview && !isPaid(cal)) return NextResponse.json({ error: "Este calendario todavía no está activado" }, { status: 402 });
  if (!preview && !isUnlocked(cal, day.day)) {
    return NextResponse.json({ error: "Todavía no, ¡paciencia! ✨" }, { status: 423 });
  }
  // The owner previewing may skip the lock, but an answer they type is still checked
  if ((!preview || typeof body?.answer === "string") && day.reveal === "candado" && day.answer?.trim()) {
    if (!answerMatches(String(body?.answer || ""), day.answer)) {
      return NextResponse.json({ error: "Esa no es la respuesta… ¡inténtalo otra vez! 💭" }, { status: 401 });
    }
  }
  return NextResponse.json(toDayContent(cal, day));
}
