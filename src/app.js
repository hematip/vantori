(()=>{
if(location.hash)history.scrollRestoration='manual';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),stage=$('.product-stage'),copies=$$('.product-copy'),bottles=$$('.product-bottle'),words=$$('.product-giant'),controls=$$('[data-product]');
const colors=['#fef5d8','#ebeae9','#fafbda','#e1f5fb'],inks=['#00285b','#00285b','#00285b','#00285b'];
let active=0,lenis=null,ctx=null,scene=null,timeline=null,prebioticScene=null;
function semantic(index){active=index;copies.forEach((c,i)=>{c.setAttribute('aria-hidden',String(i!==index));c.inert=i!==index;});controls.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===index));b.classList.toggle('is-active',i===index);});}
function instant(index){semantic(index);stage.style.backgroundColor=colors[index];stage.style.color=inks[index];copies.forEach((c,i)=>{c.style.visibility=i===index?'visible':'hidden';c.style.opacity=i===index?'1':'0';c.style.transform='none';});words.forEach((w,i)=>{w.style.visibility=i===index?'visible':'hidden';w.style.opacity='';w.style.transform='none';});bottles.forEach((b,i)=>{b.style.visibility=i===index?'visible':'hidden';b.style.transform='none';});}
const lead = .55, duration = lead + 4 + .48;
const productStop = index => lead + index + .32;
const launchOffset = .83;
function collectionY(time){return scene.start+(scene.end-scene.start)*time/duration;}
function choose(index){if(scene&&timeline){const y=collectionY(productStop(index));if(lenis)lenis.scrollTo(y,{duration:.85,force:true});else window.scrollTo({top:y,behavior:'smooth'});}else{instant(index);}}
controls.forEach(b=>b.addEventListener('click',()=>choose(Number(b.dataset.product))));
$('.product-controls').addEventListener('keydown',e=>{const i=controls.indexOf(document.activeElement);if(i<0)return;let n;if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;else return;e.preventDefault();choose(n);controls[n].focus({preventScroll:true});});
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
   .to('.flavour-note,.sun-rays,.fizz',{autoAlpha:0,duration:.16},'open')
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
function buildMotion(){ctx?.revert();scene=null;timeline=null;prebioticScene=null;instant(active);if(!window.gsap||!window.ScrollTrigger)return;gsap.set('.hero-copy,.hero-photo,.hero-bottom,.hero-shade,.hero-photo-caption',{clearProps:'all'});ctx=gsap.context(()=>{if(reduced.matches||document.documentElement.classList.contains('text-zoom'))return;
 if(window.Lenis){lenis=new Lenis({autoRaf:false,syncTouch:false,duration:1.0,anchors:false});lenis.on('scroll',ScrollTrigger.update);}
 const tick=t=>lenis?.raf(t*1000);gsap.ticker.add(tick);gsap.ticker.lagSmoothing(0);
 document.documentElement.classList.add('motion-on');
 const mobile=innerWidth<=850;
 const band=$('.essence-band'),bandParent=band?.parentNode,bandNext=band?.nextSibling;
 // Give the ribbon its own final scroll beat; keep the opening's scroll distance unchanged.
 const heroScrollFactor=mobile?.85:1.2,bandScrollFactor=band?(mobile?.36:.45):0,bandDelayFactor=band?(mobile?.14:.18):0;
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
 if(stage){
  semantic(0);gsap.set(stage,{backgroundColor:colors[0],color:inks[0]});gsap.set(copies,{autoAlpha:0,y:0});gsap.set(copies[0],{autoAlpha:1});gsap.set(words,{visibility:'hidden',x:0});gsap.set(words[0],{visibility:'visible'});gsap.set(bottles,{visibility:'visible',x:()=>innerWidth*1.2,rotation:12});gsap.set(bottles[0],{x:0,rotation:0});
  timeline=gsap.timeline({defaults:{ease:'none'}});
  timeline.to({}, {duration:4},0);
  // Measure the artwork inside each contain box, including the inline SVGs.
  function bottleWidth(bottle) {
    const bounds = bottle.viewBox?.baseVal;
    const ratio = bounds ? bounds.width / bounds.height : Number(bottle.getAttribute('width')) / Number(bottle.getAttribute('height'));
    return Math.min(bottle.clientWidth, bottle.clientHeight * ratio);
  }
  for (let i = 0; i < bottles.length - 1; i++) {
   const p = i + .48;
   const impact = p + .2;
   const launch = i + launchOffset;
   const current = bottles[i];
   const next = bottles[i + 1];
   const contact = () => (bottleWidth(current) + bottleWidth(next)) / 2;
   // Make room for the incoming bottle on narrow screens.
   const shift = () => Math.min(0, stage.clientWidth - next.parentElement.offsetLeft
     - next.parentElement.clientWidth / 2 - contact() + bottleWidth(next) * .08);
   timeline.to(stage,{backgroundColor:colors[i+1],color:inks[i+1],duration:.5},p)
    .to(current, {x: shift, duration: .2, ease: 'power1.inOut'}, p)
    .fromTo(next, {x: () => stage.clientWidth - next.parentElement.offsetLeft - next.parentElement.clientWidth / 2 + bottleWidth(next) * .8, rotation: 8}, {
      x: () => shift() + contact(), rotation: 0, duration: .2, ease: 'sine.in'
    }, p)
    // Rock back on contact, then recover slightly before taking off.
    .to(current, {
      x: () => shift() - bottleWidth(current) * .11,
      y: () => -bottleWidth(current) * .035,
      rotation: -8, duration: .06, ease: 'power2.out'
    }, impact)
    .to(current, {
      x: () => shift() - bottleWidth(current) * .085,
      y: 0, rotation: -3, duration: .09, ease: 'sine.inOut'
    }, impact + .06)
    .to(next, {rotation: 3, duration: .06, ease: 'power1.out'}, impact)
    .to(next, {rotation: 0, duration: .09, ease: 'sine.inOut'}, impact + .06)
    .to(current, {
      x: () => -stage.clientWidth * 1.12, rotation: -39,
      duration: .32, ease: 'power1.out'
    }, launch)
    .to(current, {y: () => -stage.clientHeight * .065, duration: .1, ease: 'power1.out'}, launch)
    .to(current, {y: () => stage.clientHeight * .2, duration: .22, ease: 'power1.in'}, launch + .1)
    .to(next, {x: 0, duration: .32, ease: 'back.out(1.35)'}, launch)
    .to(next, {rotation: -5, duration: .09, ease: 'power1.out'}, launch)
    .to(next, {rotation: 0, duration: .23, ease: 'back.out(1.6)'}, launch + .09)
    .to(copies[i],{autoAlpha:0,y:-14,duration:.16},impact)
    .fromTo(copies[i+1],{autoAlpha:0,y:14},{autoAlpha:1,y:0,duration:.19},launch+.09)
    .to(words[i],{autoAlpha:0,duration:.15},impact)
    .fromTo(words[i+1],{x:45,autoAlpha:0},{x:0,autoAlpha:.1,duration:.3},launch);
  }
  window.vantoriText?.collection(timeline,copies);
  // One pin keeps the chooser and the four drinks on the same scroll clock.
  const chooser=$('.families'), drinks=$('#drinks'), front=$('.vitamins .p0');
  const sequence=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
    id:'collection',trigger:'#ranges',pin:true,scrub:.45,invalidateOnRefresh:true,anticipatePin:1,
    start:()=>'top '+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))+'px',
    end:()=>'+='+Math.round(duration * Math.min(600, innerHeight * .6))
  }});
  scene=sequence.scrollTrigger;
  function centre(el,axis){
    let pos=axis==='Left'?el.offsetWidth/2:el.offsetHeight/2;
    for(;el&&el.id!=='ranges';el=el.offsetParent)pos+=el['offset'+axis];
    return pos;
  }
  const move=axis=>()=>centre(bottles[0],axis)-(axis==='Left'&&!mobile?chooser.offsetWidth/4:centre(front,axis));
  const mobile=innerWidth<=700;
  const intro = gsap.timeline({defaults:{ease:"none"}});
  intro.to(chooser,{backgroundColor:colors[0],duration:.48},.4)
    .to('.families-head,.family-copy,.family-action',{opacity:0,y:-30,duration:.32},.14)
    .to('.sodas',{xPercent:mobile?0:105,yPercent:mobile?105:0,duration:.64,ease:'power2.inOut'},.16)
    .to('.vitamins .piece:not(.p0)',{xPercent:-140,opacity:0,rotation:-20,stagger:.05,duration:.42},.19)
    .to(front.firstElementChild,{xPercent:0,x:0,duration:.35},.18)
    .to(front,{x:move('Left'),y:move('Top'),scale:()=>Math.min(bottles[0].offsetHeight,bottles[0].offsetWidth*779/369)/front.offsetHeight,ease:'power2.inOut',duration:.84},.24)
    .to(chooser,{autoAlpha:0,duration:.23},.94);
  sequence.add(intro.duration(lead), 0)
    .add(timeline,lead)
    .to('.soda-wipe',{clipPath:'circle(112% at 72% 48%)',duration:.48,ease:'sine.inOut'},lead+4)
    .to('.soda-wipe',{backgroundSize:'500% 500%',backgroundPosition:'72% 48%',duration:.26},lead+4.22);
  function sync(){
    const t=sequence.time()-lead, i=gsap.utils.clamp(0, copies.length - 1, Math.floor(t + 1 - launchOffset));
    if(i!==active)semantic(i);
    chooser.inert=sequence.time() > lead * .28;
    drinks.inert=t<-.05||t>4.22;
  }
  sequence.eventCallback('onUpdate',sync);
  sync();
  gsap.from('.next-can',{y:45,rotation:5,stagger:.1,ease:'power2.out',scrollTrigger:{trigger:'.next-flavours',start:'top 98%',end:'top 55%',scrub:.4}});
 }
 prebioticScene=window.createPrebioticScene?.();
 const resetSmart = window.createSmartScene?.();
 return()=>{resetSmart?.();$('.families').inert=false;$('#drinks').inert=false;const details=$('#prebiotic .soda-details');if(details)details.inert=false;document.documentElement.classList.remove('motion-on');if(band)bandParent.insertBefore(band,bandNext);$('.hero-copy').inert=false;$('.hero-bottom').inert=false;gsap.ticker.remove(tick);lenis?.off('scroll',ScrollTrigger.update);lenis?.destroy();lenis=null;};
});ScrollTrigger.refresh();lenis?.resize();}
if(window.gsap&&window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');const target=id==='#top'?document.body:$(id);if(!target)return;e.preventDefault();const offset=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))+15;const top=id==='#top'?0:id==='#ranges'&&scene?scene.start:id==='#drinks'&&scene?collectionY(productStop(0)):id==='#prebiotic'&&prebioticScene?prebioticScene.readScroll():target.getBoundingClientRect().top+scrollY-offset;history.replaceState(null,'',id==='#top'?location.pathname:id);const focus=()=>{if(target!==document.body){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}};if(lenis)lenis.scrollTo(top,{onComplete:focus});else{window.scrollTo({top,behavior:reduced.matches?'instant':'smooth'});focus();}});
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
  const top=target.id==='ranges'&&scene?scene.start:target.id==='drinks'&&scene?collectionY(productStop(0)):target.id==='prebiotic'&&prebioticScene?prebioticScene.readScroll():target.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
  if(lenis)lenis.scrollTo(top,{immediate:true,force:true});else window.scrollTo({top,behavior:'instant'});
  window.ScrollTrigger?.update();
 };
 // Measure only after font/pin refresh has restored the final document geometry.
 requestAnimationFrame(()=>{align();requestAnimationFrame(align);});
});});
})();
