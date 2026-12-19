// Owned by the existing gsap.context: one clock, sequential pins, automatic reversion.
window.createPrebioticScene=()=>{
  const section=document.querySelector('#prebiotic');
  const stage=section?.querySelector('.soda-stage');
  if(!stage)return null;
  const can=stage.querySelector('.soda-can'),stand=stage.querySelector('.soda-stand');
  const ground=stage.querySelector('.soda-ground'),contact=stage.querySelector('.soda-contact');
  const details=stage.querySelector('.soda-details');
  const phone=innerWidth<=700;
  const pin=stage.offsetHeight<=innerHeight*1.12;
  const header=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
  let tl;
  tl=gsap.timeline({defaults:{ease:'none'},onUpdate:()=>{details.inert=(tl?.time()??0)<2.45;},scrollTrigger:{
    id:'prebiotic-arrival',trigger:section,pin:pin?stage:false,
    start:()=>`top ${pin?header():innerHeight*.45}px`,
    end:()=>'+='+Math.round(innerHeight*(pin?(phone?1.35:1.65):.8)),
    scrub:phone?.65:.85,invalidateOnRefresh:true,anticipatePin:1
  }});
  tl.addLabel('stand',.1)
    .fromTo(stand,{y:80,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,ease:'power2.out'},'stand')
    .fromTo(ground,{opacity:0,scale:.8},{opacity:.22,scale:1,duration:.8,ease:'sine.out'},'stand')
    .set(contact,{opacity:0,scale:1.45},0)
    .fromTo(details,{autoAlpha:0,y:18},{autoAlpha:1,y:0,duration:.65,ease:'power2.out'},2.45)
    .addLabel('drop',1.03)
    .fromTo(can,{y:()=>-stage.offsetHeight-80,rotation:-4},{y:()=>-can.offsetHeight*.18,rotation:.7,duration:.75,ease:'power2.in'},'drop')
    .to(can,{y:0,rotation:0,duration:.54,ease:'power3.out'},1.78)
    .to(contact,{opacity:.3,scale:1,duration:.55,ease:'power2.in'},1.77)
    .addLabel('land',2.32)
    .to(stand,{y:2,scaleY:.985,duration:.14,ease:'sine.out'},'land')
    .to(can,{y:-8,duration:.2,ease:'sine.out'},'land')
    .to(can,{y:0,duration:.3,ease:'sine.inOut'},2.52)
    .to(stand,{y:0,scaleY:1,duration:.38,ease:'sine.inOut'},2.46)
    .addLabel('read',3.12)
    .to({}, {duration:1.35},'read');
  window.vantoriText?.prebiotic(tl);
  return {timeline:tl,trigger:tl.scrollTrigger,readScroll:()=>tl.scrollTrigger.start+(tl.scrollTrigger.end-tl.scrollTrigger.start)*(tl.labels.read/tl.duration())};
};
