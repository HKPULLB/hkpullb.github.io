/* =========================================================================
   LLB Lab Bilingual Engine (English / Simplified Chinese)
   Elements use data-en="..." and data-zh="..." (or data-en-html / data-zh-html)
   ========================================================================= */
(function () {
  const STORAGE_KEY = "llblab_lang";

  function getSavedLang() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === "en" || v === "zh") return v;
    } catch (_) {}
    return "en";
  }

  function applyLanguage(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
    document.documentElement.dataset.lang = lang;

    // Update textContent elements
    document.querySelectorAll("[data-en][data-zh]").forEach((el) => {
      el.textContent = lang === "zh" ? el.dataset.zh : el.dataset.en;
    });

    // Update innerHTML elements
    document.querySelectorAll("[data-en-html][data-zh-html]").forEach((el) => {
      el.innerHTML = lang === "zh" ? el.dataset.zhHtml : el.dataset.enHtml;
    });

    // Update placeholder attributes
    document.querySelectorAll("[data-en-placeholder][data-zh-placeholder]").forEach((el) => {
      el.setAttribute(
        "placeholder",
        lang === "zh" ? el.dataset.zhPlaceholder : el.dataset.enPlaceholder
      );
    });

    // Update page title
    const titleEl = document.querySelector("title[data-en][data-zh]");
    if (titleEl) {
      document.title = lang === "zh" ? titleEl.dataset.zh : titleEl.dataset.en;
    }

    // Update toggle button label
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      const label = btn.querySelector("[data-lang-label]");
      if (label) label.textContent = lang === "zh" ? "EN" : "中文";
      btn.setAttribute("aria-pressed", lang === "zh" ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        lang === "zh" ? "Switch to English" : "切换到中文"
      );
    });

    // Notify dynamic renderers
    window.dispatchEvent(new CustomEvent("llb:langchange", { detail: { lang } }));
  }

  window.LLB_I18N = {
    getLang: () => document.documentElement.dataset.lang || getSavedLang(),
    setLang: (lang) => {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (_) {}
      applyLanguage(lang);
    },
    toggle: () => {
      const next = window.LLB_I18N.getLang() === "zh" ? "en" : "zh";
      window.LLB_I18N.setLang(next);
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => window.LLB_I18N.toggle());
    });
    applyLanguage(getSavedLang());
  });
})();
