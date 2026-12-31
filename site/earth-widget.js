// Priză de pământ rapidă — pagina principală, lângă Calculatorul JT.
// Aceeași logică ca în aplicație (frontend/js/earthing-core.js), redusă la esențial:
// norma = țara limbii paginii, o casă, electrodul uzual al țării, curte normală, RCD 30 mA.
// Omul alege doar solul și dacă priza e comună cu paratrăsnetul.
import { SOILS, ELECTRODES, DESIGN_SEASON, profileOf, targetFor, solve } from "../frontend/js/earthing-core.js";

const LANG_COUNTRY = { ro: "ro", en: "gb", no: "no", sv: "se", nl: "nl", de: "de", it: "it", pl: "pl", uk: "ua", ru: "md", tr: "tr" };

const root = document.getElementById("earth-tool");
const form = root?.querySelector("form");
const out = document.getElementById("earthWidgetResult");
const details = document.getElementById("earthTechnicalCopy");
const scope = document.getElementById("earthWidgetScope");
let shown = false;

const lang = () => document.documentElement.lang || "en";
const country = () => LANG_COUNTRY[lang()] || "gb";
function t(key, vars = {}) {
  const dicts = typeof translations !== "undefined" ? translations : {};
  const text = (dicts[lang()] && dicts[lang()][key]) || (dicts.en && dicts.en[key]) || key;
  return text.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ""));
}
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (v, digits = 1) => new Intl.NumberFormat(lang(), { maximumFractionDigits: digits }).format(v);
const ohm = () => (lang() === "uk" || lang() === "ru" ? "Ом" : "Ω");
const metres = (v) => `${num(v)} m`;

// electrodul uzual al țării; lungimea de pornire 3 m (UK 2,4 m) — electrozii îmbinabili pot ieși mai lungi
function electrodeOf(p) {
  const key = p.electrodes[0];
  const el = ELECTRODES[key];
  const length = el.lengths.includes(3) ? 3 : el.lengths[Math.min(1, el.lengths.length - 1)];
  return { key, length };
}

function targetWhy(p, lps) {
  if (p.rule === "ro") return lps === "common" ? t("earthWhyRoCommon") : t("earthWhyRo");
  if (lps === "common") return t("earthWhyLpsCommon");
  return p.rule === "uk" ? t("earthWhyUk") : t("earthWhyIec");
}

function renderScope() {
  const p = profileOf(country());
  let name = country().toUpperCase();
  try { name = new Intl.DisplayNames([lang()], { type: "region" }).of(name) || name; } catch (_) { /* nume de rezervă: codul */ }
  if (scope) scope.textContent = `${t("earthHouse")} · ${name} · ${p.std}`;
}

function renderDetails() {
  if (!details) return;
  const parts = [t("earthDisclaimer"), t("earthSeasonNote", { k: num(DESIGN_SEASON) })];
  if (country() === "ro") parts.push(t("earthLegalRo"));
  details.innerHTML = parts.map((p) => `<p>${esc(p)}</p>`).join("");
}

function calculate() {
  const p = profileOf(country());
  const soil = form.elements.namedItem("soil").value;
  const lps = form.elements.namedItem("lps").value;
  const target = targetFor({ norm: country(), lightning: lps, rcdMa: 30 });
  const { key, length } = electrodeOf(p);
  const sol = solve({ rho: SOILS[soil].rho, target, electrode: key, length, yard: "normal", minRods: p.minRods || 1, connector: p.connector });
  if (!sol) return;

  const conn = t(`earthConn_${p.connector}`);
  const head = sol.reached
    ? `<div class="earth-verdict is-ok"><strong>${esc(sol.n === 1 ? t("earthPlanTitleOne", { l: metres(sol.length) }) : t("earthPlanTitle", { n: sol.n, l: metres(sol.length) }))}</strong>`
      + `<span>${esc(sol.n === 1 ? t("earthPlanSubOne") : t("earthPlanSub", { s: metres(sol.spacing), p: metres(Math.ceil(sol.stripLen)), c: conn }))}</span></div>`
    : `<div class="earth-verdict is-warn"><strong>${esc(t("earthUnreachable"))}</strong><span>${esc(t("earthUnreachableSub"))}</span></div>`;
  const rows = sol.reached
    ? `<div class="calc-result-row calc-result-row-ok"><span>${esc(t("earthDry"))}</span><strong>≤ ${num(sol.worst, 2)} ${ohm()}</strong></div>`
    : "";
  out.innerHTML = head + rows
    + `<div class="calc-result-row"><span>${esc(t("earthTarget"))}</span><strong>≤ ${num(target)} ${ohm()}</strong></div>`
    + `<p class="earth-why">${esc(targetWhy(p, lps))} · ${esc(p.std)}</p>`
    + `<div class="calc-save-action"><a class="calc-save-button" href="https://electricalvpf.app/frontend/login.html?returnSite=eu&return=electricCalculator">${esc(t("earthAppLink"))} <span>→</span></a></div>`;
  shown = true;
  out.classList.remove("is-visible");
  requestAnimationFrame(() => out.classList.add("is-visible"));
}

if (form) {
  renderScope();
  renderDetails();
  form.addEventListener("submit", (event) => { event.preventDefault(); calculate(); });
  // după primul calcul, orice alegere nouă se vede imediat
  form.addEventListener("change", () => { if (shown) calculate(); });
  document.addEventListener("site:lang-applied", () => { renderScope(); renderDetails(); if (shown) calculate(); });
}
