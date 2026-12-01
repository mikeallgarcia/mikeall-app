import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileAudio } from "lucide-react";
import { getService } from "@/config/services";
import { currentClient } from "@/lib/clients/data";
import { filesForOrder, getOrder, revisionsForOrder } from "@/lib/orders/data";
import { pageI18n } from "@/lib/i18n/server";
import { fmt, href } from "@/lib/i18n/config";
import { fileSize, price, shortDate } from "@/lib/format";
import { getCurrency } from "@/lib/currency-server";
import type { OrderStatus } from "@/lib/types";
import { Badge, Panel, cx } from "@/components/ui";
import { OrderBadge } from "@/components/status";
import { DeliveryBox, RevisionForm, UploadMore } from "@/components/order-client";

const STEP_INDEX: Record<OrderStatus, number> = {
  awaiting_deposit: 0,
  in_progress: 1,
  in_review: 2,
  delivered: 3,
  completed: 3,
  canceled: 0,
};

export default async function OrderPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params;
  const { lang, t } = await pageI18n(params);
  const cur = await getCurrency();
  const [order, client] = await Promise.all([getOrder(id), currentClient()]);
  // Un cliente solo ve sus pedidos. Fase 1: además lo garantiza RLS en la base.
  if (!order || order.clientId !== client.id) notFound();
  const [files, revisions] = await Promise.all([filesForOrder(order.id), revisionsForOrder(order.id)]);
  const service = getService(order.serviceSlug);
  const balance = order.total - order.paid;
  const delivery = files.filter((f) => f.role === "delivery").sort((a, b) => b.version - a.version)[0];
  const previews = files.filter((f) => f.role === "preview").sort((a, b) => b.version - a.version);
  const mine = files.filter((f) => f.uploadedBy === "client");
  const steps = [t.account.steps.deposit, t.account.steps.work, t.account.steps.review, t.account.steps.delivery];
  const current = STEP_INDEX[order.status];
  const revisionsLeft = Math.max(0, (service?.revisionsIncluded ?? 0) - revisions.length);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={href(lang, "/cuenta")}
        className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden />
        {t.account.nav.projects}
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-muted">
            {fmt(t.account.orderTitle, { number: order.number })} · {service?.title[lang]}
          </span>
          <h1 className="font-display text-[clamp(1.8rem,5vw,2.8rem)] leading-none font-extrabold">{order.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <OrderBadge status={order.status} t={t} />
        </div>
      </div>

      {order.summary && (
        <Panel title={lang === "en" ? "What you ordered" : "Lo que pediste"}>
          <dl className="-my-2 divide-y divide-line text-[14px]">
            {order.summary.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold first-letter:uppercase">{v}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}

      <Panel title={t.account.progress}>
        <ol className="grid grid-cols-4 gap-2">
          {steps.map((label, i) => (
            <li key={label} className="flex flex-col gap-2">
              <span className={cx("h-1.5 rounded-full", i <= current ? "bg-accent" : "bg-surface-2")} aria-hidden />
              <span className={cx("text-[12px] sm:text-[13px]", i <= current ? "text-ink" : "text-faint")}>
                {label}
                {i === current && <span className="sr-only"> (actual)</span>}
              </span>
            </li>
          ))}
        </ol>
        <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4 text-[14px]">
          <div>
            <dt className="text-muted">{t.common.total}</dt>
            <dd className="font-semibold tabular-nums">{price(order.total, lang, cur)}</dd>
          </div>
          <div>
            <dt className="text-muted">{t.common.paid}</dt>
            <dd className="font-semibold tabular-nums">{price(order.paid, lang, cur)}</dd>
          </div>
          <div>
            <dt className="text-muted">{t.common.balance}</dt>
            <dd className={cx("font-semibold tabular-nums", balance > 0 && "text-warn")}>
              {price(balance, lang, cur)}
            </dd>
          </div>
        </dl>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel title={t.account.files}>
          {previews.map((f) => (
            <div key={f.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
              <div className="flex items-center gap-2 text-[14px]">
                <span className="min-w-0 flex-1 truncate font-medium">{f.filename}</span>
                <Badge tone="accent" icon={false}>
                  {t.status.fileRole.preview} v{f.version}
                </Badge>
              </div>
              <audio
                controls
                preload="none"
                src="/audio/vista-previa-ejemplo.mp3"
                className="w-full"
                aria-label={`${t.account.preview}: ${f.filename}`}
              />
            </div>
          ))}
          {delivery && <DeliveryBox file={delivery} balance={balance} />}
          {mine.length > 0 && (
            <ul className="flex flex-col divide-y divide-line">
              {mine.map((f) => (
                <li key={f.id} className="flex items-center gap-3 py-3 text-[14px]">
                  <FileAudio size={17} aria-hidden className="flex-none text-faint" />
                  <span className="min-w-0 flex-1 truncate">{f.filename}</span>
                  <span className="text-[12px] text-muted">{t.status.fileRole[f.role]}</span>
                  <span className="w-16 text-right text-[12px] text-faint tabular-nums">{fileSize(f.sizeBytes)}</span>
                </li>
              ))}
            </ul>
          )}
          <UploadMore />
        </Panel>

        <Panel title={t.account.revisions}>
          {revisions.map((r) => (
            <div key={r.id} className="flex flex-col gap-1 border-b border-line pb-3 text-[14px]">
              <span className="text-[12px] text-muted">
                #{r.number} · {shortDate(r.createdAt, lang)}
              </span>
              <span>{r.clientNotes}</span>
            </div>
          ))}
          <RevisionForm left={revisionsLeft} />
        </Panel>
      </div>
    </div>
  );
}
