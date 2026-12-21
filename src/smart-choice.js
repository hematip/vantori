(() => {
  const section = document.getElementById('smart');
  if (!section) return;
  const layout = section.querySelector('.smart-layout');
  const picker = section.querySelector('.smart-picker');
  const labels = [...picker.children];
  const panels = [...layout.querySelectorAll('.smart-page')];

  window.createSmartScene = () => {
    const wrap = section.querySelector('.smart-wrap');
    let active = -1;
    const show = index => {
      if (index === active) return;
      panels.forEach((panel, i) => {
        labels[i].classList.toggle('is-current', i === index);
        panel.inert = i !== index;
        panel.setAttribute('aria-hidden', String(i !== index));
      });
      active = index;
    };
    section.classList.add('smart-scroll');
    layout.classList.add('is-scrolling');
    picker.hidden = false;
    show(0);

    function reset() {
      section.classList.remove('smart-scroll');
      layout.classList.remove('is-scrolling');
      picker.hidden = true;
      panels.forEach(panel => {
        panel.inert = false;
        panel.removeAttribute('aria-hidden');
      });
    }

    // Let short landscape screens scroll naturally through the full articles.
    const nav = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'));
    if (wrap.offsetHeight > innerHeight - nav() + 2) {
      reset();
      return;
    }
    // Keep one backdrop and carry the actual magnesium bottle out of the lineup.
    const [first, second, last] = panels;
    const fizz = first.querySelector('.smart-fizz');
    const bottles = [...first.querySelector('.smart-packs').children];
    const mineral = bottles[2];
    const can = last.querySelector('.smart-packs');
    const seal = first.querySelector('.smart-seal');
    const detail = first.querySelector('.smart-detail');
    const stage = first.querySelector('.smart-packs');
    gsap.set([second.querySelector('.smart-packs'), ...panels.slice(1).map(p=>p.querySelector('.smart-fizz'))], {visibility:'hidden'});
    gsap.set(can, {autoAlpha:0});

    const intro = gsap.timeline({
      defaults:{ease:'power2.out'},
      scrollTrigger:{trigger:section, start:'top 84%', end:()=>'top '+nav(), scrub:.22}
    });
    intro.from('.smart-motto', {opacity:0,y:18,duration:.42},0)
      .from('#smart-title', {opacity:0,y:32,duration:.55},.09)
      .from(fizz, {opacity:0,scale:.8,duration:.68},.08)
      .from(stage, {opacity:0,yPercent:12,scale:.92,duration:.62},.18)
      .from(picker, {opacity:0,y:16,duration:.48},.29)
      .from([detail,seal], {y:20,duration:.44},.40);

    const travel = gsap.timeline({
      defaults:{ease:'power2.inOut'},
      scrollTrigger:{
        id:'smart-ingredients',trigger:section,
        start:()=>'top '+nav(),
        end:()=>'+='+(section.offsetHeight-wrap.offsetHeight),
        scrub:.25,invalidateOnRefresh:true
      },
      onUpdate() {
        show(this.time() < 1 ? 0 : this.time() < 2 ? 1 : 2);
      }
    });
    // Each change straddles a one-second mark. Keep the copy readable on either side.
    for (let i=1; i<panels.length; i++) {
      travel.to(fizz, {'--spot':getComputedStyle(panels[i]).getPropertyValue('--spot').trim(),duration:.6}, i-.3);
    }
    travel.to(bottles.filter(b=>b!==mineral), {
        opacity:0,translate:'0 -12%',duration:.37,stagger:.035
      },.65)
      .to(mineral, {
        x:()=>stage.clientWidth/2-mineral.offsetLeft-mineral.offsetWidth/2,
        y:0,rotation:11,scale:1.25,duration:.68
      },.68)
      .to(mineral, {x:()=>-stage.clientWidth*.54,rotation:-8,scale:.87,duration:.68},1.66)
      .to(mineral,{opacity:0,duration:.28},1.93)
      .fromTo(can, {xPercent:44,yPercent:16,rotation:10,scale:.8},
        {xPercent:0,yPercent:0,rotation:0,scale:1,duration:.68},1.66)
      .to(can,{autoAlpha:1,duration:.28},1.79)
      .to({}, {duration:.66},2.34);
    return reset;
  };
})();
