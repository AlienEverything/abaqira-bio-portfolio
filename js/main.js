import './i18n.js';

// Tools load one by one, so a broken tool never stops the page or the other tools.
const TOOLS = ['organelles', 'photo', 'resp', 'decoder', 'thermo', 'hormones'];
const toolLoads = [];
for (const name of TOOLS) {
  const root = document.getElementById(`tool-${name}`);
  if (!root) continue;
  toolLoads.push(
    import(`./tools/${name}.js`)
      .then((mod) => mod.init(root))
      .catch((err) => console.error(`[tool-${name}]`, err)),
  );
}

import('./quiz.js').catch((err) => console.error('[quiz]', err));

// Sections load after the tools so section code can rely on tool DOM existing.
Promise.allSettled(toolLoads).then(() => {
  for (let n = 1; n <= 8; n++) {
    const root = document.getElementById(`s${n}`);
    if (!root) continue;
    import(`./sections/s${n}.js`)
      .then((mod) => mod.init(root))
      .catch((err) => console.error(`[section-s${n}]`, err));
  }
});

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Section nav: mark the section crossing the middle of the viewport.
const nav = document.querySelector('.secnav-list');
const links = new Map(
  [...document.querySelectorAll('.secnav-list a')].map((a) => [a.hash.slice(1), a]),
);
let current = null;

function setCurrent(id) {
  const link = links.get(id);
  if (current === link) return;
  current?.removeAttribute('aria-current');
  current = link ?? null;
  if (!current) return;
  current.setAttribute('aria-current', 'location');
  // Keep the active pill visible in the horizontally scrolling nav (works in RTL and LTR).
  const n = nav.getBoundingClientRect();
  const l = current.getBoundingClientRect();
  nav.scrollBy({
    left: l.left + l.width / 2 - (n.left + n.width / 2),
    behavior: reduceMotion.matches ? 'auto' : 'smooth',
  });
}

const spy = new IntersectionObserver(
  (entries) => {
    for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
// Switching dir resets the nav's scroll position: bring the active pill back into view.
document.addEventListener('langchange', () => {
  const id = current?.hash.slice(1);
  current = null;
  if (id) setCurrent(id);
});

// Hero and contents clear the highlight; topic sections set it.
document.querySelectorAll('.hero, .contents, .topic, .references').forEach((s) => spy.observe(s));

// Reveal on first view. CSS only hides .reveal under html.js + no-preference motion.
const reveal = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      reveal.unobserve(e.target);
    }
  },
  { rootMargin: '0px 0px -8% 0px' },
);
document.querySelectorAll('.reveal').forEach((s) => reveal.observe(s));
