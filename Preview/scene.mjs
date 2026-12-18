// CLAUDE.md: browser campaign. Scenery and interactive geometry share the solver's metre grid.
import { barrier, target, padHeight, tide, gust, crack, clamp } from './journey.mjs';
const TAU = Math.PI * 2,
  S = 96,
  X = (x) => 32 + x * S,
  Y = (y) => 733 - y * S;
// Sky, horizon, distant hills, foreground, track, atmosphere and silhouette.
export function palette(s) {
  const { sky, glow, far, base, rim, weather, land } = s.environment;
  return {
    sky: '#' + sky,
    glow: '#' + glow,
    far: '#' + far,
    base: '#' + base,
    rim: '#' + rim,
    weather,
    land,
  };
}
export function scene({ g, sprite, line, box, oval, sprites }) {
  const poly = (pts, c) => {
    g.beginPath();
    for (const [x, y] of pts) g.lineTo(x, y);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  };
  function label(str, x, y, c = '#fff6d4', size = 22) {
    g.fillStyle = c;
    g.font = '900 ' + size + 'px "Segoe UI",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, x, y);
  }
  function ring(x, y, r, w, c) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  }
  function gradient(y, h, ...colors) {
    const fill = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((c, i) => fill.addColorStop(i / (colors.length - 1), c));
    return fill;
  }
  function sky(n, P, t, par, id) {
    const { sky, glow, base, far, weather, land } = P;
    const dark = ['stars', 'sparks', 'aurora'].includes(weather);
    box(-20, -20, 1640, 940, gradient(0, 700, sky, glow, glow));
    const sun = n % 2 ? 1130 : 448,
      alt = 208 + (n % 5) * 39;
    for (let j = 3; j >= 0; j--) oval(sun, alt, 68 + j * 38, 68 + j * 38, j ? '#fffac019' : '#fff8ce');
    if (dark) {
      if (weather === 'aurora')
        for (let i = 0; i < 90; i++) {
          const x = i * 20;
          line(x, -20, x - 130, 222 + 86 * Math.sin(x * 0.006 + t * 0.38), 26, '#51ffc24a');
        }
      for (let i = 0; i < 88; i++)
        oval((i * 233) % 1610, Math.abs(Math.sin(i * 9)) * 392, 1.9, 1.9, '#fffacdce');
    } else {
      g.globalAlpha = 0.52;
      for (let j = 0; j < 5; j++)
        sprite(
          'cloud' + (1 + (j % 3)),
          ((j * 443 + n * 131 + t * 9) % 2190) - 270,
          145 + ((j * 91 + n * 69) % 286),
          42 + j * 3,
        );
      g.globalAlpha = 1;
    }
    const hill = (layer, h, c) => {
      const pts = [[-50, 910]];
      for (let x = -50; x <= 1670; x += 12) {
        const z = x + par * layer + 137 * n;
        pts.push([x, h + 48 * Math.sin(z * 0.0054) + 32 * Math.cos(z * 0.0102)]);
      }
      poly([...pts, [1670, 910]], c);
    };
    hill(1, 483, far + '89');
    const peaks = ['peaks', 'glacier'].includes(land);
    if (peaks)
      for (let i = -1; i < 8; i++) {
        const x = i * 269 - par * 1.5 + 107,
          y = 270 + 105 * Math.sin(i * 32 + n);
        poly(
          [
            [x - 282, 670],
            [x, y],
            [x + 282, 670],
          ],
          far,
        );
        poly(
          [
            [x + 35, 670],
            [x, y],
            [x + 282, 670],
          ],
          base + '68',
        );
        poly(
          [
            [x - 80, y + (670 - y) * 0.29],
            [x, y],
            [x + 80, y + (670 - y) * 0.29],
            [x + 30, y + (670 - y) * 0.23],
            [x, y + 148],
            [x - 25, y + 92],
          ],
          '#e0ffffcf',
        );
      }
    if (land === 'city' || land === 'harbor')
      for (let i = -1; i < 20; i++) {
        const x = 93 * i - par * 2,
          y = 468 + 50 * Math.sin(i * n) + 80 * Math.cos(i + 1.5 * n);
        box(x, y, 103, 741 - y, far, 9);
        if (i % 3 === 0) box(x + 23, y - 37, 39, 57, far, 6);
        for (let r = 0; r < 5; r++)
          for (let j = 0; j < 3; j++)
            if ((r * j + i) % 3)
              box(x + 12 + j * 27, y + 20 + r * 39, 13, 24, dark ? '#ffe193a6' : '#ffffcc57', 3);
      }
    hill(2, 580, far);
    if (['grove', 'orchard', 'woods', 'hills'].includes(land)) {
      for (let j = 0; j < 18; j++) {
        const x = j * 111 - par * 2 - 96,
          y = 540 + 70 * Math.cos(j * 0.77 + n),
          r = 54 + 29 * Math.cos(j + n);
        line(x, y, x, 740, 22, base + '82');
        if (land === 'woods')
          poly(
            [
              [x - r, y + 61],
              [x, y - 145],
              [x + r, y + 61],
            ],
            base + 'a6',
          );
        else oval(x, y, r, r * (land === 'grove' ? 1.62 : 1), base + '79');
      }
    }
    hill(3, 664, base + 'bc');
    if (['harbor', 'river'].includes(land)) {
      box(-25, 590, 1650, 290, gradient(590, 270, far, base));
      for (let i = 0; i < 40; i++)
        line(
          (i * 137) % 1611,
          601 + (i % 9) * 15,
          ((i * 137) % 1611) + 24 + 10 * Math.sin(i + t),
          601 + (i % 9) * 15,
          4,
          '#fffad96a',
        );
    }
    // The stage's collectible model sits one layer behind the track.
    const fly = [17, 39].includes(n);
    const pos = {
      11: 907,
      12: 1030,
      13: 807,
      14: 530,
      15: 1030,
      16: 888,
      17: 1190,
      18: 954,
      19: 1130,
      20: 827,
      21: 729,
      22: 979,
      23: 758,
      24: 600,
      25: 855,
      26: 1130,
      27: 895,
      28: 1030,
      29: 620,
      30: 1070,
      35: 923,
      39: 1130,
      41: 670,
      42: 765,
      43: 972,
      44: 797,
      45: 585,
      46: 715,
      47: 1170,
      48: 544,
      49: 1015,
      50: 1070,
    };
    const cx = pos[n] - par * 4,
      cy = fly
        ? 294 + 24 * Math.sin(t)
        : n === 42
          ? 630 + 7 * Math.sin(t)
          : [41, 43, 47, 50].includes(n)
            ? 558
            : 639;
    const size = [13, 16, 22, 23, 29, 35, 44, 46].includes(n) ? 132 : 105;
    if (!fly) {
      if (n !== 42 && n !== 44 && n !== 29) {
        const span = size * (n === 13 ? 1.26 : 1.04);
        box(cx - span, cy - 3, span * 2, 765 - cy, gradient(cy, 130, base, far), 18);
        oval(cx, cy, span, 22, P.rim);
      }
      oval(cx, cy + 4, size * 0.92, 16, '#16272f43');
    }
    g.globalAlpha = 0.93;
    if (n === 47) {
      const dx = 37 * Math.sin(0.84 * t);
      line(cx - 380, cy - 215, cx + 240, cy - 215, 3, base);
      sprite(id, cx + dx, cy, size);
    } else if (n === 17) {
      sprite('cloud2', cx, cy, 62);
    } else sprite(id, cx, cy, size, fly ? Math.sin(t) * 0.08 : 0);
    g.globalAlpha = 1;
    if (n === 15) {
      const beam = 130 * Math.sin(t);
      poly(
        [
          [cx, cy - 216],
          [cx + beam * 2.35, cy - 310],
          [cx + beam * 2.35, cy - 133],
        ],
        '#ffffad55',
      );
    }
    if (n === 16)
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.55 + i / 5) % 1;
        oval(cx + 99 - 135 * p, cy - 215 - 142 * p, 13 + 21 * p, 13 + 21 * p, '#fff9e577');
      }
    if (['festival', 'lantern', 'neon', 'dusk', 'midway'].includes(sprites[id].biome))
      for (let i = 0; i < 19; i++) {
        const u = i * 90,
          v = 119 + 46 * Math.sin(i * 0.56);
        line(u, v, u + 90, 119 + 46 * Math.sin((i + 1) * 0.56), 3, base);
        oval(u, v + 18, 13, 18, i % 2 ? '#ffd46c' : '#f85d64');
        box(u - 8, v - 4, 16, 7, base, 3);
      }
    const snowy = ['aurora', 'snow'].includes(weather);
    for (let i = 0; i < 40; i++) {
      const x = ((i * 161 + t * 14) % 1670) - 35 + 11 * Math.sin(t + i);
      const y = (10000 + i * 93 + t * (snowy ? 52 : weather === 'petals' ? 34 : -21)) % 772;
      if (weather === 'petals') oval(x, y, 7, 3, '#ffd6cddd');
      else if (weather === 'smoke' && i < 9)
        oval(390 + i * 11, 449 - ((i * 39 + t * 27) % 272), 19, 19, '#fff8df29');
      else oval(x, y, snowy ? 4 : 2, snowy ? 4 : 2, snowy ? '#fff' : '#fff0b489');
    }
  }
  function landscape(m, P, t, elapsed, success) {
    const { n, rail, water, landing } = m;
    const edge = Y(0) + 14;
    box(-30, edge, 1660, 245, gradient(edge, 220, P.base, '#16263e'));
    box(-30, edge - 8, 1660, 17, P.rim);
    for (let i = -1; i < 22; i++) box(i * 82, edge + 14, 62, 18 + ((i * 17) % 42), '#fff2bc1a', 9);
    if (water || n === 42) {
      const level = Y(n === 42 ? tide(t) : 0.13);
      const left = n === 42 ? X(4.55) : -15,
        width = n === 42 ? X(8.55) - left : 1630;
      box(left, level, width, 930 - level, gradient(level, 190, '#32c5db', '#15769a', '#204767'), 10);
      box(left, level, width, 8, '#acfdea', 6);
      for (let i = 0; i < 34; i++)
        box(
          left + ((i * 197 + t * 31) % (width - 64)),
          level + 16 + (i % 7) * 15,
          41,
          5,
          '#c3fffb99',
          3,
        );
    }
    if (landing) {
      const x = X(landing[0]),
        h = Y(landing[1]) + 32;
      box(x, h, 1630 - x, 842 - h, P.base, 12);
      box(x, h, 1630 - x, 19, P.rim, 9);
    }
    // Timber viaduct with inset ties and a highlighted running surface.
    for (let j = 1; j < rail.length; j++) {
      const [a, b] = rail[j - 1],
        [c, d] = rail[j];
      for (let x = a; x < c; x += 1.44) {
        const y = Y(b + ((d - b) * (x - a)) / (c - a)) + 40;
        if (y < edge - 36) {
          line(X(x), y, X(x), edge, 20, '#593849');
          line(X(x) - 3, y, X(x) - 3, edge, 9, '#b9774f');
          line(X(x), y + 56, X(x) + 48, y + 3, 12, '#7e5145');
        }
      }
      for (const [dy, w, color] of [
        [56, 37, '#422a38'],
        [46, 32, '#bd7040'],
        [32, 19, '#f4c178'],
        [25, 9, '#ffe8a5'],
      ])
        line(X(a), Y(b) + dy, X(c), Y(d) + dy, w, color);
      for (let x = a; x < c; x += 0.48)
        oval(X(x), Y(b + ((d - b) * (x - a)) / (c - a)) + 53, 5, 5, '#794435');
    }
    const height = (x) => {
      for (let i = 1; i < rail.length; i++)
        if (x <= rail[i][0]) {
          const [u, v] = rail[i - 1],
            [z, h] = rail[i];
          return v + ((h - v) * (x - u)) / (z - u);
        }
      return landing?.[1] || rail.at(-1)?.[1] || 0;
    };
    for (const [lo, hi, f, material] of m.bands) {
      const c = {
        brake: '#ff643b',
        ice: '#94f7ff',
        snow: '#fffaff',
        mud: '#734034',
        honey: '#ffae11',
        sand: '#fcd884',
        petals: '#7dda60',
        steam: '#fdc935',
        grit: '#a17244',
        timber: '#eb5337',
        magnet: '#6cdcec',
        charge: '#52ffd6',
      }[material];
      if (material === 'grit') continue;
      for (let x = lo; x < hi; x += 0.24) {
        const y = Y(height(x)) + 29,
          u = Math.min(hi, x + 0.24);
        line(X(x), y, X(u), Y(height(u)) + 29, 20, c);
        line(X(x), y - 7, X(x) + 6, y + 7, 5, '#fff9df9c');
      }
      if (material === 'brake' || material === 'magnet') {
        const x = X(lo),
          y = Y(height(lo));
        box(x - 9, y - 55, 18, 92, '#4d2940', 6);
        box(x - 5, y - 51, 10, 78, c, 5);
        for (let j = 0; j < Math.ceil(f / 2); j++) box(x + 15, y - 42 + j * 9, 22, 6, c, 2);
      }
    }
    if (n === 26) {
      for (let j = 0; j < 6; j++)
        line(X(4.6 + j), Y(0.62) + 20, X(4.47 + j), Y(0.62) + 40, 3, '#418abd');
      const end = clamp(crack(m, elapsed), 3.9, 9.9);
      if (end > 3.9)
        for (let j = 3.9; j < end; j += 0.21) {
          const h = Y(0.62) + 31,
            dx = 0.15 * Math.sin(j * 23);
          line(X(j + dx), h - 13, X(j - dx), h + 24, 6, '#294568');
        }
    }
    if (n === 12 || n === 48) {
      for (let j = 0; j < 8; j++) {
        const u = X(m.goal[0] + (j < 4 ? -1 : 1) * (1.25 + 0.33 * (j % 4))),
          v = Y(m.goal[1]) + 36;
        if (n === 12) sprite('flower', u, v, 46 + 8 * Math.sin(j));
        else if (j % 3 === 0) {
          line(u, v, u, v - 87, 6, '#492445');
          oval(u, v - 78, 18, 23, '#ff784c');
          oval(u, v - 78, 9, 21, '#ffdc70');
        }
      }
    }
    if (m.sensor) {
      const x = X(m.sensor[0]),
        y = Y(0.62);
      line(x, y, x, y - 135, 10, '#163d48');
      box(x - 57, y - 154, 114, 59, '#193b49', 14);
      label('SPEED', x, y - 124);
    }
    if (n === 27) {
      const x = X(m.unload),
        y = Y(height(m.unload));
      line(x, y, x, y - 112, 8, '#ffcc45');
      sprite('newton.w2.07', x, y - 95, 32);
    }
    if (n === 17 || n === 46) {
      const x = X(n === 17 ? m.lift : 10.7);
      for (let j = 0; j < 5; j++) {
        const y = Y(n === 17 ? 0.55 + ((t + j * 0.76) % 3.8) : 1.45 + j * 0.22);
        line(x - 23, y, x, y - 18, 7, '#fefaad');
        line(x + 23, y, x, y - 18, 7, '#fefaad');
      }
    }
    if (n === 15 || n === 43) {
      const x = X(m.barrier),
        y = Y(barrier(n, t));
      const shutter = (top, bot) => {
        box(x - 21, top, 42, bot - top, '#513647', 9);
        for (let j = top + 16; j < bot - 9; j += 29) line(x - 13, j + 5, x + 13, j - 5, 11, '#f67945');
        box(x - 25, bot - 13, 50, 19, '#ffe4a3', 5);
      };
      if (n === 43) {
        shutter(-20, y - 94);
        shutter(y + 94, 746);
      } else shutter(-20, y);
    }
    if (m.wall) {
      const h = Y(n === 39 ? 3.46 : 1.9);
      box(X(m.wall) - 22, h, 44, 750 - h, P.base, 9);
      box(X(m.wall) - 32, h, 64, 19, P.rim, 8);
      if (n === 39) {
        const dx = gust(t) * 16;
        for (let j = 0; j < 8; j++)
          line(604 + 48 * j, 220 + 11 * (j % 3), 604 + 48 * j + dx, 220 + 11 * (j % 3), 6, '#fff9');
      }
    }
    if (m.loop)
      for (const [w, c] of [
        [34, '#482649'],
        [21, '#ec5279'],
        [6, '#ffdfa4'],
      ])
        ring(X(m.loop), Y(2.13), 139, w, c);
    if (m.sling) sprite('slingshot', X(m.x), Y(m.y - 1.72), 119);
    if (n === 29) {
      oval(X(m.x), Y(m.y) + 60, 94, 22, '#77ce6d');
      sprite('newton.w4.04', X(m.x), Y(m.y) + 94, 71);
    }
    for (const p of m.pads) {
      const x = X(p[0]),
        y = Y(padHeight(m, p, t));
      if (n === 44) sprite('newton.w4.04', x, y + 92, 75);
      else if (n === 23) sprite('newton.w2.03', x, y + 120, 56);
      else if (n === 35) sprite('newton.w3.05', x, y + 118, 58);
      else sprite('trampoline', x, y + 74, 103, p[2]);
      line(x - 90, y + 23 - p[2] * 90, x + 90, y + 23 + p[2] * 90, 17, '#fff9cb');
    }
    const [u, w] = target(m, t),
      tx = X(u),
      ty = Y(w);
    if (m.basket) {
      if (n !== 20 && n !== 50) line(tx, ty + 40, tx, edge, 24, '#774948');
      else if (n === 50) {
        line(tx, Y(3.68), tx, edge, 12, '#eac989');
        line(tx + 10, Y(3.68), tx + 10, edge, 5, '#7b576b');
      }
      sprite('basket', tx, ty + 64, 140);
    } else {
      box(tx - 86, ty + 17, 172, 24, '#164552', 12);
      box(tx - 78, ty + 18, 156, 14, '#77ffe0', 7);
      for (let j of [-1, 1]) {
        line(tx + j * 84, ty + 24, tx + j * 84, ty - 56, 5, '#205156');
        poly(
          [
            [tx + j * 84, ty - 57],
            [tx + j * 84, ty - 26],
            [tx + j * 113, ty - 42],
          ],
          '#ffc32b',
        );
      }
      sprite('target', tx, ty + 43, 77);
    }
    if (success) return;
    const cy = ty - 52 + Math.sin(t * 3) * 5;
    oval(tx, cy, 41, 41, '#fffdbc4a');
    sprite('token', tx, cy, 92, 0, 92);
  }
  function draw(id, m, t, shot, index, preview, finish, trail) {
    const [x, y, on, loop] = shot?.points[index] || [m.x, m.y, !!m.rail.length, 0];
    const P = palette(sprites[id]),
      n = m.n;
    sky(n, P, t, (x - m.x) * 2 + Math.sin(t * 0.54) * 2, id);
    landscape(m, P, finish || t, index / 120, finish && shot.win);
    const path = preview?.points || (!shot && trail);
    if (path?.length) {
      for (let i = 1; i < path.length; i += 7) {
        const [u, w] = path[i];
        oval(X(u), Y(w), 6, 6, '#20314777');
        oval(X(u), Y(w), 4, 4, preview ? '#ffffff' : '#ffdf97');
      }
      const [u, w] = path.at(-1);
      ring(X(u), Y(w), 16, 5, preview?.win ? '#5bffe4' : '#ffefe3');
    }
    const pull = preview && m.sling ? m.a * 79 : 0;
    const px = X(x) - pull,
      py = Y(y) + pull * m.b;
    if (!shot && !preview && !trail.length) {
      // Cue the active control, without painting over the fruit.
      const delta = 9 * Math.sin(t * 3);
      const [ux, uy] = [px + 76, py - 33];
      if ([11, 13, 20, 21, 41, 44].includes(n)) {
        for (let j = 0; j < 2; j++) {
          const v = uy + delta + 23 * j;
          line(ux - 16, v + 12, ux, v, 7, '#fff6c1');
          line(ux + 16, v + 12, ux, v, 7, '#fff6c1');
        }
      }
    }
    if (shot && !finish)
      for (let j = 1; j <= 10 && index >= 2 * j; j++) {
        const [u, w] = shot.points[index - 2 * j];
        oval(X(u), Y(w), 12 - j, 12 - j, '#ffffdc99');
      }
    let h = py;
    if (m.cart) {
      sprite('trolley', px, py + 29, 98);
      h -= 60;
      if (n === 27 && x < m.unload) sprite('newton.w2.07', px - 48, py - 28, 32);
      if (n === 18) {
        const r = 20 + 51 * m.a;
        line(px - 28, h, px - 111, h - r, 4, '#effde9');
        line(px - 28, h, px - 111, h + r, 4, '#effde9');
        oval(px - 117, h, r * 0.51, r, '#e54c38');
        oval(px - 110, h, r * 0.34, r * 0.72, '#fff0be');
      }
    }
    if (n === 17) sprite('newton.w1.07', px, py + 50, 74);
    if (n === 17) h -= 38;
    if (m.sling && !shot)
      for (const sign of [-1, 1]) line(X(m.x) + sign * 43, Y(m.y) + 4, px, h, 10, '#633329');
    const age = finish ? t - finish : 10;
    const bounce = shot?.marks.find(([i]) => index >= i && index - i < 22);
    const wobble = bounce ? 0.28 * Math.exp(-(index - bounce[0]) / 7) : 0;
    const stretch = finish
      ? 1 + 0.32 * Math.cos(age * 21) * Math.exp(-age * 7)
      : shot
        ? 1 + (on ? 0 : 0.095) + wobble
        : 1 + 0.024 * Math.sin(4 * t);
    const face = finish ? (shot.win ? 'idle' : 'ouch') : shot && !on ? 'scream' : 'idle';
    const angle = loop && loop < TAU ? loop : 0;
    sprite('fruit_body', px, h, 36 * stretch, angle + (x - m.x) * 2.3, 36 / stretch);
    sprite('fruit_' + face, px, h, 36 * stretch, angle, 36 / stretch);
    for (let j = 0; j < 6; j++) {
      const u = j < 3 ? j * 63 : 1600 - (j - 3) * 65;
      const name = ['peaks', 'glacier'].includes(P.land)
        ? 'rock2'
        : ['woods', 'grove'].includes(P.land)
          ? 'fir'
          : j % 2
            ? 'flower'
            : 'bush';
      sprite(name, u, 920, 109 + 56 * Math.cos(j + n), 0.044 * Math.sin(t + j));
    }
    if (preview) {
      if (m.sensor) {
        const o = preview.points.findIndex((p) => p[0] >= m.sensor[0]);
        if (o > 0) {
          const speed = (preview.points[o][0] - preview.points[o - 1][0]) * 120;
          const txt = speed < m.sensor[1] ? 'Slow' : speed > m.sensor[2] ? 'Fast' : 'OK';
          label(txt, X(m.sensor[0]), Y(0.62) - 81, '#fff', 21);
        }
      }
    }
    return [px, h];
  }
  return draw;
}
