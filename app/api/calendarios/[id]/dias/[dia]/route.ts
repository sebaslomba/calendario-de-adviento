import { NextResponse } from "next/server";
import { isUnlocked, normalizeAnswer, toDayContent } from "@/lib/calendar";
import { checkKey, loadCalendar } from "@/lib/storage";

type Ctx = { params: Promise<{ id: string; dia: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id, dia } = await params;
  const body = await req.json().catch(() => ({}));
  const cal = await loadCalendar(id);
  if (!cal) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  const day = cal.days.find((d) => d.day === Number(dia));
  if (!day) return NextResponse.json({ error: "Día inválido" }, { status: 404 });
  const preview = checkKey(cal, body?.k);
  if (!preview && !isUnlocked(cal, day.day)) {
    return NextResponse.json({ error: "Todavía no, ¡paciencia! ✨" }, { status: 423 });
  }
  if (!preview && day.reveal === "candado" && day.answer?.trim()) {
    if (normalizeAnswer(String(body?.answer || "")) !== normalizeAnswer(day.answer)) {
      return NextResponse.json({ error: "Esa no es la respuesta… ¡inténtalo otra vez! 💭" }, { status: 401 });
    }
  }
  return NextResponse.json(toDayContent(cal, day));
}
