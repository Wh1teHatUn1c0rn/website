/* cv page: the print button only appears when it can work */
(() => {
  const btn = document.getElementById('print');
  if (!btn || typeof window.print !== 'function') return;
  btn.hidden = false;
  btn.addEventListener('click', () => window.print());
})();
