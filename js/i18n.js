// Language state. Arabic is the default; the inline script in index.html <head>
// applies a saved choice before first paint, this module owns everything after.
const KEY = 'lang';
const TITLES = {
  ar: 'ملف إنجاز الأحياء — العباقرة',
  en: 'Biology Portfolio — Al-Abaqira',
};
const TOGGLE = {
  ar: { text: 'EN', label: 'Switch to English' },
  en: { text: 'ع', label: 'التبديل إلى العربية' },
};

const toggle = document.querySelector('.lang-toggle');

export function getLang() {
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}

export function t(strings) {
  return strings[getLang()];
}

export function onLangChange(fn) {
  document.addEventListener('langchange', () => fn(getLang()));
}

export function setLang(lang) {
  lang = lang === 'en' ? 'en' : 'ar';
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = TITLES[lang];
  try { localStorage.setItem(KEY, lang); } catch { /* private mode: choice just won't persist */ }
  syncToggle();
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

function syncToggle() {
  if (!toggle) return;
  const { text, label } = TOGGLE[getLang()];
  toggle.textContent = text;
  // No lang attribute here: the hide-inactive-language CSS rule would hide the button.
  toggle.setAttribute('aria-label', label);
}

syncToggle();
toggle?.addEventListener('click', () => setLang(getLang() === 'ar' ? 'en' : 'ar'));
