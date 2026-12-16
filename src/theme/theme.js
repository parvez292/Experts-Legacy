const g = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const s = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };
export const getTheme = () => g("el_theme", "system");
export function applyTheme(t) {
  s("el_theme", t); const r = document.documentElement;
  t === "system" ? r.removeAttribute("data-theme") : r.setAttribute("data-theme", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "amoled" ? "#000000" : "#0b1f3a");
}
export const tourSeen = () => !!g("el_onboarded", "");
export const markTour = () => s("el_onboarded", "1");
