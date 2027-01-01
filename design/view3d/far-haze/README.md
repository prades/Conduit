# The far haze: set aside, not in the game

The owner, 2027-01-01: "Sometimes when I'm walking around the map it I can see through the map incredible distances and I feel like all that processing power could be used to hide the fact"; then "If blur is an option don't exclude it"; then, while it was being built: **"It's no big deal."** So it was set aside. Nothing of it is in the game's code.

What was tried (the agent's, every number provisional): walking the map, the picture stays sharp within 9 tiles of where the camera looks, then blurs and goes dark, and by 17 tiles nothing shows; what stands wholly past that is not drawn. Zoomed out, the ring reaches a little farther.

What was found:
- On an iPad-sized screen (1180 x 820) the view reaches about 11 tiles at the normal zoom and about 19 zoomed all the way out: not far. The long views are on a wide screen zoomed out (`wide-screen-before.png`): most of the Main Hallway and the rooms round it at once.
- With the haze (`wide-screen-haze.png`, `ipad-zoomed-out-haze.png`) the far rooms are hidden. The saving was small: about 900 draws to 780 on a wide screen zoomed out, next to none on an iPad.
- Unfinished: with far things left out, a few points of the picture still differed from the picture with everything drawn (6 of 1536 in the test), cause not found. `farhaze-test.js` is its suite as it stood (3 of 6 checks failing); `far-haze.patch` is the change to `view3d/core.js` and `view3d/gameview.js`; `walk.js` takes the pictures.

To pick it up again: apply the patch, `node tools/view3d.js`, and find the six points first.
