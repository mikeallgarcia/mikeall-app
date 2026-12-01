"use client";

import { Moon, Sun } from "lucide-react";
import { useI18n } from "./i18n-provider";

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("mg_theme", next);
    } catch {
      /* sin almacenamiento: el cambio dura hasta recargar */
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.common.theme}
      title={t.common.theme}
      className={
        className ??
        "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted transition hover:bg-surface-2 hover:text-ink"
      }
    >
      <Sun size={18} aria-hidden className="hidden [[data-theme=dark]_&]:block" />
      <Moon size={18} aria-hidden className="hidden [[data-theme=light]_&]:block" />
    </button>
  );
}
