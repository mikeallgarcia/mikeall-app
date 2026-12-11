import "server-only";
import { z } from "zod";
import { ai } from "@/config/ai";
import { MAX_QUANTITY, priceList, type PriceItem } from "@/config/price-list";
import { getService } from "@/config/services";
import type { Locale as Lang } from "@/lib/i18n/config";
import type { QuoteItem, ServiceRequest } from "@/lib/types";
import { aiProvider, type AiEngine } from "./provider";
import type { TodayFacts } from "./today";

/**
 * Asistente del panel (capa del proyecto): borrador de cotización, brief creativo y notas de voz.
 * Todo vuelve validado con zod. Si Groq no está configurado o falla, responde el borrador de ejemplo
 * y lo marca con engine "mock" para que la pantalla lo diga.
 */

export type QuoteDraft = { engine: AiEngine; items: QuoteItem[]; message: string; missing: string[] };
export type Brief = {
  engine: AiEngine;
  summary: string;
  people: string[];
  keyPoints: string[];
  mood: string;
  genre: string;
  mustInclude: string[];
  questions: string[];
};

const text = (max: number) => z.string().trim().max(max);
const list = (max: number, len = 300) => z.array(text(len)).max(max).catch([]);

const quoteSchema = z.object({
  items: z.array(z.object({ key: z.string().max(40), quantity: z.coerce.number().int().min(1).max(50) })).max(12),
  message: text(1500),
  missing: list(4),
});

const briefSchema = z.object({
  summary: text(800),
  people: list(8),
  keyPoints: list(8),
  mood: text(200).catch(""),
  genre: text(200).catch(""),
  mustInclude: list(8),
  questions: list(4),
});

/* ---------------- Límite simple por proceso (Fase 1: por usuario en la base) ---------------- */

const hits: number[] = [];
function allow() {
  const now = Date.now();
  while (hits.length && now - hits[0] > 10 * 60_000) hits.shift();
  if (hits.length >= ai.rateLimit) return false;
  hits.push(now);
  return true;
}
export class RateLimited extends Error {}

/* ---------------- Utilidades ---------------- */

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** Las respuestas del formulario con sus etiquetas, para que el modelo entienda cada campo. */
function describeRequest(request: ServiceRequest, lang: Lang) {
  const service = getService(request.serviceSlug);
  const answers = Object.entries(request.answers).map(([key, value]) => {
    const field = service?.fields.find((f) => f.key === key);
    const shown = field?.options?.find((o) => o.value === value)?.label[lang] ?? value;
    return { campo: field?.label[lang] ?? key, respuesta: shown || "(vacío)" };
  });
  return { servicio: service?.title[lang] ?? request.serviceSlug, cliente: request.name, respuestas: answers };
}

function toItems(picks: { key: string; quantity: number }[], catalog: PriceItem[], lang: Lang): QuoteItem[] {
  const seen = new Set<string>();
  const items: QuoteItem[] = [];
  for (const p of picks) {
    const entry = catalog.find((c) => c.key === p.key);
    if (!entry || seen.has(entry.key)) continue;
    seen.add(entry.key);
    const quantity = Math.min(MAX_QUANTITY[entry.per], Math.max(1, Math.round(p.quantity)));
    items.push({ description: entry.label[lang], quantity, unitPrice: entry.unitPrice });
  }
  return items;
}

const daysUntil = (iso?: string) => (iso ? Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000) : 999);
const has = (s: string, ...words: string[]) => words.some((w) => s.includes(w));
const numberIn = (s: string) => {
  const words: Record<string, number> = {
    una: 1,
    un: 1,
    dos: 2,
    tres: 3,
    cuatro: 4,
    cinco: 5,
    seis: 6,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
  };
  const m = s.match(
    /(\d+|una|un|dos|tres|cuatro|cinco|seis|one|two|three|four|five|six)\s*(horas?|hours?|canciones|songs|temas)/,
  );
  if (!m) return null;
  return Number(m[1]) || words[m[1]] || null;
};

/* ---------------- Borrador de ejemplo (sin clave) ---------------- */

function mockPicks(request: ServiceRequest, instruction: string) {
  const a = request.answers;
  const say = instruction.toLowerCase();
  const picks: { key: string; quantity: number }[] = [];
  const add = (key: string, quantity = 1) => picks.push({ key, quantity });
  const missing: { es: string; en: string }[] = [];

  switch (request.serviceSlug) {
    case "cancion-a-la-medida":
      add("cancion");
      if (a.occasion === "artista") add("artista");
      if (has(say, "instrumental")) add("instrumental");
      if (has(say, "video")) add("video");
      if (has(say, "vivo", "live")) add("vivo");
      if (has(say, "express", "rápid", "rush") || daysUntil(a.deadline) <= 14) add("express");
      if (!a.references)
        missing.push({
          es: "¿Tienes alguna canción de referencia que te guste?",
          en: "Is there a song you like that we can use as a reference?",
        });
      break;
    case "jingles": {
      const dur = has(say, "sesenta", "60")
        ? "60"
        : has(say, "quince", "15")
          ? "15"
          : has(say, "treinta", "30")
            ? "30"
            : a.duration;
      add(`j${["15", "30", "60"].includes(dur) ? dur : "30"}`);
      const usage = has(say, "todos los medios", "all media")
        ? "varios"
        : has(say, "radio")
          ? "radio"
          : has(say, "redes", "social")
            ? "redes"
            : a.usage;
      add(usage === "redes" ? "lic_redes" : usage === "radio" ? "lic_radio" : "lic_todo");
      if (has(say, "locución", "locucion", "voice")) add("locucion");
      if (has(say, "corte", "cut")) add("cortes");
      if (has(say, "express", "rápid", "rush") || daysUntil(a.deadline) <= 10) add("express");
      if (!a.media)
        missing.push({
          es: "¿En qué emisoras o países va a salir?",
          en: "Which stations or countries will it air in?",
        });
      break;
    }
    case "en-vivo": {
      const hours = numberIn(say) ?? (Number(a.duration) || 2);
      const audience = Number(a.audience) || 0;
      const format = has(say, "banda", "band")
        ? "banda"
        : has(say, "dúo", "duo")
          ? "duo"
          : has(say, "solo")
            ? "solo"
            : audience >= 200
              ? "banda"
              : audience >= 60
                ? "duo"
                : "solo";
      add(format, hours);
      const theyHaveSound = has(say, "tienen sonido", "ya tienen", "have sound", "sin sonido");
      if (!theyHaveSound && (a.tech || has(say, "sonido", "sound"))) add("sonido");
      if (has(say, "luces", "iluminación", "light")) add("luces");
      const city = (a.city ?? "").toLowerCase();
      if (has(say, "fuera del país", "exterior", "abroad"))
        add("traslado_exterior", { solo: 1, duo: 2, banda: 4 }[format]);
      else if (city && !ai.homeCities.some((c) => city.includes(c))) add("traslado_interior");
      if (!a.tech)
        missing.push({
          es: "¿El lugar tiene sonido o hay que llevarlo?",
          en: "Does the venue have a sound system or should we bring one?",
        });
      missing.push({
        es: "¿A qué hora empieza el evento y cuándo podemos montar?",
        en: "What time does the event start and when can we set up?",
      });
      break;
    }
    case "mezcla-y-masterizacion": {
      const songs = numberIn(say) ?? (Number(a.songs) || 1);
      if (has(say, "mezcla", "mix")) add("mezcla", songs);
      add("master", songs);
      if (has(say, "stems")) add("stems", songs);
      break;
    }
    case "sesiones-de-grabacion":
      add("hora", numberIn(say) ?? 2);
      if (has(say, "video")) add("video");
      if (has(say, "edición", "edicion", "afinación", "tuning", "editing")) add("edicion");
      break;
  }
  return { picks, missing };
}

function mockMessage(request: ServiceRequest, lang: Lang) {
  const name = firstName(request.name);
  const service = getService(request.serviceSlug)?.title[lang].toLowerCase() ?? "";
  return lang === "es"
    ? `Hola, ${name}. Gracias por escribirme. Ya revisé lo que me contaste para tu ${service} y aquí tienes la cotización con todo lo que incluye. Si estás de acuerdo, la aceptas desde tu cuenta, pagas el depósito y arrancamos. Cualquier cambio me dices y lo ajustamos.`
    : `Hi ${name}, thanks for reaching out. I went through what you told me about your ${service} and here is the quote with everything it includes. If it works for you, accept it from your account, pay the deposit and we get started. Any changes, just let me know.`;
}

function mockBrief(request: ServiceRequest, lang: Lang): Omit<Brief, "engine"> {
  const a = request.answers;
  const service = getService(request.serviceSlug);
  const label = (key: string) =>
    service?.fields.find((f) => f.key === key)?.options?.find((o) => o.value === a[key])?.label[lang] ?? a[key] ?? "";
  const es = lang === "es";
  if (request.serviceSlug === "jingles") {
    return {
      summary: es
        ? `Jingle de ${a.duration} segundos para ${a.brand}, para ${label("usage").toLowerCase()}. ${a.brief}`
        : `A ${a.duration}-second jingle for ${a.brand}, for ${label("usage").toLowerCase()}. ${a.brief}`,
      people: [a.brand].filter(Boolean),
      keyPoints: [a.brief, a.media].filter(Boolean),
      mood: es ? "Alegre, fácil de recordar" : "Upbeat, easy to remember",
      genre: es ? "Tropical pop (sugerencia)" : "Tropical pop (suggestion)",
      mustInclude: [a.brand].filter(Boolean),
      questions: es
        ? ["¿Tienen un eslogan que debamos usar?", "¿Prefieren voz masculina, femenina o un coro?"]
        : ["Do you have a slogan we should use?", "Do you prefer a male voice, a female voice or a choir?"],
    };
  }
  const sentences = (a.story ?? "").split(/(?<=[.!?])\s+/).filter(Boolean);
  const forWhom = (a.for_whom ?? "").replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase());
  const name = (a.for_whom ?? "").match(/\p{Lu}\p{Ll}+(?=\s*$)/u)?.[0];
  const moods: Record<string, { es: string; en: string }> = {
    boda: { es: "Romántica y emotiva", en: "Romantic and moving" },
    aniversario: { es: "Romántica y agradecida", en: "Romantic and grateful" },
    quince: { es: "Alegre, tierna, de celebración", en: "Joyful, tender, celebratory" },
    cumple: { es: "Alegre y festiva", en: "Upbeat and festive" },
    artista: { es: "Según la identidad del artista", en: "True to the artist's identity" },
  };
  return {
    summary: es
      ? `Canción de ${label("occasion").toLowerCase()} para ${forWhom}. ${a.story}`
      : `A ${label("occasion").toLowerCase()} song for ${forWhom}. ${a.story}`,
    people: [a.for_whom, request.name].filter(Boolean),
    keyPoints: sentences.length ? sentences : [a.story].filter(Boolean),
    mood: (moods[a.occasion] ?? { es: "Cálida y personal", en: "Warm and personal" })[lang],
    genre: label("genre") || (es ? "Balada (sugerencia)" : "Ballad (suggestion)"),
    mustInclude: name ? [name] : [],
    questions: es
      ? [
          "¿Hay alguna frase o apodo entre ustedes que deba estar en la letra?",
          "¿Qué canción sonaba ese día o cuál les gusta a los dos?",
          "¿La canción será una sorpresa?",
        ]
      : [
          "Is there a phrase or nickname between you that should be in the lyrics?",
          "What song was playing that day, or which one do you both love?",
          "Will the song be a surprise?",
        ],
  };
}

/* ---------------- Funciones públicas ---------------- */

export async function draftQuote(request: ServiceRequest, instruction: string, lang: Lang): Promise<QuoteDraft> {
  if (!allow()) throw new RateLimited();
  const catalog = priceList[request.serviceSlug] ?? [];
  const provider = aiProvider();

  if (provider && catalog.length) {
    try {
      const raw = await provider.json(
        `${ai.prompts.quote}\n\n${ai.prompts.voice[lang]}`,
        JSON.stringify({
          solicitud: describeRequest(request, lang),
          lista_de_precios: catalog.map(({ key, label, per }) => ({ key, partida: label[lang], per })),
          instrucciones_de_mikeall: instruction || "(ninguna)",
          idioma_del_mensaje: lang === "es" ? "español" : "inglés",
        }),
      );
      const parsed = quoteSchema.parse(raw);
      const items = toItems(parsed.items, catalog, lang);
      if (items.length) return { engine: "groq", items, message: parsed.message, missing: parsed.missing };
    } catch (error) {
      console.error("[ai] borrador de cotización", error instanceof Error ? error.message : error);
    }
  }

  const { picks, missing } = mockPicks(request, instruction);
  return {
    engine: "mock",
    items: toItems(picks, catalog, lang),
    message: mockMessage(request, lang),
    missing: missing.map((m) => m[lang]),
  };
}

export async function creativeBrief(request: ServiceRequest, lang: Lang): Promise<Brief> {
  if (!allow()) throw new RateLimited();
  const provider = aiProvider();
  if (provider) {
    try {
      const raw = await provider.json(
        `${ai.prompts.brief}\n\n${ai.prompts.voice[lang]}`,
        JSON.stringify({
          solicitud: describeRequest(request, lang),
          idioma: lang === "es" ? "español" : "inglés",
        }),
      );
      return { engine: "groq", ...briefSchema.parse(raw) };
    } catch (error) {
      console.error("[ai] brief", error instanceof Error ? error.message : error);
    }
  }
  return { engine: "mock", ...mockBrief(request, lang) };
}

export async function transcribeNote(audio: Blob, lang: Lang, serviceSlug: string) {
  if (!allow()) throw new RateLimited();
  const provider = aiProvider();
  if (provider) {
    try {
      const text = await provider.transcribe(audio, lang);
      if (text) return { engine: "groq" as const, text };
    } catch (error) {
      console.error("[ai] nota de voz", error instanceof Error ? error.message : error);
    }
  }
  const sample = ai.sampleVoice[serviceSlug];
  return { engine: "mock" as const, text: sample ? sample[lang] : "" };
}

/* ---------------- Respuesta sugerida en mensajes ---------------- */

export type ChatLine = { from: "client" | "team"; body: string };
export type ReplyContext = { subject: string; clientName: string; facts: Record<string, string> };

const replySchema = z.object({ reply: text(1200).pipe(z.string().min(1)) });

function mockReply(ctx: ReplyContext, lines: ChatLine[], lang: Lang) {
  const last =
    [...lines]
      .reverse()
      .find((l) => l.from === "client")
      ?.body.toLowerCase() ?? "";
  const name = firstName(ctx.clientName);
  const es = lang === "es";
  const parts: string[] = [es ? `¡Hola, ${name}! Qué bueno que te gustó.` : `Hi ${name}! Glad you liked it.`];
  if (has(last, "bajo", "bass", "voz", "vocal", "mezcla", "mix"))
    parts.push(
      es
        ? "Le subo el bajo en el coro y te mando la próxima versión para que la escuches."
        : "I'll bring the bass up in the chorus and send you the next version to listen to.",
    );
  if (has(last, "cuándo", "cuando", "antes", "fecha", "when", "before", "date"))
    parts.push(
      es
        ? "Sobre la fecha, déjame revisar la agenda y hoy mismo te confirmo."
        : "About the date, let me check my schedule and I'll confirm today.",
    );
  if (parts.length === 1)
    parts.push(es ? "Lo reviso y te respondo hoy mismo." : "Let me look into it and I'll get back to you today.");
  return parts.join(" ");
}

export async function suggestReply(ctx: ReplyContext, lines: ChatLine[], lang: Lang) {
  if (!allow()) throw new RateLimited();
  const provider = aiProvider();
  if (provider) {
    try {
      const raw = await provider.json(
        `${ai.prompts.reply}\n\n${ai.prompts.voice[lang]}`,
        JSON.stringify({
          asunto: ctx.subject,
          cliente: ctx.clientName,
          contexto: ctx.facts,
          conversacion: lines
            .slice(-12)
            .map((l) => ({ de: l.from === "client" ? "cliente" : "Mikeall", texto: l.body })),
          idioma: lang === "es" ? "español" : "inglés",
        }),
      );
      return { engine: "groq" as AiEngine, reply: replySchema.parse(raw).reply };
    } catch (error) {
      console.error("[ai] respuesta sugerida", error instanceof Error ? error.message : error);
    }
  }
  return { engine: "mock" as AiEngine, reply: mockReply(ctx, lines, lang) };
}

/* ---------------- Resumen de Hoy ---------------- */

export type DaySummary = { engine: AiEngine; summary: string; priorities: string[] };

const todaySchema = z.object({ summary: text(800).pipe(z.string().min(1)), priorities: list(4) });

function mockToday(f: TodayFacts, lang: Lang): Omit<DaySummary, "engine"> {
  const es = lang === "es";
  const n = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  const bits = [
    f.schedule.length
      ? es
        ? `hoy tienes ${n(f.schedule.length, "cita", "citas")} en agenda`
        : `you have ${n(f.schedule.length, "booking", "bookings")} today`
      : es
        ? "hoy no tienes citas en agenda"
        : "nothing on your schedule today",
    es
      ? `${n(f.newRequests.length, "solicitud nueva", "solicitudes nuevas")} y ${n(f.deliveries.length, "entrega", "entregas")} en curso`
      : `${n(f.newRequests.length, "new request", "new requests")} and ${n(f.deliveries.length, "delivery", "deliveries")} in progress`,
  ];
  const priorities: string[] = [];
  if (f.transfers.length)
    priorities.push(
      es
        ? `Confirma ${n(f.transfers.length, "transferencia", "transferencias")}: ${f.transfers.join(", ")}.`
        : `Confirm ${n(f.transfers.length, "transfer", "transfers")}: ${f.transfers.join(", ")}.`,
    );
  if (f.newRequests[0])
    priorities.push(es ? `Cotiza primero a ${f.newRequests[0]}.` : `Quote ${f.newRequests[0]} first.`);
  if (f.expiringQuotes[0])
    priorities.push(es ? `Dale seguimiento a ${f.expiringQuotes[0]}.` : `Follow up on ${f.expiringQuotes[0]}.`);
  if (f.deliveries[0])
    priorities.push(es ? `Avanza la entrega: ${f.deliveries[0]}.` : `Move forward: ${f.deliveries[0]}.`);
  const summary = es
    ? `${f.date.charAt(0).toUpperCase()}${f.date.slice(1)}: ${bits.join(", ")}.`
    : `${f.date}: ${bits.join(", ")}.`;
  return { summary, priorities: priorities.slice(0, 4) };
}

export async function daySummary(facts: TodayFacts, lang: Lang): Promise<DaySummary> {
  if (!allow()) throw new RateLimited();
  const provider = aiProvider();
  if (provider) {
    try {
      const raw = await provider.json(
        `${ai.prompts.today}\n\n${ai.prompts.voice[lang]}`,
        JSON.stringify({ datos_de_hoy: facts, idioma: lang === "es" ? "español" : "inglés" }),
      );
      return { engine: "groq", ...todaySchema.parse(raw) };
    } catch (error) {
      console.error("[ai] resumen de hoy", error instanceof Error ? error.message : error);
    }
  }
  return { engine: "mock", ...mockToday(facts, lang) };
}
