/* cv page: a "profiling" intro on every visit, and the print button.
   Loaded in <head> without defer, so it can hide the page before the first paint;
   cv.css reveals the page after 9s whatever happens here. */
(() => {
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = !reduce && !window.matchMedia('print').matches;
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
  const LEADS = ['Breaking news.', 'This just in.', 'Reports are coming in.', 'Developing story.', ''];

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

  /* ---------------- sound: radio static, and synthesized reporters reading the headlines.
     Browsers only allow sound after a click or key press, unless they say autoplay is fine. */

  const AC = window.AudioContext || window.webkitAudioContext;
  const canSpeak = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  const sound = { on: false, ac: null, src: null, gain: null };

  function soundStart() {
    if (sound.on || !AC) return;
    try {
      const ac = new AC();
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const band = ac.createBiquadFilter(); // a tinny, radio-like band
      band.type = 'bandpass';
      band.frequency.value = 1700;
      band.Q.value = 0.7;
      const gain = ac.createGain();
      gain.gain.value = 0.03;
      src.connect(band).connect(gain).connect(ac.destination);
      src.start();
      if (ac.state === 'suspended') ac.resume();
      Object.assign(sound, { on: true, ac, src, gain });
    } catch (e) { /* no sound, the intro still runs */ }
  }

  function crackle() {
    if (!sound.on) return;
    const t = sound.ac.currentTime, g = sound.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.11, t);
    g.linearRampToValueAtTime(0.03, t + 0.3);
  }

  function speak(item) {
    if (!sound.on || !canSpeak) return;
    const synth = window.speechSynthesis;
    synth.cancel(); // the signal breaks: the previous reporter is cut off
    const lead = LEADS[Math.floor(Math.random() * LEADS.length)];
    const u = new SpeechSynthesisUtterance((lead ? lead + ' ' : '') + item.title);
    const voices = synth.getVoices().filter((v) => /^en/i.test(v.lang));
    if (voices.length) u.voice = voices[Math.floor(Math.random() * voices.length)];
    u.lang = (u.voice && u.voice.lang) || 'en-US';
    u.rate = 1.05 + Math.random() * 0.15;
    u.pitch = 0.8 + Math.random() * 0.4;
    u.volume = 0.6;
    synth.speak(u);
  }

  function soundStop() {
    if (canSpeak) window.speechSynthesis.cancel();
    if (!sound.on) return;
    try { sound.src.stop(); sound.ac.close(); } catch (e) { /* already stopped */ }
    sound.on = false;
  }

  /* ---------------- the intro */

  function intro() {
    const count = (sel) => document.querySelectorAll(sel).length;
    const name = (document.querySelector('h1')?.textContent || '').toLowerCase();
    const LOG = [
      [700, 'identity', 'resolved'],
      [1500, 'experience', count('.entry') + ' roles'],
      [2300, 'open source', count('.projects li') + ' repositories'],
      [3100, 'recommendations', count('.quote') + ' letters'],
      [4100, 'compiling cv', 'done'],
    ];
    const DONE = 5000, FADE = 600, SWAP = 1150, BAR = 4100;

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
    const hint = el('p', 'intro-skip', AC ? 'click for sound, esc to skip' : 'esc to skip');
    box.append(canvas, bug, con, chy, hint);
    document.body.append(box);

    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(canvas.width, canvas.height);
    const news = headlines();
    let current = news[0], raf = 0, last = 0, ended = false;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const t0 = performance.now();

    function show(item) {
      current = item;
      tag.textContent = item.tag;
      tag.className = 'intro-tag tone-' + (TONES.includes(item.tone) ? item.tone : 'accent');
      where.textContent = item.where;
      head.textContent = item.title;
      speak(item);
    }
    // a signal break: brighter static, a torn frame and a crackle, about once a second
    function glitch(swap) {
      box.classList.add('burst');
      crackle();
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
      bar.firstChild.style.setProperty('width', Math.min(100, ((now - t0) / BAR) * 100).toFixed(1) + '%');
    }

    function end(fast) {
      if (ended) return;
      ended = true;
      timers.forEach(clearTimeout);
      soundStop();
      html.classList.remove('intro-on');
      box.classList.add('out');
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onGesture, true);
      setTimeout(() => { cancelAnimationFrame(raf); box.remove(); }, fast ? 160 : FADE);
    }
    // a click or key turns the sound on; it no longer dismisses the intro. Esc skips it.
    function onGesture() {
      if (ended || sound.on) return;
      soundStart();
      if (sound.on) {
        hint.textContent = 'sound on, esc to skip';
        speak(current);
      }
    }
    function onKey(e) {
      if (e.key === 'Escape') end(true);
      else onGesture();
    }

    // where the browser already allows sound, start it without waiting for a click
    try {
      if (navigator.getAutoplayPolicy && navigator.getAutoplayPolicy('audiocontext') === 'allowed') onGesture();
    } catch (e) { /* unknown policy: wait for a click */ }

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
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onGesture, true);
    window.addEventListener('beforeprint', () => { end(true); box.remove(); });
    window.addEventListener('pagehide', soundStop);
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
