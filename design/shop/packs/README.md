# The packs, and opening them

The owner, 2026-12-27: "Need to polish the card opening experience, card pack, booster packs"; then, of the three ways in `draft1/`: "Tear and flip, and put the foil packs in the shop". **Built** in `2026-11-17yo`: `js/packopen.js`, `docs/UI-STYLE.md` "A pack opened", `docs/CARD-SHOP.md` §5a.

- `bake.js` bakes the three foil packs (`packs.js`, 3D) and the card back (`back.html`) into `img/packs/`. Then `node tools/images.js`.
- `draft1/` is the playable draft page with the three ways to open: A TEAR AND FLIP (picked), B SPREAD ON THE TABLE, C HOLD TO CRACK (not picked; kept as history), each with one pack or a box of six. Its pictures, card faces and fonts are not kept here.
