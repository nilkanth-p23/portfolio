'use strict';

function initBasketballEntrance() {
    const open = document.getElementById('portfolioOpen');
    const overlay = document.getElementById('shotTransition');
    const ball = overlay.querySelector('.shot-ball');
    const heading = document.getElementById('aboutTitle');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let phase = 'idle';

    function revealPortfolio() {
        if (phase !== 'shot') return;
        phase = 'reveal';
        if (location.hash !== open.hash) history.pushState(null, '', open.hash);
        heading.closest('section').scrollIntoView({ behavior: 'instant' });
        heading.focus({ preventScroll: true });
        overlay.classList.add('is-revealing');
    }

    open.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || motion.matches) return;
        event.preventDefault();
        if (phase !== 'idle') return;
        phase = 'shot';
        overlay.hidden = false;
    });
    ball.addEventListener('animationend', revealPortfolio);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') revealPortfolio();
    });
    motion.addEventListener('change', () => {
        if (motion.matches) revealPortfolio();
    });
    overlay.addEventListener('animationend', event => {
        if (event.target !== overlay || phase !== 'reveal') return;
        overlay.hidden = true;
        overlay.classList.remove('is-revealing');
        phase = 'idle';
    });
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
