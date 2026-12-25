// Viewer Profiles SVG avatars and accent colors
(function () {
  'use strict';
  const ns = (window.__MR_PROFILES__ = window.__MR_PROFILES__ || {});
  const ACCENT_COLORS = ['#00d4ff', '#ff7b54', 'var(--mr-accent-secondary)', '#34d399', '#fbbf24', '#f472b6'];
  // 8 crisp inline SVG avatars (MovieRecord / cinema / sci-fi / kids) — zero external CDNs
  const AVATAR_SVGS = [
    {
      id: 'star',
      label: 'MovieRecord',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#10182b"/><polygon points="32,10 38,25 54,26 41,37 45,53 32,44 19,53 23,37 10,26 26,25" fill="#00d4ff"/></svg>',
    },
    {
      id: 'planet',
      label: 'Planet',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#16142c"/><circle cx="32" cy="32" r="14" fill="#a78bfa"/><ellipse cx="32" cy="32" rx="25" ry="7" fill="none" stroke="#00d4ff" stroke-width="3" transform="rotate(-18 32 32)"/></svg>',
    },
    {
      id: 'reel',
      label: 'Cinema',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#1e1518"/><circle cx="32" cy="32" r="20" fill="#ff7b54"/><circle cx="32" cy="20" r="4" fill="#1e1518"/><circle cx="44" cy="32" r="4" fill="#1e1518"/><circle cx="32" cy="44" r="4" fill="#1e1518"/><circle cx="20" cy="32" r="4" fill="#1e1518"/><circle cx="32" cy="32" r="4" fill="#fff"/></svg>',
    },
    {
      id: 'astro',
      label: 'Astronaut',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#0f1f24"/><circle cx="32" cy="28" r="14" fill="#e2e8f0"/><rect x="22" y="21" width="20" height="12" rx="6" fill="#0f172a"/><rect x="20" y="42" width="24" height="14" rx="7" fill="#34d399"/></svg>',
    },
    {
      id: 'robot',
      label: 'Bot',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#151b26"/><rect x="16" y="20" width="32" height="26" rx="6" fill="#38bdf8"/><circle cx="25" cy="32" r="4" fill="#0f172a"/><circle cx="39" cy="32" r="4" fill="#0f172a"/><line x1="32" y1="12" x2="32" y2="20" stroke="#fbbf24" stroke-width="3"/><circle cx="32" cy="11" r="3" fill="#fbbf24"/></svg>',
    },
    {
      id: 'clapper',
      label: 'Director',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#1b1917"/><rect x="14" y="24" width="36" height="24" rx="3" fill="#fbbf24"/><polygon points="14,24 50,24 50,15 14,19" fill="#f8fafc"/><polygon points="22,18 28,17 25,24 19,24" fill="#0f172a"/><polygon points="36,16 42,15 39,24 33,24" fill="#0f172a"/></svg>',
    },
    {
      id: 'rocket',
      label: 'Rocket',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#121826"/><path d="M32 10 C42 20 42 36 36 44 L28 44 C22 36 22 20 32 10 Z" fill="#f472b6"/><circle cx="32" cy="27" r="4" fill="#0f172a"/><polygon points="28,44 36,44 32,54" fill="#fbbf24"/></svg>',
    },
    {
      id: 'popcorn',
      label: 'Kids',
      markup:
        '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#23162b"/><circle cx="24" cy="22" r="7" fill="#fef08a"/><circle cx="32" cy="18" r="8" fill="#fef9c3"/><circle cx="40" cy="22" r="7" fill="#fef08a"/><polygon points="18,26 46,26 41,50 23,50" fill="#ef4444"/><rect x="29" y="26" width="6" height="24" fill="#fff"/></svg>',
    },
  ];
  function renderAvatarNode(profile, sizeClass) {
    const el = document.createElement('div');
    el.className = 'vp-avatar' + (sizeClass ? ' ' + sizeClass : '');
    const color = profile.avatarColor || 'var(--mr-accent)';
    el.style.borderColor = color;
    el.style.color = color;

    if (profile.avatarType === 'upload' && profile.avatarValue) {
      const img = document.createElement('img');
      img.src = profile.avatarValue;
      img.alt = profile.name || 'Avatar';
      el.appendChild(img);
    } else if (profile.avatarType === 'svg') {
      const preset = AVATAR_SVGS.find((a) => a.id === profile.avatarValue) || AVATAR_SVGS[0];
      el.innerHTML = preset.markup; // static trusted inline SVG
    } else {
      el.textContent = (profile.code || (profile.name || 'P').slice(0, 2)).toUpperCase();
    }
    return el;
  }
  ns.ACCENT_COLORS = ACCENT_COLORS;
  ns.AVATAR_SVGS = AVATAR_SVGS;
  ns.renderAvatarNode = renderAvatarNode;
})();
