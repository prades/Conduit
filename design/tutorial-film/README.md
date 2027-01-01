# The film "Conduit: how battles work" (its recipe)

The 19-chapter film of 2027-01-01 (the owner: "a long video presentation explaining the different mechanics of my game and how the card battles work"). The film itself is a private page of the owner's, not in the repository. It shows the battle screen from before build `2027-01-01s`: the old hand, and ICE before its creatures could freeze a card.

- `script.py`: every scene's words. `say.py`: the voice, Kokoro 1.0, `af_heart`, speed 0.95, English (US).
- `bt.js`: a real battle opened in a headless browser. `film.html`, `film.js`: the film's page, drawn frame by frame over the recorded battles. `timing.json`, `chapters.json`: when each scene starts and ends.
- `cut.py`, `music.py` (the owner's own tracks from `audio/`, turned down while the voice speaks), `finish.py`: the picture cut, the mix and the join. `page.py`: the page's 19 files.
- The scripts name paths of the machine they ran on. The recorded battles (1.1 GB) and the sound files are not kept; each chapter's picture without its sound can be taken from the page's files with `ffmpeg -an -c:v copy`.
