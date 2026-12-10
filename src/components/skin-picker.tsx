"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Moon, Sun } from "lucide-react";
import { DEFAULT_SKIN, SKINS, applySkin, isSkin, type Skin } from "@/config/skins";
import { webHref } from "@/config/urls";
import { useI18n } from "./i18n-provider";
import { cx } from "./ui";

/** Modo claro u oscuro: el mismo que usa el botón del sol y la luna. */
function applyMode(next: "dark" | "light") {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("mg_theme", next);
  } catch {
    /* sin almacenamiento: dura hasta recargar */
  }
}

/**
 * Ajustes → Apariencia. Mikeall elige el skin del portal (web y app) y el modo claro u oscuro.
 * Se aplica al momento, sin recargar.
 */
export function SkinPicker() {
  const { lang } = useI18n();
  const en = lang === "en";
  const [skin, setSkin] = useState<Skin>(DEFAULT_SKIN);
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [saved, setSaved] = useState(false);

  // Lee lo que ya está aplicado en la página (lo puso el script del <head>).
  useEffect(() => {
    const id = window.setTimeout(() => {
      const d = document.documentElement.dataset;
      if (isSkin(d.skin)) setSkin(d.skin);
      setMode(d.theme === "light" ? "light" : "dark");
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!saved) return;
    const id = window.setTimeout(() => setSaved(false), 2500);
    return () => window.clearTimeout(id);
  }, [saved]);

  function pickSkin(id: Skin) {
    setSkin(id);
    applySkin(id);
    setSaved(true);
  }
  function pickMode(next: "dark" | "light") {
    setMode(next);
    applyMode(next);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-line bg-linear-to-b from-surface to-canvas p-5 sm:p-6">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[20px] font-bold">{en ? "Portal skin" : "Skin del portal"}</h2>
            <p className="text-[14px] text-muted">
              {en
                ? "Changes the accent color on the website, the client area and this panel."
                : "Cambia el color de acento en la web, el área del cliente y este panel."}
            </p>
          </div>
          <span
            role="status"
            className={cx("text-[13px] font-semibold text-good transition", saved ? "opacity-100" : "opacity-0")}
          >
            <Check size={14} aria-hidden className="mr-1 inline" />
            {en ? "Applied" : "Aplicado"}
          </span>
        </div>
        <div
          role="radiogroup"
          aria-label={en ? "Portal skin" : "Skin del portal"}
          className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {SKINS.map((s) => {
            const on = s.id === skin;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pickSkin(s.id)}
                className={cx(
                  "flex cursor-pointer flex-col gap-3 rounded-2xl p-3 text-left transition",
                  on
                    ? "border-2 border-accent bg-accent-tint"
                    : "border border-line bg-canvas/50 hover:border-line-strong",
                )}
              >
                {/* Mini vista del portal con ese skin */}
                <span
                  className="relative flex h-24 flex-col justify-between overflow-hidden rounded-xl border border-line p-3"
                  style={{ background: s.swatch[0] }}
                >
                  <span
                    aria-hidden
                    className="absolute -top-8 -left-8 h-24 w-24 rounded-full blur-2xl"
                    style={{ background: s.swatch[1], opacity: 0.35 }}
                  />
                  <span className="relative font-display text-[13px] font-black tracking-tight text-white uppercase">
                    Mikeall<span style={{ color: s.swatch[1] }}>.</span>García
                  </span>
                  <span className="relative flex items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-1 text-[10px] font-bold"
                      style={{
                        background: s.swatch[1],
                        color: s.id === "oro" || s.id === "plata" ? "#121113" : "#ffffff",
                      }}
                    >
                      {en ? "Quote" : "Cotizar"}
                    </span>
                    <span className="text-[10px] font-semibold" style={{ color: s.swatch[2] }}>
                      {en ? "See more" : "Ver más"}
                    </span>
                  </span>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-bold">{s.label[lang]}</span>
                  {on && <Check size={16} aria-hidden className="text-accent-ink" />}
                </span>
                <span className="text-[12px] leading-snug text-muted">{s.hint[lang]}</span>
              </button>
            );
          })}
        </div>
        <a
          href={webHref(lang, "/")}
          target="_blank"
          rel="noreferrer"
          className="relative inline-flex items-center gap-1.5 self-start text-[14px] font-semibold text-accent-ink hover:underline"
        >
          {en ? "See it on the website" : "Verlo en la web"} <ArrowUpRight size={15} aria-hidden />
        </a>
      </section>

      <section className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-line bg-linear-to-b from-surface to-canvas p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[20px] font-bold">{en ? "Mode" : "Modo"}</h2>
          <p className="text-[14px] text-muted">
            {en
              ? "Dark is the default. Each person can also switch it with the sun/moon button."
              : "Oscuro es el de siempre. Cada persona también lo puede cambiar con el botón del sol y la luna."}
          </p>
        </div>
        <div
          role="radiogroup"
          aria-label={en ? "Mode" : "Modo"}
          className="inline-flex self-start rounded-xl border border-line bg-canvas/50 p-1"
        >
          {(
            [
              ["dark", en ? "Dark" : "Oscuro", Moon],
              ["light", en ? "Light" : "Claro", Sun],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => pickMode(id)}
              className={cx(
                "flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-[14px] transition",
                mode === id ? "bg-accent font-bold text-on-accent" : "text-soft hover:text-ink",
              )}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          ))}
        </div>
      </section>

      <p className="text-[12px] text-faint">
        {en
          ? "Demo: the choice is saved in this browser. In the final version it's saved in the platform and every visitor sees it."
          : "Demo: la elección se guarda en este navegador. En la versión final se guarda en la plataforma y la ven todos los visitantes."}
      </p>
    </div>
  );
}
