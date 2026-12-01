import { CalendarDays, Plus } from "lucide-react";
import { webHref } from "@/config/urls";
import { schedule } from "@/config/schedule";
import { currentClient } from "@/lib/clients/data";
import { sessionsForClient } from "@/lib/sessions/data";
import { pageI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { longDate, time, nowMs } from "@/lib/format";
import { Button, ButtonLink, EmptyState, Panel } from "@/components/ui";
import { SessionBadge } from "@/components/status";

export default async function SessionsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const client = await currentClient();
  const sessions = await sessionsForClient(client.id);
  const now = nowMs();
  const upcoming = sessions.filter((s) => Date.parse(s.startsAt) >= now);
  const past = sessions.filter((s) => Date.parse(s.startsAt) < now);
  const end = (iso: string, hours: number) => new Date(Date.parse(iso) + hours * 3600_000).toISOString();

  const row = (s: (typeof sessions)[number], actions: boolean) => (
    <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <CalendarDays size={20} aria-hidden className="flex-none text-accent-ink" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-[15px] font-semibold first-letter:uppercase">{longDate(s.startsAt, lang)}</span>
        <span className="text-[13px] text-muted tabular-nums">
          {time(s.startsAt, lang)} – {time(end(s.startsAt, s.hours), lang)} · {s.notes}
        </span>
      </div>
      <SessionBadge status={s.status} t={t} />
      {actions && (
        <div className="flex gap-2">
          <Button variant="secondary" className="min-h-10 px-4">
            {t.account.reschedule}
          </Button>
          <Button variant="ghost" className="min-h-10 px-4">
            {t.account.cancelSession}
          </Button>
        </div>
      )}
    </li>
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[clamp(2rem,6vw,3rem)] leading-none font-extrabold">
          {t.account.nav.sessions}
        </h1>
        <ButtonLink href={webHref(lang, "/#cotizar/sesion")}>
          <Plus size={16} aria-hidden />
          {t.account.book}
        </ButtonLink>
      </div>
      <Panel title={t.account.upcoming}>
        {upcoming.length ? (
          <ul className="-my-2 divide-y divide-line">{upcoming.map((s) => row(s, true))}</ul>
        ) : (
          <EmptyState>{t.common.empty}</EmptyState>
        )}
        <p className="text-[12px] text-faint">{fmt(t.booking.cancelPolicy, { hours: schedule.cancelNoticeHours })}</p>
      </Panel>
      <Panel title={t.account.past}>
        {past.length ? (
          <ul className="-my-2 divide-y divide-line">{past.map((s) => row(s, false))}</ul>
        ) : (
          <EmptyState>{t.common.empty}</EmptyState>
        )}
      </Panel>
    </div>
  );
}
