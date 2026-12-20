// Section s1: organelle flashcards. Each card is a native button (Enter / Space work for free);
// aria-pressed = showing the back. The hidden face is aria-hidden so the button's name is what you see.
export function init(sectionEl) {
  sectionEl.querySelector('.fc-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('.fc');
    if (!card) return;
    const back = card.getAttribute('aria-pressed') !== 'true';
    card.setAttribute('aria-pressed', String(back));
    card.querySelector('.fc-front').setAttribute('aria-hidden', String(back));
    card.querySelector('.fc-back').setAttribute('aria-hidden', String(!back));
  });
}
