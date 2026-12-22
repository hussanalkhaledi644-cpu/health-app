// The painted backdrop. Every colour is a CSS variable that is blended
// between the keyframes below, so the scene drifts through the day.
const KEYS = ['skyA','skyB','skyC','cloud','hillFar','hillNear','bush','sea','glint','tower','towerB','deck','deckLine','rail'];
const NIGHT = ['#17153f','#2c2766','#4b3c8c','#563a78','#232650','#1d3a44','#142c36','#26356f','#6f7cc0','#262750','#343466','#3d3a60','#2a2846','#6b6d92'];
const FRAMES = [
  [0,    NIGHT, 1],
  [4.8,  NIGHT, 1],
  [6,    ['#8f86cb','#eba9c6','#ffd8a2','#f9c6d2','#8d8bb8','#6e987f','#4f7a63','#7eb0d8','#ffe9bd','#9c8fc0','#b3a3cc','#c4a9b4','#a0869a','#e6dbe4'], .15],
  [8.5,  ['#4fa9e2','#92d0f0','#dcf2ee','#ffffff','#86b4b8','#6faa6c','#4b8755','#3f9ad2','#c9ecfa','#b9cbd8','#d2dfe6','#d8c3ae','#b79f8c','#f4f4f0'], 0],
  [15.5, ['#58abe0','#a3d4ea','#f5efd4','#ffffff','#8db3ad','#77a964','#50854f','#4298cc','#fbf3cf','#c3c6cd','#dcdcdc','#dcc2a6','#b99c84','#f6f1e6'], 0],
  [18.4, ['#b288c8','#eaa6c2','#fddb87','#d08abb','#8a7fae','#6c9270','#47705a','#6a9fd4','#fff0ae','#8d78ab','#a48dbb','#b795a6','#93738b','#ddc9d6'], .1],
  [19.3, ['#3b2c80','#96509f','#f58d7c','#6d3f8e','#4b3f7c','#2f5557','#214248','#44509a','#ffb890','#3d3270','#503f86','#5d4a78','#433460','#9282ac'], .7],
  [20.6, NIGHT, 1],
  [24,   NIGHT, 1],
];
const hex = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v,i) => Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };

export const SUNRISE = 5.4, SUNSET = 19;

export function paletteAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = FRAMES.findIndex((f, n) => n && h <= f[0]);
  const [h0, a, l0] = FRAMES[i-1], [h1, b, l1] = FRAMES[i];
  const t = (h - h0) / (h1 - h0);
  const colours = Object.fromEntries(KEYS.map((k, n) => [k, mix(a[n], b[n], t)]));
  return { colours, lights: l0 + (l1-l0)*t, dark: h < 5.6 || h >= 18.9 };
}

export function partOfDay(h) {
  if (h < 5) return 'night';
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 20.5) return 'evening';
  return 'night';
}

export function applyTime(hour, root = document.documentElement) {
  const p = paletteAt(hour);
  for (const [k, v] of Object.entries(p.colours)) root.style.setProperty('--' + k, v);
  root.style.setProperty('--lights', p.lights.toFixed(3));
  root.dataset.mode = p.dark ? 'dark' : 'light';
  const arc = f => ({ x: 48 + f*290, y: 312 - Math.sign(Math.sin(f*Math.PI))*Math.abs(Math.sin(f*Math.PI))**.6*232 });
  const place = (id, f) => {
    const el = document.getElementById(id); if (!el) return;
    const on = f >= -0.06 && f <= 1.06, { x, y } = arc(f);
    el.style.display = on ? '' : 'none';
    el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  };
  place('sun', (hour - SUNRISE) / (SUNSET - SUNRISE));
  const night = 24 - SUNSET + SUNRISE, since = hour >= SUNSET ? hour - SUNSET : hour + 24 - SUNSET;
  place('moon', since / night);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', p.colours.skyA);
}

// Small deterministic random generator so the skyline never changes.
const rng = s => () => (s = (s*16807) % 2147483647) / 2147483647;

function stars() {
  const r = rng(77); let o = '';
  for (let i = 0; i < 70; i++) o += `<circle cx="${(r()*390).toFixed(0)}" cy="${(r()*250).toFixed(0)}" r="${(r()*.9+.5).toFixed(1)}"/>`;
  return `<g fill="#fdf6d8" style="opacity:var(--lights)">${o}</g>`;
}
function city() {
  const r = rng(412); let b = '', w = '';
  const towers = [[4,20,64],[22,16,92],[40,24,54],[58,15,112],[74,22,76],[98,18,48],[114,14,70],[130,22,38]];
  towers.forEach(([x, wd, h], n) => {
    const y = 304 - h;
    b += `<path d="M${x} 306V${y}h${wd}V306Z" style="fill:var(${n%2?'--towerB':'--tower'})"/>`;
    if (n === 3) b += `<path d="M${x+2} ${y}l5.5-16 5.5 16Z" style="fill:var(--tower)"/>`;
    for (let yy = y+6; yy < 296; yy += 8) for (let xx = x+3; xx < x+wd-3; xx += 5) if (r() > .42) w += `<path d="M${xx} ${yy}h3v4.500h-3z"/>`;
  });
  return `<g>${b}</g><g fill="#ffe58a" style="opacity:var(--lights)">${w}</g>`;
}
function sign() {
  // Hillside letters, each one leaning a little differently.
  return [...'SWOLLYWOO'].map((c, i) => {
    const x = 226 + i*17.5, y = 262 - Math.sin(i/8*Math.PI)*9, a = [-5,3,-2,4,-4,2,-3,5,-6][i];
    return `<text x="${x}" y="${y.toFixed(1)}" transform="rotate(${a} ${x} ${y.toFixed(1)})">${c}</text>`;
  }).join('');
}
const flower = (x, y, s=1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0c-3 12 0 20 2 30" fill="none" stroke="#2d5a45" stroke-width="2"/><path d="M-9-2c1-9 6-9 9-4 3-5 9-4 9 4 0 7-6 9-9 9s-9-2-9-9Z" fill="#ee9a3a" stroke="#1a1220" stroke-width="1.200"/><circle cy="1" r="2.500" fill="#a94d1f"/></g>`;
const agave = (x, y) => `<g transform="translate(${x} ${y})" style="fill:var(--bush)" stroke="#1a1220" stroke-width="1.400" stroke-linejoin="round"><path d="M0 0C-14-30-40-46-58-50-42-30-26-10-8 4Z"/><path d="M0 0C14-30 34-50 54-56 42-32 26-10 8 4Z"/><path d="M0 2C-8-30-20-62-26-78-8-54 4-26 6 2Z"/><path d="M0 2C6-28 14-62 22-80 24-50 18-20 8 4Z"/><path d="M-4 4C-6-30-4-60 0-88 8-60 10-26 6 4Z"/></g>`;

export const sceneSVG = () => `
<svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
<defs><linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--skyA)"/><stop offset=".55" style="stop-color:var(--skyB)"/><stop offset="1" style="stop-color:var(--skyC)"/></linearGradient></defs>
<rect width="390" height="312" fill="url(#gSky)"/>
${stars()}
<g id="sun"><circle r="58" fill="#fff6c2" opacity=".28"/><circle r="42" fill="#fff3b0"/></g>
<g id="moon"><circle r="21" fill="#f6f0d2"/><path d="M-9-10c5-4 11 0 9 5s-10 4-11 0Zm12 14c4-2 8 1 6 5s-8 2-6-5Z" fill="#d9d2b4"/></g>
<g style="fill:var(--cloud)">
<path class="drift" d="M150 96c26-12 60 2 88-6 40-10 74 4 104 2 30 0 40 14 14 20-34 6-60-4-92 4-30 8-52-4-78 0-32 2-54-10-36-20Z" opacity=".85"/>
<path class="drift slow" d="M-30 158c30-10 64 2 96-4 26-4 52 8 26 16-30 8-56 0-84 6-26 4-60-8-38-18Z" opacity=".8"/>
<path class="drift slow" d="M236 176c22-6 46 2 66-2 20-2 32 8 12 12-26 6-44 0-62 2-20 0-32-8-16-12Z" opacity=".65"/></g>
<path style="fill:var(--hillFar)" d="M0 276c40-22 78-10 116-24 44-18 66-34 108-30 46 4 84-30 166-22v112H0Z"/>
${city()}
<path style="fill:var(--hillNear)" d="M146 312c20-26 40-38 66-50 40-26 90-36 178-34v90Z"/>
<g style="fill:var(--bush)" opacity=".7"><path d="M190 296c10-10 22-8 30 0Zm60-12c12-12 28-8 36 2Zm72 4c12-14 30-10 44 2Zm-48 14c8-8 20-8 28 0Z"/></g>
<g fill="#fdfbf4" stroke="#1a1220" stroke-width=".8" font-family="Londrina Solid" font-weight="900" font-size="25" text-anchor="middle">${sign()}</g>
<rect y="304" width="390" height="104" style="fill:var(--sea)"/>
<g style="fill:var(--glint)" opacity=".75"><path d="M20 316h70l-8 3H30zM130 324h110l-10 3H142zM280 314h70l-8 3h-54zM60 338h60l-8 3H68zM230 344h90l-10 3h-70zM10 360h90l-10 3H20zM180 366h70l-8 3h-54zM300 376h80l-8 3h-64z"/></g>
<rect y="396" width="390" height="448" style="fill:var(--deck)"/>
<g fill="none" style="stroke:var(--deckLine)" stroke-width="2.500" opacity=".7"><path d="M0 470c60-14 90 20 150 6s80-26 130-8 80-4 110-10M60 400c-4 24 16 40 6 72s20 60 0 96M250 398c10 26-14 44 4 68s-20 70 10 110M0 574c70-20 110 14 176-6s120 20 214-4M150 476c14 30-10 60 8 98M330 466c-12 30 14 60 0 100M100 568c-10 40 20 80 4 130M290 572c14 50-12 80 6 130M0 700c80-20 140 16 210-4s110 14 180-4M200 696c-12 50 16 90 4 148"/></g>
<g style="stroke:var(--rail)" fill="none"><path d="M0 352h390" stroke="#1a1220" stroke-width="9"/><path d="M0 352h390" stroke-width="6"/><path d="M62 356v46M196 356v46M330 356v46" stroke-width="5"/></g>
${agave(372, 410)}${flower(20,380)}${flower(38,388,.8)}${flower(6,392,.8)}
</svg>`;

// Coach Skip: an original kangaroo, drawn as a medium shot to stand behind the first card.
export const coachSVG = (mood = 'rest') => {
  const lid = mood === 'done' ? 5 : mood === 'train' ? 9 : 13;
  const eye = (x, s) => `<g transform="translate(${x} 92)"><ellipse rx="14" ry="14" fill="#fffdf4" stroke="#1a1220" stroke-width="2.600"/><circle cx="${s*3}" cy="4" r="4.200" fill="#1a1220"/><path d="M-15.500 ${lid-14}C-15-19 15-19 15.500 ${lid-14}Z" fill="#8a5236" stroke="#1a1220" stroke-width="2.600" stroke-linejoin="round"/><path d="M-11 19C-5 24 5 24 11 19" fill="none" stroke="#1a1220" stroke-width="1.800" stroke-linecap="round"/></g>`;
  const mouth = mood === 'done'
    ? '<path d="M126 158c8 14 40 14 48 0-14 5-34 5-48 0Z" fill="#7c2338" stroke="#1a1220" stroke-width="2.600" stroke-linejoin="round"/><path d="M132 161c10 4 26 4 36 0l-3 5c-10 2-20 2-30 0Z" fill="#fff"/>'
    : mood === 'train' ? '<path d="M130 160c10 7 28 8 40-2" fill="none" stroke="#1a1220" stroke-width="3" stroke-linecap="round"/>'
    : '<path d="M132 162c12-3 24-3 36 0" fill="none" stroke="#1a1220" stroke-width="3" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 308 290" role="img" aria-label="Coach Skip, a tired kangaroo in a red headband, flexing one arm">
<defs><pattern id="tex" width="256" height="256" patternUnits="userSpaceOnUse"><image href="icons/texture.png" width="256" height="256"/></pattern>
<path id="rBody" d="M118 128C119 150 120 166 117 178C113 191 98 197 82 202C52 208 36 228 32 256C30 272 28 288 28 304H232C231 286 230 272 230 260C240 261 250 259 260 255C280 256 299 246 302 226C305 206 299 180 291 160L261 162C264 174 267 186 267 200C263 194 254 190 244 192C236 194 230 198 224 203C204 197 187 191 183 178C180 166 181 150 182 128Z"/>
<path id="rFist" d="M260 166C250 156 250 142 253 134C252 124 260 120 266 122C270 116 278 117 281 121C288 118 294 124 293 130C299 134 298 150 291 164Z"/>
<clipPath id="furClip"><use href="#rBody"/><use href="#rFist"/><use href="#rHead"/></clipPath></defs>
<g fill="#a9653f" stroke="#1a1220" stroke-width="6" stroke-linejoin="round"><use href="#rBody"/><use href="#rFist"/></g>
<g fill="#a9653f"><use href="#rBody"/><use href="#rFist"/></g>
<path d="M118 150C124 178 134 192 150 193C166 192 176 178 182 150V174C178 194 164 206 150 206C136 206 122 194 118 174Z" fill="#7f4630" opacity=".6"/>
<path d="M230 258C242 259 252 257 260 253C278 253 294 244 299 226C298 240 288 250 262 254C250 258 240 260 230 259ZM234 204C242 197 252 196 259 201C250 200 242 203 236 210Z" fill="#cf8c5c"/>
<g stroke="#1a1220" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path d="M150 236C128 240 108 262 104 304H198C194 262 172 240 150 236Z" fill="#e6bf94" stroke="none"/>
<g fill="none" stroke-width="2.600"><path d="M78 262C76 276 76 290 76 304M229 261C230 274 231 288 230 304"/><path d="M84 238C92 256 128 258 147 243M153 243C172 258 212 256 222 236"/><path d="M150 214V242" stroke-width="2.200"/><path d="M150 256V300M128 276C134 279 140 279 145 277M155 277C160 279 166 279 172 276" stroke-width="1.800"/></g>
<g fill="none"><path d="M78 262C75 252 73 246 69 241" stroke-width="2.600"/><path d="M229 261C229 252 231 245 235 239" stroke-width="2.600"/><path d="M267 200C267 208 263 213 256 216" stroke-width="2.600"/><path d="M124 208C131 212 137 214 142 214M176 208C169 212 163 214 158 214" stroke-width="1.800"/>
<path d="M266 122c-2 6-1 11 2 14M281 121c-2 6-1 10 1 14M253 137c10 4 22 5 31 1 8-1 8 7 2 9-7 3-14 3-20 1" stroke-width="2.200"/></g>
<path d="M259 158l33-3 4 13-34 3Z" fill="#7f8fd8" stroke-width="2.600"/>
</g>
<g stroke="#1a1220" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<g class="ear"><path d="M118 62C92 44 84 10 98-8C120 4 138 30 138 56Z" fill="#a9653f" transform="translate(0 12)"/><path d="M117 60C102 44 96 22 101 10C114 20 126 38 128 56Z" fill="#e9a3a6" stroke-width="2" transform="translate(0 8)"/></g>
<path d="M182 62C208 44 216 10 202-8C180 4 162 30 162 56Z" fill="#a9653f" transform="translate(0 12)"/><path d="M183 60C198 44 204 22 199 10C186 20 174 38 172 56Z" fill="#e9a3a6" stroke-width="2" transform="translate(0 8)"/>
<path id="rHead" d="M150 48C120 46 102 64 102 90C102 112 112 126 116 144C120 172 134 184 150 184C166 184 180 172 184 144C188 126 198 112 198 90C198 64 180 46 150 48Z" fill="#a9653f"/>
</g>
<path d="M150 112C136 112 124 126 122 146C122 170 136 181 150 181C164 181 178 170 178 146C176 126 164 112 150 112Z" fill="#e6bf94"/>
<g clip-path="url(#furClip)"><rect width="308" height="290" fill="url(#tex)" opacity=".6"/></g>
${eye(125, 1)}${eye(175, -1)}
<path d="M103 72C120 58 180 58 197 72L198 60C180 44 120 44 102 60Z" fill="#d8344a" stroke="#1a1220" stroke-width="3" stroke-linejoin="round"/>
<path d="M134 128C136 118 164 118 166 128C166 138 156 144 150 144C144 144 134 138 134 128Z" fill="#2a1a24" stroke="#1a1220" stroke-width="2.600"/><path d="M140 126c3-3 8-4 12-3" stroke="#8d7a8a" stroke-width="2.200" fill="none" stroke-linecap="round"/>
<path d="M150 144v10" stroke="#1a1220" stroke-width="2.200"/>${mouth}
</svg>`;
};
