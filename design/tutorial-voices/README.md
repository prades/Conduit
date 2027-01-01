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
