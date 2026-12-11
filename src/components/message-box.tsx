"use client";

import { useState } from "react";
import { AlertTriangle, LoaderCircle, Send, Sparkles } from "lucide-react";
import { aiSuggestReply } from "@/app/[lang]/panel/mensajes/actions";
import { useI18n } from "./i18n-provider";
import { Button, cx, inputClass } from "./ui";

type Msg = { id: string; mine: boolean; author: string; body: string; when: string };

/**
 * Conversación atada a un pedido o solicitud (módulo Messaging). Demo: los mensajes nuevos solo viven en pantalla.
 * Con `assist`, el panel muestra "Sugerir respuesta": la AI deja un borrador en la caja y la persona lo edita y lo envía.
 */
export function MessageBox({
  initial,
  meLabel,
  assist,
}: {
  initial: Msg[];
  meLabel: string;
  assist?: { threadId: string };
}) {
  const { lang, t } = useI18n();
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sample, setSample] = useState(false);
  const id = `msg-${assist?.threadId ?? "box"}`;

  const send = () => {
    if (!text.trim()) return;
    setMessages((list) => [
      ...list,
      { id: crypto.randomUUID(), mine: true, author: meLabel, body: text.trim(), when: t.common.now },
    ]);
    setText("");
    setSample(false);
  };

  const suggest = async () => {
    if (!assist) return;
    setBusy(true);
    setError(null);
    const res = await aiSuggestReply(
      assist.threadId,
      messages.map((m) => ({ from: m.mine ? "team" : "client", body: m.body })),
      lang,
    );
    setBusy(false);
    if (res.ok) {
      setText(res.reply);
      setSample(res.engine === "mock");
    } else setError(t.panel.ai.errors[res.error]);
  };

  const lastIsClient = messages.length > 0 && !messages[messages.length - 1].mine;

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3" aria-live="polite">
        {messages.map((m) => (
          <li
            key={m.id}
            className={cx("flex max-w-[85%] flex-col gap-1", m.mine ? "items-end self-end" : "self-start")}
          >
            <span className="text-[11px] text-faint">
              {m.author} · {m.when}
            </span>
            <p
              className={cx(
                "rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed",
                m.mine ? "bg-accent text-on-accent" : "bg-surface-2",
              )}
            >
              {m.body}
            </p>
          </li>
        ))}
      </ul>

      {assist && (
        <div className="flex flex-col gap-2">
          <Button
            variant={lastIsClient ? "secondary" : "ghost"}
            className="self-start"
            onClick={suggest}
            disabled={busy}
          >
            {busy ? (
              <LoaderCircle size={16} aria-hidden className="animate-spin" />
            ) : (
              <Sparkles size={16} aria-hidden className="text-accent-ink" />
            )}
            {busy ? t.panel.ai.drafting : t.panel.ai.suggestReply}
          </Button>
          {error && (
            <p role="alert" className="flex items-center gap-2 text-[13px] text-bad">
              <AlertTriangle size={15} aria-hidden />
              {error}
            </p>
          )}
          {sample && !busy && <p className="text-[12px] text-muted">{t.panel.ai.sample}</p>}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-end gap-2"
      >
        <label className="sr-only" htmlFor={id}>
          {t.account.writeMessage}
        </label>
        <textarea
          id={id}
          value={text}
          rows={text.length > 70 ? 4 : 1}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t.account.writeMessage}
          className={cx(inputClass, "resize-none py-3 leading-relaxed")}
        />
        <button
          type="submit"
          aria-label={t.common.send}
          className="flex h-12 w-12 flex-none cursor-pointer items-center justify-center rounded-full bg-accent text-on-accent"
        >
          <Send size={18} aria-hidden />
        </button>
      </form>
    </div>
  );
}
