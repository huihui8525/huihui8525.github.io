(() => {
  'use strict';
  const base=new URL('.',document.currentScript.src),main=document.querySelector('main');
  const boxes=[...document.querySelectorAll('[data-essay-audio]')],players=[...document.querySelectorAll('[data-essay-audio] audio, .prediction-sentence-audio')];
  const pauseAll=except=>players.forEach(p=>{if(p!==except)p.pause();});
  document.addEventListener('prediction-version-change',()=>pauseAll());
  window.addEventListener('pagehide',()=>pauseAll());
  for(const box of boxes){
    const button=box.querySelector('button'),panel=box.querySelector('.prediction-leadread-panel'),player=box.querySelector('audio'),status=box.querySelector('[role=status]');
    button.addEventListener('click',()=>{
      const opening=panel.hidden;panel.hidden=!opening;button.setAttribute('aria-expanded',String(opening));
      if(!opening){player.pause();return;}pauseAll(player);if(player.ended)player.currentTime=0;
      player.play().then(()=>{status.hidden=true;}).catch(()=>{status.hidden=false;status.textContent='请点击播放器播放';});
    });
    player.addEventListener('play',()=>pauseAll(player));
    player.addEventListener('error',()=>{status.hidden=false;status.textContent='音频暂时无法播放，请刷新重试';});
  }
  async function initialize(){
    const response=await fetch(new URL('pronunciation.json',base));if(!response.ok)throw Error('朗读清单加载失败');
    const data=await response.json();if(data.route!==location.pathname.replace(/^.*?\/baoge\//, '/baoge/').replace(/index\.html$/,''))throw Error('朗读页面不匹配');
    if(data.essays.length!==2||new Set(data.essays.map(e=>e.variantId)).size!==2)throw Error('朗读版本不完整');
    for(const essay of data.essays){
      const panel=document.getElementById('version-'+essay.variantId),actual=[...panel.querySelectorAll('.prediction-essay p')].map(p=>p.textContent).join(' ');
      const parts=essay.itemIds.map(id=>data.sentenceAnalysis.find(s=>s.itemId===id));
      if(actual!==essay.displayText||parts.some(s=>!s||s.finalDecision!=='accepted'||!s.audioSrc.includes('/instant/'))||parts.map(s=>s.displayText).join(' ')!==actual)throw Error('朗读与范文不一致');
      const box=panel.querySelector('[data-essay-audio]');if(box.dataset.essayId!==essay.essayId||box.querySelector('audio').getAttribute('src')!==essay.articleAudio.audioSrc)throw Error('朗读映射不一致');
    }
    for(const row of data.sentenceAnalysis){
      const container=document.querySelector('[data-sentence-id="'+row.itemId+'"]');
      const nativePlayer=container?.querySelector('audio');
      if(!nativePlayer||nativePlayer.getAttribute('src')!==row.audioSrc||container.querySelector('.sentence-text').textContent!==row.displayText)throw Error('逐句朗读与原文不一致');
      nativePlayer.preload='auto';nativePlayer.load();nativePlayer.addEventListener('play',()=>pauseAll(nativePlayer));
      nativePlayer.addEventListener('error',()=>{container.dataset.audioError='true';});
    }
    main.dataset.sentenceAudioCount=String(data.sentenceAnalysis.length);
    boxes.forEach(b=>b.querySelector('button').disabled=false);main.dataset.leadread='ready';
  }
  initialize().catch(error=>{main.dataset.leadread='error';boxes.forEach(b=>{const s=b.querySelector('[role=status]');s.hidden=false;s.textContent='朗读暂时不可用，请刷新后重试';b.querySelector('.prediction-leadread-panel').hidden=false;});console.error(error);});
})();
