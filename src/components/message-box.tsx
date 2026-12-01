"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { useI18n } from "./i18n-provider";
import { cx, inputClass } from "./ui";

type Msg = { id: string; mine: boolean; author: string; body: string; when: string };

/** Conversación atada a un pedido o solicitud (módulo Messaging). Demo: los mensajes nuevos solo viven en pantalla. */
export function MessageBox({ initial, meLabel }: { initial: Msg[]; meLabel: string }) {
  const { t } = useI18n();
  const [messages, setMessages] = useState(initial);
  const [text, setText] = useState("");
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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setMessages((list) => [
            ...list,
            { id: crypto.randomUUID(), mine: true, author: meLabel, body: text.trim(), when: "ahora" },
          ]);
          setText("");
        }}
        className="flex gap-2"
      >
        <label className="sr-only" htmlFor="msg">
          {t.account.writeMessage}
        </label>
        <input
          id="msg"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t.account.writeMessage}
          className={inputClass}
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
