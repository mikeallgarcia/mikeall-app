import { schedule } from "@/config/schedule";
import { liveState } from "@/lib/live/data";
import { listClients } from "@/lib/clients/data";
import { listOrders } from "@/lib/orders/data";
import { pageI18n } from "@/lib/i18n/server";
import { nowMs } from "@/lib/format";
import { ExampleTag, ScreenHeader } from "@/components/ui";
import { AgendaTimeline, type Delivery } from "@/components/agenda-timeline";

export default async function AgendaPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const [live, orders, clients] = await Promise.all([liveState(), listOrders(), listClients()]);
  const local = new Date(nowMs() - 4 * 3600_000);
  const today = local.toISOString().slice(0, 10);
  const nowHour = local.getUTCHours() + local.getUTCMinutes() / 60;
  const deliveries: Delivery[] = orders
    .filter((o) => o.dueAt && (o.status === "in_progress" || o.status === "in_review"))
    .map((o) => ({
      id: o.id,
      number: o.number,
      title: o.title,
      client: clients.find((c) => c.id === o.clientId)?.name ?? "",
      dueAt: o.dueAt!,
    }));

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader
        title={t.panel.nav.agenda}
        lead={
          lang === "en"
            ? "Sessions, calls, shows and deliveries in one timeline."
            : "Sesiones, llamadas, shows y entregas en una sola línea de tiempo."
        }
      >
        <ExampleTag>{t.common.exampleData}</ExampleTag>
      </ScreenHeader>
      <AgendaTimeline
        bookings={live.bookings}
        deliveries={deliveries}
        hours={schedule.days}
        today={today}
        nowHour={nowHour}
        offline={!live.ok}
      />
    </div>
  );
}
