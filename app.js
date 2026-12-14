/* ==========================================================================
   Ray Paper Reading · 4-Axis Editorial Controller (Topic × Merit × Venue × Year)
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    lang: "en",
    activeTopics: new Set(),
    activeMerits: new Set(),
    activeVenues: new Set(),
    activeYears: new Set(),
    sortBy: "readDesc",
    query: ""
  };

  const htmlEl = document.documentElement;
  const threadView = document.getElementById("thread-view");
  const articleView = document.getElementById("article-view");
  const topicFiltersEl = document.getElementById("topic-filters");
  const meritFiltersEl = document.getElementById("merit-filters");
  const venueFiltersEl = document.getElementById("venue-filters");
  const yearFiltersEl = document.getElementById("year-filters");
  const threadsContainer = document.getElementById("threads-container");
  const resultsBarEl = document.getElementById("results-bar");
  const searchInput = document.getElementById("search-input");
  const resetBtn = document.getElementById("reset-filters-btn");
  const darkBtn = document.getElementById("dark-mode-btn");
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const sortBtns = document.querySelectorAll("[data-sort-btn]");

  const brandTitleEl = document.getElementById("brand-title");
  const heroTitleEl = document.getElementById("hero-title");
  const heroLeadEl = document.getElementById("hero-lead");
  const sortLabelEl = document.getElementById("sort-label");
  const btnSortReadEl = document.getElementById("btn-sort-read");
  const btnSortPubEl = document.getElementById("btn-sort-pub");
  const topicAxisLabelEl = document.getElementById("topic-axis-label");
  const meritAxisLabelEl = document.getElementById("merit-axis-label");
  const venueAxisLabelEl = document.getElementById("venue-axis-label");
  const yearAxisLabelEl = document.getElementById("year-axis-label");
  const homeLinkEl = document.getElementById("home-link");
  const footerHomeLinkEl = document.getElementById("footer-home-link");
  const footerNoteEl = document.getElementById("footer-note");

  function t() {
    return window.SITE_I18N[state.lang] || window.SITE_I18N.en;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTopicLabel(topicId) {
    const found = window.TOPIC_TAXONOMY.find((item) => item.id === topicId);
    return found ? found[state.lang] : topicId;
  }

  function getMeritLabel(meritId) {
    const found = window.MERIT_TAXONOMY.find((item) => item.id === meritId);
    return found ? found[state.lang] : meritId;
  }

  function toggleMultiSelect(selectedSet, clickedId) {
    if (!clickedId || clickedId === "all") {
      selectedSet.clear();
      return;
    }
    if (selectedSet.has(clickedId)) {
      selectedSet.delete(clickedId);
    } else {
      selectedSet.add(clickedId);
    }
  }

  function hasAnyActiveFilter() {
    return (
      state.activeTopics.size > 0 ||
      state.activeMerits.size > 0 ||
      state.activeVenues.size > 0 ||
      state.activeYears.size > 0 ||
      state.query.trim() !== ""
    );
  }

  function renderMath(container) {
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(container, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    } else {
      window.addEventListener(
        "load",
        function () {
          if (typeof window.renderMathInElement === "function") {
            window.renderMathInElement(container, {
              delimiters: [
                { left: "$$", right: "$$", display: true },
                { left: "$", right: "$", display: false }
              ],
              throwOnError: false
            });
          }
        },
        { once: true }
      );
    }
  }

  function updateDarkLabel() {
    const dict = t();
    const isDark = htmlEl.getAttribute("data-theme") === "dark";
    darkBtn.textContent = isDark ? dict.darkOnLabel : dict.darkOffLabel;
  }

  /* Apply Monolingual UI Chrome */
  function applyLangChrome() {
    const dict = t();
    htmlEl.setAttribute("lang", state.lang === "zh" ? "zh-CN" : "en");
    htmlEl.setAttribute("data-lang", state.lang);
    document.title = dict.pageTitle;
    brandTitleEl.textContent = dict.brandTitle;
    heroTitleEl.textContent = dict.heroTitle;
    heroLeadEl.innerHTML = dict.heroLeadHtml;
    searchInput.placeholder = dict.searchPlaceholder;
    sortLabelEl.textContent = dict.sortLabel;
    btnSortReadEl.textContent = dict.sortRead;
    btnSortPubEl.textContent = dict.sortPub;
    resetBtn.textContent = dict.resetBtn;
    topicAxisLabelEl.textContent = dict.topicAxis;
    meritAxisLabelEl.textContent = dict.meritAxis;
    venueAxisLabelEl.textContent = dict.venueAxis;
    yearAxisLabelEl.textContent = dict.yearAxis;
    if (homeLinkEl && dict.homeLink) homeLinkEl.textContent = dict.homeLink;
    if (footerHomeLinkEl && dict.footerHomeLink) footerHomeLinkEl.textContent = dict.footerHomeLink;
    footerNoteEl.textContent = dict.footerNote;

    langBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang-btn") === state.lang);
    });

    updateDarkLabel();
  }

  function setLang(nextLang) {
    if (nextLang !== "en" && nextLang !== "zh") return;
    state.lang = nextLang;
    localStorage.setItem("ray-site-lang", nextLang);

    applyLangChrome();
    renderFilterAxes();
    renderPaperList();

    const hash = window.location.hash || "#/";
    if (hash.startsWith("#/paper/")) {
      const slug = decodeURIComponent(hash.slice("#/paper/".length));
      renderArticle(slug);
    }
  }

  function initPreferences() {
    const savedLang = localStorage.getItem("ray-site-lang");
    if (savedLang === "en" || savedLang === "zh") {
      state.lang = savedLang;
    }

    const savedTheme = localStorage.getItem("theme") || localStorage.getItem("ray-theme-mode");
    const initialTheme = savedTheme === "dark" ? "dark" : "light";
    htmlEl.setAttribute("data-theme", initialTheme);
    try {
      localStorage.setItem("theme", initialTheme);
      localStorage.setItem("ray-theme-mode", initialTheme);
    } catch (e) {}

    langBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setLang(btn.getAttribute("data-lang-btn"));
      });
    });

    darkBtn.addEventListener("click", () => {
      const isDark = htmlEl.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      htmlEl.setAttribute("data-theme", next);
      try {
        localStorage.setItem("theme", next);
        localStorage.setItem("ray-theme-mode", next);
      } catch (e) {}
      updateDarkLabel();
    });

    window.addEventListener("storage", (e) => {
      if ((e.key === "theme" || e.key === "ray-theme-mode") && (e.newValue === "dark" || e.newValue === "light")) {
        htmlEl.setAttribute("data-theme", e.newValue);
        updateDarkLabel();
      }
    });

    sortBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sortBy = btn.getAttribute("data-sort-btn");
        sortBtns.forEach((b) => {
          b.classList.toggle("is-active", b.getAttribute("data-sort-btn") === state.sortBy);
        });
        renderPaperList();
      });
    });
  }

  /* Helper to render a multi-select axis tab strip */
  function bindAxisRow(containerEl, items, selectedSet, attrName, onToggle) {
    containerEl.innerHTML = items
      .map((item) => {
        const isSelected = item.id === "all" ? selectedSet.size === 0 : selectedSet.has(item.id);
        return `
        <button
          type="button"
          role="tab"
          class="axis-tab"
          ${attrName}="${escapeHtml(item.id)}"
          aria-selected="${isSelected ? "true" : "false"}"
        >
          ${escapeHtml(item.label)}<span class="axis-count">(${item.count})</span>
        </button>
      `;
      })
      .join("");

    containerEl.querySelectorAll("[" + attrName + "]").forEach((btn) => {
      btn.addEventListener("click", () => {
        onToggle(btn.getAttribute(attrName));
      });
    });
  }

  /* Render all 4 Filter Axes: Topic, Merit, Venue, Year */
  function renderFilterAxes() {
    const dict = t();
    const total = window.PAPERS_DATA.length;

    /* 1. Topics */
    const topicItems = [
      { id: "all", label: dict.allOption, count: total },
      ...window.TOPIC_TAXONOMY.map((item) => ({
        id: item.id,
        label: item[state.lang],
        count: window.PAPERS_DATA.filter((p) => p.topics.includes(item.id)).length
      }))
    ];
    bindAxisRow(topicFiltersEl, topicItems, state.activeTopics, "data-topic", (clicked) => {
      toggleMultiSelect(state.activeTopics, clicked);
      renderFilterAxes();
      renderPaperList();
    });

    /* 2. Merits */
    const meritItems = [
      { id: "all", label: dict.allOption, count: total },
      ...window.MERIT_TAXONOMY.map((item) => ({
        id: item.id,
        label: "✦ " + item[state.lang],
        count: window.PAPERS_DATA.filter((p) => p.merits.includes(item.id)).length
      }))
    ];
    bindAxisRow(meritFiltersEl, meritItems, state.activeMerits, "data-merit", (clicked) => {
      toggleMultiSelect(state.activeMerits, clicked);
      renderFilterAxes();
      renderPaperList();
    });

    /* 3. Venues (Ordered by VENUE_TAXONOMY + auto-discovered venues from PAPERS_DATA) */
    const presentVenues = Array.from(
      new Set(window.PAPERS_DATA.map((p) => p.venueTag).filter(Boolean))
    );
    const taxonomyOrder = window.VENUE_TAXONOMY || [];
    presentVenues.sort((a, b) => {
      const ia = taxonomyOrder.indexOf(a);
      const ib = taxonomyOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    const venueItems = [
      { id: "all", label: dict.allOption, count: total },
      ...presentVenues.map((v) => ({
        id: v,
        label: v,
        count: window.PAPERS_DATA.filter((p) => p.venueTag === v).length
      }))
    ];
    bindAxisRow(venueFiltersEl, venueItems, state.activeVenues, "data-venue", (clicked) => {
      toggleMultiSelect(state.activeVenues, clicked);
      renderFilterAxes();
      renderPaperList();
    });

    /* 4. Years (Auto-discovered & sorted newest-first) */
    const presentYears = Array.from(
      new Set(window.PAPERS_DATA.map((p) => String(p.year || "")).filter(Boolean))
    ).sort((a, b) => b.localeCompare(a));
    const yearItems = [
      { id: "all", label: dict.allOption, count: total },
      ...presentYears.map((yr) => ({
        id: yr,
        label: yr,
        count: window.PAPERS_DATA.filter((p) => String(p.year) === yr).length
      }))
    ];
    bindAxisRow(yearFiltersEl, yearItems, state.activeYears, "data-year", (clicked) => {
      toggleMultiSelect(state.activeYears, clicked);
      renderFilterAxes();
      renderPaperList();
    });

    resetBtn.hidden = !hasAnyActiveFilter();
  }

  /* Filter & Sort Papers */
  function matchesPaper(paper, q) {
    if (
      state.activeTopics.size > 0 &&
      !paper.topics.some((tp) => state.activeTopics.has(tp))
    ) {
      return false;
    }
    if (
      state.activeMerits.size > 0 &&
      !paper.merits.some((m) => state.activeMerits.has(m))
    ) {
      return false;
    }
    if (state.activeVenues.size > 0 && !state.activeVenues.has(paper.venueTag)) {
      return false;
    }
    if (state.activeYears.size > 0 && !state.activeYears.has(String(paper.year))) {
      return false;
    }
    if (!q) return true;

    const haystack = [
      paper.venue,
      paper.venueTag,
      paper.year,
      paper.authors,
      paper.readDate,
      paper.topics.join(" "),
      paper.merits.join(" "),
      paper.en.title,
      paper.en.institution,
      paper.en.summaryHtml,
      paper.en.takeawayHtml,
      paper.zh.title,
      paper.zh.institution,
      paper.zh.summaryHtml,
      paper.zh.takeawayHtml
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q.toLowerCase());
  }

  function renderPaperList() {
    const dict = t();
    const q = state.query.trim();

    const filtered = window.PAPERS_DATA.filter((p) => matchesPaper(p, q)).slice();

    filtered.sort((a, b) => {
      if (state.sortBy === "pubDesc") {
        return b.pubSort.localeCompare(a.pubSort);
      }
      return b.readDate.localeCompare(a.readDate);
    });

    const countText =
      typeof dict.showingCount === "function"
        ? dict.showingCount(filtered.length, window.PAPERS_DATA.length)
        : state.lang === "zh"
          ? "共展示 " + filtered.length + " / " + window.PAPERS_DATA.length + " 篇"
          : filtered.length + " / " + window.PAPERS_DATA.length + " papers";
    resultsBarEl.textContent = countText;
    resetBtn.hidden = !hasAnyActiveFilter();

    if (filtered.length === 0) {
      threadsContainer.innerHTML = `<p class="empty-state">${escapeHtml(dict.emptyState)}</p>`;
      return;
    }

    const rowsHtml = filtered
      .map((paper) => {
        const pCopy = paper[state.lang];
        const hasFigure = Boolean(paper.figure && paper.figure.trim());

        const topicButtonsHtml = paper.topics
          .map((topicId) => {
            const isAct = state.activeTopics.has(topicId) ? " is-active" : "";
            return `<button type="button" class="inline-filter-trigger trigger-topic${isAct}" data-inline-topic="${escapeHtml(topicId)}">#${escapeHtml(getTopicLabel(topicId))}</button>`;
          })
          .join("");

        const meritButtonsHtml = paper.merits
          .map((meritId) => {
            const isAct = state.activeMerits.has(meritId) ? " is-active" : "";
            return `<button type="button" class="inline-filter-trigger trigger-merit${isAct}" data-inline-merit="${escapeHtml(meritId)}"><span class="merit-star" aria-hidden="true">✦</span>${escapeHtml(getMeritLabel(meritId))}</button>`;
          })
          .join("");

        const figureHtml = hasFigure
          ? `<a class="entry-user-figure" href="#/paper/${encodeURIComponent(paper.slug)}">
               <img src="${escapeHtml(paper.figure)}" alt="${escapeHtml(pCopy.title)}" loading="lazy">
             </a>`
          : "";

        return `
          <li class="entry-row${hasFigure ? " has-figure" : ""}">
            <div class="entry-spine">
              <button type="button" class="spine-venue" data-inline-venue="${escapeHtml(paper.venueTag)}">${escapeHtml(paper.venue)}</button>
              <span class="spine-pub">${escapeHtml(dict.pubPrefix + pCopy.pubDate)}</span>
              <span class="spine-read">${escapeHtml(dict.readPrefix + paper.readDate)}</span>
            </div>

            <div class="entry-main">
              <h2 class="entry-title">
                <a class="entry-link" href="#/paper/${encodeURIComponent(paper.slug)}">
                  ${escapeHtml(pCopy.title)}
                </a>
              </h2>
              <p class="entry-authors">${escapeHtml(paper.authors)}</p>
              <p class="entry-affiliation">${escapeHtml(pCopy.institution)}</p>
              <p class="entry-summary">${pCopy.summaryHtml}</p>
              <p class="entry-takeaway">${pCopy.takeawayHtml}</p>

              <div class="entry-taxonomies">
                <div class="tax-group">
                  <span class="tax-group-label">${escapeHtml(dict.topicsInlineLabel)} ·</span>
                  ${topicButtonsHtml}
                </div>
                <div class="tax-group">
                  <span class="tax-group-label">${escapeHtml(dict.meritsInlineLabel)} ·</span>
                  ${meritButtonsHtml}
                </div>
              </div>
            </div>

            ${figureHtml}
          </li>
        `;
      })
      .join("");

    threadsContainer.innerHTML = `<ul class="entries-list">${rowsHtml}</ul>`;

    threadsContainer.querySelectorAll("[data-inline-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleMultiSelect(state.activeTopics, btn.getAttribute("data-inline-topic"));
        renderFilterAxes();
        renderPaperList();
      });
    });

    threadsContainer.querySelectorAll("[data-inline-merit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleMultiSelect(state.activeMerits, btn.getAttribute("data-inline-merit"));
        renderFilterAxes();
        renderPaperList();
      });
    });

    threadsContainer.querySelectorAll("[data-inline-venue]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleMultiSelect(state.activeVenues, btn.getAttribute("data-inline-venue"));
        renderFilterAxes();
        renderPaperList();
      });
    });

    renderMath(threadsContainer);
  }

  /* Single Paper Full Reading Sheet */
  function renderArticle(slug) {
    const dict = t();
    const paper = window.PAPERS_DATA.find((p) => p.slug === slug);
    if (!paper) {
      window.location.hash = "#/";
      return;
    }

    const pCopy = paper[state.lang];
    const hasFigure = Boolean(paper.figure && paper.figure.trim());

    const tocHtml = (pCopy.toc || [])
      .map(
        (item) => `
        <li><a href="#${escapeHtml(item.id)}" data-scroll-target="${escapeHtml(item.id)}">${escapeHtml(item.label)}</a></li>
      `
      )
      .join("");

    const marginHtml = (pCopy.marginNotes || [])
      .map(
        (note) => `
        <div class="margin-note">
          <strong>✦ ${escapeHtml(note.title)}</strong>
          <span>${escapeHtml(note.body)}</span>
        </div>
      `
      )
      .join("");

    const topicsText = paper.topics.map((id) => "#" + getTopicLabel(id)).join("  ·  ");
    const meritsText = paper.merits.map((id) => "✦ " + getMeritLabel(id)).join("  ·  ");

    const userFigureBlock = hasFigure
      ? `<figure class="article-user-figure">
           <img src="${escapeHtml(paper.figure)}" alt="${escapeHtml(pCopy.title)}">
         </figure>`
      : "";

    articleView.innerHTML = `
      <div class="article-back-row">
        <a href="#/" class="back-link">${escapeHtml(dict.backLink)}</a>
      </div>

      <header class="article-header">
        <h1 class="article-title">${escapeHtml(pCopy.title)}</h1>
        <p class="article-subtitle">${pCopy.summaryHtml}</p>

        <dl class="article-byline">
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineVenue)}</dt>
            <dd>${escapeHtml(paper.venue)} · ${escapeHtml(pCopy.pubDate)}</dd>
          </div>
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineRead)}</dt>
            <dd>${escapeHtml(paper.readDate)}</dd>
          </div>
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineSource)}</dt>
            <dd><a href="${escapeHtml(paper.paperUrl)}" target="_blank" rel="noopener">${escapeHtml(dict.openPaper)}</a></dd>
          </div>
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineAuthors)}</dt>
            <dd>${escapeHtml(paper.authors)}</dd>
          </div>
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineInst)}</dt>
            <dd>${escapeHtml(pCopy.institution)}</dd>
          </div>
          <div class="byline-col">
            <dt>${escapeHtml(dict.bylineTopics)} / ${escapeHtml(dict.bylineMerits)}</dt>
            <dd>${escapeHtml(topicsText)}<br>${escapeHtml(meritsText)}</dd>
          </div>
        </dl>
      </header>

      <div class="article-grid">
        <div class="article-prose">
          <div class="glaze-callout">
            <p>${pCopy.takeawayHtml}</p>
          </div>

          ${userFigureBlock}

          ${pCopy.sectionsHtml}

          <section class="bibtex-box">
            <div class="bibtex-header">
              <h2>${escapeHtml(dict.bibtexHeading)}</h2>
              <button type="button" class="plain-toggle is-active" id="copy-bibtex-btn">${escapeHtml(dict.copyBibtex)}</button>
            </div>
            <pre class="bibtex-pre" id="bibtex-code">${escapeHtml(paper.bibtex)}</pre>
          </section>
        </div>

        <aside class="article-rail">
          <nav class="article-toc" aria-label="${escapeHtml(dict.tocHeading)}">
            <p class="toc-heading">${escapeHtml(dict.tocHeading)}</p>
            <ul class="toc-list">
              ${tocHtml}
            </ul>
          </nav>

          ${marginHtml ? `<div class="article-margin">${marginHtml}</div>` : ""}
        </aside>
      </div>
    `;

    articleView.querySelectorAll("[data-scroll-target]").forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute("data-scroll-target");
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    const copyBtn = document.getElementById("copy-bibtex-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(paper.bibtex).then(() => {
          copyBtn.textContent = dict.copiedBibtex;
          setTimeout(() => {
            copyBtn.textContent = dict.copyBibtex;
          }, 1800);
        });
      });
    }

    renderMath(articleView);
  }

  /* Hash Router */
  function syncRoute() {
    const hash = window.location.hash || "#/";
    if (hash.startsWith("#/paper/")) {
      const slug = decodeURIComponent(hash.slice("#/paper/".length));
      threadView.hidden = true;
      articleView.hidden = false;
      renderArticle(slug);
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      articleView.hidden = true;
      threadView.hidden = false;
      renderMath(threadsContainer);
    }
  }

  /* Boot */
  initPreferences();
  applyLangChrome();
  renderFilterAxes();
  renderPaperList();
  syncRoute();

  searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderPaperList();
  });

  resetBtn.addEventListener("click", () => {
    state.activeTopics.clear();
    state.activeMerits.clear();
    state.activeVenues.clear();
    state.activeYears.clear();
    state.query = "";
    searchInput.value = "";
    renderFilterAxes();
    renderPaperList();
  });

  window.addEventListener("hashchange", syncRoute);
})();
