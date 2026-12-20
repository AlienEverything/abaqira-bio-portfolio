// Section s5: checks the insulin decoding shown in the part against our decoder,
// and fills the decoder with the same sequence on "Try it in the decoder".
import { toMRNA, translate } from '../tools/decoder.js';

// First 162 bases of the human INS coding sequence (NCBI Gene 3630).
const INSULIN_START =
  'ATGGCCCTGTGGATGCGCCTCCTGCCCCTGCTGGCGCTGCTGGCCCTCTGGGGACCTGACCCAGCCGCAGCC'
  + 'TTTGTGAACCAACACCTGTGCGGCTCACACCTGGTGGAAGCTCTCTACCTAGTGTGCGGGGAACGAGGC'
  + 'TTCTTCTACACACCCAAGACC';
// Preproinsulin (UniProt P01308): signal peptide 1-24, then the 30-residue B chain.
const SIGNAL = 'MALWMRLLPLLALLALWGPDPAAA';
const B_CHAIN = 'FVNQHLCGSHLVEALYLVCGERGFFYTPKT';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function init(section) {
  const r = translate(toMRNA(INSULIN_START, 'coding'), true);
  const got = r.codons.map((c) => c.aa).join('');
  const ok = r.start === 0 && !r.stopped && r.rest === '' && got === SIGNAL + B_CHAIN;
  if (!ok) {
    console.error('[s5] insulin decoding mismatch', { got, want: SIGNAL + B_CHAIN, r });
    const check = section.querySelector('[data-s5-check]');
    if (check) {
      check.classList.add('s5-check--fail');
      check.innerHTML = '<span lang="ar">⚠ تعذّر التحقق: ناتج المُفكِّك لا يطابق التسلسل المتوقع.</span>'
        + '<span lang="en">⚠ Check failed: the decoder output does not match the expected sequence.</span>';
    }
  }

  const tryBtn = section.querySelector('[data-s5-try]');
  const tool = section.querySelector('#tool-decoder');
  tryBtn?.addEventListener('click', () => {
    const input = tool?.querySelector('textarea');
    const coding = tool?.querySelector('input[name="dec-strand"][value="coding"]');
    const aug = tool?.querySelector('.dec-aug');
    if (!input || !coding || !aug) return; // decoder failed to load; nothing to fill

    input.value = INSULIN_START;
    aug.checked = true;
    coding.checked = true;
    // The decoder renders on 'change' (and updates its strand note when the strand changes).
    coding.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('input', { bubbles: true }));

    tool.scrollIntoView({ behavior: reduceMotion.matches ? 'instant' : 'smooth', block: 'start' });
    // Focus the result so screen readers land on the protein; no keyboard pop-up on phones.
    const out = tool.querySelector('.dec-out') ?? input;
    if (out !== input) out.tabIndex = -1;
    out.focus({ preventScroll: true });
  });
}
