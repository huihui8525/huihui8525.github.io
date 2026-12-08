(() => {
  'use strict';
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));
  function selectVersion(version, updateHash = true) {
    const selected = version === '2' ? '2' : '1';
    tabs.forEach(tab => {
      const active = tab.dataset.version === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== `version-${selected}`; });
    if (updateHash) history.replaceState(null, '', `${location.pathname}${location.search}#version=${selected}`);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectVersion(tab.dataset.version));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus();
      selectVersion(tabs[next].dataset.version);
    });
  });
  const sync = () => selectVersion(new URLSearchParams(location.hash.slice(1)).get('version'), false);
  window.addEventListener('hashchange', sync);
  sync();
  if (new URLSearchParams(location.search).get('from') === 'grading') {
    const back = document.getElementById('modelBack');
    back.href = `/baoge/reading-review/essay-grading/early-eight/#practice=${encodeURIComponent(document.body.dataset.practiceId)}`;
    back.textContent = '返回本题批改练习';
  }
  const dialog = document.getElementById('chartDialog');
  document.getElementById('openChart').addEventListener('click', () => dialog.showModal());
  document.getElementById('closeChart').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
})();
