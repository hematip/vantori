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
    if (journal.jump(destination)) return;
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

  const journal = setupJournal(listen, reduceMotion, (position, immediate) => {
    if (lenis) lenis.scrollTo(position,{duration:.65,immediate});
    else window.scrollTo({top:position,behavior:'instant'});
  });

  // Supply each approved short film here. Empty slots keep the original still with no play button.
  const films = {play:'', music:'', together:''};
  const clips = [];
  document.querySelectorAll('[data-film]').forEach(frame => {
    const src = films[frame.dataset.film];
    if (!src) return;
    const video = document.createElement('video');
    const poster = frame.querySelector('img');
    const button = document.createElement('button');
    button.type = 'button';
    button.hidden = true;
    video.poster = poster.src;
    video.loop = video.muted = video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-hidden','true');
    frame.append(video,button);
    let inView = false, paused = false, manual = false;
    const label = () => {
      button.classList.toggle('playing',!video.paused);
      button.setAttribute('aria-label',(video.paused ? 'Play ' : 'Pause ') + frame.dataset.film + ' video');
    };
    const sync = () => {
      if (inView && !document.hidden && !paused && (manual || !reduceMotion())) video.play().catch(label);
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .4;
      if (!inView) manual = false;
      sync();
    },{threshold:[0,.4]});
    listen(video,'loadedmetadata',()=>{button.hidden=false;label()});
    listen(video,'play',label);
    listen(video,'pause',label);
    listen(video,'error',()=>{observer.disconnect();video.remove();button.remove()});
    listen(button,'click',()=>{paused=!video.paused;manual=!paused;sync()});
    listen(document,'visibilitychange',sync);
    listen(window,'pagehide',()=>{observer.disconnect();video.pause()});
    clips.push(()=>{manual=false;sync()});
    video.src = src;
    observer.observe(frame);
  });
  const refreshLayout = () => {window.ScrollTrigger?.refresh();lenis?.resize();};
  document.querySelectorAll('.faq-list details').forEach(item=>listen(item,'toggle',refreshLayout));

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
    motion.add({desktop:'(min-width: 768px) and (min-height: 600px)',mobile:'(max-width: 767px), (max-height: 599px)',spread:'(min-width: 900px) and (min-height: 720px)',reduce:'(prefers-reduced-motion: reduce)'}, context => {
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
        const hasGoods = !!track.querySelector('.scene-goods');
        const progressRule = stage.querySelector('.cinema-progress span');
        root.classList.add('cinema-live');
        restoreScene = () => {root.classList.remove('cinema-live');};
        cinemaTimeline = gsap.timeline({scrollTrigger:{id:'world-cinema',trigger:stage,start:()=>`top ${document.querySelector('.site-header').offsetHeight}`,end:()=>`+=${Math.round(innerHeight * (desktop ? 2.4 : 1.9) * (hasGoods ? 1 : .55))}`,pin:true,scrub:.45,invalidateOnRefresh:true,onUpdate:self=>{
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

      let resetJournal;
      clips.forEach(sync=>sync());
      if (!reduce) {
        if (context.conditions.spread) resetJournal = journal.mount();
        const entrance = (trigger, end = 'center 62%') => ({
          trigger, start:'top 98%', end, scrub:.55, invalidateOnRefresh:true
        });
        const prints = gsap.timeline({scrollTrigger:entrance('.prints')});
        prints.from('.lift',{xPercent:33,yPercent:13,rotation:11,ease:'power2.out'},0)
          .from('.pause',{xPercent:-36,yPercent:18,rotation:-14,ease:'power2.out'},0);
        const cards = gsap.utils.toArray('.activity-card');
        cards.forEach((card,i)=>{
          gsap.from(card,{
            xPercent:desktop ? (1-i)*78 : (i===1 ? 14 : -14),
            yPercent:desktop ? 12 : 5, rotation:(i-1)*-12,
            ease:'power2.out',scrollTrigger:entrance(desktop ? '.posters' : card, 'top 38%')
          });
        });
        gsap.from('.postcard',{rotation:-7,yPercent:16,scrollTrigger:entrance('.invitation')});
        const sip = gsap.timeline({
          scrollTrigger: entrance('.sip-art', 'center 65%'),
          defaults: { ease: 'power1.inOut', duration: 1 }
        });
        sip.from('.sip-swipe', { clipPath: 'inset(0 100% 0 0)', duration: .65 }, 0)
          .from('.sip-sun', { scale: .6 }, 0)
          .fromTo('.bottles',
            { '--spread': .18, yPercent: 8, scale: .8 },
            { '--spread': 1, yPercent: 0, scale: 1 }, 0)
          .from('.sip-fizz', { scale: .65, opacity: 0, duration: .55 }, .45);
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
        resetJournal?.();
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

  document.fonts.ready.then(refreshLayout);
  listen(window, 'load', () => {refreshLayout(); restoreFragment();});
  if (document.readyState === 'complete') {refreshLayout(); restoreFragment();}
  // BFCache restores a fresh lifecycle. A full navigation releases owned resources.
  listen(window, 'pagehide', () => {if(fragmentFrame !== null) cancelAnimationFrame(fragmentFrame); resetActivityHover(); motion?.revert(); controller.abort();});
  window.addEventListener('pageshow', event => {if(event.persisted) window.location.reload();});
})();
