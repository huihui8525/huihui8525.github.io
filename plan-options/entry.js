(() => {
  const base='/baoge/reading-review/',choices=base+'plan-options/';
  function update(){
    for(const a of document.querySelectorAll('a[href]')){
      const u=new URL(a.href,location.href);if(u.origin!==location.origin)continue;
      if([base+'daily-plan/',base+'daily-plan/custom/'].includes(u.pathname))a.href=choices+'daily/';
      if(u.pathname===base+'memorization-plan/')a.href=choices+'memory/';
    }
  }
  update();new MutationObserver(update).observe(document.body,{subtree:true,childList:true});
})();
