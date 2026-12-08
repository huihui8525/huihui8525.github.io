(() => {
  'use strict';
  const $=id=>document.getElementById(id), API='/baoge/reading-review/daily-plan/custom/api/';
  let saved=null, csrf='', today='', busy=false, loading=false;
  const md = value => {const [y,m,d]=value.split('-');return `${y}年${+m}月${+d}日`;};
  async function request(path, body) {
    const controller=typeof AbortController==='undefined'?null:new AbortController();let timer;
    try {
      const response=await Promise.race([
        fetch(API+path,{credentials:'same-origin',cache:'no-store',...(controller?{signal:controller.signal}:{}),
          ...(body?{method:'POST',headers:{'Content-Type':'application/json','X-Custom-Plan-CSRF':csrf},body:JSON.stringify(body)}:{})}),
        new Promise((_,reject)=>{timer=setTimeout(()=>{controller?.abort();reject(new Error('请求超时，请稍后重试。'));},6500);})
      ]);
      const data=await response.json();
      if(!response.ok){const e=new Error(data.error || (response.status===401?'请先登录后查看。':response.status===403?'当前账号不适用自主规划，请返回学习中心查看。':'暂时无法读取规划，请稍后重试。'));e.code=response.status;throw e;}
      return data;
    } catch(e) {if(e.name==='AbortError')throw new Error('请求超时，请稍后重试。');throw e;} finally {clearTimeout(timer);}
  }
  function startValue(){return `2026-${$('start-month').value}-${$('start-day').value.padStart(2,'0')}`;}
  function theoryValue(){return document.querySelector('input[name=theoryCompleted]:checked').value==='true';}
  function modePreview(){
    $('mode-preview').textContent=theoryValue()?'直接训练：第1周开始阅读和作文练习，连续安排6周。作文从第1次开始。':'含热身周：先用1周听课、完成前2次作文练习，再用5周按计划推进。';
  }
  function datePreview(){
    const start=startValue(), end=new Date(start+'T00:00:00Z');end.setUTCDate(end.getUTCDate()+41);
    $('date-preview').textContent=`将安排：${md(start)}—${md(end.toISOString().slice(0,10))} · 共42天`;
  }
  function populateDays(preferred, announce=false){
    const count=$('start-month').value==='10'?31:30, before=Number(preferred)||1;
    $('start-day').replaceChildren(...Array.from({length:count},(_,i)=>new Option(`${i+1}日`,String(i+1))));
    $('start-day').value=String(Math.min(before,count));
    $('date-adjustment').textContent=announce && before>count?'11月有30天，已将开始日期调整为11月30日。':'';
    datePreview();
  }
  function fillForm(){
    const initial=saved?.startDate || (today.startsWith('2026-10-')||today.startsWith('2026-11-')?today:'2026-10-15');
    $('start-month').value=String(+initial.split('-')[1]);populateDays(+initial.split('-')[2]);
    document.querySelector(`input[name=variant][value=${saved?.variant||'student'}]`).checked=true;
    document.querySelector(`input[name=theoryCompleted][value=${saved?.theoryCompleted===true}]`).checked=true;
    modePreview();
    $('generate').textContent=saved?'保存调整并重新排期':'生成我的六周计划';
    $('cancel-edit').hidden=!saved;$('edit-note').hidden=!saved;
  }
  function setBusy(value){busy=value;document.querySelectorAll('#plan-form button,#plan-form select,#plan-form input,#edit-date,.cp-tabs button').forEach(el=>el.disabled=value);}
  function render(data, focus=false){
    saved=data.saved;csrf=data.csrf;today=data.today;
    $('page-message').textContent='';$('setup').hidden=!!saved;$('saved-summary').hidden=!saved;$('generated').hidden=!saved;
    $('form-error').textContent='';fillForm();
    if(!saved)return;
    const plan=data.plan;
    $('saved-start').textContent=md(saved.startDate);
    $('saved-mode').textContent=saved.theoryCompleted?'直接训练 · 理论已学完':'含热身周 · 先听课再练习';
    $('plan-title').textContent=`${plan.version.title} · 六周学习计划`;
    $('plan-summary').textContent=plan.version.summary;
    document.querySelectorAll('.cp-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.variant===saved.variant)));
    $('plan-period').replaceChildren();
    const dates=document.createElement('span');dates.textContent=window.BaogePlanView.period(plan);
    const badge=document.createElement('span');badge.className='dp-badge';badge.textContent=saved.theoryCompleted?'直接训练':'含热身周';$('plan-period').append(dates,badge);
    $('plan-content').innerHTML=window.BaogePlanView.render(plan);
    if(focus)$('plan-title').focus({preventScroll:true});
  }
  async function load(){
    if(loading||busy)return;loading=true;
    try{render(await request('plan'));}catch(e){$('page-message').textContent=e.message;$('setup').hidden=true;$('saved-summary').hidden=true;$('generated').hidden=true;}finally{loading=false;}
  }
  async function save(start,variant,theoryCompleted){
    if(busy)return;setBusy(true);$('form-error').textContent='';$('page-message').textContent='';
    try{render(await request('save',{startDate:start,variant,theoryCompleted,revision:saved?.revision||0}),true);}
    catch(e){
      if(e.code===409){try{render(await request('plan'));}catch(_){}$('page-message').textContent='计划已在另一页面调整，已重新载入。请核对后再修改。';}
      else if(e.code===401||e.code===403){$('page-message').textContent=e.message;$('setup').hidden=true;$('saved-summary').hidden=true;$('generated').hidden=true;}
      else if(!$('setup').hidden){$('form-error').textContent=e.message;}
      else{$('page-message').textContent=e.message;}
    }finally{setBusy(false);}
  }
  $('start-month').addEventListener('change',()=>populateDays($('start-day').value,true));
  $('start-day').addEventListener('change',()=>{$('date-adjustment').textContent='';datePreview();});
  document.querySelectorAll('input[name=theoryCompleted]').forEach(el=>el.addEventListener('change',modePreview));
  $('plan-form').addEventListener('submit',e=>{e.preventDefault();save(startValue(),new FormData(e.target).get('variant'),theoryValue());});
  $('edit-date').addEventListener('click',()=>{fillForm();$('setup').hidden=false;$('saved-summary').hidden=true;$('generated').hidden=true;$('form-error').textContent='';$('start-month').focus();});
  $('cancel-edit').addEventListener('click',()=>{$('setup').hidden=true;$('saved-summary').hidden=false;$('generated').hidden=false;});
  document.querySelectorAll('.cp-tabs button').forEach(b=>b.addEventListener('click',()=>{if(saved&&b.dataset.variant!==saved.variant)save(saved.startDate,b.dataset.variant,saved.theoryCompleted===true);}));
  window.addEventListener('pageshow',load);
})();
