(() => {
  'use strict';

  document.querySelectorAll('.homework-explanation-notes[data-homework-note]').forEach(notes => {
    const status = notes.querySelector('.homework-note-status');
    const buttons = [...notes.querySelectorAll('[data-homework-note-time]')];
    const notePanels = [...notes.querySelectorAll('[data-homework-note-panel]')];
    if (!buttons.length || !notePanels.length) return;

    buttons.forEach(button => button.addEventListener('click', () => {
      const notePanel = notes.querySelector(`#${button.dataset.homeworkNoteTarget}`);
      if (!notePanel) return;

      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      buttons.forEach(item => {
        item.classList.remove('is-active');
        item.setAttribute('aria-expanded', 'false');
      });
      notePanels.forEach(item => { item.hidden = true; });

      if (wasOpen) {
        if (status) status.textContent = `已收起 ${button.textContent.trim()} 笔记。`;
        return;
      }

      notePanel.hidden = false;
      button.classList.add('is-active');
      button.setAttribute('aria-expanded', 'true');
      if (status) status.textContent = `已展开 ${button.textContent.trim()} 笔记；上方讲解音频保持不变。`;
    }));
  });
})();
