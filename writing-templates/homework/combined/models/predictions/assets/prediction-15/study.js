(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const page = document.querySelector('main');
  const make = (tag, cls, text) => { const node=document.createElement(tag);node.className=cls;if(text!==undefined)node.textContent=text;return node; };
  let active=null,openedX=0,openedY=0;
  const tip=make('aside','prediction-word-tip');tip.hidden=true;tip.setAttribute('role','dialog');tip.setAttribute('aria-label','单词释义');tip.id='prediction-word-tip';
  const header=make('div','prediction-tip-header'),heading=make('h3','prediction-tip-word'),closeButton=make('button','prediction-tip-close','×');
  closeButton.type='button';closeButton.setAttribute('aria-label','关闭单词释义');header.append(heading,closeButton);
  const ipa=make('p','prediction-tip-ipa'),brief=make('p','prediction-tip-brief'),form=make('p','prediction-tip-form'),context=make('p','prediction-tip-context'),phrase=make('p','prediction-tip-phrase');
  tip.append(header,ipa,brief,form,context,phrase);document.body.append(tip);
  function close(focus=false){const old=active;active=null;tip.hidden=true;if(old){old.setAttribute('aria-expanded','false');if(focus)old.focus({preventScroll:true});}}
  function position(){
    if(!active||tip.hidden)return;
    const rect=active.getBoundingClientRect(),v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,x=v?.offsetLeft||0,y=v?.offsetTop||0;
    tip.style.width=Math.min(350,w-24)+'px';tip.style.maxHeight=Math.max(100,h-24)+'px';
    const height=tip.getBoundingClientRect().height;
    const top=rect.bottom+height+12<y+h?rect.bottom+9:rect.top-height-9;
    tip.style.top=Math.max(y+12,Math.min(top,y+h-height-12))+'px';
    tip.style.left=Math.max(x+12,Math.min(rect.left+rect.width/2-(tip.offsetWidth/2),x+w-tip.offsetWidth-12))+'px';
  }
  function open(word,item){
    if(active===word&&!tip.hidden){close();return;}close();active=word;
    heading.textContent=item.surface;ipa.textContent=item.detail.ipa;brief.textContent=item.detail.pos+' '+item.detail.common;
    form.textContent=item.detail.form||'';form.hidden=!item.detail.form;
    context.replaceChildren(make('strong','','本句意思　'),document.createTextNode(item.detail.context));
    phrase.hidden=!item.detail.phrase;
    phrase.replaceChildren();if(item.detail.phrase)phrase.append(make('strong','','搭配　'),document.createTextNode(item.detail.phrase.text+'：'+item.detail.phrase.meaning));
    word.setAttribute('aria-expanded','true');openedX=scrollX;openedY=scrollY;tip.hidden=false;tip.scrollTop=0;position();
  }
  closeButton.addEventListener('click',()=>close(true));
  document.addEventListener('prediction-version-change',()=>close());
  document.addEventListener('pointerdown',e=>{if(!tip.contains(e.target)&&!e.target.closest('.prediction-word'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true);});
  document.addEventListener('scroll',e=>{if(!tip.contains(e.target)&&(scrollX!==openedX||scrollY!==openedY))close();},{capture:true,passive:true});
  window.addEventListener('resize',position);window.visualViewport?.addEventListener('resize',position);
  window.addEventListener('pagehide',()=>close());
  async function initialize(){
    const response=await fetch(new URL('wordtips.json',base));if(!response.ok)throw Error('释义文件加载失败');const data=await response.json();
    if(location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,'')!==data.route)throw Error('释义页面不匹配');
    const elements=data.blocks.map(b=>document.getElementById(b.id));
    data.blocks.forEach((block,i)=>{
      if(!elements[i]||elements[i].textContent!==block.text)throw Error('释义与原文不一致');
      let previous=0;block.items.forEach(item=>{if(item.start<previous||block.text.slice(item.start,item.end)!==item.surface||!item.detail.ipa||!item.detail.context)throw Error('词条位置或内容不完整');previous=item.end;});
    });
    let count=0;
    data.blocks.forEach((block,i)=>{
      const fragment=document.createDocumentFragment();let offset=0;
      for(const item of block.items){
        fragment.append(document.createTextNode(block.text.slice(offset,item.start)));
        const span=make('span','prediction-word',item.surface);span.tabIndex=0;span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');span.setAttribute('aria-controls',tip.id);span.setAttribute('aria-expanded','false');span.setAttribute('aria-label',item.surface+'，查看释义');span.dataset.wordId=item.id;
        span.addEventListener('click',()=>open(span,item));span.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();open(span,item);}});fragment.append(span);offset=item.end;count++;
      }
      fragment.append(document.createTextNode(block.text.slice(offset)));elements[i].replaceChildren(fragment);
      if(elements[i].textContent!==block.text)throw Error('点词处理改变原文');
    });
    const hint=make('p','prediction-word-hint','轻点带虚线的英文词语，查看音标与本句意思。');page.querySelector('.hero').after(hint);
    page.dataset.wordtips='ready';page.dataset.wordtipCount=String(count);
  }
  initialize().catch(error=>{page.dataset.studyState='error';const message=make('p','prediction-study-error','释义暂时不可用，请刷新后重试。');message.setAttribute('role','alert');page.querySelector('.hero').after(message);console.error(error);});
})();
