(()=>{
 'use strict';
 const section=document.querySelector('.moment-story');if(!section)return;
 const body=section.querySelector('.moment-story-body');
 const chapters=[...section.querySelectorAll('.moment-chapter')];
 const navigation=[...section.querySelectorAll('[data-moment-chapter]')];
 const stack=section.querySelector('.moment-art-stack');
 chapters.forEach(chapter=>stack.append(chapter.querySelector('.moment-chapter-art').cloneNode(true)));
 const layers=[...stack.children];
 function createMobileStack() {
   section.classList.add('moments-stacked');
   const measure = chapter => {
     chapter.style.setProperty('--moment-card-height', `${chapter.offsetHeight}px`);
   };
   const resize = new ResizeObserver(entries => {
     entries.forEach(({target}) => measure(target));
   });
   chapters.forEach(chapter => {
     measure(chapter);
     resize.observe(chapter);
   });
   return () => {
     resize.disconnect();
     section.classList.remove('moments-stacked');
     chapters.forEach(chapter => chapter.style.removeProperty('--moment-card-height'));
   };
 }
 window.createMomentsStory=()=>{
   if (matchMedia('(max-width:700px)').matches) return createMobileStack();
   if(!matchMedia('(min-width:851px) and (min-height:650px)').matches)return;
   section.classList.add('moments-enhanced');
   const header=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
   const focusLine=()=>header()+(innerHeight-header())/2;
   const mark=index=>navigation.forEach((link,i)=>{if(i===index)link.setAttribute('aria-current','step');else link.removeAttribute('aria-current');});
   gsap.set(layers,{opacity:1,zIndex:i=>layers.length-i});
   let active=0;mark(0);
   const closingCopy=chapters.at(-1).querySelector('.moment-chapter-copy');
   const stickyFrame=stack.closest('.moment-sticky-frame');
   // Align at sticky release, then let both elements flow up with the section.
   const alignClosingCopy=()=>{
     closingCopy.style.translate='';
     const frame=stickyFrame.getBoundingClientRect();
     const artInset=stack.getBoundingClientRect().top-frame.top;
     const artTopAtRelease=body.getBoundingClientRect().bottom-frame.height+artInset;
     const offset=artTopAtRelease-closingCopy.getBoundingClientRect().top;
     closingCopy.style.translate=`0 ${offset}px`;
   };
   // Reference relationship: copy flows, artwork stays, top artwork dissolves.
   const timeline=gsap.timeline({onUpdate:()=>{
     const next=Math.min(chapters.length-1,Math.floor(timeline.time()+.38));
     if(next!==active){active=next;mark(next);}
   },scrollTrigger:{id:'moments-dissolve',trigger:body,refreshPriority:-10,start:()=>`top+=${chapters[0].offsetHeight/2} ${focusLine()}px`,end:()=>`bottom-=${chapters.at(-1).offsetHeight/2} ${focusLine()}px`,scrub:.45,onRefresh:alignClosingCopy,invalidateOnRefresh:true}});
   timeline.to({},{duration:chapters.length-1},0);
   layers.slice(0,-1).forEach((layer,i)=>timeline.fromTo(layer,{opacity:1},{opacity:0,duration:.34,ease:'sine.inOut',immediateRender:false},i+.45));
   window.vantoriText?.moments(timeline,chapters);
   return()=>{closingCopy.style.translate='';section.classList.remove('moments-enhanced');navigation.forEach(link=>link.removeAttribute('aria-current'));};
 };
})();
