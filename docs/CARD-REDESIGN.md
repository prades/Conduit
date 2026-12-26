# The card redesign: brands, elements and species around the deck and the discard pile

**Status: Designed in part.** An interview with the owner, begun 2026-12-26: §1b is decided; the rest of the page is the agent's draft it was asked over. Nothing is built; every number is open. The base it stands on is built: `DECK-ECONOMY.md` (one deck, a hand of seven, limited energy, a discard pile, no SHUFFLE).

## 1. The ask (the owner, 2026-12-26)
"we're going to redo the cards, but at first I want to iron down some of the new types of mechanics [...] So one, there's the new brand feature. 2, there is the idea of redrawing cards, and from your graveyard, and also the fact that there's a limited amount of energy in your deck. So I want to explore some new features like recycling your cards, whether it be energy or tactic or otherwise cards, and also explore the brands a little bit further, and I want to redesign the cards around this concept. And do this under the framework of, or the understanding that each of these elements has and all these species have influence and work with the deck system and the discard."

**Already decided:** what recycles goes back by your pick, into the deck; reworked cards and new ones both; not only technicians recycle (`DECK-ECONOMY.md` §5). Each element's archetype (`DEALT-CARDS.md` §6.4.27). Each species' die (`DICE-SPECIES-KITS.md`). The robots play by the same rules (AGENTS.md).

## 1b. The interview (question boxes, 2026-12-26; the owner: "I'm pretty much on board with everything you said, but not everything. So if you want to interview me about the different parts, and I'll tell you what to keep and what to scrap")
**The moves**
- **REDRAW: kept, rare.** A few strong cards or creatures only.
- **BURN: gone for the rest of the battle**, back in the next. (Passed over: out of the collection.)
- **DUMP: both decks**, the enemy's and your own.
- **Burning the opponent's deck** (the owner's own addition: "I also want to be able to raw your opponents deck", asked which: "BURN it"): **any element**, one or two strong cards in each. (Passed over: Fire alone, the agent's pick; Fire and Toxic.)
- **No loops: a card that recycles or redraws is burned once used.**

**The elements**
| Element | Decided |
|---|---|
| FIRE | the owner's habit first: a fire card with a cost may be played for 1 less and is BURNED; one or two strong fire cards burn another card of the hand to hit harder |
| ELECTRIC | draws extra cards; its deck runs out sooner |
| CORE | some spent energy goes back into the deck (the agent's limit to test first: 1 a round) |
| FLUX | trades a card of the hand for any card of its own discard pile |
| ICE | sets one card aside, frozen, outside the hand's seven, to take back on a later turn |
| TOXIC | dumps the enemy's top cards, and its attacks grow with the enemy's discard pile |
| WATER | recycles many, at random |
| BLOSSOM | recycles a few, picked |
| GROUND | **digs for energy only**: a spent energy card back from the discard pile (passed over: the last card used) |
| ROCK | its attacks grow with its own discard pile; recycling shrinks it |

## 2. The agent's draft: three jobs that do not overlap
- **The element** says what happens to your cards (the strategy).
- **The brand** (`CARD-MAKERS.md`) says how the card itself behaves: one short trait printed on every card of that maker.
- **The species** is a habit of the creature's own, never on a card (the owner, 2026-12-24: species identity "without species-specific cards").

### 2.1 The moves (one word each)
| Word | What happens |
|---|---|
| RECYCLE | you pick cards in the discard pile; they are shuffled into the deck (the owner's rule) |
| REDRAW | you pick a card in the discard pile; it goes straight to your hand (stronger, so rarer) |
| BURN | the card is out for the whole battle; nothing brings it back |
| DUMP | cards go from the top of the deck to the discard pile |

**A guard against endless loops:** a card that recycles or redraws is burned once used.

**A second way to BURN, for FIRE cards, the owner's idea** (2026-12-26, said "Maybe", so not decided): "Another way to make [a fire] card would be like pay less energy to use it, and then it's gone forever." (The owner corrected the dictation the same day: "Fire card".) The agent's thoughts: it is the mirror of HONEYBANE's REFILL (pay 1 more, it comes back); it would stand beside FIRE's other habit, burning a card of the hand for a harder hit (§2.2), with GRUDGE HEAVY's OVERLOAD the other way to burn (same price, stronger). To watch: in a short fight the deck never empties, so losing the card costs nothing and the discount is free; 1 less at most, and a card that costs nothing gains nothing. **Open:** gone for the battle, or out of the collection for good.

### 2.2 Elements
| Element (archetype) | Habit | With your cards |
|---|---|---|
| FIRE (VANGUARD) | burns | BURN a card of your hand for a harder hit; or (the owner's idea) pay less for a fire card and it is BURNED |
| ELECTRIC (CHANNELER) | rushes | draws more; its deck runs out first |
| CORE (BULWARK) | saves | some of its spent energy goes back into the deck, not the pile |
| FLUX (TRICKSTER) | swaps | trade a card of your hand for one in the discard pile |
| ICE (HUNTER) | freezes | set one card aside, outside the hand's seven, for the right moment |
| TOXIC (BLIGHT) | rots | DUMPs the enemy's deck; stronger the fuller the enemy's discard pile |
| WATER (TIDE) | washes back | RECYCLE a lot at once, not of your choosing |
| BLOSSOM (WARDEN) | regrows | RECYCLE a few, of your choosing |
| GROUND (name open) | digs | REDRAW the card used last |
| ROCK (BREAKER) | piles up | stronger the fuller your own discard pile |

METAL and LIGHT have no followers yet: left out.

### 2.3 Brands
| Brand | Trait | The rule |
|---|---|---|
| GRUDGE HEAVY | OVERLOAD | play it as it is, or stronger and BURNED |
| MOTHERWALL | WARRANTY | if what it guarded took no damage this round, the card goes back into the deck |
| MOREWATT! | MULTIPACK | a second MOREWATT! card in one round costs 1 less |
| KELVIN+CROSS | REFUND | if the attack lands, 1 energy spent on it goes back into the deck |
| HONEYBANE | REFILL | pay 1 more and it goes back into the deck |
| ELSEWHERE | NEVER HERE | it can be played once from the discard pile, then is BURNED |
| OFFBRAND | KNOCKOFF | takes the trait of the last card you played; can never be recycled ("No receipt. No refunds.") |

### 2.4 Species
| Species | Habit |
|---|---|
| GOLEM | rebuilds: when it blocks a hit, 1 spent energy goes back into the deck |
| SPINE-LEG | sheds: discard a card of your hand and its attack hits harder |
| ELEMENTAL | is energy: energy of its own element it spends goes back into the deck, once a round |
| MOLLUSK | stores: keeps one card in its shell, outside the hand's seven |
| JELLY | soaks up: heals a little whenever you RECYCLE |
| DRONE | fetches: instead of attacking, it REDRAWs a card you pick |

## 3. To watch
- **Energy that comes back is the strongest thing here**: a deck of 25 lasts about 8 to 12 rounds today. Each of these must be measured before it is believed.
- ICE's and the MOLLUSK's setting aside overlap with each other and with the energy bank as storage (`DECK-ECONOMY.md` §5b, `?uniform` only).
- One card carries at most two new things: its element's effect and its brand's trait.
- Which maker makes which card was chosen by what the card does (`CARD-MAKERS.md` §2); a trait may move some.

## 4. The order proposed
The moves, the elements, the brands, the species, then the cards one element at a time, each approved by the owner before it is built.
