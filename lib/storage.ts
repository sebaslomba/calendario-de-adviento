import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Calendar } from "./types";

/**
 * Two storage backends:
 *  - Vercel Blob (production): when BLOB_READ_WRITE_TOKEN is set.
 *  - Local filesystem in ./.data (development).
 *
 * Calendar JSON is stored under a path that includes an HMAC of the id, so even
 * though the Blob store is public, nobody can guess the URL of a calendar file
 * (which contains locked days' content).
 */
export const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
const DATA_DIR = path.join(process.cwd(), ".data");

function secret() {
  return process.env.APP_SECRET || process.env.BLOB_READ_WRITE_TOKEN || "dev-secret-solo-local";
}

function calendarPath(id: string) {
  const sig = createHmac("sha256", secret()).update(id).digest("hex").slice(0, 32);
  return `calendarios/${id}-${sig}.json`;
}

export function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function newKey() {
  return randomBytes(18).toString("base64url");
}

export function checkKey(cal: Calendar, key: string | null | undefined) {
  if (!key) return false;
  const a = Buffer.from(hashKey(key));
  const b = Buffer.from(cal.editKeyHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function loadCalendar(id: string): Promise<Calendar | null> {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return null;
  const p = calendarPath(id);
  if (useBlob) {
    const { get } = await import("@vercel/blob");
    try {
      const res = await get(p, { access: "public", useCache: false });
      if (!res || !res.stream) return null;
      const text = await new Response(res.stream).text();
      return JSON.parse(text) as Calendar;
    } catch (e) {
      console.error("loadCalendar", e);
      return null;
    }
  }
  try {
    const text = await fs.readFile(path.join(DATA_DIR, p), "utf8");
    return JSON.parse(text) as Calendar;
  } catch {
    return null;
  }
}

export async function saveCalendar(cal: Calendar) {
  const p = calendarPath(cal.id);
  const body = JSON.stringify(cal);
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    await put(p, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });
    return;
  }
  const full = path.join(DATA_DIR, p);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, body);
}

/** Ids of all calendars, newest first when the backend says (admin only). */
export async function listCalendarIds(): Promise<string[]> {
  const idOf = (p: string) => p.match(/([A-Za-z0-9_-]+)-[0-9a-f]{32}\.json$/)?.[1];
  let names: string[] = [];
  if (useBlob) {
    const { list } = await import("@vercel/blob");
    let cursor: string | undefined;
    do {
      const r = await list({ prefix: "calendarios/", cursor, limit: 1000 });
      names.push(...r.blobs.sort((a, b) => +b.uploadedAt - +a.uploadedAt).map((b) => b.pathname));
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
  } else {
    names = await fs.readdir(path.join(DATA_DIR, "calendarios")).catch(() => []);
  }
  return names.map(idOf).filter((x): x is string => !!x);
}

/** Local-only media storage (dev). */
export async function saveLocalFile(name: string, data: Buffer) {
  const full = path.join(DATA_DIR, "media", name);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
  return `/api/media/${name}`;
}

export async function readLocalFile(name: string) {
  if (!/^[A-Za-z0-9_.-]+$/.test(name)) return null;
  try {
    return await fs.readFile(path.join(DATA_DIR, "media", name));
  } catch {
    return null;
  }
}
