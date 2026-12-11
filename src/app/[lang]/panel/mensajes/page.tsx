import Link from "next/link";
import { listThreads } from "@/lib/messages/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { shortDate, time } from "@/lib/format";
import { EmptyState, Panel, ScreenHeader } from "@/components/ui";
import { MessageBox } from "@/components/message-box";

/** Mensajes con los clientes, por pedido o solicitud. Con respuesta sugerida por la AI. */
export default async function PanelMessages({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const threads = await listThreads();
  const last = (th: (typeof threads)[number]) => th.messages[th.messages.length - 1];
  const sorted = [...threads].sort((a, b) => (last(b)?.createdAt ?? "").localeCompare(last(a)?.createdAt ?? ""));

  return (
    <div className="flex flex-col gap-6">
      <ScreenHeader title={t.panel.nav.messages} lead={t.panel.messagesLead} />
      {sorted.length === 0 ? (
        <EmptyState>{t.panel.noMessages}</EmptyState>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          {sorted.map((th) => {
            const waiting = last(th)?.from === "client";
            return (
              <Panel
                key={th.id}
                title={th.subject}
                action={
                  waiting ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2.5 py-0.5 text-[12px] text-accent-ink">
                      <span aria-hidden className="h-2 w-2 rounded-full bg-accent" />
                      {t.panel.awaitingReply}
                    </span>
                  ) : null
                }
              >
                <p className="-mt-2 mb-4 text-[13px] text-muted">
                  {th.clientName}
                  {th.requestId && (
                    <>
                      {" · "}
                      <Link
                        href={href(lang, `/panel/solicitudes/${th.requestId}`)}
                        className="text-accent-ink hover:underline"
                      >
                        {t.panel.seeRequest}
                      </Link>
                    </>
                  )}
                </p>
                <MessageBox
                  meLabel="Mikeall García"
                  assist={{ threadId: th.id }}
                  initial={th.messages.map((m) => ({
                    id: m.id,
                    mine: m.from === "team",
                    author: m.author,
                    body: m.body,
                    when: `${shortDate(m.createdAt, lang)} ${time(m.createdAt, lang)}`,
                  }))}
                />
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
}
