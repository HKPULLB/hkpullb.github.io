/* =========================================================================
   LLB Lab Trilingual Engine (English / Simplified Chinese / Traditional Chinese)
   Elements use data-en="...", data-zh="...", and optional data-zh-hant="..."
   (plus *-html and *-placeholder variants; zh-hant falls back to zh if absent)
   ========================================================================= */
(function () {
  const STORAGE_KEY = "llblab_lang";
  const SUPPORTED = ["en", "zh", "zh-hant"];

  function getSavedLang() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.includes(v)) return v;
    } catch (_) {}
    return "en";
  }

  function pickDataset(el, lang, base) {
    if (lang === "zh-hant") {
      return el.dataset[base + "ZhHant"] || el.dataset[base + "Zh"] || el.dataset[base + "En"] || "";
    }
    if (lang === "zh") return el.dataset[base + "Zh"] || el.dataset[base + "En"] || "";
    return el.dataset[base + "En"] || "";
  }

  function applyLanguage(lang) {
    const safeLang = SUPPORTED.includes(lang) ? lang : "en";
    document.documentElement.lang =
      safeLang === "zh-hant" ? "zh-Hant-HK" : safeLang === "zh" ? "zh-Hans" : "en";
    document.documentElement.dataset.lang = safeLang;

    // Update textContent elements
    document.querySelectorAll("[data-en][data-zh]").forEach((el) => {
      if (safeLang === "zh-hant") {
        el.textContent = el.dataset.zhHant || el.dataset.zh;
      } else {
        el.textContent = safeLang === "zh" ? el.dataset.zh : el.dataset.en;
      }
    });

    // Update innerHTML elements
    document.querySelectorAll("[data-en-html][data-zh-html]").forEach((el) => {
      if (safeLang === "zh-hant") {
        el.innerHTML = el.dataset.zhHantHtml || el.dataset.zhHtml;
      } else {
        el.innerHTML = safeLang === "zh" ? el.dataset.zhHtml : el.dataset.enHtml;
      }
    });

    // Update placeholder attributes
    document.querySelectorAll("[data-en-placeholder][data-zh-placeholder]").forEach((el) => {
      const val =
        safeLang === "zh-hant"
          ? el.dataset.zhHantPlaceholder || el.dataset.zhPlaceholder
          : safeLang === "zh"
          ? el.dataset.zhPlaceholder
          : el.dataset.enPlaceholder;
      el.setAttribute("placeholder", val);
    });

    // Update page title
    const titleEl = document.querySelector("title[data-en][data-zh]");
    if (titleEl) {
      document.title =
        safeLang === "zh-hant"
          ? titleEl.dataset.zhHant || titleEl.dataset.zh
          : safeLang === "zh"
          ? titleEl.dataset.zh
          : titleEl.dataset.en;
    }

    // Update segmented language buttons
    document.querySelectorAll("[data-lang-set]").forEach((btn) => {
      const active = btn.dataset.langSet === safeLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    // Legacy single toggle support (cycles en -> zh -> zh-hant -> en)
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      const label = btn.querySelector("[data-lang-label]");
      if (label) {
        label.textContent =
          safeLang === "en" ? "简" : safeLang === "zh" ? "繁" : "EN";
      }
      btn.setAttribute("aria-pressed", safeLang !== "en" ? "true" : "false");
    });

    // Notify dynamic renderers
    window.dispatchEvent(new CustomEvent("llb:langchange", { detail: { lang: safeLang } }));
  }

  window.LLB_I18N = {
    getLang: () => {
      const d = document.documentElement.dataset.lang;
      return SUPPORTED.includes(d) ? d : getSavedLang();
    },
    pick: pickDataset,
    setLang: (lang) => {
      const safeLang = SUPPORTED.includes(lang) ? lang : "en";
      try {
        localStorage.setItem(STORAGE_KEY, safeLang);
      } catch (_) {}
      applyLanguage(safeLang);
    },
    toggle: () => {
      const cur = window.LLB_I18N.getLang();
      const idx = SUPPORTED.indexOf(cur);
      const next = SUPPORTED[(idx + 1) % SUPPORTED.length];
      window.LLB_I18N.setLang(next);
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lang-set]").forEach((btn) => {
      btn.addEventListener("click", () => window.LLB_I18N.setLang(btn.dataset.langSet));
    });
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => window.LLB_I18N.toggle());
    });
    applyLanguage(getSavedLang());
  });
})();
