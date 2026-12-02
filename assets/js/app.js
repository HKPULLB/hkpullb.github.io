/* =========================================================================
   LLB Lab Dynamic Renderers & Interactive UI
   - Mobile navigation toggle
   - Home news preview
   - People page (PI + Current Members with hover/tap childhood photo + Alumni)
   - Publications page (theme filter + search + year grouping)
   - Resources page news archive
   ========================================================================= */
(function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentLang() {
    return (window.LLB_I18N && window.LLB_I18N.getLang()) || "en";
  }

  // ---- Mobile menu ----
  function initMobileMenu() {
    const btn = document.querySelector("[data-menu-toggle]");
    const nav = document.querySelector("[data-nav-links]");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ---- News renderer (Home preview or Resources archive) ----
  function renderNews() {
    const containers = document.querySelectorAll("[data-news-list]");
    if (!containers.length || !window.LLB_NEWS) return;
    const lang = currentLang();

    containers.forEach((el) => {
      const limit = parseInt(el.dataset.newsLimit || "0", 10);
      const items = limit > 0 ? window.LLB_NEWS.slice(0, limit) : window.LLB_NEWS;
      el.innerHTML = items
        .map((item) => {
          const title = lang === "zh" ? item.titleZh : item.titleEn;
          const summary = lang === "zh" ? item.summaryZh : item.summaryEn;
          const moreLabel = lang === "zh" ? "查看详情 →" : "Read more →";
          const isExt = item.link && item.link.startsWith("http");
          const linkHtml = item.link
            ? `<p style="margin:.4rem 0 0"><a class="pub-doi" href="${esc(item.link)}"${isExt ? ' target="_blank" rel="noopener"' : ""}>${moreLabel}</a></p>`
            : "";
          return `
            <article class="news-item">
              <div class="news-item__date">${esc(item.date)}</div>
              <div>
                <h3 class="news-item__title">${esc(title)}</h3>
                <p class="news-item__desc">${esc(summary)}</p>
                ${linkHtml}
              </div>
            </article>
          `;
        })
        .join("");
    });
  }

  // ---- People page renderer ----
  function renderPeople() {
    const piEl = document.getElementById("pi-spotlight");
    const gridEl = document.getElementById("members-grid");
    const alumniFeatEl = document.getElementById("alumni-featured");
    const alumniOtherEl = document.getElementById("alumni-others");
    if (!window.LLB_PEOPLE) return;

    const lang = currentLang();
    const { director, current, alumniFeatured, alumniOthers } = window.LLB_PEOPLE;

    if (piEl && director) {
      const bios = lang === "zh" ? director.bioZh : director.bioEn;
      const role = lang === "zh" ? director.roleZh : director.roleEn;
      const hint = lang === "zh" ? "悬停/点击看童年照" : "Hover for childhood photo";
      piEl.innerHTML = `
        <div class="pi-card__photo member-card__media" style="border-bottom:0;cursor:pointer;" data-flip-photo>
          <img src="${esc(director.photo)}" alt="${esc(director.displayName)}" loading="eager">
          ${director.photoAlt ? `<img class="img-alt" src="${esc(director.photoAlt)}" alt="${esc(director.displayName)} (childhood photo)" loading="lazy"><span class="member-card__badge">${hint}</span>` : ""}
        </div>
        <div>
          <h3 class="pi-card__name">${esc(director.displayName)}</h3>
          <p class="pi-card__role">${esc(role)}</p>
          <div class="pi-card__bio">${bios.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          <div class="pi-card__links">
            <a class="btn btn--primary btn--sm" href="mailto:${esc(director.email)}">${lang === "zh" ? "联系邮箱" : "Email"}: ${esc(director.email)}</a>
            <a class="btn btn--outline btn--sm" href="publications.html">${lang === "zh" ? "查看实验室发表论文" : "View Publications"}</a>
          </div>
        </div>
      `;
    }

    if (gridEl && current) {
      const hint = lang === "zh" ? "悬停看童年照" : "Hover";
      gridEl.innerHTML = current
        .map((m) => {
          const role = lang === "zh" ? m.roleZh : m.roleEn;
          const bio = lang === "zh" ? m.bioZh : m.bioEn;
          const altHtml = m.photoAlt
            ? `<img class="img-alt" src="${esc(m.photoAlt)}" alt="${esc(m.name)} (alt photo)" loading="lazy"><span class="member-card__badge">${hint}</span>`
            : "";
          return `
            <article class="member-card">
              <div class="member-card__media"${m.photoAlt ? ' data-flip-photo style="cursor:pointer;"' : ""}>
                <img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">
                ${altHtml}
              </div>
              <div class="member-card__body">
                <h3 class="member-card__name">${esc(m.name)}</h3>
                <p class="member-card__role">${esc(role)}</p>
                <p class="member-card__bio">${esc(bio)}</p>
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (alumniFeatEl && alumniFeatured) {
      alumniFeatEl.innerHTML = alumniFeatured
        .map((a) => {
          const pos = lang === "zh" ? a.posZh : a.posEn;
          const linkBtn = a.url
            ? `<a class="btn btn--outline btn--sm" href="${esc(a.url)}" target="_blank" rel="noopener">${lang === "zh" ? "个人主页" : "Faculty Page"}</a>`
            : "";
          return `
            <div class="alumni-item">
              <div>
                <p class="alumni-item__name">${esc(a.name)}</p>
                <p class="alumni-item__pos">${esc(pos)}</p>
              </div>
              ${linkBtn}
            </div>
          `;
        })
        .join("");
    }

    if (alumniOtherEl && alumniOthers) {
      alumniOtherEl.innerHTML = alumniOthers
        .map((name) => `<span class="pill">${esc(name)}</span>`)
        .join("");
    }

    // Touch/click flip support for mobile devices
    document.querySelectorAll("[data-flip-photo]").forEach((box) => {
      box.addEventListener("click", () => box.classList.toggle("is-flipped"));
    });
  }

  // ---- Studies renderer (Research page & Participate page) ----
  function renderStudies() {
    if (!window.LLB_STUDIES) return;
    const lang = currentLang();
    const { active = [], archived = [] } = window.LLB_STUDIES;

    // 1. Research page: detailed active study cards
    const activeEl = document.getElementById("studies-active");
    if (activeEl) {
      activeEl.innerHTML = active
        .map((s) => {
          const title = lang === "zh" ? s.titleZh : s.titleEn;
          const status = lang === "zh" ? s.statusZh : s.statusEn;
          const summary = lang === "zh" ? s.summaryZh : s.summaryEn;
          const elig = lang === "zh" ? s.eligibilityZh : s.eligibilityEn;
          const format = lang === "zh" ? s.formatZh : s.formatEn;
          const reward = lang === "zh" ? s.rewardZh : s.rewardEn;
          const btns = (s.actions || [])
            .map((a) => {
              const lbl = lang === "zh" ? a.labelZh : a.labelEn;
              const cls = a.primary ? "btn btn--primary btn--sm" : "btn btn--outline btn--sm";
              const ext = a.url && a.url.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
              return `<a class="${cls}" href="${esc(a.url)}"${ext}>${esc(lbl)}</a>`;
            })
            .join("");
          return `
            <article class="study-card" id="${esc(s.id)}">
              <div class="study-card__head">
                <h3 class="study-card__title">${esc(title)}</h3>
                <span class="card__tag">${esc(status)}</span>
              </div>
              <p class="card__body">${esc(summary)}</p>
              <div class="study-facts">
                <div>
                  <div class="study-fact__label">${lang === "zh" ? "招募对象" : "Eligibility"}</div>
                  <p class="study-fact__val">${esc(elig)}</p>
                </div>
                <div>
                  <div class="study-fact__label">${lang === "zh" ? "形式与地点" : "Format & Location"}</div>
                  <p class="study-fact__val">${esc(format)}</p>
                </div>
                <div>
                  <div class="study-fact__label">${lang === "zh" ? "酬谢与反馈" : "Honorarium & Feedback"}</div>
                  <p class="study-fact__val">${esc(reward)}</p>
                </div>
              </div>
              ${btns ? `<div style="display:flex;gap:.6rem;flex-wrap:wrap;">${btns}</div>` : ""}
            </article>
          `;
        })
        .join("");
    }

    // 2. Research page: archived/recent study cards
    const archivedEl = document.getElementById("studies-archived");
    if (archivedEl) {
      archivedEl.innerHTML = archived
        .map((s) => {
          const tag = lang === "zh" ? s.tagZh : s.tagEn;
          const title = lang === "zh" ? s.titleZh : s.titleEn;
          const summary = lang === "zh" ? s.summaryZh : s.summaryEn;
          const emailHtml = s.contactEmail
            ? `<div class="card__footer"><a class="pub-doi" href="mailto:${esc(s.contactEmail)}">${esc(s.contactEmail)}</a></div>`
            : "";
          return `
            <article class="card">
              <span class="card__tag card__tag--slate">${esc(tag)}</span>
              <h3 class="card__title">${esc(title)}</h3>
              <p class="card__body">${esc(summary)}</p>
              ${emailHtml}
            </article>
          `;
        })
        .join("");
    }

    // 3. Participate page: family-friendly recruiting cards
    const partEl = document.getElementById("participate-studies");
    if (partEl) {
      partEl.innerHTML = active
        .map((s) => {
          const tag = lang === "zh" ? s.shortTagZh : s.shortTagEn;
          const title = lang === "zh" ? s.shortTitleZh || s.titleZh : s.shortTitleEn || s.titleEn;
          const summary =
            lang === "zh"
              ? s.participateSummaryZh || s.summaryZh
              : s.participateSummaryEn || s.summaryEn;
          const btns = (s.actions || [])
            .map((a) => {
              const lbl = lang === "zh" ? a.labelZh : a.labelEn;
              const cls = a.primary ? "btn btn--primary btn--sm" : "btn btn--outline btn--sm";
              const ext = a.url && a.url.startsWith("http") ? ' target="_blank" rel="noopener"' : "";
              return `<a class="${cls}" href="${esc(a.url)}"${ext}>${esc(lbl)}</a>`;
            })
            .join("");
          return `
            <article class="card">
              <span class="card__tag">${esc(tag)}</span>
              <h3 class="card__title">${esc(title)}</h3>
              <p class="card__body">${esc(summary)}</p>
              ${btns ? `<div class="card__footer">${btns}</div>` : ""}
            </article>
          `;
        })
        .join("");
    }
  }

  // ---- Publications page renderer ----
  let activeTheme = "all";
  let searchQuery = "";

  const THEME_LABELS = {
    mandarin: { en: "Mandarin Acquisition & DLD", zh: "汉语习得与发展性语言障碍" },
    bilingualism: { en: "Bilingualism", zh: "双语发展与评估" },
    lexical: { en: "Lexical-Semantic Development", zh: "词汇语义发展" }
  };

  function renderPublications() {
    const listEl = document.getElementById("pub-results");
    const countEl = document.getElementById("pub-count");
    if (!listEl || !window.LLB_PUBLICATIONS) return;

    const lang = currentLang();
    const q = searchQuery.trim().toLowerCase();

    const filtered = window.LLB_PUBLICATIONS.filter((p) => {
      if (activeTheme !== "all" && p.theme !== activeTheme) return false;
      if (q && !p.citation.toLowerCase().includes(q) && !String(p.year).includes(q)) {
        return false;
      }
      return true;
    }).sort((a, b) => b.year - a.year);

    if (countEl) {
      countEl.textContent =
        lang === "zh"
          ? `共显示 ${filtered.length} 篇文献（* 表示实验室学生作者）`
          : `Showing ${filtered.length} publications (* denotes student co-author)`;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<p class="card__body">${lang === "zh" ? "未找到匹配的文献。" : "No publications match your current filter."}</p>`;
      return;
    }

    // Group by year
    const byYear = new Map();
    filtered.forEach((p) => {
      if (!byYear.has(p.year)) byYear.set(p.year, []);
      byYear.get(p.year).push(p);
    });

    let html = "";
    byYear.forEach((items, year) => {
      html += `<h3 class="pub-group-year">${year}</h3><ul class="pub-list">`;
      items.forEach((p) => {
        const tLabel = THEME_LABELS[p.theme] ? THEME_LABELS[p.theme][lang] : p.theme;
        const doiHtml = p.doi
          ? `<a class="pub-doi" href="${esc(p.doi)}" target="_blank" rel="noopener">DOI / Link ↗</a>`
          : "";
        html += `
          <li class="pub-item">
            <div>${esc(p.citation)}</div>
            <div class="pub-item__meta">
              <span class="pub-badge">${esc(tLabel)}</span>
              ${doiHtml}
            </div>
          </li>
        `;
      });
      html += `</ul>`;
    });
    listEl.innerHTML = html;
  }

  function initPublicationsControls() {
    const tabs = document.querySelectorAll("[data-pub-theme]");
    const searchInput = document.getElementById("pub-search");
    if (!tabs.length && !searchInput) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeTheme = tab.dataset.pubTheme;
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        renderPublications();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        renderPublications();
      });
    }
  }

  // ---- Native Bilingual Form Handler (Formspree / Google Apps Script) ----
  function initLabForms() {
    const forms = document.querySelectorAll("[data-llb-form]");
    if (!forms.length) return;

    forms.forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const lang = currentLang();
        const key = form.dataset.llbForm;
        const cfg = window.LLB_FORMS || {};
        const endpoint =
          key === "study" ? cfg.studyInterestEndpoint : cfg.joinTeamEndpoint;
        const statusEl = form.querySelector("[data-form-status]");
        const submitBtn = form.querySelector('button[type="submit"]');

        // Honeypot spam check
        const hp = form.querySelector('input[name="_gotcha"]');
        if (hp && hp.value) return;

        function showStatus(ok, msg) {
          if (!statusEl) return;
          statusEl.textContent = msg;
          statusEl.className =
            "form-status is-visible " + (ok ? "form-status--ok" : "form-status--err");
        }

        if (!endpoint) {
          const fallbackEmail = cfg.labGroupEmail || "dr-li.sheng@polyu.edu.hk";
          showStatus(
            false,
            lang === "zh"
              ? `表单后台接口尚未配置：请在 data/studies.js 的 LLB_FORMS 中填入 Formspree 或 Google Apps Script 地址（当前可直接发送邮件至 ${fallbackEmail}）。`
              : `Form endpoint not configured yet: paste your Formspree or Google Apps Script URL in data/studies.js (or email ${fallbackEmail} directly).`
          );
          return;
        }

        const originalBtnText = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = lang === "zh" ? "正在提交..." : "Submitting...";
        }

        try {
          const formData = new FormData(form);
          formData.append("formType", key);
          formData.append("submittedAt", new Date().toISOString());
          if (endpoint.includes("formsubmit.co")) {
            formData.append("_template", "table");
            formData.append("_captcha", "false");
          }

          const isGoogleScript = endpoint.includes("script.google.com");
          if (isGoogleScript) {
            // Google Apps Script Web App accepts form-encoded POST seamlessly
            await fetch(endpoint, {
              method: "POST",
              mode: "no-cors",
              body: formData
            });
            form.reset();
            showStatus(
              true,
              lang === "zh"
                ? "提交成功！感谢您的填写，我们已收到您的信息并将尽快联系您。"
                : "Thank you! Your information has been submitted and recorded."
            );
          } else {
            // Formspree / standard JSON endpoint
            const resp = await fetch(endpoint, {
              method: "POST",
              headers: { Accept: "application/json" },
              body: formData
            });
            if (resp.ok) {
              form.reset();
              showStatus(
                true,
                lang === "zh"
                  ? "提交成功！感谢您的填写，我们已收到您的信息并将尽快联系您。"
                  : "Thank you! Your information has been submitted and recorded."
              );
            } else {
              throw new Error("HTTP " + resp.status);
            }
          }
        } catch (err) {
          const fallbackEmail = cfg.labGroupEmail || "dr-li.sheng@polyu.edu.hk";
          showStatus(
            false,
            lang === "zh"
              ? `提交遇到网络问题，请稍后重试或直接发送邮件至 ${fallbackEmail}。`
              : `Submission failed due to a network error. Please try again or email ${fallbackEmail}.`
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      });
    });
  }

  function renderAllDynamic() {
    renderNews();
    renderPeople();
    renderStudies();
    renderPublications();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initPublicationsControls();
    initLabForms();
    renderAllDynamic();
  });

  window.addEventListener("llb:langchange", renderAllDynamic);
})();
