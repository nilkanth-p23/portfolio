'use strict';

function initHeroDots() {
    const hero = document.getElementById('home');
    const canvas = document.getElementById('heroDots');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, frame;
    let x = -1000;
    let y = -1000;

    function draw() {
        frame = 0;
        ctx.clearRect(0, 0, width, height);
        const dark = document.documentElement.dataset.theme !== 'light';
        const color = dark ? '151, 146, 249' : '74, 69, 154';
        const radius = 145;
        for (let col = width % 26 / 2; col < width; col += 26) {
            for (let row = height % 26 / 2; row < height; row += 26) {
                const dx = col - x;
                const dy = row - y;
                const distance = Math.hypot(dx, dy);
                const influence = distance >= radius ? 0 : (1 - distance / radius) ** 2;
                ctx.beginPath();
                ctx.arc(col + dx * influence * .36, row + dy * influence * .36, 1 + influence * 2.2, 0, 2 * Math.PI);
                ctx.fillStyle = 'rgba(' + color + ', ' + (.19 + influence * .65) + ')';
                ctx.fill();
            }
        }
    }

    function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function reset() {
        x = y = -1000;
        schedule();
    }

    new ResizeObserver(() => {
        const scale = Math.min(devicePixelRatio || 1, 2);
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        reset();
    }).observe(canvas);

    hero.addEventListener('pointermove', event => {
        if (!pointer.matches || motion.matches || event.pointerType !== 'mouse') return;
        const bounds = canvas.getBoundingClientRect();
        x = event.clientX - bounds.left;
        y = event.clientY - bounds.top;
        schedule();
    }, { passive: true });
    hero.addEventListener('pointerleave', reset);
    motion.addEventListener('change', reset);
    pointer.addEventListener('change', reset);
    document.getElementById('themeToggle').addEventListener('click', schedule);
}

function initNavIndicator() {
    const links = [...document.querySelectorAll('#navLinks a')];
    const sections = links.map(link => document.querySelector(link.hash));
    let frame;
    function update() {
        frame = 0;
        const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= 125);
        links.forEach((link, index) => {
            if (index === Math.max(0, active)) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    window.addEventListener('scroll', () => {
        if (!frame) frame = requestAnimationFrame(update);
    }, { passive: true });
    update();
}

function initProfileSwitch() {
    const controls = document.getElementById('profileSwitch');
    const buttons = [...controls.querySelectorAll('button')];
    const panels = new Map(buttons.map(button => [button.dataset.panel, document.getElementById(button.dataset.panel)]));

    function select(id) {
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.panel === id)));
        panels.forEach((panel, key) => { panel.hidden = key !== id; });
    }

    function selectFromHash() {
        const id = location.hash.slice(1);
        if (panels.has(id)) select(id);
    }

    controls.hidden = false;
    select('experience');
    selectFromHash();
    window.addEventListener('hashchange', selectFromHash);
    controls.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (button) select(button.dataset.panel);
    });
}

function initReveals() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-arriving');
            observer.unobserve(entry.target);
        });
    }, { threshold: .08 });
    document.querySelectorAll('.about-grid, .skill-preview-head, .exp-card, .education-note, .interests .playbook, .section-heading, .proj, .skill-group, .contact-form')
        .forEach(element => observer.observe(element));
}

initNavIndicator();
initHeroDots();
initProfileSwitch();
initReveals();

function initHeroEntrance() {
    const heading = document.getElementById('home-title');
    const name = heading.textContent;
    heading.setAttribute('aria-label', name);
    heading.replaceChildren(...name.split(' ').map((word, index) => {
        const group = document.createElement('span');
        group.className = 'hero-word';
        group.setAttribute('aria-hidden', 'true');
        [...word].forEach((letter, position) => {
            const glyph = document.createElement('span');
            glyph.textContent = letter;
            glyph.style.setProperty('--letter', index * 8 + position);
            group.append(glyph);
        });
        return group;
    }));
}

function initProjectDetails() {
    document.querySelectorAll('.proj').forEach((card, index) => {
        const summary = card.querySelector(':scope > p:not(.pdate)');
        const badges = card.querySelector('.pbadges');
        const tags = [...badges.querySelectorAll(':scope > span')];
        const toggle = document.createElement('button');
        const title = card.querySelector('h3').textContent.trim();
        summary.id = 'project-summary-' + index;
        toggle.type = 'button';
        toggle.className = 'project-more';
        toggle.textContent = 'Read more ⌄';
        toggle.setAttribute('aria-label', 'Read more about ' + title);
        toggle.setAttribute('aria-controls', summary.id);
        toggle.setAttribute('aria-expanded', 'false');
        summary.classList.add('project-summary');
        summary.after(toggle);
        toggle.addEventListener('click', () => {
            const expanded = card.classList.toggle('is-expanded');
            toggle.setAttribute('aria-expanded', String(expanded));
            toggle.setAttribute('aria-label', (expanded ? 'Read less about ' : 'Read more about ') + title);
            toggle.textContent = expanded ? 'Read less ⌃' : 'Read more ⌄';
        });
        new ResizeObserver(() => {
            if (!card.classList.contains('is-expanded')) toggle.hidden = summary.scrollHeight <= summary.clientHeight + 1;
        }).observe(summary);

        if (tags.length <= 4) return;
        const overflow = tags.slice(4);
        const more = document.createElement('button');
        more.type = 'button';
        more.className = 'project-more-tags';
        more.textContent = '+' + overflow.length;
        more.setAttribute('aria-label', 'Show ' + overflow.length + ' more technologies for ' + title);
        more.setAttribute('aria-expanded', 'false');
        overflow.forEach(tag => { tag.hidden = true; });
        badges.append(more);
        more.addEventListener('click', () => {
            const expanded = more.getAttribute('aria-expanded') === 'false';
            more.setAttribute('aria-expanded', String(expanded));
            more.setAttribute('aria-label', expanded ? 'Show fewer technologies for ' + title : 'Show ' + overflow.length + ' more technologies for ' + title);
            more.textContent = expanded ? '−' : '+' + overflow.length;
            overflow.forEach(tag => { tag.hidden = !expanded; });
        });
    });
}

function initBackToTop() {
    const link = document.getElementById('backToTop');
    const update = () => { link.hidden = scrollY < innerHeight * .6; };
    window.addEventListener('scroll', update, { passive: true });
    update();
}

initHeroEntrance();
initProjectDetails();
initBackToTop();
