import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource/cairo";
import "@fontsource/cairo/700.css";
import "./styles/tokens.css";
import "./styles/app.css";
import { type CatalogueData, type CatalogueIcon, PAGE_SIZE, state } from "./app-state.js";
import { ICONS_ORIGIN, ogImagePath } from "./constants.js";
import { CATEGORY_NAMES_AR } from "./i18n/categories.js";
import type { TranslationKeys } from "./i18n/en.js";
import { closeModal, renderModal } from "./icon-dialog.js";
import { matchesTerms, normalizeText, queryTerms, searchText } from "./search.js";
import {
  dictionary,
  formatNumber,
  homePath,
  renderShellMarkup,
  type ShellContext,
} from "./shell.js";
import { escapeHtml, icon, syncUrl } from "./utils.js";

const SHORTCUT_KEY = "searchShortcut";

function t(): TranslationKeys {
  return dictionary(state.lang);
}

/** Per icon: its ID as words, and every name it can be found by. */
const searchIndex = new Map<string, { id: string; all: string }>();

function indexCatalogue(catalogue: CatalogueData): void {
  const englishNames = new Map(catalogue.categories.map((c): [string, string] => [c.id, c.name]));
  for (const ic of catalogue.icons) {
    searchIndex.set(ic.id, {
      id: normalizeText(ic.id),
      all: searchText([
        ic.id,
        ic.name,
        ic.category,
        englishNames.get(ic.category) ?? "",
        CATEGORY_NAMES_AR[ic.category] ?? "",
        ...ic.tags,
      ]),
    });
  }
}

/** Icons in the category that hold every word of the query; matches on the ID come first. */
function getFilteredIcons(): CatalogueIcon[] {
  if (!state.catalogue) return [];
  const terms = queryTerms(state.query);
  const exact = terms.join(" ");
  const ranked: [number, CatalogueIcon][] = [];
  for (const ic of state.catalogue.icons) {
    if (state.category !== "all" && ic.category !== state.category) continue;
    const entry = searchIndex.get(ic.id);
    if (!entry || !matchesTerms(entry.all, terms)) continue;
    const rank = !terms.length ? 0 : entry.id === exact ? 0 : matchesTerms(entry.id, terms) ? 1 : 2;
    ranked.push([rank, ic]);
  }
  return ranked.sort((a, b) => a[0] - b[0]).map(([, ic]) => ic);
}

function renderGrid(root: HTMLElement): void {
  if (!state.catalogue) return;
  const dict = t();
  const filtered = getFilteredIcons();
  const visible = filtered.slice(0, state.limit);

  const countEl = root.querySelector<HTMLElement>("#results-count");
  if (countEl) {
    // With nothing to show, the line says what found nothing; the empty state
    // under it offers the ways out. The query is isolated (FSI, PDI) so Latin
    // in an Arabic line, or the reverse, keeps the quotes in place.
    const query = state.query.trim();
    countEl.textContent =
      filtered.length === 0
        ? query
          ? dict.emptyQuery.replace("{query}", () => `\u2068${query}\u2069`)
          : dict.emptyTitle
        : dict.showingCount
            .replace("{shown}", formatNumber(visible.length, state.lang))
            .replace("{total}", formatNumber(filtered.length, state.lang));
  }

  const gridEl = root.querySelector<HTMLElement>("#icon-grid");
  const emptyEl = root.querySelector<HTMLElement>("#empty-state");
  const loadMoreEl = root.querySelector<HTMLButtonElement>("#load-more-btn");

  if (!gridEl || !emptyEl || !loadMoreEl) return;

  if (filtered.length === 0) {
    gridEl.innerHTML = "";
    emptyEl.hidden = false;
    loadMoreEl.hidden = true;
    return;
  }

  emptyEl.hidden = true;
  gridEl.innerHTML = visible
    .map(
      (ic) => `
      <button
        type="button"
        class="icon-card"
        data-icon-id="${escapeHtml(ic.id)}"
        aria-label="${escapeHtml(ic.name)}"
        aria-haspopup="dialog"
      >
        ${icon(ic.id, 28)}
        <span class="icon-label">${escapeHtml(ic.id)}</span>
      </button>
    `,
    )
    .join("");

  loadMoreEl.hidden = visible.length >= filtered.length;

  for (const btn of gridEl.querySelectorAll<HTMLButtonElement>(".icon-card")) {
    btn.addEventListener("click", () => {
      const id = btn.dataset.iconId;
      const found = state.catalogue?.icons.find((ic) => ic.id === id) ?? null;
      if (found) {
        state.lastFocused = btn;
        state.selectedIcon = found;
        syncUrl();
        renderModal(root, t);
      }
    });
  }
}

function updateCategoryUi(root: HTMLElement): void {
  for (const button of root.querySelectorAll<HTMLButtonElement>(".category-btn")) {
    button.setAttribute("aria-pressed", String(button.dataset.category === state.category));
  }
  const select = root.querySelector<HTMLSelectElement>("#category-select");
  if (select) select.value = state.category;
}

function updateSearchUi(root: HTMLElement): void {
  const hasQuery = state.query.length > 0;
  const clear = root.querySelector<HTMLButtonElement>("#search-clear");
  if (clear) clear.hidden = !hasQuery;
  const kbd = root.querySelector<HTMLElement>(".search-kbd");
  if (kbd) kbd.hidden = hasQuery || !state.shortcutOn;
}

function setCategory(root: HTMLElement, category: string): void {
  state.category = category;
  state.limit = PAGE_SIZE;
  syncUrl();
  updateCategoryUi(root);
  renderGrid(root);
}

function setQuery(root: HTMLElement, query: string): void {
  state.query = query;
  state.limit = PAGE_SIZE;
  syncUrl();
  updateSearchUi(root);
  renderGrid(root);
}

function setMenuOpen(root: HTMLElement, open: boolean): void {
  const header = root.querySelector<HTMLElement>(".site-header");
  const button = root.querySelector<HTMLButtonElement>("#menu-btn");
  if (!header || !button) return;
  header.classList.toggle("menu-open", open);
  button.setAttribute("aria-expanded", String(open));
}

function updateDocumentMetadata(dict: TranslationKeys): void {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
  document.title = dict.pageTitle;
  document.querySelector('meta[name="description"]')?.setAttribute("content", dict.metaDescription);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", dict.pageTitle);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", dict.pageTitle);
  document
    .querySelector('meta[property="og:description"]')
    ?.setAttribute("content", dict.metaDescription);
  document
    .querySelector('meta[name="twitter:description"]')
    ?.setAttribute("content", dict.metaDescription);
  document
    .querySelector('meta[property="og:locale"]')
    ?.setAttribute("content", state.lang === "ar" ? "ar_AR" : "en_US");
  document
    .querySelector('meta[property="og:locale:alternate"]')
    ?.setAttribute("content", state.lang === "ar" ? "en_US" : "ar_AR");
  document
    .querySelector('meta[property="og:site_name"]')
    ?.setAttribute("content", dict.productName);
  const imageUrl = `${ICONS_ORIGIN}${ogImagePath(state.lang)}`;
  for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    document.querySelector(selector)?.setAttribute("content", imageUrl);
  }
  for (const selector of ['meta[property="og:image:alt"]', 'meta[name="twitter:image:alt"]']) {
    document.querySelector(selector)?.setAttribute("content", dict.ogImageAlt);
  }
  const pageUrl = `${ICONS_ORIGIN}${homePath(state.lang)}`;
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", pageUrl);
  document.querySelector('meta[property="og:url"]')?.setAttribute("content", pageUrl);
}

function shellContext(): ShellContext {
  return {
    lang: state.lang,
    total: state.catalogue?.total ?? 0,
    categories: state.catalogue?.categories ?? [],
    category: state.category,
    query: state.query,
    dark: document.documentElement.classList.contains("dark"),
    shortcutOn: state.shortcutOn,
  };
}

function rememberLanguage(lang: string): void {
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // ignore storage errors
  }
}

function switchLanguage(root: HTMLElement, origin: string): void {
  const apply = () => {
    state.lang = state.lang === "en" ? "ar" : "en";
    rememberLanguage(state.lang);
    // Move to the language's own address so the page can be linked and shared.
    window.history.replaceState(
      null,
      "",
      `${homePath(state.lang)}${window.location.search}${window.location.hash}`,
    );
    renderShell(root);
    renderGrid(root);
    renderModal(root, t);
    if (!state.selectedIcon) {
      root
        .querySelector<HTMLElement>(`[data-lang-switch="${origin}"]`)
        ?.focus({ preventScroll: true });
    }
  };
  const startViewTransition = Reflect.get(document, "startViewTransition");
  if (
    typeof startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    startViewTransition.call(document, apply);
    return;
  }
  apply();
}

function renderShell(root: HTMLElement): void {
  updateDocumentMetadata(t());
  root.innerHTML = renderShellMarkup(shellContext());
  bindShell(root);
}

/** Wires the shell's controls, whether the build or renderShell wrote it. */
function bindShell(root: HTMLElement): void {
  updateSearchUi(root);
  updateCategoryUi(root);

  for (const link of root.querySelectorAll<HTMLAnchorElement>("[data-lang-switch]")) {
    link.addEventListener("click", (event) => {
      rememberLanguage(state.lang === "en" ? "ar" : "en");
      // Until the catalogue is here, or for a new tab, the link just opens the other page.
      if (!state.catalogue || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      switchLanguage(root, link.dataset.langSwitch ?? "");
    });
  }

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

  const menuButton = root.querySelector<HTMLButtonElement>("#menu-btn");
  menuButton?.addEventListener("click", () => {
    setMenuOpen(root, menuButton.getAttribute("aria-expanded") !== "true");
  });
  for (const link of root.querySelectorAll<HTMLAnchorElement>(".nav-link")) {
    link.addEventListener("click", () => setMenuOpen(root, false));
  }

  const searchInput = root.querySelector<HTMLInputElement>("#search-input");
  if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
  searchInput?.addEventListener("input", () => setQuery(root, searchInput.value));
  root.querySelector<HTMLButtonElement>("#search-clear")?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    setQuery(root, "");
    searchInput?.focus();
  });

  for (const button of root.querySelectorAll<HTMLButtonElement>(".category-btn")) {
    button.addEventListener("click", () => setCategory(root, button.dataset.category ?? "all"));
  }
  root.querySelector<HTMLSelectElement>("#category-select")?.addEventListener("change", (event) => {
    setCategory(root, (event.target as HTMLSelectElement).value);
  });

  root.querySelector<HTMLButtonElement>("#clear-filters-btn")?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    state.query = "";
    updateSearchUi(root);
    setCategory(root, "all");
    searchInput?.focus();
  });

  root.querySelector<HTMLButtonElement>("#load-more-btn")?.addEventListener("click", () => {
    state.limit += PAGE_SIZE;
    renderGrid(root);
  });

  const shortcutToggle = root.querySelector<HTMLInputElement>("#shortcut-toggle");
  if (shortcutToggle) shortcutToggle.checked = state.shortcutOn;
  shortcutToggle?.addEventListener("change", () => {
    state.shortcutOn = shortcutToggle.checked;
    try {
      localStorage.setItem(SHORTCUT_KEY, state.shortcutOn ? "on" : "off");
    } catch {
      // ignore storage errors
    }
    updateSearchUi(root);
  });

  root.querySelector<HTMLElement>("#icon-modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) {
      closeModal(root, t);
    }
  });
}

function readShortcutSetting(): boolean {
  try {
    return localStorage.getItem(SHORTCUT_KEY) !== "off";
  } catch {
    return true;
  }
}

/** Fills the page sprite, which the build seeded with the shell's own icons, with every icon. */
function fillSprite(catalogue: CatalogueData): void {
  let sprite: Element | null = document.getElementById("saqr-sprite");
  if (!sprite) {
    sprite = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sprite.id = "saqr-sprite";
    sprite.setAttribute("aria-hidden", "true");
    sprite.setAttribute("style", "display:none");
    document.body.prepend(sprite);
  }
  sprite.innerHTML = catalogue.icons
    .map(
      (ic) =>
        `<symbol id="saqr-${ic.id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter">${ic.body}</symbol>`,
    )
    .join("");
}

async function init(): Promise<void> {
  const root = document.querySelector<HTMLElement>("#app");
  if (!root) return;

  // The language comes from the page: ar/index.html is served at /ar/ with
  // lang="ar", index.html at / with lang="en".
  if (document.documentElement.lang === "ar") state.lang = "ar";

  const params = new URLSearchParams(window.location.search);
  state.query = params.get("q") ?? "";
  state.shortcutOn = readShortcutSetting();
  const requestedCategory = params.get("cat");
  if (
    requestedCategory &&
    root.querySelector(`.category-btn[data-category="${CSS.escape(requestedCategory)}"]`)
  ) {
    state.category = requestedCategory;
  }

  // The build writes the shell into the page, so it is already on screen;
  // only bind it. A page without it (an old cached copy) gets it rendered here.
  if (!root.querySelector(".site-header")) root.innerHTML = renderShellMarkup(shellContext());
  bindShell(root);

  window.matchMedia("(min-width: 60rem)").addEventListener("change", (event) => {
    if (event.matches) setMenuOpen(root, false);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (state.selectedIcon) {
        closeModal(root, t);
        return;
      }
      const menuButton = root.querySelector<HTMLButtonElement>("#menu-btn");
      if (menuButton?.getAttribute("aria-expanded") === "true") {
        setMenuOpen(root, false);
        menuButton.focus();
      }
      return;
    }

    const target = e.target;
    const typing =
      target instanceof HTMLElement &&
      (target.isContentEditable || ["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));
    // The physical key, so "/" works on an Arabic layout, where that key types "ظ".
    const slash = e.code === "Slash" || e.key === "/";
    if (!slash || !state.shortcutOn || typing || state.selectedIcon) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const search = root.querySelector<HTMLInputElement>("#search-input");
    if (!search) return;
    e.preventDefault();
    search.focus();
  });

  root.querySelector<HTMLButtonElement>("#retry-btn")?.addEventListener("click", (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    if (btn.getAttribute("aria-disabled") === "true") return;
    void loadCatalogue(root, params);
  });
  await loadCatalogue(root, params);
}

/**
 * Fetches the catalogue and draws the grid. On failure the count line says so
 * and a retry button appears under it, so a dropped connection costs a click,
 * not a reload.
 */
async function loadCatalogue(root: HTMLElement, params: URLSearchParams): Promise<void> {
  const countEl = root.querySelector<HTMLElement>("#results-count");
  const retryEl = root.querySelector<HTMLButtonElement>("#retry-btn");
  // Stays visible while a retry is pending, so a keyboard user keeps focus on it.
  retryEl?.setAttribute("aria-disabled", "true");
  if (countEl) {
    countEl.textContent = t().loadingIcons;
    countEl.classList.remove("load-error");
  }
  try {
    const catalogueRes = await fetch("/generated/catalogue.json");
    if (!catalogueRes.ok) throw new Error(`HTTP ${catalogueRes.status}`);
    state.catalogue = (await catalogueRes.json()) as CatalogueData;
  } catch {
    if (countEl) {
      countEl.textContent = t().loadError;
      countEl.classList.add("load-error");
    }
    if (retryEl) {
      retryEl.removeAttribute("aria-disabled");
      retryEl.hidden = false;
    }
    return;
  }
  if (retryEl) {
    retryEl.removeAttribute("aria-disabled");
    retryEl.hidden = true;
  }

  indexCatalogue(state.catalogue);
  fillSprite(state.catalogue);

  const initialIconId = params.get("icon");
  if (initialIconId) {
    state.selectedIcon = state.catalogue.icons.find((ic) => ic.id === initialIconId) ?? null;
  }

  renderGrid(root);
  renderModal(root, t);
}

void init();
