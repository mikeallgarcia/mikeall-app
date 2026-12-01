import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { getService } from "@/config/services";
import { listRequests, listQuotes } from "@/lib/requests/data";
import { listOrders } from "@/lib/orders/data";
import { listSessions } from "@/lib/sessions/data";
import { listPayments } from "@/lib/payments/data";
import { listClients } from "@/lib/clients/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { money, shortDate, time, nowMs } from "@/lib/format";
import { EmptyState, ExampleTag, Panel, ScreenHeader, Stat } from "@/components/ui";
import { OrderBadge, PaymentBadge, RequestBadge } from "@/components/status";

export default async function PanelToday({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const [requests, quotes, orders, sessions, payments, clients] = await Promise.all([
    listRequests(),
    listQuotes(),
    listOrders(),
    listSessions(),
    listPayments(),
    listClients(),
  ]);
  const now = nowMs();
  const todayKey = new Date(now - 4 * 3600_000).toISOString().slice(0, 10);
  const localKey = (iso: string) => new Date(Date.parse(iso) - 4 * 3600_000).toISOString().slice(0, 10);

  const fresh = requests.filter((r) => r.status === "new");
  const expiring = quotes.filter((q) => q.status === "sent" && Date.parse(q.validUntil) - now < 7 * 86400_000);
  const today = sessions.filter((s) => localKey(s.startsAt) === todayKey && s.status !== "canceled");
  const pendingDeliveries = orders.filter((o) => o.status === "in_progress" || o.status === "in_review");
  const week = payments.filter((p) => p.status === "succeeded" && now - Date.parse(p.createdAt) < 7 * 86400_000);
  const webOrders = orders.filter((o) => o.source === "web").slice(0, 5);
  const weekTotal = week.reduce((s, p) => s + p.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader
        title={t.panel.hello}
        lead={new Intl.DateTimeFormat(lang === "es" ? "es-DO" : "en-US", {
          weekday: "long",
          day: "numeric",
          month: "long",
          timeZone: "America/Santo_Domingo",
        }).format(new Date())}
      >
        <ExampleTag>{t.panel.exampleBanner}</ExampleTag>
      </ScreenHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label={t.panel.newRequests} value={String(fresh.length)} />
        <Stat label={t.panel.expiringQuotes} value={String(expiring.length)} />
        <Stat label={t.panel.sessionsToday} value={String(today.length)} />
        <Stat label={t.panel.pendingDeliveries} value={String(pendingDeliveries.length)} />
        <div className="col-span-2 lg:col-span-1">
          <Stat label={t.panel.paymentsReceived} value={money(weekTotal, lang)} />
        </div>
      </div>

      {webOrders.length > 0 && (
        <Panel
          title={lang === "en" ? "Paid on the website" : "Pagado en la web"}
          action={
            <Link
              href={href(lang, "/panel/pedidos")}
              className="text-[13px] font-semibold text-accent-ink hover:underline"
            >
              {t.common.seeAll}
            </Link>
          }
        >
          <ul className="-my-2 divide-y divide-line">
            {webOrders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="flex h-2.5 w-2.5 flex-none rounded-full bg-good" aria-hidden />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[15px] font-semibold">{o.title}</span>
                  <span className="text-[13px] text-muted">
                    {o.number} · {clients.find((c) => c.id === o.clientId)?.name} · {time(o.createdAt, lang)}
                  </span>
                </div>
                <OrderBadge status={o.status} t={t} />
                <span className="w-28 text-right text-[14px] tabular-nums">
                  <b>{money(o.paid, lang)}</b> <span className="text-faint">/ {money(o.total, lang)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel
          title={t.panel.newRequests}
          action={
            <Link
              href={href(lang, "/panel/solicitudes")}
              className="text-[13px] font-semibold text-accent-ink hover:underline"
            >
              {t.common.seeAll}
            </Link>
          }
        >
          {fresh.length === 0 ? (
            <EmptyState>{t.common.empty}</EmptyState>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {fresh.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[15px] font-semibold">{r.name}</span>
                    <span className="text-[13px] text-muted">
                      {getService(r.serviceSlug)?.title[lang]} · {r.number} · {time(r.createdAt, lang)}
                    </span>
                  </div>
                  <RequestBadge status={r.status} t={t} />
                  <Link
                    href={href(lang, `/panel/solicitudes/${r.id}`)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-full bg-accent px-3.5 text-[13px] font-semibold text-on-accent"
                  >
                    {t.panel.quoteNow}
                    <ArrowRight size={14} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={t.panel.sessionsToday}
          action={
            <Link
              href={href(lang, "/panel/agenda")}
              className="text-[13px] font-semibold text-accent-ink hover:underline"
            >
              {t.panel.nav.agenda}
            </Link>
          }
        >
          {today.length === 0 ? (
            <EmptyState>{t.panel.noSessionsToday}</EmptyState>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {today.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <CalendarDays size={18} aria-hidden className="flex-none text-accent-ink" />
                  <span className="w-24 text-[14px] font-semibold tabular-nums">{time(s.startsAt, lang)}</span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[14px]">{s.clientName}</span>
                    <span className="text-[12px] text-muted">
                      {s.hours} {t.common.hours} · {s.notes}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={t.panel.pendingDeliveries}>
          <ul className="-my-2 divide-y divide-line">
            {pendingDeliveries.map((o) => {
              const c = clients.find((x) => x.id === o.clientId);
              return (
                <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[14px] font-semibold">{o.title}</span>
                    <span className="text-[12px] text-muted">
                      {c?.name} · {t.panel.due} {o.dueAt ? shortDate(o.dueAt, lang) : "—"}
                    </span>
                  </div>
                  <OrderBadge status={o.status} t={t} />
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title={t.panel.finance.recent}>
          <ul className="-my-2 divide-y divide-line">
            {payments.slice(0, 5).map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3 text-[14px]">
                <span className="min-w-0 flex-1 truncate">
                  {p.clientName} · <span className="text-muted">{t.status.paymentKind[p.kind]}</span>
                </span>
                <span className="text-[12px] text-faint">{shortDate(p.createdAt, lang)}</span>
                <PaymentBadge status={p.status} t={t} />
                <span className="w-20 text-right font-semibold tabular-nums">{money(p.amount, lang)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
