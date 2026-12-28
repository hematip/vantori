(() => {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let manual = new URLSearchParams(location.search).get('motion') === 'reduce';
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  let context;
  const scrollSmoothing = .25;
  function curlLabel(story, pattern, direction, animate = true) {
    const arch = story.previousElementSibling;
    const bands = [...arch.querySelectorAll('.arch-band')];
    const turn = document.createElementNS(pattern.namespaceURI, 'svg');
    turn.setAttribute('aria-hidden', 'true');
    turn.setAttribute('class', 'label-turn');
    pattern.before(turn);
    const paths = bands.map(band => {
      const path = document.createElementNS(pattern.namespaceURI, 'path');
      path.setAttribute('stroke', band.getAttribute('fill'));
      path.setAttribute('pathLength','1');
      turn.append(path);
      return path;
    });

    // Join the divider to the exposed arc of each label ring in CSS pixels.
    function measure() {
      const a = arch.getBoundingClientRect();
      const ring = pattern.getBoundingClientRect();
      const unit = ring.width / 120;
      const cy = ring.top + ring.height / 2 - a.top;
      const stripe = a.height * 18 / 174;
      turn.style.top = (a.top - story.getBoundingClientRect().top) + 'px';
      turn.style.height = cy + 'px';
      turn.style.width = ring.width + 'px';
      paths.forEach((path,i) => {
        const radius = [171,148,125][i];
        const end = cy - Math.sqrt(radius ** 2 - 64 ** 2) * unit;
        const start = a.height * (129 + 18*i) / 174;
        const bend = Math.min((end-start)*.56, ring.width*.38);
        const x = stripe * (.65 + i*1.19);
        path.setAttribute('stroke-width', stripe * 1.06);
        path.setAttribute('d', 'M-2 '+start+' C'+x+' '+(start+bend*.42)+' '+x+' '+(end-bend*.6)+' -2 '+end);
      });
    }
    measure();
    if (!animate) {
      const resize = new ResizeObserver(measure);
      resize.observe(arch);
      resize.observe(pattern);
      resize.observe(story);
      return () => {
        resize.disconnect();
        turn.remove();
      };
    }

    const draw = gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
      trigger:arch, start:'top 91%', end:'top 16%', scrub:scrollSmoothing, onRefresh:measure
    }});
    const hidden = direction === 1 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    draw.fromTo(bands, {clipPath:hidden},
      {clipPath:'inset(0 0% 0 0%)', duration:.38, stagger:.017}, 0)
      .fromTo(paths, {opacity:0}, {opacity:1,duration:.016,stagger:.017}, .38)
      .fromTo(paths, {strokeDashoffset:1}, {strokeDashoffset:0,duration:.14,stagger:.017}, .38)
      .fromTo(pattern, {'--sweep':'0deg'}, {'--sweep':'163deg',duration:.46}, .48);
    return () => turn.remove();
  }

  function build() {
    context?.revert();
    const reduced = media.matches || manual;
    document.documentElement.classList.toggle('motion-reduced',reduced);
    context = gsap.context(() => {
      const cleanups = [];
      if (reduced) {
        document.querySelectorAll('.story .drink-pattern').forEach(pattern => {
          cleanups.push(curlLabel(pattern.closest('.story'), pattern, 1, false));
        });
        return () => cleanups.forEach(remove => remove());
      }
      const hero = gsap.timeline({scrollTrigger:{
        trigger:'#families',start:'top top',end:'bottom top',scrub:scrollSmoothing
      },defaults:{ease:'none'}});
      hero.to('.splash',{scale:1.16},0)
          .to('#drinks-title',{yPercent:-60},0)
          .to('.bottle',{rotation:24,yPercent:35,xPercent:24},0)
          .to('.shot-link',{rotation:-18,yPercent:-50,xPercent:40},0)
          .to('.duet span,.scroll-hint',{opacity:0,duration:.14},0);

      document.querySelectorAll('.story').forEach((story,i) => {
        const direction = i%2 ? -1 : 1;
        const pattern = story.querySelector('.drink-pattern');
        if (pattern) cleanups.push(curlLabel(story, pattern, direction));
        // Shots replay their own bottle and bubble entrance in discovery.js.
        if (story.classList.contains('shot-view')) return;
        const motion = gsap.timeline({scrollTrigger:{
          trigger:story,start:'top bottom',end:'bottom top',scrub:scrollSmoothing
        }});
        motion.fromTo(story.querySelector('.packshot'),
          {rotation:direction*-33,yPercent:24,scale:.82},
          {rotation:direction*12,yPercent:-13,scale:1.04,duration:1,ease:'power1.out'},0)
          .from(story.querySelector('.scribble'),{rotation:12,scale:.6,opacity:0,duration:.15},.18)
          .from(story.querySelector('h2'),{yPercent:16,duration:.4},0);
        if (!pattern) {
          motion.from(story.querySelector('.aura'),{scale:.5,duration:.45},0);
        }
      });
      return () => cleanups.forEach(remove => remove());
    });
  }
  media.addEventListener('change',build);
  build();
  document.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
