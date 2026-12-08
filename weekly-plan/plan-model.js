(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.ReturningPlan=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const START='2026-10-26',CUTOFF='2026-12-18',END_YEAR=2026,YEARS=[2021,2022,2023,2024];
  const DAYS=['周一','周二','周三','周四','周五','周六','周日'];
  const NAMES=['一','二','三','四','五','六','七','八','九','十','十一','十二'];
  function validDate(v){
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
    const d=new Date(v+'T00:00:00Z');
    return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===v;
  }
  function addDays(v,n){const d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function shortDate(v){return Number(v.slice(5,7))+'/'+Number(v.slice(8,10));}
  function longDate(v){return v.slice(0,4)+'年'+Number(v.slice(5,7))+'月'+Number(v.slice(8,10))+'日';}
  function generate(options={}){
    const readingYear=Number(options.readingYear??2024),minorYear=Number(options.minorYear??2024),cutoff=CUTOFF;
    if(!YEARS.includes(readingYear)||!YEARS.includes(minorYear))throw new Error('请选择2021—2024年的起始年份。');
    const readingWeeks=(END_YEAR-readingYear+1)*2,minorWeeks=(END_YEAR-minorYear+1)*2,curriculumWeeks=Math.max(8,readingWeeks,minorWeeks),weeks=[];
    for(let w=0;w<curriculumWeeks;w++){
      const monday=addDays(START,w*7),sunday=addDays(monday,6),ry=readingYear+Math.floor(w/2),my=minorYear+Math.floor(w/2),first=w%2===0?1:3,days=[];
      for(let day=0;day<7;day++){
        const date=addDays(monday,day);let task;
        if(day===0||day===3){
          task={kind:'writing',title:'作文批改练习',focus:'写一篇 · 改一篇',details:['完成作文练习','结合批改反馈修改'],footer:'每周固定2次',id:'writing:'+date};
        }else if(day===6){
          if(my<=END_YEAR){
            const pair=w%2===0;
            task={kind:'minor',title:pair?'翻译＋新题型':'完形',focus:my+'年真题',details:pair?['本周完成翻译和新题型']:['本周完成完形'],footer:'每两周完成一年',year:my,subjects:pair?['translation','newtype']:['cloze'],id:'minor:'+my+':'+(pair?'translation-newtype':'cloze')};
          }else task={kind:'consolidation',title:'小三门错题复盘',focus:'巩固已学内容',details:['已排完所选年份小三门'],footer:'自主巩固',id:'minor-consolidation:'+date};
        }else{
          const lesson=day===1||day===4,textNo=(day===1||day===2)?first:first+1;
          if(ry<=END_YEAR){
            const focus=ry+' T'+textNo;
            task=lesson
              ?{kind:'reading',title:'阅读课',focus,details:['课前限时 ≤ 30min','直播精讲 约2h'],footer:'时长：约2h',year:ry,textNo,id:'reading:'+ry+':T'+textNo}
              :{kind:'review',title:'阅读复盘＋背单词',focus,details:['复盘'+shortDate(addDays(date,-1))+'阅读',focus+' 约40min'],footer:'时长：约1h40min',year:ry,textNo,id:'review:'+ry+':T'+textNo};
          }else task={kind:'consolidation',title:lesson?'阅读错题复盘':'阅读巩固＋背单词',focus:'巩固已学内容',details:['已排完所选年份阅读'],footer:'自主巩固',id:'reading-consolidation:'+date};
        }
        days.push({...task,date,weekday:DAYS[day],week:w+1,afterCutoff:Boolean(cutoff&&date>cutoff)});
      }
      weeks.push({number:w+1,label:'第'+NAMES[w]+'周',monday,sunday,period:shortDate(monday)+'—'+shortDate(sunday),days});
    }
    const allTasks=weeks.flatMap(w=>w.days),scheduled=allTasks.filter(t=>!t.afterCutoff);
    const deferred=allTasks.filter(t=>t.afterCutoff&&['reading','review','minor'].includes(t.kind));
    const visibleWeeks=weeks.filter(w=>w.days.some(t=>!t.afterCutoff)).map(w=>{
      const days=w.days.filter(t=>!t.afterCutoff),end=days[days.length-1].date;
      return {...w,days,end,period:shortDate(w.monday)+'—'+shortDate(end)};
    });
    const readings=scheduled.filter(t=>t.kind==='reading'),reviews=scheduled.filter(t=>t.kind==='review'),minors=scheduled.filter(t=>t.kind==='minor');
    return {readingYear,minorYear,cutoff,start:START,end:CUTOFF,totalWeeks:8,days:54,
      readingCount:readings.length,minorCount:minors.reduce((n,t)=>n+t.subjects.length,0),
      lastReading:readings[readings.length-1],lastReview:reviews[reviews.length-1],lastMinor:minors[minors.length-1],
      reviewPending:readings.filter(t=>!reviews.some(r=>r.year===t.year&&r.textNo===t.textNo)),
      scheduled,deferred,visibleWeeks,weeks:visibleWeeks};
  }
  return {START,CUTOFF,END_YEAR,YEARS,validDate,addDays,shortDate,longDate,generate};
});
