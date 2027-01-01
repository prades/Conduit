# The tutorial film's two hosts: OUT OF OFFICE and TOASTY (begun as voices for the Crystal)

The owner, 2027-01-01: "I would like to remake the tutorial video with a little bit of comedy [...] have the crystal come in and interject and interrupt the lady who's doing a great job explaining the rules [...] give me like 10 game master elemental voices or golem voices that have charisma."

Status: **the ten character voices refused** (the owner, the same day: "I don't like these crazy voices. Let's just have like a competent male speaker as the comedic side of the introduction", "Light dry humor"). In their place, **proposed**: `duo.py`, four natural male voices, no effects, each reading the introduction beside her, her words the film's own; his lines the agent's drafts, his voice the owner's pick, both waited for (`python duo.py 0 1`).

The ten, kept as history: drafts on a private listening page; every line and name is the agent's. The film itself ("Conduit: how battles work", nineteen chapters) is not in this repository.

- `cast.py`: the ten, their lines and how each is made. `raw.py`: the words spoken. `fx.py`: the stone, glass and halls, the entrances, and each scene put together (`out/*.mp3`).
- The voices are synthetic (Kokoro, `kokoro-onnx`, its model and voices from that project's releases, put in `dl/`; neither is kept here). The narrator was guessed as `af_sarah` from the film's sentence times: **wrong**, she is `af_heart` at speed 0.95 (the film's own recipe, `design/tutorial-film/` on the branch `claude/friendly-thompson-w581x0`).
- To make them: `python raw.py af_sarah 0.92 0 1`, then `python fx.py 0 1`.

## The conversation (round 3, proposed)

The owner, of `duo.py`'s four: "I like what they're saying I just need more inflection in their voices like they're actually having a conversation and being playful with each other". So `script2.py` keeps every line and gives her three short comebacks (the agent's, to approve), and the reading is acted: Pocket TTS (Kyutai, its weights CC-BY-4.0, through `sherpa-onnx`'s releases) records six takes of each line from a lively made-up example (`refs.py`, `pk.py`, `takes.py`), the clearest and liveliest are kept (`pick.py`), and the speakers' own voices perform those takes' timing and melody (`act.py`), put together as a quick exchange in one room (`mix.py`). Order: `ref.py`, `refs.py`, `takes.py 0 1 6`, `pick.py 0 1`, `act.py 0 1`, `mix.py`. No real person's voice is copied: every example is synthetic.

**His voice picked** (the owner, 2027-01-01, of the four: "4"): `bm_george`, the British one. 

## The hosts are two of the game's robots (the owner, 2027-01-01)

"out of office will be the voice of the girl and then [Toasty] will be the voice of the guy": OUT OF OFFICE speaks with `af_heart`, the film's own narrator (`h_act.py`, `h_mix.py`; the drafts before her used `af_sarah`), TOASTY with `bm_george`. **Decided:** who they are, that Toasty swears mildly (hell, a burning inferno), that the introduction has her explain herself and her strategy and ask him his. **Approved:** the dialogue (`SCRIPT.md`, `script3.py`, `jokes2.py`; the owner, 2027-01-01: "I really like their dialogue"). `build3.py` makes the test page: both robots' own bodies (`view3d/hulabot.js`, `view3d/robot.js`) live beside the recording. **Open:** TOASTY is "silent, screen only" in the game by the owner's interview of 2026-12-23 (`docs/FACILITY-CIRCUIT.md` §2.1); whether he speaks there too, or only in the film.

## The film remade (the owner, 2027-01-01: "just make it happen")

The owner, of the voices: "they sound a little too robotic, but I mean if you wanna if you can't figure that out, don't hyper fix on it just make it happen."

- **The voices:** the buzz was put down to the step that rebuilt each voice from scratch (WORLD, `act.py`). `psola.py` keeps the speaker's own clean recording and only leans its melody and pace toward the livelier take (Praat's overlap-add, `praat-parselmouth`).
- **The film:** a private page of the owner's, twenty chapters, 16.9 minutes: "Your hosts" first, then the film's nineteen with their pictures as they were. Where the two talk, the picture holds and dims and both robots come up live in 3D. The sound is new: her narration spoken again from the film's own recipe (the same words at the same moments), their talk, the owner's own music.
- **Order:** `script4.py` (every line but the ones she already says in the film), `f_takes.py 0..3 4 5`, `f_pick.py 0..3 4`, `psola.py 0..3 4`, `narr.py 0..3 4`, `cut4.py` (the sound, and where the picture holds: `film/page.json`), `build4.py` (the page). `timing.json`, `chapters.json` and `music.py` come from `design/tutorial-film/` on the branch `claude/friendly-thompson-w581x0`.
- **Checked:** all 95 lines by a word check; the joins in four chapters; the page in a browser with stand-in pictures (the sound and the picture kept together, no errors, no sideways scrolling); one real chapter's narration against the new one (5 thousandths of a second apart). **Not checked:** by ear, or on an iPad.
- **Out of date in the pictures, as in the first film:** the battle hand (before build `2027-01-01s`) and ICE before its creatures could freeze a card (`2027-01-01x`).

## One video to send (the owner, 2027-01-01)

"Need to make it where toasty and [Out of Office] are in the video like outside of that little window. I want them to actually pop in and pop out with like a little background behind them, but they're coming out of the background [...] and maybe have some of the little highlight effects for whenever you play card in the video as well and make sure you have a single video".

- **Beside the screen** (the owner, the same day, of the two standing over the film: "The narrators need to be like on the side and so that you can [...] demonstrate the things while they are near the screen"): the film slides over and keeps playing at two thirds of its size; OUT OF OFFICE stands at its left, her arm toward it, while she explains; TOASTY bursts in at its right to cut in, and the film moves to the middle between them. While they joke, what she has just shown plays again at half speed (before, the picture stood still and dim under them). She opens every chapter this way and leads up to every joke, about half of the film; the rest is the film at its full size. Never over a card moment (`one/ev2.py`).
- **The two** (`one/hosts.html`): each comes out of a small torn hexagon of their element's own living scene (`js/cardsky.js`: fire for TOASTY, blossom for OUT OF OFFICE), drawn bigger than it, with embers or petals, and ducks back in. Their words are on a plate under the film. The introduction fills the screen. The layout is the agent's, the bodies and scenes are the game's.
- **The card moments** (`one/film6.js`): eighteen of the game's own (`BATTLE-LOOK.md` §14), filmed from build `2027-01-01ad`: SETUP, ACTION, TEAM, RESONANCE, a pull, each of the eleven elements the film names, SOAKED and LINGER, at the words that name them (`one/places.json`). Which card stands for which is the agent's pick.
- **Order** (in one working folder, with the film's nineteen chapters as `src/NN.mp4`; the paths in the scripts are that folder's): `sky.js` (the scenes as loops), `ev.py` and `ev2.py` (who stands there when), `intro.js 0..3 4` (the introduction; its pops are the earlier layout), `ov.js 0..3 4` (the two and the place of the film), `film6.js` then `cmw.js 0..1 2` (the card moments, with a wipe in and a flash out), `sound.py` (the film's sound with whooshes and thumps), `join.py part src 0..19`, `join.py all src <out.mp4>`.
- The video is not kept in this repository.
