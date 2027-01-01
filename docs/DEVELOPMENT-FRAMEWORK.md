# Conduit — Design & Development Framework

> This defines how Conduit is discussed, designed, implemented, tested, and documented. It is a working process, not a new game mechanic specification.

## 1. Purpose

Conduit is built through ongoing collaboration between the user (creative director) and AI coding agents. Ideas evolve over time and different tools may have different access to project history.

This framework preserves creative intent, turns discussions into actionable specifications, keeps agents aligned with approved design and current code, reduces regressions and contradictory documents, and lets a new agent understand the project from GitHub without Notion or prior chats.

**GitHub is the shared, agent-readable development workspace. Notion is supplementary long-term design memory.** GitHub must contain every current requirement an implementation agent needs. Notion can preserve richer discussion history, rationale, creative preferences, alternatives, and rejected concepts.

## 2. Project principles

### Creative direction
- The user owns creative direction and makes final design decisions.
- The agent contributes analysis, options, implementation, and testing — not unapproved creative replacement.
- Preserve intended player experience, not just literal wording from an old note.
- Prefer the simplest design that achieves the intended experience.
- Suggestions remain suggestions until accepted.

### Continuity
- Read existing project material before proposing a new system.
- Reuse existing mechanics, data structures, UI patterns, and terminology where appropriate.
- Distinguish current rules, implementation facts, experiments, and historical concepts.
- A new agent must be able to reconstruct current approved requirements from GitHub alone.

### What is developed
- **All development is the 3D game with card battles on the hexagon floor** (the owner, 2026-12-12: "we should also update all agents to use the new 3d mode for all developments"). Design, build, fix and test-drive that game: over the web the plain address; off the web `?engine=3d&battles=cards&instinct&uniform` (`&uniform`: the uniform battle screen, the game's since build `2026-11-17wc`, the owner, 2026-12-26: "Make the new battle screen the default for everyone"; `?uniform=off` is the screen before it).
- **The 2D game (`?engine=2d`, its real-time fights) and the old ground floor (`?hexfloor=off`, its old opening) are the capsule's** (the owner, 2026-12-12: "Save the game as a capsule for now. We can't afford usage on its future development along side the circuit/underground story"; "Both"; "Separate copy"): `capsule/`, a frozen, playable copy of build `2026-11-17ke` (`../capsule/README.md`). No agent develops, fixes or test-drives them, and no agent edits the capsule. Over the web those two addresses are sent there (`js/config.js` `enginePlan`).
- The 2D frame and its code stay only as the 3D view's fallback (a room it has not built, a device where it fails) and as the engine the tests run the game's rules through. Keep them working for that; do not remove them and do not develop their look.

### Quality
- Correctness and stability take priority over adding content.
- Keep changes scoped, testable, and reversible where practical.
- Preserve working systems unless the request explicitly changes them.
- Consider performance in entity-heavy/per-frame systems and on constrained devices.

## 3. Development lifecycle

Small fixes may use a lightweight version, but must still be understood, verified, and documented.

### A — Understand
1. Read `AGENTS.md`.
2. Inspect active branch and repository state.
3. Read relevant feature docs, changelog entries, open questions, and tests.
4. Inspect actual code paths.
5. Identify the user's desired outcome and what must remain unchanged.

Deliverable: short statement of current behavior, desired outcome, constraints, and affected systems.

### B — Define
Capture:
- Problem/opportunity and player experience.
- Required behavior and explicit non-goals.
- Observable acceptance criteria.
- Dependencies and affected systems.
- Unknowns and decisions still needed.

Separate must-haves from optional ideas. A brainstorm is not automatically scope.

### C — Design
Plan the smallest coherent solution. Consider architecture, entity state/ownership/lifecycle, save/load compatibility, UI/input, procedural generation, edge cases, performance, and interactions with adjacent systems.

For substantial choices, present meaningful options and trade-offs. Wait for the user's decision when a choice changes game design, player-facing rules, data model, or broad architecture. Do not stall on routine implementation details consistent with approved design.

### D — Approve
**Usually safe:** local bug fix restoring documented behavior; internal cleanup required by the feature; routine implementation details; tests/docs for approved behavior.

**Ask first:** new/changed mechanics, costs, rewards, stats, cooldowns, timers, spawn/progression rules; new content not specified by the user; significant art-direction changes; save-format changes, destructive migrations, broad rewrites, or removal of content; unresolved choices with material gameplay impact.

If the user already approved the design in the current conversation or a current GitHub spec, do not ask again.

### E — Implement
Follow existing architecture and naming. Make the smallest complete change. Avoid unrelated refactors and opportunistic features. Keep state transitions explicit; handle lifecycle, cleanup, persistence, and invalid states. Do not duplicate systems.

### F — Verify
- Identify relevant existing tests/checks.
- Add/update tests for new behavior and important edge cases where supported.
- Run available checks and a practical browser/gameplay check where feasible.
- Inspect runtime/console errors where available.
- Review diff for accidental scope expansion, stale comments, broken links, and inconsistent docs.

For gameplay, consider normal and boundary paths, repeated activation, death/removal/respawn, save/load and old data, team/faction ownership, adjacent systems, and high entity counts.

Report exactly what was tested, what passed/failed, and what could not be tested. Implemented does not automatically mean verified.

Tools (2026-11-10):
- `node tests/run.js` runs every suite, one per core at a time (a full run: about 20 minutes on 4 cores, measured 2026-11-23 at build `2026-11-17ct` with 135 suites; 12 at `2026-11-17cb` the day before, the 3D view's suite having grown with the sewer dungeon's checks; it had grown to 30 before its pictures were cut, and was 6 on 2026-11-10 with fewer). Every suite passes; a failure is news. The real-browser checks use Chromium's headless shell (it sizes the window as asked; the full browser in headless mode will not go under 500 px wide). `--jobs=1` runs them one at a time; naming suites (`node tests/run.js moves bible`) runs only those. Each suite's time is printed after it, and the slowest at the end. A real-browser check has no graphics card: a drawn frame costs about a second, and the drawing is worked off after the page's script ends. So a wait that no check looks at is stepped with no picture: `_simStep(false)` for the game (`tests/ghost.js` holds it to a drawn step), `VIEW3D.view.dry(true)` for the 3D view (`tests/view3ddry.js` holds it to a drawn frame), drawing only the frame a check reads.
- `node tests/bible.js --fix` writes the code's value into every number the Bible shows wrong (the words stay a person's job), then checks the page.
- `node tools/stamp.js <build>` stamps a build: the `?v=` on every script and `__PAGE_BUILD` in `game.html`, `BUILD_VERSION` in `js/config.js`, the Bible's build number and footer. It lists anything else in the page that still names the old build instead of changing it. Then it runs the picture tool and the bundler.
- `node tools/bundle.js` (2026-11-11) makes the players' page: `play.html` (game.html with its scripts as one file) and `dist/conduit.js` (the 96 scripts before the boot check, in order, comments taken out by TypeScript's printer). Over the web `game.html` sends a visitor to `play.html`; `?dev` keeps the scripts one by one. `tests/bundle.js` fails when either is stale.
- `node tools/balance.js` (2026-11-13) makes `balance.html`, the page for balancing: every evolved form's stats at level 20 (the same base for all), everyday type and status, alternate moves, ability and Ultimate as their INFO cards say them, and the measured table from `design/balance-trial.json`. It reads the code, so it cannot drift; `tests/balance.js` fails when it is stale, and the stamp makes it. `node tools/balance-trial.js` (minutes, not in the test run) fights each form against three enemies for 20 s and writes the measurements (damage, healing, blocked, assist, lured, control); run it after a balance change, then `node tools/balance.js`.
- `node tools/tactic-trial.js` (2026-12-05; the owner: "Run a measured trial now") plays each of the seventeen tactic cards of Instinct's step 5 in a scripted card battle (the balance trial's squad against three standing neutral ants) and writes `design/tactic-trial.json` with a table on the console: the energy paid, the damage over the plain basic hit, the statuses put on in turns, the hexes pushed or pulled and moved, the Instinct ticks. About a minute; not in the test run. Its readings and the agent's proposals are `INSTINCT-BATTLES.md` §9.9.
- `node tools/images.js` (2026-11-11) brings the pictures up to date: a lossless WebP copy of each picture the game loads (kept only when smaller and exact), `js/imgmap.js` (each picture's address, with a fingerprint of the picture: `imgSrc` in `js/config.js`) and game.html's image preloads. Bake the PNG; this (or the stamp) does the rest. It needs ImageMagick's `convert`; without it a changed picture loads as its PNG. `tests/images.js` fails when any of it is stale.
- `node tools/goods.js [frames | layouts | backs | energy | a maker | card ids]` (2026-12-25; `CARD-MAKERS.md` §3; `energy`, 2026-12-28, each company's energy cards from the renders in `design/cards/makers/energy/art/`, §4f, their Blender scenes beside them; `layouts` and `backs`, the same day, each type's layout and what a card does behind its words, §4d and §4e: run `backs` when a deck card comes or changes what it does) bakes the card makers' pictures, `img/goods/*.webp`, from the 3D models in `design/cards/makers/studio/`: a card's product, a maker's frame. About a minute for all 200; not in the stamp or the test run. Run it when a card comes or its picture changes, then `node tools/images.js`; `tests/cardmakers.js` fails for a card without one.
- `node design/shop/packs/bake.js` (2026-12-27; `CARD-SHOP.md` §5a) bakes the foil packs (PACK 1's, SERIES 2's, DOUBLE EIGHT's, the seven companies' and GLYPH's, §5b; name some to bake only those) and the card's back, `img/packs/*.webp`. About ten seconds; not in the stamp or the test run. Then `node tools/images.js`; `tests/packopen.js` fails for a pack without its foil.
- `node design/league/lair-bake.js` (2026-12-29; `FACILITY-CIRCUIT.md` §0.L) bakes the lair's four pictures, `img/lair/*.webp` (the rock and the flagstones of The Underground once the league is built). Seconds; not in the stamp or the test run. Then `node tools/images.js`; `tests/lair.js` fails for one missing.
- `node tools/lab3d.js` (2026-11-16) makes the live 3D test page, `lab3d/` (a test page apart from the game: `STYLE-EVOLUTION.md` §8): the forms' and props' models, the look, the lab floor and the viewer as one script, and the page from its template. `--export` reads the lab's eight ground-floor rooms from the running game first. It is a snapshot: the stamp does not run it and `tests/lab3d.js` does not fail when a model or the map changes after it.
- `node tools/catalog.js` (2026-11-30) makes `catalog.html`, the home page's catalog (`CATALOG.md`), from the code: every entry made by the stage's own makers in the game's code, so its numbers cannot drift; `tests/catalog.js` fails when it is stale, and the stamp makes it. `node tools/catalogshots.js` (minutes, a browser; not in the stamp or the test run) takes each entry's picture from the stage, `img/catalog/*.jpg`: run it when a look changes or an entry comes.
- `node tools/ultshots.js` (2026-12-20; the owner: "a large ultimate bracket thats shows a picture of its use in battle") takes each evolved form's Ultimate picture for the evolve room, `img/ult/<form>.jpg`: it plays the Ultimate on the catalog's stage (`js/showcase.js`) in a real browser and keeps the busiest moment. Minutes; not in the stamp or the test run: run it when an Ultimate's look changes or a form comes.
- `node tools/view3d.js` (2026-11-16) makes the game's 3D view, `dist/view3d.js` (`VIEW-3D.md`; fetched only where the 3D view is on: the plain address over the web since `2026-11-17ct`, or `?engine=3d`; in a test or from a file on disk the players' game is `?engine=3d&battles=cards`, `tests/engineplan.js`): the forms' and props' models, the reader of the game's map, the look, the drawing core and the view as one script, with the bakers' table of jobs. The stamp runs it; `tests/view3d.js` fails when it is behind its sources. three.js r128 is `vendor/three.min.js`, shared by the test page and the view.

### G — Document
- Update the existing canonical system document.
- Update `docs/CHANGELOG.md` for meaningful player-facing/system changes, including branch/build context when known.
- Update `docs/OPEN-QUESTIONS.md` when questions are resolved or discovered.
- Record significant decisions and rationale.
- Update this document's map when adding permanent docs.

Do not duplicate complete specifications across multiple files.

### H — Handoff
End meaningful work with goal, changed files/behavior, decisions, verification, risks/unverified areas, and next step. If partial, state exactly where work stopped.

## 4. From discussion to feature

1. **Idea:** possibility raised; not automatically approved.
2. **Exploration:** intent, alternatives, constraints, interactions.
3. **Decision:** user chooses or approves a direction.
4. **Specification:** approved decision becomes concrete rules and acceptance criteria in GitHub.
5. **Implementation:** code the approved specification.
6. **Verification:** check behavior with tests or reproducible steps.
7. **Maintenance:** update the specification when the system changes.

A discussion can contain ideas at different stages. Label each separately. Rejected ideas may remain historical context but must not be mistaken for requirements.

## 5. Feature documentation standard

A feature document should answer:
- What experience is intended?
- What rules are approved?
- What is out of scope?
- What does current code do?
- Which files/systems implement it?
- What happens in edge cases?
- How is it tested?
- What remains undecided?
- Which decisions were superseded?

Use `FEATURE-SPEC-TEMPLATE.md` when a feature warrants a dedicated specification.

## 6. Decision management

Record decisions that materially affect player-facing behavior, system architecture, progression, balance, persistence, content direction, or future work.

Include date and branch/build; user intent/context; exact decision and rules; meaningful alternatives; rationale/trade-offs; affected docs/code; status; and links to prior/later decisions.

Do not rewrite history. Mark replaced decisions superseded and link to the newer decision.

## 7. Documentation map

Use existing documents first; add new ones only with a clear owner.

| Area | Canonical starting point |
|---|---|
| Agent instructions | `../AGENTS.md` (Claude Code loads it through `../CLAUDE.md`) |
| Design/development process | This document |
| Change history/build notes | `CHANGELOG.md` |
| The next update (draft, active work) | `NEXT-UPDATE.md` |
| The update after it (proposed, for approval) | `FOLLOWING-UPDATE.md` |
| Next development phase roadmap (Flux movement, follower abilities and Ultimates, Series 2 combat cards → sewer redesign; plan, not implemented) | `NEXT-PHASE-ROADMAP.md` |
| The Flux Technician's object movement, FLUX MOVE (replacing Telegrab; built in the arena in `2026-11-06f` and its test room, `?fluxlab`, in `2026-11-06g`; the code audit; Milestone Two's study and answers, §13) | `FLUX-MOVEMENT.md` |
| The test chamber (the owner, 2026-11-23: "a test chamber where I can create any type of squad and create any type of enemy and level, and a room that has 3D and card battles, and maybe all sorts of energy cards unlocked"): a plain room and a panel, only with `?testchamber` in the address, nothing kept; a tool, not part of the game (built in `2026-11-17da`; its ENEMIES, the creatures, removed 2026-12-11 with every creature, and the same day a robot's forms of any form and level in their place, the Circuit's form-maker) | `TEST-CHAMBER.md` |
| The catalog (the owner, 2026-11-30: "a page off my homepage that would be a catalog of all the creatures in the game, all the followers"): every follower (the creatures and bosses removed 2026-12-11) with its picture, stats, types, class and attacks, read from the code (`node tools/catalog.js`, the stamp runs it), and a live 3D stage of the game itself (`?testchamber&showcase`, `js/showcase.js`) where a tap uses an attack on a practice dummy on a stick (built in `2026-11-17fg`) | `CATALOG.md` |
| The card shop (the owner, 2026-12-05: the warehouse renamed THE CARD SHOP, shelves of packs, boxes and cut-outs, a frantic robot keeper; buying any single and selling at full value moved there; the mech bay to the Experiment Lab; decided in part, nothing built) | `CARD-SHOP.md` |
| The card market (the owner, 2026-12-06: "an open stock market in the game, where the cards trade for more if they are effective"): every card used in a battle and every player (follower forms on either side, by form since 2026-12-11, the cube's class, robots) rated as in chess, a card's shop price moving with its rating; per save now, shared later; approved as drafted and implemented (`js/cardmarket.js`, 2026-12-06, not yet stamped): its §4 is what is built | `CARD-MARKET.md` |
| The Circuit (the owner, 2026-12-04: "kind of like Yu-Gi-Oh! Battle City, where inside the facility you can go and battle different things to power up and earn packs and powerful cards [...] part of the tutorial"): challengers across the facility, each a style of its own, packs and signature cards for a win, a final; robots (Carriers) that send out follower forms, at the very start of the tutorial; **the robots play the card battles by the player's rules, kept in step with every change to them** (the owner, 2026-12-04; §4, stage RI); stages R1 to R3 built behind `?hexfloor` (`2026-11-17fm` to `fp`); its tutorial (§0, the owner's play-by-play, 2026-12-05: "Old facility + Circuit", "Beat by beat") begun there, beats 1 and 2 in `2026-11-17ha`; the Carriers' eggs (battles 1 and 2 with eggs, their eggs your choice of class, an egg evolved mid-fight by an energy card, your first follower's evolution after) after `2026-11-17kh`, not stamped; the arena's basic tier (§2.12; the owner, 2026-12-18: "create a basic tier of interactable, duelable robots within the circuit and arena."): four Carriers (core, toxic, electric, flux) roaming the arena's rim in four stages, shards on every win, implemented after `2026-11-17kz`, not stamped; the Carriers all in the Main Hallway, two out at a time, a beaten one in by a door of their own and the next out, in new bodies that each move in their element's way (§2.16, the owner, 2026-12-29; build `2026-12-29g`, on its branch); the rest proposed | `FACILITY-CIRCUIT.md` |
| The underground league (the owner, 2026-12-29: Side Quest "asks you basically if you'll help him clean the sewers up and make a underground league"): his offer, three drains one a class, Round Junction done up by NO REFUNDS as a neon grotto with a ring of raked sand (`js/league.js`, `view3d/leaguering.js`); built on its branch, not stamped; opening night against SNARE, the Gambler, the ladder and DOUBLE EIGHT's sponsorship decided, not built | `FACILITY-CIRCUIT.md` §0.L |
| HIT and STAND's clinic (the owner, 2026-12-26: "Yes, build HIT and STAND's clinic"): two arguing robots in The Underground whose door opens after your first loss there, with true tips on the fight you lost and the rival who beat you; built in `2026-11-17yf` (`js/clinic.js`), its lines approved 2026-12-27 | `FACILITY-CIRCUIT.md` §0 |
| NO REFUNDS (the owner, 2026-12-28: "NO REFUNDS: build him now"): the old vending machine in The Underground's Southwest Storage that buys your tactic cards at the card market's price exaggerated and sells RE-FRESH cans, a flavour an element; built in `2026-12-28a` (`js/norefunds.js`), its numbers provisional | `FACILITY-CIRCUIT.md` §0 |
| The story and every future idea in one place (the owner, 2026-12-06: "Can we put it all together in one note?"): the Circuit story, its characters and places, the old facility story as history, every idea not yet built by area, the superseded ideas and the conflicts found; a gathering, not a specification | `STORY-AND-IDEAS.md` |
| The world (the owner, 2027-01-01: "the cards are like computer programs", a crystal "that can convert light into fire ice and all the other different elements"): the crystal stone, what cards, followers, energy, Instinct, the dice and the discard pile are in the story; decided by interview, story only, told in the game by hints alone | `WORLD.md` |
| The story and quest plan (the owner, 2026-12-07: "You will handle Quests and Storyline within the conduit universe"; "All but you are dormant after making the plan"): four tracks, the tutorial script, the Underground's character interview, the tournament ladder, the bible's story, each step a question for the owner; proposed, nothing decided | `STORY-PLAN.md` |
| The tactic cards vetted one by one (the owner, 2026-12-06): each of the 31's keep, cut or change, the class-card rule (free for its class, +1 for others); decided, not built; **the starter deck vetted 2026-12-19** (one shuffled deck, a hand of six, the draw by Instinct from level 1; three starter decks, RUSH, GUARD, CONTROL; seven cards reworked): implemented, not stamped, `INSTINCT-BATTLES.md` §9.37 to §9.39; **energy from Instinct into a bank, ENERGY CHIPS and CARDS, the deck helper removed** (the owner, 2026-12-20): implemented, not stamped, §9.44 | `TACTIC-VETTING.md` |
| The next set of tactic cards, for the other elements (the owner, 2026-12-06: "draft the next set of cards that would be for tactics with the other elements"): six each for fire, electric, ice, flux, core and BLOSSOM in their archetypes; the agent's draft, to vet | `TACTIC-SET-2-DRAFT.md` |
| The Dec 9–10 card set from Notion vetted (the owner, 2026-12-11: "We made some cards on notion", "Interview me abt each one"): its 27 cards each kept, changed or cut (21 kept: four of them TEAM cards, one an equip card); no card exclusive unless the owner says; the Brawler RESONANCE idea removed; the agent's draft of names of the game's own; decided, nothing built | `CARD-SET-3-VETTING.md` |
| The wards (the owner, 2026-12-11: "there should be equip cards that grant resistances to different elements"; "One per element", "×0.7, stacks", "Both"): eight equip cards, one an element, any follower wears one, the element's part of a hit on it ×0.7 on top of the wheel; in Pack 1 and a Circuit robot's first-win prize; built in `2026-11-17ju` | `WARD-CARDS.md` |
| The tactic cards playtested (the owner, 2026-12-06: "I need to do some major play testing and see if these cards work with the new rules"): every tactic card over two rounds under the card types and one thing a turn, the table of what each did, the failures and their fixes (an ACTION card refused by name, no MODIFY card wasted, what waits on a follower shown; implemented in the working tree after `2026-11-17id`) | `TACTIC-PLAYTEST.md` |
| The followers' own cards (the owner, 2026-12-26: "Base the follower cards on their element and species"): each evolved form's attack, MOVE and BLOCK card on its species' border in its element, its element's effect on an Elemental attack, a condition card lit while it is met; built in `2026-11-17xn` (`js/formcards.js`, `tools/images.js`); with it a dragged card a spark ball, a MOVE that picks the creature up (`UI-STYLE.md`, What you drag in a battle) | `CARD-MAKERS.md` §4c |
| Card makers (NEWPEAK, every company its own energy card in real renders, motherwall a fallout shelter, and GLYPH, the owner's own, whose energy is two elements in one, THE SPLIT GEM: 2026-12-28, §2c and §4f; the owner, 2026-12-25: "different suppliers, different manufacturers", a futuristic, commercialized look for the cards; "I say cook. Don't make the cards that were removed"): seven rival companies at first, each with its own card shape, material, letters and logo, every card in the game (193) one of their products with a 3D picture of its own; a look only; built in `2026-11-17uo` (`js/cardmakers.js`, `tools/goods.js`); a deck card's frame in the colour of what it does, split for two (the owner, 2026-12-29: "a different color for the different types of archetypes"; §4g) | `CARD-MAKERS.md` |
| The deck economy (the owner, 2026-12-25: "we should have energies in the deck, and have [...] a graveyard or a discard pile"; "no shuffle cards"): energy and tactic cards in one deck and one hand (five at first, then the Instinct level, seven at most), everything used to a discard pile that is seen, the deck's glow when it runs low; built in `2026-11-17vc`; **a fresh hand every round since `2026-11-17yt`** (the owner, 2026-12-27: the hand is your Instinct level's each round, unplayed cards back into the deck, the hand's energy to the bank at END TURN; §1b); the cards and creatures that recycle owed an interview | `DECK-ECONOMY.md` |
| The card redesign (the owner, 2026-12-26: "I want to redesign the cards around this concept"): the brands, the elements and the species each given a part in the deck and the discard pile, recycling and redrawing, and sponsors; decided in part by interview the same day; FIRE's cards, BURN and the three ways to play a Fire card built in `2026-11-17wk` (`js/cardburn.js`); TOXIC's, DUMP and REFILL in `2026-11-17xa`; WATER's and RECYCLE in `2026-11-17xf`; ELECTRIC's, DRAW and MOREWATT!'s MULTIPACK in `2026-11-17xp`; ICE's, ON ICE and KELVIN+CROSS's REFUND in `2026-11-17xq`; CORE's, SAVE and MOTHERWALL's WARRANTY in `2026-11-17yk`; FLUX's, TRADE and ELSEWHERE's NEVER HERE in `2026-11-17yr`; BLOSSOM's, a RECYCLE you pick, in `2026-11-17yw`; GROUND's, DIG, in `2026-11-17zf`; ROCK's, worth more for each card in your discard pile, in `2026-11-17zk`; the species' habits (`js/habits.js`, §7) in `2026-11-17zn`; the company plan, four companies or more in every element (§6.12), in `2026-11-17zo`, superseded by every company in two or three elements (§6.14, 2026-12-28); NEWPEAK's STAYS FRESH, PASS IT ON and four cards that poison your own creature (§6.15, 2026-12-29); SMOKE BOMB, smoke over the whole field for three turns (§6.16, 2026-12-29, `js/smokebomb.js`); the cards that moved energy changed for harvesting (§6.13) in `2026-11-17zp`; METAL's nine, FORGE and the PLATES (§6.11, `js/forge.js`), in the test chamber in `2026-11-17zq`; the companies' challenges, a deck's sponsor, reputation and lower prices (§5.2, `js/reputation.js`) in `2026-11-17zz`; the other brands not | `CARD-REDESIGN.md` |
| Card words (the owner, 2026-12-25: "some sort of easy to read script that works well for all cards"): one script for every card's words, on every tactic, equip and attack card, and a small see-through pop-out beside a tapped card, in the battle too: what is good to know, what earns Instinct, when to play it; built in `2026-11-17us` (`js/cardinfo.js`); the same out of a battle, in the collection and the deck builder, and STACKER, the name of the cards whose bonus grows, §4b | `CARD-WORDS.md` |
| Effect marks (the owner, 2026-12-26: "The symbol language of the upgrades from dice and cards in player cards and battle log", "I don't know the symbols", "Yes, build it, and show the enemy's marks too"): one symbol and short words for what a die face or a card does, on each follower's battle plate, the enemies' labels and in the log, where it came from on a tap; built on the normal battle screen in `2026-11-17wb` (`js/effectmarks.js`) and on the uniform screen in `2026-11-17wd`, in place of its own shorthand, told in full inside each creature's card since `2026-11-17wg` | `EFFECT-MARKS.md` |
| Card readability (the owner, 2026-12-06: "making the cards really easy to read and understand [...] fundamentalize our whole card game dynamic into readable systems"): an audit of why the cards are hard to read, the game's rules on one page, one card face for every card, MODIFY and ACTION shown on the face, rewrites, the choices left to the owner; approved in direction 2026-12-06; its build plan's step 1, the one card face (`js/cardface.js`), built in `2026-11-17ir`, used by nothing yet; step 2, every tactic card's words and face model (`js/decks.js` `tacticFaceModel`), in `2026-11-17iu`; step 3, the shop and collection on the flat face (the owner: "A: Flat"), in `2026-11-17ix`; step 4, the battle's fan on the face, in `2026-11-17ja`; step 5, the attack cards' words, in `2026-11-17jd`; pictures `../design/cards/readability/` | `CARD-READABILITY.md` |
| RESONANCE cards (the owner, 2026-12-06: "an effect that lasts [...] the entire battle"; not "field spells"): any class plays them, each its own kind: a Mage's on the whole battlefield for both sides (the drafted set, EMBER FORGE, GREENHOUSE...), a Brawler's a buff on itself, a Technician's equipment on the battlefield; the Mages' set vetted in part, the others not drafted; nothing built | `FIELD-SPELLS-DRAFT.md` |
| TEAM cards (the owner, 2026-12-07: "a team card [...] would affect the entire team"): the cube plays them from your deck, paid by any energy in the hand, no limit a round; once, right away, every follower shielded (the next blow on it does no damage) or given energy; the first two cards (HOLD THE LINE, POWER SHARE) approved; built for the player in `2026-11-17iw`, not on the robots' side | `TEAM-CARDS.md` |
| The secondaries as spread attacks (the owner, 2026-12-06: "does damage to multiple creatures [...] not as powerful as the primary [...] the ability to move the creature", "Each follower its own way"): a table of every form's secondary, its shape, how it moves creatures, the statuses it loses; approved 2026-12-06 (60% of the basic hit to each, one hit when cast, ROTTEN DECOY a weak decoy that poisons; four non-attacks open); build B of `INSTINCT-BATTLES.md` §9.23; nothing built | `SECONDARY-SPREAD-DRAFT.md` |
| The Underground's story so far (the owner, 2026-12-07: "write up a document [...] that makes it very clear what the story is so far"): Side Quest the game master and announcer, the holders, the SURGE fight and FLOOD, the betting board, what is open; a summary, the rules in `FACILITY-CIRCUIT.md` §0 | `UNDERGROUND-STORY.md` |
| Technicians as support (the owner, 2026-12-06: no MODIFY cards on Technicians; their primary does no damage but grants utility: slows, poisons, speeds the team, amplifies energy): two ideas a Technician and the energy ideas; the agent's draft, to vet | `TECHNICIAN-SUPPORT-DRAFT.md` |
| The Technicians' utility Secondaries and elemental attacks that cannot be blocked (the owner, 2026-12-11, an interview over the Notion page of Dec 9: "Interview me"): each of the eight Technicians' Secondary a support move (TOXIC THREAD, THERMAL VENT, ION ORB, GLACIER WALL, BLADE ROLL with shield goo, PHASE FIELD, TAPROOT, MURK), its basic hit keeping its damage; no elemental or earthquake attack can be blocked, and a new class of block cards to answer them (open); built in card battles in `2026-11-17jq` (`js/techsecond.js`, the block rule in `js/damage.js`); their 3D animations in `2026-11-17jy` (the owner: "Reuse + new"; `EFFECTS.md` §3c); the new block cards open | `TECHNICIAN-SECONDARIES.md` |
| The battle stage (the owner, 2026-12-12: "Every single instance of a battle will take place in a predefined space"): a cut away to one stage the same size for every battle, the floor's tiles and the furniture at its edges from where the battle started, a ring of robots cheering; the robots' designs wait for the owner; built 2026-12-12, not stamped (`js/battlestage.js`: the cut each way with a flash, a field of 61 hexes nine across, the place's floor and furniture; the crowd waits on the robots' designs; a battle started in the arena in its sunken bowl's look since 2026-12-13, a round court under ring steps since 2026-12-18, §4b; a battle started in The Underground beside a channel in real rooms of its own kind, Side Quest watching, since build `2026-12-28q`, §4c) | `BATTLE-STAGE.md` |
| Unresolved questions | `OPEN-QUESTIONS.md` |
| Decision index | `DECISION-LOG.md` |
| The dice core (the owner, 2026-12-24 and 25): each creature's species die, its four colours, 2-energy builds, the rolls (the colour links removed 2026-12-26), and energy from the followers in slot order | `DICE-CORE.md` |
| The six species' dice kits, picked face by face in interviews with an ecologist, a fiction analyst and a game designer consulted (the owner, 2026-12-25); implemented (`js/dicekits.js`) | `DICE-SPECIES-KITS.md` |
| Balancing the followers (every evolved form side by side: stats, everyday type and status, moves, ability, Ultimate, and measured damage, healing, blocking and control; made from the code by `node tools/balance.js`, so it is never stale; the trial that measures it is `node tools/balance-trial.js`) | `../balance.html` |
| Combat (and walls, cover and sight: §8, built in `2026-11-06h`; the wild ants' own specials: §9, built in `2026-11-17r`, **Removed 2026-12-11** with every creature; followers that are not RECKLESS seek healing when under half: §10, built in `2026-11-17dx`; the element chart, twelve elements each beating three, every pair the owner's pick: §11, built in `2026-11-17jn`; INTELLIGENCE, each form's own chance to hit a target that moved or passes by, and FROST MAW slow, cheap and hard-hitting: §12, the owner, 2026-12-19, implemented, not stamped) | `COMBAT.md` |
| The player's part in a fight: the bars come back, the repair kit, GUARD and STUN DIVE (designed 2026-11-11) | `PLAYER-COMBAT.md` |
| Card battles: turn-based fights, one card a turn from the whole squad, charged by turns (the owner's direction 2026-11-17; built step by step since `2026-11-17d`; **the game's fights since `2026-11-17ct`**, the owner, 2026-11-23, wherever the 3D view draws the room) | `CARD-BATTLES.md` |
| The equip cards reworked for the card battles (the owner, 2026-12-05: "change them to where these effects more represent the card battle dynamic with all its intricacies"; the cut of 33 decided 2026-12-04; a table of every element and species card's proposed battle effect, in turns, hexes, blocks, energy and statuses; proposed, nothing built) | `EQUIP-CARDS-REWORK.md` |
| Dealt cards: card battles with a hand of 3 dealt from each follower's deck, BLOCK dealt and MOVE always, enemies that block, the Ultimate drawn by its meter, equip cards that pay off a way of playing (the owner's direction 2026-11-28/29; designed in part, nothing built) | `DEALT-CARDS.md` |
| The battle plan (the owner, 2026-12-05: "Make a framework to tackle all needed gameplay dynamics"): every battle dynamic still owed after the audit of build `2026-11-17gt`, in phases by what depends on what (gaps in what is built, the cube, the Challengers by your rules, the equip cards, new cards and luck, the Circuit and the tutorial, feel and numbers), each item's state and source; proposed, the order the agent's | `BATTLE-PLAN.md` |
| Instinct battles (the owner, 2026-12-01: "convert the card battles into a rich, new, engaging system"): a deck the player builds, energy cards drawn and attached in the fight (no charging, the Ultimate at 7 energy), a turn planned then played out on its own, and Instinct, the squad's shared drive earned by pressing forward and spent on permanent-for-the-battle upgrades; the owner's rules of 2026-12-01 to 04 (the Notion page translated); designed in part, nothing built | `INSTINCT-BATTLES.md` |
| The battle look, the JRPG feel: the battle view (zoom, soft edges), bigger numbers in a face per damage type, attack frames per form (designed 2026-11-11; nothing built) | `BATTLE-LOOK.md` |
| The game's look and combat evolved: 3D or 2.5D and a slower, readable fight. Two rounds of ten directions with pictures (proposed 2026-11-15; round 2's direction 1 chosen 2026-11-16, CRYSTAL LAB 3D with the slowed and signalled fight; a test page built for it, `lab3d/`, apart from the game: the lab's ground floor to walk in 3D, a test fight at a pace you set with every blow marked before it lands, a camera always on the cube; nothing in the game) | `STYLE-EVOLUTION.md` |
| The game in 3D (the owner, 2026-11-16: "The real game in 3D"): the actual game drawn in the chosen look, built area by area; stage 1 the lab's ground floor (built in `2026-11-16a`); **the game players get since `2026-11-17ct`** (the owner, 2026-11-23: "I'd like to make the cards and the 3D the actual game now"; what an address gets: `js/config.js` `enginePlan`; `?engine=2d`, the game as it was, the capsule's since 2026-12-12); its camera, light, bodies, what is still 2D, the stages, the tests; §8 the low camera, `?cam=low` (the owner, 2026-11-23: "B", the low follow camera and the rolling-world curve; in progress behind its switch) | `VIEW-3D.md` |
| How the forms' second attacks and Ultimates look (the 3-D flare pass; the optimization check's budget for effects); the status looks (§3b: a look for each status on every body the 3D view draws, followers too, and a flash and a word when a combo lands, CONDUCTS ×1.25 and the like; the owner's picks 2026-12-06, built in `2026-11-17hv`, `view3d/statuses.js`); the Technicians' new Secondaries in 3D (§3c: BLADE ROLL's roll and MAGMA VENT's vent reused, six new looks; built in `2026-11-17jy`, `view3d/attacks_tech.js`, the looks provisional) | `EFFECTS.md` |
| The fire and electric followers' attack redesign | `FOLLOWER-COMBAT-REDESIGN.md` |
| Facility/core systems | `FACILITY.md` |
| The capsule (the owner, 2026-12-12: "Save the game as a capsule for now", "Both", "Separate copy"): a frozen, playable copy of the players' page at build `2026-11-17ke` for the 2D game and the old ground floor, its saves its own; over the web `?engine=2d` and `?hexfloor=off` go there; frozen, no agent edits it | `../capsule/README.md` |
| Switching the players' game to the hexagon floor (the owner, 2026-12-11: "Plan it first"): what `?hexfloor` switches today, the checklist to bring over in order, the owner's decisions flagged, the old opening, old saves, the tests to move, the robots; **switched 2026-12-12** (the owner: "Switch now"): the hexagon floor is every address's; the old floor (`?hexfloor=off`) the capsule's since 2026-12-12 | `HEXAGON-SWITCH-PLAN.md` |
| Followers/recruitment/breeding | `FOLLOWER-PROGRESSION.md` |
| Water, the water line of followers (named 2026-11-29; the owner, 2026-11-28: "Beginning the water line of followers with the brawler"; the Brawler, HYDRA STONE, named and its 3D look approved 2026-11-29, a whirlpool on the Rift Mimic's body; its wave splash (Crushing) and a pool attack that pulls; its design files `../design/evolutions/water/`; nothing built) | `WATER-LINE.md` |
| Ground, the ground line of followers (the owner, 2026-12-11: three pencil sketches and "Interview me"): DUSTJAW the Brawler (a worm out of rubble that lunges and bites), ADOBE the Mage (a square bell built of grey bricks, a glowing core, sliding on four bricks; a brick erupts where it aims), DUST FEELER the Technician (a buried insect never seen, two feelers and mounds of dirt, a small rubble blast); dry cracked dirt; their everyday hits SLOW; designed in part; draft looks as design files (all three looks approved 2026-12-11; the owner: "Start building"); **stages 1 to 4 of five implemented, on main since build `2026-11-17kk`** (built on the branch `claude/element-chart`) (stage 1, the element: on the list of elements, not found, no card yet, §5.1; stage 2, 2026-12-12, the three forms with their models in the 3D view, their 2D sheets and their everyday attacks, to be had only in the test chamber, their attacks' names and numbers the agent's place-holders, §5.2; their species the owner's picks, 2026-12-12: DUSTJAW a Mollusk, ADOBE an Elemental, DUST FEELER Spine-legged, §5.3; stage 3, one creature at a time: DUSTJAW's second attack, ability and Ultimate, 2026-12-12, in card battles and, by the owner's answer the same day, in fights in real time too, under the place-holder names FROM UNDER, ANCHORED and SINKHOLE; its Sinkhole holds every time and does Earthquake damage, the owner's, §5.4; then ADOBE's, 2026-12-12, in both kinds of fight: its gravel under walls and cover, BOULDER (its hex defeated outright, Earthquake round it on enemies only, enemies stepping off its shadow), BRICK ARMOUR and FORT (a wall the game places across the room), §5.5); then DUST FEELER's, 2026-12-12, in both kinds of fight: TUNNEL (from its hex to a hex within 6, under walls, open 2 turns, a trip a whole MOVE, only your followers), BURIED and TUNNEL NETWORK (3 turns, a MOVE can come up on any free hex), §5.6; and its map ability, buried spots it feels within 6 tiles (its feelers point; no glow, the owner's) and digs up for energy cards, once only, §5.7; stage 4, its cards (its energy card, never dealt yet, a clod gem; its ward RUBBLE GUARD; its card texture and emblem; quick drafts to approve), 2026-12-12, §5.8; stage 5, 2026-12-13, on main since build `2026-11-17kn`: Brak, GROUND's robot in the Underground (all three, its style QUAKE: slows, then SINKHOLE on your bunched followers), its defeat a GROUND egg once a save, GROUND's cards then dealt, §5.9; the drafts approved and stages 1 to 4 **on main since build `2026-11-17kk`** (the owner, 2026-12-12: "GROUND: Merge"); the sketches, the drafts and the pictures from the game `../design/evolutions/ground/`; **DUSTJAW a new creature since 2026-12-29** (§3.1, §5.10: an insect of chipped rock, BULLDOZE and DIGS IN; in the players' game since build `2026-12-29e`), the worm history | `GROUND-LINE.md` |
| Rock, the rock line of followers (the owner, 2026-12-26: three pencil sketches, "Yes it's the rock line, interview me"): GRINDSTONE the Brawler (a chewing cave opening), CAPSTONE the Mage (an upside-down pyramid on three trunk legs, an amber crystal), AMBERLASH the Technician (a boulder with an amber lightning tongue); their looks, attacks, abilities, Ultimates and species answered; designed in part; their looks approved as drafts 2026-12-26 in blue-grey slate; the three with their everyday attacks, ROCK's energy card and ward in the test chamber only since 2026-12-26 (§7), their second attacks, abilities and Ultimates there too (§8, `js/rockmoves.js`); in the players' game since build `2026-11-17vz` through GRAVEL, their robot in the Underground (§9; his body `../design/robots/gravel-drafts3.png`); the sketches and drafts `../design/evolutions/rock/` | `ROCK-LINE.md` |
| Metal, the metal line of followers (the owner, 2026-12-27: three pencil sketches): a spiked ball on a chain the Brawler, a knife-throwing diamond in a cloak the Mage, the ACCELERATOR BUG the Technician; their looks approved 2026-12-27; the three with BLEEDING, their attacks, abilities, Ultimates, energy card and ward in the test chamber since 2026-12-27 (§6, `js/metalmoves.js`), every number the agent's; in the players' game since build `2026-11-17zs` through SIR SALVAGE, their robot in the Underground, whose play changes after two wins over him (§7; his body `../design/robots/salvage-drafts.png`); the sketches `../design/evolutions/metal/` | `METAL-LINE.md` |
| STONEPETAL as a stone tulip (the owner, 2026-12-25, with a pen sketch: "it's a stone tulip with pink grass hairs on the head and around the base"): BLOOM's Technician redrawn; dark thick stone petals, thick pink grass, white flowers, its moves and its rocks to match; built in `2026-11-17tt`; its attack card picture in `2026-11-17tu`; its sketch, draft and pictures `../design/evolutions/stonepetal/` | `STONEPETAL-TULIP.md` |
| GOO PROXY as the lens, and a DRONE (the owner, 2026-12-26: "refracting a crystal that can't be seen. It's like another dimension"; "GOO PROXY: DRONE"): a black ring that is a window on another place, its crystal seen only by what it bends, three little windows with it; built (its build in the changelog); its drafts `../design/evolutions/gooproxy/` | `GOO-PROXY-LENS.md` |
| QUILLSTONE a GOLEM, in dark basalt (the owner, 2026-12-25: "quillstone should be a golem", "species only", "dark basalt, red crystals", "less robot looking", "Dark body", "QUILLSTONE: C"): the fire Brawler's species GOLEM (it was SPINE-LEGGED), its shape and moves kept, its body dull dark stone and its quills red crystals; built in `2026-11-17ur`; its drafts `../design/evolutions/quillstone/` | `QUILLSTONE-GOLEM.md` |
| Energy cards (a follower's element and attacks from cards it spends; built in `2026-11-09s`) | `ENERGY-CARDS.md` |
| The conversion apparatus and BLOOM; GROUND (called MAGNETIC till 2026-12-11), electric's conversion (direction only, 2026-11-07: §13); OUT OF OFFICE, BLOOM's robot, a hula hologram in the Casino (the interview, 2026-12-28; built in `2026-12-29i`: §15) | `CONVERSION.md` |
| Sewer quest/purification | `SEWER-QUEST.md` |
| The sewer dungeon, the redesign (the owner's skeleton, 2026-11-21: a dynamic water level, a Queen you need not kill, more than one route; designed in part; **its layout and two water levels built as THE UNDERGROUND, in the game for everyone in place of the old Sewers, 2026-12-07** (§7; the owner: "Replace for everyone"); **superseded 2026-12-05 by The Underground** (first called the underground circuit), the new sewer system in the main map, Side Quest its game master, where the player's class is unlocked: `FACILITY-CIRCUIT.md` §0) | `SEWER-DUNGEON.md` |
| The domains: the electrical domain under the Server Room (**Removed 2026-12-11**, area and creatures; the owner: "Delete the electricity domain", "Area and creatures"), the volcanic layer (fire) below the Ant Nest, the crystalline area (flux) (designed in part 2026-11-11; the new direction 2026-11-12: narrow passages, rooms, nests, caves and instances, with ways through by the technicians' utilities; the Nest's layout approved, the volcanic layer in it, built in `2026-11-12a`; the electrical domain's creatures named 2026-11-13, a roly-poly breed and a diving beetle larva boss, not designed) | `DOMAINS.md` |
| The default chest (booster packs and other items to find; proposed 2026-11-12, its look approved: the hex cache; nothing built) | `CHESTS.md` |
| The Sewer Dungeon's props and key items (the owner, 2026-11-21: "take charge of designing all of the props and all of the key items"): the list of every piece the sewer notes call for, where each stands, and the owner's open questions; sixteen pieces approved 2026-11-21 and, since build `2026-11-17bp`, the game's own models (`../design/props/models/_sewer.js`), placed by kind and switched by state in the 2D game and the 3D view: its §10 is the builder's guide; the dungeon's walls concrete and its floor checker plate; no prop of the map is one of them yet | `SEWER-PROPS.md` |
| Code cards: typing a code on the Cards sheet for a gift (a level 20 mantis clone named Emotional Support for "Kylie" or "frommatt" until 2026-12-11: the clone removed; they give "Nothing for now", the owner, 2026-12-11), and the naming system (built 2026-11-12; a follower's name saved since 2026-12-11) | `CODES.md` |
| **Removed 2026-12-11** with every creature (the owner: "Bugs and clones are gone in this new game. No predators"; kept as history): the Ant Nest (beyond the arena's south rubble: THE ANT QUEEN and the testing console; designed 2026-11-07) | `NEST.md` |
| **Removed 2026-12-11** with the electrical domain (the owner: "Delete the electricity domain", "Area and creatures"; kept as history): the electric breed: the roly-poly (an electric mech species of the electrical domain: immune to Crushing and Slashing's physical half, resists Piercing, curls up to defend, clone potential) and its boss, a diving beetle larva in The Circuitry (big; SICKLE SNAP and SHOCK RING on THE ANT QUEEN's pattern) (the roly-poly built in `2026-11-13aa`, the larva in `2026-11-14e`) | `ELECTRIC-BREED.md` |
| Player classes | `PLAYER-CLASSES.md` |
| Technicians | `TECHNICIANS.md` |
| Follower utilities and the hex grid (the owner, 2026-11-27: the map's interactions through the hexes, FLUX MOVE, climbs and floor tools; most followers to get a utility; the Notion notes on charges, energy costs and the Brawlers' utilities translated; the six-sided cargo approved and in the game since `2026-11-17ec`; FLUX MOVE's hex rules and the breakable states not built) | `FOLLOWER-UTILITIES.md` |
| Series 2 cards | `SERIES-2.md` |
| Class card families and Player cards | `UNIVERSAL-AND-PLAYER-CARDS.md` |
| **Removed 2026-12-11** (the owner: "Remove all of these"; kept as history): Specimens (the Ice Mage preserved the fallen; only the clone's body was ever preserved, and the clone was removed the same day) | `SPECIMENS.md` |
| Startup/loading, and the title screen (the owner, 2026-12-28: white tiles, creatures and families of creatures hanging out, the first track's epic version) | `STARTUP.md` |
| Music (the owner, 2026-12-28: "Build the music into the game with the solo"): the owner's two tracks, what plays when, how it is kept light, MUSIC: ON / OFF; `js/music.js`, `audio/`, made by `../design/music/` | `MUSIC.md` |
| UI presentation (and the uniform battle screen: the owner, 2026-12-25, every block of a kind one size; its drafts, interview and build in steps behind `?uniform`, all six steps, the log easier to read and a follower's portfolio card, the hand in sets and the energy bank as storage by `2026-11-17vy`; on main behind `?uniform` since `vy`; **the game's battle screen since `2026-11-17wc`**, the owner, 2026-12-26: "Make the new battle screen the default for everyone") | `UI-STYLE.md` |
| The website (the Dragonlord home page over the live game: its intent, research, problems and the owner's decisions; its agent is `../.claude/agents/web-designer.md`) | `WEBSITE.md` |
| Attack card art (the owner's brief for the attack cards' pictures, 2026-11-17: Mages charged with their element under a tilted camera, sparks or fire in front; Brawlers an impact with shattered glass, roughed up; its agent is `../.claude/agents/card-artist.md`; the three styles and a card picture for all 22 forms approved, 2026-11-17; each form's picture on its attack's card in the card battles since `2026-11-17aq`; the basic attack cards designed in part) | `ATTACK-CARD-ART.md` |
| Art process | `ART-PROCESS.md` |
| Visual reference | `STYLE-CRYSTAL-LAB.md` |
| The clay style and the player character (**the player's look in the game since `2026-11-17xx`, §10**: a tall dark grey body, an old monitor that bulges, a DOS prompt and faces, three wires; the owner, 2026-12-18: every follower in Play-Doh-like clay with real-looking accessories, glass, plastic crystals and water; the player the first, the cube in beige clay with a real glass CRT screen, its two green dashes, quiet and curious; a design sheet only, nothing built; the production numbers the agent's; the fifth look, the tactile surface, approved 2026-12-18, a little more abstract preferred; the process for each follower, §8, `design/clay/clayify.js` drawing any follower's own model in clay) | `CLAY-STYLE.md` |
| Feature/decision templates | `FEATURE-SPEC-TEMPLATE.md` |

The repository also contains `bible.html` and other design material. Consult relevant existing sources before creating duplicates. This map is a starting point, not a claim that every document is perfectly current.

## 8. GitHub and Notion

### GitHub — shared working truth
Keep agent instructions, development process, approved current specs, technical notes, acceptance criteria, test procedures, roadmap/active work, changelog, decision records, and open questions in GitHub. An agent must not need Notion access to implement an approved feature safely.

### Notion — long-term memory
Preserve original creative intent, rich discussion/rationale, recurring preferences, alternative concepts, experiments, rejected ideas, historical decisions, and broader vision.

When a Notion discussion results in an approved requirement, copy the actionable requirement and relevant rationale into the appropriate GitHub document. Do not assume automatic sync.

## 9. Branch/build discipline
- Identify the branch being inspected and changed.
- Check latest changelog and build identifier before describing current state.
- Do not infer a working-branch feature exists on `main` or deployed game.
- Do not merge, deploy, or rewrite branch history unless explicitly requested.
- **Quick pushes** (the owner, 2026-11-29: "Quick pushes", of a 26-minute full run before each push of a small look change): on the owner's "Push", main may be pushed after the suites the change touches pass (about a minute, without `view3d`); the full run follows, and a failure it finds is fixed at once and reported. A change to rules, saves or shared systems still gets the full run first.
- Include branch/build context in handoffs when relevant.
- Re-check branch head if it may have moved during work.

## 10. Definition of complete

A meaningful feature is complete only when approved behavior is implemented, acceptance criteria are checked, relevant regressions considered/tested where possible, GitHub docs match verified behavior, changelog is updated when appropriate, limitations are explicit, and the user receives an accurate handoff.

A feature may be implemented but not fully verified. Say so plainly.
