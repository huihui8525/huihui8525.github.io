(() => {
'use strict';
const BASE='/baoge/reading-review/'; let variant;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const md = value => { const [,m,d] = value.split('-');return `${+m}月${+d}日`; };
  const period = data => `${data.startDate.slice(0,4)}年${md(data.startDate)}—${data.startDate.slice(0,4)===data.endDate.slice(0,4)?'':data.endDate.slice(0,4)+'年'}${md(data.endDate)}`;
  const lessonButtons = (day, role) => window.BaogeDailyLessons?.buttons(day, role) || '';
  function todayCard(data) {
    const active = data.phase==='active';
    const title = active ? data.todayTask.title : data.phase==='finished' ? '六周计划已结束' : '你的六周计划即将开始';
    const detail = active ? data.todayTask.detail || '适当休息，调整状态。' : data.phase==='finished' ? '完整安排仍保留在下方，可以随时回看和复习。' : `计划将于${md(data.startDate)}开始，${data.theoryCompleted?'准备好阅读真题与作文练习。':'先准备好学习写作模板。'}`;
    const right = active ? `${data.currentStage==='warmup'?'热身周':'第'+data.currentWeek+'周'} · 第${data.dayOfWeek}天` : data.phase==='finished' ? '42天日程' : '等待开始';
    return `<section class="dp-today" aria-label="今日安排"><div class="dp-today-top"><span>${md(data.today)}${active?' '+data.todayTask.weekday:''} · 今日安排</span><b>${right}</b></div><h2>${esc(title)}</h2><p>${esc(detail)}</p>${active?lessonButtons(data.todayTask,data.role):''}<div class="dp-progress" aria-hidden="true"><span style="width:${data.elapsedDays/42*100}%"></span></div><div class="dp-progress-note"><span>${active?'第'+data.currentDay+'天 / 共42天':data.phase==='finished'?'本阶段日程已结束':'从第1天开始'}</span><span>${md(data.startDate)} → ${md(data.endDate)}</span></div></section>`;
  }
  function rhythm(data) {
    const labels={reading:'阅读',writing:'写作练习',translation:'翻译 / 新题型',rest:variant==='working'?'轻量复习':'休息'};
    const guide = data.role==='writing' ? 'writing-course/' : 'full-course/';
    const warmup = data.weeks[0], hasWarmup=!data.theoryCompleted;
    const trainingWeek=data.weeks[hasWarmup?1:0];
    return `<h2 class="dp-section-title">六周学习节奏</h2><p>${hasWarmup?'第1周先热身，第2周起从2016年阅读开始。':'理论已经学完，从第1周开始阅读和作文练习，连续训练6周。'}</p>
      <section class="dp-warmup-overview" aria-labelledby="warmup-overview-title">
        <header><div><span class="dp-overview-kicker">${hasWarmup?'先完成这七天':'从这一周开始练习'}</span><h3 id="warmup-overview-title">第1周 · ${hasWarmup?'热身周':'正式训练'}</h3></div><span>${md(warmup.startDate)}—${md(warmup.endDate)}</span></header>
        <ol class="dp-warmup-list">${warmup.days.map(d=>`<li${d.isToday?' class="is-today" aria-current="date"':''}><div><b>第${d.dayOfWeek}天</b><time datetime="${d.date}">${md(d.date)}</time></div><div><strong>${esc(d.title)}</strong>${d.kind==='method'?`<small>${esc(d.detail.split('：')[0])}</small>`:''}</div>${d.isToday?'<span class="dp-overview-today">今天</span>':''}</li>`).join('')}</ol>
        <a class="dp-guide-link" href="${BASE}course-guide/${guide}">查看听课指南 <span aria-hidden="true">→</span></a>
      </section>
      <h3 class="dp-rhythm-title">第${hasWarmup?'2':'1'}—6周 · 每周安排</h3><p class="dp-rhythm-note">从${md(data.trainingStartDate)}开始，按下表推进；作文练习按周接着往下做。</p>
      <div class="dp-table-wrap"><table class="dp-table"><thead><tr><th scope="col">节奏</th><th scope="col">任务</th><th scope="col">安排</th></tr></thead><tbody>${trainingWeek.days.map((d,i)=>`<tr><td>第${i+1}天</td><td><span class="dp-task-tag ${d.kind}">${labels[d.kind]}</span></td><td>${esc(d.detail||'休息一天')}</td></tr>`).join('')}</tbody></table></div>
      <section class="dp-writing-roadmap" aria-labelledby="writing-roadmap-title"><h3 id="writing-roadmap-title">六周作文练习顺序</h3><ol>${data.weeks.map(w=>`<li><span>第${w.week}周${w.stage==='warmup'?' · 热身':''}</span><strong>${w.days.filter(d=>d.kind==='writing').map(d=>esc(d.title.replace('作文练习',''))).join('、')}</strong></li>`).join('')}</ol><p>预测练习按课程开放情况和赠送次数使用。</p></section>`;
  }
  function weeks(data) {
    return `<h2 class="dp-section-title">六周具体安排</h2><p>${data.theoryCompleted?'6周正式训练，作文从第1次开始。':'1周热身＋5周正式训练。'}日期和星期已按你选择的开始日期排好。</p><nav class="dp-weeks-nav" aria-label="跳转到各周">${data.weeks.map(w=>`<a href="#week-${w.week}" class="${data.currentWeek===w.week?'is-current':''}">${w.stage==='warmup'?'热身周':'第'+w.week+'周'}</a>`).join('')}</nav>${data.weeks.map(w=>`<section class="dp-week ${w.stage==='warmup'?'dp-warmup-week':''}" id="week-${w.week}" aria-label="第${w.week}周安排"><header class="dp-week-head"><span class="dp-week-number" aria-hidden="true">0${w.week}</span><div><h3>第${w.week}周${w.stage==='warmup'?' · 热身周':''}</h3><p>${md(w.startDate)}—${md(w.endDate)}</p></div></header><div class="dp-week-chips">${(w.stage==='warmup'?['听写作课','两次作文练习','阅读四步法']:w.readings).map(r=>`<span>${esc(r)}</span>`).join('')}</div><ul class="dp-days">${w.days.map(d=>`<li class="${d.kind}${d.isToday?' is-today':''}"${d.isToday?' aria-current="date"':''}><div class="dp-date"><b>第${d.dayOfWeek}天${d.isToday?'<span class="dp-today-mark">今天</span>':''}</b><time datetime="${d.date}">${md(d.date)} ${d.weekday}</time></div><div class="dp-day-task"><strong>${esc(d.title)}</strong>${d.detail?`<p>${esc(d.detail)}</p>`:''}${lessonButtons(d,data.role)}</div></li>`).join('')}</ul></section>`).join('')}<p class="dp-bottom">日期表示学习安排，不代表你已完成任务。写作练习与批改按原课程权限使用。<br>六周结束后，你仍可以回看完整计划。</p>`;
  }

window.BaogePlanView={period,render(data){variant=data.variant;document.body.dataset.variant=variant;return todayCard(data)+rhythm(data)+weeks(data);}};
})();
