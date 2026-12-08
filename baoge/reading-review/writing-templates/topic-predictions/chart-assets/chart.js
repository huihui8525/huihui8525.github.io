(()=>{
 'use strict';
 const root=document.querySelector('[data-chart-lesson]');if(!root)return;
 const base='/baoge/reading-review/writing-templates/topic-predictions/chart-data/';
 async function get(file){const response=await fetch(base+file);if(!response.ok)throw new Error('HTTP '+response.status);return response.json();}
 Promise.all([get('chart-'+root.dataset.chartLesson+'.json'),get('glossary.json')]).then(([data,glossary])=>{
  const tip=document.createElement('aside');tip.className='word-tip';tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-label','单词释义');tip.innerHTML='<div class="tip-top"><strong></strong><button class="tip-close" type="button" aria-label="关闭释义">×</button></div><p class="tip-meaning"></p>';document.body.append(tip);let opener;
  function close(focus=false){tip.hidden=true;if(focus&&opener)opener.focus({preventScroll:true});}
  tip.querySelector('.tip-close').onclick=()=>close(true);
  function show(button,token){opener=button;tip.querySelector('strong').textContent=token.surface;tip.querySelector('.tip-meaning').textContent=glossary[token.key].meaning;tip.hidden=false;const rect=button.getBoundingClientRect();tip.style.left=Math.max(12,Math.min(innerWidth-tip.offsetWidth-12,rect.left))+'px';tip.style.top=Math.max(12,Math.min(innerHeight-tip.offsetHeight-12,rect.bottom+7))+'px';}
  document.addEventListener('click',event=>{if(!tip.contains(event.target)&&!event.target.closest('.word-token'))close();});document.addEventListener('keydown',event=>{if(event.key==='Escape')close(true);});window.addEventListener('scroll',()=>close(),{passive:true});window.addEventListener('resize',()=>close());
  for(const b of data.blocks){
   const holder=root.querySelector('[data-block="'+b.id+'"] .english');if(!holder||holder.textContent!==b.text)throw new Error('教学原文不一致：'+b.id);
   let end=0;const fragment=document.createDocumentFragment();
   for(const t of b.tokens){
    fragment.append(document.createTextNode(b.text.slice(end,t.start)));const unit=document.createElement('span');unit.className='word-unit';const button=document.createElement('button');button.type='button';button.className='word-token';button.textContent=t.surface;button.dataset.word=t.key;button.setAttribute('aria-label',t.surface+'，查看释义');button.onclick=()=>show(button,t);unit.append(button);
    const punctuation=b.text.slice(t.end).match(/^[.,;:!?)”"’]+/)?.[0]||'';unit.append(document.createTextNode(punctuation));fragment.append(unit);end=t.end+punctuation.length;
   }
   fragment.append(document.createTextNode(b.text.slice(end)));holder.replaceChildren(fragment);
  }
  document.documentElement.dataset.chartReady='true';
 }).catch(error=>{document.documentElement.dataset.chartReady='error';console.error(error);});
})();
