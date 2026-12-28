(() => {
  const aliases = {'#prebiotic':'#collag3n', '#coming-soon':'#collag3n', '#smart':'#drinks'};
  const target = aliases[location.hash];
  if (target && document.querySelector(target)) location.replace(target);

  if (!('IntersectionObserver' in window)) return;
  // Observe the stationary link so each row enters when it comes into view.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const bottles = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .28) continue;
        entry.target.classList.replace('waiting', 'entering');
        bottles.unobserve(entry.target);
      }
    }, {threshold: .28});
    const links = document.querySelectorAll('.vitamin-row .blend');
    links.forEach(link => link.classList.add('waiting'));
    const observe = () => links.forEach(link => bottles.observe(link));
    if (location.hash === '#drinks') {
      window.addEventListener('load', () => document.fonts.ready.then(() => setTimeout(observe, 350)), {once:true});
    } else observe();

  }

  // Start once the product stage is in view. Ignore quick passes through it.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const threshold = .65;
  const timers = new Map();
  const shots = new IntersectionObserver(entries => {
    for (const {target: stage, intersectionRatio} of entries) {
      clearTimeout(timers.get(stage));
      timers.delete(stage);
      if (intersectionRatio < threshold) continue;
      timers.set(stage, setTimeout(() => {
        stage.parentElement.classList.replace('shot-pending', 'arrived');
        shots.unobserve(stage);
        timers.delete(stage);
      }, 150));
    }
  }, {threshold});
  document.querySelectorAll('.takeover[data-reveal] > .shot-stage').forEach(stage => {
    stage.parentElement.classList.add('shot-pending');
    shots.observe(stage);
  });
})();
