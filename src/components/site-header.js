(() => {
  'use strict';
  const header = document.querySelector('[data-site-header]');
  if (!header) return;
  const toggle = header.querySelector('.menu-toggle');
  const nav = header.querySelector('#compact-nav');
  const setOpen = (open, returnFocus = false) => {
    nav.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('span').textContent = open ? '−' : '+';
    if (returnFocus) toggle.focus();
  };
  setOpen(false);
  document.documentElement.classList.add('header-ready');
  toggle.addEventListener('click', () => setOpen(nav.hidden));
  nav.addEventListener('click', event => {if (event.target.closest('a[href]')) setOpen(false);});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !nav.hidden) {event.preventDefault(); setOpen(false, true);}
  });
  document.addEventListener('click', event => {if (!header.contains(event.target) && !nav.hidden) setOpen(false);});
  matchMedia('(min-width:768px)').addEventListener('change', event => {if (event.matches) setOpen(false);});
  window.VantoriHeader = {close: returnFocus => setOpen(false, returnFocus)};

  // One yellow line connects the current page, pointer and keyboard states.
  const main = header.querySelector('.main-nav');
  const links = [...main.querySelectorAll('a')];
  const current = main.querySelector('[aria-current="page"]');
  const indicator = document.createElement('span');
  indicator.className = 'nav-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  main.append(indicator);
  let hovered = null;
  let focused = null;
  let frame = 0;
  const place = () => {
    const target = hovered || focused || current;
    if (!target || !main.getClientRects().length) return;
    const navBounds = main.getBoundingClientRect();
    const bounds = target.getBoundingClientRect();
    indicator.style.setProperty('--indicator-x', `${bounds.left - navBounds.left}px`);
    indicator.style.setProperty('--indicator-width', `${bounds.width}px`);
    // Initial placement is immediate; subsequent input retargets the same line.
    if (!main.classList.contains('nav-tracking')) {
      indicator.getBoundingClientRect();
      main.classList.add('nav-tracking');
    }
  };
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };
  links.forEach(link => link.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovered = link;
    schedule();
  }));
  main.addEventListener('pointerleave', () => {hovered = null; schedule();});
  main.addEventListener('focusin', event => {
    const link = event.target.closest('a');
    focused = link?.matches(':focus-visible') ? link : null;
    if (focused) hovered = null;
    schedule();
  });
  main.addEventListener('focusout', () => {
    focused = links.includes(document.activeElement) && document.activeElement.matches(':focus-visible') ? document.activeElement : null;
    schedule();
  });
  new ResizeObserver(schedule).observe(main);
  document.fonts.ready.then(schedule);
  schedule();
})();
