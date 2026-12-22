(()=>{
 'use strict';
 if(!window.gsap||!window.ScrollTrigger)return;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const disabled=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('text-zoom');
 const roots=()=>$$('#hero-title,.hero-photo-caption,.product-copy h3,#prebiotic-title,#moments-title,.moment-chapter h3,#activities-title,#goods-title,#find-title,#questions-title');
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
   const {duration=.66,spread=.14,x=0,y=112,opacity=.22}=options;
   return tl.fromTo(units,{yPercent:y,x,opacity},{yPercent:0,x:0,opacity:1,duration:Math.max(.12,duration-spread),stagger:{amount:spread},ease:'power3.out',immediateRender:true},at);
 }
 function support(tl,root,at=0,options={}){
   const elements=targets(root);if(!elements.length)return tl;
   elements.forEach(el=>el.setAttribute('data-tm-support',''));
   const {duration=.48,spread=.10,y=12}=options;
   return tl.fromTo(elements,{y,opacity:.58},{y:0,opacity:1,duration:Math.max(.12,duration-spread),stagger:{amount:spread},ease:'power2.out',immediateRender:true},at);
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
     if(heroPlayed||document.fonts.status!=='loaded'||scrollY>innerHeight*.35||(location.hash&&location.hash!=='#top'))return;
     heroPlayed=true;
     const opening=gsap.timeline();
     headline(opening,'#hero-title',.04,{duration:.82,spread:.19,y:112});
     support(opening,'.hero-copy > .eyebrow',0,{duration:.45,y:8});
     support(opening,'.hero-support > p',.24,{duration:.62,y:14});
   },
   collection(timeline,copies){
     copies.forEach((copy,i)=>{
       // The first product appears with the range crossfade.
       if (i === 0) return;
       const at=i-.08;
       headline(timeline,$('h3',copy),at,{duration:.24,spread:.06});
       support(timeline,$$('.product-small,.product-description,.product-benefit',copy),at+.035,{duration:.24,spread:.06,y:10});
     });
   },
   prebiotic(timeline){
     headline(timeline,'#prebiotic-title',.16,{duration:.78,spread:.15});
     support(timeline,'.prebiotic-product-copy > .eyebrow',.1,{duration:.55,y:9});
     support(timeline,'.soda-details > p,.soda-facts > div',2.46,{duration:.62,spread:.15,y:12});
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
     const enhanced=$('#moments').classList.contains('moments-enhanced');
     $$('.moment-chapter').forEach((el,i)=>{
       if(!enhanced||i===0)flow($('h3',el),$('.moment-chapter-description',el),{duration:.76,spread:.12});
     });
     flow('#activities-title','.activity-title-row > div:last-child > p',{duration:.76,spread:.17,x:12});
     flow('#goods-title','.goods-edit-heading > p',{duration:.75,spread:.18,x:15});
     flow('#find-title','.find-heading > p',{duration:.65,spread:.12,y:75});
     flow('#questions-title',null,{duration:.65,spread:.12,y:80});
   },

 };
 prepare();
 // No new scroll owner, splitter dependency, global hiding class or permanent compositor hints.
})();
