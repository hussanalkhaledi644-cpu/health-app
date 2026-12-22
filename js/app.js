import { EXERCISES as EX, SESSIONS, ORDER, CARDIO_MIN, BLOCK_WEEKS, setsFor, minutes, iso, parse, addDays, monday, blockWeek, isLight, advice, weeklySets } from './program.js';
import { load, save, clean, lastFor } from './store.js';
import { figure } from './figures.js';
import { sceneSVG, coachSVG, applyTime, partOfDay } from './scene.js';

const VERSION = 7; // keep in step with sw.js
const $ = s => document.querySelector(s), view = $('#view');
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
let state = load(), tab = 'today', open = new Set(), preview = null, rest = null, lift = null, finished = null, audio = null, lock = null;

const today = () => iso(new Date());
const clock = () => { const d = new Date(); return d.getHours() + d.getMinutes()/60; };
const hourNow = () => preview ?? clock();
const nice = s => parse(s).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
const persist = () => { if (!save(state)) toast('This phone is not letting the app save. Turn off Private Browsing.'); };
const kg = n => `${+n.toFixed(2)} kg`;
const cross = c => `<svg viewBox="0 0 26 26" aria-hidden="true"><path class="${c}" d="M6 6l14 14M20 6L6 20" ${c==='o'?'visibility="hidden"':''}/>${c==='o'?'<circle class="o" cx="13" cy="13" r="8.500"/>':''}</svg>`;
const tick = '<span class="box"><svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21"/></svg></span>';
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- schedule ---------- */
function week() {
  const t = today(), start = monday(t);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i), dow = parse(date).getDay();
    return { date, dow, session: ORDER.find(k => state.days[k] === dow), done: state.logs.some(l => l.date === date), now: date === t };
  });
}
const doneThisWeek = () => new Set(state.logs.filter(l => l.date >= monday(today())).map(l => l.session));
function nextUp() {
  const t = today(), done = doneThisWeek(), dow = parse(t).getDay();
  const todays = ORDER.find(k => state.days[k] === dow);
  if (todays && !done.has(todays)) return { key: todays, when: 'today' };
  const trainedToday = state.logs.some(l => l.date === t);
  const missed = week().find(d => d.date < t && d.date >= state.start && d.session && !done.has(d.session));
  if (missed && !trainedToday) return { key: missed.session, when: 'missed', day: DAYS[missed.dow] };
  for (let i = 1; i < 8; i++) {
    const date = addDays(t, i), key = ORDER.find(k => state.days[k] === parse(date).getDay());
    if (key && !(date <= addDays(monday(t), 6) && done.has(key))) return { key, when: 'later', trainedToday, day: i === 1 ? 'tomorrow' : DAYS[parse(date).getDay()] };
  }
  return { key: ORDER[0], when: 'later', trainedToday, day: 'next week' };
}

/* ---------- views ---------- */
function line(n) {
  if (state.active) return 'You left a session half finished. It noticed.';
  if (n.trainedToday) return 'You showed up. That was the hard bit. Go eat some protein.';
  if (n.when === 'missed') return `${n.day} got away from us. It happens. Go today.`;
  if (n.when === 'later') return 'Rest day. Do nothing, but do it on purpose.';
  return { morning: 'Morning. Nobody feels ready. Go anyway.', afternoon: 'Good time to lift. The bench queue disagrees.', evening: 'Long day? The weights do not need you to be cheerful.', night: 'It is late. Train if you want. Sleep counts too.' }[partOfDay(hourNow())];
}
const knit = () => `<ul class="knit" aria-label="This week">${week().map(d => {
  const label = `${DAYS[d.dow]}: ${d.session ? SESSIONS[d.session].name : 'rest'}${d.done ? ', trained' : ''}${d.now ? ', today' : ''}`;
  return `<li class="${d.session ? 'on' : ''} ${d.now ? 'now' : ''}" aria-label="${label}">${DAYS[d.dow].slice(0,3)}${d.done ? cross('x') : d.session ? cross('o') : '<svg viewBox="0 0 26 26" aria-hidden="true"></svg>'}</li>`;
}).join('')}</ul>`;
const pick = (k, i) => state.swaps[`${k}.${i}`] || SESSIONS[k].moves[i].id;
const range = (m, id) => `${m.lo}–${m.hi}${EX[id].unit === 'sec' ? ' sec' : ''}`;
const moveList = (k, light) => `<ul class="plain moves">${SESSIONS[k].moves.map((m, i) => `<li><span>${EX[pick(k,i)].name}</span><span>${setsFor(m, light)} × ${range(m, pick(k,i))}</span></li>`).join('')}<li><span>${SESSIONS[k].cardio}</span><span>${CARDIO_MIN} min</span></li></ul>`;

function viewToday() {
  const n = nextUp(), light = isLight(state.start, today()), done = doneThisWeek().size;
  const key = state.active ? state.active.session : n.key, s = SESSIONS[key];
  const title = state.active ? 'In progress' : n.when === 'today' ? 'Today' : n.when === 'missed' ? `From ${n.day}` : `Next up, ${n.day}`;
  const mood = n.trainedToday ? 'done' : n.when === 'later' ? 'rest' : 'train';
  const useLight = state.active ? state.active.light : light;
  return `<div class="hero"><div class="head"><h1>Swollywoo</h1><p>${nice(today())}</p></div><div class="coach">${coachSVG(mood)}</div><p class="say">${line(n)}</p></div>
  <section class="card"><div><p class="meta">${title}</p><h2>${s.name}</h2><p class="meta">About ${minutes(key, useLight)} minutes, ${s.moves.length} exercises, then cardio</p></div>
    <button class="btn ${n.when === 'later' && !state.active ? '' : 'main'}" data-act="start" data-k="${key}">${state.active ? 'Keep going' : n.when === 'later' ? 'Do it today instead' : 'Start session'}</button>
    <details data-id="list" ${open.has('list') ? 'open' : ''}><summary>What’s in it</summary>${moveList(key, useLight)}</details></section>
  <section class="card"><div class="row"><h2>This week</h2><p class="meta">${done} of 4 done</p></div>${knit()}
    <p class="meta">${light ? 'Lighter week. Fewer sets, same weights. Let your joints catch up.' : `Week ${blockWeek(state.start, today())} of ${BLOCK_WEEKS}. Week ${BLOCK_WEEKS} is a lighter one.`}</p></section>`;
}

function setRows(i, m, entry, last) {
  const ex = EX[entry.ex], timed = ex.unit === 'sec';
  return entry.rows.map((r, j) => {
    const l = last?.rows[j]?.done ? last.rows[j] : null;
    const input = (f, unit, ph, mode) => `<label><input data-i="${i}" data-j="${j}" data-f="${f}" inputmode="${mode}" autocomplete="off" value="${r[f] ?? ''}" placeholder="${ph ?? ''}" aria-label="${ex.name}, set ${j+1}, ${unit}"><span>${unit}</span></label>`;
    return `<div class="set ${ex.load === false ? 'noload' : ''}"><b>${j+1}</b>${ex.load === false ? '' : input('kg', 'kg', l?.kg, 'decimal')}${input('reps', timed ? 'sec' : 'reps', l?.reps ?? `${m.lo}–${m.hi}`, 'numeric')}<button class="check" data-act="set" data-i="${i}" data-j="${j}" aria-pressed="${r.done}" aria-label="Set ${j+1} done">${tick}</button></div>`;
  }).join('');
}
function progress(a) {
  const rows = Object.values(a.sets).flatMap(s => s.rows);
  return { done: rows.filter(r => r.done).length, all: rows.length };
}
function moveCard(i) {
  const a = state.active, s = SESSIONS[a.session], m = s.moves[i], e = a.sets[i], ex = EX[e.ex], last = lastFor(state, e.ex);
  const all = e.rows.every(r => r.done), id = 'how' + i;
  const options = [m.id, ...m.swaps].filter(o => o !== e.ex);
  return `<section class="card ${all ? 'finished' : ''}" id="m${i}"><div><h2>${ex.name}</h2><p class="meta">${e.rows.length} sets of ${range(m, e.ex)}${ex.per ? ' each side' : ''}, rest ${m.rest} sec. ${ex.kit}.</p></div>
    <p class="hint">${advice(m, e.ex, last, a.light)}</p>
    <div>${setRows(i, m, e, last)}</div>
    <details data-id="${id}" ${open.has(id) ? 'open' : ''}><summary>Show me how, or swap it</summary><div class="swaps">${figure(e.ex, ex.name)}<p>${ex.cue}</p><p class="meta">Machine taken? These are back-friendly too:</p>${options.map(o => `<button class="btn" data-act="swap" data-i="${i}" data-o="${o}">${EX[o].name}</button>`).join('')}</div></details></section>`;
}
function viewSession() {
  const a = state.active, s = SESSIONS[a.session], p = progress(a);
  return `<div class="top"><h1>${s.name}</h1><button class="btn small" data-act="tab" data-t="today">Close</button></div>
  <div><div class="bar" role="progressbar" aria-label="Sets done" aria-valuemin="0" aria-valuemax="${p.all}" aria-valuenow="${p.done}"><i style="width:${p.done/p.all*100}%"></i></div></div>
  <section class="card"><div class="row"><h2>Warm up</h2><p class="meta" id="elapsed"></p></div><div>${s.warm.map((w, i) => `<button class="check" data-act="warm" data-i="${i}" aria-pressed="${a.warm[i]}">${tick}<span>${w}</span></button>`).join('')}</div></section>
  ${s.moves.map((_, i) => moveCard(i)).join('')}
  <section class="card"><h2>Cardio</h2><button class="check" data-act="cardio" aria-pressed="${a.cardio}">${tick}<span>${s.cardio}, ${CARDIO_MIN} minutes. You should be able to talk, but not sing.</span></button></section>
  <button class="btn main" data-act="finish">Finish session</button>
  <button class="btn" data-act="discard">Throw this session away</button>`;
}
function viewDone() {
  const l = finished, p = progress(l), vol = Object.entries(l.sets).reduce((t, [, s]) => t + s.rows.reduce((u, r) => u + (r.done && r.kg && r.reps ? r.kg*r.reps*(EX[s.ex].per ? 2 : 1) : 0), 0), 0);
  return `<div class="hero"><div class="head"><h1>That’s a wrap</h1><p>${SESSIONS[l.session].name}</p></div><div class="coach">${coachSVG('done')}</div><p class="say">Look at you. Voluntarily tired.</p></div>
  <section class="card"><div class="stats"><div><b class="num">${Math.max(1, Math.round((l.finished-l.started)/6e4))}</b><span>minutes</span></div><div><b class="num">${p.done}/${p.all}</b><span>sets</span></div><div><b class="num">${Math.round(vol).toLocaleString('en-AU')}</b><span>kg lifted in total</span></div></div>${knit()}<button class="btn main" data-act="tab" data-t="today">Done</button></section>`;
}

function viewPlan() {
  const w = state.weights.at(-1)?.kg, sets = weeklySets();
  const order = [...ORDER].sort((a, b) => (state.days[a]+6)%7 - (state.days[b]+6)%7);
  const d = (id, title, body) => `<details data-id="${id}" ${open.has(id) ? 'open' : ''}><summary>${title}</summary><div class="prose">${body}</div></details>`;
  return `<div class="head"><h1>Your plan</h1><p>Four days, upper body only</p></div>
  ${order.map(k => `<section class="card"><div class="row"><h2>${SESSIONS[k].name}</h2><select data-act="day" data-k="${k}" aria-label="Day for ${SESSIONS[k].name}">${[1,2,3,4,5,6,0].map(n => `<option value="${n}" ${state.days[k]===n?'selected':''}>${DAYS[n]}</option>`).join('')}</select></div>
    <p class="meta">About ${minutes(k)} minutes with warm-up and cardio</p>
    <details data-id="p${k}" ${open.has('p'+k) ? 'open' : ''}><summary>Exercises</summary>${moveList(k, false)}<button class="btn" data-act="start" data-k="${k}">${state.active ? 'Return to current session' : 'Start this one now'}</button></details></section>`).join('')}
  <section class="card"><h2>How it works</h2>
  ${d('i1','Getting stronger while dieting',`<p>Stay in the rep range and stop each set with 1 to 3 good reps left. When every set reaches the top number, add the smallest weight jump next time.</p><p>Keep the weights heavy while you lose fat. Swapping to light weights gives your body less reason to keep muscle.</p><p>Every sixth week drops to about 60% of the sets.</p><p>Weekly sets: chest ${sets.chest}, back ${sets.back}, side shoulders ${sets['side delts']}, rear shoulders ${sets['rear delts']}, biceps ${sets.biceps}, triceps ${sets.triceps}.</p>`)}
  ${d('i2','Losing fat, keeping muscle',`<p>Aim to lose about 0.5 to 1% of your body weight a week${w ? `, which is ${(w*.005).toFixed(1)} to ${(w*.01).toFixed(1)} kg for you now` : ''}. A large energy deficit makes it harder to hold muscle.</p><p>Protein: ${w ? `about ${Math.round(w*1.9)} to ${Math.round(w*2.4)} g a day at your current weight` : 'about 1.9 to 2.4 g per kg of body weight a day. Log your weight under Progress and this will do the sum'}. Get individual advice first if you have kidney disease.</p><p>Sleep 7 to 9 hours.</p>`)}
  ${d('i3','Looking after your back',`<p>Left out on purpose: deadlifts of any kind, squats, bent-over rows, good mornings, standing barbell presses, and weighted sit-ups or twists. Rows are chest-supported and presses are done against a pad. No exercise is completely risk free.</p><p>Lift dumbbells from the rack, not the floor. Racking plates counts as lifting too, so keep them close and hinge at the hips.</p><p><b>Stop and get medical care</b> if back pain travels down a leg or does not settle. Go to an emergency department for numbness around the groin or buttocks, new trouble with your bladder or bowels, or new leg weakness.</p>`)}
  ${d('i4','What skipping legs means',`<p>The plan covers strength work on at least two days, and its cardio adds ${CARDIO_MIN*4} minutes a week. Australian guidelines suggest 30 minutes or more of moderate to vigorous activity on most days, so add walks on days off.</p><p>Your legs, glutes and hips are not being strengthened. If you ever want them back, seated leg press, leg curl and leg extension machines avoid holding a bar on your back.</p>`)}
  ${d('i5','Sources',`<ul><li><a href="https://www.health.gov.au/resources/publications/australian-24-hour-movement-guidelines-for-adults-18-to-64-years-and-older-adults-65years" target="_blank" rel="noopener">Australian 24-hour movement guidelines for adults</a>, Department of Health, 2026</li><li><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8884877" target="_blank" rel="noopener">Training volume and muscle growth in trained lifters</a>, systematic review, 2022</li><li><a href="https://pubmed.ncbi.nlm.nih.gov/36334240/" target="_blank" rel="noopener">How close to failure to train</a>, Refalo and colleagues, Sports Medicine, 2023</li><li><a href="https://portal.fis.tum.de/en/publications/energy-deficiency-impairs-resistance-training-gains-in-lean-mass-/" target="_blank" rel="noopener">Energy deficit and lean mass</a>, Murphy and Koehler, 2022</li><li>Protein while dieting in trained people: Refalo and colleagues, 2025</li><li>Rate of weight loss: Helms and colleagues, Journal of the International Society of Sports Nutrition, 2014</li></ul><p class="meta">General information for a healthy adult, not personal medical advice.</p>`)}
  </section>`;
}

function chart(ws) {
  const W = 330, H = 150, L = 34, B = 22, T = 14, R = 12, t = ws.map(w => +parse(w.date)), v = ws.map(w => w.kg);
  let lo = Math.floor(Math.min(...v) - .5), hi = Math.ceil(Math.max(...v) + .5);
  const X = i => L + (t[i]-t[0]) / (t.at(-1)-t[0]) * (W-L-R), Y = k => T + (hi-k)/(hi-lo)*(H-T-B), mid = (lo+hi)/2;
  const day = s => parse(s).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' });
  chart.pts = ws.map((w, i) => ({ x: X(i)/W, y: Y(w.kg), text: `${kg(w.kg)}, ${day(w.date)}` }));
  return `<div class="chart" id="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Body weight from ${kg(v[0])} to ${kg(v.at(-1))}">${[lo,mid,hi].map(k => `<path class="grid" d="M${L} ${Y(k)}H${W-R}"/><text x="${L-7}" y="${Y(k)+4}" text-anchor="end">${k}</text>`).join('')}
  <path class="ln" d="${ws.map((w,i) => `${i?'L':'M'}${X(i).toFixed(1)} ${Y(w.kg).toFixed(1)}`).join('')}"/><circle class="dot" id="cdot" cx="${X(ws.length-1)}" cy="${Y(v.at(-1))}" r="5"/>
  <text x="${L}" y="${H-3}">${day(ws[0].date)}</text><text x="${W-R}" y="${H-3}" text-anchor="end">${day(ws.at(-1).date)}</text></svg><div class="tip" hidden></div></div>`;
}
const best = s => s.rows.filter(r => r.done && r.reps).sort((a, b) => (b.kg||0)-(a.kg||0) || b.reps-a.reps)[0];
function viewProgress() {
  const ws = state.weights, used = {};
  state.logs.forEach(l => Object.values(l.sets).forEach(s => { const b = best(s); if (b) (used[s.ex] ??= []).push({ date: l.date, b }); }));
  const ids = Object.keys(used).sort((a, b) => EX[a].name.localeCompare(EX[b].name)); if (!ids.includes(lift)) lift = ids[0];
  const fmt = (b, id) => `${b.kg !== null && EX[id].load !== false ? kg(b.kg) + ' × ' : ''}${b.reps}${EX[id].unit === 'sec' ? ' sec' : EX[id].load === false ? ' reps' : ''}`;
  const h = Math.floor(hourNow()), label = `${h%12||12} ${h<12?'am':'pm'}`;
  return `<div class="head"><h1>Progress</h1><p>${state.logs.length ? plural(state.logs.length, 'session') + ' logged' : 'Your first session starts it off'}</p></div>
  <section class="card"><h2>Body weight</h2>${ws.length ? `<p class="num big">${+ws.at(-1).kg.toFixed(1)}<small>kg${ws.length > 1 ? `, ${(d => d === 0 ? 'no change' : `${d > 0 ? 'up' : 'down'} ${Math.abs(d).toFixed(1)} kg`)(+(ws.at(-1).kg-ws[0].kg).toFixed(1))} since ${nice(ws[0].date)}` : ''}</small></p>` : '<p class="meta">Weigh in a few mornings a week. Day to day it jumps around, so watch the trend.</p>'}
    ${ws.length > 1 ? chart(ws) : ''}<form class="addw" data-form="weight"><input class="field" name="kg" inputmode="decimal" autocomplete="off" placeholder="Today’s weight in kg" aria-label="Today’s weight in kilograms"><button class="btn small">Save</button></form>
    ${ws.length ? `<details data-id="wt" ${open.has('wt')?'open':''}><summary>All weigh-ins</summary><table><tr><th>Date</th><th>Weight</th></tr>${[...ws].reverse().map(w => `<tr><td>${nice(w.date)}</td><td>${kg(w.kg)}</td></tr>`).join('')}</table></details>` : ''}</section>
  <section class="card"><h2>Lifts</h2>${ids.length ? `<select data-act="lift" aria-label="Exercise" style="width:100%">${ids.map(id => `<option value="${id}" ${id===lift?'selected':''}>${EX[id].name}</option>`).join('')}</select><table><tr><th>Date</th><th>Best set</th></tr>${used[lift].slice(-8).reverse().map(u => `<tr><td>${nice(u.date)}</td><td>${fmt(u.b, lift)}</td></tr>`).join('')}</table>` : '<p class="meta">Your best set for each exercise shows up here after you finish a session.</p>'}</section>
  <section class="card"><h2>Sky</h2><p class="meta" id="skytext">${preview === null ? 'Following the clock. Drag to see the rest of the day.' : `Showing ${label}`}</p><input type="range" min="0" max="23.75" step="0.25" value="${hourNow()}" data-act="sky" aria-label="Preview time of day"><button class="btn" data-act="skyreset">Follow the clock</button></section>
  <section class="card"><h2>Backup</h2><p class="meta">Your log is stored only on this phone. Save a copy now and then, because deleting the app deletes it. App version ${VERSION}.</p><button class="btn" data-act="export">Save a backup</button><button class="btn" data-act="import">Restore a backup</button><input type="file" id="file" accept=".json,application/json" hidden></section>`;
}

/* ---------- render ---------- */
function render(top) {
  view.innerHTML = tab === 'session' && state.active ? viewSession() : tab === 'done' && finished ? viewDone() : tab === 'plan' ? viewPlan() : tab === 'progress' ? viewProgress() : viewToday();
  const main = tab === 'today' || tab === 'plan' || tab === 'progress';
  $('#nav').hidden = !main;
  $('#nav').innerHTML = [['today','Today'],['plan','Plan'],['progress','Progress']].map(([k, n]) => `<button data-act="tab" data-t="${k}" ${tab===k?'aria-current="page"':''}>${n}</button>`).join('');
  if (top) { scrollTo(0, 0); view.focus({ preventScroll: true }); }
  tickClock();
}
const go = t => { tab = t; open.clear(); render(true); wake(); };
function redrawMove(i) {
  const el = document.getElementById('m' + i); el.outerHTML = moveCard(i);
  const p = progress(state.active), bar = $('.bar'); bar.setAttribute('aria-valuenow', p.done); bar.firstElementChild.style.width = p.done/p.all*100 + '%';
}

/* ---------- rest timer ---------- */
async function wake() {
  try { if (tab === 'session') lock ??= await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { lock = null; }
}
function beep() {
  try { [0, .22, .44].forEach((d, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = i === 2 ? 880 : 620; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t+.18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t+.2); }); } catch { /* sound is optional */ }
}
function startRest(sec) { rest = { end: Date.now() + sec*1000 }; try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } drawRest(); }
function drawRest() {
  const el = $('#rest'); if (!rest || tab !== 'session') { el.hidden = true; return; }
  const left = Math.ceil((rest.end - Date.now())/1000);
  if (left <= 0) { const fresh = left > -3; rest = null; el.hidden = true; if (fresh) beep(); toast('Rest over. Next set.'); return; }
  if (el.hidden || !el.firstChild) { el.innerHTML = '<div><div><small>Rest</small><b class="num"></b></div><button class="btn small" data-act="more">+30 sec</button><button class="btn small" data-act="skip">Skip</button></div>'; el.hidden = false; }
  el.querySelector('.num').textContent = `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
}
let shown = '', day = today();
function tickClock() {
  drawRest();
  const e = $('#elapsed'); if (e && state.active) e.textContent = `${Math.floor((Date.now()-state.active.started)/6e4)} min in`;
  const h = hourNow(), key = h.toFixed(2); if (key !== shown) { shown = key; applyTime(h); }
  if (today() !== day) { day = today(); if (tab === 'today') render(); }
}

/* ---------- actions ---------- */
function start(k) {
  if (!state.active) {
    const light = isLight(state.start, today());
    state.active = { session: k, date: today(), light, started: Date.now(), finished: null, warm: [false,false,false], cardio: false,
      sets: Object.fromEntries(SESSIONS[k].moves.map((m, i) => [i, { ex: pick(k, i), rows: Array.from({ length: setsFor(m, light) }, () => ({ kg: null, reps: null, done: false })) }])) };
    persist();
  }
  go('session');
}
const acts = {
  tab: d => go(d.t), start: d => start(d.k),
  warm: (d, el) => { const w = state.active.warm; w[d.i] = !w[d.i]; el.setAttribute('aria-pressed', w[d.i]); persist(); },
  cardio: (d, el) => { state.active.cardio = !state.active.cardio; el.setAttribute('aria-pressed', state.active.cardio); persist(); },
  set: d => {
    const a = state.active, e = a.sets[d.i], r = e.rows[d.j], m = SESSIONS[a.session].moves[d.i], l = lastFor(state, e.ex)?.rows[d.j], prev = e.rows[d.j-1];
    r.done = !r.done;
    // An empty box takes the previous set's weight, or last time's numbers shown as hints.
    if (r.done) { if (EX[e.ex].load !== false) r.kg ??= (prev?.done ? prev.kg : null) ?? (l?.done ? l.kg : null); r.reps ??= l?.done ? l.reps : null; }
    persist(); redrawMove(d.i); document.querySelector(`#m${d.i} [data-act=set][data-j="${d.j}"]`)?.focus({ preventScroll: true });
    if (r.done) { const p = progress(a); if (p.done < p.all) startRest(m.rest); else { rest = null; drawRest(); toast('All sets done. Just the cardio left.'); } }
  },
  swap: d => {
    const a = state.active, e = a.sets[d.i], slot = `${a.session}.${d.i}`;
    if (e.rows.some(r => r.done) && !confirm('Swapping clears the sets you have logged for this exercise. Swap anyway?')) return;
    e.ex = d.o; e.rows = e.rows.map(() => ({ kg: null, reps: null, done: false }));
    if (d.o === SESSIONS[a.session].moves[d.i].id) delete state.swaps[slot]; else state.swaps[slot] = d.o;
    open.delete('how' + d.i); persist(); redrawMove(d.i); toast(`Swapped to ${EX[d.o].name.toLowerCase()}`);
  },
  more: () => { if (rest) rest.end += 30000; drawRest(); }, skip: () => { rest = null; drawRest(); },
  finish: () => {
    const p = progress(state.active);
    if (!p.done) return toast('Tick at least one set first.');
    if (p.done < p.all && !confirm(`${plural(p.all-p.done, 'set')} not ticked. Finish anyway?`)) return;
    finished = { ...state.active, finished: Date.now() }; state.logs.push(finished); state.active = null; rest = null; persist(); go('done');
  },
  discard: () => { if (confirm('Throw away everything logged in this session?')) { state.active = null; rest = null; persist(); go('today'); } },
  skyreset: () => { preview = null; render(); },
  export: async () => {
    const name = `swollywoo-${today()}.json`, file = new File([JSON.stringify(state)], name, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  import: () => $('#file').click(),
};
document.addEventListener('click', e => { const el = e.target.closest('button[data-act]'); if (el) acts[el.dataset.act]?.(el.dataset, el); });
document.addEventListener('input', e => {
  const d = e.target.dataset;
  if (d.f) { const v = e.target.value.replace(',', '.').trim(), n = Number(v); state.active.sets[d.i].rows[d.j][d.f] = v === '' || !Number.isFinite(n) || n < 0 || n > 9999 ? null : n; persist(); }
  if (d.act === 'sky') { preview = +e.target.value; applyTime(preview); const h = Math.floor(preview); $('#skytext').textContent = `Showing ${h%12||12}:${String(Math.round((preview%1)*60)).padStart(2,'0')} ${h<12?'am':'pm'}`; }
});
document.addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.act === 'day') {
    const n = +e.target.value, other = ORDER.find(k => k !== d.k && state.days[k] === n), old = state.days[d.k];
    state.days[d.k] = n; if (other) { state.days[other] = old; toast(`Swapped with ${SESSIONS[other].name}`); } persist(); render();
  }
  if (d.act === 'lift') { lift = e.target.value; render(); }
  if (e.target.id === 'file' && e.target.files[0]) e.target.files[0].text().then(t => {
    let s = null; try { s = clean(JSON.parse(t)); } catch { /* handled below */ }
    if (!s) return toast('That file is not a Swollywoo backup.');
    if (confirm(`Replace what is on this phone with ${plural(s.logs.length, 'session')} from the backup?`)) { state = s; persist(); render(); toast('Backup restored'); }
  }).finally(() => { e.target.value = ''; });
});
document.addEventListener('submit', e => {
  if (e.target.dataset.form !== 'weight') return; e.preventDefault();
  const n = Number(e.target.kg.value.replace(',', '.')); if (!(n >= 30 && n <= 400)) return toast('Enter a weight in kilograms, like 82.4');
  state.weights = [...state.weights.filter(w => w.date !== today()), { date: today(), kg: n }].sort((a, b) => a.date < b.date ? -1 : 1); persist(); render(); toast('Weight saved');
});
document.addEventListener('toggle', e => { const id = e.target.dataset?.id; if (id) e.target.open ? open.add(id) : open.delete(id); }, true);
function hover(e) {
  const c = e.target.closest?.('#chart'); if (!c) return;
  const b = c.getBoundingClientRect(), f = (e.clientX-b.left)/b.width, p = chart.pts.reduce((a, q) => Math.abs(q.x-f) < Math.abs(a.x-f) ? q : a), tip = c.querySelector('.tip'), dot = $('#cdot');
  tip.hidden = false; tip.textContent = p.text; tip.style.left = Math.min(.82, Math.max(.18, p.x))*100 + '%'; dot.setAttribute('cx', p.x*330); dot.setAttribute('cy', p.y);
}
document.addEventListener('pointermove', hover); document.addEventListener('pointerdown', hover);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { lock = null; wake(); tickClock(); } });

$('#scene').innerHTML = sceneSVG();
applyTime(hourNow()); render(); setInterval(tickClock, 500);
navigator.storage?.persist?.();

/* ---------- updates ---------- */
// Look for a new version on every open, including when iOS resumes the app without reloading it.
// Reload straight away when that is harmless; mid-session or while typing, ask first.
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker, updating = !!sw.controller;
  let checked = 0;
  const apply = () => { sessionStorage.setItem('updated', '1'); location.reload(); };
  acts.update = apply;
  acts.later = () => { $('#update').hidden = true; };
  const check = async () => {
    if (Date.now() - checked < 30000) return;
    checked = Date.now();
    try { await (await sw.getRegistration())?.update(); } catch { checked = 0; /* offline, try next time */ }
  };
  sw.addEventListener('controllerchange', () => {
    if (!updating) return; // first ever visit, nothing to replace
    if (tab !== 'session' && tab !== 'done' && !document.activeElement?.matches('input, select')) return apply();
    $('#update').innerHTML = '<p><b>Update ready.</b> Your logged sets are saved.</p><div><button class="btn small" data-act="later">Later</button><button class="btn small" data-act="update">Update now</button></div>';
    $('#update').hidden = false;
  });
  sw.register('sw.js', { updateViaCache: 'none' }).then(check).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  addEventListener('pageshow', e => { if (e.persisted) check(); });
  addEventListener('online', check);
  setInterval(check, 30 * 60000);
  if (sessionStorage.getItem('updated')) { sessionStorage.removeItem('updated'); toast('Updated to the latest version'); }
}
