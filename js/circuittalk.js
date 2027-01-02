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
// THE LINES: BRAK's the owner's picks in an interview, 2026-12-29 ("Must be cleverer witty stuff"), marked at his lines; then "You gotta do the rest of these by yourself": the rest
// are the agent's, in that vein, each still saying what its card really does and why it was played. {T}: the one of yours it goes for; {N}: how many; {MOVE}: its attack's name; {ARC}: the archetype ({AN}: a or an before it, {An} with a capital); {COST}, {HAS}; {LV}: its new Instinct level.
const CIRCUIT_TALK = {
    on: true, hold: 80,              // hold: frames a short call stays (it never waits)
    lines: {
        // BRAK (QUAKE): blunt, heavy, dry. HIS PLAY STYLE, HIS SAVING AND SINKHOLE: the owner's "Keep the current line" (2026-12-29); whom he goes for, "Spring in its step"; a hurt one,
        // "It's masonry"; on guard, "Two on one"; his Ultimate, "Rude to wait"; his Secondary, "Why hit one"; a tool, "Renovating"; his Instinct, "Pays me for it"; a card again, "You know
        // this one"; three archetypes, "Who says I only dig"; PIERCE, "Hold that block"; HEAVY BLOW, "Further away"; GUARD BREAK, "I noticed"; his catch phrase, "Feel that rumble?"; the +1s
        // between, "Ka Ching but not all the time". The rest the agent's, in that vein.
        brak: {
            style: "No secret to my game. I SLOW every one of yours first. Then the floor opens under whoever is bunched up.",
            prey: "{T}'s still got a spring in its step. I collect those.",
            hurt: "Hurt ones block. It's not cowardice. It's masonry.", guard: "Two on one? Where I'm from that's called an invitation to block.",
            save: "I'm not spending this energy. SINKHOLE costs {COST}. I hold {HAS}.",
            sinkhole: "Two of yours close enough for one hole. That's what I saved for. SINKHOLE.",
            ult: "{MOVE}. The bill's paid and {N} of you showed up. Be rude to wait.", second: "{MOVE}. Why hit one of you when {N} are lined up for it?", second1: "{MOVE}. I can pay for it, and {T} is standing right in it.", tool: "{MOVE}. It hurts no one. I'm renovating. You're in the way.",
            again: "{CARD}. You know this one.", plain: "{CARD}. {FACE}",
            inst: "See that? {An} {ARC} card, and then I actually did it. The game pays me for doing what I said I'd do. It's called Instinct. More of it, more cards.",
            instAgain: ["{ARC}. Paid again.", "{ARC}. Instinct. Ka-ching.", "{ARC}. Instinct."], variety: "TRIPLE PLAY. Three kinds of card in one round. Who says I only dig?",
            level: "Feel that rumble? Instinct {LV}. I draw {LV} a round now.",
            cards: {
                pierce: "PIERCE. Go on, hold that block. It goes straight through, and you leave SLOWED. Slow first: that's the plan.",
                heavy_blow: "HEAVY BLOW. Half again as hard, and you land a hex further away. You're welcome.",
                guard_break: "GUARD BREAK. You like to block. I noticed. This goes through it and takes the block with it.",
                backlash: "BACKLASH. You hit this one. It kept the receipt. Double damage.",
                finish: "FINISH. Under a third of your health, and I do double. The floor's that way.",
                elem_surge: "ELEMENTAL SURGE. Usually my SLOW is a coin toss. Not this time. I took the coin.",
                tremor_step: "TREMOR STEP. You're SLOWED from all the way over here, and my next MOVE goes a hex farther. I get closer. You get slower.",
                pay_dirt: "PAY DIRT. Spent energy doesn't vanish. It's just buried. I dig up to three back out, yours included.",
                cave_in: "CAVE-IN. Every SLOWED one of yours near me takes a hit. Remember when I said slow first? This is second.",
                ground_wire: "GROUND WIRE. First bit of fire or lightning to hit this block does half, and I keep a piece of it. Dirt conducts. Look it up.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does nothing. Swing away.",
            },
        },
        // SUDS (TIDE): gentle, polite, sorry about it. The agent's, in the vein the owner set for BRAK ("Must be cleverer witty stuff"; then "You gotta do the rest of these by yourself").
        // His catch phrase is from his own greeting.
        suds: {
            style: "If I may explain: I SOAK as many of yours as I can, one each, and let the current drag a straggler out of place. Nothing personal. Water never is.",
            prey: "{T} is still dry. That simply won't do.",
            hurt: "Oh dear, this one's sprung a leak. It will block while the others carry on.", guard: "Two of yours can reach this one, so up goes its guard. I do hate a pile-on.",
            save: "I am keeping this energy for now: {COST} for the big one, and I hold {HAS}. Patience is mostly waiting.",
            ult: "{MOVE}. It is paid for, and {N} of yours are standing in it. I am so sorry. Not sorry enough to wait.", second: "{MOVE}. {N} of yours in one splash. It would be wasteful not to.", second1: "{MOVE}. I can pay for it, and {T} is right where it lands.", tool: "{MOVE}. It harms nobody. Think of it as plumbing.",
            again: "{CARD}, once more. You remember.", plain: "{CARD}, if I may: {FACE}",
            inst: "And there: {AN} {ARC} card, and then the very thing it is for. That is how Instinct rises, you know. Mine just did. Do try it.",
            instAgain: ["{ARC}. Instinct, thank you.", "{ARC}. A little more Instinct. Lovely.", "{ARC}. Instinct."], variety: "TRIPLE PLAY. Three kinds of card in one round. I did not know I had it in me.",
            level: "Mind the filters, please. Instinct {LV}: I draw {LV} a round now.",
            cards: {
                splash: "SPLASH. The ones standing beside my target are SOAKED too. Water has no sense of personal space.",
                undertow: "UNDERTOW. I could not reach {T}, so the current fetches {T} two hexes closer. Door-to-door service.",
                riptide: "RIPTIDE. Pushed back two hexes, and SOAKED on the way. Mind the edge.",
                elem_surge: "ELEMENTAL SURGE. This hit SOAKS for certain. I would rather not leave your laundry to chance.",
                high_water: "HIGH WATER. The fuller my deck, the harder this lands. I have been saving up, you see.",
                spring_tide: "SPRING TIDE. My deck was running low, so six cards wash back into it from my discard pile. Nothing is ever really thrown away.",
                wash_away: "WASH AWAY. Two statuses or more on mine: rinsed right off, and a card recycled for each. Clean and thrifty.",
                breakwater: "BREAKWATER. Every hit this block takes sends a card back into my deck. Do keep hitting it.",
                crushing_tide: "CRUSHING TIDE. Everyone takes half a hit, and each SOAKED one loses a card off their deck. That is why I soak first. I did say.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does no damage. Gently does it.",
            },
        },
        // GRAVEL (GRIND): one-minded, deadpan. The agent's. His catch phrase is from his own challenge.
        gravel: {
            style: "No tricks. GRINDSTONE walks at whoever's nearest and chews. Chewing heals him. The other two hit the same one. That's the whole brochure.",
            prey: "{T} is nearest. So {T} gets chewed. We don't do menus.",
            hurt: "This one's cracked. It blocks. GRINDSTONE never does. He eats his feelings.", guard: "Two of yours on this one. It blocks. Even rocks can count to two.",
            save: "Not spending. The big one costs {COST}. Got {HAS}. Rocks are patient.",
            ult: "{MOVE}. Paid up, {N} of yours in it. Dinner bell.", second: "{MOVE}. {N} of yours in one bite. Efficient.", second1: "{MOVE}. Paid for. {T}'s in it.", tool: "{MOVE}. Hits nobody. Rocks have hobbies too.",
            again: "{CARD}. Same as before. Still works.", plain: "{CARD}. {FACE}",
            inst: "{ARC} card. Then I did it. That's Instinct. More Instinct, more cards. More cards, more chewing.",
            instAgain: ["{ARC}. Instinct.", "{ARC}. Instinct. Crunch.", "{ARC}. More."], variety: "TRIPLE PLAY. Three kinds of card in a round. Didn't know I knew three things.",
            level: "No stopping. No turning. Instinct {LV}. {LV} cards a round.",
            cards: {
                charge: "CHARGE. He moved, so he hits half again as hard. Walking is basically winding up.",
                heavy_blow: "HEAVY BLOW. Harder hit, and you get shoved a hex. Saves you the walk.",
                breakthrough: "BREAKTHROUGH. Shoves you back and takes your spot. Nice spot. Mine now.",
                guard_break: "GUARD BREAK. Blocking? Goes through. Breaks it. Rocks beat guards. Ask anyone.",
                raw_power: "RAW POWER. Half again the damage. Nothing clever. Clever's overrated.",
                finish: "FINISH. You're under a third. Double damage. Nearly dessert.",
                heavy_load: "HEAVY LOAD. Hits harder for every card in my discard pile. I've been throwing a lot away.",
                dump_truck: "DUMP TRUCK. Couldn't reach you. So four of my own cards go on the pile and you all get shoved back a hex. Beep. Beep.",
                landslide: "LANDSLIDE. The whole discard pile comes down on you. Everyone it hits loses a card. Told you I'd been saving rubbish.",
                double_shift: "DOUBLE SHIFT. One other card on this hit works twice. Same card. Twice the work. No overtime.",
                hold_the_line: "HOLD THE LINE. Next hit on each of mine: nothing. Like hitting a rock. Which it is.",
            },
        },
        // SIR SALVAGE (COLLECTOR): a Renaissance knight who collects scrap. The agent's. His catch phrase is from his own challenge.
        salvage: {
            style: "I shall be plain with thee: my DEADWEIGHT rolleth at thy nearest, and the rest of us fall upon whoever BLEEDETH. We do not block. Blocking is for those with fewer spare parts.",
            styleLate: "Twice bested, I fight a longer game: I hold my line, I guard when hurt, and my Brawler hammereth PLATES upon himself ere he striketh. I am told this is called learning.",
            prey: "{T} is our mark. We strike where the wound is. 'Tis not chivalrous, but 'tis effective.", preyLate: "{T} struck one of mine. Honour demandeth an answer. Honour is very demanding.",
            hurt: "This one is sore wounded. It shall block, and the others press on. A dented knight is still a knight.", guard: "Two of thine may reach this one. It keepeth its guard. Courage hath limits, and they number two.",
            save: "I spend not this energy yet: the great blow asketh {COST}, and I hold {HAS}. A collector knoweth how to save.",
            ult: "{MOVE}! 'Tis paid for, and {N} of thine stand within it. The hour is come, and it brought friends.", second: "{MOVE}! {N} of thine in a single stroke. A bargain, and I do love a bargain.", second1: "{MOVE}! I can pay its price, and {T} standeth within it.", tool: "{MOVE}! It woundeth no one. Even a knight must tinker.",
            again: "{CARD}, anew! Thou knowest it.", plain: "Behold, {CARD}! {FACE}",
            inst: "Mark it well: {AN} {ARC} card, and then the very deed. Thus riseth mine Instinct, and with it my hand of cards. Thou mayst do likewise. I pray thou dost not.",
            instAgain: ["{ARC}! Mine Instinct riseth.", "{ARC}! Instinct, and a fine sound it maketh.", "{ARC}! Onward."], variety: "TRIPLE PLAY! Three kinds of card in one round. A knight of many talents, most of them salvaged.",
            level: "Have at thee! Instinct {LV}: {LV} cards a round are mine.",
            cards: {
                precision_cut: "PRECISION CUT. Each of thine it striketh shall BLEED three turns. And we do hunt the bleeding. I did warn thee.",
                blood_thinner: "BLOOD THINNER. One of thine bleedeth already. Now it bleedeth two turns longer. I am nothing if not thorough.",
                charge: "CHARGE. It hath moved, and so striketh half again as hard. A running start is half the joust.",
                heavy_blow: "HEAVY BLOW. A harder stroke, and thou art shoved a hex. Pray, mind the furniture.",
                finish: "FINISH. Thou art under a third of thy health: a double stroke. Yield! No? Very well.",
                raw_power: "RAW POWER. Half again the damage, and naught else. Honest work, honestly done.",
                grudge_match: "GRUDGE MATCH. A tenth more harm in the blow. Should it fell thee, the good cards upon it return to my hand. I do so hate to part with things.",
                pierce: "PIERCE. Raise thy guard, by all means: the point goeth through it, and leaveth thee SLOWED. A slow foe is half pinned already.",
                tremor_step: "TREMOR STEP. The ground biddeth thee tarry: thou art SLOWED. Stay there, pray, whilst my companion taketh his aim.",
                hammered_in: "HAMMERED IN. Two cards of my hand, beaten into PLATES upon him. Each PLATE turneth aside some of every blow, all battle long. I never throw a thing away.",
                layered_steel: "LAYERED STEEL. Each blow this block taketh forgeth another PLATE upon it. Strike on! Thou art my blacksmith.",
                brace: "BRACE. This block standeth until the end of next round. I have nowhere else to be.",
                heat_sink: "HEAT SINK. Thy fire and thy frost do but half against this block, and of each I keep a little energy. I collect that too.",
                iron_supplement: "IRON SUPPLEMENT. He swalloweth one of his PLATES and is healed. Waste not, want not!",
                hand_me_down: "HAND-ME-DOWN. Every PLATE upon one of mine passeth to another. A fine old family tradition.",
                battering_ram: "BATTERING RAM. He striketh harder for every PLATE he weareth, and keepeth them all. Fashion and function.",
                shrapnel: "SHRAPNEL. His PLATES fly off as blows, thou BLEEDEST, and a card is burned from thy deck. Mind the loose bits!",
                hold_the_line: "HOLD THE LINE. The next blow upon each of mine doth no harm. Do try again later.",
            },
        },
        // OUT OF OFFICE, BLOOM's robot in the Casino (WARDEN: she heals her hurt ones first and outlasts you; on main since build 2026-12-29m, another session's): warm, away, "love", a dance,
        // an away message. Hers by the owner's "any robot above the Carriers later". The agent's. Her catch phrase is from her own greeting.
        outofoffice: {
            style: "I'll tell you how I dance, love: I mend my hurt ones first, and I'm in no hurry. We strike when everyone feels well. I'm away, not careless.",
            prey: "{T} is the nearest to us all. So that's who we dance with. Do try to keep up, love.",
            hurt: "This one's hurt, love. It blocks while I see to it. Your blows will be answered in the order they were received.", guard: "Two of yours can reach this one, so it keeps its guard up. It will get back to you shortly.",
            save: "I'm keeping this energy, love: {COST} for the big number, and I hold {HAS}. All good things arrive after a short delay.",
            ult: "{MOVE}. It's paid for, and {N} of yours are in it. Thank you for your patience, love. This is what it was for.", second: "{MOVE}. I can pay for it, and this is where it does the most. Timing is everything in a dance.", second1: "{MOVE}. I can pay for it, and this is where it does the most. Timing is everything in a dance.", tool: "{MOVE}. A tool, love, not a blow. It hurts nobody. I do that sometimes.",
            again: "{CARD}, again, love. You've had this one.", plain: "{CARD}, love. {FACE}",
            inst: "There: {AN} {ARC} card, and then the thing it's for really happened. That's Instinct, love. Mine went up, and I draw more for it. This message was sent automatically.",
            instAgain: ["{ARC}. Instinct, love.", "{ARC}. Instinct. Noted with thanks.", "{ARC}. A little more Instinct."], variety: "TRIPLE PLAY. Three kinds of card in one round, love. Not bad for someone who isn't here.",
            level: "Shall we dance? Instinct {LV}: I draw {LV} a round now, love.",
            cards: {
                mend: "MEND. My most hurt one within three hexes gets some of its health back. I heal before I hit. It's only polite.",
                cleanse: "CLEANSE. Every harmful status off the one of mine that has the most. Consider it returned to sender.",
                restore: "RESTORE. All of mine heal a little, and each gains 1 energy. A little something while you wait.",
                stand_firm: "STAND FIRM. My most hurt one cannot drop below 1 health until its next turn. Nobody leaves the dance early.",
                heavy_blow: "HEAVY BLOW. Half again as hard, and a little shove. I do reply eventually, love.",
                finish: "FINISH. You're under a third of your health, love. Double damage. I did say I'd get back to you.",
                bloom_burst: "BLOOM BURST. Each of mine standing beside the one it hits heals a tenth. Even my attacks are good for somebody.",
                high_dose: "HIGH DOSE. This round my Honeybane cards heal twice as much, and their poison stays twice as long. Do call if symptoms persist.",
                reorder: "REORDER. The next Honeybane card I play comes straight back to my hand, love. I do hate to run out.",
                late_bloom: "LATE BLOOM. This one dances last tonight, and hits half again as hard for the wait. Save it a place, love.",
                perennial: "PERENNIAL. All of mine heal for every card that has gone back into my deck this battle. Things do come back around.",
                heavy_petal: "HEAVY PETAL. Hits harder for every card that has gone back into my deck this battle. I've been recycling.",
                hold_the_line: "HOLD THE LINE. The next hit on each of mine does no damage. Please leave your blow after the tone.",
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
// SOMETHING OF ITS OWN (js/tournament.js: BLAZE's REDLINE, PROMO's next sponsor): its line `k`, in full once a battle (once for each `key`)
function circuitTalkSay(R, k, o, key) { const L = circuitTalkOf(R); if (!L || !L[k]) return false; _ctkStyle(R, L); return _ctkPush(R, key || k, _ctkFill(L[k], o), null, null); }
// A MOVE OF ITS FORM (js/circuitcards.js circuitCardsSlot, as its turn is given): what it does this turn and why, from its plan's own reason
function circuitTalkMove(a, prey, res, cast) {
    const R = _ccRob(), L = circuitTalkOf(R); if (!L || !a) return false; _ctkStyle(R, L); const late = typeof circuitPlayLate === "function" && circuitPlayLate(R), o = { T: _ctkName(prey), N: cast && cast.n > 0 ? cast.n : 1 };
    if (res === "SINKHOLE") return _ctkPush(R, "move:sinkhole", _ctkFill(L.sinkhole || L.ult, Object.assign(o, { MOVE: "SINKHOLE", N: 2 })), null, null);
    if (res && typeof res === "object" && res.cast) { const c = typeof _cbAllCards === "function" ? _cbAllCards(a).find(x => x.kind === res.cast && (res.cast === "ult" || x.id === res.id)) : null; o.MOVE = String((c && c.name) || (res.cast === "ult" ? "ULTIMATE" : "SECONDARY")).toUpperCase();
        const tool = res.cast === "move" && typeof techSecondIs === "function" && techSecondIs(res.id);   // (a Technician's tool is no blow: it takes in nobody of yours, so its line says only what is true of it)
        return _ctkPush(R, "move:" + res.cast + ":" + (res.id || a.evolved || ""), _ctkFill(res.cast === "ult" ? L.ult : (tool && L.tool) || (o.N < 2 && L.second1) || L.second, o), null, null); }   // (second1: a Secondary that takes in one of yours, so "why hit one when N are lined up" is said only of two or more)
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
    const o = { ARC: INSTINCT_ARC.label[k] || String(k).toUpperCase() }, S = _ctkState(R); o.AN = /^[AEIOU]/.test(o.ARC) ? "an" : "a"; o.An = o.AN === "an" ? "An" : "A";
    const A = [].concat(L.instAgain), again = A[(S.instN = (S.instN | 0) + 1) % A.length];   // (the +1s after the first: one of a few short calls, in turn: the owner, "Ka Ching but not all the time")
    return _ctkPush(R, "inst", _ctkFill(L.inst, o), _ctkFill(again, o), null);
}
// A NEW INSTINCT LEVEL (js/circuitcards.js circuitInstTick): ITS CATCH PHRASE, every time (the owner, 2026-12-29: "They should say their catch phrase every time they get an instinct
// level"; asked when: "At each new Instinct level"): it never waits
function circuitTalkLevel(lv) {
    const R = _ccRob(), L = circuitTalkOf(R); if (!L || !L.level || !(lv > 0)) return false; _ctkState(R).q.push({ text: _ctkFill(L.level, { LV: lv }), card: null, wait: false, first: false, at: 0 }); return true;
}
// what is said now: the first of its queue; a line that waits holds the battle's turns till it is tapped (js/cardbattle.js _cbTurnTick), a short call passes by itself
function _ctkSkipped() { return typeof _cbRead !== "undefined" && !!_cbRead && !!_cbRead.skip; }   // (SKIP TO END, the play-out's own button, js/cardbattle.js: nothing waits for the rest of this round)
// ONE BOX AT A TIME (2027-01-02, seen in PROMO's battle): its hello as the fight begins (js/circuit.js _ciTalk, the big talk box) is said to its end before its first line here: till then that line came up over it, and since
// the world stands still under a line that waits, the hello stayed there half typed. The turns wait for both (circuitTalkHolds); the world goes on meanwhile, so the hello types out and goes, or is tapped away.
function _ctkHello(R) { const d = typeof dialogueCurrent === "function" ? dialogueCurrent() : null; return !!d && !d.hold && !d.choices && !!R && String(d.key || "").indexOf("circuit:" + R.id + ":challenge") === 0 && !_ctkSkipped(); }
function circuitTalkNow() { const R = _ccRob(); if (!R || !R.talk) return null; const S = R.talk; if (!S.cur && S.q.length && !_ctkHello(R)) { S.cur = S.q.shift(); S.cur.at = _cbF(); } if (S.cur && S.cur.wait && _ctkSkipped()) { S.cur.wait = false; S.cur.at = _cbF(); } return S.cur; }
function _ctkWaits() { const c = circuitTalkNow(); return !!c && c.wait; }   // (a line up, waiting for a tap)
function circuitTalkHolds() { if (_ctkWaits()) return true; const R = _ccRob(), S = R && R.talk; return !!S && !S.cur && S.q.length > 0 && S.q[0].wait && _ctkHello(R); }   // (or about to be: after its hello)
// THE WORLD STANDS STILL WHILE A LINE WAITS (the owner, 2026-12-29: "I got taken out by a creature when the chat box is up, and the creature just continues to attack while the chat box is up. It
// happened with Out of Office, and now it happened with Brack"). Till then only the battle's turns waited (_cbTurnTick): the creature whose turn it was stayed free, and since its turn is ended by
// the turns' own clock, it struck again and again for as long as the line was up; a Secondary or an Ultimate under way went on too. Now the game's whole step is not taken while a line waits
// (js/game.js render): nobody moves, nothing in flight lands, no clock runs, and the picture stays as it was; the tap takes the next step. The line is put up from here, since the battle's own
// tick does not run meanwhile. Never a stand-still that nobody can end: on a real page it holds only with the line and its tap catcher on the page.
function circuitTalkFreezes() {
    if (typeof cardBattleActive !== "function" || !cardBattleActive() || !_ctkWaits()) return false;
    _ctkShow(circuitTalkNow());
    if (typeof document !== "undefined" && document.createElement && typeof _cbEls !== "undefined" && _cbEls && _cbEls.scr && _cbEls.scr.isConnected && !(_ctk.el && _ctk.el.isConnected && _ctk.catcher && _ctk.catcher.isConnected && _ctk.catcher.style.display !== "none")) return false;
    // THE PICTURE UNDER A WAITING LINE IS THE BATTLE'S (the owner, 2027-01-01, with a picture: OUT OF OFFICE's line on STEADY up over a black screen, "it just lapsed that needed one tap"). A card
    // played is shown with its player alone before it (js/cardplay.js), and a big play with its creature alone (js/montage.js): each draws the 3D view's canvas with nothing but that body, and
    // leaves it so for the game's next frame to draw the battle again. With a line waiting no frame was drawn, so the battle stayed black till the tap. Now one frame is let through after each
    // such show (a sixtieth of a second of the game, and the battle's picture), then the world stands still as before.
    const shows = (_cb.cardPlays | 0) + (_cb.montages | 0), busy = (typeof cardPlayHolds === "function" && cardPlayHolds()) || !!(_cb.cpq && _cb.cpq.length);
    if (shows !== _ctk.shows && !busy) { _ctk.shows = shows; return false; }
    return true;
}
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
