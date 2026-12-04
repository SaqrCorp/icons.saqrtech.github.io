// Loaded as a blocking script in <head> so the saved theme applies before first paint.
document.documentElement.classList.add("js");
try {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    document.documentElement.classList.add("dark");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#14171d");
  }
  const savedLang = localStorage.getItem("lang");
  if (savedLang === "ar") {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  }
} catch {
  // Storage can be unavailable (private mode, blocked cookies); fall back to defaults.
}
