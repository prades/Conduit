# NO REFUNDS' commercials

GRUDGE HEAVY, 19 s, 1600 x 900, 30 pictures a second; a draft for the owner.

- `say.py`: his lines in voice 1 (THE CLOSER) and how open his mouth is at every picture; run where `../studio/voices.py` runs.
- `bt.js`, `rec.js`: real hits filmed in the game. `cards.js`: a real card's picture.
- `ad.js <out> <from> <to> [step]`: every picture drawn; he is a puppet of `../studio/polish.js`'s parts (face, arms, hands, hair). Run several ranges at once.
- `mix.py`: his voice, the sounds (made here), his own song from `audio/`, and the video.

The scripts name paths of the machine they ran on; the filmed hits and the video are not kept.

**RE-FRESH, 19 s (the owner, 2027-01-02: only his face, he is a soda machine).** `refresh-say.py`, `refresh.js`, `refresh-mix.py`, run the same way; the cans are the redrawn ones (`soda/`, not in the game yet; the script reads them as PNG). GRUDGE HEAVY's version above is superseded.

**In 3D (an experiment, the owner, 2027-01-02: "Beach vibes"), `3d/`.** `scene.py <out.png> <A|B>`: the machine with the drawn face on its screen (A) or the man as a model behind its glass (B); needs Blender's Python package (`bpy`), `../studio/canlib.py` beside it and the cans' labels (`../studio/labels.js`) in `labels/`. `clip.py <out dir> <from> <to>`: the moving test, 24 pictures a second. `snd.py`: its sound.
