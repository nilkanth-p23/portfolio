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