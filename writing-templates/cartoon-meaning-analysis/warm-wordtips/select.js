/* Shared by read-only capture and the student renderer: offsets exclude controls. */
(() => {
 const omit='script,style,button,audio,select,option,.w2-audio-panel,.writing-audio-panel,.phonetic,.memory';
 const exclude=omit+',a,nav,summary,.hero,.back,[class$="-cn"],[class*="-translation"],.research-applicable';
 function nodes(el){let offset=0,out=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest(omit))continue;out.push({node:n,start:offset,end:offset+n.data.length});offset+=n.data.length;}return out;}
 function plain(el){return nodes(el).map(x=>x.node.data).join('');}
 function blocks(main){
  const selected=new Set(),w=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){
   if(!/[A-Za-z]{2}/.test(n.data)||n.parentElement.closest(exclude))continue;
   const el=n.parentElement.closest('p,li,td,dd,.word-card h4,.topic-expression strong,.topic-expression-en,.topic-phrase-en');
   if(!el||el===main||el.closest(exclude))continue;
   if(el.matches('li')&&el.querySelector('p'))continue;
   selected.add(el);
  }
  const roots=[...selected].filter(el=>![...selected].some(o=>o!==el&&o.contains(el)));
  roots.sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  return roots.map(el=>{
   const text=plain(el),en=(text.match(/[A-Za-z]/g)||[]).length,cn=(text.match(/[\u4e00-\u9fff]/g)||[]).length;
   let kind=el.closest('.word-card')?'vocab':en<cn*1.3?'instruction':/[.!?][”"']?\s*$/.test(text.trim())||el.matches('[class*="template-en"],[class*="model-en"],[class*="applied-en"],[class*="sentence-en"],[class*="paragraph-en"]')?'sentence':'phrase';
   if(el.matches('[class*="directions"]'))kind='directions';
   return {el,text,kind};
  }).filter(b=>/[A-Za-z]{2}/.test(b.text)).map((b,index)=>({...b,index}));
 }
 window.CartoonWarm={nodes,plain,blocks};
})();
