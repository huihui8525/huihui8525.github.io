(() => {
  'use strict';
  const ASSETS = '/baoge/reading-review/course-guide/assets/';
  // Chapter ranges and overlay coordinates match the approved free guides.
  const COURSES = {
    full: {
      title:'全程班', guide:'full-course', image:'full-course.png',
      english1:{title:'英语一',directory:'写作保命课（合并版）',large:'46—51',small:'52—54',last:54},
      english2:{title:'英语二',directory:'写作保命课（合并版）',large:'46—48',small:'52—54',last:54,skip:'第49—51节漫画暂时不听。'}
    },
    writing: {
      title:'写作班', guide:'writing-course',
      english1:{title:'英语一',directory:'英语一（合并版）',image:'writing-english1.png',large:'2—7',small:'8—10',last:10},
      english2:{title:'英语二',directory:'英语二（合并版）',image:'writing-english2.png',large:'11—13',small:'17—19',last:19,skip:'第14—16节模板二不用听。'}
    }
  };
  let dialog, previousFocus;
  function buttons(day, role) {
    if (!day || day.kind !== 'lecture' || ![1,2].includes(day.day) || !COURSES[role]) return '';
    return `<div class="dp-lesson-options" aria-label="选择英语一或英语二查看课程图片">${['english1','english2'].map(exam=>{
      const config=COURSES[role][exam], range=day.day===1?config.large:config.small;
      return `<button type="button" class="dp-lesson-button" data-lesson-role="${role}" data-lesson-exam="${exam}" data-lesson-day="${day.day}" aria-haspopup="dialog"><span><b>${config.title}</b><em>第${range}节</em></span><small>查看图片 →</small></button>`;
    }).join('')}</div>`;
  }
  function picture(kind, image, description, exam, day) {
    const find=kind==='find';
    const box=find?'0 0 640 640':day===1?'20 756 1280 1445':'20 2195 1280 375';
    let marks='';
    if (!find) {
      const y=day===1?850:2205, height=day===1?(exam==='english1'?1340:637):355;
      marks=`<rect class="dp-course-mark" x="23" y="${y}" width="1274" height="${height}" rx="16"/>`;
      if(day===1&&exam==='english2')marks+='<rect class="dp-course-skip" x="23" y="1510" width="1274" height="680" rx="16"/>';
    }
    return `<figure class="dp-lesson-figure ${find?'dp-find-figure':''}"><figcaption>${description}</figcaption><button type="button" class="dp-figure-toggle" aria-expanded="false" aria-label="放大查看：${description}"><span class="dp-figure-surface"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${description}"><image href="${ASSETS+image}" width="${find?640:1320}" height="${find?640:2868}"/>${marks}</svg></span><span class="dp-zoom-label">点击图片放大查看</span></button></figure>`;
  }
  function ensureDialog() {
    if(dialog)return dialog;
    dialog=document.createElement('dialog');
    dialog.className='dp-lesson-dialog';
    dialog.setAttribute('aria-labelledby','dp-lesson-title');
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
      document.body.classList.remove('dp-dialog-open');
      if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
    });
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
    });
    return dialog;
  }
  function openLesson(button) {
    const role=button.dataset.lessonRole, exam=button.dataset.lessonExam, day=Number(button.dataset.lessonDay);
    const course=COURSES[role], config=course?.[exam];
    if(!config||![1,2].includes(day))return;
    previousFocus=button;
    const subject=day===1?'大作文':'小作文', range=day===1?config.large:config.small;
    const modal=ensureDialog();
    modal.innerHTML=`<header class="dp-dialog-toolbar"><div><span>${course.title} · ${config.title}</span><h2 id="dp-lesson-title">${subject}模板 · 第${range}节</h2></div><button type="button" class="dp-dialog-close" aria-label="关闭听课图片">关闭 ×</button></header>
      <div class="dp-dialog-content"><p class="dp-lesson-intro">第${day}天：听${subject}模板课程，跟着下面两步找到课程。</p>
      <section class="dp-lesson-step"><h3><span>①</span> 在B站打开已报名的课程</h3><p>我的 → 我的课程 → 已购课程 → 找到报名课程</p>${picture('find','find-course.jpg','如何找到B站课程',exam,day)}</section>
      <section class="dp-lesson-step"><h3><span>②</span> 进入目录「${config.directory}」</h3><div class="dp-lesson-range">${config.title} · ${subject} <strong>第${range}节</strong></div>
      ${day===1?`<p>${exam==='english1'?'学习模板一和模板二。':'学习模板一：图表原因分析。'+config.skip}</p>`:''}
      <p class="dp-figure-key">红框：本次需要听${day===1&&exam==='english2'?'　灰框：跳过':''}</p>
      ${picture('directory',config.image||course.image,`${course.title}${config.title}${subject}课程目录`,exam,day)}
      ${day===2?`<p class="dp-lesson-note">截图没有展示完整的小作文列表。在B站目录继续向下滑动，听到第${config.last}节。</p>`:''}</section>
      <a class="dp-guide-link" href="/baoge/reading-review/course-guide/${course.guide}/?exam=${exam}">查看完整听课指南 <span aria-hidden="true">→</span></a></div>`;
    modal.showModal();modal.scrollTop=0;
    document.body.classList.add('dp-dialog-open');
    modal.querySelector('.dp-dialog-close').focus({preventScroll:true});
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('button');
    if(!button)return;
    if(button.matches('[data-lesson-role]'))return openLesson(button);
    if(button.matches('.dp-dialog-close'))return dialog?.close();
    if(button.matches('.dp-figure-toggle')) {
      const expanded=button.getAttribute('aria-expanded')!=='true';
      button.setAttribute('aria-expanded',String(expanded));
      button.classList.toggle('is-expanded',expanded);
      button.querySelector('.dp-zoom-label').textContent=expanded?'图片已放大，可左右滑动；点击恢复':'点击图片放大查看';
    }
  });
  window.BaogeDailyLessons={buttons};
})();
