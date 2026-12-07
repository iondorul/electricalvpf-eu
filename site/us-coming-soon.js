/* Fereastra „Statele Unite — în pregătire” (decizie PO, 7 decembrie 2026).
   Rândul 🇺🇸 English (US) din selectoarele de limbă (site + aplicație) nu schimbă limba:
   deschide doar această fereastră. Încărcată la cerere de site/language-dropdown.js și frontend/js/i18n.js.
   Aspect: „Ferrari din anul 10.000” — ramă cromată roșu-alb-albastru care se rotește, colțuri HUD,
   linie de scanare; cerul are stelele din steagul american (în formă de stea), iar din când în când
   cade câte o stea americană cu coadă. */
(function () {
  if (window.showUsComingSoon) return;

  // Doar în engleza americană, indiferent de limba paginii (fereastra e pentru americani — decizie PO).
  var TEXT = {
    kicker: "United States of America",
    title: "Coming soon",
    body: "The ElectricalVPF page for the United States is in progress.",
    note: "Until then, you can use the English (UK) version.",
    ok: "Got it"
  };

  var STYLE =
    ".us-soon{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(2,5,16,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:usSoonFade .3s ease}" +
    ".us-soon-frame{position:relative;width:100%;max-width:600px;border-radius:26px;padding:2px;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.65),0 0 60px rgba(70,110,255,.25),0 0 120px rgba(220,40,60,.12);animation:usSoonRise .5s cubic-bezier(.16,1,.3,1)}" +
    ".us-soon-frame::before{content:'';position:absolute;left:50%;top:50%;width:160%;aspect-ratio:1;transform:translate(-50%,-50%);background:conic-gradient(from 0deg,#b22234,#ffffff 12%,#3c3b6e 25%,transparent 38%,#b22234 50%,#ffffff 62%,#3c3b6e 75%,transparent 88%,#b22234);animation:usSoonSpin 6s linear infinite}" +
    ".us-soon-card{position:relative;overflow:hidden;border-radius:24px;background:radial-gradient(130% 100% at 50% -10%,#1b3a86 0%,#0b1636 45%,#040817 100%);color:#eef3ff;text-align:center;padding:26px 54px 36px;font-family:Inter,system-ui,sans-serif}" +
    // Navele sunt clare și vizibile tot timpul, și în timp ce coboară (PO, 7 dec 2026) — fără estompare la aterizare.
    // Sus: flota AI de pe About (ChatGPT, Meta AI, Claude, Codex, Gemini, Copilot) — navele aterizează pe rând, apoi plutesc.
    "@property --usShip{syntax:'<color>';inherits:true;initial-value:#8cbad5}" +
    ".us-soon-card{animation:usSoonShipColor 5s linear infinite}" +
    ".us-soon-fleet{position:relative;z-index:2;display:flex;flex-wrap:wrap;justify-content:center;gap:24px 9px;margin:0 0 58px;padding:0;list-style:none;pointer-events:none}" +
    ".us-soon-ship{position:relative;display:inline-block;padding:4px 11px;font-size:10.5px;font-weight:600;letter-spacing:.04em;white-space:nowrap;color:color-mix(in srgb,var(--usShip) 70%,#ffffff);background:color-mix(in srgb,var(--usShip) 7%,transparent);border:1px solid color-mix(in srgb,var(--usShip) 75%,transparent);border-radius:999px;box-shadow:0 0 14px color-mix(in srgb,var(--usShip) 45%,transparent),inset 0 0 9px color-mix(in srgb,var(--usShip) 22%,transparent);text-shadow:0 0 8px color-mix(in srgb,var(--usShip) 70%,transparent);backdrop-filter:blur(1px);animation:usSoonShipLand 2.6s cubic-bezier(.22,.9,.3,1) both,usSoonShipHover 4.2s ease-in-out infinite alternate;animation-delay:calc(var(--i) * .35s),calc(2.6s + var(--i) * .35s)}" +
    ".us-soon-ship::before{content:'';display:inline-block;width:4px;height:4px;margin-right:6px;vertical-align:1px;border-radius:50%;background:color-mix(in srgb,var(--usShip) 60%,#ffffff);box-shadow:0 0 6px var(--usShip);animation:usSoonShipBlink 1.8s steps(2,jump-none) infinite;animation-delay:calc(var(--i) * -.3s)}" +
    ".us-soon-ship::after{content:'';position:absolute;left:18%;right:18%;top:100%;height:26px;background:linear-gradient(to bottom,color-mix(in srgb,var(--usShip) 40%,transparent),transparent);clip-path:polygon(30% 0,70% 0,100% 100%,0 100%);filter:blur(.5px);animation:usSoonShipBeam 2.6s ease-in-out infinite alternate;animation-delay:calc(var(--i) * -.45s)}" +
    // Culoarea navei merge în tandem cu titlul „COMING SOON” (același ciclu de 5 s: roșu → alb → albastru → alb → roșu).
    "@keyframes usSoonShipColor{0%,100%{--usShip:#ff4d5e}25%{--usShip:#ffffff}50%{--usShip:#7aa2ff}75%{--usShip:#ffffff}}" +
    "@keyframes usSoonShipLand{0%{transform:translateY(-60px) scale(.6)}75%{transform:translateY(3px) scale(1.02)}100%{transform:none}}" +
    "@keyframes usSoonShipHover{from{translate:0 1px}to{translate:0 -3px}}" +
    "@keyframes usSoonShipBeam{from{opacity:.35}to{opacity:.85}}" +
    "@keyframes usSoonShipBlink{from{opacity:.25}to{opacity:1}}" +
    ".us-soon-sky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}" +
    ".us-soon-scan{position:absolute;left:0;right:0;height:120px;top:-120px;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(140,180,255,.07),transparent);animation:usSoonScan 5s linear infinite}" +
    // X (închidere) în dreapta sus, cerc cu contur de 1px; la hover se schimbă doar conturul.
    ".us-soon-x{position:absolute;top:16px;right:16px;z-index:3;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(190,210,255,.55);background:rgba(4,8,23,.35);color:#eef3ff;cursor:pointer;padding:0;transition:border-color .2s}" +
    ".us-soon-x:hover,.us-soon-x:focus-visible{border-color:#ff4d5e;outline:none}" +
    ".us-soon-card::after{content:'';position:absolute;left:0;right:0;bottom:0;height:3px;background:repeating-linear-gradient(90deg,#b22234 0 26px,#fff 26px 52px,#3c3b6e 52px 78px);background-size:156px 3px;animation:usSoonStripes 3s linear infinite}" +
    ".us-soon-flag{position:relative;width:114px;height:76px;margin:0 auto 20px;border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.3),0 0 34px rgba(120,160,255,.55),0 0 70px rgba(220,40,60,.25);animation:usSoonWave 3.4s ease-in-out infinite}" +
    ".us-soon-flag svg{display:block;width:100%;height:100%}" +
    ".us-soon-flag::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.55) 48%,transparent 62%);transform:translateX(-120%);animation:usSoonShine 3.6s ease-in-out infinite}" +
    ".us-soon-kicker{position:relative;font-size:.7rem;letter-spacing:.32em;text-transform:uppercase;color:#a9c0ff;margin:0 0 26px}" +
    ".us-soon-title{position:relative;margin:0 0 18px;font-size:1.7rem;line-height:1.05;font-weight:800;letter-spacing:.02em;text-transform:uppercase;background:linear-gradient(90deg,#ff4d5e,#ffffff,#7aa2ff,#ffffff,#ff4d5e);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(120,160,255,.35));animation:usSoonChrome 5s linear infinite}" +
    ".us-soon-body{position:relative;margin:0 auto 8px;max-width:400px;font-size:.97rem;line-height:1.5;color:#e2eaff}" +
    ".us-soon-note{position:relative;margin:0 0 26px;font-size:.8rem;color:#9fb0d6}" +
    ".us-soon-ok{position:relative;border:1px solid rgba(170,195,255,.6);background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.02));color:#fff;border-radius:999px;padding:10px 32px;font-size:.86rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;transition:border-color .2s}" +
    ".us-soon-ok:hover,.us-soon-ok:focus-visible{border-color:#ff4d5e;outline:none}" +
    "@keyframes usSoonFade{from{opacity:0}to{opacity:1}}" +
    "@keyframes usSoonRise{from{opacity:0;transform:translateY(24px) scale(.96)}to{opacity:1;transform:none}}" +
    "@keyframes usSoonSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}" +
    "@keyframes usSoonScan{to{top:110%}}" +
    "@keyframes usSoonStripes{to{background-position:156px 0}}" +
    "@keyframes usSoonWave{0%,100%{transform:rotate(-2deg) translateY(0)}50%{transform:rotate(2deg) translateY(-3px)}}" +
    "@keyframes usSoonShine{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}" +
    "@keyframes usSoonChrome{to{background-position:200% 0}}" +
    "@media (max-width:480px){.us-soon-card{padding:60px 22px 32px}.us-soon-x{top:14px;right:14px;width:34px;height:34px}.us-soon-fleet{gap:22px 6px;margin-bottom:50px}.us-soon-ship{padding:3px 8px;font-size:9.5px;letter-spacing:0}.us-soon-ship::before{width:3px;height:3px;margin-right:4px}.us-soon-title{font-size:1.5rem}.us-soon-flag{width:100px;height:67px}}" +
    "@media (prefers-reduced-motion:reduce){.us-soon,.us-soon-frame,.us-soon-frame::before,.us-soon-scan,.us-soon-card::after,.us-soon-flag,.us-soon-flag::after,.us-soon-title,.us-soon-card,.us-soon-ship,.us-soon-ship::before,.us-soon-ship::after{animation:none}}";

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

  // Steaua cu 5 colțuri a steagului american.
  function starPath(ctx, x, y, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.42;
      var a = rot + (i * Math.PI) / 5 - Math.PI / 2;
      var px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Cerul: stele americane 3D care vin foarte încet spre privitor + stele căzătoare (tot stele americane).
  function createSky(canvas) {
    var ctx = canvas.getContext("2d");
    var still = window.matchMedia("(prefers-reduced-motion: reduce)");
    var DEPTH = 900, SPEED = 0.03;
    var TINTS = ["255,255,255", "255,255,255", "255,255,255", "255,90,105", "130,165,255"];
    var w = 0, h = 0, stars = [], meteors = [], raf = 0, last = 0, nextMeteor = 0;
    function star(z) {
      return {
        x: (Math.random() - 0.5) * 900,
        y: (Math.random() - 0.5) * 560,
        z: z != null ? z : Math.random() * DEPTH,
        size: 0.9 + Math.random() * 1.3,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.0008,
        phase: Math.random() * 6.3,
        pulse: 0.0004 + Math.random() * 0.0006,
        tint: TINTS[Math.floor(Math.random() * TINTS.length)]
      };
    }
    function meteor() {
      var fromLeft = Math.random() < 0.5;
      var speed = 0.32 + Math.random() * 0.22;
      return {
        x: fromLeft ? Math.random() * w * 0.4 : w * 0.6 + Math.random() * w * 0.4,
        y: -20,
        vx: (fromLeft ? 1 : -1) * speed * 0.55,
        vy: speed,
        r: 4 + Math.random() * 3,
        rot: 0,
        spin: (Math.random() < 0.5 ? -1 : 1) * 0.006,
        tint: TINTS[Math.floor(Math.random() * TINTS.length)]
      };
    }
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!stars.length) for (var i = 0; i < 90; i++) stars.push(star());
    }
    function draw(time) {
      ctx.clearRect(0, 0, w, h);
      var focal = w * 0.5;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], k = focal / s.z;
        var x = w / 2 + s.x * k, y = h / 2 + s.y * k;
        if (x < -6 || x > w + 6 || y < -6 || y > h + 6) continue;
        var near = 1 - s.z / DEPTH;
        var alpha = (0.35 + 0.65 * near) * (0.78 + 0.22 * Math.sin(time * s.pulse + s.phase)) * Math.min(1, (DEPTH - s.z) / 160);
        ctx.fillStyle = "rgba(" + s.tint + "," + alpha.toFixed(3) + ")";
        starPath(ctx, x, y, s.size * (0.6 + 1.6 * near), s.rot);
        ctx.fill();
      }
      for (var j = 0; j < meteors.length; j++) {
        var m = meteors[j];
        var len = 90;
        var nx = -m.vx, ny = -m.vy, nl = Math.sqrt(nx * nx + ny * ny);
        var tx = m.x + (nx / nl) * len, ty = m.y + (ny / nl) * len;
        var grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
        grad.addColorStop(0, "rgba(" + m.tint + ",0.75)");
        grad.addColorStop(1, "rgba(" + m.tint + ",0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.save();
        ctx.shadowColor = "rgba(" + m.tint + ",0.9)";
        ctx.shadowBlur = 12;
        ctx.fillStyle = "rgba(" + m.tint + ",1)";
        starPath(ctx, m.x, m.y, m.r, m.rot);
        ctx.fill();
        ctx.restore();
      }
    }
    function frame(time) {
      var dt = Math.min(50, time - (last || time));
      last = time;
      for (var i = 0; i < stars.length; i++) {
        stars[i].z -= SPEED * dt;
        stars[i].rot += stars[i].spin * dt;
        if (stars[i].z < 1) stars[i] = star(DEPTH);
      }
      if (!nextMeteor) nextMeteor = time + 700;
      if (time >= nextMeteor) {
        meteors.push(meteor());
        nextMeteor = time + 1300 + Math.random() * 1700;
      }
      for (var j = meteors.length - 1; j >= 0; j--) {
        var m = meteors[j];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.rot += m.spin * dt;
        if (m.y > h + 40 || m.x < -120 || m.x > w + 120) meteors.splice(j, 1);
      }
      draw(time);
      raf = requestAnimationFrame(frame);
    }
    return {
      start: function () { size(); if (still.matches) draw(0); else raf = requestAnimationFrame(frame); },
      stop: function () { cancelAnimationFrame(raf); raf = 0; }
    };
  }

  window.showUsComingSoon = function () {
    if (document.querySelector(".us-soon")) return;
    if (!document.getElementById("usSoonStyle")) {
      var style = document.createElement("style");
      style.id = "usSoonStyle";
      style.textContent = STYLE;
      document.head.appendChild(style);
    }
    var t = TEXT;
    var previous = document.activeElement;
    var overlay = document.createElement("div");
    overlay.className = "us-soon";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "usSoonTitle");
    overlay.setAttribute("lang", "en-US");
    overlay.innerHTML =
      '<div class="us-soon-frame"><div class="us-soon-card">' +
      '<canvas class="us-soon-sky" aria-hidden="true"></canvas>' +
      '<div class="us-soon-scan" aria-hidden="true"></div>' +
      '<button type="button" class="us-soon-x" aria-label="Close"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
      '<ul class="us-soon-fleet" aria-hidden="true">' +
      ["ChatGPT", "Meta AI", "Claude", "Codex", "Gemini", "Copilot"].map(function (name, i) {
        return '<li class="us-soon-ship" style="--i:' + i + '">' + name + "</li>";
      }).join("") +
      "</ul>" +
      '<div class="us-soon-flag">' + FLAG + "</div>" +
      '<p class="us-soon-kicker">' + t.kicker + "</p>" +
      '<h2 class="us-soon-title" id="usSoonTitle">' + t.title + "</h2>" +
      '<p class="us-soon-body">' + t.body + "</p>" +
      '<p class="us-soon-note">' + t.note + "</p>" +
      '<button type="button" class="us-soon-ok">' + t.ok + "</button>" +
      "</div></div>";
    var sky;
    function close() {
      if (sky) sky.stop();
      overlay.remove();
      document.removeEventListener("keydown", onKey, true);
      if (previous && previous.focus) { try { previous.focus({ preventScroll: true }); } catch (e) { /* ignorat */ } }
    }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    }
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    overlay.querySelector(".us-soon-ok").addEventListener("click", close);
    overlay.querySelector(".us-soon-x").addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(overlay);
    sky = createSky(overlay.querySelector(".us-soon-sky"));
    sky.start();
    overlay.querySelector(".us-soon-ok").focus({ preventScroll: true });
  };
})();
