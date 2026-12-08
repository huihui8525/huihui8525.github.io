import {shuffle,createSession,prepareNavigation,checkpointSession,summary,unansweredCount} from './core.full-tracks1.mjs';

export const ROUND_SIZE=10;
export const mixedKey=(track,category)=>`${track}:${category}`;
const unique=ids=>[...new Set(ids)];
export function createMixedCycle(ids,{track,category,number=1,first=[],rng=Math.random,now=Date.now()}={}) {
  const pool=unique(ids),allowed=new Set(pool),head=unique(first).filter(id=>allowed.has(id)).slice(0,ROUND_SIZE);
  const order=[...head,...shuffle(pool.filter(id=>!head.includes(id)),rng)];
  return {id:`${now}-${Math.random().toString(36).slice(2)}`,number,track,category,startedAt:now,order,
    rounds:Array.from({length:Math.ceil(order.length/ROUND_SIZE)},(_,i)=>({ids:order.slice(i*ROUND_SIZE,(i+1)*ROUND_SIZE),session:null,result:null}))};
}
export function ensureMixedCycle(state,ids,track,category,options={}) {
  const key=mixedKey(track,category);state.mixedCycles||={};
  if(state.mixedCycles[key])return state.mixedCycles[key];
  // Old global word records cannot prove a completed mixed round. Only carry
  // an explicit completed round with a full, matching context list forward.
  const pool=new Set(ids);
  const previous=options.first?null:state.history.find(r=>r.mode==='mixed'&&!r.mixedRef&&r.track===track&&r.category===category&&
    r.total===Math.min(ROUND_SIZE,pool.size)&&Object.keys(r.contexts||{}).length===r.total&&Object.keys(r.contexts).every(id=>pool.has(id)));
  const cycle=createMixedCycle(ids,{...options,track,category,first:options.first||Object.keys(previous?.contexts||{})});
  if(previous){cycle.rounds[0].result={...previous,migrated:true};cycle.migratedPreviousRound=true;}
  state.mixedCycles[key]=cycle;return cycle;
}
export function cycleForRef(state,ref) {
  const cycle=ref&&state.mixedCycles?.[ref.key];
  return cycle&&ref&&cycle.id===ref.cycleId&&cycle.rounds[ref.roundIndex]?cycle:null;
}
export const mixedRef=(cycle,index,replay=false)=>({key:mixedKey(cycle.track,cycle.category),cycleId:cycle.id,roundIndex:index,replay});
export function rememberMixedSession(state) {
  const s=state.session,ref=s?.mixedRef||s?.mixedReview,cycle=cycleForRef(state,ref);
  if(!cycle)return;
  checkpointSession(s);
  const round=cycle.rounds[ref.roundIndex];
  if(s.mixedReview)round.reviewSession=s;
  else if(ref.replay)round.replaySession=s;
  else if(!round.result)round.session=s;
}
export function mixedProgress(cycle) {
  const attempted=cycle.rounds.reduce((n,r)=>n+(r.result?r.ids.length:new Set((r.session?.results||[]).filter(f=>f.kind==='first'&&r.ids.includes(f.id)).map(f=>f.id)).size),0);
  const completed=cycle.rounds.filter(r=>r.result).length;
  return {attempted,remaining:cycle.order.length-attempted,completed,total:cycle.order.length,rounds:cycle.rounds.length,finished:completed===cycle.rounds.length};
}
export function nextMixedRound(cycle,after=-1) {
  for(let step=1;step<=cycle.rounds.length;step++){
    const i=(after+step)%cycle.rounds.length;if(!cycle.rounds[i].result)return i;
  }
  return -1;
}
// Only a completed main round may advance automatically. Looking at an old
// answer, correcting a spelling, or reviewing wrong words must not skip ahead.
export function pendingMixedTransition(state,session=state.session) {
  const ref=session?.mixedRef,cycle=cycleForRef(state,ref);
  if(!cycle||ref.replay||session.mode!=='mixed'||session.phase!=='feedback'||unansweredCount(session))return null;
  const lastAnswered=session.results.filter(r=>r.kind==='first').at(-1);
  if(!lastAnswered||session.queue[session.cursor]?.id!==lastAnswered.id)return null;
  let nextIndex=-1;
  for(let step=1;step<cycle.rounds.length;step++){
    const i=(ref.roundIndex+step)%cycle.rounds.length;
    if(!cycle.rounds[i].result){nextIndex=i;break;}
  }
  return {cycle,nextIndex};
}
export function activateMixedRound(state,cycle,index) {
  if(!Number.isInteger(index)||index<0||index>=cycle.rounds.length)return null;
  rememberMixedSession(state);
  const round=cycle.rounds[index],replay=!!round.result;
  let s=replay?round.replaySession:round.session;
  if(!s){s=createSession(round.ids,{mode:'mixed'});s.track=cycle.track;s.category=cycle.category;s.mixedRef=mixedRef(cycle,index,replay);}
  state.session=s;prepareNavigation(s);rememberMixedSession(state);return s;
}
export function finishMixedRound(state,session,result) {
  const ref=session.mixedRef||session.mixedReview,cycle=cycleForRef(state,ref);
  if(!cycle||unansweredCount(session))return false;
  const round=cycle.rounds[ref.roundIndex];
  if(session.mixedReview)round.reviewSession=null;
  else if(ref.replay)round.replaySession=null;
  else {round.result=result;round.session=null;}
  return true;
}
export function restartMixedCycle(state,ids,track,category,options={}) {
  const key=mixedKey(track,category),previous=state.mixedCycles?.[key];
  if(previous&&!mixedProgress(previous).finished)return null;
  const cycle=createMixedCycle(ids,{...options,track,category,number:(previous?.number||0)+1});
  state.mixedCycles||={};state.mixedCycles[key]=cycle;return cycle;
}
// Carry an in-flight old round forward without changing records or history.
// Delayed retests become an optional review. Their drafts stay in that review.
export function migrateMixedSessions(state,poolFor) {
  let changed=false;
  for(const slot of ['session','pausedPractice']){
    const old=state[slot];
    if(!old||old.mode!=='mixed'||old.mixedRef||old.mixedReview)continue;
    const pool=poolFor(old.track,old.category),ids=unique(old.original||[]);
    if(!ids.length||ids.length>ROUND_SIZE||ids.some(id=>!pool.includes(id)))continue;
    const key=mixedKey(old.track,old.category);
    if(state.mixedCycles?.[key])continue;
    const cycle=ensureMixedCycle(state,pool,old.track,old.category,{first:ids});
    const s=structuredClone(old);prepareNavigation(s);checkpointSession(s);
    const current=s.queue[s.cursor];
    state.mixedLegacyBackup||={};state.mixedLegacyBackup[key]=structuredClone(old);
    const retests=s.queue.filter(q=>q.kind==='retest');
    s.queue=cycle.rounds[0].ids.map(id=>s.queue.find(q=>q.id===id&&q.kind==='first')||{id,kind:'first',answered:false});
    s.original=[...cycle.rounds[0].ids];s.results=s.results.filter(f=>f.kind!=='retest');s.retested=[];
    s.mixedRef=mixedRef(cycle,0);s.cursor=current.kind==='first'?s.queue.findIndex(q=>q.id===current.id):s.queue.findIndex(q=>!q.answered);
    if(s.cursor<0)s.cursor=s.queue.length-1;
    Object.assign(s,s.queue[s.cursor].view||{phase:'question',feedback:null,prompted:false,draft:'',message:''});
    cycle.rounds[0].session=s;
    if(retests.length){
      const review=createSession(retests.map(q=>q.id),{mode:'wrong',title:'错词复习 · 上次混合练习',hinted:true});
      Object.assign(review,{track:old.track,category:old.category,contexts:old.contexts,mixedReview:mixedRef(cycle,0),navigationVersion:1});
      review.cursor=current.kind==='retest'?retests.findIndex(q=>q===current):Math.max(0,retests.findIndex(q=>!q.answered));
      review.queue=retests.map(q=>({...q,kind:'first'}));review.results=old.results.filter(f=>f.kind==='retest').map(f=>({...f,kind:'first'}));
      Object.assign(review,review.queue[review.cursor].view||{phase:'question',feedback:null,prompted:true,draft:'',message:''});
      cycle.rounds[0].reviewSession=review;
      if(current.kind==='retest'&&!unansweredCount(s)){
        cycle.rounds[0].result={...summary(s),mixedRef:s.mixedRef,migrated:true};cycle.rounds[0].session=null;state[slot]=review;
      }else state[slot]=s;
    }else state[slot]=s;
    changed=true;
  }
  return changed;
}
