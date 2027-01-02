// ── TEAMWORK (docs/CARD-REDESIGN.md §5.1; the owner, 2026-12-26 and 2027-01-02, by question boxes: "Every company", "2nd and 4th", "Right away, by itself", "Keep it for damage and healing";
// "I'm sure you can make big bonuses that aren't attacked"; "Yes, build it") ── Cards of ONE COMPANY work together. Each side counts its own, every company by itself, over the whole battle:
//   its 2nd card gives a small bonus, its 4th a big one, once each a battle, at once and by themselves; from the 2nd on that company's cards do 10% more damage and healing.
// Tactic cards alone count (SETUP, TEAM and RESONANCE cards too): no energy card, no gear. A robot's are counted as it shows them, by the same rules (the owner's standing rule). Every rule is here;
// what is seen of it is js/teamworkseen.js.
// HOW IT IS KEPT: each side's cards of the battle are on a list for each company (H.tc.tw, H.tc new each battle); a card's record carries what it earned (twS the small bonus, twB the big one), so a
// card taken back takes its bonus with it, and the next card that can earns it. What cannot be taken back (a blow, a wall, a status) keeps that company's cards played.
// A CARD THAT CANNOT CARRY A BONUS DOES NOT WASTE IT: it waits for the next of the company that can.
// THE AGENT'S, PROVISIONAL: every number of TEAMWORK but the owner's (2, 4, 10%, 1 and 2 hexes, 3 hexes and 2 rounds, 1 less, 1 and 2 turns, 8 shards); the names but SHOCKWAVE, LOCKED ON, MAY
// INCLUDE... and COUPON; what fits (below); that it is off in the Circuit's tutorial's scripted matches; and the readings written beside each rule.
const TEAMWORK = {
    on: "uniform",                       // on the uniform battle screen, the players' (true: everywhere the deck is; false: off)
    small: 2, big: 4, boost: 0.1,
    slam: 0.5,                           // GRUDGE HEAVY's 2nd: thrown against something, that share of a basic hit more
    wave: { r: 2, share: 0.75, push: 1 },   // SHOCKWAVE: hexes, share of a basic hit, hexes thrown
    cover: 0.5,                          // motherwall's 2nd: what is left of a blow on the friend it covers
    wall: { hexes: 3, turns: 2, hp: 12 },
    less: 1, longer: 1,
    any: { kinds: ["poison", "burn", "soak", "shred", "blind", "slow", "glitch"], small: 1, big: 2 },   // (not BLEEDING: no card puts it on)
    coupon: 8,
    name: {   // [the 2nd card's, the 4th's], as the card's tab, the log and the moment say them
        grudge: ["KNOCKBACK", "SHOCKWAVE"], motherwall: ["COVERS A FRIEND", "WALL GOES UP"], morewatt: ["WORKS ON TWO", "ALL COST 1 LESS"], kelvin: ["CAN'T MISS", "LOCKED ON"],
        honeybane: ["+1 ROUND", "POISON SPREADS"], elsewhere: ["VANISHES", "SENT AWAY"], newpeak: ["MAY INCLUDE...", "MAY INCLUDE..."], double8: [null, "COUPON"],
    },
};
const TW_WORD = { poison: "POISONED", burn: "BURNING", soak: "SOAKED", shred: "SHREDDED", blind: "BLINDED", slow: "SLOWED", glitch: "GLITCHED" };
const TW_NOWHERE = Object.freeze({ x: 0, y: 0, name: "ELSEWHERE" });   // (who holds one of yours a robot sent away: nobody)
function teamworkOn() {
    const v = TEAMWORK.on; if (!v || typeof _cb === "undefined" || _cb.phase !== "on" || !cardBattleDeckOn()) return false;
    return (v === true || (typeof uniformOn === "function" && uniformOn())) && !(typeof circuitTutorialOn === "function" && circuitTutorialOn());
}
function teamworkMaker(id) { const m = id && typeof cardMakerOf === "function" ? cardMakerOf(id) : null; return m && TEAMWORK.name[m] ? m : null; }   // (GLYPH and the plain cards: none)
function _twL(H, m) { const t = H && H.tc; if (!t) return []; const o = t.tw || (t.tw = {}); return o[m] || (o[m] = []); }   // a side's cards of one company, this battle
function teamworkN(H, m) { const t = H && H.tc && H.tc.tw; return t && t[m] ? t[m].length : 0; }
function _twCol(m) { const C = typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[m]; return C ? C.k || C.col : "#ffe733"; }
function _twName(m) { const C = typeof CARD_MAKERS !== "undefined" && CARD_MAKERS[m]; return C ? C.name.toUpperCase() : String(m).toUpperCase(); }
// the card that earned this company's bonus this round ("twS" the small, "twB" the big), while the cards that earned it are still played
function _twNow(H, m, k) { const t = H && H.tc && H.tc.tw, L = t && t[m]; if (!L || L.length < (k === "twS" ? TEAMWORK.small : TEAMWORK.big)) return null; for (const r of L) if (r[k] && r.r === _cb.round) return r; return null; }
function _twSides() { return _cb.rob ? [_cb, _cb.rob] : [_cb]; }
function _twUp(u) { return !!u && !u.dead && u.health > 0 && !u._swallowedBy && !_cb.out.has(u); }   // (standing on the field)
function _twMates(H) { return (H === _cb ? _cb.squad || [] : _cb.foes || []).filter(_twUp); }
function _twFoes(H) { return (H === _cb ? _cb.foes || [] : _cb.squad || []).filter(u => _twUp(u) && !u.untargetable); }

// ── THE COUNT ──
function teamworkAdd(H, rec) { const m = teamworkMaker(rec && rec.id); if (m && H === _cb) _twL(H, m).push(rec); }   // (your card spent: js/cardburn.js cardRoundAdd; a robot's as it is shown, teamworkTold)
function teamworkBack(H, rec) { const m = teamworkMaker(rec && rec.id); if (!m || H !== _cb) return; const L = _twL(H, m), i = L.indexOf(rec); if (i >= 0) L.splice(i, 1); if (rec.log && _cb.log) _cb.log = _cb.log.filter(l => rec.log.indexOf(l) < 0); }   // (and taken back)

// ── WHICH CARD CAN CARRY A BONUS ──
function _twPoisons(C) { return (C.status === "poison" && C.turns > 0) || C.cloud > 0 || C.contagion > 0 || C.contagion === true || C.linger > 0 || C.virulent > 0; }
function _twHeals(C) { return ["mend", "restore", "spring", "care", "snack", "bloom", "iron"].some(k => C[k] > 0); }
// who the 2nd MOREWATT! card works on too: the friend standing closest; for an attack card, one that still has its turn to come this round
function _twFriend(H, f, C) {
    let L = _twMates(H).filter(g => g !== f); if (!L.length) return null;
    if (C.attack) { const ok = H === _cb ? g => !_cbResting(g) && (_cb.orders.some(o => o.f === g && (o.kind === "basic" || o.kind === "move" || o.kind === "ult")) || !_cb.acted.has(g)) : g => (!_cb.playing || (_cb.sq || []).some(S => S.u === g)) && !(_cb.foePlan && _cb.foePlan.get(g) && _cb.foePlan.get(g).block); L = L.filter(ok); }
    return L.length ? L.reduce((b, g) => _cbHexDist(f, g) < _cbHexDist(f, b) ? g : b) : null;
}
function _twFits(H, m, C, f) {
    if (!C || !TEAMWORK.name[m] || !TEAMWORK.name[m][0] || C.team || C.res || !f) return false;   // (a TEAM or RESONANCE card is no one creature's)
    if (m === "motherwall") return !!C.guard;
    if (m === "morewatt") return !C.fieldRig && !C.shortFuse && !!_twFriend(H, f, C);   // (FIELD RIG and SHORT FUSE move energy between orders already paid for: they have no second of themselves)
    if (m === "honeybane") return _twPoisons(C) || _twHeals(C);
    if (m === "newpeak") return _twFoes(H).length > 0;
    return true;
}
// where the 4th card's bonus would start from: the card's own creature; a TEAM card's, the one of its side it does the most for. null: it has nothing to do now, and waits
function _twFrom(H, m, f) {
    const L = f ? [f] : _twMates(H), E = _twFoes(H); if (!E.length || !L.length) return m === "double8" && H === _cb && L.length ? L[0] : null;
    if (m === "double8") return H === _cb ? L[0] : null;   // (a robot collects no shards)
    if (m === "grudge") { const n = u => E.filter(e => _cbHexDist(u, e) <= TEAMWORK.wave.r).length, b = L.reduce((p, u) => n(u) > n(p) ? u : p); return n(b) ? b : null; }
    if (m === "motherwall") { const near = u => Math.min(...E.map(e => _cbHexDist(u, e))); return L.slice().sort((p, q) => near(p) - near(q)).find(u => _twWallHexes(H, u)) || null; }
    if (m === "honeybane") { const w = _twWorst(E); return !w || E.some(e => e !== w && _twPoisonT(e) < _twPoisonT(w)) ? L[0] : null; }
    if (m === "elsewhere") return _twHealthiest(H) ? L[0] : null;
    return L[0];
}
// A CARD OF THE HAND THAT WOULD EARN ONE RIGHT NOW (the tab on it, js/teamworkseen.js): { m, big, name } or null
function teamworkReady(id, one) {   // (one: asked of that creature alone)
    if (!teamworkOn()) return null; const m = teamworkMaker(id), C = m && CARD_CHANCE[id]; if (!C) return null;
    const L = _twL(_cb, m), n = L.length + 1, N = TEAMWORK.name[m], who = one ? [one] : _twMates(_cb);
    if (n >= TEAMWORK.big && !L.some(r => r.twB) && (C.team ? _twFrom(_cb, m, null) : who.some(f => _twFrom(_cb, m, f)))) return { m, big: true, name: N[1] };
    if (n >= TEAMWORK.small && N[0] && !L.some(r => r.twS) && who.some(f => _twFits(_cb, m, C, f))) return { m, big: false, name: N[0] };
    return null;
}
// a robot's companies ONE CARD AWAY from the big one (the owner: "When it's one card away")
function teamworkWarn() { const H = _cb.rob, t = H && H.tc && H.tc.tw; if (!t || !teamworkOn()) return []; return Object.keys(t).filter(m => m !== "double8" && t[m].length >= TEAMWORK.big - 1 && !t[m].some(r => r.twB)); }

// ── A CARD AS IT IS PLAYED, before it does anything ── (js/cardbattle.js _cbTcPlace0 and cardBattleTeam0 with its record; js/circuitcards.js, a robot's, none yet: it is on the list once it is shown)
const _TW_MORE = ["tide", "mend", "restore", "snack", "spring", "springMax", "care", "iron", "rally"];   // (damage dealt outright, health given: 10% more)
function teamworkCard(H, id, C, rec, f) {
    if (!C || !teamworkOn() || _cb.twEcho) return C; const m = teamworkMaker(id); if (!m) return C;
    const L = _twL(H, m); if (!rec) { rec = { id, r: _cb.round | 0, f: f || null }; H.tc.twNext = rec; }
    const i = L.indexOf(rec) >= 0 ? L.indexOf(rec) : L.length; rec.f = f || null; if (i < TEAMWORK.small - 1) return C;
    _twEarn(H, m, rec, C, f); const o = Object.assign({}, C, { base: C, twRec: rec }), k = 1 + TEAMWORK.boost;
    if (!C.attack) { for (const q of _TW_MORE) if (C[q] > 0) o[q] = C[q] * k; for (const q of ["bonus", "focus"]) if (C[q] > 1) o[q] = C[q] * k; if (C.teamShoulder > 0) o.teamShoulder = (1 + C.teamShoulder) * k - 1; }   // (an attack card's: on its blows, teamworkMods and teamworkMult)
    if (rec.twS && m === "honeybane" && !C.attack) { if (_twPoisons(C)) { for (const q of ["turns", "linger", "virulent"]) if (C[q] > 0) o[q] = C[q] + TEAMWORK.longer; } if (_twHeals(C)) rec.hp = new Map(_twMates(H).map(u => [u, u.health])); }
    return o;
}
function _twEarn(H, m, rec, C, f) { const L = _twL(H, m), i = L.indexOf(rec) >= 0 ? L.indexOf(rec) : L.length; if (!rec.twS && i >= TEAMWORK.small - 1 && !L.some(r => r.twS) && _twFits(H, m, C, f)) rec.twS = true; }

// ── ... AND ONCE IT HAS DONE ITS WORK: its bonuses ──
function teamworkTold(H, id, f, C) {   // (a robot's card, as it is shown: js/circuitcards.js _ccTell)
    const p = H && H.tc ? H.tc.twNext : null, m = teamworkMaker(id); if (H && H.tc) H.tc.twNext = null; if (!m || !teamworkOn() || _cb.twEcho) return;
    const rec = p && p.id === id && p.f === (f || null) ? p : { id, r: _cb.round | 0, f: f || null }; _twL(H, m).push(rec); teamworkPlayed(H, id, rec, f, C || CARD_CHANCE[id]);
}
function _twLog(H, rec, m, text) { _coLog(H, "TEAMWORK \u00b7 " + _twName(m) + " \u00b7 " + text); if (_cb.log && _cb.log.length) (rec.log = rec.log || []).push(_cb.log[_cb.log.length - 1]); }   // (a card taken back takes its line with it)
function teamworkPlayed(H, id, rec, f, C) {
    if (!rec || !teamworkOn()) return; const m = teamworkMaker(id); if (!m) return; const L = _twL(H, m); if (L.indexOf(rec) < 0) return;
    rec.f = f || null; _twEarn(H, m, rec, C, f); let lock = false; const mods = f ? f._cbModsOn : null;
    if (f) f._cbModsOn = null;   // (a robot's form about to strike: what its cards add to its hit is not added to these)
    try {
        if (rec.twS && !rec.twSd) { rec.twSd = true; _twLog(H, rec, m, _twSmall(H, m, rec, f, C)); lock = (m === "honeybane" || m === "morewatt") && !C.attack || m === "newpeak"; }
        if (rec.hp) { _twHealAgain(H, rec); rec.hp = null; }
        if (L.indexOf(rec) >= TEAMWORK.big - 1 && !L.some(r => r.twB)) {
            const u = _twFrom(H, m, f), N = TEAMWORK.name[m][1];
            if (u) { rec.twB = true; rec.by = u; if (typeof teamworkMoment === "function") teamworkMoment(H, m, N, u); _twLog(H, rec, m, N + _twBig(H, m, rec, u)); lock = lock || m === "grudge" || m === "motherwall" || m === "honeybane" || m === "elsewhere" || m === "newpeak"; }
        }
    } finally { if (f) f._cbModsOn = mods; }
    if (C.teamFallen && H === _cb && L.indexOf(rec) >= TEAMWORK.small - 1 && _cb.fallen && _cb.fallen.r === _cb.round) _cb.fallen.k *= 1 + TEAMWORK.boost;   // (FOR THE FALLEN's: 10% more damage)
    if (lock && H === _cb) { for (const q of _cb.tcPlaced) if (teamworkMaker(q.id) === m) q.used = true; if (_cb.tcPlaced.length && _cb.tcPlaced[_cb.tcPlaced.length - 1].id === id) _cbUndoNote("final", { name: C.name }); }   // (what it did cannot be undone, so the cards that earned it stay played)
    if (H === _cb) teamworkSync();
}

// THE SMALL ONES (what the log says of it)
function _twSmall(H, m, rec, f, C) {
    const N = TEAMWORK.name[m][0], nm = _cbLogName(f), col = _twCol(m); if (m !== "newpeak" && m !== "morewatt") _coWord(f, N, col, 0.03);
    if (m === "grudge") return nm + "'S HITS KNOCK BACK THIS ROUND";
    if (m === "motherwall") return nm + "'S GUARD COVERS A FRIEND BESIDE IT TOO";
    if (m === "kelvin") return nm + " CANNOT MISS OR BE BLOCKED THIS ROUND";
    if (m === "elsewhere") return nm + " VANISHES: NOT A TARGET THIS ROUND";
    if (m === "honeybane") return C.name + (_twPoisons(C) ? " POISONS A ROUND LONGER" : " HEALS AGAIN NEXT ROUND");
    if (m === "newpeak") { const E = _twFoes(H), e = E.reduce((b, x) => _cbHexDist(f, x) < _cbHexDist(f, b) ? x : b); return N + " " + _twAny(H, e, TEAMWORK.any.small, f); }
    const g = rec.g = _twFriend(H, f, C); if (!g) return N; const free = _twFree(C, H); _coWord(g, C.name, col, 0.03);
    if (C.attack) { if (H === _cb) rec.echo = free; else (g._twEcho = g._twEcho || []).push({ C: free, r: _cb.round }); } else _twCopy(H, g, free, rec.id);
    return C.name + " WORKS ON " + _cbLogName(g) + " TOO";
}
// a random harmful status on one of the other side's (NEWPEAK's, MAY INCLUDE...)
function _twAny(H, e, turns, src) { const K = TEAMWORK.any.kinds, k = K[Math.min(K.length - 1, Math.floor(_cbRnd() * K.length))]; _cbTcStatus(e, k, turns, src); _coWord(e, TW_WORD[k], _twCol("newpeak")); return _cbLogName(e) + " " + TW_WORD[k]; }

// THE BIG ONES, none of which needs an attack
function _twBig(H, m, rec, u) {
    if (m === "grudge") return _twWave(H, u);
    if (m === "motherwall") return _twWall(H, u);
    if (m === "morewatt") return " NEXT ROUND";
    if (m === "kelvin") { for (const g of _twMates(H)) _coWord(g, "LOCKED ON", _twCol(m), 0.03); return " \u00b7 NO MISS AND NO BLOCK, THE WHOLE SQUAD, THIS ROUND"; }
    if (m === "honeybane") { const E = _twFoes(H), w = _twWorst(E), t = w ? _twPoisonT(w) : 1; let n = 0; for (const e of E) if (e !== w && _twPoisonT(e) < t) { _cbTcStatus(e, "poison", t, u); _coWord(e, "POISONED", _twCol(m)); n++; } return (w ? " TO " + n + " MORE" : " TO ALL " + n) + " \u00b7 " + t + (t === 1 ? " TURN" : " TURNS"); }
    if (m === "elsewhere") return _twSend(H, rec);
    if (m === "newpeak") return " " + _twFoes(H).map(e => _twAny(H, e, TEAMWORK.any.big, u)).join(", ");
    return " \u00b7 +" + TEAMWORK.coupon + " SHARDS IF YOU WIN";   // (DOUBLE EIGHT's)
}
function _twBlow(by, e, share) {   // a blow of TEAMWORK's own: a share of its basic hit, Crushing (what CRASHING WAVE's is: js/cardbattle.js _cbCrash)
    const b = _cbBasicOf(by), T = _cb.turn; if (T && T.shape && T.shape.maskSet) T.shape.maskSet.add(e);
    _cb.twIn = true; try { applyDamage(e, Math.max(1, b.amount * share), by, null, false, false, { which: "alt", stat: b.hit.stat, type: "crushing" }); } finally { _cb.twIn = false; }
}
// SHOCKWAVE: every enemy within 2 hexes takes damage and is thrown back 1 hex. (THE AGENT'S: an enemy one of yours is already set to strike this round takes the damage and keeps its place, so the 4th
// card never spoils a plan already made)
function _twWave(H, u) {
    const W = TEAMWORK.wave, E = _twFoes(H).filter(e => _cbHexDist(u, e) <= W.r), set = e => H === _cb && !_cb.playing && _cb.orders.some(o => o.target === e);
    for (const e of E) { _twBlow(u, e, W.share); if (_twUp(e) && !set(e)) cardBattlePush(e, e.x - u.x, e.y - u.y, W.push); }
    if (typeof elementEffects !== "undefined") for (const r of [0.9, 1.9]) elementEffects.push({ type: "ring", x: u.x, y: u.y, radius: r, color: _twCol("grudge"), life: 34 }); if (typeof shake !== "undefined") shake = Math.max(shake, 5);
    return " \u00b7 " + E.length + (E.length === 1 ? " ENEMY" : " ENEMIES") + " HIT";
}
// motherwall's WALL: 3 hexes, across the way between the creature and the nearest enemy that is not beside it already; never on anyone, nor on a hex one of yours is about to walk
function _twWallHexes(H, u) {
    if (typeof _tsZone !== "function" || !_cb.lay) return null; const s = _cbSq(u), E = _twFoes(H).filter(e => _cbHexDist(u, e) > 1).sort((p, q) => _cbHexDist(u, p) - _cbHexDist(u, q)); if (!E.length) return null;
    const no = new Set([..._tsTaken(null), ...(typeof _cuTaken === "function" ? _cuTaken(null) : [])]); if (!_cb.playing) for (const o of _cb.orders) { if (o.kind === "walk" && o.target) no.add(cardHexKey(o.target.x, o.target.y)); for (const c of o.walkPath || []) no.add(cardHexKey(c[0], c[1])); }
    const free = c => !no.has(cardHexKey(c[0], c[1])) && _csFloor(c[0], c[1]);
    for (const e of E) {
        const q = _cbSq(e), dx = q[0] - s[0], dy = q[1] - s[1], L = Math.hypot(dx, dy) || 1, mid = [(s[0] + q[0]) / 2, (s[1] + q[1]) / 2]; let c0 = null, bd = Infinity;
        for (let t = 0.1; t < 0.95; t += 0.05) { const c = cardHex(s[0] + dx * t, s[1] + dy * t), d = Math.hypot(c[0] - mid[0], c[1] - mid[1]); if (d < bd && free(c) && _csWalks(s[0], s[1], c[0], c[1])) { bd = d; c0 = c; } }
        if (!c0) continue; const out = [c0];
        for (const sg of [1, -1]) { let b = null, bv = 0.3; for (const c of cardHexNb(c0[0], c0[1])) { const v = ((c[0] - c0[0]) * -dy + (c[1] - c0[1]) * dx) / L * sg / (Math.hypot(c[0] - c0[0], c[1] - c0[1]) || 1); if (v > bv && free(c) && _csWalks(c0[0], c0[1], c[0], c[1])) { bv = v; b = c; } } if (b) out.push(b); }   // (the free hex beside it most straight across, each way)
        return out.slice(0, TEAMWORK.wall.hexes);
    }
    return null;
}
function _twWall(H, u) {
    const W = TEAMWORK.wall, hx = _twWallHexes(H, u); if (!hx) return ""; const Z = _tsZone("wall", hx, u, W.turns, { hp: new Map(hx.map(c => [cardHexKey(c[0], c[1]), W.hp])), col: _twCol("motherwall"), tw: true });
    _tsFx({ type: "fortwall", by: u, x: hx[0][0], y: hx[0][1], hexes: Z.hexes.slice(), keys: Z.hexes.map(c => cardHexKey(c[0], c[1])), hp0: W.hp, element: "ground" }, Z);
    return " BEFORE " + _cbLogName(u) + " \u00b7 " + W.turns + " ROUNDS";
}
// HONEYBANE's: how long an enemy is poisoned (an enemy's poison its weakness, one of yours its own), in turns
function _twPoisonT(e) { const n = Math.max(e.toxicWeakened || 0, e.poisoned || 0); return n > 0 ? Math.max(1, Math.round(n / _cbTurnFrames(1))) : 0; }
function _twWorst(E) { const w = E.length ? E.reduce((b, e) => _twPoisonT(e) > _twPoisonT(b) ? e : b) : null; return w && _twPoisonT(w) > 0 ? w : null; }
// ELSEWHERE's: the enemy with the most health left off the field for a round; never the last one standing, nor one that holds another inside it
function _twHealthiest(H) { const E = _twFoes(H); if (E.length < 2) return null; const L = E.filter(e => !_cb.foes.concat(_cb.squad || []).some(u => u && u._swallowedBy === e)); return L.length ? L.reduce((b, e) => e.health > b.health ? e : b) : null; }
// (A ROUND: it misses one turn. Sent before its turn of this round, it is back as the next begins; sent after it, as the one after that does)
function _twSend(H, rec) {
    const e = _twHealthiest(H); if (!e) return ""; const due = !_cb.playing || (_cb.sq || []).some(S => S.u === e) || _cb.orders.some(o => o.f === e);
    rec.away = { u: e, back: _cb.round + (due ? 1 : 2) }; _coWord(e, "SENT AWAY", _twCol("elsewhere")); if (typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: e.x, y: e.y, radius: 0.9, color: _twCol("elsewhere"), life: 34 });
    e._swallowedBy = H === _cb && typeof player !== "undefined" && player ? player : TW_NOWHERE; e.untargetable = true; e.stunned = Math.max(e.stunned || 0, 1e6); _cb.slots.delete(e);   // (held as ABSOLUTE ZERO holds, by nobody: out of reach, not drawn, still in the battle)
    if (H !== _cb && !_cb.playing) { _cb.acted.add(e); e._cbStunLost = true; }
    return ": " + _cbLogName(e) + " \u00b7 BACK IN A ROUND";
}
function teamworkAway(u) { return !!u && !!u._swallowedBy && _twSides().some(H => _twL(H, "elsewhere").some(r => r.away && r.away.u === u)); }
function _twBack(r) { const u = r.away && r.away.u; r.away = null; if (!u) return; u._swallowedBy = null; u.untargetable = false; u.stunned = 0; if (u.dead) return; if (typeof _cuResquare === "function") _cuResquare(); _coWord(u, "BACK", _twCol("elsewhere")); if (_cb.phase === "on") _cbLogAdd(_cbLogName(u) + " \u00b7 BACK FROM ELSEWHERE", _cb.foes.indexOf(u) >= 0 ? "foe" : "you"); }
function _twBacks(when) { for (const H of _twSides()) { const t = H.tc && H.tc.tw, L = t && t.elsewhere; if (L) for (const r of L) if (r.away && when(r.away, H)) _twBack(r); } }
// (each frame, and between two turns) the last one of its side left on the field: the one sent away is back at once, so nobody waits for an empty field
function teamworkTick() { if (_cb.phase === "on") _twBacks((a, H) => !_twFoes(H).length); }
function teamworkEnd() { if (typeof teamworkAdOff === "function") teamworkAdOff(); if (typeof _cb !== "undefined" && _cb) _cb.twQ = null; if (typeof _cb !== "undefined" && _cb) _twBacks(() => true); for (const u of (_cb.squad || []).concat(_cb.foes || [])) if (u) u._twEcho = null; }   // (the battle over: nobody left behind)
// A ROUND BEGINS (js/cardbattle.js _cbYourTurn): whoever is due is back; HONEYBANE's healing of last round, once more
function teamworkRound() {
    _twBacks(a => _cb.round >= a.back); for (const u of _cb.foes || []) if (u && u._twEcho) u._twEcho = null;
    for (const H of _twSides()) { const L = H.tc && H.tc.twHeal; if (!L) continue; H.tc.twHeal = L.filter(h => h.r > _cb.round); for (const h of L) if (h.r <= _cb.round && _twUp(h.u) && typeof healUnit === "function") { healUnit(h.u, h.n, h.u); _coWord(h.u, "HEALED AGAIN", _twCol("honeybane")); } }
}
function _twHealAgain(H, rec) { for (const [u, n0] of rec.hp) if (_twUp(u) && u.health > n0 + 0.5) _twHealNote(H, u, u.health - n0); }
function _twHealNote(H, u, n) { (H.tc.twHeal = H.tc.twHeal || []).push({ u, n, r: _cb.round + 1 }); }

// ── MOREWATT!'s 2ND CARD ON A SECOND CREATURE, FREE ── (nothing is taken from the friend for it: no energy, no health, no rest after, no turn)
function _twFree(C, H) { const o = Object.assign({}, C, { base: C, twFree: true, bleedHp: 0, dim: 0, rest: 0, snooze: 0 }); if (C.tab) { o.load = Math.max(C.load, Math.min(C.tabMax, C.load + C.tab * (cardTabN(H) - 1))); o.tab = 0; } return o; }
function _twCopy(H, g, C, id) {
    if (H !== _cb) { const R = H, was = R.plays.get(g); _cb.twEcho = C; try { R.plays.set(g, { act: id, mods: [], paid: [] }); _ccSlot0(g, null, false); } finally { _cb.twEcho = null; if (was) R.plays.set(g, was); else R.plays.delete(g); } return; }
    const acted = _cb.acted.has(g), extra = g._cbExtra, word = (u, t, c) => _coWord(u, t, c || _twCol("morewatt")); if (C.guard) { _cbTcMarks(g, C); _cb.guarded = true; }
    if (C.twice || C.ap) { g._cbExtra = (g._cbExtra || 0) + 1; g._cbTwo = _cb.round; if (C.free2) g._cbFree2 = (g._cbFree2 || 0) + 1; return; }
    if (C.refresh) { for (const u of _cbRefreshMates(g)) { const q = _cb.cd.get(u); for (const k in q) q[k] = 0; word(u, "READY"); } return; }
    if (C.guard) return; _cbTcSelf(g, C, _twFoes(H), _twMates(H).filter(u => u !== g), word); g._cbExtra = extra; if (!acted) _cb.acted.delete(g);
}
// your attack card's copy waits on the friend's attack as the card itself does on its own (an entry of its _cbMods that follows whichever attack it is ordered), and goes when the card is taken back
function teamworkSync() {
    if (!_cb.turn || _cb.turn.who !== "you" || _cb.playing || !_cb.squad) return; const r = _twNow(_cb, "morewatt", "twS");
    for (const g of _cb.squad) if (g && g._cbMods && g._cbMods.some(q => q.tw && (q.tw !== r || r.g !== g))) g._cbMods = g._cbMods.filter(q => !q.tw || (q.tw === r && r.g === g));
    if (r && r.echo && _twUp(r.g) && !(r.g._cbMods && r.g._cbMods.some(q => q.tw === r))) { const g = r.g, C = r.echo; (g._cbMods = g._cbMods ? g._cbMods.slice() : []).push({ C, tw: r, get on() { const o = _cb.orders.find(x => x.f === g && teamworkOnKind(this, x.kind)); return o ? o.kind : C.onOnly ? C.onOnly[0] : "basic"; } }); }
}
function teamworkOnKind(q, kind) { return q.tw ? (kind === "basic" || kind === "move" || kind === "ult") && (!q.C.onOnly || q.C.onOnly.indexOf(kind) >= 0) : q.on === kind; }   // (is a MODIFY card waiting on this attack?)
function teamworkEchoes(a) { const L = a && a._twEcho; if (!L) return []; a._twEcho = null; return L.filter(e => e.r === _cb.round).map(e => e.C); }   // (a robot's form about to attack: js/circuitcards.js _ccModsOn)

// ── WHAT THEY CHANGE, asked where it is decided ──
// 10% more on an attack card's blow: of a card that adds damage to it (js/cardbattle.js _cbModsMerge)
function teamworkMult(m, before, after) { return m && m.twRec && after > before + 1e-9 ? 1 + TEAMWORK.boost : 1; }
function teamworkMods(L) {   // ... and what else of it grows: BLOOM BURST's healing; HONEYBANE's poison, a turn longer
    if (!L.some(m => m.twRec && (m.bloom > 0 || m.status === "poison"))) return L;
    return L.map(m => { if (!m.twRec) return m; const long = m.twRec.twS && teamworkMaker(m.twRec.id) === "honeybane" && m.status === "poison" && m.turns > 0; if (!long && !(m.bloom > 0)) return m; const o = Object.assign({}, m, { base: m.base || m }); if (long) o.turns = m.turns + TEAMWORK.longer; if (m.bloom > 0) o.bloom = m.bloom * (1 + TEAMWORK.boost); return o; });
}
function teamworkBloom(m, g, n, src) { if (m.twRec && m.twRec.twS && teamworkMaker(m.twRec.id) === "honeybane" && n > 0.5) _twHealNote(_cbHolderOf(_cbFrom(src)), g, n); }   // (BLOOM BURST the 2nd of its company: what it healed, again next round)
// KELVIN+CROSS's: can this creature neither miss nor be blocked now?
function teamworkSure(u) { if (!u || !teamworkOn()) return false; const H = _cbHolderOf(u), r = _twNow(H, "kelvin", "twS"); return (!!r && r.f === u) || (!!_twNow(H, "kelvin", "twB") && (H === _cb ? _cb.squad || [] : _cb.foes).indexOf(u) >= 0); }
// ELSEWHERE's: has it vanished? (Only while another of its side is in sight, as JUST A ROCK, and an attack over an area still finds it: js/rockmoves.js rockHid asks)
function teamworkGone(u) { if (!u || !teamworkOn()) return false; const H = _cbHolderOf(u), r = _twNow(H, "elsewhere", "twS"); return !!r && r.f === u && _twMates(H).some(g => g !== u); }
// motherwall's: a friend beside the one whose guard it is, while that guard is up: half of a blow on it. One friend: the first of them struck
function teamworkCover(t) { if (!t || t._cbBlock || !teamworkOn()) return 1; const r = _twNow(_cbHolderOf(t), "motherwall", "twS"), f = r && r.f; if (!f || f === t || !_twUp(f) || !f._cbBlock || (r.cov && r.cov !== t) || _cbHexDist(f, t) > 1) return 1; if (!r.cov) { r.cov = t; _coWord(t, "COVERED", _twCol("motherwall")); } return TEAMWORK.cover; }
// MOREWATT!'s: the round after, everything costs 1 less
function teamworkLess(H) { if (!teamworkOn()) return 0; const t = H && H.tc && H.tc.tw, L = t && t.morewatt; return L && L.length >= TEAMWORK.big && L.some(r => r.twB && r.r + 1 === _cb.round) ? TEAMWORK.less : 0; }
// GRUDGE HEAVY's: a blow of that creature's own attack landed: the enemy thrown back 1 hex, once an attack (js/helpers.js applyDamage); stopped by something, hurt again (js/cardbattle.js _cbPushes)
function teamworkHit(source, target, dmg) {
    if (!(dmg > 0) || _cb.twIn || !target || target.dead || !(target.health > 0) || !teamworkOn()) return; const s = _cbFrom(source), T = _cb.turn; if (!s || !T) return;
    const r = _twNow(_cbHolderOf(s), "grudge", "twS"); if (!r || r.f !== s || !((T.who === "act" && T.f === s) || (T.who === "foe" && T.a === s)) || _twFoes(_cbHolderOf(s)).indexOf(target) < 0) return;
    if (!T.twHit) T.twHit = new Set(); if (T.twHit.has(target)) return; T.twHit.add(target);
    const n = (_cb.pushQ || []).length; if (cardBattlePush(target, target.x - s.x, target.y - s.y, 1) && _cb.pushQ && _cb.pushQ.length > n) _cb.pushQ[_cb.pushQ.length - 1].twSlam = s;
}
function teamworkPushes(Q) { for (const q of Q) if (q.twSlam && q.n > 0 && q.k < q.n && q.t && _twUp(q.t) && !q.slammed) { q.slammed = true; _coWord(q.t, "SLAMMED", _twCol("grudge")); _twBlow(q.twSlam, q.t, TEAMWORK.slam); } }
// DOUBLE EIGHT's COUPON: shards a won battle pays more (js/circuit.js circuitWon)
function teamworkCoupon() { const L = _cb.tc && _cb.tc.tw && _cb.tc.tw.double8; return L && L.some(r => r.twB) ? TEAMWORK.coupon : 0; }
function teamworkState() { const o = {}; for (const [k, H] of [["you", _cb], ["rob", _cb.rob]]) if (H && H.tc && H.tc.tw) o[k] = Object.fromEntries(Object.entries(H.tc.tw).filter(e => e[1].length).map(([m, L]) => [m, { n: L.length, small: L.some(r => r.twS), big: L.some(r => r.twB) }])); return o; }   // (for the tests and the practice battles)
