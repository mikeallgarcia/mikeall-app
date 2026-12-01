"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { liveWrite, type Booking } from "@/lib/live/data";

/**
 * Acciones de la agenda de Mikeall. En el demo escriben en el backend de la web (/api/demo/bookings);
 * en Fase 1 escriben en la tabla de reservas del módulo Scheduling, con la misma validación de choques.
 */
export type AgendaResult =
  | { ok: true; booking: Booking; before?: { startsAt: string; minutes: number } }
  | { ok: false; error: "taken" | "invalid" | "offline" | "not_found" };

const iso = z.iso.datetime();
const minutes = z
  .number()
  .int()
  .min(15)
  .max(12 * 60);

type Before = { startsAt: string; minutes: number };

function result(status: number, data: { error?: string; booking?: Booking; before?: Before }): AgendaResult {
  if (status === 200 && data.booking) return { ok: true, booking: data.booking, before: data.before };
  const e = data.error;
  return { ok: false, error: e === "taken" || e === "not_found" || e === "offline" ? e : "invalid" };
}

export async function moveBooking(id: string, startsAt: string, length?: number): Promise<AgendaResult> {
  const p = z
    .object({ id: z.string().min(1).max(60), startsAt: iso, minutes: minutes.optional() })
    .safeParse({ id, startsAt, minutes: length });
  if (!p.success) return { ok: false, error: "invalid" };
  const { status, data } = await liveWrite<{ booking?: Booking; before?: Before }>(
    `/bookings/${encodeURIComponent(p.data.id)}`,
    "PATCH",
    { startsAt: p.data.startsAt, ...(p.data.minutes ? { minutes: p.data.minutes } : {}) },
  );
  revalidatePath("/[lang]/panel", "layout");
  return result(status, data);
}

export async function setBookingStatus(
  id: string,
  status: "confirmed" | "completed" | "canceled",
): Promise<AgendaResult> {
  const p = z
    .object({ id: z.string().min(1).max(60), status: z.enum(["confirmed", "completed", "canceled"]) })
    .safeParse({ id, status });
  if (!p.success) return { ok: false, error: "invalid" };
  const r = await liveWrite<{ booking?: Booking }>(`/bookings/${encodeURIComponent(p.data.id)}`, "PATCH", {
    status: p.data.status,
  });
  revalidatePath("/[lang]/panel", "layout");
  return result(r.status, r.data);
}

export async function blockHours(startsAt: string, length: number, notes: string): Promise<AgendaResult> {
  const p = z
    .object({ startsAt: iso, minutes, notes: z.string().trim().max(200) })
    .safeParse({ startsAt, minutes: length, notes });
  if (!p.success) return { ok: false, error: "invalid" };
  const r = await liveWrite<{ booking?: Booking }>("/bookings", "POST", p.data);
  revalidatePath("/[lang]/panel", "layout");
  return result(r.status, r.data);
}
