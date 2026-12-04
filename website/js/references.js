/**
 * references.js — the References and data notes page (wireframe 13).
 * Builds the grouped APA list from sources.js (the same list the in-text
 * citations use) and runs the Dark / Light switch, sharing the reader's saved
 * choice with the story page (localStorage "theme").
 *
 * GenAI acknowledgement: written with Claude (Anthropic) from wireframe 13.
 * Reviewed by the team; see GENAI_LOG.md.
 */
import { renderReferences } from "./cite.js";

renderReferences("#references");

const root = document.documentElement;
const btn = document.getElementById("theme-btn");
function syncTheme() {
  const dark = root.dataset.theme === "dark";
  btn.querySelector(".icon").textContent = dark ? "☀" : "☾";
  btn.querySelector(".label").textContent = dark ? "Light" : "Dark";
  btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  btn.setAttribute("aria-pressed", dark);
}
btn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { /* storage blocked */ }
  syncTheme();
});
syncTheme();
