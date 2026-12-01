"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, LayoutDashboard, LogOut, Play, UserRound, X } from "lucide-react";
import { proposal, firstPayment } from "@/config/proposal";
import { fmt, intlLocale } from "@/lib/i18n/config";
import { WEB_URL, appHref, webHref } from "@/config/urls";
import { useI18n } from "./i18n-provider";
import { cx } from "./ui";

const DemoContext = createContext<{ openProposal: () => void }>({ openProposal: () => {} });
export const useDemo = () => useContext(DemoContext);

function usd(amount: number, lang: "es" | "en") {
  return new Intl.NumberFormat(intlLocale(lang), {
    style: "currency",
    currency: proposal.currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/** El video y el PDF viven en la web: el app los pide de ahí. */
const webAsset = (path: string) => (path.startsWith("/") ? `${WEB_URL}${path}` : path);

function readWelcomeCookie() {
  return document.cookie.split("; ").some((c) => c === "mg_welcome=1");
}
function clearWelcomeCookie() {
  document.cookie = "mg_welcome=; path=/; max-age=0; samesite=lax";
  // En producción la cookie va con el dominio padre (DEMO_COOKIE_DOMAIN) para servir a la web y al app.
  const parts = location.hostname.split(".");
  if (parts.length >= 2 && location.hostname !== "localhost") {
    document.cookie = `mg_welcome=; path=/; max-age=0; samesite=lax; domain=.${parts.slice(-2).join(".")}`;
  }
}

/**
 * Todo lo que es solo del demo, igual que en Pedro Guzmán:
 * sin barra arriba; un botón flotante abajo a la izquierda abre el modal con el video,
 * la propuesta y los accesos al sitio, al área del cliente y al panel.
 * El modal sale solo una vez, justo después de entrar con la clave (cookie mg_welcome).
 */
export function DemoProvider({
  gated,
  surface,
  children,
}: {
  gated: boolean;
  /** web: mikeallgarcia.com (puerto 8000). app: app.mikeallgarcia.com (puerto 8001). */
  surface: "web" | "app";
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const openProposal = useCallback(() => setOpen(true), []);

  useEffect(() => {
    if (readWelcomeCookie()) {
      clearWelcomeCookie();
      const id = window.setTimeout(() => setOpen(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  return (
    <DemoContext.Provider value={{ openProposal }}>
      {children}
      <DemoLauncher surface={surface} onOpen={openProposal} />
      <WelcomeModal open={open} gated={gated} surface={surface} onClose={() => setOpen(false)} />
    </DemoContext.Provider>
  );
}

/** Botón flotante para volver a abrir el video y la propuesta. Se sube si el reproductor o la barra del móvil están abajo. */
function DemoLauncher({ surface, onOpen }: { surface: "web" | "app"; onOpen: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t.demo.launcher}
      className={cx(
        "fixed left-4 z-40 flex h-12 cursor-pointer items-center gap-2.5 rounded-full border border-line-strong bg-surface py-0 pr-1.5 pl-1.5 text-[12px] font-semibold tracking-[0.04em] text-ink uppercase shadow-lg shadow-black/40 transition hover:border-ink sm:left-6 sm:pr-5",
        surface === "app"
          ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:right-6 lg:bottom-6 lg:left-auto"
          : "bottom-[calc(1rem+var(--player-h,0px))] sm:bottom-[calc(1.5rem+var(--player-h,0px))]",
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent" aria-hidden>
        <Play size={15} className="translate-x-px" fill="currentColor" />
      </span>
      <span className="hidden sm:inline">{t.demo.launcher}</span>
    </button>
  );
}

function ProposalVideo() {
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const url = webAsset(proposal.videoUrl);
  const embed = /youtube\.com|youtu\.be|vimeo\.com|loom\.com/.test(url);
  if (failed)
    return (
      <div className="flex aspect-video items-center justify-center rounded-xl bg-surface-2 text-[14px] text-muted">
        {t.welcome.videoFallback}
      </div>
    );
  if (embed)
    return (
      <iframe
        src={url}
        title={t.welcome.videoLabel}
        className="aspect-video w-full rounded-xl bg-black"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  return (
    <video
      src={url}
      poster={webAsset(proposal.videoPoster)}
      controls
      playsInline
      preload="metadata"
      aria-label={t.welcome.videoLabel}
      onError={() => setFailed(true)}
      className="aspect-video w-full rounded-xl bg-black object-cover"
    />
  );
}

function WelcomeModal({
  open,
  gated,
  surface,
  onClose,
}: {
  open: boolean;
  gated: boolean;
  surface: "web" | "app";
  onClose: () => void;
}) {
  const { lang, t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const rows = [
    {
      label: t.welcome.development,
      note: fmt(t.welcome.developmentNote, { regular: usd(proposal.developmentRegular, lang) }),
      value: usd(proposal.developmentPrice, lang),
      strike: usd(proposal.developmentRegular, lang),
    },
    { label: t.welcome.annual, note: null, value: usd(proposal.annual, lang), strike: null },
  ];

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="welcome-title"
      className="m-auto w-[min(100%-1.5rem,980px)] max-w-none overflow-hidden rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/75"
    >
      <div className="grid max-h-[92dvh] overflow-y-auto lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-4 bg-canvas p-5 sm:p-7">
          <ProposalVideo />
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-semibold text-soft">{t.welcome.tour}</p>
            <ol className="flex flex-col gap-2 text-[14px] text-muted">
              {[t.welcome.tourSite, t.welcome.tourClient, t.welcome.tourPanel].map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-display font-extrabold text-accent-ink tabular-nums">0{i + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="relative flex flex-col gap-6 p-5 sm:p-7">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
          >
            <X size={20} aria-hidden />
          </button>
          <div className="flex flex-col gap-3 pr-10">
            <p className="text-[12px] font-semibold tracking-[0.16em] text-accent-ink uppercase">{t.welcome.eyebrow}</p>
            <h2
              id="welcome-title"
              className="font-display text-[34px] leading-[0.98] font-extrabold tracking-[-0.02em] [font-stretch:85%]"
            >
              {t.welcome.title}
            </h2>
            <p className="text-[15px] leading-relaxed text-muted">{t.welcome.body}</p>
          </div>

          <div className="flex flex-col">
            <p className="pb-2 text-[13px] font-semibold text-soft">{t.welcome.priceTitle}</p>
            {rows.map((r) => (
              <div key={r.label} className="flex items-baseline justify-between gap-4 border-t border-line py-3">
                <div className="flex flex-col">
                  <span className="text-[15px]">{r.label}</span>
                  {r.note && <span className="text-[12px] text-faint">{r.note}</span>}
                </div>
                <span className="flex items-baseline gap-2 whitespace-nowrap">
                  {r.strike && <s className="text-[13px] text-faint">{r.strike}</s>}
                  <span className="font-display text-[22px] font-extrabold tabular-nums">{r.value}</span>
                </span>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-t border-line-strong py-3">
              <span className="text-[15px] font-semibold">{t.welcome.firstPayment}</span>
              <span className="font-display text-[28px] font-extrabold whitespace-nowrap text-accent-ink tabular-nums">
                {usd(firstPayment, lang)}
              </span>
            </div>
            <p className="text-[13px] text-muted">
              {fmt(t.welcome.optional, { monthly: usd(proposal.monthlyOptional, lang) })}
            </p>
            <p className="pt-1 text-[13px] text-faint">{t.welcome.oneLine}</p>
          </div>

          <div className="mt-auto flex flex-col gap-2.5">
            {surface === "web" ? (
              <button
                type="button"
                onClick={onClose}
                autoFocus
                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-5 text-[14px] font-semibold text-on-accent hover:brightness-110"
              >
                {t.welcome.enter}
                <ArrowRight size={16} aria-hidden />
              </button>
            ) : (
              <Link
                href={webHref(lang, "/")}
                autoFocus
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 text-[14px] font-semibold text-on-accent hover:brightness-110"
              >
                {t.welcome.enter}
                <ArrowRight size={16} aria-hidden />
              </Link>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Link
                href={appHref(lang, "/cuenta")}
                onClick={onClose}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-[14px] font-semibold hover:border-ink"
              >
                <UserRound size={16} aria-hidden />
                {t.demo.client}
              </Link>
              <Link
                href={appHref(lang, "/panel")}
                onClick={onClose}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-4 text-[14px] font-semibold hover:border-ink"
              >
                <LayoutDashboard size={16} aria-hidden />
                {t.demo.panel}
              </Link>
            </div>
            <a
              href={webAsset(proposal.pdfUrl)}
              download
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-[14px] font-semibold hover:border-ink"
            >
              <Download size={16} aria-hidden />
              {t.welcome.download}
            </a>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px] text-faint">
              <span>{t.demo.bar}</span>
              {gated && (
                <a href={`${WEB_URL}/acceso/salir`} className="inline-flex items-center gap-1.5 hover:text-ink">
                  <LogOut size={13} aria-hidden />
                  {t.demo.exit}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
