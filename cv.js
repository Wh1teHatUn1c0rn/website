/* cv page: a short "profiling" intro (once per visit), and the print button.
   Loaded in <head> without defer, so it can hide the page before the first paint;
   cv.css reveals the page after 6s whatever happens here. */
(() => {
  const KEY = 'ouc-cv-intro';
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = true;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage off: skip the intro */ }
  const play = !reduce && !seen && !window.matchMedia('print').matches;
  if (play) html.classList.add('intro-on');

  // Well-known attacks, for visitors who have not loaded today's headlines in the terminal.
  const ARCHIVE = [
    ['2017', 'ransomware', 'red', 'WannaCry ransomware spreads to more than 200,000 computers in 150 countries'],
    ['2017', 'malware', 'amber', 'NotPetya wiper spreads from Ukrainian accounting software, causing billions in damage'],
    ['2017', 'breach', 'red', 'Equifax breach exposes the personal data of 147 million people'],
    ['2020', 'espionage', 'red', 'SolarWinds Orion updates carried a backdoor to about 18,000 customers'],
    ['2021', 'ransomware', 'red', 'Colonial Pipeline shuts down its fuel pipeline after a ransomware attack'],
    ['2021', 'exploited', 'amber', 'Log4Shell: one logged string gives attackers remote code execution'],
    ['2023', 'breach', 'red', 'MOVEit Transfer zero-day used to steal data from thousands of organizations'],
    ['2010', 'malware', 'amber', 'Stuxnet worm sabotages uranium enrichment centrifuges in Iran'],
  ];
  const TONES = ['red', 'amber', 'accent'];

  // today's headlines from the terminal's cache when there are any, else the archive
  function headlines() {
    try {
      const cache = JSON.parse(localStorage.getItem('ouc-news-v1') || 'null');
      if (cache && Date.now() - cache.at < 24 * 3600 * 1000 && Array.isArray(cache.items)) {
        const live = cache.items
          .filter((it) => it && typeof it.title === 'string' && typeof it.tag === 'string')
          .slice(0, 5)
          .map((it) => ({ tag: it.tag, tone: it.tone, where: String(it.region || 'global'), title: it.title }));
        if (live.length >= 3) return live;
      }
    } catch (e) { /* no usable cache */ }
    return ARCHIVE.map(([where, tag, tone, title]) => ({ where, tag, tone, title }))
      .sort(() => Math.random() - 0.5).slice(0, 5);
  }

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function intro() {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* fine */ }
    const count = (sel) => document.querySelectorAll(sel).length;
    const name = (document.querySelector('h1')?.textContent || '').toLowerCase();
    const LOG = [
      [450, 'identity', 'resolved'],
      [900, 'experience', count('.entry') + ' roles'],
      [1350, 'open source', count('.projects li') + ' repositories'],
      [1800, 'recommendations', count('.quote') + ' letters'],
      [2350, 'compiling cv', 'done'],
    ];
    const DONE = 3100, FADE = 450, SWAP = 680;

    const box = el('div', 'intro');
    box.setAttribute('aria-hidden', 'true');
    const canvas = el('canvas');
    canvas.width = 160;
    canvas.height = 90;
    const bug = el('div', 'intro-bug');
    bug.append(el('span', 'intro-live', 'live'), el('span', null, 'ouc wire'));
    const con = el('div', 'intro-console');
    const title = el('p', 'intro-title');
    title.append(el('span', null, 'profiling ' + name), el('span', 'intro-caret'));
    const log = el('div', 'intro-log');
    const bar = el('div', 'intro-bar');
    bar.append(el('i'));
    con.append(title, log, bar);
    const chy = el('div', 'intro-chyron');
    const tag = el('span', 'intro-tag');
    const where = el('span', 'intro-where');
    const head = el('span', 'intro-head');
    const strip = el('span', 'intro-strip');
    strip.append(where, head);
    chy.append(tag, strip);
    box.append(canvas, bug, con, chy, el('p', 'intro-skip', 'click or press any key to skip'));
    document.body.append(box);

    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(canvas.width, canvas.height);
    const news = headlines();
    let n = 0, raf = 0, last = 0, ended = false;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const t0 = performance.now();

    function show(item) {
      tag.textContent = item.tag;
      tag.className = 'intro-tag tone-' + (TONES.includes(item.tone) ? item.tone : 'accent');
      where.textContent = item.where;
      head.textContent = item.title;
    }
    // a signal break: brighter static and a torn frame, at most twice a second
    function glitch(swap) {
      box.classList.add('burst');
      later(() => { if (swap) swap(); }, 90);
      later(() => box.classList.remove('burst'), 180);
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 40) return; // ~25fps is enough for static
      last = now;
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      bar.firstChild.style.setProperty('width', Math.min(100, ((now - t0) / 2400) * 100).toFixed(1) + '%');
    }

    function end(fast) {
      if (ended) return;
      ended = true;
      timers.forEach(clearTimeout);
      html.classList.remove('intro-on');
      box.classList.add('out');
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((e) => window.removeEventListener(e, skip, true));
      setTimeout(() => { cancelAnimationFrame(raf); box.remove(); }, fast ? 160 : FADE);
    }
    function skip() { end(true); }

    show(news[0]);
    raf = requestAnimationFrame(frame);
    for (let i = 1; i < news.length && i * SWAP < DONE - 200; i++) {
      const item = news[i];
      later(() => glitch(() => show(item)), i * SWAP);
    }
    LOG.forEach(([at, label, value]) => later(() => {
      const row = el('p', 'intro-row');
      row.append(el('span', 'intro-k', '> ' + (label + ' ').padEnd(20, '.') + ' '), el('span', 'intro-v', value));
      log.append(row);
    }, at));
    later(() => glitch(), DONE - 160);
    later(() => end(false), DONE);
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((e) => window.addEventListener(e, skip, true));
    window.addEventListener('beforeprint', () => { end(true); box.remove(); });
  }

  function ready() {
    const btn = document.getElementById('print');
    if (btn && typeof window.print === 'function') {
      btn.hidden = false;
      btn.addEventListener('click', () => window.print());
    }
    if (play) {
      try { intro(); } catch (e) { html.classList.remove('intro-on'); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
