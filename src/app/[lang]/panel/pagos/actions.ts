"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { liveWrite } from "@/lib/live/data";

/**
 * Mikeall confirma o rechaza una transferencia después de ver el comprobante.
 * En el demo escribe en el backend de la web (/api/demo/payments); en Fase 1 actualiza la tabla payments
 * y el pedido, y deja el registro en el audit log.
 */
export type ReviewResult = { ok: true } | { ok: false; error: "invalid" | "already" | "offline" | "not_found" };

export async function reviewTransfer(id: string, action: "confirm" | "reject"): Promise<ReviewResult> {
  const p = z
    .object({ id: z.string().min(1).max(60), action: z.enum(["confirm", "reject"]) })
    .safeParse({ id, action });
  if (!p.success) return { ok: false, error: "invalid" };
  const { status, data } = await liveWrite(`/payments/${encodeURIComponent(p.data.id)}`, "POST", {
    action: p.data.action,
  });
  revalidatePath("/[lang]/panel", "layout");
  revalidatePath("/[lang]/cuenta", "layout");
  if (status === 200) return { ok: true };
  const e = data.error;
  return { ok: false, error: e === "already" || e === "offline" || e === "not_found" ? e : "invalid" };
}
