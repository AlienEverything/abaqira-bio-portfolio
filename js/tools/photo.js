// Tool: #tool-photo. Light / CO2 / temperature sliders drive a relative
// photosynthesis rate, a rate-vs-light curve and a limiting-factor chip.
import { t, onLangChange } from '../i18n.js';

// --- Model ---------------------------------------------------------------
const mLight = L => L / (L + 25);
const mCO2 = C => C / (C + 0.03);
function fTemp(T) {
  if (T <= 0) return 0;
  if (T <= 30) return Math.sin((Math.PI / 2) * (T / 30)); // smooth rise to 1 at 30 °C
  return Math.max(0, 1 - ((T - 30) / 15) ** 2); // enzymes denature, 0 by 45 °C
}
const MAX_RAW = mLight(100) * mCO2(0.1) * fTemp(30);
export const rate = (L, C, T) => (100 * mLight(L) * mCO2(C) * fTemp(T)) / MAX_RAW;

function limiting(L, C, T) {
  if (T > 35) return 'hot';
  if (T < 15) return 'cold';
  // Each factor's multiplier relative to its own best value on the sliders.
  const m = { light: mLight(L) / mLight(100), co2: mCO2(C) / mCO2(0.1), temp: fTemp(T) };
  const low = Object.keys(m).reduce((a, b) => (m[b] < m[a] ? b : a));
  return m[low] >= 0.97 ? 'none' : low;
}

const FACTOR = {
  light: {
    chip: { ar: 'الضوء', en: 'Light' },
    why: { ar: 'زيادة شدة الضوء ترفع المعدل: طاقة أكثر للتفاعلات الضوئية.', en: 'More light raises the rate: more energy for the light reactions.' },
  },
  co2: {
    chip: { ar: 'ثاني أكسيد الكربون', en: 'CO₂' },
    why: { ar: 'زيادة CO₂ ترفع المعدل، ولهذا تُضاف إلى البيوت المحمية.', en: 'More CO₂ raises the rate, which is why greenhouses add it.' },
  },
  temp: {
    chip: { ar: 'درجة الحرارة', en: 'Temperature' },
    why: { ar: 'تعمل الإنزيمات بأفضل صورة قرب \u206630 °C\u2069؛ الاقتراب منها يرفع المعدل.', en: 'Enzymes work best near 30 °C; moving towards it raises the rate.' },
  },
  none: {
    chip: { ar: 'لا يوجد تقريباً', en: 'Almost none' },
    why: { ar: 'كل العوامل قريبة من أفضل قيمها، فالمعدل قريب من الحد الأقصى للنبات.', en: 'Every factor is near its best value, so the rate is close to the plant’s maximum.' },
  },
  hot: {
    chip: { ar: 'الحرارة مرتفعة جداً — الإنزيمات تتلف', en: 'Temperature too high — enzymes denature' },
    why: { ar: 'فوق \u206635 °C\u2069 يتغيّر شكل الإنزيمات فيهبط المعدل مهما زاد الضوء أو CO₂.', en: 'Above 35 °C enzymes lose their shape, so the rate falls however much light or CO₂ there is.' },
  },
  cold: {
    chip: { ar: 'الحرارة منخفضة جداً', en: 'Temperature too low' },
    why: { ar: 'في البرد تتحرك الجزيئات ببطء فتعمل الإنزيمات ببطء ويبقى المعدل منخفضاً.', en: 'In the cold, molecules move slowly, so enzymes work slowly and the rate stays low.' },
  },
};

// --- Chart geometry (viewBox units) ----------------------------------------
const W = 360, H = 230, PL = 64, PR = 14, PT = 14, PB = 48;
const PW = W - PL - PR, PH = H - PT - PB;
const x = L => PL + (L / 100) * PW;
const y = r => PT + PH - (r / 100) * PH;
const TICKS = [0, 25, 50, 75, 100];

const SLIDERS = [
  { id: 'light', min: 0, max: 100, step: 1, value: 60, label: { ar: 'شدة الضوء', en: 'Light intensity' }, fmt: v => `${v} %` },
  { id: 'co2', min: 0, max: 0.1, step: 0.005, value: 0.04, label: { ar: 'تركيز ثاني أكسيد الكربون', en: 'CO₂ concentration' }, fmt: v => `${v.toFixed(3)} %`,
    hint: '<span lang="ar"><bdi dir="ltr">0.04 %</bdi> ≈ الهواء</span><span lang="en">0.04 % ≈ air</span>' },
  { id: 'temp', min: 0, max: 50, step: 1, value: 25, label: { ar: 'درجة الحرارة', en: 'Temperature' }, fmt: v => `${v} °C` },
];

export function init(root) {
  const grid = TICKS.map(v => `
    <line class="ph-grid" x1="${PL}" x2="${W - PR}" y1="${y(v)}" y2="${y(v)}"/>
    <text class="ph-tick" x="${PL - 8}" y="${y(v)}" text-anchor="end" dominant-baseline="middle">${v}</text>
    <text class="ph-tick" x="${x(v)}" y="${PT + PH + 18}" text-anchor="middle">${v}</text>`).join('');

  root.innerHTML = `
    <div class="ph-layout">
      <div class="ph-controls">
        ${SLIDERS.map(s => `
          <div class="ph-field">
            <div class="ph-row">
              <label for="ph-${s.id}"><span lang="ar">${s.label.ar}</span><span lang="en">${s.label.en}</span></label>
              <span class="ph-val" data-val="${s.id}" dir="ltr"></span>
            </div>
            <input type="range" id="ph-${s.id}" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}" dir="ltr">
            ${s.hint ? `<p class="ph-hint">${s.hint}</p>` : ''}
          </div>`).join('')}
        <div class="ph-rate">
          <span class="ph-rate-num" dir="ltr"></span>
          <span class="ph-rate-label"><span lang="ar">معدل نسبي</span><span lang="en">relative rate</span> (0–100)</span>
        </div>
      </div>
      <div class="ph-out">
        <figure class="ph-chart" dir="ltr">
          <svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="ph-chart-title">
            <title id="ph-chart-title"></title>
            ${grid}
            <line class="ph-axis" x1="${PL}" x2="${W - PR}" y1="${PT + PH}" y2="${PT + PH}"/>
            <line class="ph-axis" x1="${PL}" x2="${PL}" y1="${PT}" y2="${PT + PH}"/>
            <path class="ph-curve" d=""/>
            <line class="ph-guide" y2="${PT + PH}"/>
            <circle class="ph-dot" r="7"/>
            <text class="ph-axis-label ph-xlabel" x="${PL + PW / 2}" y="${H - 6}" text-anchor="middle"></text>
            <text class="ph-axis-label ph-ylabel" transform="translate(14 ${PT + PH / 2}) rotate(-90)" text-anchor="middle"></text>
          </svg>
        </figure>
        <div class="ph-verdict" aria-live="polite">
          <p class="ph-chip-row"><span class="ph-chip-name"><span lang="ar">العامل المحدِّد</span><span lang="en">Limiting factor</span></span>
            <span class="ph-chip"></span></p>
          <p class="ph-why"></p>
        </div>
      </div>
    </div>`;

  const $ = sel => root.querySelector(sel);
  const inputs = Object.fromEntries(SLIDERS.map(s => [s.id, $(`#ph-${s.id}`)]));
  const vals = Object.fromEntries(SLIDERS.map(s => [s.id, $(`[data-val="${s.id}"]`)]));
  const curve = $('.ph-curve'), dot = $('.ph-dot'), guide = $('.ph-guide');
  const rateNum = $('.ph-rate-num'), chip = $('.ph-chip'), why = $('.ph-why');
  let lastFactor = null;

  function update() {
    const L = +inputs.light.value, C = +inputs.co2.value, T = +inputs.temp.value;
    SLIDERS.forEach(s => { vals[s.id].textContent = s.fmt(+inputs[s.id].value); });

    let d = '';
    for (let l = 0; l <= 100; l += 2) d += `${l ? 'L' : 'M'}${x(l).toFixed(1)} ${y(rate(l, C, T)).toFixed(1)}`;
    curve.setAttribute('d', d);

    const r = rate(L, C, T);
    dot.setAttribute('cx', x(L)); dot.setAttribute('cy', y(r));
    guide.setAttribute('x1', x(L)); guide.setAttribute('x2', x(L)); guide.setAttribute('y1', y(r));
    rateNum.textContent = Math.round(r);

    const f = limiting(L, C, T);
    if (f !== lastFactor) { lastFactor = f; renderText(); } // only touch the live region when it changes
  }

  function renderText() {
    // The chart is dir=ltr; Arabic axis labels need rtl so "(%)" stays at the end.
    root.querySelectorAll('.ph-axis-label').forEach(el => el.setAttribute('direction', t({ ar: 'rtl', en: 'ltr' })));
    $('.ph-xlabel').textContent = t({ ar: 'شدة الضوء (%)', en: 'Light intensity (%)' });
    $('.ph-ylabel').textContent = t({ ar: 'معدل البناء الضوئي', en: 'Rate' });
    $('#ph-chart-title').textContent = t({ ar: 'منحنى معدل البناء الضوئي مقابل شدة الضوء', en: 'Photosynthesis rate against light intensity' });
    chip.textContent = t(FACTOR[lastFactor].chip);
    chip.dataset.warn = lastFactor === 'hot' || lastFactor === 'cold' ? 'true' : 'false';
    why.textContent = t(FACTOR[lastFactor].why);
  }

  Object.values(inputs).forEach(i => i.addEventListener('input', update));
  onLangChange(renderText);
  update();
}

// Self-check: run with ?test like the decoder.
if (new URLSearchParams(location.search).has('test')) {
  console.assert(Math.abs(rate(100, 0.1, 30) - 100) < 1e-9, 'photo: max should be 100');
  for (const [L, C, T] of [[0, 0.04, 25], [60, 0, 25], [60, 0.04, 0], [60, 0.04, 50]])
    console.assert(rate(L, C, T) === 0, `photo: rate(${L},${C},${T}) should be 0`);
  console.assert(limiting(60, 0.04, 25) === 'co2' && limiting(5, 0.1, 30) === 'light' && limiting(60, 0.04, 40) === 'hot', 'photo: limiting factor');
}
