(() => {
  'use strict';
  const script = document.currentScript;
  const base = new URL(document.querySelector('main').dataset.homeworkAudioBase, location.origin);
  const normalize = value => value.replace(/\s+/g, ' ').trim();
  const safeAsset = value => typeof value === 'string' && value.startsWith(base.pathname) && !value.includes('..');
  async function setup() {
    const article = document.querySelector('.homework-model-answer');
    const header = document.querySelector('.homework-model-header');
    if (!article || !header) return;
    const response = await fetch(new URL('pronunciation.json' + new URL(script.src).search, base));
    if (!response.ok) throw new Error('朗读清单暂时无法加载');
    const data = await response.json();
    const essay = data.essays.find(item => item.pagePath === document.querySelector('main').dataset.homeworkSourceRoute && item.essayId === article.dataset.model);
    if (!essay) throw new Error('当前范文缺少对应音频');
    const units = essay.itemIds.map(id => data.sentenceAnalysis.find(item => item.itemId === id));
    if (units.some(item => !item || !safeAsset(item.audioSrc) || !item.audioSrc.includes('/instant/') || !item.audioSrc.endsWith('.m4a'))) throw new Error('朗读片段映射不完整');
    if (normalize(units.map(item => item.displayText).join(' ')) !== normalize(article.textContent)) throw new Error('范文版本与朗读内容不一致');
    if (!safeAsset(essay.articleAudio.audioSrc) || !essay.articleAudio.audioSrc.endsWith('.mp3')) throw new Error('整篇音频路径不正确');
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'homework-leadread-button';
    button.textContent = '八哥的领读'; button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'homework-leadread-panel');
    button.dataset.homeworkLeadread = essay.essayId;
    const panel = document.createElement('div');
    panel.className = 'homework-leadread-panel'; panel.id = 'homework-leadread-panel'; panel.hidden = true;
    const player = document.createElement('audio');
    player.controls = true; player.preload = 'metadata';
    player.src = essay.articleAudio.audioSrc;
    player.setAttribute('aria-label', '八哥的领读：' + essay.title);
    const status = document.createElement('p'); status.className = 'homework-leadread-status';
    status.setAttribute('role', 'status'); status.hidden = true;
    panel.append(player, status);
    header.querySelector('h2').after(button); header.after(panel);
    button.addEventListener('click', () => {
      const opening = panel.hidden;
      panel.hidden = !opening; button.setAttribute('aria-expanded', String(opening));
      if (opening) {
        document.querySelectorAll('audio').forEach(other => { if (other !== player) other.pause(); });
        if (player.ended) player.currentTime = 0;
        player.play().then(() => { status.hidden = true; }).catch(() => {
          status.textContent = '请点击播放器播放'; status.hidden = false;
        });
      } else player.pause();
    });
    player.addEventListener('error', () => { status.textContent = '音频暂时无法播放，请刷新重试'; status.hidden = false; });
    window.addEventListener('pagehide', () => player.pause());
    article.dataset.leadreadState = 'ready';
    article.dataset.leadreadUnits = String(units.length);
  }
  setup().catch(error => {
    const article = document.querySelector('.homework-model-answer');
    if (article) article.dataset.leadreadState = 'error';
    console.error('Homework leadread:', error.message);
  });
})();
