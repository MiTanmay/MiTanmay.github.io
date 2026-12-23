/* Draws the Beyond Engineering section from beyond-content.js. You should not need to edit this file. */
{
  const $ = s => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };
  const { photos = [], piano = [], suno = [] } = BEYOND;

  /* ---------- Photography ---------- */
  const PHOTO = 'assets/images/photography/', KINDS = ['wildlife', 'birds', 'nature', 'architecture', 'travel'];
  const name = k => k[0].toUpperCase() + k.slice(1), kind = p => p.file.split('/')[0].toLowerCase();
  const wall = $('#wall'), tabs = $('#kinds');
  let shown = photos;

  const hang = k => {
    shown = k === 'all' ? photos : photos.filter(p => kind(p) === k);
    [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    wall.replaceChildren(...shown.map((p, i) => {
      const img = el('img', { src: PHOTO + p.file, loading: 'lazy', alt: [p.species, p.caption].filter(Boolean).join(', ') || name(kind(p)) + ' photograph by Tanmay Kagwade' });
      const text = p.species || p.caption;
      const b = el('button', { className: 'print', type: 'button', onclick: () => open(i) }, img, text && el('span', { textContent: text }));
      // each frame takes the photo's own proportions, so rows line up and nothing is cropped
      const fit = () => { if (img.naturalWidth) b.style.setProperty('--r', img.naturalWidth / img.naturalHeight); };
      img.complete ? fit() : img.addEventListener('load', fit);
      return b;
    }));
  };
  if (photos.length) {
    const used = KINDS.filter(k => photos.some(p => kind(p) === k));
    tabs.append(...['all', ...used].map(k => { const b = el('button', { type: 'button', textContent: name(k), onclick: () => hang(k) }); b.dataset.k = k; return b; }));
    hang('all');
  } else {
    tabs.remove();
    wall.classList.add('empty');
    wall.replaceChildren(...KINDS.map(k => { return el('div', { className: 'print' }, el('b', { textContent: name(k) }), el('span', { textContent: 'Photographs to be added' })); }));
  }

  /* Full-screen viewer */
  const view = $('#photo'), big = view.querySelector('img'), info = view.querySelector('p');
  let at = 0;
  const show = i => {
    at = (i + shown.length) % shown.length;
    const p = shown[at];
    big.src = PHOTO + p.file; big.alt = p.caption || p.species || '';
    info.replaceChildren(...[p.species && el('strong', { textContent: p.species }), p.caption && el('span', { textContent: p.caption }), (p.place || p.camera) && el('small', { textContent: [p.place, p.camera].filter(Boolean).join(' | ') })].filter(Boolean));
  };
  const open = i => { show(i); view.classList.toggle('one', shown.length < 2); view.showModal(); };
  view.addEventListener('click', e => { if (e.target.dataset.go) show(at + +e.target.dataset.go); else if (e.target !== big && !info.contains(e.target)) view.close(); });
  view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  let x0 = 0;
  view.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  view.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50 && shown.length > 1) show(at + (d < 0 ? 1 : -1)); });

  /* ---------- Audio player, shared by piano and Suno ---------- */
  const media = [];                                               // only one thing plays at a time
  const solo = me => { media.forEach(m => m !== me && m.pause()); document.querySelectorAll('.art iframe').forEach(f => f.replaceWith(f.cover)); };
  const clock = s => isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00';
  const player = (src, title) => {
    const a = new Audio(); a.preload = 'metadata'; a.src = src; media.push(a);
    const play = el('button', { type: 'button', className: 'play', ariaLabel: 'Play ' + title, onclick: () => a.paused ? a.play().catch(fail) : a.pause() });
    const bar = el('input', { type: 'range', min: 0, max: 1000, value: 0, ariaLabel: 'Position in ' + title }), time = el('span', { textContent: '0:00' });
    const fail = () => { time.textContent = "Can't play this file"; };
    const tick = () => { const f = a.duration ? a.currentTime / a.duration : 0; bar.value = f * 1000; bar.style.setProperty('--f', f * 100 + '%'); time.textContent = `${clock(a.currentTime)} / ${clock(a.duration)}`; };
    a.addEventListener('timeupdate', tick); a.addEventListener('loadedmetadata', tick); a.addEventListener('error', fail);
    a.addEventListener('play', () => { solo(a); play.classList.add('on'); play.ariaLabel = 'Pause ' + title; });
    a.addEventListener('pause', () => { play.classList.remove('on'); play.ariaLabel = 'Play ' + title; });
    bar.addEventListener('input', () => { if (a.duration) a.currentTime = bar.value / 1000 * a.duration; });
    return el('div', { className: 'player' }, play, bar, time);
  };

  /* ---------- Piano ---------- */
  $('#pieces').replaceChildren(...(piano.length ? piano.map(t => {
    const li = el('li', {}, el('h5', { textContent: t.title }), t.about && el('p', { textContent: t.about }));
    if (t.video) { const v = el('video', { src: 'assets/videos/piano/' + t.video, controls: true, preload: 'metadata', playsInline: true }); v.addEventListener('play', () => solo(v)); media.push(v); li.append(v); }
    else if (t.audio) li.append(player('assets/audio/piano/' + t.audio, t.title));
    return li;
  }) : [el('li', { className: 'soon', textContent: 'Piano recordings and performance videos to be added' })]));

  // Playable keyboard: two octaves, simple synthesised notes
  const keys = $('#keys'), NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  let ctx;
  const ring = k => {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    const f = 261.63 * 2 ** (k.dataset.n / 12), t = ctx.currentTime, out = ctx.createGain();
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(.22, t + .008); out.gain.exponentialRampToValueAtTime(.0008, t + 1.6); out.connect(ctx.destination);
    [[1, 'triangle', 1], [2, 'sine', .35], [3, 'sine', .12]].forEach(([m, type, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * m; g.gain.value = v; o.connect(g).connect(out); o.start(t); o.stop(t + 1.7); });
    k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 180);
  };
  for (let n = 0; n < 24; n++) {
    const note = NOTES[n % 12], k = el('button', { type: 'button', className: note.length > 1 ? 'black' : 'white', ariaLabel: `${note.replace('#', ' sharp')} ${4 + Math.floor(n / 12)}`, tabIndex: n ? -1 : 0 });
    if (n > 11) k.classList.add('high');
    k.dataset.n = n; keys.append(k);
  }
  let held = false, last;
  keys.addEventListener('pointerdown', e => { const k = e.target.closest('button'); if (!k) return; held = true; last = k; k.releasePointerCapture?.(e.pointerId); ring(k); });
  keys.addEventListener('pointerover', e => { const k = e.target.closest('button'); if (held && k && k !== last) { last = k; ring(k); } });
  addEventListener('pointerup', () => { held = false; }); addEventListener('pointercancel', () => { held = false; });
  keys.addEventListener('click', e => { if (!e.detail) { const k = e.target.closest('button'); if (k) ring(k); } });   // Enter or Space
  keys.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
    const list = [...keys.children].filter(k => k.offsetParent), k = list[list.indexOf(document.activeElement) + d];
    if (k) { document.activeElement.tabIndex = -1; k.tabIndex = 0; k.focus(); }
  });

  /* ---------- Suno AI ---------- */
  $('#tracks').replaceChildren(...(suno.length ? suno.map(t => {
    const art = el('div', { className: 'art' });
    const src = t.cover ? 'assets/audio/suno-ai/' + t.cover : t.youtube && `https://i.ytimg.com/vi/${t.youtube}/hqdefault.jpg`;
    const pic = src && el('img', { src, alt: '', loading: 'lazy', onerror() { this.remove(); } });
    if (t.youtube) {
      const cover = el('button', { type: 'button', className: 'cover', ariaLabel: 'Play ' + t.title }, pic, el('i', { className: 'play' }));
      cover.onclick = () => {
        solo();
        const f = el('iframe', { src: `https://www.youtube-nocookie.com/embed/${t.youtube}?autoplay=1&rel=0`, title: t.title, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin' });
        f.cover = cover; cover.replaceWith(f);
      };
      art.append(cover);
    } else if (pic) art.append(pic);
    const links = [t.youtube && ['YouTube', 'https://www.youtube.com/watch?v=' + t.youtube], t.suno && ['Suno', t.suno]].filter(Boolean);
    return el('li', {}, art, el('h5', { textContent: t.title }), el('p', { className: 'genre', textContent: [t.genre, t.length].filter(Boolean).join(', ') }), t.about && el('p', { textContent: t.about }),
      t.audio && player('assets/audio/suno-ai/' + t.audio, t.title),
      el('p', { className: 'made' }, el('span', { textContent: 'AI-assisted' }), ...links.map(([n, href]) => el('a', { href, target: '_blank', rel: 'noopener', textContent: 'Open on ' + n }))));
  }) : [el('li', { className: 'soon', textContent: 'Tracks to be added' })]));
}
