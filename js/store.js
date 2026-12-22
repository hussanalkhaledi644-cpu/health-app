// Everything lives in this phone's own storage. Nothing is sent anywhere.
import { SESSIONS, EXERCISES, ORDER, iso } from './program.js';
const KEY = 'swollywoo.v1';
export const blank = () => ({ v: 1, start: iso(new Date()), days: Object.fromEntries(ORDER.map(k => [k, SESSIONS[k].day])), swaps: {}, logs: [], active: null, weights: [] });

const num = (v, max = 9999) => { if (v === null || v === undefined || v === '') return null; const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= max ? n : null; };
const date = v => /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
const own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

function cleanLog(l) {
  if (!l || !own(SESSIONS, l.session) || !date(l.date)) return null;
  const sets = {};
  SESSIONS[l.session].moves.forEach((m, i) => {
    const s = l.sets?.[i];
    if (s && own(EXERCISES, s.ex) && Array.isArray(s.rows)) sets[i] = { ex: s.ex, rows: s.rows.slice(0, 12).map(r => ({ kg: num(r?.kg), reps: num(r?.reps), done: !!r?.done })) };
  });
  return { session: l.session, date: l.date, light: !!l.light, started: num(l.started, 1e14) || 0, finished: num(l.finished, 1e14), warm: [0,1,2].map(i => !!l.warm?.[i]), cardio: !!l.cardio, sets };
}
// Rebuild from known fields only, so a damaged or hostile backup cannot inject anything.
export function clean(raw) {
  const b = blank();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return null;
  b.start = date(raw.start) || b.start;
  const days = ORDER.map(k => raw.days?.[k]);
  if (days.every(d => Number.isInteger(d) && d >= 0 && d <= 6) && new Set(days).size === ORDER.length) ORDER.forEach((k, i) => b.days[k] = days[i]);
  for (const k of ORDER) SESSIONS[k].moves.forEach((m, i) => { const id = raw.swaps?.[`${k}.${i}`]; if (m.swaps.includes(id)) b.swaps[`${k}.${i}`] = id; });
  b.logs = (Array.isArray(raw.logs) ? raw.logs : []).map(cleanLog).filter(l => l?.finished);
  b.active = cleanLog(raw.active);
  b.weights = (Array.isArray(raw.weights) ? raw.weights : []).map(w => ({ date: date(w?.date), kg: num(w?.kg, 400) })).filter(w => w.date && w.kg).sort((a, c) => a.date < c.date ? -1 : 1);
  return b;
}
export function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch { return blank(); } }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }

export function lastFor(state, exId) {
  for (let i = state.logs.length-1; i >= 0; i--) {
    if (state.logs[i].light) continue;
    for (const s of Object.values(state.logs[i].sets)) if (s.ex === exId && s.rows.some(r => r.done)) return { date: state.logs[i].date, rows: s.rows };
  }
  return null;
}
