// THE PHONE'S BATTLE SCREEN (js/phonebattle.js; docs/PHONE.md §7). The owner, 2027-01-02, of the battle on a phone: "Stuff is gonna have to be modular so you click it and it pops up and hide the
// other stuff"; "Should divide it out into the different phases so obviously you have the set up phase and that's we have access to a majority of your cards and then it switches to the battle
// and I was thinking that you would be able to slide through the different cards. You have hold one to read the effect and see the enemies health bars and be able to click on them and do the
// attacks select different attacks and select your creature and it would show the different cards and it would show you if you could modify that card or it would instead of instead of showing
// you the card itself it just kind of highlights your attack or your block and it also if you keep sliding over, you can see like double action cards"; "Bars are gonna be on the creatures
// themselves on the tiles [...] but you should also be able to look at the enemies stuff if you click the pop out."
// WHAT IT IS: a screen of its own over the battle, only on the phone layout (js/phone.js phoneOn). The iPad's battle screen is hidden there and untouched everywhere else. It changes no rule:
// every order goes through the game's own calls (cardBattlePlay, cardBattleModify, cardBattleTeam, cardBattleEndTurn, cardBattleUndo, cardBattleRun), so a battle on a phone is the same battle.
//   THE TOP        the phase: SETUP · BEFORE YOUR TURN, or YOUR TURN with the round and how many are still to play, or the round playing out.
//   YOUR RIVAL     beside the phase (the owner, 2027-01-02: "viewing the enemy creatures roster so you should be able to see the enemy rivals icon and click it to reveal information about
//                  his followers and on the main screen battle screen it should show his instinct level and other stuff"): the robot's own picture and name, its INSTINCT level and its
//                  bank on one line, its hand, deck and discard pile under it (the numbers of the iPad's tile: js/cardfan.js _cfRobInfo). A tap opens ITS ROSTER: the same numbers, and each
//                  of its followers with its little picture, health, the energy on it and its statuses, those down marked DOWN; a tap on a follower there aims at it.
//   THE ORDER      under it (the owner, 2027-01-02, of the first slice: "I need to turn order present. I need to have those little icons of the creatures and when they go."): the round's
//                  order as a line of the creatures' little pictures, both sides, the first to go first and biggest, an arrow to the next, two in a tie side by side with "="; yours ringed
//                  gold and theirs red, as on the iPad's line (js/battleui.js _uniOrder, the same order: cardBattleRoundOrder). As the round plays out the one going is first, NOW under it,
//                  and each one done leaves the line. A tap on a picture is a tap on that creature.
//   THE FIELD      the battlefield, with a health bar on each creature at its tile (yours and theirs). A tap on an enemy aims at it; a tap on it again opens its pop-out (its health, energy and
//                  statuses). A tap on one of yours picks it. With MOVE or an attack that wants a hex waiting, a tap on a hex gives it.
//   YOUR CREATURES three tabs; the picked one's cards are the strip under them.
//   THE STRIP      slid sideways: its attacks, its block and MOVE first, then the cards of your hand it can play (those that give two actions, team cards and the rest). A MODIFY card is not
//                  shown as a card: the attack or block it can go on is lit, and a tap on a lit one asks whether to play it with the card. A card held opens big to read, and closes let go.
//   THE CARD ITSELF ON EACH TILE (the owner, 2027-01-02, of the strip's plain tiles: "I want to see the card on those [attacks]"): a tile is the card's own face, small: a creature's
//                  attack, block and MOVE cards with their pictures and a hand's card with its maker's, made by the game's own makers (js/cardbattle.js _cbCardHTML, js/cardfan.js _cfFace),
//                  so a card looks on the phone as it does on an iPad. Over it: its order's number, CAN BE MODIFIED when lit, why not when it cannot be played. Held, it opens at full size.
//   THE FOOT       UNDO, FORFEIT, and END SETUP or END TURN.
//   GLASS, AND ICONS (the owner, 2027-01-02, of the flat dark blocks and their words: "More icons and glass design"): every block is the game's glass (game.html's --gl-tint, --gl-gloss,
//                  --gl-lip: see-through, a gloss across it, a bright lip), leaning as the iPad's blocks lean; and what was a word is a symbol with its number where the game has the
//                  symbol (js/icons.js): a heart for health, the element's gem for energy, the brain for INSTINCT, the hand, the deck and the bank, a class's own mark and the creature's
//                  little picture on its tab, the flag, the arrow back and the end mark on the foot's buttons.
//   THE ROUND PLAYING OUT (the owner, 2027-01-02, of the caption box lying over the cards: "This can be condensed and moved away above the cards or if you want to hide the cards whenever
//                  the battle is playing out"): your creatures, the strip and the foot are away while it plays, and the game's own caption (what is happening, NEXT, the speed, SKIP) stands
//                  condensed at the very bottom in their place (game.html, body.phone .cb-read). They come back with your turn.
// ENERGY: an attack is paid from the hand and the bank by the game itself, so nothing has to be attached to play; the strip's head says how much is at hand.
// THE WAY OF LOOKING (the owner, 2027-01-02: "Try to find some new perspectives that would make it more engaged on the battlefield like zoomed in be a little bit behind the followers"):
// PHONE_BATTLE.views, each a way the phone looks at the field: where the camera stands round the fight (behind: 0 the game's own side view, 1 straight behind your followers looking at the
// enemy; turn: degrees off to one side of that, over a shoulder), how low (pitch, degrees down; the game's is 36) and how near (near: the field's part of the screen taken this much bigger, so
// the fit comes closer and the edges are cut). PHONE_BATTLE.view names the one in use; "side" is the game's own and changes nothing.
// THE OWNER'S PICK, shown SIDE, BEHIND, SHOULDER and LOW and asked which, or something between: "3/4"; asked whether that was a three-quarter angle or the third and fourth pictures:
// "Build on 3 and 4". So CLOSE, between SHOULDER and LOW: behind your followers and 18 degrees round, 20 degrees down, near (1.45). Its numbers are the agent's, PROVISIONAL. At the start
// one of your three can stand under the cards (measured for SHOULDER and for LOW); a pick from above shows everyone.
// The agent's first reading of "3/4", kept as a draft: the three-quarter view, THREEQUARTER, from behind your followers and 40 degrees
// round to the side (the side the game's own camera stands on, so a stage's furniture stays on the far side), 26 degrees down, a little nearer (1.05: at 45 degrees and 1.4 the enemy was cut
// off at the screen's edge, measured). Its numbers are the agent's, PROVISIONAL, as are the
// other drafts'; ?phonecam=<name> tries another. It only turns, tilts and nears the battle's own camera (js/cardbattle.js cardBattleCam -> phoneBattleCam): the idle camera, the big moments
// and the play-out's moves still play over it.
// PICKING A TARGET IS FROM ABOVE (the owner, 2027-01-02: "Make it to where whenever you pick up an attack that needs a target. It switches perspective to a top down."; "But gradually"):
// while a card waits for its target (an attack for its enemy or its hex; MOVE for its hex, the agent's addition, the same kind of pick), the camera tilts up over the field (PHONE_BATTLE.
// aimView.pitch: 58 degrees down; it was 74, and the owner of that: "Not so 90° make it a little tilted"), and the field's part is taken at its plain size so the whole fight is in view; it eases there and back by the clock (aimView.ms), never in a cut. The
// way round the fight is kept, so it is a tilt, not a turn. The numbers are the agent's, PROVISIONAL.
// THE CAMERA: the field is framed in the top part of the screen (phoneBattleOpen, read by js/cardbattle.js _cbIdleOpen), and the battle may zoom out further on a phone (PHONE_BATTLE.zoomMin).
// THE AGENT'S, PROVISIONAL: every word, size and timing here; a second tap for the pop-out; the question a lit attack asks. NOT BUILT YET: attaching energy by hand, the bank, the piles, the
// dice, the log, a card's ways and the cards that ask for a pick (their own sheets are the iPad's), the page after the battle.
const PHONE_BATTLE = { aimView: { pitch: 58, ms: 260 }, view: "close", views: { side: null, close: { behind: 1, turn: 18, pitch: 20, near: 1.45, ease: 0.08 }, threequarter: { behind: 1, turn: 40, pitch: 26, near: 1.05, ease: 0.08 }, behind: { behind: 1, turn: 0, pitch: 30, near: 1.15, ease: 0.08 }, shoulder: { behind: 1, turn: 24, pitch: 24, near: 1.35, ease: 0.08 }, low: { behind: 1, turn: 12, pitch: 16, near: 1.6, ease: 0.08 } }, sync: 160, top: 128, order: [40, 34, 30, 28, 26, 25, 24, 24], field: 0.47, zoomMin: 0.5, zoomOpen: 0.6, hold: 380, pick: 46, say: 2600,
    words: { setup: "SETUP \u00b7 BEFORE YOUR TURN", yours: "YOUR TURN", play: "PLAYING", end: "END TURN", endSetup: "END SETUP", undo: "UNDO", run: "FORFEIT", lit: "CAN BE MODIFIED", foe: "TAP AN ENEMY", hex: "TAP A HEX", tile: "TAP A HEX OR AN ENEMY", again: "TAP IT AGAIN FOR DETAILS", just: "JUST", none: "NOTHING TO PLAY HERE", energy: "ENERGY" } };
const _pb = { camB: null, camT: 0, camAt: 0, tileF: null, tileL: [], el: null, up: false, orderSig: null, orderUs: [], faces: [], sel: null, aim: null, arm: null, pop: null, sig: "", key: "", mods: null, say: null, held: false, holdT: null, raf: 0, bars: new Map(), timer: null };
function phoneBattleUp() { return typeof phoneOn === "function" && phoneOn() && typeof cardBattleActive === "function" && cardBattleActive(); }
function phoneBattleView() { let n = PHONE_BATTLE.view; try { const m = typeof location !== "undefined" ? /[?&]phonecam=([a-z]+)/.exec(location.search || "") : null; if (m && m[1] in PHONE_BATTLE.views) n = m[1]; } catch (e) {} return PHONE_BATTLE.views[n] || null; }
// how far the camera is over the field for a pick, 0 to 1: eased by the clock toward 1 while a card waits for its target in your turn, and back
function phoneBattleAimK() {
    const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now(), dt = _pb.camAt ? Math.max(0, Math.min(1000, now - _pb.camAt)) : 0; _pb.camAt = now;
    const want = phoneBattleUp() && _pb.arm && _pbMine() ? 1 : 0; _pb.camT += (want - _pb.camT) * (1 - Math.exp(-dt / PHONE_BATTLE.aimView.ms)); if (Math.abs(want - _pb.camT) < 0.003) _pb.camT = want; return _pb.camT;
}
// the battle's camera, turned, tilted (the nearness is the field's part, below): given back as it came off the phone; with the game's own view only a pick tilts it
function phoneBattleCam(C, base) {
    if (!C || !phoneBattleUp()) return C; const V = phoneBattleView(), S = _pbSquad(), F = _pbFoes(), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    if (V && base !== undefined && C.dir !== undefined && S.length && F.length) {
        let sx = 0, sy = 0, ex = 0, ey = 0; for (const u of S) { sx += u.x; sy += u.y; } for (const u of F) { ex += u.x; ey += u.y; } sx /= S.length; sy /= S.length; ex /= F.length; ey /= F.length;
        if (Math.hypot(sx - ex, sy - ey) >= 0.2) { const back = Math.atan2(sy - ey, sx - ex), sgn = wrap(base - back) < 0 ? -1 : 1, want = base + wrap(back + sgn * V.turn * Math.PI / 180 - base) * V.behind;   /* (behind your followers: on the far side of them from the enemy; turned toward the side the game's own camera is on) */
            _pb.camB = _pb.camB === null ? want : _pb.camB + wrap(want - _pb.camB) * V.ease;   /* (it comes round gently as they move) */
            C.dir += wrap(_pb.camB - base); C.side = true; C.pitch = Math.max(6 * Math.PI / 180, C.pitch + (V.pitch - CARD_BATTLE.pitch) * Math.PI / 180); } }
    const k = phoneBattleAimK(); if (k > 0) { const e = k * k * (3 - 2 * k); C.pitch += (PHONE_BATTLE.aimView.pitch * Math.PI / 180 - C.pitch) * e; }   /* (A PICK: up over the field, eased) */
    return C;
}
// the field's part of the screen, in canvas pixels [left, top, right, bottom]: what the battle's camera frames (js/cardbattle.js _cbIdleOpen)
function phoneBattleOpen() { if (!phoneBattleUp() || typeof canvas === "undefined") return null; const W = canvas.width, H = canvas.height, r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = r && r.height ? H / r.height : 1; const V = phoneBattleView(), n = 1 + ((V && V.near > 0 ? V.near : 1) - 1) * (1 - _pb.camT), x0 = W * 0.04, y0 = Math.min(H * 0.1, PHONE_BATTLE.top * k) + H * 0.02, x1 = W * 0.96, y1 = H * PHONE_BATTLE.field, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return [cx - (cx - x0) * n, cy - (cy - y0) * n, cx + (x1 - cx) * n, cy + (y1 - cy) * n]; }   /* (under the top's bar, never more than a tenth of the screen) */
function _pbIcon(id, col, size) { try { return typeof iconSVG === "function" ? iconSVG(id, col || "#ffffff", size || 12) : ""; } catch (e) { return ""; } }   /* (a symbol of the game's, or nothing) */
function _pbRoleIcon(u, size) { const r = u && u.role === "sniper" ? "mage" : u && u.role === "camper" ? "technician" : "brawler"; return _pbIcon(r, "#cfe0ff", size || 11); }
function _pbElIcon(u, size) { const el = u && u.element && u.element !== "none" ? u.element : "neutral", col = typeof energyColor === "function" ? energyColor(el) : "#ffe733"; return _pbIcon(el, col || "#ffe733", size || 11) || _pbIcon("power", "#ffe733", size || 11); }
function _pbEmb(id) { const d = typeof UNI_EMB !== "undefined" && UNI_EMB[id] ? UNI_EMB[id] : ""; return d ? '<svg class="pb-emb" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>' : ""; }   /* (the iPad's buttons' own marks: js/battleui.js UNI_EMB) */
function _pbEsc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function _pbName(u) { return typeof unitTypeLabel === "function" ? String(unitTypeLabel(u) || "").toUpperCase() : "CREATURE"; }
function _pbSquad() { return typeof _cbSquad === "function" ? _cbSquad().filter(f => typeof player === "undefined" || f !== player) : []; }
function _pbFoes() { return typeof _cb !== "undefined" && _cb.foes ? _cb.foes.filter(_cbFoeOk) : []; }
function _pbMine() { return typeof _cb !== "undefined" && !!_cb.turn && _cb.turn.who === "you" && !_cb.playing; }
function _pbSetup() { return typeof cardSetupYours === "function" && cardSetupYours(); }
function _pbSay(t) { _pb.say = t ? { t: String(t), till: Date.now() + PHONE_BATTLE.say } : null; }
function _pbSaid() { if (_pb.say && Date.now() < _pb.say.till) return _pb.say.t; _pb.say = null; const s = typeof _cb !== "undefined" && _cb.say && typeof _cbF === "function" && _cbF() < _cb.say.until ? _cb.say.text : ""; return s || ""; }
function _pbSel() { const S = _pbSquad(); if (!S.length) return (_pb.sel = null); if (S.indexOf(_pb.sel) < 0) _pb.sel = S.find(f => typeof _cbSpent !== "function" || !_cbSpent(f)) || S[0]; return _pb.sel; }
// the MODIFY cards of the hand the picked creature could lay now, by what they go on: { basic: [ids], move: [...], ult: [...], block: [...] } (a dry run of the game's own rule)
function _pbMods(f) {
    const out = { basic: [], move: [], ult: [], block: [] }; if (!f || typeof cardBattleMayPlace !== "function" || !_cb.tc || !_cb.tc.hand) return out; const seen = new Set();
    for (const id of _cb.tc.hand) { if (seen.has(id) || typeof tacticType !== "function" || tacticType(id) !== "modify") continue; seen.add(id); const C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null;
        for (const on of (C && C.guard ? ["block"] : ["basic", "move", "ult"])) { let ok = false; try { ok = cardBattleMayPlace(f, id, on); } catch (e) { ok = false; } if (ok) out[on].push(id); } }
    return out;
}
// YOUR RIVAL: the robot's numbers, as the iPad's tile has them (null against no robot)
function phoneBattleRival() {
    let I = null; try { I = typeof _cfRobInfo === "function" ? _cfRobInfo() : null; } catch (e) { I = null; } if (!I) return null;
    let bank = null; try { if (typeof cardBattleStoreOn === "function" && cardBattleStoreOn()) bank = _cbStoreOf(_cb.rob).length + "/" + _cbStoreCap(_cb.rob); } catch (e) { bank = null; }
    return { id: I.id, name: I.name, col: I.col, level: I.level, ticks: I.ticks, hand: I.hand, deck: I.deck, used: I.used, bank, forms: I.forms };
}
function _pbRoster() { return typeof _cb !== "undefined" && _cb.foes ? _cb.foes.filter(a => a && !a.showcaseDummy && typeof isRivalFollower === "function" && isRivalFollower(a)) : []; }   /* (its followers, those down too) */
function _pbFace(u, cls) { _pb.faces.push(u); return '<span class="pb-fc' + (cls ? " " + cls : "") + '" data-face="' + (_pb.faces.length - 1) + '"></span>'; }   /* (a place for a creature's little picture, filled once the screen is written: _pbFill) */
function _pbOn(c) { return c.kind === "basic" || c.kind === "move" || c.kind === "ult" || c.kind === "block" ? c.kind : null; }
// the picked creature's strip: its own cards first, then the hand's it can play; a MODIFY card is left out (it lights what it fits); in SETUP only what SETUP takes
function phoneBattleTiles(f) {
    if (!f || typeof cardBattleCards !== "function") return []; const all = cardBattleCards(f) || [], setup = _pbSetup(), out = [];
    for (const c of all) { const hand = c.kind === "chance" || c.kind === "team"; if (hand && c.kind === "chance" && typeof tacticType === "function" && tacticType(c.id) === "modify") continue; if (setup && (c.setupHide || !hand)) continue; out.push(c); }
    out.sort((a, b) => { const r = c => c.kind === "basic" ? 0 : c.kind === "move" ? 1 : c.kind === "ult" ? 2 : c.kind === "block" ? 3 : c.kind === "walk" ? 4 : 5; return r(a) - r(b); }); return out;
}
function _pbCost(f, c) { if (c.kind === "team") return typeof cardTeamCost === "function" ? cardTeamCost(_cb, c.id) | 0 : 0; try { return typeof cardBattleCost === "function" ? cardBattleCost(f, c.kind, c.id) | 0 : 0; } catch (e) { return c.cost | 0; } }
function _pbEnergy() { const h = typeof cardBattleEnergyHand === "function" ? cardBattleEnergyHand().length : 0, s = typeof cardBattleStore === "function" ? cardBattleStore() : null; return h + (s && s.on ? s.energy.length : 0); }
function _pbAim(f, c) { try { return cardShapeAim(cardShapeDef(f, c.kind, c.id)); } catch (e) { return "foe"; } }
// ── what a tap does ──
function _pbPlay(f, c, target) {
    let ok = false; try { ok = c.kind === "team" ? cardBattleTeam(c.id, f) : cardBattlePlay(f, c.kind, c.id == null ? null : c.id, target == null ? null : target); } catch (e) { ok = false; }
    _pb.arm = null; if (typeof _cb !== "undefined" && _cb.sel === f) _cb.sel = null; if (ok) _pb.say = null; else _pbSay(_pbSaid() || "NOT NOW"); _pb.key = ""; phoneBattleSync(); return !!ok;
}
function phoneBattleTile(i, plain) {
    const f = _pbSel(); if (!f || !_pbMine() || _pb.held) return false; const c = phoneBattleTiles(f)[i]; if (!c) return false;
    if (!c.ready) { _pbSay(c.why || c.st || (c.done ? "ALREADY ORDERED" : "NOT NOW")); phoneBattleSync(); return false; }
    const on = _pbOn(c), M = _pb.mods && on ? _pb.mods[on] : null;
    if (!plain && M && M.length) { _pb.pop = { kind: "mod", i, ids: M.slice(), on }; phoneBattleSync(); return true; }   /* (a lit one: with the card, or just it) */
    if (c.kind === "block" || c.kind === "team") return _pbPlay(f, c, null);
    if (c.kind === "walk") { _pb.arm = { i, kind: "walk", want: "hex" }; if (typeof _cb !== "undefined") _cb.sel = f; _pbSay(PHONE_BATTLE.words.hex); phoneBattleSync(); return true; }
    const aim = c.kind === "chance" ? "foe" : _pbAim(f, c), foes = _pbFoes();
    if (aim === "any" || !foes.length) return _pbPlay(f, c, null);
    if (c.kind === "chance" && !(typeof CARD_CHANCE !== "undefined" && CARD_CHANCE[c.id] && CARD_CHANCE[c.id].target)) return _pbPlay(f, c, null);
    if (_pb.aim && foes.indexOf(_pb.aim) >= 0) return _pbPlay(f, c, _pb.aim);
    if (foes.length === 1) return _pbPlay(f, c, foes[0]);
    _pb.arm = { i, kind: c.kind, want: aim === "tile" ? "tile" : "foe" }; _pbSay(aim === "tile" ? PHONE_BATTLE.words.tile : PHONE_BATTLE.words.foe); phoneBattleSync(); return true;
}
// a lit attack's question answered: with this MODIFY card (id), or just it (null)
function phoneBattleMod(id) {
    const P = _pb.pop; if (!P || P.kind !== "mod") return false; const f = _pbSel(), i = P.i, on = P.on; _pb.pop = null; if (!f) return false;
    if (id) { let ok = false; try { ok = cardBattleModify(f, id, on); } catch (e) { ok = false; } if (!ok) { _pbSay(_pbSaid() || "NOT NOW"); phoneBattleSync(); return false; } _pb.key = ""; if (on === "block") { phoneBattleSync(); return true; } }   /* (a guard card is the block) */
    return phoneBattleTile(i, true);
}
function _pbScreenOf(u) { const V = typeof VIEW3D !== "undefined" && VIEW3D && VIEW3D.view; if (!V || typeof V.screenNow !== "function" || !u) return null; let p = null; try { p = V.screenNow(u.x, u.y, typeof cardBattleLift === "function" ? cardBattleLift(u.x, u.y) : 0); } catch (e) { p = null; } return p && Number.isFinite(p[0]) && Number.isFinite(p[1]) ? p : null; }
function _pbPage(p) { const r = canvas.getBoundingClientRect(), k = r.width / canvas.width; return [r.left + p[0] * k, r.top + p[1] * k]; }
// a tap on the field at page (x, y): an enemy, one of yours, or a hex
function phoneBattleField(x, y) {
    if (!phoneBattleUp() || _pb.pop) return false; let best = null, bd = PHONE_BATTLE.pick;
    for (const u of _pbFoes().concat(_pbSquad())) { const p = _pbScreenOf(u); if (!p) continue; const q = _pbPage(p), d = Math.hypot(q[0] - x, q[1] - 14 - y); if (d < bd) { bd = d; best = u; } }
    const f = _pbSel(), A = _pb.arm, c = A && f ? phoneBattleTiles(f)[A.i] : null, foe = best && _pbFoes().indexOf(best) >= 0;
    if (A && c && _pbMine()) {
        if (foe && A.want !== "hex") return _pbPlay(f, c, best);
        const p = typeof toCanvas === "function" ? toCanvas(x, y) : null, h = p && typeof cardShapeTileAt === "function" ? cardShapeTileAt(p[0], p[1], VIEW3D.view) : null;
        if (h && A.want !== "foe") return _pbPlay(f, c, { x: h.x, y: h.y, tile: true });
        _pbSay(A.want === "hex" ? PHONE_BATTLE.words.hex : PHONE_BATTLE.words.foe); phoneBattleSync(); return false;
    }
    if (foe) { if (_pb.aim === best) _pb.pop = { kind: "foe", u: best }; else { _pb.aim = best; _pbSay(_pbName(best) + " \u00b7 " + PHONE_BATTLE.words.again); } phoneBattleSync(); return true; }
    if (best) { _pb.sel = best; _pb.arm = null; _pb.key = ""; phoneBattleSync(); return true; }
    return false;
}
// YOUR RIVAL's picture tapped: its roster; a follower tapped there: aimed at, and the roster closes
function phoneBattleRivalOpen() { if (!phoneBattleUp() || !phoneBattleRival() || (_pb.pop && _pb.pop.kind !== "rival")) return false; _pb.pop = { kind: "rival" }; phoneBattleSync(); return true; }
function phoneBattleRosterTap(i) { const u = _pbRoster()[i]; if (!u || !_cbFoeOk(u)) return false; _pb.aim = u; _pb.pop = null; _pbSay("AIMED AT " + _pbName(u)); _pb.orderSig = null; phoneBattleSync(); return true; }
function phoneBattleEnd() { if (!_pbMine()) return false; _pb.arm = null; let ok = false; try { ok = cardBattleEndTurn(); } catch (e) { ok = false; } if (!ok) _pbSay(_pbSaid() || ""); _pb.key = ""; phoneBattleSync(); return !!ok; }
function phoneBattleUndo() { if (!_pbMine()) return false; _pb.arm = null; if (typeof _cb !== "undefined") _cb.sel = null; let ok = false; try { ok = cardBattleUndo(); } catch (e) { ok = false; } _pb.key = ""; phoneBattleSync(); return !!ok; }
function phoneBattleRun() { if (!_pbMine()) return false; try { return !!cardBattleRun(); } catch (e) { return false; } }
// ── what is shown ──
function _pbStatuses(u) { const out = []; if (typeof CB_LOG_STATUS !== "undefined") for (const [k, w] of CB_LOG_STATUS) if (u[k] && out.indexOf(w) < 0) out.push(w); if (u._cbBlock) out.push("BLOCKING"); return out; }
function _pbTileHTML(f, c, i) {
    const on = _pbOn(c), lit = !!(on && _pb.mods && _pb.mods[on].length), cost = _pbCost(f, c), arm = _pb.arm && _pb.arm.i === i, note = !c.ready ? (c.why || c.st || (c.done ? "ORDERED" : "")) : lit ? PHONE_BATTLE.words.lit : "";
    return '<button type="button" class="pb-t k-' + c.kind + (c.ready ? "" : " off") + (lit ? " lit" : "") + (arm ? " arm" : "") + (c.ready && _pbSetup() ? " slit" : "") + (c.queued ? " q" : "") + '" data-i="' + i + '" style="--c:' + _pbEsc(c.col || "#8fe3ff") + '">' +
        '<span class="pb-cf" data-card="' + i + '"></span><span class="pb-tg">' + _pbEsc(c.tag || c.kind) + '</span><b>' + _pbEsc(c.name || "") + '</b>' + (cost > 0 ? '<i>\u25c6' + cost + '</i>' : '<i class="free">FREE</i>') +
        (c.mods && c.mods.length ? '<u>+ ' + _pbEsc(c.mods.join(", ")) + '</u>' : "") + (c.queued ? '<em>#' + c.queued + '</em>' : "") + (note ? '<small>' + _pbEsc(note) + '</small>' : "") + '</button>';
}
function _pbPopHTML() {
    const P = _pb.pop; if (!P) return "";
    if (P.kind === "foe") { const u = P.u, en = typeof circuitEnergyOf === "function" ? circuitEnergyOf(u).length : 0, st = _pbStatuses(u);
        return '<div class="pb-sheet"><button type="button" class="pb-x" data-x="1">\u2715</button><h3>' + _pbEsc(_pbName(u)) + '</h3><p class="pb-hp">' + _pbIcon("heart", "#ff9d9d", 15) + ' HEALTH ' + _cbHpShown(u.health) + ' / ' + _cbHpShown(u.maxHealth) + '</p><p>' + _pbElIcon(u, 14) + ' ENERGY ON IT \u00b7 ' + en + '</p><p>' + (st.length ? _pbEsc(st.join(" \u00b7 ")) : "NO STATUS") + '</p></div>'; }
    if (P.kind === "rival") { const I = phoneBattleRival(); if (!I) return ""; const L = _pbRoster();
        let h = '<div class="pb-sheet rival" style="--c:' + _pbEsc(I.col) + '"><button type="button" class="pb-x" data-x="1">\u2715</button><div class="pb-rh"><span class="pb-rpic" data-rpic="1"></span><div><h3>' + _pbEsc(I.name) + '</h3><p class="pb-inst">' + _pbIcon("brain", "#ffe733", 15) + ' INSTINCT ' + I.level + '</p></div></div>' +
            '<div class="pb-rs">' + (I.bank ? '<span>' + _pbIcon("bank", "#8fe3ff", 16) + '<small>BANK</small><b>' + I.bank + '</b></span>' : "") + '<span>' + _pbIcon("hand", "#8fe3ff", 16) + '<small>HAND</small><b>' + I.hand + '</b></span><span>' + _pbIcon("deck", "#8fe3ff", 16) + '<small>DECK</small><b>' + I.deck + '</b></span><span>' + _pbIcon("draw", "#8fe3ff", 16) + '<small>DISCARD</small><b>' + I.used + '</b></span></div><p class="pb-tg">ITS FOLLOWERS \u00b7 ' + I.forms + ' STANDING</p>';
        L.forEach((u, i) => { const up = _cbFoeOk(u), en = up && typeof circuitEnergyOf === "function" ? circuitEnergyOf(u).length : 0, st = up ? _pbStatuses(u) : [], k = Math.max(0, Math.min(1, u.maxHealth > 0 ? u.health / u.maxHealth : 0));
            h += '<button type="button" class="pb-fr' + (up ? "" : " down") + (u === _pb.aim ? " aim" : "") + '"' + (up ? ' data-foe="' + i + '"' : " disabled") + '>' + _pbFace(u) + '<span class="pb-fi"><b>' + _pbEsc(_pbName(u)) + '</b><i><u style="width:' + Math.round(k * 100) + '%"></u></i><em>' + (up ? _pbIcon("heart", "#ff9d9d", 11) + ' ' + _cbHpShown(u.health) + ' / ' + _cbHpShown(u.maxHealth) + ' \u00b7 ' + _pbElIcon(u, 11) + ' ENERGY ' + en + (st.length ? ' \u00b7 ' + _pbEsc(st.join(" \u00b7 ")) : "") : "DOWN") + '</em></span></button>'; });
        return h + '</div>'; }
    if (P.kind === "mod") { const f = _pbSel(), c = f ? phoneBattleTiles(f)[P.i] : null; if (!c) return ""; let h = '<div class="pb-sheet"><button type="button" class="pb-x" data-x="1">\u2715</button><h3>' + _pbEsc(c.name || c.tag) + '</h3>';
        for (const id of P.ids) { const C = CARD_CHANCE[id], cost = typeof cardBattleCost === "function" ? cardBattleCost(f, "chance", id) | 0 : 0; h += '<button type="button" class="pb-opt lit" data-mod="' + _pbEsc(id) + '">+ ' + _pbEsc(C && C.name ? C.name : id) + (cost > 0 ? ' \u00b7 \u25c6' + cost : "") + '<small>' + _pbEsc(C && C.fx ? C.fx : "") + '</small></button>'; }
        return h + (P.on === "block" ? "" : '<button type="button" class="pb-opt" data-mod="">' + PHONE_BATTLE.words.just + ' ' + _pbEsc(c.name || c.tag) + '</button>') + '</div>'; }
    if (P.kind === "read") { let face = ""; try { if (P.c.kind === "chance" || P.c.kind === "team") face = cardFaceHTML(tacticFaceModel(P.c.id)); } catch (e) { face = ""; }
        return '<div class="pb-sheet read">' + (face ? '<div class="pb-face">' + face + '</div>' : '<div class="pb-face" data-card-read="1"></div>') + '<h3>' + _pbEsc(P.c.name || P.c.tag) + '</h3><p class="pb-tg">' + _pbEsc(P.c.tag || "") + '</p><p>' + _pbEsc(P.c.fx || "") + '</p>' + (P.c.why ? '<p class="pb-why">' + _pbEsc(P.c.why) + '</p>' : "") + '</div>'; }
    return "";
}
function phoneBattleHTML() {
    const f = _pbSel(), S = _pbSquad(), mine = _pbMine(), setup = _pbSetup(), W = PHONE_BATTLE.words, T = _cb.turn, left = S.filter(q => typeof _cbSpent !== "function" || !_cbSpent(q)).length;
    const top = setup ? W.setup : T && T.who === "setup" ? "SETUP \u00b7 " + _pbEsc(_cb.setup && _cb.setup.card ? _cb.setup.card : "") : mine ? W.yours + " \u00b7 ROUND " + (_cb.round | 0) + " \u00b7 " + left + " TO PLAY" : "ROUND " + (_cb.round | 0) + " \u00b7 " + W.play;
    const I = phoneBattleRival(), dot = top.indexOf(" \u00b7 "), t1 = I && dot > 0 ? top.slice(0, dot) : top, t2 = I && dot > 0 ? top.slice(dot + 3) : ""; _pb.faces = [];
    const rival = I ? '<button type="button" class="pb-rival" data-rival="1" style="--c:' + _pbEsc(I.col) + '"><span class="pb-rpic" data-rpic="1"></span><span class="pb-rn"><b>' + _pbEsc(I.name) + '</b><em>' + _pbIcon("brain", "#ffe733", 11) + ' INSTINCT ' + I.level + (I.bank ? ' <u title="BANK">' + _pbIcon("bank", "#ffe733", 11) + ' ' + I.bank + '</u>' : "") + '</em><small><u title="HAND">' + _pbIcon("hand", "#b9cdf0", 10) + ' ' + I.hand + '</u><u title="DECK">' + _pbIcon("deck", "#b9cdf0", 10) + ' ' + I.deck + '</u><u title="DISCARD">' + _pbIcon("draw", "#b9cdf0", 10) + ' ' + I.used + '</u></small></span></button>' : "";
    let h = '<div class="pb-top' + (setup || (T && T.who === "setup") ? " setup" : mine ? " yours" : "") + (I ? " two" : "") + '">' + rival + '<span class="pb-phase">' + _pbIcon(setup || (T && T.who === "setup") ? "star" : mine ? "swords" : "end", "#ffffff", 13) + ' ' + t1 + (t2 ? '<small>' + t2 + '</small>' : "") + '</span></div><div class="pb-field" data-field="1"></div><div class="pb-low' + (mine ? "" : " wait") + (_cb.playing ? " play" : "") + '"><div class="pb-say">' + _pbEsc(_pbSaid()) + '</div><div class="pb-tabs">';
    S.forEach((q, i) => { const en = typeof cardBattleEnergyOf === "function" ? cardBattleEnergyOf(q).length : 0, spent = typeof _cbSpent === "function" && _cbSpent(q); h += '<button type="button" class="pb-tab' + (q === f ? " on" : "") + (spent ? " spent" : "") + '" data-tab="' + i + '"><span class="pb-in">' + _pbFace(q, "tab") + '<span class="pb-tn"><b>' + _pbRoleIcon(q, 11) + ' ' + _pbEsc(_pbName(q)) + '</b><em>' + _pbIcon("heart", "#63ff8d", 10) + ' ' + _cbHpShown(q.health) + '/' + _cbHpShown(q.maxHealth) + (en ? ' ' + _pbElIcon(q, 10) + ' ' + en : "") + (spent ? ' <i class="ok">\u2713</i>' : "") + '</em></span></span></button>'; });
    h += '</div><div class="pb-head"><b>' + (setup ? "YOUR SETUP CARDS" : f ? _pbEsc(_pbName(f)) + "'S CARDS" : "") + '</b><span>' + (typeof _cbInstLevel === "function" ? _pbIcon("brain", "#ffe733", 11) + " YOUR INSTINCT " + _cbInstLevel() + " \u00b7 " : "") + _pbIcon("power", "#ffe733", 11) + ' ' + W.energy + ' ' + _pbEnergy() + '</span></div><div class="pb-strip">';
    const L = f ? phoneBattleTiles(f) : []; _pb.tileF = f; _pb.tileL = L; L.forEach((c, i) => { h += _pbTileHTML(f, c, i); }); if (!L.length) h += '<div class="pb-none">' + W.none + '</div>';
    return h + '</div><div class="pb-foot"><button type="button" data-do="undo"><span class="pb-in">' + _pbEmb("cbUndo") + '<b>' + W.undo + '</b></span></button><button type="button" data-do="run"><span class="pb-in">' + _pbEmb("cbRun") + '<b>' + W.run + '</b></span></button><button type="button" class="go" data-do="end"><span class="pb-in">' + _pbEmb("cbEnd") + '<b>' + (setup ? W.endSetup : W.end) + '</b></span></button></div></div>' + (_pb.pop ? '<div class="pb-pop" data-x="1">' + _pbPopHTML() + '</div>' : "");
}
// THE ORDER: the line of little pictures under the top (made as elements: a picture is the game's own, js/effectmarks.js _fxFace)
function phoneBattleOrder() { if (typeof cardBattleRoundOrder !== "function") return []; const all = cardBattleRoundOrder().filter(s => !s.done || s.now), at = all.findIndex(s => s.now); return at > 0 ? all.slice(at) : all; }
function _pbOrder() {
    const el = _pb.el && _pb.el.querySelector ? _pb.el.querySelector(".pb-order") : null; if (!el) return; const L = phoneBattleOrder(), play = typeof cardBattlePlaying === "function" && cardBattlePlaying(), now = L.length && L[0].now;
    const sig = L.map(s => (s.u.uid || s.u.id || _pbName(s.u)) + ":" + (s.u.evolved || "") + s.side + (s.same ? "=" : ">")).join("") + (play ? "p" : "") + (now ? "n" : "") + "|" + _pbSquad().indexOf(_pb.sel) + "|" + _pbFoes().indexOf(_pb.aim); if (sig === _pb.orderSig) return; _pb.orderSig = sig; el.textContent = ""; _pb.orderUs = L.map(s => s.u);
    L.forEach((s, i) => { if (i) { const a = document.createElement("b"); a.className = s.same ? "tie" : "to"; a.textContent = s.same ? "=" : "\u203a"; el.appendChild(a); }
        const c = document.createElement("button"), p = document.createElement("span"); c.type = "button"; c.className = "pb-o " + s.side + (i ? "" : " first") + (s.u === _pb.sel ? " sel" : "") + (s.u === _pb.aim ? " aim" : ""); c.setAttribute("data-o", String(i)); if (c.style && typeof c.style.setProperty === "function") c.style.setProperty("--w", PHONE_BATTLE.order[Math.min(i, PHONE_BATTLE.order.length - 1)] + "px");
        try { if (typeof _fxFace === "function") p.appendChild(_fxFace(s.u)); } catch (e) {} c.appendChild(p); if (!i) { const w = document.createElement("em"); w.textContent = now ? "NOW" : L[1] && L[1].same ? "TIED" : "FIRST"; c.appendChild(w); } el.appendChild(c); });
}
// a tap on a picture of the order: as a tap on that creature (an enemy aimed at, then its pop-out; one of yours picked)
function phoneBattleOrderTap(i) { const u = _pb.orderUs[i]; if (!u || _pb.pop) return false; if (_pbFoes().indexOf(u) >= 0) { if (_pb.aim === u) _pb.pop = { kind: "foe", u }; else { _pb.aim = u; _pbSay(_pbName(u) + " \u00b7 " + PHONE_BATTLE.words.again); } } else if (_pbSquad().indexOf(u) >= 0) { _pb.sel = u; _pb.arm = null; _pb.key = ""; } else return false; phoneBattleSync(); return true; }
// A CARD'S OWN FACE, as the game makes it for the hand (js/cardfan.js: the old card's parts from _cbCardHTML, an Ultimate lent its creature's picture, then _cfFace): the .fc-card element, or null
function phoneBattleCardFace(f, c) {
    try { if (!f || !c || typeof _cbCardHTML !== "function" || typeof _cfFace !== "function" || typeof document === "undefined" || !document.createElement) return null;
        const t = document.createElement("template"); t.innerHTML = _cbCardHTML(c); const d = t.content && t.content.firstElementChild; if (!d) return null;
        if (!d.querySelector(".cb-art") && /^(basic|move|ult)$/.test(c.kind)) { const b = document.createElement("div"); b.innerHTML = cardBattleCards(f).filter(q => !q.hand && /^(basic|move)$/.test(q.kind)).map(_cbCardHTML).join(""); const a = b.querySelector(".cb-art"); if (a) { d.insertBefore(a.cloneNode(true), d.firstChild); d.classList.add("art"); } }
        if (!_cfFace(d, f)) return null; return d.querySelector(".fc-card") || null; } catch (e) { return null; }
}
// the pictures put into their places once the screen is written: the robot's own (js/dialogue.js _dlgRobotPic) and each creature's (js/effectmarks.js _fxFace)
function _pbFill(ui) {
    if (!ui || !ui.querySelectorAll) return; const I = phoneBattleRival();
    for (const e of ui.querySelectorAll("[data-rpic]")) { try { const src = I && typeof _dlgRobotPic === "function" ? _dlgRobotPic(I.col, I.id) : null; if (!src) continue; if (src.getContext) { const cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height; cv.getContext("2d").drawImage(src, 0, 0); e.appendChild(cv); } else { const im = document.createElement("img"); im.alt = ""; im.src = src.src || String(src); e.appendChild(im); } } catch (x) { /* its ring alone */ } }
    for (const e of ui.querySelectorAll("[data-card]")) { const c = _pb.tileL[+e.getAttribute("data-card")], fc = c ? phoneBattleCardFace(_pb.tileF, c) : null; if (fc) { e.appendChild(fc); if (e.parentNode && e.parentNode.classList) e.parentNode.classList.add("faced"); } }
    for (const e of ui.querySelectorAll("[data-card-read]")) { const P = _pb.pop, fc = P && P.kind === "read" ? phoneBattleCardFace(_pbSel(), P.c) : null; if (fc) e.appendChild(fc); else if (e.parentNode) e.parentNode.removeChild(e); }
    for (const e of ui.querySelectorAll("[data-face]")) { try { const u = _pb.faces[+e.getAttribute("data-face")]; if (u && typeof _fxFace === "function") e.appendChild(_fxFace(u)); } catch (x) { /* its ring alone */ } }
}
// the health bars on the creatures, at their tiles: moved every drawn frame while a battle is on
function _pbBars() {
    _pb.raf = 0; if (!_pb.up || !_pb.el) return; const layer = _pb.el.querySelector ? _pb.el.querySelector(".pb-bars") : null; if (!layer) { _pbBarsGo(); return; }
    const live = new Set(), foes = _pbFoes();
    for (const u of foes.concat(_pbSquad())) { const p = _pbScreenOf(u); if (!p) continue; const q = _pbPage(p); let b = _pb.bars.get(u); if (!b || b.parentNode !== layer) { b = document.createElement("div"); b.innerHTML = "<i></i>"; layer.appendChild(b); _pb.bars.set(u, b); }
        const foe = foes.indexOf(u) >= 0, k = Math.max(0, Math.min(1, u.maxHealth > 0 ? u.health / u.maxHealth : 0)), cls = "pb-bar" + (foe ? " foe" : "") + (u === _pb.aim ? " aim" : "") + (u === _pb.sel ? " sel" : ""); if (b._c !== cls) { b._c = cls; b.className = cls; }
        b.style.transform = "translate(" + Math.round(q[0] - 23) + "px," + Math.round(q[1] + 6) + "px)"; const w = Math.round(k * 100); if (b._w !== w) { b._w = w; b.firstChild.style.width = w + "%"; } live.add(u); }
    for (const [u, b] of _pb.bars) if (!live.has(u)) { if (b.parentNode) b.parentNode.removeChild(b); _pb.bars.delete(u); }
    _pbBarsGo();
}
function _pbBarsGo() { if (!_pb.raf && _pb.up && typeof requestAnimationFrame === "function") _pb.raf = requestAnimationFrame(_pbBars); }
function _pbClick(ev) {
    const t = ev.target && ev.target.closest ? ev.target.closest("[data-i],[data-tab],[data-do],[data-mod],[data-foe],[data-rival],[data-x],[data-o],[data-field]") : null; if (!t) return; if (_pb.held) { _pb.held = false; return; }
    if (t.hasAttribute("data-o")) { phoneBattleOrderTap(+t.getAttribute("data-o")); return; }
    if (t.hasAttribute("data-rival")) { phoneBattleRivalOpen(); return; }
    if (t.hasAttribute("data-foe")) { phoneBattleRosterTap(+t.getAttribute("data-foe")); return; }
    if (t.hasAttribute("data-mod")) { phoneBattleMod(t.getAttribute("data-mod") || null); return; }
    if (t.hasAttribute("data-x")) { if (ev.target === t || t.classList.contains("pb-x")) { _pb.pop = null; phoneBattleSync(); } return; }
    if (t.hasAttribute("data-i")) { phoneBattleTile(+t.getAttribute("data-i")); return; }
    if (t.hasAttribute("data-tab")) { _pb.sel = _pbSquad()[+t.getAttribute("data-tab")] || _pb.sel; _pb.arm = null; _pb.key = ""; phoneBattleSync(); return; }
    if (t.hasAttribute("data-do")) { const d = t.getAttribute("data-do"); if (d === "end") phoneBattleEnd(); else if (d === "undo") phoneBattleUndo(); else if (d === "run") phoneBattleRun(); return; }
    if (t.hasAttribute("data-field")) phoneBattleField(ev.clientX, ev.clientY);
}
function _pbHoldStart(ev) { const t = ev.target && ev.target.closest ? ev.target.closest("[data-i]") : null; clearTimeout(_pb.holdT); _pb.held = false; if (!t) return; const i = +t.getAttribute("data-i"); _pb.holdT = setTimeout(() => { const f = _pbSel(), c = f ? phoneBattleTiles(f)[i] : null; if (!c) return; _pb.held = true; _pb.pop = { kind: "read", c }; phoneBattleSync(); }, PHONE_BATTLE.hold); }
function _pbHoldEnd() { clearTimeout(_pb.holdT); if (_pb.pop && _pb.pop.kind === "read") { _pb.pop = null; phoneBattleSync(); setTimeout(() => { _pb.held = false; }, 60); } }
function phoneBattleSync() {
    if (typeof phoneOn !== "function" || !phoneOn() || typeof document === "undefined" || !document.createElement || !document.body) return;
    const up = phoneBattleUp();
    if (!_pb.el) { if (!up) return; const d = document.createElement("div"); d.id = "phoneBattle"; d.innerHTML = '<div class="pb-bars"></div><div class="pb-ui"></div><div class="pb-order"></div>';
        if (d.addEventListener) { d.addEventListener("click", _pbClick); d.addEventListener("pointerdown", _pbHoldStart); d.addEventListener("pointerup", _pbHoldEnd); d.addEventListener("pointercancel", _pbHoldEnd); d.addEventListener("pointermove", ev => { if (!_pb.held && Math.abs(ev.movementX || 0) + Math.abs(ev.movementY || 0) > 6) clearTimeout(_pb.holdT); }); }
        document.body.appendChild(d); _pb.el = d; }
    if (up !== _pb.up) { _pb.up = up; _pb.el.className = up ? "on" : ""; _pb.el._sg = false; if (document.body.classList) document.body.classList.toggle("phone-battle", up); if (!up) { _pb.sel = _pb.aim = _pb.arm = _pb.pop = null; _pb.sig = _pb.key = ""; _pb.orderSig = null; _pb.camB = null; _pb.camT = 0; _pb.camAt = 0; } else if (typeof CARD_BATTLE !== "undefined") { CARD_BATTLE.zoomMin = Math.min(CARD_BATTLE.zoomMin, PHONE_BATTLE.zoomMin); CARD_BATTLE.zoom = Math.min(CARD_BATTLE.zoom, PHONE_BATTLE.zoomOpen); } }   /* (the battle opens no nearer than the phone's field takes: measured, it opened at 1.55 and then drew back to 0.5) */
    if (!up) return; { const sg = !!_pbSetup(); if (_pb.el._sg !== sg) { _pb.el._sg = sg; _pb.el.className = "on" + (sg ? " setup-go" : ""); } }   /* (A MORE READABLE SETUP, js/setupphase.js: the field's edges blurred in your go of it, a card you can play lit) */ _pbBarsGo(); try { _pbOrder(); } catch (e) { /* the line alone is missing */ }
    const f = _pbSel(), T = _cb.turn, key = [_cb.round, T ? T.who : "", _cb.playing ? 1 : 0, _cb.orders ? _cb.orders.length : 0, _cb.acted ? _cb.acted.size : 0, _cb.tc && _cb.tc.hand ? _cb.tc.hand.join(",") : "", _pbEnergy(), _pbSquad().indexOf(f), _cb.tcPlaced ? _cb.tcPlaced.length : 0, _pbSetup() ? 1 : 0].join("|");
    if (key !== _pb.key) { _pb.key = key; _pb.mods = _pbMine() && !_pbSetup() ? _pbMods(f) : null; if (_pb.aim && _pbFoes().indexOf(_pb.aim) < 0) _pb.aim = null; }
    const ui = _pb.el.querySelector ? _pb.el.querySelector(".pb-ui") : null; if (!ui) return; const h = phoneBattleHTML(); if (h === _pb.sig) return; _pb.sig = h;
    const strip = ui.querySelector ? ui.querySelector(".pb-strip") : null, at = strip ? strip.scrollLeft : 0; ui.innerHTML = h; try { _pbFill(ui); } catch (e) {} const s2 = ui.querySelector ? ui.querySelector(".pb-strip") : null; if (s2 && at) s2.scrollLeft = at;   /* (the strip stays where it was slid to) */
}
if (typeof phoneOn === "function" && phoneOn() && typeof setInterval === "function") _pb.timer = setInterval(phoneBattleSync, PHONE_BATTLE.sync);
