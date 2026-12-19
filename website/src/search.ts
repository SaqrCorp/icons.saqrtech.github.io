// Catalogue search that forgives the way people type: any case, plurals,
// spaces or hyphens between words, Arabic with or without vowel marks or hamza,
// and Arabic-Indic digits. No imports, so tests/website.test.mjs can load it.

const ARABIC_MARKS = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
const ARABIC_FOLDS: [RegExp, string][] = [
  [/[\u0622\u0623\u0625\u0671]/g, "\u0627"], // آ أ إ ٱ to ا
  [/\u0649/g, "\u064a"], // ى to ي
  [/\u0629/g, "\u0647"], // ة to ه
  [/\u0624/g, "\u0648"], // ؤ to و
  [/\u0626/g, "\u064a"], // ئ to ي
];

/** Lower case, one letter form per Arabic letter, Western digits, words split on anything else. */
export function normalizeText(text: string): string {
  let out = text.normalize("NFKC").toLowerCase().replace(ARABIC_MARKS, "");
  for (const [pattern, letter] of ARABIC_FOLDS) out = out.replace(pattern, letter);
  out = out
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  return out.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** An English plural to its singular: "batteries" to "battery", "boxes" to "box", "arrows" to "arrow". */
function singular(word: string): string {
  if (!/^[a-z]+$/.test(word) || word.length < 4) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (/(?:ch|sh|x|z|ss)es$/.test(word)) return word.slice(0, -2);
  if (word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}

/** The words of a query, each of which must appear in an icon's search text. */
export function queryTerms(query: string): string[] {
  const words = normalizeText(query).split(" ").filter(Boolean);
  return [...new Set(words.map(singular))];
}

/** One string per icon holding every name it can be found by. */
export function searchText(parts: string[]): string {
  return normalizeText(parts.join(" "));
}

export function matchesTerms(text: string, terms: string[]): boolean {
  return terms.every((term) => text.includes(term));
}

/** Word lists with folded keys and values, ready for expandTerms. */
export function foldWords(words: Record<string, string[]>): Map<string, string[]> {
  return new Map(
    Object.entries(words).map(([key, values]) => [normalizeText(key), values.map(normalizeText)]),
  );
}

// Arabic clitics a word may carry: "and the", "with the", "for the", "the", "and".
const ARABIC_PREFIXES = ["وال", "بال", "فال", "كال", "لل", "ال", "و"];

function lookUp(term: string, words: Map<string, string[]>): string[] {
  const direct = words.get(term);
  if (direct) return direct;
  for (const prefix of ARABIC_PREFIXES) {
    if (term.startsWith(prefix) && term.length - prefix.length >= 2) {
      const found = words.get(term.slice(prefix.length));
      if (found) return found;
    }
  }
  return [];
}

/**
 * Each query word with the words it also stands for, so «بحث» finds the icon
 * named search. A group matches when the text holds any word in it.
 */
export function expandTerms(terms: string[], words: Map<string, string[]>): string[][] {
  return terms.map((term) => [term, ...lookUp(term, words)]);
}

export function matchesGroups(text: string, groups: string[][]): boolean {
  return groups.every((group) => group.some((word) => text.includes(word)));
}

/** True when the ID's words are, in order, one word from each group: "سهم يسار" and arrow-left. */
export function isExactId(id: string, groups: string[][]): boolean {
  const words = id.split(" ");
  return words.length === groups.length && words.every((word, i) => groups[i]?.includes(word));
}
