/**
 * Job Notification Tracker — Dashboard, Saved, filters, modal, preferences, match score
 */

window.JobApp = (function () {
  var STORAGE_KEY = "job-tracker-saved";
  var Prefs = window.JobTrackerPreferences;

  function getJobs() {
    return window.JOB_LIST || [];
  }

  function getPreferences() {
    return Prefs && Prefs.getPreferences ? Prefs.getPreferences() : null;
  }

  /**
   * Match score (deterministic). Cap 100.
   * +25 roleKeyword in job.title (case-insensitive)
   * +15 roleKeyword in job.description
   * +15 job.location in preferredLocations
   * +10 job.mode in preferredMode
   * +10 job.experience matches experienceLevel
   * +15 overlap job.skills and user skills (any match)
   * +5 postedDaysAgo <= 2
   * +5 source is LinkedIn
   */
  function computeMatchScore(job, prefs) {
    var score = 0;
    var titleLower = (job.title || "").toLowerCase();
    var descLower = (job.description || "").toLowerCase();
    var jobLocation = (job.location || "").trim();
    var jobMode = (job.mode || "").trim();
    var jobExp = (job.experience || "").trim();
    var jobSkills = job.skills || [];
    var jobSource = (job.source || "").trim();

    if (prefs) {
      var roleKeywords = Prefs.parseCommaSeparated(prefs.roleKeywords || "");
      for (var r = 0; r < roleKeywords.length; r++) {
        var kw = roleKeywords[r].toLowerCase();
        if (kw && titleLower.indexOf(kw) !== -1) { score += 25; break; }
      }
      for (var d = 0; d < roleKeywords.length; d++) {
        var kwd = roleKeywords[d].toLowerCase();
        if (kwd && descLower.indexOf(kwd) !== -1) { score += 15; break; }
      }
      var prefLocs = prefs.preferredLocations || [];
      if (prefLocs.length && prefLocs.indexOf(jobLocation) !== -1) score += 15;
      var prefModes = prefs.preferredMode || [];
      if (prefModes.length && prefModes.indexOf(jobMode) !== -1) score += 10;
      if (prefs.experienceLevel && jobExp === prefs.experienceLevel) score += 10;
      var userSkills = Prefs.parseCommaSeparated(prefs.skills || "");
      var skillOverlap = false;
      for (var us = 0; us < userSkills.length && !skillOverlap; us++) {
        var sk = (userSkills[us] || "").toLowerCase();
        for (var js = 0; js < jobSkills.length; js++) {
          var jsk = (jobSkills[js] || "").toLowerCase();
          if (sk && sk === jsk) {
            skillOverlap = true;
            break;
          }
        }
      }
      if (skillOverlap) score += 15;
    }
    if (job.postedDaysAgo <= 2) score += 5;
    if (jobSource === "LinkedIn") score += 5;
    return Math.min(100, score);
  }

  function getScoreBadgeClass(score) {
    if (score >= 80) return "kn-score-badge--high";
    if (score >= 60) return "kn-score-badge--medium";
    if (score >= 40) return "kn-score-badge--neutral";
    return "kn-score-badge--low";
  }

  function extractSalaryNumber(job) {
    var s = (job.salaryRange || "").replace(/,/g, "");
    var match = s.match(/(\d+)/);
    if (match) return parseInt(match[1], 10);
    return 0;
  }

  function getSavedIds() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveJob(id) {
    var ids = getSavedIds();
    if (ids.indexOf(id) === -1) ids.push(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function removeSaved(id) {
    var ids = getSavedIds().filter(function (x) { return x !== id; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function isSaved(id) {
    return getSavedIds().indexOf(id) !== -1;
  }

  function postedText(days) {
    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    return days + " days ago";
  }

  /* ——— Status Tracking ——— */

  function getStatus(id) {
    try {
      var key = "jobTrackerStatus_" + id;
      return localStorage.getItem(key) || "Not Applied";
    } catch (e) {
      return "Not Applied";
    }
  }

  function setStatus(id, status) {
    try {
      localStorage.setItem("jobTrackerStatus_" + id, status);
      logStatusChange(id, status);
      showToast("Status updated: " + status);
    } catch (e) {
      console.error("Failed to save status", e);
    }
  }

  function logStatusChange(id, status) {
    try {
      var log = getStatusLog();
      var entry = {
        id: id,
        status: status,
        timestamp: new Date().toISOString()
      };
      log.unshift(entry);
      // Keep last 50 entries
      if (log.length > 50) log = log.slice(0, 50);
      localStorage.setItem("jobTrackerStatusLog", JSON.stringify(log));
    } catch (e) {
      console.error("Failed to log status", e);
    }
  }

  function getStatusLog() {
    try {
      var raw = localStorage.getItem("jobTrackerStatusLog");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function showToast(msg) {
    var toast = document.createElement("div");
    toast.className = "kn-toast";
    toast.textContent = msg;
    // Basic toast styles inline for now, ideally in CSS
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.background = "#333";
    toast.style.color = "#fff";
    toast.style.padding = "12px 24px";
    toast.style.borderRadius = "4px";
    toast.style.zIndex = "1000";
    toast.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.3s ease";

    document.body.appendChild(toast);

    // Trigger reflow
    void toast.offsetWidth;

    toast.style.opacity = "1";

    setTimeout(function () {
      toast.style.opacity = "0";
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3000);
  }

  function filterJobs(jobs, filters) {
    var keyword = (filters.keyword || "").trim().toLowerCase();
    var location = (filters.location || "").toLowerCase();
    var mode = (filters.mode || "").toLowerCase();
    var experience = (filters.experience || "").toLowerCase();
    var source = (filters.source || "").toLowerCase();
    var status = (filters.status || "").toLowerCase();

    return jobs.filter(function (job) {
      if (keyword) {
        var match = (job.title + " " + job.company).toLowerCase().indexOf(keyword) !== -1;
        if (!match) return false;
      }
      if (location && job.location.toLowerCase() !== location) return false;
      if (mode && job.mode.toLowerCase() !== mode) return false;
      if (experience && job.experience.toLowerCase() !== experience) return false;
      if (source && job.source.toLowerCase() !== source) return false;

      if (status) {
        var jobStatus = getStatus(job.id).toLowerCase();
        if (jobStatus !== status) return false;
      }

      return true;
    });
  }

  function sortJobs(jobs, sortKey, scoreMap) {
    var list = jobs.slice();
    if (sortKey === "latest") {
      list.sort(function (a, b) { return (a.postedDaysAgo || 0) - (b.postedDaysAgo || 0); });
    } else if (sortKey === "oldest") {
      list.sort(function (a, b) { return (b.postedDaysAgo || 0) - (a.postedDaysAgo || 0); });
    } else if (sortKey === "matchScore" && scoreMap) {
      list.sort(function (a, b) {
        var sa = scoreMap[a.id] != null ? scoreMap[a.id] : 0;
        var sb = scoreMap[b.id] != null ? scoreMap[b.id] : 0;
        return sb - sa;
      });
    } else if (sortKey === "salary") {
      list.sort(function (a, b) {
        var na = extractSalaryNumber(a);
        var nb = extractSalaryNumber(b);
        return nb - na;
      });
    }
    return list;
  }

  function getUniqueValues(jobs, key) {
    var seen = {};
    jobs.forEach(function (j) {
      var v = j[key];
      if (v && !seen[v]) seen[v] = true;
    });
    return Object.keys(seen).sort();
  }

  function openModal(job) {
    var overlay = document.getElementById("job-modal");
    if (!overlay) return;
    var title = overlay.querySelector(".kn-modal__title");
    var company = overlay.querySelector(".kn-modal__company");
    var body = overlay.querySelector(".kn-modal__body");
    if (title) title.textContent = job.title;
    if (company) company.textContent = job.company;
    if (body) {
      body.innerHTML =
        '<p class="kn-modal__section-title">Description</p>' +
        '<p class="kn-modal__description">' + escapeHtml(job.description) + '</p>' +
        '<p class="kn-modal__section-title">Skills</p>' +
        '<ul class="kn-modal__skills">' +
        (job.skills || []).map(function (s) {
          return '<li>' + escapeHtml(s) + '</li>';
        }).join("") +
        "</ul>";
    }
    overlay.setAttribute("data-job-id", job.id);
    overlay.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    var overlay = document.getElementById("job-modal");
    if (overlay) {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }
  }

  function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function cardHtml(job, options) {
    options = options || {};
    var saved = options.saved !== false && isSaved(job.id);
    var showRemove = options.showRemove === true;
    var matchScore = options.matchScore != null ? options.matchScore : null;
    var saveLabel = saved ? "Saved" : "Save";
    var saveClass = saved ? "kn-btn kn-btn--secondary kn-btn-saved" : "kn-btn kn-btn--secondary kn-btn-save";
    var removeBtn = showRemove
      ? '<button type="button" class="kn-btn kn-btn--secondary kn-job-card__unsave" data-job-id="' + escapeHtml(job.id) + '">Remove</button>'
      : "";
    var scoreBadge = matchScore != null
      ? '<span class="kn-score-badge ' + getScoreBadgeClass(matchScore) + '" aria-label="Match score ' + matchScore + '%">' + matchScore + '%</span>'
      : "";

    var currentStatus = getStatus(job.id);
    var statuses = ["Not Applied", "Applied", "Rejected", "Selected"];
    var statusBtns = statuses.map(function (s) {
      if (s === "Not Applied") return ""; // Don't show button for default
      var isActive = currentStatus === s;
      var cls = "kn-status-btn kn-status-btn--" + s.toLowerCase().replace(" ", "-") + (isActive ? " kn-status-btn--active" : "");
      return '<button type="button" class="' + cls + '" data-job-id="' + escapeHtml(job.id) + '" data-status="' + s + '">' + s + '</button>';
    }).join("");

    return (
      '<li class="kn-job-card" data-job-id="' + escapeHtml(job.id) + '">' +
      (scoreBadge ? '<div class="kn-job-card__score">' + scoreBadge + '</div>' : "") +
      '<h3 class="kn-job-card__title">' + escapeHtml(job.title) + '</h3>' +
      '<p class="kn-job-card__company">' + escapeHtml(job.company) + '</p>' +
      '<p class="kn-job-card__meta">' + escapeHtml(job.location) + " · " + escapeHtml(job.mode) + " · " + escapeHtml(job.experience) + '</p>' +
      '<p class="kn-job-card__salary">' + escapeHtml(job.salaryRange) + '</p>' +
      '<div class="kn-status-actions">' +
      '<span style="font-size:12px; color:#777; align-self:center; margin-right:4px;">Status:</span>' +
      statusBtns +
      '</div>' +
      '<div class="kn-job-card__footer">' +
      '<span class="kn-job-card__source">' + escapeHtml(job.source) + '</span>' +
      '<span class="kn-job-card__posted">' + postedText(job.postedDaysAgo) + '</span>' +
      '<div class="kn-job-card__actions">' +
      '<button type="button" class="kn-btn kn-btn--secondary kn-job-card__view" data-job-id="' + escapeHtml(job.id) + '">View</button>' +
      '<button type="button" class="' + saveClass + '" data-job-id="' + escapeHtml(job.id) + '">' + saveLabel + '</button>' +
      '<a href="' + escapeHtml(job.applyUrl) + '" target="_blank" rel="noopener" class="kn-btn kn-btn--primary">Apply</a>' +
      removeBtn +
      '</div>' +
      '</div>' +
      '</li>'
    );
  }

  function renderCards(container, jobs, options) {
    if (!container) return;
    var scoreMap = options.scoreMap || null;
    container.innerHTML = jobs.map(function (job) {
      var opts = Object.assign({}, options);
      if (scoreMap && job.id != null && scoreMap[job.id] != null) opts.matchScore = scoreMap[job.id];
      return cardHtml(job, opts);
    }).join("");
  }

  function bindCardEvents(container, options) {
    if (!container) return;
    var jobs = getJobs();
    var jobMap = {};
    jobs.forEach(function (j) { jobMap[j.id] = j; });

    container.addEventListener("click", function (e) {
      var viewBtn = e.target.closest(".kn-job-card__view");
      var saveBtn = e.target.closest(".kn-btn-save, .kn-btn-saved");
      var unsaveBtn = e.target.closest(".kn-job-card__unsave");
      var statusBtn = e.target.closest(".kn-status-btn");
      var id = (viewBtn || saveBtn || unsaveBtn || statusBtn) && (viewBtn || saveBtn || unsaveBtn || statusBtn).getAttribute("data-job-id");
      if (!id) return;
      var job = jobMap[id];
      if (!job) return;

      if (statusBtn) {
        var newStatus = statusBtn.getAttribute("data-status");
        var current = getStatus(id);
        if (newStatus === current) newStatus = "Not Applied"; // Toggle off
        setStatus(id, newStatus);
        if (options.rerender) options.rerender();
        return;
      }

      if (viewBtn) {
        openModal(job);
        return;
      }
      if (saveBtn) {
        if (isSaved(id)) {
          removeSaved(id);
        } else {
          saveJob(id);
        }
        if (options.onSavedChange) options.onSavedChange();
        else if (options.rerender) options.rerender();
        return;
      }
      if (unsaveBtn) {
        removeSaved(id);
        if (options.onSavedChange) options.onSavedChange();
        else if (options.rerender) options.rerender();
      }
    });
  }

  function getFiltersFromBar(root) {
    if (!root) return {};
    var keywordEl = root.querySelector("#filter-keyword");
    var locationEl = root.querySelector("#filter-location");
    var modeEl = root.querySelector("#filter-mode");
    var experienceEl = root.querySelector("#filter-experience");
    var sourceEl = root.querySelector("#filter-source");
    var statusEl = root.querySelector("#filter-status");
    var sortEl = root.querySelector("#filter-sort");
    var thresholdEl = root.querySelector("#filter-only-above-threshold");
    return {
      keyword: keywordEl ? keywordEl.value : "",
      location: locationEl ? locationEl.value : "",
      mode: modeEl ? modeEl.value : "",
      experience: experienceEl ? experienceEl.value : "",
      source: sourceEl ? sourceEl.value : "",
      status: statusEl ? statusEl.value : "",
      sort: sortEl ? sortEl.value : "latest",
      onlyAboveThreshold: thresholdEl ? thresholdEl.checked : false
    };
  }

  function buildFilterBarOptions(jobs) {
    var locations = getUniqueValues(jobs, "location");
    var modes = getUniqueValues(jobs, "mode");
    var experiences = getUniqueValues(jobs, "experience");
    var sources = getUniqueValues(jobs, "source");
    return {
      locations: locations,
      modes: modes,
      experiences: experiences,
      sources: sources
    };
  }

  function filterBarHtml(opts) {
    var locOpts = (opts.locations || []).map(function (l) {
      return '<option value="' + escapeHtml(l) + '">' + escapeHtml(l) + '</option>';
    }).join("");
    var modeOpts = (opts.modes || []).map(function (m) {
      return '<option value="' + escapeHtml(m) + '">' + escapeHtml(m) + '</option>';
    }).join("");
    var expOpts = (opts.experiences || []).map(function (e) {
      return '<option value="' + escapeHtml(e) + '">' + escapeHtml(e) + '</option>';
    }).join("");
    var srcOpts = (opts.sources || []).map(function (s) {
      return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>';
    }).join("");

    return (
      '<div class="kn-filter-bar">' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Keyword</span>' +
      '<input type="text" id="filter-keyword" class="kn-input" placeholder="Title or company" aria-label="Search by keyword">' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Location</span>' +
      '<select id="filter-location" class="kn-select" aria-label="Location">' +
      '<option value="">All</option>' + locOpts +
      '</select>' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Mode</span>' +
      '<select id="filter-mode" class="kn-select" aria-label="Mode">' +
      '<option value="">All</option>' + modeOpts +
      '</select>' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Experience</span>' +
      '<select id="filter-experience" class="kn-select" aria-label="Experience">' +
      '<option value="">All</option>' + expOpts +
      '</select>' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Source</span>' +
      '<select id="filter-source" class="kn-select" aria-label="Source">' +
      '<option value="">All</option>' + srcOpts +
      '</select>' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Status</span>' +
      '<select id="filter-status" class="kn-select" aria-label="Status">' +
      '<option value="">All</option>' +
      '<option value="not applied">Not Applied</option>' +
      '<option value="applied">Applied</option>' +
      '<option value="rejected">Rejected</option>' +
      '<option value="selected">Selected</option>' +
      '</select>' +
      '</div>' +
      '<div class="kn-filter-bar__group">' +
      '<span class="kn-filter-bar__label">Sort</span>' +
      '<select id="filter-sort" class="kn-select" aria-label="Sort">' +
      '<option value="latest">Latest</option>' +
      '<option value="oldest">Oldest</option>' +
      '<option value="matchScore">Match Score</option>' +
      '<option value="salary">Salary</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="kn-dashboard-toggle">' +
      '<label class="kn-form-check">' +
      '<input type="checkbox" id="filter-only-above-threshold" aria-label="Show only jobs above my threshold">' +
      ' Show only jobs above my threshold' +
      '</label>' +
      '</div>'
    );
  }

  function initDashboard(mainEl) {
    if (!mainEl) return;
    var jobs = getJobs();
    var prefs = getPreferences();
    var opts = buildFilterBarOptions(jobs);
    var root = document.createElement("div");
    root.id = "dashboard-root";
    var bannerHtml = !prefs
      ? '<div class="kn-banner kn-banner--info" role="status">Set your preferences to activate intelligent matching.</div>'
      : "";
    root.innerHTML =
      '<h1 class="kn-app__placeholder-title">Dashboard</h1>' +
      '<p class="kn-app__placeholder-subtext kn-form__subtext">Browse and save jobs. Use filters to narrow down.</p>' +
      bannerHtml +
      '<div id="dashboard-filter-bar"></div>' +
      '<div id="dashboard-results"></div>';
    mainEl.innerHTML = "";
    mainEl.appendChild(root);

    var filterContainer = document.getElementById("dashboard-filter-bar");
    var resultsContainer = document.getElementById("dashboard-results");
    if (filterContainer) filterContainer.innerHTML = filterBarHtml(opts);

    var scoreMap = {};
    jobs.forEach(function (job) {
      scoreMap[job.id] = computeMatchScore(job, prefs);
    });

    function applyFiltersAndRender() {
      var filters = getFiltersFromBar(root);
      var minScore = (prefs && typeof prefs.minMatchScore === "number") ? prefs.minMatchScore : 40;
      var filtered = filterJobs(jobs, filters);
      if (filters.onlyAboveThreshold) {
        filtered = filtered.filter(function (job) { return (scoreMap[job.id] || 0) >= minScore; });
      }
      var sorted = sortJobs(filtered, filters.sort, scoreMap);
      if (!resultsContainer) return;
      if (sorted.length === 0) {
        resultsContainer.innerHTML =
          '<div class="kn-empty-state">' +
          '<h2 class="kn-empty-state__title">No roles match your criteria</h2>' +
          '<p class="kn-empty-state__message">Adjust filters or lower threshold.</p>' +
          '</div>';
        return;
      }
      resultsContainer.innerHTML = '<ul class="kn-job-grid" id="job-cards-container"></ul>';
      var cardsContainer = document.getElementById("job-cards-container");
      renderCards(cardsContainer, sorted, { scoreMap: scoreMap });
      bindCardEvents(cardsContainer, {
        rerender: applyFiltersAndRender
      });
    }

    applyFiltersAndRender();

    root.addEventListener("input", function (e) {
      if (e.target.id && e.target.id.indexOf("filter-") === 0) applyFiltersAndRender();
      if (e.target.id === "filter-only-above-threshold") applyFiltersAndRender();
    });
    root.addEventListener("change", function (e) {
      if (e.target.id && e.target.id.indexOf("filter-") === 0) applyFiltersAndRender();
      if (e.target.id === "filter-only-above-threshold") applyFiltersAndRender();
    });
  }

  function initSettings(mainEl) {
    if (!mainEl || !Prefs) return;
    var jobs = getJobs();
    var locations = getUniqueValues(jobs, "location");
    var experiences = getUniqueValues(jobs, "experience");
    var locSelect = mainEl.querySelector("#preferred-locations");
    var expSelect = mainEl.querySelector("#experience-level");
    if (locSelect) {
      locations.forEach(function (loc) {
        var opt = document.createElement("option");
        opt.value = loc;
        opt.textContent = loc;
        locSelect.appendChild(opt);
      });
    }
    if (expSelect) {
      while (expSelect.options.length > 1) expSelect.remove(1);
      experiences.forEach(function (exp) {
        var opt = document.createElement("option");
        opt.value = exp;
        opt.textContent = exp;
        expSelect.appendChild(opt);
      });
    }
    var prefs = Prefs.getPreferences();
    if (prefs) {
      var roleEl = mainEl.querySelector("#role-keywords");
      if (roleEl) roleEl.value = prefs.roleKeywords || "";
      if (locSelect) {
        [].forEach.call(locSelect.options, function (o) {
          o.selected = (prefs.preferredLocations || []).indexOf(o.value) !== -1;
        });
      }
      var modeChecks = mainEl.querySelectorAll('input[name="preferred-mode"]');
      (prefs.preferredMode || []).forEach(function (m) {
        for (var i = 0; i < modeChecks.length; i++) {
          if (modeChecks[i].value === m) modeChecks[i].checked = true;
        }
      });
      if (expSelect) expSelect.value = prefs.experienceLevel || "";
      var skillsEl = mainEl.querySelector("#skills");
      if (skillsEl) skillsEl.value = prefs.skills || "";
      var minEl = mainEl.querySelector("#min-match-score");
      var minValEl = mainEl.querySelector("#min-match-score-value");
      if (minEl) {
        minEl.value = prefs.minMatchScore != null ? prefs.minMatchScore : 40;
        if (minValEl) minValEl.textContent = minEl.value;
      }
    }
    var minRange = mainEl.querySelector("#min-match-score");
    var minValueSpan = mainEl.querySelector("#min-match-score-value");
    if (minRange && minValueSpan) {
      minRange.addEventListener("input", function () {
        minValueSpan.textContent = minRange.value;
      });
    }
    var saveBtn = mainEl.querySelector("#settings-save");
    if (saveBtn) {
      saveBtn.addEventListener("click", function () {
        var roleKeywords = (mainEl.querySelector("#role-keywords") || {}).value || "";
        var locSelectEl = mainEl.querySelector("#preferred-locations");
        var preferredLocations = [];
        if (locSelectEl) {
          [].forEach.call(locSelectEl.selectedOptions, function (o) { preferredLocations.push(o.value); });
        }
        var preferredMode = [];
        var modeChecked = mainEl.querySelectorAll('input[name="preferred-mode"]:checked');
        for (var mi = 0; mi < modeChecked.length; mi++) preferredMode.push(modeChecked[mi].value);
        var experienceLevel = (mainEl.querySelector("#experience-level") || {}).value || "";
        var skills = (mainEl.querySelector("#skills") || {}).value || "";
        var minMatchScore = parseInt((mainEl.querySelector("#min-match-score") || {}).value, 10);
        if (isNaN(minMatchScore)) minMatchScore = 40;
        minMatchScore = Math.max(0, Math.min(100, minMatchScore));
        var toSave = {
          roleKeywords: roleKeywords,
          preferredLocations: preferredLocations,
          preferredMode: preferredMode,
          experienceLevel: experienceLevel,
          skills: skills,
          minMatchScore: minMatchScore
        };
        Prefs.savePreferences(toSave);
        alert("Preferences saved!");
        window.location.hash = "#/dashboard";
      });
    }
  }

  function initSaved(mainEl) {
    if (!mainEl) return;
    var jobs = getJobs();
    var savedIds = getSavedIds();
    var savedJobs = jobs.filter(function (j) { return savedIds.indexOf(j.id) !== -1; });

    var root = document.createElement("div");
    root.id = "saved-root";
    if (savedJobs.length === 0) {
      root.innerHTML =
        '<div class="kn-saved-header">' +
        '<h1 class="kn-saved-header__title">Saved</h1>' +
        '<p class="kn-saved-header__subtext">Jobs you save from the dashboard appear here.</p>' +
        '</div>' +
        '<div class="kn-empty-state">' +
        '<h2 class="kn-empty-state__title">No saved jobs</h2>' +
        '<p class="kn-empty-state__message">Save jobs from the Dashboard to see them here.</p>' +
        '<div class="kn-empty-state__action">' +
        '<a href="#/dashboard" class="kn-btn kn-btn--primary">Browse jobs</a>' +
        '</div>' +
        '</div>';
    } else {
      root.innerHTML =
        '<div class="kn-saved-header">' +
        '<h1 class="kn-saved-header__title">Saved</h1>' +
        '<p class="kn-saved-header__subtext">' + savedJobs.length + " job" + (savedJobs.length !== 1 ? "s" : "") + " saved.</p>" +
        '</div>' +
        '<ul class="kn-job-grid" id="saved-cards-container"></ul>';
      mainEl.innerHTML = "";
      mainEl.appendChild(root);
      var container = document.getElementById("saved-cards-container");
      renderCards(container, savedJobs, { showRemove: true });
      bindCardEvents(container, {
        rerender: function () { initSaved(mainEl); }
      });
      return;
    }
    mainEl.innerHTML = "";
    mainEl.appendChild(root);
  }

  function initModal() {
    var overlay = document.getElementById("job-modal");
    var closeBtn = document.getElementById("modal-close");
    if (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeModal();
      });
    }
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initModal);
  } else {
    initModal();
  }

  /* ——— Digest Engine ——— */

  function getTodayKey() {
    var d = new Date();
    var yyyy = d.getFullYear();
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    var key = "jobTrackerDigest_" + yyyy + "-" + mm + "-" + dd;
    console.log("Digest Key:", key);
    return key;
  }

  function getDigest() {
    try {
      var raw = localStorage.getItem(getTodayKey());
      console.log("Raw Digest from Storage:", raw);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error("Error reading digest:", e);
      return null;
    }
  }

  function saveDigest(jobs) {
    localStorage.setItem(getTodayKey(), JSON.stringify(jobs));
  }

  function generateDigest() {
    var jobs = getJobs();
    var prefs = getPreferences();
    if (!prefs) return null;

    var scored = jobs.map(function (j) {
      return { job: j, score: computeMatchScore(j, prefs) };
    });

    var relevant = scored.filter(function (item) { return item.score > 0; });

    relevant.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return (a.job.postedDaysAgo || 0) - (b.job.postedDaysAgo || 0);
    });

    var top10 = relevant.slice(0, 10).map(function (item) { return item.job; });
    saveDigest(top10);
    return top10;
  }

  function renderDigestUI(root, jobs) {
    if (!root) return;
    var d = new Date();
    var dateStr = d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

    var itemsHtml = jobs.map(function (job) {
      var score = computeMatchScore(job, getPreferences());
      var badgeClass = getScoreBadgeClass(score);
      return (
        '<div class="kn-digest-item" style="padding: 16px; border-bottom: 1px solid #eee;">' +
        '<div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">' +
        '<div>' +
        '<h3 style="margin:0; font-size:18px; color:#111;">' + escapeHtml(job.title) + '</h3>' +
        '<p style="margin:4px 0 0; color:#555;">' + escapeHtml(job.company) + ' · ' + escapeHtml(job.location) + '</p>' +
        '</div>' +
        '<span class="kn-score-badge ' + badgeClass + '">' + score + '% Match</span>' +
        '</div>' +
        '<p style="margin:0 0 12px; color:#555; font-size:14px;">' + escapeHtml(job.experience) + ' · ' + escapeHtml(job.mode) + '</p>' +
        '<a href="' + escapeHtml(job.applyUrl) + '" target="_blank" style="display:inline-block; background:#000; color:#fff; padding:8px 16px; text-decoration:none; border-radius:4px; font-size:14px;">Apply Now</a>' +
        '</div>'
      );
    }).join("");

    var updatesHtml = "";
    var statusLog = getStatusLog(); // You'll need to expose this if not already or just usage existing local function
    // Since getStatusLog is local to IIFE, we can use it.

    // Filter log for recent updates (e.g., last 24 hours or just take top 5)
    var recentUpdates = statusLog.slice(0, 5);

    if (recentUpdates.length > 0) {
      var updateItems = recentUpdates.map(function (u) {
        var job = jobs.find(function (j) { return j.id === u.id; }) || { title: "Unknown Job", company: "Unknown" };
        var d = new Date(u.timestamp).toLocaleDateString() + " " + new Date(u.timestamp).toLocaleTimeString();
        return (
          '<div style="padding:12px 0; border-bottom:1px solid #eee;">' +
          '<p style="margin:0; font-weight:600; font-size:14px; color:#333;">' + escapeHtml(job.title) + '</p>' +
          '<div style="display:flex; justify-content:space-between; margin-top:4px;">' +
          '<span style="font-size:13px; color:#555;">' + escapeHtml(job.company) + '</span>' +
          '<span style="font-size:12px; font-weight:500; color:' + (u.status === "Applied" ? "#007bff" : u.status === "Rejected" ? "#dc3545" : u.status === "Selected" ? "#28a745" : "#777") + ';">' + u.status + '</span>' +
          '</div>' +
          '<p style="margin:4px 0 0; font-size:11px; color:#999;">' + d + '</p>' +
          '</div>'
        );
      }).join("");

      updatesHtml =
        '<div style="margin-top:24px; padding-top:24px; border-top:2px dashed #eee;">' +
        '<h3 style="margin:0 0 16px; font-size:18px; color:#111;">Recent Status Updates</h3>' +
        updateItems +
        '</div>';
    }

    root.innerHTML =
      '<div class="kn-digest-container" style="max-width:600px; margin:0 auto; background:#fff; border:1px solid #ddd; border-radius:8px; overflow:hidden;">' +
      '<div class="kn-digest-header" style="background:#f9f9f9; padding:24px; text-align:center; border-bottom:1px solid #ddd;">' +
      '<h1 style="margin:0 0 8px; font-size:24px;">Top 10 Jobs For You</h1>' +
      '<p style="margin:0; color:#555;">9AM Digest · ' + dateStr + '</p>' +
      '</div>' +
      '<div class="kn-digest-body">' + itemsHtml + updatesHtml + '</div>' +
      '<div class="kn-digest-footer" style="background:#f9f9f9; padding:16px; text-align:center; border-top:1px solid #ddd; font-size:12px; color:#777;">' +
      'This digest was generated based on your preferences.<br>' +
      '<span style="display:inline-block; margin-top:8px; font-style:italic;">Demo Mode: Daily 9AM trigger simulated manually.</span>' +
      '</div>' +
      '</div>' +
      '<div class="kn-digest-actions" style="max-width:600px; margin:24px auto 0; display:flex; gap:16px; justify-content:center;">' +
      '<button type="button" id="digest-copy" class="kn-btn kn-btn--secondary">Copy to Clipboard</button>' +
      '<a href="#" id="digest-email" class="kn-btn kn-btn--secondary">Create Email Draft</a>' +
      '</div>';

    var copyBtn = root.querySelector("#digest-copy");
    var emailBtn = root.querySelector("#digest-email");

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = "Top 10 Jobs For You — " + dateStr + "\n\n";
        jobs.forEach(function (j, i) {
          text += (i + 1) + ". " + j.title + " at " + j.company + "\n";
          text += "   Location: " + j.location + "\n";
          text += "   Apply: " + j.applyUrl + "\n\n";
        });

        // Try generic Clipboard API
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            console.log("Copied to clipboard via API");
            showCopySuccess(copyBtn);
          }).catch(function (err) {
            console.error("Clipboard API failed:", err);
            fallbackCopy(text, copyBtn);
          });
        } else {
          fallbackCopy(text, copyBtn);
        }
      });
    }

    function showCopySuccess(btn) {
      var originalText = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(function () { btn.textContent = originalText; }, 2000);
    }

    function fallbackCopy(text, btn) {
      try {
        var textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed"; // Avoid scrolling to bottom
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        var successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) {
          console.log("Copied via fallback");
          showCopySuccess(btn);
        } else {
          console.error("Fallback copy failed.");
          alert("Could not copy text. Please select and copy manually.");
        }
      } catch (err) {
        console.error("Fallback copy error:", err);
        alert("Could not copy text.");
      }
    }

    if (emailBtn) {
      var subject = encodeURIComponent("My 9AM Job Digest - " + dateStr);
      var body = "Top 10 Jobs For You — " + dateStr + "\n\n";
      jobs.forEach(function (j, i) {
        body += (i + 1) + ". " + j.title + " at " + j.company + "\n";
        body += "   Location: " + j.location + "\n";
        body += "   Match Score: " + computeMatchScore(j, getPreferences()) + "%\n";
        body += "   Apply: " + j.applyUrl + "\n\n";
      });
      emailBtn.setAttribute("href", "mailto:?subject=" + subject + "&body=" + encodeURIComponent(body));
    }
  }

  /* ——— Test Checklist System ——— */

  function getTestStatus() {
    try {
      var raw = localStorage.getItem("jobTrackerTestStatus");
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveTestStatus(status) {
    localStorage.setItem("jobTrackerTestStatus", JSON.stringify(status));
  }

  function initTestChecklist(mainEl) {
    console.log("initTestChecklist called. Main element:", mainEl);
    if (!mainEl) return;
    var status = getTestStatus();
    var checklistItems = [
      { id: "test-prefs", label: "Preferences persist after refresh" },
      { id: "test-match", label: "Match score calculates correctly" },
      { id: "test-threshold", label: "\"Show only matches\" toggle works" },
      { id: "test-save", label: "Save job persists after refresh" },
      { id: "test-apply", label: "Apply opens in new tab" },
      { id: "test-status-update", label: "Status update persists after refresh" },
      { id: "test-status-filter", label: "Status filter works correctly" },
      { id: "test-digest-gen", label: "Digest generates top 10 by score" },
      { id: "test-digest-day", label: "Digest persists for the day" },
      { id: "test-console", label: "No console errors on main pages" }
    ];

    var total = checklistItems.length;
    var passed = 0;
    checklistItems.forEach(function (item) {
      if (status[item.id]) passed++;
    });

    var progressColor = passed === total ? "#28a745" : "#dc3545";
    var warningHtml = passed < total
      ? '<div class="kn-banner kn-banner--warning" style="margin-bottom:24px;">Resolve all issues before shipping.</div>'
      : '<div class="kn-banner kn-banner--success" style="margin-bottom:24px;">All systems go! You are ready to ship.</div>';

    var listHtml = checklistItems.map(function (item) {
      var checked = status[item.id] ? "checked" : "";
      return (
        '<div class="kn-form-check" style="margin-bottom:12px; padding:12px; background:#fff; border:1px solid #eee; border-radius:4px;">' +
        '<label style="display:flex; align-items:center; cursor:pointer;">' +
        '<input type="checkbox" class="kn-test-checkbox" data-id="' + item.id + '" ' + checked + ' style="margin-right:12px; width:18px; height:18px;">' +
        '<span>' + item.label + '</span>' +
        '</label>' +
        '</div>'
      );
    }).join("");

    var root = document.createElement("div");
    root.id = "test-root";
    root.innerHTML =
      '<div style="max-width:600px; margin:0 auto;">' +
      '<h1 class="kn-app__placeholder-title">Test Checklist</h1>' +
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">' +
      '<h2 style="font-size:18px; color:' + progressColor + ';">Tests Passed: <span id="test-count">' + passed + '</span> / ' + total + '</h2>' +
      '<button type="button" id="test-reset" class="kn-btn kn-btn--secondary" style="font-size:12px; padding:4px 8px;">Reset Test Status</button>' +
      '</div>' +
      warningHtml +
      '<div id="test-list">' + listHtml + '</div>' +
      '<div style="margin-top:24px; text-align:right;">' +
      '<a href="#/jt/08-ship" class="kn-btn ' + (passed === total ? 'kn-btn--primary' : 'kn-btn--disabled') + '" id="test-proceed">Proceed to Ship</a>' +
      '</div>' +
      '</div>';

    mainEl.innerHTML = "";
    mainEl.appendChild(root);

    // Bind events
    var checks = root.querySelectorAll(".kn-test-checkbox");
    checks.forEach(function (chk) {
      chk.addEventListener("change", function () {
        var id = chk.getAttribute("data-id");
        status[id] = chk.checked;
        saveTestStatus(status);
        initTestChecklist(mainEl); // Rerender to update counts and button state
      });
    });

    var resetBtn = root.querySelector("#test-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (confirm("Reset all test status?")) {
          saveTestStatus({});
          initTestChecklist(mainEl);
        }
      });
    }
  }

  function initShip(mainEl) {
    if (!mainEl) return;
    var status = getTestStatus();
    var checklistItems = [
      "test-prefs", "test-match", "test-threshold", "test-save", "test-apply",
      "test-status-update", "test-status-filter", "test-digest-gen", "test-digest-day", "test-console"
    ];
    var allPassed = checklistItems.every(function (id) { return status[id]; });

    if (!allPassed) {
      mainEl.innerHTML =
        '<div class="kn-empty-state">' +
        '<h2 class="kn-empty-state__title" style="color:#dc3545;">Ship Locked</h2>' +
        '<p class="kn-empty-state__message">You must complete the Test Checklist before shipping.</p>' +
        '<div class="kn-empty-state__action">' +
        '<a href="#/jt/07-test" class="kn-btn kn-btn--primary">Go to Checklist</a>' +
        '</div>' +
        '</div>';
      return;
    }

    mainEl.innerHTML =
      '<div class="kn-landing">' +
      '<h1 class="kn-landing__headline" style="color:#28a745;">Ready to Ship! 🚀</h1>' +
      '<p class="kn-landing__subtext">All tests passed. The system is stable and ready for deployment.</p>' +
      '<div class="kn-landing__cta">' +
      '<p style="font-size:14px; color:#777;">Version 1.0.0 Verified</p>' +
      '</div>' +
      '</div>';
  }

  /* ——— Proof & Submission System ——— */

  function getProofLinks() {
    try {
      var raw = localStorage.getItem("jobTrackerProofLinks");
      return raw ? JSON.parse(raw) : { lovable: "", github: "", deployed: "" };
    } catch (e) {
      return { lovable: "", github: "", deployed: "" };
    }
  }

  function saveProofLinks(links) {
    localStorage.setItem("jobTrackerProofLinks", JSON.stringify(links));
  }

  function validateUrl(url) {
    if (!url) return false;
    // Basic validation
    return url.indexOf("http") === 0 && url.indexOf(".") !== -1;
  }

  function initProof(mainEl) {
    if (!mainEl) return;

    // Check Checklist Status
    var testStatus = getTestStatus();
    var checklistItems = [
      "test-prefs", "test-match", "test-threshold", "test-save", "test-apply",
      "test-status-update", "test-status-filter", "test-digest-gen", "test-digest-day", "test-console"
    ];
    var testsPassed = checklistItems.every(function (id) { return testStatus[id]; });

    // Get Links
    var links = getProofLinks();
    var linksValid = validateUrl(links.lovable) && validateUrl(links.github) && validateUrl(links.deployed);

    var isShipped = testsPassed && linksValid;
    var statusBadge = isShipped
      ? '<span style="background:#28a745; color:#fff; padding:4px 8px; border-radius:4px; font-weight:600; font-size:12px;">Shipped</span>'
      : (links.lovable || links.github || links.deployed
        ? '<span style="background:#ffc107; color:#333; padding:4px 8px; border-radius:4px; font-weight:600; font-size:12px;">In Progress</span>'
        : '<span style="background:#6c757d; color:#fff; padding:4px 8px; border-radius:4px; font-weight:600; font-size:12px;">Not Started</span>');

    var steps = [
      { label: "Project Setup & Routing", done: true },
      { label: "Job Listing & Display", done: true },
      { label: "Preferences & Match Score", done: true },
      { label: "Job Filtering Logic", done: true },
      { label: "Saved Jobs Feature", done: true },
      { label: "Daily Digest Engine", done: true },
      { label: "Status Tracking System", done: true },
      { label: "Test Checklist Verification", done: testsPassed }
    ];

    var stepsHtml = steps.map(function (s, i) {
      var color = s.done ? "#28a745" : "#ddd";
      var icon = s.done ? "✓" : (i + 1);
      return (
        '<div style="display:flex; align-items:center; margin-bottom:8px;">' +
        '<div style="width:24px; height:24px; border-radius:50%; background:' + color + '; color:#fff; display:flex; align-items:center; justify-content:center; margin-right:12px; font-size:12px; font-weight:bold;">' + icon + '</div>' +
        '<span style="color:' + (s.done ? "#333" : "#777") + ';">' + s.label + '</span>' +
        '</div>'
      );
    }).join("");

    mainEl.innerHTML =
      '<div style="max-width:600px; margin:0 auto; padding-bottom:48px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; border-bottom:1px solid #eee; padding-bottom:16px;">' +
      '<div>' +
      '<h1 style="margin:0; font-size:24px;">Project 1 Proof</h1>' +
      '<p style="margin:4px 0 0; color:#555;">Job Notification Tracker</p>' +
      '</div>' +
      statusBadge +
      '</div>' +

      // Section A: Steps
      '<div style="margin-bottom:32px;">' +
      '<h2 style="font-size:18px; margin-bottom:16px;">A) Step Completion Summary</h2>' +
      stepsHtml +
      '</div>' +

      // Section B: Artifacts
      '<div style="margin-bottom:32px;">' +
      '<h2 style="font-size:18px; margin-bottom:16px;">B) Artifact Collection</h2>' +

      '<div class="kn-form-group">' +
      '<label class="kn-form-label">Lovable Project Link</label>' +
      '<input type="url" id="proof-lovable" class="kn-input" placeholder="https://lovable.dev/..." value="' + escapeHtml(links.lovable) + '">' +
      '</div>' +

      '<div class="kn-form-group">' +
      '<label class="kn-form-label">GitHub Repository Link</label>' +
      '<input type="url" id="proof-github" class="kn-input" placeholder="https://github.com/..." value="' + escapeHtml(links.github) + '">' +
      '</div>' +

      '<div class="kn-form-group">' +
      '<label class="kn-form-label">Deployed URL</label>' +
      '<input type="url" id="proof-deployed" class="kn-input" placeholder="https://your-project.vercel.app" value="' + escapeHtml(links.deployed) + '">' +
      '</div>' +

      '<div style="text-align:right;">' +
      '<button type="button" id="proof-save" class="kn-btn kn-btn--secondary">Save Links</button>' +
      '</div>' +
      '</div>' +

      // Section C: Export
      '<div style="background:#f9f9f9; padding:24px; border-radius:8px; border:1px solid #ddd;">' +
      '<h2 style="font-size:18px; margin-top:0; margin-bottom:16px;">Final Submission</h2>' +
      '<p style="font-size:14px; color:#555; margin-bottom:16px;">Ensure all links are saved and valid before copying.</p>' +
      '<button type="button" id="proof-copy" class="kn-btn kn-btn--primary" style="width:100%;" ' + (!isShipped ? "disabled" : "") + '>Copy Final Submission</button>' +
      (isShipped ? '<p style="margin-top:12px; color:#28a745; font-size:14px; text-align:center; font-weight:500;">Project 1 Shipped Successfully.</p>' : '') +
      '</div>' +
      '</div>';

    // Bind Events
    var saveBtn = mainEl.querySelector("#proof-save");
    var copyBtn = mainEl.querySelector("#proof-copy");

    saveBtn.addEventListener("click", function () {
      var newLinks = {
        lovable: mainEl.querySelector("#proof-lovable").value.trim(),
        github: mainEl.querySelector("#proof-github").value.trim(),
        deployed: mainEl.querySelector("#proof-deployed").value.trim()
      };

      if (!validateUrl(newLinks.lovable) || !validateUrl(newLinks.github) || !validateUrl(newLinks.deployed)) {
        alert("Please enter valid URLs (starting with http/https) for all fields.");
        return;
      }

      saveProofLinks(newLinks);
      alert("Links saved!");
      initProof(mainEl); // Rerender to update status
    });

    copyBtn.addEventListener("click", function () {
      if (!isShipped) return;
      var text =
        "Job Notification Tracker — Final Submission\n\n" +
        "Lovable Project:\n" + links.lovable + "\n\n" +
        "GitHub Repository:\n" + links.github + "\n\n" +
        "Live Deployment:\n" + links.deployed + "\n\n" +
        "Core Features:\n" +
        "- Intelligent match scoring\n" +
        "- Daily digest simulation\n" +
        "- Status tracking\n" +
        "- Test checklist enforced";

      navigator.clipboard.writeText(text).then(function () {
        var original = copyBtn.textContent;
        copyBtn.textContent = "Copied to Clipboard!";
        setTimeout(function () { copyBtn.textContent = original; }, 2000);
      }).catch(function () {
        alert("Could not copy. Please manually copy the details.");
      });
    });
  }

  function initDigest(mainEl) {
    console.log("initDigest called. mainEl:", mainEl);
    if (!mainEl) return;
    var prefs = getPreferences();
    console.log("Preferences in initDigest:", prefs);

    var root = document.createElement("div");
    root.id = "digest-root";
    mainEl.innerHTML = "";
    mainEl.appendChild(root);

    if (!prefs) {
      console.log("No preferences found. Showing empty state.");
      root.innerHTML =
        '<div class="kn-empty-state">' +
        '<h2 class="kn-empty-state__title">Personalize your digest</h2>' +
        '<p class="kn-empty-state__message">Set your preferences to generate a personalized daily digest.</p>' +
        '<div class="kn-empty-state__action">' +
        '<a href="#/settings" class="kn-btn kn-btn--primary">Go to Settings</a>' +
        '</div>' +
        '</div>';
      return;
    }

    var existing = getDigest();
    if (existing) {
      console.log("Found existing digest. Rendering UI.");
      renderDigestUI(root, existing);
    } else {
      console.log("No existing digest. Showing generate button.");
      root.innerHTML =
        '<div class="kn-empty-state">' +
        '<h2 class="kn-empty-state__title">Ready to view today’s jobs?</h2>' +
        '<p class="kn-empty-state__message">Generate your personalized 9AM digest based on your latest preferences.</p>' +
        '<div class="kn-empty-state__action">' +
        '<button type="button" id="digest-generate" class="kn-btn kn-btn--primary">Generate Today’s 9AM Digest (Simulated)</button>' +
        '</div>' +
        '<p style="margin-top:16px; font-size:12px; color:#777;">Demo Mode: Daily 9AM trigger simulated manually.</p>' +
        '</div>';

      var genBtn = root.querySelector("#digest-generate");
      if (genBtn) {
        genBtn.addEventListener("click", function () {
          console.log("Generate button clicked.");
          var generated = generateDigest();
          console.log("Generated digest items:", generated);
          if (!generated || generated.length === 0) {
            root.innerHTML =
              '<div class="kn-empty-state">' +
              '<h2 class="kn-empty-state__title">No matching roles today</h2>' +
              '<p class="kn-empty-state__message">We couldn’t find any jobs matching your preferences. Check again tomorrow!</p>' +
              '<div class="kn-empty-state__action">' +
              '<a href="#/settings" class="kn-btn kn-btn--secondary">Adjust Preferences</a>' +
              '</div>' +
              '</div>';
          } else {
            renderDigestUI(root, generated);
          }
        });
      }
    }
  }

  return {
    getJobs: getJobs,
    getSavedIds: getSavedIds,
    saveJob: saveJob,
    removeSaved: removeSaved,
    isSaved: isSaved,
    openModal: openModal,
    closeModal: closeModal,
    computeMatchScore: computeMatchScore,
    initDashboard: initDashboard,
    initSettings: initSettings,
    initSaved: initSaved,
    initDigest: initDigest,
    initTestChecklist: initTestChecklist,
    initShip: initShip,
    initProof: initProof,
    getStatus: getStatus,
    setStatus: setStatus,
    getStatusLog: getStatusLog
  };
})();
