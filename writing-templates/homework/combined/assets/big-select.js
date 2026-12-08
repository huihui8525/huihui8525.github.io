/* Only approved English model paragraphs are word-tip targets. */
(() => {
 function nodes(el){let offset=0,out=[];const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){out.push({node:n,start:offset,end:offset+n.data.length});offset+=n.data.length;}return out;}
 function plain(el){return nodes(el).map(n=>n.node.data).join('');}
 function blocks(main){return [...main.querySelectorAll('.homework-model-body>.notice-en')].map((el,index)=>({el,index,text:plain(el),kind:'sentence'}));}
 window.SmallWarm={nodes,plain,blocks};
})();
