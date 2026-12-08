(() => {
 'use strict';
 const script=document.currentScript, main=document.querySelector('main');
 const fail=e=>{main.dataset.chartWarm='error';console.error('Chart warm:',e.message);};
 const route=location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,'');
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 async function init(){
  const response=await fetch(new URL('./pages/'+encodeURIComponent(route.split('cartoon-meaning-analysis/')[1].replaceAll('/','__')||'home')+'.json'+new URL(script.src).search,script.src));
  if(!response.ok)throw new Error('页面释义清单加载失败');const data=await response.json();
  if(data.route!==route)throw new Error('页面身份不一致');
  // Let the existing pronunciation renderer insert its controls first. It owns
  // audio node placement and may add a trailing text space in the static sample.
  if(document.querySelector('script[src*="writing-audio.js"]')&&document.documentElement.dataset.writingAudio!=='ready'){
   await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{observer.disconnect();reject(new Error('等待原有发音初始化超时'));},10000);const observer=new MutationObserver(()=>{const state=document.documentElement.dataset.writingAudio;if(state==='ready'||state==='error'){observer.disconnect();clearTimeout(timer);state==='ready'?resolve():reject(new Error('原有发音初始化失败'));}});observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-writing-audio']});});
  }
  const blocks=ChartWarm.blocks(main);
  if(blocks.length!==data.blocks.length)throw new Error('内容块数量不一致 '+blocks.length+'/'+data.blocks.length);
  const ranges=[],items=new Map();
  for(const b of data.blocks){
   const actual=blocks[b.index];if(actual.text!==b.text)throw new Error('内容版本不一致 '+b.index);
   const nodes=ChartWarm.nodes(actual.el);let end=0;
   for(const item of b.items){
    if(item.start<end||b.text.slice(item.start,item.end)!==item.surface)throw new Error('单词位置不一致');end=item.end;
    const n=nodes.find(x=>x.start<=item.start&&x.end>=item.end);if(!n)throw new Error('单词跨越格式边界');
    if(item.memory){const source=data.sources.find(x=>x.id===item.sourceId);if(!source||source.memory!==item.memory)throw new Error('记忆方法来源不一致');}
    items.set(item.id,item);ranges.push({item,n});
   }
  }
  // Wrap from the end. Keep coloured ancestors, original text, and audio event handlers.
  for(const {item,n} of ranges.reverse()){
   const mid=n.node.splitText(item.start-n.start);mid.splitText(item.end-item.start);
   const word=make('span','warm-word');word.dataset.wordId=item.id;word.tabIndex=0;word.setAttribute('role','button');word.setAttribute('aria-haspopup','dialog');word.setAttribute('aria-controls','chart-warm-tip');word.setAttribute('aria-expanded','false');word.setAttribute('aria-label',item.surface+'，查看释义'+(item.memory?'和记忆方法':''));mid.replaceWith(word);word.append(mid);
  }
  blocks.forEach(b=>{
   if(b.kind==='expression'){
    b.el.classList.add('warm-expression');
    if(!b.el.matches('.template-en,.reason-english-block,.reason-exam-template-en,.reason-exam-final-en,.combination-exam-english,.exam-model-en p,.full-essay-english p,.comment-result-en'))b.el.classList.add('warm-phrase');
    for(const {node} of ChartWarm.nodes(b.el).reverse()){
     const matches=[...node.data.matchAll(/【[^】]*】[.]?|[\u4e00-\u9fff]+[%％]?/g)];
     for(const m of matches.reverse()){const mid=node.splitText(m.index);mid.splitText(m[0].length);const span=make('span',m[0].includes('主题T')?'warm-topic':'warm-cn');mid.replaceWith(span);span.append(mid);}
    }
   }
   if(ChartWarm.plain(b.el)!==b.text)throw new Error('排版改变了原文');
  });
  const popup=make('aside','warm-tip');popup.id='chart-warm-tip';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','单词释义');
  const header=make('div','warm-tip-header'),heading=make('div','warm-tip-heading'),title=make('h3','warm-tip-title'),ipa=make('span','warm-tip-ipa'),closeBtn=make('button','warm-tip-close','×');closeBtn.type='button';closeBtn.setAttribute('aria-label','关闭单词释义');
  const brief=make('p','warm-tip-brief'),form=make('p','warm-tip-form'),memory=make('p','warm-tip-memory'),ctx=make('p','warm-tip-context');
  heading.append(title,ipa);header.append(heading,closeBtn);form.hidden=true;popup.append(header,brief,form,memory,ctx);document.body.append(popup);
  let active=null,sx=0,sy=0;
  function close(focus=false){const prev=active;if(prev)prev.setAttribute('aria-expanded','false');active=null;popup.hidden=true;if(focus&&prev)prev.focus({preventScroll:true});}
  function position(){
   if(!active||popup.hidden)return;const r=active.getBoundingClientRect(),v=visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,x=v?.offsetLeft||0,y=v?.offsetTop||0,margin=12,gap=9;
   popup.style.width=Math.max(140,Math.min(350,w-margin*2))+'px';popup.style.maxHeight=Math.max(80,h-margin*2)+'px';
   const desired=popup.getBoundingClientRect().height,above=r.top-y-margin-gap,below=y+h-margin-r.bottom-gap,up=above>=desired||(below<desired&&above>below);
   popup.style.maxHeight=Math.min(h-margin*2,Math.max(80,up?above:below))+'px';const p=popup.getBoundingClientRect();
   popup.style.top=Math.max(y+margin,Math.min(up?r.top-p.height-gap:r.bottom+gap,y+h-p.height-margin))+'px';popup.style.left=Math.max(x+margin,Math.min(r.left+r.width/2-p.width/2,x+w-p.width-margin))+'px';
  }
  function open(word){
   if(active===word&&!popup.hidden){close();return;}if(active)active.setAttribute('aria-expanded','false');const item=items.get(word.dataset.wordId);if(!item)return;active=word;title.textContent=item.surface;
   form.hidden=true;form.textContent='';
   if(item.detail){
    const d=item.detail;popup.dataset.mode='detailed';
    ipa.hidden=false;ipa.textContent=d.ipa;
    brief.hidden=false;brief.textContent=d.pos+' '+d.common;
    memory.hidden=true;memory.replaceChildren();
    form.hidden=!d.form;form.textContent=d.form||'';
    ctx.replaceChildren(make('strong','','本句意思　'),document.createTextNode(d.context));
   }else{
   const hasMemory=!!item.memory;popup.dataset.mode=hasMemory?'memory':'meaning-only';ipa.hidden=brief.hidden=memory.hidden=!hasMemory;
   if(hasMemory){ipa.hidden=!item.ipa;ipa.textContent=(item.sourceWord.toLowerCase().replace(/\(s\)/g,'')!==item.surface.toLowerCase()?'原词 '+item.sourceWord+' ':'')+item.ipa;brief.textContent=[item.pos,item.meaning].filter(Boolean).join(' ');memory.replaceChildren(make('strong','','记忆方法'),document.createTextNode(item.memory));ctx.replaceChildren(make('strong','','本句意思　'),document.createTextNode(item.context));}
   else{ipa.textContent='';brief.textContent='';memory.replaceChildren();ctx.textContent=item.context;}
   }
   sx=scrollX;sy=scrollY;word.setAttribute('aria-expanded','true');popup.hidden=false;popup.scrollTop=0;position();
  }
  main.addEventListener('click',e=>{const word=e.target.closest('.warm-word');if(word)open(word);});
  main.addEventListener('keydown',e=>{const word=e.target.closest('.warm-word');if(word&&['Enter',' '].includes(e.key)){e.preventDefault();open(word);}});
  closeBtn.addEventListener('click',()=>close(true));
  document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!e.target.closest('.warm-word'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
  document.addEventListener('scroll',e=>{if(!popup.contains(e.target)&&(scrollX!==sx||scrollY!==sy))close();},{capture:true,passive:true});
  window.addEventListener('resize',position);visualViewport?.addEventListener('resize',position);window.addEventListener('pagehide',()=>close());
  if(items.size){const hint=make('p','warm-hint','轻点带虚线的英文词语，查看本句意思。');main.querySelector('.hero')?.after(hint);}
  const moveAudio=()=>{
   main.querySelectorAll('.template-en,.reason-english-block').forEach(el=>{
    const buttons=[...el.querySelectorAll('.writing-audio-button,.w2-audio-button')].filter(x=>x.dataset.kind==='sentence'||x.textContent.includes('八哥发音'));if(!buttons.length)return;
    const card=el.closest('.content-card'),head=card?.querySelector(':scope > .content-head');
    if(head&&card.querySelectorAll('.template-en,.reason-english-block').length===1)head.append(...buttons);
    else{const row=make('div','warm-audio-row');el.after(row);row.append(...buttons);}
   });
  };
  moveAudio();const obs=new MutationObserver(()=>{if(document.documentElement.dataset.writingAudio==='ready'){moveAudio();obs.disconnect();}});obs.observe(document.documentElement,{attributes:true,attributeFilter:['data-writing-audio']});
  if(data.detailVersion)main.dataset.chartDetail=data.detailVersion;main.dataset.chartWarm='ready';main.dataset.wordtipCount=String(items.size);main.dataset.memoryCount=String([...items.values()].filter(x=>x.memory).length);
 }
 init().catch(fail);
})();
