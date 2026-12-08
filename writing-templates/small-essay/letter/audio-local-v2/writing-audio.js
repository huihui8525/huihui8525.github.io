/* Scoped writing-template pronunciation: loaded only by the 11 approved letter pages. */
(() => {
  'use strict';
  const script = document.currentScript;
  const manifestUrl = script.dataset.manifest;
  const interactiveAudioCache = new Map();
  let activeAudio = null;
  const normalize = text => text.replace(/\s+/g, ' ').trim();
  const pagePath = location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/, '');
  function stopOtherAudio(audio) {
    if (activeAudio && activeAudio !== audio) activeAudio.pause();
    activeAudio = audio;
  }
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
  function sourceMap(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    const chars = [];
    while ((node = walker.nextNode())) {
      for (let i = 0; i < node.textContent.length; i++) chars.push({ch: node.textContent[i], node, offset: i + 1});
    }
    let normalized = '';
    const positions = [];
    for (let i = 0; i < chars.length; i++) {
      const current = chars[i];
      if (/\s/.test(current.ch)) {
        let j = i;
        while (j + 1 < chars.length && /\s/.test(chars[j + 1].ch)) j++;
        if (normalized && j + 1 < chars.length) {
          normalized += ' ';
          positions.push(chars[j]);
        }
        i = j;
      } else {
        normalized += current.ch;
        positions.push(current);
      }
    }
    return {normalized, positions};
  }
  function prepareControl(row, sentence, element) {
    const src = sentence ? row.audioSrc : row.pronunciation.audioSrc;
    if (!src || !src.includes('/instant/') || !src.endsWith('.m4a')) throw new Error('无效发音引用：' + row.itemId);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'w2-audio-button';
    button.textContent = sentence ? '八哥发音' : '读音';
    button.setAttribute('aria-label', (sentence ? '八哥发音：' : '读音：') + row.spokenText);
    button.setAttribute('aria-pressed', 'false');
    button.title = row.spokenText;
    button.dataset.audioItem = row.itemId;
    button.dataset.audioSrc = src;
    button.dataset.spokenText = row.spokenText;
    let audio, panel;
    if (sentence) {
      panel = document.createElement('div');
      panel.className = 'w2-audio-panel';
      panel.hidden = true;
      panel.id = 'w2-panel-' + row.itemId;
      panel.innerHTML = '<audio controls preload="auto"></audio>';
      audio = panel.querySelector('audio');
      audio.src = src;
      audio.setAttribute('aria-label', '模板句播放器：' + row.spokenText);
      audio.load();
      button.setAttribute('aria-controls', panel.id);
      button.setAttribute('aria-expanded', 'false');
      element.after(panel);
    } else {
      audio = getPreloadedAudio(src);
      audio.hidden = true;
      audio.className = 'w2-vocabulary-audio';
      element.after(audio);
    }
    audio.dataset.audioItem = row.itemId;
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
        button.classList.remove('has-error');
        button.title = row.spokenText;
      } catch (_) {
        reset(); button.title = '音频暂时无法播放，请重试';
      }
    });
    return button;
  }
  fetch(manifestUrl, {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('发音清单加载失败');
      return response.json();
    })
    .then(data => {
      const words = data.vocabulary.coreWords.filter(row => row.pagePath === pagePath);
      const sentences = data.sentenceAnalysis.filter(row => row.pagePath === pagePath);
      const targets = [...words.map(row => ({row, sentence: false})), ...sentences.map(row => ({row, sentence: true}))];
      if (!targets.length) throw new Error('当前页不在发音范围内');
      const groups = new Map();
      for (const target of targets) {
        const {row} = target;
        const element = document.querySelectorAll(row.locator.selector)[row.locator.index];
        if (!element || normalize(element.textContent) !== row.elementText) throw new Error('原文位置不匹配：' + row.itemId);
        if (row.elementText.slice(row.anchorStart, row.anchorEnd) !== row.displayText) throw new Error('表达位置不匹配：' + row.itemId);
        if (!groups.has(element)) groups.set(element, []);
        groups.get(element).push(target);
      }
      // Validate every source before mutation; descending text offsets preserve all original spans and colors.
      for (const [element, list] of groups) {
        const map = sourceMap(element);
        if (map.normalized !== list[0].row.elementText) throw new Error('文本映射不匹配');
        list.sort((a, b) => b.row.anchorEnd - a.row.anchorEnd || Number(b.row.variantId) - Number(a.row.variantId));
        for (const {row, sentence} of list) {
          const position = map.positions[row.anchorEnd - 1];
          const button = prepareControl(row, sentence, element);
          const rest = position.node.splitText(position.offset);
          rest.parentNode.insertBefore(button, rest);
        }
      }
      document.documentElement.dataset.writingAudio = 'ready';
      document.documentElement.dataset.writingAudioCount = String(targets.length);
    })
    .catch(error => {
      document.documentElement.dataset.writingAudio = 'error';
      console.error(error);
    });
})();
