'use strict';
const $ = q => document.querySelector(q), stage = $('#stage'), hint = $('#hint'), acts = $('#acts'), skip = $('#skip'), scrim = $('#scrim');
const LOOK = { pack1: '#2ff0dc', series2: '#b06bff', double8: '#ffcf1a' };
const RAR = { unrefined: ['UNREFINED', '#c3d2ee', 0], refined: ['REFINED', '#4fd2ff', 1], precision: ['PRECISION', '#ffd23a', 2], prototype: ['PROTOTYPE', '#ff5ad6', 3] };
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, CUT = 0.094, W = 340, H = 476;
let way = 'A', packId = 'pack1', box = false, run = 0, busy = false, items = [], S = { w: 0, h: 0 }, onTap = null, summary = null, undoB = null;
const STOP = {}, live = new Set(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
addEventListener('unhandledrejection', e => { if (e.reason === STOP) e.preventDefault(); });
const E = (c, h, p) => { const e = document.createElement('div'); e.className = c; if (h) e.innerHTML = h; if (p) p.appendChild(e); return e; };

// ── moving things: each piece keeps its own place (e.p); hurry() ends whatever is moving ──
const pose = p => `translate3d(${p.x}px,${p.y}px,0) scale(${p.s}) rotate(${p.r}deg)`;
function put(e, p) { e.p = Object.assign({ x: 0, y: 0, s: 1, r: 0, o: 1 }, e.p, p); e.style.transform = pose(e.p); e.style.opacity = e.p.o; return e; }
function play(e, frames, ms, o) { const tok = run, a = e.animate(frames, Object.assign({ duration: CALM ? Math.min(ms, 160) : ms, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'both' }, o)); live.add(a); return new Promise((ok, no) => { a.onfinish = () => { live.delete(a); tok === run ? ok(a) : no(STOP); }; a.oncancel = () => { live.delete(a); no(STOP); }; }); }
async function go(e, to, ms, o) { const from = e.p, p = Object.assign({}, from, to); e.p = p; const a = await play(e, [{ transform: pose(from), opacity: from.o }, { transform: pose(p), opacity: p.o }], ms, o); put(e, {}); a.cancel(); }
const clock = document.createElement('i'); stage.appendChild(clock); const wait = ms => play(clock, [{ opacity: 0 }, { opacity: 0 }], ms).then(a => a.cancel());
const hurry = () => { for (const a of [...live]) a.finish(); };
const tap = () => new Promise((ok, no) => { const tok = run; onTap = e => { onTap = null; tok === run ? ok(e) : no(STOP); }; });
function flip(c, ms, o) { c.up = 1; const f = c.querySelector('.flip'); return play(f, [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${(o && o.over) || 196}deg)`, offset: 0.72 }, { transform: 'rotateY(180deg)' }], ms, { easing: 'cubic-bezier(.45,0,.2,1)' }).then(a => { f.style.transform = 'rotateY(180deg)'; a.cancel(); }); }

// ── sparks: one canvas, one soft dot a colour, drawn only while any fly ──
const cv = $('#fx'), cx = cv.getContext('2d'), dots = {}; let sparks = [], raf = 0, last = 0, K = 1;
function dot(c) { if (dots[c]) return dots[c]; const k = document.createElement('canvas'); k.width = k.height = 48; const x = k.getContext('2d'), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, '#fff'); g.addColorStop(0.22, c); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return dots[c] = k; }
function spark(x, y, n, c, o) { o = o || {}; if (CALM) n = Math.min(n, 6); for (let i = 0; i < n && sparks.length < 260; i++) { const a = o.a === undefined ? Math.random() * 6.283 : o.a + rnd(-(o.w || 0.5), o.w || 0.5), v = rnd(0.25, 1) * (o.v || 520); sparks.push({ x: x + rnd(-1, 1) * (o.sx || 0), y: y + rnd(-1, 1) * (o.sy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 520 : o.g, t: 0, l: rnd(0.4, 1) * (o.l || 1), z: rnd(8, 26) * (o.z || 1), c: Array.isArray(c) ? c[i % c.length] : c }); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(t) { const d = Math.min(0.04, (t - last) / 1000); last = t; cx.setTransform(K, 0, 0, K, 0, 0); cx.clearRect(0, 0, S.w, S.h); cx.globalCompositeOperation = 'lighter'; sparks = sparks.filter(p => { p.t += d; if (p.t > p.l) return false; p.vx *= 1 - 1.6 * d; p.vy = p.vy * (1 - 1.6 * d) + p.g * d; p.x += p.vx * d; p.y += p.vy * d; const k = 1 - p.t / p.l, z = p.z * (0.35 + 0.65 * k); cx.globalAlpha = k; cx.drawImage(dot(p.c), p.x - z / 2, p.y - z / 2, z, z); return true; }); cx.globalAlpha = 1; raf = sparks.length ? requestAnimationFrame(tick) : (cx.clearRect(0, 0, S.w, S.h), 0); }
function wave(x, y, c, ms, k) { const e = E('it', '', stage); e.style.cssText += `;width:200px;height:200px;margin:-100px;border-radius:50%;border:4px solid ${c};z-index:9;pointer-events:none`; e.animate([{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(${k || 6})`, opacity: 0 }], { duration: ms || 700, easing: 'ease-out' }).onfinish = () => e.remove(); }

// ── what is in the pack: the game's own odds; how many you have already is made up here ──
function deal(id) {
    const P = PACKS[id], got = [], pick = r => { const l = P.pool.filter(x => CARDS[x].r === r && !got.includes(x)); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
    const roll = odds => { const sum = Object.values(odds).reduce((a, b) => a + b, 0); let n = Math.random() * sum; for (const k in odds) if ((n -= odds[k]) < 0) return k; return Object.keys(odds)[0]; };
    const sure = P.sure.rarity, up = Object.fromEntries(Object.entries(P.odds).filter(([k]) => RAR[k][2] >= RAR[sure][2]));
    got.push(pick(P.sure.orHigher ? roll(up) : sure)); while (got.length < P.size) { const c = pick(roll(P.odds)); if (c) got.push(c); }
    got.sort((a, b) => RAR[CARDS[a].r][2] - RAR[CARDS[b].r][2]); const en = {}; for (let i = 0; i < P.energy; i++) { const e = ENERGY[Math.floor(Math.random() * ENERGY.length)].el; en[e] = (en[e] || 0) + 1; }
    return { id, cards: got.map(c => ({ id: c, r: CARDS[c].r, n: P.copies, had: Math.random() < 0.45 ? 0 : 1 + Math.floor(Math.random() * 3) })), energy: Object.entries(en).sort((a, b) => b[1] - a[1]) };
}
const best = d => d.cards.reduce((a, c) => RAR[c.r][2] >= RAR[a.r][2] ? c : a);
const face = id => `cards/tactic-${id}.webp`;
function preload(d) { return Promise.all(d.cards.map(c => new Promise(ok => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().then(ok, ok) : ok()); i.src = face(c.id); }))); }

function cardEl(c) {
    const R = RAR[c.r], src = face(c.id), e = E('it card', `<div class="aura"></div><div class="flip"><div class="b"></div><div class="f">${c.n > 1 ? `<img class="two" src="${src}" alt="">` : ''}<img src="${src}" alt="${CARDS[c.id].n}"><div class="holo" style="-webkit-mask-image:url(${src});mask-image:url(${src})"><i></i></div>${c.n > 1 ? `<div class="x2">×${c.n}</div>` : ''}</div></div><div class="tag"><span class="rar">${R[0]}</span>${c.had ? `<span>You have ${c.had + c.n}</span>` : '<span class="new">NEW</span>'}</div>`, stage);
    e.style.setProperty('--rc', R[1]); e.c = c; items.push(e); return put(e, {});
}
const tagOn = (c, k) => { const t = c.querySelector('.tag'); t.style.setProperty('--ts', k || 1); t.animate([{ opacity: 0, marginTop: '30px' }, { opacity: 1, marginTop: '14px' }], { duration: CALM ? 1 : 260, fill: 'forwards', easing: 'ease-out' }); };
const tagSize = (c, k) => c.querySelector('.tag').style.setProperty('--ts', k);
const shineOn = c => { if (RAR[c.c.r][2] < 1) return; const h = c.querySelector('.holo'); h.style.opacity = 1; h.firstElementChild.animate([{ transform: 'translateX(-42%)' }, { transform: 'translateX(42%)' }], { duration: 1100, easing: 'ease-in-out', iterations: RAR[c.c.r][2] > 1 ? 2 : 1 }).onfinish = () => { h.style.opacity = RAR[c.c.r][2] > 1 ? 0.75 : 0; }; };
function chipEl([el, n], small) { const o = ENERGY.find(x => x.el === el), e = E('it chip', `<img src="gem-${el}.webp" alt=""><b>×${n}</b><span>${o.n}</span>`, stage); e.style.setProperty('--c', o.c); e.col = o.c; items.push(e); return put(e, { o: 0 }); }
// the chips in a row, the middle at (x, y); they are placed by their left edge
function chipRow(chips, y, k) { const gap = 10; k = k || 1; const ws = chips.map(c => c.offsetWidth * k), room = S.w - 24, sum = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); if (sum > room && k > 0.55) return chipRow(chips, y, k * room / sum * 0.99); let x = (S.w - sum) / 2; return chips.map((c, i) => { const w = c.offsetWidth, at = { x: x - w * (1 - k) / 2, y, s: k }; x += ws[i] + gap; return at; }); }

// ── the pack ──
let PK = null;
function packEl(id, d) {
    const h = Math.min(S.h * 0.7, 600, S.w * 0.95), w = h * 564 / 800, u = `url(${id}.webp)`, e = E('it', '', stage); e.style.cssText += `;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;z-index:6;perspective:1100px`; e.style.setProperty('--rc', RAR[best(d).r][1]);
    const p = E('pack', '', e), N = 14, cutY = h * CUT, zig = []; for (let i = 0; i <= 40; i++) zig.push(`${(i / 40 * 100).toFixed(1)}% ${(CUT * 100 + (i % 2 ? 0.55 : -0.2) + rnd(-0.12, 0.12)).toFixed(2)}%`);
    const body = E('body', '', p); body.style.backgroundImage = u; body.style.clipPath = body.style.webkitClipPath = `polygon(${zig.join(',')},100% 100%,0 100%)`;
    const slit = E('slit', '', p), segs = []; slit.style.top = cutY - 2 + 'px'; for (let i = 0; i < N; i++) { const s = E('seg', '', p); s.style.cssText = `left:${i * w / N}px;top:0;width:${w / N + 0.8}px;height:${cutY + 1.5}px;background-image:${u};background-size:${w}px ${h}px;background-position:${-i * w / N}px 0`; segs.push(s); }
    const shine = E('shine', '<i></i>', p); shine.style.webkitMaskImage = shine.style.maskImage = u;
    items.push(e); put(e, { x: S.w / 2, y: S.h * 0.47 }); return PK = { e, p, body, segs, slit, shine, w, h, cutY, N, d, id, t: 0, dir: 1, open: false };
}
// torn from one edge to t (0 to 1): the strip curls up and back behind the finger, light comes out of the slit
function tear(K0, t, dir) {
    K0.t = t; K0.dir = dir; const { segs, N, w, cutY, slit } = K0, sw = w / N, tip = t * w, k = Math.min(N, tip / sw); let x = tip, y = cutY, a = 0, n = 0;
    for (let j = 0; j < N; j++) { const i = dir > 0 ? Math.floor(k) - 1 - j : N - Math.floor(k) + j; if (j >= Math.floor(k)) break; a = Math.min(1.25, a + 0.085 + 0.02 * j); x -= Math.cos(a) * sw; y -= Math.sin(a) * sw * 0.9; n = j; const ox = dir > 0 ? x - i * sw : (w - x - sw) - i * sw; segs[i].style.transformOrigin = dir > 0 ? '0 100%' : '100% 100%'; segs[i].style.transform = `translate(${ox.toFixed(1)}px,${(y - cutY).toFixed(1)}px) rotate(${(dir > 0 ? a : -a).toFixed(3)}rad)`; segs[i].style.filter = `brightness(${(1 + 0.5 * Math.sin(a * 2.2)).toFixed(2)})`; }
    for (let i = 0; i < N; i++) if (dir > 0 ? i >= Math.floor(k) : i < N - Math.floor(k)) { segs[i].style.transform = ''; segs[i].style.filter = ''; }
    slit.style.opacity = t > 0.02 ? 1 : 0; slit.style.width = tip + 'px'; slit.style.left = dir > 0 ? '0' : w - tip + 'px';
}
async function tearRest() { const K0 = PK, from = K0.t, t0 = performance.now(), ms = CALM ? 60 : 260 * (1 - from) + 60, tok = run; await new Promise(ok => { const f = n => { const q = Math.min(1, (n - t0) / ms); tear(K0, from + (1 - from) * q, K0.dir); if (tok === run && q < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); if (tok !== run) throw STOP; }
function tilt(ev) { if (!PK || !PK.e.isConnected || CALM) return; const r = stage.getBoundingClientRect(), x = clamp((ev.clientX - r.left) / S.w * 2 - 1, -1, 1), y = clamp((ev.clientY - r.top) / S.h * 2 - 1, -1, 1); PK.p.style.transform = `rotateY(${(x * 13).toFixed(1)}deg) rotateX(${(-y * 9).toFixed(1)}deg)`; PK.shine.firstElementChild.style.setProperty('--sx', (x * 38).toFixed(1) + '%'); }
stage.addEventListener('pointermove', tilt);

// waits for the pack to be torn by a swipe across its top (a tap tears it too)
function tornByHand() { const K0 = PK, tok = run; K0.p.insertAdjacentHTML('beforeend', `<div class="guide" style="top:${K0.cutY - 1}px"></div><div class="hand" style="top:${K0.cutY}px"></div>`);
    return new Promise((ok, no) => { let on = null; const p = K0.p, z = stage, at = e => { const r = stage.getBoundingClientRect(); return e.clientX - r.left - (K0.e.p.x - K0.w / 2); };
        const done = () => { undoB = null; z.onpointerdown = z.onpointermove = z.onpointerup = z.onpointercancel = null; tok === run ? ok() : no(STOP); }; undoB = done;
        z.onpointerdown = e => { if (e.target.closest('button')) return; try { z.setPointerCapture(e.pointerId); } catch (x) { } on = { x: at(e), dir: 0 }; };
        z.onpointermove = e => { if (!on) return; const x = at(e); if (!on.dir) { if (Math.abs(x - on.x) < 9) return; on.dir = K0.t > 0.02 ? K0.dir : Math.sign(x - on.x); hint.classList.add('off'); p.querySelectorAll('.guide,.hand').forEach(n => n.remove()); } const t = clamp(on.dir > 0 ? x / K0.w : 1 - x / K0.w, 0, 1); if (t > K0.t) { tear(K0, t, on.dir); spark(K0.e.p.x - K0.w / 2 + clamp(x, 0, K0.w), K0.e.p.y - K0.h / 2 + K0.cutY, 2, [getComputedStyle(K0.e).getPropertyValue('--rc').trim(), '#ffffff'], { a: -1.57, w: 1.1, v: 260, l: 0.6, z: 0.7 }); } if (K0.t > 0.82) done(); };
        z.onpointerup = z.onpointercancel = e => { const w = on; on = null; if (w && !w.dir && e.type === 'pointerup') { p.querySelectorAll('.guide,.hand').forEach(n => n.remove()); done(); } else if (K0.t > 0.45) done(); }; }); }
async function tornOff() { await tearRest(); const K0 = PK, c = RAR[best(K0.d).r][1], top = K0.e.p.y - K0.h / 2 + K0.cutY; const strip = E('it', '', K0.e); strip.style.cssText = `position:absolute;inset:0 0 auto 0;height:${K0.cutY}px`; for (const s of K0.segs) strip.appendChild(s);
    strip.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${K0.dir * K0.w * 0.7}px,${-K0.h * 0.5}px) rotate(${K0.dir * 70}deg)`, opacity: 0 }], { duration: CALM ? 1 : 620, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }); spark(K0.e.p.x, top, 46, [c, '#ffffff', LOOK[K0.id]], { a: -1.57, w: 1, v: 640, sx: K0.w * 0.45, l: 1.1 }); K0.slit.style.opacity = 0; K0.open = true; }

// ── where things go ──
function grid(n, y0, y1, max, two) { const gap = Math.max(14, S.w * 0.02) + (two ? 26 : 0), tag = n > 8 ? 36 : 50; let b = null; for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min((S.w - 32 - gap * (c - 1)) / c / W, ((y1 - y0) / r - tag) / H, max || 1); if (!b || s > b.s + 0.004) b = { s, c, r }; } const out = [], rh = b.s * H + tag, y = (y0 + y1) / 2 - rh * b.r / 2; for (let i = 0; i < n; i++) { const row = Math.floor(i / b.c), inRow = Math.min(b.c, n - row * b.c), cw = b.s * W + gap; out.push({ x: S.w / 2 + (i % b.c - (inRow - 1) / 2) * cw, y: y + row * rh + b.s * H / 2, s: b.s, r: 0 }); } return out; }
const wide = () => S.w > S.h * 1.05;
function say(a, b) { hint.innerHTML = a ? a + (b ? `<small>${b}</small>` : '') : ''; hint.classList.toggle('off', !a); }
function hintAt(y) { hint.style.top = y + 'px'; }

// the end of a pack: every card big enough to read, the energy counted under them, what to do next
async function spread(d, cards, chips, ms) {
    document.body.classList.remove('tense'); skip.classList.add('off'); const row = chips.length ? 78 : 0, y1 = S.h - 88 - row, g = grid(cards.length, 8, y1, 0.98, d.cards.some(c => c.n > 1)), done = [];
    cards.forEach((c, i) => { c.style.zIndex = 5; c.classList.remove('hot'); tagSize(c, clamp(0.82 / g[i].s * 0.9, 0.8, 2.2)); if (!c.up) { c.querySelector('.flip').style.transform = 'rotateY(180deg)'; c.up = 1; } if (!c.tagged) { c.tagged = 1; tagOn(c, clamp(0.82 / g[i].s * 0.9, 0.8, 2.2)); } done.push(go(c, Object.assign({ o: 1 }, g[i]), ms || 520, { delay: CALM ? 0 : i * 45 })); });
    const at = chipRow(chips, S.h - 88 - row / 2 + 2); stage.classList.toggle('many', cards.length > 8); chips.forEach((c, i) => done.push(go(c, Object.assign({ o: 1 }, at[i]), ms || 480, { delay: CALM ? 0 : i * 40 }))); await Promise.all(done); cards.forEach(shineOn);
}
let zoomed = null;
async function zoom(c) { stage.classList.toggle('many', !!zoomed && summary.length > 8); if (zoomed) { const z = zoomed; zoomed = null; scrim.classList.remove('on'); acts.classList.remove('off'); await go(z, z.home, 220); z.style.zIndex = 5; return; } zoomed = c; c.home = Object.assign({}, c.p); c.style.zIndex = 26; scrim.classList.add('on'); acts.classList.add('off'); await go(c, { x: S.w / 2, y: S.h / 2 - 16, s: Math.min(1.25, (S.h - 110) / H, (S.w - 40) / W), r: 0 }, 260); }
const hit = (e, l) => { const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return l.filter(c => Math.abs(x - c.p.x) < W * c.p.s / 2 && Math.abs(y - c.p.y) < H * c.p.s / 2).pop(); };

// ── A: TEAR AND FLIP ──
async function wayA(d) {
    say('SWIPE ACROSS THE TOP', 'to tear it open'); hintAt(PK.e.p.y + PK.h / 2 + 14); await tornByHand(); say(''); await tornOff();
    const mid = { x: S.w / 2, y: (S.h - (wide() ? 150 : 210)) / 2 - 8 }, big = clamp((S.h - (wide() ? 150 : 210) - 86) / H, 0.6, 1.2), top = PK.e.p.y - PK.h / 2;
    const cards = d.cards.map(cardEl), chips = d.energy.map(x => chipEl(x)), n = cards.length, inS = PK.w * 0.84 / W; cards.forEach((c, i) => { c.style.zIndex = 5; put(c, { x: S.w / 2 + (i - n / 2) * 2, y: PK.e.p.y + 10, s: inS, r: 0 }); }); cards.slice().reverse().forEach(c => stage.insertBefore(c, stage.querySelector('.card')));
    // the energy flies out first and is counted along the foot
    const foot = S.h - (wide() ? 46 : 56), at = chipRow(chips, foot, wide() ? 0.9 : 0.85), out = [];
    chips.forEach((c, i) => { put(c, { x: S.w / 2 - c.offsetWidth / 2, y: top + 20, s: 0.4, o: 0 }); c.style.zIndex = 8; out.push(go(c, { y: top - 60 - 20 * (i % 2), x: S.w / 2 + (i - (chips.length - 1) / 2) * 120 - c.offsetWidth / 2, s: 1, o: 1 }, 340, { delay: i * 90 }).then(() => go(c, at[i], 420, { easing: 'cubic-bezier(.5,0,.2,1)' })).then(() => spark(at[i].x + 40, foot, 6, c.col, { v: 200, l: 0.5 }))); });
    // the cards rise out of the pack; the pack drops away
    out.push(...cards.map((c, i) => go(c, { y: PK.e.p.y - PK.h * 0.3 }, 460, { delay: 120 }).then(() => go(c, { x: mid.x - i * 10, y: mid.y - i * 7, s: big * 0.94, r: i * -1.6 }, 420)))); out.push(play(clock, [{}, {}], 420).then(() => go(PK.e, { y: S.h + PK.h, r: 5 }, 480, { easing: 'cubic-bezier(.6,0,.9,.4)' }))); await Promise.all(out); PK.e.remove();
    const side = (S.w - W * big) / 2, trayS = wide() ? clamp((side - 60) / 2 / W, 0.18, 0.46) : 0.24, tray = i => ({ x: wide() ? (i === 2 ? S.w - side / 2 : n === 2 ? side / 2 : side / 2 + (i - 0.5) * (W * trayS + 18)) : S.w / 2 + (i - (n - 1) / 2) * W * trayS * 1.16, y: wide() ? mid.y : S.h - 160, s: trayS, r: 0 });
    for (let i = 0; i < n; i++) { const c = cards[i], R = RAR[c.c.r], end = i === n - 1 && R[2] > 1; hintAt(mid.y + big * H / 2 + 12);
        if (end) { document.body.classList.add('tense'); c.classList.add('hot'); const r = play(clock, [{}, {}], 500); say('LAST CARD', 'tap to flip it'); await r; } else say(i ? '' : 'TAP TO FLIP', i ? '' : 'or swipe'); if (i === 0 || end) await tap(); say('');
        c.style.zIndex = 12; if (end) await go(c, { s: big * 0.86, r: 0, x: mid.x, y: mid.y + 8 }, 240); c.classList.remove('hot'); if (end) document.body.classList.remove('tense');
        const f = flip(c, end ? 620 : 380, { over: end ? 204 : 192 }), g = go(c, { x: mid.x, y: mid.y, s: big, r: 0 }, end ? 560 : 340, { easing: 'cubic-bezier(.2,1.5,.4,1)' }); await wait(end ? 300 : 170); spark(mid.x, mid.y, 10 + R[2] * 34, [R[1], '#ffffff'], { v: 380 + R[2] * 260, sx: W * big * 0.4, sy: H * big * 0.4, l: 0.8 + R[2] * 0.2 }); if (R[2] > 1) { wave(mid.x, mid.y, R[1]); wave(mid.x, mid.y, '#ffffff', 900, 8); } await Promise.all([f, g]); c.tagged = 1; tagOn(c, 1 / big); shineOn(c);
        if (i < n - 1) cards.slice(i + 1).forEach((k, j) => go(k, { x: mid.x - j * 10, y: mid.y - j * 7, r: j * -1.6 }, 260).catch(() => { }));
        if (!i) { hintAt(mid.y + big * H / 2 + 62); say('', ''); hint.innerHTML = '<small>Tap for the next card</small>'; hint.classList.remove('off'); } await tap(); say(''); if (i < n - 1) { c.querySelector('.tag').getAnimations().forEach(a => a.cancel()); c.tagged = 0; c.style.zIndex = 6; go(c, tray(i), 330, { easing: 'cubic-bezier(.4,0,.2,1)' }).catch(() => { }); await wait(90); } }
    await spread(d, cards, chips); return { cards, chips };
}

// ── B: SPREAD ON THE TABLE ──
async function wayB(d) {
    say('SWIPE ACROSS THE TOP', 'to tear it open'); hintAt(PK.e.p.y + PK.h / 2 + 14); await tornByHand(); say(''); await tornOff();
    const cards = d.cards.map(cardEl), order = cards.slice().sort(() => Math.random() - 0.5), chips = d.energy.map(x => chipEl(x)), row = chips.length ? 78 : 0, g = grid(cards.length, 8, S.h - 88 - row, 0.98, d.cards.some(c => c.n > 1 && c.n < 3)), out = [];
    cards.forEach(c => { c.style.zIndex = 5; put(c, { x: S.w / 2, y: PK.e.p.y, s: PK.w * 0.8 / W }); }); await wait(80); out.push(go(PK.e, { y: PK.e.p.y + 40, s: 1.12, o: 0 }, 300));
    order.forEach((c, i) => out.push(go(c, { y: PK.e.p.y - PK.h * 0.4, x: S.w / 2 + (i - 1.5) * 60, r: (i - 1.5) * 9 }, 260, { delay: i * 50 }).then(() => go(c, Object.assign({}, g[i], { r: rnd(-3, 3) }), 420, { easing: 'cubic-bezier(.2,1.25,.4,1)' }))));
    const at = chipRow(chips, S.h - 88 - row / 2 + 2); chips.forEach((c, i) => { put(c, { x: S.w / 2 - 60, y: PK.e.p.y, s: 0.4 }); out.push(go(c, Object.assign({ o: 1 }, at[i]), 620, { delay: 160 + i * 60 })); }); await Promise.all(out); PK.e.remove();
    cards.forEach(c => { if (RAR[c.c.r][2] > 1) c.classList.add('hot'); }); hintAt(S.h - 62); say('TAP A CARD TO FLIP IT', 'or drag your finger across them all'); let left = cards.length; const tok = run;
    await new Promise((ok, no) => { let down = false; const turn = e => { if (tok !== run) return end(no, STOP); const c = hit(e, cards); if (!c || c.up) return; const R = RAR[c.c.r]; c.classList.remove('hot'); c.style.zIndex = 8; const s = c.p.s; go(c, { s: s * 1.08, r: 0 }, 150).then(() => go(c, { s }, 300)).catch(() => { }); flip(c, 420).then(() => { c.tagged = 1; tagOn(c, clamp(0.82 / s * 0.9, 0.8, 2.2)); shineOn(c); spark(c.p.x, c.p.y, 8 + R[2] * 30, [R[1], '#ffffff'], { v: 320 + R[2] * 220, sx: W * s * 0.4, sy: H * s * 0.4 }); if (R[2] > 1) wave(c.p.x, c.p.y, R[1]); if (!--left) end(ok); }).catch(no); };
        const end = (f, v) => { stage.removeEventListener('pointerdown', d0); stage.removeEventListener('pointermove', mv); removeEventListener('pointerup', up); f(v); }, d0 = e => { down = true; turn(e); }, mv = e => { if (down) turn(e); }, up = () => { down = false; }; stage.addEventListener('pointerdown', d0); stage.addEventListener('pointermove', mv); addEventListener('pointerup', up); undoB = () => end(no, STOP); });
    undoB = null; say(''); await wait(250); await spread(d, order, chips, 260); return { cards: order, chips };
}

// ── C: HOLD TO CRACK ──
function shards(n) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-0.12, 0.12); pts.push([50 + Math.cos(a) * 95, 50 + Math.sin(a) * 95, a]); } return pts.map((p, i) => { const q = pts[(i + 1) % n]; return { a: (p[2] + (i + 1 === n ? q[2] + 6.283 : q[2])) / 2, poly: `50% 50%,${p[0].toFixed(1)}% ${p[1].toFixed(1)}%,${q[0].toFixed(1)}% ${q[1].toFixed(1)}%` }; }); }
async function wayC(d) {
    const K0 = PK, R = RAR[best(d).r], tok = run, ms = CALM ? 500 : 1150; say('PRESS AND HOLD', 'until it cracks'); hintAt(K0.e.p.y + K0.h / 2 + 14); K0.p.insertAdjacentHTML('beforeend', '<svg class="ring" viewBox="0 0 150 150" style="opacity:0"><circle cx="75" cy="75" r="64"/><circle cx="75" cy="75" r="64" pathLength="1" transform="rotate(-90 75 75)"/></svg>');
    const lines = []; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.283 + rnd(-0.2, 0.2), x = 282 + Math.cos(a) * 30, y = 400 + Math.sin(a) * 30, s = `M${x.toFixed(0)} ${y.toFixed(0)}`; for (let j = 0; j < 5; j++) { a += rnd(-0.5, 0.5); const l = rnd(50, 95); x = clamp(x + Math.cos(a) * l, 8, 556); y = clamp(y + Math.sin(a) * l * 1.3, 64, 736); s += `L${x.toFixed(0)} ${y.toFixed(0)}`; } lines.push(s); }
    K0.p.insertAdjacentHTML('beforeend', `<svg class="cracks" viewBox="0 0 564 800" preserveAspectRatio="none">${lines.map(l => `<path class="g" pathLength="1" d="${l}"/><path pathLength="1" d="${l}"/>`).join('')}</svg>`); const paths = [...K0.p.querySelectorAll('.cracks path')], ring = K0.p.querySelector('.ring');
    await new Promise((ok, no) => { let v = 0, down = false, t0 = 0, lastN = 0; const p = K0.p, f = n => { if (tok !== run) return no(STOP); const dt = n - t0; t0 = n; v = clamp(v + (down ? dt / ms : -dt / 420), 0, 1); paths.forEach((q, i) => { q.style.strokeDashoffset = 1 - clamp(v * 1.5 - (i >> 1) * 0.055, 0, 1); }); ring.style.opacity = v > 0 ? 1 : 0; ring.lastElementChild.style.strokeDashoffset = 1 - v; const j = CALM ? 0 : v * v * 9; K0.e.style.transform = `translate3d(${K0.e.p.x + rnd(-j, j)}px,${K0.e.p.y + rnd(-j, j)}px,0) scale(${1 + v * 0.09}) rotate(${rnd(-j, j) * 0.18}deg)`; document.body.classList.toggle('tense', v > 0.25); if (v > 0.15 && n - lastN > 60) { lastN = n; spark(K0.e.p.x, K0.e.p.y, 1 + Math.floor(v * 4), [R[1], '#ffffff'], { v: 200 + v * 500, sx: K0.w * 0.3, sy: K0.h * 0.3, l: 0.5, g: 0, z: 0.7 }); } if (v >= 1) { p.onpointerdown = null; removeEventListener('pointerup', up); removeEventListener('pointercancel', up); return ok(); } if (down || v > 0) requestAnimationFrame(f); }; const up = () => { down = false; }; p.onpointerdown = e => { e.preventDefault(); down = true; if (v <= 0) { t0 = performance.now(); requestAnimationFrame(f); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up); undoB = () => { p.onpointerdown = null; no(STOP); }; }); undoB = null;
    K0.open = true; skip.classList.add('off'); say(''); document.body.classList.remove('tense'); const x = K0.e.p.x, y = K0.e.p.y; for (const s of shards(13)) { const q = E('it shard', '', K0.e); q.style.cssText += `;background-image:url(${K0.id}.webp);clip-path:polygon(${s.poly});-webkit-clip-path:polygon(${s.poly})`; q.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(s.a) * rnd(300, 620)}px,${Math.sin(s.a) * rnd(260, 520) + 90}px) rotate(${rnd(-160, 160)}deg) scale(.8)`, opacity: 0 }], { duration: CALM ? 1 : rnd(560, 820), easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'forwards' }); } K0.p.remove();
    spark(x, y, 110, [R[1], '#ffffff', LOOK[K0.id]], { v: 1000, l: 1.2, sx: 60, sy: 80 }); wave(x, y, R[1], 700, 7); wave(x, y, '#ffffff', 900, 9);
    const cards = d.cards.map(cardEl), chips = d.energy.map(q => chipEl(q)), row = chips.length ? 78 : 0, g = grid(cards.length, 8, S.h - 88 - row, 0.98, d.cards.some(c => c.n > 1 && c.n < 3)), out = []; cards.forEach((c, i) => { c.style.zIndex = 5; c.up = 1; c.querySelector('.flip').style.transform = 'rotateY(180deg)'; put(c, { x, y, s: 0.35, r: (i - 1.5) * 14, o: 0 }); });
    cards.slice(0, -1).forEach((c, i) => out.push(go(c, Object.assign({ o: 1 }, g[i]), 560, { delay: 60 + i * 70, easing: 'cubic-bezier(.2,1.2,.4,1)' }).then(() => { c.tagged = 1; tagOn(c, clamp(0.82 / g[i].s * 0.9, 0.8, 2.2)); }))); const at = chipRow(chips, S.h - 88 - row / 2 + 2); chips.forEach((c, i) => { put(c, { x: x - 60, y, s: 0.4 }); out.push(go(c, Object.assign({ o: 1 }, at[i]), 620, { delay: 100 + i * 60 })); });
    const b = cards[cards.length - 1], bg = g[cards.length - 1]; b.style.zIndex = 12; await go(b, { o: 1, s: Math.min(1.2, (S.h - 170) / H), r: 0, y: S.h * 0.45 }, 480, { easing: 'cubic-bezier(.2,1.4,.4,1)' }); shineOn(b); await Promise.all(out); await wait(380); await go(b, bg, 380); setTimeout(() => K0.e.remove(), 900); await spread(d, cards, chips, 120); return { cards, chips };
}

// ── one opening, start to end ──
const WAY = { A: wayA, B: wayB, C: wayC };
function clear() { run++; if (undoB) { const f = undoB; undoB = null; f(); } for (const a of [...live]) a.cancel(); live.clear(); onTap = null; zoomed = null; scrim.classList.remove('on'); document.body.classList.remove('tense'); for (const e of items) e.remove(); items = []; PK = null; summary = null; stage.classList.remove('many'); acts.classList.add('off'); acts.innerHTML = ''; say(''); }
const button = (t, f, main) => { const b = document.createElement('button'); b.textContent = t; if (main) b.className = 'main'; b.onclick = f; acts.appendChild(b); };
let haul = [], num = 0, cur = null;
async function start(again) {
    clear(); if (!again) { haul = []; num = 0; } const tok = run, P = PACKS[packId]; num++; document.documentElement.style.setProperty('--a', LOOK[packId]); $('#left').textContent = box ? `${P.name} · ${num} of 6` : ''; skip.classList.remove('off'); cur = deal(packId);
    const d = cur, ready = preload(d); packEl(packId, d); const to = Object.assign({}, PK.e.p); put(PK.e, { y: -PK.h, r: -8, s: 0.9 }); let got = null;
    try { skip.onclick = () => skipTo(d); await Promise.all([go(PK.e, { y: to.y, r: 0, s: 1 }, 620, { easing: 'cubic-bezier(.2,1.3,.4,1)' }), ready]); if (tok !== run) throw STOP; PK.shine.firstElementChild.animate([{ transform: 'translateX(-45%)' }, { transform: 'translateX(45%)' }], { duration: 900, easing: 'ease-in-out' }); got = await WAY[way](d); } catch (e) { if (e !== STOP) throw e; return; }
    finish(d, got);
}
function finish(d, got) { haul.push(d); summary = got.cards; skip.classList.add('off'); acts.innerHTML = ''; const P = PACKS[packId];
    if (box && num < 6) { button(`Next pack · ${num + 1} of 6`, () => start(true), 1); button('Open the rest', () => { while (haul.length < 6) haul.push(deal(packId)); whole(); }); } else if (box) button('See all six packs', whole, 1); else { button(`Open another · ◆${P.price}`, () => start(), 1); button('Done', () => start()); } acts.classList.remove('off'); hintAt(0); say(''); }
async function skipTo(d) { clear(); const tok = run; const cards = d.cards.map(cardEl), chips = d.energy.map(x => chipEl(x)); cards.forEach(c => put(c, { x: S.w / 2, y: S.h * 0.4, s: 0.4, o: 0 })); chips.forEach(c => put(c, { x: S.w / 2, y: S.h * 0.7 })); try { await preload(d); if (tok !== run) return; await spread(d, cards, chips, 260); } catch (e) { if (e !== STOP) throw e; return; } finish(d, { cards, chips }); }
async function whole() { clear(); const by = {}, en = {}; for (const d of haul) { for (const c of d.cards) (by[c.id] = by[c.id] || Object.assign({}, c, { n: 0 })).n += c.n; for (const [k, n] of d.energy) en[k] = (en[k] || 0) + n; } const l = Object.values(by).sort((a, b) => RAR[b.r][2] - RAR[a.r][2]), d = { cards: l, energy: Object.entries(en).sort((a, b) => b[1] - a[1]) }, tok = run; $('#left').textContent = '';
    const cards = l.map(cardEl), chips = d.energy.map(x => chipEl(x)); cards.forEach(c => put(c, { x: S.w / 2, y: S.h / 2, s: 0.2, o: 0 })); chips.forEach(c => put(c, { x: S.w / 2, y: S.h })); try { await preload(d); if (tok !== run) return; await spread(d, cards, chips, 420); } catch (e) { if (e !== STOP) throw e; return; } summary = cards; button(`Open another box · ◆${PACKS[packId].price * 5}`, () => start(), 1); button('Done', () => start()); acts.classList.remove('off'); }

// a tap: ends what is moving, or goes on; at the end it lifts a card up to read
let press = null; stage.addEventListener('pointerdown', e => { press = e.target.closest('button') ? null : { x: e.clientX, y: e.clientY }; });
stage.addEventListener('pointerup', e => { if (!press) return; press = null; if (summary) { if (live.size) return; if (zoomed) return zoom().catch(() => { }); const c = hit(e, summary); if (c) zoom(c).catch(() => { }); return; } if (onTap) return onTap(e); if (PK && !PK.open && PK.e.isConnected) return; if (way !== 'B' || !cur) hurry(); });
const marks = () => { document.querySelectorAll('#ways .tab').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === way)); document.querySelectorAll('#packs [data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === packId)); $('#box').setAttribute('aria-pressed', box); };
$('#ways').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { way = b.dataset.w; marks(); start(); } }; $('#packs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'box') box = !box; else packId = b.dataset.p; marks(); start(); };
function size() { const r = stage.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height); if (w === S.w && h === S.h) return; S = { w, h }; K = Math.min(2, devicePixelRatio || 1); cv.width = w * K; cv.height = h * K; marks(); start(); }
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(size, 200); }); document.addEventListener('gesturestart', e => e.preventDefault()); size();
