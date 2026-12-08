/* Cartoon only: preserve original text nodes, formatting and audio ownership. */
(() => {
 'use strict';
 const script=document.currentScript,main=document.querySelector('main');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const route=location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,'');
 async function waitAudio(){
  if(!document.querySelector('script[src*="writing-audio.js"]'))return;
  const ready=()=>document.documentElement.dataset.writingAudio;
  if(ready()==='ready')return;if(ready()==='error')throw Error('原有发音初始化失败');
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{observer.disconnect();reject(Error('原有发音初始化超时'));},15000);const observer=new MutationObserver(()=>{if(['ready','error'].includes(ready())){observer.disconnect();clearTimeout(timer);ready()==='ready'?resolve():reject(Error('原有发音初始化失败'));}});observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-writing-audio']});});
 }
 async function init(){
  const response=await fetch(new URL('./pages/'+(route.split('cartoon-meaning-analysis/')[1].replaceAll('/','__')||'home')+'.json'+new URL(script.src).search,script.src));
  if(!response.ok)throw Error('释义文件暂时无法加载');const data=await response.json();
  if(data.route!==route)throw Error('页面与释义文件不一致');
  await waitAudio();
  const blocks=CartoonWarm.blocks(main),items=new Map(),wrap=[];
  if(blocks.length!==data.blocks.length)throw Error('页面内容块数量改变 '+blocks.length+'/'+data.blocks.length);
  for(const b of data.blocks){
   const real=blocks[b.index];if(real.text!==b.text)throw Error('原文版本不匹配 '+b.index);
   const nodes=CartoonWarm.nodes(real.el);let end=0;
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
   const mid=n.node.splitText(start);mid.splitText(end-start);const span=make('span','cw-word');span.dataset.wordId=item.id;
   span.tabIndex=first?0:-1;span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');span.setAttribute('aria-controls','cw-word-tip');span.setAttribute('aria-expanded','false');span.setAttribute('aria-label',item.surface+'，查看释义'+(item.memory?'和记忆方法':''));mid.replaceWith(span);span.append(mid);
  }
  for(const b of blocks){
   const el=b.el;el.classList.add('cw-expression');
   el.classList.add('cw-'+b.kind);
   if(el.closest('.letter-exam-directions,.homework-question,.document-directions,.notice-directions-text'))el.classList.add('cw-directions');
   if(el.matches('.letter-note,.notice-tip'))el.classList.add('cw-instruction');
   for(const {node} of CartoonWarm.nodes(el).reverse()){
    for(const m of [...node.data.matchAll(/[\u4e00-\u9fff]+[／／、%％]?/g)].reverse()){
     const mid=node.splitText(m.index);mid.splitText(m[0].length);const span=make('span','cw-cn');mid.replaceWith(span);span.append(mid);
    }
   }
   if(CartoonWarm.plain(el)!==b.text)throw Error('点词处理改变原文');
   // Keep existing audio controls at their original expression anchors.
  }
  // Keep the final word/placeholder and its original audio button on one line.
  // Move the actual button node so its original listener and player remain intact.
  for(const button of main.querySelectorAll('.w2-audio-button')){
   const expression=button.closest('.cw-expression');
   const el=button.closest('.cw-benefit-refined')?(button.closest('.cw-benefit-option-en,.cartoon-benefit-meta>strong')||expression):expression;
   if(!el||button.closest('.cw-audio-tail'))continue;
   const ns=CartoonWarm.nodes(el).filter(n=>n.node.compareDocumentPosition(button)&Node.DOCUMENT_POSITION_FOLLOWING);
   const text=ns.map(n=>n.node.data).join('');
   const match=text.match(/(?:【[^【】]+】|[A-Za-z]+(?:['’/-][A-Za-z]+)*|[\u4e00-\u9fff]+)[“”"’'.,!?。:：；;）)\]\s]*$/);
   if(!match)continue;let count=0,start=null;
   for(const n of ns){if(count+n.node.data.length>match.index){start={node:n.node,offset:match.index-count};break;}count+=n.node.data.length;}
   if(!start)continue;
   const range=document.createRange(),word=start.node.parentElement.closest('.cw-word');
   if(word&&el.contains(word))range.setStartBefore(word);else range.setStart(start.node,start.offset);
   range.setEndAfter(button);const tail=make('span','cw-audio-tail'),fragment=range.extractContents();tail.append(fragment);range.insertNode(tail);
  }
  const popup=make('aside','cw-tip');popup.id='cw-word-tip';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','单词释义');
  const header=make('div','cw-tip-header'),head=make('div','cw-tip-heading'),title=make('h3','cw-tip-title'),ipa=make('span','cw-tip-ipa'),closeButton=make('button','cw-tip-close','×');closeButton.type='button';closeButton.setAttribute('aria-label','关闭单词释义');
  head.append(title,ipa);header.append(head,closeButton);
  const brief=make('p','cw-tip-brief'),form=make('p','cw-tip-form'),ctx=make('p','cw-tip-context'),memory=make('p','cw-tip-memory');
  popup.append(header,brief,form,ctx,memory);document.body.append(popup);let active=null,sx=0,sy=0;
  function close(focus=false){const prev=active;main.querySelectorAll('.cw-word[aria-expanded=true]').forEach(e=>e.setAttribute('aria-expanded','false'));active=null;popup.hidden=true;if(focus&&prev)prev.focus({preventScroll:true});}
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
   memory.hidden=!item.memory;memory.replaceChildren();if(item.memory)memory.append(make('strong','', '记忆方法'+(item.memoryHeadword && ![item.surface.toLowerCase(),item.lemma].includes(item.memoryHeadword)?'（'+item.memoryHeadword+'）':'')),document.createTextNode(item.memory));
   main.querySelectorAll('.cw-word').forEach(e=>{if(e.dataset.wordId===item.id)e.setAttribute('aria-expanded','true');});
   sx=scrollX;sy=scrollY;popup.hidden=false;popup.scrollTop=0;position();
  }
  main.addEventListener('click',e=>{const word=e.target.closest('.cw-word');if(word)open(word);});
  main.addEventListener('keydown',e=>{const word=e.target.closest('.cw-word');if(word&&['Enter',' '].includes(e.key)){e.preventDefault();open(word);}});
  closeButton.addEventListener('click',()=>close(true));
  document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!e.target.closest('.cw-word'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
  document.addEventListener('scroll',e=>{if(!popup.contains(e.target)&&(scrollX!==sx||scrollY!==sy))close();},{capture:true,passive:true});
  addEventListener('resize',position);visualViewport?.addEventListener('resize',position);addEventListener('pagehide',()=>close());
  if(items.size)main.querySelector('.hero')?.after(make('p','cw-hint','轻点带虚线的英文词语，查看音标与本句意思。'));
  main.dataset.cartoonWarm='ready';main.dataset.wordtipCount=String(items.size);main.dataset.wordtipVersion=data.version;
 }
 init().catch(error=>{main.dataset.cartoonWarm='error';console.error('Cartoon warm:',error.message);});
})();
