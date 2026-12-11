(function () {
  "use strict";

  var STORAGE_KEY = "internflow-saved";

  var INTERNSHIPS = [
    {
      id: "wf-razorpay",
      title: "Frontend Engineering Intern",
      company: "Razorpay",
      domain: "Web Development",
      location: "Bengaluru",
      internshipType: "Hybrid",
      duration: "6 months",
      stipend: "₹40,000 / month",
      description: "Build accessible payment experiences used by millions of businesses. You will ship interface work with React, partner with design, and learn how a high-scale fintech team reviews, tests, and releases code.",
      skills: ["React", "TypeScript", "Accessibility", "CSS"],
      postedDate: "2026-12-02",
      companyInitials: "RZ"
    },
    {
      id: "wf-freshworks",
      title: "Full Stack Intern",
      company: "Freshworks",
      domain: "Web Development",
      location: "Chennai",
      internshipType: "On-site",
      duration: "4 months",
      stipend: "₹30,000 / month",
      description: "Work across a customer-support product, from API endpoints to the interface customers see. You will pair with mentors, write tests, and contribute to a real release train.",
      skills: ["JavaScript", "Node.js", "REST APIs", "HTML"],
      postedDate: "2026-11-26",
      companyInitials: "FW"
    },
    {
      id: "ux-swiggy",
      title: "Product Design Intern",
      company: "Swiggy",
      domain: "UI/UX Design",
      location: "Bengaluru",
      internshipType: "Hybrid",
      duration: "3 months",
      stipend: "₹35,000 / month",
      description: "Design flows for discovery and checkout on a consumer product used every day. You will turn research into wireframes, prototype in Figma, and present work in design critique.",
      skills: ["Figma", "Prototyping", "User Research", "Visual Design"],
      postedDate: "2026-12-04",
      companyInitials: "SW"
    },
    {
      id: "ux-atlassian",
      title: "UX Research Intern",
      company: "Atlassian",
      domain: "UI/UX Design",
      location: "Remote",
      internshipType: "Remote",
      duration: "3 months",
      stipend: "₹28,000 / month",
      description: "Plan and run studies that help product teams understand how people collaborate. You will draft discussion guides, synthesize interviews, and share findings that influence roadmap decisions.",
      skills: ["User Interviews", "Usability Testing", "Synthesis", "Writing"],
      postedDate: "2026-11-18",
      companyInitials: "AT"
    },
    {
      id: "ds-flipkart",
      title: "Data Analyst Intern",
      company: "Flipkart",
      domain: "Data Science",
      location: "Bengaluru",
      internshipType: "On-site",
      duration: "6 months",
      stipend: "₹32,000 / month",
      description: "Analyze marketplace trends and help category teams make clearer decisions. You will write SQL, build dashboards, and explain what the numbers mean to partners who are not analysts.",
      skills: ["SQL", "Python", "Tableau", "Statistics"],
      postedDate: "2026-11-30",
      companyInitials: "FK"
    },
    {
      id: "ds-mastercard",
      title: "Data Science Intern",
      company: "Mastercard",
      domain: "Data Science",
      location: "Pune",
      internshipType: "Hybrid",
      duration: "5 months",
      stipend: "₹42,000 / month",
      description: "Explore transaction patterns that help product teams spot friction. You will build features in Python, check them with analysts, and present a short readout at the end of the term.",
      skills: ["Python", "Pandas", "Feature Engineering", "Communication"],
      postedDate: "2026-11-20",
      companyInitials: "MC"
    },
    {
      id: "ai-nvidia",
      title: "Machine Learning Intern",
      company: "NVIDIA",
      domain: "Artificial Intelligence",
      location: "Pune",
      internshipType: "Hybrid",
      duration: "6 months",
      stipend: "₹50,000 / month",
      description: "Experiment with models that improve developer tools and graphics workflows. You will clean datasets, train baselines, and document what improved and what did not.",
      skills: ["Python", "PyTorch", "Machine Learning", "Experimentation"],
      postedDate: "2026-12-01",
      companyInitials: "NV"
    },
    {
      id: "ai-google",
      title: "AI Research Intern",
      company: "Google",
      domain: "Artificial Intelligence",
      location: "Hyderabad",
      internshipType: "On-site",
      duration: "3 months",
      stipend: "₹60,000 / month",
      description: "Support a research team exploring practical applications of large language models. You will reproduce papers, run evaluations, and write clear notes on results and limitations.",
      skills: ["Python", "NLP", "Evaluation", "Research Writing"],
      postedDate: "2026-11-21",
      companyInitials: "GO"
    },
    {
      id: "cy-paloalto",
      title: "Security Analyst Intern",
      company: "Palo Alto Networks",
      domain: "Cybersecurity",
      location: "Remote",
      internshipType: "Remote",
      duration: "4 months",
      stipend: "₹38,000 / month",
      description: "Help the detection team review alerts and improve playbooks. You will learn how analysts triage incidents, document evidence, and communicate risk without alarmism.",
      skills: ["Threat Analysis", "SIEM", "Networking", "Documentation"],
      postedDate: "2026-12-06",
      companyInitials: "PA"
    },
    {
      id: "cy-crowdstrike",
      title: "Cyber Defense Intern",
      company: "CrowdStrike",
      domain: "Cybersecurity",
      location: "Gurugram",
      internshipType: "On-site",
      duration: "3 months",
      stipend: "₹30,000 / month",
      description: "Support threat hunters who investigate suspicious activity. You will learn endpoint telemetry, write structured findings, and practice careful, evidence-based communication.",
      skills: ["Endpoint Security", "Log Analysis", "Python", "Reporting"],
      postedDate: "2026-11-24",
      companyInitials: "CS"
    },
    {
      id: "cl-amazon",
      title: "Cloud Engineer Intern",
      company: "Amazon",
      domain: "Cloud Computing",
      location: "Hyderabad",
      internshipType: "On-site",
      duration: "6 months",
      stipend: "₹45,000 / month",
      description: "Assist a platform team that runs services on AWS. You will write infrastructure as code, watch deployments, and practice the operational habits of a cloud team.",
      skills: ["AWS", "Linux", "Terraform", "Monitoring"],
      postedDate: "2026-11-15",
      companyInitials: "AZ"
    },
    {
      id: "cl-microsoft",
      title: "Cloud Infrastructure Intern",
      company: "Microsoft",
      domain: "Cloud Computing",
      location: "Noida",
      internshipType: "Hybrid",
      duration: "6 months",
      stipend: "₹48,000 / month",
      description: "Work with engineers who operate Azure services for enterprise customers. You will automate routine checks, improve runbooks, and shadow on-call reviews.",
      skills: ["Azure", "PowerShell", "CI/CD", "Networking"],
      postedDate: "2026-11-12",
      companyInitials: "MS"
    },
    {
      id: "jv-oracle",
      title: "Java Backend Intern",
      company: "Oracle",
      domain: "Java Development",
      location: "Bengaluru",
      internshipType: "Hybrid",
      duration: "5 months",
      stipend: "₹36,000 / month",
      description: "Contribute to backend services that other product teams depend on. You will work in Java, review pull requests, and learn how reliable APIs are designed and tested.",
      skills: ["Java", "Spring Boot", "SQL", "Unit Testing"],
      postedDate: "2026-11-28",
      companyInitials: "OR"
    },
    {
      id: "jv-infosys",
      title: "Spring Boot Intern",
      company: "Infosys",
      domain: "Java Development",
      location: "Pune",
      internshipType: "On-site",
      duration: "6 months",
      stipend: "₹22,000 / month",
      description: "Join a delivery team building enterprise services for a banking client. You will implement API endpoints, fix defects, and follow a structured code-review process.",
      skills: ["Java", "Spring Boot", "REST APIs", "Git"],
      postedDate: "2026-11-09",
      companyInitials: "IN"
    },
    {
      id: "mk-zerodha",
      title: "Growth Marketing Intern",
      company: "Zerodha",
      domain: "Digital Marketing",
      location: "Remote",
      internshipType: "Remote",
      duration: "3 months",
      stipend: "₹20,000 / month",
      description: "Help explain investing clearly to first-time customers. You will draft campaigns, read performance data, and learn how a product-led company thinks about trust and education.",
      skills: ["Content Writing", "SEO", "Analytics", "Campaigns"],
      postedDate: "2026-12-03",
      companyInitials: "ZE"
    },
    {
      id: "mk-hubspot",
      title: "Content and SEO Intern",
      company: "HubSpot",
      domain: "Digital Marketing",
      location: "Remote",
      internshipType: "Remote",
      duration: "3 months",
      stipend: "₹18,000 / month",
      description: "Research topics, outline articles, and help pages rank for queries students and small teams actually search. You will learn editorial standards and how search intent shapes a content calendar.",
      skills: ["SEO", "Editing", "Keyword Research", "CMS"],
      postedDate: "2026-12-05",
      companyInitials: "HS"
    },
    {
      id: "wf-phonepe",
      title: "Mobile Web Intern",
      company: "PhonePe",
      domain: "Web Development",
      location: "Bengaluru",
      internshipType: "On-site",
      duration: "4 months",
      stipend: "₹34,000 / month",
      description: "Improve web flows that help people pay, save, and track spending. You will focus on performance, responsive layout, and the small details that make a financial product feel reliable.",
      skills: ["JavaScript", "Responsive CSS", "Performance", "React"],
      postedDate: "2026-12-07",
      companyInitials: "PP"
    }
  ];

  var state = {
    internships: [],
    query: "",
    domain: "all",
    savedOnly: false,
    savedIds: new Set(),
    showAll: false,
    status: "loading",
    activeId: null,
    modalTrigger: null,
    signInTrigger: null,
    demoSignedIn: false
  };

  var loadToken = 0;
  var simulateError = new URLSearchParams(window.location.search).get("error") === "1";
  var toastTimer = 0;
  var navSpyFrame = 0;
  var mobileQuery = window.matchMedia("(max-width: 767px)");
  var els = {};

  function init() {
    cacheElements();
    state.savedIds = loadSavedIds();
    updateSavedView();
    syncLayout();
    bindEvents();
    loadInternshipData();
    updateCurrentNav();
  }

  function cacheElements() {
    els.headerBar = document.getElementById("header-bar");
    els.siteHeader = document.querySelector(".site-header");
    els.siteNav = document.getElementById("site-nav");
    els.navToggle = document.getElementById("nav-toggle");
    els.navToggleLabel = document.getElementById("nav-toggle-label");
    els.signInBtn = document.getElementById("sign-in-btn");
    els.heroForm = document.getElementById("hero-form");
    els.heroSearch = document.getElementById("hero-search");
    els.heroSubmit = document.getElementById("hero-submit");
    els.heroClear = document.getElementById("hero-clear");
    els.heroFeedback = document.getElementById("hero-feedback");
    els.filterForm = document.getElementById("filter-form");
    els.listingSearch = document.getElementById("listing-search");
    els.listingClear = document.getElementById("listing-clear");
    els.domainSelect = document.getElementById("domain-filter");
    els.domainField = document.getElementById("domain-field");
    els.searchField = document.getElementById("search-field");
    els.viewAll = document.getElementById("view-all");
    els.viewSaved = document.getElementById("view-saved");
    els.savedCount = document.getElementById("saved-count");
    els.clearFilters = document.getElementById("clear-filters");
    els.activeFilters = document.getElementById("active-filters");
    els.resultCount = document.getElementById("result-count");
    els.board = document.getElementById("board");
    els.boardToggleWrap = document.querySelector(".board-toggle-wrap");
    els.boardToggle = document.getElementById("board-toggle");
    els.opportunities = document.getElementById("opportunities");
    els.detailsModal = document.getElementById("details-modal");
    els.detailsBackdrop = document.getElementById("details-backdrop");
    els.detailsDialog = document.getElementById("details-dialog");
    els.detailsTitle = document.getElementById("details-title");
    els.detailsClose = document.getElementById("details-close");
    els.detailInitials = document.getElementById("detail-initials");
    els.detailCompany = document.getElementById("detail-company");
    els.detailDomain = document.getElementById("detail-domain");
    els.detailLocation = document.getElementById("detail-location");
    els.detailType = document.getElementById("detail-type");
    els.detailDuration = document.getElementById("detail-duration");
    els.detailStipend = document.getElementById("detail-stipend");
    els.detailPosted = document.getElementById("detail-posted");
    els.detailDescription = document.getElementById("detail-description");
    els.detailSkills = document.getElementById("detail-skills");
    els.detailSave = document.getElementById("detail-save");
    els.applyBtn = document.getElementById("apply-btn");
    els.applyNote = document.getElementById("apply-note");
    els.signInModal = document.getElementById("signin-modal");
    els.signInBackdrop = document.getElementById("signin-backdrop");
    els.signInDialog = document.getElementById("signin-dialog");
    els.signInClose = document.getElementById("signin-close");
    els.signInForm = document.getElementById("signin-form");
    els.signInEmail = document.getElementById("signin-email");
    els.signInPassword = document.getElementById("signin-password");
    els.signInSuccess = document.getElementById("signin-success");
    els.toast = document.getElementById("toast");
  }

  function bindEvents() {
    els.heroForm.addEventListener("submit", function (event) {
      event.preventDefault();
      setQuery(els.heroSearch.value, "hero");
      if (state.status !== "ready") return;
      els.opportunities.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      els.resultCount.focus();
    });

    els.filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
    });

    els.heroSearch.addEventListener("input", function () {
      setQuery(els.heroSearch.value, "hero");
    });

    els.listingSearch.addEventListener("input", function () {
      setQuery(els.listingSearch.value, "listing");
    });

    els.domainSelect.addEventListener("change", function () {
      filterByDomain(els.domainSelect.value);
    });

    els.viewAll.addEventListener("click", function () {
      state.savedOnly = false;
      updateSavedView();
      renderBoard();
    });

    els.viewSaved.addEventListener("click", function () {
      state.savedOnly = true;
      updateSavedView();
      renderBoard();
    });

    els.boardToggle.addEventListener("click", function () {
      state.showAll = !state.showAll;
      renderBoard(state.showAll);
    });

    els.navToggle.addEventListener("click", toggleNav);

    els.siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav(false);
    });

    document.addEventListener("click", function (event) {
      var actionEl = event.target.closest("[data-action]");
      if (actionEl) handleAction(event, actionEl);

      if (!els.siteNav.classList.contains("is-open")) return;
      if (event.target.closest("#site-nav") || event.target.closest(".nav-toggle")) return;
      closeNav(false);
    });

    document.addEventListener("keydown", handleKeydown);

    els.detailsModal.addEventListener("click", function (event) {
      if (event.target === els.detailsBackdrop) closeModal();
    });

    els.signInModal.addEventListener("click", function (event) {
      if (event.target === els.signInBackdrop) closeSignIn();
    });

    els.signInForm.addEventListener("submit", submitSignIn);

    window.addEventListener("scroll", function () {
      if (navSpyFrame) return;
      navSpyFrame = window.requestAnimationFrame(function () {
        navSpyFrame = 0;
        updateCurrentNav();
      });
    }, { passive: true });

    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", syncLayout);
    } else if (mobileQuery.addListener) {
      mobileQuery.addListener(syncLayout);
    }
  }

  function loadInternshipData() {
    var token = ++loadToken;
    showLoadingState();
    return wait(prefersReducedMotion() ? 40 : 650).then(function () {
      if (token !== loadToken) return;
      try {
        if (simulateError) {
          simulateError = false;
          throw new Error("Unable to load internship listings.");
        }
        var data = assertInternshipData(INTERNSHIPS);
        state.internships = data.slice().sort(function (a, b) {
          return b.postedDate.localeCompare(a.postedDate);
        });
        pruneSavedIds();
        state.status = "ready";
        setControlsEnabled(true);
        els.filterForm.hidden = false;
        renderBoard();
      } catch (error) {
        state.status = "error";
        state.internships = [];
        setControlsEnabled(false);
        showErrorState();
      }
    });
  }

  function assertInternshipData(list) {
    var required = ["id", "title", "company", "domain", "location", "internshipType", "duration", "stipend", "description", "skills", "postedDate", "companyInitials"];
    var ids = new Set();
    if (!Array.isArray(list) || list.length < 12) {
      throw new Error("Internship data is unavailable.");
    }
    list.forEach(function (item) {
      required.forEach(function (key) {
        if (item[key] === undefined || item[key] === null || item[key] === "") {
          throw new Error("Incomplete internship data.");
        }
      });
      if (!Array.isArray(item.skills) || item.skills.length === 0) {
        throw new Error("Incomplete internship data.");
      }
      if (ids.has(item.id)) throw new Error("Duplicate internship id.");
      if (Number.isNaN(Date.parse(item.postedDate))) throw new Error("Invalid posted date.");
      ids.add(item.id);
    });
    return list;
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function getVisibleInternships() {
    var byDomain = filterDomainList(state.internships, state.domain);
    var bySaved = filterSaved(byDomain);
    return searchInternships(bySaved, state.query);
  }

  function searchInternships(list, query) {
    var q = query.trim().toLowerCase();
    if (!q) return list.slice();
    return list.filter(function (item) {
      var haystack = [
        item.title,
        item.company,
        item.domain,
        item.location,
        item.internshipType,
        item.skills.join(" ")
      ].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }

  function filterByDomain(domain) {
    state.domain = domain || "all";
    els.domainSelect.value = state.domain;
    renderBoard();
  }

  function filterDomainList(list, domain) {
    if (!domain || domain === "all") return list.slice();
    return list.filter(function (item) {
      return item.domain === domain;
    });
  }

  function filterSaved(list) {
    if (!state.savedOnly) return list.slice();
    return list.filter(function (item) {
      return state.savedIds.has(item.id);
    });
  }

  function renderBoard(animateReveal) {
    if (state.status !== "ready") return;
    var results = getVisibleInternships();
    var hasFilters = state.query.trim() !== "" || state.domain !== "all" || state.savedOnly;
    var visibleResults = !hasFilters && !state.showAll ? results.slice(0, 6) : results;
    updateResultCount(results.length, state.internships.length);
    updateSavedView();
    renderActiveFilters();
    updateClearFiltersButton();
    updateHeroFeedback(results.length);
    els.boardToggle.hidden = hasFilters || results.length <= 6;
    els.boardToggleWrap.hidden = els.boardToggle.hidden;
    els.boardToggle.textContent = state.showAll ? "Show Less" : "Show More";
    els.boardToggle.setAttribute("aria-expanded", String(state.showAll));
    els.domainSelect.value = state.domain;
    els.searchField.classList.toggle("is-filtered", state.query.trim() !== "");
    els.domainField.classList.toggle("is-filtered", state.domain !== "all");
    if (results.length === 0) showEmptyState();
    else renderInternshipCards(visibleResults, animateReveal);
  }

  function renderInternshipCards(list, animateReveal) {
    els.board.className = "card-grid";
    els.board.setAttribute("aria-busy", "false");
    els.board.innerHTML = list.map(function (item, index) {
      var saved = state.savedIds.has(item.id);
      return (
        '<article class="job-card' + (saved ? " is-saved" : "") + (animateReveal && index >= 6 ? " is-revealed" : "") + '" aria-labelledby="title-' + escapeHtml(item.id) + '">' +
          '<div class="job-card-top">' +
            '<span class="avatar" aria-hidden="true">' + escapeHtml(item.companyInitials) + "</span>" +
            '<div class="job-card-company">' +
              '<p class="company-name">' + escapeHtml(item.company) + "</p>" +
              '<p class="company-type">' + escapeHtml(item.internshipType) + "</p>" +
            "</div>" +
          "</div>" +
          '<h3 class="job-title" id="title-' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + "</h3>" +
          '<p class="badge">' + escapeHtml(item.domain) + "</p>" +
          '<ul class="meta-list">' +
            "<li>" + icon("pin") + "<span>" + escapeHtml(item.location) + "</span></li>" +
            "<li>" + icon("clock") + "<span>" + escapeHtml(item.duration) + "</span></li>" +
            "<li>" + icon("cash") + "<span>" + escapeHtml(item.stipend) + "</span></li>" +
          "</ul>" +
          '<p class="job-desc">' + escapeHtml(item.description) + "</p>" +
          '<ul class="skill-list">' + item.skills.map(function (skill) {
            return "<li>" + escapeHtml(skill) + "</li>";
          }).join("") + "</ul>" +
          '<div class="job-card-bottom">' +
            '<time datetime="' + escapeHtml(item.postedDate) + '">Posted ' + escapeHtml(formatPosted(item.postedDate)) + "</time>" +
            '<div class="job-actions">' +
              bookmarkButton(item, saved) +
              '<button type="button" class="btn btn-primary" data-action="view" data-id="' + escapeHtml(item.id) + '">View Details</button>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function showLoadingState() {
    state.status = "loading";
    els.filterForm.hidden = true;
    els.activeFilters.hidden = true;
    els.boardToggle.hidden = true;
    els.boardToggleWrap.hidden = true;
    els.heroFeedback.textContent = "";
    els.board.className = "card-grid";
    els.board.setAttribute("aria-busy", "true");
    els.board.innerHTML = Array.from({ length: 6 }, function () {
      return (
        '<div class="skeleton-card" aria-hidden="true">' +
          '<div class="sk sk-row"></div>' +
          '<div class="sk sk-title"></div>' +
          '<div class="sk sk-badge"></div>' +
          '<div class="sk sk-line"></div>' +
          '<div class="sk sk-line"></div>' +
          '<div class="sk sk-line short"></div>' +
          '<div class="sk sk-chips"></div>' +
        "</div>"
      );
    }).join("");
    els.resultCount.textContent = "Loading internships.";
    setControlsEnabled(false);
  }

  function showEmptyState() {
    els.boardToggle.hidden = true;
    els.boardToggleWrap.hidden = true;
    els.board.className = "state-wrap";
    els.board.setAttribute("aria-busy", "false");
    els.board.innerHTML =
      '<div class="state-panel">' +
        '<svg class="state-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="28" cy="28" r="14"></circle>' +
          '<path d="M38 38l12 12"></path>' +
          '<path d="M22 28h12M28 22v12"></path>' +
        "</svg>" +
        "<h3>No internships found.</h3>" +
        "<p>Try adjusting your search or exploring another domain.</p>" +
        '<button type="button" class="btn btn-primary" data-action="clear-filters">Clear filters</button>' +
      "</div>";
  }

  function showErrorState() {
    els.filterForm.hidden = true;
    els.activeFilters.hidden = true;
    els.boardToggle.hidden = true;
    els.boardToggleWrap.hidden = true;
    els.activeFilters.innerHTML = "";
    els.heroFeedback.textContent = "";
    els.board.className = "state-wrap";
    els.board.setAttribute("aria-busy", "false");
    els.resultCount.textContent = "";
    els.board.innerHTML =
      '<div class="state-panel" role="alert">' +
        '<svg class="state-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">' +
          '<circle cx="32" cy="32" r="18"></circle>' +
          '<path d="M32 20v16"></path>' +
          '<path d="M32 44h.1"></path>' +
        "</svg>" +
        "<h3>Something went wrong.</h3>" +
        "<p>Internship listings could not be loaded. You can try again.</p>" +
        '<button type="button" class="btn btn-primary" data-action="retry">Retry</button>' +
      "</div>";
  }

  function updateResultCount(visible, total) {
    var visibleNoun = visible === 1 ? "internship" : "internships";
    var message = visible === total
      ? visible + " " + visibleNoun
      : "Showing " + visible + " of " + total + " internships";
    els.resultCount.textContent = message;
  }

  function updateHeroFeedback(visible) {
    if (!state.query.trim() || state.status !== "ready") {
      els.heroFeedback.textContent = "";
      return;
    }
    var noun = visible === 1 ? "internship matches" : "internships match";
    els.heroFeedback.textContent = visible + " " + noun + ".";
  }

  function updateSavedView() {
    var count = state.internships.filter(function (item) {
      return state.savedIds.has(item.id);
    }).length;
    els.savedCount.textContent = String(count);
    var allPressed = !state.savedOnly;
    els.viewAll.setAttribute("aria-pressed", String(allPressed));
    els.viewSaved.setAttribute("aria-pressed", String(state.savedOnly));
    els.viewAll.classList.toggle("is-active", allPressed);
    els.viewSaved.classList.toggle("is-active", state.savedOnly);
  }

  function renderActiveFilters() {
    var chips = [];
    if (state.query.trim()) {
      chips.push({ key: "query", label: "Search: " + state.query.trim() });
    }
    if (state.domain !== "all") {
      chips.push({ key: "domain", label: state.domain });
    }
    if (state.savedOnly) {
      chips.push({ key: "saved", label: "Saved only" });
    }
    if (!chips.length) {
      els.activeFilters.hidden = true;
      els.activeFilters.innerHTML = "";
      return;
    }
    els.activeFilters.hidden = false;
    els.activeFilters.innerHTML = chips.map(function (chip) {
      return (
        '<button type="button" class="chip" data-action="remove-filter" data-filter="' + chip.key + '" aria-label="Remove filter ' + escapeHtml(chip.label) + '">' +
          "<span>" + escapeHtml(chip.label) + "</span>" +
          icon("close", "icon-sm") +
        "</button>"
      );
    }).join("");
  }

  function updateClearFiltersButton() {
    var active = state.query.trim() !== "" || state.domain !== "all" || state.savedOnly;
    els.clearFilters.disabled = !active;
  }

  function updateClearSearchVisibility() {
    els.heroClear.hidden = els.heroSearch.value.length === 0;
    els.listingClear.hidden = els.listingSearch.value.length === 0;
  }

  function setQuery(value, source) {
    state.query = value;
    if (els.heroSearch.value !== value) els.heroSearch.value = value;
    if (els.listingSearch.value !== value) els.listingSearch.value = value;
    updateClearSearchVisibility();
    if (state.status === "ready") renderBoard();
  }

  function clearAllFilters() {
    state.domain = "all";
    state.savedOnly = false;
    state.showAll = false;
    els.domainSelect.value = "all";
    setQuery("", "clear");
    if (state.status === "ready" && els.listingSearch.value === "") {
      renderBoard();
    }
  }

  function removeFilter(key) {
    if (key === "query") {
      setQuery("", "chip");
      return;
    }
    if (key === "domain") {
      state.domain = "all";
      els.domainSelect.value = "all";
    }
    if (key === "saved") state.savedOnly = false;
    renderBoard();
  }

  function setControlsEnabled(enabled) {
    els.heroSearch.disabled = !enabled;
    els.heroSubmit.disabled = !enabled;
  }

  function openModal(id, trigger) {
    var item = state.internships.find(function (entry) { return entry.id === id; });
    if (!item || state.status !== "ready") return;
    if (!els.signInModal.hidden) closeSignIn();
    closeNav(false);
    state.modalTrigger = trigger || document.activeElement;
    state.activeId = id;
    fillDetails(item);
    els.applyNote.hidden = true;
    els.applyNote.textContent = "";
    els.detailsModal.hidden = false;
    document.body.classList.add("scroll-lock");
    els.detailsClose.focus();
  }

  function closeModal() {
    if (els.detailsModal.hidden) return;
    els.detailsModal.hidden = true;
    state.activeId = null;
    releaseScrollLock();
    var trigger = state.modalTrigger;
    state.modalTrigger = null;
    restoreFocus(trigger);
  }

  function fillDetails(item) {
    var saved = state.savedIds.has(item.id);
    els.detailsTitle.textContent = item.title;
    els.detailCompany.textContent = item.company;
    els.detailInitials.textContent = item.companyInitials;
    els.detailDomain.textContent = item.domain;
    els.detailLocation.textContent = item.location;
    els.detailType.textContent = item.internshipType;
    els.detailDuration.textContent = item.duration;
    els.detailStipend.textContent = item.stipend;
    els.detailPosted.dateTime = item.postedDate;
    els.detailPosted.textContent = formatPosted(item.postedDate);
    els.detailDescription.textContent = item.description;
    els.detailSkills.replaceChildren();
    item.skills.forEach(function (skill) {
      var li = document.createElement("li");
      li.textContent = skill;
      els.detailSkills.appendChild(li);
    });
    els.detailSave.dataset.id = item.id;
    els.detailSave.classList.toggle("is-saved", saved);
    els.detailSave.setAttribute("aria-pressed", String(saved));
    els.detailSave.setAttribute("aria-label", bookmarkLabel(item, saved));
    els.detailSave.querySelector(".bookmark-label").textContent = saved ? "Saved" : "Save";
    els.detailSave.querySelector(".bookmark-icon").innerHTML = bookmarkSvg(saved);
  }

  function openSignIn(trigger) {
    if (!els.detailsModal.hidden) closeModal();
    closeNav(false);
    state.signInTrigger = trigger || document.activeElement;
    els.signInModal.hidden = false;
    document.body.classList.add("scroll-lock");
    if (state.demoSignedIn) {
      els.signInSuccess.hidden = false;
      els.signInClose.focus();
    } else {
      els.signInSuccess.hidden = true;
      els.signInEmail.focus();
    }
  }

  function closeSignIn() {
    if (els.signInModal.hidden) return;
    els.signInModal.hidden = true;
    releaseScrollLock();
    var trigger = state.signInTrigger;
    state.signInTrigger = null;
    restoreFocus(trigger);
  }

  function submitSignIn(event) {
    event.preventDefault();
    if (!els.signInForm.checkValidity()) {
      els.signInForm.reportValidity();
      return;
    }
    els.signInPassword.value = "";
    els.signInEmail.value = "";
    state.demoSignedIn = true;
    els.signInSuccess.hidden = false;
    els.signInBtn.textContent = "Signed in";
    showToast("Signed in for this demo. No account was created.");
    els.signInClose.focus();
  }

  function applyToInternship() {
    var item = state.internships.find(function (entry) { return entry.id === state.activeId; });
    if (!item) return;
    els.applyNote.hidden = false;
    els.applyNote.textContent = "Demo complete. No application was sent for " + item.title + " at " + item.company + ".";
    showToast("Demo only. No application was sent.");
  }

  function saveBookmark(id) {
    state.savedIds.add(id);
    persistSaved();
  }

  function removeBookmark(id) {
    state.savedIds.delete(id);
    persistSaved();
  }

  function toggleBookmark(id) {
    var item = state.internships.find(function (entry) { return entry.id === id; });
    if (!item) return;
    var willSave = !state.savedIds.has(id);
    if (willSave) saveBookmark(id);
    else removeBookmark(id);
    showToast(willSave
      ? "Saved " + item.title + " at " + item.company + "."
      : "Removed " + item.title + " at " + item.company + " from saved internships.");

    if (state.savedOnly && !willSave) {
      renderBoard();
      if (!els.detailsModal.hidden) fillDetails(item);
      else restoreFocus(els.viewSaved);
      return;
    }

    syncBookmarkButtons(item);
    updateSavedView();
    if (state.status === "ready") {
      renderActiveFilters();
      updateClearFiltersButton();
    }
    if (state.activeId === id) fillDetails(item);
  }

  function syncBookmarkButtons(item) {
    var saved = state.savedIds.has(item.id);
    document.querySelectorAll('[data-action="save"][data-id="' + cssEscape(item.id) + '"]').forEach(function (button) {
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", String(saved));
      button.setAttribute("aria-label", bookmarkLabel(item, saved));
      var label = button.querySelector(".bookmark-label");
      var iconHost = button.querySelector(".bookmark-icon");
      if (label) label.textContent = saved ? "Saved" : "Save";
      if (iconHost) iconHost.innerHTML = bookmarkSvg(saved);
    });
    var title = document.getElementById("title-" + item.id);
    if (title) title.closest(".job-card").classList.toggle("is-saved", saved);
  }

  function loadSavedIds() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter(function (id) { return typeof id === "string"; }));
    } catch (error) {
      return new Set();
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(state.savedIds)));
    } catch (error) {
      showToast("Saved on this page only. Browser storage is unavailable.");
    }
  }

  function pruneSavedIds() {
    var valid = new Set(state.internships.map(function (item) { return item.id; }));
    var changed = false;
    Array.from(state.savedIds).forEach(function (id) {
      if (!valid.has(id)) {
        state.savedIds.delete(id);
        changed = true;
      }
    });
    if (changed) persistSaved();
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove("is-visible");
    }, 3200);
  }

  function handleAction(event, actionEl) {
    var action = actionEl.dataset.action;
    if (action === "view") {
      openModal(actionEl.dataset.id, actionEl);
      return;
    }
    if (action === "save") {
      event.preventDefault();
      toggleBookmark(actionEl.dataset.id);
      return;
    }
    if (action === "clear-search") {
      var input = document.getElementById(actionEl.dataset.target);
      setQuery("", "clear");
      if (input) input.focus();
      return;
    }
    if (action === "clear-filters") {
      clearAllFilters();
      if (isVisible(els.listingSearch)) els.listingSearch.focus();
      return;
    }
    if (action === "remove-filter") {
      removeFilter(actionEl.dataset.filter);
      if (isVisible(els.listingSearch)) els.listingSearch.focus();
      return;
    }
    if (action === "retry") {
      loadInternshipData();
      return;
    }
    if (action === "show-saved") {
      els.viewSaved.click();
      return;
    }
    if (action === "back-to-top") {
      event.preventDefault();
      if (window.location.hash !== "#top") window.history.pushState(null, "", "#top");
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }
    if (action === "close-modal") {
      closeModal();
      return;
    }
    if (action === "open-signin") {
      openSignIn(actionEl);
      return;
    }
    if (action === "close-signin") {
      closeSignIn();
      return;
    }
    if (action === "apply") {
      applyToInternship();
    }
  }

  function handleKeydown(event) {
    if (event.key === "Escape") {
      if (!els.detailsModal.hidden) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (!els.signInModal.hidden) {
        event.preventDefault();
        closeSignIn();
        return;
      }
      if (els.siteNav.classList.contains("is-open")) {
        event.preventDefault();
        closeNav(true);
      }
      return;
    }

    if (event.key !== "Tab") return;

    if (!els.detailsModal.hidden) {
      trapTab(event, els.detailsDialog);
      return;
    }
    if (!els.signInModal.hidden) {
      trapTab(event, els.signInDialog);
    }
  }

  function trapTab(event, container) {
    var items = getFocusable(container);
    if (!items.length) {
      event.preventDefault();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (event.shiftKey && (active === first || !container.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !container.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  function getFocusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(isVisible);
  }

  function isVisible(element) {
    return Boolean(element) && !element.closest("[hidden]") && element.getClientRects().length > 0;
  }

  function restoreFocus(element) {
    if (element && document.contains(element) && isVisible(element) && !element.disabled) {
      element.focus();
      return;
    }
    var fallbacks = [els.viewSaved, els.listingSearch, els.heroSearch, document.querySelector('[data-action="retry"]')];
    for (var i = 0; i < fallbacks.length; i += 1) {
      if (fallbacks[i] && isVisible(fallbacks[i]) && !fallbacks[i].disabled) {
        fallbacks[i].focus();
        return;
      }
    }
  }

  function releaseScrollLock() {
    if (els.detailsModal.hidden && els.signInModal.hidden) {
      document.body.classList.remove("scroll-lock");
    }
  }

  function toggleNav() {
    if (els.siteNav.classList.contains("is-open")) closeNav(false);
    else openNav();
  }

  function openNav() {
    els.siteNav.classList.add("is-open");
    els.navToggle.setAttribute("aria-expanded", "true");
    els.navToggleLabel.textContent = "Close menu";
  }

  function closeNav(restore) {
    els.siteNav.classList.remove("is-open");
    els.navToggle.setAttribute("aria-expanded", "false");
    els.navToggleLabel.textContent = "Open menu";
    if (restore) els.navToggle.focus();
  }

  function placeNav() {
    if (mobileQuery.matches) els.siteHeader.appendChild(els.siteNav);
    else els.signInBtn.before(els.siteNav);
  }

  function syncLayout() {
    if (!mobileQuery.matches) closeNav(false);
    placeNav();
  }

  function updateCurrentNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
    var current = null;
    links.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (!section) return;
      if (section.getBoundingClientRect().top <= 140) current = link;
    });
    links.forEach(function (link) {
      if (link === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function formatPosted(iso) {
    var date = new Date(iso + "T00:00:00");
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    }).format(date);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") return window.CSS.escape(value);
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function icon(name, className) {
    var paths = {
      pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"></path><circle cx="12" cy="10" r="2.2"></circle>',
      clock: '<circle cx="12" cy="12" r="8"></circle><path d="M12 8v5l3 2"></path>',
      cash: '<rect x="3" y="6" width="18" height="12" rx="2"></rect><path d="M3 10h18"></path><circle cx="12" cy="14.5" r="1.3"></circle>',
      close: '<path d="M6 6l12 12M18 6L6 18"></path>'
    };
    return (
      '<svg class="' + (className || "icon") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        paths[name] +
      "</svg>"
    );
  }

  function bookmarkSvg(saved) {
    if (saved) {
      return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7 3.75h10A1.75 1.75 0 0 1 18.75 5.5v15.1l-6.75-3.7-6.75 3.7V5.5A1.75 1.75 0 0 1 7 3.75z"></path></svg>';
    }
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7.2 4.2h9.6A1.6 1.6 0 0 1 18.4 5.8v14.2l-6.4-3.5-6.4 3.5V5.8a1.6 1.6 0 0 1 1.6-1.6z"></path></svg>';
  }

  function bookmarkButton(item, saved) {
    return (
      '<button type="button" class="btn btn-ghost' + (saved ? " is-saved" : "") + '" data-action="save" data-id="' + escapeHtml(item.id) + '" aria-pressed="' + saved + '" aria-label="' + escapeHtml(bookmarkLabel(item, saved)) + '">' +
        '<span class="bookmark-icon">' + bookmarkSvg(saved) + "</span>" +
        '<span class="bookmark-label">' + (saved ? "Saved" : "Save") + "</span>" +
      "</button>"
    );
  }

  function bookmarkLabel(item, saved) {
    return saved
      ? "Remove " + item.title + " at " + item.company + " from saved internships"
      : "Save " + item.title + " at " + item.company;
  }

  init();
})();
