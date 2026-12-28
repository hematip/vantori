/* Goods heading arrow: appears by travelling in along its own up-right direction, then gives one small nudge. */
(()=>{
  const a=document.querySelector('.goods-heading-arrow');
  if(!a||!window.gsap||!window.ScrollTrigger)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const g=window.gsap;
  g.set(a,{transformOrigin:'0% 100%',willChange:'transform,opacity'});
  const tl=g.timeline({paused:true,defaults:{overwrite:'auto'}});
  tl.fromTo(a,{autoAlpha:0,x:-90,y:90,scale:.55,rotate:-10},{autoAlpha:1,x:0,y:0,scale:1,rotate:0,duration:1.15,ease:'expo.out',immediateRender:false},.3)
    .to(a,{x:10,y:-10,duration:.28,ease:'power2.out'})
    .to(a,{x:0,y:0,duration:.5,ease:'back.out(3)',onComplete:()=>g.set(a,{clearProps:'willChange'})});
  window.ScrollTrigger.create({trigger:'.goods-edit-heading',start:'top 78%',end:'bottom top',onEnter:()=>tl.restart(),onEnterBack:()=>tl.restart()});
})();
