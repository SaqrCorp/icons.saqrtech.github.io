/**
 * The header controls every page shares: the theme button, the phone menu
 * and remembering the chosen language. main.ts (the catalogue) and
 * legal-page.ts both bind them.
 */

export function rememberLanguage(lang: string): void {
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // ignore storage errors
  }
}

export function setMenuOpen(root: HTMLElement, open: boolean): void {
  const header = root.querySelector<HTMLElement>(".site-header");
  const button = root.querySelector<HTMLButtonElement>("#menu-btn");
  if (!header || !button) return;
  header.classList.toggle("menu-open", open);
  button.setAttribute("aria-expanded", String(open));
}

export function bindThemeButton(root: HTMLElement): void {
  const themeButton = root.querySelector<HTMLButtonElement>("#btn-theme");
  themeButton?.setAttribute(
    "aria-pressed",
    String(document.documentElement.classList.contains("dark")),
  );
  themeButton?.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark");
    themeButton.setAttribute("aria-pressed", String(isDark));
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute("content", isDark ? "#14171d" : "#ffffff");
    }
  });
}

export function bindMenu(root: HTMLElement): void {
  const menuButton = root.querySelector<HTMLButtonElement>("#menu-btn");
  menuButton?.addEventListener("click", () => {
    setMenuOpen(root, menuButton.getAttribute("aria-expanded") !== "true");
  });
  for (const link of root.querySelectorAll<HTMLAnchorElement>(".nav-link")) {
    link.addEventListener("click", () => setMenuOpen(root, false));
  }
}

/** Closes the phone menu and returns focus to its button; true when it was open. */
export function closeMenuOnEscape(root: HTMLElement): boolean {
  const menuButton = root.querySelector<HTMLButtonElement>("#menu-btn");
  if (menuButton?.getAttribute("aria-expanded") !== "true") return false;
  setMenuOpen(root, false);
  menuButton.focus();
  return true;
}
