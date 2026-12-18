import { code, canyon, machine, gesture, input, run, regions, stops } from './journey.mjs';
import { scene, palette } from './scene.mjs';
import { origin, stages, rise, trajectory } from './physics.mjs';
const $ = (s) => document.querySelector(s),
  canvas = $('canvas'),
  g = canvas.getContext('2d'),
  journal = $('#journal'),
  meters = $('#meters'),
  hint = $('#hint'),
  next = $('#next');
const { sprites, levels } = await (await fetch('/data')).json();
await Promise.all(
  Object.values(sprites)
    .filter((m) => m.file)
    .map(async (m) => {
      m.img = new Image();
      m.img.src = m.file;
      await m.img.decode();
    }),
);
const tau = Math.PI * 2,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let k,
  l,
  scale,
  X,
  Y,
  x0,
  y0,
  t = 0,
  shot,
  drag,
  start,
  finish,
  aim,
  vx,
  vy,
  ac,
  mute = false,
  particles = [],
  last = 0,
  prev = [],
  score = {};

const drawJourney = scene({ g, sprite, line, box, oval, sprites });
let pos = 0,
  num,
  model,
  pointerId,
  instruction,
  mark = 0;
try {
  score = JSON.parse(localStorage.islandStars || '{}') || {};
  const previous = JSON.parse(localStorage.citrusScores || '{}');
  for (const [i, n] of canyon.entries())
    if (previous[i]) score[n] = Math.max(score[n] || 0, previous[i]);
} catch {}
const info = (n) => stops[n] || stages[canyon.indexOf(n)];
const starText = (n) => '★'.repeat(score[n] || 0) + '☆'.repeat(2 - (score[n] || 0));
function labels() {
  $('#stars').textContent = starText(num);
  $('#region').textContent = regions[Math.floor(pos / 10)] + '  ·  ' + ((pos % 10) + 1) + '/10';
  $('#title').textContent = info(num)[0];
  document.title = info(num)[0] + ' · Newton Island';
}
function reset(i) {
  if (pos !== i) prev = [];
  pos = i;
  l = levels[i];
  num = code(l);
  k = canyon.indexOf(num);
  labels();
  const [left, , right, top] = l.view;
  scale = Math.min(1600 / (right - left), 642 / (top + 0.42));
  X = (x) => 800 + (x - (left + right) / 2) * scale;
  Y = (y) => 732 - y * scale;
  if (k >= 0) [x0, y0] = origin(l);
  else [x0, y0] = [0, 0];
  model = k < 0 ? machine(num) : null;
  shot = drag = aim = finish = pointerId = null;
  particles = [];
  mark = 0;
  meters.hidden = true;
  next.hidden = true;
  instruction =
    info(num)[1] + (model ? '  ·  ' + gesture(num)[1] : k === 0 ? '' : '  ·  Pull left and down');
  hint.textContent = instruction;
  canvas.setAttribute('aria-label', instruction);
  if (model) {
    meters.replaceChildren();
    for (const [axis, kind] of [
      [gesture(num)[0], stops[num][2]],
      ['↕', stops[num][5]],
    ]) {
      if (!kind) continue;
      const row = document.createElement('div');
      row.className = 'meter';
      row.textContent = axis + ' ' + kind;
      row.append(document.createElement('meter'));
      meters.append(row);
    }
  }
  history.replaceState(null, '', '#' + l.id);
}
function closeMap() {
  journal.hidden = true;
  $('nav').inert = false;
  $('footer').inert = false;
  $('#atlas').focus();
}
function showMap(world = Math.floor(pos / 10)) {
  if (drag) cancel();
  journal.hidden = false;
  $('nav').inert = true;
  $('footer').inert = true;
  const earned = levels.reduce((s, l) => s + (score[code(l)] || 0), 0);
  const cleared = levels.filter((l) => score[code(l)]).length;
  $('#progress').textContent =
    (earned === 80
      ? 'Island mastered'
      : cleared === 40
        ? 'Journey complete'
        : cleared + ' / 40 cleared') +
    '   ·   ★ ' +
    earned +
    ' / 80';
  $('#tabs').replaceChildren(
    ...regions.map((name, i) => {
      const tab = document.createElement('button');
      tab.textContent = name;
      tab.className = i === world ? 'chosen' : '';
      tab.onclick = () => showMap(i);
      return tab;
    }),
  );
  $('#tiles').replaceChildren(
    ...levels.slice(world * 10, world * 10 + 10).map((level, i) => {
      const n = code(level),
        index = canyon.indexOf(n),
        tile = document.createElement('button');
      tile.className = 'tile';
      tile.setAttribute('aria-current', pos === world * 10 + i);
      const m =
        index < 0
          ? level.id
          : ['kiosk', 'bell', 'rotor', 'slingshot', 'rotor', 'token', 'balloon', 'gate'][index];
      const img = document.createElement('img');
      img.src = sprites[m].file;
      img.alt = '';
      const shade = index < 0 ? palette(sprites[level.id]) : { sky: '#37b8ee', glow: '#ffde91' };
      img.style.background = 'linear-gradient(160deg,' + shade.sky + ',' + shade.glow + ')';
      const number = document.createElement('i');
      number.textContent = String(i + 1).padStart(2, '0');
      const stars = document.createElement('b');
      stars.textContent = starText(n);
      tile.append(img, number, info(n)[0], stars);
      tile.onclick = () => {
        reset(world * 10 + i);
        closeMap();
      };
      return tile;
    }),
  );
  $('#close').focus();
}
$('#atlas').onclick = () => showMap();
$('#close').onclick = closeMap;
document.onkeydown = (e) => {
  if (e.key === 'Escape') {
    if (!journal.hidden) closeMap();
    else cancel();
  }
  if (e.key.toLowerCase() === 'r' && journal.hidden) reset(pos);
};
next.onclick = () => (pos === 39 ? showMap(0) : reset(pos + 1));
$('#reset').onclick = () => reset(pos);
$('#sound').onclick = (e) => {
  mute = !mute;
  e.currentTarget.classList.toggle('muted', mute);
  e.currentTarget.setAttribute('aria-label', mute ? 'Enable sound' : 'Mute sound');
};
function tone(freq, to, len) {
  if (mute || !ac) return;
  const o = ac.createOscillator(),
    gain = ac.createGain(),
    now = ac.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(to, now + len);
  gain.gain.value = 0.12;
  gain.gain.exponentialRampToValueAtTime(0.001, now + len);
  o.connect(gain).connect(ac.destination);
  o.start();
  o.stop(now + len);
}
function pointer(e) {
  const b = canvas.getBoundingClientRect();
  return [((e.clientX - b.left) * 1600) / b.width, ((e.clientY - b.top) * 900) / b.height];
}
canvas.onpointerdown = (e) => {
  if (shot || drag || !journal.hidden || !e.isPrimary || e.button !== 0) return;
  pointerId = e.pointerId;
  ac ??= new AudioContext();
  ac.resume();
  drag = pointer(e);
  canvas.setPointerCapture(e.pointerId);
  vx = vy = 0;
};
canvas.onpointermove = (e) => {
  if (!drag || e.pointerId !== pointerId) return;
  const [x, y] = pointer(e);
  if (model) {
    const [a, b] = input(num, x - drag[0], y - drag[1]);
    model = machine(num, a, b);
    meters.hidden = false;
    meters.children[0].lastChild.value = a;
    if (meters.children[1]) meters.children[1].lastChild.value = b;
    return;
  }
  vx = Math.max(0, (drag[0] - x) / 11);
  vy = (y - drag[1]) / 11;
  const f = Math.max(1, Math.hypot(vx, vy) / 16);
  vx /= f;
  vy /= f;
};
function hasPull() {
  return model.a > 0.012 || (gesture(num)[0] === '↙' && model.b > 0.025);
}
function cancel() {
  if (drag) {
    drag = aim = pointerId = null;
    meters.hidden = true;
    hint.textContent = instruction;
  }
}
canvas.onpointercancel = cancel;
canvas.onpointerup = (e) => {
  if (!drag || e.pointerId !== pointerId) return;
  canvas.onpointermove(e);
  drag = aim = pointerId = null;
  meters.hidden = true;
  if (model) {
    if (!hasPull()) {
      hint.textContent = instruction;
      return;
    }
    shot = run(model, t);
    start = t;
    hint.textContent = stops[num][1];
    tone(182 + num * 2, 710, 0.26);
    return;
  }
  if (vx < 0.6) {
    hint.textContent = stages[k][1];
    return;
  }
  shot = trajectory(l, k, vx, vy, t);
  start = t;
  hint.textContent = 'In flight…';
  tone(210, 790, 0.29);
};
function sprite(n, x, y, s, r = 0, sy = s) {
  const m = sprites[n];
  g.save();
  g.translate(x, y);
  g.rotate(r);
  g.scale(s / m.ppm, sy / m.ppm);
  g.drawImage(m.img, -m.ax, -m.ay);
  g.restore();
}
function oval(x, y, w, h, c) {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, tau);
  g.fill();
}
function box(x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function line(x, y, u, v, w, c) {
  g.strokeStyle = c;
  g.lineCap = 'round';
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(u, v);
  g.stroke();
}
function burst(x, y, n) {
  for (let i = 0; i < n; i++)
    particles.push([
      x,
      y,
      t,
      Math.random() * 620 - 310,
      -Math.random() * 560,
      ['#ffb22c', '#fff8bc', '#00e0c0', '#fe6145'][i % 4],
    ]);
}
function scenery(p) {
  const sky = g.createLinearGradient(0, 0, 0, 700);
  sky.addColorStop(
    0,
    ['#35bae8', '#5896ec', '#37cdd6', '#fa9267', '#5d8ff9', '#7874ce', '#e78082', '#3c4189'][k],
  );
  sky.addColorStop(1, k % 2 ? '#ffe3a2' : '#fff8d2');
  box(-20, -20, 1650, 950, sky);
  oval(1240, 194, 100, 100, '#fffabe44');
  oval(1240, 194, 77, 77, '#fff8bf');
  if (k === 7 || k === 5)
    for (let j = 0; j < 72; j++) oval((j * 919) % 1600, (j * 67) % 420, 1.8, 1.8, '#fffbd5');
  g.globalAlpha = k === 7 ? 0.34 : 0.84;
  for (let i = 0; i < 4; i++)
    sprite(
      'cloud' + (1 + (i % 3)),
      ((t * (6 + i) + i * 477 + 300) % 2100) - 240,
      115 + (i % 3) * 74,
      34 + i * 6,
      0,
      34 + i * 11,
    );
  g.globalAlpha = 1;
  for (const [i, n] of ['bg_far', 'bg_mid', 'bg_near'].entries())
    sprite(n, 800 - p * (i + 1), 735, 56 + i * 2);
  const tint = [
    '#fffae51a',
    '#f7baa052',
    '#24889a66',
    '#ffad6655',
    '#eafaff55',
    '#736dda88',
    '#ffae8080',
    '#153361ad',
  ][k];
  box(-20, 0, 1640, 920, tint);
  if (k === 0 || k === 3) {
    const u = (k === 0 ? 920 : 1400) - p * 4;
    oval(u, 684, 147, 22, '#265a353b');
    sprite('kiosk', u, 680, 110);
  }
  if (k === 1) sprite('balloon', 994 - p * 4, 360 + 20 * Math.sin(t), 104);
  if (k === 2 || k === 7) {
    for (let j = 0; j < 7; j++) {
      const u = 180 + j * 212 - p * 4,
        v = 620 + Math.sin(j * 7 + k) * 78;
      box(u - 69, v, 138, 180, k === 2 ? '#439798' : '#3a4c78', 38);
      oval(u, v + 8, 69, 20, k === 2 ? '#78c29b' : '#7777a6');
    }
  } else {
    for (let j = 0; j < 7; j++) {
      const u = [32, 105, 440, 530, 688, 1480, 1595][j] - p * 4;
      oval(u, 690, 72, 15, '#17432738');
      sprite(
        j % 3 === 0 ? 'tree' : 'bush',
        u,
        685,
        j === 0 ? 140 : 86 + 35 * Math.cos(j),
        0.025 * Math.sin(j + t),
      );
    }
  }
  if (k === 1 || k === 3 || k === 5) {
    for (let j = 0; j < 18; j++) {
      const u = 100 + j * 88 - p * 3,
        v = 126 + 56 * Math.sin((j * Math.PI) / 17);
      if (j) line(u - 88, 126 + 56 * Math.sin(((j - 1) * Math.PI) / 17), u, v, 3, '#5a4943');
      g.fillStyle = ['#ff6648', '#fff5c2', '#079790'][j % 3];
      g.beginPath();
      g.moveTo(u - 24, v);
      g.lineTo(u + 24, v);
      g.lineTo(u + 9 * Math.sin(t * 3 + j), v + 44);
      g.fill();
    }
  }
}
function terrain() {
  for (const s of l.surfaces) {
    const pts = s.points.map(([x, y]) => [X(x), Y(y)]);
    if (s.look === 'wall') {
      const xs = pts.map((a) => a[0]),
        ys = pts.map((a) => a[1]),
        x = Math.min(...xs),
        y = Math.min(...ys),
        w = Math.max(...xs) - x,
        h = Math.max(...ys) - y;
      box(x, y, w, h, '#593449', 9);
      for (let i = 0; i < h; i += 38)
        for (let j = 0; j < w; j += 88) {
          const W = Math.min(88, w - j),
            H = Math.min(h - i, 38);
          box(x + j + 2, y + i + 1, W - 4, H - 3, i % 76 ? '#bc623e' : '#d47846', 6);
          box(x + j + 4, y + i + 2, W - 8, 5, '#ffb766', 3);
        }
      box(x - 4, y - 6, w + 8, 14, '#ffe8a9', 6);
      continue;
    }
    g.save();
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(pts.at(-1)[0], 950);
    g.lineTo(pts[0][0], 950);
    g.closePath();
    g.clip();
    const stone = [2, 4, 5, 7].includes(k);
    box(-30, 0, 1660, 950, stone ? '#463854' : '#94512e');
    for (let i = 0; i < 11; i++)
      for (let j = -1; j < 17; j++)
        box(
          108 * j + (i % 2) * 54,
          370 + i * 60,
          104,
          56,
          (stone ? ['#68516b', '#82617a', '#70536b'] : ['#bd6837', '#c97b45', '#b96238'])[
            (i + j + 3) % 3
          ],
          13,
        );
    for (let i = 1; i < pts.length; i++)
      for (const [w, c] of [
        [108, '#743f2e'],
        [85, '#448132'],
        [58, '#80c637'],
        [24, '#bce946'],
      ])
        line(...pts[i - 1], ...pts[i], w, c);
    g.restore();
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i - 1],
        [u, v] = pts[i];
      if (y === v) {
        line(x, y, u, v, 13, '#c7f25b');
        for (let a = x + 22; a < u - 20; a += 57)
          if (a > 0 && a < 1600) sprite('grass_fg', a, y + 10, 21);
      }
    }
  }
  for (const z of l.zones)
    if (z.look === 'river') {
      const x = X(z.rect[0]),
        w = X(z.rect[2]) - x,
        y = Y(z.level);
      box(x, y, w, 950 - y, '#119bcf');
      box(x, y, w, 10, '#83fbed');
      for (let i = 0; i < 14; i++)
        box(x + ((i * 131 + t * 48) % (w - 50)), y + 18 + (i % 5) * 25, 42, 5, '#a4f4ff', 3);
    }
  for (let i = 0; i < 6; i++)
    sprite(
      i % 2 ? 'flower' : 'bush',
      i < 3 ? i * 65 : 1600 - (i - 3) * 70,
      922,
      125 + 35 * Math.cos(i),
      0.05 * Math.sin(t + i),
    );
}
function frame(ms) {
  const dt = Math.min(0.05, (ms - last) / 1000);
  last = ms;
  if (!journal.hidden) {
    requestAnimationFrame(frame);
    return;
  }
  t += dt;
  const age = t - start,
    idx = shot ? Math.min(shot.points.length - 1, Math.floor(age * 120)) : 0;
  const [x, y, coin] = shot ? shot.points[idx] : [x0, y0, false, false];
  const sx = X(x0),
    sy = Y(y0),
    r = Math.max(28, scale * 0.34),
    pull = Math.min(10, scale * 0.088);
  const tension = drag ? 1 : shot ? Math.max(0, 1 - age / 0.095) ** 2 : 0;
  const px = X(x) - (vx || 0) * pull * tension,
    py = Y(y) + (vy || 0) * pull * tension;
  if (!model && coin && !shot.collected) {
    shot.collected = true;
    burst(px, py, 14);
    tone(830, 1660, 0.19);
  }
  if (shot && !finish && idx === shot.points.length - 1) {
    finish = t;
    if (!model) burst(px, py, shot.win ? 62 : 13);
    if (shot.win) {
      score[num] = Math.max(score[num] || 0, shot.coin ? 2 : 1);
      labels();
      try {
        localStorage.islandStars = JSON.stringify(score);
      } catch {}
      hint.textContent = model
        ? (shot.coin ? '★★  ' : '★  ') + stops[num][4]
        : coin
          ? '★★  Bell + golden token!'
          : '★  Bell hit! Try collecting the token too.';
      next.hidden = false;
      next.textContent = pos === 39 ? 'Map ↗' : 'Next level →';
      tone(988, 988, 1);
      tone(1480, 1480, 0.7);
    } else {
      prev = shot.points;
      hint.textContent = shot.message || 'Try a different angle';
      tone(150, 54, 0.24);
    }
  }
  if (finish && !shot.win && t - finish > 1.25) {
    reset(pos);
    requestAnimationFrame(frame);
    return;
  }
  const impact = finish ? t - finish : 10;
  g.save();
  g.translate(
    Math.sin(100 * t) * 8 * Math.exp(-impact * 12),
    Math.sin(73 * t) * 6 * Math.exp(-impact * 12),
  );
  if (model) {
    if (drag && !meters.hidden && hasPull()) {
      aim = run(model, t);
      const msg = aim.win
        ? aim.coin
          ? 'Gold centre · Release now!'
          : 'On target · Release now!'
        : aim.message;
      if (hint.textContent !== msg) hint.textContent = msg;
    }
    if (drag && !hasPull()) {
      aim = null;
      hint.textContent = instruction;
    }
    const [u, w] = drawJourney(l.id, model, t, shot, idx, aim, finish, prev);
    if (shot) {
      while (mark < shot.marks.length && shot.marks[mark][0] <= idx) {
        const [, type] = shot.marks[mark++];
        burst(u, w, 9);
        tone(type === 'bounce' ? 310 : 490, 630 + 75 * mark, 0.18);
      }
      if (finish && !shot.celebrated) {
        shot.celebrated = true;
        burst(u, w, shot.win ? 62 : 13);
      }
    }
  } else {
    scenery((px - sx) * 0.011 + Math.sin(t * 0.45) * 2);
    terrain();
    const [a, b, c, d] = l.zones[0].rect,
      bx = X((a + c) / 2),
      by = Y(d + rise(k, finish || t)),
      post = X(c + 0.45);
    if (k === 6) {
      sprite('balloon', bx, by - 0.22 * scale, 0.86 * scale);
    } else {
      sprite('post', post, Y(b - 0.7), scale, 0, scale * 2.06);
      sprite('plank', (post + bx) / 2, Y(d + 0.35), scale * 0.41, 0, scale * 0.75);
    }
    line(bx, by - (k === 6 ? 0.22 : 0.35) * scale, bx, by, 5, '#67402a');
    oval(bx, by + 0.47 * scale, scale * 0.61, scale * 0.61, '#fff1a53b');
    sprite(
      'bell',
      bx,
      by,
      scale * 1.1,
      finish && shot.win ? Math.sin(impact * 14) * Math.exp(-impact * 2) * 0.95 : Math.sin(t * 2) * 0.06,
    );
    if (k === 2 || k === 4) {
      const up = k === 4,
        fx = X(up ? 5 : 2);
      sprite('rotor', fx, Y(up ? 0.67 : 1.4), scale * 0.84, t * 4);
      for (let j = 0; j < 16; j++) {
        const h = (t * 2 + j * 0.43) % 5,
          w = ((j % 5) - 2) * 0.42;
        const u = fx + scale * (up ? w : h),
          v = Y(up ? h + 1 : 1.5 + w);
        line(u, v, u + (up ? 0 : 24), v - (up ? 24 : 0), 5, '#eaffff99');
      }
    }
    if (k === 7)
      for (const [u, v] of [
        [3, 5],
        [14, 6],
      ]) {
        oval(X(u), Y(v), scale * 0.7, scale * 0.7, '#00ffeb99');
        sprite('gate', X(u), Y(v), scale, t);
      }
    const [tx, ty] = stages[k][2];
    if (!coin)
      sprite(
        'token',
        X(tx),
        Y(ty) + 5 * Math.sin(t * 3),
        Math.max(58, scale * 0.65) * (0.8 + 0.2 * Math.cos(t * 4)),
        0,
        Math.max(58, scale * 0.65),
      );
    if (drag) {
      aim = trajectory(l, k, vx, vy, t);
      const msg = aim.win ? 'On target · Release now!' : stages[k][1];
      if (hint.textContent !== msg) hint.textContent = msg;
    }
    const path = aim?.points || (!shot ? prev : []);
    for (let i = 2; i < path.length; i += 6)
      oval(X(path[i][0]), Y(path[i][1]), 5, 5, aim ? '#fffefa' : '#ffffff77');
    oval(sx, Y(y0 - 1.39), scale * 0.45, scale * 0.09, '#40271555');
    sprite('slingshot', sx, Y(y0 - 1.39), scale);
    if (!shot || tension)
      for (const sign of [-1, 1]) line(sx + sign * 0.32 * scale, sy, px, py, 10, '#633329');
    else if (age < 0.55)
      for (const sign of [-1, 1])
        line(
          sx + sign * 0.32 * scale,
          sy,
          sx + Math.sin((age - 0.095) * 46) * scale * 0.42 * Math.exp(-age * 6),
          sy,
          8,
          '#633329',
        );
    else
      for (let i = 1; i < 13 && idx > i * 2 && !finish; i++) {
        const q = shot.points[idx - i * 2];
        oval(X(q[0]), Y(q[1]), 13 - i, 13 - i, '#fffbe7aa');
      }
    const stretch = finish
      ? 1 + 0.32 * Math.cos(impact * 21) * Math.exp(-impact * 7)
      : drag
        ? 1.12
        : shot
          ? 1.17
          : 1 + 0.026 * Math.sin(4 * t);
    const tilt = shot && !finish ? clamp((age * 9.81 - vy) * 0.07, -0.55, 0.55) : drag ? -0.25 : 0;
    const face = finish ? (shot.win ? 'idle' : 'ouch') : drag || shot ? 'scream' : 'idle';
    for (const n of ['fruit_body', 'fruit_' + face]) sprite(n, px, py, r * stretch, tilt, r / stretch);
  }
  for (const [u, v, birth, dx, dy, color] of particles) {
    const h = t - birth;
    if (h < 1.1) oval(u + dx * h, v + dy * h + 560 * h * h, 7 - h * 5, 7 - h * 5, color);
  }
  g.restore();
  requestAnimationFrame(frame);
}
reset(
  Math.max(
    0,
    levels.findIndex((l) => l.id === location.hash.slice(1)),
  ),
);
requestAnimationFrame(frame);
