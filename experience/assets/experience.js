(() => {
  'use strict';
  const overlay = document.getElementById('member-dialog');
  const closeButton = document.getElementById('member-close');
  let previousFocus = null;
  function closeDialog() {
    overlay.hidden = true;
    document.body.classList.remove('member-dialog-open');
    if (previousFocus) previousFocus.focus();
  }
  function showDialog(trigger) {
    previousFocus = trigger || document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('member-dialog-open');
    closeButton.focus();
  }
  document.addEventListener('click', event => {
    const locked = event.target.closest('[data-member-only]');
    if (!locked) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showDialog(locked);
  }, true);
  closeButton.addEventListener('click', closeDialog);
  overlay.addEventListener('click', event => { if (event.target === overlay) closeDialog(); });
  document.addEventListener('keydown', event => {
    if (overlay.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeDialog(); }
    if (event.key === 'Tab') { event.preventDefault(); closeButton.focus(); }
  });

  const copyButton = document.getElementById('copy-consultation-wechat');
  if (copyButton) {
    const wechat = document.getElementById('consultation-wechat');
    const feedback = document.getElementById('consultation-copy-status');
    const selectWechat = () => {
      wechat.focus();
      wechat.select();
      wechat.setSelectionRange(0, wechat.value.length);
    };
    const legacyCopy = () => {
      try { selectWechat(); return document.execCommand('copy') === true; }
      catch (error) { return false; }
    };
    copyButton.addEventListener('click', async () => {
      copyButton.disabled = true;
      feedback.textContent = '正在复制…';
      // Keep the selection-based copy inside the tap gesture for embedded browsers.
      let copied = legacyCopy();
      try {
        if (!copied && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          try { await navigator.clipboard.writeText(wechat.value); copied = true; }
          catch (error) { copied = false; }
        }
      } finally {
        copyButton.disabled = false;
        if (copied) {
          copyButton.textContent = '已复制';
          feedback.textContent = '已复制微信号：' + wechat.value;
          copyButton.focus();
        } else {
          copyButton.textContent = '复制微信号';
          feedback.textContent = '请长按上方微信号，选择“复制”。';
          selectWechat();
        }
      }
    });
  }

  const player = document.getElementById('preview-audio');
  if (player) {
    const speed = document.getElementById('preview-speed');
    const label = document.getElementById('audio-mode');
    const status = document.getElementById('audio-status');
    const buttons = Array.from(document.querySelectorAll('[data-audio]'));
    let active = null, playbackRequest = 0;
    function mark() {
      buttons.forEach(button => {
        const selected = button === active;
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('is-playing', selected && !player.paused);
      });
    }
    function stop() {
      playbackRequest++;
      player.pause();
      player.currentTime = 0;
      player.loop = false;
      active = null;
      label.textContent = '选择一句开始试听';
      status.textContent = '已停止，可重新选择单句循环或讲解循环。';
      mark();
    }
    buttons.forEach(button => button.addEventListener('click', async () => {
      if (active === button && !player.paused) { stop(); return; }
      const request = ++playbackRequest;
      player.pause();
      active = button;
      player.src = button.getAttribute('data-audio');
      player.loop = true;
      player.playbackRate = Number(speed.value);
      label.textContent = button.getAttribute('data-audio-label');
      status.textContent = '正在准备试听…';
      mark();
      try {
        await player.play();
        if (request !== playbackRequest) return;
        status.textContent = '正在循环播放。再次点击当前按钮可停止。';
        mark();
      } catch (error) {
        if (request !== playbackRequest) return;
        status.textContent = '暂时未能播放，请再点一次重试。';
        mark();
      }
    }));
    document.getElementById('preview-stop').addEventListener('click', stop);
    speed.addEventListener('change', () => { player.playbackRate = Number(speed.value); });
    player.addEventListener('loadedmetadata', () => { player.playbackRate = Number(speed.value); });
    player.addEventListener('play', mark);
    player.addEventListener('pause', mark);
    player.addEventListener('error', () => { status.textContent = '音频暂时无法载入，请重新选择试听。'; });
    window.addEventListener('pagehide', () => { player.pause(); });
  }

  document.querySelectorAll('[data-zoom-image]').forEach(button => {
    button.addEventListener('click', () => {
      const layer = document.createElement('div');
      layer.className = 'experience-image-overlay';
      layer.setAttribute('role', 'dialog');
      layer.setAttribute('aria-label', '题图');
      layer.setAttribute('aria-modal', 'true');
      const close = document.createElement('button');
      close.type = 'button'; close.textContent = '关闭题图';
      const image = document.createElement('img');
      image.src = button.getAttribute('data-zoom-image');
      image.alt = button.querySelector('img').alt;
      layer.append(close, image); document.body.append(layer); close.focus();
      const dismiss = () => { layer.remove(); button.focus(); document.removeEventListener('keydown', key); };
      const key = event => {
        if (event.key === 'Escape') dismiss();
        if (event.key === 'Tab') { event.preventDefault(); close.focus(); }
      };
      close.addEventListener('click', dismiss);
      layer.addEventListener('click', event => { if (event.target === layer) dismiss(); });
      document.addEventListener('keydown', key);
    });
  });
})();
