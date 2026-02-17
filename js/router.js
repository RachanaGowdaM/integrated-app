/**
 * Job Notification Tracker — Router
 * Hash-based routing. Renders view per route.
 */

(function () {
  function getRoute() {
    var hash = window.location.hash.slice(1).replace(/^\/+|\/+$/g, "") || "";
    return hash === "" ? "" : hash;
  }

  function getMain() {
    return document.getElementById("app-main");
  }

  function setActiveLink(route) {
    var links = document.querySelectorAll(".kn-app-nav__link");
    links.forEach(function (link) {
      var linkRoute = link.getAttribute("data-route") || "";
      link.classList.toggle("is-active", linkRoute === route);
    });
  }

  var views = {
    "": function () {
      return (
        '<div class="kn-landing">' +
        '<h1 class="kn-landing__headline">Stop Missing The Right Jobs.</h1>' +
        '<p class="kn-landing__subtext">Precision-matched job discovery delivered daily at 9AM.</p>' +
        '<div class="kn-landing__cta">' +
        '<a href="#/settings" class="kn-btn kn-btn--primary">Start Tracking</a>' +
        '</div>' +
        '</div>'
      );
    },
    dashboard: function () {
      return '<div id="dashboard-mount"></div>';
    },
    saved: function () {
      return '<div id="saved-mount"></div>';
    },
    digest: function () {
      return '<div id="digest-mount"></div>';
    },
    settings: function () {
      return (
        '<div class="kn-form kn-form--settings">' +
        '<h1 class="kn-app__placeholder-title">Settings</h1>' +
        '<p class="kn-app__placeholder-subtext kn-form__subtext">Configure your job preferences. Saved to this device.</p>' +
        '<div class="kn-form-group">' +
        '<label class="kn-form-label" for="role-keywords">Role keywords</label>' +
        '<input type="text" id="role-keywords" class="kn-input" placeholder="e.g. Frontend, React, SDE" aria-label="Role keywords (comma-separated)">' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<label class="kn-form-label" for="preferred-locations">Preferred locations</label>' +
        '<select id="preferred-locations" class="kn-select kn-select--multi" multiple aria-label="Preferred locations">' +
        '</select>' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<span class="kn-form-label">Preferred mode</span>' +
        '<div class="kn-form-checkboxes">' +
        '<label class="kn-form-check"><input type="checkbox" name="preferred-mode" value="Remote" aria-label="Remote"> Remote</label>' +
        '<label class="kn-form-check"><input type="checkbox" name="preferred-mode" value="Hybrid" aria-label="Hybrid"> Hybrid</label>' +
        '<label class="kn-form-check"><input type="checkbox" name="preferred-mode" value="Onsite" aria-label="Onsite"> Onsite</label>' +
        '</div>' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<label class="kn-form-label" for="experience-level">Experience level</label>' +
        '<select id="experience-level" class="kn-select" aria-label="Experience level">' +
        '<option value="">Any</option>' +
        '</select>' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<label class="kn-form-label" for="skills">Skills</label>' +
        '<input type="text" id="skills" class="kn-input" placeholder="e.g. React, Java, Python (comma-separated)" aria-label="Skills (comma-separated)">' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<label class="kn-form-label" for="min-match-score">Minimum match score <span id="min-match-score-value">40</span>%</label>' +
        '<input type="range" id="min-match-score" class="kn-range" min="0" max="100" value="40" aria-label="Minimum match score">' +
        '</div>' +
        '<div class="kn-form-group">' +
        '<button type="button" id="settings-save" class="kn-btn kn-btn--primary">Save preferences</button>' +
        '</div>' +
        '</div>'
      );
    },
    proof: function () {
      return (
        '<div class="kn-proof-placeholder">' +
        '<h1 class="kn-proof-placeholder__title">Proof</h1>' +
        '<p class="kn-proof-placeholder__subtext">Artifact collection will be built here.</p>' +
        '</div>'
      );
    },
    "jt/07-test": function () {
      return '<div id="test-mount"></div>';
    },
    "jt/08-ship": function () {
      return '<div id="ship-mount"></div>';
    },
    "jt/proof": function () {
      return '<div id="proof-mount"></div>';
    },
    // Project 3: AI Resume Builder Routes
    "rb/01-problem": function () { return '<div id="rb-mount"></div>'; },
    "rb/02-market": function () { return '<div id="rb-mount"></div>'; },
    "rb/03-architecture": function () { return '<div id="rb-mount"></div>'; },
    "rb/04-hld": function () { return '<div id="rb-mount"></div>'; },
    "rb/05-lld": function () { return '<div id="rb-mount"></div>'; },
    "rb/06-build": function () { return '<div id="rb-mount"></div>'; },
    "rb/07-test": function () { return '<div id="rb-mount"></div>'; },
    "rb/08-ship": function () { return '<div id="rb-mount"></div>'; },
    "rb/07-test": function () { return '<div id="rb-mount"></div>'; },
    "rb/08-ship": function () { return '<div id="rb-mount"></div>'; },
    "rb/proof": function () { return '<div id="rb-mount"></div>'; },
    // Functional Resume Prototype
    "resume": function () { return '<div id="resume-mount"></div>'; },
    "resume/builder": function () { return '<div id="resume-mount"></div>'; },
    "resume/preview": function () { return '<div id="resume-mount"></div>'; },
    "resume/proof": function () { return '<div id="resume-mount"></div>'; }
  };

  function render(route) {
    var main = getMain();
    if (!main) return;
    var viewFn = views[route] || views[""];
    main.innerHTML = viewFn();
    if (route === "dashboard" && window.JobApp && window.JobApp.initDashboard) {
      window.JobApp.initDashboard(main);
    } else if (route === "saved" && window.JobApp && window.JobApp.initSaved) {
      window.JobApp.initSaved(main);
    } else if (route === "settings" && window.JobApp && window.JobApp.initSettings) {
      window.JobApp.initSettings(main);
    } else if (route === "digest" && window.JobApp && window.JobApp.initDigest) {
      window.JobApp.initDigest(main);
    } else if (route === "jt/07-test" && window.JobApp && window.JobApp.initTestChecklist) {
      window.JobApp.initTestChecklist(main);
    } else if (route === "jt/08-ship" && window.JobApp && window.JobApp.initShip) {
      window.JobApp.initShip(main);
    } else if (route === "jt/proof" && window.JobApp && window.JobApp.initProof) {
      window.JobApp.initProof(main);
    } else if (route.startsWith("rb/") && window.RBApp) {
      if (route === "rb/proof") {
        window.RBApp.initProof();
      } else {
        const step = parseInt(route.split('-')[0].split('/')[1]); // Extract 01, 02...
        window.RBApp.initStep(step);
      }
    } else if (route.startsWith("placement/") && window.PlacementApp) {
      window.PlacementApp.handleRoute(window.location.hash);
    } else if (route.startsWith("resume") && window.ResumeApp) {
      if (route === "resume/builder") window.ResumeApp.initBuilder();
      else if (route === "resume/preview") window.ResumeApp.initPreview();
      else if (route === "resume/proof") window.ResumeApp.initProof();
      else window.ResumeApp.initHome();
    }
  }

  function handleRoute() {
    var route = getRoute();
    console.log("Handling route:", route);
    render(route);
    setActiveLink(route);
  }

  function initHamburger() {
    var nav = document.getElementById("app-nav");
    var toggle = document.getElementById("nav-toggle");
    var list = document.getElementById("nav-list");
    if (!nav || !toggle || !list) return;

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    list.addEventListener("click", function (e) {
      if (e.target.closest(".kn-app-nav__link")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("load", function () {
    handleRoute();
    initHamburger();
  });
})();
