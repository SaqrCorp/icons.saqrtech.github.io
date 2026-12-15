import { type CatalogueIcon, type PreviewBg, type SnippetKind, state } from "./app-state.js";
import { ICONS_ORIGIN } from "./constants.js";
import { categoryName } from "./i18n/categories.js";
import type { TranslationKeys } from "./i18n/en.js";
import { formatNumber } from "./shell.js";
import { buildSvgMarkup, escapeHtml, icon as spriteIcon, syncUrl } from "./utils.js";

type TranslationGetter = () => TranslationKeys;

function sizeText(dict: TranslationKeys): string {
  return dict.sizeValue.replace("{n}", formatNumber(state.previewSize, state.lang));
}

function strokeText(): string {
  return formatNumber(state.previewStroke, state.lang);
}

let statusTimer = 0;

/**
 * Copies text and says so twice: the button reads "Copied" for a moment, and
 * the dialog's status region, there before any message, tells a screen reader
 * what was copied without moving focus (WCAG 4.1.3).
 */
async function copyText(
  text: string,
  button: HTMLElement,
  dict: TranslationKeys,
  copiedMessage: string,
): Promise<boolean> {
  // Kept on the button, so a second click while "Copied" shows does not make
  // "Copied" the label it returns to.
  const original = button.dataset.label ?? button.textContent ?? "";
  button.dataset.label = original;
  let copied = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    copied = false;
  }
  button.textContent = copied ? dict.copied : dict.copyFailed;
  window.setTimeout(() => {
    button.textContent = original;
  }, 1500);
  const status = document.querySelector<HTMLElement>("#copy-status");
  if (status) {
    // Emptied first, so the same message is read again on a second copy.
    status.textContent = "";
    window.clearTimeout(statusTimer);
    window.setTimeout(() => {
      status.textContent = copied ? copiedMessage : dict.copyFailedHelp;
    }, 50);
    statusTimer = window.setTimeout(() => {
      status.textContent = "";
    }, 5000);
  }
  return copied;
}

function downloadIconSvg(icon: CatalogueIcon): void {
  const svg = buildSvgMarkup(icon, state.previewSize, state.previewStroke, state.previewColor);
  const blob = new Blob([`${svg}\n`], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${icon.id}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** The SVG as JSX: one element per line, attribute names in camelCase. */
function svgToJsx(svg: string): string {
  return svg
    .replace("<svg ", '<svg aria-hidden="true" ')
    .replace(
      / ((?!aria-|data-)[a-z]+(?:-[a-z]+)+)=/g,
      (_, name: string) =>
        ` ${name.replace(/-([a-z])/g, (__, letter: string) => letter.toUpperCase())}=`,
    )
    .replace(/></g, ">\n  <")
    .replace(/\n {2}<\/svg>$/, "\n</svg>");
}

function getUsageSnippets(icon: CatalogueIcon): Record<SnippetKind, string> {
  const cssIcon = `<i class="saqr-icon saqr-icon-${icon.id}" aria-hidden="true"></i>`;
  return {
    jsx: svgToJsx(buildSvgMarkup(icon, state.previewSize, state.previewStroke, state.previewColor)),
    css: cssIcon,
    cdn: `<link rel="stylesheet" href="${ICONS_ORIGIN}/generated/saqr-icons.css">\n${cssIcon}`,
    sprite: `<svg width="${state.previewSize}" height="${state.previewSize}" aria-hidden="true">\n  <use href="/saqr-sprite.svg#saqr-${icon.id}"></use>\n</svg>`,
  };
}

function isSnippetKind(value: string | undefined): value is SnippetKind {
  return value === "css" || value === "cdn" || value === "sprite" || value === "jsx";
}

/** "rgb(20, 23, 29)" to "#14171d", for the color input, which takes hex only. */
function rgbToHex(rgb: string): string {
  const parts = rgb.match(/\d+/g)?.slice(0, 3) ?? [];
  if (parts.length < 3) return "#14171d";
  return `#${parts.map((part) => Number(part).toString(16).padStart(2, "0")).join("")}`;
}

/**
 * With no color picked the icon draws in currentColor, the preview's text
 * color, so the swatch shows that color and the label says where it comes from.
 */
function syncColorControl(root: HTMLElement, dict: TranslationKeys): void {
  const label = root.querySelector<HTMLElement>("#color-val");
  if (label) label.textContent = state.previewColor || dict.colorInherit;
  const input = root.querySelector<HTMLInputElement>("#ctrl-color");
  const preview = root.querySelector<HTMLElement>("#preview-box");
  if (input && preview && !state.previewColor)
    input.value = rgbToHex(getComputedStyle(preview).color);
}

function isPreviewBg(value: string | undefined): value is PreviewBg {
  return value === "light" || value === "dark" || value === "gold";
}

function updateModalOutput(root: HTMLElement, icon: CatalogueIcon, dict: TranslationKeys): void {
  const svgCode = buildSvgMarkup(icon, state.previewSize, state.previewStroke, state.previewColor);
  const preview = root.querySelector<HTMLElement>("#preview-box");
  if (preview) preview.innerHTML = svgCode;

  const svgSource = root.querySelector<HTMLElement>("#svg-source-code");
  if (svgSource) svgSource.textContent = svgCode;

  const sizeValue = root.querySelector<HTMLElement>("#size-val");
  if (sizeValue) sizeValue.textContent = sizeText(dict);

  const strokeValue = root.querySelector<HTMLElement>("#stroke-val");
  if (strokeValue) strokeValue.textContent = strokeText();

  const usageSource = root.querySelector<HTMLElement>("#usage-source");
  const snippets = getUsageSnippets(icon);
  if (usageSource) usageSource.textContent = snippets[state.activeSnippet];
  syncColorControl(root, dict);
}

export function renderModal(root: HTMLElement, getTranslation: TranslationGetter): void {
  const backdrop = root.querySelector<HTMLElement>("#icon-modal-backdrop");
  if (!backdrop) return;

  const icon = state.selectedIcon;
  if (!icon) {
    backdrop.hidden = true;
    backdrop.classList.remove("modal-entering", "modal-leaving");
    document.body.classList.remove("modal-open");
    return;
  }

  const dict = getTranslation();
  const wasHidden = backdrop.hidden;
  const snippets = getUsageSnippets(icon);
  const snippetTitles: Record<SnippetKind, string> = {
    css: dict.cssFontUsage,
    cdn: dict.cdnUsage,
    sprite: dict.spriteUsage,
    jsx: dict.jsxUsage,
  };
  const activeSnippet = snippets[state.activeSnippet] ? state.activeSnippet : "cdn";
  state.activeSnippet = activeSnippet;
  const svgCode = buildSvgMarkup(icon, state.previewSize, state.previewStroke, state.previewColor);
  const cpHex = icon.codepoint ? `\\${icon.codepoint.toString(16)}` : "";
  const category =
    state.catalogue?.categories.find((item) => item.id === icon.category)?.name ?? icon.category;

  backdrop.hidden = false;
  document.body.classList.add("modal-open");
  backdrop.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-icon-title">
      <div class="modal-header">
        <div>
          <h2 id="modal-icon-title" class="modal-title">${escapeHtml(icon.name)}</h2>
          <div class="modal-meta modal-id">
            <code>${escapeHtml(icon.id)}</code>
            <button type="button" class="chip meta-copy" id="btn-copy-id">${spriteIcon("copy", 14)}<span>${escapeHtml(dict.copyId)}</span></button>
          </div>
          <p class="modal-meta">
            ${escapeHtml(categoryName(icon.category, category, state.lang))}${cpHex ? ` · ${escapeHtml(dict.codepointLabel)} <code dir="ltr">${escapeHtml(cpHex)}</code>` : ""}
          </p>
        </div>
        <button type="button" class="modal-close" id="modal-close-btn" aria-label="${escapeHtml(dict.closeModal)}">${spriteIcon("x", 18)}</button>
      </div>

      <div class="tag-list">
        ${icon.tags.map((tag) => `<span class="tag-item">${escapeHtml(tag)}</span>`).join("")}
      </div>

      <div class="preview-layout">
        <div class="preview-box" data-bg="${state.previewBg}" id="preview-box">
          ${buildSvgMarkup(icon, state.previewSize, state.previewStroke, state.previewColor)}
        </div>
        <div class="controls-grid">
          <label class="control-row">
            <span>${escapeHtml(dict.sizeLabel)}: <strong id="size-val">${escapeHtml(sizeText(dict))}</strong></span>
            <input type="range" id="ctrl-size" min="16" max="96" step="4" value="${state.previewSize}" />
          </label>
          <label class="control-row">
            <span>${escapeHtml(dict.strokeLabel)}: <strong id="stroke-val">${escapeHtml(strokeText())}</strong></span>
            <input type="range" id="ctrl-stroke" min="1" max="3" step="0.25" value="${state.previewStroke}" />
          </label>
          <label class="control-row">
            <span>${escapeHtml(dict.colorLabel)}: <strong id="color-val">${escapeHtml(state.previewColor || dict.colorInherit)}</strong></span>
            <input class="color-input" type="color" id="ctrl-color" value="${state.previewColor || "#14171d"}" />
          </label>
          <div class="control-row">
            <span>${escapeHtml(dict.bgLabel)}</span>
            <div class="bg-options">
              <button type="button" class="chip bg-opt" data-bg="light" aria-pressed="${state.previewBg === "light"}">${escapeHtml(dict.bgLight)}</button>
              <button type="button" class="chip bg-opt" data-bg="dark" aria-pressed="${state.previewBg === "dark"}">${escapeHtml(dict.bgDark)}</button>
              <button type="button" class="chip bg-opt" data-bg="gold" aria-pressed="${state.previewBg === "gold"}">${escapeHtml(dict.bgGold)}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="action-row">
        <button type="button" class="btn-primary" id="btn-copy-svg">${escapeHtml(dict.copySvg)}</button>
        <button type="button" class="btn-secondary" id="btn-download-svg">${escapeHtml(dict.downloadSvg)}</button>
      </div>

      <div class="snippet-block">
        <div class="snippet-header">
          <h3 id="snippet-title">${escapeHtml(snippetTitles[activeSnippet])}</h3>
          <button type="button" class="chip snippet-copy" id="btn-copy-snippet">${escapeHtml(dict.copyBtn)}</button>
        </div>
        <div class="snippet-tabs" role="tablist" aria-labelledby="snippet-title">
          <button type="button" id="tab-cdn" class="snippet-tab" role="tab" aria-selected="${activeSnippet === "cdn"}" aria-controls="usage-panel" tabindex="${activeSnippet === "cdn" ? "0" : "-1"}" data-snippet="cdn">CDN</button>
          <button type="button" id="tab-css" class="snippet-tab" role="tab" aria-selected="${activeSnippet === "css"}" aria-controls="usage-panel" tabindex="${activeSnippet === "css" ? "0" : "-1"}" data-snippet="css">CSS</button>
          <button type="button" id="tab-sprite" class="snippet-tab" role="tab" aria-selected="${activeSnippet === "sprite"}" aria-controls="usage-panel" tabindex="${activeSnippet === "sprite" ? "0" : "-1"}" data-snippet="sprite">${escapeHtml(dict.spriteTab)}</button>
          <button type="button" id="tab-jsx" class="snippet-tab" role="tab" aria-selected="${activeSnippet === "jsx"}" aria-controls="usage-panel" tabindex="${activeSnippet === "jsx" ? "0" : "-1"}" data-snippet="jsx">JSX</button>
        </div>
        <div class="snippet-panel" id="usage-panel" role="tabpanel" aria-labelledby="tab-${activeSnippet}" tabindex="0">
          <pre class="code-box"><code id="usage-source">${escapeHtml(snippets[activeSnippet])}</code></pre>
        </div>
      </div>

      <details class="source-details">
        <summary class="source-summary">${escapeHtml(dict.svgSource)}</summary>
        <div class="source-content">
          <div class="snippet-header">
            <span class="source-meta">${escapeHtml(icon.id)}.svg</span>
            <button type="button" class="chip snippet-copy" id="btn-copy-svg-source">${escapeHtml(dict.copyBtn)}</button>
          </div>
          <pre class="code-box" tabindex="0"><code id="svg-source-code">${escapeHtml(svgCode)}</code></pre>
        </div>
      </details>

      <p class="modal-meta">${escapeHtml(dict.licenseNotice)}</p>
      <p class="sr-only" id="copy-status" role="status" aria-live="polite"></p>
    </div>
  `;

  if (wasHidden) {
    backdrop.classList.add("modal-entering");
    backdrop
      .querySelector(".modal-dialog")
      ?.addEventListener("animationend", () => backdrop.classList.remove("modal-entering"), {
        once: true,
      });
  }

  syncColorControl(backdrop, dict);

  const closeBtn = backdrop.querySelector<HTMLButtonElement>("#modal-close-btn");
  closeBtn?.focus();
  closeBtn?.addEventListener("click", () => closeModal(root, getTranslation));

  backdrop.querySelector<HTMLInputElement>("#ctrl-size")?.addEventListener("input", (event) => {
    state.previewSize = Number((event.target as HTMLInputElement).value);
    updateModalOutput(root, icon, dict);
  });
  backdrop.querySelector<HTMLInputElement>("#ctrl-stroke")?.addEventListener("input", (event) => {
    state.previewStroke = Number((event.target as HTMLInputElement).value);
    updateModalOutput(root, icon, dict);
  });
  backdrop.querySelector<HTMLInputElement>("#ctrl-color")?.addEventListener("input", (event) => {
    state.previewColor = (event.target as HTMLInputElement).value;
    updateModalOutput(root, icon, dict);
  });
  const previewBox = backdrop.querySelector<HTMLElement>("#preview-box");
  for (const bgButton of backdrop.querySelectorAll<HTMLButtonElement>(".bg-opt")) {
    bgButton.addEventListener("click", () => {
      if (!isPreviewBg(bgButton.dataset.bg)) return;
      state.previewBg = bgButton.dataset.bg;
      if (previewBox) previewBox.dataset.bg = state.previewBg;
      for (const option of backdrop.querySelectorAll<HTMLButtonElement>(".bg-opt")) {
        option.setAttribute("aria-pressed", String(option === bgButton));
      }
      syncColorControl(backdrop, dict);
    });
  }

  const copyCurrentSvg = (button: HTMLButtonElement) => {
    const currentSvg = buildSvgMarkup(
      icon,
      state.previewSize,
      state.previewStroke,
      state.previewColor,
    );
    void copyText(currentSvg, button, dict, dict.svgCopied).then((copied) => {
      // The code is then on screen to select by hand.
      if (!copied)
        backdrop.querySelector<HTMLDetailsElement>(".source-details")?.setAttribute("open", "");
    });
  };
  backdrop.querySelector<HTMLButtonElement>("#btn-copy-svg")?.addEventListener("click", (event) => {
    copyCurrentSvg(event.currentTarget as HTMLButtonElement);
  });
  backdrop
    .querySelector<HTMLButtonElement>("#btn-copy-svg-source")
    ?.addEventListener("click", (event) => {
      copyCurrentSvg(event.currentTarget as HTMLButtonElement);
    });
  backdrop.querySelector<HTMLButtonElement>("#btn-copy-id")?.addEventListener("click", (event) => {
    const button = event.currentTarget as HTMLButtonElement;
    const label = button.querySelector("span");
    if (label) void copyText(icon.id, label, dict, dict.idCopied);
  });
  backdrop.querySelector<HTMLButtonElement>("#btn-download-svg")?.addEventListener("click", () => {
    downloadIconSvg(icon);
  });

  const snippetTabs = Array.from(backdrop.querySelectorAll<HTMLButtonElement>(".snippet-tab"));
  for (const tab of snippetTabs) {
    tab.addEventListener("click", () => {
      const kind = tab.dataset.snippet;
      if (!isSnippetKind(kind)) return;
      state.activeSnippet = kind;
      for (const item of snippetTabs) {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
      }
      const panel = backdrop.querySelector<HTMLElement>("#usage-panel");
      panel?.setAttribute("aria-labelledby", tab.id);
      const title = backdrop.querySelector<HTMLElement>("#snippet-title");
      if (title) title.textContent = snippetTitles[kind];
      const source = backdrop.querySelector<HTMLElement>("#usage-source");
      if (source) source.textContent = getUsageSnippets(icon)[kind];
      const copyButton = backdrop.querySelector<HTMLButtonElement>("#btn-copy-snippet");
      if (copyButton) copyButton.textContent = dict.copyBtn;
    });
    tab.addEventListener("keydown", (event) => {
      const currentIndex = snippetTabs.indexOf(tab);
      // The arrows follow reading direction: in Arabic, ArrowLeft is the next tab.
      const rtl = getComputedStyle(tab).direction === "rtl";
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      let nextIndex = currentIndex;
      if (event.key === forward) nextIndex = (currentIndex + 1) % snippetTabs.length;
      else if (event.key === back) {
        nextIndex = (currentIndex - 1 + snippetTabs.length) % snippetTabs.length;
      } else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = snippetTabs.length - 1;
      else return;
      event.preventDefault();
      snippetTabs[nextIndex]?.focus();
      snippetTabs[nextIndex]?.click();
    });
  }

  backdrop
    .querySelector<HTMLButtonElement>("#btn-copy-snippet")
    ?.addEventListener("click", (event) => {
      void copyText(
        getUsageSnippets(icon)[state.activeSnippet],
        event.currentTarget as HTMLButtonElement,
        dict,
        dict.codeCopied,
      );
    });

  backdrop.querySelector<HTMLElement>(".modal-dialog")?.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      backdrop.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]',
      ),
    ).filter((element) => !element.closest("details:not([open])"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

export function closeModal(root: HTMLElement, getTranslation: TranslationGetter): void {
  const backdrop = root.querySelector<HTMLElement>("#icon-modal-backdrop");
  if (!backdrop || backdrop.hidden || backdrop.classList.contains("modal-leaving")) return;

  const finishClosing = () => {
    state.selectedIcon = null;
    syncUrl();
    renderModal(root, getTranslation);
    if (state.lastFocused?.isConnected) state.lastFocused.focus();
    state.lastFocused = null;
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishClosing();
    return;
  }

  const dialog = backdrop.querySelector<HTMLElement>(".modal-dialog");
  if (!dialog) {
    finishClosing();
    return;
  }

  backdrop.classList.remove("modal-entering");
  backdrop.classList.add("modal-leaving");
  dialog.addEventListener(
    "animationend",
    () => {
      if (backdrop.classList.contains("modal-leaving")) finishClosing();
    },
    { once: true },
  );
}
