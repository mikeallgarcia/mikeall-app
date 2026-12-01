import { getService } from "@/config/services";
import { listOrders } from "@/lib/orders/data";
import { listPayments } from "@/lib/payments/data";
import { pageI18n } from "@/lib/i18n/server";
import { money, shortDate, nowMs } from "@/lib/format";
import { ExampleTag, Panel, ScreenHeader, Stat } from "@/components/ui";
import { PaymentBadge } from "@/components/status";

export default async function FinancePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const [payments, orders] = await Promise.all([listPayments(), listOrders()]);
  const ok = payments.filter((p) => p.status === "succeeded");
  const month = ok.filter((p) => nowMs() - Date.parse(p.createdAt) < 30 * 86400_000);
  const collected = month.reduce((s, p) => s + p.amount, 0);
  const deposits = month.filter((p) => p.kind === "deposit").reduce((s, p) => s + p.amount, 0);
  const pending = orders.reduce((s, o) => s + Math.max(0, o.total - o.paid), 0);

  const byService = new Map<string, { paid: number; pending: number }>();
  for (const o of orders) {
    const row = byService.get(o.serviceSlug) ?? { paid: 0, pending: 0 };
    row.paid += o.paid;
    row.pending += Math.max(0, o.total - o.paid);
    byService.set(o.serviceSlug, row);
  }
  const rows = [...byService.entries()].sort((a, b) => b[1].paid - a[1].paid);
  const max = Math.max(...rows.map(([, r]) => r.paid + r.pending), 1);

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.finance} lead={t.panel.finance.lead}>
        <ExampleTag>{t.panel.exampleBanner}</ExampleTag>
      </ScreenHeader>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t.panel.finance.collected} value={money(collected, lang)} />
        <Stat label={t.panel.finance.deposits} value={money(deposits, lang)} />
        <Stat label={t.panel.finance.pending} value={money(pending, lang)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={t.panel.finance.byService}>
          <ul className="flex flex-col gap-4">
            {rows.map(([slug, r]) => (
              <li key={slug} className="flex flex-col gap-1.5">
                <div className="flex justify-between gap-3 text-[14px]">
                  <span>{getService(slug)?.title[lang]}</span>
                  <span className="tabular-nums">
                    {money(r.paid, lang)}
                    {r.pending > 0 && <span className="text-warn"> + {money(r.pending, lang)}</span>}
                  </span>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                  <div className="bg-accent" style={{ width: `${(r.paid / max) * 100}%` }} />
                  <div className="bg-warn/70" style={{ width: `${(r.pending / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="flex gap-4 text-[12px] text-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden /> {t.common.paid}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-warn/70" aria-hidden /> {t.common.balance}
            </span>
          </p>
        </Panel>

        <Panel title={t.panel.finance.recent}>
          <ul className="-my-2 divide-y divide-line">
            {payments.map((p) => (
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
