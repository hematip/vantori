(()=>{
 'use strict';
 if(!window.gsap||!window.ScrollTrigger)return;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const disabled=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('text-zoom');
 const roots=()=>$$('#hero-title,.hero-photo-caption,#moments-title,.moment-chapter h3,#goods-title,#find-title,#questions-title');
 const targets=input=>typeof input==='string'?$$(`${input}`):input instanceof Element?[input]:[...(input||[])];
 function wrap(node){
   const mask=document.createElement('span'),word=document.createElement('span');
   mask.className='tm-mask';word.className='tm-word';mask.append(word);
   word.append(node);return mask;
 }
 // Author-specified Hero lines stay intact; other headings use whole words, never glyphs.
 function prepare(){
   roots().forEach(root=>{
     root.classList.add('tm-heading');
     if(root.matches('#hero-title,.hero-photo-caption')){
       [...root.children].forEach(line=>{
         const fragment=document.createDocumentFragment();
         while(line.firstChild)fragment.append(line.firstChild);
         line.append(wrap(fragment));
       });return;
     }
     const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];
     while(walker.nextNode())nodes.push(walker.currentNode);
     nodes.forEach(node=>{
       const fragment=document.createDocumentFragment();
       node.textContent.split(/(\s+)/).forEach(part=>{
         if(!part)return;
         fragment.append(/\s/.test(part)?document.createTextNode(part):wrap(document.createTextNode(part)));
       });node.replaceWith(fragment);
     });
   });
 }
 function words(root){return targets(root).flatMap(el=>$$('.tm-word',el));}
 function headline(tl,root,at=0,options={}){
   const units=words(root);if(!units.length)return tl;
   const {duration=.66,spread=.14,x=0,y=112,opacity=.22,immediateRender=true}=options;
   return tl.fromTo(units,{yPercent:y,x,opacity},{yPercent:0,x:0,opacity:1,duration:Math.max(.12,duration-spread),stagger:{amount:spread},ease:'power3.out',immediateRender},at);
 }
 function support(tl,root,at=0,options={}){
   const elements=targets(root);if(!elements.length)return tl;
   elements.forEach(el=>el.setAttribute('data-tm-support',''));
   const {duration=.48,spread=.10,y=12,immediateRender=true}=options;
   return tl.fromTo(elements,{y,opacity:.58},{y:0,opacity:1,duration:Math.max(.12,duration-spread),stagger:{amount:spread},ease:'power2.out',immediateRender},at);
 }
 function flow(root,copy,options={}){
   const element=targets(root)[0];if(!element)return;
   const tl=gsap.timeline({scrollTrigger:{id:`text-${element.id||element.closest('[id]')?.id||'chapter'}`,trigger:element,start:'top 94%',end:'top 66%',scrub:.45,refreshPriority:-20,invalidateOnRefresh:true}});
   headline(tl,element,0,options);
   if(copy)support(tl,copy,.13,{duration:.5,spread:.08});
   return tl;
 }
 let heroPlayed=false;

 window.vantoriText={
   headline,support,words,
   hero(timeline){
     headline(timeline,'.hero-photo-caption','open+=.60',{duration:.37,spread:.09});
     const opening = gsap.timeline({paused:true});
     headline(opening, '#hero-title', .04, {duration:.82,spread:.19,y:112,immediateRender:false});
     support(opening, '.hero-copy > .eyebrow', 0, {duration:.45,y:8,immediateRender:false});
     support(opening, '.hero-support > p', .24, {duration:.62,y:14,immediateRender:false});

     let replayOnReturn = false;
     const playOpening = () => {
       heroPlayed = true;
       opening.restart();
     };
     const updateOpening = () => {
       const progress = timeline.progress();
       if (progress >= .98) replayOnReturn = true;
       if (progress <= .02 && replayOnReturn) {
         replayOnReturn = false;
         playOpening();
       }
     };
     timeline.eventCallback('onUpdate', updateOpening);
     if (!heroPlayed && document.fonts.status === 'loaded' &&
         scrollY <= innerHeight * .05 && (!location.hash || location.hash === '#top')) {
       playOpening();
     }
   },
   moments(timeline,chapters){
     chapters.slice(1).forEach((chapter,i)=>{
       headline(timeline,$('h3',chapter),i+.28,{duration:.5,spread:.1});
       support(timeline,$('.moment-chapter-description',chapter),i+.4,{duration:.43,y:14});
     });
   },
   flowing(){
     if(disabled())return;
     flow('#moments-title','.moments-introduction > p',{duration:.72,spread:.18});
     const momentClasses = $('#moments').classList;
     const enhanced = momentClasses.contains('moments-enhanced');
     const stacked = momentClasses.contains('moments-stacked');
     $$('.moment-chapter').forEach((el,i)=>{
       if (!stacked && (!enhanced || i === 0))flow($('h3',el),$('.moment-chapter-description',el),{duration:.76,spread:.12});
     });
     flow('#goods-title','.goods-edit-heading > p',{duration:.75,spread:.18,x:15});
     flow('#find-title','.find-heading > .find-intro',{duration:.65,spread:.12,y:75});
     flow('#questions-title',null,{duration:.65,spread:.12,y:80});
   },

 };
 prepare();
 // No new scroll owner, splitter dependency, global hiding class or permanent compositor hints.
})();
