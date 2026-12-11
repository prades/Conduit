// ─────────────────────────────────────────────────────────
//  THE TURRETS (docs/FACILITY.md "Raids and turrets")
// ─────────────────────────────────────────────────────────
// The two automatic sentries of the map (one in the Crystal Chamber by its door, one in the Main Hallway: js/facilitymap.js kind "sentry"): each with SENTRY.hp; worn down to 0 it is BROKEN: it stops,
// smokes, and a REPAIR station is on it (stand there SENTRY.repair frames, nothing paid: STATION_KINDS.sentry_repair, a build). The damage is saved (js/facilitysave.js).
// (Their file was js/antraids.js until 2026-12-11, when the ant raids that wore them down went with every creature: the owner, "Bugs and clones are gone in this new game. No predators".)
// SENTRY.hp is PROVISIONAL (the owner's "Sturdy").
const SENTRY = { hp: 500, repair: 600 };

function _snFrame() { return typeof frame !== "undefined" ? frame : 0; }
function _snSay(text, col) { if (typeof floatingTexts !== "undefined" && typeof canvas !== "undefined" && canvas) floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text, color: col || "#ff2200", life: 180, vy: -0.25, size: 16 }); }

// ── THE TURRETS ──
function sentryItems() { return (typeof _fp !== "undefined" && _fp && _fp.items || []).filter(i => i.fp === "prop" && i.kind === "sentry"); }
function sentryName(it) { const r = it && typeof FP_ROOM_TAG !== "undefined" ? FP_ROOM_TAG[it.room] : null; return ((r || "THE") + " TURRET").toUpperCase(); }
// a fresh facility: every turret whole (js/stations.js facilityRelaysStart)
function sentriesStart() { for (const it of sentryItems()) { it.sentry = true; it.maxHp = SENTRY.hp; it.hp = SENTRY.hp; it.broken = false; } if (typeof _fp !== "undefined" && _fp && _fp.stations) _fp.stations = _fp.stations.filter(s => s.kind !== "sentry_repair"); if (typeof _fp !== "undefined" && _fp && _fp.items) _fp.items = _fp.items.filter(i => !(i.fp === "station" && i.kind === "sentry_repair")); }
// does it fire? whole, and the Crystal has power for it (in the tutorial: always)
function sentryOn(it) { if (!it || it.broken) return false; return typeof crystalPowerOn === "function" && crystalPowerOn() ? crystalCanDraw() : true; }
// worn down (a hit): at 0 it breaks
function sentryDamage(it, n, by) {
    if (!it || it.broken || !(n > 0)) return false;
    if (!Number.isFinite(it.hp)) { it.maxHp = SENTRY.hp; it.hp = SENTRY.hp; }
    it.hp = Math.max(0, it.hp - n); it.hitAt = _snFrame();
    if (it.hp <= 0) sentryBreak(it);
    return true;
}
function _sentryStationId(it) { return "st_repair_" + it.id; }
function sentryBreak(it, quiet) {
    it.broken = true; it.hp = 0;
    if (typeof _fp === "undefined" || !_fp || !_fp.stations) return;
    const id = _sentryStationId(it); if (_fp.stations.some(s => s.id === id)) return;
    const bb = [it.x - 0.6, it.y - 0.6, it.x + 0.6, it.y + 0.6], st = { id, kind: "sentry_repair", room: it.room, prop: it.id, bb, x: it.x, y: it.y, sentry: it.id };
    _fp.stations.push(st);
    _fp.items.push({ type: "fp", fp: "station", id, kind: "sentry_repair", room: it.room, bb: bb.slice(), x: it.x, y: it.y, depth: bb[2] + bb[3] - 0.45, base: it.base || 0, seed: 1 });
    if (!quiet) { _snSay("◈ " + sentryName(it) + " IS WRECKED — STAND BY IT TO REPAIR IT", "#ffb347"); if (typeof elementEffects !== "undefined") elementEffects.push({ type: "impact", x: it.x, y: it.y, color: "#ffb347", radius: 1.6, life: 36 }); }
}
function sentryRepairCan(s) { const it = s && sentryItems().find(i => i.id === s.sentry); return it && it.broken ? { ok: true } : { ok: false, why: "THE TURRET IS WHOLE" }; }
// the repair's build done (js/stations.js buildComplete): whole again, the station gone
function sentryRepairDone(s) {
    const it = s && sentryItems().find(i => i.id === s.sentry); if (!it) return { ok: false, why: "NO TURRET HERE" };
    it.broken = false; it.hp = it.maxHp || SENTRY.hp; it.cd = 0;
    _fp.stations = _fp.stations.filter(q => q.id !== s.id); _fp.items = _fp.items.filter(i => !(i.fp === "station" && i.id === s.id));
    return { ok: true, msg: sentryName(it) + " IS REPAIRED" };
}
// the save: the damaged turrets' hp, by id (a whole one is not written)
function sentrySnapshot() { const o = {}; for (const it of sentryItems()) if (Number.isFinite(it.hp) && it.hp < (it.maxHp || SENTRY.hp)) o[it.id] = Math.max(0, Math.round(it.hp)); return o; }
function sentryApply(d) {
    sentriesStart(); if (!d || typeof d !== "object") return;
    for (const it of sentryItems()) if (Number.isFinite(d[it.id])) { it.hp = Math.max(0, Math.min(it.maxHp, d[it.id])); if (it.hp <= 0) sentryBreak(it, true); }
}

// ── THE DRAWING (js/propsprites.js and js/facilitystyleall.js call it after the sentry, at its head on screen): a bar over a hurt turret, smoke and sparks over a wrecked one ──
function drawSentryWear(it, hx, hy) {
    if (!it || typeof ctx === "undefined" || !Number.isFinite(it.hp)) return;
    const max = it.maxHp || SENTRY.hp, f = _snFrame();
    if (it.broken) {
        for (let i = 0; i < 3; i++) {   // smoke rising off the head
            const t = ((f * 0.6 + i * 37) % 90) / 90, x = hx + Math.sin((f + i * 50) * 0.03) * 5 + (i - 1) * 4, y = hy - 6 - t * 26;
            ctx.fillStyle = "rgba(40,40,46," + (0.42 * (1 - t)).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(x, y, 4 + t * 7, 0, 6.2832); ctx.fill();
        }
        if ((f + (it.x | 0) * 7) % 47 < 3) { ctx.fillStyle = "#ffd36b"; ctx.fillRect(hx - 1 + ((f * 13) % 9) - 4, hy - 2 - ((f * 7) % 6), 2, 2); }   // a spark
        return;
    }
    if (it.hp >= max) return;
    const w = 30, h = 4, k = Math.max(0, Math.min(1, it.hp / max)), x = hx - w / 2, y = hy - 20;
    ctx.fillStyle = "rgba(6,8,14,0.8)"; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = k > 0.5 ? "#5fe0c8" : k > 0.25 ? "#ffd34d" : "#ff6a4a"; ctx.fillRect(x, y, w * k, h);
}
