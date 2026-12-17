function applyLanguage(lang) {
  LANG = lang === 'ar' ? 'ar' : 'en';
  store.set('ext-lang', LANG);
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  $('#search').placeholder = L(UI.search);
  $('#langBtn').textContent = L(UI.langBtn);
  $('#footer').textContent = L(UI.footer);
  updateThemeButton();
  buildSearchIndex();
  const y = window.scrollY;
  currentLesson = null;
  route();
  window.scrollTo({ top: y });
}

function updateThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $('#themeBtn').textContent = dark ? '☀️' : '🌙';
  $('#themeBtn').title = L(dark ? UI.light : UI.dark);
}

function init() {
  // theme: saved choice, otherwise the system preference
  // optional URL parameters: index.html?lang=ar&theme=dark
  const params = new URLSearchParams(location.search);
  const savedTheme = params.get('theme') || store.get('ext-theme', null);
  const theme = savedTheme || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('ext-theme', next);
    updateThemeButton();
  });
  $('#langBtn').addEventListener('click', () => applyLanguage(LANG === 'en' ? 'ar' : 'en'));
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $('#overlay').addEventListener('click', () => document.body.classList.remove('menu-open'));
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
  const toTop = $('#toTop');
  window.addEventListener('scroll', () => toTop.classList.toggle('show', window.scrollY > 600), { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('hashchange', route);
  initSearch();
  applyLanguage(params.get('lang') || store.get('ext-lang', 'en'));
}

document.addEventListener('DOMContentLoaded', init);
