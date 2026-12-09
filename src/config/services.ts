import type { Service } from "@/lib/types";

/**
 * Catálogo de servicios. En Fase 1 vive en la tabla services y service_form_fields;
 * aquí está como configuración del demo. Precios ficticios, en centavos de dólar.
 */
export const services: Service[] = [
  {
    slug: "cancion-a-la-medida",
    type: "custom_song",
    title: { es: "Canción a la medida", en: "Custom song" },
    tagline: {
      es: "Tu historia convertida en una canción original.",
      en: "Your story turned into an original song.",
    },
    description: {
      es: "Para una boda, un aniversario, una quinceañera o para un artista que necesita su próximo tema. Me cuentas la historia, escribo, produzco y grabo la canción completa.",
      en: "For a wedding, an anniversary, a quinceañera or an artist who needs their next single. You tell me the story; I write, produce and record the full song.",
    },
    pricingMode: "quote",
    basePrice: 35000,
    depositPercent: 50,
    unit: { es: "por canción", en: "per song" },
    includes: {
      es: [
        "Letra y música original",
        "Producción completa",
        "Voz de Mikeall o del artista",
        "Mezcla y masterización",
        "2 rondas de revisión",
      ],
      en: [
        "Original lyrics and music",
        "Full production",
        "Vocals by Mikeall or the artist",
        "Mixing and mastering",
        "2 revision rounds",
      ],
    },
    steps: {
      es: [
        "Me cuentas la historia",
        "Recibes la cotización",
        "Pagas el depósito",
        "Escuchas una primera versión",
        "Recibes la canción final",
      ],
      en: ["Tell me the story", "Get your quote", "Pay the deposit", "Hear a first version", "Receive the final song"],
    },
    revisionsIncluded: 2,
    turnaroundDays: 21,
    image: "/images/fotos/cancion.jpg",
    status: "active",
    fields: [
      {
        key: "occasion",
        label: { es: "Ocasión", en: "Occasion" },
        type: "select",
        required: true,
        options: [
          { value: "boda", label: { es: "Boda", en: "Wedding" } },
          { value: "aniversario", label: { es: "Aniversario", en: "Anniversary" } },
          { value: "quince", label: { es: "Quinceañera", en: "Quinceañera" } },
          { value: "cumple", label: { es: "Cumpleaños", en: "Birthday" } },
          { value: "artista", label: { es: "Tema para un artista", en: "Song for an artist" } },
          { value: "otra", label: { es: "Otra", en: "Other" } },
        ],
      },
      { key: "for_whom", label: { es: "¿A quién va dirigida?", en: "Who is it for?" }, type: "text", required: true },
      {
        key: "story",
        label: { es: "Cuéntame la historia", en: "Tell me the story" },
        type: "textarea",
        required: true,
        placeholder: {
          es: "Nombres, cómo se conocieron, frases que no pueden faltar…",
          en: "Names, how you met, lines that must be in it…",
        },
      },
      {
        key: "genre",
        label: { es: "Género", en: "Genre" },
        type: "select",
        required: true,
        options: [
          { value: "balada", label: { es: "Balada", en: "Ballad" } },
          { value: "bachata", label: { es: "Bachata", en: "Bachata" } },
          { value: "merengue", label: { es: "Merengue", en: "Merengue" } },
          { value: "pop", label: { es: "Pop latino", en: "Latin pop" } },
          { value: "salsa", label: { es: "Salsa", en: "Salsa" } },
          { value: "otro", label: { es: "Otro", en: "Other" } },
        ],
      },
      {
        key: "references",
        label: { es: "Canciones de referencia (enlaces)", en: "Reference songs (links)" },
        type: "text",
        required: false,
      },
      { key: "deadline", label: { es: "Fecha límite", en: "Deadline" }, type: "date", required: true },
    ],
  },
  {
    slug: "jingles",
    type: "jingle",
    title: { es: "Jingles y música para marcas", en: "Jingles and brand music" },
    tagline: { es: "Que tu marca se quede sonando.", en: "Make your brand stick." },
    description: {
      es: "Jingles, cuñas y música original para anuncios, radio, redes y eventos. Con versiones cortas para cada medio y la licencia de uso clara desde la cotización.",
      en: "Jingles, radio spots and original music for ads, radio, social and events. With cut-downs for every medium and a clear usage license in the quote.",
    },
    pricingMode: "quote",
    basePrice: 25000,
    depositPercent: 50,
    unit: { es: "por jingle", en: "per jingle" },
    includes: {
      es: [
        "Composición y letra",
        "Producción y locución cantada",
        "Versiones de 15, 30 y 60 segundos",
        "Licencia de uso según medios",
        "2 rondas de revisión",
      ],
      en: [
        "Composition and lyrics",
        "Production and sung vocals",
        "15, 30 and 60 second versions",
        "Usage license per media",
        "2 revision rounds",
      ],
    },
    steps: {
      es: [
        "Me cuentas de tu marca",
        "Recibes la cotización con la licencia",
        "Pagas el depósito",
        "Apruebas la maqueta",
        "Recibes los masters",
      ],
      en: [
        "Tell me about your brand",
        "Get a quote with the license",
        "Pay the deposit",
        "Approve the demo",
        "Receive the masters",
      ],
    },
    revisionsIncluded: 2,
    turnaroundDays: 10,
    image: "/images/fotos/jingle.jpg",
    status: "active",
    fields: [
      { key: "brand", label: { es: "Marca o empresa", en: "Brand or company" }, type: "text", required: true },
      {
        key: "usage",
        label: { es: "¿Para qué es?", en: "What is it for?" },
        type: "select",
        required: true,
        options: [
          { value: "radio", label: { es: "Radio", en: "Radio" } },
          { value: "tv", label: { es: "TV", en: "TV" } },
          { value: "redes", label: { es: "Redes sociales", en: "Social media" } },
          { value: "evento", label: { es: "Evento", en: "Event" } },
          { value: "varios", label: { es: "Varios medios", en: "Multiple media" } },
        ],
      },
      {
        key: "duration",
        label: { es: "Duración", en: "Length" },
        type: "select",
        required: true,
        options: [
          { value: "15", label: { es: "15 segundos", en: "15 seconds" } },
          { value: "30", label: { es: "30 segundos", en: "30 seconds" } },
          { value: "60", label: { es: "60 segundos", en: "60 seconds" } },
        ],
      },
      {
        key: "media",
        label: { es: "Dónde va a salir (países, emisoras)", en: "Where it will air (countries, stations)" },
        type: "text",
        required: false,
      },
      { key: "brief", label: { es: "Mensaje y tono", en: "Message and tone" }, type: "textarea", required: true },
      { key: "deadline", label: { es: "Fecha límite", en: "Deadline" }, type: "date", required: true },
    ],
  },
  {
    slug: "en-vivo",
    type: "live_show",
    title: { es: "Presentaciones en vivo", en: "Live shows" },
    tagline: { es: "Música en vivo para tu evento.", en: "Live music for your event." },
    description: {
      es: "Conciertos, bodas, eventos corporativos y hoteles. Formatos desde voz y piano hasta banda completa, con sonido incluido si hace falta.",
      en: "Concerts, weddings, corporate events and hotels. Formats from voice and piano to a full band, with sound included when needed.",
    },
    pricingMode: "quote",
    basePrice: null,
    depositPercent: 50,
    unit: { es: "por evento", en: "per event" },
    includes: {
      es: [
        "Repertorio a tu medida",
        "Formato acústico, dúo o banda",
        "Sonido e iluminación opcionales",
        "Prueba de sonido antes del evento",
      ],
      en: [
        "Setlist tailored to you",
        "Acoustic, duo or band format",
        "Optional sound and lighting",
        "Soundcheck before the event",
      ],
    },
    steps: {
      es: ["Me dices fecha y lugar", "Recibes la cotización", "Reservas con depósito", "Armamos el repertorio", "Show"],
      en: ["Send date and venue", "Get your quote", "Book with a deposit", "Build the setlist", "Showtime"],
    },
    revisionsIncluded: null,
    turnaroundDays: null,
    image: "/images/fotos/en-vivo.jpg",
    status: "active",
    fields: [
      { key: "date", label: { es: "Fecha del evento", en: "Event date" }, type: "date", required: true },
      { key: "city", label: { es: "Ciudad", en: "City" }, type: "text", required: true },
      { key: "venue", label: { es: "Lugar", en: "Venue" }, type: "text", required: false },
      {
        key: "event_type",
        label: { es: "Tipo de evento", en: "Event type" },
        type: "select",
        required: true,
        options: [
          { value: "boda", label: { es: "Boda", en: "Wedding" } },
          { value: "corporativo", label: { es: "Corporativo", en: "Corporate" } },
          { value: "hotel", label: { es: "Hotel o restaurante", en: "Hotel or restaurant" } },
          { value: "concierto", label: { es: "Concierto", en: "Concert" } },
          { value: "privado", label: { es: "Fiesta privada", en: "Private party" } },
        ],
      },
      {
        key: "duration",
        label: { es: "Duración (horas)", en: "Length (hours)" },
        type: "number",
        required: true,
        min: 1,
        max: 8,
      },
      {
        key: "audience",
        label: { es: "Público estimado", en: "Expected audience" },
        type: "number",
        required: false,
        min: 1,
        max: 20000,
      },
      { key: "tech", label: { es: "Necesidades técnicas", en: "Technical needs" }, type: "textarea", required: false },
    ],
  },
  {
    slug: "mezcla-y-masterizacion",
    type: "mix_master",
    title: { es: "Mezcla y masterización", en: "Mixing and mastering" },
    tagline: { es: "Sube tu canción y recíbela lista para sonar.", en: "Upload your song and get it release-ready." },
    description: {
      es: "Envíame tus pistas o tu mezcla, paga en línea y sigue el progreso desde tu cuenta. Escuchas una vista previa y descargas el master cuando el saldo esté pagado.",
      en: "Send your stems or your mix, pay online and follow progress from your account. You hear a preview and download the master once the balance is paid.",
    },
    pricingMode: "fixed",
    basePrice: 4000,
    depositPercent: 100,
    unit: { es: "por canción", en: "per song" },
    includes: {
      es: [
        "Master para plataformas (WAV y MP3)",
        "Vista previa antes de la entrega",
        "2 revisiones incluidas",
        "Archivos privados con enlace que vence",
      ],
      en: [
        "Streaming-ready master (WAV and MP3)",
        "Preview before delivery",
        "2 revisions included",
        "Private files with expiring links",
      ],
    },
    steps: {
      es: [
        "Eliges el servicio y las canciones",
        "Pagas en línea",
        "Subes tus archivos",
        "Escuchas la vista previa",
        "Descargas el master",
      ],
      en: ["Pick the service and songs", "Pay online", "Upload your files", "Hear the preview", "Download the master"],
    },
    revisionsIncluded: 2,
    turnaroundDays: 5,
    image: "/images/evento-2782.jpg",
    status: "active",
    options: [
      { key: "master", label: { es: "Solo masterización", en: "Mastering only" }, price: 4000 },
      { key: "mix_master", label: { es: "Mezcla + masterización", en: "Mix + master" }, price: 12000 },
    ],
    fields: [
      {
        key: "songs",
        label: { es: "Número de canciones", en: "Number of songs" },
        type: "number",
        required: true,
        min: 1,
        max: 20,
      },
      { key: "genre", label: { es: "Género", en: "Genre" }, type: "text", required: true },
      {
        key: "references",
        label: { es: "Referencias (enlaces)", en: "References (links)" },
        type: "text",
        required: false,
      },
      {
        key: "format",
        label: { es: "Formato de entrega", en: "Delivery format" },
        type: "select",
        required: true,
        options: [
          { value: "wav_mp3", label: { es: "WAV 24 bit + MP3", en: "24-bit WAV + MP3" } },
          { value: "wav_ddp", label: { es: "WAV + DDP para CD", en: "WAV + DDP for CD" } },
        ],
      },
    ],
  },
  {
    slug: "sesiones-de-grabacion",
    type: "recording_session",
    title: { es: "Sesiones de grabación", en: "Recording sessions" },
    tagline: {
      es: "Reserva horas para grabar conmigo. Yo dirijo y opero la sesión.",
      en: "Book hours to record with me. I lead and run the session.",
    },
    description: {
      es: "No es alquiler de estudio: cada sesión la dirige y la opera Mikeall. Voces, instrumentos, maquetas o podcast. Eliges día y horas, pagas el depósito y la hora queda bloqueada.",
      en: "This is not a studio rental: every session is led and run by Mikeall. Vocals, instruments, demos or podcasts. Pick the day and hours, pay the deposit and the slot is locked.",
    },
    pricingMode: "hourly",
    basePrice: 4500,
    depositPercent: 50,
    unit: { es: "por hora", en: "per hour" },
    includes: {
      es: [
        "Mikeall dirige y graba la sesión",
        "Ingeniería y edición básica",
        "Archivos de la sesión en tu cuenta",
        "Mínimo 1 hora, máximo 6 por día",
      ],
      en: [
        "Mikeall leads and records the session",
        "Engineering and basic editing",
        "Session files in your account",
        "1 hour minimum, 6 per day maximum",
      ],
    },
    steps: {
      es: ["Eliges día y horas", "Pagas el depósito", "La hora queda bloqueada", "Grabamos", "Recibes los archivos"],
      en: ["Pick day and hours", "Pay the deposit", "Your slot is locked", "We record", "Get your files"],
    },
    revisionsIncluded: null,
    turnaroundDays: null,
    image: "/images/fotos/sesion.jpg",
    status: "active",
    fields: [
      {
        key: "what",
        label: { es: "¿Qué vamos a grabar?", en: "What are we recording?" },
        type: "textarea",
        required: true,
      },
      {
        key: "people",
        label: { es: "Número de personas", en: "Number of people" },
        type: "number",
        required: true,
        min: 1,
        max: 10,
      },
    ],
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug && s.status === "active") ?? null;
}

export const activeServices = () => services.filter((s) => s.status === "active");
