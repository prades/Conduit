# The story and quest plan

- **Status:** **Proposed** (the agent's plan, 2026-12-07). Nothing in it is newly decided: each step names a question for the owner, and the owner's answer is the decision. The order is the agent's.
- **Owner:** User (creative direction); agent (the plan, the drafts)
- **Branch/build context:** branch `claude/sharp-meitner-whvn59` = main at build `2026-11-17jd`.
- **Why:** the owner, 2026-12-07: "You will handle Quests and Storyline within the conduit universe"; asked where to start (finish the tutorial script, the Underground interview, the tournament ladder, the bible's story), the owner: "All but you are dormant after making the plan". So: one plan for all four, then wait.
- **Where the rules live:** this plan holds no story. Approved words and rules go into their canonical documents: the tutorial and the Circuit `FACILITY-CIRCUIT.md` §0; the Underground `FACILITY-CIRCUIT.md` §0 (THE UNDERGROUND); open questions `OPEN-QUESTIONS.md` §0 and §2-trick; the overview `STORY-AND-IDEAS.md` (refreshed after each track); the bible `bible.html` §02.
- **How each step works:** the agent drafts (lines, options), the owner picks or approves in a question box, the agent writes the answer into the canonical document, marked Approved with the owner's words. No line, name, number or quest rule is used before it is approved.

## Track 1 · Finish the tutorial script (so the next beats can be built)
What is built: beats 1 and 2 behind `?hexfloor` (`js/circuittutorial.js`). What is approved but not written for the new order (the Carriers give the eggs, 2026-12-06):

| # | Step | State now | What the owner decides |
|---|---|---|---|
| 1.1 | **Recover the first match's approved lines** ("Looks good", 2026-12-05) | Approved, but the words are written nowhere in GitHub (`FACILITY-CIRCUIT.md` §0 flags it) | Look for them in Notion first; if not found, the owner re-approves a redraft |
| 1.2 | **Re-cut those lines for two battles**: battle 1 (eggs, 1 v 1: moving, attacking, energy), battle 2 (eggs, 2 v 2: planning, COUNTER lent, Instinct, the Carrier evolving its egg with an energy card) | Superseded as one match, 2026-12-06 | Which Carrier holds each battle (the Fire Carrier first?); the eggs' levels; the lines |
| 1.3 | **The Carriers' gift lines**: beat a Carrier, get one of its eggs | Decided, no lines | Whether the egg's class or element is the Carrier's choice; the lines |
| 1.4 | **Move the evolve to after battle 2, your choice of form**: fit the approved "It picked you. Good instinct..." lines to the new moment | Lines approved, moment moved | Whether those words stay as they are, or what changes |
| 1.5 | **Beat 2's way on** after the change: the Crystal no longer feeds an energy card before the first fight | Built as the old order | Approve the changed beat (built code to follow) |
| 1.6 | **Redraw the begging scene**: the Crystal refuses and points you to the Carriers (the approved scene gave a follower each time) | Superseded in what it gives | The new words (keeping the approved tone: a test of nerve, "Let's be cool about it") |
| 1.7 | **Approve or replace the agent's waiting lines**: the opening, "Three of my creations...", the way on to the Main Hallway | Built, provisional | Approve each or change it |
| 1.8 | **The Ultimate pop-up's lines** | Approved beat, no lines | The lines |
| 1.9 | **Settle the conflict on the Carriers' lines**: `js/circuit.js` says approved; the changelog of `2026-11-17gu` says draft | Conflict | Which is true |

Done when: every line of the tutorial from the opening to the sign-up board is written in `FACILITY-CIRCUIT.md` §0, each marked approved, in the new order. Then the beats can be built one by one ("Beat by beat").

## Track 2 · The Underground: the character interview
*2026-12-29: the arc begins with SUDS and Side Quest's cleanup now, and its first lines are drafted: `FACILITY-CIRCUIT.md` §0.L. SNARE holds no class.*
The owner's rule: "more character interview before any lines". The holders' wants, habits and pasts are answered (rounds 17 to 20).

| # | Step | What the owner decides |
|---|---|---|
| 2.1 | **Side Quest's interview**: how he talks now (a ringmaster's voice, calls the odds, bitter about the Crystal), what he wants from you, what he says when you come back up | Each answer in a question box |
| 2.2 | **What Side Quest offers in place of the Sleeping Potion** ("part of the class tactics cards I guess") | The offer |
| 2.3 | **His recruiting scene** after your first Beginner tournament, at the overflow grates | The lines |
| 2.4 | **Each holder's voice**: SNARE (silent, never looks at you), SURGE (loud, sparks), GRAFT (gleeful, "improve" your followers): a few sample lines each, then their walk-up, challenge, win and lose lines | Approve or change |
| 2.5 | **The class hand-over scene** for each holder (the beaten holder becomes your ally and scout) | The lines |
| 2.6 | **The rivals' insults** to each other | The lines |
| 2.8 | **The PROCESSOR GENE quest line** (the owner, 2026-12-07, decided as a beat): clean, discontinued cards brought up from The Underground → a very high-level Circuit battle won → 1 vial of PROCESSOR GENE, which lets a follower evolve past its first evolution, and a key upstairs to the HIGH ROLLERS CLUB | The open points, `OPEN-QUESTIONS.md` §2-gene (the second evolution's forms and rules belong with `FOLLOWER-PROGRESSION.md`) **Changed 2026-12-18: the one vial comes from GRAFT** (FACILITY-CIRCUIT §0). |
| 2.9 | **The High Rollers Club's gang**: the gang boss who runs the club and the gangsters (robots and cubes), their interview, then lines | Each answer in a question box |
| 2.10 | **The casino's owner, JACKPOT** (the owner, 2026-12-12; interviewed the same day): left, his room, his lines (each with the mood his reel lands on), his jobs in detail | Each answer in a question box |
| 2.7 | **The levee and FLUSH as a quest**: where the levee is, which follower you leave, how you come back for it | The quest's steps (the numbers stay with the battle work) |

Not in this track (they belong to the battle work): the tricks' numbers, FLUSH's damage, the bet's stake size.

Done when: Side Quest and the three holders have approved lines for every scene in the Underground arc, written in `FACILITY-CIRCUIT.md` §0.

## Track 3 · The tournament ladder (after the tutorial)
All open in `OPEN-QUESTIONS.md` §0.

| # | Step | What the owner decides |
|---|---|---|
| 3.1 | **The ladder's shape**: how many levels beyond Beginner and Expert, and what opens each (Expert after the class is won below) | Options to pick from |
| 3.2 | **A tournament's shape**: a bracket, how many matches, what you win at each step (packs) | Options to pick from |
| 3.3 | **Special-rule tournaments**: a short list of example rules to pick from | Which to keep |
| 3.4 | **The other cubes**: names and personalities, big and quiet (no single main rival) | From drafts |
| 3.5 | **The champion cubes**, one a level: who each is, and **the champion's prize** | From drafts |
| 3.6 | **Blaze in the bracket** ("I won't go easy") | Where and how Blaze returns |
| 3.7 | **The Crystal's four surprises as events**: which rule twists, pop-up events, gifts and reshuffles, and when they happen | From drafts |
| 3.8 | **The final against the Crystal** (decided): its setting and lines (its deck stays with the battle work) | From drafts |
| 3.9 | **What is left of the old world**: whether wild creatures are still fought and why; the Queens and VOLTWYRM in the new story | Options to pick from |

Done when: the ladder from Beginner to the Crystal is written in `FACILITY-CIRCUIT.md` §0, with its cast.

*2027-01-01: the order of the whole story from the tutorial's end to the final, as quest steps the game can run, is drafted in `QUEST-LINE.md` (TWO SHOWS); this track's questions 3.1, 3.2, 3.5, 3.6 and 3.8 are asked from there.*

## Track 4 · The bible's story
`bible.html` §02 still says "no written story yet", with TO BE WRITTEN boxes (who you are, the facility, the Crystal, the followers, the creatures and arena, the goal and ending, names). The home page still pitches the old game.

| # | Step | What the owner decides |
|---|---|---|
| 4.1 | **Fill the boxes from what is approved now** (the Circuit, the cube, the Crystal, the followers as its creations, the Underground), the open parts left marked open | Approve the text |
| 4.2 | **The home page's pitch** for the Circuit (with the web designer's agent, `WEBSITE.md`) | The words |

Best done last, or after Track 3, so the bible is written once; 4.1 can be done any time with the open parts marked.

## The order (the agent's suggestion)
1. **Track 1** first: the tutorial is the next thing to build, and its beats wait on its words.
2. **Track 2** next: its interview has started and its map is built.
3. **Track 3**: it needs the tutorial's end and the Underground's place in the story settled.
4. **Track 4**: written from the answers of 1 to 3.

Each track is a short run of question boxes on the iPad. Nothing is built from this plan until its words are approved.

## History
- 2027-01-01: the owner asked for the quest line after the tutorial: drafted in `QUEST-LINE.md`.
- 2026-12-07: step 2.8 added, the PROCESSOR GENE (the owner's beat).
- 2026-12-07: the plan made at the owner's ask; dormant until the owner picks a step.
