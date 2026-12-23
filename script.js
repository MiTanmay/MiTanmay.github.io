/* You should not need to edit this file to change text, images, projects or links. */
{
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Menu and current section ----- */
  const nav = $('.nav'), menu = $('.menu'), links = all('#links a');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  links.forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  const parts = links.map(a => $(a.getAttribute('href')));
  const mark = () => {
    let now = 0;
    parts.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * .35) now = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) now = parts.length - 1;
    links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();

  /* ----- Links still to be added do nothing until they have a real address ----- */
  all('a[href^="ADD-"]').forEach(a => {
    a.setAttribute('aria-disabled', 'true');
    a.title = 'Link to be added';
    a.addEventListener('click', e => e.preventDefault());
  });

  /* ----- Handwritten introduction -----
     introduction.png ships as a 1-pixel blank. Once it is a real scan, show it in place of the text. */
  const scan = $('.handwriting img'), typed = $('.handwriting .hand');
  const useScan = () => { if (scan.naturalWidth > 20 || /\.svg$/i.test(scan.currentSrc) && scan.naturalWidth) { scan.hidden = false; typed.hidden = true; } };
  scan.complete ? useScan() : scan.addEventListener('load', useScan);

  /* ----- Image viewer: steps through the images of the same group ----- */
  const viewer = $('#viewer'), big = viewer.querySelector('img'), cap = viewer.querySelector('p');
  const steps = viewer.querySelectorAll('[data-go]');
  let group = [], at = 0;
  const show = i => {
    at = (i + group.length) % group.length;
    const img = group[at].querySelector('img');
    big.src = group[at].href; big.alt = img.alt; cap.textContent = img.dataset.caption || img.alt;
  };
  all('.shot').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    group = [...a.closest('.gallery, .log, .certs').querySelectorAll('.shot')].filter(e => e.offsetParent);
    steps.forEach(b => b.hidden = group.length < 2);
    show(group.indexOf(a)); viewer.showModal();
  }));
  viewer.addEventListener('click', e => {
    if (e.target.dataset.go) show(at + +e.target.dataset.go);
    else if (e.target === viewer || 'close' in e.target.dataset) viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });

  /* ----- Pause drawings that are off screen ----- */
  const watcher = new IntersectionObserver(list => list.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
  all('.live').forEach(e => watcher.observe(e));

  /* ----- Robot arm: two-link inverse kinematics -----
     Lengths are in drawing units. The gripper always points down, so the wrist
     sits TOOL above the target, and the two joints are solved for the wrist. */
  const arm = $('#arm'), L1 = 120, L2 = 104, TOOL = 54, BASE = { x: 200, y: 306 };
  const deg = r => r * 180 / Math.PI, put = (id, x, y, r = 0) => $(id).setAttribute('transform', `translate(${x} ${y}) rotate(${r})`);
  let goal, now = [118, -98].map(d => d * Math.PI / 180), running = false;

  // Inverse kinematics: target point -> joint angles [θ1, θ2]
  const solve = (tx, ty) => {
    let x = tx - BASE.x, y = BASE.y - (ty - TOOL);                 // wrist, with y pointing up
    const d = Math.hypot(x, y) || 1, r = Math.min(Math.max(d, 60), L1 + L2 - 2);
    x *= r / d; y *= r / d;                                        // bring it within reach
    const side = x < 0 ? 1 : -1;                                   // keep the elbow up on both sides
    const t2 = side * Math.acos((r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2));
    let t1 = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));
    if (t1 < -Math.PI / 2) t1 += 2 * Math.PI;
    return [t1, t2];
  };
  // Forward kinematics: joint angles -> drawing
  const draw = () => {
    const [t1, t2] = now;
    const ex = BASE.x + L1 * Math.cos(t1), ey = BASE.y - L1 * Math.sin(t1);
    const wx = ex + L2 * Math.cos(t1 + t2), wy = ey - L2 * Math.sin(t1 + t2);
    put('#l1', BASE.x, BASE.y, -deg(t1)); put('#l2', ex, ey, -deg(t1 + t2));
    put('#j2', ex, ey); put('#tool', wx, wy); put('#target', wx, wy + TOOL);
    $('#angles').textContent = `θ1 ${deg(t1).toFixed(1)}°  θ2 ${deg(t2).toFixed(1)}°`;
  };
  // Joints ease towards the solution, so the arm swings over instead of jumping
  const step = () => {
    now = now.map((v, i) => v + (goal[i] - v) * .1);
    draw();
    if (Math.abs(goal[0] - now[0]) + Math.abs(goal[1] - now[1]) > .002) requestAnimationFrame(step); else running = false;
  };
  const aim = (x, y) => {
    goal = solve(Math.max(-20, Math.min(420, x)), Math.max(60, Math.min(392, y)));
    if (calm) { now = goal; draw(); }
    else if (!running) { running = true; requestAnimationFrame(step); }
  };
  const follow = e => {
    const b = arm.getBoundingClientRect(), k = 400 / b.width;
    aim((e.clientX - b.left) * k, (e.clientY - b.top) * k);
  };
  $('#home').addEventListener('pointermove', follow);
  arm.addEventListener('pointerdown', follow);
  aim(110, 230);

  /* ----- Wires: photo (camera) -> name (chip) -> robot arm, redrawn to fit the window ----- */
  const hero = $('#home'), wires = $('.wires');
  const wire = () => {
    const o = hero.getBoundingClientRect(), at = e => { const b = $(e).getBoundingClientRect(); return { l: b.left - o.left, r: b.right - o.left, t: b.top - o.top, h: b.height, w: b.width }; };
    const cam = at('.cam'), chip = at('.chip'), a = at('#arm'), out = [];
    const run = (x1, y1, x2, y2, mx) => {
      const s = Math.sign(y2 - y1) || 1, c = Math.min(8, Math.abs(y2 - y1) / 2);
      const d = `M${x1} ${y1}H${mx - c}l${c} ${s * c}V${y2 - s * c}l${c} ${s * c}H${x2}`;
      out.push(`<path d="${d}"/><path class="pulse${out.length % 2 ? ' d2' : ''}" pathLength="100" d="${d}"/><circle cx="${x1}" cy="${y1}" r="5"/>`);
    };
    const pin = i => chip.t + 22 + 26 * i + 7;
    const baseL = a.l + a.w * 150 / 400, baseY = a.t + a.h * 395 / 440;
    if (cam.r < chip.l) {                                       // wide screens: side by side
      const gap = chip.l - 18 - cam.r;
      [0, 1, 2].forEach(i => run(cam.r, cam.t + cam.h * .35 + i * 22, chip.l - 18, pin(3 + i), cam.r + gap * (.35 + i * .16)));
      [0, 1, 2].forEach(i => run(chip.r + 18, pin(3 + i), baseL, baseY - 6 + i * 7, chip.r + 18 + (a.l - chip.r - 18) * (.75 - i * .22)));
    } else if (cam.r < a.l) [0, 1].forEach(i => run(cam.r, cam.t + cam.h * .5 + i * 22, baseL, baseY + i * 7, cam.r + (a.l - cam.r) * (.6 - i * .25)));
    wires.innerHTML = out.join('');
  };
  wire(); addEventListener('resize', wire); addEventListener('load', wire); document.fonts?.ready.then(wire);

  /* ----- Scroll drives the gears and the line-following robot ----- */
  const track = $('.track'), tape = track.querySelector('.tape'), bot = $('#bot'), gears = all('.gear');
  const lay = () => {
    let d = 'M-60 50', y = 50;
    for (let x = -60; x < track.clientWidth + 260; x += 260) { const n = y === 50 ? 120 : 50; d += `C${x + 130} ${y} ${x + 130} ${n} ${x + 260} ${n}`; y = n; }
    tape.setAttribute('d', d);
  };
  const rad = Math.PI / 180, mesh = (a, n1, n2, dir) => -(n1 / n2) * (a - dir) + dir + 180 + 180 / n2;   // angle of the next gear
  const drive = () => {
    const b = track.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - b.top) / (innerHeight + b.height)));
    const len = tape.getTotalLength(), s = 60 + p * (Math.min(len, track.clientWidth * 1.1) - 60);
    const u = tape.getPointAtLength(s), v = tape.getPointAtLength(s + 2);
    bot.setAttribute('transform', `translate(${u.x} ${u.y}) rotate(${Math.atan2(v.y - u.y, v.x - u.x) / rad})`);
    const a1 = scrollY * .3, a2 = mesh(a1, 12, 20, -15), a3 = mesh(a2, 20, 14, 20);
    [a1, a2, a3].forEach((a, i) => gears[i].setAttribute('transform', `rotate(${a})`));
  };
  lay(); drive();
  addEventListener('scroll', drive, { passive: true }); addEventListener('resize', () => { lay(); drive(); });

  /* ----- LiDAR simulation ----- */
  const cv = $('#lidar'), g = cv.getContext('2d'), W = 640, H = 460, hits = [];
  const box = (x, y, w, h) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
  const walls = [...box(28, 28, 584, 404), ...box(270, 185, 100, 80), ...box(28, 28, 90, 70), ...box(520, 340, 92, 92), [430, 28, 430, 100], [200, 432, 200, 360]];
  const cast = (x, y, a) => {
    const dx = Math.cos(a), dy = Math.sin(a); let best = 1e9;
    for (const [x1, y1, x2, y2] of walls) {
      const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (!den) continue;
      const t = ((x1 - x) * ey - (y1 - y) * ex) / den, u = ((x1 - x) * dy - (y1 - y) * dx) / den;
      if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
    }
    return [x + dx * best, y + dy * best];
  };
  let tick = 0, seen = false;
  const pose = () => { const k = tick * .006; return [320 + 175 * Math.cos(k), 226 + 115 * Math.sin(k), Math.atan2(115 * Math.cos(k), -175 * Math.sin(k))]; };
  const sweep = () => {
    tick++;
    const [x, y] = pose(), rays = [];
    for (let i = 0; i < 6; i++) { const h = cast(x, y, tick * .11 + i * .018); hits.push(h); rays.push(h); }
    if (hits.length > 2600) hits.splice(0, 6);
    return rays;
  };
  const paint = rays => {
    const [x, y, a] = pose();
    g.fillStyle = '#0f0e0c'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#ffffff1a'; g.lineWidth = 1; g.beginPath();
    for (let i = 40; i < W; i += 40) { g.moveTo(i, 0); g.lineTo(i, H); } for (let i = 40; i < H; i += 40) { g.moveTo(0, i); g.lineTo(W, i); } g.stroke();
    g.fillStyle = '#a9dcc5'; for (const [px, py] of hits) g.fillRect(px - 1.5, py - 1.5, 3, 3);
    g.strokeStyle = '#ff5a92'; g.lineWidth = 2; g.beginPath(); for (const [px, py] of rays) { g.moveTo(x, y); g.lineTo(px, py); } g.stroke();
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = '#fff'; g.fillRect(-10, -15, 14, 5); g.fillRect(-10, 10, 14, 5);
    g.fillStyle = '#f3c545'; g.fillRect(-15, -10, 30, 20); g.fillStyle = '#171512'; g.beginPath(); g.arc(2, 0, 5, 0, 7); g.fill(); g.restore();
  };
  for (let i = 0; i < 130; i++) sweep();                          // start with part of the room already mapped
  paint(sweep());
  const loop = () => { if (!seen) return; paint(sweep()); requestAnimationFrame(loop); };
  if (!calm) new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) loop(); }).observe(cv);
}
