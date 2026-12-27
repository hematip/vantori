(() => {
  const line = document.querySelector('.vf-line');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('#motion-toggle, .motion-toggle');
  const quiet = () => reduced.matches || toggle?.getAttribute('aria-pressed') === 'true';
  if (!line || !window.IntersectionObserver || !line.animate || quiet()) return;

  const letters = [];
  for (const word of line.children) {
    word.setAttribute('aria-label', word.textContent);
    word.setAttribute('role', 'img');
    const chars = Array.from(word.textContent, char => {
      const glyph = document.createElement('span');
      glyph.className = 'vf-letter';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = char;
      letters.push(glyph);
      return glyph;
    });
    word.replaceChildren(...chars);
  }

  let running = [];
  function reset() {
    running.forEach(animation => animation.cancel());
    running = [];
  }
  function stop() {
    reset();
    observer.disconnect();
    settings.disconnect();
    reduced.removeEventListener('change', stop);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (quiet()) return stop();
    if (!entry.isIntersecting) return reset();
    if (running.length) return;
    running = letters.map((glyph, i) => {
      const crest = 22 + 6 * Math.sin(i * .85);
      return glyph.animate([
        {opacity:0, transform:'translateY(62%)', easing:'cubic-bezier(.3,0,.66,.68)'},
        {opacity:1, transform:'translateY(0)', offset:.24, easing:'cubic-bezier(.28,.7,.5,1)'},
        {transform:'translateY(-' + crest + '%)', offset:.5, easing:'cubic-bezier(.48,0,.86,.65)'},
        {transform:'scale(1.035,.93)', offset:.73, easing:'ease-out'},
        {transform:'translateY(-4%) scale(.99,1.02)', offset:.85, easing:'ease-in-out'},
        {transform:'none', opacity:1}
      ], {duration:940, delay:i * 33 + (i >= 5 ? 55 : 0) + (i >= 10 ? 80 : 0),
          fill:'backwards'});
    });
  });
  const settings = new MutationObserver(() => { if (quiet()) stop(); });
  if (toggle) settings.observe(toggle, {attributes:true, attributeFilter:['aria-pressed']});
  reduced.addEventListener('change', stop);
  observer.observe(line);
})();
