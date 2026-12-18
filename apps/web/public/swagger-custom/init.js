const selector = document.getElementById('theme');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const selected = selector.value;
  document.documentElement.dataset.theme = selected === 'system' ? (systemTheme.matches ? 'dark' : 'light') : selected;
  localStorage.setItem('swagger-theme', selected);
}
selector.value = localStorage.getItem('swagger-theme') || 'system';
if (!['system', 'light', 'dark'].includes(selector.value)) selector.value = 'system';
selector.addEventListener('change', applyTheme);
systemTheme.addEventListener('change', applyTheme);
applyTheme();
const ui = SwaggerUIBundle({
  url: '/v3/api-docs',
  dom_id: '#swagger-ui',
  deepLinking: true,
  presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
  layout: 'StandaloneLayout',
  oauth2RedirectUrl: window.location.origin + '/swagger-ui/oauth2-redirect.html',
  persistAuthorization: false,
});
ui.initOAuth({ clientId: 'movierecord', scopes: 'openid profile', usePkceWithAuthorizationCodeGrant: true });
