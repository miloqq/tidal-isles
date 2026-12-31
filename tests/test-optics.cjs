'use strict';
// Run with: node tests/test-optics.cjs (no dependencies, no DOM).
const assert = require('node:assert/strict');
const O = require('../game/optics.js');
const eps = 1e-7;
const point = (x, y) => ({x, y});
const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
const near = (a, b, label) => assert.ok(Math.abs(a - b) <= eps, `${label}: ${a} vs ${b}`);
const same = (p, q, label) => near(distance(p, q), 0, label);
const reverse = d => point(-d.x, -d.y);
const heading = d => Math.atan2(d.y, d.x) * 180 / Math.PI;
const direction = a => point(Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180));
const project = (v, n) => v.x * n.x + v.y * n.y;
const angles = Array.from({length: 180 / O.step}, (_, i) => i * O.step);
assert.equal(angles.length, 24, 'half turn must have 24 selectable positions');

function checkLaw(incoming, axis, outgoing) {
  const normal = direction(axis + 90), tangent = direction(axis);
  near(Math.hypot(outgoing.x, outgoing.y), 1, 'reflected unit length');
  near(project(incoming, tangent), project(outgoing, tangent), 'tangent unchanged');
  near(project(incoming, normal), -project(outgoing, normal), 'normal reversed');
  // Measure both angles from the normal, not the mirror surface.
  const angleFromNormal = d => Math.atan2(Math.abs(project(d, tangent)), Math.abs(project(d, normal)));
  near(angleFromNormal(reverse(incoming)), angleFromNormal(outgoing), 'reflection law');
  same(O.reflect(reverse(outgoing), axis), reverse(incoming), 'reverse reflection');
}
for (const axis of angles) {
  for (const delta of [-360, -180, 0, 180, 360]) {
    near(O.quantize(axis + delta), axis, 'mirror periodicity');
  }
  for (let h = 0; h < 360; h += 5) checkLaw(direction(h), axis, O.reflect(direction(h), axis));
}
console.log('✓ 24 mirror axes × 72 headings: normal angles, tangents, reversibility');

function trace(level) {
  const result = O.ray(level), ss = result.segments;
  assert.ok(ss.length > 0 && ss.length <= 12, 'finite bounce budget');
  let total = 0;
  for (const [i, s] of ss.entries()) {
    same(s.p, i ? ss[i - 1].end : level.from, 'segments join');
    assert.ok(s.t > 0 && Number.isFinite(s.t), 'strictly forward finite distance');
    near(distance(s.p, s.end), s.t, 'segment length');
    assert.ok(s.end.x >= -eps && s.end.x <= 1000 + eps && s.end.y >= -eps && s.end.y <= 520 + eps, 'in bounds');
    if (i) {
      const prev = ss[i - 1];
      assert.equal(prev.type, 'mirror');
      checkLaw(prev.d, level.ms[prev.index].a, s.d);
    } else same(s.d, direction(level.heading), 'source direction');
    total += s.t;
  }
  near(total, result.length, 'total path length');
  same(ss.at(-1).end, result.end, 'terminal position');
  assert.equal(result.type, ss.at(-1).type === 'mirror' ? 'loop' : ss.at(-1).type);
  if (result.type === 'sea') {
    const {x, y} = result.end;
    near(Math.min(x, y, 1000 - x, 520 - y), 0, 'ray ends on boundary');
  }
  return result;
}

const empty = {from: point(100, 350), heading: 0, ms: [], rock: [], to: point(900, 45)};
for (const [a, x, y] of [[0, 1000, 350], [90, 100, 520], [180, 0, 350], [270, 100, 0]]) {
  const r = trace({...empty, heading: a});
  assert.equal(r.type, 'sea');
  same(r.end, point(x, y), 'edge hit');
}
const mirror = (x, y, a) => ({x, y, a});
assert.equal(trace({...empty, ms: [mirror(300, 350, 0)]}).type, 'sea', 'parallel ray skips mirror');
assert.equal(trace({...empty, ms: [mirror(300, 402, 90)]}).type, 'boat', 'finite mirror endpoint');
assert.equal(trace({...empty, ms: [mirror(300, 402.1, 90)]}).type, 'sea', 'just beyond endpoint');
const blocked = trace({...empty, to: point(800, 350), rock: [point(550, 350), point(300, 350)]});
assert.equal(blocked.type, 'rock', 'nearest obstacle hides tower');
same(blocked.end, point(254, 350), 'nearest obstacle regardless of array order');
// A zig-zag with one extra mirror beyond the trace budget. No ray returns to the boat.
const zigzag = [];
for (let i = 0; i < 7; i++) {
  const x = 180 + i * 120;
  for (const y of i % 2 ? [210, 350] : [350, 210]) zigzag.push(mirror(x, y, i % 2 ? 45 : 135));
}
const capped = trace({...empty, ms: zigzag});
assert.equal(capped.type, 'loop');
assert.equal(capped.segments.length, 12);
console.log('✓ boundaries, parallel rays, finite mirrors, obstacle priority, 12-segment cap');

function assertReverse(level, forward) {
  const back = trace({...level, from: forward.end, to: level.from,
    heading: heading(reverse(forward.segments.at(-1).d))});
  assert.equal(back.type, 'tower', 'reverse ray reaches original source');
  const hits = r => r.segments.filter(s => s.type === 'mirror');
  const reversed = hits(forward).reverse(), actual = hits(back);
  assert.equal(actual.length, reversed.length);
  actual.forEach((s, i) => {
    assert.equal(s.index, reversed[i].index, 'reversed mirror order');
    same(s.end, reversed[i].end, 'reversed reflection point');
  });
}

// Enumerate all control settings, independent of the starting angle or any in-game hint.
let paths = 0;
function sweep(level) {
  const matches = {tower: [], locked: [], monster: [], star: []};
  for (let k = 0; k < angles.length ** level.ms.length; k++) {
    const values = level.ms.map((_, j) => angles[Math.floor(k / angles.length ** j) % angles.length]);
    const state = {...level, ms: level.ms.map((m, j) => ({...m, a: values[j]}))};
    const result = trace(state);
    paths++;
    if (matches[result.type]) matches[result.type].push(values.join('/'));
    if (result.type === 'tower') {
      assertReverse(state, result);
      if (state.ms.length === 2) {
        const order = result.segments.filter(s => s.type === 'mirror').map(s => s.index);
        assert.deepEqual(order, [0, 1], 'both mirrors required, in order');
      }
    }
  }
  return matches;
}
assert.equal(O.levels.length, 4);
const fog = new Set();
for (let i = 0; i < O.levels.length; i++) {
  for (const variant of i === 3 ? [0, 1, 2] : [0]) {
    const l = O.create(i, variant);
    if (i === 3) {
      assert.equal(l.fog, true);
      fog.add(JSON.stringify([l.from, l.heading, l.to]));
    }
    assert.equal(l.ms.length, i === 2 ? 2 : 1);
    assert.equal(Boolean(l.monster), i === 1);
    const before = paths;
    const open = sweep({...l, monster: null});
    assert.ok(open.tower.length && open.star.length, 'tower and stamp each reachable');
    assert.equal(open.locked.length + open.monster.length, 0);
    const claimed = sweep({...l, star: null, monster: null});
    assert.ok(claimed.tower.length && !claimed.star.length, 'stamp then delivery possible');
    if (l.monster) {
      for (const star of [l.star, null]) {
        const locked = sweep({...l, star});
        assert.equal(locked.tower.length, 0, 'monster blocks all deliveries');
        assert.ok(locked.monster.length, 'monster can be lit');
        assert.deepEqual(locked.locked, (star ? open : claimed).tower, 'exactly the locked rays now deliver');
      }
    }
    if (i === 2) {
      for (const ms of [[], [l.ms[0]], [l.ms[1]]]) {
        assert.equal(sweep({...l, ms, star: null}).tower.length, 0, 'no shortcut even after removing a mirror');
      }
    }
    console.log(`✓ ${l.name} #${variant} · ${paths-before} states · tower ${open.tower.length}, stamp ${open.star.length}` +
      (l.monster ? ' · unlock verified' : i === 2 ? ' · both mirrors mandatory' : ''));
  }
}
assert.equal(fog.size, 3, 'three distinct fog layouts');
assert.deepEqual(O.create(3, 3), O.create(3, 0), 'variant cycle');
console.log(`PASS: ${paths} level states and reverse paths of all successful deliveries`);
