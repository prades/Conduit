# Music

- **Status:** **Implemented**, in the players' game since build `2026-12-28c` (the owner's "Yes", 2026-12-28). The remixed battle track and the mix into a battle: build `2026-12-28g`, branch `claude/friendly-thompson-w581x0`; whether it is live is in `CHANGELOG.md`. The game had no sound before it.
- **Approved** (the owner, 2026-12-28): "Build the music into the game with the solo"; the first track in its third version ("No I like the 3rd version of my first song"); the battle track ("Here's for the battles"), its riffs up a little, an arpeggio into a solo.
- **Approved after hearing it in the game** (the owner, 2026-12-28): "I like the song muffled when I play I like the walking around music". **The battle track remixed** ("better evolving drums and more synth to fill out the boring parts"), the second of two mixes: "The second one is great, can you make it to where it mixes when you get into a battle?". **Superseded:** the first way in, one bar's fill straight into the big part ("kind of thrusted into the action of the music too fast. It needs to build up").
- **Three places' own songs** (the owner, 2026-12-28, with three more recordings: "needs beginning might be the underground song and thoughts will be the song for the shop menu both need a contemporary mix and needs beginning should be more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17"; the third, "For the arena"). After hearing the first mixes: the Underground's "way too loud for an underground setting it needs to be like kind of in the background"; the shop's "pretty pretty good"; the arena's "really good. It's just too loud. Please keep that melody and everything it just make it to where it's more subtle walking around background music." Of the Underground's soft mix: "I really feel like it's holding back the melody. It's just one melody and it never breaks into that next riff. Can you complete it?" Of the next: "too flittery, and the noises, the liquid noises in the back, I don't like those too much. I like the idea of it, but the sound itself is bad, and the melody's like all over the place. I want it to be more recognizable." **Implemented** on the branch `claude/friendly-thompson-w581x0`, not on main; the Underground's and the arena's soft mixes wait for the owner's ear.
- **Code:** `js/music.js` (what plays when), `js/title.js` (the title screen, `STARTUP.md` "The title screen"), `audio/` (the pieces, made by `../design/music/bake.py`). **Tests:** `tests/music.js`, `tests/title.js`. How the tracks were made: `../design/music/README.md`.

## What plays when

| Where | What |
|---|---|
| The title screen | the first track's third version ("that epic first remix song"), from its big part on, from the first tap |
| Walking about: the lobby, the hallways, the shop, the menus | its light version ("a lighter version for just like browsing in the shop and in the hallway and then like the main main lobby"), going round; the three below have their own |
| The Underground, all its rooms | "Needs Beginning", its first part: its bass figure soft and round, its chords held, the phrase of 0:17 on one muted horn, then a second riff of three falling notes (0:16, 0:47, 1:18), a drop of water now and then |
| The card shop, while its sheet is up | "Thoughts", in a contemporary mix |
| The arena | "Getting out", every tune and part of it, on clean strings, brushes and a hum |
| Into a battle | it builds for 22 seconds: from the walking music's half beat it dulls and fades into its own echo; the battle track begins under it, low and dark, its drums faint ticks; each of its first eight bars opens it a little more, a riser and a drum roll over the last two; a breath, then its first big part drops, open for four bars before it sinks under the planning's muffling. A round played before that opens it at once, on the beat, with the round's hit |
| A battle, you plan | the battle track muffled, its drums light; the arpeggio and the solo are not muffled |
| A battle, the round plays out | the whole track, let in on a beat with a hit |
| An Ultimate, yours or the enemy's | the first track's tune and a choir over it for four bars |
| Won | one last E and the tune on bells, then the walking music |
| Lost or given up | the music fades into the walking music |

- **From one place to another** the songs fade, one into the other, after a second and a half there (the shop at once), and each goes on from its next part. A doorway keeps the last. A battle is the battle track wherever it is; when it is over the place's song is back.
- **Nothing sounds before the first tap:** a rule of the iPad's browser for every page, not a choice.
- **MUSIC: ON / OFF** is in SETTINGS, on the title screen and on the battle screen; it is kept. Off, no music is fetched.
- A hidden page (another tab, the iPad asleep) is silent, and goes on when it is shown again. The game's sound plays beside another app's, not in place of it.
- None on the website's background (`?attract`) or the catalog's stage.

## How it is kept light

- Each track is cut into pieces of four bars, fetched as they come up (`audio/`, 88 files, 14 MB in all; a place's song alone is 1.5 to 2 MB, fetched only by who goes there). Two pieces of each layer are decoded at a time: whole, the tracks would take about 220 MB of memory, too much for an old iPad. At most 13 pieces are kept decoded, 9 in a usual battle.
- Every piece starts with a click nobody hears. It tells the code exactly where the first beat is, because browsers put different lengths of silence in front of an MP3.
- Nothing runs in the game's own loop: a timer looks at the battle about eight times a second, and only reads.
- **A new recording:** `bake.py` makes the pieces (`bake_places.py` the three places') and prints `MUSIC.v`, their fingerprint, which goes in `js/music.js`; `tests/music.js` fails until it does.

## The agent's, PROVISIONAL

- The three places' songs: every sound in them, the order of the parts, the second ending of the Underground's phrase and its second riff (written for it: the recording has neither), its water, the arena's anthem (its bars 25 to 32 and 41 to 48); the arena's fights keeping the battle track (asked 2026-12-28); the second and a half before a place's song comes.
- The build into a battle: its length (eight bars), how far each bar opens it, the echo, how long it stays open after the drop. Which way "mixes" was meant: taken as the walking music blending into the battle's.
- The synth stepping back with the solo under an Ultimate.
- The hit; the first track's tune over an Ultimate; the win's ending; the loudness of each against the others.
- The title starting at the track's big part and not at its quiet opening.

## Open questions

- Whether a loss gets a sound of its own.
- Whether the tournament's fights or the final get a track of their own.
- Whether both tracks are wholly the owner's own work (asked 2026-12-28): the repository is public, and so are the pieces in `audio/`.
