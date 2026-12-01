import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  ChevronRight,
  CircleCheck,
  Disc3,
  FileText,
  Megaphone,
  Mic2,
  Music2,
  Plus,
  Send,
  Sparkles,
  Wallet,
} from "lucide-react";
import { webHref } from "@/config/urls";
import { getService } from "@/config/services";
import { currentClient } from "@/lib/clients/data";
import { listOrdersForClient } from "@/lib/orders/data";
import { listRequestsForClient, quoteForRequest } from "@/lib/requests/data";
import { listPayments } from "@/lib/payments/data";
import { quoteTotals } from "@/lib/requests/quote-math";
import { pageI18n } from "@/lib/i18n/server";
import { fmt, href } from "@/lib/i18n/config";
import { price, shortDate } from "@/lib/format";
import { getCurrency } from "@/lib/currency-server";
import { cx } from "@/components/ui";
import { RequestBadge } from "@/components/status";
import type { OrderStatus } from "@/lib/types";

/** Ícono de cada servicio para la miniatura del pedido. */
const SERVICE_ICON: Record<string, typeof Mic2> = {
  "cancion-a-la-medida": Sparkles,
  jingles: Megaphone,
  "en-vivo": Mic2,
  "mezcla-y-masterizacion": AudioLines,
  "sesiones-de-grabacion": Disc3,
};

/** Avance aproximado de cada estado, para la línea de progreso del pedido. */
const PROGRESS: Record<OrderStatus, number> = {
  awaiting_deposit: 8,
  in_progress: 45,
  in_review: 72,
  delivered: 92,
  completed: 100,
  canceled: 0,
};
const STATUS_COLOR: Record<OrderStatus, { dot: string; text: string; bar: string }> = {
  awaiting_deposit: { dot: "bg-warn", text: "text-warn", bar: "from-warn/80 to-warn/20" },
  in_progress: { dot: "bg-accent", text: "text-accent-ink", bar: "from-accent to-accent/20" },
  in_review: { dot: "bg-warn", text: "text-warn", bar: "from-warn/80 to-warn/20" },
  delivered: { dot: "bg-good", text: "text-good", bar: "from-good/80 to-good/20" },
  completed: { dot: "bg-good", text: "text-good", bar: "from-good/80 to-good/20" },
  canceled: { dot: "bg-bad", text: "text-bad", bar: "from-bad/60 to-bad/10" },
};

/** Barras fijas para la miniatura (siempre iguales, no se animan). */
const WAVE = [6, 12, 9, 18, 26, 14, 30, 22, 36, 24, 16, 28, 20, 12, 22, 10, 16, 8];

/** Tarjeta con el degradado del área del cliente. */
function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={cx(
        "relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-3xl border border-line bg-linear-to-b from-surface to-canvas p-5 sm:p-6",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
      />
      {children}
    </section>
  );
}

function CardTitle({
  icon: Icon,
  tone = "accent",
  children,
}: {
  icon?: typeof Send;
  tone?: "accent" | "good";
  children: React.ReactNode;
}) {
  return (
    <h2 className="relative flex items-center gap-3 font-display text-[20px] font-bold tracking-[-0.01em]">
      {Icon && (
        <span
          className={cx(
            "flex h-10 w-10 items-center justify-center rounded-full",
            tone === "good" ? "bg-good/15 text-good" : "bg-accent/15 text-accent-ink",
          )}
        >
          <Icon size={18} aria-hidden />
        </span>
      )}
      {children}
    </h2>
  );
}

export default async function AccountHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const cur = await getCurrency();
  const en = lang === "en";
  const client = await currentClient();
  const [orders, requests, payments] = await Promise.all([
    listOrdersForClient(client.id),
    listRequestsForClient(client.id),
    listPayments(),
  ]);
  const withQuotes = await Promise.all(requests.map(async (r) => ({ request: r, quote: await quoteForRequest(r.id) })));
  const pending = withQuotes.find((x) => x.quote?.status === "sent");
  const balanceDue = orders
    .filter((o) => o.status !== "canceled")
    .reduce((s, o) => s + Math.max(0, o.total - o.paid), 0);
  const nextToPay = orders.find((o) => o.status !== "canceled" && o.total > o.paid);
  const myPayments = payments.filter((p) => p.clientName === client.name);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col items-start gap-3">
          <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] leading-none font-extrabold tracking-[-0.03em]">
            {fmt(t.account.hello, { name: client.name.split(" ")[0] })}
          </h1>
        </div>
        <a
          href={webHref(lang, "/#cotizar")}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-[14px] font-bold text-on-accent lg:hidden"
        >
          <Plus size={16} aria-hidden /> {t.account.newRequest}
        </a>
      </div>

      {/* Saldo y cotización pendiente */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-accent/25 bg-linear-to-br from-accent/20 via-surface to-surface p-6">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -left-10 h-40 w-40 rounded-full bg-accent/25 blur-3xl"
          />
          <div className="relative flex flex-col gap-1.5">
            <span className="text-[14px] text-soft">{t.account.balanceDue}</span>
            <span className="font-display text-[34px] leading-none font-extrabold tabular-nums">
              {price(balanceDue, lang, cur)}
            </span>
            <span className="text-[13px] text-muted">
              {balanceDue > 0
                ? en
                  ? "Paid before the final delivery"
                  : "Se paga antes de la entrega final"
                : en
                  ? "You're all set"
                  : "Estás al día"}
            </span>
          </div>
          <span className="relative flex h-16 w-16 flex-none items-center justify-center rounded-full border border-accent/30 bg-canvas/40 text-soft">
            <Wallet size={24} aria-hidden />
          </span>
        </div>

        {pending?.quote && (
          <Link
            href={href(lang, `/cuenta/cotizaciones/${pending.quote.id}`)}
            className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-3xl bg-linear-to-br from-accent to-accent-deep p-6 text-on-accent"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-10 -bottom-16 h-44 w-44 rounded-full bg-white/15 blur-3xl"
            />
            <div className="relative flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold opacity-85">{t.account.pendingQuote}</span>
              <span className="font-display text-[22px] leading-tight font-extrabold">
                {getService(pending.request.serviceSlug)?.title[lang]} ·{" "}
                {price(quoteTotals(pending.quote.items, pending.quote.depositPercent).total, lang, cur)}
              </span>
            </div>
            <ArrowRight size={22} aria-hidden className="relative transition group-hover:translate-x-1" />
          </Link>
        )}
      </div>

      {/* Pedidos */}
      <Card>
        <CardTitle>{t.account.orders}</CardTitle>
        {orders.length === 0 ? (
          <Empty
            icon={Music2}
            title={en ? "No orders yet." : "Todavía no tienes pedidos."}
            text={
              en
                ? "When you pay a quote on the website, your order shows up here."
                : "Cuando pagues una cotización en la web, tu pedido aparece aquí."
            }
            cta={t.account.newRequest}
            href={webHref(lang, "/#cotizar")}
          />
        ) : (
          <ul className="relative flex flex-col gap-3">
            {orders.map((o) => {
              const service = getService(o.serviceSlug);
              const Icon = SERVICE_ICON[o.serviceSlug] ?? Music2;
              const color = STATUS_COLOR[o.status];
              const due = Math.max(0, o.total - o.paid);
              return (
                <li key={o.id}>
                  <Link
                    href={href(lang, `/cuenta/pedidos/${o.id}`)}
                    className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl border border-transparent p-2 transition hover:border-line hover:bg-surface-2/40 sm:gap-6"
                  >
                    <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-line bg-linear-to-br from-accent/15 via-canvas to-canvas sm:h-24 sm:w-32">
                      <span aria-hidden className="hidden h-10 items-center gap-[3px] sm:flex">
                        {WAVE.map((h, i) => (
                          <span
                            key={i}
                            className="w-[2px] rounded-full bg-accent-ink/80"
                            style={{ height: `${Math.round(h * 0.9)}px` }}
                          />
                        ))}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent-ink sm:absolute sm:right-1.5 sm:bottom-1.5 sm:h-7 sm:w-7">
                        <Icon size={15} aria-hidden />
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.5">
                      <span className="line-clamp-2 font-display text-[17px] leading-snug font-bold tracking-[-0.01em] sm:text-[18px]">
                        {o.title}
                      </span>
                      <span className="truncate text-[14px] text-muted">
                        {o.number} · {service?.title[lang]}
                      </span>
                      <span className="mt-1 flex items-center gap-3">
                        <span
                          className={cx(
                            "flex items-center gap-2 text-[14px] font-semibold whitespace-nowrap",
                            color.text,
                          )}
                        >
                          <span aria-hidden className={cx("h-2 w-2 rounded-full", color.dot)} />
                          {t.status.order[o.status]}
                        </span>
                        <span
                          aria-hidden
                          className="hidden h-px max-w-md flex-1 overflow-hidden rounded-full bg-line sm:block"
                        >
                          <span
                            className={cx("block h-full bg-linear-to-r", color.bar)}
                            style={{ width: `${PROGRESS[o.status]}%` }}
                          />
                        </span>
                        <span
                          className={cx(
                            "ml-auto text-[15px] font-semibold whitespace-nowrap tabular-nums sm:hidden",
                            due > 0 ? "text-warn" : "text-muted",
                          )}
                        >
                          {due > 0 ? price(due, lang, cur) : t.common.paid}
                        </span>
                      </span>
                    </span>
                    <span className="flex items-center gap-4">
                      <span
                        className={cx(
                          "hidden text-[16px] font-semibold whitespace-nowrap tabular-nums sm:block",
                          due > 0 ? "text-warn" : "text-muted",
                        )}
                      >
                        {due > 0 ? price(due, lang, cur) : t.common.paid}
                      </span>
                      <ChevronRight
                        size={20}
                        aria-hidden
                        className="text-faint transition group-hover:translate-x-0.5 group-hover:text-ink"
                      />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Solicitudes */}
        <Card>
          <CardTitle icon={Send}>{t.account.requests}</CardTitle>
          {withQuotes.length === 0 ? (
            <Empty
              icon={FileText}
              title={en ? "You have no open requests." : "No tienes solicitudes abiertas."}
              text={
                en
                  ? "When you create a new request, it shows up here."
                  : "Cuando crees una nueva solicitud, aparecerá aquí."
              }
              cta={t.account.newRequest}
              href={webHref(lang, "/#cotizar")}
            />
          ) : (
            <ul className="relative flex flex-col gap-2.5">
              {withQuotes.map(({ request: r, quote }) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-canvas/40 px-4 py-3.5"
                >
                  <span className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-0">
                    <span className="text-[15px] font-semibold">{getService(r.serviceSlug)?.title[lang]}</span>
                    <span className="text-[13px] text-muted">
                      {r.number} · {shortDate(r.createdAt, lang)}
                    </span>
                  </span>
                  <RequestBadge status={r.status} t={t} />
                  {quote && (
                    <Link
                      href={href(lang, `/cuenta/cotizaciones/${quote.id}`)}
                      className="text-[13px] font-semibold text-accent-ink hover:underline"
                    >
                      {t.account.viewQuote}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Recibos */}
        <Card>
          <CardTitle icon={FileText} tone="good">
            {t.account.receipts}
          </CardTitle>
          {myPayments.length === 0 ? (
            <Empty
              icon={FileText}
              title={en ? "No receipts yet." : "Todavía no hay recibos."}
              text={en ? "Every payment you make leaves a receipt here." : "Cada pago que hagas deja su recibo aquí."}
            />
          ) : (
            <>
              <ul className="relative flex flex-col gap-2.5">
                {myPayments.slice(0, 3).map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/40 px-4 py-3.5"
                  >
                    <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-good/15 text-good">
                      <FileText size={17} aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[15px] font-semibold">
                        {t.status.paymentKind[p.kind]} · {shortDate(p.createdAt, lang)}
                      </span>
                      <span className="truncate text-[13px] text-muted">
                        {p.status === "succeeded"
                          ? en
                            ? "Payment received"
                            : "Pago recibido correctamente"
                          : t.status.payment[p.status]}
                      </span>
                    </span>
                    {p.status === "succeeded" && (
                      <span className="hidden items-center gap-1.5 rounded-full bg-good/15 px-2.5 py-1 text-[12px] font-semibold text-good sm:inline-flex">
                        <CircleCheck size={13} aria-hidden /> {en ? "Paid" : "Cobrado"}
                      </span>
                    )}
                    <span className="w-20 text-right text-[15px] font-semibold tabular-nums">
                      {price(p.amount, lang, cur)}
                    </span>
                  </li>
                ))}
              </ul>
              {nextToPay && (
                <Link
                  href={href(lang, `/cuenta/pedidos/${nextToPay.id}`)}
                  className="relative inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-line-strong px-4 text-[14px] font-semibold transition hover:border-ink"
                >
                  {en ? "See order and receipts" : "Ver pedido y recibos"} <ChevronRight size={16} aria-hidden />
                </Link>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

function Empty({
  icon: Icon,
  title,
  text,
  cta,
  href: to,
}: {
  icon: typeof FileText;
  title: string;
  text: string;
  cta?: string;
  href?: string;
}) {
  return (
    <div className="relative flex flex-col items-center gap-2 rounded-2xl border border-dashed border-line-strong px-6 py-8 text-center">
      <Icon size={30} aria-hidden className="text-faint" />
      <p className="mt-1 text-[15px] text-soft">{title}</p>
      <p className="text-[13px] text-muted">{text}</p>
      {cta && to && (
        <a
          href={to}
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-accent/60 px-4 text-[14px] font-semibold text-accent-ink transition hover:bg-accent/10"
        >
          <Plus size={15} aria-hidden /> {cta}
        </a>
      )}
    </div>
  );
}
