(()=>{
 'use strict';
 if(!window.gsap||!window.ScrollTrigger)return;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
 const disabled=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('text-zoom');
 const roots=()=>$$('#hero-title,.hero-photo-caption,#intro-title,#drinks-title,.product-copy h3,#prebiotic-title,#ranges-title,.range-information h3,#smart-title,.smart-page h3,#moments-title,.moment-chapter h3,#life-title,#activities-title,#goods-title,#find-title,#questions-title');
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
 const swaps=new WeakMap();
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
       const at=i?i-.12:.02;
       headline(timeline,$('h3',copy),at,{duration:.36,spread:.08});
       support(timeline,$$('.product-small,.product-description,.product-benefit',copy),at+.07,{duration:.35,spread:.09,y:10});
     });
   },
   prebiotic(timeline){
     headline(timeline,'#prebiotic-title',.16,{duration:.78,spread:.15});
     support(timeline,'.prebiotic-product-copy > .eyebrow',.1,{duration:.55,y:9});
     support(timeline,'.soda-details > p,.soda-facts > div',2.46,{duration:.62,spread:.15,y:12});
   },
   smart(timeline,slides){
     // The persistent message is already readable as the pin enters; emphasis resolves on scroll.
     headline(timeline,'#smart-title',0,{duration:.30,spread:.09,y:0,opacity:.72});
     support(timeline,'.smart-intro > p',.025,{duration:.28,spread:.05,y:10});
     slides.forEach((slide,i)=>{
       const at=i?.85+(i-1)*1.7+.18:0;
       headline(timeline,$('h3',slide),at,{duration:i?.60:.30,spread:.1,y:i?112:0,opacity:i?.22:.72});
       support(timeline,$('.smart-page-copy > p',slide),at+.07,{duration:i?.48:.23,y:12});
     });
   },
   moments(timeline,chapters){
     chapters.slice(1).forEach((chapter,i)=>{
       headline(timeline,$('h3',chapter),i+.28,{duration:.5,spread:.1});
       support(timeline,$('.moment-chapter-description',chapter),i+.4,{duration:.43,y:14});
     });
   },
   editorial(timeline,kind){
     if(kind==='life'){
       headline(timeline,'#life-title',.04,{duration:.79,spread:.18});
       support(timeline,'.journal-cover-copy > p',.15,{duration:.65,spread:.08});
     }
   },
   flowing(){
     if(disabled())return;
     flow('#intro-title','.story-bottom > p',{duration:.78,spread:.20});
     flow('#drinks-title',null,{duration:.68,spread:.12,x:12});
     flow('#ranges-title','.visual-heading > p',{duration:.72,spread:.17});
     $$('.range-information').forEach(el=>flow($('h3',el),$('p',el),{duration:.62,spread:.12,y:80}));
     if(!$('#smart').classList.contains('smart-is-pinned'))flow('#smart-title','.smart-intro > p',{duration:.78,spread:.16});
     flow('#moments-title','.moments-introduction > p',{duration:.72,spread:.18});
     const enhanced=$('#moments').classList.contains('moments-enhanced');
     $$('.moment-chapter').forEach((el,i)=>{
       if(!enhanced||i===0)flow($('h3',el),$('.moment-chapter-description',el),{duration:.76,spread:.12});
     });
     // Stacked mobile copy appears before its artwork and therefore owns its entrance.
     if(innerWidth<=700){
       flow('#life-title','.journal-cover-copy > p',{duration:.78,spread:.18});
     }
     flow('#activities-title','.activity-title-row > div:last-child > p',{duration:.76,spread:.17,x:12});
     flow('#goods-title','.goods-edit-heading > p',{duration:.75,spread:.18,x:15});
     flow('#find-title','.find-heading > p',{duration:.65,spread:.12,y:75});
     flow('#questions-title',null,{duration:.65,spread:.12,y:80});
   },
   swap(slide){
     if(disabled())return;
     swaps.get(slide)?.revert();
     const tl=gsap.timeline();headline(tl,$('h3',slide),0,{duration:.48,spread:.08,y:65});
     support(tl,$('.smart-page-copy > p',slide),.08,{duration:.36,y:8});swaps.set(slide,tl);
   }
 };
 prepare();
 // No new scroll owner, splitter dependency, global hiding class or permanent compositor hints.
})();
