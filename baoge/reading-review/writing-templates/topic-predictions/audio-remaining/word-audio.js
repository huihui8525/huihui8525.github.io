(() => {
  'use strict';
  const base='/baoge/reading-review/writing-templates/topic-predictions/audio-remaining/';
  const pageKey=document.currentScript.dataset.page;
  const audioCache=new Map();
  let activeAudio=null,activeButton=null,anchor=null;
  const tip=document.createElement('aside');
  tip.className='ai-word-tip';tip.id='ai-word-tip';tip.hidden=true;
  tip.setAttribute('role','dialog');tip.setAttribute('aria-label','单词释义与发音');document.body.append(tip);
  const status=document.createElement('div');status.className='ai-audio-status';status.setAttribute('role','status');document.body.append(status);
  const say=text=>{status.textContent=text;status.hidden=!text;};
  function stop(){if(activeAudio){activeAudio.pause();activeAudio.currentTime=0;}if(activeButton){activeButton.classList.remove('is-playing');activeButton.setAttribute('aria-pressed','false');}activeAudio=null;activeButton=null;}
  function register(audio){audio.addEventListener('play',()=>{if(activeAudio&&activeAudio!==audio)stop();activeAudio=audio;});audio.addEventListener('ended',()=>{if(activeAudio===audio)stop();});}
  function warm(item){
    if(audioCache.has(item.itemId))return audioCache.get(item.itemId);
    const audio=new Audio(item.audioSrc);audio.preload='auto';register(audio);audio.load();audioCache.set(item.itemId,audio);return audio;
  }
  async function play(item,button){
    stop();say('');const audio=warm(item);audio.currentTime=0;activeAudio=audio;activeButton=button;
    button.classList.add('is-playing');button.setAttribute('aria-pressed','true');
    try{await audio.play();}catch(error){if(error.name!=='AbortError'){stop();say('发音暂时未能播放，请再点一次。');}}
  }
  function speaker(item,label){
    const b=document.createElement('button');b.type='button';b.className='ai-speaker';b.dataset.audioId=item.itemId;
    b.setAttribute('aria-label','朗读：'+label);b.setAttribute('aria-pressed','false');b.title='听发音';
    b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    b.addEventListener('click',()=>play(item,b));return b;
  }
  function closeTip(restore=false){tip.hidden=true;if(anchor){anchor.setAttribute('aria-expanded','false');if(restore)anchor.focus();}anchor=null;}
  function position(){
    if(!anchor||tip.hidden)return;
    const box=anchor.getBoundingClientRect();const t=tip.getBoundingClientRect();const padding=12;
    let x=Math.min(Math.max(padding,box.left+box.width/2-t.width/2),window.innerWidth-t.width-padding);
    let y=box.top-t.height-10;if(y<padding)y=box.bottom+10;
    if(y+t.height>window.innerHeight-padding)y=Math.max(padding,window.innerHeight-t.height-padding);
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  function textNode(tag,cls,text){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;}
  function openTip(button,g,item){
    if(anchor===button&&!tip.hidden){closeTip();return;}closeTip();anchor=button;tip.replaceChildren();
    const head=document.createElement('div');head.className='ai-tip-head';
    head.append(textNode('strong','ai-tip-word',button.textContent),speaker(item,button.textContent));
    const close=document.createElement('button');close.type='button';close.className='ai-tip-close';close.textContent='×';close.setAttribute('aria-label','关闭单词释义');close.addEventListener('click',()=>closeTip(true));head.append(close);tip.append(head);
    tip.append(textNode('div','ai-tip-meaning',g.meaning),textNode('div','ai-tip-pos',g.pos));
    if(g.lemma.toLowerCase()!==g.key.toLowerCase())tip.append(textNode('div','ai-tip-lemma','原形：'+g.lemma));
    if(g.memory.length){const m=document.createElement('div');m.className='ai-tip-memory';m.append(textNode('strong','','讲义讲解'));g.memory.forEach(t=>m.append(textNode('p','',t)));tip.append(m);}
    tip.hidden=false;button.setAttribute('aria-expanded','true');position();
  }
  document.addEventListener('pointerdown',e=>{if(!tip.hidden&&!tip.contains(e.target)&&e.target!==anchor)closeTip();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTip(true);});
  window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
  window.addEventListener('pagehide',stop);
  async function init(){
    const response=await fetch(base+'student.json');if(!response.ok)throw new Error('Word data unavailable');const data=await response.json();
    const scope=data.pages[pageKey];if(!scope||scope.pagePath!==location.pathname.replace(/^.*?\/baoge\//, '/baoge/'))throw new Error('Page scope mismatch');
    const ids=new Set(scope.audioIds);const items=[...data.vocabulary.coreWords,...data.sentenceAnalysis].filter(i=>ids.has(i.itemId));const byId=new Map(items.map(i=>[i.itemId,i]));
    // Validate all source positions before any DOM change.
    const targets=scope.blocks.map(b=>{
      const all=document.querySelectorAll(b.selector);if(all.length!==1||all[0].textContent!==b.displayText)throw new Error('Source mismatch: '+b.id);
      if(!byId.has(b.audioId))throw new Error('Missing expression audio: '+b.id);
      for(const t of b.tokens){if(b.displayText.slice(t.start,t.end)!==t.surface||!data.glossary[t.key]||!byId.has(t.audioId))throw new Error('Word mapping mismatch: '+b.id);}
      return [b,all[0]];
    });
    for(const [b,target] of targets){
      target.dataset.aiBlock=b.id;const fragment=document.createDocumentFragment();let offset=0;
      for(const t of b.tokens){
        fragment.append(document.createTextNode(b.displayText.slice(offset,t.start)));
        const button=document.createElement('button');button.type='button';button.className='ai-word';button.textContent=t.surface;
        button.dataset.wordKey=t.key;button.dataset.audioId=t.audioId;button.setAttribute('aria-label',t.surface+'：查看词义和发音');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',tip.id);
        button.addEventListener('click',()=>openTip(button,data.glossary[t.key],byId.get(t.audioId)));fragment.append(button);offset=t.end;
      }
      fragment.append(document.createTextNode(b.displayText.slice(offset)));target.replaceChildren(fragment);
      const item=byId.get(b.audioId);
      if(b.kind==='template_sentence'){
        const holder=document.createElement('div');holder.className='ai-sentence-player';
        holder.innerHTML='<audio controls preload="auto"></audio>';
        const audio=holder.firstChild;audio.src=item.audioSrc;audio.dataset.audioId=item.itemId;audio.setAttribute('aria-label','朗读：'+b.spokenText);register(audio);audio.load();target.after(holder);
      }else target.append(speaker(item,b.spokenText));
    }
    const hint=textNode('p','ai-word-hint','点英文查看词义和讲解，点喇叭听发音。');(document.querySelector('.jump-links')||document.querySelector('.hero')).after(hint);
    items.filter(i=>i.kind!=='template_sentence').forEach(warm);
    document.documentElement.dataset.aiAudioReady='true';
  }
  init().catch(e=>{document.documentElement.dataset.aiAudioReady='error';say('词义与发音暂未加载，请刷新页面。');console.error(e);});
})();
