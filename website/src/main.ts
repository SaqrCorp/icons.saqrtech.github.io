import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource/cairo";
import "@fontsource/cairo/700.css";
import "./styles/tokens.css";
import "./styles/app.css";
import {
  type CatalogueData,
  type CatalogueIcon,
  type Lang,
  PAGE_SIZE,
  state,
} from "./app-state.js";
import {
  ICONS_ORIGIN,
  OPERATOR,
  PRODUCTS,
  REPO_URL,
  SAQR_TECH_ORIGIN,
  X_URL,
  ogImagePath,
} from "./constants.js";
import { ar } from "./i18n/ar.js";
import { type TranslationKeys, en } from "./i18n/en.js";
import { closeModal, renderModal } from "./icon-dialog.js";
import { escapeHtml, icon, syncUrl } from "./utils.js";

const ZIP_PATH = "/generated/saqr-icons-all.zip";

/** Each language has its own address: English at /, Arabic at /ar/. */
function homePath(lang: Lang): string {
  return lang === "ar" ? "/ar/" : "/";
}

function t(): TranslationKeys {
  return state.lang === "ar" ? ar : en;
}

function formatNumber(value: number): string {
  return value.toLocaleString(state.lang === "ar" ? "ar-EG" : "en-US");
}

function getFilteredIcons(): CatalogueIcon[] {
  if (!state.catalogue) return [];
  const q = state.query.trim().toLowerCase();
  return state.catalogue.icons.filter((ic) => {
    if (state.category !== "all" && ic.category !== state.category) {
      return false;
    }
    if (!q) return true;
    return (
      ic.id.includes(q) ||
      ic.name.toLowerCase().includes(q) ||
      ic.category.includes(q) ||
      ic.tags.some((tag) => tag.includes(q))
    );
  });
}

function renderGrid(root: HTMLElement): void {
  const dict = t();
  const filtered = getFilteredIcons();
  const visible = filtered.slice(0, state.limit);

  const countEl = root.querySelector<HTMLElement>("#results-count");
  if (countEl) {
    countEl.textContent = dict.showingCount
      .replace("{shown}", formatNumber(visible.length))
      .replace("{total}", formatNumber(filtered.length));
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
  if (kbd) kbd.hidden = hasQuery;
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

function lockup(width: number, height: number): string {
  return `
    <img src="/brand/lockup.svg" alt="" width="${width}" height="${height}" class="lockup lockup-light" />
    <img src="/brand/lockup-reversed.svg" alt="" width="${width}" height="${height}" class="lockup lockup-dark" />
  `;
}

function footerColumn(id: string, title: string, links: [string, string, boolean?][]): string {
  return `
    <nav class="footer-col" aria-labelledby="${id}">
      <h2 id="${id}" class="footer-col-title">${escapeHtml(title)}</h2>
      <ul>
        ${links
          .map(
            ([href, label, download]) =>
              `<li><a href="${escapeHtml(href)}"${download ? " download" : ""}>${escapeHtml(label)}</a></li>`,
          )
          .join("")}
      </ul>
    </nav>
  `;
}

function renderHeader(dict: TranslationKeys): string {
  const otherLang = state.lang === "ar" ? "en" : "ar";
  return `
    <header class="site-header">
      <div class="container header-inner">
        <a href="${homePath(state.lang)}" class="site-logo" aria-label="${escapeHtml(dict.productName)}">${lockup(92, 36)}</a>
        <nav id="site-nav" class="site-nav" aria-label="${escapeHtml(dict.navLabel)}">
          <ul class="nav-list">
            <li><a class="nav-link" href="#catalogue">${escapeHtml(dict.navCatalogue)}</a></li>
            <li><a class="nav-link" href="#get-started">${escapeHtml(dict.navGetStarted)}</a></li>
            <li><a class="nav-link" href="${REPO_URL}">${escapeHtml(dict.navGithub)}</a></li>
            <li><a class="nav-link" href="${SAQR_TECH_ORIGIN}/${state.lang}/">${escapeHtml(dict.navSaqrTech)}</a></li>
          </ul>
        </nav>
        <div class="header-utility">
          <button type="button" class="utility-btn" data-lang-switch="header" lang="${otherLang}">
            ${icon("languages", 18)}
            <span>${escapeHtml(dict.toggleLang)}</span>
          </button>
          <button
            type="button"
            class="utility-btn theme-btn"
            id="btn-theme"
            aria-label="${escapeHtml(dict.toggleTheme)}"
            aria-pressed="${document.documentElement.classList.contains("dark")}"
            title="${escapeHtml(dict.toggleTheme)}"
          >
            ${icon("moon", 18, "theme-icon icon-moon")}
            ${icon("sun", 18, "theme-icon icon-sun")}
          </button>
          <button
            type="button"
            class="utility-btn menu-btn"
            id="menu-btn"
            aria-controls="site-nav"
            aria-expanded="false"
          >
            ${icon("menu", 20, "menu-icon-open")}
            ${icon("x", 20, "menu-icon-close")}
            <span>${escapeHtml(dict.navMenu)}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

/** Icons drawn in the hero, straight from the set; two sit on gold tiles, as on the link card. */
const SHOWCASE_ICONS = [
  "search",
  "house",
  "settings",
  "bell",
  "heart",
  "map-pin",
  "calendar",
  "camera",
  "cloud",
  "code",
  "download",
  "file-text",
  "folder",
  "globe",
  "image",
  "lock",
  "mail",
  "message-circle",
  "moon",
  "package",
  "layers",
  "star",
  "user",
  "sun",
];
const SHOWCASE_GOLD = new Set(["map-pin", "folder"]);

function renderHero(dict: TranslationKeys): string {
  const total = state.catalogue?.total ?? 0;
  const categories = state.catalogue?.categories.length ?? 0;
  const facts: [string, string][] = [
    [dict.factIcons, formatNumber(total)],
    [dict.factCategories, formatNumber(categories)],
    [dict.factGrid, dict.factGridValue],
    [dict.factStroke, dict.factStrokeValue],
    [dict.factOrigin, dict.factOriginValue],
    [dict.factLicense, dict.factLicenseValue],
  ];
  const showcase = SHOWCASE_ICONS.map(
    (id) =>
      `<span class="showcase-tile${SHOWCASE_GOLD.has(id) ? " is-gold" : ""}">${icon(id, 28)}</span>`,
  ).join("");
  return `
    <section class="hero band-ink" aria-labelledby="hero-title">
      <div class="container">
        <div class="hero-grid">
          <div>
            <h1 id="hero-title" class="hero-headline">${escapeHtml(dict.productName)}</h1>
            <p class="hero-sub">${escapeHtml(dict.heroLine)}</p>
            <div class="hero-actions">
              <a class="btn-primary" href="#catalogue">
                <span>${escapeHtml(dict.browseCatalogue)}</span>
                ${icon("arrow-right", 18, "arrow")}
              </a>
              <a class="btn-secondary" href="${ZIP_PATH}" download>
                ${icon("download", 18)}
                <span>${escapeHtml(dict.downloadAll)}</span>
              </a>
            </div>
            <a class="arrow-link hero-source" href="${REPO_URL}" rel="noopener">
              ${icon("code", 16)}
              <span>${escapeHtml(dict.heroSource)}</span>
            </a>
          </div>
          <div class="hero-showcase" role="img" aria-label="${escapeHtml(dict.showcaseLabel)}">${showcase}</div>
        </div>
        <dl class="hero-facts" aria-label="${escapeHtml(dict.factsLabel)}">
          ${facts
            .map(
              ([label, value]) =>
                `<div class="hero-fact"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`,
            )
            .join("")}
        </dl>
      </div>
    </section>
  `;
}

function renderGetStarted(dict: TranslationKeys): string {
  const cdnSnippet = `<link rel="stylesheet" href="${ICONS_ORIGIN}/generated/saqr-icons.css">\n<i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>`;
  const zipSnippet = `curl -L "${ICONS_ORIGIN}/generated/saqr-icons-all.zip" -o saqr-icons-all.zip`;
  const pkgSnippet = `import { Search } from "@saqr-tech/icons-react";\n\n<Search size={20} />`;
  return `
    <section class="section" id="get-started" aria-labelledby="start-title">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">${escapeHtml(dict.startEyebrow)}</p>
            <h2 id="start-title" class="section-title">${escapeHtml(dict.startTitle)}</h2>
            <p class="section-lead">${escapeHtml(dict.startLead)}</p>
          </div>
        </div>
        <div class="tile-grid">
          <article class="tile">
            <span class="tile-icon">${icon("code", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.cdnTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.cdnDesc)}</p>
            <pre class="code-box"><code>${escapeHtml(cdnSnippet)}</code></pre>
          </article>
          <article class="tile">
            <span class="tile-icon">${icon("file-archive", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.zipTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.zipDesc)}</p>
            <pre class="code-box"><code>${escapeHtml(zipSnippet)}</code></pre>
            <a class="arrow-link" href="${ZIP_PATH}" download>
              ${escapeHtml(dict.zipLink)} ${icon("arrow-right", 16, "arrow")}
            </a>
          </article>
          <article class="tile">
            <span class="tile-icon">${icon("package", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.pkgTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.pkgDesc)}</p>
            <pre class="code-box"><code>${escapeHtml(pkgSnippet)}</code></pre>
            <div class="tile-links">
              <a class="arrow-link" href="${REPO_URL}/blob/main/packages/react/README.md">
                ${escapeHtml(dict.pkgReact)} ${icon("arrow-right", 16, "arrow")}
              </a>
              <a class="arrow-link" href="${REPO_URL}/blob/main/packages/svelte/README.md">
                ${escapeHtml(dict.pkgSvelte)} ${icon("arrow-right", 16, "arrow")}
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderCatalogue(dict: TranslationKeys): string {
  const categoryOptions = [
    { id: "all", name: dict.allCategories, count: state.catalogue?.total ?? 0 },
    ...(state.catalogue?.categories ?? []),
  ];
  return `
    <section class="section catalogue" id="catalogue" aria-labelledby="catalogue-title">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">${escapeHtml(dict.catalogueEyebrow)}</p>
            <h2 id="catalogue-title" class="section-title">${escapeHtml(dict.catalogueTitle)}</h2>
            <p class="section-lead">${escapeHtml(dict.catalogueLead)}</p>
          </div>
        </div>
        <div class="catalogue-layout">
          <nav class="category-nav" aria-labelledby="category-heading">
            <h3 id="category-heading" class="category-heading">${escapeHtml(dict.categoryLabel)}</h3>
            <ul class="category-list">
              ${categoryOptions
                .map(
                  (category) => `
                  <li>
                    <button
                      type="button"
                      class="category-btn"
                      data-category="${escapeHtml(category.id)}"
                      aria-pressed="${state.category === category.id}"
                    >
                      <span>${escapeHtml(category.name)}</span>
                      <span class="category-count">${formatNumber(category.count)}</span>
                    </button>
                  </li>`,
                )
                .join("")}
            </ul>
          </nav>
          <div class="catalogue-main">
            <div class="toolbar">
              <div class="search-field">
                ${icon("search", 18, "search-icon")}
                <label for="search-input" class="sr-only">${escapeHtml(dict.searchLabel)}</label>
                <input
                  id="search-input"
                  class="search-input"
                  type="search"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="${escapeHtml(dict.searchPlaceholder)}"
                  value="${escapeHtml(state.query)}"
                />
                <kbd class="search-kbd" aria-hidden="true">/</kbd>
                <button type="button" class="search-clear" id="search-clear" aria-label="${escapeHtml(dict.searchClear)}" hidden>
                  ${icon("x", 16)}
                </button>
              </div>
              <label class="category-select-wrap">
                <span class="sr-only">${escapeHtml(dict.categoryLabel)}</span>
                <select id="category-select" class="category-select">
                  ${categoryOptions
                    .map(
                      (category) =>
                        `<option value="${escapeHtml(category.id)}"${state.category === category.id ? " selected" : ""}>${escapeHtml(category.name)} (${formatNumber(category.count)})</option>`,
                    )
                    .join("")}
                </select>
              </label>
            </div>
            <p class="results-count" id="results-count" aria-live="polite"></p>
            <div class="icon-grid" id="icon-grid"></div>
            <div class="empty-state" id="empty-state" hidden>
              <h3>${escapeHtml(dict.emptyTitle)}</h3>
              <p>${escapeHtml(dict.emptyDesc)}</p>
              <button type="button" class="btn-secondary" id="clear-filters-btn">${escapeHtml(dict.clearFilters)}</button>
            </div>
            <div class="load-more-wrap">
              <button type="button" class="btn-secondary" id="load-more-btn" hidden>${escapeHtml(dict.loadMore)}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderFooter(dict: TranslationKeys): string {
  const otherLang = state.lang === "ar" ? "en" : "ar";
  const site = `${SAQR_TECH_ORIGIN}/${state.lang}`;
  const copyright = dict.copyright
    .replace("{year}", String(new Date().getFullYear()))
    .replace("{operator}", OPERATOR[state.lang]);
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="${homePath(state.lang)}" class="footer-logo" aria-label="${escapeHtml(dict.productName)}">${lockup(120, 47)}</a>
            <p>${escapeHtml(dict.footerDesc)}</p>
          </div>
          ${footerColumn("footer-icons", dict.footerIcons, [
            ["#catalogue", dict.navCatalogue],
            [ZIP_PATH, dict.linkZip, true],
            ["/generated/saqr-icons.css", dict.linkStylesheet],
            ["/generated/saqr-sprite.svg", dict.linkSprite],
          ])}
          ${footerColumn("footer-developers", dict.footerDevelopers, [
            [REPO_URL, dict.linkRepo],
            [`${REPO_URL}/blob/main/packages/react/README.md`, dict.linkReact],
            [`${REPO_URL}/blob/main/packages/svelte/README.md`, dict.linkSvelte],
            [`${REPO_URL}/issues`, dict.linkIssues],
          ])}
          ${footerColumn("footer-license", dict.footerLicense, [
            [`${REPO_URL}/blob/main/LICENSE-CC-BY-4.0`, dict.linkCcBy],
            [`${REPO_URL}/blob/main/LICENSE-LUCIDE`, dict.linkLucide],
            [`${REPO_URL}/blob/main/LICENSE-MIT`, dict.linkMit],
            [`${REPO_URL}/blob/main/NOTICE`, dict.linkNotice],
          ])}
          ${footerColumn("footer-products", dict.footerProducts, [
            [`${PRODUCTS.wasl}/`, dict.productWasl],
            [`${PRODUCTS.nour}/`, dict.productNour],
            [`${PRODUCTS.sadim}/`, dict.productSadim],
            [`${PRODUCTS.sshield}/`, dict.productSshield],
          ])}
          ${footerColumn("footer-company", dict.footerCompany, [
            [`${site}/`, dict.linkSite],
            [`${site}/research/`, dict.linkResearch],
            [`${site}/company/contact/`, dict.linkContact],
            [X_URL, dict.linkX],
          ])}
        </div>
        <div class="footer-bottom">
          <p>${escapeHtml(copyright)}</p>
          <button type="button" class="footer-lang" data-lang-switch="footer" lang="${otherLang}">
            ${icon("globe", 16)}
            <span>${escapeHtml(dict.toggleLang)}</span>
          </button>
        </div>
      </div>
    </footer>
  `;
}

function switchLanguage(root: HTMLElement, origin: string): void {
  const apply = () => {
    state.lang = state.lang === "en" ? "ar" : "en";
    try {
      localStorage.setItem("lang", state.lang);
    } catch {
      // ignore storage errors
    }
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
        .querySelector<HTMLButtonElement>(`[data-lang-switch="${origin}"]`)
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
  const dict = t();
  updateDocumentMetadata(dict);

  root.innerHTML = `
    <a class="skip-link" href="#catalogue">${escapeHtml(dict.skipLink)}</a>
    ${renderHeader(dict)}
    <main id="main-content">
      ${renderHero(dict)}
      ${renderGetStarted(dict)}
      ${renderCatalogue(dict)}
    </main>
    ${renderFooter(dict)}
    <div class="modal-backdrop" id="icon-modal-backdrop" hidden></div>
  `;
  updateSearchUi(root);

  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-lang-switch]")) {
    button.addEventListener("click", () => switchLanguage(root, button.dataset.langSwitch ?? ""));
  }

  root.querySelector<HTMLButtonElement>("#btn-theme")?.addEventListener("click", () => {
    const isDark = document.documentElement.classList.toggle("dark");
    root.querySelector("#btn-theme")?.setAttribute("aria-pressed", String(isDark));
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

  root.querySelector<HTMLElement>("#icon-modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) {
      closeModal(root, t);
    }
  });
}

async function init(): Promise<void> {
  const root = document.querySelector<HTMLElement>("#app");
  if (!root) return;

  // The language comes from the page: ar/index.html is served at /ar/ with
  // lang="ar", index.html at / with lang="en".
  if (document.documentElement.lang === "ar") state.lang = "ar";

  const params = new URLSearchParams(window.location.search);
  state.query = params.get("q") ?? "";

  try {
    const catalogueRes = await fetch("/generated/catalogue.json");
    if (!catalogueRes.ok) throw new Error(`HTTP ${catalogueRes.status}`);
    state.catalogue = (await catalogueRes.json()) as CatalogueData;
  } catch {
    updateDocumentMetadata(t());
    root.innerHTML = `<p class="load-error" role="alert">${escapeHtml(t().loadError)}</p>`;
    return;
  }

  const requestedCategory = params.get("cat");
  state.category =
    state.catalogue.categories.find((category) => category.id === requestedCategory)?.id ?? "all";

  // The catalogue already carries every icon body, so build the <use> sprite
  // from it instead of downloading the same markup a second time.
  const sprite = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sprite.setAttribute("aria-hidden", "true");
  sprite.style.display = "none";
  sprite.innerHTML = state.catalogue.icons
    .map(
      (ic) =>
        `<symbol id="saqr-${ic.id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square" stroke-linejoin="miter">${ic.body}</symbol>`,
    )
    .join("");
  document.body.prepend(sprite);

  const initialIconId = params.get("icon");
  if (initialIconId) {
    state.selectedIcon = state.catalogue.icons.find((ic) => ic.id === initialIconId) ?? null;
  }

  renderShell(root);
  renderGrid(root);
  renderModal(root, t);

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
    if (e.key === "/" && !typing && !state.selectedIcon && !e.metaKey && !e.ctrlKey) {
      const search = root.querySelector<HTMLInputElement>("#search-input");
      if (!search) return;
      e.preventDefault();
      search.focus();
    }
  });
}

void init();
