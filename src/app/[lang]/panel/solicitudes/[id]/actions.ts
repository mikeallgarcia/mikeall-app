"use server";

import { z } from "zod";
import { ai } from "@/config/ai";
import { getRequest } from "@/lib/requests/data";
import {
  RateLimited,
  creativeBrief,
  draftQuote,
  transcribeNote,
  type Brief,
  type QuoteDraft,
} from "@/lib/ai/assistant";

/**
 * Acciones del asistente de AI en la solicitud. Devuelven borradores: nada se guarda ni se envía al cliente.
 * Fase 1: además se comprueba en el servidor que quien llama es Mikeall o su equipo (rol), y queda en el audit log.
 */
type Fail = { ok: false; error: "invalid" | "not_found" | "rate" | "failed" | "too_big" };

const lang = z.enum(["es", "en"]);
const id = z.string().min(1).max(60);

export async function aiDraftQuote(
  requestId: string,
  instruction: string,
  locale: string,
): Promise<{ ok: true; draft: QuoteDraft } | Fail> {
  const p = z
    .object({ requestId: id, instruction: z.string().trim().max(1000), locale: lang })
    .safeParse({ requestId, instruction, locale });
  if (!p.success) return { ok: false, error: "invalid" };
  const request = await getRequest(p.data.requestId);
  if (!request) return { ok: false, error: "not_found" };
  try {
    return { ok: true, draft: await draftQuote(request, p.data.instruction, p.data.locale) };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimited ? "rate" : "failed" };
  }
}

export async function aiBrief(requestId: string, locale: string): Promise<{ ok: true; brief: Brief } | Fail> {
  const p = z.object({ requestId: id, locale: lang }).safeParse({ requestId, locale });
  if (!p.success) return { ok: false, error: "invalid" };
  const request = await getRequest(p.data.requestId);
  if (!request || !ai.briefServices.includes(request.serviceSlug)) return { ok: false, error: "not_found" };
  try {
    return { ok: true, brief: await creativeBrief(request, p.data.locale) };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimited ? "rate" : "failed" };
  }
}

const AUDIO_TYPES = /^audio\/(webm|ogg|mp4|mpeg|mp3|wav|x-wav|m4a|x-m4a|aac)(;.*)?$/;

export async function aiTranscribe(form: FormData): Promise<{ ok: true; text: string; engine: string } | Fail> {
  const audio = form.get("audio");
  const p = z.object({ requestId: id, locale: lang }).safeParse({
    requestId: form.get("requestId"),
    locale: form.get("locale"),
  });
  if (!p.success || !(audio instanceof Blob) || audio.size === 0 || !AUDIO_TYPES.test(audio.type))
    return { ok: false, error: "invalid" };
  if (audio.size > ai.maxVoiceBytes) return { ok: false, error: "too_big" };
  const request = await getRequest(p.data.requestId);
  if (!request) return { ok: false, error: "not_found" };
  try {
    const { text, engine } = await transcribeNote(audio, p.data.locale, request.serviceSlug);
    return { ok: true, text, engine };
  } catch (error) {
    return { ok: false, error: error instanceof RateLimited ? "rate" : "failed" };
  }
}
