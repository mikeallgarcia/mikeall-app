"use client";

import { useState } from "react";
import { AlertTriangle, Check, Copy, LoaderCircle, Sparkles } from "lucide-react";
import type { Brief } from "@/lib/ai/assistant";
import { aiBrief } from "@/app/[lang]/panel/solicitudes/[id]/actions";
import { useI18n } from "./i18n-provider";
import { Button } from "./ui";

type Sections = Omit<Brief, "engine">;
const LISTS = ["people", "keyPoints", "mustInclude", "questions"] as const;
const TEXTS = ["mood", "genre"] as const;

/** Brief creativo: lo que contó el cliente, ordenado para componer. Se genera a pedido y se puede copiar. */
export function AiBrief({ requestId }: { requestId: string }) {
  const { lang, t } = useI18n();
  const s = t.panel.ai.briefSections;
  const [brief, setBrief] = useState<Brief | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const make = async () => {
    setBusy(true);
    setError(null);
    const res = await aiBrief(requestId, lang);
    setBusy(false);
    if (res.ok) setBrief(res.brief);
    else setError(t.panel.ai.errors[res.error]);
  };

  const asText = (b: Sections) =>
    [
      `${s.summary}: ${b.summary}`,
      ...TEXTS.filter((k) => b[k]).map((k) => `${s[k]}: ${b[k]}`),
      ...LISTS.filter((k) => b[k].length).map((k) => `${s[k]}:\n${b[k].map((x) => `• ${x}`).join("\n")}`),
    ].join("\n\n");

  const copy = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(asText(brief));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(t.panel.ai.errors.failed);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] text-muted">{t.panel.ai.briefLead}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant={brief ? "secondary" : "primary"} onClick={make} disabled={busy}>
          {busy ? <LoaderCircle size={16} aria-hidden className="animate-spin" /> : <Sparkles size={16} aria-hidden />}
          {busy ? t.panel.ai.drafting : brief ? t.panel.ai.briefRedo : t.panel.ai.briefMake}
        </Button>
        {brief && (
          <Button variant="ghost" onClick={copy}>
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            <span aria-live="polite">{copied ? t.panel.ai.copied : t.panel.ai.copy}</span>
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="flex items-center gap-2 text-[13px] text-bad">
          <AlertTriangle size={15} aria-hidden />
          {error}
        </p>
      )}
      {brief && !busy && (
        <div className="flex flex-col gap-4 border-t border-line pt-4">
          {brief.engine === "mock" && <p className="text-[12px] text-muted">{t.panel.ai.sample}</p>}
          <div>
            <h4 className="text-[12px] text-muted">{s.summary}</h4>
            <p className="mt-1 text-[15px] leading-relaxed">{brief.summary}</p>
          </div>
          <dl className="grid gap-4 sm:grid-cols-2">
            {TEXTS.filter((k) => brief[k]).map((k) => (
              <div key={k}>
                <dt className="text-[12px] text-muted">{s[k]}</dt>
                <dd className="mt-0.5 text-[15px]">{brief[k]}</dd>
              </div>
            ))}
          </dl>
          {LISTS.filter((k) => brief[k].length).map((k) => (
            <div key={k}>
              <h4 className="text-[12px] text-muted">{s[k]}</h4>
              <ul className="mt-1 list-disc pl-5 text-[15px] leading-relaxed marker:text-faint">
                {brief[k].map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
