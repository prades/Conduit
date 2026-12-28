# The followers sheet

A printable sheet of every follower for showing friends (the owner, 2026-12-27: "Can you print me out like a sheet that was displayed each of the different followers and their [attacks] and abilities attack types elements with a little bit of flavor just to show my friends"). A design file: the game does not load it and nothing links to it.

- `index.html` with `img/` and `fonts/`: the page, for a screen (phone, iPad, computer) and for paper (seven pages, Letter, sideways). The same page is the owner's artifact "Conduit: The Followers" (2026-12-28: "Can you save this as an artifact for our project?").
- **The facts are the game's own** (build `2026-11-17zi`): names, elements, classes, species, damage types and the element chart are read from the code into `data.json`; `build.py` stops when an attack, ability or Ultimate on the sheet is not named as in the code.
- **The words are the agent's:** the 33 lines of flavor and the short plain descriptions are not in the game, and not approved as lore.
- METAL's three are marked **Coming soon** (the test chamber only). QUILLSTONE and IGLOO SKATER have no ability in the code; HORNSHELL's, a recharge rule, is under its ECHO PULSE.
- The pictures are the followers' own 3D models, rendered by `design/cards/species/src/pose.js`.

To make it again after a change, from the repository's root: `node design/followers-sheet/data.js` (the facts from the code), `python3 design/followers-sheet/build.py` (the page), `node design/followers-sheet/pdf.js <file.pdf>` (the PDF; it lists any follower whose text comes within 14 px of the edge of its half page). A new follower needs its picture in `img/` and its words in `build.py`.
