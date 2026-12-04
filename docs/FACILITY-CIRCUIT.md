# The Circuit: challengers across the facility (a proposal)

- **Status:** **Proposed, in part approved** (2026-12-04). **Approved:** the challengers are robots that send out creatures (§2.1). The rest is the agent's draft for the owner's choices. Nothing built. Every name, number and placement not quoted from the owner is the agent's.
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

### 2.1 The challengers are robots (the owner's, 2026-12-04)
The owner: **"I'm guessing there's going to be different types of robots, and that will stand alone without any creatures. And whenever you challenge them, either 2 or 3 creatures will pop out, or maybe just 1 creature, and the player battles that player."**
- **Robots of different types**, each standing **alone** in its room, with no creatures round it.
- **Challenged, a robot sends out its creatures: 1, 2 or 3.**
- **You battle that robot as a player:** your squad against its creatures. It plays them as you play yours.
- *The agent's suggestion: each type of robot fights in one style, its archetype (`INSTINCT-BATTLES.md` §2.3a: VANGUARD fire, HUNTER ice, BLIGHT toxic, CHANNELER electric, BULWARK core, TRICKSTER flux, TIDE water), so a robot's look tells you what it plays. Its look is to be designed with the owner.*
- *Superseded by the owner's direction: the agent's three options of the same day (A creature champions, B rival squads, C both).*
- **Open (§5):** what its creatures are (follower forms like yours, the wild creatures, or both); whether the robot takes a turn of its own as your cube does; how it walks up to you or waits.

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
2. **YOUR FIRST CHALLENGE:** the Arena's robot, the easiest of all, sending out 1 creature. As it plays, the tutorial's lines explain the hand, energy and Instinct.
3. **OPEN YOUR PACK:** the first win's pack, with the reveal.
4. **BUILD YOUR DECK:** the new card put into the deck on the CARDS screen.
5. **THE CIRCUIT BOARD:** look at the board. The tutorial ends pointing at the next challenger.

**HUNT IN THE ARENA** (defeat 3 creatures) could become the first challenge, so the tutorial grows by little.

### 2.7 A draft map of challengers (all the agent's; a sketch to react to)
| Where | Robot's style | Creatures it sends out | Order |
|---|---|---|---|
| Arena | VANGUARD (fire) | 1 | 1, the tutorial's |
| Cold Storage | HUNTER (ice) | 2 | 2 |
| Observation Deck or Armory | BULWARK (core) | 2 | 3 |
| Sewers | BLIGHT (toxic) | 2 | 4 |
| The Circuitry | CHANNELER (electric) | 3 | 5 |
| Subway | TRICKSTER (flux) | 3 | 6 |
| Lab ground floor or Lounge | TIDE (water) | 3 | 7 |
| Test Chamber or the Crystal | the final | 3 | last |

The bosses (THE ANT QUEEN, THE TOXIC ANT QUEEN, VOLTWYRM) stay their own encounters; whether one also counts toward the Circuit is open.

## 3. How it fits the new card system
- **It is the source of a growing deck:** packs and signature cards are what Instinct's "a deck the player builds over time" (`INSTINCT-BATTLES.md` §2.1) needs.
- **Signature cards are tactic cards of the challenger's style:** an archetype's best cards are earned, not bought.
- **The starter deck** is what the tutorial hands over before the first challenge.
- **Packs in the shop and chests stay** as they are. The Circuit is a third way to get cards, and the only way to get the signature ones.

## 4. Build order (when approved)
- **Order of steps:**
  1. The robots and their creatures on today's battles: a robot challenged, its creatures sent out, the battle, the first-win pack and the mark, the board.
  2. The tutorial steps.
  3. Signature cards.
  4. The final.
  5. The robots' own looks and their own turn (if they take one).
- **Instinct:** each step works with today's battles. When Instinct is built, the starter deck and the tactic cards come in.
- **Or wait for Instinct:** build nothing until it is built (the owner said of Instinct, 2026-12-04: "Keep planning, build nothing yet").

## 5. Open questions (for the owner)
1. ~~**Who are the challengers?**~~ *Answered 2026-12-04: robots of different types that send out 1 to 3 creatures (§2.1).* Still open: **what those creatures are** (follower forms like yours, the wild creatures, or both), and **whether the robot takes a turn of its own**, as your cube does.
2. **Where in the tutorial?** After the first evolution, in place of HUNT IN THE ARENA (the agent's suggestion); at the very start, as the way you learn to fight; or after the tutorial, as the game that follows it.
3. **What does a loss cost?** Nothing (the agent's suggestion), a card to the winner, or something smaller (shards, an energy card).
4. **The name:** "the Circuit" is the agent's, for the power network the facility already has.
5. **The final:** where, and against whom.
6. **When to build:** now, on today's battles, or after Instinct.

## 6. History
- 2026-12-04: the owner's idea; this proposal written; the owner's direction: robots that send out 1 to 3 creatures (§2.1).
