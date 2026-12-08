(() => {
  'use strict';
  const mount=document.getElementById('daily-plan-entry'), BASE='/baoge/reading-review/daily-plan/';
  async function get(path){
    const c=typeof AbortController==='undefined'?null:new AbortController();let timer;
    try{
      const r=await Promise.race([
        fetch(BASE+path,{cache:'no-store',credentials:'same-origin',...(c?{signal:c.signal}:{})}),
        new Promise((_,reject)=>{timer=setTimeout(()=>{c?.abort();reject(new Error('timeout'));},4500);})
      ]);
      if(!r.ok)throw new Error();return await r.json();
    }finally{clearTimeout(timer);}
  }
  async function refresh(){
    if(!mount)return;mount.hidden=true;mount.replaceChildren();
    try{
      const data=await get('api/status');
      let title, subtitle, period, link;
      const md=d=>{const [,m,day]=d.split('-');return `${+m}月${+day}日`;};
      if(data.eligible){
        title='你的每日规划';link=BASE;
        subtitle=data.phase==='finished'?'六周计划已结束，可回看完整安排':data.phase==='upcoming'?'你的六周计划即将开始':`今天是${data.currentStage==='warmup'?'热身周':'第'+data.currentWeek+'周'} · 第${data.dayOfWeek}天`;
        period=`${md(data.startDate)}—${md(data.endDate)} · 共6周`;
      }else if(data.reason==='existing_student'){
        const old=await get('custom/api/status');if(!old.eligible)return;
        title='我的每日规划';link=BASE+'custom/';
        subtitle=old.saved?'接着查看属于你的六周学习安排':'选择你的备考开始日期，生成专属六周安排';
        period=old.saved?`${md(old.saved.startDate)}开始 · ${old.versions[old.saved.variant].title} · 共6周`:'10月或11月开始 · 学生版 / 在职版';
      }else{return;}
      mount.setAttribute('aria-label',title);
      mount.innerHTML=`<a class="daily-entry" href="${link}" aria-label="${title}"><span class="daily-symbol" aria-hidden="true">▲</span><div class="daily-copy"><strong>${title}</strong><small>${subtitle}</small><span class="daily-period">${period}</span></div><span class="daily-arrow" aria-hidden="true">→</span></a>`;
      mount.hidden=false;
    }catch(_){mount.hidden=true;}
  }
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})();
