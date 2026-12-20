// Section s2: exploded-view cell model slider + magnification calculator.
import { t, onLangChange } from '../i18n.js';

export function init(sectionEl) {
  initModel(sectionEl);
  initCalc(sectionEl);
}

/* ---------- Exploded model ---------- */

const GAP = 64; // vertical spread between neighbouring layers when fully exploded (SVG units)
const STACK = 5; // small lift per layer when assembled, so the stack still reads as layers

function initModel(root) {
  const svg = root.querySelector('.s2-model-svg');
  const range = root.querySelector('#s2-explode');
  const out = root.querySelector('#s2-explode-out');
  const btn = root.querySelector('#s2-explode-btn');
  if (!svg || !range) return;
  const layers = [...svg.querySelectorAll('.m-layer')];
  const tags = layers.map((l) => l.querySelector('.m-tag'));
  const mid = (layers.length - 1) / 2;

  const state = () => {
    const v = +range.value;
    if (v === 0) return { ar: 'مجمَّع', en: 'Assembled' };
    if (v === 100) return { ar: 'مفكَّك بالكامل', en: 'Fully exploded' };
    return { ar: `مفكَّك ${v}%`, en: `${v}% exploded` };
  };

  function render() {
    const x = +range.value / 100;
    layers.forEach((layer, i) => {
      // Transform set per layer (not via an inherited variable) so only these 6 nodes restyle.
      layer.style.transform = `translateY(${(-i * STACK - (i - mid) * GAP * x).toFixed(2)}px)`;
      tags[i].style.opacity = Math.min(1, Math.max(0, (x - 0.35) / 0.4)).toFixed(3);
    });
    const s = t(state());
    out.textContent = s;
    range.setAttribute('aria-valuetext', s);
    range.style.setProperty('--p', `${range.value}%`);
    btn.textContent = +range.value < 50
      ? t({ ar: 'فكّك النموذج', en: 'Explode the model' })
      : t({ ar: 'جمّع النموذج', en: 'Assemble the model' });
  }

  // Dragging is direct manipulation: no easing. The button jump gets a timed transition.
  range.addEventListener('input', () => { svg.classList.remove('is-anim'); render(); });
  btn.addEventListener('click', () => {
    svg.classList.add('is-anim');
    range.value = +range.value < 50 ? 100 : 0;
    render();
  });
  svg.addEventListener('transitionend', (e) => {
    if (e.target === layers[layers.length - 1]) svg.classList.remove('is-anim');
  });
  onLangChange(render);
  render();
}

/* ---------- Magnification calculator ---------- */

const UM_PER = { um: 1, mm: 1000 }; // 1 mm = 1000 µm

// Accepts Western and Arabic-Indic digits, "٫" or a lone "," as the decimal mark, and "," / "٬" thousands groups.
export function parseNum(raw) {
  let s = String(raw).trim()
    .replace(/[\u0660-\u0669]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/[\u06F0-\u06F9]/g, (d) => d.charCodeAt(0) - 0x06F0)
    .replace(/\u066B/g, '.').replace(/\u066C/g, ',').replace(/\s+/g, '');
  if (s === '') return { err: 'empty' };
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else if (!s.includes('.') && (s.match(/,/g) || []).length === 1) s = s.replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return { err: 'nan' };
  const n = Number(s);
  if (!Number.isFinite(n)) return { err: 'nan' };
  if (n < 0) return { err: 'neg' };
  if (n === 0) return { err: 'zero' };
  return { n };
}

// Latin digits in both languages, so results match the units and the rest of the site.
export function fmt(n) {
  const a = Math.abs(n);
  if (a >= 1e9 || a < 1e-4) return n.toExponential(2).replace('e+', ' × 10^').replace('e-', ' × 10^-');
  const opts = a >= 100 ? { maximumFractionDigits: 0 } : a >= 1 ? { maximumFractionDigits: 2 } : { maximumSignificantDigits: 3 };
  return new Intl.NumberFormat('en-US', opts).format(n);
}

// A length in µm, with a friendlier second unit when it helps.
function fmtLen(um) {
  if (um >= 1000) return `${fmt(um)} µm = ${fmt(um / 1000)} mm`;
  if (um < 1) return `${fmt(um)} µm = ${fmt(um * 1000)} nm`;
  return `${fmt(um)} µm`;
}

const MSG = {
  empty: {
    img: { ar: 'أدخل حجم الصورة.', en: 'Enter the image size.' },
    real: { ar: 'أدخل الحجم الحقيقي.', en: 'Enter the actual size.' },
    mag: { ar: 'أدخل التكبير.', en: 'Enter the magnification.' },
  },
  nan: { ar: 'اكتب رقماً فقط، مثل 50 أو 2.5', en: 'Type a number only, like 50 or 2.5' },
  zero: {
    size: { ar: 'الحجم لا يكون صفراً.', en: 'A size can’t be zero.' },
    mag: { ar: 'التكبير لا يكون صفراً.', en: 'A magnification can’t be zero.' },
  },
  neg: {
    size: { ar: 'الحجم لا يكون سالباً.', en: 'A size can’t be negative.' },
    mag: { ar: 'التكبير لا يكون سالباً.', en: 'A magnification can’t be negative.' },
  },
};

function message(field, err) {
  if (err === 'empty') return MSG.empty[field];
  if (err === 'nan') return MSG.nan;
  return MSG[err][field === 'mag' ? 'mag' : 'size'];
}

export function compute(mode, v) {
  const img = v.img * UM_PER[v.imgU];
  if (mode === 'mag') {
    const real = v.real * UM_PER[v.realU];
    return { mode, value: img / real, img, real };
  }
  return { mode, value: img / v.mag, img, mag: v.mag };
}

function initCalc(root) {
  const form = root.querySelector('#s2-calc');
  if (!form) return;
  const $ = (id) => form.querySelector(`#${id}`);
  const fields = { img: $('s2-img'), real: $('s2-real'), mag: $('s2-mag') };
  const units = { img: $('s2-img-u'), real: $('s2-real-u') };
  const out = $('s2-out');
  const work = $('s2-work');
  const errors = {}; // field -> error code currently shown
  let last = null; // last result or null
  let live = false; // after the first calculation, results follow typing

  const mode = () => form.elements['s2-mode'].value;
  const active = () => (mode() === 'mag' ? ['img', 'real'] : ['img', 'mag']);

  function showError(name, err) {
    const input = fields[name];
    const box = $(`s2-${name}-err`);
    if (err) {
      errors[name] = err;
      box.textContent = t(message(name, err));
      box.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', box.id);
    } else {
      delete errors[name];
      box.hidden = true;
      box.textContent = '';
      input.setAttribute('aria-invalid', 'false');
      input.removeAttribute('aria-describedby');
    }
  }

  function readAll() {
    const v = { imgU: units.img.value, realU: units.real.value };
    const bad = [];
    for (const name of active()) {
      const r = parseNum(fields[name].value);
      if (r.err) bad.push([name, r.err]);
      else v[name] = r.n;
    }
    return { v, bad };
  }

  function renderResult() {
    if (!last) {
      out.textContent = '—';
      work.textContent = Object.keys(errors).length
        ? t({ ar: 'صحّح الحقل المظلَّل ثم احسب.', en: 'Fix the highlighted field, then calculate.' })
        : t({ ar: 'أدخل القيم ثم اضغط «احسب».', en: 'Enter the values, then press Calculate.' });
      return;
    }
    const r = last;
    const steps = [];
    if (units.img.value === 'mm') steps.push(`${fmt(r.img / 1000)} mm = ${fmt(r.img)} µm`);
    if (r.mode === 'mag') {
      if (units.real.value === 'mm') steps.push(`${fmt(r.real / 1000)} mm = ${fmt(r.real)} µm`);
      steps.push(`${fmt(r.img)} µm ÷ ${fmt(r.real)} µm = ×${fmt(r.value)}`);
      out.textContent = `×${fmt(r.value)}`;
    } else {
      steps.push(`${fmt(r.img)} µm ÷ ${fmt(r.mag)} = ${fmt(r.value)} µm`);
      out.textContent = fmtLen(r.value);
    }
    // One step per line; each line isolated LTR so the maths reads correctly inside Arabic text.
    work.textContent = [t({ ar: 'الحل:', en: 'Working:' }), ...steps.map((s) => `\u2066${s}\u2069`)].join('\n');
  }

  // Validate every active field and show all problems (submit / example / live typing).
  function run({ focus = false, onlyShown = false } = {}) {
    const { v, bad } = readAll();
    for (const name of active()) {
      const hit = bad.find(([n]) => n === name);
      // While typing, only update errors that are already visible; new ones wait for blur or submit.
      if (onlyShown && hit && !errors[name]) continue;
      showError(name, hit ? hit[1] : null);
    }
    last = bad.length ? null : compute(mode(), v);
    if (focus && bad.length) fields[bad[0][0]].focus();
    renderResult();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    live = true;
    run({ focus: true });
  });

  form.addEventListener('input', (e) => {
    if (!live) return;
    if (e.target.name === 's2-mode') return;
    run({ onlyShown: true });
  });

  // Leaving a field (or changing a unit) shows its error, if any.
  form.addEventListener('change', (e) => {
    const name = Object.keys(fields).find((k) => fields[k] === e.target);
    if (name) {
      const r = parseNum(e.target.value);
      showError(name, r.err ?? null);
    }
    if (e.target.name !== 's2-mode') {
      if (live) run({ onlyShown: true });
      return;
    }
    const m = mode();
    for (const el of form.querySelectorAll('[data-mode]')) el.hidden = el.dataset.mode !== m;
    for (const name of Object.keys(fields)) if (!active().includes(name)) showError(name, null);
    last = null;
    if (live) run({ onlyShown: true });
    else renderResult();
  });

  root.querySelector('#s2-example').addEventListener('click', () => {
    // Worked example: a 50 mm drawing of a 25 µm cell -> 50,000 µm ÷ 25 µm = ×2,000.
    form.elements['s2-mode'].value = 'mag';
    form.elements['s2-mode'][0].dispatchEvent(new Event('change', { bubbles: true }));
    fields.img.value = '50';
    units.img.value = 'mm';
    fields.real.value = '25';
    units.real.value = 'um';
    live = true;
    run();
  });

  onLangChange(() => {
    for (const [name, err] of Object.entries(errors)) showError(name, err);
    renderResult();
  });

  renderResult();
}
