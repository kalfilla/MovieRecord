(() => {
  const resolveAssetBase = () => {
    const link = document.querySelector('link[href*="starfield-login.css"]');
    if (!link) return null;
    try {
      const url = new URL(link.getAttribute('href'), window.location.href);
      return url.href.replace(/css\/starfield-login\.css.*$/, '');
    } catch {
      return null;
    }
  };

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
