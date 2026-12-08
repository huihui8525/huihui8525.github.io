(() => {
  'use strict';

  const script = document.currentScript;
  const main = document.querySelector('main[data-homework-audio-base]');
  if (!script || !main) return;

  const base = new URL(main.dataset.homeworkAudioBase, location.origin);
  const normalize = value => value.replace(/\s+/g, ' ').trim();
  const safeAsset = value => (
    typeof value === 'string' &&
    value.startsWith(base.pathname) &&
    !value.includes('..')
  );
  const currentPath = location.pathname.endsWith('/') ? location.pathname : `${location.pathname}/`;
  const players = new Set();

  function visibleArticleText(article) {
    const blocks = [];
    Array.from(article.children).forEach(child => {
      if (child.classList.contains('homework-model-body') || child.classList.contains('homework-signoff')) {
        Array.from(child.children).forEach(line => blocks.push(line.textContent));
      } else {
        blocks.push(child.textContent);
      }
    });
    return blocks.join(' ');
  }

  function pauseOtherAudio(active) {
    document.querySelectorAll('audio').forEach(audio => {
      if (audio !== active) audio.pause();
    });
  }

  function installPlayer(article, essay, sentenceAnalysis) {
    const card = article.closest('.homework-model-card');
    const header = (
      (card && card.querySelector('.homework-model-header')) ||
      article.parentElement.querySelector('.homework-model-header')
    );
    if (!header) throw new Error(`范文 ${essay.essayId} 缺少标题栏`);

    const units = essay.itemIds.map(id => sentenceAnalysis.get(id));
    if (units.some(item => (
      !item ||
      item.finalDecision !== 'accepted' ||
      !safeAsset(item.audioSrc) ||
      !item.audioSrc.includes('/instant/sentence/') ||
      !item.audioSrc.endsWith('.m4a')
    ))) throw new Error(`范文 ${essay.essayId} 的句子音频映射不完整`);

    if (normalize(units.map(item => item.displayText).join(' ')) !== normalize(visibleArticleText(article))) {
      throw new Error(`范文 ${essay.essayId} 与朗读文本不一致`);
    }
    if (
      essay.articleAudio.finalDecision !== 'accepted' ||
      !safeAsset(essay.articleAudio.audioSrc) ||
      !essay.articleAudio.audioSrc.includes('/full/') ||
      !essay.articleAudio.audioSrc.endsWith('.mp3')
    ) throw new Error(`范文 ${essay.essayId} 的整篇音频路径不正确`);

    const panelId = `homework-leadread-${essay.essayId.replace(/[^a-z0-9-]/gi, '-')}`;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'homework-leadread-button';
    button.textContent = '八哥的领读';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', panelId);
    button.dataset.homeworkLeadread = essay.essayId;

    const panel = document.createElement('div');
    panel.className = 'homework-leadread-panel';
    panel.id = panelId;
    panel.hidden = true;

    const player = document.createElement('audio');
    player.controls = true;
    player.preload = 'metadata';
    player.src = essay.articleAudio.audioSrc;
    player.setAttribute('aria-label', `八哥的领读：${essay.title}`);
    players.add(player);

    const status = document.createElement('p');
    status.className = 'homework-leadread-status';
    status.setAttribute('role', 'status');
    status.hidden = true;
    panel.append(player, status);
    header.querySelector('h2').after(button);
    header.after(panel);

    button.addEventListener('click', () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      button.setAttribute('aria-expanded', String(opening));
      if (!opening) {
        player.pause();
        return;
      }
      pauseOtherAudio(player);
      if (player.ended) player.currentTime = 0;
      player.play().then(() => {
        status.hidden = true;
      }).catch(() => {
        status.textContent = '请点击播放器播放';
        status.hidden = false;
      });
    });
    player.addEventListener('play', () => pauseOtherAudio(player));
    player.addEventListener('error', () => {
      status.textContent = '音频暂时无法播放，请刷新重试';
      status.hidden = false;
    });

    const variant = article.closest('.homework-variant');
    if (variant) {
      new MutationObserver(() => {
        if (variant.hidden) player.pause();
      }).observe(variant, { attributes: true, attributeFilter: ['hidden'] });
    }
    article.dataset.leadreadState = 'ready';
    article.dataset.leadreadEssayId = essay.essayId;
    article.dataset.leadreadUnits = String(units.length);
  }

  async function setup() {
    const response = await fetch(new URL(`pronunciation.json${new URL(script.src).search}`, base));
    if (!response.ok) throw new Error('朗读清单暂时无法加载');
    const data = await response.json();
    const sentenceAnalysis = new Map(data.sentenceAnalysis.map(item => [item.itemId, item]));
    const pageEssays = data.essays.filter(item => item.pagePath === currentPath);
    const articles = Array.from(document.querySelectorAll('.homework-model-answer'));
    if (!pageEssays.length || pageEssays.length !== articles.length) {
      throw new Error('当前页面的范文与音频版本数量不一致');
    }

    articles.forEach(article => {
      const variant = article.closest('.homework-variant');
      const variantId = variant ? variant.id : 'default';
      const essay = pageEssays.find(item => item.variantId === variantId);
      if (!essay) throw new Error(`缺少 ${variantId} 对应音频`);
      installPlayer(article, essay, sentenceAnalysis);
    });
  }

  setup().catch(error => {
    document.querySelectorAll('.homework-model-answer').forEach(article => {
      article.dataset.leadreadState = 'error';
    });
    console.error('Combined homework leadread:', error.message);
  });
  window.addEventListener('pagehide', () => players.forEach(player => player.pause()));
})();
