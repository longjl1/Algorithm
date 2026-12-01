export type Appearance = "system" | "light" | "dark";
export const appearanceKey = "algorithm-studios.appearance";
export const darkQuery = "(prefers-color-scheme: dark)";

export function readAppearance(): Appearance {
  try {
    const value = localStorage.getItem(appearanceKey);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage may be unavailable in private or embedded browsing.
  }
  return "system";
}

export function applyAppearance(preference: Appearance) {
  const root = document.documentElement;
  root.dataset.appearance = preference;
  root.dataset.theme =
    preference === "system"
      ? matchMedia(darkQuery).matches
        ? "dark"
        : "light"
      : preference;
}

// Apply the saved choice before the browser paints the server-rendered page.
export const appearanceBootstrap = `(function(){
  var preference="system";
  try { var value=localStorage.getItem(${JSON.stringify(appearanceKey)});
    if(value==="light"||value==="dark") preference=value;
  } catch {}
  var root=document.documentElement;
  root.dataset.appearance=preference;
  root.dataset.theme=preference==="system"?(matchMedia(${JSON.stringify(darkQuery)}).matches?"dark":"light"):preference;
})()`;
