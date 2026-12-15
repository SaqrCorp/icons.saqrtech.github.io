/**
 * The legal page, /legal/ and /ar/legal/: the licences and how to credit
 * them, privacy, trademarks, security and contact. The build writes it into
 * legal/index.html and ar/legal/index.html (vite.config.ts), with the same
 * header and footer as the catalogue; legal-page.ts only binds the header.
 * NOTICE, docs/TRADEMARKS.md and .github/SECURITY.md are the texts it sums up;
 * change this page with them.
 */
import type { Lang } from "./app-state.js";
import { CONTACT_EMAIL, ICONS_ORIGIN, OPERATOR, REPO_URL, SECURITY_EMAIL } from "./constants.js";
import { dictionary, renderFooter, renderHeader } from "./shell.js";
import { escapeHtml } from "./utils.js";

/** The day the page last changed in substance. */
export const LEGAL_UPDATED = "2026-12-15";

function link(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
}

/** A string with {name} placeholders, escaped, then each placeholder replaced with its HTML. */
function fill(text: string, parts: Record<string, string>): string {
  return escapeHtml(text).replace(/\{(\w+)\}/g, (match, key: string) => parts[key] ?? match);
}

function formatDate(iso: string, lang: Lang): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The inner HTML of #app on the legal page. */
export function renderLegalMarkup(lang: Lang): string {
  const dict = dictionary(lang);
  const ctx = {
    lang,
    total: 0,
    categories: [],
    category: "all",
    query: "",
    dark: false,
    shortcutOn: false,
    page: "legal" as const,
  };
  const file = (name: string) => link(`${REPO_URL}/blob/main/${name}`, name);
  const mail = (address: string) => `<a href="mailto:${address}" dir="ltr">${address}</a>`;
  const host = `<strong dir="ltr">${escapeHtml(new URL(ICONS_ORIGIN).host)}</strong>`;
  const sections: [string, string][] = [
    ["license", dict.legalLicenseTitle],
    ["privacy", dict.legalPrivacyTitle],
    ["trademarks", dict.legalTrademarksTitle],
    ["security", dict.legalSecurityTitle],
    ["contact", dict.legalContactTitle],
  ];
  const rows: [string, string][] = [
    [dict.legalRowIcons, dict.legalRowIconsValue],
    [dict.legalRowChanges, dict.legalRowChangesValue],
    [dict.legalRowCode, dict.legalRowCodeValue],
    [dict.legalRowMarks, dict.legalRowMarksValue],
  ];
  // Each address is isolated left to right, so in Arabic its slash and
  // parenthesis stay where they are typed.
  const credit = escapeHtml(dict.legalAttribution.replace("{icons}", `${ICONS_ORIGIN}/`)).replace(
    /https:\/\/[^\s)]+/g,
    (url) => `<bdi dir="ltr">${url}</bdi>`,
  );
  const updated = `<time datetime="${LEGAL_UPDATED}">${escapeHtml(formatDate(LEGAL_UPDATED, lang))}</time>`;

  return `
    <a class="skip-link" href="#main-content">${escapeHtml(dict.skipLink)}</a>
    ${renderHeader(ctx, dict)}
    <main id="main-content" class="section legal">
      <div class="container legal-layout">
        <header class="legal-head">
          <h1 class="section-title legal-title">${escapeHtml(dict.legalTitle)}</h1>
          <p class="section-lead">${escapeHtml(dict.legalLead)}</p>
          <p class="legal-updated">${fill(dict.legalUpdated, { date: updated })}</p>
        </header>
        <nav class="legal-toc" aria-labelledby="legal-toc-title">
          <h2 id="legal-toc-title" class="legal-toc-title">${escapeHtml(dict.legalTocLabel)}</h2>
          <ul>
            ${sections.map(([id, title]) => `<li><a href="#${id}">${escapeHtml(title)}</a></li>`).join("")}
          </ul>
        </nav>
        <div class="legal-body">
          <section id="license" aria-labelledby="license-title">
            <h2 id="license-title">${escapeHtml(dict.legalLicenseTitle)}</h2>
            <p>${fill(dict.legalLicenseIntro, { notice: file("NOTICE") })}</p>
            <table class="legal-table">
              <thead><tr><th scope="col">${escapeHtml(dict.legalPartLabel)}</th><th scope="col">${escapeHtml(dict.legalTermsLabel)}</th></tr></thead>
              <tbody>
                ${rows.map(([part, terms]) => `<tr><th scope="row">${escapeHtml(part)}</th><td>${escapeHtml(terms)}</td></tr>`).join("")}
              </tbody>
            </table>
            <h3>${escapeHtml(dict.legalCreditTitle)}</h3>
            <p>${escapeHtml(dict.legalCreditText)}</p>
            <blockquote class="legal-credit"><p>${credit}</p></blockquote>
            <p>${fill(dict.legalFiles, {
              lucide: file("LICENSE-LUCIDE"),
              ccby: file("LICENSE-CC-BY-4.0"),
              mit: file("LICENSE-MIT"),
              notice: file("NOTICE"),
            })}</p>
          </section>
          <section id="privacy" aria-labelledby="privacy-title">
            <h2 id="privacy-title">${escapeHtml(dict.legalPrivacyTitle)}</h2>
            <p>${fill(dict.legalPrivacy1, { host })}</p>
            <p>${escapeHtml(dict.legalPrivacy2)}</p>
            <p>${escapeHtml(dict.legalPrivacy3)}</p>
            <p>${fill(dict.legalPrivacy4, {
              cloudflare: link(
                "https://www.cloudflare.com/privacypolicy/",
                dict.legalPrivacyCloudflare,
              ),
            })}</p>
            <p>${fill(dict.legalPrivacy5, { hello: mail(CONTACT_EMAIL) })}</p>
            <p>${fill(dict.legalPrivacy6, { operator: escapeHtml(OPERATOR[lang]) })}</p>
          </section>
          <section id="trademarks" aria-labelledby="trademarks-title">
            <h2 id="trademarks-title">${escapeHtml(dict.legalTrademarksTitle)}</h2>
            <p>${fill(dict.legalTrademarks, {
              policy: link(`${REPO_URL}/blob/main/docs/TRADEMARKS.md`, dict.legalTrademarksPolicy),
            })}</p>
          </section>
          <section id="security" aria-labelledby="security-title">
            <h2 id="security-title">${escapeHtml(dict.legalSecurityTitle)}</h2>
            <p>${fill(dict.legalSecurity, {
              github: link(`${REPO_URL}/security/advisories/new`, dict.legalSecurityGithub),
              security: mail(SECURITY_EMAIL),
              securitytxt: `<a href="/.well-known/security.txt" dir="ltr">security.txt</a>`,
              policy: link(`${REPO_URL}/security/policy`, dict.legalSecurityPolicy),
            })}</p>
          </section>
          <section id="contact" aria-labelledby="contact-title">
            <h2 id="contact-title">${escapeHtml(dict.legalContactTitle)}</h2>
            <p>${fill(dict.legalContact, { hello: mail(CONTACT_EMAIL) })}</p>
          </section>
        </div>
      </div>
    </main>
    ${renderFooter(ctx, dict)}
  `;
}
