export const stages = [
  ['Orchard School', 'Pull the orange back and release to ring the bell', [3.6, 2.5]],
  ['Rooftop Run', 'Lob the fruit over the tower', [4.3, 4.4]],
  ['Trade Winds', 'Ride the tailwind across the river', [5, 5.5]],
  ['Underpass', 'Shoot fast and low under the bridge', [5, 1.89]],
  ['Thermal Springs', 'The fan lifts your shot up the cliff', [5, 2.7]],
  ['Keyhole', 'Thread the narrow window', [5.3, 2.08]],
  ['Sky Ferry', 'Time the descending bell', [5, 5.14]],
  ['Twin Gates', 'Enter the glowing ring to jump the canyon', [16, 5.5]],
];
export function origin(l) {
  const [x, y] = l.slots[0].pos;
  return [x, y + 1.39];
}
export const rise = (k, t) => (k === 6 ? 1.35 * (1 + Math.sin(t * 2.4)) : 0);
export function trajectory(l, k, vx, vy, start = 0) {
  let [x, y] = origin(l),
    coin = false,
    warp = false;
  const [a, b, c, d] = l.zones[0].rect,
    points = [],
    dt = 1 / 120;
  const [tx, ty] = stages[k][2];
  const segments = l.surfaces.flatMap((s) =>
    s.points.slice(1).map(([u, v], i) => [...s.points[i], u, v]),
  );
  for (let i = 0; i < 600; i++) {
    const offset = rise(k, start + i * dt);
    coin ||= Math.hypot(x - tx, y - ty) < 0.42;
    points.push([x, y, coin, warp]);
    if (x >= a && x <= c && y >= b + offset && y <= d + offset) return { points, win: true, coin };
    if (
      x > l.view[2] + 0.3 ||
      y < -0.5 ||
      l.zones.some((z) => z.look === 'river' && x >= z.rect[0] && x <= z.rect[2] && y <= z.level)
    )
      break;
    if (
      segments.some(([u, v, w, h]) => {
        const dx = w - u,
          dy = h - v,
          f = Math.max(0, Math.min(1, ((x - u) * dx + (y - v) * dy) / (dx * dx + dy * dy)));
        return Math.hypot(x - u - f * dx, y - v - f * dy) < 0.15;
      })
    )
      break;
    if (k === 7 && !warp && Math.hypot(x - 3, y - 5) < 0.69) {
      x = 14;
      y = 6;
      warp = true;
    }
    if (k === 2) vx += 4 * dt;
    vy += ((k === 4 && x > 3.8 && x < 6.2 ? 25 : 0) - 9.81) * dt;
    x += vx * dt;
    y += vy * dt;
  }
  return { points, win: false, coin };
}
