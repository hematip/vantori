(()=>{
 'use strict';
 if(!window.gsap||!window.ScrollTrigger)return;
 const mm=gsap.matchMedia();
 mm.add({mobile:'(max-width: 700px)',desktop:'(min-width: 701px)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
   if(context.conditions.reduce||document.documentElement.classList.contains('text-zoom'))return;
   const mobile=context.conditions.mobile;
   const clearMoments=window.createMomentsStory?.();
   const tasteTimeline=gsap.timeline({scrollTrigger:{id:'taste-turn',trigger:'.taste-art',start:'top 94%',end:'top 25%',scrub:.75,invalidateOnRefresh:true}})
     .fromTo('.taste-orb',{scale:.68,rotation:18},{scale:1,rotation:0,duration:1,ease:'sine.inOut'},0)
     .fromTo('.taste-note.note-one',{x:mobile?40:95,rotation:0},{x:0,rotation:-9,duration:1,ease:'sine.inOut'},0)
     .fromTo('.taste-note.note-two',{x:mobile?-40:-95,rotation:0},{x:0,rotation:7,duration:1,ease:'sine.inOut'},0);
   if(!mobile)window.vantoriText?.editorial(tasteTimeline,'life');
   if(mobile){
     gsap.utils.toArray('.activity-poster').forEach((poster,i)=>gsap.fromTo(poster,{rotation:i%2?7:-7,x:i%2?35:-35},{rotation:0,x:0,ease:'sine.inOut',scrollTrigger:{trigger:poster,start:'top 95%',end:'top 45%',scrub:.7,invalidateOnRefresh:true}}));
   }else{
     gsap.timeline({scrollTrigger:{id:'posters-unfold',trigger:'.activity-posters',start:'top 96%',end:'top 27%',scrub:.85,invalidateOnRefresh:true}})
       .fromTo('.activity-poster',{x:(i,e)=>(1-i)*e.offsetWidth*.75,rotation:i=>(i-1)*-12,y:i=>i===1?60:20},{x:0,rotation:0,y:0,stagger:.08,duration:1,ease:'sine.inOut'});
   }
   window.vantoriText?.flowing();
   return()=>clearMoments?.();
 });
 let zoomed=document.documentElement.classList.contains('text-zoom');
 new MutationObserver(()=>{const now=document.documentElement.classList.contains('text-zoom');if(now!==zoomed){zoomed=now;gsap.matchMediaRefresh();}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 document.fonts.ready.then(()=>ScrollTrigger.refresh());
 let resizeTimer;
 addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>gsap.matchMediaRefresh(),300);});
 addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
})();
