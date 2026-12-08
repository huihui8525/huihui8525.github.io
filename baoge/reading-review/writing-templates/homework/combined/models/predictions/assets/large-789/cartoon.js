(() => {
  'use strict';
  const dialog = document.getElementById('cartoonDialog');
  if (!dialog) return;
  document.querySelectorAll('[data-open-cartoon]').forEach(button => button.addEventListener('click', () => dialog.showModal()));
  dialog.querySelector('[data-close-cartoon]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
})();
