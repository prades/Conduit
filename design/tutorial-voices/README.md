# Voices for the Crystal (drafts, the owner's pick waited for)

The owner, 2027-01-01: "I would like to remake the tutorial video with a little bit of comedy [...] have the crystal come in and interject and interrupt the lady who's doing a great job explaining the rules [...] give me like 10 game master elemental voices or golem voices that have charisma."

Status: **the ten character voices refused** (the owner, the same day: "I don't like these crazy voices. Let's just have like a competent male speaker as the comedic side of the introduction", "Light dry humor"). In their place, **proposed**: `duo.py`, four natural male voices, no effects, each reading the introduction beside her, her words the film's own; his lines the agent's drafts, his voice the owner's pick, both waited for (`python duo.py 0 1`).

The ten, kept as history: drafts on a private listening page; every line and name is the agent's. The film itself ("Conduit: how battles work", nineteen chapters) is not in this repository.

- `cast.py`: the ten, their lines and how each is made. `raw.py`: the words spoken. `fx.py`: the stone, glass and halls, the entrances, and each scene put together (`out/*.mp3`).
- The voices are synthetic (Kokoro, `kokoro-onnx`, its model and voices from that project's releases, put in `dl/`; neither is kept here). The narrator matches the film's sentence times as `af_sarah` at speed 0.92.
- To make them: `python raw.py af_sarah 0.92 0 1`, then `python fx.py 0 1`.

## The conversation (round 3, proposed)

The owner, of `duo.py`'s four: "I like what they're saying I just need more inflection in their voices like they're actually having a conversation and being playful with each other". So `script2.py` keeps every line and gives her three short comebacks (the agent's, to approve), and the reading is acted: Pocket TTS (Kyutai, its weights CC-BY-4.0, through `sherpa-onnx`'s releases) records six takes of each line from a lively made-up example (`refs.py`, `pk.py`, `takes.py`), the clearest and liveliest are kept (`pick.py`), and the speakers' own voices perform those takes' timing and melody (`act.py`), put together as a quick exchange in one room (`mix.py`). Order: `ref.py`, `refs.py`, `takes.py 0 1 6`, `pick.py 0 1`, `act.py 0 1`, `mix.py`. No real person's voice is copied: every example is synthetic.
