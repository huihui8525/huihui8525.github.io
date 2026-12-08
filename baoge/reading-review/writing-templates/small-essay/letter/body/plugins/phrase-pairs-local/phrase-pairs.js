/* Exact English expression -> existing audio control; translations are scope-limited. */
(() => {
 'use strict';
 const script=document.currentScript,main=document.querySelector('main');
 const path=location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,'');
 const ignored='button,audio,script,style,.w2-audio-panel,.writing-audio-panel,.plugin-phrase-cn';
 function sourceMap(element){
  const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT),chars=[];let node;
  while(node=walker.nextNode()){if(node.parentElement.closest(ignored))continue;for(let i=0;i<node.data.length;i++)chars.push({ch:node.data[i],node,offset:i+1});}
  let text='';const positions=[];
  for(let i=0;i<chars.length;i++){if(/\s/.test(chars[i].ch)){let j=i;while(j+1<chars.length&&/\s/.test(chars[j+1].ch))j++;if(text&&j+1<chars.length){text+=' ';positions.push(chars[j]);}i=j;}else{text+=chars[i].ch;positions.push(chars[i]);}}
  return {text,positions};
 }
 function waitReady(){return new Promise((resolve,reject)=>{
  const finish=()=>{const ready=main.dataset.letterCompact;if(!['ready','error'].includes(ready))return;observer.disconnect();clearTimeout(timer);ready==='ready'?resolve():reject(Error('原点词或紧凑版未就绪'));};
  const observer=new MutationObserver(finish);observer.observe(main,{attributes:true,attributeFilter:['data-letter-compact']});
  const timer=setTimeout(()=>{observer.disconnect();reject(Error('等待原页面初始化超时'));},20000);finish();
 });}
 async function init(){
  const response=await fetch(new URL('layout.json'+new URL(script.src).search,script.src));if(!response.ok)throw Error('短语对应清单加载失败');
  const data=await response.json(),page=data.pages[path];if(!page)throw Error('页面不在授权范围');await waitReady();
  const buttonMap=new Map([...main.querySelectorAll('.w2-audio-button')].map(b=>[b.dataset.audioItem,b]));
  const resolved=page.groups.map(group=>{
   const candidates=[...main.querySelectorAll(group.selector)],indexed=candidates[group.index];
   const exact=candidates.filter(e=>!e.matches('.small-word')&&sourceMap(e).text===group.text);
   const el=indexed&&sourceMap(indexed).text===group.text?indexed:exact.length===1?exact[0]:null;
   if(!el||sourceMap(el).text!==group.text)throw Error('原文位置不匹配：'+group.selector+' '+group.index);
   for(const item of group.items){const button=buttonMap.get(item.id);if(!button||button.dataset.audioSrc!==item.audioSrc||button.dataset.spokenText!==item.spoken||group.text.slice(item.start,item.end)!==item.display)throw Error('音频对应错误：'+item.id);}
   return {group,el};
  });
  const total=page.groups.reduce((n,g)=>n+g.items.length,0);if(total!==buttonMap.size)throw Error('发音按钮范围不完整');
  // Keep original buttons and event handlers; remove the old shared button trays afterwards.
  for(const {group,el} of resolved){
   const map=sourceMap(el);
   for(const item of [...group.items].sort((a,b)=>b.end-a.end)){
    const pos=map.positions[item.end-1],button=buttonMap.get(item.id),rest=pos.node.splitText(pos.offset);
    rest.parentNode.insertBefore(button,rest);
    const word=button.closest('.small-word');
    if(word){if(sourceMap(word).text&&!item.display.endsWith(sourceMap(word).text))throw Error('按钮落入词语中间');word.after(button);}
    button.classList.add('plugin-inline-audio');button.dataset.preciseDisplay=item.display;button.dataset.preciseGroup=group.selector+'|'+group.index;
   }
   if(sourceMap(el).text!==group.text)throw Error('重定位改变原文');
  }
  main.querySelectorAll('.small-audio-row').forEach(row=>{if(!row.querySelector('button'))row.remove();});
  // Convert only the approved material lists and five response pairs to bilingual rows.
  for(const {group,el} of resolved){
   if(!group.pairs)continue;
   const map=sourceMap(el),itemMap=new Map(group.items.map(r=>[r.id,r])),pairs=[];
   const label=el.querySelector(':scope > strong');if(!label)throw Error('素材分组标题缺失');
   for(const pair of [...group.pairs].reverse()){
    const first=itemMap.get(pair.ids[0]),lastButton=buttonMap.get(pair.ids.at(-1)),pos=map.positions[first.start];
    const range=document.createRange();range.setStart(pos.node,pos.offset-1);range.setEndAfter(lastButton);
    const fragment=range.extractContents();
    const row=document.createElement('span');row.className='plugin-phrase-pair';row.setAttribute('role','listitem');row.dataset.phraseIds=pair.ids.join(' ');
    const en=document.createElement('span');en.className='plugin-phrase-en';en.append(fragment);
    if(sourceMap(en).text!==pair.english)throw Error('短语分行不匹配：'+pair.english);
    const cn=document.createElement('span');cn.className='letter-cn plugin-phrase-cn';cn.lang='zh-CN';cn.textContent=pair.chinese;
    row.append(en,cn);pairs.unshift(row);
   }
   label.remove();
   if(/[A-Za-z\u4e00-\u9fff]/.test(sourceMap(el).text))throw Error('素材有未覆盖内容');
   const remainingAudio=[...el.querySelectorAll('audio,.w2-audio-panel')].filter(e=>!e.parentElement.closest('.w2-audio-panel'));
   const list=document.createElement('span');list.className='plugin-phrase-list';list.setAttribute('role','list');for(const pair of pairs)list.append(pair,'\n');
   el.replaceChildren(label,list,...remainingAudio);el.classList.add('plugin-translated-material');
  }
  // Range extraction can leave empty boundary spans; no empty focusable words may remain.
  main.querySelectorAll('.small-word').forEach(e=>{if(!e.textContent)e.remove();});
  // Keep the final word and its control together when a long phrase wraps on a phone.
  main.querySelectorAll('.plugin-phrase-en .w2-audio-button').forEach(button=>{
   let previous=button.previousSibling;
   while(previous&&previous.nodeType===Node.TEXT_NODE&&!previous.textContent.trim())previous=previous.previousSibling;
   if(previous?.nodeType===Node.ELEMENT_NODE&&previous.matches('.small-word')){
    const tail=document.createElement('span');tail.className='plugin-audio-tail';previous.before(tail);tail.append(previous,button);
   }
  });
  main.dataset.pluginPhrases='ready';main.dataset.pluginPhrasesVersion=data.version;main.dataset.preciseAudioCount=String(total);
 }
 init().catch(e=>{main.dataset.pluginPhrases='error';console.error('Plugin phrases:',e.message);});
})();
