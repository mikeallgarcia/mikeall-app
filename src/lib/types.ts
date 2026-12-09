/**
 * Tipos del dominio. Siguen el modelo de datos de la propuesta (snake_case en la base,
 * camelCase aquí). Los módulos genéricos (Requests & Quotes, Client Files, Portfolio)
 * no saben nada de música: los tipos de servicio y sus campos vienen de la configuración.
 */

export type Localized = { es: string; en: string };

/* ───────── Servicios (Project, sobre Requests & Quotes) ───────── */

export type PricingMode = "quote" | "fixed" | "hourly";

export type FieldType = "text" | "textarea" | "select" | "date" | "number" | "url" | "email" | "tel";

export type ServiceFormField = {
  key: string;
  label: Localized;
  type: FieldType;
  required: boolean;
  options?: { value: string; label: Localized }[];
  placeholder?: Localized;
  min?: number;
  max?: number;
};

export type ServiceOption = {
  key: string;
  label: Localized;
  /** Precio por unidad en centavos */
  price: number;
};

export type Service = {
  slug: string;
  type: string;
  title: Localized;
  tagline: Localized;
  description: Localized;
  pricingMode: PricingMode;
  /** "Desde" en centavos; null si es solo por cotización */
  basePrice: number | null;
  depositPercent: number;
  unit: Localized;
  includes: { es: string[]; en: string[] };
  steps: { es: string[]; en: string[] };
  revisionsIncluded: number | null;
  turnaroundDays: number | null;
  image: string;
  fields: ServiceFormField[];
  options?: ServiceOption[];
  status: "active" | "hidden";
};

/* ───────── Solicitudes y cotizaciones ───────── */

export type RequestStatus = "new" | "in_review" | "quoted" | "accepted" | "declined" | "canceled" | "converted";

export type ServiceRequest = {
  id: string;
  number: string;
  serviceSlug: string;
  clientId: string | null;
  name: string;
  email: string;
  answers: Record<string, string>;
  status: RequestStatus;
  source: "web" | "instagram" | "whatsapp" | "referido";
  createdAt: string;
};

export type QuoteItem = { description: string; quantity: number; unitPrice: number };

export type QuoteStatus = "draft" | "sent" | "accepted" | "expired" | "declined";

export type Quote = {
  id: string;
  requestId: string;
  items: QuoteItem[];
  depositPercent: number;
  validUntil: string;
  terms: Localized;
  status: QuoteStatus;
  acceptedAt: string | null;
};

export type OrderStatus = "awaiting_deposit" | "in_progress" | "in_review" | "delivered" | "completed" | "canceled";

export type Order = {
  id: string;
  number: string;
  requestId: string | null;
  serviceSlug: string;
  clientId: string;
  title: string;
  total: number;
  depositPaid: number;
  paid: number;
  status: OrderStatus;
  dueAt: string | null;
  createdAt: string;
};

/* ───────── Sesiones (Scheduling) ───────── */

export type SessionStatus = "held" | "confirmed" | "completed" | "canceled" | "no_show";

export type RecordingSession = {
  id: string;
  clientId: string;
  clientName: string;
  orderId: string | null;
  startsAt: string;
  hours: number;
  status: SessionStatus;
  notes: string;
};

/* ───────── Archivos (Client Files) ───────── */

export type FileRole = "source" | "reference" | "delivery" | "preview";

export type ClientFile = {
  id: string;
  orderId: string;
  uploadedBy: "client" | "team";
  role: FileRole;
  filename: string;
  sizeBytes: number;
  version: number;
  status: "uploading" | "ready" | "failed" | "expired";
  createdAt: string;
};

export type Revision = {
  id: string;
  orderId: string;
  number: number;
  clientNotes: string;
  status: "requested" | "in_progress" | "delivered";
  createdAt: string;
};

/* ───────── Portafolio ───────── */

export type WorkCategory = "custom_song" | "jingle" | "live" | "production" | "mix_master";

export type Work = {
  slug: string;
  title: string;
  category: WorkCategory;
  clientName: string | null;
  year: number;
  role: Localized;
  description: Localized;
  cover: string;
  embed:
    | { provider: "soundcloud"; url: string }
    | { provider: "self_hosted_video"; url: string; poster: string }
    | { provider: "none" };
  credits: { name: string; role: string }[];
  featured: boolean;
  /** true: trabajo real de Mikeall. false: ejemplo para el demo. */
  real: boolean;
  /** false: guardado en el panel pero oculto en la web. */
  published?: boolean;
};

/* ───────── Pagos y mensajes ───────── */

export type Payment = {
  id: string;
  orderId: string;
  clientName: string;
  kind: "deposit" | "balance" | "full";
  amount: number;
  provider: "stripe" | "mock" | "transfer";
  /** pending: transferencia con comprobante, esperando que Mikeall la confirme. */
  status: "succeeded" | "pending" | "rejected" | "refunded";
  method?: "card" | "transfer";
  /** Imagen del comprobante de transferencia (en el demo, data URL; en Fase 1, archivo privado en Storage). */
  receipt?: string;
  createdAt: string;
};

export type Message = {
  id: string;
  threadId: string;
  from: "client" | "team";
  author: string;
  body: string;
  createdAt: string;
};

export type Thread = {
  id: string;
  orderId: string | null;
  requestId: string | null;
  subject: string;
  clientName: string;
  messages: Message[];
};

export type Client = {
  id: string;
  name: string;
  email: string;
  city: string;
};
