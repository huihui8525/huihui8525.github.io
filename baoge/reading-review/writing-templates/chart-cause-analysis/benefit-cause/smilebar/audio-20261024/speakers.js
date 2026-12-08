(() => {
  'use strict';
  const script = document.currentScript;
  const main = document.querySelector('main');
  const pagePath = location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/, '');
  const cache = new Map();
  let active = null, activeButton = null;
  const icon = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  function getAudio(src) {
    if (!cache.has(src)) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.src = src;
      audio.load();
      cache.set(src, audio);
    }
    return cache.get(src);
  }
  function stop() {
    if (active) { active.pause(); active.currentTime = 0; }
    if (activeButton) {
      activeButton.dataset.audioState = 'idle';
      activeButton.setAttribute('aria-pressed', 'false');
    }
    active = null; activeButton = null;
  }
  function makeButton(item, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'smile-audio-button';
    button.innerHTML = icon;
    if (label) {
      const text = document.createElement('span');text.textContent = label;button.append(text);
    }
    button.dataset.audioId = item.itemId;
    button.dataset.audioSrc = item.audioSrc;
    button.dataset.audioState = 'idle';
    button.setAttribute('aria-label', '播放 ' + item.spokenText);
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', async event => {
      event.preventDefault(); event.stopPropagation();
      stop();
      const audio = getAudio(button.dataset.audioSrc);
      active = audio; activeButton = button;
      audio.currentTime = 0;
      button.dataset.audioState = 'loading';
      const status = button.parentElement.querySelector('.smile-audio-status');
      if (status) status.textContent = '';
      audio.onended = () => { if (active === audio) stop(); };
      try {
        await audio.play();
        if (active === audio && activeButton === button) {
          button.dataset.audioState = 'playing';
          button.setAttribute('aria-pressed', 'true');
        }
      } catch (error) {
        if (active !== audio) return;
        button.dataset.audioState = 'error';
        if (status) status.textContent = '播放失败，请重试';
      }
    });
    return button;
  }
  const statusLabel = () => {
    const e=document.createElement('span');e.className='smile-audio-status';e.setAttribute('role','status');return e;
  };
  async function init() {
    if (main.dataset.chartWarm !== 'ready') {
      await new Promise((resolve,reject) => {
        const timer=setTimeout(()=>{observer.disconnect();reject(Error('单词释义未加载完成'));},10000);
        const observer=new MutationObserver(()=>{
          if (main.dataset.chartWarm === 'ready') {clearTimeout(timer);observer.disconnect();resolve();}
          else if (main.dataset.chartWarm === 'error') {clearTimeout(timer);observer.disconnect();reject(Error('单词释义加载失败'));}
        });
        observer.observe(main,{attributes:true,attributeFilter:['data-chart-warm']});
      });
    }
    const response=await fetch(new URL('./pronunciation.json',script.src));
    if (!response.ok) throw Error('发音清单加载失败');
    const data=await response.json();
    if (!data.routes.includes(pagePath)) throw Error('发音页面不匹配');
    const blocks=ChartWarm.blocks(main), wordAudio=new Map(), placed=[];
    for (const item of data.vocabulary.phraseItems) {
      const locations=item.locations.filter(l=>l.pagePath===pagePath);
      if (!locations.length) continue;
      if (!item.audioSrc.includes('/instant/')) throw Error('发音文件类型不正确');
      getAudio(item.audioSrc);
      for (const loc of locations) {
        const block=blocks[loc.blockIndex];
        if (!block) throw Error('发音位置不存在');
        if (loc.mode === 'word') {
          const word=main.querySelector('[data-word-id="'+loc.wordId+'"]');
          if (!word || word.textContent !== loc.displayText) throw Error('单词发音与原文不一致');
          wordAudio.set(loc.wordId,item);
          word.dataset.smileAudioId=item.itemId;
        } else {
          if (block.text !== loc.displayText) throw Error('表达发音与原文不一致');
          let row=block.el.nextElementSibling;
          if (!row?.classList.contains('smile-audio-row')) {
            row=document.createElement('div');row.className='smile-audio-row';
            block.el.after(row);row.append(statusLabel());
          }
          row.insertBefore(makeButton(item,loc.label),row.lastChild);
          placed.push({itemId:item.itemId,blockIndex:loc.blockIndex});
        }
      }
    }
    const popup=document.querySelector('.warm-tip');
    let popupItem=null;
    const slot=document.createElement('div');slot.className='smile-word-audio';
    popup.querySelector('.warm-tip-header').after(slot);
    function updatePopup() {
      const word=main.querySelector('.warm-word[aria-expanded="true"]');
      const item=word && wordAudio.get(word.dataset.wordId);
      if (popup.hidden || !item) {if(popupItem)stop();popupItem=null;slot.replaceChildren();return;}
      if (popupItem === item.itemId) return;
      stop();popupItem=item.itemId;
      slot.replaceChildren(makeButton(item,'发音'),statusLabel());
    }
    const observer=new MutationObserver(updatePopup);
    observer.observe(popup,{attributes:true,attributeFilter:['hidden']});
    observer.observe(popup.querySelector('.warm-tip-title'),{childList:true,characterData:true,subtree:true});
    main.addEventListener('click',event=>{if(event.target.closest('[role="tab"]'))stop();},true);
    main.addEventListener('keydown',event=>{if(event.target.closest('[role="tab"]') && ['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home','End'].includes(event.key))stop();},true);
    window.addEventListener('pagehide',stop);
    main.dataset.smileAudio='ready';
    main.dataset.smileAudioExpressions=String(placed.length);
    main.dataset.smileAudioWords=String(wordAudio.size);
  }
  init().catch(error=>{
    main.dataset.smileAudio='error';
    console.error('Smilebar audio:',error.message);
    const status=document.createElement('p');status.className='smile-audio-status';status.textContent='发音暂时未加载，请刷新重试。';
    main.querySelector('.hero').after(status);
  });
})();
