import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { defaultDays } from "@/lib/calendar";
import { sanitizeSettings } from "@/lib/sanitize";
import { hashKey, newKey, saveCalendar } from "@/lib/storage";
import type { Calendar } from "@/lib/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const key = newKey();
  const now = new Date().toISOString();
  const cal: Calendar = {
    id: nanoid(10),
    editKeyHash: hashKey(key),
    createdAt: now,
    updatedAt: now,
    ...sanitizeSettings(body),
    days: defaultDays(),
    redeemed: {},
  };
  await saveCalendar(cal);
  return NextResponse.json({ id: cal.id, key });
}
