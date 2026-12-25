/* MovieRecord Prototype Studio v3 — Standalone Keycloak 26 OIDC + PKCE Mock Login
 * Zero real network auth requests, zero real credentials, zero external CDNs.
 * Uses textContent for all dynamic strings.
 */
(function () {
  'use strict';

  const PREFS_KEY = 'mr.proto.preferences';

  const TXT = {
    es: {
      back: '← Volver al Manager',
      badge: 'PROTOTYPE · mock auth',
      realmPrefix: 'realm: ',
      title: 'Iniciar sesión en MovieRecord',
      sub: 'Flujo OIDC + PKCE simulado (Keycloak 26.4.7). No se envían credenciales reales.',
      userLabel: 'Usuario o correo sintético',
      userPlaceholder: 'operador@movierecord.test',
      pwLabel: 'Contraseña (mock)',
      pwShow: 'Mostrar',
      pwHide: 'Ocultar',
      otpLabel: 'Código OTP (6 dígitos, mock)',
      otpPlaceholder: '000000',
      submit: 'Simular inicio de sesión (PKCE)',
      submitMfa: 'Verificar OTP (mock)',
      submitDisabled: 'Cuenta deshabilitada',
      simTitle: 'Simulador de estados de sesión',
      stNormal: 'Normal',
      stInvalid: 'Credenciales inválidas',
      stDisabled: 'Cuenta deshabilitada',
      stExpired: 'Sesión expirada',
      stMfa: 'MFA requerido',
      msgInvalid: 'Error de autenticación: usuario o contraseña incorrectos (simulación).',
      msgDisabled: 'Esta cuenta está deshabilitada por el administrador del realm.',
      msgExpired: 'Tu sesión OIDC ha expirado. Inicia sesión de nuevo para continuar.',
      msgMfa: 'Se requiere verificación en dos pasos (TOTP) para completar el flujo PKCE.',
      msgMockOk:
        'Simulación completada: autorización PKCE local validada (no se generó token real).',
      msgMockNote: 'PKCE: code_challenge_method=S256 · client_id=movierecord-web · offline only',
      footer: '© 2026 MovieRecord · PROTOTYPE Keycloak 26 Mock',
      triggerGlitch: 'Probar efecto Glitch',
    },
    en: {
      back: '← Back to Manager',
      badge: 'PROTOTYPE · mock auth',
      realmPrefix: 'realm: ',
      title: 'Sign in to MovieRecord',
      sub: 'Simulated OIDC + PKCE flow (Keycloak 26.4.7). No real credentials are sent.',
      userLabel: 'Synthetic username or email',
      userPlaceholder: 'operator@movierecord.test',
      pwLabel: 'Password (mock)',
      pwShow: 'Show',
      pwHide: 'Hide',
      otpLabel: 'OTP code (6 digits, mock)',
      otpPlaceholder: '000000',
      submit: 'Simulate sign in (PKCE)',
      submitMfa: 'Verify OTP (mock)',
      submitDisabled: 'Account disabled',
      simTitle: 'Session state simulator',
      stNormal: 'Normal',
      stInvalid: 'Invalid credentials',
      stDisabled: 'Account disabled',
      stExpired: 'Session expired',
      stMfa: 'MFA required',
      msgInvalid: 'Authentication error: invalid username or password (simulation).',
      msgDisabled: 'This account has been disabled by the realm administrator.',
      msgExpired: 'Your OIDC session has expired. Please sign in again to continue.',
      msgMfa: 'Two-factor verification (TOTP) is required to complete the PKCE flow.',
      msgMockOk: 'Simulation complete: local PKCE check passed (no real token issued).',
      msgMockNote: 'PKCE: code_challenge_method=S256 · client_id=movierecord-web · offline only',
      footer: '© 2026 MovieRecord · PROTOTYPE Keycloak 26 Mock',
      triggerGlitch: 'Trigger Glitch effect',
    },
    ca: {
      back: '← Tornar al Manager',
      badge: 'PROTOTYPE · mock auth',
      realmPrefix: 'realm: ',
      title: 'Inicia sessió a MovieRecord',
      sub: 'Flux OIDC + PKCE simulat (Keycloak 26.4.7). No s’envien credencials reals.',
      userLabel: 'Usuari o correu sintètic',
      userPlaceholder: 'operador@movierecord.test',
      pwLabel: 'Contrasenya (mock)',
      pwShow: 'Mostra',
      pwHide: 'Amaga',
      otpLabel: 'Codi OTP (6 dígits, mock)',
      otpPlaceholder: '000000',
      submit: 'Simula inici de sessió (PKCE)',
      submitMfa: 'Verifica OTP (mock)',
      submitDisabled: 'Compte deshabilitat',
      simTitle: 'Simulador d’estats de sessió',
      stNormal: 'Normal',
      stInvalid: 'Credencials invàlides',
      stDisabled: 'Compte deshabilitat',
      stExpired: 'Sessió expirada',
      stMfa: 'MFA requerit',
      msgInvalid: 'Error d’autenticació: usuari o contrasenya incorrectes (simulació).',
      msgDisabled: 'Aquest compte està deshabilitat per l’administrador del realm.',
      msgExpired: 'La teva sessió OIDC ha expirat. Torna a iniciar sessió per continuar.',
      msgMfa: 'Cal verificació en dos passos (TOTP) per completar el flux PKCE.',
      msgMockOk:
        'Simulació completada: autorització PKCE local validada (no s’ha generat cap token real).',
      msgMockNote: 'PKCE: code_challenge_method=S256 · client_id=movierecord-web · offline only',
      footer: '© 2026 MovieRecord · PROTOTYPE Keycloak 26 Mock',
      triggerGlitch: 'Prova efecte Glitch',
    },
  };

  function readStoredPrefs() {
    try {
      const raw = window.localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
      const legacy = window.localStorage.getItem('mr.prototype.preferences');
      if (legacy) {
        const parsed = JSON.parse(legacy);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_e) {
      // ignore storage errors
    }
    return { theme: 'dark', density: 'standard', language: 'es' };
  }

  function persistLanguage(lang) {
    try {
      const current = readStoredPrefs();
      current.language = lang;
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(current));
    } catch (_e) {
      // ignore
    }
  }

  function applyThemeAndDensity(prefs) {
    const root = document.documentElement;
    const theme =
      prefs.theme === 'light' ||
      prefs.theme === 'light-gray' ||
      prefs.theme === 'light-atelier' ||
      prefs.theme === 'office-daylight' ||
      prefs.theme === 'nordic-paper' ||
      prefs.theme === 'swiss-grid' ||
      prefs.theme === 'slate-dusk' ||
      prefs.theme === 'dark-gray' ||
      prefs.theme === 'system'
        ? prefs.theme
        : 'dark';
    const density =
      prefs.density === 'comfy'
        ? 'compact'
        : prefs.density === 'compact' || prefs.density === 'spacious'
          ? prefs.density
          : 'standard';
    root.dataset.theme = theme;
    root.dataset.density = density;
    if (theme === 'dark-gray' || theme === 'slate-dusk') {
      root.dataset.bsTheme = 'dark';
    } else if (
      theme === 'light-gray' ||
      theme === 'light-atelier' ||
      theme === 'office-daylight' ||
      theme === 'nordic-paper' ||
      theme === 'swiss-grid'
    ) {
      root.dataset.bsTheme = 'light';
    } else if (theme === 'system') {
      root.dataset.bsTheme =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark';
    } else {
      root.dataset.bsTheme = theme;
    }
  }

  const initialPrefs = readStoredPrefs();
  applyThemeAndDensity(initialPrefs);

  const state = {
    lang: ['es', 'en', 'ca'].includes(initialPrefs.language) ? initialPrefs.language : 'es',
    authState: 'normal', // normal | invalid | disabled | expired | mfa
    showPassword: false,
    feedback: null, // { kind: 'info' | 'warn' | 'error', text: string }
    username: 'operador@movierecord.test',
  };

  let glitchHandle = null;

  function render() {
    const l = TXT[state.lang] || TXT.es;
    document.documentElement.lang = state.lang;
    const root = document.getElementById('main-content');
    if (!root) return;

    const prevGlitchLogo = glitchHandle;
    if (prevGlitchLogo && typeof prevGlitchLogo.destroy === 'function') {
      prevGlitchLogo.destroy();
      glitchHandle = null;
    }

    root.textContent = '';

    const page = document.createElement('div');
    page.className = 'kc-page';

    // Top bar
    const topbar = document.createElement('header');
    topbar.className = 'kc-topbar';

    const back = document.createElement('a');
    back.className = 'kc-back';
    back.href = 'panel.html';
    back.textContent = l.back;

    const right = document.createElement('div');
    right.className = 'kc-topbar-right';

    const badge = document.createElement('span');
    badge.className = 'kc-proto-badge';
    badge.textContent = l.badge;

    const langGroup = document.createElement('div');
    langGroup.className = 'kc-lang-group';
    langGroup.setAttribute('role', 'group');
    langGroup.setAttribute('aria-label', 'Language');
    ['es', 'en', 'ca'].forEach((code) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kc-lang-btn';
      btn.textContent = code.toUpperCase();
      btn.setAttribute('aria-pressed', String(state.lang === code));
      btn.addEventListener('click', () => {
        state.lang = code;
        state.feedback = null;
        persistLanguage(code);
        render();
      });
      langGroup.appendChild(btn);
    });

    const leftBrand = document.createElement('div');
    leftBrand.className = 'kc-topbar-left';
    leftBrand.appendChild(badge);

    right.appendChild(langGroup);
    right.appendChild(back);
    topbar.appendChild(leftBrand);
    topbar.appendChild(right);

    // Main card
    const mainArea = document.createElement('div');
    mainArea.className = 'kc-main';

    const card = document.createElement('section');
    card.className = 'kc-card';
    card.setAttribute('aria-labelledby', 'kc-title');

    const logoWrap = document.createElement('div');
    logoWrap.className = 'kc-hero-logo';
    const fallbackImg = document.createElement('img');
    fallbackImg.src = 'brand/movierecord.svg';
    fallbackImg.alt = 'MovieRecord';
    logoWrap.appendChild(fallbackImg);

    const metaRow = document.createElement('div');
    metaRow.className = 'kc-meta-row';
    const realmPill = document.createElement('span');
    realmPill.className = 'kc-realm-pill';
    realmPill.textContent = l.realmPrefix + 'movierecord-dev';
    const glitchBtn = document.createElement('button');
    glitchBtn.type = 'button';
    glitchBtn.className = 'kc-sim-btn';
    glitchBtn.textContent = l.triggerGlitch;
    glitchBtn.addEventListener('click', () => {
      if (glitchHandle && typeof glitchHandle.trigger === 'function') {
        glitchHandle.trigger();
      }
    });
    metaRow.appendChild(realmPill);
    metaRow.appendChild(glitchBtn);

    const title = document.createElement('h1');
    title.id = 'kc-title';
    title.className = 'kc-title';
    title.textContent = l.title;

    const sub = document.createElement('p');
    sub.className = 'kc-sub';
    sub.textContent = l.sub;

    card.appendChild(logoWrap);
    card.appendChild(metaRow);
    card.appendChild(title);
    card.appendChild(sub);

    // Active auth-state alert
    const alertInfo = getAuthAlert(l);
    if (alertInfo) {
      const alertBox = document.createElement('div');
      alertBox.className = 'kc-alert kc-alert--' + alertInfo.kind;
      alertBox.setAttribute('role', alertInfo.kind === 'error' ? 'alert' : 'status');
      alertBox.textContent = alertInfo.text;
      card.appendChild(alertBox);
    }

    if (state.feedback) {
      const fbBox = document.createElement('div');
      fbBox.className = 'kc-alert kc-alert--' + state.feedback.kind;
      fbBox.setAttribute('role', 'status');
      fbBox.textContent = state.feedback.text;
      card.appendChild(fbBox);
    }

    // Form (mock only — never submits real credentials)
    const form = document.createElement('form');
    form.className = 'kc-form';
    form.setAttribute('autocomplete', 'off');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (state.authState === 'disabled') return;
      state.feedback = { kind: 'info', text: l.msgMockOk };
      render();
    });

    if (state.authState === 'mfa') {
      const otpField = document.createElement('div');
      otpField.className = 'kc-field';
      const otpLabel = document.createElement('label');
      otpLabel.className = 'kc-label';
      otpLabel.htmlFor = 'kc-otp';
      otpLabel.textContent = l.otpLabel;
      const otpInput = document.createElement('input');
      otpInput.id = 'kc-otp';
      otpInput.type = 'text';
      otpInput.inputMode = 'numeric';
      otpInput.maxLength = 6;
      otpInput.placeholder = l.otpPlaceholder;
      otpInput.className = 'kc-input';
      otpField.appendChild(otpLabel);
      otpField.appendChild(otpInput);
      form.appendChild(otpField);
    } else {
      const userField = document.createElement('div');
      userField.className = 'kc-field';
      const userLabel = document.createElement('label');
      userLabel.className = 'kc-label';
      userLabel.htmlFor = 'kc-username';
      userLabel.textContent = l.userLabel;
      const userInput = document.createElement('input');
      userInput.id = 'kc-username';
      userInput.type = 'text';
      userInput.className = 'kc-input';
      userInput.placeholder = l.userPlaceholder;
      userInput.value = state.username;
      userInput.disabled = state.authState === 'disabled';
      userInput.addEventListener('input', () => {
        state.username = userInput.value;
      });
      userField.appendChild(userLabel);
      userField.appendChild(userInput);
      form.appendChild(userField);

      const pwField = document.createElement('div');
      pwField.className = 'kc-field';
      const pwLabel = document.createElement('label');
      pwLabel.className = 'kc-label';
      pwLabel.htmlFor = 'kc-password';
      pwLabel.textContent = l.pwLabel;
      const pwWrap = document.createElement('div');
      pwWrap.className = 'kc-input-wrap';
      const pwInput = document.createElement('input');
      pwInput.id = 'kc-password';
      pwInput.type = state.showPassword ? 'text' : 'password';
      pwInput.className = 'kc-input';
      pwInput.value = 'synthetic-demo-only';
      pwInput.disabled = state.authState === 'disabled';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'kc-toggle-pw';
      toggleBtn.textContent = state.showPassword ? l.pwHide : l.pwShow;
      toggleBtn.setAttribute('aria-pressed', String(state.showPassword));
      toggleBtn.disabled = state.authState === 'disabled';
      toggleBtn.addEventListener('click', () => {
        state.showPassword = !state.showPassword;
        pwInput.type = state.showPassword ? 'text' : 'password';
        toggleBtn.textContent = state.showPassword ? l.pwHide : l.pwShow;
        toggleBtn.setAttribute('aria-pressed', String(state.showPassword));
      });
      pwWrap.appendChild(pwInput);
      pwWrap.appendChild(toggleBtn);
      pwField.appendChild(pwLabel);
      pwField.appendChild(pwWrap);
      form.appendChild(pwField);
    }

    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'kc-submit';
    submitBtn.disabled = state.authState === 'disabled';
    submitBtn.textContent =
      state.authState === 'mfa'
        ? l.submitMfa
        : state.authState === 'disabled'
          ? l.submitDisabled
          : l.submit;
    form.appendChild(submitBtn);
    card.appendChild(form);

    // State simulator buttons
    const sim = document.createElement('div');
    sim.className = 'kc-sim';
    const simTitle = document.createElement('div');
    simTitle.className = 'kc-sim-label';
    simTitle.textContent = l.simTitle;
    const simBtns = document.createElement('div');
    simBtns.className = 'kc-sim-btns';
    [
      ['normal', l.stNormal],
      ['invalid', l.stInvalid],
      ['disabled', l.stDisabled],
      ['expired', l.stExpired],
      ['mfa', l.stMfa],
    ].forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kc-sim-btn';
      b.textContent = label;
      b.setAttribute('aria-pressed', String(state.authState === id));
      b.addEventListener('click', () => {
        state.authState = id;
        state.feedback = null;
        render();
      });
      simBtns.appendChild(b);
    });
    sim.appendChild(simTitle);
    sim.appendChild(simBtns);
    card.appendChild(sim);

    const pkce = document.createElement('div');
    pkce.className = 'kc-pkce';
    pkce.textContent = l.msgMockNote;
    card.appendChild(pkce);

    mainArea.appendChild(card);

    const footer = document.createElement('footer');
    footer.className = 'kc-footer';
    footer.textContent = l.footer;

    page.appendChild(topbar);
    page.appendChild(mainArea);
    page.appendChild(footer);
    root.appendChild(page);

    if (window.MovieRecordLogoGlitch && typeof window.MovieRecordLogoGlitch.mount === 'function') {
      try {
        glitchHandle = window.MovieRecordLogoGlitch.mount(logoWrap, {
          autoPlay: true,
        });
      } catch (_e) {
        // Keep fallback <img>
      }
    }
  }

  function getAuthAlert(l) {
    if (state.authState === 'invalid') return { kind: 'error', text: l.msgInvalid };
    if (state.authState === 'disabled') return { kind: 'error', text: l.msgDisabled };
    if (state.authState === 'expired') return { kind: 'warn', text: l.msgExpired };
    if (state.authState === 'mfa') return { kind: 'info', text: l.msgMfa };
    return null;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
