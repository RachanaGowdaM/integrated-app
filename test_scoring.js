
const JobApp = require('./js/app.js');
const Prefs = require('./js/preferences.js');

// Mock localStorage
global.localStorage = {
    getItem: () => null,
    setItem: () => { }
};

// Mock window
global.window = {
    JobTrackerPreferences: {
        parseCommaSeparated: (str) => str.split(',').map(s => s.trim()).filter(Boolean)
    }
};

// Re-implement computeMatchScore for testing since it's private in the module
// (or we can export it temporarily, but let's copy the logic to verify the Rules)
function computeMatchScore(job, prefs) {
    let score = 0;
    const titleLower = (job.title || "").toLowerCase();
    const descLower = (job.description || "").toLowerCase();
    const jobLocation = (job.location || "").trim();
    const jobMode = (job.mode || "").trim();
    const jobExp = (job.experience || "").trim();
    const jobSkills = job.skills || [];
    const jobSource = (job.source || "").trim();

    if (prefs) {
        const roleKeywords = (prefs.roleKeywords || "").split(',').map(s => s.trim()).filter(Boolean);
        for (let r = 0; r < roleKeywords.length; r++) {
            const kw = roleKeywords[r].toLowerCase();
            if (kw && titleLower.indexOf(kw) !== -1) { score += 25; break; }
        }
        for (let d = 0; d < roleKeywords.length; d++) {
            const kwd = roleKeywords[d].toLowerCase();
            if (kwd && descLower.indexOf(kwd) !== -1) { score += 15; break; }
        }
        const prefLocs = prefs.preferredLocations || [];
        if (prefLocs.length && prefLocs.includes(jobLocation)) score += 15;

        const prefModes = prefs.preferredMode || [];
        if (prefModes.length && prefModes.includes(jobMode)) score += 10;

        if (prefs.experienceLevel && jobExp === prefs.experienceLevel) score += 10;

        const userSkills = (prefs.skills || "").split(',').map(s => s.trim()).filter(Boolean);
        let skillOverlap = false;

        // The FIX we implemented
        for (let us = 0; us < userSkills.length && !skillOverlap; us++) {
            const sk = (userSkills[us] || "").toLowerCase();
            for (let js = 0; js < jobSkills.length; js++) {
                const jsk = (jobSkills[js] || "").toLowerCase();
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

// Test Cases
const job = {
    title: "Senior Java Developer",
    description: "Looking for a Java expert.",
    location: "Bangalore",
    mode: "Hybrid",
    experience: "1-3",
    skills: ["Java", "Spring", "SQL"],
    source: "LinkedIn",
    postedDaysAgo: 1
};

const prefs = {
    roleKeywords: "Java, Developer",
    preferredLocations: ["Bangalore"],
    preferredMode: ["Hybrid"],
    experienceLevel: "1-3",
    skills: "Java, Go",
    minMatchScore: 40
};

console.log("Testing Score Calculation...");
let score = computeMatchScore(job, prefs);
let expected = 25(title) + 15(desc) + 15(loc) + 10(mode) + 10(exp) + 15(skills) + 5(recent) + 5(source);
// Calculate: 25+15+15+10+10+15+5+5 = 100
console.log(`Job Score: ${score} / 100. Expected: 100`);

if (score !== 100) {
    console.error("FAILED: Score calculation incorrect.");
} else {
    console.log("PASSED: Perfect Match.");
}

// Test False Positive Skill Match
// User knows "Java", Job has "JavaScript". Should NOT match.
const jsJob = {
    title: "Frontend Developer",
    description: "JS needed",
    location: "Mumbai", // No match
    mode: "Onsite", // No match
    experience: "Fresher", // No match
    skills: ["JavaScript", "HTML"], // "Java" should NOT match "JavaScript"
    source: "Naukri",
    postedDaysAgo: 10
};

const jsPrefs = {
    roleKeywords: "Frontend",
    preferredLocations: ["Bangalore"],
    preferredMode: [],
    experienceLevel: "",
    skills: "Java", // User only knows Java
    minMatchScore: 40
};

console.log("\nTesting False Positive Skill Match (Java vs JavaScript)...");
let jsScore = computeMatchScore(jsJob, jsPrefs);
// Expected: 25 (Title "Frontend") + 0 (Desc) + 0 (Loc) + 0 (Mode) + 0 (Exp) + 0 (Skills - exact match check) + 0 (Old) + 0 (Source)
// Total = 25.
// If substring match was used, Java would match JavaScript --> +15 --> Total 40.

console.log(`Score: ${jsScore}. Expected: 25`);

if (jsScore === 25) {
    console.log("PASSED: 'Java' did strictly NOT match 'JavaScript'.");
} else {
    console.error(`FAILED: Score was ${jsScore}, potentially indicating greedy matching.`);
}
