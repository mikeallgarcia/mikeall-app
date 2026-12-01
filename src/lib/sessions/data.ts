import "server-only";
import { sessions } from "@/lib/demo/seed";
import { liveState } from "@/lib/live/data";
import type { RecordingSession } from "@/lib/types";

/** Capa de datos de sesiones (módulo Scheduling). Demo: ejemplos más lo que se reservó en la web. */
export async function listSessions(): Promise<RecordingSession[]> {
  const live = await liveState();
  const fromWeb: RecordingSession[] = live.bookings
    .filter((b) => b.clientId?.startsWith("cl_") && b.kind !== "block")
    .map((b) => ({
      id: b.id,
      clientId: b.clientId!,
      clientName: b.clientName,
      orderId: b.orderId,
      startsAt: b.startsAt,
      hours: b.minutes / 60,
      status: b.status,
      notes: b.notes,
    }));
  return [...sessions, ...fromWeb].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function sessionsForClient(clientId: string) {
  return (await listSessions()).filter((s) => s.clientId === clientId);
}
