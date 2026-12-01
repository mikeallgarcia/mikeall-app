import Link from "next/link";
import { FileAudio, Lock } from "lucide-react";
import { currentClient } from "@/lib/clients/data";
import { filesForClient, listOrdersForClient } from "@/lib/orders/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { fileSize, shortDate } from "@/lib/format";
import { files as policy } from "@/config/site";
import { EmptyState, ExampleTag, Panel } from "@/components/ui";

export default async function FilesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const client = await currentClient();
  const [files, orders] = await Promise.all([filesForClient(client.id), listOrdersForClient(client.id)]);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[clamp(2rem,6vw,3rem)] leading-none font-extrabold">{t.account.nav.files}</h1>
        <ExampleTag>{t.common.exampleFiles}</ExampleTag>
      </div>
      <p className="flex items-center gap-2 text-[13px] text-muted">
        <Lock size={14} aria-hidden />
        {t.legal.privacyBody[1]} · {policy.retentionDays} d
      </p>
      {orders.map((o) => {
        const list = files.filter((f) => f.orderId === o.id);
        return (
          <Panel
            key={o.id}
            title={o.title}
            action={
              <Link
                href={href(lang, `/cuenta/pedidos/${o.id}`)}
                className="text-[13px] font-semibold text-accent-ink hover:underline"
              >
                {t.account.viewOrder}
              </Link>
            }
          >
            {list.length === 0 ? (
              <EmptyState>{t.account.noFiles}</EmptyState>
            ) : (
              <ul className="-my-2 divide-y divide-line">
                {list.map((f) => (
                  <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-[14px]">
                    <FileAudio size={17} aria-hidden className="flex-none text-faint" />
                    <span className="min-w-0 flex-1 truncate">{f.filename}</span>
                    <span className="text-[12px] text-muted">
                      {t.status.fileRole[f.role]} · v{f.version}
                    </span>
                    <span className="w-16 text-right text-[12px] text-faint tabular-nums">{fileSize(f.sizeBytes)}</span>
                    <span className="w-16 text-right text-[12px] text-faint">{shortDate(f.createdAt, lang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
