import { rand, TAU } from "../utils/math.js";
import { N, BODY, COLS, ROWS } from "./constants.js";

export function makeFish(W, H, len, variety, sprite) {
  const x = rand(W * 0.2, W * 0.8), y = rand(H * 0.2, H * 0.8), h = rand(-Math.PI, Math.PI);
  // A painted sprite spans the whole spine (tail fin included); drawn fish add the tail separately.
  const seg = (len * (sprite ? 1 : BODY)) / (N - 1);
  const pts = [], rp = [];
  for (let i = 0; i < N; i++) {
    pts.push({ x: x - Math.cos(h) * seg * i, y: y - Math.sin(h) * seg * i });
    rp.push({ x: 0, y: 0 });
  }
  return {
    pts, rp, ang: new Float32Array(N), seg, len,
    width: len * (sprite ? 0.075 : 0.1), heading: h, turnVel: 0,
    base: len * (sprite ? 0.17 : 0.22), speed: len * 0.2,
    phase: rand(0, TAU),
    // each koi has habits of its own, so that no two swim in step
    pace: rand(0.75, 1.25),   // how fast it likes to cruise
    beat: rand(0.85, 1.15),   // how quickly its tail beats
    agility: rand(0.75, 1.2), // how readily it turns
    meander: { size: rand(0.2, 0.55), rate: TAU / rand(7, 16), from: rand(0, TAU) },
    stroke: "swim", strokeT: rand(0.2, 3), // swimming, gliding or hanging still, and for how much longer
    kick: 1,                  // how strongly the tail is working
    curl: 0, trail: 0,        // how far the body is bent by a turn, and the tail, which lags behind
    wander: { x, y }, wanderT: 0,
    variety, patches: variety.patches(),
    sprite, mesh: sprite ? new Float32Array((COLS + 1) * (ROWS + 1) * 2) : null,
    look: null, mirror: false, girth: 1,
    dodge: 0, chase: 0,  // passing side, and how long it has been after food
    gulp: null, open: 0, // swallowing: time since the strike, and how far the mouth is open
    energy: 1,           // 1 lively, lower when there is nothing to eat
    away: null,          // gone looking for food: the spot off screen it is heading to
    flee: null,          // startled: where the scare came from, and time left
    leap: null,          // jumping: seconds since take-off (negative while waiting)
  };
}
