import { activeServices } from "@/config/services";
import { pageI18n } from "@/lib/i18n/server";
import { money } from "@/lib/format";
import { ExampleTag, Panel, ScreenHeader } from "@/components/ui";

export default async function PanelServices({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const services = activeServices();
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.services} lead={t.panel.servicesLead}>
        <ExampleTag>{t.common.priceExample}</ExampleTag>
      </ScreenHeader>
      <Panel>
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[720px] text-[14px]">
            <thead>
              <tr className="text-left text-[12px] text-muted">
                <th className="pb-2 font-normal">{t.common.service}</th>
                <th className="pb-2 font-normal">Modo</th>
                <th className="pb-2 text-right font-normal">{t.common.from}</th>
                <th className="pb-2 text-right font-normal">{t.common.deposit}</th>
                <th className="pb-2 text-right font-normal">{t.account.revisions}</th>
                <th className="pb-2 text-right font-normal">Días</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.slug} className="border-t border-line">
                  <td className="py-3 pr-3">
                    <span className="font-semibold">{s.title[lang]}</span>
                    {s.options && (
                      <span className="block text-[12px] text-muted">
                        {s.options.map((o) => `${o.label[lang]} ${money(o.price, lang)}`).join(" · ")}
                      </span>
                    )}
                    <span className="block text-[12px] text-faint">
                      {s.fields.length} {lang === "es" ? "campos en el formulario" : "form fields"}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-muted">{t.panel.pricing[s.pricingMode]}</td>
                  <td className="py-3 pr-3 text-right tabular-nums">
                    {s.basePrice !== null ? `${money(s.basePrice, lang)} ${s.unit[lang]}` : "—"}
                  </td>
                  <td className="py-3 pr-3 text-right tabular-nums">{s.depositPercent}%</td>
                  <td className="py-3 pr-3 text-right tabular-nums">{s.revisionsIncluded ?? "—"}</td>
                  <td className="py-3 text-right tabular-nums">{s.turnaroundDays ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
