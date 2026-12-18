// CLAUDE.md: browser campaign regression checks. Use the same server manifest as the player.
import { trajectory, stages } from './physics.mjs';
import { stops, machine, run, input, gesture, code, canyon, timed } from './journey.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const url = 'http://127.0.0.1:' + (process.env.PORT || 4317);
const { levels, sprites } = await (await fetch(url + '/data')).json();
assert.equal(levels.length, 40);
assert.equal(new Set(levels.map(code)).size, 40);
assert.equal(Object.keys(stops).length, 32);
assert.equal(stages.length, canyon.length);
for (const s of Object.values(sprites)) {
  if (!s.file) continue;
  const bytes = readFileSync(new URL('../Content/Art/Sprites/' + s.file, import.meta.url));
  assert.equal(bytes.readUInt32BE(16), s.w, s.file);
  assert.equal(bytes.readUInt32BE(20), s.h, s.file);
}
const required = {
  17: 'lift',
  22: 'bank',
  23: 'bounce',
  25: 'land',
  28: 'sensor',
  29: 'skip',
  30: 'bounce',
  35: 'bounce',
  39: 'bounce',
  44: 'bounce',
  45: 'bounce',
  46: 'boost',
  49: 'loop',
  50: 'bounce',
};
const icons = new Set(),
  biomes = new Set();
for (const l of levels) {
  const n = code(l),
    k = canyon.indexOf(n);
  if (k >= 0) {
    let hit;
    outer: for (let vx = 4; vx <= 16; vx += 0.25)
      for (let vy = -2; vy <= 11; vy += 0.125) {
        if (Math.hypot(vx, vy) > 16) continue;
        const r = trajectory(l, k, vx, vy);
        if (r.win && r.coin && (k !== 7 || r.points.at(-1)[3])) {
          hit = [vx, vy];
          break outer;
        }
      }
    assert.ok(hit, l.name);
    console.log(l.id, stages[k][0], hit);
    continue;
  }
  assert.ok(sprites[l.id]?.model, l.id);
  icons.add(sprites[l.id].model);
  assert.equal(sprites[l.id].biome, stops[n][3]);
  biomes.add(sprites[l.id].biome);
  for (const field of ['sky', 'glow', 'far', 'base', 'rim'])
    assert.match(sprites[l.id].environment[field], /^[a-f0-9]{6}$/);
  let win = 0,
    bullseye = 0,
    miss = 0,
    sample;
  const phases = new Set();
  for (let phase = 0; phase < (timed.includes(n) ? 12 : 1); phase++) {
    const t = phase * 0.25;
    for (let i = 1; i <= 50; i++)
      for (let j = 0; j <= (stops[n][5] ? 50 : 0); j++) {
        const [dx, dy] = {
          '↑': [0, (-i * 244) / 50],
          '↓': [0, (i * 233) / 50],
          '→': [i * 6, 160 - j * 6.4],
          '↙': [-i * 5.2, j * 3.64],
        }[gesture(n)[0]];
        const [a, b] = input(n, dx, dy);
        const r = run(machine(n, a, b), t);
        if (!r.win) {
          miss++;
          continue;
        }
        win++;
        if (required[n])
          assert.ok(
            r.marks.some((m) => m[1] === required[n]),
            l.id,
          );
        if (n === 35 || n === 44)
          assert.equal(r.marks.filter((m) => m[1] === 'bounce').length, n === 35 ? 2 : 3);
        if (!r.coin) continue;
        if (!sample) {
          sample = [dx, dy, t];
          const replay = run(machine(n, a, b), t);
          assert.deepEqual(replay, r, l.id);
          assert.ok(r.points.flat().every((v) => typeof v === 'boolean' || Number.isFinite(v)));
        }
        phases.add(t);
        bullseye++;
      }
  }
  console.log(l.id, stops[n][0], { win, bullseye, miss, phases: phases.size });
  assert.ok(win > bullseye && bullseye > 0 && miss > 0, l.id);
  if (timed.includes(n)) assert.ok(phases.size >= 3, l.id);
}
assert.equal(icons.size, 32);
assert.equal(biomes.size, 32);
console.log('All 40 stops have a two-star route.');
