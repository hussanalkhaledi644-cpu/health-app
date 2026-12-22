// Stick figure diagrams: two frames per exercise, black figure, blue equipment.
// Poses are joint angles, so limbs keep their length: 0 = down, 90 = right, 180 = up, 270 = left.
// Checked against the public domain photos in github.com/yuhonas/free-exercise-db.
const EQ = '#3558d4', PAD = '#a8b7f0', FLOOR = 138;
const U = 22, F = 22, TH = 26, SH = 26, TORSO = 44;
const go = ([x, y], a, l) => [x + l*Math.sin(a*Math.PI/180), y + l*Math.cos(a*Math.PI/180)];
const n = v => +v.toFixed(1);
const ln = (pts, c = '#111', w = 4.500, extra = '') => `<path d="M${pts.map(p => p.map(n).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = ([x, y], r, fill, stroke = 'none', w = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const limb = (p, [a, b, sa = 1, sb = 1], l1, l2) => { const j = go(p, a, l1*sa); return [p, j, go(j, b, l2*sb)]; };
const FAR = 'opacity=".45"';

/* ----- bodies ----- */
function side({ blind, hip, tor = 180, arm, arm2, leg, leg2 }) {
  const sh = go(hip, tor, TORSO), head = go(sh, tor, 13), a = limb(sh, arm, U, F), l = limb(hip, leg, TH, SH), a2 = arm2 && limb(sh, arm2, U, F), l2 = leg2 && limb(hip, leg2, TH, SH);
  const nose = go(head, tor-90, 8), svg = (a2 ? ln(a2, '#111', 4, FAR) : '') + (l2 ? ln(l2, '#111', 4, FAR) : '') + ln([hip, sh, head]) + ln(l) + dot(head, 8, '#111') + (blind ? '' : ln([nose, go(nose, tor-90, 2.500)], '#111', 3.500)) + ln(a);
  return { hip, sh, head, tor, el: a[1], h: a[2], h2: a2?.[2], knee: l[1], foot: l[2], svg };
}
function front({ hip, r, l, sit, legs }) {
  const c = [hip[0], hip[1]-TORSO], R = [c[0]+11, c[1]], L = [c[0]-11, c[1]], m = a => [-a[0], -a[1], a[2] ?? 1, a[3] ?? 1];
  const ar = limb(R, r, U, F), al = limb(L, l ?? m(r), U, F), head = [c[0], c[1]-13];
  const k = legs ?? (sit ? [[14, 8], [15, FLOOR-hip[1]]] : [[8, 26], [10, 52]]);
  const leg = s => ln([[hip[0]+s*5, hip[1]], ...k.map(([x, y]) => [hip[0]+s*x, hip[1]+y])]);
  return { hip, c, R, L, head, h: ar[2], h2: al[2], el: ar[1], svg: leg(1) + leg(-1) + ln([hip, head]) + ln([[hip[0]-5, hip[1]], [hip[0]+5, hip[1]]]) + ln([L, R]) + dot(head, 8, '#111') + ln(ar) + ln(al) };
}
function above({ r, l }) {
  const c = [80, 92], R = [94, 92], L = [66, 92], ar = limb(R, r, U, F), al = limb(L, l ?? [-r[0], -r[1]], U, F);
  return { c, R, L, h: ar[2], h2: al[2], el: ar[1], el2: al[1], svg: ln(ar) + ln(al) + ln([L, R], '#111', 9) + dot(c, 9, '#111') + ln([[80, 83], [80, 79.5]], '#111', 4) };
}

/* ----- equipment ----- */
const floor = `<path d="M6 ${FLOOR+3}H154" stroke="#cbbfa8" stroke-width="2" stroke-linecap="round"/>`;
const plate = p => dot(p, 13, 'none', EQ, 4.500) + dot(p, 3.500, EQ);           // barbell seen from the end
const bell = p => dot(p, 6.500, EQ) + dot(p, 2, '#fff');                        // dumbbell seen from the end
const bellAt = (p, a) => ln([go(p, a, -7), go(p, a, 7)], EQ, 3) + ln([go(go(p, a, 7), a+90, -4), go(go(p, a, 7), a+90, 4)], EQ, 5) + ln([go(go(p, a, -7), a+90, -4), go(go(p, a, -7), a+90, 4)], EQ, 5);
const cable = (from, to) => ln([from, to], EQ, 1.800) + dot(from, 4.500, '#fff', EQ, 3);
const tower = (x, y) => ln([[x, y], [x, FLOOR]], PAD, 5);
const grip = (p, a = 0, l = 6) => ln([go(p, a, l), go(p, a, -l)], EQ, 5);
const legsOf = xs => xs.map(x => ln([[x, FLOOR], [x, 120]], PAD, 4)).join('');
const flat = J => legsOf([48, 92]) + ln([[36, J.hip[1]+7], [J.hip[0]+6, J.hip[1]+7]], PAD, 8);
// Seat with an optional back pad that follows the torso.
const seat = (J, back = true) => { const b = d => go(go(J.hip, J.tor+90, 8), J.tor, d); return ln([[J.hip[0]+6, FLOOR], [J.hip[0]+6, J.hip[1]+8]], PAD, 4) + ln([[J.hip[0]-4, J.hip[1]+8], [J.hip[0]+20, J.hip[1]+8]], PAD, 7) + (back ? ln([b(2), b(54)], PAD, 7) : ''); };
const stool = (J, back = true) => ln([[J.hip[0], FLOOR], [J.hip[0], J.hip[1]+8]], PAD, 4) + ln([[J.hip[0]-12, J.hip[1]+7], [J.hip[0]+12, J.hip[1]+7]], PAD, 7) + (back ? ln([[J.c[0], J.c[1]+2], [J.c[0], J.hip[1]-4]], PAD, 24, 'opacity=".7"') : '');

/* ----- shared poses ----- */
const SIT = { hip: [56, 112], leg: [90, 0] }, STAND = { hip: [60, 86], leg: [4, 0] }, LIE = { hip: [95, 106], tor: 270, leg: [80, 0] }, INC = { hip: [88, 112], tor: 240, leg: [88, 0] }, FSIT = { hip: [80, 110], sit: true }, FST = { hip: [80, 86] };
const S = (base, a, b, draw) => [side({ ...base, ...a }), side({ ...base, ...b })].map((J, i) => draw(J, i));
const Fr = (base, a, b, draw) => [front({ ...base, ...a }), front({ ...base, ...b })].map((J, i) => draw(J, i));
const Ab = (a, b, draw) => [above(a), above(b)].map((J, i) => draw(J, i));
const row = (base, one) => S({ ...SIT, hip: [50, 112], ...(one ? { arm2: [62, 95] } : {}), ...base }, { arm: [66, 66] }, { arm: [-40, 92] }, J => seat(J, false) + ln([[J.sh[0]+9, J.sh[1]+4], [J.sh[0]+9, J.sh[1]+26]], PAD, 8) + ln([[J.sh[0]+11, J.sh[1]+20], [112, FLOOR]], PAD, 4) + (one ? ln([[J.sh[0]+11, J.sh[1]+16], J.h2], PAD, 4) + grip(J.h2, 0, 5) : '') + ln([[73, 20], J.h], EQ, 3) + dot([73, 20], 4, EQ) + J.svg + grip(J.h));
const pulldownSide = (one) => S({ ...SIT, tor: 184, ...(one ? { arm2: [20, 50] } : {}) }, { arm: [155, 165] }, { arm: [8, 160] }, J => tower(142, 10) + ln([[J.h[0], 9], [142, 9]], PAD, 5) + seat(J, false) + ln([[70, 101], [84, 101]], PAD, 7) + J.svg + cable([J.h[0], 9], J.h) + grip(J.h, one ? 90 : 0, 5));
const down = tool => S(STAND, { arm: [2, 115] }, { arm: [2, 8] }, J => tower(142, 12) + ln([[96, 12], [142, 12]], PAD, 5) + J.svg + cable([96, 12], J.h) + tool(J.h));
const lowCurl = tool => S(STAND, { arm: [0, 12] }, { arm: [4, 145] }, J => tower(142, 40) + J.svg + cable([136, 130], J.h) + tool(J.h));
const rope = p => ln([go(p, 0, 7), go(p, 180, 5)], EQ, 4) + dot(go(p, 0, 7), 3, EQ);
const bar = p => dot(p, 5, EQ);
const press = (tool, extra = () => '') => S(LIE, { arm: [60, 180] }, { arm: [180, 180] }, J => flat(J) + extra(J) + J.svg + tool(J.h));
const incline = (top, tool, extra = () => '') => S(INC, { arm: [40, 180] }, { arm: top }, J => seat(J) + extra(J) + J.svg + tool(J.h));
const overhead = (tool, extra) => Fr(FSIT, { r: [62, 180] }, { r: [160, 184] }, J => stool(J) + extra(J) + J.svg + tool(J.h) + tool(J.h2));

const DRAW = {
  bench: ['Lower to mid-chest', 'Press up', () => press(plate, () => ln([[30, FLOOR], [30, 62]], PAD, 5))],
  benchDb: ['Lower beside chest', 'Press up', () => press(bell)],
  benchMach: ['Handles at mid-chest', 'Push forward', () => S(SIT, { arm: [-28, 92] }, { arm: [66, 66] }, J => seat(J) + ln([[81, 16], J.h], EQ, 3) + dot([81, 16], 4, EQ) + J.svg + grip(J.h))],
  incDb: ['Lower to upper chest', 'Press up', () => incline([178, 182], bell)],
  incMach: ['Handles at upper chest', 'Press up', () => incline([160, 160], p => grip(p, 90), J => ln([[132, 74], J.h], EQ, 3) + dot([132, 74], 4, EQ) + ln([[132, 80], [132, FLOOR]], PAD, 5))],
  incSmith: ['Lower to upper chest', 'Press up the rails', () => incline([161, 161], plate, J => ln([[J.sh[0]+14.3, FLOOR], [J.sh[0]+14.3, 14]], PAD, 5))],
  pec: ['Open, elbows soft', 'Squeeze together', () => Ab({ r: [97, 125] }, { r: [160, 238] }, J => ln([[62, 107], [98, 107]], PAD, 9) + ln([[108, 116], J.h], EQ, 2.500) + ln([[52, 116], J.h2], EQ, 2.500) + J.svg + grip(J.h, 180, 5) + grip(J.h2, 180, 5)), 1],
  fly: ['Open wide', 'Hug a barrel', () => Ab({ r: [97, 118] }, { r: [160, 238] }, J => ln([[62, 107], [98, 107]], PAD, 9) + J.svg + cable([150, 122], J.h) + cable([10, 122], J.h2) + bar(J.h) + bar(J.h2)), 1],
  lowFly: ['Hands low and wide', 'Sweep up to eye level', () => Fr(FST, { r: [35, 28] }, { r: [60, 222, .7] }, J => tower(152, 50) + tower(8, 50) + J.svg + cable([146, 130], J.h) + cable([14, 130], J.h2) + bar(J.h) + bar(J.h2))],
  latCable: ['Hand by your side', 'Raise to shoulder height', () => Fr(FST, { r: [10, 6], l: [-38, 48] }, { r: [84, 90], l: [-38, 48] }, J => tower(14, 60) + cable([20, 130], J.h) + J.svg + bar(J.h))],
  latDb: ['Hands by your sides', 'Raise to shoulder height', () => Fr(FSIT, { r: [16, 8] }, { r: [84, 90] }, J => stool(J) + J.svg + bell(J.h) + bell(J.h2))],
  latMach: ['Elbows on the pads', 'Lift with the elbows', () => Fr(FSIT, { r: [14, 90, 1, .35] }, { r: [86, 90, 1, .35] }, J => stool(J) + J.svg + [[J.el, J.R, 1], [[160-J.el[0], J.el[1]], J.L, -1]].map(([e, s, k]) => { const o = [s[0]+k*7, s[1]-4], d = Math.atan2(e[0]-s[0], e[1]-s[1])*180/Math.PI; return ln([go(go(e, d+k*90, 7), d, -7), go(go(e, d+k*90, 7), d, 5)], EQ, 6); }).join(''))],
  pushdown: ['Elbows at your sides', 'Push down, spread rope', () => down(rope)],
  pushBar: ['Elbows at your sides', 'Push down straight', () => down(bar)],
  ohExt: ['Hands behind head', 'Straighten up', () => S({ ...SIT, hip: [70, 112] }, { arm: [168, 305] }, { arm: [170, 176] }, J => tower(12, 60) + seat(J) + J.svg + cable([18, 62], J.h) + rope(J.h))],
  triMach: ['Elbows on pad, bent', 'Straighten arms', () => S(SIT, { arm: [72, 176] }, { arm: [72, 68] }, J => seat(J) + ln([go(J.sh, 72, 6), J.el].map(p => [p[0]+1, p[1]+7]), PAD, 7) + ln([[J.el[0]+1, J.el[1]+9], [J.el[0]+1, FLOOR]], PAD, 4) + J.svg + grip(J.h, i90(J)))],
  crossTri: ['Hand at far shoulder', 'Straighten down and out', () => Fr(FST, { r: [12, 246], l: [-38, 48] }, { r: [14, 22], l: [-38, 48] }, J => tower(10, 40) + J.svg + cable([16, 42], J.h) + bar(J.h))],
  pulldown: ['Reach up', 'Pull to upper chest', () => Fr(FSIT, { r: [150, 160] }, { r: [30, 160] }, J => stool(J, false) + ln([[58, 101], [102, 101]], PAD, 7) + cable([80, 8], [80, J.h[1]]) + J.svg + ln([[J.h2[0]-9, J.h2[1]+4], [J.h2[0]-3, J.h2[1]], [J.h[0]+3, J.h[1]], [J.h[0]+9, J.h[1]+4]], EQ, 4))],
  pullNeut: ['Reach up', 'Elbows down, to chest', () => pulldownSide(false)],
  onePull: ['Reach up', 'Drive elbow to hip', () => pulldownSide(true)],
  pullup: ['Hang, arms long', 'Chin over the bar', () => [[112, [150, 160]], [74, [30, 160]]].map(([y, r]) => { const J = front({ hip: [80, y], r, legs: [[7, 22], [4, 30]] }); return ln([[18, 27.500], [18, FLOOR]], PAD, 5) + ln([[142, 27.500], [142, FLOOR]], PAD, 5) + J.svg + ln([[18, J.h[1]], [142, J.h[1]]], EQ, 5); })],
  csRow: ['Reach, chest on pad', 'Pull elbows back', () => row({})],
  oneRow: ['One arm reaches', 'Pull that elbow back', () => row({}, true)],
  csDbRow: ['Lie on bench, arms hang', 'Row to your hips', () => S({ hip: [58, 98], tor: 120, leg: [-52, -36] }, { arm: [0, 0] }, { arm: [-72, 0] }, J => { const p = d => go(go(J.hip, 30, 8), 120, d); return ln([p(28), [p(28)[0], FLOOR]], PAD, 4) + ln([p(2), p(50)], PAD, 7) + J.svg + bell(J.h); })],
  straight: ['Arms up in front', 'Sweep to your thighs', () => S({ ...STAND, tor: 172 }, { arm: [112, 108] }, { arm: [10, 16] }, J => tower(144, 12) + J.svg + cable([138, 14], J.h) + bar(J.h))],
  revPec: ['Arms forward', 'Open wide', () => Ab({ r: [174, 184] }, { r: [96, 102] }, J => ln([[68, 73], [92, 73]], PAD, 9) + ln([[88, 30], J.h], EQ, 2.500) + ln([[72, 30], J.h2], EQ, 2.500) + J.svg + grip(J.h, 180, 5) + grip(J.h2, 180, 5)), 1],
  rearCable: ['Arms forward, crossed', 'Open wide', () => Ab({ r: [185, 196] }, { r: [98, 96] }, J => J.svg + cable([14, 22], J.h) + cable([146, 22], J.h2) + bar(J.h) + bar(J.h2)), 1],
  facePull: ['Reach, rope at eye level', 'Pull to ears, elbows high', () => Ab({ r: [192, 194] }, { r: [96, 212] }, J => J.svg + cable([80, 16], [80, Math.min(J.h[1]-7, 60)]) + ln([J.h, [80, Math.min(J.h[1]-7, 60)], J.h2], EQ, 4) + bar(J.h) + bar(J.h2)), 1],
  shMach: ['Hands at ear level', 'Press overhead', () => overhead(p => grip(p, 90), J => ln([[132, 112], [136, 60], J.h], EQ, 3) + ln([[28, 112], [24, 60], J.h2], EQ, 3))],
  shDb: ['Hands at ear level', 'Press overhead', () => overhead(p => bellAt(p, 90), () => '')],
  incCurl: ['Arms hang straight', 'Curl, elbows still', () => S({ hip: [84, 112], tor: 212, leg: [88, 0] }, { arm: [0, 2] }, { arm: [4, 148] }, J => seat(J) + J.svg + bell(J.h))],
  preacher: ['Arms long on pad', 'Curl up', () => S({ ...SIT, tor: 172 }, { arm: [48, 54] }, { arm: [48, 168] }, J => { const a = go(J.sh, 48, 5), o = p => [p[0]-5, p[1]+6]; return seat(J, false) + ln([o(a), o(go(J.el, 48, 4))], PAD, 8) + ln([o(J.el), [J.el[0]-2, FLOOR]], PAD, 4) + J.svg + bar(J.h) + dot(J.h, 9, 'none', EQ, 3); })],
  cableCurl: ['Arms long', 'Curl, elbows still', () => lowCurl(bar)],
  ropeCurl: ['Arms long, thumbs up', 'Curl, elbows still', () => lowCurl(rope)],
  hammer: ['Palms facing in', 'Curl, thumbs up', () => S(SIT, { arm: [0, 4] }, { arm: [4, 142] }, J => seat(J) + J.svg + bellAt(J.h, J.h[1] > J.el[1] ? 94 : 52))],
  deadbug: ['Arms and knees up', 'Reach opposite arm and leg', () => S({ hip: [98, 126], tor: 270, arm: [180, 180], leg2: [180, 90] }, { leg: [180, 90], arm2: [180, 180] }, { arm: [262, 262], arm2: [180, 180], leg: [97, 97] }, J => ln([[10, 136], [150, 136]], PAD, 6) + J.svg)],
  sidePlank: ['Elbow under shoulder', 'Lift hips and hold', () => [[[84, 128], 249, 86], [[82.500, 119], 255, 74]].map(([hip, tor, leg]) => { const J = side({ blind: true, hip, tor, arm: [0, 275, 1, .5], leg: [leg, leg] }), e = go(J.sh, 128, 17); return ln([[8, 138], [152, 138]], PAD, 6) + ln([J.sh, e, go(J.hip, 180, 3)], '#111', 4, FAR) + J.svg; })],
  pallof: ['Hands at your chest', 'Press straight out', () => Ab({ r: [140, 262] }, { r: [198.500, 198.500] }, J => J.svg + cable([10, 56], [80, J.h[1]]) + bar([80, J.h[1]])), 1],
  birddog: ['Hands and knees', 'Reach opposite arm and leg', () => S({ hip: [62, 110], tor: 101 }, { arm: [0, 0, .8, .7], arm2: [6, 6, .8, .7], leg: [0, -90], leg2: [-6, -90] }, { arm: [98, 98], arm2: [0, 0, .8, .7], leg: [0, -90], leg2: [-97, -97] }, J => ln([[8, 138], [152, 138]], PAD, 6) + J.svg)],
};
function i90(J) { return Math.atan2(J.h[0]-J.el[0], J.h[1]-J.el[1])*180/Math.PI + 90; }

export const hasFigure = id => Object.hasOwn(DRAW, id);
export function figure(id, name) {
  const [a, b, make, top] = DRAW[id], frames = make();
  return `<figure class="fig" role="img" aria-label="${name}. First: ${a}. Then: ${b}.">${frames.map((f, i) => `<div><svg viewBox="0 ${top ? 8 : 0} 160 ${top ? 124 : 146}" aria-hidden="true">${top ? '' : floor}${f}</svg><p><b>${i+1}</b> ${i ? b : a}</p></div>`).join('')}${top ? '<figcaption>Seen from above</figcaption>' : ''}</figure>`;
}
