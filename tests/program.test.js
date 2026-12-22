import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { EXERCISES, SESSIONS, ORDER, minutes, weeklySets, blockWeek, isLight, advice, monday } from '../js/program.js';
import { clean, blank, lastFor } from '../js/store.js';
import { hasFigure, figure } from '../js/figures.js';
import { paletteAt } from '../js/scene.js';

test('every exercise and swap exists, and none is leg work or risky for the back', () => {
  const banned = /deadlift|squat|lunge|leg|calf|good morning|bent|sit-up|crunch|twist|barbell row|t-bar|clean|snatch|hip thrust/i;
  for (const s of Object.values(SESSIONS)) for (const m of s.moves) for (const id of [m.id, ...m.swaps]) { assert.ok(EXERCISES[id], id); assert.doesNotMatch(EXERCISES[id].name, banned); }
});
test('no exercise is offered as a swap for itself', () => { for (const s of Object.values(SESSIONS)) for (const m of s.moves) assert.ok(!m.swaps.includes(m.id)); });
test('four sessions of roughly 90 minutes', () => { assert.equal(ORDER.length, 4); for (const k of ORDER) assert.ok(minutes(k) >= 80 && minutes(k) <= 95, `${k} ${minutes(k)}`); });
test('weekly volume is sensible', () => { const w = weeklySets(); for (const k of ['chest','back','biceps','triceps','side delts']) assert.ok(w[k] >= 10 && w[k] <= 22, `${k} ${w[k]}`); });
test('week six is lighter, then the block restarts', () => { assert.equal(blockWeek('2026-12-22','2026-12-22'), 1); assert.ok(isLight('2026-12-22','2027-01-25')); assert.equal(blockWeek('2026-12-22','2027-02-01'), 1); assert.equal(monday('2026-12-27'), '2026-12-21'); });
test('progression advice', () => {
  const m = SESSIONS.chest.moves[0], rows = (...r) => ({ rows: r.map(reps => ({ kg: 80, reps, done: true })) });
  assert.match(advice(m,'bench',rows(10,10,10,10)), /Go up/); assert.match(advice(m,'bench',rows(10,9,8,8)), /Same weight/); assert.match(advice(m,'bench',rows(8,7,5,5)), /fell under/); assert.match(advice(m,'bench',rows(10,10)), /Same weight/); assert.match(advice(m,'bench',null), /First time/);
});
test('restoring a backup keeps good data and drops bad data', () => {
  assert.equal(clean({}), null); assert.equal(clean(null), null);
  const s = { ...blank(), days: { chest: 1, back: 1, arms: 2, upper: 3 }, weights: [{ date: '2026-01-01', kg: 80 }, { date: '<b>', kg: 1 }], logs: [{ session: 'chest', date: '2026-01-01', started: 1, finished: 2, sets: { 0: { ex: 'bench', rows: [{ kg: '<img>', reps: 8, done: true }] }, 1: { ex: 'constructor', rows: [] } } }, { session: '__proto__', date: '2026-01-01' }] };
  const c = clean(s); assert.equal(c.weights.length, 1); assert.equal(c.logs.length, 1); assert.equal(c.logs[0].sets[0].rows[0].kg, null); assert.equal(c.logs[0].sets[1], undefined); assert.equal(c.days.back, 2); assert.ok(lastFor(c, 'bench'));
});
test('palette is valid all day', () => { for (let h = 0; h <= 24; h += .1) for (const c of Object.values(paletteAt(h).colours)) assert.match(c, /^#[0-9a-f]{6}$/); });
test('offline file list matches the files on disk', () => {
  const sw = fs.readFileSync('sw.js', 'utf8'), list = [...sw.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]).filter(f => f !== './');
  for (const f of list) assert.ok(fs.existsSync(f), f);
  for (const d of ['js','css','icons']) for (const f of fs.readdirSync(d)) assert.ok(list.includes(`${d}/${f}`), f);
});
test('every exercise has a two-frame figure that stays inside its frame', () => {
  for (const id of Object.keys(EXERCISES)) {
    assert.ok(hasFigure(id), id);
    const svg = figure(id, EXERCISES[id].name); assert.equal(svg.match(/<svg/g).length, 2); assert.doesNotMatch(svg, /NaN|undefined/);
    for (const [, d] of svg.matchAll(/ d="M([\d. L-]+)"/g)) for (const pt of d.split('L')) { const [x, y] = pt.trim().split(' ').map(Number); assert.ok(x >= 1 && x <= 159 && y >= 1 && y <= 145, `${id} ${pt}`); }
  }
});
test('the app and its offline worker carry the same version', () => {
  assert.equal(fs.readFileSync('sw.js', 'utf8').match(/swollywoo-(\d+)'/)[1], fs.readFileSync('js/app.js', 'utf8').match(/const VERSION = (\d+)/)[1]);
});
