(() => {
  'use strict';
  let h, current, busy=false;
  const esc=x=>h.esc(x),api=(path,body)=>h.api('exam/'+path,body);
  const link=(text,url,secondary=false)=>`<a class="button${secondary?' secondary':''}" href="${url}">${text}</a>`;
  const button=(text,action,attrs='',secondary=false)=>`<button class="button${secondary?' secondary':''}" data-action="exam-${action}" ${attrs}>${text}</button>`;
  const label=q=>q.kind==='locate'?'题干 → 找定位句':'定位句 → 选原题答案';
  function emphasize(text,pairs){
    const keys=[...new Set(pairs.flatMap(p=>[p.target,p.answer]))].sort((a,b)=>b.length-a.length);
    if(!keys.length)return esc(text);
    const pattern=new RegExp('('+keys.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');
    return text.split(pattern).map(x=>keys.some(k=>k.toLowerCase()===x.toLowerCase())?`<strong class="exam-highlight">${esc(x)}</strong>`:esc(x)).join('');
  }
  let catalog;
  async function menu(selected){
    const [s,c]=await Promise.all([api('summary'),api('catalog')]);catalog=c;
    const filtered=selected?c.groups.filter(g=>g.id===Number(selected)):c.groups;
    if(!filtered.length)return h.header('exam')+'<section class="card"><p>未找到这个专题。</p>'+link('返回真题目录','#exam')+'</section>';
    return h.header('exam')+`<section class="card exam-intro"><span class="tag">${c.groups.length}组 · ${c.meta.questionCount}道训练</span><h2>真题闯关</h2><p>${c.meta.answerCount}道原题四选一，${c.meta.locateCount}道定位句二选一。先自己判断，选完再看翻译与替换解析。</p><p class="note">原题保留试卷的选项顺序；定位句选项随机排列。答题自动保存，可返回上一题。</p>${selected?link('查看全部专题','#exam',true):''}</section><div class="stats"><div class="stat"><strong>${Object.keys(s.first).length}<small> / ${c.meta.questionCount}</small></strong><span>真题首次作答</span></div><div class="stat"><strong>${Object.values(s.first).filter(Boolean).length}</strong><span>首次答对</span></div><div class="stat"><strong>${s.wrong.length}</strong><span>真题待复习</span></div></div><div class="cards exam-groups">${filtered.map(g=>{
      const a=s.active.find(x=>x.grp===g.id&&x.kind==='word'),last=s.recent.find(x=>x.grp===g.id&&x.kind==='word');
      const first=g.questionIds.filter(id=>id in s.first).length,correct=g.questionIds.filter(id=>s.first[id]).length;
      const wrong=s.wrong.filter(x=>x.group===g.id).length;
      return `<section class="card" data-exam-group="${g.id}"><span class="tag">第 ${g.id} 组 · ${g.questionIds.length}题</span><h3>${esc(g.title)}</h3><p class="note">首次已答 ${first}/${g.questionIds.length} · 答对 ${correct} · 待复习 ${wrong}</p><div class="row">${a?link('继续闯关 · '+a.answered+'/'+a.total,'#exam-attempt/'+a.id):button(last?'再练一轮':'开始本组真题','start',`data-group="${g.id}"`)}${link('学习本组','#group/'+g.id,true)}${last?link('查看上轮复盘','#exam-review/'+last.id,true):''}${wrong?button('本组错题','start',`data-kind="wrong" data-group="${g.id}"`,true):''}</div></section>`;
    }).join('')}</div>${s.wrong.length?`<section class="card section-head"><h3>全部真题错题</h3><p class="note">连续答对两次后移出。与同义词闯关分别记录。</p>${button('复习全部真题错题','start','data-kind="wrong" data-group="0"')}</section>`:''}`;
  }
  function feedback(f,q){
    return `<section class="feedback exam-feedback" role="status"><p class="verdict${f.correct?'':' bad'}">${f.correct?'答对了 ✓':'这题再记一下'}</p><h3>本题解析</h3><p>${esc(f.explanation)}</p><div class="exam-pairs">${f.pairs.map(p=>`<div class="exam-pair"><div><span class="pair-source" lang="en">${esc(p.target)}</span>${h.pronounce(p.target)}${h.ipa(p.target)}<small>${esc(p.targetMeaning)}</small></div><span aria-label="对应">→</span><div><span class="pair-answer" lang="en">${esc(p.answer)}</span>${h.pronounce(p.answer)}${h.ipa(p.answer)}<small>${esc(p.answerMeaning)}</small></div></div>`).join('')}</div><h3>原文与翻译</h3>${f.locating.map(l=>`<p class="exam-sentence" lang="en">${emphasize(l.english,f.pairs)}</p><p class="translation">${esc(l.chinese)}</p>`).join('')}<p class="translation">题干：${esc(f.stemMeaning)}</p><h3>${q.kind==='locate'?'定位依据辨析':'四个选项辨析'}</h3>${f.options.map((o,i)=>`<div class="exam-analysis"><strong>${'ABCD'[i]}${o.id===f.correctId?' · 正确答案':''}</strong><p class="translation">${esc(o.meaning)}</p><p>${esc(o.why)}</p></div>`).join('')}${q.kind==='locate'?`<details><summary>继续理解这道原题</summary><p class="note">下面是试卷原题的四个选项；本次定位训练的A/B与原题选项字母分别对应。</p>${f.original.options.map(o=>`<p lang="en">${o.letter}. ${esc(o.text)}</p><p class="translation">${esc(o.meaning)}</p>`).join('')}<p><strong>原题答案：${f.original.answer}</strong></p></details>`:''}</section>`;
  }
  function attempt(a){
    current=a;
    if(a.view==='result')return h.header('exam')+`<section class="card result"><span class="tag">${a.group?`第 ${a.group} 组 · `:""}真题闯关完成</span><h1>本轮答对 ${a.score} / ${a.total}</h1><p>本轮所含题目的首次作答：${a.firstScore}/${a.firstTotal} 正确。</p><div class="row">${link('逐题复盘',`#exam-review/${a.id}`)}${link('只看本轮错题',`#exam-review/${a.id}/wrong`,true)}${button('再练一轮','start',`data-kind="${a.kind}" data-group="${a.group}" data-restart="true"`,true)}${link('返回真题目录','#exam',true)}</div></section>`;
    const q=a.question,f=a.feedback;
    const previous=a.index?link('上一题',`#exam-attempt/${a.id}/${a.index-1}`,true):button('上一题','noop','disabled',true);
    const next=a.done? (a.index<a.total-1?link('下一题',`#exam-attempt/${a.id}/${a.index+1}`):link('本轮结果',`#exam-attempt/${a.id}`)):a.index<a.frontier?link('下一题',`#exam-attempt/${a.id}/${a.index+1}`):button(a.index+1===a.total?'查看本轮结果':'下一题','next',f?'':'disabled');
    return `<div class="quiz exam-quiz"><div class="topline"><a class="back" href="#exam">← 退出并保存</a><span class="meta">第 ${a.index+1} / ${a.total} 题 · 已答 ${a.answered} 题</span></div><div class="progress" aria-label="已答${a.answered}/${a.total}"><span style="width:${a.answered/a.total*100}%"></span></div><section class="card section-head"><span class="tag">${label(q)}</span><p class="source">${esc(q.source)}</p>${q.kind==='answer'?`<h2 class="exam-label">阅读定位句</h2><div class="exam-excerpt">${q.locating.map(l=>`<p class="exam-sentence" lang="en">${esc(l.english)}</p>`).join('')}</div><h2 class="exam-label">原题</h2>`:'<h2 class="exam-label">读题干，选择能够定位答案的原文句子</h2>'}<p class="exam-stem" lang="en">${esc(q.prompt)}</p><div class="options" aria-label="${q.kind==='locate'?'定位句选项':'原题选项'}">${q.options.map((o,i)=>`<button class="option${f?.correctId===o.id?' correct':f?.chosen===o.id?' wrong':''}" data-action="exam-answer" data-choice="${o.id}" ${f?'disabled':''}><span class="letter">${'ABCD'[i]}</span><span lang="en">${esc(o.text)}</span>${f?.correctId===o.id?'<span class="choice-label">✓ 正确答案</span>':f?.chosen===o.id?'<span class="choice-label">× 你的选择</span>':''}</button>`).join('')}</div>${a.reviewOnly?'<p class="note">正在回看本轮原答案，成绩不会重复计算。</p>':''}${f?feedback(f,q):''}</section><nav class="question-nav" aria-label="真题切换"><div class="row">${previous}${next}</div>${!a.done&&a.index<a.frontier?link('回到当前进度',`#exam-attempt/${a.id}`,true):''}</nav></div>`;
  }
  async function review(id,filter){
    const a=await api(`attempts/${encodeURIComponent(id)}/review`),rows=a.items.filter(x=>filter!=='wrong'||x.status==='wrong');
    return h.header('exam')+`<h2>真题逐题复盘</h2><div class="row">${link('全部题目',`#exam-review/${id}`,filter==='wrong')}${link('只看错题',`#exam-review/${id}/wrong`,filter!=='wrong')}${link(a.done?'本轮结果':'继续作答',`#exam-attempt/${id}`,true)}</div><div class="stack section-head">${rows.length?rows.map(x=>`<${x.available?'a':'div'} class="card review-row ${x.status}" ${x.available?`href="#exam-attempt/${id}/${x.index}"`:''}><span>${x.index+1}</span><strong>${esc(x.target||'尚未作答')}</strong><span>${({correct:'✓ 答对',wrong:'× 答错',unanswered:'未答'})[x.status]}</span></${x.available?'a':'div'}>`).join(''):'<div class="card">本轮没有错题。</div>'}</div>`;
  }
  window.ExamUI={
    init(helpers){h=helpers;h.app.addEventListener('click',async e=>{
      const b=e.target.closest('[data-action^="exam-"]');if(!b||b.disabled||busy)return;
      busy=true;const hash=location.hash;const controls=[...h.app.querySelectorAll('button:not(:disabled)')];controls.forEach(x=>x.disabled=true);
      try{
        const action=b.dataset.action;
        if(action==='exam-start'){const a=await api('attempts',{kind:b.dataset.kind||'word',group:Number(b.dataset.group||0),restart:b.dataset.restart==='true'});if(location.hash===hash){location.hash='exam-attempt/'+a.id;if(location.hash===hash)await h.render();}}
        else if(action==='exam-answer'){window.SynonymAudio.stop();const a=await api(`attempts/${current.id}/answer`,{question:current.question.id,choice:b.dataset.choice});if(location.hash===hash){h.app.innerHTML=attempt(a);h.app.querySelector('.feedback')?.scrollIntoView({block:'nearest'});}}
        else if(action==='exam-next'){const a=await api(`attempts/${current.id}/next`,{question:current.question.id});if(location.hash===hash){location.hash='exam-attempt/'+a.id+(a.view==='result'?'':'/'+a.index);if(location.hash===hash)await h.render();}}
      }catch(e){h.message(e.message);}finally{busy=false;controls.forEach(x=>{if(x.isConnected)x.disabled=false;});}
    });},
    async render(path,id,position){if(path==='exam')return menu(id);if(path==='exam-review')return review(id,position);if(path==='exam-attempt')return attempt(await api(`attempts/${encodeURIComponent(id)}${position===undefined?'':'/items/'+encodeURIComponent(position)}`));return menu();}
  };
})();
