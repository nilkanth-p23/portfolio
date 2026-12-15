'use strict';

(() => {
    const canvas = document.getElementById('playCanvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const title = document.getElementById('sceneTitle');
    const description = document.getElementById('sceneDescription');
    const label = document.getElementById('sceneLabel');
    const action = document.getElementById('sceneAction');
    const controls = document.getElementById('sceneControls');
    const buttons = [...controls.querySelectorAll('button')];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const ink = '#a9babc';
    const orange = '#ff9e6e';
    const mint = '#afe0bd';
    let scene = 'court';
    let frame;
    let audio;
    let audioBus;
    let soundEnds;
    let soundRequest = 0;

    const scenes = {
        court: ['01 / BASKETBALL', 'From downtown', 'A jump shot drawn as a play diagram.', 'Replay shot ↻', 1350, drawCourt],
        music: ['02 / MUSIC', 'On rotation', 'An original eight-note loop. Sound starts when you press play.', 'Play loop ▶', 2400, drawMusic],
        flight: ['03 / AVIATION', 'Final approach', 'An illustrated approach into Newark Liberty.', 'Replay approach ↻', 1600, drawFlight]
    };

    function line(points, color = ink, width = 1, dash = []) {
        ctx.beginPath();
        ctx.setLineDash(dash);
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.stroke();
        ctx.setLineDash([]);
    }

    function ring(x, y, radius, color = ink, width = 1) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
    }

    function dot(x, y, radius, color) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
    }

    function text(value, x, y, color = ink, size = 13) {
        ctx.fillStyle = color;
        ctx.font = size + 'px "IBM Plex Mono", monospace';
        ctx.fillText(value, x, y);
    }

    function backdrop() {
        ctx.fillStyle = '#192c35';
        ctx.fillRect(0, 0, 620, 410);
        for (let x = 20; x < 620; x += 20) {
            for (let y = 20; y < 410; y += 20) dot(x, y, 1, '#38505a');
        }
    }

    function shot(t) {
        if (t > .9) return [482, 212 + (t - .9) * 650];
        const p = t / .9;
        return [167 + 315 * p, 208 + 4 * p - 158 * Math.sin(Math.PI * p)];
    }

    function drawCourt(t) {
        const courtLine = '#719097';
        line([[52, 343], [566, 343], [566, 110], [52, 110], [52, 343]], courtLine);
        line([[566, 180], [414, 180], [414, 282], [566, 282]], courtLine);
        ctx.strokeStyle = courtLine;
        ctx.beginPath();
        ctx.arc(414, 231, 51, Math.PI / 2, 3 * Math.PI / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(541, 229, 197, Math.PI / 2 * .4, Math.PI * 1.8, false);
        // Clip the arc to the half-court outline.
        ctx.save();
        ctx.clip(new Path2D('M52 110H566V343H52Z'));
        ctx.stroke();
        ctx.restore();
        line([[502, 155], [502, 213]], '#d4dcda', 4);
        line([[502, 212], [466, 212]], orange, 4);
        line([[469, 215], [475, 242], [490, 242], [499, 215]], '#bbc9c8');
        line([[480, 215], [482, 242], [490, 215]], '#bbc9c8');

        // The shooter lifts into the release as the ball leaves the fingertips.
        const lift = 13 * Math.sin(Math.PI * Math.min(t * 2.4, 1));
        dot(144, 236 - lift, 10, '#efe9dc');
        line([[145, 252 - lift], [146, 285 - lift], [130, 310 - lift], [125, 333 - lift]], '#efe9dc', 6);
        line([[146, 285 - lift], [160, 307 - lift], [165, 331 - lift]], '#efe9dc', 6);
        line([[145, 253 - lift], [159, 234 - lift], [167, 215 - lift]], '#efe9dc', 5);
        line([[145, 255 - lift], [135, 237 - lift], [153, 218 - lift]], '#efe9dc', 4);
        line(Array.from({ length: 37 }, (_, i) => shot(i / 40)), orange, 1.5, [4, 7]);
        const [x, y] = shot(t);
        dot(x, y, 9, orange);
        line([[x - 6, y - 5], [x, y], [x + 6, y + 5]], '#804026');
        if (t > .9) ring(482, 212, 25 + 40 * (t - .9), '#ff9e6e77', 1.5);
        text('SHOT TRAJECTORY', 52, 51);
        text(t > .9 ? 'SHOT MADE' : '3-POINT ATTEMPT', 52, 379, orange);
    }

    function drawMusic(t) {
        const centerX = 193;
        const centerY = 206;
        dot(centerX, centerY, 127, '#101f27');
        for (let radius = 58; radius <= 123; radius += 7) ring(centerX, centerY, radius, '#45606b');
        dot(centerX, centerY, 52, orange);
        dot(centerX, centerY, 5, '#141f26');
        const angle = t * Math.PI * 4;
        dot(centerX + 30 * Math.cos(angle), centerY + 30 * Math.sin(angle), 4, '#192c35');
        line([[306, 83], [298, 128], [267, 174]], '#e5dbcb', 6);
        const beat = Math.min(7, Math.floor(t * 8));
        const levels = [46, 103, 70, 140, 56, 119, 83, 146];
        levels.forEach((height, i) => line([[357 + i * 27, 279], [357 + i * 27, 279 - height]], i === beat ? orange : '#78979e', 11));
        text('LOOP / 8 NOTES', 357, 325);
        text('THE WEEKND · DRAKE · DON TOLIVER', 51, 369, '#f3cfb6');
    }

    function drawFlight(t) {
        const path = [[72, 270], [160, 231], [324, 183], [468, 183]];
        [58, 106, 154].forEach(radius => ring(388, 183, radius, '#436267'));
        line([[388, 29], [388, 337]], '#436267');
        line([[234, 183], [542, 183]], '#436267');
        line(path, mint, 2, [5, 7]);
        line([[458, 174], [552, 174], [552, 192], [458, 192], [458, 174]], '#dae5dc', 2);
        line([[462, 183], [550, 183]], '#dae5dc', 1, [4, 6]);
        const segment = Math.min(2, Math.floor(t * 3));
        const fraction = t * 3 - segment;
        const [a, b] = [path[segment], path[segment + 1]];
        const x = a[0] + (b[0] - a[0]) * fraction;
        const y = a[1] + (b[1] - a[1]) * fraction;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
        line([[-14, 0], [14, 0]], orange, 4);
        line([[4, 0], [-6, -14], [-6, 14], [4, 0]], orange, 2);
        ctx.restore();
        text('EWR / ILLUSTRATED APPROACH', 51, 51);
        text('NEWARK LIBERTY', 398, 244, mint);
    }

    function render(progress) {
        backdrop();
        scenes[scene][5](progress);
    }

    function animate() {
        cancelAnimationFrame(frame);
        if (reducedMotion.matches) {
            render(1);
            return;
        }
        const start = performance.now();
        const duration = scenes[scene][4];
        function tick(now) {
            const progress = Math.min(1, (now - start) / duration);
            render(progress);
            if (progress < 1) frame = requestAnimationFrame(tick);
        }
        render(0);
        frame = requestAnimationFrame(tick);
    }

    function stopSound() {
        soundRequest++;
        clearTimeout(soundEnds);
        if (audioBus) audioBus.disconnect();
        audioBus = null;
        if (scene === 'music') action.textContent = scenes.music[3];
    }

    async function playLoop() {
        if (audioBus) {
            stopSound();
            cancelAnimationFrame(frame);
            render(0);
            return;
        }
        const request = ++soundRequest;
        try {
            audio ||= new AudioContext();
            await audio.resume();
        } catch {
            if (scene === 'music' && request === soundRequest) description.textContent = 'Audio is unavailable in this browser.';
            return;
        }
        if (scene !== 'music' || request !== soundRequest) return;

        audioBus = audio.createGain();
        audioBus.gain.value = .15;
        audioBus.connect(audio.destination);
        const start = audio.currentTime + .03;
        [220, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 196].forEach((frequency, i) => {
            const note = audio.createOscillator();
            const envelope = audio.createGain();
            const beat = start + i * .3;
            note.type = 'triangle';
            note.frequency.value = frequency;
            envelope.gain.setValueAtTime(.001, beat);
            envelope.gain.exponentialRampToValueAtTime(.65, beat + .03);
            envelope.gain.exponentialRampToValueAtTime(.001, beat + .27);
            note.connect(envelope).connect(audioBus);
            note.start(beat);
            note.stop(beat + .3);
        });
        action.textContent = 'Stop loop ■';
        soundEnds = setTimeout(stopSound, 2430);
        animate();
    }

    function select(mode) {
        stopSound();
        cancelAnimationFrame(frame);
        scene = mode;
        const [code, name, summary, button] = scenes[mode];
        label.textContent = code;
        title.textContent = name;
        description.textContent = summary;
        action.textContent = button;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.scene === mode)));
        if (mode === 'music') render(0);
        else animate();
    }

    controls.hidden = false;
    action.hidden = false;
    controls.addEventListener('click', event => {
        const button = event.target.closest('button[data-scene]');
        if (button) select(button.dataset.scene);
    });
    action.addEventListener('click', () => scene === 'music' ? playLoop() : animate());
    reducedMotion.addEventListener('change', () => {
        cancelAnimationFrame(frame);
        render(scene === 'music' ? 0 : 1);
    });
    select('court');
})();
