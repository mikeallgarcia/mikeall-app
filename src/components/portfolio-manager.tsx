"use client";

import { useEffect, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import { coverOptions } from "@/config/portfolio";
import { WEB_URL, webHref } from "@/config/urls";
import { createWork, deleteWork, reorderWorks, updateWork, type WorkForm } from "@/app/[lang]/panel/portafolio/actions";
import type { Work, WorkCategory } from "@/lib/types";
import { useI18n } from "./i18n-provider";
import { ExampleTag, cx } from "./ui";

/**
 * Portafolio que se ve en la web, manejado desde el panel: crear, editar, ocultar, destacar, ordenar y borrar.
 * Los cambios salen en mikeallgarcia.com en cuanto se guardan (en el demo, por el backend de la web).
 */
const CATEGORIES: WorkCategory[] = ["custom_song", "jingle", "live", "production", "mix_master"];

const src = (cover: string) => (cover.startsWith("http") ? cover : `${WEB_URL}${cover}`);

function toForm(w?: Work): WorkForm {
  return {
    title: w?.title ?? "",
    category: w?.category ?? "custom_song",
    year: w?.year ?? new Date().getFullYear(),
    role: w?.role.es ?? "",
    description: w?.description.es ?? "",
    clientName: w?.clientName ?? "",
    soundcloudUrl: w?.embed.provider === "soundcloud" ? w.embed.url : "",
    cover: w?.cover ?? coverOptions[0],
    featured: w?.featured ?? false,
    published: w ? w.published !== false : true,
  };
}

export function PortfolioManager({ works: initial, offline }: { works: Work[]; offline: boolean }) {
  const { lang, t } = useI18n();
  const en = lang === "en";
  const [works, setWorks] = useState(initial);
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setWorks(initial);
  }
  const [editing, setEditing] = useState<Work | "new" | null>(null);
  const [confirm, setConfirm] = useState<Work | null>(null);
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const fail = () =>
    setToast({
      text: en ? "Couldn't save. Is the website running?" : "No se pudo guardar. ¿La web está encendida?",
      bad: true,
    });

  function toggle(w: Work, key: "featured" | "published") {
    const value = key === "published" ? w.published === false : !w.featured;
    setWorks((xs) => xs.map((x) => (x.slug === w.slug ? { ...x, [key]: value } : x)));
    startTransition(async () => {
      const r = await updateWork(w.slug, { [key]: value });
      if (!r.ok) {
        setWorks((xs) => xs.map((x) => (x.slug === w.slug ? w : x)));
        fail();
        return;
      }
      setToast({
        text:
          key === "published"
            ? value
              ? en
                ? "Now visible on the website."
                : "Ya se ve en la web."
              : en
                ? "Hidden from the website."
                : "Oculto en la web."
            : value
              ? en
                ? "Featured: shows first."
                : "Destacado: sale primero."
              : en
                ? "No longer featured."
                : "Ya no está destacado.",
      });
    });
  }

  function shift(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= works.length) return;
    const next = [...works];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = works;
    setWorks(next);
    startTransition(async () => {
      const r = await reorderWorks(next.map((w) => w.slug));
      if (!r.ok) {
        setWorks(prev);
        fail();
      }
    });
  }

  function remove(w: Work) {
    const prev = works;
    setWorks((xs) => xs.filter((x) => x.slug !== w.slug));
    setConfirm(null);
    startTransition(async () => {
      const r = await deleteWork(w.slug);
      if (!r.ok) {
        setWorks(prev);
        fail();
      } else setToast({ text: en ? "Deleted." : "Borrado." });
    });
  }

  const visible = works.filter((w) => w.published !== false).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[14px] text-muted">
          {en
            ? `${visible} of ${works.length} visible on the website`
            : `${visible} de ${works.length} se ven en la web`}
        </span>
        <a
          href={webHref(lang, "/#musica")}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-accent-ink hover:underline"
        >
          {en ? "See it on the website" : "Verlo en la web"} <ArrowUpRight size={14} aria-hidden />
        </a>
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 text-[14px] font-bold text-on-accent hover:brightness-110"
        >
          <Plus size={16} aria-hidden /> {t.panel.addWork}
        </button>
      </div>

      {offline && (
        <p role="status" className="rounded-xl border border-warn/40 bg-warn-bg px-4 py-3 text-[13px] text-warn">
          {en
            ? "The website (port 8000) isn't responding: showing sample works and changes won't be saved."
            : "La web (puerto 8000) no responde: se muestran trabajos de ejemplo y los cambios no se guardan."}
        </p>
      )}

      <ol className="flex flex-col gap-2">
        {works.map((w, i) => {
          const hidden = w.published === false;
          return (
            <li
              key={w.slug}
              className={cx(
                "grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-surface p-3 sm:grid-cols-[auto_auto_1fr_auto]",
                hidden && "opacity-60",
              )}
            >
              <div className="hidden flex-col sm:flex">
                <button
                  type="button"
                  disabled={i === 0 || pending}
                  onClick={() => shift(i, -1)}
                  aria-label={en ? `Move ${w.title} up` : `Subir ${w.title}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-25"
                >
                  <ArrowUp size={15} aria-hidden />
                </button>
                <button
                  type="button"
                  disabled={i === works.length - 1 || pending}
                  onClick={() => shift(i, 1)}
                  aria-label={en ? `Move ${w.title} down` : `Bajar ${w.title}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-25"
                >
                  <ArrowDown size={15} aria-hidden />
                </button>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- la portada vive en la web (otro origen) */}
              <img src={src(w.cover)} alt="" className="h-16 w-16 rounded-xl bg-surface-2 object-cover" />
              <div className="flex min-w-0 flex-col gap-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-[15px] font-semibold">{w.title}</span>
                  {w.featured && (
                    <Star size={14} aria-label={t.panel.featuredLabel} className="flex-none fill-accent text-accent" />
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted">
                  {t.portfolio.categories[w.category]} · {w.year}
                  {w.embed.provider === "soundcloud"
                    ? " · SoundCloud"
                    : w.embed.provider === "self_hosted_video"
                      ? " · Video"
                      : ""}
                  {w.clientName ? ` · ${w.clientName}` : ""}
                  {!w.real && <ExampleTag>{t.common.example}</ExampleTag>}
                  {hidden && (
                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-soft">
                      {en ? "Hidden" : "Oculto"}
                    </span>
                  )}
                </span>
              </div>
              <div className="col-span-2 flex items-center gap-1 sm:col-span-1">
                <button
                  type="button"
                  onClick={() => toggle(w, "published")}
                  aria-pressed={!hidden}
                  title={
                    hidden
                      ? en
                        ? "Show on website"
                        : "Mostrar en la web"
                      : en
                        ? "Hide from website"
                        : "Ocultar en la web"
                  }
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong px-3 text-[12px] font-semibold hover:border-ink"
                >
                  {hidden ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
                  {hidden ? (en ? "Hidden" : "Oculto") : en ? "Visible" : "Visible"}
                </button>
                <button
                  type="button"
                  onClick={() => toggle(w, "featured")}
                  aria-pressed={w.featured}
                  aria-label={t.panel.featuredLabel}
                  title={t.panel.featuredLabel}
                  className={cx(
                    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border",
                    w.featured ? "border-accent text-accent-ink" : "border-line-strong text-muted hover:border-ink",
                  )}
                >
                  <Star size={15} aria-hidden className={w.featured ? "fill-current" : undefined} />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(w)}
                  aria-label={en ? `Edit ${w.title}` : `Editar ${w.title}`}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line-strong text-muted hover:border-ink hover:text-ink"
                >
                  <Pencil size={15} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirm(w)}
                  aria-label={en ? `Delete ${w.title}` : `Borrar ${w.title}`}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line-strong text-muted hover:border-bad hover:text-bad"
                >
                  <Trash2 size={15} aria-hidden />
                </button>
                <span className="ml-auto flex sm:hidden">
                  <button
                    type="button"
                    disabled={i === 0 || pending}
                    onClick={() => shift(i, -1)}
                    aria-label={en ? "Move up" : "Subir"}
                    className="flex h-10 w-10 items-center justify-center text-muted disabled:opacity-25"
                  >
                    <ArrowUp size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    disabled={i === works.length - 1 || pending}
                    onClick={() => shift(i, 1)}
                    aria-label={en ? "Move down" : "Bajar"}
                    className="flex h-10 w-10 items-center justify-center text-muted disabled:opacity-25"
                  >
                    <ArrowDown size={15} aria-hidden />
                  </button>
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-[12px] text-faint">
        {en
          ? "Only publish a client's name or a work with their permission."
          : "Publica el nombre de un cliente o una obra solo con su permiso."}
      </p>

      {editing && (
        <WorkEditor
          work={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={(w, isNew) => {
            setWorks((xs) => (isNew ? [w, ...xs] : xs.map((x) => (x.slug === w.slug ? w : x))));
            setEditing(null);
            setToast({
              text: isNew ? (en ? "Added to the website." : "Agregado a la web.") : en ? "Saved." : "Guardado.",
            });
          }}
        />
      )}

      {confirm && (
        <div
          role="alertdialog"
          aria-label={en ? "Delete work" : "Borrar trabajo"}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
        >
          <div className="w-full max-w-sm rounded-3xl border border-line-strong bg-surface p-6">
            <p className="font-display text-[20px] font-extrabold">
              {en ? `Delete “${confirm.title}”?` : `¿Borrar “${confirm.title}”?`}
            </p>
            <p className="mt-2 text-[14px] text-muted">
              {en
                ? "It disappears from the website and can't be recovered. To keep it, hide it instead."
                : "Desaparece de la web y no se puede recuperar. Si lo quieres guardar, mejor ocúltalo."}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                className="min-h-11 cursor-pointer rounded-xl border border-line-strong text-[14px] font-semibold"
              >
                {en ? "Keep" : "Dejarlo"}
              </button>
              <button
                type="button"
                onClick={() => remove(confirm)}
                className="min-h-11 cursor-pointer rounded-xl bg-bad text-[14px] font-bold text-canvas"
              >
                {en ? "Delete" : "Borrar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          className={cx(
            "fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-2xl border px-4 py-3 text-[14px] shadow-2xl lg:bottom-6",
            toast.bad ? "border-bad/40 bg-bad-bg text-bad" : "border-line-strong bg-surface",
          )}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

function WorkEditor({
  work,
  onClose,
  onSaved,
}: {
  work?: Work;
  onClose: () => void;
  onSaved: (w: Work, isNew: boolean) => void;
}) {
  const { lang, t } = useI18n();
  const en = lang === "en";
  const [f, setF] = useState<WorkForm>(() => toForm(work));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof WorkForm>(k: K, v: WorkForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const field =
    "min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3 text-[15px] outline-none focus:border-accent";
  const label = "flex flex-col gap-1.5 text-[13px] font-medium text-soft";

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        role="dialog"
        aria-label={work ? (en ? "Edit work" : "Editar trabajo") : t.panel.addWork}
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-line-strong bg-surface"
        onSubmit={(e) => {
          e.preventDefault();
          if (f.title.trim().length < 2) {
            setError(en ? "Add a title." : "Ponle un título.");
            return;
          }
          if (f.soundcloudUrl && !/^https:\/\/(on\.)?soundcloud\.com\//.test(f.soundcloudUrl)) {
            setError(
              en
                ? "The SoundCloud link must start with https://soundcloud.com/"
                : "El enlace de SoundCloud debe empezar con https://soundcloud.com/",
            );
            return;
          }
          setError(null);
          startTransition(async () => {
            const r = work ? await updateWork(work.slug, f) : await createWork(f);
            if (r.ok && r.work) onSaved(r.work, !work);
            else
              setError(
                en
                  ? "Couldn't save. Check the fields and try again."
                  : "No se pudo guardar. Revisa los campos e inténtalo otra vez.",
              );
          });
        }}
      >
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-line bg-surface px-5 py-4">
          <span className="flex-1 font-display text-[20px] font-extrabold">
            {work ? (en ? "Edit work" : "Editar trabajo") : t.panel.addWork}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={en ? "Close" : "Cerrar"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
          >
            <X size={17} aria-hidden />
          </button>
        </div>
        <div className="flex flex-col gap-4 p-5">
          <label className={label}>
            {en ? "Title" : "Título"}
            <input
              value={f.title}
              onChange={(e) => set("title", e.target.value)}
              maxLength={140}
              required
              autoFocus
              className={field}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>
              {en ? "Category" : "Categoría"}
              <select
                value={f.category}
                onChange={(e) => set("category", e.target.value as WorkCategory)}
                className={field}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.portfolio.categories[c]}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              {en ? "Year" : "Año"}
              <input
                type="number"
                value={f.year}
                min={1990}
                max={2100}
                onChange={(e) => set("year", Number(e.target.value))}
                className={field}
              />
            </label>
          </div>
          <label className={label}>
            {en ? "Mikeall's role" : "Rol de Mikeall"}
            <input
              value={f.role}
              onChange={(e) => set("role", e.target.value)}
              maxLength={120}
              placeholder={en ? "E.g.: vocals and production" : "Ej.: voz y producción"}
              className={field}
            />
          </label>
          <label className={label}>
            {en ? "Client (only with permission)" : "Cliente (solo con permiso)"}
            <input
              value={f.clientName}
              onChange={(e) => set("clientName", e.target.value)}
              maxLength={120}
              className={field}
            />
          </label>
          <label className={label}>
            {en ? "SoundCloud link" : "Enlace de SoundCloud"}
            <input
              type="url"
              value={f.soundcloudUrl}
              onChange={(e) => set("soundcloudUrl", e.target.value)}
              placeholder="https://soundcloud.com/mikeallgarciaofficial/…"
              className={field}
            />
          </label>
          <label className={label}>
            {en ? "Description" : "Descripción"}
            <textarea
              value={f.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              maxLength={600}
              className={`${field} py-2.5`}
            />
          </label>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 text-[13px] font-medium text-soft">{en ? "Cover" : "Portada"}</legend>
            <div className="grid grid-cols-5 gap-2">
              {coverOptions.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set("cover", c)}
                  aria-pressed={f.cover === c}
                  aria-label={c.split("/").pop()}
                  className={cx(
                    "aspect-square cursor-pointer overflow-hidden rounded-xl border-2 transition",
                    f.cover === c ? "border-accent" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(c)} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line-strong px-3 text-[14px]">
              <input
                type="checkbox"
                checked={f.published}
                onChange={(e) => set("published", e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {en ? "Visible on the website" : "Se ve en la web"}
            </label>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line-strong px-3 text-[14px]">
              <input
                type="checkbox"
                checked={f.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              {t.panel.featuredLabel}
            </label>
          </div>
          {error && (
            <p role="alert" className="text-[13px] text-bad">
              {error}
            </p>
          )}
        </div>
        <div className="sticky bottom-0 mt-auto flex gap-2 border-t border-line bg-surface p-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 flex-1 cursor-pointer rounded-xl border border-line-strong text-[14px] font-semibold"
          >
            {en ? "Cancel" : "Cancelar"}
          </button>
          <button
            type="submit"
            disabled={pending}
            className="min-h-12 flex-[2] cursor-pointer rounded-xl bg-accent text-[14px] font-bold text-on-accent disabled:opacity-50"
          >
            {pending
              ? en
                ? "Saving…"
                : "Guardando…"
              : work
                ? en
                  ? "Save changes"
                  : "Guardar cambios"
                : en
                  ? "Add to website"
                  : "Agregar a la web"}
          </button>
        </div>
      </form>
    </div>
  );
}
