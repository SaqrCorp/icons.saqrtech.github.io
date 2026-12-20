// The legal page's script: styles, the theme button, the phone menu and the
// language link. The page itself is written at build time (legal.ts), so it
// reads in full without this file.
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "./styles/tokens.css";
import "./styles/app.css";
import {
  bindMenu,
  bindThemeButton,
  closeMenuOnEscape,
  rememberLanguage,
  setMenuOpen,
} from "./chrome.js";

const root = document.querySelector<HTMLElement>("#app");
if (root) {
  bindThemeButton(root);
  bindMenu(root);
  for (const link of root.querySelectorAll<HTMLAnchorElement>("[data-lang-switch]")) {
    link.addEventListener("click", () => rememberLanguage(link.hreflang));
  }
  window.matchMedia("(min-width: 60rem)").addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(root, false);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenuOnEscape(root);
  });
}
