"use server";

import { z } from "zod";
import { RateLimited, daySummary, type DaySummary } from "@/lib/ai/assistant";
import { todayFacts } from "@/lib/ai/today";

/** Resumen del día para la pantalla Hoy. Los datos los arma el servidor; la pantalla solo pide el idioma. */
export async function aiDaySummary(
  locale: string,
): Promise<{ ok: true; summary: DaySummary } | { ok: false; error: "invalid" | "rate" | "failed" }> {
  const lang = z.enum(["es", "en"]).safeParse(locale);
  if (!lang.success) return { ok: false, error: "invalid" };
  try {
    return { ok: true, summary: await daySummary(await todayFacts(lang.data), lang.data) };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimited ? "rate" : "failed" };
  }
}
