// Arabic names of the categories in metadata/categories.json, which holds the
// English names. The Arabic page shows these, and search on either page finds
// a category by both. tests/website.test.mjs checks that every category has one.

export const CATEGORY_NAMES_AR: Record<string, string> = {
  coding: "البرمجة",
  arrows: "الأسهم",
  "social-communication": "التواصل والمراسلة",
  navigation: "التنقّل",
  files: "الملفات",
  media: "الوسائط",
  security: "الأمان",
  "actions-settings": "الإجراءات والإعدادات",
  "people-accounts": "الأشخاص والحسابات",
  "alerts-status": "التنبيهات والحالة",
  "time-calendar": "الوقت والتقويم",
  "charts-analytics": "الرسوم البيانية والتحليلات",
  finance: "المال",
  "shopping-commerce": "التسوّق والتجارة",
  connectivity: "الاتصال",
  devices: "الأجهزة",
  layout: "التخطيط",
  design: "التصميم",
  cursors: "المؤشّرات",
  typography: "الكتابة والخطوط",
  math: "الرياضيات",
  shapes: "الأشكال",
  accessibility: "سهولة الوصول",
  "education-learning": "التعليم والتعلّم",
  science: "العلوم",
  "health-medical": "الصحة والطب",
  buildings: "المباني",
  home: "المنزل",
  tools: "الأدوات",
  transportation: "النقل والمواصلات",
  travel: "السفر",
  "food-drink": "الطعام والشراب",
  animals: "الحيوانات",
  "nature-sustainability": "الطبيعة والاستدامة",
  "weather-seasons": "الطقس والفصول",
  sports: "الرياضة",
  gaming: "الألعاب",
  emoji: "الرموز التعبيرية",
};

/** A category's name in the page's language; `name` is the English one from the metadata. */
export function categoryName(id: string, name: string, lang: "en" | "ar"): string {
  return lang === "ar" ? (CATEGORY_NAMES_AR[id] ?? name) : name;
}
