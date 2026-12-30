(()=>{
if(location.hash)history.scrollRestoration='manual';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let lenis = null, ctx = null;
// Browser chrome changes the visual viewport on a swipe. Keep a single
// scroll distance and section baseline until the device layout changes.
let layoutWidth=innerWidth, layoutHeight=innerHeight;
const touchLayout=()=>innerWidth<=850 && navigator.maxTouchPoints>0;
function measureLayout(){
 layoutWidth=innerWidth;
 layoutHeight=innerHeight;
 const root=document.documentElement;
 if(touchLayout())root.style.setProperty('--home-screen',layoutHeight+'px');
 else root.style.removeProperty('--home-screen');
}
measureLayout();
// The glass and the collection share the same packshot and SVG silhouette.
const pack=$('.hero-pack'), openingStage=$('.hero-stage'), photo=$('.hero-photo');
// Fixed distribution across the textured glass. Keep type and fruit clear.
function chillGlass(){
 const layer=$('.glass-drops');
 let seed=812;
 const next=()=> (seed=seed*16807%2147483647)/2147483647;
 const points=[];
 for(let i=0;i<320;i++){
  const x=483+next()*364,y=150+next()*673;
  if(y>352 && y<766 && x>510 && x<820)continue;
  const r=1+Math.pow(next(),4)*6;
  if(points.some(p=>Math.hypot(p.x-x,p.y-y)<r+p.r+1))continue;
  points.push({x,y,r});
  const drop=document.createElementNS('http://www.w3.org/2000/svg','use');
  drop.setAttribute('href','#condensation');
  drop.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${r.toFixed(2)})`);
  layer.append(drop);
 }
}
chillGlass();

function animateOpening(tl){
 const image = photo.querySelector('img');
 // Bottle coordinates in hero-good-taste.webp, measured in source pixels.
 const bottle = {x: 1217, y: 995, height: 230, rotation: -3};

 function shot(){
  const width = openingStage.clientWidth;
  const height = openingStage.clientHeight;
  const sourceWidth = Number(image.getAttribute('width'));
  const sourceHeight = Number(image.getAttribute('height'));
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const [positionX, positionY] = getComputedStyle(image).objectPosition
    .split(' ').map(value => parseFloat(value) / 100);
  const targetX = (width - sourceWidth * scale) * positionX + bottle.x * scale;
  const targetY = (height - sourceHeight * scale) * positionY + bottle.y * scale;
  const startX = pack.offsetLeft + pack.offsetWidth / 2;
  const startY = pack.offsetTop + pack.offsetHeight / 2;
  const radius = Math.hypot(Math.max(targetX, width - targetX), Math.max(targetY, height - targetY)) + 2;
  return {
   x: targetX - startX,
   y: targetY - startY,
   origin: `${targetX}px ${targetY}px`,
   size: bottle.height * scale / pack.offsetHeight,
   closed: `circle(0px at ${startX}px ${startY}px)`,
   open: `circle(${radius}px at ${targetX}px ${targetY}px)`
  };
 }
 const handoff = {duration: .71, ease: 'sine.inOut'};
 tl.addLabel('opening').to({}, {duration: .08})
   .addLabel('open')
   .addLabel('bottle-handoff', 'open+=.16')
   .to('.hero-copy', {y: '-=28', autoAlpha: 0, duration: .39, ease: 'sine.inOut'}, 'open')
   .to('.hero-bottom', {autoAlpha: 0, duration: .32, ease: 'sine.inOut'}, 'open')
   .fromTo('.glass-sheen', {opacity: 0}, {x: 635, opacity: .8, duration: .49, ease: 'sine.inOut'}, 'open')
   .to('.flavour-note,.sun-rays,.hero .fizz', {autoAlpha: 0, duration: .31, ease: 'sine.inOut'}, 'open')
   .to('.hero-sun', {scale: 1.16, autoAlpha: 0, duration: .43, ease: 'sine.inOut'}, 'open+=.06')
   // Follow the same path with the pack, photo and reveal so they meet on either scroll direction.
   .fromTo(image, {
     transformOrigin: () => shot().origin,
     x: () => -shot().x,
     y: () => -shot().y,
     scale: 1.38
   }, {x: 0, y: 0, scale: 1, ...handoff}, 'bottle-handoff')
   .fromTo(photo, {clipPath: () => shot().closed}, {clipPath: () => shot().open, ...handoff}, 'bottle-handoff')
   .to(pack, {
     x: () => shot().x,
     y: () => shot().y,
     scale: () => shot().size,
     rotation: bottle.rotation,
     ...handoff
   }, 'bottle-handoff')
   .to(pack, {autoAlpha: 0, duration: .27, ease: 'sine.inOut'}, 'open+=.64')
   .to('.hero-shade', {opacity: 1, duration: .42, ease: 'sine.inOut'}, 'open+=.51')
   .to('.hero-photo-caption', {opacity: 1, y: 0, duration: .39, ease: 'sine.inOut'}, 'open+=.62')
   .addLabel('together').to({}, {duration: .3});
}
function buildMotion(){ctx?.revert();if(!window.gsap||!window.ScrollTrigger)return;gsap.set('.hero-copy,.hero-photo,.hero-bottom,.hero-shade,.hero-photo-caption',{clearProps:'all'});ctx=gsap.context(()=>{if(reduced.matches||document.documentElement.classList.contains('text-zoom'))return;
 if(window.Lenis && !touchLayout()){lenis=new Lenis({autoRaf:false,syncTouch:false,duration:1.0,anchors:false});lenis.on('scroll',ScrollTrigger.update);}
 const tick=t=>lenis?.raf(t*1000);gsap.ticker.add(tick);
 document.documentElement.classList.add('motion-on');
 const mobile=innerWidth<=850;
 const band=mobile ? null : $('.essence-band');
 const bandParent=band?.parentNode,bandNext=band?.nextSibling;
 // On mobile the ribbon scrolls in the document directly above the ranges.
 // A separate ribbon animation is only needed when it sits inside the desktop pin.
 const heroScrollFactor=mobile?.55:.75,bandScrollFactor=band?.45:0,bandDelayFactor=band?.18:0;
 if(band)openingStage.append(band);
 // The browser owns mobile pinning. GSAP only scrubs the artwork.
 const travel=()=>Math.round((mobile?layoutHeight:innerHeight)*(heroScrollFactor+bandScrollFactor+bandDelayFactor));
 if(mobile)$('.hero').style.setProperty('--hero-travel',travel()+'px');
 const heroTimeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:'brand-aperture',trigger:'.hero',start:()=>`top ${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))}px`,end:()=>'+='+travel(),pin:mobile?false:openingStage,scrub:mobile?.25:.72,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{const openingProgress=self.progress*(heroScrollFactor+bandScrollFactor+bandDelayFactor)/heroScrollFactor;$('.hero-copy').inert=openingProgress>.18;$('.hero-bottom').inert=openingProgress>.18;}}});
 animateOpening(heroTimeline);
 if(band){
  const openingDuration=heroTimeline.duration();
  const bandDuration=openingDuration*bandScrollFactor/heroScrollFactor;
  heroTimeline.to({}, {duration:openingDuration*bandDelayFactor/heroScrollFactor}).addLabel('ribbon')
   .fromTo(band,{yPercent:100},{yPercent:0,duration:bandDuration,ease:'sine.inOut'},'ribbon')
   .to('.hero-photo-caption',{y:()=>-band.offsetHeight,duration:bandDuration,ease:'sine.inOut'},'ribbon');
 }
 window.vantoriText?.hero(heroTimeline);
 return()=>{$('.hero').style.removeProperty('--hero-travel');document.documentElement.classList.remove('motion-on');if(band)bandParent.insertBefore(band,bandNext);$('.hero-copy').inert=false;$('.hero-bottom').inert=false;gsap.ticker.remove(tick);lenis?.off('scroll',ScrollTrigger.update);lenis?.destroy();lenis=null;};
});ScrollTrigger.refresh();lenis?.resize();}
if(window.gsap&&window.ScrollTrigger){
 gsap.registerPlugin(ScrollTrigger);
 ScrollTrigger.config({ignoreMobileResize:true});
}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');const target=id==='#top'?document.body:$(id);if(!target)return;e.preventDefault();const offset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));const top=id==='#top'?0:target.getBoundingClientRect().top+scrollY-offset;history.replaceState(null,'',id==='#top'?location.pathname:id);const focus=()=>{if(target!==document.body){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}};if(lenis)lenis.scrollTo(top,{onComplete:focus});else{window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});focus();}});
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:1rem;height:1px';document.body.append(probe);
function textZoom(){const zoom=probe.getBoundingClientRect().width>=24;const before=document.documentElement.classList.contains('text-zoom');document.documentElement.classList.toggle('text-zoom',zoom);if(before!==zoom)buildMotion();}
new ResizeObserver(textZoom).observe(probe);reduced.addEventListener('change',buildMotion);
let resizeTimer;
addEventListener('resize',()=>{
 clearTimeout(resizeTimer);
 resizeTimer=setTimeout(()=>{
  const chromeOnly=touchLayout() && layoutWidth===innerWidth && Math.abs(innerHeight-layoutHeight)<layoutHeight*.25;
  if(chromeOnly){
   // The photo uses object-fit:cover. Recalculate its focal point without
   // resetting other timelines or changing the length of the hero scroll.
   const hero=window.ScrollTrigger?.getById('brand-aperture');
   if(hero)hero.refresh();
   return;
  }
  const rebuild=layoutWidth!==innerWidth || touchLayout();
  measureLayout();
  if(rebuild)buildMotion();
  else {window.ScrollTrigger?.refresh();lenis?.resize();}
 },180);
});
textZoom();buildMotion();if(document.fonts.status!=='loaded')document.fonts.ready.then(buildMotion);
addEventListener('load',()=>{document.fonts.ready.then(()=>{
 window.ScrollTrigger?.refresh();
 const initialHash=location.hash;if(!initialHash)return;
 const align=()=>{
  if(location.hash!==initialHash)return;
  let target;try{target=document.getElementById(decodeURIComponent(initialHash.slice(1)));}catch{return;}
  if(!target)return;
  lenis?.resize();
  const top=target.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
  if(lenis)lenis.scrollTo(top,{immediate:true,force:true});else window.scrollTo({top,behavior:'instant'});
  window.ScrollTrigger?.update();
 };
 // Measure only after font/pin refresh has restored the final document geometry.
 requestAnimationFrame(()=>{align();requestAnimationFrame(align);});
 // On narrow screens the hero pin can settle after the initial fragment jump.
 const section=document.getElementById(initialHash.slice(1));
 if(section && section.closest('main')){
  const controller=new AbortController();
  const timer=setTimeout(()=>{
   controller.abort();
   if(Math.abs(section.getBoundingClientRect().top-$('.site-header').offsetHeight)>2)align();
  },320);
  for(const event of ['pointerdown','touchstart','wheel','keydown']){
   window.addEventListener(event,()=>{clearTimeout(timer);controller.abort();},{passive:true,signal:controller.signal});
  }
 }
});});
})();
