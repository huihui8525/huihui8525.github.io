(() => {
  const dialog = document.querySelector('#chart-viewer');
  if (!dialog) return;
  let opener;
  document.querySelectorAll('[data-chart]').forEach(button => {
    button.addEventListener('click', () => {
      opener = button;
      document.querySelector('#viewer-image').src = button.dataset.chart;
      document.querySelector('#viewer-image').alt = button.dataset.title;
      document.querySelector('#viewer-title').textContent = button.dataset.title;
      dialog.showModal();
      document.querySelector('.viewer-scroll').scrollLeft = 0;
    });
  });
  document.querySelector('#close-viewer').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { if (opener) opener.focus({preventScroll:true}); });
})();
