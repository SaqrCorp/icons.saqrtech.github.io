// Loaded as a blocking script in <head> so the saved theme applies before first paint.
document.documentElement.classList.add("js");
try {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme === "dark" || (!savedTheme && prefersDark);
  if (isDark) document.documentElement.classList.add("dark");
  // The page carries a light and a dark theme-color chosen by media query; a
  // saved choice overrides both so the browser bar follows the toggle.
  if (savedTheme) {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute("content", isDark ? "#14171d" : "#ffffff");
    }
  }
  // The address sets the language: / is English, /ar/ is Arabic. A visitor
  // who chose Arabic before and opens / is sent on to /ar/.
  if (window.location.pathname === "/" && localStorage.getItem("lang") === "ar") {
    window.location.replace(`/ar/${window.location.search}${window.location.hash}`);
  }
} catch {
  // Storage can be unavailable (private mode, blocked cookies); fall back to defaults.
}
