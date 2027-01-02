/* Fit only an active quiz on wide screens, after each rendered question or
   answer. Native layout remains scrollable if the screen is too small. */
(() => {
  'use strict';
  const quiz = document.getElementById('quiz-view');
  if (!quiz) return;
  const wide = matchMedia('(min-width:760px)');
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; fit(); });
  };
  function fit() {
    quiz.style.zoom = '';
    if (quiz.hidden || !wide.matches) return;
    const available = document.documentElement.clientHeight - quiz.getBoundingClientRect().top - 10;
    const natural = quiz.getBoundingClientRect().height;
    if (natural <= 0 || available <= 0 || natural <= available) return;
    // Keep letterforms/tap targets readable; never make overflow inaccessible.
    const floor = .76;
    let scale = Math.max(floor, Math.min(1, available / natural));
    quiz.style.zoom = String(scale);
    for (let i = 0; i < 3 && scale > floor; i++) {
      const height = quiz.getBoundingClientRect().height;
      if (height <= available + 1) break;
      scale = Math.max(floor, scale * available / height);
      quiz.style.zoom = String(scale);
    }
    if (quiz.getBoundingClientRect().height <= available + 2) window.scrollTo(0, 0);
  }
  const observer = new MutationObserver(schedule);
  observer.observe(quiz, {attributes:true,attributeFilter:['hidden']});
  for (const id of ['question','visual','choices','feedback','qtopic','qlabel']) {
    const el = document.getElementById(id);
    if (el) observer.observe(el, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
  }
  window.addEventListener('resize', schedule, {passive:true});
  document.addEventListener('fullscreenchange', schedule);
  if(document.fonts) document.fonts.ready.then(schedule);
  schedule();
})();
