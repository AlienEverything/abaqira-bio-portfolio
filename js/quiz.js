// Quiz engine. Enhances every .quiz[data-quiz] present at load (markup contract: docs/ACHIEVEMENTS.md).
// First click on an option locks its question; the score and the Try-again button live in .quiz-foot.
const ICON = {
  ok: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  no: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
};
// Screen-reader text; both languages, the global lang rule shows one.
const SR = {
  ok: '<span class="visually-hidden"><span lang="ar">(الإجابة الصحيحة)</span><span lang="en">(correct answer)</span></span>',
  no: '<span class="visually-hidden"><span lang="ar">(إجابة خاطئة)</span><span lang="en">(wrong answer)</span></span>',
};

function setup(quiz) {
  const questions = [...quiz.querySelectorAll('.quiz-q')];
  const foot = document.createElement('div');
  foot.className = 'quiz-foot';
  foot.innerHTML =
    '<p class="quiz-score" aria-live="polite"></p>' +
    '<button type="button" class="quiz-reset" hidden><span lang="ar">أعد المحاولة</span><span lang="en">Try again</span></button>';
  quiz.append(foot);
  const score = foot.querySelector('.quiz-score');
  const reset = foot.querySelector('.quiz-reset');

  for (const btn of quiz.querySelectorAll('.quiz-opt')) {
    btn.setAttribute('aria-pressed', 'false');
    btn.insertAdjacentHTML('beforeend', '<span class="quiz-mark"></span>');
  }

  function render() {
    const answered = questions.filter((q) => q.dataset.answered).length;
    const right = questions.filter((q) => q.dataset.answered === 'right').length;
    score.innerHTML =
      `<span lang="ar">النتيجة: ${right} من ${questions.length}</span><span lang="en">Score: <bdi dir="ltr">${right} / ${questions.length}</bdi></span>`;
    reset.hidden = answered < questions.length;
  }

  function mark(btn, kind) {
    btn.classList.add(kind === 'ok' ? 'is-correct' : 'is-wrong');
    btn.querySelector('.quiz-mark').innerHTML = ICON[kind] + SR[kind];
  }

  quiz.addEventListener('click', (e) => {
    const btn = e.target.closest('.quiz-opt');
    if (btn && quiz.contains(btn)) {
      const q = btn.closest('.quiz-q');
      if (q.dataset.answered) return;
      const right = btn.hasAttribute('data-correct');
      q.dataset.answered = right ? 'right' : 'wrong';
      btn.setAttribute('aria-pressed', 'true');
      for (const opt of q.querySelectorAll('.quiz-opt')) opt.setAttribute('aria-disabled', 'true');
      mark(btn, right ? 'ok' : 'no');
      if (!right) {
        const good = q.querySelector('.quiz-opt[data-correct]');
        if (good) mark(good, 'ok');
      }
      const why = q.querySelector('.quiz-why');
      if (why) why.hidden = false;
      render();
      return;
    }
    if (e.target.closest('.quiz-reset') === reset) {
      for (const q of questions) {
        delete q.dataset.answered;
        const why = q.querySelector('.quiz-why');
        if (why) why.hidden = true;
      }
      for (const opt of quiz.querySelectorAll('.quiz-opt')) {
        opt.classList.remove('is-correct', 'is-wrong');
        opt.setAttribute('aria-pressed', 'false');
        opt.removeAttribute('aria-disabled');
        opt.querySelector('.quiz-mark').textContent = '';
      }
      render();
      quiz.querySelector('.quiz-opt')?.focus();
    }
  });

  render();
}

document.querySelectorAll('.quiz[data-quiz]').forEach(setup);
