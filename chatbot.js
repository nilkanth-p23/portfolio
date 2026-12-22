'use strict';

function renderChatMarkdown(container, markdown) {
    function inline(parent, line) {
        const pattern = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(((?:https:\/\/|mailto:|#)[^\s)]+)\)/g;
        let offset = 0;
        for (const match of line.matchAll(pattern)) {
            parent.append(line.slice(offset, match.index));
            const element = document.createElement(match[1] ? 'strong' : match[2] ? 'code' : 'a');
            element.textContent = match[1] || match[2] || match[3];
            if (match[4]) element.href = match[4];
            parent.append(element);
            offset = match.index + match[0].length;
        }
        parent.append(line.slice(offset));
    }

    const result = document.createDocumentFragment();
    let list;
    for (const line of markdown.split('\n')) {
        if (line.startsWith('- ')) {
            if (!list) {
                list = document.createElement('ul');
                result.append(list);
            }
            const item = document.createElement('li');
            inline(item, line.slice(2));
            list.append(item);
        } else {
            list = null;
            if (!line.trim()) continue;
            const paragraph = document.createElement('p');
            inline(paragraph, line);
            result.append(paragraph);
        }
    }
    container.replaceChildren(result);
}

function initAIChat() {
    const widget = document.getElementById('assistant');
    const welcome = document.getElementById('aiWelcome');
    const messages = document.getElementById('aiMessages');
    const form = document.getElementById('aiForm');
    const input = document.getElementById('aiInput');
    const stop = document.getElementById('aiStop');
    const reset = document.getElementById('aiReset');
    let active;

    function scrollToLatest() {
        messages.scrollTop = messages.scrollHeight;
    }

    function button(label, className, action) {
        const control = document.createElement('button');
        control.type = 'button';
        control.className = className;
        control.textContent = label;
        control.addEventListener('click', action);
        return control;
    }

    function finish() {
        if (!active) return;
        const { reply, status, timer, shown, intent, question } = active;
        active = null;
        clearTimeout(timer);
        stop.hidden = true;
        messages.removeAttribute('aria-busy');
        status.remove();
        reply.classList.remove('ai-streaming');
        if (!shown) {
            reply.textContent = 'Response stopped.';
        }

        const actions = document.createElement('div');
        actions.className = 'ai-actions';
        const copy = button('Copy', 'ai-control', async () => {
            try {
                await navigator.clipboard.writeText(shown);
                copy.textContent = '✓ Copied!';
            } catch {
                copy.textContent = 'Copy unavailable';
            }
            setTimeout(() => { copy.textContent = 'Copy'; }, 1400);
        });
        if (shown) actions.append(copy);
        actions.append(button('Regenerate', 'ai-control', () => generate(question, reply)));
        reply.append(actions);

        const followups = document.createElement('div');
        followups.className = 'ai-suggestions ai-followups';
        for (const label of intent.next) {
            const chip = button(label, 'ai-chip', () => ask(label));
            followups.append(chip);
        }
        reply.append(followups);
        scrollToLatest();
    }

    function generate(question, reply) {
        finish();
        const intent = matchChatIntent(question);
        const chunks = intent.answer.match(/\S+\s*/g) || [];
        const status = document.createElement('p');
        status.className = 'ai-thinking';
        status.textContent = 'Thinking…';
        const content = document.createElement('div');
        content.className = 'ai-answer';
        reply.replaceChildren(status, content);
        messages.setAttribute('aria-busy', 'true');
        stop.hidden = false;
        const run = { intent, reply, question, status, shown: '', timer: null };
        active = run;
        scrollToLatest();

        let index = 0;
        function stream() {
            if (active !== run) return;
            status.hidden = true;
            reply.classList.add('ai-streaming');
            run.shown += chunks.slice(index, index + 2).join('');
            index += 2;
            renderChatMarkdown(content, run.shown);
            scrollToLatest();
            if (index >= chunks.length) finish();
            else run.timer = setTimeout(stream, 24 + Math.random() * 38);
        }
        run.timer = setTimeout(stream, 400 + Math.random() * 300);
    }

    function ask(value) {
        const question = value.trim();
        if (!question) return;
        welcome.hidden = true;
        messages.hidden = false;
        input.value = '';
        const user = document.createElement('div');
        user.className = 'ai-msg ai-user';
        user.textContent = question;
        const reply = document.createElement('div');
        reply.className = 'ai-msg ai-bot';
        messages.append(user, reply);
        generate(question, reply);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        ask(input.value);
    });
    widget.querySelectorAll('#aiWelcome [data-q]').forEach(chip => {
        chip.addEventListener('click', () => ask(chip.dataset.q));
    });
    stop.addEventListener('click', finish);
    reset.addEventListener('click', () => {
        if (active) clearTimeout(active.timer);
        active = null;
        messages.replaceChildren();
        messages.removeAttribute('aria-busy');
        messages.hidden = true;
        stop.hidden = true;
        input.value = '';
        welcome.hidden = false;
        input.focus({ preventScroll: true });
    });
}
