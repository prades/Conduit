// ─────────────────────────────────────────────────────────
//  DRAWING HELPERS
// ─────────────────────────────────────────────────────────
// `ally` switches the bar to a GREEN ramp instead of the green/yellow/red one.
//
// On the ordinary ramp the colour means HEALTH, which is the same information
// the length already carries — and it means a clone at half health is yellow,
// exactly like the enemy next to it. On the ally ramp the colour means WHOSE
// IT IS and the length still means health, so a clone reads as yours across
// the room at any health.
// THE STATUS BAR, in the game's layout style (docs/UI-STYLE.md): a slanted slab, dark, with a hi-vis outline and a segment of colour for the health. Whose it is reads from the
// outline: teal for yours (ally === true), red for an enemy's (false), steel for a structure's (no flag). An enemy's fill runs hot (orange, yellow, red); yours stays in teals; a structure's ramps teal, yellow, red.
// `lag` (0..1, optional): the upper edge of a pale segment showing the health just lost (js/combat.js unitLagPct), RuneScape's way of showing a hit's size.
function drawHealthBar(x, y, width, height, health, maxHealth, drawCtx=ctx, ally, lag) {
    if (typeof health!=="number"||typeof maxHealth!=="number"||maxHealth<=0) return;
    const pct=Math.max(0,Math.min(1,health/maxHealth)), sk=Math.max(2,Math.min(5,Math.round(height*0.8))), run=width-sk;
    const col = ally === false ? (pct>0.6?"#ff8a3c":pct>0.3?"#ffe733":"#ff3a2a")
              : ally === true  ? (pct>0.6?"#19e6c1":pct>0.3?"#13b89a":"#0e8a74")   // colour means WHOSE: yours stays teal at every health, length is the health
                               : (pct>0.6?"#19e6c1":pct>0.3?"#ffe733":"#ff4a1c");
    const edge = ally === true ? "#19e6c1" : ally === false ? "#ff4a1c" : "#8aa0c8";
    // (few canvas operations: the dark slab and its outline are one path; the fill is a second, left open for fill() to close)
    const slab = (f) => { drawCtx.beginPath(); drawCtx.moveTo(x+sk, y); drawCtx.lineTo(x+sk+run*f, y); drawCtx.lineTo(x+run*f, y+height); drawCtx.lineTo(x, y+height); };
    drawCtx.fillStyle="#05070f"; drawCtx.strokeStyle=edge; drawCtx.lineWidth=1.2; slab(1); drawCtx.closePath(); drawCtx.fill(); drawCtx.stroke();
    if (lag > pct) { drawCtx.fillStyle = "rgba(255,236,230,0.6)"; drawCtx.beginPath(); drawCtx.moveTo(x+sk+run*pct, y); drawCtx.lineTo(x+sk+run*lag, y); drawCtx.lineTo(x+run*lag, y+height); drawCtx.lineTo(x+run*pct, y+height); drawCtx.closePath(); drawCtx.fill(); }   // the health just lost, draining
    if (pct>0) { drawCtx.fillStyle=col; slab(pct); drawCtx.fill(); }
}

// A FOLLOWER'S XP, a thin slab under its health bar in the same slanted style (ASKED: "I need to see the progress. Add a progress experience bar"): how far through its level it is (js/levels.js xpProgress). It is XP_BAR_COL
// (the colour the INDEX gives LEVELS & XP); in the last level before it evolves it breathes lighter, so a follower about to evolve can be told across the room. A follower at the top level has a full bar.
const XP_BAR_COL = "#9ca8ff", XP_BAR_SOON = "#e4e8ff";
function drawXpBar(x, y, width, height, u, drawCtx=ctx) {
    const p = typeof xpProgress === "function" ? xpProgress(u) : null; if (!p) return;
    const sk = 2, run = width - sk, soon = !!(p.evo && p.evo.levels <= 1 && !p.max), slab = (f) => { drawCtx.beginPath(); drawCtx.moveTo(x+sk, y); drawCtx.lineTo(x+sk+run*f, y); drawCtx.lineTo(x+run*f, y+height); drawCtx.lineTo(x, y+height); };
    drawCtx.fillStyle = "#05070f"; slab(1); drawCtx.fill();
    if (p.frac > 0) { drawCtx.fillStyle = soon && (0.5 + 0.5 * Math.sin((typeof frame === "number" ? frame : 0) * 0.12) > 0.5) ? XP_BAR_SOON : XP_BAR_COL; slab(p.frac); drawCtx.fill(); }
}

// THE ORDER RING (the long press), in the game's layout style (docs/UI-STYLE.md): ASKED: "whenever I long hold press on something, it needs to be in that new style menu so that I can see it." The choices are big slanted
// slabs with big italic type, spread out round the press point; the logic is unchanged (RADIAL_RADIUS and the drag angle still decide the choice), only where and how the choices are drawn moved.
function _radialK() { return Math.max(0.62, Math.min(1, (typeof canvas !== "undefined" ? canvas.width : 900) / 900)); }
// How far the slabs reach from the press point, so the ring can be kept on screen (input.js handleLongHold).
function radialMargins() { const k = _radialK(); return { x: 118 * k + 100 * k, top: 78 * k + 36 * k, bottom: 78 * k + 80 * k }; }
function _radialColour(label) {
    if (/^(INFO)/.test(label)) return "#8fe3ff";
    if (/^(ATTACK|STOW)/.test(label)) return "#ff4a1c";
    if (/^(RE-ROLL)/.test(label)) return "#a64dff";
    // (SALVAGE DNA's and PRESERVE's colours went with the clones and the Specimens, 2026-12-11)
    return "#19e6c1";
}
function drawRadialButton(x, y, label, active) {
    if (typeof uiButton === "function" && typeof uiFont === "function") {
        const k = _radialK(), R = typeof RADIAL_RADIUS === "number" ? RADIAL_RADIUS : 60;
        const cx = commandX + (x - commandX) / R * 118 * k, cy = commandY + (y - commandY) / R * 78 * k;
        const size = Math.round(22 * k), h = 52 * k; ctx.save(); ctx.font = uiFont(size); const w = Math.max(132 * k, Math.min(canvas.width * 0.46, ctx.measureText(label).width + 44 * k)); ctx.restore();
        uiButton({ x: cx - w / 2, y: cy - h / 2, w, h }, label, _radialColour(label), !!active, size);
        return;
    }
    ctx.fillStyle=active?"#0f8":"#055";
    ctx.beginPath(); ctx.arc(x,y,10,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=active?"#fff":"#0f8";
    ctx.font="12px monospace"; ctx.textAlign="center"; ctx.textBaseline="alphabetic";
    ctx.shadowColor="#000"; ctx.shadowBlur=0;
    ctx.fillText(label,x,y-14);
    ctx.shadowBlur=0;
}

// A caption under the ring (what it is for), in the layout style's caption type.
function _radialCaption(text, col) { const k = _radialK(), y = commandY + 78 * k + 58 * k; if (typeof uiCaptionFit === "function") uiCaptionFit(text, commandX, y, col, "center", Math.round(16 * k), canvas.width * 0.8); else { ctx.fillStyle = col; ctx.font = "10px monospace"; ctx.textAlign = "center"; ctx.fillText(text, commandX, commandY + RADIAL_RADIUS + 18); } }
// WHAT THE RING OFFERS, one list for the drawing and for a tap (js/input.js): { opts: [{ at: "up" | "right" | "down" | "left", act, label }], cap, col } (cap: the caption under it).
//   A CREATURE of a robot's   ATTACK / STOW with a weapon in hand, INFO
//   RUBBLE                    what a fire technician can do to it
//   YOUR FOLLOWER             INFO, ROSTER CARD, RE-ROLL, and CALL BACK while it holds a place (the owner, 2026-12-27: "whenever a follower is positioned, you can call them back")
//   THE FLOOR                 POSITION, INFO, and CALL BACK (all of them) while any of your squad holds a place
//   IN A CARD BATTLE          INFO on a creature, yours or the robot's, and nothing on the floor (the owner, the same day: "I shouldn't be able to position my creatures inside of a creature battle")
function ringOptions() {
    const out = { opts: [], cap: "", col: "#7dffb5" }, add = (at, act, label) => out.opts.push({ at, act, label });
    const foe = commandEnemyTarget && !commandEnemyTarget.dead ? commandEnemyTarget : null, f = commandFollowerTarget && !commandFollowerTarget.dead ? commandFollowerTarget : null;
    if (typeof cardBattleActive === "function" && cardBattleActive()) { if (foe || f) add(commandX > canvas.width * 0.6 ? "left" : "right", "info", "INFO"); return out; }   // (on the left where the battle's buttons are on the right)
    if (foe) {   // (ATTACK is the only way to arm the weapon, so an ordinary tap never fires; the rounds under the ring)
        if (typeof weaponInHand !== "function" || weaponInHand()) add("up", playerAttackMode ? "stow_weapon" : "attack_mode", playerAttackMode ? "STOW" : "ATTACK");
        add("right", "info", "INFO"); const h = typeof weaponHud === "function" ? weaponHud() : null; if (h) { out.cap = h.short; out.col = h.dry ? "#ff7766" : "#ffb070"; } return out; }
    // (A FALLEN FOLLOWER'S BODY's ring, the Ice Mage's PRESERVE, went with the Specimens on 2026-12-11: the owner, "Remove all of these")
    if (commandTechTarget && typeof techRingFor === "function") { const r = techRingFor(commandTechTarget); if (r && r.up) add("up", r.up.act + "_tech", r.up.label); out.cap = r ? r.caption : ""; out.col = "#ffb070"; return out; }   // (js/techabilities.js)
    if (f) {
        add("right", "info", "INFO"); add("up", "roster_card", "ROSTER CARD");
        if (typeof canRerollFollower === "function" && canRerollFollower(f)) add("left", "reroll_follower", "RE-ROLL");
        if (typeof followerPlaced === "function" && followerPlaced(f)) add("down", "call_back", "CALL BACK");
        out.cap = (typeof elementWord === "function" ? elementWord(f.element) : String(f.element || "").toUpperCase()) || "NO ELEMENT"; return out; }
    add("down", "position", "POSITION"); add("right", "info", "INFO");
    if (typeof followersPlaced === "function" && followersPlaced().length) add("up", "call_back", "CALL BACK");
    return out;
}
const RING_AT = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
function ringSide(dx, dy) { return Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? "right" : "left") : dy > 0 ? "down" : "up"; }   // (which side of the press point a drag or a tap is on)
function ringPick(dx, dy) { const s = ringSide(dx, dy), o = ringOptions().opts.find(q => q.at === s); return o ? o.act : null; }
function ringOver(x, y, pad) { const k = _radialK(); return ringOptions().opts.some(o => Math.abs(x - (commandX + RING_AT[o.at][0] * 118 * k)) <= 66 * k + (pad || 0) && Math.abs(y - (commandY + RING_AT[o.at][1] * 78 * k)) <= 26 * k + (pad || 0)); }   // (is a point on one of its slabs?)
function ringClose() { commandMode = false; commandPendingTap = false; commandTarget = null; selectedRadialAction = null; commandEnemyTarget = null; commandFollowerTarget = null; commandTechTarget = null; }
function drawRadialMenu() {
    if (!commandMode) return;
    selectedRadialAction=null;
    const R = ringOptions(); if (!R.opts.length && !R.cap) { ringClose(); return; }   // (nothing to offer: a ring still open as a battle begins)
    const dist=Math.hypot(dragDX,dragDY), side = dist > RADIAL_RADIUS*0.25 ? ringSide(dragDX, dragDY) : "";
    ctx.save(); ctx.setTransform(1,0,0,1,0,0);
    if (typeof uiFont === "function") {
        // the press point: a soft teal ring and a dot, where the finger is; the choices are the slabs round it
        ctx.strokeStyle = "rgba(25,230,193,.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(commandX, commandY, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(25,230,193,.18)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(commandX, commandY, RADIAL_RADIUS * 0.9, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#19e6c1"; ctx.beginPath(); ctx.arc(commandX, commandY, 4, 0, Math.PI * 2); ctx.fill();
    } else {
    ctx.strokeStyle="#0f8"; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(commandX,commandY,RADIAL_RADIUS,0,Math.PI*2); ctx.stroke();
    }

    for (const o of R.opts) { const on = o.at === side, d = RING_AT[o.at]; drawRadialButton(commandX + d[0] * RADIAL_RADIUS, commandY + d[1] * RADIAL_RADIUS, o.label, on); if (on) selectedRadialAction = o.act; }
    if (R.cap) _radialCaption(R.cap, R.col);
    ctx.restore();
}


// ─────────────────────────────────────────────────────────
//  DRAW NPC  (FIX: one drawLeg per scope, no duplicate)
// ─────────────────────────────────────────────────────────
function drawNPC(actor, px, py, drawCtx=ctx) {
    if (actor.isFollower && actor._altWind > 0 && actor._altWindMax > 0 && (actor.role === "sniper" || actor.role === "brawler" || actor.role === "camper")) {
        // WINDING UP ITS CHOSEN ALTERNATE (js/evolution.js altTick). The owner, 2026-11-07: "It's an aura for a mage and a rumble for a brawler and something else for
        // a technician", then "Circuit sparks works": a MAGE has a faint glow of its element on the floor round it; a BRAWLER's body rumbles where it stands; a
        // TECHNICIAN has circuit sparks flickering over its body; each grows as the wind-up runs. Made from the frame alone (no random), like the glitch above.
        const k = Math.max(0, Math.min(1, 1 - actor._altWind / actor._altWindMax));
        if (actor.role === "camper") {
            _drawVirus(actor, px, py, drawCtx);
            const el = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === actor.element) : null, col = el ? el.color : "#8fe3ff", gf = frame || 0;
            const n = 2 + Math.round(3 * k), cx = px, cy = py - 28, step = Math.floor(gf / 4);   // (the bolts jump to new places every 4 frames: the flicker)
            drawCtx.save(); drawCtx.lineCap = "round"; drawCtx.lineJoin = "round";
            for (let i = 0; i < n; i++) {
                if ((gf + i) % 3 === 0) continue;   // (one frame in three a bolt is out: it flickers)
                const a = ((i * 2.399 + step * 1.7) % (Math.PI * 2)), r0 = 8 + 4 * k, r1 = 16 + 10 * k, ca = Math.cos(a), sa = Math.sin(a) * 0.8, nx = -sa, ny = ca, w = 3 + 2 * k;
                drawCtx.globalAlpha = 0.55 + 0.4 * k; drawCtx.strokeStyle = col; drawCtx.lineWidth = 1.6;
                drawCtx.beginPath(); drawCtx.moveTo(cx + ca * r0, cy + sa * r0);
                for (let j = 1; j <= 3; j++) { const t = r0 + (r1 - r0) * j / 3, z = (j % 2 ? w : -w) * (j < 3 ? 1 : 0); drawCtx.lineTo(cx + ca * t + nx * z, cy + sa * t + ny * z); }
                drawCtx.stroke();
                drawCtx.globalAlpha = 0.9; drawCtx.fillStyle = "#ffffff"; drawCtx.fillRect(cx + ca * r1 - 1, cy + sa * r1 - 1, 2, 2);   // (the spark at its tip)
            }
            drawCtx.restore();
        } else if (actor.role === "sniper") {
            const el = typeof ELEMENTS !== "undefined" ? ELEMENTS.find(e => e.id === actor.element) : null, rx = 32 + 14 * k;   // (wider than an evolved body's base, so the glow shows round it)
            drawCtx.save(); drawCtx.fillStyle = el ? el.color : "#19e6c1";
            drawCtx.globalAlpha *= 0.10 + 0.16 * k; drawCtx.beginPath(); drawCtx.ellipse(px, py - 4, rx, rx * 0.5, 0, 0, Math.PI * 2); drawCtx.fill();
            drawCtx.globalAlpha *= 1.6; drawCtx.beginPath(); drawCtx.ellipse(px, py - 4, rx * 0.7, rx * 0.35, 0, 0, Math.PI * 2); drawCtx.fill();
            drawCtx.restore();
            _drawVirus(actor, px, py, drawCtx);
        } else {
            const gf = frame || 0, amp = 0.5 + 1.5 * k;
            drawCtx.save(); drawCtx.translate(Math.sin(gf * 1.9) * amp, Math.cos(gf * 2.7) * amp * 0.5);
            try { _drawVirus(actor, px, py, drawCtx); } finally { drawCtx.restore(); }
        }
    } else if (actor.isFollower && actor.alt === "capacitor_discharge" && (actor._cap > 0 || (typeof capacitorRooted === "function" && capacitorRooted(actor)))) {
        // CAPACITOR DISCHARGE (js/evolution.js, build 2026-11-07ss): its electrical aura, brighter with every charge it stores (the design notes: "A visible electrical aura intensifies as charge builds");
        // full, it flickers white. Made from the frame alone, as the wind-ups above.
        const n = Math.max(0, Math.min(CAP_MAX, actor._cap || 0)), gf = frame || 0, full = n >= CAP_MAX, cy = py - 26, r = 16 + 3 * n, step = Math.floor(gf / 4);
        drawCtx.save(); drawCtx.lineCap = "round";
        drawCtx.globalAlpha = 0.18 + 0.14 * n; drawCtx.strokeStyle = full && gf % 8 < 4 ? "#ffffff" : "#ffee33"; drawCtx.lineWidth = 1 + 0.6 * n;
        drawCtx.beginPath(); drawCtx.ellipse(px, cy, r, r * 0.62, 0, 0, Math.PI * 2); drawCtx.stroke();
        for (let i = 0; i < n + 1; i++) {   // (one bolt more for each charge, jumping every 4 frames)
            if ((gf + i) % 3 === 0) continue;
            const a = (i * 2.399 + step * 1.7) % (Math.PI * 2), ca = Math.cos(a), sa = Math.sin(a) * 0.62;
            drawCtx.globalAlpha = 0.5 + 0.12 * n; drawCtx.strokeStyle = "#fff27a"; drawCtx.lineWidth = 1.4;
            drawCtx.beginPath(); drawCtx.moveTo(px + ca * (r - 7), cy + sa * (r - 7)); drawCtx.lineTo(px + ca * (r - 2) - sa * 3, cy + sa * (r - 2) + ca * 3); drawCtx.lineTo(px + ca * (r + 4), cy + sa * (r + 4)); drawCtx.stroke();
        }
        drawCtx.restore();
        _drawVirus(actor, px, py, drawCtx);
    } else {
        _drawVirus(actor, px, py, drawCtx);
    }
}

// (THE CREATURES' BODIES, their bars and their legs (_drawPredator, _drawPredatorBody, _drawPredatorBars, _drawInsectLeg) stood here till 2026-12-11: gone with the creatures, the owner:
//  "Bugs and clones are gone in this new game. No predators".)

// ── THE FOLLOWER FIGURE ──────────────────────────────────
// Legs and glass body, drawn at (px, py). Lifted out of _drawVirus so the same
// code can draw straight to the screen or once into a sprite (_virusSprite).
// REPORTED: "we need a major optimization update for when there are a lot of
// followers" — each one was ~60 canvas paths a frame, redrawn from scratch.
function _drawVirusFigure(drawCtx, px, py, actor, flash, er, eg, eb, wc, opts) {
    // ── Layout constants ──────────────────────────────────────────────────────
    // (all y values relative to py = isometric ground point)
    const BASE_Y    = py - 28;   // base plate centre
    const TORSO_BOT = BASE_Y - 2;
    const TORSO_TOP = TORSO_BOT - 17;
    const COLLAR_Y  = TORSO_TOP;
    const DOME_CY   = COLLAR_Y;        // half-capsule base (flat bottom at collar)
    const DOME_R    = 10;

    // ── 3 SOLID BLACK LEGS — drawn first (behind body) ──────────────────────
    const legDefs = [
        { hOX:-7, hOY:1, femA: Math.PI*0.80, tibA: Math.PI*0.62, ph: 0            },
        { hOX: 7, hOY:1, femA: Math.PI*0.20, tibA: Math.PI*0.38, ph: Math.PI*2/3  },
        { hOX: 0, hOY:-1, femA: Math.PI*0.50, tibA: Math.PI*0.55, ph: Math.PI*4/3 },
    ];
    const FEM_LEN = 15, TIB_LEN = 13;

    // Pre-compute saw size and claw size so leg loop can use them
    const _sawSt    = (actor.isFollower && !actor.ghostphageLife) ? (actor.base || actor.stats || {}) : null;
    const _sawSize  = _sawSt ? Math.max(0, ((_sawSt.attack || 10) - 10) * 0.35) : 0;
    const _clawSt   = _sawSt;
    const _clawSize = _clawSt ? Math.max(0, (Math.max(_clawSt.specialAttack || 0, _clawSt.accuracy || 0) - 10) * 0.45) : 0;
    const _elDef2   = _clawSt ? ELEMENTS.find(e => e.id === actor.element) : null;
    const _elCol2   = _elDef2 ? _elDef2.color : "#aaa";

    drawCtx.save();
    drawCtx.lineCap = "round";
    legDefs.forEach(({ hOX, hOY, femA, tibA, ph }) => {
        const gait  = Math.sin(wc + ph);
        const lift  = gait > 0 ? gait * 5 : 0;
        const swing = gait * 0.12;
        const hx = px + hOX, hy = BASE_Y + hOY;

        const kx = hx + Math.cos(femA + swing) * FEM_LEN;
        const ky = hy + Math.sin(femA + swing) * FEM_LEN - lift;
        const fx = kx + Math.cos(tibA + swing * 0.5) * TIB_LEN;
        const fy = ky + Math.sin(tibA + swing * 0.5) * TIB_LEN - lift * 0.25;

        // Upper leg — solid black body + white gloss
        drawCtx.strokeStyle = flash ? "#dde" : "#080808"; drawCtx.lineWidth = 4;
        drawCtx.beginPath(); drawCtx.moveTo(hx, hy); drawCtx.lineTo(kx, ky); drawCtx.stroke();
        drawCtx.strokeStyle = flash ? "#fff" : "rgba(255,255,255,0.55)"; drawCtx.lineWidth = 1;
        drawCtx.beginPath(); drawCtx.moveTo(hx, hy); drawCtx.lineTo(kx, ky); drawCtx.stroke();
        // Lower leg — solid black body + white gloss
        drawCtx.strokeStyle = flash ? "#ccd" : "#080808"; drawCtx.lineWidth = 3;
        drawCtx.beginPath(); drawCtx.moveTo(kx, ky); drawCtx.lineTo(fx, fy); drawCtx.stroke();
        drawCtx.strokeStyle = flash ? "#fff" : "rgba(255,255,255,0.45)"; drawCtx.lineWidth = 0.8;
        drawCtx.beginPath(); drawCtx.moveTo(kx, ky); drawCtx.lineTo(fx, fy); drawCtx.stroke();
        // Foot tip — just a sharp point, no round pad

        // ── SAW TEETH on lower leg (brawler) ──
        if (_sawSize > 0.3) {
            const tibDX = fx - kx, tibDY = fy - ky;
            const tibLen = Math.sqrt(tibDX * tibDX + tibDY * tibDY);
            const tux = tibDX / tibLen, tuy = tibDY / tibLen; // unit along tibia
            // Two candidate perpendiculars — pick the one pointing away from body centre
            const midX = (kx + fx) * 0.5, midY = (ky + fy) * 0.5;
            const dot = (midX - px) * (-tuy) + (midY - BASE_Y) * tux;
            const perpX = dot >= 0 ? -tuy :  tuy;
            const perpY = dot >= 0 ?  tux : -tux;

            const TEETH  = Math.round(3 + _sawSize * 1.1);
            const toothH = 1.8 + _sawSize * 0.55;

            drawCtx.fillStyle = flash ? "#dde" : "#080808";
            drawCtx.beginPath();
            for (let t = 0; t < TEETH; t++) {
                const t0 = t / TEETH, t1 = (t + 1) / TEETH, tm = (t0 + t1) * 0.5;
                const b0x = kx + tux * tibLen * t0, b0y = ky + tuy * tibLen * t0;
                const b1x = kx + tux * tibLen * t1, b1y = ky + tuy * tibLen * t1;
                const tipX = kx + tux * tibLen * tm + perpX * toothH;
                const tipY = ky + tuy * tibLen * tm + perpY * toothH;
                drawCtx.moveTo(b0x, b0y);
                drawCtx.lineTo(tipX, tipY);
                drawCtx.lineTo(b1x, b1y);
            }
            drawCtx.closePath();
            drawCtx.fill();
        }

        // ── KNEE CLAW (sniper) — 'c'-shaped talon at each knee joint ──
        if (_clawSize > 0.3) {
            const isMiddle = (hOX === 0);
            const clawLen  = 3 + _clawSize * 0.9;
            const snapOut  = actor.state === "attack" ? Math.sin(actor.attackAnim || 0) * 4 : 0;

            // "out" = perpendicular to femur, pointing away from body centre
            const femDX = kx - hx, femDY = ky - hy;
            const femMag = Math.sqrt(femDX * femDX + femDY * femDY);
            const fux = femDX / femMag, fuy = femDY / femMag;
            const kDot = (kx - px) * (-fuy) + (ky - BASE_Y) * fux;
            const outX = kDot >= 0 ? -fuy :  fuy;
            const outY = kDot >= 0 ?  fux : -fux;

            // "up" = along femur back toward hip (the 'c' tip points this way)
            const upX = -fux, upY = -fuy;

            const cH  = clawLen * 1.5;
            // Middle leg is foreshortened — compress the width so it reads as the same shape seen straight-on
            const cBW = (clawLen * 0.8 + snapOut * 0.25) * (isMiddle ? 0.55 : 1.0);

            const botOuterX = kx + outX * cBW;
            const botOuterY = ky + outY * cBW;

            const tipX = kx + outX * cBW * 0.08 + upX * cH;
            const tipY = ky + outY * cBW * 0.08 + upY * cH;

            const ctrlOutX = kx + outX * cBW * 1.18 + upX * cH * 0.40;
            const ctrlOutY = ky + outY * cBW * 1.18 + upY * cH * 0.40;

            const ctrlInX = kx + outX * cBW * 0.16 + upX * cH * 0.64;
            const ctrlInY = ky + outY * cBW * 0.16 + upY * cH * 0.64;

            drawCtx.save();
            drawCtx.fillStyle = flash ? "#fff" : _elCol2;
            drawCtx.beginPath();
            drawCtx.moveTo(botOuterX, botOuterY);
            drawCtx.quadraticCurveTo(ctrlOutX, ctrlOutY, tipX, tipY);
            drawCtx.quadraticCurveTo(ctrlInX, ctrlInY, kx, ky);
            drawCtx.closePath();
            drawCtx.fill();

            // Knee joint dot
            drawCtx.fillStyle = flash ? "#fff" : "#333";
            drawCtx.beginPath(); drawCtx.arc(kx, ky, 1.8, 0, Math.PI * 2); drawCtx.fill();
            drawCtx.restore();
        }
    });
    drawCtx.restore();

    // ── CLEAR GLASS — element color visible inside, transparent walls ─────────
    drawCtx.save();

    const glassTop = DOME_CY;
    const glassBot = BASE_Y;
    const glassH   = glassBot - glassTop;

    // Element fill — rectangular body interior
    drawCtx.fillStyle = `rgba(${er},${eg},${eb},0.18)`;
    drawCtx.fillRect(px - DOME_R + 1.5, glassTop, (DOME_R - 1.5) * 2, glassH);

    // Element fill — dome interior radial gradient
    const liqGrad = drawCtx.createRadialGradient(px - 2, DOME_CY - DOME_R*0.3, 1, px, DOME_CY, DOME_R - 1);
    liqGrad.addColorStop(0, `rgba(${Math.min(255,er+80)},${Math.min(255,eg+80)},${Math.min(255,eb+80)},0.55)`);
    liqGrad.addColorStop(1, `rgba(${er},${eg},${eb},0.2)`);
    drawCtx.fillStyle = liqGrad;
    drawCtx.beginPath(); drawCtx.arc(px, DOME_CY, DOME_R - 1, Math.PI, 0, false);
    drawCtx.closePath(); drawCtx.fill();

    // Crystal — centred in the full glass, element-colored diamond
    const cCY  = (DOME_CY - DOME_R + glassBot) * 0.5; // vertical mid of entire glass
    const cR   = 7.5;
    const cBright = `rgb(${Math.min(255,er+100)},${Math.min(255,eg+100)},${Math.min(255,eb+100)})`;
    const cMid    = `rgb(${Math.min(255,er+40)},${Math.min(255,eg+40)},${Math.min(255,eb+40)})`;
    const crystalPulse = opts.crystalAlpha !== undefined ? opts.crystalAlpha : 0.85 + 0.15 * Math.sin((frame||0) * 0.12 + (actor.x||0));
    drawCtx.save();
    drawCtx.globalAlpha = flash ? 1 : crystalPulse;
    drawCtx.fillStyle = cMid;
    drawCtx.beginPath();
    drawCtx.moveTo(px,           cCY - cR);
    drawCtx.lineTo(px + cR*0.7,  cCY);
    drawCtx.lineTo(px,           cCY + cR*0.65);
    drawCtx.lineTo(px - cR*0.7,  cCY);
    drawCtx.closePath(); drawCtx.fill();
    drawCtx.fillStyle = cBright;
    drawCtx.beginPath();
    drawCtx.moveTo(px,           cCY - cR);
    drawCtx.lineTo(px + cR*0.7,  cCY);
    drawCtx.lineTo(px,           cCY - cR*0.15);
    drawCtx.closePath(); drawCtx.fill();
    drawCtx.fillStyle = flash ? "#fff" : "rgba(255,255,255,0.8)";
    drawCtx.beginPath();
    drawCtx.moveTo(px,           cCY - cR);
    drawCtx.lineTo(px + cR*0.3,  cCY - cR*0.5);
    drawCtx.lineTo(px,           cCY - cR*0.65);
    drawCtx.closePath(); drawCtx.fill();
    drawCtx.restore();

    if (opts.bubbles) _drawVirusBubbles(drawCtx, px, actor, er, eg, eb, flash, DOME_CY, DOME_R, glassBot, glassH);

    // Glass walls — barely-there tint so glass reads as solid
    drawCtx.fillStyle = "rgba(220,240,255,0.04)";
    drawCtx.beginPath();
    drawCtx.arc(px, DOME_CY, DOME_R, Math.PI, 0, false);
    drawCtx.lineTo(px + DOME_R, glassBot);
    drawCtx.lineTo(px - DOME_R, glassBot);
    drawCtx.closePath(); drawCtx.fill();

    // Glass outline — crisp white edge
    drawCtx.strokeStyle = flash ? "rgba(255,255,255,0.95)" : "rgba(210,235,255,0.75)";
    drawCtx.lineWidth = 1.5;
    drawCtx.beginPath();
    drawCtx.arc(px, DOME_CY, DOME_R, Math.PI, 0, false);
    drawCtx.lineTo(px + DOME_R, glassBot);
    drawCtx.lineTo(px - DOME_R, glassBot);
    drawCtx.closePath(); drawCtx.stroke();

    // ── BLACK BASE — flat platform at the bottom of the glass ──
    const baseH = 4;
    drawCtx.fillStyle = "#000";
    drawCtx.fillRect(px - DOME_R, glassBot, DOME_R * 2, baseH);

    // ── HALF-RADIAL ACCENT — flipped black button on the base ──
    const accentCY = glassBot + baseH * 0.5;
    const accentR  = 4;
    drawCtx.save();
    drawCtx.globalAlpha = flash ? 1 : 0.85;
    // Filled half-circle (top half, dome-up — flipped from original)
    drawCtx.fillStyle = "#111";
    drawCtx.beginPath();
    drawCtx.arc(px, accentCY, accentR, Math.PI, 0, false); // top half arc (flipped)
    drawCtx.closePath();
    drawCtx.fill();
    // Crisp edge
    drawCtx.strokeStyle = flash ? "#fff" : "rgba(80,80,80,0.9)";
    drawCtx.lineWidth = 0.8;
    drawCtx.stroke();
    // Small specular dot
    drawCtx.fillStyle = "rgba(255,255,255,0.6)";
    drawCtx.beginPath();
    drawCtx.arc(px - 1, accentCY - 1.5, 1, 0, Math.PI * 2);
    drawCtx.fill();
    drawCtx.restore();

    // Dome specular arc (top-left shine)
    drawCtx.strokeStyle = flash ? "rgba(255,255,255,0.8)" : "rgba(230,245,255,0.65)";
    drawCtx.lineWidth = 2.5;
    drawCtx.lineCap = "round";
    drawCtx.beginPath();
    drawCtx.arc(px - DOME_R*0.28, DOME_CY - DOME_R*0.28, DOME_R*0.45, Math.PI*1.05, Math.PI*1.7);
    drawCtx.stroke();
    // Left-edge body reflection
    drawCtx.strokeStyle = "rgba(220,240,255,0.3)";
    drawCtx.lineWidth = 1;
    drawCtx.beginPath();
    drawCtx.moveTo(px - DOME_R + 2, glassTop + 2);
    drawCtx.lineTo(px - DOME_R + 2, glassBot - 3);
    drawCtx.stroke();

    drawCtx.restore(); // end glass body save
}

function _drawVirusBubbles(drawCtx, px, actor, er, eg, eb, flash, DOME_CY, DOME_R, glassBot, glassH) {
    // ── AERATION BUBBLES — each has unique speed, size and phase ──
    const bSeed = ((actor.x||0) * 7 + (actor.y||0) * 13) | 0;
    const bubbleDefs = [
        { xOff: -3, period: 55, phase: (bSeed * 3)        % 55, r: 1.2 },
        { xOff:  4, period: 38, phase: (bSeed * 7  + 15)  % 38, r: 0.9 },
        { xOff: -1, period: 70, phase: (bSeed * 5  + 30)  % 70, r: 1.5 },
        { xOff:  2, period: 47, phase: (bSeed * 11 +  8)  % 47, r: 0.7 },
        { xOff: -5, period: 62, phase: (bSeed * 2  + 22)  % 62, r: 1.0 },
    ];
    drawCtx.save();
    // No clip: the bubbles sway 1.5px and sit 3px inside the walls, and a
    // clip per follower per frame was the most expensive call in the figure.
    const riseRange = glassH + DOME_R - 4;
    for (const b of bubbleDefs) {
        const t   = ((frame + b.phase) % b.period) / b.period; // 0..1 progress bottom→top
        const bY  = glassBot - 2 - t * riseRange;
        const bX  = px + b.xOff + Math.sin(t * Math.PI * 3 + b.phase) * 1.5;
        const alpha = t < 0.1 ? t * 10 : (t > 0.85 ? (1 - t) / 0.15 : 1);
        drawCtx.globalAlpha = (flash ? 0.9 : 0.5) * alpha;
        drawCtx.strokeStyle = `rgba(${Math.min(255,er+80)},${Math.min(255,eg+80)},${Math.min(255,eb+80)},1)`;
        drawCtx.lineWidth = 0.7;
        drawCtx.beginPath();
        drawCtx.arc(bX, bY, b.r, 0, Math.PI * 2);
        drawCtx.stroke();
    }
    drawCtx.restore();
}

// The sprite. Sized to hold the legs at full stride and the dome; anchored so
// (VSPR_OX, VSPR_OY) is the ground point.
//
// Drawn at 1x. It was 2x "for crisp edges", but the game canvas is one pixel
// per CSS pixel, so the extra detail was thrown away when stamped — and each
// sprite cost 113 KB. In a big fight the attack lunge and stat shapes made
// enough different looks that the cache sat at its cap (~97 MB) and built
// about one new canvas EVERY frame: on an iPad, a texture upload per frame
// and a lot of memory, whatever the GRAPHICS setting.
const VSPR_W = 84, VSPR_H = 84, VSPR_OX = 42, VSPR_OY = 66, VSPR_SCALE = 1;
const VIRUS_POSES = 12;            // walk-cycle steps cached per look
const VIRUS_SPRITE_CAP = 1200;     // sprites kept before the least recently used are dropped
const VIRUS_BUBBLE_CROWD = 24;     // more followers on screen than this: no bubbles
let _virusSprites = new Map(), _virusesOnScreen = 0, _virusesCounting = 0, _virusCountFrame = -1;
// Only the ordinary look is cached; anything unusual is drawn live.
function _virusSpriteOk(actor) {
    return !actor.ghostphageLife && !(actor.smokeForm > 0);
}
function _virusSprite(actor, flash, er, eg, eb, wc) {
    const st = actor.isFollower ? (actor.base || actor.stats || {}) : null;
    // Shape buckets: the saw teeth and knee claws grow with stats in steps
    // too small to see, so they are rounded to a visible step.
    // Whole steps (they were half steps: twice the looks for no visible change).
    const saw  = st ? Math.round(Math.max(0, ((st.attack || 10) - 10) * 0.35)) : 0;
    const claw = st ? Math.round(Math.max(0, (Math.max(st.specialAttack || 0, st.accuracy || 0) - 10) * 0.45)) : 0;
    const TAU = Math.PI * 2;
    let pose = Math.floor((((wc % TAU) + TAU) % TAU) / TAU * VIRUS_POSES) % VIRUS_POSES;
    // The attack lunge in five steps (-4, -2, 0, 2, 4), not nine.
    const snap = actor.state === "attack" ? Math.round(Math.sin(actor.attackAnim || 0) * 2) * 2 : 0;
    // A hit flash or a lunge lasts a few frames: four walk poses are plenty for
    // them, which keeps a fight's looks inside the cache.
    if (flash || snap) pose -= pose % 3;
    const key = er + "," + eg + "," + eb + "|" + (flash ? 1 : 0) + "|" + saw + "|" + claw + "|" + pose + "|" + snap + "|" + (actor.isFollower ? 1 : 0) + "|" + (actor.element || "");
    let cv = _virusSprites.get(key);
    if (cv !== undefined) {
        // Least recently used goes first: a hit moves to the back of the line.
        _virusSprites.delete(key); _virusSprites.set(key, cv);
        return cv;
    }
    cv = null;
    const c = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null;
    const g = c && c.getContext ? c.getContext("2d") : null;
    if (g && typeof g.drawImage === "function" && typeof g.scale === "function") {
        c.width = VSPR_W * VSPR_SCALE; c.height = VSPR_H * VSPR_SCALE; if (VSPR_SCALE !== 1) g.scale(VSPR_SCALE, VSPR_SCALE);
        // A stand-in carrying exactly what the figure reads, at the bucketed values.
        const k = 1 / 0.35, kc = 1 / 0.45;
        const proxy = { isFollower: actor.isFollower, element: actor.element, x: 0, y: 0,
                        state: snap ? "attack" : "idle", attackAnim: snap ? Math.asin(Math.max(-1, Math.min(1, snap / 4))) : 0,
                        stats: st ? { attack: 10 + saw * k, specialAttack: 10 + claw * kc, accuracy: 0 } : undefined };
        _drawVirusFigure(g, VSPR_OX, VSPR_OY, proxy, flash, er, eg, eb, (pose + 0.5) / VIRUS_POSES * TAU, { bubbles: false, crystalAlpha: 0.93 });
        cv = c;
    }
    if (_virusSprites.size >= VIRUS_SPRITE_CAP) _virusSprites.delete(_virusSprites.keys().next().value);
    _virusSprites.set(key, cv);
    return cv;
}

// Is this one of your followers out of a card battle, which shows its name and no bar (the owner, 2026-12-21)? Not a robot's form (team red), not on the website's background (it shows nothing).
function followerShowsNameOnly(a) {
    return !!a && !!a.isFollower && a.team === "green" && !a.isRival && !(typeof cardBattleActive === "function" && cardBattleActive());
}
function _drawVirus(actor, px, py, drawCtx) {
    // How many were drawn last frame — the crowd test for the bubbles.
    if (_virusCountFrame !== frame) { _virusesOnScreen = _virusesCounting; _virusesCounting = 0; _virusCountFrame = frame; }
    _virusesCounting++;
    const _bare = typeof attractOn === "function" && attractOn();   // (the website's background: a searcher wears no bar and no name, js/attract.js)
    const _bvHud = typeof battleHidesUnitHud === "function" && battleHidesUnitHud(actor);   // the battle view: its health on the roster, no name over it (js/battleview.js)
    // YOUR FOLLOWER ON THE MAP (the owner, 2026-12-21: "The followers should not have ultimate bars that charge up on the world map [...] They don't really need any sort of bar, maybe just something
    // that says their name"): out of a card battle, no health, XP or Ultimate bar over it, only its name plate (js/levels.js drawUnitTag: its name, else its form's, else its class). Enemies and the robots' forms as ever.
    const _mapName = followerShowsNameOnly(actor);
    if (!_bare && !_bvHud && !_mapName) drawHealthBar(px-14, py-76, 28, 6, actor.health, actor.maxHealth, drawCtx, actor.team === "green", typeof unitLagPct === "function" ? unitLagPct(actor) : 0);
    if (!_bare && !_mapName && actor.isFollower && actor.team === "green") drawXpBar(px-14, py-69, 28, 3, actor, drawCtx);   // its XP, thin, under the health bar (js/levels.js xpProgress)
    // Its level, kind and what it is doing, over the bar and the ultimate bar (js/levels.js).
    if (!_bare && !_bvHud && typeof drawUnitTag === "function") drawUnitTag(actor, px, py - 87, drawCtx);

    // ── ULTIMATE CHARGE BAR ─────────────────────────────── (in a card battle only since 2026-12-21: on the map a follower shows its name alone)
    if (!_mapName && actor.isFollower && typeof actor.ultimateCharge === "number" && typeof followerUltimate === "function" && followerUltimate(actor)) {   // (none without an Ultimate: an unevolved follower, a flagged form; build 2026-11-09b)
        const _uc = Math.max(0, Math.min(100, actor.ultimateCharge));
        const _ucFull = _uc >= 100;
        const _elDef = ELEMENTS.find(e => e.id === actor.element);
        const _elCol = _elDef ? _elDef.color : "#aaa";
        // A slanted slab, gold when it is full (the same style as the health bar under it). Bigger since build 2026-11-07ss (the owner: "more visible ultimate bar on followers"): 40 × 5 with a light
        // edge, and full it glows, pulsing, with a ▲ beside it: it can be fired (its squad card's ULTIMATE, js/party.js, or a double-tap on it)
        const _ux = px - 20, _uy = py - 84, _uw = 40, _uh = 5, _us = 3, _slab = f => { drawCtx.beginPath(); drawCtx.moveTo(_ux + _us, _uy); drawCtx.lineTo(_ux + _us + (_uw - _us) * f, _uy); drawCtx.lineTo(_ux + (_uw - _us) * f, _uy + _uh); drawCtx.lineTo(_ux, _uy + _uh); };
        const _pulse = 0.5 + 0.5 * Math.sin((frame || 0) * 0.15);
        if (_ucFull) { const a0 = drawCtx.globalAlpha; drawCtx.globalAlpha = a0 * (0.25 + 0.35 * _pulse); drawCtx.fillStyle = "#ffe733"; drawCtx.fillRect(_ux - 3, _uy - 3, _uw + 6, _uh + 6); drawCtx.globalAlpha = a0; }
        drawCtx.fillStyle = _ucFull ? "#4a3f00" : "#05070f"; _slab(1); drawCtx.fill();
        if (_uc > 0) { drawCtx.fillStyle = _ucFull ? (_pulse > 0.5 ? "#ffffff" : "#ffe733") : _elCol; _slab(_uc / 100); drawCtx.fill(); }
        drawCtx.strokeStyle = "rgba(255,255,255,0.28)"; drawCtx.lineWidth = 1; _slab(1); drawCtx.stroke();
        // "▲" ready indicator
        if (_ucFull) {
            drawCtx.save();
            drawCtx.setTransform(1, 0, 0, 1, 0, 0);
            drawCtx.font = "bold 11px monospace";
            drawCtx.textAlign = "center";
            drawCtx.fillStyle = "#ffe733";
            drawCtx.fillText("▲", px + 27, py - 78);
            drawCtx.restore();
        }
    }

    const elementDef   = ELEMENTS.find(e => e.id === actor.element);
    const elementColor = actor.isNeutralRecruit ? "#aaaaaa" : (elementDef ? elementDef.color : "#777");
    const hr = actor.maxHealth > 0 ? actor.health / actor.maxHealth : 0;
    const er = parseInt(elementColor.substring(1,3),16);
    const eg = parseInt(elementColor.substring(3,5),16);
    const eb = parseInt(elementColor.substring(5,7),16);
    const flash = actor.hitFlash > 0;

    // ── GHOSTPHAGE GHOST — translucent white wraith, no element color ──
    if (actor.ghostphageLife) {
        const bodyY2 = py - 40;
        const pulse = 0.38 + 0.14 * Math.sin((frame||0) * 0.1);
        drawCtx.save();
        drawCtx.globalAlpha = pulse;
        // Wispy legs
        drawCtx.strokeStyle = "#aacccc"; drawCtx.lineWidth = 1.2; drawCtx.lineCap = "round";
        [[px-6,bodyY2+22,Math.PI*0.83,Math.PI*0.56],[px+6,bodyY2+22,Math.PI*0.17,Math.PI*0.44],[px,bodyY2+20,Math.PI*0.55,Math.PI*0.38]].forEach(([hx,hy,a1,a2])=>{
            const kx=hx+Math.cos(a1)*13, ky=hy+Math.sin(a1)*13;
            const fx=kx+Math.cos(a2)*11, fy=ky+Math.sin(a2)*11;
            drawCtx.beginPath(); drawCtx.moveTo(hx,hy); drawCtx.lineTo(kx,ky); drawCtx.lineTo(fx,fy); drawCtx.stroke();
        });
        // Ghost body — hollow white column with glow
        drawCtx.shadowColor = "#aaffff"; drawCtx.shadowBlur = 0;
        drawCtx.strokeStyle = "#ddeeff"; drawCtx.lineWidth = 1.2;
        drawCtx.strokeRect(px-5, bodyY2+5, 10, 18);
        // Head diamond — white outline
        drawCtx.beginPath();
        drawCtx.moveTo(px, bodyY2-8); drawCtx.lineTo(px+10, bodyY2+2);
        drawCtx.lineTo(px, bodyY2+12); drawCtx.lineTo(px-10, bodyY2+2); drawCtx.closePath();
        drawCtx.strokeStyle = "#ffffff"; drawCtx.lineWidth = 1.5;
        drawCtx.stroke();
        drawCtx.shadowBlur =0;
        drawCtx.restore();
        if (!_mapName) drawHealthBar(px-14, py-75, 28, 4, actor.health, actor.maxHealth, drawCtx);
        return;
    }

    const wc = actor.walkCycle || 0;

    // ── TOXIC SMOKE FORM — make follower body transparent ────────────────────
    const _hasSmokeForm = actor.smokeForm > 0;
    if (_hasSmokeForm) {
        drawCtx.save();
        drawCtx.globalAlpha = 0.14 + 0.07 * Math.sin((frame||0) * 0.38);
    }

    const _figOpts = _virusSpriteOk(actor) ? null : { bubbles: true };
    // EVOLVED (js/evolution.js): the machine it molted into, not the egg.
    if (typeof view3dBody === "function" && view3dBody(actor)) {}   // THE 3D VIEW draws it (js/view3d.js): an egg or an evolved form it has the model of
    else if (typeof drawEvolvedFollower === "function" && drawEvolvedFollower(actor, px, py, drawCtx)) {}
    else if (_figOpts === null && typeof drawHdEgg === "function" && drawHdEgg(actor, px, py, drawCtx, flash)) {}   // the 3D egg (js/hdsprites.js)
    else if (_figOpts) _drawVirusFigure(drawCtx, px, py, actor, flash, er, eg, eb, wc, _figOpts);
    else {
        // THE CACHED FIGURE. Legs and glass body come off a sprite keyed by
        // element, stat-driven shape and a 12-step walk pose; only the
        // bubbles are drawn live, and not at all in a crowd.
        const spr = _virusSprite(actor, flash, er, eg, eb, wc);
        if (spr) {
            drawCtx.drawImage(spr, px - VSPR_OX, py - VSPR_OY, VSPR_W, VSPR_H);
            if (_virusesOnScreen <= VIRUS_BUBBLE_CROWD)
                _drawVirusBubbles(drawCtx, px, actor, er, eg, eb, flash, py - 28 - 2 - 17, 10, py - 28, (py - 28) - (py - 28 - 2 - 17));
        } else _drawVirusFigure(drawCtx, px, py, actor, flash, er, eg, eb, wc, { bubbles: true });
    }
    // Outside the figure: the attack effects below are placed on its body.
    const DOME_R = 10, BASE_Y = py - 28, DOME_CY = BASE_Y - 2 - 17, glassBot = BASE_Y;

    // ── TOXIC TRANSPARENCY WRAPPER — end ─────────────────────────────────────
    if (_hasSmokeForm) drawCtx.restore();
    if (actor.evolved && typeof drawEvolvedOverlay === "function") drawEvolvedOverlay(actor, px, py, drawCtx);

    // ─────────────────────────────────────────────────────────────────────────
    //  PHYSICAL ATTACK VISUAL EFFECTS  (drawn at full alpha, on top of body)
    // ─────────────────────────────────────────────────────────────────────────
    // No shadowBlur in these: a gaussian blur per attacking follower per
    // frame was the cost that grew with the size of the squad. Their gradients
    // and strokes carry the glow on their own.
    const _attBodyY = (DOME_CY + glassBot) * 0.5; // vertical centre of entire glass body

    // ── FLUX — OPAQUE ELEMENT-COLOR AURA ────────────────────────────────────
    if (actor.fluxAura > 0 && !(typeof view3dOwnsFx === "function" && view3dOwnsFx(actor, "fluxAura"))) {   // (the 3D view's own, view3d/attacks_flux.js: the Goo Proxy's and the Rift Mimic's)
        const _fa  = Math.min(1, actor.fluxAura / 10) * 0.88;
        const _aR  = DOME_R * 2.6;
        drawCtx.save();
        drawCtx.globalAlpha = _fa;
        const _fxGrad = drawCtx.createRadialGradient(px, _attBodyY, 2, px, _attBodyY, _aR);
        _fxGrad.addColorStop(0,    `rgba(${er},${eg},${eb},0.95)`);
        _fxGrad.addColorStop(0.40, `rgba(${er},${eg},${eb},0.65)`);
        _fxGrad.addColorStop(1,    `rgba(${er},${eg},${eb},0)`);
        drawCtx.fillStyle  = _fxGrad;
        drawCtx.beginPath();
        drawCtx.ellipse(px, _attBodyY, _aR, _aR * 1.3, 0, 0, Math.PI * 2);
        drawCtx.fill();
        drawCtx.restore();
    }

    // ── FIRE — 3 ORBITING FIREBALLS ─────────────────────────────────────────
    if (actor.fireOrbitTimer > 0 && !(typeof view3dOwnsFx === "function" && view3dOwnsFx(actor, "fireOrbit"))) {   // (the 3D view's own, view3d/attacks_fire.js: the Quillstone's)
        const _foAlpha = Math.min(1, actor.fireOrbitTimer / 8);
        const _orbitR  = 22;
        const _oAngle  = (frame||0) * 0.09;
        drawCtx.save();
        for (let _i = 0; _i < 3; _i++) {
            const _a  = _oAngle + _i * (Math.PI * 2 / 3);
            const _fx = px          + Math.cos(_a)        * _orbitR;
            const _fy = _attBodyY   + Math.sin(_a)        * _orbitR * 0.5;
            const _fr = 4.5 + Math.sin((frame||0) * 0.22 + _i * 2.1) * 1.2;
            drawCtx.globalAlpha = _foAlpha;
            const _fbG = drawCtx.createRadialGradient(_fx, _fy, 0, _fx, _fy, _fr);
            _fbG.addColorStop(0,   "#ffffff");
            _fbG.addColorStop(0.3, "#ffdd00");
            _fbG.addColorStop(1,   "#ff2200");
            drawCtx.fillStyle = _fbG;
            drawCtx.beginPath(); drawCtx.arc(_fx, _fy, _fr, 0, Math.PI * 2); drawCtx.fill();
        }
        drawCtx.restore();
    }

    // ── ELECTRIC — SPARK RING + CHAIN ARC LIGHTNING ─────────────────────────
    if (actor.sparkSurround > 0 && !(typeof view3dOwnsFx === "function" && view3dOwnsFx(actor, "spark"))) {   // (the 3D view's own, view3d/attacks_electric.js: the Static Orb's and the Hover Shell's)
        const _sAlpha = Math.min(1, actor.sparkSurround / 5);
        drawCtx.save();
        // Radial zigzag sparks
        const _NS = 10;
        drawCtx.lineWidth = 1.5;
        for (let _si = 0; _si < _NS; _si++) {
            const _baseA = (_si / _NS) * Math.PI * 2 + (frame||0) * 0.08;
            const _jig   = Math.sin((frame||0) * 0.25 + _si * 1.3) * 0.35;
            const _r0 = 13;
            const _r1 = 20 + Math.abs(Math.sin((frame||0) * 0.18 + _si)) * 6;
            const _midA  = _baseA + _jig;
            const _sx0   = px          + Math.cos(_baseA) * _r0;
            const _sy0   = _attBodyY   + Math.sin(_baseA) * _r0 * 0.56;
            const _smx   = px          + Math.cos(_midA)  * (_r0 + _r1) * 0.5;
            const _smy   = _attBodyY   + Math.sin(_midA)  * (_r0 + _r1) * 0.5 * 0.56;
            const _sx1   = px          + Math.cos(_baseA) * _r1;
            const _sy1   = _attBodyY   + Math.sin(_baseA) * _r1 * 0.56;
            drawCtx.globalAlpha  = _sAlpha;
            drawCtx.strokeStyle  = _si % 2 === 0 ? "#ffee33" : "#ffffff";
            drawCtx.beginPath(); drawCtx.moveTo(_sx0,_sy0); drawCtx.lineTo(_smx,_smy); drawCtx.lineTo(_sx1,_sy1); drawCtx.stroke();
        }
        // Arc lightning beams to each chain target
        if (actor._electricChainTargets) {
            drawCtx.strokeStyle = "#aaffff"; drawCtx.lineWidth = 1.2;
            actor._electricChainTargets.forEach(t => {
                if (!t || t.dead) return;
                const _tx = isoSX(t.x, t.y) + canvas.width  / 2;
                const _ty = isoSY(t.x, t.y) + canvas.height / 2 - 30;
                drawCtx.globalAlpha = _sAlpha * 0.85;
                drawCtx.beginPath(); drawCtx.moveTo(px, _attBodyY);
                const _arcSegs = 5;
                for (let _s = 1; _s < _arcSegs; _s++) {
                    const _t2 = _s / _arcSegs;
                    const _jx = (Math.random() - 0.5) * 14;
                    const _jy = (Math.random() - 0.5) * 14;
                    drawCtx.lineTo(px + (_tx - px) * _t2 + _jx, _attBodyY + (_ty - _attBodyY) * _t2 + _jy);
                }
                drawCtx.lineTo(_tx, _ty); drawCtx.stroke();
            });
        }
        drawCtx.restore();
    }

    // ── ICE — GIANT ICICLES PROJECTING TOWARD TARGET ────────────────────────
    if (actor.icicleAttack && actor.icicleAttack.timer > 0 && !(typeof view3dOwnsFx === "function" && view3dOwnsFx(actor.icicleAttack))) {   // (the 3D view's own bite, view3d/attacks.js: the Frost Maw's)
        const _it       = actor.icicleAttack;
        const _tpx      = isoSX(_it.tx, _it.ty) + canvas.width  / 2;
        const _tpy      = isoSY(_it.tx, _it.ty) + canvas.height / 2 - 30;
        const _ddx      = _tpx - px, _ddy = _tpy - _attBodyY;
        const _dMag     = Math.hypot(_ddx, _ddy) || 1;
        const _ux       = _ddx / _dMag, _uy = _ddy / _dMag;
        const _iProg    = 1 - _it.timer / 28;
        const _iAlpha   = Math.min(1, _it.timer / 6);
        drawCtx.save();
        drawCtx.globalAlpha = _iAlpha;
        for (let _ii = 0; _ii < 3; _ii++) {
            const _sp = (_ii - 1) * 0.28;
            const _ca = Math.cos(_sp), _sa = Math.sin(_sp);
            const _dxS = _ux * _ca - _uy * _sa;
            const _dyS = _ux * _sa + _uy * _ca;
            const _ilen  = 24 + _ii * 4 + _iProg * 14;
            const _iBase = 12 + _iProg * 16;
            const _ix0   = px          + _dxS * _iBase;
            const _iy0   = _attBodyY   + _dyS * _iBase;
            const _ix1   = px          + _dxS * (_iBase + _ilen);
            const _iy1   = _attBodyY   + _dyS * (_iBase + _ilen);
            const _pw    = 4.5 - _ii * 0.5;
            const _pxV   = -_dyS * _pw, _pyV = _dxS * _pw;
            // Icicle body
            drawCtx.beginPath();
            drawCtx.moveTo(_ix1, _iy1);
            drawCtx.lineTo(_ix0 + _pxV, _iy0 + _pyV);
            drawCtx.lineTo(_ix0 - _pxV, _iy0 - _pyV);
            drawCtx.closePath();
            drawCtx.fillStyle   = "#d6f0ff";
            drawCtx.fill();
            drawCtx.strokeStyle = "#99ddff"; drawCtx.lineWidth = 1;
            drawCtx.stroke();
            // Specular highlight along icicle
            drawCtx.strokeStyle = "rgba(255,255,255,0.6)"; drawCtx.lineWidth = 0.8;
            drawCtx.beginPath();
            drawCtx.moveTo(_ix0 + _pxV * 0.35, _iy0 + _pyV * 0.35);
            drawCtx.lineTo(_ix1 - _dxS * 3,    _iy1 - _dyS * 3);
            drawCtx.stroke();
        }
        drawCtx.restore();
    }

    // ── CORE — PULSATING RINGS EMANATING FROM THE CRYSTAL ───────────────────
    if (actor.corePulse > 0 && !(typeof view3dOwnsFx === "function" && view3dOwnsFx(actor, "corePulse"))) {   // (the 3D view's own, view3d/attacks_core.js: the Hammer Slug's and the Jelly Ram's)
        const _cpAlpha = Math.min(1, actor.corePulse / 10) * 0.75;
        drawCtx.save();
        drawCtx.strokeStyle = "#00ccaa";
        for (let _ri = 0; _ri < 3; _ri++) {
            const _phase = ((frame||0) * 0.16 + _ri * (Math.PI * 0.67)) % (Math.PI * 2);
            const _prog  = _phase / (Math.PI * 2);
            const _rR    = DOME_R * (0.65 + _prog * 2.2);
            drawCtx.lineWidth   = 2.5 - _prog * 1.8;
            drawCtx.globalAlpha = _cpAlpha * (1 - _prog) * 0.95;
            drawCtx.beginPath();
            drawCtx.arc(px, _attBodyY, _rR, 0, Math.PI * 2);
            drawCtx.stroke();
        }
        drawCtx.restore();
    }
}

// ─────────────────────────────────────────────────────────
//  PLAYER DRAW
// ─────────────────────────────────────────────────────────
function drawPlayer(p) {
    if (player.angryTimer>0) player.angryTimer--;
    if (typeof view3dBody === "function" && view3dBody(player)) return;   // THE 3D VIEW draws the cube (js/view3d.js)
    if (typeof drawHdPlayer === "function" && drawHdPlayer(p)) return;   // the 3D cube (js/hdsprites.js), once its sheet has arrived
    const bob=Math.sin(frame*cfg.bobSpeed)*cfg.bobAmount;
    let targetTilt=player.targetX>player.x?cfg.tiltIntensity:(player.targetX<player.x?-cfg.tiltIntensity:0);
    player.rotY+=((player.baseRot+targetTilt)-player.rotY)*cfg.rotationSmoothing;
    const w=26,h=22,d=36,c=Math.cos(player.rotY),s=Math.sin(player.rotY);
    ctx.save(); ctx.translate(p.x, p.y+bob-45);
    const proj=(x,y,z)=>{ let rZ=x*s+z*c; return {x:x*c-z*s, y:y+rZ*0.35}; };
    const v=[proj(-w,-h,-7),proj(w,-h,-7),proj(w,h,0),proj(-w,h,0),
             proj(-w,-h,d), proj(w,-h,d), proj(w,h,d), proj(-w,h,d)];
    let ventPos=proj(w,-2,d/2);
    if (frame%cfg.exhaustFrequency===0) {
        smoke.push({x:p.x+ventPos.x,y:p.y+bob-45+ventPos.y,vx:0.2+Math.random()*0.4,vy:-0.15-Math.random()*0.2,life:1,size:4+Math.random()*6});
    }
    ctx.lineWidth=5; ctx.strokeStyle="#050505";
    for (let t=0;t<4;t++) {
        let sock=proj(t%2===0?-11:11,t<2?-7:7,d);
        ctx.beginPath(); ctx.moveTo(sock.x,sock.y);
            for (let i=0;i<50;i+=10) ctx.lineTo(sock.x+Math.sin(frame*0.06+t)*5, sock.y+i);
            ctx.stroke();
    }
    const drawF=(pts,col)=>{ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y); pts.forEach(pt=>ctx.lineTo(pt.x,pt.y)); ctx.fill(); };
    drawF([v[4],v[5],v[6],v[7]],"#020202"); drawF([v[0],v[3],v[7],v[4]],"#0a0a0a");
    drawF([v[1],v[2],v[6],v[5]],"#111111"); drawF([v[0],v[1],v[5],v[4]],"#222222");
    drawF([v[0],v[1],v[2],v[3]],"#333333");
    const sw=w*0.82,sh=h*0.78,sz=-7.2;
    const sPts=[proj(-sw,-sh,sz),proj(sw,-sh,sz),proj(sw,sh,sz+0.5),proj(-sw,sh,sz+0.5)];
    ctx.fillStyle="#010801"; ctx.beginPath(); ctx.moveTo(sPts[0].x,sPts[0].y); sPts.forEach(pt=>ctx.lineTo(pt.x,pt.y)); ctx.fill();
    const isAngry=player.angryTimer>0;
    ctx.strokeStyle=isAngry?"#f22":"#0f8"; ctx.lineWidth=3; ctx.lineCap="round";
    [-1,1].forEach(sd=>{
        ctx.beginPath();
        let xOff=sd===-1?-11:4;
        let e1=proj(xOff,-1+(isAngry&&sd===-1?-2:0),sz-0.1);
        let e2=proj(xOff+7,-1+(isAngry&&sd===1?-2:0),sz-0.1);
        ctx.moveTo(e1.x,e1.y); ctx.lineTo(e2.x,e2.y); ctx.stroke();
    });
    ctx.restore();
}

// ── CACHED LABELS ────────────────────────────────────────
// Text is one of the slowest things a canvas draws, and a label written every
// frame pays for a font switch every frame. The words almost never change, so
// each (text, font, colour) is rendered once to a small offscreen canvas and
// stamped with drawImage after that.
const _labelCache = new Map();
// The game's slab style for a name plate: a dark slanted slab with a colour bar at its left, the text in `color`. (js/levels.js drawUnitTag)
const UNIT_FONT = 'italic 900 9px "DejaVu Sans","Segoe UI",system-ui,sans-serif';
let _plateCache = new Map();
// The role emblems on a follower's plate (drawn in a 10x10 box at the origin): BRAWLER crossed blades, MAGE a spark, TECHNICIAN a gear.
function _drawRoleEmblem(g, role, color) {
    g.save(); g.fillStyle = color; g.strokeStyle = color; g.lineCap = "round";
    if (role === "sniper") {   // MAGE: a four-point spark with a bright core
        g.beginPath(); g.moveTo(5, 0); g.quadraticCurveTo(5.6, 4.4, 10, 5); g.quadraticCurveTo(5.6, 5.6, 5, 10); g.quadraticCurveTo(4.4, 5.6, 0, 5); g.quadraticCurveTo(4.4, 4.4, 5, 0); g.closePath(); g.fill();
    } else if (role === "camper") {   // TECHNICIAN: a gear
        g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(5 + Math.cos(a) * 2.6, 5 + Math.sin(a) * 2.6); g.lineTo(5 + Math.cos(a) * 4.8, 5 + Math.sin(a) * 4.8); g.stroke(); }
        g.beginPath(); g.arc(5, 5, 3.3, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(5, 5, 1.4, 0, Math.PI * 2); g.fill();
    } else {   // BRAWLER: crossed blades
        g.lineWidth = 1.8; g.beginPath(); g.moveTo(1, 1); g.lineTo(9, 9); g.moveTo(9, 1); g.lineTo(1, 9); g.stroke();
        g.lineWidth = 1.4; g.beginPath(); g.moveTo(1, 4); g.lineTo(4, 1); g.moveTo(9, 4); g.lineTo(6, 1); g.stroke();
    }
    g.restore();
}
function cachedPlate(text, color, chip, role) {
    if (chip) role = null;
    const key = (chip ? "c|" : "p|") + color + "|" + (role || "") + "|" + text;
    let e = _plateCache.get(key);
    if (!e) {
        const cv = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null, g = cv && cv.getContext ? cv.getContext("2d") : null;
        if (!g || typeof g.measureText !== "function") return null;
        g.font = UNIT_FONT; const tw = Math.ceil((g.measureText(text) || { width: text.length * 5.4 }).width), h = chip ? 12 : 13, w = tw + (chip ? 12 : 14) + (role ? 12 : 0), sk = 3;
        cv.width = (w + 2) * 2; cv.height = (h + 2) * 2; g.scale(2, 2); g.translate(1, 1);
        g.beginPath(); g.moveTo(sk, 0); g.lineTo(w, 0); g.lineTo(w - sk, h); g.lineTo(0, h); g.closePath();
        // QUIET: a dark slab with a hairline edge and a thin colour bar; the chip is the same dark slab with its colour on the edge and in the text
        g.fillStyle = chip ? "rgba(5,7,15,0.78)" : "rgba(5,7,15,0.82)"; g.fill(); g.lineWidth = 1; g.strokeStyle = color; g.globalAlpha = chip ? 0.7 : 0.28; g.stroke(); g.globalAlpha = 1;
        if (!chip) { g.fillStyle = color; g.fillRect(sk + 0.5, 1, 1.5, h - 2); }
        g.font = UNIT_FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = chip ? color : "#cfdde0"; g.fillText(text, w / 2 + (chip ? 0 : 1.5) + (role ? 6 : 0), h / 2 + 0.5);
        if (role) { g.save(); g.translate(sk + 5, (h - 10) / 2); _drawRoleEmblem(g, role, color); g.restore(); }
        e = { cv, w: w + 2, h: h + 2 };
        if (_plateCache.size > 400) _plateCache.clear();
        _plateCache.set(key, e);
    }
    return e;
}
// Draw a plate (or chip) centred at x with its BOTTOM edge at y.
function drawPlate(text, color, x, y, chip, role) {
    const e = cachedPlate(text, color, chip, role); if (!e) return false;
    ctx.drawImage(e.cv, x - e.w / 2, y - e.h, e.w, e.h); return true;
}
function cachedText(text, font, color, x, y) {
    if (!text) return;
    const key = font + "|" + color + "|" + text;
    let e = _labelCache.get(key);
    if (!e) {
        const cv = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null;
        const g = cv && cv.getContext ? cv.getContext("2d") : null;
        if (!g || typeof g.measureText !== "function") {          // no offscreen canvas: draw it directly
            ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(text, x, y); return;
        }
        g.font = font;
        const m = g.measureText(text), px = parseInt((font.match(/(\d+)px/) || [0, 10])[1], 10);
        const w = Math.ceil((m && m.width) || text.length * px * 0.6) + 4, h = px + 6;
        cv.width = w * 2; cv.height = h * 2;
        g.scale(2, 2); g.font = font; g.fillStyle = color; g.textAlign = "left"; g.textBaseline = "alphabetic";
        g.fillText(text, 2, h - 4);
        e = { cv, w, h };
        if (_labelCache.size > 400) _labelCache.clear();
        _labelCache.set(key, e);
    }
    ctx.drawImage(e.cv, x - e.w / 2, y - (e.h - 4), e.w, e.h);
}
// THE WAY A PICTURE OF EIGHT FACINGS FACES (the owner, 2026-11-14: "its movement and the movement of the followers looks glitched when they flip back and forth with their direction"): the eighth
// nearest the unit's heading, kept until the heading is FACE_HOLD past the line between two eighths. A heading that wavers across that line (VOLTWYRM turning between two attackers 30 degrees
// apart, 16 to 32 degrees across the line at 22.5, in the diagnostics) flipped the whole picture 45 degrees back and forth every few frames. Kept by the drawing, by the unit (a WeakMap: nothing
// written on the unit, so a step with no picture leaves the game as a drawn one does). The first picture of a unit is its nearest eighth, as before.
const FACE_HOLD = 0.21;   // radians past the line (about 12 degrees; the agent's, provisional)
const _faceEighths = new WeakMap();
function faceEighth(u, ang) {
    const near = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    if (!u || typeof u !== "object") return near;
    const was = _faceEighths.get(u);
    if (was === undefined || was === near) { _faceEighths.set(u, near); return near; }
    let off = ang - was * (Math.PI / 4); off = Math.atan2(Math.sin(off), Math.cos(off));   // how far the heading is from the eighth it shows
    if (Math.abs(off) <= Math.PI / 8 + FACE_HOLD) return was;
    _faceEighths.set(u, near); return near;
}
// A SPRITE CELL, cut once out of its big sheet and kept (the optimization check, build 2026-11-09d). In the browser's frame a cell drawn straight out of a sheet thousands of pixels across (the evolved
// forms' sheets are 2304 x 1152 to 4608 x 1536) cost a few ms a draw, the same cell drawn from a small canvas of its own a few hundredths: the picture is the same. Bounded: past SPRITE_CELL_BUDGET pixels
// the cells drawn least recently are let go (cut again when next needed). Returns null when no canvas can be made, or the cell is not whole pixels (the caller then draws from the sheet, as before).
const SPRITE_CELL_BUDGET = 12e6;   // pixels (about 48 MB): a squad's cells in use are a small part of it
const _spriteCells = new Map();    // sheet → Map(sx * 65536 + sy → { cv, w, h, u })
let _spriteCellPx = 0, _spriteCellUse = 0;
function spriteCell(img, sx, sy, sw, sh) {
    if (!img || !(sw > 0) || !(sh > 0) || sw !== (sw | 0) || sh !== (sh | 0) || sx !== (sx | 0) || sy !== (sy | 0)) return null;
    let m = _spriteCells.get(img); if (!m) { m = new Map(); _spriteCells.set(img, m); }
    const k = sx * 65536 + sy; let e = m.get(k);
    if (e && e.w === sw && e.h === sh) { e.u = ++_spriteCellUse; return e.cv; }
    if (_spriteCellPx + sw * sh > SPRITE_CELL_BUDGET) _spriteCellTrim();
    const cv = typeof document !== "undefined" && document.createElement ? document.createElement("canvas") : null;
    const g = cv && cv.getContext ? cv.getContext("2d") : null;
    if (!g || typeof g.drawImage !== "function") return null;
    cv.width = sw; cv.height = sh;
    try { g.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); } catch (err) { return null; }
    if (e) _spriteCellPx -= e.w * e.h;
    m.set(k, e = { cv, w: sw, h: sh, u: ++_spriteCellUse }); _spriteCellPx += sw * sh;
    return cv;
}
// let go of the cells drawn least recently, down to three quarters of the budget (rare: a sort of the cells kept)
function _spriteCellTrim() {
    const all = []; for (const [img, m] of _spriteCells) for (const [k, e] of m) all.push([e.u, img, k, e.w * e.h]);
    all.sort((a, b) => a[0] - b[0]);
    for (const [, img, k, px] of all) { if (_spriteCellPx <= SPRITE_CELL_BUDGET * 0.75) break; const m = _spriteCells.get(img); m.delete(k); _spriteCellPx -= px; if (!m.size) _spriteCells.delete(img); }
}

