# Card makers: rival companies behind the cards

- **Status: Implemented** in build `2026-11-17uo` (2026-12-25; the owner: "I say cook. Don't make the cards that were removed"). A look only: no rule reads a maker. The direction is the owner's; each name, slogan, picture and which maker makes which card is the agent's, **provisional**.
- **Branch:** `claude/friendly-thompson-w581x0`, over main's `2026-11-17un`; main since `2026-11-17uo`.
- **Pictures:** `../design/cards/makers/` (`1-seven-makers.jpg`, `2-in-the-hand.jpg` today against the draft, `3-in-a-battle.jpg`, and `card-makers.html`, each card to tilt with a finger; the draft's sources in its `src/`). As built: `4-in-the-game.jpg`, `5-the-deck-sheet.jpg`, `6-all-193.jpg` (every card, maker by maker).
- **Related:** `CARD-READABILITY.md` (the one card face and its reading order), `UI-STYLE.md`, `CARD-SHOP.md`, `FACILITY-CIRCUIT.md` §0 (the Underground).

## 1. The ask (the owner, 2026-12-25)
"I want to make the cards look super cool now. [...] can we try to think about a new design that looks futuristic, commercialized? [...] I like the Borderlands idea where they have like different suppliers, different manufacturers for their different guns. Bungie did the same thing".

Then, of the draft: "I say cook. Don't make the cards that were removed. I'm pretty sure, check to make sure that recently a large portion of cards were removed." They were: 25 equip cards cut for good and the 18 Player cards out for now in build `2026-11-17ul`, others before.

## 2. The makers (the words and pictures the agent's, provisional)
**A card is a product, and a company made it.** Each maker has its own card shape, material, lettering, logo and slogan, and the picture is the thing it sells. The maker follows from **what the card does**, so the shape tells you the job before you read.

| Maker | Its job | Elements it mostly covers | Slogan | The look | Drawn on |
|---|---|---|---|---|---|
| **GRUDGE HEAVY** | hits hard | fire, ground | "Built angry." | worn orange steel, bolts, stencil | BREAKTHROUGH |
| **MOTHERWALL** | guards | core | "Stay behind us." | thick white ceramic, round corners | SHIELD WALL |
| **MOREWATT!** | powers up | electric | "You will never need this much." | foil, ink, a sticker | CAPACITOR |
| **KELVIN+CROSS** | aims | ice | "One shot. Billed accordingly." | black metal, one cut, hairlines | MARK |
| **HONEYBANE** | poisons and heals | toxic, blossom | "The cure is sold separately." | gold, glass, an apothecary's label | CONTAGION |
| **ELSEWHERE** | moves things | flux, water | "You were never here." | the card split and slipped sideways | SWAP |
| **OFFBRAND** | cheats | the banned Underground cards | "No receipt. No refunds." | another maker's card, scratched out, on cardboard and tape | SURE THING |

**What never moves:** the cost gem, the card type's tag and its colour, the element, the name, who plays it and at what, the effect, the rarity. The words and numbers are the game's own (`tacticFaceModel`).

**Names:** seven made up for this. A quick web search of the five least ordinary (Motherwall, Honeybane, Morewatt, Kelvin Cross, Grudge Heavy) found no company or game using them; ELSEWHERE and OFFBRAND, ordinary words, were not searched. It is not a trademark check.

## 3. What is built
- **199 cards** (SPRING TIDE and HIGH WATER, ELSEWHERE's, 2026-12-26, "Build water."; EXPIRATION DATE and BAD BATCH, HONEYBANE's, 2026-12-26, "build Toxic"; 193 at first, 194 with ROCK's ward; 2026-12-26, "build Fire": FEED THE FIRE and NOTHING LEFT TO LOSE in, ADRENALINE out), every card a run can own: the 106 of the deck and 93 of gear, each made by one maker with a product of its own (`js/cardmakers.js` `CARD_MAKERS`, its `deck` and `gear`). **None** for a card removed (`EQUIP_RETIRED`), for the 18 Player cards (`EQUIP_PLAYER_LIVE` off; they show the plain face, INACTIVE, where a sheet lists them), for energy cards or for a follower's own attack cards: a creature's attack is not a product.
- **Where:** everywhere the one card face is drawn: the battle's hand, the deck sheet, the collection, the card shop, a pack, the pickers. `js/cardface.js` `cardFaceHTML` asks `cardMakerOf(o.card)` and hands the card to `cardMakerFaceHTML`; a card with no maker is the plain face as before.
- **A card is two pictures and live words:** its maker's frame (`img/goods/frame-<maker>.webp`, 720 x 1008) and its product (`img/goods/<card id>.webp`, 600 x 448, clear), with the game's own words over them: cost gem, type tag, the element under the gem, name, who and target, effect, note, rarity as six pips, the maker's name and logo. The slogan stands where the effect is short and no note needs the room.
- **Sizes:** a name is as big as its maker's letters let it fit (`cardMakerNameSize`, by the letters' own widths, so no name is cut); an effect is bigger the shorter it is (`CARD_MAKER_FX`), three lines at most.
- **Loading:** 7.1 MB in all, each product fetched as its card is shown; a battle fetches its deck's before the first deal, and the Cards sheet the seven frames and the letters as it opens (`cardMakersWarm`).
- **Letters:** nine typefaces cut to the letters used, 64 KB in all, with their licences (`fonts/makers/README.md`).

### Making or changing one (for a builder)
1. A new card: add its id to its maker's `deck` or `gear` in `js/cardmakers.js` and its model to that maker's file in `design/cards/makers/studio/` (built from `kit.js`, three.js).
2. `node tools/goods.js <card id>` bakes it (`frames` for the seven frames, a maker's name for all of its own, nothing for all 200: about a minute; `--sheet=file.png` for a look at them together).
3. `node tools/images.js` (or the stamp) writes its fingerprint in `js/imgmap.js` (`IMG_GOODS`).
4. `tests/cardmakers.js` fails for a card with no maker or no picture, a picture or a maker's line left behind by a removed card; `tests/cardface.js` measures every card's words in a real browser.

## 4. Open (for the owner)
1. Names and slogans, and any card that sits with the wrong maker or has the wrong product.
2. The 18 Player cards: no maker until the cube's cards are redesigned.
3. Energy cards and the packs themselves: as they were. Packs sold by a maker would be a natural next step; not proposed as a rule.
4. Whether a maker ever means anything in the rules: **answered 2026-12-26, yes** (a trait each, sponsors, OFFBRAND dropped; designed, not built): `CARD-REDESIGN.md` §1b.
5. Rarity: the same six pips as before; the material does not get better with it.

## 4b. Energy cards by the company, and packs by the company (the owner, 2026-12-26; **Designed in part**, nothing built)
- **The ask:** "we need to begin working on changing the look of the energy cards and the attack cards and the movement cards and the block cards for each follower. So the way I want to do energy cards is it depends on which pack you bought it from. [...] the shop has a rotating supply of different manufacturers' cards packs, and when you get the cards from the pack, they all have the same border and stuff, same look, and you get energy cards from there that match that supplier. So you can have energies in your deck of all different types, and you can't" (the message ended there: the rest to be asked).
- **What it says:** a pack is one company's; the shop's packs rotate; every card in it, its energy cards too, wears that company's look; a deck may mix energy of any company.
- **It changes:** §4.3 (the packs as they were). The shop's shelf that rotated single cards was removed 2026-12-05 (`CARD-SHOP.md` §1b); this is packs, a new thing. OFFBRAND is dropped (`CARD-REDESIGN.md` §1b), so six companies.
- **Draft 1** (the agent's, to react to): the game's energy crystals in the six frames, FIRE, ELECTRIC and TOXIC: `../design/cards/makers/7-energy-by-maker-draft1.jpg`.
- **Open:** the end of the sentence; whether an energy card counts as its company's card for the 2nd and 4th card effects and a sponsor's minimum (`CARD-REDESIGN.md` §5); how often the packs rotate, how many stand at once, whether singles follow; the looks of the attack, MOVE and BLOCK cards of each follower (today a creature's attack is not a product: §3); what the energy cards already owned, the starters' and NEUTRAL look like.

## 4c. Each follower's own cards, by its species and its element (the owner, 2026-12-26; **Proposed look**, nothing built)
- **The owner,** asked how each follower's attack, MOVE and BLOCK cards should look: "Base the follower cards on their element and species". So a company's border is for what you buy (§4b), and a follower's own cards wear none.
- **Draft 1** (the agent's, waiting for the owner): six followers, one a species, each with its attack, its MOVE and its BLOCK: `../design/cards/species/1-species-cards-draft1a.jpg` and `1-species-cards-draft1b.jpg` (drawn by `../design/cards/species/src/`: `frames.js` the borders, `art.js` the MOVE and BLOCK pictures).
  - **The species is the border,** made of what its die is made of (`js/dicecore.js` `DICE_FAMILIES`): GOLEM cracked stone; MOLLUSK a pearl shell with pearls and a spiral; SPINE-LEG black armour with jointed legs and bone tips; ELEMENTAL the raw element itself; JELLY gel with bubbles, dripping; DRONE machined metal with lamps and a lens.
  - **The element is the colour:** the light in the cracks, the edges, the words, the world behind.
  - **The attack** keeps its approved picture (`ATTACK-CARD-ART.md`). **MOVE** shows the follower's own 3D model crossing lit hexes with its trail behind it. **BLOCK** shows it behind a guard of its species' kind (a stone wall, a shell, two claws, a row of element spikes, a gel bubble, hexagon panels).
  - The words are today's; no rule, number or cost is changed.
- **Draft 2** (2026-12-26), two of the six drawn again, waiting for the owner's pick; of the other four the owner has said nothing yet:
  - **MOLLUSK, dark** (the owner: "I don't like the mollusk. Make it look like dead volcanic rock. Or just, you know, dark volcanic rock maybe. I think, or some other darker shell look."; the pearl shell is **superseded**): `../design/cards/species/2-mollusk-dark-draft2.jpg` (`src/moll.js`), A dead volcanic rock, full of burst bubbles; B dark volcanic rock in columns, its element's light in the seams; C a black ridged shell with black pearls. **The owner picked A** (2026-12-26).
  - **SPINE-LEG's BLOCK** (the owner: "I don't like how the spine-legged is holding up their legs for the block."; the two raised legs are **superseded**): `../design/cards/species/2-spineleg-block-draft2.jpg` (`src/spine.js`), 1 a low plate of its own black armour with bone spikes; 2 its legs folded down low across its front.
- **Draft 3** (2026-12-26), waiting for the owner:
  - **SPINE-LEG's BLOCK is the creature itself in a defensive stance** (the owner: "Just have the spine legs in a defensive stance."; draft 2's plate and folded legs are **superseded**): `../design/cards/species/3-spineleg-stance-draft3.jpg`, the followers' own 3D models posed (`src/stance_forms.js`), low, legs spread and planted, nothing drawn in front; ELECTRO SKINK's tail curls over its back. The game's models are unchanged. DUST FEELER, the family's fifth, has no legs to pose and is not drawn yet.
  - **ROTSHARD's BLOCK** (the owner: "I don't like rotten decoys block.", read by the agent as the BLOCK in ROTTEN DECOY's row, ROTSHARD's; the wall of stone blocks is **superseded** on his card): `../design/cards/species/3-rotshard-block-draft3.jpg`, 1 leaning into the blow; 2 a ring of his own green crystals up out of the dirt round him.
- **Draft 4** (2026-12-26; the owner: "I like the block design. I think that the crystals, it could be a bit more jagged."): the ring of ROTSHARD's own crystals is the direction, its shards now broken and crooked with splinters at the foot, `../design/cards/species/4-rotshard-jagged-draft4.jpg`: 1 the same ring, jagged; 2 more shards, longer and sharper. His own body is his 3D model, unchanged. **The owner picked 2** (2026-12-26; its pose is form 9913 in `src/stance_forms.js`). Not in the game.
- **The six together, with the owner's picks in them** (2026-12-26): `../design/cards/species/5-six-species.jpg`, a card of each species. The GOLEM, SPINE-LEG, ELEMENTAL, JELLY and DRONE borders are draft 1's. **All six approved** (the owner, the same day: "The other five borders are good"). Nothing in the game yet.
- **Draft 5, the other four species' BLOCK** (2026-12-26; the agent's, after the owner's word on the SPINE-LEGS and ROTSHARD): the creature itself blocks, nothing drawn in front; draft 1's spikes, bubble and hexagon walls **superseded** if it is liked. `../design/cards/species/6-block-four-draft5.jpg`: VOIDSTAR closes its arms up round its orb; EMBER HOOD down low, its stone back to the blow and its fire behind it; JELLY RAM squashed low and wide; RIMESTAR spreads its six blades. Poses in `src/stance_forms.js`; the game's models are unchanged. VOIDSTAR's and JELLY RAM's **superseded** by draft 6; EMBER HOOD's and RIMESTAR's not yet said yes or no to.
- **Draft 6** (2026-12-26; the owner: "The Jelly Ram looks smashed, and so does the Void Star."): both at their own proportions, nothing scaled, `../design/cards/species/7-voidstar-jellyram-draft6.jpg`. VOIDSTAR 1 all five arms up in a cage round its orb, 2 two arms up and three planted; JELLY RAM 1 its glass head lowered to the blow, 2 its tentacles planted in front of it (forms 9924, 9925, 9921, 9926). **The owner picked 2** (2026-12-26: "The second block looks better", read by the agent as 2 of both).
  - The lit hex, the cracked floor and the sparks where the blow lands are the agent's, provisional (`src/art.js` `brace`).
- **The full set** (2026-12-26): one follower a species, its attack, MOVE and BLOCK with every pick in it: `../design/cards/species/8-full-set-a.jpg`, `8-full-set-b.jpg` (`src/sheets.js` w and x). Waiting for the owner's yes to build it.
  - **Its energy costs were wrong when first sent** (typed by hand by the agent): ROTTEN DECOY is 1, ZIGZAG DASH 2, WOBBLE SLAM 2. Redrawn the same day; `src/sheets.js` now reads each cost from the game (`js/cardbattle.js` `ENERGY_COSTS`), and the line under the name says the attack's own type (CRUSHING, PROJECTILE), not the follower's element, when the attack is not an Elemental one.
- **Element effects on the cards** (2026-12-26; **drafts, nothing built**). The owner: "I want a card cards that hit with an elemental effect to have like an effect that's representative of their element. But not when a creature's attack has no element.", then "also want the same effect on cards that get stronger if you meet the conditions."
  - **An attack card wears its element's effect round its edge when the game types the attack Elemental** (`js/damage.js` `DMG_FORM`; a battle card's `dtype`): `../design/cards/species/9-element-effects.jpg`: fire's flames, electric's arcs, ice's icicles and frost, toxic's slime, flux's crystals and arcs, core's hexagons, blossom's vines. Slashing, Piercing, Crushing, Projectile and Earthquake attacks stay plain (the last two on the sheet). **The reading is the agent's, provisional:** every evolved follower's hit has some of its element in it, so "has no element" is read as the attack's type.
  - **A card with a condition lights up only while its condition is met** (the agent's reading, provisional): `../design/cards/species/10-condition-met.jpg`, plain above, met below. The cards with one: CHARGE, FLASHPOINT, SHATTER, FINISH, BACKLASH, HONED EDGE (`js/cardbattle.js` `_CB_COND`) and FESTER. One with no element (HONED EDGE) gets a plain gold light. Whether the cards that grow by degrees (EXPIRATION DATE, FEED THE FIRE, NOTHING LEFT TO LOSE) light up too is open.
  - Drawn by `src/elfx.js`. WATER, GROUND and ROCK have no effect drawn yet. For the game (the agent's plan, for old iPads): one baked picture an element, moved by opacity and transform only.
- **Open:** the owner's yes to the look; whether the basic attack and the Ultimate wear it too; unevolved followers, who have no species yet (`js/dicecore.js`: unformed).

## 5. Checked
In Chromium at 1180 x 820 and 1024 x 768: the hand, a card raised, the deck sheet, the collection, the shop and a pack; every card's words measured. **Not seen on an iPad.** The names were not checked as trademarks (a quick web search of the five least ordinary found no company or game using them).
