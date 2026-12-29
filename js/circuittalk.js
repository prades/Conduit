// ── THE ROBOTS ABOVE THE CARRIERS EXPLAIN THEMSELVES (the owner, 2026-12-29: "I'm going to have the robots that are not the carriers [...] the ones above the carriers and these are like
// the more advanced robots. I want them to begin explaining their moves like with their cards and how their place style is in clever ways as they as you battle them whenever the battles
// play out the cards are revealed one by one if they trigger a instinct and mention instinct"). Asked in question boxes, the owner's picks: which robots, "Those four, and any robot above
// the Carriers later" (BRAK, SUDS, GRAVEL, SIR SALVAGE; OUT OF OFFICE since she came, 2026-12-29); where, "A speech line by the robot's name at the top"; the pace of the reveal, "Tap to continue"; how much, "Explain a card the
// first time, then keep it short"; the lines, "My drafts in each voice, you edit after"; what it explains, "What the card does and why now, truthfully"; Instinct, "The robot says it,
// naming the archetype"; and of when it waits: "I mean, it shouldn't just be cards. It should be like why they saved up for an attack or why now is the opportune time to use their
// ultimate". docs/FACILITY-CIRCUIT.md §2.14.
//   WHO        every robot of the Circuit that is not a Carrier (its id does not begin "carrier_").
//   WHAT       its play style, once, as its first form acts; each card it plays, as it is played (js/circuitcards.js _ccTell), one at a time; its moves: whom it goes for and why, a block
//              and why, its saving for its Ultimate, its Ultimate and its Secondary and why now; and its Instinct, as a card and its deed earn it (the archetype named).
//   TRUE       each line says what the card does (as its face says) and the reason the robot's plan really played it for (js/circuitcards.js: the conditions written there). A card with no
//              line of its own is said by its face's own words.
//   ONE BY ONE each is shown alone, in the robot's voice by its name under the turn's banner, its card beside it. THE FIRST TIME in a battle it is explained in full and the battle waits
//              for a tap (anywhere); after that a short call, which passes by itself.
//   OFF        `?talk=off`: no talk; `?talk=auto`: nothing waits. Nothing waits where no finger can tap (a test's page, an automated browser).
// EVERY LINE IS THE AGENT'S DRAFT, PROVISIONAL, for the owner to edit. {T}: the one of yours it goes for; {N}: how many; {MOVE}: its attack's name; {ARC}: the archetype ({AN}: a or an before it); {COST}, {HAS}.
const CIRCUIT_TALK = {
    on: true, hold: 80,              // hold: frames a short call stays (it never waits)
    lines: {
        brak: {
            style: "No secret to my game. I SLOW every one of yours first. Then the floor opens under whoever is bunched up.",
            prey: "{T} isn't SLOWED yet. So {T} is next.",
            hurt: "This one's hurt. It blocks, the others work.", guard: "Two of yours can reach this one. Guard up.",
            save: "I'm not spending this energy. SINKHOLE costs {COST}. I hold {HAS}.",
            sinkhole: "Two of yours close enough for one hole. That's what I saved for. SINKHOLE.",
            ult: "{MOVE}. Paid for, and it catches {N} of yours. Now.", second: "{MOVE}. I can pay for it, and it takes in {N} of yours.", tool: "{MOVE}. A tool, not a blow. I can pay for it, so it goes down now.",
            again: "{CARD}. Again.", plain: "{CARD}. {FACE}",
            inst: "{ARC} card, and the deed to match. That's Instinct. Mine goes up, and more Instinct is more cards a round.", instAgain: "{ARC}. Instinct.", variety: "Three kinds of card in one round. Instinct again.",
            cards: {
                pierce: "PIERCE. Straight through a BLOCK, and it SLOWS you. Slow first: that's the plan.",
                heavy_blow: "HEAVY BLOW. Half again as hard, and it shoves you a hex.",
                guard_break: "GUARD BREAK. You like to block. This goes through it and breaks it.",
                backlash: "BACKLASH. You hit this one. It hits back double.",
                finish: "FINISH. You're under a third of your health. Double damage. Stay down.",
                elem_surge: "ELEMENTAL SURGE. My SLOW lands for sure this time. No dice.",
                tremor_step: "TREMOR STEP. You're SLOWED from here, and my next MOVE goes a hex farther.",
                pay_dirt: "PAY DIRT. I dig spent energy back out of the piles. Yours too.",
                cave_in: "CAVE-IN. Every SLOWED one of yours near me takes a hit. I told you: slow first.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does nothing.",
            },
        },
        suds: {
            style: "If I may explain: I SOAK as many of yours as I can, one each, and let the current pull a straggler out of place. Nothing personal.",
            prey: "{T} is still dry. We'll see to that.",
            hurt: "Oh dear, this one is hurt. It will block while the others carry on.", guard: "Two of yours can reach this one, so it keeps its guard up. Sensible.",
            save: "I am keeping this energy for now: {COST} for the big one, and I hold {HAS}.",
            ult: "{MOVE}. It is paid for, and it takes in {N} of yours. Now seems the moment.", second: "{MOVE}. I can pay for it, and it takes in {N} of yours.", tool: "{MOVE}. A tool rather than a blow. I can pay for it, so down it goes.",
            again: "{CARD}, once more.", plain: "{CARD}, if I may: {FACE}",
            inst: "And there: {AN} {ARC} card and the action that goes with it. That is how Instinct rises, you know. Mine just did.", instAgain: "{ARC}. Instinct, thank you.", variety: "Three kinds of card in one round. A little more Instinct for that.",
            cards: {
                splash: "SPLASH. The ones beside my target are SOAKED too. Water does spread.",
                undertow: "UNDERTOW. I could not reach {T}, so the current brings {T} two hexes closer.",
                riptide: "RIPTIDE. Pushed back two hexes, and SOAKED. Mind the edge.",
                elem_surge: "ELEMENTAL SURGE. This hit SOAKS for certain. I would rather not leave it to chance.",
                high_water: "HIGH WATER. The fuller my deck, the harder this lands. I have kept it full.",
                spring_tide: "SPRING TIDE. My deck was running low, so six cards flow back into it from my discard pile.",
                wash_away: "WASH AWAY. Two statuses or more on mine: rinsed off, and a card recycled for each.",
                breakwater: "BREAKWATER. Each hit this block takes sends a card back into my deck.",
                crushing_tide: "CRUSHING TIDE. Everyone takes half a hit, and each SOAKED one loses a card off their deck. That is why I soak first.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does no damage. Gently does it.",
            },
        },
        gravel: {
            style: "No tricks. GRINDSTONE walks at whoever's nearest and chews. Chewing heals him. The other two hit the same one.",
            prey: "{T} is nearest. So {T} gets chewed. All of us, same one.",
            hurt: "This one's cracked. It blocks. GRINDSTONE never does.", guard: "Two of yours on this one. It blocks.",
            save: "Not spending. The big one costs {COST}. Got {HAS}.",
            ult: "{MOVE}. Paid up, and {N} of yours in it. Go.", second: "{MOVE}. Paid for. {N} of yours in it.", tool: "{MOVE}. Tool, not a hit. Paid for. Down it goes.",
            again: "{CARD}. Again.", plain: "{CARD}. {FACE}",
            inst: "{ARC} card, {ARC} done. That's Instinct. More Instinct, more cards.", instAgain: "{ARC}. Instinct.", variety: "Three kinds in a round. More Instinct.",
            cards: {
                charge: "CHARGE. He moved, so he hits half again as hard. Keep walking, keep hitting.",
                heavy_blow: "HEAVY BLOW. Harder hit, and you get shoved a hex.",
                breakthrough: "BREAKTHROUGH. Shoves you back and steps into your spot. Forward.",
                guard_break: "GUARD BREAK. Blocking? Goes through. Breaks it.",
                raw_power: "RAW POWER. Half again the damage. Nothing clever.",
                finish: "FINISH. You're under a third. Double damage.",
                heavy_load: "HEAVY LOAD. Hits harder for every card in my discard pile. Pile's big enough now.",
                dump_truck: "DUMP TRUCK. Couldn't reach you, so four of my own cards go on the pile and you all get shoved back a hex.",
                landslide: "LANDSLIDE. The whole discard pile comes down on you. Everyone it hits loses a card.",
                hold_the_line: "HOLD THE LINE. Next hit on each of mine: nothing.",
            },
        },
        salvage: {
            style: "I shall be plain with thee: my DEADWEIGHT rolleth at thy nearest, and the rest of us fall upon whoever BLEEDETH. We do not block.",
            styleLate: "Twice bested, I fight a longer game: I hold my line, I guard when hurt, and my Brawler hammereth PLATES upon himself ere he striketh.",
            prey: "{T} is our mark. We strike where the wound is.", preyLate: "{T} struck one of mine. Honour demandeth an answer.",
            hurt: "This one is sore wounded. It shall block, and the others press on.", guard: "Two of thine may reach this one. It keepeth its guard.",
            save: "I spend not this energy yet: the great blow asketh {COST}, and I hold {HAS}.",
            ult: "{MOVE}! 'Tis paid for, and {N} of thine stand within it. The hour is come.", second: "{MOVE}! I can pay its price, and {N} of thine stand within it.", tool: "{MOVE}! A tool, not a blow. I can pay its price, and so I use it.",
            again: "{CARD}, anew!", plain: "Behold, {CARD}! {FACE}",
            inst: "Mark it well: {AN} {ARC} card, and the deed done true. Thus riseth mine Instinct, and with it my hand of cards.", instAgain: "{ARC}! Mine Instinct riseth.", variety: "Three kinds of card in one round! Instinct once more.",
            cards: {
                precision_cut: "PRECISION CUT. Each of thine it striketh shall BLEED three turns. And we hunt the bleeding.",
                blood_thinner: "BLOOD THINNER. One of thine bleedeth already: now it bleedeth two turns longer.",
                charge: "CHARGE. It hath moved, and so striketh half again as hard.",
                heavy_blow: "HEAVY BLOW. A harder stroke, and thou art shoved a hex.",
                finish: "FINISH. Thou art under a third of thy health: a double stroke. Yield!",
                raw_power: "RAW POWER. Half again the damage, and naught else. Honest work.",
                hammered_in: "HAMMERED IN. Two cards of my hand, beaten into PLATES upon him. Each PLATE turneth aside some of every blow, all battle long.",
                layered_steel: "LAYERED STEEL. Each blow this block taketh forgeth another PLATE upon it.",
                brace: "BRACE. This block standeth until the end of next round.",
                iron_supplement: "IRON SUPPLEMENT. He swalloweth one of his PLATES and is healed. Waste not!",
                hand_me_down: "HAND-ME-DOWN. Every PLATE upon one of mine passeth to another.",
                battering_ram: "BATTERING RAM. He striketh harder for every PLATE he weareth, and keepeth them all.",
                shrapnel: "SHRAPNEL. His PLATES fly off as blows, thou BLEEDEST, and a card is burned from thy deck.",
                hold_the_line: "HOLD THE LINE. The next blow upon each of mine doth no harm.",
            },
        },
        // OUT OF OFFICE, BLOOM's robot in the Casino (WARDEN: she heals her hurt ones first and outlasts you; on main since build 2026-12-29m, another session's): warm, away, "love", a dance.
        // Hers by the owner's "any robot above the Carriers later". THE AGENT'S DRAFTS, PROVISIONAL, as the rest
        outofoffice: {
            style: "I'll tell you how I dance, love: I mend my hurt ones first, and I'm in no hurry. We strike when everyone feels well.",
            prey: "{T} is the nearest to us all. So that's who we dance with.",
            hurt: "This one's hurt, love. It blocks while I see to it.", guard: "Two of yours can reach this one. It keeps its guard up.",
            save: "I'm keeping this energy, love: {COST} for the big number, and I hold {HAS}.",
            ult: "{MOVE}. It's paid for, and it takes in {N} of yours. Now's the moment, love.", second: "{MOVE}. I can pay for it, and this is where it does the most.", tool: "{MOVE}. A tool, love, not a blow. I can pay for it, so I use it now.",
            again: "{CARD}, again, love.", plain: "{CARD}, love. {FACE}",
            inst: "There: {AN} {ARC} card, and the thing it's for really happened. That's Instinct, love. Mine went up, and I draw more for it.", instAgain: "{ARC}. Instinct, love.", variety: "Three kinds of card in one round. A little more Instinct.",
            cards: {
                mend: "MEND. My most hurt one within three hexes gets a quarter of its health back. I heal before I hit.",
                cleanse: "CLEANSE. Every harmful status off the one of mine that has the most.",
                restore: "RESTORE. All of mine heal a tenth, and each gains 1 energy.",
                stand_firm: "STAND FIRM. My most hurt one cannot drop below 1 health until its next turn. Nobody leaves the dance early.",
                heavy_blow: "HEAVY BLOW. Half again as hard, and a little shove.",
                finish: "FINISH. You're under a third of your health, love. Double damage.",
                bloom_burst: "BLOOM BURST. Each of mine beside the one it hits heals a tenth.",
                perennial: "PERENNIAL. All of mine heal for every card that has gone back into my deck this battle.",
                heavy_petal: "HEAVY PETAL. Hits harder for every card that has gone back into my deck this battle.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does no damage.",
            },
        },
    },
};
if (typeof location !== "undefined") { const q = /[?&]talk=(\w+)/.exec(location.search || ""); if (q && q[1] === "off") CIRCUIT_TALK.on = false; if (q && q[1] === "auto") CIRCUIT_TALK.auto = true; }
const _ctk = { el: null, key: "", catcher: null };
// does this robot talk? any robot above the Carriers that has its lines; never in the Circuit tutorial's lesson matches
function circuitTalkOf(R) { if (!CIRCUIT_TALK.on || !R || !R.id || /^carrier_/.test(R.id) || (typeof circuitTutorialLesson === "function" && circuitTutorialLesson())) return null; return CIRCUIT_TALK.lines[R.id] || null; }   // (a robot with no lines yet says nothing: its lines are written when it is made)
function _ctkState(R) { return R.talk || (R.talk = { q: [], cur: null, seen: {}, style: false, since: 0 }); }
// may the battle wait for a tap? only where a finger can: a real page with the battle's screen up, no automated browser, and not `?talk=auto`
function circuitTalkWaits() {
    if (CIRCUIT_TALK.auto || CIRCUIT_TALK.wait === false) return false; if (CIRCUIT_TALK.wait === true) return true;
    if (typeof document === "undefined" || typeof navigator === "undefined" || navigator.webdriver) return false;
    return typeof _cbEls !== "undefined" && !!_cbEls && !!_cbEls.scr && !!_cbEls.scr.isConnected;
}
function _ctkFill(s, o) { return String(s || "").replace(/\{(\w+)\}/g, (m, k) => o && o[k] !== undefined && o[k] !== null ? o[k] : m); }
function _ctkFace(C) { return String((C && (C.face || C.fx)) || "").replace(/<<|>>|\{\{|\}\}|\[\[|\]\]/g, "").replace(/<[^>]+>/g, "").trim(); }
function _ctkName(u) { return u ? (typeof unitTypeLabel === "function" ? unitTypeLabel(u) : "IT") : "ONE OF YOURS"; }
// one more thing to say: `key` is what it is of (said in full once a battle, a short call after); `full`, its line; `short`, its short call (none: nothing is said again)
function _ctkPush(R, key, full, short, card) {
    const S = _ctkState(R), first = !S.seen[key]; S.seen[key] = true; const text = first ? full : short; if (!text) return false;
    S.q.push({ text, card: card || null, wait: first && circuitTalkWaits(), first, at: 0 }); return true;
}
function _ctkStyle(R, L) { const S = _ctkState(R); if (S.style) return; S.style = true; const late = typeof circuitPlayLate === "function" && circuitPlayLate(R); _ctkPush(R, "style", (late && L.styleLate) || L.style, null, null); }
// A CARD IT PLAYS (js/circuitcards.js _ccTell): `a` the form that plays it (null: the robot itself, a TEAM card)
function circuitTalkCard(a, id, what) {
    const R = _ccRob(), L = circuitTalkOf(R), C = typeof CARD_CHANCE !== "undefined" ? CARD_CHANCE[id] : null; if (!L || !C) return false; _ctkStyle(R, L);
    const play = a && R.plays ? R.plays.get(a) : null, P = a && _cb.foePlan ? _cb.foePlan.get(a) : null, prey = (play && play.tgt) || (P && P.prey) || (a && (a._prey || a.currentTarget)) || null, o = { CARD: C.name, FACE: _ctkFace(C), T: _ctkName(prey && prey !== a ? prey : null) };   // (the one of yours the card is for: its own aim, else its form's prey)
    return _ctkPush(R, "card:" + id, _ctkFill(L.cards[id] || L.plain, o), _ctkFill(L.again, o), id);
}
// A MOVE OF ITS FORM (js/circuitcards.js circuitCardsSlot, as its turn is given): what it does this turn and why, from its plan's own reason
function circuitTalkMove(a, prey, res, cast) {
    const R = _ccRob(), L = circuitTalkOf(R); if (!L || !a) return false; _ctkStyle(R, L); const late = typeof circuitPlayLate === "function" && circuitPlayLate(R), o = { T: _ctkName(prey), N: cast && cast.n > 0 ? cast.n : 1 };
    if (res === "SINKHOLE") return _ctkPush(R, "move:sinkhole", _ctkFill(L.sinkhole || L.ult, Object.assign(o, { MOVE: "SINKHOLE", N: 2 })), null, null);
    if (res && typeof res === "object" && res.cast) { const c = typeof _cbAllCards === "function" ? _cbAllCards(a).find(x => x.kind === res.cast && (res.cast === "ult" || x.id === res.id)) : null; o.MOVE = String((c && c.name) || (res.cast === "ult" ? "ULTIMATE" : "SECONDARY")).toUpperCase();
        const tool = res.cast === "move" && typeof techSecondIs === "function" && techSecondIs(res.id);   // (a Technician's tool is no blow: it takes in nobody of yours, so its line says only what is true of it)
        return _ctkPush(R, "move:" + res.cast + ":" + (res.id || a.evolved || ""), _ctkFill(res.cast === "ult" ? L.ult : (tool && L.tool) || L.second, o), null, null); }
    if (res) return false;   // (a card as its turn, a hold or a walk away: its card is said by circuitTalkCard, the rest by the banner)
    // its plain turn: saving for SINKHOLE (QUAKE's DUSTJAW puts only free cards on its hits while it saves), else whom it goes for and why
    if (R.plan && R.plan.freeOnly && R.plan.freeOnly.has(a) && L.save && typeof _ccUltCost === "function") { o.COST = _ccUltCost(a); o.HAS = _ccOnN(R, a); if (Number.isFinite(o.COST) && _ctkPush(R, "move:save", _ctkFill(L.save, o), null, null)) return true; }
    if (prey && typeof _cbCanHit === "function" && _cbCanHit(a, prey, "basic")) return _ctkPush(R, "move:prey", _ctkFill((late && L.preyLate) || L.prey, o), null, null);
    return false;
}
// ITS FORM BLOCKS (js/circuitcards.js circuitCardsBlock): hurt, or on guard, by its plan's reason
function circuitTalkBlock(a) {
    const R = _ccRob(), L = circuitTalkOf(R); if (!L || !a) return false; _ctkStyle(R, L); const w = String((R.plan && R.plan.why && R.plan.why.get(a)) || a._ccWhy || "");
    return /HURT/.test(w) ? _ctkPush(R, "move:hurt", L.hurt, null, null) : /GUARD/.test(w) ? _ctkPush(R, "move:guard", L.guard, null, null) : false;
}
// ITS INSTINCT (js/circuitcards.js circuitArcTick): a card and its deed paid: the archetype named
function circuitTalkInst(k) {
    const R = _ccRob(), L = circuitTalkOf(R); if (!L || !k || typeof INSTINCT_ARC === "undefined") return false;
    if (k === "variety") return _ctkPush(R, "inst:variety", L.variety, L.variety, null);
    const o = { ARC: INSTINCT_ARC.label[k] || String(k).toUpperCase() }; o.AN = /^[AEIOU]/.test(o.ARC) ? "an" : "a"; return _ctkPush(R, "inst", _ctkFill(L.inst, o), _ctkFill(L.instAgain, o), null);
}
// what is said now: the first of its queue; a line that waits holds the battle's turns till it is tapped (js/cardbattle.js _cbTurnTick), a short call passes by itself
function _ctkSkipped() { return typeof _cbRead !== "undefined" && !!_cbRead && !!_cbRead.skip; }   // (SKIP TO END, the play-out's own button, js/cardbattle.js: nothing waits for the rest of this round)
function circuitTalkNow() { const R = _ccRob(); if (!R || !R.talk) return null; const S = R.talk; if (!S.cur && S.q.length) { S.cur = S.q.shift(); S.cur.at = _cbF(); } if (S.cur && S.cur.wait && _ctkSkipped()) { S.cur.wait = false; S.cur.at = _cbF(); } return S.cur; }
function circuitTalkHolds() { const c = circuitTalkNow(); return !!c && c.wait; }
function circuitTalkNext() { const R = _ccRob(); if (!R || !R.talk || !R.talk.cur) return false; R.talk.cur = null; circuitTalkNow(); return true; }   // (tapped, or its time is up)
function circuitTalkEnd() { const R = _ccRob(); if (R) R.talk = null; _ctkShow(null); }   // (the battle is over)
function circuitTalkTick() {   // every frame of a battle (js/cardbattle.js cardBattleTick): a short call's time, and the line shown
    const c = circuitTalkNow(); if (c && !c.wait && _cbF() - c.at >= CIRCUIT_TALK.hold) { circuitTalkNext(); } _ctkShow(circuitTalkNow());
}
// A TAP WHILE ITS LINE WAITS: anywhere goes on; on the play-out's own SKIP TO END (under the finger), the rest of the round is skipped, its talk with it
function circuitTalkTap(ev) {
    let skip = false; try { const L = ev && typeof document.elementsFromPoint === "function" ? document.elementsFromPoint(ev.clientX, ev.clientY) : []; skip = L.some(e => e && e.getAttribute && e.getAttribute("data-read") === "skip"); } catch (e) {}
    if (skip && typeof _cbReadSkip === "function") { const R = _ccRob(); if (R && R.talk) { R.talk.q = []; R.talk.cur = null; } _cbReadSkip(); _ctkShow(null); return "skip"; }
    circuitTalkNext(); return "next";
}
// THE LINE, by the robot's name under the turn's banner, its card beside it; while it waits, a tap anywhere goes on
function _ctkShow(c) {
    if (typeof document === "undefined" || !document.createElement || typeof _cbEls === "undefined" || !_cbEls || !_cbEls.scr) return;
    const R = _ccRob(), key = c ? c.text + "|" + (c.card || "") + "|" + (c.wait ? 1 : 0) : ""; if (key === _ctk.key && (!c || (_ctk.el && _ctk.el.isConnected))) return; _ctk.key = key;
    if (!c) { if (_ctk.el) _ctk.el.style.display = "none"; if (_ctk.catcher) _ctk.catcher.style.display = "none"; return; }
    if (!_ctk.el || !_ctk.el.isConnected) { const el = document.createElement("div"); el.id = "cbTalk"; _cbEls.scr.appendChild(el); _ctk.el = el;
        const k = document.createElement("div"); k.id = "cbTalkTap"; k.addEventListener("pointerdown", ev => { ev.preventDefault(); ev.stopPropagation(); circuitTalkTap(ev); }); _cbEls.scr.appendChild(k); _ctk.catcher = k; }
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"), face = c.card && typeof tacticFaceModel === "function" && typeof cardFaceHTML === "function" && tacticFaceModel(c.card) ? '<div class="ct-card">' + cardFaceHTML(tacticFaceModel(c.card)) + "</div>" : "";
    _ctk.el.className = (c.wait ? "ct-wait" : "") + (face ? " ct-has" : ""); _ctk.el.style.display = "";
    _ctk.el.innerHTML = face + '<div class="ct-say"><b>' + esc(R ? R.name : "") + "</b><span>" + esc(c.text) + "</span>" + (c.wait ? "<i>TAP TO GO ON</i>" : "") + "</div>";
    _ctk.catcher.style.display = c.wait ? "" : "none";
}
