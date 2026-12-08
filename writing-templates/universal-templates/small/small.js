'use strict';
const tips=new Map();
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function plain(text){return text.split(/(\b(?:X|Y|Z|A|B|C|ABC|sdlpt|tfds)\b|动词ed|\bn\b)/g).map(x=>/^(?:X|Y|Z|A|B|C|ABC|sdlpt|tfds|动词ed|n)$/.test(x)?`<span class="placeholder">${escapeHTML(x)}</span>`:escapeHTML(x).replace(/([\u3400-\u9fff][\u3400-\u9fff\u3000-\u303f\uff00-\uffef /—·+：]*)/g,'<span class="zh-inline">$1</span>')).join('');}
function text(value){
 if(typeof value==='string')return plain(value);
 if(!value)return '';
 let cursor=0;const output=[];
 for(const item of value.entries){
  if(item.start<cursor||value.text.slice(item.start,item.end)!==item.surface)throw new Error('Word alignment error');
  tips.set(item.id,{...item,context:value.text});output.push(plain(value.text.slice(cursor,item.start)));
  output.push(`<button type="button" class="word" data-tip="${escapeHTML(item.id)}" aria-label="查看 ${escapeHTML(item.surface)} 的意思">${escapeHTML(item.surface)}</button>`);cursor=item.end;
 }
 output.push(plain(value.text.slice(cursor)));return output.join('');
}
function items(group){return `<div class="small-card">${group.items.map(item=>item.kind==='heading'?`<h3 class="item-heading">${text(item.text)}</h3>`:`<p class="source-line ${escapeHTML(item.kind)}" data-source-line="${escapeHTML(item.id)}">${text(item.text)}</p>${item.translation?.text?`<p class="paired-translation">${text(item.translation)}</p>`:''}`).join('')}</div>`;}
function section(group){return `<section id="${escapeHTML(group.id)}" class="small-section"><h2 class="section-label">${text(group.title)}</h2>${group.subtitle?.text?`<p class="section-subtitle">${text(group.subtitle)}</p>`:''}${items(group)}</section>`;}
function quickNav(links){return `<nav class="quick-nav" aria-label="段落导航">${links.map(([id,label])=>`<button data-jump="${id}">${label}</button>`).join('')}</nav>`;}
function pluginGrid(data,fromNotice=false){return `<div class="plugin-grid" aria-label="正文插件">${data.letter.plugins.map(p=>`<button data-plugin="${p.id}" ${fromNotice?'data-from-notice="true"':''}>${text(p.title)}</button>`).join('')}${data.pendingPlugins.map(p=>`<button disabled>${text(p.label)}<small>待补充</small></button>`).join('')}</div>`;}
function overview(data){return `<details class="overview" id="overview"><summary>文体与使用方法</summary><div class="overview-inner"><p>先确定文体，再根据题干任务选择开头、正文插件和结尾。带点状下划线的英文都可以点击查看意思。</p><p>${text(data.overview.range)}</p><table><thead><tr><th>文体</th><th>考查次数</th><th>占比</th></tr></thead><tbody>${data.overview.types.map(t=>`<tr><td>${text(t.name)}<span class="distribution-english">${text(t.english)}</span></td><td>${escapeHTML(t.count)}</td><td>${escapeHTML(t.percent)}</td></tr>`).join('')}</tbody></table></div></details>`;}
function render(data){
 const letter=data.letter,n=data.notice;
 document.getElementById('small-content').innerHTML=overview(data)+
 `<div class="small-panel" data-panel="letter">${quickNav([['opening','第一段'],['body-plugins','第二段'],['ending','第三段'],['format','称呼落款']])}${section(letter.opening)}<section id="body-plugins" class="small-section"><h2 class="section-label">第二段 · 正文插件</h2><p class="section-subtitle">按题干任务选择，点击按钮展开对应表达。</p>${pluginGrid(data)}<div id="letter-plugin-slot"><div id="shared-plugin-list">${letter.plugins.map(p=>`<details class="plugin-detail" id="plugin-${p.id}"><summary>${text(p.title)}</summary><div class="plugin-inner">${p.subtitle?.text?`<p class="plugin-hint">${text(p.subtitle)}</p>`:''}${items(p)}</div></details>`).join('')}</div></div></section>${section(letter.ending)}${section(letter.format)}</div>`+
 `<div class="small-panel" data-panel="notice" hidden>${quickNav([['notice-opening','第一段'],['notice-body','第二段'],['notice-ending','第三段'],['notice-format','格式']])}${section(n.format)}${section(n.opening)}<section id="notice-body" class="small-section"><h2 class="section-label">${text(n.body.title)}</h2>${items(n.body)}${pluginGrid(data,true)}<div id="notice-plugin-slot"></div></section>${section(n.ending)}<details class="overview"><summary>通知题型 · 真题任务复盘</summary><div class="overview-inner"><p>${text(n.historyNote)}</p><table class="history-table"><thead><tr><th>年份</th><th>题干核心任务</th><th>对应插件</th></tr></thead><tbody>${n.history.map(r=>`<tr><td>${escapeHTML(r.year)}</td><td>${text(r.task)}</td><td>${text(r.plugin)}</td></tr>`).join('')}</tbody></table></div></details></div>`+
 data.pendingTypes.map(t=>`<div class="small-panel" data-panel="${t.id}" hidden><section class="pending-card"><span class="pending-badge">完整模板待补充</span><h2>${text(t.title)}</h2><p>${text(t.english)}</p><div class="pending-outline"><span class="phrase-label">记忆提纲</span><p>${text(t.outline)}</p></div></section></div>`).join('');
 document.getElementById('load-status').textContent='';
 switchType(new URLSearchParams(location.search).get('type')||'letter',false);
}
function switchType(type,updateURL=true){
 if(!['letter','notice','minutes','memo'].includes(type))type='letter';
 document.querySelectorAll('[data-panel]').forEach(el=>el.hidden=el.dataset.panel!==type);
 document.querySelectorAll('[data-type]').forEach(button=>{const selected=button.dataset.type===type;button.classList.toggle('active',selected);if(selected)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');});
 const shared=document.getElementById('shared-plugin-list'),slot=document.getElementById(type==='notice'?'notice-plugin-slot':'letter-plugin-slot');if(shared&&slot&&shared.parentElement!==slot)slot.append(shared);
 if(updateURL){const url=new URL(location.href);if(type==='letter')url.searchParams.delete('type');else url.searchParams.set('type',type);url.hash='';history.replaceState(null,'',url);}
}
const dialog=document.getElementById('small-word-dialog');let opener=null;
function showTip(id,button){
 const tip=tips.get(id);if(!tip)return;
 opener=button;document.getElementById('small-word-title').textContent=tip.surface;document.getElementById('small-word-meaning').textContent=tip.meaning;
 document.getElementById('small-phrase').hidden=!tip.phrase;document.getElementById('small-phrase-en').textContent=tip.phrase||'';document.getElementById('small-phrase-zh').textContent=tip.phraseMeaning||'';
 document.getElementById('small-word-context').textContent=tip.context;dialog.showModal();
}
document.addEventListener('click',event=>{
 const tip=event.target.closest('[data-tip]');if(tip){showTip(tip.dataset.tip,tip);return;}
 const tab=event.target.closest('[data-type]');if(tab){switchType(tab.dataset.type);window.scrollTo({top:0,behavior:'auto'});return;}
 const jump=event.target.closest('[data-jump]');if(jump){document.getElementById(jump.dataset.jump)?.scrollIntoView({behavior:'auto',block:'start'});return;}
 const plugin=event.target.closest('[data-plugin]');if(plugin){const target=document.getElementById('plugin-'+plugin.dataset.plugin);target.open=true;target.scrollIntoView({behavior:'auto',block:'start'});return;}
 if(event.target.closest('[data-close]'))dialog.close();
});
dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
window.addEventListener('popstate',()=>switchType(new URLSearchParams(location.search).get('type')||'letter',false));
fetch('./content.json?v=20261106-small-local1',{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error('Content load failed');return response.json();}).then(render).catch(()=>{document.getElementById('load-status').innerHTML='内容暂未加载，请刷新页面重试。';});
