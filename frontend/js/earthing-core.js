// Priză de pământ — nucleu de calcul fără DOM (estimare pentru ofertare, NU proiect).
//
// Formule (rezistența de dispersie, sol omogen):
//   electrod vertical (Dwight):   R1 = ρ / (2πL) · (ln(4L / a) − 1),   a = raza electrodului
//   conductor orizontal îngropat: Rs = ρ / (2πl) · ln(2l² / (b·h)),     b = lățimea (rotund: b ≈ 2d), h = adâncimea
//   n electrozi + conductor:      R  = 1 / (n·η / R1 + η / Rs)
// η = coeficientul de utilizare (electrozii se „încurcă” unul pe altul), din tabelele uzuale
// pentru electrozi în linie / în contur, după n și raportul distanță / lungime.
// Valorile de rezistivitate sunt TIPICE; solul real variază — rezultatul nu înlocuiește măsurătoarea.

export const SOILS = {
  clay: { rho: 50, range: "20–100" },
  garden: { rho: 100, range: "50–200" },
  sand: { rho: 300, range: "200–1000" },
  gravel: { rho: 1000, range: "500–3000" },
  rock: { rho: 2000, range: "1000–10000" },
};

// d = diametrul (echivalent) în metri; lengths = lungimile posibile; segment = lungimea unei
// bucăți la electrozii îmbinabili (null = o singură bucată).
export const ELECTRODES = {
  rodCu16: { d: 0.016, lengths: [1.5, 3, 4.5, 6], segment: 1.5 }, // Europa: oțel cuprat Ø16, bucăți de 1,5 m
  pipe2: { d: 0.076, lengths: [2, 3], segment: null }, // România / Europa de Est: țeavă OL-Zn 2½″
  angle50: { d: 0.042, lengths: [2, 3], segment: null }, // România / Europa de Est: cornier OL-Zn 50×50×5
  rodUk16: { d: 0.016, lengths: [1.2, 2.4, 3.6, 4.8], segment: 1.2 }, // UK / Irlanda: Ø16, bucăți de 1,2 m (4 ft)
  rodUs58: { d: 0.0159, lengths: [2.44, 3.05], segment: null }, // SUA: 5/8″, 8 ft sau 10 ft (NEC: minimum 8 ft)
};

// Conductorul care leagă electrozii (și duce la tablou). buried = îngropat neizolat, deci ajută și el.
export const CONNECTORS = {
  stripZn25: { width: 0.025, depth: 0.8, buried: true }, // platbandă OL-Zn 25×4
  stripZn30: { width: 0.03, depth: 0.8, buried: true }, // bandă oțel zincat 30×4 (bednarka, bandella, strip)
  cuBare25: { width: 0.0113, depth: 0.8, buried: true }, // conductor Cu neizolat 25 mm² (b ≈ 2d)
  cuInsul16: { width: 0, depth: 0, buried: false }, // cablu Cu 16 mm² verde-galben (UK: legătura nu e electrod)
  awg6: { width: 0.0082, depth: 0.45, buried: true }, // conductor Cu neizolat #6 AWG (SUA)
};

// Coeficientul de sezon: rezistivitatea crește când solul se usucă sau îngheață.
export const DESIGN_SEASON = 1.4; // calculul se face pentru sezonul cel mai defavorabil
export const MEASURE_SEASON = { wet: 1.6, normal: 1.3, dry: 1.0 };

// Coeficienți de utilizare (valori medii din tabelele uzuale), coloane = raport s/L 1, 2, 3.
const ETA = {
  line: { 1: [1, 1, 1], 2: [0.85, 0.91, 0.94], 3: [0.78, 0.86, 0.91], 5: [0.7, 0.81, 0.87], 10: [0.59, 0.75, 0.81], 20: [0.48, 0.66, 0.74] },
  ring: { 1: [1, 1, 1], 2: [0.85, 0.91, 0.94], 4: [0.69, 0.79, 0.85], 6: [0.62, 0.74, 0.8], 10: [0.55, 0.69, 0.76], 20: [0.47, 0.64, 0.71] },
};

function interp(x, x0, x1, y0, y1) {
  if (x1 === x0) return y0;
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}

export function utilization(n, ratio, layout = "line") {
  if (n <= 1) return 1;
  const table = ETA[layout] || ETA.line;
  const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
  const r = Math.min(3, Math.max(1, ratio));
  const col = (row) => {
    const i = Math.min(1, Math.floor(r - 1));
    return interp(r, i + 1, i + 2, row[i], row[i + 1]);
  };
  if (n >= keys[keys.length - 1]) return col(table[keys[keys.length - 1]]);
  for (let k = 0; k < keys.length - 1; k += 1) {
    if (n >= keys[k] && n <= keys[k + 1]) {
      return interp(n, keys[k], keys[k + 1], col(table[keys[k]]), col(table[keys[k + 1]]));
    }
  }
  return 1;
}

export function rodResistance(rho, length, diameter) {
  const a = diameter / 2;
  return (rho / (2 * Math.PI * length)) * (Math.log((4 * length) / a) - 1);
}

export function stripResistance(rho, length, width = 0.025, depth = 0.8) {
  if (length <= 0 || width <= 0 || depth <= 0) return Infinity;
  return (rho / (2 * Math.PI * length)) * Math.log((2 * length * length) / (width * depth));
}

// Rezistența totală pentru n electrozi la distanța s, legați cu conductorul ales.
export function systemResistance({ rho, n, length, diameter, spacing, layout = "line", connector = "stripZn25" }) {
  const c = CONNECTORS[connector] || CONNECTORS.stripZn25;
  const r1 = rodResistance(rho, length, diameter);
  const eta = utilization(n, spacing / length, layout);
  const stripLen = stripLength(n, spacing, layout);
  const rs = c.buried ? stripResistance(rho, stripLen, c.width, c.depth) : Infinity;
  const conductance = (n * eta) / r1 + (Number.isFinite(rs) ? eta / rs : 0);
  return { total: 1 / conductance, rod: r1, eta, stripLen };
}

// Conductorul dintre electrozi: în linie (n−1)·s; în contur închis n·s.
export function stripLength(n, spacing, layout = "line") {
  if (n <= 1) return 0;
  return layout === "ring" ? n * spacing : (n - 1) * spacing;
}

// Țara → norma, regula țintei, ce se folosește uzual acolo și cum se afișează.
//   rule  ro:  I7-2011 — 4 Ω (1 Ω priză comună cu paratrăsnetul)
//         uk:  BS 7671 (TT) — RA·IΔn ≤ 50 V și ≤ 200 Ω (peste, priza poate fi instabilă)
//         us:  NEC 250.53(A)(2) — 25 Ω pentru un singur electrod, altfel se adaugă al doilea (la ≥ 6 ft)
//         iec: regula sistemului TT, IEC 60364-4-41 (411.5.3): RA·IΔn ≤ 50 V — pe ea se bazează normele
//              naționale de mai jos; operatorul de rețea poate cere mai puțin.
//   lightning  ro: I7 (1 Ω comună) · en62305: EN/BS EN 62305 (≤ 10 Ω) · null: nu se tratează aici
//   electrodes = electrozii uzuali (primul = implicit); connector = legătura uzuală; units = m sau ft
export const COUNTRIES = {
  ro: { std: "I7-2011", rule: "ro", lightning: "ro", electrodes: ["rodCu16", "pipe2", "angle50"], connector: "stripZn25", units: "m" },
  gb: { std: "BS 7671", rule: "uk", lightning: "en62305", electrodes: ["rodUk16"], connector: "cuInsul16", units: "m", ukLabel: true },
  ie: { std: "I.S. 10101", rule: "iec", lightning: "en62305", electrodes: ["rodUk16"], connector: "cuInsul16", units: "m" },
  us: { std: "NEC 250.53", rule: "us", lightning: null, electrodes: ["rodUs58"], connector: "awg6", units: "ft", minRods: 2 },
  no: { std: "NEK 400", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "cuBare25", units: "m" },
  se: { std: "SS 436 40 00", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "cuBare25", units: "m" },
  de: { std: "DIN VDE 0100", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "stripZn30", units: "m" },
  nl: { std: "NEN 1010", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "stripZn30", units: "m" },
  it: { std: "CEI 64-8", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "stripZn30", units: "m" },
  pl: { std: "PN-HD 60364", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "stripZn30", units: "m" },
  md: { std: "IEC 60364", rule: "iec", lightning: "en62305", electrodes: ["rodCu16", "pipe2", "angle50"], connector: "stripZn25", units: "m" },
  ua: { std: "ДСТУ HD 60364", rule: "iec", lightning: "en62305", electrodes: ["rodCu16", "pipe2", "angle50"], connector: "stripZn25", units: "m" },
  ru: { std: "ПУЭ / ГОСТ Р 50571", rule: "iec", lightning: "en62305", electrodes: ["rodCu16", "pipe2", "angle50"], connector: "stripZn25", units: "m" },
  tr: { std: "IEC 60364", rule: "iec", lightning: "en62305", electrodes: ["rodCu16"], connector: "stripZn30", units: "m" },
};

export function profileOf(norm) {
  return COUNTRIES[norm] || COUNTRIES.ro;
}
export function ruleOf(norm) {
  return profileOf(norm).rule;
}

export function targetFor({ norm, lightning = "none", rcdMa = 30, custom = null }) {
  const p = profileOf(norm);
  let base;
  if (p.rule === "ro") return lightning === "common" ? 1 : 4;
  if (p.rule === "uk") base = Math.min(50 / (rcdMa / 1000), 200);
  else if (p.rule === "iec") {
    // valoarea cerută de operatorul de rețea, dacă e scrisă; altfel regula TT, plafonată la 200 Ω (stabilitate)
    base = Number.isFinite(custom) && custom > 0 ? custom : Math.min(50 / (rcdMa / 1000), 200);
  } else if (p.rule === "us") base = 25;
  else return null;
  // EN 62305: priza comună cu paratrăsnetul — uzual ≤ 10 Ω
  if (p.lightning === "en62305" && lightning === "common") return Math.min(base, 10);
  return base;
}

// Distanța dintre electrozi: ~2 × lungimea pentru electrozii scurți; la cei lungi (îmbinați) cel puțin
// lungimea lor, minimum 6 m — o curte de casă nu are loc de 12 m între doi electrozi.
export function spacingFor(L) {
  return L <= 3 ? Math.max(2 * L, 3) : Math.max(L, 6);
}

// Efortul de execuție, ca să alegem varianta cea mai ușoară: metrii de electrod bătuți
// + metrii de șanț (un metru de șanț ≈ 0,8 m de electrod bătut), plus o mică penalizare per electrod.
function effort(n, L, stripLen) {
  return n * L + 0.8 * stripLen + 0.5 * n;
}

// Varianta cu cel mai mic efort care atinge ținta în sezonul defavorabil.
// Curte îngustă = electrozi în linie; curte normală = în contur; curte mică = maximum 3 electrozi,
// cât mai lungi (îmbinați). Electrozii îmbinabili pot fi și mai lungi decât lungimea aleasă.
export function solve({ rho, target, electrode, length, yard = "normal", maxRods = 20, minRods = 1, connector = "stripZn25" }) {
  const el = ELECTRODES[electrode];
  if (!el || !(rho > 0) || !(target > 0)) return null;
  const layout = yard === "normal" ? "ring" : "line";
  const designRho = rho * DESIGN_SEASON;
  const lengths = el.segment ? el.lengths.filter((L) => L >= length) : [length];
  const nMax = yard === "small" ? 3 : maxRods;
  let best = null;
  let fallback = null;
  for (let n = Math.max(1, minRods); n <= Math.max(nMax, minRods); n += 1) {
    for (const L of lengths) {
      const spacing = spacingFor(L);
      const worst = systemResistance({ rho: designRho, n, length: L, diameter: el.d, spacing, layout, connector });
      const cand = { n, length: L, spacing, layout, worst: worst.total, stripLen: worst.stripLen, eta: worst.eta, cost: effort(n, L, worst.stripLen) };
      if (worst.total <= target) {
        if (!best || cand.cost < best.cost) best = cand;
      } else if (!fallback || cand.worst < fallback.worst) {
        fallback = cand;
      }
    }
  }
  const pick = best || fallback;
  const normal = systemResistance({ rho, n: pick.n, length: pick.length, diameter: el.d, spacing: pick.spacing, layout, connector });
  return { reached: Boolean(best), ...pick, normal: normal.total, rod: normal.rod };
}

// Rezistivitatea „reală” dedusă din măsurătoare (calibrare pe priza executată).
export function rhoFromMeasurement({ measured, n, length, diameter, spacing, layout, connector = "stripZn25" }) {
  const unit = systemResistance({ rho: 1, n, length, diameter, spacing, layout, connector }).total;
  return measured / unit;
}

// Câți electrozi trebuie adăugați la o priză existentă (în paralel, același tip) ca să ajungă la țintă.
export function extraRodsFor({ existing, target, rho, length, diameter, maxRods = 20, connector = "stripZn25" }) {
  if (!(existing > 0) || !(target > 0)) return null;
  if (existing <= target) return 0;
  const spacing = spacingFor(length);
  for (let n = 1; n <= maxRods; n += 1) {
    const add = systemResistance({ rho: rho * DESIGN_SEASON, n, length, diameter, spacing, layout: "line", connector }).total;
    // două prize legate între ele, depărtate → aproximativ în paralel, cu o pierdere de ~10%
    const combined = 1 / ((1 / existing + 1 / add) * 0.9);
    if (combined <= target) return n;
  }
  return null;
}
