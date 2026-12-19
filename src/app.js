(()=>{
if(location.hash)history.scrollRestoration='manual';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),stage=$('.product-stage'),copies=$$('.product-copy'),bottles=$$('.product-bottle'),words=$$('.product-giant'),controls=$$('[data-product]');
const colors=['#fef5d8','#ebeae9','#fafbda','#e1f5fb'],inks=['#00285b','#00285b','#00285b','#00285b'];
let active=0,lenis=null,ctx=null,scene=null,timeline=null,prebioticScene=null;
function semantic(index){active=index;copies.forEach((c,i)=>{c.setAttribute('aria-hidden',String(i!==index));c.inert=i!==index;});controls.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));b.classList.toggle('is-active',i===index);});$('.product-count').innerHTML=String(index+1).padStart(2,'0')+' <small>/ 04</small>';}
function instant(index){semantic(index);stage.style.backgroundColor=colors[index];stage.style.color=inks[index];copies.forEach((c,i)=>{c.style.visibility=i===index?'visible':'hidden';c.style.opacity=i===index?'1':'0';c.style.transform='none';});words.forEach((w,i)=>{w.style.visibility=i===index?'visible':'hidden';w.style.transform='none';});bottles.forEach((b,i)=>{b.style.visibility=i===index?'visible':'hidden';b.style.transform='none';});}
function choose(index){if(scene&&timeline){const progress=(index+.4)/4;const y=scene.start+(scene.end-scene.start)*progress;if(lenis)lenis.scrollTo(y,{duration:.85,force:true});else window.scrollTo({top:y,behavior:'smooth'});}else{instant(index);}}
controls.forEach(b=>b.addEventListener('click',()=>choose(Number(b.dataset.product))));
$('.product-controls').addEventListener('keydown',e=>{const i=controls.indexOf(document.activeElement);if(i<0)return;let n;if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;else return;e.preventDefault();choose(n);controls[n].focus({preventScroll:true});});
function buildMotion(){const smartRestore=window.smartSlideshow?.capture();window.smartSlideshow?.suspend();ctx?.revert();window.smartSlideshow?.reset();scene=null;timeline=null;prebioticScene=null;instant(active);if(!window.gsap||!window.ScrollTrigger)return;gsap.set('.hero-copy,.cold-seal,.hero-photo,.hero-bottom,.hero-shade,.hero-photo-caption',{clearProps:'all'});ctx=gsap.context(()=>{if(reduced.matches||document.documentElement.classList.contains('text-zoom'))return;
 if(window.Lenis){lenis=new Lenis({autoRaf:false,syncTouch:false,duration:1.0,anchors:false});lenis.on('scroll',ScrollTrigger.update);}
 const tick=t=>lenis?.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
 document.documentElement.classList.add('motion-on');
 const mobile=innerWidth<=850;
 const band=$('.essence-band'),bandParent=band?.parentNode,bandNext=band?.nextSibling;
 // Give the ribbon its own final scroll beat; keep the opening's scroll distance unchanged.
 const heroScrollFactor=mobile?.85:1.2,bandScrollFactor=band?(mobile?.36:.45):0,bandDelayFactor=band?(mobile?.14:.18):0;
 if(band)$('.hero-stage').append(band);
 const heroTimeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:'brand-aperture',trigger:'.hero',start:()=>`top ${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))}px`,end:()=>'+='+Math.round(innerHeight*(heroScrollFactor+bandScrollFactor+bandDelayFactor)),pin:'.hero-stage',scrub:.55,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{const openingProgress=self.progress*(heroScrollFactor+bandScrollFactor+bandDelayFactor)/heroScrollFactor;$('.hero-copy').inert=openingProgress>.18;$('.hero-bottom').inert=openingProgress>.18;}}});
 heroTimeline.addLabel('opening').to({}, {duration:.12})
  .to('.hero-copy',{y:mobile?-65:-110,opacity:0,duration:.42},'open')
  .to('.cold-seal',{rotation:75,scale:.6,opacity:0,duration:.35},'open')
  .to('.hero-photo',{top:0,left:0,width:'100%',height:'100%',borderRadius:0,duration:.85},'open')
  .to('.hero-bottom',{opacity:0,duration:.25},'open')
  .to('.hero-shade',{opacity:1,duration:.4},'open+=.45')
  .to('.hero-photo-caption',{opacity:1,y:0,duration:.35},'open+=.65')
  .addLabel('together').to({}, {duration:.3});
 if(band){
  const openingDuration=heroTimeline.duration();
  const bandDuration=openingDuration*bandScrollFactor/heroScrollFactor;
  heroTimeline.to({}, {duration:openingDuration*bandDelayFactor/heroScrollFactor}).addLabel('ribbon')
   .fromTo(band,{yPercent:100},{yPercent:0,duration:bandDuration,ease:'sine.inOut'},'ribbon')
   .to('.hero-photo-caption',{y:()=>-band.offsetHeight,duration:bandDuration,ease:'sine.inOut'},'ribbon');
 }
 window.vantoriText?.hero(heroTimeline);
 if(stage){
  semantic(0);gsap.set(stage,{backgroundColor:colors[0],color:inks[0]});gsap.set(copies,{autoAlpha:0,y:0});gsap.set(copies[0],{autoAlpha:1});gsap.set(words,{visibility:'hidden',x:0});gsap.set(words[0],{visibility:'visible'});gsap.set(bottles,{visibility:'visible',x:()=>innerWidth*1.2,rotation:12});gsap.set(bottles[0],{x:0,rotation:0});
  timeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:'collection',trigger:stage,start:()=>`top ${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))}px`,end:()=>'+='+Math.round(innerHeight*3.7),pin:true,scrub:.5,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{const t=self.progress*4;const i=t<.875?0:t<1.875?1:t<2.875?2:3;if(i!==active)semantic(i);}}});
  timeline.to({}, {duration:4},0);
  for(let i=0;i<3;i++){let p=i+.72;
   timeline.to(stage,{backgroundColor:colors[i+1],color:inks[i+1],duration:.5},p)
    .to(bottles[i],{x:()=>-innerWidth*1.1,rotation:-14,duration:.56},p)
    .fromTo(bottles[i+1],{x:()=>innerWidth*1.2,rotation:12},{x:0,rotation:0,duration:.56},p)
    .to(copies[i],{autoAlpha:0,y:-20,duration:.15},p)
    .fromTo(copies[i+1],{autoAlpha:0,y:20},{autoAlpha:1,y:0,duration:.26},p+.16)
    .set(words[i],{visibility:'hidden'},p+.20).set(words[i+1],{visibility:'visible'},p+.20)
    .fromTo(words[i+1],{x:65},{x:0,duration:.4},p+.20);
  }
  window.vantoriText?.collection(timeline,copies);
  scene=timeline.scrollTrigger;
 }
 prebioticScene=window.createPrebioticScene?.();
 window.smartSlideshow?.create((top,options={})=>{if(lenis)lenis.scrollTo(top,options);else window.scrollTo({top,behavior:options.immediate?'instant':'smooth'});});
 return()=>{const details=$('#prebiotic .soda-details');if(details)details.inert=false;document.documentElement.classList.remove('motion-on');if(band)bandParent.insertBefore(band,bandNext);$('.hero-copy').inert=false;$('.hero-bottom').inert=false;gsap.ticker.remove(tick);lenis?.off('scroll',ScrollTrigger.update);lenis?.destroy();lenis=null;};
});ScrollTrigger.refresh();lenis?.resize();window.smartSlideshow?.restore(smartRestore);}
if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');const target=id==='#top'?document.body:$(id);if(!target)return;e.preventDefault();const offset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))+15;const top=id==='#top'?0:id==='#prebiotic'&&prebioticScene?prebioticScene.readScroll():id==='#smart'&&window.smartSlideshow?window.smartSlideshow.entryScroll():target.getBoundingClientRect().top+scrollY-offset;history.replaceState(null,'',id==='#top'?location.pathname:id);const focus=()=>{if(target!==document.body){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}};if(lenis)lenis.scrollTo(top,{onComplete:focus});else{window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});focus();}});
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:1rem;height:1px';document.body.append(probe);
function textZoom(){const zoom=probe.getBoundingClientRect().width>=24;const before=document.documentElement.classList.contains('text-zoom');document.documentElement.classList.toggle('text-zoom',zoom);if(before!==zoom)buildMotion();}
new ResizeObserver(textZoom).observe(probe);reduced.addEventListener('change',buildMotion);
let resizeTimer,layoutWidth=innerWidth;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(layoutWidth!==innerWidth||window.smartSlideshow?.needsRebuild()){layoutWidth=innerWidth;buildMotion();}else{window.ScrollTrigger?.refresh();lenis?.resize();}},180);});
textZoom();buildMotion();if(document.fonts.status!=='loaded')document.fonts.ready.then(buildMotion);
addEventListener('load',()=>{document.fonts.ready.then(()=>{
 window.ScrollTrigger?.refresh();
 const initialHash=location.hash;if(!initialHash)return;
 const align=()=>{
  if(location.hash!==initialHash)return;
  let target;try{target=document.getElementById(decodeURIComponent(initialHash.slice(1)));}catch{return;}
  if(!target)return;
  lenis?.resize();
  const top=target.id==='prebiotic'&&prebioticScene?prebioticScene.readScroll():target.id==='smart'&&window.smartSlideshow?window.smartSlideshow.entryScroll():target.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
  if(lenis)lenis.scrollTo(top,{immediate:true,force:true});else window.scrollTo({top,behavior:'instant'});
  window.ScrollTrigger?.update();
 };
 // Measure only after font/pin refresh has restored the final document geometry.
 requestAnimationFrame(()=>{align();requestAnimationFrame(align);});
});});
})();
