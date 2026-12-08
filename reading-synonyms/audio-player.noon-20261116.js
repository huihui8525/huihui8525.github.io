(() => {
  'use strict';
  const root='/baoge/reading-review/reading-synonyms/';
  const cache=new Map(),sources=new Map();
  const normalize=text=>String(text||'').replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim().toLowerCase();
  const escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let current=null,sequence=0;
  const container=document.createElement('div');container.id='pronunciation-cache';container.hidden=true;document.body.append(container);
  function status(text){const notice=document.querySelector('#notice');notice.textContent=text;notice.hidden=false;clearTimeout(status.timer);status.timer=setTimeout(()=>notice.hidden=true,5000);}
  function update(key,playing){document.querySelectorAll('[data-audio-key]').forEach(b=>{if(b.dataset.audioKey===key){b.classList.toggle('is-playing',playing);b.setAttribute('aria-pressed',String(playing));}});}
  function getPreloadedAudio(key){
    const source=sources.get(key);if(!source)return null;
    if(!cache.has(key)){
      const audio=new Audio();audio.preload='auto';audio.src=root+source.audioSrc;audio.dataset.expression=source.text;
      audio.addEventListener('ended',()=>{update(key,false);if(current===audio)current=null;});
      audio.addEventListener('error',()=>{update(key,false);if(current===audio){current=null;status('发音暂时无法播放，请再点一次重试。');}});
      container.append(audio);audio.load();cache.set(key,audio);
    }
    return cache.get(key);
  }
  function stop(){sequence++;if(current){current.pause();current.currentTime=0;current=null;}document.querySelectorAll('[data-audio-key].is-playing').forEach(b=>{b.classList.remove('is-playing');b.setAttribute('aria-pressed','false');});}
  async function play(key){
    stop();const ticket=sequence,audio=getPreloadedAudio(key);if(!audio){status('这条发音暂时不可用。');return;}
    if(audio.error)audio.load();audio.currentTime=0;current=audio;
    try{await audio.play();if(ticket!==sequence){if(current!==audio)audio.pause();return;}update(key,true);}catch(error){if(ticket!==sequence)return;current=null;update(key,false);status('发音暂时无法播放，请再点一次重试。');}
  }
  function warm(){new Set([...document.querySelectorAll('[data-audio-key]')].map(b=>b.dataset.audioKey)).forEach(getPreloadedAudio);}
  function button(text){const key=normalize(text);if(!sources.has(key))return '';return `<button type="button" class="pronounce" data-audio-key="${escape(key)}" aria-label="听 ${escape(text)} 发音" aria-pressed="false" title="听 ${escape(text)} 发音"><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></svg></button>`;}
  const ready=fetch(root+'audio-index.noon-20261116.json?v=20261116.noon.1',{cache:'no-store',credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{data.vocabulary.forEach(row=>sources.set(row.key,row));return true;}).catch(()=>{status('发音载入失败，刷新页面可重试。');return false;});
  document.addEventListener('click',event=>{const b=event.target.closest('[data-audio-key]');if(!b)return;event.preventDefault();event.stopPropagation();if(!b.disabled)play(b.dataset.audioKey);},true);
  new MutationObserver(warm).observe(document.querySelector('#app'),{childList:true,subtree:true});
  window.addEventListener('hashchange',stop);window.addEventListener('pagehide',stop);
  window.SynonymAudio={ready,button,stop,warm};
})();
