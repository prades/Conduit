# Voices for the Crystal (drafts, the owner's pick waited for)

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

"out of office will be the voice of the girl and then [Toasty] will be the voice of the guy": OUT OF OFFICE speaks with `af_heart`, the film's own narrator (`h_act.py`, `h_mix.py`; the drafts before her used `af_sarah`), TOASTY with `bm_george`. **Decided:** who they are, that Toasty swears mildly (hell, a burning inferno), that the introduction has her explain herself and her strategy and ask him his. **Drafted:** every new line (`SCRIPT.md`, `script3.py`, `jokes2.py`). `build3.py` makes the test page: both robots' own bodies (`view3d/hulabot.js`, `view3d/robot.js`) live beside the recording. **Open:** TOASTY is "silent, screen only" in the game by the owner's interview of 2026-12-23 (`docs/FACILITY-CIRCUIT.md` §2.1); whether he speaks there too, or only in the film.
