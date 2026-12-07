/* Fereastra „Statele Unite — în pregătire” (decizie PO, 7 decembrie 2026).
   Rândul 🇺🇸 English (US) din selectoarele de limbă (site + aplicație) nu schimbă limba:
   deschide doar această fereastră. Încărcată la cerere de site/language-dropdown.js și frontend/js/i18n.js. */
(function () {
  if (window.showUsComingSoon) return;

  var TEXTS = {
    en: { kicker: "United States", title: "Coming soon", body: "The ElectricalVPF page for the United States is in progress.", note: "Until then, you can use the English (UK) version.", ok: "Got it" },
    ro: { kicker: "Statele Unite", title: "În pregătire", body: "Pagina ElectricalVPF pentru Statele Unite este în pregătire.", note: "Până atunci, poți folosi versiunea în engleză (UK).", ok: "Am înțeles" },
    nl: { kicker: "Verenigde Staten", title: "Binnenkort", body: "De ElectricalVPF-pagina voor de Verenigde Staten is in voorbereiding.", note: "Tot die tijd kun je de Engelse (UK) versie gebruiken.", ok: "Begrepen" },
    no: { kicker: "USA", title: "Kommer snart", body: "ElectricalVPF-siden for USA er under arbeid.", note: "Inntil da kan du bruke den engelske (UK) versjonen.", ok: "Forstått" },
  };

  var STYLE =
    ".us-soon{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,8,24,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:usSoonFade .25s ease}" +
    ".us-soon-card{position:relative;width:100%;max-width:400px;overflow:hidden;border-radius:18px;border:1px solid rgba(120,160,255,.35);background:radial-gradient(120% 90% at 0% 0%,#14306e 0%,#0a1430 55%,#05091a 100%);color:#eef3ff;text-align:center;padding:34px 28px 26px;box-shadow:0 0 0 1px rgba(255,255,255,.04),0 20px 60px rgba(0,0,0,.55),0 0 40px rgba(80,130,255,.18);font-family:Inter,system-ui,sans-serif;animation:usSoonRise .35s cubic-bezier(.2,.8,.2,1)}" +
    ".us-soon-card::before{content:'';position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1.2px 1.2px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 78% 12%,#fff,transparent),radial-gradient(1.4px 1.4px at 88% 64%,#cfe0ff,transparent),radial-gradient(1px 1px at 22% 78%,#fff,transparent),radial-gradient(1px 1px at 52% 32%,#cfe0ff,transparent),radial-gradient(1.2px 1.2px at 64% 88%,#fff,transparent);opacity:.8;animation:usSoonTwinkle 4s ease-in-out infinite alternate}" +
    ".us-soon-card::after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:repeating-linear-gradient(90deg,#b22234 0 22px,#fff 22px 44px,#3c3b6e 44px 66px);opacity:.85}" +
    ".us-soon-flag{position:relative;width:96px;height:64px;margin:0 auto 18px;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 0 28px rgba(120,160,255,.45);animation:usSoonWave 3.2s ease-in-out infinite}" +
    ".us-soon-flag svg{display:block;width:100%;height:100%}" +
    ".us-soon-kicker{position:relative;font-size:.72rem;letter-spacing:.22em;text-transform:uppercase;color:#9db8ff;margin:0 0 6px}" +
    ".us-soon-title{position:relative;margin:0 0 14px;font-size:1.6rem;font-weight:700;background:linear-gradient(90deg,#ff6b7d,#ffffff,#7aa2ff);-webkit-background-clip:text;background-clip:text;color:transparent}" +
    ".us-soon-body{position:relative;margin:0 0 6px;font-size:.95rem;line-height:1.5;color:#dbe5ff}" +
    ".us-soon-note{position:relative;margin:0 0 22px;font-size:.82rem;color:#9fb0d6}" +
    ".us-soon-ok{position:relative;border:1px solid rgba(160,190,255,.55);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:9px 26px;font-size:.9rem;font-weight:600;cursor:pointer;transition:border-color .2s}" +
    ".us-soon-ok:hover,.us-soon-ok:focus-visible{border-color:#ff6b7d;outline:none}" +
    "@keyframes usSoonFade{from{opacity:0}to{opacity:1}}" +
    "@keyframes usSoonRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    "@keyframes usSoonTwinkle{from{opacity:.45}to{opacity:.9}}" +
    "@keyframes usSoonWave{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}" +
    "@media (prefers-reduced-motion:reduce){.us-soon,.us-soon-card,.us-soon-card::before,.us-soon-flag{animation:none}}";

  var FLAG =
    '<svg viewBox="0 0 190 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<rect width="190" height="100" fill="#B22234"/>' +
    [1, 3, 5, 7, 9, 11].map(function (i) { return '<rect y="' + (i * 100 / 13) + '" width="190" height="' + (100 / 13) + '" fill="#FFFFFF"/>'; }).join("") +
    '<rect width="76" height="' + (700 / 13) + '" fill="#3C3B6E"/>' +
    (function () {
      var stars = "";
      for (var r = 0; r < 9; r++) {
        var count = r % 2 === 0 ? 6 : 5;
        for (var c = 0; c < count; c++) {
          var x = (r % 2 === 0 ? 6.3 : 12.6) + c * 12.6;
          var y = 5.4 + r * 5.4;
          stars += '<circle cx="' + x + '" cy="' + y + '" r="1.7" fill="#FFFFFF"/>';
        }
      }
      return stars;
    })() +
    "</svg>";

  function currentLang() {
    var stored = null;
    try { stored = localStorage.getItem("locale"); } catch (e) { stored = null; }
    var lang = stored || document.documentElement.getAttribute("lang") || "en";
    lang = String(lang).slice(0, 2).toLowerCase();
    return TEXTS[lang] ? lang : "en";
  }

  window.showUsComingSoon = function () {
    if (document.querySelector(".us-soon")) return;
    if (!document.getElementById("usSoonStyle")) {
      var style = document.createElement("style");
      style.id = "usSoonStyle";
      style.textContent = STYLE;
      document.head.appendChild(style);
    }
    var t = TEXTS[currentLang()];
    var previous = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "us-soon";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "usSoonTitle");
    overlay.innerHTML =
      '<div class="us-soon-card">' +
      '<div class="us-soon-flag">' + FLAG + "</div>" +
      '<p class="us-soon-kicker">' + t.kicker + "</p>" +
      '<h2 class="us-soon-title" id="usSoonTitle">' + t.title + "</h2>" +
      '<p class="us-soon-body">' + t.body + "</p>" +
      '<p class="us-soon-note">' + t.note + "</p>" +
      '<button type="button" class="us-soon-ok">' + t.ok + "</button>" +
      "</div>";
    function close() {
      overlay.remove();
      document.removeEventListener("keydown", onKey, true);
      if (previous && previous.focus) { try { previous.focus({ preventScroll: true }); } catch (e) { /* ignorat */ } }
    }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    }
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    overlay.querySelector(".us-soon-ok").addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(overlay);
    overlay.querySelector(".us-soon-ok").focus({ preventScroll: true });
  };
})();
