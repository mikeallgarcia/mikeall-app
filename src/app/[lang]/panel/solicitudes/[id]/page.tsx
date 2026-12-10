import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { ai } from "@/config/ai";
import { getService } from "@/config/services";
import { getRequest, quoteForRequest } from "@/lib/requests/data";
import { pageI18n } from "@/lib/i18n/server";
import { href } from "@/lib/i18n/config";
import { shortDate, time } from "@/lib/format";
import { Panel, ScreenHeader } from "@/components/ui";
import { QuoteBadge, RequestBadge } from "@/components/status";
import { QuoteBuilder } from "@/components/quote-builder";
import { AiBrief } from "@/components/ai-brief";

export default async function RequestDetail({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params;
  const { lang, t } = await pageI18n(params);
  const request = await getRequest(id);
  if (!request) notFound();
  const service = getService(request.serviceSlug);
  const quote = await quoteForRequest(request.id);

  const answer = (key: string, value: string) => {
    const field = service?.fields.find((f) => f.key === key);
    if (!field) return null;
    const shown = field.options?.find((o) => o.value === value)?.label[lang] ?? (value || "—");
    return (
      <div key={key} className={field.type === "textarea" ? "sm:col-span-2" : undefined}>
        <dt className="text-[12px] text-muted">{field.label[lang]}</dt>
        <dd className="mt-0.5 text-[15px]">{shown}</dd>
      </div>
    );
  };

  const initial = quote?.items ?? [
    { description: service?.title[lang] ?? "", quantity: 1, unitPrice: service?.basePrice ?? 0 },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={href(lang, "/panel/solicitudes")}
        className="inline-flex items-center gap-2 text-[14px] text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden />
        {t.panel.nav.requests}
      </Link>
      <ScreenHeader
        title={request.name}
        lead={`${request.number} · ${service?.title[lang]} · ${shortDate(request.createdAt, lang)} ${time(request.createdAt, lang)}`}
      >
        <RequestBadge status={request.status} t={t} />
      </ScreenHeader>

      <div className="grid items-start gap-6 xl:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-6">
          <Panel title={t.panel.answers}>
            <dl className="grid gap-4 sm:grid-cols-2">
              {Object.entries(request.answers).map(([k, v]) => answer(k, v))}
              <div>
                <dt className="text-[12px] text-muted">{t.panel.source}</dt>
                <dd className="mt-0.5 text-[15px] capitalize">{request.source}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-muted">{t.form.email}</dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-[15px]">
                  <Mail size={14} aria-hidden className="text-faint" />
                  {request.email}
                </dd>
              </div>
            </dl>
          </Panel>
          {ai.briefServices.includes(request.serviceSlug) && (
            <Panel title={t.panel.ai.briefTitle}>
              <AiBrief requestId={request.id} />
            </Panel>
          )}
        </div>

        <Panel
          title={quote ? t.panel.existingQuote : t.panel.builder}
          action={quote ? <QuoteBadge status={quote.status} t={t} /> : null}
        >
          <QuoteBuilder
            requestId={request.id}
            initial={initial}
            depositPercent={quote?.depositPercent ?? service?.depositPercent ?? 50}
            maxVoiceSeconds={ai.maxVoiceSeconds}
          />
        </Panel>
      </div>
    </div>
  );
}
