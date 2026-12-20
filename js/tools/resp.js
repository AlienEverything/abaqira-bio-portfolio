// Tool: #tool-resp. Part A: 3-stage respiration stepper with a running ATP total.
// Part B: aerobic vs anaerobic comparison table.
// All text is written as AR/EN span pairs, so the global hide-inactive-language CSS
// handles the toggle and nothing needs re-rendering on langchange.

const L = (ar, en) => `<span lang="ar">${ar}</span><span lang="en">${en}</span>`;

// Running ATP total after each stage (index = stage).
const TOTALS = [0, 2, 4, 38];
const GROUPS = [2, 2, 34]; // tokens added by each stage

const STAGES = [
  {
    name: L('البداية', 'Start'),
    where: null,
    facts: [L('جزيء جلوكوز واحد، ولم يُنتَج أي ATP بعد.', 'One glucose molecule, no ATP made yet.'),
      L('اضغط «التالي» لتتبّع رحلة الجلوكوز.', 'Press Next to follow the glucose.')],
  },
  {
    name: L('التحلل السكري', 'Glycolysis'),
    where: L('السيتوبلازم', 'Cytoplasm'),
    facts: [L('يتحوّل الجلوكوز إلى جزيئين من البيروفات.', 'Glucose splits into 2 pyruvate.'),
      L('الربح الصافي: <b dir="ltr">+2 ATP</b>', 'Net gain: <b dir="ltr">+2 ATP</b>'),
      L('لا يحتاج إلى أكسجين.', 'No oxygen needed.')],
  },
  {
    name: L('دورة كربس', 'Krebs cycle'),
    where: L('حشوة الميتوكوندريا', 'Mitochondrial matrix'),
    facts: [L('الربح: <b dir="ltr">+2 ATP</b>', 'Gain: <b dir="ltr">+2 ATP</b>'),
      L('يُطلَق ثاني أكسيد الكربون CO₂.', 'Releases carbon dioxide (CO₂).'),
      L('تُنتَج نواقل الإلكترونات NADH و FADH₂.', 'Makes the electron carriers NADH and FADH₂.')],
  },
  {
    name: L('سلسلة نقل الإلكترونات', 'Electron transport chain'),
    where: L('الغشاء الداخلي للميتوكوندريا', 'Inner mitochondrial membrane'),
    facts: [L('يستخدم الأكسجين O₂ مستقبِلاً نهائياً للإلكترونات.', 'Uses oxygen (O₂) as the final electron acceptor.'),
      L('يتكوّن الماء H₂O.', 'Makes water (H₂O).'),
      L('الربح: <b dir="ltr">≈ +34 ATP</b>', 'Gain: <b dir="ltr">≈ +34 ATP</b>')],
  },
];

const ROWS = [
  [L('يحتاج إلى أكسجين؟', 'Needs oxygen?'), L('نعم', 'Yes'), L('لا', 'No')],
  [L('المكان', 'Where'), L('السيتوبلازم + الميتوكوندريا', 'Cytoplasm + mitochondria'), L('السيتوبلازم فقط', 'Cytoplasm only')],
  [L('ATP لكل جلوكوز', 'ATP per glucose'),
    L('<bdi dir="ltr">≈ 38</bdi> نظرياً، <bdi dir="ltr">30–32</bdi> في التقديرات الحديثة', '≈ 38 theoretical, 30–32 modern estimate'), L('2 فقط', 'Only 2')],
  [L('النواتج', 'Products'), L('CO₂ + H₂O', 'CO₂ + H₂O'),
    L('حمض اللاكتيك في العضلات، أو إيثانول + CO₂ في الخميرة', 'Lactic acid in muscles, or ethanol + CO₂ in yeast')],
  [L('مثال', 'Example'), L('معظم الوقت في خلايانا', 'Most of the time in our cells'),
    L('العضلات في التمارين الشاقة، والخميرة في صنع الخبز', 'Muscles in hard exercise, yeast in bread making')],
];

const ARROW = '<svg class="resp-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Cell with one mitochondrion. data-stage on the svg picks which part is highlighted.
const DIAGRAM = `
<svg class="resp-cell" viewBox="0 0 320 190" aria-hidden="true">
  <ellipse class="resp-cyto" cx="160" cy="95" rx="152" ry="86"/>
  <circle class="resp-nucleus" cx="72" cy="88" r="30"/>
  <g class="resp-mito">
    <ellipse class="resp-outer" cx="200" cy="100" rx="82" ry="44"/>
    <ellipse class="resp-matrix" cx="200" cy="100" rx="70" ry="33"/>
    <path class="resp-inner" d="M150 69v26M175 133v-30M200 67v32M225 133v-30M250 69v26"/>
  </g>
</svg>`;

export function init(root) {
  const vh = (ar, en) => `<span class="resp-vh">${L(ar, en)}</span>`;
  const tokens = GROUPS.map((n) => `<span class="resp-group">${'<i class="resp-token"></i>'.repeat(n)}</span>`).join('');

  root.innerHTML = `
  <div class="resp-a">
    <ol class="resp-dots">
      ${STAGES.slice(1).map((s, i) => `<li><button type="button" class="resp-dot" data-stage="${i + 1}">
        <span aria-hidden="true">${i + 1}</span>${vh(`المرحلة ${i + 1}: `, `Stage ${i + 1}: `)}<span class="resp-vh">${s.name}</span></button></li>`).join('')}
    </ol>
    <div class="resp-body">
      <div class="resp-text" aria-live="polite"></div>
      <div class="resp-visual">
        ${DIAGRAM}
        <div class="resp-counter">
          <p class="resp-count" dir="ltr"><span class="resp-num">0</span> <span class="resp-unit">ATP</span></p>
          <p class="resp-count-label">${L('المجموع حتى الآن', 'Total so far')}</p>
          <div class="resp-tokens" aria-hidden="true">${tokens}</div>
        </div>
      </div>
    </div>
    <div class="resp-controls">
      <button type="button" class="resp-btn resp-back">${ARROW.replace('resp-arrow', 'resp-arrow resp-arrow-back')}${L('السابق', 'Back')}</button>
      <button type="button" class="resp-btn resp-next"></button>
    </div>
    <p class="resp-eq" dir="ltr">C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → 6CO<sub>2</sub> + 6H<sub>2</sub>O + ${L('طاقة', 'energy')} (ATP)</p>
  </div>
  <div class="resp-b">
    <table class="resp-table">
      <caption>${L('مقارنة: التنفس الهوائي واللاهوائي', 'Compare: aerobic vs anaerobic respiration')}</caption>
      <thead><tr>
        <th scope="col">${L('وجه المقارنة', 'Feature')}</th>
        <th scope="col">${L('هوائي', 'Aerobic')}</th>
        <th scope="col">${L('لاهوائي', 'Anaerobic')}</th>
      </tr></thead>
      <tbody>${ROWS.map(([h, a, b]) => `<tr><th scope="row">${h}</th>
        <td><span class="resp-cell-label">${L('هوائي', 'Aerobic')}</span>${a}</td>
        <td><span class="resp-cell-label">${L('لاهوائي', 'Anaerobic')}</span>${b}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const text = $('.resp-text');
  const svg = $('.resp-cell');
  const num = $('.resp-num');
  const back = $('.resp-back');
  const next = $('.resp-next');
  const dots = [...root.querySelectorAll('.resp-dot')];
  const tokenEls = [...root.querySelectorAll('.resp-token')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let stage = 0;
  let shown = 0;
  let raf = 0;

  function countTo(target) {
    cancelAnimationFrame(raf);
    if (reduce.matches) { shown = target; num.textContent = target; return; }
    const from = shown;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 400);
      shown = Math.round(from + (target - from) * (1 - (1 - p) ** 3));
      num.textContent = shown;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }

  function fillTokens(total, prev) {
    const added = total - prev;
    const span = Math.min(280, added * 40); // whole wave stays under ~300ms
    tokenEls.forEach((tk, i) => {
      const k = i - prev;
      // Eased delays: the wave starts fast and settles, instead of a metronome.
      const d = added > 0 && k >= 0 && k < added ? span * (1 - (1 - k / added) ** 2) : 0;
      tk.style.setProperty('--d', `${Math.round(d)}ms`);
      tk.classList.toggle('on', i < total);
    });
  }

  function render(prevStage) {
    const s = STAGES[stage];
    text.innerHTML = `
      <p class="resp-step">${stage ? L(`المرحلة ${stage} من 3`, `Stage ${stage} of 3`) : L('قبل البدء', 'Before we start')}</p>
      <h4 class="resp-name">${s.name}</h4>
      ${s.where ? `<p class="resp-where">${L('أين؟', 'Where?')} <b>${s.where}</b></p>` : ''}
      <ul class="resp-facts">${s.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
      ${stage ? `<p class="resp-sofar">${L('المجموع حتى الآن:', 'Total so far:')} <b class="resp-tnum" dir="ltr">${TOTALS[stage]} ATP</b></p>` : ''}
      ${stage === 3 ? `<p class="resp-final">${L('المجموع النظري <bdi dir="ltr">≈ 38 ATP</bdi> — التقديرات الحديثة <bdi dir="ltr">≈ 30–32 ATP</bdi>', 'Theoretical total ≈ 38 ATP — modern estimates ≈ 30–32 ATP')}</p>` : ''}`;
    svg.dataset.stage = stage;
    dots.forEach((d, i) => {
      if (i + 1 === stage) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
      d.classList.toggle('done', i + 1 < stage);
    });
    // aria-disabled (not disabled) so a focused Back keeps focus at stage 0.
    back.setAttribute('aria-disabled', String(stage === 0));
    next.innerHTML = stage === 3
      ? L('إعادة', 'Restart')
      : `${L('التالي', 'Next')}${ARROW}`;
    next.classList.toggle('resp-restart', stage === 3);
    countTo(TOTALS[stage]);
    fillTokens(TOTALS[stage], TOTALS[prevStage]);
  }

  function go(to) {
    if (to === stage || to < 0 || to > 3) return;
    const prev = stage;
    stage = to;
    render(prev);
  }

  back.addEventListener('click', () => go(stage - 1));
  next.addEventListener('click', () => go(stage === 3 ? 0 : stage + 1));
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.stage))));

  render(0);
}
