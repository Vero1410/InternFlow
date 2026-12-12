(function () {
  "use strict";

  var STORAGE_KEY = "internflow-saved";

  var state = {
    internships: [],
    query: "",
    domain: "all",
    mode: "all",
    location: "all",
    savedOnly: false,
    savedIds: new Set(),
    showAll: false,
    status: "loading",
    filterOptionsReady: false,
    lastLoadedKey: null,
    currentRequestKey: null,
    requestController: null,
    requestPromise: null,
    activeId: null,
    modalTrigger: null,
    signInTrigger: null,
    authUser: null,
    authMode: "login",
    authBusy: false,
    pendingApplicationId: null,
    applyingInternshipId: null,
    applicationTrigger: null,
    applicationBusy: false,
    dashboardApplications: [],
    admin: {
      users: { page: 1, totalPages: 0, search: "", role: "all" },
      internships: { page: 1, totalPages: 0, search: "", status: "all" },
      applications: { page: 1, totalPages: 0, search: "", status: "all", internship_id: "" }
    }
  };

  var loadToken = 0;
  var searchTimer = 0;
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
    loadAuthState();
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
    els.modeSelect = document.getElementById("mode-filter");
    els.locationSelect = document.getElementById("location-filter");
    els.domainField = document.getElementById("domain-field");
    els.modeField = document.getElementById("mode-field");
    els.locationField = document.getElementById("location-field");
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
    els.applicationDashboardNav = document.getElementById("application-dashboard-nav");
    els.applicationDashboardLink = document.getElementById("application-dashboard-link");
    els.applicationDashboard = document.getElementById("application-dashboard");
    els.applicationDashboardTitle = document.getElementById("application-dashboard-title");
    els.applicationDashboardDescription = document.getElementById("application-dashboard-description");
    els.applicationDashboardStatus = document.getElementById("application-dashboard-status");
    els.applicationList = document.getElementById("application-list");
    els.adminDashboardNav = document.getElementById("admin-dashboard-nav");
    els.adminDashboard = document.getElementById("admin-dashboard");
    els.adminOverviewStatus = document.getElementById("admin-overview-status");
    els.adminStatistics = document.getElementById("admin-statistics");
    els.adminStatusStatistics = document.getElementById("admin-status-statistics");
    els.adminActivityStatus = document.getElementById("admin-activity-status");
    els.adminActivityList = document.getElementById("admin-activity-list");
    els.adminUsersForm = document.getElementById("admin-users-filter");
    els.adminUserSearch = document.getElementById("admin-user-search");
    els.adminUserRole = document.getElementById("admin-user-role");
    els.adminUsersStatus = document.getElementById("admin-users-status");
    els.adminUsersList = document.getElementById("admin-users-list");
    els.adminInternshipsForm = document.getElementById("admin-internships-filter");
    els.adminInternshipSearch = document.getElementById("admin-internship-search");
    els.adminInternshipStatusFilter = document.getElementById("admin-internship-status-filter");
    els.adminInternshipsStatus = document.getElementById("admin-internships-status");
    els.adminInternshipsList = document.getElementById("admin-internships-list");
    els.adminApplicationsForm = document.getElementById("admin-applications-filter");
    els.adminApplicationSearch = document.getElementById("admin-application-search");
    els.adminApplicationStatusFilter = document.getElementById("admin-application-status-filter");
    els.adminApplicationInternshipFilter = document.getElementById("admin-application-internship-filter");
    els.adminApplicationsStatus = document.getElementById("admin-applications-status");
    els.adminApplicationsList = document.getElementById("admin-applications-list");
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
    els.detailSkillsTitle = document.getElementById("detail-skills-title");
    els.detailSkills = document.getElementById("detail-skills");
    els.detailSave = document.getElementById("detail-save");
    els.applyBtn = document.getElementById("apply-btn");
    els.applyNote = document.getElementById("apply-note");
    els.applicationModal = document.getElementById("application-modal");
    els.applicationBackdrop = document.getElementById("application-backdrop");
    els.applicationDialog = document.getElementById("application-dialog");
    els.applicationForm = document.getElementById("application-form");
    els.applicationInternshipName = document.getElementById("application-internship-name");
    els.applicationFields = document.getElementById("application-fields");
    els.applicationCoverLetter = document.getElementById("application-cover-letter");
    els.applicationResumeUrl = document.getElementById("application-resume-url");
    els.applicationError = document.getElementById("application-error");
    els.applicationSuccess = document.getElementById("application-success");
    els.applicationSubmit = document.getElementById("application-submit");
    els.applicationCancel = document.getElementById("application-cancel");
    els.signInModal = document.getElementById("signin-modal");
    els.signInBackdrop = document.getElementById("signin-backdrop");
    els.signInDialog = document.getElementById("signin-dialog");
    els.signInClose = document.getElementById("signin-close");
    els.signInForm = document.getElementById("signin-form");
    els.signInEmail = document.getElementById("signin-email");
    els.signInPassword = document.getElementById("signin-password");
    els.signInRoleField = document.getElementById("signin-role-field");
    els.signInRole = document.getElementById("signin-role");
    els.signInConfirmField = document.getElementById("signin-confirm-field");
    els.signInConfirmPassword = document.getElementById("signin-confirm-password");
    els.signInError = document.getElementById("signin-error");
    els.signInTitle = document.getElementById("signin-title");
    els.signInSubmit = document.getElementById("signin-submit");
    els.authModeButtons = document.querySelectorAll("[data-auth-mode]");
    els.toast = document.getElementById("toast");
  }

  function bindEvents() {
    els.heroForm.addEventListener("submit", function (event) {
      event.preventDefault();
      setQuery(els.heroSearch.value, true);
      if (state.status !== "ready") return;
      els.opportunities.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      els.resultCount.focus();
    });

    els.filterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      setQuery(els.listingSearch.value, true);
    });

    els.heroSearch.addEventListener("input", function () {
      setQuery(els.heroSearch.value);
    });

    els.listingSearch.addEventListener("input", function () {
      setQuery(els.listingSearch.value);
    });

    els.domainSelect.addEventListener("change", function () {
      filterByDomain(els.domainSelect.value);
    });

    els.modeSelect.addEventListener("change", function () {
      state.mode = els.modeSelect.value || "all";
      loadInternshipData();
    });

    els.locationSelect.addEventListener("change", function () {
      state.location = els.locationSelect.value || "all";
      loadInternshipData();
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

    els.applicationModal.addEventListener("click", function (event) {
      if (event.target === els.applicationBackdrop) closeApplicationForm();
    });

    els.signInForm.addEventListener("submit", submitSignIn);
    els.applicationForm.addEventListener("submit", submitApplication);
    els.applicationList.addEventListener("submit", function (event) {
      var form = event.target.closest(".application-status-form");
      if (!form) return;
      event.preventDefault();
      updateApplicationStatus(form);
    });
    els.adminUsersForm.addEventListener("submit", function (event) {
      event.preventDefault();
      state.admin.users.search = els.adminUserSearch.value.trim();
      state.admin.users.role = els.adminUserRole.value;
      state.admin.users.page = 1;
      loadAdminUsers();
    });
    els.adminInternshipsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      state.admin.internships.search = els.adminInternshipSearch.value.trim();
      state.admin.internships.status = els.adminInternshipStatusFilter.value;
      state.admin.internships.page = 1;
      loadAdminInternships();
    });
    els.adminApplicationsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      state.admin.applications.search = els.adminApplicationSearch.value.trim();
      state.admin.applications.status = els.adminApplicationStatusFilter.value;
      state.admin.applications.internship_id = els.adminApplicationInternshipFilter.value.trim();
      state.admin.applications.page = 1;
      loadAdminApplications();
    });
    Array.prototype.forEach.call(els.authModeButtons, function (button) {
      button.addEventListener("click", function () {
        setAuthMode(button.dataset.authMode);
      });
    });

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
    var filters = getApiFilters();
    var requestKey = JSON.stringify(filters);
    if (state.requestPromise && state.currentRequestKey === requestKey) {
      return state.requestPromise;
    }
    if (state.status === "ready" && state.lastLoadedKey === requestKey) {
      renderBoard();
      return Promise.resolve();
    }

    if (state.requestController) state.requestController.abort();
    var controller = new AbortController();
    var token = ++loadToken;
    var initialLoad = state.status !== "ready";
    state.currentRequestKey = requestKey;
    state.requestController = controller;

    if (initialLoad) {
      showLoadingState();
    } else {
      renderActiveFilters();
      updateClearFiltersButton();
      updateSavedView();
      els.board.setAttribute("aria-busy", "true");
      els.resultCount.textContent = "Updating internships.";
      els.boardToggle.hidden = true;
      els.boardToggleWrap.hidden = true;
    }

    state.requestPromise = window.InternFlowApi.getInternships(filters, controller.signal)
      .then(function (records) {
        if (token !== loadToken) return;
        state.internships = mapInternships(records);
        if (!state.filterOptionsReady && !hasServerFilters(filters)) {
          populateFilterOptions(state.internships);
          pruneSavedIds();
          state.filterOptionsReady = true;
        }
        state.lastLoadedKey = requestKey;
        state.status = "ready";
        setControlsEnabled(true);
        els.filterForm.hidden = false;
        renderBoard();
      })
      .catch(function (error) {
        if (token !== loadToken || error.name === "AbortError") return;
        state.status = "error";
        setControlsEnabled(false);
        showErrorState(getRequestErrorMessage(error));
      })
      .finally(function () {
        if (token !== loadToken) return;
        state.currentRequestKey = null;
        state.requestController = null;
        state.requestPromise = null;
      });

    return state.requestPromise;
  }

  function getApiFilters() {
    return {
      search: state.query.trim(),
      category: state.domain,
      mode: state.mode,
      location: state.location
    };
  }

  function hasServerFilters(filters) {
    return Object.keys(filters).some(function (key) {
      return filters[key] && filters[key] !== "all";
    });
  }

  function mapInternships(records) {
    if (!Array.isArray(records)) throw new Error("The internship service returned an unexpected response.");
    var ids = new Set();
    return records.map(function (record) {
      if (!record || record.id === undefined || record.id === null ||
          !record.title || !record.company || !record.location ||
          !record.mode || !record.category || !record.created_at) {
        throw new Error("The internship service returned an incomplete record.");
      }

      var id = String(record.id);
      var postedDate = String(record.created_at).slice(0, 10);
      if (ids.has(id)) throw new Error("The internship service returned duplicate records.");
      if (Number.isNaN(Date.parse(postedDate))) {
        throw new Error("The internship service returned an invalid posting date.");
      }
      ids.add(id);

      return {
        id: id,
        title: String(record.title),
        company: String(record.company),
        domain: String(record.category),
        location: String(record.location),
        internshipType: String(record.mode),
        duration: record.duration || "Not specified",
        stipend: record.stipend || "Not specified",
        description: record.description || "No description provided.",
        skills: Array.isArray(record.skills) ? record.skills.filter(function (skill) {
          return typeof skill === "string" && skill.trim();
        }) : [],
        postedDate: postedDate,
        companyInitials: getCompanyInitials(record.company)
      };
    });
  }

  function getCompanyInitials(company) {
    var words = String(company).trim().split(/\s+/);
    var initials = words.slice(0, 2).map(function (word) {
      return word.charAt(0);
    }).join("").toUpperCase();
    return initials || "?";
  }

  function populateFilterOptions(internships) {
    var categories = internships.map(function (item) { return item.domain; });
    var locations = internships.map(function (item) { return item.location; });
    populateSelect(els.domainSelect, "All Domains", categories);
    populateSelect(els.locationSelect, "All Locations", locations);
  }

  function populateSelect(select, allLabel, values) {
    var selectedValue = select.value || "all";
    var uniqueValues = Array.from(new Set(values)).sort(function (a, b) {
      return a.localeCompare(b);
    });
    select.replaceChildren();

    var allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = allLabel;
    select.appendChild(allOption);

    uniqueValues.forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });

    select.value = uniqueValues.indexOf(selectedValue) === -1 ? "all" : selectedValue;
  }

  function getVisibleInternships() {
    return filterSaved(state.internships);
  }

  function filterByDomain(domain) {
    state.domain = domain || "all";
    els.domainSelect.value = state.domain;
    loadInternshipData();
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
    var hasFilters = state.query.trim() !== "" || state.domain !== "all" ||
      state.mode !== "all" || state.location !== "all" || state.savedOnly;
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
    els.modeSelect.value = state.mode;
    els.locationSelect.value = state.location;
    els.searchField.classList.toggle("is-filtered", state.query.trim() !== "");
    els.domainField.classList.toggle("is-filtered", state.domain !== "all");
    els.modeField.classList.toggle("is-filtered", state.mode !== "all");
    els.locationField.classList.toggle("is-filtered", state.location !== "all");
    if (results.length === 0) showEmptyState();
    else renderInternshipCards(visibleResults, animateReveal);
  }

  function renderInternshipCards(list, animateReveal) {
    els.board.className = "card-grid";
    els.board.setAttribute("aria-busy", "false");
    els.board.innerHTML = list.map(function (item, index) {
      var saved = state.savedIds.has(item.id);
      var skillsMarkup = item.skills.length
        ? '<ul class="skill-list">' + item.skills.map(function (skill) {
            return "<li>" + escapeHtml(skill) + "</li>";
          }).join("") + "</ul>"
        : '<ul class="skill-list" aria-hidden="true"></ul>';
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
          skillsMarkup +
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

  function showErrorState(message) {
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
        "<p>" + escapeHtml(message || "Internship listings could not be loaded. Try again.") + "</p>" +
        '<button type="button" class="btn btn-primary" data-action="retry">Retry</button>' +
      "</div>";
  }

  function getRequestErrorMessage(error) {
    if (error && Array.isArray(error.errors) && error.errors.length) {
      var details = error.errors.map(function (entry) {
        if (!entry || !entry.message) return "";
        return entry.field ? entry.field + ": " + entry.message : entry.message;
      }).filter(Boolean);
      if (details.length) return (error.message || "The request was rejected.") + " " + details.join("; ");
    }
    return error && error.message
      ? error.message
      : "Internship listings could not be loaded. Try again.";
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
      chips.push({ key: "domain", label: "Domain: " + state.domain });
    }
    if (state.mode !== "all") {
      chips.push({ key: "mode", label: "Mode: " + state.mode });
    }
    if (state.location !== "all") {
      chips.push({ key: "location", label: "Location: " + state.location });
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
    var active = state.query.trim() !== "" || state.domain !== "all" ||
      state.mode !== "all" || state.location !== "all" || state.savedOnly;
    els.clearFilters.disabled = !active;
  }

  function updateClearSearchVisibility() {
    els.heroClear.hidden = els.heroSearch.value.length === 0;
    els.listingClear.hidden = els.listingSearch.value.length === 0;
  }

  function setQuery(value, immediate) {
    state.query = String(value || "").slice(0, 100);
    if (els.heroSearch.value !== state.query) els.heroSearch.value = state.query;
    if (els.listingSearch.value !== state.query) els.listingSearch.value = state.query;
    updateClearSearchVisibility();
    if (state.status !== "ready") return;
    renderActiveFilters();
    updateClearFiltersButton();
    window.clearTimeout(searchTimer);
    if (immediate) {
      loadInternshipData();
    } else {
      searchTimer = window.setTimeout(loadInternshipData, 300);
    }
  }

  function clearAllFilters() {
    state.domain = "all";
    state.mode = "all";
    state.location = "all";
    state.savedOnly = false;
    state.showAll = false;
    els.domainSelect.value = "all";
    els.modeSelect.value = "all";
    els.locationSelect.value = "all";
    setQuery("", true);
  }

  function removeFilter(key) {
    if (key === "query") {
      setQuery("", true);
      return;
    }
    if (key === "domain") {
      state.domain = "all";
      els.domainSelect.value = "all";
    }
    if (key === "mode") {
      state.mode = "all";
      els.modeSelect.value = "all";
    }
    if (key === "location") {
      state.location = "all";
      els.locationSelect.value = "all";
    }
    if (key === "saved") state.savedOnly = false;
    loadInternshipData();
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
    els.detailSkillsTitle.hidden = item.skills.length === 0;
    els.detailSkills.hidden = item.skills.length === 0;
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
    setAuthMode("login");
    clearAuthError();
    els.signInModal.hidden = false;
    document.body.classList.add("scroll-lock");
    els.signInEmail.focus();
  }

  function closeSignIn() {
    if (els.signInModal.hidden) return;
    els.signInModal.hidden = true;
    releaseScrollLock();
    state.pendingApplicationId = null;
    var trigger = state.signInTrigger;
    state.signInTrigger = null;
    restoreFocus(trigger);
  }

  function openApplicationForm(internshipId, trigger) {
    var item = state.internships.find(function (entry) { return entry.id === internshipId; });
    if (!item || !state.authUser || state.authUser.role !== "student") return;
    state.applyingInternshipId = item.id;
    state.applicationTrigger = trigger || document.activeElement;
    els.applicationForm.reset();
    els.applicationInternshipName.textContent = item.title + " at " + item.company;
    els.applicationFields.hidden = false;
    els.applicationError.hidden = true;
    els.applicationError.textContent = "";
    els.applicationSuccess.hidden = true;
    els.applicationSuccess.textContent = "";
    els.applicationSubmit.hidden = false;
    els.applicationSubmit.disabled = false;
    els.applicationSubmit.textContent = "Submit application";
    els.applicationCancel.textContent = "Cancel";
    els.applicationModal.hidden = false;
    document.body.classList.add("scroll-lock");
    els.applicationCoverLetter.focus();
  }

  function closeApplicationForm() {
    if (els.applicationModal.hidden) return;
    els.applicationModal.hidden = true;
    state.applyingInternshipId = null;
    state.applicationBusy = false;
    releaseScrollLock();
    var trigger = state.applicationTrigger;
    state.applicationTrigger = null;
    restoreFocus(trigger);
  }

  function setAuthMode(mode) {
    state.authMode = mode === "register" ? "register" : "login";
    var registering = state.authMode === "register";
    els.signInTitle.textContent = registering ? "Create your account" : "Sign in";
    els.signInSubmit.textContent = registering ? "Create account" : "Sign in";
    els.signInPassword.autocomplete = registering ? "new-password" : "current-password";
    els.signInPassword.setAttribute("aria-label", registering ? "Create password" : "Password");
    els.signInRoleField.hidden = !registering;
    els.signInRole.required = registering;
    els.signInConfirmField.hidden = !registering;
    els.signInConfirmPassword.required = registering;
    Array.prototype.forEach.call(els.authModeButtons, function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.authMode === state.authMode));
    });
    clearAuthError();
  }

  function clearAuthError() {
    els.signInError.hidden = true;
    els.signInError.textContent = "";
  }

  function setAuthBusy(busy) {
    state.authBusy = busy;
    els.signInSubmit.disabled = busy;
    els.signInSubmit.textContent = busy
      ? "Please wait..."
      : state.authMode === "register" ? "Create account" : "Sign in";
  }

  function setAuthError(error) {
    var message = error && error.message ? error.message : "The account request could not be completed.";
    if (error && Array.isArray(error.errors) && error.errors.length > 0) {
      message += ": " + error.errors[0].message;
    }
    els.signInError.textContent = message;
    els.signInError.hidden = false;
  }

  async function submitSignIn(event) {
    event.preventDefault();
    if (state.authBusy) return;
    if (!els.signInForm.checkValidity()) {
      els.signInForm.reportValidity();
      return;
    }

    if (state.authMode === "register" &&
        els.signInPassword.value !== els.signInConfirmPassword.value) {
      els.signInConfirmPassword.setCustomValidity("Passwords do not match.");
      els.signInConfirmPassword.reportValidity();
      els.signInConfirmPassword.setCustomValidity("");
      return;
    }

    clearAuthError();
    setAuthBusy(true);
    try {
      var result = state.authMode === "register"
        ? await window.InternFlowApi.register(
          els.signInRole.value,
          els.signInEmail.value.trim(),
          els.signInPassword.value
        )
        : await window.InternFlowApi.login(
          els.signInEmail.value.trim(),
          els.signInPassword.value
        );
      var pendingApplicationId = state.pendingApplicationId;
      state.pendingApplicationId = null;
      state.authUser = result.user;
      renderAuthState();
      els.signInForm.reset();
      closeSignIn();
      showToast(state.authMode === "register" ? "Your account has been created." : "You are signed in.");
      if (pendingApplicationId) {
        if (state.authUser.role === "student") {
          openApplicationForm(pendingApplicationId, els.applyBtn);
        } else {
          showToast("Only student accounts can submit applications.");
        }
      }
    } catch (error) {
      setAuthError(error);
    } finally {
      setAuthBusy(false);
    }
  }

  async function loadAuthState() {
    try {
      var result = await window.InternFlowApi.getCurrentUser();
      state.authUser = result.user;
      renderAuthState();
    } catch (error) {
      if (error.status !== 401) {
        showToast("Could not check your sign-in status. Please try again.");
      }
    }
  }

  function renderAuthState() {
    if (state.authUser) {
      els.signInBtn.textContent = "Sign Out";
      els.signInBtn.dataset.action = "logout";
      els.signInBtn.setAttribute("aria-label", "Sign out " + state.authUser.email);
      els.signInBtn.title = "Signed in as " + state.authUser.email + " (" + state.authUser.role + ")";
      var canViewApplications = ["student", "recruiter", "admin"].includes(state.authUser.role);
      var isAdmin = state.authUser.role === "admin";
      var showApplicationDashboard = canViewApplications && !isAdmin;
      els.applicationDashboardNav.hidden = !showApplicationDashboard;
      els.applicationDashboard.hidden = !showApplicationDashboard;
      els.adminDashboardNav.hidden = !isAdmin;
      els.adminDashboard.hidden = !isAdmin;
      if (showApplicationDashboard) {
        var studentView = state.authUser.role === "student";
        els.applicationDashboardLink.textContent = studentView ? "My Applications" : "Applicants";
        els.applicationDashboardTitle.textContent = studentView ? "My Applications" : "Applicant management";
        els.applicationDashboardDescription.textContent = studentView
          ? "Track your submitted applications and their status."
          : "Review applications for internships owned by your account.";
        loadApplications();
      }
      if (isAdmin) loadAdminDashboard();
    } else {
      els.signInBtn.textContent = "Sign In";
      els.signInBtn.dataset.action = "open-signin";
      els.signInBtn.setAttribute("aria-label", "Sign in");
      els.signInBtn.removeAttribute("title");
      els.applicationDashboardNav.hidden = true;
      els.applicationDashboard.hidden = true;
      els.adminDashboardNav.hidden = true;
      els.adminDashboard.hidden = true;
      els.applicationList.replaceChildren();
      els.applicationDashboardStatus.textContent = "";
      els.adminStatistics.replaceChildren();
      els.adminStatusStatistics.replaceChildren();
      els.adminActivityList.replaceChildren();
      els.adminUsersList.replaceChildren();
      els.adminInternshipsList.replaceChildren();
      els.adminApplicationsList.replaceChildren();
    }
  }

  async function loadApplications() {
    if (!state.authUser) return;
    els.applicationList.setAttribute("aria-busy", "true");
    els.applicationDashboardStatus.textContent = "Loading applications.";
    try {
      var result = state.authUser.role === "student"
        ? await window.InternFlowApi.getMyApplications()
        : await window.InternFlowApi.getRecruiterApplications();
      state.dashboardApplications = result.applications;
      renderApplications();
    } catch (error) {
      state.dashboardApplications = [];
      els.applicationList.replaceChildren();
      els.applicationDashboardStatus.textContent =
        (error.message || "Applications could not be loaded.") + " Use Refresh to try again.";
    } finally {
      els.applicationList.setAttribute("aria-busy", "false");
    }
  }

  function renderApplications() {
    var records = state.dashboardApplications;
    var isStudent = state.authUser && state.authUser.role === "student";
    els.applicationList.replaceChildren();
    if (records.length === 0) {
      els.applicationDashboardStatus.textContent = isStudent
        ? "You have not submitted any applications yet."
        : "There are no applications for your internships yet.";
      return;
    }
    els.applicationDashboardStatus.textContent = isStudent
      ? records.length + (records.length === 1 ? " application submitted." : " applications submitted.")
      : records.length + (records.length === 1 ? " applicant." : " applicants.");
    records.forEach(function (application) {
      els.applicationList.appendChild(isStudent
        ? createStudentApplicationCard(application)
        : createRecruiterApplicationCard(application));
    });
  }

  function isAdminSession() {
    return state.authUser && state.authUser.role === "admin";
  }

  function loadAdminDashboard() {
    if (!isAdminSession()) return;
    loadAdminOverview();
    loadAdminUsers();
    loadAdminInternships();
    loadAdminApplications();
  }

  async function loadAdminOverview() {
    if (!isAdminSession()) return;
    els.adminStatistics.setAttribute("aria-busy", "true");
    els.adminOverviewStatus.textContent = "Loading platform statistics.";
    els.adminActivityStatus.textContent = "Loading recent activity.";
    document.querySelector('[data-action="retry-admin-overview"]').hidden = true;
    try {
      var result = await window.InternFlowApi.getAdminDashboard();
      renderAdminOverview(result);
      els.adminOverviewStatus.textContent = "";
    } catch (error) {
      els.adminStatistics.replaceChildren();
      els.adminStatusStatistics.replaceChildren();
      els.adminActivityList.replaceChildren();
      els.adminOverviewStatus.textContent =
        (error.message || "Platform statistics could not be loaded.") + " Retry to try again.";
      els.adminActivityStatus.textContent = "";
      document.querySelector('[data-action="retry-admin-overview"]').hidden = false;
    } finally {
      els.adminStatistics.setAttribute("aria-busy", "false");
    }
  }

  function renderAdminOverview(data) {
    var statistics = data.statistics;
    var overviewItems = [
      ["Students", statistics.total_students],
      ["Recruiters", statistics.total_recruiters],
      ["Internships", statistics.total_internships],
      ["Applications", statistics.total_applications],
      ["Pending applications", statistics.pending_applications]
    ];
    els.adminStatistics.replaceChildren();
    overviewItems.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "admin-stat-card";
      var label = document.createElement("p");
      label.textContent = item[0];
      var value = document.createElement("strong");
      value.textContent = String(item[1]);
      card.append(label, value);
      els.adminStatistics.appendChild(card);
    });

    var statusNames = [
      ["submitted", "Pending"],
      ["shortlisted", "Shortlisted"],
      ["accepted", "Accepted"],
      ["rejected", "Rejected"]
    ];
    els.adminStatusStatistics.replaceChildren();
    statusNames.forEach(function (entry) {
      var row = document.createElement("div");
      row.className = "admin-status-stat";
      var label = document.createElement("span");
      label.textContent = entry[1];
      var value = document.createElement("strong");
      value.textContent = String(statistics.applications_by_status[entry[0]]);
      row.append(label, value);
      els.adminStatusStatistics.appendChild(row);
    });

    els.adminActivityList.replaceChildren();
    if (data.recent_activity.length === 0) {
      els.adminActivityStatus.textContent = "No recent activity is available yet.";
      return;
    }
    els.adminActivityStatus.textContent = "";
    data.recent_activity.forEach(function (activity) {
      var item = document.createElement("li");
      var summary = document.createElement("p");
      summary.textContent = activity.summary;
      var details = document.createElement("span");
      details.textContent = activity.activity_type + " · " + formatAdminDate(activity.occurred_at);
      item.append(summary, details);
      els.adminActivityList.appendChild(item);
    });
  }

  async function loadAdminUsers() {
    if (!isAdminSession()) return;
    var filters = state.admin.users;
    setAdminListLoading("users", "Loading users.");
    try {
      var result = await window.InternFlowApi.getAdminUsers({
        page: filters.page,
        limit: 10,
        search: filters.search,
        role: filters.role
      });
      renderAdminUsers(result.users, result.pagination);
    } catch (error) {
      setAdminListError("users", error);
    }
  }

  async function loadAdminInternships() {
    if (!isAdminSession()) return;
    var filters = state.admin.internships;
    setAdminListLoading("internships", "Loading internship listings.");
    try {
      var result = await window.InternFlowApi.getAdminInternships({
        page: filters.page,
        limit: 10,
        search: filters.search,
        status: filters.status
      });
      renderAdminInternships(result.internships, result.pagination);
    } catch (error) {
      setAdminListError("internships", error);
    }
  }

  async function loadAdminApplications() {
    if (!isAdminSession()) return;
    var filters = state.admin.applications;
    setAdminListLoading("applications", "Loading applications.");
    try {
      var result = await window.InternFlowApi.getAdminApplications({
        page: filters.page,
        limit: 10,
        search: filters.search,
        status: filters.status,
        internship_id: filters.internship_id
      });
      renderAdminApplications(result.applications, result.pagination);
    } catch (error) {
      setAdminListError("applications", error);
    }
  }

  function getAdminListElements(name) {
    return {
      list: els["admin" + capitalize(name) + "List"],
      status: els["admin" + capitalize(name) + "Status"],
      retry: document.querySelector('[data-action="retry-admin-' + name + '"]'),
      pageInfo: document.getElementById("admin-" + name + "-page-info"),
      previous: document.querySelector('[data-action="admin-' + name + '-previous"]'),
      next: document.querySelector('[data-action="admin-' + name + '-next"]')
    };
  }

  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  function setAdminListLoading(name, message) {
    var elements = getAdminListElements(name);
    elements.list.setAttribute("aria-busy", "true");
    elements.list.replaceChildren();
    elements.status.textContent = message;
    elements.retry.hidden = true;
  }

  function setAdminListError(name, error) {
    var elements = getAdminListElements(name);
    elements.list.setAttribute("aria-busy", "false");
    elements.list.replaceChildren();
    elements.status.textContent = (error.message || "Records could not be loaded.") + " Use Retry to try again.";
    elements.retry.hidden = false;
  }

  function renderAdminList(name, records, pagination, renderRecord, emptyMessage, noun) {
    var elements = getAdminListElements(name);
    var pageState = state.admin[name];
    elements.list.setAttribute("aria-busy", "false");
    elements.list.replaceChildren();
    elements.retry.hidden = true;
    pageState.totalPages = pagination.total_pages;
    if (records.length === 0) {
      elements.status.textContent = emptyMessage;
    } else {
      elements.status.textContent = pagination.total_records + " " + noun + " found.";
      records.forEach(function (record) {
        elements.list.appendChild(renderRecord(record));
      });
    }
    var visibleTotalPages = Math.max(1, pagination.total_pages);
    elements.pageInfo.textContent = "Page " + pageState.page + " of " + visibleTotalPages;
    elements.previous.disabled = pageState.page <= 1;
    elements.next.disabled = pageState.page >= pagination.total_pages;
  }

  function renderAdminUsers(records, pagination) {
    renderAdminList("users", records, pagination, function (user) {
      var card = createAdminRecordCard(user.email, user.is_active ? "Active" : "Inactive", user.is_active);
      appendAdminRecordText(card, "Role: " + user.role);
      appendAdminRecordText(card, "Registered " + formatAdminDate(user.created_at));
      appendAdminToggle(card, "admin-user-status", user.id, user.is_active, user.email);
      return card;
    }, "No student or recruiter accounts match these filters.", "accounts");
  }

  function renderAdminInternships(records, pagination) {
    renderAdminList("internships", records, pagination, function (internship) {
      var card = createAdminRecordCard(
        internship.title + " · " + internship.company,
        internship.is_active ? "Active" : "Inactive",
        internship.is_active
      );
      appendAdminRecordText(card, "Recruiter: " + (internship.recruiter_email || "Unassigned"));
      appendAdminRecordText(card, internship.location + " · " + internship.mode + " · " + internship.category);
      appendAdminRecordText(card, "Posted " + formatAdminDate(internship.created_at));
      appendAdminToggle(card, "admin-internship-status", internship.id, internship.is_active, internship.title);
      return card;
    }, "No internships match these filters.", "internships");
  }

  function renderAdminApplications(records, pagination) {
    renderAdminList("applications", records, pagination, function (application) {
      var card = createAdminRecordCard(
        application.internship_title + " · " + application.internship_company,
        application.status,
        application.status === "submitted"
      );
      appendAdminRecordText(card, "Student: " + application.student_email);
      appendAdminRecordText(card, "Recruiter: " + (application.recruiter_email || "Unassigned"));
      appendAdminRecordText(card, "Application #" + application.id + " · Received " + formatAdminDate(application.created_at));
      return card;
    }, "No applications match these filters.", "applications");
  }

  function createAdminRecordCard(title, status, active) {
    var card = document.createElement("article");
    card.className = "admin-record-card";
    var header = document.createElement("div");
    header.className = "admin-record-header";
    var heading = document.createElement("h4");
    heading.textContent = title;
    var badge = document.createElement("span");
    badge.className = "admin-state-pill";
    badge.dataset.active = String(Boolean(active));
    badge.textContent = status;
    header.append(heading, badge);
    card.appendChild(header);
    return card;
  }

  function appendAdminRecordText(card, text) {
    var paragraph = document.createElement("p");
    paragraph.textContent = text;
    card.appendChild(paragraph);
  }

  function appendAdminToggle(card, action, id, isActive, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-ghost admin-record-action";
    button.dataset.action = action;
    button.dataset.id = String(id);
    button.dataset.nextActive = String(!isActive);
    button.textContent = isActive ? "Deactivate" : "Activate";
    button.setAttribute("aria-label", button.textContent + " " + label);
    card.appendChild(button);
  }

  async function updateAdminStatus(button) {
    if (!isAdminSession() || button.disabled) return;
    var isActive = button.dataset.nextActive === "true";
    button.disabled = true;
    try {
      if (button.dataset.action === "admin-user-status") {
        await window.InternFlowApi.updateAdminUserStatus(button.dataset.id, isActive);
        showToast("User status updated.");
        await loadAdminUsers();
      } else {
        await window.InternFlowApi.updateAdminInternshipStatus(button.dataset.id, isActive);
        showToast("Internship status updated.");
        await Promise.all([loadAdminInternships(), loadAdminOverview()]);
      }
    } catch (error) {
      button.disabled = false;
      showToast(error.message || "The status could not be updated.");
    }
  }

  function changeAdminPage(name, direction) {
    if (!isAdminSession()) return;
    var pageState = state.admin[name];
    var nextPage = pageState.page + direction;
    if (nextPage < 1 || nextPage > pageState.totalPages) return;
    pageState.page = nextPage;
    if (name === "users") loadAdminUsers();
    else if (name === "internships") loadAdminInternships();
    else loadAdminApplications();
  }

  function createApplicationCard(title, status) {
    var card = document.createElement("article");
    card.className = "application-card";
    var header = document.createElement("div");
    header.className = "application-card-header";
    var heading = document.createElement("h3");
    heading.textContent = title;
    var badge = document.createElement("span");
    badge.className = "application-status-pill";
    badge.dataset.status = status;
    badge.textContent = status;
    header.append(heading, badge);
    card.appendChild(header);
    return card;
  }

  function appendApplicationText(card, text, className) {
    var paragraph = document.createElement("p");
    if (className) paragraph.className = className;
    paragraph.textContent = text;
    card.appendChild(paragraph);
    return paragraph;
  }

  function appendResumeLink(card, url) {
    var link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View resume (opens in a new tab)";
    card.appendChild(link);
  }

  function formatApplicationDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Date unavailable";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
  }

  function createStudentApplicationCard(application) {
    var card = createApplicationCard(
      application.internship_title + " at " + application.internship_company,
      application.status
    );
    appendApplicationText(card, "Applied " + formatApplicationDate(application.created_at));
    appendApplicationText(card, application.internship_location + " · " + application.internship_mode);
    appendApplicationText(card, application.cover_letter, "application-cover-letter");
    appendResumeLink(card, application.resume_url);
    return card;
  }

  function createRecruiterApplicationCard(application) {
    var card = createApplicationCard(
      application.internship_title + " at " + application.internship_company,
      application.status
    );
    appendApplicationText(card, "Applicant: " + application.applicant_email);
    appendApplicationText(card, "Received " + formatApplicationDate(application.created_at));
    appendApplicationText(card, application.cover_letter, "application-cover-letter");
    appendResumeLink(card, application.resume_url);

    var form = document.createElement("form");
    form.className = "application-status-form";
    form.dataset.applicationId = String(application.id);
    var field = document.createElement("div");
    field.className = "field";
    var selectId = "application-status-" + application.id;
    var label = document.createElement("label");
    label.htmlFor = selectId;
    label.textContent = "Update status";
    var select = document.createElement("select");
    select.id = selectId;
    select.required = true;
    select.setAttribute("aria-label", "New status for " + application.applicant_email);
    var prompt = document.createElement("option");
    prompt.value = "";
    prompt.textContent = "Choose a status";
    prompt.selected = true;
    select.appendChild(prompt);
    ["shortlisted", "accepted", "rejected"].forEach(function (status) {
      var option = document.createElement("option");
      option.value = status;
      option.textContent = status.charAt(0).toUpperCase() + status.slice(1);
      select.appendChild(option);
    });
    field.append(label, select);
    var button = document.createElement("button");
    button.type = "submit";
    button.className = "btn btn-primary";
    button.textContent = "Update";
    var error = document.createElement("p");
    error.className = "auth-message";
    error.setAttribute("role", "alert");
    error.hidden = true;
    form.append(field, button, error);
    card.appendChild(form);
    return card;
  }

  async function updateApplicationStatus(form) {
    var select = form.querySelector("select");
    var button = form.querySelector('button[type="submit"]');
    var errorMessage = form.querySelector('[role="alert"]');
    if (!select.value || button.disabled) {
      if (!select.value) select.reportValidity();
      return;
    }
    button.disabled = true;
    errorMessage.hidden = true;
    try {
      await window.InternFlowApi.updateApplicationStatus(form.dataset.applicationId, select.value);
      showToast("Application status updated.");
      await loadApplications();
    } catch (error) {
      errorMessage.textContent = error.message || "Status could not be updated.";
      errorMessage.hidden = false;
      button.disabled = false;
    }
  }

  async function signOut() {
    try {
      await window.InternFlowApi.logout();
      state.authUser = null;
      renderAuthState();
      showToast("You are signed out.");
    } catch (error) {
      showToast(error.message || "Could not sign out. Please try again.");
    }
  }

  function applyToInternship() {
    var item = state.internships.find(function (entry) { return entry.id === state.activeId; });
    if (!item) return;
    if (!state.authUser) {
      state.pendingApplicationId = item.id;
      showToast("Sign in with a student account to apply.");
      openSignIn(els.applyBtn);
      return;
    }
    if (state.authUser.role !== "student") {
      showToast("Only student accounts can submit applications.");
      return;
    }
    openApplicationForm(item.id, els.applyBtn);
  }

  function setApplicationError(error) {
    var message = error && error.message ? error.message : "The application could not be submitted.";
    if (error && Array.isArray(error.errors) && error.errors.length > 0) {
      message += ": " + error.errors[0].message;
    }
    els.applicationError.textContent = message;
    els.applicationError.hidden = false;
  }

  async function submitApplication(event) {
    event.preventDefault();
    if (state.applicationBusy) return;
    if (!els.applicationForm.checkValidity()) {
      els.applicationForm.reportValidity();
      return;
    }

    try {
      if (new URL(els.applicationResumeUrl.value).protocol !== "https:") {
        throw new Error("Resume URL must use HTTPS.");
      }
    } catch (error) {
      setApplicationError(error);
      return;
    }

    state.applicationBusy = true;
    els.applicationError.hidden = true;
    els.applicationSubmit.disabled = true;
    els.applicationSubmit.textContent = "Submitting...";
    try {
      await window.InternFlowApi.createApplication(
        state.applyingInternshipId,
        els.applicationCoverLetter.value,
        els.applicationResumeUrl.value.trim()
      );
      var item = state.internships.find(function (entry) { return entry.id === state.applyingInternshipId; });
      els.applicationFields.hidden = true;
      els.applicationSubmit.hidden = true;
      els.applicationCancel.textContent = "Done";
      els.applicationSuccess.textContent = "Your application for " +
        (item ? item.title + " at " + item.company : "this internship") + " was submitted.";
      els.applicationSuccess.hidden = false;
      els.applicationSuccess.focus();
      showToast("Application submitted.");
      await loadApplications();
    } catch (error) {
      setApplicationError(error);
      els.applicationSubmit.disabled = false;
      els.applicationSubmit.textContent = "Submit application";
    } finally {
      state.applicationBusy = false;
    }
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
      setQuery("", true);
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
    if (action === "close-application") {
      closeApplicationForm();
      return;
    }
    if (action === "refresh-applications") {
      loadApplications();
      return;
    }
    if (action === "refresh-admin-dashboard") {
      loadAdminDashboard();
      return;
    }
    if (action === "retry-admin-overview") {
      loadAdminOverview();
      return;
    }
    if (action.indexOf("retry-admin-") === 0) {
      var retryList = action.slice("retry-admin-".length);
      if (retryList === "users") loadAdminUsers();
      else if (retryList === "internships") loadAdminInternships();
      else if (retryList === "applications") loadAdminApplications();
      return;
    }
    if (action === "admin-user-status" || action === "admin-internship-status") {
      updateAdminStatus(actionEl);
      return;
    }
    var pageAction = /^admin-(users|internships|applications)-(previous|next)$/.exec(action);
    if (pageAction) {
      changeAdminPage(pageAction[1], pageAction[2] === "next" ? 1 : -1);
      return;
    }
    if (action === "open-signin") {
      openSignIn(actionEl);
      return;
    }
    if (action === "logout") {
      signOut();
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
      if (!els.applicationModal.hidden) {
        event.preventDefault();
        closeApplicationForm();
        return;
      }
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

    if (!els.applicationModal.hidden) {
      trapTab(event, els.applicationDialog);
      return;
    }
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
    if (els.detailsModal.hidden && els.signInModal.hidden && els.applicationModal.hidden) {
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
      if (!section || section.hidden || (link.closest("li") && link.closest("li").hidden)) return;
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

  function formatAdminDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return "date unavailable";
    return new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short"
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
