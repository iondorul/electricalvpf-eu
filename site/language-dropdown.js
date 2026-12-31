class LanguageDropdownControl {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.toggleId = `${containerId}-toggle`;
    this.menuId = `${containerId}-menu`;
    // Cheia de limbă e configurabilă: pe electricalvpf.app vitrina folosește aceeași cheie ca
    // aplicația ("locale", vezi frontend/js/i18n.js), ca limba aleasă aici să rămână și după login.
    this.storageKey = window.SITE_LANG_STORAGE_KEY || "electricalvpf_lang";

    // Listă completă cu codurile pentru steaguri oficiale (folosind coduri ISO pentru imagini SVG sau clase dedicate)
    this.languages = [
      { code: "en", name: "English", flagCode: "gb" },
      { code: "de", name: "Deutsch", flagCode: "de" },
      { code: "it", name: "Italiano", flagCode: "it" },
      { code: "nl", name: "Nederlands", flagCode: "nl" },
      { code: "no", name: "Norsk", flagCode: "no" },
      { code: "pl", name: "Polski", flagCode: "pl" },
      { code: "ro", name: "Română", flagCode: "ro" },
      { code: "ru", name: "Русский", flagCode: "ru" },
      { code: "sv", name: "Svenska", flagCode: "se" },
      { code: "tr", name: "Türkçe", flagCode: "tr" },
      { code: "uk", name: "Українська", flagCode: "ua" },
    ];
    // Limbile arătate în selector (decizie PO, 7 decembrie 2026): ne concentrăm pe țările unde
    // integrăm și fiscalitatea, cultura și obiceiurile. Celelalte doar se ASCUND din listă —
    // paginile (/it/, /pl/…) și traducerile rămân și funcționează. Pentru a le readuce, scoate comentariul.
    this.selectorCodes = [
      "en",
      "de",
      "nl",
      "no",
      "ro",
      // "it",
      // "pl",
      // "ru",
      // "sv",
      // "tr",
      // "uk",
    ];
    this.currentLang = this.resolveInitialLang();
    this.init();
  }

  isSupported(code) {
    return this.languages.some((l) => l.code === code);
  }

  // Paginile statice (/ = English, /ro/, /no/, /nl/, /it/, /pl/, /sv/, /tr/, /uk/, /ru/;
  // templates/home.html → site/tools/build-home-pages.js) au limba în URL: SITE_PAGE_LANG. Acolo limba
  // URL-ului e limba inițială — o preferință salvată pentru o limbă care ARE pagină proprie
  // (SITE_PAGE_URLS) nu o rescrie; o limbă fără pagină proprie se aplică prin traducere în browser.
  // Fără SITE_PAGE_LANG (ex. vitrina .eu): limba salvată -> limba browserului (doar dacă SITE_LANG_DETECT) -> English.

  resolveInitialLang() {
    let stored = null;
    try {
      stored = localStorage.getItem(this.storageKey);
    } catch (err) {
      stored = null;
    }
    const pageLang = window.SITE_PAGE_LANG;
    if (pageLang && this.isSupported(pageLang)) {
      // Paginile cu modelul de ofertă există în fiecare limbă (SITE_PAGE_STRICT): limba adresei rămâne mereu.
      if (window.SITE_PAGE_STRICT) {
        if (!stored) {
          try { localStorage.setItem(this.storageKey, pageLang); } catch (err) { /* stocare indisponibilă */ }
        }
        return pageLang;
      }
      if (stored && this.isSupported(stored) && !(window.SITE_PAGE_URLS || {})[stored]) return stored;
      // Nimic salvat: limba paginii devine preferința (ca Înregistrarea/aplicația să se deschidă în aceeași limbă).
      if (!stored) {
        try {
          localStorage.setItem(this.storageKey, pageLang);
        } catch (err) {
          /* stocare indisponibilă */
        }
      }
      return pageLang;
    }
    if (stored && this.isSupported(stored)) return stored;

    if (window.SITE_LANG_DETECT) {
      const preferred = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
      for (const raw of preferred) {
        let code = String(raw || "").toLowerCase().split("-")[0];
        if (code === "nb" || code === "nn") code = "no";
        if (this.isSupported(code)) return code;
      }
    }
    return "en";
  }

  init() {
    if (!this.container) return;
    this.render();
    this.attachEvents();
    // Desktop and hamburger controls share the page language, even while hidden.
    document.addEventListener("site:lang-applied", (event) => {
      const lang = event.detail?.lang;
      if (!this.isSupported(lang) || lang === this.currentLang) return;
      this.currentLang = lang;
      this.render();
      this.attachEvents();
    });
    this.applyLanguage(this.currentLang);
  }

  render() {
    const currentLangObj =
      this.languages.find((l) => l.code === this.currentLang) ||
      this.languages[0];

    this.container.innerHTML = `
            <div class="lang-dropdown-wrapper" style="position: relative; display: inline-block;">
                <button id="${this.toggleId}" class="lang-btn" style="background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-main); padding: 8px 14px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 500; font-size: 0.9rem;">
                    <img src="https://flagcdn.com/20x15/${currentLangObj.flagCode}.png" srcset="https://flagcdn.com/40x30/${currentLangObj.flagCode}.png 2x" alt="${currentLangObj.name}" style="width: 20px; height: 15px; border-radius: 2px; object-fit: cover;">
                    <span class="lang-btn-label"><span class="lang-btn-name">${currentLangObj.name} </span><span class="lang-btn-code" aria-hidden="true" style="font-size: 0.75rem; letter-spacing: 0.04em;">${currentLangObj.code.toUpperCase()}</span></span>
                    <i class="fas fa-chevron-down lang-caret" aria-hidden="true"></i>
                </button>
                <div id="${this.menuId}" class="lang-menu" style="display: none; position: absolute; right: 0; top: 115%; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; box-shadow: 0 10px 25px var(--shadow-color); z-index: 1000; min-width: 190px; max-height: 260px; overflow-y: auto; padding: 6px 0;">
                    ${this.languages
                      .filter((lang) => this.selectorCodes.includes(lang.code))
                      // 🇺🇸 English (US) scos din listă (decizie PO, 25 decembrie 2026): engleza e o singură limbă.
                      // .flatMap((lang) => (lang.code === "en" ? [lang, { code: "us", name: "English", flagCode: "us" }] : [lang]))
                      .map(
                        (lang) => `
                        <div class="lang-option ${lang.code === this.currentLang ? "active" : ""}" data-code="${lang.code}" style="padding: 9px 14px; display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 0.9rem; color: var(--text-main); transition: background 0.15s;">
                            <img src="https://flagcdn.com/20x15/${lang.flagCode}.png" srcset="https://flagcdn.com/40x30/${lang.flagCode}.png 2x" alt="${lang.name}" style="width: 20px; height: 15px; border-radius: 2px; object-fit: cover;">
                            <span>${lang.name} <span aria-hidden="true" style="font-size: 0.75rem; letter-spacing: 0.04em;">(${lang.code.toUpperCase()})</span></span>
                        </div>
                    `,
                      )
                      .join("")}
                </div>
            </div>
        `;
  }

  // Fereastra „Statele Unite — în pregătire” (decizie PO, 7 decembrie 2026), încărcată la cerere.
  showUsComingSoon() {
    if (window.showUsComingSoon) return window.showUsComingSoon();
    const script = document.createElement("script");
    script.src = "/site/us-coming-soon.js?v=20261225-no-us";
    script.onload = () => window.showUsComingSoon && window.showUsComingSoon();
    document.head.appendChild(script);
  }

  attachEvents() {
    const btn = document.getElementById(this.toggleId);
    const menu = document.getElementById(this.menuId);
    const wrapper = btn.parentElement;
    let closeTimer;
    const setOpen = (open) => {
      clearTimeout(closeTimer);
      wrapper.classList.toggle("is-open", open);
      menu.style.display = open ? "block" : "none";
      btn.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
    };
    btn.type = "button";
    btn.setAttribute("aria-controls", this.menuId);
    setOpen(false);
    // data-click-only: în meniul „?” (Ajutor) lista se deschide doar la click, ca acordeon —
    // la hover ar sări peste rândurile de dedesubt (Afișare, Contact).
    const canHover = () =>
      !this.container.hasAttribute("data-click-only") && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    wrapper.addEventListener("mouseenter", () => {
      if (canHover()) setOpen(true);
    });
    wrapper.addEventListener("mouseleave", () => {
      if (canHover()) closeTimer = setTimeout(() => setOpen(false), 150);
    });
    wrapper.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        btn.focus();
      }
    });
    wrapper.addEventListener("focusout", (event) => {
      // Touch browsers may blur the toggle without focusing the tapped option.
      // Let the option/outside click handle that case after the tap completes.
      if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) setOpen(false);
    });

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!wrapper.classList.contains("is-open"));
    });

    if (this.closeOnOutsideClick) document.removeEventListener("click", this.closeOnOutsideClick);
    this.closeOnOutsideClick = (event) => {
      if (!wrapper.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", this.closeOnOutsideClick);

    menu.querySelectorAll(".lang-option").forEach((option) => {
      option.addEventListener("click", () => {
        setOpen(false);
        const selectedLang = option.getAttribute("data-code");
        if (selectedLang === "us") {
          this.showUsComingSoon();
          return;
        }
        this.currentLang = selectedLang;
        try {
          localStorage.setItem(this.storageKey, selectedLang);
        } catch (err) {
          /* stocarea indisponibilă (mod privat) — limba se aplică oricum pe pagina curentă */
        }
        // Limbile cu pagină proprie (SITE_PAGE_URLS): alegerea lor navighează la URL-ul limbii.
        const pageUrls = window.SITE_PAGE_URLS;
        if (pageUrls && pageUrls[selectedLang] && selectedLang !== window.SITE_PAGE_LANG) {
          window.location.href = pageUrls[selectedLang] + window.location.hash;
          return;
        }
        this.render();
        this.attachEvents();
        this.applyLanguage(selectedLang);
      });
    });
  }

  applyLanguage(lang) {
    if (typeof translations === "undefined" || !translations[lang]) return;
    const dict = translations[lang];

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      // Cheie lipsă în limba aleasă -> English (nu textul static din HTML, care e în română).
      const value = dict[key] || (translations.en && translations.en[key]);
      if (value) el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      if (dict[key]) el.setAttribute("aria-label", dict[key]);
    });

    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      const value = dict[key] || (translations.en && translations.en[key]);
      if (value) el.setAttribute("title", value);
    });

    const title = document.querySelector("title[data-i18n]");
    if (title && dict[title.dataset.i18n])
      document.title = dict[title.dataset.i18n];
    document.documentElement.lang = lang;
    // Elementele construite din JS (ex. tooltip-urile de module) nu au data-i18n — se refac la acest semnal.
    document.dispatchEvent(new CustomEvent("site:lang-applied", { detail: { lang } }));
  }
}
