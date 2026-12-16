'use strict';

function initBasketballEntrance() {
    const root = document.documentElement;
    if (!root.hasAttribute('data-basketball-intro')) return;

    const overlay = document.getElementById('shotTransition');
    const video = document.getElementById('shotVideo');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    let timeout;

    function finish() {
        clearTimeout(timeout);
        video.pause();
        root.removeAttribute('data-basketball-intro');
        listeners.abort();
    }

    video.addEventListener('playing', () => {
        clearTimeout(timeout);
        timeout = setTimeout(finish, 4300);
    }, { ...options, once: true });
    video.addEventListener('ended', () => {
        root.dataset.heroReveal = '';
        overlay.classList.add('is-revealing');
    }, options);
    overlay.addEventListener('animationend', event => {
        if (event.target === overlay && event.animationName === 'portfolio-reveal') finish();
    }, options);
    document.addEventListener('keydown', finish, options);
    document.addEventListener('pointerdown', finish, options);
    window.addEventListener('scroll', () => {
        if (window.scrollY > 0) finish();
    }, { ...options, passive: true });
    motion.addEventListener('change', finish, options);

    video.src = matchMedia('(orientation: portrait)').matches
        ? 'files/intro-jump-shot-mobile.mp4' : 'files/intro-jump-shot.mp4';
    video.muted = true;
    timeout = setTimeout(finish, 1400);
    video.play().catch(finish);
}

initBasketballEntrance();
