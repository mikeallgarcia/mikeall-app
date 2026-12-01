import Link from "next/link";
import { activeServices, getService } from "@/config/services";
import { listRequests } from "@/lib/requests/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { shortDate } from "@/lib/format";
import { ExampleTag, Panel, ScreenHeader, cx } from "@/components/ui";
import { RequestBadge } from "@/components/status";

export default async function RequestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ servicio?: string }>;
}) {
  const { lang, t } = await pageI18n(params);
  const { servicio } = await searchParams;
  const services = activeServices().filter((s) => s.pricingMode === "quote");
  const all = await listRequests();
  const list = servicio ? all.filter((r) => r.serviceSlug === servicio) : all;
  const base = href(lang, "/panel/solicitudes");
  const chip = (label: string, to: string, on: boolean, count: number) => (
    <Link
      key={to}
      href={to}
      aria-current={on ? "page" : undefined}
      className={cx(
        "inline-flex min-h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] whitespace-nowrap",
        on ? "border-ink bg-ink text-canvas" : "border-line-strong text-soft hover:border-ink",
      )}
    >
      {label}
      <span className="tabular-nums opacity-60">{count}</span>
    </Link>
  );

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.requests} lead={t.panel.requestsLead}>
        <ExampleTag>{t.common.exampleData}</ExampleTag>
      </ScreenHeader>
      <nav className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        {chip(t.panel.filterAll, base, !servicio, all.length)}
        {services.map((s) =>
          chip(
            s.title[lang],
            `${base}?servicio=${s.slug}`,
            servicio === s.slug,
            all.filter((r) => r.serviceSlug === s.slug).length,
          ),
        )}
      </nav>
      <Panel>
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead>
              <tr className="text-left text-[12px] text-muted">
                <th className="pb-2 font-normal">#</th>
                <th className="pb-2 font-normal">{t.common.client}</th>
                <th className="pb-2 font-normal">{t.common.service}</th>
                <th className="pb-2 font-normal">{t.panel.source}</th>
                <th className="pb-2 font-normal">{t.common.date}</th>
                <th className="pb-2 text-right font-normal">{t.common.status}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-3 pr-3 text-muted tabular-nums">{r.number}</td>
                  <td className="py-3 pr-3">
                    <Link
                      href={href(lang, `/panel/solicitudes/${r.id}`)}
                      className="font-semibold hover:text-accent-ink hover:underline"
                    >
                      {r.name}
                    </Link>
                  </td>
                  <td className="py-3 pr-3">{getService(r.serviceSlug)?.title[lang]}</td>
                  <td className="py-3 pr-3 text-muted capitalize">{r.source}</td>
                  <td className="py-3 pr-3 text-muted">{shortDate(r.createdAt, lang)}</td>
                  <td className="py-3 text-right">
                    <RequestBadge status={r.status} t={t} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
