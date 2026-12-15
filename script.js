'use strict';

function initMobileNav() {
    const button = document.getElementById('ham');
    const menu = document.getElementById('navLinks');
    const close = () => {
        menu.classList.remove('open');
        button.setAttribute('aria-expanded', 'false');
    };
    button.addEventListener('click', () => {
        button.setAttribute('aria-expanded', String(menu.classList.toggle('open')));
    });
    menu.addEventListener('click', event => {
        if (event.target.closest('a')) close();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('open')) {
            close();
            button.focus();
        }
    });
}

function initTheme() {
    const button = document.getElementById('themeToggle');
    const root = document.documentElement;
    function applyTheme(light) {
        root.dataset.theme = light ? 'light' : 'dark';
        button.setAttribute('aria-pressed', String(light));
        button.firstElementChild.textContent = light ? '☾' : '☀';
    }

    applyTheme(root.dataset.theme === 'light');
    button.hidden = false;
    button.addEventListener('click', () => {
        applyTheme(root.dataset.theme !== 'light');
        try {
            localStorage.setItem('portfolio-theme', root.dataset.theme);
        } catch {
            // The toggle still works when storage is unavailable.
        }
    });
}

function initSkillPreview() {
    const preview = document.getElementById('skillPreview');
    const track = document.getElementById('skillTrack');
    const viewport = document.getElementById('skillWindow');
    const button = document.getElementById('skillMotion');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const tools = [...document.querySelectorAll('#skills .sk')];

    const seenLogos = new Set();
    const list = document.createElement('ul');
    list.className = 'skill-strip';
    tools.forEach(tool => {
        const source = tool.querySelector('img');
        if (seenLogos.has(source.src)) return;
        seenLogos.add(source.src);
        const item = document.createElement('li');
        const logo = source.cloneNode();
        const name = document.createElement('span');
        logo.alt = '';
        name.textContent = tool.querySelector('span').textContent;
        item.append(logo, name);
        list.append(item);
    });
    track.append(list);

    function updateMotion() {
        button.hidden = reducedMotion.matches;
        viewport.tabIndex = reducedMotion.matches ? 0 : -1;
    }
    button.addEventListener('click', () => {
        const paused = track.classList.toggle('is-paused');
        button.setAttribute('aria-pressed', String(paused));
        button.title = paused ? 'Resume skill carousel' : 'Pause skill carousel';
        button.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
    });
    reducedMotion.addEventListener('change', updateMotion);
    updateMotion();
    preview.hidden = false;
}

function initPortfolioControls() {
    const launcher = document.getElementById('openAssistant');
    const input = document.getElementById('aiInput');
    const focusAssistant = () => input.focus();
    launcher.hidden = false;
    launcher.addEventListener('click', focusAssistant);
    document.addEventListener('keydown', event => {
        if (event.key === '/' && !event.defaultPrevented && !event.altKey &&
            !event.ctrlKey && !event.metaKey &&
            !event.target.closest('input, textarea, select, [contenteditable]')) {
            event.preventDefault();
            focusAssistant();
        }
    });

    const filters = document.getElementById('projectFilters');
    const projects = [...document.querySelectorAll('.proj[data-category]')];
    const results = document.getElementById('projectResults');
    const buttons = [...filters.querySelectorAll('button')];
    function filter(category) {
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
        projects.forEach(project => {
            project.hidden = category !== 'all' && project.dataset.category !== category;
        });
        const count = projects.filter(project => !project.hidden).length;
        results.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
    }
    filters.hidden = false;
    filters.addEventListener('click', event => {
        const button = event.target.closest('button[data-filter]');
        if (button) filter(button.dataset.filter);
    });
    function revealHiddenProject(hash) {
        const project = projects.find(card => '#' + card.id === hash);
        if (!project?.hidden) return;
        filter('all');
        return project;
    }
    function revealHashProject() {
        revealHiddenProject(location.hash)?.scrollIntoView();
    }
    window.addEventListener('hashchange', revealHashProject);
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (link) revealHiddenProject(link.hash);
    });
    revealHashProject();
}

/* ── YEAR ────────────────────────────────────────────────────────
   Writes the current year into #yr.
   ─────────────────────────────────────────────────────────────── */
function initYear() {
    const el = document.getElementById('yr');
    if (el) el.textContent = new Date().getFullYear();
}

/* ── CONTACT FORM ────────────────────────────────────────────────
   Disables the submit button while the form is sending.
   ─────────────────────────────────────────────────────────────── */
function initForm() {
    const form = document.querySelector('.contact form');
    if (!form) return;

    form.addEventListener('submit', () => {
        const btn = document.getElementById('fsub');
        if (btn) {
            btn.textContent = 'Sending…';
            btn.disabled = true;
        }
    });
}

/* ── AI ABOUT-ME CHAT WIDGET ───────────────────────────────────
   A lightweight, fully client-side "trained" assistant: it matches
   visitor questions against a small knowledge base built from the
   resume/projects/skills below and returns the best-scoring answer.
   No API key, no backend — safe to ship on static hosting.

   Want it backed by a real LLM instead? Swap getAnswer() below for
   a fetch() to your own server route (e.g. a Vercel/Next.js API
   route that calls the OpenAI or Anthropic API with your key kept
   server-side). Never call a paid LLM API directly from the browser
   with an embedded key — it will get scraped and abused.
   ─────────────────────────────────────────────────────────────── */

const AI_KNOWLEDGE = [
    {
        keywords: ['language', 'languages', 'code in', 'program'],
        answer: "He's most comfortable in <strong>Python, JavaScript, and SQL</strong>, with working experience in TypeScript, HTML/CSS, MATLAB, and Next.js. Python is his go-to for data work; JS/Next.js for full-stack projects."
    },
    {
        keywords: ['skill', 'skills', 'tech stack', 'technolog', 'tools', 'know'],
        answer: "His stack spans a few areas: <strong>Languages and SQL</strong> — Python, SQL (CTEs, window functions, joins), JavaScript, TypeScript, HTML/CSS, MATLAB. <strong>Data and ML</strong> — Pandas, NumPy, Matplotlib, PostgreSQL, SQLAlchemy, relational schema design, data cleaning, scikit-learn, XGBoost, LightGBM, SHAP, MLflow, and Jupyter. <strong>BI and web</strong> — Tableau, Power BI, Excel (PivotTables and Power Query), Recharts, REST APIs, FastAPI, Next.js, NextAuth.js, and Vercel. <strong>Tools</strong> — Docker, Cloudflare Workers AI, Codex, Claude Code, Git, GitHub, VS Code, Adobe Creative Suite, and CAD tools like Fusion 360 and AutoCAD."
    },
    {
        keywords: ['name', 'year'],
        answer: "His name is <strong>Nilkanth Patel</strong>, a <strong>19-year-old</strong> <strong>Computer Engineering</strong> student at <strong>Rutgers University–New Brunswick</strong> focused on building <strong>data-driven systems</strong> and scalable <strong>web applications</strong>. When he’s not coding in <strong>Python</strong> or building with <strong>Next.js</strong> and <strong>PostgreSQL</strong>, you can find him running runs on the <strong>basketball court</strong> or staying active outdoors. A big music fan, his daily playlist is usually on repeat with <strong>Drake</strong>, <strong>Don Toliver</strong>, and <strong>The Weeknd</strong>."
    },
    {
        keywords: ['react', 'next.js', 'nextjs', 'frontend', 'front-end', 'web dev'],
        answer: "His main frontend work is in <strong>Next.js</strong> — the Spotify Personality app used 3 custom Next.js API routes with NextAuth.js for OAuth, deployed on Vercel."
    },
    {
        keywords: ['project', 'projects', 'built', 'build', 'portfolio'],
        answer: "He's built <strong>Courtside</strong>, an NBA forecasting platform, as well as a full-stack <strong>Spotify Personality</strong> web app (Next.js + Spotify OAuth), a <strong>Flight Delay & Airline Performance</strong> analytics pipeline on 5.2M+ flights (Python/PostgreSQL/Tableau), a 3D-printed <strong>Universal Toy Car</strong>, and a <strong>Heat Transfer Analysis</strong> project in MATLAB. Ask about any one by name for more detail."
    },
    {
        keywords: ['spotify'],
        answer: "<strong>Spotify Personality</strong> is a full-stack music-personality app — Spotify OAuth 2.0 login, 3 custom Next.js API routes processing top artists/tracks/playlists, and a responsive multi-page UI on Vercel that maps listening history to 8 personality archetypes."
    },
    {
        keywords: ['flight', 'airline', 'delay', 'tableau', 'data analysis', 'data analyst'],
        answer: "The <strong>Flight Delay & Airline Performance</strong> project analyzed 5.2M+ U.S. flights from BTS government data — normalized PostgreSQL schema, 8 advanced SQL queries, and a 3-page Tableau dashboard. Key finding: Late Aircraft delays drove 41.2% of disruptions across 6 major carriers."
    },
    {
        keywords: ['toy car', 'car', 'id3ea', 'universal design'],
        answer: "The <strong>Universal Toy Car</strong> was a 4-person team project — a 3D-printed electromechanical toy car built in Fusion 360 and printed on a Bambu Lab, meeting 100% of the ID3EA course's universal-design specs."
    },
    {
        keywords: ['heat transfer', 'heat', 'thermal', 'matlab'],
        answer: "For <strong>Heat Transfer Analysis</strong>, he led a 5-person team through six experimental trials comparing conductive heat transfer across metal/nonmetal stacks, validating results against MATLAB-modeled simulations."
    },
    {
        keywords: ['experience', 'work', 'job', 'career', 'intern', 'internship'],
        answer: "He's currently <strong>Center Director</strong> at Code Ninjas, running 8–10 class blocks a week and managing 4–7 Senseis, after starting there as a <strong>Coding Sensei</strong>. Before that, he was an <strong>Engineering Intern</strong> at NJIT's STEMx program, cutting design iteration time from 2 weeks to 5 days."
    },
    {
        keywords: ['code ninjas', 'sensei', 'teach', 'teaching', 'director'],
        answer: "At <strong>Code Ninjas</strong> he's Center Director, overseeing a roster of 75–110 students and a team of 4–7 Senseis at a 7:1 student-to-instructor ratio. He started as a Coding Sensei teaching JavaScript and Godot through the CREATE curriculum."
    },
    {
        keywords: ['njit', 'stemx'],
        answer: "His NJIT STEMx internship (July 2024) focused on rapid prototyping, robotics, and electronics — he cut design iteration time from 2 weeks to 5 days and delivered 3 production-ready prototypes, presenting to 30+ peers and mentors."
    },
    {
        keywords: ['school', 'university', 'college', 'education', 'study', 'studying', 'gpa', 'major'],
        answer: "He's a <strong>Computer Engineering</strong> student at <strong>Rutgers University</strong> (expected May 2028), holding a 3.5/4.0 GPA and on the Dean's List, with the James and Edna Noe Endowed Scholarship."
    },
    {
        keywords: ['contact', 'email', 'reach', 'hire', 'linkedin', 'github', 'connect'],
        answer: "Best way to reach him is through the <strong>Contact</strong> section below, or directly at <strong>nilkanthpat23@gmail.com</strong>. He's also on LinkedIn and GitHub — links are in the nav and footer."
    },
    {
        keywords: ['who', 'about', 'yourself', 'you'],
        answer: "He's a second-year Computer Engineering student at Rutgers, currently Center Director at Code Ninjas, with hands-on experience in full-stack web dev, data analysis, and rapid prototyping. Ask me about his skills, projects, or experience for specifics."
    },
    {
        keywords: ['volunteer', 'off-tech', 'outside tech', 'community'],
        answer: "<strong>Beyond tech</strong>, he is actively involved in <strong>community leadership and service</strong>. Since July 2021, he has served as a <strong>Youth Mentorship Leader</strong> at <strong>BAPS Shri Swaminarayan Sanstha</strong> in Robbinsville, NJ, mentoring and teaching kids in grades 1–8. He also regularly supports local community initiatives, including <strong>charity walkathons</strong> and <strong>tree-planting drives</strong>."
    },
    {
        keywords: ['free-time', 'hobbies'],
        answer: "In his free time, he stays active by <strong>playing basketball with friends</strong> and following sports closely. He's a big <strong>Los Angeles Lakers</strong> fan, considers <strong>LeBron James</strong> his favorite player, and also tunes in to watch <strong>football</strong>. When unwinding, he's almost always listening to music—his favorite artists include <strong>Drake</strong>, <strong>Don Toliver</strong>, and <strong>The Weeknd</strong>."
    }
];

const AI_COURTSIDE = {
    overview: "His latest project is <strong><a href='#courtside'>Courtside</a></strong>, an NBA forecasting platform built on six seasons of data: 6,399 games and nearly 3 million play-by-play events. He ingested the data into PostgreSQL and engineered rolling team and player features in pandas. The Next.js app shows live win probabilities, game replays, and SHAP explanations, with a six-tool Cloudflare Workers AI analyst for game data and forecasts.",
    performance: "On held-out 2025–26 NBA data, <strong>Courtside</strong> predicted <strong>67.5% of pregame winners</strong> and reached <strong>77.9% accuracy across sampled in-game states</strong> using XGBoost and LightGBM. He tracked experiments in MLflow.",
    player: "For <strong>Courtside</strong>, he trained LightGBM models with prediction ranges for points, rebounds, and assists. The scoring model achieved a mean absolute error of <strong>4.83 points</strong>, a <strong>2.7% improvement</strong> over the 10-game rolling average baseline of 4.96 points."
};

const AI_SKILL_TOPICS = [
    {
        pattern: /\btypescript\b/,
        answer: "Yes. <strong>TypeScript</strong> is one of his programming skills alongside Python, SQL, JavaScript, HTML/CSS, and MATLAB."
    },
    {
        pattern: /\b(?:machine learning|ml|scikit[ -]learn|sklearn|xgboost|lightgbm|shap|mlflow)\b/,
        answer: "His machine-learning toolkit includes <strong>scikit-learn, XGBoost, LightGBM, SHAP, and MLflow</strong>. In Courtside, he used XGBoost and LightGBM for predictions, SHAP for explanations, and MLflow to track experiments."
    },
    {
        pattern: /\b(?:sqlalchemy|ctes?|window functions?|joins?|relational schema(?: design)?|data cleaning)\b/,
        answer: "His data engineering skills include <strong>PostgreSQL, SQLAlchemy, relational schema design, and data cleaning</strong>. He also uses SQL CTEs, window functions, and joins, including in his Flight Delay &amp; Airline Performance Analysis."
    },
    {
        pattern: /\b(?:power\s*bi|pivot\s*tables?|power query|recharts|fastapi|rest apis?)\b/,
        answer: "His BI and web toolkit includes <strong>Power BI, Excel (PivotTables and Power Query), Recharts, FastAPI, and REST APIs</strong>, alongside Tableau, Next.js, and Vercel."
    },
    {
        pattern: /\b(?:docker|cloudflare(?: workers(?: ai)?)?|codex|claude(?: code)?)\b/,
        answer: "His developer toolkit includes <strong>Docker, Cloudflare Workers AI, Codex, and Claude Code</strong>. For Courtside, he built a Cloudflare Workers AI analyst with six tools and used Codex to develop and test the tool calls."
    }
];

const AI_FALLBACK = "I don't have a specific answer for that one — but you can ask me about his <strong>skills</strong>, <strong>projects</strong>, <strong>experience</strong>, or <strong>education</strong>. For anything else, the Contact section will get you a real answer from him.";

function getAIAnswer(question) {
    const q = question.toLowerCase().trim();
    const isCourtsideQuestion = /\b(?:courtside|nba|(?:latest|newest|new|most recent) project)\b/.test(q);

    if (isCourtsideQuestion) {
        if (/\b(?:player (?:scoring|predictions?|forecasts?|props|points)|mae|rebounds|assists)\b/.test(q)) {
            return AI_COURTSIDE.player;
        }
        if (/\b(?:accurate|accuracy|performance|results?|metrics?|how well)\b/.test(q)) {
            return AI_COURTSIDE.performance;
        }
        if (/\b(?:source|github|repo(?:sitory)?)\b/.test(q)) {
            return 'The Courtside source is on <a href="https://github.com/nilkanth-p23/nba-platform" target="_blank" rel="noopener">GitHub</a>.';
        }
        return AI_COURTSIDE.overview;
    }

    const skillTopics = AI_SKILL_TOPICS.filter(topic => topic.pattern.test(q));
    if (skillTopics.length) return skillTopics.map(topic => topic.answer).join('<br><br>');

    let best = null;
    let bestScore = 0;

    AI_KNOWLEDGE.forEach(entry => {
        let score = 0;
        entry.keywords.forEach(kw => {
            if (q.includes(kw)) score += kw.length;
        });
        if (score > bestScore) {
            bestScore = score;
            best = entry;
        }
    });

    return best ? best.answer : AI_FALLBACK;
}

function initAIChat() {
    const messages    = document.getElementById('aiMessages');
    const form        = document.getElementById('aiForm');
    const input       = document.getElementById('aiInput');
    const suggestions = document.getElementById('aiSuggestions');
    if (!form || !messages || !input) return;

    function scrollToBottom() {
        messages.scrollTop = messages.scrollHeight;
    }

    function addMessage(text, who) {
        const el = document.createElement('div');
        el.className = 'ai-msg ' + (who === 'user' ? 'ai-user' : 'ai-bot');
        if (who === 'user') el.textContent = text;
        else el.innerHTML = text;
        messages.appendChild(el);
        scrollToBottom();
    }

    function ask(question) {
        if (!question.trim()) return;

        addMessage(question, 'user');
        input.value = '';

        const typing = document.createElement('div');
        typing.className = 'ai-typing';
        typing.innerHTML = '<span></span><span></span><span></span>';
        messages.appendChild(typing);
        scrollToBottom();

        const delay = 500 + Math.random() * 500;
        setTimeout(() => {
            typing.remove();
            addMessage(getAIAnswer(question), 'bot');
        }, delay);
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        ask(input.value);
    });

    if (suggestions) {
        suggestions.querySelectorAll('.ai-chip').forEach(chip => {
            chip.addEventListener('click', () => ask(chip.dataset.q));
        });
    }
}

/* ── INIT ────────────────────────────────────────────────────────
   Run all modules once the DOM is ready.
   ─────────────────────────────────────────────────────────────── */
function init() {
    initMobileNav();
    initTheme();
    initSkillPreview();
    initPortfolioControls();
    initYear();
    initForm();
    initAIChat();
}

document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();