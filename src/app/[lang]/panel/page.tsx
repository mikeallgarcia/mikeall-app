import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Ban,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Clock,
  CreditCard,
  Disc3,
  FileText,
  Megaphone,
  Mic2,
  Music2,
  Package,
  PhoneCall,
  Sparkles,
  Users,
} from "lucide-react";
import { getService } from "@/config/services";
import { listRequests, listQuotes } from "@/lib/requests/data";
import { listOrders } from "@/lib/orders/data";
import { listSessions } from "@/lib/sessions/data";
import { listPayments } from "@/lib/payments/data";
import { listClients } from "@/lib/clients/data";
import { liveState, type BookingKind } from "@/lib/live/data";
import { pageI18n } from "@/lib/i18n/server";
import { href, type Locale } from "@/lib/i18n/config";
import { money, shortDate, time, nowMs } from "@/lib/format";
import { cx } from "@/components/ui";
import type { OrderStatus } from "@/lib/types";
import { TransferReview, type PendingTransfer } from "@/components/transfer-review";

/* ───── Piezas del panel ───── */

const SERVICE_ICON: Record<string, { Icon: typeof Mic2; tone: string }> = {
  "cancion-a-la-medida": { Icon: Sparkles, tone: "bg-violet-400/15 text-violet-300" },
  jingles: { Icon: Megaphone, tone: "bg-accent/15 text-accent-ink" },
  "en-vivo": { Icon: Mic2, tone: "bg-amber-400/15 text-amber-300" },
  "mezcla-y-masterizacion": { Icon: AudioLines, tone: "bg-sky-400/15 text-sky-300" },
  "sesiones-de-grabacion": { Icon: Disc3, tone: "bg-emerald-400/15 text-emerald-300" },
};
const svc = (slug: string) => SERVICE_ICON[slug] ?? { Icon: Music2, tone: "bg-accent/15 text-accent-ink" };

const STATUS_PILL: Record<OrderStatus, string> = {
  awaiting_deposit: "border-warn/40 text-warn",
  in_progress: "border-accent/40 text-accent-ink",
  in_review: "border-warn/40 text-warn",
  delivered: "border-good/40 text-good",
  completed: "border-good/40 text-good",
  canceled: "border-bad/40 text-bad",
};
const STATUS_DOT: Record<OrderStatus, string> = {
  awaiting_deposit: "bg-warn",
  in_progress: "bg-accent",
  in_review: "bg-warn",
  delivered: "bg-good",
  completed: "bg-good",
  canceled: "bg-bad",
};

const KIND: Record<Exclude<BookingKind, "block">, { Icon: typeof Mic2; tone: string; es: string; en: string }> = {
  session: { Icon: Disc3, tone: "bg-accent/15 text-accent-ink", es: "Sesión", en: "Session" },
  meeting: { Icon: PhoneCall, tone: "bg-sky-400/15 text-sky-300", es: "Llamada", en: "Call" },
  live: { Icon: Mic2, tone: "bg-amber-400/15 text-amber-300", es: "Show", en: "Show" },
};

const WAVE = [5, 9, 7, 14, 20, 11, 24, 17, 30, 19, 13, 22, 15, 9, 17, 8, 12, 6];

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={cx(
        "relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-3xl border border-line bg-linear-to-b from-surface to-canvas p-5 sm:p-6",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-accent/8 blur-3xl"
      />
      {children}
    </section>
  );
}

function CardHead({ title, link, label }: { title: string; link?: string; label?: string }) {
  return (
    <div className="relative flex items-center justify-between gap-3">
      <h2 className="font-display text-[20px] font-bold tracking-[-0.01em]">{title}</h2>
      {link && label && (
        <Link href={link} className="text-[14px] font-semibold text-accent-ink hover:underline">
          {label}
        </Link>
      )}
    </div>
  );
}

function FootLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      className="relative inline-flex items-center justify-center gap-1.5 self-center pt-1 text-[14px] font-semibold text-accent-ink hover:underline"
    >
      {children} <ArrowRight size={15} aria-hidden />
    </Link>
  );
}

function IconTile({ Icon, tone, size = "h-11 w-11" }: { Icon: typeof Mic2; tone: string; size?: string }) {
  return (
    <span className={cx("flex flex-none items-center justify-center rounded-xl", size, tone)}>
      <Icon size={19} aria-hidden />
    </span>
  );
}

function StatCard({
  wide,
  Icon,
  tone,
  link,
  label,
  value,
  cta,
}: {
  wide?: boolean;
  Icon: typeof Mic2;
  tone: { tile: string; text: string };
  link: string;
  label: string;
  value: string;
  cta: string;
}) {
  return (
    <Link
      href={link}
      className={cx(
        "group relative flex min-w-0 flex-col gap-3 overflow-hidden rounded-3xl border border-line bg-linear-to-b from-surface to-canvas p-4 transition hover:border-line-strong xl:p-5",
        wide && "col-span-2 md:col-span-2 lg:col-span-1",
      )}
    >
      <IconTile Icon={Icon} tone={tone.tile} />
      <span className="flex min-w-0 flex-col gap-1">
        <span className="min-h-[2.1rem] text-[13px] leading-tight text-soft">{label}</span>
        <span className="font-display text-[28px] leading-none font-extrabold whitespace-nowrap tabular-nums lg:text-[24px] xl:text-[30px]">
          {value}
        </span>
      </span>
      <span
        className={cx(
          "mt-auto inline-flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap lg:text-[12px] xl:text-[13px]",
          tone.text,
        )}
      >
        {cta} <ArrowRight size={14} aria-hidden className="transition group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

function greeting(lang: Locale, hour: number) {
  if (lang === "en")
    return hour < 12 ? "Good morning, Mikeall" : hour < 19 ? "Good afternoon, Mikeall" : "Good evening, Mikeall";
  return hour < 12 ? "Buenos días, Mikeall" : hour < 19 ? "Buenas tardes, Mikeall" : "Buenas noches, Mikeall";
}

/* ───── Pantalla ───── */

export default async function PanelToday({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const en = lang === "en";
  const [requests, quotes, orders, sessions, payments, clients, live] = await Promise.all([
    listRequests(),
    listQuotes(),
    listOrders(),
    listSessions(),
    listPayments(),
    listClients(),
    liveState(),
  ]);
  const now = nowMs();
  const local = new Date(now - 4 * 3600_000);
  const todayKey = local.toISOString().slice(0, 10);
  const localKey = (iso: string) => new Date(Date.parse(iso) - 4 * 3600_000).toISOString().slice(0, 10);
  const clientName = (id: string | null) => clients.find((c) => c.id === id)?.name ?? "";

  const fresh = requests.filter((r) => r.status === "new");
  const expiring = quotes.filter((q) => q.status === "sent" && Date.parse(q.validUntil) - now < 7 * 86400_000);
  const pendingDeliveries = orders.filter((o) => o.status === "in_progress" || o.status === "in_review");
  const week = payments.filter((p) => p.status === "succeeded" && now - Date.parse(p.createdAt) < 7 * 86400_000);
  const weekTotal = week.reduce((s, p) => s + p.amount, 0);
  const webOrders = orders.filter((o) => o.source === "web").slice(0, 3);
  // Transferencias con comprobante que Mikeall tiene que confirmar.
  const transfers: PendingTransfer[] = live.payments
    .filter((p) => p.status === "pending" && p.method === "transfer" && p.receipt)
    .map((p) => {
      const order = live.orders.find((o) => o.id === p.orderId);
      return {
        id: p.id,
        clientName: p.clientName,
        orderNumber: order?.number ?? "",
        orderTitle: order?.title ?? "",
        kindLabel: t.status.paymentKind[p.kind],
        amount: money(p.amount, lang),
        date: shortDate(p.createdAt, lang),
        receipt: p.receipt ?? "",
      };
    });

  // Lo de hoy sale de la misma agenda que Mikeall mueve en "Agenda" (sesiones, llamadas y shows).
  type TodayItem = {
    id: string;
    kind: Exclude<BookingKind, "block">;
    who: string;
    startsAt: string;
    minutes: number;
    notes: string;
  };
  const today: TodayItem[] = live.ok
    ? live.bookings
        .filter((b) => b.kind !== "block" && b.status !== "canceled" && localKey(b.startsAt) === todayKey)
        .map((b) => ({
          id: b.id,
          kind: b.kind as TodayItem["kind"],
          who: b.clientName,
          startsAt: b.startsAt,
          minutes: b.minutes,
          notes: b.notes,
        }))
    : sessions
        .filter((s) => localKey(s.startsAt) === todayKey && s.status !== "canceled")
        .map((s) => ({
          id: s.id,
          kind: "session",
          who: s.clientName,
          startsAt: s.startsAt,
          minutes: s.hours * 60,
          notes: s.notes,
        }));
  today.sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const statTone = {
    pink: { tile: "bg-accent/15 text-accent-ink", text: "text-accent-ink" },
    violet: { tile: "bg-violet-400/15 text-violet-300", text: "text-violet-300" },
    sky: { tile: "bg-sky-400/15 text-sky-300", text: "text-sky-300" },
    amber: { tile: "bg-amber-400/15 text-amber-300", text: "text-amber-300" },
    green: { tile: "bg-emerald-400/15 text-emerald-300", text: "text-emerald-300" },
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[clamp(2rem,4.5vw,3.1rem)] leading-none font-extrabold tracking-[-0.03em]">
          {greeting(lang, local.getUTCHours())}
        </h1>
        <p className="text-[16px] text-muted first-letter:uppercase">
          {new Intl.DateTimeFormat(en ? "en-US" : "es-DO", {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "America/Santo_Domingo",
          }).format(new Date(now))}
        </p>
      </div>

      <TransferReview items={transfers} />

      {/* Cifras del día */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <StatCard
          Icon={FileText}
          tone={statTone.pink}
          link={href(lang, "/panel/solicitudes")}
          label={t.panel.newRequests}
          value={String(fresh.length)}
          cta={en ? "See requests" : "Ver solicitudes"}
        />
        <StatCard
          Icon={Clock}
          tone={statTone.violet}
          link={href(lang, "/panel/solicitudes")}
          label={t.panel.expiringQuotes}
          value={String(expiring.length)}
          cta={en ? "See quotes" : "Ver cotizaciones"}
        />
        <StatCard
          Icon={Users}
          tone={statTone.sky}
          link={href(lang, "/panel/agenda")}
          label={en ? "Today's schedule" : "Agenda de hoy"}
          value={String(today.length)}
          cta={en ? "See schedule" : "Ver agenda"}
        />
        <StatCard
          Icon={Package}
          tone={statTone.amber}
          link={href(lang, "/panel/pedidos")}
          label={t.panel.pendingDeliveries}
          value={String(pendingDeliveries.length)}
          cta={en ? "See deliveries" : "Ver entregas"}
        />
        <StatCard
          wide
          Icon={CreditCard}
          tone={statTone.green}
          link={href(lang, "/panel/finanzas")}
          label={t.panel.paymentsReceived}
          value={money(weekTotal, lang)}
          cta={en ? "See finance" : "Ver finanzas"}
        />
      </div>

      {/* Pagado en la web */}
      {webOrders.length > 0 && (
        <Card>
          <CardHead
            title={en ? "Paid on the website" : "Pagado en la web"}
            link={href(lang, "/panel/pedidos")}
            label={t.common.seeAll}
          />
          <ul className="relative flex flex-col gap-3">
            {webOrders.map((o) => {
              const pct = o.total ? Math.round((o.paid / o.total) * 100) : 0;
              const { Icon } = svc(o.serviceSlug);
              return (
                <li
                  key={o.id}
                  className="grid grid-cols-[auto_1fr] items-center gap-4 sm:grid-cols-[auto_1fr_auto] sm:gap-6"
                >
                  <span className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-line bg-linear-to-br from-accent/20 via-canvas to-canvas sm:h-24 sm:w-28">
                    <span aria-hidden className="hidden h-8 items-center gap-[3px] sm:flex">
                      {WAVE.map((h, i) => (
                        <span key={i} className="w-[2px] rounded-full bg-accent-ink/85" style={{ height: `${h}px` }} />
                      ))}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-accent-ink sm:absolute sm:right-1.5 sm:bottom-1.5 sm:h-7 sm:w-7">
                      <Icon size={14} aria-hidden />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="font-display text-[19px] leading-snug font-bold">{o.title}</span>
                    <span className="text-[14px] text-muted">
                      {o.number} · {clientName(o.clientId)} · {time(o.createdAt, lang)}
                    </span>
                    <span
                      className={cx(
                        "mt-0.5 inline-flex items-center gap-2 self-start rounded-full border px-3 py-1 text-[13px] font-semibold",
                        STATUS_PILL[o.status],
                      )}
                    >
                      <span aria-hidden className={cx("h-2 w-2 rounded-full", STATUS_DOT[o.status])} />
                      {t.status.order[o.status]}
                    </span>
                  </span>
                  <span className="col-span-2 flex flex-col gap-2 sm:col-span-1 sm:w-80 sm:items-end">
                    <span className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0">
                      <span className="font-display text-[22px] font-extrabold tabular-nums">
                        {money(o.paid, lang)}
                      </span>
                      <span className="text-[13px] text-muted">
                        {en ? "of" : "de"} {money(o.total, lang)}
                      </span>
                    </span>
                    <span className="flex w-full items-center gap-3">
                      <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className="block h-full rounded-full bg-linear-to-r from-accent to-accent-bright"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                      <span className="text-[13px] font-semibold tabular-nums">{pct}%</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Solicitudes nuevas */}
        <Card>
          <CardHead title={t.panel.newRequests} link={href(lang, "/panel/solicitudes")} label={t.common.seeAll} />
          {fresh.length === 0 ? (
            <Empty Icon={FileText} title={en ? "No new requests." : "No hay solicitudes nuevas."} />
          ) : (
            <ul className="relative flex flex-col divide-y divide-line">
              {fresh.slice(0, 4).map((r) => {
                const s = svc(r.serviceSlug);
                return (
                  <li key={r.id} className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0">
                    <IconTile Icon={s.Icon} tone={s.tone} />
                    <span className="flex min-w-0 flex-1 basis-48 flex-col">
                      <span className="text-[16px] font-semibold">{r.name}</span>
                      <span className="text-[13px] text-muted">
                        {getService(r.serviceSlug)?.title[lang]} · {r.number} · {time(r.createdAt, lang)}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-0.5 text-[12px] text-accent-ink">
                      <span aria-hidden className="h-2 w-2 rounded-full border border-current" />
                      {t.status.request.new}
                    </span>
                    <Link
                      href={href(lang, `/panel/solicitudes/${r.id}`)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-accent px-4 text-[14px] font-bold text-on-accent transition hover:brightness-110"
                    >
                      {t.panel.quoteNow} <ArrowRight size={15} aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <FootLink to={href(lang, "/panel/solicitudes")}>
            {en ? "See all requests" : "Ver todas las solicitudes"}
          </FootLink>
        </Card>

        {/* Agenda de hoy */}
        <Card>
          <CardHead
            title={en ? "Today's schedule" : "Agenda de hoy"}
            link={href(lang, "/panel/agenda")}
            label={t.panel.nav.agenda}
          />
          {today.length === 0 ? (
            <Empty
              Icon={CalendarDays}
              title={t.panel.noSessionsToday}
              text={
                en ? "When you have one scheduled, it shows up here." : "Cuando tengas una programada, aparecerá aquí."
              }
              cta={en ? "Go to the schedule" : "Ir a la agenda"}
              to={href(lang, "/panel/agenda")}
            />
          ) : (
            <ul className="relative flex flex-col gap-2.5">
              {today.map((b) => {
                const k = KIND[b.kind];
                const past = Date.parse(b.startsAt) + b.minutes * 60_000 < now;
                return (
                  <li
                    key={b.id}
                    className={cx(
                      "flex items-center gap-3 rounded-2xl border border-line bg-canvas/40 px-4 py-3",
                      past && "opacity-55",
                    )}
                  >
                    <IconTile Icon={k.Icon} tone={k.tone} size="h-10 w-10" />
                    <span className="w-24 flex-none font-display text-[16px] font-bold whitespace-nowrap tabular-nums">
                      {time(b.startsAt, lang)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[15px] font-semibold">{b.who}</span>
                      <span className="truncate text-[13px] text-muted">
                        {k[lang]} · {b.minutes >= 60 ? `${b.minutes / 60} h` : `${b.minutes} min`}
                        {b.notes ? ` · ${b.notes}` : ""}
                      </span>
                    </span>
                    {past && <CircleCheck size={17} aria-label={en ? "Done" : "Hecha"} className="text-good" />}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Entregas pendientes */}
        <Card>
          <CardHead title={t.panel.pendingDeliveries} />
          {pendingDeliveries.length === 0 ? (
            <Empty Icon={Package} title={en ? "Nothing to deliver." : "No hay entregas pendientes."} />
          ) : (
            <ul className="relative flex flex-col gap-2.5">
              {pendingDeliveries.slice(0, 4).map((o) => (
                <li key={o.id}>
                  <Link
                    href={href(lang, "/panel/pedidos")}
                    className="group flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-canvas/40 px-4 py-3 transition hover:border-line-strong"
                  >
                    <IconTile Icon={Package} tone="bg-amber-400/15 text-amber-300" size="h-10 w-10" />
                    <span className="flex min-w-0 flex-1 basis-48 flex-col">
                      <span className="text-[15px] font-semibold">{o.title}</span>
                      <span className="text-[13px] text-muted">
                        {clientName(o.clientId)} · {t.panel.due} {o.dueAt ? shortDate(o.dueAt, lang) : "—"}
                      </span>
                    </span>
                    <span
                      className={cx(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold",
                        STATUS_PILL[o.status],
                      )}
                    >
                      <span aria-hidden className={cx("h-2 w-2 rounded-full", STATUS_DOT[o.status])} />
                      {t.status.order[o.status]}
                    </span>
                    <ChevronRight size={18} aria-hidden className="text-faint transition group-hover:text-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <FootLink to={href(lang, "/panel/pedidos")}>{en ? "See all deliveries" : "Ver todas las entregas"}</FootLink>
        </Card>

        {/* Pagos recientes */}
        <Card>
          <CardHead title={t.panel.finance.recent} link={href(lang, "/panel/finanzas")} label={t.common.seeAll} />
          {payments.length === 0 ? (
            <Empty Icon={CreditCard} title={en ? "No payments yet." : "Todavía no hay pagos."} />
          ) : (
            <ul className="relative flex flex-col gap-2.5">
              {payments.slice(0, 4).map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/40 px-4 py-3"
                >
                  <IconTile
                    Icon={p.status === "refunded" ? Ban : CreditCard}
                    tone={p.status === "refunded" ? "bg-bad/15 text-bad" : "bg-emerald-400/15 text-emerald-300"}
                    size="h-10 w-10"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-semibold">
                      {p.clientName} <span className="font-normal text-muted">· {t.status.paymentKind[p.kind]}</span>
                    </span>
                    <span className="text-[13px] text-muted">{shortDate(p.createdAt, lang)}</span>
                  </span>
                  {p.status === "succeeded" ? (
                    <span className="hidden items-center gap-1.5 rounded-full bg-good/15 px-2.5 py-1 text-[12px] font-semibold text-good sm:inline-flex">
                      <CircleCheck size={13} aria-hidden /> {en ? "Paid" : "Cobrado"}
                    </span>
                  ) : (
                    <span className="hidden rounded-full bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-soft sm:inline-flex">
                      {t.status.payment[p.status]}
                    </span>
                  )}
                  <span className="w-20 text-right text-[16px] font-bold tabular-nums">{money(p.amount, lang)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Empty({
  Icon,
  title,
  text,
  cta,
  to,
}: {
  Icon: typeof Mic2;
  title: string;
  text?: string;
  cta?: string;
  to?: string;
}) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong px-6 py-8 text-center">
      <Icon size={32} aria-hidden className="text-faint" />
      <p className="mt-1 text-[16px] text-soft">{title}</p>
      {text && <p className="text-[13px] text-muted">{text}</p>}
      {cta && to && (
        <Link
          href={to}
          className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-accent/60 px-6 text-[14px] font-semibold text-accent-ink transition hover:bg-accent/10"
        >
          {cta}
        </Link>
      )}
    </div>
  );
}
