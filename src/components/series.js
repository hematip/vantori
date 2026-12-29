(() => {
  'use strict';
  const section = document.querySelector('.vantori-series');
  const media = new URL('../assets/series/', document.currentScript.src);
  const durations = ['2:00', '1:53', '2:22', '2:44'];
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>';
  section.insertAdjacentHTML('beforeend', `
    <div class="series-actions">
      <button type="button" aria-label="Previous episodes" disabled>${arrow}</button>
      <button type="button" aria-label="Next episodes">${arrow}</button>
    </div>
    <div class="series-track" role="group" aria-label="Episodes"></div>
    <dialog class="series-player" aria-labelledby="playing-title" data-lenis-prevent>
      <div class="series-screen">
        <video playsinline controls preload="none" controlslist="nofullscreen"></video>
        <div class="series-toolbar">
          <strong id="playing-title"></strong>
          <button type="button" aria-label="Full screen">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>
          </button>
          <button type="button" aria-label="Close player">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>
          </button>
        </div>
        <p role="alert" hidden>Unable to play this episode. Please try again.</p>
      </div>
    </dialog>
  `);
  const track = section.querySelector('.series-track');
  const [back, next] = section.querySelectorAll('.series-actions button');
  const player = section.querySelector('dialog');
  const screen = player.querySelector('.series-screen');
  const video = player.querySelector('video');
  const error = player.querySelector('[role="alert"]');
  const [expand, close] = player.querySelectorAll('button');

  durations.forEach((duration, index) => {
    const title = 'Episode ' + (index + 1);
    const source = media.href + 'episode-' + (index + 1);
    const assetVersion = index === 1 ? '?v=episode-2-final' : '';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'series-episode';
    card.setAttribute('aria-label', 'Play ' + title + ', ' + duration);
    card.innerHTML = `
      <img src="${source}.webp${assetVersion}" width="540" height="960" loading="lazy" alt="">
      <span class="series-play" aria-hidden="true"></span>
      <span class="series-caption"><strong>${title}</strong><span>${duration}</span></span>`;
    card.addEventListener('click', () => {
      player.querySelector('strong').textContent = 'Vantori Series / ' + title;
      video.setAttribute('aria-label', title);
      error.hidden = true;
      video.poster = source + '.webp' + assetVersion;
      video.src = source + '.mp4' + assetVersion;
      player.showModal();
      close.focus({preventScroll: true});
      video.play().catch(() => { if (video.error) error.hidden = false; });
    });
    track.append(card);
  });

  function updateArrows() {
    back.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  function move(direction) {
    const [first, second] = track.children;
    track.scrollBy({left: direction * (second.offsetLeft - first.offsetLeft)});
  }
  back.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', updateArrows, {passive: true});
  new ResizeObserver(updateArrows).observe(track);
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const card = event.key === 'ArrowRight' ? event.target.nextElementSibling : event.target.previousElementSibling;
    if (card) {
      card.focus({preventScroll:true});
      card.scrollIntoView({block:'nearest', inline:'nearest'});
    }
  });

  function updateFullscreen() {
    const expanded = document.fullscreenElement === screen || player.classList.contains('expanded');
    expand.setAttribute('aria-label', expanded ? 'Exit full screen' : 'Full screen');
    expand.querySelector('path').setAttribute('d', expanded
      ? 'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3'
      : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
  }
  document.addEventListener('fullscreenchange', updateFullscreen);
  expand.addEventListener('click', async () => {
    if (player.classList.contains('expanded')) {
      player.classList.remove('expanded');
      updateFullscreen();
      return;
    }
    try {
      if (document.fullscreenElement === screen) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await screen.requestFullscreen({navigationUI:'hide'});
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else await video.requestFullscreen();
    } catch {
      player.classList.toggle('expanded', player.open && !document.fullscreenElement);
      updateFullscreen();
    }
  });
  video.addEventListener('error', () => { error.hidden = !video.hasAttribute('src'); });
  close.addEventListener('click', () => player.close());
  player.addEventListener('close', () => {
    player.classList.remove('expanded');
    updateFullscreen();
    if (document.fullscreenElement === screen) document.exitFullscreen().catch(() => {});
    video.pause();
    video.removeAttribute('src');
    video.load();
  });
  window.addEventListener('pagehide', () => player.close());
})();
