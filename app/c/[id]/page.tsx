import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { loadCalendar } from "@/lib/storage";
import { toPublic } from "@/lib/calendar";
import { isPaid } from "@/lib/payments";
import CalendarView from "@/components/CalendarView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const cal = await loadCalendar(id);
  if (!cal) return { title: "Calendario no encontrado" };
  return {
    title: `${cal.title} 💝`,
    description: `Un calendario de adviento para ${cal.to || "ti"}, con amor de ${cal.from || "alguien especial"}.`,
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const cal = await loadCalendar(id);
  if (!cal) notFound();
  return <CalendarView cal={toPublic(cal, false, isPaid(cal))} />;
}
