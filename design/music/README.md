# How the game's music is made

- **Status:** **The first track approved: draft 3, at 104**, 2026-12-28 (the owner: "No I like the 3rd version of my first song"; earlier the same day, of draft 2: "2 rebuilt sounds so good", **Superseded**); the battle track's cut and the fight's flow **Proposed**. **In the game** since the title screen's build (`../../docs/MUSIC.md`).
- **The owner,** with a track of theirs (hard dance, FL Studio, 2010, 140 beats a minute, 50 seconds): "This is the vibe, it's a lil too fast tempo and maybe could use a remaster with congruent flows for contemporary action".
- **The track:** in E; two bars of E, two of A under a rolling E B E; the lead E, then A G#, E, then B A G#; a second theme E E E A E, A F# E B; a kick on every beat, the snare on 2 and 4. `song.py` has the notes.
- **Three drafts:** 1, the owner's own recording slowed to 118 and remastered, its breakdown put before its drop (`remaster.py`); 2, the tune rebuilt in new sounds at 118 (`song.py`): calm, battle at half time, battle driving, a breath, the ultimate in two halves, calm again; 3, the same at 104.
- **The agent's, to approve or change:** the speeds, the two chords added in the fights (C#, B), every sound.
- **The recordings are not in the repository.** `python song.py 118 out.wav` and `python remaster.py 118 out.wav <the track>` make them (numpy, scipy, numba, soundfile; ffmpeg with rubberband). Every sound but the owner's recording is made by `syn.py`: no samples, nothing to license.

## The battle track (2026-12-28)

- **The owner,** with a second track of theirs (GarageBand, 87 beats a minute, 2:14): "Here's for the battles".
- **The track:** E minor; four bars E, E to G, A, A to B, eight times over; then its drums alone for 12 bars. Those are the same drums as under the music, to the sample, so the music alone is the track less its drums (`layers.py`): two layers of one recording, nothing guessed.
- **The loop:** 32 bars, 88.276 s, cleaned (`battle.py loop`): the clipped peaks brought down, the low end in the middle, the middle opened.
- **A fight's flow, the agent's proposal** (`battle.py flow`): walking about, the first track (draft 3, at 104); you plan, the battle music muffled and its drums light; the round plays out, the whole track; an Ultimate, the first track's lead over it (its G sharp made G, so it fits) with a choir; won, one last E, the theme on bells. The two layers never stop, so the part can change on any bar.
- **The riffs** (the owner, 2026-12-28: "can you accentuate those riffs a little bit?"): the music layer's notes lifted, their attack sharpened, the low gallop given harmonics a small speaker can play; the drums as they were. Two strengths, `RIFF=1` (about 3.5 dB up) and `RIFF=2` (about 5.5 dB): **to be picked**. `layers.py`, then `layers2.py` (the drums fitted bar by bar), make the two layers it reads.
- **The arpeggio and the solo** (the owner, 2026-12-28: "I'd really like a swift arpeggio into a brittle s[y]n[th] solo"): `solo.py`. The arpeggio on bars 17 to 20 of the loop, where the track thins (0:44), the solo on 21 to 28 (0:55 to 1:17), the riffs back after. The solo's second half takes up the first track's tune. Every note and the sound are the agent's: **to be approved**. `RIFF=1 SOLO=1 python battle.py loop`.

- **The remix** (the owner, 2026-12-28: "I would like to remix the battle music to have better evolving drums and more synth to fill out the boring parts"): `battle2.py`. The track's own drums are four hits a bar with no kick, the same for all 32 bars, and its music has little above 500 Hz in bars 1 to 4, 13 to 20 and 29 to 32. New: a kit that grows every four bars (in, lift, drive, breakdown, build, the solo, the tune big), and pads, a plucked line, chord stabs, a talking bass and a tune of the agent's round the riff. The riffs, the arpeggio and the solo are kept. Two mixes: `python battle2.py 1`, one speed all the way; `python battle2.py 2`, double time from bar 25. **The second picked** (the owner, 2026-12-28: "The second one is great").

## In the game (2026-12-28)

- **The owner:** "Build the music into the game with the solo".
- **The light version** (the owner: "It's too loud for just a troweling around song [...] maybe make a lighter version for just like browsing in the shop and in the hallway and then like the main main lobby in general"): `light.py`, 40 bars at 104: the same tune on soft sounds, no loud chords, no hard kick.
- **The pieces:** `bake.py` cuts the title's (draft 3), the walking music's (the light version) and the battle's layers (riffs, drums, synth, solo; `battle2.py`'s second mix) into four bars each, puts the click in front, and makes the MP3s in `../../audio/`. What plays when, and what is open: `../../docs/MUSIC.md`.
- **Into a battle** (the owner, 2026-12-28: "can you make it to where it mixes when you get into a battle?"; of a one-bar fill, "kind of thrusted into the action of the music too fast. It needs to build up"): `js/music.js` `_muMix` opens the track's own first eight bars a step a bar under the fading walking music; `bake.py` makes the lift over the last two (`mix.mp3`: a riser, a roll, a crash backwards).
- **To hear what the game's own player puts out,** `capture.js` runs `js/music.js` through a browser's sound engine over a script of a battle and writes it down (needs Playwright).

## Three places' songs (2026-12-28)

- **The owner,** with two tracks of theirs, then a third: "needs beginning might be the underground song and thoughts will be the song for the shop menu both need a contemporary mix and needs beginning should be more underground themed"; "I only like the first part of needs beginning"; "I like the part at :17"; of "Getting out", "For the arena".
- **After hearing the first mixes:** the Underground's "way too loud for an underground setting it needs to be like kind of in the background"; the shop's "pretty pretty good" (**approved**); the arena's "really good. It's just too loud. Please keep that melody and everything it just make it to where it's more subtle walking around background music".
- **THE UNDERGROUND,** `lair.py`, 86 beats a minute, 32 bars: the owner's own recording "Lair", nothing written over it (the owner, of two versions played anew: "It's kind of sounds like a love song"; "No, I don't like that either. Just make my song have more of the flow"). What is done to it, all to keep it moving: its bass notes held on where bass and drums stop dead (before bar 5, and at the end); its end running into its start; its two halves levelled (the second's kick is 2 to 3 dB down); the boom under 44 Hz down, the tune and bells up; a soft shaker that never stops, on the recording's own tick; its four long notes joined. It needs the recording, which is not in the repo. **Superseded:** its sweet mix, its robots' fight club mix and `underground.py`, "Needs Beginning": in those files' history. Approved ("All good").
- **THE CARD SHOP,** `shop.py`, 96, 40 bars: all the tunes of "Thoughts", on keys, a breathy voice and bells.
- **THE ARENA,** `arena_light.py`, 100, 48 bars: "Getting out", the same bars, chords, three-note hook, anthem, middle and drum figure as `arena.py`, the loud mix it reads them from, on clean strings, a round bass, brushes and a hum, the crowd down the hall. **`arena.py` is not in the game;** the owner called it "really good", so it is kept.
- **Loudness:** the walking music is at -18.0 LUFS; the shop's is baked at -18, the arena's and the Underground's at -19.5.
- **The agent's, to approve or change:** every sound, the order of the parts, the arena's anthem and hum. The notes were read off the recordings; nothing else of them is used.
- **THE ROSTER** (2026-12-29, in the game, toned down: `TONE` in the file), `roster.py`, 110, 48 bars: the owner's "Rising star", its rising chords, pumped bass, hook and drums, then hopeful chords with the hook climbing over them, a break with a hook and a bass line of its own, a build, the big part, and theirs again.
- `band.py` is what they share. `python underground.py out.wav`, and the same for the others; `bake_places.py` cuts them into the game's pieces.

## Two more of the owner's tunes (2026-12-29; drafts, not approved, not in the game)

- **The owner,** with "Jump" and "Yo": "Catch the vibe of Jump and fill out the song with the pads and give it a true future funk vibe, and the second one becomes next level robot encounters, the ones above carriers, make the plucks sound quality like a Studio quality with a more contemporary richer feel".
- **JUMP,** `jump.py`, 111 (or a speed you give it), 48 bars: their chords, plucked tune and high line; the pads, bass, guitar, strings, brass, sung chops and the middle eight are the agent's. Where it plays is not decided.
- **YO,** `boss.py`, 159, 64 bars: the fights with the robots above the Carriers: their chords, drums and whole plucked tune, bars 13 to 63; the rest the agent's. It writes the battle track's four kinds of layer (`G`: mu, dr, sy, so).
- `plucks.py` is what they share, the studio pluck first. Nothing of the recordings is used but the notes.
