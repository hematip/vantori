(() => {
  const aliases = {'#prebiotic':'#collag3n', '#coming-soon':'#collag3n', '#smart':'#drinks'};
  const target = aliases[location.hash];
  if (target && document.querySelector(target)) location.replace(target);

  if (!('IntersectionObserver' in window)) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Reset only after the stage leaves the viewport. A small scroll reversal
  // inside the stage must not interrupt an entrance or hide the product.
  function watchEntrances(elements, {threshold, delay, pending, active, wrapper}) {
    const timers = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target;
        const stage = wrapper(element);
        if (!entry.isIntersecting) {
          stage.classList.remove(active);
          stage.classList.add(pending);
        }
        if (entry.intersectionRatio < threshold) {
          clearTimeout(timers.get(element));
          timers.delete(element);
          continue;
        }
        if (!stage.classList.contains(pending) || timers.has(element)) continue;

        const play = () => {
          timers.delete(element);
          stage.classList.replace(pending, active);
        };
        if (delay) timers.set(element, setTimeout(play, delay));
        else play();
      }
    }, {threshold: [0, threshold]});

    elements.forEach(element => {
      wrapper(element).classList.add(pending);
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      timers.forEach(timer => clearTimeout(timer));
      elements.forEach(element => wrapper(element).classList.remove(pending, active));
    };
  }

  const mobile = matchMedia('(max-width: 700px)');
  let cleanup = [];
  function updateMotion() {
    cleanup.forEach(stop => stop());
    cleanup = [];
    if (reducedMotion.matches || document.documentElement.classList.contains('motion-reduced')) return;
    // Watch the text itself so a tall product can enter from either direction.
    cleanup.push(watchEntrances(document.querySelectorAll('.smart-mark'), {
      threshold: .85, pending: 'mark-ready', active: 'mark-painted', wrapper: mark => mark
    }));
    cleanup.push(watchEntrances(document.querySelectorAll('.vitamin-row .blend'), {
      threshold: .28, pending: 'waiting', active: 'entering', wrapper: link => link
    }));
    cleanup.push(watchEntrances(document.querySelectorAll('.takeover[data-reveal] > .shot-stage'), {
      threshold: mobile.matches ? .32 : .65, delay: mobile.matches ? 80 : 150, pending: 'shot-pending', active: 'arrived',
      wrapper: stage => stage.parentElement
    }));
    cleanup.push(watchEntrances(document.querySelectorAll('.shot-view[data-reveal] > .shot-art'), {
      threshold: .55, delay: 120, pending: 'shot-preview-pending', active: 'arrived',
      wrapper: artwork => artwork.parentElement
    }));
  }

  // Let the Home hero finish measuring its pin before an initial deep link
  // positions the page. Ordinary scrolling can start observing immediately.
  if (document.querySelector('.hero') && location.hash && location.hash !== '#top' && document.readyState !== 'complete') {
    window.addEventListener('load', () => document.fonts.ready.then(() => setTimeout(updateMotion, 350)), {once: true});
  } else {
    updateMotion();
  }
  reducedMotion.addEventListener('change', updateMotion);
  if (document.querySelector('.takeover')) mobile.addEventListener('change', updateMotion);
})();
