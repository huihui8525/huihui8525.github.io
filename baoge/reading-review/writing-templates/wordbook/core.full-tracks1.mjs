export const KEY = 'baoge-writing-spelling-full-v1';
export const DAY = 86400000;
export const normalize = value => String(value ?? '').trim().toLowerCase().replace(/[‐‑–—]/g,'-');
export function dayKey(now = Date.now()) { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function nextDay(now, days=1) { const d=new Date(now); d.setDate(d.getDate()+days); d.setHours(8,0,0,0); return d.getTime(); }
export const blankState = () => ({version:1,records:{},completed:[],session:null,history:[]});
export function readState(storage) {
  try { const raw=storage.getItem(KEY); if(!raw)return {state:blankState()}; const s=JSON.parse(raw);
    if(s.version!==1 || !s.records || typeof s.records!=='object' || Array.isArray(s.records) || !Array.isArray(s.completed) || !Array.isArray(s.history)) throw Error();
    if(s.session && (!Array.isArray(s.session.queue)||!Number.isInteger(s.session.cursor)||!Array.isArray(s.session.original)||!Array.isArray(s.session.results)))throw Error();
    return {state:s};
  } catch { return {state:blankState(),warning:'上次的记录暂时无法读取；本次从新的一轮开始。'}; }
}
export function recordFor(state,id) { return state.records[id] ||= {attempts:0,wrongAttempts:0,lastWrong:'',marked:false,streak:0,correctDays:[],mastered:false,dueAt:0,lastRevealAt:0,lastSeenAt:0}; }
export function judge(word,input) {
  const answer=normalize(input);
  if(!answer) return {type:'empty'};
  if(!/^[a-z]+(?:-[a-z]+)*$/.test(answer)) return {type:'invalid'};
  if(answer===word.word) return {type:'correct',answer};
  if(word.forms.includes(answer))return {type:'form',answer};
  if(word.related.includes(answer))return {type:'related',answer};
  return {type:'wrong',answer};
}
export function align(actual,expected) {
  const a=normalize(actual),b=expected,dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
  for(let i=0;i<=a.length;i++)dp[i][0]=i; for(let j=0;j<=b.length;j++)dp[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(a[i-1]!==b[j-1]));
  const out=[];let i=a.length,j=b.length;
  while(i||j){if(i&&j&&dp[i][j]===dp[i-1][j-1]+(a[i-1]!==b[j-1])){out.unshift({type:a[i-1]===b[j-1]?'same':'replace',actual:a[--i],expected:b[--j]});}else if(i&&dp[i][j]===dp[i-1][j]+1){out.unshift({type:'extra',actual:a[--i],expected:''});}else{out.unshift({type:'missing',actual:'',expected:b[--j]});}}
  return out;
}
export function explainDiff(actual,expected) {
  if(!actual)return '先看清这个词，遮住答案后再试一次。';
  const a=normalize(actual); const positions=[...expected].map((_,i)=>i).filter(i=>a[i]!==expected[i]);
  if(a.length===expected.length&&positions.length===2&&positions[1]===positions[0]+1&&a[positions[0]]===expected[positions[1]]&&a[positions[1]]===expected[positions[0]])return `第 ${positions[0]+1}、${positions[1]+1} 个字母顺序颠倒了。`;
  const edits=align(a,expected).filter(x=>x.type!=='same');
  if(edits.length===1){const e=edits[0];return e.type==='extra'?`多写了一个 ${e.actual}。`:e.type==='missing'?`漏写了一个 ${e.expected}。`:`这里应写 ${e.expected}，你写成了 ${e.actual}。`;}
  return '对照标出的字母，留意缺少、多写或写错的部分。';
}
export function applyAnswer(state,id,{correct,input='',independent=true,correction=false},now=Date.now()) {
  const r=recordFor(state,id), today=dayKey(now);
  if(correction){r.lastRevealAt=now;return r;}
  r.attempts++;r.lastSeenAt=now;
  if(!correct){r.wrongAttempts++;r.lastWrong=input;r.marked=true;r.streak=0;r.correctDays=[];r.mastered=false;r.dueAt=now;}
  else if(independent && !r.correctDays.includes(today)){
    r.correctDays.push(today);r.correctDays=r.correctDays.slice(-3);r.streak=Math.min(3,r.streak+1);r.mastered=r.streak>=3;
    r.dueAt=nextDay(now,[1,3,7][Math.min(2,r.streak-1)]);
  }else if(r.marked && !r.mastered){r.dueAt=Math.max(r.dueAt,nextDay(now));}
  r.lastRevealAt=now; return r;
}
export function shuffle(ids,rng=Math.random) { const result=[...ids];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result; }
export function chooseMixed(ids,state,limit=10,now=Date.now(),rng=Math.random) {
  const shuffled=shuffle(ids,rng), priority=id=>{const r=state.records[id];return !r?1:r.dueAt<=now&&!r.mastered?4:r.marked&&!r.mastered?3:r.mastered?0:2;};
  return shuffled.sort((a,b)=>priority(b)-priority(a)).slice(0,limit);
}
export function createSession(ids,{mode='sequence',levelId=null,title='拼写练习',hinted=false}={}) {
  return {mode,levelId,title,original:[...ids],queue:ids.map(id=>({id,kind:'first'})),cursor:0,phase:'question',results:[],feedback:null,prompted:hinted,initialPrompted:hinted,draft:'',retested:[],startedAt:Date.now()};
}
const blankView = prompted => ({phase:'question',feedback:null,prompted:!!prompted,draft:'',message:''});
// Store the view on the queue item itself: inserting a delayed retest must not
// move another word's draft or feedback onto the wrong card.
export function prepareNavigation(session) {
  if(session.navigationVersion===1)return;
  for(const item of session.queue){
    const answer=session.results.find(r=>r.id===item.id&&r.kind===item.kind);
    item.answered=!!answer;
    item.view=answer?{...blankView(false),phase:'feedback',feedback:answer}:blankView(session.initialPrompted);
  }
  session.navigationVersion=1;
  checkpointSession(session);
}
export function checkpointSession(session) {
  if(!session)return;
  prepareNavigation(session);
  const item=session.queue[session.cursor];
  if(item)item.view={phase:session.phase,feedback:session.feedback,prompted:session.prompted,draft:session.draft||'',message:session.message||''};
}
export const unansweredCount = session => {
  prepareNavigation(session);
  return session.queue.filter(item=>!item.answered).length;
};
export function moveSession(session,direction) {
  checkpointSession(session);
  let target=session.cursor+(direction<0?-1:1),pending=false;
  if(target<0)return {moved:false};
  if(target>=session.queue.length){
    target=session.queue.findIndex(item=>!item.answered);
    if(target===-1)return {finished:true};
    pending=true;
  }
  const moved=target!==session.cursor;
  session.cursor=target;
  Object.assign(session,session.queue[target].view||blankView(session.initialPrompted));
  return {moved,pending};
}
export function enqueueRetest(session,id) {
  if(session.retested.includes(id))return;
  session.retested.push(id);
  session.queue.splice(Math.min(session.cursor+4,session.queue.length),0,{id,kind:'retest'});
}
export function summary(session) {
  const first=session.results.filter(r=>r.kind==='first');
  return {total:session.original.length,firstCorrect:first.filter(r=>r.correct&&r.independent).length,needs:[...new Set(first.filter(r=>!r.correct||!r.independent).map(r=>r.id))],corrected:[...new Set(session.results.filter(r=>r.correct&&(r.kind==='correction'||r.kind==='retest')).map(r=>r.id))],recovered:[...new Set(first.filter(r=>r.correct&&r.independent&&r.wasWrong).map(r=>r.id))]};
}

// Keep the active round, drafts and old context when moving from chapter-based practice.
export function restorePreviousSession(state,data) {
  let changed=false;
  for(const session of [state.session,state.pausedPractice,...Object.values(state.sequenceSessions||{})]) {
    if(!session || session.track)continue;
    session.track='all';session.legacySession=true;
    const chapter=session.contextChapter||data.previousLevelChapters?.[session.levelId];
    session.contexts||={};
    for(const {id} of session.queue){
      const previous=data.previousContexts?.[id];
      if(previous&&!session.contexts[id])session.contexts[id]=previous.byChapter?.[chapter]||previous.default;
    }
    changed=true;
  }
  return changed;
}
export function wrongPool(data,state,track='all') {
  if(track!=='all')return data.tracks.find(t=>t.id===track)?.ids||[];
  return [...data.words.map(w=>w.id),...(data.legacyWords||[]).filter(w=>state.records[w.id]?.marked).map(w=>w.id)];
}
