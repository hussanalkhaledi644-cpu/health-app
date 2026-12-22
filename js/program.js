// The training program. Pure data plus a few pure functions, so it can be tested in Node.
// Excluded everywhere: deadlifts, squats and leg work, bent-over rows, good mornings,
// standing barbell pressing, and weighted sit-ups or twists.

// per: 'side' means the set is done on each side. unit: 'sec' means a timed hold. load: false hides the weight box.
export const EXERCISES = {
  bench:      { name: 'Barbell bench press', kit: 'Flat bench', cue: 'Feet flat, shoulder blades pulled back, hips on the bench. Lower to mid-chest under control. Use the safety arms or a spotter.' },
  benchMach:  { name: 'Machine chest press', kit: 'Machine', cue: 'Set the handles level with mid-chest. Keep your back on the pad and stop just short of locking out.' },
  benchDb:    { name: 'Flat dumbbell press', kit: 'Bench, dumbbells', cue: 'Start with the dumbbells on your thighs and roll back with them. Take them from a rack, never from the floor with a rounded back.' },
  incDb:      { name: 'Incline dumbbell press', kit: 'Bench at 30°', cue: 'Bench at about 30 degrees. Press up and slightly in. Lower until you feel a stretch across the upper chest.' },
  incMach:    { name: 'Incline machine press', kit: 'Machine', cue: 'Seat height so the handles start at upper-chest level. Ribs down, back on the pad.' },
  incSmith:   { name: 'Incline Smith machine press', kit: 'Smith machine, bench', cue: 'Bench at 30 degrees, bar to the upper chest. Set the safety stops first.' },
  pec:        { name: 'Pec deck fly', kit: 'Machine', cue: 'Soft elbows. Bring the upper arms together, pause for one second, then open slowly.' },
  fly:        { name: 'Seated cable fly', kit: 'Cable, bench', cue: 'Sit against an upright bench between the cables. Hug a barrel. Do not lean into it.' },
  lowFly:     { name: 'Low-to-high cable fly', kit: 'Cable', cue: 'Pulleys low, light weight, split stance. Sweep up to eye level without leaning back.' },
  latCable:   { name: 'Cable lateral raise', kit: 'Cable', per: 'side', cue: 'Cable behind you, light weight. Lead with the elbow and stop at shoulder height.' },
  latDb:      { name: 'Seated dumbbell lateral raise', kit: 'Bench, dumbbells', cue: 'Sit tall against the pad so you cannot swing. Stop at shoulder height.' },
  latMach:    { name: 'Machine lateral raise', kit: 'Machine', cue: 'Push through the elbows, not the hands. Slow on the way down.' },
  pushdown:   { name: 'Rope triceps pushdown', kit: 'Cable', cue: 'Elbows pinned to your sides. Spread the rope at the bottom.' },
  pushBar:    { name: 'Bar triceps pushdown', kit: 'Cable', cue: 'Stand tall, elbows still, full lockout.' },
  ohExt:      { name: 'Seated overhead cable extension', kit: 'Cable, upright bench', cue: 'Back against an upright bench. Let the elbows bend fully, ribs down, no arching.' },
  triMach:    { name: 'Machine triceps extension', kit: 'Machine', cue: 'Upper arms flat on the pad. Control the stretch.' },
  crossTri:   { name: 'Cross-body cable extension', kit: 'Cable', per: 'side', cue: 'Cable at shoulder height, no handle. Start with your hand near the far shoulder, then straighten the arm down and out to your side.' },
  pulldown:   { name: 'Lat pulldown', kit: 'Cable machine', cue: 'Thighs locked under the pad. Pull the elbows to your back pockets. Do not lean back to move the weight.' },
  pullNeut:   { name: 'Neutral-grip pulldown', kit: 'Cable machine', cue: 'Palms facing each other. Chest up, elbows down in front of you.' },
  pullup:     { name: 'Pull-up', kit: 'Bar or assisted machine', cue: 'Record added weight, or 0 for bodyweight. Use the assisted machine if you cannot reach the lower number. Step down, do not drop.' },
  csRow:      { name: 'Chest-supported machine row', kit: 'Machine', cue: 'Chest stays on the pad for every rep. If it lifts off, the weight is too heavy.' },
  csDbRow:    { name: 'Chest-supported dumbbell row', kit: 'Bench at 30°, dumbbells', cue: 'Lie face down on an incline bench. Row to the hips. The bench carries your spine.' },
  oneRow:     { name: 'Single-arm machine row', kit: 'Machine', per: 'side', cue: 'Chest on the pad, free hand on the frame. No twisting.' },
  onePull:    { name: 'Single-arm lat pulldown', kit: 'Cable', per: 'side', cue: 'Seated or kneeling tall. Drive the elbow to your hip without side-bending.' },
  straight:   { name: 'Straight-arm pulldown', kit: 'Cable', cue: 'Stand tall with soft knees. Sweep the bar to your thighs using your lats. Keep it light.' },
  revPec:     { name: 'Reverse pec deck', kit: 'Machine', cue: 'Chest on the pad. Open wide and pause for one second.' },
  facePull:   { name: 'Seated face pull', kit: 'Cable', cue: 'Rope at eye level. Pull towards your ears and finish with your thumbs pointing back.' },
  rearCable:  { name: 'Cable rear-delt fly', kit: 'Cable', cue: 'Cables crossed at shoulder height, no handles. Arms nearly straight.' },
  shMach:     { name: 'Machine shoulder press', kit: 'Machine', cue: 'Back flat on the pad. Stop when the hands reach ear level if your shoulders complain.' },
  shDb:       { name: 'Seated dumbbell shoulder press', kit: 'Upright bench', cue: 'Bench one notch back from vertical, back on the pad. Kick the dumbbells up with your knees.' },
  incCurl:    { name: 'Incline dumbbell curl', kit: 'Bench at 60°', cue: 'Arms hang behind your body. No swinging.' },
  preacher:   { name: 'Preacher curl', kit: 'Machine or bar', cue: 'Armpits on the pad. Lower slowly until nearly straight.' },
  cableCurl:  { name: 'Cable curl', kit: 'Cable', cue: 'Elbows still, stand tall. If you lean back, drop the weight.' },
  hammer:     { name: 'Seated hammer curl', kit: 'Bench, dumbbells', cue: 'Palms facing in, back on the pad.' },
  ropeCurl:   { name: 'Rope hammer curl', kit: 'Cable', cue: 'Thumbs up, elbows still.' },
  deadbug:    { name: 'Dead bug', kit: 'Mat', per: 'side', load: false, cue: 'Lower back gently pressed to the mat. Reach the opposite arm and leg away while you breathe out.' },
  sidePlank:  { name: 'Side plank', kit: 'Mat', per: 'side', unit: 'sec', load: false, cue: 'Elbow under shoulder, straight line from head to heels. Drop to your knees if your form goes.' },
  pallof:     { name: 'Pallof press', kit: 'Cable', per: 'side', cue: 'Stand side-on to the cable. Press straight out and resist the twist. Light weight.' },
  birddog:    { name: 'Bird dog', kit: 'Mat', per: 'side', load: false, cue: 'Hands and knees. Reach the opposite arm and leg, hold for three seconds, keep the hips level.' },
};

const x = (id, sets, lo, hi, rest, muscle, swaps) => ({ id, sets, lo, hi, rest, muscle, swaps });
const WARM = 'Easy bike or walk, until you are lightly sweating (5 min)';

export const SESSIONS = {
  chest: { name: 'Chest & triceps', short: 'Chest', day: 1,
    warm: [WARM, 'Arm circles and band pull-aparts, 15 each', 'Two lighter sets of your first press'],
    moves: [x('bench',4,6,10,150,'chest',['benchMach','benchDb']), x('incDb',3,8,12,120,'chest',['incMach','incSmith']), x('pec',3,12,15,75,'chest',['fly','lowFly']), x('latCable',3,12,15,30,'side delts',['latDb','latMach']), x('pushdown',3,10,15,60,'triceps',['pushBar','triMach']), x('ohExt',3,10,15,60,'triceps',['triMach','crossTri']), x('deadbug',3,8,12,30,'core',['birddog','pallof'])],
    cardio: 'Incline treadmill walk' },
  back: { name: 'Back & biceps', short: 'Back', day: 2,
    warm: [WARM, 'Shoulder-blade squeezes on the pulldown, 12 light', 'Two lighter sets of pulldowns'],
    moves: [x('pulldown',4,8,12,120,'back',['pullNeut','pullup']), x('csRow',4,8,12,120,'back',['csDbRow','oneRow']), x('onePull',3,10,12,45,'back',['straight','pullNeut']), x('revPec',3,12,15,60,'rear delts',['facePull','rearCable']), x('incCurl',3,8,12,75,'biceps',['preacher','cableCurl']), x('hammer',3,10,12,60,'biceps',['ropeCurl','cableCurl']), x('sidePlank',3,25,40,30,'core',['pallof','deadbug'])],
    cardio: 'Stationary bike' },
  arms: { name: 'Shoulders & arms', short: 'Arms', day: 4,
    warm: [WARM, 'Arm circles and light face pulls, 15 each', 'Two lighter sets of shoulder press'],
    moves: [x('shMach',4,6,10,120,'front delts',['shDb','incMach']), x('latDb',4,12,15,60,'side delts',['latMach','latCable']), x('facePull',3,12,15,60,'rear delts',['revPec','rearCable']), x('preacher',3,8,12,75,'biceps',['incCurl','cableCurl']), x('triMach',3,8,12,75,'triceps',['ohExt','pushBar']), x('cableCurl',3,12,15,60,'biceps',['ropeCurl','hammer']), x('pushBar',3,12,15,60,'triceps',['pushdown','crossTri']), x('pallof',3,10,12,30,'core',['deadbug','sidePlank'])],
    cardio: 'Elliptical trainer' },
  upper: { name: 'Chest & back', short: 'Upper', day: 5,
    warm: [WARM, 'Arm circles and band pull-aparts, 15 each', 'Two lighter sets each of press and pulldown'],
    moves: [x('incMach',4,8,12,120,'chest',['incDb','incSmith']), x('pullup',4,6,10,120,'back',['pullNeut','pulldown']), x('lowFly',3,12,15,75,'chest',['pec','fly']), x('csDbRow',3,10,12,90,'back',['csRow','oneRow']), x('straight',3,12,15,60,'back',['onePull','pullNeut']), x('latMach',3,15,20,60,'side delts',['latCable','latDb']), x('birddog',3,8,10,30,'core',['deadbug','sidePlank'])],
    cardio: 'Incline treadmill walk' },
};
export const ORDER = ['chest', 'back', 'arms', 'upper'];
export const CARDIO_MIN = 25, WARM_MIN = 9, BLOCK_WEEKS = 6;

export const setsFor = (move, light) => light ? Math.max(2, Math.ceil(move.sets * .6)) : move.sets;

// Working time + rest + about 1.5 minutes to change stations.
export function minutes(session, light = false) {
  const s = SESSIONS[session];
  const secs = s.moves.reduce((t, m) => {
    const ex = EXERCISES[m.id], work = (ex.unit === 'sec' ? m.hi : m.hi * 3.2) * (ex.per ? 2 : 1);
    return t + setsFor(m, light) * (work + m.rest) - m.rest + 90;
  }, 0);
  return Math.round(secs / 60 + WARM_MIN + CARDIO_MIN);
}

export function weeklySets() {
  const out = {};
  for (const s of Object.values(SESSIONS)) for (const m of s.moves) out[m.muscle] = (out[m.muscle] || 0) + m.sets;
  return out;
}

// Dates are local 'YYYY-MM-DD' strings. Weeks start on Monday.
export const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate()+n); return iso(d); };
export const monday = s => addDays(s, -((parse(s).getDay()+6) % 7));
export function blockWeek(start, today) {
  const weeks = Math.max(0, Math.round((parse(monday(today)) - parse(monday(start))) / 6048e5));
  return weeks % BLOCK_WEEKS + 1;
}
export const isLight = (start, today) => blockWeek(start, today) === BLOCK_WEEKS;

// Double progression: earn the top of the rep range on every set, then add weight.
export function advice(move, exId, last, light) {
  const ex = EXERCISES[exId], unit = ex.unit === 'sec' ? 'seconds' : 'reps';
  if (light) return ex.load === false ? 'Lighter week: stop well before it gets hard.' : 'Lighter week: same weight, fewer sets, stop well before it gets hard.';
  const rows = (last?.rows || []).filter(r => r.done && r.reps > 0);
  if (!rows.length) return ex.load === false ? `First time here. Aim for ${move.lo} to ${move.hi} clean ${unit}.` : `First time here. Pick a weight that leaves about 2 reps in the tank at ${move.lo} to ${move.hi}.`;
  if (rows.length >= move.sets && rows.every(r => r.reps >= move.hi))
    return ex.load === false ? 'You topped every set. Slow each rep down or hold longer.' : 'You topped every set. Go up by the smallest jump available.';
  if (rows.some(r => r.reps < move.lo) && ex.load !== false) return `Some sets fell under ${move.lo}. Hold the weight, or drop it slightly.`;
  return ex.load === false ? `Try to add ${ex.unit === 'sec' ? 'a few seconds' : 'one rep'} somewhere.` : 'Same weight. Try to add one rep somewhere.';
}
