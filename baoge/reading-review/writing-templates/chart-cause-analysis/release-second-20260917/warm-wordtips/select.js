/* Shared extraction contract: the inventory and student renderer use identical blocks. */
(() => {
 const selector = [
 '.template-en','.reason-english-block','.reason-exam-template-en','.reason-exam-final-en',
 '.combination-exam-english','.exam-model-en p','.full-essay-english p','.comment-result-en',
 '.comment-expression','.exam-fill-en','.exam-fill-en-text','.reason-source-value',
 '.reason-exam-fill-row em','.comment-fill-card p','.comment-inline-note','.comment-choice-card strong',
 '.word-card h4','.term-card h3','.modifier-card > p:not(.memory)',
 '.reason-2-word-head h4','.comment-vocab-title h2'
 ].join(',');
 const ignore='button,audio,video,script,style,.phonetic,.word-index,.writing-audio-panel,.writing-wordtip,.memory,.comment-vocab-memory,.reason-2-word-head em';
 function nodes(el){const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(ignore)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n,offset=0;const a=[];while(n=w.nextNode()){a.push({node:n,start:offset,end:offset+n.data.length});offset+=n.data.length;}return a;}
 const plain=el=>nodes(el).map(x=>x.node.data).join('');
 function blocks(root=document.querySelector('main')){return [...root.querySelectorAll(selector)].filter(x=>!x.parentElement.closest(selector)&&!x.closest('.exam-directions,.full-essay-directions')).map((el,index)=>({el,index,text:plain(el),kind:el.matches('.word-card h4,.term-card h3,.modifier-card > p,.reason-2-word-head h4,.comment-vocab-title h2')?'vocabulary':'expression'}));}
 window.ChartWarm={selector,ignore,nodes,plain,blocks};
})();
