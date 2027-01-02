// THE DICE, THROWN (the owner, 2026-12-25: "I want an actual dice roll with each of the rolls. I want to like actually show a 3D physical roll, and then [...] it like has a little pin, and it pulls
// out, pops up, and it shows what the effect is, and you could click through it. And whenever you roll multiple rolls, it all does them all at the same time, and then pulls up the pop out for each of
// the rolls [...] shows the info"). The game rolls first (js/dicecore.js diceRoll: nothing here decides anything); this shows it: every die of the roll thrown at once over the battle, each rolling to
// a stop on the face it rolled, then a pin rising from each with its card. A tap while they roll lands them; a tap on a card opens it large, ◀ ▶ through them all; a tap anywhere else, or CONTINUE,
// goes on. The dice are the panel's own solids (js/dicecore.js _diceSolidBuild). Hidden till they land: what the chips and the log already know (body.dice-rolling, game.html).
// EVERY ROLL IN THE SAME BLOCK (the owner, the same day: "all of these different elements of the display to be in fitted little blocks of the screen [...] It needs to be the same size"): a tile a die, all
// one size whatever the die, the words or how many are thrown; in each, the words' block above (the same lines at the same places) and the tray below, the creature's picture
// on its left (the owner: "the pictures of the creatures [...] inside the tile to fill up the extra space") and its die rolling in on its right, every die drawn as wide as the others.
// Without a page that can draw it (the tests, no WebGL) or with CARD_BATTLE.diceShow false: the words over the followers, as before. THE AGENT'S, PROVISIONAL: every time, distance and place here.
const DICE_THROW = { after: 1150, time: 1250, late: 160, dist: 11, roll: 0.82, pop: 90, pitch: 70, wait: 4000 };   // ms after the round's band, of a roll, between the first and the last; how far a
// die comes (its half sizes) and over what radius it rolls; ms between the pins; the camera's angle down; ms the 3D dice are waited for (then their drawn icons)

// ── the roll itself, in plain numbers (no page: tests/diceroll.js) ──
const _drCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], _drDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const _drNorm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const _drMul = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]];
const _drTurn = (axis, a) => { const n = _drNorm(axis), s = Math.sin(a / 2); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a / 2)]; };
const _drApply = (q, v) => { const t = _drCross(q, v).map(x => x * 2), c = _drCross(q, t); return [0, 1, 2].map(i => v[i] + q[3] * t[i] + c[i]); };
function _drFace(geo, k) {   // a face's middle, its outward way (the d10's four-cornered faces are bent a little: across both corners) and its picture's up (the same reading as js/dicecore.js _diceSolidGeometry's)
    const pts = geo.f[k].map(i => geo.v[i]), cen = [0, 1, 2].map(m => pts.reduce((t, p) => t + p[m], 0) / pts.length), sub = (a, b) => a.map((x, i) => x - b[i]);
    let n = _drNorm(pts.length === 4 ? _drCross(sub(pts[2], pts[0]), sub(pts[3], pts[1])) : _drCross(sub(pts[1], pts[0]), sub(pts[2], pts[0]))); if (_drDot(n, cen) < 0) n = n.map(x => -x);
    const u = _drNorm(_drCross(Math.abs(n[1]) > 0.9 ? [0, 0, -1] : [0, 1, 0], n)); return { cen, n, up: _drCross(n, u) };
}
function diceRestTurn(geo, k) {   // how the die lies with face k up and its picture upright to whoever looks (up the screen: -z)
    const F = _drFace(geo, k), d = _drDot(F.n, [0, 1, 0]), q = d > 0.9999 ? [0, 0, 0, 1] : d < -0.9999 ? [1, 0, 0, 0] : _drTurn(_drCross(F.n, [0, 1, 0]), Math.acos(d)), w = _drApply(q, F.up);
    return _drMul(_drTurn([0, 1, 0], Math.atan2(w[0], -w[2])), q);
}
function diceLowest(geo, q) { let y = Infinity; for (const v of geo.v) y = Math.min(y, _drApply(q, v)[1]); return -y; }   // how high its middle is as it touches the floor, so turned
// the die at time t of its roll (0 thrown, 1 at rest): where it is along its way (`left`, still to go), how it is turned, how high. It turns by the way it goes, so it rolls and never slides; it hops as it is
// thrown, tips over its own edges (diceLowest) and rocks once as it stops
function diceThrowAt(geo, k, way, t) {
    const T = DICE_THROW, u = Math.max(0, Math.min(1, t)), run = Math.min(1, u / 0.86), rest = u > 0.86 ? (u - 0.86) / 0.14 : 0, left = T.dist * Math.pow(1 - run, 1.55), rock = rest > 0 && rest < 1 ? Math.sin(rest * Math.PI * 2) * 0.13 * (1 - rest) : 0;
    const q = _drMul(_drTurn(_drCross([0, 1, 0], way), -left / T.roll + rock), _drMul(_drTurn([0, 1, 0], left * 0.16), diceRestTurn(geo, k)));
    const hop = run < 0.62 ? Math.abs(Math.sin(Math.pow(run / 0.62, 0.8) * Math.PI * 3)) * 1.5 * Math.pow(1 - run / 0.62, 1.4) : 0;
    return { left, q, y: diceLowest(geo, q) + hop };
}
function diceFaceAt(faces, face, rnd) { const L = faces.map((f, i) => f === face ? i : -1).filter(i => i >= 0); return L.length ? L[Math.floor((rnd || Math.random)() * L.length) % L.length] : 0; }   // which of its faces that is (a die with four SHUT LIDs: any of them)

// ── what a card says ──
function diceThrowInfo(u, face, mine) {
    const d = diceCoreOf(u), cat = diceCategoryOf(face, d.family), lv = diceLevelOf(u, face);
    return { u, face, mine: !!mine, name: typeof _cbLogName === "function" ? _cbLogName(u) : "IT", cat, color: DICE_CATEGORIES[cat].color, label: diceFaceLabel(face), note: face === "coil" ? _diceCoilNote(u) : DICE_FACES[face].note,
        foot: DICE_CATEGORIES[cat].label + (lv ? " \u00b7 LEVEL " + lv : ""), level: lv ? "LEVEL " + lv + " \u00b7 " + diceLevelWords(u, face, lv) : "" };
}

// ── the page ──
// ONE SIZE OF TILE for the window: { w, h, info (the words' block), well (the tray), pic (the creature's picture, square), die (the die's middle, from the tile's left), px (a die's half width), lines (of its words) }
function diceTile(W, H) {
    const w = Math.floor(Math.min(306, W / 3 - 14)), lines = w < 290 ? 4 : 3, info = 82 + lines * 18, h = Math.floor(Math.min(info + 22 + 150, (H - 24 - 62) / 2)), well = h - info - 22; const px = Math.min(60, Math.floor(well / 2) - 12), pic = Math.min(well - 20, w - 2 * px - 34); return { w, h, info, well, lines, px, pic, die: Math.round((10 + pic + w) / 2) };
}
function diceEven(geo) { if (!geo.even) { const q = diceRestTurn(geo, 0); geo.even = 1 / Math.max(...geo.v.map(v => { const p = _drApply(q, v); return Math.hypot(p[0], p[2]); })); } return geo.even; }   // (seen from above every kind of die as wide as the others)
let _dr = null;       // the roll on show: { root, items, t0, landed, big, timer }
let _drStage = null;  // the dice's own canvas and scene, kept from roll to roll, let go with the battle
function diceShowCan() { return typeof window !== "undefined" && typeof document !== "undefined" && !!document.body && typeof window.WebGLRenderingContext !== "undefined" && typeof requestAnimationFrame === "function"; }
function diceShowOn() { return diceShowCan() && CARD_BATTLE.diceShow !== false && !(typeof showcaseOn === "function" && showcaseOn()); }
function diceShowing() { return !!_dr; }
function diceShowRolling() { return !!_dr && !_dr.landed; }   // (thrown and not down yet: what it will be is not told)
function _drStill() { return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches; }
function _drPlaces(items, W, H) {   // where each tile stands: theirs along the top, yours along the bottom; one side alone in the middle. x, y: its tray's middle, where its die stops
    const T = diceTile(W, H), both = items.some(i => i.mine) && items.some(i => !i.mine);
    for (const mine of [false, true]) { const L = items.filter(i => i.mine === mine), step = Math.min(W / 3, T.w + 40), x0 = W / 2 - step * (L.length - 1) / 2, top = both ? (mine ? H - 12 - T.h : 12) : (H - T.h) / 2;
        L.forEach((it, k) => { it.left = x0 + step * k - T.w / 2; it.x = it.left + T.die; it.top = top; it.y = top + T.info + 22 + T.well / 2; }); }
    return T;
}
// THE WORDS FIT THEIR BOXES (the owner, 2027-01-02, of the dice's tiles on a narrow screen, where the face's name read "BANK..." and its words were cut at the fourth line: "Can you make it
// to where you adjust the text to where it fits inside those boxes"). Once the tiles are on the page, each line that runs past its box is set smaller, half a point at a time, until it fits:
// whose die it is, the face's name and the foot on their one line; the face's words within their lines' height, the cut-off dots taken away while they fit. Never under DICE_FIT's least
// sizes: past that the dots come back. A narrow tile (DICE_FIT.narrow) also gives its words more of its width (game.html .dice-throw.narrow). Where the words already fit, nothing changes.
// The least sizes are the agent's, PROVISIONAL.
const DICE_FIT = { narrow: 200, step: 0.5, least: { ".dr-who": 8, ".dr-lab": 10, ".dr-foot": 8, ".dr-note": 8.5 }, lead: 1.26, two: 12 };   // (two: a name still too long at its least size stands on two lines at this size, and its words take the height that is left)
function _drWordsFit(D) {
    try { if (!D || !D.root || typeof getComputedStyle !== "function") return; if (D.T && D.T.w < DICE_FIT.narrow && D.root.classList) D.root.classList.add("narrow");
        for (const it of D.items) { const c = it.el; if (!c || !c.querySelector) continue;
            for (const sel of [".dr-who", ".dr-lab", ".dr-foot"]) { const e = c.querySelector(sel); if (!e || !e.clientWidth) continue; let px = parseFloat(getComputedStyle(e).fontSize) || 14; while (px > DICE_FIT.least[sel] && e.scrollWidth > e.clientWidth + 0.5) { px -= DICE_FIT.step; e.style.fontSize = px + "px"; } }
            const n = c.querySelector(".dr-note"), lab = c.querySelector(".dr-lab"); if (!n || !n.clientHeight) continue;
            if (lab && lab.scrollWidth > lab.clientWidth + 0.5) { const h0 = lab.offsetHeight; lab.style.fontSize = DICE_FIT.two + "px"; lab.style.lineHeight = (DICE_FIT.two * 1.12).toFixed(1) + "px"; lab.style.whiteSpace = "normal"; lab.style.height = "auto"; const more = lab.offsetHeight - h0; if (more > 0) n.style.height = Math.max(20, n.clientHeight - more) + "px"; }   /* (a long name on two lines) */
            n.style.display = "block"; n.style.webkitLineClamp = "unset"; let px = parseFloat(getComputedStyle(n).fontSize) || 14;
            while (px > DICE_FIT.least[".dr-note"] && n.scrollHeight > n.clientHeight + 0.5) { px -= DICE_FIT.step; n.style.fontSize = px + "px"; n.style.lineHeight = (px * DICE_FIT.lead).toFixed(1) + "px"; }
            if (n.scrollHeight > n.clientHeight + 0.5) { n.style.display = ""; n.style.webkitLineClamp = ""; } }   /* (still too long at the least size: its dots again) */
    } catch (e) { /* the words as they were */ }
}
function diceRollShow(list, opt) {   // list: [[follower, face]], just rolled
    if (!diceShowOn() || !list || !list.length) return false; diceShowClose(); const O = opt || {}, mine = u => _cbSquad().indexOf(u) >= 0;
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    const root = el("div", "dice-throw"); root.id = "diceThrow"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Dice rolled"); const W = window.innerWidth, H = window.innerHeight;
    const items = list.map(([u, face]) => Object.assign(diceThrowInfo(u, face, mine(u)), { done: false })); const T = _drPlaces(items, W, H);
    const D = _dr = { root, items, T, t0: performance.now() + (O.now ? 60 : DICE_THROW.after), landed: false, big: -1, W, H, dice: null };
    const holder = el("div", "dr-dice"); root.appendChild(holder); D.holder = holder;
    items.forEach((it, i) => {
        const t = el("div", "dr-tile " + (it.mine ? "mine" : "foe")); t.style.cssText = "left:" + Math.round(it.left) + "px;top:" + Math.round(it.top) + "px;width:" + T.w + "px;height:" + T.h + "px"; t.style.setProperty("--k", it.color); t.style.setProperty("--info", T.info + "px"); t.style.setProperty("--well", T.well + "px"); t.style.setProperty("--lines", T.lines); t.style.setProperty("--pic", T.pic + "px"); t.style.setProperty("--die", T.die + "px");
        t.appendChild(el("i", "dr-well")); t.appendChild(_drPicture(it.u)); const c = el("button", "dr-pop"); c.type = "button"; c.appendChild(el("span", "dr-who", it.name)); c.appendChild(el("b", "dr-lab", it.label)); c.appendChild(el("span", "dr-note", it.note)); c.appendChild(el("span", "dr-foot", it.foot));
        t.appendChild(c); t.appendChild(el("i", "dr-pin")); c.addEventListener("click", ev => { ev.stopPropagation(); diceShowBig(i); }); holder.before(t); it.el = c; it.tile = t; });
    const go = el("button", "dr-go", "CONTINUE \u25b8"); go.type = "button"; go.addEventListener("click", ev => { ev.stopPropagation(); diceShowClose(); }); root.appendChild(go);
    root.addEventListener("click", () => { if (_dr !== D) return; if (!D.landed) diceShowLand(); else if (D.big >= 0) diceShowBig(-1); else diceShowClose(); });
    D.key = ev => { if (ev.key === "Escape" || ev.key === "Enter") { ev.preventDefault(); if (!D.landed) diceShowLand(); else if (D.big >= 0) diceShowBig(-1); else diceShowClose(); } else if (D.big >= 0 && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) diceShowBig((D.big + (ev.key === "ArrowRight" ? 1 : D.items.length - 1)) % D.items.length); };
    document.addEventListener("keydown", D.key); document.body.classList.add("dice-rolling"); document.body.appendChild(root); _drWordsFit(D);
    if (_drStill()) D.t0 = -1e9;
    _diceLoadThree().then(THREE => { if (_dr === D) _drBuild(THREE, D); }).catch(() => { if (_dr === D) _drFlat(D); });
    requestAnimationFrame(() => _drTick(D)); return true;
}
// THE CREATURE'S PICTURE (js/commandcenter.js _ccThumb, the whole of its frame): every one in the middle and as large as the others, whatever its own frame left round it (the owner's rule of one size)
function _drPicture(u) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; cv.className = "dr-pic"; const src = document.createElement("canvas"); src.width = src.height = 288; src._ccWhole = true; let n = 0;
    const draw = () => { try { if (u && u.mudpup && typeof mudpupPic === "function") mudpupPic(src); else if (typeof _ccThumb === "function") _ccThumb(src, u); _drFit(src, cv); } catch (e) {} if (++n < 10) setTimeout(() => { if (cv.isConnected) draw(); }, 300); }; draw(); return cv;   // (again as its picture arrives)
}
function _drBounds(on, N) {   // the largest piece of an N by N grid of filled squares (a bubble or a spark beside it left out): [x0, y0, x1, y1], or null
    const seen = new Uint8Array(N * N); let best = null, most = 0;
    for (let s = 0; s < N * N; s++) { if (!on[s] || seen[s]) continue; const Q = [s], b = [N, N, 0, 0]; seen[s] = 1; let k = 0;
        while (Q.length) { const c = Q.pop(), x = c % N, y = (c - x) / N; k++; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x + 1); b[3] = Math.max(b[3], y + 1);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, m = Y * N + X; if (X >= 0 && Y >= 0 && X < N && Y < N && on[m] && !seen[m]) { seen[m] = 1; Q.push(m); } } }
        if (k > most) { most = k; best = b; } }
    return best;
}
function _drFit(src, cv) {
    const g = cv.getContext("2d"), W = src.width, N = 72, q = W / N, on = new Uint8Array(N * N); let b = null;
    try { const d = src.getContext("2d").getImageData(0, 0, W, W).data; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 60) on[Math.floor(y / q) * N + Math.floor(x / q)] = 1; b = _drBounds(on, N); } catch (e) {}
    g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingQuality = "high"; if (!b) { g.drawImage(src, 0, 0, cv.width, cv.height); return; }
    const x = b[0] * q, y = b[1] * q, w = (b[2] - b[0]) * q, h = (b[3] - b[1]) * q, k = cv.width * 0.86 / Math.max(w, h); g.drawImage(src, x, y, w, h, (cv.width - w * k) / 2, (cv.height - h * k) / 2, w * k, h * k);
}
function _drFlat(D) { if (D.flat || D.ready) return; D.flat = true; for (const it of D.items) { const c = document.createElement("canvas"); c.width = c.height = 128; c.className = "dr-flat"; c.style.cssText = "left:" + (it.x - D.T.px) + "px;top:" + (it.y - D.T.px) + "px;width:" + D.T.px * 2 + "px;height:" + D.T.px * 2 + "px"; try { _diceIcon(c.getContext("2d"), it.u, it.face); } catch (e) {} D.root.appendChild(c); } }   // (no 3D: the die's drawn icon, still)
function _drStageOf(THREE) {
    if (_drStage) return _drStage; const cv = document.createElement("canvas"), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 400); scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a2338, 0.8));
    const key = new THREE.DirectionalLight(0xffffff, 1.25); key.position.set(-6, 18, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); const S = key.shadow.camera; S.left = S.bottom = -15; S.right = S.top = 15; S.near = 1; S.far = 50; key.shadow.bias = -0.0006; scene.add(key);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.34 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    return (_drStage = { THREE, cv, r, scene, cam, dice: new Map() });
}
function _drDie(S, u) {   // a follower's die, made once a battle (again if its form or its behaviour changed)
    const d = diceCoreOf(u), sig = d.family + "|" + d.trait + "|" + (u.element || ""), was = S.dice.get(u); if (was && was.sig === sig) return was; if (was) for (const x of was.made) x.dispose();
    const made = [], B = _diceSolidBuild(S.THREE, u, { track: x => { made.push(x); return x; }, lite: true, aniso: Math.min(4, S.r.capabilities.getMaxAnisotropy()) }); const o = { sig, made, die: B.die, geo: B.geo, mats: B.materials }; S.dice.set(u, o); return o;
}
function _drBuild(THREE, D) {
    try {
        const S = _drStageOf(THREE), cam = S.cam, p = DICE_THROW.pitch * Math.PI / 180, far = D.H / 2 / Math.tan(13 * Math.PI / 180) / D.T.px;
        S.r.setSize(D.W, D.H, true); cam.aspect = D.W / D.H; cam.position.set(0, Math.sin(p) * far, Math.cos(p) * far); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); D.holder.appendChild(S.cv); D.dice = []; let k = 0;
        const next = () => { if (_dr !== D || D.flat) return; if (k >= D.items.length) { D.ready = true; return; }   // (one a frame, while the round's band is up: no hitch)
            const it = D.items[k++], o = _drDie(S, it.u), ray = new THREE.Vector3(it.x / D.W * 2 - 1, 1 - it.y / D.H * 2, 0.5).unproject(cam).sub(cam.position).normalize(), n = diceFaceAt(diceCoreOf(it.u).faces, it.face), even = diceEven(o.geo), rest = even * diceLowest(o.geo, diceRestTurn(o.geo, n)), at = cam.position.clone().addScaledVector(ray, (rest - cam.position.y) / ray.y);
            const side = (Math.random() - 0.5) * 0.7, way = _drNorm([side, 0, it.mine ? -1 : 1]); o.die.visible = false; o.die.scale.setScalar(even); S.scene.add(o.die); D.dice.push({ it, o, n, at, way, even, late: Math.random() * DICE_THROW.late }); requestAnimationFrame(next); };
        next();
    } catch (e) { if (typeof console !== "undefined" && console.warn) console.warn("the dice could not be thrown: " + (e && e.message)); _drFlat(D); }
}
function _drTick(D) {
    if (_dr !== D) return; if (_cb.phase !== "on" || _cb.playing) { diceShowClose(); return; }   // (the battle went on without it)
    const now = performance.now(), T = DICE_THROW; if (!D.flat && !D.ready) { if (D.from === undefined) D.from = Math.max(now, D.t0); if (now > D.from + T.wait) { _drFlat(D); D.t0 = now - 200; } else if (now > D.t0 - 40) D.t0 = now + 40; }   // (still being made: the throw waits for it, not for ever)
    const t = now - D.t0; D.root.classList.toggle("on", t > -250);
    if (D.ready && !D.still) { let all = true;
        for (const q of D.dice) { const u = D.landed ? 1 : (t - q.late) / T.time; q.o.die.visible = u > 0; if (u < 1) all = false; const P = diceThrowAt(q.o.geo, q.n, q.way, u); q.o.die.quaternion.set(P.q[0], P.q[1], P.q[2], P.q[3]); q.o.die.position.set(q.at.x - q.way[0] * P.left, P.y * q.even, q.at.z - q.way[2] * P.left); }
        if (t > -60 || D.landed) _drStage.r.render(_drStage.scene, _drStage.cam); if (all) { D.still = true; for (const q of D.dice) _drLight(q, 0.3); _drStage.r.render(_drStage.scene, _drStage.cam); diceShowLand(); } }   // (at rest: drawn once and left)
    else if (D.flat && t > 200) diceShowLand();
    requestAnimationFrame(() => _drTick(D));
}
function _drLight(q, k) { const m = q.o.mats[q.n]; if (!m || !m.emissive) return; if (!m._e0) m._e0 = { c: m.emissive.getHex(), i: m.emissiveIntensity }; if (k) { m.emissive.set(q.it.color); m.emissiveIntensity = k; } else { m.emissive.setHex(m._e0.c); m.emissiveIntensity = m._e0.i; } }   // (the face it rolled, lit in its colour)
function diceShowLand() {   // the dice down (a tap lands them at once): the pins rise, one after another
    const D = _dr; if (!D || D.landed || (!D.ready && !D.flat)) return; D.landed = true; D.root.classList.add("on", "landed"); document.body.classList.remove("dice-rolling");
    D.items.forEach((it, i) => setTimeout(() => { if (_dr === D) it.tile.classList.add("up"); }, _drStill() ? 0 : i * DICE_THROW.pop));
}
function diceShowBig(i) {   // one card large, and through them all; -1: back to them
    const D = _dr; if (!D || !D.landed) return; if (D.bigEl) { D.bigEl.remove(); D.bigEl = null; } D.items.forEach(it => it.tile.classList.remove("sel")); const n = D.items.length; if (i < 0) { D.big = -1; D.root.classList.remove("one"); return; }
    i = ((i % n) + n) % n; D.big = i; const it = D.items[i], b = document.createElement("div"); b.className = "dr-big " + (it.mine ? "mine" : "foe"); b.style.setProperty("--k", it.color); D.root.classList.add("one"); it.tile.classList.add("sel");
    const add = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; b.appendChild(e); return e; }, two = add("div", "dr-two"); two.appendChild(_drPicture(it.u)); const cv = two.appendChild(document.createElement("canvas")); cv.className = "dr-face"; cv.width = cv.height = 160; try { _diceGlyph(cv.getContext("2d"), it.face, 80, 80, 54, it.color); } catch (e) {}
    add("span", "dr-who", it.name + (it.mine ? "" : " \u00b7 ENEMY")); add("b", "dr-lab", it.label); add("span", "dr-cat", DICE_CATEGORIES[it.cat].label); add("span", "dr-note", it.note); if (it.level) add("span", "dr-lv", it.level); add("span", "dr-till", "UNTIL ITS NEXT ROLL");
    if (n > 1) { const nav = add("div", "dr-nav"), step = (d, w, l) => { const e = document.createElement("button"); e.type = "button"; e.textContent = w; e.setAttribute("aria-label", l); e.addEventListener("click", ev => { ev.stopPropagation(); diceShowBig((D.big + d + n) % n); }); nav.appendChild(e); };
        step(-1, "\u25c0", "The one before"); const c = document.createElement("i"); c.textContent = (i + 1) + " / " + n; nav.appendChild(c); step(1, "\u25b6", "The next one"); }
    b.addEventListener("click", ev => ev.stopPropagation()); D.root.appendChild(b); D.bigEl = b;
}
function diceShowClose() {
    const D = _dr; if (!D) return false; _dr = null; document.removeEventListener("keydown", D.key); document.body.classList.remove("dice-rolling"); if (D.dice && _drStage) for (const q of D.dice) { _drLight(q, 0); _drStage.scene.remove(q.o.die); }
    D.root.classList.add("off"); const gone = () => D.root.remove(); if (_drStill()) gone(); else setTimeout(gone, 180); return true;
}
function diceShowEnd() {   // the battle over: the dice, their pictures and their canvas let go
    diceShowClose(); const S = _drStage; if (!S) return; _drStage = null; for (const o of S.dice.values()) for (const x of o.made) { try { x.dispose(); } catch (e) {} } try { S.r.dispose(); if (S.r.forceContextLoss) S.r.forceContextLoss(); } catch (e) {} S.cv.remove();
}
