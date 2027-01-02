// THE PHONE LAYOUT (js/phone.js; docs/PHONE.md). The owner, 2027-01-02: "Start the phone layout"; "the phone set up is basically like set up to where you don't have to travel around the map.
// It just shows you the opponents you have unlocked and lets you play against them"; "Stuff is gonna have to be modular so you click it and it pops up and hide the other stuff and also remove
// those HP bars at the very top"; earlier: "We're not changing the layout for the pads or the computer". By question boxes: held UPRIGHT; "A few to start, wins unlock more"; a new player
// picks, like the tutorial; the deck builder, the collection and packs, the shop and the roster can be opened.
// STAGE 1, HERE: THE HOME SCREEN. A phone's game has no map to walk: over the world lies one screen, the opponents you have unlocked, each a plate; a tap starts the card battle with it (the
// player is put beside the robot, unseen, and the robot's own challenge runs: js/circuit.js circuitChallenge), and when the battle and its page are over the home screen is back. Under the
// list, the four things the owner named, each opening the game's own sheet for now (their phone arrangement is a later stage).
// WHO IS UNLOCKED (phoneUnlocked): the order is the Main Hallway's own line of Carriers, then the robots downstairs (PHONE.after); the first PHONE.start of it are open in a new game and each
// robot beaten for the first time opens one more. Read from what the save already keeps of the robots (their first defeats), so the phone keeps nothing of its own.
// GLASS, AND ICONS (the owner, 2027-01-02: "More icons and glass design"): an opponent's plate is glass with the robot's own picture and its element's gem; the four buttons each carry a
// symbol of the game's (js/icons.js), and your shards the shard (game.html, GLASS AND ICONS ON THE PHONE).
// ONLY WITH ?phone (js/config.js enginePlan's `phone`): a real phone is still told PLAY ON AN iPAD until the owner opens it (game.html's head; ?anydevice&phone opens it on one to try).
// The iPad's and the computer's layout are untouched: nothing here runs without the switch.
// THE AGENT'S, PROVISIONAL: two open at the start (the two Carriers the hallway has out), the order downstairs, every word on the screen. NOT BUILT YET: the battle screen's own arrangement
// upright, a new player's picks, the four sheets' phone arrangement, SNARE (his match is Side Quest's to start).
const PHONE = { start: 2, after: ["brak", "suds", "gravel", "salvage", "outofoffice"], sync: 200, title: "CONDUIT", head: "OPPONENTS", more: "WIN TO UNLOCK MORE", all: "EVERY OPPONENT UNLOCKED", fresh: "NEW", beaten: "BEATEN",
    nav: [["deck", "DECK"], ["cards", "CARDS"], ["shop", "SHOP"], ["roster", "ROSTER"]] };
const _ph = { el: null, sig: "", up: false, timer: null };
function phoneOn() { return typeof ENGINE_PLAN !== "undefined" && !!ENGINE_PLAN && ENGINE_PLAN.phone === true; }
function _phRobot(id) { return typeof circuitRobots === "function" ? circuitRobots().find(r => r.id === id) || null : null; }
// the order opponents open in: the hallway's line, then downstairs (only robots the game has)
function phoneOrder() { const L = (typeof CIRCUIT !== "undefined" && CIRCUIT.hall && CIRCUIT.hall.line ? CIRCUIT.hall.line : []).concat(PHONE.after), out = []; for (const id of L) if (out.indexOf(id) < 0 && _phRobot(id)) out.push(id); return out; }
function phoneBeaten(id) { const r = _phRobot(id); return !!(r && r.beaten) || !!(typeof _ci !== "undefined" && _ci.rec && _ci.rec.beaten && _ci.rec.beaten[id]); }
function phoneUnlocked() { const O = phoneOrder(); let n = PHONE.start; for (const id of O) if (phoneBeaten(id)) n++; return O.slice(0, Math.min(O.length, n)); }
function phoneLocked() { return phoneOrder().length - phoneUnlocked().length; }
// is a battle, or anything of one, on: the challenge's forms popping out, the battle, the page after it
function phoneBusy() {
    return (typeof cardBattleActive === "function" && cardBattleActive()) || (typeof _ci !== "undefined" && !!_ci.active) || (typeof _rs !== "undefined" && !!_rs && (!!_rs.open || !!_rs.end)) || (typeof battleStageOn === "function" && battleStageOn());
}
function phoneHomeUp() { return phoneOn() && typeof circuitOn === "function" && circuitOn() && typeof gameState !== "undefined" && !!gameState.running && !phoneBusy(); }
// THE TAP ON AN OPPONENT: beside it, and its own challenge
function phoneFight(id) {
    if (!phoneOn() || phoneBusy() || phoneUnlocked().indexOf(id) < 0) return false; const r = _phRobot(id); if (!r) return false;
    if (r.def && r.def.hall && typeof circuitHallPut === "function") circuitHallPut(id);   /* (a Carrier behind the door: out, first of the line) */
    if (typeof player !== "undefined" && player) { const u = Math.cos(r.dir || 0), v = Math.sin(r.dir || 0); let at = null;
        for (const d of [1.6, 1.2, 2.2, 0.8]) { const x = r.x + u * d, y = r.y + v * d; if (typeof facilityStandOk !== "function" || facilityStandOk(x, y)) { at = [x, y]; break; } } if (!at) at = [r.x, r.y];
        player.x = player.targetX = player.visualX = at[0]; player.y = player.targetY = player.visualY = at[1]; player.fpPath = null; }
    const ok = typeof circuitChallenge === "function" && circuitChallenge(id, true); phoneSync(); return !!ok;
}
function phoneOpen(what) {
    if (!phoneOn() || phoneBusy()) return false;
    try { if (what === "shop" && typeof cardShopOpen === "function") return !!cardShopOpen();
        if (what === "roster" && typeof ccOpen === "function") { ccOpen(); return true; }
        if ((what === "deck" || what === "cards") && typeof cardsOpen === "function") { if (typeof _cdTab !== "undefined") _cdTab = what === "deck" ? "decks" : "cards"; return !!cardsOpen(); } } catch (e) {}
    return false;
}
function _phEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function _phIcon(id, col, size) { try { return typeof iconSVG === "function" ? iconSVG(id, col || "#ffffff", size || 12) : ""; } catch (e) { return ""; } }
const PHONE_NAV_ICON = { deck: "deck", cards: "hand", shop: "shard", roster: "roster" };
function phoneHomeHTML() {
    const U = phoneUnlocked(), left = phoneLocked(), shards = typeof shardCount === "number" ? shardCount : 0;
    let h = '<div class="ph-top"><b>' + PHONE.title + '</b><span class="ph-sh">' + (_phIcon("shard", "#ffe733", 16) || "\u25c6") + ' ' + shards + '</span></div><div class="ph-body"><div class="ph-head">' + PHONE.head + '</div>';
    for (const id of U) { const r = _phRobot(id); if (!r) continue; const col = r.col || (typeof circuitColour === "function" ? circuitColour(r.def.style) : "#19e6c1"), L = typeof circuitLineup === "function" ? circuitLineup(r) : null, n = L && L.forms ? L.forms.length : (r.def.forms || []).length, lv = L && L.level ? L.level : r.def.level, won = phoneBeaten(id);
        h += '<button type="button" class="ph-opp' + (won ? " won" : "") + '" data-id="' + _phEsc(id) + '" style="--c:' + _phEsc(col) + '"><i></i><span class="ph-in"><span class="ph-pic" data-rob="' + _phEsc(id) + '" data-col="' + _phEsc(col) + '"></span><span><span class="ph-n">' + _phEsc(r.def.name) + '</span><span class="ph-s">' + _phIcon(r.def.style, col, 12) + ' ' + _phEsc(String(r.def.style).toUpperCase()) + ' \u00b7 LEVEL ' + lv + ' \u00b7 ' + _phIcon("creature", "#b9cdf0", 12) + ' ' + n + (n === 1 ? " CREATURE" : " CREATURES") + '</span></span></span><em>' + (won ? PHONE.beaten : PHONE.fresh) + '</em></button>'; }
    h += '<div class="ph-more">' + (left > 0 ? PHONE.more + " \u00b7 " + left + " LOCKED" : PHONE.all) + '</div></div><div class="ph-nav">';
    for (const [k, w] of PHONE.nav) h += '<button type="button" data-open="' + k + '"><span>' + _phIcon(PHONE_NAV_ICON[k], "#ffffff", 20) + w + '</span></button>';
    return h + '</div>';
}
// the home screen made, shown or hidden, and brought up to date (a few times a second: nothing per frame)
function phoneSync() {
    if (!phoneOn() || typeof document === "undefined" || !document.createElement || !document.body) return;
    if (!_ph.el) { const d = document.createElement("div"); d.id = "phoneHome"; d.addEventListener && d.addEventListener("click", ev => { const t = ev.target && ev.target.closest ? ev.target.closest("[data-id],[data-open]") : null; if (!t) return; const id = t.getAttribute("data-id"), op = t.getAttribute("data-open"); if (id) phoneFight(id); else if (op) phoneOpen(op); }); document.body.appendChild(d); _ph.el = d; if (document.body.classList) document.body.classList.add("phone"); }
    const up = phoneHomeUp(); if (up !== _ph.up) { _ph.up = up; _ph.el.className = up ? "on" : ""; if (document.body.classList) document.body.classList.toggle("phone-home", up); }
    if (!up) return; const h = phoneHomeHTML(); if (h !== _ph.sig) { _ph.sig = h; _ph.el.innerHTML = h;
        if (_ph.el.querySelectorAll) for (const e of _ph.el.querySelectorAll("[data-rob]")) { try { const src = typeof _dlgRobotPic === "function" ? _dlgRobotPic(e.getAttribute("data-col"), e.getAttribute("data-rob")) : null; if (!src) continue; if (src.getContext) { const cv = document.createElement("canvas"); cv.width = src.width; cv.height = src.height; cv.getContext("2d").drawImage(src, 0, 0); e.appendChild(cv); } else { const im = document.createElement("img"); im.alt = ""; im.src = src.src || String(src); e.appendChild(im); } } catch (x) { /* its ring alone */ } } }   /* (each robot's own picture, js/dialogue.js) */
}
if (phoneOn() && typeof setInterval === "function") _ph.timer = setInterval(phoneSync, PHONE.sync);
