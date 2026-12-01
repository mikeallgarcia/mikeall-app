import { liveState } from "@/lib/live/data";
import { listWorks } from "@/lib/portfolio/data";
import { pageI18n } from "@/lib/i18n/server";
import { ScreenHeader } from "@/components/ui";
import { PortfolioManager } from "@/components/portfolio-manager";

export default async function PanelPortfolio({ params }: { params: Promise<{ lang: string }> }) {
  const { t } = await pageI18n(params);
  const [works, live] = await Promise.all([listWorks(), liveState()]);
  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.portfolio} lead={t.panel.portfolioLead} />
      <PortfolioManager works={works} offline={!live.ok} />
    </div>
  );
}
