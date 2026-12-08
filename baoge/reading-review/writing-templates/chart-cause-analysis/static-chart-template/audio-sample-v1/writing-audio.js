/* Only installed on the two approved static-chart sample pages. */
(() => {
  'use strict';
  const script = document.currentScript;
  const manifestUrl = script.dataset.manifest;
  const interactiveAudioCache = new Map();
  let activeAudio = null;
  const normalize = text => text.replace(/\s+/g, ' ').trim();
  const pagePath = location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/, '');
  const stopOtherAudio = audio => {
    if (activeAudio && activeAudio !== audio) activeAudio.pause();
    activeAudio = audio;
  };
  function getPreloadedAudio(src) {
    if (!interactiveAudioCache.has(src)) {
      const audio = new Audio();
      audio.preload = "auto";
      audio.src = src;
      audio.load();
      interactiveAudioCache.set(src, audio);
    }
    return interactiveAudioCache.get(src);
  }
  function addTarget(row, sentence) {
    const element = document.querySelectorAll(row.locator.selector)[row.locator.index];
    if (!element || normalize(element.textContent) !== row.elementText) {
      throw new Error('页面内容与发音不对应：' + row.itemId);
    }
    const src = sentence ? row.audioSrc : row.pronunciation.audioSrc;
    if (!src || !src.includes('/instant/') || !src.endsWith('.m4a')) {
      throw new Error('发音文件不可用：' + row.itemId);
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'writing-audio-button';
    button.textContent = sentence ? '八哥发音' : '读音';
    button.setAttribute('aria-label', (sentence ? '八哥发音：' : '读音：') + row.displayText);
    button.dataset.audioItem = row.itemId;
    let audio;
    let panel;
    if (sentence) {
      element.append(' ', button);
      panel = document.createElement('div');
      panel.className = 'writing-audio-panel';
      panel.id = 'audio-panel-' + row.itemId;
      panel.hidden = true;
      panel.innerHTML = '<audio controls preload="auto"></audio>';
      audio = panel.querySelector('audio');
      audio.src = src;
      audio.setAttribute('aria-label', '模板句播放器：' + row.displayText);
      audio.dataset.audioItem = row.itemId;
      audio.load();
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      element.after(panel);
    } else {
      const first = element.firstChild;
      if (!first || first.nodeType !== Node.TEXT_NODE || !first.textContent.startsWith(row.displayText)) {
        throw new Error('词条位置不匹配：' + row.itemId);
      }
      const rest = first.splitText(row.displayText.length);
      element.insertBefore(button, rest);
      audio = getPreloadedAudio(src);
      audio.hidden = true;
      audio.dataset.audioItem = row.itemId;
      element.after(audio);
    }
    button.dataset.audioSrc = src;
    button.dataset.spokenText = row.spokenText;
    button.setAttribute('aria-pressed', 'false');
    const reset = () => {
      button.classList.remove('is-playing');
      button.setAttribute('aria-pressed', 'false');
    };
    audio.addEventListener('play', () => {
      stopOtherAudio(audio);
      button.classList.add('is-playing');
      button.setAttribute('aria-pressed', 'true');
    });
    audio.addEventListener('pause', reset);
    audio.addEventListener('ended', reset);
    audio.addEventListener('error', () => {
      reset(); button.classList.add('has-error');
      button.title = '音频暂时无法播放，请刷新后重试';
    });
    button.addEventListener('click', async () => {
      if (panel) {
        panel.hidden = false;
        button.setAttribute('aria-expanded', 'true');
      }
      stopOtherAudio(audio);
      audio.currentTime = 0;
      try {
        await audio.play();
        button.classList.remove('has-error'); button.removeAttribute('title');
      } catch (error) {
        reset(); button.title = '音频暂时无法播放，请重试';
      }
    });
  }
  fetch(manifestUrl, {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('发音清单加载失败');
      return response.json();
    })
    .then(data => {
      const words = data.vocabulary.coreWords.filter(row => row.pagePath === pagePath);
      const sentences = data.sentenceAnalysis.filter(row => row.pagePath === pagePath);
      if (!words.length && !sentences.length) throw new Error('当前页没有对应的发音清单');
      // Validate every location before adding any controls.
      for (const row of [...words, ...sentences]) {
        const node = document.querySelectorAll(row.locator.selector)[row.locator.index];
        if (!node || normalize(node.textContent) !== row.elementText) throw new Error('发音位置校验失败：' + row.itemId);
      }
      words.forEach(row => addTarget(row, false));
      sentences.forEach(row => addTarget(row, true));
      document.documentElement.dataset.writingAudio = 'ready';
    })
    .catch(error => {
      document.documentElement.dataset.writingAudio = 'error';
      console.error(error);
    });
})();
