(() => {
  'use strict';
  const explorer = document.querySelector('[data-life-explorer]');
  if (!explorer) return;
  const stage = explorer.querySelector('.life-gallery');
  const tabs = [...explorer.querySelectorAll('[role="tab"]')];
  const scenes = [...stage.querySelectorAll('.life-scene')];
  const count = explorer.querySelector('[data-life-count]');
  const status = explorer.querySelector('.life-status');
  const controller = new AbortController();
  const on = (node, name, handler) => node.addEventListener(name, handler, {signal:controller.signal});
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('motion-reduced') || new URLSearchParams(location.search).get('motion') === 'reduce';
  let active = 0;
  let transition = null;
  let pointer = null;
  let scrollMotion = null;
  let scrollTimeline = null;
  let lifeTrigger = null;
  const landings = [.09,.49,.91];
  const pin = document.createElement('div');
  pin.className = 'life-pin';
  stage.before(pin);
  [stage, explorer.querySelector('.life-tabs'), explorer.querySelector('.life-hint')].forEach(node => pin.append(node));
  function updateState(index) {
    if (index !== active) scenes[active].querySelector('details').open = false;
    active = index;
    tabs.forEach((tab, i) => {tab.setAttribute('aria-selected', String(i === active)); tab.tabIndex = i === active ? 0 : -1;});
    scenes.forEach((scene, i) => {scene.inert = i !== active; scene.setAttribute('aria-hidden', String(i !== active));});
    count.textContent = `${String(active + 1).padStart(2,'0')} / 03`;
    status.textContent = `Moment ${active + 1} of 3: ${tabs[active].querySelector('[data-moment-label]').textContent}.`;
  }
  function settle() {
    transition?.kill();
    transition = null;
    scenes.forEach((scene, index) => {
      scene.hidden = index !== active;
      scene.inert = index !== active;
      scene.style.zIndex = '';
      if (window.gsap) gsap.set([scene, scene.querySelector('img'), scene.querySelector('.life-scene-copy')], {clearProps:'clipPath,transform,opacity'});
    });
  }
  function select(index, {focus = false, animate = true, align = false} = {}) {
    index = (index + scenes.length) % scenes.length;
    if (lifeTrigger) {
      scenes[active].querySelector('details').open = false;
      if (focus) tabs[index].focus({preventScroll:true});
      const position = lifeTrigger.start + (lifeTrigger.end - lifeTrigger.start) * landings[index];
      document.dispatchEvent(new CustomEvent('vantori:life-seek', {detail:position}));
      return;
    }
    if (index === active) {if (focus) tabs[index].focus(); return;}
    settle();
    const previous = scenes[active];
    const direction = index > active ? 1 : -1;
    previous.querySelector('details').open = false;
    updateState(index);
    const next = scenes[active];
    next.hidden = false;
    if (focus) tabs[active].focus();
    if (align && stage.getBoundingClientRect().top < document.querySelector('.site-header').offsetHeight) {
      document.dispatchEvent(new CustomEvent('vantori:life-reader', {detail:stage}));
    }
    if (!animate || reduced() || !window.gsap) {settle(); return;}
    next.style.zIndex = '1';
    transition = gsap.timeline({onComplete:settle});
    transition.fromTo(next, {clipPath:direction > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'}, {clipPath:'inset(0 0 0 0)',duration:.65,ease:'power3.inOut'},0)
      .fromTo(next.querySelector('img'), {scale:1.06,xPercent:direction * 3}, {scale:1,xPercent:0,duration:.9,ease:'power3.out'},0)
      .fromTo(next.querySelector('.life-scene-copy'), {y:22,opacity:0}, {y:0,opacity:1,duration:.5,ease:'power2.out'},.23);
  }
  explorer.classList.add('life-ready');
  updateState(0);
  settle();
  tabs.forEach((tab, index) => {
    on(tab, 'click', () => select(index, {align:true}));
    on(tab, 'keydown', event => {
      const targets = {ArrowRight:active + 1,ArrowLeft:active - 1,Home:0,End:scenes.length - 1};
      if (!(event.key in targets)) return;
      event.preventDefault();
      select(targets[event.key], {focus:true,align:true});
    });
  });
  on(explorer.querySelector('[data-life-prev]'), 'click', () => select(active - 1));
  on(explorer.querySelector('[data-life-next]'), 'click', () => select(active + 1));
  on(stage, 'pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button,a,summary,.moment-prose') || scenes[active].querySelector('details').open) return;
    pointer = {id:event.pointerId,x:event.clientX,y:event.clientY};
    stage.classList.add('is-dragging');
    stage.setPointerCapture(event.pointerId);
  });
  const release = event => {
    stage.classList.remove('is-dragging');
    if (!pointer || event.pointerId !== pointer.id) return;
    const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
    pointer = null;
    if (event.type === 'pointerup' && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) select(active + (dx < 0 ? 1 : -1));
  };
  on(stage, 'pointerup', release);
  on(stage, 'pointercancel', release);
  on(stage, 'dragstart', event => event.preventDefault());
  on(stage, 'keydown', event => {
    const details = scenes[active].querySelector('details');
    if (event.key === 'Escape' && details.open) {
      event.preventDefault();
      details.open = false;
      details.querySelector('summary').focus({preventScroll:true});
    }
  });
  scenes.forEach(scene => on(scene.querySelector('details'), 'toggle', () => {
    if (scene.querySelector('details').open) {
      if (!lifeTrigger) settle();
      document.dispatchEvent(new CustomEvent('vantori:life-reader', {detail:stage}));
      const prose = scene.querySelector('.moment-prose');
      prose.tabIndex = -1;
      prose.focus({preventScroll:true});
    }
  }));
  function mountScroll() {
    scrollMotion?.revert();
    scrollMotion = null;
    settle();
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    scrollMotion = gsap.matchMedia();
    scrollMotion.add({desktop:'(min-width:768px) and (min-height:600px)',mobile:'(max-width:767px) and (min-height:780px)',reduce:'(prefers-reduced-motion:reduce)'}, context => {
      if (reduced() || !(context.conditions.desktop || context.conditions.mobile)) return;
      explorer.classList.add('life-scroll');
      explorer.querySelector('.life-hint span').textContent = 'Scroll to explore. Choose a moment to jump ahead.';
      scenes.forEach((scene, i) => {scene.hidden = false; scene.style.zIndex = String(i + 1);});
      const concealed = 'polygon(100% 0%,100% 0%,100% 100%,100% 100%)';
      const revealed = 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)';
      gsap.set(scenes.slice(1), {clipPath:concealed});
      const images = scenes.map(scene => scene.querySelector('.life-scene-media img'));
      const captions = scenes.map(scene => scene.querySelector('.life-scene-copy'));
      gsap.set(images.slice(1), {scale:1.06,xPercent:3});
      gsap.set(captions.slice(1), {opacity:0,y:22});
      scrollTimeline = gsap.timeline({onUpdate:() => {
        if (!scrollTimeline) return;
        const time = scrollTimeline.time();
        const index = time >= 3.6 ? 2 : time >= 1.5 ? 1 : 0;
        if (index !== active) updateState(index);
      },scrollTrigger:{id:'world-life',trigger:pin,start:()=>`top ${document.querySelector('.site-header').offsetHeight + 12}`,end:()=>`+=${Math.round(innerHeight * 2.6)}`,pin:true,scrub:.4,anticipatePin:1,invalidateOnRefresh:true}});
      scrollTimeline.to({}, {duration:1})
        .fromTo(scenes[1], {clipPath:concealed}, {clipPath:revealed,duration:1,ease:'none',immediateRender:false},1)
        .to(images[1], {scale:1,xPercent:0,duration:1,ease:'none'},1)
        .to(captions[1], {opacity:1,y:0,duration:.6,ease:'none'},1.25)
        .to({}, {duration:1.1})
        .fromTo(scenes[2], {clipPath:concealed}, {clipPath:revealed,duration:1,ease:'none',immediateRender:false},3.1)
        .to(images[2], {scale:1,xPercent:0,duration:1,ease:'none'},3.1)
        .to(captions[2], {opacity:1,y:0,duration:.6,ease:'none'},3.35)
        .to({}, {duration:1.1});
      lifeTrigger = scrollTimeline.scrollTrigger;
      updateState(0);
      ScrollTrigger.refresh();
      return () => {
        lifeTrigger = null;
        scrollTimeline = null;
        explorer.classList.remove('life-scroll');
        explorer.querySelector('.life-hint span').textContent = 'Drag, swipe or choose your moment.';
        settle();
      };
    });
  }
  const fromHash = () => {
    const index = scenes.findIndex(scene => `#${scene.id}` === location.hash);
    if (index !== -1) select(index, {animate:false});
  };
  fromHash();
  on(window, 'hashchange', fromHash);
  const motionControl = document.querySelector('#motion-toggle');
  if (motionControl) on(motionControl, 'click', () => requestAnimationFrame(mountScroll));
  on(window, 'load', mountScroll);
  if (document.readyState === 'complete') mountScroll();
  on(window, 'pagehide', () => {transition?.kill(); scrollMotion?.revert(); controller.abort();});
})();
