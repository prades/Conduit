// THE CARD POP-OUT (docs/CARD-WORDS.md; the owner, 2026-12-25: "when you tap the card, it makes it bigger, and then you can tap away to close the card [...] We'll have it all right next to it, it'll
// describe some elements about the card and how the game is played and how this why the card would be useful"; "I want a smaller pop out, that's kind of see-through [...] that can be seen in the card
// battle"; "it lets followers know about things that they might not know that the card provides them"; "they'll also say like this will increase your instinct if played in conjunction with another
// card"). A small pane of glass beside a card: HOW it is played (one line, by its type), GOOD TO KNOW (a rule of the game the card's own words do not say), INSTINCT (made from the card's own element,
// so it is the rule js/cardbattle.js ARCHETYPES plays by), when to play it and when not, and a word or two explained. In a battle it also names what it pairs with NOW, from your hand and your squad.
//   cardInfo(c)            the words: c { k: "tactic", id } | { k: "attack", f, kind, id } | { k: "equip", c } | { k: "energy", el } | { k: "option", id }
//   cardInfoHTML(I, live)  the pane's insides, for every screen that shows a card big
//   cardInfoSync()         the battle's: beside the card risen in the fan (js/cardfan.js _cf.up), made when it rises, gone when it comes down. No work in a frame
// Every number here is read from the rules' own tables. THE WORDS ARE THE AGENT'S, PROVISIONAL.

// a word on a card, said in one line (js/cardface.js CARD_FACE_STATUS and the others a face marks). null: its card says it
const CARD_WORDS = {
    POISONED: "it hits 40% weaker, but loses no health.",
    SOAKED: "electric, ice and toxic hits on it do +25%. It may lose a turn.",
    BURNING: "it loses health each turn. Slashing, Piercing and Crushing hits on it do +25%.",
    BLEEDING: "it loses health each turn. Hit again, the turns start over.",
    SHREDDED: "every hit on it does +25% damage.",
    SLOWED: "it walks fewer hexes.",
    STUNNED: "it loses its turn.",
    GLITCHED: "it loses its next attack.",
    BLINDED: "half its attacks miss.",
    ROOTED: "it cannot walk. It can still attack.",
    SHIELDED: "the shield is used up before its health.",
    BLOCK: "halves physical damage. Element damage gets through.",
    DUMP: "moves the top card of the enemy's deck to their discard pile. They lose it unplayed.",
    "ON ICE": "one card out of your hand, taken back from the next round on. A tactic card then costs 1 less, once.",
    SAVED: "each round, the first CORE card you pay for puts 1 of that energy back into your deck.",
    RECYCLE: "puts cards from your discard pile back into your deck. BURNED cards never come back.",
    DIG: "takes the last energy cards spent before this round, from both sides' discard piles, to your hand. What was theirs is yours from then on.",
    DUG: "energy that a DIG card brought to your hand, from either side's discard pile.",
    TRADE: "swaps a card of your hand for any card in your discard pile that was there before this round.",
    FORGE: "hammers a tactic card onto a follower as a PLATE. The card is out of your hand till that follower is knocked out.",
    FORGES: "hammers the card onto it as a PLATE, for the rest of the battle.",
    PLATE: "a tactic card worn as armour: 8% less damage taken, up to 5 of them. If its follower is knocked out, it goes to your discard pile.",
    PLATES: "tactic cards worn as armour: 8% less damage taken each, up to 5. If their follower is knocked out, they go to your discard pile.",
    BURN: "takes the card out of the battle. It is not in the discard pile, and nothing brings it back.",
    BURNED: "out of this battle once used. The next battle's deck has it again.",
    DRAW: "takes the top card of your deck, energy or tactic. What your hand has no room for stays in the deck.",
    PUSH: "moves an enemy away. Bosses do not move.",
    PULL: "moves an enemy closer. Bosses do not move.",
    DEFEATED: "out of the battle, whatever its health."
};
function _ciEl(el) { return typeof energyLabel === "function" ? energyLabel(el) : String(el).toUpperCase(); }
function _ciTide() { if (typeof _cb === "undefined" || _cb.phase !== "on" || typeof cardRecyclable !== "function" || !cardWaysOn()) return ""; const n = cardRecyclable(_cb).length; return "Now " + n + (n === 1 ? " card" : " cards") + " can come back. "; }   // (SPRING TIDE, in a battle: what it would find)
function _ciPile() { if (typeof _cb === "undefined" || _cb.phase !== "on" || typeof cardDiscardN !== "function" || !_cb.tc || !cardWaysOn()) return ""; return "Now " + cardDiscardN(_cb) + " in your discard pile. "; }   // (ROCK's cards, in a battle)
function _ciDig() { if (typeof _cb === "undefined" || _cb.phase !== "on" || typeof cardDigList !== "function" || !_cb.tc || !cardWaysOn()) return ""; const L = cardDigList(_cb, 99), k = L.filter(c => c.H !== _cb).length; return "Now " + L.length + " to dig, " + k + " of them theirs. The newest come first. "; }   // (PAY DIRT, DIRTY WORK, in a battle)
function _ciIced() { return typeof _cb === "undefined" || _cb.phase !== "on" || !_cb.tc || typeof cardIce !== "function" || !cardBattleDeckOn() || cardIce(_cb) ? "" : "Nothing is on ice now. "; }   // (DEEP FREEZE, in a battle)
// REFUND (js/cardburn.js): the line of a KELVIN+CROSS card's pane that goes on an attack and costs something
function _ciRefund(c) { return c.k === "tactic" && typeof cardIsRefund === "function" && cardBattleOneHand() && cardIsRefund(c.id) && tacticCost(c.id) > 0 ? "if the attack lands, 1 energy you paid goes back into your deck, once an attack." : ""; }
// SAVE and WARRANTY (js/cardburn.js): the lines of a CORE card's pane that costs something, and of a motherwall guard card's; in your round, whether SAVE is still to come
function _ciSave(c) {
    if (c.k !== "tactic" || typeof cardIsCore !== "function" || !cardIsCore(c.id) || !cardBattleOneHand() || !(tacticCost(c.id) > 0) || c.id === "nest_egg") return ""; const N = _cb.phase === "on" && _cb.tc ? cardSaveNext(_cb) : null;
    return N ? CARD_CHANCE[N.id].name + " saves this round's energy." : "the first CORE card you pay for in a round puts 1 of that energy back into your deck.";
}
function _ciWarranty(c) { if (c.k !== "tactic" || typeof cardIsWarranty !== "function" || !cardIsWarranty(c.id) || !cardBattleOneHand()) return ""; const C = CARD_CHANCE[c.id];
    return "back into your deck if " + (C.team ? "none of yours takes damage" : C.intercept || C.cover ? "the ally it guards takes no damage" : C.wall ? "nobody it guards takes damage" : C.firm ? "that follower takes no damage" : C.bait ? "none of your other followers takes damage" : "it takes no damage") + (C.brace ? " till then." : " this round."); }
// NEVER HERE (js/cardburn.js): the line of an ELSEWHERE card's pane; in your round, how it stands with this one
function _ciHere(c) {
    if (c.k !== "tactic" || typeof cardIsHere !== "function" || !cardIsHere(c.id) || !cardBattleOneHand()) return ""; if (_cb.phase === "on" && _cb.tc) { if (cardHereOut(_cb, c.id)) return "out of your discard pile. It is BURNED once played."; if (cardHereUsed(_cb)) return "used this round. Again next round."; }
    return "play it once more straight from your discard pile, then it is BURNED. One card a round.";
}
// STAYS FRESH (js/cardburn.js): the line of a NEWPEAK card's pane
function _ciFresh(c) { return c.k === "tactic" && typeof cardIsFresh === "function" && cardIsFresh(c.id) && cardBattleOneHand() ? "not played, it stays in your hand next round, and you still draw all your new cards. Your hand holds 7." : ""; }
// SIDE EFFECTS (js/cardburn.js): what the poison takes, of the follower picked in your battle, else in words
function _ciSide() { const f = typeof _cb !== "undefined" && _cb.phase === "on" && _cb.popPick && _cb.popPick.isFollower && _cb.popPick.power > 0 ? _cb.popPick : null, n = f ? Math.round(f.power * FOLLOWER_POISON.perTick * Math.floor(_cbTurnFrames(1) / DOT_TICK) * (typeof defenseMult === "function" ? defenseMult(f, null) : 1)) : 0; return "On your side, POISONED costs " + (n ? "about " + n + " health" : "health") + " each turn. "; }
// MULTIPACK (js/cardburn.js): the line of a MOREWATT! card's pane; in your round, whether it is on now
function _ciPack(c) {
    if (!(c.k === "tactic") || typeof cardIsPack !== "function" || !cardIsPack(c.id) || !cardBattleOneHand()) return ""; const rule = "the 2nd MOREWATT! card you play in a round costs 1 less.", L = _cb.phase === "on" && _cb.tc ? cardRound(_cb).filter(x => x.pack) : [];
    return !L.length ? rule : L.some(x => x.second) ? "used this round. Again next round." : "this one is your 2nd this round: 1 less.";
}
function _ciList(a, w) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + (w || "and") + " " + a[a.length - 1]; }
function _ciOdds() { return Math.round((typeof CARD_BATTLE !== "undefined" && typeof primaryStatusOdds === "function" ? primaryStatusOdds({ evolved: "quillstone" }, true) : 0.15) * 100) + "%"; }   // (a follower's own status, a hit, in a card battle)
function _ciLive(ids) { const on = typeof ELEMENTS !== "undefined" ? ELEMENTS.map(e => e.id) : ids; return ids.filter(e => on.indexOf(e) >= 0).map(_ciEl); }   // (only elements the game has)
function _ciStrong(el) { return typeof ELEMENT_BEATS !== "undefined" ? _ciLive(ELEMENT_BEATS[el] || []) : []; }
function _ciWeak(el) { return typeof ELEMENT_BEATEN_BY !== "undefined" ? _ciLive(ELEMENT_BEATEN_BY[el] || []) : []; }
function _ciForms(type) { return typeof DMG_FORM === "undefined" || typeof EVOLUTIONS === "undefined" ? [] : Object.keys(DMG_FORM).filter(k => DMG_FORM[k].main === type && EVOLUTIONS[k] && !EVOLUTIONS[k].legacy).map(k => EVOLUTIONS[k].name); }

// EACH TACTIC CARD: [good to know, play it when, not when]. A function: its words read the rules as it is asked
const CARD_INFO_TACTIC = {
    // the class cards
    heavy_blow:    ["It makes the whole hit physical, so the element wheel no longer counts, for or against you.", "The enemy resists its element", "The enemy may BLOCK: more of it is stopped"],
    guard_break:   ["A blocked attack loses every card on it. This one ends the block first, so the others still work.", "The enemy is BLOCKING", "It is not: this adds nothing"],
    elem_surge:    () => ["A follower's own status lands only " + _ciOdds() + " of the time. This makes it certain.", "Its attack hits several enemies", "It has no status of its own"],
    perfect_block: ["No BLOCK stops element damage, not even this one. It stops all of the physical part.", "A strong physical hit is coming", "The attack is Elemental: it goes straight through"],
    counter:       ["The hit back is free: no energy, no turn. It waits for a hit that a BLOCK can stop.", "Enemies are sure to attack it", "Nobody can reach it"],
    quick_step:    ["Walking costs no energy, so walk in with the 1st order and attack with the 2nd.", "It is one walk short of its target", "It has only one useful thing to do"],
    focus:         ["It doubles a Secondary or an Ultimate too. Save it for the big one.", "Its next attack is a big one", "It could finish an enemy now: this is its turn"],
    rally:         ["It works the moment you play it, so your allies are healed before the enemies act.", "Two allies are hurt or carry a status", "It fights alone"],
    tag_team:      ["The bonus goes to whoever hits next. The fastest follower attacks first.", "A fast follower tags for a strong one", "It attacks last"],
    overcharge:    ["It doubles the energy bonus too, so load an Ultimate with energy first.", "The hit ends the fight", "You need that follower next round"],
    cover:         ["The ally takes nothing at all, element damage included. The hit lands on this follower.", "A healthy follower stands by a hurt one", "It is hurt too"],
    // toxic
    seep:          () => ["A follower's own status lands only " + _ciOdds() + " of the time. A card's always lands. DUMP: their top card is discarded, 1 an attack.", "On their hardest hitter, before it attacks", "It is POISONED already"],
    fester:        ["Any harmful status counts, and it can come from another card on the same round.", "An ally puts a status on it first", "The enemy has no status: no bonus"],
    linger:        ["It is the follower's whole turn. Three statuses on one enemy: each lasts longer, and 3 of their cards are gone.", "It carries two or more statuses", "It carries no status"],
    contagion:     ["The poison needs a start: hit one enemy with SEEP, then spread it.", "Enemies stand side by side", "They stand apart"],
    corrode:       ["The +25% is for your whole squad, so attack with this follower first.", "The others attack the same enemy after it", "It attacks last"],
    virulence:     ["Every enemy it hits, every time. An attack that hits many poisons them all.", "Its Secondary hits several enemies", "The battle is nearly over"],
    noxious_cloud: ["It counts from where the follower stands. Walk in one round, play it the next.", "Two or more enemies are close", "Only one is in the cloud: SEEP is cheaper"],
    reap_the_rot:  ["It takes the statuses off, so you gain energy but the enemy recovers.", "The enemy is about to fall anyway", "You still need those statuses on it"],
    pass_it_on:    ["It works at once, before the enemy acts. A POISONED enemy hits 40% weaker. Two of yours with the same status pass on one.", "Two or more statuses are on your squad", "Your squad carries only one"],
    double_dose:   () => [_ciSide() + "PASS IT ON gives it to an enemy.", "The hit could finish an enemy", "Your follower is nearly out"],
    bitter_end:    ["Statuses the enemy gave it count too. DOUBLE DOSE and HEAD RUSH on it make this one stronger.", "It carries two statuses or more", "It carries none: no bonus"],
    head_rush:     () => [_ciSide() + "The cards are yours to play this round.", "You hold PASS IT ON, or need one more card", "Your hand is nearly full"],
    cold_sweat:    () => [_ciSide() + "Element damage goes through a BLOCK, this one too.", "A strong physical hit is coming", "The attack is Elemental: it goes straight through"],
    // the thirteen of 2027-01-02 (js/companycards.js)
    ground_wire:   ["It works on the two hits no BLOCK stops: Elemental and Earthquake. Any other hit is halved by the BLOCK, as ever. The energy can be spent next round.", "A Mage is about to hit this follower", "The enemies near it hit with their bodies"],
    heat_sink:     ["It works on the two hits no BLOCK stops: Elemental and Earthquake. The energy can be spent next round.", "Two or more Elemental hits are coming at it", "One hit at most: GROUND WIRE is cheaper"],
    detour:        ["It works on the two hits no BLOCK stops: Elemental and Earthquake. The energy goes to whoever has the least as the hit lands.", "An Elemental hit is coming, and another needs the energy", "This one needs the energy itself: GROUND WIRE"],
    breaker_box:   ["It works on the two hits no BLOCK stops: Elemental and Earthquake. Only the first one: the next does all its damage.", "A big Elemental hit or an Ultimate is coming", "Many small hits are coming: HEAT SINK"],
    full_throttle: ["It counts the other GRUDGE HEAVY cards on the same attack, put on before it or after it.", "Two or more GRUDGE HEAVY cards are on the attack", "It is the only one: +10%"],
    grudge_match:  ["The cards stay in your hand through the next round. BURNED cards do not come back, nor does this one.", "It will finish an enemy, with GRUDGE HEAVY cards on it", "The enemy will live through it"],
    double_shift:  ["It picks the strongest one that can work twice: its damage, its push, its turns of BURNING or BLEEDING. Put it on before or after.", "INFERNO LASH, BREAKTHROUGH or WRECKING BALL is on the attack", "No other GRUDGE HEAVY card is on it: it does nothing"],
    calibrate:     ["Every KELVIN+CROSS card has a REFUND: a hit gives back 1 energy it cost. With this one, all of it, back into your deck.", "Dear KELVIN+CROSS cards are on the attack", "The attack cannot miss, and nothing else is on it"],
    cryostasis:    ["You pick the card. It can come back from next round on, and needs 1 ICE energy in your bank till then. Twice: double the damage, push or turns.", "You hold a dear KELVIN+CROSS card you cannot pay for yet", "You need the card now"],
    double_tap:    ["The second hit has the same cards on it as the first. With an Ultimate or a Secondary, once for each enemy.", "PIERCE, FINISH or CALIBRATE is on the same attack", "No other KELVIN+CROSS card is on it: nothing"],
    high_dose:     ["It is nobody's turn. It counts for HONEYBANE cards already put on an attack this round, and only until the round ends.", "You hold two HONEYBANE cards that heal or poison", "You hold one: play that one"],
    reorder:       ["It is nobody's turn. It waits for your next HONEYBANE card this round; the card that comes back costs its energy again.", "You want the same HONEYBANE card twice", "You cannot pay for it twice"],
    time_release:  ["Every other HONEYBANE card of the round counts, whoever played it. HIGH DOSE counts, and doubles the turns too.", "It is the last HONEYBANE card you play this round", "It is the first: 1 turn of poison"],
    expiration_date: ["Every card they play or lose fills their discard pile. SEEP, LINGER and BAD BATCH fill it faster.", "Late in the battle, on your hardest hitter", "The battle has just begun"],
    bad_batch:     ["It is the follower's whole turn. You see which cards they lost in the battle log.", "Nobody is in reach yet", "You can finish an enemy this round"],
    // water
    crushing_tide: ["It reaches every enemy at any distance. SOAK them first, with SPLASH or a Water follower: each soaked one costs them a deck card for good.", "Two or more enemies are SOAKED", "One enemy is left: a basic hit does more"],
    splash:        ["The enemy you hit is not SOAKED, only those beside it. Electric, ice and toxic hits then do +25% to them.", "An electric, ice or toxic ally attacks next", "The enemy stands alone"],
    undertow:      ["It works before anyone attacks, so an enemy out of reach is in reach this round.", "Your Brawlers cannot reach it", "It would land beside a hurt follower"],
    wash_away:     ["It works before the enemies act: a SHREDDED ally washed now is not hit for +25%. Each copy works once a battle.", "Two of yours carry a status, beside each other", "Your discard pile is still empty"],
    spring_tide:   () => [_ciTide() + "Energy and tactic cards both come back. A smaller discard pile also makes an enemy's EXPIRATION DATE weaker.", "Your deck is running low", "You can finish an enemy this round"],
    high_water:    ["Your deck is fullest in the first rounds. SPRING TIDE fills it again.", "Early, on your hardest hitter", "Your deck is nearly empty"],
    riptide:       ["SOAKED makes electric, ice and toxic hits on it do +25%. So push first, then strike.", "An electric, ice or toxic ally attacks next", "The PUSH takes it out of their reach"],
    tidal_surge:   ["It works before anyone attacks, so the +25% for electric, ice and toxic hits counts this round.", "Enemies stand in a line", "It pushes them out of your reach"],
    // fire
    charge:        ["Walking last round counts too, so walk in now and charge next round.", "It has just walked", "It stood still: no bonus"],
    breakthrough:  ["It follows the enemy, so it ends one hex deeper and still beside it.", "You want its next hit in reach too", "It is hurt: it ends among enemies"],
    inferno_lash:  () => ["All fire means no BLOCK can stop any of it. BURNING enemies also take +25% from physical hits.", "Against " + _ciList(_ciStrong("fire")), "Against " + _ciList(_ciWeak("fire"))],
    flashpoint:    () => ["It needs a fire already lit: INFERNO LASH, or a fire follower's hit (" + _ciOdds() + "). Then each enemy on fire burns the top card of their deck.", "It is BURNING with enemies beside it", "It is not BURNING: nothing happens"],
    feed_the_fire: ["Drop it on an attack, then tap BURN on another card. That card is gone for this battle.", "You hold a Fire card you cannot use", "Every card in your hand is good"],
    nothing_left_to_lose: ["CHEAP, OVERLOADED, FEED THE FIRE and ASH LEDGER all burn your cards. This one counts itself if it burns.", "You have burned 3 cards or more", "You have burned nothing"],
    on_a_roll:     ["It lasts all battle. Only knockouts after you play it count, so play it early.", "Early, on the one who finishes enemies", "One enemy is left"],
    hair_trigger:  ["Every follower and enemy waits for it, even a SLOW one gets to hit first.", "It can finish an enemy before it acts", "It is the fastest already"],
    // electric
    double_time:   ["The free order is the 2nd. Give the cheap attack first, the expensive one second.", "Its Ultimate can go second", "It has nothing dear to spend on"],
    kindle:        ["The card is yours to play this round. Each energy of its element left on it adds 10% to its Secondary and Ultimate.", "It is 1 short of its Ultimate", "It is hurt, or it could attack: this is its turn"],
    attune:        ["Brawlers hit half physical, half element. This brings out the element: three quarters of the hit, and no BLOCK stops that part. A miss draws nothing.", "The enemy is weak to its element", "Its attack is Elemental already: no change"],
    static_field:  ["It works before they act, so they lose this round's attack. The cards it burns are gone for the whole battle.", "Several enemies stand close", "Only one is close enough"],
    capacitor:     ["The cards are yours to play this round, by your other followers. Your hand holds 7: play some first.", "Nobody is in its reach yet", "Your hand is nearly full"],
    discharge:     ["Each part hits in that energy's own element, so mixed energy can find a weakness.", "It holds three or more energy", "It is saving for its Ultimate"],
    live_feed:     ["It counts enemies, not hits. The cards come as the attack lands, for your next round.", "Its attack hits several enemies", "Its attack hits only one: ATTUNE does more"],
    chain_reaction: ["Cards played before it and after it count, by any follower, TEAM cards too.", "You play three cards or more this round", "It is your only card this round"],
    amped:         ["The two basic hits after it keep the bonus in later rounds too.", "Early in a fight", "The battle is nearly over"],
    refresh:       ["A Mage's Secondary never needs to recharge. This is for Brawlers and Technicians.", "A Secondary beside it is recharging", "Its allies are Mages"],
    short_fuse:    ["A Mage's Secondary does not recharge, so it pays 1 more next time instead.", "You are 1 energy short", "You need the Secondary again next round"],
    miswire:       ["Matching energy adds 10% each. This makes every energy on it match, for this one attack.", "It carries other elements' energy", "It is saving energy"],
    sightline:     ["An enemy that walked may dodge a shot. One that stood still cannot, this round.", "An enemy is 1 hex out of reach", "It must walk next round"],
    // ice
    mark:          ["It works before anyone attacks: your whole squad's hits on it do +25% this round.", "The others all attack that enemy", "It would do more by attacking"],
    backlash:      ["A hit it blocked counts too. BLOCK one round, BACKLASH the next.", "It was just attacked", "Nobody has hit it: no bonus"],
    finish:        ["Its health is checked before the hit lands. A knockout burns their cards even without the double damage.", "An ally has just hurt it", "It is over a third: no bonus"],
    pierce:        ["A blocked attack loses every card on it. With PIERCE they all still work.", "The enemy is BLOCKING", "It resists the attack anyway"],
    stalk:         ["The bonus waits for its next basic hit on that enemy, this round or the next.", "It is 2 hexes short of its target", "It can hit something now: this is its turn"],
    cold_case:     ["Taking COLD CASE back brings that card back too. Only one card can be on ice.", "A card you cannot use yet fills your hand", "A card is on ice already"],
    // FOUR MORE THAT USE THE FREEZE (2026-12-27): the words the agent's, PROVISIONAL
    permafrost:    ["Only with a card of yours on ice. It goes on its BLOCK, which is its turn; the block's later hits are halved as usual.", "A big hit is coming and a card is on ice", "Nothing is on ice"],
    snowball:      ["It counts every card you have put on ice this battle, taken back or not. It costs nothing.", "You have frozen two cards or more", "You have frozen none yet: it adds nothing"],
    flash_freeze:  ["Played directly: no follower loses its turn. The card drawn cannot be taken back. A card on ice needs its own ICE energy in your bank.", "A card you want next round is in your hand", "Your ice is full, or no ICE energy is in your bank"],
    long_winter:   ["Played directly, once a battle. Leave a card on ice three rounds and it comes back 3 cheaper.", "You mean to keep a dear card on ice for a while", "You take your cards back the round after"],
    cold_storage:  ["You play it yourself: no follower loses its turn. Your hand is new every round; a card on ice stays. Only one card can be on ice.", "A card you want next round is in your hand", "A card is on ice already"],   // (the agent's, PROVISIONAL)
    deep_freeze:   () => [_ciIced() + "It reads the ice as it lands: leave the card there until then.", "Your card has waited two rounds or more", "It went on ice this round: no bonus"],
    shatter_tc:    () => ["Slow it first: PIERCE does it for certain, an ice follower's hit " + _ciOdds() + " of the time.", "An ally slowed it earlier", "It is not SLOWED: nothing happens"],
    // flux
    swap:          ["The ally keeps its own turn, so it can still attack from its new place.", "A hurt ally is at the front", "Both stand safely"],
    smoke_bomb:    ["Only attacks that can miss feel it. Spread attacks, FOCUS and STEADY do not.", "You use spread attacks, or need to live a round", "Yours are single shots"],
    smoke_step:    ["Mages cannot aim at it from afar while the smoke holds.", "It is hurt and Mages are near", "It could finish an enemy"],
    bait:          ["The enemy's turn goes to this follower, so your hurt ones are left alone.", "A healthy follower can take the hit", "It is hurt: this is its turn, so no BLOCK"],
    void_pull:     ["BLINDED enemies miss half their attacks, and it works before they act.", "On their hardest hitter", "It would land beside a hurt follower"],
    lost_and_found: ["The card you give goes to your discard pile. Give one you want to play from there.", "The card you need is already used", "Your discard pile is empty"],
    deja_vu:       ["Discard it on purpose, then play it from your discard pile next round.", "It is in your discard pile", "It is in your hand and you can wait"],
    phase_swap_tc: ["Your whole squad does +25% to both, and it works before anyone attacks.", "Your squad can strike both this round", "Nobody can reach them"],
    catchwire:     ["The hit is free. It catches enemies that walk past to reach someone else.", "It stands in the only way through", "Enemies are beside it already"],
    // core
    elem_block:    () => ["The attacker gets this follower's own status for certain, not " + _ciOdds() + ".", "Its own status is one you want on them", "The attack is Elemental: the block cannot stop it"],
    shield_wall:   ["Unlike a BLOCK, this halves element damage too.", "Mages are about to attack a tight squad", "Those beside it are BLOCKING: the two do not add up"],
    intercept:     ["The ally does not have to stand beside it: 2 hexes is enough.", "A hurt ally stands behind it", "It is hurt too"],
    quake:         ["It counts from where the follower stands. Walk in one round, play it the next.", "Two or more enemies are close", "One enemy is near: a basic hit does as much"],
    pushback:      ["The hit still lands, halved. It pushes them off before anyone else can reach you.", "Brawlers are about to reach it", "They hit from far away, or with Elemental attacks"],
    nest_egg:      () => ["It counts as it lands. Paying for it can save one more.", "You have saved three or more", "Early in the battle"],
    brace:         ["The only way to BLOCK two rounds in a row.", "It holds the front", "Enemies hit with Elemental attacks"],
    // THE STARTER PACK (the owner, 2026-12-26: weak cards "that the tutorial can use to teach you everything"): the words the agent's, PROVISIONAL
    jab:           ["Two half hits add up to one whole hit: use the second order to move, or to hit someone else.", "It needs to move and attack in one round", "One big attack would do: its hits are halved all round"],
    hunker:        ["It softens one hit, before the block takes its half of the physical part.", "One hard hit is coming", "Many small hits are coming: only the first is softened"],
    steady:        ["It is its follower's whole turn: the sure attack comes next round.", "Its next attack is a big one", "It could attack now"],
    // MORE BUDGET CARDS (DOUBLE EIGHT's, 2026-12-26): the words the agent's, PROVISIONAL
    poke:          ["It costs nothing and goes on any attack. Two on one attack add up.", "You have nothing better for this attack", "A stronger MODIFY card is in your hand"],
    shove:         ["The push matters more than the damage: it moves an enemy off your follower or into a wall.", "An enemy stands where you do not want it", "You need the damage: it hits a quarter softer"],
    lucky_swing:   ["One flip for the whole attack, made as it lands. On average it adds 10%.", "A little more could finish an enemy", "You cannot afford the unlucky side"],
    bulk_buy:      ["It counts every DOUBLE EIGHT card you played this battle, itself too. Late in a battle it is +25%.", "You have played four or more of them", "It is the first one you play: only +5%"],
    snack:         ["A tenth of its health, and it can still attack or block this round.", "It is a little hurt", "It is whole, or has a better QUICK card to play"],
    huddle:        ["You play it yourself: no follower loses its turn. Each follower's next hit only.", "Hits are coming at several of yours", "One big hit is coming at one of yours: a block does more"],
    spare_change:  ["NEUTRAL energy pays any cost but an element's own. It stays through your next round.", "It is one energy short for next round", "It could attack now: this is its turn"],
    rain_check:    ["Its follower can still attack this round. Nothing comes if the hand is full or the deck is empty.", "Your hand is thin", "Your hand is full"],
    bastion:       ["Each attacker burns the top card of their deck. SHREDDED: +25% from your whole squad, 1 turn.", "Several enemies will attack it", "They hit with Elemental attacks"],
    open_stance:   ["The energy is its own element, so its Secondary and Ultimate hit harder.", "Many weak hits are coming", "One big hit is coming"],
    field_rig:     ["It helps the nearest ally beside it, and it can still take its own turn.", "That ally is 1 energy short", "Its own Secondary is next"],
    // blossom
    mend:          ["It picks the most hurt for you. It may be the follower that plays it.", "Someone is under half health", "All are nearly full: the rest is wasted"],
    cleanse:       ["It works before the enemies act: a SHREDDED ally cured now is not hit for +25%.", "An ally carries two or more statuses", "Its status ends soon"],
    restore:       ["The energy is each one's own element, so each one's Secondary and Ultimate hit harder.", "All three still stand", "Only one is left"],
    stand_firm:    ["It protects the most hurt one, not always the follower that plays it.", "One of yours would fall this round", "Nobody is in danger"],
    bloom_burst:   ["Allies beside the enemy are healed, not allies beside this follower.", "Your squad crowds round one enemy", "It attacks from afar, alone"],
    handoff:       ["The ally keeps its own turn, and pays nothing. No ally there: no extra hit, no BURN.", "A Brawler stands beside the enemy", "None of yours is beside it"],
    early_bloom:   ["An Ultimate never costs less than 3 energy. You pick from the cards used before this round.", "You are 1 or 2 energy short", "Your discard pile is empty"],
    second_spring: ["Energy or tactic, none used this round. Each one makes PERENNIAL heal more.", "The card you need is used up", "Your deck is still full"],
    perennial:     ["RECYCLE and REFILL count, and energy that comes back. It heals before the enemies act.", "Five or more have gone back", "Early in the battle"],
    late_bloom:    ["With BACKLASH on the same attack the two make triple damage.", "Everyone else will have set the enemy up", "It could fall before its turn"],
    // ground
    pay_dirt:      () => [_ciDig() + "Energy paid this round stays where it is.", "You need the energy now, or they do", "Little has been spent so far"],
    dirty_work:    () => [_ciDig() + "The enemy must be SLOWED before the hit lands. Once an attack.", "Your target is SLOWED", "It is not: the card is BURNED for nothing"],
    gold_rush:     ["One PAY DIRT and one DIRTY WORK are 5 energy DUG: +75%.", "You have DUG three or more", "You have DUG nothing yet"],
    cave_in:       ["The enemies stay SLOWED after it, so the next card still counts them.", "Two or more SLOWED enemies are close", "Only one is SLOWED"],
    upheaval:      () => ["All ground damage, so no BLOCK stops any of it. POISONED enemies hit 40% weaker.", "Against " + _ciList(_ciStrong("ground")), "Against " + _ciList(_ciWeak("ground"))],
    tremor_step:   ["It never misses and nothing blocks it. The extra hex waits until your follower moves.", "You will hit the SLOWED one next", "It could attack now"],
    // no element
    raw_power:     ["It also switches off other cards' statuses on this attack, like SEEP's.", "You only want damage", "Its status is what you need"],
    temper:        ["The first dice roll is in round 3. Before that it gives POWER instead: +25% damage this round.", "The face it shows is a good one", "It is about to roll again"],
    honed_edge:    () => { const s = _ciForms("slashing"); return ["Its attack card says the type." + (s.length ? " Slashing basic hits: " + _ciList(s.slice(0, 4)) + "." : ""), "Its attack is Slashing", "It is any other type: no bonus"]; },
    planted_feet:  ["1 hex more is often the difference between waiting and hitting first.", "An enemy is 1 hex out of reach", "It must walk next round"],
    dead_reckoning:["An enemy that walked may dodge: that roll is skipped. It is for attacks on 1 enemy.", "The enemy keeps moving", "The enemy stands still"],
    ash_ledger:    ["You choose the card to burn, so a hand with a dead card becomes two new ones.", "A card in your hand is no use now", "You may need it later: it is gone"],
    sure_thing:    ["It attacks as usual this turn. The triple waits, so make the next one its Ultimate.", "Its Ultimate is one round away", "The battle ends this round"],
    all_nighter:   ["The free order is the 2nd. Give the cheap attack first, the expensive one second.", "Its Ultimate can go second", "It has nothing dear to spend on"],
    // TEAM
    hold_the_line: ["It stops element damage too, and any size of hit.", "A big attack is coming", "Enemies hit many times: a small one uses it up"],
    power_share:   ["It costs 2 and gives 3 while all three stand. The energy lands on them, not in your hand.", "All three stand", "Only one or two are left: you lose energy"],
    overclock:     ["Walking nearer to an enemy earns Instinct, for each follower that does.", "In the first round, to reach them", "Everyone is in reach already"],
    blast_shield:  ["Every enemy Secondary counts as a spread attack. Earthquakes too.", "Your squad stands close together", "They have energy only for basic hits"],
    for_the_fallen:["With two lost, your last follower does +50% this round.", "The last one stands with a big attack", "Everyone still stands: it cannot be played"],
    snooze_button: ["When it wakes, spend that energy on a big move, or harvest it for the others. Waking never takes its last health.", "It cannot reach anyone this round", "You need it to block or strike in two rounds"],
    brownout:      ["Harvest it: drag that energy into your bank and let the others hit with it.", "It is blocking, healing or moving, not attacking", "It is your main attacker this round"],
    plasma_drive:  ["Harvest it: drag that energy into your bank for the others. It cannot take its last health.", "It is healthy, or a healer stands near", "It is hurt and enemies can reach it"],
    running_tab:   ["Harvest it: drag that energy into your bank. The 4th one gives 4 energy for 20% of its health.", "Your deck holds several of them", "You have only one"],
    overdraft:     ["The energy comes now. A draw 1 card short is the price, twice.", "1 more energy wins the round", "You are in no hurry"],
    pace_trade:    ["The one that sets up can go before the one that pays off.", "A slow one should strike first", "The order does not matter"],
    shoulder_to_shoulder: ["It lifts all three at once when they stand in a bunch.", "All of yours stand side by side", "Enemies are about to use spread attacks"],
    house_rules:   ["Every hit, not only the next one. Element damage too.", "Their Ultimates are ready", "They can barely reach you"],
    cash_out:      ["It costs 2 and gives 3, all of its own element.", "Its Ultimate is 3 short", "Its Ultimate is ready"],
    commercial_break: ["Their cards for this round are wasted too. Yours play on as normal.", "Their Ultimates are ready", "You have little to attack with"],
    skip_to_the_end:  ["Your energy stays where it is. Order its Ultimate this round.", "Its Ultimate would end the fight", "It has the energy already"],
    plot_armor:       ["Poison and burns can't finish it either.", "Your best follower is about to fall", "It still has lots of health"],
    // RESONANCE
    res_ember_forge:    ["Fire Brawlers get nothing. It is for fire Mages and Technicians, theirs too.", "You have a fire Mage or Technician", "Only they do"],
    res_static_field:   ["Over a long battle it saves 1 energy on every Secondary you play.", "You play a Secondary every round", "They use more Secondaries than you"],
    res_frosted_ground: ["They are free for Technicians anyway. This helps your other classes block.", "Your deck holds block cards", "It holds none"],
    res_warp_field:     ["An ACTION card is a follower's whole turn. Cheap ones make that turn worth it.", "Your deck is full of ACTION cards", "It is mostly MODIFY cards"],
    res_miasma:         ["The 1 energy toxic cards become free: SEEP, FESTER, LINGER.", "Your deck is mostly toxic", "Theirs is"],
    res_greenhouse:     ["MEND goes from 15% to about 20% health.", "You bring MEND, RALLY or RESTORE", "They heal more than you"],
    res_riptide_current:["Every PUSH and PULL on an enemy is +1 Instinct, now for less energy.", "You push and pull often", "Your deck has few of them"],
    // rock
    heavy_load:    () => [_ciPile() + "It counts as it lands: this card and what you paid are in the pile too.", "Late in the battle, on your hardest hitter", "The battle has just begun"],
    dump_truck:    ["DUMP here is your own deck: your top 4 cards go to your discard pile, unplayed.", "You hold HEAVY LOAD or LANDSLIDE", "Your deck is nearly empty"],
    hurl:          ["The card goes to your discard pile, so HEAVY LOAD counts it.", "You hold a card you cannot use", "You need every card you hold"],
    wrecking_ball: () => [(_cb.phase === "on" && _cb.tc && typeof cardOldN === "function" && cardWaysOn() ? "Now " + cardOldN(_cb) + " are old enough. " : "") + "Only cards from before this round, BURNED as you play it.", "NOTHING LEFT TO LOSE is in your deck", "You save the pile for HEAVY LOAD"],
    rock_bottom:   ["It looks at your deck as the hit lands. DUMP TRUCK empties it sooner.", "Your deck is empty", "Your deck is full: +25% only"],
    landslide:     () => [_ciPile() + "At 20 cards it is a whole basic hit, the most it does. A BLOCK halves it.", "Your pile is big and they stand close", "Your pile is small"],
    gabion:        () => [_ciPile() + "Then the BLOCK halves what is left. Element and Earthquake damage still go through.", "Brawlers are about to hit it", "Your pile is small"],
    // the company plan
    firewall:      ["Any card of your hand is the fuel, energy too. Element and Earthquake damage still go through.", "A big physical hit is coming", "You need every card you hold"],
    heat_seeker:   ["On an enemy that is not BURNING it adds nothing.", "INFERNO LASH or FIREWALL has set it alight", "Nobody is BURNING"],
    cauterize:     ["Any card of your hand is the fuel, energy too. It can still attack this round.", "It is hurt and full of statuses", "It is nearly whole, or every card you hold is one you need"],
    blindside:     ["Whoever moved the enemy counts: a card, an attack, a PUSHBACK. Its own walk does not.", "VOID PULL or UNDERTOW has just pulled it", "Nobody moved it this round"],
    hazmat:        ["Once for each attacker. A blow you cannot block does not set it off.", "Several Brawlers will hit it", "Only one enemy is left"],
    breakwater:    ["Never a card you used this round. An attack of several hits counts each hit.", "Your discard pile is full of good cards", "Your discard pile is empty"],
    cold_pack:     ["You pick the card. It comes back from next round, for 1 less.", "You hold a dear card and it is hurt", "The ice is full: it cannot be played"],
    // metal (2026-12-28): the words the agent's, PROVISIONAL
    hammered_in:   ["You pick the cards. Any tactic card will do, so use the ones you cannot play. PLATES and a BLOCK add up.", "You hold two cards you do not need", "You need every card you hold"],
    layered_steel: ["Your hand is not touched: the cards come off your deck, unplayed. Element and Earthquake damage do not set it off.", "Several Brawlers will hit it", "Your deck is nearly empty"],
    battering_ram: () => ["It counts as the hit lands, and the PLATES stay on. HAND-ME-DOWN can bring it more.", "It wears three PLATES or more", "It wears none: the card does nothing"],
    shrapnel:      ["The PLATES go to your discard pile, so its armour is gone. Three PLATES are 75% of a basic hit on each enemy.", "It wears four or five and enemies crowd it", "It still has to stand in front"],
    precision_cut: ["It adds no damage of its own. On a spread attack every enemy it hits bleeds.", "BLOOD THINNER is in your hand too", "The enemy is BLEEDING already"],
    blood_thinner: ["It works on every BLEEDING enemy, however far away.", "Two or more are BLEEDING", "Only one is, and nearly down"],
    iron_supplement: ["The oldest PLATE goes to your discard pile: 8% less armour from then on.", "It is hurt and wears spare PLATES", "Its last PLATE is what keeps it standing"],
    hand_me_down:  ["No follower loses its turn. What the other has no room for stays: 5 is the most.", "The one with PLATES is safe, another is not", "They are where you want them"],
    res_assembly_line:  ["Five PLATES take 60% off instead of 40%. The enemy's PLATES too.", "Yours wear PLATES and theirs do not", "Theirs wear more than yours"],
    heavy_petal:   () => [(_cb.phase === "on" && _cb.tc && typeof cardHomeN === "function" && cardWaysOn() ? "Now " + cardHomeN(_cb) + " went back. " : "") + "RECYCLE, REFILL, SAVE, WARRANTY and REFUND all count.", "Late in a battle, in a deck that brings cards back", "The battle has just begun"],
    res_quarry:         ["Each side counts its own pile, so the side that has played more hits harder.", "Your pile is bigger than theirs", "Theirs is bigger"],
    res_loose_earth:    ["A MOVE of 1 hex stays 1 hex, so SLOWED ones lose nothing more.", "Your followers are ground, or fight from afar", "Your Brawlers must walk far"],
    res_crosscurrent:   ["Energy of its own element left on a follower counts twice.", "You save up on one follower", "You keep a full hand"],
    res_thin_air:       ["Only attacks on 1 enemy can miss. Spread attacks never roll.", "You use spread attacks", "Yours are single shots"],
    res_open_circuit:   ["The first you spend goes into your deck as the round ends, so both decks last longer.", "Your deck is running low", "Their deck is nearly empty"]
};
// the cube's class cards (js/cubeoptions.js)
const CARD_INFO_OPTION = {
    insurance:        ["It works even against a hit that would do far more than its health.", "One of yours would fall this round", "Nobody is in danger"],
    hot_streak:       ["The cards come with your next hand, one for each knockout.", "Two enemies are nearly down", "None will fall this round"],
    all_in:           ["It doubles all three followers' hits, Ultimates too.", "This round can end the battle", "The battle is just beginning"],
    wheel_of_fortune: ["All six prizes are good. None of them hurts you.", "You are behind and need luck", "You need one thing for certain"],
    house_edge:       ["Fewer enemy BLOCKs means your MODIFY cards are not lost.", "You attack with cards on the attack", "They rarely BLOCK"],
    jackpot:          ["Three alike is likelier when your followers share an element.", "Your squad is one element", "All three differ"],
    transfer:         ["Energy of its own element makes it hit harder, and stays on it when the round ends.", "It is full of another element's energy", "It holds only its own"],
    backup:           ["Play your best card, then this: it is in your hand again.", "You just played a strong card", "Your last card was a small one"],
    capacitor:        ["Energy on a follower goes to your bank as the round ends, or sticks.", "You loaded energy you could not spend", "Your bank has room: it is as free there"],   /* (the words since 2026-12-28, ENERGY ON A CREATURE: THE AGENT'S, PROVISIONAL; it was: "Energy of another element normally lapses when the round ends.", "You loaded energy you could not spend", "It is all their own element: that stays") */
    salvage:          ["A card you cannot use now is worth 2 energy.", "A card in your hand is dead weight", "Every card is useful"],
    grid_link:        ["The extra energy takes your followers' elements in turn.", "Early, with rounds left to use it", "The battle is nearly over"],
    uplink:           ["Play it early: one more card every round until the end.", "In the first rounds", "The battle is nearly over"],
    sample:           ["SEEP, MARK and SPLASH all count: one card for each status.", "The enemies carry three statuses", "They carry none"],
    ground:           ["It works at once and uses no follower's turn, unlike CLEANSE.", "One of yours carries a bad status", "It ends soon anyway"],
    regrow:           ["It takes none of your followers' turns.", "One is under half health", "It is nearly full"],
    adapt:            ["Only statuses it has already had this battle.", "They keep using the same status", "It has not been touched yet"],
    catalyst:         ["Every status on every enemy, one turn longer.", "Several enemies carry a status", "They carry none"],
    evolve:           ["It does nothing yet.", "", ""],
    dead_mans_switch: ["It is paid with Instinct levels, so you draw fewer cards after it.", "One of yours will fall to their strongest", "You need your Instinct"]
};
// worn cards, by what they do (js/cards.js _equipFace reads the same fields)
const _CI_STAT = {
    attack: "ATTACK feeds the physical half of a hit. The element half does not grow.", specialAttack: "SPECIAL ATTACK feeds the element half of a hit, the part no BLOCK stops.",
    defense: "It lowers every hit, element damage included, BLOCK or no BLOCK.", maxHealth: "Heals are a share of its health, so they heal more too.", damage: "It lifts both halves of every hit, its Ultimate's too.", mend: "Its MEND heals as it hits, so attacking is healing."
};
const _CI_STAT_FOR = { attack: ["Brawlers and Technicians", "Mages with Elemental attacks"], specialAttack: ["Mages with Elemental attacks", "Brawlers"], defense: ["Whoever holds the front", "One that stays far back"], maxHealth: ["Whoever holds the front", "One that is never hit"], damage: ["Your hardest hitter", ""], mend: ["One that attacks every round", "One that mostly BLOCKS"] };
const _CI_WORN = {
    speed: ["The fastest acts first, so its hit can land before the enemy's.", "One that finishes or stuns enemies", "One that is FAST already"],
    cost: ["The energy you save stays on it, and each matching one adds 10% to its next.", "One that uses it every round", "One that mostly uses its basic hit"],
    battery: ["Its first Secondary may be ready in round one.", "Your opener", "Long battles: it only helps once"],
    scavenger: ["The knockout pays for the next attack.", "Your finisher", "One that sets others up"],
    hover: ["It can pass your own followers too, so a crowded front is no wall.", "Short fighters stuck behind others", "Mages, who shoot over them"],
    target_lock: ["Stay on one enemy: every round after the first has the bonus.", "Tough single enemies", "One that hits many at once"],
    isolated: ["A PUSH can make it true: knock it away from its friends.", "Squads with PUSH and PULL", "Crowded enemies"],
    burst: ["The second hit rolls its status again.", "Brawlers with a strong basic hit", ""],
    ride: ["Two walks can earn Instinct twice.", "Brawlers that start far away", "Mages"],
    crash: ["Walls count too, so aim the PUSH at one.", "Followers that PUSH", "Followers that cannot"],
    riposte: ["The hit back is free. It only comes when the BLOCK stops something.", "One that BLOCKS often", "One that never does"],
    dynamo: ["It pays every round of the battle, its own element.", "Mages saving for an Ultimate", ""],
    split: ["The second enemy can get its status too.", "Enemies that stand together", "One lone enemy"],
    thorns: ["It takes a BLOCK to work, so plan one every other round.", "One that BLOCKS often", "One that never does"],
    braced: ["BLOCK one round, strike harder the next. It suits the no-two-blocks rule.", "One that takes turns blocking", "One that never BLOCKS"],
    bulwark: ["It protects them from element damage too, which a BLOCK would not.", "A tight squad", "A squad that spreads out"],
    flanker: ["The ally has to stand right beside the enemy, across from this one.", "Two Brawlers on one enemy", "Fighting alone"],
    frontliner: ["It is for each enemy apart: only the ones it stands nearest to.", "Your front Brawler", "Mages at the back"],
    hit_and_run: ["One step can put it out of a Brawler's reach.", "Fragile Brawlers", "One that should hold the front"],
    follow_up: ["The slow ones get it: they act after the others.", "Slow, strong followers", "Your fastest"],
    shatter: ["Any card's or follower's slow will do.", "Squads with ice or ground", "Squads with no slow or stun"],
    berserk: ["At full health it does nothing. At a half it is about +25%.", "One that lives on the edge", "One you always heal"],
    glass_cannon: ["Element damage passes a BLOCK anyway, so against Mages you lose little.", "One that never BLOCKS", "Your blocker"],
    gambler: ["The two average +10% over time.", "Followers that hit many times", "One big hit that must land"],
    last_stand: ["Element damage still gets through the BLOCK.", "Your blocker", "One that never BLOCKS"],
    spiked: ["It needs no BLOCK. Shots from afar do not count.", "Your front follower", "Mages at the back"],
    lucky_draw: ["More to choose from when it matters most: round one.", "Any squad", ""],
    sleight: ["One is enough: two do not add up.", "Any squad", "A second one"],
    stacked_deck: ["It tells you whether to spend now or wait.", "Planning a combo", ""],
    second_wind: ["Your hand gets the card at once, no draw needed.", "One that gets hurt often", "One that is never hit"],
    finisher: ["It adds to the draw you get each round.", "Your finisher", "One that sets others up"],
    encore: ["An Ultimate never costs less than 3.", "One saving for its Ultimate", ""],
    showstopper: ["An Ultimate never costs less than 3.", "One with a dear Ultimate", "One whose Ultimate costs 4"],
    full_tank: ["Its starting energy cannot go to your bank. Spend it fast: the extra damage goes with it.", "A follower that attacks at once", "One that saves up"],
    sapper: ["Its hit is still blocked, but the next one lands in full.", "A fast opener", "One that attacks last"],
    shield_bash: ["Each enemy pushed is +1 Instinct.", "Your front blocker", "One that never BLOCKS"],
    long_stride: ["A walk of 2 hexes or more earns more Instinct.", "Brawlers that start far away", "One that never MOVES"],
    sure_footing: ["It keeps its place even when a big hit lands.", "Your front blocker", ""],
    relay: ["The step is free: the ally still has its whole turn.", "A fast mover, first in the order", "One that acts last"],
    running_start: ["It waits for the next attack, this round or a later one.", "One that MOVES one round and strikes the next", "Mages who stay put"],
    hard_to_find: ["It counts against attacks aimed at it alone, not ones that hit many.", "Fast followers: they are hidden sooner", "One that never MOVES"],
    return_receipt: ["Your best MODIFY card, twice.", "Your strongest attacker", "Cards that are BURNED: they do not come back"],
    bodyguard: ["It has to stand beside the ally as the hit lands.", "A tough follower next to a fragile one", "One that fights alone"],
    return_to_sender: ["The sender gets it for just as long.", "Whoever is attacked first", ""],
    no_show: ["Nothing of that attack lands: no damage, no status, no PUSH.", "Whoever is attacked first", "One nobody attacks"],
    level_sight: ["It helps against enemies that move or pass by too.", "One that misses often", "One that never misses"],
    patient_hunter: ["Nobody can BLOCK twice in a row, so its turn always comes.", "One that waits out a BLOCK", "Enemies that never BLOCK"],
    reach: ["A Brawler can hit over a friend, or from safety.", "Brawlers behind the front", ""],
    chorus: ["It has to act last. LATE BLOOM can put it there.", "Your slowest, strongest follower", "Your fastest"],
    one_shot: ["Save it for a big attack: a Secondary or an Ultimate counts.", "Your hardest hitter", ""],
    bedside_manner: ["It heals even while it attacks or BLOCKS.", "One that stays beside your front follower", "One that stands apart"],
    slow_release: ["POISONED enemies hit 40% weaker, so a longer poison is a longer shield.", "TOXIC followers", "One that never poisons"],
    shared_remedy: ["Any heal on it counts: a card, a MEND, REGROWTH SAC.", "One you heal often, in a tight squad", "One that stands apart"],
    pickup: ["It pulls the enemy next to your Brawlers.", "FLUX Mages", "One already beside its enemy"],
    shellBlock: ["It needs no BLOCK and no turn. A small hit uses it up too.", "Whoever is hit first", "One that is never hit"],
    regrowth: ["It heals even while it attacks.", "Long battles", "Short ones"],
    nova: ["Attacks that hit many enemies count up faster.", "Followers with spread attacks", ""],
    absorb: ["Stay out of reach one round and it is ready again.", "One that steps in and out", "The one always attacked"],
    burn: ["Physical hits on a BURNING enemy do +25%, from anyone.", "Attacks that hit often", ""],
    poison: ["POISONED enemies hit 40% weaker. It takes no health.", "Attacks that hit many", ""],
    slow: ["A SLOWED enemy may not reach you at all.", "Followers that shoot from afar", ""],
    glitch: ["It loses the attack it was about to make.", "Fast followers", ""],
    siphon: ["The harder the hit, the more it heals.", "Your hardest hitter", ""],
    knockback: ["Every PUSH is +1 Instinct.", "Attacks that hit many", ""],
    dewburst: ["Its MEND comes with its hits, so attack to heal.", "One that attacks every round", ""],
    attuned: ["It comes on top of its own chance, so two rolls a hit.", "Attacks that hit many", ""]
};

// what is good to know about an attack: its type's two halves, by the form's own row
function _ciAttack(f, kind, id) {
    const el = f && f.element && f.element !== "none" ? f.element : null, L = el ? _ciEl(el) : "", strong = el ? _ciStrong(el) : [], weak = el ? _ciWeak(el) : [];
    if (kind === "block") return ["If it stops a hit, you draw 1 extra card next round. Element and Earthquake damage still get through.", "Brawlers are about to hit it", "It blocked last round: never two in a row"];
    if (kind === "walk") return ["An enemy may miss one that moved: it has to guess where it went.", "It is out of reach", "It can already attack"];
    let t = null;
    if (kind === "ult") { const u = typeof dmgUltTypes === "function" ? dmgUltTypes(f && f.evolved) : null; t = u && u.length ? u[0] : "none"; }
    else t = typeof dmgFormType === "function" ? dmgFormType(f, kind === "basic" ? "main" : "alt") : null;
    const T = t && t !== "none" ? t.charAt(0).toUpperCase() + t.slice(1) : "";
    const split = t === "none" ? "It does no damage of its own. Play it for what it does to the field."
        : t === "elemental" ? "It is " + (L ? "three quarters " + L : "mostly element") + ", and no BLOCK stops any of it."
        : t === "earthquake" ? "Earthquake: a BLOCK does not stop any of it."
        : T ? "Half " + T + (L ? ", half " + L : "") + ". A BLOCK stops half of the " + T + " part only." : "";
    const boost = kind !== "basic" && el && t !== "none" ? " Each " + L + " energy left on it adds 10%." : "";
    return [split + boost, strong.length && t !== "none" ? "Against " + _ciList(strong) : kind === "ult" ? "Most enemies are in its reach" : "", weak.length && t !== "none" ? "Against " + _ciList(weak) : ""];
}
// ── INSTINCT: from the rule itself (js/cardbattle.js ARCHETYPES, the owner, 2026-12-28: a card of an archetype and its follower doing that action in the same round earn 1; it took the
//    place of the element match, "the second and each further one of an element in your round +1", whose lines these were till then) ──
const _CI_HARM = /\[\[(POISONED|SOAKED|BURNING|BLEEDING|SHREDDED|SLOWED|STUNNED|GLITCHED|BLINDED|ROOTED|PUSH|PULL)\]\]/;
function cardInfoArcs(c) {   // the archetypes a card is of, or the one a follower's own card is the action of
    if (c.k === "tactic") return typeof cardArchetypes === "function" ? cardArchetypes(c.id) : [];
    if (c.k === "attack") { const k = typeof _instArcKind === "function" ? _instArcKind(c.kind, c.id) : null; return k ? [k] : []; }   // (a Technician's tool: no attack)
    return [];
}
// the statuses a card puts on enemies: each newly on one is +1 (js/cardbattle.js instinctStatus)
function _ciHarms(c, face) {
    if (c.k === "tactic") { const d = tacticDef(c.id); if (!d || d.team || d.res) return "";
        const st = d.status || d.push || d.pull || d.knock || d.quake || d.field || d.cloud || d.contagion || d.splash || d.virulent || d.flash || d.sure || d.brand || d.bastion || d.phase; if (!st) return ""; }
    else if (c.k !== "attack" || !/^(basic|move|ult)$/.test(c.kind)) return "";
    const m = _CI_HARM.exec(face || ""); return m ? m[1] : c.k === "tactic" ? "its status" : "";
}
function _ciInstinct(c, face) {
    const d = c.k === "tactic" ? tacticDef(c.id) : null;
    if (d && d.team) return "Does not count: you play it, not a follower.";
    if (c.k === "option") return "Does not count: the cube plays it.";
    if (c.k === "equip" || c.k === "energy") return "";
    const L = cardInfoArcs(c), A = typeof INSTINCT_ARC !== "undefined" ? INSTINCT_ARC : null, out = [], guard = (d && d.guard) || (c.k === "attack" && c.kind === "block");
    if (d && !L.length) out.push("No archetype: it earns no Instinct by itself.");
    else if (d && A) for (const k of L) { const N = A.label[k], self = typeof _instArcSelf === "function" && _instArcSelf(d, k);
        out.push(d.attack ? "ATTACK card: +1 when the attack it is on lands. A miss or a block earns nothing." : k === "attack" && d.tide ? "ATTACK card: +1 when its blow lands on an enemy." : k === "block" ? "BLOCK card: +1 when its follower blocks a hit this round." : self ? N + " card: +1 as it is played. It is the action itself." : k === "move" && (d.pull || d.push) ? "MOVE card: +1 " + A.when.move + "." : k === "attack" ? "ATTACK card: +1 if its follower also lands an attack this round." : A.does[k] ? N + " card: +1 if its follower also " + A.does[k] + " this round." : N + " card: +1 " + A.when[k] + "."); }
    else if (c.k === "attack" && L.length && A) { out.push(L[0] === "attack" ? "+1 with an ATTACK card on this follower, if it lands." : L[0] === "block" ? "+1 with a BLOCK card on this follower, when it blocks a hit." : "+1 with a MOVE card on this follower this round. Without one: +1 when it ends nearer the closest enemy."); }
    if (d && L.length) out.push((L.length > 1 ? "The card earns 1 at most. " : "") + "Each archetype pays once a round; three in a round is a TRIPLE PLAY: +1 more.");
    if (!d && _ciHarms(c, face)) out.push("+1 if it puts a new status on an enemy or moves one: 1 an attack at most.");   // (ONE TICK AN ATTACK OR A CARD; a card's own status earns through its archetype or not at all beyond that 1)
    if (guard) out.push("+1 for the first hit it blocks each round" + (c.f && typeof equipSubclassOf === "function" && equipSubclassOf(c.f) === "spinelegged" ? ", 2 for this one." : " (2 if Spine-legged)."));
    return out.join(" ");
}
// WHAT IT PAIRS WITH NOW: in a battle, in your round: the archetypes of its that are earned already this round; for a follower's own card, the cards of its archetype in your hand
function _ciPairs(c) {
    if (typeof _cb === "undefined" || _cb.phase !== "on" || !(typeof instinctOn === "function" && instinctOn()) || typeof INSTINCT_ARC === "undefined") return "";
    const L = cardInfoArcs(c), A = _cb.inst && _cb.inst.arc; if (!L.length) return ""; const done = L.filter(k => A && A.paid[k]).map(k => INSTINCT_ARC.label[k]);
    if (done.length && (c.k === "attack" || done.length === L.length)) return _ciList(done, "and") + (done.length > 1 ? " are" : " is") + " earned already this round.";   // (a card of two with one still open can still earn)
    if (c.k !== "attack") return "";
    const out = [], hand = (_cb.tc && _cb.tc.hand) || [];
    for (const id of hand) { const d = tacticDef(id); if (d && !d.team && cardArchetypes(id).indexOf(L[0]) >= 0 && out.indexOf(d.name) < 0) out.push(d.name); }
    return out.length ? "Pairs now with " + _ciList(out.slice(0, 3), "or") + "." : "";
}
// HOW IT IS PLAYED: one line, by its type
function _ciHow(c) {
    if (c.k === "tactic") { const d = tacticDef(c.id), t = tacticType(c.id);
        if (typeof cardSetupCard === "function" && cardSetupCard(d) && cardSetupRule()) return "Played in SETUP, before anyone plans. It uses no turn. Play as many as you can pay for." + (d.res ? " Stays all battle, until another one replaces it." : "");
        const also = typeof cardSetupAlso === "function" && cardSetupAlso(c.id) && cardSetupRule() ? " Or play it in SETUP, once a card has been played there." : "";   // (js/setupphase.js SETUP_ALSO)
        return (t === "direct" ? "Played directly. It uses no follower's turn." : t === "team" ? "You play it. It uses no follower's turn." : t === "resonance" ? "Its whole turn. Stays all battle, until another one replaces it." : t === "twice" ? "Uses no turn: it gives one more."
            : d.guard ? "Goes on its BLOCK, which is its turn." : d.attack ? "Goes on an attack, uses no turn." + (d.breaks || d.pierce || d.elem ? "" : " Lost if it is blocked.") : d.quick ? "Quick: uses no turn. One quick card a follower a round." : t === "modify" || d.notTurn ? "Uses no turn." : "Its whole turn. Works the moment you play it.") + also; }
    if (c.k === "attack") return c.kind === "block" ? "Free. Its whole turn. It is up before anyone attacks." : "";   // (its cost and ACTION are on its face)
    if (c.k === "option") { const O = typeof CUBE_OPTIONS !== "undefined" ? CUBE_OPTIONS[c.id] : null; return O && O.instinct ? "You play it. Paid with Instinct, not power." : "You play it with the cube's power. It uses no follower's turn."; }
    if (c.k === "energy") return "Goes in your deck. It pays for attacks and cards.";
    return c.c && c.c.kind === "player" ? "" : "Worn all the time. No energy, no turn.";
}
function _ciWorn(k) {   // a piece of gear
    if (k.kind === "player") return ["It is yours to keep, but it does nothing for now: the cube's own cards are being made anew.", "", ""];   // (THE PLAYER CARDS REMOVED FOR NOW, js/cards.js)
    if (k.ward) { const L = _ciEl(k.ward); return ["It works on the element half of a hit, the half a BLOCK cannot stop.", "Facing " + L + " enemies", "Any other element: it does nothing"]; }
    if (k.opportunity) return ["Weak element, weak body, STUNNED: each one adds the bonus again.", "Squads that stun or slow", "Enemies that resist it"];
    if (k.attack) return ["It is one more choice for its turn, with a reach of its own.", "It has energy to spare", "It is saving for its Ultimate"];
    const b = k.battle || k.ability || k.proc || k.tactic; if (b && _CI_WORN[b.kind]) return _CI_WORN[b.kind];
    if (k.bonus) { const s = Object.keys(k.bonus)[0]; if (_CI_STAT[s]) return [_CI_STAT[s]].concat(_CI_STAT_FOR[s]); }
    return ["", "", ""];
}
function cardInfo(c) {
    if (!c) return null; let t = null, face = "", name = "";
    if (c.k === "tactic") { const d = typeof tacticDef === "function" ? tacticDef(c.id) : null; if (!d) return null; t = c.id === "block" ? _ciAttack(c.f, "block") : CARD_INFO_TACTIC[c.id]; face = d.face || ""; name = d.name; }
    else if (c.k === "attack") { t = _ciAttack(c.f, c.kind, c.id); const F = /^(basic|move|ult)$/.test(c.kind) && typeof cardShapeFace === "function" ? cardShapeFace(c.f, c.kind, c.id || null) : null; face = F ? F.fx || "" : c.kind === "block" && typeof TACTIC_BLOCK !== "undefined" ? TACTIC_BLOCK.face : ""; name = c.name || ""; }
    else if (c.k === "option") { const O = typeof CUBE_OPTIONS !== "undefined" ? CUBE_OPTIONS[c.id] : null; if (!O) return null; t = CARD_INFO_OPTION[c.id]; name = O.name; face = String(O.fx || "").replace(/\b(STUNNED)\b/g, "[[$1]]"); }
    else if (c.k === "energy") { const L = _ciEl(c.el), two = typeof energyParts === "function" && energyParts(c.el) ? energyParts(c.el).map(_ciEl) : null; t = two ? ["One energy that pays as " + two[0] + " or as " + two[1] + ", whichever a card asks. A follower of either keeps it.", "Your deck mixes " + two[0] + " and " + two[1], "You want to evolve a follower: it cannot"] : c.el === "none" ? ["It pays any cost, but it matches no element.", "A follower with no element carries it", "You need an element's own energy"] : ["Left on a " + L + " follower it adds 10% to its Secondary and Ultimate.", "You have " + L + " followers", "You have none: it only pays costs"]; if (c.el === "ice" || c.el === "electric") t[0] = t[0].replace("on a ", "on an "); name = L; }
    else if (c.k === "equip" && c.c) { t = _ciWorn(c.c); face = typeof equipFaceText === "function" ? equipFaceText(c.c) : ""; name = c.c.name; }
    if (typeof t === "function") t = t(); t = t || ["", "", ""];
    const words = []; for (const m of face.matchAll(/\[\[([^\]]+)\]\]/g)) { const w = m[1]; if (CARD_WORDS[w] && !words.some(x => x[0] === w) && t[0].indexOf(w + " ") < 0) words.push([w, CARD_WORDS[w]]); }   // (one its tip has explained is not said twice)
    words.sort((a, b) => /^(BURN|DUMP|RECYCLE|DRAW|ON ICE|SAVED|TRADE|DIG|DUG)$/.test(b[0]) - /^(BURN|DUMP|RECYCLE|DRAW|ON ICE|SAVED|TRADE|DIG|DUG)$/.test(a[0]));   // (what is done to a deck first: the newest words, and nothing else on the screen says them)
    return { name, how: _ciHow(c), know: t[0] || "", good: t[1] || "", bad: t[2] || "", inst: _ciInstinct(c, face), stack: c.k === "tactic" ? cardStackHTML(c.id, typeof cardWay === "function" ? cardWay(c.id) : "") : "", words: words.slice(0, c.k === "attack" || t[0].length > 95 || (_ciSave(c) && _ciWarranty(c)) ? 1 : 2).concat(_ciPack(c) ? [["MULTIPACK", _ciPack(c)]] : []).concat(_ciFresh(c) ? [["STAYS FRESH", _ciFresh(c)]] : []).concat(_ciRefund(c) ? [["REFUND", _ciRefund(c)]] : []).concat(_ciSave(c) ? [["SAVE", _ciSave(c)]] : []).concat(_ciWarranty(c) ? [["WARRANTY", _ciWarranty(c)]] : []).concat(_ciHere(c) ? [["NEVER HERE", _ciHere(c)]] : []) };
}
// WHY IT IS A STACKER (the owner, 2026-12-27: "Make the reason a stacker card is a stacker card obvious by explaining its effect"): what it counts, and its bonus climbing step by step (js/decks.js
// tacticStack, the card's own numbers); in a battle the steps it has reached by now are lit
function _ciStackNow(id) {   // how many it would count now, in your battle; -1: not known
    if (typeof _cb === "undefined" || _cb.phase !== "on" || !_cb.tc || !cardBattleDeckOn()) return -1;
    return id === "chain_reaction" ? cardRound(_cb).length : id === "nothing_left_to_lose" ? cardBurned(_cb) : id === "deep_freeze" ? cardIceWaited(_cb) : id === "high_water" ? cardFullN(_cb) : id === "expiration_date" ? (_cb.rob ? cardDiscardN(_cb.rob) : -1) : id === "nest_egg" ? cardSavedN(_cb) : id === "perennial" ? cardHomeN(_cb) : id === "gold_rush" ? cardDugN(_cb) : id === "heavy_load" ? cardDiscardN(_cb) : id === "heavy_petal" ? cardHomeN(_cb) : id === "bitter_end" ? (_cb.popPick && _cb.popPick.isFollower ? _cbHarmN(_cb.popPick) : -1) : id === "battering_ram" ? (_cb.popPick && _cb.popPick.isFollower ? forgeN(_cb.popPick) : -1) : id === "full_throttle" ? (_cb.popPick && _cb.popPick.isFollower ? coGrudgeMost(_cb.popPick) : -1) : id === "time_release" ? _coHoneyN(_cb, null) : id === "bulk_buy" ? cardD8N(_cb) + 1 : id === "running_tab" ? cardTabN(_cb) + 1 : id === "for_the_fallen" ? _cbFallenN() : -1;
}
function cardStackHTML(id, way) {
    const S = typeof tacticStack === "function" ? tacticStack(id, way) : null; if (!S) return ""; const now = _ciStackNow(id), top = S.steps.length, pc = now * S.add, pl = S.heal ? "" : "+", u = S.energy || S.turns ? "" : "%";
    return '<div class="ci-stack"><i>WHY IT IS A STACKER</i><p>Each ' + _ciEsc(S.each) + " " + (S.heal ? "heals <b>" + S.add + "%</b> more." : S.energy ? "adds <b>+" + S.add + "</b> energy." : S.turns ? "adds <b>+" + S.add + "</b> turn of poison." : "adds <b>+" + S.add + "%</b> damage.") + (S.most ? " The most is <b>" + (S.heal ? "" : "+") + S.most + u + "</b>." : id === "on_a_roll" ? " There is no limit." : "") + "</p>"
        + '<div class="ci-steps" role="img" aria-label="' + S.steps.map(s => s[0] + " " + S.unit + ": " + pl + s[1] + u).join(", ") + '">' + S.steps.map((s, i) => '<span class="' + (now >= s[0] ? "on" : "") + '"><b>' + pl + s[1] + u + '</b><em style="height:' + Math.round(7 + 17 * (i + 1) / top) + 'px"></em><u>' + s[0] + (!S.most && id === "on_a_roll" && i === top - 1 ? "\u2026" : "") + "</u></span>").join("") + "</div><small>" + (now >= 0 ? "Now " + now + " " + _ciEsc(now === 1 ? S.unit.replace(/s$/, "") : S.unit) + ": " + pl + (S.most ? Math.min(S.most, pc) : pc) + u : _ciEsc(S.unit)) + "</small></div>";
}
// the pane's insides. `pairs`: the battle's own line
function _ciEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function _ciHi(s) { return _ciEsc(s).replace(/\b(POISONED|SOAKED|BURNING|BLEEDING|SHREDDED|SLOWED|STUNNED|GLITCHED|BLINDED|ROOTED|SHIELDED|BLOCK|PUSH|PULL|DUMP|RECYCLE|DRAW|ON ICE|REFUND|MULTIPACK|STAYS FRESH|STACKER|SAVED|SAVE|WARRANTY|TRADES|TRADE|DIGS|DIG|DUG|BURNED|BURN|[A-Z]*BLOCKING)\b/g, "<b>$1</b>").replace(/((?:\+|\b)\d+%?)/g, "<b>$1</b>"); }
function cardInfoHTML(I, pairs) {
    if (!I) return ""; const row = (cls, k, v) => v ? '<div class="ci-r ' + cls + '"><i>' + k + "</i><p>" + v + "</p></div>" : "";
    return (I.how ? '<div class="ci-how">' + _ciHi(I.how) + "</div>" : "") + (I.stack || "") + row("know", "GOOD TO KNOW", _ciHi(I.know)) + row("inst", "INSTINCT", I.inst ? _ciHi(I.inst) + (pairs ? "<em>" + _ciHi(pairs) + "</em>" : "") : "")
        + (I.good || I.bad ? '<div class="ci-when">' + (I.good ? '<p class="yes">' + _ciHi(I.good) + "</p>" : "") + (I.bad ? '<p class="no">' + _ciHi(I.bad) + "</p>" : "") + "</div>" : "")
        + (I.words.length ? '<div class="ci-words">' + I.words.map(w => "<p><b>" + w[0] + ":</b> " + _ciEsc(w[1]) + "</p>").join("") + "</div>" : "");
}
// a card of the collection, the shop or a pack (js/cards.js, js/decks.js tacticCardOf, js/energy.js energyCardOf) as cardInfo reads it
function cardInfoOf(c) { return !c ? null : c.kind === "tactic" && c.tacticId ? { k: "tactic", id: c.tacticId } : c.kind === "energy" ? { k: "energy", el: c.el } : { k: "equip", c }; }
function cardInfoEl2(c, face) {   // that card's pane as a page element, or null. `face`: its face on the page (the collection, the deck builder): the ways to play it are shown over its words as in a battle, and a tap on one shows the card played that way
    const I = cardInfo(cardInfoOf(c)); if (!I || typeof document === "undefined") return null; const d = document.createElement("div"), id = face && c.tacticId ? c.tacticId : null, ways = id && typeof cardWaysLookHTML === "function" ? cardWaysLookHTML(id, "") : "";
    d.className = "ci-pane ci-in" + (c.tacticId ? " tac" : ""); d.innerHTML = ways + cardInfoHTML(I, ""); if (ways) cardWaysLookWire(d, id, face); return d;
}

// ── IN THE BATTLE: beside the card risen in the fan ──
const CARD_INFO = { w: 252, gap: 12, edge: 10 };   // its width and its distances (points)
let _cinfo = null;   // { el, key }
function cardInfoHide() { if (_cinfo) { if (_cinfo.el && _cinfo.el.remove) _cinfo.el.remove(); _cinfo = null; } }
function _ciCardOf(d) {   // a card of the fan as cardInfo reads it
    const kind = d.dataset.kind || "", id = d.dataset.id || "", f = typeof _cbEls !== "undefined" && _cbEls && _cbEls.popF && _cbEls.popF !== (typeof player !== "undefined" ? player : null) ? _cbEls.popF : null;
    if (kind === "chance" || kind === "team") return { k: "tactic", id, f }; if (kind === "option") return { k: "option", id };
    return /^(basic|move|ult|block|walk)$/.test(kind) && f ? { k: "attack", f, kind, id } : null;
}
function cardInfoSync() {   // (called when the fan is laid out: a card risen, let down, or the hand made anew)
    const up = typeof _cf !== "undefined" && _cf && _cf.up && _cf.el && !_cf.lifting && !(typeof cardFanLow === "function" && cardFanLow()) ? [..._cf.el.children].find(c => c._cfKey === _cf.up) : null;
    const c = up ? _ciCardOf(up) : null, I = c ? cardInfo(c) : null; if (!I) return cardInfoHide();
    const host = _cf.el.parentNode; if (!host) return cardInfoHide();
    const pairs = _ciPairs(c), ways = c.k === "tactic" && typeof cardWaysHTML === "function" ? cardWaysHTML(c.id, c.f) : "", key = _cf.up + "|" + ways + "|" + (I.stack || "") + "|" + pairs + "|" + (c.f ? c.f.evolved || "egg" : "") + "|" + innerWidth + "x" + innerHeight;
    if (_cinfo && _cinfo.key === key && _cinfo.el.isConnected) return; const fresh = !_cinfo || _cinfo.up !== _cf.up; cardInfoHide();
    const el = document.createElement("div"); el.id = "cbInfo"; el.className = "ci-pane" + (fresh ? " ci-new" : ""); el.setAttribute("role", "note"); el.style.width = CARD_INFO.w + "px"; el.innerHTML = ways + cardInfoHTML(I, pairs); if (ways) { el.classList.add("ways"); cardWaysWire(el, c.id); } host.appendChild(el); _cinfo = { el, key, up: _cf.up };
    _ciPlace(up, el);
}
function _ciPlace(up, el) {   // beside the risen card, on the side with more room, its foot at the card's; read from the card's own transform (it is still moving there)
    const m = /translate\(([-\d.]+)px, ?([-\d.]+)px\).*scale\(([\d.]+)\)/.exec(up.style.transform || ""), F = CARD_FAN; if (!m) return;
    const s = +m[3], mid = +m[1] + F.w / 2, half = F.w * s / 2, foot = +m[2] + F.h, W = innerWidth, H = innerHeight, w = CARD_INFO.w, e = CARD_INFO.edge;
    const rightAt = mid + half + CARD_INFO.gap, leftAt = mid - half - CARD_INFO.gap - w, right = rightAt + w <= W - e;
    const x = right ? rightAt : Math.max(e, leftAt), h = el.offsetHeight || 0;
    el.style.left = Math.round(x) + "px"; el.style.top = Math.round(Math.max(e, Math.min(H - e - h, foot - F.h * s))) + "px"; el.classList.toggle("left", !right);
}
// TAP AWAY: a press anywhere but on a card of the fan lets the risen card down (the owner: "you can tap away to close the card"). The press still does what it does there
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pointerdown", ev => {
    if (!_cinfo || typeof _cf === "undefined" || !_cf || !_cf.up) return; const t = ev.target; if (t && t.closest && t.closest(".cf-card, .cf-chip, #cbBank, #cbInfo, .un-gho")) return;   // (on the pop-out itself: it stays, and what is under it is not pressed)
    _cf.up = null; if (typeof _cfLayout === "function") _cfLayout();
}, { capture: true, passive: true });
