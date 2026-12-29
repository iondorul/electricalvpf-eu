/* Vitrina — „Creat cu AI” (5 decembrie 2026, textul PO): cele 5 fraze apar pe rând (textul PO din 29 decembrie 2026), ca o transmisie.
   Fiecare frază stă cât e nevoie s-o citești (după numărul de cuvinte) + 2 s; bara ei se umple în acest timp.
   Mouse deasupra / focus = pauză. Fără mișcare (prefers-reduced-motion) nu rulează nimic: CSS-ul arată
   frazele una sub alta. Tot textul e mereu în pagină (doar opacitatea se schimbă). */
(function () {
  "use strict";
  var box = document.querySelector(".ai-signal");
  if (!box) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) { box.classList.add("is-static"); return; }

  var lines = box.querySelectorAll(".ai-signal-line");
  var bars = box.querySelectorAll(".ai-signal-bars span");
  var stage = box.querySelector(".ai-signal-stage");
  var titles = box.querySelectorAll(".ai-signal-title span[data-line]");
  var i = 0, timer = null, paused = false, started = 0, remaining = 0;

  // Timpul pe ecran = cât îi ia unui om obișnuit să citească fraza (≈3 cuvinte pe secundă), plus 2 secunde.
  // Se numără cuvintele textului afișat, deci fiecare limbă primește timpul ei.
  function dwell(n) {
    var words = (lines[n].textContent || "").trim().split(/\s+/).length;
    return Math.max(6500, 4000 + words * 340); // +2 s pe fiecare frază (30 dec 2026, PO)
  }

  // Scena ia înălțimea celei mai lungi fraze (traducerile au lungimi diferite) — nimic nu „sare”.
  function fitStage() {
    var h = 0;
    for (var k = 0; k < lines.length; k++) h = Math.max(h, lines[k].offsetHeight);
    stage.style.height = h + "px";
  }

  function show(n) {
    for (var k = 0; k < lines.length; k++) {
      lines[k].classList.toggle("is-active", k === n);
      lines[k].setAttribute("aria-hidden", k === n ? "false" : "true");
      bars[k].classList.toggle("is-done", k < n);
      bars[k].classList.remove("is-running");
    }
    for (var t = 0; t < titles.length; t++) titles[t].classList.toggle("is-active", +titles[t].getAttribute("data-line") === n);
    void bars[n].offsetWidth; // repornește animația barei
    bars[n].style.animationDuration = dwell(n) + "ms";
    bars[n].classList.add("is-running");
    started = Date.now();
    remaining = dwell(n);
    schedule(remaining);
  }

  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(function () { i = (i + 1) % lines.length; show(i); }, ms);
  }

  function pause() {
    if (paused) return;
    paused = true;
    clearTimeout(timer);
    remaining = Math.max(400, remaining - (Date.now() - started));
    box.classList.add("is-paused");
  }
  function resume() {
    if (!paused) return;
    paused = false;
    box.classList.remove("is-paused");
    started = Date.now();
    schedule(remaining);
  }

  box.addEventListener("mouseenter", pause);
  box.addEventListener("mouseleave", resume);
  box.addEventListener("focusin", pause);
  box.addEventListener("focusout", resume);
  // Click pe o bară = acea frază.
  for (var b = 0; b < bars.length; b++) {
    (function (n) {
      bars[n].addEventListener("click", function () { i = n; paused = false; box.classList.remove("is-paused"); show(n); });
    })(b);
  }
  // Butonul „Următoarea”: fraza următoare; dacă mouse-ul e încă pe zonă, rămâne pe pauză.
  var next = document.querySelector(".ai-signal-next");
  if (next) next.classList.add("is-live");
  if (next) next.addEventListener("click", function () {
    i = (i + 1) % lines.length; paused = false; box.classList.remove("is-paused"); show(i);
    if (box.matches(":hover")) pause();
  });
  // Butonul „Anterioara”: fraza dinainte (oglinda lui »).
  var prev = document.querySelector(".ai-signal-prev");
  if (prev) prev.classList.add("is-live");
  if (prev) prev.addEventListener("click", function () {
    i = (i - 1 + lines.length) % lines.length; paused = false; box.classList.remove("is-paused"); show(i);
    if (box.matches(":hover")) pause();
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); else resume(); });

  box.classList.add("is-live");
  fitStage();
  window.addEventListener("resize", fitStage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStage);
  if (window.MutationObserver) new MutationObserver(fitStage).observe(stage, { subtree: true, characterData: true, childList: true });
  show(0);
})();
