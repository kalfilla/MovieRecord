/* MovieRecord Prototype Studio v5 — Reusable Gated Pipeline Stepper */
(function (global) {
  'use strict';

  function render(container, opts) {
    const o = opts || {};
    const steps = Array.isArray(o.steps) ? o.steps : [];
    const activeId = o.activeId;
    const demoFreeJump = !!o.demoFreeJump;

    container.textContent = '';
    const nav = document.createElement('nav');
    nav.className = 'mr-stepper';
    nav.setAttribute('aria-label', o.ariaLabel || 'Pipeline steps');

    steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const locked = step.status === 'blocked' && !demoFreeJump;
      btn.className =
        'mr-step' +
        (step.id === activeId ? ' mr-step--active' : '') +
        (step.status === 'done' ? ' mr-step--done' : '') +
        (locked ? ' mr-step--blocked' : '');
      btn.disabled = locked;
      if (step.id === activeId) btn.setAttribute('aria-current', 'step');
      if (step.title) btn.title = step.title;

      const num = document.createElement('span');
      num.className = 'mr-step__num';
      num.textContent = step.status === 'done' ? '✓' : locked ? '🔒' : String(idx + 1);
      const lbl = document.createElement('span');
      lbl.textContent = step.label;
      btn.append(num, lbl);

      btn.addEventListener('click', () => {
        if (!locked && typeof o.onSelect === 'function') o.onSelect(step.id);
      });
      nav.appendChild(btn);

      if (idx < steps.length - 1) {
        const sep = document.createElement('span');
        sep.className = 'mr-stepper__sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '→';
        nav.appendChild(sep);
      }
    });

    if (typeof o.onToggleDemo === 'function') {
      const demo = document.createElement('label');
      demo.className = 'mr-stepper__demo';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = demoFreeJump;
      cb.addEventListener('change', () => o.onToggleDemo(cb.checked));
      demo.append(cb, document.createTextNode(o.demoLabel || 'Demo: desbloquear pasos'));
      nav.appendChild(demo);
    }

    container.appendChild(nav);
  }

  global.MovieRecordStepper = { render };
})(window);
