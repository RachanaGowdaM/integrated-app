/**
 * Placement Readiness Platform
 * Single Page Application Logic
 * Wrapped in window.PlacementApp for integration
 */

window.PlacementApp = (function () {
  // --- Icons (SVG strings) ---
  const Icons = {
    code: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>',
    video: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>',
    chart: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>',
    dashboard: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>',
    practice: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>',
    assessments: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
    resources: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    profile: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
  };

  // --- Analysis Logic ---
  const SkillKeywords = {
    "Core CS": ["dsa", "oop", "dbms", "os", "networks", "operating systems", "computer networks", "data structures", "algorithms"],
    "Languages": ["java", "python", "javascript", "typescript", "c", "c++", "c#", "go", "golang", "ruby"],
    "Web": ["react", "next.js", "node.js", "express", "rest", "graphql", "html", "css", "vue", "angular"],
    "Data": ["sql", "mongodb", "postgresql", "mysql", "redis", "nosql", "database"],
    "Cloud/DevOps": ["aws", "azure", "gcp", "docker", "kubernetes", "ci/cd", "linux", "cloud", "devops"],
    "Testing": ["selenium", "cypress", "playwright", "junit", "pytest", "testing", "qa"]
  };

  const AnalysisService = {
    extractSkills(text) {
      const lowerText = text.toLowerCase();
      const detected = {};

      Object.keys(SkillKeywords).forEach(category => {
        const skills = SkillKeywords[category].filter(keyword => {
          return lowerText.includes(keyword);
        });
        if (skills.length > 0) {
          detected[category] = skills;
        }
      });

      if (Object.keys(detected).length === 0) {
        detected["General"] = ["Communication", "Problem solving", "Basic coding", "Projects"];
      }

      return detected;
    },

    calculateBaseScore(jdText, company, role, detectedCategories) {
      let score = 35;
      score += Object.keys(detectedCategories).length * 5;
      if (score > 65) score = 65;

      if (company && company.length > 2) score += 10;
      if (role && role.length > 2) score += 10;
      if (jdText.length > 800) score += 10;

      return Math.min(100, score);
    },

    calculateDynamicScore(baseScore, skillConfidenceMap) {
      let score = baseScore;
      if (!skillConfidenceMap) return score;

      Object.values(skillConfidenceMap).forEach(status => {
        if (status === 'know') score += 2;
        if (status === 'practice') score -= 2;
      });

      return Math.max(0, Math.min(100, score));
    },

    generatePlan(skills) {
      const has = (keyword) => {
        for (let cat in skills) {
          if (skills[cat].some(s => s.includes(keyword))) return true;
        }
        return false;
      };

      const plan = [
        { day: "Day 1-2", focus: "Basics & Core CS", tasks: ["Revise OOP concepts", "Practice basic array/string problems", "Review Resume projects"] },
        { day: "Day 3-4", focus: "DSA & Coding", tasks: ["Solve 5 LeetCode Mediums", "Mock Coding Test", "Time Complexity Analysis"] },
        { day: "Day 5", focus: "Specialization", tasks: [] },
        { day: "Day 6", focus: "Mock Interviews", tasks: ["Behavioral Answers (STAR)", "Pair Programming Session", "System Design Basics"] },
        { day: "Day 7", focus: "Final Revision", tasks: ["Review Cheat Sheets", "Relax & sleep well"] }
      ];

      const techTasks = [];
      if (has('react') || has('javascript')) techTasks.push("React Lifecycle/Hooks revision", "JS Event Loop & Promises");
      if (has('sql') || has('dbms')) techTasks.push("SQL Joins & Indexing", "Normalization revision");
      if (has('java')) techTasks.push("Java Memory Model", "Collections Framework");
      if (has('python')) techTasks.push("Python Decorators/Generators", "Flask/Django basics");

      if (techTasks.length === 0) techTasks.push("Review technical concepts mentioned in JD", "Deep dive into your strongest project");

      plan[2].tasks = techTasks;

      return plan;
    },

    generateChecklist(skills) {
      return {
        "Round 1": ["Aptitude: Time & Work", "Aptitude: Probability", "Verbal Ability", "Logical Reasoning"],
        "Round 2": ["One LC Medium Array", "One LC Medium Tree/Graph", "Explain previous project arch", "Core CS: OS/DBMS rapid fire"],
        "Round 3": ["System Design: Rate Limiter/URL Shortener", "Deep dive into Resume", "Live coding/debugging"],
        "Round 4": ["Why this company?", "Strength/Weakness", "Salary expectations", "Questions for interviewer"]
      };
    },

    generateQuestions(skills) {
      let questions = [
        "Tell me about yourself.",
        "Explain your most challenging project.",
        "What happens when you type a URL in the browser?"
      ];

      const allSkills = Object.values(skills).flat();
      if (allSkills.some(s => s.includes('react'))) questions.push("Explain Virtual DOM vs Real DOM.", "What are React Hooks? Why use them?");
      if (allSkills.some(s => s.includes('sql'))) questions.push("Explain ACID properties.", "Left Join vs Inner Join?");
      if (allSkills.some(s => s.includes('java'))) questions.push("Explain OOPS concepts with real world examples.", "HashMap internal working?");
      if (allSkills.some(s => s.includes('python'))) questions.push("List vs Tuple in Python?", "How is memory managed in Python?");
      if (allSkills.some(s => s.includes('node'))) questions.push("Explain Event Loop in Node.js.", "Modules in Node?");

      return questions.slice(0, 10);
    },

    getCompanyProfile(companyName) {
      const lowerName = companyName.toLowerCase();
      const enterprises = ["tcs", "infosys", "wipro", "accenture", "cognizant", "capgemini", "hcl", "amazon", "google", "microsoft", "oracle", "ibm", "deloitte", "cisco", "intel"];

      let type = "Startup";
      let size = "Small (<200)";
      let focus = "Practical problem solving & Full stack depth. Expect rapid development cycles.";
      let industry = "Technology Services";

      if (enterprises.some(e => lowerName.includes(e))) {
        type = "Enterprise";
        size = "Large (2000+)";
        focus = "Data Structures, Algorithms, and Core CS Fundamentals. Scalability and process adherence.";
      }

      if (['amazon', 'google', 'microsoft', 'adobe', 'uber'].some(e => lowerName.includes(e))) industry = "Product / Big Tech";
      else if (['tcs', 'infosys', 'wipro', 'accenture'].some(e => lowerName.includes(e))) industry = "IT Services & Consulting";
      else if (['zerodha', 'razorpay', 'cred', 'flipkart', 'swiggy', 'zomato'].some(e => lowerName.includes(e))) {
        type = "Startup (Unicorn)";
        industry = "Fintech / Consumer Tech";
        size = "Mid-Large";
      }

      return { name: companyName, type, size, industry, focus };
    },

    generateRounds(profile, skills) {
      const rounds = [];
      const isEnterprise = profile.type.includes("Enterprise");
      const allSkills = Object.values(skills).flat();
      const hasWeb = allSkills.some(s => ['react', 'node', 'javascript', 'html', 'css', 'typescript'].includes(s));

      if (isEnterprise) {
        rounds.push({
          name: "Round 1: Online Assessment",
          desc: "Aptitude (Quants, Logical) + Coding (2 DSA easy-medium)",
          why: "Filters candidates on basic problem solving and logical ability at scale."
        });
        rounds.push({
          name: "Round 2: Technical Interview 1",
          desc: "Data Structures & Algorithms + Core CS (DBMS/CN/OS)",
          why: "Validates strong engineering fundamentals required for large systems."
        });
        rounds.push({
          name: "Round 3: Technical Interview 2",
          desc: hasWeb ? "Project Deep Dive + Tech Stack (React/Node) Questions" : "System Design Basics + Behavioral + Managerial",
          why: "Ensures you truly understand the technologies you claim to know."
        });
        rounds.push({
          name: "Round 4: HR Interview",
          desc: "Behavioral fit, relocation, salary negotiation",
          why: "Final culture check and logistics."
        });
      } else {
        rounds.push({
          name: "Round 1: Screening / Machine Coding",
          desc: hasWeb ? "Build a small feature (e.g. To-Do list, API) in 60-90 mins" : "Practical coding problems (not just pure DSA)",
          why: "Proves you can write working code that ships."
        });
        rounds.push({
          name: "Round 2: Technical Deep Dive",
          desc: "System Design discussion + Project Architecture + Live Debugging",
          why: "Startups need engineers who can own features end-to-end."
        });
        rounds.push({
          name: "Round 3: Culture Fit / Founder Round",
          desc: "Discussion on vision, adaptability, and ownership",
          why: "Startups assume high ownership; they need to know you care."
        });
      }
      return rounds;
    },

    formatExportText(result) {
      let text = `PLACEMENT PREP PLAN\nRole: ${result.role} @ ${result.company}\n`;
      if (result.companyProfile) {
        text += `Type: ${result.companyProfile.type} | Industry: ${result.companyProfile.industry}\nFocus: ${result.companyProfile.focus}\n`;
      }
      text += `Date: ${new Date(result.createdAt).toLocaleDateString()}\n\n`;

      text += `READINESS SCORE: ${result.displayedScore || result.readinessScore}%\n\n`;

      text += `7-DAY PREPARATION PLAN:\n`;
      result.plan.forEach(day => {
        text += `- ${day.day} (${day.focus}):\n`;
        day.tasks.forEach(task => text += `  * ${task}\n`);
      });
      text += `\n`;

      if (result.roundMapping) {
        text += `INTERVIEW ROUNDS:\n`;
        result.roundMapping.forEach(r => {
          text += `- ${r.name}: ${r.desc}\n  (Why: ${r.why})\n`;
        });
      } else {
        text += `INTERVIEW CHECKLIST:\n`;
        Object.entries(result.checklist).forEach(([round, items]) => {
          text += `- ${round}:\n`;
          items.forEach(item => text += `  * ${item}\n`);
        });
      }
      text += `\n`;

      text += `TOP 10 INTERVIEW QUESTIONS:\n`;
      result.questions.forEach((q, i) => text += `${i + 1}. ${q}\n`);

      return text;
    },
  };

  // --- Components ---

  function DashboardShell(content) {
    const navItems = [
      { label: 'Dashboard', icon: Icons.dashboard, route: 'dashboard' },
      { label: 'Job Analysis', icon: Icons.code, route: 'analysis' },
      { label: 'History', icon: Icons.chart, route: 'history' },
      { label: 'Practice', icon: Icons.practice, route: 'practice' },
      { label: 'Assessments', icon: Icons.assessments, route: 'assessments' },
      { label: 'Profile', icon: Icons.profile, route: 'profile' }
    ];

    const currentHash = window.location.hash.replace('#/placement/', '') || 'dashboard';

    const navLinks = navItems.map(item => {
      const isActive = currentHash.startsWith(item.route);
      return `
        <a href="#/placement/${item.route}" class="pp-nav-link ${isActive ? 'active' : ''}">
          <span style="margin-right:12px;">${item.icon}</span>
          ${item.label}
        </a>
      `;
    }).join('');

    return `
      <div class="pp-flex pp-h-screen pp-overflow-hidden bg-white">
        <!-- Sidebar -->
        <aside class="pp-sidebar bg-white">
          <div class="pp-sidebar-header">
            Placement Prep
          </div>
          <nav class="flex-1 py-4 flex flex-col gap-2">
            ${navLinks}
          </nav>
        </aside>

        <!-- Main Content -->
        <div class="flex-1 flex flex-col h-full pp-overflow-hidden">
          <header class="pp-top-bar">
            <h2 class="text-xl font-bold capitalize">${currentHash.split('/')[0]}</h2>
            <div class="pp-user-avatar">U</div>
          </header>
          
          <main class="flex-1 overflow-y-auto p-8" id="pp-main-content-area">
            ${content}
          </main>
        </div>
      </div>
    `;
  }

  // --- Views ---

  function DashboardView() {
    const readinessSvg = `
      <svg viewBox="0 0 36 36" class="pp-circular-chart">
        <path class="pp-circle-bg"
          d="M18 2.0845
            a 15.9155 15.9155 0 0 1 0 31.831
            a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path class="pp-circle"
          stroke-dasharray="72, 100"
          d="M18 2.0845
            a 15.9155 15.9155 0 0 1 0 31.831
            a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <text x="18" y="20.35" class="pp-percentage">72</text>
        <text x="18" y="25" class="pp-percentage-label">Readiness Score</text>
      </svg>
    `;

    return `
      <div class="pp-dashboard-grid">
        <div class="pp-card">
          <div class="pp-card-header"><h3 class="pp-card-title">Overall Readiness</h3></div>
          <div class="pp-card-content">
            ${readinessSvg}
          </div>
        </div>
        <div class="pp-card">
          <div class="pp-card-header"><h3 class="pp-card-title">Weekly Goals</h3></div>
          <div class="pp-card-content">
             <div class="flex justify-between items-center mb-2">
               <span class="text-sm font-bold">Problems Solved</span>
               <span class="text-sm text-gray-500">12/20</span>
             </div>
             <div class="pp-progress-container mb-6">
                <div class="pp-progress-bar" style="width: 60%;"></div>
             </div>
          </div>
        </div>
      </div>
    `;
  }

  function AnalysisInputView() {
    return `
      <div class="px-6 py-6 bg-white border-b border-gray-200">
        <h2 class="text-2xl font-bold mb-2">Job Analysis</h2>
        <p class="text-gray-500">Paste a JD to generate a tailored prep plan.</p>
      </div>
      <div class="p-8">
        <div class="pp-card p-6" style="max-width: 800px; margin: 0 auto;">
          <form id="pp-analysis-form">
            <div class="mb-4">
              <label class="block text-sm font-bold mb-2">Company Name</label>
              <input type="text" name="company" class="w-full p-2 border rounded" placeholder="e.g. Google" required>
            </div>
            <div class="mb-4">
              <label class="block text-sm font-bold mb-2">Role</label>
              <input type="text" name="role" class="w-full p-2 border rounded" placeholder="e.g. Frontend Engineer" required>
            </div>
            <div class="mb-6">
              <label class="block text-sm font-bold mb-2">Job Description</label>
              <textarea name="jdText" id="jd-input" class="w-full p-2 border rounded" rows="8" placeholder="Paste JD here..." required></textarea>
            </div>
            <button type="submit" id="pp-analyze-btn" class="pp-btn pp-btn-primary w-full">Analyze Job</button>
          </form>
        </div>
      </div>
    `;
  }

  function HistoryView() {
    let history = [];
    try {
      history = JSON.parse(localStorage.getItem('placement_history') || '[]');
    } catch (e) {
      history = [];
    }

    if (history.length === 0) {
      return `
        <div class="p-12 text-center">
          <h2 class="text-2xl font-bold mb-4">No History Yet</h2>
          <p class="text-gray-500 mb-6">Analyze your first job description to get started.</p>
          <a href="#/placement/analysis" class="pp-btn pp-btn-primary">Start Analysis</a>
        </div>
      `;
    }

    const list = history.map(h => `
      <div class="pp-card mb-4 hover:shadow-lg transition cursor-pointer" onclick="location.hash='#/placement/results/${h.id}'">
        <div class="pp-card-content flex justify-between items-center">
          <div>
            <h3 class="font-bold text-lg">${h.role || 'Unknown Role'} @ ${h.company || 'Unknown Company'}</h3>
            <div class="text-sm text-gray-500">${new Date(h.createdAt).toLocaleDateString()}</div>
          </div>
          <div class="flex items-center gap-4">
            <div class="text-2xl font-bold text-indigo-600">${h.finalScore || h.readinessScore || 0}%</div>
            <span class="text-gray-500">→</span>
          </div>
        </div>
      </div>
    `).join('');

    return `
      <div class="p-8">
        <h2 class="text-2xl font-bold mb-6">Analysis History</h2>
        ${list}
      </div>
    `;
  }

  function ResultsView(id) {
    const history = JSON.parse(localStorage.getItem('placement_history') || '[]');
    const result = history.find(h => h.id === id);
    if (!result) return '<div class="p-8">Result not found.</div>';

    // Simplified result view for brevity in refactor
    return `
        <div class="p-8">
            <h1 class="text-3xl font-bold mb-4">${result.role} at ${result.company}</h1>
            <div class="pp-card mb-6">
                <div class="pp-card-content">
                    <h2 class="text-xl font-bold">Preparation Plan</h2>
                    <pre class="bg-gray-50 p-4 rounded mt-4" style="white-space: pre-wrap;">${AnalysisService.formatExportText(result)}</pre>
                </div>
            </div>
            <a href="#/placement/history" class="pp-btn pp-btn-primary">Back to History</a>
        </div>
     `;
  }

  function PlaceholderView(title) {
    return `
      <div class="bg-white p-12 rounded shadow text-center border border-gray-200">
        <h2 class="text-2xl font-bold mb-4">${title}</h2>
        <p class="text-gray-500">This module is under construction.</p>
      </div>
    `;
  }

  // --- Router Logic ---

  const routes = {
    'dashboard': () => DashboardShell(DashboardView()),
    'analysis': () => DashboardShell(AnalysisInputView()),
    'results': (id) => DashboardShell(ResultsView(id)),
    'history': () => DashboardShell(HistoryView()),
    'practice': () => DashboardShell(PlaceholderView('Practice Module')),
    'assessments': () => DashboardShell(PlaceholderView('Assessments Module')),
    'profile': () => DashboardShell(PlaceholderView('User Profile'))
  };

  function init(container) {
    // Initial render based on hash
    handleRoute(window.location.hash);
  }

  function handleRoute(hash) {
    const container = document.getElementById('app-main');
    if (!container) return;

    // Expected hash format: #/placement/route/param
    const cleanHash = hash.replace('#/placement/', '');
    const parts = cleanHash.split('/');
    const routeName = parts[0] || 'dashboard';
    const param = parts[1];

    const viewFn = routes[routeName] || routes['dashboard'];
    container.innerHTML = viewFn(param);

    // Attach Listeners
    if (routeName === 'analysis') {
      const form = document.getElementById('pp-analysis-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const formData = new FormData(form);
          const result = {
            id: Date.now().toString(),
            createdAt: Date.now(),
            company: formData.get('company'),
            role: formData.get('role'),
            jdText: formData.get('jdText'),
            // simplified extraction for demo
            extractedSkills: {},
            plan: [],
            questions: [],
            checklist: [],
            finalScore: 50
          };

          // Use full logic if available, here simplified for stability
          const fullSkills = AnalysisService.extractSkills(result.jdText);
          result.extractedSkills = fullSkills;
          result.plan = AnalysisService.generatePlan(fullSkills);

          const history = JSON.parse(localStorage.getItem('placement_history') || '[]');
          history.unshift(result);
          localStorage.setItem('placement_history', JSON.stringify(history));

          window.location.hash = `#/placement/results/${result.id}`;
        });
      }
    }
  }

  return {
    init,
    handleRoute
  };

})();
