(()=>{
if(location.hash)history.scrollRestoration='manual';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let lenis = null, ctx = null;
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
 // Map points in the doorway photograph to its cover crop on every refresh.
 function shot(){
  const w=openingStage.clientWidth,h=openingStage.clientHeight;
  const scale=Math.max(w/2560,h/1446);
  const x=(w-2560*scale)*.5+1215*scale;
  const y=(h-1446*scale)*.4+981*scale;
  return {x:x-pack.offsetLeft-pack.offsetWidth/2,y:y-pack.offsetTop-pack.offsetHeight/2,origin:`${x}px ${y}px`,
          size:258*scale/pack.offsetHeight};
 }
 tl.addLabel('opening').to({}, {duration:.08})
   .addLabel('open')
   .to('.hero-copy',{y:'-=48',autoAlpha:0,duration:.32,ease:'power1.in'},'open')
   .to('.hero-bottom',{autoAlpha:0,duration:.22},'open')
   .to('.glass-sheen',{x:635,duration:.48,ease:'sine.inOut'},'open')
   .to('.flavour-note,.sun-rays,.hero .fizz',{autoAlpha:0,duration:.16},'open')
   .to('.hero-sun',{scale:1.28,autoAlpha:0,duration:.38,ease:'sine.in'},'open+=.09')
   // Keep the photographed bottle directly behind the pack as the frame opens.
   .fromTo('.hero-photo>img',{
     transformOrigin:()=>shot().origin,
     x:()=>-shot().x,y:()=>-shot().y,scale:1.55
   },{x:0,y:0,scale:1,duration:.54,ease:'power2.inOut'},'open+=.25')
   .to(photo,{clipPath:'circle(90% at 50% 50%)',duration:.55,ease:'power1.inOut'},'open+=.19')
   .to(pack,{rotation:-3,scale:1.035,duration:.25,ease:'sine.inOut'},'open')
   .to(pack,{x:()=>shot().x,y:()=>shot().y,scale:()=>shot().size,rotation:-3,duration:.54,ease:'power2.inOut'},'open+=.25')
   .to(pack,{autoAlpha:0,duration:.13},'open+=.69')
   .to('.hero-shade',{opacity:1,duration:.34},'open+=.52')
   .to('.hero-photo-caption',{opacity:1,y:0,duration:.34},'open+=.67')
   .addLabel('together').to({}, {duration:.3});
}
function buildMotion(){ctx?.revert();if(!window.gsap||!window.ScrollTrigger)return;gsap.set('.hero-copy,.hero-photo,.hero-bottom,.hero-shade,.hero-photo-caption',{clearProps:'all'});ctx=gsap.context(()=>{if(reduced.matches||document.documentElement.classList.contains('text-zoom'))return;
 if(window.Lenis){lenis=new Lenis({autoRaf:false,syncTouch:false,duration:1.0,anchors:false});lenis.on('scroll',ScrollTrigger.update);}
 const tick=t=>lenis?.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
 document.documentElement.classList.add('motion-on');
 const mobile=innerWidth<=850;
 const band=$('.essence-band'),bandParent=band?.parentNode,bandNext=band?.nextSibling;
 // Give the ribbon its own final scroll beat; keep the opening's scroll distance unchanged.
 const heroScrollFactor=mobile?.55:.75,bandScrollFactor=band?(mobile?.36:.45):0,bandDelayFactor=band?(mobile?.14:.18):0;
 if(band)$('.hero-stage').append(band);
 const heroTimeline=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{id:'brand-aperture',trigger:'.hero',start:()=>`top ${parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))}px`,end:()=>'+='+Math.round(innerHeight*(heroScrollFactor+bandScrollFactor+bandDelayFactor)),pin:'.hero-stage',scrub:.55,invalidateOnRefresh:true,anticipatePin:1,onUpdate:self=>{const openingProgress=self.progress*(heroScrollFactor+bandScrollFactor+bandDelayFactor)/heroScrollFactor;$('.hero-copy').inert=openingProgress>.18;$('.hero-bottom').inert=openingProgress>.18;}}});
 animateOpening(heroTimeline);
 if(band){
  const openingDuration=heroTimeline.duration();
  const bandDuration=openingDuration*bandScrollFactor/heroScrollFactor;
  heroTimeline.to({}, {duration:openingDuration*bandDelayFactor/heroScrollFactor}).addLabel('ribbon')
   .fromTo(band,{yPercent:100},{yPercent:0,duration:bandDuration,ease:'sine.inOut'},'ribbon')
   .to('.hero-photo-caption',{y:()=>-band.offsetHeight,duration:bandDuration,ease:'sine.inOut'},'ribbon');
 }
 window.vantoriText?.hero(heroTimeline);
 return()=>{document.documentElement.classList.remove('motion-on');if(band)bandParent.insertBefore(band,bandNext);$('.hero-copy').inert=false;$('.hero-bottom').inert=false;gsap.ticker.remove(tick);lenis?.off('scroll',ScrollTrigger.update);lenis?.destroy();lenis=null;};
});ScrollTrigger.refresh();lenis?.resize();}
if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');const target=id==='#top'?document.body:$(id);if(!target)return;e.preventDefault();const offset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));const top=id==='#top'?0:target.getBoundingClientRect().top+scrollY-offset;history.replaceState(null,'',id==='#top'?location.pathname:id);const focus=()=>{if(target!==document.body){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}};if(lenis)lenis.scrollTo(top,{onComplete:focus});else{window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});focus();}});
const probe=document.createElement('i');probe.style.cssText='position:absolute;visibility:hidden;pointer-events:none;width:1rem;height:1px';document.body.append(probe);
function textZoom(){const zoom=probe.getBoundingClientRect().width>=24;const before=document.documentElement.classList.contains('text-zoom');document.documentElement.classList.toggle('text-zoom',zoom);if(before!==zoom)buildMotion();}
new ResizeObserver(textZoom).observe(probe);reduced.addEventListener('change',buildMotion);
let resizeTimer,layoutWidth=innerWidth;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(layoutWidth!==innerWidth){layoutWidth=innerWidth;buildMotion();}else{window.ScrollTrigger?.refresh();lenis?.resize();}},180);});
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
