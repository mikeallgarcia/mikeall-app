import "server-only";
import { getService } from "@/config/services";
import { listClients } from "@/lib/clients/data";
import { listOrders } from "@/lib/orders/data";
import { listSessions } from "@/lib/sessions/data";
import { listQuotes, listRequests } from "@/lib/requests/data";
import { liveState } from "@/lib/live/data";
import { money, nowMs, shortDate, time } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";

/**
 * Los datos del día que se le pasan a la AI para el resumen de "Hoy".
 * Solo lo que Mikeall ya ve en su panel, en frases cortas, sin correos ni teléfonos de clientes.
 */
export type TodayFacts = {
  date: string;
  transfers: string[];
  newRequests: string[];
  expiringQuotes: string[];
  schedule: string[];
  deliveries: string[];
};

const OFFSET = 4 * 3600_000; // República Dominicana, UTC-4 todo el año.
const dayKey = (ms: number) => new Date(ms - OFFSET).toISOString().slice(0, 10);

export async function todayFacts(lang: Locale): Promise<TodayFacts> {
  const [requests, quotes, orders, clients, live, sessions] = await Promise.all([
    listRequests(),
    listQuotes(),
    listOrders(),
    listClients(),
    liveState(),
    listSessions(),
  ]);
  const now = nowMs();
  const today = dayKey(now);
  const name = (id: string | null) => clients.find((c) => c.id === id)?.name ?? "";
  const days = (iso: string) => Math.ceil((Date.parse(iso) - now) / 86_400_000);
  const en = lang === "en";

  return {
    date: new Intl.DateTimeFormat(en ? "en-US" : "es-DO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "America/Santo_Domingo",
    }).format(new Date(now)),
    transfers: live.payments
      .filter((p) => p.status === "pending" && p.method === "transfer")
      .map((p) => `${p.clientName}: ${money(p.amount, lang)}`),
    newRequests: requests
      .filter((r) => r.status === "new")
      .map((r) => {
        const deadline = r.answers.deadline || r.answers.date;
        const service = getService(r.serviceSlug)?.title[lang] ?? r.serviceSlug;
        return `${r.name} · ${service}${deadline ? ` · ${en ? "due" : "para el"} ${shortDate(deadline, lang)} (${days(deadline)} ${en ? "days" : "días"})` : ""}`;
      }),
    expiringQuotes: quotes
      .filter((q) => q.status === "sent" && days(q.validUntil) <= 7)
      .map((q) => {
        const r = requests.find((x) => x.id === q.requestId);
        return `${r?.name ?? q.requestId} · ${en ? "expires" : "vence"} ${shortDate(q.validUntil, lang)}`;
      }),
    // Misma fuente que la pantalla Hoy: la agenda de la web y, si no responde, las sesiones de ejemplo.
    schedule: (live.ok
      ? live.bookings
          .filter((b) => b.kind !== "block" && b.status !== "canceled")
          .map((b) => ({ at: b.startsAt, who: b.clientName, what: `${b.kind} · ${b.minutes} min` }))
      : sessions
          .filter((x) => x.status !== "canceled")
          .map((x) => ({ at: x.startsAt, who: x.clientName, what: `session · ${x.hours} h` }))
    )
      .filter((b) => dayKey(Date.parse(b.at)) === today)
      .sort((a, b) => a.at.localeCompare(b.at))
      .map((b) => `${time(b.at, lang)} · ${b.who} · ${b.what}`),
    deliveries: orders
      .filter((o) => o.status === "in_progress" || o.status === "in_review")
      .map(
        (o) =>
          `${o.title} · ${name(o.clientId)}${o.dueAt ? ` · ${en ? "due" : "entrega"} ${shortDate(o.dueAt, lang)} (${days(o.dueAt)} ${en ? "days" : "días"})` : ""}`,
      ),
  };
}
