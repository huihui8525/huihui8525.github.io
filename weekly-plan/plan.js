(() => {
  'use strict';
  const model=window.ReturningPlan;
  const PREFS_KEY='baoge.returning-student.nov-exam.2026.preferences.v2';
  const CHECKS_KEY='baoge.returning-student.nov-exam.2026.tasks.v2';
  const byId=id=>document.getElementById(id);
  const readingInput=byId('reading-year'),minorInput=byId('minor-year');
  if(!model||!readingInput)return;
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function stored(key){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(_){return {};}}
  const previous=stored(PREFS_KEY),checks=stored(CHECKS_KEY);let current;
  if(model.YEARS.includes(Number(previous.readingYear)))readingInput.value=previous.readingYear;
  if(model.YEARS.includes(Number(previous.minorYear)))minorInput.value=previous.minorYear;
  function store(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch(_){byId('save-note').textContent='当前浏览器无法保存设置；本次仍可正常使用，关闭后可能需要重新选择。';}}
  function checkbox(t){return `<label class="check-label"><input type="checkbox" data-task="${escape(t.id)}" aria-label="${escape(t.date+' '+t.title+' '+t.focus+'打卡')}" ${checks[t.id]===true?'checked':''}><span>打卡</span></label>`;}
  function weekHTML(w){
    const heads=w.days.map(t=>`<th scope="col">${t.weekday}<time datetime="${t.date}">${model.shortDate(t.date)}</time></th>`).join('');
    const cells=w.days.map(t=>`<td class="${t.kind}" data-task-id="${escape(t.id)}"><div class="task"><span class="task-type">${t.title}</span><strong class="task-focus">${t.focus}</strong><div class="task-details">${t.details.map(d=>`<p>${escape(d)}</p>`).join('')}</div><p class="task-time">${t.footer}</p></div></td>`).join('');
    const boxes=w.days.map(t=>`<td>${checkbox(t)}</td>`).join('');
    return `<section class="week-block" id="week-${w.number}" aria-labelledby="week-title-${w.number}"><h3 id="week-title-${w.number}"><span>${w.label}</span><span>${w.period}</span></h3><div class="table-scroll" tabindex="0" role="region" aria-label="${w.label}课表，可横向滑动"><table><caption>${w.label} ${w.period} 学习安排</caption><thead><tr>${heads}</tr></thead><tbody><tr>${cells}</tr><tr class="check-row">${boxes}</tr></tbody></table></div><p class="week-extra"><b>本周另完成：</b>老阅读二刷2篇（2020—2023年）；有余力可加练第3次作文批改。</p></section>`;
  }
  function renderDeferred(){
    const area=byId('deferred-panel');area.hidden=current.deferred.length===0;
    if(area.hidden){byId('deferred-list').innerHTML='';return;}
    byId('deferred-count').textContent=current.deferred.filter(t=>checks[t.id]!==true).length+'项未完成';
    byId('deferred-note').textContent='以下学习内容未排入10月26日—12月18日的计划，按年份保留，不再生成12月18日之后的课表。';
    const years=[...new Set(current.deferred.map(t=>t.year))].sort();
    byId('deferred-list').innerHTML=years.map(year=>{
      const tasks=current.deferred.filter(t=>t.year===year);
      return `<details class="deferred-week"><summary>${year}年<span>${tasks.length}项待完成内容</span></summary><ul>${tasks.map(t=>`<li class="${checks[t.id]===true?'done':''}"><div><strong>${t.title} · ${t.focus}</strong></div>${checkbox({...t,date:'待完成'})}</li>`).join('')}</ul></details>`;
    }).join('');
  }
  function render(){
    const prefs={readingYear:Number(readingInput.value),minorYear:Number(minorInput.value)},error=byId('plan-error');
    try{current=model.generate(prefs);}catch(err){error.hidden=false;error.textContent=err.message;return;}
    error.hidden=true;error.textContent='';store(PREFS_KEY,prefs);
    byId('reading-total').textContent=current.readingCount+'篇';
    const r=current.lastReading,m=current.lastMinor,rev=current.lastReview;
    const textNumbers=['','一','二','三','四'];
    byId('reading-summary').textContent=`本阶段安排${current.readingCount}篇新阅读`;
    byId('minor-summary').textContent=`本阶段安排${current.minorCount}项小三门内容`;
    byId('reading-reach').textContent=`${r.year}年第${textNumbers[r.textNo]}篇（T${r.textNo}）`;
    byId('reading-reach-date').textContent=`${model.shortDate(r.date)} 阅读课 · 本阶段共${current.readingCount}篇`;
    byId('minor-reach').textContent=`${m.year}年${m.title}`;
    byId('minor-reach-date').textContent=model.shortDate(m.date)+' 完成该项学习安排';
    byId('review-boundary').textContent=current.reviewPending.length?`截止前的对应复盘安排到${rev.focus}（${model.shortDate(rev.date)}）；${current.reviewPending.map(t=>t.focus).join('、')}的复盘列入待完成任务。`:`对应阅读复盘已安排至${rev.focus}（${model.shortDate(rev.date)}），余下时间用于巩固。`;
    byId('cutoff-status').textContent=`计划统一于12月18日结束。${current.deferred.length?'尚未排入的内容保留在下方“待完成任务”。':'所选内容已全部排入，余下时间安排自主复盘。'}`;
    byId('schedule-range').textContent='2026年10月26日—12月18日';
    byId('week-nav').innerHTML=current.visibleWeeks.map(w=>`<a href="#week-${w.number}">${w.label}</a>`).join('');
    byId('schedule-weeks').innerHTML=current.visibleWeeks.map(weekHTML).join('');renderDeferred();
    byId('completion-note').textContent=`截至12月18日：新阅读安排到${r.focus}，小三门安排到${m.year}年${m.title}。`;
    byId('plan-announcement').textContent=`计划已更新：固定到12月18日，新阅读安排到${r.focus}。`;
  }
  readingInput.addEventListener('change',render);minorInput.addEventListener('change',render);
  document.addEventListener('change',event=>{
    const input=event.target;if(!input.matches('input[data-task]'))return;
    checks[input.dataset.task]=input.checked;store(CHECKS_KEY,checks);
    const row=input.closest('.deferred-week li');if(row)row.classList.toggle('done',input.checked);
    if(current.deferred.length)byId('deferred-count').textContent=current.deferred.filter(t=>checks[t.id]!==true).length+'项未完成';
  });
  render();
})();
