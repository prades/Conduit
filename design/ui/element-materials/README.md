# Each element's own dynamic, on the screen: drafts (2027-01-01)

The owner: "Each of the dynamics that is specific to each element should have a sleek incorporations with the UI". In the game: `4-freeze.jpg` since build `2027-01-01x` (`docs/CARD-REDESIGN.md` §6.5a), and the second drafts of the other ten, `6` to `9`, since `2027-01-01y` (`docs/UI-STYLE.md`, each element on the battle screen; `10-in-the-game.jpg`, real screens). The rest is **Proposed**.

- `1-cards-fill-up.jpg`: the real card of each element whose worth grows with a number the battle already keeps, its picture filling with the element's own material behind the product, and what it is worth now.
- `2-where-it-lives.jpg`: three places on the same real battle: A in the card, B a gauge on a creature's open card, C a row over the hand.
- `3-the-moments.mp4`: what is seen as each element does its thing (BURN, DUMP, RECYCLE, DRAW, ON ICE, SAVE, TRADE, PUT BACK, DIG, PILE UP, FORGE).
- `4-freeze.jpg`: an ICE creature freezing a card of your hand: the slot grows out of the ICE energy in the bank that holds it (the owner's idea; built, `js/freeze.js`). `bake-ice.js` bakes its block of ice, `img/fx/iceblock.png`.
- `5-freeze-in-the-game.jpg`: the same as built, from the real battle screen (build `2027-01-01x`).
- `6-the-other-ten.jpg`: **the second drafts** (the owner, of the first: "On those definitely need a little bit more work"), in the way of FREEZE: how each of the other ten elements earns its energy, shown where it happens on the real battle screen. A tag on the creature's tile, and a change on the screen: FIRE's BURN tab on the cards it can burn, slime over the enemy's discard pile (TOXIC), water or stone in yours (WATER, ROCK), a live wire to a SOAKED enemy (ELECTRIC), nails in a SLOWED one (METAL), a shield (CORE), a hole where a creature will land (FLUX), flowers on a health bar (BLOOM), cracked ground (GROUND). Proposed.
- `7-your-hand.jpg`, `8-it-pays.jpg`, `9-on-the-field.jpg`: whole screens of the same, in the hand, as it pays, on the field. `the-other-ten.js` drew them over the running game (it needs the agent's own opener of a battle, not in the project).
- `10-in-the-game.jpg`: the ten as built, from the real battle screen (build `2027-01-01y`). `bake-piles.js` bakes what fills the piles, `img/fx/pile-*.png`.
- `materials.js` draws the eleven materials and the gauge; `moments.js` the eleven moments, over a card's picture (it reads `materials.js`).

The materials, the numbers shown (examples) and the words are the agent's. The rules are `docs/CARD-REDESIGN.md` §6, unchanged.
