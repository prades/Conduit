// ─────────────────────────────────────────────────────────
//  THE FLOATING TEXTS
// ─────────────────────────────────────────────────────────
// (WHAT A KILL LEFT, onPredatorDeath: a creature you killed paid its worth in crystals on the spot, its DNA splices for the Clone Bay, a case of scrap in the arena, sometimes a repair kit, and in the old
//  Sewers an ant sample. It went with the creatures and the clones on 2026-12-11: the owner, "Bugs and clones are gone in this new game. No predators".)

// ─────────────────────────────────────────────────────────
//  FLOATING TEXT SYSTEM (floatingTexts is declared in js/config.js)
// ─────────────────────────────────────────────────────────
// Two kinds: a SCREEN text ({ x, y } in pixels: the banners at the centre, the HUD's words) and a WORLD text ({ world: true, x, y } in tiles: a hit's number, a move's name, LEVEL, DEFEATED), which is
// drawn over the unit it was pushed on and rises from there (vy in tiles a frame; its rise is kept in dy) wherever the camera goes. The world texts used to be pushed in tiles and drawn as pixels, which
// put every one of them in the top-left corner.
function floatingTextScreen(t) {
    if (!t.world) return [t.x, t.y];
    if (typeof view3dLow === "function" && view3dLow()) { const h = (typeof facilityLiftPx === "function" ? facilityLiftPx(t.x, t.y) : 0), k = view3dScaleAt(t.x, t.y, h), p = view3dToScreen(t.x, t.y, h + 60); return [p[0] + (t.dx || 0) * k, p[1] + (t.dy || 0) * k]; }   // (THE LOW CAMERA: through its projection, js/view3d.js)
    const W = canvas.width / 2, H = canvas.height / 2, lift = typeof facilityLiftRel === "function" ? facilityLiftRel(t.x, t.y) : 0;
    const p = [isoSX(t.x, t.y) + W + (t.dx || 0), isoSY(t.x, t.y) + H + TILE_H - 60 - lift + (t.dy || 0)];   // (dx, dy: pixels off the unit, e.g. a hit's words beside it, js/damage.js)
    return typeof bvZoomPt === "function" ? bvZoomPt(p[0], p[1]) : p;   // (drawn after the battle view's copy: where the copy puts the unit: js/battleview.js)
}
// ONE VOICE. A banner is a text pushed at the centre of the screen. Only the oldest batch shows and counts down — texts pushed on the same frame are one batch, so a title and its line stay together — and the
// rest wait their turn. While others wait, a batch gets at most BANNER_QUEUED_LIFE frames. A banner already waiting with the same text is not queued twice.
const BANNER_QUEUED_LIFE = 90;
function isBanner(t) { return !t.world && typeof canvas !== "undefined" && Math.abs(t.x - canvas.width / 2) < 1 && t.y < canvas.height * 0.75; }
function updateFloatingTexts() {
    let head = null;
    const seen = new Set();
    floatingTexts = floatingTexts.filter(t => {
        if (isBanner(t)) {
            if (t._bq === undefined) {
                if (seen.has(t.text)) return false;   // the same banner is already queued
                t._bq = typeof frame !== "undefined" ? frame : 0;
            }
            seen.add(t.text);
            if (head === null) head = t._bq;
            if (t._bq !== head) { t._waiting = true; return true; }
            t._waiting = false;
        }
        if (t.world) t.dy = (t.dy || 0) + t.vy * TILE_H; else t.y += t.vy;
        t.life--;
        return t.life > 0;
    });
    if (head !== null && floatingTexts.some(t => t._waiting))
        for (const t of floatingTexts) if (t._bq === head && t.life > BANNER_QUEUED_LIFE) t.life = BANNER_QUEUED_LIFE;
}

function drawFloatingTexts() {
    if (typeof cardBattleIntro === "function") cardBattleIntro();   /* (the attack's moment: js/cardbattle.js) */
    if (typeof cardBattleNumbers === "function" && cardBattleNumbers()) return;   // (a CARD BATTLE's camera: its words and numbers where the 3D view draws the fight, js/cardbattle.js)
    if (typeof view3dSwinging === "function" && view3dSwinging()) return;   // (not while THE 3D VIEW's camera swings round a quarter turn: they line up only once it is there, js/view3d.js)
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = "center";
    // Stamped from the text-sprite cache (cachedText in draw.js): a big fight throws up dozens of damage numbers a frame, and two fillText calls each was one of the heavier costs with a large squad.
    const stamp = typeof cachedText === "function";
    let _row = 0;
    floatingTexts.forEach(t => {
        if (t._waiting) return;             // queued behind the banner showing now
        if (typeof battleRosterNote === "function") battleRosterNote(t);   // (a word over one of your followers flies out of its card too: js/battleview.js)
        const _bvr = typeof battleWordRole === "function" ? battleWordRole(t) : null;   // THE BATTLE VIEW (js/battleview.js): WEAK and STUNNED are on the floor; RESIST floats off small and pale; a hit's number flies; the other words are kept apart
        if (_bvr === "floor") return;
        if (_bvr === "resist") { const [_rx, _ry] = floatingTextScreen(t); battleDrawResist(t, _rx, _ry); return; }
        if (_bvr === "number") { battleDrawNumber(t); return; }
        if (_bvr === "word") { battleWordQueue(t); return; }
        const alpha = Math.min(1, t.life / 30);
        const _dy = isBanner(t) ? (_row++) * 18 : 0;   // banners shown together stack, one line under the other
        const [tx, ty] = floatingTextScreen(t);
        ctx.globalAlpha = alpha;
        const font = typeof glassOn === "function" && glassOn() ? `italic 800 ${(t.size || 13) + 2}px "GL Saira", "Segoe UI", system-ui, sans-serif` : t.size ? `bold ${t.size}px monospace` : "bold 13px monospace";   // (the glass look's own lettering, 2026-12-25)
        if (stamp) {
            cachedText(String(t.text), font, "#000", tx + 1, ty + 1 + _dy);
            cachedText(String(t.text), font, t.color, tx, ty + _dy);
            return;
        }
        ctx.font = font;
        ctx.fillStyle = "#000"; ctx.fillText(t.text, tx + 1, ty + 1);
        ctx.fillStyle = t.color; ctx.fillText(t.text, tx, ty);
    });
    if (typeof battleDrawWords === "function") { battleDrawWords(); battleDrawRoster(); battleCardsTick(); }   // the battle view: its words, kept apart; the words beside the roster; the roster's cards, as the numbers land (js/battleview.js)
    ctx.globalAlpha = 1;
    ctx.restore();
}
