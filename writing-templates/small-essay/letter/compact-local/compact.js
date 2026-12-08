/* Run after both existing audio and word tips; move original nodes/listeners only. */
(() => {
  'use strict';
  const main=document.querySelector('main');
  if(!document.body.classList.contains('letter-compact'))return;
  function init(){
    const original=SmallWarm.blocks(main).map(b=>b.text);
    const rows=[...main.querySelectorAll('.small-audio-row')];
    const owned=new Map();
    for(const row of rows){
      const source=row.previousElementSibling;
      if(!source?.matches('.small-expression'))throw Error('发音控件的句子位置不匹配');
      const panels=[...row.querySelectorAll('[aria-controls]')].map(b=>document.getElementById(b.getAttribute('aria-controls'))).filter(Boolean);
      owned.set(source,{row,panels});
      row.remove();panels.forEach(p=>p.remove());
      // A phrase card may contain its own Chinese; keep its controls inside the same card.
      if(source.matches('.letter-material,li')){source.append(row,...panels);continue;}
      let next=source.nextElementSibling;
      while(next?.matches('audio'))next=next.nextElementSibling;
      const cn=next?.matches('.letter-cn,.plugin-cn,small,.letter-signal>span')?next:null;
      (cn||source).after(row);row.after(...panels);
    }
    // Pair sentence and translation so a parent's grid gap cannot separate them.
    for(const en of [...main.querySelectorAll('p.small-expression')]){
      const cn=en.nextElementSibling;
      if(!cn?.matches('.letter-cn,.plugin-cn'))continue;
      const pair=document.createElement('div');pair.className='compact-pair';en.before(pair);pair.append(en,cn);
      const controls=owned.get(en);if(controls)pair.append(controls.row,...controls.panels);
    }
    // Preserve source spelling and exact text while laying out the mnemonic as label + phrase.
    for(const material of main.querySelectorAll('.letter-material')){
      const label=material.querySelector(':scope > strong');
      if(!label||!(/^[smilebar]$/i).test(label.textContent.trim()))continue;
      material.classList.add('compact-mnemonic');
      const copy=document.createElement('div');copy.className='compact-mnemonic-copy';
      for(const child of [...material.childNodes])if(child!==label)copy.append(child);
      material.append(copy);
    }
    if(JSON.stringify(SmallWarm.blocks(main).map(b=>b.text))!==JSON.stringify(original))throw Error('紧凑排版改变了原文');
    main.dataset.letterCompact='ready';main.dataset.letterCompactVersion='20260911-letter-compact1';
  }
  let finished=false;
  function start(){
    if(finished||!['ready','error'].includes(main.dataset.smallWarm))return;
    finished=true;observer.disconnect();clearTimeout(timer);
    try{if(main.dataset.smallWarm==='error')throw Error('原点词功能未就绪');init();}
    catch(e){main.dataset.letterCompact='error';console.error('Letter compact:',e.message);}
  }
  const observer=new MutationObserver(start);observer.observe(main,{attributes:true,attributeFilter:['data-small-warm']});
  const timer=setTimeout(()=>{observer.disconnect();if(!finished){main.dataset.letterCompact='error';console.error('Letter compact: 初始化超时');}},18000);
  start();
})();
