import {createContentLoader} from './content-loader.fast1.mjs';
const loader=createContentLoader({indexUrl:"./data/index.242745f97b31.json"});
import {KEY,restorePreviousSession,wrongPool,readState,recordFor,judge,align,explainDiff,applyAnswer,chooseMixed,createSession,enqueueRetest,summary,prepareNavigation,checkpointSession,moveSession,unansweredCount} from './core.full-tracks1.mjs';
import {mixedKey,ensureMixedCycle,cycleForRef,mixedProgress,nextMixedRound,activateMixedRound,rememberMixedSession,finishMixedRound,restartMixedCycle,migrateMixedSessions,pendingMixedTransition} from './mixed-rounds.mixed-auto2.mjs';
const $ = sel => document.querySelector(sel);
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={sound:'M4 9h4l5-4v14l-5-4H4zm12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',arrow:'M5 12h14m-6-6 6 6-6 6',back:'m14 6-6 6 6 6',check:'m5 12 4 4L19 6',book:'M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-2H4zm16 0h-4a3 3 0 0 0-3 3m7-3v15h-3a4 4 0 0 0-4 2',shuffle:'m4 5 3 0c5 0 5 14 10 14h3m-4-4 4 4-4 4M4 19h3c2 0 3-2 4-4m3-6c1-2 2-4 4-4h2m-4-4 4 4-4 4',leaf:'M19 4C5 3 3 10 6 16s14 3 13-12ZM6 18l9-10',flag:'M5 21V4m0 0c5-4 8 4 14 0v10c-6 4-9-4-14 0',search:'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 6 6',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',clock:'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',close:'m6 6 12 12M6 18 18 6',grid:'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z'};
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.book}"/></svg>`;
let storage;try{storage=window.localStorage;}catch{}
const loaded=readState(storage||{getItem(){throw Error('storage unavailable');}});let state=loaded.state,warning=loaded.warning||'',data,words,route='',wrongTab='pending',search='',filter='all',lastResult=null,toastTimer;
let chapterId='',listChapter='all',mixChapter='',listLimit=60;
const chapterOptions=(selected,all=false)=>`${all?'<option value="all">全部章节</option>':''}${data.chapters.map(c=>`<option value="${c.id}" ${selected===c.id?'selected':''}>${esc(c.title)} · ${c.ids.length}词</option>`).join('')}`;
function save(){if(!ready)return;state.ui={sequenceTrack,mixTrack,listTrack,wrongTrack,sequenceCategory,mixedCategory};checkpointSession(state.session);rememberSequence();rememberMixedSession(state);try{if(!storage)throw Error('storage unavailable');storage.setItem(KEY,JSON.stringify(state));}catch{warning='当前浏览器无法保存记录；关闭页面后，本次进度可能丢失。';showStorageWarning();}}
function showStorageWarning(){if(warning&&!$('#storage-warning')){const el=document.createElement('div');el.id='storage-warning';el.className='storage-warning';el.setAttribute('role','status');el.textContent=warning;$('#app').prepend(el);}}
function toast(text){clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').classList.add('visible');toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2500);}
function go(hash){if(location.hash===hash){render();window.scrollTo(0,0);}else location.hash=hash;}
const allIds=()=>data.words.map(w=>w.id);
const rec=id=>state.records[id];
const isPracticed=id=>(rec(id)?.attempts||0)>0;
const isPending=id=>rec(id)?.marked&&!rec(id)?.mastered;
const dueIds=()=>allIds().filter(id=>isPending(id)&&rec(id).dueAt<=Date.now());
function status(id){const r=rec(id);return r?.mastered?['已掌握','']:r?.marked?['待巩固','pending']:r?.attempts?['已练习','']:['待练习','new'];}
function back(label='单词本首页',target='#home'){return `<div class="page-top"><a class="back-link" href="${target}">${icon('back',17)}${label}</a><span class="eyebrow">作文单词本</span></div>`;}
const tag=id=>{const [name,cls]=status(id);return `<span class="state-tag ${cls}">${name}</span>`;};
function renderReady(){
  clearRoundCountdown();stopAudio();
  route=location.hash.slice(1)||'home';
  document.title=`${({home:'作文单词本',levels:'顺序闯关',mix:'混合闯关',wrong:'我的错词',all:'全部单词',practice:'拼写练习',result:'本轮回顾'})[route]||'单词详情'} · 八哥27考研`;
  if(route==='home')home();else if(route==='levels')levels();else if(route==='mix')mix();else if(route==='wrong')wrong();else if(route==='all')all();else if(route==='practice')practice();else if(route==='result')result();else if(route.startsWith('word/')){const parts=route.split('/');detailTrack=['sentence','phrase','all'].includes(parts[2])?parts[2]:detailTrack;detailFrom=parts[3]==='wrong'?'wrong':'all';detail(parts[1]);}else go('#home');
  showStorageWarning();
}
// Source-track controls for the isolated local sample.
const trackName=t=>t==='sentence'?'模板句单词':t==='phrase'?'配套短语单词':'全部来源';
const trackIds=t=>t==='all'?allIds():data.tracks.find(x=>x.id===t).ids;
const sourceLabels=w=>w.legacy?'之前练过的词':w.tracks.map(trackName).join(' · ');
const pickerLabel=s=>s.mixedRef||s.mixedReview?'返回分类 / 轮次':s.mode==='mixed'?'更换练习范围':s.mode==='wrong'?'返回错词本':'返回分类';
const categories=[{id:'chart',title:'图表原因分析'},{id:'cartoon',title:'漫画意义分析'},{id:'small',title:'小作文'}];
const categoryName=id=>categories.find(c=>c.id===id)?.title||categories[0].title;
const categoryIds=(track,category)=>data.scopes[`${track}:${category}`]?.ids||[];
let sequenceTrack=state.ui?.sequenceTrack||'sentence',mixTrack=state.ui?.mixTrack||'sentence',listTrack=state.ui?.listTrack||'all',wrongTrack=state.ui?.wrongTrack||'all',detailTrack='all';
let sequenceCategory=state.ui?.sequenceCategory||'chart',mixedCategory=state.ui?.mixedCategory||'chart';
function trackPicker(screen,selected,withAll=false){
  const list=withAll?[{id:'all',title:'全部来源',ids:allIds()},...data.tracks]:data.tracks;
  return `<div class="track-picker ${withAll?'compact-tracks':''}" role="group" aria-label="选择练习内容">${list.map(t=>`<button class="track-choice ${t.id===selected?'active':''}" data-action="track" data-screen="${screen}" data-id="${t.id}" aria-pressed="${t.id===selected}"><span class="track-icon">${icon(t.id==='phrase'?'grid':'book',21)}</span><span><strong>${t.title}</strong><small>${t.id==='all'?'合并查看，单词不重复':t.id==='sentence'?'只练模板句中的实词':'单独练配套表达中的实词'}</small></span><span class="track-check" aria-hidden="true">${t.id===selected?'✓':''}</span></button>`).join('')}</div>`;
}
function categoryPicker(screen,selected){
  return `<section class="category-picker" aria-label="选择章节"><h2>选择章节</h2><div class="category-options">${categories.map(c=>`<button class="category-choice ${selected===c.id?'active':''}" data-action="category" data-screen="${screen}" data-id="${c.id}" aria-pressed="${selected===c.id}">${c.title}</button>`).join('')}</div></section>`;
}
const sequenceKey=(track,category)=>`${category}:${track}`;
function rememberSequence(){
  const s=state.session;
  if(s?.mode==='sequence'&&(s.inlineSequence||s.flatSequence)){
    state.sequenceSessions||={};
    state.sequenceSessions[sequenceKey(s.track,s.category||'chart')]=s;
  }
}
function activateSequence(){
  const ids=categoryIds(sequenceTrack,sequenceCategory);
  if(!ids.length)return false;
  checkpointSession(state.session);rememberSequence();
  if(state.session&&!state.session.inlineSequence&&!state.session.flatSequence)state.pausedPractice=state.session;
  const key=sequenceKey(sequenceTrack,sequenceCategory);
  const cached=state.sequenceSessions?.[key];
  if(cached){state.session=cached;}
  else{
    state.session=createSession(ids,{mode:'sequence',title:`${categoryName(sequenceCategory)} · ${trackName(sequenceTrack)}`});
  }
  Object.assign(state.session,{track:sequenceTrack,category:sequenceCategory,inlineSequence:true,contexts:contextsFor(ids,sequenceTrack,sequenceCategory)});
  prepareNavigation(state.session);save();return true;
}
function sequenceHeader(){
  return `${back()}<section class="sequence-controls" id="sequence-controls" tabindex="-1"><div class="sequence-heading"><h1>顺序闯关</h1></div>${trackPicker('sequence',sequenceTrack)}${categoryPicker('sequence',sequenceCategory)}</section>`;
}
function contextsFor(ids,track,category){
  const result={};
  for(const id of ids){
    const unit=category&&data.levels.find(l=>(l.category||'chart')===category&&l.track===track&&l.ids.includes(id));
    const context=unit?.contexts[id]||words[id]?.templateContexts?.[track]||rec(id)?.lastContext||words[id]?.templateSentence;if(context)result[id]=context;
  }
  return result;
}

function home(){
  const s=state.session,pending=wrongPool(data,state).filter(isPending).length;
  const sessionHeading=s&&(s.legacySession||!s.track)?s.title:['sequence','mixed'].includes(s?.mode)?categoryName(s.category):s?.title;
  const sessionProgress=s?`${s.mode==='mixed'?'混合 · ':''}${trackName(s.track)} · 已练 ${s.results.filter(r=>r.kind==='first').length}/${s.original.length} 词`:'';
  $('#app').innerHTML=`<section class="simple-home">
    <header class="home-heading"><p>作文单词本</p><h1>把会背的，变成会写的。</h1></header>
    ${s?`<section class="home-continue" aria-label="上次练习进度"><div><strong>${esc(sessionHeading)}</strong><small>${esc(sessionProgress)}</small></div><button class="button" data-action="resume">继续练习 ${icon('arrow',16)}</button></section>`:''}
    <nav class="home-modes" aria-label="选择练习方式">
      <button class="home-mode home-mode-primary" data-action="sequence"><span>${icon('book',21)}顺序闯关</span>${icon('arrow',19)}</button>
      <a class="home-mode" href="#mix"><span>${icon('shuffle',21)}混合闯关</span>${icon('arrow',19)}</a>
      <a class="home-mode" href="#wrong"><span>${icon('flag',21)}我的错词${pending?`<b class="home-wrong-count">${pending}</b>`:''}</span>${icon('arrow',19)}</a>
    </nav>
    ${state.pausedPractice?`<button class="home-paused text-link" data-action="resume-paused">继续另一轮：${esc(state.pausedPractice.title)} ${icon('arrow',15)}</button>`:''}
    <a class="home-all" href="#all">查看全部单词 ${icon('arrow',16)}</a>
  </section>`;
}
function openLevels(){
  const s=state.session;
  const input=$('#answer');if(input&&s)s.draft=input.value;
  const track=s?.track||(lastResult||state.history[0])?.track;
  if(track&&track!=='all'){sequenceTrack=track;mixTrack=track;}
  sequenceCategory=s?.category||(lastResult||state.history[0])?.category||sequenceCategory;mixedCategory=s?.category||mixedCategory;
  save();
  const r=s||lastResult||state.history[0];
  if(r?.mixedRef||r?.mixedReview||r?.mode==='mixed'){mixTrack=r.track;mixedCategory=r.category;save();go('#mix');}
  else go(s?.mode==='wrong'?'#wrong':'#levels');
}
function levels(){
  const ids=categoryIds(sequenceTrack,sequenceCategory);
  const key=sequenceKey(sequenceTrack,sequenceCategory),s=state.session;
  const cached=s?.mode==='sequence'&&s.track===sequenceTrack&&(s.category||'chart')===sequenceCategory?s:state.sequenceSessions?.[key];
  const done=cached?.results.filter(r=>r.kind==='first').length||0;
  $('#app').innerHTML=`<div class="sequence-setup">${sequenceHeader()}<div class="sequence-start"><p>${ids.length?`${ids.length} 个词${cached?` · 已练 ${done} 个`:''}`:'这类内容尚未收录'}</p><button class="button wide" data-action="start-sequence" ${ids.length?'':'disabled'}>开始顺序闯关 ${icon('arrow',18)}</button>${cached?'<small>保留上次进度</small>':''}</div></div>`;
}
function resume(){return `<div class="resume-strip"><span>还有一轮「${esc(state.session.title)}」没练完</span><button class="text-link" data-action="resume">继续练 ${icon('arrow',15)}</button></div>`;}
function mix(){
  const ids=categoryIds(mixTrack,mixedCategory),cycle=ids.length?ensureMixedCycle(state,ids,mixTrack,mixedCategory):null;
  let panel='';
  if(cycle){
    const key=mixedKey(mixTrack,mixedCategory),p=mixedProgress(cycle),next=nextMixedRound(cycle);
    state.mixedSelections||={};
    let index=state.mixedSelections[key];
    if(!Number.isInteger(index)||!cycle.rounds[index])index=next<0?0:next;
    state.mixedSelections[key]=index;
    const r=cycle.rounds[index],cached=r.result?r.replaySession:r.session;
    const status=round=>round.result?'已完成':round.session?'进行中':'未开始';
    panel=`<section class="mixed-round-panel" aria-label="混合轮次"><div class="mixed-overview"><strong>共 ${p.total} 词 · ${p.rounds} 轮</strong><span>第 ${cycle.number} 遍</span></div><p class="mixed-coverage">本遍已练 ${p.attempted} / ${p.total} 词 · 还剩 ${p.remaining} 词</p><label class="mixed-round-label" for="mixed-round-select">选择轮次</label><select id="mixed-round-select" class="mixed-round-select">${cycle.rounds.map((round,i)=>`<option value="${i}" ${index===i?'selected':''}>第 ${i+1} / ${p.rounds} 轮 · ${round.ids.length} 词 · ${status(round)}</option>`).join('')}</select><button class="button wide" data-action="start-mix">${r.result?(cached?'继续复习':'复习'):(cached?'继续':'开始')}第 ${index+1} 轮 ${icon('arrow',17)}</button>${autoNextControl()}${r.reviewSession?'<button class="button secondary wide mixed-review-resume" data-action="resume-mixed-review">继续本轮错词复习</button>':''}<p class="mixed-note">${r.result?'已完成轮次可再次复习，不增加本遍进度。':'每轮最多10词，本遍各轮不重复。进度自动保存。'}</p>${p.finished?'<div class="mixed-complete"><strong>这一遍，全部练完了。</strong><button class="button secondary wide" data-action="restart-mix">重新打乱练一遍</button></div>':''}</section>`;
    save();
  }
  $('#app').innerHTML=`<div class="sequence-setup mixed-setup">${back()}<section class="sequence-controls"><div class="sequence-heading"><h1>混合闯关</h1></div>${trackPicker('mix',mixTrack)}${categoryPicker('mix',mixedCategory)}</section>${panel||'<div class="empty"><p>这类暂无可练习的单词。</p></div>'}</div>`;
}
function openMixedRound(cycle,index){
  save();
  const previous=state.session;
  if(previous&&!previous.mixedRef&&!previous.mixedReview&&!previous.inlineSequence&&!previous.flatSequence)state.pausedPractice=previous;
  const s=activateMixedRound(state,cycle,index);if(!s)return;
  mixTrack=cycle.track;mixedCategory=cycle.category;
  state.mixedSelections||={};state.mixedSelections[mixedKey(cycle.track,cycle.category)]=index;
  s.title=`${s.mixedRef.replay?'复习':'混合'} · ${categoryName(cycle.category)} · 第 ${index+1}/${cycle.rounds.length} 轮`;
  s.contexts={...contextsFor(s.original,s.track,s.category),...s.contexts};save();go('#practice');
}
function mixedSessionProgress(s){
  const ref=s.mixedRef||s.mixedReview,cycle=cycleForRef(state,ref);if(!cycle)return '';
  const p=mixedProgress(cycle);
  return `<p class="mixed-practice-progress">${s.mixedReview?'错词复习 · ':ref.replay?'已完成轮次复习 · ':''}第 ${cycle.number} 遍 · 本遍已练 ${p.attempted}/${p.total} 词 · 还剩 ${p.remaining} 词</p>`;
}
function mixedResultActions(r){
  const ref=r.mixedRef||r.mixedReview,cycle=cycleForRef(state,ref);if(!cycle)return '';
  const p=mixedProgress(cycle),next=nextMixedRound(cycle,ref.roundIndex);
  return `<p class="mixed-coverage">本遍已练 ${p.attempted}/${p.total} 词 · 还剩 ${p.remaining} 词</p><div class="result-actions mixed-result-actions">${next>=0?`<button class="button next-round-button" data-action="next-mixed-round">继续下一轮 · 第 ${next+1} 轮 ${icon('arrow',17)}</button>`:'<button class="button" data-action="restart-result-mix">重新打乱练一遍</button>'}${r.needs.length?'<button class="button secondary" data-action="retry-needs">巩固本轮错词</button>':''}</div><button class="button ghost wide" data-action="choose-levels">返回分类 / 轮次</button>`;
}
function wordRow(w,{wrong=false}={}){return `<button class="word-row" data-action="word" data-id="${w.id}"><span class="word-index">${String(w.sourceOrder).padStart(2,'0')}</span><span class="word-row-copy"><strong>${esc(w.displayWord||w.word)}</strong><small>${esc((w.templateContexts[route==='wrong'?wrongTrack:listTrack]||w.templateSentence).questionMeaning)}</small><span class="word-track-label">${sourceLabels(w)}</span>${wrong&&rec(w.id)?.lastWrong?`<span class="wrong-spelling">上次写成：${esc(rec(w.id).lastWrong)}</span>`:''}</span>${tag(w.id)}</button>`;}
function all(){
  $('#app').innerHTML=back()+`<section class="page-intro"><div class="eyebrow">查看全部单词</div><h1>每个词，都有来处。</h1><p>共 ${data.words.length} 个不重复词，同一个词可以有两类来源。</p></section>${trackPicker('list',listTrack,true)}<div class="filter-bar"><label class="search-box">${icon('search',18)}<input id="word-search" type="search" placeholder="搜索英文或汉语" aria-label="搜索英文或汉语" value="${esc(search)}"></label><select id="word-filter" class="filter-select" aria-label="按学习状态筛选"><option value="all" ${filter==='all'?'selected':''}>全部状态</option><option value="new" ${filter==='new'?'selected':''}>待练习</option><option value="pending" ${filter==='pending'?'selected':''}>待巩固</option><option value="mastered" ${filter==='mastered'?'selected':''}>已掌握</option></select></div><p class="list-note" id="list-count"></p><div id="word-results" class="word-list"></div><div id="list-more"></div>`;filterWords();
}
function filterWords(){
  const q=search.trim().toLowerCase();const list=data.words.filter(w=>(listTrack==='all'||w.tracks.includes(listTrack))&&(!q||`${w.word} ${w.meaning} ${Object.values(w.templateContexts).map(c=>c.questionMeaning).join(' ')}`.toLowerCase().includes(q))&&(listChapter==='all'||w.chapterIds.includes(listChapter))&&(filter==='all'||filter==='new'&&!isPracticed(w.id)&&!rec(w.id)?.marked||filter==='pending'&&isPending(w.id)||filter==='mastered'&&rec(w.id)?.mastered));
  $('#list-count').textContent=`共 ${list.length} 个词${list.length>listLimit?` · 已显示 ${listLimit} 个`:''}`;
  $('#word-results').innerHTML=list.length?list.slice(0,listLimit).map(w=>wordRow(w)).join(''):'<div class="empty"><h2>暂时没有找到</h2><p>换一个关键词，或选择全部章节、全部状态。</p></div>';
  $('#list-more').innerHTML=list.length>listLimit?'<button class="button secondary wide" data-action="more-words">继续查看后面的单词</button>':'';
}
function wrong(){
  const pool=wrongPool(data,state,wrongTrack),pending=pool.filter(isPending),done=pool.filter(id=>rec(id)?.marked&&rec(id)?.mastered),due=pending.filter(id=>rec(id).dueAt<=Date.now()),list=wrongTab==='pending'?pending:done;
  $('#app').innerHTML=back()+`<section class="page-intro"><div class="eyebrow">我的错词</div><h1>写错的，再练扎实。</h1><p>同一个词只保留一条，可按模板句或配套短语的语境复习。</p></section>${trackPicker('wrong',wrongTrack,true)}${state.session?.mode==='wrong'?resume():''}<div class="wrong-toolbar"><div class="tabs" role="tablist" aria-label="错词状态"><button class="tab ${wrongTab==='pending'?'active':''}" role="tab" aria-selected="${wrongTab==='pending'}" data-action="wrong-tab" data-id="pending">待巩固 ${pending.length}</button><button class="tab ${wrongTab==='mastered'?'active':''}" role="tab" aria-selected="${wrongTab==='mastered'}" data-action="wrong-tab" data-id="mastered">已掌握 ${done.length}</button></div>${list.length?`<button class="button" data-action="review">${icon('leaf',17)}复习这类错词 · ${Math.min(list.length,10)} 词</button>`:''}</div>${list.length?`<div class="word-list">${list.map(id=>wordRow(words[id],{wrong:true})).join('')}</div>`:`<div class="empty"><div class="empty-icon">${icon('leaf',31)}</div><h2>${wrongTab==='pending'?'这类暂时没有待巩固的词。':'掌握需要一点时间。'}</h2><p>拼错会自动加入；在三个不同日期独立拼对，才记为已掌握。</p><a class="button" href="#levels">去顺序闯关 ${icon('arrow',16)}</a></div>`}`;
}
function memory(w){return `<section class="memory-box"><h3>${icon('spark',16)}${esc(w.memoryLabel)}</h3><p>${esc(w.memory)}</p>${w.memoryVariants?.length?`<details class="other-memories"><summary>看看其他课内记法</summary>${w.memoryVariants.map(m=>`<p>${esc(m)}</p>`).join('')}</details>`:''}</section>${w.tip?`<p class="tip"><strong>拼写提醒</strong>　${esc(w.tip)}</p>`:''}`;}
function wordContext(w){
  if(route==='practice'||route==='levels')return state.session?.contexts?.[w.id]||w.templateSentence;
  return w.templateContexts[detailTrack]||rec(w.id)?.lastContext||w.templateSentence;
}
function highlightTarget(text,target,english=false){
  const value=String(text||''),needle=String(target||'');if(!needle)return esc(value);
  const inPlaceholder=i=>value.lastIndexOf('【',i)>value.lastIndexOf('】',i);
  const outsideExists=!english&&[...value.matchAll(new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))].some(m=>!inPlaceholder(m.index));
  let out='',cursor=0,index=value.toLowerCase().indexOf(needle.toLowerCase());
  while(index!==-1){
    const before=value[index-1]||'',after=value[index+needle.length]||'';
    if((!english&&(!outsideExists||!inPlaceholder(index)))||(english&&!/[a-z]/i.test(before)&&!/[a-z]/i.test(after))){
      out+=esc(value.slice(cursor,index))+`<mark class="sentence-target">${esc(value.slice(index,index+needle.length))}</mark>`;cursor=index+needle.length;
    }
    index=value.toLowerCase().indexOf(needle.toLowerCase(),index+needle.length);
  }
  return out+esc(value.slice(cursor));
}
function contextMeaning(w){return wordContext(w)?.questionMeaning||w.meaning;}
function practiceGroup(w){
  const t=wordContext(w);return `${trackName(t.track)} · ${data.levels.find(l=>l.id===t.unitId)?.group||'第二段'}`;
}
function contextWord(w){const t=wordContext(w)||{};return {...w,meaning:t.questionMeaning||w.meaning,pos:t.pos||w.pos,ipa:t.ipa??w.ipa,audioSrc:t.audioMismatch?'':w.audioSrc};}
const chineseSourceTitle=t=>String(t.title||'').replace(/[A-Za-z]+(?:[-'][A-Za-z]+)*/g,'').replace(/^[\s｜/·]+|[\s｜/·]+$/g,'');
function questionContext(w){
  const t=wordContext(w);if(!t)return '';
  if(t.kind==='word-card')return `<section class="template-context word-context" aria-label="课内词汇出处"><div class="context-caption">${icon('book',14)}<span>这个词的课内出处</span></div><p class="template-chinese">${esc(chineseSourceTitle(t))}</p><p class="context-position">本词按课内释义练习。</p></section>`;
  // Some original translations retain English (e.g. CD). Do not reveal the
  // answer through the Chinese clue; its exact original remains in feedback.
  let chinese=t.chinese,target=t.chineseTarget;
  const escaped=w.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const answerPattern=new RegExp('(?<![a-z])'+escaped+'(?![a-z])','gi');
  if(answerPattern.test(chinese)){answerPattern.lastIndex=0;const gloss=w.meaning.split(/[；;]/)[0];chinese=chinese.replace(answerPattern,gloss);if(target.toLowerCase()===w.word.toLowerCase())target=gloss;}
  const caption=t.kind==='phrase'?'这个词在配套短语里':t.kind==='example'?'这个词在课内例题里':t.kind==='paragraph'?'这个词所在的原文段落':'这个词在模板句里';
  return `<section class="template-context" aria-label="这个词所在原文的中文"><div class="context-caption">${icon('book',14)}<span>${caption}</span></div><p class="template-chinese" lang="zh-CN">${highlightTarget(chinese,target)}</p>${t.targetScope==='phrase'?'<p class="context-target-note">橙色标出本词所在表达的意思。</p>':''}<p class="context-position">${esc(t.category?categoryName(t.category):chineseSourceTitle(t))} · ${esc(t.usage)}</p></section>`;
}
function source(w){
  const t=wordContext(w);if(!t)return '';
  const list=(w.sources||[]).filter(s=>s.track===t.track);
  return `<section class="source-box sentence-source" aria-label="课内原文与中文对照"><div class="sentence-source-head"><strong>来自 ${esc(t.title)}</strong><p>${esc(t.usage)}</p></div><div class="template-bilingual"><p class="template-english" lang="en">${highlightTarget(t.english,t.englishTarget,true)}</p><p class="template-chinese" lang="zh-CN">${highlightTarget(t.chinese,t.chineseTarget)}</p>${t.targetScope==='phrase'?'<p class="context-target-note">中文按整个表达对应，英文标出这次练习的词。</p>':''}</div><a class="sentence-source-link" href="${esc(t.route)}" target="_blank" rel="noopener">查看课内出处 ${icon('arrow',13)}</a>${list.length>1?`<details class="word-origins"><summary>查看其他课内出处 · ${new Set(list.map(s=>s.route)).size} 页</summary>${list.map(s=>`<div class="origin-item"><a href="${esc(s.route)}" target="_blank" rel="noopener">${esc(s.title)} ${icon('arrow',12)}</a><p lang="en">${esc(s.text)}</p></div>`).join('')}</details>`:''}</section>`;
}
function autoNextControl(){return `<label class="auto-next-control"><input id="auto-next-round" type="checkbox" ${state.mixedAutoNext?'checked':''}><span>自动进入下一轮</span></label>`;}
function navigation(s){
  const last=s.cursor===s.queue.length-1,pending=unansweredCount(s),transition=pendingMixedTransition(state,s);
  const ready=!!transition,canContinue=ready&&transition.nextIndex>=0;
  const nextLabel=ready?(canContinue?'继续下一轮':'查看整遍回顾'):last?(pending?'回到未答词':'查看本轮回顾'):'继续下一词';
  return `<nav class="quiz-nav" aria-label="切换练习单词"><button class="button secondary" data-action="previous" ${s.cursor===0?'disabled':''}>${icon('back',17)}上一词</button><button class="button ${canContinue?'next-round-button':''}" data-action="${ready?'continue-round':'next'}">${nextLabel}${icon('arrow',17)}</button>${canContinue?'<button class="text-link round-summary-link" data-action="round-summary">查看本轮回顾</button>':''}<button class="button ghost quiz-levels" data-action="choose-levels">${icon('grid',17)}${pickerLabel(s)}<span>进度自动保存</span></button></nav>${s.mixedRef&&!s.mixedRef.replay?`<div class="round-auto-panel">${autoNextControl()}${ready?`<div class="round-countdown" role="status" aria-live="polite"><span id="round-countdown-message">${s.autoNextPaused&&state.mixedAutoNext?'本轮已暂停自动进入，可手动继续。':''}</span><button class="text-link" data-action="pause-auto-round" hidden>停留本轮</button></div>`:''}</div>`:''}<p class="navigation-note">${s.phase==='feedback'?'返回查看会保留结果，不重复计分。':s.mixedRef||s.mixedReview?'检查拼写或点“我不会”才算练过；直接下一词只跳过，不计入进度。':'没写完可以先跳过，结束前会带你补答。'}</p>`;
}
let roundCountdownTimer=null;
function clearRoundCountdown(){clearInterval(roundCountdownTimer);roundCountdownTimer=null;}
function pauseAutoRound(){
  clearRoundCountdown();
  if(state.session?.mixedRef){state.session.autoNextPaused=true;save();}
  const text=$('#round-countdown-message');if(text)text.textContent=state.mixedAutoNext?'本轮已暂停自动进入，可手动继续。':'';
  const button=$('[data-action="pause-auto-round"]');if(button)button.hidden=true;
}
function startRoundCountdown(){
  clearRoundCountdown();
  const s=state.session,transition=pendingMixedTransition(state,s);
  if(!state.mixedAutoNext||!transition||s.autoNextPaused||document.hidden||location.hash!=='#practice')return;
  const text=$('#round-countdown-message'),button=$('[data-action="pause-auto-round"]');if(!text||!button)return;
  let remaining=5;button.hidden=false;
  const update=()=>{text.textContent=transition.nextIndex<0?`${remaining}秒后查看整遍回顾`:`${remaining}秒后自动进入第 ${transition.nextIndex+1} 轮`;};update();
  roundCountdownTimer=setInterval(()=>{
    if(state.session!==s||document.hidden||location.hash!=='#practice'||!state.mixedAutoNext||s.autoNextPaused||!pendingMixedTransition(state,s)){clearRoundCountdown();return;}
    remaining--;if(remaining<=0){clearRoundCountdown();advanceCurrentMixedRound();}else update();
  },1000);
}
function advanceCurrentMixedRound(){
  if(!pendingMixedTransition(state))return;
  clearRoundCountdown();finish(true);
}

function answerHeading(w){w=contextWord(w);return `<div class="answer-heading ${w.word.length>16?'long-word':''}"><h1 class="answer-word">${esc(w.displayWord||w.word)}</h1>${w.audioSrc?`<button class="pronounce-button" data-action="play" data-id="${w.id}" aria-label="播放 ${esc(w.word)} 的读音" aria-pressed="false">${icon('sound',18)}<span>读音</span></button>`:'<span class="audio-unavailable">暂无读音</span>'}</div>${w.ipa||w.audioNote?`<p class="word-ipa">${esc(w.ipa||'')}${w.audioNote?`<small>${w.ipa?' · ':''}${esc(w.audioNote)}</small>`:''}</p>`:''}<p class="audio-message" role="status"></p>`;}
const audio=document.querySelector('#word-audio');
const audioWarmCache=new Map();
let audioPendingSrc='';
let audioWord='',audioRun=0,audioTimer,audioNeedsReload=false,audioActive=false,audioStarted=false,audioLastTime=0,audioProgressAt=0;
function audioButton(){return document.querySelector('[data-action="play"]');}
function audioUI(label='读音',pressed=false){const b=audioButton();if(b&&(!audioWord||b.dataset.id===audioWord)){b.querySelector('span').textContent=label;b.setAttribute('aria-pressed',String(pressed));}}
function clearAudioWatch(){clearInterval(audioTimer);audioTimer=null;}
function stopAudio(){clearAudioWatch();audioRun++;audioActive=false;audioWord='';audioPendingSrc='';audioNeedsReload=false;audio.pause();audio.removeAttribute('src');delete audio.dataset.source;audioUI();}
function prepareAudio(w){w=contextWord(w);
  if(!w.audioSrc)return;audioWord=w.id;audioPendingSrc=w.audioSrc;audio.dataset.source=w.audioSrc;audioNeedsReload=false;
  // Warm the current file without repeatedly starting and tearing down native
  // decoders as students browse cards. Playback still uses the original M4A URL.
  if(!audioWarmCache.has(w.audioSrc)){
    if(audioWarmCache.size>=8)audioWarmCache.delete(audioWarmCache.keys().next().value);
    audioWarmCache.set(w.audioSrc,fetch(w.audioSrc,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('audio preload');return r.arrayBuffer();}).then(()=>true).catch(()=>{audioWarmCache.delete(w.audioSrc);return false;}));
  }
}
function audioFailure(){clearAudioWatch();audioRun++;audioActive=false;audioNeedsReload=true;audio.pause();audioUI('重试读音');const message=document.querySelector('.audio-message');if(message)message.textContent='这次读音没有播放成功，请再点一次。';}
function checkAudioProgress(){
  if(!audioActive||!audioWord)return;
  const now=Date.now(),time=audio.currentTime;
  if(time>audioLastTime+.005){audioLastTime=time;audioProgressAt=now;audioStarted=true;audioUI('播放中',true);}
  if(now-audioProgressAt>(audioStarted?5000:8000))audioFailure();
}
function playAudio(id){
  const w=words[id]?contextWord(words[id]):null;if(!w?.audioSrc)return;
  if(audioWord!==id)prepareAudio(w);
  const run=++audioRun;clearAudioWatch();
  const message=document.querySelector('.audio-message');if(message)message.textContent='';
  // Initialize once per requested word. A second click while loading only
  // requests playback; it must not tear down the pending native pipeline.
  if(audio.getAttribute('src')!==audioPendingSrc){audio.src=audioPendingSrc;audio.load();audioNeedsReload=false;}
  else if(audioNeedsReload){audioNeedsReload=false;audio.load();}
  else if(audio.currentTime>0&&audio.readyState>=2)audio.currentTime=0;
  audioActive=true;audioStarted=false;audioLastTime=0;audioProgressAt=Date.now();audioUI('准备播放');
  audioTimer=setInterval(checkAudioProgress,200);
  audio.play().catch(error=>{if(run===audioRun&&error.name!=='AbortError')audioFailure();});
}
// A playing event alone does not prove playback advanced. Keep the watchdog
// until actual time progress, completion, cancellation, or a visible failure.
 audio.addEventListener('timeupdate',checkAudioProgress);
 audio.addEventListener('ended',()=>{if(!audio.ended||!audioActive)return;clearAudioWatch();audioActive=false;audioUI();});
 audio.addEventListener('error',()=>{if(audioWord&&audio.error)audioFailure();});
function detail(id){const w=words[id];if(!w)return go('#all');const r=rec(id);recordFor(state,id).lastRevealAt=Date.now();save();
  $('#app').innerHTML=back('返回单词列表',detailFrom==='wrong'?'#wrong':'#all')+`<article class="detail-card"><div class="detail-top"><span class="eyebrow">${esc(w.group)}</span>${tag(id)}</div>${answerHeading(w)}<p class="answer-meaning">${esc(contextWord(w).pos)} · ${esc(contextMeaning(w))}</p>${memory(w)}${source(w)}${r?.lastWrong?`<div class="diff-box"><p>你曾写成：<strong>${esc(r.lastWrong)}</strong></p><p>${esc(explainDiff(r.lastWrong,w.word))}</p></div>`:''}<div class="feedback-actions"><button class="button" data-action="practice-one" data-id="${id}">遮住答案，练这个词 ${icon('arrow',16)}</button><button class="button secondary" data-action="mark" data-id="${id}" ${r?.marked&&!r?.mastered?'disabled':''}>${r?.marked&&!r?.mastered?'已加入错词':r?.mastered?'标记为还不熟':'加入我的错词'}</button></div><p class="input-note">刚看过答案后的练习记为巩固，不增加跨天掌握次数。</p></article>`;prepareAudio(w);
}
let detailFrom='all';
function start(ids,options){
  const actuallyStart=()=>{save();state.session=createSession(ids,options);if(options.mixedReview)state.session.mixedReview=options.mixedReview;state.session.track=options.track||detailTrack;state.session.contexts=options.contexts||contextsFor(ids,state.session.track);state.session.category=options.category||'chart';if(options.contextChapter)state.session.contextChapter=options.contextChapter;save();go('#practice');};
  if(state.session){const d=$('#dialog');d.innerHTML=`<h2 id="dialog-title">开始新的一轮？</h2><p>「${esc(state.session.title)}」还没有练完。已练过的单词和错词记录都会保留。</p><div class="dialog-actions"><button class="button secondary" data-dialog="resume">继续上次</button><button class="button" data-dialog="new">开始新的</button></div>`;d.showModal();d.querySelector('[data-dialog="resume"]').onclick=()=>{d.close();go('#practice');};d.querySelector('[data-dialog="new"]').onclick=()=>{d.close();actuallyStart();};}
  else actuallyStart();
}
function practice(){clearRoundCountdown();stopAudio();const s=state.session;if(!s)return go('#levels');prepareNavigation(s);if(s.cursor>=s.queue.length)return finish();if(s.inlineSequence){sequenceTrack=s.track;sequenceCategory=s.category;}const item=s.queue[s.cursor],w=words[item.id];if(!w){state.session=null;save();return go('#home');}
  const firstDone=s.results.filter(r=>r.kind==='first').length,progress=firstDone/s.original.length*100;
  $('#app').innerHTML=`<div class="session-shell ${s.inlineSequence?'inline-sequence':''}">${true?`<nav class="page-top practice-top" aria-label="练习导航"><button class="button secondary" data-action="choose-levels">${icon('back',17)}${pickerLabel(s)}</button><a class="back-link" href="#home">单词本首页</a></nav>`:back('保存并返回')}<div class="session-top"><span>${esc(s.title)}</span><strong>${firstDone} / ${s.original.length} 已尝试${item.kind==='retest'?' · 回头再检查':''}</strong></div>${mixedSessionProgress(s)}<div class="progress-track" role="progressbar" aria-label="本轮已尝试词数" aria-valuenow="${firstDone}" aria-valuemin="0" aria-valuemax="${s.original.length}"><i style="width:${progress}%"></i></div><article class="quiz-card" id="quiz-card">${s.phase==='feedback'?feedback(w,s,item):question(w,s,item)}</article>${navigation(s)}<p class="below-quiz">${s.phase==='feedback'?'记住这一点，再往前走一步。':'先自己想一想。答完以后，就能看到记忆方法。'}</p></div>`;
  if(s.phase==='feedback'){recordFor(state,w.id).lastRevealAt=Date.now();save();prepareAudio(w);}
  if(s.phase!=='feedback'){
    const input=$('#answer');input.value=s.draft||'';
    if(window.innerWidth>=760) input.focus({preventScroll:true});
  }
  startRoundCountdown();
}
function question(w,s,item){return `${s.phase==='correction'?'<div class="correction-ribbon">答案已经遮住了，现在靠自己再拼一次。</div>':''}<div class="quiz-label"><span>${icon('book',15)}${esc(practiceGroup(w))}</span><span>${s.phase==='correction'?'订正练习':item.kind==='retest'?'隔几题，再检查':`第 ${s.original.indexOf(w.id)+1} 个词`}</span></div><h1 class="question-title target-question-title">${esc(contextMeaning(w))}</h1>${questionContext(w)}<form id="answer-form" novalidate><div class="answer-area"><input class="answer-input" id="answer" name="answer" type="text" lang="en" inputmode="text" enterkeyhint="done" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="40" aria-describedby="answer-message" placeholder="在这里输入英语" aria-label="输入英文拼写"></div><div id="answer-message" role="status">${s.message?`<p class="inline-message">${esc(s.message)}</p>`:''}</div><div class="answer-actions"><button class="button" type="submit">${s.phase==='correction'?'检查订正':'检查拼写'}${icon('check',17)}</button><button class="button ghost" type="button" data-action="dont-know">${s.phase==='correction'?'再看一眼':'我不会'}</button></div><p class="input-note">${s.phase==='correction'?'订正不计入首次独立答对':'只检查拼写，不计时'}</p></form>`;}
function feedback(w,s,item){const f=s.feedback,correct=f.correct,correction=f.kind==='correction';
  const head=correct?correction?'订正完成，继续巩固。':f.independent?'拼写正确，这次靠自己！':'拼写正确，再记牢一点。':f.input?'看看具体错在哪里。':'先认识它，再试着写出来。';
  let diff='';if(!correct&&f.input){const parts=align(f.input,w.word);diff=`<section class="diff-box" aria-label="拼写对照"><div class="diff-row"><label>你写的</label><div class="diff-letters">${parts.map(p=>`<span class="${p.type==='same'?'':'error'}">${esc(p.actual||'·')}</span>`).join('')}</div></div><div class="diff-row"><label>正确的</label><div class="diff-letters">${parts.map(p=>p.expected?`<span class="${p.type==='same'?'':'fix'}">${esc(p.expected)}</span>`:'').join('')}</div></div><p>${esc(explainDiff(f.input,w.word))}</p></section>`;}
  return `<div class="feedback-title ${correct?'':'wrong'}"><span class="status-icon">${icon(correct?'check':'close',17)}</span><strong>${head}</strong></div>${!correct?`<p class="wrongbook-notice" role="status">${icon('flag',15)}已把错词加入错词本</p>`:''}${answerHeading(w)}<p class="answer-meaning">${esc(contextWord(w).pos)} · ${esc(contextMeaning(w))}</p>${diff}${memory(w)}${source(w)}${!correct?`<div class="feedback-actions"><button class="button secondary" data-action="correct">遮住答案，再拼一次 ${icon('arrow',16)}</button></div>`:''}<p class="feedback-note">${icon(correct?'leaf':'flag',14)}${!correct?'稍后可在“我的错词”里再次练习。':correction?'本次记为订正，不增加独立掌握次数。':f.independent?'这次独立答对已记录；同一天不重复累计掌握次数。':'本次记为巩固，稍后或隔天再独立检查。'}</p>`;
}
function submit(dontKnow=false){const s=state.session;if(!s||s.phase==='feedback')return;const item=s.queue[s.cursor],w=words[item.id],input=dontKnow?'':$('#answer').value;const check=dontKnow?{type:'wrong',answer:''}:judge(w,input);
  if(['empty','invalid','form','related'].includes(check.type)){
    s.message=check.type==='empty'?'先写一个答案，或者点“我不会”。':check.type==='invalid'?'请填写一个英文单词，只使用英文字母；课内有连字符的词保留连字符。':check.type==='form'?`这是这个词的变形。本题练习${w.formLabel}，调整词尾再试一次；这次不会计为拼写错误。`:`“${check.answer}”是相关的英文表达。本题要练的是课内另一个词：${w.clue}首字母是 ${w.word[0]}。这次不计为拼写错误；不确定可以点“我不会”。`;
    if(['form','related'].includes(check.type))s.prompted=true;
    s.draft=input;save();$('#answer-message').innerHTML=`<p class="inline-message">${esc(s.message)}</p>`;$('#answer').focus();return;
  }
  const now=Date.now(),r=recordFor(state,w.id),correction=s.phase==='correction',correct=check.type==='correct';
  const independent=correct&&!correction&&item.kind==='first'&&!s.prompted&&now-r.lastRevealAt>60000;
  r.lastContext=wordContext(w);
  const f={id:w.id,input:check.answer||'',correct,kind:correction?'correction':item.kind,independent,wasWrong:r.marked};
  if(correct&&s.prompted&&!correction){r.marked=true;r.mastered=false;r.streak=0;r.correctDays=[];r.dueAt=now;}
  applyAnswer(state,w.id,{correct,input:f.input,independent,correction},now);
  if(!correction)item.answered=true;
  s.results.push(f);s.feedback=f;s.phase='feedback';s.message='';s.draft='';
  if((!correct||s.prompted)&&!correction&&item.kind==='first'&&!s.mixedRef&&!s.mixedReview)enqueueRetest(s,w.id);
  save();practice();$('#quiz-card').scrollIntoView({block:'start',behavior:'instant'});
}
function next(direction=1){const s=state.session;if(!s)return;const moved=moveSession(s,direction);if(moved.finished)return finish();save();practice();$('#quiz-card')?.scrollIntoView({block:'start',behavior:'instant'});if(moved.pending)toast(moved.moved?'还有未作答的词，带你回来接着写。':'写下答案，或点“我不会”，再完成这一轮。');}
function finish(continueRound=false){
  clearRoundCountdown();const s=state.session;if(!s)return;
  if(unansweredCount(s)){if(!continueRound)next();return;}
  lastResult={...summary(s),title:s.title,levelId:s.levelId,mode:s.mode,track:s.track,category:s.category,contexts:s.contexts,mixedRef:s.mixedRef,mixedReview:s.mixedReview,at:Date.now()};
  finishMixedRound(state,s,lastResult);
  const cycle=cycleForRef(state,s.mixedRef||s.mixedReview);let nextIndex=-1;
  if(cycle){nextIndex=nextMixedRound(cycle,(s.mixedRef||s.mixedReview).roundIndex);state.mixedSelections||={};state.mixedSelections[mixedKey(cycle.track,cycle.category)]=nextIndex<0?0:nextIndex;}
  if(s.mode==='sequence'&&s.levelId&&!state.completed.includes(s.levelId))state.completed.push(s.levelId);
  state.history.unshift(lastResult);state.history=state.history.slice(0,30);
  if(s.inlineSequence)delete state.sequenceSessions?.[sequenceKey(s.track,s.category)];
  state.session=null;save();
  if(continueRound&&cycle&&s.mixedRef&&!s.mixedRef.replay&&nextIndex>=0)openMixedRound(cycle,nextIndex);
  else go('#result');
}

function result(){const r=lastResult||state.history[0];if(!r)return go('#home');const nextLevel=null,cycle=cycleForRef(state,r.mixedRef||r.mixedReview),complete=cycle&&mixedProgress(cycle).finished;
  $('#app').innerHTML=back()+`<article class="result-card"><div class="result-seal">${icon('check',35)}</div><div class="eyebrow">${esc(r.title)}</div><h1>${complete?'这一遍，全部练完了。':r.mixedReview||r.mixedRef?.replay?'这次复习，完成了。':'这一轮，完成了。'}</h1><p class="subtle">每次自己写下来，记忆就更具体一点。</p><div class="stats"><div class="stat"><strong>${r.total}</strong><span>本轮练习</span></div><div class="stat"><strong>${r.firstCorrect}</strong><span>首次独立答对</span></div><div class="stat"><strong>${r.corrected.length}</strong><span>已订正或再拼对</span></div></div>${r.recovered.length?`<div class="result-insight">${icon('leaf',17)} 上次需要巩固的词，这次有 <strong>${r.recovered.length} 个</strong>独立拼对了。你在进步。</div>`:`<div class="result-insight">${r.needs.length?`这轮有 ${r.needs.length} 个词值得再巩固。今天订正，隔天再试一次。`:'这一轮全部独立拼对！隔天再检查，让记忆更稳。'}</div>`}${r.needs.length?`<p class="subtle">这几个词，再留意一下</p><div class="result-words">${r.needs.map(id=>`<button class="word-chip" data-action="word" data-id="${id}">${words[id].word}</button>`).join('')}</div>`:''}${mixedResultActions(r)||`<div class="result-actions">${r.needs.length?'<button class="button secondary" data-action="retry-needs">再巩固这些词</button>':''}${nextLevel?`<button class="button" data-action="level" data-id="${nextLevel.id}">进入下一关 ${icon('arrow',16)}</button>`:'<a class="button" href="#home">回到单词本</a>'}</div>${r.mode==='sequence'?`<button class="button secondary wide result-levels" data-action="choose-levels">${icon('grid',17)}返回分类</button>`:''}`}<p class="result-foot">完成一轮 ≠ 已掌握全部单词。<br>在 3 个不同日期独立拼对，才会点亮“已掌握”。</p></article>`;
}
$('#app').addEventListener('submit',e=>{if(e.target.id==='answer-form'){e.preventDefault();submit();}});
$('#app').addEventListener('input',e=>{if(e.target.id==='answer'){if(state.session){state.session.draft=e.target.value;save();}}else if(e.target.id==='word-search'){search=e.target.value;listLimit=60;filterWords();}});
$('#app').addEventListener('change',e=>{if(e.target.id==='auto-next-round'){clearRoundCountdown();state.mixedAutoNext=e.target.checked;if(state.session?.mixedRef)state.session.autoNextPaused=false;save();if(route==='practice')practice();else if(route==='mix')mix();}else if(e.target.id==='word-filter'){filter=e.target.value;listLimit=60;filterWords();}else if(e.target.id==='list-chapter'){listChapter=e.target.value;listLimit=60;filterWords();}else if(e.target.id==='chapter-select'){chapterId=e.target.value;levels();}else if(e.target.id==='mix-chapter'){mixChapter=e.target.value;}else if(e.target.id==='mixed-round-select'){state.mixedSelections||={};state.mixedSelections[mixedKey(mixTrack,mixedCategory)]=Number(e.target.value);save();mix();}});
$('#app').addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const {action,id}=b.dataset;
  if(action==='retry-load'){if(ready)render();else bootstrap();return;}
  if(!ready)return;
  const actionId=++actionRun,startHash=location.hash,startState=state;
  let preparedReviewIds=null;
  if(['start-sequence','start-mix','next-mixed-round','restart-result-mix','restart-mix','retry-needs','review'].includes(action)){
    const oldLabel=b.innerHTML;b.disabled=true;b.textContent='正在准备…';
    try{preparedReviewIds=await prepareAction(action,id);}
    catch(error){toast('内容暂时没有载入，请再试一次。');console.error(error);return;}
    finally{if(b.isConnected){b.disabled=false;b.innerHTML=oldLabel;}}
    if(actionId!==actionRun||location.hash!==startHash||state!==startState)return;
  }
  if(action==='more-words'){listLimit+=60;filterWords();}
  else if(action==='track'){
    const screen=b.dataset.screen;
    if(screen==='sequence'){sequenceTrack=id;save();levels();}
    else if(screen==='mix'){mixTrack=id;save();mix();}
    else if(screen==='list'){listTrack=id;listLimit=60;save();all();}
    else if(screen==='wrong'){wrongTrack=id;save();wrong();}
  }
  else if(action==='category'){
    if(b.dataset.screen==='sequence'){sequenceCategory=id;save();levels();}
    else{mixedCategory=id;save();mix();}
  }
  else if(action==='sequence'){save();go('#levels');}
  else if(action==='start-sequence'){if(activateSequence())go('#practice');}
  else if(action==='choose-levels')openLevels();
  else if(action==='level'){if(state.session?.levelId===id)return go('#practice');const l=data.levels.find(l=>l.id===id);sequenceTrack=l.track;start(l.ids,{mode:'sequence',levelId:id,title:l.title,track:l.track,contexts:l.contexts});}
  else if(action==='start-mix'){const cycle=ensureMixedCycle(state,categoryIds(mixTrack,mixedCategory),mixTrack,mixedCategory);openMixedRound(cycle,state.mixedSelections?.[mixedKey(mixTrack,mixedCategory)]??Math.max(0,nextMixedRound(cycle)));}
  else if(action==='resume-mixed-review'){const cycle=state.mixedCycles?.[mixedKey(mixTrack,mixedCategory)],index=state.mixedSelections?.[mixedKey(mixTrack,mixedCategory)],review=cycle?.rounds[index]?.reviewSession;if(review){save();state.session=review;save();go('#practice');}}
  else if(action==='next-mixed-round'){const r=lastResult||state.history[0],ref=r.mixedRef||r.mixedReview,cycle=cycleForRef(state,ref);if(!cycle)return go('#mix');const next=nextMixedRound(cycle,ref.roundIndex);if(next>=0)openMixedRound(cycle,next);}
  else if(action==='restart-mix'||action==='restart-result-mix'){
    if(action==='restart-result-mix'){const r=lastResult||state.history[0];mixTrack=r.track;mixedCategory=r.category;}
    const cycle=restartMixedCycle(state,categoryIds(mixTrack,mixedCategory),mixTrack,mixedCategory);
    if(cycle)openMixedRound(cycle,0);
  }
  else if(action==='resume')go('#practice');
  else if(action==='resume-paused'){save();const paused=state.pausedPractice;state.pausedPractice=null;state.session=paused;save();go('#practice');}
  else if(action==='dont-know')submit(true);
  else if(action==='correct'){pauseAutoRound();const s=state.session;s.phase='correction';s.draft='';s.message='';save();practice();$('#answer')?.focus();}
  else if(action==='next')next();
  else if(action==='previous'){if(roundCountdownTimer)pauseAutoRound();next(-1);}
  else if(action==='continue-round')advanceCurrentMixedRound();
  else if(action==='round-summary')finish();
  else if(action==='pause-auto-round')pauseAutoRound();
  else if(action==='play'){if(roundCountdownTimer)pauseAutoRound();playAudio(id);}
  else if(action==='word'){detailFrom=route==='wrong'?'wrong':'all';detailTrack=route==='wrong'?wrongTrack:route==='all'?listTrack:(state.session?.track||(lastResult||state.history[0])?.track||'all');go(`#word/${id}/${detailTrack}/${detailFrom}`);}
  else if(action==='wrong-tab'){wrongTab=id;wrong();}
  else if(action==='review'){const pool=wrongPool(data,state,wrongTrack),ids=wrongTab==='mastered'?pool.filter(id=>rec(id)?.marked&&rec(id)?.mastered):pool.filter(isPending);const chosen=preparedReviewIds||chooseMixed(ids,state);start(chosen,{mode:'wrong',track:wrongTrack,contexts:contextsFor(chosen,wrongTrack),title:`错词复习 · ${trackName(wrongTrack)}`});}
  else if(action==='mark'){const r=recordFor(state,id);r.marked=true;r.mastered=false;r.streak=0;r.correctDays=[];r.dueAt=Date.now();save();detail(id);toast('已加入我的错词，下次一起练。');}
  else if(action==='practice-one')start([id],{mode:'single',track:wordContext(words[id]).track,contexts:{[id]:wordContext(words[id])},title:`巩固 · ${trackName(wordContext(words[id]).track)}`,hinted:true});
  else if(action==='retry-needs'){
    const r=lastResult||state.history[0],ref=r.mixedRef||r.mixedReview,cycle=cycleForRef(state,ref),cached=cycle?.rounds[ref.roundIndex].reviewSession;
    if(cached){save();state.session=cached;save();go('#practice');}
    else if(r.needs.length)start(r.needs,{mode:'wrong',track:r.track,category:r.category,contexts:r.contexts,title:ref?`错词复习 · 第 ${ref.roundIndex+1} 轮`:'巩固 · 本轮难词',hinted:true,mixedReview:cycle?ref:null});
  }
});
function restoreMixedProgress(){
  const changed=migrateMixedSessions(state,(track,category)=>categoryIds(track,category));
  for(const s of [state.session,state.pausedPractice]){
    const c=cycleForRef(state,s?.mixedRef);if(!c)continue;
    s.contexts={...contextsFor(s.original,s.track,s.category),...s.contexts};
    s.title=`${s.mixedRef.replay?'复习':'混合'} · ${categoryName(s.category)} · 第 ${s.mixedRef.roundIndex+1}/${c.rounds.length} 轮`;
  }
  return changed;
}
let ready=false,renderRun=0,actionRun=0;
const legacySessions=()=>[state.session,state.pausedPractice,...Object.values(state.sequenceSessions||{})].filter(s=>s&&!s.track);
async function ensureLegacyContexts(){
  const before=state,sessions=legacySessions();if(!sessions.length)return;
  await loader.ensureCompatibility([...new Set(sessions.flatMap(s=>s.queue.map(q=>q.id)))]);
  if(state!==before)return ensureLegacyContexts();
  if(restorePreviousSession(state,data))save();
}
function sessionScope(s){return s&&data.scopes[`${s.track}:${s.category}`]&&!s.legacySession?{track:s.track,category:s.category}:null;}
function sessionReady(s){const scope=sessionScope(s);return !s||(!legacySessions().length&&loader.hasWords(s.queue.map(q=>q.id))&&(!scope||loader.hasScope(scope.track,scope.category)));}
async function ensureSessionData(s){
  if(!s)return;
  await ensureLegacyContexts();
  const scope=sessionScope(s);if(scope)await loader.ensureScope(scope.track,scope.category);
  await loader.ensureWords(s.queue.map(q=>q.id));
  s.contexts={...contextsFor(s.original,s.track,s.category),...s.contexts};
}
function routeReady(target){
  if(target==='practice')return sessionReady(state.session);
  if(target==='all'||target==='wrong'||target==='result')return loader.hasCatalog();
  if(target.startsWith('word/'))return loader.hasWords([target.split('/')[1]]);
  return true;
}
async function prepareRoute(target){
  if(target==='practice')await ensureSessionData(state.session);
  else if(['all','wrong','result'].includes(target))await loader.ensureCatalog();
  else if(target.startsWith('word/'))await loader.ensureWords([target.split('/')[1]]);
}
function showContentLoading(){
  $('#app').innerHTML=`${back()}<div class="empty content-loading" role="status"><h2>正在准备内容…</h2><p>你的练习进度已保留。</p></div>`;
}
function showContentError(){
  $('#app').innerHTML=`${back()}<div class="empty"><h2>内容暂时没有载入</h2><p>请检查网络后重试，原来的进度和错词都还在。</p><button class="button" data-action="retry-load">重新载入</button></div>`;
}
function render(){
  const run=++renderRun,target=location.hash.slice(1)||'home';
  clearRoundCountdown();stopAudio();
  if(!ready)return;
  if(routeReady(target)){renderReady();return;}
  showContentLoading();
  prepareRoute(target).then(()=>{if(run===renderRun&&target===(location.hash.slice(1)||'home'))renderReady();})
    .catch(error=>{if(run===renderRun){showContentError();console.error(error);}});
}
async function prepareAction(action,id){
  if(action==='start-sequence')await loader.ensureScope(sequenceTrack,sequenceCategory);
  else if(action==='start-mix')await loader.ensureScope(mixTrack,mixedCategory);
  else if(action==='next-mixed-round'||action==='restart-result-mix'){
    const r=lastResult||state.history[0];if(r)await loader.ensureScope(r.track,r.category);
  }else if(action==='restart-mix')await loader.ensureScope(mixTrack,mixedCategory);
  else if(action==='retry-needs')await loader.ensureWords((lastResult||state.history[0])?.needs||[]);
  else if(action==='review'){
    const pool=wrongPool(data,state,wrongTrack),ids=wrongTab==='mastered'?pool.filter(id=>rec(id)?.marked&&rec(id)?.mastered):pool.filter(isPending);
    const chosen=chooseMixed(ids,state);await loader.ensureWords(chosen);return chosen;
  }
  return null;
}

async function bootstrap(){
  try{
    ({data,words}=await loader.init());ready=true;
    if(restoreMixedProgress())save();
    render();
  }catch(error){showContentError();console.error(error);}
}

window.addEventListener('hashchange',()=>{actionRun++;render();window.scrollTo(0,0);$('#app').focus({preventScroll:true});});
window.addEventListener('pagehide',()=>{clearRoundCountdown();stopAudio();save();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearRoundCountdown();stopAudio();}else if(route==='practice')startRoundCountdown();});
window.addEventListener('storage',event=>{if(ready&&event.key===KEY){const latest=readState(localStorage);state=latest.state;restoreMixedProgress();warning=latest.warning||warning;render();toast('已同步另一页面的最新进度。');}});
await bootstrap();
