(()=>{
 'use strict';
 const section=document.querySelector('#smart');if(!section)return;
 const stage=section.querySelector('.smart-stage'),rail=section.querySelector('.smart-options');
 const tabs=[...rail.querySelectorAll('[data-smart]')],slides=[...section.querySelectorAll('.smart-page')];
 const count=section.querySelector('.smart-count');
 let active=0,scene=null,scrollTo=null,suspended=false,dimensions='';
 const header=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
 const canPin=()=>innerHeight>=(innerWidth<=700?760:700);
 const size=()=>`${innerWidth}:${canPin()}`;
 function semantic(index){
   if(suspended)return;
   const previous=slides[active];
   if(index!==active&&previous.contains(document.activeElement))tabs[index].focus({preventScroll:true});
   active=index;
   tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
   slides.forEach((slide,i)=>{slide.inert=i!==index;slide.setAttribute('aria-hidden',String(i!==index));slide.tabIndex=i===index?0:-1;if(!scene)slide.hidden=i!==index;});
   count.innerHTML=`0${index+1} <span>/ 03</span>`;
 }
 function reset(){
   scene=null;section.classList.remove('smart-is-pinned');suspended=false;semantic(active);dimensions=size();
 }
 function select(index,focus=false){
   if(scene){
     const target=scene.position(index);
     scrollTo(target,{duration:1.05,force:true});
   }else{semantic(index);window.vantoriText?.swap(slides[index]);}
   if(focus)tabs[index].focus({preventScroll:true});
 }
 tabs.forEach((tab,i)=>tab.addEventListener('click',()=>select(i)));
 rail.addEventListener('keydown',e=>{
   const current=tabs.indexOf(document.activeElement);if(current<0)return;
   let next;if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(current+1)%3;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(current+2)%3;else if(e.key==='Home')next=0;else if(e.key==='End')next=2;else return;
   e.preventDefault();select(next,true);
 });
 reset();
 window.smartSlideshow={
   capture(){
     if(suspended)return null;
     const bounds=stage.getBoundingClientRect();
     const within=scene?scene.trigger.isActive:bounds.top<innerHeight*.6&&bounds.bottom>header();
     return within?{index:active,hadFocus:section.contains(document.activeElement)}:null;
   },
   suspend(){suspended=true;},
   reset,
   entryScroll(){return scene?scene.position(0):section.getBoundingClientRect().top+scrollY-header();},
   needsRebuild(){return dimensions!==size();},
   create(navigate){
     scrollTo=navigate;dimensions=size();
     if(!canPin())return;
     section.classList.add('smart-is-pinned');
     slides.forEach(slide=>{slide.hidden=false;});
     // Keep a complete static composition if the viewport cannot contain the copy.
     if(slides.some(slide=>slide.scrollHeight>slide.clientHeight+2)){
       section.classList.remove('smart-is-pinned');semantic(active);return;
     }
     const glyphs=slides.map(slide=>slide.querySelector('.smart-glyph'));
     const products=slides.map(slide=>slide.querySelector('.smart-product-art'));
     const copies=slides.map(slide=>slide.querySelector('.smart-page-copy'));
     const links=slides.map(slide=>slide.querySelector('.smart-drink-links'));
     gsap.set(slides,{yPercent:i=>i?100:0,zIndex:i=>i+1});
     gsap.set(glyphs,{y:i=>i?85:0});gsap.set(copies,{y:i=>i?35:0});gsap.set(links,{y:i=>i?15:0});
     gsap.set(products,{y:i=>i?120:0});
     let tl=gsap.timeline({defaults:{ease:'none'},onUpdate:()=>{
       if(!scene||suspended)return;
       const time=tl.time();semantic(time<1.275?0:time<2.975?1:2);
     },scrollTrigger:{id:'smart-vertical',trigger:section,pin:stage,start:()=>`top ${header()}px`,end:()=>'+='+Math.round(innerHeight*(innerWidth<=700?3:3.3)),scrub:.7,anticipatePin:1,invalidateOnRefresh:true}});
     tl.to({},{duration:4.35},0).addLabel('read-0',.32).addLabel('read-1',2.02).addLabel('read-2',3.72);
     for(let i=0;i<2;i++){
       const start=.85+i*1.7;
       tl.to(slides[i],{yPercent:-100,duration:.85},start)
         .to(slides[i+1],{yPercent:0,duration:.85},start)
         .to(glyphs[i],{y:-110,duration:.85},start)
         .to(glyphs[i+1],{y:0,duration:.85,ease:'power1.out'},start)
         .to(products[i],{y:-65,duration:.85,ease:'sine.in'},start)
         .to(products[i+1],{y:0,duration:.85,ease:'power2.out'},start)
         .to(copies[i],{y:-45,duration:.85},start)
         .to(copies[i+1],{y:0,duration:.85,ease:'sine.out'},start)
         .to(links[i],{y:-18,duration:.85},start)
         .to(links[i+1],{y:0,duration:.85},start);
     }
     window.vantoriText?.smart(tl,slides);
     scene={timeline:tl,trigger:tl.scrollTrigger,position:index=>tl.scrollTrigger.start+(tl.scrollTrigger.end-tl.scrollTrigger.start)*tl.labels[`read-${index}`]/tl.duration()};
     semantic(0);
   },
   restore(token){
     if(!token)return;
     if(scene){
       scene.timeline.time(scene.timeline.labels[`read-${token.index}`],false);
       scrollTo(scene.position(token.index),{immediate:true,force:true});
     }else{
       semantic(token.index);window.scrollTo({top:section.getBoundingClientRect().top+scrollY-header(),behavior:'instant'});
     }
     if(token.hadFocus)tabs[token.index].focus({preventScroll:true});
   }
 };
})();


/* v4 (2026-09-29): centre each pack in the space between the glyph's text and the card's right edge. */
(() => {
  'use strict';
  const section = document.querySelector('#smart'); if (!section) return;
  const pages = [...section.querySelectorAll('.smart-page')];
  const textRight = el => { if (!el || !el.firstChild) return -Infinity; const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right; };
  function align() {
    pages.forEach(page => {
      const media = page.querySelector('.smart-media'), art = page.querySelector('.smart-product-art'); if (!media || !art) return;
      const items = [...art.children].filter(el => el.matches('.visual-pack,.smart-can')); if (!items.length) return;
      items.forEach(el => { el.style.left = ''; el.style.right = ''; });
      const m = media.getBoundingClientRect();
      const glyphRight = Math.max(textRight(page.querySelector('.smart-glyph>span')), textRight(page.querySelector('.smart-glyph small')), m.left);
      const target = (glyphRight + m.right) / 2;
      let l = Infinity, r = -Infinity;
      const rights = items.map(el => { const b = el.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); return parseFloat(getComputedStyle(el).right) || 0; });
      const d = target - (l + r) / 2;
      items.forEach((el, i) => { el.style.right = (rights[i] - d) + 'px'; });
    });
  }
  let t; const soon = () => { clearTimeout(t); t = setTimeout(align, 120); };
  align();
  addEventListener('resize', soon);
  addEventListener('load', () => { align(); setTimeout(align, 450); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
  new MutationObserver(soon).observe(section, { attributes: true, attributeFilter: ['class'] });
  if (window.ScrollTrigger && ScrollTrigger.addEventListener) ScrollTrigger.addEventListener('refresh', soon);
})();
