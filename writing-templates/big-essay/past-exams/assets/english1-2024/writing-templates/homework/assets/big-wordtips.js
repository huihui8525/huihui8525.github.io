/* Big-essay homework: isolated copy of the accepted small-essay popup engine. */
(() => {
 'use strict';
 const script=document.currentScript,main=document.querySelector('main');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const route=main.dataset.homeworkSourceRoute || location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,'');
 // Version switching preserves both source-mapped essays in the DOM.
 const tabs=[...main.querySelectorAll('.homework-version-tabs [role="tab"]')];
 function selectVersion(tab,focus=false){
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  for(const t of tabs){const selected=t===tab;t.setAttribute('aria-selected',String(selected));t.tabIndex=selected?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!selected;}
  if(focus)tab.focus({preventScroll:true});
 }
 for(const tab of tabs){
  tab.addEventListener('click',()=>selectVersion(tab));
  tab.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
   const i=tabs.indexOf(tab),next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
   selectVersion(tabs[next],true);
  });
 }
 async function waitAudio(){
  if(!document.querySelector('script[src*="writing-audio.js"]'))return;
  const ready=()=>document.documentElement.dataset.writingAudio;
  if(ready()==='ready')return;if(ready()==='error')throw Error('原有发音初始化失败');
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{observer.disconnect();reject(Error('原有发音初始化超时'));},15000);const observer=new MutationObserver(()=>{if(['ready','error'].includes(ready())){observer.disconnect();clearTimeout(timer);ready()==='ready'?resolve():reject(Error('原有发音初始化失败'));}});observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-writing-audio']});});
 }
 async function init(){
  const response=await fetch(main.dataset.homeworkWordtips+'?v=20260911-unified-homework1');
  if(!response.ok)throw Error('释义文件暂时无法加载');const data=await response.json();
  if(data.route!==route)throw Error('页面与释义文件不一致');
  await waitAudio();
  const blocks=SmallWarm.blocks(main),items=new Map(),wrap=[];
  if(blocks.length!==data.blocks.length)throw Error('页面内容块数量改变 '+blocks.length+'/'+data.blocks.length);
  for(const b of data.blocks){
   const real=blocks[b.index];if(real.text!==b.text)throw Error('原文版本不匹配 '+b.index);
   const nodes=SmallWarm.nodes(real.el);let end=0;
   for(const item of b.items){
    if(item.start<end||b.text.slice(item.start,item.end)!==item.surface)throw Error('单词位置不匹配');end=item.end;
    if(!item.detail?.ipa||!item.detail?.pos||!item.detail?.common||!item.detail?.context)throw Error('词条资料不完整');
    if(item.memory&&!data.sources.some(s=>s.id===item.sourceId&&s.memory===item.memory))throw Error('记忆方法来源不匹配');
    items.set(item.id,item);
    const fragments=nodes.filter(n=>n.end>item.start&&n.start<item.end);
    if(fragments.map(n=>n.node.data.slice(Math.max(0,item.start-n.start),Math.min(n.end,item.end)-n.start)).join('')!==item.surface)throw Error('跨格式文字映射错误');
    fragments.forEach((n,i)=>wrap.push({item,n,start:Math.max(item.start,n.start)-n.start,end:Math.min(item.end,n.end)-n.start,first:i===0}));
   }
  }
  for(const {item,n,start,end,first} of wrap.reverse()){
   const mid=n.node.splitText(start);mid.splitText(end-start);const span=make('span','small-word');span.dataset.wordId=item.id;
   span.tabIndex=first?0:-1;span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');span.setAttribute('aria-controls','small-word-tip');span.setAttribute('aria-expanded','false');span.setAttribute('aria-label',item.surface+'，查看释义'+(item.memory?'和记忆方法':''));mid.replaceWith(span);span.append(mid);
  }
  for(const b of blocks){
   const el=b.el;el.classList.add('small-expression');
   if(b.kind==='phrase')el.classList.add('small-phrase');
   if(el.closest('.letter-exam-directions,.homework-question,.document-directions,.notice-directions-text'))el.classList.add('small-directions');
   if(el.matches('.letter-note,.notice-tip'))el.classList.add('small-instruction');
   for(const {node} of SmallWarm.nodes(el).reverse()){
    for(const m of [...node.data.matchAll(/[\u4e00-\u9fff]+[／／、%％]?/g)].reverse()){
     const mid=node.splitText(m.index);mid.splitText(m[0].length);const span=make('span','small-cn');mid.replaceWith(span);span.append(mid);
    }
   }
   if(SmallWarm.plain(el)!==b.text)throw Error('点词处理改变原文');
   // Audio controls retain their original elements/listeners, on a compact row.
   const btns=[...el.querySelectorAll('.w2-audio-button,.writing-audio-button')];
   if(btns.length){const row=make('div','small-audio-row');el.after(row);row.append(...btns);}
  }
  const popup=make('aside','small-tip');popup.id='small-word-tip';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','单词释义');
  const header=make('div','small-tip-header'),head=make('div','small-tip-heading'),title=make('h3','small-tip-title'),ipa=make('span','small-tip-ipa'),closeButton=make('button','small-tip-close','×');closeButton.type='button';closeButton.setAttribute('aria-label','关闭单词释义');
  head.append(title,ipa);header.append(head,closeButton);
  const brief=make('p','small-tip-brief'),form=make('p','small-tip-form'),ctx=make('p','small-tip-context'),memory=make('p','small-tip-memory');
  popup.append(header,brief,form,ctx,memory);document.body.append(popup);let active=null,sx=0,sy=0;
  function close(focus=false){const prev=active;main.querySelectorAll('.small-word[aria-expanded=true]').forEach(e=>e.setAttribute('aria-expanded','false'));active=null;popup.hidden=true;if(focus&&prev)prev.focus({preventScroll:true});}
  function position(){
   if(!active||popup.hidden)return;const r=active.getBoundingClientRect(),v=visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,x=v?.offsetLeft||0,y=v?.offsetTop||0,margin=12,gap=9;
   popup.style.width=Math.max(140,Math.min(350,w-margin*2))+'px';popup.style.maxHeight=Math.max(80,h-margin*2)+'px';
   const desired=popup.getBoundingClientRect().height,above=r.top-y-margin-gap,below=y+h-margin-r.bottom-gap,up=above>=desired||(below<desired&&above>below);
   popup.style.maxHeight=Math.min(h-margin*2,Math.max(80,up?above:below))+'px';const p=popup.getBoundingClientRect();
   popup.style.top=Math.max(y+margin,Math.min(up?r.top-p.height-gap:r.bottom+gap,y+h-p.height-margin))+'px';popup.style.left=Math.max(x+margin,Math.min(r.left+r.width/2-p.width/2,x+w-p.width-margin))+'px';
  }
  function open(word){
   if(word===active&&!popup.hidden){close();return;}close();const item=items.get(word.dataset.wordId);if(!item)return;active=word;
   title.textContent=item.surface;ipa.textContent=item.detail.ipa;brief.textContent=item.detail.pos+' '+item.detail.common;
   form.hidden=!item.detail.form;form.textContent=item.detail.form||'';
   ctx.replaceChildren(make('strong','','本句意思　'),document.createTextNode(item.detail.context));
   memory.hidden=!item.memory;memory.replaceChildren();if(item.memory)memory.append(make('strong','','记忆方法'),document.createTextNode(item.memory));
   main.querySelectorAll('.small-word').forEach(e=>{if(e.dataset.wordId===item.id)e.setAttribute('aria-expanded','true');});
   sx=scrollX;sy=scrollY;popup.hidden=false;popup.scrollTop=0;position();
  }
  main.addEventListener('click',e=>{const word=e.target.closest('.small-word');if(word)open(word);});
  main.addEventListener('keydown',e=>{const word=e.target.closest('.small-word');if(word&&['Enter',' '].includes(e.key)){e.preventDefault();open(word);}});
  closeButton.addEventListener('click',()=>close(true));
  document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!e.target.closest('.small-word'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
  document.addEventListener('scroll',e=>{if(!popup.contains(e.target)&&(scrollX!==sx||scrollY!==sy))close();},{capture:true,passive:true});
  addEventListener('resize',position);visualViewport?.addEventListener('resize',position);addEventListener('pagehide',()=>close());
  if(items.size)main.querySelector('.hero')?.after(make('p','small-hint','轻点带虚线的英文词语，查看音标与本句意思。'));
  main.dataset.smallWarm='ready';main.dataset.wordtipCount=String(items.size);main.dataset.wordtipVersion=data.version;
 }
 init().catch(error=>{main.dataset.smallWarm='error';console.error('Small warm:',error.message);});
})();
