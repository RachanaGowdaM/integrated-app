/**
 * Job Notification Tracker — Preferences (jobTrackerPreferences)
 */

window.JobTrackerPreferences = (function () {
  var STORAGE_KEY = "jobTrackerPreferences";
  var DEFAULT = {
    roleKeywords: "",
    preferredLocations: [],
    preferredMode: [],
    experienceLevel: "",
    skills: "",
    minMatchScore: 40
  };

  function getPreferences() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      return {
        roleKeywords: p.roleKeywords != null ? String(p.roleKeywords) : DEFAULT.roleKeywords,
        preferredLocations: Array.isArray(p.preferredLocations) ? p.preferredLocations : DEFAULT.preferredLocations,
        preferredMode: Array.isArray(p.preferredMode) ? p.preferredMode : DEFAULT.preferredMode,
        experienceLevel: p.experienceLevel != null ? String(p.experienceLevel) : DEFAULT.experienceLevel,
        skills: p.skills != null ? String(p.skills) : DEFAULT.skills,
        minMatchScore: typeof p.minMatchScore === "number" ? Math.max(0, Math.min(100, p.minMatchScore)) : DEFAULT.minMatchScore
      };
    } catch (e) {
      return null;
    }
  }

  function savePreferences(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      return true;
    } catch (e) {
      return false;
    }
  }

  function parseCommaSeparated(str) {
    if (typeof str !== "string") return [];
    return str.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  return {
    getPreferences: getPreferences,
    savePreferences: savePreferences,
    parseCommaSeparated: parseCommaSeparated,
    DEFAULT: DEFAULT,
    STORAGE_KEY: STORAGE_KEY
  };
})();
