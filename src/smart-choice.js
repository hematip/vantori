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
    const sync = ({progress}) => show(Math.min(panels.length - 1, Math.floor(progress * panels.length)));
    ScrollTrigger.create({
      id: 'smart-ingredients',
      trigger: section,
      start: () => 'top ' + nav(),
      end: () => '+=' + (section.offsetHeight - wrap.offsetHeight),
      onRefresh: sync,
      onUpdate: sync
    });

    return reset;
  };
})();
