import "server-only";
import { WEB_URL } from "@/config/urls";
import { demoCredentials, demoToken } from "@/lib/demo-gate";
import type { Order, Payment, Work } from "@/lib/types";

/**
 * Conexión del app con el "backend" del demo, que vive en la web (/api/demo/*).
 * Así lo que se paga en el cotizador de la web aparece aquí, y lo que Mikeall cambia aquí (agenda, trabajos)
 * se ve en la web. En Fase 1 esto desaparece: las dos apps leen las mismas tablas de Supabase.
 */

export type BookingKind = "session" | "meeting" | "live" | "block";

export type Booking = {
  id: string;
  kind: BookingKind;
  clientId: string | null;
  clientName: string;
  startsAt: string;
  minutes: number;
  status: "held" | "confirmed" | "completed" | "canceled";
  notes: string;
  orderId: string | null;
  createdAt: string;
};

export type LiveClient = { id: string; name: string; email: string; phone: string; city: string; createdAt: string };
export type LiveOrder = Order & { summary: [string, string][]; source: "web" };

export type LiveState = {
  ok: boolean;
  clients: LiveClient[];
  orders: LiveOrder[];
  bookings: Booking[];
  payments: Payment[];
  works: Work[];
};

const EMPTY: LiveState = { ok: false, clients: [], orders: [], bookings: [], payments: [], works: [] };

async function key() {
  const c = demoCredentials();
  return c ? demoToken(c.user, c.pass) : "";
}

export async function liveState(): Promise<LiveState> {
  try {
    const res = await fetch(`${WEB_URL}/api/demo/state`, { cache: "no-store", headers: { "x-demo-key": await key() } });
    if (!res.ok) return EMPTY;
    return { ok: true, ...((await res.json()) as Omit<LiveState, "ok">) };
  } catch {
    return EMPTY;
  }
}

/** Escribe en el backend del demo. Devuelve el JSON de la respuesta y el código HTTP. */
export async function liveWrite<T = Record<string, unknown>>(
  path: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE",
  body?: unknown,
): Promise<{ status: number; data: T & { error?: string } }> {
  try {
    const res = await fetch(`${WEB_URL}/api/demo${path}`, {
      method,
      cache: "no-store",
      headers: { "Content-Type": "application/json", "x-demo-key": await key() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, data: (await res.json().catch(() => ({}))) as T & { error?: string } };
  } catch {
    return { status: 503, data: { error: "offline" } as T & { error?: string } };
  }
}
