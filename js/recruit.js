// ─────────────────────────────────────────────────────────
//  THE QUICK RECRUIT, AND A FOLLOWER'S SHOT
// ─────────────────────────────────────────────────────────
// (Here since 2026-12-11, when the clone system went with every creature: the owner, "Bugs and clones are gone in this new game. No predators"; docs/HEXAGON-SWITCH-PLAN.md. They were js/clone.js's.)

// o (optional; the follower combat redesign, docs/FOLLOWER-COMBAT-REDESIGN.md): { speed (tiles a frame), range (tiles: it flies that far and no farther), kind (its look: js/game.js _drawFollowerProjectile),
// onLand (called where it ends without hitting anything) }. `target` may be a point ({ x, y }): the shot flies toward it. Returns the shot, or null.
function spawnFollowerProjectile(actor, target, color, damage, radius, onHit, hit, o) {   // hit: what the shot is (js/damage.js)
    if (!target || target.dead) return null;
    const dx = target.x - actor.x, dy = target.y - actor.y;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = (o && o.speed) || 0.18;
    const p = {
        x: actor.x, y: actor.y,
        vx: (dx/dist)*speed, vy: (dy/dist)*speed,
        color, damage, radius: radius||4,
        life: o && o.range > 0 ? Math.ceil(o.range/speed) : Math.ceil(dist/speed) + 10,
        source: actor, onHit, hit: hit || null,
        element: actor.element || null,
        frame: 0
    };
    if (o && o.kind) p.kind = o.kind;
    if (o && o.onLand) p.onLand = o.onLand;
    if (typeof cardShapeShot === "function") cardShapeShot(p, actor);   // (a card's shot in a battle: only its own target, js/cardshapes.js)
    followerProjectiles.push(p);
    return p;
}


// THE QUICK RECRUIT. "I would really like a button near the roster, so if the roster is looking slim the user can create a recruit rapidly." It costs RECRUIT_COST shards and a follower comes out at the
// Crystal as it was found: a BRAWLER, a MAGE or a TECHNICIAN (FOLLOWER_TYPES, js/species.js: an even draw of the three) made of one of the elements brought online (an even draw, modulationPick below). The player does
// not choose either, and cannot change them afterwards ("they have their class already and you just have to evolve them to make them better": js/evolution.js); the toast says what came out.
// It is offered in the ROSTER only (the Command Center's roster tab and the phone roster): "that needs to be the only way", so the Crystal menu and the dock have none.
// The price is the archive's (the Next Major Update Framework's follow-up scope, 2026-10-31: "Directly purchasing a recruit costs exactly 200 shards"); it was 30. This button is the one way to recruit
// (the free, once-each recruitment posts were removed, the owner, 2026-11-24: "Remove posts entirely"); it is not limited (open: docs/OPEN-QUESTIONS.md). Breeding a bonded pair's offspring is the cheaper paid way in (js/breeding.js, BREED.price).
const RECRUIT_COST = 200;
// THE TUTORIAL'S FIRST RECRUIT IS FREE (the owner, 2026-11-24, of a new player at the RECRUIT step with ◆100 and the price ◆200: "First recruit free"). While the tutorial is in progress and its RECRUIT
// step is not done, the first + RECRUIT costs nothing; once one recruit has been made in the tutorial (S.freeUsed, kept in the save: js/facilitysave.js `script.fr`) the price is RECRUIT_COST again.
// Past that step, after the tutorial, or with no tutorial (the website's background, a test room): RECRUIT_COST, as ever.
function recruitFreeNow() {
    const S = typeof _fp !== "undefined" && _fp && _fp.tut && _fp.tut.script; if (!S || S.doneAt || S.freeUsed || typeof TUT_STEPS === "undefined") return false;
    const ri = TUT_STEPS.findIndex(s => s.id === "recruit"); return ri >= 0 && (S.step | 0) <= ri;
}
// what + RECRUIT costs now: 0 for the tutorial's first, else RECRUIT_COST
function recruitPrice() { return recruitFreeNow() ? 0 : RECRUIT_COST; }
// The type of a recruit that is not asked for one: an even draw of the three.
function recruitDrawType() { return FOLLOWER_TYPE_ORDER[Math.floor(Math.random() * FOLLOWER_TYPE_ORDER.length)]; }
// `type`, `element`: for a test or a scripted recruit (an element asked for comes with its energy card, free: js/helpers.js spawnFollowerAtCrystal); none is a draw of the type, and NO ELEMENT:
// a recruit starts elementless (docs/ENERGY-CARDS.md rule 12) until you give it an energy card (the roster's ENERGY slot, js/cardsui.js).
function recruitFollower(type, element) {
    const cost = recruitPrice();
    if (shardCount < cost) { floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: "NEED " + cost + " SHARDS", color: "#f44", life: 90, vy: -0.2 }); return false; }
    shardCount -= cost;
    { const S = typeof _fp !== "undefined" && _fp && _fp.tut && _fp.tut.script; if (S && !S.doneAt) S.freeUsed = true; }   // (one recruit made in the tutorial, free or paid: the next pays)
    const none = typeof ENERGY_NONE !== "undefined" ? ENERGY_NONE : null;
    const t = FOLLOWER_TYPES[type] ? type : recruitDrawType(), e = element && unlockedElements.has(element) && element !== none ? element : none || modulationPick() || "fire";
    spawnFollowerAtCrystal(e, t);
    const def = ELEMENTS.find(x => x.id === e);
    floatingTexts.push({ x: canvas.width / 2, y: canvas.height / 2 - 80, text: e === none ? roleLabel(t) + " RECRUITED! \u00b7 NEUTRAL: " + (typeof energySacrificeOn === "function" && energySacrificeOn() ? "AT LV " + ENERGY.evolveLevel + ", GIVE UP AN ENERGY CARD TO EVOLVE IT" : "GIVE IT AN ENERGY CARD") : roleLabel(t) + " \u00b7 " + (def ? def.label.toUpperCase() : String(e).toUpperCase()) + " RECRUITED!", color: FOLLOWER_TYPES[t].colour, life: 120, vy: -0.2 });
    return true;
}
// The + RECRUIT button: recruit, and bring the roster up to date. With the squad full it asks first who makes room (js/party.js partyPickOpen): nothing is paid until that is chosen, and one question is up at a time.
// The new follower then comes up in the roster that is open (js/commandcenter.js ccShowNew).
function recruitDo() {
    const after = (f) => { if (typeof ccRender === "function") ccRender(); if (typeof radialRender === "function") radialRender(); if (f && typeof ccShowNew === "function") ccShowNew(f); };
    const made = () => { const n0 = followers.length; return recruitFollower() && followers.length > n0 ? followers[followers.length - 1] : null; };   // (the recruit is the last one made: js/helpers.js spawnFollowerAtCrystal)
    if (typeof partyPickBusy === "function" && partyPickBusy()) return false;
    if (shardCount >= recruitPrice() && typeof partyOn === "function" && partyOn() && typeof partyFull === "function" && partyFull() && typeof partyPickOpen === "function") {
        partyPickOpen("A RECRUIT", [crystal.x, crystal.y], () => { after(made()); }, null);
        return true;
    }
    const f = made(); after(f);
    return !!f;
}

// What new followers draw their element from: every element that is online, which is all six from the start (js/facilityplay.js). There is no mix to narrow. (WATER, `unfound`: never drawn till its stages are built, js/config.js)
function recruitElementPool() {
    return ELEMENTS.filter(e => unlockedElements.has(e.id) && !e.none && !e.unfound).map(e => e.id);
}
// One element, evenly from those brought online; null when nothing is.
function modulationPick(rnd) {
    const ids = recruitElementPool();
    if (!ids.length) return null;
    return ids[Math.min(ids.length - 1, Math.floor((typeof rnd === "number" ? rnd : Math.random()) * ids.length))];
}
