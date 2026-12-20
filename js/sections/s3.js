// Section s3: the virtual-lab table and chart, computed from the simulator's own model.
import { rate } from '../tools/photo.js';
import { t, onLangChange } from '../i18n.js';

const T = 25;
const RUNS = [
  { co2: 0.04, cls: 'air' },
  { co2: 0.1, cls: 'rich' },
];
const LIGHTS = Array.from({ length: 11 }, (_, i) => i * 10);
const r1 = (L, C) => Math.round(rate(L, C, T) * 10) / 10; // 1 decimal, as in the table
const fmt = v => v.toFixed(1);

// Chart geometry (viewBox units)
const W = 340, H = 250, PL = 48, PR = 58, PT = 14, PB = 52;
const PW = W - PL - PR, PH = H - PT - PB;
const x = L => PL + (L / 100) * PW;
const y = r => PT + PH - (r / 100) * PH;

function chartSVG() {
  const grid = [0, 25, 50, 75, 100].map(v => `
    <line class="s3-grid" x1="${PL}" x2="${PL + PW}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="s3-tick" x="${PL - 8}" y="${y(v)}" text-anchor="end" dominant-baseline="middle">${v}</text>`).join('');
  const xt = [0, 20, 40, 60, 80, 100].map(v =>
    `<text class="s3-tick" x="${x(v)}" y="${PT + PH + 18}" text-anchor="middle">${v}</text>`).join('');

  const series = RUNS.map(run => {
    const pts = LIGHTS.map(L => [L, r1(L, run.co2)]);
    const d = pts.map(([L, r], i) => `${i ? 'L' : 'M'}${x(L).toFixed(1)} ${y(r).toFixed(1)}`).join('');
    const marks = pts.map(([L, r]) => {
      const tip = `<title>${L} % → ${fmt(r)}</title>`;
      return run.cls === 'air'
        ? `<circle class="s3-m-air" cx="${x(L)}" cy="${y(r)}" r="4">${tip}</circle>`
        : `<rect class="s3-m-rich" x="${x(L) - 4}" y="${y(r) - 4}" width="8" height="8">${tip}</rect>`;
    }).join('');
    const [, last] = pts[pts.length - 1];
    const end = `<text class="s3-end" x="${x(100) + 10}" y="${y(last)}" dominant-baseline="middle">${run.co2.toFixed(2)} %</text>`;
    return `<path class="s3-l-${run.cls}" d="${d}"/>${marks}${end}`;
  }).join('');

  return `<svg viewBox="0 0 ${W} ${H}" role="img">
    ${grid}${xt}
    <line class="s3-axis" x1="${PL}" x2="${PL + PW}" y1="${PT + PH}" y2="${PT + PH}"/>
    <line class="s3-axis" x1="${PL}" x2="${PL}" y1="${PT}" y2="${PT + PH}"/>
    ${series}
    <text class="s3-axis-label" x="${PL + PW / 2}" y="${H - 8}" text-anchor="middle" lang="ar" direction="rtl">شدة الضوء (%)</text>
    <text class="s3-axis-label" x="${PL + PW / 2}" y="${H - 8}" text-anchor="middle" lang="en">Light intensity (%)</text>
    <text class="s3-axis-label" transform="translate(11 ${PT + PH / 2}) rotate(-90)" text-anchor="middle" lang="ar" direction="rtl">المعدل النسبي</text>
    <text class="s3-axis-label" transform="translate(11 ${PT + PH / 2}) rotate(-90)" text-anchor="middle" lang="en">Relative rate</text>
  </svg>`;
}

export function init(section) {
  const chart = section.querySelector('[data-s3-chart]');
  const rows = section.querySelector('[data-s3-rows]');

  rows.innerHTML = LIGHTS.map(L => {
    const a = r1(L, 0.04), b = r1(L, 0.1);
    return `<tr><th scope="row" class="num">${L}</th><td class="num">${fmt(a)}</td><td class="num">${fmt(b)}</td><td class="num">${fmt(b - a)}</td></tr>`;
  }).join('');

  chart.innerHTML = chartSVG();
  const svg = chart.querySelector('svg');
  const label = () => svg.setAttribute('aria-label', t({
    ar: `رسم خطي: المعدل النسبي مقابل شدة الضوء. عند CO₂ 0.04 % يصل إلى ${fmt(r1(100, 0.04))}، وعند 0.10 % يصل إلى ${fmt(r1(100, 0.1))}. القيم في الجدول التالي.`,
    en: `Line graph: relative rate against light intensity. At CO₂ 0.04 % it reaches ${fmt(r1(100, 0.04))}; at 0.10 % it reaches ${fmt(r1(100, 0.1))}. Values in the table below.`,
  }));
  label();
  onLangChange(label);

  // The conclusion quotes numbers as static text; fail loudly if they drift from the model.
  section.querySelectorAll('[data-s3-check]').forEach(el => {
    const [L, C, from] = el.dataset.s3Check.split(',').map(Number);
    const want = fmt(from === undefined ? r1(L, C) : r1(L, C) - r1(from, C));
    if (el.textContent !== want) console.error(`[s3] conclusion says ${el.textContent}, model gives ${want}`, el);
  });
  section.querySelectorAll('[data-s3-gap]').forEach(el => {
    const L = +el.dataset.s3Gap, want = fmt(r1(L, 0.1) - r1(L, 0.04));
    if (el.textContent !== want) console.error(`[s3] gap says ${el.textContent}, model gives ${want}`, el);
  });

  // Re-run: set the simulator's sliders to the experiment's settings and take the reader there.
  const tool = document.getElementById('tool-photo');
  section.querySelectorAll('[data-s3-rerun]').forEach(btn => btn.addEventListener('click', () => {
    const set = (id, v) => {
      const input = tool?.querySelector(`#ph-${id}`);
      if (!input) return;
      input.value = v;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    set('light', 100); set('co2', btn.dataset.s3Rerun); set('temp', T);
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    tool?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    tool?.querySelector('#ph-light')?.focus({ preventScroll: true });
  }));
}
