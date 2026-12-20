// Tool: #tool-decoder. DNA -> mRNA -> amino acids.
// All visible text is inline <span lang="ar">/<span lang="en"> pairs, so the global
// language CSS swaps it and nothing here needs re-rendering on a language change.

export const MAX_BASES = 300;

// Standard genetic code, codons in UCAG order (1st, 2nd, 3rd base). '*' = stop.
const BASES = 'UCAG';
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
export const CODON_TABLE = {};
for (let i = 0; i < 64; i++) {
  CODON_TABLE[BASES[i >> 4] + BASES[(i >> 2) & 3] + BASES[i & 3]] = CODE[i];
}

export const AMINO = {
  A: ['Ala', 'ألانين', 'Alanine'],
  R: ['Arg', 'أرجينين', 'Arginine'],
  N: ['Asn', 'أسباراجين', 'Asparagine'],
  D: ['Asp', 'حمض الأسبارتيك', 'Aspartic acid'],
  C: ['Cys', 'سيستين', 'Cysteine'],
  Q: ['Gln', 'جلوتامين', 'Glutamine'],
  E: ['Glu', 'حمض الجلوتاميك', 'Glutamic acid'],
  G: ['Gly', 'جلايسين', 'Glycine'],
  H: ['His', 'هستيدين', 'Histidine'],
  I: ['Ile', 'أيزوليوسين', 'Isoleucine'],
  L: ['Leu', 'ليوسين', 'Leucine'],
  K: ['Lys', 'ليسين', 'Lysine'],
  M: ['Met', 'ميثيونين', 'Methionine'],
  F: ['Phe', 'فينيل ألانين', 'Phenylalanine'],
  P: ['Pro', 'برولين', 'Proline'],
  S: ['Ser', 'سيرين', 'Serine'],
  T: ['Thr', 'ثريونين', 'Threonine'],
  W: ['Trp', 'تريبتوفان', 'Tryptophan'],
  Y: ['Tyr', 'تيروسين', 'Tyrosine'],
  V: ['Val', 'فالين', 'Valine'],
};

const EXAMPLES = {
  coding: 'ATGGCCTTTAAAGGCTGA', // Met-Ala-Phe-Lys-Gly-STOP
  template: 'TACCGGAAATTTCCGACT', // complement of the coding example
};

/** Clean raw text. Drops FASTA header lines, whitespace, digits, dashes and primes
 *  (so "5'-ATG-3'" works). Returns the first MAX_BASES bases, the deduplicated
 *  invalid characters, and the full cleaned length. */
export function sanitise(raw) {
  const cleaned = String(raw)
    .replace(/^>.*$/gm, '')
    .toUpperCase()
    .replace(/[\s\d\-'’′‘]/g, '');
  const bad = [...new Set([...cleaned].filter((c) => !'ACGT'.includes(c)))];
  return { seq: cleaned.slice(0, MAX_BASES), bad, total: cleaned.length };
}

const COMPLEMENT = { A: 'U', T: 'A', C: 'G', G: 'C' };

/** DNA (A/C/G/T only) to mRNA. Coding strand: T -> U. Template strand: base-pair
 *  complement, read in the order given (3'->5' template gives 5'->3' mRNA). */
export function toMRNA(dna, strand = 'coding') {
  return strand === 'template'
    ? dna.replace(/[ATCG]/g, (b) => COMPLEMENT[b])
    : dna.replaceAll('T', 'U');
}

/** Translate mRNA. start = index of the first codon read (-1: no AUG found).
 *  lead = bases before start; rest = bases after the stop codon (stopped) or the
 *  1-2 leftover bases (not stopped). */
export function translate(mrna, fromAUG = true) {
  const start = fromAUG ? mrna.indexOf('AUG') : 0;
  if (start < 0) return { start, lead: '', codons: [], stopped: false, rest: '' };
  const codons = [];
  let i = start;
  let stopped = false;
  while (i + 3 <= mrna.length) {
    const codon = mrna.slice(i, i + 3);
    const aa = CODON_TABLE[codon];
    codons.push({ codon, aa });
    i += 3;
    if (aa === '*') { stopped = true; break; }
  }
  return { start, lead: mrna.slice(0, start), codons, stopped, rest: mrna.slice(i) };
}

// ---------- UI ----------

const bi = (ar, en) => `<span lang="ar">${ar}</span><span lang="en">${en}</span>`;
const ltr = (s) => `<bdi dir="ltr">${s}</bdi>`;
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// Invisible or combining characters are named by code point so the user can find them.
const showChar = (c) => (/[\p{L}\p{N}\p{P}\p{S}]/u.test(c)
  ? c
  : `U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
const triplets = (s) => s.match(/.{1,3}/g) ?? [];

const EXPLAIN = {
  coding: bi(
    `mRNA = نفس تسلسل الشريط المُرمِّز مع استبدال ${ltr('T → U')}`,
    `mRNA = the same sequence as the coding strand, with ${ltr('T → U')}`,
  ),
  template: bi(
    `mRNA = المتمِّم للشريط القالب: ${ltr('A→U, T→A, C→G, G→C')}، ويُقرأ بالترتيب نفسه`,
    `mRNA = the complement of the template strand: ${ltr('A→U, T→A, C→G, G→C')}, read in the given order`,
  ),
};

const HINT = bi(
  'اكتب تسلسل DNA أو الصقه، أو اضغط «مثال» لتجربة جاهزة.',
  'Type or paste a DNA sequence, or press “Example” to try one.',
);

function muted(bases, note) {
  return `<li class="dec-muted"><span class="dec-bases">${bases}</span><span class="dec-note">${note}</span></li>`;
}

function aaChip({ aa }) {
  if (aa === '*') {
    return `<li class="dec-chip dec-aa dec-stop"><b>${bi('توقف', 'STOP')}</b></li>`;
  }
  const [abbr, ar, en] = AMINO[aa];
  return `<li class="dec-chip dec-aa${aa === 'M' ? ' dec-met' : ''}"><b>${abbr}</b>`
    + `<small><span lang="ar" dir="rtl">${ar}</span><span lang="en">${en}</span></small></li>`;
}

/** Status HTML (announced) and chip rows HTML (not announced) for the current input. */
function build(raw, strand, fromAUG) {
  const { seq, bad, total } = sanitise(raw);
  if (bad.length) {
    // Each character in its own isolated token, so Arabic letters don't reorder the list.
    const list = bad.slice(0, 15).map((c) => `<bdi class="dec-bad">${esc(showChar(c))}</bdi>`).join(' ')
      + (bad.length > 15 ? ' …' : '');
    const rna = bad.includes('U')
      ? ' ' + bi('(الحرف U موجود في RNA وليس في DNA.)', '(U belongs to RNA, not DNA.)')
      : '';
    return {
      error: true,
      status: `<p class="dec-error">${bi('أحرف غير مسموحة:', 'Characters not allowed:')} ${list}${rna} `
        + `${bi('استخدم A و T و C و G فقط.', 'Use A, T, C and G only.')}</p>`,
      rows: '',
    };
  }
  if (!seq) return { error: false, status: `<p class="dec-hint">${HINT}</p>`, rows: '' };

  const notes = [];
  if (total > MAX_BASES) {
    notes.push(bi(
      `تمت قراءة أول ${MAX_BASES} قاعدة فقط من أصل ${total}.`,
      `Only the first ${MAX_BASES} of ${total} bases were decoded.`,
    ));
  }

  const mrna = toMRNA(seq, strand);
  const r = translate(mrna, fromAUG);
  const mrnaTitle = `<h3 class="dec-row-title">mRNA ${ltr("(5'→3')")}</h3>`;

  if (r.start < 0) {
    notes.push(bi('لا يوجد كودون بدء AUG.', 'No AUG start codon found.'));
    return {
      error: false,
      status: `<p>${notes.join(' ')}</p>`,
      rows: mrnaTitle + `<ol class="dec-row" dir="ltr">${triplets(mrna).map((c) => `<li class="dec-chip dec-codon">${c}</li>`).join('')}</ol>`,
    };
  }

  notes.push(fromAUG
    ? bi(`بدأت القراءة من أول AUG (القاعدة رقم ${r.start + 1}).`, `Reading starts at the first AUG (base ${r.start + 1}).`)
    : bi('بدأت القراءة من القاعدة الأولى.', 'Reading starts at the first base.'));
  const n = r.codons.length - (r.stopped ? 1 : 0);
  notes.push(r.stopped
    ? bi(`عدد الأحماض الأمينية: ${n}، ثم كودون توقف.`, `${n} amino acid${n === 1 ? '' : 's'}, then a stop codon.`)
    : bi(`عدد الأحماض الأمينية: ${n}، ولم يظهر كودون توقف.`, `${n} amino acid${n === 1 ? '' : 's'}; no stop codon reached.`));

  const codonChips = [];
  if (r.lead) codonChips.push(muted(r.lead, bi('قبل كودون البدء', 'before the start codon')));
  for (const { codon, aa } of r.codons) {
    codonChips.push(`<li class="dec-chip dec-codon${aa === '*' ? ' dec-stop' : ''}">${codon}</li>`);
  }
  if (r.rest) {
    codonChips.push(r.stopped
      ? muted(triplets(r.rest).join(' '), bi('بعد كودون التوقف', 'after the stop codon'))
      : muted(r.rest, bi('قواعد متبقية', 'leftover bases')));
  }

  let rows = mrnaTitle + `<ol class="dec-row" dir="ltr">${codonChips.join('')}</ol>`;
  if (r.codons.length) {
    rows += `<h3 class="dec-row-title">${bi('سلسلة الأحماض الأمينية', 'Amino-acid chain')}</h3>`
      + `<ol class="dec-row" dir="ltr">${r.codons.map(aaChip).join('')}</ol>`;
  }
  return { error: false, status: `<p>${notes.join(' ')}</p>`, rows };
}

export function init(root) {
  root.innerHTML = `
    <div class="dec">
      <div class="dec-field">
        <label for="dec-dna" class="dec-label">${bi('تسلسل DNA', 'DNA sequence')}</label>
        <p id="dec-dna-hint" class="dec-sub">${bi(
          `الأحرف A و T و C و G فقط، حتى ${MAX_BASES} قاعدة. المسافات والأرقام تُتجاهل.`,
          `Letters A, T, C and G only, up to ${MAX_BASES} bases. Spaces and numbers are ignored.`,
        )}</p>
        <textarea id="dec-dna" class="dec-input" dir="ltr" rows="3"
          autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"
          placeholder="ATG GCC TTT …" aria-describedby="dec-dna-hint" aria-invalid="false"></textarea>
      </div>
      <div class="dec-controls">
        <fieldset class="dec-strand">
          <legend class="dec-label">${bi('نوع الشريط', 'Strand type')}</legend>
          <label class="dec-option"><input type="radio" name="dec-strand" value="coding" checked>
            <span>${bi('الشريط المُرمِّز', 'Coding strand')} ${ltr("(5'→3')")}</span></label>
          <label class="dec-option"><input type="radio" name="dec-strand" value="template">
            <span>${bi('الشريط القالب', 'Template strand')} ${ltr("(3'→5')")}</span></label>
        </fieldset>
        <div class="dec-actions">
          <label class="dec-option"><input type="checkbox" class="dec-aug" checked>
            <span>${bi('ابدأ من أول AUG', 'Start at first AUG')}</span></label>
          <button type="button" class="dec-example">${bi('مثال', 'Example')}</button>
        </div>
      </div>
      <p class="dec-explain">${EXPLAIN.coding}</p>
      <div class="dec-out">
        <div id="dec-status" class="dec-status" aria-live="polite"></div>
        <div class="dec-rows"></div>
      </div>
    </div>`;

  const input = root.querySelector('#dec-dna');
  const aug = root.querySelector('.dec-aug');
  const explain = root.querySelector('.dec-explain');
  const statusEl = root.querySelector('.dec-status');
  const rowsEl = root.querySelector('.dec-rows');
  const strand = () => root.querySelector('input[name="dec-strand"]:checked').value;

  let timer;
  let last = {};
  function render() {
    clearTimeout(timer);
    const { error, status, rows } = build(input.value, strand(), aug.checked);
    // Only touch what changed, so the live region doesn't repeat itself.
    if (last.status !== status) statusEl.innerHTML = status;
    if (last.rows !== rows) rowsEl.innerHTML = rows;
    last = { status, rows };
    input.setAttribute('aria-invalid', String(error));
    input.setAttribute('aria-describedby', error ? 'dec-dna-hint dec-status' : 'dec-dna-hint');
  }

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  root.addEventListener('change', (e) => {
    if (e.target.name === 'dec-strand') explain.innerHTML = EXPLAIN[strand()];
    if (e.target !== input) render();
  });
  root.querySelector('.dec-example').addEventListener('click', () => {
    input.value = EXAMPLES[strand()];
    render();
  });

  render();
  if (location.search.includes('test')) selfTest();
}

// ---------- Self-test (runs only with ?test in the URL) ----------

export function selfTest() {
  const eq = (a, b, msg) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      throw new Error(`decoder selfTest: ${msg}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`);
    }
  };
  const aas = (r) => r.codons.map((c) => c.aa).join('');

  // Conversion
  eq(toMRNA('ATGC', 'coding'), 'AUGC', 'coding T->U');
  eq(toMRNA('TACG', 'template'), 'AUGC', 'template complement');
  eq(toMRNA(EXAMPLES.template, 'template'), toMRNA(EXAMPLES.coding, 'coding'), 'examples agree');
  eq(aas(translate(toMRNA(EXAMPLES.coding))), 'MAFKG*', 'coding example');

  // AUG start on/off
  let r = translate('CCAUGUUUUAA', true);
  eq([r.start, r.lead, aas(r)], [2, 'CC', 'MF*'], 'start at AUG');
  r = translate('CCAUGUUUUAA', false);
  eq([r.start, r.codons.map((c) => c.codon)], [0, ['CCA', 'UGU', 'UUU']], 'read from 0');
  eq(r.rest, 'AA', 'leftover after reading from 0');
  eq(translate('CCCUUU', true).start, -1, 'no AUG');

  // Stop codon ends translation; bases after it are kept apart
  r = translate('AUGUGAGGGCC');
  eq([aas(r), r.stopped, r.rest], ['M*', true, 'GGGCC'], 'stop codon');
  for (const s of ['UAA', 'UAG', 'UGA']) eq(CODON_TABLE[s], '*', `${s} is stop`);

  // Leftover bases
  r = translate('AUGGCUAC');
  eq([aas(r), r.stopped, r.rest], ['MA', false, 'AC'], 'leftover bases');

  // Sanitising: case, spaces, labels, invalid chars, empty, cap
  eq(sanitise("5'- atg gc\n3'").seq, 'ATGGC', 'labels and case');
  eq(sanitise('>seq1 human\nATG').seq, 'ATG', 'FASTA header');
  eq(sanitise('AUGxXb').bad, ['U', 'X', 'B'], 'invalid chars deduped');
  eq(sanitise('').seq, '', 'empty');
  eq(build('', 'coding', true).error, false, 'empty is not an error');
  eq(build('ATGU', 'coding', true).error, true, 'U is an error');
  eq(sanitise('A'.repeat(1000)).seq.length, MAX_BASES, 'cap');

  // All 64 codons map, covering 20 amino acids + stop
  eq(Object.keys(CODON_TABLE).length, 64, '64 codons');
  for (const [c, aa] of Object.entries(CODON_TABLE)) {
    if (aa !== '*' && !AMINO[aa]) throw new Error(`decoder selfTest: ${c} unmapped`);
  }
  eq(new Set(Object.values(CODON_TABLE)).size, 21, '20 amino acids + stop');
  eq([CODON_TABLE.AUG, CODON_TABLE.UGG, CODON_TABLE.GAU, CODON_TABLE.AGA], ['M', 'W', 'D', 'R'], 'spot checks');

  console.log('decoder selfTest: ok');
}
