import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getService } from "@/config/services";
import { getQuote, getRequest } from "@/lib/requests/data";
import { quoteTotals } from "@/lib/requests/quote-math";
import { pageI18n } from "@/lib/i18n/server";
import { fmt, href } from "@/lib/i18n/config";
import { price, shortDate } from "@/lib/format";
import { getCurrency } from "@/lib/currency-server";
import { Panel } from "@/components/ui";
import { QuoteBadge } from "@/components/status";
import { QuoteActions } from "@/components/quote-actions";

export default async function QuotePage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params;
  const { lang, t } = await pageI18n(params);
  const cur = await getCurrency();
  const quote = await getQuote(id);
  if (!quote) notFound();
  const request = await getRequest(quote.requestId);
  if (!request) notFound();
  const service = getService(request.serviceSlug);
  const totals = quoteTotals(quote.items, quote.depositPercent);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        href={href(lang, "/cuenta")}
        className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden />
        {t.account.nav.projects}
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-muted">{service?.title[lang]}</span>
          <h1 className="font-display text-[34px] leading-none font-extrabold">
            {fmt(t.account.quoteTitle, { number: request.number })}
          </h1>
          <span className="text-[13px] text-faint">
            {fmt(t.account.validUntil, { date: shortDate(quote.validUntil, lang) })}
          </span>
        </div>
        <QuoteBadge status={quote.status} t={t} />
      </div>

      <Panel>
        <table className="w-full text-[14px]">
          <thead>
            <tr className="text-left text-[12px] text-muted">
              <th className="pb-2 font-normal">{t.panel.description}</th>
              <th className="pb-2 text-right font-normal">{t.panel.qty}</th>
              <th className="pb-2 text-right font-normal">{t.common.total}</th>
            </tr>
          </thead>
          <tbody>
            {quote.items.map((item, i) => (
              <tr key={i} className="border-t border-line">
                <td className="py-3 pr-3">{item.description}</td>
                <td className="py-3 text-right tabular-nums">{item.quantity}</td>
                <td className="py-3 text-right tabular-nums">{price(item.quantity * item.unitPrice, lang, cur)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-[15px]">
            <tr className="border-t border-line-strong">
              <th scope="row" colSpan={2} className="pt-3 text-left font-semibold">
                {t.common.total}
              </th>
              <td className="pt-3 text-right font-display text-[22px] font-extrabold tabular-nums">
                {price(totals.total, lang, cur)}
              </td>
            </tr>
            <tr>
              <th scope="row" colSpan={2} className="pt-1 text-left font-normal text-muted">
                {t.common.deposit} ({quote.depositPercent}%)
              </th>
              <td className="pt-1 text-right tabular-nums">{price(totals.deposit, lang, cur)}</td>
            </tr>
            <tr>
              <th scope="row" colSpan={2} className="pt-1 text-left font-normal text-muted">
                {t.common.balance}
              </th>
              <td className="pt-1 text-right tabular-nums">{price(totals.balance, lang, cur)}</td>
            </tr>
          </tfoot>
        </table>
      </Panel>

      <Panel title={t.account.terms}>
        <p className="text-[14px] leading-relaxed text-soft">{quote.terms[lang]}</p>
      </Panel>

      <QuoteActions quoteId={quote.id} deposit={totals.deposit} disabled={quote.status !== "sent"} />
      <p className="text-[12px] text-faint">{t.common.demoNotice}</p>
    </div>
  );
}
