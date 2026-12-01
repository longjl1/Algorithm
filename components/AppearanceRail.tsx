"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useState } from "react";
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
  return (
    <fieldset className="appearance-rail" aria-label={name}>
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
          />
          <Icon aria-hidden="true" />
          <span className="appearance-tip" aria-hidden="true">
            {labels[language]}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
