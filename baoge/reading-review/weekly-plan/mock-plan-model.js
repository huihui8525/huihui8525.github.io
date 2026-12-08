(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MockPlan=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const YEARS=[2024,2025,2026],START='2026-11-02',END='2026-12-13';
  const DAYS=['周一','周二','周三','周四','周五','周六','周日'],NAMES=['一','二','三','四','五','六'];
  function addDays(value,offset){const d=new Date(value+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+offset);return d.toISOString().slice(0,10);}
  function shortDate(value){return Number(value.slice(5,7))+'/'+Number(value.slice(8,10));}
  function exam(year,date){return {id:'mock:'+year,kind:'mock-exam',title:'整套真题模考',focus:year+'年真题',year,date,weekday:'周六',details:['完成整套真题','保留答卷，按计划复盘'],footer:'14:00—17:00',startTime:'14:00',endTime:'17:00'};}
  function generate(){
    const mocks=YEARS.map((year,i)=>exam(year,addDays('2026-10-31',i*14))),weeks=[];
    for(let w=0;w<6;w++){
      const year=YEARS[Math.floor(w/2)],second=w%2===1,monday=addDays(START,w*7),days=[];
      for(let day=0;day<7;day++){
        const date=addDays(monday,day);let task;
        if(day===6||(second&&day===5&&w===5))task={kind:'rest',title:'休息',focus:'调整状态',details:[],footer:'休息日',id:'rest:'+date};
        else if(second&&day===5)task=mocks[Math.floor(w/2)+1];
        else if(day===0||(second&&day===3))task={kind:'writing',title:'作文批改练习',focus:'写一篇 · 改一篇',details:['完成作文练习','结合批改反馈修改'],footer:'练习与修改',id:'writing:'+date};
        else if(day===1||(!second&&day===3)||(second&&day===2)){
          const textNo=second?(day===1?3:4):(day===1?1:2);
          task={kind:'review',title:'阅读复盘',focus:year+' T'+textNo,year,textNo,details:['结合解析消化已做真题','整理错题与解题思路'],footer:'消化本轮模考',id:'review:'+year+':T'+textNo};
        }else if(!second&&(day===2||day===4)){
          const large=day===2;
          task={kind:'essay-review',title:large?'大作文复盘':'小作文复盘',focus:year+'年真题',year,subject:large?'large-essay':'small-essay',details:['对照范文梳理写作思路','修改本次模考作文'],footer:'消化本轮模考',id:'essay-review:'+year+':'+(large?'large':'small')};
        }else{
          const pair=!second;
          task={kind:'minor',title:pair?'翻译＋新题型复盘':'完形填空复盘',focus:year+'年真题',year,subjects:pair?['translation','newtype']:['cloze'],details:pair?['复盘翻译','复盘新题型']:['复盘完形填空','整理错题与解题思路'],footer:'消化本轮模考',id:'minor:'+year+':'+(pair?'translation-newtype':'cloze')};
        }
        days.push({...task,date,weekday:DAYS[day]});
      }
      const sunday=addDays(monday,6);
      weeks.push({number:w+1,label:'第'+NAMES[w]+'周',year,cycleWeek:second?2:1,monday,sunday,period:shortDate(monday)+'—'+shortDate(sunday),days});
    }
    return {start:'2026-10-31',reviewStart:START,end:END,mocks,firstMock:mocks[0],weeks,tasks:[mocks[0],...weeks.flatMap(w=>w.days)]};
  }
  return {YEARS,START,END,generate,shortDate};
});
