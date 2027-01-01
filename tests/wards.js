// THE WARDS, the resistance cards (build 2026-11-17ju; js/cards.js EQUIP_WARDS, equipWardMult, equipWardReady; js/damage.js dmgApply; js/circuit.js circuitWardPrize; docs/WARD-CARDS.md).
// ASKED (the owner, 2026-12-11): "there should be equip cards that grant resistances to different elements"; asked, "One per element", "×0.7, stacks", and of where they come from, "Both":
// in the packs, and the challenger of that element's prize.
//   THE CARDS     eight, one for each element in the game's list (WATER's too), the WARD kind, Refined, Pack 1's; their words from the game's own resistance; a symbol each
//   THE FIT       any follower, whatever its element, class or form; never the player
//   THE HIT       the element's part of a hit of the ward's element on its wearer ×0.7 (DMG_RESIST), on top of the wheel; another element's hit, the physical part and a follower
//                 without it untouched; the game's word (FIRE RESIST)
//   THE PACKS     Pack 1 deals six now (not BLOOM's before the purification, nor WATER's while nothing is water); the shop sells what the packs deal
//   THE CIRCUIT   a robot's first defeat gives its element's ward, kept for good
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const { ROOT, scriptOrder, makeBrowserSandbox } = require('./domstub.js');
const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();   // a throw outside a check fails the suite (tests/failloud.js)
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let failures = 0;
function group(n) { console.log('\n' + n); }
function check(name, fn) { try { fn(); console.log('  ok   ' + name); } catch (e) { failures++; console.log('  FAIL ' + name + ' — ' + e.message); } }
function ok(c, m) { if (!c) throw new Error(m); }
function same(a, b, m) { if (a !== b) throw new Error(`${m}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }
function near(a, b, m, eps) { if (!(Math.abs(a - b) <= (eps || 1e-9))) throw new Error(`${m}: expected ${b}, got ${a}`); }

const WARDS = [['ward_fire', 'HEAT SHIELD', 'fire'], ['ward_electric', 'GROUNDING STRAP', 'electric'], ['ward_ice', 'INSULATED HIDE', 'ice'], ['ward_flux', 'PHASE ANCHOR', 'flux'],
               ['ward_core', 'SHOCK PADDING', 'core'], ['ward_toxic', 'FILTER MASK', 'toxic'], ['ward_blossom', 'WEED BARRIER', 'blossom'], ['ward_water', 'SEALANT COAT', 'water'], ['ward_ground', 'RUBBLE GUARD', 'ground'], ['ward_rock', 'ROCKFALL NET', 'rock'], ['ward_metal', 'CHAINMAIL LINER', 'metal']];

(async () => {
    const context = vm.createContext(makeBrowserSandbox({}));
    for (const rel of scriptOrder()) { try { vm.runInContext(rd(rel), context, { filename: rel }); } catch (e) {} }
    for (let i = 0; i < 20; i++) await new Promise(r => setImmediate(r));
    const run = s => vm.runInContext(s, context), J = s => JSON.parse(run('JSON.stringify(' + s + ')'));
    // a follower of yours to be hit (an unevolved one: no subclass row, so only the wheel and the ward act), and a creature of an element that hits it, its hit half physical and half elemental
    run(`globalThis.__mine = (el) => { spawnFollowerAtCrystal(el, 'brawler'); const f = followers[followers.length - 1]; f.cards = [null, null]; return f; };
         globalThis.__foe = (el) => ({ x: 5, y: 5, team: 'red', element: el, dead: false });   // (an enemy that hits with an element: the ant it was went with the creatures, 2026-12-11; a robot's form wears no cards either)
         globalThis.__drop = (f) => { followers.splice(followers.indexOf(f), 1); actors = actors.filter(a => a !== f); };`);

    group('THE CARDS (js/cards.js EQUIP_WARDS)');
    check('eleven wards (METAL\'s, CHAINMAIL LINER, 2026-12-27: docs/METAL-LINE.md §6; ROCK\'s, ROCKFALL NET, 2026-12-26: docs/ROCK-LINE.md §7), one for each element in the game\'s list but NEUTRAL (WATER\'s too; GROUND\'s since its stage 4, docs/GROUND-LINE.md §5.8), the WARD kind, Refined, dealt by Pack 1, with the agent\'s names', () => {
        const cs = J('Object.values(EQUIP_CARDS).filter(function(c){ return c.kind === "ward"; }).map(function(c){ return [c.id, c.name, c.match, c.ward, c.rarity, c.pack]; })');
        same(cs.length, 11, 'the wards'); for (const [id, name, el] of WARDS) { const c = cs.find(x => x[0] === id); ok(c, id + ' is missing'); same(c.slice(1).join(), [name, el, el, 'refined', 'pack1'].join(), id); }
        same(J('ELEMENTS.filter(function(e){ return !e.none && !e.nocard; }).map(function(e){ return e.id; }).sort().join()'), WARDS.map(w => w[2]).sort().join(), 'an element of the list without a ward, or a ward of none');   // (GROUND: in the list since its stage 1, `nocard`: its ward owed with its cards, docs/GROUND-LINE.md §5 stage 4)
    });
    check('their words come from the game\'s own resistance (DMG_RESIST, 0.7: 30% less), full and short; the kind line says the element; each has a symbol, coloured by its element', () => {
        same(J('DMG_RESIST'), 0.7, 'the game\'s resistance');
        const r = J('["ward_fire", "ward_blossom"].map(function(id){ const c = equipCard(id); return [c.text, equipShortText(c), equipKindLabel(c), cardIconHas(id)]; })');
        same(r[0].join('|'), 'RESISTS FIRE: THE FIRE PART OF A HIT ON IT DOES 30% LESS|RESISTS FIRE (−30%)|RESISTANCE · FIRE|true', 'HEAT SHIELD');
        same(r[1].join('|'), 'RESISTS BLOOM: THE BLOOM PART OF A HIT ON IT DOES 30% LESS|RESISTS BLOOM (−30%)|RESISTANCE · BLOOM|true', 'WEED BARRIER (BLOOM\'s word, not its id)');
        ok(J('Object.values(EQUIP_CARDS).filter(function(c){ return c.kind === "ward"; }).every(function(c){ return equipShortText(c).length <= EQUIP_SHORT.max && cardIconHas(c.id); })'), 'a ward with long short words or no symbol');
    });

    group('THE FIT: any follower, never the player');
    check('a fire Brawler, an ice Mage and an electric Technician each can wear every ward (the fire ward on a fire follower too); the player cannot; one card is not worn twice', () => {
        const r = J(`(function(){ const out = []; for (const [el, role] of [['fire', 'brawler'], ['ice', 'sniper'], ['electric', 'camper']]) { spawnFollowerAtCrystal(el, role); const f = followers[followers.length - 1];
            out.push(Object.values(EQUIP_CARDS).filter(function(c){ return c.kind === "ward"; }).map(function(c){ return equipFit(f, c); }).filter(Boolean).length); __drop(f); }
            return { fits: out, player: equipWhyNot(player, 'ward_fire', 0) }; })()`);
        same(r.fits.join(), '0,0,0', 'wards that did not fit'); same(r.player, 'FOLLOWERS ONLY', 'the player');
    });

    group('THE HIT (js/damage.js dmgApply)');
    check('a FIRE creature\'s hit on a neutral-to-fire follower (an electric one): its fire part ×0.7 with HEAT SHIELD worn, its physical part as it was; in either slot', () => {
        const r = J(`(function(){ const f = __mine('electric'), a = __foe('fire'); const o = {};
            o.none = dmgApply(f, 20, a, 'fire', {}); f.cards = ['ward_fire', null]; o.worn = dmgApply(f, 20, a, 'fire', {}); f.cards = [null, 'ward_fire']; o.slot2 = dmgApply(f, 20, a, 'fire', {});
            f.cards = [null, null]; o.phys = dmgApply(f, 20, a, null, { element: 'none' }); __drop(f); return o; })()`);
        // the creature's hit is half physical, half fire: 10 + 10 with none, 10 + 7 with the ward (electric is even with fire on the element chart, js/elements.js; the toxic follower this check
        // used under the wheel of twelve beats fire on the chart, so fire's part on it is ×0.7 before any ward)
        near(r.none, 20, 'with no ward'); near(r.worn, 10 + 10 * 0.7, 'with HEAT SHIELD'); near(r.slot2, r.worn, 'in the second slot');
    });
    check('it stacks with the wheel: fire on an ICE follower (×1.75) becomes ×1.75 × 0.7 ≈ ×1.2 on its fire part; electric on it, under HEAT SHIELD, is untouched; a follower that wears the ICE ward is not helped against fire', () => {
        const r = J(`(function(){ const f = __mine('ice'), fire = __foe('fire'), elec = __foe('electric'); const o = {};
            o.wheel = getElementMultiplier('fire', 'ice'); o.none = dmgApply(f, 20, fire, 'fire', {}); f.cards = ['ward_fire', null]; o.worn = dmgApply(f, 20, fire, 'fire', {});
            o.elecWorn = dmgApply(f, 20, elec, 'electric', {}); f.cards = [null, null]; o.elecNone = dmgApply(f, 20, elec, 'electric', {}); f.cards = ['ward_ice', null]; o.wrong = dmgApply(f, 20, fire, 'fire', {});
            __drop(f); return o; })()`);
        same(r.wheel, 1.75, 'the wheel: fire on ice'); near(r.none, 10 + 10 * 1.75, 'with no ward'); near(r.worn, 10 + 10 * 1.75 * 0.7, 'with HEAT SHIELD'); near(r.elecWorn, r.elecNone, 'an electric hit under HEAT SHIELD'); near(r.wrong, r.none, 'the ICE ward against fire');
    });
    check('two wards of different elements each count against their own element; a follower that wears none, and an enemy that is no follower of yours (it wears no cards), are untouched', () => {
        const r = J(`(function(){ const f = __mine('core'), g = __mine('core'); f.cards = ['ward_fire', 'ward_core']; const o = {};   // (a core follower: even with fire and with core on the element chart)
            o.fire = dmgApply(f, 20, __foe('fire'), 'fire', {}); o.core = dmgApply(f, 20, __foe('core'), 'core', {}); o.other = dmgApply(g, 20, __foe('fire'), 'fire', {});
            const ant = __foe('toxic'); ant.cards = ['ward_fire', null]; o.creature = equipWardMult(ant, 'fire'); __drop(f); __drop(g); return o; })()`);
        near(r.fire, 17, 'fire on HEAT SHIELD and SHOCK PADDING'); near(r.core, 10 + 10 * 0.7 * 1, 'core on them'); near(r.other, 20, 'a follower with none'); same(r.creature, 1, 'an enemy');
    });
    check('the word over the follower is the game\'s: FIRE RESIST', () => {
        const r = J(`(function(){ floatingTexts.length = 0; const f = __mine('toxic'); f.cards = ['ward_fire', null]; f._dmgWordAt = undefined; dmgApply(f, 20, __foe('fire'), 'fire', {}); __drop(f); return floatingTexts.map(function(t){ return t.text; }); })()`);
        ok(r.includes('FIRE RESIST'), 'the words: ' + r.join('|'));
    });

    group('THE PACKS AND THE SHOP');
    check('no pack deals a ward (equipment cards out of the packs, the owner, 2026-12-23); the shop singles sell them: BLOOM\'s when BLOOM\'s cards are ready, not WATER\'s until SUDS is beaten (then it does) — was Pack 1 deals the wards: BLOOM\'s when BLOOM\'s cards are dealt (from the start since THE UNDERGROUND; before, once the purification module had run), not WATER\'s while nothing is water (then it does); the shop\'s singles are what can be dealt', () => {
        const r = J(`(function(){ const Q = questState('purify'), keep = [Q.installedAt, Q.purifiedAt], w = () => equipPackPool(EQUIP_PACK).filter(function(c){ return c.kind === "ward"; }).map(function(c){ return c.match; }).sort().join(), sold = () => shopSinglesKeys().filter(function(k){ return /^ward_/.test(k); }).length;
            const o = {}; Q.installedAt = 0; Q.purifiedAt = 0; o.before = w(); o.soldBefore = sold(); o.bloomBefore = equipBloomReady(EQUIP_CARDS.sap_vein); Q.installedAt = 1; Q.purifiedAt = 2; o.after = w();
            const water = ELEMENTS.find(function(e){ return e.id === "water"; }); water.unfound = false; o.water = w(); water.unfound = true; Q.installedAt = keep[0]; Q.purifiedAt = keep[1];
            o.series2 = equipPackPool(EQUIP_PACK2).filter(function(c){ return c.kind === "ward"; }).length; return o; })()`);
        const six = 'core,electric,fire,flux,ice,toxic';   // (BLOOM's cards open from the start since THE UNDERGROUND: js/conversion.js convertReady; its ward goes with them)
        same(r.before, '', 'no ward in Pack 1 before'); same(r.soldBefore, r.bloomBefore ? 7 : 6, 'sold before'); same(r.after, '', 'no ward in Pack 1 after');
        same(r.water, '', 'still none in a pack once water is found (SUDS, 2026-12-23)'); same(r.series2, 0, 'Series 2 deals none');
    });
    check('in 3000 packs no ward and no equipment card comes up at all (the owner, 2026-12-23)', () => {
        const r = J(`(function(){ const n = {}; for (let s = 1; s <= 3000; s++) for (const id of equipPackRoll(s)) n[id] = (n[id] || 0) + 1; return { w: ["ward_fire", "ward_electric", "ward_ice", "ward_flux", "ward_core", "ward_toxic"].map(function(i){ return n[i] || 0; }), r: ["furnace_heart", "corrosive_reservoir", "vortex_core"].map(function(i){ return n[i] || 0; }) }; })()`);
        same(r.w.join(), '0,0,0,0,0,0', 'a ward came out of a pack'); same(r.r.join(), '0,0,0', 'an equipment card came out of a pack');
    });

    group('THE CIRCUIT (js/circuit.js circuitWardPrize)');
    check('a robot\'s first defeat gives its element\'s ward, kept for good and found at once (the TOASTY: HEAT SHIELD; the ICE CARRIER: INSULATED HIDE); a style whose ward is not in the game yet gives none', () => {
        const r = J(`(function(){ const o = {}; equipOwnedSet().delete('ward_fire'); equipOwnedSet().delete('ward_ice');
            o.fire = circuitWardPrize({ def: { style: 'fire' }, x: 0, y: 0 }); o.ownFire = equipOwns('ward_fire'); o.foundFire = equipIsFound('ward_fire');
            o.ice = circuitWardPrize({ def: { style: 'ice' }, x: 0, y: 0 }); o.ownIce = equipOwns('ward_ice'); o.water = circuitWardPrize({ def: { style: 'water' }, x: 0, y: 0 }); o.none = circuitWardPrize(null);
            o.word = floatingTexts.some(function(t){ return t.text === 'AND HEAT SHIELD!'; }); o.styles = CIRCUIT.robots.map(function(R){ return R.style; }).join(); return o; })()`);
        same(r.fire, 'ward_fire', 'the TOASTY'); same(r.ownFire, true, 'kept for good'); same(r.foundFire, true, 'found'); same(r.ice, 'ward_ice', 'the ICE CARRIER'); same(r.ownIce, true, 'kept');
        same(r.water, null, 'water'); same(r.none, null, 'no robot'); same(r.word, true, 'its word over the robot'); same(r.styles, 'fire,ice,ground,water,rock,metal,metal,blossom,core,toxic,electric,flux', 'the robots today (SNARE, a second of METAL\'s, since 2027-01-01; OUT OF OFFICE, BLOOM\'s, since 2026-12-29; SIR SALVAGE, METAL\'s, since 2026-12-28; Brak, GROUND\'s; SUDS, WATER\'s, 2026-12-23; GRAVEL, ROCK\'s, 2026-12-26; the arena\'s four since 2026-12-18)');
        ok(rd('js/circuit.js').indexOf('circuitWardPrize(r);') > rd('js/circuit.js').indexOf('function circuitReward('), 'the first win\'s reward gives the ward');
    });

    console.log(failures ? `\n${failures} FAILED` : '\nall passing');
    failLoudExit(failures);
})().catch(failLoudCatch);
