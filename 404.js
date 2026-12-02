// Show the address the visitor asked for in the 404 terminal.
// The path is written with textContent, so nothing in it is ever run as markup.
(() => {
  let path = window.location.pathname;
  try { path = decodeURIComponent(path); } catch (e) { /* keep it encoded */ }
  if (path.length > 64) path = path.slice(0, 61) + '...';
  document.querySelectorAll('.lost-path').forEach((node) => { node.textContent = path; });
})();
