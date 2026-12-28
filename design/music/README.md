# Battle music (drafts)

- **Status:** **Proposed**, 2026-12-28. Drafts for the owner to listen to; nothing is in the game, which has no sound yet.
- **The owner,** with a track of theirs (hard dance, FL Studio, 2010, 140 beats a minute, 50 seconds): "This is the vibe, it's a lil too fast tempo and maybe could use a remaster with congruent flows for contemporary action".
- **The track:** in E; two bars of E, two of A under a rolling E B E; the lead E, then A G#, E, then B A G#; a second theme E E E A E, A F# E B; a kick on every beat, the snare on 2 and 4. `song.py` has the notes.
- **Three drafts:** 1, the owner's own recording slowed to 118 and remastered, its breakdown put before its drop (`remaster.py`); 2, the tune rebuilt in new sounds at 118 (`song.py`): calm, battle at half time, battle driving, a breath, the ultimate in two halves, calm again; 3, the same at 104.
- **The agent's, to approve or change:** the speeds, the two chords added in the fights (C#, B), every sound.
- **The recordings are not in the repository.** `python song.py 118 out.wav` and `python remaster.py 118 out.wav <the track>` make them (numpy, scipy, numba, soundfile; ffmpeg with rubberband). Every sound but the owner's recording is made by `syn.py`: no samples, nothing to license.
