(()=>{
 'use strict';
 if(!window.gsap||!window.ScrollTrigger)return;
 const mm=gsap.matchMedia();
 mm.add({mobile:'(max-width: 700px)',desktop:'(min-width: 701px)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
   if(context.conditions.reduce||document.documentElement.classList.contains('text-zoom'))return;
   const clearMoments=window.createMomentsStory?.();
   window.vantoriText?.flowing();
   return()=>clearMoments?.();
 });
 let zoomed=document.documentElement.classList.contains('text-zoom');
 new MutationObserver(()=>{const now=document.documentElement.classList.contains('text-zoom');if(now!==zoomed){zoomed=now;gsap.matchMediaRefresh();}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
 let resizeTimer, width=innerWidth;
 addEventListener('resize',()=>{
   if(width===innerWidth && innerWidth<=850)return;
   clearTimeout(resizeTimer);
   width=innerWidth;
   resizeTimer=setTimeout(()=>gsap.matchMediaRefresh(),300);});
 addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
})();
