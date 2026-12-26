(() => {
  const SAFE_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/;
  const SAFE_TOKEN_KEY = /^--mr-[a-z0-9-]+$/;
  const SAFE_TOKEN_VALUE = /^[^;{}\\\r\n]+$/;

  const isSafeTokenValue = (value) =>
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= 128 &&
    SAFE_TOKEN_VALUE.test(value) &&
    !/\/\*|\burl\s*\(|\bexpression\s*\(/i.test(value);

  const resolveTheme = (theme) => {
    if (theme === 'system') {
      const prefersLight =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: light)').matches;
      return prefersLight ? 'light' : 'dark';
    }
    return theme && SAFE_ID.test(theme) ? theme : 'dark';
  };

  const applyCustomThemeTokens = (theme) => {
    if (!theme || !theme.startsWith('custom-')) return;
    try {
      const list = JSON.parse(window.localStorage.getItem('mr.ui.customThemes.v1') || '[]');
      if (!Array.isArray(list)) return;
      const found = list.find((item) => item && item.id === theme && item.tokens);
      if (!found || typeof found.tokens !== 'object') return;
      for (const [k, v] of Object.entries(found.tokens)) {
        if (SAFE_TOKEN_KEY.test(k) && isSafeTokenValue(v)) {
          document.documentElement.style.setProperty(k, v.trim());
        }
      }
    } catch {
      // Ignore storage read errors
    }
  };

  const applyClientPreferences = () => {
    const params = new URLSearchParams(window.location.search);
    let theme = params.get('mr_theme');
    let density = params.get('mr_density');

    if (!theme || !density) {
      try {
        const stored = JSON.parse(window.localStorage.getItem('mr.ui.preferences') || '{}');
        if (!theme && typeof stored.theme === 'string') theme = stored.theme;
        if (!density && typeof stored.density === 'string') density = stored.density;
      } catch {
        // Ignore storage read errors
      }
    }

    if (density === 'comfy') density = 'compact';
    const resolvedTheme = resolveTheme(theme);
    const resolvedDensity = density && SAFE_ID.test(density) ? density : 'standard';

    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.dataset.density = resolvedDensity;
    applyCustomThemeTokens(theme);
  };

  const resolveAssetBase = () => {
    const link = document.querySelector('link[href*="movierecord-login.css"]');
    if (!link) return null;
    try {
      const url = new URL(link.getAttribute('href'), window.location.href);
      return url.href.replace(/css\/movierecord-login\.css.*$/, '');
    } catch {
      return null;
    }
  };

  applyClientPreferences();

  document.addEventListener('DOMContentLoaded', () => {
    const base = resolveAssetBase();
    if (!base) return;

    const favicon = document.querySelector('link[rel="icon"]') || document.createElement('link');
    favicon.setAttribute('rel', 'icon');
    favicon.setAttribute('type', 'image/svg+xml');
    favicon.setAttribute('href', `${base}img/favicon.svg`);
    if (!favicon.parentElement) document.head.appendChild(favicon);

    const header = document.getElementById('kc-header-wrapper');
    if (header && !header.querySelector('.mr-kc-logo')) {
      header.textContent = '';
      const img = document.createElement('img');
      img.src = `${base}img/movierecord.svg`;
      img.alt = 'MovieRecord';
      img.className = 'mr-kc-logo';
      const kicker = document.createElement('span');
      kicker.className = 'mr-kc-kicker';
      kicker.textContent = 'COMMAND CENTER · OIDC';
      header.appendChild(img);
      header.appendChild(kicker);
    }
  });
})();
