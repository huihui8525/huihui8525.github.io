/* Each writing type owns its displayed text and paragraph audio mapping. */
const requestedType=new URLSearchParams(location.search).get('type');
const templateType=['cartoon','material'].includes(requestedType)?requestedType:'chart';
const DATA_URL='/baoge/reading-review/writing-templates/universal-templates/'+(templateType==='chart'?'content':templateType)+'.json';
const players=[];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data;
function stopOthers(current){for(const player of players){if(player!==current){player.pause();player.currentTime=0;}}}
function englishHTML(block){
  if(block.wordEntries){
    let cursor=0;
    const parts=block.wordEntries.map((item,index)=>{
      if(item.start<cursor||block.displayText.slice(item.start,item.end)!==item.surface)throw Error('word alignment');
      const before=plainEnglish(block.displayText.slice(cursor,item.start));cursor=item.end;
      return before+`<button class="word" data-tip="${index}" data-block="${escapeHTML(block.id)}" aria-label="查看 ${escapeHTML(item.surface)} 的意思">${escapeHTML(item.surface)}</button>`;
    });
    return parts.join('')+plainEnglish(block.displayText.slice(cursor));
  }
  return block.displayText.split(/(【[^】]+】|[A-Za-z]+(?:'[A-Za-z]+)?)/g).map(t=>t.startsWith('【')?`<span class="placeholder">${escapeHTML(t)}</span>`:block.wordTips&&/^[A-Za-z]+(?:'[A-Za-z]+)?$/.test(t)?`<button class="word" data-word="${t.toLowerCase()}" aria-label="查看 ${t} 的意思">${escapeHTML(t)}</button>`:escapeHTML(t)).join('');
}
function plainEnglish(text){return text.split(/(【[^】]+】|\bX\b)/g).map(t=>t.startsWith('【')||t==='X'?`<span class="placeholder">${escapeHTML(t)}</span>`:escapeHTML(t)).join('');}

function translationHTML(text){return escapeHTML(text).replace(/图表主题|变量一|变量二|起点数值|起始年份|终点数值|结束年份|获益A|获益B|获益C|相关设施或服务|重视内容|最高项|最低项|数值或比例|话语一|话语二|正面主题|\b[QT]\b/g,t=>`<span class="placeholder">【${t}】</span>`);}
function showTip(item,label){if(!item)return;document.getElementById('word-title').textContent=label;document.getElementById('word-meaning').textContent=item.meaning;document.getElementById('word-memory').textContent=item.memory;document.getElementById('word-dialog').showModal();}
function showWord(key,label){showTip(data.words[key],label);}

function render(){
  document.getElementById('instruction-list').innerHTML=data.instructions.map(t=>`<li>${escapeHTML(t.replace(/^\d+、/,''))}</li>`).join('');
  const stack=document.getElementById('template-blocks');if(!stack)return;
  for(const b of document.querySelectorAll('[data-template-type]')){const active=b.dataset.templateType===templateType;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
  if(data.intro){document.title=data.title;document.getElementById('topic-title').textContent=data.title;document.getElementById('topic-intro').textContent=data.intro;}
  if(data.notes){document.getElementById('fill-notes').innerHTML='<strong>填写时这样检查</strong>'+data.notes.map(t=>`<p>${escapeHTML(t)}</p>`).join('')+(data.dimensions?`<table class="dimension-table"><caption>研究句的三个维度</caption><thead><tr><th scope="col">对象</th><th scope="col">对应表达</th></tr></thead><tbody>${data.dimensions.map(d=>`<tr><th scope="row">${escapeHTML(d.subject)}</th><td>${d.items.map(t=>escapeHTML(t)).join('<br>')}</td></tr>`).join('')}</tbody></table>`:'');}
  const subtitles={dynamic:'描述变化 · 可点击英文查义',policy:'版本一 · 与下一版二选一',technology:'版本二 · 与上一版二选一',conclusion:'总结与评论',static:'静态图使用这一段替换第一段 · 可点词查义'};
  const labels=['1','2A','2B','3','替'];
  stack.innerHTML=data.blocks.map((b,i)=>`<section class="template-card" id="${b.id}"><div class="card-title"><span class="num">${escapeHTML(b.number||labels[i])}</span><div><h3>${escapeHTML(b.title)}</h3><small>${escapeHTML(b.subtitle||subtitles[b.id]||'')}</small></div></div><p class="paragraph" lang="en">${englishHTML(b)}</p><div class="audio-panel"><span class="audio-label">${escapeHTML(b.title)} · 领读</span>${b.audioSrc?`<audio controls preload="auto" src="${escapeHTML(b.audioSrc)}" aria-label="${escapeHTML(b.title)}领读"></audio><button class="replay" data-replay="${b.id}">重播</button>`:'<span class="audio-pending">领读准备中</span>'}</div></section>`).join('');
  document.getElementById('translations').innerHTML=data.blocks.map(b=>`<div class="translation-item"><h3>${escapeHTML(b.title)}</h3><p>${translationHTML(b.translation)}</p></div>`).join('');
  for(const el of stack.querySelectorAll('audio')){players.push(el);el.load();el.addEventListener('play',()=>stopOthers(el));}
  for(const b of stack.querySelectorAll('[data-word]'))b.addEventListener('click',()=>showWord(b.dataset.word,b.textContent));
  for(const b of stack.querySelectorAll('[data-tip]'))b.addEventListener('click',()=>showTip(data.blocks.find(block=>block.id===b.dataset.block).wordEntries[Number(b.dataset.tip)],b.textContent));
  for(const b of stack.querySelectorAll('[data-replay]'))b.addEventListener('click',async()=>{const a=document.querySelector(`#${b.dataset.replay} audio`);stopOthers(a);a.currentTime=0;try{await a.play();}catch(e){document.getElementById('play-status').textContent='播放未开始，请点击播放器重试。';}});
}
document.querySelectorAll('[data-instructions]').forEach(b=>b.addEventListener('click',()=>document.getElementById('instructions').showModal()));
document.querySelectorAll('[data-template-type]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.templateType!==templateType)location.search=b.dataset.templateType==='chart'?'':'?type='+b.dataset.templateType;}));
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
window.addEventListener('pagehide',()=>stopOthers(null));
fetch(DATA_URL,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('content load');return r.json();}).then(d=>{data=d;render();}).catch(()=>{const x=document.getElementById('template-blocks');if(x)x.textContent='内容暂未加载，请刷新页面重试。';});
