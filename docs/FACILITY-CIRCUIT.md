# The Circuit: challengers across the facility (a proposal)

- **Status:** **Proposed** (the agent's, 2026-12-04, for the owner's choices). Nothing approved, nothing built. Every name, number and placement below is the agent's draft.
- **Owner:** User (creative direction); agent (proposal)
- **Last updated:** 2026-12-04
- **Branch/build context:** branch `claude/friendly-thompson-w581x0`, over main's build `2026-11-17fj`. The new card system it is written for, Instinct (`INSTINCT-BATTLES.md`), is designed and not built; it lives on branch `claude/zen-cerf-3m8mq5`.
- **Related docs:** `INSTINCT-BATTLES.md` (decks, energy, Instinct, packs of 8), `CARD-BATTLES.md` (the battles as built), `DEALT-CARDS.md`, `TUTORIAL.md` (the tutorial's steps), `CHESTS.md` (packs found in the world), `FACILITY.md`, `NEST.md`, `SEWER-QUEST.md`, `ELECTRIC-BREED.md` (the bosses), `TEST-CHAMBER.md`

## 1. Intent
The owner, 2026-12-04: **"I kind of want to make my game kind of like Yu-Gi-Oh! Battle City, where inside the facility you can go and battle different things to power up and earn packs and powerful cards. And I want to just make this part of the tutorial. So see if you can figure out a way to integrate this new understanding of the cards and fighting dynamics within the facility."**

**What it borrows is the feel, not the game:**
- the place itself is full of opponents to seek out;
- each one has a style of its own;
- every win grows your deck with packs and cards you cannot get any other way;
- the wins add up to a final.

Nothing of that show's names, characters or rules is used. Every name here is new and provisional.

## 2. The proposal (the agent's)

### 2.1 Challengers in the rooms
- **Placing them:** each wing of the facility has **a challenger**, standing in a fixed room. Each fights with **one style:** its archetype, which in Instinct is its element (`INSTINCT-BATTLES.md` §2.3a), for example VANGUARD (fire), HUNTER (ice), BLIGHT (toxic), CHANNELER (electric).
- **Starting a challenge:** walking up to one and tapping it starts a card battle against it. A challenger is not a creature wandering the room: it waits and is chosen on purpose.
- **Who they are: three ways, for the owner to choose (§5, question 1):**
  - **A. Creature champions.** The strongest creature of an area with an escort: an ant striker champion in the Arena, the bosses we already have (THE ANT QUEEN in the Nest, THE TOXIC ANT QUEEN in the Sewers, VOLTWYRM in The Circuitry). Fights as today's battles fight. Small to build. Little variety: ants, roly-polies and three bosses are all the game has.
  - **B. Rival squads.** A squad of follower forms on the other side, built round one style. For example the Cold Storage's frost squad: FROST MAW, RIMESTAR, IGLOO SKATER, all HUNTER. This is the closest to the idea: an opponent with a deck of its own, the way you have yours, and every form in the game can be someone's squad. It is the biggest build, because the other side needs followers that play cards. Who they are in the story is open, for example:
    - the facility's **training archive**: holographic squads from its old test runs, a lab running its own trials (the Test Chamber already makes any squad);
    - **rogue squads** that escaped the lab.
  - **C. Both.** Champions first: the tutorial and the early wings, built on what exists. Rival squads later, in the wings further out, once the other side can play cards.

### 2.2 What a win earns
- **The first win over a challenger:**
  - **a booster pack**, opened on the spot with the CARDS screen's reveal;
  - **its signature card**, a card of its style that no pack sells: the "powerful cards" of the owner's idea;
  - **a mark** on the Circuit, which counts toward the final.
- **A rematch:** a smaller reward, for example an energy card or shards, with a small chance of a pack. So the challengers are also where you go to power up.
- **Stronger challengers further out give more:** a SERIES 2 pack, and a rarer signature card.
- **Followers level up from the battle as they do now.** Instinct and energy reset after every battle (`INSTINCT-BATTLES.md` §2.21).

### 2.3 The final
- **The marks unlock it:** for example, with every wing's mark, a final opens in the **Test Chamber**, or at **the Crystal**.
- **The opponent:** the strongest challenger, or each of them again in a row.
- **The reward:** a one-of-a-kind card.

### 2.4 Losing
- **The agent's suggestion:** nothing is lost. You can try again at once; the challenger stays.
- **The other way, closer to the idea:** the winner takes a card. In a game where your deck is all you have, that is harsh.
- **The owner's choice** (§5, question 3).

### 2.5 The Circuit board
- A console shows every challenger: where it is, its style, what it gives, and whether you have beaten it. For example, beside the Security Room's camera sweep, or a new one in the Crystal Chamber.
- Challengers you have not found yet show as "?".
- The network panel's map could mark them too.

### 2.6 In the tutorial (§5, question 2)
Today's tutorial: find supplies → the junction → the module → repair → recruit → post two followers → defend the Crystal → evolve a follower → the class's gear and stages (camera sweep, flare, hunt in the arena, clone, upgrade, serum). The agent's suggestion, after the first evolution:
1. **The Crystal explains the Circuit** and gives you a **starter deck** (Instinct's battles are played from a deck: `INSTINCT-BATTLES.md` §2.1).
2. **YOUR FIRST CHALLENGE:** the Arena's champion, the easiest of all. As it plays, the tutorial's lines explain the hand, energy and Instinct.
3. **OPEN YOUR PACK:** the first win's pack, with the reveal.
4. **BUILD YOUR DECK:** the new card put into the deck on the CARDS screen.
5. **THE CIRCUIT BOARD:** look at the board. The tutorial ends pointing at the next challenger.

**HUNT IN THE ARENA** (defeat 3 creatures) could become the first challenge, so the tutorial grows by little.

### 2.7 A draft map of challengers (all the agent's; a sketch to react to)
| Where | Challenger (A or B) | Style | Order |
|---|---|---|---|
| Arena | Arena champion: an ant striker and its escort (A) | VANGUARD | 1, the tutorial's |
| Cold Storage | a frost squad (B) | HUNTER | 2 |
| Ant Nest | THE ANT QUEEN (A, the boss we have) | VANGUARD | 3 |
| Sewers | THE TOXIC ANT QUEEN (A, the boss we have) | BLIGHT | 4 |
| Observation Deck or Armory | a core squad (B) | BULWARK | 5 |
| The Circuitry | VOLTWYRM (A, the boss we have) | CHANNELER | 6 |
| Subway | a flux squad (B) | TRICKSTER | 7 |
| Test Chamber or the Crystal | the final | — | last |

The bosses already fight in their own real-time encounters (`CATALOG.md` §6). Making them card-battle challengers means their moves have to play in a card battle, which is part of the build.

## 3. How it fits the new card system
- **It is the source of a growing deck:** packs and signature cards are what Instinct's "a deck the player builds over time" (`INSTINCT-BATTLES.md` §2.1) needs.
- **Signature cards are tactic cards of the challenger's style:** an archetype's best cards are earned, not bought.
- **The starter deck** is what the tutorial hands over before the first challenge.
- **Packs in the shop and chests stay** as they are. The Circuit is a third way to get cards, and the only way to get the signature ones.

## 4. Build order (when approved)
- **Order of steps:**
  1. Challengers and rewards on today's battles: champions (A), the board, the first-win pack and the mark.
  2. The tutorial steps.
  3. Signature cards.
  4. The final.
  5. Rival squads (B), when the other side can play cards.
- **Instinct:** each step works with today's battles. When Instinct is built, the starter deck and the tactic cards come in.
- **Or wait for Instinct:** build nothing until it is built (the owner said of Instinct, 2026-12-04: "Keep planning, build nothing yet").

## 5. Open questions (for the owner)
1. **Who are the challengers?** Creature champions (A), rival squads of followers (B), or both (C).
2. **Where in the tutorial?** After the first evolution, in place of HUNT IN THE ARENA (the agent's suggestion); at the very start, as the way you learn to fight; or after the tutorial, as the game that follows it.
3. **What does a loss cost?** Nothing (the agent's suggestion), a card to the winner, or something smaller (shards, an energy card).
4. **The name:** "the Circuit" is the agent's, for the power network the facility already has.
5. **The final:** where, and against whom.
6. **When to build:** now, on today's battles, or after Instinct.

## 6. History
- 2026-12-04: the owner's idea; this proposal written.
