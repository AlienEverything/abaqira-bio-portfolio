// Section s6: "How much ethanol from sugar?" calculator.
// C6H12O6 -> 2 C2H5OH + 2 CO2. Text is written as AR/EN span pairs, so the global
// hide-inactive-language CSS handles the toggle and nothing re-renders on langchange.

const M_GLUCOSE = 180.16; // g/mol
const M_ETHANOL_X2 = 92.14; // 2 × 46.07 g
const M_CO2_X2 = 88.02; // 2 × 44.01 g
const ETHANOL_DENSITY = 0.789; // g/mL
const ETHANOL_MJ_PER_L = 21;
const MAX_G = 1_000_000;

const L = (ar, en) => `<span lang="ar">${ar}</span><span lang="en">${en}</span>`;

export function ethanolFrom(glucoseG) {
  const ethanolG = (glucoseG * M_ETHANOL_X2) / M_GLUCOSE;
  const ethanolML = ethanolG / ETHANOL_DENSITY;
  return {
    ethanolG,
    co2G: (glucoseG * M_CO2_X2) / M_GLUCOSE,
    ethanolML,
    energyMJ: (ethanolML / 1000) * ETHANOL_MJ_PER_L,
  };
}

const num = (v, digits) =>
  v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// Big amounts read better in kg / L.
const mass = (g) => (g >= 10_000 ? `${num(g / 1000, 1)} kg` : `${num(g, 1)} g`);
const volume = (ml) => (ml >= 10_000 ? `${num(ml / 1000, 1)} L` : `${num(ml, 1)} mL`);
const energy = (mj) => `${num(mj, mj >= 100 ? 1 : 2)} MJ`;

const stat = (k, v) =>
  `<span class="s6-stat"><span class="s6-k">${k}</span><span class="s6-v" dir="ltr">${v}</span></span>`;

export function init(sectionEl) {
  const root = sectionEl.querySelector('.s6-calc');
  if (!root) return;
  const input = root.querySelector('#s6-glucose');
  const out = root.querySelector('.s6-out');

  function render() {
    const raw = input.value.trim();
    let error = null;
    if (input.validity.badInput) error = L('اكتب رقماً فقط.', 'Type a number only.');
    else if (raw === '') error = L('اكتب كتلة الجلوكوز بالغرام.', 'Type a glucose mass in grams.');
    else {
      const g = Number(raw);
      if (!Number.isFinite(g)) error = L('اكتب رقماً فقط.', 'Type a number only.');
      else if (g < 0) error = L('الكتلة لا يمكن أن تكون سالبة.', 'Mass cannot be negative.');
      else if (g > MAX_G) error = L('الحد الأعلى 1,000,000 g (طن واحد).', 'The limit is 1,000,000 g (one tonne).');
      else {
        const r = ethanolFrom(g);
        input.setAttribute('aria-invalid', 'false');
        out.classList.remove('is-error');
        out.innerHTML =
          `<span class="s6-max">${L('الحد الأقصى النظري', 'Theoretical maximum')}</span>` +
          '<span class="s6-stats">' +
          stat(L('إيثانول (كتلة)', 'Ethanol (mass)'), mass(r.ethanolG)) +
          stat(L('إيثانول (حجم)', 'Ethanol (volume)'), volume(r.ethanolML)) +
          stat(L('ثاني أكسيد الكربون', 'Carbon dioxide'), mass(r.co2G)) +
          stat(L('طاقة الإيثانول', 'Ethanol energy'), energy(r.energyMJ)) +
          '</span>';
        return;
      }
    }
    input.setAttribute('aria-invalid', 'true');
    out.classList.add('is-error');
    out.innerHTML = `<span class="s6-error">${error}</span>`;
  }

  input.addEventListener('input', render);
  root.querySelectorAll('.s6-preset').forEach((btn) =>
    btn.addEventListener('click', () => {
      input.value = btn.dataset.g;
      render();
    }),
  );
  render();

  if (new URLSearchParams(location.search).has('test')) {
    const r = ethanolFrom(1000);
    const ok = (a, b) => Math.abs(a - b) < 0.05;
    console.assert(ok(r.ethanolG, 511.43) && ok(r.co2G, 488.57) && ok(r.ethanolML, 648.21) && ok(r.energyMJ, 13.61),
      '[s6] ethanol calculator self-test failed', r);
    console.assert(ok(r.ethanolG + r.co2G, 1000), '[s6] mass not conserved');
    console.info('[s6] calculator self-test done');
  }
}
