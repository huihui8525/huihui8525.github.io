(() => {
  'use strict';
  const mount = document.getElementById('topic-video-notes');
  if (!mount || mount.shadowRoot) return;
  const lesson = mount.dataset.lesson;
  if (!/^[1-6]$/.test(lesson)) return;
  const base = '/baoge/reading-review/writing-templates/topic-video-notes/';
  const root = mount.attachShadow({mode:'open'});
  root.innerHTML = `<style>
  :host{display:block;clear:both;margin:32px auto 0;max-width:860px;color:#292520;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;line-height:1.6}
  *{box-sizing:border-box}h2{font-size:24px;margin:0 0 5px}p{margin:4px 0 18px;color:#756b62;font-size:14px}.item{border:1px solid #ddcfc0;border-radius:12px;background:#fffdf9;margin:12px 0;overflow:clip}.item>summary{cursor:pointer;padding:17px 16px;font-weight:650;font-size:18px;color:#76364e;list-style:none;display:flex;gap:10px;align-items:baseline}.item>summary:before{content:'＋';flex-shrink:0}.item[open]>summary:before{content:'−'}.item[open]>summary{border-bottom:1px solid #e6ddd2;background:#fcf5f3}.item>summary:focus-visible,button:focus-visible{outline:3px solid #9e4263;outline-offset:-4px}.error{color:#9b3426}button{cursor:pointer;font:inherit}
  dialog{border:1px solid #d1b7a3;border-radius:12px;max-width:calc(100vw - 24px);color:#292520;box-shadow:0 15px 70px #0004;background:#fffdf9;padding:16px}dialog::backdrop{background:#1c171b99}.dialog-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:12px}.dialog-head button{border:0;background:#f5e8ed;color:#85334f;border-radius:6px;padding:8px 12px;min-height:40px}#word-dialog{width:350px}#word-dialog strong{font-size:24px;overflow-wrap:anywhere}#word-meaning{font-size:17px;line-height:1.7;color:#40352e;margin:0}#chart-dialog{width:1280px}#chart-scroll{overflow:auto;max-height:78vh}#chart-image{display:block;width:max(100%,1050px);max-width:none;height:auto}#chart-title{font-size:17px}
  @media(max-width:480px){h2{font-size:22px}.item>summary{font-size:17px;padding:14px 12px}}
  </style><h2>本次主题词预测</h2><p id="notes-status" role="status">正在读取配套文本…</p><div id="items"></div>
  <dialog id="word-dialog" aria-label="单词释义"><div class="dialog-head"><strong id="word-title"></strong><button type="button" data-close="word-dialog">关闭</button></div><p id="word-meaning"></p></dialog>
  <dialog id="chart-dialog" aria-label="放大图表"><div class="dialog-head"><strong id="chart-title"></strong><button type="button" data-close="chart-dialog">关闭</button></div><div id="chart-scroll"><img id="chart-image" alt=""></div></dialog>`;
  const status=root.getElementById('notes-status');
  for(const b of root.querySelectorAll('[data-close]'))b.onclick=()=>root.getElementById(b.dataset.close).close();
  const audio = new Audio(); audio.preload='none';
  const innerCss=`:host{display:block;min-width:0}*{box-sizing:border-box}.prediction-page{background:transparent;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;color:#292520;line-height:1.6}.prediction-page main{width:100%;padding:12px;margin:0}.prediction-page .chart-lesson{margin-bottom:0}.lesson-heading{margin:0}.tn-word{display:inline!important;font:inherit!important;color:inherit!important;line-height:inherit!important;background:none!important;padding:0!important;border:0!important;min-height:0!important;cursor:pointer;border-radius:3px!important}.tn-word:hover,.tn-word:focus-visible{background:#f6dfb6!important}.four-pair{margin:12px 0;border-top:1px solid #e6ddd2;padding-top:8px}.four-pair h3{font-size:15px;color:#776151;border:0;padding:0}.four-pair p{margin:4px 0;font-size:16px}.four-pair .english{font-family:Georgia,serif;font-size:19px;color:#285d8a;line-height:1.6}.sp-prompt-text{font-size:17px;line-height:1.7;overflow-wrap:anywhere}.tn-audio{display:block;margin:8px 0 3px;border:1px solid #d7c5b4;border-radius:8px;background:#fff8ee;color:#70513d;padding:6px 10px;font-size:13px;min-height:36px}.learning-block{overflow-wrap:break-word}.learning-block h2{font-size:19px} @media(max-width:480px){.prediction-page main{padding:8px}.chart-new .theme-row{grid-template-columns:1fr}.chart-new .benefits .pair{grid-template-columns:16px minmax(66px,.8fr) minmax(0,1.5fr)}.chart-new .pair-value{white-space:normal;overflow-wrap:anywhere}.learning-block h2{font-size:18px}.four-pair .english{font-size:18px}}`;
  function addWords(target,words){
    const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){
      if(node.parentElement.closest('style,script,button,summary,h1,h2,h3,h4'))continue;
      const text=node.textContent;const re=/[A-Za-z]+(?:['’][A-Za-z]+)?/g;let match,last=0;const frag=document.createDocumentFragment();let changed=false;
      while((match=re.exec(text))){const entry=words[match[0].toLowerCase()];if(!entry||/^[ABCDQRXYT]$/.test(match[0]))continue;
        frag.append(document.createTextNode(text.slice(last,match.index)));const b=document.createElement('button');b.type='button';b.className='tn-word';b.textContent=match[0];b.setAttribute('aria-label',match[0]+'，查看释义');
        // Capture values independently from the regular-expression iterator.
        const surface=match[0];b.onclick=()=>{root.getElementById('word-title').textContent=surface;root.getElementById('word-meaning').textContent=entry.meaning;root.getElementById('word-dialog').showModal();};frag.append(b);last=re.lastIndex;changed=true;
      }
      if(changed){frag.append(document.createTextNode(text.slice(last)));node.replaceWith(frag);}
    }
  }
  function render(item,index){
    const detail=document.createElement('details');detail.className='item';detail.open=index===0;
    const summary=document.createElement('summary');summary.textContent=`${String(index+1).padStart(2,'0')} · ${item.title}`;detail.append(summary);
    const host=document.createElement('div');host.className='note-content';detail.append(host);const shadow=host.attachShadow({mode:'open'});
    shadow.innerHTML=`<style>${item.css}\n${innerCss}</style><div class="${item.bodyClass}">${item.html}</div>`;
    addWords(shadow.querySelector('main'),item.words);
    for(const b of shadow.querySelectorAll('[data-chart]'))b.onclick=()=>{root.getElementById('chart-image').src=b.dataset.chart;root.getElementById('chart-image').alt=b.dataset.title||item.title;root.getElementById('chart-title').textContent=b.dataset.title||item.title;root.getElementById('chart-dialog').showModal();root.getElementById('chart-scroll').scrollLeft=0;};
    for(const node of shadow.querySelectorAll('[data-audio]')){const b=document.createElement('button');b.type='button';b.className='tn-audio';b.textContent='八哥的发音 ▶';b.onclick=()=>{audio.pause();audio.src=node.dataset.audio;audio.play().catch(()=>{b.textContent='暂时无法播放，点击重试';});};node.after(b);}
    return detail;
  }
  fetch(base+`lesson-${lesson}.json`,{credentials:'same-origin',cache:'no-store'}).then(async response=>{
    if(!response.ok)throw new Error('load');const data=await response.json();if(String(data.id)!==lesson)throw new Error('lesson mismatch');
    for(const [i,item] of data.items.entries())root.getElementById('items').append(render(item,i));
    status.textContent=`${data.label} · ${data.items.length}组内容，按讲义顺序排列。点开标题即可学习。`;
    mount.dataset.ready='true';
  }).catch(()=>{status.textContent='配套文本暂时无法读取，请刷新重试。';status.className='error';mount.dataset.ready='error';});
})();
