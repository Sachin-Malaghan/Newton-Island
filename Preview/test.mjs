import { trajectory, stages } from './physics.mjs';
import assert from 'node:assert/strict';
const { levels } = await (await fetch('http://127.0.0.1:4317/data')).json();
assert.equal(levels.length, stages.length);
for (const [k, l] of levels.entries()) {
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
  console.log(stages[k][0], hit);
  if (!hit) process.exitCode = 1;
}
