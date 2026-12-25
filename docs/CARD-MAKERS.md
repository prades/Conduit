# Card makers: rival companies behind the cards

- **Status: Proposed** (2026-12-25). A look drafted for the owner; nothing is built, no rule changes, no maker, name or slogan approved.
- **Branch:** `claude/friendly-thompson-w581x0`, over main's `2026-11-17uj`.
- **Pictures:** `../design/cards/makers/` (`1-seven-makers.jpg`, `2-in-the-hand.jpg` today against the draft, `3-in-a-battle.jpg`, and `card-makers.html`, each card to tilt with a finger). Sources in its `src/`.
- **Related:** `CARD-READABILITY.md` (the one card face and its reading order), `UI-STYLE.md`, `CARD-SHOP.md`, `FACILITY-CIRCUIT.md` §0 (the Underground).

## 1. The ask (the owner, 2026-12-25)
"I want to make the cards look super cool now. [...] can we try to think about a new design that looks futuristic, commercialized? [...] I like the Borderlands idea where they have like different suppliers, different manufacturers for their different guns. Bungie did the same thing".

## 2. The draft (all the agent's, to approve, change or cut)
**A card is a product, and a company made it.** Each maker has its own card shape, material, lettering, logo and slogan, and the picture is the thing it sells. The maker follows from **what the card does**, so the shape tells you the job before you read.

| Maker | Its job | Elements it mostly covers | Slogan | The look | Drawn on |
|---|---|---|---|---|---|
| **GRUDGE HEAVY** | hits hard | fire, ground | "Built angry." | worn orange steel, bolts, stencil | BREAKTHROUGH |
| **MOTHERWALL** | guards | core | "Stay behind us." | thick white ceramic, round corners | SHIELD WALL |
| **MOREWATT!** | powers up | electric | "You will never need this much." | foil, ink, a sticker | CAPACITOR |
| **KELVIN+CROSS** | aims | ice | "One shot. Billed accordingly." | black metal, one cut, hairlines | MARK |
| **HONEYBANE** | poisons and heals | toxic, blossom | "The cure is sold separately." | gold, glass, an apothecary's label | CONTAGION |
| **ELSEWHERE** | moves things | flux, water | "You were never here." | the card split and slipped sideways | SWAP |
| **OFFBRAND** | cheats | the banned Underground cards | "No receipt. No refunds." | another maker's card, scratched out, on cardboard and tape | SURE THING |

**What never moves:** the cost gem, the card type's tag and its colour, the element, the name, who plays it and at what, the effect, the rarity. The words and numbers are the game's own (`tacticFaceModel`).

**Names:** seven made up for this. A quick web search of the five least ordinary (Motherwall, Honeybane, Morewatt, Kelvin Cross, Grudge Heavy) found no company or game using them; ELSEWHERE and OFFBRAND, ordinary words, were not searched. It is not a trademark check.

## 3. Open (for the owner)
1. Which makers stay, and their names and slogans.
2. The maker by what the card does (drafted), or by element, or by class.
3. Which cards get a maker: the tactic cards only, or the equip cards, energy cards and packs too. The followers' own attack cards are drafted as untouched: a creature's attack is not a product.
4. A picture for each card (about 100 tactic cards) or a few products for each maker with the card's symbol.
5. Whether a maker ever means anything in the rules (say, several cards of one maker in a deck). Not proposed; the draft is a look only.
6. Rarity: the same six bars, or the material getting better with it.

## 4. For the builder, if approved
- The frames use masks, noise filters and blend modes, fine for a draft and too slow to draw live in a hand on an old iPad: bake each maker's frame and each product to a picture, and lay the words over it (`js/cardface.js` `cardFaceHTML` is the one place every card is drawn).
- Seen in a real battle's hand in Chromium at 1180 x 820 and 1024 x 768 by swapping the six drafted cards in. **Not seen on an iPad.** Long names (SHOULDER TO SHOULDER) and four-line effects are not tried in any maker's face.
- The fonts in `src/fonts/` come from Google Fonts; check each one's licence file before any goes into the game.
