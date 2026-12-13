# The corporate headquarters

Status: **Decided in part** (the owner, 2026-12-12 and 2026-12-13). Drafts made (§4, the agent's, for approval). Nothing built.

## 1. The ask
- The owner, 2026-12-12: "The arena is scrapped for a large corporate campus."
- The owner, 2026-12-13: "I want the facility to look like some official institute's headquarters. I'd like to have a nice corporate plaza garden, and the inside needs to be tidied up for that sort of affair. There are things strewn about in the main hallway, and they need to be sharply organized for a headquarters that specializes in gaming and sports. And trading card and franchising."

## 2. Decided (question boxes, 2026-12-13)
- **The feel: "Sleek tech HQ"**: glass, white and light wood, clean lines, big logo walls, as on a games company's campus.
- **The name and logo: "Decide later"**: a plain placeholder logo for now.
- **The Main Hallway: "Showcase gallery"**: display cases and screens lined neatly along both walls, nothing in the middle. In them: **card displays** (framed rare cards and booster packs), **follower statues** (small statues of the followers' forms) and **screens** (matches and rankings).
- **The scope: "Whole floor"**: every area of the hexagon floor is restyled to the sleek HQ look: the Server Room, the Card Shop, the Lounge, the Experiment Lab and the Crystal's area.
- **The plaza garden replaces the arena** and has a **fountain**, **lawns and trees** (trimmed lawns, hedges, trees in neat beds), and **benches and paths**.
- **Drafts first**: concept pictures of the new look, made from the game's own 3D models, are approved before anything is built.

## 3. Open
- **How the plaza connects to Cold Storage and the Underground.** Today both are reached from the arena. The owner skipped the question, so nothing is decided.
- **The name and logo.**
- **Whether trophies are shown.** Not chosen for the gallery.
- **What happens to the arena's battles, its objects and the tests set in it.**
- **Everything in the drafts.**

## 4. Drafts (2026-12-13; *the agent's draft*, for the owner to approve; nothing in the game)
Concept pictures made from the game itself: the players' game (`game.html?engine=3d&battles=cards&instinct&tutorial=skip`) in Chromium at 1024×768 (deviceScaleFactor 2), its own 3D view, light and models, at the game's follow camera (zoom 1, the player in the middle) and one wide shot per place. The 2D drawn over the picture (HUD, bars, names) is hidden in every picture, today's too. Branch `claude/start-game-project-HSh7Z` after `2026-11-17kq`.
- **How they are made:** `node design/hq/shots.js [take ...]` serves a copy of `dist/view3d.js` with the draft pieces spliced in and the take's layout applied to the map's records before the view builds (nothing on disk changes, no game code changed). The new pieces are `design/hq/_hqdraft.js` (DRAFT; simple low-poly models in the props' kit: glass cases, wall screens and screen stands, plinths with bronze statues made from the followers' own form models, card display walls with the game's attack card art, a logo wall with a placeholder hexagon logo, glass display tables, benches, planters, hedges, trees, a fountain, a reflecting pool, garden lights, the plaza's ground). It is kept out of `design/props/models/` on purpose: every file there is built into `dist/view3d.js` and baked, so it would change the game at the next stamp.
- **The whole floor in every draft:** the floor near-white (`#f6f8f9` / `#e6ecee`), the walls' base band light wood (`#cfa77a`), the cyan light kept; the vending machines, coolers, bins and pot plants taken out everywhere on the floor. Everything else on the floor is as it is today (the pools and cascades, the Lounge's sofas, the Server Room, the stairs).

| Picture | What it shows |
|---|---|
| `design/hq/1-main-hallway-today.jpg`, `-wide.jpg` | **The Main Hallway today**, for comparison: vending machines, coolers, bins and plants along both sides. |
| `design/hq/2a-hallway-gallery-cases-screens.jpg`, `-wide.jpg` | **Take A**: glass display cases (a framed card, booster packs, or a small bronze statue inside, lit from above) alternating with screens (a match: two forms and their bars; rankings: rows of forms and bars, no names), on the north wall over a light-wood ledge and on the south side as two-faced screens on stands; the middle clear. |
| `design/hq/2b-hallway-gallery-plinths-cardwalls.jpg`, `-wide.jpg` | **Take B**: low white plinths with bronze follower statues between tall light-wood card display walls (framed rare cards in rows, each lit): flat on the north wall, standing out from the south wall as fins with cards on both faces; the middle clear. |
| `design/hq/3-card-shop-sleek.jpg`, `-wide.jpg` | **The Card Shop** restyled (chosen over the Lounge, a narrow strip of sofas): its wall shelves kept; the islands, boxes and cut-outs taken out; a light-wood logo wall with the placeholder logo on its north wall, two statues on plinths before it, three glass display tables with cards under the glass, a screen stand. |
| `design/hq/4a-plaza-formal.jpg`, `-wide.jpg` | **Plaza A, formal and symmetrical**: the fountain in a round paved plaza in the middle with benches round it, paths radiating (the four axes and four diagonals), clipped hedges framing the lawns, trees in pairs in stone beds, garden lights, a promenade along the building with the logo wall and planters. |
| `design/hq/4b-plaza-reflecting-pool.jpg`, `-wide.jpg` | **Plaza B, modern**: a long reflecting pool with low jets in a paved band, a striped mown lawn, two straight lines of trees, benches facing the pool, the fountain at the pool's east head, a hedge along the south edge, the same promenade and logo wall. |
| `design/hq/5-contact-sheet.jpg` | All of them, small, labelled. |

- **In the plaza drafts** the arena's rock walls are drawn as the building's walls, and everything of the arena (the truck, the tanks, the floodlights, the barriers, the flasks, the rubble, the floor's marks) is left out, as are the catwalks and the spur. Its doorways are where they are today (the steps up to the Main Hallway, the Cold Storage door, the way down to the Underground, the Armory): how they should look and connect is open (§3).
- **For the owner to choose:** gallery A or B (or a mix); the plaza A or B; the floor's colours (near-white, light-wood base band) and whether the floor becomes light wood anywhere; the statues' material (bronze here) and which followers; what the screens show; the logo wall's places (the shop, the plaza front); whether the catwalks go with the arena; the Lounge (untouched here).

## 5. The owner on the drafts (2026-12-13, question boxes)
- **The floor's look: "Yes, as drafted"**: near-white floor, a light-wood band at the base of the walls; the vending machines, coolers, bins and pot plants taken out. **Approved.**
- **The Card Shop: "Approve"**: its shelves kept; the islands, boxes and cut-outs taken out; a logo wall, two statues on plinths, three glass display tables, a screen stand. **Approved.**
- **The Main Hallway gallery: neither take.** "Think larger displays… look at actual campuses and take real notes."
- **The plaza garden: neither layout.** "Taller features, I should feel small, and no I don't like either. Look at real campus."
- So round 2 of the gallery and the plaza starts from notes on real headquarters and campuses (§6), with larger displays and tall features at the player's scale.
