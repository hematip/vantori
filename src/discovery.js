(() => {
  const aliases = {'#prebiotic':'#collag3n', '#coming-soon':'#collag3n', '#smart':'#drinks'};
  const target = aliases[location.hash];
  if (target && document.querySelector(target)) location.replace(target);

  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  }, {threshold: .16});
  document.querySelectorAll('[data-reveal]').forEach(view => observer.observe(view));
})();
