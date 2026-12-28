// Sitekey Cloudflare Turnstile — public prin design (spre deosebire de secret
// key, care rămâne doar server-side, în .env/Render, niciodată în acest fișier).
// Alegere automată după hostname, NU după un flag manual: pe orice hostname
// diferit de producție (localhost, 127.0.0.1, un IP de rețea locală etc.)
// folosim sitekey-ul de test Cloudflare "always passes"
// (1x00000000000000000000AA — documentat oficial, nu e un secret), fiindcă
// widgetul real e legat de domeniul electricalvpf.app și eșuează cu Error
// 110200 pe orice alt hostname.
const IS_PRODUCTION_HOST = window.location.hostname === "electricalvpf.app";

// Doar localhost/127.0.0.1 (backend local pornit prin `npm start`, port 3000)
// — NU orice hostname non-producție (ex. preview Cloudflare Pages), care nu
// are un backend local la care să ajungă oricum, deci rămâne pe API_BASE_URL
// de producție implicit. Backend-ul de producție (server.js) exclude explicit
// 127.0.0.1:5500 din CORS când NODE_ENV=production (hardening intenționat) —
// de-asta e nevoie de acest API local separat pentru testare pe localhost, nu
// doar de sitekey-ul de test Turnstile de mai sus.
const IS_LOCAL_DEV_HOST =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const CONFIG = {
  API_BASE_URL: IS_LOCAL_DEV_HOST
    ? "http://localhost:3000/api"
    : "https://api.electricalvpf.app/api",
  DEFAULT_PAGE_LIMIT: 10,
  TURNSTILE_SITEKEY: IS_PRODUCTION_HOST
    ? "0x4AAAAAAEhwMpJSAibPzncZ"
    : "1x00000000000000000000AA",
};

// Sesiunea de autentificare (JWT) — SINGURUL loc care știe unde stă tokenul.
// Aici și nu într-un fișier separat: config.js e încărcat înaintea oricărui
// alt script pe toate paginile (aplicație, login, vitrină).
//   • „Ține-mă minte” bifat   → localStorage (rămâne după închiderea browserului).
//   • „Ține-mă minte” nebifat → sessionStorage (dispare la închiderea tab-urilor/browserului).
// Niciodată în ambele: setToken() șterge copia din cealaltă stocare.
// sessionStorage e per tab, așa că un tab NOU (ex. „+ Add Customer”, ctrl+click)
// cere tokenul tab-urilor deja deschise prin BroadcastChannel (restore()).
// Fără cookie-uri — Politica de Cookie-uri promite că aplicația nu setează niciunul.
const AuthSession = (() => {
  const TOKEN_KEY = "token";
  const LEGACY_KEYS = ["user"];
  const CHANNEL_NAME = "evpf-auth";
  const HANDOFF_TIMEOUT_MS = 400;

  function storage(kind) {
    try {
      return kind === "local" ? window.localStorage : window.sessionStorage;
    } catch (err) {
      return null; // stocare blocată (setări de confidențialitate stricte)
    }
  }

  function read(kind) {
    try {
      return storage(kind)?.getItem(TOKEN_KEY) || null;
    } catch (err) {
      return null;
    }
  }

  function write(kind, token) {
    try {
      storage(kind)?.setItem(TOKEN_KEY, token);
    } catch (err) {
      /* stocare plină/blocată — tokenul rămâne doar în cealaltă stocare */
    }
  }

  function removeFrom(kind) {
    try {
      const s = storage(kind);
      if (!s) return;
      s.removeItem(TOKEN_KEY);
      LEGACY_KEYS.forEach((key) => s.removeItem(key));
    } catch (err) {
      /* nimic de șters */
    }
  }

  // Doar pentru a compara conturi (id-ul din payload), NU pentru validare —
  // validarea reală e mereu pe server.
  function accountId(token) {
    try {
      const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(atob(part.padEnd(part.length + ((4 - (part.length % 4)) % 4), "="))).id ?? null;
    } catch (err) {
      return null;
    }
  }

  function getToken() {
    return read("local") || read("session");
  }

  function emit(type) {
    window.dispatchEvent(new CustomEvent("erp:auth-changed", { detail: { type } }));
  }

  let channel = null;
  try {
    if (typeof BroadcastChannel !== "undefined") channel = new BroadcastChannel(CHANNEL_NAME);
  } catch (err) {
    channel = null;
  }

  function post(message) {
    try {
      channel?.postMessage(message);
    } catch (err) {
      /* canal închis — celelalte tab-uri se vor sincroniza la următoarea cerere API */
    }
  }

  if (channel) {
    channel.addEventListener("message", (event) => {
      const msg = event.data || {};
      if (msg.type === "request") {
        // Doar tokenul de sesiune se predă: unul „ținut minte” e deja vizibil
        // tab-ului nou direct din localStorage.
        const token = read("session");
        if (token) post({ type: "share", id: msg.id, token });
      } else if (msg.type === "login") {
        const previous = getToken();
        if (msg.remember) {
          removeFrom("session");
        } else {
          write("session", msg.token);
        }
        if (previous && accountId(previous) !== accountId(msg.token)) emit("account-switched");
      } else if (msg.type === "logout") {
        // O sesiune expirată (msg.token setat) închide doar tab-urile cu ACELAȘI
        // token; un logout explicit (fără token) le închide pe toate.
        const mine = getToken();
        if (msg.token && mine && mine !== msg.token) return;
        removeFrom("local");
        removeFrom("session");
        emit("logout");
      }
    });
  }

  let restorePromise = null;

  return {
    getToken,

    hasToken() {
      return Boolean(getToken());
    },

    isRemembered() {
      return Boolean(read("local"));
    },

    setToken(token, remember) {
      if (remember) {
        write("local", token);
        removeFrom("session");
      } else {
        write("session", token);
        removeFrom("local");
      }
      restorePromise = Promise.resolve(true);
      post({ type: "login", token, remember: Boolean(remember) });
    },

    // Logout explicit: șterge ambele stocări în acest tab și în toate celelalte.
    clear() {
      removeFrom("local");
      removeFrom("session");
      post({ type: "logout" });
    },

    // Token respins de server (SESSION_EXPIRED/TOKEN_INVALID): același efect,
    // dar celelalte tab-uri se închid doar dacă folosesc exact acest token.
    clearRejected(token) {
      // Un token refuzat nu mai poate comuta pe acel cont: rămâne în „Firmele mele”, cu login.
      try { window.AccountList && window.AccountList.forgetToken(token || getToken()); } catch (err) { /* nimic */ }
      removeFrom("local");
      removeFrom("session");
      post({ type: "logout", token: token || null });
    },

    // Rezolvă cu true dacă există un token — local sau primit de la un tab deschis.
    restore() {
      if (getToken()) return Promise.resolve(true);
      if (restorePromise) return restorePromise.then(() => Boolean(getToken()));
      if (!channel) return Promise.resolve(false);

      restorePromise = new Promise((resolve) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const timer = setTimeout(() => {
          channel.removeEventListener("message", onShare);
          resolve(Boolean(getToken()));
        }, HANDOFF_TIMEOUT_MS);

        function onShare(event) {
          const msg = event.data || {};
          if (msg.type !== "share" || msg.id !== id || !msg.token) return;
          clearTimeout(timer);
          channel.removeEventListener("message", onShare);
          if (!getToken()) write("session", msg.token);
          resolve(true);
        }

        channel.addEventListener("message", onShare);
        post({ type: "request", id });
      });
      // Un eșec nu e definitiv: tab-ul poate cere din nou (ex. după un login în alt tab).
      return restorePromise.then((ok) => {
        if (!ok) restorePromise = null;
        return ok;
      });
    },
  };
})();

window.AuthSession = AuthSession;

// Firmele mele — comutatorul din bara de sus (shell.js#initAccountSwitch). Fiecare firmă = un cont separat;
// aici ținem doar lista conturilor folosite în acest browser. Tokenul se păstrează DOAR pentru conturile
// logate cu „Ține-mă minte” (ca și până acum, în localStorage); celelalte apar în listă, dar cer login.
// Validarea rămâne pe server: un token expirat e refuzat, iar contul cere din nou parola.
const AccountList = (() => {
  const KEY = "evpf-accounts";
  const read = () => {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list.filter((a) => a && a.id != null && a.email) : [];
    } catch (err) { return []; }
  };
  const write = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 10))); } catch (err) { /* stocare plină */ } };
  return {
    all: read,
    // Contul curent (după /auth/me): datele la zi + tokenul, dacă e „ținut minte”.
    remember(user, token, remembered) {
      if (!user || user.id == null || !user.email) return;
      const list = read().filter((a) => String(a.id) !== String(user.id));
      list.unshift({
        id: user.id, email: user.email, name: user.full_name || "", company: user.company_name || "",
        country: (user.document_defaults && user.document_defaults.fiscal_country) || "",
        token: remembered && token ? token : null,
      });
      write(list);
    },
    // Deconectare: contul rămâne în listă, dar fără token (cere din nou parola).
    forgetToken(token) {
      if (!token) return;
      write(read().map((a) => (a.token === token ? { ...a, token: null } : a)));
    },
    remove(id) { write(read().filter((a) => String(a.id) !== String(id))); },
  };
})();
window.AccountList = AccountList;

// Țara firmei (Setări → Date Firmă) decide modulele fiscale — ca la marii jucători („fiscal localization”):
// România → e-Factura (ANAF), Registre, Județ/CNP. Limba aplicației e doar traducere și NU le schimbă.
// Valoarea vine din /auth/me (document_defaults.fiscal_country, utils.js) și e ținută local, ca meniul
// să fie corect încă de la prima afișare. <html data-company-country="RO"> ascunde/arată [data-ro-only].
window.CompanyCountry = {
  get() {
    try { return String(localStorage.getItem("appCountry") || "").toUpperCase(); } catch (err) { return ""; }
  },
  is(code) { return this.get() === String(code || "").toUpperCase(); },
  set(code) {
    const value = /^[A-Za-z]{2}$/.test(String(code || "")) ? String(code).toUpperCase() : "";
    const changed = value !== this.get();
    try { value ? localStorage.setItem("appCountry", value) : localStorage.removeItem("appCountry"); } catch (err) { /* stocare indisponibilă */ }
    document.documentElement.setAttribute("data-company-country", value);
    if (changed) document.dispatchEvent(new CustomEvent("erp:company-country", { detail: value }));
  },
};
document.documentElement.setAttribute("data-company-country", window.CompanyCountry.get());
