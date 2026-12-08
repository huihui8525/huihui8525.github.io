(() => {
  'use strict';
  const url='/baoge/reading-review/writing-templates/topic-predictions/small/data/prediction-1.json';
  let anchor=null,frame=0;
  const tip=document.createElement('aside');tip.className='sp-word-tip';tip.id='sp-word-tip';tip.hidden=true;
  tip.setAttribute('role','dialog');tip.setAttribute('aria-labelledby','sp-tip-word');
  tip.innerHTML='<div class="sp-tip-head"><h2 class="sp-tip-word" id="sp-tip-word"></h2><button type="button" class="sp-tip-close" aria-label="关闭词义">×</button></div><p class="sp-tip-meaning"></p><p class="sp-tip-note"></p>';
  document.body.append(tip);
  function close(restore=false){const old=anchor;tip.hidden=true;anchor=null;if(old){old.setAttribute('aria-expanded','false');if(restore)old.focus({preventScroll:true});}}
  function position(){
    if(!anchor||tip.hidden)return;
    const a=anchor.getBoundingClientRect(),t=tip.getBoundingClientRect(),pad=12;
    if(a.bottom<0||a.top>innerHeight){close();return;}
    const x=Math.max(pad,Math.min(a.left+a.width/2-t.width/2,innerWidth-t.width-pad));
    let y=a.top-t.height-10;if(y<pad)y=a.bottom+10;y=Math.max(pad,Math.min(y,innerHeight-t.height-pad));
    tip.style.left=x+'px';tip.style.top=y+'px';
  }
  function open(button,item){
    if(anchor===button&&!tip.hidden){close();return;}
    close();anchor=button;button.setAttribute('aria-expanded','true');
    tip.querySelector('.sp-tip-word').textContent=item.surface;
    tip.querySelector('.sp-tip-meaning').textContent=item.meaning;
    const note=tip.querySelector('.sp-tip-note');note.textContent=item.note;note.hidden=!item.note;
    tip.hidden=false;position();
  }
  tip.querySelector('.sp-tip-close').addEventListener('click',()=>close(true));
  document.addEventListener('click',e=>{if(!tip.hidden&&!tip.contains(e.target)&&!e.target.closest('.sp-word'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!tip.hidden){e.preventDefault();close(true);}});
  for(const event of ['scroll','resize'])window.addEventListener(event,()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(position);},{passive:true});
  document.querySelectorAll('.sp-translation').forEach(d=>d.addEventListener('toggle',()=>{d.querySelector('.sp-translation-label').textContent=d.open?'收起题干翻译':'查看题干翻译';}));
  async function init(){
    const r=await fetch(url);if(!r.ok)throw new Error('词义数据加载失败');const data=await r.json();
    const prepared=data.prompt.map(block=>{
      const target=document.querySelector('[data-prompt-block="'+block.id+'"]');
      if(!target||target.textContent!==block.text)throw new Error('题干对应校验未通过');
      const f=document.createDocumentFragment();let cursor=0;
      for(const item of block.tokens){
        if(item.start<cursor||block.text.slice(item.start,item.end)!==item.surface||!item.meaning)throw new Error('词义对应校验未通过');
        f.append(document.createTextNode(block.text.slice(cursor,item.start)));
        const b=document.createElement('button');b.type='button';b.className='sp-word';b.textContent=item.surface;
        b.dataset.wordId=item.id;b.dataset.wordKey=item.key;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',tip.id);b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',item.surface+'，查看词义');
        b.addEventListener('click',()=>open(b,item));f.append(b);cursor=item.end;
      }
      f.append(document.createTextNode(block.text.slice(cursor)));return {target,f};
    });
    for(const {target,f} of prepared)target.replaceChildren(f);
    document.documentElement.dataset.wordTipsReady='true';
  }
  init().catch(()=>{document.documentElement.dataset.wordTipsReady='error';const n=document.createElement('p');n.className='sp-word-status';n.setAttribute('role','status');n.textContent='词义暂未加载，请刷新后再试。';document.querySelector('.sp-hint').after(n);});
})();
