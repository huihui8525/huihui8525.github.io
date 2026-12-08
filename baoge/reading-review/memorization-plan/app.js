(() => {
  'use strict';
  const $ = id => document.getElementById(id), API = './api/';
  let state = null, pending = null, busy = false, refreshTimer;
  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const md = v => `${+v.slice(5,7)}月${+v.slice(8,10)}日`;
  const add = (value, days) => {if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return '';const d=new Date(value+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return isNaN(d)?'':d.toISOString().slice(0,10);};
  function message(text, error=false) { $('status').textContent=text; $('status').classList.toggle('error',error); }
  function failure(error) {
    message(error.message,true);
    if([401,403].includes(error.status)) {
      state=null;pending=null;
      ['settings-card','saved-bar','today-card','plan','preview-actions'].forEach(id=>$(id).hidden=true);
      $('retry').hidden=false;
    } else if(error.status===409) {pending=null;$('preview-actions').hidden=true;$('retry').hidden=false;}
    $('status').scrollIntoView({block:'center'});
  }
  function working(value) {busy=value;document.querySelectorAll('#settings-form button,#save,#edit,#cancel').forEach(el=>el.disabled=value);}
  async function request(endpoint, data) {
    const controller = new AbortController(), timer = setTimeout(()=>controller.abort(),12000);
    try {
      const r = await fetch(API+endpoint, {cache:'no-store', credentials:'same-origin', signal:controller.signal,
        ...(data?{method:'POST',headers:{'Content-Type':'application/json','X-Memorization-CSRF':state.csrf},body:JSON.stringify(data)}:{})});
      const result = await r.json();
      if(!r.ok) { const e=new Error(result.error||'暂时无法读取规划，请稍后重试。');e.status=r.status;throw e; }
      return result;
    } catch(e) {if(e.name==='AbortError')throw new Error('读取时间较长，请检查网络后重试。');throw e;} finally {clearTimeout(timer);}
  }
  const settings = () => ({exam:document.querySelector('input[name=exam]:checked').value,startDate:$('start-date').value,
    secondStart:$('second-mode').value==='custom'?$('second-date').value:null,thirdStart:$('third-mode').value==='custom'?$('third-date').value:null});
  function showDates() {
    let next=add($('start-date').value,15);
    ['second','third'].forEach((name,i)=>{
      const manual=$(name+'-mode').value==='custom', field=$(name+'-date');
      field.hidden=!manual;field.required=manual;field.disabled=!manual;$(name+'-label').hidden=!manual;
      if(manual&&!field.value)field.value=next;
      const start=manual?field.value:next, end=add(start,i===0?6:4);
      $(name+'-auto').textContent=start&&end?`${manual?'本遍安排':'自动安排'}：${md(start)}—${md(end)}${i===0?' · 7天':' · 5天'}`:'';
      next=add(start,7);
    });
  }
  function fillForm(s) {
    document.querySelector(`input[name=exam][value=${s.exam}]`).checked=true;
    $('start-date').value=s.startDate;
    ['second','third'].forEach(name=>{$(name+'-mode').value=s[name+'Start']?'custom':'auto';$(name+'-date').value=s[name+'Start']||'';});
    $('later-settings').open=!!(s.secondStart||s.thirdStart);showDates();
  }
  function lessons(day) {
    return '<div class="day-lessons">'+day.lessons.map(l=>`<a class="lesson" href="${esc(l.url)}"><span class="lesson-title">${esc(l.title)}</span><span class="listen">去带背 →</span></a>`).join('')+'</div>';
  }
  function todayCard(plan) {
    const card=$('today-card');card.hidden=!plan;if(!plan)return;
    const t=plan.todayTask;
    let title,desc,content='';
    if(t){title=`${t.roundName} · 第${t.day}天`;desc=`${md(t.date)} ${t.weekday}，今天完成${t.lessons.length}次带背。`;content=lessons(t);}
    else if(plan.phase==='upcoming'){title='你的规划即将开始';desc=`从${md(plan.rounds[0].startDate)}开始第一遍，今天可以先熟悉带背内容。`;}
    else if(plan.phase==='gap'){title='今天是两遍之间的休息日';desc=`下一次安排：${md(plan.nextTask.date)}，${plan.nextTask.roundName}第${plan.nextTask.day}天。`;}
    else{title='三轮日程已结束';desc='可以回看每天的带背内容，也可以调整日期重新安排。日程结束不代表背诵已完成。';}
    card.innerHTML=`<span class="eyebrow">今天该背什么 · ${md(plan.today)}</span><h2 id="today-title">${esc(title)}</h2><p>${esc(desc)}</p>${content}`;
  }
  function renderPlan(plan) {
    const mount=$('plan');mount.hidden=false;
    const total=`共${plan.studyDays}个背诵日${plan.calendarDays>27?`，含间隔共${plan.calendarDays}天`:''} · ${plan.settings.exam==='english1'?'英语一':'英语二'}`;
    const overview='<nav class="overview" aria-label="跳转到各遍">'+plan.rounds.map(r=>`<a href="#round-${r.number}"><b>${r.name}</b><span>${md(r.startDate)}—${md(r.endDate)}</span><small>${r.duration}天</small></a>`).join('')+'</nav>';
    mount.innerHTML=`<p class="schedule-note">${total}</p>${overview}`+plan.rounds.map(r=>`<details class="round" data-round="${r.number}" id="round-${r.number}" open><summary><div><strong>${r.name}</strong><small>${md(r.startDate)}—${md(r.endDate)} · ${r.rhythm}</small></div></summary>${r.days.map(d=>`<article class="day${d.isToday?' is-today':''}" data-date="${d.date}"><div class="day-meta"><b>${md(d.date)} ${d.weekday}</b><span>第${d.day}天</span>${d.isToday?'<span class="today-badge">今天</span>':''}</div>${lessons(d)}</article>`).join('')}</details>`).join('');
    mount.querySelectorAll('.overview a').forEach(a=>a.addEventListener('click',()=>{document.querySelector(a.hash).open=true;}));
  }
  function savedView() {
    pending=null;$('preview-actions').hidden=true;$('saved-bar').hidden=!state.saved;$('cancel').hidden=!state.saved;
    $('settings-card').hidden=!!state.saved;
    fillForm(state.saved?state.saved.settings:{exam:'english2',startDate:state.today,secondStart:null,thirdStart:null});
    todayCard(state.plan);
    if(state.plan){renderPlan(state.plan);$('saved-summary').textContent=`${md(state.plan.rounds[0].startDate)}—${md(state.plan.rounds[2].endDate)} · 27个背诵日`;}
    else {$('plan').hidden=true;}
  }
  async function load() {
    working(true);$('retry').hidden=true;message('正在读取你的规划…');
    try{state=await request('state');savedView();message(state.saved?'日期已保存，今天的安排已更新。':'先选择开始日期，再生成你的三轮日程。');}
    catch(e){message(e.message,true);$('retry').hidden=false;$('settings-card').hidden=true;$('saved-bar').hidden=true;$('today-card').hidden=true;$('plan').hidden=true;$('preview-actions').hidden=true;state=null;}
    finally{working(false);}
  }
  $('settings-form').addEventListener('input',()=>{pending=null;$('preview-actions').hidden=true;showDates();if(state?.plan)renderPlan(state.plan);else $('plan').hidden=true;});
  $('settings-form').addEventListener('change',showDates);
  document.querySelectorAll('[data-offset]').forEach(button=>button.addEventListener('click',()=>{
    $('start-date').value=add(state.today,+button.dataset.offset);$('start-date').dispatchEvent(new Event('input',{bubbles:true}));
  }));
  $('settings-form').addEventListener('submit',async event=>{
    event.preventDefault();if(busy||!state)return;working(true);message('正在生成三轮日程…');
    try{const data=await request('preview',{settings:settings()});pending=data.plan;renderPlan(pending);$('preview-actions').hidden=false;
      message('日程已生成，请核对后保存。');$('preview-actions').scrollIntoView({block:'center',behavior:'smooth'});}
    catch(e){failure(e);}finally{working(false);}
  });
  $('save').addEventListener('click',async()=>{
    if(busy||!pending||!state)return;working(true);message('正在保存…');
    try{const data=await request('save',{settings:pending.settings,revision:state.saved?.revision||0});state={...state,...data};savedView();message('规划已保存。下次进入，仍会保留这份安排。');$('today-card').scrollIntoView({block:'start',behavior:'smooth'});}
    catch(e){failure(e);}finally{working(false);}
  });
  $('edit').addEventListener('click',()=>{$('settings-card').hidden=false;$('generate').textContent='预览调整后的规划';message('修改日期后，先预览，再保存。');$('settings-card').scrollIntoView({block:'start'});});
  $('cancel').addEventListener('click',()=>{savedView();message('已保留原来的规划。');});
  $('retry').addEventListener('click',load);
  async function refreshToday(){
    if(!state||busy||!$('settings-card').hidden||pending)return;
    try{const data=await request('state');state=data;savedView();}catch(e){if([401,403].includes(e.status))failure(e);}
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)load();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshToday();});
  refreshTimer=setInterval(refreshToday,60000);
  load();
})();
