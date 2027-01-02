// ─────────────────────────────────────────────────────────
//  FOLLOWER PROJECTILE RENDERING (element-specific visuals)
// ─────────────────────────────────────────────────────────
// A FUN GLOWY BLOB (the Ember Hood's FIREBALL): flat colours, no gradient: a faint wide halo, a wobbling orange body that stretches along its flight, a lighter rim, a bright spot, and three little blobs shed behind it.
// No shadowBlur and no radial gradient (the effects plan, docs/EFFECTS.md); a few small fills.
const _FIRE_BLOB = { trail: '#ff7a1a', halo: '#ff9a2a', body: '#ff7a14', rim: '#ffb33a', spot: '#fff1a8' }, _ICE_BLOB = { trail: '#7fcfff', halo: '#b8e8ff', body: '#7fd0ff', rim: '#c4eeff', spot: '#ffffff' };   // (the blob's flat colours: fire, frost)
function _drawFireBlob(ctx, p, sx, sy, pal) {
    pal = pal || _FIRE_BLOB;
    const f = p.frame || 0, R = (p.radius || 5) * 2.1, vx = p.vx || 0, vy = p.vy || 0;
    let ux = isoDX(vx, vy), uy = isoDY(vx, vy); const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;   // (its way on the screen)
    const ang = Math.atan2(uy, ux), blob = (x, y, r, wob, fill, a) => {
        ctx.globalAlpha = a; ctx.fillStyle = fill; ctx.beginPath();
        for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI * 2, k = 1 + wob * (0.55 * Math.sin(3 * t + f * 0.33) + 0.45 * Math.sin(2 * t - f * 0.23)), s = 1 + 0.16 * Math.cos(t - ang) * 0 , px = Math.cos(t) * r * k, py = Math.sin(t) * r * k;
            const cx = Math.cos(ang), sn = Math.sin(ang), qx = px * cx + py * sn, qy = -px * sn + py * cx;   // (squashed across its flight, stretched along it)
            const ex = qx * 1.18, ey = qy * 0.86, X = x + ex * cx - ey * sn, Y = y + ex * sn + ey * cx; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
        ctx.closePath(); ctx.fill(); };
    ctx.globalAlpha = 1;
    for (let i = 3; i >= 1; i--) { const d = R * (0.95 + i * 0.85), w = 0.35 + 0.2 * Math.sin(f * 0.4 + i * 2.1); blob(sx - ux * d + uy * R * 0.25 * Math.sin(f * 0.3 + i), sy - uy * d - ux * R * 0.25 * Math.sin(f * 0.3 + i), R * (0.62 - i * 0.13), w, pal.trail, 0.55 - i * 0.12); }   // (the little blobs it sheds, smaller and fainter the farther back)
    blob(sx, sy, R * 1.75, 0.1, pal.halo, 0.22);   // the halo
    blob(sx, sy, R * 1.12, 0.16, pal.body, 0.95);   // the body
    blob(sx, sy, R * 0.84, 0.18, pal.rim, 1);       // the lighter rim of its middle
    blob(sx - R * 0.26, sy - R * 0.3, R * 0.34, 0.2, pal.spot, 1);   // the bright spot
    ctx.globalAlpha = 1;
}
// THE HORNSHELL's EVERYDAY SHOT (the owner, 2026-11-12: "a 3D ring of water looking substance. It's glowing blue goo that shoots at the enemy"): a ring of glowing blue goo flying at the enemy, seen at a slant and turning as it goes: a tube of
// goo (three flat strokes, dark to light, and a shine along its upper edge), a faint glow round it, and drops of goo shed behind. Flat colours only, as the effects plan asks (docs/EFFECTS.md): a few strokes and fills.
function _drawGooRing(ctx, p, sx, sy) {
    const f = p.frame || 0, R = (p.radius || 5) * 2.7 * (1 + 0.05 * Math.sin(f * 0.5)), vx = p.vx || 0, vy = p.vy || 0;
    let ux = isoDX(vx, vy), uy = isoDY(vx, vy); const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;   // (its way on the screen)
    const ang = Math.atan2(uy, ux), tilt = 0.38 + 0.4 * Math.abs(Math.sin(f * 0.13)), rot = ang + Math.PI / 2;   // (a ring flying head on is seen edge-on; it turns, so it shows its hole and its face in turn)
    ctx.globalAlpha = 1; ctx.fillStyle = '#2f9bff';
    for (let i = 1; i <= 3; i++) { const d = R * (0.9 + i * 0.75), r = R * (0.34 - i * 0.07), w = Math.sin(f * 0.35 + i * 2) * R * 0.18; ctx.globalAlpha = 0.6 - i * 0.14; ctx.beginPath(); ctx.arc(sx - ux * d - uy * w, sy - uy * d + ux * w, Math.max(1, r), 0, Math.PI * 2); ctx.fill(); }   // (drops of goo behind it)
    ctx.lineCap = 'round';
    const ring = (rx, ry, w, col, a) => { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, rot, 0, Math.PI * 2); ctx.stroke(); };
    ring(R * 1.12, R * 1.12 * tilt, R * 0.95, '#6fd8ff', 0.2);   // the glow
    ring(R, R * tilt, R * 0.62, '#1d73d6', 1);                    // the tube, in shade
    ring(R, R * tilt, R * 0.44, '#38a8ff', 1);                    // its body
    ring(R, R * tilt, R * 0.2, '#8fe3ff', 1);                     // its bright core
    ctx.globalAlpha = 1; ctx.strokeStyle = '#eaffff'; ctx.lineWidth = Math.max(1.2, R * 0.1); ctx.beginPath(); ctx.ellipse(sx, sy - R * 0.06, R * 0.97, R * tilt * 0.97, rot, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();   // (the shine along its upper edge)
    ctx.globalAlpha = 1;
}
// THE THUNDERHEAD's EVERYDAY SHOT (the owner, 2026-11-12: "It should have like a string of lightning that connects and breaks off at some point"): the shot flies at the enemy trailing a jagged string of lightning that is still
// joined to the Thunderhead, tighter and brighter the farther it stretches; at THUNDER_SNAP tiles it SNAPS off at the Thunderhead's end (a few sparks there), and the string is pulled on after the shot, shrinking away as it
// goes. Flat strokes only (the effects plan, docs/EFFECTS.md). The shot, its damage, speed and CHAIN LIGHTNING's jumps are as they were; the body does not change.
const THUNDER_SNAP = 1.5, THUNDER_PULL = 1.3;
function _boltPath(ctx, ax, ay, bx, by, seed, jit) {
    const n = 9, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; ctx.beginPath(); ctx.moveTo(ax, ay);
    for (let i = 1; i < n; i++) { const u = i / n, h = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453, r = (h - Math.floor(h)) * 2 - 1, w = jit * Math.sin(Math.PI * u) * r; ctx.lineTo(ax + dx * u + nx * w, ay + dy * u + ny * w); }
    ctx.lineTo(bx, by); ctx.stroke();
}
function _drawThunderBolt(ctx, p, sx, sy) {
    const f = p.frame || 0, r = p.radius || 5, src = p.source, seed = Math.floor(f / 2) + 1;
    let ox = 0, oy = -26, dist = 0;   // (where the Thunderhead is, from the shot, on the screen: its body's middle; and how far the shot has gone, in tiles)
    if (src && typeof src.x === "number") { const wx = src.x - p.x, wy = src.y - p.y; ox = isoDX(wx, wy); oy = isoDY(wx, wy) - 26; dist = Math.hypot(wx, wy); }
    const stroke = (w, col, a) => { ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let s = 0;   // how much of the string has gone: 0 whole, 1 gone
    if (dist > THUNDER_SNAP) s = Math.min(1, (dist - THUNDER_SNAP) / THUNDER_PULL);
    if (s < 1) { const ax = sx + ox * (1 - s), ay = sy + oy * (1 - s), jit = 5 + 7 * Math.min(1, dist / THUNDER_SNAP) * (1 - s);   // (the string's far end rides in towards the shot as it is pulled on)
        const a = 1 - 0.75 * s, wd = 1 - 0.5 * s;
        stroke(6 * wd, '#ffe84a', 0.28 * a); _boltPath(ctx, ax, ay, sx, sy, seed, jit * 1.2);
        stroke(3 * wd, '#fff27a', 0.9 * a); _boltPath(ctx, ax, ay, sx, sy, seed, jit);
        stroke(1.2, '#ffffff', a); _boltPath(ctx, ax, ay, sx, sy, seed, jit);
        if (s > 0 && s < 0.5) { stroke(1.6, '#ffffff', 1 - s * 2); for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + seed, l = 5 + 6 * ((i * 7 + seed) % 3); ctx.beginPath(); ctx.moveTo(sx + ox, sy + oy); ctx.lineTo(sx + ox + Math.cos(an) * l, sy + oy + Math.sin(an) * l); ctx.stroke(); } } }   // (the sparks where it snapped, at the Thunderhead)
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#ffe84a'; ctx.beginPath(); ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2); ctx.fill();   // (the shot: a halo, a bright ball and a hot core)
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff27a'; ctx.beginPath(); ctx.arc(sx, sy, r * 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy, r * 0.65, 0, Math.PI * 2); ctx.fill();
    stroke(1.4, '#fff9b0', 0.9); for (let i = 0; i < 4; i++) { const an = f * 0.4 + i * Math.PI / 2, l = r * (1.9 + 0.7 * Math.sin(f * 0.6 + i * 2)); ctx.beginPath(); ctx.moveTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); ctx.lineTo(sx + Math.cos(an) * l, sy + Math.sin(an) * l); ctx.stroke(); }   // (a few arcs off it)
    ctx.globalAlpha = 1;
}
// THE ROTSHARD's EVERYDAY SHOT, CORRODE SHOT (the owner, 2026-11-12: "the corrode shot should look like a shocking soul blob that hits the target"; "It should be the same color as [the Rotshard]"; "no gradient just highlighter
// color"; then, of the first draft: "it shouldn't have a fucking skull in it. And the lightning looks bad. It should [...] look like it's zooming, even though it's a slow-moving projectile. But it's like smoke, lightning
// [...] it should be kind of dullish"): a blob of the Rotshard's own crystal green, no face, stretched along its flight, with speed streaks and a long smoky tail behind it, and dull SMOKE-LIGHTNING snapping off it: ragged
// arcs in a muddy grey-green with puffs of smoke along them, drifting back. Flat colours, no gradient and no shadow (the effects plan, docs/EFFECTS.md).
const _SOUL = { body: '#9adeae', lit: '#c4eed0', smoke: '#6f8f7c', arc: '#a9c4b3', tail: '#68c58a' };
function _drawSoulBlob(ctx, p, sx, sy) {
    const f = p.frame || 0, R = (p.radius || 5) * 2.3, vx = p.vx || 0, vy = p.vy || 0;
    let ux = isoDX(vx, vy), uy = isoDY(vx, vy); const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;   // (its way on the screen)
    const ang = Math.atan2(uy, ux), cx = Math.cos(ang), sn = Math.sin(ang);
    const blob = (x, y, r, wob, fill, a, st) => { ctx.globalAlpha = a; ctx.fillStyle = fill; ctx.beginPath();   // (st: how much it is stretched along its flight)
        for (let i = 0; i <= 18; i++) { const t = i / 18 * Math.PI * 2, k = 1 + wob * (0.5 * Math.sin(3 * t + f * 0.4) + 0.4 * Math.sin(2 * t - f * 0.27)), qx = Math.cos(t) * r * k * st, qy = Math.sin(t) * r * k * 0.8, X = x + qx * cx - qy * sn, Y = y + qx * sn + qy * cx; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
        ctx.closePath(); ctx.fill(); };
    const seed = Math.floor(f / 2);
    // speed streaks: long strips behind it along its flight, wide where they leave the blob and tapering to a point (so it looks like it is zooming; it is slow)
    for (let i = 0; i < 4; i++) { const off = (i - 1.5) * R * 0.42, len = R * (3.2 + 0.9 * ((seed + i * 2) % 3)), ox = -uy * off, oy = ux * off, w0 = R * (0.3 - 0.06 * (i % 2)), x0 = sx + ox - ux * R * 0.7, y0 = sy + oy - uy * R * 0.7;
        ctx.globalAlpha = 0.5 - i % 2 * 0.15; ctx.fillStyle = _SOUL.tail; ctx.beginPath(); ctx.moveTo(x0 - uy * w0, y0 + ux * w0); ctx.lineTo(x0 + uy * w0, y0 - ux * w0); ctx.lineTo(x0 - ux * len, y0 - uy * len); ctx.closePath(); ctx.fill(); }
    for (let i = 5; i >= 1; i--) { const d = R * (0.9 + i * 0.95), w = Math.sin(f * 0.45 + i * 1.9) * R * 0.16; blob(sx - ux * d - uy * w, sy - uy * d + ux * w, R * (0.72 - i * 0.1), 0.3, _SOUL.tail, 0.55 - i * 0.09, 1.5); }   // (the smoky tail, long and drawn out)
    blob(sx, sy, R, 0.14, _SOUL.body, 1, 1.45);
    blob(sx - R * 0.15, sy - R * 0.3, R * 0.5, 0.2, _SOUL.lit, 1, 1.35);   // (a lighter facet)
    // dull smoke-lightning: wisps in muddy grey-green curling off the blob, waving as they go (smooth curves, not zigzags: the owner, 2026-11-12: "Smoother bolts"), drifting back a little with its flight and flickering in length; each
    // is a TAPER: its smoky border and its core are thickest where it leaves the blob and thin to nothing at its tip ("make the streaks / bolts have borders that get bigger towards the shard"), with a puff of smoke near its end
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
        const h = Math.sin((seed * 3 + i * 7) * 12.9898) * 43758.5453, a0 = ang + Math.PI + (i - 1.5) * 0.95 + ((h - Math.floor(h)) - 0.5) * 0.3, kz = 0.35 + 0.65 * Math.abs(i - 1.5) / 1.5, len = R * kz * (1.5 + 0.6 * Math.sin(f * 0.37 + i * 2.1)), N = 12, pts = [];   // (kz: the nearer a wisp is to the very back, the smaller: the owner, 2026-11-12, "make them smaller towards the back of the projectile")   // (they come off its sides and back, never towards where it is going: the owner, 2026-11-12, "more like flex coming off, not angled towards the spot aimed")
        for (let k = 0; k <= N; k++) { const t = k / N, d = R * 0.9 + len * t, wv = R * 0.55 * Math.sin(t * 7 + f * 0.33 + i * 2.4) * (0.25 + t), dr = t * t * R * 1.1; pts.push([sx + Math.cos(a0) * d - Math.sin(a0) * wv - ux * dr, sy + Math.sin(a0) * d + Math.cos(a0) * wv - uy * dr]); }
        for (let k = 1; k <= N; k++) { const t = 1 - (k - 1) / N;   // (1 at the blob, 0 at the tip)
            ctx.strokeStyle = _SOUL.smoke; ctx.lineWidth = 0.8 + 6.5 * t * kz; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(pts[k - 1][0], pts[k - 1][1]); ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke();
            ctx.strokeStyle = _SOUL.arc; ctx.lineWidth = 0.6 + 1.9 * t * kz; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(pts[k - 1][0], pts[k - 1][1]); ctx.lineTo(pts[k][0], pts[k][1]); ctx.stroke(); }
        blob(pts[9][0], pts[9][1], R * 0.24, 0.3, _SOUL.smoke, 0.38, 1);
    }
    ctx.globalAlpha = 1;
}
// THE VOIDSTAR'S EVERYDAY SHOT (the owner, 2026-11-12: "the void star slaps the enemy with telepathic tentacles"; then: "short, stubby tentacles that are detached from the follower, and they appear on the targeted creature"): in flight the
// shot is only a small mote of ghostly violet with a few specks trailing it (it takes the time it always took to get there); the tentacles are not joined to the Voidstar: they appear on the creature it lands on
// (`tendrilslap`, js/elements.js). Flat colours, no gradient and no shadow (the effects plan, docs/EFFECTS.md).
const _TEND = { glow: '#9933ff', body: '#bb66ff', core: '#ead6ff' };
function _drawTendrils(ctx, p, sx, sy) {
    const f = p.frame || 0, vx = p.vx || 0, vy = p.vy || 0; let ux = isoDX(vx, vy), uy = isoDY(vx, vy); const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    for (let i = 3; i >= 1; i--) { ctx.globalAlpha = 0.5 - i * 0.12; ctx.fillStyle = _TEND.body; ctx.beginPath(); ctx.arc(sx - ux * i * 6 + Math.sin(f * 0.5 + i) * 1.6, sy - uy * i * 6 + Math.cos(f * 0.5 + i) * 1.6, 3.2 - i * 0.6, 0, Math.PI * 2); ctx.fill(); }   // (specks trailing it)
    ctx.globalAlpha = 0.3; ctx.fillStyle = _TEND.glow; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.fillStyle = _TEND.body; ctx.beginPath(); ctx.arc(sx, sy, 4.6 + Math.sin(f * 0.6) * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillStyle = _TEND.core; ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, Math.PI * 2); ctx.fill();
}
function _drawFollowerProjectile(ctx, p, sx, sy) {
    const r = p.radius || 4;
    const el = p.element;
    const f  = p.frame || 0;

    // Apply parabolic arc height for bomb-style projectiles
    if (p.arcData && p.arcData.screenOffset) {
        sy -= p.arcData.screenOffset;
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // THE FOLLOWER COMBAT REDESIGN's shots (js/evolution.js): a QUILL BURST quill, a slim crystal shard along its flight; a HEXFIRE shot, an ember in a turning hexagon
    if (p.kind === "quill" || p.kind === "hex") { _drawRedesignShot(ctx, p, sx, sy); ctx.restore(); return; }
    // the EMBER HOOD's FIREBALL (the owner, 2026-11-12: the flare's first phase was liked, the gradient orb it became was not: "Make it look like a fun glowy blob"): a wobbling blob of flat orange
    if (p.kind === "fireball") { _drawFireBlob(ctx, p, sx, sy); ctx.restore(); return; }
    // the RIMESTAR's everyday shot (build 2026-11-12i): the same glowy blob, frosty (the ball of frost its flare forms, so what is formed and what flies are one thing)
    if (p.kind === "iceball") { _drawFireBlob(ctx, p, sx, sy, _ICE_BLOB); ctx.restore(); return; }
    // the HORNSHELL's everyday shot (build 2026-11-12l): a ring of glowing blue goo (the ring its sheet forms in front of its horn, so what is formed and what flies are one thing)
    if (p.kind === "gooring") { _drawGooRing(ctx, p, sx, sy); ctx.restore(); return; }
    // the THUNDERHEAD's everyday shot (build 2026-11-12o): the shot and its string of lightning that connects and breaks off
    if (p.kind === "bolt") { _drawThunderBolt(ctx, p, sx, sy); ctx.restore(); return; }
    // the ROTSHARD's everyday shot (build 2026-11-12w): a soul blob of its own crystal green, crackling
    if (p.kind === "soulblob") { _drawSoulBlob(ctx, p, sx, sy); ctx.restore(); return; }
    // the VOIDSTAR's everyday shot (build 2026-11-13b): two tentacles of ghostly violet energy from its orb to the shot's tip
    if (p.kind === "tendril") { _drawTendrils(ctx, p, sx, sy); ctx.restore(); return; }
    // the RIMESTAR's ICICLE VOLLEY: its modelled icicle (js/fx3d.js), a frosty trail behind it; until it is on (or its sheet in), the ice shot below
    if (p.kind === "icicle" && _drawFx3dShot(ctx, p, sx, sy, "icicle", "#bfefff", QUILL_ARC)) { ctx.restore(); return; }
    // the THORNWHIP's PINK THICKET: its big seed, the modelled pink crystal (js/fx3d.js), a pink trail behind it; until it is on (or its sheet in), the big pink seed below
    if (p.kind === "bigseed" && _drawFx3dShot(ctx, p, sx, sy, "bigseed", "#ff7ab8", QUILL_ARC)) { ctx.restore(); return; }

    if (el === 'fire') {
        // Fireball — flickering orange/red core with white-hot centre
        const flicker = 1 + Math.sin(f * 0.45) * 0.14;
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.6 * flicker);
        grad.addColorStop(0,   '#ffffff');
        grad.addColorStop(0.18,'#ffee44');
        grad.addColorStop(0.45,'#ff6600');
        grad.addColorStop(0.75,'#cc2200');
        grad.addColorStop(1,   'rgba(160,0,0,0)');
        ctx.shadowColor = '#ff5500';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 2.6 * flicker, 0, Math.PI * 2);
        ctx.fill();
        // bright inner core
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.55, 0, Math.PI * 2);
        ctx.fill();

    } else if (el === 'electric') {
        // Electric orb — yellow-green with radiating arc spikes
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.2);
        grad.addColorStop(0,   '#ffffff');
        grad.addColorStop(0.25,'#eeff44');
        grad.addColorStop(0.65,'#aacc00');
        grad.addColorStop(1,   'rgba(100,200,0,0)');
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        // arc spikes
        ctx.shadowBlur  = 0;
        ctx.strokeStyle = 'rgba(255,255,180,0.9)';
        ctx.lineWidth   = 1.5;
        for (let i = 0; i < 5; i++) {
            const ang = f * 0.18 + i * (Math.PI * 2 / 5);
            const len = r * (1.8 + Math.sin(f * 0.35 + i * 1.3) * 0.6);
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(ang) * r * 0.6, sy + Math.sin(ang) * r * 0.6);
            ctx.lineTo(sx + Math.cos(ang) * len * 2,  sy + Math.sin(ang) * len * 2);
            ctx.stroke();
        }

    } else if (el === 'ice') {
        // Ice crystal — six-pointed frost shard
        ctx.shadowColor = '#aaeeff';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = 'rgba(180,230,255,0.85)';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth   = 1;
        const spikes = 6;
        for (let i = 0; i < spikes; i++) {
            const ang  = (i / spikes) * Math.PI * 2 + f * 0.025;
            const tip  = r * 2.4;
            const base = r * 0.75;
            const bAng = Math.PI / spikes;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(ang) * tip,            sy + Math.sin(ang) * tip);
            ctx.lineTo(sx + Math.cos(ang + bAng) * base,    sy + Math.sin(ang + bAng) * base);
            ctx.lineTo(sx + Math.cos(ang - bAng) * base,    sy + Math.sin(ang - bAng) * base);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        // core
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 1.1);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.5, '#99ddff');
        grad.addColorStop(1,   '#2288bb');
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 1.1, 0, Math.PI * 2);
        ctx.fill();

    } else if (el === 'flux') {
        // Black hole — void centre, bright purple event horizon, rotating distortion arcs
        const grad = ctx.createRadialGradient(sx, sy, r * 0.4, sx, sy, r * 3.2);
        grad.addColorStop(0,   '#000000');
        grad.addColorStop(0.35,'#330066');
        grad.addColorStop(0.6, '#7722cc');
        grad.addColorStop(0.85,'#9933ff');
        grad.addColorStop(1,   'rgba(80,0,180,0)');
        ctx.shadowColor = '#aa44ff';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        // event horizon ring
        ctx.shadowBlur  = 0;
        ctx.strokeStyle = '#dd88ff';
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 1.7, 0, Math.PI * 2);
        ctx.stroke();
        // rotating distortion arcs
        for (let i = 0; i < 3; i++) {
            const ang = f * 0.09 + i * (Math.PI * 2 / 3);
            ctx.strokeStyle = `rgba(200,100,255,${0.35 + i * 0.12})`;
            ctx.lineWidth   = 1;
            ctx.shadowBlur  = 0;
            ctx.beginPath();
            ctx.arc(sx, sy, r * (2.1 + i * 0.35), ang, ang + Math.PI * 1.1);
            ctx.stroke();
        }
        // pure black void centre
        ctx.shadowBlur  =0;
        ctx.fillStyle   = '#000000';
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.75, 0, Math.PI * 2);
        ctx.fill();

    } else if (el === 'core') {
        // Energy orb — teal with rotating hexagon shield ring
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 2.2);
        grad.addColorStop(0,   '#ffffff');
        grad.addColorStop(0.28,'#44ffdd');
        grad.addColorStop(0.65,'#00aaaa');
        grad.addColorStop(1,   'rgba(0,140,120,0)');
        ctx.shadowColor = '#00ffcc';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
        // rotating hexagon ring
        ctx.shadowBlur  = 0;
        ctx.strokeStyle = 'rgba(180,255,240,0.9)';
        ctx.lineWidth   = 1.5;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(f * 0.06);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2;
            i === 0
                ? ctx.moveTo(Math.cos(ang) * r * 1.9, Math.sin(ang) * r * 1.9)
                : ctx.lineTo(Math.cos(ang) * r * 1.9, Math.sin(ang) * r * 1.9);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

    } else if (el === 'toxic') {
        if (p.isBomb) {
            // Smoke grenade — dark canister tumbling through the air with a smoke trail
            ctx.shadowColor = '#55ff22';
            ctx.shadowBlur  = 0;
            // Canister body (rotates as it flies)
            const angle = f * 0.22;
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(angle);
            ctx.fillStyle = '#2a5c18';
            ctx.beginPath();
            ctx.ellipse(0, 0, r * 1.1, r * 1.7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Dark band across middle
            ctx.fillStyle = '#1a3c0e';
            ctx.fillRect(-r * 1.1, -r * 0.28, r * 2.2, r * 0.56);
            ctx.restore();
            // Fuse spark
            ctx.fillStyle = '#ffee44';
            ctx.shadowColor = '#ffaa00';
            ctx.shadowBlur  = 0;
            ctx.beginPath();
            ctx.arc(sx, sy - r * 1.6, r * 0.45, 0, Math.PI * 2);
            ctx.fill();
            // Smoke trail puffs behind it
            ctx.shadowBlur =0;
            for (let i = 0; i < 3; i++) {
                const pT  = ((f + i * 9) % 27) / 27;
                const pSx = sx + Math.sin(f * 0.2 + i * 1.2) * 5;
                const pSy = sy + pT * 22;
                ctx.globalAlpha = (1 - pT) * 0.38;
                ctx.fillStyle   = '#99cc77';
                ctx.beginPath();
                ctx.arc(pSx, pSy, r * (0.5 + pT * 0.9), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        } else {
        // Toxic bubble — wobbly translucent green sphere with highlight
        const wobble = 1 + Math.sin(f * 0.28) * 0.11;
        const grad = ctx.createRadialGradient(
            sx - r * 0.3, sy - r * 0.3, 0,
            sx, sy, r * 2.3 * wobble
        );
        grad.addColorStop(0,    '#ddffdd');
        grad.addColorStop(0.28, '#66ff44');
        grad.addColorStop(0.6,  '#22aa00');
        grad.addColorStop(0.85, '#115500');
        grad.addColorStop(1,    'rgba(0,50,0,0)');
        ctx.shadowColor = '#44ff00';
        ctx.shadowBlur  = 0;
        ctx.fillStyle   = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 2.3 * wobble, 0, Math.PI * 2);
        ctx.fill();
        // specular highlight
        ctx.shadowBlur  =0;
        ctx.fillStyle   = 'rgba(200,255,200,0.35)';
        ctx.beginPath();
        ctx.arc(sx - r * 0.55, sy - r * 0.55, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        }

    } else if (el === 'water') {
        // WATER BOLT (the Tidestrider's everyday shot, docs/WATER-LINE.md stage 2; its look the agent's, provisional): a wobbling ball of water, a pale highlight, a few drops trailing it
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, wob = 1 + Math.sin(f * 0.45) * 0.1;
        ctx.fillStyle = '#8fd0ff'; for (let i = 1; i <= 3; i++) { ctx.globalAlpha = 0.6 - i * 0.15; ctx.beginPath(); ctx.arc(sx - ux * r * (1.6 + i * 1.3) + Math.sin(f * 0.4 + i) * 1.5, sy - uy * r * (1.6 + i * 1.3), r * (0.55 - i * 0.1), 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 0.35; ctx.fillStyle = '#2f8cff'; ctx.beginPath(); ctx.arc(sx, sy, r * 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = '#2f8cff'; ctx.beginPath(); ctx.ellipse(sx, sy, r * 1.35 * wob, r * 1.35 / wob, Math.atan2(uy, ux), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#eaf6ff'; ctx.beginPath(); ctx.arc(sx - r * 0.45, sy - r * 0.45, r * 0.45, 0, Math.PI * 2); ctx.fill();

    } else if (el === 'metal') {
        // SILVERHOOD's knives (its everyday shot, docs/METAL-LINE.md §6; the look the agent's, provisional): two diamond blades, one after the other, point first (in 3D: view3d/attacks_metal.js)
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        for (const b of [0, r * 5]) { const x = sx - ux * b, y = sy - uy * b; ctx.fillStyle = '#e6eefb'; ctx.beginPath(); ctx.moveTo(x + ux * r * 2.6, y + uy * r * 2.6); ctx.lineTo(x - uy * r * 0.8, y + ux * r * 0.8); ctx.lineTo(x - ux * r * 1.6, y - uy * r * 1.6); ctx.lineTo(x + uy * r * 0.8, y - ux * r * 0.8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a4659'; ctx.lineWidth = 1; ctx.stroke(); }

    } else if (el === 'rock') {
        // CRYSTAL BEAM (CAPSTONE's everyday shot, docs/ROCK-LINE.md §7; the look the agent's, provisional): a bar of amber light along its flight, a pale middle (in 3D a beam from its crystal: view3d/attacks_rock.js)
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; ctx.lineCap = 'round';
        for (const [w, a, c] of [[r * 2.2, 0.35, '#ff9a1f'], [r * 0.9, 1, '#fff0c4']]) { ctx.globalAlpha = a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx - ux * r * 8, sy - uy * r * 8); ctx.lineTo(sx, sy); ctx.stroke(); }

    } else if (el === 'ground') {
        // GRAVEL (ADOBE's everyday shot, docs/GROUND-LINE.md §5.2; its look the agent's, provisional): nothing flies. A tremor runs along the floor to where it is aimed: a small hump of dust,
        // a pebble or two hopping (a shot is drawn 40 px up; this one is put back down on the floor). Where it lands: `gravelburst` (js/elements.js)
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, gy = sy + 40;
        ctx.fillStyle = '#dcc8a6'; for (let i = 3; i >= 0; i--) { ctx.globalAlpha = 0.75 - i * 0.17; ctx.beginPath(); ctx.ellipse(sx - ux * i * 7, gy - uy * i * 7 - 2, r * (1.7 - i * 0.3), r * (1.0 - i * 0.18), 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 1; for (let i = 0; i < 2; i++) { const h = Math.abs(Math.sin(f * 0.8 + i * 1.9)) * 7; ctx.fillStyle = i ? '#9c9c98' : '#6a6a68'; ctx.fillRect(sx + (i - 0.5) * 8 - 1.5, gy - 4 - h - 1.5, 3, 3); }

    } else if (el === 'blossom') {
        // SEED SHOT (build 2026-11-08j): a glowing pink seed pointed along its flight, a soft glow round it and a short trail (every BLOOM follower's shot: the THORNWHIP's, and a BLOOM Mage's
        // before it evolves)
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, an = Math.atan2(uy, ux), pulse = 1 + Math.sin(f * 0.5) * 0.12;
        ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(sx, sy, r * 2.2 * pulse, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ff7ab8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - ux * r * 1.4, sy - uy * r * 1.4); ctx.lineTo(sx - ux * r * 4, sy - uy * r * 4); ctx.stroke();
        ctx.globalAlpha = 1; ctx.fillStyle = '#ff9ccc'; ctx.beginPath(); ctx.ellipse(sx, sy, r * 1.5, r * 0.85, an, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff0f7'; ctx.beginPath(); ctx.ellipse(sx + ux * r * 0.35, sy + uy * r * 0.35, r * 0.6, r * 0.35, an, 0, Math.PI * 2); ctx.fill();

    } else {
        // Fallback — plain glowing circle (predator shots, unknown element)
        ctx.fillStyle  = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur  = 0;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.shadowBlur =0;
    ctx.restore();
}
// A MODELLED SHOT in flight (docs/EFFECTS.md, the 3-D flare pass: js/fx3d.js): point first, flying a shallow arc (arc px over the 40 every shot flies at, highest halfway; its tilt follows its climb),
// its shadow on the floor under it (a little smaller while it is higher) and its trail behind it. False when the piece is not on (approved, or the preview ?fx=3d) or its sheet has not arrived: the caller draws the old look.
function _drawFx3dShot(ctx, p, sx, sy, piece, trail, arc) {
    if (typeof fx3dOn !== "function" || !fx3dOn(piece) || !fx3dReady(piece)) return false;
    const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;   // its flight on screen
    const T = Math.max(1, (p.frame || 0) + Math.max(0, p.life || 0)), t = Math.min(1, (p.frame || 0) / T), lift = arc * Math.sin(Math.PI * t), rise = arc * Math.PI / T * Math.cos(Math.PI * t), qy = sy - lift;
    ctx.globalAlpha = 0.28; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(sx, sy + 40, 8 - lift * 0.15, 3.2 - lift * 0.06, 0, 0, Math.PI * 2); ctx.fill();   // (its shadow on the floor: shots fly 40 px up)
    ctx.globalAlpha = 0.35; ctx.strokeStyle = trail; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - ux * 10, qy - uy * 10); ctx.lineTo(sx - ux * 22, qy - uy * 22); ctx.stroke(); ctx.globalAlpha = 1;   // (its trail)
    fx3dDraw(ctx, piece, sx, qy, p.vx, p.vy, Math.atan2(rise / 24.45, Math.hypot(p.vx, p.vy) * 3));   // (its climb in the world: 24.45 px a unit up at the forms' scale, a tile three units across)
    return true;
}
const QUILL_ARC = 16;   // px: how much higher than a shot's 40 px the modelled quill flies at the top of its arc (the agent's number, provisional; docs/EFFECTS.md)
// A QUILL BURST quill: the modelled one above; until its sheet has arrived, the old drawn one: a dark crystal shard pointed along its flight, red-hot at its tip. A HEXFIRE shot: an ember in a hexagon of fire that turns as it flies. (Drawn in screen space.)
function _drawRedesignShot(ctx, p, sx, sy) {
    if (p.kind === "quill") {
        const dx = isoDX(p.vx, p.vy), dy = isoDY(p.vx, p.vy), L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;   // its flight on screen
        // THE MODELLED QUILL (docs/EFFECTS.md, the 3-D flare pass: js/fx3d.js; approved in the game 2026-11-09, for everyone since build 2026-11-09f): one of the QUILLSTONE's own red shards, its heat trailing
        if (_drawFx3dShot(ctx, p, sx, sy, "quill", "#ff7a2e", QUILL_ARC)) return;
        ctx.fillStyle = "#1a0b08"; ctx.strokeStyle = "#ff5a1f"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx + ux * 8, sy + uy * 8); ctx.lineTo(sx + nx * 2.6, sy + ny * 2.6); ctx.lineTo(sx - ux * 11, sy - uy * 11); ctx.lineTo(sx - nx * 2.6, sy - ny * 2.6); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffb15c"; ctx.beginPath(); ctx.moveTo(sx + ux * 8, sy + uy * 8); ctx.lineTo(sx + ux * 3 + nx * 1.6, sy + uy * 3 + ny * 1.6); ctx.lineTo(sx + ux * 3 - nx * 1.6, sy + uy * 3 - ny * 1.6); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.35; ctx.strokeStyle = "#ff7a2e"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - ux * 11, sy - uy * 11); ctx.lineTo(sx - ux * 22, sy - uy * 22); ctx.stroke();   // (a short trail)
        return;
    }
    const spin = (p.frame || 0) * 0.18;
    ctx.fillStyle = "rgba(255,90,31,0.25)"; ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff5a1f"; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe0a0"; ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffb04a"; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const an = spin + i / 6 * Math.PI * 2, hx = sx + Math.cos(an) * 9, hy = sy + Math.sin(an) * 9; if (i) ctx.lineTo(hx, hy); else ctx.moveTo(hx, hy); }
    ctx.stroke();
}


// ── THE FLOOR TILE ───────────────────────────────────────
// One floor tile's look at a given distance from the camera, drawn at (px, py)
// — the tile's top corner. Used to fill the tile sprites below, and directly
// if a sprite cannot be made.
const FLOOR_DIST_STEP   = 0.5;   // tiles: distances this close share a look
const FLOOR_SPRITE_CAP  = 700;
let _floorSprites = new Map();
function _drawFloorTile(c, px, py, dist) {
    const amb=Math.max(0.1,0.8-dist/RENDER_DIST), glo=Math.max(0,1.0-dist/5);
    // Dexter's Lab steel-blue/teal panels (the facility's own floors are painted over them: js/facilitydecor.js)
    const tR = (16*amb +  8*glo)|0, tG = (26*amb + 20*glo)|0, tB = (42*amb + 52*glo)|0;
    c.fillStyle=`rgb(${tR},${tG},${tB})`;
    c.beginPath(); c.moveTo(px,py); c.lineTo(px+TILE_W,py+TILE_H); c.lineTo(px,py+TILE_W); c.lineTo(px-TILE_W,py+TILE_H); c.closePath(); c.fill();
    // ── Steel panel bevel — highlight top two edges, shadow bottom two ──
    c.strokeStyle = `rgba(80,130,180,${0.55*amb})`;
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(px,py+1); c.lineTo(px-TILE_W+1,py+TILE_H); c.stroke();
    c.beginPath(); c.moveTo(px,py+1); c.lineTo(px+TILE_W-1,py+TILE_H); c.stroke();
    c.strokeStyle = `rgba(0,0,0,${0.35*amb})`;
    c.beginPath(); c.moveTo(px-TILE_W+1,py+TILE_H); c.lineTo(px,py+TILE_W-1); c.stroke();
    c.beginPath(); c.moveTo(px+TILE_W-1,py+TILE_H); c.lineTo(px,py+TILE_W-1); c.stroke();
}
// THE TILE IS A SPRITE: its look depends only on the distance to the camera (in steps of FLOOR_DIST_STEP), so each look is drawn once and stamped.
function _floorTileSprite(dq) {
    let cv = _floorSprites.get(dq);
    if (cv !== undefined) return cv;
    cv = null;
    const el = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null;
    const g = el && el.getContext ? el.getContext("2d") : null;
    if (g && typeof g.drawImage === "function") {
        el.width = TILE_W * 2 + 2; el.height = TILE_W + 2;
        _drawFloorTile(g, TILE_W + 1, 1, dq * FLOOR_DIST_STEP);
        cv = el;
    }
    if (_floorSprites.size >= FLOOR_SPRITE_CAP) _floorSprites.delete(_floorSprites.keys().next().value);
    _floorSprites.set(dq, cv);
    return cv;
}

// THE RESPAWN TICKER, over the Crystal: every unit of yours that is coming back, soonest first, with its wait. A follower takes three seconds;
// without this the player has no way to know whether one is coming or whether it is gone for good (docs/COMBAT.md: a defeat is said, and so is the return).
function drawRespawnTicker(cx, topY) {
    if (typeof respawnQueue === "undefined") return;
    const waiting = respawnQueue.filter(e => e && e.element);
    if (waiting.length === 0) return;
    // Soonest first, so the top line is the one about to land.
    waiting.sort((a, b) => a.timer - b.timer);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    const rowH = 13;
    let y = topY - (waiting.length - 1) * rowH;
    for (const e of waiting) {
        const secs  = Math.max(0, Math.ceil(e.timer / 60));   // (0, with e.waitPower: it waits for the Crystal's power, js/crystalpower.js)
        const total = e.totalTimer || 180;
        const done  = Math.max(0, Math.min(1, 1 - e.timer / total));
        const name  = ((typeof elementWord === "function" ? elementWord(e.element) : String(e.element || "")) + " " + (typeof roleLabel === "function" ? roleLabel(e.role || "brawler") : "")).toUpperCase().trim(), col = "#19e6c1";

        // A bar that fills as it comes back, so the wait is legible at a glance
        // and the number is the detail rather than the whole message.
        const bw = 56, bh = 3;
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(cx - bw / 2 - 1, y - 9, bw + 2, bh + 2);
        ctx.fillStyle = col;
        ctx.fillRect(cx - bw / 2, y - 8, bw * done, bh);

        ctx.font = "bold 8px monospace";
        ctx.fillStyle = col;
        ctx.fillText(name + "  " + (e.waitPower ? "NEEDS POWER" : secs + "s"), cx, y);
        y += rowH;
    }
    ctx.restore();
}

// ─────────────────────────────────────────────────────────
//  DRAW DEPTH
// ─────────────────────────────────────────────────────────
// One place decides what draws in front of what: depth is x + y (a bigger sum draws lower and in front).
function drawDepthOf(o) {
    if (VIEW_TURN) return isoDepth(o.x, o.y) + ((o.type === 'fp' || o.type === 'crystal') && o.depth !== undefined ? o.depth - (o.x + o.y) : 0);   // THE VIEW'S TURN (the 3D view's camera, js/config.js): what is in front is the turned view's (an item's own offset kept)
    if ((o.type === 'fp' || o.type === 'crystal') && o.depth !== undefined) return o.depth;   // facility wall decor sorts just after the wall pieces under it; the crystal after its pad (js/facilitydecor.js)
    if (o.type === 'floor' && typeof battleFloorFirst === "function" && battleFloorFirst(o)) return o.x + o.y + BV_FLOOR0;   // (the battle view: the floor first, so what is written on it lies under all that stands on it: js/battleview.js)
    return o.x + o.y;
}

// ─────────────────────────────────────────────────────────
//  DRAW CULLING
// ─────────────────────────────────────────────────────────
// Whether anything anchored at this world position can touch the screen.
//
// The draw list used to be `world.filter(t => Math.abs(t.x - player.visualX) <
// RENDER_DIST)` — column distance, not screen position. But the isometric
// projection is horizontal in (x - y): a tile twenty columns away at the same y
// lands 1200px right of centre. Measured on a 900x700 view that filter selected
// 304 tiles of which 150 were on screen, so half of every frame's tile work and
// the canvas calls that go with it were spent outside the viewport. Actors were
// not culled at all, and one actor costs around 200 canvas operations.
//
// The margins are asymmetric because sprites are drawn UPWARD from their tile
// anchor. Something below the bottom edge can still poke into view, so that
// side is generous; a tile above the top edge only ever shows its floor
// diamond, so that side can be tight. Getting these wrong shows up as objects
// popping in and out at the edges, which is why they are named constants with a
// test rather than numbers inline.
const DRAW_CULL_SIDE   = TILE_W * 2.5;   // 150px — wider than any sprite
const DRAW_CULL_TOP    = TILE_H * 5;     // 150px — floor diamonds only
const DRAW_CULL_BOTTOM = TILE_H * 7;     // 210px — the tallest sprite, and then some
// Tiles indexed by column, built straight off `world` as it grows. Derived
// rather than maintained: anything pushed into world by anybody is picked up on
// the next call, so the index cannot drift out of step with the list.
//
// A restart replaces `world` with a fresh array, which the identity check
// catches — keying on length alone would miss a new array of the same size.
let _colIndex = new Map(), _colIndexedLen = 0, _colIndexWorld = null;
let _lastDrawScan = 0;   // candidates examined by the last visibleTilesForDraw()
function tileColumns() {
    if (_colIndexWorld !== world) {
        _colIndex = new Map(); _colIndexedLen = 0; _colIndexWorld = world;
    }
    for (let i = _colIndexedLen; i < world.length; i++) {
        const t = world[i];
        let col = _colIndex.get(t.x);
        if (col === undefined) { col = []; _colIndex.set(t.x, col); }
        col.push(t);
    }
    _colIndexedLen = world.length;
    return _colIndex;
}

// Only the columns that could possibly be on screen.
//
// The draw list was `world.filter(visibleForDraw)` — every tile in the world,
// every frame. `world` is appended to as the player walks, so that scan grows
// without bound while the number of visible tiles does not: measured at 1256
// tiles scanned to find 158, and twice the scan for the same picture after
// walking twice as far.
//
// A cache keyed on the camera was tried first and was worthless: the camera
// moves further in one frame than any lag small enough to be safe, so it
// rebuilt every frame and hit 0% of the time.
//
// The cull is a screen-space box, so it bounds both isometric axes — (dx-dy)
// from the horizontal test and (dx+dy) from the vertical one. Half their sum
// bounds dx, which is the column. For a 900x700 view that is 28 columns rather
// than the whole map, and the resulting set is IDENTICAL to the old filter
// because every candidate still goes through visibleForDraw.
function visibleTilesForDraw() {
    const cols = tileColumns();
    const halfW = canvas.width / 2, halfH = canvas.height / 2;
    const aMin = (-DRAW_CULL_SIDE - halfW) / TILE_W;                    // min (dx-dy)
    const aMax = (canvas.width + DRAW_CULL_SIDE - halfW) / TILE_W;      // max (dx-dy)
    const bMin = (-DRAW_CULL_TOP - halfH) / TILE_H;                     // min (dx+dy)
    const bMax = (canvas.height + DRAW_CULL_BOTTOM - halfH) / TILE_H;   // max (dx+dy)
    let xMin = Math.floor(player.visualX + (aMin + bMin) / 2);
    let xMax = Math.ceil (player.visualX + (aMax + bMax) / 2);
    const _vk = typeof view3dZoom === "function" ? view3dZoom() : 1;   // THE 3D VIEW's camera turned or zoomed out (js/view3d.js): the columns as far as the screen reaches either way, each still tested below
    if (VIEW_TURN || _vk !== 1) { const R = ((halfW / _vk + DRAW_CULL_SIDE) / TILE_W + (halfH / _vk + DRAW_CULL_BOTTOM) / TILE_H) / 2; xMin = Math.floor(player.visualX - R); xMax = Math.ceil(player.visualX + R); }
    const out = [];
    let scanned = 0;
    for (let x = xMin; x <= xMax; x++) {
        const col = cols.get(x);
        if (col === undefined) continue;
        scanned += col.length;
        for (let i = 0; i < col.length; i++) {
            const t = col[i];
            if (visibleForDraw(t.x, t.y)) out.push(t);
        }
    }
    // How many candidates that took. The whole point of the index is that this
    // stays flat as `world` grows, and it is the only way to tell a working
    // index from one whose window has quietly widened to the whole map —
    // a too-wide window still produces the correct set, just slowly.
    _lastDrawScan = scanned;
    return out;
}

// THE FLOOR'S MARKS THAT ARE PLAY, on the floor tile `obj` whose top corner is at (px, py): pools, fire, acid, auras and the like, and the long-press ring. Drawn after the tile itself;
// threeD: by THE 3D VIEW (js/view3d.js), into a layer it lays on its own floor, which is its own (so not the facility's coverings and decals, nor the tile's dark: the view has its own)
function drawFloorTileMarks(obj, px, py, threeD) {
    if (!threeD && typeof drawEvoGroundOnTile === "function") drawEvoGroundOnTile(obj.x, obj.y, px, py);   // pools of evolved followers lie on the floor in the 2D game only: in the 3D view the old baked ground sheet is not drawn (the owner, 2026-12-23: the leakage on the ground "shouldn't be" there, it is not part of the 3D model, and the 3D view makes its own ground contact — its shadow under the body)
    if (typeof drawFireOnTile === "function") drawFireOnTile(obj.x, obj.y, px, py);   // burning ground (js/firebombs.js)
    if (!threeD) facilityDrawFloorOn(obj, px, py);   // the facility's floor coverings and decals (js/facilitydecor.js)
    if (typeof drawAcidOnTile === "function") drawAcidOnTile(obj.x, obj.y, px, py);   // a hazard container's acid (js/hazards.js): over the floor's paint, as the serum's pool is
    if (typeof drawSerumOnTile === "function") drawSerumOnTile(obj.x, obj.y, px, py);   // a healing serum's pool (js/serum.js)
    if (typeof techDrawOnTile === "function") techDrawOnTile(obj.x, obj.y, px, py);   // a Frost Patch's ice, a Blight Spider's pool (js/techabilities.js)
    if (typeof equipAuraOnTile === "function") equipAuraOnTile(obj.x, obj.y, px, py);   // a Mage's aura ring, on the floor of its room (js/cards.js): the walls and units in front cover it
    if (typeof drawThicketOnTile === "function") drawThicketOnTile(obj.x, obj.y, px, py);   // THORNWHIP's PINK THICKET, its bushes and aura on the floor of its room (js/elements.js)
    if (typeof drawHexfireOnTile === "function") drawHexfireOnTile(obj.x, obj.y, px, py);   // the Ember Hood's HEXFIRE, a pool of lava on the floor of its room (js/elements.js): the walls and units in front cover it
    if (typeof drawMeteorOnTile === "function") drawMeteorOnTile(obj.x, obj.y, px, py);   // the Ember Hood's METEOR RAIN, its craters on the floor of their room (js/elements.js)
    if (typeof drawBudsOnTile === "function") drawBudsOnTile(obj.x, obj.y, px, py);   // the Thornwhip's SEEDFALL buds, on the floor of its room (js/elements.js)
    if (typeof drawSeedfallOnTile === "function") drawSeedfallOnTile(obj.x, obj.y, px, py);   // a THORNWHIP's SEEDFALL, on the floor of its room (js/elements.js): the walls and units in front cover it

    // The tile a long-press ring was opened on (js/input.js handleLongHold): lit while the ring is up
    if (commandMode&&commandTarget===obj) {
        ctx.save();
        ctx.strokeStyle="rgba(0,255,136,0.9)"; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(px,py); ctx.lineTo(px+TILE_W,py+TILE_H); ctx.lineTo(px,py+TILE_W); ctx.lineTo(px-TILE_W,py+TILE_H); ctx.closePath(); ctx.stroke();
        ctx.strokeStyle="rgba(0,255,136,0.25)"; ctx.lineWidth=8; ctx.stroke();
        ctx.restore();
    }
}

function visibleForDraw(x, y) {
    const k = typeof view3dZoom === "function" ? view3dZoom() : 1, hw = canvas.width / 2 / k, hh = canvas.height / 2 / k;   // (THE 3D VIEW zoomed out: more of the world is on the screen; turned: isoSX/isoSY, js/config.js)
    const px = isoSX(x, y);
    if (px < -hw - DRAW_CULL_SIDE || px > hw + DRAW_CULL_SIDE) return false;
    const py = isoSY(x, y);
    return py >= -hh - DRAW_CULL_TOP && py <= hh + DRAW_CULL_BOTTOM;
}

// ─────────────────────────────────────────────────────────
//  MAIN RENDER / GAME LOOP
// ─────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────
//  THE CLOCK — the game runs at 60 steps a second, whatever the screen manages
// ─────────────────────────────────────────────────────────
// REPORTED: "Changing the graphics to high does nothing to slow it down, and it
// is slow. I believe there is something else that is slowing it down."
//
// There was. Everything in the game moves a fixed amount per call of render(),
// and render() was called once per screen refresh. A device that could only
// draw 30 frames a second therefore ran the whole GAME at half speed — slow
// motion, not just choppy — and nothing in the graphics settings could change
// that, because the slowdown was the clock, not the picture.
//
// Now gameLoop keeps time. Each screen refresh it works out how many 1/60 s
// steps are owed and runs them: all but the last with drawing switched off
// (ctx is swapped for a canvas that ignores every call, so the game logic that
// lives in the draw pass — shots, vents, respawns, effect lifetimes — still
// runs exactly once a step), and the last one drawn. A step without the
// picture costs about a third of a drawn one. It catches up at most
// SIM_MAX_STEPS steps and SIM_BUDGET_MS of work a refresh, so a device that is
// struggling slows down gently instead of stalling. On a 120 Hz screen a
// refresh with no step owed is skipped and the last picture stays up (the game
// used to run at DOUBLE speed there).
//
// Calling render() directly is still exactly one step and one picture (the
// tests and the boot use that).
const SIM_STEP_MS   = 1000 / 60;
const SIM_MAX_STEPS = 4;      // most steps run for one picture (15 fps still plays at full speed)
const SIM_BUDGET_MS = 30;     // …and stop catching up once a refresh has cost this much
let _simLast = 0, _simDebt = 0, _simGhost = false, _nullCtx = null, _simStepsShown = 0, _simStepsCount = 0, _simStepsAt = 0;
function _makeNullCtx() {
    // Every method of the real 2D context, doing nothing; the few whose result
    // the code reads return something harmless. Its settings (fillStyle,
    // globalAlpha …) are plain fields, starting at the real context's values.
    const P = typeof CanvasRenderingContext2D !== "undefined" ? CanvasRenderingContext2D.prototype : null;
    if (!P || typeof Proxy === "undefined") return null;
    const noop = function () {};
    const n = {};
    for (const k of Object.getOwnPropertyNames(P)) {
        let d = null; try { d = Object.getOwnPropertyDescriptor(P, k); } catch (e) {}
        if (!d) continue;
        if (typeof d.value === "function") n[k] = noop;
        else if (d.get) { try { const v = ctx[k]; if (typeof v !== "function") n[k] = v; } catch (e) {} }
    }
    const grad = { addColorStop() {} };
    n.createRadialGradient = n.createLinearGradient = n.createConicGradient = () => grad;
    n.createPattern = () => null;
    n.measureText = t => ({ width: String(t).length * 6 });
    n.getLineDash = () => [];
    n.isPointInPath = n.isPointInStroke = () => false;
    n.canvas = canvas;
    // Anything the prototype did not list (a method this browser lacks, which
    // the game feature-tests for): a do-nothing too, never a crash mid-step.
    return new Proxy(n, { get: (t, k) => (k in t ? t[k] : noop) });
}
function _simStep(draw) {
    if (draw) { render(); return; }
    if (_nullCtx === null) _nullCtx = _makeNullCtx() || false;
    const keep = ctx;
    let swapped = false;
    if (_nullCtx) { try { ctx = _nullCtx; swapped = true; } catch (e) { _nullCtx = false; } }
    _simGhost = true;
    try { render(); }
    finally { _simGhost = false; if (swapped) ctx = keep; }
}
let _simLive = false;
function gameLoop() {
    _simLive = false; requestAnimationFrame(gameLoop); // schedule next frame first so the loop never stops
    const now = _perfNow();
    let dt = _simLast ? now - _simLast : SIM_STEP_MS;
    _simLast = now;
    if (typeof view3dAway === "function" && view3dAway()) { _simDebt = 0; return; }   // (THE 3D VIEW's graphics taken away: the game holds where it is while the view is built again, js/view3d.js)
    if (typeof battleHolds === "function" && battleHolds(now)) { _simDebt = 0; return; }   // (A BATTLE'S BIGGEST PLAYS and its blows: the game stands still a moment, js/montage.js)
    // Paused (buy screen, game over), or back from another tab: no debt.
    if (!gameState.running || dt > 1000) { _simDebt = 0; render(); return; }
    _simDebt += dt;
    if (typeof attractSkip === "function" && attractSkip(now)) return;   // the website's background draws every other frame; the steps it skipped are run with the next one (js/attract.js)
    // Rounded, not floored: a 60 Hz screen's refreshes jitter either side of
    // 16.7 ms, and flooring would turn that jitter into 0-step / 2-step stutter.
    let steps = Math.round(_simDebt / SIM_STEP_MS);
    if (steps < 1) return;                 // a 120 Hz refresh between steps
    if (steps > SIM_MAX_STEPS) { steps = SIM_MAX_STEPS; _simDebt = 0; }
    else _simDebt -= steps * SIM_STEP_MS;
    _simLive = true;   // (the game's own steps, in real time: a montage may hold them, js/montage.js)
    for (let i = 1; i < steps; i++) {
        _simStep(false);
        _simStepsCount++;
        if (!gameState.running) return;
        if (_perfNow() - now > SIM_BUDGET_MS) { _simDebt = 0; break; }
    }
    _perf.ghost += (Math.max(0, _perfNow() - now) - _perf.ghost) * 0.05;   // (the readout's 'catch-up': the steps with no picture that this refresh owed)
    _simStep(!menuRests()); _simLive = false;
    _simStepsCount++;
    if (now - _simStepsAt >= 1000) { _simStepsShown = Math.round(_simStepsCount * 1000 / Math.max(1, now - _simStepsAt)); _simStepsCount = 0; _simStepsAt = now; }
}
// UNDER A MENU THAT COVERS THE SCREEN (the roster, the equip library, a pack being opened: js/commandcenter.js, js/cardsui.js, js/packopen.js) the world goes on, and its picture, blurred behind the glass, is drawn one step in MENU_REST:
// the blur is made again each time the world is drawn, and with the 3D view under it that was the most an iPad's graphics had to do (the owner's crash, 2026-12-25). The number is the agent's, PROVISIONAL.
const MENU_REST = 6;
let _menuRest = 0;
function menuRests() {
    const over = (typeof ccOpenTab !== "undefined" && !!ccOpenTab) || (typeof cardPickIsOpen === "function" && cardPickIsOpen()) || (typeof packOpenUp === "function" && packOpenUp()) || (typeof nrOpen !== "undefined" && nrOpen) || (typeof boardOpen !== "undefined" && boardOpen);
    if (!over || typeof VIEW3D === "undefined" || !VIEW3D.showing) { _menuRest = 0; return false; }
    return ++_menuRest % MENU_REST !== 1;   // (its first step is drawn)
}
// THE CLOCK STARTS ONCE. gameLoopStart is the only place the page begins the loop (js/init.js calls it when the start screen's work is done); asked again it does nothing, so there is never a second chain of
// frames (a second chain would run the whole game at double speed, and the readout counts a refusal). The clock's history is cleared first: a loop that begins after a start screen, or any other wait, owes
// nothing for the time before it. (A tab that was hidden is the same case later on: gameLoop's own `dt > 1000` takes no debt for it.)
let _loopRunning = false;
function clockReset() { _simLast = 0; _simDebt = 0; }
function gameLoopStart() {
    if (_loopRunning) { _perf.denied++; return false; }
    _loopRunning = true; _perf.loops++;
    clockReset();
    gameLoop();
    return true;
}

// The frame's clear: black (the facility's floors, walls and dark are painted over it).
// (A frame whose world THE 3D VIEW draws, js/view3d.js, is cleared to nothing instead: the 3D view's canvas lies under this one. Whether it is such a frame is decided here, once a frame.)
function clearFrame() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (typeof view3dBegin === "function" && view3dBegin()) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// ─────────────────────────────────────────────────────────
//  THE FRAME: one step of the game, and its picture
// ─────────────────────────────────────────────────────────
// The order is the order things need: the page's controls first, then the logic (the player, the creatures, the dead, the effects), then the drawing (the floor and everything standing on it, depth-sorted,
// then the overlays, then the panels). gameLoop runs it 60 times a second; a step with no picture (a slow device catching up) runs the logic into a null context (_simStep).
// a follower's shot's landing and hit: as the robots' side when it is a robot's form's (js/circuit.js, js/helpers.js sideAct); else as ever
function _shotSide(red, fn) { return red ? sideAct("red", fn) : fn(); }
function render() {
    const _domT0 = _simGhost ? 0 : _perfNow();   // (THE READOUT's DOM: the page's own controls brought up to date in this frame, before its clock starts: perfPartAdd below)
    if (typeof toolboxTick === "function" && typeof frame !== "undefined" && frame % 30 === 0) toolboxTick();
    if (typeof mixToolRender === "function" && typeof frame !== "undefined" && frame % 6 === 0) mixToolRender(false);   // the battle tool follows its flag (js/mixtool.js)
    if (typeof partyTick === "function" && typeof frame !== "undefined" && frame % 6 === 0) partyTick();   // the squad of three and its bar (js/party.js)
    if (typeof equipTick === "function") equipTick();   // equip cards that no longer fit come off, every half second (js/cards.js)
    if (typeof ccPrune === "function" && typeof frame !== "undefined" && frame % 30 === 0) ccPrune();   // the dead leave the selection
    if (typeof checkVisibleArea === "function" && (typeof frame === "undefined" || frame % VISIBLE_AREA_POLL_FRAMES === 0)) checkVisibleArea();   // the browser's real visible size, polled (js/config.js)
    if (!gameState.running) { return; } // skip all logic while paused (game over)
    if (typeof circuitTalkFreezes === "function" && circuitTalkFreezes()) return;   // (A ROBOT'S LINE WAITING FOR A TAP: the world stands still till it is tapped, nobody strikes meanwhile: js/circuittalk.js; the owner, 2026-12-29)
    perfFrameStart();
    if (!_simGhost) perfPartAdd("dom", _perfNow() - _domT0);

    frame++;

    // ── LONG HOLD DETECT ──
    if (isPressing&&!longHoldFired&&!touchMoved&&!_gunPressed&&(!_targetPressed||(typeof cardBattleActive==="function"&&cardBattleActive()))&&!commandPendingTap) {   // (a ring that is open and waiting for its tap: a slow tap on it is still that tap, not a new long press that closed it with nothing done)
        if (performance.now()-pressStartTime>LONG_HOLD_MS) {
            longHoldFired=true; handleLongHold(pressX,pressY,_pressHit);
        }
    }

    if (typeof ringHintTick === 'function') ringHintTick();

    // Health is a count of hits (PLAYER_HITS); it does not decay.
    const hpPct=health/PLAYER_HITS;
    // ── HUD updates — only write DOM when values actually change (avoids layout thrashing) ──
    const _hpInt = Math.round(health);
    if (_hpInt !== _lastHpInt) {
        _lastHpInt = _hpInt;
        hpBar.style.width = (hpPct * 100) + "%";
        // All three green, two yellow, the last one red.
        hpBar.style.background = health >= PLAYER_HITS ? "#0f8" : health >= PLAYER_HITS - 1 ? "#ff0" : "#f22";
    }

    // ── PLAYER ULTIMATE ──
    tickArmySurge();
    siphonTick();
    const _ultInt = armySurgeTimer > 0
        ? Math.ceil(armySurgeTimer / 60)          // counting the surge down
        : Math.round(playerUltimate);              // filling
    const _ultState = armySurgeTimer > 0 ? "surging"
                    : playerUltimateReady() ? "ready"
                    : (siphonEnabled && _siphonInRange === 0) ? "stalled" : "";
    // The in-range count is part of the change key, not just the label: a bar
    // stalled at the same percentage would otherwise keep its old caption when
    // the player walks away from the squad, which is the one moment the caption
    // matters.
    if (_ultInt !== _lastUltInt || _ultState !== _lastUltState) {
        _lastUltInt = _ultInt; _lastUltState = _ultState;
        if (armySurgeTimer > 0) {
            ultBar.style.width = (armySurgeTimer / ARMY_SURGE_FRAMES * 100) + "%";
            ultLabel.textContent = "SURGE " + _ultInt + "s";
        } else {
            ultBar.style.width = (playerUltimate / PLAYER_ULT_MAX * 100) + "%";
            ultLabel.textContent =
                  playerUltimateReady()            ? "TAP — ARMY SURGE"
                : !siphonEnabled                   ? "SIPHON OFF · " + _ultInt + "%"
                // The range gate has to announce itself, or a bar that has
                // stopped filling because the squad is elsewhere reads as broken.
                : _siphonInRange === 0             ? "NO SQUAD IN RANGE · " + _ultInt + "%"
                                                   : "ULTIMATE " + _ultInt + "%";
        }
        ultWrap.classList.toggle("ready",   _ultState === "ready");
        ultWrap.classList.toggle("surging", _ultState === "surging");
    }
    // The switch is its own cache: it changes on a tap, not with the bar.
    if (siphonEnabled !== _lastSiphonOn) {
        _lastSiphonOn = siphonEnabled;
        siphonBtn.classList.toggle("off", !siphonEnabled);
        _lastUltInt = -1;            // force the label to catch up
    }

    // ── PLAYER KNOCKDOWN ──
    // No stun. Being dropped to zero puts you back at the Crystal, but control
    // is never taken away. A short damage-immune window takes its place, purely
    // so a creature parked by the Crystal cannot chain-kill you on arrival.
    if (player.invuln > 0) player.invuln--;
    if (health <= 0) {
        // YOUR RETURN IS PAID FROM THE CRYSTAL (js/crystalpower.js: 5% of its charge); at or below its reserve it cannot bring you back, and the run is over (the owner, 2026-11-01: "Game over")
        if (typeof crystalDraw === "function" && !crystalDraw("player") && !(typeof crystalNoEnd === "function" && crystalNoEnd())) { health = 0;   // (the new game: never the end; back for free: js/crystalpower.js)
            if (typeof showGameOver === "function") showGameOver("THE CRYSTAL HAS NO POWER LEFT TO BRING YOU BACK"); return; }
        health = PLAYER_HITS; // knocked back to the Crystal: all three hits again
        if (typeof playerCombatReset === "function") playerCombatReset();   // (the guard down, no dive: js/playercombat.js)
        if (typeof battleViewDrop === "function") battleViewDrop();   // (the battle view eases out: js/battleview.js)
        if (typeof coreKnocked === "function") coreKnocked();   // (THE CORE topples: js/corehud.js)
        player.x = crystal.x + 2; player.y = crystal.y;
        player.targetX = player.x; player.targetY = player.y;
        player.visualX  = player.x; player.visualY  = player.y;
        player.invuln = PLAYER_RESPAWN_GRACE;
        floatingTexts.push({x:canvas.width/2, y:canvas.height/2-60, text:"◈ KNOCKED BACK TO THE CRYSTAL", color:"#ffaa33", life:100, vy:-0.25, size:14});
        shake = Math.max(shake, 8);
    }

    // ── PLAYER ATTACK COOLDOWN ──
    if (player.attackCooldown > 0) player.attackCooldown--;
    if (typeof gunTick === "function") gunTick();   // click or hold to fire: js/gunfire.js
    if (typeof techAbilityTick === "function") techAbilityTick();   // the technicians' abilities: throws, launchers, broken sections (js/techabilities.js)
    if (typeof groundFeelTick === "function") groundFeelTick();   // DUST FEELER feels a buried spot near it (js/groundmoves.js)
    if (typeof serumTick === "function") serumTick();   // the serum's pools heal; the Mutator's laboratory makes serum (js/serum.js)
    if (typeof technoTick === "function") technoTick();   // the Player cards' bolts fade (ARC WARDEN, ARC SLINGER: js/technomancer.js)
    if (typeof targetTick === "function") targetTick();   // the aim meter and the selection: js/targeting.js
    // The crystals, at the top left: only the change touches the page.
    if (shardCount !== _lastShardCount) { _lastShardCount = shardCount; shardUI.textContent = String(shardCount); }
    if (typeof coreTick === "function") coreTick();   // THE CORE: your cube in the bottom-right corner, its face, its bars, shards and surge (js/corehud.js; the corners layout)
    const _panelOpen = !!(settingsPanelOpen || infoPanelOpen || (typeof invPanelOpen !== "undefined" && invPanelOpen) || (typeof armoryPanelOpen !== "undefined" && armoryPanelOpen) || (typeof classPickerOpen !== "undefined" && classPickerOpen) || (typeof questBoxOpen !== "undefined" && questBoxOpen));
    if (document.body && document.body.classList && document.body.classList.contains("info-open") !== !!infoPanelOpen) document.body.classList.toggle("info-open", !!infoPanelOpen);
    if (_panelOpen !== _lastPanelOpen) { _lastPanelOpen = _panelOpen; if (document.body && document.body.classList) document.body.classList.toggle("panel-open", _panelOpen); }
    if (typeof questBoxBadgeTick === "function") questBoxBadgeTick();   // the QUESTS button's "!" for a new objective (js/questbox.js)
    if (typeof invBadgeTick === "function") invBadgeTick();   // the PACK button's count (js/inventory.js)
    // The room tag names the room the player is in (js/facilitynet.js): cached element, written only on a change.
    const _fpz = typeof facilityZoneName === "function" ? facilityZoneName() : null;
    if (_fpz !== null && _fpz !== _lastZoneName) { _lastZoneName = _fpz; if (!_zoneEl) _zoneEl = document.getElementById("zoneInfo"); if (_zoneEl) _zoneEl.textContent = _fpz; }

    // ── CRYSTAL DEATH CHECK ──
    if (crystal.health<=0) { if (typeof crystalNoEnd === "function" && crystalNoEnd()) crystal.health = Math.max(1, crystalFloor()); else { showGameOver(); return; } }   // (the new game: it cannot be destroyed, js/crystalpower.js)
    // THE IDLE REFILL: nothing drawn on it for a while, it refills whole in five minutes (js/crystalpower.js; it was CRYSTAL_REGEN while no alarm was up; the alarms went on 2026-12-11)
    if (typeof crystalRefillTick === "function") crystalRefillTick();


    // ── CLEAR SCREEN ──
    clearFrame();
    if (typeof view3dWorldBegin === "function") view3dWorldBegin();   // THE 3D VIEW's zoom: the world's drawing from here to the overlays' end is scaled with its camera (js/view3d.js)
    ctx.save();
    if (shake>0) { ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake); shake*=0.9; }

    // ── THE PLAYER: a path of waypoints and real walls (js/facilityplay.js) ──
    facilityPlayerStep();
    if (typeof battleViewTick === "function") battleViewTick();
    if (typeof cardBattleTick === "function") cardBattleTick();   // CARD BATTLES: the start, the black, the camera (js/cardbattle.js)   // THE BATTLE VIEW: a creature engaging eases the camera in (js/battleview.js)
    if (typeof view3dShowing === "function" && view3dShowing() && typeof battleViewOn === "function" && battleViewOn()) battleViewReset();   // (it zooms the 2D picture: THE 3D VIEW does without it for now, docs/VIEW-3D.md)

    // ── UPDATE HAZARDS ──

    // ── UPDATE ACTORS ──
    actors.forEach(a=>updateNPC(a));

    // ── FOLLOWER SEPARATION — push overlapping followers apart ──
    // Uses `followers` (already filtered live followers) instead of actors.filter every frame.
    // Squared-distance early exit avoids sqrt for non-overlapping pairs (the common case).
    // Swept in x order: two followers further apart along x than the push distance cannot
    // overlap, so each one only meets its neighbours.
    const _SEP2 = FOLLOWER_SEP * FOLLOWER_SEP;
    const _fl = followers.slice().sort((p, q) => p.x - q.x);
    for (let _i = 0; _i < _fl.length; _i++) {
        for (let _j = _i+1; _j < _fl.length; _j++) {
            const _a = _fl[_i], _b = _fl[_j], _ax0 = _a.x, _ay0 = _a.y, _bx0 = _b.x, _by0 = _b.y;
            if (_b.x - _a.x >= FOLLOWER_SEP) break;
            if (_a._flight || _b._flight) continue;   // (one in the air, thrown by a Kinetic Launcher, is not jostled: js/techabilities.js)
            if (typeof cardBattleWalking === "function" && (cardBattleWalking(_a) || cardBattleWalking(_b))) continue;   // (nor one a card battle walks: js/cardbattle.js)
            const _dx = _b.x - _a.x, _dy = _b.y - _a.y;
            const _d2 = _dx*_dx + _dy*_dy;
            if (_d2 >= _SEP2 || _d2 < 0.000001) continue;
            const _d = Math.sqrt(_d2);
            const _p = (1/_d) * (FOLLOWER_SEP - _d) * 0.5;
            // ON THE HEXES (js/formation.js hexSettle): one stepping onto its hex is not jostled; one standing on its hex's middle holds it, and the other is moved the whole way (two holding
            // are a tile apart: never here)
            if (_a._hexStep === frame || _b._hexStep === frame) continue;
            const _ha = _a._hexHeld === frame, _hb = _b._hexHeld === frame;
            if (!_ha) { const k = _hb ? 2 : 1; _a.x -= _dx*_p*k; _a.y -= _dy*_p*k; }
            if (!_hb) { const k = _ha ? 2 : 1; _b.x += _dx*_p*k; _b.y += _dy*_p*k; }
            // Jostling is still bounded by the walls. This pass runs AFTER the
            // per-actor constraint in updateNPC, so without this a crowd pressed up
            // against a wall pushed itself straight through it.
            facilityConstrain(_a, _ax0, _ay0); facilityConstrain(_b, _bx0, _by0);
        }
    }

    if (typeof fireBombsTick === "function") fireBombsTick();   // the bouncing fire bombs and the ground they burn (js/firebombs.js)
    if (typeof hazardsTick === "function") hazardsTick();   // the hazard containers: fuses, blasts, acid pools, comebacks (js/hazards.js)

    // (A creature loses health only to a hit, a burn or a hazard: it never bleeds on its own. It once lost 0.01 a frame, which killed an idle creature in time and paid shards, DNA and scrap for it.)

    // ── REMOVE DEAD NPCs, respawn ──
    actors.forEach(a=>{
        if (a.dead&&a.team==="green"&&!a.queuedForRespawn&&!a.sacrificed) {
            a.queuedForRespawn=true;
            // (A bond lasts through a fall since build 2026-11-09b, the owner: "Bond survives": the partner neither rages nor loses it; the respawn below brings the bond back: js/bonds.js.)
            // A DEATH COSTS IT NOTHING (the owner, 2026-11-01: "remove the feature [...] where the followers lose HP every time they get revived. They need to be revived with the same amount of HP"; and asked about
            // its XP: "Remove it"): it comes back with its HP stat and its XP as they were. (Each death took 1 off its HP stat, the BASE one, and at 0 it fell for good for an Ice Mage to preserve; and a quarter of
            // its progress toward the next level.) Its return is paid from the Crystal's power (js/crystalpower.js), in the queue below.
            // IT COMES BACK TO THE CRYSTAL AND WAITS THERE (build 2026-11-12o, js/party.js partyFallenBack): `fell` says whether it fell from the squad (it rejoins when you come to the Crystal) or holding a place
            // (it stays in the Crystal Chamber); in the facility the place it held is let go at once (it kept it while it came back).
            const keptHp = a.base?.hp ?? a.stats?.hp ?? 1, _inFacility = typeof partyOn === "function" && partyOn(), _fell = a.fell === "squad" || (a.isFollower === true && !a.post && !a.returningToCrystal) ? "squad" : "held";   // (one that falls again while it waits keeps its mark)
            const _respawnFrames = 180, _cbHold = typeof cardBattleHoldsFallen === "function" && cardBattleHoldsFallen(a);   // (the new game: back at the fight's end, js/cardbattle.js)
            const _rtHold = !_cbHold && typeof crystalNoEnd === "function" && crystalNoEnd() && a.isFollower === true && !a.post && !a.returningToCrystal;   // (the new game, a squad member falling outside a card battle: back once no card battle is on, js/crystalpower.js)
            respawnQueue.push({ muddy:a.muddy||undefined, cbHold:_cbHold||undefined, rtHold:_rtHold||undefined, element:a.element, role:a.role, combatTrait:a.combatTrait, naturalTrait:a.naturalTrait, perk:a.perk, personality:a.personality, timer:_respawnFrames, totalTimer:_respawnFrames, nick:a.nick||undefined, hpStat:Math.max(1,keptHp), uid:a.uid, partnerUid:a.partnerUid||null, cards: typeof equipRecord === "function" ? equipRecord(a) : undefined, special: typeof equipSpecialRecord === "function" ? equipSpecialRecord(a) : undefined,   // (its equip cards come back with it: js/cards.js)
                energy: typeof energyRecord === "function" ? energyRecord(a) : undefined,   // (and its energy cards: js/energy.js)
                // Its level and its XP come back with it, all of them.
                base: a.base ? Object.assign({}, a.base) : undefined,
                hp0: Number.isFinite(a.hp0) ? a.hp0 : undefined, bred: a.bred || undefined,   // its birth (js/breeding.js)
                level: a.level, xp: a.xp,
                evolved: a.evolved || undefined, evoWait: a._evoOnLevelUp || undefined, post: !_inFacility && a.post || undefined, fell: _inFacility ? _fell : undefined, playStyle: a.playStyle || undefined, move: a.move || undefined, alt: a.alt || undefined, altBoth: a.altBoth || undefined });
        }
        // A kill, once: XP to whoever killed it and those fighting near it (js/levels.js).
        // isEnemyUnit, NOT isHostileTarget: the latter refuses anything dead. What is being asked here is whose side the corpse was on.
        if (a.dead && isEnemyUnit(a) && !a.progressCounted) {
            a.progressCounted = true; lifetimeKills++;   // (the kill count: a creature's death counted it till the creatures went, 2026-12-11; an enemy's now, a robot's form)
            if (typeof awardKillXp === "function") awardKillXp(a);
        }
    });

    actors=actors.filter(a=>!a.dead);
    const _prevFL=followers.length;
    followers=followers.filter(a=>!a.dead&&a.team==="green");
    if (followers.length!==_prevFL) rebuildFollowerTable();

    if (typeof evolutionTick === "function") evolutionTick();     // the level-10 egg sheds (js/evolution.js EVOLVE_LEVEL)

    updateStatusEffects();
    if (typeof bondTick === "function") bondTick();
    updateElementEffects();
    updateFloatingTexts();

    // ── THE FOLLOWERS' ULTIMATE CHARGE ── every 60 frames: 1 a tick, twice that near the Crystal
    if (frame % 60 === 0 && followers.length > 0) {
        const nearCrystal = Math.hypot(player.x - crystal.x, player.y - crystal.y) < 3.0, chargeGain = nearCrystal ? 2 : 1;
        followers.forEach(f => {
            if (f.dead || (typeof followerUltCharges === "function" && !followerUltCharges(f))) return;   // (no Ultimate, no charge: an unevolved follower, a flagged form, build 2026-11-09b)
            if (typeof f.ultimateCharge !== "number") f.ultimateCharge = 0;
            f.ultimateCharge = Math.min(100, f.ultimateCharge + chargeGain);
        });
    }

    // ── BUILD DRAW LIST ──

    // Culled in SCREEN space by visibleForDraw — see its comment for why the
    // old column-distance filter kept half the frame's work off screen. The
    // player and the crystal are never culled: the player IS the camera, and
    // the crystal is a fixed landmark other code expects in the list.
    perfDrawStart();   // the logic is done; from here on it is drawing
    // A step with NO PICTURE (gameLoop: a device that is behind runs several a frame) draws no floor tile and no item: the walls, doors, props and floors were ~7 ms of drawing into a null context, three
    // times a frame at 15 fps, which made the frame longer and so owed more of them. Nothing in them is logic (audited): the facility's per-step logic (the light, the tick, the doors) runs in facilityDrawItems (js/facilityplay.js).
    // THE 3D VIEW (js/view3d.js; its switch on, and the room you are in one it has built): it draws the floor, the walls, the props and the bodies it has models for, under this canvas. This frame
    // then lays out no floor tile and no wall or prop, and what is drawn below is what the 3D view does not draw: the bars and plates over everyone, the effects, the panels.
    const _v3 = !_simGhost && typeof view3dShowing === "function" && view3dShowing();
    const _v3low = _v3 && typeof view3dLow === "function" && view3dLow();
    let drawList=_simGhost?[]:visibleTilesForDraw();   // (THE LOW CAMERA lays the floor's marks from its own list of tiles, js/view3d.js _view3dFloorMarksLow: this one goes unused then, as below)
    const _v3tiles = _v3 ? drawList : null; if (_v3) drawList = [];   // (the tiles on the screen: the 3D view's floor has their marks laid on it)
    drawList.push({type:'player',x:player.visualX,y:player.visualY});
    // A catch-up step (gameLoop) draws nothing, and drawing a unit changes
    // nothing — so its units are not even laid out: the predators' body maths
    // was the biggest share of a step with no picture.
    if (!_simGhost) actors.forEach(a=>{ if(!a._swallowedBy && visibleForDraw(a.x,a.y) && (typeof facilityShowsActor !== "function" || facilityShowsActor(a))) drawList.push({type:'npc',x:a.x,y:a.y,actor:a}); });   // (one swallowed by ABSOLUTE ZERO is inside the Frost Maw: js/elements.js)
    if (!_simGhost && typeof rotSpikeDrawItems === "function") rotSpikeDrawItems(drawList);   // TOXIC PUDDLE's modelled black spikes, among the units they burst up round (js/elements.js)
    if (!_simGhost && typeof techDrawItems === "function") techDrawItems(drawList);   // a Kinetic Launcher set up at a site, and the broken section the site's room is left by (js/techabilities.js)
    drawList.push({type:'crystal',x:crystal.x,y:crystal.y});
    facilityDrawItems(drawList);   // walls, props, doors and fixtures (js/facilityplay.js)
    // Each item's depth once, not twice per comparison (n log n calls).
    for (let i = 0; i < drawList.length; i++) drawList[i]._dd = drawDepthOf(drawList[i]);
    drawList.sort((a,b)=>a._dd-b._dd);
    if (_v3low) drawList = drawList.filter(o => !view3dHidesItem(o));   // THE LOW CAMERA (js/view3d.js): nothing drawn over the picture where a wall hides it, or past the visible distance

    // The pools of material evolved followers stand in (js/evolution.js GROUND): painted by the floor tiles below.
    if (!_simGhost && typeof evoGroundBegin === "function") evoGroundBegin();
    if (_v3) { const _t3 = _perfNow(); view3dDraw(_v3tiles); perfPartAdd("v3", _perfNow() - _t3); }   // (the readout's 3D: js/view3d.js gives its parts)   // (everyone is where this step left them: the 3D picture of it, with the floor's marks below laid on its floor)

    // ── DRAW EACH OBJECT ──
    drawList.forEach(obj=>{
        const _v3lo = _v3 && typeof view3dLow === "function" && view3dLow() && obj.type !== 'crystal';   // THE LOW CAMERA (js/view3d.js): each thing drawn by its own 2D drawing about its place (laid out flat, by the old maths: view3dFlat), moved to where the camera has it and scaled as the camera's px are there
        if (_v3lo) view3dFlat(true);
        const px=isoSX(obj.x, obj.y)+canvas.width/2;
        let py=isoSY(obj.x, obj.y)+canvas.height/2;
        if (obj.type !== 'fp') py -= facilityLiftRel(obj.x, obj.y);   // the facility's floors rise and fall (js/facilityplay.js)
        if (_v3 && obj.type !== 'fp' && obj.type !== 'crystal') py += view3dFeet();   // (THE 3D VIEW stands a body where the game has it, half a tile down the screen from where this drawing put its feet: what is drawn over it goes with it, js/view3d.js)
        if (_v3lo) view3dItemBegin(obj.x, obj.y, obj.type === 'fp' ? isoSX(obj.x, obj.y) + canvas.width / 2 : px, obj.type === 'fp' ? isoSY(obj.x, obj.y) + canvas.height / 2 + TILE_H - facilityLiftRel(obj.x, obj.y) : py);
        try {

        if (obj.type==='player') {
            if (player._flight && typeof techFlightLift === "function") py -= techFlightLift(player);   // (carried by a Kinetic Launcher you are drawn up in the air: js/techabilities.js)
            if (!(typeof showcaseOn === "function" && showcaseOn())) if (!(typeof attractOn === "function" && attractOn())) drawPlayer({x:px,y:py});   // (the website's background has no one standing in it: the player is only its camera, js/attract.js)
        }
        else if (obj.type==='fp') {
            drawFacilityItem(obj);
        }
        else if (obj.type==='npc') {
            if (typeof facilityEnemyGlow === "function") facilityEnemyGlow(obj.actor, px, py);   // an enemy in a blackout shows a hostile glow on the floor under it (js/facilitytutorial.js)
            const _na = obj.actor, _nt = VIEW_TURN && typeof _na.dirX === "number" && typeof _na.dirY === "number", _ndx = _na.dirX, _ndy = _na.dirY;   // (THE VIEW'S TURN: a body the 2D draws faces its way as the turned view sees it, for the drawing only: js/config.js)
            if (_nt) { _na.dirX = viewTU(_ndx, _ndy); _na.dirY = viewTV(_ndx, _ndy); }
            try { drawNPC(_na, px, _na._flight && typeof techFlightLift === "function" ? py - techFlightLift(obj.actor) : py); } finally { if (_nt) { _na.dirX = _ndx; _na.dirY = _ndy; } }   // (one thrown by a Kinetic Launcher is drawn up in the air: js/techabilities.js)
        }
        else if (obj.type==='rotspike') { if (typeof rotSpikeDrawItem === "function") rotSpikeDrawItem(obj, px, py); }   // (js/elements.js)
        else if (obj.type==='tech') {
            if (typeof techDrawItem === "function") techDrawItem(obj, px, py);
        }
        else if (obj.type==='crystal') {
            // ── FLOATING GEM ──
            // A faceted octahedron hovering over its own light pool, turning
            // slowly. Colour tracks health: cyan-blue while healthy, amber when
            // hurt, red when critical, with the spin and flicker getting more
            // agitated as it fails.
            const hpR   = Math.max(0, Math.min(1, crystal.health / crystal.maxHealth));
            const hurt  = 1 - hpR;
            // In its TANK (js/facilitystyle.js FP_TANK; build 2026-11-09xx, the owner: "The crystal should rise within it") it floats in the middle of the liquid, slowly rising and sinking
            const tank  = typeof FP_TANK !== "undefined" && typeof _fp !== "undefined" && _fp && _fp.crystalDepth !== undefined ? FP_TANK : null;
            const bob   = tank ? -Math.sin(frame * 0.012) * tank.rise : Math.sin(frame * 0.028) * 6;
            const rot   = frame * (0.010 + hurt * 0.012);
            const pulse = 0.72 + 0.28 * Math.sin(frame * 0.06);
            // A failing crystal stutters; a healthy one burns steady.
            const flick = hpR < 0.5
                ? (Math.sin(frame * 0.37) > 0.72 ? 0.45 + 0.55 * Math.abs(Math.sin(frame * 2.1)) : 1)
                : 1;

            const rgb  = hpR > 0.5 ? [ 90, 200, 255]
                       : hpR > 0.2 ? [255, 168,  60]
                                   : [255,  70,  70];
            const deep = hpR > 0.5 ? [ 20,  70, 160]
                       : hpR > 0.2 ? [150,  70,   0]
                                   : [130,  16,  16];
            const rs = (v, m) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${v * m})`;

            const cx  = px;
            const gy  = tank ? py + TILE_H - tank.gemZ + bob : py - 64 + bob;   // gem centre (py is TILE_H over the floor in the facility's heights: js/facilityplay.js _fpP)
            const rx  = 27, ry = 13.5;               // equator radii (2:1 iso)
            const topY = 42, botY = 32;              // apex heights

            if (!_v3) {   // (in the 3D view the gem is the 3D view's, in its tank: only its bar and the ticker are drawn here)
            ctx.save();

            // ── Light pool on the floor, so it reads as hovering ──
            const poolY = py + TILE_H * 0.4;
            const poolR = 46 + pulse * 6;
            const pool  = ctx.createRadialGradient(cx, poolY, 2, cx, poolY, poolR);
            pool.addColorStop(0,   rs(0.30 * flick, 1));
            pool.addColorStop(0.45,rs(0.10 * flick, 1));
            pool.addColorStop(1,   rs(0, 1));
            ctx.save();
            ctx.translate(cx, poolY); ctx.scale(1, 0.4); ctx.translate(-cx, -poolY);
            ctx.fillStyle = pool;
            ctx.beginPath(); ctx.arc(cx, poolY, poolR, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // ── Outer halo ──
            const halo = ctx.createRadialGradient(cx, gy, 4, cx, gy, 62);
            halo.addColorStop(0, rs(0.26 * pulse * flick, 1));
            halo.addColorStop(1, rs(0, 1));
            ctx.fillStyle = halo;
            ctx.beginPath(); ctx.arc(cx, gy, 62, 0, Math.PI * 2); ctx.fill();

            // ── The gem itself: four equator points, an apex above and below ──
            const eq = [];
            for (let k = 0; k < 4; k++) {
                const a = rot + k * Math.PI / 2;
                eq.push({ x: cx + Math.cos(a) * rx, y: gy + Math.sin(a) * ry, a });
            }
            const apexT = { x: cx, y: gy - topY };
            const apexB = { x: cx, y: gy + botY };

            // Each face is one equator edge plus an apex. Sorting by the edge's
            // screen depth draws the far side first, so the near facets sit on top.
            const faces = [];
            for (let k = 0; k < 4; k++) {
                const p1 = eq[k], p2 = eq[(k + 1) % 4];
                const mid = (p1.y + p2.y) * 0.5;
                const lit = 0.5 + 0.5 * Math.cos((p1.a + p2.a) * 0.5 - Math.PI * 0.75);
                faces.push({ pts: [p1, p2, apexT], depth: mid, lit, up: true });
                faces.push({ pts: [p1, p2, apexB], depth: mid, lit: lit * 0.55, up: false });
            }
            faces.sort((a, b) => a.depth - b.depth);

            for (const f of faces) {
                const base = f.up ? 0.30 : 0.16;
                const v    = (base + f.lit * 0.62) * flick;
                ctx.beginPath();
                ctx.moveTo(f.pts[0].x, f.pts[0].y);
                ctx.lineTo(f.pts[1].x, f.pts[1].y);
                ctx.lineTo(f.pts[2].x, f.pts[2].y);
                ctx.closePath();
                ctx.fillStyle = `rgba(${(deep[0] + (rgb[0] - deep[0]) * v) | 0},` +
                                `${(deep[1] + (rgb[1] - deep[1]) * v) | 0},` +
                                `${(deep[2] + (rgb[2] - deep[2]) * v) | 0},0.93)`;
                ctx.fill();
                ctx.strokeStyle = rs(0.42 + f.lit * 0.52, flick);
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }

            // ── Inner core, seen through the facets ──
            ctx.globalCompositeOperation = 'lighter';
            const core = ctx.createRadialGradient(cx, gy, 0, cx, gy, 22);
            core.addColorStop(0, `rgba(255,255,255,${0.55 * pulse * flick})`);
            core.addColorStop(0.4, rs(0.30 * pulse * flick, 1));
            core.addColorStop(1, rs(0, 1));
            ctx.fillStyle = core;
            ctx.beginPath(); ctx.arc(cx, gy, 22, 0, Math.PI * 2); ctx.fill();
            ctx.globalCompositeOperation = 'source-over';

            // ── Motes orbiting the gem ──
            for (let m = 0; m < 5; m++) {
                const ma = frame * 0.02 + m * (Math.PI * 2 / 5);
                const mr = 30 + Math.sin(frame * 0.05 + m) * 5;
                const mx = cx + Math.cos(ma) * mr;
                const my = gy + Math.sin(ma) * mr * 0.42 + Math.sin(frame * 0.04 + m * 2) * 4;
                ctx.fillStyle = rs(0.30 + 0.35 * Math.sin(frame * 0.09 + m), flick);
                ctx.beginPath(); ctx.arc(mx, my, 1.7, 0, Math.PI * 2); ctx.fill();
            }

            // ── Fracture lines once it is badly hurt ──
            if (hpR < 0.55) {
                const ca = Math.min(1, (0.55 - hpR) * 2.2);
                ctx.strokeStyle = `rgba(255,${(90 * (1 - ca)) | 0},60,${ca * 0.8})`;
                ctx.lineWidth = 1.2;
                for (let c = 0; c < 3; c++) {
                    const a0 = rot * 0.4 + c * 2.1;
                    ctx.beginPath();
                    ctx.moveTo(cx + Math.cos(a0) * 4, gy + Math.sin(a0) * 2);
                    ctx.lineTo(cx + Math.cos(a0) * rx * 0.8, gy + Math.sin(a0) * ry * 0.8 - 6);
                    ctx.lineTo(cx + Math.cos(a0 + 0.5) * rx * 0.6, gy + Math.sin(a0) * ry - topY * 0.35);
                    ctx.stroke();
                }
            }

            ctx.restore();
            }

            const barY = tank ? py + TILE_H - tank.z1 - 16 : py - 118 + bob;   // (over the tank's top, not in it)
            drawHealthBar(px - 25, barY, 50, 7, crystal.health, crystal.maxHealth);
            drawRespawnTicker(px, barY - 12);
            if (hpR < 0.3 && frame % 30 < 15) {
                ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.fillStyle = "rgba(255,0,0,0.08)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            }
        }
        else if (obj.type==='floor') {
            const dist=Math.sqrt((obj.x-player.visualX)**2+(obj.y-player.visualY)**2);
            // THE TILE IS A SPRITE (_floorTileSprite): its look depends only on the distance to the camera, so each look is drawn once and stamped.
            const _spr = _floorTileSprite(Math.round(dist / FLOOR_DIST_STEP));
            if (obj.deck) { /* a bridge's grating has nothing under it: the water shows through (js/facilitysewers.js) */ }
            else if (_spr) { if (!(typeof facilityFloorHides === "function" && facilityFloorHides(obj))) ctx.drawImage(_spr, px - TILE_W - 1, py - 1); }   // (not where the facility's tile, painted next, covers it whole: js/facilitydecor.js, build 2026-11-15b)
            else _drawFloorTile(ctx, px, py, dist);
            drawFloorTileMarks(obj, px, py, false);
        }
        } finally { if (_v3lo) { view3dItemEnd(); view3dFlat(false); } }
    });

    // ── THE NETWORK PANEL: the relays and the rooms with power (js/facilitynet.js) ──
    if (!(typeof battleViewDefers === "function" && battleViewDefers()) && !(typeof view3dShowing === "function" && view3dShowing())) drawFacilityNetworkHUD();   // (in the battle view it waits for after the zoom: js/battleview.js battleViewPost)

    // ── SMOKE ──
    // Smoke is stored as world anchor (wx,wy) + screen offset (ox,oy) so particles
    // stay fixed to their position regardless of camera movement.
    // Iterate backwards so splice doesn't skip elements.
    if (gfxLow && smoke.length) smoke.length = 0;          // LOW graphics: no smoke
    for (let i=smoke.length-1; i>=0; i--) {
        const sm=smoke[i];
        sm.ox+=sm.vox; sm.oy+=sm.voy; sm.life-=0.025; sm.size+=0.25;
        if(sm.life<=0){smoke.splice(i,1);continue;}
        const bpx=isoSX(sm.wx, sm.wy)+canvas.width/2;
        const bpy=isoSY(sm.wx, sm.wy)+canvas.height/2;
        ctx.save(); ctx.globalAlpha=sm.life; ctx.fillStyle=cfg.smokeColor;
        ctx.beginPath(); ctx.ellipse(bpx+sm.ox,bpy+sm.oy,sm.size,sm.size*0.5,0,0,Math.PI*2); ctx.fill();
        ctx.restore();
    }

    // ── FRAGMENTS ──
    // Iterate backwards so splice doesn't skip elements.
    if (gfxLow && fragments.length) fragments.length = 0;  // …and no debris
    for (let i=fragments.length-1; i>=0; i--) {
        const f=fragments[i];
        f.x+=f.vx; f.y+=f.vy; f.vy+=0.5; f.life-=0.02;
        ctx.fillStyle=f.col; ctx.globalAlpha=f.life; ctx.fillRect(f.x,f.y,6,6);
        if(f.life<=0) fragments.splice(i,1);
    }
    ctx.globalAlpha=1;

    // ── RESPAWN QUEUE ──
    for(let i=respawnQueue.length-1;i>=0;i--) {
        const entry=respawnQueue[i];
        // HELD FOR THE FIGHT'S END (the new game, js/cardbattle.js cardBattleHoldsFallen): it waits while the battle is on; then at once, free, beside you, at full health
        if (entry.cbHold) { if (typeof cardBattleActive === "function" && cardBattleActive()) continue; entry.cbHold = false; entry.cbBack = true; entry.timer = 0; }
        else if (entry.rtHold) { if (typeof cardBattleActive === "function" && cardBattleActive()) continue; entry.rtHold = false; entry.cbBack = true; entry.timer = 0; }   // (outside a card battle: once none is on)
        entry.timer--;
        // ITS RETURN IS PAID FROM THE CRYSTAL (js/crystalpower.js): a follower's 5% to 10% of its charge by the energy cards it had (build 2026-11-12o, crystalFallenCost); at or below the reserve it
        // WAITS until there is power for it (the owner, 2026-11-01; kept 2026-11-12: "Keep the 10% floor")
        // (CRYO GENETICIST, a Player card: a follower's return costs the Crystal nothing while it is awake, js/playercards.js playerReviveFree)
        if (entry.timer <= 0 && typeof crystalDraw === "function" && !entry.cbBack) {
            const free = typeof playerReviveFree === "function" && playerReviveFree(), cost = typeof crystalFallenCost === "function" ? crystalFallenCost(entry) : undefined;
            if (!free && !crystalDraw("follower", cost)) { entry.timer = 0; entry.waitPower = true; continue; }
            entry.waitPower = false; entry.paid = !free && typeof crystalPowerOn === "function" && crystalPowerOn() ? (Number.isFinite(cost) ? cost : CRYSTAL_POWER.cost.follower) : 0;
        }
        if(entry.timer<=0){
            {
                // Respawn as a follower: as it fell (a death costs it nothing since 2026-11-01)
                const def         = NPC_TYPES["virus"];
                const personality = entry.personality || PERSONALITY_KEYS[Math.floor(Math.random()*PERSONALITY_KEYS.length)];
                const stats       = applyPersonality(personality);
                if (entry.hpStat!==undefined) stats.hp = entry.hpStat;
                // The same follower comes back: its element, and an EVOLVED one as the same machine (its element and role are its form's). An egg keeps the role it had, one it was switched to in the roster included
                // (it was worked out from its personality again, which undid the player's pick and took its Class equip cards off: js/cards.js).
                const rElement    = entry.element || "fire";
                const _evo        = entry.evolved && typeof EVOLUTIONS !== "undefined" ? EVOLUTIONS[entry.evolved] : null;
                const role        = _evo && _evo.role ? _evo.role : (entry.role || assignRole(stats));
                const npc = {
                    type:"virus", element:rElement, x:crystal.x, y:crystal.y, team:"green",
                    health: stats.hp, maxHealth: stats.hp,
                    moveSpeed: def.moveSpeed + (stats.speed - 10) * 0.001,
                    power: stats.attack,
                    stats, personality, role,
                    currentResonance: 0,
                    currentWill: stats.will,
                    walkCycle:0, moveCooldown:0, stance:"follow", isFollower:true, isHealing:false,
                    hitFlash:0, dead:false, attackAnim:0, state:"idle",
                    combatTrait:(typeof COMBAT_TRAITS !== "undefined" && COMBAT_TRAITS[entry.combatTrait]) ? entry.combatTrait : null, naturalTrait:(typeof NATURAL_TRAITS !== "undefined" && NATURAL_TRAITS[entry.naturalTrait]) ? entry.naturalTrait : null, perk:(typeof PERKS !== "undefined" && PERKS[entry.perk]) ? entry.perk : null
                };
                // The same person back — same uid — and still bonded (a bond lasts through a fall since build 2026-11-09b).
                if (typeof bondRestoreFields === "function") bondRestoreFields(npc, { uid: entry.uid, partnerUid: entry.partnerUid });
                if (entry.muddy) npc.muddy = true;   // (js/mudpup.js)
                if (typeof entry.nick === "string" && typeof unitSetNick === "function") unitSetNick(npc, entry.nick);   // its name (js/redeem.js; it was carried here and never put back till 2026-12-11)
                if (entry.playStyle) npc.playStyle = entry.playStyle;   // its play style (js/commandcenter.js)
                if (entry.move) npc.move = entry.move;   // the signature move it was given (js/moves.js)
                if (typeof entry.alt === "string") npc.alt = entry.alt;   // the alternate it is locked to (js/moves.js)
                if (entry.altBoth && npc.alt) npc.altBoth = true;   // and its normal attack too, switching on their own (js/moves.js BOTH)
                if (entry.cards && typeof equipRestore === "function") equipRestore(npc, entry.cards);   // its equip cards (js/cards.js)
                if (entry.special && typeof equipSpecialRestore === "function") equipSpecialRestore(npc, entry.special);   // its SPECIAL ATTACK card
                if (_evo) npc.evolved = _evo.id;   // before its level, so the evolved stats apply
                if (Array.isArray(entry.energy) && typeof energyApplyRecord === "function") energyApplyRecord(npc, entry);   // its energy cards (js/energy.js), after its form: an evolved one has three slots
                if (entry.evoWait) npc._evoOnLevelUp = true;   // an egg again until it next levels up (js/evolution.js)
                if (Number.isFinite(entry.hp0)) npc.hp0 = entry.hp0; if (entry.bred) npc.bred = entry.bred;   // its birth (js/breeding.js): the base carries it; nothing is added again
                // Its level and its XP, all of them — js/levels.js.
                if (typeof initFollowerLevel === "function") initFollowerLevel(npc, { base: entry.base, level: entry.level, xp: entry.xp, hpStat: entry.hpStat });
                if (entry.post) { npc.post = entry.post; npc.stance = "hold"; }   // (outside the facility: a follower that held a room goes back to it)
                actors.push(npc); followers.push(npc);
                if(!followerByElement[npc.element]) followerByElement[npc.element]=[];
                followerByElement[npc.element].push(npc);
                // in the facility it waits at the Crystal (build 2026-11-12o, js/party.js partyFallenBack); else the squad takes it if it has room
                if (entry.cbBack) {   // (back at the fight's end: beside you, in the squad, full health)
                    let at = null; try { at = typeof facilitySpotNear === "function" && typeof _fp !== "undefined" && _fp && _fp.F && typeof player !== "undefined" && player ? facilitySpotNear(player.x, player.y, 0.8, 2.5) : null; } catch (e) { at = null; }
                    if (at) { npc.x = at[0]; npc.y = at[1]; } else if (typeof player !== "undefined" && player) { npc.x = player.x + 0.6; npc.y = player.y + 0.6; }
                    npc.health = npc.maxHealth; npc.post = undefined; npc.stance = "follow"; if (typeof partyAdmit === "function") partyAdmit(npc);
                } else if (!(typeof partyFallenBack === "function" && partyFallenBack(npc, entry)) && typeof partyAdmit === "function") partyAdmit(npc);
            }
            respawnQueue.splice(i,1);
        }
    }

    // ── FOLLOWER PROJECTILES ──
    followerProjectiles = followerProjectiles.filter(p => {
        if (p.ox === undefined) { p.ox = p.x; p.oy = p.y; }   // (where it was fired: a shot passes over the shooter's own cover, js/facility.js facilityShotStop)
        p.x += p.vx; p.y += p.vy; p.life--;
        const _red = typeof isRivalFollower === "function" && isRivalFollower(p.source);   // A ROBOT'S FORM'S SHOT (js/circuit.js): it lands and hits as the robots' side (js/helpers.js sideAct): on yours
        if ((p.targetsGreen || _red) && typeof techShieldStopsShot === "function" && techShieldStopsShot(p)) return false;   // an enemy's shot stops at a Photonic Shield (js/techabilities.js); yours go through
        // A SHOT THAT TRAVELS STOPS AT A WALL OR AT COVER, either side's (Milestone Two; the owner, 2026-11-06: "Walls stop shots", cover "Stops shots", "Shoot over own cover"): a small spark where it
        // stops; one that lands where it ends (HEXFIRE) lands on its own side of what stopped it. A lob (an arc) flies over everything, as before.
        if (!p.arcData && !p.noHitDetect && typeof facilityShotStopAt === "function") {
            const st = (typeof groundShotPasses === "function" && groundShotPasses(p) ? null : facilityShotStopAt(p.x - p.vx, p.y - p.vy, p.x, p.y, p.ox, p.oy)) || (typeof techReefShotStop === "function" ? techReefShotStop(p.x - p.vx, p.y - p.vy, p.x, p.y, p.ox, p.oy) : null) || (typeof groundFortShotStop === "function" ? groundFortShotStop(p.x - p.vx, p.y - p.vy, p.x, p.y) : null);   // (and at REEF's rock and crystal, as at a crate: js/techabilities.js; ADOBE's GRAVEL runs under walls and cover, and a FORT's blocks stop every shot: js/groundmoves.js)
            if (st) {
                p.x -= p.vx; p.y -= p.vy;
                if (st.solid && typeof hazardShot === "function") hazardShot(st.solid);   // a shot that stops on a hazard container sets it off, whoever fired it (js/hazards.js)
                if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: st.x, y: st.y, color: p.color || "#ffffff", radius: 0.35, life: 12 });
                if (p.onLand) _shotSide(_red, () => p.onLand());
                return false;
            }
        }
        p.frame = (p.frame || 0) + 1;
        // Arc height for parabolic bombs (screen-space offset only)
        if (p.arcData) {
            const arcT = Math.max(0, 1 - p.life / p.arcData.totalFrames);
            p.arcData.screenOffset = p.arcData.peakHeight * Math.sin(arcT * Math.PI);
        }
        // Screen coords
        const sx=isoSX(p.x, p.y)+canvas.width/2;
        const sy=isoSY(p.x, p.y)+canvas.height/2 - 40;
        // Draw element-specific projectile
        const _lo = typeof view3dAtBegin === "function" && view3dAtBegin(p.x, p.y), _sx = _lo ? isoSX(p.x, p.y) + canvas.width / 2 : sx, _sy = _lo ? isoSY(p.x, p.y) + canvas.height / 2 - 40 : sy;   // (THE LOW CAMERA: laid out flat about the shot, drawn where the camera has it, at its scale there: js/view3d.js)
        try {
        if (!(typeof view3dOwnsFx === "function" && view3dOwnsFx(p))) _drawFollowerProjectile(ctx, p, _sx, _sy);   // (a shot the 3D view draws itself, view3d/attacks_fire.js: the fire line's quills and fireballs)
        } finally { if (_lo) view3dAtEnd(); }   // (a shot the 3D view draws itself, view3d/attacks_fire.js: the fire line's quills and fireballs)
        // Landing callback for arc bombs when they expire
        if (p.life <= 0 && p.onLand) _shotSide(_red, () => p.onLand());
        // Hit detection (skipped for bombs that trigger onLand instead)
        let hit = false;
        if (!p.noHitDetect) {
            actors.forEach(a => {
                if (hit || a.dead) return;
                const isTarget = p.targetsGreen
                    ? a.team === "green" && !(typeof techShieldBetween === "function" && techShieldBetween(p.x, p.y, a.x, a.y))   // (an enemy's shot hits nothing on the far side of a Photonic Shield: js/techabilities.js)
                    : (_red ? sideAct("red", () => isHostileTarget(a)) : isHostileTarget(a)) && !(p._cbOnly && !p._cbOnly.has(a)) && (typeof cardBattleTouches !== "function" || cardBattleTouches(p.source, a));   // (_cbOnly: a card's shot in a battle hits only its own target, js/cardshapes.js; a sentry's none of a battle's fighters, js/cardbattle.js)
                if (isTarget) {
                    const dx=(p.x-a.x)*TILE_W, dy=(p.y-a.y)*TILE_H;
                    if (Math.hypot(dx,dy) < 30 + (a.bodyR || 0) * TILE_W) {   // (bodyR: a huge body, THE ANT QUEEN's, is hit anywhere on it: js/bosses.js)
                        if (p.targetsGreen && typeof playerGuardBlocks === "function" && playerGuardBlocks(p, a)) { hit = true; return; }   // YOUR GUARD: a creature's shot at your squad near you hits you instead (js/playercombat.js)
                        _shotSide(_red, () => { if (p.damage > 0) applyDamage(a, p.damage, p.source, null, false, false, p.hit || null); if (p.onHit) p.onHit(a); });   // (a shot with no damage of its own, a HEXFIRE's, only lands: js/evolution.js)
                        hit = true;
                    }
                }
            });
            // A creature's shot never hits the player — it hurts you only by biting you up close (js/predator.js), or through your GUARD (above). The round passes you by.
        }
        return !hit && p.life > 0;
    });
    if (typeof drawFireBombs === "function") drawFireBombs();   // fire bombs in flight (js/firebombs.js)
    if (typeof drawHazardBlasts === "function") drawHazardBlasts();   // a hazard container's blast or splash (js/hazards.js)
    if (typeof facilityDrawOverlay === "function") facilityDrawOverlay();   // the monitor lamp's colour, flares, CCTV marks and the station plate (js/facilitytutorial.js)

    ctx.restore();

    // ── OVERLAYS ──
    if (typeof equipAuraDraw === "function") equipAuraDraw();   // the Mage auras' glints, beside each unit in one, under the other overlays (the rings are on the floor: equipAuraOnTile; js/cards.js)
    drawElementEffects();
    if (!gfxLow) drawSiphonWisps();
    if (typeof drawSelectedUnitRings === "function") drawSelectedUnitRings();   // the units picked in the Command Center
    if (typeof drawBonds === "function") drawBonds();
    if (typeof drawPlayerCombatFx === "function") drawPlayerCombatFx();   // your guard's reach, your stun dive's streak (js/playercombat.js)
    if (typeof drawTechnoFx === "function") drawTechnoFx();   // the Player cards' bolts (ARC WARDEN's zap, ARC SLINGER's jump: js/technomancer.js)
    if (typeof drawSerumOverlay === "function") drawSerumOverlay();   // the allies a serum's pool is healing (js/serum.js)
    if (typeof drawPotionOverlay === "function") drawPotionOverlay();   // a Sleeping Potion in the air, where one shattered, the z z z over the sleepers (js/potion.js)
    if (typeof drawFollowerPoisonMarks === "function") drawFollowerPoisonMarks();   // green bubbles over a poisoned follower (js/combat.js)
    if (typeof techDrawOverlay === "function") techDrawOverlay();   // a launcher site's highlight and label, the arc a launcher throws on, the aim's rings, a flyer's shadow (js/techabilities.js)
    if (typeof view3dWorldEnd === "function" && view3dWorldEnd()) drawFacilityNetworkHUD();   // THE 3D VIEW: the zoom off; while it swings round a turn the 2D over it is wiped (it lines up only at a quarter turn); the network panel, held back from the world pass, unzoomed (js/view3d.js)
    const _te = _simGhost ? 0 : _perfNow();   // (the readout's EDGES: the two below)
    if (typeof battleViewPost === "function") battleViewPost();   if (typeof cardBattlePost === "function") cardBattlePost();   if (!_simGhost) perfPartAdd("edge", _perfNow() - _te);   // CARD BATTLES: the 3D picture's edges blurred and darkened (js/cardbattle.js)
    drawFloatingTexts();
    perfWorldEnd();   // (the readout: the world and what is over it drawn; from here on the HUD's panels)
    if (typeof showcaseOn === "function" && showcaseOn()) { perfFrameEnd(); return; }   // THE CATALOG'S STAGE: the picture and its numbers, no panel or button over it (js/showcase.js)
    if (typeof dialogueDraw === "function") dialogueDraw();   // the dialogue box: who is talking, their picture, what they said (js/dialogue.js); the panels below draw over it
    drawRadialMenu();
    drawInfoPanel();
    if (typeof drawInvPanel === "function") { drawInvPanel(); drawClassPicker(); if (typeof drawArmoryPanel === "function") drawArmoryPanel(); }   // the pack and the class picker (js/inventory.js, js/classes.js)
    if (typeof drawLockReticle === "function") drawLockReticle();   // the lock-on's corners (js/gunfire.js)
    if (typeof view3dDrawButtons === "function") view3dDrawButtons();   // THE 3D VIEW's camera buttons: turn, zoom (js/view3d.js)
    if (typeof drawTargetUI === "function") drawTargetUI();   // the selection, the aim meter and the index card (js/targeting.js)
    if (!dockHasMenus() && !infoPanelOpen) { drawSettingsButton(); if (typeof drawQuestButton === "function") drawQuestButton(); }   // a phone has no dock: its round SETTINGS button (js/settings.js) and its QUESTS button over it (js/questbox.js)
    drawSettingsPanel();
    if (typeof drawQuestBox === "function") drawQuestBox();   // the quest box: the objective and the steps of what is under way (js/questbox.js)
    perfFrameEnd();
}

// ── THE PERFORMANCE READOUT (Settings → PERFORMANCE) ──────
// Measured on the device: frames a second, the game's logic and its drawing
// per frame (smoothed), the worst frame in the last second, and how much is
// on the map. The browser's own painting happens after the frame, so a low
// FPS with small logic and draw times points at the painting, not the game.
const _perf = { last: 0, fps: 0, logic: 0, draw: 0, ghost: 0, worst: 0, shownWorst: 0, winAt: 0, t0: 0, tDraw: 0, tWorld: 0, loops: 0, denied: 0, gaps: null, gapN: 0, pct: null, pctAt: 0, acc: null, parts: null };   // (ghost: what the steps with no picture cost a refresh; loops, denied: clocks started, and starts refused; gaps: the last PERF_WINDOW refresh gaps, kept only while the readout is on)
const PERF_WINDOW = 120;
function _perfNow() { return (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now(); }
function perfFrameStart() {
    if (_simGhost) return;       // a step with no picture is not a frame
    const n = _perfNow();
    if (_perf.last) {
        const dt = n - _perf.last; if (dt > 0 && dt < 1000) _perf.fps += (1000 / dt - _perf.fps) * 0.05;
        if (perfReadout && dt > 0 && dt < 5000) (_perf.gaps || (_perf.gaps = new Float32Array(PERF_WINDOW)))[_perf.gapN++ % PERF_WINDOW] = dt;   // (the gaps between pictures, for the readout's percentiles: not recorded while it is off)
    }
    _perf.last = n; _perf.t0 = n; _perf.tDraw = 0;
}
// the median, 95th and 99th percentile and the worst of the last PERF_WINDOW gaps between pictures (ms); null with none
function _perfPct() {
    const n = Math.min(_perf.gapN, PERF_WINDOW); if (!n) return null;
    const s = Array.from(_perf.gaps.subarray(0, n)).sort((a, b) => a - b), at = p => s[Math.min(n - 1, Math.floor(p * n))];
    return { n, p50: at(0.5), p95: at(0.95), p99: at(0.99), max: s[n - 1] };
}
function perfDrawStart() { if (!_simGhost) _perf.tDraw = _perfNow(); }
// THE DRAW SPLIT (the owner, 2026-12-13, on a 2020 iPad Pro: "Measure first"): the frame's draw in its parts, smoothed as logic and draw are, so the readout can say where it goes.
//   v3      THE 3D VIEW's whole frame (js/view3d.js view3dDraw), and in it, from the view (view3d/gameview.js stats.t, view3d/core.js): prep (the bodies, the walls, the attacks' effects placed,
//           and the floor's marks drawn into their layer), shadow (the shadows' pass), scene (the picture's pass, less its shadows), ink (the room again in flat colours for the ink line),
//           comp (the one pass over the screen that lays the ink line and the floor's marks on the picture)
//   o2d     the game's own 2D canvas over the picture: the bars and plates over everyone, the effects, the floor's marks in 2D, the words (the world's drawing less v3 and edge)
//   edge    a card battle's edges blurred and darkened, and the battle view's (js/cardbattle.js cardBattlePost, js/battleview.js battleViewPost)
//   hud     the panels drawn on the canvas after the world: the dialogue box, the menus, the camera's buttons, the quest box, Settings
//   dom     the page's own controls brought up to date in the frame (the dock, the squad's bar, the battle screen and its card fan, the deck gauge): js/game.js render's first lines, js/cardbattle.js _cbDom
// Cheap: a few clock readings round big blocks a frame, a handful of numbers kept; shown only with the readout on.
const PERF_PARTS = ["v3", "v3prep", "v3shadow", "v3scene", "v3ink", "v3comp", "o2d", "edge", "hud", "dom"];
function perfPartAdd(k, ms) { if (_simGhost || !(ms >= 0)) return; const a = _perf.acc || (_perf.acc = {}); a[k] = (a[k] || 0) + ms; }
function perfWorldEnd() { if (!_simGhost) _perf.tWorld = _perfNow(); }
// the split, smoothed (ms a frame): { v3, v3prep, ..., dom }; every key there, 0 for a part this frame did not have
function perfParts() { const o = {}; for (const k of PERF_PARTS) o[k] = _perf.parts ? _perf.parts[k] || 0 : 0; return o; }
function perfFrameEnd() {
    if (_simGhost) return;
    const n = _perfNow();
    if (!_perf.tDraw) _perf.tDraw = n;
    const L = _perf.tDraw - _perf.t0, D = n - _perf.tDraw;
    _perf.logic += (L - _perf.logic) * 0.05; _perf.draw += (D - _perf.draw) * 0.05;
    { const a = _perf.acc || (_perf.acc = {}), P = _perf.parts || (_perf.parts = {}), tw = _perf.tWorld >= _perf.tDraw ? _perf.tWorld : n;
      a.o2d = Math.max(0, (tw - _perf.tDraw) - (a.v3 || 0) - (a.edge || 0)); a.hud = (a.hud || 0) + Math.max(0, n - tw);
      for (const k of PERF_PARTS) { P[k] = (P[k] || 0) + ((a[k] || 0) - (P[k] || 0)) * 0.05; a[k] = 0; }
      _perf.tWorld = 0; }
    _perf.worst = Math.max(_perf.worst, L + D);
    if (n - _perf.winAt > 1000) { _perf.shownWorst = _perf.worst; _perf.worst = 0; _perf.winAt = n; }
    if (perfReadout) drawPerfReadout();
}
// the readout's lines for the draw split (above): the draw's four parts, the 3D view's own, and the DOM work (which is in the logic or before the clock, not in the draw)
function perfSplitLines() {
    const P = perfParts(), f = v => v.toFixed(1);
    return [
        "draw: 3D " + f(P.v3) + " 2D " + f(P.o2d) + " edge " + f(P.edge) + " HUD " + f(P.hud),
        "  3D: prep " + f(P.v3prep) + " shad " + f(P.v3shadow) + " scene " + f(P.v3scene),
        "      ink " + f(P.v3ink) + " comp " + f(P.v3comp),
        "DOM " + f(P.dom) + " (not in draw)",
    ];
}
function drawPerfReadout() {
    // Where a frame goes: the game's logic and the drawing of the step that is shown, the steps with no picture a slow refresh owes, and the rest (the browser painting, the page's own controls, waiting for the screen).
    const gap = _perf.fps > 0 ? 1000 / _perf.fps : 0, other = Math.max(0, gap - _perf.logic - _perf.draw - _perf.ghost);
    const lines = [
        "FPS " + Math.round(_perf.fps) + "   GAME " + (_simStepsShown || "-") + "/s   GFX " + (gfxLow ? "LOW" : "HIGH"),
        "frame " + gap.toFixed(0) + " ms = logic " + _perf.logic.toFixed(1) + " + draw " + _perf.draw.toFixed(1),
        "      + catch-up " + _perf.ghost.toFixed(1) + " + browser " + other.toFixed(1),
        ...perfSplitLines(),
        "steps/frame " + (_simStepsShown && _perf.fps ? (_simStepsShown / _perf.fps).toFixed(1) : "-") + "   canvas " + canvas.width + "x" + canvas.height + "  (" + resizeCount + " sizings)",
        (typeof facilityBlackout === "function" && facilityBlackout() ? "DARK" : "LIT") + "   " + (typeof facilityZoneName === "function" ? facilityZoneName() : ""),
        "worst frame " + _perf.shownWorst.toFixed(0) + " ms",
        "units " + actors.length + "   tiles " + world.length,
    ];
    // the start (js/init.js startupLines: when the clock began, each stage's time, the sheets), and the spread of the last PERF_WINDOW gaps between pictures (worked out once a second)
    if (typeof startupLines === "function") for (const l of startupLines()) lines.push(l);
    const nowMs = _perfNow(); if (nowMs - _perf.pctAt > 1000) { _perf.pct = _perfPct(); _perf.pctAt = nowMs; }
    const pc = _perf.pct; lines.push(pc ? "GAPS p50 " + pc.p50.toFixed(0) + "  p95 " + pc.p95.toFixed(0) + "  p99 " + pc.p99.toFixed(0) + "  max " + pc.max.toFixed(0) + " ms (" + pc.n + ")" : "GAPS -");
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const x = 8, y = 96, w = 262, h = 12 * lines.length + 10;
    ctx.fillStyle = "rgba(0,0,0,0.78)"; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = _perf.fps >= 50 ? "#0f8" : _perf.fps >= 30 ? "#fd4" : "#f64"; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.font = "10px monospace"; ctx.textAlign = "left"; ctx.textBaseline = "top";
    lines.forEach((l, i) => { ctx.fillStyle = i === 0 ? ctx.strokeStyle : "#bfe"; ctx.fillText(l, x + 6, y + 5 + i * 12); });
    ctx.restore();
}
