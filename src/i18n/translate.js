import { BN, PAT } from "./bn";
// Translates visible text and common attributes in place. English is always the source;
// strings without a Bangla entry simply stay in English.
let lang = "en", obs = null; const T = new WeakMap(), A = new WeakMap(), ATTRS = ["aria-label", "placeholder", "title", "alt"];
const tr = (s) => { const k = s.trim(); if (!k) return s; const d = BN[k]; if (d) return s.replace(k, () => d);
  for (const [re, fn] of PAT) { const m = k.match(re); if (m) return s.replace(k, () => fn(m)); } return s; };
function text(n) {
  const p = n.parentNode; if (!p || p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.closest?.("[data-notranslate]")) return;
  const cur = n.nodeValue, o = T.get(n);
  if (lang === "bn") { if (o && cur === o.bn) return; const bn = tr(cur); if (bn !== cur) { T.set(n, { en: cur, bn }); n.nodeValue = bn; } }
  else { if (o && cur === o.bn) n.nodeValue = o.en; T.delete(n); }
}
function attrs(el) {
  if (!el.getAttribute || el.closest?.("[data-notranslate]")) return;
  for (const a of ATTRS) { const v = el.getAttribute(a); if (v == null) continue; const o = A.get(el)?.[a];
    if (lang === "bn") { if (o && v === o.bn) continue; const bn = tr(v); if (bn !== v) { A.set(el, { ...(A.get(el) || {}), [a]: { en: v, bn } }); el.setAttribute(a, bn); } }
    else if (o && v === o.bn) { el.setAttribute(a, o.en); const c = { ...A.get(el) }; delete c[a]; A.set(el, c); } }
}
function walk(root) {
  if (root.nodeType === 1) attrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
  while ((n = w.nextNode())) n.nodeType === 3 ? text(n) : attrs(n);
}
export const getLang = () => lang;
export function setLang(l) {
  lang = l; try { localStorage.setItem("el_lang", l); } catch { /* ignore */ }
  document.documentElement.lang = l; walk(document.body);
}
export function initLang() {
  try { lang = localStorage.getItem("el_lang") || "en"; } catch { lang = "en"; }
  document.documentElement.lang = lang;
  obs = new MutationObserver((ms) => { if (lang !== "bn") return;
    for (const m of ms) { if (m.type === "characterData") text(m.target); else if (m.type === "attributes") attrs(m.target);
      else m.addedNodes.forEach((n) => (n.nodeType === 3 ? text(n) : n.nodeType === 1 && walk(n))); } });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  if (lang === "bn") walk(document.body);
}
