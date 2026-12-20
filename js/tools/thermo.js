// Tool: #tool-thermo. Body temperature slider -> negative-feedback responses.
import { t, onLangChange } from '../i18n.js';

const MIN = 35, MAX = 40, LOW = 36.5, HIGH = 37.5;

const L = (ar, en) => `<span lang="ar">${ar}</span><span lang="en">${en}</span>`;

const STATES = {
  low: { ar: 'منخفضة', en: 'Too low' },
  normal: { ar: 'طبيعية', en: 'Normal' },
  high: { ar: 'مرتفعة', en: 'Too high' },
};

// Simple 24x24 stroke icons.
const ICON = {
  shiver: '<path d="M4 6l3 3-3 3 3 3-3 3M17 6l3 3-3 3 3 3-3 3"/><circle cx="12" cy="7" r="2"/><path d="M12 9v6m-3 5 3-5 3 5"/>',
  narrow: '<path d="M3 7c5 0 6 3.5 9 3.5S16 7 21 7M3 17c5 0 6-3.5 9-3.5S16 17 21 17"/>',
  wide: '<path d="M3 9c5 0 6-3 9-3s4 3 9 3M3 15c5 0 6 3 9 3s4-3 9-3"/><path d="M9 12h6"/>',
  hairUp: '<path d="M3 19h18"/><path d="M7 19V9M12 19V6M17 19V9"/><path d="M5.5 11 7 9l1.5 2M10.5 8 12 6l1.5 2M15.5 11 17 9l1.5 2"/>',
  hairFlat: '<path d="M3 19h18"/><path d="M5 18l7-3M10 18l7-3M15 18l5-2"/>',
  flameUp: '<path d="M12 21c-3.3 0-6-2.4-6-5.6 0-3.6 3-5.4 3-9 2 1 5 3.6 5 7 1-.6 1.6-1.8 1.8-3 1.5 1.4 2.2 3.2 2.2 5 0 3.2-2.7 5.6-6 5.6Z"/>',
  flameDown: '<path d="M10 21c-2.8 0-5-2-5-4.6 0-3 2.5-4.5 2.5-7.5 1.7.8 4.2 3 4.2 5.8"/><path d="M18 8v10m-3-3 3 3 3-3"/>',
  sweat: '<path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  balance: '<path d="M12 4v16M6 20h12M4 9h16"/><path d="M4 9 2 14h4ZM20 9l-2 5h4Z"/>',
};
const icon = (k) => `<svg class="th-ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

const card = (ic, titleAr, titleEn, bodyAr, bodyEn) => `
  <li class="th-card">
    ${icon(ic)}
    <div>
      <h4>${L(titleAr, titleEn)}</h4>
      <p>${L(bodyAr, bodyEn)}</p>
    </div>
  </li>`;

const RESPONSES = {
  low: [
    card('shiver', 'الارتعاش', 'Shivering', 'انقباضات سريعة للعضلات تنتج حرارة.', 'Fast muscle contractions produce heat.'),
    card('narrow', 'تضيّق الأوعية الدموية', 'Vasoconstriction', 'يقل الدم الواصل إلى الجلد فيقل فقد الحرارة.', 'Less blood reaches the skin, so less heat is lost.'),
    card('hairUp', 'انتصاب الشعر', 'Goosebumps', 'تنقبض العضلات الناصبة للشعر فيُحبس الهواء الدافئ.', 'Hair erector muscles contract and trap warm air.'),
    card('flameUp', 'زيادة الأيض', 'More metabolism', 'يرفع الجسم معدل الأيض لينتج حرارة أكثر.', 'The body raises its metabolic rate to make more heat.'),
  ],
  normal: [
    card('balance', 'اتزان داخلي', 'Homeostasis', 'الجسم في حالة اتزان داخلي — لا حاجة لتصحيح.', 'Homeostasis — no correction needed.'),
  ],
  high: [
    card('sweat', 'التعرّق', 'Sweating', 'تبخّر العرق يبرّد سطح الجلد.', 'Sweat evaporates and cools the skin.'),
    card('wide', 'توسّع الأوعية الدموية', 'Vasodilation', 'يزداد الدم الواصل إلى الجلد فيزداد فقد الحرارة.', 'More blood reaches the skin, so more heat is lost.'),
    card('flameDown', 'خفض الأيض', 'Less metabolism', 'يقلل الجسم الحرارة الناتجة عن الأيض.', 'The body makes less metabolic heat.'),
    card('hairFlat', 'انبساط الشعر', 'Hairs lie flat', 'ترتخي العضلات الناصبة فيقل الهواء المحبوس.', 'Erector muscles relax, so less warm air is trapped.'),
  ],
};

const LOOP = [
  ['تغيّر في الحرارة', 'Temperature change'],
  ['المستقبِلات', 'Receptors'],
  ['تحت المهاد', 'Hypothalamus'],
  ['الاستجابة', 'Response'],
  ['العودة إلى 37°', 'Back to 37°'],
];
const ARROW = '<svg class="th-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-5-5 5 5-5 5"/></svg>';

// Thermometer geometry (SVG user units): liquid column runs from COL_BOTTOM up COL_H.
const COL_BOTTOM = 214, COL_H = 190, BASE = 0.08; // BASE keeps a little liquid at 35 °C
const frac = (v) => BASE + (1 - BASE) * (v - MIN) / (MAX - MIN);
const yOf = (v) => COL_BOTTOM - COL_H * frac(v);

function thermometerSVG() {
  let ticks = '';
  for (let v = MIN; v <= MAX; v++) {
    const y = yOf(v).toFixed(1);
    ticks += `<line x1="54" x2="62" y1="${y}" y2="${y}"/><text x="66" y="${y}" dy="0.35em">${v}</text>`;
  }
  const bandTop = yOf(HIGH), bandBot = yOf(LOW);
  return `
  <svg class="th-svg" viewBox="0 0 92 252" aria-hidden="true">
    <rect class="th-band" x="54" y="${bandTop}" width="6" height="${bandBot - bandTop}" rx="3"/>
    <rect class="th-tube" x="26" y="8" width="26" height="214" rx="13"/>
    <circle class="th-tube" cx="39" cy="224" r="22"/>
    <rect class="th-liquid" x="32" y="${COL_BOTTOM - COL_H}" width="14" height="${COL_H + 4}" rx="7"/>
    <circle class="th-bulb" cx="39" cy="224" r="16"/>
    <g class="th-ticks">${ticks}</g>
  </svg>`;
}

export function init(root) {
  root.innerHTML = `
    <div class="th-main">
      <div class="th-gauge">${thermometerSVG()}</div>
      <div class="th-controls">
        <label class="th-label" for="th-range">${L('درجة حرارة الجسم', 'Body temperature')}</label>
        <p class="th-readout"><output for="th-range" class="th-num">37.0</output> <span class="th-unit">${L('°م', '°C')}</span></p>
        <input id="th-range" class="th-range" type="range" min="${MIN}" max="${MAX}" step="0.1" value="37">
        <div class="th-scale" aria-hidden="true"><span>${MIN}</span><span>${MAX}</span></div>
        <p class="th-status" data-state="normal">
          <span class="th-status-label">${L('الحالة:', 'State:')}</span>
          <span class="th-chip" aria-live="polite"></span>
        </p>
      </div>
    </div>
    <div class="th-responses">
      <h4 class="th-subhead">${L('استجابة الجسم', 'How the body responds')}</h4>
      ${Object.entries(RESPONSES).map(([k, cards]) => `<ul class="th-cards" data-for="${k}" hidden>${cards.join('')}</ul>`).join('')}
    </div>
    <div class="th-loop">
      <h4 class="th-subhead">${L('التغذية الراجعة السلبية', 'Negative feedback loop')}</h4>
      <ol class="th-steps">
        ${LOOP.map(([ar, en], i) => `<li class="th-step">${i ? ARROW : ''}<span class="th-step-box">${L(ar, en)}</span></li>`).join('')}
      </ol>
    </div>
    <aside class="th-fact">
      <p class="th-fact-tag">${L('هل تعلم؟', 'Did you know?')}</p>
      <p>${L(
        'قد تتغير حرارة جسم الجمل بين 34 و41 °م تقريباً خلال اليوم. فهو يخزّن الحرارة في النهار ويفقدها ليلاً بدل أن يتعرّق، وهكذا يوفّر الماء.',
        "A camel's body temperature can swing between about 34 and 41 °C in a day. It stores heat during the day and loses it at night instead of sweating, which saves water.",
      )}</p>
    </aside>`;

  const range = root.querySelector('.th-range');
  const num = root.querySelector('.th-num');
  const status = root.querySelector('.th-status');
  const chip = root.querySelector('.th-chip');
  const groups = root.querySelectorAll('.th-cards');
  let state = null;

  function colour(v) {
    // Blue (cold) -> leaf (normal) -> coral (hot); deeper the further from normal.
    if (v < LOW) return `color-mix(in oklab, var(--th-cold) ${Math.round(45 + 55 * (LOW - v) / (LOW - MIN))}%, var(--leaf))`;
    if (v > HIGH) return `color-mix(in oklab, var(--coral) ${Math.round(45 + 55 * (v - HIGH) / (MAX - HIGH))}%, var(--leaf))`;
    return 'var(--leaf)';
  }

  function update() {
    const v = Math.round(range.valueAsNumber * 10) / 10; // avoid float edge at 36.5 / 37.5
    const text = v.toFixed(1);
    num.textContent = text;
    range.setAttribute('aria-valuetext', `${text} ${t({ ar: 'درجة مئوية', en: '°C' })}`);
    root.style.setProperty('--th-p', (v - MIN) / (MAX - MIN));
    root.style.setProperty('--th-fill', frac(v));
    root.style.setProperty('--th-col', colour(v));

    const next = v < LOW ? 'low' : v > HIGH ? 'high' : 'normal';
    if (next === state) return;
    state = next;
    status.dataset.state = state;
    chip.textContent = t(STATES[state]); // live region: only written on state change
    groups.forEach((g) => { g.hidden = g.dataset.for !== state; });
  }

  range.addEventListener('input', update);
  onLangChange(() => {
    chip.textContent = t(STATES[state]);
    range.setAttribute('aria-valuetext', `${num.textContent} ${t({ ar: 'درجة مئوية', en: '°C' })}`);
  });
  update();
}
