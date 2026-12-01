import { Upload } from "lucide-react";
import { getService } from "@/config/services";
import { listOrders, filesForOrder } from "@/lib/orders/data";
import { listClients } from "@/lib/clients/data";
import { pageI18n } from "@/lib/i18n/server";
import { money, shortDate } from "@/lib/format";
import { ExampleTag, Panel, ScreenHeader, cx } from "@/components/ui";
import { OrderBadge } from "@/components/status";
import { UploadMore } from "@/components/order-client";

export default async function OrdersPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const [orders, clients] = await Promise.all([listOrders(), listClients()]);
  const withFiles = await Promise.all(orders.map(async (o) => ({ order: o, files: await filesForOrder(o.id) })));

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.orders} lead={t.panel.ordersLead}>
        <ExampleTag>{t.common.exampleData}</ExampleTag>
      </ScreenHeader>
      <div className="grid gap-4 xl:grid-cols-2">
        {withFiles.map(({ order: o, files }) => {
          const client = clients.find((c) => c.id === o.clientId);
          const balance = o.total - o.paid;
          return (
            <Panel key={o.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[12px] text-muted">
                    {o.number} · {getService(o.serviceSlug)?.title[lang]}
                  </span>
                  <span className="text-[16px] font-semibold">{o.title}</span>
                  <span className="text-[13px] text-muted">
                    {client?.name} · {t.panel.due} {o.dueAt ? shortDate(o.dueAt, lang) : "—"}
                  </span>
                </div>
                <OrderBadge status={o.status} t={t} />
              </div>
              <dl className="grid grid-cols-3 gap-3 text-[13px]">
                <div>
                  <dt className="text-muted">{t.common.total}</dt>
                  <dd className="tabular-nums">{money(o.total, lang)}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t.common.paid}</dt>
                  <dd className="tabular-nums">{money(o.paid, lang)}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t.common.balance}</dt>
                  <dd className={cx("tabular-nums", balance > 0 && "text-warn")}>{money(balance, lang)}</dd>
                </div>
              </dl>
              {files.length > 0 && (
                <ul className="flex flex-col divide-y divide-line border-t border-line text-[13px]">
                  {files.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 py-2">
                      <span className="min-w-0 flex-1 truncate">{f.filename}</span>
                      <span className="text-muted">
                        {t.status.fileRole[f.role]} v{f.version}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {(o.status === "in_progress" || o.status === "in_review") && (
                <div className="flex items-center gap-2 text-[13px] text-muted">
                  <Upload size={14} aria-hidden className="sr-only" />
                  <UploadMore />
                </div>
              )}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}
