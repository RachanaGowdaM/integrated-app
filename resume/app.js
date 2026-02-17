/**
 * AI Resume Builder (Functional Prototype)
 * Standalone module for the resume builder feature.
 */

window.ResumeApp = (function () {

    // --- State Management ---
    const STORAGE_KEY = 'resumeBuilderData';

    const DEFAULT_DATA = {
        template: 'modern', // 'modern' | 'classic' | 'minimal'
        themeColor: '#4f46e5', // Default Indigo/Teal like
        personal: {
            name: "Alex Dev",
            email: "alex@example.com",
            phone: "+1 555 0123",
            location: "San Francisco, CA",
            linkedin: "linkedin.com/in/alexdev",
            github: "github.com/alexdev"
        },
        summary: "Full Stack Developer with 5 years of experience building scalable web applications. Passionate about AI and clean code.",
        education: [
            { school: "Tech University", degree: "BS Computer Science", year: "2020" }
        ],
        experience: [
            { company: "Tech Corp", role: "Senior Developer", duration: "2022 - Present", details: "Led team of 5 developers. Improved performance by 40%." },
            { company: "Startup Inc", role: "Frontend Dev", duration: "2020 - 2022", details: "Built main product dashboard using React." }
        ],
        projects: [
            {
                name: "AI Resume Builder",
                details: "Built a resume builder using Vanilla JS and Tailwind.",
                techStack: "JavaScript, Tailwind",
                liveUrl: "https://demo.com",
                githubUrl: "https://github.com/user/repo"
            }
        ],
        skills: {
            technical: ["JavaScript", "React", "Node.js", "Python", "AWS"],
            soft: ["Leadership", "Communication"],
            tools: ["Git", "Docker", "VS Code"]
        }
    };

    function getData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return JSON.parse(JSON.stringify(DEFAULT_DATA));

        const data = JSON.parse(stored);
        if (!data.template) data.template = 'modern';

        // Migration: Legacy string skills -> object
        if (typeof data.skills === 'string') {
            const legacy = data.skills.split(',').map(s => s.trim()).filter(s => s);
            data.skills = {
                technical: legacy,
                soft: [],
                tools: []
            };
        }
        // Fallback if null
        if (!data.skills || Array.isArray(data.skills)) {
            data.skills = { technical: [], soft: [], tools: [] };
        }

        // Migration: Projects fields
        if (data.projects) {
            data.projects = data.projects.map(p => ({
                ...p,
                techStack: p.techStack || "",
                liveUrl: p.liveUrl || "",
                githubUrl: p.githubUrl || ""
            }));
        }

        return data;
    }

    function saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        renderScore();
        renderPreview();
    }

    function updateField(section, key, value, index = null) {
        const data = getData();
        if (section === 'personal' || section === 'summary') {
            if (key) {
                data[section] = data[section] || {};
                data[section][key] = value;
            } else {
                data[section] = value;
            }
        } else if (section === 'skills') {
            // Handled by specific skill functions, but added directly here for 'techStack' in projects if reused
            // Actually 'skills' is now object, updateField not used for it directly anymore except maybe legacy
        } else {
            // Arrays (education, experience, projects)
            if (index !== null) {
                data[section][index][key] = value;
            }
        }
        saveData(data);

        // Dynamic Guidance Check
        if (key === 'details') {
            checkGuidance(value, `guidance-${section}-${index}`);
        }
    }

    function setTemplate(templateName) {
        const data = getData();
        data.template = templateName;
        saveData(data);
        // Force full re-render of builder to update active button state if needed
        renderBuilderInputs();
    }

    function addItem(section) {
        const data = getData();
        data[section] = data[section] || [];
        data[section].push({});
        saveData(data);
        renderBuilderInputs();
    }

    function removeItem(section, index) {
        const data = getData();
        if (data[section]) {
            data[section].splice(index, 1);
            saveData(data);
            renderBuilderInputs();
        }
    }

    // --- Skills Logic ---
    function addSkill(category, skillName) {
        if (!skillName || !skillName.trim()) return;
        const data = getData();
        data.skills[category] = data.skills[category] || [];
        if (!data.skills[category].includes(skillName.trim())) {
            data.skills[category].push(skillName.trim());
            saveData(data);
            renderBuilderInputs();
        }
    }

    function removeSkill(category, index) {
        const data = getData();
        if (data.skills[category]) {
            data.skills[category].splice(index, 1);
            saveData(data);
            renderBuilderInputs();
        }
    }

    function suggestSkills() {
        const btn = document.getElementById('suggest-skills-btn');
        if (btn) {
            btn.innerHTML = '✨ Loading...';
            btn.disabled = true;
        }

        setTimeout(() => {
            const data = getData();
            data.skills = {
                technical: ["TypeScript", "React", "Node.js", "PostgreSQL", "GraphQL"],
                soft: ["Team Leadership", "Problem Solving"],
                tools: ["Git", "Docker", "AWS"]
            };
            saveData(data);
            renderBuilderInputs();
        }, 1000);
    }

    function loadSampleData() {
        if (confirm("Load sample data? This will overwrite current changes.")) {
            saveData(DEFAULT_DATA);
            renderBuilderInputs();
            renderScore();
            renderPreview();
        }
    }

    // --- Guidance Logic ---
    function checkGuidance(text, elementId) {
        const el = document.getElementById(elementId);
        if (!el) return;

        const actionVerbs = ['Built', 'Developed', 'Designed', 'Implemented', 'Led', 'Improved', 'Created', 'Optimized', 'Automated', 'Managed', 'Engineered'];
        const hasNumber = /\d+%|\d+x|\$\d+|\d+k/i.test(text);

        const lines = text.split('\n').filter(l => l.trim().length > 0);
        let msg = '';

        if (lines.length > 0) {
            const firstWord = lines[lines.length - 1].trim().split(' ')[0];
            // Simple check: is first letter capital and in list?
            const isActionVerb = actionVerbs.some(v => firstWord.toLowerCase() === v.toLowerCase());

            if (!isActionVerb) msg += '💡 Tip: Start with a strong action verb (e.g. Built, Led). ';
            if (!hasNumber) msg += '💡 Tip: Add measurable impact (numbers).';
        }

        el.innerHTML = msg ? `<span class="text-orange-600 text-xs font-medium animate-pulse">${msg}</span>` : '';
    }

    // --- ATS Scoring Engine ---
    function calculateScore(data) {
        let score = 0;
        const suggestions = [];
        const improvements = [];
        const p = data.personal || {};

        // 1. Basics (20 pts)
        if (p.name) score += 10;
        else suggestions.push("Add your full name (+10)");

        if (p.email) score += 10;
        else suggestions.push("Add email address (+10)");

        // 2. Contact Details (15 pts)
        if (p.phone) score += 5;
        else improvements.push({ priority: 1, text: "Add phone number (+5)" });

        if ((p.linkedin || "").includes('linkedin.com')) score += 5;
        else improvements.push({ priority: 2, text: "Add LinkedIn profile (+5)" });

        if ((p.github || "").includes('github.com')) score += 5;
        else improvements.push({ priority: 3, text: "Add GitHub profile (+5)" });

        // 3. Summary (20 pts)
        const summary = data.summary || "";
        if (summary.length > 50) score += 10;
        else suggestions.push("Expand summary to > 50 chars (+10)");

        const actionVerbs = ['built', 'led', 'designed', 'developed', 'managed', 'created', 'implemented', 'optimized', 'engineered', 'launched'];
        const hasActionVerb = actionVerbs.some(v => summary.toLowerCase().includes(v));
        if (hasActionVerb) score += 10;
        else improvements.push({ priority: 2, text: "Use action verbs in summary (e.g., Built, Led) (+10)" });

        // 4. Experience (15 pts)
        if (data.experience && data.experience.length >= 1) score += 15;
        else suggestions.push("Add at least 1 work experience (+15)");

        // 5. Education (10 pts)
        if (data.education && data.education.length >= 1) score += 10;
        else suggestions.push("Add education details (+10)");

        // 6. Skills (10 pts)
        const sk = data.skills || {};
        const skillCount = (sk.technical?.length || 0) + (sk.soft?.length || 0) + (sk.tools?.length || 0);
        if (skillCount >= 5) score += 10;
        else suggestions.push(`Add 5+ skills (current: ${skillCount}) (+10)`);

        // 7. Projects (10 pts)
        if (data.projects && data.projects.length >= 1) score += 10;
        else suggestions.push("Add at least 1 project (+10)");

        return { score: Math.min(score, 100), suggestions, improvements };
    }


    // --- Components ---

    function Nav() {
        return `
            <nav class="bg-gray-900 text-white h-14 flex items-center justify-between px-6 shadow-md z-50 sticky top-0">
                <div class="font-bold text-lg tracking-tight">AI Resume Builder v3</div>
                <div class="flex gap-1 bg-gray-800 p-1 rounded-lg">
                    <a href="#/resume" class="px-4 py-1.5 rounded text-sm hover:bg-gray-700 transition">Home</a>
                    <a href="#/resume/builder" class="px-4 py-1.5 rounded text-sm bg-indigo-600 font-bold transition shadow">Builder</a>
                    <a href="#/resume/preview" class="px-4 py-1.5 rounded text-sm hover:bg-gray-700 transition">Preview</a>
                    <a href="#/resume/proof" class="px-4 py-1.5 rounded text-sm hover:bg-gray-700 transition">Proof</a>
                </div>
            </nav>
        `;
    }

    // 1. Home View
    function HomeView() {
        return `
            ${Nav()}
            <div class="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center bg-gray-50 text-center px-4">
                <h1 class="text-6xl font-extrabold text-gray-900 mb-6 tracking-tight">
                    Build a Resume <br>
                    <span class="text-indigo-600">That Gets Read.</span>
                </h1>
                <p class="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                    Clean, ATS-friendly, and professionally designed. 
                    Create your resume in minutes with our focused builder.
                </p>
                <div class="flex gap-4">
                    <a href="#/resume/builder" class="px-8 py-4 bg-gray-900 text-white font-bold rounded-lg text-lg hover:bg-gray-800 shadow-xl transition transform hover:-translate-y-1">
                        Start Building
                    </a>
                    <button onclick="window.ResumeApp.loadSampleData(); location.hash='#/resume/builder'" class="px-8 py-4 bg-white text-gray-900 border border-gray-300 font-bold rounded-lg text-lg hover:bg-gray-50 transition">
                        Load Sample Data
                    </button>
                </div>
            </div>
        `;
    }

    // 2. Builder View
    function BuilderView() {
        return `
            ${Nav()}
            <div class="h-[calc(100vh-3.5rem)] flex overflow-hidden">
                <!-- Left: Form Input -->
                <div class="w-1/2 overflow-y-auto bg-white border-r border-gray-200 p-8" id="builder-inputs">
                    <!-- Injected via renderBuilderInputs -->
                </div>

                <!-- Right: Live Preview -->
                <div class="w-1/2 bg-gray-100 p-8 overflow-y-auto relative flex justify-center">
                    
                    <!-- Score Overlay -->
                    <div id="ats-score-panel" class="absolute top-4 right-8 z-10 w-72">
                         <!-- Injected via renderScore -->
                    </div>

                    <div id="live-resume-preview" class="w-[210mm] min-h-[297mm] bg-white shadow-2xl p-[15mm] transform origin-top scale-90 mt-12">
                        <!-- Injected via renderPreview -->
                    </div>
                </div>
            </div>
        `;
    }

    // --- Export & Validation ---

    function setTheme(color) {
        const data = getData();
        data.themeColor = color;
        saveData(data);
        renderPreview();
    }

    function initiateExport(type) {
        if (type === 'print') {
            // Show toast
            const toast = document.createElement('div');
            toast.className = 'fixed bottom-4 right-4 bg-gray-900 text-white px-6 py-3 rounded shadow-xl transform translate-y-10 opacity-0 transition-all duration-300 z-50 flex items-center gap-3';
            toast.innerHTML = `
                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <div class="font-bold">PDF export ready!</div>
                <div class="text-sm text-gray-400">Check your downloads.</div>
            `;
            document.body.appendChild(toast);

            // Animate in
            requestAnimationFrame(() => {
                toast.classList.remove('translate-y-10', 'opacity-0');
            });

            // Remove
            setTimeout(() => {
                toast.classList.add('translate-y-10', 'opacity-0');
                setTimeout(() => toast.remove(), 300);
            }, 3000);

            // Actual print triggers after a slight delay to allow toast to render (though print blocks JS, so toast shows before/after)
            setTimeout(() => window.print(), 100);

        } else if (type === 'copy') {
            copyAsText();
        }
    }

    function copyAsText() {
        const data = getData();
        let text = `${data.personal.name || 'Name'}\n`;
        text += `${data.personal.email || ''} | ${data.personal.phone || ''} | ${data.personal.linkedin || ''}\n\n`;

        if (data.summary) {
            text += `SUMMARY\n${data.summary}\n\n`;
        }

        if (data.experience && data.experience.length > 0) {
            text += `EXPERIENCE\n`;
            data.experience.forEach(exp => {
                text += `${exp.role} at ${exp.company} (${exp.duration})\n`;
                text += `- ${exp.details.replace(/\n/g, '\n- ')}\n\n`;
            });
        }

        if (data.education && data.education.length > 0) {
            text += `EDUCATION\n`;
            data.education.forEach(edu => {
                text += `${edu.school} - ${edu.degree} (${edu.year})\n`;
            });
            text += `\n`;
        }

        if (data.projects && data.projects.length > 0) {
            text += `PROJECTS\n`;
            data.projects.forEach(proj => {
                text += `${proj.name}\n- ${proj.details.replace(/\n/g, '\n- ')}\n\n`;
            });
        }

        if (data.skills) {
            const skills = data.skills;
            if (skills.technical && skills.technical.length) text += `TECHNICAL SKILLS: ${skills.technical.join(', ')}\n`;
            if (skills.tools && skills.tools.length) text += `TOOLS: ${skills.tools.join(', ')}\n`;
            if (skills.soft && skills.soft.length) text += `SOFT SKILLS: ${skills.soft.join(', ')}\n`;
        }

        navigator.clipboard.writeText(text).then(() => {
            alert("Resume copied to clipboard!");
        }).catch(err => {
            console.error('Failed to copy: ', err);
            alert("Failed to copy to clipboard");
        });
    }

    // 3. Preview View (Print Friendly)
    function PreviewView() {
        return `

            <div class="print:m-0 bg-white min-h-screen">
                <style>
                    @media print {
                        @page { margin: 0; size: auto; }
                        body { background: white; }
                        .no-print { display: none !important; }
                        #full-resume-preview { 
                            box-shadow: none !important; 
                            margin: 0 !important; 
                            width: 100% !important; 
                            max-width: none !important; 
                            padding: 10mm !important;
                        }
                    }
                </style>
                
                <!-- Controls Header (No Print) -->
                <div class="no-print bg-white border-b sticky top-0 z-20 shadow-sm p-4">
                    <div class="max-w-5xl mx-auto flex flex-col gap-4">
                        
                        <!-- Top Row: Templates & Actions -->
                        <div class="flex justify-between items-start">
                            <div>
                                <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Choose Template</h3>
                                <div class="flex gap-4">
                                    ${['modern', 'classic', 'minimal'].map(tpl => `
                                        <button onclick="window.ResumeApp.setTemplate('${tpl}')" class="group relative flex flex-col gap-2 items-center">
                                            <div class="w-24 h-32 border-2 rounded transition-all overflow-hidden bg-gray-50 ${data.template === tpl ? 'border-indigo-600 ring-2 ring-indigo-100' : 'border-gray-200 hover:border-gray-300'}">
                                                <!-- Mockup Sketches -->
                                                ${tpl === 'modern' ? `
                                                    <div class="h-full w-full flex">
                                                        <div class="w-1/3 bg-gray-200 h-full"></div>
                                                        <div class="w-2/3 h-full p-1 space-y-1">
                                                            <div class="w-3/4 h-2 bg-gray-300 rounded"></div>
                                                            <div class="w-full h-1 bg-gray-200 rounded"></div>
                                                            <div class="w-full h-1 bg-gray-200 rounded"></div>
                                                        </div>
                                                    </div>
                                                ` : tpl === 'classic' ? `
                                                    <div class="h-full w-full p-2 flex flex-col items-center space-y-2">
                                                        <div class="w-1/2 h-2 bg-gray-300 mb-1"></div>
                                                        <div class="w-full h-[1px] bg-gray-300"></div>
                                                        <div class="w-full h-1 bg-gray-200"></div>
                                                        <div class="w-full h-1 bg-gray-200"></div>
                                                    </div>
                                                ` : `
                                                    <div class="h-full w-full p-2 space-y-2">
                                                        <div class="w-1/2 h-4 bg-gray-200 mb-2"></div>
                                                        <div class="w-full h-1 bg-gray-100"></div>
                                                        <div class="w-full h-1 bg-gray-100"></div>
                                                    </div>
                                                `}
                                            </div>
                                            <span class="text-xs font-medium ${data.template === tpl ? 'text-indigo-600' : 'text-gray-500'} capitalize">${tpl}</span>
                                            ${data.template === tpl ? `<div class="absolute -top-2 -right-2 bg-indigo-600 text-white rounded-full p-0.5 shadow-sm"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg></div>` : ''}
                                        </button>
                                    `).join('')}
                                </div>
                            </div>

                            <div class="flex flex-col items-end gap-2">
                                <div class="flex gap-2">
                                    <button onclick="window.ResumeApp.initiateExport('copy')" class="px-4 py-2 bg-white text-gray-700 font-bold rounded hover:bg-gray-50 border text-sm transition">
                                        Copy Text
                                    </button>
                                    <button onclick="window.ResumeApp.initiateExport('print')" class="px-6 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-500 shadow-lg text-sm transition flex items-center gap-2">
                                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                        Download PDF
                                    </button>
                                </div>
                                <a href="#/resume/builder" class="text-xs text-gray-500 hover:text-indigo-600 font-medium flex items-center gap-1">
                                    <span>← Back to Editor</span>
                                </a>
                            </div>
                        </div>

                        <!-- Bottom Row: Colors -->
                        <div>
                            <h3 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Accent Color</h3>
                            <div class="flex gap-3">
                                ${[
                { name: 'Teal', value: '#0d9488' }, // Tailwind Teal 600
                { name: 'Navy', value: '#1e3a8a' }, // Tailwind Blue 900
                { name: 'Burgundy', value: '#881337' }, // Tailwind Rose 900
                { name: 'Forest', value: '#15803d' }, // Tailwind Green 700
                { name: 'Charcoal', value: '#374151' } // Tailwind Gray 700
            ].map(c => `
                                    <button onclick="window.ResumeApp.setTheme('${c.value}')" class="w-8 h-8 rounded-full border-2 transition transform hover:scale-110 flex items-center justify-center ${data.themeColor === c.value ? 'border-gray-900 shadow-sm scale-110' : 'border-transparent'}" style="background-color: ${c.value}" title="${c.name}">
                                        ${data.themeColor === c.value ? `<svg class="w-4 h-4 text-white drop-shadow-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>` : ''}
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <div id="full-resume-preview" class="max-w-[210mm] mx-auto p-[15mm] min-h-screen">
                    <!-- Content injected -->
                </div>
            </div>
        `;
    }

    // 4. Proof View
    function ProofView() {
        return `
            ${Nav()}
            <div class="flex items-center justify-center h-[calc(100vh-3.5rem)] bg-gray-50">
                <div class="text-center p-12 bg-white rounded-xl shadow-xl border">
                    <div class="mb-6 text-6xl">✨</div>
                    <h2 class="text-2xl font-bold mb-4">Proof of Work</h2>
                    <p class="text-gray-600 mb-8 max-w-md">
                        This route exists to demonstrate the routing structure for the assignment.
                        In a real app, this would be the final submission checklist.
                    </p>
                    <a href="#/resume/builder" class="text-indigo-600 font-bold hover:underline">Return to Builder</a>
                </div>
            </div>
        `;
    }

    // --- Render Logic ---

    function renderScore() {
        const container = document.getElementById('ats-score-panel');
        if (!container) return;

        const data = getData();
        const { score, suggestions, improvements } = calculateScore(data);

        // Color Logic
        let color = '#ef4444'; // Red (0-40)
        let label = 'Needs Work';
        if (score > 70) { color = '#10b981'; label = 'Strong Resume'; } // Green
        else if (score > 40) { color = '#f59e0b'; label = 'Getting There'; } // Amber

        // SVG Config
        const radius = 30;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (score / 100) * circumference;

        container.innerHTML = `
            <div class="bg-white p-6 rounded-lg shadow-xl border border-gray-100 transition-all hover:shadow-2xl">
                <div class="flex items-center gap-4 mb-4">
                    <!-- Circular Progress -->
                    <div class="relative w-20 h-20">
                        <svg class="w-full h-full transform -rotate-90">
                            <circle cx="40" cy="40" r="${radius}" stroke="#e5e7eb" stroke-width="6" fill="transparent" />
                            <circle cx="40" cy="40" r="${radius}" stroke="${color}" stroke-width="6" fill="transparent" 
                                stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"
                                class="transition-all duration-1000 ease-out" />
                        </svg>
                        <div class="absolute inset-0 flex flex-col items-center justify-center">
                            <span class="text-xl font-bold" style="color: ${color}">${score}</span>
                            <span class="text-[9px] uppercase font-bold text-gray-400">Score</span>
                        </div>
                    </div>

                    <div>
                        <h4 class="font-bold text-gray-800 text-lg">${label}</h4>
                        <p class="text-xs text-gray-400">ATS Readiness</p>
                    </div>
                </div>

                <!-- Suggestions -->
                ${(suggestions.length > 0 || improvements.length > 0) ? `
                    <div class="border-t pt-3">
                        <h5 class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">To Improve:</h5>
                        <ul class="space-y-2 max-h-40 overflow-y-auto pr-1 custom-scrollbar">
                            ${[...suggestions, ...improvements.map(i => i.text)].slice(0, 4).map(text => `
                                <li class="flex items-start gap-2 text-xs text-gray-600">
                                    <span class="text-red-400 font-bold mt-0.5">•</span> ${text}
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                ` : `
                    <div class="text-green-600 bg-green-50 p-2 rounded text-xs font-bold text-center border border-green-100">
                        ✨ Excellent! Your resume is ready.
                    </div>
                `}
            </div>
            
            <style>
                .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
            </style>
        `;
    }

    function renderBuilderInputs() {
        const container = document.getElementById('builder-inputs');
        if (!container) return;

        const data = getData();

        let html = `
            <div class="flex justify-between items-center mb-8">
                 <h2 class="text-2xl font-bold">Editor</h2>
                 <div class="flex gap-2">
                    <button onclick="window.ResumeApp.setTemplate('modern')" class="text-xs border px-2 py-1 rounded ${data.template === 'modern' ? 'bg-gray-800 text-white' : ''}">Modern</button>
                    <button onclick="window.ResumeApp.setTemplate('classic')" class="text-xs border px-2 py-1 rounded ${data.template === 'classic' ? 'bg-gray-800 text-white' : ''}">Classic</button>
                    <button onclick="window.ResumeApp.setTemplate('minimal')" class="text-xs border px-2 py-1 rounded ${data.template === 'minimal' ? 'bg-gray-800 text-white' : ''}">Minimal</button>
                 </div>
            </div>
        `;

        // Personal
        html += `
            <section class="mb-8 border-b pb-8">
                <h3 class="font-bold text-gray-700 uppercase text-xs mb-4">Personal Info</h3>
                <div class="grid grid-cols-2 gap-4">
                    <input class="input" placeholder="Full Name" value="${data.personal.name || ''}" oninput="window.ResumeApp.updateField('personal', 'name', this.value)">
                    <input class="input" placeholder="Job Title" value="${data.personal.title || ''}" oninput="window.ResumeApp.updateField('personal', 'title', this.value)">
                    <input class="input" placeholder="Email" value="${data.personal.email || ''}" oninput="window.ResumeApp.updateField('personal', 'email', this.value)">
                    <input class="input" placeholder="Phone" value="${data.personal.phone || ''}" oninput="window.ResumeApp.updateField('personal', 'phone', this.value)">
                    <input class="input" placeholder="Location" value="${data.personal.location || ''}" oninput="window.ResumeApp.updateField('personal', 'location', this.value)">
                    <input class="input" placeholder="LinkedIn" value="${data.personal.linkedin || ''}" oninput="window.ResumeApp.updateField('personal', 'linkedin', this.value)">
                </div>
            </section>
        `;

        // Summary
        html += `
            <section class="mb-8 border-b pb-8">
                <h3 class="font-bold text-gray-700 uppercase text-xs mb-4">Summary</h3>
                <textarea class="input w-full" rows="4" placeholder="Professional Summary..." oninput="window.ResumeApp.updateField('summary', null, this.value)">${data.summary || ''}</textarea>
            </section>
        `;

        // Experience
        html += `
             <section class="mb-8 border-b pb-8">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-bold text-gray-700 uppercase text-xs">Experience</h3>
                    <button onclick="window.ResumeApp.addItem('experience')" class="text-xs text-indigo-600 font-bold hover:underline">+ Add</button>
                </div>
                ${(data.experience || []).map((exp, i) => `
                    <div class="bg-gray-50 p-4 rounded mb-4 relative group">
                        <button onclick="window.ResumeApp.removeItem('experience', ${i})" class="absolute top-2 right-2 text-red-400 hover:text-red-600 hidden group-hover:block">×</button>
                        <div class="grid grid-cols-2 gap-2 mb-2">
                            <input class="input bg-white" placeholder="Company" value="${exp.company || ''}" oninput="window.ResumeApp.updateField('experience', 'company', this.value, ${i})">
                            <input class="input bg-white" placeholder="Role" value="${exp.role || ''}" oninput="window.ResumeApp.updateField('experience', 'role', this.value, ${i})">
                        </div>
                        <input class="input bg-white w-full mb-2" placeholder="Duration (e.g. 2022 - Present)" value="${exp.duration || ''}" oninput="window.ResumeApp.updateField('experience', 'duration', this.value, ${i})">
                         <textarea class="input bg-white w-full" rows="3" placeholder="Details (achievements, tasks)..." oninput="window.ResumeApp.updateField('experience', 'details', this.value, ${i})">${exp.details || ''}</textarea>
                         <div id="guidance-experience-${i}" class="mt-1 h-4"></div>
                    </div>
                `).join('')}
             </section>
        `;

        // Education
        html += `
             <section class="mb-8 border-b pb-8">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-bold text-gray-700 uppercase text-xs">Education</h3>
                    <button onclick="window.ResumeApp.addItem('education')" class="text-xs text-indigo-600 font-bold hover:underline">+ Add</button>
                </div>
                ${(data.education || []).map((edu, i) => `
                    <div class="bg-gray-50 p-4 rounded mb-4 relative group">
                        <button onclick="window.ResumeApp.removeItem('education', ${i})" class="absolute top-2 right-2 text-red-400 hover:text-red-600 hidden group-hover:block">×</button>
                        <div class="grid grid-cols-2 gap-2 mb-2">
                            <input class="input bg-white" placeholder="School" value="${edu.school || ''}" oninput="window.ResumeApp.updateField('education', 'school', this.value, ${i})">
                            <input class="input bg-white" placeholder="Degree" value="${edu.degree || ''}" oninput="window.ResumeApp.updateField('education', 'degree', this.value, ${i})">
                        </div>
                        <input class="input bg-white w-full" placeholder="Year" value="${edu.year || ''}" oninput="window.ResumeApp.updateField('education', 'year', this.value, ${i})">
                    </div>
                `).join('')}
             </section>
        `;

        // Projects Section
        html += `
             <section class="mb-8 border-b pb-8">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="font-bold text-gray-700 uppercase text-xs">Projects</h3>
                    <button onclick="window.ResumeApp.addItem('projects')" class="text-xs text-indigo-600 font-bold hover:underline">+ Add</button>
                </div>
                ${(data.projects || []).map((proj, i) => `
                    <div class="bg-gray-50 p-4 rounded mb-4 relative group border border-gray-200">
                        <button onclick="window.ResumeApp.removeItem('projects', ${i})" class="absolute top-2 right-2 text-red-400 hover:text-red-600 hidden group-hover:block z-10 font-bold">×</button>
                        
                        <!-- Toggle Header -->
                        <details open class="group/details">
                            <summary class="font-bold text-sm text-gray-800 cursor-pointer list-none flex items-center gap-2 mb-2">
                                <span class="transform group-open/details:rotate-90 transition inline-block">▶</span> 
                                ${proj.name || 'New Project'}
                            </summary>
                            
                            <div class="space-y-3 mt-2 pl-2">
                                <input class="input bg-white font-bold" placeholder="Project Title" value="${proj.name || ''}" oninput="window.ResumeApp.updateField('projects', 'name', this.value, ${i})">
                                
                                <div class="grid grid-cols-2 gap-2">
                                    <input class="input bg-white text-xs" placeholder="Live URL (optional)" value="${proj.liveUrl || ''}" oninput="window.ResumeApp.updateField('projects', 'liveUrl', this.value, ${i})">
                                    <input class="input bg-white text-xs" placeholder="GitHub URL (optional)" value="${proj.githubUrl || ''}" oninput="window.ResumeApp.updateField('projects', 'githubUrl', this.value, ${i})">
                                </div>

                                <input class="input bg-white" placeholder="Tech Stack (comma separated)" value="${proj.techStack || ''}" oninput="window.ResumeApp.updateField('projects', 'techStack', this.value, ${i})">

                                <div>
                                    <textarea class="input bg-white w-full text-sm" rows="3" maxlength="200" placeholder="Description (max 200 chars)..." 
                                        oninput="window.ResumeApp.updateField('projects', 'details', this.value, ${i}); this.nextElementSibling.innerText = this.value.length + '/200'">${proj.details || ''}</textarea>
                                    <div class="text-right text-[10px] text-gray-400">${(proj.details || '').length}/200</div>
                                </div>
                            </div>
                        </details>
                    </div>
                `).join('')}
             </section>
        `;

        // Skills Section
        html += `
             <section class="mb-8">
                <div class="flex justify-between items-center mb-4">
                     <h3 class="font-bold text-gray-700 uppercase text-xs">Skills</h3>
                     <button id="suggest-skills-btn" onclick="window.ResumeApp.suggestSkills()" class="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100 transition">
                        ✨ Suggest Skills
                     </button>
                </div>

                ${['technical', 'soft', 'tools'].map(cat => `
                    <div class="mb-4">
                        <label class="block text-xs font-bold text-gray-500 uppercase mb-2">${cat} Skills (${(data.skills[cat] || []).length})</label>
                        <div class="flex flex-wrap gap-2 mb-2">
                            ${(data.skills[cat] || []).map((skill, idx) => `
                                <span class="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                                    ${skill}
                                    <button onclick="window.ResumeApp.removeSkill('${cat}', ${idx})" class="ml-1 text-indigo-400 hover:text-indigo-600">×</button>
                                </span>
                            `).join('')}
                        </div>
                        <input class="input text-sm" placeholder="Add ${cat} skill & press Enter..." 
                            onkeydown="if(event.key === 'Enter') { window.ResumeApp.addSkill('${cat}', this.value); this.value = ''; }">
                    </div>
                `).join('')}
             </section>
        `;

        container.innerHTML = html;

        // Add minimal style for inputs dynamically if not exists
        if (!document.getElementById('builder-style')) {
            const style = document.createElement('style');
            style.id = 'builder-style';
            style.innerHTML = `.input { width: 100%; padding: 0.5rem; border: 1px solid #e5e7eb; border-radius: 0.375rem; font-size: 0.875rem; outline: none; transition: border-color 0.2s; } .input:focus { border-color: #4f46e5; ring: 2px solid #e0e7ff; }`;
            document.head.appendChild(style);
        }
    }

    function renderPreview() {
        const containers = [
            document.getElementById('live-resume-preview'),
            document.getElementById('full-resume-preview')
        ];

        const data = getData();
        const t = data.template || 'modern';
        const theme = data.themeColor || '#4f46e5';

        // --- Template Styles ---
        let styles = '';
        let headerClass = '';
        let sectionClass = '';

        // Dynamic Color Classes (Tailwind JIT arbitrary values)
        const textTheme = `color: ${theme}`;
        const borderTheme = `border-color: ${theme}`;
        const bgTheme = `background-color: ${theme}`;
        const bgThemeLight = `background-color: ${theme}15`; // 10% opacity

        let html = '';

        if (t === 'classic') {
            html = `
                <div class="font-serif text-gray-900 leading-relaxed" style="font-family: 'Times New Roman', serif;">
                    <header class="text-center border-b-2 pb-6 mb-8" style="${borderTheme}">
                        <h1 class="text-4xl font-bold uppercase tracking-widest mb-2" style="${textTheme}">${data.personal.name || 'Your Name'}</h1>
                        <p class="text-lg italic text-gray-600 mb-4">${data.personal.title || ''}</p>
                        <div class="flex flex-wrap justify-center gap-4 text-sm text-gray-700">
                            ${data.personal.email ? `<span>${data.personal.email}</span>` : ''}
                            ${data.personal.phone ? `<span>• ${data.personal.phone}</span>` : ''}
                            ${data.personal.location ? `<span>• ${data.personal.location}</span>` : ''}
                            ${data.personal.linkedin ? `<span>• ${data.personal.linkedin}</span>` : ''}
                        </div>
                    </header>

                    ${data.summary ? `
                    <section class="mb-6 pb-4 border-b border-gray-200">
                        <h2 class="text-sm font-bold uppercase tracking-widest mb-3" style="${textTheme}">Summary</h2>
                        <p class="text-gray-800">${data.summary}</p>
                    </section>
                    ` : ''}

                    ${(data.experience && data.experience.length > 0) ? `
                    <section class="mb-6 pb-4 border-b border-gray-200">
                        <h2 class="text-sm font-bold uppercase tracking-widest mb-4" style="${textTheme}">Experience</h2>
                        <div class="space-y-6">
                            ${data.experience.map(exp => `
                                <div>
                                    <div class="flex justify-between items-baseline mb-1">
                                        <h3 class="font-bold text-lg text-gray-900">${exp.role || 'Role'}</h3>
                                        <span class="text-sm text-gray-600 italic">${exp.duration || ''}</span>
                                    </div>
                                    <div class="text-base font-semibold mb-2 text-gray-700">${exp.company || 'Company'}</div>
                                    <p class="text-sm text-gray-800 whitespace-pre-line">${exp.details || ''}</p>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                    ` : ''}

                    ${(data.education && data.education.length > 0) ? `
                    <section class="mb-6 pb-4 border-b border-gray-200">
                        <h2 class="text-sm font-bold uppercase tracking-widest mb-4" style="${textTheme}">Education</h2>
                        <div class="space-y-3">
                            ${data.education.map(edu => `
                                <div class="flex justify-between">
                                    <div>
                                        <div class="font-bold text-gray-900">${edu.school || 'Univeristy'}</div>
                                        <div class="text-sm text-gray-700">${edu.degree || ''}</div>
                                    </div>
                                    <div class="text-sm text-gray-600">${edu.year || ''}</div>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                    ` : ''}

                    <!-- Projects -->
                    ${(data.projects && data.projects.length > 0) ? `
                    <section class="mb-6 pb-4 border-b border-gray-200">
                        <h2 class="text-sm font-bold uppercase tracking-widest mb-4" style="${textTheme}">Projects</h2>
                        <div class="space-y-5">
                            ${data.projects.map(proj => `
                                <div>
                                    <div class="flex justify-between items-baseline mb-1">
                                        <div class="flex items-center gap-2">
                                            <h3 class="font-bold text-lg text-gray-900">${proj.name || 'Project'}</h3>
                                            ${proj.liveUrl ? `<a href="${proj.liveUrl}" target="_blank" class="text-gray-400 hover:text-gray-600" title="Live Link">🔗</a>` : ''}
                                            ${proj.githubUrl ? `<a href="${proj.githubUrl}" target="_blank" class="text-gray-400 hover:text-gray-600" title="GitHub">💻</a>` : ''}
                                        </div>
                                    </div>
                                    ${proj.techStack ? `<div class="text-xs font-mono text-gray-500 mb-1">[${proj.techStack}]</div>` : ''}
                                    <p class="text-sm text-gray-800">${proj.details || ''}</p>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                    ` : ''}

                    <!-- Skills -->
                    ${(data.skills && (data.skills.technical?.length || data.skills.soft?.length || data.skills.tools?.length)) ? `
                    <section>
                        <h2 class="text-sm font-bold uppercase tracking-widest mb-4" style="${textTheme}">Skills</h2>
                        <div class="grid grid-cols-1 gap-2 text-sm">
                             ${data.skills.technical?.length ? `<div><span class="font-bold text-gray-700 w-24 inline-block">Technical:</span> ${data.skills.technical.join(', ')}</div>` : ''}
                             ${data.skills.tools?.length ? `<div><span class="font-bold text-gray-700 w-24 inline-block">Tools:</span> ${data.skills.tools.join(', ')}</div>` : ''}
                             ${data.skills.soft?.length ? `<div><span class="font-bold text-gray-700 w-24 inline-block">Soft Skills:</span> ${data.skills.soft.join(', ')}</div>` : ''}
                        </div>
                    </section>
                    ` : ''}
                </div>
            `;

        } else if (t === 'minimal') {
            html = `
                <div class="font-sans text-gray-800 text-sm leading-relaxed" style="font-family: 'Inter', sans-serif;">
                    <header class="mb-10">
                        <h1 class="text-5xl font-light mb-2 text-gray-900 uppercase tracking-tight">${data.personal.name || 'Your Name'}</h1>
                        <p class="text-xl text-gray-500 mb-6 font-light">${data.personal.title || ''}</p>
                        
                        <div class="flex flex-wrap gap-6 text-xs font-bold uppercase tracking-widest text-gray-400">
                             ${data.personal.email ? `<span>${data.personal.email}</span>` : ''}
                             ${data.personal.phone ? `<span>${data.personal.phone}</span>` : ''}
                             ${data.personal.linkedin ? `<span>${data.personal.linkedin}</span>` : ''}
                             ${data.personal.location ? `<span>${data.personal.location}</span>` : ''}
                        </div>
                    </header>

                    <div class="grid grid-cols-12 gap-8">
                        <!-- Left Column (Main) -->
                        <div class="col-span-8 space-y-10">
                            ${data.summary ? `
                            <section>
                                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Profile</h2>
                                <p class="text-gray-800 text-base leading-7">${data.summary}</p>
                            </section>
                            ` : ''}

                             ${(data.experience && data.experience.length > 0) ? `
                            <section>
                                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Experience</h2>
                                <div class="space-y-8">
                                    ${data.experience.map(exp => `
                                        <div class="relative pl-6 border-l-2 border-gray-100">
                                            <div class="mb-2">
                                                <h3 class="font-bold text-lg text-gray-900">${exp.role || 'Role'}</h3>
                                                <div class="text-gray-500 text-xs uppercase tracking-wide font-medium mt-1">${exp.company} • ${exp.duration}</div>
                                            </div>
                                            <p class="text-gray-600 leading-6">${exp.details}</p>
                                        </div>
                                    `).join('')}
                                </div>
                            </section>
                            ` : ''}

                            ${(data.projects && data.projects.length > 0) ? `
                            <section>
                                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Key Projects</h2>
                                <div class="grid grid-cols-1 gap-6">
                                    ${data.projects.map(proj => `
                                        <div>
                                            <div class="flex items-center gap-2 mb-1">
                                                <h3 class="font-bold text-gray-900">${proj.name}</h3>
                                                ${proj.liveUrl ? `<a href="${proj.liveUrl}" target="_blank" class="text-xs text-gray-400 hover:text-gray-800">↗</a>` : ''}
                                            </div>
                                            <p class="text-gray-600 mb-2">${proj.details}</p>
                                            ${proj.techStack ? `<div class="text-xs text-gray-400 font-mono">{ ${proj.techStack} }</div>` : ''}
                                        </div>
                                    `).join('')}
                                </div>
                            </section>
                            ` : ''}
                        </div>

                        <!-- Right Column (Sidebar) -->
                        <div class="col-span-4 space-y-10 mt-2">
                             ${(data.education && data.education.length > 0) ? `
                            <section>
                                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Education</h2>
                                <div class="space-y-4">
                                    ${data.education.map(edu => `
                                        <div>
                                            <div class="font-bold text-gray-900">${edu.school}</div>
                                            <div class="text-gray-500 text-sm">${edu.degree}</div>
                                            <div class="text-gray-400 text-xs mt-1">${edu.year}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            </section>
                            ` : ''}

                             ${(data.skills && (data.skills.technical?.length || data.skills.soft?.length || data.skills.tools?.length)) ? `
                            <section>
                                <h2 class="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Skills</h2>
                                <div class="flex flex-wrap gap-2">
                                    ${[...(data.skills.technical || []), ...(data.skills.tools || []), ...(data.skills.soft || [])].map(s => `
                                        <span class="bg-gray-100 text-gray-700 px-2 py-1 text-xs rounded-sm">${s}</span>
                                    `).join('')}
                                </div>
                            </section>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        } else {
            // Modern (Default) - Sidebar Layout
            html = `
                <div class="font-sans text-gray-800 flex min-h-[297mm]" style="font-family: 'Inter', sans-serif;">
                    
                    <!-- Sidebar -->
                    <div class="w-1/3 text-white p-8 flex flex-col gap-8" style="${bgTheme}">
                        <div class="text-center">
                            <div class="w-32 h-32 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl font-bold shadow-inner">
                                ${data.personal.name ? data.personal.name.charAt(0) : 'A'}
                            </div>
                            <h1 class="text-2xl font-bold uppercase tracking-wider mb-2 leading-tight">${data.personal.name || 'Your Name'}</h1>
                            <p class="text-white/80 text-sm font-medium tracking-wide">${data.personal.title || ''}</p>
                        </div>

                        <div class="space-y-4 text-sm text-white/90">
                            ${data.personal.email ? `<div class="flex items-center gap-3"><span class="opacity-70">✉</span> ${data.personal.email}</div>` : ''}
                            ${data.personal.phone ? `<div class="flex items-center gap-3"><span class="opacity-70">📞</span> ${data.personal.phone}</div>` : ''}
                            ${data.personal.location ? `<div class="flex items-center gap-3"><span class="opacity-70">📍</span> ${data.personal.location}</div>` : ''}
                            ${data.personal.linkedin ? `<div class="flex items-center gap-3"><span class="opacity-70">in</span> ${data.personal.linkedin.replace('linkedin.com/in/', '')}</div>` : ''}
                        </div>

                        ${(data.education && data.education.length > 0) ? `
                        <div>
                            <h3 class="text-xs font-bold uppercase tracking-widest text-white/60 mb-4 border-b border-white/20 pb-1">Education</h3>
                            <div class="space-y-4">
                                ${data.education.map(edu => `
                                    <div>
                                        <div class="font-bold text-white">${edu.school}</div>
                                        <div class="text-white/80 text-xs">${edu.degree}</div>
                                        <div class="text-white/60 text-[10px] mt-0.5">${edu.year}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                         ${(data.skills && (data.skills.technical?.length || data.skills.soft?.length || data.skills.tools?.length)) ? `
                        <div>
                            <h3 class="text-xs font-bold uppercase tracking-widest text-white/60 mb-4 border-b border-white/20 pb-1">Skills</h3>
                            
                            ${data.skills.technical?.length ? `
                                <div class="mb-3">
                                    <div class="text-[10px] uppercase font-bold text-white/50 mb-1">Technical</div>
                                    <div class="flex flex-wrap gap-1">
                                        ${data.skills.technical.map(s => `<span class="bg-white/10 px-2 py-0.5 rounded textxs">${s}</span>`).join('')}
                                    </div>
                                </div>
                            ` : ''}
                            
                            ${data.skills.tools?.length ? `
                                <div class="mb-3">
                                    <div class="text-[10px] uppercase font-bold text-white/50 mb-1">Tools</div>
                                    <div class="flex flex-wrap gap-1">
                                        ${data.skills.tools.map(s => `<span class="bg-white/10 px-2 py-0.5 rounded textxs">${s}</span>`).join('')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                        ` : ''}
                    </div>

                    <!-- Main Content -->
                    <div class="w-2/3 p-8 bg-white text-gray-800">
                        ${data.summary ? `
                        <div class="mb-8">
                            <h2 class="text-xl font-bold uppercase tracking-wide mb-4 flex items-center gap-3" style="${textTheme}">
                                <span class="w-8 h-1 rounded-full" style="${bgTheme}"></span> Profile
                            </h2>
                            <p class="text-gray-600 leading-relaxed">${data.summary}</p>
                        </div>
                        ` : ''}

                        ${(data.experience && data.experience.length > 0) ? `
                        <div class="mb-8">
                            <h2 class="text-xl font-bold uppercase tracking-wide mb-6 flex items-center gap-3" style="${textTheme}">
                                <span class="w-8 h-1 rounded-full" style="${bgTheme}"></span> Experience
                            </h2>
                            <div class="space-y-6">
                                ${data.experience.map(exp => `
                                    <div class="relative pl-4 border-l-2 border-gray-100 transition hover:border-gray-300">
                                        <div class="flex justify-between items-baseline mb-1">
                                            <h3 class="font-bold text-lg text-gray-900">${exp.role || 'Role'}</h3>
                                            <span class="text-xs font-bold text-white px-2 py-0.5 rounded-full" style="${bgTheme}">${exp.duration}</span>
                                        </div>
                                        <div class="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">${exp.company}</div>
                                        <p class="text-sm text-gray-600 leading-relaxed">${exp.details}</p>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${(data.projects && data.projects.length > 0) ? `
                        <div>
                            <h2 class="text-xl font-bold uppercase tracking-wide mb-6 flex items-center gap-3" style="${textTheme}">
                                <span class="w-8 h-1 rounded-full" style="${bgTheme}"></span> Projects
                            </h2>
                            <div class="grid grid-cols-1 gap-4">
                                ${data.projects.map(proj => `
                                    <div class="p-4 rounded-lg border border-gray-100 shadow-sm" style="background-color: ${theme}08">
                                        <div class="flex justify-between items-start mb-2">
                                            <h3 class="font-bold text-gray-900">${proj.name}</h3>
                                            <div class="flex gap-2 text-gray-400">
                                                ${proj.liveUrl ? `<a href="${proj.liveUrl}" target="_blank" class="hover:text-${theme}">🔗</a>` : ''}
                                                ${proj.githubUrl ? `<a href="${proj.githubUrl}" target="_blank" class="hover:text-${theme}">💻</a>` : ''}
                                            </div>
                                        </div>
                                        <p class="text-sm text-gray-600 mb-3">${proj.details}</p>
                                        ${proj.techStack ? `
                                            <div class="flex flex-wrap gap-1">
                                                ${proj.techStack.split(',').map(t => `<span class="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-white border border-gray-200 rounded text-gray-500">${t.trim()}</span>`).join('')}
                                            </div>
                                        ` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }

        // Close wrapper
        // html += `</div>`; // This line is already present in the original code, but the new code structure closes the div within the if/else blocks.

        containers.forEach(container => {
            if (container) container.innerHTML = html;
        });
    }

    // --- Init ---

    function initHome() {
        document.getElementById('app-main').innerHTML = HomeView();
    }

    function initBuilder() {
        document.getElementById('app-main').innerHTML = BuilderView();
        renderBuilderInputs();
        renderPreview();
        renderScore(); // Initial score render
    }

    function initPreview() {
        document.getElementById('app-main').innerHTML = PreviewView();
        renderPreview();
    }

    function initProof() {
        document.getElementById('app-main').innerHTML = ProofView();
    }

    // Public API
    return {
        initHome,
        initBuilder,
        initPreview,
        initProof,
        updateField,
        addItem,
        removeItem,
        addSkill,
        removeSkill,
        suggestSkills,
        loadSampleData,
        setTemplate,
        setTheme,
        initiateExport,
        renderBuilderInputs, // exposed for re-renders
        renderPreview // exposed for re-renders
    };

})();
