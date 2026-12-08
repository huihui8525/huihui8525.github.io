(function () {
  'use strict';
  var opener = document.getElementById('tablet-link-open');
  var overlay = document.getElementById('tablet-link-overlay');
  var dialog = document.getElementById('tablet-link-dialog');
  var closer = document.getElementById('tablet-link-close');
  var copyButton = document.getElementById('tablet-link-copy');
  var field = document.getElementById('tablet-link-url');
  var status = document.getElementById('tablet-link-status');
  if (!opener || !overlay || !dialog || !closer || !copyButton || !field || !status) return;

  var previousFocus;
  var previousOverflow;
  var opening = 0;

  function show() {
    if (!overlay.hidden) return;
    opening += 1;
    previousFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    status.textContent = '也可以长按上方链接，选择复制。';
    status.removeAttribute('data-state');
    copyButton.textContent = '复制链接';
    copyButton.disabled = false;
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
    closer.focus();
  }

  function hide() {
    if (overlay.hidden) return;
    opening += 1;
    overlay.hidden = true;
    document.body.style.overflow = previousOverflow;
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }

  function selectLink() {
    field.focus();
    field.select();
    field.setSelectionRange(0, field.value.length);
  }

  function legacyCopy() {
    selectLink();
    try { return document.execCommand('copy') === true; }
    catch (error) { return false; }
  }

  function result(success, requestOpening) {
    if (requestOpening !== opening || overlay.hidden) return;
    copyButton.disabled = false;
    if (success) {
      copyButton.textContent = '已复制链接';
      status.textContent = '链接已复制，请到平板浏览器的地址栏中粘贴打开。';
      status.setAttribute('data-state', 'success');
      copyButton.focus();
    } else {
      copyButton.textContent = '重试复制';
      status.textContent = '自动复制未成功。请长按上方链接，选择“全选”后复制。';
      status.setAttribute('data-state', 'manual');
      selectLink();
    }
  }

  opener.addEventListener('click', show);
  closer.addEventListener('click', hide);
  overlay.addEventListener('click', function (event) {
    if (event.target === overlay) hide();
  });
  copyButton.addEventListener('click', function () {
    var requestOpening = opening;
    if (copyButton.disabled) return;
    copyButton.disabled = true;
    copyButton.textContent = '正在复制…';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(field.value).then(function () {
          result(true, requestOpening);
        }, function () {
          if (requestOpening === opening && !overlay.hidden) result(legacyCopy(), requestOpening);
        });
        return;
      }
    } catch (error) { /* Continue with the selection-based browser fallback. */ }
    result(legacyCopy(), requestOpening);
  });

  document.addEventListener('keydown', function (event) {
    if (overlay.hidden) return;
    if (event.key === 'Escape' || event.keyCode === 27) {
      event.preventDefault();
      hide();
      return;
    }
    if (event.key !== 'Tab' && event.keyCode !== 9) return;
    var last = copyButton.disabled ? field : copyButton;
    var active = document.activeElement;
    if (event.shiftKey && (active === closer || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      closer.focus();
    }
  });
}());
