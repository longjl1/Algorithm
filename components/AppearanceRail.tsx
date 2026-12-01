"use client";

import LiquidIndicator from "./LiquidIndicator";
import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  applyAppearance,
  appearanceKey,
  darkQuery,
  readAppearance,
  type Appearance,
} from "@/lib/appearance";

const options = [
  { value: "system", zh: "跟随系统", en: "System", Icon: Monitor },
  { value: "light", zh: "浅色", en: "Light", Icon: Sun },
  { value: "dark", zh: "深色", en: "Dark", Icon: Moon },
] as const;

export default function AppearanceRail({ english }: { english: boolean }) {
  const group = useId();
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const focusOnOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const [preference, setPreference] = useState<Appearance>("system");
  useEffect(() => {
    const media = matchMedia(darkQuery);
    function sync() {
      const next = readAppearance();
      setPreference(next);
      applyAppearance(next);
    }
    function systemChanged() {
      if (document.documentElement.dataset.appearance === "system")
        applyAppearance("system");
    }
    function storageChanged(event: StorageEvent) {
      if (event.key === appearanceKey || event.key === null) sync();
    }
    sync();
    media.addEventListener("change", systemChanged);
    window.addEventListener("storage", storageChanged);
    return () => {
      media.removeEventListener("change", systemChanged);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);

  useLayoutEffect(() => {
    if (open && focusOnOpen.current) {
      host.current
        ?.querySelector<HTMLInputElement>("input:checked")
        ?.focus({ preventScroll: true });
      focusOnOpen.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!host.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (host.current?.contains(document.activeElement)) {
        event.preventDefault();
        trigger.current?.focus({ preventScroll: true });
      }
      setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function enterOptions() {
    if (open) {
      host.current
        ?.querySelector<HTMLInputElement>("input:checked")
        ?.focus({ preventScroll: true });
    } else {
      focusOnOpen.current = true;
      setOpen(true);
    }
  }

  function choose(next: Appearance) {
    applyAppearance(next);
    setPreference(next);
    try {
      localStorage.setItem(appearanceKey, next);
    } catch {
      /* Keep the in-page choice. */
    }
  }

  const language = english ? "en" : "zh";
  const name = english ? "Appearance" : "外观";
  const selected = options.find((option) => option.value === preference)!;
  return (
    <div
      className="appearance-control"
      ref={host}
      data-open={open}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType !== "mouse" ||
          host.current?.querySelector("input:focus-visible")
        )
          return;
        if (host.current?.contains(document.activeElement))
          trigger.current?.focus({ preventScroll: true });
        setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <LiquidIndicator />
      <button
        className="appearance-toggle"
        type="button"
        ref={trigger}
        aria-label={name + " · " + selected[language]}
        aria-controls={group}
        aria-expanded={open}
        tabIndex={open ? -1 : 0}
        onClick={enterOptions}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            enterOptions();
          }
        }}
      >
        {options.map(({ value, Icon }) => (
          <Icon key={value} data-mode={value} aria-hidden />
        ))}
      </button>
      <fieldset
        id={group}
        className="appearance-rail"
        aria-label={name}
        inert={!open}
      >
        <span className="appearance-dial" aria-hidden="true" />
        {options.map(({ value, Icon, ...labels }) => (
          <label className="appearance-stop" key={value}>
            <input
              type="radio"
              name={group}
              value={value}
              checked={preference === value}
              aria-label={labels[language]}
              onChange={() => choose(value)}
              onClick={(event) => {
                if (event.detail && !matchMedia("(hover: hover)").matches) {
                  trigger.current?.focus({ preventScroll: true });
                  setOpen(false);
                }
              }}
            />
            <Icon aria-hidden="true" />
            <span className="appearance-tip" aria-hidden="true">
              {labels[language]}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
