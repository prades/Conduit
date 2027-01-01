# Music

- **Status:** **Implemented**, in the players' game since build `2026-12-28c` (the owner's "Yes", 2026-12-28). The remixed battle track and the mix into a battle: build `2026-12-28g`, branch `claude/friendly-thompson-w581x0`; whether it is live is in `CHANGELOG.md`. The game had no sound before it.
- **Approved** (the owner, 2026-12-28): "Build the music into the game with the solo"; the first track in its third version ("No I like the 3rd version of my first song"); the battle track ("Here's for the battles"), its riffs up a little, an arpeggio into a solo.
- **Approved after hearing it in the game** (the owner, 2026-12-28): "I like the song muffled when I play I like the walking around music". **The battle track remixed** ("better evolving drums and more synth to fill out the boring parts"), the second of two mixes: "The second one is great, can you make it to where it mixes when you get into a battle?". **Superseded:** the first way in, one bar's fill straight into the big part ("kind of thrusted into the action of the music too fast. It needs to build up").
- **Three places' own songs** (the owner, 2026-12-28, with more recordings): the shop's "Thoughts" ("thoughts will be the song for the shop menu", "a contemporary mix"; of its mix: "pretty pretty good"); the arena's "Getting out" ("For the arena"; of its first mix: "really good. It's just too loud. Please keep that melody and everything it just make it to where it's more subtle walking around background music"); the Underground's "Lair" ("I have another", "Make it sweeter"; of that mix, sung and with strings: "It's kind of sounds like a love song now let's make it to where it just your ideas to make it match the games vibe"; of the robots' fight club mix after it: "No, I don't like that either. Just make my song have more of the flow"). **Superseded:** "Needs Beginning" for the Underground, in four mixes ("way too loud for an underground setting it needs to be like kind of in the background"; "it never breaks into that next riff"; "too flittery [...] I want it to be more recognizable"; then "Ok forget the underground track"). All three approved by the owner, 2026-12-28 ("All good"), a battle keeping the battle track wherever it is. **Implemented** in build `2026-12-28r`.
- **The roster's song, Implemented** in build `2026-12-29c`, in the roster and in the menus of your cards and decks (the owner, 2026-12-29, with a recording, "Rising star": "For the roster music, make it a fuller sing with a mini bass drop and hopeful progression"): 48 bars at 110, 1:45, `../design/music/roster.py`. Of the first mix: "The base is to groggily and two dubs Steppy I'd like to have like more bounce style or future funk, I like the other parts tho" (the drop's growling bass at half time, **Superseded**). Of the second, its drop future funk (a popping bass, springy chords): "No, that's not it either. Less bouncy, way less bouncy" (**Superseded**), then "Maybe just go back to the dub Steppy liquid drum and base I like liquid drum and base". Of the third, its drop liquid drum and bass at 165: "just give me what you think would be a natural break to that song, please. All these make it, the tempo shift and everything would just make it sound awful" (**Superseded**). Of the fourth, a break at one speed with the first hook soft over keys: "you kinda messed up the flow during the build up and the break doesn't change the melody or baseline it should have a guinuine hook thats not too hard to put in, what's music theory say? Drop it a key or what?" (**Superseded**). The fifth: the break in A minor, C's relative minor (the same notes, no key change to jolt back from; Am F C G), with a hook of its own (on the beat, three, three, two and a long note, stepping down E D C) and a bass line of its own; the build the owner's bass and hook climbing C Dm Em with the beat never stopping, into F as the big part lands; sent the same day; of it: "Tone it down and push it", then "For card/deck menus too". Toned down: the break's hook, the drums, the synths and the crashes softer, the big part held back, the bright edge off, the whole at -19 LUFS. **Approved to go live on those words; the toned-down mix itself not heard by the owner before it did.**
- **The vending machine's song, Implemented** (the owner, 2026-12-29, with a recording, "Waterfall": "Here's the track to the vending machine"): 60 bars at 80, 3:00, -18.5 LUFS; NO REFUNDS's (`FACILITY-CIRCUIT.md` §0), while his lights are on and at his sheet. It comes in at bar 5, where the drums do; its quiet beginning is heard when it goes round (the agent's, provisional).
  - **The fuller version, Implemented** (the owner, 2026-12-29: "Help waterfall along and make it sound like a little more Poppy and more like Japanese city pop and hip-hop Lofi"): draft 1, which they took ("Ahhhhhhhmazzzzzxing"), `../design/music/waterfall.py`: their recording all the way through, its lowest notes handed to a bass guitar that plays the same ones; electric piano, clipped guitar, strings, a soft brass, a dusty beat and a hook (from bar 21) in the room their chords leave. It is the one the game plays; the recording as they made it was in build `2026-12-29u` on the branch only.
- **A new song in C, Proposed** (the owner, 2026-12-29, with a recording: "Ignore the title, make this one what ever just add elements as u see fit"): draft 1 sent, `../design/music/bright.py`: 48 bars at 88, 2:11, their 16 bars three times through with piano, strings, a deep bass and very high ticks round them. No place in the game yet: the owner's to say.
- **A song for the Casino: two drafts, both refused, nothing kept** (the owner, 2026-12-29, with a recording, "word": "This needs a fluid static rock vibe to fit the rocky casino"; "No vocals"). Draft 1 (funk rock): "dont use Lenny krabitz as a ref". Draft 2 (dream pop round their recording): "That sounds awful, umm completely forget that". Do not build on either. The Casino keeps the Underground's song.
- **Code:** `js/music.js` (what plays when), `js/title.js` (the title screen, `STARTUP.md` "The title screen"), `audio/` (the pieces, made by `../design/music/bake.py`). **Tests:** `tests/music.js`, `tests/title.js`. How the tracks were made: `../design/music/README.md`.

## What plays when

| Where | What |
|---|---|
| The title screen | the first track's third version ("that epic first remix song"), from its big part on, from the first tap |
| Walking about: the lobby, the hallways, the shop, the menus | its light version ("a lighter version for just like browsing in the shop and in the hallway and then like the main main lobby"), going round; those below have their own |
| The Underground, all its rooms | "Lair", the owner's own recording, its gaps closed so that it flows and goes round |
| The card shop, while its sheet is up | "Thoughts", in a contemporary mix |
| The roster; the CARDS menu: your cards, your decks, the deck builder | "Rising star", toned down; opened during a battle, the battle track goes on |
| By NO REFUNDS, the vending machine, his lights on; his sheet | "Waterfall", from bar 5 |
| The arena | "Getting out", every tune and part of it, on clean strings, brushes and a hum |
| Into a battle | it builds for 22 seconds: from the walking music's half beat it dulls and fades into its own echo; the battle track begins under it, low and dark, its drums faint ticks; each of its first eight bars opens it a little more, a riser and a drum roll over the last two; a breath, then its first big part drops, open for four bars before it sinks under the planning's muffling. A round played before that opens it at once, on the beat, with the round's hit |
| A battle, you plan | the battle track muffled, its drums light; the arpeggio and the solo are not muffled |
| A battle, the round plays out | the whole track, let in on a beat with a hit |
| An Ultimate, yours or the enemy's | the first track's tune and a choir over it for four bars |
| A battle with a big robot (BRAK, SUDS, GRAVEL, SIR SALVAGE, OUT OF OFFICE: every challenger that is not a Carrier) | by the stage it is on: **1** the battle track (the agent's, PROVISIONAL), **2 and 3** "Puzzling", **4** the big robots' song, each by the same rules (below) |
| Won | one last E and the tune on bells, then the walking music |
| Lost or given up | the music fades into the walking music |

- **From one place to another** the songs fade, one into the other, after a second and a half there (a menu, the shop's included, at once), and each goes on from its next part. A doorway keeps the last. A battle is the battle track wherever it is; when it is over the place's song is back.
- **Nothing sounds before the first tap:** a rule of the iPad's browser for every page, not a choice.
- **MUSIC: ON / OFF** is in SETTINGS, on the title screen and on the battle screen; it is kept. Off, no music is fetched.
- A hidden page (another tab, the iPad asleep) is silent, and goes on when it is shown again. The game's sound plays beside another app's, not in place of it.
- None on the website's background (`?attract`) or the catalog's stage.

## The big robots' song (2026-12-29)

- **The owner,** with a recording of theirs, "Yo": it "becomes next level robot encounters, the ones above carriers"; after six drafts of it, "I like the music in [Duelists of the Roses], the piano solos [in] that are epic" (as heard by the iPad's dictation; taken as that game: its way of playing, none of its tunes), then "you'll need to really cook, and remove my lead"; of the new piece, "PEEERRRFEECTTTT". Then the bed under the piano: a cut-up, stuttering break was refused ("No [...] the high-tech feel I was talking about was like a liquid digital [feel], but I like how you have like really really high hats"; "we wanna have like mystique, elegance, and digital vibe"), and the liquid one approved ("Yes"): a clean rolling break, sixteenths of very high glassy hats, a stream of small digital notes, a far choir, glass bells, wind, pianos backwards.
- **The song:** `design/music/duel.py`, 159 beats a minute, 68 bars, 102.6 s, going round: the hat's ticks alone, a rolling piano figure, a proud theme, a hopeful one, a cadenza, a piano solo, the proud theme again. The owner's in it: the drum pattern and the A minor, C, F it stands on; the rest is the agent's.
- **In a fight:** it builds by itself for eighteen seconds: six of the hi-hat's ticks alone, then the piano, sparse at first, then the drop (the owner, of the first way, the piano rolling from the start: "It starts fluttering in with that lead too fast [...] I like that that high hat ticks have that tick for a few seconds"); you plan: the band muffled, the piano not; the round plays: all of it. In place of the battle track's lift, Ultimate and win (they are in another key) it has none, `boss-ult` (a choir and horns on one note) and `boss-won` (its theme in the major). `MUSIC.boss`, `musicFight` in `js/music.js`; made by `bake_boss.py`.
- **Fetched** only in The Underground, where those robots stand (5 MB, as it comes up).
- **The agent's, PROVISIONAL:** the Ultimate's and the win's sounds; how it builds; the muffling while you plan (the battle track's own).

## "Puzzling" and "Unstoppable" (2027-01-01)

- **The owner,** with two recordings: "they're both more akin to battle tracks and for different scenarios. One would be like a technical [...] the genre for that do list of the roses game [The Duelists of the Roses] [...] the one called unstoppable would be a one we use for later for a big boss fight a boss fight that seems unbeatable [...] make them a lot more contemporary have flow and make them have a little bit more elements and I tried to chop up them so that you could splice them up individually". Of the first draft of each: **"Both are great, save unstoppable for epic boss fight later and add puzzling to the fights with named robots in the underground lvl 2-3 the original song is stage 4"**.
- **"Puzzling"** (implemented; build in the changelog): `design/music/puzzling.py`, 109 beats a minute, 64 bars, 2:21, going round. The owner's, cut out of the recording: the cloudy chords, the plucked D G C G, the bass and its kick, the hats. The agent's: a piano tune in their rhythm (3 3 4 3 3), vibes in the gaps it leaves, a harpsichord, strings, a middle part on other chords; no tune of the named game's.
  - **When:** a fight with a big robot at its stage 2 or 3 (`MUSIC.big`, `_muBig`; the stage it is on as the fight begins, `circuitStageOf`). At stage 4, their piano song. **Stage 1 was not said:** the battle track, the agent's, PROVISIONAL (until then the piano song played at every stage).
  - **In the fight:** the big robots' song's rules: it builds by itself for eight bars, 17.6 seconds, then drops; you plan: the band muffled, the piano and the plucked clock not. Its Ultimate (`puzzle-ult`: a choir on G, the harpsichord on the clock's notes) and its win (`puzzle-won`) are the agent's, PROVISIONAL. Made by `bake_puzzle.py`. Fetched only in The Underground, once a robot there is at stage 2 or 3 (7.4 MB, as it comes up).
- **"Unstoppable"** (approved; **not in the game**, kept for an epic boss not yet designed): `design/music/unstoppable.py`, 88 (the drums at 176 from bar 17), 48 bars, 2:11, going round. The owner's recording round and round but for a hopeful part and a breath; the agent's brass, organ, chanting choir, piano, a tone that rises for ever. Kept whole and in three layers, made from the recording, which is not in the repository: `design/music/saved/`.

## SUDS's mission's song (draft 1, 2026-12-29; not in the game)

- **The owner,** with a recording, "Good bass": "Here's the song for when you get sent on a mission underground"; "I definitely need you to use music theory and make that song a really good background track for a mission".
- **Draft 1:** `design/music/mission.py`, 130 beats a minute, 64 bars, 118 s, going round: the owner's own bass out of the recording, their drum pattern and strummed chord; the rest is the agent's (what and why: the top of that file). Sent, **not approved**, not in `audio/`.

## How it is kept light

- Each track is cut into pieces of four bars, fetched as they come up (`audio/`, 213 files, 32 MB in all; a place's song alone is 1.5 to 2 MB, fetched only by who goes there). Two pieces of each layer are decoded at a time: whole, the tracks would take about 220 MB of memory, too much for an old iPad. At most 13 pieces are kept decoded, 9 in a usual battle.
- Every piece starts with a click nobody hears. It tells the code exactly where the first beat is, because browsers put different lengths of silence in front of an MP3.
- Nothing runs in the game's own loop: a timer looks at the battle about eight times a second, and only reads.
- **A new recording:** `bake.py` makes the pieces (`bake_places.py` the places' and the roster's, `bake_boss.py` the big robots', `bake_puzzle.py` "Puzzling") and prints `MUSIC.v`, their fingerprint, which goes in `js/music.js`; `tests/music.js` fails until it does.

## The agent's, PROVISIONAL

- The three places' songs: every sound in them, the order of the parts, in "Lair" no note at all, the arena's anthem (its bars 25 to 32 and 41 to 48); the arena's fights keeping the battle track (asked 2026-12-28); the second and a half before a place's song comes.
- The build into a battle: its length (eight bars), how far each bar opens it, the echo, how long it stays open after the drop. Which way "mixes" was meant: taken as the walking music blending into the battle's.
- The synth stepping back with the solo under an Ultimate.
- The hit; the first track's tune over an Ultimate; the win's ending; the loudness of each against the others.
- The title starting at the track's big part and not at its quiet opening.

- The roster's song: the break's hook and bass line, the hopeful part, every sound, how far it is toned down.

## Open questions

- Whether a loss gets a sound of its own.
- Whether the tournament's fights or the final get a track of their own.
- Whether both tracks are wholly the owner's own work (asked 2026-12-28): the repository is public, and so are the pieces in `audio/`.
