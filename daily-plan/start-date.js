(() => {
 'use strict';
 const API='/baoge/reading-review/daily-plan/api/';
 const md=s=>{const [y,m,d]=s.split('-');return `${y}年${+m}月${+d}日`;};
 const add=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 const allowed=s=>/^2026-(10|11)-/.test(s);
 const $=id=>document.getElementById(id);
 let dirty=false,busy=false,data=null,success='';
 function html(d){
  const saved=d.dateSettings;
  if(!saved)return '';
  return `<section class="np-date" id="start-date" aria-labelledby="start-date-title"><h2 id="start-date-title" tabindex="-1">你准备从哪一天开始？</h2><p class="np-current">当前开始日期：<strong>${md(d.startDate)}</strong><span>${saved.source==='selected'?'已保存你的选择':'默认按入班日期'}</span></p><form id="new-start-form"><div class="np-shortcuts" role="group" aria-label="快速选择开始日期">${[[-1,'昨天'],[0,'今天'],[1,'明天']].map(([n,label])=>`<button type="button" data-offset="${n}" title="${md(add(d.today,n))}" aria-pressed="false"${allowed(add(d.today,n))?'':' disabled'}>${label}</button>`).join('')}<button type="button" id="other-date" aria-pressed="false">其他日期</button></div><div class="np-calendar"><span>2026年</span><label><span class="np-sr">月份</span><select id="new-month" aria-label="开始月份"><option value="10">10月</option><option value="11">11月</option></select></label><label><span class="np-sr">日期</span><select id="new-day" aria-label="开始日期"></select></label></div><p id="date-adjustment" class="np-adjust" role="status"></p><p id="new-date-preview" class="np-preview"></p><div class="np-actions"><button class="np-save" id="save-new-date" type="submit">保存开始日期</button><button class="np-cancel" id="cancel-new-date" type="button" hidden>取消修改</button></div><p class="np-note">从所选日期开始安排6周，第一周为热身周。学生版和在职版共用此日期。</p><p id="new-date-message" class="np-message" role="status"></p></form></section>`;
 }
 function value(){return `2026-${$('new-month').value}-${$('new-day').value.padStart(2,'0')}`;}
 function days(day){
  const count=$('new-month').value==='10'?31:30;
  $('new-day').replaceChildren(...Array.from({length:count},(_,i)=>new Option(`${i+1}日`,String(i+1))));
  $('new-day').value=String(Math.min(Number(day),count));
  $('date-adjustment').textContent=day>count?'11月有30天，已调整为11月30日。':'';
 }
 function change(){
  const start=value(),end=add(start,41);dirty=start!==data.startDate;
  const diff=Math.round((Date.parse(data.today+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000);
  const status=diff<0?`将在${md(start)}开始热身周。`:diff>=42?'所选计划已结束，可回看完整安排。':`今天对应第${diff+1}天${diff<7?'，属于热身周':''}。`;
  $('new-date-preview').textContent=`${dirty?'保存后安排':'六周安排'}：${md(start)}—${md(end)} · 42天。${status}`;
  $('save-new-date').disabled=busy||!dirty;$('cancel-new-date').hidden=!dirty;
  let match=false;
  document.querySelectorAll('[data-offset]').forEach(b=>{const selected=add(data.today,+b.dataset.offset)===start;match ||=selected;b.setAttribute('aria-pressed',String(selected));});
  $('other-date').setAttribute('aria-pressed',String(!match));
 }
 function fill(start){$('new-month').value=String(+start.split('-')[1]);days(+start.split('-')[2]);change();}
 function clearMessage(){$('new-date-message').textContent='';$('new-date-message').classList.remove('is-error');}
 function setBusy(v){busy=v;if(!$('new-start-form'))return;document.querySelectorAll('#new-start-form button,#new-start-form select').forEach(b=>b.disabled=v);if(!v){document.querySelectorAll('[data-offset]').forEach(b=>b.disabled=!allowed(add(data.today,+b.dataset.offset)));change();}}
 function mount(d,reload){
  data=d;dirty=false;busy=false;
  if(!$('new-start-form'))return;
  fill(allowed(d.startDate)?d.startDate:'2026-11-30');
  $('new-date-message').textContent=success;success='';
  document.querySelectorAll('[data-offset]').forEach(b=>b.addEventListener('click',()=>{clearMessage();fill(add(data.today,+b.dataset.offset));}));
  $('other-date').addEventListener('click',()=>$('new-month').focus());
  $('new-month').addEventListener('change',()=>{clearMessage();days($('new-day').value);change();});
  $('new-day').addEventListener('change',()=>{clearMessage();$('date-adjustment').textContent='';change();});
  $('cancel-new-date').addEventListener('click',()=>{clearMessage();fill(data.startDate);});
  $('new-start-form').addEventListener('submit',async event=>{
   event.preventDefault();if(busy||!dirty)return;clearMessage();setBusy(true);
   const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6500);
   try{
    const response=await fetch(API+'save-start',{method:'POST',credentials:'same-origin',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json','X-New-Plan-CSRF':data.dateSettings.csrf},body:JSON.stringify({startDate:value(),revision:data.dateSettings.revision})});
    const result=await response.json();
    if(response.status===409){dirty=false;success='日期已在另一页面修改，已重新载入，请核对。';await reload(true);return;}
    if(!response.ok)throw new Error(response.status===401?'登录已失效，请重新登录。':result.error||'保存失败，请稍后重试。');
    dirty=false;success=`已保存，从${md(result.startDate)}开始。重新登录后仍会保留。`;await reload(true);
    $('new-date-message')?.scrollIntoView({block:'nearest'});
   }catch(error){$('new-date-message').textContent=error.name==='AbortError'?'保存结果暂未确认，请刷新后核对日期。':error.message;$('new-date-message').classList.add('is-error');}
   finally{clearTimeout(timer);setBusy(false);}
  });
 }
 function summary(d){return `<div class="np-date-summary"><span>开始日期：${md(d.startDate)} · ${d.dateSettings?.source==='selected'?'按你的选择':'按入班日期'}</span><a href="index.html#start-date">调整开始日期 →</a></div>`;}
 window.BaogeNewStart={html,mount,summary,isEditing:()=>dirty||busy};
})();
