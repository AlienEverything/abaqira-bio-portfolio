// Tool: #tool-hormones. Part A: gland map on a body silhouette. Part B: blood-sugar balance sim.
// All text is rendered in both languages as <span lang> pairs, so the global CSS swaps them
// on language change and nothing here has to re-render.

const bi = (ar, en) => `<span lang="ar">${ar}</span><span lang="en">${en}</span>`;

// Positions are in the silhouette's viewBox units (200 × 320).
const GLANDS = [
  {
    id: 'hypothalamus', x: 100, y: 40,
    name: bi('تحت المهاد (الوِطاء)', 'Hypothalamus'),
    hormone: bi('هرمونات مُطلِقة، ويصنع الهرمون المضاد لإدرار البول (ADH) الذي يُخزَّن في النخامية', 'Releasing hormones; also makes ADH, which is stored in the pituitary'),
    target: bi('الغدة النخامية', 'Pituitary gland'),
    effect: bi('يربط الجهاز العصبي بجهاز الغدد الصمّاء ويتحكم في الغدة النخامية', 'Links the nervous and endocrine systems and controls the pituitary'),
  },
  {
    id: 'pituitary', x: 100, y: 74,
    name: bi('الغدة النخامية', 'Pituitary gland'),
    hormone: bi('هرمون النمو (GH)، المنبّه للدرقية (TSH)، المضاد لإدرار البول (ADH)، FSH وLH وغيرها', 'Growth hormone (GH), TSH, ADH, FSH, LH and more'),
    target: bi('أعضاء وغدد كثيرة', 'Many organs and glands'),
    effect: bi('«الغدة الرئيسة»: تتحكم في عمل الغدد الأخرى', 'The “master gland”: controls the other glands'),
  },
  {
    id: 'thyroid', x: 100, y: 110,
    name: bi('الغدة الدرقية', 'Thyroid gland'),
    hormone: bi('الثيروكسين', 'Thyroxine'),
    target: bi('معظم خلايا الجسم', 'Most body cells'),
    effect: bi('يرفع معدل الأيض (التمثيل الغذائي)', 'Raises the metabolic rate'),
  },
  {
    id: 'adrenal', x: 76, y: 192,
    name: bi('الغدتان الكظريتان', 'Adrenal glands'),
    hormone: bi('الأدرينالين', 'Adrenaline'),
    target: bi('القلب والكبد والعضلات', 'Heart, liver and muscles'),
    effect: bi('استجابة الكرّ أو الفرّ: يسرّع نبض القلب ويزيد الجلوكوز في الدم', 'Fight-or-flight: faster heart rate and more glucose in the blood'),
  },
  {
    id: 'pancreas', x: 118, y: 214,
    name: bi('البنكرياس', 'Pancreas'),
    hormone: bi('الإنسولين والجلوكاجون', 'Insulin and glucagon'),
    target: bi('الكبد والعضلات والخلايا الدهنية', 'Liver, muscles and fat cells'),
    effect: bi('ينظّم مستوى الجلوكوز في الدم. جرّبه في المحاكاة بالأسفل', 'Controls blood glucose. Try it in the simulation below'),
  },
  {
    id: 'gonads', x: 100, y: 290,
    name: bi('الغدد التناسلية', 'Gonads'),
    hormone: bi('التستوستيرون (الخصيتان)، الإستروجين والبروجسترون (المبيضان)', 'Testosterone (testes); oestrogen and progesterone (ovaries)'),
    target: bi('الأعضاء التناسلية والجسم', 'Reproductive organs and the body'),
    effect: bi('البلوغ والتكاثر', 'Puberty and reproduction'),
  },
];

const STATUS = {
  high: bi('البنكرياس يفرز الإنسولين ← ينخفض السكر', 'Pancreas releases insulin → glucose falls'),
  low: bi('البنكرياس يفرز الجلوكاجون ← يرتفع السكر', 'Pancreas releases glucagon → glucose rises'),
  ok: bi('متوازن', 'Balanced'),
};

const SET_POINT = 90;
const MIN = 40, MAX = 220, GAUGE_MAX = 200;
const RISE_MS = 300, SETTLE_MS = 4000, REDUCED_HOLD_MS = 2000;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const easeOut = (p) => 1 - (1 - p) ** 4;
const easeInOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const stateOf = (v) => (v > 110 ? 'high' : v < 70 ? 'low' : 'ok');

export function init(root) {
  root.innerHTML = `
    <div class="hm-map">
      <div class="hm-figure-wrap">
        <p class="hm-hint" id="hm-hint">${bi('اضغط على غدة لمعرفة هرموناتها', 'Tap a gland to see its hormones')}</p>
        <div class="hm-figure" dir="ltr" role="group" aria-labelledby="hm-hint">
          <svg class="hm-body" viewBox="0 0 200 320" aria-hidden="true" focusable="false">
            <ellipse cx="100" cy="56" rx="34" ry="40"/>
            <path d="M86 90 V116 C58 120 32 128 28 152 C25 175 40 205 50 238 C54 256 42 280 42 320 H158 C158 280 146 256 150 238 C160 205 175 175 172 152 C168 128 142 120 114 116 V90 Z"/>
          </svg>
          ${GLANDS.map((g) => `
            <button type="button" class="hm-spot" data-id="${g.id}" aria-pressed="false"
              style="inset-inline-start:${(g.x / 200) * 100}%;inset-block-start:${(g.y / 320) * 100}%">
              <span class="visually-hidden">${g.name}</span>
            </button>`).join('')}
        </div>
      </div>
      <div class="hm-card" aria-live="polite"></div>
    </div>

    <div class="hm-sim">
      <h3>${bi('محاكاة توازن سكر الدم', 'Blood-sugar balance simulation')}</h3>
      <p class="hm-readout"><span class="hm-num">${SET_POINT}</span> <span class="hm-unit">${bi('ملغ/دسل', 'mg/dL')}</span></p>
      <div class="hm-gauge" dir="ltr" aria-hidden="true">
        <div class="hm-track">
          <div class="hm-band"></div>
          <div class="hm-marker"></div>
        </div>
        <div class="hm-ticks">
          ${[0, 70, 110, 200].map((n) => `<span style="inset-inline-start:${(n / GAUGE_MAX) * 100}%">${n}</span>`).join('')}
        </div>
      </div>
      <p class="hm-legend"><span class="hm-swatch" aria-hidden="true"></span>${bi('النطاق الطبيعي: 70–110 ملغ/دسل', 'Normal range: 70–110 mg/dL')}</p>
      <p class="hm-status" role="status" data-state="ok">${STATUS.ok}</p>
      <div class="hm-actions">
        <button type="button" class="hm-btn" data-delta="60">${bi('تناول وجبة', 'Eat a meal')} <span class="hm-delta" dir="ltr">+60</span></button>
        <button type="button" class="hm-btn" data-delta="-35">${bi('ممارسة الرياضة', 'Exercise')} <span class="hm-delta" dir="ltr">−35</span></button>
      </div>
    </div>`;

  // ---- Part A: gland map ----
  const card = root.querySelector('.hm-card');
  const spots = [...root.querySelectorAll('.hm-spot')];

  function select(id) {
    const g = GLANDS.find((x) => x.id === id);
    for (const s of spots) s.setAttribute('aria-pressed', String(s.dataset.id === id));
    card.innerHTML = `
      <h3>${g.name}</h3>
      <dl>
        <div><dt>${bi('الهرمون', 'Hormone(s)')}</dt><dd>${g.hormone}</dd></div>
        <div><dt>${bi('الهدف', 'Target')}</dt><dd>${g.target}</dd></div>
        <div><dt>${bi('التأثير', 'Effect')}</dt><dd>${g.effect}</dd></div>
      </dl>`;
  }
  for (const s of spots) s.addEventListener('click', () => select(s.dataset.id));
  select('pancreas');

  // ---- Part B: blood-sugar sim ----
  const num = root.querySelector('.hm-num');
  const readout = root.querySelector('.hm-readout');
  const marker = root.querySelector('.hm-marker');
  const status = root.querySelector('.hm-status');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let value = SET_POINT;
  let shownState = 'ok';
  let raf = 0, timer = 0;
  let peak = SET_POINT, riseEnd = 0;

  function render(v) {
    value = v;
    num.textContent = Math.round(v);
    marker.style.setProperty('--p', (clamp(v, 0, GAUGE_MAX) / GAUGE_MAX) * 100);
    const s = stateOf(v);
    readout.dataset.state = s;
    marker.dataset.state = s;
    if (s !== shownState) { // only touch the live region when the state flips
      shownState = s;
      status.dataset.state = s;
      status.innerHTML = STATUS[s];
    }
  }

  // Rise quickly to the bumped value, then settle back to the set point.
  function animate(from, to) {
    const start = performance.now();
    const tick = (now) => {
      const t = now - start;
      if (t < RISE_MS) render(from + (to - from) * easeOut(t / RISE_MS));
      else if (t < RISE_MS + SETTLE_MS) render(to + (SET_POINT - to) * easeInOut((t - RISE_MS) / SETTLE_MS));
      else { render(SET_POINT); raf = 0; return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  for (const b of root.querySelectorAll('.hm-btn')) {
    b.addEventListener('click', () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      // Clicks during the rise stack on its peak, so fast double-taps aren't lost before a frame paints.
      const now = performance.now();
      const base = now < riseEnd ? peak : value;
      const to = clamp(base + Number(b.dataset.delta), MIN, MAX);
      peak = to;
      riseEnd = reduce.matches ? 0 : now + RISE_MS;
      if (reduce.matches) {
        // No motion: show the bumped value and the hormone that acts, then snap back.
        render(to);
        timer = setTimeout(() => render(SET_POINT), REDUCED_HOLD_MS);
      } else {
        animate(value, to);
      }
    });
  }
  render(SET_POINT);
}
