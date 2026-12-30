/* Film section: Moments card hands off to the film window, lights down, window opens to 16:9, lights up into Vantori Life. */
(() => {
  'use strict';
  const sec = document.querySelector('.film-section');
  if (!sec) return;
  const $ = s => sec.querySelector(s);
  const frame = $('.fs-frame'), lift = $('.fs-lift'), pause = $('.fs-pause'), play = $('.fs-play'), cta = $('.fs-cta'),
        loop = $('.fs-loop'), loopBtn = $('.fs-loopbtn'), film = $('.fs-film'), sound = $('.fs-sound'), time = $('.fs-time'), rise = $('.fs-rise'), big = $('.fs-bigplay');
  const SRC = { m: 'assets/film/loop-720x900.mp4', s: 'assets/film/loop-720.mp4', l: 'assets/film/loop-1080.mp4', film: 'assets/film/film-1080.mp4',
    posterM: 'assets/film/loop-poster-720x900.webp', posterL: 'assets/film/loop-poster-1600.webp' };
  const C = { sage: [255, 255, 255], petrol: [0, 40, 91], cream: [255, 255, 255], yellow: [250, 193, 10], emSage: [0, 147, 215], emLife: [0, 147, 215] };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const norm = (v, a, b) => clamp((v - a) / (b - a), 0, 1);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  let M = {}, userPaused = false, offscreen = true, filmMode = false, userStarted = false;

  function navH() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 88; }
  function gutter(vw) { return vw <= 600 ? 22 : clamp(vw * .05, 24, 96); }

  function pickSource() {
    const want = M.mobile ? 'm' : (M.W * (devicePixelRatio || 1) > 1400 ? 'l' : 's');
    if (loop.dataset.v === want) return;
    loop.dataset.v = want;
    loop.poster = want === 'm' ? SRC.posterM : SRC.posterL;
    loop.src = SRC[want];
  }

  function autoplayAllowed() { return !(M.rm || saveData) || userStarted; }
  function syncLoop() {
    const paused = userPaused || !autoplayAllowed();
    sec.classList.toggle('is-paused', paused);
    loopBtn.setAttribute('aria-pressed', String(paused));
    loopBtn.setAttribute('aria-label', paused ? 'Play background video' : 'Pause background video');
    if (filmMode) { loop.pause(); return; }
    if (!paused && !offscreen) { loop.preload = 'auto'; const p = loop.play(); if (p && p.catch) p.catch(() => {}); }
    else loop.pause();
  }

  function measure() {
    const vw = document.documentElement.clientWidth, vh = innerHeight, nav = navH(), g = gutter(vw);
    const rm = mqRM.matches, enh = vw >= 851 && vh >= 650 && !rm, S = vh - nav, mobile = vw < 600;
    sec.classList.toggle('is-enh', enh); sec.classList.toggle('is-static', !enh);
    sec.classList.toggle('is-rm', rm); sec.classList.toggle('is-mobile', mobile);
    let W, H;
    if (!enh && mobile) { W = vw - 2 * g; H = W * 1.25; }
    else { W = Math.min(1200, vw - 2 * g, (S - 168) * 16 / 9); H = W * 9 / 16; }
    M = { vw, vh, nav, S, rm, enh, mobile, W, H };
    [lift, pause, frame, cta].forEach(el => { el.style.transform = ''; el.style.opacity = ''; el.style.visibility = ''; });
    frame.style.width = frame.style.height = ''; frame.style.clipPath = ''; big.style.opacity = ''; big.style.pointerEvents = '';
    if (enh) {
      const X = (vw - W) / 2, Y = (S - H) / 2;
      // start = the live Moments art card, so the film card lands exactly where that card stood
      const stack = document.querySelector('.moments-enhanced .moment-art-stack');
      const stickyFrame = stack && stack.closest('.moment-sticky-frame');
      let start;
      if (stack && stickyFrame) {
        const r = stack.getBoundingClientRect(), fr = stickyFrame.getBoundingClientRect();
        start = { x: r.left, y: r.top - fr.top + parseFloat(getComputedStyle(stickyFrame).paddingTop || 0) * 0, w: r.width, h: r.height };
        // r.top - fr.top is the card's offset inside a frame that sticks at `nav`, the same top as this stage
      } else {
        const wrapW = Math.min(1300, vw - 2 * g), colW = (wrapW - 64) / 2, cardH = Math.min(610, S - 120);
        start = { x: (vw - wrapW) / 2 + colW + 64, y: (S - cardH - 30) / 2, w: colW, h: cardH };
      }
      const copy = document.querySelector('.moments-enhanced .moment-chapter-copy');
      const leftX = copy ? copy.getBoundingClientRect().left : (vw - Math.min(1300, vw - 2 * g)) / 2;
      const h3 = document.querySelector('.moment-story .moment-chapter h3');
      const ws0 = h3 ? parseFloat(getComputedStyle(h3).fontSize) : clamp(vw * .057, 57.6, 97.6), ws1 = 56;
      lift.style.fontSize = pause.style.fontSize = ws0 + 'px';
      const pw = pause.offsetWidth, lh = ws0 * .9, s = ws1 / ws0;
      M.start = start; M.end = { x: X, y: Y, w: W, h: H };
      M.L0 = { x: leftX, y: S / 2 - lh }; M.P0 = { x: leftX, y: S / 2 };
      M.L1 = { x: X, y: Y - 12 - lh * s }; M.P1 = { x: X + W - pw * s, y: Y + H + 12 };
      M.s = s; M.pin = 2 * vh; M.playPos = { x: X, y: Y + H + 14 };
      sec.style.height = (S + M.pin) + 'px';
      sec.style.removeProperty('--fw'); sec.style.removeProperty('--fh');
    } else {
      sec.style.height = '';
      lift.style.fontSize = pause.style.fontSize = '';
      sec.style.setProperty('--fw', W + 'px'); sec.style.setProperty('--fh', H + 'px');
    }
    pickSource(); syncLoop(); update();
    if (window.ScrollTrigger && ScrollTrigger.refresh) requestAnimationFrame(() => ScrollTrigger.refresh());
  }

  function update() {
    const r = sec.getBoundingClientRect(), vh = M.vh;
    let bg, wc, ec;
    if (M.enh) {
      const p = clamp((M.nav - r.top) / M.pin, 0, 1);
      const e1 = ease(norm(p, 0, .22)), raw = norm(p, .22, .62), e2 = ease(raw), e3 = ease(norm(p, .84, 1)), c = norm(p, .58, .66);
      bg = mix(mix(C.sage, C.petrol, e1), C.cream, e3);
      wc = mix(mix(C.petrol, C.cream, e1), C.petrol, e3);
      ec = mix(mix(C.emSage, C.yellow, e1), C.emLife, e3);
      const R = { x: lerp(M.start.x, M.end.x, e2), y: lerp(M.start.y, M.end.y, e2), w: lerp(M.start.w, M.end.w, e2), h: lerp(M.start.h, M.end.h, e2) };
      frame.style.transform = `translate(${R.x}px,${R.y}px)`; frame.style.width = R.w + 'px'; frame.style.height = R.h + 'px';
      // words step out of the window's way first (y), then slide to the corners (x): they never cross the picture
      const eY = ease(norm(raw, 0, .5)), eX = ease(norm(raw, .3, 1)), sc = lerp(1, M.s, e2);
      lift.style.transform = `translate(${lerp(M.L0.x, M.L1.x, eX)}px,${lerp(M.L0.y, M.L1.y, eY)}px) scale(${sc})`;
      pause.style.transform = `translate(${lerp(M.P0.x, M.P1.x, eX)}px,${lerp(M.P0.y, M.P1.y, eY)}px) scale(${sc})`;
      cta.style.transform = `translate(${M.playPos.x}px,${M.playPos.y + (1 - c) * 10}px)`;
      cta.style.opacity = c; cta.style.visibility = c > .02 ? 'visible' : 'hidden';
      if (!filmMode) { big.style.opacity = c; big.style.pointerEvents = c > .5 ? 'auto' : 'none'; }
      if (c < .02 && filmMode && !film.paused) film.pause();
    } else {
      const e1 = M.rm ? 1 : ease(norm(vh * .85 - r.top, 0, vh * .5));
      const e3 = M.rm ? 0 : ease(norm(vh * .75 - r.bottom, 0, vh * .5));
      bg = mix(mix(C.sage, C.petrol, e1), C.cream, e3);
      wc = mix(mix(C.petrol, C.cream, e1), C.petrol, e3);
      ec = mix(mix(C.emSage, C.yellow, e1), C.emLife, e3);
      if (!M.rm) {
        const k = ease(norm(vh * .9 - frame.getBoundingClientRect().top, 0, vh * .45)), ins = (1 - k) * 22;
        frame.style.clipPath = ins > .05 ? `inset(0 ${ins.toFixed(2)}% round 16px)` : '';
      }
    }
    sec.style.setProperty('--fs-bg', rgb(bg)); sec.style.setProperty('--fs-wc', rgb(wc)); sec.style.setProperty('--fs-ec', rgb(ec));
  }

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
  let rt; addEventListener('resize', () => { if (M && M.vw === document.documentElement.clientWidth && M.vw < 600) return; clearTimeout(rt); rt = setTimeout(measure, 120); });
  if (mqRM.addEventListener) mqRM.addEventListener('change', measure);

  loopBtn.addEventListener('click', () => {
    if (!autoplayAllowed()) { userStarted = true; userPaused = false; } else userPaused = !userPaused;
    syncLoop();
  });
  new IntersectionObserver(en => { offscreen = en[0].intersectionRatio < .25; if (offscreen && filmMode) { film.pause(); if (sec.classList.contains('is-end')) endFilm(); } syncLoop(); }, { threshold: [0, .25, .5] }).observe(frame);

  // the 15 s film plays inside the same frame, with sound, only after a click
  const fmt = t => '0:' + String(Math.max(0, Math.ceil(t))).padStart(2, '0');
  const TURN = 7.6; // the knock of the glass: the film moves from pause to lift
  function mark(which) { pause.classList.toggle('is-on', which === 'pause'); lift.classList.toggle('is-on', which === 'lift'); }
  const endCard = sec.querySelector('.fs-end'), replay = sec.querySelector('.fs-replay'); let endT;
  function hideEnd() { clearTimeout(endT); sec.classList.remove('is-end'); if (endCard) { endCard.setAttribute('aria-hidden', 'true'); replay.tabIndex = -1; } }
  function sweep(dir) { rise.classList.remove('up', 'down'); void rise.offsetWidth; rise.classList.add(dir); }
  function startFilm() {
    hideEnd();
    if (!film.src) film.src = SRC.film;
    filmMode = true; loop.pause(); sweep('up'); sec.classList.add('is-film'); mark('pause');
    film.currentTime = 0; film.muted = false; sound.setAttribute('aria-pressed', 'false'); sound.setAttribute('aria-label', 'Mute film');
    const p = film.play(); if (p && p.catch) p.catch(() => {});
  }
  function endFilm() {
    hideEnd();
    film.pause(); filmMode = false; sweep('down'); mark(null);
    sec.classList.remove('is-film', 'is-playing');
    time.textContent = '0:15'; play.setAttribute('aria-label', 'Play the 15-second film with sound, from pause to lift');
    syncLoop();
  }
  play.addEventListener('click', () => {
    if (!filmMode || sec.classList.contains('is-end')) { startFilm(); return; }
    if (film.paused) { const p = film.play(); if (p && p.catch) p.catch(() => {}); } else film.pause();
  });
  film.addEventListener('play', () => { sec.classList.add('is-playing'); play.setAttribute('aria-label', 'Pause the film'); });
  film.addEventListener('pause', () => { sec.classList.remove('is-playing'); if (filmMode) play.setAttribute('aria-label', 'Resume the film'); });
  film.addEventListener('timeupdate', () => { if (!filmMode) return; if (film.duration) time.textContent = fmt(film.duration - film.currentTime); mark(film.currentTime < TURN ? 'pause' : 'lift'); });
  function showEnd() {
    if (!endCard) { endFilm(); return; }
    mark('lift'); time.textContent = '0:00'; sec.classList.add('is-end'); endCard.setAttribute('aria-hidden', 'false'); replay.tabIndex = 0;
    clearTimeout(endT); endT = setTimeout(endFilm, 7500);
  }
  film.addEventListener('ended', showEnd);
  if (replay) replay.addEventListener('click', e => { e.stopPropagation(); startFilm(); });
  big.addEventListener('click', e => { e.stopPropagation(); if (!filmMode) startFilm(); });
  frame.addEventListener('click', e => { if (filmMode || e.target.closest('button')) return; if (!M.enh || parseFloat(big.style.opacity || '1') > .5) startFilm(); });
  sound.addEventListener('click', () => {
    film.muted = !film.muted; sound.setAttribute('aria-pressed', String(film.muted));
    sound.setAttribute('aria-label', film.muted ? 'Unmute film' : 'Mute film');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && filmMode) endFilm(); });

  measure();
  // Moments switches to its pinned layout after its own init; measure again once layout settles
  addEventListener('load', () => { measure(); setTimeout(measure, 400); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
})();
