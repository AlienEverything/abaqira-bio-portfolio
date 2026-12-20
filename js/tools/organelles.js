// Tool: #tool-organelles. Clickable SVG cell (animal / plant) with an info card.
import { t, onLangChange } from '../i18n.js';

const ORG = {
  nucleus: {
    name: { ar: 'النواة', en: 'Nucleus' },
    fn: {
      ar: 'تحتوي المادة الوراثية (DNA) وتتحكم في أنشطة الخلية، وفي داخلها النوية التي تصنع الرايبوسومات.',
      en: 'Holds the DNA and controls the cell’s activities; the nucleolus inside it makes ribosomes.',
    },
    where: 'both',
  },
  mito: {
    name: { ar: 'الميتوكوندريا', en: 'Mitochondria' },
    fn: {
      ar: 'موقع التنفس الخلوي؛ تطلق الطاقة من الغذاء وتخزنها في صورة ATP.',
      en: 'Site of cellular respiration; releases energy from food and stores it as ATP.',
    },
    where: 'both',
  },
  rer: {
    name: { ar: 'الشبكة الإندوبلازمية الخشنة', en: 'Rough endoplasmic reticulum' },
    fn: {
      ar: 'أغشية تغطيها الرايبوسومات، تصنع البروتينات وتنقلها داخل الخلية.',
      en: 'Membranes studded with ribosomes; makes proteins and carries them through the cell.',
    },
    where: 'both',
  },
  ser: {
    name: { ar: 'الشبكة الإندوبلازمية الملساء', en: 'Smooth endoplasmic reticulum' },
    fn: {
      ar: 'أنابيب بلا رايبوسومات، تصنع الدهون (الليبيدات) وتخلّص الخلية من بعض المواد السامة.',
      en: 'Tubes with no ribosomes; makes lipids and breaks down some toxic substances.',
    },
    where: 'both',
  },
  golgi: {
    name: { ar: 'جهاز جولجي', en: 'Golgi apparatus' },
    fn: {
      ar: 'يعدّل البروتينات ويرتّبها ويغلّفها في حويصلات ثم يرسلها إلى وجهتها.',
      en: 'Modifies, sorts and packs proteins into vesicles, then sends them where they are needed.',
    },
    where: 'both',
  },
  ribo: {
    name: { ar: 'الرايبوسومات', en: 'Ribosomes' },
    fn: {
      ar: 'تبني البروتينات بربط الأحماض الأمينية معاً؛ توجد حرة في السيتوبلازم أو على الشبكة الخشنة.',
      en: 'Build proteins by joining amino acids; free in the cytoplasm or attached to the rough ER.',
    },
    where: 'both',
  },
  lyso: {
    name: { ar: 'الأجسام المحللة (الليسوسومات)', en: 'Lysosome' },
    fn: {
      ar: 'تحتوي إنزيمات هاضمة تحلل الفضلات والعضيات التالفة والأجسام الغريبة.',
      en: 'Contains digestive enzymes that break down waste, worn-out organelles and invaders.',
    },
    where: 'animal',
  },
  centri: {
    name: { ar: 'المريكزات', en: 'Centrioles' },
    fn: {
      ar: 'تساعد على تنظيم الخيوط المغزلية أثناء انقسام الخلية.',
      en: 'Help organise the spindle fibres during cell division.',
    },
    where: 'animal',
  },
  membrane: {
    name: { ar: 'الغشاء البلازمي', en: 'Cell membrane' },
    fn: {
      ar: 'يحيط بالخلية ويتحكم فيما يدخل إليها ويخرج منها (نفاذية اختيارية).',
      en: 'Surrounds the cell and controls what enters and leaves it (selectively permeable).',
    },
    where: 'both',
  },
  cyto: {
    name: { ar: 'السيتوبلازم', en: 'Cytoplasm' },
    fn: {
      ar: 'مادة هلامية تملأ الخلية وتسبح فيها العضيات، وتحدث فيها كثير من التفاعلات الكيميائية.',
      en: 'Jelly-like fluid that fills the cell and holds the organelles; many chemical reactions happen here.',
    },
    where: 'both',
  },
  wall: {
    name: { ar: 'الجدار الخلوي', en: 'Cell wall' },
    fn: {
      ar: 'طبقة صلبة من السليلوز خارج الغشاء البلازمي، تدعم الخلية النباتية وتحميها وتحافظ على شكلها.',
      en: 'Rigid cellulose layer outside the membrane that supports and protects the plant cell and keeps its shape.',
    },
    where: 'plant',
  },
  chloro: {
    name: { ar: 'البلاستيدات الخضراء', en: 'Chloroplasts' },
    fn: {
      ar: 'موقع البناء الضوئي؛ يمتص الكلوروفيل فيها طاقة الضوء لصنع الجلوكوز.',
      en: 'Site of photosynthesis; their chlorophyll absorbs light energy to make glucose.',
    },
    where: 'plant',
  },
  vacuole: {
    name: { ar: 'الفجوة العصارية المركزية', en: 'Large central vacuole' },
    fn: {
      ar: 'تخزن الماء والأملاح والمواد الغذائية، وتحافظ على امتلاء الخلية وصلابتها.',
      en: 'Stores water, salts and nutrients, and keeps the cell firm by pressing outward (turgor).',
    },
    where: 'plant',
  },
};

const WHERE = {
  both: { ar: 'الخلايا الحيوانية والنباتية', en: 'animal and plant cells' },
  animal: { ar: 'الخلايا الحيوانية', en: 'animal cells' },
  plant: { ar: 'الخلايا النباتية', en: 'plant cells' },
};

// --- drawing helpers (drawn on a 420x320 grid, viewBox cropped to the ink). `o` marks shapes that turn coral when selected; `t` = thin outline. ---
const mito = (x, y, r, s = 1) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <ellipse class="o t f-mito" rx="30" ry="14" stroke-width="2"/>
    <path class="cristae" d="M-21 0 l5 -8 l6 15 l6 -15 l6 15 l6 -15 l6 15 l5 -7"/>
  </g>`;

const chloro = (x, y, r) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    <ellipse class="o t f-chloro" rx="30" ry="13" stroke-width="2"/>
    <rect class="grana" x="-19" y="-5" width="9" height="10" rx="2"/>
    <rect class="grana" x="-4.5" y="-5" width="9" height="10" rx="2"/>
    <rect class="grana" x="10" y="-5" width="9" height="10" rx="2"/>
  </g>`;

const dots = (pts, r = 3) => pts.map(([x, y]) => `<circle class="o dot" cx="${x}" cy="${y}" r="${r}"/>`).join('');

const golgi = (x, y, w) => [0, 1, 2, 3].map((i) => {
  const half = w / 2 - i * 3;
  return `<path class="o f-golgi" stroke-width="6" d="M${x - half} ${y + i * 10} Q${x} ${y + i * 10 - 16} ${x + half} ${y + i * 10}"/>`;
}).join('');

const ser = (paths) => paths.map((d) => `<path class="o f-ser" stroke-width="8" d="${d}"/><path class="ser-in" d="${d}"/>`).join('');

const ANIMAL_BLOB = 'M44 160 C30 96 84 40 160 28 C220 18 270 30 318 44 C370 60 392 110 384 160 C378 214 356 262 300 284 C246 306 170 302 118 280 C70 258 52 214 44 160 Z';
const PLANT_WALL = 'M50 20 C150 14 270 16 372 20 Q398 22 398 48 C402 130 400 200 396 274 Q394 300 368 300 C260 306 150 304 50 300 Q24 298 24 272 C20 200 22 120 26 46 Q28 22 50 20 Z';
const PLANT_MEM = 'M58 33 C150 28 270 30 362 33 Q384 35 384 57 C388 130 386 200 383 266 Q382 287 360 287 C260 292 150 290 58 287 Q39 285 39 264 C36 200 37 120 41 55 Q42 34 58 33 Z';

const PARTS = {
  animal: {
    cyto: `<path class="o f-cyto" d="${ANIMAL_BLOB}"/>`,
    golgi: golgi(120, 92, 58) + dots([[156, 96], [160, 112]], 4),
    ser: ser([
      'M88 206 C100 192 116 218 130 204 S158 192 172 210',
      'M96 230 C110 218 124 242 140 230 S166 222 182 238',
    ]),
    rer: `<path class="o f-rer" stroke-width="5" d="M260 108 C284 124 290 170 266 206"/>
          <path class="o f-rer" stroke-width="5" d="M276 96 C306 120 310 180 282 220"/>
          ${dots([[269, 114], [280, 136], [283, 160], [279, 184], [268, 203], [288, 103], [300, 128], [304, 156], [299, 186], [287, 213]], 2.6)}`,
    nucleus: `<ellipse class="o t f-nuc" cx="200" cy="156" rx="54" ry="47" stroke-width="2.5"/>
              <path class="chromatin" d="M168 140 q8 -10 16 0 t16 2 M176 178 q10 6 18 -2 M222 176 q8 -8 16 2"/>
              <circle class="o t f-nucleolus" cx="214" cy="150" r="14" stroke-width="1.5"/>`,
    mito: mito(80, 150, 72) + mito(306, 254, -18),
    lyso: `<circle class="o t f-lyso" cx="238" cy="254" r="14" stroke-width="2"/>${'<circle class="lyso-dot" cx="233" cy="250" r="2"/><circle class="lyso-dot" cx="242" cy="252" r="2"/><circle class="lyso-dot" cx="237" cy="260" r="2"/>'}
           <circle class="hit" cx="238" cy="254" r="28"/>`,
    centri: `<g transform="translate(336 86)">
               <rect class="o t f-centri" x="-14" y="-5" width="28" height="10" rx="3" stroke-width="1.8"/>
               <rect class="o t f-centri" x="10" y="0" width="10" height="28" rx="3" stroke-width="1.8"/>
               <path class="centri-ln" d="M-7 -5 v10 M0 -5 v10 M7 -5 v10 M10 9 h10 M10 16 h10 M10 23 h10"/>
             </g>
             <circle class="hit" cx="336" cy="96" r="28"/>`,
    ribo: dots([[150, 268], [161, 261], [172, 270], [158, 279], [183, 262], [176, 282], [340, 178], [351, 172], [358, 186], [345, 192], [354, 200]]) +
      '<circle class="hit" cx="166" cy="271" r="30"/><circle class="hit" cx="350" cy="186" r="28"/>',
    membrane: `<path class="o mem" stroke-width="5" d="${ANIMAL_BLOB}"/><path class="hit-line" stroke-width="22" d="${ANIMAL_BLOB}"/>`,
  },
  plant: {
    wall: `<path class="o f-wall" stroke-width="14" d="${PLANT_WALL}"/><path class="hit-line" stroke-width="18" d="${PLANT_WALL}"/>`,
    cyto: `<path class="o f-cyto" d="${PLANT_MEM}"/>`,
    vacuole: `<path class="o t f-vac" stroke-width="2.5" d="M150 98 C178 70 276 68 312 96 C342 122 338 206 306 230 C272 254 182 252 152 226 C126 202 124 124 150 98 Z"/>`,
    golgi: golgi(80, 234, 46) + dots([[108, 238]], 3.5),
    ser: ser(['M58 62 C70 50 86 72 100 60 S122 50 134 64']),
    rer: `<path class="o f-rer" stroke-width="4.5" d="M50 164 C70 156 98 158 120 168"/>
          <path class="o f-rer" stroke-width="4.5" d="M50 182 C70 174 98 176 122 186"/>
          ${dots([[58, 158], [76, 154], [94, 156], [112, 162], [60, 176], [80, 172], [100, 175], [118, 181]], 2.4)}`,
    nucleus: `<ellipse class="o t f-nuc" cx="84" cy="118" rx="36" ry="32" stroke-width="2.5"/>
              <path class="chromatin" d="M64 108 q6 -8 12 0 t12 2 M72 132 q8 5 14 -2"/>
              <circle class="o t f-nucleolus" cx="92" cy="112" r="9" stroke-width="1.5"/>`,
    chloro: chloro(360, 108, 82) + chloro(360, 222, 98) + chloro(232, 270, 4),
    mito: mito(230, 50, 4, 0.8) + mito(362, 165, 90, 0.7),
    ribo: dots([[142, 262], [152, 256], [162, 266], [150, 274], [170, 258], [296, 48], [306, 54], [316, 46], [302, 62]]) +
      '<circle class="hit" cx="156" cy="265" r="28"/><circle class="hit" cx="306" cy="54" r="28"/>',
    membrane: `<path class="o mem" stroke-width="4" d="${PLANT_MEM}"/><path class="hit-line" stroke-width="12" d="${PLANT_MEM}"/>`,
  },
};

// Containers never dim; the organelles inside them do.
const BOX = new Set(['cyto', 'membrane', 'wall']);

export function init(root) {
  let type = 'animal';
  let sel = 'nucleus';

  root.innerHTML = `
    <div class="org-seg" role="group">
      <button type="button" data-type="animal" aria-pressed="true"><span lang="ar">خلية حيوانية</span><span lang="en">Animal cell</span></button>
      <button type="button" data-type="plant" aria-pressed="false"><span lang="ar">خلية نباتية</span><span lang="en">Plant cell</span></button>
    </div>
    <p class="org-hint"><span lang="ar">اضغط على أي جزء من الخلية لتعرف وظيفته.</span><span lang="en">Tap any part of the cell to see what it does.</span></p>
    <div class="org-layout">
      <figure class="org-fig"></figure>
      <div class="org-card" aria-live="polite">
        <h3 class="org-name"></h3>
        <p class="org-fn"></p>
        <p class="org-where"></p>
      </div>
    </div>`;

  const seg = root.querySelector('.org-seg');
  const fig = root.querySelector('.org-fig');
  const card = {
    name: root.querySelector('.org-name'),
    fn: root.querySelector('.org-fn'),
    where: root.querySelector('.org-where'),
  };

  function drawCell() {
    const parts = PARTS[type];
    const groups = Object.entries(parts).map(([k, inner]) => `
      <g class="org${BOX.has(k) ? ' box' : ''}${k === sel ? ' sel' : ''}" data-k="${k}" role="button" tabindex="0"
         aria-pressed="${k === sel}" aria-label="${t(ORG[k].name)}">${inner}</g>`).join('');
    fig.innerHTML = `<svg class="cell cell-${type}" viewBox="14 8 394 302" role="group"
      aria-label="${t(type === 'animal' ? { ar: 'رسم خلية حيوانية', en: 'Animal cell diagram' } : { ar: 'رسم خلية نباتية', en: 'Plant cell diagram' })}">${groups}</svg>`;
    seg.setAttribute('aria-label', t({ ar: 'نوع الخلية', en: 'Cell type' }));
  }

  function drawCard() {
    const o = ORG[sel];
    card.name.textContent = t(o.name);
    card.fn.textContent = t(o.fn);
    card.where.textContent = `${t({ ar: 'توجد في: ', en: 'Found in: ' })}${t(WHERE[o.where])}`;
  }

  function select(k) {
    if (k === sel) return;
    sel = k;
    for (const g of fig.querySelectorAll('.org')) {
      const on = g.dataset.k === k;
      g.classList.toggle('sel', on);
      g.setAttribute('aria-pressed', on);
    }
    drawCard();
  }

  seg.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-type]');
    if (!btn || btn.dataset.type === type) return;
    type = btn.dataset.type;
    for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-pressed', b === btn);
    if (!PARTS[type][sel]) sel = 'nucleus';
    drawCell();
    drawCard();
  });

  fig.addEventListener('click', (e) => {
    const g = e.target.closest('.org');
    if (g) select(g.dataset.k);
  });
  // Native button timing: Enter on keydown, Space on keyup (keydown only stops the page scrolling).
  fig.addEventListener('keydown', (e) => {
    const g = e.target.closest('.org');
    if (!g) return;
    if (e.key === 'Enter') { e.preventDefault(); select(g.dataset.k); }
    else if (e.key === ' ') e.preventDefault();
  });
  fig.addEventListener('keyup', (e) => {
    const g = e.target.closest('.org');
    if (g && e.key === ' ') select(g.dataset.k);
  });

  onLangChange(() => { drawCell(); drawCard(); });
  drawCell();
  drawCard();
}
