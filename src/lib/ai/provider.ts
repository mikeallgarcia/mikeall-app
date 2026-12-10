import "server-only";

/**
 * Proveedor de AI intercambiable (patrón de Millstone Core): una interfaz, una implementación real y un mock.
 * Groq se usa si existe GROQ_API_KEY en .env.local o en Vercel; si no, el mock responde con borradores de ejemplo
 * para que el demo funcione igual sin clave.
 */
export type AiEngine = "groq" | "mock";

export interface AiProvider {
  engine: AiEngine;
  /** Pide una respuesta en JSON. Quien llama la valida con zod antes de usarla. */
  json(system: string, user: string): Promise<unknown>;
  /** Pasa una nota de voz a texto. */
  transcribe(audio: Blob, lang: "es" | "en"): Promise<string>;
}

const GROQ_URL = "https://api.groq.com/openai/v1";
const TIMEOUT_MS = 30_000;

function groq(key: string): AiProvider {
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  const audioModel = process.env.GROQ_TRANSCRIBE_MODEL || "whisper-large-v3-turbo";
  const auth = { Authorization: `Bearer ${key}` };

  return {
    engine: "groq",
    async json(system, user) {
      const res = await fetch(`${GROQ_URL}/chat/completions`, {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 1500,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`groq_chat_${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("groq_empty");
      return JSON.parse(content);
    },
    async transcribe(audio, lang) {
      const form = new FormData();
      form.append("file", audio, audio instanceof File ? audio.name : "nota.webm");
      form.append("model", audioModel);
      form.append("language", lang);
      form.append("response_format", "json");
      const res = await fetch(`${GROQ_URL}/audio/transcriptions`, {
        method: "POST",
        headers: auth,
        body: form,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`groq_audio_${res.status}`);
      const data = (await res.json()) as { text?: string };
      return (data.text ?? "").trim();
    },
  };
}

/** null cuando no hay clave: entonces las funciones usan su borrador de ejemplo. */
export function aiProvider(): AiProvider | null {
  const key = process.env.GROQ_API_KEY;
  return key ? groq(key) : null;
}
