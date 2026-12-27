/**
 * Theme of the panel: "system", "light" or "dark".
 * Kept in the browser, and in the account of the logged-in users.
 */
const STORAGE_KEY = "theme";
export const THEMES = ["system", "light", "dark"];

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let stopFollowing = () => {};

/** Theme saved in this browser. It used to be saved as "true" (dark) or "false". */
export function savedTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "true") return "dark";
  return THEMES.includes(saved) ? saved : "light";
}

export function applyTheme(vuetify, theme) {
  stopFollowing();
  stopFollowing = () => {};
  localStorage.setItem(STORAGE_KEY, theme);
  if (theme !== "system") {
    vuetify.theme.dark = theme === "dark";
    return;
  }
  const follow = () => (vuetify.theme.dark = systemTheme.matches);
  follow();
  systemTheme.addEventListener("change", follow);
  stopFollowing = () => systemTheme.removeEventListener("change", follow);
}
