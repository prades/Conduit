# Voices for the Crystal (drafts, the owner's pick waited for)

The owner, 2027-01-01: "I would like to remake the tutorial video with a little bit of comedy [...] have the crystal come in and interject and interrupt the lady who's doing a great job explaining the rules [...] give me like 10 game master elemental voices or golem voices that have charisma."

Status: **the ten character voices refused** (the owner, the same day: "I don't like these crazy voices. Let's just have like a competent male speaker as the comedic side of the introduction", "Light dry humor"). In their place, **proposed**: `duo.py`, four natural male voices, no effects, each reading the introduction beside her, her words the film's own; his lines the agent's drafts, his voice the owner's pick, both waited for (`python duo.py 0 1`).

The ten, kept as history: drafts on a private listening page; every line and name is the agent's. The film itself ("Conduit: how battles work", nineteen chapters) is not in this repository.

- `cast.py`: the ten, their lines and how each is made. `raw.py`: the words spoken. `fx.py`: the stone, glass and halls, the entrances, and each scene put together (`out/*.mp3`).
- The voices are synthetic (Kokoro, `kokoro-onnx`, its model and voices from that project's releases, put in `dl/`; neither is kept here). The narrator matches the film's sentence times as `af_sarah` at speed 0.92.
- To make them: `python raw.py af_sarah 0.92 0 1`, then `python fx.py 0 1`.
