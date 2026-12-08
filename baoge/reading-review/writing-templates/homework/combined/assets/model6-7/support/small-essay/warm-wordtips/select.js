(() => {
 const exclude='script,style,button,a,summary,audio,select,option,nav,.hero,.back,.letter-cn,.plugin-cn,.notice-cn,.homework-reference-question,.homework-translation,.homework-directions-translation,.notice-model-translation,.document-model-translation,.letter-model-cn,.writing-audio-panel,.w2-audio-panel,.writing-audio-button,.w2-audio-button,.homework-wordtip-hint,.homework-wordtip,.leadread-panel,.leadread-button,main [lang="zh-CN"]';
 const containers='p,li,td,dd,.letter-signal strong,.letter-material,.letter-copy,.letter-purpose-sample,.letter-phrase-list p > span:not(.small-word):not(.small-cn),.letter-signoff > span,.notice-paper-title,.notice-format-text,.notice-format-title,.notice-format-date,.notice-format-signoff,.document-title,.document-date,.document-signoff,.notice-model-title,.notice-model-date,.notice-model-signoff';
 function nodes(el){let offset=0,out=[];const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement.closest('script,style,button,audio,select,option,.writing-audio-panel,.w2-audio-panel,.letter-cn,.plugin-cn,.notice-cn,.homework-translation,.notice-model-translation'))continue;out.push({node:n,start:offset,end:offset+n.data.length});offset+=n.data.length;}return out;}
 function plain(el){return nodes(el).map(x=>x.node.data).join('');}
 function blocks(main){
  const selected=new Set(),walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);let n;
  main.querySelectorAll('.document-field,.notice-paper-title').forEach(el=>{if(!el.closest(exclude))selected.add(el);});
  while(n=walker.nextNode()){
   if(!/[A-Za-z]{2}/.test(n.data)||n.parentElement.closest(exclude))continue;
   const el=n.parentElement.closest(containers);if(!el||el===main||el.closest(exclude))continue;
   if(el.matches('li')&&el.querySelector('p'))continue;
   selected.add(el);
  }
  const roots=[...selected].filter(el=>![...selected].some(other=>other!==el&&other.contains(el)));
  roots.sort((a,b)=>a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
  return roots.map((el,index)=>({el,index,text:plain(el),kind:el.matches('.letter-signal strong,.letter-phrase-list span,.letter-material,.letter-copy,.document-field,.document-date,.document-title,.notice-model-title,.notice-model-date,.notice-model-signoff')?'phrase':'sentence'})).filter(b=>/[A-Za-z]{2}/.test(b.text)).map((b,index)=>({...b,index}));
 }
 window.SmallWarm={nodes,plain,blocks};
})();
