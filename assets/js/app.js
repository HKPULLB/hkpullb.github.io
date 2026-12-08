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

  // ---- News Modal & Renderers (News page + optional carousel) ----
  let carouselIdx = 0;
  let carouselTimer = null;
  let carouselWired = false;
  let activeNewsModalIdx = null;
  let activeNewsModalList = null;
  let newsModalWired = false;

  function wireNewsModal() {
    if (newsModalWired) return;
    const modal = document.getElementById("news-modal");
    if (!modal) return;
    newsModalWired = true;
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeNewsModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNewsModal();
    });
  }

  function getCarouselItems() {
    if (!window.LLB_NEWS) return [];
    const featured = window.LLB_NEWS.filter((n) => n.featured !== false);
    return featured.slice(0, 5);
  }

  function openNewsModal(idx, itemsList) {
    const items = itemsList || window.LLB_NEWS || [];
    const item = items[idx];
    const modal = document.getElementById("news-modal");
    const box = document.getElementById("news-modal-content");
    if (!item || !modal || !box) return;

    wireNewsModal();
    activeNewsModalIdx = idx;
    activeNewsModalList = items;
    const lang = currentLang();
    const title = lang === "zh" ? item.titleZh : item.titleEn;
    const summary = lang === "zh" ? item.summaryZh : item.summaryEn;
    const img = item.image || "assets/images/polyu-campus.jpg";
    const tag = lang === "zh" ? "实验室动态" : "Lab News";
    const isExt = item.link && item.link.startsWith("http");
    const linkLabel = lang === "zh"
      ? (isExt ? "访问相关链接 ↗" : "前往相关页面 →")
      : (isExt ? "Open External Link ↗" : "View Related Page →");
    const actionHtml = item.link
      ? `<div style="margin-top:1.1rem;"><a class="btn btn--primary btn--sm" href="${esc(item.link)}"${isExt ? ' target="_blank" rel="noopener"' : ""}>${linkLabel}</a></div>`
      : "";

    box.innerHTML = `
      <button class="modal-close" type="button" id="close-news-modal" aria-label="Close" style="background:rgba(255,255,255,0.92);z-index:10;">&times;</button>
      <div class="modal-news__media">
        <img src="${esc(img)}" alt="${esc(title)}">
      </div>
      <div class="modal-news__body">
        <div class="slide-meta" style="margin-bottom:0.45rem;">
          <span class="card__tag">${tag}</span>
          <span class="slide-date">${esc(item.date)}</span>
        </div>
        <h3 class="pi-card__name" id="modal-news-title" style="font-size:1.32rem;margin-bottom:0.65rem;">${esc(title)}</h3>
        <div class="pi-card__bio"><p>${esc(summary)}</p></div>
        ${actionHtml}
      </div>
    `;

    modal.classList.add("is-open");
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
    const closeBtn = document.getElementById("close-news-modal");
    if (closeBtn) closeBtn.addEventListener("click", closeNewsModal);
  }

  function closeNewsModal() {
    const modal = document.getElementById("news-modal");
    if (modal) modal.classList.remove("is-open");
    activeNewsModalIdx = null;
    activeNewsModalList = null;
  }

  function renderHeroCarousel() {
    const slidesEl = document.getElementById("carousel-slides");
    const dotsEl = document.getElementById("car-dots");
    const statusEl = document.getElementById("car-status");
    const boxEl = document.getElementById("hero-news-carousel");
    if (!slidesEl || !boxEl || !window.LLB_NEWS) return;

    const items = getCarouselItems();
    if (!items.length) return;
    if (carouselIdx >= items.length) carouselIdx = 0;
    const lang = currentLang();

    slidesEl.innerHTML = items
      .map((item, idx) => {
        const title = lang === "zh" ? item.titleZh : item.titleEn;
        const img = item.image || "assets/images/polyu-campus.jpg";
        const tag = lang === "zh" ? "实验室动态" : "Lab News";
        const btnLabel = lang === "zh" ? "查看详情" : "Read Details";
        return `
          <article class="slide-item${idx === carouselIdx ? " is-active" : ""}">
            <div class="slide-media" data-open-news="${idx}" role="button" tabindex="0" aria-label="${esc(title)}">
              <img src="${esc(img)}" alt="${esc(title)}">
            </div>
            <div class="slide-caption">
              <div class="slide-caption__main">
                <div class="slide-meta">
                  <span class="card__tag">${tag}</span>
                  <span class="slide-date">${esc(item.date)}</span>
                </div>
                <h1 class="slide-title" data-open-news="${idx}">${esc(title)}</h1>
              </div>
              <div class="slide-caption__actions">
                <button class="btn btn--outline btn--sm" type="button" data-open-news="${idx}">${btnLabel} →</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    slidesEl.querySelectorAll("[data-open-news]").forEach((el) => {
      const idx = parseInt(el.dataset.openNews, 10);
      el.addEventListener("click", () => openNewsModal(idx, items));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openNewsModal(idx, items);
        }
      });
    });

    if (dotsEl) {
      dotsEl.innerHTML = items
        .map(
          (_, idx) =>
            `<button class="car-dot${idx === carouselIdx ? " is-active" : ""}" type="button" data-car-dot="${idx}" aria-label="Slide ${idx + 1}"></button>`
        )
        .join("");
      dotsEl.querySelectorAll("[data-car-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          carouselIdx = parseInt(dot.dataset.carDot, 10);
          renderHeroCarousel();
        });
      });
    }

    if (statusEl) {
      statusEl.textContent = `${carouselIdx + 1} / ${items.length}`;
    }

    wireNewsModal();
    if (activeNewsModalIdx !== null) {
      openNewsModal(activeNewsModalIdx, activeNewsModalList || items);
    }

    if (!carouselWired) {
      carouselWired = true;
      const prevBtn = document.getElementById("car-prev");
      const nextBtn = document.getElementById("car-next");
      const step = (delta) => {
        if (activeNewsModalIdx !== null) return;
        const len = getCarouselItems().length;
        if (!len) return;
        carouselIdx = (carouselIdx + delta + len) % len;
        renderHeroCarousel();
      };
      if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
      if (nextBtn) nextBtn.addEventListener("click", () => step(1));

      const startTimer = () => {
        if (carouselTimer) clearInterval(carouselTimer);
        carouselTimer = setInterval(() => step(1), 5000);
      };
      const stopTimer = () => {
        if (carouselTimer) {
          clearInterval(carouselTimer);
          carouselTimer = null;
        }
      };
      boxEl.addEventListener("mouseenter", stopTimer);
      boxEl.addEventListener("mouseleave", startTimer);
      boxEl.addEventListener("focusin", stopTimer);
      boxEl.addEventListener("focusout", startTimer);
      startTimer();
    }
  }

  // ---- News renderer (Dedicated News Page) ----
  function renderNews() {
    const containers = document.querySelectorAll("[data-news-list]");
    if (!containers.length || !window.LLB_NEWS) return;
    const lang = currentLang();
    wireNewsModal();

    if (activeNewsModalIdx !== null) {
      openNewsModal(activeNewsModalIdx, window.LLB_NEWS);
    }

    containers.forEach((el) => {
      const limit = parseInt(el.dataset.newsLimit || "0", 10);
      const items = limit > 0 ? window.LLB_NEWS.slice(0, limit) : window.LLB_NEWS;
      el.innerHTML = items
        .map((item, idx) => {
          const title = lang === "zh" ? item.titleZh : item.titleEn;
          const summary = lang === "zh" ? item.summaryZh : item.summaryEn;
          const moreLabel = lang === "zh" ? "查看详情 →" : "Read more →";
          const isExt = item.link && item.link.startsWith("http");
          const linkHtml = item.link
            ? `<p style="margin:.45rem 0 0"><a class="pub-doi" href="${esc(item.link)}"${isExt ? ' target="_blank" rel="noopener"' : ""} data-stop-news-modal>${moreLabel}</a></p>`
            : "";
          return `
            <article class="news-item news-item--interactive" data-news-idx="${idx}" tabindex="0" role="button" aria-label="${esc(title)}">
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

      el.querySelectorAll("[data-news-idx]").forEach((card) => {
        const idx = parseInt(card.dataset.newsIdx, 10);
        card.addEventListener("click", (e) => {
          if (e.target.closest("[data-stop-news-modal]")) return;
          openNewsModal(idx, items);
        });
        card.addEventListener("keydown", (e) => {
          if (e.target.closest("[data-stop-news-modal]")) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openNewsModal(idx, items);
          }
        });
      });
    });
  }

  // ---- People page renderer (Director -> RAP -> Students -> RAs -> Modal -> Alumni) ----
  let activeModalMemberIdx = null;
  let modalWired = false;

  function slugifyName(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  function renderProfileSpotlight(containerEl, person, lang, extraClass) {
    if (!containerEl || !person) return;
    const bios = Array.isArray(lang === "zh" ? person.bioZh : person.bioEn)
      ? (lang === "zh" ? person.bioZh : person.bioEn)
      : [lang === "zh" ? person.bioZh : person.bioEn].filter(Boolean);
    const role = lang === "zh" ? person.roleZh : person.roleEn;
    const displayName =
      person.displayName || (lang === "zh" && person.nameZh ? person.nameZh : person.name || person.nameEn);
    const hint = lang === "zh" ? "悬停/点击看童年照" : "Hover for childhood photo";

    const mediaHtml = person.photo
      ? `<div class="pi-card__photo member-card__media" style="border-bottom:0;${person.photoAlt ? "cursor:pointer;" : ""}"${person.photoAlt ? " data-flip-photo" : ""}>
          <img src="${esc(person.photo)}" alt="${esc(displayName)}" loading="eager">
          ${person.photoAlt ? `<img class="img-alt" src="${esc(person.photoAlt)}" alt="${esc(displayName)} (childhood photo)" loading="lazy"><span class="member-card__badge">${hint}</span>` : ""}
        </div>`
      : `<div class="pi-card__photo"><span class="pi-card__initials">${esc(person.initials || "FAC")}</span></div>`;

    const links = [];
    if (person.email) {
      links.push(`<a class="btn btn--primary btn--sm" href="mailto:${esc(person.email)}">${lang === "zh" ? "联系邮箱" : "Email"}: ${esc(person.email)}</a>`);
    }
    if (person.website) {
      links.push(`<a class="btn btn--outline btn--sm" href="${esc(person.website)}" target="_blank" rel="noopener">${lang === "zh" ? "个人主页 ↗" : "Website ↗"}</a>`);
    }
    if (person.googleScholar) {
      links.push(`<a class="btn btn--outline btn--sm" href="${esc(person.googleScholar)}" target="_blank" rel="noopener">Google Scholar ↗</a>`);
    }
    if (person.isDirector) {
      links.push(`<a class="btn btn--outline btn--sm" href="publications.html">${lang === "zh" ? "查看实验室发表论文" : "View Publications"}</a>`);
    }

    containerEl.innerHTML = `
      <div class="pi-card${extraClass ? " " + extraClass : ""}">
        ${mediaHtml}
        <div>
          <h3 class="pi-card__name">${esc(displayName)}</h3>
          <p class="pi-card__role">${esc(role)}</p>
          <div class="pi-card__bio">${bios.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
          ${links.length ? `<div class="pi-card__links">${links.join("")}</div>` : ""}
        </div>
      </div>
    `;
  }

  function renderMemberLinksHtml(m, lang) {
    const linkItems = [];
    if (m.email) linkItems.push(`<a href="mailto:${esc(m.email)}">Email</a>`);
    if (m.website) linkItems.push(`<a href="${esc(m.website)}" target="_blank" rel="noopener">${lang === "zh" ? "个人主页" : "Website"}</a>`);
    if (m.googleScholar) linkItems.push(`<a href="${esc(m.googleScholar)}" target="_blank" rel="noopener">Scholar</a>`);
    if (m.orcid) linkItems.push(`<a href="${esc(m.orcid)}" target="_blank" rel="noopener">ORCID</a>`);
    if (m.researchgate) linkItems.push(`<a href="${esc(m.researchgate)}" target="_blank" rel="noopener">ResearchGate</a>`);
    if (m.linkedin) linkItems.push(`<a href="${esc(m.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
    if (m.githubOsf) linkItems.push(`<a href="${esc(m.githubOsf)}" target="_blank" rel="noopener">GitHub/OSF</a>`);
    if (m.cvUrl) linkItems.push(`<a href="${esc(m.cvUrl)}" target="_blank" rel="noopener">CV</a>`);
    return linkItems.length ? `<div class="member-card__links">${linkItems.join("")}</div>` : "";
  }

  function openMemberModal(idx) {
    if (!window.LLB_PEOPLE || !window.LLB_PEOPLE.current) return;
    const m = window.LLB_PEOPLE.current[idx];
    const modal = document.getElementById("member-modal");
    const box = document.getElementById("modal-card-content");
    if (!m || !modal || !box) return;

    activeModalMemberIdx = idx;
    const lang = currentLang();
    const displayName = lang === "zh" && m.nameZh ? m.nameZh : m.name;
    const role = lang === "zh" ? m.roleZh : m.roleEn;
    const bio = lang === "zh" ? m.bioZh : m.bioEn;
    const hint = lang === "zh" ? "悬停/点击看童年照" : "Hover for childhood photo";

    const rawInterests = lang === "zh" ? m.interestsZh || m.interestsEn : m.interestsEn;
    const tagsHtml = rawInterests
      ? `<div class="member-card__tags">${rawInterests
          .split(/[,，;；]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((t) => `<span class="member-card__tag">${esc(t)}</span>`)
          .join("")}</div>`
      : "";

    box.innerHTML = `
      <button class="modal-close" type="button" id="close-member-modal" aria-label="Close">&times;</button>
      <div class="pi-card__photo member-card__media" style="border-bottom:0;${m.photoAlt ? "cursor:pointer;" : ""}"${m.photoAlt ? " data-flip-photo" : ""}>
        <img src="${esc(m.photo)}" alt="${esc(m.name)}">
        ${m.photoAlt ? `<img class="img-alt" src="${esc(m.photoAlt)}" alt="${esc(m.name)} (childhood photo)"><span class="member-card__badge">${hint}</span>` : ""}
      </div>
      <div>
        <h3 class="pi-card__name" id="modal-member-name">${esc(displayName)}</h3>
        <p class="pi-card__role">${esc(role)}</p>
        <div class="pi-card__bio"><p>${esc(bio)}</p></div>
        ${tagsHtml}
        ${renderMemberLinksHtml(m, lang)}
      </div>
    `;

    modal.classList.add("is-open");
    const closeBtn = document.getElementById("close-member-modal");
    if (closeBtn) closeBtn.addEventListener("click", closeMemberModal);
    box.querySelectorAll("[data-flip-photo]").forEach((el) => {
      el.addEventListener("click", () => el.classList.toggle("is-flipped"));
    });
  }

  function closeMemberModal() {
    const modal = document.getElementById("member-modal");
    if (modal) modal.classList.remove("is-open");
    activeModalMemberIdx = null;
  }

  function renderCompactGrid(gridEl, entries, lang) {
    if (!gridEl) return;
    gridEl.innerHTML = entries
      .map(({ member: m, idx }) => {
        const displayName = lang === "zh" && m.nameZh ? m.nameZh : m.name;
        const role = lang === "zh" ? m.roleZh : m.roleEn;
        const cta = lang === "zh" ? "点击查看简介 →" : "View bio →";
        const altHtml = m.photoAlt
          ? `<img class="img-alt" src="${esc(m.photoAlt)}" alt="${esc(m.name)} (childhood photo)" loading="lazy">`
          : "";
        return `
          <article class="member-mini" data-member-idx="${idx}" tabindex="0" role="button" aria-label="${esc(displayName)}">
            <div class="member-mini__avatar">
              <img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">
              ${altHtml}
            </div>
            <h3 class="member-mini__name">${esc(displayName)}</h3>
            <p class="member-mini__role">${esc(role)}</p>
            <span class="member-mini__cta">${cta}</span>
          </article>
        `;
      })
      .join("");

    gridEl.querySelectorAll("[data-member-idx]").forEach((card) => {
      const idx = parseInt(card.dataset.memberIdx, 10);
      const trigger = () => openMemberModal(idx);
      card.addEventListener("click", trigger);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });
    });
  }

  function renderPeople() {
    const piEl = document.getElementById("pi-spotlight");
    const rapSection = document.getElementById("rap-section");
    const rapEl = document.getElementById("rap-spotlight");
    const studentsGrid = document.getElementById("students-grid");
    const raGrid = document.getElementById("ra-grid");
    const alumniFeatEl = document.getElementById("alumni-featured");
    const alumniOtherEl = document.getElementById("alumni-others");
    if (!window.LLB_PEOPLE) return;

    const lang = currentLang();
    const { director, faculty = [], current = [], alumniFeatured, alumniOthers } = window.LLB_PEOPLE;

    if (piEl && director) {
      director.isDirector = true;
      // piEl is already .pi-card on people.html; render inside or replace cleanly
      piEl.outerHTML = `<div id="pi-spotlight"></div>`;
      renderProfileSpotlight(document.getElementById("pi-spotlight"), director, lang, "");
    }

    if (rapSection && rapEl) {
      if (faculty.length) {
        rapSection.style.display = "";
        rapEl.innerHTML = faculty
          .map((_, i) => `<div id="rap-item-${i}"></div>`)
          .join("");
        faculty.forEach((f, i) => {
          renderProfileSpotlight(document.getElementById(`rap-item-${i}`), f, lang, "");
        });
      } else {
        rapSection.style.display = "none";
      }
    }

    if (studentsGrid || raGrid) {
      const studentEntries = [];
      const raEntries = [];
      current.forEach((m, idx) => {
        const isRa =
          m.category === "ra" ||
          (m.category !== "student" && /research assistant/i.test(m.roleEn || ""));
        if (isRa) raEntries.push({ member: m, idx });
        else studentEntries.push({ member: m, idx });
      });
      renderCompactGrid(studentsGrid, studentEntries, lang);
      renderCompactGrid(raGrid, raEntries, lang);
    }

    if (alumniFeatEl && alumniFeatured) {
      alumniFeatEl.innerHTML = alumniFeatured
        .map((a) => {
          const displayName = lang === "zh" && a.nameZh ? a.nameZh : a.name;
          const pos = lang === "zh" ? a.posZh : a.posEn;
          const linkBtn = a.url
            ? `<a class="btn btn--outline btn--sm" href="${esc(a.url)}" target="_blank" rel="noopener">${lang === "zh" ? "个人主页" : "Faculty Page"}</a>`
            : "";
          return `
            <div class="alumni-item">
              <div>
                <p class="alumni-item__name">${esc(displayName)}</p>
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

    // Touch/click flip support on spotlight photos
    document.querySelectorAll("[data-flip-photo]").forEach((box) => {
      box.addEventListener("click", () => box.classList.toggle("is-flipped"));
    });

    // Wire modal backdrop & Escape key once, and support #slug deep link
    if (!modalWired) {
      modalWired = true;
      const modal = document.getElementById("member-modal");
      if (modal) {
        modal.addEventListener("click", (e) => {
          if (e.target === modal) closeMemberModal();
        });
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape") closeMemberModal();
        });
      }
      if (window.location.hash) {
        const slug = window.location.hash.slice(1).toLowerCase();
        const hit = current.findIndex((m) => slugifyName(m.name) === slug);
        if (hit >= 0) openMemberModal(hit);
      }
    } else if (activeModalMemberIdx !== null) {
      openMemberModal(activeModalMemberIdx);
    }
  }

  // ---- Abstract SVG motifs for conceptual studies ----
  const STUDY_PATTERNS = {
    academic: `<svg viewBox="0 0 140 100" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="16" y1="84" x2="124" y2="84" stroke="#2E4D64"/>
      <path d="M22 72L52 44L78 56L116 20" stroke="#7A1C32"/>
      <polyline points="104,20 116,20 116,32" stroke="#7A1C32"/>
      <circle cx="52" cy="44" r="3.5" stroke="#2E4D64" fill="#fff"/>
      <circle cx="78" cy="56" r="3.5" stroke="#2E4D64" fill="#fff"/>
      <line x1="20" y1="26" x2="54" y2="26" stroke="#2E4D64" opacity="0.5"/>
      <line x1="20" y1="35" x2="42" y2="35" stroke="#2E4D64" opacity="0.5"/>
    </svg>`,
    adolescents: `<svg viewBox="0 0 180 110" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 40C28 18 42 18 52 40C62 62 76 62 86 40C96 18 110 18 120 40C130 62 146 62 162 40" stroke="#7A1C32"/>
      <line x1="24" y1="74" x2="156" y2="74" stroke="#2E4D64"/>
      <line x1="24" y1="85" x2="136" y2="85" stroke="#2E4D64"/>
      <line x1="24" y1="96" x2="108" y2="96" stroke="#2E4D64" opacity="0.55"/>
    </svg>`
  };

  function getStudyVisualHtml(s, title, isWide) {
    const cls = isWide ? "study-card__spot" : "card__spot";
    if (s.image) {
      return `<div class="${cls}"><img src="${esc(s.image)}" alt="${esc(title)}" loading="lazy"></div>`;
    }
    if (s.pattern && STUDY_PATTERNS[s.pattern]) {
      return `<div class="${cls}">${STUDY_PATTERNS[s.pattern]}</div>`;
    }
    return "";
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
          const spotHtml = getStudyVisualHtml(s, title, true);
          return `
            <article class="study-card${spotHtml ? " study-card--illustrated" : ""}" id="${esc(s.id)}">
              ${spotHtml}
              <div class="study-card__body">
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
              </div>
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
          const spotHtml = getStudyVisualHtml(s, title, false);
          return `
            <article class="card">
              ${spotHtml}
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
          const spotHtml = getStudyVisualHtml(s, title, false);
          return `
            <article class="card">
              ${spotHtml}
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
    renderHeroCarousel();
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
