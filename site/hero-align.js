/* Vitrina — previzualizarea panoului (dreapta) stă la mijloc, pe verticală, între cele două linii subțiri
   din stânga: cea de deasupra „Datele tale rămân ale tale” și cea de deasupra uneltelor gratuite (JT).
   Cerut de PO, 5 decembrie 2026. Textul din stânga are altă lungime în fiecare limbă, deci pozițiile se
   MĂSOARĂ (nu o distanță fixă). Doar pe ecran lat (două coloane); pe o coloană (≤968px) nu se atinge nimic. */
(function () {
  "use strict";
  var wide = window.matchMedia("(min-width: 969px)");

  function align() {
    var top = document.querySelector(".hero-content > .hero-proof");
    var bottom = document.querySelector(".hero-tools .hero-proof");
    var mock = document.querySelector(".hero-mockup-wrapper > .mini-dashboard-mockup");
    if (!top || !bottom || !mock) return;
    var rule = document.querySelector(".hero-mockup-wrapper > .hero-rule");
    var signal = document.querySelector(".hero-mockup-wrapper > .ai-signal");
    var caption = document.querySelector(".hero-cosmos .cosmos-caption");
    mock.style.marginTop = "";
    if (rule) rule.style.marginTop = "";
    if (signal) signal.style.marginTop = "";
    if (!wide.matches) return;
    // Linia subțire din dreapta: exact la înălțimea liniei din stânga; panoul: la mijloc între linii.
    // Mutarea unuia poate deplasa puțin restul, deci repetăm până se așază.
    for (var i = 0; i < 6; i++) {
      var moved = false;
      // „Creat cu AI”: la mijloc între „Experiență umană · Era AI” și linia din stânga (= ținta liniei din dreapta).
      if (signal && caption) {
        var sBox = signal.getBoundingClientRect();
        var sMid = (caption.getBoundingClientRect().bottom + top.getBoundingClientRect().top) / 2;
        var capBottom = caption.getBoundingClientRect().bottom;
        // Centrul dorit, dar niciodată la mai puțin de 12px sub „Experiență umană · Era AI”.
        var sDiff = Math.max(sMid - sBox.height / 2, capBottom + 12) - sBox.top;
        if (Math.abs(sDiff) >= 1) {
          signal.style.marginTop = Math.round((parseFloat(getComputedStyle(signal).marginTop) || 0) + sDiff) + "px";
          moved = true;
        }
      }
      if (rule) {
        var rDiff = top.getBoundingClientRect().top - rule.getBoundingClientRect().top;
        if (Math.abs(rDiff) >= 1) {
          // Linia nu urcă peste text (minim 12px sub el).
          rule.style.marginTop = Math.max(12, Math.round((parseFloat(getComputedStyle(rule).marginTop) || 0) + rDiff)) + "px";
          moved = true;
        }
      }
      var box = mock.getBoundingClientRect();
      var mid = (top.getBoundingClientRect().top + bottom.getBoundingClientRect().top) / 2;
      var diff = mid - box.height / 2 - box.top;
      if (Math.abs(diff) >= 1) {
        mock.style.marginTop = Math.max(0, Math.round((parseFloat(getComputedStyle(mock).marginTop) || 0) + diff)) + "px";
        moved = true;
      }
      if (!moved) break;
    }
  }

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; align(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
  window.addEventListener("load", schedule);
  window.addEventListener("resize", schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  // Textele se schimbă la alegerea limbii (traducerea în browser) — remăsurăm.
  if (window.ResizeObserver) {
    var content = document.querySelector(".hero-content");
    if (content) new ResizeObserver(schedule).observe(content);
    var sig = document.querySelector(".ai-signal");
    if (sig) new ResizeObserver(schedule).observe(sig);
  }
})();
