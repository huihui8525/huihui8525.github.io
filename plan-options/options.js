(() => {
  'use strict';
  const BASE='/baoge/reading-review/plan-options/', $=id=>document.getElementById(id);
  const module=location.pathname.endsWith('/memory/')?'memory':'daily';
  let csrf='',busy=false;
  const isMemory=module==='memory';document.body.classList.toggle('memory-options',isMemory);
  $('title').textContent=isMemory?'选择我的背诵规划':'选择我的每日规划';document.title=$('title').textContent+'｜27考研英语';
  $('intro').textContent=isMemory?'继续原来的背诵安排，或重新选择日期再出发。':'继续原六周安排，或选择适合现在开始的四周计划。';
  $('old-title').textContent=isMemory?'原背诵规划':'原六周学习规划';
  $('new-title').textContent=isMemory?'写作带背规划':'逆天改命规划';
  $('old-summary').textContent=isMemory?'沿用原来的三轮日期，接着你已经安排好的节奏。':'保留原来的学习节奏和开始日期，继续查看六周具体安排。';
  $('new-summary').textContent=isMemory?'重新设置三轮开始日期，让背诵跟上你现在的备考进度。':'从你选的那一天重新安排。学生版、在职版都可以选择。';
  $('old-rhythm').textContent=isMemory?'15天 → 7天 → 5天':'六周 · 42天';
  $('new-rhythm').textContent=isMemory?'15天 → 7天 → 5天':'最多四周 · 12月18日截止';
  $('choose-legacy').firstChild.textContent=isMemory?'继续原背诵规划 ':'继续原六周规划 ';
  $('choose-new').firstChild.textContent=isMemory?'使用写作带背规划 ':'使用逆天改命规划 ';
  $('foot').textContent=isMemory?'两版使用相同的15次带背课程和15／7／5天节奏，各自保留日期。每日规划的选择不会影响这里。':'第二周起，完整学习周安排3次作文批改、2篇阅读。较晚开始时，四周计划会在12月18日截短。';
  const md=value=>{const [,m,d]=value.split('-');return `${Number(m)}月${Number(d)}日`;};
  async function request(endpoint,body){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
    try{
      const r=await fetch(BASE+'api/'+endpoint,{credentials:'same-origin',cache:'no-store',signal:controller.signal,...(body?{method:'POST',headers:{'Content-Type':'application/json','X-Planner-Choice-CSRF':csrf},body:JSON.stringify(body)}:{})});
      const data=await r.json();if(!r.ok)throw Error(data.error||'暂时无法读取，请稍后重试。');return data;
    }finally{clearTimeout(timer);}
  }
  async function load(){
    $('status').textContent='正在读取你的规划…';$('retry').hidden=true;
    try{
      const data=await request('state?module='+module);csrf=data.csrf;
      for(const version of ['legacy','new']){
        $('last-'+version).hidden=data.last!==version;
        const start=data.starts[version];$(version==='legacy'?'old-date':'new-date').textContent=start?'已保存 · '+md(start)+'开始':version==='new'?'第一次使用时，另选开始日期':'尚未设置开始日期';
      }
      $('choices').hidden=false;$('status').textContent='';
    }catch(e){$('status').textContent=e.name==='AbortError'?'读取超时，请重新载入。':e.message;$('retry').hidden=false;}
  }
  for(const button of document.querySelectorAll('[data-version]'))button.addEventListener('click',async()=>{
    if(busy)return;busy=true;document.querySelectorAll('[data-version]').forEach(b=>b.disabled=true);$('status').textContent='';
    try{const data=await request('select',{module,version:button.dataset.version});location.assign(data.url);}
    catch(e){$('status').textContent=e.name==='AbortError'?'操作超时，请重试。':e.message;busy=false;document.querySelectorAll('[data-version]').forEach(b=>b.disabled=false);}
  });
  $('retry').addEventListener('click',load);window.addEventListener('pageshow',()=>{busy=false;document.querySelectorAll('[data-version]').forEach(b=>b.disabled=false);load();});
})();
