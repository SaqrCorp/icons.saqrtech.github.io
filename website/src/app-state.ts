export interface CatalogueIcon {
  id: string;
  name: string;
  category: string;
  tags: string[];
  style: string;
  codepoint: number;
  body: string;
}

export interface CatalogueCategory {
  id: string;
  name: string;
  count: number;
}

export interface CatalogueData {
  version: string;
  total: number;
  categories: CatalogueCategory[];
  icons: CatalogueIcon[];
}

export type Lang = "en" | "ar";
export type PreviewBg = "light" | "dark" | "gold";
export type SnippetKind = "css" | "cdn" | "sprite" | "jsx";

export const PAGE_SIZE = 120;

export const state = {
  lang: "en" as Lang,
  query: "",
  category: "all",
  limit: PAGE_SIZE,
  selectedIcon: null as CatalogueIcon | null,
  previewSize: 48,
  previewStroke: 1.75,
  previewColor: "",
  previewBg: "light" as PreviewBg,
  activeSnippet: "cdn" as SnippetKind,
  catalogue: null as CatalogueData | null,
  lastFocused: null as HTMLElement | null,
  /** Whether "/" moves focus to search; a setting in the footer turns it off (WCAG 2.1.4). */
  shortcutOn: true,
};
