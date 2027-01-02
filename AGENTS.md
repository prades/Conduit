# Conduit — Agent Instructions

You are working on **Conduit**, an evolving JavaScript game project. This file is the required starting point for every AI coding agent.

## Before doing work
1. Read this file and `docs/DEVELOPMENT-FRAMEWORK.md`.
2. Read the relevant existing design documents, changelog entries, open questions, and tests.
3. Inspect the active branch, current source code, and repository state. Do not assume an earlier conversation, Notion page, old changelog entry, or another branch describes the current code.
4. Identify the branch/build context. Never describe a working branch as the main or deployed build unless verified.

## Collaboration contract
- **The user is the creative director and final design authority.** Help develop the user's ideas; do not silently replace them.
- Preserve stated intent, constraints, visual direction, terminology, and approved decisions.
- Distinguish suggestions from approved decisions, specifications from implementation, and implementation from tested behavior.
- Do not invent mechanics, stats, costs, timings, abilities, lore, UI, or balance values to fill gaps. Mark unknowns as open questions.
- Do not resurrect rejected, removed, or superseded ideas as current requirements.
- Prefer the simplest design that achieves the intended experience.
- Inspect existing documentation and code before asking questions. Ask one focused question only when ambiguity blocks safe progress.
- **A new creature starts with a deep interview** (the owner, 2026-12-11: "Deep interviews about design"; asked what they cover, the owner picked every choice, "A rule from now on" among them). Before a new creature is drawn or built, interview the owner in depth by question boxes, one creature at a time: its look, how it behaves, its attacks, its ability and its Ultimate. Write the answers into the line's document as they come (`docs/GROUND-LINE.md` §3.5 is the first). **Name the creature in every question and every option** (2026-12-11: a round asked about the worm was answered about the feelers' creature, and the worm was drawn with feathers the owner never gave it).
- **Followers have no eyes** (the owner, 2026-12-29, of a draft drawn with them: "My followers dont have eyes"). Never draw eyes on a follower, and nothing that reads as eyes, unless the owner asks for them.

## Source-of-truth rules
For current implementation, source code and tests are authoritative. For approved intended behavior, use current explicit GitHub feature/technical docs. Use changelog and decision records for history, checking branch/build applicability. Use Notion as supplementary long-term memory for original intent, discussion history, rationale, alternatives, preferences, and ideas.

**GitHub is the shared, agent-readable workspace.** Never require an agent to access Notion. Translate relevant approved requirements from Notion discussions into the appropriate GitHub document. Do not assume the two systems sync automatically.

If code and docs disagree, report what the inspected code does, what the document says, and which branch/version was checked. Do not conceal the conflict.

## Required development cycle
1. **Understand:** establish the user goal, current behavior, relevant systems, constraints, and prior decisions.
2. **Define:** write a concise problem statement, must-haves, non-goals, and observable acceptance criteria.
3. **Design:** identify affected systems, dependencies, save/data implications, UI/art implications, edge cases, and regression risks.
4. **Approve:** ask before substantial new mechanics, changed player-facing rules, broad refactors, destructive data changes, or unresolved design choices. Routine details consistent with approved design may proceed.
5. **Implement:** make the smallest coherent change; reuse existing architecture; avoid duplicate systems and unrelated cleanup.
6. **Verify:** run relevant tests/checks, inspect the diff, and report exactly what was and was not tested.
7. **Document:** update the canonical feature doc and changelog for meaningful behavior changes.
8. **Handoff:** report changes, verification, limitations, open questions, and next step.

## Implementation safeguards
- Follow actual project architecture and conventions; do not introduce dependencies/frameworks without a concrete need.
- Preserve behavior outside the requested scope.
- Be careful with shared state, entity lifecycle, initialization order, update/draw loops, procedural generation, save/load, and iPad performance.
- **game.html is the working page; play.html is the players'** (build `2026-11-11b`): `node tools/bundle.js` makes `play.html` and `dist/conduit.js` (the scripts as one file, no comments) from `game.html` and `js/*.js`, and `node tools/stamp.js` runs it for every build. Never edit those two by hand. It also makes `dist/build.json` (2027-01-02: the build's name in a tiny file, which the running game asks for to show UPDATE AVAILABLE, `js/updatecheck.js`; made, never edited; in a merge, make it again with the bundler). (`capsule/play.html` and `capsule/dist/` are the capsule's frozen copies, not these.) Over the web `game.html` sends a visitor to `play.html` (not with `?dev`).
- **The pictures players load are made from the PNGs** (build `2026-11-11c`): `node tools/images.js` makes each picture's lossless WebP copy, `js/imgmap.js` (its address, with a fingerprint) and game.html's image preloads, and the stamp runs it. Bake the PNG; never edit the `.webp` copies or `js/imgmap.js` by hand. A loader asks for a picture through `imgSrc` (js/config.js).
- **lab3d/ is a test page, not the game** (the owner, 2026-11-16: "Live 3D test room", then "Walk the lab floor", "A fight at the new pace", "A battle camera"): the lab's ground floor running in real 3D in the look the owner picked, with a frame-rate readout (`docs/STYLE-EVOLUTION.md` §8). Its fight is a test of pace and signals: its rules and most of its numbers are stand-ins, never a specification for the game. `node tools/lab3d.js` makes `lab3d/lab3d.js` and `lab3d/index.html`; never edit those two by hand. It is a snapshot (no stamp remakes it, no test fails when a model or the map changes after it). three.js r128 is `vendor/three.min.js`, which the page shares with the game's 3D view; nothing in the game may link to the page.
- **All development is the 3D game with card battles on the hexagon floor** (the owner, 2026-12-12: "we should also update all agents to use the new 3d mode for all developments"). Every agent develops, fixes and test-drives that game: the players' game (the plain address over the web; off the web `?engine=3d&battles=cards&instinct&uniform`: the last word since build `2026-11-17wc`, below). No agent develops, fixes or test-drives the 2D game's look, its real-time fights or the old ground floor any more: they are the capsule's (below). The 2D frame and its code are kept only as the 3D view's fallback (a room the view has not built, a device where the view fails) and as the engine the tests run the game's rules through; do not remove them, and do not develop them.
- **The capsule** (`capsule/`, `capsule/README.md`; the owner, 2026-12-12: "Save the game as a capsule for now. We can't afford usage on its future development along side the circuit/underground story"; which: "Both", the 2D game and the old ground floor; how: "Separate copy"): a frozen, playable copy of the players' page at build `2026-11-17ke` with everything it loads, its saves its own (`conduit_fp_capsule_`). **Frozen: no agent edits it, and no tool (stamp, bundler, picture tool) or test touches it.** Over the web, `?engine=2d` and `?hexfloor=off` are sent there (`enginePlan`'s `capsule`, `js/config.js`).
- **The game is the 3D view with card battles** (the owner, 2026-11-23: "I'd like to make the cards and the 3D the actual game now"; build `2026-11-17ct`; `docs/VIEW-3D.md`, `docs/CARD-BATTLES.md`). Until then both sat behind switches and the 2D game was what players got. **One rule says what an address gets, `enginePlan` in `js/config.js`:** the plain address over the web (https) is the 3D view with card battles; `?engine=2d` and `?hexfloor=off` over the web go to the capsule (since 2026-12-12); what is spelled out means what it meant (`?engine=3d` alone is the view with fights in real time; with `?cards` or `?battles=cards`, card battles). **Off the web (the tests, a file on disk, a local server) and for the website's background (`?attract`) the plain address is still 2D, and `?engine=2d` and `?hexfloor=off` are still read (for the tests that remain): `?engine=3d&battles=cards` is the players' game there.** The view is built area by area, and only the drawing changes: in a room it has not built (`tests/engineplan.js` prints the list), or where the view fails, the frame is the 2D game's and the fights are in real time. So the 2D frame and the tests that run the rules through it stay; do not remove them. Without the view nothing of it is fetched or run. `node tools/view3d.js` (the stamp runs it) makes `dist/view3d.js` from `view3d/` and the models; never edit it by hand. The game fetches `vendor/three.min.js` and `dist/view3d.js` only through `js/view3d.js`.
- **The battle screen is the uniform battle screen** (the owner, 2026-12-26: "Make the new battle screen the default for everyone"; build `2026-11-17wc`; `docs/UI-STYLE.md`, `js/battleui.js`): the plain address over the web has it (`enginePlan`'s `uniform`, `js/config.js`); off the web `?uniform` names it, so the players' game there is `?engine=3d&battles=cards&instinct&uniform`; `?uniform=off` is the battle screen before it, kept as the way back and for the suites that run it (`tests/cardfan.js`, `tests/glass.js` and others without `?uniform`). With it goes the energy bank as storage (`docs/DECK-ECONOMY.md` §5b). Develop, fix and test-drive battles on the uniform screen (`tests/uniform.js`); do not develop the screen before it.
- **Every address gets the hexagon ground floor** (the owner, 2026-12-11: "Yes, everything"; 2026-12-12: "Switch now"; `docs/HEXAGON-SWITCH-PLAN.md`, `docs/FACILITY.md`): the players' 3D game, the plain address off the web (the tests, a file on disk) and the website's background (`?attract`). The rule is `enginePlan`'s `hexfloor` (`js/config.js`), read by `HEX_FLOOR_ON` (`js/facilitymap.js`). The old ground floor is the capsule's since 2026-12-12: over the web `?hexfloor=off` goes there; off the web it still opens the old floor's code, for no new work. On the floor the old opening is retired (no blackout, old tutorial, relays' or junction's repair; the Circuit's tutorial is the opening), a new game has no class, the floor is powered from the start, a loaded game starts where it was saved (else the Main Hallway) and Side Quest is not upstairs. In the tests, `?tutorial=skip` is a game on the floor with the old three followers and the tutorial passed.
- **catalog.html is made from the code** (the owner, 2026-11-30: "a catalog of all the creatures in the game, all the followers"; build `2026-11-17fg`; `docs/CATALOG.md`): `node tools/catalog.js` makes it (the stamp runs it); never edit it by hand. Its stage is the game at `?testchamber&showcase` (`js/showcase.js`), whose every hook is guarded by `showcaseOn()`; its pictures are taken by `node tools/catalogshots.js`.
- **The Circuit's robots play the card battles by the player's rules** (the owner, 2026-12-04: "make sure that whenever we begin the development or complete development of the card battles, that the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play out the battles by selecting creatures that would do damage."). Whenever a change to the card battles is begun or finished (Instinct's action points, planned turn, energy, decks, tactic cards; any later change), the robots' side (`js/circuit.js`, behind `?hexfloor`) is built to match in the same work where it can be, or the gap is written in `docs/FACILITY-CIRCUIT.md` §4 (stage RI) before the work is called complete. Each robot plays in a style of its own, at least one for each element (the owner: "a whole array of different play styles and tactics"; the styles approved, §2.8).
- **Phones are not supported yet; a phone layout is begun** (the owner, 2026-11-11: a phone sees PLAY ON AN iPAD and the game does not start, game.html's head, `deviceIsPhone`; **2027-01-02: "Start the phone layout"**, `docs/PHONE.md`). The phone's is a layout of its own, only on a phone: **the iPad's and the computer's layout do not change** (the owner: "We're not changing the layout for the pads or the computer"). On a phone there is no walking the map: it shows the opponents you have unlocked and lets you battle them; its parts come up on a tap and hide the rest. The gate stays until the owner says the phone opens. Do not develop the old phone code (the 2D game's); it is not the phone layout. The iPad is the target, old iPads included; a computer still plays.
- Avoid unnecessary allocations or expensive work in per-frame loops.
- Handle missing, stale, or malformed saved data defensively when touching persistence.
- Do not remove debug tools, tests, content, or historical documentation without a clear reason.
- Do not make a broad rewrite to solve a narrow defect.
- Never commit secrets, tokens, private user data, or local environment files.

## Documentation status vocabulary
- **Implemented:** present in inspected code.
- **Verified:** implemented and checked with named tests or reproducible steps.
- **Designed:** approved specification exists; implementation is not confirmed.
- **In progress:** partial or actively changing.
- **Proposed:** idea, not approved scope.
- **Open question:** decision still needed.
- **Superseded:** replaced by a later decision; retain useful history.
- **Removed:** intentionally no longer part of the game.

Never use “done” as a substitute for stating what was implemented and verified.

## Documentation maintenance
- Keep each system's rules in its existing canonical document; avoid competing specifications.
- Add a changelog entry for meaningful player-facing/system changes, with branch/build context when known.
- Record significant decisions using `docs/FEATURE-SPEC-TEMPLATE.md`.
- For new multi-system features, use that feature template.
- Preserve old decisions as history and mark them superseded rather than silently erasing rationale.

## Required handoff
- **Goal:** what was requested.
- **Changed:** files and behavior changed.
- **Design decisions:** what was followed or needs approval.
- **Verification:** exact checks run and results.
- **Not verified / risks:** anything uncertain.
- **Next step:** smallest useful continuation.

**First principle:** Conduit is the user's game. The agent's job is to make the intended game real, maintainable, and reliable — not to take over its creative direction.
