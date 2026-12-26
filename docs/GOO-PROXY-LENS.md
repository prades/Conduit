# GOO PROXY: the lens, and a DRONE

*2026-12-26, branch `claude/element-chart`.* GOO PROXY is FLUX's Technician (id `gooproxy`). **Status: implemented**; what was checked is in the changelog.

## 1. What the owner asked
- "you did a pretty good job on redesigning the dive pod. Take a stab at the Goo proxy."; "Check to see what types of species we need."
- Of nine drafts (`../design/evolutions/gooproxy/gooproxy-drafts.png`), by question box: **"GOO PROXY: 1, the Lens"**, **"GOO PROXY: DRONE"**.
- "Still work on the lens idea I want to look like it's refracting a crystal that can't be seen. It's like another dimension."
- "The first lens look didn't have the weird hovering fans or whatever on the side. Um, I don't think we need that [...] I feel like he needs to have a little bit more to him. To his character."
- Of four characters (`../design/evolutions/gooproxy/lens-character.png`): **"4"**, THE LITTLE ONES: "Yeah, I like number four. That one looks super cool."

## 2. The look (`design/evolutions/forms48.js`, No. 963; the frog, No. 853, kept as history)
- A black ring standing in the air, a thin violet line of light inside it. No fans.
- The ring is a **window on another place**: slow bands of violet goo, a floor and a sky of hexagons running off to nowhere.
- In it, the ball of goo with its thin diamond eye, inside a **crystal that is never drawn**. Each ray of light is followed into it, off its inner faces and out (a small program on the graphics card), so it is seen only by how it cuts up and moves what lies behind it.
- **Three small windows** float with it, the same eye in each: they look where it looks.

## 3. Its motions (the agent's, provisional; `view3d/attacks_flux.js`)
It is a hard ring now, so it no longer squashes. At rest it hovers and looks about. Its hit: it draws back, then swings its window at the enemy, its little ones flung forward. PHASE SWAP: it comes spinning out of nothing. PROXY SWARM: it leans back and tips forward; each copy is its one lens with the ring in violet goo, without the little ones, so the real one stands out in black. Its attacks' rules and effects are unchanged.

## 4. A DRONE (it was a JELLY; `js/cards.js`, `js/dicecore.js`)
- **Why:** DRONE had the fewest forms. Of the thirty that followers evolve into: GOLEM 7, MOLLUSK 6, SPINE-LEGGED 5, ELEMENTAL 5, DRONE 4 (was 3), JELLY 3 (was 4). Still missing by class: a DRONE Brawler, a JELLY Mage, an ELEMENTAL Technician.
- **What it changes, by DRONE's rules as they are:** the twelve-sided die and its faces (`DICE-SPECIES-KITS.md`); weak to **Crushing** and Elemental (it was Slashing and Elemental), resisting **Piercing** and Projectile (it was Crushing and Projectile); no Instinct tick for being pushed about (JELLY's); DRONE's species cards fit it and JELLY's do not (a saved one is taken off it, back to the collection).
- Its lean stays 0. A robot's GOO PROXY (the FLUX CARRIER's, the Underground's) reads the same tables, so it changes too.

## 5. Open
Its speed on a real iPad (its attack cards' new pictures: PHASE SWAP's in build `2026-11-17wt`, PHASE FIELD's in `2026-11-17wx`, `ATTACK-CARD-ART.md`) (`OPEN-QUESTIONS.md`).
