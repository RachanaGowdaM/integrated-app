/**
 * AI Resume Builder Module (Project 3)
 * Standalone application logic for the resume builder track.
 */

window.RBApp = (function () {

    // Config
    const TOTAL_STEPS = 8;
    const STORAGE_KEY = 'rb_artifacts';

    // Steps Data
    const STEPS = {
        1: { title: "Define the Problem", nav: "/rb/01-problem", context: "Identify the core user problem your AI Resume Builder solves. Is it formatting? Content generation? ATS optimization?" },
        2: { title: "Market Analysis", nav: "/rb/02-market", context: "Who is the target audience? What are existing solutions key weaknesses? Define your USP." },
        3: { title: "Architecture", nav: "/rb/03-architecture", context: "Design the system. Frontend (React), Backend (Node), AI Service (OpenAI), Database (Postgres)." },
        4: { title: "High Level Design", nav: "/rb/04-hld", context: "Draw the system flow. User -> API Gateway -> Auth -> Resume Service -> AI Worker." },
        5: { title: "Low Level Design", nav: "/rb/05-lld", context: "Define API Schema and Database Schema. Users Table, Resumes Table. POST /generate-resume." },
        6: { title: "Build Core", nav: "/rb/06-build", context: "Implementation phase. Set up React project, install dependencies, build the Form UI." },
        7: { title: "Test & Validate", nav: "/rb/07-test", context: "Write unit tests. Verify AI output quality. Ensure PDF generation works correctly." },
        8: { title: "Ship & Launch", nav: "/rb/08-ship", context: "Prepare for deployment. Environment variables, build scripts, Vercel/Netlify setup." }
    };

    // Helper: Local Storage
    function getArtifacts() {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    }

    function saveArtifact(step, content) {
        const artifacts = getArtifacts();
        artifacts[step] = content;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(artifacts));
        renderStep(step); // Re-render to unlock next
    }

    function isStepUnlocked(step) {
        if (step === 1) return true;
        const artifacts = getArtifacts();
        return !!artifacts[step - 1]; // Previous step must have artifact
    }

    // --- Views ---

    function PremiumShell(step, content, sidebar) {
        const stepData = STEPS[step];
        const artifacts = getArtifacts();
        const isCurrentCompleted = !!artifacts[step];
        const nextStep = step < TOTAL_STEPS ? step + 1 : null;
        const isNextUnlocked = isCurrentCompleted;

        return `
            <div class="flex h-screen flex-col bg-gray-50 text-gray-900 font-sans">
                <!-- Top Bar -->
                <header class="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm z-10">
                    <div class="font-bold text-xl tracking-tight text-indigo-700">AI Resume Builder</div>
                    <div class="flex items-center gap-4">
                        <span class="text-sm font-medium text-gray-500 uppercase tracking-widest">Project 3 — Step ${step} of ${TOTAL_STEPS}</span>
                        ${isCurrentCompleted
                ? `<span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold ring-1 ring-green-200">Values Saved</span>`
                : `<span class="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-bold">In Progress</span>`
            }
                    </div>
                </header>

                <div class="flex flex-1 overflow-hidden">
                    <!-- Workspace (Left 70%) -->
                    <main class="flex-1 overflow-y-auto p-12 bg-white">
                        <div class="max-w-4xl mx-auto">
                            <h1 class="text-4xl font-extrabold text-gray-900 mb-6">${stepData.title}</h1>
                            <div class="prose prose-lg text-gray-600 mb-12">
                                <p>${stepData.context}</p>
                            </div>
                            
                            <div class="bg-indigo-50 border-l-4 border-indigo-500 p-6 rounded-r mb-8">
                                <h3 class="font-bold text-indigo-900 mb-2">Context</h3>
                                <p class="text-indigo-800">${stepData.context}</p>
                            </div>

                            ${content}
                        </div>
                    </main>

                    <!-- Build Panel (Right 30%) -->
                    <aside class="w-[400px] bg-gray-900 text-white flex flex-col border-l border-gray-800 shadow-2xl z-20">
                        <div class="p-6 border-b border-gray-800">
                            <h2 class="font-bold text-lg mb-1 text-gray-100">Build Instructions</h2>
                            <p class="text-xs text-gray-400">Follow these steps in Lovable</p>
                        </div>
                        
                        <div class="flex-1 overflow-y-auto p-6 space-y-6">
                            ${sidebar}

                            <!-- Artifact Input -->
                            <div class="mt-8 pt-8 border-t border-gray-800">
                                <label class="block text-xs font-bold uppercase text-gray-400 mb-2">
                                    ${step === 8 ? 'Deployment URL' : 'Paste Artifact / Screenshot Logic'}
                                </label>
                                <textarea id="rb-artifact-input" class="w-full bg-gray-800 border border-gray-700 rounded p-3 text-sm text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition" rows="4" placeholder="Paste your code snippet, JSON, or confirmation here..." oninput="window.RBApp.handleInput(this, ${step})">${artifacts[step] || ''}</textarea>
                                <p class="text-xs text-gray-500 mt-2">
                                    <span class="text-indigo-400">Required:</span> Provide input to unlock the next step.
                                </p>
                            </div>
                        </div>

                        <!-- Navigation Footer -->
                        <div class="p-6 bg-gray-950 border-t border-gray-800 flex justify-between items-center">
                            <button onclick="location.hash='#/rb/0${step - 1}-prev'" ${step === 1 ? 'disabled' : ''} class="text-gray-400 hover:text-white disabled:opacity-30 transition font-medium">
                                ← Back
                            </button>
                            ${nextStep
                ? `<button onclick="location.hash='${STEPS[nextStep].nav}'" ${!isNextUnlocked ? 'disabled' : ''} class="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg shadow-indigo-900/50 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2">
                                     Next Step →
                                   </button>`
                : `<button onclick="location.hash='#/rb/proof'" ${!isNextUnlocked ? 'disabled' : ''} class="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-lg font-bold shadow-lg disabled:opacity-50 transition">
                                     Finalize →
                                   </button>`
            }
                        </div>
                    </aside>
                </div>
            </div>
        `;
    }

    function ProofView() {
        const artifacts = getArtifacts();
        const completedCount = Object.keys(artifacts).length;
        const isStepsComplete = completedCount >= TOTAL_STEPS;

        const submission = JSON.parse(localStorage.getItem('rb_final_submission') || '{"lovable":"","github":"","deployed":""}');
        const hasLinks = submission.lovable && submission.github && submission.deployed;
        const isShipped = isStepsComplete && hasLinks;

        return `
            <div class="min-h-screen bg-gray-50 p-12">
                <div class="max-w-5xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden">
                    <div class="bg-gray-900 text-white p-12 text-center relative overflow-hidden">
                        <div class="relative z-10">
                            <h1 class="text-4xl font-extrabold mb-4">Project 3: AI Resume Builder</h1>
                            <p class="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">Proof of Work & Final Submission</p>
                            <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-700 bg-gray-800">
                                <span class="w-3 h-3 rounded-full ${isShipped ? 'bg-green-500 animate-pulse' : 'bg-orange-500'}"></span>
                                <span class="text-sm font-bold tracking-wide uppercase ${isShipped ? 'text-green-400' : 'text-orange-400'}">
                                    ${isShipped ? 'Shipped v1.0' : 'Build In Progress'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="p-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <!-- Step Status -->
                        <div>
                            <h3 class="font-bold text-gray-900 text-xl mb-6 border-b pb-4">Build Steps</h3>
                            <div class="space-y-4">
                                ${Object.keys(STEPS).map(key => {
            const step = parseInt(key);
            const completed = !!artifacts[step];
            return `
                                        <div class="flex items-center justify-between p-4 rounded-lg border ${completed ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}">
                                            <div class="flex items-center gap-4">
                                                <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${completed ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'}">
                                                    ${step}
                                                </div>
                                                <span class="font-medium ${completed ? 'text-gray-900' : 'text-gray-500'}">${STEPS[step].title}</span>
                                            </div>
                                            ${completed ? '<span class="text-green-600 font-bold">✓</span>' : ''}
                                        </div>
                                    `;
        }).join('')}
                            </div>
                        </div>

                        <!-- Artifacts -->
                        <div>
                            <h3 class="font-bold text-gray-900 text-xl mb-6 border-b pb-4">Submission Artifacts</h3>
                            <form onsubmit="window.RBApp.saveSubmission(event)" class="space-y-6">
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-2">Lovable Project Link</label>
                                    <input type="url" name="lovable" value="${submission.lovable || ''}" required class="w-full border-gray-300 rounded-lg p-3 border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="https://lovable.dev/...">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-2">GitHub Repository</label>
                                    <input type="url" name="github" value="${submission.github || ''}" required class="w-full border-gray-300 rounded-lg p-3 border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="https://github.com/...">
                                </div>
                                <div>
                                    <label class="block text-sm font-bold text-gray-700 mb-2">Deployed URL</label>
                                    <input type="url" name="deployed" value="${submission.deployed || ''}" required class="w-full border-gray-300 rounded-lg p-3 border focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" placeholder="https://resume-builder.vercel.app">
                                </div>
                                <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5">
                                    Save Artifacts
                                </button>
                            </form>
                            
                             <!-- Copy Button -->
                             <div class="mt-8 p-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
                                 <button onclick="window.RBApp.copyFinal()" ${!isShipped ? 'disabled' : ''} class="w-full flex items-center justify-center gap-2 bg-gray-900 text-white font-bold py-3 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition">
                                     <span>📋</span> Copy Final Submission
                                 </button>
                                 ${!isShipped ? '<p class="text-xs text-red-500 mt-3 font-medium">Complete all 8 steps & save links to enable export.</p>' : ''}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // --- Controller Logic ---

    function initStep(step) {
        if (!isStepUnlocked(step)) {
            alert(`Step ${step} is locked! Complete previous steps first.`);
            window.location.hash = STEPS[step - 1] ? STEPS[step - 1].nav : '#/dashboard';
            return;
        }

        const mainContent = `
            <div class="bg-white p-8 rounded shadow-sm border border-gray-200">
                <h2 class="text-2xl font-bold mb-4">Task</h2>
                <p class="text-gray-600 mb-8">
                     Define the architecture and requirements for the AI Resume Builder. 
                     This step requires you to think critically about the data flow and user experience.
                </p>
                <div class="h-64 bg-gray-100 rounded flex items-center justify-center text-gray-400 font-bold border-2 border-dashed border-gray-300">
                    Workspace / Canvas Area
                </div>
            </div>
        `;

        const sidebarContent = `
            <div class="space-y-4">
                <div class="bg-gray-800 p-4 rounded text-sm text-gray-300">
                    <p class="font-bold text-white mb-2">Prompt for Lovable:</p>
                    <p class="font-mono text-xs bg-gray-900 p-2 rounded border border-gray-700 select-all">
                        Create a section for "${STEPS[step].title}".
                        Context: ${STEPS[step].context}
                    </p>
                    <button class="mt-3 text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded transition" onclick="navigator.clipboard.writeText(this.previousElementSibling.innerText)">Copy Prompt</button>
                </div>
                <div class="text-xs text-gray-400">
                    Use the prompt above in Lovable to generate the code for this step. Paste the result or a screenshot link below.
                </div>
            </div>
        `;

        document.getElementById('app-main').innerHTML = PremiumShell(step, mainContent, sidebarContent);
    }

    function handleInput(textarea, step) {
        const value = textarea.value.trim();
        // Auto-save on input (debounced in real app, immediate here for simplicity)
        if (value.length > 0) {
            const artifacts = getArtifacts();
            const isNew = !artifacts[step];

            if (isNew) {
                saveArtifact(step, value);
            } else {
                // update without re-render needed instantly?
                const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
                current[step] = value;
                localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
            }
        }
    }

    function saveSubmission(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = {
            lovable: formData.get('lovable'),
            github: formData.get('github'),
            deployed: formData.get('deployed')
        };
        localStorage.setItem('rb_final_submission', JSON.stringify(data));
        initProof(); // Re-render
        alert('Artifacts saved!');
    }

    function copyFinal() {
        const submission = JSON.parse(localStorage.getItem('rb_final_submission') || '{}');
        const text = `PROJECT 3 SUBMISSION: AI RESUME BUILDER\n\nLovable: ${submission.lovable}\nGitHub: ${submission.github}\nDeployed: ${submission.deployed}\n\nCompleted all 8 Build Steps.`;
        navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard!'));
    }

    function initProof() {
        document.getElementById('app-main').innerHTML = ProofView();
    }

    // Public API
    return {
        initStep,
        initProof,
        handleInput,
        saveSubmission,
        copyFinal
    };

})();
