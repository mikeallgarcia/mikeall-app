"use server";

import { z } from "zod";
import { getService } from "@/config/services";
import { getDict } from "@/lib/i18n";
import { listThreads } from "@/lib/messages/data";
import { getOrder } from "@/lib/orders/data";
import { getRequest } from "@/lib/requests/data";
import { money, shortDate } from "@/lib/format";
import { RateLimited, suggestReply } from "@/lib/ai/assistant";

/**
 * Respuesta sugerida para una conversación. Devuelve un borrador que Mikeall edita y envía él.
 * Fase 1: se comprueba el rol en el servidor y la conversación se lee de la base, no de la pantalla.
 */
type Result =
  { ok: true; reply: string; engine: string } | { ok: false; error: "invalid" | "not_found" | "rate" | "failed" };

const input = z.object({
  threadId: z.string().min(1).max(60),
  locale: z.enum(["es", "en"]),
  lines: z
    .array(z.object({ from: z.enum(["client", "team"]), body: z.string().trim().min(1).max(2000) }))
    .min(1)
    .max(40),
});

export async function aiSuggestReply(
  threadId: string,
  lines: { from: "client" | "team"; body: string }[],
  locale: string,
): Promise<Result> {
  const p = input.safeParse({ threadId, lines, locale });
  if (!p.success) return { ok: false, error: "invalid" };
  const lang = p.data.locale;
  const thread = (await listThreads()).find((th) => th.id === p.data.threadId);
  if (!thread) return { ok: false, error: "not_found" };

  const t = getDict(lang);
  const facts: Record<string, string> = {};
  const order = thread.orderId ? await getOrder(thread.orderId) : null;
  if (order) {
    facts.pedido = `${order.number} · ${order.title}`;
    facts.estado = t.status.order[order.status];
    facts.saldo_pendiente = money(order.total - order.paid, lang);
    if (order.dueAt) facts.entrega_prevista = shortDate(order.dueAt, lang);
  }
  const request = thread.requestId ? await getRequest(thread.requestId) : null;
  if (request) {
    facts.servicio = getService(request.serviceSlug)?.title[lang] ?? request.serviceSlug;
    facts.estado_solicitud = t.status.request[request.status];
    if (request.answers.deadline) facts.fecha_limite_del_cliente = shortDate(request.answers.deadline, lang);
  }

  try {
    const { reply, engine } = await suggestReply(
      { subject: thread.subject, clientName: thread.clientName, facts },
      p.data.lines,
      lang,
    );
    return { ok: true, reply, engine };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimited ? "rate" : "failed" };
  }
}
