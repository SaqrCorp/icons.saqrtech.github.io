/**
 * The page around the icon grid: header, hero, formats, catalogue controls and
 * footer. The build writes it into index.html and ar/index.html (vite.config.ts),
 * so the page reads and its links work before or without script; main.ts then
 * binds to it and renders it again only when the language changes. Nothing here
 * touches the document.
 */
import type { CatalogueCategory, Lang } from "./app-state.js";
import {
  COMMUNITY_ORIGIN,
  CONTACT_EMAIL,
  ICONS_ORIGIN,
  OPERATOR,
  PRODUCTS,
  REPO_URL,
  SAQR_TECH_ORIGIN,
  SECURITY_EMAIL,
} from "./constants.js";
import { ar } from "./i18n/ar.js";
import { categoryName } from "./i18n/categories.js";
import { type TranslationKeys, en } from "./i18n/en.js";
import { escapeHtml, icon } from "./utils.js";

export const ZIP_PATH = "/generated/saqr-icons-all.zip";
export const SPRITE_PATH = "/generated/saqr-sprite.svg";

export interface ShellContext {
  lang: Lang;
  total: number;
  categories: CatalogueCategory[];
  category: string;
  query: string;
  dark: boolean;
  shortcutOn: boolean;
  /** The catalogue, or the legal page, which has no search or grid. */
  page?: "home" | "legal";
}

/** Each language has its own address: English at /, Arabic at /ar/. */
export function homePath(lang: Lang): string {
  return lang === "ar" ? "/ar/" : "/";
}

/** The legal page: licences, privacy, trademarks and security, at /legal/ and /ar/legal/. */
export function legalPath(lang: Lang): string {
  return `${homePath(lang)}legal/`;
}

export function dictionary(lang: Lang): TranslationKeys {
  return lang === "ar" ? ar : en;
}

/**
 * A number as the page's language writes it: Arabic-Indic digits with «٬» and
 * «٫» on the Arabic page (owner decision, 15 December 2026), Western on the
 * English one. Code, addresses and version numbers keep Western digits.
 */
export function formatNumber(value: number, lang: Lang, grouping = true): string {
  return value.toLocaleString(lang === "ar" ? "ar-EG" : "en-US", { useGrouping: grouping });
}

function lockup(width: number, height: number): string {
  return `
    <img src="/brand/lockup.svg" alt="" width="${width}" height="${height}" class="lockup lockup-light" />
    <img src="/brand/lockup-reversed.svg" alt="" width="${width}" height="${height}" class="lockup lockup-dark" />
  `;
}

interface FooterLink {
  href: string;
  label: string;
  download?: boolean;
  /** A release status beside the name, as the Saqr Tech site shows it ("Beta"). */
  badge?: string;
}

function footerColumn(id: string, title: string, links: FooterLink[]): string {
  return `
    <nav class="footer-col" aria-labelledby="${id}">
      <h2 id="${id}" class="footer-col-title">${escapeHtml(title)}</h2>
      <ul>
        ${links
          .map(
            ({ href, label, download, badge }) =>
              `<li><a href="${escapeHtml(href)}"${download ? " download" : ""}>${escapeHtml(label)}${badge ? ` <span class="footer-badge">${escapeHtml(badge)}</span>` : ""}</a></li>`,
          )
          .join("")}
      </ul>
    </nav>
  `;
}

/** A link to the page in the other language; main.ts swaps the page in place when it can. */
function languageLink(
  ctx: ShellContext,
  dict: TranslationKeys,
  where: string,
  size: number,
): string {
  const otherLang = ctx.lang === "ar" ? "en" : "ar";
  const className = where === "header" ? "utility-btn" : "footer-lang";
  const href = ctx.page === "legal" ? legalPath(otherLang) : homePath(otherLang);
  return `
    <a class="${className}" href="${href}" hreflang="${otherLang}" lang="${otherLang}" data-lang-switch="${where}">
      ${icon(where === "header" ? "languages" : "globe", size)}
      <span>${escapeHtml(dict.toggleLang)}</span>
    </a>
  `;
}

export function renderHeader(ctx: ShellContext, dict: TranslationKeys): string {
  // On the legal page the section links lead back to the catalogue page.
  const section = ctx.page === "legal" ? homePath(ctx.lang) : "";
  return `
    <header class="site-header">
      <div class="container header-inner">
        <a href="${homePath(ctx.lang)}" class="site-logo" aria-label="${escapeHtml(dict.productName)}">${lockup(92, 36)}</a>
        <nav id="site-nav" class="site-nav" aria-label="${escapeHtml(dict.navLabel)}">
          <ul class="nav-list">
            <li><a class="nav-link" href="${section}#catalogue">${escapeHtml(dict.navCatalogue)}</a></li>
            <li><a class="nav-link" href="${section}#get-started">${escapeHtml(dict.navGetStarted)}</a></li>
            <li><a class="nav-link" href="${REPO_URL}">${escapeHtml(dict.navGithub)}</a></li>
            <li><a class="nav-link" href="${SAQR_TECH_ORIGIN}/${ctx.lang}/">${escapeHtml(dict.navSaqrTech)}</a></li>
          </ul>
        </nav>
        <div class="header-utility">
          ${languageLink(ctx, dict, "header", 18)}
          <button
            type="button"
            class="utility-btn theme-btn"
            id="btn-theme"
            aria-label="${escapeHtml(dict.toggleTheme)}"
            aria-pressed="${ctx.dark}"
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

/**
 * The first screen does the main task (owner, 2026-12-16, "Task first" in
 * .github/CONTRIBUTING.md): the name, one line, the licence and the ZIP, then
 * the search straight under it. The facts and the showcase come after the
 * catalogue, in renderSet; the source is in the header and the footer.
 */
function renderHero(ctx: ShellContext, dict: TranslationKeys): string {
  return `
    <section class="hero band-ink" aria-labelledby="hero-title">
      <div class="container">
        <p class="eyebrow hero-by"><a href="${SAQR_TECH_ORIGIN}/${ctx.lang}/">${escapeHtml(dict.heroBy)}</a></p>
        <h1 id="hero-title" class="hero-headline">${escapeHtml(dict.productName)}</h1>
        <p class="hero-sub">${escapeHtml(dict.heroLine)}</p>
        <div class="hero-actions">
          <a class="btn-secondary" href="${ZIP_PATH}" download>
            ${icon("download", 18)}
            <span>${escapeHtml(dict.downloadAll)}</span>
          </a>
          <a class="arrow-link hero-link" href="${legalPath(ctx.lang)}#license">
            ${icon("scale", 16)}
            <span>${escapeHtml(dict.factLicense)}: <span dir="ltr">${escapeHtml(dict.factLicenseValue)}</span></span>
          </a>
        </div>
      </div>
    </section>
  `;
}

/** The set in numbers and a sample of it, for whoever scrolls past the catalogue. */
function renderSet(ctx: ShellContext, dict: TranslationKeys): string {
  const facts: [string, string][] = [
    [dict.factIcons, formatNumber(ctx.total, ctx.lang)],
    [dict.factCategories, formatNumber(ctx.categories.length, ctx.lang)],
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
    <section class="section band-ink set-band" aria-labelledby="set-title">
      <div class="container">
        <div class="set-grid">
          <div>
            <h2 id="set-title" class="section-title">${escapeHtml(dict.factsLabel)}</h2>
            <dl class="hero-facts">
              ${facts
                .map(
                  ([label, value]) =>
                    `<div class="hero-fact"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`,
                )
                .join("")}
            </dl>
          </div>
          <div class="hero-showcase" role="img" aria-label="${escapeHtml(dict.showcaseLabel)}">${showcase}</div>
        </div>
      </div>
    </section>
  `;
}

function renderGetStarted(dict: TranslationKeys): string {
  const cdnSnippet = `<link rel="stylesheet" href="${ICONS_ORIGIN}/generated/saqr-icons.css">\n<i class="saqr-icon saqr-icon-search" aria-hidden="true"></i>`;
  const zipSnippet = `curl -L "${ICONS_ORIGIN}/generated/saqr-icons-all.zip" -o saqr-icons-all.zip`;
  const spriteSnippet = `<svg width="24" height="24" aria-hidden="true">\n  <use href="/saqr-sprite.svg#saqr-search"></use>\n</svg>`;
  return `
    <section class="section" id="get-started" aria-labelledby="start-title">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">${escapeHtml(dict.startEyebrow)}</p>
            <h2 id="start-title" class="section-title">${escapeHtml(dict.startTitle)}</h2>
          </div>
        </div>
        <div class="tile-grid">
          <article class="tile">
            <span class="tile-icon">${icon("code", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.cdnTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.cdnDesc)}</p>
            <pre class="code-box" tabindex="0"><code>${escapeHtml(cdnSnippet)}</code></pre>
          </article>
          <article class="tile">
            <span class="tile-icon">${icon("file-archive", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.zipTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.zipDesc)}</p>
            <pre class="code-box" tabindex="0"><code>${escapeHtml(zipSnippet)}</code></pre>
            <a class="arrow-link" href="${ZIP_PATH}" download>
              ${escapeHtml(dict.zipLink)} ${icon("arrow-right", 16, "arrow")}
            </a>
          </article>
          <article class="tile">
            <span class="tile-icon">${icon("layers", 24)}</span>
            <h3 class="tile-title">${escapeHtml(dict.spriteTitle)}</h3>
            <p class="tile-text">${escapeHtml(dict.spriteDesc)}</p>
            <pre class="code-box" tabindex="0"><code>${escapeHtml(spriteSnippet)}</code></pre>
            <a class="arrow-link" href="${SPRITE_PATH}" download>
              ${escapeHtml(dict.spriteLink)} ${icon("arrow-right", 16, "arrow")}
            </a>
          </article>
        </div>
      </div>
    </section>
  `;
}

function renderCatalogue(ctx: ShellContext, dict: TranslationKeys): string {
  const categoryOptions = [
    { id: "all", name: dict.allCategories, count: ctx.total },
    ...ctx.categories.map((category) => ({
      ...category,
      name: categoryName(category.id, category.name, ctx.lang),
    })),
  ];
  return `
    <section class="section catalogue" id="catalogue" aria-labelledby="catalogue-title">
      <div class="container">
        <h2 id="catalogue-title" class="sr-only">${escapeHtml(dict.catalogueTitle)}</h2>
        <p class="catalogue-noscript">
          ${escapeHtml(dict.noScript)}
          <a class="arrow-link" href="${ZIP_PATH}" download>${escapeHtml(dict.zipLink)} ${icon("arrow-right", 16, "arrow")}</a>
        </p>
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
                      aria-pressed="${ctx.category === category.id}"
                    >
                      <span>${escapeHtml(category.name)}</span>
                      <span class="category-count">${formatNumber(category.count, ctx.lang)}</span>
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
                  value="${escapeHtml(ctx.query)}"
                />
                <kbd class="search-kbd" aria-hidden="true"${ctx.shortcutOn ? "" : " hidden"}>/</kbd>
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
                        `<option value="${escapeHtml(category.id)}"${ctx.category === category.id ? " selected" : ""}>${escapeHtml(category.name)} (${formatNumber(category.count, ctx.lang)})</option>`,
                    )
                    .join("")}
                </select>
              </label>
            </div>
            <div class="results-bar">
              <p class="results-count" id="results-count" aria-live="polite">${escapeHtml(dict.loadingIcons)}</p>
              <p class="results-hint">${escapeHtml(dict.catalogueLead)}</p>
            </div>
            <div class="icon-grid" id="icon-grid" aria-busy="true"></div>
            <p class="sr-only" id="grid-status" role="status" aria-live="polite"></p>
            <button type="button" class="btn-secondary retry-btn" id="retry-btn" hidden>${escapeHtml(dict.retry)}</button>
            <div class="empty-state" id="empty-state" hidden>
              <p>${escapeHtml(dict.emptyDesc)}</p>
              <div class="empty-actions">
                <button type="button" class="btn-secondary" id="clear-filters-btn">${escapeHtml(dict.clearFilters)}</button>
                <a class="arrow-link" href="${COMMUNITY_ORIGIN}/${ctx.lang}/forum/icons?kind=idea">
                  ${escapeHtml(dict.askForIcon)} ${icon("arrow-right", 16, "arrow")}
                </a>
              </div>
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

export function renderFooter(ctx: ShellContext, dict: TranslationKeys): string {
  const site = `${SAQR_TECH_ORIGIN}/${ctx.lang}`;
  const community = `${COMMUNITY_ORIGIN}/${ctx.lang}`;
  const legal = legalPath(ctx.lang);
  const catalogue = ctx.page === "legal" ? `${homePath(ctx.lang)}#catalogue` : "#catalogue";
  const copyright = dict.copyright
    .replace("{year}", formatNumber(new Date().getFullYear(), ctx.lang, false))
    .replace("{operator}", OPERATOR[ctx.lang]);
  const [shortcutBefore = "", shortcutAfter = ""] = dict.shortcutToggle.split("{key}");
  // The search shortcut is a setting of the catalogue; the legal page has no search.
  const shortcut =
    ctx.page === "legal"
      ? ""
      : `
            <label class="shortcut-toggle">
              <input type="checkbox" id="shortcut-toggle"${ctx.shortcutOn ? " checked" : ""} />
              <span>${escapeHtml(shortcutBefore)}<kbd dir="ltr">/</kbd>${escapeHtml(shortcutAfter)}</span>
            </label>`;
  // The same columns as the Saqr Tech site's footer (Products, Company,
  // Legal) after the set's own, and both addresses under the description.
  return `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="${homePath(ctx.lang)}" class="footer-logo" aria-label="${escapeHtml(dict.productName)}">${lockup(120, 47)}</a>
            <p>${escapeHtml(dict.footerDesc)}</p>
            <ul class="footer-contact">
              <li><a class="footer-email" href="mailto:${CONTACT_EMAIL}">${icon("mail", 16)}<span dir="ltr">${CONTACT_EMAIL}</span></a></li>
              <li><a class="footer-email" href="mailto:${SECURITY_EMAIL}">${icon("shield", 16)}<span dir="ltr">${SECURITY_EMAIL}</span></a></li>
            </ul>
          </div>
          ${footerColumn("footer-icons", dict.footerIcons, [
            { href: catalogue, label: dict.navCatalogue },
            { href: ZIP_PATH, label: dict.linkZip, download: true },
            { href: REPO_URL, label: dict.linkRepo },
            { href: `${REPO_URL}/issues`, label: dict.linkIssues },
            { href: `${community}/forum/icons?kind=idea`, label: dict.askForIcon },
          ])}
          ${footerColumn("footer-products", dict.footerProducts, [
            { href: `${PRODUCTS.wasl}/`, label: dict.productWasl, badge: dict.badgeBeta },
            { href: `${PRODUCTS.nour}/`, label: dict.productNour },
            { href: `${PRODUCTS.sadim}/`, label: dict.productSadim, badge: dict.badgeBeta },
            { href: `${PRODUCTS.sshield}/`, label: dict.productSshield },
          ])}
          ${footerColumn("footer-company", dict.footerCompany, [
            { href: `${site}/company/`, label: dict.linkAbout },
            { href: `${site}/research/`, label: dict.linkResearch },
            { href: `${site}/news/`, label: dict.linkNews },
            { href: `${site}/company/contact/`, label: dict.linkContact },
            { href: `${community}/help/icons`, label: dict.linkHelpCentre },
            { href: `${community}/forum/icons`, label: dict.linkCommunity },
          ])}
          ${footerColumn("footer-legal", dict.footerLegal, [
            { href: `${legal}#license`, label: dict.linkLicense },
            { href: `${legal}#privacy`, label: dict.linkPrivacy },
            { href: `${legal}#trademarks`, label: dict.linkTrademarks },
            { href: `${legal}#security`, label: dict.linkSecurity },
          ])}
        </div>
        <div class="footer-bottom">
          <p>${escapeHtml(copyright)}</p>
          <div class="footer-settings">${shortcut}
            ${languageLink(ctx, dict, "footer", 16)}
          </div>
        </div>
      </div>
    </footer>
  `;
}

/** The inner HTML of #app, without the icon grid, which needs the catalogue. */
export function renderShellMarkup(ctx: ShellContext): string {
  const dict = dictionary(ctx.lang);
  return `
    <a class="skip-link" href="#catalogue">${escapeHtml(dict.skipLink)}</a>
    ${renderHeader(ctx, dict)}
    <main id="main-content">
      ${renderHero(ctx, dict)}
      ${renderCatalogue(ctx, dict)}
      ${renderSet(ctx, dict)}
      ${renderGetStarted(dict)}
    </main>
    ${renderFooter(ctx, dict)}
    <div class="modal-backdrop" id="icon-modal-backdrop" hidden></div>
  `;
}
