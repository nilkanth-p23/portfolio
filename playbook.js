'use strict';

function initBasketballEntrance() {
    const root = document.documentElement;
    if (!root.hasAttribute('data-basketball-intro')) return;

    const overlay = document.getElementById('shotTransition');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    function finish() {
        root.removeAttribute('data-basketball-intro');
        listeners.abort();
    }

    overlay.addEventListener('animationend', event => {
        if (event.target === overlay && event.animationName === 'portfolio-reveal') finish();
    }, options);
    document.addEventListener('keydown', finish, options);
    document.addEventListener('pointerdown', finish, options);
    window.addEventListener('scroll', finish, { ...options, passive: true, once: true });
    motion.addEventListener('change', finish, options);
}

initBasketballEntrance();
