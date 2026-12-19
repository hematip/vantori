(() => {
  'use strict';
  const root=document.documentElement;
  const preference=matchMedia('(prefers-reduced-motion:reduce)');
  let userReduced=new URLSearchParams(location.search).get('motion')==='reduce';
  const reduce=()=>userReduced||preference.matches;
  const hero=document.querySelector('.range-hero');
  const stage=hero.querySelector('.range-hero-stage');
  const objects=[...hero.querySelectorAll('.hero-object')];
  const features=[...hero.querySelectorAll('.hero-feature')];
  const steps=[...hero.querySelectorAll('[data-step]')];
  const colours=['#fff1c8','#e8f2fc','#f4f5c9','#e0f0eb','#eaf3f8'];
  const control=document.querySelector('.motion-toggle');
  let context=null,lenis=null,ticker=null,scene=null,timeline=null,selectionTimes=[],changeTimes=[],active=0;
  let layoutWidth=innerWidth,layoutHeight=innerHeight,wasMobile=innerWidth<768;
  const offset=()=>document.querySelector('.site-header').offsetHeight+24;
  root.classList.add('drinks-ready');

  function setActive(index){
    const previous=active;active=index;stage.dataset.product=features[index].id;
    features.forEach((feature,i)=>{
      feature.classList.toggle('is-active',i===index);
      feature.setAttribute('aria-hidden',String(i!==index));feature.inert=i!==index;
      if(innerWidth<768&&previous!==index&&i!==index)feature.querySelector('.hero-specification').open=false;
    });
    objects.forEach((object,i)=>{object.classList.toggle('is-active',i===index);if(i===index)object.setAttribute('aria-current','true');else object.removeAttribute('aria-current');});
    steps.forEach((step,i)=>{if(i===index)step.setAttribute('aria-current','true');else step.removeAttribute('aria-current');});
  }
  function staticSelection(index){
    setActive(index);let slot=0;
    const bounds=stage.getBoundingClientRect();
    const anchors=[...hero.querySelectorAll('.hero-slot-anchor')];
    objects.forEach((object,i)=>{
      const target=i===index?hero.querySelector('.hero-focus-anchor'):anchors[slot++];
      const r=target.getBoundingClientRect();
      Object.assign(object.style,{left:`${r.left-bounds.left}px`,top:`${r.top-bounds.top}px`,width:`${r.width}px`,height:`${r.height}px`});
    });
    hero.style.backgroundColor=colours[index];
  }
  function focusProduct(index){const title=features[index].querySelector('h2');title.setAttribute('tabindex','-1');title.focus({preventScroll:true});}
  function selectProduct(index,animate=true,focus=false){
    window.VantoriHeader?.close();
    if(scene&&timeline){
      const y=scene.start+(scene.end-scene.start)*selectionTimes[index]/timeline.duration();
      if(lenis){lenis.scrollTo(scrollY,{immediate:true,force:true});lenis.scrollTo(y,{duration:.85,force:true,immediate:!animate,onComplete:()=>{if(focus&&active===index)focusProduct(index);}});}
      else window.scrollTo({top:y,behavior:animate?'smooth':'instant'});
    }else{
      staticSelection(index);
      window.scrollTo({top:Math.max(0,hero.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').offsetHeight),behavior:animate&&!reduce()?'smooth':'instant'});
      if(focus)focusProduct(index);
    }
  }
  function refresh(){window.ScrollTrigger?.refresh();lenis?.resize();}
  function toDestination(target,animate=true){
    const index=features.indexOf(target);
    if(index!==-1){selectProduct(index,animate,true);return;}
    window.VantoriHeader?.close();
    const y=target.id==='top'?0:target.getBoundingClientRect().top+scrollY-offset();
    target.setAttribute('tabindex','-1');target.focus({preventScroll:true});
    if(lenis){lenis.scrollTo(scrollY,{immediate:true,force:true});lenis.scrollTo(y,{duration:.8,force:true,immediate:!animate||reduce()});}
    else window.scrollTo({top:y,behavior:animate&&!reduce()?'smooth':'instant'});
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById(a.hash.slice(1));if(!target)return;
    event.preventDefault();history.pushState(null,'',a.hash);toDestination(target);
  });
  const alignHash=()=>{let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}const target=document.getElementById(id);if(target)toDestination(target,false);};
  addEventListener('popstate',alignHash);addEventListener('hashchange',alignHash);
  features.forEach(feature=>feature.querySelector('.hero-specification').addEventListener('toggle',()=>{
    if(innerWidth<768&&feature.querySelector('.hero-specification').open&&!feature.inert)selectProduct(features.indexOf(feature),false);
    if(innerWidth<768&&features[active].querySelector('.hero-specification').open)lenis?.stop();else lenis?.start();
  }));
  document.addEventListener('keydown',event=>{
    const detail=features[active].querySelector('.hero-specification');
    if(event.key==='Escape'&&innerWidth<768&&detail.open){detail.open=false;selectProduct(active,false);detail.querySelector('summary').focus({preventScroll:true});}
  });

  function build(){
    const token=scene&&scrollY>=scene.start&&scrollY<=scene.end?scene.progress:null;
    const selected=active;
    const footer=document.querySelector('.site-footer');
    const readingTop=token===null&&scrollY>hero.getBoundingClientRect().top+scrollY+stage.offsetHeight?footer.getBoundingClientRect().top:null;
    timeline?.eventCallback('onUpdate',null);
    context?.revert();context=null;scene=null;timeline=null;
    if(window.gsap)gsap.set([hero,...hero.querySelectorAll('.hero-object,.hero-object-label,.hero-feature,.range-hero-stage')],{clearProps:'transform,transformOrigin,left,top,width,height,opacity,visibility,zIndex,backgroundColor'});
    if(ticker){gsap.ticker.remove(ticker);ticker=null;}
    lenis?.off('scroll',window.ScrollTrigger?.update);lenis?.destroy();lenis=null;
    const mobile=innerWidth<768;
    if(mobile!==wasMobile||!stage.dataset.product)features.forEach(feature=>{feature.querySelector('.hero-specification').open=!mobile;});
    wasMobile=mobile;
    const staticMode=reduce()||innerHeight<600;
    root.classList.toggle('motion-reduced',staticMode);
    hero.querySelector('.hero-hint-text').textContent=staticMode?'CHOOSE A DRINK TO EXPLORE':'SCROLL TO FIND YOUR KIND OF COLD';
    control.setAttribute('aria-pressed',String(reduce()));control.disabled=preference.matches;
    control.textContent=preference.matches?'Reduced motion (device setting)':reduce()?'Restore page motion':'Reduce page motion';
    if(!window.gsap||!window.ScrollTrigger||staticMode){
      staticSelection(selected);
      if(token!==null)window.scrollTo({top:Math.max(0,hero.getBoundingClientRect().top+scrollY-document.querySelector('.site-header').offsetHeight),behavior:'instant'});
      else if(readingTop!==null)window.scrollTo({top:scrollY+footer.getBoundingClientRect().top-readingTop,behavior:'instant'});
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({autoRefreshEvents:'visibilitychange,DOMContentLoaded,load'});
    if(window.Lenis){lenis=new Lenis({autoRaf:false,syncTouch:false,duration:.75,anchors:false});lenis.on('scroll',ScrollTrigger.update);ticker=seconds=>lenis?.raf(seconds*1000);gsap.ticker.add(ticker);gsap.ticker.lagSmoothing(0);}
    setActive(0);objects.forEach((object,i)=>object.style.setProperty('--slot',Math.max(0,i-1)));
    context=gsap.context(()=>{
      // All poses use the same local stage coordinate system; geometry is read once per rebuild.
      const stageRect=stage.getBoundingClientRect();
      const pose=element=>{const r=element.getBoundingClientRect();return {left:r.left-stageRect.left,top:r.top-stageRect.top,width:r.width,height:r.height,rotation:0};};
      const centre=pose(hero.querySelector('.hero-focus-anchor'));
      const slots=[...hero.querySelectorAll('.hero-slot-anchor')].map(pose);
      objects.forEach((object,i)=>{gsap.set(object,{...i===0?centre:slots[i-1],zIndex:i===0?6:5});gsap.set(object.querySelector('.hero-object-label'),{opacity:i===0?0:1});});
      features.forEach((feature,i)=>gsap.set(feature,{autoAlpha:i===0?1:0,y:0}));
      timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:'drink-exchange',trigger:hero,start:()=>`top ${document.querySelector('.site-header').offsetHeight}px`,end:()=>'+='+Math.round(innerHeight*(mobile?3.4:4.2)),pin:stage,scrub:.3,anticipatePin:1}});
      selectionTimes=[.25];changeTimes=[];
      timeline.to({}, {duration:.6});
      for(let index=1;index<objects.length;index++){
        const start=timeline.duration();const slot=slots[index-1];const direction=slot.left+slot.width/2<centre.left+centre.width/2?-1:1;
        const midpoint={left:(centre.left+slot.left)/2,top:(centre.top+slot.top)/2,width:(centre.width+slot.width)/2,height:(centre.height+slot.height)/2};
        timeline.set(objects[index],{zIndex:6},start).set(objects[index-1],{zIndex:5},start)
          .to(objects[index-1],{...midpoint,left:midpoint.left-direction*(mobile?12:32),rotation:-direction*9,duration:.55,ease:'power1.in'},start)
          .to(objects[index-1],{...slot,duration:.73,ease:'power2.out'},start+.55)
          .to(objects[index],{...midpoint,left:midpoint.left+direction*(mobile?12:32),rotation:direction*8,duration:.55,ease:'power1.in'},start+.08)
          .to(objects[index],{...centre,duration:.65,ease:'power2.out'},start+.63)
          .to(objects[index].querySelector('.hero-object-label'),{opacity:0,duration:.18},start)
          .to(objects[index-1].querySelector('.hero-object-label'),{opacity:1,duration:.3},start+.98)
          .to(features[index-1],{autoAlpha:0,y:-8,duration:.22},start+.36)
          .fromTo(features[index],{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.32},start+.62)
          .to(hero,{backgroundColor:colours[index],duration:.9},start+.2)
          .to({}, {duration:.7},start+1.28);
        changeTimes.push(start+.64);selectionTimes.push(start+1.5);
      }
      // Read the rendered timeline, including scrub catch-up and rebuild seeks.
      // ScrollTrigger's callback can run before that timeline has rendered.
      timeline.eventCallback('onUpdate',()=>{
        const time=timeline.time();let index=0;
        changeTimes.forEach((t,i)=>{if(time>=t)index=i+1;});
        if(index!==active)setActive(index);
      });
      scene=timeline.scrollTrigger;
    },hero);
    refresh();
    if(token!==null){const y=scene.start+(scene.end-scene.start)*token;lenis?lenis.scrollTo(y,{immediate:true,force:true}):window.scrollTo({top:y,behavior:'instant'});}
    else if(readingTop!==null){const y=scrollY+footer.getBoundingClientRect().top-readingTop;lenis?lenis.scrollTo(y,{immediate:true,force:true}):window.scrollTo({top:y,behavior:'instant'});}
    else if(selected!==0)selectProduct(selected,false);
  }
  control.hidden=false;control.addEventListener('click',()=>{userReduced=!userReduced;build();});preference.addEventListener('change',build);
  let resizeTimer;
  addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(layoutWidth!==innerWidth||layoutHeight!==innerHeight){layoutWidth=innerWidth;layoutHeight=innerHeight;build();}else refresh();},180);});
  build();document.fonts.ready.then(()=>{build();refresh();requestAnimationFrame(alignHash);});
  addEventListener('load',()=>{refresh();requestAnimationFrame(alignHash);});
  addEventListener('pagehide',()=>{context?.revert();if(ticker)window.gsap?.ticker.remove(ticker);lenis?.destroy();});
})();
