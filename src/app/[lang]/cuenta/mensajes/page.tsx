import { currentClient } from "@/lib/clients/data";
import { threadsForClient } from "@/lib/messages/data";
import { pageI18n } from "@/lib/i18n/server";
import { shortDate, time } from "@/lib/format";
import { Panel } from "@/components/ui";
import { MessageBox } from "@/components/message-box";

export default async function MessagesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, t } = await pageI18n(params);
  const client = await currentClient();
  const threads = await threadsForClient(client.name);
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-[clamp(2rem,6vw,3rem)] leading-none font-extrabold">{t.account.nav.messages}</h1>
      {threads.map((th) => (
        <Panel key={th.id} title={th.subject}>
          <MessageBox
            meLabel={client.name}
            initial={th.messages.map((m) => ({
              id: m.id,
              mine: m.from === "client",
              author: m.author,
              body: m.body,
              when: `${shortDate(m.createdAt, lang)} ${time(m.createdAt, lang)}`,
            }))}
          />
        </Panel>
      ))}
    </div>
  );
}
