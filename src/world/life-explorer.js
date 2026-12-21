// World owns scrolling and teardown. The journal owns selection and the reading dialog.
function setupJournal(listen, reduced, seek) {
  const journal = document.querySelector('#life');
  const page = journal.querySelector('.journal-page');
  const gallery = journal.querySelector('.journal-images');
  const entries = [...journal.querySelectorAll('.entry')];
  const photos = [...gallery.querySelectorAll('figure')];
  const buttons = entries.map(entry => entry.querySelector('button'));
  const reader = document.createElement('dialog');
  reader.className = 'reader';
  reader.setAttribute('data-lenis-prevent', '');
  reader.innerHTML = '<button type="button" aria-label="Close story">×</button>';
  document.body.append(reader);
  journal.classList.add('journal-ready');
  let selected = 0, pin, reveal, swipe;
  function select(next, animate = true) {
    const previous = selected;
    selected = next;
    buttons.forEach((button,i) => {
      button.setAttribute('aria-pressed', String(i === next));
      photos[i].setAttribute('aria-hidden', String(i !== next));
      photos[i].classList.toggle('show', i === next);
    });
    if (previous === next) return;
    reveal?.kill();
    if (!window.gsap) return;
    gsap.set(photos, {clearProps:'clipPath,zIndex'});
    if (!animate || reduced()) return;
    // Keep the outgoing photo behind the new print until it has fully opened.
    gsap.set(photos[previous], {zIndex:1, clipPath:'inset(0% 0% 0% 0%)'});
    gsap.set(photos[next], {zIndex:2});
    reveal = gsap.fromTo(photos[next], {
      clipPath: next > previous ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)'
    }, {clipPath:'inset(0% 0% 0% 0%)', duration:.65, ease:'power3.inOut',
        onComplete:()=>gsap.set(photos,{clearProps:'clipPath,zIndex'})});
  }
  function choose(index, immediate = false) {
    if (pin) {
      const position = pin.start + (pin.end - pin.start) * (index + .5) / entries.length;
      seek(position, immediate);
    } else select(index, !immediate);
  }
  buttons.forEach((button, index) => {
    listen(button, 'click', () => choose(index));
    listen(button, 'keydown', event => {
      const delta = {ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = (index + delta + entries.length) % entries.length;
      buttons[next].focus({preventScroll:true});
      choose(next);
    });
    const details = entries[index].querySelector('details');
    const summary = details.querySelector('summary');
    const story = details.querySelector('article');
    summary.setAttribute('aria-haspopup','dialog');
    summary.setAttribute('aria-label','Read the story — ' + button.firstChild.textContent);
    listen(summary,'click',event => {
      event.preventDefault();
      reader.setAttribute('aria-label', button.firstChild.textContent);
      reader.append(story);
      reader.showModal();
      reader.scrollTop = 0;
      reader.onclose = () => details.append(story);
    });
  });
  listen(reader,'click',event => {
    if (event.target === reader || event.target.closest('button,a')) reader.close();
  });
  listen(gallery,'pointerdown',event => {
    swipe = {x:event.clientX,y:event.clientY};
    gallery.setPointerCapture(event.pointerId);
  });
  listen(gallery,'pointerup',event => {
    if (!swipe) return;
    const dx = event.clientX - swipe.x;
    if (Math.abs(dx) > Math.max(40, Math.abs(event.clientY-swipe.y))) {
      choose((selected + (dx < 0 ? 1 : -1) + entries.length) % entries.length);
    }
    swipe = null;
  });
  listen(gallery,'pointercancel',()=>{swipe=null});
  select(0,false);
  return {
    jump(destination) {
      const i = entries.indexOf(destination);
      if (i < 0) return false;
      choose(i, true);
      if (!pin) seek(scrollY + gallery.getBoundingClientRect().top - document.querySelector('.site-header').offsetHeight - 12, true);
      return true;
    },
    mount() {
      journal.classList.add('journal-pinned');
      pin = ScrollTrigger.create({
        id:'world-life', trigger:page, pin:true, start:()=> 'top ' + document.querySelector('.site-header').offsetHeight,
        end:()=>'+=' + Math.round(innerHeight * 1.85), invalidateOnRefresh:true,
        onUpdate:self=>{
          const index = Math.min(entries.length-1, Math.floor(self.progress * entries.length));
          if (index !== selected) select(index);
        }
      });
      return () => {
        pin = null;
        reveal?.kill();
        gsap.set(photos,{clearProps:'clipPath,zIndex'});
        journal.classList.remove('journal-pinned');
      };
    }
  };
}
