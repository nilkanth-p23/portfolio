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

function initMusicToggle() {
    const button = document.getElementById('musicToggle');
    const label = button.querySelector('span');
    let audio;
    let output;
    let timer;
    let request = 0;

    function stop() {
        request++;
        clearTimeout(timer);
        output?.disconnect();
        output = null;
        button.setAttribute('aria-pressed', 'false');
        label.textContent = 'Play loop';
    }

    button.hidden = typeof AudioContext !== 'function';
    button.addEventListener('click', async () => {
        if (output) {
            stop();
            return;
        }

        const next = ++request;
        try {
            audio ||= new AudioContext();
            await audio.resume();
        } catch {
            label.textContent = 'Audio unavailable';
            return;
        }
        if (next !== request) return;

        output = audio.createGain();
        output.gain.value = .15;
        output.connect(audio.destination);
        const start = audio.currentTime + .03;
        [220, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 196].forEach((frequency, index) => {
            const oscillator = audio.createOscillator();
            const envelope = audio.createGain();
            const beat = start + index * .3;
            oscillator.type = 'triangle';
            oscillator.frequency.value = frequency;
            envelope.gain.setValueAtTime(.001, beat);
            envelope.gain.exponentialRampToValueAtTime(.65, beat + .03);
            envelope.gain.exponentialRampToValueAtTime(.001, beat + .27);
            oscillator.connect(envelope).connect(output);
            oscillator.start(beat);
            oscillator.stop(beat + .3);
        });
        button.setAttribute('aria-pressed', 'true');
        label.textContent = 'Stop loop';
        timer = setTimeout(stop, 2430);
    });
}

initBasketballEntrance();
initMusicToggle();
