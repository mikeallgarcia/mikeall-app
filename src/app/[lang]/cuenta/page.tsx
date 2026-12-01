import Link from "next/link";
import { webHref } from "@/config/urls";
import { ArrowRight, FileText, Plus } from "lucide-react";
import { getService } from "@/config/services";
import { currentClient } from "@/lib/clients/data";
import { listOrdersForClient } from "@/lib/orders/data";
import { listRequestsForClient, quoteForRequest } from "@/lib/requests/data";
import { listPayments } from "@/lib/payments/data";
import { quoteTotals } from "@/lib/requests/quote-math";
import { pageI18n } from "@/lib/i18n/server";
import { fmt, href } from "@/lib/i18n/config";
import { money, shortDate } from "@/lib/format";
import { ButtonLink, EmptyState, ExampleTag, Panel } from "@/components/ui";
import { OrderBadge, PaymentBadge, RequestBadge } from "@/components/status";

export default async function AccountHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const client = await currentClient();
  const [orders, requests, payments] = await Promise.all([
    listOrdersForClient(client.id),
    listRequestsForClient(client.id),
    listPayments(),
  ]);
  const withQuotes = await Promise.all(requests.map(async (r) => ({ request: r, quote: await quoteForRequest(r.id) })));
  const pending = withQuotes.find((x) => x.quote?.status === "sent");
  const balanceDue = orders.reduce((s, o) => s + Math.max(0, o.total - o.paid), 0);
  const myPayments = payments.filter((p) => p.clientName === client.name);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <ExampleTag>{t.common.exampleData}</ExampleTag>
          <h1 className="font-display text-[clamp(2rem,6vw,3.2rem)] leading-none font-extrabold tracking-[-0.02em]">
            {fmt(t.account.hello, { name: client.name.split(" ")[0] })}
          </h1>
        </div>
        <ButtonLink href={webHref(lang, "/#cotizar")} variant="secondary" className="lg:hidden">
          <Plus size={16} aria-hidden />
          {t.account.newRequest}
        </ButtonLink>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {pending?.quote && (
          <Link
            href={href(lang, `/cuenta/cotizaciones/${pending.quote.id}`)}
            className="group flex items-center justify-between gap-4 rounded-2xl bg-accent p-5 text-on-accent"
          >
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold opacity-80">{t.account.pendingQuote}</span>
              <span className="font-display text-[22px] font-extrabold">
                {getService(pending.request.serviceSlug)?.title[lang]} ·{" "}
                {money(quoteTotals(pending.quote.items, pending.quote.depositPercent).total, lang)}
              </span>
            </div>
            <ArrowRight size={22} aria-hidden className="transition group-hover:translate-x-1" />
          </Link>
        )}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
          <div className="flex flex-col gap-1">
            <span className="text-[13px] text-muted">{t.account.balanceDue}</span>
            <span className="font-display text-[28px] font-extrabold tabular-nums">{money(balanceDue, lang)}</span>
          </div>
        </div>
      </div>

      <Panel title={t.account.orders}>
        {orders.length === 0 && (
          <EmptyState>{lang === "en" ? "No orders yet." : "Todavía no tienes pedidos."}</EmptyState>
        )}
        <ul className="-my-2 divide-y divide-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={href(lang, `/cuenta/pedidos/${o.id}`)}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5 hover:opacity-90"
              >
                <div className="flex min-w-0 basis-full flex-col sm:flex-1 sm:basis-0">
                  <span className="text-[15px] font-semibold">{o.title}</span>
                  <span className="text-[13px] text-muted">
                    {o.number} · {getService(o.serviceSlug)?.title[lang]}
                  </span>
                </div>
                <OrderBadge status={o.status} t={t} />
                <span className="ml-auto w-24 text-right text-[14px] tabular-nums">
                  {o.total > o.paid ? (
                    <span className="text-warn">{money(o.total - o.paid, lang)}</span>
                  ) : (
                    <span className="text-muted">{t.common.paid}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t.account.requests}>
          {withQuotes.length === 0 && (
            <EmptyState>{lang === "en" ? "No open requests." : "No tienes solicitudes abiertas."}</EmptyState>
          )}
          <ul className="-my-2 divide-y divide-line">
            {withQuotes.map(({ request: r, quote }) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[15px] font-semibold">{getService(r.serviceSlug)?.title[lang]}</span>
                  <span className="text-[13px] text-muted">
                    {r.number} · {shortDate(r.createdAt, lang)}
                  </span>
                </div>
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
        </Panel>

        <Panel title={t.account.receipts}>
          {myPayments.length === 0 && (
            <EmptyState>{lang === "en" ? "No receipts yet." : "Todavía no hay recibos."}</EmptyState>
          )}
          <ul className="-my-2 divide-y divide-line">
            {myPayments.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3.5 text-[14px]">
                <FileText size={17} aria-hidden className="flex-none text-faint" />
                <span className="flex-1">
                  {t.status.paymentKind[p.kind]} · {shortDate(p.createdAt, lang)}
                </span>
                <PaymentBadge status={p.status} t={t} />
                <span className="w-20 text-right tabular-nums">{money(p.amount, lang)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
