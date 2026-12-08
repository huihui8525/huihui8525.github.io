(async()=>{
 'use strict';
 const base='/baoge/reading-review/writing-templates/topic-predictions',root=document.querySelector('[data-lesson]');
 if(!root)return;
 const get=async url=>{const r=await fetch(url);if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json();};
 try{
  const [page,shared]=await Promise.all([get(base+'/new-data/'+root.dataset.lesson+'.json'),get(base+'/new-data/shared.json')]);
  const audioMap=new Map([...shared.vocabulary.items,...shared.sentenceAnalysis].map(a=>[a.id,a]));
  const cache=new Map();let current=null,opener=null;
  function stopOthers(a){if(current&&current!==a){current.pause();current.currentTime=0;}current=a;}
  function warm(id){const item=audioMap.get(id);if(!item?.audioSrc)return null;if(!cache.has(id)){const a=new Audio();a.preload="auto";a.src=item.audioSrc;a.addEventListener('play',()=>stopOthers(a));a.load();cache.set(id,a);}return cache.get(id);}
  async function play(id){const a=warm(id);if(!a)return;stopOthers(a);a.currentTime=0;await a.play();}
  const tip=document.createElement('aside');tip.className='word-tip';tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-label','单词释义');tip.innerHTML='<div class="tip-top"><strong></strong><div class="tip-actions"><button type="button" class="speaker tip-play" aria-label="播放单词发音">▶</button><button type="button" class="tip-close" aria-label="关闭释义">×</button></div></div><p class="tip-meaning"></p>';document.body.append(tip);
  function closeTip(focus=false){tip.hidden=true;if(focus&&opener)opener.focus({preventScroll:true});}
  tip.querySelector('.tip-close').onclick=()=>closeTip(true);
  function showTip(button,token){opener=button;tip.querySelector('strong').textContent=token.surface;tip.querySelector('.tip-meaning').textContent=shared.glossary[token.key].meaning;const playButton=tip.querySelector('.tip-play');playButton.hidden=!audioMap.get(token.audioId)?.audioSrc;playButton.onclick=()=>play(token.audioId).catch(()=>{tip.querySelector('.tip-meaning').textContent+='（发音加载失败，请重试）';});tip.hidden=false;const box=button.getBoundingClientRect(),width=tip.offsetWidth,height=tip.offsetHeight;tip.style.left=Math.max(12,Math.min(window.innerWidth-width-12,box.left))+'px';tip.style.top=Math.max(12,Math.min(window.innerHeight-height-12,box.bottom+8))+'px';}
  document.addEventListener('click',ev=>{if(!tip.contains(ev.target)&&!ev.target.closest('.word-token'))closeTip();});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape')closeTip(true);});window.addEventListener('resize',()=>closeTip());window.addEventListener('scroll',()=>closeTip(),{passive:true});
  const ids=new Set();
  for(const block of page.blocks){
   const holder=root.querySelector(`[data-block="${block.id}"]`),line=holder.querySelector('.english');
   if(line.textContent!==block.text)throw new Error('教学原文不一致：'+block.id);
   const fragment=document.createDocumentFragment();let end=0;
   for(const token of block.tokens){let before=block.text.slice(end,token.start);const opening=before.match(/[“"(]+$/)?.[0]||'';before=before.slice(0,before.length-opening.length);fragment.append(document.createTextNode(before));const unit=document.createElement('span');unit.className='word-unit';unit.append(document.createTextNode(opening));const button=document.createElement('button');button.type='button';button.className='word-token';button.textContent=token.surface;button.dataset.word=token.key;button.dataset.audioId=token.audioId;button.setAttribute('aria-label',token.surface+'，查看释义');button.onclick=()=>showTip(button,token);unit.append(button);const closing=block.text.slice(token.end).match(/^[.,;:!?)”"’]+/)?.[0]||'';unit.append(document.createTextNode(closing));fragment.append(unit);end=token.end+closing.length;ids.add(token.audioId);}
   fragment.append(document.createTextNode(block.text.slice(end)));line.replaceChildren(fragment);
   if(block.audioId){ids.add(block.audioId);const item=audioMap.get(block.audioId);if(item?.audioSrc){const slot=holder.querySelector('.audio-slot');if(block.mode==='sentence'){
     // This is the live native sentence control, not a validator-only placeholder.
     slot.innerHTML='<audio controls preload="auto"></audio>';const a=slot.firstElementChild;a.src=item.audioSrc;a.setAttribute('aria-label','朗读'+(block.label||'本句段'));a.addEventListener('play',()=>stopOthers(a));cache.set(block.audioId,a);a.load();
    }else{const button=document.createElement('button');button.className='speaker';button.type='button';button.textContent='▶ 朗读';button.setAttribute('aria-label','朗读：'+block.text);button.dataset.audioId=block.audioId;button.onclick=()=>play(block.audioId).catch(()=>{button.textContent='重试朗读';});slot.append(button);}}}
  }
  for(const id of ids)warm(id);
  document.documentElement.dataset.lessonReady='true';document.documentElement.dataset.audioReady=[...ids].every(id=>audioMap.get(id)?.audioSrc)?'true':'pending';
 }catch(error){document.documentElement.dataset.lessonReady='error';console.error(error);}
})();
