(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('has-js');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let userReduced = new URLSearchParams(location.search).get('motion') === 'reduce';
  const reduceMotion = () => reduced.matches || userReduced;
  const controller = new AbortController();
  const listen = (target, event, handler) => target.addEventListener(event, handler, {signal: controller.signal});
  let lenis = null;
  let motion = null;
  let cinemaTimeline = null;
  let scrollTicker = null;
  let activeTrigger = null;
  let sceneCheckpoint = null;
  let restoring = false;
  let fragmentFrame = null;
  const headerOffset = () => document.querySelector('.site-header').offsetHeight + 24;

  // CSS owns the image transform; pointer input supplies only a small pan offset.
  const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
  const activityMedia = [...document.querySelectorAll('.activity-media,.goods-image')];
  let activityHoverFrame = null;
  let activityHoverPoint = null;
  const resetActivityHover = () => {
    if (activityHoverFrame !== null) cancelAnimationFrame(activityHoverFrame);
    activityHoverFrame = null;
    activityHoverPoint = null;
    activityMedia.forEach(media => {
      media.style.removeProperty('--image-pan-x');
      media.style.removeProperty('--image-pan-y');
    });
  };
  activityMedia.forEach(media => {
    listen(media, 'pointermove', event => {
      if (event.pointerType !== 'mouse' || !hoverPointer.matches || reduceMotion()) return;
      activityHoverPoint = {media, x:event.clientX, y:event.clientY};
      if (activityHoverFrame !== null) return;
      activityHoverFrame = requestAnimationFrame(() => {
        activityHoverFrame = null;
        if (!activityHoverPoint || !hoverPointer.matches || reduceMotion()) return;
        const {media:target, x, y} = activityHoverPoint;
        const bounds = target.getBoundingClientRect();
        const pan = (point, start, size) => Math.max(-1,Math.min(1,(point-start)/size*2-1))*4;
        target.style.setProperty('--image-pan-x', `${pan(x,bounds.left,bounds.width).toFixed(2)}px`);
        target.style.setProperty('--image-pan-y', `${pan(y,bounds.top,bounds.height).toFixed(2)}px`);
      });
    });
    listen(media, 'pointerleave', resetActivityHover);
  });
  listen(hoverPointer, 'change', resetActivityHover);
  listen(reduced, 'change', resetActivityHover);
  listen(window, 'blur', resetActivityHover);

  // Navigation is always real links. Smooth scroll is a progressive enhancement.
  const closeMenu = (returnFocus = false) => window.VantoriHeader?.close(returnFocus);
  listen(document, 'click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = document.getElementById(link.hash.slice(1));
    if (!destination) return;
    event.preventDefault();
    closeMenu();
    history.pushState(null, '', link.hash);
    focusDestination(destination);
    scrollToDestination(destination, !reduceMotion());
  });
  function focusDestination(destination) {
    if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
    destination.focus({preventScroll:true});
  }
  function scrollToDestination(destination, animate = false) {
    window.ScrollTrigger?.refresh();
    lenis?.resize();
    if (lenis) {
      // Native fragment/restoration can move the document before the first ticker.
      lenis.scrollTo(window.scrollY, {immediate:true});
      lenis.scrollTo(destination.id === 'top' ? 0 : destination, {offset:0, immediate:!animate, duration:.8});
    }
    else window.scrollTo({top:destination.id === 'top' ? 0 : window.scrollY + destination.getBoundingClientRect().top - headerOffset(), behavior:'instant'});
  }
  function restoreFragment() {
    if (fragmentFrame !== null) cancelAnimationFrame(fragmentFrame);
    fragmentFrame = requestAnimationFrame(() => {
      fragmentFrame = null;
      const destination = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (destination) {focusDestination(destination); scrollToDestination(destination, false);}
    });
  }
  listen(window, 'popstate', restoreFragment);
  listen(window, 'hashchange', restoreFragment);
  listen(document, 'vantori:life-reader', event => {
    const destination = event.detail;
    const offset = -document.querySelector('.site-header').offsetHeight - 12;
    const position = window.scrollY + destination.getBoundingClientRect().top + offset;
    if (lenis) lenis.scrollTo(position, {duration:.6, immediate:reduceMotion()});
    else window.scrollTo({top:position, behavior:'instant'});
  });
  listen(document, 'vantori:life-seek', event => {
    if (lenis) lenis.scrollTo(event.detail, {duration:.7,immediate:reduceMotion()});
    else window.scrollTo({top:event.detail,behavior:'instant'});
  });

  // Native radios provide keyboard arrows, selected state and an immediate result.
  const radios = [...document.querySelectorAll('input[name="pace"]')];
  const panels = [...document.querySelectorAll('[data-pace]')];
  const updatePace = () => {
    const selected = radios.find(radio => radio.checked).value;
    panels.forEach(panel => {panel.hidden = panel.dataset.pace !== selected;});
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    lenis?.resize();
  };
  radios.forEach(radio => listen(radio, 'change', updatePace));
  updatePace();

  // Mail links prepare an honest, topic-specific draft; nothing is submitted here.
  const topic = document.querySelector('#join-topic');
  const composeLink = () => {
    const names = {community:'Community / meet-up',sport:'Court / sports gathering',culture:'Music / culture / creative project',goods:'Vantori Goods',other:'Another good idea'};
    const subject = `Vantori World — ${names[topic.value]}`;
    const body = topic.value === 'goods' ? 'Hello Vantori,\n\nI would like to ask about:\nPiece / category:\nPreferred colour:\nCity:\n\nPlease share current availability and ordering details.\n' : 'Hello Vantori,\n\nHere is my idea:\nCity:\nWho it is for:\nProposed timing:\nA little about the plan:\n\n';
    document.querySelector('#join-email').href = `mailto:info@vantori.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  listen(topic, 'change', composeLink);
  composeLink();

  function mountMotion() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    motion = gsap.matchMedia();
    motion.add({desktop:'(min-width: 768px) and (min-height: 600px)',mobile:'(max-width: 767px), (max-height: 599px)',reduce:'(prefers-reduced-motion: reduce)'}, context => {
      const {desktop} = context.conditions;
      const reduce = context.conditions.reduce || userReduced;
      let restoreScene = () => {};
      root.classList.toggle('motion-reduced', reduce);
      if (!reduce && window.Lenis) {
        lenis = new Lenis({autoRaf:false, syncTouch:false, respectReducedMotion:true, anchors:false});
        lenis.on('scroll', ScrollTrigger.update);
        scrollTicker = seconds => lenis?.raf(seconds * 1000);
        gsap.ticker.add(scrollTicker);
        gsap.ticker.lagSmoothing(0);
      }
      if (!reduce && innerHeight >= 600) {
        const stage = document.querySelector('.cinema-stage');
        const track = stage.querySelector('.cinema-track');
        const images = [...stage.querySelectorAll('.scene-image img')];
        const count = stage.querySelector('.cinema-count');
        const hasGoods = !!track.querySelector('.scene-goods');
        const initialCount = count.textContent;
        const progressRule = stage.querySelector('.cinema-progress span');
        root.classList.add('cinema-live');
        restoreScene = () => {root.classList.remove('cinema-live'); count.textContent=initialCount;};
        cinemaTimeline = gsap.timeline({onUpdate:function(){
          const p = this.progress();
          count.textContent = !hasGoods ? (p < .46 ? "01 — 02" : "02 — 02") : `${p < .34 ? '01' : p < .72 ? '02' : '03'} — 03`;
        },scrollTrigger:{id:'world-cinema',trigger:stage,start:()=>`top ${document.querySelector('.site-header').offsetHeight}`,end:()=>`+=${Math.round(innerHeight * (desktop ? 2.4 : 1.9) * (hasGoods ? 1 : .55))}`,pin:true,scrub:.45,invalidateOnRefresh:true,onUpdate:self=>{
          if (restoring) return;
          if (self.isActive) sceneCheckpoint={active:true,progress:self.progress};
          else if(window.scrollY < self.start-2 || window.scrollY > self.end+2) sceneCheckpoint=null;
        }}});
        cinemaTimeline.addLabel('life',0).to({}, {duration:.35})
          .to(track,{x:()=>-stage.clientWidth,duration:.85,ease:'none'})
          .addLabel('activities').to({}, {duration:.5});
        if (hasGoods) cinemaTimeline
          .to(track,{x:()=>-stage.clientWidth*2,duration:.85,ease:'none'})
          .addLabel('goods').to({}, {duration:.65});
        cinemaTimeline.addLabel('handoff');
        cinemaTimeline.fromTo(progressRule,{scaleX:0},{scaleX:1,duration:cinemaTimeline.duration(),ease:'none'},0);
        cinemaTimeline.fromTo(images[0],{xPercent:0},{xPercent:8,duration:1.2,ease:'none'},0);
        cinemaTimeline.fromTo(images[1],{xPercent:-6},{xPercent:6,duration:hasGoods ? 2.2 : 1.35,ease:'none'},.35);
        if (hasGoods) cinemaTimeline.fromTo(images[2],{xPercent:-8},{xPercent:0,duration:1.5,ease:'none'},1.7);
        activeTrigger = cinemaTimeline.scrollTrigger;
      }
      if (!reduce) {
        document.querySelectorAll('.section-heading h2, .pace-heading h2, .join-grid h2').forEach(heading => {
          gsap.fromTo(heading,{y:32},{y:0,duration:.8,ease:'power2.out',scrollTrigger:{trigger:heading,start:'top 90%',toggleActions:'play none none reverse'}});
        });
      }
      restoring = true;
      ScrollTrigger.refresh();
      lenis?.resize();
      if (sceneCheckpoint?.active) {
        const y = activeTrigger ? activeTrigger.start + (activeTrigger.end-activeTrigger.start)*sceneCheckpoint.progress : window.scrollY + document.querySelector('.cinema-stage').getBoundingClientRect().top - headerOffset();
        if (lenis) lenis.scrollTo(y,{immediate:true}); else window.scrollTo({top:y,behavior:'instant'});
      }
      sceneCheckpoint = activeTrigger?.isActive ? {active:true,progress:activeTrigger.progress} : null;
      restoring = false;
      return () => {
        restoring = true;
        restoreScene();
        if (scrollTicker) gsap.ticker.remove(scrollTicker);
        lenis?.off('scroll', ScrollTrigger.update);
        lenis?.destroy();
        lenis = null; scrollTicker = null; cinemaTimeline = null; activeTrigger = null;
      };
    });
  }
  const motionButton = document.querySelector('#motion-toggle');
  function syncMotionButton() {
    motionButton.setAttribute('aria-pressed', String(userReduced));
    motionButton.textContent = userReduced ? 'Restore page motion' : 'Reduce page motion';
  }
  syncMotionButton();
  listen(motionButton, 'click', () => {
    userReduced = !userReduced;
    resetActivityHover();
    const url = new URL(location.href);
    if(userReduced) url.searchParams.set('motion', 'reduce'); else url.searchParams.delete('motion');
    history.replaceState(null, '', url);
    syncMotionButton();
    motion?.revert();
    mountMotion();
  });
  mountMotion();
  const refresh = () => {window.ScrollTrigger?.refresh(); lenis?.resize();};
  document.fonts.ready.then(refresh);
  listen(window, 'load', () => {refresh(); restoreFragment();});
  if (document.readyState === 'complete') {refresh(); restoreFragment();}
  // BFCache restores a fresh lifecycle. A full navigation releases owned resources.
  listen(window, 'pagehide', () => {if(fragmentFrame !== null) cancelAnimationFrame(fragmentFrame); resetActivityHover(); motion?.revert(); controller.abort();});
  window.addEventListener('pageshow', event => {if(event.persisted) window.location.reload();});
})();
