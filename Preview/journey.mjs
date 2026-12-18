// CLAUDE.md: browser campaign. Metres, y up, 120 Hz. Stage codes match the source level IDs.
export const regions = ['Motion Meadow', 'Force Forest', 'Citrus Canyon', 'Energy Waterworks'];
export const code = (l) => Number(l.id.slice(8, 9)) * 10 + Number(l.id.slice(-2));
export const canyon = [31, 32, 33, 34, 36, 37, 38, 40];
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const stops = {
  11: [
    'Harvest Mill',
    'Lift the ramp and roll into the basket',
    'Height',
    'meadow',
    'A taller ramp turns more height into speed.',
  ],
  12: [
    'Petal Post',
    'Coast to a stop in the flower bed',
    'Push',
    'bloom',
    'Friction spends the energy of the push.',
  ],
  13: [
    'Ribbon Bridge',
    'Tilt the bridge lip to clear the stream',
    'Lip angle',
    'river',
    'The lip splits your speed into lift and range.',
  ],
  14: [
    'Platform Nine',
    'Move the brake marker to park the trolley',
    'Brake point',
    'town',
    'Braking earlier shortens the ride.',
  ],
  15: [
    'Beacon Bay',
    'Brake on the pier and slip past the rising gate',
    'Brake force',
    'sea',
    'A small change in braking alters the arrival time.',
  ],
  16: [
    'Steam Express',
    'Pass the speed check and stop on the pad',
    'Steam',
    'rail',
    'Steam does work until the train leaves the boiler strip.',
  ],
  17: [
    'Wing Walk',
    'Choose where the glider gets its one lift pulse',
    'Lift point',
    'sky',
    'Boosting late saves lift for the end of the flight.',
  ],
  18: [
    'Hayride',
    'Trim the downhill speed with a drag chute',
    'Chute size',
    'field',
    'Air drag grows with speed.',
  ],
  19: [
    'Dune Garden',
    'Spread enough sand to stop before the oasis',
    'Sand length',
    'sand',
    'More rough ground removes more energy.',
  ],
  20: [
    'Clockwork Fair',
    'Catch the moving basket with a timed ramp jump',
    'Height',
    'dusk',
    'The crate keeps moving during the flight.',
  ],
  21: [
    'Snowline',
    'Slide over the frozen lake onto a short snowbank',
    'Height',
    'snow',
    'The snow slows the fruit much faster than ice.',
  ],
  22: [
    'Igloo Curling',
    'Bank off the ice wall and come back to the mark',
    'Rebound',
    'ice',
    'A rebound reverses direction and loses speed.',
  ],
  23: [
    'Spore Spring',
    'Tilt the mushroom to bounce into the nest',
    'Tilt',
    'spore',
    'Tilting the spring redirects the downward impact.',
  ],
  24: [
    'Bog Cabin',
    'Cross the mud and coast into the clearing',
    'Run-up',
    'bog',
    'The bog takes a fixed amount of energy per metre.',
  ],
  25: [
    'Honey Trail',
    'Set the sticky strip to catch a falling fruit',
    'Stickiness',
    'honey',
    'Honey takes away horizontal speed after landing.',
  ],
  26: [
    'Prism Pass',
    'Cross the fragile ice before the cracks reach you',
    'Push',
    'aurora',
    'A fast crossing leaves less time for cracks to grow.',
  ],
  27: [
    'Timber Slide',
    'Choose the point to drop the load on the slope',
    'Unload',
    'cedar',
    'The same brake slows a lighter cart more.',
  ],
  28: [
    'Magnet Yard',
    'Balance two magnets and pass the speed sensor',
    'Magnet A',
    'neon',
    'Each magnet takes away some kinetic energy.',
    'Magnet B',
  ],
  29: [
    'Frog Pond',
    'Skip once on the pond and slide onto the muddy pad',
    'Speed',
    'pond',
    'A shallow landing can turn downward motion into a skip.',
    'Pitch',
  ],
  30: [
    'Acorn Relay',
    'Roll off the branch and bounce from the spring',
    'Height',
    'amber',
    'The drop supplies the spring with impact speed.',
    'Spring tilt',
  ],
  35: [
    'Drum Duet',
    'Strike both drums in order to reach the basket',
    'First tilt',
    'festival',
    'The second drum redirects the first rebound.',
  ],
  39: [
    'Kite Wall',
    'Bounce over the ridge as the gust changes',
    'Tilt',
    'kite',
    'The wind changes your horizontal speed in flight.',
  ],
  41: [
    'Millrace',
    'Climb the spillway and stop above the wheel',
    'Height',
    'canal',
    'The climb trades speed for height.',
  ],
  42: [
    'Tidal Basin',
    'Time your start to coast through a rising tide',
    'Push',
    'tide',
    'Deep water takes more energy out of the descent.',
  ],
  43: [
    'Star Tower',
    'Lob the fruit through the sliding shutter',
    'Speed',
    'stars',
    'The opening must arrive at the same time as the fruit.',
    'Pitch',
  ],
  44: [
    'Lily Steps',
    'Hop across three lilies with fading bounce',
    'Spring',
    'lotus',
    'Each bounce returns a little less energy.',
  ],
  45: [
    'Piston Port',
    'Land on the piston as it rises for a bigger bounce',
    'Roll speed',
    'copper',
    'An upward moving surface adds speed at impact.',
  ],
  46: [
    'Twin Arches',
    'Store energy going down and spend it on the last rise',
    'Charge',
    'sunset',
    'The flywheel saves energy from the first descent.',
  ],
  47: [
    'Glacier Jump',
    'Set the start height and angle of the ski jump',
    'Height',
    'summit',
    'A steeper takeoff uses more energy climbing the lip.',
    'Lip angle',
  ],
  48: [
    'Lantern Rise',
    'Land on the terrace and stop inside the lanterns',
    'Speed',
    'lantern',
    'A steep shot leaves less sideways motion after landing.',
    'Pitch',
  ],
  49: [
    'Orbit Pier',
    'Keep contact at the top of the loop, then brake',
    'Push',
    'midway',
    'At the top, speed must keep the fruit on the rail.',
    'Brake',
  ],
  50: [
    'Crown Cascade',
    'Launch onto the spring and catch the royal lift',
    'Speed',
    'palace',
    'Line up the rebound with the moving basket.',
    'Pitch',
  ],
};
export const timed = [15, 20, 39, 42, 43, 45, 50];
// Gestures are relative to the pointer start. The full board can be used, including on phones.
export function gesture(n) {
  if ([11, 13, 20, 21, 41, 44].includes(n)) return ['↑', 'Lift up'];
  if ([15, 18, 25].includes(n)) return ['↓', 'Pull down'];
  if ([43, 48, 50, 29].includes(n)) return ['↙', 'Pull left for speed, down for pitch'];
  if (stops[n][5]) return ['→', 'Drag right and up/down'];
  return ['→', 'Drag right'];
}
export function input(n, dx, dy) {
  switch (gesture(n)[0]) {
    case '↑':
      return [clamp(-dy / 244), 0.5];
    case '↓':
      return [clamp(dy / 233), 0.5];
    case '↙':
      return [clamp(-dx / 260), clamp(dy / 182)];
    default:
      return [clamp(dx / 300), clamp(0.5 - dy / 320)];
  }
}
const g = 9.81,
  dt = 1 / 120;
// A launch state contains the physical geometry used by both the renderer and the solver.
export function machine(n, a = 0.35, b = 0.5) {
  const m = {
    n,
    a,
    b,
    x: 1.8,
    y: 0.55,
    v: 0,
    vy: 0,
    goal: [12.6, 0.55],
    rail: [],
    pads: [],
    bands: [],
    water: false,
    cart: false,
  };
  const flat = (v, y = 0.62, end = 15.7) => {
    m.rail = [
      [1.8, y],
      [end, y],
    ];
    m.v = v;
    m.goal[1] = y;
  };
  const slope = (h, foot = 5, y = 0.62, end = 15.7) => {
    m.rail = [
      [1.8, y + h],
      [foot, y],
      [end, y],
    ];
    m.v = 0.48;
    m.goal[1] = y;
  };
  const band = (x, u, f, c = 'brake') => m.bands.push([x, u, f, c]);
  const basket = (x, y) => {
    m.basket = true;
    m.goal = [x, y];
    m.water = true;
  };
  const drop = (x, y, tilt, power = 1) => {
    m.x = x;
    m.y = y;
    m.pads.push([x, 0.85, tilt, power]);
  };
  switch (n) {
    case 11:
      slope(0.3 + 3.65 * a, 5.4, 2, 7.4);
      basket(11.65, 0.81);
      break;
    case 12:
      flat(2.4 + 6 * a);
      band(1.8, 15.7, 1.59, 'petals');
      m.goal[0] = 11.3;
      break;
    case 13:
      flat(10, 1.47, 5);
      m.rail.push([6, 1.47 + 0.86 * a]);
      basket(13.25, 1.22);
      break;
    case 14:
      flat(7);
      m.cart = true;
      band(2.8 + 8 * a, 15.7, 4.3);
      break;
    case 15:
      flat(8);
      m.cart = true;
      m.water = true;
      band(6, 15.7, 1.5 + 7 * a);
      m.barrier = 8.25;
      break;
    case 16:
      flat(3.5);
      m.cart = true;
      band(1.8, 5, -12 * a, 'steam');
      band(6, 15.7, 4.7);
      m.sensor = [5.65, 7, 8.65];
      break;
    case 17:
      m.y = 3.55;
      m.v = 9.2;
      m.lift = 2.4 + 6.4 * a;
      basket(13.4, 1.36);
      break;
    case 18:
      slope(4.5, 9);
      m.cart = true;
      m.drag = 0.02 + a * 0.21;
      band(9, 15.7, 3.7);
      break;
    case 19:
      flat(8.1);
      band(3, 3 + 7 * a, 3.5, 'sand');
      band(3, 15.7, 1.39, 'grit');
      m.water = true;
      break;
    case 20:
      slope(0.6 + 2.58 * a, 5.7, 2.96, 7.1);
      basket(11.02, 1.1);
      break;
    case 21:
      slope(0.31 + 3.6 * a);
      band(5, 10.1, 0.08, 'ice');
      band(10.1, 15.7, 7.5, 'snow');
      break;
    case 22:
      flat(7.2);
      m.cart = true;
      band(1.8, 14.25, 0.61, 'ice');
      m.wall = 14.25;
      m.goal[0] = 8.4;
      break;
    case 23:
      drop(3, 6.04, 0.12 + 0.59 * a, 0.94);
      basket(10.4, 1.74);
      break;
    case 24:
      flat(4 + 6.4 * a);
      band(3.4, 7.5, 6.4, 'mud');
      band(7.5, 15.7, 1.7, 'petals');
      break;
    case 25:
      flat(6, 3.6, 4.7);
      m.landing = [7.5, 0.77];
      band(7.5, 15.7, 1 + 10 * a, 'honey');
      m.goal[1] = 0.77;
      break;
    case 26:
      flat(3 + 6 * a);
      band(3.9, 9.9, 0.05, 'ice');
      band(9.9, 15.7, 8.4, 'snow');
      m.water = true;
      break;
    case 27:
      slope(4, 8);
      m.cart = true;
      m.unload = 3 + 8.4 * a;
      band(5, 15.7, 7.35, 'timber');
      break;
    case 28:
      flat(10.5);
      m.cart = true;
      band(3, 5.3, 3 + 11 * a, 'magnet');
      band(7.4, 15.7, 1.4 + 9 * b, 'magnet');
      m.sensor = [6.2, 7.15, 8.2];
      break;
    case 29:
      m.v = 5 + 6 * a;
      m.vy = -1 + 4 * b;
      m.y = 2.6;
      m.landing = [9.75, 0.63];
      m.goal[1] = 0.63;
      band(9.75, 15.7, 9, 'mud');
      m.water = true;
      break;
    case 30:
      slope(0.2 + 2.32 * a, 4.4, 3.09, 5);
      m.pads = [[8.15, 0.87, -0.18 + 0.42 * b, 1.03]];
      basket(13.2, 1.2);
      break;
    case 35:
      drop(2.3, 5.38, 0.12 + 0.48 * a, 0.76);
      m.pads.push([7.65, 0.89, 0.012, 1.03]);
      basket(12.66, 1.25);
      break;
    case 39:
      drop(2.4, 6, 0.17 + 0.56 * a, 1.04);
      m.wall = 7.6;
      basket(12.16, 1);
      break;
    case 41:
      slope(1 + 4.1 * a);
      m.rail = [
        [1.8, 1.62 + 4.1 * a],
        [5, 0.62],
        [7, 0.62],
        [10, 3.1],
        [15.7, 3.1],
      ];
      m.goal[1] = 3.1;
      band(10, 15.7, 4.1, 'petals');
      break;
    case 42:
      flat(2 + 7 * a, 3);
      m.rail = [
        [1.8, 3],
        [5, 0.65],
        [8, 0.65],
        [11, 2.5],
        [15.7, 2.5],
      ];
      m.goal[1] = 2.5;
      band(11, 15.7, 5.5);
      m.water = true;
      break;
    case 43:
    case 48:
    case 50: {
      const angle = 0.12 + b * 0.99,
        speed = 7 + a * 7;
      m.v = speed * Math.cos(angle);
      m.vy = speed * Math.sin(angle);
      m.y = 1.86;
      m.sling = true;
      if (n === 43) {
        basket(12.85, 3.16);
        m.barrier = 7.45;
      }
      if (n === 48) {
        m.landing = [9, 2.7];
        m.goal[1] = 2.7;
        band(9, 15.7, 12, 'petals');
      }
      if (n === 50) {
        m.pads = [[8.31, 0.85, -0.095, 1.15]];
        basket(13.33, 2.15);
      }
      break;
    }
    case 44:
      drop(2.2, 5.25, 0.303, 0.57 + 0.52 * a);
      m.pads.push([6.48, 0.85, 0, 0.91], [10.54, 0.85, 0, 0.92]);
      basket(14.07, 1.08);
      break;
    case 45:
      flat(2 + 6 * a, 3.64, 4.9);
      m.pads = [[8.16, 0.85, 0.04, 1]];
      basket(13.33, 2.67);
      break;
    case 46:
      flat(2.9, 4.7);
      m.rail = [
        [1.8, 4.7],
        [5, 0.69],
        [8.1, 3.19],
        [10.7, 0.63],
        [12.7, 2.3],
        [15.7, 2.3],
      ];
      m.goal = [13.24, 2.3];
      band(2.35, 5, 6.5, 'charge');
      band(8.25, 10.65, 9, 'sand');
      band(12.7, 15.7, 7);
      break;
    case 47:
      slope(1.2 + 3.77 * a, 5.7, 0.91, 6.3);
      m.rail.push([7.47, 1.01 + 1.04 * b]);
      basket(13.1, 1.16);
      break;
    case 49:
      flat(6 + 6 * a, 0.68);
      m.loop = 6.5;
      band(8.54, 15.7, 6 + 10 * b);
      break;
  }
  if (m.rail.length) [m.x, m.y] = m.rail[0];
  return m;
}
export function target(m, t) {
  const [x, y] = m.goal;
  if (m.n === 20) return [x + 1.87 * Math.sin(2.17 * t), y];
  if (m.n === 50) return [x, y + 1.23 * Math.sin(2 * t)];
  return m.goal;
}
export const barrier = (n, t) =>
  n === 15 ? 1.82 + 1.33 * Math.sin(t * 2.65) : 4.5 + 1.06 * Math.sin(t * 2.45);
export const padHeight = (m, p, t) => p[1] + (m.n === 45 ? 0.29 * Math.sin(t * 4.7) : 0);
export const crack = (m, elapsed) => 3.9 + (elapsed - 2.1 / m.v - 0.18) * 8.2;
export const tide = (t) => 1.09 + 0.63 * Math.sin(t * 2.15);
export const gust = (t) => 3.2 * Math.sin(t * 2.19);
export function run(m, start = 0) {
  const { n, a, x: x0, y: y0, rail } = m;
  let x = x0,
    y = y0,
    v = m.v,
    vy = m.vy,
    seg = 0,
    on = rail.length > 0,
    bounces = 0,
    reverse = false,
    loop = 0,
    loaded = false,
    hit = false;
  const points = [],
    marks = [];
  // A rail uses tangential velocity. Once airborne, v and vy are Cartesian components.
  // Snap a ramp end to the authored lip so that preview and replay take off at the same point.
  const fail = (message) => ({ points, marks, win: false, coin: false, message });
  function result(error) {
    const e = Math.abs(error);
    return {
      points,
      marks,
      win: e <= 0.88,
      coin: e <= 0.31,
      message: e > 0.88 ? (error < 0 ? 'Short of the mark' : 'Past the mark') : '',
    };
  }
  for (let i = 0; i < 1080; i++) {
    const t = start + dt * i,
      [u, w] = target(m, t);
    points.push([x, y, on, loop]);
    if (x > 16.1 || x < 0.12 || y < 0.06) return fail(x > u ? 'Too far' : 'Fell short');
    if (y > 6.62) return fail('Keep the arc lower');
    if (loop > 0 && loop < Math.PI * 2) {
      const r = 1.45;
      loop += (dt * Math.sqrt(Math.max(0.1, m.v * m.v - 2 * g * r * (1 - Math.cos(loop))))) / r;
      if (loop >= Math.PI * 2) {
        x = m.loop;
        y = 0.68;
        marks.push([i, 'loop']);
      } else {
        x = m.loop + r * Math.sin(loop);
        y = 0.68 + r * (1 - Math.cos(loop));
      }
      continue;
    }
    const oldX = x,
      oldY = y;
    if (on) {
      let slope = 0;
      if (seg < rail.length - 1) {
        const [p, q] = rail[seg],
          [r, s] = rail[seg + 1];
        slope = (s - q) / (r - p);
      }
      let loss = 0;
      for (const [lo, hi, f] of m.bands) if (x >= lo && x < hi) loss += f;
      if (m.drag) loss += m.drag * v * v;
      if (m.unload && x < m.unload) loss *= 0.28;
      if (n === 42 && x >= 5 && x <= 8) loss += tide(t) * 4.16;
      const dir = reverse ? -1 : 1,
        acc = (-dir * g * slope - loss) / Math.hypot(1, slope);
      const speed = Math.max(0, v + acc * dt);
      let dx = (dir * (v + speed) * 0.5 * dt) / Math.hypot(1, slope);
      if (seg < rail.length - 1 && x + dx >= rail[seg + 1][0]) dx = rail[seg + 1][0] - x;
      x += dx;
      y += dx * slope;
      v = speed;
      if (m.sensor && oldX < m.sensor[0] && x >= m.sensor[0]) {
        if (v < m.sensor[1] || v > m.sensor[2])
          return fail(v < m.sensor[1] ? 'Too slow at the sensor' : 'Too fast at the sensor');
        marks.push([i, 'sensor']);
      }
      if (n === 15 && Math.abs(x - m.barrier) < 0.14 && barrier(n, t) < 1.54)
        return fail('Wait for the gate to rise');
      if (n === 26 && x > 3.9 && x < 9.9 && x < crack(m, t - start)) return fail('The ice cracked');
      if (n === 22 && !reverse && x >= m.wall) {
        reverse = true;
        v *= 0.19 + 0.56 * a;
        marks.push([i, 'bank']);
      }
      if (n === 46 && x >= 10.7 && !loaded) {
        loaded = true;
        v = Math.sqrt(v * v + 2 * 16.9 * a);
        marks.push([i, 'boost']);
      }
      if (m.loop && !loop && x >= m.loop) {
        if (v * v < 5 * g * 1.45) return fail('More speed for the loop');
        loop = 0.001;
        continue;
      }
      if (v < 0.00001) {
        if ((n === 22 && !reverse) || m.basket || (n === 49 && !loop)) return fail('More momentum');
        return result(x - u);
      }
      if (seg < rail.length - 1 && x >= rail[seg + 1][0] - 1e-8) {
        seg++;
        if (seg === rail.length - 1 && (m.basket || m.landing)) {
          on = false;
          v /= Math.hypot(1, slope);
          vy = v * slope;
          marks.push([i, 'launch']);
        }
      }
    } else {
      if (n === 39 && bounces) v += gust(t) * dt;
      x += v * dt;
      y += vy * dt - 0.5 * g * dt * dt;
      vy -= g * dt;
      if (n === 17 && !hit && x >= m.lift) {
        hit = true;
        vy += 5.8;
        marks.push([i, 'lift']);
      }
      if (n === 43 && Math.abs(x - m.barrier) < 0.25 && Math.abs(y - barrier(n, t)) > 0.74)
        return fail('Aim through the shutter');
      if (n === 39 && Math.abs(x - m.wall) < 0.42 && y < 3.77) return fail('Clear the ridge');
      if (n === 29 && !bounces && y <= 0.48) {
        if (x >= 9.75 || Math.abs(vy) > v * 1.13) return fail('Skim the water at a shallow angle');
        vy *= -0.59;
        v *= 0.87;
        y = 0.48;
        bounces++;
        marks.push([i, 'skip']);
      }
      const pad = m.pads[bounces];
      if (pad) {
        const h = padHeight(m, pad, t);
        if (y <= h && vy < 0 && oldY >= h - 0.02) {
          if (Math.abs(x - pad[0]) > (n === 44 ? 1.12 : 0.92)) return fail('Missed the spring');
          const pulse = n === 45 ? 1.363 * Math.cos(t * 4.7) : 0;
          const angle = 2 * pad[2],
            speed = (pulse - vy) * pad[3];
          vy = speed * Math.cos(angle) - v * Math.sin(angle) + pulse;
          v = v * Math.cos(angle) + speed * Math.sin(angle);
          y = h;
          bounces++;
          marks.push([i, 'bounce']);
        }
      } else if (m.landing) {
        if (x >= m.landing[0] && y < m.landing[1]) {
          if (oldY < m.landing[1] || (n === 29 && !bounces)) return fail('Land on top of the ledge');
          y = m.landing[1];
          on = true;
          seg = rail.length;
          marks.push([i, 'land']);
        }
      } else if (m.basket && y <= w && vy < 0 && oldY >= w - 0.019) {
        return result(x - u);
      }
    }
  }
  return fail('Try a different setting');
}
