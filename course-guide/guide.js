'use strict';
(() => {
  const tabs = [...document.querySelectorAll('[data-exam]')];
  function selectExam(exam, updateUrl = true) {
    if (!['english1', 'english2'].includes(exam)) exam = 'english2';
    tabs.forEach(tab => {
      const selected = tab.dataset.exam === exam;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('exam', exam);
      history.replaceState(null, '', url);
    }
  }
  selectExam(new URLSearchParams(location.search).get('exam'), false);
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectExam(tab.dataset.exam));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[tabs.length-1] : tabs[(i+1)%tabs.length];
      selectExam(next.dataset.exam); next.focus();
    });
  });
  const dialog = document.querySelector('.image-dialog');
  let previousFocus;
  document.querySelectorAll('.figure-button').forEach(button => {
    button.addEventListener('click', () => {
      previousFocus = button;
      const figure = button.closest('figure');
      const content = dialog.querySelector('.dialog-content');
      content.replaceChildren();
      const caption = document.createElement('p');
      caption.textContent = figure.querySelector('figcaption').textContent;
      content.append(caption);
      const hint = document.createElement('p');
      hint.className = 'zoom-instruction';
      hint.textContent = '图片已放大，可左右滑动查看。';
      content.append(hint);
      button.querySelectorAll('svg').forEach(svg => content.append(svg.cloneNode(true)));
      if (figure.querySelector('.figure-note')) content.append(figure.querySelector('.figure-note').cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
      document.body.classList.add('dialog-open');
      dialog.querySelector('.close-dialog').focus();
    });
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    if (previousFocus) previousFocus.focus({preventScroll:true});
  });
})();
