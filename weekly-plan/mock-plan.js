(() => {
  'use strict';
  const model=window.MockPlan;if(!model)return;
  const KEY='baoge.returning-student.nov-exam.2026.mock.tasks.v1';
  const plan=model.generate(),byId=id=>document.getElementById(id);
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let checks={};
  try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))checks=saved;}catch(_){}
  function checkbox(t){
    if(t.kind==='rest')return '<span class="rest-check">休息</span>';
    return `<label class="check-label"><input type="checkbox" data-mock-task="${escape(t.id)}" aria-label="${escape(t.date+' '+t.title+' '+t.focus+'打卡')}" ${checks[t.id]===true?'checked':''}><span>打卡</span></label>`;
  }
  function weekHTML(w){
    const heads=w.days.map(t=>`<th scope="col">${t.weekday}<time datetime="${t.date}">${model.shortDate(t.date)}</time></th>`).join('');
    const cells=w.days.map(t=>`<td class="${t.kind}" data-task-id="${escape(t.id)}" ${t.kind==='mock-exam'?`id="mock-${t.year}"`:''}><div class="task"><span class="task-type">${t.title}</span><strong class="task-focus">${t.focus}</strong><div class="task-details">${t.details.map(d=>`<p>${escape(d)}</p>`).join('')}</div><p class="task-time">${t.footer}</p></div></td>`).join('');
    return `<section class="week-block" id="week-${w.number}" aria-labelledby="week-title-${w.number}"><h3 id="week-title-${w.number}"><span>${w.label}</span><span>${w.period}</span></h3><p class="mock-week-focus">${w.year}年真题 · 消化第${w.cycleWeek===1?'一':'二'}周</p><div class="table-scroll" tabindex="0" role="region" aria-label="${w.label}课表，可横向滑动"><table><caption>${w.label} ${w.period} 学习安排</caption><thead><tr>${heads}</tr></thead><tbody><tr>${cells}</tr><tr class="check-row">${w.days.map(t=>`<td>${checkbox(t)}</td>`).join('')}</tr></tbody></table></div></section>`;
  }
  byId('first-mock-check').innerHTML=checkbox(plan.firstMock);
  byId('mock-week-nav').innerHTML=plan.weeks.map(w=>`<a href="#week-${w.number}">${w.label}</a>`).join('');
  byId('mock-weeks').innerHTML=plan.weeks.map(weekHTML).join('');
  document.addEventListener('change',event=>{
    const input=event.target;if(!input.matches('input[data-mock-task]'))return;
    checks[input.dataset.mockTask]=input.checked;
    try{localStorage.setItem(KEY,JSON.stringify(checks));}catch(_){byId('mock-save-note').textContent='当前浏览器无法保存打卡；本次仍可正常使用，关闭后可能需要重新打卡。';}
  });
})();
