/* ==========================================================================
   Ray Paper Reading · 4-Axis Editorial Controller (Topic × Merit × Venue × Year)
   ========================================================================== */

(function () {
  "use strict";

  const REPOSITORY = "0917Ray/Ray-Paper-Reading";
  const REPO_API_URL = "https://api.github.com/repos/" + REPOSITORY;
  const CACHE_TTL = 15 * 60 * 1000;
  const REQUEST_TIMEOUT = 8000;

  const state = {
    lang: "en",
    activeTopics: new Set(),
    activeMerits: new Set(),
    activeVenues: new Set(),
    activeYears: new Set(),
    openAuthors: new Set(),
    openAffils: new Set(),
    manualCollapsedAuthors: new Set(),
    manualCollapsedAffils: new Set(),
    openSummaries: new Set(),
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
  const resultsCountEl = document.getElementById("results-count");
  const activeSummaryEl = document.getElementById("active-summary");
  const toggleAllSummariesBtn = document.getElementById("toggle-all-summaries-btn");
  const searchInput = document.getElementById("search-input");
  const resetBtn = document.getElementById("reset-filters-btn");
  const darkBtn = document.getElementById("dark-mode-btn");
  const langBtns = document.querySelectorAll("[data-lang-btn]");
  const sortBtns = document.querySelectorAll("[data-sort-btn]");

  const brandTitleEl = document.getElementById("brand-title");
  const heroTitleEl = document.getElementById("hero-title");
  const heroLeadEl = document.getElementById("hero-lead");
  const repoStarLinkEl = document.getElementById("repo-star-link");
  const repoStarLabelEl = document.getElementById("repo-star-label");
  const repoStarSepEl = document.getElementById("repo-star-sep");
  const repoStarCountEl = document.getElementById("repo-star-count");
  const sortLabelEl = document.getElementById("sort-label");
  const btnSortReadEl = document.getElementById("btn-sort-read");
  const btnSortPubEl = document.getElementById("btn-sort-pub");
  const topicAxisLabelEl = document.getElementById("topic-axis-label");
  const meritAxisLabelEl = document.getElementById("merit-axis-label");
  const venueAxisLabelEl = document.getElementById("venue-axis-label");
  const yearAxisLabelEl = document.getElementById("year-axis-label");
  const homeLinkEl = document.getElementById("home-link");
  const dailyLinkEl = document.getElementById("daily-papers-link");
  const footerDailyLinkEl = document.getElementById("footer-daily-link");
  const footerHomeLinkEl = document.getElementById("footer-home-link");
  const footerNoteEl = document.getElementById("footer-note");

  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:"
  ) {
    if (homeLinkEl) homeLinkEl.href = "https://0917ray.github.io/";
    if (footerHomeLinkEl) footerHomeLinkEl.href = "https://0917ray.github.io/";
  }

  let metaCascadeTemplates = Object.create(null);
  let lastMeasuredListWidth = 0;

  const AUTHOR_MARKER_CHARS = ["*", "†", "‡", "§", "#", "✉"];

  function t() {
    return window.SITE_I18N[state.lang] || window.SITE_I18N.en;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractAuthorMarkers(str) {
    const found = [];
    for (let i = 0; i < AUTHOR_MARKER_CHARS.length; i += 1) {
      const ch = AUTHOR_MARKER_CHARS[i];
      if (str.indexOf(ch) !== -1) found.push(ch);
    }
    return found;
  }

  function parseAuthorStructure(rawAuthors) {
    const full = String(rawAuthors || "").trim();
    if (!full) {
      return { full: "", authors: [], firstIndices: [], corrIndices: [], hasLegend: false };
    }

    let namesPart = full;
    let legendText = "";
    const trailingMatch = full.match(/\s*(?:\(([^()]+)\)|（([^（）]+)）)\s*$/);
    if (trailingMatch) {
      const candidate = (trailingMatch[1] || trailingMatch[2] || "").trim();
      const isLegend =
        extractAuthorMarkers(candidate).length > 0 ||
        /(?:equal|corresponding|advising|contribution|co-first|共同|通讯|一作|同等|指导)/i.test(candidate);
      if (isLegend) {
        legendText = candidate;
        namesPart = full.slice(0, trailingMatch.index).trim();
      }
    }

    const authors = namesPart
      .split(/\s*(?:,|，|、)\s*/)
      .map(function (s) {
        return s.replace(/^and\s+/i, "").trim();
      })
      .filter(Boolean);

    if (authors.length <= 1) {
      return {
        full: full,
        authors: authors,
        firstIndices: authors.length ? [0] : [],
        corrIndices: [],
        hasLegend: Boolean(legendText)
      };
    }

    const coFirstSymbols = new Set();
    const corrSymbols = new Set();

    if (legendText) {
      legendText.split(/[,，;；]/).forEach(function (clause) {
        const markers = extractAuthorMarkers(clause);
        if (!markers.length) return;
        if (/(?:equal\s+contribution|co-first|equal\s+first|共同一作|同等贡献|共同第一)/i.test(clause)) {
          markers.forEach(function (m) {
            coFirstSymbols.add(m);
          });
        }
        if (/(?:corresponding|advising|advisor|通讯|共同指导|指导)/i.test(clause)) {
          markers.forEach(function (m) {
            corrSymbols.add(m);
          });
        }
      });
    }

    const firstAuthorMarkers = extractAuthorMarkers(authors[0]);
    ["*", "#"].forEach(function (sym) {
      if (firstAuthorMarkers.includes(sym) && !corrSymbols.has(sym)) {
        coFirstSymbols.add(sym);
      }
    });
    ["†", "‡", "✉"].forEach(function (sym) {
      if (!coFirstSymbols.has(sym)) {
        corrSymbols.add(sym);
      }
    });
    if (
      !firstAuthorMarkers.includes("*") &&
      !coFirstSymbols.has("*") &&
      authors.slice(1).some(function (a) {
        return a.indexOf("*") !== -1;
      })
    ) {
      corrSymbols.add("*");
    }

    const firstIndices = [];
    const corrIndices = [];
    authors.forEach(function (name, idx) {
      const markers = extractAuthorMarkers(name);
      const isFirst =
        idx === 0 ||
        markers.some(function (m) {
          return coFirstSymbols.has(m);
        });
      const isCorr = markers.some(function (m) {
        return corrSymbols.has(m);
      });
      if (isFirst) firstIndices.push(idx);
      if (isCorr) corrIndices.push(idx);
    });

    return {
      full: full,
      authors: authors,
      firstIndices: firstIndices,
      corrIndices: corrIndices,
      hasLegend: Boolean(legendText)
    };
  }

  function buildAuthorCollapsedHtml(slug, parsed, keptIndices, isZh) {
    const keptSet = new Set(keptIndices);
    const total = parsed.authors.length;
    const titleText = isZh ? "展开全部 " + total + " 位作者" : "Show all " + total + " authors";
    const ellipsisBtn =
      '<button type="button" class="meta-ellipsis-btn" data-toggle-authors="' +
      escapeHtml(slug) +
      '" data-toggle-action="expand" aria-expanded="false" title="' +
      escapeHtml(titleText) +
      '" aria-label="' +
      escapeHtml(titleText) +
      '">...</button>';

    const segments = [];
    let inOmittedSpan = false;
    for (let i = 0; i < total; i += 1) {
      if (keptSet.has(i)) {
        inOmittedSpan = false;
        segments.push(escapeHtml(parsed.authors[i]));
      } else if (!inOmittedSpan) {
        inOmittedSpan = true;
        segments.push(ellipsisBtn);
      }
    }
    if (keptSet.size === total && parsed.hasLegend) {
      segments.push(ellipsisBtn);
    }

    return {
      html: segments.join(", "),
      plainText: parsed.authors
        .filter(function (_, idx) {
          return keptSet.has(idx);
        })
        .join(" ")
        .toLowerCase()
    };
  }

  function buildAuthorRenderInfo(slug, authorsStr, isZh, dict) {
    const fullEscaped = escapeHtml(authorsStr);
    const collapseBtn =
      '<button type="button" class="meta-collapse-btn" data-toggle-authors="' +
      escapeHtml(slug) +
      '" data-toggle-action="collapse" aria-expanded="true">' +
      escapeHtml(dict.collapseMeta || (isZh ? "收起" : "Less")) +
      "</button>";

    if (state.openAuthors.has(slug)) {
      return { autoFitKey: "", html: fullEscaped + collapseBtn };
    }

    const parsed = parseAuthorStructure(authorsStr);
    const total = parsed.authors.length;
    const tiers = [{ html: fullEscaped, plainLower: String(authorsStr || "").toLowerCase() }];

    if (total > 1) {
      const tier1Indices = Array.from(new Set(parsed.firstIndices.concat(parsed.corrIndices))).sort(function (a, b) {
        return a - b;
      });
      const tier2Indices = Array.from(new Set(parsed.firstIndices)).sort(function (a, b) {
        return a - b;
      });

      const hasOmittedInTier1 = tier1Indices.length < total || parsed.hasLegend;
      const hasOmittedInTier2 = tier2Indices.length < total || parsed.hasLegend;

      let tier1Html = fullEscaped;
      if (hasOmittedInTier1) {
        const tier1 = buildAuthorCollapsedHtml(slug, parsed, tier1Indices, isZh);
        tier1Html = tier1.html;
        tiers.push({ html: tier1.html, plainLower: tier1.plainText });
      }
      if (hasOmittedInTier2) {
        const tier2 = buildAuthorCollapsedHtml(slug, parsed, tier2Indices, isZh);
        if (tier2.html !== tier1Html) {
          tiers.push({ html: tier2.html, plainLower: tier2.plainText });
        }
      }
    }

    const key = "authors:" + slug;
    metaCascadeTemplates[key] = {
      kind: "authors",
      pid: slug,
      tiers: tiers,
      expandedHtml: fullEscaped + collapseBtn
    };
    return { autoFitKey: key, html: fullEscaped };
  }

  function buildAffilRenderInfo(slug, affilsStr, isZh, dict) {
    const full = String(affilsStr || "").trim();
    const fullEscaped = escapeHtml(affilsStr);
    const collapseBtn =
      '<button type="button" class="meta-collapse-btn" data-toggle-affils="' +
      escapeHtml(slug) +
      '" data-toggle-action="collapse" aria-expanded="true">' +
      escapeHtml(dict.collapseMeta || (isZh ? "收起" : "Less")) +
      "</button>";

    if (state.openAffils.has(slug)) {
      return { autoFitKey: "", html: fullEscaped + collapseBtn };
    }

    const items = full
      ? full
          .split(/\s*(?:·|;|；)\s*/)
          .map(function (s) {
            return s.trim();
          })
          .filter(Boolean)
      : [];
    const total = items.length;
    const tiers = [{ html: fullEscaped, plainLower: full.toLowerCase() }];

    if (total > 1) {
      const titleText = isZh ? "展开全部 " + total + " 个机构" : "Show all " + total + " affiliations";
      const ellipsisBtn =
        '<button type="button" class="meta-ellipsis-btn" data-toggle-affils="' +
        escapeHtml(slug) +
        '" data-toggle-action="expand" aria-expanded="false" title="' +
        escapeHtml(titleText) +
        '" aria-label="' +
        escapeHtml(titleText) +
        '">...</button>';

      if (total > 2) {
        const firstTwo = items.slice(0, 2);
        tiers.push({
          html: firstTwo.map(escapeHtml).join(" · ") + " · " + ellipsisBtn,
          plainLower: firstTwo.join(" · ").toLowerCase()
        });
      }
      tiers.push({
        html: escapeHtml(items[0]) + " · " + ellipsisBtn,
        plainLower: items[0].toLowerCase()
      });
    }

    const key = "affils:" + slug;
    metaCascadeTemplates[key] = {
      kind: "affils",
      pid: slug,
      tiers: tiers,
      expandedHtml: fullEscaped + collapseBtn
    };
    return { autoFitKey: key, html: fullEscaped };
  }

  function fitCollapsibleMetaLines(force) {
    if (!threadsContainer || threadView.hidden) return;
    const currentWidth = threadsContainer.clientWidth;
    if (!currentWidth) return;
    if (!force && currentWidth === lastMeasuredListWidth) return;
    lastMeasuredListWidth = currentWidth;

    const q = state.query.trim().toLowerCase();
    const qTokens = q ? q.split(/\s+/).filter(Boolean) : [];

    threadsContainer.querySelectorAll("[data-autofit-meta]").forEach(function (el) {
      const key = el.getAttribute("data-autofit-meta");
      const tpl = metaCascadeTemplates[key];
      if (!tpl || !tpl.tiers || !tpl.tiers.length) return;

      el.innerHTML = tpl.tiers[0].html;
      el.classList.remove("is-expanded");

      const computed = window.getComputedStyle(el);
      const lineH = parseFloat(computed.lineHeight) || (parseFloat(computed.fontSize) || 14) * 1.65;
      const maxSingleLineH = lineH * 1.45;

      if (el.offsetHeight <= maxSingleLineH || tpl.tiers.length === 1) {
        el.setAttribute("data-active-tier", "0");
        return;
      }

      let chosenTier = tpl.tiers[tpl.tiers.length - 1];
      let chosenIdx = tpl.tiers.length - 1;
      for (let i = 1; i < tpl.tiers.length; i += 1) {
        el.innerHTML = tpl.tiers[i].html;
        if (el.offsetHeight <= maxSingleLineH || i === tpl.tiers.length - 1) {
          chosenTier = tpl.tiers[i];
          chosenIdx = i;
          break;
        }
      }

      const isManualCollapsed =
        tpl.kind === "authors"
          ? state.manualCollapsedAuthors.has(tpl.pid)
          : state.manualCollapsedAffils.has(tpl.pid);
      if (qTokens.length > 0 && !isManualCollapsed) {
        const fullLower = tpl.tiers[0].plainLower;
        const matchesHidden = qTokens.some(function (tk) {
          return fullLower.includes(tk) && !chosenTier.plainLower.includes(tk);
        });
        if (matchesHidden) {
          el.innerHTML = tpl.expandedHtml;
          el.classList.add("is-expanded");
          el.setAttribute("data-active-tier", "search-expanded");
          return;
        }
      }

      el.setAttribute("data-active-tier", String(chosenIdx));
    });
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

  function applyLangChrome() {
    const dict = t();
    htmlEl.setAttribute("lang", state.lang === "zh" ? "zh-CN" : "en");
    htmlEl.setAttribute("data-lang", state.lang);
    document.title = dict.pageTitle;
    brandTitleEl.textContent = dict.brandTitle;
    heroTitleEl.textContent = dict.heroTitle;
    heroLeadEl.innerHTML = dict.heroLeadHtml;
    if (repoStarLabelEl && dict.starLabel) repoStarLabelEl.textContent = dict.starLabel;
    if (repoStarLinkEl && dict.starTitle) repoStarLinkEl.title = dict.starTitle;
    searchInput.placeholder = dict.searchPlaceholder;
    sortLabelEl.textContent = dict.sortLabel;
    btnSortReadEl.textContent = dict.sortRead;
    btnSortPubEl.textContent = dict.sortPub;
    resetBtn.textContent = dict.resetBtn;
    topicAxisLabelEl.textContent = dict.topicAxis;
    meritAxisLabelEl.textContent = dict.meritAxis;
    venueAxisLabelEl.textContent = dict.venueAxis;
    yearAxisLabelEl.textContent = dict.yearAxis;
    if (dailyLinkEl) dailyLinkEl.textContent = dict.dailyLink || "Daily Papers";
    if (homeLinkEl && dict.homeLink) homeLinkEl.textContent = dict.homeLink;
    if (footerDailyLinkEl) footerDailyLinkEl.textContent = dict.footerDailyLink || "Daily Papers";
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
    try {
      localStorage.setItem("ray-site-lang", nextLang);
    } catch (e) {}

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
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get("lang");
      const savedLang = localStorage.getItem("ray-site-lang");
      if (urlLang === "en" || urlLang === "zh") {
        state.lang = urlLang;
        localStorage.setItem("ray-site-lang", urlLang);
      } else if (savedLang === "en" || savedLang === "zh") {
        state.lang = savedLang;
      }

      const savedTheme = localStorage.getItem("theme") || localStorage.getItem("ray-theme-mode");
      const initialTheme = savedTheme === "dark" ? "dark" : "light";
      htmlEl.setAttribute("data-theme", initialTheme);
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
      if (e.key === "ray-site-lang" && (e.newValue === "en" || e.newValue === "zh")) {
        state.lang = e.newValue;
        applyLangChrome();
        renderFilterAxes();
        renderPaperList();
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

  function renderFilterAxes() {
    const dict = t();
    const total = window.PAPERS_DATA.length;

    const topicItems = [
      { id: "all", label: dict.allOption, count: total },
      ...window.TOPIC_TAXONOMY.map((item) => ({
        id: item.id,
        label: item[state.lang],
        count: window.PAPERS_DATA.filter((p) => p.topics.includes(item.id)).length
      })).filter((item) => item.count > 0)
    ];
    bindAxisRow(topicFiltersEl, topicItems, state.activeTopics, "data-topic", (clicked) => {
      toggleMultiSelect(state.activeTopics, clicked);
      renderFilterAxes();
      renderPaperList();
    });

    const meritItems = [
      { id: "all", label: dict.allOption, count: total },
      ...window.MERIT_TAXONOMY.map((item) => ({
        id: item.id,
        label: "✦ " + item[state.lang],
        count: window.PAPERS_DATA.filter((p) => p.merits.includes(item.id)).length
      })).filter((item) => item.count > 0)
    ];
    bindAxisRow(meritFiltersEl, meritItems, state.activeMerits, "data-merit", (clicked) => {
      toggleMultiSelect(state.activeMerits, clicked);
      renderFilterAxes();
      renderPaperList();
    });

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

  function matchesPaper(paper, q) {
    if (state.activeTopics.size > 0 && !paper.topics.some((tp) => state.activeTopics.has(tp))) {
      return false;
    }
    if (state.activeMerits.size > 0 && !paper.merits.some((m) => state.activeMerits.has(m))) {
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
      paper.method,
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
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(q.toLowerCase());
  }

  function renderPaperList() {
    const dict = t();
    const isZh = state.lang === "zh";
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
        : isZh
          ? "共展示 " + filtered.length + " / " + window.PAPERS_DATA.length + " 篇论文"
          : filtered.length + " / " + window.PAPERS_DATA.length + " papers";
    if (resultsCountEl) resultsCountEl.textContent = countText;

    if (activeSummaryEl) {
      const summaryParts = [];
      if (state.activeTopics.size > 0) {
        summaryParts.push(Array.from(state.activeTopics).map((tp) => "#" + getTopicLabel(tp)).join(" / "));
      }
      if (state.activeMerits.size > 0) {
        summaryParts.push(Array.from(state.activeMerits).map((m) => "✦ " + getMeritLabel(m)).join(" / "));
      }
      if (state.activeVenues.size > 0) summaryParts.push(Array.from(state.activeVenues).join(" / "));
      if (state.activeYears.size > 0) summaryParts.push(Array.from(state.activeYears).join(" / "));
      if (q) summaryParts.push('"' + q + '"');
      activeSummaryEl.textContent = summaryParts.length
        ? (dict.activeFilterPrefix || "Filtered by · ") + summaryParts.join(" · ")
        : "";
    }
    resetBtn.hidden = !hasAnyActiveFilter();

    if (filtered.length === 0) {
      if (toggleAllSummariesBtn) toggleAllSummariesBtn.hidden = true;
      threadsContainer.innerHTML = `<p class="empty-state">${escapeHtml(dict.emptyState)}</p>`;
      return;
    }

    function updateToggleAllLabel() {
      if (!toggleAllSummariesBtn) return;
      toggleAllSummariesBtn.hidden = false;
      const allOpen = filtered.every((p) => state.openSummaries.has(p.slug));
      toggleAllSummariesBtn.textContent = allOpen ? t().collapseAllSummaries : t().expandAllSummaries;
    }
    updateToggleAllLabel();

    const chevronIconSvg =
      '<svg class="paper-summary-chevron" width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.25 2.5L8 6L4.25 9.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    metaCascadeTemplates = Object.create(null);

    const rowsHtml = filtered
      .map((paper) => {
        const pCopy = paper[state.lang];
        const hasFigure = Boolean(paper.figure && paper.figure.trim());
        const isOpenAttr = state.openSummaries.has(paper.slug) ? " open" : "";

        const authorInfo = buildAuthorRenderInfo(paper.slug, paper.authors, isZh, dict);
        const affilInfo = buildAffilRenderInfo(paper.slug, pCopy.institution, isZh, dict);
        const authorsAttr = authorInfo.autoFitKey
          ? ` class="entry-authors" data-autofit-meta="${escapeHtml(authorInfo.autoFitKey)}"`
          : ' class="entry-authors is-expanded"';
        const affilsAttr = affilInfo.autoFitKey
          ? ` class="entry-affiliation" data-autofit-meta="${escapeHtml(affilInfo.autoFitKey)}"`
          : ' class="entry-affiliation is-expanded"';

        const venueClean = paper.venueClean || paper.venue;
        const honorSpan = paper.honorShort
          ? `<span class="spine-honor">${escapeHtml(paper.honorShort)}</span>`
          : "";

        const teaserText = pCopy.teaserPlain || pCopy.title;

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
              <button type="button" class="spine-venue" data-inline-venue="${escapeHtml(paper.venueTag)}">${escapeHtml(venueClean)}${honorSpan}</button>
              <span class="spine-pub">${escapeHtml(dict.pubPrefix + pCopy.pubDate)}</span>
              <span class="spine-read">${escapeHtml(dict.readPrefix + paper.readDate)}</span>
            </div>

            <div class="entry-main">
              <h2 class="entry-title">
                <a class="entry-link" href="#/paper/${encodeURIComponent(paper.slug)}">
                  ${escapeHtml(pCopy.title)}
                </a>
              </h2>
              <p${authorsAttr}>${authorInfo.html}</p>
              <p${affilsAttr}>${affilInfo.html}</p>

              <details class="paper-summary" data-summary-id="${escapeHtml(paper.slug)}"${isOpenAttr}>
                <summary class="paper-summary-toggle">
                  ${chevronIconSvg}
                  <span class="paper-summary-label">${escapeHtml(dict.summaryLabel || "Summary")}</span>
                  <span class="slash-sep paper-summary-sep" aria-hidden="true">·</span>
                  <span class="paper-summary-teaser">${escapeHtml(teaserText)}</span>
                </summary>
                <div class="paper-summary-body">
                  <p class="entry-summary">${pCopy.summaryHtml}</p>
                  ${pCopy.takeawayHtml ? `<p class="entry-takeaway">${pCopy.takeawayHtml}</p>` : ""}
                </div>
              </details>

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

    threadsContainer.querySelectorAll("details[data-summary-id]").forEach((det) => {
      det.addEventListener("toggle", () => {
        const pid = det.getAttribute("data-summary-id");
        if (!pid) return;
        if (det.open) state.openSummaries.add(pid);
        else state.openSummaries.delete(pid);
        updateToggleAllLabel();
      });
    });

    fitCollapsibleMetaLines(true);
    renderMath(threadsContainer);
  }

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

  async function syncRepoStars() {
    if (!repoStarCountEl) return;
    const cacheKey = "ray-paper-reading:repo-stars";

    function showStars(n) {
      if (typeof n === "number") {
        repoStarCountEl.textContent = String(n);
        repoStarCountEl.hidden = false;
        if (repoStarSepEl) repoStarSepEl.hidden = false;
      }
    }

    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      if (cached && typeof cached.stars === "number") {
        showStars(cached.stars);
        if (cached.cachedAt && Date.now() - cached.cachedAt < CACHE_TTL) {
          return;
        }
      }
    } catch (e) {}

    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT) : null;

    try {
      const res = await fetch(REPO_API_URL, {
        headers: {
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28"
        },
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const repoData = await res.json();
      if (repoData && typeof repoData.stargazers_count === "number") {
        showStars(repoData.stargazers_count);
        try {
          localStorage.setItem(
            cacheKey,
            JSON.stringify({ stars: repoData.stargazers_count, cachedAt: Date.now() })
          );
        } catch (e) {}
      }
    } catch (err) {
      // Silently ignore network/rate-limit errors
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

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
      fitCollapsibleMetaLines(true);
      renderMath(threadsContainer);
    }
  }

  /* Boot */
  initPreferences();
  applyLangChrome();
  renderFilterAxes();
  renderPaperList();
  syncRoute();
  syncRepoStars();

  searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    state.manualCollapsedAuthors.clear();
    state.manualCollapsedAffils.clear();
    renderPaperList();
  });

  resetBtn.addEventListener("click", () => {
    state.activeTopics.clear();
    state.activeMerits.clear();
    state.activeVenues.clear();
    state.activeYears.clear();
    state.query = "";
    state.manualCollapsedAuthors.clear();
    state.manualCollapsedAffils.clear();
    searchInput.value = "";
    renderFilterAxes();
    renderPaperList();
  });

  threadsContainer.addEventListener("click", (e) => {
    const authorBtn = e.target.closest("[data-toggle-authors]");
    if (authorBtn) {
      const pid = authorBtn.getAttribute("data-toggle-authors");
      const action = authorBtn.getAttribute("data-toggle-action");
      if (pid) {
        if (action === "collapse") {
          state.openAuthors.delete(pid);
          if (state.query.trim()) state.manualCollapsedAuthors.add(pid);
        } else {
          state.openAuthors.add(pid);
          state.manualCollapsedAuthors.delete(pid);
        }
        renderPaperList();
      }
      return;
    }

    const affilBtn = e.target.closest("[data-toggle-affils]");
    if (affilBtn) {
      const pid = affilBtn.getAttribute("data-toggle-affils");
      const action = affilBtn.getAttribute("data-toggle-action");
      if (pid) {
        if (action === "collapse") {
          state.openAffils.delete(pid);
          if (state.query.trim()) state.manualCollapsedAffils.add(pid);
        } else {
          state.openAffils.add(pid);
          state.manualCollapsedAffils.delete(pid);
        }
        renderPaperList();
      }
    }
  });

  if (toggleAllSummariesBtn) {
    toggleAllSummariesBtn.addEventListener("click", () => {
      const visibleDet = Array.prototype.slice.call(threadsContainer.querySelectorAll("details[data-summary-id]"));
      const allOpen = visibleDet.length > 0 && visibleDet.every((d) => d.open);
      visibleDet.forEach((d) => {
        const pid = d.getAttribute("data-summary-id");
        d.open = !allOpen;
        if (pid) {
          if (!allOpen) state.openSummaries.add(pid);
          else state.openSummaries.delete(pid);
        }
      });
      toggleAllSummariesBtn.textContent = !allOpen ? t().collapseAllSummaries : t().expandAllSummaries;
    });
  }

  let resizeRaf = 0;
  function scheduleFitMeta(force) {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      fitCollapsibleMetaLines(Boolean(force));
    });
  }

  window.addEventListener("resize", () => scheduleFitMeta(false), { passive: true });
  if (typeof ResizeObserver === "function" && threadsContainer) {
    const ro = new ResizeObserver(() => scheduleFitMeta(false));
    ro.observe(threadsContainer);
  }
  if (document.fonts) {
    if (document.fonts.ready) {
      document.fonts.ready.then(() => fitCollapsibleMetaLines(true));
    }
    if (typeof document.fonts.addEventListener === "function") {
      document.fonts.addEventListener("loadingdone", () => fitCollapsibleMetaLines(true));
    }
  }
  window.addEventListener("load", () => {
    fitCollapsibleMetaLines(true);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => fitCollapsibleMetaLines(true));
    }
  });

  window.addEventListener("hashchange", syncRoute);
})();
