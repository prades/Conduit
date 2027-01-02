# The quest line: TWO SHOWS (what happens after the tutorial)

- **Status:** the story **approved** in outline by the owner, 2027-01-01 ("STORY: yes, that's it"); stage S1 **implemented** ("QUEST LINE: build it now"; §7), on main since build `2027-01-02a` (the owner: "Push it when the tests pass"); nobody signs the board since `2027-01-02g`. What the owner decided is marked **Decided**, what the game has is marked **Built**; everything marked **Idea** is the agent's, for the owner to keep, change or cut. The title is the agent's too.
- **Owner:** User (creative direction); agent (the draft)
- **Branch/build context:** branch `claude/sharp-meitner-whvn59`, build `2027-01-02g`, merged with main's `2027-01-02e`.
- **The owner, 2027-01-01:** "I need you to hone in and dedicate yourself to figuring out a quest and storyline that can be implemented into the game. The other quest system that follows the story as it is so far as it lets the player go after the tutorial."
- **The owner's answers, by question box, 2027-01-01:**
  - **"STORY: yes, that's it"**: two shows, one secret; at the very end you find the Crystal put its own name on the board on the first day and nobody ever asked it to play; you do.
  - **"BOARD: four wins"**: CORE, TOXIC, ELECTRIC and FLUX CARRIER once each, and the Beginner tournament is yours to enter; the robots keep DOUBLE EIGHT's cheap cards until you WIN the Beginner tournament. *This replaces "three times" (2026-12-26).*
  - **"UNDERGROUND: no hint"**: players find The Underground all by themselves, as now. The song in the drain is cut, and QUESTS says nothing of The Underground until the player has gone down.
  - **"QUEST LINE: build it now"**: the board drawn for the owner to pick first, then Chapter 1 with its stamps, Chapter 2 up to opening night, and a QUESTS box that is never empty. BLAZE and the tournament after their interviews.
  - **The board: B, THE FLIP BOARD.** Of the three drawn looks the first answer was "BOARD: A, the marquee"; shown them again while it was being built, the owner: "Damn, I don't like the marquee. I didn't see it at first I like the second one more." *A is superseded.*
  - **"BOARD SPOT: yes, there"**: the Main Hallway's north wall, between the west pool and the first palm; the vending machine and the cooler moved along the wall (past the first palm: the cooler between the two palms, the machine beside the second).
  - **Nobody signs the board** (the owner, 2027-01-02: "I don't wanna have it to where you draw your name"): no pad, no line for your name, no step for it. Your WINs are what goes up, and the fourth ends Chapter 1. *This replaces "SIGN: with your finger" (2027-01-01). "Nothing where you draw your name", the same day, had been read as a plain strip and a plain pad; it meant this.*
  - **"CHAPTER 2: THE LOUDER SHOW"**.
- **Where the rules live:** this page holds the ORDER of the story and its quest steps. Each character's and place's rules stay in `FACILITY-CIRCUIT.md` §0 (the Crystal, the Carriers, The Underground, §0.L the league), `WORLD.md` (the stone), `CARD-MARKET.md` (bets, banned cards). Where they disagree with this page, they win.

## 1. The problem
**The tutorial lets go of the player and nothing takes them by the hand.** Checked in the running code at `2027-01-01z`: the Crystal says "Good pick! Now go and play. Have fun!", `objectiveCurrent()` is empty, and QUESTS says NO OBJECTIVE NOW. It stays so until the player walks into The Underground, which nothing in the game mentions. SUDS, PUDDLES, Side Quest, the league, SNARE, the Casino, NO REFUNDS and GRAFT are all down there.

**And the story stops short of itself.** The middle and the end are decided (the Expert tournament, GRAFT's vial, the High Rollers Club, the final against the Crystal), the start is built, and nothing joins them.

## 2. The story in short
1. The Crystal was lonely, so it built a show. *(Decided)*
2. You are its newest contestant, and there is not one WIN of yours on its board yet. *(Decided in outline)*
3. Under its floor its old champion is starting a louder show, and you help him build it. Upstairs never finds out. *(Decided; its start built)*
4. What you win downstairs is what beats the upstairs, and it leads to the one thing the Crystal hid: bodies too strong for its own show. *(Decided)*
5. The last name on the board is the Crystal's. It put its own name up on the first day, and nobody ever asked the host to play. You do. *(Decided)*

*The whole line in one picture: `../design/story/two-shows.jpg`. The board in the game: `../design/story/board-hall.jpg`, up close `board-close.jpg`.*

**Two shows, one contestant.** The chapters go up and down between them. Each time one show stops you, the other one has what you need.

### Three threads that run all the way (Ideas)
| Thread | Starts | Pays off |
|---|---|---|
| **The top line of the board** (**Decided** with the story). It is covered in dust. The Crystal: "The top one? Nobody asks about that one." | Chapter 1 | The final: you wipe it. It says THE CRYSTAL. |
| **The lights.** Side Quest's league takes everyone's power (Built, downstairs). Upstairs flickers a little too, and the Crystal blames TOASTY every time. Your secret is safe because of a toaster. | Chapter 2 | The final night upstairs is bright for once. Nobody says why. |
| **The little grey one.** PUDDLES coughs up a follower with no element, and beating SUDS pays a WATER card (both Built). | Chapter 2 | Chapter 4: turned into a water follower, it is the one that survives the flood that beats SURGE. |

## 3. The chapters

### CHAPTER 1 · GET ON THE BOARD *(upstairs, the Main Hallway)*
**You want:** four WINs on the tournament board, so you can enter the Beginner tournament.

| # | Step | It is done when | State |
|---|---|---|---|
| 1.1 | **LOOK AT THE BOARD.** The Crystal sends you to a big board on the hallway's wall. The WINs go there | you have stood at it | **Built**: the flip board (§7; the three looks: `../design/story/board-drafts.jpg`, `board-looks.js`) |
| 1.2 | **BEAT THE FOUR NEW ROBOTS:** CORE, TOXIC, ELECTRIC and FLUX CARRIER. Each win turns up a WIN on the board | all four beaten once; that is the end of the chapter | **Built** |
| 1.3 | **BLAZE cuts in** at the first pack you win after the tutorial, and gets a rule twist for it | his scene is over | **Decided**, lines approved, the two that no longer fit changed (2027-01-02); **Built** in `2027-01-02i` (`FACILITY-CIRCUIT.md` §0, BLAZE as built) |
| 1.4 | **WHO STANDS WHERE.** After the third win Blaze shows you formations | his scene at THE BOARD is over (it was: a formation is saved) | **Built** in `2027-01-02i` |
| ~~1.5~~ | ~~**SIGN THE BOARD** with your finger~~ | | **Removed** 2027-01-02 (the owner: "I don't wanna have it to where you draw your name") |

**What you get:** what those fights pay today (a pack and a ward for each first win, shards, an energy card). Nothing new.

### CHAPTER 2 · THE LOUDER SHOW *(downstairs; open beside Chapter 1)*
**You want:** to help the strange people under the floor. **It is not in QUESTS until you have gone down by yourself** (Decided: "no hint").

| # | Step | It is done when | State |
|---|---|---|---|
| 2.1 | ~~FOLLOW THE SINGING~~ **Cut** (the owner: "UNDERGROUND: no hint"). You find the way down yourself | you have gone down | **Built** |
| 2.2 | **BEAT SUDS** | he is beaten | **Built** |
| 2.3 | **PUDDLES,** the big MUD PUP, has swallowed a little follower | it coughs it up | **Built** |
| 2.4 | **SIDE QUEST'S OFFER:** yes or no | you answer, or leave on a no | **Built** |
| 2.5 | **THREE DRAINS,** one a class | the third part is brought | **Built** |
| 2.6 | **OPENING NIGHT** against SNARE | he is beaten | **Built** |
| 2.7 | **THE GAMBLER:** the outfit Side Quest promised | you wear it | **Decided**, not built |

**On a no:** the chapter closes with the door, as decided. The league opens without you after three more wins; opening night is still there; the Gambler is DOUBLE EIGHT's to sell.

### CHAPTER 3 · THE BEGINNER TOURNAMENT *(upstairs, the arena)*
**You want:** to win it. **What stands in the way:** BLAZE.

| # | Step | State |
|---|---|---|
| 3.1 | **Match 1: TOASTY,** the same but stronger, three followers | **Built** (`2027-01-02v`, on its branch), in today's arena |
| 3.2 | **Match 2: BLAZE.** "I'll see you in the bracket, and I won't go easy." | **Decided** that Blaze is in the bracket; **how he fights, his squad, his card and his reboot Decided** (2027-01-02, `FACILITY-CIRCUIT.md` §0); his body, his battle, his card and his reboot **Built** (`2027-01-02v`, on its branch) |
| 3.3 | **The final: PROMO,** the Beginner champion, a bored, sold-out, store-brand little robot that plays for a new sponsor every two rounds | **Built** (`2027-01-02v`, on its branch; `FACILITY-CIRCUIT.md` §0): the fight; not its prizes, nor its place outside the Card Shop |
| 3.4 | **You win the Beginner.** From that night the robots stop using DOUBLE EIGHT's cheap cards and play their own | Their two decks are **Built**; that this win is the moment, **Decided** (2027-01-01); built with the tournament, S2: until then they come off as today, after the four are beaten three times each |

**Lose a match:** you start over from match 1 (**Decided**, 2027-01-02; the agent's idea was that match again). **Where:** the arena, turned by its lamps into a floating asteroid, a beach at dusk and a field of barley (the barley in place of a stadium, the owner, 2027-01-02; **Decided** and built, the change between matches with you standing there too; `FACILITY-CIRCUIT.md` §0, THE BEGINNER TOURNAMENT).

### CHAPTER 4 · THE LADDER *(downstairs, the league)*
**You want:** the top of the league's ladder (**Decided**). The crowd grows with every rung (**Decided**).

| # | Step | State |
|---|---|---|
| 4.1 | **The low rungs:** GRAVEL, BRAK, SIR SALVAGE, who are down there already | The fights **Built**; that they are the rungs, an **Idea** |
| 4.2 | **SURGE,** who you cannot beat the first time: hidden mines | **Decided** |
| 4.3 | **THE VALVE.** You leave a follower to guard it and get the card FLUSH | **Decided** |
| 4.4 | **SURGE again.** The mine goes off, you flood the place, and your water follower is the last one standing. The Technomancer is yours | **Decided**; that it is the little grey one from PUDDLES, an **Idea** |
| 4.5 | **GRAFT's five burned-out cards** out of the channel, a Mutator card each | **Decided** |
| 4.6 | **GRAFT,** whose followers keep growing while you fight. The Mutator is yours | **Decided** |
| 4.7 | **SNARE is second.** However you climb, he is the rung under the top. He is always second | **Idea**, out of his mullet of second-place ribbons |
| 4.8 | **The top: SIDE QUEST himself,** the ex-champion, one night only. He still will not say why he quit | **Idea**; who is at the top is open |

### CHAPTER 5 · THE EXPERT TOURNAMENT *(upstairs)*
**What stands in the way:** everybody has stopped being nice. The cards sold upstairs are not enough.

| # | Step | State |
|---|---|---|
| 5.1 | **THE CLEAN CARDS:** old cards nobody makes any more, still allowed upstairs. They only turn up downstairs | **Decided**; which cards and where: open |
| 5.2 | **The bracket,** and the Expert champion at its end | **Decided** in outline |
| 5.3 | **You win:** the key to the High Rollers Club, and news for GRAFT | **Decided** |

### CHAPTER 6 · THE BODY IT HID *(downstairs, GRAFT's garden)*
| # | Step | State |
|---|---|---|
| 6.1 | **Tell GRAFT you won.** He gives you the one vial of PROCESSOR GENE | **Decided** |
| 6.2 | **Choose one follower.** Only one, for the whole game. It evolves again, into the body the Crystal locked away | **Decided**; those bodies are not designed |
| 6.3 | **Walk back upstairs with it.** For the first time the Crystal has nothing to say. Then it talks too much | **Idea** |

### CHAPTER 7 · THE HIGH ROLLERS CLUB *(up the grand stairs)*
Normal rules, until a gangster plays a class card on you. You have to take it. Then it is a dirty fight, and everything Downstairs taught you is allowed. The gang's boss runs the club. **Decided** (`FACILITY-CIRCUIT.md` §0); the boss, the gang and the floor itself: open. *Idea:* it is the one place where your two lives meet, so it comes last before the final.

### THE FINAL · THE TOP LINE *(the arena)*
**Decided:** the last challenger is the Crystal itself. **The rest is an Idea:**
- There is nobody left above you on the board but the dusty line. You wipe it. THE CRYSTAL.
- The Crystal: "Oh. You found it." "I put my name up first. On the very first day. I thought somebody would ask." You: "!" The Crystal: "...Me? PLAY? I don't even have a deck ready." "I have nine decks ready."
- That night upstairs is bright: no flicker. Out of a pipe, SUDS: "It's very dark down here tonight, dear. He says it's a fuse." Side Quest has turned his whole show off for one night. He never says so, and nobody explains it.
- Win or lose, the Crystal wants to go again. "Again! AGAIN! Do you know how LONG I've been the audience?" After that it is one of the people you can fight, any time. The champion's prize is still open.

## 4. How it works in the game
**Built on what is there** (`js/quests.js`, `js/questbox.js`, `js/tutorial.js` `objectiveCurrent`), not a second quest manager.
- **One table, `STORY`** (new file `js/story.js`): the chapters, each a list of steps `{ id, title, text, hint, done }`, the shape the tutorial's and the quests' steps have already.
- **A step is done when the game says so.** It reads records that are saved today: `circuitSave` (who is beaten, the Carriers' stage), `quests.suds.pupAt`, `quests.league` (`yesAt`, `leftAt`, `doneAt`, `nightAt`). So **a game saved before this opens at the right step**, and nobody does anything twice.
- **Its own record is small:** `_fp.quests.story`: stood at the board, and which lines have been said. Numbers and words only, read back field by field as the others are.
- **QUESTS is never empty again.** The thing to do now goes by where you are: upstairs the Circuit's chapter, downstairs The Underground's. Under it, each chapter you have started with its steps ticked off. The Circuit's tutorial, a Carrier's egg, SUDS's and the league's own words still come first, as they do today.
- **The Crystal speaks at a turn in the story, once,** never in a battle and never over somebody else. Everything else is in QUESTS.
- **What stays a secret:** QUESTS never mentions HIT and STAND's clinic (the owner's rule), and never says what a follower's hidden body is.
- **The robots' side:** nothing in the quest line changes a rule of a battle, so nothing is owed (`FACILITY-CIRCUIT.md` §4).

### What gets built, in order
| Stage | What | Needs from the owner first |
|---|---|---|
| **S1** | The quest line itself: Chapter 1 with the board and its wins, Chapter 2 up to opening night, QUESTS never empty. **Implemented, §7** | Nothing more |
| **S2** | The Beginner tournament (its three fights built, `2027-01-02v`; the three places built too; what you win still to come), and ~~Blaze's scenes~~ (built, `2027-01-02i`) | ~~Blaze's interview~~ (answered and drawn 2027-01-02); the Beginner champion: an interview |
| **S3** | The Gambler from Side Quest | The Gambler's interview |
| **S4** | The ladder, SURGE, the valve and FLUSH | SURGE's look and lines; the ladder's rungs |
| **S5** | GRAFT's five cards and his fight | The open points of GRAFT's fight |
| **S6** | The Expert tournament, the vial, the hidden body | The clean cards; the hidden bodies, one interview a creature |
| **S7** | The High Rollers Club, then the final | The gang; the Crystal's deck |

S1 needs no new creature and no new fight. Until S2 is built, the fourth win has the Crystal say the doors open soon, as Side Quest said of opening night while SNARE was being made.

## 5. The words (drafts, all the agent's unless marked)
Short, small words, one thing at a time (the owner's rule for the tutorial, 2026-12-29). You answer in symbols.

**Chapter 1**
- *Ten seconds after the tutorial.* The Crystal: "Oh! One more thing. See my big board? That's where the WINs go. Go and look!"
- *At the board.* The Crystal: "This is THE BOARD. Beat a robot, and up goes a WIN." "CORE, TOXIC, ELECTRIC and FLUX. Beat all four." You, looking up at the dusty line: "?" The Crystal: "The top one? Nobody asks about that one."
- *The wins.* "One! The crowd is on its feet. I forgot to buy chairs." / "Two! I felt that one in my speakers!" / "Three! One more. I can hardly look!" / "FOUR! Look at that. It's official." Until the tournament is built: "The doors open soon. I'm still picking the music."
- **QUESTS:** CHAPTER 1 · GET ON THE BOARD. GO AND LOOK AT THE BIG BOARD. / BEAT THE FOUR ROBOTS. 2 OF 4. THEY WALK THE MAIN HALLWAY, TWO AT A TIME.

**Chapter 2**
- **QUESTS,** from the first time you go down: SUDS's, Side Quest's and the league's own words, as built.
- *Back upstairs the first time after the lights downstairs come on.* The Crystal: "Who turned my lights down? TOASTY?" TOASTY: "Why is it ALWAYS me?!"

**Chapter 3**
- *You win.* The Crystal: "A winner! On MY stage!" "You know what that means. Everybody stops being nice." TOASTY: "FINALLY. Do you know what those cheap cards TASTE like?"

**Blaze's two scenes** are approved word for word (`FACILITY-CIRCUIT.md` §0). Two lines were written when you had one follower and begged for the rest; the Carriers give them to you now. The agent's replacements, **approved 2027-01-02** ("BLAZE: yes, both lines"):
- *The pack.* ~~"Listen, you won't get anywhere with one follower. The Beginner bracket needs three. Don't say I never told you."~~ → "Listen. Packs don't win brackets. Standing in the right place does. Don't say I never told you."
- *Formations.* ~~"Three followers. So you actually begged the Crystal for them. Respect."~~ → "Three followers. And you WON them, off robots. Respect."

## 6. For the owner
1. ~~The story~~ **Answered:** yes, that's it.
2. ~~How many wins put you on the board~~ **Answered:** four, once each; the cheap cards stay until the Beginner is won.
3. ~~How you hear of The Underground~~ **Answered:** no hint.
4. **The top of the league's ladder:** Side Quest, or somebody else.
5. ~~The board: its look, its spot, how you sign it, Chapter 2's name~~ **Answered:** the flip board; the north wall by the west pool; nobody signs it (2027-01-02); THE LOUDER SHOW.
6. ~~Blaze's two changed lines (§5)~~ **Answered (2027-01-02):** yes, both.
7. ~~What lets you into the Expert tournament~~ **Answered (2027-01-02):** winning the Beginner opens it, and it is too hard without the clean cards. *The question was:* It comes after you have won a class, but class cards do not work upstairs and nobody up there knows about them. The draft: winning the Beginner opens it, and without the clean cards you cannot win it.
8. **SURGE's look, the gang boss:** an interview each, when their stage comes. ~~The Beginner champion~~ **answered 2027-01-02**: PROMO. ~~Blaze~~ **answered 2027-01-02**: an overheating gaming PC with a flame face who burns rubber, burns his own cards, and was the Crystal's favorite before you.
9. ~~The champion's prize~~ **Answered for the Beginner (2027-01-02):** a sponsor deal and a pack from every company. The Expert's and the final's: open.

## 7. Stage S1 as built (build `2027-01-02a`; nobody signs the board since `2027-01-02g`)
**Files:** `js/story.js` (the chapters, what there is to do now, what the Crystal says), `js/flipboard.js` (the board's face, its close-up), `view3d/flipboard.js` and `design/props/models/flipboard.js` (the board on the wall), the map's `hx_board` and `st_board` (`design/maps/hex-ground-floor/furnishing.py`). **Test:** `tests/story.js`.

**QUESTS.** After the tutorial there is always something to do: upstairs the Circuit's chapter, downstairs THE LOUDER SHOW, which is in the list only once you have gone down by yourself. The tutorial's, an egg's, SUDS's and the league's own words come first as before. After Chapter 1: CHAPTER 3, THE DOORS OPEN SOON.

**The board** is an old station's flip board in a steel case with gold rails, and a clock that tells your device's time.
- Its lines, top to bottom: one under dust and cobwebs, BLAZE, TOASTY, ICE CARRIER, then CORE, TOXIC, ELECTRIC and FLUX CARRIER. There is no line for you: the WINs are yours.
- The letters rattle in as you walk up to it. Beat one of the four and its WIN turns over in that robot's colour.
- Tap it (or press E) to see it large: how many of the four you have beaten, and who is left.
- With the device asking for less motion, nothing turns.

**The lights.** The first time you come upstairs after the league took the power, they stutter once and the Crystal blames TOASTY.

**Saves:** `quests.story` (when you were told and stood at it; how many wins were spoken of; whether you have been down). A game saved before this opens at the right step, and what it already did is not said again. A name signed in build `2027-01-02a` is dropped.

**The agent's, PROVISIONAL:** every line in §5 but the approved ones, the order and colours of the board's lines, the clock, the flaps' times and sound, the ten seconds before the Crystal's first word.

**Not in S1:** BLAZE's two scenes (1.3, 1.4; built after it, in `2027-01-02i`), the Gambler (2.7), the tournament. The robots keep DOUBLE EIGHT's cards by the old "three times" until S2. The robots' side: no battle rule changed, nothing owed.

**Also fixed:** a black sliver that flickered in the Main Hallway's north wall beside the west pool (a wall's dark outer face in front of its light one; `design/style-evolution/live/floor.js`).

## History
- 2027-01-02: the tournament's three places switched on, and the arena turning into the next one between matches.
- 2027-01-02: the Beginner tournament's three fights built (3.1 to 3.3), in today's arena; the three places, the prizes and 3.4 still to come.
- 2027-01-02: PROMO, the Beginner champion, and the tournament's shape, by interview.
- 2027-01-02: BLAZE, his laps and his two scenes built (1.3, 1.4).
- 2027-01-02: BLAZE interviewed (`FACILITY-CIRCUIT.md` §0).
- 2027-01-02: nobody signs the board (§7), on the owner's word.
- 2027-01-01: stage S1 built (§7), first with the marquee, then, on the owner's word, with the flip board.
- 2027-01-01: the owner answered the first four questions (the top of this page): the story, four wins, no hint, build it now. Three looks of the board drawn.
- 2027-01-01: drafted, from everything built at `2027-01-01z` and decided in `FACILITY-CIRCUIT.md` §0, `UNDERGROUND-STORY.md`, `WORLD.md` and `STORY-PLAN.md`.
