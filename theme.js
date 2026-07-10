const themeKey = "pitch-accent-theme";
const root = document.documentElement;
const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
const storedTheme = localStorage.getItem(themeKey);

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem(themeKey, theme);
  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    const next = theme === "dark" ? "light" : "dark";
    button.textContent = theme === "dark" ? "☀" : "☾";
    button.title = `Switch to ${next} theme`;
    button.setAttribute("aria-label", `Switch to ${next} theme`);
  });
}

setTheme(storedTheme || (systemDark ? "dark" : "light"));

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : event.target?.parentElement;
  const button = target?.closest("[data-theme-toggle]");
  if (!button) return;
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});
