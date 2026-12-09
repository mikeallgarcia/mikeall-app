import { Badge, type Tone } from "./ui";
import type { Dict } from "@/lib/i18n/es";
import type { OrderStatus, Payment, QuoteStatus, RequestStatus, SessionStatus } from "@/lib/types";

const requestTone: Record<RequestStatus, Tone> = {
  new: "accent",
  in_review: "warn",
  quoted: "warn",
  accepted: "good",
  declined: "bad",
  canceled: "bad",
  converted: "good",
};
const quoteTone: Record<QuoteStatus, Tone> = {
  draft: "mute",
  sent: "warn",
  accepted: "good",
  expired: "bad",
  declined: "bad",
};
const orderTone: Record<OrderStatus, Tone> = {
  awaiting_deposit: "warn",
  in_progress: "accent",
  in_review: "warn",
  delivered: "good",
  completed: "good",
  canceled: "bad",
};
const sessionTone: Record<SessionStatus, Tone> = {
  held: "warn",
  confirmed: "good",
  completed: "mute",
  canceled: "bad",
  no_show: "bad",
};
const paymentTone: Record<Payment["status"], Tone> = {
  succeeded: "good",
  pending: "warn",
  rejected: "bad",
  refunded: "bad",
};

export const RequestBadge = ({ status, t }: { status: RequestStatus; t: Dict }) => (
  <Badge tone={requestTone[status]}>{t.status.request[status]}</Badge>
);
export const QuoteBadge = ({ status, t }: { status: QuoteStatus; t: Dict }) => (
  <Badge tone={quoteTone[status]}>{t.status.quote[status]}</Badge>
);
export const OrderBadge = ({ status, t }: { status: OrderStatus; t: Dict }) => (
  <Badge tone={orderTone[status]}>{t.status.order[status]}</Badge>
);
export const SessionBadge = ({ status, t }: { status: SessionStatus; t: Dict }) => (
  <Badge tone={sessionTone[status]}>{t.status.session[status]}</Badge>
);
export const PaymentBadge = ({ status, t }: { status: Payment["status"]; t: Dict }) => (
  <Badge tone={paymentTone[status]}>{t.status.payment[status]}</Badge>
);
