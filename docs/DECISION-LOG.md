# Conduit — Decision Log

This is the index for significant approved design and technical decisions. Detailed feature rules belong in their canonical feature documents; this log records the decision and points to the source.

## How to use this log
- Add an entry when a decision materially changes gameplay, balance, progression, architecture, persistence, or content direction.
- Record the user's intent and rationale, not just the final numeric value.
- Link the canonical feature document and changelog entry.
- Mark replaced decisions **Superseded**; do not silently erase historical reasoning.
- Unapproved ideas belong in the relevant proposal/open-question section, not as approved decisions.
- Use the [Decision Record Template](FEATURE-SPEC-TEMPLATE.md#decision-record-template).

## Decisions

### 2027-01-02 — THE GEAR MERCHANT, an octopus that is a children's ride
- **The owner:** "I've got an idea for another character. This is the character that is the merchant and the dealer of the equipment cards and I was thinking an octopus I was thinking maybe one of those child rides that are in the front of like shopping centers and inside of malls and it like has like four seats in it and it's a octopus in it circles around and keeps his head still that's gonna be the character he's gonna have his own spot in the underground".
- **Decided:** he deals the equip cards (GEAR); an octopus, a coin ride of a shopping mall's front, four seats that circle while his head stays still; a spot of his own in The Underground.
- **By question box, the same day:** "He sells the ones you left" (GEAR passed over at a sponsor's pick, until now "Gone for this save", turns up in his seats for shards; the challenges stay the main way, and no shop sells any other; passed over: handing out the picks, selling any gear, trading); "Worn-out mall ride" (faded chipped paint, rust at the bolts, a coin box with an old price, half the bulbs dead, still smiling; passed over: brand new, patched with sewer junk); "Creepy calm" (never blinks, never moves, speaks softly and watches you, his ride music cheerful; passed over: a cheery recording, a tired old pro, dizzy and sweet); his place: "Have him fill out a room between entrance hall and no refunds" (the agent reads it as the West Hall, `sd_west_hall`).
- **Supersedes, once built:** "Gone for this save" (2026-12-29) for the gear you leave at a pick: gone from the sponsor, for sale with him.
- **Open:** his words, his music.
- **Drafts:** three bodies, moving (`../design/robots/octopus-drafts.jpg`, `octopus-drafts.js`, `render-octopus.js`): A THE CLASSIC (purple, on a post, teacup seats at his arms' ends), B THE BIG TOP (red, under a striped canopy, the seats hung), C THE PUDDLE (teal, all head, little boats). **The owner's pick: "B"**, THE BIG TOP.
- **His shop, by question box** (2027-01-02): his name **LOST PROPERTY** ("He keeps what people leave behind"; passed over: ONE MORE RIDE, PLEASE REMAIN SEATED, 25 CENTS); "See it, buy it" (the four pieces riding past are face up, a tap swings that seat round to you, you pay in shards; passed over: a coin for a random seat); "Normal value" (the plain shop value; passed over: double, dearer each time); "After each battle" (four new ones out of everything you have left behind; fewer than four, seats ride empty).
- **"His look needs polish"** (the owner, 2027-01-02, of body B): redrawn (`../design/props/models/lostproperty.js`, `../design/robots/lostproperty.jpg`): a sack of a head over a narrow face, lids half down over gold eyes with a bar for a pupil, two-tone arms with suckers that grip their seats, ride seats with a star, each piece of gear with a luggage tag, his name round the roof's band. The owner's yes waited for.
- **Parked** (the owner, 2027-01-02, of the polished look: "I'm not tremendous fan of the octopus. I'm not thinking about pushing it."): not to be built. GEAR you leave at a pick stays "Gone for this save". The drafts are kept as history.
- **Status:** Superseded; nothing of him is in the game.

### 2027-01-02 — NO REFUNDS: a card trade, two fights for a prize, an introduction to the sponsors, and who he is
- **The card trade** (the owner picked "D" of four games, then, by question box): you put in a card you do not want and get a surprise one. "Close, with a jackpot" (usually worth about the same, now and then much better, sometimes a dud); "Pick 1 of 3" (three face-down cards, you tap one, then the other two are turned over); "Once after each battle"; "No, it's final".
- **Two fights for a prize** (the owner: "Make it to where you can farm him basically he prompt you with giving him a show and basically you battle the two players that are next to him and however, many times you get the sponsorship thing unlocked if it's up to four, then you'll get a prize at the end"): he asks, you fight BRAK (his room) and then SIR SALVAGE (the room next to it); what you unlock counts up to four; the prize "Pick 1 of 3, better per star"; lost part way, "Show over, stars still pay"; as often as you like. Asked what the four are: "No check latest session work". **The agent's reading, to confirm:** TEAMWORK's bonuses (`CARD-REDESIGN.md` §5.1, designed the same day in another session), each one that goes off a star: a company's 2nd and 4th card in each of two fights is four. **Its name is open:** "It's not called give them a show dude come on".
- **An introduction** (the owner: "The plan is to make him have an introduction video to the different sponsors and the equipment cards and in the different place styles of each brand"): he presents each sponsor, its GEAR and how the brand plays.
- **Who he is** (the owner: "He's got like a rich guy with a lot of money type of sleaze"; "Car sales man vibes"). His look is the polished original (the entry below: "we'll keep that character now").
- **His hands and his sly face** (the owner, 2027-01-02, of three of the scenes, each hand circled and the SLY face crossed out: "No to these"): every hand that holds something redrawn with one big thumb across the front and three fingertips round the far side (`../design/robots/norefunds/mascot-hands.jpg`, a draft); the SLY face dropped. In gold and cash for his introduction: `studio/sales.js`.
- **Two relaxing scenes crossed out** (the owner, the same day, on the picture of them): the hammock and the pool float are dropped; the headphones one was left unmarked and stays.
- **His voice** (the owner: "Plot out some voices"): six drafts of one pitch sent (`studio/voices.py`, synthetic, nobody's own). **Dropped** (the owner, 2027-01-02: "I don't like any of the voices if you can't synthesize anything but computer voices [...] then I'd say we just drop it"): he has no voice; his introduction is words, pictures and his song.
- **Voice 1, THE CLOSER, and narration in his videos** (the owner, later the same day: "You can go with the first voice you sent me I'd like narration in these videos"): supersedes the line before. His introduction to the sponsors, THE COMMERCIAL, is built (`../js/norefundsfilm.js`, `../voice/`, `../design/robots/norefunds/studio/narrate.py`): an opening, the six sponsors each in its own colours with three of its own GEAR cards acting out how it plays, then how a sponsor works; the first time you use him and again from his SPONSORS button. Every line and timing the agent's, provisional. Implemented on the branch `claude/element-chart`, `tests/norefunds.js`; not in the players' game.
- **That commercial rejected** (the owner, of the 48 s version: the least effort put into anything so far): a still picture of him beside three cards, six times over. Remade as a cartoon, one sponsor first, GRUDGE HEAVY (`../design/robots/norefunds/commercial/`, 19 s): a car lot at sunset, him moving and talking in time with his voice, the sign falling on a car, three real battles from the game, a card on fire, "Don't ask." The owner's yes waited for before the other five; `../js/norefundsfilm.js` as it is does not ship. Every line and gag the agent's, provisional.
- **His commercials: only his face, and he is a soda machine** (the owner, 2027-01-02, of GRUDGE HEAVY's cartoon: "do just his face. He's no a cards salesman, he's a soda machine using those slogans"). So: no hands drawn in his commercials; he is the RE-FRESH machine, his face on its screen; he sells RE-FRESH, the slogans kept ("Hits hard. Hits harder. Hits people who already said sorry."). The sponsors' cards are not what he sells. Remade that way (`../design/robots/norefunds/commercial/refresh.js`, 19 s), waiting for the owner. Open: whether the sponsors still get an introduction from him at all. "One previous owner." taken out (the owner: "weird"); in its place a SOUR BELLY that oozes and melts its straw, "You wanna know what's in it?", then "Don't ask." (the agent's line).
- **His commercials in 3D, on a beach** (the owner, 2027-01-02, of RE-FRESH: "that's the energy but I need it to be a lot more polished and maybe we'll experiment with [...] the 3-D version"; then, over the first 3D pictures, the parked cars and the inflatable tube man crossed out: "Beach vibes"). An experiment: the machine, the cans and the man himself as models (Blender), a solid head behind the machine's glass, at sunset on the sand with palms, a surfboard and the sea (`../design/robots/norefunds/commercial/3d/`). Not approved yet; nothing in the game.
- **His commercials in 2D, in the manner of the 90s' hand-drawn animated films** (the owner, 2027-01-02: asked whether a Disney style would be refused, then "2d 90s"): the manner only, no character, mark or song of another company. First draft, two stills: inked lines that swell, flat paint in two tones, a painted beach, heavy lids, a crooked smirk, one gold tooth (`../design/robots/norefunds/commercial/2d90s/`). The gold tooth, the green eyes and the lock over his band are the agent's. Waiting for the owner. The owner of it: "That looked like a raccoon"; the agent took it as a fault and was corrected: "No, I wanted you to make a racoon with that art style".
- **"Street fighter art"** (the owner, 2027-01-02): him as a 90s arcade fighter's poster, the manner only: heavy brushed black, hard planes, shut teeth, spiked hair, ink splashes; and a shot laid out as a fight screen, NO REFUNDS against YOUR WALLET (`../design/robots/norefunds/commercial/fighter/`). A draft, waiting for the owner.
- **A raccoon in that art style** (the owner, 2027-01-02: "I wanted you to make a racoon with that art style"): a raccoon drawn as the arcade fighter's poster and on the machine's screen in the fight shot (`../design/robots/norefunds/commercial/raccoon/`): black mask, ringed tail, fangs, one gold tooth, a crest of fur, his yellow and pink band. Whether the raccoon takes the man's place as NO REFUNDS' face is the owner's to say; the man was the approved look ("we'll keep that character now", the same day, earlier).
- **Every voice asked for** (the owner, 2027-01-02: "Give me all the voices that you can do"): all 54 of the voice tool's voices saying one line, numbered, as one video (`../design/robots/norefunds/studio/allvoices.py`). His voice stays voice 1, THE CLOSER, until the owner picks another. The owner, the same day: "40 is a good voice" (the sampler's 40, the voice tool's `zm_yunyang`) and "I also like onyx" (its 7, `am_onyx`): the commercial's lines acted in each and in the two blended, to choose between (`../design/robots/norefunds/studio/twovoices.py`). Not chosen yet. Of one of them (taken as voice 40 in the commercial): "Speaks a little bit too fast to understand him, but I think that's a good one": his lines a fifth slower, the fine print too. Then: "Find out some sort of vibe thing he could say that is something it's not confusing": eight short plain lines recorded slow to pick from, the agent's suggestions, none decided (`../design/robots/norefunds/studio/vibelines.py`). None took: "No if the slogans click for me, more dry": eight dry, deadpan lines the same way (`../design/robots/norefunds/studio/drylines.py`), the agent's, none decided.
- **The raccoon, gritty and half turned** (the owner, 2027-01-02: "keep working on that street fighter racoon I want it real gritty with those [...] half tone"; of the 3D clip of the man: "No to the video", "Maybe if it was a Raccoon but let's figure him out"; "You keep giving me like a straight on picture. I want to be more of a profile view, but not for full profile like a half profile"): halftone dots behind him and in his shadows, rough ink, scratches and specks of a worn print, a magenta print out of register; a scar, a torn ear and a chipped fang (the agent's); then the same half turned, his snout leading and his eyes on you (`../design/robots/norefunds/commercial/raccoon/gritty.jpg`, `rac2.js`, `rac3.js`). Then "Give me 10 poses": ten of him on one sheet, no hands in any (`../design/robots/norefunds/commercial/raccoon/poses.jpg`, `poses.js`). Of the ten: poses 2, 4 and 7 circled, "These look good", and "Upside down is good too" (pose 3). The raccoon is being worked out; nothing of him in the game.
- **The NO REFUNDS raccoon, by interview** (the owner, 2027-01-02: "Let's continue to refine the look and maybe make [...] few cartoon cuts of him oozing his personal style and if you need interview me go ahead"; the answers by question box): **who he is: "Smooth hustler"** (calm, dry, sure of himself; half-shut eyes, a slow smirk); **his style: "Headband and jacket", "Toothpick in his mouth", "Shades pushed up"** (the gold chain not picked); **where his cuts happen: "Poster backgrounds"**; **his moves: all four**, "Slow turn and smirk", "Bites a can open", "Tail tosses a can", "Hangs down and winks". Drawn so: his look with the toothpick and the shades (`../design/robots/norefunds/commercial/raccoon/look.jpg`), and a first 13 second cartoon of the four cuts ending on his logo, his own song under it and his name said once in voice 40 (`cuts.js`, `rig.js`, `snd.py`; frames of it `cuts.jpg`). The shades' shape, the sounds and the timing are the agent's. No hands in any of it. Not in the game.
- **The NO REFUNDS raccoon, judged and redrawn** (the owner, 2027-01-02: "refine that look more have it analyzed and re-analyzed by audiences that will judge it based on it, iconic and authenticity"): three panels of reviewers playing three audiences (a character designer, a fan of 90s arcade poster art, players with a brand designer) scored him on iconic and authentic, and he was redrawn after each (`../design/robots/norefunds/commercial/raccoon/mkrig2.py`, `rig2.js`, `look3.js`; before and after `judged.jpg`, off his poster and as black shapes `judged-clean.jpg`). The first look about 4 to 5 out of 10 ("raccoon or wolf? why is he wearing a crown?"), the third about 7. **Changed, all the agent's on the panels' word and not yet the owner's:** the purple crest gone, two round ears (one nicked), a shorter snout and a wider head, one unbroken black mask under a white brow, flat half-shut lids, a closed one-sided smirk with a gold fang as his usual face, the band's tails long flat ribbons, a tapering ringed tail from behind his shoulder, his shades black-framed with teal and pink lenses, halftone only in his shadows, a heavier outer line. The panels still say: he looks "too nice to rip me off", the posters had more punch before, and his chosen logo (the square C) no longer matches his head (it has the crest). The cartoon cuts are still in the first look. Not in the game.
- **The NO REFUNDS raccoon's collar and shades** (the owner, 2027-01-02, of the judged look, its neck and the shades on his head circled: "His collar isn't even connected to his body. It looks like his eyes are slanted here."): his jacket is one piece, the collar standing up behind his neck and running down into the lapels, his chest fur inside it; the shades on his head level and in front of his ears, and his ears' insides dark violet instead of black (the agent's reading of "eyes are slanted": the tilted lenses between two black ear holes read as a second pair of eyes) (`../design/robots/norefunds/commercial/raccoon/judged-collar.jpg`). Not in the game.
- **The NO REFUNDS raccoon's look accepted, and three looks of him** (the owner, 2027-01-02, of the judged look with its collar joined: "OK, that looks fine"; then his looks, in the owner's words: one "hanging down upside down"; one where "he's floating in a bath of soda and he's slightly submerged in the cameras right on top of him. He's looking at the camera, and you only see like his face still and some of his shoulders"; and "one where he smashed the screen with the soda can"). Drawn in the accepted look: HANGS DOWN, SODA BATH, SMASHED IT (`../design/robots/norefunds/commercial/raccoon/looks.js`, `three-looks.jpg`). The soda's colour (orange), the two cans afloat, the word KRAK! and the three names are the agent's. No hands in any. Not in the game.
- **The three looks refined** (the owner, 2027-01-02: "Fix all and refine, make them look jazzy and send me updates"): HANGS DOWN by his tail from a pipe, grinning, cans and sparks falling round him; SODA BATH with more of him seen under the soda, ice, lime, a striped straw, foam and ripples; SMASHED IT with the glass clear of his face, a two-colour burst behind the can and a bigger KRAK! (`../design/robots/norefunds/commercial/raccoon/looks2.js`, `three-looks-2.jpg`). The pipe, the ice, the lime and the straw are the agent's. No hands in any. Not in the game.
- **He is mad when he smashes the screen** (the owner, 2027-01-02, of the three looks: "Why does he look happy? You're satisfied whenever he's mad."; the agent's reading: he should be mad, at least in SMASHED IT): a mad face for him (`mad` in `rig2.js`: lids slanted down to his nose, his brow down between his eyes, teeth bared and clenched, the gold tooth in them), and SMASHED IT redrawn with it, his shades up so his glare is seen, anger marks and steam (`../design/robots/norefunds/commercial/raccoon/smashed-mad.jpg`). Whether he is mad in his other looks is open. Not in the game.
- **A children's book look for him, still greedy** (the owner, 2027-01-02: "I want to give him more of a kids book or children's book vibe but still keep the greediness. I want you to just get more style correct"): the arcade-poster style is set aside until the owner picks. Four style tests of one drawing (him over a heap of coins, a coin in his teeth, a sideways look): A ink and watercolour, B painted with no outlines, C crayon, D cut paper (`../design/robots/norefunds/commercial/raccoon/book/book.js`, `styles.jpg`). None chosen yet. The coins, the pose and the four styles are the agent's. No hands. Not in the game.
- **An idea of the owner's, not drawn yet** (2027-01-02: "Spit out soda whenever you get like a rare card or something"): he spits out his soda when you get a rare card. When and for which cards is open.
- **Not the children's book; the look of a crime game's cover** (the owner, 2027-01-02, of the four children's book tests: "Nope, give him gta aesthetics"): the children's book tests are dropped. A first cover in that manner, the manner only (no other game's mark, lettering or people): four slanted panels between black gutters, clean inked cel shading with a hard rim light, him at sunset with palms and a skyline, a RE-FRESH can, him mad, and him among stacks of coins at night, NO REFUNDS lettered across it (`../design/robots/norefunds/commercial/raccoon/cover/cover.js`, `cover.jpg`). It is the look the owner called fine (`rig2.js`) repainted, not redrawn. The four scenes, the coins and the colours are the agent's. No hands. Not in the game.
- **From scratch: a normal raccoon in 3D** (the owner, 2027-01-02: "Now start from scratch, make him look like a prop in a 3d game like gta", then, of a soda machine the agent had begun: "I meant the racoon I want the raccoon. [...] like you know how they have like goat simulator and it looks like a normal goat. I want my guy to look like a normal raccoon."): the drawn looks are set aside. A first model of him as a plain raccoon, no clothes: a body in one skin with fur, the black mask, white brows and muzzle, the dark line down his nose, a tail of dark rings, on four feet on a street corner by a RE-FRESH machine (`../design/robots/norefunds/commercial/raccoon/real/rac3d.py`, Blender's Cycles; `raccoon.jpg`; the machine's printed art by `tex.js`). His feet are an animal's feet (the owner's "no hands" was of cartoon hands; to confirm). The street corner, the machine behind him and every measure are the agent's. A picture only: not a model the game can load, and not in the game.
- **The normal raccoon goes on: his face, his feet, more poses** (the owner, 2027-01-02, asked if this is the right kind of raccoon: "Yes, fix his face and feet and give him more poses"): longer fur on his face, finer whiskers, a smaller nose, five dark toes with claws on each foot, and his body, head, legs and tail placed by a pose (`rac3d.py` `POSES`: standing, walking with a can in his mouth, sitting up, up on his hind legs at his machine, and on his break with a can). The machine's lit picture is a can alone, the drawn raccoon off it. Not in the game.
- **Who he is: the guy at the office who is really selling you something** (the owner, 2027-01-02: "I think we're getting somewhere just have him like his personality is just like another guy at the office and he's explaining like the cool thing he discovered on the weekend type [vibe] but he's actually trying to sell you the shit"; "He's just like casually drinking this drink and he's like telling you about all the cool shit that it can help you do on the battlefield"; and his kind of line, the owner's own: **"Listen, don't take my word for it"**, "Type of saying"). So: he is never a salesman out loud; he sips his own RE-FRESH and tells you, as a friend would, what it did for him in a battle, and the sale is where the story ends. This takes the place of the smooth hustler of the drawn looks (earlier the same day) as his manner; the car-salesman sleaze stays underneath. A picture of it: him sat against his machine on his break, a can by his chin in one paw, the other paw out making his point (`POSES.drink`). **His lines are not written**: only the owner's line above is decided. Drafts of the agent's, to vet, none decided: "So I tried the BURNT ORANGE on Saturday. Wasn't even thirsty. Long story short, everything was on fire. In a good way."; "I'm not a sales guy. I just happen to have forty of these."; "You know who else wasn't sure? Me. Friday."; "No pressure. Think it over. I'll be right here, drinking yours."; "Refunds? Huh. Funny. Nobody's ever asked." Not in the game.
- **He moves: real hands, casual gestures, the camera a coworker** (the owner, 2027-01-02: "I want you to really Cook and give me actual moving hands and gestures that would be real casual and have the camera pan and like another coworker"; the agent's reading of the last words: the camera is another coworker walking up to him, not a second creature). The raccoon on bones (`../design/robots/norefunds/commercial/raccoon/real/rac_anim.py`): a spine, a head, a jaw that opens with his voice, two arms that reach for a place, and two hands of five jointed fingers each, so he has hands now by the owner's word. A nine-second moment at his machine: he sips, lowers the can, notices you, and says two lines with his free hand talking (open palm, a point at the can, a shrug, a palm up on "Listen", a point at you), then holds the can out to you; the camera pans over from the pavement and drifts in, hand-held. His voice is voice 40, slow (`voice.py`). **His words in it:** "Listen. Don't take my word for it." is the owner's; "So, I tried this on Saturday. Wasn't even thirsty." is the agent's draft, not decided. Every gesture, the timing and the camera are the agent's. Not in the game.
- **When he tells you what it does, the background bursts** (the owner, 2027-01-02: "whenever he's talking about the attacks, he describes it and then like the background pops into like a fruity soda, soda, flavor, montage explosion, sort of vibe"; "If possible, 3-D like effects too"; "Only bill for what the soda is call for", read by the agent as: only what this soda calls for). In the clip, as he describes the attack the street goes and three quick cuts of solid 3D things fly round him: orange slices and soda, a wave of it with foam and bubbles, then flames and sparks; only the orange soda's things (BURNT ORANGE, fire), no other fruit. He does not look round at it. The backdrop, the three cuts and their length are the agent's. Not in the game.
- **When he talks about gaining energy, he runs past exploding soda hydrants** (the owner, 2027-01-02: "whenever he's talking about like gaining energy he's like running through like a field of exploding fire, hydrants of soda or our streets"; and, circling the empty sky down the street on the test picture: "Empty space add trees here"). A second scene (`../design/robots/norefunds/commercial/raccoon/real/rac_run.py`): the raccoon on four legs, on bones, bounding down a street with his can in his mouth while the hydrants along both kerbs go off one after another in the orange soda; palms along the street. The slow motion, the street, the bound and the camera are the agent's. Not in the game.
- **His lines, by interview** (the owner, 2027-01-02: "Interview me for lines", then "More interviews?"; question boxes, the drafts the agent's, the picks the owner's). **In the clip:** he sips, a pause, he looks at the can: "...Huh. That's actually good." Of the attack, he undersells it: "It's fine. It's just fire. Everywhere. For a while." Of energy: "And the energy? I didn't sit down till Tuesday." Then the owner's own "Listen. Don't take my word for it." and his closer: "No pressure. Think it over. I'll be right here, drinking yours." (he drinks the can he held out). **Where the clip plays:** "On the NO REFUNDS screen", looping on his machine's screen as his advert. **When you buy a can:** all four drafts, and more (the owner: "It needs like all of these you know it's gonna have like a running roster of jokes and witty comments and stuff"): "Good choice. I'd have gone orange. But good choice."; "No refunds. It's on the machine. I didn't write it."; "Tell them I sent you. Actually, don't."; or he says nothing, nods once and sips. **When you leave without buying:** "No, yeah. Totally. Think about it."; "That's fine. More for me." and he sips; or he says nothing and watches you go, still drinking. (Not picked: "You'll be back. Not a threat. Just math.") **When a rare card comes out of a can** (the spit-take): he spits out his soda, wipes his mouth: "...Yeah. That happens. All the time." **He does not undersell every flavour** (the owner, of BATTERY LICK: "Maybe not under sell everything"): BATTERY LICK's line is open, in another mood. **BRAIN FREEZE:** "Things slow down. Not you. Them. Mostly them." **SOUR BELLY:** "That's not it going bad. That's the flavour." **BATTERY LICK:** proud of it, flat: "Best seller. I checked. I'm the one buying it." **GRAPE, MAYBE:** "It's grape. Maybe. Legal made us add the maybe." **JUST WATER:** "Same price as the others, yeah. Don't look at me like that, chief." **HAY FEVER becomes PUSHING DAISIES** (the owner: "New soda name please", then, from the third batch of names, "PUSHING DAISIES"; the game still says HAY FEVER, `js/norefunds.js`); its line is not written. **LOOSE CHANGE:** "It's got iron in it. And other stuff. Mostly other stuff."; "Found it in a couch. The recipe, I mean." **When you can't afford a can:** "Hey. It happens. Not to me. But it happens."; "I'd spot you, chief. I won't. But I'd think about it."; or he taps the EXACT CHANGE sticker on his machine and says nothing. **When you stand there and do nothing:** "You want something, or are we just hanging out? Either's fine."; "I'm not staring. You're staring."; or he takes a very long, loud sip and keeps looking at you. **APPLE CORE:** "Good for you. Probably. There's a fruit in the name." **DIRT BEER:** "You get used to the crunch." **ROCK BOTTOM:** "Rock bottom. I've been. It's not so bad. There's a vending machine." **When you sell him a card:** "This? Huh. ...Yeah, fine. I'm feeling generous."; "I'm losing money on this. I say that every time. It's never true." **When you come back:** "Look who's thirsty."; "Still on my break. Been a long break." **What he calls you:** "chief" (or "boss"), which he clearly doesn't mean. Open: the rest of the roster, his lines for the other flavours, and the final voice. None of it in the game.
- **His voice stays; his acting changes** (the owner, 2027-01-02, after hearing voice 40, Onyx, three other American voices and two Australian ones: "his voice works fine. It's just you have to make him make his pauses shorter. Get a real director in and have acting classes for this actor. Have him play as a a chipper sleazy racoon but he doesn't have to actually sound like a racoon at all"). Voice 40 (Kokoro `zm_yunyang`) is kept. His lines are re-recorded with direction (`../design/robots/norefunds/commercial/raccoon/real/act2.py`): the same words, quicker, every pause inside a line cut to about a tenth of a second, his pitch lifted and made to move more; two takes sent (chipper; sleazier), the owner's pick between them open. The clip's talking scenes are re-timed to the take (`rac_anim.py`, `VOX=`): each line's moves fitted to the new line, the waits between lines cut by about two fifths, 22.3 s down to 18.4 s. How much quicker, higher and wider are the agent's numbers. Not in the game.
- **The Australian voice after all, a real can, and the sip at his lips** (the owner, 2027-01-02, of the first moving clip: "It's hard to understand all we need to go to the Australian voice. He's not touching the lips to the drink. It's like he's like pouring it down his chin. It also needs to have like actual soda cans, not or or his own brand of soda cans as well"). This supersedes the line above for the voice: voice 40 was hard to understand. **Voice:** "Australian voice A" of the samples, the speaker p326 built into the open VITS model trained on the VCTK research set (`../design/robots/norefunds/commercial/raccoon/real/act3.py`), at its own speed: a listener program hears every word of seven of the eight lines (it mishears only "Huh"); sped up by a twelfth it lost words, so it is not sped up. Before this voice goes into the game, the set's licence (it asks for credit) is to be checked and the credit written. **The can:** the agent's reading is real soda cans in his own brand: the studio's own RE-FRESH can (`../design/robots/norefunds/studio/canlib.py`, pressed aluminium, a lid with its tab) in the approved BURNT ORANGE label, in his hand (opened), on the ground, on the machine and in the machine's picture (the approved can's own render), in place of a striped cylinder. **The sip:** his arms were too short to reach his mouth (0.21 against the 0.30 it takes), so the can stopped at his chin; they are longer now, and the can leans back with the low edge of its rim on his lower lip. The arm's length and the can's lean are the agent's. Not in the game.
- **A little white icon for NO REFUNDS** (the owner, 2027-01-02: "I kind of want a little white silhouette image for no refunds as well. Little icon [...] a square design that [holds] the no refunds lettering"): round 1, six one-colour silhouettes of the raccoon (the face, the half turn, the mask alone, the peek, the hang, the ringed tail) shown down to 20 px, and four squares with his name (`../design/robots/norefunds/icon/round1.jpg`, `ico.js`, each alone as a white PNG on nothing). The words ALL SALES FINAL in one square are the agent's. **The owner chose square C** (circled, "Yes"): the raccoon's head half turned, NO REFUNDS under it, a rule, RE-FRESH. Polished (a shorter snout, a bigger mask, the notch in his ear, his crest; the letters evenly spaced): `../design/robots/norefunds/icon/logo.jpg`, and as white files on nothing, `norefunds-logo-white`, `norefunds-icon-white`, `norefunds-logo-wide-white` (PNG and SVG; the SVG needs the Dela face). The lying-down strip is the agent's addition. Not in the game.
- **Status:** decided but for the name and the reading above; being built on `claude/element-chart`. Odds, values, words: the agent's, PROVISIONAL.

### 2027-01-02 — NO REFUNDS: his own mascot, polished and kept; the other characters dropped
- **Outcome:** after the raccoon, the oasis figure and the alligator (below), the owner: "Just go back to what we had originally". **The machine, his advert and the opening stay the game's own (2026-12-28); every new character below is superseded.** No game file was changed. The redrawn sodas ("The sodas looks good") and METAL's new name, LOOSE CHANGE, are not in the game; whether they go in is the owner's call. Do not draw him a new character unless asked. Then "Polish the mascot": the same man in the same three poses, redrawn over the originals in clean lines, without the shiny hair, the cheeks and the button nose; drafts, `mascot-polish.jpg`, `studio/polish.js`. Of them: "I really don't like these hands", five circled; all six hands redrawn chunky, three fingers and a thumb, `mascot-polish2.jpg`. **Approved as his look:** "we'll keep that character now". Asked with it: "all over the place", "coming in from the side", "both his hands in the air with soda cans everywhere", "a little bit more faces", "on a hammock", "cool vibes. That way he can cycle through them", and that "he becomes like the game host"; "his shop is has more functions". Drafted: seven scenes (`mascot-scenes.jpg`), eight faces (`mascot-faces.jpg`), the scenes cycling (`mascot-cycle.gif`), `studio/more.js`; waiting on the owner; not in the game. The face names are the agent's. Of the faces the owner crossed out SLY and HMMM ("Remake"); both redrawn bigger and simpler, the other six unmarked. What follows is history.
- **Tried:** a surfer raccoon, and the RE-FRESH cans redrawn.
- **The owner's words, in order:** "I'd like to polish the vending machine machine guy I like to make his character model look more polished, and his soda cans, and the opening experience for them needs to be popped more polish as well"; of a 3D man: "I don't like the shiny hair the cheeks or the button nose"; "let's give him like an old 90s early 2000 style cartoon look"; "How about a surfer with edgy sunglasses"; "Make it a raccoon"; "I need profile views instead looks camera angles from the side"; of the first 3D cans: "The cans looks good change the artwork on them to be more dynamic and polished".
- **Decided:** the advert's character is a raccoon surfer in edgy sunglasses, in a 1990s / early 2000s cartoon look, seen from the side. It supersedes the 1980s fitness man (2026-12-28). The cans are real 3D renders.
- **Proposed, waiting on the owner:** the three side pictures (CHEERS surfing, DRINKING, THIRSTY), the eleven cans' second artwork, and the livelier opening (not built). Everything is a draft: nothing in the game has changed.
- **Later the same day, superseding the raccoon:** of the redrawn raccoons, side-on and then from the front, "I'm not feeling this at all cease your work"; then "The sodas looks good", "Soda work continue". Each flavour says its name in its own lettering, RE-FRESH small up the side and in the background ("Each of these different flavors should have their own way of saying their product name"); BURNT ORANGE made easier to read; METAL's RUSTY CHERRY renamed **LOOSE CHANGE** (the owner's pick). Then, for the machine's screen: **an oasis in very basic pixel art that moves** ("like an oasis and the artwork is actually a pixel art", "a blue background with the yellow sands", a little black figure "who rolls a soda can" and "holds up the [...] giant soda can", "water in the background", "But it moves!", "You got it but, send me 10 different character designs"). Of the ten, the owner picked **number 7**, the red headband. Then "Some different shots and loops of him, maybe some of him tanning, floating": six more loops drafted (tanning from above, floating on the can, a close-up, running on the can at sunset, a cannonball, a mirage), `oasis-shots.gif`, `studio/shots.js`. The close-up **refused** ("Nope, not a fan, put some work into making a sophisticated icon out of him"): six emblems drafted, `icon-drafts.png`, `studio/icon.js`, nothing said of the other five loops. Then, in place of the figure: "How about a pixilated **alligator with a headband in the oasis setting** he needs better graphics": one moving picture drafted, finer pixels and shaded bodies, `gator.gif`, `studio/gator.js`. Of the first: "Needs a better body", "Quit with the profiles"; redrawn face on, built and flexing (**no more side views**). Then "Can you give it Simpsons style and then nes treatment": a flat TV cartoon (`gator-cartoon.png`) and the same drawing under a console's limits, moving (`gator-nes.gif`), `studio/gatornes.js`, an original character in both; waiting on the owner. *Open:* a yes on the eleven cans' lettering. Drafts: `design/robots/norefunds/oasis.gif`, `oasis-cast.gif`, `cans-round3.jpg`; `studio/oasis.js`, `cast.js`, `names.js`. `toon.js` is the dropped raccoon.
- **Where:** `design/robots/norefunds/raccoon-side.jpg`, `cans-round2.jpg`; drawn by `design/robots/norefunds/studio/` (`raccoon.js`, `labels.js`, `can.py`).

### 2027-01-01 — The tutorial film gets two hosts: OUT OF OFFICE and TOASTY
The owner: the film remade "with a little bit of comedy"; ten character voices for the Crystal refused ("I don't like these crazy voices"), then "a competent male speaker as the comedic side", "Light dry humor", the British voice ("4"), "playful with each other"; then the two speakers made two of the game's robots: OUT OF OFFICE her, TOASTY him, who "isn't afraid to say hell" and whose strategy is to "send enemies to a burning Inferno". The dialogue approved ("I really like their dialogue"); the film remade the same day as a private page, twenty chapters, both robots live in 3D when they talk. `design/tutorial-voices/`. Open: whether TOASTY, silent in the game (2026-12-23), speaks there too.
Then, the same day, one video to send in place of a page of chapters: the two "pop in and pop out" over the film, "coming out of the background", and "the little highlight effects for whenever you play card" (eighteen of the game's card moments). Then "the narrators need to be like on the side" to "demonstrate the things while they are near the screen": they stand beside the film, which slides over and keeps playing. `design/tutorial-voices/README.md`, One video to send.

### 2027-01-02 — TEAMWORK: what a company's 2nd and 4th card in a battle give, by interview
- **Context:** decided in outline 2026-12-26 and never built; offered again, the owner: "Interview me on the company teamwork bonuses".
- **Decided:** every company counts by itself, over the whole battle; a small bonus at the 2nd card, a big one at the 4th, by itself and once a battle; no big bonus needs an attack (the owner: "I'm sure you can make big bonuses that aren't attacked. Are you kidding me?"); 10% more damage and healing from the 2nd card on; the bonuses of eight companies (GRUDGE HEAVY's SHOCKWAVE, KELVIN+CROSS's LOCKED ON, NEWPEAK's MAY INCLUDE... and DOUBLE EIGHT's COUPON are new); the logo and slogan for a second when a big one goes off; the robots have them too, with a warning when one is a card away.
- **Supersedes:** the parts of 2026-12-26's table named in `CARD-REDESIGN.md` §5.1.
- **Status:** designed, nothing built. How your own count is seen: drafts with pictures first. `CARD-REDESIGN.md` §5.1.

### 2027-01-02 — Thirteen cards: blocks that turn a hit into energy, and combo pieces for three companies
- **Context:** the agent's drafts of the two card answers of 2027-01-01 ("Turn it into energy", "Clever combo pieces"), shown as cards and asked about by question box after "Interview me and sell me on each of these ideas".
- **Decided:** the owner picked every one: GROUND WIRE, HEAT SINK, DETOUR, BREAKER BOX; FULL THROTTLE, GRUDGE MATCH, DOUBLE SHIFT; CALIBRATE, CRYOSTASIS, DOUBLE TAP; HIGH DOSE, REORDER, TIME RELEASE.
- **DOUBLE TAP asks for 1 other KELVIN+CROSS card, not 2** (the owner, 2027-01-02, by question box: "1 other card (Recommended)", told that the computer could use the drafted card in 4 battles of 116). The 2 is **superseded**.
- **To main:** "Yes, put it live (Recommended)", once the full run passes.
- **Why:** nothing but a shield stopped an elemental or Earthquake hit; and GRUDGE HEAVY, KELVIN+CROSS and HONEYBANE had one PRECISION card each, so each of their packs held the same one.
- **The agent's, provisional:** every name, number and detail as built; the pictures; which robots hold which.
- **Status:** implemented in build `2027-01-02h`; to main on the owner's "Yes, put it live". `CARD-REDESIGN.md` §6.18.

### 2027-01-02 — BLAZE, by interview
- **Decided:** BLAZE is an overheating gaming PC with a flame face who burns rubber; he was the Crystal's favorite before you, told only by an old poster; he does laps in the arena (first: parks at THE BOARD; replaced the same day); he fights only from the Beginner tournament on, with ELECTRO SKINK, EMBER HOOD and THERMITE BURROWER, burning his own cards for early damage until he runs out; beaten, he overheats, reboots calm and hands you his own card (burn your whole hand, one attack harder for each); after it a rival who respects you. His two changed lines approved.
- **Context:** stage S2 of the quest line (`QUEST-LINE.md` §4), the Beginner tournament.
- **His body:** a dune buggy ("How about 2 but lean into the dune buggy vibe", "Thats him"). **His card: PEDAL DOWN.**
- **Status:** Designed in part; drawn and approved; nothing built. Every answer and what was passed over: `FACILITY-CIRCUIT.md` §0, BLAZE, the interview.

### 2027-01-02 — Nobody signs THE BOARD
- **Decided:** the owner, of the board live in `2027-01-02a`: "I don't wanna have it to where you draw your name". No pad, no line for your name, no step for it, nothing of it saved. The fourth WIN ends Chapter 1.
- **Replaces** "SIGN: with your finger" (2027-01-01). "Nothing where you draw your name" (the same day) had been read as a plain strip and a plain pad.
- **The agent's, provisional:** that no line of yours takes its place, and the Crystal's lines without a pen in them.
- **Status:** implemented in build `2027-01-02g`. `QUEST-LINE.md` §7.

### 2027-01-01 — Ten ideas, the owner's picks: HOW TO PLAY and a losing sound first
- **Context:** offered what to work on next, the owner: "Interview me and sell me on each of these ideas". By question box, each answer the owner's:
  - **HOW TO PLAY**, every battle clip on one page: **"Menu and battle (Recommended)"** (a button on the main menu, and the same page from the ? button in a battle). *Implemented*, `UI-STYLE.md`.
  - **A sound for losing a battle: "Power going out"** ("A machine shutting down with a low hum. Fits the lab and the robots."). *Implemented*, `MUSIC.md`, `UI-STYLE.md` Sounds.
  - **New block cards** against elemental and earthquake attacks: **"Turn it into energy (Recommended)"**: the block soaks up part of the hit and you get energy of that element. *Designed in part* (`TECHNICIAN-SECONDARIES.md` §3); each card drafted for the owner first.
  - **More PRECISION cards for GRUDGE HEAVY, KELVIN+CROSS and HONEYBANE: "Clever combo pieces"**: weak alone, they make your other cards of that company much stronger; two or three each. *Designed in part* (`CARD-SHOP.md` §5b); drafted first.
  - **GRAFT's fight: "Skip the effect where they evolve in fight that's kind of boring and kind of confusing".** His job and gifts stay; the fight needs a new idea. *Supersedes* "GRAFT brings eggs and evolves them during the battle" (`FACILITY-CIRCUIT.md` §0).
  - **Map powers for the ROCK and METAL creatures: "Break into secrets (Recommended)"**: ROCK smashes cracked walls, METAL pulls or cuts things open; hidden rooms with cards. *Direction only*; an interview a creature first (`ROCK-LINE.md`, `METAL-LINE.md`).
  - **Skipped:** cleaning up the battle screen ("Skip this one"); sponsors for NEWPEAK and GLYPH ("Skip this one"); going over the agent's provisional choices one by one ("Skip, I like it": they stand till something bugs the owner).
  - **Order:** "HOW TO PLAY + sound (Recommended)", the cards' drafts right after.
- **The agent's, provisional:** the page's three tabs, the five basics and their words; the sound's loudness, and that giving up has it too. (Which of its three takes: the owner, 2027-01-02, "Take 1".)
- **Status:** the first two implemented in build `2027-01-02d`, on main on the owner's "Yes, put it live", 2027-01-02. The rest as marked.

### 2027-01-01 — The robots use HAIR TRIGGER, LATE BLOOM and PACE TRADE
- **Decided:** the owner, told what the three do and how the robots would play them: "Let the robots use them". **Replaces in part** the drawback cards being the player's only (2026-12-22): the other sixteen still are.
- **The agent's, provisional:** whose deck holds which, and when it plays it.
- **Status:** implemented in build `2027-01-02b`, on main (the owner's "Push", 2027-01-02). `INSTINCT-BATTLES.md` §9.54, `PROS-CONS-CARDS.md`.

### 2027-01-01 — The quest line after the tutorial: TWO SHOWS
- **Decided by question box:** the story ("STORY: yes, that's it"): you star in the Crystal's show and secretly help Side Quest build a louder one under it; at the end you find the Crystal put its own name on the board on the first day and nobody asked it to play. Four wins, one over each of the arena's four Carriers, let you sign the board ("BOARD: four wins"; *nobody signs it since 2027-01-02, above*). No hint of The Underground upstairs ("UNDERGROUND: no hint"). Build the first part now.
- **Why:** the owner: "figuring out a quest and storyline that can be implemented into the game [...] as it lets the player go after the tutorial".
- **Replaces** "until you beat all of the followers in the arena, three times" (2026-12-26): the robots keep DOUBLE EIGHT's cards until you win the Beginner tournament. The code keeps the old rule until that tournament is built.
- **Then, by question box:** "BOARD: A, the marquee", "BOARD SPOT: yes, there", "SIGN: with your finger", "CHAPTER 2: THE LOUDER SHOW". **The marquee superseded the same day:** "I don't like the marquee. I didn't see it at first I like the second one more": B, THE FLIP BOARD.
- **Status:** stage S1 implemented in build `2027-01-02a`; S2 to S7 designed in part. `QUEST-LINE.md` §7.

### 2027-01-01 — More cards for SETUP, and TOXIC earns for one card dumped
- **Decided:** the owner, offered both: "Yeah, more set of cards sounds good". OVERCLOCK and PACE TRADE complete the eight the owner had picked for SETUP or the planning.
- **Why:** SETUP is where "you can see which opponents to look out for"; two cards dumped in one round almost never happened, for you or a robot.
- **Stands:** the drawback cards (HAIR TRIGGER, LATE BLOOM and PACE TRADE among them) are in no robot's deck (the owner, 2026-12-22).
- **The agent's, provisional:** OVERCLOCK in the Electric Carrier's deck, when a robot plays which, a traded place lost when one of the two BLOCKS.
- **Status:** implemented in build `2027-01-01ad`, on main (the owner's "Yes", 2027-01-01). `INSTINCT-BATTLES.md` §9.53, §9.54.

### 2027-01-01 — The next four: energy seen coming in, a page after a battle, cards that fill up, a tip on each element's tag
- **Asked for:** of a list of twelve, "All first 4". **Decided by question box, each with a picture** (`../design/ui/next-four/`):
- **Energy earned:** neither draft as drawn; "take more of a direct route and it kind of lights up the tile and then it lights up the energy bar and fills it up", in the element's colours.
- **After a battle:** "2A: full page (Recommended)". **Supersedes** the 2026-11-18 answer against a panel with a CONTINUE button, which the question named.
- **STACKER cards:** "A: picture fills (Recommended)". It settles where the gauge lives.
- **The lesson on the tags:** "B: a small tip", with GOT IT and SHOW ME, not the Crystal's words.
- **No rule changed.** **Status:** implemented in build `2027-01-01ab`, on main 2027-01-01 (the owner: "Push it once the tests pass"). `UI-STYLE.md`, `CARD-WORDS.md` §4c.

### 2027-01-01 — SNARE and opening night: how his wires, his fight and his rematches work
- **By question box, four rounds** ("Interview me about SNARE"): a wire pulls toward him; his deck is cards the game has; level 8; his three walk round the wires; the yank a small hit; only DUST FEELER finds one; the wires move and his deck grows each rematch; cards bet in rematches only; one wire at a time; the full hologram beach, at sunset, a few things on the sand; told to Side Quest; lose and you wake in the clinic; SNARE first, the GAMBLER later; "SNARE: build him now".
- **Of the beach, in the game:** "Move this tree and that looks really good": both palms stand on the far side, by the water.
- **Status:** implemented in build `2027-01-01z`, on main (the owner's "Push", 2027-01-01). `FACILITY-CIRCUIT.md` §0.L, *As built: SNARE and opening night*; `BATTLE-STAGE.md` §4e.

### 2027-01-01 — How each of the other ten elements earns its energy is shown on the battle screen
- **Decided by question box, of the second drafts:** "Yes, on every tile" (a tag in the word SPEED's place); "Only when it can happen" (the changes on the screen); "Build all ten"; the robots' side "Yes, the same", what is in a robot's hand staying hidden.
- **Why:** the owner: "Each of the dynamics that is specific to each element should have a sleek incorporations with the UI".
- **No rule changed.** The COMBO badge on your own creatures' tiles ("Glow on both") went into the tag; the enemy's tile keeps its mark.
- **Status:** implemented in build `2027-01-01y`, on main (the owner's "Push", 2027-01-01). `UI-STYLE.md`, each element on the battle screen.

### 2027-01-01 — ICE creatures freeze a card by themselves, and CHILLS pays no energy
- **Decided by question box:** "Lose the energy only"; "Once a turn, free"; "Yes, build it"; "Only ICE" (the other ten elements keep their way of earning energy).
- **Why:** the owner's idea of ICE is keeping a card, paid for by ICE energy in the bank, not making energy.
- **Replaces** ICE's line of the combos that pay energy (2027-01-01, `INSTINCT-BATTLES.md` §9.53).
- **Status:** implemented in build `2027-01-01x`, on main. `CARD-REDESIGN.md` §6.5a.

### 2027-01-01 — GRAFT's garden, beside the Casino
- **The owner:** "Yes, build GRAFT and his greenhouse lab"; then "You should have the room right next to the casino and we should have that room accessible because it's currently not accessible and it should be open. It should be like a mall corner where like it has an open floor and everybody anybody could just step right into is lavish underground garden."
- **Decision:** his lab is the old Northwest Wing, brought down to the walkways' height and open on two sides; its secret door gone.
- **Its look (the owner, of three drawings in the game the same day):** "Too Japanese, I want urban" (the lily pond, lanterns and glowing mushrooms went); "Less vibrant not sunflower" (worn colours, no sunflowers); a painting of a crystal and a hopscotch crossed out on a picture; "Tree balls", the street tree's round top circled (redrawn as open branches and sprays).
- **Supersedes:** the Purification Chamber as his lab (2026-12-18).
- **The agent's, provisional:** the sign's name, his words, the layout.
- **Status:** implemented in build `2027-01-01v`. `FACILITY-CIRCUIT.md` §0, GRAFT AS BUILT; `SEWER-DUNGEON.md` §2.

### 2027-01-01 — GRAFT's story changed; the lair's crystals are fakes
- **The owner:** of the lair's glowing crystals, "Those are fake crystals lol"; of GRAFT's, "Change grafts story".
- **By question box:** GRAFT a walking greenhouse; burned-out cards from the channel in place of crystals; the one vial made from them; no secret; a fight whose eggs evolve mid-battle.
- **Then, by question box:** GRAFT has always lived in the Underground and was never banned; five burned-out cards, a Mutator card for each; the vial still after the Expert tournament.
- **His followers (the owner): "He collected cards and crafted followers without shells":** no eggs; a bare crystal in the soil, a follower sprouting from it. The hidden body found by accident: one just kept growing. His fight left for its own interview.
- **The body:** "C", THE SNAIL, of three drafts (`../design/robots/graft-drafts.png`).
- **Refused:** GRAFT as the Crystal's old designer, thrown out ("drop it graph did not do that").
- **Supersedes:** the patchwork look, the channel crystals and their secret, SPLICE, the breeder's past.
- **Status:** decided in part; his garden built the same day (above), his job, vial and fight not. `FACILITY-CIRCUIT.md` §0, GRAFT'S STORY CHANGED.

### 2027-01-01 — What the cards, the followers and the elements are in the world
- **The owner:** cards "like computer programs", some that "work themselves to influence the battlefield", some that bring out a follower's "untapped potential"; a crystal that "can convert light into fire ice and all the other different elements", in followers and cards, "not necessarily the computer or robots".
- **By question box, six rounds:** every stone grows off the Crystal and keeps the first element it learns; a card is a chip or disk powered by it; it makes the real thing out of light, or teaches a follower a trick for the battle; robots and the cube are machines with none; the followers are the Crystal's own designs, made for the show; a second, too strong body is hidden in each; told by hints only.
- **Supersedes in part:** the followers as offspring of the Crystal's frequencies that gather their own shells (2026-11-02).
- **Status:** decided; story only, nothing built. Every pick and what was passed over: `WORLD.md`.

### 2026-12-29 — The Underground turns into a lair when the league is built
- **The owner:** "The idea is to change the olive looking brick to something more a kin to secret underneath lair"; of three drafts, "A, CARVED OUT" (passed over: B, THE BASE; C, THE BACK ROOM), and "all of it, once the league is built" (passed over: Round Junction only; all of it from the start); then "Can you add the rock walls from the arena into the new walls".
- **So:** an olive sewer until the league goes up, then the arena's rock in black-violet with glowing crystal on every wall, and flagstone floors.
- **Status:** implemented in build `2027-01-01v`. `FACILITY-CIRCUIT.md` §0.L.

### 2026-12-29 — The underground league begins with you, and the Gambler has two ways in
- **The owner:** after SUDS's MUD PUP, Side Quest "asks you basically if you'll help him clean the sewers up and make a underground league"; helped, "you'll get the gambler outfit, or the gambler class"; declined, "and only if you leave the underground", you "complete the Lucky 88 sponsorship to get the gambler class", 100 shards.
- **By question box:** three drains, one a class; the ring built as you go; opening night against SNARE, then the Gambler; the league a ladder; opened later without you after a no; SNARE a rival with no class; SURGE and GRAFT keep theirs, won in the league; every class kept, one worn; Side Quest comes in taking the credit.
- **Later the same day, by question box:** Side Quest's voice, offer and the warning approved; the drains spread out in the far corners; the ring a secret neon club; the crowd grows as you climb; after a no the league opens once you have won three more battles; DOUBLE EIGHT signs everyone.
- **Supersedes:** his recruiting you in the arena after your first tournament; SNARE holding the Gambler; one class at a time; DOUBLE EIGHT sponsoring nobody (once built).
- **Status:** decided; his offer and the three drains implemented 2026-12-29 on the branch `claude/sharp-meitner-whvn59`; opening night, the Gambler, the ladder and the sponsorship not built. `FACILITY-CIRCUIT.md` §0.L, *As built*.

### 2027-01-01 — The battle's hand two ways, bigger tiles, the ? button and first-time tips
- **Decided by ticked drawings and question boxes:** both drawn hands kept, with SWITCH between them, the side stack first and the last one used remembered; "Bigger tiles, everything grows"; "Tap ? and the screen explains itself", all the labels at once; "A small tip, the first time something new happens", its SHOW ME a short clip.
- **By word:** SWITCH a picture with no word on it; no TEAM, RESONANCE or SETUP card in a picked creature's hand.
- **Status:** implemented in build `2027-01-01s`, on main. `UI-STYLE.md`, The hand two ways, bigger tiles, and the battle that explains itself.

### 2027-01-01 — A card played, polished: two acts each, living scenes, a live picture that flips
HARVEST's scene the gem mine (5 of ten), TEAM's the comic panels (1 of ten), GROUND a desert in the same colours, ROCK without crystals; the play styles told by a live 3D picture at an angle that flips, not by loose tiles at the edge (refused). MOVE and SHOVE two styles in the picture. The player's act: of five ideas, 4, the screen takeover (his monitor acts, his body nearly still), in place of his underside and wires thrown at the camera. `BATTLE-LOOK.md` §14b. On the branch, not stamped.

### 2027-01-01 — Combos and jobs that pay energy: one way for each element
- **Decided by question boxes:** three elements finish a teammate's status (ELECTRIC and ICE on SOAKED, METAL on SLOWED: 1 energy and +25%, the status used up); four work the discard piles (TOXIC, ROCK, FIRE, WATER); four harvest (BLOOM, GROUND, CORE, FLUX). A job pays "Only the energy", once a round. The robots too.
- **GROUND must be hit too** (the agent's proposal after it measured 65% for standing still; the owner, 2027-01-01: "Sure"). Build `2027-01-01m`.
- **Why not a combo for every element** (the owner): "I don't think every single element should be aggressive". **No new attack-boosting cards:** "each creature has their attack so you don't need to have the card that amplify the attacks necessarily".
- **Canonical:** `INSTINCT-BATTLES.md` §9.53. Build `2027-01-01m`.
- **The robots plan for theirs** (the owner, 2027-01-01: "Make the robots plan around their combos"). How, and the cards they got for it, the agent's, provisional: `FACILITY-CIRCUIT.md` §4. Build `2027-01-01u`.

### 2027-01-01 — The scene behind a card played: its element, with its play style moving over it
The owner asked for backgrounds by element or play style; of seventeen drafts "Build them all"; of a card with both "Mix the two" (over "Element first", the agent's recommendation, and "Play style first"). `BATTLE-LOOK.md` §14a. Build `2027-01-01l`.

### 2027-01-01 — A creature's battle tile wears its statuses, and they stack
- **The owner:** "you need to have textures on the [roster] tiles [...] they need to work together if you're like poisoned and frozen, they need to not match, but they need to fix on top of each other"; "This direction" (slime, and ice in cut facets); "Eww" (ice in planks: not used); "Push".
- **Built as:** one material and one place for each of the ten statuses, laid in one order; poisoned and slowed freezes the slime. "Frozen" is the game's SLOWED, its ice status. Build `2027-01-01k`; `UI-STYLE.md`, "A status on its tile". The eight other materials are the agent's, provisional.

### 2027-01-01 — Wherever a card or a piece of gear is gotten, it can be used right there
- **The owner:** "I need every single time you get a new card or a piece of equipment. There's a few places like in the shop when you open a pack when you win a battle when you also gotta take a look, I need to need it to be like equipped now or edit deck and or insert now if the deck is empty".
- **Built as:** EQUIP NOW for gear; INSERT NOW for a deck's card while the deck in use has an empty place; EDIT DECK always. What a battle won has a screen of its own instead of words over the floor.
- **Read by the agent:** "if the deck is empty" as "has an empty place" (fewer than 30). **The agent's, provisional:** nothing is put in by itself; a banned card says why it is not put in.
- **Supersedes** PUT IT ON SOMEONE at the sponsor's gear pick, and a win's cards told only in floating words. `UI-STYLE.md`, "A new card, used right away"; build `2027-01-01j`, branch `claude/friendly-thompson-w581x0`.
### 2027-01-01 — Whoever plays a card rises before it, until a tap
The owner, by question box and of two filmed drafts: "You and every rival"; "Keep the rules, show it for all" (SETUP, TEAM and ACTION cards); "make them play until tap anywhere"; the player shows his undercarriage, his own face, his wires in their own shape only faster, then stands head forward. "It looks great." It replaces the creature's montage for SETUP cards. Specification: `BATTLE-LOOK.md` §14. Build `2027-01-01i`.

### 2027-01-01 — SETUP before the planning; the order shown; a montage for the biggest plays; combo damage left as it is
- **SETUP** (the owner: "That way they're not planning something and then it gets immediately disrupted by a push or a pull card"). Answers: "Everything that changes the field"; "Take turns going first"; "No, but one card per side" (energy, no turn); "No, setup only". `INSTINCT-BATTLES.md` §9.52.
- **The turn order:** "A: line of portraits"; "Yes, show the order". No numbers. **Supersedes** the 2026-12-07 answer that passed over the speed order (§9.29), for the order alone: what the enemy will do stays unseen.
- **The montage and the blows:** "Only the biggest plays"; "About 2 seconds"; "Yes, both sides"; "Freeze when it hits", "Bigger attack effects", "Dim everything else", "Glow from its cards". `BATTLE-LOOK.md` §13.
- **Attack cards that multiply** (DOUBLE DOSE with LATE BLOOM and WRECKING BALL, ×6): "Leave it as it is".
- Build `2027-01-01e`, to main on the owner's "Push", 2027-01-01.

### 2026-12-29 — Eighteen new pieces of gear, so that every company offers three at every level
- **The owner:** "Sure go ahead" (to drafting them); of the drafts, by question box: ELSEWHERE "Keep all 10", KELVIN+CROSS "Keep all 5", HONEYBANE "Keep all 3".
- **Supersedes** the equip cards' rework where it made FLUX CELL into LONG STRIDE, BEDROCK MATRIX into SURE FOOTING and gave VORTEX CORE a pull (`EQUIP-CARDS-REWORK.md` §3.1, never built): each is a piece of its own.
- `CARD-REDESIGN.md` §5.3a, with the agent's provisional readings of their words; build `2027-01-01d`, branch `claude/friendly-thompson-w581x0`.

### 2027-01-01 — The big robots' music climbs with their stage: "Puzzling" at 2 and 3, the piano song at 4
- **The owner:** "Both are great, save unstoppable for epic boss fight later and add puzzling to the fights with named robots in the underground lvl 2-3 the original song is stage 4".
- **Read by the agent:** "named robots" as BRAK, SUDS, GRAVEL, SIR SALVAGE and OUT OF OFFICE, "lvl" as the robot's stage, "the original song" as the piano song they had. **Stage 1 was not said:** the battle track (the agent's, provisional; `MUSIC.big[0]`).
- **"Unstoppable":** approved, kept in `design/music/saved/` for an epic boss not yet designed. Where: `MUSIC.md`.

### 2027-01-01 — The home screen's icon for the holidays is IGLOO SKATER's GLACIER WALL card
- **The owner:** "I wanna change it to for the holidays. I wanna make it the glacier wall glue skaters attack card. I wanna make a square of that little desktop icon."
- `WEBSITE.md` §5; build `2027-01-01a`, branch `claude/friendly-thompson-w581x0`. What it is the rest of the year: open.


### 2026-12-29 — GEAR comes from the sponsors' challenges, not from the card shop
- **The owner:** "I'm completing the challenges with the sponsors is the way you get the equipped cards or what we're gonna call the gear cards". By question boxes: "Challenges only"; "Each level, pick 1 of 3"; "Gear and shards"; "Keep them from robots" (the wards); "It stays rare" (five picks a company); "The Casino" (OFFBRAND's five, in the card shop until it can give them); "Gone for this save" (the two you leave).
- **Supersedes**, for gear, the card shop's "Any card at all" (2026-12-05) and the challenges paying shards and lower prices only (2026-12-28).
- `CARD-REDESIGN.md` §5.3; build `2026-12-29ad`, branch `claude/friendly-thompson-w581x0`.

### 2026-12-29 — The Underground's bridges: the first one larger and finer, two makeshift, one built in
- **The owner:** "I would like some makeshift bridges across the channel and maybe one more structurally fit or structurally incorporated one"; "Bad spot but god design" (the raft, moved); "Only spot I really need" (the raft and the stone one), "This too yes" (the planks); "Make the original bridge next to the entrance larger and more polished".
- **So:** THE BRIDGE by the West Entrance four tiles wide in cut stone with lanterns; the planks, the raft over the West Channel's mouth and the stone arch; the scrap-iron one by Round Junction taken out.
- **Rules and state:** `SEWER-DUNGEON.md`, *The bridges*. Build `2026-12-29aa`.

### 2026-12-29 — Hold'em is played with the game's real robots, and every raise of yours goes through a timing bar
- **The owner:** "real random bots even carriers that joined the table"; "a bar like in sports games where it goes back-and-forth and you have to hit it within a certain margin and the better hand is the harder is to hit that mark"; "every raise"; a miss: "Somebody who might have otherwise folded, who might beat you stays in"; "only me". `FACILITY-CIRCUIT.md` §0; build `2026-12-29z`.
- **Then:** "make it a little sliding bar from the battle undo feature and when you fully click it is when you hit the button, keep the feature"; "Make is ascii aesthetic"; "Too much clutter try to revolve around a triplet margin"; "No dos windows or button capsule".
- **The lit floor:** "the highlighted tiles need to go under the displays. This happens in a lot of places like the card shop": every one, under what stands there (`VIEW-3D.md` §4.4).
- **The tables:** "A bored out rock based table with velt top"; the Hold'em and roulette tables.
- **Supersedes:** the five grey shadow balls and their names (2026-12-24). The five ways of playing and the betting rules stand.

### 2026-12-29 — The Casino is a dark bodega, and its owner is ACE, an old scoreboard on the wall
- **The owner:** the room "Lucky 88 bodega", "mostly dark", red, "more jagged walls like the arena", "walls are good"; its owner "Maybe a hanging old scoreboard", "Old score board ascii", "A"; "His name isn't Jackpot. His name would be what a high school mascot would be and also a gamblers or a casinos term": ACE; "Put him straight on the wall". `FACILITY-CIRCUIT.md` §0, *The redesign*; build `2026-12-29z`.
- **Supersedes:** the name JACKPOT, and his body, a slot machine bolted behind the counter (2026-12-12). His temper, his four moods and his jobs stand.

### 2026-12-29 — A block that stops a hit draws a card next round
- **The owner:** "is it cool to block? If I get cards or instinct it could be more engaging"; first "1" (a card at once, hit or not; superseded the same day), then "no blocking shouldn't give the card immediately only when a successful". `INSTINCT-BATTLES.md` §9.51.
- Build `2026-12-29ah`, on main since 2026-12-29.

### 2026-12-29 — Card prices start from tested battles; energy cards at a price
- **The owner:** "a mathematical-based simulation of the battles [...] rank them and update the pricing on them"; "No combos note that"; "No they get a preliminary score no wasted credits". `CARD-MARKET.md` §2e.
- **The owner:** "Make cards that provide energy but take your next turn, or cut your attack/hp stacker too"; "It's a good dynamic to be strong it's fun"; SNOOZE BUTTON: "Wait one turn get 2 energy wait the turn after", "Gets to move/attack that charged round". `CARD-REDESIGN.md` §6.17.
- **The class cards are left out** of the ranking, its prices and future tests (the owner: "Class cards don't get the treatment, they're out of future tests").
- **OVERDRAFT banned**, the fifth banned card, and BANNED stamped across every banned card's picture (the owner: "For banned cards they're used in the underground for now with banned slapped on the artwork. They're rules will be investigated").
- Build `2026-12-29ag`, on main on the owner's "Push".

### 2026-12-29 — SUDS's mission is one big MUD PUP that swallowed a little follower
- **The owner:** "replace the mission that suds gives you to just find one mud, pup, and battle it and beat it"; by question boxes: belly flop; one big one; "Ground water and poison, unpredictable", all three at once with an attack of each ("classified as all of them"; "It shouldn't change colors"; the first build's change each round superseded the same day); burps up mud; a giant wave; the class you lack; "MUD PUP replaces them all".
- **Supersedes** his six insects and their equipment card (2026-12-23). `FACILITY-CIRCUIT.md` §0 and §2.14; build `2026-12-29t`, on its branch.

### 2026-12-29 — The big robots have a battle song of their own
- **The owner:** with a recording, "Yo", it "becomes next level robot encounters, the ones above carriers"; then "you'll need to really cook, and remove my lead"; of the new piano piece, "PEEERRRFEECTTTT"; of its start in a fight, "fluttering in with that lead too fast": the hi-hat ticks alone first; a cut-up, glitching break refused ("No"), a "liquid digital" one with very high hats, "mystique, elegance, and digital vibe", approved ("Yes"). Build `2026-12-29p`, branch `claude/element-chart`.
- **The rule:** every challenger that is not a Carrier fights to it; all other battles keep the battle track. `MUSIC.md`, *The big robots' song*.
- **Supersedes:** one battle track wherever the battle is (2026-12-28).
- **The agent's, provisional:** its Ultimate's and win's sounds, how it builds, the muffling while you plan.

## 2026-12-29 — The league's ring: done up by NO REFUNDS: "More slums", then a neon grotto with a hologram beach
- **The owner:** "Have it match the aesthetic of no refunds he will do the area when it's renovated"; then, shown it tidy, "More slums".
- **By question box:** he does it all at once, when the third drain is cleared; his screen over the ring reacts to the fights (CHEERS on a win, DRINKING when it is close, THIRSTY on a loss).
- **Then, shown the slum:** "No mote just seating like a coliseum, lucky 88 posters"; "Give it a grotto vibe like neon and palm trees"; "And the battle lights us the hologram beach setting, where it looks real"; "That's how they can hide traps in the sand of the hologram".
- **Supersedes:** the Floating Ring's pool, bridge and pink and green neon signs.
- **Approved** (question box): the grotto as drawn; the beach over the whole cave while you fight; only SNARE hides traps in its sand; the MUD PUPS in the waterfall's pool.
- **Then, of the place in 3D:** "Maybe big fake crystal neon fixtures"; "I don't like the colored tiles down here and I don't like the soda cans"; of three floors and posts, "Sand is awesome": **raked sand and palm-trunk posts** (over worn stone with crystal posts, black tiles with neon joints). It supersedes the patchwork of plates and his cans as posts.
- **Status:** the grotto implemented 2026-12-29 on the branch `claude/sharp-meitner-whvn59` (`../design/league/ring-built.jpg`); the hologram beach, its traps and the screen's moods not built. `FACILITY-CIRCUIT.md` §0.L, *As built*.

## 2026-12-29 — SNARE's design: a tank in fake army camo with a mullet of silver ribbons

- **Intent, the owner's words:** "Let's do snare now, I'm thinking battle bots"; "Tank, military fake camo stuff"; "A mullet of silver ribbons bald".
- **By question box:** a wire winch; a periscope that never points at you; he never served; he circles the ring during a fight; his followers DEADWEIGHT, AMBERLASH and VOIDSTAR; TRIPWIRE three hidden wires laid before the fight, which catch either side, so you beat them by pushing his followers on them; his mullet grows each time you beat him; the prize DEADWEIGHT's egg.
- **After the pick:** the egg is owed until SIR SALVAGE is beaten; his style, drags you onto a wire, then hits whoever is stuck; a tripped wire yanks the follower a hex toward SNARE's side and holds it a turn; he is built after Side Quest's lines and the cleanup ("SNARE: wait").
- **Supersedes:** the squat trapper under a camouflage tarp.
- **Status:** Designed in part; his body picked, **B, THE WEDGE** (the owner: "B"; passed over: A, THE SURPLUS TANK; C, THE SERGEANT); built 2027-01-01 (above). `FACILITY-CIRCUIT.md` §0.L.

## DECISION: a card sells for 6% of its price (2026-12-29, build `2026-12-29m`)
- **The owner:** "Push yes", to the asked 6%. *Supersedes* the 10% of 2026-12-05 (the agent's, provisional).
- **Why:** a box sold card by card paid for itself. `CARD-SHOP.md`, `CARD-MARKET.md` §4, `tests/market.js`.

## DECISION: the Carriers live in the Main Hallway, two out at a time, through a door of their own (2026-12-29, build `2026-12-29g`)
- **The owner:** "only in the main hallway but only intermittently"; "a doorway back near the observatory tower"; "once you beat the two that are out they'll they'll go in one one after another after you defeat them and be replaced by the other one". The door's spot: circled by them on the plan, the hallway's corner by the pool crossed out.
- **And their bodies:** each moves in its element's own way; the unevolved followers are the tops of their cups and climb out to look round; TOASTY left alone.
- **Superseded:** "Arena rim, they roam" (2026-12-18); "Fire: Server Room", the Ice Carrier in the Experiment Lab (2026-12-06).
- **The agent's, provisional:** the order, round again after the sixth, the pace and waits. `FACILITY-CIRCUIT.md` §2.16.

## DECISION: company reputation is a ladder, worked on by a deck's sponsor (2026-12-28, build `2026-11-17zz`)
- **The owner,** by question box: "A ladder", "Only your sponsor's", "On the deck screen"; and "All card packs are company packs, down stairs you can buy repackaged packs from a dealer underground".
- **Passed over:** a board that refills, one big ask at a time; every company's challenges at once, the sponsor's paying double; a shop tab, a person from each company.
- **Then, of the first list:** "I think these are good challenges, but I would like something easier", healing with the company's cards and gathering energy the examples; of the second: "build the company challenges".
- **The agent's, provisional:** the minimum of 8 cards, 5% a level, the shards, the words. `CARD-REDESIGN.md` §5.2.

### 2026-12-29 — SMOKE BOMB: smoke over the whole field for three turns, on both sides
- **The owner:** "a smoke bomb card that lowers accuracy for a few terms"; by question box "The whole battlefield", "Everyone, both sides", "3 turns, thinning out", "30 less"; of its look, "It doesn't need a dramatic battle aesthetic", then "it should be a huge th[in] sheet maybe two": two thin sheets of smoke over the whole field, in place of the small puffs of build `2026-12-29s` (superseded).
- **The agent's, provisional:** its cost, company and element, and the rest of `CARD-REDESIGN.md` §6.16.

### 2026-12-29 — A deck card wears the colour of what it does
- **The owner:** "Each of these company cards should be a different color for the different types of archetypes that it represents"; two archetypes "split colors", none "the company color"; "Every company"; then "The green for movement looks toxic".
- **Supersedes:** a deck card's frame in its company's colour whatever it does (2026-12-25), and MOVE's green on the edge tab (2026-12-28): orange now. `CARD-MAKERS.md` §4g.

### 2026-12-29 — NEWPEAK keeps its cards fresh, passes its poison on, and has four cards that poison your own creature
- **The owner,** by question box: "STAYS FRESH", "PASS IT ON"; then "Should build cards that poison the user with that combo": of four drafts all four (DOUBLE DOSE, HEAD RUSH, COLD SWEAT, BITTER END), the poison "2 turns".
- **Supersedes:** NEWPEAK's pack promising one REFINED or better (2026-12-28): it has a PRECISION card now, so one PRECISION or better like the rest.
- **The agent's, provisional:** listed in `CARD-REDESIGN.md` §6.15. Build `2026-12-29q` on the branch, on main since build `2026-12-29s`.

### 2026-12-29 — QUILLSTONE burns and FROST MAW slows on one 15% chance, not two
- **The owner,** by question box: "One chance, 15%": "like the everyday effects of your other creatures".
- **Why:** their own effect and their element's were the same status, each rolling at 15%, so together about 28%. It completes the decision of 2026-12-18 (the elements at 15%), which had left the pair. `INSTINCT-BATTLES.md` §9.23 item 10; build `2026-12-29q`.

### 2026-12-29 — END TURN does nothing more by itself
- **The owner,** by question box, of what it should do once nothing is left: "Nothing more": "It just gets big. You always tap it yourself, so you can still look around or undo first." As built in `2026-12-29l`.

### 2026-12-29 — Tap an enemy, right for everyone: a first-battle hint, names, a blinking health bar, steel buttons, and a creature that tells you about Instinct
- **The owner** ("Interview me so this is right for everyone, loooks good so far"; four question boxes): "First-battle hint", "Name over the card", "Show it on their health", "Steel icons + words"; then of a MOVE: "your creature will tell you if you gain instinct by moving there by if they have question marks, they gain no instinct". Build `2026-12-29l`, branch `claude/friendly-thompson-w581x0`.
- **END TURN is emphasized only when nothing is left:** "whenever you've completed actions for all your creatures and used up any free or usable cards"; "Not shining but emphasized". Energy cards do not count (the agent's, provisional: they go to the bank by themselves).
- **Supersedes:** the glass boxes of UNDO, FORFEIT and END TURN (steel icons with words; the button says SURRENDER, as the page after it did already); END TURN large as soon as every move is made (2026-12-26).
- **Why:** a new player was never told an enemy can be tapped, nor what the emblems mean, nor what an attack is worth before END TURN.
- **The rule unchanged:** the blink and the "!" and "?" only tell what the game's rules would do now. The blink is a best guess; it says nothing of a face-down card.
- **The agent's, provisional:** the Crystal's words, the blink's look, the "!" gold and "?" steel, how long they stay. `INSTINCT-BATTLES.md` "Pick the enemy first"; `UI-STYLE.md`; `FACILITY-CIRCUIT.md` §0.T.

### 2026-12-29 — TOO FAR: WALKS CLOSER, not MOVES IN FIRST
- **The owner:** "When it says moves in first, it kind of sounds like it's going to attack first." An attack out of reach only walks closer that round, so that is what it says, the same words everywhere (`js/cardbattle.js` `CB_TOO_FAR`). Build `2026-12-29l`. The words are the agent's, provisional; the rule is unchanged.
- **Supersedes:** MOVES IN FIRST (2026-12-05 on) and ATTACKS · MOVES IN FIRST (2026-12-28).

### 2026-12-29 — An emblem for each type of attack; BLOOM a flower, ROCK a stone pile, METAL ingots
- **The owner:** "Now switch out those ugly buttons for some attack style iconography that's designed specifically for each type of attack"; "The icons for rock, metal and bloom all seem off to me", then of three ideas each "A: open flower", "C: stone pile", "B: ingots". Build `2026-12-29l`, branch `claude/friendly-thompson-w581x0`.
- **Supersedes:** the glass plates and boxed marks of build `2026-12-29b`; BLOOM's sign of three square crystals (approved 2026-11-08), ROCK's upside-down pyramid and METAL's diamond blade (the agent's, provisional).
- **The agent's, provisional:** the emblems' shapes and look, that they take the element's light, which buttons were meant. `INSTINCT-BATTLES.md` "Pick the enemy first"; `UI-STYLE.md` "The glass icons".

### 2026-12-29 — Tap an enemy: the creature first, walk-ups shown, strong or resisted, then the next creature
- **The owner** ("Let's work on that", of pick the enemy first; four question boxes): "Creature first", "Show walk-up attacks", "Strong or weak mark", "Continue with the next one". Build `2026-12-29b`, branch `claude/friendly-thompson-w581x0`.
- **Supersedes** two answers of 2026-12-28: "Only those that can hit it now" (attacks that must walk up are shown too; those that cost too much stay hidden) and the one row of every creature's attacks. Kept: "In the hand's place"; "Order given, then the modify cards".
- **Why:** three creatures beside an enemy made a row of nine cards nobody could read, and in round 1 there was mostly nothing to show. Whether pick the enemy first stays for good is still the owner's to say.
- **The rule unchanged:** a creature too far away walks that round and does not hit (`INSTINCT-BATTLES.md`, "Attack if able, else a move"). `INSTINCT-BATTLES.md` "Pick the enemy first".

### 2026-12-29 — DUSTJAW is a new creature
- **Decision** (the owner, by interview and seventeen rounds of drafts): the worm is replaced by an insect of chipped grey rock with a car-hood head, SPINE-LEGGED; a Crushing hood chomp; a bulldoze that pushes 2 hexes and hurts more when stopped short; dug in, 30% less damage; SINKHOLE only a pit.
- **Why:** "he's probably gonna get a re design"; "My followers dont have eyes"; no worm at all.
- **Supersedes** the worm, FROM UNDER and ANCHORED (2026-12-11 and 12). `GROUND-LINE.md` §3.1, §5.10 (what is the agent's, provisional). In the players' game since build `2026-12-29e` ("Push dj too").
### 2026-12-29 — "Rising star" is the song of the roster and the card and deck menus
- **Decision** (the owner): "For the roster music, make it a fuller sing with a mini bass drop and hopeful progression"; after five mixes: "Tone it down and push it"; "For card/deck menus too".
- The card shop keeps "Thoughts" (the owner's pick for it, 2026-12-28); a battle keeps the battle track. `MUSIC.md`; build `2026-12-29c`.

### 2026-12-28 — The picked creature stands over the energy you hold
- **Decision** (the owner): "it should create a large transparent image of the creature that is selected right above the energy, and I can drag it to the creature image above the energy to attach it."
- **Why:** "I hate dragging my finger cross my screen whenever I select energy from my hand."
- The tap on it, the row when none is picked and the sizes are the agent's, provisional. Adds to ENERGY HELD (2026-12-27); replaces nothing. `UI-STYLE.md` (THE CREATURE OVER THE ENERGY); build `2026-12-28u`.
### 2026-12-29 — DUSTJAW's redesign, and the Underground's fish, the MUD PUPS
- **Decided by interview** (the owner): the worm goes; the GROUND Brawler is a shark that walks on his own fins, his mouth open and facing you, his four moves and his species (MOLLUSK) kept, his name to come once drawn. Of the first drafts: "No, I want a goofy smoother crust and more seal like". Then: his name MUD PUP, a chubby low body, no eyes, "No mouth", a manatee's head, then "More like a catfish", then no cracked earth, sharper fins, smaller whiskers and markings on his back. And of every follower: "My followers dont have eyes".
- **Then:** "those are just gonna be the fish" in the Underground: the three catfish of round 5 are the MUD PUPS, scenery that swims and climbs out now and then; the GROUND follower starts fresh.
- **Then:** the owner's sketch of a clawed digger: "an insect", "a broad segmented centipede looking creature", dark stone, a claw slash; SPINE-LEGGED; of round 1, "That looks like a demon grub", "It needs to looks like a stretched out tire", "Shape only".
- **Status:** the fish designed, not built; the clawed digger keeps the name DUSTJAW, long and low with the car-hood head and congruent segments, round 5's B, seven arched; "make it look like a creature from Nintendo", "Those spikes can be crystals", then "No claws he needs little teeth", "more like an alien instead of Nintendo", "No long legs", quieter colors, no jaw or throat, flat underneath, "Less legs longer segs", four segments and eight legs in slate, "The crystals should be singular" (one on each segment), a bug's gripping pincers and no white teeth, chipped rock in grey dust ("E5 looks good"), a tapered last segment, tiny tucked pincers: his look approved, round 17's B ("B is perf"); a hood chomp for his everyday attack; a bulldoze in FROM UNDER's place, digging in (less damage in a round he did not move) in ANCHORED's; not built (of round 2: "B and c look closer"; of round 3: "The head is a flat car hood shape"); the worm still in the game.
- **Source:** `GROUND-LINE.md` §3.1.

### 2026-12-28 — OUT OF OFFICE, BLOOM's robot
- **Decided by interview** (the owner): a gentle hula dancer, a hologram on a floating disc-shaped computer with a flower lei round it, hanging out in the Casino; she heals first and hits when her followers are well; beaten, she flickers and bows; the first win gives a BLOOM egg and a BLOOM energy card.
- **Status:** designed in part; her body draft C, made of petals, and a little of an auto-reply in her voice (the owner, 2026-12-29). **In the players' game since build `2026-12-29i`** ("OUT OF OFFICE: build her"; shown her, "Push"), at level 7 ("OUT OF OFFICE: level 7"); a save that has BLOOM gets shards in place of the egg ("OUT OF OFFICE: shards instead"); her lines the agent's drafts ("OUT OF OFFICE: draft them").
- **Source:** `CONVERSION.md` §15.

### 2026-12-28 — GLYPH's cards: real ruins behind the gem, and the shape of a card
- **Decision** (the owner): "Can we make the glyph cards have real pictures of ruins in the background"; "I don't like how they don't look like cards like they have like a thick order on the right side and I don't like how the top left has that hexagon there next to the logo that needs to be polished up to where it rests in a golden ratio like area"; of three frames, "B" circled.
- **Supersedes** the black slab with a white side, the hexagon in the top left corner and the plain lit wall behind the gem. The gem and the logo are as they were.
- **Source:** `CARD-MAKERS.md` §4f; build `2026-12-28s`.
### 2026-12-28 — Songs of their own for the Underground, the card shop and the arena
- **The owner:** recordings of theirs and where each goes: "thoughts will be the song for the shop menu" (its mix "pretty pretty good"); "For the arena", "more subtle walking around background music", its melody kept; "Lair" for the Underground, "Make it sweeter", then "It's kind of sounds like a love song now let's make it to where it just your ideas to make it match the games vibe", then "No, I don't like that either. Just make my song have more of the flow", in place of "Needs Beginning" ("Ok forget the underground track"). `MUSIC.md`.
- **Supersedes,** for those three places, the first track's light version everywhere you walk about. The three as last heard: "All good". A fight in the arena keeps the battle track (asked with it; the agent's reading of the same answer).

### 2026-12-28 — The Underground's battles have a place of their own, beside a channel
- **Decision** (the owner): "We need a proper underground battle area, make it near a channel and spice it up a bit. Make sidequest hanging out on the side"; "Real underground textures please"; "Side quest [...] Only takes up 1 tile."; "I don't like the ring around the arena, add more spice"; "Yes, push it live once the tests pass".
- **Supersedes,** for The Underground only, the battle stage in the look of the floor the fight started on; and the first draft, a drawn set (concrete, neon, fire barrels), never on main.
- **Looks only:** the field and the rules are as they were.
- **Source:** `BATTLE-STAGE.md` §4c; build `2026-12-28q`.

### 2026-12-28 — GLYPH's energy card is THE SPLIT GEM, not the logo
- **Decision** (the owner): "I don't like how glyph is just the whole card is the logo." Of three ideas in real 3D (A two carved stones, B a black block with a room for each element, C one gem in two halves, an element in each): **"C"**.
- **Supersedes** GLYPH's card as its logo, its two windows lit (the entry below; the branch's build `2026-12-28m`, never on main). The logo stays its small mark, unaltered.
- **Consequence:** 55 pictures, one a pair, each made of two halves; its foil pack shows the gem.
- **Source:** `CARD-MAKERS.md` §4f.

### 2026-12-28 — Every company in two or three elements; NEWPEAK; GLYPH, two in one; energy cards with real artwork
- **Decision** (the owner): "we need to hyper fix all the other companies to focus on 2 to 3 elements"; the plan, 35 cards moved and NEWPEAK added (toxic, flux, ice), "Yes,"; "I don't like metal being in Honeywell or honeybee". **GLYPH**, the owner's own company and logo: "Two in one", "Energy only", "Any two, by chance". Every company its own energy card, in real renders ("they need to have actual artwork"; "Go ahead and use that tool for all of them redoing them all except for maybe polish new peak"; "None, make them all"). motherwall: "Fallout shelter", "A: the blast door". The type's tab in each company's make, one place: "Good".
- **Supersedes** 2026-12-28's company plan (four companies or more in every element, `CARD-REDESIGN.md` §6.12), and an energy card's plain crystal (`CARD-MAKERS.md` §4b).
- **Consequence:** a moved card has its new company's look and trait; a company's pack deals its own elements' energy.
- **Open:** NEWPEAK's trait and PRECISION card; GLYPH's price; whether a two-in-one may evolve a follower.
- **Source:** `CARD-REDESIGN.md` §6.14, `CARD-MAKERS.md` §2c and §4f, `CARD-SHOP.md` §5b.

### 2026-12-28 — Sounds for Ultimates
- **Decision** (the owner): "Do the sounds for Ultimates next"; "14, 17 three"; "14 yours, 17 enemy's": 3 fully charged (a follower has the energy for its Ultimate), 14 launch (yours strikes), 17 robot arm (the enemy's).
- **The agent's, provisional:** that being ready has a sound, and when; the loudness.
- **Spec:** `UI-STYLE.md` "Sounds"; changelog `2026-12-28j`.

### 2026-12-28 — Sounds for attacks landing
- **Decision** (the owner): "Do the sounds for attacks landing next"; "1691013172123", eight of twenty-four: 1 paper cutter (Slashing), 6 rivet (Piercing), 9 ball in the pocket (Projectile), 10 stamping press (Crushing), 13 floor drops (Earthquake), 17 short circuit (Elemental), 21 coin bounces off (blocked), 23 disc stops (knocked out).
- **The agent's, provisional:** a sound a damage type; the loudness; many blows at once heard as one.
- **Spec:** `UI-STYLE.md` "Sounds"; changelog `2026-12-28h`.

### 2026-12-28 — Sounds for the menus and the cards
- **Decision** (the owner): "Down click and the pips"; "like a coin going in a slot machine [...] or a track being selected out of a disk player"; "Disc booting sound"; then "Very good" and "Yes, push the new sounds live". Quiet, digital and plain; not loud, not chiptune, no chimes ("marimbas"), no sci-fi panels. On main in build `2026-12-28e`.
- **The agent's, provisional:** which coin, disc and boot (1, 7, 14), where each is heard, the loudness over the music.
- **Spec:** `UI-STYLE.md` "Sounds"; changelog `2026-12-28e`.

### 2026-12-28 — The battle track remixed, and mixed into from the walking music
- **Decision** (the owner): "I like the song muffled when I play I like the walking around music, I would like to remix the battle music to have better evolving drums and more synth to fill out the boring parts"; of two mixes, "The second one is great, can you make it to where it mixes when you get into a battle?".
- **Then, of the first way into a battle** (one bar's fill, then the big part): "kind of thrusted into the action of the music too fast. It needs to build up"; it now builds for eight bars.
- **Passed over:** the first mix, at one speed all the way.
- **The agent's, provisional:** the new tune and every sound; how the mix goes (`MUSIC.md`).
- **Canonical:** `MUSIC.md`; build `2026-12-28g`, branch `claude/friendly-thompson-w581x0`.

### 2026-12-28 — A title screen on white tiles, and the owner's two tracks in the game
- **Decision** (the owner): "Build the music into the game with the solo"; the first track's third version on the title, a lighter one for walking about, the battle track in battles; the title "white background white tiles and it zooms in on creatures or families of creatures". A dark picture of one creature an element: "That does not look great to me" (**Superseded**).
- **Then, of its first film:** "They shouldn't be bouncing to the music"; of FROST MAW, "Should be underground" and his mouth "pretty dark in there"; "Not the dustjaw lol, he's probably gonna get a re design".
- **The agent's, provisional:** `STARTUP.md` "The title screen" and `MUSIC.md` list them.
- **Canonical:** `MUSIC.md`, `STARTUP.md`; branch `claude/friendly-thompson-w581x0`, build `2026-12-28c`.

### 2026-12-28 — NO REFUNDS is built (build `2026-12-28a`)
- **The owner** (question box): "NO REFUNDS mascot: good now", "ROCK flavour: ROCK BOTTOM", "NO REFUNDS: build him now", put as: his machine, the three adverts, selling him your cards, and RE-FRESH cans for ◆70; live only on "Push".
- **The agent's, PROVISIONAL:** his price's sum, each swallowed copy halving the next, half the shop's price for his cans' own cards, a flavour's lean, his extra lines. `FACILITY-CIRCUIT.md` §0, "HE IS BUILT".

### 2026-12-28 — NO REFUNDS' advert man is a cartoon mascot (a design draft, nothing in the game)
- **Decision** (the owner): "Maybe you can make it like a cartoony looking mascot"; of three drafts, "The first one in the first shot is what I'm going for" (a 1980s fitness man in a teal and pink tracksuit).
- **Passed over:** a living RE-FRESH can, a tanuki; before them, clay-like 1980s men and photographs of a real model (the photo sites' terms are a poor fit).
- **His machine:** C, the patched-up blue one ("C, polish it tho"); passed over: A, the canteen original, and B, still on the trolley. **His flavours:** ten names stay, ROCK's becomes ROCK BOTTOM.
- **Then:** the mascot "good now"; **"build him now"**. `FACILITY-CIRCUIT.md` §0.

### 2026-12-28 — What a card does is drawn behind its words, in its company's style
- **Decision** (the owner, of the MODIFY cards): "an impact-like design in the back of these if they're extra damage, if they reduce damage and apply status make a different design"; energy cards' ground "that way" too. Then, of the first drafts: the gold crystals and the green drips refused ("I don't like these two"), and a soft glow on MOREWATT!'s flat cards refused ("Awkward look, mixing styles"); then VOID PULL's crossed eye and LINGER's pink splash ("Awkward"), and a comic burst on MOREWATT!'s and DOUBLE EIGHT's energy cards ("Not a fan"): a drawing keeps to its company's style, and is part of the panel, never an object on it (the second the agent's reading).
- **The agent's, provisional:** every deck card, not MODIFY alone; which drawing a card with two effects shows; cards that move, heal, draw or trade left plain.
- **Canonical:** `CARD-MAKERS.md` §4e; branch `claude/friendly-thompson-w581x0`, not stamped.

### 2026-12-28 — Each card type has its own layout
- **Decision** (the owner): "Let's make each card type have its own layout".
- **The agent's, provisional:** the layouts themselves. **Superseded by it:** one layout for every company's card (2026-12-25).
- **Canonical:** `CARD-MAKERS.md` §4d; same branch.

### 2026-12-28 — QUILLSTONE: its attack cut, and harder the less health it has
- **Decision** (the owner, of abilities offered for it): "I told you it was too powerful and we should cut it attack and give it make it to where it hits harder the less HP it has".
- **The agent's, provisional:** the cut to three quarters, up to 50% harder nearly down, the name HOT TEMPER.
- **IGLOO SKATER's ability** (the same day; the owner, of SHELTER, THAW OUT, SPARE BRICKS or none: "Spare bricks"): it heals next to its own GLACIER WALL as a round begins. The agent's, provisional: 8% of its health. `PASSIVES.md` §1c.
- **Superseded by it:** QUILLSTONE with no always-on ability (2026-12-23). **Robots:** theirs the same.
- **Canonical:** `PASSIVES.md` §1b; branch `claude/friendly-thompson-w581x0`, not stamped.

### 2026-12-28 — Packs are a company's, on a shelf that turns
- **Decision** (the owner, 2026-12-26): "the shop has a rotating supply of different manufacturers' cards packs". Built 2026-12-28.
- **The agent's, provisional:** three companies and DOUBLE EIGHT's at a time, one changing after every battle; price and odds PACK 1's; prizes and chests a company's pack at an even chance; plain energy in DOUBLE EIGHT's print. **Superseded by it:** PACK 1 and SERIES 2 on the shelf and as prizes. **Kept:** one PRECISION card or better in every pack (2026-11-09).
- **Canonical:** `CARD-SHOP.md` §5b, `CARD-MAKERS.md` §4b; branch `claude/friendly-thompson-w581x0`, not stamped.

### 2026-12-28 — Energy cards by company: a look only
- **Decision** (the owner, a question box on how their message of 2026-12-26 ended): "Can't tell in a fight": the company changes how an energy card looks, never what it pays.
- **Canonical:** `CARD-MAKERS.md` §4b. Nothing built yet.

## DECISION: METAL's nine tactic cards, FORGE and the PLATES (2026-12-28, build `2026-11-17zq`, branch `claude/zen-cerf-3m8mq5`)
- **The owner**, by question boxes in the Quests and Storyline session, card by card, then "METAL CARDS: build them now": FORGE takes tactic cards only; a PLATE is 8% less damage, 5 at most, all battle, to the discard pile on a knockout; with a BLOCK "both count, then test it"; the nine cards as listed; no tenth.
- **Passed over:** each choice's alternatives, in `CARD-REDESIGN.md` §6.11.
- **The agent's, provisional:** SHRAPNEL's damage, the OVERLOADs, the picks and refusals, the words, the pictures. Measured, nothing lowered.
- **Limits:** the test chamber only, till METAL can be found.

## DECISION: the cards that moved energy change, since harvesting does it for free (2026-12-28, build `2026-11-17zp`, branch `claude/zen-cerf-3m8mq5`)
- **The owner:** "the new way that I am building the game is where you can harvest energies from your followers and then obviously put them onto other followers"; "should probably change the relevant cards that you mentioned"; then by question box: CONDUIT "Just remove"; TRANSFER "Change the element", named "CONVERTER"; GRID LINK "Steady supply"; FULL TANK "Lock its energy".
- **Passed over:** for CONDUIT, harvesting an enemy, overfilling the bank, a payoff for harvesting, drawing as you harvest, trading with an enemy, copying the harvest, a lightning harvest; for GRID LINK, a bigger bank, shared power, shared damage, a healing harvest, shared strengths.
- **The agent's, provisional:** MISWIRE to ELSEWHERE in CONDUIT's place; the details. `CARD-REDESIGN.md` §6.13.
- **Supersedes** GRID LINK's borrowed energy going home on RESET (2026-12-20): nothing is borrowed now.

### 2026-12-27 — A positioned follower can be called back; no positioning in a battle; a long press's INFO is the creature's info page
- **Decision** (the owner): "whenever a follower is positioned, you can call them back"; "whenever you long press on a creature, it says info. Make sure that brings up a proper info page about the creature"; "I shouldn't be able to position my creatures inside of a creature battle".
- **Then, RE-ROLL off the ring** (the owner, the same day): "get rid of that re-roll option. The other ones are cool, I guess." It was off the roster since 2026-12-12: nothing offers it on an iPad now.
- **Superseded by it:** a follower's ring without INFO (ROSTER CARD on the right), and INFO opening the old slab panel's readout of a creature.
- **Kept:** in a battle a long press on your own follower still lights where it can walk (2026-12-18); its INFO is beside that.
- **The agent's, provisional:** where each option sits on the ring, CALL BACK on the squad's tile. **Canonical:** `UI-STYLE.md`, The long-press ring; build `2026-11-17zi`.

### 2026-12-27 — METAL: the three looks, and the whole line built in the test chamber
- **Decision** (the owner, by interview and picture rounds): DEADWEIGHT, SILVERHOOD and the ACCELERATOR BUG, their looks, attacks, abilities and Ultimates; METAL's everyday status is BLEEDING, whose time restarts when hit again; "METAL: build everything", to be asked again before anything goes live.
- **Superseded by it:** the STATIC ORB as METAL's Brawler (2026-12-11). The MANTA RAY as METAL's Technician (2026-12-18): an open question.
- **Where:** `METAL-LINE.md`; the numbers and names of §6 are the agent's, provisional.

### 2026-12-27 — Your followers' battle tiles stand in the order they act in, with speed notches
- **Decision** (the owner): "whoever is supposed to go first in your squad, he'll be marked number 1, and then they'll also be placed in the right order, descending order, who goes first, and maybe like a speed marks, like little notches on the right side of the card or the tile". A look only: the round's order is as it was. The notches' colours: "red, yellow, and green", "Or green yellow and orange"; built green, yellow and orange. And the roster's place: "the player commander tile a little bit pushed towards the middle, and then that whole bracket pushed back into the corner more". And the word: "you should have it say speed on there as well".
- **Then, the numbers removed** (the owner, the same day, before any of it was on main): "remove the 123 on the left side of the roster and push it back to the wall corner". The order is told by where a tile stands; TIE went with the numbers.
- **Then, the enemy's creatures too** (the owner, the same day): "Add the speed notches to the enemy tiles too". Their notches only: their tiles are not put in the order (build `2026-11-17zd`).
- **The agent's, provisional:** three notches, SLOW, NORMAL and FAST; your squad's order only, the enemies' places untold. **Canonical:** `UI-STYLE.md` "The speed order on your followers' tiles"; build `2026-11-17yy`.

### 2026-12-27 — Energy held: the hand ducks, the followers' tiles grow, the open card lights
- **Decision** (the owner): while energy is dragged from the hand to a follower "the hand needs to minimize, and the cards for the creatures should get a little bigger"; the tile under the finger "should grow bigger, indicating that you're putting the energy on it"; over a follower's open card, "it should get highlighted".
- A look only. The sizes and the gold are the agent's, provisional. `UI-STYLE.md` (ENERGY HELD); build `2026-11-17yq`.

### 2026-12-27 — A pack is torn open by hand and its cards flipped one at a time; the shop shows the foil packs
- **Decision** (the owner): "Need to polish the card opening experience, card pack, booster packs". Of three ways to open, tried on a page (tear and flip, spread on the table, hold to crack): "Tear and flip, and put the foil packs in the shop". A look only: prices, odds and contents are as they were.
- **Supersedes:** the cards rising out of the pack in a row (2026-11-01), which stays for `?glass=off`.
- **The agent's, provisional:** the packs' art, the card's back, the rarest last, each rarity's light, OPEN ANOTHER, OPEN THE REST. **Canonical:** `UI-STYLE.md` "A pack opened", `CARD-SHOP.md` §5a.

### 2026-12-27 — A card whose bonus grows is a STACKER; the collection shows a card as a battle does
- **Decision** (the owner): of SNOWBALL, COMPOUND, STACKER and RAMP UP, "STACKER", on "The ones that grow", seven cards, not the ones that double or triple a hit. A name only. The collection holds the decks' cards, and a tap on one shows what a battle shows.
- **Then** (the owner, the same day): ON A ROLL is one too ("I was thinking so. Why not"), eight cards; "Make the reason a stacker card is a stacker card obvious by explaining its effect": the pane says what it counts, step by step. Its label over the picture was refused ("just plopped onto the card"); of a brand strip, a chart behind the product and one ribbon: "C, one ribbon".
- **The agent's, provisional:** the layout, the box and its words. **Canonical:** `CARD-WORDS.md` §4b.

### 2026-12-27 — The player is a tall old computer with a bulging monitor, floating on three wires
- **Decision** (the owner, 2026-12-26 and 27): "a longer rectangle style body, that's more vertical"; the screen "2/3 of it"; not "the Play-Doh look", in "the real game"; "three wires [...] broken up frequencies that don't match", plain, shorter, a smaller wave; "Make the screen bulge out like an old CRT monitor", a prompt's cursor, "cool and cute faces that are super Dos"; dark grey; every outfit refitted; "Yes, push him live once the tests pass". Passed over: a body nearly twice the cube's height, beige, light running down the wires.
- **Supersedes:** the black cube with four cables, in the game; the clay look for the player there (the clay sheet and `?clay` stay as they were). **Canonical:** `CLAY-STYLE.md` §10; `CHANGELOG.md`.

### 2026-12-26 — The robots play the knock-off brand 88 until the tournament
- **Context** (the owner): "Robots are too good. Make them use weaker cards."
- **Decision** (the owner): "the brand is like a cheap knockoff brand. It's called 88. And all the cards in it are like kind of mid. So I want the robots to use them.", then "have the robots use these cards until you get to the tournament arc, and you beat all of the followers in the arena, three times."
- **The agent's reading, to confirm:** every robot, the Circuit's and the arena's, plays 88 until the arena's four robots have each been beaten three times, which is as the arena reaches its stage 4; then the decks they have now.
- **Decision** (the owner, 2026-12-27): "Make all the robots weaker Suds and Gravel and brak are a lil harder": every robot's creatures lower in level until then too, those three staying a little above the rest.
- **The agent's, provisional:** the deck (3 JAB, 3 HUNKER, 3 STEADY, 4 energy), the 4 levels, and when a robot plays each card. Only 4 energy, since with the usual ten the free cards left all of it for second attacks and Ultimates and the robots hit harder than before.
- **Decision** (the owner, 2026-12-27, of DOUBLE EIGHT's eight budget cards): "Yes, they should play the new cards that we've been working on": one of each in every robot's deck until then (build `2026-11-17yc`); the tutorial's two battles keep the first three (the agent's).
- **Status:** Implemented (builds `2026-11-17xv` and `yc`); verified by `tests/deck88.js`. **Canonical:** `FACILITY-CIRCUIT.md` §2.13, The robots play DOUBLE EIGHT.

### 2026-12-26 — A dragged card is a spark ball, and a MOVE picks up the creature itself
- **Decision** (the owner): a dragged card "should not be a card because it ends up being two big and covers up a lot [...] a kind of translucent digital ball"; of four drafts of its words, D, wrapped round its side. Passed over: curved over the top, a ring round the middle, a tag beside it.
- **Decision** (the owner): "for the movement, you actually pick up the character model either from your hand cards or the movement card, or by picking up the creature and dragging him."
- **Decision** (the owner, 2026-12-27, of a creature let go of gliding home and leaving its glass copy on the hex chosen): "It should work that way for now".
- **Supersedes:** the small copy of the card under the finger; the plate's flat picture under the finger over the fight (`2026-11-17gq`). **Canonical:** `UI-STYLE.md`, What you drag in a battle; `CHANGELOG.md`.

### 2026-12-26 — AMBERLASH slithers as a snake does; the Technicians' Secondary cards show the attack they do
- **Decision** (the owner): "I don't like how amber slash, how he moves"; of four drafts (`design/evolutions/rock/walk/amberlash-moves.gif`), "AMBERLASH: real slither". Passed over: tongue pull, roll, heavy hop.
- **Decision** (the owner): "let's update the technician secondaries to where they match their actual in-game attack"; all seven drafts a yes (`design/cards/attack/drafts/followers11/sheet.jpg`).
- **Supersedes:** AMBERLASH twisting from side to side as it slides (`2026-11-17vl`); a new Secondary borrowing the old attack's picture. **Where:** `ROCK-LINE.md` §7; `ATTACK-CARD-ART.md` §4; `CHANGELOG.md`.

### 2026-12-26 — The colour links between creatures removed
- **Decision** (the owner): "I don't like linking [...] I don't understand that. I want to get rid of it, preferably, unless you can explain it and convince me to have it." The agent could not make the case: it was luck the player did not steer, it moved an average hit by under 1%, and it read as something the cards had done.
- **Supersedes:** THE COLOUR LINK (2026-12-25, "color links are cool"). A roll is its own creature's alone, both sides.
- **Canonical:** `DICE-CORE.md` (Links, builds, the first roll and dice energy); `CHANGELOG.md`.

### 2026-12-26 — The followers' own cards wear their species and element
- **Context** (the owner): "Base the follower cards on their element and species"; the energy, attack, MOVE and BLOCK cards are to get a new look.
- **Decision (the owner's):** the border is the species' and its colours and light the element's: GOLEM cracked stone, MOLLUSK dead volcanic rock ("A", of three; the pearl shell superseded), SPINE-LEG black armour with jointed legs, ELEMENTAL the element itself, JELLY dripping gel, DRONE machined metal ("The other five borders are good"). The SPINE-LEGS block in a defensive stance; ROTSHARD behind his own jagged crystals ("2").
- **Approved the same day** ("Yes to both, draw the rest of the creatures"): the full set of one creature a species, each BLOCK the creature itself braced; and an effect of its element round the edge of a card whose attack is an Elemental one, never a physical one, and round a card with a condition while the condition is met.
- **Status:** built for all thirty in `2026-11-17xn` (the owner: "Build them into the game once water and ground are done"), on the branch `claude/friendly-thompson-w581x0`, not on main yet. Source: `CARD-MAKERS.md` §4c, `../design/cards/species/`.

### 2026-12-26 — After a round nothing opens by itself: the recap is BATTLE LOG's
- **Decision** (the owner, of the ROUND RECAP panel: it "blocks a whole bunch of the UI"): "RECAP: into BATTLE LOG". Passed over: a short recap on the left; one line that fades.
- **Supersedes**, on the uniform battle screen, the end-of-round recap of 2026-12-22 (`CARD-BATTLES.md` §2.100). **Where:** `UI-STYLE.md`; `CHANGELOG.md`.

### 2026-12-26 — One price a card, and SELECT ANOTHER out of a creature's card
- **Decision** (the owner): the energy tab over each card and the row of crosses go ("the energy requirement on the cards at the top is cluttered, and the X on the card doesn't look like it belongs to the card"); a creature's card has a labelled way out in the corner left of its foot, which the owner circled ("it should be like view another creature or select another or return something easy to understand"), putting away the card "and all the selected cards" with it. Then: "Yes, put it live after Rotshard".
- **Superseded by it:** the cost tab and the cross emblems of `2026-11-17vq`; the ROSTER emblem in the card's corner.
- **Canonical:** `UI-STYLE.md` (A card's top is its price's alone; SELECT ANOTHER); `CHANGELOG.md` build `2026-11-17xb`. The look, the wording and VIEW ANOTHER on an enemy's card are the agent's, provisional (`OPEN-QUESTIONS.md`).

### 2026-12-26 — GOO PROXY the lens, and a DRONE
- **Decision** (the owner): of nine drafts, "GOO PROXY: 1, the Lens"; its species, "GOO PROXY: DRONE" (it was a JELLY); the lens "refracting a crystal that can't be seen. It's like another dimension", no fans; of four characters, THE LITTLE ONES: "That one looks super cool."
- **Why a DRONE:** the species with the fewest forms (the owner: "Check to see what types of species we need").
- **Replaces:** the frog (No. 853) and its species of the owner's roster chart. Built in `2026-11-17wp`, `GOO-PROXY-LENS.md`.

### 2026-12-26 — SUDS a submarine, DIVEPOD a sleek turtle
- **Context:** the owner: "suds is the scariest thing I've ever seen in my life"; "Dive Pod needs a new, cuter look. He looks kind of generic."
- **Decision (the owner's):** SUDS the yellow submarine ("Like the first direction"); DIVEPOD "more sleek like an apple product", then the turtle, of ten ("Okay, I like that turtle. Let's go with it."); its water jet fired forward, its body tilted ("I think he should tilt his body and launch that attack forward"), and straight at the enemy ("Needs to shoot more directly"). *Supersedes* the white pod of 2026-11-29 and its jet from the bubble hole.
- **Status:** Implemented in build `2026-11-17wj`; looks only. The jet leaving the crystal, the sizes and the timing are the agent's, provisional. Source: `FACILITY-CIRCUIT.md` §2.14, `WATER-LINE.md` §2b.

## DECISION: what elements, brands and species do with the deck; sponsors (2026-12-26, designed, not built)
- **Context:** the owner is redesigning the cards around the deck economy; an interview by question boxes, part by part.
- **Decision (the owner):** each element, each brand and each species has one habit with the deck and the discard pile; REDRAW rare; BURN for the battle; DUMP on both decks; any element may rarely burn the opponent's deck; one sponsor a deck, with a minimum of its cards, effects on the cards for playing several of a company's in one battle, and, apart from them, challenges that raise your reputation with a company and pay shards; OFFBRAND dropped.
- **Canonical:** `CARD-REDESIGN.md` §1b. The effects and the challenges themselves (§5) are the agent's draft.

### 2026-12-26 — UNDO on the battle screen, and END TURN waited for
- **Context:** a step in planning could be taken back only by RESET, a tiny mark on a follower's card; the last order given played the round out at once.
- **Decision (the owner's):** an undo for every step ("Undo the energy that went onto a follower, that type of thing"); the round waits for END TURN ("Wait for END TURN", picked by question box); undoing a follower takes back whoever "interacted with that follower or moved in their spot"; a finished creature's tile and card greyed, each with a slide to undo; the tile stays still under the finger with "a digital flicker effect".
- **Status:** Implemented in build `2026-11-17wu`, on the uniform battle screen. Supersedes "END TURN comes on its own" there. What hangs on what, one press a step, the distances and the flicker's look are the agent's, provisional. Source: `INSTINCT-BATTLES.md` §9.19b, `UI-STYLE.md` (the uniform battle screen).

### 2026-12-26 — A creature's card stands in its roster's place, on both sides, with what is on it inside
- **Context:** the uniform battle screen's pane of effects stood beside the roster, and an enemy's card on a pin beside its column.
- **Decision (the owner's):** "this little simplified effects tabs to be inside of this new player or creature roster card, and then this roster card is a pop-out that covers up the roster or hides the roster while it's out, and it does the same for the enemy or the opposing creatures. When you click on the creature, it pulls out the info page and hides the other creatures." Then, shown it: "whenever the amount of information on the card gets too long, you can simplify it. Each of those tabs can be simplified into their simplified jargon."
- **Status:** Implemented in build `2026-11-17wg`. Supersedes the pane on that screen and the enemy's card on a pin. Both cards out at once, what puts the enemy's away, where FORFEIT and END TURN go and the tiles' sizes are the agent's, provisional. Source: `UI-STYLE.md` (the uniform battle screen), `EFFECT-MARKS.md` §5b.

### 2026-12-26 — Effect marks: one symbol language for what dice and cards do, the enemy's too
- **Context:** an interview on readability; the owner: the hardest to read is "The symbol language of the upgrades from dice and cards in player cards and battle log", because "I don't know the symbols".
- **Decision (the owner's):** a symbol with short words; the simple effect on the follower's plate and the ability's own picture on a tap; not whether a die or a card did it; the log with the same symbols and the result; then, shown the draft of sixteen symbols, "Yes, build it, and show the enemy's marks too".
- **Status:** Implemented in build `2026-11-17wb` (the owner: "Yes, put it live"). The words, each card's marks, COIL's by class and the camera at rest set under the robot's card are the agent's, provisional. The uniform battle screen (`?uniform`): the owner, the same day, "Use the 16 symbols on the new battle screen too"; its own shorthand is superseded, implemented in build `2026-11-17wc` (where they stand on its blocks, the agent's). Shown it, the owner did not like the look of the pane a tap opens, and found the short words "redundant right next to the full text" on the player card: since `2026-11-17wd` the pane is a small sister of the player card (its layout the agent's), and the short words are not said beside the full ones. Source: `EFFECT-MARKS.md`.

### 2026-12-26 — The ROCK line's second attacks, abilities and Ultimates
- **Context:** the owner: "Now build their second attacks, abilities and Ultimates", after the interview of the same day; four shapes asked by question box.
- **Decision (the owner's):** GRINDSTONE's frenzy a straight line; CAPSTONE stores up to 2 charges, +50% each; AMBERLASH hidden is still hurt by an area; AMBERLASH's sweep a half circle, 4 deep, pushing 2.
- **Status:** Implemented in build `2026-11-17vq` for the test chamber, both sides (the owner: "Push"); names, costs and the other numbers the agent's, provisional. Source: `ROCK-LINE.md` §8.

### 2026-12-26 — The ROCK line and every card in the test chamber
- **The owner:** "Yes, put all three in the test chamber"; "Just put all the cards in there, and all the creatures thusly."
- **Decision:** GRINDSTONE, CAPSTONE and AMBERLASH made in the test chamber with their everyday attacks, ROCK's energy card and ward with them; the chamber gives every tactic card and every equip card. ROCK stays not found: players get nothing of it.
- **Status:** Implemented in build `2026-11-17vl` (the owner: "Push"); names and numbers provisional. Source: `ROCK-LINE.md` §7, `TEST-CHAMBER.md` §4.

### 2026-12-26 — The ROCK line's three creatures, by interview
- **Ask:** the owner's three pencil sketches; "Yes it's the rock line, interview me".
- **Decision:** GRINDSTONE the Brawler (Elemental), CAPSTONE the Mage (Golem), AMBERLASH the Technician (Mollusk): their looks, attacks, abilities and Ultimates in words; ROCK's everyday hits put on no status; AMBERLASH plain ROCK, its lightning tongue only its look.
- **Their looks:** approved the same day as 3D drafts, in blue-grey slate (the interview's warm brown superseded).
- **Status:** Designed in part; the three and their everyday attacks in the test chamber the same day (above). Source: `ROCK-LINE.md`.

## DECISION: a fight lost in The Underground sets you down in the clinic (2026-12-27, build `2026-11-17yj`, branch `claude/sharp-meitner-whvn59`)
- **Context:** the clinic went live the same day (`2026-11-17yf`); a loss still sent you to the Crystal upstairs, and you had to go back down and follow the shouting. The owner: "whenever you lose your followers, lose a fight in Underground, you teleport to the clinic".
- **Decision:** the whole squad down to a robot of The Underground: you wake in HIT and STAND's clinic, your squad beside you at full health, and they start on you. Upstairs, the Crystal as before; a battle you walk out of moves nobody.
- **The agent's, provisional:** the spot (before the table), the words over it.
- **Status:** Implemented and Verified (`tests/clinic.js`; a real loss in a browser).
- **Supersedes,** in The Underground only, "Back to the Crystal with you" (2026-12-04, `INSTINCT-BATTLES.md` §9.16), and in part "HIT AND STAND: you hear them" (2026-12-26).
- **Canonical:** `FACILITY-CIRCUIT.md` §0.

## DECISION: HIT and STAND's clinic built (2026-12-26, build `2026-11-17yf`, branch `claude/sharp-meitner-whvn59`)
- **Context:** the character interview and the look (pair A) answered the same day; the owner: "Yes, build HIT and STAND's clinic".
- **Decision:** built as the interview has it (`FACILITY-CIRCUIT.md` §0, BUILT): the door after your first loss in The Underground, the shouting down the hall, one tip from the fight you lost and one on the rival, something new at each loss, gossip and bickering otherwise, both taking the credit, the last word. The agent's choices, provisional: a battle you walk out of is no loss; the way in from the High Ledge Room opens with the door; the room is named The Clinic.
- **The lines** (91; the first scene the owner's pick, the rest the agent's): shown to the owner as a numbered sheet and approved as they are, 2026-12-27 ("Push it").
- **GRAVEL**, found walled off by rubble while testing, stays where he is (the owner, 2026-12-27: "Gravel is fine where he is").
- **Status:** Implemented and Verified (`tests/clinic.js`); on main 2026-12-27. Not built: JACKPOT's rigged fight, WIRETAP's job.
- **Canonical:** `FACILITY-CIRCUIT.md` §0.

## DECISION: the healing bay removed; HIT and STAND give advice instead of healing (2026-12-26, build `2026-11-17wl`, branch `claude/sharp-meitner-whvn59`)
- **Context:** since every battle ends with a full heal, nothing was left for the Experiment Lab's healing bay to heal, nor for HIT and STAND, The Underground's healers (designed 2026-12-19, not built). The owner: "Interview me about the healing bay".
- **Decision** (question boxes, two rounds): **"HEALING BAY: take it out"**, **"BAY'S SPOT: open floor"**. **"HIT AND STAND: after a loss"**, **"rival advice"**, **"you hear them"**, **"the rigged fight"**: their door opens after your first loss in The Underground (JACKPOT's rigged fight counts), you hear them shouting, HIT tells you how to hit harder against whoever beat you and STAND how to survive them.
- **Alternatives passed over:** the bay a boost pad, a bonding spot or scenery, or run by a nurse robot or by HIT and STAND; HIT and STAND the only healers, fixers before a fight, or dropped; for the spot, the Cold Storage's stairs, a conversion machine, a breeding nest.
- **Status:** the removal Implemented and Verified (`tests/hexfloor.js`); HIT and STAND Designed in part, nothing built.
- **The character interview, the same day** (4 rounds, `FACILITY-CIRCUIT.md` §0): HIT a loud garage boss, short and wide; STAND a tired night doctor, tall and stooped; best friends who each call the other a fraud; tips from the fight you lost and the rival who beat you, new after every loss, never about a rival you have not fought; the clinic split by a strip of tape. Drawn first: pair A approved (HIT the toolbox itself on boots, STAND a ward's drip stand with an old monitor for a head). Not built.
- **Supersedes** the healing bay of 2026-12-11 and 12, and HIT and STAND's healing and their door for a hurt follower of 2026-12-19.
- **Canonical:** `FACILITY.md`, `COMBAT.md` §10b, `FACILITY-CIRCUIT.md` §0.

## DECISION: followers are back at full health after every battle (2026-12-26, build `2026-11-17vb`, branch `claude/sharp-meitner-whvn59`)
- **Context:** a follower knocked out came back at full health at the battle's end (2026-12-06), but one still standing kept its wounds, so surviving hurt was worse than falling.
- **Decision (the owner):** "After each battle, the followers' health should uh, heal up completely."
- **The agent's, provisional:** however the battle ends, a forfeit too (as the knocked-out rule); a burn or a poison still on a follower goes with the wounds; the followers of that battle only; the green +n over each.
- **Leaves open:** what THE HEALING BAY is for now (`OPEN-QUESTIONS.md`).
- **Canonical:** `INSTINCT-BATTLES.md` rule 31. **Code:** `js/cardbattle.js` `cardBattleMendSquad`. **Tests:** `tests/forgood.js` WHOLE AGAIN.

## DECISION: one deck, one hand, a discard pile, no SHUFFLE (2026-12-25, build `2026-11-17vc`)
- **Context:** the owner wants an economy of cards: what is used is gone to a pile, you are warned as you run low, and only cards and creatures that recycle bring anything back.
- **Decision (the owner):** energy cards drawn into the hand with the tactic cards; five at first, then the Instinct level a turn; seven at most; an empty deck draws nothing; no SHUFFLE card; a glowing deck and one short line; what recycles returns by your pick, into the deck. Which creatures recycle: a later interview, "not just technicians".
- **Supersedes** the energy bank fed by Instinct, the caps at the Instinct level, the bank's opening energy, the followers pulling energy in slot order, and SHUFFLE (`INSTINCT-BATTLES.md` §9.44, §9.46, §9.47).
- **The agent's, provisional:** `DECK-ECONOMY.md` §3.
- **Canonical:** `DECK-ECONOMY.md`. **Code:** `js/cardbattle.js` ONE HAND. **Tests:** `tests/onehand.js`.

## DECISION: no dice before round 3 (2026-12-25, build `2026-11-17ut`)
- **Context:** the owner, playing: the enemy rolled first, and "the dice rolls have no effect if you're not near somebody". The robot's round 1 roll went off by itself; the player's waited for a tap on ROLL.
- **Decision (the owner):** "no dice rolls until [...] the beginning of the third turn, I think". Both sides.
- **Supersedes** round 1's one roll a side ("maybe one roll on round one", the same day), kept behind `DICE_BATTLE.openRoll`.
- **Canonical:** `DICE-CORE.md`. **Code:** `js/dicecore.js`, `js/cardbattle.js` `_cbDiceOpenOk`. **Tests:** `tests/cardbattle.js` NO DICE BEFORE ROUND 3.

## DECISION: one script for every card's words, and a see-through pop-out beside a tapped card (2026-12-25, build `2026-11-17us`)
- **Context:** the owner could not tell from ATTUNE's card what it does: "it was the wording that confused me [...] some sort of easy to read script that works well for all cards."
- **Decision (the owner):** the script goes on every card; a tap makes a card bigger with its explanation "all right next to it", no info button, a tap away closes it; the pop-out is small, see-through and usable in the battle; it tells what a player might not know about the rules, and what earns Instinct with another card.
- **The agent's, provisional:** each card's exact words and tips; the pane's size (252 points).
- **Supersedes** `CARD-READABILITY.md` §4.3's wording rules. No rule, cost or number changed.
- **Canonical:** `CARD-WORDS.md`. **Code:** `js/cardinfo.js`, the words where they were. **Tests:** `tests/cardinfo.js`, `tests/cardface.js`.

## DECISION: a gear card is on one creature at a time (2026-12-25, build `2026-11-17uu`, branch `claude/friendly-thompson-w581x0`)
- **Context:** the owner: "Make it to where when you're equipping a card, make sure that it shows you items that are equipped to other creatures that you can equip to the creature that you're adjusting." Until then any number of creatures could wear one card (the agent's rule of 2026-11-01), and the screen did not say who wore what.
- **Decision (the owner):** "Move it over": tapping a card another creature wears takes it off that creature and puts it on this one. The owner was told in the question that a card could then be on one creature only, and that creatures sharing one would keep one between them. (Passed over: both wearing it, as it was; a swap.)
- **The agent's, provisional:** which creature keeps a card an old save shared (the first in the roster's order: the squad by its place, then the evolved, then the highest level; the screen says how many came off); a creature on its way back from a fall can have its card taken too; the free cards first; ALL, FREE and ON OTHERS; the type word WORN hidden on this screen, since every card said it.
- **Supersedes** "any number of units may wear it" (`TUTORIAL.md` §18, `OPEN-QUESTIONS.md`) and EQUIP NOW's "the same card can go on more followers" (below), in the players' game. The 2D game keeps the old rule.
- **Code:** `js/cards.js` `equipOneEach`, `equipWearer`, `equipTakeOff`, `equipOneEachSettle`; `js/cardsui.js` `_cpRender`, `_cpTabs`. **Tests:** `tests/oneeach.js`. **Canonical:** `UI-STYLE.md` "The equip library in glass".

## DECISION: GOLEM's own rules, by interview (2026-12-25, build `2026-11-17ux`, branch `claude/sharp-meitner-whvn59`)
- **Context:** the owner: "interview me about the changes that need to be made regarding golems". GOLEM (six forms since QUILLSTONE joined) had the Elementals' row and lean, no battle trait, no card, and a placeholder card look, all the agent's since 2026-12-24.
- **Decision (question boxes, each naming GOLEM):** the row **"GOLEM: cracked by force"** (weak to Crushing and Earthquake, resists Piercing and Projectile); the lean **"GOLEM: +1 toward SP.ATK"**, kept; a trait, **"GOLEM: draft traits to pick"**, then **"GOLEM: SETTLED WEIGHT"** (pushes and pulls move a GOLEM 1 hex less; a 1-hex push does nothing); a card **"GOLEM: none for now"**; the members **"GOLEM: keep all six"**; QUILLSTONE's attack card **"QUILLSTONE: redraw the card"**; the card look **"GOLEM: show me drafts"**, the emblem **"GOLEM: cracked boulder"** and **"GOLEM: rune stone"**.
- **Not chosen:** the row kept as the Elementals', or "stone doesn't burn" (resisting Slashing and Elemental); the lean even or −1; four GOLEM cards drafted; the traits HOLDS ITS GROUND (an Instinct tick for holding a hex beside an enemy), STONE SKIN (the first hit a round 15% less), SLOW-BANKED ENERGY (energy kept while it stood still); the stone-block figure and stone fist emblems.
- **The agent's, provisional:** SETTLED WEIGHT's 1 hex; a push held in full is no knockback (no Instinct tick for it), as STANDING ORDER; the log's and floating word's text; the card-look drafts and the card picture's lights.
- Affected: `js/damage.js`, `js/cardbattle.js` (`_cbSettled`), `js/circuitcards.js` (`_ccPullGain`), `tests/damage.js`, `tests/groundmoves.js`, `tests/cardbattle.js`; `COMBAT.md` §7, `INSTINCT-BATTLES.md` §5b, `QUILLSTONE-GOLEM.md`, `OPEN-QUESTIONS.md`. Status: **implemented** (the row, the lean, the trait). **Then, of the drafts:** "GOLEM: B, basalt" (a cracked boulder, basalt columns, `#aaa39b`; not chosen: A, the boulder on sandstone; C, the rune stone on moss stone) and "QUILLSTONE: yes, use it": both built (`js/cardart.js`, `img/cards/attack/quillstone_ember_slash.png`). **Then, of B's columns:** "kind of looks like dragon scales at that point, or scales. I don't like it. Make it look more like brick." A plain brick wall was built, and turned down too: "make it look like ancient brick, like big giant bricks put together irregularly, like Machu Picchu [...] ancient relics, stuff like that. This looks like freaking the middle of a Chicago alleyway" Ancient fitted stonework came next, drawn flat, and of it: "give it more real texture. Dude, it looks like a cartoon." The texture is that stonework baked as real stone now (`design/cards/golem/bake_stone.js`, `js/golemstone.js`), laid under a follower's element and class, B's emblem and colour kept; the six-sided columns, the brick wall and the flat drawing are **superseded** (do not bring them back). The carvings on it are the agent's, provisional.

## DECISION: QUILLSTONE is a GOLEM, in dark basalt (2026-12-25, build `2026-11-17ur`, branch `claude/sharp-meitner-whvn59`)
- **Context:** the owner: "Let's look into quillstone should be a golem". QUILLSTONE, the fire Brawler, was SPINE-LEGGED, a black cut gem with pale lines on its edges.
- **Decision (the owner, by question boxes):** "QUILLSTONE: species only" (GOLEM's d6 and ANCHOR, its row and lean, its cards), "No look change" to its shape, but "dark basalt, red crystals" and "Texture changes ok, could make it less robot looking"; then "Dark body"; of three drafts, "QUILLSTONE: C" (a coarse dark stone, deep red crystal quills, no cracks), "QUILLSTONE: keep stone spikes".
- **Alternatives:** a new golem body (a stone humanoid, a rock beast, stone limbs, a living boulder), not taken; drafts A (its quills as they were) and B (glowing red cracks), not picked.
- **Canonical:** `QUILLSTONE-GOLEM.md`. **Code:** `js/cards.js` `EQUIP_FORM_SUBCLASS`, `js/dicecore.js` `DICE_FORM_FAMILY`, `design/evolutions/forms15.js` No. 958 (`_basaltGem`, `_redCrystalMat`), `design/evolutions/bake.js`. **Open:** GOLEM's own rules (`OPEN-QUESTIONS.md`).

## DECISION: every card is made by one of seven rival companies (2026-12-25, build `2026-11-17uo`)
- **Context:** the owner wanted the cards "futuristic, commercialized", with "different suppliers, different manufacturers", as Borderlands and Destiny have for their guns.
- **Decision (the owner):** the seven-maker draft goes into the game ("I say cook"), for the cards still in the game only ("Don't make the cards that were removed").
- **The agent's, provisional:** the names, slogans and products, and the maker by what the card does. A look only: no rule reads a maker.
- **Supersedes** the flat face's symbol in a hexagon (`CARD-READABILITY.md` step 3, "A: Flat") for these cards; its reading order, words and type tags stay.
- **Canonical:** `CARD-MAKERS.md`. **Code:** `js/cardmakers.js`. **Tests:** `tests/cardmakers.js`, `tests/cardface.js`.

## DECISION: a Mage's Secondary reaches 4 hexes (2026-12-25, build `2026-11-17uj`)
- **Context:** the Mages' basic shot stops at 3 hexes, but their Secondaries reached 4 to 7, so one could hit from across the field.
- **Decision (the owner):** 4 hexes for every Mage's Secondary, on both sides ("Yeah, that'll probably be good", to the agent's proposal). Ultimates keep their own reach, since they take many rounds to pay for.
- **Canonical:** `CARD-BATTLES.md` §2.92b. **Code:** `js/cardbattle.js` `_cbMageCap`, `js/cardshapes.js`. **Tests:** `tests/cardbattle.js`, `tests/groundmoves.js`.

## DECISION: HEXFIRE costs 2 energy, not 1, and EMBER HOOD is SLOW (2026-12-25, build `2026-11-17ue`)
- **Context:** the owner was hit by an enemy Mage in the first round and asked whether Mages reach only 3 hexes. The basic shot does; HEXFIRE (EMBER HOOD's Secondary) reaches 7 and cost the 1 energy each side opens a battle with.
- **Measured** (TOASTY's second stage, 14 fights each): against one follower he cast it in round 1 in 14 of 14; against a squad of three, from round 2. At 2 energy: never before round 3 in either.
- **Decision (the owner):** "That move should cost more". The number, 2 (what most Mages' Secondaries cost), is the agent's, provisional. Both sides pay it.
- **Decision (the owner):** "And maybe nerf his speed too": SLOW in card battles, 1 hex a MOVE and later in the order, on both sides. How much is the agent's, provisional; its pace on the map is unchanged, so yours keeps up with you.
- **Canonical:** `INSTINCT-BATTLES.md` §2.7a. **Code:** `js/cardbattle.js` `ENERGY_COSTS`. **Test:** `tests/cardbattle.js`.

## DECISION: the robots' dice are BALANCED too (2026-12-25, build `2026-11-17uh`)
- **Context:** with no play style picked made BALANCED (below), a robot's form alone took its die from its personality: Brawlers RECKLESS, half the Mages CAUTIOUS.
- **Decision (the owner):** "Make robots BALANCED too". Passed over: leaving them; a style for each robot.
- **Effect:** both sides' unpicked followers roll the same kind of die; no robot rolls DOUBLE or FUMBLE by its die's behavior.
- **Canonical:** `DICE-CORE.md`; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/dicecore.js` `diceTraitOf`. **Test:** `tests/dicecore.js`.

## DECISION: no play style picked is BALANCED, the die too (2026-12-25, build `2026-11-17ua`)
- **Context:** INFO could say CAUTIOUS under a follower's name (its die, from its personality) and "Play style: BALANCED" below.
- **Decision (the owner):** "BALANCED everywhere", of a follower whose style was never picked. Passed over: its personality everywhere.
- **Effect:** such Brawlers lose the RECKLESS die (DOUBLE, FUMBLE), half such Mages the CAUTIOUS one, until a style is picked. The robots' forms were left as they were, not asked of; *superseded the same day*: BALANCED too (above).
- **Supersedes** the personality fallback of 2026-12-24 for the player's followers. **Canonical:** `DICE-CORE.md`. **Code:** `js/dicecore.js` `diceTraitOf`. **Test:** `tests/dicecore.js`.

## DECISION: a robot throws away a card it could not use when its hand is full (2026-12-25, build `2026-11-17tz`, branch `claude/element-chart`)
- **Context:** the CORE CARRIER could play no card in a whole battle. At Instinct 1 a hand holds one card; it drew BACKLASH (only once its form is struck), nobody struck it, its blocked attacks earned no Instinct, and it could discard only a card it could not pay for.
- **Decision** (the owner: "Yes"): with its hand full and no card played that round, a robot dulls one card and draws another next round. Every robot; a CHANNELER saving on purpose keeps its hand.
- **Adds to** "Yes, at most one, too expensive" (2026-12-19): still at most one a round, the too-dear one first.
- **The agent's, provisional:** the one held longest goes; the words NO USE FOR IT.
- **Canonical:** `TACTIC-VETTING.md` (The robots' discard). **Code:** `js/circuitcards.js` `_ccDull`, `_ccStuck`. **Test:** `tests/cardbattle.js` A STUCK HAND.

## DECISION: the Ultimates' and the dice colours' icons redone from game-icons.net (2026-12-26, branch `claude/friendly-thompson-w581x0`, build `2026-11-17vv`)
- **Intent** (the owner, marking up a sheet of every icon): "I don't like the dice colors section. I don't like any of those"; "I don't like the ultimates. We need to redo the ultimates icons to the new look"; "The old icons for the card sets"; "It doesn't necessarily get those old icons from the cards, but it uses the same sort of free library that those were from". WHO A CARD HITS: "That one's fine", unchanged.
- **Decided:** new symbols for both, from the cards' free library, not the cards' own. The dice's five are animals, over a set of gear ("Yes, push it with the animal dice icons"). **The agent's, provisional:** each Ultimate's symbol, the glass finish, and showing an Ultimate's on the INFO page and in the evolve room.
- **Canonical:** `UI-STYLE.md` "The glass gems". **Code:** `js/cardicons.js`, `js/party.js`, `js/dicecore.js`, `js/unitinfo.js`, `js/evolveroom.js`. **Test:** `tests/index.js`.

## DECISION: the week's screens in one glass, with the glass gems (2026-12-25, branch `claude/friendly-thompson-w581x0`, build `2026-11-17ty`)
- **Context:** the owner: "Can you go through all of the UI designs that were conducted within the last week and make adjustments to them that best suits the direction you would have taken? Give me some juicier icons and fix it up in that glass aesthetic that you have got me addicted to."
- **Decision:** the direction is the agent's by the owner's word: one icon set for every screen, one head and tab shell for the card screens, one gold glass for what is chosen, the last flat panels in glass. Looks only; no rule, number or save changed.
- **Kept, the owner's of the same week:** the roster grid by class with DICE › as words, FORFEIT, the robot card's rectangle with two corners cut, the collection's grid with the card at the side, the dice's faces, the shard "twin and chip", bloom's three crystals, neutral's hexagon, the cards' own symbols.
- **Provisional, to approve or change:** `OPEN-QUESTIONS.md` "the glass gems".
- **Canonical:** `UI-STYLE.md` "The glass gems and one shell for every screen". **Code:** `js/icons.js`, `game.html`, `js/uikit.js`, `js/facility.js`. **Test:** `tests/glass.js`.

## DECISION: STONEPETAL is a stone tulip (2026-12-25, build `2026-11-17tt`)
- **The owner:** a pen sketch and "it's a stone tulip with pink grass hairs on the head and around the base"; "rocks and shuffles", "body slam", "digs in", "blooms open", "match the tulip", "no face"; then a dark, plain, thick shell, not a ball, opening only a little, and thick outlined grass, three blades on top and a few patches below.
- **Supersedes** its look of 2026-11-08 (No. 914, the rocky tick with square pink crystals) and the crystals of its rocks. Its rules and numbers stand. Source: `STONEPETAL-TULIP.md`.

## DECISION: safe after release, a hold cannot repeat at once (2026-12-21, build `2026-11-17tr`, branch `claude/zen-cerf-3m8mq5`)
- **Context:** the owner, of a battle with the ICE CARRIER: "it'll like freeze up [...] the turns are skipping because the players are stunned". Measured: its FROST MAW's ABSOLUTE ZERO (up to 3 within 3 hexes, 3 turns, 6 energy, the Maw the fastest) swallowed your squad again the round it was let go, for good; and its RIMESTAR stood out whole turns going for one inside (fixed apart: "None held is prey").
- **Decision** (asked by a question box; the owner: "Safe after release"): one let go by a hold (ABSOLUTE ZERO, CONSUME), either side's, cannot be held again in the round it is let go nor the next (`CARD_ULT.safeTurns` 2); a card battle only. A hold's card with only such ones in reach says JUST LET GO · SAFE FOR NOW.
- **Alternatives passed over:** a shorter hold in a battle (1 turn); the robots alone holding back 3 rounds; leaving it.
- **The agent's, provisional:** the words JUST LET GO · SAFE FOR NOW; "2 turns" read as the round it is let go and the next (measured: 3 or 4 turns free between two holds in a 16-round fight, it was 1).
- **Canonical:** `CARD-BATTLES.md` "None held is prey" and the Ultimates' table. **Code:** `js/cardults.js` `cardUltLetGo`, `cardUltHoldOk`; `js/cardshapes.js`; `js/elements.js`. **Test:** `tests/arenabots.js` NONE HELD IS PREY.

## DECISION: THE ENERGY CONDUIT, the bank and Instinct on the roster's shelf (2026-12-21, branch `claude/friendly-thompson-w581x0` over build `2026-11-17mu`, not stamped)
- **The owner:** "I want the instinct to tie into the decks at the very bottom left"; of three drafts **"C: The strip on the shelf"**; then "energy should be incorporated into that as well. It doesn't have to be a little rotating energy bank [...] This whole little diagram down here should look really cool. And it doesn't have to involve deck"; of three more, "I like 2" (the conduit tube) with "a bar that has numbers attached to it and a little pulley tab"; then "never mind with the pulley tabs [...] make it like square or slanted rectangle chips for each energy with an icon and have it somewhere on there it says like take energies or taking energy to your follower".
- **Decision:** in the glass look, the energy bank is one piece docked on top of the roster's shelf at the bottom left: Instinct a gold gauge at its left end (the level, its ticks as arcs), a glass tube from it in which each energy is a slanted chip in its element's colour with its icon, an empty slot for each the cap has room for, n/CAP at the right, DRAG ENERGY ONTO A FOLLOWER over it in your planning. One drag lays one energy on a follower, as before. Instinct's strip under the banner is away; THE LINK flies from the gauge into the tube; the log moves up into the top left corner. With `?glass=off`, unchanged (the ring at the top left, the strip under the banner). **Supersedes in part** "the battle screen's top corners" below (the bank's place in the corner, the same day).
- **Passed over:** drafts A and B for Instinct; power cells (1) and crystal sockets (3); pull tabs that pull all the energy of one element at once.
- **The agent's, provisional:** every size and colour, the shimmer, the slots, the words, the gauge's arcs.
- **Canonical:** `UI-STYLE.md` "The energy conduit on the roster's shelf"; `INSTINCT-BATTLES.md` §9.44. **Code:** `js/cardfan.js` `_cfBank`, `_cfBankDock`, `_cfInstGauge`, `_cfLink`; game.html `#cbBank`, `.cbk-tube`, `.cbk-inst`, `.cbk-slot`, `.cbk-hint`, `.cb-inst`, `.cb-peek`.

## DECISION: the battle screen's top corners, each corner a job (2026-12-21, build `2026-11-17mu`, branch `claude/friendly-thompson-w581x0`; **Superseded in part the same day** by THE ENERGY CONDUIT above: the bank went onto the roster's shelf, the log alone in the top left corner; the camera's bar stands)
- **The owner:** "absolute chaos on the battle screen when it comes to seeing the energy bank and the little camera shifting switches and everything clustered at the top left. So let's redesign that for small iPads as well as regular size iPads." Of three drafts on the real page at an iPad mini's sizes: **"B: each corner a job"**.
- **Decision:** in the glass look, the energy bank in the top left corner with the log's last lines under it, 300 px wide; the 3D view's four camera buttons one glass bar in the top right corner (the round canvas buttons not drawn meanwhile). Outside a battle and with `?glass=off`, unchanged.
- **Passed over:** A, one tidy column at the top left (the bank, the log and a camera bar stacked); C, the camera tucked behind one button that opens its four.
- **The agent's, provisional:** the sizes, gaps and icons; a long log line wrapping onto a second.
- **Canonical:** `UI-STYLE.md` "The battle screen's top corners". **Code:** game.html `#cbBank`, `.cb-peek`, `.cb-cam`; `js/cardbattle.js` `_cbMake`; `js/view3d.js` `view3dCamBar`, `view3dDrawButtons`.

## DECISION: the card shop in glass, a storefront; BROWSE merged into SINGLES (2026-12-21, build `2026-11-17mt`, branch `claude/element-chart`)
The owner asked for the card shop in the glass look, "more streamlined and contemporary", and picked by question boxes a storefront (pack tiles, cards under them, SELL a tab), three tabs (BROWSE merged into SINGLES), a tap on a card opening it big with one BUY (a second tap confirms; the grid only price tags) and the Stocker small with lines; of the drafts: "Build it", TODAY'S MOVERS under the packs, YOUR CARDS kept. No rule changed. The lines, the movers' rule and the tiles' colours are the agent's, provisional. `CARD-SHOP.md` §5.

## DECISION: the equip library in glass (2026-12-21, build `2026-11-17mx`, branch `claude/zen-cerf-3m8mq5`)
- **Context:** the owner: "Next, can we work on that equip library? Make it [glass], make it more appealing"; asked by question boxes, then drafts A and B.
- **Decision:** glass like the member card; the slide row kept, a tap puts a card on; the card worn pinned at the left (draft B: in a column with the follower) while the others slide, each saying what it replaces; cards it cannot wear stay hidden; the centre card bigger, the follower at the top, each card glowing in its colour; every picker on the screen in the same look. "I like B, but one of the cards [...] cut off a little bit. Just fix that": the row three card slots wide, no card cut.
- **Alternatives passed over:** a grid with a big preview, a grid tapped to equip; a line under each card only, a first tap to compare; cards it cannot wear shown greyed; copies held on each card; draft A (the follower in a strip, the worn card full size).
- **The agent's, provisional:** the sizes, glow, dimming, the upright strip. **Open:** the card faces' WORN line in the library.
- **Canonical:** `UI-STYLE.md` "The equip library in glass". **Code:** `js/cardsui.js` `_cpSide`, `_cpCentre`, `_cpRender`; `game.html`.

## DECISION: the member card on the fly in glass (2026-12-21, build `2026-11-17mv`)
- **Context:** the owner: "that bigger pop-out menu needs to be redesigned to match the new glass aesthetic, and needs to be reworked a little bit, so give me the interview".
- **Decision:** bottom left as before, shorter; a ✕ in its corner; a framed picture with its level, kind and element at its top; EVOLVE an all-caps icon button under it only while it can evolve; HP, XP, POWER and SPEED as bars, POWER and SPEED full at the best in the game at the level cap; its map utility, information only (FAULTLINE no map utility); its stance four icon buttons with a word; its equip cards as tabs (picture, name, words); DISMISS one small button; off the card: its tags, its attack choice, MOVE TO. **Passed over:** bigger and centred, a side panel; layout B; an EVOLVED plate once evolved; MOVE TO kept. A slot opens the library of cards, the card picker, in place of a list under it (the owner, after the build: "a new screen that has a library of possible choices"). **Canonical:** `UI-STYLE.md` "The member card on the fly in glass". **Code:** `js/squadfly.js`, `game.html`.

## DECISION: followers show only their name on the map (2026-12-21, branch `claude/start-game-project-HSh7Z` over `2026-11-17mo`, not stamped)
- **The owner:** "The followers should not have ultimate bars that charge up on the world map. They have little blinking indicators above their head that need to be removed. They don't really need any sort of bar, maybe just something that says their name."
- **Decision:** out of a card battle your followers draw no Ultimate, health or XP bar over their heads (nor the ▲), only their name plate: own name, else form's name, else class; no level. Battles, robots' forms and the website's background unchanged; the charge kept in the data.
- **The agent's, provisional:** the status chip kept over the plate; the plate's place and style unchanged.
- **Canonical:** `UI-STYLE.md` (the squad bar's notes, "Over a follower on the map"). **Code:** `js/draw.js` `followerShowsNameOnly`, `_drawVirus`; `js/levels.js` `followerMapName`, `drawUnitTag`.
## DECISION: followers evolve at any level (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17mm`, not stamped)
- **The owner:** "we should make it to where the followers can evolve whenever"; asked: "Any level, still an energy chip", "Anywhere out of battle", "Keeps its level", "Yes, eggs too".
- **Decision:** no level to evolve (was 8): one energy chip of the element given up, out of a battle under way, anywhere; it keeps its level; an egg can evolve the moment you have it. The Circuit tutorial's hold until the Crystal's beat stays. **Supersedes** `INSTINCT-BATTLES.md` rule 12's "at level 8 or above".
- **Canonical:** `INSTINCT-BATTLES.md` §9.48; `ENERGY-CARDS.md`. **Code:** `js/energy.js` (`ENERGY.evolveLevel` 1), `js/levels.js` `xpProgress`, the words in `js/cardsui.js`, `js/commandcenter.js`, `js/squadfly.js`, `js/infodex.js`, `js/unitinfo.js`, `js/recruit.js`, `js/tutorial.js`.
## DECISION: the bank and the hand capped at your Instinct level (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17mi`, not stamped)
- **The owner** (after playing: "One thing I noticed is that the energy somehow in my bank rose above my instinct level."): "Cap, energy and my energy Bank at my instinct level and my card count"; "Yes, hand = Instinct too".
- **Decision:** the energy bank holds your Instinct level (was level × 2), energy over it lost and said; the hand holds your Instinct level (six at the top; was six at every level), a draw over it left on the deck, a hand already over it kept; the robots by the same rule at their own level. **Supersedes** the cap in the decision "energy from Instinct into a bank" (below) and the hand of six of "one deck, a hand of six" (2026-12-19).
- **The agent's, provisional:** CAPACITOR's 2 obey the cap; UPLINK, SLEIGHT and LUCKY DRAW held by the cap (so add nothing while the hand is at its level: `OPEN-QUESTIONS.md`); SECOND WIND's card and energy given back not cut.
- **Canonical:** `INSTINCT-BATTLES.md` §9.46; `TACTIC-VETTING.md`; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/cardbattle.js` (`ENERGY_BANK.cap`, `_cbHandMax`, `_cbPileDraw`), `js/circuitcards.js` (`_ccBankCap`).
## DECISION: whole Instinct ticks; a big hit a third; no Instinct words in a zoom (2026-12-20, build `2026-11-17mi`)
- **The owner** (the open-questions interview, by question boxes): "I don't like have ticks on instinct. I just we just need to full ticks"; a status "1 tick each"; a Spine-legged block "+1 (a block worth 2)"; a level "Keep 3 ticks a level"; a big hit "A third"; the words in a zoom "Hide Instinct words"; the pace "It's fine"; the pair "Both, if near (keep)".
- **Decision:** nothing earns half a tick: a harmful status 1 tick, a Spine-legged block 2 (a robot's Spine-legged form's too), 3 ticks a level; the camera's big hit at a third of the target's most health; no `+1 INSTINCT` words while the camera is in close.
- **Canonical:** `INSTINCT-BATTLES.md` §9.45; `CARD-BATTLES.md` §2.99; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/cardbattle.js` (`INSTINCT`, `INSTINCT_BLOCK`, `_cbInstBlockN`, `CARD_BATTLE.bigCam`, `cardBattleBigHides`), `js/circuitcards.js` (`circuitInstTick`).
## DECISION: a push by its own side is no knockback for Instinct (2026-12-20, build `2026-11-17mv`; made as `2026-11-17mo` on the branch, a letter main used first)
- **The owner** (asked: if your own card pushes one of your followers, should the robot still get its knockback tick?): **"No"**.
- **Decision:** a push or pull by a fighter's own side earns neither side Instinct; only a push by the other side is a knockback that counts. **Canonical:** `INSTINCT-BATTLES.md` §9.45. **Code:** `js/cardbattle.js` `_cbPushOwnSide`, `cardBattlePush`.
## DECISION: being pushed around earns nothing, but for a JELLY (2026-12-20, build `2026-11-17ml`)
- **The owner:** "No creature should get instinct from being pushed around"; then, of JELLY: "like spine legs do whenever they perform a block they increase their instinct. Let's maybe make it toward jellies if they get pushed around they increase their instinct automatically"; the knockback on an enemy "OK"; MOLLUSK's swap "Nope because it withdrawals your other follower cancelling it out".
- **Decision:** a JELLY pushed or pulled by the other side earns its side 1 tick (yours or a robot's); no other creature earns for being moved (MOLLUSK's push, pull and swap hook removed, never built); pushing an enemy still earns the pusher's side its knockback tick. A follower's step of its own is no knockback. **The agent's, provisional:** 1 tick; only the other side's push. **Canonical:** `INSTINCT-BATTLES.md` §5b, §9.45. **Code:** `js/cardbattle.js` `instinctJellyPushed`, `cardBattlePush`.
## DECISION: GRID LINK's borrowed energy goes home on RESET (2026-12-20, same branch; a bug fix)
- **The owner:** "whenever I hit the refresh on my follower in a battle, after I've given him some order, it takes away the ion orb energy that I obtained that turn, and it puts it somewhere mysterious. It should just put it back onto my creature that obtained it."
- **Found:** with GRID LINK on, an order paid with a teammate's energy moved that energy onto the one ordered; taking the order back left it there. Now the borrowed cards go back to the follower they came from, as they were (this round's marks kept). Without GRID LINK the energy was already going back right in every case tried.
- **Canonical:** `CARD-BATTLES.md` (CHANGELOG entry). **Code:** `js/cubeoptions.js` `cubeGridBorrow`, `js/cardbattle.js` `_cbEnLendBack`.

## DECISION: energy from Instinct into a bank; energy chips and cards; the deck helper removed (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17mf`, not stamped)
- **The owner** (question boxes, `TACTIC-VETTING.md`, its last section): "energies and tactic cards are different things, and instinct is tied to the amount of energies you get per turn"; "Energy = level, cards = level"; "Start empty"; "DECK / ENERGY CHIPS / CARDS"; the deck helper "Remove it".
- **Decision:** the deck's energy chips are never drawn and set the energy's elements; each turn you draw your Instinct level's cards (six at most) and, as your turn ends, gain your level's energy into a bank at the top left (cap level × 2, empty at the start, kept), shown by a link from the Instinct strip; you pull energy from it onto followers and costs pay from it; the robots by the same rule. **Supersedes** the one shuffled deck and opening hand (2026-12-19) and the deck helper (below).
- **The agent's, provisional:** the element cycle; the gain at END TURN for the next turn; no opening hand (turn 1 thin: `OPEN-QUESTIONS.md`); LUCKY DRAW's and CAPACITOR's readings; the look and times of the bank and the link; the tutorial's MOVE round gaining none.
- **Canonical:** `INSTINCT-BATTLES.md` §9.44; `TACTIC-VETTING.md`; `UI-STYLE.md`; `FACILITY-CIRCUIT.md` §4 RI; `ENERGY-CARDS.md`. **Code:** `js/cardbattle.js` (ENERGY FROM INSTINCT), `js/cardfan.js` (THE ENERGY BANK), `js/circuitcards.js`, `js/circuittutorial.js`.

## DECISION: the deck helper: a drone by the hand with SEARCH ENERGY and REFRESH HAND (**Superseded 2026-12-20**: removed, above) (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17lx`, not stamped)
## DECISION: the evolve room built (draft A in a dark room); a follower evolves into any class (2026-12-20, branch `claude/friendly-thompson-w581x0` over `2026-11-17lz`, not stamped)
### Context
The owner, 2026-12-20: "maybe whenever you click evolve, you're inserted into a room where your follower is there, and behind it you can choose, you can rotate a dial, a revolving 3D dial or wheel that's laid flat horizontally, and it starts on the neutral unevolved follower, and that's absent from the wheel [...] and asks you if you want to accept"; asked: "All 9, locked ones dim", "Nothing until level 8", "A 3D room of its own", "Drafts first"; of three drafts: "A, dark room plz"; of draft A: "All these creatures need to face slightly sideways they're mostly facing opposite directions right now"; then "You also need to be able to switch the different class types within this. Maybe you can shift it at the top or next to the creature at the bottom", asked: "Evolve into any class", "Top, by EVOLVE".
### Decision
- **The room:** EVOLVE opens a 3D room of its own (glass look, 3D view): the follower on a pedestal, a flat wheel behind with its forms, the empty place first; the panel shows the form's numbers and battle cards; ACCEPT evolves. Locked forms are shown dim, ACCEPT locked with the reason. Where the room cannot open, the picker as before.
- **Any class:** tabs at the top switch the wheel to another class's forms; ACCEPT evolves into that class's form, the follower's class the form's for good (`energyEvolve`'s class). The cost of evolving is unchanged (level 8, one card given up, no undoing).
- **The forms face a little sideways** on the wheel.
- **Its attacks round the pedestal** (the owner, draft A marked up: "Move these attack display tiles to these new locations drop the border and make it kind of wrap around the [creature] and have icons for piercing and crushing or whatever it might be and explain the attacks the secondary mostly"): the basic attack left of the pedestal, the Secondary right of it, WEAK and RESISTS under it; no box; the words wrapped round the pedestal and the follower; a kind of hit's icon by each; the Secondary explained in full. The Ultimate stays in the panel (not marked). Then (the owner, the swipe bar and the Ultimate marked up: "The swipe info bar is unnecessary, just allow the user to move the wheel with jesters and click on what ever follower, also the new row allows for a large ultimate bracket thats shows a picture of its use in battle"): no bar under the room, a tap on a form turns the wheel to it; the Ultimate in a large box of its own under the panel with a picture of it played in a card battle (`img/ult/`, `tools/ultshots.js`). Then (the owner: "Alright, clean up the ultimate area. It shouldn't have a border. The picture should have a fade out gradient, and the ultimate title, or the word ultimate itself should be larger, and the energy should be 6 empty slots."): the box has no frame, its picture fades out at its edges, the word ULTIMATE is large, and its cost is shown as empty slots, one an energy (FROST MAW's six). Then (the owner: "It's not properly aligned fully but it has all the proper design elements") lined up with the panel's text; then (the owner: "Mention what type of damage the ultimate does") its kind of damage under its name, from a new table of every Ultimate's kinds of hit (`js/damage.js` `DMG_ULT`), held to the code by a test.
- **Agent's, provisional:** the look, the order of the elements, the words, the swipe, what happens after ACCEPT (back to the roster, no flash), the stats shown as the form's own (no differences), the tutorial's tray left as it was (`OPEN-QUESTIONS.md` "The evolve room").
- **Canonical:** `UI-STYLE.md` "The evolve room" and "The evolve room as built"; `INSTINCT-BATTLES.md` §9.7. **Code:** `js/evolveroom.js`, `view3d/evolveroom.js`, `js/energy.js`.

## DECISION: the deck helper: a drone by the hand with SEARCH ENERGY and REFRESH HAND (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17lx`, not stamped)
- **The owner** (question boxes, `TACTIC-VETTING.md`, "The deck helper"): "a deck helper little robot that kind of hovers around the hand, and its options are search energy and refresh hand"; "A small drone by the hand"; the deck's and the used pile's counts; SEARCH ENERGY "One energy guaranteed"; REFRESH HAND "Redraw the whole hand", "Up to your Instinct level", "Instead of the draw", below the level the player discards one by one; "Keep both"; "these options are free", "Each turn, both if you like"; the robots "When there's not enough energy to play their cards".
- **Decision:** a drone over the corner's buttons shows DECK n · USED n and two free toggles, switched only while you plan; SEARCH ENERGY puts the deck's next energy card in your next draw; REFRESH HAND, only while your Instinct level is at least the hand's size, replaces the whole hand at your next turn with as many cards instead of the Instinct draw; the robots refresh by the same rule when short of energy, else dull one card.
- **The agent's, provisional:** the name DECK BOT, the look and place; SEARCH ENERGY for one draw; the dulled cards folded into a refresh; the hand's size taken as your round ends; the robots' "two or more" too-dear cards (`OPEN-QUESTIONS.md`, "The deck helper").
- **Canonical:** `INSTINCT-BATTLES.md` §9.43; `TACTIC-VETTING.md`; `UI-STYLE.md`; `CARD-BATTLES.md` §2.100; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/cardbattle.js` (`cardBattleHelper`, `cardBattleHelperToggle`, `_cbHelpRoundEnd`, `_cbHandAllUsed`, `_cbPileDrawSure`, `_cbRoundDraw`), `js/cardfan.js` (`_cfBot`, `_cfBotPlace`, `_cfBotTap`), `js/circuitcards.js` (`_ccDull`, `circuitCardsRoundEnd`, `_ccDraw`), game.html (`#cbBot`).
## DECISION: a blocked attack loses its MODIFY cards and earns no Instinct (2026-12-20, build `2026-11-17md`)
- **The owner:** "if it's the enemy or whatever blocks your attack then you lose any modify instances and energy"; "What the attack cost"; "No effect, no Instinct"; partly blocked "Blocked"; "Build it now".
- **Decision:** a blow that meets a block that holds has no MODIFY card's effect; the attack earns its side no Instinct; the energy it paid stays spent; both sides.
- **Superseded:** a blocked attack's MODIFY cards acting on the halved hit, and its element tick counted whatever happened (since `2026-11-17fn` and step 5).
- **The agent's, provisional:** the walk before still counts; AMPED's next hits gone; VIRULENCE still poisons; a spread attack's Instinct taken back if any blow was blocked.
- **Canonical:** `INSTINCT-BATTLES.md` §9.42. **Code:** `js/cardbattle.js`, `js/helpers.js`, `js/circuitcards.js`.

## DECISION: DEAD MAN'S SWITCH becomes the first trick card, a class of its own any class can use (2026-12-20, build `2026-11-17ma`)
- **The owner:** "create the trick card with the same specs and treat it like its own class, even though each class can use it"; "Becomes trick only", "No attack, as before", "Takes a class card's place", "Skull and crossbones".
- **Decision:** a cube's option of the class trick, every class's, one of the four brought; no attack for its follower that turn, its killer falls too till its next turn; 3 Instinct levels; the deck card removed and paid back.
- **Superseded:** DEAD MAN'S SWITCH as a deck card, "Deck card, paid like a trick" (2026-12-11, `CARD-SET-3-VETTING.md`).
- **The agent's, provisional:** no power; the cube's one card that round; the trick card first in the default four; the colour `#ff5fd2`.
- **Canonical:** `PLAYER-CLASSES.md` (the first trick card). **Code:** `js/cubeoptions.js`, `js/cardfan.js`, `js/cardicons.js`, `js/decks.js`, `js/cardbattle.js`, `js/cardsui.js`.
## DECISION: the glass look, the 3D game's only; the HUD's bays in a row; the roster's slots on top with a drag or a tap; the equip cards as tabs above the follower; STATS sorts the strip; the card's stats as the card battles use them; no SQUADS or bar at the foot, one EVOLVE button (2026-12-20, build `2026-11-17lz`, branch `claude/friendly-thompson-w581x0`)
- **The owner** (an interview by question boxes, then drafts): "a more glass/glossy high tech look", the slanted borders kept, "Clear glossy glass", clear glass with coloured edges, a little glow; Saira; the battle's drafts "Right as it is", "Keep it"; the HUD "B: row along the bottom", the dial "Keep it", the bays' empty cubbies off a battle for "utility options like the options that were used for traversing the map"; the bottom-left orders "almost completely useless"; the roster "three slots on top", drag up or tap a slot; the drafts "Yes! Looks great"; then "This column needs better alignment", the equip cards "over the picture", "small or rectangle".
- **Decision:** the look is built in three parts (the battle screen, the HUD off a battle, the roster) and worn only in the 3D game (`GLASS`: the 2D frame is the view's fallback and the tests' engine, not developed); `?glass=off` and `?glassblur=off` kept as switches. Off a battle ALL, HOLD and COME are not shown, and a bay drops FOLLOWING (the level alone). In the roster a follower goes into a slot by a drag up or a tap on the slot then the follower; one put into a full slot puts the one there out (it holds its room), two members trade (the agent's, provisional); its two equip cards are tabs at the top of its picture, above the follower ("I feel these would be better positioned above the follower"), so CARD 1 and CARD 2 leave the column. STATS in the roster's filter row sorts the strip by a stat, highest first ("it'll be highest to lowest of that certain stat"; the list, ALL clearing it and a card's number shown the agent's, provisional).
- **The card's stats** (the owner: "I think power is used as attack, so that should be labeled as strength, and I don't think willpower is utilized in the new format, and the XP bar can be moved to another location"; asked, XP "Under its name (Recommended)", AIM (REAL-TIME) "Remove it too (Recommended)"): the roster's card shows only what the card battles use: HEALTH, STRENGTH (its attack stat, which the card showed twice as POWER and ATTACK), SPEED, DEFENSE, SP. ATTACK, ACCURACY, INTELLIGENCE; WILL and AIM (REAL-TIME) off it (read only by the real-time fights; still on the INFO card's BASE STATS); XP a thin bar under its name beside its state, EVOLVES after it. STATS lists the same. Superseded: the card's POWER, ATTACK, AIM (REAL-TIME), WILL and XP bars (2026-12-12 to 2026-12-20).
- **The roster cleared** (the owner, the SQUADS button, the bar at the foot and the EVOLVE row circled: "Remove these, no purpose"; told the EVOLVE row is how a follower out of the squad evolves, "Make the evolution button sleek, and maybe an icon involved as well. Don't show every element for the button just one button one button somewhere that's not gonna break apart the whole screen."; of the strip's cut-off end, "Also this is unclean"): in glass, SQUADS and the bar at the foot are gone (the squad's slots do their jobs); the EVOLVE row is one EVOLVE button on the foot of an unevolved follower's picture, opening the evolve picker (the rules unchanged); the strip fades at an end where more cards are hidden. Superseded in glass: the SQUADS window, the bar at the foot (ADD, SWAP ... IN FOR, REMOVE FROM SQUAD), the EVOLVE row's chips and note.
- **The strip's cards** (the owner, three strip cards marked up: "Make a brawler or follower class icon in the top right remove holding information and add equipped cards at the bottom"; then "the new icons for the follower classes does not need to have the color of the element, and these followers don't need to have health bars either"): in glass a strip card shows its class's icon at the top right in white, its equip cards as tabs along its foot, and neither what it is doing (HOLDING, FOLLOWING) nor a health bar. The Mage's and Technician's icons and the picture-only tabs are the agent's, provisional (`OPEN-QUESTIONS.md`, the glass look, 10).
- **The picture without its border** (the owner, the roster's follower picture circled: "This whole border let's just remove it and make the whole design kind of gradient out of existence into the stats area"): in glass the picture has no border; its colour and texture fade out into the stats. How far and how softly are the agent's, provisional.
- **The evolve room, designed** (2026-12-20; the owner: "maybe whenever you click evolve, you're inserted into a room where your follower is there, and behind it you can choose, you can rotate a dial [...] laid flat horizontally, and it starts on the neutral unevolved follower, and that's absent from the wheel [...] lists the stats and the different attacks somewhere on the screen and asks you if you want to accept"; then "All 9, locked ones dim", "Nothing until level 8", "A 3D room of its own", "Drafts first"): three drafts to pick from (`UI-STYLE.md` "The evolve room"); the owner picked **A, the turntable, in a dark room** ("A, dark room plz"); nothing built yet.
- **Agent's, provisional:** the tints, gloss, edges and glow; the strip's order; the words on bays, slots, tabs and the hint; the drag's thresholds and the drop tag above the card; `partyPutInSlot`'s rules; the blur behind the whole roster (the interview's option read "See-through, not blurred"; the approved drafts were blurred: `OPEN-QUESTIONS.md`).
- **Superseded:** the neo look's slabs where the glass now stands (in the 3D game; kept under `?glass=off`); the roster's CARD 1 and CARD 2 rows in glass.
- **Canonical:** `UI-STYLE.md` ("The glass look: the interview", "The glass look as built"). **Code:** `js/config.js` (`GLASS`, `glassOn`), `game.html` ("THE GLASS LOOK", "THE GLASS LOOK OFF A BATTLE", "THE GLASS ROSTER"), `js/cardbattle.js`, `js/cardfan.js`, `js/facilitynet.js` (`_fnGlassDeck`), `js/party.js` (`partyPutInSlot`), `js/mixtool.js`, `js/techabilities.js`, `js/commandcenter.js` ("THE GLASS ROSTER", `_ccEqTabs`). **Status:** implemented; `tests/glass.js`, `tests/cardbattle.js`, `tests/cardfan.js`; not seen on a real iPad.

## DECISION: SHUFFLE only on an empty deck; the robots' decks rebuilt like the starters; INTELLIGENCE fixed per form; passing by for every single-target attack; the starters SPARK, SHELL, SHIFT with 6 + 6 energy (2026-12-20, branch `claude/start-game-project-HSh7Z` over `2026-11-17lu`, not stamped)
- **The owner** (question boxes, `TACTIC-VETTING.md`, "More open questions answered"): SHUFFLE "Only when the deck is empty"; the robots' decks "Rebuild like starters"; INTELLIGENCE "Fixed per form"; passing by "Yes, all single-target"; the starters "SPARK / SHELL / SHIFT", the pick box's script "Use as drafted"; their energy "6 neutral + 6 own".
- **Decision:** SHUFFLE comes only once the deck is empty, both sides; every robot's deck is about half energy and half tactic cards at every stage (the agent's draft: 10 + 10 to 12 + 13), its own cards repeated, mostly its element's energy with a NEUTRAL share where it spends its hand; INTELLIGENCE never grows with level; a single-target Secondary or Ultimate (TOXIC THREAD, TAPROOT, CONSUME) at one that passed through its reach is cast from where the attacker stands, ACCURACY then INTELLIGENCE, both sides; the starters are SPARK · ATTACK · EASY, SHELL · DEFENSE · EASY, SHIFT · CONTROL · TRICKY with the owner's lines, a save's old ids read as the new; their energy 6 NEUTRAL + 6 own for a new pick.
- **Superseded:** SHUFFLE while the hand holds no other tactic card (2026-12-05); the robots' decks of 10 energy under 4 to 16 tactic cards (2026-12-18); passing by for the Basic hit alone (2026-12-19); RUSH, GUARD, CONTROL and their lines (the agent's, 2026-12-19); 9 NEUTRAL + 3 own (the agent's, 2026-12-19).
- **The agent's, provisional:** every robot deck card by card, the counts and the NEUTRAL share (`FACILITY-CIRCUIT.md` §2.13); TOXIC THREAD's trail from afar. **Found:** a robot's in-reach cast is not rolled (`OPEN-QUESTIONS.md`, "The draw rule, the reworks and the starters", item 16).
- **Canonical:** `INSTINCT-BATTLES.md` §9.41; `COMBAT.md` §12; `FACILITY-CIRCUIT.md` §2.12, §2.13, §4 RI; `TACTIC-VETTING.md`. **Code:** `js/cardbattle.js` (`_cbShuffleCheck`, `_cbPassAt`, `cardBattlePassCast`, `_cbSpeedOrder`, `_cbFoeCast`, `_cbReach`), `js/cardshapes.js` (`cardShapeFor`), `js/techsecond.js` (`techSecondShape`), `js/circuitcards.js` (`CIRCUIT_DECKS`, `_ccDraw`), `js/decks.js` (`STARTERS`, `STARTER`, `STARTER_RENAMED`, `starterId`, `starterHead`, `deckSaveApply`), `js/circuittutorial.js` (`_ctDeckLine`), `js/dialogue.js` (`sub2`), `js/evolution.js` (comment).

## DECISION: the robots dull one too-dear card; the starters out of the shop; ELEMENTAL SURGE refused without a status (2026-12-19, branch `claude/start-game-project-HSh7Z` over `2026-11-17lr`, not stamped)
- **The owner** (question boxes, `TACTIC-VETTING.md`, "The discard's open questions answered"): the robots "It shouldn't automatically discard them [...] but maybe one card that's too expensive", "Yes, at most one, too expensive"; UPLINK "Keep it"; EVOLVE "Change the name and rework", "Interview me later"; the starters "Free with RP advancement", "1100 and 1200", till then "Not at all yet"; ELEMENTAL SURGE "Can't be played there".
- **Decision:** a robot dulls at most one tactic card a turn, one it cannot pay for now (the dearest, the first on a tie: the agent's); the starter decks are not sold (free at RP 1100 and 1200 once RP is built); ELEMENTAL SURGE cannot be played on a form with no status of its own, yours or a robot's.
- **Superseded:** the robots dulling every card they cannot pay for or play (the agent's reading, 2026-12-19); the ◆300 sale of the starters ("Buy them whole", 2026-12-19); ELEMENTAL SURGE doing nothing on such a form (the agent's).
- **Open:** EVOLVE's rework (an interview later); the RP grant (waits on RP). `OPEN-QUESTIONS.md`, "The discard, Instinct 1 to 6, chains per link".
- **Canonical:** `TACTIC-VETTING.md`; `INSTINCT-BATTLES.md` §9.38 to §9.40; `CARD-SHOP.md` §2b; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/circuitcards.js` (`_ccDull`, `_ccPayable`, `_ccPrice`, `_ccModOk`), `js/cardbattle.js` (`_cbDeckCards`), `js/decks.js` (`STARTER`), `js/cardsui.js`, `js/circuittutorial.js`. **Status:** implemented; `tests/cardbattle.js`, `tests/circuittutorial.js`.
## DECISION: the discard; Instinct 1 to 6, the draw only; chains rolled at each link (2026-12-19, branch `claude/start-game-project-HSh7Z` over `2026-11-17lq`, not stamped)
- **The owner:** "Have a discard option that dulls out the card, you may refresh it, but next turn it will be put in the discard and replaced, the option is available during the turn not after"; "Extra, one for one"; "Any number, free"; "Levels 1 to 6, 3 points each"; "Actually 6 is the highest and Thats the max hand size too"; "No choice, just draw"; "Drop it"; "Drop the extra card"; "Roll each link".
- **Decision:** tactic cards stay in the hand; while you plan, any card may be dulled (undone at will) and at your next turn each dulled card is discarded and replaced one for one, before the Instinct draw, within six; Instinct runs 1 to 6 at 3 ticks a level and a level is only one more card a round (no ENERGY or TACTIC choice, no top-level action, no EVOLVE card); a chain rolls ACCURACY for each enemy it reaches, a miss skipping that one alone. The robots alike.
- **Superseded:** `DECK_RULE.keep` as a switch; the top of 5; the ENERGY or TACTIC upgrade (2026-12-04, §2.5 rule 20); the top level's +1 action (2026-12-04, `DEALT-CARDS.md` §6.4.35); EVOLVE's upgrade and card; "a chain is never rolled" (`COMBAT.md` §12.2).
- **The agent's, provisional:** `OPEN-QUESTIONS.md`, "The discard, Instinct 1 to 6, chains per link" (eight items).
- **Canonical:** `INSTINCT-BATTLES.md` §9.40; `COMBAT.md` §12.2; `TACTIC-VETTING.md`; `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/cardbattle.js` (`INSTINCT`, `DECK_RULE`, `cardBattleDull`, `_cbDullFlush`, `cardBattleChain`, `_cbChainMiss`), `js/cardfan.js`, `js/circuitcards.js` (`_ccDull`), `js/cubeoptions.js`. **Status:** implemented; `tests/cardbattle.js`, `tests/cardfan.js`.
## DECISION: one deck, a hand of six, the draw by Instinct; three starter decks; seven cards reworked (2026-12-19, branch `claude/start-game-project-HSh7Z`, worktree branch `starters`, over `2026-11-17li`, not stamped)
- **The owner:** "let's go over the starter deck. Interview me about each of the cards, and let's figure out why I don't enjoy playing them."; "Cards feel weak", "No plan to build", "Some aren't explained and bother me"; "Pick 1 of 3 starters"; "Rush / Guard / Control"; "One shuffled deck"; "Open with 6, limit 6"; "Guarantee at least 2 energy"; "Total of 6"; "Not drawn"; "Level one instinct is the starting level"; the robots "Yes, same rule"; "Build it".
- **Decision:** energy cards and every other card of a deck are one shuffled pile and one hand of at most 6; the opening hand is 6 with at least 2 energy and 2 other cards; each round draws as many cards as the Instinct level, which starts at 1; both sides. Three starter decks, RUSH, GUARD and CONTROL (four cards ×3, a RESONANCE card, 12 energy), one picked after the tutorial's eggs, the others bought whole; a game with the old starter keeps it. QUICK STEP shows two roster tiles; TAG TEAM marks the enemy; FOCUS cannot miss; OVERCHARGE costs the next round's order; ELEMENTAL SURGE makes the status certain; COVER is shown; RALLY clears statuses.
- **Superseded:** the opening hand of one energy card and one tactic card and the two hands of six (`INSTINCT-BATTLES.md` §2.4 rule 16, §9.5); Instinct starting at level 0; "Discarded" for the tactic cards (2026-12-04, `DEALT-CARDS.md` §6.4.69: **the agent's reading**, to confirm); the starter deck of twelve single cards for a new game (`TACTIC_START`, kept for a game that has it); OVERCHARGE's short draw; ELEMENTAL SURGE's ×1.5, all elemental; TAG TEAM's "the next follower to attack".
- **The agent's, provisional:** `OPEN-QUESTIONS.md`, "The draw rule, the reworks and the starters" (fifteen items).
- **Canonical:** `INSTINCT-BATTLES.md` §9.37 to §9.39; `TACTIC-VETTING.md` (the owner's answers); `CARD-SHOP.md` §2b; `FACILITY-CIRCUIT.md` §0 (the pick), §4 RI (the robots). **Code:** `js/cardbattle.js` (`DECK_RULE`, `_cbPile*`, `_cbRoundDraw`, `INSTINCT.start`, `cardBattleTiles`, `_cbTagEnd`, `_cbRestSet`, `_cbSureStatus`, `cardBattleCoverLinks`), `js/decks.js` (`STARTERS`), `js/circuitcards.js`, `js/circuittutorial.js` (beat `deck`), `js/cubeoptions.js`, `js/cardfan.js`, `js/cardsui.js`, `js/dialogue.js`. **Status:** implemented; `tests/cardbattle.js`, `cardfan`, `circuittutorial`, `market`, `bible`.
## DECISION: ACCURACY, each form's own chance to land any single-target attack (2026-12-19, branch `claude/start-game-project-HSh7Z`, worktree branch `accuracy`, over `2026-11-17ln`, not stamped)
- **The owner:** "I think that accuracy and intelligence can be both incorporated. Accuracy being rolled every time an attack is hit or used, and intelligence being calculated when a character moves."; "A tier per form"; "Rarely: 90 to 100% hit"; "Both rolls"; "Single-target only"; "Interview me form by form" (each form's tier: `COMBAT.md` §12.2).
- **Decision:** in a card battle every single-target attack rolls its attacker's ACCURACY (Wild 90%, Loose 93%, Steady 96%, Never misses 100%, its form's tier); a miss lands nothing; at a target that moved or passes by, ACCURACY then INTELLIGENCE, both to hit; FOCUS skips both; yours and the robots' forms alike. The old per-follower `stats.accuracy` stays the real-time game's alone, shown as AIM (REAL-TIME).
- **The agent's, provisional:** the egg's and a legacy form's tier (Steady), which attacks count as single-target, that a miss spares everyone of the other side and a missed single-target Secondary or Ultimate does not go off, the old ice lance's roll skipped in a card battle (`OPEN-QUESTIONS.md` §2-acc).
- **Canonical:** `COMBAT.md` §12.2 (the table), `INSTINCT-BATTLES.md` §9, `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/evolution.js` `ACCURACY`, `js/cardbattle.js` (`cardBattleAcc`, `cardBattleSingle`, `_cbRolls`, `_cbMissOn`, `_cbWhiffs`), `js/unitinfo.js`, `js/commandcenter.js`, `js/elements.js`.
## DECISION: INTELLIGENCE, each form's own chance to hit a target that moved or passes by (2026-12-19, branch `claude/start-game-project-HSh7Z` over `2026-11-17li`, not stamped)
- **The owner:** "One thing we need to check is if accuracy plays into it at all, or it could be called intelligence, perhaps. Basically, when a skirmish is taking place between two followers, and one follower moves past another follower who is targeting it. The fact that it moved positions doesn't mean that it can't be hit. It's now determined on the accuracy or the intelligence of the creature. And these intelligence values or accuracy values will balance out the hard-hitting creatures from the weak creatures who might have higher accuracy." By question boxes: "INTELLIGENCE"; "Moved or passing by"; "Attacker only"; "We should interview based on vibes of the creatures and you can set all values to match the vibe", then a vibe for each form.
- **Decision:** the flat 75% to hit a target that moved (**Superseded**; `INSTINCT-BATTLES.md` §9, BY SPEED) is the attacker's INTELLIGENCE, its form's own; and a target that left reach this round can still be hit as it passes. Both sides alike.
- **The agent's, provisional:** the tiers' values (55 to 95%), the tier read from each vibe, the egg's, no growth with level, how passing by is judged and that it is a Basic hit only (`OPEN-QUESTIONS.md` §2-intel).
- **Canonical:** `COMBAT.md` §12 (the table), `INSTINCT-BATTLES.md` §9, `FACILITY-CIRCUIT.md` §4 RI. **Code:** `js/evolution.js` `INTELLIGENCE`, `js/cardbattle.js` (`cardBattleIntel`, `_cbPassing`, `_cbPassTick`). **Status:** implemented; `tests/cardbattle.js`, `balance`, `catalog`, `bible`.
## DECISION: FROST MAW is slow, cheap and hits hard; STATIC ORB's INTELLIGENCE low (2026-12-19, the same branch, not stamped)
- **The owner:** "See like for him he's like slow, but he hits hard and he's cheap"; told its numbers did not match, "Fix as suggested"; by question boxes: "Ultimate 6, Secondary 1"; "Raise it about 25%"; "Walks 1 hex fewer"; "STATIC ORB Low, MIMIC High".
- **Decision:** FROST MAW's costs [2, 9] to [1, 6]; its basic hit ×1.25 (0.55 to 0.6875 × attack, this form only, card battles and real-time alike); its MOVE in a card battle a hex fewer, never under 1, yours and a robot's; STATIC ORB's INTELLIGENCE low, RIFT MIMIC's high.
- **The agent's, provisional:** ×1.25 exactly. Not rerun: the measured balance trial.
- **Canonical:** `COMBAT.md` §12.1, `INSTINCT-BATTLES.md` §2.7a. **Code:** `js/cardbattle.js` (`ENERGY_COSTS`, `_cbTiles0`), `js/elements.js` `ICE_LANCE`, `js/evolution.js` (`moveLess`). **Status:** implemented; `tests/cardbattle.js`.
## DECISION: Laying cards: hand first, RESET's energy, rearranging, the cost lit, the RESONANCE wave (2026-12-19, branch `claude/friendly-thompson-w581x0` build `2026-11-17lo`)
- **The owner:** "Yes, build them" (drafts 2 to 5 approved as drawn, the spark staying cyan); asked whether a follower's attacks pay from the hand too: "Attacks + cards: hand first" (passed over: "Cards only", the interview's pick, asked on the agent's wrong premise that attacks did not pay from the hand).
- **Decided:** every cost pays from the hand's energy cards first, then the follower's attached energy nearest its plate's right edge. RESET gives back only the energy attached this round (marked with a dashed ring), flying back to the hand. The attached energy can be rearranged by sliding an orb. A dragged card lights what it would pay, in order. A RESONANCE card sends a wave in its element's colour over the whole field, and a smaller one each round while it lasts.
- **Supersedes:** the 2026-12-05 order (the follower's energy first, the hand for the rest: §9.13, §9.15); RESET leaving all energy on the follower.
- **The agent's reading, to confirm:** a tactic card taken back sends its hand-paid and this round's energy to the hand and puts the older energy back on the follower (`OPEN-QUESTIONS.md`). **The agent's, provisional:** the looks' numbers; the hand's other elements paying before the follower's own.
- **Robots:** a robot's form pays hand first too (`js/circuitcards.js`); its RESONANCE card makes the same wave. RESET, rearranging and the lit cost are the player's screen only.
- **Canonical:** `INSTINCT-BATTLES.md` §9.36. **Status:** implemented and verified (`tests/cardbattle.js`, `tests/cardfan.js`); not seen on an iPad.

## DECISION: The tile's spark is the pixel burst; a battle's lit hexes go under the bodies (2026-12-19, branch `claude/friendly-thompson-w581x0`, build `2026-11-17lm`)
- **The owner:** "I like pixel bursts, but you know, like these highlighted tiles I'm noticing from the very beginning, even when we had square tiles, that the tile highlight is going above the creature drawings, and it makes it to where it's really crummy looking. Fix it. I like the pixel dust."
- **Decided:** of the three drafted sparks (`../design/battle/laying/1-tile-spark.jpg`), A, PIXEL BURST; B (scanline glitch) and C (circuit trace) passed over. **Fixed:** a card battle's lit hexes were 2D drawn over the finished 3D picture, bodies included; they are now drawn into the 3D view's floor layer (laid on floor pixels only, as the floor's other marks have been), so the bodies stand over them. Where that layer cannot be (the ink line's pass off, `?ink=0`), they are drawn over the picture as before.
- **Built:** the spark on yours as a MODIFY card is laid and on a robot's form as its MODIFY cards go on its hit. **The agent's, provisional:** the cyan, the half second, the pixels' number, size and drift. **Open:** the spark's colour (cyan or the card's); drafts 2 to 5.
- **Canonical:** `INSTINCT-BATTLES.md` §9.36, `CARD-BATTLES.md` §2.48, `VIEW-3D.md` §4.5. **Status:** implemented and verified (`tests/cardbattle.js`, `tests/battlestage.js`), build `2026-11-17lm`.

## DECISION: The battle walked through: the opening, laying cards, orders, the play-out, the round's end and the battle's end (2026-12-19, branch `claude/friendly-thompson-w581x0` after build `2026-11-17lg`; nothing built)
- **The owner:** "Interview me step by step, the battle process and laying out cards, because I feel like there's something we might have missed and I want to fix." Answered in eleven rounds of question boxes.
- **Decided:** a first hand of 3 energy and 2 tactic cards; before round 1, three screens: the enemy line-up, your pick of up to 3 followers from all you own, one of your three saved formations (superseding the 2026-12-05 "not as a fight starts"); a MODIFY card laid sparks its follower's tile once; a RESONANCE card a digital wave over the field as played and every round; while a card is dragged, who it hits and what it costs shown; RESET returns this round's energy only; a tactic card pays from the hand first, then the attached energy from the right edge, an attack from the attached energy from the right edge; the attached energy can be rearranged; ACT TWICE's second order given by a doubled plate, its walking logo lighting the hexes, the walk at once; over the targeted enemy the attack's icon in its element's colour and its hex tinted; a lock over an ordered follower; aiming snaps to the nearest; the play-out's zoom and a digital aura only for modified attacks, statuses put on and misses; the hand kept, cut at the round's end to the Instinct level × 2 (at least 4), energy and tactic together; a results screen (win or loss and RP, the prize, each follower's part); a loss costs RP; RP is the card market's player points, needed for higher robots and tournaments, and makes karma (how you are treated, shop prices).
- **Then, the open questions** (the owner, 2026-12-19, a second interview): your RP a new rating of your own from 1000, like chess; tiers 100 RP apart; karma is RP's tier; **followers outside the squad exist digitally, not roaming: HOLD and posts removed** (a removal of content, the owner's), one picked materialising out of the digital spark; the ACT TWICE walk as far as its own MOVE, RESET stepping it back.
- **First:** laying cards, pictures first. **Robots:** the ACT TWICE walk in the same build; the rest matched or its gap written (`FACILITY-CIRCUIT.md` §4).
- **Canonical:** `INSTINCT-BATTLES.md` §9.36. **Open:** `OPEN-QUESTIONS.md`, "The battle walked through". **Status:** decided; nothing built.

## DECISION: No Carrier eggs after the tutorial; an energy card every win; cards at stages 3 and 4; stages for every robot (2026-12-18, over `2026-11-17lb`, not stamped)
- **The owner:** "So, no, I don't think the carriers should give followers or eggs. They can give maybe an energy card of their type and say something like, encourage you to try out my element sometime. Yeah, they should definitely have stages. And maybe higher rewards you can get, cards of that type. Tactic cards, modify cards." By question boxes: "No Carrier, tutorial kept"; "Every win"; "Stages 3 and 4 only"; "Each on its own".
- **Decision:** no Carrier gives an egg after the tutorial (**Supersedes** "the Carriers reward followers", 2026-12-13: "Followers, under 3", "All Carriers"); the tutorial's two eggs stay. Every win over a Carrier gives one energy card of its element with a line. The first win at stage 3 gives a tactic card of its element, the first at stage 4 a MODIFY card. The Fire Carrier, the Ice Carrier and Brak have four stages, each moving up on its own.
- **Built.** Kept without being asked: Brak's GROUND egg (`OPEN-QUESTIONS.md`). The agent's, provisional: the picks, the older three's levels, forms and decks by stage, their shards, the lines.
- **Docs:** `FACILITY-CIRCUIT.md` §2.13, `CARD-MARKET.md` §2d, `CHANGELOG.md`, the Bible's part 05.

## DECISION: A Circuit challenge is two VS bars with the challengers' pictures (2026-12-18, build `2026-11-17lg`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "whenever the player is challenging or is challenged by a follower, it has a really boring UI at the bottom it should be more like Pokémon whenever you get into battle or it flashes on the side with two different bars and it has the pictures of the followers inside not the followers, but the challengers".
- **Rule:** a robot's challenge, asked by your tap or its own, is two slanted bars over the dimmed room: the robot's from the right in its style's colour, with its picture and its element over its name, nothing under it (the owner, the same day: "don't need all that extra jazz about sends out one form at level 4"; the words along the bar's slant beside the picture: "aligned more correctly on those bars"); yours from the left in your class's colour, with the cube's picture and your squad; a white flash and VS between them; CHALLENGE and NOT NOW below (none on a robot's own challenge, whose bars sweep out by themselves). The pictures are the challengers', never their forms.
- **Supersedes:** the plain CHALLENGE? card at the bottom of the screen (stage R2). **The look approved as built** (the owner, 2026-12-19: "I like the challenge screens"); still the agent's, provisional: the timings and the hold of a robot's own challenge (1.4 s). Conduit's own look, not another game's: only the genre's two bars and VS.
- **Canonical:** `FACILITY-CIRCUIT.md` §4, R2. **Code:** `js/circuit.js` (`circuitPrompt`, `CIRCUIT.vs`). **Status:** implemented and approved; on main since build `2026-11-17lg`; checked in a real browser at the iPad's two sizes with the Carriers, Brak and the arena's robots; the full run after the push, all 136 suites passing.

## DECISION: The elements' own rolls at the card battles' 15% (2026-12-18, build `2026-11-17le`, branch `claude/zen-cerf-3m8mq5`)
- **The owner:** asked whether the elements' own extra effects in card battles (fire 30%, electric 40%, ice 8%, flux 15%, Core's knockback 30%, toxic 50%) should drop to the "Primary 15%" rule of 2026-12-06: "Yes, drop the elements to 15%".
- **Decision:** in a card battle every element's own roll on a hit is the battles' primary chance, 15%, for every element, on its primary and its special, for your followers and the robots' forms. Fights in real time keep each element's own.
- **Docs/code:** `INSTINCT-BATTLES.md` §9.23 item 10; `js/elements.js` `elementProcChance`; `js/infodex.js`; `tests/cardbattle.js` "THE ELEMENTS AT 15%".
- **Status:** Implemented and verified (named test); not playtested.

## DECISION: The arena's basic tier: four roaming Carriers in four stages (2026-12-18, branch `claude/start-game-project-HSh7Z` over `2026-11-17kz`, not stamped)
- **The owner:** "create a basic tier of interactable, duelable robots within the circuit and arena." By question boxes: "One per missing element"; "Arena rim, they roam"; "Scalable they get tougher decks as you beat them until they get final deck form 4 stages"; "Tougher deck", "Higher level", "More forms"; "When you beat all four"; "By stage: 10/20/30/40"; "Pack + ward, first win", "Shards on every win"; "Build from the drafts".
- **Decision:** four Carriers (core BULWARK, toxic BLIGHT, electric CHANNELER, flux TRICKSTER) roam the rim of the arena's bowl; the arena has one stage, 1 to 4, and all four move up together when all are beaten at it; a win pays the stage's shards every time and a pack and the element's ward the first time; the decks are built from §2.9's drafts with today's cards. Water and blossom wait on their lines.
- **Built**, with a fault fixed: every robot's first win is kept in the save (it was not, and a reload paid the pack and ward again).
- **The agent's, provisional:** every deck, name, line, level, the forms' count at stages 2 and 3, the roaming's numbers, each style's rules (`OPEN-QUESTIONS.md`, "The arena's robots").
- **Docs:** `FACILITY-CIRCUIT.md` §2.12 and §4 (stage RI's gaps), `FACILITY.md` ("The round arena"), `CARD-MARKET.md` §2d, `CHANGELOG.md`.

## DECISION: The Kinetic Launcher removed outright; the bounce is the Hover Shell's, the METAL Technician (2026-12-18, branch `claude/start-game-project-HSh7Z` over `2026-11-17ky`, not stamped)
- **The owner:** "All right, the hover shell is the metal technician. And the kinetic launcher is just removed. It's, like I mentioned earlier, it's the bounce ability on the hover shell. You jump on top of the hover shell itself, or you interact with it when it's positioned near a ledge. And the catwalk's one of the bounce's new areas, correct?" (Told yes of the catwalks.)
- **Decision:** the KINETIC LAUNCHER is **Removed** as the electric Technician's map ability; the electric Technician (the MANTA RAY) has no map ability for now. The bounce is the **Hover Shell**'s ability, and the Hover Shell is the **METAL Technician**, a creature to be made (its deep interview first; nothing of it designed or built). You jump on top of it, or interact with it, when it is positioned near a ledge. The catwalks are one of the bounce's new areas.
- **Built:** the removal only. **Supersedes** the agent's provisional hidden chip of the entry below.
- **Open:** the bounce's remaining details and the Hover Shell itself (`OPEN-QUESTIONS.md`, "The launcher sites removed, the bounce").
- **Docs:** `TECHNICIANS.md` ("The Kinetic Launcher"), `FOLLOWER-UTILITIES.md` §3.4, `CHANGELOG.md`.

## DECISION: Launcher sites removed; the Hover Shell's bounce designed (2026-12-18, branch `claude/start-game-project-HSh7Z` over `2026-11-17kw`, not stamped)
- **The owner:** "Remove that launcher site on the arena floor, launcher sites don't exist. You can use the hover shell to bounce up to an area to obtain items from new areas but it's just you who can bounce up. The hover shell stands still and you bounce up." Asked four follow-ups: where it can bounce you, "Just remove the launcher site. The hover shell and manta ray are different"; how the bounce starts, "Positioning the the creature, one or two tiles away from a ledge"; the way back down, "Make a broken ramp that can be reverse navigated"; the squad meanwhile, "Wait below".
- **Decision:** launcher sites are **Removed** (the map's list is empty; nothing offers one; old saves that name one load without it). The Kinetic Launcher as a lift (`2026-11-17et`) and "The Kinetic Launcher: launches only straight up and one cell over, at authored spots" (2026-11-20) are **Superseded**. The bounce is **Designed, not built**: the Hover Shell stands still one or two tiles from a ledge and bounces only you up to an area to get items from new areas; the squad waits below; the way back down is a broken ramp walked one way, down.
- **Built:** the removal only (the owner's "Just remove the launcher site").
- **The agent's, provisional:** the launcher's chip hidden and its INFO card's words, since the ability has nothing left to do on the map; the old Sewers' sample puzzle's launcher route taken out with its site.
- **Open:** which form bounces (the code's `hovershell` is named MANTA RAY), the bounce's details, what becomes of the Kinetic Launcher, the catwalks (`OPEN-QUESTIONS.md`, "The launcher sites removed, the bounce").
- **Docs:** `TECHNICIANS.md` ("The Kinetic Launcher"), `FOLLOWER-UTILITIES.md` §3.4, `FACILITY.md`, `CHANGELOG.md`.

## DECISION: A card over a follower lights its plate and hex; tap, or press and drag, a follower on the map to move it; a long press shows where it can walk (2026-12-18, build `2026-11-17la`, branch `claude/zen-cerf-3m8mq5`)
- **The owner:** "So the battle phase, whenever you're applying the cards, like modify and everything, or the energy cards to the followers, I want to make it to where you move the card over to the creature tile or the creature roster menu tab, and that creature tab or tile lights up, indicating that it's will be applied to it. And also make it to where you can click on the creature to move it. Or long press on it to see its moves on the map." Asked in a question box: "Plate and hex together", "Light up red", "Both ways", "Where it can walk".
- **Decision:** a card held over one of your followers (its plate, its chip or its body on the floor) lights that follower's plate and hex together, gold when it can take the card, red (with the reason) when it cannot. A tap on your follower picks it and lights where it can walk; a tap on a lit hex is its MOVE. A press dragged from it is its plate's drag. A long press lights where it can walk, and gives no order.
- **The agent's, provisional:** 450 ms for the long press and a 12-point slop; the gold and red; the plate's slide; a neutral follower's walk hexes in teal; a tactic card let go on its own follower's plate is played on it.
- **Alternatives (the question box):** only the plate, or only the hex; a card that cannot go on lighting nothing; tap only, or drag only; a long press showing its attacks' reach, or its info card.
- **Docs/code:** `INSTINCT-BATTLES.md` §9.35; `js/cardbattle.js`, `js/cardshapes.js`, `game.html`; `tests/cardbattle.js`.
- **Status:** Implemented and verified (named tests and a real browser with the mouse); not playtested; not seen on an iPad.

## DECISION: The arena round: a curved south wall, a circular court, ring terraces (2026-12-18, branch `claude/start-game-project-HSh7Z` after `2026-11-17kv`, not stamped)
- **The owner** (on seeing the sunken bowl's first build): "Let's make the back wall or the southern wall have a sort of rounded look. And that will be the wall for the circular enclosure for the arena. I don't like the rectangle look, and then it steps down into the circular court during the battle."
- **Decision:** the arena's south wall is a curve of rock, the wall of a round enclosure; the bowl and its terraces are round (a circular court, ring terraces down to it); a battle started in the arena is fought on a round court under ring steps, the same 61 hexes, lamps and boulders round the circle. The north side keeps its doorways. This answers the open question of 2026-12-13 ("bigger, deeper, more terraces, or a rounder bowl?"): rounder. The rectangular bowl with square terraces is **Superseded**.
- **Circle or oval (the agent's, provisional):** the bowl is a true circle; the south wall is half an oval about the court's middle, because the room is 33 tiles wide and 20 deep and a circular wall would cut its sides off with their doorways.
- **Kept:** every way in and what it does (the steps from the Main Hallway, the Cold Storage's door, the way down to the Underground, the Armory's door, the catwalks' launcher and ledge, the Catwalk Spur); movement flat, heights drawing; the wall blocks where it is drawn; old saves load.
- **The agent's, provisional:** the court's radius (6 tiles); the bowl 3 tiles deep (it was 1.8), so the steps show from the game's camera; the oval's pieces; the Armory's door four tiles north and the catwalks' ledge ten tiles north (the curve runs where they were); the lamps' and boulders' places; the stage's court (4.9 tiles) and its three ring steps; the kerb and the shades (`OPEN-QUESTIONS.md`, "The round arena").
- **Docs/code:** `FACILITY.md` "The round arena"; `BATTLE-STAGE.md` §4b; `js/facilitymap.js`, `js/facility.js`, `js/facilitygrow.js`, `js/battlestage.js`, `js/facilityplay.js` (`facilityLiftPx`), `design/style-evolution/live/floor.js`, `view3d/gamemap.js`, `view3d/gameview.js`.

## DECISION: The headquarters restyle dropped; the arena a real battle arena, a sunken bowl of rock and dirt (2026-12-13, branch `claude/start-game-project-HSh7Z` after `2026-11-17ku`, not stamped)
- **The owner** (question boxes, after three rounds of headquarters drafts): "Forget it", "Drop it all", and of the plaza, "Yes, no plaza"; then "let's make the arena an actual arena modeled after the [a card from another card game], a lowered sunken in bowl area with stadium lamps around it, no truck keep it the way it is and remove the tanks of liquid too"; "Rock and dirt"; "Battles happen there".
- **Decision:** the corporate headquarters restyle is dropped entirely; the arena is no longer scrapped for a campus. The arena's middle is a bowl sunk under its rim (rock terraces, packed earth), stadium lamps on the rim, boulders round it; the missile truck and the two liquid tanks are removed; everything else (its doorways, the catwalks, the spur) stays as it was. A card battle started in the arena is on the battle stage in the bowl's look (its earth, a rim of its rock, its boulders and lamps round the field). The named card was loose inspiration only: nothing of another game's art, layout, logo, names or characters.
- **Superseded:** `CORPORATE-HQ.md` (all of it, kept as history with `design/hq/`); "The arena is scrapped for a large corporate campus" (2026-12-12); the arena's truck and liquid reserves (since the sketch, 2026-11).
- **The agent's, provisional:** the bowl's size (17 by 8 tiles), depth (1.8 tiles) and two terraces; the lamps' places, height (4.5 tiles) and look; nine boulders; the earth browns and the hex grid on the earth; the stage's rim; the moved barriers, drums and flask (`OPEN-QUESTIONS.md`, "The arena as an arena").
- **Docs/code:** `FACILITY.md` "The arena's bowl"; `BATTLE-STAGE.md` §4b; `CORPORATE-HQ.md` (superseded); `js/facilitymap.js`, `js/facility.js`, `js/facilitygrow.js`, `js/battlestage.js`, `js/facilityplay.js`, `js/facilitystyleall.js`, `js/facilitydecor.js`, `js/propsprites.js`, `js/facilitysewers.js`, `design/props/models/_arena.js`, `design/style-evolution/live/floor.js`, `view3d/gamemap.js`, `view3d/gameview.js`.
- **Status:** Implemented; verified by the named tests (`tests/facility.js`, `tests/battlestage.js` with a real browser, `tests/fluxmove.js`) and pictures at 1024×768; not on an iPad.

## DECISION: No enemies' panel; RUN, END TURN and the log in the bottom right corner (2026-12-13, build `2026-11-17ku`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "remove that feature on the right side that shows the [enemies], [RUN, END TURN], move those to the very bottom right if that area is free, and the log should be hidden or down there as well. Now that frees up the top right, so these new health bars can be more towards the right side."
- **Decision:** the card battle's top-right panel is gone (the enemies' names, health numbers and bars, BLOCKING; the log's lines). BATTLE LOG, RUN and END TURN stand in a column in the bottom right corner, END TURN at the foot; BATTLE LOG opens the whole log. The hand stops short of the column; the open part of the screen, which the camera's fit and the pins' labels use, runs to the right edge.
- **Superseded:** the enemy list at the top right (build `2026-11-17l`, step 2) and the log's three lines under END TURN with HIDE and its tab (build `2026-11-17hn`).
- **The agent's, provisional:** the column's width, order and button sizes. An enemy's health as a number is shown nowhere now (`OPEN-QUESTIONS.md`, "The battle's camera, the idle shots and the bars", 8 and 9).
- **Docs/code:** `CARD-BATTLES.md` §2.97; `js/cardbattle.js`, `js/cardfan.js`, `js/dialogue.js`, `game.html`; `tests/cardbattle.js`, `tests/cardfan.js`.
- **Status:** Implemented; verified by the named tests and pictures at the iPad's size; not on an iPad.

## DECISION: An enemy's name and health on a leaning pin, kept off the formation (2026-12-13, build `2026-11-17ks`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** first an upright bar on the hex's back side with a name plate ("Enemies only", "It's fixed like a roster card", "The back edge (Recommended)", "Element and conditions icon", "Just outside the back side"); seen in pictures, "The fix is not correct, scrap what I said about the vertical bar in general. Let's do something where there's a fine pin like element that connects the back of the creature to a sort of straight line that draws the title of the creature and the health bar in a horizontal fashion with elemental or status indicators, and make the prime initiative to be not to interfere with the other creatures in the formation"; then "the little pins, they're going to slant to the side".
- **Decision:** the players' look (`CARD_BATTLE.look` "pin"): each enemy a fine pin from behind its body, leaning to one side, to a level label: its element's badge at the pin's head, a straight line that is its health bar, its name over it, its conditions under its end. All the enemies' labels placed together so that, first, none covers another creature, the screen's covered parts or each other. A hit's number goes into the line. Your followers' health stays on the squad's plates. The floor's bar (§2.93) stays as the way back.
- **Superseded the same day:** the upright bar on the back side and its name plate (built, not stamped; its code removed). A slanted label line (a misreading of "make them a little bit diagonal") undone.
- **The agent's, provisional:** the slant (20°), the sizes, the six heights, the layout's weights, the colours, the conditions' symbols (`OPEN-QUESTIONS.md`, "The battle's camera, the idle shots and the bars").
- **Docs/code:** `CARD-BATTLES.md` §2.96; `js/cardbattle.js`, `view3d/fields.js`, `view3d/gameview.js`, `view3d/gamemap.js`, `view3d/statuses.js`; `tests/cardbattle.js`, `tests/cardfan.js`.
- **Status:** Implemented; verified by the named tests and pictures at the iPad's size; not on an iPad.

## DECISION: The battle's camera fits everyone, goes close and low when idle; the hand drops while a card is dragged; the bars in their hex; no blur on the stage (2026-12-13, branch `claude/friendly-thompson-w581x0` build `2026-11-17kr`)
- **The owner:** of a picture from the iPad of a battle on the stage, "Figure out solutions for this"; of the fixes offered, "Cards drop while dragging, I'd like a more tilted camera and if idle zoom in on the creatures and pairings"; asked one by one: "Always fit everyone", "Fit in its own hex", "Leave for the crowd", "Off on the stage", "Follower + its target", "6 seconds is fine but I want real close up and near ground lvl cams".
- **Decision:** while a card of the hand is dragged the hand slides down to its tops; the battle camera 36° down (50° before); once at rest it aims and zooms so every fighter is in the open part of the screen, whichever way it is turned; idle 6 seconds in your planning turn, it goes close and near the ground on each follower with its target, then each enemy alone, and a touch brings it back; a card battle's floor bar fits in its creature's hex; on the stage the edges are darkened, not blurred; the stage's edges are left for the robots' crowd.
- **The agent's, provisional:** the angles (36°; idle 10°), the idle camera's swing round behind the follower (15° off the line, at most 60° from the battle camera's way), its shares of the screen and hold (4 s), the fit's share and ease, the bar's length (40 of 60) and place, the dragged hand's 46 px of tops.
- **Alternatives (the owner's question boxes):** the camera to keep a margin only, or to step back a level; the bars smaller all over, or a bar over the creature; the stage's edges darker or with walls built; the blur at low only; pairings as two of yours or the nearest two of either side; a 3 or 10 second wait.
- **Found on the way:** an evolved follower with no facing yet was not drawn in a battle (its facing NaN); fixed in `js/abilities.js` `_turnBody`.
- **Docs/code:** `CARD-BATTLES.md` §2.95, `BATTLE-STAGE.md` §4 and §6; `js/cardbattle.js`, `js/cardfan.js`, `js/battleview.js`, `js/abilities.js`, `js/showcase.js`, `game.html`; `tests/cardbattle.js`, `tests/cardfan.js`.
- **Status:** Implemented; verified by the named tests and pictures at the iPad's size; not on an iPad; not stamped.

## DECISION: REFRESH, a Mages-only card that ends the Secondary cooldown of the allies beside it (2026-12-13, build `2026-11-17kp`, branch `claude/zen-cerf-3m8mq5`)
- **The owner:** "I want a card that will refresh the user nearby followers secondary attack. If it's on cooldown. This would be for mages only." Asked in a question box: "Beside it", "Uses its turn", "1 energy", "Packs".
- **Decision:** a tactic card only a Mage plays, costing 1 energy of any element and taking the Mage's turn (an ACTION card); every ally in the six hexes beside the Mage has its Secondary's cooldown ended at once. Found in packs, not in a new game's starting deck.
- **The agent's, provisional:** the name REFRESH, the words, its element electric, not on the Mage itself, a Technician's Secondary still charging left as it is, refused when no ally beside it is cooling down, not taken back once placed.
- **Alternatives (the question box):** within 2 or 3 hexes; free, the Mage still acting; 2 or 3 energy; in the starting deck as well.
- **Docs/code:** `INSTINCT-BATTLES.md` §9.34; `FACILITY-CIRCUIT.md` §4 RI (the robots' gap); `js/cardbattle.js`, `js/cardicons.js`; `tests/cardbattle.js`, `tests/cardface.js`.
- **Status:** Implemented and verified (named tests); not seen on an iPad.

## DECISION: The Carriers reward followers after the tutorial too (2026-12-13, branch `claude/start-game-project-HSh7Z` after `2026-11-17kl`, not stamped)
- **The owner:** "It looks good, the carriers need to reward followers". Asked in question boxes: when, "Give an egg if you have less than 2", clarified as "Followers, under 3"; which, "All Carriers"; the egg's level outside the tutorial, "Your squad's average".
- **Decision:** outside the Circuit's tutorial, any Carrier beaten while you have fewer than 3 followers gives one of its eggs: your choice of class (the tutorial's box), of the Carrier's element, unevolved, at your followers' average level, rounded. With 3 or more, no egg; the first win's pack and ward stay as they are. The Carrier waits where it stands (never on the healing bay); its box closes when you walk away and comes back when you return; the egg waiting is saved. Inside the tutorial the decided rule stays: its eggs after battles 1 and 2, at your first follower's level; no second.
- **The agent's, provisional:** what counts as a follower (every one you own, the roster); the rounding (half up); no win's egg while the tutorial runs, whichever Carrier; the line (the Carriers' approved tutorial lines reused, a fallback for others); one egg waiting at a time; a rematch gives one too; with no follower, the Carrier's level; the quest box's words (`OPEN-QUESTIONS.md`, "A win's egg after the tutorial").
- **Alternatives (the owner's question boxes):** an egg under 2 followers; only some Carriers; the egg at the Carrier's level or your first follower's.
- **Resolves:** `OPEN-QUESTIONS.md`, "The Carriers' eggs in the Circuit's tutorial" item 7, its giving half (whether Carriers send eggs after the tutorial stays open).
- **Docs/code:** `FACILITY-CIRCUIT.md` §0 and §4 RI; `js/circuit.js` (A WIN'S EGG), `js/facilitysave.js` (`cegg`), `js/facilityplay.js`, `js/tutorial.js`; `tests/circuit.js`.
- **Status:** Implemented and verified (named tests); not stamped.

## DECISION: Every card battle is fought on a stage of its own (2026-12-12, branch `claude/start-game-project-HSh7Z` after `2026-11-17ki`, not stamped)
- **The owner:** "Every single instance of a battle will take place in a predefined space that has elements including the tiles of the floor that the battle started, and some cosmetic items and furniture of the suiting environment" ("Cut away to it", "One size for all", "Edges only, looks", "Ring, reacts"); then, asked about a battle that laid out in the Main Hallway and ended at once: "I wanted to make little instance rooms or battlefields that are created within a room that use hex tiles and furnishings from the room it happens in"; "Same size everywhere", "Hexagon, 9 across", "Quick flash cut", the crowd "Empty for now", the room's features "Clear field only".
- **Decision:** on the hexagon floor every card battle cuts away, with a flash, to the battle stage, a room of its own off the map; its field a hexagon of 61 hexes nine across, clear, the battle's only floor and edge; its floor in the look of the place the battle started and that area's furniture round the field, for looks only; never "away"; after it you, your squad and the enemies back where you stood, with a flash. The crowd waits on the robots' designs. A room's battle hexes out of a battle are its whole floor.
- **The agent's, provisional:** `BATTLE-STAGE.md` §6 (the stage's size and place, the flash's look and timing, the look taken where you stood, no walk to a far enemy, the furniture's rules, the line's middle moving a hex on the field).
- **Alternatives (the owner's earlier question boxes):** a battle built in place on the map, fixed arenas on the map; a stage sized by the room or by the fight.
- **Supersedes, on the stage:** the walk to a far enemy and its black (`CARD-BATTLES.md` §2.27), the battle laid out in its enemies' room on the map, low cover and the flasks of the battle's room (§2.89), the let-go of an enemy far from you and "away". Each is kept for a battle on the map (the old floor).
- **Docs/code:** `BATTLE-STAGE.md`, `CARD-BATTLES.md` §2.94, `FACILITY-CIRCUIT.md` §4 RI, `OPEN-QUESTIONS.md` ("The battle stage"; "The capsule" item 6 resolved); `js/battlestage.js`, `js/cardbattle.js`, `js/facilitymap.js`, `js/facilitygrow.js`, `js/circuit.js`, `js/facilitysave.js`, `view3d/gameview.js`, `view3d/gamemap.js`; `tests/battlestage.js`.
- **Status:** Implemented and verified (named tests); not stamped.

## DECISION: The 2D game and the old ground floor frozen in a capsule; all development is the 3D game with card battles on the hexagon floor (2026-12-12, unstamped after `2026-11-17ke`, branch `claude/start-game-project-HSh7Z`)
- **The owner:** "we should also update all agents to use the new 3d mode for all developments." "Save the game as a capsule for now. We can't afford usage on its future development along side the circuit/underground story." Asked which: "Both" (the 2D game, `?engine=2d` with its real-time fights, and the old ground floor, `?hexfloor=off` with its old opening). Asked how: "Separate copy". And "Yes" to fail-loud handlers in the suites that swallowed unhandled rejections.
- **Decision:** `capsule/` is a frozen, playable copy of the players' page at build `2026-11-17ke` with everything it loads; no agent or tool edits it. Over the web `?engine=2d` and `?hexfloor=off` are sent there (`js/config.js` `enginePlan`'s `capsule`). No agent develops, fixes or test-drives the 2D game's look, its real-time fights or the old floor; the 2D frame stays only as the 3D view's fallback and the tests' engine (removing it would be a broad rewrite, not asked for). The suites that tested only what is frozen are retired.
- **The agent's, provisional:** the capsule's own saves (every key under `conduit_fp_capsule_`); `?attract` never sent to the capsule; off the web both words still read (for the tests that remain); which suites and checks were retired.
- **Alternatives:** a copy kept on a branch or a tag (the owner chose a separate copy in the repository); removing the 2D code (not asked for, and the 3D view falls back to it).
- **Supersedes:** `?engine=2d` as "the way back, to compare, or for a device that cannot run the view" (`VIEW-3D.md` §2) and `?hexfloor=off` as "the way back for testing" (`HEXAGON-SWITCH-PLAN.md`), over the web.
- **Docs/code:** `../capsule/README.md`, `../AGENTS.md`, `DEVELOPMENT-FRAMEWORK.md` §2 and §7, `VIEW-3D.md` §2, `FACILITY.md`, `HEXAGON-SWITCH-PLAN.md` §(e), `TUTORIAL.md`; `js/config.js`, `js/init.js`, `tests/engineplan.js`, `tests/failloud.js`; `CHANGELOG.md` (the unstamped entry of 2026-12-12).

## DECISION: One wheel of twelve elements; the Elemental body resists Slashing and Piercing (2026-12-07, build `2026-11-17jh`, branch `claude/element-wheel`)
- **The owner:** "Can we look at the weakness and resistance wheel of all the creatures and elements and see if we should remix any of these? I think we should. I know that fire should be good against ice." Then "Full redraw"; "I also had a few more elements in the mix, including magnetic rock, light, and metal"; of the twelve-element draft, "Build 12 now". Of the followers' bodies: "Fix Elemental", then "Slashing + piercing".
- **Decision:** the two triangles, WATER's own match-ups and BLOOM's ×1 against all are replaced by one wheel, BLOOM → ELECTRIC → WATER → ROCK → FIRE → ICE → MAGNETIC → METAL → CORE → LIGHT → FLUX → TOXIC: each beats the next two (×1.75), is beaten by the two before (×0.7), even with the rest. Ice on core's ×0.5 goes. The Elemental subclass resists Slashing and Piercing (not Slashing and Elemental).
- **Alternatives offered:** a small fix (only Fire beats Ice), a medium tidy, an eight-element wheel (`design/elements/wheel-draft.png`), building the twelve later.
- **The agent's, approved as drawn:** the wheel's order (`design/elements/wheel-draft2.png`).
- **Supersedes:** the two triangles (the game's first wheel), `CONVERSION.md`'s BLOOM ×1 against all, ice on core's ×0.5 (`2026-11-17dd`). Keeps `WATER-LINE.md`'s water rules.
- **Known gap:** with ROCK, METAL, MAGNETIC and LIGHT not in the game, ICE beats nothing in play (open question).
- **Docs/code:** `COMBAT.md` §11, §7.8; `js/elements.js`, `js/damage.js`, `js/infodex.js`, game.html's ELEMENTS tab.

## DECISION: A Mage's primary attack costs 1 energy (2026-12-07, build `2026-11-17jb`, branch `claude/mage-cost`)
- **The owner:** "I think mages should cost 1 energy to use their primary attack."
- **Rule:** with energy on, a Mage's basic attack costs 1, paid as its other attacks; the other classes' stays free. **Canonical:** `CARD-BATTLES.md` §2.90. **Supersedes:** the Basic free for every class ("the Basic free", the energy costs). **Status:** implemented; verified (the changelog).

## DECISION: The Gunslinger becomes THE GAMBLER: sunglasses, a cigar, a Hawaiian shirt, no gun drawn (2026-12-06, build `2026-11-17ia`, branch `claude/gambler`)
- **The owner:** "too dark for the new direction of the game. Let's change him to the gambler"; sunglasses, a cigar, a Hawaiian shirt; "Lose the gun"; "Just name and look".
- **Rule:** the class is shown as GAMBLER; its id (`gunslinger`), gear, rules and numbers unchanged. **Canonical:** `PLAYER-CLASSES.md` (the note at its top). **Superseded:** the name GUNSLINGER and its look with the machine gun (No. 840 until build `2026-11-17hz`). **Status:** implemented; verified (the changelog).

## DECISION: After an order the next follower is shown; RESET takes a follower's plan back (2026-12-06, build `2026-11-17hx`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "when you've selected a move for a creature, it should automatically go to the next creature who's waiting for an order"; "a reset button above each follower's roster card, allowing you to redo what they do, and their move gets put last in the queue of all the moves of the turn, in which it should always be whichever gets ordered first gets performed first"; then "they need to be on the side. And it just needs to be a little refresh icon".
- **Rule:** in the planned turn an order given to the follower shown moves the fan to the next with no order (then to one with a point left; else it stays). A refresh icon at the right side of a follower's plate, while it has something to take back, takes back all of its orders and the tactic cards placed on it, the newest first; it is shown again, and its next order is the queue's last. The queue plays in the order given (as before).
- **The agent's, provisional:** the second pass, RESET taking the tactic cards too, the icon's look, the fan's left edge (300, was 262); the fan only.
- **Canonical:** `INSTINCT-BATTLES.md` §9.19; `OPEN-QUESTIONS.md` §2-next. **Code:** `js/cardbattle.js` (`_cbAdvance`, `cardBattleResetUnit`, `_cbClashBack`, `_cbSeq`), `js/cardfan.js`, `game.html`. **Status:** implemented; verified by `tests/cardbattle.js` and `tests/cardfan.js`.

## DECISION: The hex floor's floodlight towers, sentry turrets and corner cooling units taken out (2026-12-06, build `2026-11-17hw`, branch `claude/hex-cleanup`)
- **The owner:** "clean up the facility in the main hallway. There's like freaking crap everywhere"; the hex floor; of floodlights, vending/coolers/bins, plants and sentries: "Floodlight towers, Sentry turrets".
- **Then:** the Server Room's corner cooling units, "weird boxes ... totally messed up with their geometry": "Remove them".
- **Rule:** no floodlight tower, sentry turret or corner cooling unit on the hex floor; the rest stays. **Canonical:** `FACILITY.md`, "The hexagon ground floor". **Status:** implemented and verified (see the changelog).

## DECISION: Status looks on every body, and a flash and a word when a combo lands (2026-12-06, build `2026-11-17hv`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "should create different animations for the different status effects on the creatures to make combos more readable"; of the drafts' four layers, "Looks on the body, Combo flash + word"; the word "Names + multiplier"; "Followers too (Recommended)".
- **Rule:** in the 3D game each status a body carries is drawn on it while it lasts (nine looks; FROZEN and DISORIENTED none), on creatures, your followers and the cube, in and out of battles. A hit that gets a status's bonus says, once it lands, the combo's name and its bonus as the rule has it (CONDUCTS, CHILLS, SEEPS ×1.25; SEARS ×1.25; SHATTER +40%; FESTERS ×1.5; CONTAGION), and its creature flashes in the combo's colour. Drawing only: no rule or number changed.
- **Not picked:** the icons with the turns left; the card's word before you play it. **The agent's, provisional:** the looks' shapes, sizes and colours, the word's size and timings, the 3D game only.
- **Canonical:** `EFFECTS.md` §3b; `OPEN-QUESTIONS.md` §2-status. **Code:** `view3d/statuses.js`, `js/combat.js`, `js/damage.js`, `js/helpers.js`, `js/cards.js`, `js/cardbattle.js`. **Status:** implemented; verified by `tests/statuslooks.js`.

## DECISION: Build hq's open questions answered; a Mage walks toward a flask it cannot see (2026-12-06, build `2026-11-17hs`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "Keep BATTLE · 3"; "No battle from the blast"; "Leave it out" (the acid flask in a battle); "Walk toward it" (a flask out of the Mage's sight); "Keep: never charges"; the timings "Keep as is".
- **Rule:** a Mage's basic card on an explosive flask it cannot shoot from its square is its order, and its turn is the walk toward a square it can shoot it from (MOVE NOW, ATTACK LATER, `CARD-BATTLES.md` §2.39), its card ready again next round. The rest as built in `hq`.
- **Supersedes:** the agent's provisional OUT OF ITS SIGHT (the card not played). **Canonical:** `CARD-BATTLES.md` §2.89; `OPEN-QUESTIONS.md` §2-hq. **Code:** `js/cardbattle.js`. **Status:** implemented; verified by `tests/mageflask.js`.

## DECISION: The enemy card starts a battle, and Mages set off the flasks in and out of battles (2026-12-06, build `2026-11-17hq`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "Should also be able to target a wild creatures that you see you can start a battle with them, and it will start a battle with it and every creature near it as a team. Also, you should be able to target explosive items on the map with mages to make them explode." Asked: the creature "pop[s] up on the little roster under it" (the enemy card, "the pop-up that happens when card battles are turned off"); the flasks "in and outside of a battle"; the blast "As today"; a Mage's "Basic attack".
- **Rule:** with card battles on, the creature nearest you is on the enemy card and its button starts a battle with it and those near it (the battle's group); a flask on the card sends the Mages to shoot it; in a battle a Mage's basic attack card on an explosive flask in the battle's room is its turn's shot; the blast unchanged (your side too).
- **The agent's, provisional:** the button's word and count; no battle from a blast out of a battle; the explosive flask only in a battle; no walk to a flask out of sight; no charge; the timings. `OPEN-QUESTIONS.md` §2-hq. **All answered 2026-12-06** (the entry above): kept as built, but for the walk.
- **Canonical:** `CARD-BATTLES.md` §2.89; `FACILITY.md` (the hazard containers); the robots' gap `FACILITY-CIRCUIT.md` §4. **Code:** `js/cardbattle.js`, `js/targeting.js`, `js/mixtool.js`, `js/cardfan.js`, `js/hazards.js`, `js/view3d.js`, `view3d/gameview.js`, `view3d/gamemap.js`. **Status:** implemented; verified by `tests/mageflask.js` and in a real browser; not playtested.

## DECISION: The Crystal is safe, no ant raids, the real-time fallen come back as in card battles (2026-12-06, build `2026-11-17hp`, branch `claude/friendly-thompson-w581x0`)
- **The owner** (answering the open questions of the entry below): "The cube shouldn't be knocked down anymore. It's a safe environment."; of the Crystal's sliver: "No, I don't. I think I might just get rid of [raids] too", then "No raids, Crystal safe"; "Like card battles" (the real-time fallen); "Reset them" (class options, formations); "Say what's kept"; "NOT YOURS YET"; "NO CARDS YET".
- **Rule (the new game only):** no creature drains the Crystal; no ant raids; the cube is never hurt (already so); a squad member that falls in a real-time fight comes back free, at full health, beside you once no fight is near.
- **The agent's, provisional:** a fight is "near" within 8 tiles or while an alarm is up; a follower holding a room comes back as before.
- **Supersedes:** the 1% sliver as a rule (kept only as a safety net) and the free return with no power as a reading (moot).
- **Canonical:** `INSTINCT-BATTLES.md` §2.9 rules 30 to 32, §9.17. **Code:** `js/crystalpower.js`, `js/predator.js`, `js/antraids.js`, `js/game.js`, `js/facilityplay.js`, `js/cardsui.js`. **Status:** implemented; verified by `tests/forgood.js`.

## DECISION: A battle log under END TURN; a tactic card's symbol shakes up over its user (2026-12-06, build `2026-11-17hn`, branch `claude/battle-log`)
- **The owner:** an animation for a tactic card (the symbol and the name, shaking, not too formal) and a battle log (placement A of four, then smaller with HIDE and FULL LOG at its foot). Water forms: no redesign now. Opponents: the animation only, for now.
- **Rule:** `CARD-BATTLES.md` §2 item 72. **Status:** implemented; verified by `tests/cardbattle.js` and a browser screenshot. The numbers the agent's, provisional.

## DECISION: Every card yours for good, NEW GAME keeps your cards and decks, and no game over (2026-12-06, build `2026-11-17hm`, branch `claude/friendly-thompson-w581x0`)
- **The owner:** "There's no need for the selection of cards to bring with you on your campaign anymore. The game pretty much has no room for you to die anymore, so I kind of want to keep it that way. It's just about building the best deck you can." Asked, the owner chose "Every card yours for good", "Remove game over too", "New game only", "All cards and decks", "Can't be destroyed", and "when the followers are knocked out during a fight, they just come back full health at the end of the fight".
- **Rule (the new game only; `?engine=2d` as it was):** no hand and no pick screen; every card you get is yours for good at once; NEW GAME keeps your equip, tactic and energy cards and your decks; the Crystal cannot be destroyed (it keeps a sliver); you always come back; a follower that falls in a card battle comes back beside you at full health when it ends, free.
- **The agent's, provisional:** the sliver (1%); your return free when the Crystal has no power (the reading of "Remove game over too"); the words NOT YOURS YET · FROM A PACK OR THE CARD SHOP; the cube's options and formations not carried over. `OPEN-QUESTIONS.md` §2-hm.
- **Supersedes:** in this game, the hand of three and the ◆1,000 unlock (`TUTORIAL.md`, the CARDS section), the game over (`FACILITY.md`, the Crystal's power), and the non-goal on meta-progression (`INSTINCT-BATTLES.md` §4).
- **Canonical:** `INSTINCT-BATTLES.md` §2.9, §9.17. **Code:** `js/cards.js`, `js/cardsui.js`, `js/decks.js`, `js/facilitysave.js`, `js/facilityplay.js`, `js/crystalpower.js`, `js/predator.js`, `js/game.js`, `js/cardbattle.js`. **Status:** implemented; verified by `tests/forgood.js`.

## DECISION: The roster names a follower's speed (2026-12-06, build `2026-11-17he`, branch `claude/speed-roster`)
- **The owner:** "Speed should be identified in the roster as normal, slow, or fast."
- **Rule:** the roster card's SPEED shows FAST, NORMAL or SLOW instead of a figure. The tier follows SPEED's lines (next entry) on the creature's lasting pace. A clone is never FAST. The bar stays.
- **Code:** `cardBattleSpeedTier` (js/cardbattle.js), `_ccFocusStats` (js/commandcenter.js). **Status:** implemented; verified by `tests/carousel.js`.

## DECISION: Speed gives action points and hexes; in your squad the formation rules (2026-12-05, build `2026-11-17hd`, branch `claude/formation-adhere`)
- **Context:** the owner: "there's behavior for whenever they're not in your squad, and then there's behavior for when they're in the formation, which they adhere to"; then "the player has action points [...] speed is attributed to how many action points you get in a turn, and how many tiles you can walk on each action point".
- **Decision:** in your squad, no rushing to the front and no style in where it walks (the line's order by style kept); SPEED: FAST 2 points / 2 hexes, NORMAL 1 / 2, SLOW 1 / 1, for everyone; the second point never a second attack; the cube always NORMAL.
- **Alternatives turned down:** your side only, or the cube only; 2 tiers; the second point for anything, or for moving only; the cube's speed by class, or always fast.
- **Status:** Implemented; verified by `tests/cardbattle.js`; the lines (0.026, 0.016) the agent's, provisional. Not playtested.
- **Docs:** `INSTINCT-BATTLES.md` rule 15; `CARD-BATTLES.md` §2.39, §2.53; `FACILITY-CIRCUIT.md` §0, §4.

## DECISION: The Circuit is the game's direction: the Crystal, a grand showman, hosts a tournament in its facility (2026-12-05, no build, branch `claude/dialogue-portraits`)
- **Date / branch / build:** 2026-12-05 · `claude/dialogue-portraits` · no build (direction only).
- **Context:** the owner: "The circuit, this is the new direction for the game. The crystal is the game master, and he's created this facility that hosts a tournament or a battle royale where it's everybody against themselves and trying to find the best deck possible and the best 3 followers. And there's tournaments every now and again with specific rules, and you can play and get booster packs, and there's different levels to the tournaments, so you can play a beginner level tournament or an expert level tournament." Asked in one question box.
- **Decision:** the tournament **replaces** the facility story (the blackout, power, defending the Crystal, the sewer purification); the Crystal is the game master, **a grand showman**; the contestants are **the robots, other cubes and named bosses**; **you are a new contestant**, taught by the Crystal in the tutorial; tournaments come now and again with their own rules and levels (beginner, expert), and pay booster packs.
- **Alternatives turned down:** the old story alongside, or reframed as parts of the Crystal's game; a cold referee, a mysterious or a trickster Crystal; wild creatures as contestants; you made by the Crystal, or left open.
- **Status:** **Designed** in outline; nothing built; the old story **Superseded** as the story but still in the code.
- **Docs:** `FACILITY-CIRCUIT.md` §0; `TUTORIAL.md` (marked); `OPEN-QUESTIONS.md`.

Decisions made before 2026-11-01's framework have not been migrated: their rules remain in the current feature documents, `CHANGELOG.md` and `OPEN-QUESTIONS.md`. The entries below start with the framework itself and the card decisions made the same day; add new ones as the framework is used.

## DECISION: A follower's Secondary and Ultimate are paid from its energy and the hand's together

- **Date:** 2026-12-05 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17gt`
- **Status:** the owner's ask and answer approved; **implemented and verified** (`tests/cardfan.js`); the order of paying the agent's, **provisional** (`INSTINCT-BATTLES.md` §11.16).
- **Context:** build `2026-11-17go` let the hand pay for tactic cards only; a Secondary or an Ultimate still needed all its energy on the follower (§2.7: the Ultimate "kept on the follower").
- **Decisions** (the owner): "The attacks also need to draw from the energy from the hand and be applicable or selectable, that's the word, in the turn view"; asked whether the Ultimate as well: "Both attacks".
- **Alternatives:** the Secondary only, the Ultimate still built up on the follower (offered, not chosen).
- **Supersedes:** §2.7's "kept on the follower" for the Ultimate.
- **Docs/code:** `INSTINCT-BATTLES.md` §2.7, §9.15, §11.16; `FACILITY-CIRCUIT.md` §4 RI; `CHANGELOG.md` build `2026-11-17gt`; `js/cardbattle.js`, `js/cardfan.js`, `game.html`; `tests/cardfan.js`.

## DECISION: A tactic card is paid from the follower's energy and the hand's together; a placed tactic card can be taken back until END TURN

- **Date:** 2026-12-05 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17go`
- **Status:** the owner's two asks approved; **implemented and verified** (`tests/cardfan.js`, `tests/cardbattle.js`); the readings below the agent's, **provisional** (`INSTINCT-BATTLES.md` §11.15).
- **Context:** a tactic card was paid only from the energy on the follower it went on, so one energy on a follower and one in the hand could not pay a card of 2; and a card once placed could not be undone.
- **Decisions** (the owner): "whenever you're in a card battle and you have one energy on a follower and one energy in your hand, the card, the tactic card, should light up and use your energy"; "make it to where you can refund your tactic cards [...] you then see it in the followers little action menu [...] and the energy spent on it this turn will be returned to the hand."
- **The agent's readings:** the hand pays tactic cards only (not a follower's own Secondary or Ultimate); the follower's energy is spent first; a card can be taken back only while its effect waits on the follower (an attack card's twist, a guard, FOCUS, COVER, VIRULENCE, BACKWASH, ADRENALINE, DOUBLE TIME), not one that did its work at once; an attack card's basic order goes with it; every energy card paid goes to the hand, a follower's own element's too; a follower's chip opens its cards though it has its order when it has something to take back.
- **Alternatives** (not taken): the hand paying every cost; taking back any card, with its effect on enemies undone; the energy returning to where it came from; a separate REFUND button.
- **Docs/code:** `INSTINCT-BATTLES.md` §2.6, §9.13, §11.15; `FACILITY-CIRCUIT.md` §4 RI; `CHANGELOG.md` build `2026-11-17go`; `js/cardbattle.js`, `js/cardfan.js`, `game.html`; `tests/cardfan.js`, `tests/cardbattle.js`.

## DECISION: Attack moves or tactic cards, one set at a time (2026-12-05)
- **Date / branch / build:** 2026-12-05 · `claude/zen-cerf-3m8mq5` · `2026-11-17gn`.
- **Context:** the owner wanted a creature's attacks and MOVE to stop reading as cards in the hand: shown when it is picked, rising in, with its picture. Four drafts were drawn (`design/battle/own-cards-drafts.png`, not kept in the repo); instead the owner asked for a switch: "grayed out with a little arrow saying tactic cards or attack moves [...] clicking the grayed out card at the very end".
- **Decision:** **toggle only** (no fixed spot over the hand). YOU's plate: your hand. A follower's plate: its attack moves, and a shadowy switch card in a greyed-out corner ("that side of the screen would be grayed out and it would have a shadowy card there") for its tactic cards. A follower has no hand of energy ("they don't have energy cards in their hand"): its tactic side is the shared hand's tactic cards **it can play now** (asked; the alternative of cards given to it and kept, a new rule, turned down for now). Its energy is the orbs on its plate.
- **Alternatives turned down:** the attacks beside the hand at the fan's right end (build `fz` to `gl`, **Superseded**); a fixed row over the hand's top right (the owner's first words, then "Toggle only").
- **Status:** **Implemented and Verified** (`tests/cardfan.js`); not playtested. The look, the timing and opening a picked follower on its attacks are the agent's.
- **Docs:** `INSTINCT-BATTLES.md` §9.8, THE SWITCH; `CHANGELOG.md` `2026-11-17gn`.

## DECISION: The equip rework's shape, and three tactic cards' numbers (2026-12-05)
- **Date / branch / build:** 2026-12-05 · `claude/zen-cerf-3m8mq5` · `2026-11-17gl` (the tactic numbers built; the equip cards not).
- **Context:** the owner: "Prompt open questions now". Asked in three question boxes: the equip rework's six questions (`EQUIP-CARDS-REWORK.md` §5) and the tactic trial's three proposals (`INSTINCT-BATTLES.md` §9.9, §11.12).
- **Decision:** the electric two stay as BATTERY and SCAVENGER; a full drone ladder (HOVER, TARGET LOCK, HUNTER OPTICS, OVERCLOCK CHIP); water gets two cards, CURRENT RIDER (a free second MOVE once each battle) and CRASHING WAVE; the equip cards work in card battles only; the Technician gets RIPOSTE, the Mage DYNAMO, SPLIT BOLT and LEY LINE. CRUSHING TIDE hits for a quarter of power; VIRULENCE and TIDAL SURGE cost 2.
- **Alternatives turned down:** the agent's first water three ("Those kind of suck"); its first class cards, built on wind-ups, cooldowns and charges, which the card battles no longer have (the owner: "there's no such thing as wind ups or cool downs anymore"); two drone cards that repeated flux's and core's.
- **Status:** the tactic numbers **Implemented and Verified** (`tests/cardbattle.js`); the equip rework **Designed**, nothing built; each card's numbers the agent's. Still open: any row the owner wants changed.
- **Docs:** `EQUIP-CARDS-REWORK.md` §3.2 to §3.6, §4.1, §5; `DEALT-CARDS.md` §6.4.89; `INSTINCT-BATTLES.md` §9.9, §11.11, §11.12; `OPEN-QUESTIONS.md` item 14.

## DECISION: The open questions of 2026-12-05: evolving's readings stand, the tutorial says when a follower is ready, the tactic cards get a measured trial, the cube's options are drafted for the owner's pick, the prototype is dropped

- **Date:** 2026-12-05 (asked in two question boxes after step 6) · **Branch/build:** `claude/zen-cerf-3m8mq5`, build `2026-11-17ga`
- **Status:** the owner's answers approved; **implemented** where they called for a build (the tutorial's line, `tests/facilityplay.js`; the trial, `tools/tactic-trial.js`); **proposed** where they called for a draft (`INSTINCT-BATTLES.md` §5d, §11.12). One conflict open (below).
- **Context:** `INSTINCT-BATTLES.md` §11 held eight open questions after steps 5 and 6; the owner asked to be prompted with them ("Prompt me the latest open questions").
- **Decisions** (`DEALT-CARDS.md` §6.4.76 to 81): evolving by sacrifice is **the player's choice of when, outside a battle only**, and **the tutorial adds a line when a follower is ready**; the attack cards are **the twist on the next basic hit** (confirming §6.4.74); the seventeen cards' numbers get **a measured trial now**, the agent then proposing numbers; the cube's options: **the agent drafts, the owner picks** (levels, costs, the tap, the panel, the class screen, with pictures); the Player cards' draft was **already approved** (§6.4.73); the Notion page's battle prototype is **dropped**.
- **Alternatives** (not taken): evolving on its own at level 8, or asked once; evolving in a battle; the starters keeping their elements; an attack card as a free hit of its own; keeping the numbers until a playtest; building the cube's frame first with stand-in options.
- **Open:** the option chosen for the attack cards was worded "kept across rounds", against §6.4.75's "it won't save it for the next round", which is built; the build stands until the owner says.
- **Docs/code:** `INSTINCT-BATTLES.md` §5d, §9.9, §11; `DEALT-CARDS.md` §6.4.76 to 81; `TUTORIAL.md`; `DEVELOPMENT-FRAMEWORK.md` (the tool); `CHANGELOG.md` 2026-12-05; `js/tutorial.js`, `tools/tactic-trial.js`, `design/tactic-trial.json`, `js/cardbattle.js` (SPLASH), `design/battle/cube-options-tap.png`, `cube-options-panel.png`.

## DECISION: In the Instinct game a follower is evolved by giving up an energy card from the stock at level 8 or above; no energy slots

- **Date:** 2026-12-01 (the owner's rule), 2026-12-05 (built) · **Branch/build:** `claude/zen-cerf-3m8mq5`, build `2026-11-17fx` (Instinct's step 6)
- **Status:** the owner's rule approved; **implemented** (`INSTINCT-BATTLES.md` §9.7) and checked by `tests/energycards.js` and `tests/squadfly.js`; **the agent's readings provisional** (below). Not playtested; not seen on an iPad.
- **Context:** energy cards sat in a follower's slots (`ENERGY-CARDS.md`): one made an egg's element and evolved it at level 8 on its own; three on an evolved form opened its attacks and set its elemental power. Instinct's step 3 moved energy into the hand in a battle, leaving the slots a second job the hand already did.
- **Decision (the owner, 2026-12-01, `INSTINCT-BATTLES.md` §2.3 rule 12, `DEALT-CARDS.md` §6.4.6, §6.4.49):** "Evolving a follower costs an energy card, given up for good, at level 8 or above; before that it has no element and no colour"; old saves: "Energy back to stock". The owner's "Go for it" of 2026-12-05 on the agent's four readings.
- **Rules as built:** no follower has slots in the Instinct game; EVOLVE on the roster and the squad card at level 8 or above, the element chosen among the cards you hold, one given up for good, the form its class's in that element; nothing evolves on its own; an evolved follower's attacks are open and its elemental power is 1; a maker's card for an egg of yours goes to the stock; a save's slotted cards return to the stock on load. `?instinct=off` and `?engine=2d` keep the slots.
- **The agent's readings, provisional:** you choose when (not on reaching level 8); outside a battle only; the slots' unlocking job ends; the egg's and the starting three's cards to the stock, the eggs elementless; the chips, tokens and words of the screens.
- **Alternatives** (not taken): evolving on its own at level 8 into the element of the first card held; a choice offered once at level 8 then closed; evolving in a battle as a card played.
- **Docs/code:** `INSTINCT-BATTLES.md` §2.3 rule 12, §9.7, §11.13; `ENERGY-CARDS.md` status; `DEALT-CARDS.md` §6.4.6, §6.4.49; `FACILITY-CIRCUIT.md` §4 RI; `CHANGELOG.md` 2026-12-05; `js/energy.js` (`ENERGY.sacrifice`, `energyEvolve`, `energyEvolveWhyNot`, `energyApplyRecord`), `js/evolution.js` (`evoApply`, `evolutionForElement`), `js/levels.js`, `js/cardsui.js` (`_energyEvolveRow`, `energyEvolvePick`), `js/squadfly.js` (`_sfEvolveDraw`), `js/unitinfo.js`, `js/infodex.js`, `js/clone.js`.

## DECISION: A tactic card is free to place and takes effect at once; the hand is discarded; packs hold 8 cards with tactic cards among them

- **Date:** 2026-12-04 (the answers), 2026-12-05 (built) · **Branch/build:** `claude/zen-cerf-3m8mq5`, build `2026-11-17fw` (Instinct's step 5)
- **Status:** approved; **implemented** (`INSTINCT-BATTLES.md` §9.6) and checked by `tests/cardbattle.js` and the pack suites. Not playtested; not seen on an iPad.
- **Context:** Instinct's step 4 held a tactic card as the follower's order, spending its action point; the owner was asked how the round should run once it opens on the player's hand (rule 13a).
- **Decision (the owner's words, 2026-12-04, `DEALT-CARDS.md` §6.4.69, §6.4.70):** "Cards are free to place"; "At once"; "Discarded"; an unplaced energy card "Auto-attached"; SHUFFLE "Costs the cube's option". And of the packs (§6.4.12, §6.4.26): 8 cards, 4 energy and 4 others, at double the price, the equip cards among the 4.
- **Rules as built:** a tactic card from the hand costs its energy and never the action point and does what it says as it is placed; an attack card is the twist on that follower's next basic hit (the agent's reading, to be confirmed); the hand is discarded at the round's end, rule 9's energy card attached first; ADRENALINE and DOUBLE TIME give a second action point; Pack 1 ◆100 and Series 2 ◆150, 8 cards, the tactic cards rolled with the equip cards by rarity (cost 0–1 Unrefined, 2 Refined, 3 Precision, the two second-action cards Prototype: the agent's). SHUFFLE stays a follower's action until the cube's options are built.
- **Alternatives** (offered, passed over): a card uses the creature's action, or by the card; at END TURN in order; the hand kept.
- **Docs/code:** `INSTINCT-BATTLES.md` §2.1 rule 4, §2.4 rule 15, §2.6b, §9.6; `DEALT-CARDS.md` §6.4.69; `CHANGELOG.md` 2026-12-05; `js/cardbattle.js` (`_cbTcPlace`, `_cbHandDiscard`, `cardBattleMod`), `js/decks.js`, `js/cards.js` (`equipPackDeals`), `js/cardsui.js`, `js/cardicons.js`.

## DECISION: The tutorial's first recruit is free

- **Date:** 2026-11-24 · **Branch/build:** `claude/remove-recruit-posts` (from main `e480e741`, build `2026-11-17dl`); no build of its own (not stamped), not pushed by the agent
- **Status:** approved; **implemented** and checked by tests (`tests/followerspots.js`, the full `node tests/run.js`). Not seen on an iPad; not playtested.
- **Context:** with the recruitment posts removed (the entry below), a new player reaches the tutorial's RECRUIT step with 100 shards and + RECRUIT costs 200 (measured; `OPEN-QUESTIONS.md`, Open 2026-11-24).
- **Decision (the owner's words, 2026-11-24):** **"First recruit free"**.
- **Rules:** while the tutorial is in progress and its RECRUIT step is not done, + RECRUIT costs nothing; once one recruit has been made in the tutorial the price is `RECRUIT_COST` (200) again. A free recruit asks who makes room when the squad is full, as + RECRUIT does. After the tutorial, or past its RECRUIT step, nothing changes. Whether it has been used is saved (`script.fr`); a save without it loads as before (not used). The step reads `OPEN THE ROSTER (BOTTOM BAR) AND PRESS + RECRUIT: YOUR FIRST IS FREE.`; the button says FREE in place of the price.
- **Alternatives** (offered when the question was raised; not chosen): a starting sum, a tutorial reward, leaving it.
- **Docs/code:** `FOLLOWER-PROGRESSION.md` §1; `TUTORIAL.md`; `OPEN-QUESTIONS.md`; `CHANGELOG.md` 2026-11-24; `js/clone.js` (`recruitFreeNow`, `recruitPrice`), `js/facilitysave.js`, `js/commandcenter.js`, `js/tutorial.js`; `tests/followerspots.js`.

## DECISION: The follower recruitment posts are removed entirely; recruiting is the roster's + RECRUIT

- **Date:** 2026-11-24 · **Branch/build:** `claude/remove-recruit-posts` (from main `e480e741`, build `2026-11-17dl`); no build of its own (not stamped), not pushed by the agent
- **Status:** approved; **implemented** and checked by tests (`tests/followerspots.js` and the suites that set up posts, the full `node tests/run.js`), and by pictures of the 3D view and the low camera before and after. Not seen on an iPad; not playtested.
- **Context:** the owner, of the low camera, 2026-11-23: **"It's showing me staircases and spawn pads for followers, which I'm thinking about removing"** (`OPEN-QUESTIONS.md`, the low camera, question 5).
- **Decision (the owner's words, 2026-11-24):** **"The respawn pads, remove them"**. Asked how far to go: **"Remove posts entirely"**.
- **Rules:** the eight recruitment posts (`spot_lobby` … `spot_cold`) and their eggs are gone, in the 2D game and the 3D view: no pads, eggs or labels, and no claiming. Recruiting is only the roster's + RECRUIT (`RECRUIT_COST`, 200 shards, unchanged); breeding stays. The tutorial's RECRUIT step drops the egg part of its text (its hint the sentence on the eggs and pads); no number changed. A saved game's claimed-posts list is ignored on load; followers already recruited from posts stay as they are.
- **Alternatives:** the pads only, keeping the posts in another form (not chosen: "Remove posts entirely").
- **Supersedes:** the posts as built (2026-10-31: claimed once; "Free, once", `OPEN-QUESTIONS.md` §1f), kept as history in `FOLLOWER-PROGRESSION.md` §1. The staircases in the same remark are not decided and stay.
- **Found on the way:** a new player reaches the RECRUIT step with 100 shards and + RECRUIT costs 200; a post's free egg had finished that step. *(Answered the same day, "First recruit free": the entry above.)*
- **Docs/code:** `FOLLOWER-PROGRESSION.md` §1; `TUTORIAL.md`; `FACILITY.md`; `VIEW-3D.md`; `ENERGY-CARDS.md`; `OPEN-QUESTIONS.md`; `CHANGELOG.md` 2026-11-24; `bible.html`; `js/followerspots.js` (removed), `js/facilitymap.js`, `js/facility.js`, `js/facilitysave.js`, `js/facilityplay.js`, `js/facilitystyle.js`, `js/facilitytutorial.js`, `js/facilitygrow.js`, `js/fluxmove.js`, `js/draw.js`, `js/tutorial.js`, `js/infodex.js`, `game.html`; `tests/followerspots.js` and the suites that used the posts.

## DECISION: The low follow camera and the rolling world (draft B of the cozy camera)

- **Date:** 2026-11-23 · **Branch/build:** `claude/cozy-camera-drafts` (over main's build `2026-11-17db`); no build of its own, not pushed by the agent
- **Status:** approved; **in progress** behind its own switch, `?cam=low` (`VIEW-3D.md` §8). Without the switch the game is exactly as it was. Not seen on an iPad; not playtested.
- **Context:** the owner, 2026-11-23: **"I really think that I want to try like a Animal Crossing type camera angle and world feel"**. Three drafts were drawn over the real game (`design/cozy-camera/`): A a low follow camera; B A plus the rolling-world curve; C B plus a cozy light, sky and palette.
- **Decision (the owner's word):** **"B"**.
- **Rules:** B is the low follow camera plus the rolling-world curve. It is not C's cozy light, sky and palette. That genre's camera principles only, never its characters, art, UI or exact look. Built behind a switch, in stages, without changing what players get today.
- **Not decided** (`OPEN-QUESTIONS.md`, Open 2026-11-23, the low camera): the card battle's angle (today's near top-down kept: the owner earlier, "still top down so I can lay the cards down"); the walls' heights (today's kept); the curve's strength and the camera's distance (the drafts' values kept as provisional knobs: view 40°, pitch 30° down, 9.5 tiles, the aim 2.2 tiles ahead, following at 6/s, k = 0.013); what fills the void beyond the map (B has no sky: today's background colour kept).
- **Alternatives:** A (no curve); C (B with a cozy feel): not chosen.
- **Docs/code:** `VIEW-3D.md` §8 (the feature specification; stages 1 to 4 built: the camera and the curve, the 2D through it, the walls judged from it, horizon culling); `CHANGELOG.md` 2026-11-23; `view3d/lowcam.js`, `view3d/gameview.js`, `view3d/core.js`, `js/config.js`, `js/view3d.js`, `js/game.js`, `js/input.js`, `js/drops.js`, `js/facilityplay.js`, `js/techabilities.js`; `tests/view3d.js`, `tests/engineplan.js`.

## DECISION: The low camera after the owner tried it: less loaded in, no 2D through walls, half the curve, long pieces bent

- **Date:** 2026-11-23 · **Branch/build:** `claude/low-camera-fixes` (over main's build `2026-11-17dg`); no build of its own (not stamped), not pushed by the agent
- **Status:** approved (the owner's feedback); **implemented** behind `?cam=low` (`VIEW-3D.md` §8.14). Without the switch the game is as it was. Not seen on an iPad; not playtested.
- **Context:** the owner, 2026-11-23, after trying `?cam=low` (build `2026-11-17dg`): "All right, so I'm looking at it, and one thing's for sure, I think that it needs to load less in. It's showing me staircases and spawn pads for followers, which I'm thinking about removing, by the way. Well, you definitely have to remove the instances of all these highlighted tiles being visible through the walls. I think that the roundness is too much, and I see this pipeline that goes down the main hallway above the snack machines. It's yellow, and it doesn't bend properly with the map's aesthetic."
- **Decision:** (1) the low camera draws less: nothing 3D or 2D past 22 tiles from the player (`LOWCAM.see`), another room's things past 12 (`seeRoom`); (2) nothing 2D drawn over the picture where a standing wall hides its place from the camera; (3) the curve halved, k 0.013 to 0.0065 (`LOWCAM.k`), as the owner's "too much"; (4) long pieces (the hallway's yellow pipe and every other) cut so they bend with the world (`LOWCAM.seg` 1.5 tiles). The distances and the cut length are the agent's, provisional knobs; the halving is the brief's.
- **Not decided:** removing the staircases and the follower posts' pads (the owner is "thinking about removing" them: `OPEN-QUESTIONS.md`); they stay. *(The pads: decided 2026-11-24, "Remove posts entirely": the entry above. The staircases stay.)*
- **Docs/code:** `VIEW-3D.md` §8.14; `CHANGELOG.md` 2026-11-23; `view3d/lowcam.js`, `view3d/gameview.js`, `js/view3d.js`, `js/game.js`, `js/commandcenter.js`, `js/facilityportals.js`, `js/facilitytutorial.js`, `js/stations.js`, `js/techabilities.js`; `tests/view3d.js`.

## DECISION: The sewer kit: services, equipment and plants on the sewers' walls and banks; no patches on the walls

- **Date:** 2026-11-27 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17dt`
- **Status:** implemented in the 3D view, `view3d/sewerdress.js`; checked by `tests/view3d.js` ("THE SEWER KIT" and the sewer look's earlier checks, the guard among them) and by pictures of the real game (`design/sewer-kit/drafts/`). Not seen on an iPad; not playtested.
- **Context:** the owner: "I want to upgrade the sewer and make it look better with more textures and better equipment around the map, fully rendered objects and pipes that go along the walls, just stuff you'd find in a sewer." Draft 1 (pipes, equipment, stains, covers); the owner: "Yes right direction, add plants to pipes and add cracks with plants too, plants near water under sidewalk". Draft 2 (the plants); the owner: "Looks really good, I don't like the red brick... what can we do instead?"; shown concrete, grey brick and old tile in its place: "How about no different look? Just no patchy looks."
- **Rules:** every wall face carries a run of services chosen by its seed (a main with flanges, gate valves and risers; a green water line with marker bands, valves, gauges and drops; a cable tray or two conduits with junction boxes), turning into the wall at its ends; panels, cabinets, vents and switch boxes hang on the walls (nothing stands on the floor but low grass); stains (rust, grime, damp, the tide line); plants: tufts and vines on the big pipes, ferns at cracks up the walls, grass in cracks on the rooms' floors, ferns, reeds and moss on the banks by the water; round access covers on the rooms' floors. **The plants grow only by the light** (the owner: "The greenery needs to be near the lighting"): within 3.5 tiles of a lamp (the agent's reach), likeliest under it; none past it. No signal red (the part a hand works keeps it), no loose crates or drums. The walls: the stone blocks only, no brick or broken-plaster patches.
- **Supersedes:** FAITHFUL's two plain back-wall pipes and its brick clusters (`2026-11-22`/`23`, kept as history in the entries below and `design/sewer-variety/`).
- **Docs/code:** `VIEW-3D.md` §7; `CHANGELOG.md` 2026-11-27; `OPEN-QUESTIONS.md`; `view3d/sewerdress.js`, `design/sewer-kit/` (the drafts and their builder), `tests/view3d.js`, `dist/view3d.js` (made).

## DECISION: The electric technician is the MANTA RAY (design No. 948), in place of the Hover Shell

- **Date:** 2026-11-23 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17de`
- **Status:** implemented: its sprites (`img/evo/hovershell.png`), its 3D body, its name; checked by `tests/evolution.js`, `tests/followercombat.js`, `tests/cards.js`, the full run, and by playing it in the real game (2D and 3D, a card battle with SHOCK ZAP and DRIFT SLASH). Not seen on an iPad; not playtested.
- **Context:** the owner sent a concept sheet (MANTA RAY, Electric Technician): "I want to switch out the electric technician for this creature, which is a manta ray. I don't know why but the AI agent I was using made it look like he has ears on its back, but those are tails that should be more towards the back of the creature". The agent modelled it in 3D with the tails moved to its rear and showed one draft (No. 948), with questions on the name, the Hover Shells already in play, its attack looks and smooth or faceted.
- **Decision (the owner's word):** **"Hell yes"**, then **"Push"**.
- **Rules:** the electric technician's body is the Manta Ray: a smooth mound of jet black gel, two wide wings with turned-up tips, see-through violet glowing edges, a cluster of yellow crystal under each wing, three wavy tails out of the point at its rear, violet going to yellow. Its name is MANTA RAY. It keeps the Hover Shell's id (`hovershell`), moves (SHOCK ZAP), Ultimate (DRIFT SLASH) and numbers, so a follower that was a Hover Shell is a Manta Ray. Its sprite cell is 192 px (room for its tails). **Its species is Mollusk** (the owner, the same day: "This creature is mollusk type"; build `2026-11-17df`; the Hover Shell was a Drone): it is weak to Slashing and Piercing and resists Crushing and Earthquake (`js/damage.js` `DMG_SUBCLASS`), its lean is −1 so its main attack's elemental share is 40% (44% as a Drone; `COMBAT.md` §7.7), and Mollusk species cards fit it, Drone ones no longer.
- **Supersedes:** the Hover Shell, No. 882 (approved 2026-11-01: "Yes to all"); its model stays in `design/evolutions/forms34.js` as history.
- **Docs/code:** `CHANGELOG.md` 2026-11-23; `OPEN-QUESTIONS.md` (the agent's choices to confirm); `VIEW-3D.md`; `ATTACK-CARD-ART.md` (its card not yet redone); `design/evolutions/forms42.js`, `design/evolutions/bake.js`, `js/evolution.js`, `view3d/attacks_electric.js`.

## DECISION: The sewers' walkways are long grate panels (round 4)

- **Date:** 2026-11-23 · **Branch/build:** `claude/sewer-variety` (main `046ab7a2`, build `2026-11-17cs`, merged in); no build of its own, not pushed by the agent
- **Status:** implemented in the 3D view (`?engine=3d`), `view3d/sewerdress.js`; checked by `tests/view3d.js` and by pictures of the real built game (sd-central, the bridge). Not seen on an iPad; not playtested.
- **Context:** round 3 (the entry below) was built; the owner marked up its picture of the dungeon's central walkway, drawing two long rectangles end to end along the walkway with a short gap near the player: **"Should have long style grates"**. Round 4 was drawn (`design/sewer-variety/round4.js`, `start-here-4.png`).
- **Decision (the owner's word, of round 4):** **"Push"**.
- **Rules:** each walkway (the dry tiles within three of the water) is long steel grate panels, five tiles each along the walkway and its full width, set in the concrete with a thin border round each and a short concrete gap between them; the bars run across each panel (the agent's pick: at the game's camera they read as a grate and show the panel's length; bars along it read as plain pavement in round 3); moderate contrast; all panels alike and lined up; no per-tile frames, no rust or patched panels. Everything else as round 3 built it (the brightness, the cleanliness, the Sewers' caps, the dungeon's solid dark: "Keep solid dark").
- **Supersedes:** round 3's smooth continuous grating on the walkways (the entry below, kept as history).
- **Docs/code:** `VIEW-3D.md` stage 3; `SEWER-DUNGEON.md`; `CHANGELOG.md` 2026-11-23; `view3d/sewerdress.js`, `dist/view3d.js` (made), `tests/view3d.js`.

## DECISION: The sewers' walkways are steel grating in concrete, smooth and calm; the sewers lighter and cleaner; no wood (round 3 of the variety drafts)

- **Date:** 2026-11-23 · **Branch/build:** `claude/sewer-variety` (main `046ab7a2`, build `2026-11-17cs`, merged in); no build of its own, not pushed by the agent
- **Status:** implemented in the 3D view (`?engine=3d`), in `view3d/sewerdress.js`; checked by `tests/view3d.js` and by pictures of the real built game. Not seen on an iPad; not playtested. **Superseded in part, 2026-11-23** (the entry above: the walkways' smooth continuous grating replaced by long grate panels; the rest kept).
- **Context:** after 1 FAITHFUL was merged (the entry below), the owner asked for more variety and no wood. Three rounds of drafts were drawn on the game (`design/sewer-variety/`, pictures only), each changed by the owner's words:
  - "Can you make it look less uniform, I guess? The sewer system?"
  - "I don't like the wood. ... It's concrete, but it has like a cage under the feet so that stuff can liquid can go under the feet. Just have like those as the walkways." (round 1: grating panels in concrete frames, of many kinds; a second variation with clutter)
  - of round 1, circling the dungeon's long flat dark slabs: "What is this area, it looks awful. The grating needs almost uniformity" (round 2: one grating kind; the wall tops, stubs and channel sides dressed)
  - of round 2: "Now it looks too dingy ... It looks like almost like a checkered board ... I want it to be smoother, less intrusive" (round 3)
- **Decision (the owner's words, of round 3):** **"The brightness is right. We'll go ahead and push it."** Round 3, as its pictures show; the clutter of round 1's second variation was never asked for and is not built.
- **Rules:** no wood: each walkway (the dry tiles within three of the water, where FAITHFUL's boards were) is one smooth run of steel grating, fine bars along the walkway, low contrast, no frame or seam between tiles, a quiet concrete strip only on its long edges; the bridges' decks a calm see-through grating (alpha-tested); the posts steel; the builder's amber rails rusted steel. Lighter: the baked ambient 0.40 → 0.58, the textures lighter, grime, damp, stains and moss to a light touch, few cracks, the lamps' pools softer. The concrete of a few kinds, each tile turned by its own seed; the walls four pictures (stone, rust streaked under the pipes, plaster broken back to brick, mostly brick), the brick in clusters; breaks in the chain. The Sewers' wall tops and their cut stubs concrete coping like their walls; the floors' sides, the channels' sloped sides and the ledges' sides over the water the walls' stone.
- **Confirmed by the owner (the owner, 2026-11-23, asked which should win in the dungeon (the stone caps, as in today's sewers, or the solid dark): **"Keep solid dark"**):** main had moved on in the meantime: on the dungeon's own branch the owner asked for its empty space to be "completely solid color" and "filled in like a mold" (builds `2026-11-17cr`, `cs`; its wall tops near black, `cj`). Round 3's pictures were drawn before that. So in the sewer dungeon the wall tops, the walls' sides over no room, the filled space and the stubs stay one solid colour (at today's brightness), and round 3's coping is on the Sewers' own walls only; everything else of round 3 is on both. The dungeon's Round Junction bowl ("Make it a solid color") is left as it is. If the owner wants the coping on the dungeon's tops too, it is one line.
- **Kept:** the hook and its fallback (on a failure the world is drawn without the look), the check that nothing standing hides a body in any quarter turn, the water clearing with the purification, the prop kit (`SEWER-PROPS.md`), the lamps, pipes and tanks.
- **Supersedes:** FAITHFUL's timber boards on the walkways and boards on the bridges' girders, its wooden posts, and its darker ambient (the entry below, kept as history).
- **Docs/code:** `VIEW-3D.md` stage 3; `SEWER-DUNGEON.md`; `CHANGELOG.md` 2026-11-23; `view3d/sewerdress.js`, `dist/view3d.js` (made), `tests/view3d.js`; the drafts and their tools `design/sewer-variety/`.

## DECISION: The 3D ant's raised sickles are removed ("3"); they were the "weird horns"

- **Date:** 2026-11-28 · **Branch/build:** `claude/ant-no-horns` (from main `7827d75c`, build `2026-11-17ef`); no build of its own, not pushed
- **Status:** implemented in the 3D view (`?engine=3d`); checked by the suites in the handoff and pictures of the real game. Not seen on an iPad; not playtested.
- **Context:** the owner: **"I kind of want to remove like the weird horns that the ants have."** D (below) was built from a description; shown it, the owner: **"They look the exact same, dude. I seriously can't tell the fucking difference."** A sheet of five pictures was made at the battle camera, every column plainly unlike today: 1 today, 2 no antennae, 3 no raised sickles, 4 no antennae and no raised sickles, 5 a plain ant (4 and no head horns, no thorns).
- **Decision (the owner's words):** **"3"**, chosen from the picture (`sheet-bold.png`, column 3), 2026-11-28: today's ant with its raised front sickles removed.
- **Built:** `ANT_LOOK.sickles` false (nothing of them is built, in any pose); the head horns and the sickles' size (`scythe` 1.05) back as they were, so the game matches the picture chosen. Antennae, thorns, the low sickle jaws, poses and timing unchanged; wild ants and clones alike; the 2D drawing unchanged. The bite loses only the sickles' swing; nothing in the view's attacks refers to them.
- **Kept as switches, not chosen:** `sickles`, `scythe`, `sickleUp`, `horns`, `thorns`, `antennae`.
- **Docs/code:** `VIEW-3D.md` §4.4, `STYLE-EVOLUTION.md` §3, `CHANGELOG.md` 2026-11-28; `design/style-evolution/round2/chamber.js`. Supersedes D (below); changes THE STALKER, variation D's look (2026-11-22) in this one part.

## DECISION: The 3D ant loses its head horns and its sickles are smaller ("D") — **Superseded** 2026-11-28 by "3" (above)

- **Date:** 2026-11-28 · **Branch/build:** `claude/ant-no-horns` (from main `7827d75c`, build `2026-11-17ef`); no build of its own, not pushed
- **Status:** **Superseded** 2026-11-28 (built, then replaced the same day: shown the pictures, the owner could not tell D from today, and chose "3" above). Was implemented in the 3D view; chosen from a description.
- **Context:** the owner: **"I kind of want to remove like the weird horns that the ants have."** Which parts were "the horns" was not known (the Stalker has two back-swept horns on its head, three thorns along its back, one on its waist, one on each knee, raised sickles and elbowed antennae), so four options were described: A today; B no head horns; C B and no back, waist and knee thorns; D B and the raised front sickles lowered or smaller (not removed: the bite uses them).
- **Decision (the owner's words):** **"D"**.
- **The agent's reading, provisional:** "lowered or smaller" built as smaller (`ANT_LOOK.scythe` 1.05 to 0.8: shorter, narrower blades whose elbows sit lower, near the head's height), since lowering alone (`sickleUp` 0.7) laid the blades over the eyes. For the owner to judge from the pictures. Wild ants and clones share the body, so both change. The 2D drawing (`js/bugs3d.js`) is unchanged.
- **Kept as switches, not chosen:** `ANT_LOOK.thorns` (C), `sickleUp`, `antennae`.
- **Docs/code:** `VIEW-3D.md` §4.4, `STYLE-EVOLUTION.md` §3, `CHANGELOG.md` 2026-11-28; `design/style-evolution/round2/chamber.js`. Changes the look decided 2026-11-22 (THE STALKER, variation D, below) in these two parts only.

## DECISION: Your clone in 3D wears mark C, teal-tinted armour ("C teal mint"); the ant's first

- **Date:** 2026-11-23 · **Branch/build:** `claude/clone-drafts` (main `edf4d978`, build `2026-11-17cq`, merged in); no build of its own, not pushed
- **Status:** implemented in the 3D view (`?engine=3d`) for the ant; checked by `tests/view3d.js` (YOUR CLONE) and by pictures of the real game at the battle camera and close up. Not seen on an iPad.
- **Context:** asked whether THE ANT QUEEN should be drawn in 3D, the owner (2026-11-22): "Need clones to be drawn first". Drafts were drawn (`design/clones/`, pictures only): three ways a clone shows it is yours (A teal eyes and a teal stripe, B a teal ring at its feet, C teal-tinted armour), and first 3D bodies for the other cloneable species.
- **Decision (the owner's words):** asked which mark a clone should wear: **"C teal mint"**. Mark C: the whole body tinted teal as if grown in the lab, its eyes teal.
- **The agent's reading:** "mint" read as a lean toward a mint teal: the draft's tint nudged a little toward mint (its hue from 169° to 161°, the colour `#3ee6b0`'s; lightness × 1.3 for the draft's × 1.1), since the draft's C read a deep sea green on the pale floor. For the owner to judge.
- **Built:** an ant that is yours (the 2D's rule: on your side or a clone) is the approved Stalker D body at its class, tinted, with its own body key; enemy ants unchanged. A, B and the draft bodies are not approved.
- **Not answered (not built):** whether the other species' draft bodies read well and which to build first (the beetle, scorpion, spider, mantis and moth stay 2D, their clones too); the roly-poly's look in 3D (its approved look B has painted hazard stripes; the draft's checks are not approved): it stays 2D. THE ANT QUEEN stays 2D, a later step.
- **Docs/code:** `VIEW-3D.md` §3 stage 4, §4.4, §6, §7; `CHANGELOG.md` 2026-11-23; `design/style-evolution/round2/chamber.js` (`ANT_CLONE`, `antCloneTint`), `view3d/gameview.js` (`ant()`), `tests/view3d.js`.

## DECISION: The 3D view with card battles is the game

- **Date:** 2026-11-23 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17ct`
- **Status:** implemented; verified by `tests/engineplan.js` (the rule's table; the players' game and the old one each in a real browser) and the full run. **Not playtested; not seen on an iPad; frame rate there not measured.**
- **Context:** both sat behind switches (`?engine=3d` since 2026-11-16; `?cards` with it since 2026-11-17) "while it grows, the 2D game what players get until the owner says otherwise".
- **Decision (the owner's words):** "I'd like to make the cards and the 3D the actual game now."
- **The rule** (the agent's reading, one place: `js/config.js` `enginePlan`): the plain address over the web (https) is the 3D view with card battles; `?engine=2d` is the game as it was; what is spelled out means what it meant; the website's background (`?attract`) and anything off the web (the tests, a file on disk) with no word in the address stay 2D, and `?engine=3d&battles=cards` is the players' game there.
- **Kept:** the 2D game, whole. It is still what a room the view has not built is drawn as (19 of 38 at this build: the Armory, the Ant Nest, the electrical domain, the subway), what a device with no WebGL gets, and what `?engine=2d` gives.
- **Alternatives not taken:** 3D everywhere whatever the address (every test of the 2D game, 49 real-browser suites and the node ones, would have to opt out, and each would draw 3D frames with no graphics card); holding back until every room is built (the owner said now).
- **Open:** `OPEN-QUESTIONS.md` (2026-11-23): the rooms not built, the iPad's frame rate, the website's background, teaching a battle in the tutorial.
- **Docs/code:** `VIEW-3D.md` §2, §3.7; `CARD-BATTLES.md` §2.71; `AGENTS.md`; `js/config.js`, `js/cardbattle.js`, `js/view3d.js`; `tests/engineplan.js`.

## DECISION: The enemies come weak first: the arena by your progress, the assault nymphs then workers, the Sewers the strong place

- **Date:** 2026-11-23 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17ct`
- **Status:** implemented; verified by `tests/population.js` and `tests/facilityplay.js`. Not playtested.
- **Context:** the arena, the first place with enemies, made scouts, workers, strikers and tanks from the first minute; the tutorial's assault was four scouts, then three strikers; the Sewers' brood was workers and scouts only, so weaker than the arena.
- **Decision (the owner's words):** "We need to make it to where the enemies at the very beginning are very weak, maybe the worker class or anything weaker than that, and then we scale up to the strikers and tanks and the sewers." Asked three things, each of options offered: what makes the arena step up, **"Your progress"** ("Workers only at the start. Scouts join when you win the Crystal's defence, strikers when your first follower evolves (the tutorial's end), tanks when your class's first stage is done"); the assault, **"Nymphs, then workers"** ("4 nymphs, then 3 workers ... Same counts and levels as now"); the Sewers, **"Yes, add strikers and tanks"**.
- **Not chosen:** the place only (the arena workers and scouts for good); the squad's level; the assault as workers then scouts, or left; the Sewers left until the new dungeon's creatures are designed.
- **The agent's, provisional:** the record that stands for each milestone (`spawnProgress`: the assault's step passed; the tutorial over; any class's stage finished, never taken back); each kind at its weight in the full mix; the Sewers' mix (the arena's full one). **No number is new; no level was changed.**
- **Docs/code:** `FACILITY.md` ("Creatures"), `TUTORIAL.md`, `SEWER-QUEST.md`; `js/population.js` (`SPAWN_TABLES`, `SPAWN_WHEN`, `spawnProgress`), `js/tutorial.js` (`TUT.waves`, `tutClassStageDone`); `bible.html`.

## DECISION: The sewers' look in 3D is the painting's, "1 FAITHFUL", on today's Sewers and on the sewer dungeon's rooms

- **Date:** 2026-11-22 · **Branch/build:** `claude/sewer-look` (main `fb4a97bc`, build `2026-11-17cc`, merged in); no build yet
- **Status:** implemented in the 3D view (`?engine=3d`); checked by `tests/view3d.js` and by pictures of the real game (the draft's four spots, all four quarter turns at one, the water clean, three rooms of the sewer dungeon with `?sewerdungeon`). Not seen on an iPad. **Superseded in part, 2026-11-23** (the entry above: the timber boards, the boards on the bridges, the wooden posts and the dark ambient replaced by grating, steel and a lighter look; the rest kept).
- **Context:** the owner, 2026-11-22, sent a painting of a sewer: "This is the direction of the sewer... can it happen?" Two drafts were drawn on the game's own Sewers (`design/sewer-look/`, pictures only): 1 FAITHFUL (as near the painting's mood as the 3D look goes) and 2 IN OUR LOOK.
- **Decision (the owner's words):** "Earthy and the sewers look good"; of which: **"1 Faithful"**; of where: **"Both"** (today's Sewers, and the sewer dungeon's rooms, id `sd_`, as they are built). Variation 2 is not approved.
- **Came with the approved pictures (the draft's own choices, kept as such):** timber boards on the dry tiles within three tiles of the water, stone flags elsewhere; stone bank faces, a stone curb in place of the hazard stripe, posts with a sagging chain along the banks' edges, rusty outlet pipes; the bridges' gratings as boards on their girders; rusted iron and wood for the steel; stone block walls with about one in five broken back to brick, dark stone caps and stubs; rusty pipes along the back walls that sink with their walls; the pumps as rusty tanks; floor grates; murky olive water with one oily sheen layer; lamps at the game's own `light` and `wall_light` decor entries (a sconce, a glow on the wall, a warm pool on the floor, as additive decals); the light baked once into the vertices' colours; no real-time lights.
- **The agent's, with it:** the water still clears as the purification runs: foul is the olive (`#4d5a1c`), clean the game's own clean colour (`FP_SEWER_CLEAN`, `#2a8aa8`) taken a quarter of the way to the olive (`#327e85`), the view following the 2D's own clearing between them. The posts are 0.36 of a tile (at the draft's 0.42 the agent's check found 42 of the Sewers' 76 would hide the feet of a body on the walkway behind them), and a post or tank that would hide a body is left out or lowered. The chain and wall pipes are open tubes of three and six sides (the draft's report). Only the Sewers' and the dungeon's cut stubs change (the draft's shortcut recoloured the lab's too). Where a dungeon edge already has a railing, no chain posts. The sewer dungeon's kit (`SEWER-PROPS.md`) keeps its approved looks: it is not recoloured or lit.
- **Not invented:** no deeper channels, stairs, arches or tanks the map does not have; the dungeon has no `light` entries, so it has no lamps and reads at the dark ambient (open: whether it should have lamps, and where).
- **Docs/code:** `VIEW-3D.md` stage 3; `SEWER-DUNGEON.md`; `CHANGELOG.md` 2026-11-22; `view3d/sewerdress.js` (new), `view3d/core.js` (one hook), `tools/view3d.js`.

## DECISION: The ants in 3D are THE STALKER, variation D (earthy); look only; THE ANT QUEEN waits for the clones

- **Date:** 2026-11-22 · **Branch/build:** `claude/menacing-insects` (main at `fb4a97bc` merged in, build `2026-11-17cc`); no build of its own, not pushed
- **Status:** implemented in the 3D view (`?engine=3d`); verified by `tests/view3d.js`, `tests/view3ddry.js`, `tests/lab3d.js`, `tests/bundle.js` and pictures of the real game (the battle camera and every class in each of its six poses, close). Not seen on an iPad; not playtested.
- **Context:** the owner: "I want to make the insects look a bit more menacing", then, of the references, "OK Starship Troopers thing looks cool. Let's implement that, please." One direction, THE STALKER (the Warrior Bug's principles, not its creature), in round 1's A, B and C; then, the owner: "I think it looks a little bit better, but it also looks a little confusing. I like I like it all", round 2's D (earthy) and E (today's colours): a heavier plated body, short thick legs, the sickles standing out (`design/insects/README.md`, `design/insects/drafts.js`).
- **Decision:** the owner: **"Earthy and the sewers look good"**: variation D, the earthy rust-and-sand Stalker, approved as the 3D view's ant body, for every ant class the view draws (worker, scout, striker, tank) at today's sizes. A, B, C and E are not approved.
- **Look only:** asked whether to build the clip's skittering walk and sickle wind-up: **"Look only for now"**. The body uses the game's existing six poses and their timing (four walk steps, the bite, standing); the sickles are held up in each and swung forward and down in the bite. No new poses, no change to when a pose shows.
- **Not THE ANT QUEEN yet:** asked whether she should be drawn in 3D now: **"Need clones to be drawn first"**. A boss stays the game's 2D drawing, as do an ant clone, an ally and a nymph (`VIEW-3D.md` §4.4).
- **Supersedes, for the 3D view:** the 3D ant built after the look approved 2026-11-13 ("Very right direction", below). The 2D drawing (`js/bugs3d.js`), what players get, keeps that look.
- **Agent's choices, provisional:** every number of the Stalker (`ANT_LOOK` in `design/style-evolution/round2/chamber.js`, the draft's D as drafted); the mottle a colour on each vertex (no picture). About 4,326 triangles a pose as built (4,262 as the view holds it, measured in the real page) against 4,592; the poses made once at load.
- **Code and docs:** `design/style-evolution/round2/chamber.js` (`buildAnt`), `dist/view3d.js` (made). `VIEW-3D.md` §4.4, `STYLE-EVOLUTION.md` §3 and §8, `CHANGELOG.md`.

## DECISION: An energy card found in the world hides its element, which is rolled when it is found

- **Date:** 2026-11-22 · **Branch/build:** `claude/friendly-thompson-w581x0`; documents only (main at build `2026-11-17by`)
- **Status:** designed; not built (no energy card lies in the world yet).
- **Decision:** the owner, asked whether a found energy card shows its element before it is taken: "No, the energy card should hide its element and roll whenever it's found." So in the world it is the card with the clear, unlit crystal (`energy_card.unknown` of the sewer dungeon's kit), whatever it will be; its element is chosen at the moment it is found, not placed in the map.
- **Bears on:** `SEWER-DUNGEON.md`'s finds (which element each found card is: none is fixed); `ENERGY-CARDS.md` rule 6, by which energy cards came only from packs.
- **Open:** what the roll draws from (a pack's energy card is "each of an element found, at random", `ENERGY-CARDS.md` rule 9); whether the card is seen to light in its element as it is found. `SEWER-PROPS.md` Q4.

## DECISION: The sewer dungeon's approved props and key items are the game's own models, placed by kind and switched by state

- **Date:** 2026-11-21 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17bp`
- **Status:** implemented; verified by `tests/sewerkit.js` (11 checks, one in a real browser with the 3D view) and by eye in the 2D game and the 3D view. No prop of the map is one of them yet. Not seen on an iPad.
- **Decision:** the owner: "Let's go ahead and create the framework so that my sewer AI can build this in 3D." The sixteen approved pieces (`SEWER-PROPS.md` §5) left the drafts' folder and became models of the game, on the game's own prop system: a kind on the prop table, a variant on a sheet, a model in the 3D view. Nothing parallel was made.
- **A prop's state** (new): `facilityPropStateSet(id, state)` sets how a kit prop looks, in both views. It is the look only: walking is still `facilitySolidOpen`, what a state does is the dungeon's, and nothing of it is saved (the owner, 2026-11-20: "The dungeon should reset every single time the player comes back").
- **Also approved that day:** a found energy card ("The energy cards are cool"), the secret door and the concrete wall ("yes"), a loose slab ("yes"). **Rejected:** the Nest's three finds, a dead ant, shed chitin and eggs ("I don't really like the nest stuff. It's kind of too surreal").
- **Agent's choices, provisional:** the kinds' names; a `_turned` kind for a one-tile prop that faces a way; a key item's float (0.2 of a tile) and slant (15 degrees). `SEWER-PROPS.md` §10.

## DECISION: Approved looks win: where the attacks' registry draws an Ultimate, main's 3D drafts step aside

- **Date:** 2026-11-21 · **Branch/build:** `claude/battle-anims` with main merged in (main at build `2026-11-17ba`); no build of its own
- **Status:** implemented; verified by `tests/view3d.js` (APPROVED LOOKS WIN) and stills of THUNDERSTORM and EVENT HORIZON in a real card battle. Not seen on an iPad.
- **Context:** two sessions drew the card battles' Ultimates in 3D: this branch's registry by form (`view3d/attacks*.js`, every look approved by the owner) and main's drafts (`view3d/fields.js`, not approved). Merged, both would draw the same storm, puddle or rink.
- **Decision:** the owner, asked about exactly this overlap: **"Approved looks win"**. For every Ultimate (or effect) the registry draws, its look shows and the draft does not draw too; the drafts stay for the forms the registry has not done (EVENT HORIZON, SHARD VORTEX, PINK THICKET, SHOCKWAVE SLAM, WAVE MAKER, CONSUME, JELLY SHIELDS, PROXY SWARM, REEF PILLAR). The Frost Maw's ABSOLUTE ZERO is the registry's.
- **How:** `view3d/fields.js` skips a field or burst the registry drew that frame (`ATT.owns`) or whose caster's form the registry draws (`ATT.covers`); the registry leaves out a battle's Ultimate outside its caster's turn (§2.68), as the drafts do. No game rule or number changed.
- **Affects:** `view3d/fields.js`, `view3d/gameview.js`, `view3d/gamemap.js`, `view3d/attacks.js`; `VIEW-3D.md` §4.7, `CARD-BATTLES.md` §2.67.

## DECISION: The Sewer Dungeon's walls are concrete and its floor checker plate; its props and key items are approved piece by piece

- **Date:** 2026-11-21 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17ba` (documents and drafts only: nothing in the game)
- **Status:** designed in part; nothing built. The list of every piece and where it stands is `SEWER-PROPS.md`; the drafts are in `design/sewer-props/`.
- **Decision:** the owner: "take charge of designing all of the props and all of the key items that are discussed in the Notion notes or the framework on GitHub." Asked, the same day: the dungeon's walls are **concrete** (first "Brick concrete", not the facility's panels; then, shown a sample with brick over a concrete foot, **"It should be concrete"**) and its floor **checker plate** ("Checker plate dungeon floors"); the bridge box is **one of the facility's ordinary crates**; a movable thing wears **no amber edge** ("No"); **one key "for now"**, the subway key; the purification module's three parts are **the canister, the membranes and the pump** ("that sounds correct. 3 parts is okay"); **a battery pack is carried** ("can be held, carried").
- **Supersedes:** for the Sewer Dungeon, the walls of build `2026-11-15g` (the facility's panels: "I like 1 but the floor tiles of 4"); its floor, the checker plate, stays. Today's Sewers keep their walls until the dungeon is built. The dungeon spec's Key 1 and Key 2 (`SEWER-DUNGEON.md` §2.3, on branch `claude/sewer-dungeon-spec`) are dropped for now.
- **Approved looks** ("The valve is good enough. It should work"; "Looks good"; "Yes drafts good"): the subway key (plain: the first draft was "kind of overdrawn"), the module's three parts, the battery pack, the drain valve, the sluice gate, the sluice switch, a drain, the subway door, a shortcut door, rubble. (Four more the same day, and what was done with all sixteen: the decision above.) With them, four signals: fixed ironwork is green, what a hand or a shot works is red, brass is the key's, what is cleared is pale broken concrete.
- **Agent's choices, provisional:** every colour, shape and word on a piece not yet approved. `SEWER-PROPS.md` §7.

## DECISION: In a card battle the Mutator has a turn of its own: its HEALING SERUM heals the whole squad

- **Date:** 2026-11-21 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17ba`
- **Status:** implemented behind `?cards` with `?engine=3d`; verified by `tests/cardbattle.js` (5 checks) and the full run; seen in a real browser; not playtested, not seen on an iPad.
- **Decision:** the owner: "You could make it to where the mutator can use his healing serum to affect the team whenever it's available in the card battles." Asked: it heals **the whole squad** (not a pool on the squares, not one follower); **over 3 turns: 24%, 24%, 12%** (not 60% at once, not 30%); **on its own turn each round**, with none carried no turn (not a free tap any time, not once a battle).
- **Supersedes:** `CARD-BATTLES.md` §2.10 ("the cube commands only") for a Mutator carrying a serum. The Technomancer still commands only.
- **And of ASH SURGEON and PLAGUE DOCTOR** (their kits work on the serum's pool, which a battle has not), the owner, the same day: "Yeah, just make them do moderate damage": with either worn the serum also hits every enemy, turn by turn. The number, 10, 10 and 5, is the agent's.
- **Agent's choices, provisional:** a HOLD card; drag only; serums add up; turns left end with the battle; HERBALIST applies. `CARD-BATTLES.md` §11.33.
- **Affects:** `CARD-BATTLES.md` §2.70, §9, §10, §11.33; `MUTATOR.md` §2.6; `js/cardbattle.js`, `js/cardshapes.js`; `tests/cardbattle.js`; `CHANGELOG.md` `2026-11-17ba`.

## DECISION: The Gunslinger's melee is SMASH, a close-up blow with the gun, in card battles

- **Date:** 2026-11-20 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17az`
- **Status:** implemented behind `?cards` with `?engine=3d`; verified by `tests/cardbattle.js` and the full run; seen in a real browser; not playtested, not seen on an iPad.
- **Context:** with the guns' removal the owner kept one melee, the Gunslinger's ("No melee unless it's the gunslinger"; "Add a Gunslinger melee"), to be designed.
- **Decision:** the owner: "It's used as a close up smash with the gun." Asked: **card battles only** (not the real-time game, not both); **it walks up, like followers** (not only when an enemy is next to it, not a dash in the same turn); **about a burst, 36** (not 48, not 20); **free, every round** (no ammunition, no wait, damage only; not a rest, a knock-back or a stun).
- **Agent's choices, provisional:** Crushing; 36 fixed; the cube walks 3 squares a turn, by its own pace read as a follower's; its square stands in others' way. `CARD-BATTLES.md` §11.32.
- **Resolves:** the open melee of "The only personal weapon is the Gunslinger's machine gun" (below) and `OPEN-QUESTIONS.md`, "Open 2026-11-20", item 1.
- **Affects:** `CARD-BATTLES.md` §2.69, §9, §10, §11.32; `js/cardbattle.js`, `js/cardshapes.js`, `js/damage.js`; `tests/cardbattle.js`; `CHANGELOG.md` `2026-11-17az`.

## DECISION: In a card battle the Gunslinger has a turn of its own: SHOOT

- **Date:** 2026-11-20 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17au`
- **Status:** implemented behind `?cards` with `?engine=3d`; verified by `tests/cardbattle.js` (6 checks) and the full run; seen in a real browser; not playtested, not seen on an iPad.
- **Decision:** the owner: "for the gunslinger gets a turn in the battle phases. So every rotation he gets a turn, and he has one attack so far, which is shoot, I guess, and it does four to five shots. [...] And shows the ammo [...] the bottom. [...] and it has no wind up or anything". Each round a Gunslinger with the machine gun has its own turn and one card, SHOOT: a burst of 4 or 5 rounds at once, no charge and no cooldown, the ammunition shown on the card's foot.
- **Supersedes:** `CARD-BATTLES.md` §2.10 ("the cube commands only") for the Gunslinger with its gun. The Technomancer, the Mutator and a Gunslinger with no gun still command only.
- **Agent's choices, provisional:** its turn after its followers'; an even chance of 4 or 5; the burst at one enemy, cut short when it falls or the rounds run out; no turn with no rounds; real rounds, so NO CLEAR SHOT behind a wall or cover; a HOLD FIRE card to pass. `CARD-BATTLES.md` §11.31.
- **Still open:** what the other two classes do in a battle. *(The Gunslinger's melee, open here then, is SMASH: the decision above.)*
- **Affects:** `CARD-BATTLES.md` §2.66, §9, §10, §11.31; `js/cardbattle.js`, `js/cardshapes.js`, `js/input.js`; `tests/cardbattle.js`; `CHANGELOG.md` `2026-11-17au`.

## DECISION: The only personal weapon is the Gunslinger's machine gun

- **Date:** 2026-11-20 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17at`
- **Status:** implemented; verified by the suites named in `CHANGELOG.md` `2026-11-17at` and the full run; not playtested, not seen on an iPad. The Gunslinger's melee, then decided and not designed, is SMASH, built in `2026-11-17az` (the decision above).
- **Context:** the owner, 2026-11-20: "I want to get rid of all guns except for the gun given to the gunslinger whenever the tutorial is finished. That means removing the tutorial gun, and also I want to remove the Technomancer's arc shot and melee. No melee unless it's the gunslinger."
- **Decision** (asked):
  - the Mutator's TENTACLE LASH: "Remove the lash too";
  - how the Gunslinger gets the machine gun: "From the locker, as now" (the Armory's weapon locker, the first step of its class's stage; until then it has no gun);
  - the tutorial's FIRE YOUR GUN lesson: "Remove it altogether";
  - a melee for the Gunslinger: "Add a Gunslinger melee" (what it is: to be asked).
- **So removed:** the SERVICE GUN every class began with; the LASER RIFLE and its fuel cells; the Technomancer's ARC GAUNTLET (the punch, the thrown arc, its charges, the grid) and its two tutorial steps; the Mutator's TENTACLE LASH and its tutorial step; the tutorial's gun lesson. **Kept:** the Gunslinger's MACHINE GUN, its ammunition and its upgrades at the Armory terminal.
- **Supersedes:** `TECHNOMANCER.md` (the gauntlet: the whole page is history but for the zap and the bolt two Player cards use); `MUTATOR.md` §2.4 (the lash); in `TUTORIAL.md`, "The gun lesson", "Weapons", "The Armory terminal", "Targeting" and the class stages' table, where they disagree with its last section; rule 1's list of attacks in `UNIVERSAL-AND-PLAYER-CARDS.md`.
- **Agent's choices, provisional** (not asked; `OPEN-QUESTIONS.md`, "Open 2026-11-20"): everyone still locks on to the nearest creature (the creature's slab and INFO, the squad's ATTACK order, the potion and a shield go by the lock), and only arming needs the gun; ammo packs stay open to every class but load only into a gun in hand; the charging station refuses when it has nothing to give; the Armory terminal tells a class with no weapon so; the fuel cells went with the rifle; the Player cards keep their kits and numbers (ARC WARDEN's zap keeps the arc's number), with their words changed to what is left; the class picker's lines for the Technomancer and the Mutator; old saves load with the removed things let go.
- **Not changed:** GUARD and STUN DIVE (`PLAYER-COMBAT.md`; the dive does no damage), the sentries, the followers, the clone and the serum, card battles.
- **Affects:** `TUTORIAL.md` (its last section: the current rules), `TECHNOMANCER.md`, `MUTATOR.md`, `PLAYER-CLASSES.md`, `UNIVERSAL-AND-PLAYER-CARDS.md`, `COMBAT.md` §7, `CHESTS.md`, `OPEN-QUESTIONS.md`; `js/weapons.js`, `js/input.js`, `js/targeting.js`, `js/gunfire.js`, `js/draw.js`, `js/classes.js`, `js/tutorial.js`, `js/technomancer.js`, `js/mutator.js`, `js/playercards.js`, `js/cards.js`, `js/damage.js`, `js/stations.js`, `js/inventory.js`, `js/chests.js`, `js/facilitymap.js`, `js/facilitysave.js`, `js/playergear.js`, `js/infodex.js`; `bible.html`; `CHANGELOG.md` `2026-11-17at`.

## DECISION: Only the room you are in shows its creatures

- **Date:** 2026-11-17 · **Branch/build:** `claude/friendly-thompson-w581x0`, build `2026-11-17n`
- **Status:** implemented in the 2D game and the 3D view, verified by `tests/roomsight.js` and the full run; not seen on an iPad.
- **Decision:** the owner: "Shouldn't be able to see enemies in other rooms. Only the rooms that you're in." A creature not of yours is drawn, tapped and locked only in the player's room; yours always show; the Nest is one place; a card battle's creature shows on the walk to it.
- **Agent's choices, provisional:** applied to both views (the owner named no view); creatures only, not your followers; a creature in a doorway counts in the room of its nearest floor cell; a card battle takes in only its creature's room.
- **Affects:** `COMBAT.md` §8.3a; `js/facilityplay.js`, `js/game.js`, `js/input.js`, `js/targeting.js`, `js/cardbattle.js`, `view3d/gameview.js`, `view3d/gamemap.js`; `tests/roomsight.js`; `CHANGELOG.md` `2026-11-17n`.

## DECISION: The wild ants' own specials: the scout calls for backup, the striker leaps, the tank slams

- **Date:** 2026-11-17 · **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-17r`
- **Status:** implemented; verified by `tests/abtest.js`, `tests/antmoves.js` and the full run; not playtested, not seen on an iPad.
- **Context:** the owner, while another agent works on the card battles: "I want to make it to where the different species of ants have different abilities. The scout ant should be able to call for backup. Two other lower level instances of its form. So two more scouts appear. And then the striker has an ability to where it can attack from several tiles away. And that's exclusive to him, so the others need to not have that ability. And then the tank has an ability that has an AoE effect. And they all have Normal attacks as well"; then "They jump and create new positioning".
- **Decision** (asked): the scout calls **once, when hurt** (below half), two scouts of its kind a level under it, and they **pay nothing**; the jump is **the striker's only** ("Tank no jump, strikers only"; not an acid spray), from several tiles away, **targeting the high-impact Mages** ("Engineered to take out high impact mages, I think of an algorithm that will target them for the predators"); the tank **slams round itself**. All keep their bites.
- **Replaces** for the wild ants: the scout's escape LEAP and the striker's and tank's MANDIBLE FRENZY. The boss and a clone of yours keep theirs.
- **Agent's choices, provisional:** the numbers, the names LEAP STRIKE and GROUND SLAM, the pick's order (a Mage, the hardest hitter of them; else its target; else the hardest hitter), that backup and a boss's brood never call, that a creature holding still in a card battle starts nothing (`COMBAT.md` §9).
- **Affects:** `COMBAT.md` §9, `bible.html`; `js/abilities.js`, `js/damage.js`; `tests/abtest.js`, `tests/antmoves.js`, `tests/run.js`.

## DECISION: The 3D view's camera turns a quarter at a time and zooms

- **Date:** 2026-11-17 · **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-17a`
- **Status:** implemented behind `?engine=3d`, verified by `tests/view3d.js` and the full run; not seen on an iPad.
- **Context:** asked what next, the owner: "Fuck, no dude there was so much more in the demo than there is now there was a one key thing of note is the fact that I could rotate the camera and zoom in zoom out". The game's 3D view had kept the game's one camera because the 2D drawn over the picture (bars, numbers, effects, taps, the creatures with no model yet) was laid out for that one angle (`VIEW-3D.md` §3, stage 6, then planned for after the effects are 3D).
- **Decision:** asked how turning should work (in 90° steps with everything lining up; freely with everything following, the longest; freely with the 2D hidden while turned), the owner chose **"90° steps"**. Zoom in and out either way.
- **Agent's choices, provisional:** the swing's time (0.4 s), the zoom's range (0.6 to 1.8) and step, the buttons' place and look under QUESTS, 40° of twist a quarter turn (*superseded in `2026-11-17b`*: the owner, "It won't allow me to use my fingers to rotate the screen. I have to press the button on the top, which I don't like"; then the room followed the twist past 8° and settled on a quarter turn, the next one past 20°), the keys.
- **Then, 2026-11-17, build `2026-11-17c` (the owner's decision):** **one finger swiped sideways turns the camera**, two fingers only zoom (the twist removed): "let's just do it where it's one finger will allow you to rotate the camera. And you swipe it. You swipe whichever direction you want to go. Or opposite, however it's working now." The agent's, provisional: the swipe starts past 22 px (the game's own drag), 0.25° a px, the turntable direction (the floor in front goes with the finger), the same settling (20° or a flick of 0.5 px a ms).
- **Affects:** `VIEW-3D.md` §4.1; `js/config.js`, `js/view3d.js`, `js/cavewalls.js` and the 28 files whose screen layout now goes through the turn (`js/game.js`, `js/input.js`, `js/battleview.js`, `js/drops.js` among them); `view3d/gameview.js`, `view3d/gamemap.js`, `view3d/core.js`, `design/style-evolution/live/floor.js`; `tests/view3d.js`.

## DECISION: Fewer nooks round the arena (the map reshaped); Teleport Room 2 to become a staircase up to a new floor

- **Date:** 2026-11-16 · **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-16e`
- **Status:** the reshape implemented and verified by the test suites and pictures (`FACILITY.md`, "Fewer nooks round the arena"); not played, not seen on an iPad. The new floor: decided in direction only, not designed or built.
- **Context:** the owner, of an iPad picture of the 3D view round the arena: "This looks like shit I don't know why it looks like this, but if you need to make the layout of the facility or the arena a different way to make it more uniform when it comes to The graphics I guess please do that. I don't care as long as I still have the same rooms I don't even have use for the teleporter room number two. I was thinking about making that a staircase up to the second floor."
- **Decision:** asked how far the layout may change: **"Keep the different levels just change it to where there's less nooks"**; asked what the staircase leads to: **"A new floor"**.
- **Built (the agent's plan within that):** the arena's north and south walls straight, the wall to the hallway two tiles thick with the doorways' alcoves cut into it in line (an alcove is how a portal works, so the alcoves stay; the agent's first proposal to make some doors flush was withdrawn for that reason), the spur a rectangle, Teleport Room 2 two rows shorter. The same rooms, levels, doors and portals.
- **Open:** the new floor (where its staircase stands, what is on it, when); `OPEN-QUESTIONS.md`.
- **Affects:** `FACILITY.md`, `VIEW-3D.md`; `js/facilitymap.js`, `js/facilitygrow.js`, `js/facilitydecor.js`, `design/style-evolution/live/floor.js`, `img/cave/`, `js/caveatlas.js`, `js/caverubble.js`; `tests/facility.js`, `tests/facilityplay.js`, `tests/reef.js`, `tests/cavewalls.js`.

## DECISION: The real game in 3D, built area by area behind a switch (stage 1: the lab's ground floor)

- **Date:** 2026-11-16 · **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-16a`
- **Status:** Stage 1 implemented behind `?engine=3d` and verified in a headless browser (`tests/view3d.js`); not seen on an iPad. The 2D game is unchanged and stays the default.
- **Context:** having walked the lab floor and fought on the test page (`lab3d/`), the owner asked: **"Can we build the full game up to this point?"** The agent asked which way (the real game in 3D; the test page grown into a fuller demo; the look on the 2D game). The owner chose **"The real game in 3D"**, whose option read: "Your actual game, drawn in this 3D look, built area by area. Its rules, squad, creatures, cards and saves stay exactly as they are; only the drawing changes. It runs behind a switch while it grows, so today's 2D game keeps working and stays what players get until you say otherwise. This is the 'move to real 3D' decision: with the switch on, the game loads the 3D engine. I start now with the real game's lab floor."
- **Decision:** real 3D (three.js r128, `vendor/three.min.js`), drawing the actual game, built area by area behind `?engine=3d`. Only the drawing changes. Without the switch nothing of it is fetched or run.
- **Built (stage 1, `VIEW-3D.md`):** the lab's eight ground-floor rooms with their doors, stairs and the game's light; the cube, the eggs and the evolved forms from their own models; the ants; the game's own camera (the same angle and scale, so every 2D drawing over it lies where it did). Everything else is the game's 2D drawing over the picture; another area's frame is the 2D game's.
- **Agent's choices, provisional:** the order of the stages (`VIEW-3D.md` §3); the camera kept at the game's angle until the effects are 3D; the room you are in as bright as the chosen look rather than the 2D game's two-fifths-darker level (`?dark=game` to compare) *(superseded the same day: the owner, having tried both: **"Definitely liking the dark mode more"**; the 3D view's light is the game's own dark, build `2026-11-16b`; then, of the arena: **"I think the facilities should be more lit up"**: the room you are in at full light, the others as dark as the game's lit room, a blackout as the game's, build `2026-11-16h`)*; what goes over a unit drawn half a tile lower, where the body stands; the battle view's zoom off in 3D for now.
- **The arena's rock, a draft (2026-11-16):** the first (faceted blocks, `2026-11-16c`): **"I don't like the rock in the arena"**. The owner's reference, a picture of layered cave walls: **"These are nice walls"**. Redrafted after it (`2026-11-16d`, `?draft=arena`): wavy strata, speckles, faces pushed in and out, flat facets, in brown or sand. Of the two: **"I like the sand"**: in sand (brown dropped). Then: **"Kind of want to switch to where the rock walls match the floor color. So I like the texture. I just want to change the color"**: the strata in the arena floor's colour (`2026-11-16f`; superseding the sand); and **"the back wall should be cave wall, and it's not"**: the cliff under the observation deck is that rock. Then **"It should have like little bits of wall that's hanging out, irregularly"**: slabs of the strata jut out (`2026-11-16g`). Still a draft. Whether rock in front of you sinks: **"Yes, the rock that is obscuring the player should sink in"**: in 3D whatever could hide someone in the room you are in sinks, rock and walls (`2026-11-16i`).
- **What the 3D view does not draw (2026-11-16):** the wall's things with no 3D model yet and the arena's runoff grates (the owner: "remove those little bits of texture, and then we'll work on 3D versions after"; build `2026-11-16g`). The 2D game is unchanged.
- **Supersedes in part:** "Stay 2D for now" (2026-11-09, below): real 3D is now being built, behind a switch; the 2D game stays what players get. Answers "Real 3D or 2.5D?" (`OPEN-QUESTIONS.md`).
- **Affects:** `VIEW-3D.md`; `js/view3d.js`, `js/config.js`, `js/init.js`, `js/game.js`, `js/facilityplay.js`, `js/draw.js`, `js/input.js`, `game.html`; `view3d/`, `tools/view3d.js`, `dist/view3d.js`, `vendor/`; `tests/view3d.js`.

## DECISION: Card battles: turn-based fights, one card a turn from the whole squad

- **Date:** 2026-11-17 · **Branch/build:** `claude/friendly-thompson-w581x0`, on main's `2026-11-17c` (no build: nothing is built)
- **Status:** Approved direction (the owner's rules); the battle screen's look at the mockup stage; nothing built. `CARD-BATTLES.md`.
- **Context:** the owner, with the game going 3D: fights should slow down so "you can make choices more and have more of impact in the fights rather than the autopilot or the auto attack features".
- **Decision:** a card combat system, turn-based. When a battle starts (you choose an enemy, or one attacks you or your squad), the view zooms in and blurs the rest; creatures not in it walk past. Several enemies may be in it; your whole squad always is. Each turn you play **one card** from the attacks your squad has ready, that follower does it, then **each enemy takes its turn**. Cards **charge by turns**; **a basic attack card is always ready**. First step: **pictures of the battle screen** to choose from.
- **Chosen from:** each turn: "One card, then enemies act" (not one card with the others' basic attacks, not a speed order); charging: "By turns" (not like the Ultimate meter, not by time); starting: "You start it, or they do" (not only when you start it); first step: "Pictures of the battle screen" (not a playable test page, not straight into the game).
- **Supersedes:** "Real-time stays" (2026-11-11, `BATTLE-LOOK.md` §2.1) for battles; the real-time fight of the look-and-combat direction (2026-11-16, below). Exploring stays real time. The look of direction 1 (CRYSTAL LAB 3D) stands.
- **Open:** `CARD-BATTLES.md` §11 (the player's part, Ultimates, targets, leaving, the numbers, the enemies' turns, 2D or 3D first).
- **The battle screen** (the owner, the same day, of six mockups in `design/battle/round1/`: "2"): **SQUAD ROWS**: one column per follower with its cards under its portrait, the basic attack its own card at the far left, the enemies' next moves listed top right and shown over them (`CARD-BATTLES.md` §2.9).
- **Three more rules** (the owner, the same day): **the cube commands only** (no cards of its own); **Ultimates are charged by the Ultimate meter** (not a long recharge); **a RUN card is always available** (`CARD-BATTLES.md` §2.10 to §2.12).
- **Four more** (the same day): **the basic attack: you pick the follower** (and the target); **the Ultimate meter fills from hits landed and taken**; **the enemies' turns: one by one, a surprise** (their next moves not shown; SQUAD ROWS' list keeps their health only); **RUN: the enemies get a last hit** (`CARD-BATTLES.md` §2.13 to §2.16).
- **Four more** (the same day): **targets: drag the card onto the enemy** (the owner's own answer); **every attack shows** (not a hand); **recharge turns from today's wait times** (one rule; its ratio to approve); **the enemies act fastest first** (`CARD-BATTLES.md` §2.17 to §2.20).
- **Four more** (the same day): **2 seconds of today's wait times make one turn**; **a follower that goes down is out until the battle ends**; **the whole squad down: as the game does now**; **the first playable version in the 3D game behind a switch** (`CARD-BATTLES.md` §2.21 to §2.24).
- **Corrected** (the owner, the same day: "The basic attack should just be like another card ... obviously every creature has it"): **each follower has its own basic attack card** in its column, always ready; no shared squad card, no picking a follower for it. Supersedes "the basic attack: you pick the follower" (§2.13) and SQUAD ROWS' single basic attack card (`CARD-BATTLES.md` §2.25).
- **The camera** (the owner, the same day): **entering a battle, the camera shifts its angle** as well as zooming in; the angle to be shown in the first playable step (`CARD-BATTLES.md` §2.26). A battle-only move: the 3D test page's answer for exploring (the camera stays near the player, 2026-11-16) stands.
- **A far enemy** (the owner, the same day): choosing one, the player walks towards it, the screen goes black, and the player (with the squad) is teleported right in front of the creature in the battle screen; a near enemy or one that attacks starts the battle where you stand (`CARD-BATTLES.md` §2.27).
- **Both at once** (the owner, the same day: "There's still interactions that go on in the background, fighting. That way you have it to where it can hold the fort"): your battle is turn-based while the world outside it runs in real time; followers holding a room defend it on their own (`CARD-BATTLES.md` §2.28).
- **The Ultimates in a battle, as drawn** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`; implemented in build `2026-11-17ar`, verified by tests/cardbattle.js and the real page, not playtested): of the Ultimates' page, **"Approve"**: each of the 22 Ultimates has its squares and, where it lasts, its own length in turns; a turn's worth lands as it is played and as each enemy turn begins; you pick the target by where you drop the card; CONTAMINATION NETWORK's pods in a triangle 2 squares from the tile; TOXIC PUDDLE at full size from the start; and, asked of two, **the Sundew holds still while it digests** (not: it keeps playing cards) (`CARD-BATTLES.md` §2.64, §13).
- **A new picture for BLADE ROLL** (the owner, the same day): "We want spikes roll"; asked, of three: **"Draw a new rolling picture"** (not: move the Hammer Slug's approved picture from SHELL GUARD to BLADE ROLL; not: something else). The approved picture stays on SHELL GUARD; a new one of him rolling with his spikes out is to be drawn for BLADE ROLL and approved by the owner before it goes in (`ATTACK-CARD-ART.md`).
- **Every approved attack card picture goes in the game** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17aq`): "What happened to my attack cards?"; told that only two of the 22 approved pictures were in the game and the rest on the unmerged art branch, and asked whether to bring them in: **"Yes push"**. Each form's approved picture is on the card of the attack it shows; the art's branch is merged. The agent's, provisional: the Hammer Slug's picture on SHELL GUARD; CHOMP's picture changed from round 2 to round 3, the redesigned Frost Maw the owner approved on 2026-11-17 (`ATTACK-CARD-ART.md` §4; `CARD-BATTLES.md` §2.42, §9).
- **Four answers after the audit** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`; the pushes built in `2026-11-17ap`, the three others designed, not built): **an Ultimate's lasting effect counts in turns, by its own length** at 2 s a turn with its full damage, a turn's worth at a time (not two enemy turns as the areas, not all on its own turn); **FAULTLINE in a battle is a line of squares**, dragged like every other card (not drawn by hand, not refused); **CONTAMINATION NETWORK lays its own pods** in a battle (not a TOXIC PODS card, not only pods laid before); **pushes and pulls move a fighter on the squares by their own distance**, a part counting whole (not one square always, not none) (`CARD-BATTLES.md` §2.60 to §2.63).
- **The cards audited** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17an`): "Do an audit of all the different cards and try to make them more attuned to the new card combat system": in a battle each card says what it does in squares and turns (the agent's words, provisional); an Ultimate's splash stays in the battle (§2.52's rule); a round of charging followers passes to the enemies; an Ultimate that does not go off not played (FAULTLINE, its path drawn by hand; CONTAMINATION NETWORK without its toxic pods), until the Ultimates' page (the agent's) (`CARD-BATTLES.md` §2.58).
- **ZIGZAG DASH ends on a new square** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17am`): "When the electroskink uses zigzag dash, they should end up in a different location than when they started it": in a battle it ends on the farthest free square of its zigzag (`CARD-BATTLES.md` §2.57).
- **A MOVE card** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17am`): "should have a move option, and you select a tile that you want to move to ... but you drag it just like every other card": every follower has a MOVE card, dragged onto a square in its reach (its tiles by its pace, §2.39), its turn the walk there; always ready (the agent's reading) (`CARD-BATTLES.md` §2.56).
- **Statuses count in turns; splash stays in the battle** (the owner, 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17aj`): "find every instance of when a status is inflicted or poison or something that relays the game clock, and make sure that ... it's calculated within the parameters of the battle and not outside of it"; asked how a status shorter than a turn counts, **"At least one turn"** (not its share of a turn as a chance, not rounded to the nearest). In a battle statuses count in turns at 2 s a turn; a stunned, sleeping or frozen creature loses its turn; splash touches only the battle (`CARD-BATTLES.md` §2.52).
- **The opening stance** (the owner, the same day and build): "the tank and the aggressive play style should be upfront maybe two spaces": a TANK and a RECKLESS follower start two squares ahead of the line; CAUTIOUS at the back is the agent's reading (`CARD-BATTLES.md` §2.53; extends §2.47).
- **The tile attacks: the shape decides who is hit** (the owner, 2026-11-17 and 2026-11-18, on `claude/start-game-project-HSh7Z`, build `2026-11-17ag`): "We should have some cards that are single target and some cards that are tile target AoE attacks", then "Like some may only strike two, and some might only strike in zigzag formations, like our electroskick"; of what was offered, **"The shape decides who's hit"** (not a preview only) and **"From what each attack does now"** (not new shapes card by card); of the page that drew every card's shape from the code: **"Approve and push the new tile attack"**, with the page's suggestions (an area that stays lasts 2 enemy turns, hitting what stands in it at the start of each; the sizes as drawn; ECHO PULSE's 4; the draws kept as their cards' own). Each card's squares light up while it is dragged; exactly the enemies on them take the attack's own damage and effects; no number changes (`CARD-BATTLES.md` §2.48). The Ultimates' shapes are the next page.
- **Round everyone, never through** (the owner, 2026-11-18, the same branch and build): "Whenever creatures have to pass through other creatures for their attack, the game freezes up. Make sure that they avoid interactions with their teammates to avoid this conflict." A battle's walk goes round every taken square, its own side's too (it went through them, and the squad's spacing held it short: a 10 s stall); one being walked is not pushed (`CARD-BATTLES.md` §2.49; supersedes §2.39's walk through its own side).
- **A TANK sits out front** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17ae`): asked whether a TANK should stand at the front of the battle line, "Sit out front": it takes the front square of the line-up, before the Brawlers (`CARD-BATTLES.md` §2.47).
- **The enemies' focus: whoever has hurt them most** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17ad`; supersedes the TANK's draw below): "I don't think the tank role should have automatic taunting. I think that the tank role would be best if it just did enough damage to outclass the brawler when it comes to one-on-one combat. That way, if the enemies are focused on who's doing the highest damage, then they will always choose the tank." Asked how creatures choose: "Most damage this battle", then "each creature independently checks their own health for Who Is done the most damage to them ... the brawler would do less damage via AOE to all the targets, therefore keeping the focus on the tank"; "Card battles only". Of a first build that made a TANK's hit harder: **"Don't change the damage numbers on any of the roles"**. Each creature goes for whoever has hurt it most (its own tally; none yet: the front line); a TANK no longer taunts; no play style changes damage (`CARD-BATTLES.md` §2.46).
- **The play styles in a battle** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17ac`): asked what the other play styles do (nothing in a battle) and what they could do: "I like the tank roll where it will play front and center there needs to be another one where it prefers to keep distance and one where it just tries to get maximum output, not giving Who or what touches it". Of what was offered: "Shoots from far" (keeping its distance: the farthest square it can hit from), "Into the crowd" (maximum output: the square next to the most enemies), "No extra effects, none of them do anything with damage", and the names "CAUTIOUS / RECKLESS" for DEFENSIVE / AGGRESSIVE (`CARD-BATTLES.md` §2.45).
- **Tanks: a TANK play style, not a card** *(its draw superseded the same day by the enemies' focus above)* (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17ab`; supersedes the TAUNT card just below): "I think a better idea, rather than doing a taunt move card, would be maybe having a setting on each follower in the roster or under their equipment and strategy card. It should have a play style where it says like damage absorption / taunting." The roster's PLAY STYLE gains TANK ("DAMAGE ABSORPTION / TAUNTING") for any follower; in a battle the creatures that can reach a TANK go for it (`CARD-BATTLES.md` §2.44; readings §11.19).
- **Tanks: the technician's TAUNT** *(superseded the same day by the TANK play style above)* (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17aa`): "add a tank role that draws attacks"; asked who is a tank, how it draws attacks and whether it is tougher: "The technicians are built as a tank, but you should just make it to where whoever's right in front of the creature is who it attacks at the beginning. I don't know I mean, we could think we could think this through because I'm not quite sure."; of three offered for how, **"When it taunts"** (a TAUNT card, its turn; for the next 2 turns creatures that can reach it go for it); of three for toughness, **"Draws attacks only"**. Technicians taunt; the front line stays the rule otherwise (`CARD-BATTLES.md` §2.43; the rest the agent's readings, §11.19, the owner still thinking it through).
- **The front line** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17z`): "when it comes to the battle mode, you need to make it to where the predators typically attack who's in front of them, unless they have some sort of ranged attack or pounce attack that allows them to move several, well, a few spaces over for their attack. And they shouldn't do it automatically. They should do it if I don't know. I don't know. I guess certain types can do those range attacks, and we'll keep it that way. But I want to make it to where we can have tanks in the game. We can have characters absorb damage in front lines." In a battle a creature goes for the one of yours in front of it; pounces and ranged types keep what they have; the line-up puts Brawlers in front (the formation's order), so front-liners take the hits (`CARD-BATTLES.md` §2.40; "in front" and the order are the agent's readings, §11.18).
- **A reticle on every enemy; ranged attacks over low objects; moving takes a turn** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17y`): "The red blinking square like reticule thing is not locked on to anything. So we need to fix that to where it shows each enemy with one of those. And then also, sometimes when I'm near objects, attacks won't go through. Like the followers will try to reposition and it'll get canceled and they'll lose their attack. So considering that objects do have some sort of relationship to the battles, let's make it to where ranged attacks can go over objects if, you know, they don't exceed a certain height, and let's make it to where followers can move and change their position in the battle of both enemy and ally, but it takes a move to reposition to attack the target, and it's based on their speed, how many tiles they can move, up to 3 if their speed is really high." Of what was offered: **"Move now, attack later"** (a turn spent moving towards a square it can hit from; enemies the same), **"Automatic"** (drag the attack card onto the enemy as now; if it cannot hit from where it stands, it moves instead, as far as its speed allows), **"Brawlers adjacent"** (Brawlers and biting creatures next to the target; Mages and other shooters from where they stand with a clear line), **"Card battles only"** (in a battle, ranged attacks pass over waist-high objects; the real-time game keeps the cover rule). The tiles by pace and the other numbers are the agent's, provisional (`CARD-BATTLES.md` §2.37 to §2.39, §11.14 to §11.17).
- **Either a battle or none** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17w`): "As it stands right now during the conversion to the card-based game, it gets really confusing when I am close to an enemy, because my followers will start attacking the creature, or there'll be some sort of combat that's not based in the combat or card-based turn system. So make it to where there's no intermediary fighting with my squad. It's either battle or no battle." Out of a battle, with the switch on, you and your squad fight nothing (no target, no second attack, no Ultimate, no clone's special, no shot); a creature's blow on you or them starts the battle and does not land; the enemy card's ATTACK starts one. Followers holding a room and the turrets fight as ever (`CARD-BATTLES.md` §2.35).
- **The clock at half** (the owner, the same day, on `claude/start-game-project-HSh7Z`, build `2026-11-17q`): "I want to make it to where whenever you enter battle, time slows down to about half. But when you enter the battle, you still see other creatures moving around full speed, if that makes sense. I want to make it to where like the game clock slows down so that you can't you don't automatically lose if you're stalling in a fight, but it still is risky stalling in a fight because things are still happening behind you, like the crystal being destroyed in half speed." Of three offered (clock only; the clock and the fight; the whole world slowed): **"Clock only"**: while a battle is on, creatures outside it keep walking and animating at full speed, but every countdown runs at half: their bites on the Crystal and turrets, raids, spawning, the Crystal's charge and refill; the fight in the battle is unchanged (`CARD-BATTLES.md` §2.30, on §2.28's world that goes on). Implemented and verified by `tests/cardbattle.js`; not playtested. Open since the merge: a follower holding a room ("Both at once") is bitten at half but attacks at its own pace (`CARD-BATTLES.md` §11.12).

## DECISION: The look and combat's direction: CRYSTAL LAB 3D with the slowed and signalled fight (the owner's pick of round 2's ten)

- **Date:** 2026-11-16 · **Branch/build:** `claude/start-game-project-HSh7Z`, on `2026-11-15j` (no build: nothing is built)
- **Status:** A direction, chosen by the owner. Not designed in detail; a test page built for it (the lab floor to walk, a test fight, a camera always on the cube); nothing in the game
- **Context:** the owner asked for "a real update in style for the overall game", "3d or 2.5d graphics", and to "slow down the combat to make it completely readable". Two rounds of ten directions followed, each with a picture (`STYLE-EVOLUTION.md`).
- **Decision:** "I like the direction of 1": round 2's direction 1.
  - **Its look:** the game's own Crystal Laboratory style (`STYLE-CRYSTAL-LAB.md`: flat colour, one bold ink line round every solid, neon seams) as a real 3D world.
  - **Its fight:** real time kept, at a slower pace, with every blow marked on the floor before it lands.
- **Not decided by this** (`OPEN-QUESTIONS.md`): real 3D or baked 2.5D; how slow, and which marks; the oldest iPads.
- **Agent's choices, provisional:** everything in the picture but the direction: its colours, its camera, its screen (the bars, the cards, "×0.6"), the marks' shapes.
- **Alternatives offered:** round 2's directions 2 to 10 and round 1's ten, all kept in `STYLE-EVOLUTION.md`.
- **Earlier decisions:** "Real-time stays" (2026-11-11, `BATTLE-LOOK.md`) stands: direction 1 keeps real time. *(Its fight superseded 2026-11-17 by "Card battles", above: battles are turn-based; the look stands.)* "Stay 2D for now" (2026-11-09, below) stands until the owner chooses between real 3D and 2.5D.
- **The first piece** (the owner, the same day, of three offered: a live 3D test room, the slower fight in today's game, the look without a 3D engine): **"Live 3D test room"**. Built as `lab3d/`, a page apart from the game (`STYLE-EVOLUTION.md` §8): implemented and tested in a headless browser; not yet measured on an iPad.
  - **With it, three.js r128 comes into the repository** (`lab3d/three.min.js`, MIT), for that page alone. The game does not load it. Whether the game gets a 3D engine is still the owner's to decide, after the readings. *(Decided 2026-11-16, "The real game in 3D": the decision above. three.js moved to `vendor/three.min.js`, which the test page and the game's 3D view both load; the game only with its switch on.)*
- **What next in the page** (the owner, 2026-11-16, having read 52 fps on an iPad: "Wow, that's exciting. I'd love to see more"; of three offered, one or more): **all three: "Walk the lab floor", "A fight at the new pace", "A battle camera"**. Built in `lab3d/` (`STYLE-EVOLUTION.md` §8.2 to §8.4): implemented and tested in a headless browser; not measured on an iPad as it is now.
  - **These decide nothing about the game.** The fight there is a test of pace and signals: the ants' speeds, health and power and the bite's two beats are the game's, and every other number is the agent's stand-in.
  - **Agent's choices in it, provisional, for the owner to keep or change:** the walls in front of your room sink into the floor (in the game a wall always stands); each blow's shape on the floor (a wedge, a disc, a strip, a dashed line); the four paces offered (×1, ×0.8, ×0.6, ×0.4); the CAMERA button's two angles, NEAR and FAR.
- **The camera in the page: always on the cube** (the owner, 2026-11-16, having tried it): "it automatically zooms into action that happens across the map, and that interferes with the auto camera mode, which I don't know. Just make it to where it's always near the player, and the player can change the angle of it."
  - **Superseded by this:** the battle camera that came down to a fight by itself (AUTO; the agent's reading of "A battle camera"). Taken out. The camera moves with the cube, a finger and the CAMERA button only (`STYLE-EVOLUTION.md` §8.4).
- **No model flattened** (the owner, the same day): "maybe the player or the models get squashed by something. I'm not sure what it is, but they get squashed on the map and then they return to normal." It was the agent's own way of showing one of yours at no health (flat where it stood for five seconds, then up at half). Replaced by the game's own way: a follower leaves and is back by the Crystal three seconds later, whole; the cube is set back by the Crystal (`STYLE-EVOLUTION.md` §8.3).
- **Affects:** `docs/STYLE-EVOLUTION.md`; `lab3d/`, `tools/lab3d.js`, `design/style-evolution/live/`, `tests/lab3d.js`. Nothing in the game.

## DECISION: The Sewers' new look: look 1's walls with look 4's floor (the owner's pick of six drafts)

- **Date:** 2026-11-15 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-15g`
- **Status:** Approved (the owner's pick); the colours and sizes are the agent's, provisional; built
- **Context:** the owner asked for six looks for the Sewers with walls that do not jut, the floor tiles fixed, and the place turned from a concept into a complex. Six drafts were drawn on the game (`design/sewer-looks/`), all sharing one wall fix (near walls cut clean, dark wall tops, a lintel over each passage, one floor pattern).
- **Decision:** "I like 1 but the floor tiles of 4": look 1's walls (the facility's panels, a green light strip, a conduit, bulkhead lamps) and look 4's floor (steel checker plate in bolted plates). Earlier answers kept: not look 6, and "Change the bank's edge" (a hazard kerb along the river). The Nest keeps its own look.
- **Agent's choices, provisional:** every colour, size and spacing in `FP_SEWER_REFIT` (a lamp every 4 tiles, the lintel at 104 px, the section's depth, the kerb's width and stripes, the plate's two tones); the fix in the Sewers' tunnel only.
- **Alternatives offered:** looks 2 to 6, or a mix (the agent suggested 2 with 4's pipe runs).
- **Still open:** whether the wall fix (near walls cut clean) should go to every room (`OPEN-QUESTIONS.md`).
- **Affects:** `js/facilitysewers.js`, `js/facilitystyle.js`, `js/facilitystyleall.js`, `js/facilitydecor.js`; `docs/FACILITY.md`; `tests/sewerlook.js`.

## DECISION: Side Quest in the Lounge after the Sewers: a pack when you meet him, his face beside SHOP (the owner's idea and picks)

- **Date:** 2026-11-15 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-15f`
- **Status:** Approved (the owner's idea, and three picks); the details are the agent's, provisional; built
- **Context:** the owner: "we'd have side quest give the player a pack as a reward. He's somewhere in the lobby, but he basically tells the player that he'll supply the player with packs at any time and there's a little icon next to the shop button in the card screen that shows side quest."
- **Decision** (asked, the owner's picks): the room is **The Lounge**; the pack is the reward for **meeting him** there; **both spots stay**: his platform in the Sewers for the quest, the Lounge once the Sewers are done.
- **Agent's choices, provisional:** his spot (between the sofa and the coffee table: the Lounge's last two rows are behind the Main Hallway's wall), his call and two lines, the note; the pack is the one a chest gives (Pack 1, or Series 2 as well once open); "…" after his lines, as his standing rule after the queen's fate; the face is a round button straight after the SHOP tab that opens the SHOP; the SHOP's packs stay on sale as before.
- **Alternatives offered:** the Server Room (the old Front Lobby) or the Crystal Chamber; the pack for his promise talk or for clearing the Sewers; moving his whole shop to the lobby, or the lobby only for the pack.
- **Affects:** `js/sidequest.js`, `js/cardsui.js`, `game.html`; `docs/SEWER-QUEST.md`, `docs/UI-STYLE.md`; `tests/sidequest.js`.

## DECISION: A subway off the Sewers, as a first place to build on (the owner's request; the details the agent's)

- **Date:** 2026-11-15 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-15c`
- **Status:** Approved in outline (the owner's words); the details are the agent's, provisional; built
- **Context:** the owner: "I want a subway system to connect from the sewer system. Just go ahead and put it in there, and then I'll use that to jog my memory for later updates."
- **Decision:** a subway reached from the Sewers, empty, as a starting point for later updates.
- **Agent's choices, provisional:**
  - **The way in:** the side passage off the south ledge, its gate taken away (the Sewers' notes say a later area opens one that way). The north one was not used: it is two tiles from the culvert's arrival, where followers were once put behind its gate.
  - **The layout:** one platform with a railed edge, one track bed a level below it, three steps between them, and both tunnels sealed with walls.
  - **The look:** old grey tile, sooty concrete, a yellow edge and red signals.
  - **The props:** vending machines, bins, crates, drums and a barrier.
  - **The names:** "Subway Platform" and "Subway Tracks".
  - **The rest:** it is on the Armory relay, its two rooms are one place to hold, and nothing lives there.
- **Alternatives:** the north side passage, or a stairwell in the passage's floor (the floor stairwell is drawn facing one way only, and here it would have faced away from where you come in).
- **Affects:** `js/facilitymap.js`, `js/facilitydecor.js` (the `rails` and `platform_edge` floor marks), `js/facilitystyleall.js`, `js/facilitystyle.js`, `js/facilitynet.js`, `js/facilityplay.js`, `js/party.js`; `docs/FACILITY.md` ("The subway"); the Bible's room tables; `tests/subway.js`.

## DECISION: VOLTWYRM redesigned: tail A, strut legs, a more angular head (the owner's picks)

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-14m`
- **Status:** Approved (the owner's words); built
- **Context:** the owner: "I want to redesign the volt worm, and I want to make the tail a little bit thicker and wider, and make it have like claws on the end, like Groudon from Pokemon". Three rounds of drafts on the game's own model (`design/creatures/voltwyrm_tail_studies.js`): tails A, B and C; platings PANELS and SCALES; legs 1 BLADE, 2 HIGH KNEES and 3 STRUT.
- **Decision:** tail **A** ("A and make the tail and body need more plating on each segment"): thicker and wider, three talons at its end. **No extra plating** ("I like a", read by the agent as A as drafted; not corrected when asked). Legs **3**, the strut legs, one hooked claw on each foot (circled: "I like this one"). The head **slightly more angular** ("can you make the head slightly more angular and that's perfect").
- **Agent's choices, provisional:** every proportion of the tail, legs, claws and head; what "more angular" means for the head (straight facets to a prow, flat chamfered edges, wedges, hexagonal lens cups, faceted horns).
- **Affects:** `design/props/models/larva.js` (its `LOOK`; the drafts stay as options), `img/props/larva.png`, `js/propatlas.js`, the Bible's picture; `ELECTRIC-BREED.md` §8, 9 and §11.

## DECISION: The roly-poly's card emblem is C, the profile (the owner's pick)

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-14h`
- **Status:** Approved (the owner's words); built
- **Context:** the roly-poly had no race emblem on its enemy card (the race emblems are approved drawings). The owner: "Make the roly-poly's card emblem". Four drafts in the approved emblems' manner, each shown large and on its real enemy card (`design/cards/rolypoly-emblem-drafts.js`): A top-down, B curled, C profile, D top-down with the core; the agent recommended A.
- **Decision:** the owner: **"C"**: in profile, the arched shell in six plates over a row of legs, its head with no face, the antenna forward, the telson behind; in the enemy coral as the other races'. The roly-poly joins the races with an emblem (`CARD_ART_RACES`).
- **Affects:** js/cardart.js (`CARD_ART_EMBLEMS.rolypoly`, `CARD_ART_RACES`); `tests/speciesart.js`; `ELECTRIC-BREED.md` §9, §11; `UI-STYLE.md` (the approved emblems).

## DECISION: The larva boss is VOLTWYRM (the owner's pick)

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-14g`
- **Status:** Approved (the owner's words)
- **Context:** the agent named the boss VOLTREAPER (build `2026-11-14f`, below) and offered three others: GRIDREAPER, VOLTWYRM, SURGEMAW. The owner: **"Voltworm looks sick"**.
- **Decision:** the boss is **VOLTWYRM** (volt for its current, wyrm for its long serpent's body): its tag and every word it says; its kind stays DIVING BEETLE LARVA. Supersedes "The larva boss is named VOLTREAPER".
- **Agent's reading, to confirm:** spelled VOLTWYRM, as it was offered and seen (the owner's message read "Voltworm", taken as a dictation of the same word).
- **Affects:** js/bosses.js (the row `circuitry`'s `name`); `ELECTRIC-BREED.md` §2, 10 and §11; the Bible; `tests/larva.js`.

## DECISION: The larva boss is named VOLTREAPER

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-14f`
- **Status:** Superseded by "The larva boss is VOLTWYRM (the owner's pick)" (`2026-11-14g`)
- **Context:** the boss's tag read THE DIVING BEETLE LARVA (the agent's placeholder, build `2026-11-14e`). The owner: **"Name it something cool an edgy"**.
- **Decision:** **VOLTREAPER**: volt for its current, reaper for its sickle jaws (its SICKLE SNAP). It is the boss's tag and every word it says; its kind stays DIVING BEETLE LARVA (the species' label). Supersedes the placeholder name in "The diving beetle larva built as proposed" below.
- **Alternatives offered:** GRIDREAPER, VOLTWYRM, SURGEMAW.
- **Affects:** js/bosses.js (the row `circuitry`'s `name`); `ELECTRIC-BREED.md` §2, 10 and §11; the Bible; `tests/larva.js`.

## DECISION: The diving beetle larva built as proposed ("Build it")

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-14e`
- **Status:** Approved (the owner's words); built
- **Context:** the agent's proposal for the larva boss on THE ANT QUEEN's pattern (`ELECTRIC-BREED.md` §2, 9; §5 as it stood): the middle of The Circuitry; about twice her length, a body 1.8 tiles round; woken by yours near or a hit; twice her health at level 12, electric; SICKLE SNAP (her crush: every 6 s, 0.9 s of warning, 2.5 tiles past its body); SHOCK RING (her stomp, throwing back: every 10 s, within 3 tiles); no brood; no damage row. The owner: **"Build it"**.
- **Decision:** the proposal as it stood, built in `2026-11-14e`.
- **Agent's readings, to confirm:** SICKLE SNAP is a Piercing hit (half of it electric, as every electric creature's); SHOCK RING all electric; her wedge (115 degrees), her strengths (0.4 and 0.25 × its power), her ring (3.6 tiles past its body) and her 1.2 s for SHOCK RING's warning; it pays nothing and unlocks nothing (the queen's `test` rule) until its rewards are decided; the electrical domain's rooms arm it (so it is asleep before you reach its room); a fresh one each time you come back after it died (her rule); its own boss-only species; the name THE DIVING BEETLE LARVA; it keeps every boss's shield aura (the roly-polies near it gain shields); a tap anywhere on a huge body picks it (the queen's too).
- **Affects:** see the changelog's entry; `ELECTRIC-BREED.md`.

## DECISION: Your melee does nothing to the roly-polies; the larva boss is big

- **Date:** 2026-11-14 · **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-13aa` (no change to the game)
- **Status:** Approved (the owner's words)
- **Context:** two of the questions left after build `2026-11-13aa`: the player's own melee against the roly-poly (built as the rule read: the lash and the gauntlet, all physical, do nothing), and the larva boss's rules.
- **Decision:** the owner: "The larva boss should be big, and your own melee should not work against the roly-polies because it's a harder boss and it should keep the players away." The melee rule stays as built; the larva boss is big. Its other rules: proposed (`ELECTRIC-BREED.md` §5), not approved.
- **Affects:** `ELECTRIC-BREED.md` §5, §7, §11; `OPEN-QUESTIONS.md`.

## DECISION: The roly-poly built as proposed ("Build it")

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-13aa`
- **Status:** Approved (the owner's words); built
- **Context:** the agent's five proposals (`ELECTRIC-BREED.md` §5 as it stood): its numbers (a beetle's health, speed and size, an ant's bite; a scout, a striker and a tank; a beetle's clone cost), a Crushing bite, the curl's rule (under half its health, 4 s, ×0.3, 12 s apart, not stunned or asleep), weak to Earthquake and Projectile, baked sprites; and one question: the player's own melee against it. The owner: **"Build it"**.
- **Decision:** the five proposals as they stood, built in `2026-11-13aa`.
- **Agent's readings, to confirm:** the melee question was not answered, so the rule is built as it reads (the lash and the gauntlet do nothing to it); its 12 s rest counts from uncurling; a glitch does not stop it curling; no race emblem on its card (an approved drawing would be needed); ROLY-POLY as its name on screen; the electrical domain's spawner's numbers.
- **Affects:** see the changelog's entry; `ELECTRIC-BREED.md`.

## DECISION: The roly-poly: clone potential; Crushing and Slashing's physical half does 0; it curls up to defend

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-13x` (nothing built)
- **Status:** Approved (the owner's answers); the rest proposed in `ELECTRIC-BREED.md` §5; not built
- **Context:** with the looks set (the roly-poly B, the larva A), three questions with options: enemy only or also a follower; what a Crushing or Slashing hit does, a hit being part physical and part elemental; what rolling up does.
- **Decision:** **"Clone potential"** (the owner's own answer): an enemy species whose DNA lets the Mutator grow its clone at the Clone Bay, as for every species (the agent's reading: not a follower you recruit or breed). **"Physical half does 0"**: the physical part of a Crushing or Slashing hit does nothing to it; the elemental part lands. **"Curls up to defend"**: hurt, it curls into its wheel and takes much less damage for a while, then uncurls.
- **Alternatives:** a recruitable or breedable follower; the whole hit doing 0; rolling to ram; both.
- **Found, for the owner (open):** the player's hits have no elemental part, so the Mutator's lash (Slashing) and the Technomancer's gauntlet (Crushing) would do nothing to it.
- **Affects:** `ELECTRIC-BREED.md` (the spec); when built, js/species.js, js/damage.js (an immune list), js/abilities.js, js/population.js, the creatures' drawing.

## DECISION: The electric breed as mechs; the larva boss in look A; the roly-poly longer, fewer plates, no face, in look B

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-13x` (nothing built)
- **Status:** Approved direction (the owner's words); examples shown; not designed or built
- **Context:** round 1's studies drew the roly-poly and the larva as animals (below). The owner: "Okay, so I want them to look more like mechs now. Like take inspiration from Zoids and get rid of the wiry aesthetics from your sketches." Round 2 drew both as mechs in the three looks (A live seams, B insulator, C capacitor shell). The owner: **"A for the larva, redesign the roll poly with a longer body less plates, but more character."**
- **Decision:** both are mechs in the mechanical-animal genre: armour over a frame, joints, pistons, lenses, nothing thin; the genre's cues, no existing design copied. The larva boss's look is **A, live seams**, as drawn in round 2. The roly-poly is redrawn (round 3): longer, seven plates instead of thirteen, more character.
- **Agent's, provisional:** round 3's character (antennae posed one raised and one forward, a core housing with lit vents on its back, tail thrusters; ~~two camera eyes under a frowning brow, mandibles; rolled up, its eyes looking out of the seam~~, taken off in round 4), every proportion, the larva's parts.
- **Later the same day:** the owner: "The roly-poly should not have eyes and a face, bro. But, I mean, we're looking good on the larva for now." Round 4: no eyes and no face on the roly-poly (a rounded armoured head capsule; rolled up, a closed wheel); the larva kept as it is. Then, asked which look for the roly-poly: **"B"** (insulator: glossy black plates, hazard-striped side panels, copper joints, amber lights).
- **Supersedes:** round 1's animal studies as the direction (kept in commit `e73521a`); round 2's roly-poly (thirteen plates).
- **Affects (when designed):** as the entry below; the studies: `design/creatures/electric_breed_examples.js`.

## DECISION: The electrical domain's breed: a roly-poly; its boss a diving beetle larva

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-13x` (nothing built)
- **Status:** Approved direction (the owner's words); examples shown; not designed or built
- **Context:** the owner: "Begin work on a new breed of insect using 3D graphics. It's going to be a roly-poly type character that is immune to crushing, immune to slashing, and resistant to piercing. That will be electric type and will inhabit the electric domain, and a boss creature will be a predaceous diving beetle larva. Show me pictures and examples of that before you design it."
- **Decision:** the electrical domain's creatures are a new breed, a roly-poly (electric, in 3D; immune to Crushing and Slashing, resistant to Piercing), and its boss is a predaceous diving beetle larva. Before any design: reference photos and 3D example studies (`design/creatures/electric_breed_examples.js`).
- **Agent's, provisional:** the three electric looks drawn (A live seams, B insulator morph, C capacitor shell) and the larva's electric look; nothing chosen.
- **Open:** `OPEN-QUESTIONS.md`, "The electrical domain's breed" (the look; enemy or follower too; how immunity reads, since immunity is a new rule; rolling up; the boss's place, size and look; names).
- **Affects (when designed):** js/damage.js (`DMG_RACE`; immunity is new), the enemies and bosses, `COMBAT.md` §7.3, `DOMAINS.md` §2, 14.

## DECISION: The items in 3D; the PACK's tiles as translucent glossy buttons

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-13x` (stamped 13u on its branch)
- **Status:** Approved (the owner's words); built
- **Context:** the owner: "I want to redo the items in the game make them have 3-D looking assets". Every item was drawn flat in the PACK and wherever else an item shows; on the floor 12 of 18 had small 3D models. One piece first (`docs/ART-PROCESS.md`): the AMMO PACK as a 3D model, shown in the PACK beside the flat icons. The owner's answer: **"Also change that item menu to the borders on those on the grid aren't so big maybe make them translucent glossy buttons."**
- **Decision:** the agent read "Also" as a yes to the 3D look. Every item is a 3D model, one set for the floor and the icons; the PACK's tiles are translucent glossy buttons with thin edges.
- **Agent's, provisional:** the six new models' looks (from each item's lore), the details added to the twelve, the icons' framing (250 px, the game's camera, a soft shadow), the glass's tint, sheen and edges, the chosen tile's line and glow.
- **Supersedes:** the flat item drawings as what the game shows (kept in the code, `INV_ICONS`, while the sheet loads); the tiles of build `2026-11-09zz` (a colour corner, a black name bar, a 2 px edge).
- **Affects:** design/props/models/_items.js, itemicons.js, pickups.js, design/props/bake_props.js (`fit`), js/inventory.js (`invDrawIcon`, `_ivSilhouette`, `_ivTile`), js/facilitytutorial.js (the rock), game.html (the preload), tests/itemicons.js, `TUTORIAL.md`, the Bible.

## DECISION: REEF is a climb only; the catwalks stay where they are

- **Date:** 2026-11-13 · **Branch/build:** `claude/start-game-project-HSh7Z`, `2026-11-13t`
- **Status:** Approved (the owner's words); built
- **Context:** the owner: "Look, we can keep the catwalks where they're at, but the stone pedal just does not work with the reef on the right side. It works on the north side catwalk, but it does not work on the ... east side at all." Found: a tap on the catwalks' deck within about 2.5 tiles of its lip (where the ledge glows) was read as the arena floor hidden behind the deck, 5 tiles below, so REEF grew an outcrop there and spent its 60 s wait, or said TAP THE FLOOR; taps further in on the deck did climb, and the Catwalk Spur (1.8 tiles up) was read right. Then, before a fix was shown: **"We have to make it to where Reef can't be used anywhere else besides as a platform."**
- **Decision:** REEF makes climbs only: its outcrop is removed (the prompt, the ghost, the INFO card and the tip lose it; the tip's outcrop picture is deleted). A tap on the technician's own floor, or on no floor, takes the ledge nearest the tap within 6 tiles; with none in reach nothing grows and nothing waits. REEF's aim reads the floor drawn in front under the finger, so a tap on a high deck by its lip is the deck's. The catwalks and the Observation Deck do not swap sides.
- **Agent's reading, to confirm:** "a platform" read as REEF's climb (the boulder steps up a ledge). REEF PILLAR, the Ultimate, is unchanged: its spikes keep the rock's rules (held at the edge, shots stopped, the mending). The tip's one picture now sits beside its words in the same card.
- **Alternatives:** keep the outcrop and fix only the pick (the owner asked for the platform alone); fix the pick for every tap, walking too (left alone: a wider change than asked).
- **Supersedes:** REEF's outcrop in a fight (2026-11-02 and 2026-11-08; built `2026-11-08m`); the catwalks and the Observation Deck swapping sides (2026-11-11, below; never built).
- **Affects:** js/techabilities.js (`techReefAt`, `techReefClimbPlan`, `techReefScreenToWorld`, the aim, the INFO card, the tip), game.html (the tip's CSS), design/hud/reef_tip.js, img/hud (the outcrop picture gone), tests/reef.js, `TECHNICIANS.md`, `CONVERSION.md`, `COMBAT.md`, `FACILITY.md`, `OPEN-QUESTIONS.md`, the Bible.

## DECISION: A follower's personality stays within ±25% of the base stats

- **Date:** 2026-11-13 · **Branch/build:** `claude/personality-range`, `2026-11-13p`
- **Status:** Approved
- **Context:** the owner: "make it to where the user's stats don't vary or stray too far from the original base stats". Followers' stats came from the base block times a personality factor of 0.5 to 2.0 (for example an aggressive ATK of 20 and DEF of 5).
- **Decision:** every personality factor is held to 0.75 to 1.25 (chosen from ±10%, ±25% and ±50%). The lean of each personality is unchanged. `assignRole`'s thresholds follow (12, was 14) so each personality still gives its role.
- **Alternatives:** ±10% (nearly identical followers); ±50% (a looser version of the same).
- **Affects:** js/species.js, docs/FOLLOWER-PROGRESSION.md, the Bible, tests/followertypes.js and tests/followerprog.js. Existing saved followers keep their bases.
- **Open:** breeding's 2× cap is now unreachable; whether it should be lowered is not decided.

## DECISION: The balance targets are fixed; SUNDEW's sting is stronger

- **Date:** 2026-11-14 · **Branch/build:** `claude/targets-sting`, `2026-11-14u`
- **Status:** Approved ("Freeze the targets and buff the sting")
- **Context:** the targets were each role's middle score, so they rose as forms were lifted; SUNDEW stood at 55% of the Brawler target with its heal measured.
- **Decision:** the targets are Brawler 79, Mage 44, Technician 35, with a band of 25% either way, until the owner changes them. SUNDEW's NECTAR STING is 0.63 x its attack (0.45 x).
- **Amends:** "The balance system (points and role bands)" (`2026-11-13u`): the target is no longer the middle score of the role.
- **Affects:** tools/balance.js, js/elements.js, balance.html.

## DECISION: The status buffs (six forms under their band)

- **Date:** 2026-11-14 · **Branch/build:** `claude/balance-rerun-2`, `2026-11-14o`
- **Status:** Approved (the owner's pick for each)
- **Context:** the owner asked that the forms under their band be lifted by statuses, not by damage ("make status the buff").
- **Decision:** Hornshell's shot glitches; Rimestar's icicles freeze 0.75 s; Goo Proxy's PHASE SWAP glitches the swapped enemy 1.5 s; SUNDEW's sting poisons every hit; the Frost Maw's bite slows half the time; the Hover Shell's SHOCK ZAP arcs to a second enemy.
- **Result:** Goo Proxy and Hover Shell reach their band; Hornshell, SUNDEW, Rimestar and the Frost Maw are still under theirs.
- **Open:** what lifts those four; SUNDEW's heal is not measured by the trial.
- **Affects:** js/combat.js, js/evolution.js, js/unitinfo.js, balance.html.

## DECISION: The first balance pass (four moves brought down)

- **Date:** 2026-11-14 · **Branch/build:** `claude/balance-rerun-2`, `2026-11-14n`
- **Status:** Approved ("Go with your picks")
- **Context:** on the neutral dummy six moves stood over their role's band. The agent listed ways to bring each down and a pick for each.
- **Decision:** ERUPTION 1.8 → 1.2 x; SKATE CHARGE 1 → 0.65 x; SONIC ROLL's chain 60% → 40% a jump; BLADE ROLL 1.2 → 1 x. STAKE RING and MAELSTROM left (within noise). Each keeps what makes it its own (the area and armour break, the slow, the big first hit).
- **Alternatives (per move):** a smaller area, a longer cooldown or wind-up, a narrower line, a cap on targets, a shorter or weaker status.
- **Open:** the forms under their bands (Hornshell, SUNDEW, Rimestar, Goo Proxy, Frost Maw, Hover Shell); the role targets are still today's middles.
- **Affects:** js/evolution.js, balance.html.

## DECISION: The followers' four traits are removed

- **Date:** 2026-11-14 · **Branch/build:** `claude/remove-perks`, `2026-11-14f`
- **Status:** Approved ("Remove all four")
- **Context:** after the perks went, the owner asked whether the traits should stay. The agent's rundown: BERSERKER a hidden 50% damage boost on half the followers, off the balance page; OPPORTUNISTIC the one with real play in it but a coin flip; EMPATHETIC and LONE WOLF a tile's nudge in the formation.
- **Decision:** all four are removed as random hidden rolls; saved ones are dropped. BERSERKER's and OPPORTUNISTIC's ideas may come back, chosen or earned, with the perks' redesign.
- **Alternatives:** keep OPPORTUNISTIC as a targeting choice now; leave them.
- **Affects:** js/traits.js and the places that drew, saved or asked a trait; the formation; the INFO card; the Bible.

## DECISION: The followers' perks are removed

- **Date:** 2026-11-14 · **Branch/build:** `claude/remove-perks`, `2026-11-14e`
- **Status:** Approved
- **Context:** the owner saw an Electro Skink healing with no healer in the squad; it was its SIPHON perk, drawn at random and shown only on its INFO card. The owner had forgotten the perks existed.
- **Decision:** IRON WILL and SIPHON are removed; no follower has a perk; saved ones are dropped. A redesign is for later.
- **Affects:** js/traits.js and the places that drew, saved or asked a perk; the Bible.

## DECISION: The balance page's support score is the statuses a form distributes

- **Date:** 2026-11-14 · **Branch/build:** `claude/balance-rerun`, `2026-11-14d`
- **Status:** Approved ("I think you should count the statuses that are distributed")
- **Context:** the owner doubted SHELL GUARD at 1.9 x its band and asked whether ROTTEN DECOY's support was counted. The lure was counted as damage held off and the guard's cut added on top; the enemy's damage figure was noisy.
- **Decision:** support = the enemy-seconds of each status a form puts on enemies, shown per status, worth the enemy's damage x 1 (stun, glitch, a decoy's lure), 0.5 (a lure onto a follower; blind), 0.4 (poison), 0.25 (slow), counted once per enemy at the strongest. A guard's or decoy's damage taken is shown, not added. The enemy's damage is reckoned from one bite and the bite's cycle.
- **Amends:** "The balance system (points and role bands)" (`2026-11-13u`): its "1 HP blocked = 1 point" is no longer in the score.
- **Alternatives:** scoring a lure by the damage the squad actually avoided (the agent's first proposal).
- **Affects:** tools/balance-trial.js, tools/balance.js, balance.html.

## DECISION: Energy cards give elemental power; a card of any element unlocks attacks

- **Date:** 2026-11-13 · **Branch/build:** `claude/energy-power`, `2026-11-13z`
- **Status:** Approved
- **Context:** the owner: energy cards did little beyond unlocking moves; a trade-off is wanted between forms whose attacks are mostly physical and forms that need energy "for real effectiveness".
- **Decision:** the elemental part of an evolved follower's hits is x 0.25 / 1 / 1.25 / 1.5 with 0 / 1 / 2 / 3 cards of its own element; unlocks count cards of any element (1, 2, 3); hit damage only (not Ultimates, statuses, heals).
- **Alternatives:** 50 / 100 / 115 / 130%; 25 / 50 / 75 / 100%; the Ultimate needing its own element's cards; scaling Ultimates and statuses too.
- **Supersedes:** unlocks by cards of its own element only (`2026-11-09s`, `2026-11-13u`); a card of another element as a hybrid (hybrids: for later).
- **Affects:** js/energy.js, js/damage.js, the INFO, INDEX, squad card and CARDS words, js/conversion.js, balance.html, docs.

## DECISION: The balance system (points and role bands); energy cards open attacks in three steps

- **Date:** 2026-11-13 · **Branch/build:** `claude/balance-system`, `2026-11-13u`
- **Status:** Approved
- **Context:** the owner does not know yet what balanced means, expects factions with more varied weaknesses after the ants, and wants every element with every damage type within reach "if you try to get it".
- **Decision:** (1) One currency, points a second: damage, healing, blocking and assists at 1 each; an enemy held off at what it would have dealt (stun, glitch, lure 100%, blind 50%, poison 40%, slow 25%). (2) A form's score is its best mode; a role's target is the middle score of its forms, its band ±25%; out-of-band forms and weak alternates are flagged on `balance.html`. (3) The coverage grid (7 elements x Slashing, Piercing, Crushing, Elemental) must be full; its empty cells are filled by an extra attack on certain followers. (4) Energy: 1 own card the second attack, 2 the extra attack where there is one, 3 the Ultimate.
- **Alternatives:** filling cells by retyping attacks or by an equip card that changes a damage type.
- **Supersedes:** the Ultimate at 2 energy cards (`2026-11-09s`).
- **Open:** see `docs/OPEN-QUESTIONS.md` (2026-11-13, the balance system).
- **Affects:** js/energy.js, js/moves.js, tools/balance.js, tools/balance-trial.js, balance.html, docs.

## DECISION: A generated balance page, and the Bible's follower sections without history

- **Date:** 2026-11-13 · **Branch/build:** `claude/balance-page`, `2026-11-13s`
- **Status:** Approved ("Both")
- **Context:** the owner could not compare followers, moves, abilities and Ultimates in the Bible for the build history and quotes in it, and wants to balance everything.
- **Decision:** `balance.html` is made from the code by `tools/balance.js` (never edited by hand; a test fails when stale) with the trial's measurements from `design/balance-trial.json`; the Bible's follower forms, technicians and Ultimates sections lose their history and link to it. History stays in `docs/CHANGELOG.md`, `docs/DECISION-LOG.md` and the Bible's collapsed Decisions blocks.
- **Open:** the trial's numbers are a guide, not a ruling; the owner has not set targets for what balanced means.
- **Affects:** tools/balance.js, tools/balance-trial.js, tools/stamp.js, tests/balance.js, bible.html, docs.

## DECISION: Four retypes put back, the Thermite Drill off enemies, SWEET SCENT poisons

- **Date:** 2026-11-13 · **Branch/build:** `claude/type-fixes`, `2026-11-13k`
- **Status:** Approved (the gaps it opens are an open question)
- **Context:** the owner read the agent's list of attacks whose type or description did not fit, and answered each.
- **Decision:** JELLY RAM's main, THERMITE's main, GOO PROXY's main and SEEPER's ERUPTION go back to their types before `13j`. THERMITE DRILL cannot be used on enemies (rubble only). SUNDEW's SWEET SCENT is Elemental and poisons what it lures instead of doing damage.
- **Supersedes in part:** "Every element has the four damage types" (`2026-11-13j`): five gaps are open until the owner places them (core Slashing, fire Slashing, flux Piercing, toxic Crushing, blossom Slashing).
- **Affects:** js/damage.js, js/evolution.js, js/techabilities.js, js/unitinfo.js, COMBAT.md, TECHNICIANS.md, the Bible, tests.

## DECISION: Every element has the four damage types; primary attacks carry a status

- **Date:** 2026-11-13 · **Branch/build:** `claude/status-types`, `2026-11-13j`
- **Status:** Approved
- **Context:** the owner: each element should have each damage type represented (slashing, piercing, crushing, elemental); the primary attacks should add stun, slow, poison, blind and perhaps burn, not tied to an element or type.
- **Decision:** one attack retyped per gap (the table in `docs/COMBAT.md` §7.4) so each element's three forms cover the four types; the fifteen primary-attacking forms each carry one status on 25% of their hits (stun: Thunderhead, Electro Skink, Static Orb, Jelly Ram; slow: Frost Maw, Rimestar, Hornshell, Sundew; poison: Seeper, Rotshard, Thornwhip; blind: Voidstar, Rift Mimic; burn: Ember Hood, Quillstone). Bosses are not stunned or blinded.
- **Alternatives:** new attacks for the gaps; one status per element; the owner listing each.
- **Affects:** js/damage.js, js/combat.js, js/helpers.js, COMBAT.md, the Bible, tests.
- **Open:** whether a form should carry more than one status; the lengths and the burn tick are provisional; the INFO cards do not show the status yet.

## DECISION: Blind is a lower chance of hitting

- **Date:** 2026-11-13 · **Branch/build:** `claude/blind-miss`, `2026-11-13i`
- **Status:** Approved
- **Context:** the owner, while specifying the statuses the primary attacks add: "Blinded doesn't mean that they don't hit. It means that they have a lower chance of hitting."
- **Decision:** blind, everywhere it is used (today MAELSTROM), makes each hit the creature deals miss 50% of the time; it keeps its target and keeps attacking. Replaces the old blind (no target, no attacks, staggering at half pace). A boss is still not blinded by MAELSTROM.
- **Alternatives:** keep the old blind and add a separate status; a 30% or 75% miss chance.
- **Affects:** js/helpers.js, js/predator.js, js/unitinfo.js, the Bible, tests/evolution.js.

## DECISION: The CARDS screen's two menus, the hand lit gold, the player's slots on the roster

- **Date:** 2026-11-01
- **Status:** Approved
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01l` (commit 1b34774); on `main` at the owner's "Ff to main"
- **Related feature/docs:** `UI-STYLE.md` ("The CARDS screen's two menus, the gold of the cards taken into the run, YOU on the roster and a pack's reveal"), `CHANGELOG.md` (l), `OPEN-QUESTIONS.md` §1l

### Context
The owner: "make it to where the items in the shop are in a new menu on the card menu called shop"; the hand and the cards found "consolidated into this rotating thing at the bottom ... the player may view all the cards that are in the game with the same scroll mechanics. And still be able to unlock cards from this menu"; "when a player opens a pack ... the cards come up out of the pack one by one to fill the screen in a straight row with the rarest card ... illuminated from the back". Then, of a first draft: "the hand part should be out of the picture. Cards that have been permanently unlocked and that the player brought along with them should be in their collection slash card index with an illuminated background that is yellow, matching the purchased button color scheme. And I want a new player icon and player card in the roster that the player can equip their cards to their own player and remove the entire bordered in menu".

### Decision
The CARDS screen has two menus: CARDS (the collection, OWNED or ALL, on its stage and rail) and SHOP (the booster packs and the market). Nothing sits beside the collection's stage. A card taken into the run is lit gold from behind. The player's two card slots live on the roster's player card (YOU). An opened pack's cards rise into a row over the sheet, the rarest lit from behind.

### Exact rules
- OWNED: the cards kept for good and found this run; ALL: every card, each unlockable from the stage. OWNED is the default; with nothing owned, ALL.
- The gold is the buy buttons' `#ffe733`, on the mini card, the stage's card and the TAKE INTO THE RUN / IN YOUR HAND buttons.
- YOU: the first tile of the roster's strip; in view, the player's card (its hits, its two cards) with YOUR SLOT 1 / YOUR SLOT 2 beside it. The player's slots take Universal cards only (the rule of 2026-10-30, unchanged).
- Chosen by the agent and shown in the build-l report, not separately signed off: found cards marked teal (so gold is the hand's alone); YOU pinned first whatever the filters; ◂ ▸ walk the creatures only; the player's health shown as hits; YOU as a narrow icon (its class in its tooltip).

### Alternatives considered
A first draft kept the hand as a small notch beside the stage, with the player's slots in a bordered panel; the owner replaced it (above).

### Rationale and trade-offs
One place for every card (the rail), the shop apart from the collection, and the player's own cards worn where the followers' are (the roster).

### Impact
`js/cardsui.js`, `js/commandcenter.js`, `game.html` (styles); tests `cards`, `packs`, `market`, `cardart`; the Bible's card pictures.

### Follow-up
Open question (`OPEN-QUESTIONS.md` §1l): no real card is Universal yet, so the player's slots can only hold the test cards.

### Supersedes / superseded by
Supersedes the single CARDS sheet with its YOUR HAND, YOU and FOUND THIS RUN rows.

## DECISION: The card items smaller, clear of the sort bar

- **Date:** 2026-11-01
- **Status:** Approved
- **Branch/build:** build `2026-11-01m` (commit 957e4b5); on `main` at the owner's "Push to main"
- **Related feature/docs:** `UI-STYLE.md` ("The card items", "Its size"), `CHANGELOG.md` (m)

### Context
The owner, of Pack 1's items in the new collection: "They're a little bit too big. They're blocking the buttons above it for sorting."

### Decision
Each card item is smaller and never reaches the SHOW / SORT BY bar above the collection's stage.

### Exact rules
- An item is 140 × 176 on a 225 × 315 card (it was 168 × 212), rising 16 px past the card's top edge (it was 48).
- On the stage it is blown up to 1.06 (it was 1.2), with a softer pop on arrival; the stage has 14 px of room above it; the bar is drawn over a card's art.

### Alternatives considered
None discussed.

### Rationale and trade-offs
The items keep rising out of their cards, a little less; the stage's card sits 14 px lower.

### Impact
`game.html` (styles); tests `cards` (the item's clearance), `cardart`.

### Follow-up
None.

### Supersedes / superseded by
Supersedes the item size of builds `i` to `l` (168 × 212, 48 px, 1.2 on the stage).

## DECISION: Pack 1's eighteen card items live for everyone

- **Date:** 2026-11-01
- **Status:** Approved
- **Branch/build:** build `2026-11-01n` (commit 1591b70); on `main`
- **Related feature/docs:** `UI-STYLE.md` ("The card items"), `OPEN-QUESTIONS.md` §1k (answered), `CHANGELOG.md` (n), `ART-PROCESS.md`

### Context
EMBER PLATING's item was approved in build `j` ("The ember plating looks good"); Pack 1's other seventeen were baked in build `k` and waited on a preview (`?cardart=items`). The owner: "Yes push the card art for everyone."

### Decision
All eighteen Pack 1 items are approved and shown to everyone.

### Exact rules
- `js/cardart.js` `CARD_ITEMS.approved` lists all eighteen of `CARD_ITEMS.ids`.
- Series 2's 32 cards and the six Crystalline cards keep their crystal or cube until their own items are made and approved; `?cardart=items` still previews a piece baked but not yet approved.

### Alternatives considered
Approving them one by one (the art process's default); the owner approved all at once.

### Rationale and trade-offs
Every Pack 1 card shows its own object; the per-piece approval rule stays for later items.

### Impact
`js/cardart.js`; test `cardart`; the Bible's card pictures.

### Follow-up
Items for Series 2 and the Crystalline cards (not designed yet).

### Supersedes / superseded by
Supersedes build `k`'s preview-only state for the seventeen.

## DECISION: The design and development framework

- **Date:** 2026-11-01
- **Status:** Approved
- **Branch/build:** `main` (commit 5d8d8fd, the owner's); files moved and `CLAUDE.md` added on `claude/start-game-project-HSh7Z` and `main` at the owner's "Yes"; build `2026-11-01n`
- **Related feature/docs:** `../AGENTS.md`, `DEVELOPMENT-FRAMEWORK.md`, `FEATURE-SPEC-TEMPLATE.md`, this log, `../CLAUDE.md`

### Context
The owner: "I just implemented new documentation from a planning agent, and it is the new framework for moving forward."

### Decision
`AGENTS.md` is every agent's required starting point, and `DEVELOPMENT-FRAMEWORK.md` governs how Conduit is discussed, designed, implemented, verified and documented. GitHub is the shared working truth; Notion is supplementary long-term memory.

### Exact rules
- `AGENTS.md` and `CLAUDE.md` at the repository's root; `DEVELOPMENT-FRAMEWORK.md`, `FEATURE-SPEC-TEMPLATE.md` and `DECISION-LOG.md` in `docs/` (where `AGENTS.md` and the framework's own links expect them).
- `CLAUDE.md` imports `AGENTS.md` and the framework, so Claude Code loads them on its own.

### Alternatives considered
Keeping the three files at the root and rewriting their links; moving them changed no words.

### Rationale and trade-offs
Any agent can reconstruct the approved requirements from the repository alone.

### Impact
Every agent and every change from here on.

### Follow-up
None.

### Supersedes / superseded by
None.

## DECISION: Universal and Player cards: the names and the slots

- **Date:** 2026-11-01
- **Status:** Approved (design); not implemented. **Partly superseded** 2026-11-02: Universal cards no longer fit the player's slots (see "Universal cards as auras" below); the name Player cards stands.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` (the specification), `OPEN-QUESTIONS.md` §1l and §3

### Context
The player's two slots took Universal cards only, and no real one existed. The owner asked for Universal card concepts ("go out on a limb with them and also make some basic ones") and for "player universal cards that change the player's class into really hyper-specific roles, like elemental classes".

### Decision
The class-changing cards are **Player cards**, worn by the player only. **Universal cards** fit the player's slots and a follower's slots. What a Universal card does is still open.

### Exact rules
In `UNIVERSAL-AND-PLAYER-CARDS.md` section 2: the player's two slots take Player cards and Universal cards; a follower's two slots take Universal cards (as before) besides its Element, Class and Subclass cards.

### Alternatives considered
A first Universal card giving the whole squad +25% attack damage (and +25% attack speed from Prototype, copies stacking) was set and then withdrawn the same day. The owner: "it's not for the entire squad ... I don't want to make them affect the entire squad like that."

### Rationale and trade-offs
Player cards give the player's own slots a kind of their own; Universal cards stay the one kind anyone can wear.

### Impact
When built: js/cards.js (a Player kind, what the player's slots take), js/cardsui.js (the slots' lists), js/cardart.js (the cards' look), the card tests.

### Follow-up
The open questions in the specification (section 11): what Universal cards are for and the first one's effect, the Player cards' roles, names, tiers, sources and looks.

### Supersedes / superseded by
Supersedes the 2026-10-30 rule that the player's two slots take Universal cards only. Partly superseded by "Universal cards as auras; the player wears Player cards only" (2026-11-02).

## DECISION: Universal cards as auras; the player wears Player cards only

- **Date:** 2026-11-02
- **Status:** Approved (design); not implemented. **Partly superseded** the same day: auras became the Mages' cards, the six element auras only (see "Card families by class" below); the player's Player cards stand.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` (the specification, section 2), `OPEN-QUESTIONS.md` §1l and §3

### Context
After withdrawing a squad-wide Universal card, the owner: "how about universal cards are like auras that you can unlock for your creatures", a set for each element, each class and (rare) each species, and Player cards that turn the player's class into elemental roles.

### Decision
Universal cards are auras, worn by a matching follower, boosting every follower near the wearer. The player cannot wear auras; the player's two slots take Player cards only, for now. The 18 Player card roles (three classes by six elements) are the role list.

### Exact rules
In the specification's section 2. In short:
- An aura gives +5% attack damage (ATK) at its lowest tier, +10% at its rarest, which adds the aura's extra (each element's status at a small chance, a class stat, a species team benefit).
- It reaches every follower near the wearer, of any element.
- Different auras stack; the same aura counts once.
- Its look is subtle: a faint ring in its colour around the wearer, a glint on each follower in reach.

### Alternatives considered
- +10% to +20% per aura (the owner's first numbers): with different auras stacking, six on a squad would give +60% to +120%, more than a Crystalline card gives one follower.
- The attack bonus not stacking, only the extras; or one aura per follower. The owner chose smaller numbers.
- An aura boosting only its own type; the squad alone or every follower anywhere (the owner chose nearby followers); worn in any slot, or always on (the owner chose a matching wearer).
- The player wearing auras through a Player card's element (the owner: the player cannot wear auras).

### Rationale and trade-offs
Auras make a follower's type matter to the whole team without a flat squad-wide boost; nearness keeps them tactical. Smaller numbers keep stacked auras below the specialized cards' strength.

### Impact
When built: js/cards.js, js/levels.js, js/combat.js, js/helpers.js, the world's drawing, js/cardsui.js, js/cardart.js, and the card tests.

### Follow-up
The specification's open questions (section 11): the tiers and in-between values, the species auras' attack bonus, the reach, the extras' numbers, the sources and unlocking, the Player cards' kits, the clone, the cards' look.

### Supersedes / superseded by
Supersedes, in part, "Universal and Player cards: the names and the slots" (2026-11-01): Universal cards no longer fit the player's slots. Partly superseded by "Card families by class: Mage auras, Brawler opportunity, Technician cooldowns" (2026-11-02).

## DECISION: Card families by class: Mage auras, Brawler opportunity, Technician cooldowns

- **Date:** 2026-11-02
- **Status:** Approved (design); not implemented. The Brawler cards wait on a damage-type chart that is not in this repository. (The chart was designed on 2026-11-02: "Damage types, race weaknesses, and every hit part physical, part elemental", below.)
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` (the specification, section 2), `OPEN-QUESTIONS.md` §1l and §3

### Context
The owner: "How about mages get aura cards, and the brawlers get opportunity bonuses. Whenever they exploit a weakness, they get ... not double, but more power. And then technicians get cool down management."

### Decision
Each follower class has a card family of its own. Mages wear auras: the six element auras, each worn by a Mage of its element. Brawlers' opportunity cards add damage to a hit that exploits a weakness. Technicians' cards manage their ability's cooldown. The player keeps Player cards.

### Exact rules
In the specification's section 2. In short:
- **Mage auras:** +5% to +10% attack damage to every follower near the Mage; the element's status at a small chance at the rarest tier; different auras stack; a subtle ring.
- **Brawler opportunity:** +20% to +40% on a hit that exploits a weakness. That is an element match-up (on top of the existing ×1.3), a stunned target, or the damage-type chart's opportunity targets (piercing, slashing, elemental, crushing).
- **Technician cooldowns:** shorter waits, and extra charges.

### Alternatives considered
- For auras: Mages wearing any element or species aura, or keeping the aura sets for every follower as well.
- For a weakness: element match-ups only, or status openings only.
- For the bonus: +30% to +60%, or +50% to +75%.
- For Technicians: kills refunding part of the wait; one ability recharging the other technicians.

### Rationale and trade-offs
Each class's cards play to its role: the Mage supports from range, the Brawler punishes openings, the Technician uses its ability more.

### Impact
When built: js/cards.js, js/levels.js, js/helpers.js, js/elements.js, js/combat.js, js/techabilities.js, the world's drawing, js/cardsui.js, js/cardart.js, and the card tests.

### Follow-up
The specification's open questions (section 11), first of all the damage-type chart: which attacks are piercing, slashing, elemental and crushing, and each one's opportunity targets.

### Supersedes / superseded by
Supersedes, in part, "Universal cards as auras; the player wears Player cards only" (2026-11-02): auras are now the Mages' cards, the element auras only. Refined by "Damage types, race weaknesses, and every hit part physical, part elemental" (2026-11-02): under the split, the auras stay on ATK, and the opportunity card counts a weakness of either part of a hit. Refined again by "Class cards and Player cards filled in; Series 2 reshaped; the Universal kind retired" (2026-11-02).

## DECISION: Damage types, race weaknesses, and every hit part physical, part elemental

- **Date:** 2026-11-02
- **Status:** Approved (design), all of it, on 2026-11-02:
  - the six damage types, the race chart, and each follower attack's type;
  - the rule that every hit is part physical and part elemental, and how the two parts are worked out;
  - each form's lean.

  Not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `COMBAT.md` §7 (the rules), `UNIVERSAL-AND-PLAYER-CARDS.md` (the Brawler's opportunity cards use the chart), `OPEN-QUESTIONS.md` §3

### Context
The Brawler's opportunity cards needed the chart the owner described: "category 1 is slashing, piercing, and projectiles ... the next damage category is crushing slash earthquake damage. And then the third category is elemental damage. And each of these ... races has their own weakness and resistance to each of these." Then: "We can separate it into basically six different types of damage, if the game can handle it. Now, we need to basically make attack types for each of our followers and their alternate attacks." Of the draft chart and attack table: "That looks really good." Then: "every single one of their attacks is half special and half physical ... and it's skewed depending on how it's laid out. And special attack is basically elemental damage." The owner then chose the open points in a prompt (2026-11-02) and asked for a lean for every form, approved as drafted.

### Decision
Six damage types. Each enemy race is weak to some (×1.3) and resists some (×0.7). Every follower attack has a type that follows the creature's body. Every hit is part physical (from ATK, in its type) and part elemental (from SP.ATK, in the creature's element). Creatures differ in how elemental they are, and their stats show it; each evolved form leans further by its species and its main attack. Raising SP.ATK raises only the elemental part. Under the split, the Mage auras stay on ATK, and the Brawler's opportunity card counts a weakness of either part.

### Exact rules
In `COMBAT.md` §7: the types (§7.2), the race chart (§7.3), the followers' attacks (§7.4), the owner's rule (§7.5). The owner's choices:
- **The split (§7.6):** half from ATK and half from SP.ATK; an Elemental attack takes a quarter and three quarters. Each attack's number is retuned so a creature's damage stays about where it is.
- **The triangle:** the element triangle boosts the elemental part only. An ice hit's physical part lands on core.
- **Evolving** raises SP.ATK too.
- **Each form's lean (§7.7):**
  - Elemental species +1, shelled species −1.
  - An Elemental main attack +1 more.
  - A step moves 10% between ATK and SP.ATK.
- **The cards under the split** (`UNIVERSAL-AND-PLAYER-CARDS.md`): the auras stay on ATK, and the opportunity card counts a weakness of either part.

### Alternatives considered
- Three damage categories, as first described, instead of six types.
- Each attack keeping one stat, and the element triangle on the whole hit (today's code).
- The triangle on Elemental hits only, with no split. This was asked before the owner's rule, which answers it.
- Offered in the prompt and passed over:
  - for the split: half and half for every attack, or a set share per class;
  - for the triangle: ice on core still doing nothing, or the triangle on the whole hit;
  - evolving as today;
  - for the leans: species alone, or steps of 20%;
  - for the auras: the whole hit, or SP.ATK;
  - for the opportunity card: the physical type only.

### Rationale and trade-offs
Bodies against races and elements against elements give each class its own weakness to exploit: a Brawler's hits lean on the race chart, a Mage's on the triangle. Reading the split from ATK and SP.ATK uses the stats a creature already has, so how elemental it is shows there. The cost: every attack's damage shifts and needs retuning, and element match-ups matter less to Brawlers.

### Impact
When built:
- js/helpers.js `applyDamage` and js/elements.js;
- js/combat.js, and js/npc.js (the Mage's shot);
- the signature moves: js/evolution.js, js/firebombs.js;
- js/techabilities.js, and js/levels.js (evolving);
- the enemy races (js/predator.js);
- the roster card and INFO;
- the combat and card tests.

### Follow-up
- Build it when the owner asks.
- The open items in `COMBAT.md` §7.8 at the time (answered in the second round; what is left is §7.9).

### Supersedes / superseded by
None. It answers the first open question of "Card families by class" (the chart) and refines that decision's auras and opportunity cards for the split. Extended by "The damage system's second round" (2026-11-02, below).

## DECISION: The damage system's second round: enemy attack types, your followers' weaknesses, your own attacks, the retired forms, the words on screen

- **Date:** 2026-11-02
- **Status:** Approved (design); not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `COMBAT.md` §7.8 and §7.9

### Context
Asked whether more holes in the design could be filled, the owner answered the open points in prompts and asked for a draft of the enemy side ("Yes, draft it"), which was then approved as drafted.

### Decision
Enemy attacks get types, and your followers are weak to some and resist some by their subclass. Your own attacks get types. The retired forms copy the form that replaced each. A hit's words on screen say what each part met. A boss uses its race's row.

### Exact rules
In `COMBAT.md` §7.8:
- **Each race's bite and special have a type.** An enemy with an element splits each hit half physical, half Elemental. LEAP, WEB SNARE and BLINDING DUST deal no damage.
- **Each follower subclass is weak to two types and resists two.** An egg has no row; the clone uses its race's row; the player has none.
- **Your own attacks:** the gauntlet punch is Crushing, the lash Slashing, the arc Elemental (electric), the clone's bite Piercing.
- **A word per part** on screen.

### Alternatives considered
- Enemy hits untyped, with the triangle only (not for now).
- Enemy hits typed but not split.
- Weaknesses without resistances.
- Your melee untyped until Player cards come.
- The retired forms keeping the old one-stat damage.
- One word per hit, or the number's colour only.
- Each boss with its own row.

### Rationale and trade-offs
Typing both sides makes the subclass and race of every unit matter, in attack and in defence. It costs a second chart to tune and more words on screen.

### Impact
When built:
- js/predator.js, js/abilities.js, js/bosses.js (the enemy attacks);
- js/helpers.js `applyDamage`;
- js/technomancer.js, js/mutator.js, js/clone.js;
- js/evolution.js (the retired forms);
- the damage words (js/helpers.js `applyElementalDamage`);
- the combat tests.

### Follow-up
`COMBAT.md` §7.9: the retired forms' row when hit, the later quest lines' elements, the Player cards' elemental part, the icons.

### Supersedes / superseded by
Extends "Damage types, race weaknesses, and every hit part physical, part elemental" (2026-11-02).

## DECISION: Class cards and Player cards filled in; Series 2 reshaped; the Universal kind retired

- **Date:** 2026-11-02
- **Status:** Approved (design); not implemented. The Player cards' kits are being drafted for the owner's review.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` (section 2 and section 11), `SERIES-2.md`, `SEWER-QUEST.md`

### Context
The owner answered the class cards' and Player cards' open questions in prompts. For the new cards' source the owner wrote "Part of series 2 after cutting some cards", then picked which.

### Decision
- **Brawler openings add up**, each one adding the bonus again; a stun or sleep counts.
- **Mage auras** reach 4 tiles, the clone included.
- **The Technician's family** is Series 2's four cards.
- **Three tiers**, Refined to Prototype.
- **Series 2 deals the new cards**, after its eight Brawler and Mage class cards are cut; owned copies are removed and refunded.
- **Player cards** come from Series 2 at Prototype, and Side Quest sells them after each quest.
- **A class switch** puts a Player card to sleep.
- **The Universal kind** is retired.
- **The 18 kits** are to be drafted for review.

### Exact rules
In `UNIVERSAL-AND-PLAYER-CARDS.md` section 2 and `SERIES-2.md`.
- **Aura cards:** Refined +5%, Precision +7.5%, Prototype +10% with the element's extra (18 cards).
- **Opportunity cards:** +20%, +30%, +40% (3 cards).
- **Series 2** deals 63 cards. Its price and odds stay as they are.
- **Refunds:** ◆1,000 for each permanently unlocked copy of a cut card.
- **Side Quest:** that quest line's element's three Player cards, ◆1,000 each, kept for good.

### Alternatives considered
- One bonus per hit, however many openings.
- Stun only; stun, sleep and glitch.
- Reach of 3 or 6 tiles; no auras for the clone.
- A new Technician set.
- Four or five tiers.
- For the source: a new pack, rewards, the market only.
- Cutting only the Unrefined class cards; keeping owned copies.
- For the Player cards: a Player pack, Pack 1, Precision, mixed rarities, a class-rank unlock, a SHOP price.
- For a class switch: the card returning to the collection.
- Keeping the Universal kind.

### Rationale and trade-offs
Each class's Series 2 cards become its family. The Brawler and Mage stat cards give way to the opportunity cards and the auras, and the Technician's cooldown cards already were one. Series 2 grows to 63 cards with the same odds, so any one Prototype card is rare. Removing owned cards needs a careful one-time clean-up of old saves.

### Impact
When built:
- js/cards.js (`EQUIP_SERIES2`, the kinds, who may wear what, the openings);
- the save clean-up and refunds;
- js/sidequest.js (his shop);
- js/classes.js (a class switch);
- the CARDS screen;
- the card tests.

### Follow-up
- The 18 kits (being drafted).
- The refunds' timing.
- Side Quest's stock beyond the Sewers.
- The cards' looks.

### Supersedes / superseded by
- Refines "Card families by class" (2026-11-02).
- Supersedes in part "Universal and Player cards: the names and the slots" (2026-11-01) and "Universal cards as auras; the player wears Player cards only" (2026-11-02): no card is Universal now.
- Supersedes the class families' earlier non-goal of no change to the existing class cards.

## DECISION: Side Quest becomes the void walker; the subclass themes, textures and icons

- **Date:** 2026-11-02
- **Status:** Approved (scope). **Side Quest's look is implemented** in build `2026-11-02f` (Build C; its readings: `OPEN-QUESTIONS.md` §1o). The subclass themes, textures and icons are to be proposed and approved before anything changes in the game: not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code); Side Quest's look in `2026-11-02f`
- **Related feature/docs:** `SEWER-QUEST.md` ("Side Quest and the Sleeping Potion"), `UI-STYLE.md` ("The subclass themes, textures and icons"), `ART-PROCESS.md`

### Context
The owner: "he's a recycled asset from before ... he should be the void walker character ... that used to be the flux worker", and "We also need to make themes for the different species and give textures for the different species, and then icons for every different element and subclass and species." Asked, the owner said "species" and "subclass" both mean the five follower subclasses.

### Decision
- **Side Quest takes the void walker's look:** `img/evo/hauler.png`, the old flux worker's form, confirmed by the owner from a picture.
- **The five subclasses** each get a theme, a texture and an icon, and the six elements get icons.
- **They show** on the cards, on followers' backdrops, and on the enemy card (its race's icon and weaknesses).

### Exact rules
In `SEWER-QUEST.md` and `UI-STYLE.md`.

### Alternatives considered
- For the meaning of "species": the six enemy races.
- Also showing the icons in the weakness words and the CARDS screen's filters (not picked).

### Rationale and trade-offs
The subclass already decides cards and now damage, so it needs a look of its own. A third layer on follower cards risks clutter, which the mockups must settle.

### Impact
When built:
- js/cardart.js (the textures and icons);
- the card and follower CSS in game.html;
- the enemy card;
- js/sidequest.js (his sprite);
- the card-art tests.

### Follow-up
Mockups of the themes, textures and icons for the owner's approval.

### Supersedes / superseded by
None. Side Quest's earlier candidate look (the saucer design family, Nos. 661–683) is set aside.

## DECISION: The conversion apparatus and BLOOM; breeding draws the element and the class

- **Date:** 2026-11-02
- **Status:** Approved (design). **The breeding draws are implemented** in build `2026-11-02f` (Build C): the element between the parents' current elements, the class among the three. The apparatus, BLOOM and conversion: not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `CONVERSION.md` (the specification), `FOLLOWER-PROGRESSION.md` §2, `SEWER-QUEST.md`, `TUTORIAL.md` ("Follower types (revision)")

### Context
The owner: "when we create the conversion ... the breeding system will allow the offspring to be the one of the conversions that is possible with the the bonding pair that takes into account one of the parents' converted elements". Then, asked: "If the player has a toxic and a fire Greenshire follower in the sanctuary and they have an offspring there is going to be a chance for it to be a life follower offspring ... only if the purification module has been installed in the quest is completed, and the conversion apparatus has been installed".

### Decision
- **BLOOM** is a seventh element, life-giving and medical.
- **The conversion apparatus** can be installed after the purification quest. With it, a toxic + fire pair's offspring is BLOOM half the time, and a toxic follower can be converted into BLOOM.
- **An offspring's element** is a random draw between its parents' current elements.
- **An offspring's class** is a random draw among the three.

### Exact rules
In `CONVERSION.md` section 2.

### Alternatives considered
- For the name: VITAL, ELIXIR, LIFE.
- For the chance: 10%, 25%.
- For conversion: breeding only; more conversions later.
- For the draw: choosing before paying; the lead parent deciding.
- For the class: the lead parent's (today); either parent's at random.

### Rationale and trade-offs
The purification quest's reward reaches the followers: clean water makes new life. A seventh element touches every per-element table: cards, auras, Player cards, technicians, forms, art, the damage chart. That is open work (`CONVERSION.md` section 11).

### Impact
When built:
- js/breeding.js, js/elements.js and every per-element table;
- js/quests.js and an install site (js/stations.js);
- the forms (js/evolution.js), the art, the saves;
- the breeding tests.

### Follow-up
`CONVERSION.md` section 11:
- the apparatus's place, price and look;
- the conversion's terms;
- BLOOM's forms, place in the triangles, status, colour and cards;
- whether recruits come as BLOOM;
- the Sanctuary;
- "Greenshire".

### Supersedes / superseded by
- Supersedes in part the breeding rule "the lead parent's type and element" (`FOLLOWER-PROGRESSION.md` §2). It stood until the draws were built, in build `2026-11-02f`; it is now superseded in the code too.
- Supersedes in part the rule that a follower's element never changes (`TUTORIAL.md`, "Follower types (revision)"): a toxic follower can be converted into BLOOM.
- Filled in by "BLOOM and the apparatus filled in" (2026-11-02, below).

## DECISION: BLOOM and the apparatus filled in; the refunds' timing; the retired forms' row

- **Date:** 2026-11-02
- **Status:** Approved (design); not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `CONVERSION.md` section 2, `UNIVERSAL-AND-PLAYER-CARDS.md`, `SERIES-2.md`, `SEWER-QUEST.md`, `COMBAT.md` §7.8, `UI-STYLE.md`

### Context
Asked "What questions do you have?", the owner answered the open points in four prompts. Of "Greenshire": "kind of be irrelevant ... The parents type doesn't matter ... The offspring will not ... correlate to the role of the parents."

### Decision
- **BLOOM:**
  - it sits outside the element triangles;
  - its status is MEND (a hit heals the most hurt ally nearby);
  - its colour is blossom pink;
  - it gets three forms over time, one per class;
  - it comes only from breeding and conversion;
  - it gets the full card set.
- **The apparatus** is a free reward for the purification quest, beside the purifier in the Sewers.
- **A conversion** is free and keeps everything.
- **Pack 1 and Side Quest** offer BLOOM's cards once the apparatus is in.
- **Breeding** stays at the roster.
- **The cut Series 2 cards' refunds** arrive at the next run's start.
- **The retired forms** take their replacement's row when hit.

### Exact rules
In `CONVERSION.md` section 2, `UNIVERSAL-AND-PLAYER-CARDS.md` (the BLOOM row, question 14) and `COMBAT.md` §7.8.

### Alternatives considered
The alternatives passed over are listed in `CONVERSION.md` section 12. Also:
- for the refunds, a free unlock each;
- for the retired forms, no row.

### Rationale and trade-offs
BLOOM stays special (earned through the quest), supportive (MEND) and simple (no new match-ups). The cost: a seventh entry in every per-element table, and three forms and a card set to design.

### Impact
As "The conversion apparatus and BLOOM", plus Pack 1's and Series 2's tables, Side Quest's shop, and the save clean-up's refund timing.

### Follow-up
`CONVERSION.md` section 11:
- the apparatus's look;
- BLOOM's forms and an egg;
- converting an evolved toxic follower before its class's form exists;
- MEND's numbers;
- BLOOM's cards' designs;
- Series 2's BLOOM timing;
- BLOOM's texture and icon;
- the 50%'s other half.

### Supersedes / superseded by
Fills in "The conversion apparatus and BLOOM" (2026-11-02). Answers "Class cards and Player cards filled in" follow-up (the refunds' timing) and the second damage round's open question (the retired forms' row).

Confirmed in a last prompt the same day:
- a toxic + fire pair's offspring is 50% BLOOM, 25% toxic, 25% fire;
- Series 2's BLOOM cards are dealt only once the apparatus is in;
- the apparatus refuses an evolved toxic follower until its class's BLOOM form exists.

## DECISION: The next update's scope and order

- **Date:** 2026-11-02
- **Status:** Approved; all three builds implemented: A (`2026-11-02a`) and B (`2026-11-02c`) on main, C (`2026-11-02f`) on the branch waiting on the owner's word for main.
- **Branch/build:** `claude/start-game-project-HSh7Z`, from build `2026-11-01n`
- **Related feature/docs:** `NEXT-UPDATE.md`

### Context
The owner: "Can we go ahead and draft a new update that covers a good portion of the necessary updates?" The draft was approved in a prompt.

### Decision
The next update is three builds, in this order:
- **A:** the damage system.
- **B:** the class card families and Series 2 reshaped, with the save clean-up and refunds and the Universal kind retired.
- **C:** breeding's element and class draws, and Side Quest as the void walker.

Player cards, BLOOM, the new art and the cards' 3D items wait for their designs. The agent drafts the 21 new cards' names for approval before Build B.

### Exact rules
In `NEXT-UPDATE.md` and the documents it names.

### Alternatives considered
- Adding BLOOM's first slice (the apparatus, egg conversion, the breeding chance).
- Shipping the damage system alone first.
- Quick wins first.
- Plain working names for the cards, or names from the owner.

### Rationale and trade-offs
Everything in it is designed down to its numbers. The damage rules come first because the Brawler and Mage cards depend on them.

### Impact
`NEXT-UPDATE.md` lists the files, tests and risks of each build.

### Follow-up
Build A; the card names; Builds B and C.

### Supersedes / superseded by
None.

## DECISION: BLOOM's creatures: SUNDEW, the lotus lantern, the coral crab; MEND's strength

- **Date:** 2026-11-02
- **Status:** Approved (concepts in words; working names); not modelled, not implemented.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-01n` (no code)
- **Related feature/docs:** `CONVERSION.md` ("BLOOM's creatures"), `COMBAT.md` §7.4 and §7.7, `TECHNICIANS.md`

### Context
The owner: "Let's run through some design elements. No pictures, just ideas for concepts and attributes for the bloom creature." Then: "like take 75% less damage". It was settled in prompts.

### Decision
- **MEND:** every BLOOM hit heals the most hurt ally within 4 tiles by 2% of its max health. There are no other BLOOM traits.
- **The Brawler, SUNDEW:**
  - a pitcher shell (mollusk), whose barbed lip slashes;
  - its CONSUME swallows an enemy, anything but a boss, every 15 seconds;
  - it holds the catch for 5 seconds, digesting it, then spits it out;
  - while holding it, it takes 75% less damage.
- **The Mage:** a lotus lantern (elemental) whose seed-light is Elemental. SEEDFALL hurts enemies and mends allies in an area.
- **The Technician:** a coral crab (crustacean) whose claws clamp. REEF fires coral shards that grow a mending, blocking outcrop in a fight, and coral the player can climb to new, higher areas.

### Exact rules
In `CONVERSION.md`, "BLOOM's creatures".

### Alternatives considered
Listed in `CONVERSION.md` section 12 (the 2026-11-02 run through design ideas).

### Rationale and trade-offs
- SUNDEW's 75% is tied to a moment the player can see (a catch inside), not a constant wall.
- The coral crab fills the technicians' missing subclass, and adds a new way to get around (climbing), as the launcher and the drill did.
- The cost: a climbing system and new high areas on the map.

### Impact
When built:
- js/evolution.js (three forms), js/moves.js (CONSUME, SEEDFALL);
- js/techabilities.js (REEF);
- the map (climb sites, high areas);
- the art (three models), the tests.

### Follow-up
`CONVERSION.md` section 11:
- pictures, names and which form comes first;
- CONSUME's, SEEDFALL's and REEF's numbers;
- the climbing's sites and the new areas;
- the coral crab's everyday attack.

### Supersedes / superseded by
Partly superseded by "BLOOM's Mage is a little shrub" (2026-11-08): the Mage's body (a little shrub, not a lotus lantern); by "The coral crab's REEF grows rock and crystal; its name for now" (2026-11-08): REEF grows rock and crystal, not coral; and by "The coral crab's look (No. 914); Crustacean; Crushing; REEF climbs to the catwalks" (2026-11-08): its look (its climbing's reach, the catwalks alone, superseded in turn by "Connected systems: REEF climbs onto any high ground over ground the player stands on", 2026-11-08: any high ground over ground the player stands on).

## DECISION: Build A to main; the hit words beside the creature; BLINDING DUST keeps its ticks; the 21 card names

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after Build A's handoff)
- **Branch/build:**
  - Build A, `2026-11-02a` (commit 2583f5a), fast-forwarded to `main`.
  - The words, the docs and the names: build `2026-11-02b` on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `COMBAT.md` §7.8 and §7.10, `UNIVERSAL-AND-PLAYER-CARDS.md` ("The 21 new cards' names"), `NEXT-UPDATE.md` section 4, `OPEN-QUESTIONS.md`, `CHANGELOG.md` (2026-11-02 a, b)

### Context
Build A's handoff asked four questions: main or not yet; where the hit words go (they could overlap the creature's name plate, a screenshot was sent); BLINDING DUST's ticks; and the 21 card names Build B needs (the owner: "You draft, I approve").

### Decision
- **Main:** "Push to main". Build A went to main as committed.
- **The hit words:** "Move beside the creature". They sit to its right at its body's height, clear of its name plate (build `2026-11-02b`).
- **BLINDING DUST:** "Keep the ticks". The moth's special keeps its small toxic ticks; the enemy table is corrected.
- **The names:** "Approve all 21":
  - auras: BAND, SIGIL, CROWN by tier;
  - opportunity cards: PRESSURE SPUR, FAULTLINE TALON, RUPTURE FANG.

### Exact rules
- The words: `COMBAT.md` §7.10, "The words on screen".
- The names: `UNIVERSAL-AND-PLAYER-CARDS.md`.

### Alternatives considered
- The words: keep them over the hit's number (as built in `a`).
- BLINDING DUST: remove the ticks, as the enemy table had said ("no damage").
- The names: approve with changes, or redraft.

### Rationale and trade-offs
- Beside the creature the words never cover its name or level.
- Kept ticks leave the moth's special as it played before the damage system.

### Impact
- js/damage.js (`_dmgWords`) and js/drops.js (a text's pixel offset, `dx`).
- tests/damage.js checks the placement.
- Build B can start.

### Follow-up
Build B (`NEXT-UPDATE.md`), using these names.

### Supersedes / superseded by
Supersedes the enemy table's "BLINDING DUST: no damage" (`COMBAT.md` §7.8, 2026-11-02).

## DECISION: Build b to main; Build B starts

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after build b's handoff)
- **Branch/build:**
  - Build `2026-11-02b` (commit e43e599), fast-forwarded to `main`.
  - Build B: build `2026-11-02c` on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `NEXT-UPDATE.md` (Build B), `UNIVERSAL-AND-PLAYER-CARDS.md`, `SERIES-2.md`, `CHANGELOG.md` (2026-11-02 b, c)

### Context
Build b's handoff asked whether b goes to main, and whether Build B (the class card families, Series 2 reshaped) starts now that its 21 names were approved.

### Decision
- **Main:** "Push b to main". Build b went to main as committed (e43e599).
- **Build B:** "Start Build B". It was built as designed in `UNIVERSAL-AND-PLAYER-CARDS.md` section 2 and `NEXT-UPDATE.md`.

### Exact rules
Unchanged: the design's own documents. The readings Build B took where the design did not say are listed for the owner in `OPEN-QUESTIONS.md` §1m; none is an approved decision until the owner says so.

### Alternatives considered
- Keep b on the branch until Build B is ready.
- Hold Build B for more design.

### Rationale and trade-offs
b changed only the hit words' place and the docs, and its tests passed (one known flaky check aside).

### Impact
Build B's code, tests and docs (`CHANGELOG.md`, 2026-11-02 c).

### Follow-up
- The owner's answers on Build B: main or not yet; the Prototype aura's 5% chance; the rings' look; the readings.
- Then Build C.

### Supersedes / superseded by
None.

## DECISION: Build B to main; the CROWN's chance 10%; an aura stays in its room; two auras of one element both count

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after Build B's handoff)
- **Branch/build:**
  - Build B, `2026-11-02c` (commit 2fc7518), fast-forwarded to `main`.
  - The answers: build `2026-11-02d` on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` (section 2, Mage cards: auras), `UI-STYLE.md` ("The Mage auras in the world"), `OPEN-QUESTIONS.md` §1m, `CHANGELOG.md` (2026-11-02 c, d)

### Context
Build B's handoff asked four things: main or not yet; the CROWN's status chance (built at the design's first guess, 5%); the rings' look (a screenshot was sent: the rings crossed walls into the corridor and the next rooms); and whether two different auras of one element on one Mage both count.

### Decision
- **Main:** "Push to main". Build B went to main as committed.
- **The CROWN's chance:** "Raise to 10%".
- **The look:** "It shouldn't be displayed or affected in other rooms." An aura reaches only units in its Mage's room, and its ring is drawn only inside that room.
- **Two auras of one element:** "Both count" (as built).

### Exact rules
`UNIVERSAL-AND-PLAYER-CARDS.md` section 2:
- the reach is 4 tiles, in the Mage's own room;
- the CROWN's extra is at 10%.

### Alternatives considered
- The chance: keep 5%, or lower it to 3%.
- The look: as it was, stronger, or fainter.
- Two auras of one element: only the stronger one counts.

### Rationale and trade-offs
- An aura that reached through walls, and a ring drawn over other rooms, read as wrong in the facility's rooms.
- A room is the game's own unit of space (`facilityRoomAt`), so a wall now stops an aura.

### Impact
- js/cards.js: `EQUIP_AURAS` (the six CROWNs' `status`), `_equipAuraTick` (the room), `equipAuraDraw` (the ring clipped to the room), and the card words ("WITHIN 4 TILES IN ITS ROOM").
- tests/classcards.js: the units stand in one room, plus checks of a wall stopping an aura and of the ring's clip.
- The Bible.

### Follow-up
Build `d` on main once the owner says so; then Build C.

### Supersedes / superseded by
Supersedes the 5% first guess and the reach without walls (Build B, `2026-11-02c`).

### Addendum (2026-11-02, build `2026-11-02e`)
On build d's screenshot the ring, clipped to its room, still crossed the room's front wall blocks. The owner: "It shouldn't show up on the walls either." The ring is now drawn on the floor of the Mage's room, tile by tile, so the walls and units in front cover it (`UI-STYLE.md`, "The Mage auras in the world").

## DECISION: Builds d and e to main; the following update approved; Build C next; the STORMCALLER Player card renamed

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after build e's handoff and the following update's draft)
- **Branch/build:** builds `2026-11-02d` and `e` and the draft's commit (55309c0) fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWING-UPDATE.md`, `NEXT-UPDATE.md` (Build C), `UNIVERSAL-AND-PLAYER-CARDS.md` (the Player cards' table), `PLAYER-CLASSES.md` §2.2

### Context
The owner asked for "a new update that covers a good portion of the necessary updates". The draft (`FOLLOWING-UPDATE.md`) came from a sweep of every designed-but-not-built, proposed and open item in `docs/`. The sweep found STORMCALLER used twice: an electric Player card role and a planned player class.

### Decision
- **Main:** "Push d and e to main".
- **The following update:** "Approve as drafted":
  - Part 1, the Player cards (the 18 kits drafted for approval first);
  - Part 2, the species, element and race looks (mockups first);
  - Part 3, the class-card 3D items (one piece first);
  - Part 4, the squad setter for signature moves.

  BLOOM stays for the update after.
- **Next:** "Build C first" (the current update's last build).
- **STORMCALLER:** "Rename the Player card". The planned class keeps the name; the agent drafts a new name for the electric Technomancer role, with the kits.

### Alternatives considered
- Not yet to main.
- BLOOM's drafts inside this update.
- The kits drafted before Build C.
- Renaming the planned class, or calling the two the same idea.

### Impact
- `FOLLOWING-UPDATE.md` is approved, not started.
- `UNIVERSAL-AND-PLAYER-CARDS.md` marks the electric Technomancer role "to be renamed".

### Follow-up
1. Build C. *(Implemented in build `2026-11-02f`; on main since the owner's "Push to main", below; its readings are in `OPEN-QUESTIONS.md` §1o.)*
2. Then the following update's Part 1 gate: the 18 kits and the new role name, for approval.

### Supersedes / superseded by
None.

## DECISION: Build C to main; Side Quest's dialogue picture kept; the install hint names him

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after Build C's handoff)
- **Branch/build:** Build C (`2026-11-02f`, commit 80c323d) and the answers' docs (ce2ff75) fast-forwarded to `main`; the hint's words in build `2026-11-02g`, on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `NEXT-UPDATE.md` (Build C), `SEWER-QUEST.md` ("Side Quest and the Sleeping Potion"), `OPEN-QUESTIONS.md` §1n, §1o

### Context
Build C drew Side Quest as the void walker and showed the same sheet in the dialogue box, a reading the design did not name. The install step's hint still called him "THE DRONE".

### Decision
- **Main:** "Push to main" (Build C and ce2ff75).
- **His picture in the dialogue box:** "Keep as built": the void walker's sheet, facing you, the whole of him in the square.
- **The install step's hint:** "Say SIDE QUEST". It reads "SIDE QUEST, ON THE MAINTENANCE PLATFORM OFF THE NORTH LEDGE, SELLS A SLEEPING POTION." (js/quests.js).

### Alternatives considered
- Not yet to main.
- A bigger picture, his saucer body filling the square with his legs cut off.
- Keeping "THE DRONE" (the archive calls him a robot drone).

### Impact
- js/quests.js (the hint), tests/sidequest.js (its check).
- `OPEN-QUESTIONS.md` §1n and §1o marked answered.

### Follow-up
The following update's Part 1 gate: the 18 Player card kits and the electric Technomancer role's new name, drafted for approval. *(Drafted and approved the same day: below.)*

### Supersedes / superseded by
None.

## DECISION: The 18 Player card kits; ARC WARDEN; the player's hits take the role's element; g to main

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after the kits' draft). Designed, not implemented: the kits are built in the following update's Part 1.
- **Branch/build:** drafted in docs commit 69b3a70; build `2026-11-02g` (107a8f9) and the draft fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` section 2 ("The 18 kits"), `COMBAT.md` §7.9, `FOLLOWING-UPDATE.md` (gate 1), `PLAYER-CLASSES.md` §2.2

### Context
The owner asked for a draft of all 18 kits to review. The draft worked from the approved names and themes and the game's existing numbers. A research pass of the code found five themes that need things the game does not have:
- no sentries of the Technomancer's own;
- no lamp beam;
- no charged shot;
- no pull toward the player;
- followers that no longer fall for good.

The draft read each one in existing terms and said so.

### Decision
- **The 18 kits:** "Approve as drafted". The rules for all 18:
  - each role works on its class's own attacks;
  - a status lands on every hit, at Pack 1's Precision numbers;
  - one card is worn at a time, it needs its class, and it sleeps after a switch.

  CRYO MARKSMAN's slower fire, marked optional, is in as drafted.
- **The player's hits** (`COMBAT.md` §7.9): "The role's element". The class's hits take the role's element for the triangle only, and no elemental part is added.
- **The electric Technomancer role:** "ARC WARDEN" (the planned class keeps STORMCALLER).
- **Main:** "Push to main" (build g and the draft).

### Alternatives considered
- For the hits: no change to their element; a half-elemental split like a follower's (it needs a SP.ATK the player does not have).
- For the name: SURGE ENGINEER, LAMPLIGHTER.
- Reviewing the doc before approving.

### Impact
When built (Part 1):
- js/cards.js (the 18 cards, the kind's rules, the deal);
- the classes' attacks: js/input.js (the gun), js/technomancer.js, js/mutator.js, js/serum.js, js/clone.js, js/stations.js (the sentries, the relays), js/facilitytutorial.js (the lamp);
- js/sidequest.js (the shop);
- the roster and CARDS screens.

### Follow-up
Part 1's build, in the order `FOLLOWING-UPDATE.md` gives.

### Supersedes / superseded by
- Fills in "Class cards and Player cards filled in" (2026-11-02): the kits were the open part.

## DECISION: Part 1a's readings confirmed; build h to main

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after build `2026-11-02h`). Implemented and tested in build `2026-11-02h`.
- **Branch/build:** build `2026-11-02h` (commit 8a770d8) and the answers' docs before it (272183c) fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` section 9 ("Part 1a"), `OPEN-QUESTIONS.md` §1p, `FOLLOWING-UPDATE.md` Part 1, `CHANGELOG.md` (h)

### Context
Part 1a built the Player card rules and the Gunslinger's six roles, as approved ("Approve as drafted"). Where the kits did not say, readings were taken and put to the owner (`OPEN-QUESTIONS.md` §1p). Three of them shape the rest of Part 1.

### Decision
- **"One at a time", with two slots:** "One per class". The two slots never hold two roles of one class. A role for each of two classes can be worn; the one for the class you are is awake, the other asleep.
- **CRYO MARKSMAN's "20% slower":** "Rate × 0.8". The guns fire 20% fewer shots a second: the wait between shots is divided by 0.8 (the service gun 45 → 56 frames, the machine gun 11 → 14, the laser 28 → 35).
- **When Series 2 deals the Player cards:** "All 18 together". Series 2 deals them from Part 1d, with Side Quest's sale of the Sewers' three (45 → 63 cards). Until then only `?cards=all` has them.
- **Main:** "Push to main".

### Alternatives considered
- One Player card in the two slots at all.
- The wait between shots × 1.2 (45 → 54 frames).
- Series 2 dealing each class's six as it is built (the odds changing three times).

### Impact
None beyond build `2026-11-02h`: it was built this way. Parts 1b and 1c follow the same rules; Part 1d adds "player" to Series 2's kinds.

## DECISION: Part 1b's relays by distance; SWAP on tablets and desktops for now; build i to main

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after build `2026-11-02i`). Implemented and tested in build `2026-11-02i`.
- **Branch/build:** build `2026-11-02i` (commit 3b875f2) and the answers' docs before it (8dcec34) fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` section 9 ("Part 1b"), `OPEN-QUESTIONS.md` §1q, `UI-STYLE.md` (the SWAP row), `CHANGELOG.md` (i)

### Context
Part 1b built the Technomancer's six roles as approved. Two readings shaped how they play and were put to the owner.

### Decision
- **SMOG ENGINEER and CRYO TECH:** "Distance alone". An online relay weakens or slows every creature within 3 tiles of it, through walls, as the sleeping potion's area does.
- **GRAVITY ENGINEER's SWAP:** "Tablet/desktop only for now". It is a row on a squad member's card. A phone gets SWAP when it gets that card.
- **Main:** "Push to main".

### Alternatives considered
- The relays' area kept to the relay's own room, as the Mage auras are.
- A way to SWAP on a phone now, in its squad controls.

### Impact
None beyond build `2026-11-02i`: it was built this way.

## DECISION: The fire and electric followers' attacks redesigned (the follower combat brief)

- **Date:** 2026-11-02
- **Status:** Approved by the owner, in the brief "CONDUIT — FOLLOWER COMBAT REDESIGN · Fire & Electric Follower Attack Implementation Brief" ("Design approval date: November 2, 2026"). **Designed**, not implemented. Phase 1, the audit, is finished; the conflicts it found wait on the owner's answers.
- **Branch/build:** written on `claude/start-game-project-HSh7Z` against build `2026-11-02j`.
- **Related feature/docs:** `FOLLOWER-COMBAT-REDESIGN.md` (the spec: the approved design, the audit, the conflicts, the provisional values), `COMBAT.md` §7, `OPEN-QUESTIONS.md` §5 (Quill Burst's numbers, superseded)

### Context
The owner: "We are refining the combat identities, main attacks, and alternate attacks of five existing followers. The goal is to make each creature mechanically distinctive." It is not a general combat overhaul.

### Decision
Five followers get new or reshaped attacks. The sixth, HOVER SHELL, and its KINETIC LAUNCHER stay exactly as they are.

### Exact rules
- **QUILLSTONE:** its main attack is kept. QUILL BURST becomes exactly five quills, launched at once in a forward fan. Each stops at its first enemy: no piercing, explosion or splash. FIRE BOMBS stays selectable.
- **EMBER HOOD:** FIREBALL is its main attack. HEXFIRE is a projectile that leaves a stationary burning circle, which never grows or moves.
- **THERMITE BURROWER:**
  - BURROW STRIKE is its main attack: it dives, travels underground and erupts beneath the target.
  - FAULTLINE: the player freely draws a path; the Burrower follows it underground, and molten spikes erupt along it.
- **STATIC ORB:** SONIC ROLL ("already exists") is kept. PINBALL is an automatic ricochet to the nearest unhit enemy, with no fixed count; each enemy is hit once, and it ends cleanly.
- **THUNDERHEAD:** CHAIN LIGHTNING is its main attack, a conduction that depends on the distance between enemies. STATIC VORTEX is a stationary pull that deals continuous electric damage.
- **The damage system stays as it is:** no parallel damage calculation, and no balance numbers invented to finish the work. The fan's angle, range, cooldowns and multipliers are all open.

### Alternatives considered
The brief rejected:
- HEXFIRE as a seeking projectile, or as an expanding or moving hazard;
- FAULTLINE as a straight drag-to-aim line, a directional charge, or taps on separate waypoints;
- a chain of fixed length that ignores the spacing;
- rebuilding SONIC ROLL.

### Rationale and trade-offs
Each attack should reflect the creature's physical design, its element and its role (the brief, section 1).

### Impact
Nothing is built yet. The audit found 15 places where the brief and the code do not meet cleanly (`FOLLOWER-COMBAT-REDESIGN.md` §11.1); among them, no move named SONIC ROLL exists in the code. Implementation waits on the owner's answers.

### Follow-up
The owner's answers to §11.1, then the brief's Phases 2 to 5 (build, tests, docs and UI, final report).

### Supersedes / superseded by
Supersedes Quill Burst's earlier rules (`OPEN-QUESTIONS.md` §5): one volley with a hit chance and a splash becomes five quills that each stop at their first enemy. Its numbers are open again.

## DECISION: Build j to main; the redesign's answers: SONIC ROLL is STATIC RUSH, CHAIN LIGHTNING is the Thunderhead's shot, both buttons for the Thermite Burrower

- **Date:** 2026-11-02
- **Status:** Approved (in a prompt, after build `2026-11-02j` and the redesign's audit). Build j: implemented and tested. The redesign's answers: **Designed**, not built yet.
- **Branch/build:** build `2026-11-02j` (commit 4f6a965), with the answers' docs before it (d716c0f) and the audit after it (54bb23b), fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWER-COMBAT-REDESIGN.md` §11.1 (items 1, 2, 3 and 7), `UNIVERSAL-AND-PLAYER-CARDS.md` section 9 ("Part 1c"), `CHANGELOG.md` (j)

### Context
Build j finished the Mutator's six Player cards. The redesign's audit found 15 conflicts between the brief and the code. The three with the most effect on play were put to the owner, with main.

### Decision
- **Main:** "Push to main".
- **STATIC ORB's SONIC ROLL:** "STATIC RUSH". STATIC RUSH is renamed SONIC ROLL and otherwise kept as it is. PINBALL is a second move, picked on the INFO tab as FIRE BOMBS is.
- **THUNDERHEAD's CHAIN LIGHTNING:** "Its everyday shot". Every shot conducts on from the enemy it hits, by distance, with no fixed cap. STATIC VORTEX becomes its move. ARC VOLLEY leaves the Thunderhead; the retired Reaver keeps it.
- **THERMITE BURROWER's FAULTLINE:** "Keep both buttons". The evolved Burrower keeps the THERMITE DRILL and gets FAULTLINE beside it: a second ability chip on its squad card (new UI). A fire technician egg keeps the drill alone.
- **The other points of §11.1:** the recommendations stand. The owner was told they would be followed unless said otherwise.

### Alternatives considered
- SONIC ROLL as the Static Orb's everyday hit, with PINBALL in STATIC RUSH's place.
- ARC VOLLEY renamed CHAIN LIGHTNING and uncapped, STATIC VORTEX a second move, the everyday shot kept plain.
- FAULTLINE in the drill's place on the Burrower's one chip, the rubble still drilled from its ring (the recommendation, not taken).

### Impact
The redesign is built on these answers. New: a technician with two abilities, each with its own chip.

## DECISION: Build 2026-11-03a to main

- **Date:** 2026-11-06
- **Status:** Approved (in a prompt, after build `2026-11-03a`). Build `2026-11-03a`: implemented and tested; not playtested.
- **Branch/build:** build `2026-11-03a` (commit 8c2d260), with the redesign's answers' docs before it (8cac916), fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWER-COMBAT-REDESIGN.md`, `OPEN-QUESTIONS.md` §1s, `CHANGELOG.md` (2026-11-03 a)

### Context
Build `2026-11-03a` built four of the brief's five followers (QUILLSTONE, EMBER HOOD, STATIC ORB, THUNDERHEAD), with the HOVER SHELL and its KINETIC LAUNCHER untouched. The owner was asked whether it should go to main.

### Decision
- **Main:** "Push to main".
- The readings the build took (`OPEN-QUESTIONS.md` §1s) were not asked about separately: they stand as readings, the owner's to confirm or change.

### Impact
None beyond build `2026-11-03a`. The THERMITE BURROWER followed in build `2026-11-06a`, on the branch.

## DECISION: Build 2026-11-06a to main

- **Date:** 2026-11-06
- **Status:** Approved (in a prompt, after build `2026-11-06a`). Build `2026-11-06a`: implemented and tested; not playtested; FAULTLINE not yet drawn with a finger on an iPad.
- **Branch/build:** build `2026-11-06a` (commit 117de08) and its full run's docs (1ae3e47), fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWER-COMBAT-REDESIGN.md`, `OPEN-QUESTIONS.md` §1t (the readings) and §2 (the perf budget), `CHANGELOG.md` (2026-11-06 a)

### Context
Build `2026-11-06a` built the THERMITE BURROWER, the last of the brief's five followers. The full run passed 87 of 88 suites. The one failure, tests/perf.js's frame budget, fails at random on build `2026-11-03a`'s code too. The owner was asked whether it should go to main, and told it was not playtested and FAULTLINE had not been drawn on an iPad.

### Decision
- **Main:** "Push to main".
- The readings the build took (`OPEN-QUESTIONS.md` §1t) and the perf budget's note (§2) were not asked about: they stand, the owner's to confirm or change.

### Impact
None beyond build `2026-11-06a`. All five of the redesign brief's followers are on main. Still to come: the checks by hand (`FOLLOWER-COMBAT-REDESIGN.md` §10), the balance values (§11.2), and the owner's word on the readings (`OPEN-QUESTIONS.md` §1s, §1t).

## DECISION: The next development phase registered as a future update; stealth removed; the Ice Technician freezes water into bridges; the Toxic Queen within an ice bridge's reach

- **Date:** 2026-11-06
- **Status:** Approved (in a prompt). **Designed** direction only: nothing is built.
- **Branch/build:** on `claude/start-game-project-HSh7Z` after build `2026-11-06a`. The roadmap came to main in PR #19 (90d4904) and was merged into the branch.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` (§6, §12.3, §14, §15), `FLUX-MOVEMENT.md`, `TECHNICIANS.md`, `SEWER-QUEST.md`, `FOLLOWING-UPDATE.md` §5, `PLAYER-CLASSES.md` §3.2, `OPEN-QUESTIONS.md`

### Context
The owner's revised roadmap for the next development phase, `NEXT-PHASE-ROADMAP.md`: Flux object movement first, then tactical validation, the followers' abilities and Ultimates, the sewer redesign, and the sewer's stealth and Toxic Queen. The owner, 2026-11-06: "Check out the new development documentation on GitHub. It includes some things that I'm willing to take out of there, like stealth. We don't need to add stealth to the game. And I would like to make it to where the ICE technician's utility ability is the ability to freeze water. And make bridges to cross across the water. And we need to make it to where the queen is in a spot where the player can create an ice bridge to maneuver themselves over closer to the queen. And do extensive work to understand the flux technician's new mechanic. And let's get this registered to be a future update."

### Decision
- **Stealth is removed** from the plan: no stealth route in the Sewers and no stealth system. The roadmap's stealth sections stay as history, marked removed (§6.1, §6.2).
- **The Ice Technician's utility freezes water, making bridges to cross it.**
- **The Toxic Queen sits where the player can build an ice bridge to get closer to her.**
- **The Flux object-movement mechanic is studied against the code** (`FLUX-MOVEMENT.md`).
- **The roadmap, so amended, is registered as a future update.** It is not started.

### Exact rules
Only the four points above. Everything else is open (`OPEN-QUESTIONS.md`): among it, the ice utility's name and numbers, what becomes of FROST PATCH, who may cross an ice bridge, where in the Nest the Queen goes, whether the bridge is the only way to her, whether the Rogue's planned stealth goes too, and the future update's place among the planned updates.

### Alternatives considered
None were put to the owner.

### Rationale and trade-offs
The owner's words. The ice bridges were foreseen when FROST PATCH was built ("you can [cross] the sewer with the ice bridges", `TECHNICIANS.md`), and the roadmap already keeps bridge-making away from Flux ("Flux does not create bridges").

### Impact
Docs only. Recorded in the roadmap and the documents above; the comparison of the roadmap's follower section with the built code is its §15.

### Follow-up
The owner's answers to the open questions; then the update's own approvals, in the order the roadmap sets.

### Supersedes / superseded by
Supersedes the roadmap's stealth route and its Toxic Decoy integration (§6.1, §6.2), and the following update's "Ice bridges: a design" (`FOLLOWING-UPDATE.md` §5).

## DECISION: The future update's docs to main; the second finger fixed now (build 2026-11-06b)

- **Date:** 2026-11-06
- **Status:** Approved (two answers in one prompt). The docs: on main. Build `2026-11-06b`: implemented and tested with synthetic touch events; not tried with a finger on an iPad or a phone.
- **Branch/build:** the docs (commit 3a9abb1) fast-forwarded to `main`; build `2026-11-06b` on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md`, `FLUX-MOVEMENT.md` §6.6, `OPEN-QUESTIONS.md` §1t (item 12), `FOLLOWER-COMBAT-REDESIGN.md` §9 and §10, `CHANGELOG.md` (2026-11-06 b)

### Context
After the future update was registered (the entry above), the owner was asked two things. First, whether its docs should go to main ("Docs only, nothing in the game changes"). Second, what to do about a problem found while studying the input for the Flux tool, in the build already on main and not yet tried on a device: "if a second finger touches the screen while you're drawing a FAULTLINE path, the stroke restarts from that finger, and lifting the other finger can make your character walk. Fix it now in a small build (only the finger that started the stroke is followed), or wait until you've tried it on an iPad?"

### Decision
- **The docs:** "Push to main".
- **The second finger:** "Fix it now".

### Alternatives considered
- The docs: keep them on the branch.
- The second finger: "Wait, I'll test it" (on an iPad first).

### Impact
Build `2026-11-06b`, in js/input.js only: while an aim's press is held, another finger is ignored, its moves and its lift, until it lifts; outside an aim, touch is as it was (`FOLLOWER-COMBAT-REDESIGN.md` §9). A synthetic-touch check confirmed the problem before the fix and passes after it (§10).

## DECISION: Build 2026-11-06b to main

- **Date:** 2026-11-06
- **Status:** Approved (in a prompt, after build `2026-11-06b`). Build `2026-11-06b`: implemented and tested with synthetic touch events; not tried with a finger on an iPad or a phone.
- **Branch/build:** build `2026-11-06b` (commit 5289362) and its full run's docs (97d53c3), fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWER-COMBAT-REDESIGN.md` §9 and §10, `OPEN-QUESTIONS.md` §1t (item 12), `CHANGELOG.md` (2026-11-06 b)

### Context
Build `2026-11-06b` fixed the second finger: while an aim's press is held, another finger is ignored until it lifts. The full run passed 88 of 88 suites. The owner was asked whether it should go to main, and told it was tested with simulated touches in a headless browser, not with a real finger on an iPad.

### Decision
- **Main:** "Push to main".

### Alternatives considered
Keep it on the branch until it had been tried on an iPad.

### Impact
None beyond build `2026-11-06b`. Still to come: drawing FAULTLINE with a finger on an iPad and a phone (`FOLLOWER-COMBAT-REDESIGN.md` §10, "Played by a person").

## DECISION: Build 2026-11-06c to main; the market's shelf keeps the Player cards as built

- **Date:** 2026-11-06
- **Status:** Approved (two answers in one prompt, after build `2026-11-06c`). Build `2026-11-06c`: implemented and tested; not playtested.
- **Branch/build:** build `2026-11-06c` (commit 50baa5c), its full run's docs (ec182a8) and the record of build `2026-11-06b` going to main (b0eb0a4), fast-forwarded to `main`; on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `UNIVERSAL-AND-PLAYER-CARDS.md` section 9 ("Part 1d"), `OPEN-QUESTIONS.md` §1u, `FOLLOWING-UPDATE.md` Part 1, `SERIES-2.md`, `SEWER-QUEST.md`, `CHANGELOG.md` (2026-11-06 c)

### Context
Build `2026-11-06c` built the following update's Part 1d, as approved on 2026-11-02: Series 2 deals the eighteen Player cards at Prototype, and Side Quest sells the Sewers' three toxic roles after the purification, ◆1,000 each, kept for good. The full run passed 88 of 88 suites. One consequence of rules already set was put to the owner: the market's shelf sells what an open pack deals, so it can offer a Player card at a Prototype card's ◇350 or ◆350, kept for good, which is cheaper than Side Quest's ◆1,000.

### Decision
- **Main:** "Push to main".
- **The shelf:** "Keep as built". A Player card can be on the market's shelf at a Prototype card's value.

### Alternatives considered
- Main: keep the build on the branch until it had been tried.
- The shelf: keep Player cards off it; or price them there at ◆1,000, as Side Quest does.

### Impact
None beyond build `2026-11-06c`: it was built this way. All of the following update's Part 1 is on main. Part 1d's other readings (`OPEN-QUESTIONS.md` §1u) stand as built, the owner's to confirm or change. Next in the following update: Part 2, which waits on gate 2 (the mockups).

## DECISION: Part 2's gate-2 mockups, the first round of answers

- **Date:** 2026-11-06
- **Status:** In progress. One look is approved (the enemy row's short words). Two are rejected as drawn (the crustacean background, the line icon style). The rest is not yet answered. Nothing is built.
- **Branch/build:** mockups at commit d1fb585 on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3 ("Side Quest's look, and the subclass art"), `ART-PROCESS.md`

### Context
The owner asked: "Draft the Part 2 mockups". Drafted:
- the five species themes, in writing;
- one piece of each family, drawn in the real game page and put on the design canvas "Conduit 3D card concepts":
  - the crustacean texture on a card, and as a third layer of large plates on a follower's backdrop;
  - the crab, fire and ant icons in the dock's line style;
  - the enemy card's race icon and its WEAK and RESISTS row.

Four questions were asked.

### Decision
The owner's answers, verbatim:
- **The themes:** "I don't like crustaceans background,". The crustacean texture as drawn is rejected. The other four themes were not answered.
- **The layering on a follower:** "Smaller texture". The species layer is to be smaller than the large plates drawn.
- **The icon style:** "Another style, Japanese rpg style". The line style is rejected for the icons.
- **The enemy row's words:** "Short words (Recommended)". SLASH, PIERCE, SHOT, CRUSH, QUAKE, ELEM: approved.

### Alternatives considered
- Themes: approve all five as written; keep only the crustacean; new colours.
- Layering: keep as drawn; stronger; fainter.
- Icons: the line style; filled shapes; thicker lines.
- Words: the full words; weaknesses only.

### Impact
- The crustacean texture is to be redrawn: smaller on a follower, and changed where the owner says. What is disliked is asked first.
- **The icons wait on a reference.** "Japanese rpg style" names a family of looks, not one. `ART-PROCESS.md` asks for a reference (a game and which part of it) before a new style is drawn.
- The enemy row keeps its short words. Its race icon waits on the icon style.
- Nothing is built until gate 2 is approved.

## DECISION: Part 2's gate-2 mockups, the second and third rounds

- **Date:** 2026-11-06
- **Status:** In progress. Approved so far: the enemy row's short words, and the four other themes as written. Round 3 (below) is drawn and waits on the owner. Nothing is built.
- **Branch/build:** mockups on `claude/start-game-project-HSh7Z` (the commit after 90b809b); the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, `ART-PROCESS.md`, the entry before this one

### Context
After the first round's answers, three questions were asked:
- what to change in the crustacean background besides its size;
- which game the Japanese RPG icons should follow;
- whether the other four themes stand.

Then round 2 was drawn:
- the crustacean texture as a bumpy shell crust;
- sticker icons after Persona 5.

The owner interrupted it while it was being shown.

### Decision
The owner's words, verbatim:
- **The crustacean background:** "Bumpy shell crust". A crab shell's knobbly surface replaces the carapace plates, drawn small.
- **The icon reference:** "Persona 5", then, on seeing it: "I do not like the direction of the icons. Just make it like Super Smash Bros. Actually." The icons follow Super Smash Bros.' series symbols, read as flat one-colour emblems. They are our own drawings, not that game's symbols.
- **The other four themes:** "They stand". They are approved as written, to be drawn one at a time after the crustacean.
- **The crust:** "The design needs to be fainter". On a card and on a follower; on a follower it stays at half its size (from "Smaller texture").

### Alternatives considered
- The crustacean: the same plates, smaller; a lobster tail's segmented bands.
- The icons: Final Fantasy's menus, Dragon Quest, SNES pixel art.
- The other themes: hold them until the crustacean is right; rethink them.

### Impact
- **Round 3** is drawn and on the design canvas:
  - the crust faint: on a card's face, and on a follower at half size and 38%;
  - the crab, the flame and the ant as flat one-colour emblems.
- Still waiting on the owner's yes or correction. After a yes, the rest is drawn one family at a time: the other four textures, fourteen icons, BLOOM's when it comes.
- The round-2 sticker icons were never committed. They are described in `UI-STYLE.md` as the record.

## DECISION: Part 2's gate 2: the crustacean look and the emblem style approved

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 stays open until the rest is drawn and approved.
- **Branch/build:** mockups at commit 423b270 on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the two entries before this one

### Context
Round 3 of the gate-2 mockups was put to the owner:
- the crustacean's bumpy shell crust, faint, at half size on followers;
- the crab, flame and ant as flat one-colour emblems after Super Smash Bros.' series symbols.

### Decision
- **The crustacean texture:** "Approve as drawn". The other four species' textures are drawn next, one at a time.
- **The icon style:** "Yes, this style". The other fourteen icons (four species, five elements, five races) are drawn as flat emblems, a set at a time, each set for the owner's yes.

### Alternatives considered
- The crust: fainter still, or a little stronger.
- The icons: simpler, chunkier silhouettes; each emblem in a round badge.

### Impact
- Approved for gate 2 so far:
  - the crustacean texture and its place on cards and followers;
  - the icon style;
  - the enemy row's short words;
  - the four other themes as written.
- Next: the mollusk texture (NACRE), and the four species emblems.
- Nothing is built until gate 2 closes.

## DECISION: Part 2's gate 2: the mollusk becomes a pearly sheen

- **Date:** 2026-11-06
- **Status:** The direction is chosen. The drawing waits on the owner's yes, with the four other species emblems. Nothing is built.
- **Branch/build:** mockups on `claude/start-game-project-HSh7Z` (the commit after ac82864); the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the entries before this one

### Context
After the crustacean was approved, the mollusk texture was drawn as the theme was written (spiral whorls and growth lines). It came out as little coiled shells with ribs over fine wavy nacre lines. The owner stopped it.

### Decision
- The owner, verbatim: "I'm not big on it". Asked which part and which way: "Mollusk: pearly sheen".
- The mollusk texture drops the shells. It becomes a soft mother-of-pearl shimmer with fine growth lines, faint like the crust.
- NACRE's colour, and the theme's name, are unchanged.

### Alternatives considered
- Octopus suckers (rows of sucker rings along curling arms).
- Cone-shell zigzags.
- Changing the four new emblems instead of the texture.

### Impact
- The pearly sheen is drawn and on the design canvas, on NACRE PEARL and on VOIDSTAR and HAMMER SLUG. On a follower it is laid once, at its own size.
- It waits on the owner's yes, together with the four other species emblems (snail shell, crystal cluster, drone, jellyfish).
- The first try was never committed. It is described in `UI-STYLE.md` as the record.

## DECISION: Part 2's gate 2: the mollusk's pearly sheen and the species emblems approved

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 stays open for the rest.
- **Branch/build:** mockups at commit 3a4d3f8 on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the entries before this one

### Context
Two pieces were put to the owner:
- the mollusk texture as a pearly sheen, on NACRE PEARL and behind VOIDSTAR and HAMMER SLUG;
- the four other species emblems (snail shell, crystal prisms, drone, jellyfish).

### Decision
- **The mollusk texture:** "Approve as drawn".
- **The four species emblems:** "Approve all four". The species set of five is complete.

### Alternatives considered
- The sheen: fainter, or more pearly colour.
- The emblems: change some, or simpler shapes.

### Impact
- Approved for gate 2 so far:
  - the crustacean and mollusk textures;
  - the five species emblems;
  - the flame and ant emblems (with the style);
  - the enemy row's short words;
  - the three other themes as written.
- Next, each for a yes: the elemental texture (PRISM WHITE), and the element emblems (toxic, electric, ice, flux, core).
- After those: the drone and jelly textures, the five other race emblems, BLOOM's when it comes.
- Nothing is built until gate 2 closes.

## DECISION: Part 2's gate 2: the element emblems approved; the elemental texture becomes storm clouds

- **Date:** 2026-11-06
- **Status:** The element emblems are approved (designed, not built). The storm clouds are drawn and wait on the owner's yes.
- **Branch/build:** mockups on `claude/start-game-project-HSh7Z` (the commit after 1b764a5); the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the entries before this one

### Context
Two pieces were put to the owner:
- the elemental texture as written in the theme, crystal growth (clusters of prisms, rising motes);
- the five other element emblems (toxic bubbles, electric bolt, ice snowflake, flux vortex, core hexagon cell).

### Decision
- **The element emblems:** "Approve all five". The element set of six is complete.
- **The elemental texture:** "New cloud texture is puffy and stormy no repreating icons". This replaces the theme's written motif (crystal growth) with storm clouds:
  - puffy and stormy;
  - continuous, with no repeated motif.
- Unchanged, as they were not addressed:
  - the theme's colour and name (PRISM WHITE);
  - its rule that a follower shows it in its element's colour.

### Alternatives considered
- The crystals: fainter; prism white on followers too.

### Impact
- The storm clouds are drawn and on the design canvas, on FOCUSING PRISM and behind FROST MAW and THUNDERHEAD. On a follower they are laid once, at their own size.
- They wait on the owner's yes.
- The crystal clusters (commit 1b764a5) are superseded and kept in git as the record.

## DECISION: Part 2's gate 2: the elemental's storm clouds approved

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 stays open for the drone and jelly textures and the five other race emblems.
- **Branch/build:** mockups at commit f2eda48 on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the entry before this one

### Context
The elemental texture was redrawn as storm clouds at the owner's direction. It was shown:
- on FOCUSING PRISM, in prism white;
- behind FROST MAW and THUNDERHEAD, in each follower's element colour.

### Decision
- "Approve as drawn".

### Alternatives considered
- More stormy (darker, heavier).
- Fainter.

### Impact
- Approved for gate 2:
  - three textures (crustacean, mollusk, elemental);
  - the five species emblems and the six element emblems;
  - the ant emblem and the enemy row's short words;
  - the drone and jelly themes as written.
- Next, for a yes: the drone texture (GUNMETAL, machined panels). After it: the jelly texture, then the five other race emblems.

## DECISION: Part 2's gate 2: the drone's machined panels approved

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 stays open for the jelly texture and the five other race emblems.
- **Branch/build:** mockups at commit 260afde on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3

### Context
The drone texture, as the theme was written (machined panels: seams, rivets and vent slats), was shown:
- on OVERCLOCK CHIP;
- behind RIMESTAR and THERMITE BURROWER.

### Decision
- "Approve as drawn".

### Alternatives considered
- Fainter.
- More detail (more vents, rivet rows, engraved grooves).

### Impact
- Four of the five species textures are approved.
- Next, for a yes: the jelly texture (GEL ORCHID, soft membrane cells). After it: the five other race emblems.

## DECISION: Part 2's gate 2: the jelly's membrane cells approved; all five species textures set

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 stays open only for the five other race emblems.
- **Branch/build:** mockups at commit ced2e13 on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2"), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3

### Context
The jelly texture, as the theme was written (soft membrane cells with nuclei, a gel's wobble), was shown:
- on GEL MEMBRANE;
- behind JELLY RAM and GOO PROXY.

### Decision
- "Approve as drawn".

### Alternatives considered
- No nuclei.
- Fainter.

### Impact
- All five species textures are approved: crustacean crust, mollusk sheen, elemental storm clouds, drone panels, jelly cells.
- Next, for a yes: the five other race emblems (beetle, scorpion, spider, mantis, moth). Gate 2 closes with them.

## DECISION: Part 2's gate 2 closed: every look approved

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built). Gate 2 is closed. Part 2's build may start when the owner says.
- **Branch/build:** mockups at commit 96ebe4c on `claude/start-game-project-HSh7Z`; the game itself unchanged since build `2026-11-06c`.
- **Related feature/docs:** `UI-STYLE.md` ("Proposed for gate 2", now approved), `FOLLOWING-UPDATE.md` Part 2, `OPEN-QUESTIONS.md` §3, the entries before this one

### Context
The last set, the five other race emblems (beetle, scorpion, spider, mantis, moth), was shown on its own board and in the enemy card's rows.

### Decision
- "Approve all five".

### Alternatives considered
- Change some.

### Impact
Gate 2's looks, all approved on 2026-11-06:
- **Textures:**
  - crustacean: a faint bumpy crust, at half size on a follower;
  - mollusk: a pearly sheen;
  - elemental: storm clouds, in the element's colour on a follower;
  - drone: machined panels;
  - jelly: membrane cells.
- **Theme colours:** CHITIN AMBER, NACRE, PRISM WHITE, GUNMETAL, GEL ORCHID.
- **Emblems:** 17 in the flat one-colour style (5 species, 6 elements, 6 races).
- **The enemy card's row:** WEAK and RESISTS in short words, with the race's emblem.
- **Where it all goes:** as drawn. Species cards wear their texture and colour, with the emblem by the kind. Followers carry the texture as a third backdrop layer at 38%. The roster's subclass tag carries the emblem.

Not covered here: BLOOM's emblem and texture, which come with BLOOM.

The drawings to build from are in design/ui-mocks/part2-looks-art.js. The build is Part 2's next step in `FOLLOWING-UPDATE.md` (js/cardart.js, js/cardsui.js, js/commandcenter.js, the enemy card), with its tests.

## DECISION: Part 2 built: the species' looks, the emblems and the enemy card's row

- **Date:** 2026-11-06
- **Status:** Implemented and verified by tests in build `2026-11-06d` (not playtested). On the branch only; main waits on the owner's word.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-06d`; main still at build `2026-11-06c`.
- **Related feature/docs:** `FOLLOWING-UPDATE.md` Part 2, `UI-STYLE.md` ("Gate 2", "The build"), `OPEN-QUESTIONS.md` §3, the entry before this one

### Context
Gate 2 closed with every look approved. Asked what next, the owner chose to build it, and to keep it on the branch.

### Decision
- "Start the Part 2 build".
- "Keep on the branch".

### Alternatives considered
- Draft other work first (BLOOM's drafts, or Part 3's first card item).
- Push the build to main as soon as it passed.

### Impact
- **Built as drawn:** the five species textures (the approved drawings, ported unchanged and checked byte for byte), a species card's texture and colour, the third backdrop layer at 38% on an evolved form of a species, the 17 emblems, the roster's subclass tag's emblem, and the enemy card's race emblem and WEAK / RESISTS row in short words.
- **Readings** (`OPEN-QUESTIONS.md` §3), standing unless the owner says otherwise:
  - the hologram's shadow carries the emblem too;
  - a species card's colour reaches its mini card, its chip in lists and a pack's reveal;
  - a retired form has no species, so no tag and no layer.
- **Open:** where the six element emblems go. They are drawn and in the code, and shown nowhere until the owner places them (a mockup first).

## DECISION: the elemental's storm clouds redrawn in high resolution

- **Date:** 2026-11-06
- **Status:** Approved; implemented and verified by tests in build `2026-11-06e` (not playtested). On the branch only.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-06e`.
- **Related feature/docs:** `UI-STYLE.md` (the elemental's row; "Redrawn once built"), `FOLLOWING-UPDATE.md` Part 2, the entry "Part 2's gate 2: the element emblems approved; the elemental texture becomes storm clouds"

### Context
Round 2's storm clouds (soft gradient puffs, approved as drawn) were built into the game in build `2026-11-06d`. Seen there, the owner: "Ew elemental, storm cloud texture please hi res".

### Decision
- A new drawing, round 3: crisp cloud masses in flat tones. Each has a light rim along its top, a lit band, a shaded body, a darker underside and a fold inside, with a far deck behind and rain shafts under the darkest. It was shown in the real game page beside round 2, on FOCUSING PRISM's card and FROST MAW.
- The owner: "Approve as drawn".

### Alternatives considered
- Bolder: the same drawing with brighter rims and darker undersides.
- More realistic: a painted, photo-like cloud (fractal noise), heavier for an iPad to draw.

### Impact
- js/cardart.js's elemental texture and design/ui-mocks/part2-looks-art.js (the record of the approved drawings) carry round 3; tests/speciesart.js checks them equal and checks the clouds hold no soft gradient.
- The full run of build `2026-11-06d` was stopped at suite 21 of 89, all passing to there, to draw this; build `2026-11-06e` has its own full run.

## DECISION: on to the next development phase (Flux) after the following update's Part 2

- **Date:** 2026-11-06
- **Status:** Approved. Nothing is built for it yet.
- **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-06e`.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` (status), `FLUX-MOVEMENT.md`, `FOLLOWING-UPDATE.md` (status)

### Context
The following update's Parts 1 and 2 are built; Parts 3 (the class-card items) and 4 (the squad's move setter) were next. The roadmap of the next development phase was registered as a future update, "its place among the planned updates is the owner's to set". The owner: "Move on to the next phase". Asked which: the Flux phase, Part 3, or Part 4 then Flux.

### Decision
- "Flux phase": the next development phase starts now, with the Flux Technician's object movement (`NEXT-PHASE-ROADMAP.md` §2, §13).
- The following update's Parts 3 and 4 wait; nothing in them is dropped.

### Alternatives considered
- Part 3 first (KINDLING BAND's item for gate 3).
- Part 4 first (a small build), then Flux.

### Impact
The first step is the decisions the Flux tool's first build needs (`FLUX-MOVEMENT.md` §11), put to the owner before any code.

## DECISION: the Flux object tool's first build: four answers

- **Date:** 2026-11-06
- **Status:** Approved (designed, not built).
- **Branch/build:** `claude/start-game-project-HSh7Z`, after build `2026-11-06e`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` §11 (answered; the proposed defaults beside them), `NEXT-PHASE-ROADMAP.md` §2, §9, `SEWER-QUEST.md` (the puzzle's Telegrab route)

### Context
The Flux phase began with the decisions its first build needs, put to the owner with a recommendation each.

### Decision
- **Telegrab:** "Retire it now". The object tool replaces it; the water-sample puzzle keeps its launcher and drill routes.
- **Where:** "Test room + arena". A neutral test room behind a link flag (`?fluxlab`), and the arena's loose crates, barrels and barriers movable in play.
- **Cost:** "60 s cooldown", as every technician ability.
- **Controls:** "Prompt buttons": ⟳ ROTATE and ✓ PLACE (R, Enter).

### Alternatives considered
- Keeping Telegrab beside the tool until the sewer redesign.
- The test room alone, or the arena alone.
- Limited uses per room, or refilling charges.
- A second tap on the preview, or a two-finger twist.

### Impact
- The first build's smaller defaults (persistence for the run, sealing refused, sight and cover as today, rotation for symmetric objects only, 2 tiles for all, re-routing) are written in `FLUX-MOVEMENT.md` §11 as proposals, standing unless the owner says otherwise.

## DECISION: Builds 2026-11-06d and 2026-11-06e to main

- **Date:** 2026-11-06
- **Status:** Approved. Both builds: implemented and tested (the full run of build `2026-11-06e`, which carries build `2026-11-06d` whole: 89 of 89 suites); not playtested.
- **Branch/build:** builds `2026-11-06d` (e023e23) and `2026-11-06e` (395adab), with Part 2's gate-2 drafts and approvals before them and the full run's docs after them (c672cd5), fast-forwarded to `main` from `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FOLLOWING-UPDATE.md` Part 2, `UI-STYLE.md` ("Gate 2", "The build"), `OPEN-QUESTIONS.md` §3, `CHANGELOG.md` (2026-11-06 d and e)

### Context
The owner had chosen "Keep on the branch" for Part 2 when its build began. After build `2026-11-06e` (the storm clouds redrawn) and its full run, the owner was asked again whether to push both to main.

### Decision
- "Push to main".

### Alternatives considered
- Keep both on the branch.

### Impact
Main carries the following update's Parts 1 and 2 and the Flux phase's first decisions (docs only). Part 2's readings (`OPEN-QUESTIONS.md` §3) stand as built, the owner's to confirm or change.

## DECISION: FLUX MOVE, the name and the reach; the first build

- **Date:** 2026-11-06
- **Status:** Approved (the two answers). Build `2026-11-06f`: implemented and tested; not playtested.
- **Branch/build:** `claude/start-game-project-HSh7Z`, build `2026-11-06f`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` (§9.1 the plan and what was built, §10, §11), `TECHNICIANS.md`, `SEWER-QUEST.md`, `OPEN-QUESTIONS.md` §1v (the readings), `CHANGELOG.md`

### Context
With the four answers of the first round given, the plan for the first build was written (`FLUX-MOVEMENT.md` §9.1). Two things the build needed were the owner's: the ability's name (Telegrab's chip said ✦ GRAB) and how "up to 2 tiles" is measured on a grid that walks in eight directions.

### Decision
- **The name:** "FLUX MOVE" (chip "✦ MOVE", in Telegrab's violet).
- **The reach:** "Square": 2 tiles in any of the 8 directions, a diagonal counting as one step (a 5 × 5 area round a one-tile object).
- **Built in `2026-11-06f`:** the tool in the arena (its nine loose objects), Telegrab retired and the Sewers' puzzle left with two routes, the save, the barrier's turned sprite; the defaults of `FLUX-MOVEMENT.md` §11 as proposed.

### Alternatives considered
- The name FLUX (chip ✦ FLUX).
- A diamond reach (2 steps along the floor's lines, a diagonal counting as two).

### Impact
- The test room (`?fluxlab`) is the next build; Milestone Two (cover, sight and traversal as properties of their own) after it, designed with the owner once the tool can be tried.
- The build's readings are listed for the owner in `OPEN-QUESTIONS.md` §1v.

## DECISION: Build 2026-11-06f to main

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06f`: implemented and tested (its full run: 90 of 90 suites, 1,922 checks); not playtested.
- **Branch/build:** build `2026-11-06f` (33e2f74, the follow-up 6166da5 and the full run's docs 27c0b81), with the record of the last push before it (6e0b1b9), fast-forwarded to `main` from `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FLUX-MOVEMENT.md`, `TECHNICIANS.md`, `SEWER-QUEST.md`, `OPEN-QUESTIONS.md` §1v, `CHANGELOG.md` (2026-11-06 f)

### Context
After build `2026-11-06f` (FLUX MOVE in the arena; Telegrab retired) and its full run, the owner was asked whether to push it to main, with screenshots of the grid and of a barrier placed, and told that nobody had played it yet.

### Decision
- "Push to main".

### Alternatives considered
- Keep it on the branch until the tool had been tried.

### Impact
Main has FLUX MOVE as the flux technician's ability, and Telegrab is gone from it; the Sewers' water-sample puzzle has two routes there too. The build's readings (`OPEN-QUESTIONS.md` §1v) stand as built, the owner's to confirm or change. The test room (`?fluxlab`) is the next build, on the branch.

## DECISION: Build 2026-11-06g to main

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06g`: implemented and tested (its full run: 91 of 91 suites, 1,938 checks); not playtested.
- **Branch/build:** build `2026-11-06g` (d3121e6, the card suite's follow-up 56d52a6 and the full run's docs 3c595d6), with the record of the last push before it (ef9fca8), fast-forwarded to `main` from `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` §9.1 (Build 2), `OPEN-QUESTIONS.md` §1w, `FACILITY.md`, `CHANGELOG.md` (2026-11-06 g)

### Context
After build `2026-11-06g` (the Flux test room, `game.html?fluxlab`) and its full run, the owner was asked whether to push it to main, with screenshots of the room and of FLUX MOVE aimed at the pocket's barrier. The owner was told that nobody had played it and that its layout and some rules are readings (`OPEN-QUESTIONS.md` §1w).

### Decision
- "Push to main".

### Alternatives considered
- Keep it on the branch until the room had been tried or its layout changed.

### Impact
Main has the test room behind `?fluxlab`. Without the flag the game is as it was. The room's readings (§1w) stand as built, the owner's to confirm or change. Milestone Two (cover, sight and traversal as properties of their own) is next in the Flux plan, designed with the owner once the tool has been tried.

## DECISION: The test room keeps the 60 s wait; Milestone Two next

- **Date:** 2026-11-06
- **Status:** Approved. Nothing to build for the first; the second starts with a study and questions, not code.
- **Branch/build:** after build `2026-11-06g` (on main), on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` (§9.1 Build 2, Milestone Two), `OPEN-QUESTIONS.md` §1w, `NEXT-PHASE-ROADMAP.md` §3.3 and §3.5

### Context
The owner reached the test room ("Works fine") and was asked what should come next (Milestone Two, a review of the readings, or the following update's Parts 3 and 4), and whether the test room should keep the 60 s wait after a placement.

### Decision
- **Next:** "Milestone Two": cover, blocking sight and stepping over objects as properties of their own (the roadmap: "Do not treat these properties as interchangeable"). The code is studied and the design questions are put to the owner first; nothing is built until they are answered.
- **The test room's wait:** "Keep 60 s", the game's own, so the room shows the rules exactly as the arena has them.

### Alternatives considered
- Review the readings of `OPEN-QUESTIONS.md` §1v and §1w first; return to the following update's Parts 3 and 4.
- No wait after a placement in the test room only.

### Impact
`OPEN-QUESTIONS.md` §1w's open question is answered. The following update's Parts 3 and 4 keep waiting.

## DECISION: Milestone Two: cover stops shots; walls stop shots; low objects seen over; shooting over your own cover; no stepping over yet

- **Date:** 2026-11-06
- **Status:** Approved (six answers). Implemented and tested in build `2026-11-06h`, on main at the owner's word ("Build 2026-11-06h to main", below); not playtested (`COMBAT.md` §8; the readings in `OPEN-QUESTIONS.md` §1x).
- **Branch/build:** after build `2026-11-06g`, on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` §13 (the study), `NEXT-PHASE-ROADMAP.md` §3.3 and §9 ("Cover rules", "Traversal rules"), `COMBAT.md`

### Context
The study (`FLUX-MOVEMENT.md` §13) found:
- almost nothing stops a shot: travelling shots fly through walls and props, and only the Photonic Shield stops them;
- every solid blocks sight exactly as it blocks walking;
- nothing can be stepped over.

The roadmap asks for movement, sight, cover and traversal to be "not interchangeable". Six questions were put to the owner.

### Decision
1. **What cover does:** "Stops shots". A shot that reaches an object that gives cover stops there, the same rule the Photonic Shield uses, for both sides. Bites and area attacks stay as they are.
2. **Which objects give cover:** "Barriers", "Crates and stacks", "Barrels", "Desks and consoles" (the fixed desks, consoles and lab benches).
3. **Walls:** "Walls stop shots", for both sides.
4. **Sight:** "See over low ones". Waist-high objects (barriers, crates, barrels, desks) no longer block sight, so a creature behind one can be seen and aimed at, and its cover then stops the shot. Tall ones (lockers, racks, vending machines) and walls still block sight.
5. **Shooting out:** "Shoot over own cover". A shot fired from right behind an object passes over that object (within about a tile of the shooter); further along its path, cover stops it as usual.
6. **Stepping over:** "Not yet". Nothing is stepped over for now; revisit with the Sewers' redesign.

### Alternatives considered
- Cover that cuts the damage to a unit right behind it, or both that and stopping shots.
- Walls left as they are.
- Every object blocking sight, as today.
- Cover that stops shots both ways.
- Barriers stepped over by the player; crates used as steps.

### Impact
- The build changes combat for everyone: shots that travel stop at walls and at cover.
- Shooters that pick targets without looking (the mages, the turrets, the creatures' abdomen shots) need to see a target before they fire at it, or they would shoot walls for good. That is a reading, recorded with the build (`OPEN-QUESTIONS.md` §1x item 11: the Mages, QUILL BURST and HEXFIRE, the creatures' rear shots, the turrets).
- Walking is unchanged.

## DECISION: Tall objects stop shots too

- **Date:** 2026-11-06
- **Status:** Approved; built with the cover rules (build `2026-11-06h`).
- **Branch/build:** `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `FLUX-MOVEMENT.md` §13, the entry above (Milestone Two's six answers)

### Context
While the cover rules were being built, a probe in the test room showed a gap. The tall objects not chosen as cover (lockers, vending machines, server racks, the generator, the tanks, the truck) blocked sight, but still let shots through, as everything did before.

### Decision
- "Yes, they stop shots". Any tall object (one that is not seen over) stops a shot that reaches it, like a wall.
- They do not count as cover: nobody shoots over a tall object from right behind it. That rule is for the cover objects.
- Low objects that give no cover (a table, water, a barred gate) are still passed over.

### Alternatives considered
- Only the cover objects and walls stop shots.

## DECISION: Build 2026-11-06h to main

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06h`: implemented and tested (its full run: 91 of 92 suites, 1,956 of 1,957 checks; the one failure an old layout check that fails on main's earlier code too); not playtested.
- **Branch/build:** build `2026-11-06h` (29c7e7f and the full run's docs 1f0210a), with the commits before it on the branch (the decision records, the Milestone Two study and the work in progress c612bac), fast-forwarded to `main` from `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `COMBAT.md` §8, `FLUX-MOVEMENT.md` §13, `OPEN-QUESTIONS.md` §1x and §2, `CHANGELOG.md` (2026-11-06 h)

### Context
After build `2026-11-06h` (walls, cover and sight) and its full run, the owner was asked whether to push it to main, with three screenshots from the test room: a round stopped at a crate, a round over the shooter's own cover, the laser stopped at the desk. The owner was told the one failing check was an old one (the name ELECTRIC TECHNICIAN cut on the roster's strip at 1180 px), failing on main as well.

### Decision
- "Push to main".

### Alternatives considered
- Keep it on the branch.

### Impact
Main has walls, cover and sight for everyone. The build's readings (`OPEN-QUESTIONS.md` §1x) stand as built, the owner's to confirm or change; the two answers below change two of them.

## DECISION: The moves that strike at once need sight; a long name on the roster's strip in smaller type

- **Date:** 2026-11-06
- **Status:** Approved. Implemented and tested in build `2026-11-06i` (on the branch; not playtested): `COMBAT.md` §8.5, `UI-STYLE.md`, the readings in `OPEN-QUESTIONS.md` §1y.
- **Branch/build:** after build `2026-11-06h`, on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `COMBAT.md` §8.4, `OPEN-QUESTIONS.md` §1x item 10 and §2, `FOLLOWER-COMBAT-REDESIGN.md`, `UI-STYLE.md`

### Context
Build `2026-11-06h` stopped every shot that travels at walls and cover. The moves that strike at once (ARC VOLLEY, SINGULARITY SHOT, STATIC VORTEX, PETAL BLAZE) were left as they were, so they could still strike through a wall: a reading, left open (`OPEN-QUESTIONS.md` §1x item 10). The build's full run also showed that the name ELECTRIC TECHNICIAN is cut on the Command Center's strip at 1180 px wide (`OPEN-QUESTIONS.md` §2). Two questions were put to the owner.

### Decision
1. **The moves that strike at once:** "Need sight". Nothing strikes through a wall or a tall object: the follower uses such a move only on an enemy it can see. Cover still does not stop them (they do not travel).
2. **The cut name:** "Smaller type". A long name gets slightly smaller lettering on the strip's card only; the whole name stays.

### Alternatives considered
- The moves kept as they were, reaching through walls.
- The name on two lines; or shortened to TECH. on the strip only.

### Impact
- A follower no longer strikes a creature in the next room through a wall with these moves.
- The roster's strip shows every element-and-class name whole at 1180 px.

## DECISION: Build 2026-11-06i to main; the creatures' specials and the player's jumps need sight

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06i` (with its strip fix, 15f4f45) on main. The sight answer: implemented and tested in build `2026-11-06j`, on the branch; not playtested.
- **Branch/build:** after build `2026-11-06i`, on `claude/start-game-project-HSh7Z`.
- **Related feature/docs:** `COMBAT.md` §8.5, `OPEN-QUESTIONS.md` §1y item 5

### Decision
1. "Push to main" (told that only the suites nearest the change were run, not the full suite).
2. "Both need sight": the creatures' specials and the player's own jumps (ARC SLINGER's, the Technomancer's arc) need sight, so nothing in the game strikes through a wall or a tall object.

### Also said
The owner: too much time goes into testing and side checks. From here on, only the suites nearest a change are run, and docs are kept short.

## DECISION: Milestone Three starts with the technician utilities; TOXIC PODS; ice bridges; sneaking in

- **Date:** 2026-11-06
- **Status:** Approved. Pods and bridges implemented and tested in build `2026-11-06k`, on the branch; not playtested. The rubble and the access points: not built (`OPEN-QUESTIONS.md` §1z).
- **Branch/build:** after build `2026-11-06j` (on main at the owner's word).
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3, §14.2; `TECHNICIANS.md`; `OPEN-QUESTIONS.md` §1z

### Decision
1. Milestone Three starts with "Technician utilities" (TOXIC PODS, ice bridges, then MAGMA VENT).
2. Pods: "Shorter life" (the pools' numbers; a pod runs down in 2 minutes of play).
3. FROST PATCH: "One ability" (floor: the patch; water: a bridge).
4. The bridge: "Straight, 30 s" (2 tiles wide, bank to bank, up to 8 tiles, 60 s wait).
5. Where: "I want players to be able to sneak in before the gate opens. I never wanted a gate. I wanted rubble. So it works out. Test it if you want but make the sewer have access points in troves."

## DECISION: Build 2026-11-06k to main; the boss gate becomes rubble; many crossings

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06k` on main. The rubble: implemented and tested in build `2026-11-06l`, on the branch; not playtested. The crossings: measured (35 over the river, 5 onto the dam); nothing more built yet.
- **Related feature/docs:** `SEWER-QUEST.md`, `OPEN-QUESTIONS.md` §1z

### Decision
1. "Push to main" (build k).
2. The Queen's gate: "Rubble, drilled" (the fire technician drills it; the ice is the other way in; the module is only for the install).
3. "Access points in troves" means "Many crossings": many places along the water where an ice bridge (or another route) gets you across or onto the dam.

## DECISION: Build 2026-11-06l to main; ledges onto the dam; MAGMA VENT's numbers

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06l` on main. The ledge and MAGMA VENT: implemented and tested in build `2026-11-06m`, on the branch; not playtested.
- **Related feature/docs:** `OPEN-QUESTIONS.md` §1za, `FOLLOWER-COMBAT-REDESIGN.md`, `SEWER-QUEST.md`

### Decision
1. "Push to main" (build l).
2. More ways onto the dam: "Add ledges".
3. MAGMA VENT: "Short and hot" (the vent lasts 8 s, bursts every 1 s in a 1.5-tile radius for 60% of its attack; 20 s wait).

## DECISION: Build 2026-11-06m to main; own Ultimates, the first four

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06m` on main. The four Ultimates: implemented and tested in build `2026-11-06n`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.2, §12.3; `CHANGELOG.md` (n)

### Decision
1. "Push to main" (build m). 2. Next: "Own Ultimates".
3. OVERDRIVE: "Smaller rush" (up to 6 tiles; 2× power; knockback 1 tile). ABSOLUTE ZERO: "6 s, no damage". TOXIC UNDERTOW: "Strong" (3 tiles; 1.5× power; thrown 2.5 tiles; poisoned 3 s and weakened 4 s). CONTAMINATION NETWORK: "10 s" (needs 2 pods; 0.5× power every 0.5 s; poisoned 3 s).

### Readings
- "Poisoned 3 s and weakened 4 s" (TOXIC UNDERTOW) is one status in this game (poison is a weakness): poisoned 4 s at 70% of their hits.
- An Ultimate that finds nothing to do keeps its charge; CONTAMINATION NETWORK with fewer than two pods says so and keeps it.
- ABSOLUTE ZERO's "grows larger" is not drawn yet (no size hook for a follower's sprite).

## DECISION: Build 2026-11-06n to main; SHARD VORTEX, Jelly shields, FAULTLINE as an Ultimate

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06n` on main. The three: implemented and tested in build `2026-11-06o`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3; `CHANGELOG.md` (o)

### Decision
1. "Push to main" (build n).
2. SHARD VORTEX: "8 s". Jelly Ram shields: "Squad only". FAULTLINE: "Make it the Ultimate" (the chip goes).

### Readings
- "Squad only": the Jelly Ram and the two other squad followers wear shields; the player does not.
- FAULTLINE's charge is spent when the Burrower goes under; drawing no path keeps it.

## DECISION: Build 2026-11-06o to main; the Rotshard's puddle; card attacks next

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06o` on main. The puddle: implemented and tested in build `2026-11-06p`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3, §12.5; `CHANGELOG.md` (p)

### Decision
1. "Push to main" (build o).
2. The Rotshard's Ultimate: "Short and tight" (2 tiles, 5 s, a shard every 0.5 s for 0.5× its power, poisoned 2 s).
3. Next: "Card attacks" (§12.5), before the nine forms still without their own Ultimate.

### Readings
- The puddle spreads under the biggest group the Rotshard can see within CORRODE SHOT's 7 tiles, and grows over 2 s (as in the option it was weighed against). Its name is open.

## DECISION: Build 2026-11-06p to main; the card attacks: their slot, their pace, the first two

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06p` on main. The slot, CRYSTAL SPIKE TRIO and SEARED CHARGE: implemented and tested in build `2026-11-06q`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.1, §12.5; `CHANGELOG.md` (q)

### Decision
1. "Push to main" (build p).
2. The card attacks come from "Series 2, Prototype" and fit "Only its own form".
3. "You must change it in a separate menu inside of index/roster card system. Including access main hud."
4. "It stays the new primary attack." While it waits: "Nothing in between". The wait: "some of these powers especially if they have like lasting duration they can't be used over and over again so yeah the followers just chill while they're waiting for the next one and there's just a wind up to keep it from it being overpowered". The player does not hold it, and the follower does not fill it.
5. CRYSTAL SPIKE TRIO: "Light" (1.5×, stunned 0.5 s, poisoned 3 s, 6 tiles, every 8 s). SEARED CHARGE: "Short and hard" (3 tiles, 1.5× half crushing and half fire, knocked back 2 tiles, every 8 s).

### Supersedes
- `NEXT-PHASE-ROADMAP.md` §12.1 item 3 ("an additional attack ... it does not replace the regular kit"): while set, the card attack replaces the everyday attack. The follower's moves and Ultimate are unchanged.

### Readings
- The "wind up" is the wait between strikes: a timer that starts at a strike. There is no charge-up before a strike.
- The menu shows only on a form some card attack is for.

## DECISION: Build 2026-11-06q to main; VOLTAGE FIELD and WRAITHFIRE's numbers

- **Date:** 2026-11-06
- **Status:** Approved. Build `2026-11-06q` on main. Both: implemented and tested in build `2026-11-06r`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3, §12.5; `CHANGELOG.md` (r)

### Decision
1. "Push to main" (build q).
2. VOLTAGE FIELD: "Speed and attack speed" (2 tiles, 5 s, +30% move and +20% attack speed for followers in it, 0.1× its attack every 0.5 s, 14 s wait).
3. WRAITHFIRE: "Haunt" (25% of its HP; power = HP given × attack ÷ 10; a 4 s ghost; 15% of the power a touch, an enemy at most once a second; the rest explodes 2 tiles round; 15 s wait).

### Readings
- A card attack that lasts waits from its end. The ghost moves 0.12 tiles a frame along walkable floor.

## DECISION: Build 2026-11-06r to main; the sewer redesign starts with its look

- **Date:** 2026-11-07
- **Status:** Approved. Build `2026-11-06r` on main. The darker sewer with green toxic water: implemented in build `2026-11-07a`, on the branch; screenshots checked; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §5.1; `CHANGELOG.md` (2026-11-07 a)

### Decision
1. "Push to main" (build r). 2. Next: "Sewer redesign".
3. On the before/after screenshots: "Green, as shown" (darker floor and walls, the foul water a dark toxic green with green glow, the accent green).

## DECISION: Build 2026-11-07a to main; sewer machinery first

- **Date:** 2026-11-07
- **Status:** Approved. Build `2026-11-07a` on main. Two pump housings: implemented and tested in build `2026-11-07b`, on the branch; screenshot checked; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §5.3; `CHANGELOG.md` (2026-11-07 b)

### Decision
1. "Push to main" (build 2026-11-07a). 2. The first Flux objects for the sewer: "Sewer machinery".

### Readings
- A pump is low cover (it stops shots; sight passes over it), 2×1 tiles, moved up to 2 tiles and turned by FLUX MOVE. Two stand at the dam's south end, clear of the Queen's post.

## DECISION: Builds 2026-11-07b and c to main; machinery elsewhere; a widened section

- **Date:** 2026-11-07
- **Status:** Approved. Build `2026-11-07c` on main. The pump room: implemented and tested in build `2026-11-07d`, on the branch; screenshot checked; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §5.3; `CHANGELOG.md` (2026-11-07 d)

### Decision
1. "Push to main" (b, then c). Pumps: "Looks right; add valves".
2. Next: "Machinery elsewhere"; asked where, given the narrow walkways: "Widen a section".

### Readings
- The widened section is a 6×4-tile pump room off the north walkway; pumps and valves are drawn in code until a baked sprite is approved.

## DECISION: Build 2026-11-07d to main; Milestone Five starts with ROTTEN DECOY

- **Date:** 2026-11-07
- **Status:** Approved. Build `2026-11-07d` and the seeded sewer quest tests on main. ROTTEN DECOY: implemented and tested in build `2026-11-07e`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §6, §12.3 item 11; `OPEN-QUESTIONS.md` (the decoy's Sewers role); `CHANGELOG.md` (2026-11-07 e)

### Decision
1. "Push to main" (d; the test fix). "Fix them next": the Queen tests' randomness is seeded.
2. Next: "Toxic Queen (Milestone 5)", then "ROTTEN DECOY".
3. "Short lure" (6 s or until broken, half the Rotshard's max HP, draws within 6 tiles, mist poisons within 1.5 tiles, every 14 s) and "A second move to pick".

### Readings
- Bosses ignore it; it is set 2 tiles from the nearest enemy toward the Rotshard; its mist poison is refreshed each 0.5 s.

## DECISION: Build 2026-11-07e to main; three more own Ultimates

- **Date:** 2026-11-07
- **Status:** Approved. Build `2026-11-07e` on main. The three: implemented and tested in build `2026-11-07f`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3; `CHANGELOG.md` (2026-11-07 f)

### Decision
1. "Push to main" (e). Next: "Looks right; nine Ultimates".
2. Quillstone: "QUILLSTORM, 16 quills" (resolves §12.3's QUILLSTORM conflict: QUILL BURST stays the five-quill fan; QUILLSTORM is the radial Ultimate).
3. Thunderhead: "THUNDERSTORM"; Void Star: "EVENT HORIZON" (both chosen from the agent's proposals; the numbers are the proposals').

## DECISION: The secondary attack's wind-up is a stat on the attack

- **Date:** 2026-11-07
- **Status:** Approved direction. Implemented and tested in build `2026-11-07h`, on the branch; not playtested.
- **Related feature/docs:** `PLAYER-CLASSES.md` (the MOVES table); `CHANGELOG.md` (2026-11-07 h)

### Decision
1. The owner first wrote "Wind up for the secondary attack takes 10 seconds to charge up actually five seconds and then it's immediately fired", then: "Don't make it a flat 10 or five seconds ... make it another stat ... it needs to be adjustable ... it's on the attack not the follower."
2. Each move carries `windup` (seconds). It fires the moment the wind-up is full and an enemy is in reach. The values stay the old waits until the owner sets new ones.

## DECISION: KINDLING BAND's item approved; builds i and j to main

- **Date:** 2026-11-07
- **Status:** Approved. KINDLING BAND live in `2026-11-07k`; main at `2026-11-07j`.
- **Related feature/docs:** `FOLLOWING-UPDATE.md` Part 3; `CHANGELOG.md` (2026-11-07 i–k)

### Decision
1. KINDLING BAND: "Approve it". The family's look (ring, lips, four-pronged gem) carries to the other bands.
2. Builds i (SIGNATURE MOVE for a group) and j: "Push to main".
3. The move wind-ups: the owner chose to set them; no numbers have come through yet.

## DECISION: The class-card items: bands, sigils and crowns approved; the Brawler's skipped; Series 2 next

- **Date:** 2026-11-07
- **Status:** Approved. Bands live in `2026-11-07l`, sigils in `m`, crowns in `n`; main at `2026-11-07n`.
- **Related feature/docs:** `FOLLOWING-UPDATE.md` Part 3; `SERIES-2.md`; `CHANGELOG.md` (2026-11-07 k–o)

### Decision
1. The five other bands: "Approve all five". The six sigils: "Approve all six". The six crowns: "Approve all six".
2. The Brawler's PRESSURE SPUR, FAULTLINE TALON and RUPTURE FANG: "No, just skip these items". They keep the cube.
3. Next: "Series 2 items", one piece first (CHITIN SCALE).

## DECISION: Series 2 items done; three more own Ultimates

- **Date:** 2026-11-07
- **Status:** Approved. Items live by `2026-11-07v` (main); the Ultimates implemented and tested in `2026-11-07w`, on the branch; not playtested.
- **Related feature/docs:** `SERIES-2.md`; `NEXT-PHASE-ROADMAP.md` §12.3 items 15, 16, 18; `CHANGELOG.md` (2026-11-07 p–w)

### Decision
1. Every Series 2 family's items: "Approve all" (Crustacean, Mollusk, Elemental, Drone, Jelly, Technician).
2. Next: "More own Ultimates". Goo Proxy: "PROXY SWARM"; Hammer Slug: "SHOCKWAVE SLAM"; Igloo Skater: "ICE RINK" (each picked from two agent proposals; the numbers are the proposals').

## DECISION: Ice bridges until the next one; the Sewers' river 3 tiles across

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07x`, on the branch; not playtested.
- **Related feature/docs:** `TECHNICIANS.md` (FROST PATCH and the ice bridge); `FACILITY.md` (the Sewers); `NEXT-PHASE-ROADMAP.md` §14.2; `CHANGELOG.md` (2026-11-07 x)

### Decision
1. Asked again (the roadmap wrongly said nothing was built): "One ability" (as built), "Everyone; install starts her" (as built: the Queen is armed by nearness).
2. "Until the next one": a bridge stands until the same technician makes its next (was 30 s).
3. "But make the sewer river 3 tiles wide": the river is 3 tiles across; the north ledge took the 3 tiles.

## DECISION: Own Ultimates for the Hornshell and the Hover Shell

- **Date:** 2026-11-07
- **Status:** Approved (the owner's designs). Implemented and tested in build `2026-11-07y`, on the branch; not playtested. The numbers and DRIFT SLASH's name are the agent's, provisional.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3 items 10 and 14; `CHANGELOG.md` (2026-11-07 y)

### Decision
1. Build `2026-11-07x`: "Push to main". Next: "Horn/Hover Shell Ultimates".
2. Offered three proposals each; the owner wrote their own instead. Hornshell: "Wave maker 3 waves that knock the enemy's back. The mage gains ground as he uses it as not to waste the pulses". Hover Shell: "Hover shell drifts in and slashes enemies and returns to his post squad members get increased speed and enemies are interrupted".

## DECISION: The game's name and tagline

- **Date:** 2026-11-07
- **Status:** Approved. Implemented in build `2026-11-07z`, on the branch.
- **Related feature/docs:** `STARTUP.md` (the loading screen); `CHANGELOG.md` (2026-11-07 z)

### Decision
1. Build `2026-11-07y`: "Push to main".
2. "I want the title on the browser and the title screen for the loading and everything to read conduit and then it has core c.o.r.E strategy & stands for combat operations roguelite evolutions": the game is **CONDUIT**, tagline **C.O.R.E. STRATEGY** (Combat Operations Roguelite Evolutions), on the browser tab, the loading screen and the home page's card.

## DECISION: Ice bridges are saved

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07aa`, on the branch; not playtested.
- **Related feature/docs:** `TECHNICIANS.md` (FROST PATCH and the ice bridge); `CHANGELOG.md` (2026-11-07 aa)

### Decision
1. Build `2026-11-07z`: "Push to main".
2. Next: "Save ice bridges": the save keeps the standing bridges and their technicians.

## DECISION: The water sample across the river; the drain pipe back

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07bb`, on the branch; not playtested.
- **Related feature/docs:** `SEWER-QUEST.md` (the puzzle); `CHANGELOG.md` (2026-11-07 bb)

### Decision
1. Build `2026-11-07aa`: "Push to main".
2. "a little water sample is on the other side of the bank of the river and the player can use the ice bridge to get across to get to it and it also includes the thermite brawlers rock formation breakable to retrieve the item as well".
3. "Ice or drill" (each alone); "Launch over the river" (the electric technician's way stays, over the water).
4. "Let's find a clever way to hop back to the previous path from the electric tech route" → "Pipe shortcut": a drain pipe from the bank to the north ledge, its grate opening only from inside, then open for good.
5. The agent's: the bank at the south bank's west end; the collapsed tunnel kept, empty, its choke still drillable.

## DECISION: The Sewers' river moved north; no transparent walls

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07cc`, on the branch; not playtested.
- **Related feature/docs:** `SEWER-QUEST.md`, `FACILITY.md` (the Sewers); `CHANGELOG.md` (2026-11-07 cc)

### Decision
1. "Feel like for the sewer we have to have that far left wall that's covering everything transparent for the most part [...] I can't see" — then: "rather than rewrite the whole game with the transparent walls, don't do that. Just make that side of the bank bigger. I don't care if you move the river over."
2. The river moved two tiles north: the north ledge 3 deep, the south ledge 5; the sample bank four tiles by five. Walls stay as they are.
3. Next (asked with build bb): "Toxic Queen encounter". Build bb's push to main was not answered (the answer was the wall); nothing was pushed to main.

## DECISION: The Toxic Queen's encounter as built; harder numbers; ice for everyone

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07dd`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §6.3 and §14.3; `SEWER-QUEST.md` (the Toxic Queen); `CHANGELOG.md` (2026-11-07 dd)

### Decision
1. Builds `2026-11-07bb` and `cc`: "Push to main".
2. The roadmap's next item, the Toxic Queen's non-lethal purification encounter (§6.3), is built as described (rooted at the console, three attacks, nymph waves, frantic at half health, the sleeping potion, the install, calm or defeated). The owner: "Tune her numbers" → "Harder": level 8, a bomb every 30 s, a spit every 6 s, waves of 6 every 25 s.
3. "Everyone crosses (as now)": an ice bridge is floor for the Queen and her brood too.

## DECISION: DRIFT SLASH swings in an oval

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07ee`, on the branch; not playtested.
- **Related feature/docs:** `NEXT-PHASE-ROADMAP.md` §12.3 item 14; `CHANGELOG.md` (2026-11-07 ee)

### Decision
1. Build `2026-11-07dd`: "Push to main". Next: "Watch the new Ultimates".
2. On the screenshots: "the hover shell is supposed to have a circular sort of slash, like a sword, like he goes in and turns around like an oval shape" — the straight legs became one oval swing round the enemies and back to its post.

## DECISION: The alternate attack is a chosen, locked mode

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07ff`, on the branch; not playtested.
- **Related feature/docs:** `COMBAT.md` §7.4, `PLAYER-CLASSES.md` (move selection), `CHANGELOG.md` (2026-11-07 ff)

### Decision
1. Build `2026-11-07ee`: "Push to main". Next: "Move wind-up times", answered with the rules rather than numbers: "the alternate attacks must be visitable from the index and the pop out menu on the hood and these alternate abilities [...] are like control abilities, and they're locked into that ability or that attack until switched out of it and they can't use any of their other attacks unless explicitly task now the wind up makes it balanced, and whenever the effect ends is when another wind up occurs, and when the wind up is occurring the [...] follower cannot move".
2. "Yes, exactly": nothing fires on its own; a follower uses its normal attack by default; a chosen alternate is a locked mode (rooted wind-up, fire, the next wind-up when the effect ends).
3. "Stays on the alternate": attack orders do not take it off; switching it back is the only way.

### Exact rules
- `f.alt` (saved): null is NORMAL ATTACK; a move id is that alternate, only if the form lists it and the class allows it.
- On an alternate: no plain hit, element move or Mage's shot. With an enemy in the move's reach it winds up for the move's wind-up time, rooted, then fires; the next wind-up waits until everything the move made has ended (capped at 20 s). A retreat cancels a wind-up.
- Chosen on the INDEX tab, the HUD pop-out and the roster's side panel.
- Chosen by the agent, not separately signed off: the 20 s cap; a move's reach for starting a wind-up; an old save's followers start on NORMAL ATTACK (the old `move` field is kept but no longer read).

### Supersedes / superseded by
Supersedes "a signature move fires by itself on its own cooldown, beside the normal attack" (`PLAYER-CLASSES.md`, build `2026-11-07i`'s SIGNATURE MOVE setter).

## DECISION: The wind-up cue by class; FIRE BOMBS off the fire brawler; ATTACK STYLE hidden when locked

- **Date:** 2026-11-07
- **Status:** Approved (the owner's words); the cue's sizes and strengths are the agent's, provisional; the technician's cue is open. Implemented and tested in build `2026-11-07gg`, on the branch; not playtested.
- **Related feature/docs:** `COMBAT.md` §7.4; `OPEN-QUESTIONS.md` §2; `CHANGELOG.md` (2026-11-07 gg)

### Decision
1. Build `2026-11-07ff`: "Push to main". Next: "Wind-up cue in the world".
2. A first draft drew the bite's telegraph in teal over the follower with the move's name. The owner: "Should rumble or minimal magical aura"; a second draft did both for everyone. The owner: "It's an aura for a mage and a rumble for a brawler and something else for a technician not sure but also remove fire bombs from the fire brawler please".
3. On the roster's disabled "EVOLVED KEEPS ITS ROLE": "Remove this when it's not selectable".

### Exact rules
- Winding up: a Mage, a faint glow of its element on the floor round it; a Brawler, its body rumbling; both growing with the wind-up. A Technician: none until decided.
- The Quillstone's alternates: QUILL BURST only. FIRE BOMBS stays on the Ember Hood (and the retired fire forms).
- ATTACK STYLE in the roster's side panel is left out when every follower picked is evolved.
- The roster's filters: ALL; CLASS, ELEMENT and SPECIES as drop-downs; CLONES, greyed out unless the player's class grows clones; no IN SQUAD / NOT IN SQUAD buttons (an open slot still lists who is not in the squad).

## DECISION: A Technician winding up shows circuit sparks

- **Date:** 2026-11-07
- **Status:** Approved (the owner's pick); the sizes are the agent's, provisional. Implemented and tested in build `2026-11-07hh`, on the branch; not playtested.
- **Related feature/docs:** `COMBAT.md` §7.4; `OPEN-QUESTIONS.md` §2 (answered); `CHANGELOG.md` (2026-11-07 hh)

### Decision
1. Build `2026-11-07gg`: "Push to main". The open question, a Technician's wind-up cue, offered as sparks or a circuit flicker, a pulsing light, a ripple on the floor, or none: "Circuit sparks works".
2. Short zigzag bolts of its element's colour with bright tips flicker over its body while it winds up, more and longer as the wind-up runs.

## DECISION: FIRE BOMBS taken out as an alternate

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07ii`, on the branch; not playtested.
- **Related feature/docs:** `FIRE-BOMBS.md`, `COMBAT.md` §7.4, `FOLLOWER-COMBAT-REDESIGN.md` (its "Additional alternate: FIRE BOMBS" superseded); `CHANGELOG.md` (2026-11-07 ii)

### Decision
1. Build `gg` took FIRE BOMBS off the fire brawler only ("remove fire bombs from the fire brawler please"). After build `hh`: "I thought we were getting rid of firebombs".
2. No form lists FIRE BOMBS; the move, its firing code and its INDEX entry are gone. The fire special's two bombs and their burning floor are unchanged until the owner says otherwise.

### Supersedes / superseded by
Supersedes `FOLLOWER-COMBAT-REDESIGN.md`'s "FIRE BOMBS stays a selectable alternate for fire followers".

## DECISION: No element special attack; a follower's attacks are primary, alternate, card special attack, Ultimate

- **Date:** 2026-11-07
- **Status:** Approved. Implemented and tested in build `2026-11-07jj`, on the branch; not playtested.
- **Related feature/docs:** `COMBAT.md` §7.4; `FIRE-BOMBS.md`; `CHANGELOG.md` (2026-11-07 jj)

### Decision
1. Asked whether the fire special's two bombs should go after FIRE BOMBS the move: "I don't think we're gonna have a special attack. It's going to be each [follower] has at max a primary attack and alternate attack and a card special attack and a ultimate ability".
2. A follower no longer fires its element's special (all elements). Its attacks: its primary (the everyday hit), at most one alternate (a chosen mode), a card's special attack (the SPECIAL ATTACK slot) and its Ultimate.

### Follow-up
The special functions (and the fire bombs they threw) stay in the code, unused; taking them out is a cleanup for later, on the owner's word.

## DECISION: A Mage winds up its everyday shot

- **Date:** 2026-11-07
- **Status:** Approved (the rule); the number (12 frames) and attack speed shortening it are the agent's, provisional. Implemented and tested in build `2026-11-07kk`, on the branch; not playtested.
- **Related feature/docs:** `COMBAT.md` §7.4; `CHANGELOG.md` (2026-11-07 kk)

### Decision
"mages have to wind up their normal attack as well, but it's a really fast wind up and they can't move while they're doing it": a short rooted wind-up before each everyday shot, then the shot; the rest after it unchanged.

## DECISION: The Ant Nest, step A: the egg cavern beyond the arena's south rubble

- **Date / build:** 2026-11-07, build `2026-11-07ll`, branch `claude/start-game-project-HSh7Z`.
- **Context:** the owner: "Can we finally create the nest layer? [...] I want to use it to test the player and squad combinations and different moves against a boss ant that's huge." Asked where it lies: "the nest would be in the against the wall of the arena that the southernmost wall and it is beyond the rubble in a new room"; the room: "Big egg cavern".

### Decision
- The Nest is a new room beyond the arena's south rubble: an interior (`nest_area`), a big egg cavern of sixteen tiles by twelve. Its way in is the hole a fire technician drills through `rubble_arena_south` (a portal shut until the rubble is drilled through); a tunnel mouth in its north wall leads back up.
- It takes the place of the sketch's open "Nest area" outline south of the arena (unreachable, its bottom wall a guess): superseded by the owner's placement. The room keeps the id `nest_area`, which THE ANT QUEEN's row in js/bosses.js already names.
- The way in is the drilled hole itself, walked into (the spec first said "a burrow in the arena floor": the agent's wording, changed while building, since the hole is already drawn in the rock).

### Chosen by the agent (provisional)
- The zone tag "Ant Nest"; the room built 96 tiles south of where it is drawn; the tunnel mouth's look; the dressing (seven egg clusters, four brood holes, five resin sheets, two resin pools, the lights).

### Status
Implemented and tested (tests/nest.js and the updated facility suites); not playtested. Steps B (THE ANT QUEEN) and C (the console) are designed in docs/NEST.md.

## DECISION: The Ant Nest, step B: THE ANT QUEEN

- **Date / build:** 2026-11-07, build `2026-11-07mm`, branch `claude/start-game-project-HSh7Z`.
- **Context:** the owner chose THE ANT QUEEN, her moves ("Mandible crush, Tremor stomp, Brood call") and her size and toughness ("Huge, medium fight": about three times the Toxic Queen's size, a fight of one to two minutes with a good squad).

### Decision
- THE ANT QUEEN is the `nest` row of the existing boss table (js/bosses.js), not a new system: a `test` boss with `moves`.
- Her three moves are all she has (no plain bite, no species special), each on its own timer, each telegraphed on the floor (a wedge, a ring).
- A fresh queen whenever you come down and she is not alive; held to the Nest; nothing paid and nothing unlocked by her (the Nest is a test ground; the spec's open question on rewards says none while it is).

### Chosen by the agent (provisional)
- Level 10; 1.6 times the boss block's health (measured: 15 to 18 damage a second from three evolved level-15 followers; a full fight with her moves on lasted 141 s at 2 times, without the player's attacks); body 1.2 tiles; the crush 0.4 × power, 0.9 s, every 6 s; the stomp 0.25 × power, 1.2 s, every 12 s, thrown back; the brood 3 ants every 25 s, at most 6.
- A knock no longer carries the player through a doorway (found in the measured fights: her hits shoved the player up the tunnel mouth).
- First tuning, recorded: her first numbers (the crush at 1.6 × power, a plain bite, 4 ants every 20 s up to 8) killed level-15 followers in one crush and the fight never ended; they were cut before the build.

### Status
Implemented and tested (tests/nest.js); not playtested. Step C (the console) is next.

## DECISION: The Ant Nest, step C: the test console

- **Date / build:** 2026-11-07, build `2026-11-07nn`, branch `claude/start-game-project-HSh7Z`.
- **Context:** the owner chose the console's tools ("Damage meter, Boss reset, Squad builder") and a temporary test squad ("any form, element and level for three test followers that exist only in the Nest and vanish when you leave; your real squad waits outside, untouched").

### Decision
- A station in the Nest (the existing station system) opens a panel (js/nestconsole.js): the boss reset at a picked level, the test squad, the damage meter.
- "Waits outside, untouched": the real squad is taken out of the world while the test squad is in (nothing can touch it) and kept in the save; it is put back beside the player when the test ends or the player leaves the Nest.
- Test followers are never saved, never revived and pay nothing; a form picked unevolved stays unevolved.

### Chosen by the agent (provisional)
- Levels 1 to 30 for the queen and the test followers; the default picks (Quillstone, Thunderhead, Hammer Slug at 15); the meter's kinds (P, A, S, yours) and its place on the screen; the queen's picked level lasting for the session.

### Status
Implemented and tested (tests/nest.js); not playtested.

## DECISION: The card picker in the roster

- **Date / build:** 2026-11-07, build `2026-11-07oo`, branch `claude/start-game-project-HSh7Z`.
- **Context:** the owner asked to "see information about the cards when I'm equipping them to the creatures". When shown the first version, the effect text in the roster's drop-down lists, the owner chose a pop-out instead: "a separate pop-out menu could show up when the user is in the roster and they're hooking up cards, and then whenever they hit selected card slot or an empty card slot, a sliding list of card arts appears in the middle of the screen in a pop-out. You can scroll through and select which one you want to put on" ("Yes" to go ahead).

### Decision
- **Where it opens:** every card slot in the roster opens the picker (js/cardsui.js `cardPickOpen`) in place of its drop-down list. That is a follower's CARD 1, CARD 2 and SPECIAL ATTACK, and the player's two slots.
- **What it shows:** each card in full, using the CARDS screen's 3D card and its CSS.
- **Which cards:** the same cards and the same rules as the lists they replace:
  - EMPTY comes first;
  - the worn card is marked;
  - a card that does not fit says why.
- **Pick and close:** a tap puts the card on and closes the picker; closing it any other way changes nothing.
- **The HUD's member card:** it keeps its short list (not part of the request). Each card in it now shows what it does under its name.

### Chosen by the agent (provisional)
- The box's look: gold, about 1,120 px wide, with the cards at the CARDS screen's size.
- The line under each card (WORN, why not, or its kind and rarity).
- The ‹ › arrows, hidden on a phone.
- The worn card's effect on a line under its roster slot.

### Status
Implemented and tested (cards, squadfly, crystalline, packs, playercards and cardart suites); seen in screenshots; not playtested.

## DECISION: The pop-outs show only the cards that fit, in short text

- **Date / build:** 2026-11-07, build `2026-11-07pp`, branch `claude/start-game-project-HSh7Z`.
- **Context:** asked whether the HUD's member card should open the same art picker, the owner answered: "Just make it to where the pop-outs don't display cards that aren't available to the follower, and use shortened text."

### Decision
- **Only what fits:** the roster's card picker and the HUD member card's lists show only the cards the slot can take, plus EMPTY and the worn card. This replaces dimming a card that does not fit and saying why; the build `oo` decision above is superseded on that point.
- **Off when nothing fits:** a slot with nothing on it and no card that fits is off and says NO CARD FITS.
- **Short text:** both pop-outs, and the line under a roster slot, show each card's short text (js/cards.js `equipShortText`).
  - It is built from the same numbers as the full text.
  - A text of 30 letters or fewer stays as it is.
  - The CARDS screen keeps the full text.
- **The picker's own lines** are shorter too: no sub-line under CARD n or YOUR SLOT n; TAP A CARD TO PUT IT ON.
- **The HUD's ATTACK list** has one shorter line: LOCKED ON · WINDS UP IN PLACE.
- The fit rules themselves (js/cards.js `equipWhyNot`, `equipSpecialWhyNot`, `equipPlayerWhyNot`) are unchanged.

### Chosen by the agent (provisional)
- Every short text's wording, e.g. ICE ROUNDS · SLOW, FREEZE, SLOWER GUNS or FIRE GHOST 4 S, THEN A BLAST · WAIT 15 S.
- The 30-letter limit for keeping a text as it is.

### Status
Implemented and tested (cards, squadfly, playercards, packs, crystalline and nearby suites); seen in screenshots; not playtested.

## DECISION: The Server Room, the Warehouse, one repair at the junction, Side Quest and the catwalks' ledge
- Date and build: 2026-11-07, build `2026-11-07qq`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "make the computer lab ... a dark server room, and ... the showroom ... a little warehouse ... include all the elements that would be in those two rooms that are pertinent to the [tutorial] ... there's no relay stations that need to be repaired. It's just one spot on the map that needs to be repaired, and you need to obtain a module to repair it somewhere on the map. And you have to get the help of a NPC like side quest to retrieve the item ... in the catwalks, and side quest's ability is to fly." Then, with an annotated screenshot: "a ledge that goes down that the player can only move to jump off of to get down ... side quest[] utilize that walk as he gets down after retrieving the item to show the player how it works, and remove the back retrieval launcher spot".
- Answers: the repair spot is the **server room junction**; the relays become **smaller wall nodes**; the helper is **Side Quest himself**; he waits **under the catwalks**; of the launcher, **only its way back** goes.

### Decision
- The Front Lobby is a dark **Server Room**; the Show Room is a **Warehouse**. Each keeps its doors, egg, supply cases, fuel cells (Server Room) and mech bay (Warehouse).
- **One repair**: the MAIN POWER JUNCTION in the Server Room needs the POWER MODULE; installing it turns all six relays on. Relays are wall nodes; nothing is repaired at them; the relay kit is gone.
- The tutorial's relay step is three steps: FIND THE BROKEN JUNCTION, GET THE POWER MODULE, REPAIR THE JUNCTION (nine in all). The Technomancer's stage loses RESTORE ANOTHER RELAY.
- **Side Quest** waits by the catwalks, flies up for the module, comes down by the catwalks' **ledge** to show it, hands the module over, and goes back to the Sewers (shop and lines as before).
- **The ledge** is the one way down from the catwalks for anyone up there. The Arena Catwalk launcher keeps throwing followers up; its broken section is gone.
- Old saves: mapped by step id; a save past the relay step counts the junction as repaired.

### Chosen by the agent (provisional)
- The Server Room's dimness (0.42), the rack LEDs, both rooms' layouts, the nodes' places.
- Side Quest's lines, timings and walk speed; the ledge's place and its landing four tiles out (so the camera sees the drop); the ledge's look.

### Status
Implemented and tested (the nearby suites and a browser run of the whole trip); not playtested.

## DECISION: EQUIP NOW from the collection and a pack's reveal
- Date and build: 2026-11-07, build `2026-11-07rr`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "there needs to be an equip now feature that whenever you open up a new pack or whenever you're looking through your collection, you can select equip now and it pulls up a sliding roster menu where you can select the follower that you want to equip the card to, and it shows the creatures that have two cards that you are able to replace the card with, and it shows a new feature that allows you to switch the cards from that menu as well."

### Decision
- **EQUIP NOW** under a card of the collection (its stage) and under each card a pack reveals opens a pop-out of the followers the card fits, in a sliding row, each with its slots.
- A follower with two cards is shown too: each of its slots offers **SWITCH**, which puts the new card in place of the one there.
- The slot rules are the roster's (`equipWhyNot`, `equipSpecialWhyNot`, `equipPlayerWhyNot`); a Player card goes on YOU, a card attack in a SPECIAL ATTACK slot.

### Chosen by the agent (provisional)
- **SWITCH** is read as "replace the card in that slot"; the card switched off stays yours (in the hand or found), worn by nobody until put on again. If "switch" meant something else (e.g. swapping a card between two followers), it is a small change.
- Only the followers the card fits are shown (as the pop-outs since build `pp`).
- The box stays open after a card goes on, so the same card can go on more followers (superseded 2026-12-25 in the players' game: a card is on one creature at a time, above); ✕, a tap outside or Escape closes it.
- A card kept for good but not in the hand goes into the hand as it goes on, while the hand has room; with a full hand EQUIP NOW is off (YOUR HAND IS FULL (3)).
- The look: teal box and buttons, amber SWITCH, gold WORN ✓; the button sits under TAKE INTO THE RUN.

### Status
Implemented and tested (`tests/equipnow.js` and the nearby card suites); seen in screenshots; not playtested.

## DECISION: Second attacks for every follower; the Ultimates on the squad cards
- Date and build: 2026-11-07, build `2026-11-07ss`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Skip the redesign, let's inherit second attacks on all the followers and have more visible ultimate bar on followers and access to use them", then "Inherit from the design notes".
- Answers: the eight forms the design notes (`NEXT-PHASE-ROADMAP.md` §12.3, `COMBAT.md`) give no second attack get **"BASH for now"**; the notes' changes to two followers: **"Apply both"**; the Ultimates: **"Squad cards + world"**. Earlier the same day: BASH was "Ram and knock back", the unevolved follower's alternate.

### Decision
- Every follower has a second attack, chosen as a locked mode as before. The eight forms without one, and every follower before it evolves, have BASH until each gets its own.
- The Static Orb's PINBALL is replaced by CAPACITOR DISCHARGE (stationary charging, released by the player). The Rotshard's CORRODE SHOT is its everyday shot; ROTTEN DECOY its second attack.
- Each squad card shows its follower's Ultimate meter; full, a tap on it fires the Ultimate. The bar over each follower is bigger and glows when full. The double-tap stays.
- The unevolved follower's redesign (the owner's sketch, modelled as No. 890) is set aside: "Skip the redesign". Its model is not in the repository.

### Chosen by the agent (provisional)
- BASH's numbers (reach 1.8 tiles, 1.5 × attack, 1 tile push, 0.5 s stun, 4 s wind-up) and that a Mage locked on it walks in.
- CAPACITOR DISCHARGE's numbers (a charge each 1.5 s, 4 at most, 2-tile reach, 2.5-tile hops, 1 + charges targets, 0.5 × attack × charges each), that it may move once full, that RETREAT stops the charging, and its release from the squad card's chip and INFO.
- The meter's look and the cards' new heights; the world bar's size.

### Status
Implemented and tested (`tests/secondattacks.js` and the updated suites); not playtested. On main at the owner's word. **The owner accepted it as it is, 2026-11-07:** "From this point, it looks pretty good. I'm gonna say go ahead and pass it, whatever it is" (BASH stays on followers before they evolve; the numbers stay provisional until played).

## DECISION: Electric converts into MAGNETIC; today's electric Brawler becomes the MAGNETIC Brawler
- Date and build: 2026-11-07, after build `2026-11-07ss`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "We are changing the electric brawler, but we're keeping the design for it for another creature, and its moves and everything. So what we're gonna do is, you know about Bloom. Well, we're making the same sort of dynamic for electricity. Electricity is going to be able to be converted into magnetic, okay? And then the electric brawler is going to be the new magnetic brawler. And then the electric brawler is going to be something new. So just keep this in your head in case you come stumble across something confusing in the future."

### Decision
- MAGNETIC comes from electric as BLOOM comes from toxic (`CONVERSION.md` §13).
- The electric Brawler's current design, the STATIC ORB (design No. 781) with its moves, is kept and becomes the MAGNETIC Brawler.
- The electric Brawler gets a new design.

### Status
Approved direction; not designed in detail; not implemented. Until it is built, the STATIC ORB stays the electric Brawler in the code, docs and tests. The open points are in `CONVERSION.md` §13.

Later the same day the owner sent the new electric Brawler's look, a whiteboard sketch, and set the Static Orb aside for now ("if you just wanna throw him to the side for now"). Its model, No. 900 (`design/evolutions/forms36.js`), is in review (`docs/ART-PROCESS.md`: one piece first). On 2026-11-08 the owner rejected No. 900 ("Those look awful they should look like a mix between a centipede and a salamander"), named the creature **ELECTRO SKINK** and gave it **BASH for now**. No. 901 (a many-legged centipede) was rejected too ("It's only supposed to have two legs, and it only has the long skinny body flattened like a centipede other features are like a salamander"; "4 legs total"; "No spots on the back"); No. 902 (a four-legged salamander with a face, eyes and jointed legs) was rejected too ("No face or eyes just a rounded off head and and a single arch for the legs"); No. 903 (a rounded-off head, four single-arch legs, the long flat body and the bolt tail) followed; on its tail: "The tail should gradually change colors at the end and have that electric lightning bolt definition. It shouldn't look like a number one fan hand sign". No. 904 (the tail fading into a glowing yellow, its end a zig-zag bolt): "The shape is right"; "it's really fast"; "maybe he moves like a fish, like a slippery eel, but also legs"; "Okay, that's good. Send it." **Built in build `2026-11-08a`:** the Electro Skink is the electric brawler (an eel's slither, legs paddling; pace 1.6 ×, the agent's number); the Static Orb is set aside (`aside: true`), kept whole by followers that have it, the magnetic brawler to be. Its everyday hit's type (Slashing for now), subclass (none yet) and Ultimate (the electric one for now) are open.

### Supersedes / superseded by
In part, `CONVERSION.md` §4's non-goal "No conversion but toxic into BLOOM, for now".

## DECISION: SUNDEW's look (No. 911); CONSUME is its Ultimate
- Date and build: 2026-11-08, after build `2026-11-08g`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "draft me some designs for the brawler next", "The bloom one."; on the drafts: "The left one tilted pitcher and feet like roots/tentacles", "Put the stem on the bottom of the barrel and no spikes on the bowl rim", "I like everything but the cauldron-like body. Can we make it look more like a flower that has teeth? Like a wilted flower that has teeth", "I just don't like the textures, really", "make sure whenever it uses its ultimate ability and it eats one of the enemy targets, that the petal close up. But the design looks solid right now as stationary and moving", "make him put the stem on the ground when he's consuming"; then "911, and make CONSUME his Ultimate".

### Decision
- SUNDEW, the BLOOM Brawler, looks like No. 911 (`design/evolutions/forms37.js`): a wilted black flower, six velvet petals veined in glowing pink round a mouth of pale fangs and a glowing throat, tipped forward on seven ringed root-tentacles; a stem from its base arching over it like a scorpion's tail to a little pink flower carrying a sawtooth blade-leaf (its slash).
- While it eats (CONSUME) its petals close into a throbbing bud and its stem withers to the floor round it; they open and rise again when the catch is out.
- CONSUME is SUNDEW's Ultimate, not a move every 15 seconds. Its other rules stand: any enemy but a boss; 5 seconds inside, hurt every second; 75% less damage while it holds one.

### Status
Approved (look and rule). Not implemented: BLOOM is not built. When it is: the form's sprite sheet (with a block of CONSUME frames), its entry, and CONSUME in `FORM_ULTIMATES`.

### Alternatives
The snail (No. 907); the pitcher (Nos. 906, 908); the glossy (909) and velvet-only (910) finishes; CONSUME every 15 seconds.

### Supersedes / superseded by
Supersedes, in `CONVERSION.md` §2, "Every 15 seconds, it swallows an enemy" and the first concept's body ("a black pitcher-shaped shell holding a pool of pink nectar") and its barbed lip.

## DECISION: The coral crab's REEF grows rock and crystal; its name for now
- Date and build: 2026-11-08, after build `2026-11-08g`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "Make reef grow rock and crystal. And the name should be coral crab for now."
- Context: the BLOOM Technician was conceived as a black crab carrying living coral (2026-11-02); its look has since been redrawn, in review, as a rocky tick with square pink crystals and crystal flowers on its back (No. 914, `design/evolutions/forms38.js`).

### Decision
- REEF fires little shards, and rock and crystal grow where they land, in place of coral. Its uses are unchanged: in a fight, an outcrop for 20 seconds that mends allies beside it, blocks enemies and can be stood on to cross a gap; outside a fight, rock and crystal the player climbs to new, higher areas.
- The Technician's name is "coral crab" for now (it was a working name).

### Status
Approved (rule and name for now). Not implemented: BLOOM is not built. Its look (No. 914) is still in review; REEF's numbers, the climbing's sites and the new areas are still open (`CONVERSION.md` §11).

### Alternatives
REEF growing coral (the 2026-11-02 concept).

### Supersedes / superseded by
Supersedes REEF's coral in "BLOOM's creatures: SUNDEW, the lotus lantern, the coral crab; MEND's strength" (2026-11-02).

## DECISION: The coral crab's look (No. 914); Crustacean; Crushing; REEF climbs to the catwalks
- Date and build: 2026-11-08, after build `2026-11-08g`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "914 crustacean crushing clause is fine, the player can climb to the cat walks and that's it for now" (read: No. 914; Crustacean; "crushing claws is fine").
- Context: asked whether No. 914 is final, whether the tick-like crab stays Crustacean, what its everyday attack is now that nothing on it clamps, and where REEF's rock and crystal can be climbed.

### Decision
- The coral crab looks like No. 914 (`design/evolutions/forms38.js`): a rocky tick: big, smooth, rounded plates of dark stone (cartoony), six big square pink crystals breaking out of its back with a pink glow radiating over the rock round them, crystal flowers scattered unevenly among them (each four to seven short square crystals round a stone centre), a brace of four crystals round its neck; a broad six-sided head with softly rounded edges, hung low, two ears of its stone growing out of its upper edges and curving back like small horns; four legs, each a short segment square out of its side and a long pointed leaf-spear stake.
- It stays Crustacean (its lean −1, as before).
- Its main attack stays Crushing; the model has no claws, so the crush is drawn as its head driving down.
- REEF's rock and crystal let the player climb up to the catwalks, and nowhere else for now; no new high areas for now.

### Status
Approved (look, subclass, attack, climbing's reach). Not implemented: BLOOM is not built. When it is: the form's sprite sheet and entry, REEF in `js/techabilities.js`, and the climb up to the catwalks. Still open: from where under the catwalks it can be climbed, how long the rock and crystal last, REEF's numbers.

### Alternatives
Nos. 912 and 913 (crabs with coral, 2026-11-08); every intermediate No. 914 (`CONVERSION.md` §12); new high areas for the climbing.

### Supersedes / superseded by
Supersedes, in the 2026-11-02 BLOOM creatures entry, the coral crab's coral on its back and its clamping claws (as drawn), and the climbing's "new, higher areas" (for now). Its climbing's reach (the catwalks alone) is superseded by "Connected systems: REEF climbs onto any high ground over ground the player stands on" (2026-11-08).

## DECISION: Connected systems: REEF climbs onto any high ground over ground the player stands on
- Date and build: 2026-11-08, after build `2026-11-08g`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "I really want to make these systems really connected, like how the ice bridges can freeze any part of water, and I want the coral reef to extend to all high ground that extends over ground that the player can interact with or stand upon."
- Context: earlier the same day the owner had answered "the player can climb to the cat walks and that's it for now". The Ice Technician's bridges (built in `2026-11-06k`) can be made on any water, not on marked sites.

### Decision
- REEF's rock and crystal let the player climb onto any high ground that extends over ground the player can stand on or interact with, wherever it is, as an ice bridge can be made on any part of water: no marked sites.
- On today's map (checked on the map data, build `2026-11-08g`): the catwalks' whole west edge over the arena floor (their railing, about 18 tiles), and the observation deck's edge over the arena floor (its cliff, about 9 tiles, behind the deck's glass: whether the glass lets a climb through is open). Nothing else qualifies today: Teleport Room 2 is walled in and the stair room's open side already has its stairs, the tanks' tops are not floor, and the Sewers and the Nest are on one level each (the dam stands over water, which no one stands on). Any high ground added later qualifies the same way, with no extra data.

### Status
Approved (the rule). Not implemented: BLOOM is not built. Open (`CONVERSION.md` §11): who may climb, both ways or one, how long a climb lasts, whether the deck's glass lets one through, whether high ground over an ice bridge counts while the ice holds, and whether the "connected" rule is meant for every technician's utility (the owner named the ice bridges and REEF).

### Alternatives
The catwalks alone (the owner's answer earlier the same day); marked climbing sites, as the Kinetic Launcher's deploy spots are.

### Supersedes / superseded by
Supersedes the climbing's reach in "The coral crab's look (No. 914); Crustacean; Crushing; REEF climbs to the catwalks" (2026-11-08): the catwalks alone.

## DECISION: Crustacean renamed Spine-legged; the Electro Skink and the Blight Spider join it
- Date and build: 2026-11-08, build `2026-11-08h`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Also, I want to rename the crustaceans to spine-legged to include electroskink and the toxic spider".
- Context: the five subclasses came from the owner's roster chart (2026-10-30): Crustacean (Quillstone, Seeper), Mollusk, Elemental, Drone (it held the Blight Spider), Jelly. The Electro Skink, built in `2026-11-08a`, had none (an open question).

### Decision
- The Crustacean subclass is named **Spine-legged** (id `spinelegged`, label SPINE-LEGGED). Quillstone and Seeper stay in it; the Electro Skink joins it, and the Blight Spider moves to it from Drone. The coral crab (BLOOM, designed) is in it too.
- Its rules are the Crustacean's, unchanged: weak to Crushing and Earthquake, resists Slashing and Piercing; lean −1. Its four cards (CHITIN SCALE, BARNACLE BRACER, PINCER CLAMP, TIDE SHELL) keep their names, effects and ids (saves unchanged), and now fit the four. Its look (CHITIN AMBER, a crab shell's crust, a crab emblem) is unchanged.

### What this changes in play
- The Electro Skink: from no subclass to Spine-legged: now weak to Crushing and Earthquake and resisting Slashing and Piercing; lean 0 to −1 (its ATK up 10%, its SP.ATK down 10%); the Spine-legged cards fit it.
- The Blight Spider: from Drone to Spine-legged: its weaknesses go from Crushing and Elemental to Crushing and Earthquake, its resistances from Piercing and Projectile to Slashing and Piercing; lean 0 to −1; the Drone cards no longer fit it (a Blight Spider wearing one has it taken off and back in the hand, as when any card stops fitting), and the Spine-legged ones do.

### Status
Implemented and tested in build `2026-11-08h` (tests: cards, damage, series2, series2abilities, speciesart, cardart, bible, classcards, packs). Not playtested.

### Alternatives
Keeping the name Crustacean; a new subclass beside it.

### Supersedes / superseded by
Supersedes the chart's Crustacean name and the Blight Spider's Drone tag (the owner's roster chart, 2026-10-30), and answers the Electro Skink's open subclass.

## DECISION: The purification module is the conversion machine; its two pop-ups; built in stages
- Date and build: 2026-11-08, build `2026-11-08i`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "the purification module within the sewers, after it's been installed by the player, is the place where if the player brings a toxic creature on their squad, or a toxic creature is holding the area, then the player can interact with the machine, and a new pop-up menu comes shows up, and each creature who can convert is in a roster view, and the player can scroll through and pick the one that they want to convert, and then another pop-up menu shows up and shows the stats, stat conversion, and the roster card of the new creature that would be converted into." Asked further, the owner chose "Only toxic ones there", "Same stats, show changes" and "Stages, menus first".

### Decision
- The conversion apparatus is the purification module itself, once the player has installed it (no separate apparatus).
- It is used when a toxic follower is in the squad or holding the Sewers. Its first pop-up lists the toxic followers there, in a roster view to scroll; its second shows the one picked: its stats (unchanged, side by side), what changes, and its roster card as it would be.
- Built in stages: first BLOOM as an element, the machine, both pop-ups, and the conversion of an unevolved toxic follower; the BLOOM forms come next.

### Status
Implemented in build `2026-11-08i` (tests/conversion.js; not playtested). The agent's readings, offered to confirm: it converts once the module's cycle has run (the water clean), not during the queen's fight; MEND counts the BLOOM follower itself; an unevolved BLOOM follower hits plainly, has no Ultimate and waits for its form; BLOOM's texture, emblem and icon (square pink crystals) as placeholders. **Confirmed by the owner, 2026-11-08: "Your calls were correct".** A toxic Technician waits for REEF (the coral crab's stage).

### Alternatives
Every toxic follower listed wherever it is; stats that change on conversion; one bigger build with SUNDEW and the coral crab; a preview only.

### Supersedes / superseded by
Supersedes, in "BLOOM's creatures ..." and `CONVERSION.md` §2 (2026-11-02), the apparatus as a separate machine beside the module, handed over when the quest is finished.

## DECISION: BLOOM's Mage is a little shrub
- Date and build: 2026-11-08, after build `2026-11-08i`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: a pencil sketch, sent with no words; asked what it was for, "BLOOM's Mage"; then "It's a little shrub that has vines coming out the bottom of it that inch it along to cover ground, and it has the rot shard poking out the back, which is now converted into pink for the bloom. It's mage." On the first render: "No eyes. Just straight texture."

### Decision
- BLOOM's Mage is a little shrub: vines from its underside inch it along over the ground, and the Rotshard's crystal (the toxic Mage's) pokes out of its back, now BLOOM's pink.
- No eyes and no face: its texture covers it all round.

### Status
Approved (the concept). Its look is in review: drafts No. 919 (spikes) and No. 920 (leaves), `design/evolutions/forms39.js`. Not implemented: BLOOM's forms are not built. Its subclass (Elemental), main attack (seed-light) and SEEDFALL are the lotus lantern's and stand until the owner says otherwise; whether they fit, and its name, are open (`CONVERSION.md` §11).

### Alternatives
The lotus lantern (a floating black lotus, its petals pink crystal round a glowing heart, 2026-11-02); the sketch's eyes.

### Supersedes / superseded by
Supersedes the Mage's body in "BLOOM's creatures: SUNDEW, the lotus lantern, the coral crab; MEND's strength" (2026-11-02). Partly superseded by "BLOOM's Mage holds its vines out and attacks with them; it shuffles to move" (2026-11-08): the vines no longer inch it along.

## DECISION: BLOOM's Mage holds its vines out and attacks with them; it shuffles to move
- Date and build: 2026-11-08, after build `2026-11-08i`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: "It doesn't need that little shard at the top anymore. The crystal by itself is enough of a character with inside of the bush. It needs to have the little tentacles. They need to be vines that have thorns on them. And they need to whip out in front of the character."; "Make the vines and the thorns black."; "Design notes, it doesn't crawl with its tentacles. It attacks with them and whips them out idly."; then "Actually, I think I like the idea of him holding his tentacles out, but not using them to crawl. He kind of shuffles around to move."

### Decision
- Its two vines are black, with thorns, and out in front of it. It holds them out; it does not crawl on them.
- It attacks with its vines, whipping them out in front of it.
- It shuffles about to move.
- The crystal out of its back has no black shell shard on it.

### Status
Approved (the owner's design notes). Drawn in the drafts, Nos. 919 and 920 (`design/evolutions/forms39.js`), in review. Not implemented: BLOOM's forms are not built. Open (`CONVERSION.md` §11): the vine attack's damage type (the lotus lantern's seed-light was Elemental; the type sets the form's lean, +2 if Elemental, +1 if not), and whether its subclass (Elemental) and SEEDFALL still fit. *(Answered the same day by "BLOOM's Mage's kit: SEED SHOT and SEEDFALL; its Ultimate open": SEED SHOT is Elemental, its lean +2; SEEDFALL stays, as its alternate.)*

### Alternatives
The vines inching it along (the owner's first words on the sketch); whipping them out idly (the owner's first design note, revised by the next before it was drawn); the Rotshard's black shell shard on its crystal; plum vines.

### Supersedes / superseded by
Supersedes, in "BLOOM's Mage is a little shrub" (2026-11-08), the vines inching it along; and the lotus lantern's seed-light as its main attack.

## DECISION: BLOOM's Mage's kit: SEED SHOT and SEEDFALL; its Ultimate open
- Date and build: 2026-11-08, after build `2026-11-08i`, branch `claude/start-game-project-HSh7Z`. No game code changed.
- The owner's words: asked how the shrub could be a Mage and what kit it could have, from the options offered: "1, 1, and the ultimate is still in question".

### Decision
- Main attack, **SEED SHOT** (a working name): its everyday shot, with a Mage's quick wind-up. Its vines rear and crack like a sling, flinging a glowing pink seed. Elemental, so its lean is +2 (Elemental subclass, Elemental main attack).
- Alternate, **SEEDFALL**, as designed for BLOOM's Mage (2026-11-02): glowing seeds rain on an area; enemies there are hurt, allies there are mended.
- Its Ultimate: open.

### Status
Approved (the kit's main attack and alternate). Drawn in the drafts' attack (Nos. 919 and 920, `design/evolutions/forms39.js`), in review. Not implemented: BLOOM's forms are not built. Open (`CONVERSION.md` §11): its Ultimate; SEED SHOT's and SEEDFALL's numbers; its name.

### Alternatives
For its main attack: THORN SLING (a thrown thorn, Projectile, +1), a long lash (Slashing). For its alternate: SNARE, THORN VOLLEY, BRAMBLE. For its Ultimate (offered, still open): OVERGROWTH, BRIAR CAGE, FULL BLOOM.

### Supersedes / superseded by
Answers the vine attack's open damage type in "BLOOM's Mage holds its vines out and attacks with them; it shuffles to move" (2026-11-08).

## DECISION: BLOOM's Mage (No. 920) approved and built as the LITTLE SHRUB
- Date and build: 2026-11-08, build `2026-11-08j`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Let's go"; asked what to start (the shrub into the game, all three BLOOM forms, or builds h and i to main): "Shrub into the game" (the option read: take No. 920 as BLOOM's Mage, approved, and build it; numbers the agent picks marked provisional; its Ultimate waits).

### Decision
- BLOOM's Mage looks like No. 920 (`design/evolutions/forms39.js`); No. 919 is retired.
- It is in the game: a BLOOM Mage evolves into it; an evolved toxic Mage converts into it; SEED SHOT its everyday shot, SEEDFALL its alternate, no Ultimate yet.

### Status
Implemented in build `2026-11-08j` (tests: conversion, followercombat, evolution, moves, damage, cards, bible; a browser check in the real game). Not playtested. Agent's calls, to confirm: its working name LITTLE SHRUB; its size (about seven tenths of the other Mages' height); SEEDFALL's numbers (provisional) and that it mends your followers, not the player; every BLOOM shot drawn as a pink seed; BLOOM's forms left out of the title screen's crowd.

### Alternatives
All three BLOOM forms in one build; pushing builds h and i to main first.

### Supersedes / superseded by
Answers the Mage's look in "BLOOM's Mage is a little shrub" (2026-11-08); builds on "BLOOM's Mage's kit: SEED SHOT and SEEDFALL; its Ultimate open".

## DECISION: SUNDEW built (No. 911); CONSUME as its Ultimate
- Date and build: 2026-11-08, build `2026-11-08k`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Draft SUNDEW next"; asked what to draft (SUNDEW into the game, its game sprite first, or new look drafts): "SUNDEW into the game" (the option read: build it as the shrub was; its slashing blade-leaf, BASH as its alternate for now, CONSUME as its Ultimate, the numbers the agent picks marked provisional).

### Decision
- SUNDEW is in the game with its approved look (No. 911) and rules: CONSUME its Ultimate (an enemy, not a boss, swallowed for 5 s, bitten every second, spat out if alive; 75% less damage while it holds one).
- Its alternate is BASH for now; its everyday hit the blade-leaf's slash; Mollusk.

### Status
Implemented in build `2026-11-08k` (tests: followercombat, conversion, evolution, cards, damage, crystalline, bible; a browser check in the real game). Not playtested. The agent's calls, to confirm: CONSUME's reach (2 tiles) and bite (0.5 × power a second), the bite Elemental, and SUNDEW standing still while it digests.

### Alternatives
Its game sprite first, for review; new look drafts.

### Supersedes / superseded by
Builds on "SUNDEW's look (No. 911); CONSUME is its Ultimate" (2026-11-08).

## DECISION: The owner's answers on BLOOM and REEF: THORNWHIP, PINK THICKET, REEF's climbs, the connected rule, REEF PILLAR
- Date and build: 2026-11-08, build `2026-11-08l` (the built ones), branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Prompt me questions one by one"; then, question by question, the owner's answers, 2026-11-08 (asked one by one: "Prompt me questions one by one"): SUNDEW "Stays put" while it digests; CONSUME's numbers kept (2 tiles, 0.5 × power a bite); its bites Elemental; BLOOM's Mage named **THORNWHIP** (it came in as the LITTLE SHRUB); drawn at the other Mages' height ("Match the other Mages"); SEEDFALL heals "Followers only" (its numbers: the question skipped, still provisional); BLOOM's forms shown on the title screen ("Show them"); THORNWHIP's Ultimate the owner's own design, **PINK THICKET** ("How about a seed is shot a big seed that is shot at the enemy and it grows into patchy pink leaves bushes and enemies. There are bound and damaged and the damage is converted into healing aura for the area."), its healing "Shared out"; REEF's climbs: "Player and followers", "Both ways", lasting "Until the next one", the deck's glass stops it ("No, the glass stops it"), not from an ice bridge ("No"); the connected rule for "every Technician"; REEF's fight numbers: "You pick, provisional"; the coral crab's Ultimate the owner's own design, **REEF PILLAR** ("A giant spike erupts from the ground between the target and the technician the crystal heels solely", read as "Blocks and heals only"); then "Build these answers".

### Decision
- SUNDEW stays put while it digests a CONSUME catch; CONSUME's numbers (2 tiles, 0.5 × power a bite) and its Elemental bite are kept.
- BLOOM's Mage is THORNWHIP, at the other Mages' height; BLOOM's forms appear on the title screen; SEEDFALL heals your followers only.
- THORNWHIP's Ultimate is PINK THICKET (the owner's design): a big seed that grows into patchy pink-leaved bushes; enemies there bound and damaged; the damage shared out as healing among your followers there, the most hurt first.
- REEF's climbs: you and your followers, both ways, standing until the coral crab makes the next; not through the deck's glass; not from an ice bridge. REEF's fight numbers: the agent's, provisional, when built.
- The connected rule (a utility works on every place of its kind, no marked sites) is for every Technician's utility.
- The coral crab's Ultimate is REEF PILLAR (the owner's design): a giant crystal spike between its target and the crab, a wall that blocks the enemy's way and heals allies near it, hurting no one.

### Status
Built in build `2026-11-08l`: THORNWHIP's name and size, the title screen, PINK THICKET (its numbers the agent's, provisional). Recorded, to build with the coral crab: REEF's climbs and numbers, REEF PILLAR. The connected rule: a direction, no utility changed yet. SEEDFALL's numbers: still provisional (the question skipped).

### Alternatives
Offered and passed over: the Ultimates listed in `CONVERSION.md` §2; for REEF, the player alone or everyone climbing, up only, 20 s or for good, through the glass, from an ice bridge; for the size, keeping it little or smaller; keeping BLOOM off the title screen.

### Supersedes / superseded by
Answers the open questions of "BLOOM's Mage (No. 920) approved and built", "SUNDEW built (No. 911); CONSUME as its Ultimate" and "Connected systems: REEF climbs onto any high ground over ground the player stands on" (2026-11-08); the working name LITTLE SHRUB is replaced by THORNWHIP.

## DECISION: The coral crab built, with REEF (its outcrop and its climbs) and REEF PILLAR: the agent's numbers and readings
- Date and build: 2026-11-08, build `2026-11-08m`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Coral crab into the game next", after the answers built into build `2026-11-08l`'s record: REEF's climbs for "Player and followers", "Both ways", "Until the next one", "No, the glass stops it", "No" (from an ice bridge); the connected rule for "every Technician"; REEF's fight numbers "You pick, provisional"; REEF PILLAR, the owner's design, "Blocks and heals only".

### Decision
- The coral crab (No. 914; its sheet from No. 923) is BLOOM's Technician in the game. A BLOOM Technician evolves into it; a toxic Technician converts, an evolved one (the Blight Spider) into the coral crab. Its attacks Crushing, its alternate BASH, Spine-legged.
- REEF, on the ◆ REEF chip, 60 s: a tap on floor it can see on its own floor grows an outcrop for 20 s that enemies cannot pass and that mends your followers beside it; a tap on high ground across an edge grows a climb.
- The climbs go wherever the map has high ground over floor, read from the map itself: an edge between two stretches of floor at least a tile of height apart, with the raised floor's open face between them (the railing frame under the catwalks, the cliff under a deck) and no glass, neither end on ice. Today: the catwalks' west edge over the arena.
- You and your followers go over a climb both ways; you go over at the end of a walk onto its end or from its tag, not by walking past it, and you step off where it set you down before it takes you back. One per coral crab; saved, as the ice bridges are.
- REEF PILLAR: three of REEF's outcrops in a row across the line between the crab and the nearest enemy it can see, a giant spike in front of the enemy and a lesser one either side; they block as an outcrop does, mend your followers near them, and hurt no one.
- The agent's numbers, provisional: the outcrop 0.8 tiles round, its mend 1% every half second within 1.5 tiles; the shards' 16 frames; a climb's foot 3 tiles out; REEF PILLAR's reach 7 tiles, 1.2 tiles in front of its target, spikes 0.9 and 0.6 round and 1.1 apart, 10 s, 2% every half second within 2 tiles.
- The agent's readings, to confirm: "stood on to cross a gap" as your side walking over the outcrop (no stepping stone on water, which is the ice bridge's); the mending reaches your followers, not the player (as SEEDFALL's); the outcrop and the pillar stop movement only, not shots or bites.

### Status
Built in build `2026-11-08m` and tested (`tests/reef.js`; `tests/conversion.js`); checked in a browser in the real game; not playtested. The numbers and readings wait for the owner (`CONVERSION.md` §11, item 10).

### Alternatives
For the climb's rule: marked sites (ruled out by the owner's connected rule); any edge between floors of different heights (it would make walled-in rooms climbable: Teleport Room 2 beside the catwalks, the warehouse). For using a climb: walking past its end takes you over, as the catwalks' ledge does (passed over: a fight on the arena floor under the catwalks could throw you up). For REEF PILLAR's wall: the Photonic Shield's line, which blocks attacks too (passed over: "Blocks and heals only" read as blocking the enemy's way, as REEF's outcrop does).

### Supersedes / superseded by
Builds on "The owner's answers on BLOOM and REEF: THORNWHIP, PINK THICKET, REEF's climbs, the connected rule, REEF PILLAR" (2026-11-08, build `2026-11-08l`).

## DECISION: The owner's answers on STONEPETAL, SUNDEW and REEF: STONEPETAL, STAKE RING, NECTAR STING, SWEET SCENT, REEF stopping shots
- Date and build: 2026-11-08, build `2026-11-08n`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Prompt me questions one by one", then the answers one by one; for SUNDEW the owner's own kit: "Primary attack is a lick stabbing attack, and the secondary attack is a sweet scent, taunt ability that lures enemies towards it or if the sun dues stockpile is full it heals and depletes it [to 0] now the lick replenishes the stock pile by 25% each"; then "Build these answers".

### Decision
- REEF's outcrop and REEF PILLAR stop enemy shots too, as cover does ("Stop shots too"); bites still reach over them.
- REEF's readings of build `2026-11-08m` kept: walk over the outcrop only, no stepping stone on water ("Walk over it only"); a climb used at the end of a walk or from its tag ("Walk's end or tag"); climbs only at open edges ("Open edges only"); its mending for your followers only ("Followers only"); REEF's and REEF PILLAR's numbers kept until a playtest ("Keep them").
- BLOOM's Technician is named STONEPETAL (it came in as the coral crab; its id `coralcrab` kept); its second attack is STAKE RING (of four drafts): it plants its legs and a ring of crystal spikes bursts up round it, hitting and pushing back every enemy right next to it (Piercing).
- SUNDEW's kit is the owner's: NECTAR STING, its everyday hit, the stem's blade stabbing like a scorpion's sting ("The stem's blade stabs"), Piercing, each sting adding 25% to its stockpile; SWEET SCENT, its second attack with a wind-up ("I like the puff and having the wind up"): a puff luring the enemies near it, or, the stockpile full, a heal for SUNDEW and your followers near it ("Both") that empties the stockpile; the stockpile shown as four pips over it ("Over it only"); the hit's name NECTAR STING; its sting drawn as No. 924 ("Bake it").
- The numbers of STAKE RING, SWEET SCENT and the stockpile are the agent's, provisional ("You pick, provisional").

### Status
Built in build `2026-11-08n` and tested (`tests/reef.js`, `tests/secondattacks.js`, `tests/moves.js`, `tests/conversion.js`); SUNDEW's sheet re-baked from No. 925. Not playtested.

### Alternatives
Offered and passed over: REEF movement-only, or blocking shots and bites; a stepping stone on water; any step onto a climb, or its tag only; any height difference as high ground; healing you too; for the coral crab's second attack, SHARD SPRAY, GEODE GUARD, FLOWER MINE (and BASH); for its name, GEODE TICK, QUARTZBLOOM, CAIRNBACK (and keeping CORAL CRAB); for SWEET SCENT, a standing scent or a tap from its squad card; for the heal, SUNDEW alone or your followers alone; for the sting, a tongue from its mouth (Piercing or Slashing); for the stockpile, the squad card or both; for the hit's name, LICK or STING.

### Supersedes / superseded by
Answers the readings of "The coral crab built, with REEF (its outcrop and its climbs) and REEF PILLAR: the agent's numbers and readings" (2026-11-08, build `2026-11-08m`). Supersedes SUNDEW's slash and BASH, and the coral crab's BASH and its working name.

## DECISION: The owner's answers on REEF, BLOOM breeding and BLOOM's cards: REEF's rock as a crate, BLOOM half of a toxic + fire brood, BLOOM's nine cards
- Date and build: 2026-11-09, build `2026-11-09a`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Prompt me questions one by one", then the answers one by one: "Stops everyone's"; "Keep it a chosen mode"; "Keep them all (Recommended)"; "Build it (Recommended)"; "Draft them (Recommended)"; "MEND's heal (Recommended)"; "DEWBURST: big MEND"; "Approve as drafted (Recommended)"; "SEED GUNNER: seedfall"; "GROVE ENGINEER: relays (Recommended)"; "HERBALIST: bites and pool (Recommended)"; then "Build these answers (Recommended)".

### Decision
- REEF's outcrop and REEF PILLAR stop everyone's shots, as a crate does ("Stops everyone's"): your side's too, with the crate's own-cover rule (a shot fired from right behind it passes over it); lobs fly over it; bites still reach over it.
- SWEET SCENT stays a chosen mode, as every second attack; BLOOM's moves' numbers (SEEDFALL, PINK THICKET, STAKE RING, SWEET SCENT and the stockpile) stay provisional until a playtest.
- BLOOM breeding goes in: once the purification module is installed and has run, a toxic + fire pair's offspring is BLOOM half the time (25% toxic, 25% fire).
- BLOOM's cards, drafted by the agent and approved: Pack 1's three make MEND heal more (SAP VEIN +25%, NECTAR HEART +50%) and its Precision card gives a big MEND (DEWBURST, 15% for ×3; BLOOM's status for ATTUNED CORE); the aura as drafted (THORN BAND +5%, PETAL SIGIL +7.5%, EVERBLOOM CROWN +10% and 10% a hit to MEND); the roles SEED GUNNER (every 5th shot that hits plants a small seedfall), GROVE ENGINEER (online relays mend the squad near them), HERBALIST (the clone's bites MEND; the serum's pool +50%). Dealt only once the purification module has run; the Side Quest sells the three roles from then, ◆1,000 each. Their numbers are the drafts' (provisional until a playtest); picked when building, inside the approved words: SEED GUNNER's SEEDFALL 1 tile round and its bite 0.2 × the gun's damage, GROVE ENGINEER's beat every 3 s ("every few seconds").
- The agent's reading, to confirm: the player's own strikes in a BLOOM role's element MEND nothing by themselves (their kits say what they mend).

### Status
Built in build `2026-11-09a` and tested (`tests/bloomcards.js`, `tests/reef.js`, `tests/followerprog.js`, and the card suites' counts). Not playtested. `CONVERSION.md` §2 ("BLOOM's cards"), §9 and §11.

### Alternatives
Offered and passed over: your side's shots passing REEF, as they pass the Photonic Shield ("Yours pass", the agent's recommendation, as built in `2026-11-08n`); SUNDEW stinging between puffs; the provisional numbers one by one; BLOOM breeding not yet, or another rule; BLOOM's cards later; for Pack 1's Unrefined and Refined, healing received or special attack; for its Precision card, ROOTSNARE (bind; the agent's recommendation) or THORNCOAT (thorns); for the aura, DEWBURST as the crown's extra, or other names; for the Gunslinger, BLOOM SHOOTER with dew (the agent's recommendation) or a steady mend; for the Technomancer, GROVE ENGINEER on the lamp or the arc; for the Mutator, HERBALIST's dew bites, or THORN GRAFTER (thorns).

### Supersedes / superseded by
Supersedes the enemy-only shot rule of "The owner's answers on STONEPETAL, SUNDEW and REEF" (2026-11-08, build `2026-11-08n`). Fills in "BLOOM's cards (the full set, each to be designed for the owner's approval)" (`CONVERSION.md` §2, decided 2026-11-02).

## DECISION: The owner's answers on BLOOM's readings, Ultimates, bonds and everyday hits: Ultimates are evolved forms' own, a bond is for breeding, unevolved followers hit plainly
- Date and build: 2026-11-09, build `2026-11-09b`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Prompt me questions one by one", then: "No heal from you (Recommended)"; "Keep them (Recommended)"; "Keep it (Recommended)"; "Keep the emblem"; on BLOOM's element move and Ultimate: "This is an issue. I'd like to look into further because this was implemented before followers had evolutions and now I'm kind of thinking that an ultimate is an evolved followers thing, and there are not ultimate that can be used across all classes in one element"; then "We need to flag every single creature that's evolved and does not have an ultimate and for now they just have a placeholder ultimate and followers who are unevolved do not have an ultimate and remove all data of elemental ultimate that aren't specific to a certain follower"; the placeholder: "Nothing yet"; on the DUO: "A pairing like this should only show a few hearts on top of the follower whenever they get really close to each other and it goes away until they interact with each other again and it doesn't stay active if they're right next to each other for long but the effect obviously at last for breeding, but the bonuses there is none other than breeding and the visual effect"; the hearts: "As drafted (Recommended)"; a fall: "Bond survives (Recommended)"; element moves: "Remove them all", then, corrected (the agent's question had said element moves were an unevolved follower's only; they are every Brawler's and Technician's everyday hit), "Unevolved only (Recommended)"; BLOOM's hit: "Full-strength hit (Recommended)"; "I just wanna say that the unevolved followers will keep their element and we'll figure out some new way to categorize them with different attack attacks secondary attack attacks later"; "Plain hit for now"; "Build these answers (Recommended)".

### Decision
- Confirmed: the player's own strikes in a BLOOM role's element MEND nothing; SEED GUNNER's and GROVE ENGINEER's numbers picked when building stay; BLOOM's egg stays as built; BLOOM's Pack 1 cards keep its emblem (no item pictures for now).
- An Ultimate is an evolved form's own. Unevolved followers have none. The element-wide Ultimates (electric's EMP, ice's BLIZZARD, flux's DISORIENT, toxic's SMOKE SCREEN) and everything only they used are removed; fire's VOLCANIC ERUPTION, the Ember Hood's own, stays as the Ember Hood's. An evolved form with no Ultimate of its own (the Electro Skink, and the retired forms kept for old saves) is flagged and has none yet: no meter, nothing fired, ULTIMATE · NOT DESIGNED YET on its INFO card.
- A bond is for breeding and the hearts only: no bonus together, no rage, no DUO. The hearts: within 1 tile, three over each partner, about 1.5 s; again only after the pair have been more than 3 tiles apart. A bond survives a fall.
- Unevolved followers keep their element and make the plain hit for now (a Mage shoots); their attacks and secondary attacks get a new design later. Evolved forms keep their element's move as their everyday hit.
- SUNDEW's and STONEPETAL's everyday hit: 0.45 × their attack on one enemy (BLOOM's move, with WILL), MENDing as every BLOOM hit.

### Status
Built in build `2026-11-09b` and tested (`tests/bonds.js`, `tests/followercombat.js`, `tests/secondattacks.js`, `tests/ultimate.js`, `tests/unitinfo.js`, `tests/effects.js`, `tests/foundation.js`, `tests/evolution.js`, `tests/conversion.js`). Not playtested. The hearts' numbers and BLOOM's 0.45 are the agent's, provisional.

### Alternatives
Offered and passed over: your BLOOM-role hits MENDing too; a bigger seedfall or faster relays; drafting a BLOOM egg or BLOOM card items; drafting BLOOM element moves and Ultimates for unevolved followers (the owner chose to rethink Ultimates instead); a shared placeholder Ultimate (a burst) for the flagged forms; a DUO firing each partner's own Ultimate, or DUO off for now (the owner chose no bonus at all); hearts rising between the pair; a fall still ending the bond; keeping element moves for unevolved followers until their redesign; keeping BLOOM's plain hit.

### Supersedes / superseded by
Supersedes the element Ultimates (`TUTORIAL.md`, "Follower ultimates"; `NEXT-PHASE-ROADMAP.md` §12) and "Own Ultimates" falling back to the element's; the bonds' together bonus, rage and DUO (`FOLLOWER-PROGRESSION.md` §2a); unevolved followers' element moves. Follows "The owner's answers on REEF, BLOOM breeding and BLOOM's cards" (2026-11-09, build `2026-11-09a`).

## DECISION: Every form its own second attack (nine picked from drafts), the Electro Skink's LIGHTNING CIRCUIT, the retired forms without an Ultimate
- Date and build: 2026-11-09, build `2026-11-09c`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Prompt me questions one by one"; "No, leave them (Recommended)" (the retired forms' Ultimates); "Draft both (Recommended)" (the Electro Skink's kit); "ZIGZAG DASH (Recommended)"; "LIGHTNING CIRCUIT (Recommended)"; "Draft them now (Recommended)" (the eight forms on BASH); "WOBBLE SLAM"; "ICICLE VOLLEY (Recommended)"; "ECHO PULSE"; "SHELL GUARD"; for the Goo Proxy "Suggest more", then "PHASE SWAP"; "VENOM BITE"; "SHOCK ZAP (Recommended)" (asked with the roadmap's note to preserve the Hover Shell quoted); "SKATE CHARGE (Recommended)"; then "Build it, but we need to run an optimization check and then after that will go through and design each of these effects all 21 of them or plus the ultimate too as well just design them with 3-D flare".

### Decision
- The nine forms that had BASH as a stand-in each get their own second attack: ZIGZAG DASH (Electro Skink), WOBBLE SLAM (Jelly Ram), ICICLE VOLLEY (Rimestar), ECHO PULSE (Hornshell), SHELL GUARD (Hammer Slug), PHASE SWAP (Goo Proxy), VENOM BITE (Blight Spider), SHOCK ZAP (Hover Shell), SKATE CHARGE (Igloo Skater). BASH stays an unevolved follower's.
- The Electro Skink's Ultimate is LIGHTNING CIRCUIT.
- The retired forms kept for old saves never get an Ultimate.
- Next: an optimization check, then the visual design of all 21 forms' effects and Ultimates "with 3-D flare".

### Status
Built in build `2026-11-09c` and tested (`tests/ninemoves.js`, and the suites that counted BASH; the full run's only other failures are the five known ones); checked in a browser in the real game. Not playtested. Every number and damage type is the agent's, provisional; their looks are plain until the 3-D flare pass.

### Alternatives
Offered and passed over, per form: the retired forms' Ultimates designed too; the Skink's Ultimate only, or later; TAIL WHIP, GROUND CURRENT; BOLT TAIL, THUNDER SHED; HEADLONG RAM, STICKY SPLASH; FREEZE BEAM, HAIL MINE; HORN BLAST, SHELL MORTAR; HAMMER STRIKE, SLIME TRAIL; GOO GLOB, GOO PUDDLE, SPLIT LUNGE, TETHER SNAP, VACUUM GULP; TOXIN SPRAY, WEB SHOT; STATIC MINE, keeping BASH on the Hover Shell; SNOWBALL, ICE WALL.

### Supersedes / superseded by
Supersedes "BASH for now" for the eight forms and the Electro Skink (build `2026-11-07ss`, `2026-11-08a`) and the Skink's flag of build `2026-11-09b`.

## DECISION: The forms' effects with "3-D flare" are modelled 3D pieces; the Quillstone's quill first
- Date and build: 2026-11-09, build `2026-11-09e`, branch `claude/start-game-project-HSh7Z`.
- The owner's words: "Build it, but we need to run an optimization check and then after that will go through and design each of these effects all 21 of them or plus the ultimate too as well just design them with 3-D flare"; then, asked one question at a time: "Modelled 3D pieces"; "Quillstone's quill"; and on the large preview of the quill, "Yes, build it (Recommended)".

### Decision
- 3-D flare is modelled pieces: the solid parts of the effects are modelled in 3D like the forms and props and baked to sprites; light and energy stay drawn in code.
- One piece first (`ART-PROCESS.md`): the QUILLSTONE's quill, one of the red shards on its back. Its model is approved.
- It is built in the game on the preview (`?fx=3d`); the old 2D quill stays for everyone until the owner approves it in the game.
- Approved in the game the same day ("Approve it for everyone (Recommended)", on the in-game pictures): live for everyone since build `2026-11-09f`.

### Status
Built in build `2026-11-09e` (js/fx3d.js, img/fx/quill.png, design/effects/bake_fx.js) and tested (`tests/fx3d.js`); checked in the real page with screenshots. Not playtested. Its flight's arc (16 px) is the agent's number, provisional.

### Alternatives
Offered and passed over: depth drawn in code (like STAKE RING and VOLCANIC ERUPTION); both, by size (modelled pieces for the Ultimates only). For the first piece: Rimestar's icicle, Stonepetal's crystal, Rift Mimic's shards. For the quill: black with a hot tip; a hotter glow.

### Supersedes / superseded by
Supersedes the drawn 2D quill (kept only for the moment before the sheet arrives). `EFFECTS.md` §3 is the canonical record.

## DECISION: Stay 2D for now (a real-time 3D engine not now); the Rimestar's modelled icicle
*(**Superseded in part, 2026-11-16:** "The real game in 3D" (above): real 3D is being built behind `?engine=3d`; the 2D game stays what players get until the owner says otherwise.)*

- Date and build: 2026-11-09, builds `2026-11-09g` (built on the preview) and `2026-11-09h` (for everyone), branch `claude/start-game-project-HSh7Z`.
- The owner's words: on the icicle's preview, "I intend to make this a fully 3-D game and if we're sitting here wasting resources making each projectile when we could just make a 3-D engine right now what do you say?"; then, offered a prototype behind a flag, going all in, or staying 2D: "Stay [2D] for now I mean, I don't wanna take [any] risks. Are we gonna be able to fit the whole library of different effects and keep a 3-D aesthetic as well throughout the entire game with 60 FPS on browser"; then "Yes, build it (Recommended)" (the icicle's model) and "Approve it for everyone (Recommended)" (in the game).

### Decision
- The game stays a 2D canvas game with baked 3D sprites for now. A real-time 3D engine is not started.
- The Rimestar's icicle (ICICLE VOLLEY) is a modelled piece like the quill. It has been live for everyone since build `2026-11-09h`.

### The agent's view, as given
- For a 3D engine: the art is already three.js models (38 form files, 13 prop families, 69 card items), and the rules, map, saves and menus would not change.
- Against starting now: about 40 of the 89 code files draw on the canvas (about 2,400 drawing calls), the creatures are drawn in 2D code, and iPad speed is the main risk. Had it been chosen, the agent recommended a prototype behind a flag (`?engine=3d`) first.
- On 60 fps: a modelled piece is small (the quill's sheet is 53 KB, about 1 MB in memory) and costs less to draw than the old flat shot, and the effects layer was about half a millisecond of a squad fight's frame in the test browser. The real number on the iPad is not measured here (Settings → PERFORMANCE). The bigger costs are the optimization check's three open items.

### Status
Built and tested (`tests/fx3d.js`); checked in the real page with screenshots. Not playtested.

### Alternatives
Offered and passed over: a 3D prototype first (recommended); going all in on a 3D engine. For the icicle: bluer like the Rimestar's diamond; a glowing line inside; speed fixes first.

### Supersedes / superseded by
Supersedes the generic ice shot for ICICLE VOLLEY (kept only until the sheet arrives). A 3D engine stays open for later (`EFFECTS.md` §4).

## DECISION: The cave's rock walls are modelled 3D rock (the tall, softly shaded face, in brown)
- Date and build: 2026-11-09, build `2026-11-09i` (on the preview `?walls=3d`), branch `claude/start-game-project-HSh7Z`.
- The owner's words: "I kind of want to update the rubble patches make those look more like a cave rock and before that ... also change the way the walls look in the cave. I kind of like the aesthetic RuneScape has a 3-D model wall that obviously has a [Gouraud] lighting effects that come with it. I understand that would be a task." Shown one piece first, they sent back the first render (the tall face, softly shaded; pale by the agent's colour mistake), then: "Brown, build the full wall set".

### Decision
- Every rock wall (the arena, the Cold Storage's ice cave, the Nest's cavern) is a modelled rock wall baked to sprites from its own shape, in the approved look, in the cave's brown.
- It is on the preview (`?walls=3d`) until the owner approves it in the game. The rubble patches come next, from the same rock.

### Status
Built in build `2026-11-09i` and tested (`tests/cavewalls.js`); checked in the real page with screenshots. Approved in the game the same day ("Approve the walls for everyone, then do the rubble"): for everyone since build `2026-11-09j`. Not playtested. How it is made: `STYLE-CRYSTAL-LAB.md`, "The cave's rock walls, modelled".

- Then, on the in-game pictures (their marks): "a 3-D like projected mountain top area for that little indent" and "a cap on the entire surface rooftop so it doesn't look all jagged. It looks kind of smooth like the walls". On the Cold Storage's pictures they marked slabs over the void and a step in the rim. Built: one smooth top (the height slopes continuously across each cave), a cap carried on over an opening in a far wall, and tops that run the drawn rock's way.
- The rubble ("then do the rubble"): built in build `2026-11-09k` on the preview `?walls=3d`, the drawn pile's layout in the walls' rock (`STYLE-CRYSTAL-LAB.md`, "The rubble, modelled in the cave's rock"). Approved in the game the same day, "Approve the rubble for everyone, keep the slab": for everyone since build `2026-11-09l`, the hazard-painted slab kept. Then, "Yes, model the hole in the rock too": the hole a drilled rubble leaves in a wall, a tunnel mouth in the rock, built in build `2026-11-09m` on the preview `?walls=3d`; approved in the game the same day ("Approve the hole for everyone"): for everyone since build `2026-11-09n`.

### Alternatives
Drafted and passed over: the angular rock masses in two tiers (the second render); "blockier, flatter slabs"; "darker, wetter cave"; the pale colour.

### Supersedes / superseded by
Supersedes the drawn rock (`js/facilitydecor.js _fpDrawRock`), which stays as the fallback before a sheet arrives. **Superseded for the walls on 2026-11-09** (build `2026-11-09p`): the owner, "I'm not big on these walls", "Switch back to the drawn rock for now". The drawn rock is back for everyone; the modelled walls stay on the preview `?walls=3d`; what to change is open. The rubble and the hole stay modelled (approved on their own).

## DECISION: Energy cards: a follower's element comes from a card it spends (built in `2026-11-09s`)
- Date and build: 2026-11-09, after build `2026-11-09r`, branch `claude/start-game-project-HSh7Z`. Not built.
- The owner's words: "I want to make each follower have 3 new card zones slots, and unevolved followers have only 1 slot. So unevolved followers lose their color and their element unless they have this new version of a card, which is an energy card. [...] when they reach level 8 and they have an energy card, they can evolve into a that element's type. And now whenever the element card goes away, it permanently gets infused with it. And now the follower has 3 card slots for energy cards. Still has 2 slots for the other cards."
- Their answers: the three slots "Unlock the attacks and hybrid attacks"; the cards come from "Card packs"; it evolves "On its own"; saved games: "Start elementless".

### Decision
The approved rules are in `ENERGY-CARDS.md` §2; its §11 lists what is still open (what the slots unlock, the pack, how a card is owned, new followers and breeding, the elementless look, a follower already past level 8).

### Status
Designed in part. Not built.

### Supersedes / superseded by
When built, it supersedes evolution at level 10 with the element a follower was found or bred with (`FOLLOWER-PROGRESSION.md`).

## DECISION: The packs at half price, with 2 energy cards and a Precision guaranteed (2026-11-09, build `2026-11-09s`)
- The owner: "Make the pack 50% less, but make 2 of the cards guaranteed energy cards, and 1 card guaranteed 3 rarity."
- Pack 1 is ◆50 (was ◆100) and Series 2 ◆75 (was ◆150). Each deals 4 cards: 2 energy cards and 2 of its own, one of those the guaranteed Precision. Series 2 keeps "Precision or better".
- This supersedes "1 to 2 energy cards per pack" (`ENERGY-CARDS.md` rule 9).
- Building energy cards needed choices the rules do not settle. They are listed in `ENERGY-CARDS.md` §7 and §11 for the owner to confirm: plain elementless hits, the starters' free cards, elementless posts, exile, the conversion of an evolved follower's cards, and the tutorial at levels 7 and 6.

## DECISION: Energy cards: the owner's third round of answers (2026-11-09, build `2026-11-09t`)
- **Starters:** "Keep as built". The starting squad holds free cards of its elements, and the tutorial runs at levels 7 and 6.
- **Posts:** "With the post's card". A recruitment post's follower comes with a free card of the post's element, so each post keeps its fixed element.
- **Exile:** "They come back to you". An exiled follower's energy cards return to your stock.
- **Conversion:** "Only an egg's card". An evolved follower's toxic cards stay toxic, and its attacks lock until it holds BLOOM cards.
- Still to confirm: plain elementless hits, the grey egg reused, an elementless Technician's lack of an ability, and no energy slots on the HUD squad card (`ENERGY-CARDS.md` §11).

## DECISION: The ten forms that walk in place hold still standing (2026-11-09, build `2026-11-09jj`)
- The owner: "the creatures need an idle phase where they don't squirm [...] some of them need to keep the way they are. Like, for instance, the salamander needs to stop moving, but the thunderhead looks fine whenever he's idle right now." Then, of three choices: "The 10 that walk in place".
- Standing, the Electro Skink, Voidstar, Hammer Slug, Thermite Burrower, Blight Spider, Hornshell, Seeper, Thornwhip, Sundew and Stonepetal hold one idle frame (`EVO_STILL`, js/evolution.js). Walking, they play their loop; their moves and attacks play over it.
- The other 11 keep their idle loop standing: they hover, breathe, bob or ripple.
- Found on the way, not changed: every form's idle loop plays about 4× faster than it was designed (a frame every 7 game frames). It doubles as the walk.

## DECISION: The facility two fifths darker (2026-11-09, build `2026-11-09ll`)
- The owner: "the lighting in the facility is too bright, and the walls, it just looks way too bright for what I'm going for." Of four levels shown in pictures (now, 0.75, 0.6, 0.5): "C · two fifths darker (0.5)".
- A powered room with the player in it is lit to `FP_LIT` = 0.5 (it was 1). Door pools and the dim Server Room scale with it; the blackout's own lights do not. `docs/FACILITY.md`.
- Supersedes "the room the player stands in is fully lit" (js/facilitystyle.js, room lighting).

## DECISION: Energy cards' moving background is plasma (2026-11-09, build `2026-11-09nn`)
- The owner: "the energy cards, I like to make them where they have backgrounds that are electric and vibrant, that move." Of three drafts shown moving (plasma, lightning, rays): "A · plasma".
- Soft blobs of the card's element colour drift and turn behind its crystal. CSS only. `docs/ENERGY-CARDS.md` §9.

## DECISION: Rounded cave rock, and the Cold Storage alcove in rock (2026-11-09, build `2026-11-09qq`)
- The owner, of the rock by the Cold Storage door: "it looks really jank. You need to make it to where the wall bends in, the cave wall bends in with a circular sort of look, rounded off sort of look. And then just fix it up all around." Then "Rock curves into the alcove"; of the first pictures, "The left side [...] looks good. The right side still needs work"; then "Approve it for everyone".
- Every bend in the cave rock is a curve. The alcove's two sides are rock (they were plain wall). Ends of runs stay flush. `docs/FACILITY.md`.
- Supersedes "the alcove's two sides are plain wall" (js/facilitymap.js, the arena).

## DECISION: The wall spots that did not look right (2026-11-09, build `2026-11-09rr`)
- The owner, with five screenshots: "we found a few spots where the geometry just doesn't look right [...] It's mostly in the walls. I see a few part where the armory is at where it has a floor that is kind of strangely positioned behind the door."
- Fixed as faults, the look otherwise kept: a lone stub of rock keeps the rock's height (it rose to the deck's top); plain walls built into the rock have the rock's roof for a top; a wall's top inside the rock is not drawn over it; a doorway's side wall takes its band's light for its top; a bend's roof no longer pinches to a hook; the pocket floor is laid only where a room lies behind it. `docs/FACILITY.md`.
- Supersedes "the rock at each end of the deck's glass rises to the deck's wall top" for a lone stub only.

## DECISION: A new follower comes up in the roster (2026-11-09, build `2026-11-09rr`)
- The owner: "whenever I recruit or breed a follower, it should pop up in the command window or the roster window rather than having to exit to pick to put it on the squad or send it to the floor."
- The who-makes-room question shows over the Command Center (it opened behind it). A recruit or an offspring made with the roster open is then the card in view, its squad buttons under it. The rules are unchanged (a member makes room, NOBODY, CANCEL, EXILE). `docs/FOLLOWER-PROGRESSION.md` §1.

## DECISION: Walls in front of the player are cut down (2026-11-09, build `2026-11-09ss`)
- The owner circled the robot behind the Stair Room's raised wall and wrote "HOLE": the wall's top covered it. Of three ways (the character seen through the wall; the squad too; the wall cut down), the owner chose "Cut the wall down".
- A wall in front of the player (nearer the camera) drops, opaque, to a low parapet when the player comes within about 3 tiles; rock too. Never see-through. The numbers are the agent's, provisional. `docs/FACILITY.md`, "Walls in front of the player are cut down".
- Supersedes "Walls do not react to the player" (`docs/FACILITY.md`).
- **Superseded** by build `2026-11-09uu` (below): reverted; the owner meant one wall.

## DECISION: The purification's ambush: three toxic ants, then the queen takes you out (2026-11-09, build `2026-11-09tt`)
- The owner: "the queen does not appear until the player halfway installs the purification module ... you have to fight 3 different enemies at the same time ... a tank, a striker, and a worker, and they're all poison"; then "the queen comes out after you defeat them"; then "Instead of wrecking the machine, she destroys you and sends you back to the crystal". Answers: "Pauses till all 3 die", "A bit bigger and tougher", "Damage over time", "Only followers", "The queen takes out the player, upon returning side quest talks to you", seen "Only when she" does, "Comes back with you".
- The queen is not there at first. Halfway through the first install three toxic ants (TANK, STRIKER, WORKER) come and the install holds until they are dead; their bites poison followers over time, never the player. Then the queen comes out and takes the player back to the Crystal with the squad, at no Crystal cost. Side Quest is waiting there with the talk and the promise, then goes back to his platform. After that the encounter is as it was. `docs/SEWER-QUEST.md`, "The ambush".
- Supersedes "the Queen is at her post, asleep, once the player comes within 10 tiles" (build `2026-11-06k`, `OPEN-QUESTIONS.md` §1z) and Side Quest's unlock "the samples turned in AND about ten toxic ants killed". The answers "Keep potion, drop promise" and "Sleep her, repair, install", given on the way, were superseded the same day by the owner's later words.

## DECISION: The wall cut-down reverted; the hole at the warehouse's corner plugged (2026-11-10, build `2026-11-09uu`)
- The owner: "Revert the changes where the walls strip down whenever you get near them. I wanted you to simply remove one wall that is near the teleporter room and the warehouse"; then "just plugging that hole that I circled"; and of the picture of it: "This looks correct".
- Walls never react to the player again (build `2026-11-09ss` reverted). The wall between the warehouse and Teleport Room 2 is gone: Teleport Room 2's floor runs to the warehouse's edge behind its deck's rail, and its west wall runs up to the glass's corner, closing the gap. The line stays solid. `docs/FACILITY.md`, "The hole at the warehouse's corner, plugged".
- Supersedes "Walls in front of the player are cut down" (build `2026-11-09ss`).

## DECISION: BLOOM energy cards in the packs (2026-11-10, build `2026-11-09vv`)
- The owner: "Need to add Bloom energy cards ASAP." Until then a BLOOM energy card came only with a bred BLOOM egg or the conversion, so an evolved BLOOM follower's attacks rarely unlocked.
- Pack 1 and Series 2 deal BLOOM energy cards once the purification module is installed and has run, as BLOOM's other cards and its breeding do. BLOOM is then one more element of their energy cards, each as likely. When they start is the agent's reading. `docs/ENERGY-CARDS.md` rule 19.
- Supersedes rule 9's "BLOOM's are not dealt by a pack" (`docs/ENERGY-CARDS.md`).

## DECISION: The sentries: one in the Crystal Chamber, a sleek laser sentry (2026-11-10, build `2026-11-09ww`)
- The owner: "make the sentries in the facility look less tough. I don't like how there's two inside of the crystal room. So maybe we can make one of those disappear and make it just look like a sleek. Laser sentry." Of the one-piece draft: "Use it".
- The Crystal Chamber's second sentry (`sentry_chamber_2`, by its south wall) is gone; the one by its door and the hallway's stay. Every sentry is the sleek laser sentry model (design/props/models/sentry.js), its 16 aims, lamp and muzzle as before. `docs/FACILITY.md`, "The turrets".
- Supersedes the armoured twin-cannon turret model and the map's three sentries.

## DECISION: The Crystal in a bubbling glass tank; the crown and posts removed (2026-11-10, build `2026-11-09xx`)
- The owner, of the Crystal Chamber (a screenshot with the crown and its posts marked): "Remove the cap/roof and the columns. I want want oval tank that bubbles". Of the draft (a glass oval with two steel hoops, a ring and a valve at its top): "No hoops, plain glass". Then: "The crystal should rise within it".
- The crown in the ceiling, its posts and struts, the energy lines and the pad's hover field are gone. The Crystal floats in an upright oval of plain glass standing in the pad's well, full of glowing liquid, with bubbles rising and bursting at the surface; it slowly rises and sinks in the middle of the tank. `docs/FACILITY.md`, "The Crystal's tank".
- The agent's choices (provisional): the slim steel collar with a lit band the glass stands in, the liquid's colour and level (84% of the tank), the bubbles (16; 8 in LOW graphics), the crystal's height (104 px) and its rise and sink (12 px, about nine seconds).
- Supersedes the crown, posts and energy lines (`docs/FACILITY.md`, "The Crystal's pad, in 3D"; `docs/STYLE-CRYSTAL-LAB.md`).

## DECISION: The hazard containers: explosive and corrosive flasks, moved by FLUX MOVE (2026-11-10, build `2026-11-09yy`)
- The owner: "I want there to be containers on the map that contain explosives, some that contain compressed air, and some that contain acid, I guess, or like corrosive material, and the flux move can work on it. And we're going to put one in the sewer, at least for now, and then two explosive ones in the arena, and another one compressed air in the arena to play with for now."
- Of the agent's questions: the behaviour as offered but "Maybe no compressed air" (so no compressed air container); "Comes back (Recommended)"; the sewer's one "Corrosive (Recommended)"; the look "Tanks with windows", then, of a first draft, "Change the look first"; of ten designs, "I like 8 and 10. Do you think you can combine those two together somehow?"; of four combinations, "4 Flask in hex armour".
- Built: two explosive containers in the arena and a corrosive one in the sewer (`FACILITY.md`, "The hazard containers"). A shot from anyone sets one off; FLUX MOVE moves them and never sets one off. The explosive one's blast hurts everyone within 2 tiles, your side included, and sets off any other container in it; the corrosive one leaves a pool about 1.5 tiles across that eats at anyone in it for 10 s. A container that went off comes back on its tile after a minute.
- The agent's choices (provisional, `OPEN-QUESTIONS.md`): the blast's 30 at the middle falling to 15 at its edge, the pool's 3 every half second, the chain's 12-frame delay, the spots on the map, and that only shots and other blasts set one off (not fire bombs, melee or abilities' areas).


## DECISION: The items on the ground, the PACK as a roster, the PACK button on the HUD (2026-11-10, build `2026-11-09zz`)
- The owner: "We need to redesign the items, like the scrap metal design on the ground, and redo the item bag to match the Super Smash Bros. Roster style, and make it to where the pack icon is closer to the other more necessary buttons, maybe even on the main game HUD."
- Of the agent's drafts: the scrap "A A heap" (of a heap, a strapped bundle and a wire bin), the pack "B The whole roster" (of what you carry only, or every item with the unfound dark), the button "On the HUD, bottom right". The roster style is an original fighter-select layout in the game's own look (slanted bands, tiles, a stage card), not a copy of another game's screen.
- Built: every item on the floor is drawn as the thing itself (`design/props/models/pickups.js`; the supply case only for an item with no model). The PACK shows a tile for every item in the game, lit, dimmed at ×0 or a dark ???, with the chosen item on a stage with USE and INSPECT; the items ever held are saved. The PACK button left the dock for the HUD's bottom-right corner, on the dock's line under the enemy card, with the count of kinds carried; a phone gets one at the right edge over QUEST.
- The agent's choices (provisional, `OPEN-QUESTIONS.md`): the five item models beyond the drafts (fuel cell, flares, mech leg, mech core, mutagen flask), the count as kinds of item, the phone's button and its place, that the last one used stays chosen while the pack is open.
- Supersedes the pack's list-and-item-page window (`TUTORIAL.md`, "Phase 3: the pack") and the PACK in the dock (`UI-STYLE.md`).

## DECISION: A Brawler's second attack cools down; a Mage's and a Technician's wind up; every second attack's time halved (2026-11-10, build `2026-11-10a`)
- The owner: "All right, I want to do something like make it to where the brawlers have a cooldown time and the mages have wind-up time and not vice versa", then "and also make it half as slow".
- Of the agent's questions: which attacks, "Second attacks (Recommended)" (everyday hits stay as they are); what is halved, "Second attack timings (Recommended)"; Technicians, "Wind-up, halved (Recommended)".
- Built: on its second attack a Brawler strikes the moment an enemy is in reach and cools down once the strike's effect has ended, free to move; a Mage and a Technician wind up rooted, as before. Every move's time in `MOVES` (js/moves.js) is half the old one; `altCools` reads the class (js/evolution.js `altTick`). `COMBAT.md`, "A Brawler cools down; a Mage and a Technician wind up".
- The agent's choices (provisional, `OPEN-QUESTIONS.md`): the cooldown starts when the effect has ended; a switch keeps it; a strike that finds nothing tries again after 15 frames; CAPACITOR DISCHARGE (the Static Orb's, a Brawler's) keeps standing still to store its charges, at half the time a charge.
- Supersedes, for Brawlers, the rule that every alternate winds up rooted (`COMBAT.md`, "An alternate is a chosen mode"; the owner, 2026-11-07: "the wind up makes it balanced").

## DECISION: The squad's formation (2026-11-10, build `2026-11-10b`)
- The owner: "Okay, so I want to make it to where it feels more structured with the fights. So can we make it for now? We'll make a formation function, and it will basically put the brawlers in front of the player and whatever they're looking at, and it will put the mage behind the player where there's some distance, and it will put the technician constantly patrolling the area around the player."
- Of the agent's questions: when, "Always while following (Recommended)"; in a fight, "Fight from their places (Recommended)"; ahead, "Locked enemy, else your way (Recommended)".
- Built: `js/formation.js` gives each squad member following you a place (Brawlers ahead, Mages behind, Technicians going round); `js/npc.js` walks it there and lets a Mage shoot from its place. `COMBAT.md`, "The formation".
- The agent's choices (provisional, `OPEN-QUESTIONS.md`): the distances, the Mage's reach from its place, the Technicians' pace and opposite ways round, and the natural traits' nudges in place of their old pulls (which would have undone the formation).
- Supersedes the loose follow (every follower stopping 2 tiles from you, a LONE WOLF 4, an EMPATHETIC one leaning 60% to its allies) for a squad member following you; a follower with no place still follows that way.

## DECISION: A squad member's card in the squad's corner (2026-11-10, build `2026-11-10c`)
- The owner: "Whenever I open the pop-out menu for a follower, make it to where it hides the mini roster and the battle tactics menu, and puts the creature information over that, so it doesn't invade on the world view." Then: "Make sure when the player clicks away from the menu in some way, the menu refreshes to the normal look and not the selected followers index", and "have a little tab in the mix somewhere down there where the player can return to the mini roster battle tactics menu without having to interact with the world or click a button they don't want to."
- Built: while a member's card is open the squad stack and the battle tool's orders are hidden and the card stands in their place; its tab ◂ SQUAD & ORDERS, or a press anywhere else, puts it away and brings them back, the member still picked. The enemy card stays. `js/squadfly.js`, `game.html`; `TUTORIAL.md`, "The HUD: one group to a corner".
- The agent's choices: the tab on the card's top edge, its words and the tool's gold. Closing INDEX's window still returns to the card.
- Supersedes the card's place beside the stack ("pull their card roster information up on the fly", `js/squadfly.js`).

## DECISION: Energy cards from a pack's reveal and the squad member's card (2026-11-10, build `2026-11-10d`)
- The owner: "You also need to be able to equip energy cards from the packs after you pull them, and from the pop-out menus as well. Fly-out menu for the roster."
- Built: EQUIP NOW under each energy card of a pack's reveal (its pop-out lists every follower with its energy slots), and an ENERGY row on the squad member's fly-out card. The rules are the roster's. `ENERGY-CARDS.md` rule 20.
- The agent's choices: the slots as colour chips in EQUIP NOW's tiles (three card faces do not fit a tile), the ENERGY row over the card's ATTACK and CARD rows, and a tall card scrolling its rows.
- Supersedes the reading that the energy slots are not on the squad member's card over the HUD (`ENERGY-CARDS.md` §11).

## DECISION: The squad member's card: its ENERGY panel, draft B (2026-11-10, build `2026-11-10e`)
- The owner: "I need some more drafts of the flyout roster. I need more emphasis on the new energy system. Highlight it, make little energy symbols, and have it to where there's 3 empty slots, like tokens at the top somewhere that you can interact with." Of three drafts (A, B, C), the owner: "B looks great and explains progression. Nice touch."
- Built as drawn: a bright panel under the name with three hex tokens (an egg's two locked until it evolves: the rule of one slot until it evolves stands), a tray of the energy you hold on a tap, and the unlock pills. `UI-STYLE.md`, "The squad member's card: its ENERGY panel"; `ENERGY-CARDS.md` §9.
- Supersedes `2026-11-10d`'s ENERGY row of chips on that card.
- Then, the owner: "make sure we pull it in a little bit further if you can. Readjust some of the elements on the whole flyout so that they are more bunched together and don't push into the map too hard or the world too hard." The card is 290 px wide (was 340), its parts tighter (`UI-STYLE.md`).

## DECISION: Phones are not supported (2026-11-11, build `2026-11-11a`)
- The owner: "Can we make a distinction between phones and like my iPad and old iPads? If so, let's make it to where if you log in on a phone, it tells you you have to play on an iPad, and we're going to quit developing for the phone."
- Built: a phone sees PLAY ON AN iPAD and the game does not start (game.html's head `deviceIsPhone`, `#phoneGate`; js/init.js). An iPad (old ones too), an Android tablet and a computer play. `?anydevice` opens it on a phone for development; `?attract` is never stopped.
- No more phone development: the phone layouts stay in the code, untouched; the phone items in `OPEN-QUESTIONS.md` are closed ("won't do"); AGENTS.md tells every agent.
- Supersedes the plans for a phone's CARDS screen, pack buying, squad card and SWAP ("Later, as planned").

## DECISION: Players load the game's scripts as one file (2026-11-11, build `2026-11-11b`)
- The owner: "the page loads 96 separate scripts, 3.3 megabytes on an iPad over the network. A single bundled file at deploy time would load faster. We can work on that, right?"
- Built: `tools/bundle.js` makes `play.html` and `dist/conduit.js` (the 95 scripts before the boot check, in order, comments taken out), committed, since the site is the repository as it is (GitHub Pages, no build step). `node tools/stamp.js` runs it. Over the web `game.html` sends a visitor to `play.html` (not with `?dev` or `?attract`); the website links to `play.html`.
- Kept: `game.html` as the working page (the tests, `?dev`), the boot check and `js/init.js` after the bundle. The agent's choices: the names (`play.html`, `dist/`), TypeScript's printer for the comments when it is installed (else the files go in as they are), the hand-over from `game.html`.
- Measured, not played: 22 requests instead of 116; the scripts 587 KB over the network instead of 954 KB. The images are now the larger part (3.6 MB at the start); each build still asks for every image again, as their addresses carry the build.

## DECISION: Pictures as lossless WebP, each at its own fingerprint (2026-11-11, build `2026-11-11c`)
- The owner, asked "I'd make an image's address change only when the picture itself changes, and convert the biggest pictures to a smaller format with no visible loss. Want me to do that next?": "Yes, do the images next".
- Built: `tools/images.js` (the stamp runs it) makes a lossless WebP copy of each picture the game loads (`img/{cards,cave,evo,fx,hd,props}/*.png`), kept only when it is smaller and its pixels are the PNG's exactly, and `js/imgmap.js`: each picture's address, `?v=` the first 8 hex of the SHA-1 of its PNG. `imgSrc` (`js/config.js`) hands the eight loaders those addresses; game.html's preloads use them too.
- Kept: the PNGs as the source the art tools bake (no baker changed); the scripts' `?v=` stays the build. The agent's choices: all the pictures rather than only the biggest (140 of 141 are smaller as WebP; BUNKER BLOOM's old sheet is not, and stays a PNG), the fingerprint of the PNG rather than of the WebP, no PNG fallback.
- The cost: the pictures need iPadOS 14 or later (WebP). Every iPad that can run iPadOS 13 can update to 14, and the game already needs 13.4 to run and 16.2 for every colour. On a Mac, Safari needs macOS 11. In Chromium a partly see-through edge pixel can be 1 shade in 255 off (its WebP decoder's rounding); not checked on an iPad.
- Measured, not played: 57.0 MB of pictures as PNG, 32.6 MB as loaded; at the start, 19 pictures, 3.6 MB as PNG and 1.9 MB as WebP; the repository grows by the copies (about 33 MB).

## DECISION: The domains: the electrical domain's stairs, lava to stone, empty at first (2026-11-11, nothing built yet)
- The owner's direction: a staircase the Server Room's whole length down to a new electrical domain (racks strewn further in, then a big open area of circuitry); the Ant Nest developed, leading down to a volcanic layer (the fire domain) where lava turns to stone to make a path to the crystalline area (the flux domain). The words and the spec: `DOMAINS.md`.
- Chosen from options: the stairs are a **stairwell you fade down** (the room grows 3 tiles north; its whole north side one wide flight), not a flight you walk down into a sunken room; they **open after the junction repair**; **the ice Technician's bridge** turns lava to stone, and over lava it stays, not any ice attack or a machine; each domain is built **empty at first**, its creatures later.
- Proposed, waiting: the electrical domain's shape (drafts A and B), its names, the Nest's development and the later layers (`DOMAINS.md` §5 and §11).
- **Superseded the same day (the stairs only)**: see "The electrical domain's way in: a little door", below.

## DECISION: The electrical domain's way in: a little door (2026-11-11, nothing built yet)
- The owner: "instead of like a long staircase in the server room that's room length long or wide, we should make it to where there's a little door in the server room that goes to the electric domain"; of the door's three places in the draft, "1": **beside the junction**, in the Server Room's north wall. It supersedes the stairwell (above); the Server Room keeps its size. The way in still opens after the junction repair.
- Also said: "I want the nests to descend without stairs, and that's a" (cut off; the rest is asked).
- Proposed, waiting: the domain's look (drafts 3A to 3C), its shape, the names (`DOMAINS.md` §5, §11).

## DECISION: The electrical domain's look; the nests' tunnels; the catwalks swap sides (2026-11-11, nothing built yet)
- **The look**: of three drafts rendered in the game's camera (A cold blue, the server graveyard; B live yellow current; C a giant circuit board), the owner chose **A** (I had suggested B). `DOMAINS.md` §2.
- **The nests**: asked how they "descend without stairs", the owner chose **sloping tunnels**: dirt ramps you walk straight down, no stairs, no fade between layers (not holes you drop through). `DOMAINS.md` §2.
- **The catwalks** *(superseded 2026-11-13: "we can keep the catwalks where they're at"; no swap: "REEF is a climb only; the catwalks stay where they are", above)*: asked what becomes of the observation deck when the catwalks move to its place, the owner chose **swap them**: the catwalks to the arena's west side, the deck to the east; the Armory stays (not: the catwalks replacing the deck; not: catwalks under the deck). The details wait for a layout draft. `FACILITY.md`.

## DECISION: The domains are passages, rooms, nests, caves and instances; ways through by the technicians' utilities; a default chest (2026-11-12, nothing built)
- **The owner:** "Okay, so the way we did the electrical domain, I'm starting to realize that that is not the way that I want my game to be designed. I want it to be narrow passages and rooms and nests and caves and instances. Also would like to create a default chest that players can find booster packs and other miscellaneous items within. But the electrical domain and the nests, I would like to expand those out with narrow passages and ways for the player to use their utilities from their technicians to get around." Then: "including but not limited to blowing up barrels to bring down or break through different obstacles, or using flux move to move an object to get it out the way."
- **Decided (the direction, as asked):** the domains are made of narrow passages, rooms, nests, caves and instances, not big open halls; the electrical domain and the nests are expanded with narrow passages and ways through that use the technicians' utilities, blowing up barrels and FLUX MOVE among them; a default chest holds booster packs and other items. `DOMAINS.md` §2, 7 to 9.
- **Supersedes:** the electrical domain's "big open area with circuitry everywhere" (2026-11-11) and its shape as two big rooms (proposed in draft 2B, built empty in `2026-11-11d`); its steps 2 and 3 as planned wait for the new layout.
- **Proposed for the owner (drafts 5 to 9; the agent's sizes, names, places and numbers):** the electrical domain as passages and rooms; the Ant Nest grown out into tunnels and nests; the ways through (a blast breaks a cracked wall or brings down a leaning stack, for good; FLUX MOVE clears a blocker into its niche; the built drill, bridge, launcher and REEF; an acid flask eating resin, the agent's idea); seeing into a narrow passage (A low near walls, the agent's pick; B fading; C outlines); the chest's rules and three looks. `DOMAINS.md` §5, `CHESTS.md`.
- **Status:** the direction approved; the layouts, rules and looks proposed; nothing built.

## DECISION: The Ant Nest grows out as drawn, the volcanic layer in it; the chest is the hex cache (2026-11-12, nothing built)
- **The owner**, of drafts 5 to 9: "I like the sea chess and I like the nest. Just make a spot for the volcanic layer to be included in the nest." ("The sea chess" read as the C chest.)
- **Decided:** the Ant Nest grows out as draft 6 (its tunnels, nests, main way and four side pockets with chests, the acid flask's resin seal among them); the volcanic layer is part of the Nest, down the sloping tunnel from the deep brood with no stairs and no fade, a spot kept for it at the Nest's foot (its passages, caves and look later); the default chest's look is C, the hex cache. `DOMAINS.md` §2, 10 and 11; `CHESTS.md` §2.
- **Not chosen:** chest looks A (supply chest) and B (field case).
- **Still open:** the electrical domain's layout (draft 5), seeing into a narrow passage (draft 8), the chest's rules, "instances", "the nests". `DOMAINS.md` §11, `CHESTS.md` §11.
- **Status:** approved; nothing built.

## DECISION: "Build it": the Nest grown out, low walls in its tunnels, the chest's rules (2026-11-12; built in `2026-11-12a`)
- **The owner**: "Build it", after the Nest's layout and the chest's look were approved and the agent had offered its picks for what was still open.
- **Taken as the agent's picks** (provisional, the owner's to change): walls on the camera's side low in tunnels and small caves (draft 8, A), built for the Nest's new rooms with their far walls low too (a tall far wall hid the tunnel behind it) and the cavern's west wall; the chest opens once, a booster pack opened free and two items, what does not fit stays in it.
- **Built**: `DOMAINS.md` §2, 10 to 12, §9; `CHESTS.md`; `CHANGELOG.md` `2026-11-12a`. The electrical domain's layout (draft 5) stays open.

## DECISION: The player's part in a fight (2026-11-11; step 1 built in `2026-11-11e`, step 2 in `2026-11-11f`)
- The owner: the three-hit rule "a bit harsh", "no room for compatibility there with just 3 bars"; ideas: items to recharge the bars, blocking shots for the followers, swooping in to stun, or no health at all ("a monitor of the battlefield"); "I don't want to make it too easy".
- Offered A (the bars come back), B (A plus a part in the fight) and C (no health: the monitor); chosen: **B built on A**. Then: **GUARD a stance** (tap by the dial; shots at followers near you hit you, a bar each, at most one a second; half speed; not guarding one follower, not automatic); **STUN DIVE a chip, then a tap** (not a double tap); **repair kits from both** creature drops and spots in the facility that come back; the bars refill **slowly** (after 10 s out of danger, a bar every 8 s; not medium, not fast). The knockout stays.
- The spec: `PLAYER-COMBAT.md`.

## DECISION: the dock as a vertical bar over the squad's cards; NEW GAME in SETTINGS (2026-11-11; built in `2026-11-11w`)
- The owner, circling the dock and drawing it up over the squad's cards: "Make a vertical bar that goes above the mini roster. From the bottom order [roster, cards, quests, clones, map and settings]"; "Also move the 'new game' button to the settings pop up menu".
- Decided (as asked): on a tablet or a desktop the dock is a vertical bar at the left over the squad's cards, from the foot ROSTER, CARDS, QUESTS, CLONES, MAP, SETTINGS; NEW GAME only in SETTINGS there (it was already a row of the settings panel; the chip at the top left is hidden).
- The agent's, provisional: ? kept at the top; the buttons 168 x 40; the squad's corner down to the bottom edge; the bar giving way while a member's card is open; a short window scrolling the bar. A phone keeps its layout (phones are not developed).
- Supersedes: the dock along the bottom middle (the corners layout kept it "as it was", build `2026-10-31`), and THE CORE's dock beside it (build `2026-11-11t`).
- Status: Implemented and tested; not playtested. `UI-STYLE.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md`.

## DECISION: the creature's slab in THE CORE (2026-11-11; built in `2026-11-11v`)
- The owner: "I honestly want a way to incorporate the little player to shoot or attack predator little bubble. I want that to be incorporated into that little menu down there as well, but I want the whole thing to look elegant".
- Three drafts (`design/ui-mocks/core-target/draft.js`): A CROWN (the bubble on top), B TRIO (with GUARD and STUN), C SLABS (a slab across the top). The owner circled C and drew it down under the cube; drafted as C2 (the cube rising while a creature is locked). The owner: "This should be in a fixed position. It shouldn't move up whenever the predator lock on pill button shows up."
- Decided: the creature's slab under the cube while one is locked; a press on it shoots as the dial did; THE CORE's box 356 tall for good, the cube fixed in the raised place; the round dial not drawn while THE CORE is shown (a phone keeps it). The surge's words stay on the arc.
- The agent's, provisional: the slab's size and look, the beam, the damage number, the empty band with none locked.
- Status: Implemented and tested; not playtested. `UI-STYLE.md` ("THE CORE"), `CHANGELOG.md`.

## DECISION: THE CORE from the owner's playtest (2026-11-11; built in `2026-11-11u`)
- The owner, playing build `2026-11-11t`: "When I click on the new menu, it moves the character across the map, and the buttons feel a little too small, and it's the new little box should include the ammo and the equipped item with it".
- Decided (the owner's words, built as asked):
  - a tap on THE CORE never walks you: its pads take the tap;
  - its buttons are bigger;
  - the pill row (the ammunition with the weapon in hand, the serum, the potion in hand, the kits, POISONED) is in its box, over the slab.
- The agent's, provisional: the sizes (GUARD and STUN 1.3 times, a 66 px tap; the PACK tag 16 px; the siphon 40 px), the box 30 px taller (340 × 300), pads over the whole box but an empty strip at its left (where the dialogue's box now stops) rather than its drawn parts, a pill that does not fit going a row up to the left of the box, the surge's words taking a tap, the dimming under the ring.
- Supersedes, in the decision below: "the KIT and ammunition pills left by the dial".
- Status: Implemented and tested; not playtested. `UI-STYLE.md` ("THE CORE"), `OPEN-QUESTIONS.md`, `CHANGELOG.md`.

## DECISION: THE CORE, your cube in the bottom-right corner (2026-11-11; drafted, then built in `2026-11-11t`)
- The owner, circling the shards, bars and surge bar, GUARD and STUN, and the PACK button: "Find a way to combine these 3 elements into a player model 3d emotive/reactive interactive for showing player damage/ shard count / player class interact abilities"; then "Make it tucked down at the bottom, right".
- One draft (`design/ui-mocks/core/`, one piece first): the cube with a face, GUARD and STUN on its cables, its lid the PACK, a gold arc for ARMY SURGE, a slab with the bars and shards. The owner: "I like the drafts you created for the HUD player. Information interactive menu." Built.
- The agent's, provisional:
  - every face and time;
  - its size (340 × 270);
  - the lid opening a sixth of a second before the pack (else it is never seen: the pack covers the screen);
  - the dial moved above it;
  - the dock between the left edge and it;
  - a quiet moment as it comes on;
  - the KIT and ammunition pills left by the dial (superseded in `2026-11-11u`: they are in its box).
- How it is drawn (the agent's): baked frames plus 2D drawing, not a live 3D scene, for older iPads.
- Not taken (not asked): the repair kit on the cube; opening your roster card from the cube.
- Status: Implemented and tested; not playtested. `UI-STYLE.md` ("THE CORE"), `PLAYER-COMBAT.md`, `CHANGELOG.md`.

## DECISION: BOTH, a follower's normal attack and its move switching on their own (2026-11-11; built in `2026-11-11s`)
- The owner: "Whenever a follower has evolved in the roster, whenever a follower is selected, their playstyle should be able to be selectable to new variants, which include permanent and switching. And if it's on permanent, then whatever move is selected is what it will do. And when it's on switching, it will switch back on a repeated timer."
- Then, before anything was built: "We'll just make it to where you can select both of the moves and it will switch automatically."
  - Built: every ATTACK choice (the roster, the HUD card, INFO) lists BOTH · the move after the moves. "Permanent" is the move alone, locked on, as since build `2026-11-07ff`. PLAY STYLE (DEFENSIVE, BALANCED, AGGRESSIVE) is not changed.
- Then: "if a follower has an attack or a meter that fills up for a different charged attack or different special attack move, then it will have it permanently selected until that condition is no longer met."
  - Read as (the agent's, for the owner to confirm): SUNDEW's stings fill its stockpile, and SWEET SCENT is its move while the stockpile is full, until it has healed with it. The Static Orb's CAPACITOR DISCHARGE charges until full, and then it hits as usual while it holds the charges; you release them as before.
  - A consequence: SUNDEW on BOTH does not puff its lure (SWEET SCENT with the stockpile not full).
- The timer (the agent's, provisional): 5 s of everyday hits (`BOTH_REST_SECONDS`), then one turn of the move: its wind-up or strike and its effect. A Brawler's rest is at least its cooldown.
- A close move takes its turn once the follower has an enemy to go for (else a Mage would never come close enough to use it): the agent's.
- Not taken: a separate PERMANENT / SWITCHING setting beside the move (the owner's second message replaced it); a timer on the meter moves.
- Status: Implemented and tested; not playtested. `COMBAT.md` §7.4, `PLAYER-CLASSES.md` §3, `UI-STYLE.md`, `CHANGELOG.md`.

## DECISION: From the owner's playtest of 11p: the fight's objects, RUN, COME (2026-11-11; built in `2026-11-11r`)
- The owner: "if I'm in combat and I'm in front of an object and everything that's happening is also in front of that object, it shouldn't be transparent. And that's really readable."
  - Built: an object (big or small) and a wall piece fade only while they stand in front of someone in the fight.
  - Supersedes build `2026-11-11l`'s "every object of 4 tiles or more, and every wall, flat in a fight" (DECISION: In a fight, the big objects and the walls go flat). `BATTLE-LOOK.md` §2, 14.
- The owner: "the run little button isn't available. Or isn't fully shown."
  - Built: the tucked cards are placed from the card's right edge, and each is clear of ATTACK's tilted top.
- The owner: "I wasn't able to retrieve my team that was holding a position. Make sure that you have some way to retrieve your team as well within that kit next to the attack, run, and all."
  - Built: COME, the orders' COME, as a third tucked card under RUN.
  - The agent's, provisional: COME's emblem (four chevrons closing on a dot) and its place in the kit. HOLD is not on the card (not asked).

## DECISION: The enemy card's full art, and its orders as cards (2026-11-11; built in `2026-11-11o`)
- The owner, on the built trading card: "use this one as a starting off point for the next step of design". Round 2 (ten variations on it): they circled **FULL ART** (the creature filling the card, large; "Very cool"). Then: "We need to move the buttons and jazz them up". Round 3 had seven placements; the owner asked for "Another 10 concepts". Round 4: they circled **TUCKED BEHIND** (the buttons as cards tucked behind the creature's card), "Right direction".
- Round 5 (six ways in that direction, and the motion and the states): **"Build 1 with 4's ATTACK drawn out"**: ALL and RUN tucked behind, fanned a little, their ends showing at the side (no. 1); ATTACK drawn out in front as a whole card with the claws for its picture (no. 4).
- The agent's, within the pick: ALL and RUN are a little slimmer and set higher than in no. 1, so the drawn-out ATTACK card does not cover RUN. ATTACK's count is on a badge (the button still reads ATTACK · 3). The motion is the drafts': the tucked cards breathe, ATTACK glows with a light across it, the emblems move, RUNNING draws RUN out. It is all still under reduced motion. The numbers' panel has no blur, which is lighter for an old iPad.
- Supersedes the look of build `2026-11-11n`'s card (the picture at its left, the buttons flat under it). Its place, its buttons' words and what they do stay. Spec: `UI-STYLE.md`, the corners layout.

## DECISION: The enemy card as a trading card, and the orders' emblems (2026-11-11; built in `2026-11-11n`)
- The owner: "let's redesign those cards. Give me like 10 different designs. And we need to make little emblems for all, run, and attack."
- Ten designs of the card at the left were drafted on the real page: neo slab, command window, versus, target lock, trading card, round buttons, element skin, glass, pixel and comic sticker. The emblems came in three sets of three plus a pixel set: A figures, B signs, C motion.
- Chosen: **design 5, the trading card** (circled on the sheet), and the emblems **ALL from set C** (three slanted cards stacked), **RUN from set C** (two chevrons pointing back) and **ATTACK from set A** (three claw slashes): "I like set C for the all and the run, but I like set A for the attack".
- The agent's, within the pick: the WEAK and RESISTS words are left off the card's chips, as the draft had them. RUNNING and ATTACKING · n/m stand smaller under their emblem so they fit. A long name takes two lines. A long element wraps under the level on the picture's plate.
- Supersedes the look of build `2026-11-11m`'s card (its place, its buttons and what they do stay). Spec: `UI-STYLE.md`, the corners layout.

## DECISION: The enemy card over the squad's orders (2026-11-11; built in `2026-11-11m`)
- The owner: "I want to move the HUD enemy pop-up window to the left to cover up the squad command HUD window under the roster card squad feature and it's going to match the two functions together the one that it's hiding it's gonna have an all button it's gonna have a run button for whenever the creatures are engaged in combat. It's basically like the retreat button and then we'll have a attack button of course."
- Built: in the tablet layout, while a creature is on the enemy card, the card stands in the orders' place, bottom left, over them, with ALL, RUN (the RETREAT order) and ATTACK. With no creature, the orders return (ALL, RETREAT, HOLD, COME). The dial keeps the bottom right.
- The agent's reading: RUN is on the card whenever it shows (the card shows only with a creature near); HOLD and COME are not on it (the owner named three buttons); the card's body no longer sends the squad (its ATTACK does); a narrow window keeps the old card.
- Supersedes, on a tablet, the enemy card at the bottom right (`UI-STYLE.md`, the corners layout).

## DECISION: In a fight, the big objects and the walls go flat (2026-11-11; built in `2026-11-11l`)
- The owner: "Whenever we go into battle phase or whatever, it needs to hide things like the truck and the oil tanks or whatever, the poison purple tanks, and the walls and stuff like that, and just make them like solid ground with a little bit of transparentness of the object still visible."
- Built: while the battle view is on, every object of 4 tiles or more fades to its ghost (floor under it, outline round it) whether it hides a fighter or not, and every wall is drawn faint. Small objects keep the earlier rule (they fade when they hide a fighter). They all still stop shots and the way.
- Supersedes, for big objects and walls in a fight, "every other object stays as it is, and the walls stay" (`BATTLE-LOOK.md` §2, 5) and, in a fight only, "walls never react" (`FACILITY.md`).
- The agent's, provisional: 4 tiles; the ghost's 30%. Spec: `BATTLE-LOOK.md` §2, 14.

## DECISION: Brawlers stand and strike (2026-11-11; built in `2026-11-11k`)
- The owner: "We need to change it where the brawlers don't circle around the enemies. That's very hectic for reading a battlefield."
- Built: within reach (1.4 tiles) a Brawler stands where it is and strikes; it went round its enemy at 0.8× its speed before (js/npc.js). Several on one enemy are kept apart by the separation pass (`FOLLOWER_SEP`). Nothing else about the approach, the formation or the attacks changes.
- The Brawlers' attack animations are being made by another agent at the same time (the owner, 2026-11-11), on their own branch.
- Docs: `COMBAT.md` (the formation).

## DECISION: The battle look, the JRPG feel (2026-11-11; built in `2026-11-11h` and `2026-11-11i`)
- The owner: combat "more like a JRPG"; each attack with "sort of an animation"; going into a battle the view "zooms in and kind of blurs out the edges a little bit"; the numbers "a little bit bigger"; "the different effects are displayed in different fonts that represent the different types of damage and stuns".
- Chosen from options: **real-time stays, a JRPG look** (not turn-based battles, not freezes or slow motion on big moves); **the battle view when a creature engages** you or your squad (not on a locked target, not big moves only); **one face per damage type and one for statuses** (not three families, not a face per element); **new attack frames per form**, baked from each form's model (not motion on today's sprites, not motion first).
- Then, after the first drafts: the owner, "let's make it to where the objects become invisible in that battle phase". Chosen from options: **only the objects that hide a fighter** fade out (not all but the fight's own, not every object), and **they still count**, with a faint outline on the floor (not fully invisible, not out of the fight). The battle view's strength approved as drafted (1.25×; blurred and darkened edges on HIGH, darkened on LOW).
- Then: the faces, column C ("I like dont c", read as "font C"); the attack frames, the Brawlers first; a faded object more visible than the faint outline.
- Then: "ELECTRIC RESIST" replaced. The owner first asked for the element on the number, drafted as A (its symbol behind) and B (a plasma badge). Then: "It should say resist / weak. Just have a rectangular texture behind it that has the element of the opposition attack." Then: "No, not necessarily a rectangle, like a irregular ball of plasma or texture that represents each element." Then, after the detailed balls were drafted: "No just make it a irregular blur that only slightly gives character." The word reads WEAK or RESIST on a soft irregular blur of the attacking element's colours, its edge moving a little in the element's way; A, B, the rectangle and the detailed balls are superseded.
- Then the blur dropped too: "forget the little background effect". The experiment now: writing on the floor in one standard face. WEAK written on the ground, shaking; STUNNED on the floor; RESIST floating off like nothing. In a fight each fighter's tile lit with a bigger health bar on the floor; the player's bars stay at the top.
- Then: "the character names are not visible" in a fight; by the floor bar an element tag (if it has an element) and the level.
- Then, on a sketch over the draft: STUNNED stays the word, turned to face the player ("oriented with the user's eyes"); drafted level across the screen, squashed to the floor's slant. The owner: "Ugly". Of three more (along the tile, halfway, standing), "Revert where stunned is on the ground": the floor's words run along the tile, as before.
- Then, on a sketch: "the number pops out of them and then smashes the ground where the HP bar is to knock it down". A hit's number flies out of whoever was hit and lands on its floor bar; the bar drops when it lands (the squash, the ring, the falling piece the agent's). "I like it, but the numbers disappear sooner": gone within 8 frames of landing. Then: the extra from a weakness or a bonus elemental damage shows up after the first drop, and the bar moves only as the numbers land (+N in gold, the agent's). Then: "less jumping, more fitting into place": a number glides to the bar's cut and lies flat along it. Then: no floor bars for your followers; the on-screen roster lights up and shakes the follower's card, and its health bar moves, when a hit lands on it. Then: its damage, healing and the effectiveness words (WEAK!) fly out of its card on the roster too. Then: every hit's number is knocked off the way the blow was going, so the two sides' numbers part; a creature's goes back to its bar, a follower's just goes.
- Then: "We're removing the defeated text": the DEFEATED over a unit that falls, taken out in every fight at once (build `2026-11-11g`). The boss's banner and the Nest console's state stay.
- Then, after the last drafts (the numbers knocked off the way the blow went, the roster's pops): "build it". Built in two steps: the battle view and the floor (build `2026-11-11h`), then the numbers and the roster (`2026-11-11i`). The attack frames were never drafted, so they wait.
- The spec, its provisional details and the steps (drafts first): `BATTLE-LOOK.md`.

## DECISION: The Electro Skink's everyday hit is a swirl (2026-11-11, build `2026-11-11k`, branch `claude/skink-swirl-attack`)
- The owner, asked how a follower's primary attack should move (Brawlers first, one at a time, "You describe each one"; the Electro Skink first): "what would be cool is if he like swirls around the enemy in a vortex really fast and then pops back to natural form."
- Asked whether it really moves round the enemy: **"Looks only"** (the Skink stays; the vortex is drawn). Asked how the damage spreads over the swirl, the owner declined the options: **"It's the primary attack, you should just have one number, a good question would be what's the damage type"**: so **one hit, one number**. The chain to up to two more enemies: **"Drop it"**. The damage type: **"Slashing"**, which was already its form's type (the hit is half Slashing, half electric as every follower's is; the agent had first said the code made it Elemental, which was wrong).
- Of the first drafted still frames (a flat ring of three bodies): **"keep it as is"**, and put it in the game.
- Agent's (provisional): 6 + 12 + 6 frames, 0.35 × ATK landing as the ring closes; the ring at the Skink's own scale.
- Alternatives offered and not taken: damage in four or six ticks across the spin; the swirl passing on to a second and third enemy; Elemental, Piercing or Crushing as the type; a tilted or tornado-shaped vortex, speed streaks, a different size (offered as next steps; "keep it as is").
- Status: Implemented and tested; not playtested. `COMBAT.md` §7.4, `CHANGELOG.md`.

## DECISION: The Electro Skink's green tile goes with its swirl (2026-11-11, build `2026-11-11l`, branch `claude/skink-swirl-tile`)
- The owner, trying the swirl: "Whenever it attacks the little green square tile, highlight should match where it is at attacking the enemy." The green square is the battle view's lit tile for a follower (`BATTLE-LOOK.md` §2): it stayed at the Skink's feet while its body was drawn round the enemy.
- Read as: during the swirl the green tile is lit at the enemy, where the Skink is shown. The agent's detail, provisional: it is drawn a little wider than the enemy's red tile (0.52 of a tile, not 0.42) so both outlines show instead of one on top of the other.
- Alternatives not taken (not asked): the same size as the red tile (the two would overlap exactly); lighting the tile only when the Skink is not at the enemy.
- Status: Implemented and tested; not playtested.

## DECISION: The Thunderhead's STATIC VORTEX is a dark storm, modelled in three.js (2026-11-11, build `2026-11-11m`, branch `claude/tornado-designs`)
- The owner: "For the Thunderhead, I want to work on his secondary attack. It's like a whirlwind vortex, and I kind of want to make it a like a tornado sort of look, and remove the highlighted floor effect." Asked its make, the floor and the size: a wind funnel with sparks, the disc and ring both gone, tall and narrow. Then: "Give me 6 different designs of that hurricane or tornado." On the first flat canvas drafts of them: **"This needs three.js graphics"**: so the six were modelled in three.js and baked (A wind funnel, B lightning funnel, C dark storm, D hurricane, E debris tornado, F energy braid). The owner chose **"C"**.
- Not taken: A, B, D, E, F (kept as drafts in `forms41.js`); the first canvas version (branch `claude/thunderhead-tornado`), superseded.
- Consequences: the floor disc, the dashed ring and the three lightning arms are gone; the pull's 2.5-tile reach is no longer drawn.
- Then: **"make it transparent though a little bit"**: the whole storm is drawn at 70% (`VORTEX_ALPHA`) on top of the funnel's own 75%.
- Agent's (provisional): the 70%; the funnel baked 75% opaque; a sheet frame every 6 game frames; lightning every 4th loop; the size (about 4 units tall, 3 across at the top).
- Not changed: what the move does (reach, radius, life, pull, bite): look only.
- Status: Implemented and tested; not playtested. `EFFECTS.md`, `CHANGELOG.md`.

## DECISION: The Quillstone's attacks: a dive, and a turn, a volley and a bare second (2026-11-11, build `2026-11-11n`, branch `claude/quillstone-attacks`)
- The owner, describing the Quillstone (Brawlers first, one at a time): "it's really easy. It just dives forward a little bit for the primary attack, and for the secondary attack, it should turn around and shoot off all of its projectiles, and they should disappear for a second."
- Asked which way the quills go: **back to the enemy** (it turns its back and the quills shoot out of its back toward them; not a full spin, not quills flying away from the enemy). Asked how they come back: **"grow back fast"** (not pop back at once). Then, of the first drafted frames: **"Yes quill stone"**: put it in the game.
- Consequence (the agent's reading, said at the time): the two black front spikes are quills too, so they go with the rest for the bare second.
- Decided by the agent, provisional: the quills leave 12 frames after the turn begins (they used to leave at the cast), bare about a second (about 57 frames), regrowth 20 frames, the dive about 13 px.
- Not changed: the quills' number, fan, speed, damage and range; the move's cooldown length; the everyday hit's damage and rest. **Changed, as a consequence:** a burst's cycle is 12 frames (0.2 s) longer, because its cooldown starts when the quills are done and they now leave after the turn (the agent kept the cooldown's start where it was and said so; shortening the cooldown by 12 frames instead is open).
- Status: Implemented and tested; not playtested. `COMBAT.md` §7.4, `EFFECTS.md`, `CHANGELOG.md`.

## DECISION: The storm's fix: bigger and twistier, a puffy swirling cloud, a flashing glow (2026-11-11, build `2026-11-11q`, branch `claude/tornado-fix`)
- The owner, of the Thunderhead's storm (design C, merged in `2026-11-11m`): "Need design fix for tornado." Asked what was off: the size or shape, the cloud on top, the colour or lightness. Asked which way: the funnel **"Bigger and twistier"**, the cloud **"Swirling cloud"**, the colour **"Lighter grey-blue"**; fix design C, not another design.
- Then, of the first revised cloud (a flat spiral): **"a more puffy, chaotic cloud, but I like the formation"**: the spiral arms stay, each puff uneven. (The agent's first attempt filled in the gaps between the arms and lost the formation; it was thinned until the spiral read again. Whether it reads enough is for the owner to say.)
- And: **"Instead of having a noodle lightning bolt, just make it to where there is a flashing gradient, sort of like the gradient that's under Thunderhead Sprite."** The bolt is gone; a soft yellow glow flashes over the storm.
- Then, of the first flash (a glow over the cloud): **"The gradient needs to just be on the floor."** It now lies on the floor under the storm, flat to the floor's slant, drawn under it. (This puts a glow back on the floor, as the owner asked for the old disc to go: the owner's word, "just be on the floor", is followed.)
- Agent's (provisional): the sizes; the glow's strength (0.6) and radius (about 110 px across the floor's slant); two pulses in the middle of every 4th loop; the puffs' sizes and number; baking only the one row and loop the game draws.
- Not changed: what the move does (reach, radius, life, pull, bite); the 70% the owner asked for earlier.
- Status: Implemented and tested; not playtested. `EFFECTS.md`, `CHANGELOG.md`.

## DECISION: The Thunderhead's STATIC VORTEX gathers the enemies in front of the storm (2026-11-11, build `2026-11-11q`, branch `claude/tornado-fix`)
- The owner, of the storm (a tornado standing on the enemy it was cast on): "Just need to make sure that the creatures are pushed to the opposite side of the tiles so that they're not being completely hidden." The pull used to gather every enemy at the storm's exact middle, where the tornado stands and is drawn over them.
- Asked where to hold them and how far: **"In front of the storm"** (on the camera's side; not a ring round it, not to one side) and **"About 1 tile"** (not 1.5, not 0.7).
- A changed game rule, within the owner's own request: the pull's end point is a spot `VORTEX_HOLD` (1) tile in front of the middle (+x and +y together: straight down the screen), not the middle. **Not changed:** who is in the storm (2.5 tiles from the middle, and in sight of it), the reach, the pull's strength (0.06 a frame; not a beetle or a boss), the shocks, the 4 s.
- Seen in the real page: both enemies gather just in front of the funnel's foot, their legs, lock brackets and tiles clear; the funnel's narrow foot still overlaps the top of their bodies a little, and they overlap each other (they share one gathering point). A larger hold (1.5 tiles) would clear that; offered.
- Status: Implemented and tested; not playtested. `FOLLOWER-COMBAT-REDESIGN.md` §2.6, `EFFECTS.md`, `CHANGELOG.md`.

## DECISION: The Frost Maw's attacks: a lunge-bite, and CHOMP with its own mouth, bigger (2026-11-11, build `2026-11-11v`, branch `claude/frostmaw-attacks`)
- The owner, after dropping the homepage work and asking for the next creature without attack animations ("Pick another creature that doesn't have animations"): the agent picked the Frost Maw (the next Brawler) and offered three looks for each attack. Chosen: **"Lunge-bite for the hit, giant jaws for CHOMP"** (not the frost breath or the head-slam; not the Maw's own double snap or the freeze-in).
- First build: giant ice jaws as a separate effect dropped on the enemy. The owner: **"The secondary attack looks wild. The jaws should not pop out of the character. He's a brawler, so whenever he attacks, he should move up to the enemy."** Second build: the Maw walks up first, the jaws still separate. The owner: **"I do not like how the jaws pop out of the character."** Asked where they should come from (its own mouth bigger / rise from the floor / slide out of its mouth / no giant jaws): **"Its own mouth, bigger".**
- Then, interrupting a test run: **"He should look like a powdered snow Pac-Man with teeth that's sunken into the floor. So make sure we keep that design and actually redo the design a little bit. Not the shape, but the texture."** The shape stays (dome, mouth, fangs); its texture becomes powder snow with a drift round its foot, so it sits sunk into the floor.
- Then, of the snow version: **"Make sure the inside of his body or cave, if you will, mouth is like a lighter color. That way you can tell the difference between it and the floor."** A first, pale ice blue: **"Way to light"**. Now a medium blue, lighter than the floor.
- Then: **"Looks like there's the old animation baked in. It looks like three triangles pointing outward from his mouth."** (its fangs, swinging out of the mouth): they are shorter now and stay in.
- Built: the separate jaws are removed. CHOMP walks the Maw up to the enemy, then its own body rears up, swells and slams down over it (new frames of its sheet). The bite lands as it slams, 16 frames after it arrived (it landed at the cast before): a consequence of drawing the move before the bite, so the damage and the picture agree. Its damage, stun, slow, reach, sight and wait are unchanged. The everyday hit is a lunge in the sprite (looks only).
- Agent's, provisional: the swell, the poses and timing (16 frames rearing, 16 slamming), the lunge's distance, the walk's speed (0.12 tiles a frame) and stopping distance (0.8).
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Jelly Ram's everyday hit is a tentacle lash (2026-11-11, build `2026-11-11w`, branch `claude/jellyram-attacks`)
- The owner: "Pick the next one to animate the primary attack." The agent picked the Jelly Ram (the next Brawler) and offered three looks: a tentacle lash, a head-ram, a bubble burst. Chosen: **"Tentacle lash"**.
- Built: three of its tentacles whip up over the head and out in front toward the enemy and back (its own 8 frames of the sheet). Looks only. Its second attack, WOBBLE SLAM, keeps its own frames. The Ram already walks up to its enemy as every Brawler (`2026-11-11k`).
- Agent's, provisional: which tentacles (the three odd ones), how far and how high they reach, the timing, the lean.
- Status: Implemented; not playtested. `CHANGELOG.md`.


## DECISION: The lag in the Nest's queen fight: the rock painted once; THE ANT QUEEN to the Deep Brood, the test console gone (2026-11-12, builds `2026-11-12c` and `2026-11-12d`)
- The owner, of a fight with the queen in the grown Nest: "Something about [battling] the queen in the new nest area crashes the game when it's about mid-fight. But we need to remove the test queen area anyways and move her deeper into the nest." Then: **"Okay, it wasn't a crash. It was a really bad lag, and I was down to a really low FPS. Can we make it to where all the assets load in a pre-made package whenever the player [...] reach[es] the website, and then we will not have this problem anymore?"**
- The agent measured the fight first (headless Chromium, the real page): no picture was loading mid-fight; the rock walls, drawn afresh every frame, were the biggest share of the drawing. Offered: paint the walls once (recommended), the package anyway, or measure on the iPad first. Chosen: **"Paint walls once"**. Not chosen, not built: a package of every picture loaded when the page opens (a longer first load and more memory on the iPad, and the agent did not expect it to cure this lag).
- Of the queen, offered the Deep Brood (20 × 12 tiles at the end of the main way, where the way down starts), the console removed or kept. Chosen: **"Deep Brood, console gone"**: she lives in the Deep Brood; the first cavern keeps its eggs and loses the test console (the queen's reset, the test squad, the damage meter); she still pays nothing until her rewards are decided.
- Status: the rock painted once, implemented and tested in `2026-11-12c` (`FACILITY.md`, "The rock painted once"); the queen's move in `2026-11-12d` (`NEST.md`). Not playtested. `CHANGELOG.md`.

## DECISION: The Seeper's everyday hit is a leg stomp (2026-11-11, build `2026-11-11z`, branch `claude/seeper-attacks`)
- The owner, naming the next creature: "Seeper!" The agent offered three looks for its everyday hit: a leg stomp, a shell bash, a goo lob. Chosen: **"Leg stomp"**.
- Built: it rears one front leg and slams it down toward the enemy, goo flung from the foot (its own 8 frames of the sheet). Looks only. ERUPTION keeps its own frames. As every Brawler, it already walks up to its enemy (`2026-11-11k`).
- Agent's, provisional: which leg, how far and high, the goo, the timing, the lean.
- Status: Implemented; not playtested. `CHANGELOG.md`.

## DECISION: The Rift Mimic's everyday hit is a shard shot (2026-11-11, build `2026-11-12d`, branch `claude/mimic-attacks`)
- The owner, naming the next creature: "Let's do the riff mimic" (the Rift Mimic). The agent offered three looks for its everyday hit: a blob arm slap, a shard stab, a pounce flop. Chosen: **"Shard stab"**.
- First build: the shards swung forward into a fist of spikes. The owner: **"How about something where it like pulls one shard straight up and then another shard angled at the opponent and then uses one to ram the other one into the opponent?"** Second build, that: replaced. The owner: **"I don't like that way either. Let's just redo it entirely. I didn't like the first or second animation, so just this time make it to where the shard comes up and shoots at the enemy and regrows like the quill stone."**
- Built: the big shard rises out of its back, tips at the enemy, is shot (the game draws it flying), the Mimic stands without it and it grows back. The hit is the flux hit it always was and lands as the shard does, 18 frames after the cast (it landed at the cast before): a consequence of drawing a shot before its hit, so the damage and the picture agree. Looks otherwise. GRAVITY SLAM keeps its own frames. As every Brawler, it already walks up to its enemy (`2026-11-11k`).
- Agent's, provisional: the timing (8 rising, 10 flying, 32 in all), the flying shard's look and arc.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: Code cards, and a naming system (2026-11-12, build `2026-11-12e`, branch `claude/code-card`)
- The owner: "Go ahead and make a code card feature for my game." Nothing about a "code card" was in the repository or the Notion archive; the agent asked. Chosen: a code **redeemed** (typed in), **on the pack/card screen**, and first **once per save**; then, on the first build: **"It shouldn't mention anything upon save, and it shouldn't be only once."** Superseded: a code works as often as it is typed, is not saved, and nothing on the screen speaks of saving or of once. Its gift, for now: **"a lvl 20 mantis clone that's integrated with the mutator clones"**, the **Tank**; to "who may redeem it and with a clone out" the owner wrote **"Emotional Support 💚 is the message adds to squad"**; the codes **"Kylie" or "frommatt"**, the creature's name **Emotional Support**, **"add a naming system"**.
- Built: the box on the shop tab; the gift (a level 20 mantis tank clone, the Mutator's primary clone for a Mutator); names on units (`nick`). Spec: `CODES.md`.
- The agent's readings, provisional: any class may redeem it; a clone already out refuses the code rather than being replaced (the Mutator's one-clone rule stays, so the gift can be had again once the clone is dismissed or has fallen); no rename screen yet.
- Status: Implemented and tested; not playtested. `CODES.md`, `CHANGELOG.md`.

## DECISION: The Ember Hood's everyday FIREBALL is a hood flare (2026-11-12, build `2026-11-12g`, branch `claude/mage-attacks`)
- The owner: "Work on the mages." The agent read it as the Mages' everyday-shot animations, one at a time as the Brawlers' were, took the Ember Hood first and offered three looks: a hood flare, a crystal spit, an overhand throw. Chosen: **"Hood flare"** (and "Ember Hood is fine" as the first mage).
- Built: over the shot's wind-up the hood swells, its diamond and gems blaze and a fireball forms in front of it; it is gone as the shot leaves, and the hood settles. Looks only: the shot, its 12-frame wind-up and its rest are unchanged. HEXFIRE keeps its own frames.
- Then, of the first build: **"I like the first phase of that fireball, but whenever it switches to like the gradient, high gradient orb, I don't like it. Make it look like a fun glowy blob."** The shot in flight (the fire shots' gradient orb) is, for the Ember Hood only, a wobbling blob of flat colours with little blobs shed behind it.
- Open: the other six mages, one at a time (the owner picks a look for each).
- Agent's, provisional: the size of the swell and the fireball, the settle's length.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: HEXFIRE is a volcanic crater under the enemy, with no shot (2026-11-12, build `2026-11-12h`, branch `claude/hexfire-lava`)
- The owner: "Let's work on the secondary attack." The agent took it as the Ember Hood's HEXFIRE and offered three looks (hex brand, flame ring, ember bloom). The owner: **"All right for this one we're gonna need to change the trajectory of it as well. I'm not sure what I know is it barely hits the enemy when they're rushing towards you and they typically are but yeah, no satanic pentagram stuff for just a giant pool of lava"**; parts to change: **"The Hood's cast, So there's no projectile it's just he lights up and then a crater erupts lava."**
- Then, of the first builds: **"Give me a more 3D looking effect, please. Maybe bubbles. But definitely more depth."** and **"make it look more cracked and rigid"** (a round crater with a lip, domed bubbles and angular crust plates); then **"It honestly looks like a bowl of soup or something. Like make it look like a fissure with volcanic activity."** A pure fissure was drafted; the owner: **"Make it still mostly a crater."** Final: a crater with a jagged broken rim (not a smooth bowl), a crust floor split by a glowing fissure, cracks out to the circle's edge, and vents that spit lava and sparks and puff smoke. The smooth round pool, its bubbles and plates are superseded. Then, of the cracks out of the rim (thin orange zigzags): **"Just remove the orange squiggly lines or make those more polished."** They are smooth tapered cracks now.
- Built: no projectile; the Hood lights up over the wind-up; the crater opens at once under the nearest enemy where it stands (this changes how the move aims: it cannot miss a creature that runs on). Radius, life, bite, sight and reach unchanged. The retired Cinder Halo shares the move.
- Open: whether the pool (and the circle with it) should be bigger ("giant": a balance change, not made); the owner's view of the cast time (2.75 s of lighting up) now that nothing flies.
- Agent's, provisional: every size, speed and colour of the look.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The bottom row, the quests at the top left, the landscape member card (2026-11-12, build `2026-11-12g`)
- The owner: "I want to make it to where the UI is cleaned up a little bit. It looks more natural. Things are packed together where they should be." The command menu bottom left, a ROSTER button "directly on top of the command window, no margin"; to its right a slide-out squad roster of horizontal tiles across the bottom that grows as members join and slides back into "a smaller tab"; "cards and a backpack icon. Two different buttons there next to the health bar and shards count. Probably to the left of the core module."
- Then: **"keep the roll out card view function but make it fit a horizontal landscape and make the move selection already selectable with out the drop down menu needed and the energy slots should be above the followers picture and they could react to the energy placements in the picture"**; **"you can put the quest information stuff at the top left. Plenty of freedom for that"**; **"We can hide the pack and cards menu button whenever the roster card is out of the pop-out. Keep it down low at the bottom of the screen."**
- Built as asked (`UI-STYLE.md`, "The bottom row"). QUESTS and the dialogue box went to the top left: the agent's reading of "the quest information stuff" (the Crystal's words carry the next step). If only QUESTS was meant, the box can go back to the foot.
- The agent's, provisional: the strip's sizes and its tab (◂, ▸ with the count), the PACK over CARDS, the strip over THE CORE upright and under 1020 px, its shift past the enemy card in a fight, the card's three columns (two upright), the energy lines, glow, flash and hop, the card at most 680 px wide, QUESTS' size.
- Supersedes: the squad's cards stacked over the orders (`2026-11-10c`); the dock's CARDS and QUESTS (`2026-11-11w`); the dialogue box at the foot on a tablet or a desktop (a phone keeps it at the bottom, as the owner asked on 2026-11-01); the member card's single column (`2026-11-10c`, `2026-11-10e`: the ENERGY band of draft B is kept, over the picture now); the enemy card staying while a member's card is open; THE CORE's PACK tag (`2026-11-11t`: the PACK is its own button again).
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: THE CORE's bars upright beside the cube; PACK and CARDS in its slab (2026-11-12, build `2026-11-12h`)
- The owner: **"let's make [the player's health] a vertical bar and put it to the right of the character model ... And then we can tuck the pack and cards in where that health bar used to be"**; then **"flip pack and cards to where they're on the right side and the shard count is on the left side."**
- Built: the three bars one over another right of the cube (and its siphon); the slab with the shards at its left and the PACK and CARDS at its right (`UI-STYLE.md`, "The bottom row").
- The agent's, provisional: the bar's size and place, the buttons' size, PACK before CARDS; the two buttons still give way while a member's card is open (the owner's rule of build `2026-11-12g`).
- Supersedes: build `2026-11-12g`'s PACK and CARDS left of THE CORE, and THE CORE's bars in its slab (`2026-11-11t`).
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The top corners' icons; ? in SETTINGS; the Clone Bay in the Experiment Lab (2026-11-12, build `2026-11-12i`)
- The owner: **"Put the map button at the top right and make it transparent with a map icon, and put the settings up top next to the quest as just an icon, and make it look more like a 3D cog, and put the question mark next to the settings, or put the question mark inside the settings ... pop-up. And then the clones, that's actually going to be found in the experiment lab. You have to go to the experiment lab to activate the clones and buy clones and stuff. So that gets removed from the permanent HUD. Hopefully there's enough space at the bottom for a roster card squad thing for clones."** Of the first, flat icons: **"Those icons look awful, and the map should be on the opposite side of the location tag because the features should be pushed to the right side and not have a little icon pushing them out towards the middle."**
- Built: the cog and the map rendered in 3-D (three.js, as THE CORE's cube), MAP left of the room's name; ? as a row of SETTINGS (of the owner's two choices, the one that leaves the HUD clearer); the Clone Bay as a station on the Experiment Lab's second glass test chamber; the Mutator's clone keeps its card on the squad strip (it had one since 2026-11-01).
- The agent's, provisional: the icons' looks; the chamber the bay stands on.
- Supersedes: the dock's SETTINGS, MAP, CLONES and ? (`2026-11-11w`), and the flat icons of the first try.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Rimestar's everyday shot is a fins flare (2026-11-12, build `2026-11-12i`, branch `claude/rimestar-attacks`)
- The owner: "We'll talk about the rhyme star" (the Rimestar). The agent described what each of its two attacks does and offered three looks for the everyday shot (fins flare, shard spin, cold pulse). Chosen: the **everyday shot**, **"Fins flare"**; then: **"like the wings separate into two parts each, so there's six."**
- Built: over the shot's wind-up each fin splits lengthwise into two halves that open like a V (six), the diamond blazes and a ball of frost forms in front; it is gone as the shot leaves and the fins close. The shot in flight is the Ember Hood's glowy blob, frosty (the agent's reading of the owner's earlier note; the old shard is no longer its shot). ICICLE VOLLEY unchanged.
- Open: the Rimestar's second attack, ICICLE VOLLEY, has no animation of its own yet; the other five mages, one at a time.
- Agent's, provisional: the opening, the ball's size, the settle.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Rimestar's ICICLE VOLLEY is a spinning fan that shoots crystals (2026-11-12, build `2026-11-12j`, branch `claude/icicle-fan`)
- The owner: "Yeah, let's take on Icicle Volley. So, what, doesn't it already have like an animation?" The agent said what it had (the old generic cast on release only; nothing during the 2.5 s wind-up) and offered three looks (frost charge, fin icicles, cold bloom). The owner chose none of them and said: **"We can have it to where it turns into a fan and it shoots crystals at the enemy."**
- The agent first built a folding (hand) fan; the owner corrected it: **"when an American says a fan, they're talking about a spinning fan you'd have in the office."** That draft is **superseded**. Built: over the wind-up the six fin halves become the blades of a spinning fan facing the enemy, faster and hazier each cell, with a crystal at each tip; three crystals are thrown forward as the three icicles leave. Looks only. The move's numbers are unchanged.
- Open: the other five mages, one at a time.
- Agent's, provisional: the blades' pitch, the crystals' size and colour, which three launch, the turn and blur per cell. Open: whether the owner wants a smoother spin (more cells).
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The command card: ROSTER a long tilted card, ALL, HOLD and COME standing up behind it (2026-11-12, build `2026-11-12l`)
- The owner: **"we need to have the little command menu card on the HUD that has all the buttons ... match the style of the little ... cards coming out of the battle phase little locked on card ... includes the roster as a part of the mix. And then whenever a creature appears ..., that little command card goes away or goes to the side cards, make the roster pop up above it as a long card that's kind of tilted"**; then **"Retreat can go away in calm mode."**
- A first try (ROSTER the whole face of a tilted slab, the orders tucked behind it) drew **"I don't like how it's just roster and that's it. So let's give me 10 different designs of this menu."** Of ten drafts drawn in the real page, the owner circled design 5 (LONG CARD): **"This one with no little followers."**
- Built: ROSTER a long card tilted as the enemy card's cards are, with the roster's count and who the orders go to (a tap opens the roster). ALL, HOLD and COME stand up behind its top edge, each its emblem over its word. With a creature locked the enemy card takes the box and the same ROSTER card rises above it. The dock's ROSTER is not shown in the corners layout.
- Read as: "no little followers" means the three small faces of the squad that design 5 had on the ROSTER card (taken off). The squad strip stays.
- The agent's, provisional: the sizes, the count, the motion, HOLD's and ROSTER's emblems.
- Supersedes: the orders box of build `2026-11-12g` (ALL, RETREAT, HOLD and COME, the dock's ROSTER on it) and the first try.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Hornshell's ECHO PULSE pulls its arms in and sends out a ring of water (2026-11-12, build `2026-11-12l`, branch `claude/hornshell-pull`)
- The owner chose the Hornshell ("Static words not really in the game right now pick something") and, of its ECHO PULSE: **"he dips into his ring and then creates a water ring that hits enemies for crushing damage."** Asked whether that changes the move, the owner chose **looks only** and explained: **"The design is kind of like a hermit crab and it's inside of a pot or a vase so make it to where he pulls his arms inside and by doing that it creates a water ring."**
- Built: over the wind-up the tentacles are drawn into the jar; a ring of water spreads at its foot and a wave of water rolls out to the pulse's reach. The move's numbers and effect (a sound ring that breaks wind-ups, core damage) are unchanged.
- Open: whether "crushing damage" should become a real damage type for this move (a rules change: it would need the number and whether the wind-up break stays). Also the Hornshell's everyday shot.
- Agent's, provisional: how far the arms go in, the wave's look, the colours.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
- **Clarified later the same day:** the owner: **"I'm talking about a 3D ring of water looking substance. It's glowing blue goo that shoots at the enemy. That would be his normal fire."** So the glowing blue goo ring is the Hornshell's **everyday shot** (built: the arms are drawn in as the ring forms in front of the horn; it flies at the enemy as a ring of glowing blue goo; looks only). Asked what ECHO PULSE should be, the owner chose to **keep what was built** (the arms pulled in, the wave of water on the floor). "Crushing damage" is still open as a rules question.

## DECISION: More risk: the fallen wait at the Crystal and cost it 5-10%; the Ant Nest and each domain one place to hold (2026-11-12, build `2026-11-12o`)
- The owner: **"I want to make the game have a little bit more risk. So, whenever a follower dies, whether it's in the squad or whether it's holding an area in the facility or otherwise, it's returned to the crystal. The crystal loses 5 to 10 HP or percent HP, depending on how much energy the follower had. When a follower is respawned at the crystal, it stays at the crystal. When the player returns to the crystal, they may join the squad automatically and they may continue on from there, but the other followers who were not in the squad must stay in the facility chamber, the crystal chamber, which has no limit now. The only limit is the amount of available rooms to hold in the facility and one checkpoint per domain and the nest. Maybe a few checkpoints in the nest later."**
- Asked: with the Crystal low, **"Keep the 10% floor"** (the follower waits; deaths alone never end a run); COME and fallen followers, **"No: walk back to the Crystal"**; a checkpoint: **"just another place where you can have followers hold it that aren't a part of your squad so like if you take the nest, you can just have followers down there roaming even though they'll die typically if they're not strong enough"**; then **"The whole Nest is one"** and **"2, like most rooms"**.
- Built: the return costs 5% (no energy card) to 10% (three); the fallen come back holding the Crystal Chamber, marked, their place let go; nothing calls them from afar; in the Crystal Chamber the squad's ones rejoin and the rest stay; the Crystal Chamber has no cap; the Nest and the electrical domain are one place each (2), roamed whole.
- The agent's, provisional: percent; the straight line by cards; coming into the Crystal Chamber as "returns to the crystal"; the place names.
- Open: more checkpoints in the Nest later; whether the volcanic layer (inside the Nest) is the Nest's place or its own (`DOMAINS.md` §11).
- Supersedes: the 3% revival (2026-11-01) for followers; a fallen follower going back to its room or the squad; the Crystal Chamber's cap of 2; each Nest cave and domain room held on its own.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Thunderhead's everyday shot flies on a string of lightning that connects and breaks off (2026-11-12, build `2026-11-12o`, branch `claude/thunder-string`)
- The owner: "We can work on Thunderhead's everyday shot. He doesn't change his form at all." The agent offered three looks (a flying bolt, a storm puff, a crackling spark ball); the owner chose none and said: **"It should have like a string of lightning that connects and breaks off at some point."**
- Built (the agent's reading, to be corrected): the shot trails a string of lightning joined to the Thunderhead; it snaps off at the Thunderhead's end at 1.5 tiles and is pulled on after the shot, shrinking away. Looks only; the body is untouched.
- Open: whether that is the owner's picture (the string joined to the Thunderhead, or something else that "breaks off"); Voidstar, Rotshard and Thornwhip.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
## FIX: the Hornshell's jar sank out of its sheet in most facings (2026-11-12, build `2026-11-12n`, branch `claude/hornshell-fix`)
- The owner: "the horn shell looks really messed up whenever it's walking around now." Cause and fix: `CHANGELOG.md` (the pull lowered the jar by a step on a model the baker reuses; now set from its resting height). No design decision changed; the owner's looks for ECHO PULSE and the everyday shot are as they were. Lesson kept for the baker: look at every facing of every block of a rebaked sheet, and compare the cells that should not have changed with the sheet before.

## DECISION: The old Experiment Lab becomes The Lounge; a new Experiment Lab, a long gallery west of Teleport Room 1 (2026-11-13; built in build `2026-11-13a`, branch `claude/start-game-project-HSh7Z`)
- The owner, 2026-11-12: **"I want to make the part where the experiment lab is ... a little hangout area that has couches, beanbag chairs, a wall along ... the south side, that's a divider wall, and ... a whiteboard that's on a stand, on its own stand, that's tilted towards the beanbag chairs ... a rug ... maybe some like equations drawn on the whiteboard. And the new experiment lab will be on ... the west side ... connected to the teleporter lab ... a little ... slope staircase droop into the experiment lab, which will be rather large, like kind of 3 times the size as the normal, the present one, and have giant holding tanks and stuff."**
- Of the layout drafts (`design/maps/westlab-draft.js`): **B, the long gallery** (about 23 by 12 tiles, the tanks in two rows); the Cold Storage's stairs **move to the new lab**; the divider **"a full wall, but it's only on the south side"**; the name **The Lounge**.
- The lounge mirrored (the owner, 2026-11-13): **"the opposite setup, like a mirror opposite setup, to where the whiteboard is on the other side, pointing towards the player, looking at the slant."** Drawn: the whiteboard at the west end, north of the door, facing the camera (south-east) at a slant toward the beanbags; the couches and the low table at the east end. The first draft had the board at the east end facing west, its back to the camera.
- Agent's reading, provisional: the lab at the arena's level (1.8 tiles down), its stair 3 tiles wide from Teleport Room 1's west wall; the old lab's stations move with it (the Sequencer, the Serum Hood, the Clone Bay, the Analysis Bench); the lounge keeps its door to Teleport Room 1.
- The looks (the owner, 2026-11-13, of the one-piece drafts of the giant holding tank and the whiteboard and of the mirrored plan): **"Looks good"** (the tank as drafted: glowing liquid and bubbles, nothing in it).
- Built, agent's choices (provisional): the new lab keeps the id `experiment_lab` (its stations, the Clone Bay, the Analysis Bench and the Cold Storage's stairs move with it; the old room is `lounge`); the staircase's mouth between Teleport Room 1's west teleporters; the lounge's divider a thin solid wall (a `divider` window), so no room loses a row; nothing in the lounge's south two rows, which the wall hides from the camera (the plan's south couch is along the north glass); the Cold Storage's stairwell in the lab's north-east corner (the plan's south-east is behind the south wall); the Cold Storage moved to 96 tiles west (the new lab came within sight of it); the rug rose (a styled room washes a dark rug out).
- Status: Implemented (build `2026-11-13a`); verified by the facility, facility-play, cover, Flux room and cave-wall suites and pictures from the real page; not playtested. `FACILITY.md` (the lounge and the new Experiment Lab).

## DECISION: The Lounge opens onto the hallway on its north and east (2026-11-13, build `2026-11-13g`, branch `claude/start-game-project-HSh7Z`)
- The owner: **"Look, there shouldn't be any obstructions on the north side of the lobby or the lounge room or the right side of it either, the east side."** Asked how, the owner picked **"Open them up"**: take the glass away on the north and east, so the lounge opens straight onto the hallway; only the south divider and the west wall (with the passage door) stay; the couches and plants move off those edges.
- Supersedes, for the north and east, the glass the lounge kept in build `2026-11-13a` (the entry above; `FACILITY.md`: "the lounge's north, east and west stay glass"). The divider stays a full wall on the south only.
- Built, agent's choices (provisional): the two sides as `openings` marked `open` (a whole side open: no door, no frame); the couches, the table and the plants a row in from the north and two columns in from the east; the lounge lit and powered with the hallway (its light and the Hallway Relay), as the Stair Room is; the whiteboard left in the north-west corner (the answer named the couches and plants).
- Status: Implemented (build `2026-11-13g`); verified by the facility, facility-play, cover and ant-raid suites and pictures from the real page; not playtested. `FACILITY.md` (the lounge and the new Experiment Lab), `CHANGELOG.md`.

## DECISION: REEF made clear: the Catwalk Spur, BOULDER STEPS, the ledges glowing while aimed, a one-time tip; the tank footbridges taken out (2026-11-12, build `2026-11-12v`, branch `claude/start-game-project-HSh7Z`)
- The owner: **"I really don't understand Stone Pedal's [utility]. I don't understand how to use it properly. So it might be confusing for other people"** ("Not the ultimate, but the utility"). Of the clarity drafts: **"A and C"** (A: the ledges light up while REEF is aimed, a ghost of what a tap does, a two-part prompt; C: a one-time tip with two pictures); where the tip goes: **"The top left area next to the quest and the dialogue boxes should be where the information goes."**
- Of the climb on today's map: **"You can't really tell that that's a high ground area. So let's make another place that it's a high ground catwalk that's really small that could show off this technique better"**, **"maybe the top right next to the other part of the catwalk. Maybe it could be like a L-shaped sort of vibe"**; of two drafts the lower (B) was built. Of the draft: **"Remove this clutter and redesign the reef that doesn't look like a good concept"** (the floodlight and a drum circled). Of ten 3D designs for the climb: **"5 is cool, polish it more details and rocks"**, then **"Build it"**. Then: **"Remove the bridges ... to the tanks."**
- Built: see `CHANGELOG.md`, `TECHNICIANS.md` (REEF) and `FACILITY.md` (the Catwalk Spur).
- Agent's, provisional: the spur five tiles by three (the draft's six narrowed so its face stands 2 tiles clear of the north tank), its paint and light, the chest on it, the drums' new spot (south of the truck), the climb's sprite heights and its grow and fade times, the tip's size and words (the draft's).
- Open: whether the spur stays or moves if the catwalks and the observation deck swap sides (`FACILITY.md`); the climb in the Nest's darker light.
- Superseded: the climb drawn as a chain of stones and spikes (build `2026-11-08m`; history kept); the footbridges from the tanks to the catwalks (their data and drawing kept for a bridge that is wanted again).
- Status: Implemented and tested; not playtested.

## DECISION: The Voidstar's second attack is MAELSTROM, replacing SINGULARITY SHOT; its front arms lift towards the enemy (2026-11-12, build `2026-11-12r`, branch `claude/voidstar-maelstrom`)
- After INK SPIT (built, not liked, dropped: the owner, "I do not like that", then "Delete the branch, we'll skip ink spit"), the owner: **"Make like a little maelstrom AoE effect that throws like purple crystals everywhere and does damage and disorients them."** The owner chose: **replace** SINGULARITY SHOT (alternative: keep both), a **lasting swirl** (alternative: one burst), the game's **blind** as the disorient (alternative: GLITCH, the wind-up break). Then: **"Now animate the void star himself"**; of MAELSTROM (alternatives: the other attack, both) and the body: **"Lifts his front arms up towards the enemy."**
- Built: see `CHANGELOG.md`. The legacy Serpent keeps SINGULARITY SHOT; a Voidstar saved locked on it is carried to MAELSTROM.
- Agent's, provisional (no numbers given): 1.8 tiles, 3 s, a beat every 0.5 s, 0.3 x power, blind 45 frames, a boss not blinded; the reach and wind-up are SINGULARITY SHOT's.
- Open: the numbers; whether a boss may be blinded; whether the Serpent loses SINGULARITY SHOT too; the Voidstar's everyday shot.
- Superseded: SINGULARITY SHOT as the Voidstar's move (history kept; code kept for the Serpent); INK SPIT (never merged).
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
- **The look, revised the same day:** the owner: **"I don't like the purple ring on the ground. Make that go away."** The floor disc and its two rings were taken out of MAELSTROM; the crystals are as they were. Rules unchanged.


## DECISION: The energy cards: real 3D gems over their element's world, moving (2026-11-12, build `2026-11-12q`)
- The owner: **"Let's make those 3D gems and the backgrounds for the energy cards."** The seven gems were modelled in 3D in the shapes locked in for build `2026-11-12n`. Of the electric geode: **"I don't like the electric one. I was imagining just a rock with some crystal coming out of it. And electricity, of course."** It was remade so.
- Three background drafts on the real cards (A, the plasma of `2026-11-09nn` back; B, a small world for each element; C, rays and rings): **"B world"**.
- Built: each card's world (a lava cave, a glacier's aurora, a storm, the void, a reactor, a swamp, a garden) painted once per element, its motes drifting and the storm's lightning flickering; the baked gem hovering over it in place of the card's crystal.
- The agent's, provisional: the hover (the owner was asked "hover or turn" and did not say), the speeds, the flicker, the scenes' details, the motes over the whole card, the reactor's sparks.
- Supersedes: build `2026-11-12n`'s SVG gems (and, through them, the plasma of `2026-11-09nn`); the electric geode.
- Status: Implemented and tested; not playtested. `ENERGY-CARDS.md` §9, `CHANGELOG.md`.

## DECISION: The Thornwhip: a seed fling for its everyday shot, and SEEDFALL is a heal (2026-11-12, build `2026-11-12t`, branch `claude/thornwhip-seeds`)
- The owner asked to animate the Thornwhip (the agent had found its Ultimate PINK THICKET was done earlier, and that its everyday shot and SEEDFALL had no body animation). Of what to build: **"Let's make the normal [attack] be a low damage seed fling, and then whenever you switch to the secondary attack, the Thor[nwhip] heals from its body and from the seeds that turned into healing buds that last for a few seconds."** (Dictated; the agent's reading was stated and the two open points asked.) The owner chose: buds **"Round the Thornwhip itself"** (alternatives: on the weakest follower; on the enemy's patch as before) and **"No, healing only"** (alternative: a small bite too).
- Built: see `CHANGELOG.md`. The everyday shot is as it was (a low, half-power seed); its vines now play their fling. SEEDFALL no longer hurts: seeds flung round its feet grow into buds that heal it and the followers among them. The Player card SEED GUNNER's circle (the old SEEDFALL effect) is kept.
- Agent's, provisional (no numbers given): 3% of maximum health a beat, every 0.5 s, for 4 s, 1.5 tiles round; it casts with an enemy in reach.
- Open: the numbers; whether it should cast only when a friend is hurt; the move's name.
- Superseded: SEEDFALL as the Thornwhip's damaging circle (the design of 2026-11-02: "enemies there are hurt, allies there are mended"); history kept, code kept for the SEED GUNNER.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.

## DECISION: The Rotshard's crystal splits for ROTTEN DECOY (2026-11-12, build `2026-11-12u`, branch `claude/rotshard-split`)
- The owner: "Let's do the Rotshard next." The agent set out its attacks (CORRODE SHOT and ROTTEN DECOY had no body animation) and offered ideas; the owner chose, for ROTTEN DECOY: **"the crystal splits"** (over the wind-up a second black crystal grows out of its pool and breaks free as the decoy).
- Built: see `CHANGELOG.md`. Looks only; the decoy still lures at once.
- Agent's, provisional: the crystal's size, the flight (14 frames) and that the decoy is drawn only once it lands.
- Open: the Rotshard's everyday shot (CORRODE SHOT), the last one of the mages' everyday shots with no look of its own besides the Voidstar's.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
- **The placement, the owner's, the same day:** of the decoy: **"the rotten decoy shouldn't go directly towards the enemy. It should go kind of out to the side where there's less clutter."** Built as a rule: out to one side of the line to the enemy (1.5 or 3 tiles), on the least cluttered spot (walls, objects, creatures); the agent's guesses at how far and what counts as clutter are provisional and open.

## DECISION: The Rotshard's everyday shot is a crackling soul blob in its own colour (2026-11-12, build `2026-11-12w`, branch `claude/rotshard-soul`)
- The owner: **"The corrode shot should look like a shocking soul blob that hits the target."** Asked what "shocking" meant and whether the body should move: **"Crackling with neon, bright neon green, but no gradient just highlighter color"** and **"Yes, a little."** Then, on seeing the neon blob: **"Wrong color. It should be the same color as [the Rotshard]."** The neon draft is **superseded, not merged**; the blob is the Rotshard's own crystal green, flat.
- Built: see `CHANGELOG.md`. Looks only: the shot's damage and its armour-eating are as they were; the splat on the target replaces the floor ring its landing drew.
- Agent's, provisional: the face, the tail, the crackle, the tipping of the crystal, the frame counts.
- Open: the Voidstar's everyday shot is the last mage's everyday shot without a look of its own.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
- **The look, revised the same day:** the owner, of the first look: **"it shouldn't have a fucking skull in it. And the lightning looks bad. It should just really be kind of like should look like it's zooming, even though it's a slow-moving projectile. But it's like smoke, lightning [...] kind of dullish, I guess. And the"** (the message was cut off). The face and the bright sparks were taken out; the blob is stretched with speed streaks and a smoky tail, and the lightning is dull smoke-lightning streaming back from it. The rest of the owner's sentence is not known: **open**.
- **Then the owner, circling the second draft's picture (radial bolts, speed streaks):** **"This looks correct just make the streaks / bolts have borders that get bigger towards the shard... if that makes sense."** So the bolts and the speed streaks **taper**: thickest where they leave the blob, thinning to their tips. (A third draft whose bolts streamed back in a cone was tried and not wanted; it is not kept.)
- **Refining the look** (the owner: "Keep refining the look"; of the agent's list, picked: **"Smoother bolts"**): the bolts are four smooth wisps that curl and wave, not zigzags; they still taper (thick at the blob, thin at the tip). Not yet picked: more character in the blob, stronger streaks, a bigger splat, the body's gather.
- **The wisps' angles** (the owner, of the smooth wisps: **"Close but the angles not right should be more like flex coming off, not angled towards the spot aimed"**; "flex" read as flicks/flares, the agent's reading): the wisps come off the **sides and back** of the blob with their tips swept back, none pointing towards where it is going.
- **Smaller towards the back** (the owner: **"Then make them smaller towards the back of the projectile. Or"**; cut off at "Or"): the wisps near the very back of the blob are shorter and thinner (about 57% of the side ones). The rest of the owner's sentence is not known: **open**.

## DECISION: The Voidstar's everyday shot is a one-two slap of telepathic tentacles (2026-11-12, build `2026-11-13b`, branch `claude/voidstar-tendrils`)
- The owner: **"How about the void star slaps the enemy with telepathic tentacles?"** Asked what they are made of and how many: **"Ghostly violet energy"** (alternatives: its own stretched arms; both) and **"Two alternate"** (alternatives: one whips; three at once).
- Built: see `CHANGELOG.md`. Looks only; the shot's damage, speed and timing are as they were; the tentacles reach to wherever the shot is.
- Agent's, provisional: the look of the tentacles and the slap. Open: the Voidstar's body moving for the shot.
- Status: Implemented and tested; not playtested. `CHANGELOG.md`.
- **Revised the same day:** the owner, of the first draft (two tentacles reaching out of the orb to the shot): **"I was thinking short, stubby tentacles that are detached from the follower, and they appear on the targeted creature."** So the tentacles are short and stubby, not joined to the Voidstar, and appear on the creature the shot lands on, one-two slapping it; in flight the shot is only a small violet mote. The first draft is **superseded, not merged**.
- **Then the owner: "Make it look 3d rendered."** The stubby tentacles are now a modelled 3-D piece (`slap`: glossy violet gel, tapered to a blunt tip, a brighter core, small suckers, 12 frames of a swing, the second slap mirrored), baked like the other effect pieces. **By the art process (docs/ART-PROCESS.md) it is on the `?fx=3d` preview only until the owner approves it in the game** ("Approve it for everyone"); for everyone the flat tentacles stay meanwhile. Open: the owner's approval.
- **Then the owner, of the 3-D model (blunt and rounded): "Sharper tentacle. That one looks like a dildo."** The model was remade: slim, ridged, tapering to a point with a curl at its tip, no round end and no blob at its base; the flat fallback tentacles taper to a point too. The blunt model is **superseded, not merged**.

## DECISION: The Voidstar waves its tentacles for its everyday shot (2026-11-13, build `2026-11-13c`, branch `claude/voidstar-wave`)
- The owner, asked whether the Voidstar's body should move for its everyday shot (the telepathic tentacles): **"Yes, he should. He should move his tentacles. Wave them."** Its arms are its tentacles: they start to sway as it winds up, wave at full swing while the shot flies and slaps, and settle. Looks only. See `CHANGELOG.md`.
- Agent's, provisional: how far they sweep, how long. Status: Implemented and tested; not playtested.

## DECISION: The Voidstar's 3-D tentacle is approved for everyone (2026-11-13, build `2026-11-13d`, branch `claude/approve-slap`)
- The owner, of the sharp violet gel tentacle piece (`slap`) that had shown only on the `?fx=3d` preview since build `2026-11-13b`: **"Approve it."** It is added to `FX3D.approved` and shows for everyone. Status: Implemented and tested; not playtested on an iPad. `CHANGELOG.md`.

## DECISION: The ants a little edgier: sickle jaws, a heart-shaped head, slanted eyes (2026-11-13, build `2026-11-13q`, branch `claude/start-game-project-HSh7Z`)
- *(Superseded for the 3D view, 2026-11-22: its ant is THE STALKER, variation D, the owner: "Earthy and the sewers look good"; see that entry. The 2D drawing keeps this look.)*
- The owner: **"what can be done to make the ants look better? I kind of want to make them look a little bit more edgy, but not too much. What do you think we should do? Like, I'm thinking like their forceps should have like..."** The agent proposed one piece, drawn with the game's own kit (`design/ants/edgy-draft.js`): **"Very right direction good jawb."**
- Built as drafted: sickle jaws (about 40% longer, a tooth each, sharpened pale tips; almost meeting at rest, wide and snapping on a bite), a heart-shaped head (stronger on a tank or a boss) with a brow ridge over slanted eyes, a short point on the gaster. The colours, sizes, body, legs and walk are unchanged.
- Tried and dropped (agent's): spines on the thorax and the waist; at the game's size they read as stray lines.
- Agent's choices (provisional): each class's jaw length (`ANT_JAW`), the tips' colour (`ANT_JAW_TIP`), the head's outline.
- Status: Implemented (build `2026-11-13q`); verified by `tests/bugs3d.js` and pictures from the real page; not playtested. `CHANGELOG.md`, the Bible (the ant).

## DECISION: The Nest navigable: flasks as targets, the cracked wall as 3D rock a blast or the drill opens; the modelled walls stay off (2026-11-13, build `2026-11-13r`, branch `claude/start-game-project-HSh7Z`)
- The owner: **"We need to make the nests navigable. I went to the Thermite Burrowers check, the bottom left or the southeast wall, I guess, and southwest wall, and it wouldn't let me burrow through. What's wrong with the other rocks that we had designed earlier? I like those more. They're 3D and everything."** Then "Keep going further".
- The agent read "the other rocks" as the modelled cave walls (switched off 2026-11-09p) and turned them back on, the Nest's low rims baked too; the owner, of the pictures: **"Those look so smooth and bad and weird."** Taken back: the drawn rock stays (the 2026-11-09p decision stands).
- Shown the Nest's south-west check (a flat cracked wall, which only a blast opened) beside the 3D rubble: **"Whenever the player clicks on a flask, it should show up at the bottom right as a target and for the mini command as a card"**; of the cracked wall, **"3D rock, blast or drill"** (of: 3D rock and blast only; blast or drill; drill only; keep the board with a sign).
- Built: the cracked wall drawn as the cave's modelled rubble and opened by a blast or six drill hits, with a sign; a tap on a flask locks it (THE CORE's slab, the enemy card, FIRE; any hit sets it off); the DRILL chip takes rubble; a load no longer restarts the technicians' first wait.
- ATTACK at a flask sends only Mages (brawlers and technicians would be caught in the blast): proposed by the agent, then **approved by the owner, 2026-11-13: "Only mages sounds good"**.
- Agent's choices (provisional): the flask's card reads HP 1/1 and BLAST 30 (ACID 3); the drill's work spot north of the rock.
- Status: Implemented (build `2026-11-13r`); verified by `tests/hazards.js`, `tests/nest.js`, `tests/techlevel1.js`, `tests/cavewalls.js` and the real page; not playtested. `FACILITY.md`, `DOMAINS.md`, `TECHNICIANS.md`, `CHANGELOG.md`.

## DECISION: The Ember Hood's Ultimate is METEOR RAIN; VOLCANIC ERUPTION is superseded (2026-11-15, build `2026-11-15i`, branch `claude/meteor-look`)
- The owner, shown a video of all 22 Ultimates, first asked after a magma pit (that is HEXFIRE, the Hood's second attack, unchanged), then of VOLCANIC ERUPTION: **"I don't like it. It was created by and designed by AI. Let's brainstorm some new directions."**
- Six directions were offered (a caldera collapse, a lava flow, a meteor rain, a living flame, a firestorm hood, igniting every enemy). The owner: **"3"**, the meteor rain.
- The look, by drafts over the real page: flat scars first; **"Change the craters to 3d art"**; then **"Trust your instincts and fix the 3D result the way you'd want it"** (the agent darkened the rock, opened the pit, added a crust forming over the molten bottom and a ragged rim, and modelled the falling rock too); of that: **"I like it"**.
- The rules, each chosen from options: the rocks land **"All random"** (passed over: a third aimed at enemies, the agent's suggestion; every rock aimed); the craters **show only** (passed over: burning while hot); the strength the **"Same total"** as the eruption's (passed over: weaker, stronger); the name **METEOR RAIN** (passed over: VOLCANIC ERUPTION, CINDER STORM).
- Agent's choices (provisional): every number (`ULT_METEOR`), the measure the total was matched on (three still ants, which take the eruption's crater burn in full), leaving the eruption's code in place unused, no room tint (the effects plan's rule), the icon.
- Status: Implemented (build `2026-11-15i`); verified by `tests/followercombat.js`, `tests/foundation.js`, `tests/fx3d.js` and a video from the real page; not playtested. `COMBAT.md`, `EFFECTS.md`, `CHANGELOG.md`, the Bible. Supersedes VOLCANIC ERUPTION as the Hood's Ultimate (`NEXT-PHASE-ROADMAP.md` §12.3, roadmap 7).

## DECISION: The Frost Maw is powder snow; his teeth stay, his side teeth go (2026-11-17, build `2026-11-17k`, branch `claude/card-artist`)
- The owner, seeing him on a draft attack card: "Frostwall needs a bit of a redesign. Not much, but it's hard to tell what he is". Offered small additions (eyes, more teeth, a glowing throat, back spikes), the owner answered instead: **"He's supposed to have two icicles fangs and their within his Pac-Man looking body but it's made of powdered snow supposed to be but instead right now it looks like it's a crystaline looking icy exterior."** So the material, not the shape (as decided 2026-11-11: "Not the shape, but the texture").
- Round 1 (smooth snow, a round mouth, two clear icicles): **"No, I like his old teeth and the powder material needs more of a snowy texture."** So the teeth and mouth of No. 934 were kept and the snow made clumpy.
- Round 2: **"shouldn't be able to see snow inside of his mouth in the back, but other than that, it looks absolutely awesome."** Then, on a picture with the two points low at each side of the mouth circled: **"Get rid of the side teeth somehow."** Round 3: **"Frost maw looks good."**
- Passed over: glowing eyes; bigger fangs and more teeth; a dark mouth with a glowing throat; ice spikes on his back; the icicle fangs; a snow texture painted on as a picture (it looked like static and streaked at the top).
- Agent's, provisional: how lumpy the snow is and its colours, the line between the mouth's top (jagged) and its sides (round).
- Status: Implemented (build `2026-11-17k`); verified by the test run and the real game page; not playtested. `CHANGELOG.md`, the Bible's picture. Supersedes the faceted look of build `2026-11-11v`.

## DECISION: Every attack animated in the battles: body and 3D effect; followers and enemies; the Frost Maw first (2026-11-18, branch `claude/battle-anims`, on main's `2026-11-17ah`)
- The owner: **"I need to begin work animating every single attack in the new battle phase menu or not menu but you know what I mean."**
- Asked three things, the owner chose: scope **"Followers and enemies"** (passed over: followers' 72 first, the agent's suggestion; everything with the player's attacks); "animated" means **"Body + 3D effect"** (each attack's own body motion and its effect rebuilt in 3D in the battle view, in place of the 2D drawing laid over it; passed over: 3D effects only; body only); start with **"Frost Maw's three"** (his basic bite, CHOMP, ABSOLUTE ZERO) as one sample, the rest once its look is approved (passed over: the Ember Hood's three; one attack type across all followers).
- The inventory (main's `2026-11-17ah`): 22 forms, 72 follower attacks (a basic attack, one or two second attacks, an Ultimate each); the enemies' to be listed.
- Status: Designed (direction); **the sample implemented** (no build yet, branch `claude/battle-anims`: the Frost Maw's three, and the registry the rest will use, `VIEW-3D.md` §4.7), verified by `tests/view3d.js` and a video of a card battle in a headless browser; its looks **approved by the owner** (2026-11-18, on the videos: "Wow yes! Push"); its numbers (timings, effect budget) the agent's. The next forms follow the same way. `VIEW-3D.md` §3 stage 5, `CARD-BATTLES.md`.
- **The fire line next** (2026-11-18): the owner, on the sample approved: **"Through the fire line."** Built (no build yet, branch `claude/battle-anims`): the Quillstone's, the Ember Hood's and the Thermite Burrower's ten attacks, on the same registry with a fire kit added (`VIEW-3D.md` §4.7). Where a 2D look was approved it was carried into 3D (the quill, 2026-11-09; the fireball's "fun glowy blob", 2026-11-12; HEXFIRE's fissure crater, 2026-11-12; METEOR RAIN, 2026-11-15); every other look, and every timing and budget number of the 3D drawing, is the agent's. Status: **Implemented; the looks approved** (the owner, 2026-11-18: "They're good enough", on the videos; the timing and budget numbers the agent's; videos in a headless browser; not on an iPad).
- **The ice line next** (2026-11-18): with the fire line approved ("They're good enough"), the ice line was offered next and the owner did not object. Built (no build yet, branch `claude/battle-anims`): the Igloo Skater's (its hit, SKATE CHARGE, ICE RINK) and the Rimestar's (its shot, ICICLE VOLLEY, WHITEOUT) six attacks, on the same registry with the Maw's ice kit and the fire line's flats, ribbons and body helpers (`VIEW-3D.md` §4.7). Where a 2D look was approved it was carried into 3D (the Rimestar's icicle, 2026-11-09; its fins flare and its frosty glowy blob, 2026-11-12; its fan, 2026-11-12); the Igloo Skater's icicles and ICE RINK follow the 2D's looks; SKATE CHARGE's glide (the game puts it at its line's end at once; only the drawing glides) and WHITEOUT's swirl are the agent's. Status: **Implemented; the looks approved** (the owner, 2026-11-20: "Yes", on the videos; videos in a headless browser; not on an iPad); every timing and budget number the agent's.
- **The electric line next** (2026-11-20): the owner, the ice line approved: **"Electric"**. Built (no build yet, branch `claude/battle-anims`): the Thunderhead's (CHAIN LIGHTNING, STATIC VORTEX, THUNDERSTORM), the Electro Skink's (its swirl, ZIGZAG DASH, LIGHTNING CIRCUIT), the Static Orb's (its hit, SONIC ROLL, CAPACITOR DISCHARGE, OVERDRIVE) and the Hover Shell's (its hit, SHOCK ZAP, DRIFT SLASH) thirteen attacks, on the same registry with a lightning kit added (`VIEW-3D.md` §4.7). Where a 2D look was approved it was carried into 3D: the Thunderhead's string of lightning (2026-11-12), STATIC VORTEX's storm (No. 930, "C", 2026-11-11) and its floor flash with no bolt ("The gradient needs to just be on the floor"), the Skink's swirl (No. 926, "keep it as is", 2026-11-11); THUNDERSTORM, LIGHTNING CIRCUIT's ring, DRIFT SLASH's trail and the hits follow the 2D's looks; the darts, rolls and rushes (the game puts the unit at the end at once; only the drawing moves it), the chains drawn as chains, the storm cloud and every timing and budget number are the agent's. Status: **Implemented; the looks approved** (the owner, 2026-11-20: "Looks good", on the videos; in a headless browser, not on an iPad); the numbers the agent's.
- **The toxic line next** (2026-11-20): the owner, the electric line approved ("Looks good"): **"Next batch"**. The agent coordinating chose the toxic line (the owner named no line). Built (no build yet, branch `claude/battle-anims`): the Blight Spider's (its hit, VENOM BITE, CONTAMINATION NETWORK), the Seeper's (its hit, ERUPTION, TOXIC STOMP, TOXIC UNDERTOW) and the Rotshard's (CORRODE SHOT, ROTTEN DECOY, TOXIC PUDDLE) ten attacks, on the same registry with a strand pool added, the 2D's toxic pod made a model, and the approved black Rotshard stood as the decoy (`VIEW-3D.md` §4.7). Where a 2D look was approved it was carried into 3D (CORRODE SHOT's soul blob and splat, 2026-11-12; the black decoy and its lob, 2026-11-09 and 2026-11-12; TOXIC STOMP's goo splash, 2026-11-14; the Seeper's leg stomp, 2026-11-11); every other look, and every number, is the agent's. A drawing gap fixed with it: a toxic form's everyday hit puts it in SMOKE FORM, and the view left such a body to the 2D, which a battle wipes, so the Seeper and the Blight Spider vanished for 45 frames after every hit; the view now draws them see-through, as the 2D does. Status: Implemented, verified by `tests/view3d.js` and videos of a card battle; **looks approved** (the owner, 2026-11-21: "All good", on the videos; not on an iPad); the numbers the agent's.
- **The flux line next** (2026-11-21): the owner, the toxic line approved ("All good"): **"Next batch"**. The agent coordinating chose the flux line (the owner named no line). Built (no build yet, branch `claude/battle-anims`): the Voidstar's (its shot and slap, MAELSTROM, EVENT HORIZON), the Goo Proxy's (its hit, PHASE SWAP, PROXY SWARM) and the Rift Mimic's (its SHARD SHOT, GRAVITY SLAM, RIFT IMPALE, SHARD VORTEX) ten attacks, on the same registry with a pool of strips of light, crystals, the Mimic's black blades, glitch bars, the Voidstar's approved tentacle posed once in its twelve steps, and the approved goo copies stood as models (`VIEW-3D.md` §4.7). Where a 2D look was approved it was carried into 3D (the slap's tentacle, 2026-11-13; MAELSTROM's crystals with nothing on the floor, 2026-11-12; the goo copies, 2026-11-09; the shard shot, 2026-11-11; the shard swirl's blades whirling "like a hurricane", the owner's words, 2026-11-09); every other look, and every number, is the agent's. With it, by "Approved looks win" (2026-11-21), EVENT HORIZON, SHARD VORTEX and PROXY SWARM are no longer drawn by main's drafts (`view3d/fields.js`) but by the registry. Status: Implemented, verified by `tests/view3d.js` and videos of a card battle; **looks proposed, not yet approved by the owner**; the numbers the agent's.
- **The core line next** (2026-11-21): the owner, after the flux line's videos: **"Next batch"** (the flux line's looks not approved by it: the owner said "Push" for them, which is not an approval). The agent coordinating chose the core line (the owner named no line). Built (no build yet, branch `claude/battle-anims`): the Hammer Slug's (its hit, SHELL GUARD, BLADE ROLL, SHOCKWAVE SLAM), the Jelly Ram's (its hit, WOBBLE SLAM, JELLY SHIELDS) and the Hornshell's (its goo ring shot, ECHO PULSE, WAVE MAKER) ten attacks, on the same registry with core's teal hex crystals, the approved slugball made at load from the bakers' own recipe, a bubble of jelly for each shield and a wave of water swept round its arc (`VIEW-3D.md` §4.7). Where a look was approved it was carried into 3D (the slugball, 2026-11-14; the Hornshell's shot, "a 3D ring of water looking substance ... glowing blue goo", and ECHO PULSE's arms pulled in and its wave of water, 2026-11-12; the Jelly Ram's tentacle lash, 2026-11-11; the Technicians' cards' ring of teal crystals, 2026-11-17, round the Hammer Slug while he braces); every other look, and every number, is the agent's. With it, by "Approved looks win", SHOCKWAVE SLAM, WAVE MAKER and JELLY SHIELDS are no longer drawn by main's drafts (`view3d/fields.js`) but by the registry; the drafts stay for PINK THICKET, CONSUME and REEF PILLAR. *The agent's reading of §2.68, for the owner:* a jelly shield is out of sight outside its caster's turn, but a blow it takes in the enemies' turn is seen as it lands (the bubble flashing up round its wearer and gone): a moment of that turn, not the field lasting. Status: Implemented, verified by `tests/view3d.js` and videos of a card battle; **looks proposed, not yet approved by the owner**; the numbers the agent's.
- **The bloom line, the last follower line** (2026-11-27): the owner: **"Create the bloom, followers, attacks in 3D."** (the flux and core lines built and merged, their looks not yet approved). Built (no build yet, branch `claude/battle-anims-bloom`, from main `e480e741`): the Thornwhip's (SEED SHOT, SEEDFALL, BRIAR SWEEP, PINK THICKET), the Sundew's (NECTAR STING, SWEET SCENT, CONSUME) and the Stonepetal's (its hit, STAKE RING, REEF PILLAR) ten attacks, on the same registry with leaves and petals, thorns, square pink crystals, buds, stems (vines and stalks) and the Stonepetal's stone as kinds of the kit's solids (`VIEW-3D.md` §4.7). Where a look was approved it was carried into 3D (PINK THICKET's big seed as the Thornwhip's pink crystal, 2026-11-09; the Thornwhip's black thorny vines and its fling, 2026-11-08 and 2026-11-12; the Sundew's sting, No. 924, and CONSUME's closing bud, 2026-11-08; the Stonepetal's dark stone and square pink crystals, No. 914; REEF PILLAR's giant spike between it and the enemy, 2026-11-08; BRIAR SWEEP's leaves and thorns shaken off, the owner's words of 2026-11-13); every other look, and every number, is the agent's. With it, by "Approved looks win", PINK THICKET, CONSUME and REEF PILLAR are no longer drawn by main's drafts (`view3d/fields.js`) but by the registry: every follower's Ultimate is the registry's, and a draft is drawn only for a form whose entry has failed. The registry grew two small general things: a shot of no kind is an entry's `shots.plain`, and any entry's effect with a `held` draws the one it swallowed (it was ABSOLUTE ZERO's alone). The agent's choices are listed for the owner in `OPEN-QUESTIONS.md`. Status: Implemented, verified by `tests/view3d.js` and videos of a card battle; **looks proposed, not yet approved by the owner**; the numbers the agent's.
- **The enemy line** (2026-11-27): the owner, every follower line merged (PR #65, build `2026-11-17dv`): **"Start enemy attacks"**. Surveyed every enemy the game can field (`VIEW-3D.md` §4.7, the enemy line's table): only the wild ants (worker, scout, striker, tank) have a 3D body, so only their attacks are built (no build yet, branch `claude/battle-anims-enemies`, from main `9e4a9cbd`): the bite (every class), CALL FOR BACKUP, LEAP STRIKE and GROUND SLAM, in `view3d/attacks_enemy.js` on the same registry, keyed by an enemy's kind (`ant_<class>`), one entry a class. The others (nymphs, the two queens, Voltwyrm, the roly-poly, the beetle, scorpion, spider, mantis and moth) keep their 2D attacks: their bodies are open questions and none was invented. Your ant clones are not enemies: theirs stay 2D for now. Looks proposed, **not approved** (the owner approves looks in words); videos for the owner.
- **Your ant clones' attacks** (2026-11-27): the owner, shown the ants' videos: **"Push then clones"** (the ants' branch pushed; not an approval of their looks in words). Built on the same branch: the ant clone's bite, MANDIBLE FRENZY, LEAP and POUNCE, what the code gives it, as entries of their own (`clone_ant_<class>`) on the same kit, in your side's teal where the attack is the ants' (the bite's cuts and snap), the specials in the game's own colours (`VIEW-3D.md` §4.7). Looks proposed, **not approved**.

## DECISION: BLOCK, and the play styles' tactics in real time (2026-11-27, build `2026-11-17dx`, branch `claude/zen-cerf-3m8mq5`)
- The owner: a block action for followers beside their attacks and MOVE, "a withdrawal state": no moving, half damage until the next turn, the tactic in real fights too; a defensive follower "would prefer to take heat and then block whenever it's near an enemy rather than escaping".
- Chosen of what was offered: **"Merge into TANK"** (no fifth style; passed over: a new DEFENSIVE style, replacing CAUTIOUS); **"Some escape some block"**, then **"CAUTIOUS steps back"** (passed over: nobody escapes for now; any hurt follower escapes); BLOCK **"Always ready"** (passed over: a turn's recharge); in real time **"2 s, then a gap"** (passed over: held while an enemy is close).
- Agent's choices (provisional): "next to it" 1.6 tiles; the step back 3 tiles, 3 s between; BLOCK and MOVE stacked in one card slot; a blocker not pushed; not on top of SHELL GUARD; an attack order wins over both tactics.
- Status: Implemented (build `2026-11-17dx`); verified by `tests/cardbattle.js` and the real page's cards at iPad sizes; not playtested. `CARD-BATTLES.md` §2.83 and §11.35, `CHANGELOG.md`. Keeps §2.45's "no play style changes damage" (BLOCK is an action, not a style's).

## DECISION: A tap walks you into the rooms next door (2026-11-27, build `2026-11-17dx`, branch `claude/zen-cerf-3m8mq5`)
- The owner: "You need to make it to where you can walk into other rooms, because right now it blocks you from walking into other rooms."
- Chosen of three: **"Next-door rooms"** (a tap anywhere in a room sharing a doorway with yours); passed over: anywhere you can walk; rooms you have been in.
- Supersedes 2026-11-01's "through a doorway of that room a little way into the next" (`FP_MOVE.doorReach`, 2.6 tiles). Kept: the ✕ for a room farther off, locked doors, the combat step.
- Status: Implemented (build `2026-11-17dx`); verified by `tests/movement.js`; not playtested. `FACILITY.md`, `CHANGELOG.md`.

## DECISION: Followers that are not RECKLESS seek healing (2026-11-27, build `2026-11-17dx`, branch `claude/zen-cerf-3m8mq5`)
- The owner: "the followers, if they have anything but reckless behavior, they will seek healing from nearby sources."
- Chosen: under **half** its health (passed over: by play style; below a third); it stays until **80%** (passed over: full; back over the line).
- Agent's choices (provisional): the spots are the game's own healing areas and BLOOM followers; "nearby" its room within 12 tiles; it holds still in the spot; not in a card battle; an attack order wins.
- Status: Implemented (build `2026-11-17dx`); verified by `tests/cardbattle.js`; not playtested. `COMBAT.md` §10, `CHANGELOG.md`.

## DECISION: The map's interactions go through the hex grid; movable cargo is six-sided (2026-11-27/28, build `2026-11-17ec`, branch `claude/zen-cerf-3m8mq5`)
- The owner, 2026-11-27: "the interactable systems within the map, like moving objects around and jumping to higher instances, is all relayed through the hexagon tile grid. So when the player wants to move an object, it's an object that has that hexagonal look already to it, and the player can maneuver the object or find a highlighted hexagon tile under whenever they activate their utility ability."
- Chosen: FLUX MOVE, climbs and jumps, and the floor-targeted tools all through the hexes; 2 hexes and 60° turns; a follower utility costs both a dungeon charge and, for bigger actions, energy cards; the look by drafts.
- The look: drafts 1 and 2 (plain hex shapes) rejected ("I need polished looking designs those look like the wrong direction"); chosen **"Today's props, hex-shaped"** (passed over: sleek lab tech; crystal / energy), what was off **"Too plain"**; draft 3 approved, 2026-11-28: **"It's right"**.
- Blocking: **the simple way** (a six-sided object blocks the square tile its middle lies in; passed over: walking on hexes).
- Status: the six-sided cargo Implemented (build `2026-11-17ec`), verified by `tests/fluxmove.js`; FLUX MOVE's hex rules, the climbs and the floor tools Designed, not built; the breakable states drafted (draft 4), not approved. `FOLLOWER-UTILITIES.md`, `CHANGELOG.md`.

## DECISION: The ants' limit in card battles: twice, then they leave you be (2026-11-27, build `2026-11-17ef`, branch `claude/friendly-thompson-w581x0`)
- The owner: "The player can only be attacked by a group of ants in the card battles. And then it will reset if they go into another room, like the sewers or the ant nests, or 5 minutes passes." "Only attacked twice this is just to keep from the player, endlessly being attacked."
- Decided by the owner: ants may start a battle by attacking at most **twice**; it resets on going **into another room** or after **5 minutes**.
- Agent's choices (provisional, not asked): a battle counts when an ant's blow on you **or your squad** starts it; after the limit ants do not go for you or your squad and a stray blow does not land; a battle you start yourself does not count and is always allowed; THE ANT QUEEN (any boss) is not limited; the Ant Nest's chambers one place, the sewer dungeon's rooms one place, the Sewers' Nest its own; the 5 minutes from the end of the last counted battle; not saved; nothing said on screen.
- Status: Implemented (build `2026-11-17ef`); verified by `tests/cardbattle.js` THE ANTS' LIMIT; not playtested. `CARD-BATTLES.md` §2.84 and §11.36, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: Out of a battle, everyone stands on a hex's middle (2026-11-28, build `2026-11-17ef`, branch `claude/friendly-thompson-w581x0`)
- The owner: "Need to make it to where whenever the player clicks to a new location, it assumes the middle of one of the hex tiles. And so do the followers."
- Decided by the owner: a tap's destination is the middle of a hex; the followers stand on hexes' middles too.
- Agent's choices (provisional, not asked): the battles' own hexes (§2.82); in the 3D game only (either mode), the 2D game and the website's background unchanged; the nearest standable hex within 1.2 tiles of the tap, else the square as before; the cut step and a stopped run end on one; followers following you each their own hex near their formation place, never yours; MOVE TO holds on one; nothing drawn.
- Asked (2026-11-28) whether followers fighting in real time and patrolling a room they hold should stand on hexes too: **"Yes"**. Built: a follower left standing steps onto the nearest free hex's middle within 1.2 tiles, no farther from its enemy (a Mage: within 2.5 to 4 tiles), so it stays in reach (agent's choices, provisional). A Technician fighting up close (0.8 tiles) mostly stays off a hex: open.
- Status: Implemented (build `2026-11-17ef`); verified by `tests/cardbattle.js` THE HEXES OUT OF A BATTLE; not playtested. `CARD-BATTLES.md` §2.85 and §11.37, `FACILITY.md`, `COMBAT.md`, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: Technicians strike from the hex next to their enemy (2026-11-28, build `2026-11-17eg`, branch `claude/friendly-thompson-w581x0`)
- The owner, told Technicians fighting up close mostly stood off the hexes (they closed to 0.8 tiles, less than a hex): "Why do the technicians mostly stay off [hexes]? Let them operate."
- Built: in the 3D game, out of your card battles, a Technician fighting in real time stops 1.4 tiles from its enemy (a Brawler's reach) and settles onto that hex; the 2D game keeps 0.8. With it, every fighter settles onto any free hex within its own reach (agent's reading of "let them operate", provisional), and one stepping onto its hex is not pushed by the squad's spacing.
- Supersedes, in the 3D game only, the Technician's 0.8-tile approach as it was. Status: Implemented; verified by `tests/cardbattle.js`; not playtested. `CARD-BATTLES.md` §2.85, `COMBAT.md`, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: The water Brawler, HYDRA STONE, and its look: a flat whirlpool on the Rift Mimic's body (2026-11-29, no build, branch `claude/water-brawler-look`)
- The owner, 2026-11-28, with a pencil sketch: "Beginning the water line of followers with the brawler, it's a whirlpool it should be more circular than depicted it has 3 crystals coming out of it that are blue, not core color". Four rounds of 3D pictures followed (`WATER-LINE.md` §12): "Those are so bad. It should look more like the Rift Mimic and have little verticality other than its 3 spikes crystals."; "No, you're gonna have to have some little arms that are part of his form coming out. This looks too. Formal. The shards coming out of them should not be so spiky and uniform either."; "Absolutely, his arms do not come off of the ground. And there should be some foam in the middle that will make it to where the shards have separation from the middle, and make the shards just a little bit more bluer than the rest of the creature."
- Decided by the owner, of round 4: **"2 is fine"**: the Rift Mimic's body, low and flat, with an uneven rim and an off-centre swirl; the swirl's swept arms flat on the floor, swaying only sideways; white foam at the centre; three chunky, irregular crystals (one big, two smaller) rising from the foam, a little deeper blue than the body.
- Its name, the owner, 2026-11-29: **"It's called Hydra Stone"** (HYDRA STONE).
- The line and two attacks, the owner, 2026-11-29: "Waterline is called water, and and a wave splash, which would do crushing damage, and a pool attack would be nice. Like a pooling, like where he pulls things to him." Recorded: the line is called **Water**; the Hydra Stone's everyday hit is **a wave splash, Crushing**; **a pool attack that pulls enemies to it**, probably its second attack (the slot to be confirmed). Their looks, reach, numbers, the pool attack's name, damage type, pull and cost are open. (Note: the Rift Mimic's SHARD VORTEX also pulls enemies in; the two may need telling apart.)
- The owner's answers in a question box, 2026-11-29: the pool attack is its **second attack**, enemies **hit while pulled** in; the wave splash's 25% status is a new one, **SOAKED**: "Let's make soaked mean that you're slowed and you take extra damage from electric attacks" (slowed, extra damage from electric); **BURNED changed**: "and then let's make burned in effect where you take extra damage from physical attacks." (extra damage from physical attacks; `COMBAT.md`, "Two statuses"); its **stats the same as the other Brawlers**. Designed, not built; the amounts, durations, the burn's tick and what counts as physical are open.
- More answers, 2026-11-29 (a question box): the burn **keeps its damage tick** and adds the extra physical damage ("Keep both"); **physical is Slashing, Piercing and Crushing** (not Earthquake); **Water is strong against Fire, weak against Electric and Bloom**. The extra-damage amounts and the durations stay open.
- More answers, 2026-11-29 (a question box): its ability **"Soaks attackers"** (enemies that hit it get SOAKED); its Ultimate **"Tidal wave"** (a huge wave crashes over every enemy in front of it); water followers are got by **breeding, a new quest or area, and conversion**: "There will be eventually be a conversion area. I wanna make a note that the way the player finds new followers now is it's a new dynamic and I will discuss it later." A conversion area is planned, not designed; the new way of finding followers is to be discussed. Open: the ability's chance and which hits, the Ultimate's type, reach, numbers and soak.
- Agent's choices (provisional, not asked): the colours, the size (the Mimic's footprint) and the idle motion (`WATER-LINE.md` §2).
- Status: **Designed**; nothing built. `WATER-LINE.md`, `design/evolutions/water/`, `OPEN-QUESTIONS.md` ("The water line"), `CHANGELOG.md`.

## DECISION: The water Technician's look: a little white submarine drone that puffs bubbles (2026-11-29, no build, branch `claude/water-brawler-look`)
- The owner, 2026-11-29, with a pencil sketch (a side view; its page is labelled "WATER MAGE", but the owner's words say Technician): "This is the water technician. It's a lil submarine drone that poops bubbles this is the side view". Five rounds of 3D pictures and a final check followed (`WATER-LINE.md` §2b): "more boxy, but overall round ... the propeller, it's not gonna have one ... a middle inlet equator ... a little exit hole for the whole bubbles"; "No, get rid of the eyes too."; "One is the correct shape." and the crystal "inlaid ... a small little indent"; "the diamond would be blue like the Hydro stone and the shell would be white ... too wide ... two legs that are pointed backwards ... one tail like leg under his bubble hole"; "little windows, two on each side. They need to be clear, and the shell needs to be rounder ... Don't go crazy."; "all white, and shorter legs that are also white."
- Decided by the owner, of the final check: **"That's fine"**: a narrow, softly rounded box-shaped body, white all over; a groove recessed all the way round the middle; the diamond crystal inlaid flush at the front in a thin, shallow indent, in the Hydra Stone's crystal blue; four clear porthole windows, two on each side; no eyes; a small exit hole at the rear, bubbles puffing out and rising; three short white legs (two under the body pointing back, one tail-like under the bubble hole); it floats a little.
- Alternatives shown and not chosen: two egg-shaped halves with eyes and a propeller, nozzle or fish tail (round 1); a boxier body (round 2); a crystal standing proud in a deeper socket (round 3); a dark navy hull underneath (rounds 4 and 5). Sheets in `design/evolutions/water/rounds/`.
- Agent's choices (provisional, not asked): the exact white, the sizes, the windows' look and the bubbles' timing (`WATER-LINE.md` §2b).
- Answered 2026-11-29 (a question box): its everyday hit is a **water jet** from its bubble hole; its 25% status is **SOAKED**; its utility: "Decide later".
- Answered 2026-11-29 (question boxes; the option text picked): its name **DIVEPOD** (the agent suggested it, the owner picked it); its second attack **"Pressure jet"** (a strong jet that pushes one enemy back); its ability **"Sonar ping"** (now and then it pings and marks the nearest enemy, so allies hit it harder); its Ultimate **"Bubble flood"** (it floods the area with bubbles that soak and slow every enemy); its utility **"Dive through"** (it swims through flooded pipes or water to reach places others can't; related: `TECHNICIANS.md`, its rules unchanged).
- Open: the numbers and damage types, the push's distance, how often Sonar ping fires and how much "harder", and how Dive through works on the map.
- Status: **Designed**; nothing built. `WATER-LINE.md` §2b, `design/evolutions/water/submarine-technician.js`, `approved-technician.jpg`, `OPEN-QUESTIONS.md` ("The water line"), `CHANGELOG.md`.

## DECISION: The water Mage's look: the Rimestar walking on its six fins like a water strider (2026-11-29, no build, branch `claude/water-brawler-look`)
- The owner, 2026-11-29, with a pencil sketch: "This is the water mage. It looks like a surskit from Pokémon. But it's also the ice mage walking with its wings on its side. Like a tripod with 6 legs". Read as: the RIMESTAR (the ice Mage) re-posed, its six fin halves turned down to the sides as six long, thin legs. The Pokémon was only a reference for the water-strider stance; nothing of its look is used.
- Three drafts shown (`WATER-LINE.md` §2c): 1 wide and low, 2 tall tripod, 3 strider. Decided by the owner: **"1"**: built from the Rimestar's model; its six fins long, thin blade legs splayed far out; the body low near the floor, a round faceted core with a low peak; ripples at the leg tips; the Hydra Stone's blue diamond at the front; no eye or face.
- Its moves, the owner's answers, 2026-11-29 (a question box; the option text picked): its everyday shot **"Water bolt"** (it flings a ball of water at the enemy); its 25% status **SOAKED**; its Ultimate **"Rain storm"** (rain falls over the whole fight and soaks every enemy).
- Agent's choices (provisional, not asked): the colours, sizes and ripples.
- Answered 2026-11-29 (question boxes; the option text picked): its name **TIDESTRIDER** (the agent suggested it, the owner picked it); its second attack **"Bolt barrage"** (three water bolts in a quick burst at one enemy); its ability **"Rain dancer"** (stronger against enemies that are already soaked).
- Open: the bolt's and the barrage's damage types and numbers, the Rain storm's numbers, and how much "stronger".
- Status: **Designed**; nothing built. `WATER-LINE.md` §2c, `design/evolutions/water/strider-mage.js`, `approved-mage.jpg`, `OPEN-QUESTIONS.md` ("The water line"), `CHANGELOG.md`.

## DECISION: The water line, stage 1: WATER, its match-ups, SOAKED and BURNED's change, built with provisional numbers (2026-11-29, no build yet, branch `claude/water-brawler-look`)
- The owner, 2026-11-29: "Build it" (`WATER-LINE.md`). The rules were the owner's (question boxes, 2026-11-29): Water "strong against Fire", "weak against Electric and Bloom"; SOAKED "slowed and you take extra damage from electric attacks"; BURNED "extra damage from physical attacks", the tick kept ("Keep both"), physical Slashing, Piercing and Crushing.
- Built (stage 1 of the plan, `WATER-LINE.md` §13): WATER in the element list, `unfound` (nothing makes it yet); its match-ups; SOAKED; BURNED's extra.
- **The agent's, provisional:** the match-ups both ways at the wheel's own ×1.75 and ×0.7 (the wheel's reading of "strong" and "weak"; it makes BLOOM beat WATER, for the owner to confirm); SOAKED's slow ×0.6 (the primary attacks' slow), its electric extra ×1.25, its 180 frames (the poison's and the burn's); BURNED's physical extra ×1.25; the colour `#2f8cff`; the water icon; the drops drawn in 2D.
- Supersedes: BLOOM ×1 against every element (`CONVERSION.md`), for WATER only; the burn as a tick alone (`COMBAT.md` §6).
- Status: Implemented; verified by `tests/damage.js` and the suites in the handoff; not playtested. `WATER-LINE.md` §13.2, `COMBAT.md` §6, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: The water line, stage 2: the three forms built; the owner's types, tags and the water egg's code (2026-11-29, no build yet, branch `claude/water-brawler-look`)
- The owner, 2026-11-29 (question boxes): the match-ups both ways as built: **"Yes, both ways"** (stage 1's flag approved); the TIDESTRIDER's water bolt **Projectile**, the DIVEPOD's water jet **Crushing**; the species tags: the Hydra Stone **Elemental**, the Tidestrider **Spine-legged**, the Divepod **Drone**; the first water followers come from **a code card that gives a water egg** (`CODES.md`), its word **"WATER"** ("Water is good").
- Built (stage 2, `WATER-LINE.md` §13.3): HYDRA STONE, TIDESTRIDER and DIVEPOD in the game's forms with their approved models, 2D sheets and everyday attacks, each soaking a quarter of the time; their second attacks, abilities and Ultimates left out (stage 3); water still `unfound`, the test chamber the only way to make one.
- **The agent's, provisional:** the wave splash 0.55 × attack and the jet 0.45 × attack; the attacks' looks (the Divepod turns its rear to squirt from its bubble hole).
- Not built: the "WATER" code (stage 5).
- Status: Implemented; verified by the suites in the handoff and pictures of a card battle in 3D; not playtested. `WATER-LINE.md`, `CODES.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md`.


## DECISION: The water line, stage 3: the three forms' second attacks, abilities and Ultimates, built with provisional numbers (2026-11-30, no build yet, branch `claude/water-brawler-look`)
- The owner, 2026-11-30: **"Next"** (stage 3 of `WATER-LINE.md` §13). The moves are the owner's option texts (2026-11-29): the Hydra Stone's pool that pulls enemies in and hits them while pulled, "Soaks attackers", "Tidal wave"; the Tidestrider's "Bolt barrage", "Rain dancer", "Rain storm"; the Divepod's "Pressure jet", "Sonar ping", "Bubble flood", "Dive through".
- Built, each on the nearest existing move's machinery: **WHIRLPOOL** (STATIC VORTEX's pull and bite, round the Hydra Stone itself and moving with it), **BOLT BARRAGE** (the Mages' shot three times, as ICICLE VOLLEY, in a burst), **PRESSURE JET** (BASH's push, at range), **SOAKS ATTACKERS** (SOAKED on any enemy whose hit on it lands), **RAIN DANCER** (×1.25 on a soaked enemy), **SONAR PING** (VENOM BITE's mark on the nearest enemy, every 8 s), **TIDAL WAVE** (WAVE MAKER's wave, one and bigger), **RAIN STORM** (a field over the whole fight that soaks), **BUBBLE FLOOD** (a field round it that soaks and slows, WHITEOUT's slow). In card battles each follows the nearest card's or Ultimate's rule (`CARD-BATTLES.md` §9 and §13's table).
- **The agent's, provisional (for the owner to confirm):** the name **WHIRLPOOL**; the second attacks' types **Slashing, Elemental, Piercing** (chosen so water has the four types, the owner's rule of 2026-11-13); every number; that SOAKS ATTACKERS works on every hit, up close or a shot; that TIDAL WAVE soaks and throws no one; that RAIN STORM and BUBBLE FLOOD hurt no one (the owner's words give them no damage); the card-battle readings; every look.
- **The energy cost:** the existing rule applies unchanged (`ENERGY-CARDS.md`: one card of any element opens a form's second attack, three its Ultimate). *Note:* the brief for this stage said "second attacks open with 2 energy cards of the element"; in the code that is the rule for an EXTRA attack (a form's second move); a form's first second attack opens with one card. Followed the code; to confirm.
- **DIVE THROUGH waits:** the map has no place made for it (the sewers' river is crossed by the ice bridge; no flooded pipe exists). What the owner would need to decide is in `WATER-LINE.md` §13.4.
- Status: Implemented; verified by tests (`tests/followercombat.js`, `tests/cardbattle.js`, `tests/view3d.js`, and the suites in the handoff); not playtested; not seen on an iPad. `WATER-LINE.md` §13.4, `COMBAT.md` §7.4, `CARD-BATTLES.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md`.

## DECISION: The hexagon floor's Warehouse: straight racks against the walls, rows across (2026-11-29, build `2026-11-17el`, branch `claude/friendly-thompson-w581x0`)
- The owner: "Working within the hexagon tile map, I don't like the warehouse racks. I'd like them to be straight against the wall and maybe a few rows of them."
- Built: today's straight pallet racks (3 or 4 long) end to end along every Warehouse wall, flat against it; two rows across its north half. Supersedes, for the Warehouse, furnishing draft 1's six-sided pallet racks round its walls (approved 2026-11-28, "Good to go").
- Agent's choices (provisional): aisles of at least 1.6 tiles; two rows (all that fit with the mech bay kept in the middle and the way through its south side clear); the corner shelving kept; the crates at the first row's west end.
- Status: Implemented; verified by `tests/hexfloor.js` and pictures in a real browser; not playtested. `FACILITY.md`, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: The hexagon floor's Warehouse becomes a Gift Shop (2026-11-29, build `2026-11-17eo`, branch `claude/friendly-thompson-w581x0`)
- The owner: "I'm liking the aesthetic of the whole building and its elegance. I think I might want to change this into a gift shop. Turn those racks into display shelves and rearrange them and add like a payment kiosk and some sort of display but keep the shelves blank."
- Built: a new sheet of shop pieces (wall displays, display islands, a payment kiosk, a glass showcase with a crystal), blank shelves, its corners bare (no corner planters: the owner's "the worst looking plants", of the planters elsewhere); the racks, crates, barrels, cart, locker and corner shelving gone. Supersedes the same day's straight racks (build `2026-11-17el`).
- Agent's choices (provisional, for the owner's eye): every look (white, brass, soft cyan); the islands in two rows as the racks were; the kiosk by the way in from the stairs; the showcase west of the mech bay, its crystal; the mech bay left in the middle; nothing for sale yet.
- Status: Implemented; verified by `tests/hexfloor.js` and pictures in a real browser; not playtested. `FACILITY.md`, `CHANGELOG.md`, `OPEN-QUESTIONS.md`.

## DECISION: The Gift Shop's shelves fitted against its walls (2026-11-29, build `2026-11-17er`, branch `claude/friendly-thompson-w581x0`)
- The owner: "Make the shelves fitted against the walls."
- Built: one continuous run of display shelving along each shop wall, flush against it, corner to corner; shaped corner units where two walls meet; the runs stopping at the kiosk and at the way through. Supersedes the separate 3- and 4-long wall units with gaps (build `2026-11-17eo`).
- Agent's choices (provisional): runs stretched from the nearest whole length (between 0.7 and 1.5 of it); corner units for 60, 90, 120 and 150 degree corners (the nearest made for a corner); none where the wall bends by less than 20 degrees (the runs just meet).
- Status: Implemented; verified by `tests/hexfloor.js`, the full run (137 suites) and pictures in a real browser; the look approved by the owner, of the pictures: "Looks good"; not playtested. `FACILITY.md`, `CHANGELOG.md`.

## DECISION: The pools' back walls, a cascade of six-sided metal plates (2026-11-29, build `2026-11-17es`, branch `claude/friendly-thompson-w581x0`)
- The owner: "Need to make the wall behind the pools to have a cascading water feature that has hexagon shaped metal parts that have a sheen."
- Drafts, in turn: a honeycomb with two ledges of trays ("not a pattern"); six-sided columns standing in the pool ("more flat features that are placed vertically onto the backdrop"); flat plates on a backdrop ("Bigger design"); bigger plates: **"So cool"** (approved).
- Built: one piece along each pool's back wall, flat six-sided metal plates of mixed sizes on a dark backdrop, rising out of the pool, water pouring over them; in place of the wall fountains. Supersedes the fountains (2026-11-28) and, for the back wall, the earlier "a water feature with a reflective back and CONDUIT on it" (put off then).
- Status: Implemented; verified by `tests/hexfloor.js` and pictures in a real browser; not playtested. `FACILITY.md`, `CHANGELOG.md`.

## DECISION: The launcher is a lift; its throw at enemies is removed (2026-11-28, build `2026-11-17et`, branch `claude/zen-cerf-3m8mq5`)
- The owner: "The launcher needs to be redesigned to only propel the player upwards like an elevator, but it will launch them still." (The Notion note of 2026-11-20 had it: vertical only, one cell over, the combat throw removed, to be built with the sewer rebuild.)
- Chosen: **"You and followers"** ride (passed over: only you; you choose each time); the throw at an enemy **"Remove it"** (passed over: keep it for now); **"Arena only for now"** (passed over: the Sewers' removed; both made lifts).
- Supersedes the Kinetic Launcher's combat use (2026-10-30) and the Arena Catwalk as a place followers were sent to hold.
- Open: a new combat ability for the electric technician; the Sewers' launcher (with the sewer rebuild).
- Status: Implemented (build `2026-11-17et`); verified by `tests/techabilities.js`, `tests/rooms.js`, `tests/followercombat.js`; not playtested. `TECHNICIANS.md`, `CHANGELOG.md`.

## DECISION: Card battles are dealt (2026-11-28/29, no build, branch `claude/zen-cerf-3m8mq5`)
- The owner: attack cards "that only show up by chance", equip effects that "boost certain types of gameplay" (a successful block hits back); "these cards should feel dealt"; "if you can make it to where the enemies block too, that'd be cool"; the Ultimate's meter "has a higher chance of being drawn in the cards".
- Chosen: a dealt hand (passed over: a bonus slot; earned cards); **3 cards per follower** (passed over: one squad hand); **decks and recharge both** (passed over: the deck alone); **MOVE always, BLOCK dealt** (passed over: both always; both dealt); **class and element sets first** (passed over: unique per creature from the start).
- Supersedes, once built: `CARD-BATTLES.md` §2.18 (every attack shows), §2.11 (the Ultimate only at a full meter), §2.83 (BLOCK always ready).
- Status: Designed in part; nothing built. `DEALT-CARDS.md`.

## DECISION: The first five chance cards (2026-11-29, build `2026-11-17eu`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-28: "certain types of cards for attacks that only show up by chance"; 2026-11-29, of a second round of ideas and a proposed first batch: "Those are all pretty cool."
- Decision: the class sets begin with five cards, one copy each in a deck: HEAVY BLOW and GUARD BREAK (Brawlers), ELEMENTAL SURGE (Mages), PERFECT BLOCK and COUNTER (Technicians). The second round of ideas is recorded as liked, not as rules.
- The agent's, provisional: every number, which class has which, the words. THORNS (the owner's example) waits for an equip card to live on.
- Status: Implemented (build `2026-11-17eu`); verified by `tests/cardbattle.js`; not playtested. `DEALT-CARDS.md` §2.10, §3.1, §4.2; `CHANGELOG.md`.

## DECISION: Three more chance cards: QUICK STEP, FOCUS, RALLY (2026-11-29, build `2026-11-17ev`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-29, of the first five chance cards: "I like it, good direction."
- Decision: the last three of the first list are built on the same pattern: QUICK STEP (Brawlers), FOCUS (Mages), RALLY (Technicians).
- The agent's, provisional: every number, which class has which, the words.
- Status: Implemented (build `2026-11-17ev`); verified by `tests/cardbattle.js`; not playtested. `DEALT-CARDS.md` §4.3; `CHANGELOG.md`.

## DECISION: The equip effects are a new family of cards, the tactic cards (2026-11-29, build `2026-11-17ew`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-28: "card effects from equipment cards that will boost certain types of gameplay." Asked where they live, of three: a new family; added to the existing class cards; replacing the old class families.
- Decision: "let's go with number one": a new family found in packs alongside the others; the existing families stay. Of a third round of effects: "I like all of your options" (liked, not rules).
- Built first: THORNS, BRACED, BULWARK (blocking). The agent's, provisional: the numbers, rarities, words, any follower wearing them, Series 2 dealing them.
- Status: Implemented (build `2026-11-17ew`); verified by `tests/cardbattle.js` and the card suites; not playtested. `DEALT-CARDS.md` §2.11, §2.12, §3.2, §4.4; `CHANGELOG.md`.

## DECISION: Nine more tactic cards (2026-11-29, build `2026-11-17ex`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-29, of the first three tactic cards: "Make more."
- Decision: nine more from the liked lists are built: FLANKER, FRONTLINER, HIT AND RUN, FOLLOW-UP, SHATTER, BERSERK, GLASS CANNON, GAMBLER, LAST STAND.
- For the owner to confirm: SHATTER, FRONTLINER and LAST STAND are built with wordings changed from the liked lists (`DEALT-CARDS.md` §4.5). The agent's, provisional: every number, rarity and word.
- Status: Implemented (build `2026-11-17ex`); verified by `tests/cardbattle.js` and the card suites; not playtested. `DEALT-CARDS.md` §4.5; `CHANGELOG.md`.

## DECISION: More cards of every type; a deck holds 2 of its class's chance cards (2026-11-29, build `2026-11-17ey`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-29: "Push and make more cards of every type." Builds `2026-11-17eu` to `ex` went to main at that word.
- Decision: four more chance cards (TAG TEAM, OVERCHARGE, REDRAW, COVER) and nine more tactic cards (LUCKY DRAW, SLEIGHT, STACKED DECK, SECOND WIND, FINISHER, ENCORE, SHOWSTOPPER, SAPPER, SHIELD BASH), all from the liked lists.
- For the owner to confirm (the agent's): with four chance cards to a class, a deck holds 2 of them, picked at random as it is made, where it held one of each. Every number, rarity and word is provisional.
- Status: Implemented (build `2026-11-17ey`); verified by `tests/cardbattle.js` and the card suites; not playtested. `DEALT-CARDS.md` §4.6; `CHANGELOG.md`.

## DECISION: The cards carry symbols, from game-icons.net (2026-11-29, build `2026-11-17fa`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-29: "I like the iconography and symbology in Overwatch [...] If you have an idea where to look for free artwork, then I'm okay with that too [...] What would be the fastest would be preferred."
- Decision (of the draft sheet): "Those look epic, man. So we'll use those"; the basic and second attacks keep the artwork made for them and gain "a little icon [...] to show what kind of attack it is".
- The style is the game's own (a flat symbol on a six-sided plate, coloured by what the card is about); no artwork of that game is used. The symbols are game-icons.net's under CC BY 3.0: the authors must stay credited (the CARDS screen; `js/cardicons.js`).
- The agent's, to confirm: the "kind of attack" is the damage type.
- Status: Implemented (build `2026-11-17fa`); verified by `tests/cardbattle.js` and in a real browser; not seen on an iPad. `DEALT-CARDS.md` §2.13, §4.8; `CHANGELOG.md`.

## DECISION: A battle shows what state everyone is in (2026-11-30, build `2026-11-17fb`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-11-30: "it's kind of confusing to know the state that everyone's in."
- Decision: a charging follower has an aura; a blocking creature a holographic shield in front of it, there turn after turn while it blocks; no action is skipped ("I want it to like display every single thing that happens"). Of a first flat shield: "The shields need to be 3d resting in front of them": they are things of the 3D picture.
- The agent's, provisional: the shapes, sizes and colours; the waiting turn's length.
- Status: Implemented (build `2026-11-17fb`); verified by `tests/cardbattle.js` and seen in a real browser; not seen on an iPad. `CARD-BATTLES.md` §2.88; `CHANGELOG.md`.

## DECISION: The catalog, its stage and the practice dummy (2026-11-30, build `2026-11-17fg`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-11-30: "a page off my homepage that would be a catalog of all the creatures in the game, all the followers [...] all of their attacks and their stats, their types, their class, and obviously a picture [...] move or rotate the creature around and tap it to for it to use the attack that is selected."
- Decision (the owner's answers):
  - **"What you can meet":** every follower form, the unevolved followers, every creature a spawn table makes and the three bosses; the flat-bodied ones shown flat. Not the species no place spawns.
  - **"Turn and zoom":** a drag turns the camera all the way round; a pinch zooms.
  - **"Have like in an attack dummy, like a dummy on a stick":** the target.
- Built as: the game itself as the page's stage (`?testchamber&showcase`), an attack played as a card battle plays its card, the numbers read from the code.
- The agent's, provisional, for the owner to judge (`CATALOG.md` §11):
  - the page's layout;
  - the dummy's look and wobble;
  - the levels shown;
  - USE ATTACK beside the tap;
  - the bosses' encounter moves listed, not played.
- Status: Implemented (build `2026-11-17fg`); verified by `tests/catalog.js`; not seen on an iPad. `CATALOG.md`; `CHANGELOG.md`.

## DECISION: Instinct battles, the direction and its rules so far (2026-12-01 to 04, no build, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-01: "convert the card battles into a rich, new, engaging system"; a Notion page of 2 to 4 December; the owner's answers of 2026-12-04.
- Decision: the player builds decks; energy cards are drawn and attached in the fight, kept only when they match the follower's element; a follower's Basic is free, its Secondary and Ultimate cost energy (7 for the Ultimate), nothing charges; a turn is planned, then played out on its own, one gesture per order; Instinct is the squad's: ticks for moving closer, same-element combos and harmful statuses (half each), 3 a level, each level a permanent-for-the-battle Energy-or-Tactic upgrade claimed after the enemies' phase; the opening hand is 2 cards; evolving costs an energy card.
- Open: `INSTINCT-BATTLES.md` §11 (among them the equip tactic cards' new name, moves a turn, matching energy's bonus).
- Status: Designed in part; nothing built. `INSTINCT-BATTLES.md`; `DEALT-CARDS.md` §6.

## DECISION: Instinct battles, fourteen rules settled (2026-12-04, no build, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner asked to be prompted with the open questions one by one.
- Decisions: build nothing yet; one action per follower a turn (the cube too, its cards free); a primary attack has no elemental damage unless a Mage's or given by a STYLE or tactic card, and matching energy strengthens the Secondary and Ultimate only; the Ultimate costs 5 to 9 by form; a lost target retargets to the nearest in reach, else the attack is lost and its energy refunded; evolving at level 8 by sacrificing an energy card, no element before; an Instinct upgrade is one more card drawn a turn; Instinct never drops; everything resets between battles; SHUFFLE costs an action and is the only way the used cards return; class cards cost generic energy and a few cheap ones may be free; packs deal 8 cards (4 energy, 4 tactic); the worn equip family is renamed STYLE cards.
- Status: Designed; nothing built. `INSTINCT-BATTLES.md`; `DEALT-CARDS.md` §6.4.

## DECISION: Instinct battles, the second round of answers; archetypes are elements (2026-12-04, no build, branch `claude/zen-cerf-3m8mq5`)
- Decisions: +10% to the Secondary and Ultimate per matching energy; each form's attack costs set in a balance pass for review; a primary gets an element from an energy card's rider (a turn) or a STYLE card (for good); packs at 8 cards cost double, the older equip cards dealt among the 4 non-energy slots; **every archetype is an element** (fire VANGUARD, core BULWARK, flux TRICKSTER, electric CHANNELER, ice HUNTER, toxic BLIGHT, water TIDE, blossom WARDEN set aside), one combo count for both; a second action point from a rare card and at the top Instinct level.
- Status: Designed; nothing built. `INSTINCT-BATTLES.md`; `DEALT-CARDS.md` §6.4.

## DECISION: The attack-speed cards, the cooldown cards and the Mage auras are cut (2026-12-04, no build, branch `claude/zen-cerf-3m8mq5`)
- Context: planning the Instinct battles (turn-based), the owner went through the 121 equip cards: "Cut the attack speed cards, the cooldown cards, and the auras."
- Decision: 29 cards cut (HUNTER OPTICS to confirm): the Mage aura family (18), the Technician cooldown family (4), and every attack-speed card (7). The cut mechanism is the game's (`EQUIP_CUT`: gone from collections and slots, ◆1,000 refunded each).
- Status: Decided; not built. `INSTINCT-BATTLES.md` §2.8; `DEALT-CARDS.md` §6.4.41. Supersedes, for these cards, `UNIVERSAL-AND-PLAYER-CARDS.md` (the three class families, Build B) and `SERIES-2.md` where they list them.

## DECISION: The five subclass traits for the Instinct battles (2026-12-04, no build, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner asked for a survey of the systems a card can touch and for archetypes per subclass "that have to deal with the new card battle dynamics."
- Decision: all five drafts approved: SPINE-LEGGED, MOLLUSK, ELEMENTAL, DRONE, JELLY, each a passive, an Instinct hook and an energy hook (`INSTINCT-BATTLES.md` §2.7b, §5b). Numbers provisional.
- Status: Designed; nothing built.

## DECISION: The deck, step 4 of the Instinct battles (2026-12-04, build `2026-11-17fv`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-04: "Step 4" of `INSTINCT-BATTLES.md` §9; asked whether the chance cards are replaced by the tactic cards, "All good" to their folding in as the first tactic cards with costs.
- Decision: a run builds up to five decks of energy and tactic cards on the CARDS screen's DECKS menu; a battle is dealt from the deck in use, one energy card and one tactic card to open and one of each a round; the twelve chance cards and BLOCK are the first tactic cards, owned by the run (BLOCK ×3 and one of each to start); nothing comes back until SHUFFLE is played. The game's battles, by the same rule as steps 1 to 3 (`?instinct=off` the way back).
- The agent's, provisional: the sizes (5 decks, 30 cards, 8 the fewest), the starting cards, the first deck's recipe, a hand of 6 at most, the costs table of §2.6, the readings of REDRAW and OVERCHARGE with the deck.
- Also: the round opens on you (rule 13a: the owner's direction of 2026-12-04, relayed by the Circuit session, which recorded it first on its branch): YOU first in the band with the hand in your column, the followers then in any order.
- Not built: the robots' decks (`FACILITY-CIRCUIT.md` §4 RI); packs with tactic cards (step 5); the cube's four class options (§5d).
- Status: Implemented; verified by `tests/cardbattle.js` and a real browser, not playtested. `INSTINCT-BATTLES.md` §9.5; `DEALT-CARDS.md` §4.1 superseded; `CHANGELOG.md`.

## DECISION: Instinct's battles are the game's battles, no switch (2026-12-04, build `2026-11-17fu`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-04, after steps 1 to 3 were on main behind `?instinct`: "Instinct in main no switch."
- Decision: the plain address over the web gets Instinct's built steps, by the same rule that gives it the 3D view and the card battles (`js/config.js` `enginePlan`). `?instinct=off` is the way back (the agent's, on the pattern of `?engine=2d` and `?cam=iso`); off the web the plain address stays as it was, `?instinct` names it there.
- Supersedes: "off until he says otherwise" (`2026-11-17fn`, `fq`, `fs`).
- Status: Implemented; verified by `tests/engineplan.js`. `INSTINCT-BATTLES.md` §9.4; `CHANGELOG.md`.

## DECISION: Energy in the hand, step 3, built behind the same switch (2026-12-04, build `2026-11-17fs`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-04: "Step 3."
- Decision: with `?instinct`, the owner's energy rules (§2.3, §2.9 to §2.11, §2.15) and the approved costs (§2.7a): drawn into a hand, placed for free, kept or lapsing by element, the Secondary and the Ultimate paid, no charging, +10% a matching energy. The agent's, provisional: the pool (the stock and the worn cards as copies, recycled) until the deck of step 4; one card a round and a hand of 6 at most; paying the other elements' cards first; RECHARGE kept; the strip's and the pips' look.
- Status: Implemented; verified by `tests/cardbattle.js` and a real browser; not playtested. `INSTINCT-BATTLES.md` §9.3; `CHANGELOG.md`. The robots' side open (`FACILITY-CIRCUIT.md` §4, RI).

## DECISION: The planned turn, step 2, built behind the same switch (2026-12-04, build `2026-11-17fq`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-04: "Step 2."
- Decision: with `?instinct`, orders held one per follower in any order, END TURN (or every follower ordered) playing them out in the order given with the camera on each, a lost target to the nearest in reach else lost (the owner's rules, §2.4, §2.15, §6.4.5). The agent's, provisional: the camera's draw (halfway, 1.15× nearer), a walk-toward order whose target is gone walking toward the nearest left, END TURN with nothing ordered doing nothing, the held card's and chip's look.
- Status: Implemented; verified by `tests/cardbattle.js` and a real browser; not playtested. `INSTINCT-BATTLES.md` §9.2; `CHANGELOG.md`.

## DECISION: Instinct, step 1, built behind a switch (2026-12-04, build `2026-11-17fn`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-04: "Start step 1."
- Decision: Instinct on today's battles, off unless `?instinct`: the three sources, 3 ticks a level, the choice after the enemies' phase with step 1's stand-ins (ENERGY: every Ultimate meter +25%; TACTIC: one more card a round). The agent's: the stand-ins, the strip and the panel's look, the 0.3-hex margin for "closer", the +25 and the +3 cap.
- Status: Implemented; verified by `tests/cardbattle.js` and a real browser; not playtested. `INSTINCT-BATTLES.md` §9.1; `CHANGELOG.md`.

## DECISION: The Circuit's challengers are robots that send out follower forms (2026-12-04, branch `claude/friendly-thompson-w581x0`; a proposal, nothing built)
- Context: the owner, 2026-12-04: "I kind of want to make my game kind of like Yu-Gi-Oh! Battle City, where inside the facility you can go and battle different things to power up and earn packs and powerful cards. And I want to just make this part of the tutorial."
- Decision (the owner's): "different types of robots [...] stand alone without any creatures. And whenever you challenge them, either 2 or 3 creatures will pop out, or maybe just 1 creature, and the player battles that player." Then, of the agent's options:
  - its creatures are **follower forms** (passed over: the wild creatures, both);
  - **only its creatures fight**, the robot takes no turn (passed over: the robot acting too);
  - the first robot challenge comes **at the very start** of the tutorial (passed over: after the first evolution, after the tutorial);
  - a loss costs **nothing** (passed over: a card to the winner, something small).
- The agent's, provisional (`FACILITY-CIRCUIT.md`): the rewards (a pack, a signature card and a mark on a first win; smaller on a rematch), the final, the board, a style per robot, the draft map, the name.
- Status: Proposed in part, approved in part; R1, R2 and R3 built behind `?hexfloor` (below). `FACILITY-CIRCUIT.md`; `OPEN-QUESTIONS.md`.
- 2026-12-04, later: **the robots' look is the CARRIER** (the owner, of draft 1's four: "I like the carrier"; `design/robots/robots-draft1.png`).
- 2026-12-04: **every robot is a Carrier, each in its style's colour** (the owner: "All Carriers, each in its style's colour").
- 2026-12-04: **a robot has no health** (the owner: "I don't think the robots should have health. I mean, they are just comrades"); **in a battle it steps back behind its creatures** and walks home after (the owner: "move the robot back behind the fire brawler").
- 2026-12-04: **stages R1 and R2 built** in build `2026-11-17fm`, only with `?hexfloor` (the owner: "Start now, but inside the new hexagon tile map"; "Push"): two Carriers, the challenge, the card battle with their forms, a first win's free pack; the forms' turns wait (R3 next). `CHANGELOG.md`; `tests/circuit.js`.
- 2026-12-04: **stage R3 built** in build `2026-11-17fo` (the owner: "Next step"): a robot's forms take their turns as enemies and use their own everyday attacks on your squad (never on you: the agent's, provisional); their hit's status takes on yours where the game's rules let it. Open: stun, glitch and poison on yours.
- 2026-12-04: **a robot's form's statuses on your followers** (the owner; built in `2026-11-17fp`): stunned, it loses its next turn ("you should lose a turn whenever you get stunned"); poisoned, damage each turn ("Damage each turn", of the agent's three); glitched, nothing until energy is placed in the fight ("Nothing until step 3"; their idea for then: "Glitching is like losing an energy"); and, correcting the agent's "lose a turn, like stun" for the freeze: "Actually, freezing is now called slowed, and it makes you have one less action point for one turn" (a follower has one action a turn today, so a lost turn; the stun or slow spent on it). Passed over for poison: a weakness, as on a creature; for the glitch: losing its wind-up (the owner: "I don't think there's any wind-ups for the player"). `FACILITY-CIRCUIT.md` §4 R3, §5 8.
- 2026-12-04: **a robot plays the card battles by your rules, kept in step with every change to them** (the owner: "make sure that whenever we begin the development or complete development of the card battles, that the robots end up having the same sort of dynamics where they have a deck and they have creatures with certain amounts of action points. And they play out the battles by selecting creatures that would do damage."): a deck, creatures with action points, the plays that do damage chosen; when a change to the card battles is begun or finished, the robots' side is built with it or its gap written down. Written into `AGENTS.md`, `FACILITY-CIRCUIT.md` §2.1 and §4 (stage RI), `INSTINCT-BATTLES.md` §6 and §9. Not built: today a robot's forms fight as creatures (R3). Open: how it chooses, its action points, Instinct, who makes its decks (`FACILITY-CIRCUIT.md` §5, 10).
- 2026-12-04: **a play style for each robot, at least one for each element** (the owner: "Yeah, there should be a whole array of different play styles and tactics for the different robots. At least one for each element."). The agent drafted one per element from its approved archetype (VANGUARD fire, HUNTER ice, BULWARK core, BLIGHT toxic, CHANNELER electric, TRICKSTER flux, TIDE water, WARDEN blossom; `FACILITY-CIRCUIT.md` §2.8); **approved as drafted** (the owner: "Perfect!"); variants for a second robot of an element later. Not built: today a robot's forms fight as creatures (R3).
- 2026-12-04: **the BLIGHT (toxic) and TIDE (water) cards approved as drafted** (the owner, asked "You think you can design some toxic and water cards?", of the sheet `design/battle/cards-brainstorm-3.png`: "Perfect!"): SEEP, FESTER, LINGER, CONTAGION, CORRODE, VIRULENCE and toxic's element card NOXIOUS CLOUD; SPLASH, DRENCH, UNDERTOW, WASH AWAY, RIPTIDE, BACKWASH, TIDAL SURGE. Their numbers provisional until a playtest. `INSTINCT-BATTLES.md` §2.6b. Not built. Still open: whether SOAKED costs one of yours its turn. The robots' decks (`FACILITY-CIRCUIT.md` §2.9, §2.10) stay drafts.

## DECISION: SOAKED redefined: extra damage from electric, poison and ice, and a 25% chance each turn to lose it; no slow (2026-12-04, build `2026-11-17fr`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-04, after the TIDE cards and the robots' decks: "Soaked is really just makes it to where you take extra damage from electric and poison and ice." Then: "and a chance to lose an action point." Asked (a question box): the chance "25% (Recommended)"; when "Each turn while soaked (Recommended)".
- Decision: a soaked unit is not slowed; the electric, toxic and ice part of a hit on it, and a follower's poison ticking on it, do ×1.25; in a card battle, in each of its turns while soaked, a 25% chance to lose that turn, either side (the robots' forms by the same rule: `FACILITY-CIRCUIT.md` §4). This settles the open question of whether SOAKED, as a slow, cost one of yours its turn for certain (`INSTINCT-BATTLES.md` §2.6b, `FACILITY-CIRCUIT.md` §5 q11): no.
- The agent's, provisional: ×1.25 for all three; "poison" read as toxic hits and a follower's poison ticks; the soak not spent by a lost turn.
- Supersedes: the owner's SOAKED of 2026-11-29 ("you're slowed and you take extra damage from electric attacks"), its slow ×0.6 and its electric-only extra (`DECISION` "The water line, stage 1", above).
- Status: Implemented; verified by `tests/damage.js`, `tests/cardbattle.js`, `tests/followercombat.js`; not playtested. `COMBAT.md` §6, `WATER-LINE.md`, `CARD-BATTLES.md`, `CHANGELOG.md`.

## DECISION: The round starts with you (your draw, your hand), then any order (2026-12-04, no build, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-04, after asking how to playtest the Instinct battles (steps 1 to 3, the planned turn and the energy hand): "Okay, the way it should work is the player character should go first, and they draw cards, and they have the specific cards that they can play."
- Asked (a question box) what the character draws from, of three: its own class deck; both decks; **"Your built deck"** (chosen).
- First decision: each of your rounds opens with the player character's turn: it draws from the deck you build (energy and tactic cards) into your hand and plays from that hand onto your followers, its own class cards always beside the hand; then the followers take their orders (superseded in part, below).
- Confirms: the cube plays first (`DEALT-CARDS.md` §2.17); its own cards never dealt away (§2.16). Answers in part `DEALT-CARDS.md` §5 q9 (its class cards stay shown; the draw is your deck's).
- **Refined the same day** (the owner: "it starts with you, and you get to look at your cards and choose which cards go on which creature, and but you can also go to your creatures and do them first and have them attack first. But you can also like equip a card or use a card on them, and then have them attack or move"): the round opens on you and your drawn hand, then **any order, mixed freely**: cards onto creatures, a creature's order first, or a card then that creature's attack or move. *Supersedes* the strict "only then do the followers take their orders" above; its two open details answered (cards may be placed while orders are given; nothing ends your part by itself). `INSTINCT-BATTLES.md` §2.4 rule 13a.
- Status: Designed; in part as built (`2026-11-17fu`: energy placed any time, followers ordered in any order). Not yet: the round opening on you (since the Conduit cards were switched off in `ft` it opens on the first follower); the cube's four options; the tactic cards drawn into your hand rather than dealt to each follower (Instinct step 4, the deck, being built on `claude/zen-cerf-3m8mq5`). The robots' side to match (`FACILITY-CIRCUIT.md` §4, RI).

## DECISION: The fan: your hand as giant cards, the rarity chip on the left (2026-12-05, build `2026-11-17fz`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-05: "We need to draft some new screens for the players' rounds of picks. Right now the cards are little little small rectangles when they should be giant cards in the bottom of the screen." Three drafts drawn in the real battle (`INSTINCT-BATTLES.md` §5): A THE FAN, B THE ROW, C THE TABLE.
- Decision: **A, the fan** ("I like number one fan"), with one change: **each card's rarity chip on its left edge** ("the level indicator that's on the right side normally it should be moved to the left that way like you can see it on each fan the card"). B and C passed over.
- As built: your hand fanned as the CARDS screen's cards at the bottom in your round, the chips stacked at the left, a tap raises a card, a drag plays it, a follower's own cards join the fan; `?fan=off` the old pop-up (`INSTINCT-BATTLES.md` §9.8).
- The agent's, provisional: every size, angle and word; the tap that raises; the deck's line over the chips; the own cards at the right end.
- Status: Implemented and verified by `tests/cardfan.js` (a real browser); not playtested on an iPad. The robots: nothing to build (`FACILITY-CIRCUIT.md` §4, RI).

## DECISION: The auras: a light on the tile of each creature a card can go on (2026-12-05, build `2026-11-17gf`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-05, after the fan (build `2026-11-17fz`): "Whenever a card is available to be used on a creature, that tile for the creature should light up with an aura, like a light aura."
- Decision (the owner's): in your round, the hex of each creature a card can be used on is lit with a soft light.
- As built (`INSTINCT-BATTLES.md` §9.8): the cards in sight (the hand and the shown one's own); your followers and the enemies alike; read from the battle's own rules; a card picked up narrows the light to its creatures; `?aura=off`.
- The agent's, provisional: the cyan light pooled at the rim, the pulse, the narrowing, leaving out an enemy the follower would only walk towards, an energy card lighting every follower.
- Status: Implemented and verified by `tests/cardfan.js` (a real browser); not playtested on an iPad. The robots: nothing to build (`FACILITY-CIRCUIT.md` §4, RI).

## DECISION: The level cap is 10, and a maxed follower is its base numbers (2026-12-05, build `2026-11-17gj`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-05: "I want to do something kind of crazy here. I want to make it to where the max level for a follower is level 10. And experience doesn't pop up whenever every follower is max level." The cap had been 100 since the level system came, with the base stats at level 5 and ×2 at level 20 (the balance page's level).
- Decision (the owner's), from four questions: the cap is **10**; how strong a maxed follower is: **"Just make level 10 equal to the base stats of the creature"** (passed over: keep ×1.33 at 10; re-scale so 10 is today's 20; re-scale and raise the enemies too); the XP curve **kept** (level³; passed over: stretched); the +N XP of a battle is kept back when **everyone who would get it** is maxed (passed over: every follower owned).
- The agent's reading, provisional: `levelFactor(L) = (L + 10) / 20`, the same slope per level as before, so levelled units stand to each other as they did and only the absolute numbers move (three quarters); a set damage weighs a third more. The alternative, `(L + 5) / 15` (×0.67 at 5), would have widened the gap between a recruit and a maxed follower; not taken.
- Not changed: evolving at 8, the tutorial's levels, the arena's bands, the recruit level, the XP a kill pays (still paid at the cap).
- Affected: `js/levels.js`, `js/cardbattle.js`, the catalog's stage, the balance page and the two trials (level 10 now), the code cards' gift (level 10), `FOLLOWER-PROGRESSION.md` §0, `CARD-BATTLES.md`, `CODES.md`, `CATALOG.md`, `TEST-CHAMBER.md`, the Bible.
- Status: Implemented, verified (`tests/levels.js`, `tests/cardbattle.js`, `tests/testchamber.js`, `tests/catalog.js`, `tests/redeem.js`).

## DECISION: The equip cards are to be reworked for the card battles, the stat cards too (2026-12-05, no build, branch `claude/zen-cerf-3m8mq5`; a proposal drafted, nothing built)
- Context: the owner, 2026-12-05: "we need to go through all of the equip cards and get rid of, or not get rid of them, but change them to where these effects more represent the card battle dynamic with all its intricacies." The cut of 33 (2026-12-04) stands.
- Decision (the owner's), of three options: **"Also replace the 34 stat cards"** (passed over: cut the 33 and rewrite only the seventeen chance-and-seconds effects, keeping the stat cards; only build the cut now), the agent drafting the table first.
- The draft: `EQUIP-CARDS-REWORK.md` (every element and species card's proposed battle effect, in turns, hexes, blocks, energy and statuses; six open questions). Every number provisional; nothing built until the owner answers.

## DECISION: Formations are a grid you drag followers on, and the battle starts them on those hexes (2026-12-05, build `2026-11-17gz`, branch `claude/zen-cerf-3m8mq5`)
- Context: build `2026-11-17gv` gave each formation three places (FRONT, MIDDLE, BACK) that only set the line's order. The owner, 2026-12-05: "in the formations, you should be able to move the tiles around in a grid, and that's the way they will spawn inside of a battle".
- Decision (the owner's): a grid on which the followers are moved; the battle starts them as placed. The three places are superseded.
- The agent's choices, provisional: the grid 5 deep by 3 across; dragged (a tap then a tap kept); onto a taken hex the two swap; off the grid it comes off; the grid's top row the side away from the battle's camera; the cube not on the grid.
- Affected: `FACILITY-CIRCUIT.md` §0 (THE GRID), `CARD-BATTLES.md` §2.53's note, `js/battleformations.js`, `js/cardbattle.js` `_cbLayout`.
- The grid as built, the owner, 2026-12-05: "Looks good".
- Status: Implemented; verified by `tests/cardbattle.js` and `tests/formationgrid.js`; not seen on an iPad.

## DECISION: SHUFFLE is nobody's card, dropped anywhere, and comes only when no other tactic card is held (2026-12-05, build `2026-11-17hb`, branch `claude/zen-cerf-3m8mq5`)
- Context: SHUFFLE came when either kind's pool ran out and was dropped on a follower (though, since step 5, it cost the cube's option, not that follower's action).
- Decision (the owner's): "the card shuffle should not have to be equipped to a creature. It's like [...] a different type of card"; asked what it should cost (options: no more cards that round, only the cube's option, no more tactic cards): "It only appears whenever you have no other tactic cards".
- The agent's reading: it is in the hand only while no other tactic card is (and something is used); dropped anywhere over the fight; the cost unchanged, the cube's option for the round (§6.4.70). Supersedes rule 22's "costs a follower's action" and the energy running out bringing it.
- Affected: `INSTINCT-BATTLES.md` rule 22 and §9; `js/cardbattle.js`, `js/decks.js`.
- Status: Implemented; verified by `tests/cardbattle.js` and a real-browser drag; not seen on an iPad.

## DECISION: The Circuit's tutorial is built on the hexagon floor, beat by beat, and becomes the game's (2026-12-05, build `2026-11-17ha`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-05: "let's try to work on the new tutorial, and it's going to take place, it's going to be the way we implement the new hexagon tile map. It'll be hosted there, and it will bridge the gap between the two games, making it whole." The play-by-play was the owner's (`FACILITY-CIRCUIT.md` §0).
- Decision: **"Old facility + Circuit"**: the hexagon floor with the Circuit's tutorial becomes the one game; the old map and its tutorial retire once it is ready (passed over: keeping the two games side by side). **"Beat by beat"**: the first beats built behind `?hexfloor` and shown, then the next.
- As built: beats 1 and 2 (the opening in the Crystal's hall, the walk hint, three creatures and the pick at level 8, FEED IT and the evolve, on to the Fire Carrier), saved at each beat; `&tutorial=skip` the old start (`FACILITY-CIRCUIT.md` §0, "Built so far").
- The agent's, provisional: the drafted lines, the three one of each class, the card's element at random, the spots and the hint's words (`OPEN-QUESTIONS.md`, the Circuit, 12).
- Status: Implemented and verified by `tests/circuittutorial.js` (a sandbox and a real browser); not seen on an iPad, not playtested. The plain address still starts the old facility. The robots: nothing to build (`FACILITY-CIRCUIT.md` §4, RI).

## DECISION: The sewers become the underground circuit, Side Quest its game master, where the player's class is unlocked (2026-12-05, no build, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-05: "We've got a new idea for the sewers. It'd be an underground circuit. So it'd have a new game master, and it would have different rules down there, and that's where the player would have their subclass unlocked."
- Decision (the owner's answers in a question box): "subclass" is **the player's class** (Gunslinger, Technomancer, Mutator); the game master is **Side Quest**; **"Down here, you can use your class cards [and] various other rules"**; **it replaces the sewer dungeon** design (`SEWER-DUNGEON.md`, superseded; nothing of it was built). Passed over: a new rival game master, the sewer's Queen as game master, keeping the dungeon and hosting the circuit in it, deciding later.
- The agent's reading, to confirm: "class cards" are the class's own cube cards in a card battle; "mom" in the spoken answer read as "and".
- Status: Approved direction; nothing designed or built (`FACILITY-CIRCUIT.md` §0, "The underground circuit"; `OPEN-QUESTIONS.md`, the Circuit, 13).

## DECISION: The underground circuit's story (2026-12-06, no build, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-05: "interview me about like how this place would play out like through the actual story"; four rounds of question boxes.
- Decision: Side Quest recruits you after your first Beginner tournament; he is an ex-champion of the Crystal's Circuit who quit, and does not explain why; the underground is a fight club of outlaw contestants; three contestants banned from the Crystal's Circuit each hold a class, and you take one by beating its holder, one class at a time; cards are bet; the crowd's favour, won by big hits, finishers and dirty tricks, powers you up; each holder's signature trick is learnt by beating them; the Toxic Queen and her ants are gone from the story; with your class you go back up for the Expert tournament, and the club stays open for bets. A fifth round: Side Quest recruits you face to face in the arena right after the match; the way down is the arena's overflow grates; your first match there is an outlaw warm-up; a loss costs your bet card and you may try again at once. A sixth round: the crowd's favour earns you a shot at a holder; you choose which holder; why Side Quest quit is never told; the club never reaches the story upstairs. A seventh round: a holder's match is one card battle; the beaten holder hands the class over in a scene and becomes your ally; a class traded away goes quietly back to its holder. An eighth round: Side Quest keeps the void walker's look; the Sleeping Potion is removed from the story (what replaces it to be brainstormed, as part of the class tactic cards); the club's map is the new sewer map (`js/sewerdungeonmap.js`) turned into the hexagon style; the agent drafts the holders for the owner to pick. A ninth round, from those drafts: SNARE holds the Gunslinger class (trick TRIPWIRE), SURGE the Technomancer (LIVE WIRE), GRAFT the Mutator (SPLICE), each a robot banned from the Crystal's Circuit for its trick; every trick you learn is kept whatever class you hold. A tenth round: the crowd's favour feeds your Instinct; a bet's stakes are "Highest non deck/deck cards at random" (the owner's words; read as drawn at random from each side's highest cards, in the deck or not; "highest" confirmed later that day as "Highest value cards", value read as the card's rarity, to confirm); class cards and learned tricks work only in the club; the crowd has the sewer's creatures as well as robots.
- Passed over (among others): the Crystal forbidding it, a rumour from Blaze, stumbling in; going down when knocked out or before the Expert tournament; rivals, secret partners, hiding; a tinkerers' den, a black market, a dangerous wild; trying all three classes, Side Quest reading your play; betting shards or followers; collecting all three classes or one for good; a note left for you, a test match upstairs; a hidden door, Side Quest leading you down; a holder or Side Quest as your first match; being thrown out after a loss, a losing streak barring you from the holders; earning a holder by outlaw wins or a big bet; Side Quest or a set order choosing the holder; his reason hinted or revealed; a holder coming upstairs, the Crystal finding out; best of three or a house rule per holder; Side Quest or the crowd crowning you; a beaten holder wanting a rematch or leaving; the holder you beat taking your old class; a new or roughed-up look for Side Quest; the potion as a dirty trick; the Queen's old dam as the ring; the holders RICOCHET, FLASH, BLACKOUT, PATCH, DOSE and SPORE; a trick going with its class; the crowd throwing you energy or doing nothing in a match; each side picking its own stake, naming the other's, Side Quest setting it; class cards everywhere, or everywhere but the tricks; a crowd of robots only, or heard more than seen.
- Status: Approved direction; nothing designed in detail or built (`FACILITY-CIRCUIT.md` §0; `OPEN-QUESTIONS.md`, the Circuit, 13).

## DECISION: The underground circuit is renamed The Underground, part of the main map (2026-12-06, no build, branch `claude/friendly-thompson-w581x0`)
- Context: the owner, 2026-12-06, after the interview's ten rounds: "It'll be renamed The Underground." "it will also be a part of the main map, and it will be the new sewer system."
- Decision: its name is **The Underground**; it is part of the facility's main map, not a place apart, and it is the new sewer system, in place of the Sewers the game has today (its map the sewer dungeon's, in the hexagon style, round 8).
- Status: Approved direction; nothing built (`FACILITY-CIRCUIT.md` §0, "The Underground"). The two entries above keep the first name as history.

## DECISION: A card market: cards valued by their performance over time, like a ticker (2026-12-06, no build, branch `claude/friendly-thompson-w581x0`)
- Context: asked whether the highest value cards a bet in The Underground is drawn from meant their rarity, the owner: "Oh yeah, we're going to have a new value system that is based on the card's performance over time in a market. Ticker type situation."
- Decision: a new value system for cards: a card's value moves over time in a market, shown like a stock ticker. The Underground's bets draw on it.
- Passed over: a card's value as its rarity (the agent's reading, the same day).
- Status: Approved direction; nothing designed or built (`OPEN-QUESTIONS.md`, the Circuit, 14; `FACILITY-CIRCUIT.md` §0, "The Underground").
- Later the same day (the owner's answers in question boxes): **a card's value moves with its battle performance**; **the game's world trades in it** (simulated: robots, contestants and The Underground's outlaws, prices moving even while you are not playing); **you can buy and sell** in it. Passed over: trading as what moves prices, or both; real players online; only you; selling only; no trading. And **class cards only in The Underground, confirmed**: the Gunslinger's SHOOT and SMASH and the Mutator's HEALING SERUM are to stop working in the battles upstairs (not changed in the game yet). Passed over: class cards everywhere with the tricks only below; deciding later.
- Round 12, the same day: **everyone's battles move prices** (yours and the world's simulated ones); **prices move only while you are playing** (the owner: "I want more but it's only when your playing"; what more is wanted, to confirm); **shards** buy and sell; **the Gift Shop** is where the ticker is seen and cards traded. Passed over: the world's battles only, yours only; prices caught up after time away; scrap, a new currency; a market terminal, trading from the Cards sheet.
- Round 13, the same day: the "more" is **a catch-up while you are away, later**; **one market price per kind of card, plus a bonus for a copy with a good battle record**; **a card performs well by being on the winning side**; **a robot clerk runs the Gift Shop's counter**. Passed over: a livelier market while playing, both; the same price for every copy, each copy its own; the card's own impact, both; just a machine, deciding later.

## DECISION: The Underground keeps the sewer dungeon's design; the levee and FLOOD (2026-12-06, no build, branch `claude/friendly-thompson-w581x0`)
- Context: round 14 of the owner's interview, asked how much of the sewer dungeon's design (its rising and falling water, its routes, its locked rooms) stays.
- Decision (the owner, spoken): "We’re still gonna keep it so we’re basically I think we’re gonna make it to where you can sacrifice a follower at a certain levy point and like a spot or you can open up the sewer levels and basically in return you get a card a dirty trick card and it’s called flood, and you can play it and then one turn after the whole battlefield gets flooded. The whole map gets flooded after you exit the battle and you win the battle if you have a water follower still alive after the flood." Read as: the design stays; at a levee you sacrifice a follower to open the sewer's levels and get the dirty trick card FLOOD; played, it floods the battlefield a turn later, and a water follower of yours alive after the flood wins you the battle; after the battle the whole map is flooded. The same round: the fight club's ring is at the Round Junction; an ally holder gives tips and scouting; the lines come from a character development interview.
- Supersedes in part: "It replaces the dungeon" (2026-12-05): The Underground keeps the dungeon's map and design rather than replacing them.
- Passed over: the Purification Chamber as the ring, choosing on the hex map; keeping only some of the design, the club first; practice matches, both; drafting the lines, the owner saying them, later.
- Status: Approved direction; FLOOD's details are being asked (`FACILITY-CIRCUIT.md` §0; `OPEN-QUESTIONS.md`, the Circuit, 13).
- Round 15, the same day: **the sacrificed follower guards the levee until you come back for it** (the owner's own answer: "Its guards the spot till you come back for it"); **the flood badly hurts every creature that is not water**, both sides; **if both sides keep a water follower, the battle goes on**; **the flooded map drains away**. Passed over: gone for good, swept away, knocked out; knocked out, swept to the edges; FLOOD's player winning, a draw; high water as the planned rule, flooded until lowered at a valve.
- Round 16, the same day, the character development interview (Side Quest): **a showman's voice**; **business with you** (a good bet and a draw, at first); **he runs the club for the bets**, a cut of each; **bitter about the Crystal**. Passed over: a weary veteran, jittery as today; a mentor, testing you; for the banned, he won't say; never mentioning it, quiet respect.
- Round 17, the same day (the holders): **SNARE wants "to win chips within the new league rules"** (the owner's own answer; what chips are, to confirm); **SURGE wants the crowd's love**; **GRAFT wants the perfect creature**; **the three are rivals**. Passed over: back upstairs, to be left alone, payback; Side Quest's record, chaos; to collect, to be proven right; a crew, strangers.
- Round 18, the same day: **"chips" is The Underground's slang for the cards bet**; **the card market's robot clerk is a cheerful salesbot**; **more character interview before any lines are drafted**. Passed over: the club's own currency, shards; a shady dealer, trading-floor hype; drafting the lines now, drawing the holders first.
- Round 19, the same day (habits): **Side Quest calls the odds**; **SNARE has none** (the owner's own answer: "None"); **SURGE sparks when excited**; **GRAFT offers to "improve" your followers**. Passed over: nicknames, a catchphrase; never speaking, counting its chips, traps everywhere; commentating itself, playing to the crowd; naming its grafts, studying yours.
- Round 20, the same day (pasts): **Side Quest recruited each holder** after its ban; **SNARE was forever the runner-up**; **SURGE was the arena's electrician**; **GRAFT was a breeder** of followers for other contestants. Passed over: they were there first, from his old days; arena security, nobody knows; a fallen favourite, a rookie; a lab assistant, built itself.


## DECISION: The card shop's counter: shards only, any card as a single, selling for 10%, the box six for five (2026-12-06, stage 2 built on build `2026-11-17hd`'s branch, not yet stamped)
- Context: `CARD-SHOP.md` §2a (the agent's draft at the owner's word, "Draft it, no credits just shards") and "Stage 2 answered" (a question box): "Sell for less"; "Build it".
- Decision (the owner's): ◇ credits go from the game, everything in shards; buying keeps today's values (90 to 650 by rarity), a sale pays a share; the box six packs for five; duplicates kept as cards; the rotating shelf removed; the counter's PACKS, SINGLES and SELL; old credits paid out one for one; the shop on the hexagon floor only, the CARDS sheet keeping its SHOP tab without it. *Supersedes* §1.3's "no cut" and §2a's lower values, the market of 2026-10-30 (`OPEN-QUESTIONS.md` 1b, 1c).
- The agent's, provisional: the share 10%; an energy card ◆90; an equip card held twice pays its sale value (the collection holds one of each); Series 2's singles wait for the purification; on the hexagon floor the shard counts open the CARDS sheet; the layout.
- Affected: `js/cards.js`, `js/cardsui.js`, `js/stations.js`, `js/facilitygrow.js`, `game.html`; `CARD-SHOP.md` §4 step 2, `CODES.md`, `FACILITY.md`, the Bible.
- Status: Implemented; verified by `tests/market.js` (rules, old saves, and both sheets in a real browser) and the card suites; not seen on an iPad. The robots of the Circuit do not shop: nothing to build for them.

## DECISION: Evolving on the squad card is the picture itself: EVOLVE NOW, then CHOOSE ITS EVOLUTION (2026-12-06, build `2026-11-17hi`, branch `claude/zen-cerf-3m8mq5`)
- Context: the owner, 2026-12-06: "make it to where the evolution is more clean. I don't want to have all the energies piled up there next to it in the roster picture. Let's make it to where there's like a highlighted creature picture, and it says evolution or evolve now"; with "after the battle yours evolves too, but you get to choose what the evolution is".
- Decision (the owner's): no pile of energy tokens beside the picture; the creature's picture highlighted, saying EVOLVE NOW; you choose the evolution.
- The agent's, provisional: the gold glow and label; a tap on the picture opens CHOOSE ITS EVOLUTION, a card per form it can take (picture, name, the card it costs, how many you hold), one tap on a form evolves it; ready with no card, `READY TO EVOLVE · NEEDS AN ENERGY CARD`; the band gone for an evolved follower too. The rule (`energyEvolve`) is unchanged.
- Supersedes: the fly-out's EVOLVE band of build `2026-11-17fx` (`INSTINCT-BATTLES.md` §9.7).
- Affected: `js/squadfly.js`, `game.html`, `tests/squadfly.js`; `INSTINCT-BATTLES.md` §9.7.
- Status: Implemented; verified by `tests/squadfly.js` (a real browser at 1180 and 820 wide). Not seen on an iPad.

## DECISION: The Carriers give you followers; their followers are eggs; two first battles, 1v1 then 2v2 with a mid-fight evolution (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context and decision: the owner's words and what is decided are in `FACILITY-CIRCUIT.md` §0, "The Carriers give you followers".
- Open: how it fits the approved beats (the evolution before the first fight, the first match's two Quillstones) and the questions listed there.
- Status: Decided in part; not built. The Circuit tutorial's session (branch `claude/friendly-thompson-w581x0`) was told.

## NOTE: The Underground interview's card market answers joined to `CARD-MARKET.md` (2026-12-06, no build, branch `claude/friendly-thompson-w581x0`)
- The card market of the entries above ("A card market: cards valued by their performance over time") is the one `CARD-MARKET.md` specifies, written and built in part in another session the same day. Its answers from The Underground's interview are that document's §2c; most agree with it. Two do not and wait for the owner (its §3): the counter's keeper (THE STOCKER, frantic, `CARD-SHOP.md`, or the interview's cheerful salesbot clerk) and a copy's own record with a bonus (the market rates cards by kind). The market's banned cards, "underground only", are The Underground's (`FACILITY-CIRCUIT.md` §0).
- Settled the same day (two question boxes): **both robots**, the Stocker at the card shop's shelves and a cheerful salesbot at the market counter; **no bonus for a copy's record**: the owner instead, "I might allow the player to level up cards and make them more powerful with time" (Proposed, `CARD-MARKET.md` §2c, §3). Passed over: the Stocker only, a cheerier Stocker; keeping the bonus, dropping it, later.


## DECISION: The Carrier story's four answers: evolve after battle 2, the lessons split, a beaten Carrier's egg, the Carrier's own energy card (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: the owner's story of the Carriers' eggs (the decision above); four questions asked as a question box.
- Decision (the owner's): "Move it after battle 2"; "Split across both"; "Beat a Carrier, get its egg"; "It spends an energy card". The full reading is `FACILITY-CIRCUIT.md` §0, "The Carriers give you followers".
- Supersedes: the Crystal's "Feed it this." before the first fight (built in `2026-11-17ha`, beat 2); the first match as one five-turn lesson against two Quillstones; the begging scene's gift of a follower each time (the Crystal now refuses).
- Status: Decided; *"not built" superseded*: **implemented in the working tree after build `2026-11-17kh`, not stamped** (2026-12-12, the owner: "Let's build out the tutorial more the carriers reward followers"; `FACILITY-CIRCUIT.md` §0, "Built: the Carriers' eggs"). The Circuit tutorial's session was told.

## DECISION: Stunned costs a FAST follower its whole turn; slowed only one action point (2026-12-06, build `2026-11-17hk`, branch `claude/zen-cerf-3m8mq5`)
- Context: the full run after `2026-11-17hi` showed a FAST follower stunned kept its second point while a FAST enemy stunned lost both; the agent asked.
- Decision (the owner's): "Stunned yes slowed no": stunned loses every action point of the round; slowed loses one (so a FAST one slowed keeps its second).
- The agent's, provisional: a soak that takes a turn costs one point, like a slow; the enemies (and a robot's forms) the same; a slow no longer drops a FAST one to NORMAL for its points (its hexes stay slowed).
- Affected: `js/cardbattle.js`, `tests/cardbattle.js`; `INSTINCT-BATTLES.md` rule 15, `FACILITY-CIRCUIT.md` §4.
- Status: Implemented; verified by `tests/cardbattle.js`. Not playtested.

## DECISION: The card shop made easy to read: flat cards, a price tag, BROWSE, THE BIG VIEW (2026-12-06, branch `claude/zen-cerf-3m8mq5`; not yet stamped)
- Context: the owner found the shop's cards hard to read (tilted, four to a row, a big BUY box under each).
- Decision (the owner's): "consolidate the little buy icon", "a browse feature separate to where you can just look at them", "a big view where you can look at the cards one by one, and in a large view".
- The agent's, provisional: the cards flat in the shop, a slim row of what you hold and one price tag; BROWSE between PACKS and SINGLES; the big view about 1.6 times the card, its words in large type, BUY or SELL in it, ◀ ▶ and a swipe that wrap round, ✕ BACK; on an upright iPad its words under the card.
- Affected: `js/cardsui.js`, `game.html`, `tests/market.js`, `tests/cards.js`; `CARD-SHOP.md` §4 (2b).
- Status: Implemented; verified by `tests/market.js` and `tests/cards.js`. Waiting for the owner's look.

## DECISION: Tactic cards typed MODIFY and ACTION; no action points; the secondary a spread attack that moves creatures (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: the owner asked for card types ("modify cards will modify one of the attacks, while action will take a whole action point"), then, asked about the cards that give a point: "Let's get rid of the action points [...] the secondary is a powerful attack that does damage to multiple creatures, but it's not as powerful as the primary [...] it also has the ability to move the creature."
- Decision (the owner's, question boxes): MODIFY on any attack, you pick; MODIFY cards stack; the agent's sort of the 28 kept (10 MODIFY, 15 ACTION); each follower does one thing a turn (move, attack, or an ACTION card); QUICK STEP, ADRENALINE and DOUBLE TIME stay as rare "act twice"; FAST moves farther; the secondary hits several, weaker, and moves creatures each follower its own way; no effect on its own unless a MODIFY card adds it.
- Supersedes: `INSTINCT-BATTLES.md` rule 15's action points and its "a tactic card [...] takes effect at once" for the eleven ACTION cards that are not blocks; FAST's second action point.
- Answered next: the secondary costs energy as today; an attack's own effect at a basic chance ("It should be that basic 15 or 25% chance"); Instinct level 5 gives nothing; SLOWED moves fewer hexes and keeps its turn.
- Open: which attack is 15% and which 25%; the forms' table; how far FAST moves.
- Affected (to build): `js/cardbattle.js`, `js/cardfan.js`, `js/decks.js`, `js/circuit.js`, the cards' faces; `INSTINCT-BATTLES.md` §9.23, `FACILITY-CIRCUIT.md` §4.
- Status: Designed in part.

## DECISION: Field spells, a Mage's lasting card for the whole battlefield; Brawlers' self-buffs and Technicians' team buffs to come (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: the owner asked for "another type of card that sets up like a permanent effect on the battlefield [...] for both players [...] very specific".
- Decision (the owner's, question boxes): Mages create field spells; one at a time, a new one replaces it; playing one is the follower's turn; a first set drafted one per element. Brawlers' self-buffs and Technicians' team buffs or map utilities are the same idea for the other classes, not yet thought through.
- The agent's, provisional: the draft's eight cards, their names and numbers; a discount never below 0; a field spell shown as a banner over the battle.
- Affected (to build): `js/cardbattle.js`, `js/decks.js`, the card faces; `INSTINCT-BATTLES.md` §9.24, `FIELD-SPELLS-DRAFT.md`.
- Status: Designed in part; the set Proposed.

## DECISION: The card readability mock-up approved in direction (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: the card readability proposal (`CARD-READABILITY.md`, boards in `design/cards/readability/`) shown to the owner.
- Decision (the owner's): "I like that mock-up version of the cards that involve the easy-to-read language."
- The agent's reading: the boards as drawn are the look to build (flat, the type band across the top, words with small icons, an upright sans body, the plain rewrites); its open choices taken as shown unless the owner says otherwise.
- Affected (to build, after MODIFY/ACTION): a shared card face for every card (`CARD-READABILITY.md` §build plan), `INSTINCT-BATTLES.md` §9.23 build C.
- Status: Designed (approved direction); not built.

## DECISION: RESONANCE, the name of the lasting cards (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: field spells (a Mage's), a Brawler's self-buff and a Technician's team buff are one kind of lasting card; the owner asked for its name.
- Decision (the owner's, of four the agent offered: AURA, RESONANCE, PROTOCOL, FIXTURE): **RESONANCE**. The third card type beside MODIFY and ACTION, its name in the card's top band.
- The agent's, provisional: "field spell" kept as the plain word for a Mage's RESONANCE; the band's colour decided with the card faces.
- Affected: `FIELD-SPELLS-DRAFT.md`, `INSTINCT-BATTLES.md` §9.24; later `js/decks.js` (`tacticType`, `TACTIC_TYPE_WORDS`), the card faces.
- Status: Decided (the name); the cards Designed in part, not built.

## ~~DECISION: Field spells removed; RESONANCE cards kept~~ (2026-12-06; **Superseded the same day**: the agent's misreading, corrected below)
- Decision (the owner's): "I don't want field spells, resonance cards are okay."
- **Supersedes** the field spells decision above (a Mage's lasting card on the whole battlefield, for both sides; its first set of eight and their vetting stay in `FIELD-SPELLS-DRAFT.md` as history).
- Kept: RESONANCE, the lasting card type beside MODIFY and ACTION: a Brawler's buff on itself, a Technician's for its team or a utility on the map (not drafted). Open: whether a Mage has a RESONANCE card, and what.
- Settled by it: the name clash of STATIC FIELD (the field spell and the tactic card of `2026-11-17hz`): the tactic card's alone.
- Affected: `FIELD-SPELLS-DRAFT.md`, `INSTINCT-BATTLES.md` §9.24, `DEVELOPMENT-FRAMEWORK.md` (the map).
- Status: field spells Removed; RESONANCE cards Designed in part, not built.

## DECISION: RESONANCE cards last the whole battle; any class, each its own kind; a Mage's for both sides (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: the owner's "I don't want field spells, resonance cards are okay" was read by the agent as removing the cards; the owner corrected it: "Resonance cards are like the greenhouse in Emberforge. They're an effect that lasts longer. It lasts the entire battle."
- Decision (the owner's, question boxes): "Any class can play [a RESONANCE] card but the way I want to balance it is brawlers to independent buffs to themselves while [Mages] put spells on the entire field and technicians [...] put equipment on the battlefield"; a Mage's affects both sides ("Both sides, as drafted").
- So: the name "field spell" is dropped; the Mages' drafted set (EMBER FORGE, GREENHOUSE...) are Mage RESONANCE cards; a Brawler's RESONANCE is a buff on itself; a Technician's puts equipment on the battlefield (not drafted).
- **Answered next** (the owner, 2026-12-06: "I guess there will be only [the Mages'] ones replace each other cause they're like actually on the field"): only a Mage's RESONANCE replaces another (one on the field at a time); a Brawler's and a Technician's do not.
- **Supersedes** the "removed" entry above. Still open: core's Mage card, the Brawlers' and Technicians' cards, STATIC FIELD's name clash with the tactic card of `2026-11-17hz`.
- Affected: `FIELD-SPELLS-DRAFT.md`, `INSTINCT-BATTLES.md` §9.24, `DEVELOPMENT-FRAMEWORK.md`.
- Status: Designed in part; not built.

## DECISION: The secondaries as spread attacks, every form's (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; nothing built)
- Context: §9.23 item 7 (a secondary hits several creatures, weaker than the primary, moves them each follower its own way, no status of its own); the agent drafted a table of every form (`SECONDARY-SPREAD-DRAFT.md`).
- Decision (the owner's, question boxes): the table "Approve as drafted"; each creature hit takes "60% of the basic hit"; the five lasting areas "One hit when cast"; ROTTEN DECOY: "Let's make rotten decoy deal poison damage to everybody who is near it and it has like a pretty low HP so the enemy players can take it out really fast if they need to that way it's definitely something that needs to be taken out".
- Open: SEEDFALL, SHELL GUARD, SWEET SCENT's heal, CAPACITOR DISCHARGE; the decoy's reach, timing and health (the agent's readings in the doc).
- Affected: `js/cardshapes.js`, `js/cardbattle.js`, `js/helpers.js`, `js/combat.js`, `js/evolution.js`, the cards' words; the robots' forms when they get their Secondaries (`FACILITY-CIRCUIT.md` §4).
- Status: **Implemented** in build `2026-11-17ie` (`SECONDARY-SPREAD-DRAFT.md` §"As built"); the agent's readings there (the decoy's 20% health, it standing until broken, the estimate before a first basic hit) provisional.

## DECISION: An attack's own effect: primary 15%, Ultimate 25%, no exceptions; ROTTEN DECOY as built (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`)
- Context: `INSTINCT-BATTLES.md` §9.23 item 10 (the owner: "It should be that basic 15 or 25% chance"); which is which was open, and the SUNDEW's (100%) and FROST MAW's (50%) higher chances.
- Decision (the owner's, question boxes): "Primary 15%, Ultimate 25%"; "Same basic chance as all" (the SUNDEW's and the FROST MAW's go). ROTTEN DECOY: "Yes, as built" (20% of the Rotshard's health, standing until broken; build `2026-11-17ie`).
- Open: the four non-attack Secondaries, "Each one separately, I'll explain".
- Affected: `js/cardbattle.js` (`CARD_BATTLE.chances`, `cardBattleStatusOk`, `_cbUltOdds`), `js/combat.js` (`primaryStatusOdds`), `js/cardults.js` (`_cuMark`: a field shares its cast's rolls), `js/cardshapes.js` (the basic card's words), `tools/catalog.js`; the robots' forms (`FACILITY-CIRCUIT.md` §4).
- Status: **Implemented** in build `2026-11-17io`, in the card battles only (`INSTINCT-BATTLES.md` §9.23 item 10); the real-time fights keep their odds. The agent's readings: an Ultimate rolls once for each enemy for the cast; its pushes are not rolled.

## DECISION: The four non-attack Secondaries (2026-12-06, recorded on branch `claude/zen-cerf-3m8mq5`; built in `2026-11-17if`)
- Decision (the owner's, question boxes): SEEDFALL "Keep it a heal"; SWEET SCENT's full-stockpile heal "Keep the heal"; SHELL GUARD "Pulls enemies, moderate damage", then "Pull + hurt + brace" (a spread hit and a pull, its brace kept, no lure); CAPACITOR DISCHARGE "Remove charge rule" (a spread on its chain in a card battle, no charges stored, its recharge its own wind-up).
- The STATIC ORB stays **the MAGNETIC Brawler** as decided 2026-11-08 (the owner, asked after calling it "the magnetic tech[nician]": "Magnetic Brawler, as decided", "Ohh brawler I forgot").
- Affected: `js/cardbattle.js` (`CARD_SPREAD.keep`, the recharge), `js/cardshapes.js` (`CARD_SPREAD_SHAPES.shell_guard`, `CARD_SPREAD_MOVES`), `js/evolution.js` (SHELL GUARD's lure gated); `SECONDARY-SPREAD-DRAFT.md`.
- Status: Implemented in `2026-11-17if`; verified by `tests/cardbattle.js` ("THE SECONDARY AS A SPREAD ATTACK: SHELL GUARD [...] CAPACITOR DISCHARGE").


## DECISION: The Gambler's six class options: INSURANCE, HOT STREAK, ALL IN, WHEEL OF FORTUNE, HOUSE EDGE, JACKPOT (2026-12-06, build `2026-11-17ig`, branch `claude/friendly-thompson-w581x0`)
- Context: the Gunslinger became THE GAMBLER in `2026-11-17ia` (name and look only; the gun gone from its look), and its six cube options were still gun cards (SHOOT, QUICK DRAW, COVERING FIRE, PIN DOWN, BOUNTY, SHOWDOWN). The owner: "Let's redesign the Gamblers class cards."
- Decision (the owner's, three rounds of question boxes over the agent's drafts, each card a bet): none of the old six kept; JACKPOT and HOUSE EDGE, then WHEEL OF FORTUNE and HOT STREAK, then INSURANCE and ALL IN ("B and e"); "Some risk is fine" (a card may backfire for a bigger payoff; ALL IN spends the whole battle's power). The draft sheet in the game's own screens, then "Build it".
- Passed over: ROLL THE DICE, COIN FLIP, BAD BEAT, RAISE THE STAKES, PLACE YOUR BET, DOUBLE OR NOTHING, BET IT ALL, LOADED DICE, LUCKY STREAK, LUCKY CHARM, ROULETTE, MARKED CARDS, HIGH ROLLER, THE DEAL, WILD CARD, CASH OUT, DOUBLE DOWN, LET IT RIDE, CARD COUNTING, BLUFF, SPLIT, NEW HAND (kept as history in `INSTINCT-BATTLES.md` §5d-G).
- The agent's, provisional: every Instinct level, power cost and number; ALL IN only with all 3 power; HOT STREAK's cards with the next hand; the wheel's prizes passing on; JACKPOT's reels by follower (`OPEN-QUESTIONS.md` §2-gambler).
- **Supersedes** the Gunslinger's six of 2026-12-04 (`INSTINCT-BATTLES.md` §5d, struck through) and their build in `2026-11-17gg`.
- Affected: `js/cubeoptions.js`, `js/helpers.js`, `js/combat.js`, `js/cardbattle.js`; `INSTINCT-BATTLES.md` §5d-G, §9.25; `PLAYER-CLASSES.md`; `CHANGELOG.md`.
- Status: Implemented and verified by `tests/cardbattle.js`; not playtested, not seen on an iPad.
- Later the same day (build `2026-11-17ii`): the class screen's line, "Luck, nerve and a stacked deck." (the agent's offer; the owner: "Looks good"), in place of the Gunslinger's "Weapons, ammunition and tactical gear."

## DECISION: Find and fit: a search box and FITS MY DECK in the shop and the deck builder (2026-12-07, build `2026-11-17iq`, branch `claude/friendly-thompson-w581x0`)
- Context: the owner: "in the deck builder or the buying all the singles, whatever. I want to make it to where you can search for key terms and find deck compatibility, make deck compatibility easier."
- Decision (the owner's, a question box): a card fits a deck when "My deck can pay for it", "It works with my cards", "Same element as my deck" (not "My squad can play it"); "Search box only" (not word buttons); "Filter only" (no badge on each card).
- The agent's, provisional: paying a gate and the other two reasons; the deck's element by its energy; the pairs from the game's own rules (a status and its payoff, SOAKED with POISONED, a move with CHARGE, an energy card that pays an ask); an equip card by its element; the shop against the deck in use; a card in the deck always shown in the builder (`OPEN-QUESTIONS.md` §2-fit).
- Affected: `js/decks.js` (deckFits and its helpers), `js/cardsui.js` (cardSearchMatch, _cdFindBar, _cdFindApply), `game.html` (the bar's style); `tests/deckfit.js`; `INSTINCT-BATTLES.md` §9.27; `CARD-SHOP.md` 2c; `CHANGELOG.md`.
- Status: Implemented and verified by `tests/deckfit.js` (the rules, the search, and both screens in a real browser at 1024 × 768); not seen on an iPad.

## DECISION: A modified attack card gets a liquid border, always MODIFY orange (2026-12-07, recorded on branch `claude/zen-cerf-3m8mq5`; built in `2026-11-17it`)
- Context: the owner, 2026-12-07: "How about when you modify a card, it starts has a border that has a liquid background." The agent made a moving mock-up of two colourings: A, always the MODIFY band's orange; B, the colours of the MODIFY cards on it.
- Decision (the owner's, question box): "A: always MODIFY orange".
- Affected: `js/cardbattle.js` (`_CB_LIQUID`), `game.html` (`.cb-liquid`), `CARD-READABILITY.md` §4.4.
- Status: **Implemented** and checked by `tests/cardbattle.js`; not seen on a real iPad.

## DECISION: The cards screens' cards are flat, on the one card face (2026-12-07, branch `claude/zen-cerf-3m8mq5`; built in `2026-11-17ix`)
- Context: the owner, 2026-12-07: "Step 3" (`CARD-READABILITY.md` §9: the shop and collection on the new card face). The agent asked about the tilt (§7 set 1): A, flat everywhere; B, tilted as before with the new words; C, tilted, flattening when tapped.
- Decision (the owner's, question box): "A: Flat (Recommended)".
- Superseded: the tilted 3D slab on the cards screens (`UI-STYLE.md`, "The 3D cards", 2026-11-01). It stays in the battle's fan until step 4. The agent kept the approved textures and species' emblems on the flat face.
- Affected: `js/cardsui.js` (`_cdCard`, `_cdFaceModel`), `js/cardface.js` (the rarity read out; `_cfaceEsc`), `game.html`, `CARD-READABILITY.md` §7 and §9, `UI-STYLE.md`.
- Status: **Implemented**, checked by the suites named in `CARD-READABILITY.md` §9 step 3; not seen on a real iPad.

## DECISION: No player changes The Underground's water; the Technomancer's mech charges are throwaway, everywhere (2026-12-07, branch `claude/start-game-project-HSh7Z`, after build `2026-11-17iv`)
- Context: build `2026-11-17iv` made The Underground's culvert switches and pool drain water controls, where a Technomancer with the spider mech spent one of 3 charges a visit (the answers of 2026-11-21/22, `SEWER-DUNGEON.md` §6).
- Decision (the owner): "the whole Technomancer thing is a throwaway piece of game dynamic"; asked the scope, **"Mech charges everywhere"**: the Technomancer's environmental mech charges are throwaway as a mechanic across the game (recorded; the mech itself and other systems not changed). The water: "The way I planned it was to only have it to where you change the water level [during] a scripted fight. There's gonna be one character who uses a dirty trick that you can't beat so and the solution is to re-battle them after you have set up one of your followers at a valve switch and you post them up there by you know basically sacrificing him there and then you get a trick card and that trick card is called flood and you can use it in battle and it will do heavy damage to all non-water creatures" (FLOOD, `FACILITY-CIRCUIT.md` §0; not built now).
- So: the `water_control` stations, the mech charges and their class check are taken out; the switches and valves are scenery; the water stays as found, HIGH; the machinery of the two levels, the reset and the save of the water are kept for the FLOOD fight. Supersedes the 2026-11-21 answers "A Technomancer charge" and "At water control panels" and `FOLLOWER-UTILITIES.md` §3.1's mech charges.
- Affected: `tools/sewerdungeon.js` (and `js/sewerdungeonmap.js` made from it), `js/stations.js`, `js/facilityplay.js`, `js/facilitysave.js` (a comment), `js/facilitymap.js` (a comment); `tests/underground.js`; `SEWER-DUNGEON.md` §3, §6, §7; `FACILITY-CIRCUIT.md` §0; `FOLLOWER-UTILITIES.md` §3.1; `OPEN-QUESTIONS.md`; `CHANGELOG.md` (`2026-11-17iv`).
- Status: **Implemented** and verified by `tests/underground.js`; FLOOD not built.

## DECISION: TEAM cards, the cube's cards for the whole squad (2026-12-07, recorded on branch `claude/friendly-thompson-w581x0`; built in `2026-11-17iw`)
- Context: the owner, 2026-12-07: "Okay, so I thought about a new type of card. It would be called like a team card, and it would affect the entire team."
- Decision (the owner's, two question boxes): a card type of its own; **the cube plays it**; **from your deck**, dealt into the hand; **once, right away**; it **shields the team** (every follower blocks the next blow that comes at it) or **gives the squad energy**; **paid with energy, as tactic cards are, by any energy cards in the hand**; **no limit**, apart from the cube's one action a round. Passed over: a follower plays it; this round, a few turns or the whole battle; healing, stronger attacks, Instinct; extra energy or Instinct as the cost; a class option; one a round; less damage until its next turn, shield points; its own element, the followers' energy.
- Answered next (a third question box): **the blocked blow does no damage** ("No damage", over half as BLOCK); **HOLD THE LINE (3) and POWER SHARE (2) kept as drafted** (offered: HOLD THE LINE at 2, POWER SHARE at 3).
- The agent's, provisional: a shield waits until your next round; it stops a blow from an enemy striker only (not a tick, not your own side); it takes the first blow before a follower's own guard, which is kept for the blows after (corrected at the build from "the stronger counts"); the hand pays with an element none of yours has first; the energy is each follower's own element, as RESTORE's; no element, so no Instinct; not refundable; the first two cards (HOLD THE LINE 3, POWER SHARE 2).
- Affected (to build): `js/decks.js`, `js/cardbattle.js`, the fan, the card face; `TEAM-CARDS.md`, `INSTINCT-BATTLES.md` §9.30, `OPEN-QUESTIONS.md` §2-team, `FACILITY-CIRCUIT.md` §4.
- Status: **Implemented and verified** in `2026-11-17iw` (the owner, 2026-12-07: "Build team cards"; `tests/cardbattle.js` TEAM CARDS, `tests/cardfan.js` TEAM CARDS in the fan). The robots' side not built (`FACILITY-CIRCUIT.md` §4).

## DECISION: the NEUTRAL energy card (2026-12-07, recorded on branch `claude/friendly-thompson-w581x0`; built in `2026-11-17jc`)
- Context: the owner, 2026-12-07: "I guess it's inevitable we'll make a neutral energy card, and we'll give the starter deck a full of them, and we'll give them to the neutral followers as well."
- Decision (the owner's, a question box): a NEUTRAL energy card **pays any cost, but not an element's own card** (the cost-3 rule); it **cannot evolve** a follower; a follower with no element **has NEUTRAL as its own element** in a battle (kept on it, the +10%, POWER SHARE and RESTORE give it), and **the game calls it NEUTRAL**, not NO ELEMENT; **the starter deck's energy is NEUTRAL**. TEAM cards finished first.
- Answered next (two more question boxes): **10 at the start** ("10 at the start"); **never another** ("They are super hyper rare. You never get another one and they're not bad they can turn into double neutral energy and triple neutral energy"); its look **"like a 3-D hexagon looking thing"**; how DOUBLE and TRIPLE NEUTRAL work: **"Not now"** (open).
- Passed over: a wild card that pays everything; only neutral followers may spend it; a NEUTRAL card that evolves (to any element, or to a neutral form); keeping the name NO ELEMENT; kept on them with no +10%; 5 or a full deck at the start; in packs as a rare, in the shop.
- The agent's, provisional: the 10 given once to a game saved before; none in the 2D game; never sold; its gem (a hexagonal tile of smoky silver glass), symbol, world and colour; the words. Found at the build: the +10% is for an evolved follower's attacks, and a follower with no element is never evolved, so NEUTRAL gives it no +10% (`OPEN-QUESTIONS.md` §2-neutral).
- Affected (to build): `js/config.js` (the element table), `js/energy.js`, `js/cardbattle.js` (paying, keeping, the cost-3 rule), `js/decks.js`, the evolve screen, the words; `INSTINCT-BATTLES.md` §9.31, `ENERGY-CARDS.md`, `FACILITY-CIRCUIT.md` §2.10, `OPEN-QUESTIONS.md` §2-neutral.
- Approved after the build (the owner, 2026-12-07: "All all approved", of three questions): each NEUTRAL kept on a follower with no element gives its basic hit +10% (rule 11's one exception; built in `2026-11-17je`); the first evolution waits for an element card, as built; the gem's look.
- Status: **Implemented and verified** in `2026-11-17jc`, the +10% in `2026-11-17je` (`tests/energycards.js` NEUTRAL ENERGY, `tests/cardbattle.js` NEUTRAL ENERGY IN A BATTLE; `INSTINCT-BATTLES.md` §9.31). DOUBLE and TRIPLE NEUTRAL not designed.

## DECISION: Card readability steps 4 and 5's words approved; the cube's options to go on the face (2026-12-07, recorded on branch `claude/zen-cerf-3m8mq5` at build `2026-11-17jd`)
- Context: after build `2026-11-17jd` the agent listed what was still its own and provisional: the fan's kind words (BASIC ATTACK, SECONDARY, ULTIMATE), "Its own" and "Yours", the RESONANCE band's colour (step 4, `2026-11-17ja`), every word of the attack cards' rewrite (step 5, `2026-11-17jd`), and asked whether the cube's options should get the same card face.
- Decision (the owner's): "Approve all". All of the above approved as built; the cube's options to be drawn on the one card face (superseding, once built, "A look of their own", 2026-12-05).
- Affected: `CARD-READABILITY.md` §9 steps 4 and 5; to build: the cube's options in `js/cardfan.js` (`_cfFace` skips them today).
- Status: the words Implemented and approved; the cube's options on the face Designed, not built.

## DECISION: A block that holds earns Instinct (2026-12-07, recorded on branch `claude/zen-cerf-3m8mq5`; built in `2026-11-17jg`)
- Context: the owner, 2026-12-07: "I want to say that in a battle, if you get a successful block, that's plus instinct."
- Decision (the owner's, a question box of the agent's options): **1 tick each enemy blow** that lands on one of yours while it blocks; **SPINE-LEGGED ½ more** on top ("Extra ½ on top"), keeping its approved trait's half a tick a blocked hit (1½ in all).
- Passed over: ½ a tick a blow; 1 tick once per block; SPINE-LEGGED nothing extra, or decided later.
- The agent's reading: a blow the block stops whole counts; a GUARD BREAK or PIERCE does not; a burn's or poison's tick does not; HOLD THE LINE's shield is not a block.
- Affected: `js/cardbattle.js` (`instinctBlocked`), `js/helpers.js` (`applyDamage`), `tests/cardbattle.js`; `INSTINCT-BATTLES.md` §2.5 rule 19, §9.32; `FACILITY-CIRCUIT.md` §4 (the robots' gap).
- Status: Implemented and verified (`tests/cardbattle.js` A BLOCK THAT HOLDS); not playtested.

## DECISION: The Crystal's FEED IT is not a must in the Circuit's tutorial (2026-12-07, recorded on branch `claude/friendly-thompson-w581x0`; built in `2026-11-17ji`)
- Context: in the Circuit's tutorial (`?hexfloor`), after the first follower picks you, the Crystal's "Feed it this." waits with its FEED IT button, and until it was tapped the beat never moved on: a follower evolved another way left the box up and the quest box at EVOLVE IT.
- Decision (the owner's): "You don't need to do that. You can run to the shop and buy a pack and then involve [evolve] your follower that way, and that text bubble should go away."
- As built: the follower that picked you evolved by any route passes the evolve beat; the box with FEED IT is dismissed whenever the beat moves on; the Crystal's card is never given then; "Better. Now you look like a contestant." and the way to the Fire Carrier follow as after FEED IT. A game saved the moment it evolved (still at the evolve) comes back past it.
- The agent's, provisional: the box stays up with its button until one route is taken (it does not fold away when you walk off). *Superseded 2026-12-11 by the owner's rule: walk away and it closes, back and it comes up again (below).* The quest box said to feed it till build `2026-11-17jl`, which gives both ways: "FEED IT THE CRYSTAL'S CARD, OR A CARD FROM A PACK." / "TAP FEED IT, OR BUY A PACK AT THE CARD SHOP."
- Affected: `js/circuittutorial.js`, `tests/circuittutorial.js`; `FACILITY-CIRCUIT.md` §0 ("Built so far"), §6.
- Status: Implemented and verified (`tests/circuittutorial.js` EVOLVED ANOTHER WAY); not playtested. The evolution before the first fight is itself Superseded in design (2026-12-06, "Move it after battle 2", `FACILITY-CIRCUIT.md` §0), not yet in the code.

## DECISION: The Dec 9–10 card set from Notion vetted card by card (2026-12-11, recorded on branch `claude/zen-cerf-3m8mq5` over main's `2026-11-17jk`; nothing built)
- Context: the owner, 2026-12-11: "We made some cards on notion"; then "Interview me abt each one, maybe a few get through". The Notion page "Conduit — Card Designs (Dec 9–10, 2026)" held 25 cards, DOUBLE WIDE and PURSUIT; none of it was on GitHub.
- Decision (the owner's, nine question boxes): **21 kept, 6 cut** (FOLLOW ME, YAWN, ROCKET GRAB, NOXIAN GUILLOTINE, ENDURE, SPIRIT'S REFUGE). TAILWIND, WIDE GUARD, ALLY SWITCH and SUPREME OVERLORD become **TEAM cards** (TAILWIND needs electric); ROUGH SKIN an **equip card**; MOXIE an **ACTION** card; ADAPTABILITY's matching bonus **20%**; SHEER FORCE and SHARPNESS **any element**; EARTH POWER and SEISMIC SHARD **ground** (the element chart's GROUND, not yet on main); DESTINY BOND **paid with Instinct**, GRUDGE a plain tactic; DOUBLE WIDE **2 energy**; PURSUIT **as drafted**; the rest as written.
- Rules from it: **no card is exclusive** unless the owner says ("none should be, I'll suggest it if so"); **the Brawler's RESONANCE (a lasting self-buff) is removed** ("Those hidden buffs are ancient, remove please"; the worn STYLE cards stay); **the cards get names of the game's own** (most were Pokémon's or League of Legends'), the agent drafting.
- The agent's, provisional: the names (`CARD-SET-3-VETTING.md` §4).
- Affected: `CARD-SET-3-VETTING.md` (new), `FIELD-SPELLS-DRAFT.md` (the Brawler RESONANCE removed), `TEAM-CARDS.md`, `OPEN-QUESTIONS.md` §2-set3, the map in `DEVELOPMENT-FRAMEWORK.md`.
- Status: Decided; nothing built.

## DECISION: Walk away from a quest's talk and it closes; the quest box says go talk to them; back, it comes up again (2026-12-11, recorded on branch `claude/friendly-thompson-w581x0`; built for the Crystal in `2026-11-17jm`)
- Context: in the Circuit's tutorial the Crystal's "Feed it this." box with FEED IT stayed up wherever you went (after `2026-11-17ji`, evolving another way passes it; until then, it waited). The agent asked whether it should fold away when you walk off.
- Decision (the owner's): "If you walk away from somebody for a quest, it should close and then in the quest line or the quest log it says go talk to whoever and whenever you go back the quest for the dialog box comes back up."
- A rule for every quest giver (`TUTORIAL.md`, "The Crystal speaks"): a held line that waits for you closes when you leave its speaker, the quest box says to go and talk to them, and it comes up again when you return. Side Quest's talk already did so (`js/sidequest.js` `_sqNear`).
- As built for the Crystal: 7 tiles from it the box closes, back within 6.4 it comes up again (the agent's, provisional); the quest box: GO TALK TO THE CRYSTAL: IT HAS A CARD FOR YOUR FOLLOWER. / OR EVOLVE IT WITH A CARD FROM A PACK, AT THE CARD SHOP. (the agent's, provisional). Its key changes (`ct:evolve:talk`), so the quest box counts it as a new objective.
- Supersedes the agent's "the box stays up with its button until one route is taken" (the decision above, 2026-12-07).
- Affected: `js/circuittutorial.js`, `js/dialogue.js` (its notes), `tests/circuittutorial.js`; `TUTORIAL.md`, `FACILITY-CIRCUIT.md` §0, §6.
- Status: Implemented and verified for the Crystal (`tests/circuittutorial.js` WALKED AWAY FROM THE CRYSTAL); not playtested.

## DECISION: The hexagon map's charging station becomes THE HEALING BAY, the Mend Halo on seven floor hexes (2026-12-11, recorded on branch `claude/friendly-thompson-w581x0`; built in `2026-11-17jo`)
- Context: the owner: "the charging station in the middle of the map, the hexagon map, should be redesigned a little bit, and it should be a healing bay." It refilled the Gambler's gun and gave a Technomancer a power cell; followers hurt in a card battle stayed hurt until a card or ability healed them.
- Decision (the owner's, from a question box): **"Stand it to heal, remove the gun or recharge aspect"** (passed over: tap it for a full heal; tap it, then a wait); **"Your squad"** (passed over: every follower you own; the squad and you); **"Healing only"** (passed over: heal and charge); the look **"Show me drafts"**. Of the first three drafts, one big hex each: **"Make them occupy a 7 tile space cleanly"**; of the three on seven hexes (an arch, a kiosk, a halo; `design/props/drafts/healbay-drafts.jpg`): **"Mend halo"**.
- As built: `heal_bay` on the charger's hex and the six round it (one hex west of the old spot, the nearest where all seven are floor), walked on but for its pylon; a follower of yours on it heals a tenth of its max a second; a hurt one near it, you near too, walks onto its hex of the ring out of a fight and stays till whole; in a real-time fight it is one of `COMBAT.md` §10's spots. Not the cube, not an enemy, not in a card battle. No station; the old floor's charging station stays (its button now says RECHARGE).
- The agent's, provisional: the tenth a second; the 10 tiles; each follower's hex of the ring; "out of a fight" as no enemy seen; the pylon solid, 0.28 across; the bay not needing power (the charger did).
- Affected: `design/props/models/healbay.js`, `img/props/healbay.png`, `js/propatlas.js`, `js/propsprites.js`, `design/maps/hex-ground-floor/furnishing.py` (`.json`), `js/hexfloormap.js`, `js/facility.js` (`FAC_WALK_ON`), `js/npc.js` (`HEAL_BAY`), `js/facilitytutorial.js`, `js/facilityplay.js`, `js/facilitydecor.js`, `js/game.js`, `js/stations.js`; `tests/healbay.js`, `tests/hexfloor.js`, `tests/facilityplay.js`; `FACILITY.md`, `COMBAT.md` §10b.
- Status: Implemented and verified (`tests/healbay.js`, in the sandbox and in a real browser in the 3D view); not playtested; not seen on an iPad.

## DECISION: The Technicians' Secondaries become support moves; no elemental attack can be blocked (2026-12-11, recorded on branch `claude/friendly-thompson-w581x0` over main's `2026-11-17jo`; nothing built)
- Context: the owner, 2026-12-11: "Check notion for technician secondaries update", then "Interview me". The Notion page "Conduit — Technician Secondaries (Dec 9, 2026)" drafts a utility Secondary for each of the eight Technicians and a block rule; none of it was in GitHub.
- Decision (the owner's, four question boxes): the basic hit **"Keeps its damage"**; where a new Secondary hurts, **"Half a basic hit"**; TOXIC THREAD's trail **"Poisons it"**; THERMAL VENT **"Within 2 hexes, 2 turns"**, **"Only while on it"**; the orb **"ION ORB"**, **"1 energy"**; the wall **"GLACIER WALL"**, **"Within 2 hexes, you aim"**; the Hammer Slug's goo roll replaces **"BLADE ROLL only"** (SHELL GUARD stays), **"Keep BLADE ROLL"** as its name, its shields **"Bigger, fixed"**; PHASE FIELD, TAPROOT and MURK **approved as written**; unblockable: **"Every elemental attack"** (and earthquake attacks; the page had elemental Ultimates only); the guard cards against them: **"We need a new class of block cards"**; **"Write up, then build"**.
- Supersedes: `SECONDARY-SPREAD-DRAFT.md`'s Technician rows (but SHELL GUARD) once built; `TECHNICIAN-SUPPORT-DRAFT.md` rule 2 (a primary with no damage).
- The agent's, provisional: the Slug's shields (30 for allies, 10 for itself); the readings in `TECHNICIAN-SECONDARIES.md` §5 (card battles only; the trail along the path; the Manta Ray's energy to itself; the wall broken by attacks; goo picked up by stepping on it).
- Open: the new class of block cards; the rest of `TECHNICIAN-SECONDARIES.md` §5.
- Affected: `TECHNICIAN-SECONDARIES.md` (new); `SECONDARY-SPREAD-DRAFT.md`, `TECHNICIAN-SUPPORT-DRAFT.md`, `CARD-BATTLES.md` §2.83, `INSTINCT-BATTLES.md` (notes); when built `js/cardbattle.js`, `js/cardshapes.js`, `js/evolution.js`, `js/helpers.js`.
- Status: **Implemented in build `2026-11-17jq`** (card battles; `js/techsecond.js`, the block rule in `js/damage.js` and `js/helpers.js`); verified by `tests/techsecond.js`; not playtested; not seen on an iPad. See the next decision.

## DECISION: The block rule now, and the owner's words on the attack types (2026-12-11, build `2026-11-17jq`, branch `claude/friendly-thompson-w581x0` over main's `2026-11-17jp`)
- Context: asked what the new class of block cards should be and whether the rule waits for them.
- Decision (the owner's): **"Rule now"**: no elemental or earthquake attack is blocked from this build, before any new block card exists. Of the attack types: **"Earth must be slow and wide low damage no blocks elemental is acute and long distance should be mild."**
- Built: the rule (a card battle's BLOCK and guard cards touch only a blow's blockable part; both sides). The owner's words on the attack types are recorded as direction; no attack's numbers were changed for them.
- The agent's, provisional (`TECHNICIAN-SECONDARIES.md` §7): SHELL GUARD and SHIELD WALL are not blocks, so the rule leaves them; ELEMENTAL BLOCK is held to the rule like the other guard cards; a blow with no hit of its own given an element (a burn's tick) is unblockable; a guard card waits through a blow it cannot touch.
- Open: the new class of block cards; what the owner's words change in numbers.
- Affected: `js/damage.js`, `js/helpers.js`, `TECHNICIAN-SECONDARIES.md` §3 and §7, `CARD-BATTLES.md` §2.83, `INSTINCT-BATTLES.md` "BLOCK in tiers".
- Status: Implemented and verified (`tests/techsecond.js`).

## DECISION: The Dec 9–10 set's new names approved (2026-12-11, recorded on branch `claude/zen-cerf-3m8mq5` over main's `2026-11-17jo`; nothing built)
- Context: the agent's draft of names of the game's own for the 21 kept cards (`CARD-SET-3-VETTING.md` §4), in place of the Pokémon and League of Legends names.
- Decision (the owner's): "I like them all". HANDOFF, OVERCLOCK, UPHEAVAL, BLAST SHIELD, TRANSPOSE, BACKLASH, SWELL, AFFINITY, ON A ROLL, SPIKED PLATING, RAW POWER, AMPED, HONED EDGE, FOR THE FALLEN, TREMOR STEP, SEED MINE, WARP STEP, DEAD MAN'S SWITCH, FINAL DRAIN; DOUBLE WIDE and PURSUIT keep theirs.
- The agent's reading: PURSUIT keeps its name (HOMING was offered beside it, not chosen).
- Affected: `CARD-SET-3-VETTING.md` §4, `TEAM-CARDS.md`, `OPEN-QUESTIONS.md` §2-set3.
- Status: Decided; nothing built.

## DECISION: BACKLASH built first of the Dec 9–10 set (2026-12-11, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17jp`)
- Context: after the set was vetted and named, the agent suggested building BACKLASH (the page's AVALANCHE, its simulation's +3.00) first; the owner: "Go for it".
- Built as decided ("Keep as is"; any follower's by the rule of §1): ice, cost 1, a MODIFY card, ×2 on that attack if the follower was hit.
- The agent's reading, provisional: "hit this round **or the last**", as CHARGE reads "moved", since a round plays out by speed (`2026-11-17jk`); its symbol COUNTER's.
- Affected: `js/cardbattle.js`, `js/helpers.js`, `js/cardicons.js`, `tests/cardbattle.js`, `tests/cardface.js`; `CARD-SET-3-VETTING.md` §7, `OPEN-QUESTIONS.md` §2-set3, `FACILITY-CIRCUIT.md` §4.
- Status: Implemented and verified (named tests); not played by hand.

## DECISION: The electrical domain is deleted, area and creatures (2026-12-11, recorded on branch `claude/start-game-project-HSh7Z` after build `2026-11-17jp`)
- Context: the hexagon switch (`HEXAGON-SWITCH-PLAN.md`, "The owner's decisions", item 6 and step 1). The owner: **"Delete the electricity domain"**; asked how much: **"Area and creatures"**.
- Decision: The Circuitry and the Deep Server Room under the Server Room, their door and stairs on the old ground floor, the stair door and hatch by the junction on the hexagon floor, the roly-poly and the diving beetle larva (VOLTWYRM) go from the game. They are kept only in git history; `ELECTRIC-BREED.md` and `DOMAINS.md` (its electrical part) are marked Removed, not erased.
- The agent's, provisional: a game saved with a roly-poly clone loads it as a beetle clone of its class and level, its splices a beetle's (its numbers were a beetle's); a game saved standing in the domain loads where the game begins; a follower that held it follows again; the junction stays (it still powers the relays and is a tutorial step) with nothing behind it. The hooded hatch's model stays in the hexequip sheet, placed nowhere.
- Supersedes: `DOMAINS.md` §2's electrical domain (1, 1a, 6, 14), draft 5; `ELECTRIC-BREED.md` whole.
- Affected: `js/facilitymap.js`, `design/maps/hex-ground-floor/furnishing.py` (`.json`), `tools/hexfloor.js`, `js/hexfloormap.js`, `js/species.js`, `js/damage.js`, `js/population.js`, `js/facilityspawn.js`, `js/bosses.js`, `js/facilitysave.js`, `js/party.js`, the curl's hooks, `js/rolypoly.js` and `js/larva.js` (deleted), their models, sheets, catalog pictures and Bible pictures (deleted); `catalog.html`, `bible.html`; `tests/elecgone.js` in place of `tests/elecdomain.js`, `tests/rolypoly.js`, `tests/larva.js`.
- Status: Implemented and verified by tests (`tests/elecgone.js` and the suites it touched); not playtested.

## DECISION: Equip cards that resist an element, the wards (2026-12-11, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17ju`)
- Context: the owner, 2026-12-11: "there should be equip cards that grant resistances to different elements."
- Decision (the owner's, three answers): **"One per element"** (a card for each element in the game, not one that covers a follower's weak spots); **"×0.7, stacks"** (the game's own resistance on the element's part of a hit, multiplied with the wheel; not "only cancels a weakness", not a ladder by rarity); **"Both"** (in the packs, and the Circuit challenger of that element's prize).
- The agent's, provisional: the eight names, Refined in Pack 1, any follower wears one (a new kind, `ward`), WATER's dealt only once something is water, the prize on a robot's first defeat only, kept for good; COVER's symbol.
- Affected: `js/cards.js`, `js/damage.js`, `js/circuit.js`, `js/cardsui.js`, `js/cardart.js`, `js/cardicons.js`; `tests/wards.js` (new) and the counts of six suites; `WARD-CARDS.md` (new), `FACILITY-CIRCUIT.md` §4, `OPEN-QUESTIONS.md` §2-wards.
- Status: Implemented and verified (named tests); not played by hand.

## DECISION: Every creature blocks; the block cards modify the block (2026-12-11, recorded on branch `claude/friendly-thompson-w581x0` after build `2026-11-17jq`)
- Context: the owner, 2026-12-11: "We're giving blocks to all creatures and more removing regular block cards for modified block cards".
- Decision (the owner's, a question box): **"Everyone, bosses too"** block (followers, enemies, bosses, the Circuit robots' forms); a follower's own block **"Like the Basic"** (always in its row, free, half damage till its next turn, its action); the plain BLOCK card removed, and PERFECT BLOCK, COUNTER, ELEMENTAL BLOCK and BASTION **"MODIFY the block"** (laid on the block like a MODIFY card on an attack, costs and effects kept). The question whether a modified block gets past the no-block rule for elemental and earthquake blows was skipped: the rule stands; open.
- Supersedes: BLOCK as a tactic card of the hand (`DEALT-CARDS.md` "BLOCK dealt", `INSTINCT-BATTLES.md` §9.5's three owned); the guard cards as ACTION cards ("BLOCK in tiers": "each is its follower's action"); `CARD_BATTLE.foeBlock`'s "never a boss or a big body".
- The agent's, provisional (`INSTINCT-BATTLES.md` §9.33): BRACE modifies the block too; a block card dropped on the follower gives the block order; bosses block by their class's chance; a save's BLOCK cards paid back in shards; the old deal unchanged.
- Affected: `INSTINCT-BATTLES.md` §9.33, `OPEN-QUESTIONS.md`, `FACILITY-CIRCUIT.md` §4; `js/cardbattle.js`, `js/decks.js`, `js/cardfan.js`; `tests/ownblock.js` (new) and the checks of five suites that used the BLOCK card.
- Answered after the build (the owner, 2026-12-11): the block cards' "Its block:" words and WARP FIELD no longer cheapening them, **"Yes"** (kept); whether a block card gets past the no-block rule for elemental and earthquake blows, **"None for now"** (a new kind of block card later, `TECHNICIAN-SECONDARIES.md` §3).
- Status: Implemented and verified (named tests) in build `2026-11-17jv`; not played by hand.

## DECISION: No bugs, no clones, no wild creatures (2026-12-11, implemented on branch `claude/start-game-project-HSh7Z` over build `2026-11-17jt`; not stamped)
- Context: the hexagon switch (`HEXAGON-SWITCH-PLAN.md`, "No bugs, no clones, no wild creatures"). The owner: **"Bugs and clones are gone in this new game. No predators."** Then: every insect goes, the ants too ("The insect creatures, The ants too, Only insect clones"); the whole clone system goes; "I don't like the idea of insects roaming the facility let's make them into prize bots"; removed now, everywhere ("Now, everywhere"), knowing the old floor then has no fights until the switch ("Now anyway"); until prize bots exist the only fights are the robots ("Only robots"); the Mutator keeps its class without its clone ("Keep, no clone"); the ants' places go too ("All of it goes").
- Decision: every wild creature (`class Predator` and its six species, ants to moths, nymph to boss), their bodies (2D and 3D) and specials, the spawners and spawn tables, THE ANT QUEEN and THE TOXIC ANT QUEEN, the Ant Nest (its map area and ways), the ant raids, the creature catalog and Bible entries, race emblems and damage rows; and the clone system (cloning, the Clone Bay, clone cards and upgrades, DNA splices, the Mutator's clone, the code card's gift clone) are removed from the game, everywhere (the players' game, `?engine=2d`, `?attract`, the test chamber). Kept only in git history; their docs marked Removed.
- Kept: the followers (eggs and forms), breeding, recruiting (`js/recruit.js`), the roster; the Circuit's robots and their forms (the only fights); the Mutator's class, serum, laboratory and class cards; the turrets (`js/sentries.js`, nothing wears them now); the old sewers' map behind `?oldsewers` (its quest line waits at its samples step).
- The agent's, provisional: a game saved with clones loads without them (their DNA, bodies and capsules too; a follower's body and capsule kept), the bosses', raids' and Nest's records are dropped, a spot in the Nest lands where the game begins, a follower holding a room of it follows again, a Mutator at a clone step of its stage moves on; the old tutorial's DEFEND THE CRYSTAL passes with nothing coming, its reward paid; the catalog stage's dummy is a plain follower of the robots' side; the 3D attack lines' foes are the robots' forms.
- Stopped for the owner (`OPEN-QUESTIONS.md`): what drops shards and cards now; the old tutorial's assault; the test chamber's enemies; the code cards' gift; specimens; the Mutator's level and serum craft; three Mutator cards left empty.
- Supersedes: `NEST.md` whole; `COMBAT.md` §4, §5, §9; `MUTATOR.md`'s clone; `SPECIMENS.md`'s clone bodies; `CODES.md`'s gift; the roly-poly clones' conversion to beetle clones (the electrical domain's entry above); the creatures in `CATALOG.md`, `TEST-CHAMBER.md`'s ENEMIES, `VIEW-3D.md`'s enemy line; the sewer's wild creatures in The Underground's crowd (`UNDERGROUND-STORY.md`).
- Status: Implemented and verified by tests (`tests/nobugs.js`, the suites rewritten against a robot's form: `tests/testfoe.js`); not playtested.

## DECISION: A new creature starts with a deep interview (2026-12-11, recorded on branch `claude/element-chart`; a way of working, no code)
- Context: ADOBE's look was approved on its second round; DUSTJAW's and DUST FEELER's draft looks were not ("Not yet"). The owner: "Deep interviews about design".
- Decision (the owner's, picking every choice offered when asked what the interviews cover): each creature is gone through in full, one at a time (its look, how it behaves, its attacks, its ability and its Ultimate); the looks not yet approved; how they fight; and **"A rule from now on"**: before any new creature is drawn or built (ROCK's and METAL's are next), the owner is interviewed in depth first.
- The agent's: the wording of the four choices.
- Affected: `../AGENTS.md` (the collaboration contract), `GROUND-LINE.md` §3.5 (the first such interviews, with every answer).
- Status: In force.

## DECISION: GROUND's three creatures: DUSTJAW, ADOBE and DUST FEELER (2026-12-11, recorded on branch `claude/element-chart`; designed in part; stages 1 and 2 of five and stage 3 (DUSTJAW's, ADOBE's and DUST FEELER's parts) implemented on that branch, 2026-12-12, nothing on main)
- Context: BLOOM beats none of the elements found; the owner: "We should add all the creatures up to ground this week", "Ground, Rock and Metal", GROUND first, "I'll send notes or sketches". Then three pencil sketches and "Interview me".
- Decision (the owner's, by interview; the full record with every option offered: `GROUND-LINE.md`): all three sketches are GROUND's. The worm is the **Brawler, DUSTJAW**: "Always up, as sketched", out of a ring of rubble that travels with it; it "Lunges and bites". The block is the **Mage, ADOBE**: the mark on its face is "A brick coming out of it"; "Brick erupts where it is aimed". The third is the **Technician, DUST FEELER**: "A insect but not visible just feelers and attacks with rubble blasts", the shapes round the feelers "Mounds of dirt", "And never surfaces"; its everyday move "A small rubble blast". GROUND is made of "Dry cracked dirt". Its status is "Slowed", on all three's everyday hits.
- Left for later by the owner: where the rubble blast fits as a bigger attack ("Secondary's will be rewritten").
- The agent's: the three names were its suggestions (the owner picked each from four); the wording of every option; the reading that ADOBE's brick bursts up out of the ground under its target (to confirm with the look).
- A reference, not a source: the owner said ADOBE "looks like" a Pokémon built of blocks; it is drawn from the owner's sketch and nothing of that creature's look is used (as `WATER-LINE.md` §2c).
- The looks, the owner's notes on the first drafts (2026-12-11; `GROUND-LINE.md` §3.4): "The worm should be smooth and natural looking"; "The mage slides on 4 bricks and should be grey with a glowing core"; "the feelers on the tech should be black with sandy dirt in the feathers"; then "Adobe is made of bricks push the others" and "Adobe has no lid, he's square bell shaped too". DUSTJAW's and DUST FEELER's draft models were pushed as they stood; ADOBE was redrawn as a square bell built of grey bricks (round 2) and **approved: "Yes, that's ADOBE"**. DUSTJAW's skin: "A: pink-brown". Whether DUSTJAW's and DUST FEELER's pushed drafts are the looks to build from: "Not yet". Then the owner asked for "Deep interviews about design" (`GROUND-LINE.md` §3.5).
- The deep interviews (the owner, 2026-12-11, by question boxes; every answer and option: `GROUND-LINE.md` §3.5). **DUSTJAW:** smooth bare pink-brown skin, "The teeth sunken within a wiener tipped head" (never seen: it clamps its rounded tip on); it "Sways, feeling the air"; **no feathers and no feelers** (the agent first took "It's feathers, it needs those", "Two feelers on its head" and "Black with sandy dirt" as the worm's and drew them on its head; the owner, seeing that: "Why did you give the [...] feathers to the worm?"; they are read as DUST FEELER's); its bite Piercing; a second attack that "Damages enemies from under may slow that's it", Earthquake; ability "Rooted" (nothing pushes or pulls it); Ultimate "Sinkhole", "Where you aim it", held "One turn", able to "Attack but not move". **ADOBE:** "It's gravel for regular and elemental", it "Erupts under the enemy"; "A bolder drops from the sky and k/os anything within earthquake damage to tiles around it", "Defeated outright", landing "End of next round", "Yes, anything" (your own too); ability "Brick armour"; Ultimate "Builds a fort", "Across the field", stopping "Everything, both ways", ending "Whichever comes first"; at rest its "Bricks keep shifting". **DUST FEELER:** two feelers, feathered, black with sandy dirt; "Bigger, fuller feathers"; "A moving molehill"; "Twitch and test"; its blast "Small damage and may slow", Projectile; Secondary "Tunnel", "Only your squad", "A few turns"; ability "Buried"; Ultimate "Tunnel network"; on the map it "Feels what is hidden".
- The looks after round 3 of the drafts (the owner, 2026-12-11, each question naming its creature; `GROUND-LINE.md` §3.4): DUSTJAW "Worm: show its teeth" (a mouth in the end of its rounded tip, the teeth set back inside; this supersedes "You never see them"); DUST FEELER "No sand on the feelers and make them angled forward" (this supersedes the sand of "black with sandy dirt in the feathers"); ADOBE "The brick is still jutting out too much" (the brick coming out of its face stands out less; the rest as approved). Neither the worm's nor the feelers' look is approved yet.
- **DUSTJAW's look approved** (the owner, 2026-12-11, of round 4: "Yes, that's the worm"): a smooth, bare, pink-brown worm with a rounded tip, a mouth in the end of the tip with the teeth set back inside, no feathers. Of the same round: DUST FEELER "Make them thinner, one forward bristles on each" (read two ways, both drawn, to be asked); ADOBE "The base is awkward" (its base redrawn from the sketch: four big square blocks; to be confirmed); push "Not yet".
- **DUST FEELER's feelers, "Too skinny"** (the owner, 2026-12-11, seeing the first thin try as the agent checked it: black wires of stalks with a sparse comb of bristles): redrawn sturdier (stalks about twice as thick, shaped like the blades of the owner's sketch, closer bristles), still in the two readings; not approved (`GROUND-LINE.md` §3.4, round 5).
- **Round 5's answers** (the owner, 2026-12-11, by question box, each question naming its creature): DUST FEELER "Feelers A" (both feelers lean forward, one row of bristles on the forward side of each; reading B dropped) and their thickness "Feelers: right now"; **ADOBE's look approved again as drawn in round 5** ("Yes, that's ADOBE": four big square grey blocks under its corners, its pale brick a little way out of its face); push "Yes, push" (the branch `claude/element-chart` went to GitHub, to `ed24c95`). Not yet asked in those words: whether DUST FEELER's look as a whole is approved to build from.
- **DUST FEELER's look approved; "Start building"; "Yes, push as you go"** (the owner, 2026-12-11, by question box): DUST FEELER's whole look (feelers A, at draft 5's thickness, out of its mounds of dirt): "Yes, that's DUST FEELER", so **all three GROUND looks are approved**. What next: **"Start building"** (the three into the game stage by stage, with place-holder names and the agent's numbers marked provisional; the alternatives offered were names first, numbers first, or a pause). Pushing: **"Yes, push as you go"**: every saved step of the GROUND work goes to the branch `claude/element-chart` without asking; nothing goes to main without the owner's "Merge".
- **Stage 1 built, the element** (2026-12-11, branch `claude/element-chart` over `jx`; `GROUND-LINE.md` §5.1): GROUND in `ELEMENTS`, `unfound` (nothing makes it) and `nocard` (the agent's word for "its cards come at stage 4": no GROUND energy card can exist until then, as WATER's could not before its stage 4). Its colour (`#b9925e`, a dusty tan) and icon (a cracked mound) are the agent's, provisional, not yet seen by the owner. A ninth ward was not added: it comes with the cards.
- **Stage 2 built, the three forms** (2026-12-12, the same branch, not stamped; `GROUND-LINE.md` §5.2): the forms `dustjaw`, `adobe` and `dustfeeler` (`js/evolution.js`), their approved models in the 3D view, their 2D sheets, and their everyday attacks as the owner answered them: DUSTJAW's bite Piercing, ADOBE's gravel Elemental erupting under the enemy, DUST FEELER's small rubble blast Projectile, each slowing a quarter of the time. They can be had only in the test chamber (GROUND is not found and has no card).
- **The agent's at stage 2, provisional, for the owner:** the attacks' names BITE, GRAVEL and RUBBLE BLAST (place-holders); every number (0.55 × attack for the bite, as the other Brawlers' main hits; 0.45 × for the blast, as the other Technicians'; the Mages' shot at 0.5 × for the gravel; the slow a quarter of the time for 2 seconds at 0.6 speed, the game's own slow); the attacks' looks (dust, chips of dry earth, a crack along the floor), which the owner has not seen moving; how each body moves at rest and when it attacks; the 2D sheets' frames.
- **Not decided at stage 2, so not built in it: the species tags** *(picked since: the bullet after the next two)*. A form's tag (Spine-legged, Mollusk, Elemental, Drone, Jelly) says which damage types it is weak to and resists, and tilts its stats. The three have none: each takes every damage type plainly and its stats do not tilt. The owner's pick, one creature at a time (`OPEN-QUESTIONS.md`).
- **The exception in code:** `DMG_NO_TYPE = { ground: ["slashing", "crushing"] }` (`js/damage.js`) records the owner's choice that GROUND has neither; only the balance page and a test read it.
- **Two readings the build exposed, for the owner:** DUST FEELER's blast reaches the next hex only (the option the owner picked said "a short distance away": a longer reach is a new number, not invented); ADOBE's gravel rides the Mages' shot, so a wall or cover between it and its target stops it (should it pass under them, being underground?).
- **The species picked, and DUST FEELER's reach** (the owner, 2026-12-12, by question box with stage 2's report, each question and option naming its creature; `GROUND-LINE.md` §5.3): **"DUSTJAW: Mollusk"** (weak to Slashing and Piercing, resists Crushing and Earthquake), **"ADOBE: Elemental"** (weak to Earthquake and Projectile, resists Slashing and Piercing), **"DUST FEELER: Spine-legged"** (weak to Crushing and Earthquake, resists Slashing and Piercing); the blast's reach **"DUST FEELER: next hex only"** (as built; 2 hexes and 3 hexes passed over). Alternatives offered for each creature: four of the five species (the fifth to be typed). The agent's: its leanings were these three species, marked as recommended, and 2 hexes for the reach, which the owner did not take. Built the same day: three entries in `js/cards.js` `EQUIP_FORM_SUBCLASS`; the leans and level-20 numbers follow from the game's rules (DUSTJAW and DUST FEELER 20 ATK, 16 SP.ATK; ADOBE 14, 22).
- **Stage 3's first answers** (the owner, 2026-12-12, by question box, each question and option naming its creature; `GROUND-LINE.md` §3.5): **"DUSTJAW: a row of 3 hexes"**: its attack from under strikes every enemy on the 3 hexes in a row in front of it, the way it is aimed; each takes 60% of its bite (the second attacks' share) as Earthquake and may be slowed; nobody is moved. Passed over: one enemy and the six hexes touching it (the Sinkhole's shape); every enemy within 2 hexes of it. **"ADOBE: enemies step off if they can"**: an enemy in the shadow of ADOBE's boulder walks off on its turn when it has a free hex; the boulder defeats those that cannot move. Passed over: enemies ignore the shadow; half of them notice.
- **Stage 3 built, DUSTJAW's part** (2026-12-12, the same branch, not stamped; `GROUND-LINE.md` §5.4): its second attack, its ability and its Ultimate as the owner answered them, under the place-holder names FROM UNDER, ANCHORED and SINKHOLE. **The agent's readings, each put to the owner:** (1) the two attacks are cards of the card battles only, as the Technicians' new Secondaries are (in a fight in real time DUSTJAW has its bite alone); its ability works everywhere; (2) ANCHORED refuses what others do to it (a push, a pull, a knock), not its own MOVE or its own cards' steps; (3) the Sinkhole's hold is rolled at 25% an enemy, by the owner's rule of 2026-12-06 for an Ultimate's own effects ("Primary 15%, Ultimate 25%", "Same basic chance as all"), with a switch that makes it certain: ADOBE's boulder counts on enemies being held, so the owner decides; (4) "dragged into the hole" moves nobody (the hole's middle is the enemy picked); (5) the Sinkhole's damage is Elemental, as every Ultimate's (Earthquake is the other choice). **The agent's numbers, provisional:** FROM UNDER 2 energy, recharge 2 turns, its slow 15% for 1 turn; SINKHOLE 8 energy, 6 hexes of reach, 2 × its power. **Alternatives not taken:** FROM UNDER as one of the "spread" Secondaries (those move creatures and carry no status; the owner's words for DUSTJAW are "may slow" and nobody moved); building the two attacks for the fights in real time too (a second build for a way of fighting players no longer get; to do if the owner asks).
- **DUSTJAW's report answered: four changes, and its second pass** (the owner, 2026-12-12, by question box with the pictures of the first build, each question and option naming DUSTJAW; `GROUND-LINE.md` §3.5, §5.4). **"DUSTJAW: holds every time"**: every enemy in the Sinkhole is ROOTED for a turn, no roll. *An exception the owner chose, asked with the rule named, to "Primary 15%, Ultimate 25%" (2026-12-06); that rule stands for every other Ultimate.* **"DUSTJAW: Earthquake"**: the Sinkhole's damage type (every other Ultimate's is Elemental); by the game's rule for a follower's attack half of it is Earthquake and half GROUND's element. **"Sink enemies dust jaw is the teeth under them"** (typed): the enemies sink into the pit; the agent's reading, put to the owner with pictures: the pit is DUSTJAW's mouth, its teeth rising out of the rim and snapping shut round them, and DUSTJAW itself is under the ground while the pit holds an enemy in a card battle. **"DUSTJAW: real-time fights too"** (the option: "Roughly twice the work and credit for DUSTJAW, and the same again for each later creature"): its second attack and Ultimate work in fights in real time as well; ADOBE's and DUST FEELER's are owed there too. *This supersedes readings (1), (3) and (5) of the first build, above.* **The agent's readings in the second pass, each put to the owner:** ROOTED in real time is: it cannot walk, no push and no pull moves it, it still attacks, for 2 s (a turn's time); in real time the row is 3 tiles long and a hex wide and the hole takes in the enemies within 1.2 tiles of the one picked; FROM UNDER's slow there is its bite's own (25%). **Alternatives not taken:** a wholly Earthquake blow with no elemental half (it would be a new rule for one attack; the game splits every follower's attack); the enemies moved onto the hole's middle hex (it is taken by the enemy picked).
- **ADOBE, before its build** (the owner, 2026-12-12, by question box, each question and option naming ADOBE; `GROUND-LINE.md` §3.5): **"ADOBE: it passes under them"** (its gravel is not stopped by walls or cover: the only Mage's shot that is not); **"ADOBE: enemies only"** (the boulder's ring of Earthquake damage does not hurt your own side; its landing hex still defeats anything on it); **"ADOBE: the game places it"** (its fort wall rises halfway between your followers and the enemies, not aimed). *Built since: "Stage 3 built, ADOBE's part", the bullet after the next.*
- **The cubes out of the fight, the robots at the side** (the owner, 2026-12-12, typed in place of an option when asked about the cube under ADOBE's boulder): "Cubes should be out of the fight they should roll. Robots should be on the sidelines may be visible, but not interfere." A direction for every battle; recorded in `BATTLE-STAGE.md` §5 with its open questions. Not built; not part of the creature work. For ADOBE meanwhile, the agent's reading: the boulder never hurts the cube.
- **Stage 3 built, ADOBE's part** (2026-12-12, the same branch over main's `2026-11-17kd`, not stamped; `GROUND-LINE.md` §5.5): its gravel under walls and cover, its second attack, its ability and its Ultimate as the owner answered them, under the place-holder names BOULDER, BRICK ARMOUR and FORT, in card battles and in fights in real time from the start. The boulder's hex is defeated outright (a boss too, one of yours too, never the cube), its ring of Earthquake hurts enemies only, enemies that can walk step off its shadow; BRICK ARMOUR takes ×0.7 off a physical hit's physical part on top of ADOBE's species row; the fort is a wall the game places across the room, nothing walking or attacking through it either way, until its health or its time runs out. **The agent's readings, each put to the owner:** (1) "End of next round": played in round N, it lands as round N + 2 begins; in real time 4 s after it is cast; (2) **BOULDER's own clock in a card battle:** it never charges as a Mage's cards do (charged, it would land later than "End of next round"); it recharges 2 turns instead, so one boulder falls at a time; (3) a wall a card raises and MURK still stop the gravel, and in real time it is still aimed by sight; (4) in real time your own followers walk off the shadow by themselves; (5) where the fort stands when the two sides are mixed up (square to the line from ADOBE to its nearest enemy); (6) every number (`GROUND-LINE.md` §5.5's table: 7 hexes, the ring 60% of its basic hit, 2 and 8 energy, ×0.7, 12 health a hex and 3 turns as GLACIER WALL's). The robots' side: BRICK ARMOUR is a robot's ADOBE's too; it plays neither card; a robot's form steps off a shadow except in a turn its robot plays an ACTION card for it (`FACILITY-CIRCUIT.md` §4).
- **ADOBE's report** (the owner, 2026-12-12, by question box with the picture sheet; `GROUND-LINE.md` §3.5): **"ADOBE: own timing (Recommended)"** (reading 2 above approved: BOULDER never charges in a card battle, it recharges 2 turns); **"ADOBE: both look right"** (the boulder with its crater and the brick fort, its winding in a card battle included); **"ADOBE: yours walk off (Recommended)"** (reading 4 approved). Next, **"DUST FEELER: interview (Recommended)"**: a few short questions on DUST FEELER before its build.
- **DUST FEELER, before its build** (the owner, 2026-12-12, by question box, each question and option naming DUST FEELER; `GROUND-LINE.md` §3.5): **"DUST FEELER: from itself"** (the tunnel's near end under DUST FEELER, its far end where the card is dropped, up to 6 hexes: the agent's 6), **"DUST FEELER: the whole move"** (a trip is a follower's whole MOVE), **"DUST FEELER: ×0.7, not next"** (BURIED: ×0.7 on a hit from a striker not next to it), **"DUST FEELER: yes, under walls"**, **"DUST FEELER: any hex, 3 turns"** (the network), **"DUST FEELER: 2 turns"** (the tunnel open 2 turns).
- **Stage 3 built, DUST FEELER's part** (2026-12-12, the same branch over main's `2026-11-17kd`, not stamped; `GROUND-LINE.md` §5.6): TUNNEL (no damage; dug from its hex to a hex within 6, under walls; open 2 turns; only your followers go through, a trip is a whole MOVE, in from an end's hex or one touching it), BURIED (×0.7 on the whole hit from a striker not next to it, either side, everywhere) and TUNNEL NETWORK (3 turns: a MOVE of yours can come up on any free hex), place-holder names, in card battles and in fights in real time. The agent's readings, to confirm: the doorway, the near end staying where it was dug, the tunnel charging by class (2 turns) where energy is not in the hand, and every real-time rule (`GROUND-LINE.md` §6 item 11). The robots: BURIED is a robot's DUST FEELER's too; it plays neither card and no robot's form uses a tunnel (`FACILITY-CIRCUIT.md` §4).
- **DUST FEELER's report** (the owner, 2026-12-12, by question box with the picture sheet; `GROUND-LINE.md` §3.5): **"DUST FEELER: open at once (Recommended)"** (the tunnel never charges in a card battle; it recharges 2 turns, as ADOBE's boulder); **"DUST FEELER: touching is fine (Recommended)"** (the doorway approved); **"DUST FEELER: looks right"**. Next, **"DUST FEELER's map ability (Recommended)"**: an interview on "Feels what is hidden", then its build.
- **DUST FEELER's map ability** (the owner, 2026-12-12, by question box, each question and option naming DUST FEELER; `GROUND-LINE.md` §3.5): it feels **buried things** only (not secret ways or robots), within **6 hexes** (the agent's number, approved), **always on and free**, its **feelers point** and the hex glows; each spot holds **energy cards**, **DUST FEELER digs it** when you tap the hex, **a few placed by hand** (shown to the owner before building), **once only** per save; one spot each in the Crystal Chamber, the Server Room, the Lounge along the Main Hallway and the Underground, holding energy cards of a random element found ("DUST FEELER: random element"). Not built; a new kind of find, and a new thing a save keeps.
- **Built, DUST FEELER's map ability** (2026-12-12, the same branch, not stamped; `GROUND-LINE.md` §5.7): four buried spots (the agent's tiles in the owner's four areas), felt within 6 tiles out of a battle, the hex glowing and DUST FEELER facing it, dug by a tap for 1 or 2 energy cards (the agent's) of a random found element, once only, kept in the save (`caches`).
- **DUST FEELER's buried spots: no glow** (the owner, 2026-12-12, on the picture: "No, don't indicate any buried items", then "DUST FEELER: no glow, keep feelers"): the glowing hex taken out; the feelers turning to the spot are the only sign. Next: **"GROUND: stage 4"**.
- An exception the owner chose: GROUND has no Slashing and no Crushing attack (asked with the gap and the rule named, DUSTJAW's attack from underneath: "Earthquake"). The rule (2026-11-13: every element has Slashing, Piercing, Crushing and Elemental) stands for the others.
- A new kind of rule, flagged: ADOBE's boulder defeats outright whatever is on its tile, bosses and the player's own followers included; its checks as answered are the warning (it lands at the end of the next round) and the danger to one's own side. Its cost and the enemy side's handling of a marked tile are open (`FACILITY-CIRCUIT.md` §4 when built).
- The agent's in the interviews: every option's wording; the labels ROOTED, SINKHOLE, BRICK ARMOUR, BURIED, TUNNEL, TUNNEL NETWORK (not picked as names; "Rooted" is a state's name in another branch's build); 3 turns for a tunnel (a number to test).
- Open: DUSTJAW's and DUST FEELER's redrawn looks, every name and number, stats, how they are got and met, GROUND's colour and icon (`GROUND-LINE.md` §6).
- Affected: `GROUND-LINE.md` (new), `OPEN-QUESTIONS.md`, `CONVERSION.md` §14, `COMBAT.md` §11 and §7.4, the map in `DEVELOPMENT-FRAMEWORK.md`; `../design/evolutions/ground/` (the three sketches, the draft models, the picture script, the sheets, stage 2's picture from the game). Code, stages 1 and 2: `js/elements.js`, `js/evolution.js`, `js/damage.js`, `js/combat.js`, `js/npc.js`, `js/game.js`, `js/unitinfo.js`, `js/testchamber.js`, `view3d/attacks_ground.js`, `view3d/attacks.js`, `tools/view3d.js`, `tools/balance.js`, `design/evolutions/forms44.js`, `design/evolutions/bake.js`, `img/evo/`.
- 2026-12-13, stage 5 (the owner: "Go for it"; by question box naming GROUND or its robot; `GROUND-LINE.md` §3.5): a player first gets GROUND by **beating its robot** for a GROUND egg; once had, GROUND counts as found and **packs deal its energy card and RUBBLE GUARD**, the shop sells them; the robot is **a new challenger, named "Brak"** (the owner's), **in the Underground** near DUST FEELER's buried spot, sending **DUSTJAW, ADOBE and DUST FEELER**, its style **quake** (slow all your followers first, then sinkhole them while bunched). Its level is the agent's, a little above the Ice Carrier's 6. **Built on the branch the same day** (`GROUND-LINE.md` §5.9): level 7, its lines, colour, deck and QUAKE's rules the agent's, provisional; GROUND found for its cards once a save has had it (`hadFound`); the first robot Ultimate (SINKHOLE on your followers). **On main as build `2026-11-17kn`** (the owner: "Merge"). **Approved after, by question box** (2026-12-13): the Carrier body, level 7, its lines, its light tan, its deck, SINKHOLE at 2 or more bunched (`GROUND-LINE.md` §3.5).
- 2026-12-12, stage 4's report: the quick drafts approved ("GROUND: looks right"), the ward's name kept ("GROUND: keep RUBBLE GUARD"), and **"GROUND: Merge"**: stages 1 to 4 on main as build `2026-11-17kk`.
- 2026-12-12, stage 4 (the owner, by question box naming GROUND): the energy gem a clod of cracked dirt; the rest of the card's look quick drafts to approve; a GROUND ward by the wards' rule; the robots wait for stage 5. Built on the branch (`GROUND-LINE.md` §5.8).
- Status: Designed in part. Stages 1 and 2 of five, the three species tags, and stage 3 for all three (DUSTJAW's, ADOBE's and DUST FEELER's parts, DUST FEELER's map ability too), and stage 4 (its energy card, its ward RUBBLE GUARD and its card look, quick drafts) implemented on the branch `claude/element-chart` (main's `2026-11-17kd` merged in, 2026-12-12) and checked by the named tests (`GROUND-LINE.md` §5.1 to §5.7); not playtested, not seen on an iPad, nothing on main.

## DECISION: The element chart: every pair picked by the owner, each element beating three; MAGNETIC is GROUND (2026-12-11, recorded on branch `claude/element-chart`; built in `2026-11-17jn`)
- Context: the wheel of twelve (2026-12-07, build `2026-11-17jh`) gave pairs the owner did not hold with ("Toxic beats electric is whack", "Ground shouldn't beat Bloom", "Ice shouldn't beat metal"), and nine more drafts (two rings, links between a base and its conversion, exceptions) stayed tangled. The owner: "Figure this out, remove all requirements I had and just interview me about a clean solution to this".
- Decision (the owner's, by interview): what matters most is that "Every matchup makes sense"; all twelve elements settled now; "No fixed rule" between an element and what it converts into; MAGNETIC is GROUND ("we're not doing magnetic, it's now ground type"; electric converts into it); and each element's three, picked element by element (the table: `COMBAT.md` §11). ICE weak to five and CORE to one: "Keep as is".
- Alternatives the owner passed over: one simple loop (one strength, one weakness each); a perfectly even chart (two and two, the wheel as it was); two rings tidied; settling only the elements in the game; a converted element always beating its base, or the reverse; easing ICE (dropping LIGHT beats ICE, or METAL beating CORE in place of ICE); BLOOM also beating ELECTRIC or CORE until its own three can be met.
- Known gap, the owner's answer: BLOOM beats none of the elements found today (WATER is got only by its code; ROCK and GROUND are not built). "We should add all the creatures up to ground this week", "No light yet": which creatures, and their designs, are open (`OPEN-QUESTIONS.md`).
- The agent's: the wording of the reasons offered with each option; the ×1.75 and ×0.7 are the game's own, unchanged.
- Supersedes: the wheel of twelve's order and pairs (`COMBAT.md` §11.2; this log, 2026-12-07). The Elemental body's rows of that build stand.
- Affected: `js/elements.js`, `js/infodex.js`, `game.html`, `bible.html`, `tests/damage.js`, `tests/infodex.js`, `tests/index.js`, `tests/conversion.js`; `COMBAT.md` §11, `CONVERSION.md`, `DEALT-CARDS.md`, `WATER-LINE.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md`.
- Follow-up the same day (the owner's): the creatures to add are GROUND's, ROCK's and METAL's ("Ground, Rock and Metal"; LIGHT later, "No light yet"; WATER stays got by its code); the STATIC ORB is METAL's Brawler ("Metal"), not GROUND's. Nothing of them is designed yet (`OPEN-QUESTIONS.md`).
- Status: Implemented and verified by the named tests; not playtested.

## DECISION: The wards kept; the Dec 9–10 set's open questions answered (2026-12-11, recorded on branch `claude/zen-cerf-3m8mq5` over main's `2026-11-17jv`)
- **Context:** the owner: "Interview me". Asked in question boxes, round by round.
- **The wards** (`WARD-CARDS.md` §6): the names, Refined and the symbol kept; the Circuit prize on the first win only; the robots wear no wards yet.
- **The Dec 9–10 set** (`CARD-SET-3-VETTING.md` §8): BACKLASH "this round or the last" kept; UPHEAVAL's weaker hit is POISONED; the class cards follow the class-card rule; DEAD MAN'S SWITCH a card of the deck at 0 energy and 3 Instinct, it and FINAL DRAIN armed until the follower's next turn, no boss exception; HANDOFF one step ("I don't like extra steps": on an attack, the nearest ally beside the target adds its basic hit, free); RAW POWER ×1.5; AMPED +25% on 3 basics; HONED EDGE ×1.5 on Slashing; ON A ROLL +25% a knockout; FOR THE FALLEN +25% a fallen follower; SWELL its basic hit to each beside; TREMOR STEP 2 hexes, SLOWED 2, FAST 1; SEED MINE HOLD THE LINE's shield and the basic hit to each beside when it breaks; SPIKED PLATING 25% of every close hit back; OVERCLOCK one electric card; found as BACKLASH is.
- **Alternatives not taken:** HANDOFF cut or kept two-step; UPHEAVAL a word of its own; the class cards at their plain cost; DEAD MAN'S SWITCH a real trick card got at a junction.
- **Next:** the owner: "Record, then build some" (the cards that do not wait for GROUND or WATER).
- **Status:** Decided; building.

## DECISION: The Dec 9–10 set's first part built (2026-12-11, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17jx`)
- Context: the owner's answers of the second interview (`CARD-SET-3-VETTING.md` §8), then "Record, then build some".
- Built as answered: RAW POWER, HONED EDGE, AFFINITY, AMPED, HANDOFF (MODIFY); ON A ROLL, DEAD MAN'S SWITCH (ACTION; the latter 0 energy and 3 Instinct); OVERCLOCK, BLAST SHIELD, FOR THE FALLEN (TEAM); SPIKED PLATING (a Refined equip card). Found as BACKLASH is.
- The agent's readings, provisional: AMPED's three basics counting the attack it is on; OVERCLOCK as 1 hex farther; BLAST SHIELD's spread hit a Secondary or earthquake blow; SPIKED PLATING's close hit a blow from beside, 25% of it as landed; no element for RAW POWER, HONED EDGE and SPIKED PLATING; the symbols borrowed.
- Not built: FINAL DRAIN, TRANSPOSE, WARP STEP, SEED MINE, DOUBLE WIDE, PURSUIT (questions in `OPEN-QUESTIONS.md` §2-set3, or larger work); UPHEAVAL, TREMOR STEP, SWELL (wait for GROUND and WATER).
- The robots: a gap (`FACILITY-CIRCUIT.md` §4, stage RI).
- Affected: `js/cardbattle.js`, `js/helpers.js`, `js/cards.js`, `js/cardicons.js`, `js/decks.js`; tests `cardbattle`, `cardface`, `cards`, `packs`, `series2`, `classcards`, `playercards`; `CARD-SET-3-VETTING.md` §9, `TEAM-CARDS.md` §7, `OPEN-QUESTIONS.md` §2-set3, `FACILITY-CIRCUIT.md` §4.
- Status: Implemented and verified (named tests); not played by hand.

## DECISION: The removal's open questions answered: robots' forms give XP only, DEFEND THE CRYSTAL cut, Specimens, the Mutator's level and three of its cards removed, the turrets and alarms removed, the market by form, the test chamber's enemies robots' forms (2026-12-11, implemented on branch `claude/start-game-project-HSh7Z` over build `2026-11-17jw`; not stamped)
- Context: the nine questions `jw` (no bugs, no clones, no wild creatures) left for the owner (`OPEN-QUESTIONS.md`, "No bugs, no clones, no wild creatures").
- Decision (the owner, 2026-12-11): **"Shards and cards come from Circuit wins only"**, a robot's creatures giving XP and nothing else; **"Cut DEFEND THE CRYSTAL from the old tutorial"**, its reward paid at the step before and a save sitting on it moved to the next real step; the "Kylie" and "frommatt" codes give **"Nothing for now"**; **remove** the Specimens, the Mutator's level (it ran on DNA) and the serum hood's crafting, and the cards SPARK GENETICIST, SPLICER and CORE SHAPER, everywhere, a copy held paid back in shards at the SELL price, once (the Mutator stays a class); the test chamber's enemy picker **offers robots' creatures**, any form and level, by the Circuit's form-maker; the card market **rates by form**, a battle against a robot's creature counting against that form's rating, the "wild" players dropped; **"Remove the turrets and the alarms entirely"**; the moves and orders built for creatures work on robots' forms (FOCUS by their class, ROTTEN DECOY's lure, ABSOLUTE ZERO and CONSUME drawing them as they are pulled in); a follower's name saved.
- The agent's, provisional: the robot still rated beside its forms (the other side's mean, as yours is your forms and your class); the test chamber's three enemy places; the end screen's words after the tutorial ("YOU RESTORED POWER AND RAISED AN ARMY"); the turrets' sheet and model deleted with them (as the electrical domain's were); FORGEMASTER kept with nothing (open).
- Checked as asked: a real robot's form strikes only in its own turn of a card battle (nothing to fix).
- Supersedes: the `jw` bridge that let DEFEND THE CRYSTAL count down with nothing coming; `SPECIMENS.md` whole; `MUTATOR.md`'s level and the hood's CRAFT; the three cards in `UNIVERSAL-AND-PLAYER-CARDS.md` §9 Part 1c; `FACILITY.md`'s turrets and alarms (`2026-11-01h`, "Sturdy"; the hex floor had none since `2026-11-17hw`); `CARD-MARKET.md`'s wild kinds; `TEST-CHAMBER.md`'s open enemies; the jw changelog's "code left with nothing to act on".
- Affected: `OPEN-QUESTIONS.md`, `SPECIMENS.md`, `MUTATOR.md`, `TUTORIAL.md`, `TEST-CHAMBER.md`, `CARD-MARKET.md`, `FACILITY.md`, `UNIVERSAL-AND-PLAYER-CARDS.md`, `CODES.md`, `FACILITY-CIRCUIT.md`, `CHANGELOG.md`; the code and tests named there.
- Newly open: FORGEMASTER (its turrets gone); a Circuit win's own shards; the in-game index's stale "HOW A GAME GOES"; the Mutator's class words naming DNA.
- Status: Implemented; verified by named tests (`tests/nobugs.js`, `tests/circuit.js`, `tests/testchamber.js`, `tests/cardmarket.js`, `tests/crystalpower.js`, `tests/serum.js`, `tests/redeem.js`, `tests/mixtool.js`, `tests/view3d.js`, the full run: `CHANGELOG.md`); not played by hand.

## DECISION: The Technicians' Secondaries get 3D animations, reused and new (2026-12-11, branch `claude/friendly-thompson-w581x0`, build `2026-11-17jy`)
- Context: the owner, 2026-12-11: "The secondary have animations" (the eight new Secondaries of build `2026-11-17jq` showed only lit hexes on the floor).
- Decision (the owner's, a question box): **"Reuse + new (Recommended)"**: BLADE ROLL plays the Hammer Slug's old roll, THERMAL VENT plays MAGMA VENT's vent; the other six get simple new 3D effects (TOXIC THREAD a goo blob flying, ION ORB a glowing orb, GLACIER WALL an ice wall rising, PHASE FIELD a purple shimmer, TAPROOT roots, MURK a dark cloud), built and shown in pictures.
- The agent's, provisional (`EFFECTS.md` §3c): every shape, colour, size and timing of the six new looks; a look held while its zone lasts and faded over 24 frames as it ends; MURK built from the flux line's cartoon clouds; the roll's ball moving alone (the Slug already at its end, hidden while it rolls).
- Affected: `EFFECTS.md` §3c, `TECHNICIAN-SECONDARIES.md` §7, `FACILITY-CIRCUIT.md` §4; `js/techsecond.js`, `js/cardshapes.js`, `js/evolution.js`, `view3d/attacks_tech.js` (new), `view3d/attacks.js`, `view3d/attacks_flux.js`, `tools/view3d.js`; `tests/techsecond.js`, `tests/view3d.js`.
- Status: Implemented and verified (named tests, pictures in the showcase) in build `2026-11-17jy`; the looks not yet approved by the owner; not seen on an iPad.

## DECISION: The players' game switched to the hexagon floor, now, for every address (2026-12-12, branch `claude/start-game-project-HSh7Z` over build `2026-11-17jz`; not stamped)
- Context: the owner logged on to the website and found the old facility layout: "I wanted to update to the new hex floor layout. I noticed that you changed the hex floor design, but not the architecture." The checklist was `HEXAGON-SWITCH-PLAN.md` (decided in part 2026-12-11).
- Decision (the owner, 2026-12-12): **"Switch now."** This **supersedes** two of the 2026-12-11 answers, "Build the eggs first" (item 5) and the robots "Before the switch" (section f): the Carriers' eggs and the robots' full rules come after, on the live game. The rest of 2026-12-11 holds and is built: every address gets the floor (the players' 3D game, `?engine=2d`, the plain address off the web, `?attract`); the old opening retired (the blackout tutorial, the relays, the junction repair; the Circuit's tutorial is the opening; its code taken out later); a new game has no class; old saves keep followers, cards and class.
- Also decided 2026-12-12: a loaded game starts where it was saved if that spot is on the map, else in the Main Hallway (replacing `hexFloorStart`'s always-Main-Hallway); the floor is powered from the start and the MAIN POWER JUNCTION is decoration for now; the healing bay always works, with no power (`OPEN-QUESTIONS.md`); no Side Quest upstairs until his recruit scene is built; the names and leftovers pointing at removed rooms fixed; the Carriers go live as they are, their gaps kept in `FACILITY-CIRCUIT.md` §4 RI, no battle rule changed.
- The agent's, provisional: `?hexfloor=off`, the old floor, a way back for testing; the room tag naming the floor's areas (the Warehouse's as the Card Shop); the Mutator's coat put on by walking into the Experiment Lab's bay (Teleport Room 1, the trail's start, is gone); the class rows' rooms and two class lines naming the Armory and the Experiment Lab; the old charging station left only on the old floor; the tests' own default game (`?tutorial=skip`: the floor, three followers, the opening passed).
- Affected: `HEXAGON-SWITCH-PLAN.md`, `FACILITY.md`, `TUTORIAL.md`, `VIEW-3D.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md`, `../AGENTS.md`; `js/config.js`, `js/facilitymap.js`, `js/facilityplay.js`, `js/facilitysave.js`, `js/facilitygrow.js`, `js/facilitynet.js`, `js/sidequest.js`, `js/classes.js`, `js/playergear.js`, `tools/hexfloor.js`; the tests named in `CHANGELOG.md`.
- Status: Implemented; verified by the named tests and the full run (`CHANGELOG.md`); not seen on an iPad, not played by hand.

## DECISION: The robots play cards (2026-12-12, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17kb`)
- Context: asked what FINAL DRAIN should take while a robot's forms hold no energy, the owner: "I'm tired of hearing the robot doesn't do something. Create Robot cards battles with all instincts and class cards just no class users now."
- Decision: stage RI of `FACILITY-CIRCUIT.md` §4 built in part: a robot's deck, hand, energy, Instinct, tactic cards, class cards (by the class-card rule) and TEAM cards, by its style (§2.8).
- The agent's reading: "no class users" means a robot has no class of its own, so the Challengers' own options (§2.11) are not given; its forms' class cards are.
- The agent's, provisional: the two decks; how each style chooses; the Instinct picks' order; HOLD THE LINE played whenever it is paid for.
- Next: its forms' Secondaries and Ultimates (R4), paid with its energy; FINAL DRAIN can then drain a robot side's energy (recorded, not built).
- Affected: `js/circuitcards.js` (new), `js/cardbattle.js`, `game.html`; `tests/cardbattle.js`; `FACILITY-CIRCUIT.md` §4, `CARD-SET-3-VETTING.md` §10, `OPEN-QUESTIONS.md`.
- Status: Implemented and verified (named tests); not played by hand.

## DECISION: No Ultimate meter on the squad cards where an Ultimate is paid in energy (2026-12-12, branch `claude/friendly-thompson-w581x0`, build `2026-11-17kc`)
- Context: the owner, 2026-12-12: "Need to remove the ultimate at the bottom on the roster menu thing that doesn't charge idly anymore." In the players' game an Ultimate is a card paid in energy (`INSTINCT-BATTLES.md`, rule 7), but each squad card in the Command Center still showed ULT and a charge, and a tab still rose on the field's strip when the charge was full.
- Decision: in the card battles with energy (`CARD_BATTLE.energy`) neither the meter nor the tab shows, on any squad card; the INFO card says to play its ULTIMATE card, with no CHARGE. `?instinct=off` and `?engine=2d`, where the charge still fires an Ultimate, keep both.
- The agent's reading, provisional: both the roster menu's meter and the field strip's tab are "the ultimate ... that doesn't charge idly"; the rule is "where energy pays for it", not "only in a battle". The charge itself is not touched (no rule changed).
- Affected: `js/party.js` (`partyUltShown`), `js/unitinfo.js`; `tests/secondattacks.js`; `UI-STYLE.md`, `FACILITY-CIRCUIT.md` §4.
- Status: Implemented and verified (named tests, before-and-after pictures); not seen on an iPad.

## DECISION: The card battles draw the 2D battle's text and health bars (2026-12-12, branch `claude/friendly-thompson-w581x0`, build `2026-11-17kf`)
- Context: the owner, 2026-12-12, of a picture of the 2D game's fight (ROOTED in the pixel face, numbers in their damage faces, WEAK! on the floor, a bar on the floor with the level): "I want this in the players game", "It's the text and health bars" ("Text"). The players' card battles drew a floating callout bar and their own words (`CARD-BATTLES.md` §2.50, §2.51).
- Decision: in the card battles each enemy's health is the 2D battle's bar on the floor in front of it (LV, element tag); a hit's number is in its damage face and glides into the bar; WEAK! and STUNNED lie on the floor; statuses in the pixel face. Supersedes §2.50 and the look of §2.51 (the number still lands in the bar before the bar is cut).
- The agent's, provisional: the distances and sizes; the old look kept behind `CARD_BATTLE.look = "callout"`.
- Affected: `js/cardbattle.js`, `js/battleview.js` (`battleFloorBar`, `battleFloorText` shared, the 2D look unchanged); `tests/cardbattle.js`; `CARD-BATTLES.md` §2.93, `FACILITY-CIRCUIT.md` §4.
- Status: Implemented and verified (named tests, pictures from a real browser); not seen on an iPad.

## DECISION: The Command Center's creature in view: every stat on its card, its INFO on its name (2026-12-12, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17kd`)
- **Context:** the owner, 2026-12-12: "You can no longer select the attack, and all the stats need to be consolidated into the middle section. No longer on the right side. The subclass needs to be only depicted on the icon roster image, and the reroll needs to go away. The info can go in the box that says electroskink or the follower's name [...], and the play style right under that needs to be the team position. And you can select A, B, or C for that follower within your formations."
- **Decided:** on the carousel, no ATTACK picker, no RE-ROLL, no SUBCLASS row and no stat list in the settings column; every base stat on the card in the middle; INFO by a tap on the name (asked: "Tap the name"); PLAY STYLE kept in the game, to stand under the team position (asked: "Keep, move lower").
- **Open:** the team position, A, B or C within the formations: what the letters stand for was asked and not answered (`OPEN-QUESTIONS.md`).
- **Docs:** `UI-STYLE.md` (the roster), `CHANGELOG.md`.

## DECISION: Team positions A, B and C in each formation (2026-12-12, branch `claude/zen-cerf-3m8mq5`, build `2026-11-17ke`)
- **Context:** the owner, 2026-12-12: "the play style right under that needs to be the team position. And you can select A, B, or C for that follower within your formations"; asked what A, B and C are: "You choose which position he is in the formation a b or c."
- **Decided:** three spots per formation, lettered hexes of its grid; a squad member's TEAM POSITION picked at the top of the Command Center's settings column, PLAY STYLE under it.
- **The agent's, provisional:** where the spots start (A front middle, B and C a column back); a pick onto a taken spot trades places (or moves the one there to a free spot); a drag onto an empty hex carries the letter.
- **Docs:** `FACILITY-CIRCUIT.md` §0 (THE TEAM POSITIONS), `UI-STYLE.md`, `CHANGELOG.md`.

## DECISION: The Carriers' eggs answered; no evolving till the Crystal's beat; the Carriers off the healing bay; the scripted lessons built (2026-12-12, branch `claude/start-game-project-HSh7Z` over build `2026-11-17kh`; not stamped)
- **Context:** the Carriers' eggs built earlier the same day with ten draft lines and open questions (`FACILITY-CIRCUIT.md` §0, `OPEN-QUESTIONS.md`); the healing bay moved into the Experiment Lab, where the Ice Carrier strolls.
- **Decided (the owner, 2026-12-12):** **line 1** at the pick "Keep all 3 sentences" ("It picked you. Good instinct. But nobody walks onto my stage in their first form."); **line 2** keep; **line 3** (the Crystal after the fire egg) **cut**, the quest box points the way; **lines 4, 5, 6 and 7** keep; **lines 8 and 9** already approved; **line 10** (the refusing Crystal) **cut**; lines 1, 2, 4, 5, 6 and 7 **approved word for word**. **Early evolving: "Hold until the beat"**: during the Circuit's tutorial no follower can be evolved by any card or way until the Crystal's evolve beat after battle 2, with a short reason where the player would try (the words the agent's). **The mid-fight evolve: "Keep as built"** (round 2, the first egg standing, its share of health kept): approved. **The healing bay:** keep the Carriers, and any robot, from stopping or standing on its seven hexes. **Next: "Scripted lessons"**: the lessons inside both Carrier matches, as decided in §0 (the five-turn lesson split across both, 2026-12-06), the approved lines word for word where they still fit, any changed or added line the agent's draft for vetting; losing as the approved beats say; the robot's scripted moves as needed.
- **Built** (`FACILITY-CIRCUIT.md` §0 "Built: the hold on evolving", "Built: the scripted lessons", §4 RI): all of the above. **The approved lines of the five-turn lesson could not be found** (not in the documents, the repository's history or the Notion workspace), so every lesson line is the agent's draft (L1 to L11). The approved beat "you cannot lose it" built for both matches (the agent's reading).
- **The agent's, provisional:** the lesson lines, buttons, hints and readouts; one lesson a round, a card refused while the named one can be played; COUNTER free while lent, by round 4 at the latest; ELEMENTAL SURGE kept for the big hit; Instinct topped up after COUNTER; the robot's calm in battle 1 and its last egg kept up; every follower kept at 1 health, the pause once a follower a match; the hold's words.
- **Status:** Implemented and verified by `tests/circuittutorial.js` and `tests/healbay.js`; seen in a real browser at 1024×768; not on an iPad; not playtested. Open: `OPEN-QUESTIONS.md`, "The scripted lessons in the Carrier matches".
- **Answered later the same day (the owner, 2026-12-12, the lesson lines one by one; build `2026-11-17ki` stamped, the trim not stamped):** **L1** changed ("my floor is hexes" cut) and **L3** given an addition (the energy card goes on its own at the turn's end), both approved; **L2, L4** "Keep"; **L5, L6 and L10** **"Keep"**: approved. **L7, the freeze with the lent COUNTER: "Cut the freeze"**: no freeze and no lent COUNTER at all; with it went the Carrier keeping its ELEMENTAL SURGE for the big hit, the round-4 fallback, TAKE COUNTER, FROZEN · TAP ... and COUNTER RETURNED ;). **L8** (COUNTER taken back) **"Cut"**, with the freeze. **L9, Instinct's choice: "We're rewriting instincts effect on hand size"**: Instinct is being reworked, so its step is out of the scripted lesson for now (no top-up, no line; a choice earned in play is the game's own); **waits on the Instinct rewrite**. **L11, the coaching at 1 health: "Cut"**, meaning **"No pause; the follower just can't fall"**: the safety stays (no follower of yours below 1 health in either tutorial match), the pause, GOT IT and the line go. **The Carrier's readouts that announced the removed steps** (WHIRR · FULL POWER, BEEP?, ...BEEP?) removed; the others kept.
  - **Battle 2 now teaches** planning a turn (L6) and shows the Carrier's egg evolving (approved, as built), then the finish (L10) **the round after the egg evolved, by round 4 at the latest** (the agent's, provisional: what releases the finish once the freeze was cut). The robot's last egg is still kept up till then, so the evolve is always seen.
  - **Superseded:** the freeze, the lent COUNTER and its return, the big hit's script, Instinct's top-up and line, the Crystal's pause and coaching (all built and stamped in `2026-11-17ki`, then taken out). **Docs/code:** `FACILITY-CIRCUIT.md` §0 and §4 RI, `TUTORIAL.md`, `OPEN-QUESTIONS.md`, `CHANGELOG.md` (`2026-11-17ki`); `js/circuittutorial.js`, `js/cardbattle.js`, `js/circuitcards.js`; `tests/circuittutorial.js`.

## DECISION: The clay style, and the player as its first sheet (2026-12-18, branch `claude/element-chart` after build `2026-11-17kn`)
- Context: the owner pasted a character-design brief (Play-Doh clay, CRT screen robot features, water-and-glass accessories, a five-part production spec) and was interviewed by question boxes.
- Decision (the owner's): "It's the player character"; "Player: the cube, in clay"; "Player: beige all over"; "Player: glass screen"; "Player: today's two green dashes"; "Player: quiet and curious"; "Style rules, then the player"; "Player: design sheet only"; and for every follower: "The idea is to have all the followers have this Play-Doh style and it's going to incorporate other accessories that could be seen as realistic, such as glass and plastic crystals and water".
- Then (the owner, the same day): "I like him to have a little bit more of a body under the monitor part. No new features, just a solid flat like base part that has no grooves and isn't a separate section of the body. It's all one piece"; "Player base: sheet only"; "Player base: about a third". The game's cube is unchanged.
- The agent's, proposed: every hex code, the metric scale (1 unit = 0.4 m), polycounts, map sizes, the skeleton, the face atlas, the export rules.
- Affected: `CLAY-STYLE.md` (new). No code.
- Then (the owner, 2026-12-18, of the fifth look, the tactile surface): "This is honestly correct. I mean, I would like it a little bit more abstract, but if you want to make it more streamlined and set it up a process for each of the different followers, I would okay this one." The fifth look is the player's approved look; the process for the followers is `CLAY-STYLE.md` §8 (`design/clay/clayify.js`, then an interview, touch-ups and approval for each follower); its rules for turning a model to clay are the agent's, proposed.
- Then DUSTJAW, the first follower (the owner, 2026-12-18): "DUSTJAW: keep pink-brown", "rubble: clay lumps", "most abstract", "mouth: dark clay"; "Longer and equal width all around"; "Skinnier and dirt more irregular"; "DUSTJAW: worm shorter"; "DUSTJAW: approved". The amounts are the agent's (`CLAY-STYLE.md` §8.1).
- Then ADOBE (the owner, 2026-12-18): "ADOBE: keep grey", "ADOBE light: amber glass", "Straighter, no marshmallow shoes one straight stack", "One structure, like Eiffel Tower of stone, thickkkkk"; "ADOBE: approved" on the first draft. Its clay shape differs from its game model (legs in place of its four blocks); the game is not changed (open: `OPEN-QUESTIONS.md`, "The clay style").
- Then DUST FEELER (the owner, 2026-12-18): "DUST FEELER: black clay", "fine bristles", its mounds "as drafted", "as drafted"; "DUST FEELER: approved", the tool's draft with no touch-ups. The GROUND line is all approved in clay.
- Then HYDRA STONE (the owner, 2026-12-18): "blue clay", "real bubbles", "plastic crystal", "most abstract"; blue bubbles half sunk in a white froth; the greyish lines removed; the limbs the body's colour; "one swirling starfish sort shape"; the froth resting above the body; "more like water or amoeba"; then "Sure". Its clay shape differs from its game model (`CLAY-STYLE.md` §8.1). With it: "I want to see them in game"; then "Clay: behind a switch (Recommended)", "Clay cube: yes, same switch", "Clay moves: still for now": the four and the cube drawn in clay in the game's 3D view only with `?clay` (`CLAY-STYLE.md` §9). Then the cube's second look (2026-12-18): "float higher", square-wave cables that "animate in that fashion", "the screen should be more convincing"; "Too squiggly [...] a slow creep and wider wavelengths"; "Shorter cables"; "Clay cube: approved"; "Make sure it floats high off the ground" (`CLAY-STYLE.md` §8.1).
- Status: Designed in part; the four approved followers and the cube implemented in the game behind `?clay` (2026-12-18, not stamped). Open: `OPEN-QUESTIONS.md`, "The clay style".


## 2026-12-07 · The PROCESSOR GENE (branch `claude/sharp-meitner-whvn59`, over build `2026-11-17jd`)
- The owner: "after you complete a little bit of the underground quests [...] you bring up some clean cards from the underground, but they're like discontinued [...] and you manage to beat a really high level battle in the circuit. You get 1 vial of processor gene, and that is what followers use to evolve past their first evolution."
- Decided: the beat above, and that a follower's evolution past its first needs a processor gene. Not designed: the clean cards, the battle, the second evolution and its forms (`OPEN-QUESTIONS.md` §2-gene).
- Affected: `FACILITY-CIRCUIT.md` §0 (The Underground), `STORY-PLAN.md` step 2.8. Status: **Decided, nothing built.**
- Added the same day: the win also gives **a key to go upstairs and play at the HIGH ROLLERS CLUB** (the owner: "You also get a key to go upstairs and play at the High Rollers Club"). Clean cards are legal upstairs; one vial in the story (the owner's answers). The club is not designed.
- Added the same day: **the High Rollers Club plays by normal rules, but GANGSTERS may play class cards mid-fight; you have to take it, then the fight is dirty and you may play your own class's cards to win, without being kicked out** (the owner's words in `FACILITY-CIRCUIT.md` §0). Not designed.
- Answered the same day: a class card played first at the club gets you **kicked out of the club**; the gangsters are **a mix of robots and cubes under one gang boss, who runs the club**.

## 2026-12-11 · The trick card FLOOD renamed FLUSH (branch `claude/sharp-meitner-whvn59`)
- The owner: "The flood card is calls flush". The Underground's dirty trick card (a follower sacrificed at the levee; the battlefield floods a turn after it is played) is **FLUSH**. Only the name changes; its rules stay as approved (`FACILITY-CIRCUIT.md` §0). Earlier entries keep the old name as history. Not built.
- Renamed in the living docs: `FACILITY-CIRCUIT.md`, `OPEN-QUESTIONS.md`, `SEWER-DUNGEON.md`, `STORY-AND-IDEAS.md`, `STORY-PLAN.md`. A few code comments and test labels (`js/facilityplay.js`, `tools/sewerdungeon.js`, `tests/underground.js`) still say "the FLOOD story"; they change with the card's build.

## 2026-12-11 · GRAFT's lab (branch `claude/sharp-meitner-whvn59`)
- The owner: "And graft has a lab in the sewers". GRAFT, The Underground's Mutator holder, has a lab of its own in the sewers. Where, what it does and when you can go there: open (`OPEN-QUESTIONS.md` §2-graftlab). Not designed or built.

## 2026-12-12 · The Underground's casino and its slot machine owner (branch `claude/sharp-meitner-whvn59`)
- The owner: a little casino off to the side in one of The Underground's rooms, a roulette table and maybe slot machines on the wall, run by a robot who is a slot machine himself: his reel spins as he talks and lands on a mood when a sentence ends (happy, angry, dollar signs, laughing). Words in `FACILITY-CIRCUIT.md` §0. Open: `OPEN-QUESTIONS.md` §2-casino. Not designed or built.
- Answered the same day: the roulette table and slot machines are **scenery for now** (games maybe later); the slot machine owner and Side Quest are **business partners**, splitting the take.
- The character interview the same day: **JACKPOT**, hot-tempered, fast and loud, bolted behind the counter (coins spill, bulbs flash), angry at lost money and Side Quest's cut, dollar signs at profit, laughing at others' trouble, his reel always honest; he gives jobs (debts, fixed fights, fetching, rivals) for a mix of pay; you meet him by wandering in.
- JACKPOT's first-meeting scene approved word for word the same day (draft B, "temper first"; `FACILITY-CIRCUIT.md` §0).
- JACKPOT's first job decided the same day: collect a debt from **IOU**, a nervous small-time gambler robot hiding by the levee, tracked down then battled (Carrier-style); it pays a sealed pack.
- The IOU job's lines approved word for word the same day (`FACILITY-CIRCUIT.md` §0).

## 2026-12-18 · The Underground: a permanent bridge, and the casino in the Northwest Gallery (branch `claude/sharp-meitner-whvn59`, over main's build `2026-11-17kx`)
- The owner: "We need to add a permanent bridge to help players cross the underground channel. Also beginning adding a casino in the room directly to the left of the main entrance." Asked over a plan: the bridge across the West Channel's middle stretch ("2: the middle"; passed over: by the entrance, at the mouth); the casino in the Northwest Gallery ("A"; passed over: the West Cell, a new room west), "Grow the room north", "Room and scenery".
- Affected: `design/sewer-dungeon/trace.js`, `tools/sewerdungeon.js`, `js/sewerdungeonmap.js`, `design/props/models/casino.js`, `js/propsprites.js`, `js/facilityplay.js`; `SEWER-DUNGEON.md` §7, `FACILITY-CIRCUIT.md` §0. Status: **Implemented and verified by the suites**; not stamped, not on main, not seen on an iPad.

## 2026-12-18 · The Underground filled out, and the casino's games: the interview (branch `claude/sharp-meitner-whvn59`; nothing built)
- The owner: "Interview me. I want to fill out the underground and have playable games in the casino too." Seven rounds of question boxes.
- **The casino's games:** ROULETTE (element slots, spins by itself) and BLACKJACK (JACKPOT deals, a casino deck in element suits); bet shards, wins pay casino credits, credits buy casino-only rare cards; no limits. Supersedes 2026-12-12's "scenery for now".
- **The Gambler's JACKPOT tactic card is removed** ("Remove card, twas lame"); not yet taken out of the code.
- **New characters:** a fixer, a black-market dealer, a mechanic / medic (to interview), and four washed-up outlaw cube regulars in the casino: BUST (GAMBLER), SHORT (TECHNOMANCER), WILD CARD (MUTATOR), THE HOUSE (Brawler followers, no class); fight for wagers and reputation with class and banned cards; turn into your fans over time, then cheer and each teach a trick.
- **GRAFT:** still a holder, but "actually cool, extrovert"; a lab in the Purification Chamber; fetch GRAFT materials (a mix) and GRAFT gives cards and eventually **the one PROCESSOR GENE vial** (supersedes the Circuit win as its source).
- First place GRAFT's lab; first quest IOU's debt.
- Affected: `FACILITY-CIRCUIT.md` §0, `OPEN-QUESTIONS.md` §2-casino, §2-graftlab, §2-ugfill, §2-gene, §2-gambler, `STORY-PLAN.md` 2.8.

## 2026-12-20 · The robots' forms cast their Secondaries and Ultimates (R4; build `2026-11-17lt`, branch `claude/friendly-thompson-w581x0`)
- The owner: "Yeah, you should undo it and make sure that the robots are utilizing their full kit when it comes to battles." The branch's unpushed Instinct change was undone first; main already had the owner's adjustments.
- **Decided by the owner's rule** (2026-12-04, the robots play by the player's rules): each robot form casts its own Secondary and Ultimate in card battles. It pays what yours pays and casts through your followers' own code, with the robots' side acting. Heals, shields and speed go to its own side.
- **The agent's, provisional:** when it casts (`CIRCUIT_CAST`: an Ultimate on 2 of yours, 1 when you have one; a spread Secondary on 2, another on 1; a shield or a zone with one of yours within 3 hexes). It never casts TUNNEL or TUNNEL NETWORK. Its decoys draw none of your blows.
- **Fixed with it:** a field's pull counts once a turn per follower for Instinct (it counted every frame, on both sides).
- Affected: `js/circuitcards.js`, `js/cardbattle.js`, `js/helpers.js`, `js/cardshapes.js`, `js/cardults.js`, `js/elements.js`, `js/evolution.js`, `js/techsecond.js`, `js/groundmoves.js`, `js/techabilities.js`, `js/npc.js`, `js/circuit.js`; `FACILITY-CIRCUIT.md` §4. Status: **Implemented and verified by the suites** (the full run, 136 suites); on main in build `2026-11-17lt`.

## 2026-12-20 · The robot easy to read in a battle (build `2026-11-17lu`, branch `claude/element-chart`)
- **Asked** (the owner): "Go through and make sure that the robot in battle is easy to read for the player."
- **Decided by the owner** (two question boxes, after the agent's audit with pictures): say the robot's move in the banner; keep its speech box out of the way (off the pins, gone after a few seconds); a card for the robot by YOU's (its picture, name, style, cards in hand and energy); bigger hit numbers in a colour for each damage type.
- **Passed over:** keeping the acting form on screen; fewer floating words; a readable turn order.
- **The agent's, provisional:** the banner's wording (ROBOT · FORM: MOVE → TARGET), the 3 s, the card's look and what it counts (how many cards, never which, so nothing of the robot's plan shows: `INSTINCT-BATTLES.md` §9.29), the colours and the 1.5×.
- Affected: `js/cardbattle.js`, `js/cardfan.js`, `js/dialogue.js`, `js/circuit.js`, `game.html`; `CARD-BATTLES.md` §2.98, `FACILITY-CIRCUIT.md` §4.

## 2026-12-20 · Every robot a game plan; what did not fit removed; the robot's turn easier to read (branch `claude/start-game-project-HSh7Z`, over `2026-11-17lv`, not stamped)
- **Asked** (the owner): "Can you go through each of these different types of gameplay and make sure that each of the opposing robots have a game plan and can plan out moves and work within the confines of the strategy?" and "if in doing so you find something that doesn't quite match or doesn't quite make sense with anything, then you should remove it and try to find a way to make things more clearer to read on the battlefield."
- **Decided by the owner** (two choices, "Go ahead with both"): BRAK (QUAKE) herds with its ADOBE's BOULDER before its SINKHOLE; the TRICKSTER slips away when hurt on its forms' own move (SMOKE STEP is not played by a robot).
- **The agent's, provisional:** one plan a round for every style (`js/circuitcards.js` `_ccRoundPlan`); the order rule (a setter counts only for the forms strictly slower than it, the battle's own order by speed, no order of the robot's own); blocks by plan, not dice; the weighing by ACCURACY and INTELLIGENCE, and the 60% for a dear card; BULWARK's 1-hex line; the CHANNELER's battery and 3 rounds; the herding aim; the walk away; GUARD BREAK aimed at one likely to block; the read-outs' words.
- **Rules parity, fixed:** a robot's in-reach single-target Secondary or Ultimate rolls ACCURACY and INTELLIGENCE as yours (it rolled only as one passed by).
- **Removed** (listed in `FACILITY-CIRCUIT.md` §4 RI for the owner, any of them can come back): `pick`, `picks`, the `draw` counts, `CIRCUIT_CARDS.teamHurt`, the surge by the clock, the dice for a robot's blocks, the old turn path's FAST second go and block roll for a robot with its cards, ON A ROLL out of reach, RAW POWER with a status card, HEAVY BLOW and BREAKTHROUGH from the Flux Carrier's decks, HOLD THE LINE whenever paid for, stale comments.
- **Passed over:** weighing your COVER (placed after the robot plans: it would read your plan); teaching the robots SMOKE STEP (the owner chose its forms' own move); a new order rule of the robot's own.
- Affected: `js/circuitcards.js`, `js/cardbattle.js`, `js/cardfan.js`, `game.html`, `bible.html`; `FACILITY-CIRCUIT.md` §2.8, §2.13, §4; `INSTINCT-BATTLES.md`; `OPEN-QUESTIONS.md`.
## 2026-12-20 · The class cards: what they are, and their new look (build `2026-11-17ly`, branch `claude/element-chart`)
- **Asked** (the owner): a polish making each class card recognizable and apart from the tactic cards; the class icon prominently in the background; a new player-class background texture.
- **Decided by the owner:** class cards and trick cards are one and the same; trick cards can be used by any class; class cards are separate from the tactic cards and the deck cards; a class's cards come as soon as it is picked or got, **2 at first** (a full set is 4); six a class kept for testing, "not the way it will be rolled out".
- **The look** (question boxes, draft 1 "Approved"): icons from game-icons.net (the Gambler a poker hand, the Technomancer circuitry, the Mutator DNA), one shared texture coloured by class.
- **The agent's, provisional:** the texture (the cube's screen), the frame, the medallion, the power dots, the drop line's words.
- Open: which two cards first and how the rest are got; each class's set at roll-out; trick cards beside class cards. Affected: `js/cardicons.js`, `js/cardfan.js`, `game.html`; `PLAYER-CLASSES.md`.

## 2026-12-20 · A quicker play-out, the camera in on the big moments (build `2026-11-17mb`, branch `claude/zen-cerf-3m8mq5`)
- **Asked** (the owner): "the pause whenever the battle turn is being conducted. It pauses for too long and doesn't emphasize anything. Maybe zoom in on some important things like I mentioned."
- **Decided by the owner** (two question boxes): **"Only the big moments"**: the camera goes in close only for an Ultimate, a knockout, a big hit or a status combo, and stays wide for an ordinary hit. **"About a third quicker"**: the dead waits cut (the beat after a blow 0.4 s → 0.2 s, a turn lost to a status or a charge half as long), the attacks looking the same.
- **Passed over:** "Every move + closer on big ones" (the agent's recommendation) and "Every move, same closeness"; "About half the time" and "A 1x / 2x speed button".
- **Found and fixed with it** (by measuring, both the robots' and yours): a robot's form's Secondary waited out the turn's longest time, 5 s, every time; an everyday hit waited out a cooldown left from the real-time fight. With these and the halved beats, a round against an arena robot went from 3.8 s to 1.7 s on average.
- **The agent's, provisional:** beat 12 and stepBeat 6 frames; a big hit a quarter of the target's maximum health; the shots' lengths (an Ultimate its turn and 0.4 s, a knockout 0.9 s with the next turn waiting 0.6 s, a big hit or a combo 0.67 s), how close and how low the camera goes, the 6 tiles within which the doer is in the shot too.
- Affected: `js/cardbattle.js`, `js/combat.js`, `tests/cardbattle.js`; `CARD-BATTLES.md` §2.100, `FACILITY-CIRCUIT.md` §4. Status: **implemented**; `tests/cardbattle.js` A QUICKER PLAY-OUT, THE BIG MOMENTS. Not seen on an iPad.

## 2026-12-20 · A MODIFY card's attacks rise while it is dragged (build `2026-11-17mj`, branch `claude/friendly-thompson-w581x0`)
- **Asked** (the owner): "I can't play the card Affinity on my Manta Ray creature. I don't know why."
- **Found:** a MODIFY card goes on the attack whose card it is let go on (`INSTINCT-BATTLES.md` §9.23, "Any attack, you pick"), but no view of the hand showed an attack card, so only the basic hit could take one; AFFINITY, made for the Secondary and the Ultimate, could not be played at all.
- **Done (the agent's, provisional; a fix of the approved rule, no rule changed):** while a MODIFY card is dragged, the attack cards of the follower it is held over (its plate or its body) rise where the hand stood; from a follower's TACTIC CARDS, that follower's at once. Let go on the follower itself, the basic hit as before. A follower's TACTIC CARDS show a MODIFY card it could put on its Secondary or Ultimate with no enemy in reach (that rule was already the agent's provisional one, §9.23).
- **Not chosen:** a choice of attack after the card is let go on a follower (a tap more for every MODIFY card); the card going on the Secondary by itself when the basic hit cannot take it (choosing for the player).
- Affected: `js/cardfan.js`, `js/cardbattle.js`, `tests/cardfan.js`; `CARD-BATTLES.md`, `INSTINCT-BATTLES.md` §9.23. Status: **implemented**; `tests/cardfan.js` A MODIFY CARD'S ATTACKS. Not seen on an iPad.

## 2026-12-20 · UPLINK, SLEIGHT and LUCKY DRAW raise the hand's cap; the bank opens with 1 (branch `claude/start-game-project-HSh7Z`, over `2026-11-17ml`, not stamped)
- **Asked** (the owner, by question boxes, `TACTIC-VETTING.md` "The cards the caps silenced, and turn 1"): UPLINK and SLEIGHT "Raise your hand cap by 1" ("No, one SLEIGHT counts"); LUCKY DRAW "Start with +1 hand cap"; "Each adds 1, no ceiling"; BACKUP and SECOND WIND "Yes, they may go over"; turn 1 "1 energy to start"; the robots "Same rules if they hold one".
- **Decided:** the hand's cap is the Instinct level (the level's part at most six) plus its raises, the turn's draw the level plus the same raises; the bank opens a battle with 1 energy. Supersedes `INSTINCT-BATTLES.md` §9.46's "add nothing at the cap" and §9.44's "Start empty".
- **The agent's, provisional:** LUCKY DRAW's turn runs from the battle's start through its first draw's turn; UPLINK counts from the moment it is played; the Circuit tutorial's scripted battles open both banks empty (the opening 1 broke battle 1's link lesson).
- Affected: `js/cardbattle.js`, `js/circuitcards.js`, `js/cubeoptions.js`, `js/cards.js`, `js/cardfan.js`, `tests/cardbattle.js`; `INSTINCT-BATTLES.md` §9.47, `TACTIC-VETTING.md`, `OPEN-QUESTIONS.md`, `FACILITY-CIRCUIT.md` §4 RI. Status: **implemented**, not stamped; `tests/cardbattle.js` THE HAND'S RAISES AND TURN 1.

## 2026-12-21 · The deck's sheet in glass: deck boxes, a builder of your cards and your deck, cards dragged in and out (build `2026-11-17mz`, branch `claude/friendly-thompson-w581x0`)
- **Asked** (the owner, by question boxes): "Glass + easier"; the collection on the left, the deck a column of tiles or tabs on the right, a toggle for which is seen in full; "Drag in and out"; "Chips + share bar"; "Deck boxes"; of the drafts "A: tiles", "Yes, build it".
- **Decided:** the DECKS tab in the glass look is the drafted A: deck boxes, then a builder with YOUR CARDS | YOUR DECK in full, the deck's cards as tiles, a card dragged in or out, the chips with − and + and the share bar. No deck rule changed.
- **Not chosen:** B, the deck's cards as stacked tabs by card type; a tap to add or take out; the chips among the cards; the rows in glass.
- **The agent's, provisional:** the drag's distances and hold, the words, the tile order, DELETE taking two taps, the IN FULL choice not saved, the sizes and colours.
- Affected: `js/cardsui.js`, `game.html`, `tests/glass.js`; `UI-STYLE.md`, `OPEN-QUESTIONS.md`. Status: **implemented**, build `2026-11-17mz`; `tests/glass.js` THE DECK'S SHEET IN GLASS. Not seen on an iPad.
## 2026-12-19 · The casino's banned cards: the interview and the build (branch `claude/sharp-meitner-whvn59`; built in `2026-11-17lk`)
- The owner: "Interview me about the casino's banned cards", then "Build them". Four cards too strong for fair play, 2 tactic and 2 TEAM: SURE THING, ALL-NIGHTER ("Twice, cheaper"), HOUSE RULES, CASH OUT ("3 to one follower"); a shelf at JACKPOT's counter, 100 casino credits each, as many as you buy; the market's bans too (not built: the market's ban rule is not in the code); played in every Underground fight, a deck holding one refused upstairs.
- Affected: `FACILITY-CIRCUIT.md` §0 and §4 (stage RI gap), `TEAM-CARDS.md`, `OPEN-QUESTIONS.md` §2-banned.

## 2026-12-19/20 · The Underground's characters and GRAFT's lab: the deep interviews (branch `claude/sharp-meitner-whvn59`; nothing built)
- The owner: "Really cook up some deep interviews extra slots for extra ideas on extra amount of questions for extra possibilities". Question boxes, four questions a round, each answer recorded with what was passed over.
- **WIRETAP, the fixer** (6 rounds): a robot of switchboard, camera and radio in a booth at the back of the casino; once the facility's phone exchange; cold and exact; sells only the true odds (counting class cards, which the betting board leaves out), a meter needle over one fight, for shards or jobs (plant a listener, fight and report, give Side Quest bugged gifts); never fights; rents from JACKPOT; can't crack why Side Quest left (never told); hangs up on every talk. **The rigged fight's giver is JACKPOT.**
- **NO REFUNDS, the black-market dealer** (5 rounds): the canteen's old vending machine in Southwest Storage, speaking only in vending phrases; buys tactic cards (banned ones and cards in your deck included) for shards at a price following the card market, exaggerated, on a scrolling ticker; swallows them for good (never told where); shards only; JACKPOT hates it.
- **HIT and STAND, the mechanic and medic** (4 rounds): two robots in a clinic in the Northeast Offices, HIT a toolbox ("fix more"), STAND a heart-monitor face ("enough"); heal every follower in full, free, without limit, by a vow; their door opens for a hurt follower; their bickering a running joke; they patch the holders and regulars too.
- **GRAFT's lab** (4 rounds): a greenhouse and the purification console rewired into a gene sequencer; GRAFT collects pieces as research now; the materials are the West Channel's bed crystals (his secret); a research meter of 5 marks, a Mutator card each; **the processor gene from GRAFT after you win the Crystal's Expert tournament** (and have beaten him), GRAFT watching it work through his sequencer; the clean cards are what win the Expert tournament; the High Rollers Club's key is the Expert win's. Refines the gene's source of 2026-12-18.
- Affected: `FACILITY-CIRCUIT.md` §0, `UNDERGROUND-STORY.md` §6, `OPEN-QUESTIONS.md` §2-ugfill, §2-graftlab, §2-gene.
- **2026-12-20, NO REFUNDS's look, the owner's own idea:** his character is all on the machine's LCD screen, the machine never moves; he is the man in its drink adverts, one human model in three pictures (CHEERS, DRINKING, THIRSTY) shown by the deal (a sale, a high price, a low price or walking away); advert slogans broken up by machine phrases; nothing else on the machine for now. Supersedes in part the cracked-glass look and the vending phrases only.
- **2026-12-26, GRAVEL, the ROCK robot, and robots that ask first** (build `2026-11-17vz`): the owner: "Create the rock type carrier in the underground he gives you rock and unlocks it for you"; "Gravel"; "a ROCK egg"; "charges and chews"; "a body of his own", the third round's "B, the Rock Cage", "nothing, that's him". Every robot now talks to you when you are near and asks; a tap on its words or on it is the fight, walking away ends it. Supersedes the CHALLENGE and NOT NOW buttons of 2026-12-18 and the challenge by a tap alone. Affected: `ROCK-LINE.md` §9, `FACILITY-CIRCUIT.md` §2.15.
- **2026-12-26, FIRE's cards and BURN** (build `2026-11-17wk`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Fire", of the agent's list and its three ways to play a Fire card (NORMAL, CHEAP and burned, OVERLOADED and burned; one at a time). FLASHPOINT also burns the top of the enemy's deck; ADRENALINE cut (QUICK STEP says the same); FEED THE FIRE and NOTHING LEFT TO LOSE new; the robots by the same rules; Fire alone first, to be played before the other nine elements. OVERLOADED's strengths, the buttons' look and the robots' choices are the agent's, provisional. Alternative passed over: CHEAP and OVERLOADED together. Affected: `CARD-REDESIGN.md` §6.1, `FACILITY-CIRCUIT.md`, `js/cardburn.js`. Status: **implemented**, `tests/burn.js`; not played by a person.
- **2026-12-26, TOXIC's cards, DUMP and REFILL** (build `2026-11-17xa`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Toxic", of the agent's draft. DUMP puts the top of the enemy's deck in their discard pile; a Toxic card is played NORMAL or REFILL (1 energy more, back into your deck); SEEP and LINGER changed, EXPIRATION DATE and BAD BATCH new, no BURN card for TOXIC; the robots by the same rules. The agent's, provisional: REFILL going in as the round plays out, BAD BATCH an ACTION card, the robots' choices and decks. Affected: `CARD-REDESIGN.md` §6.2, `FACILITY-CIRCUIT.md`, `js/cardburn.js`. Status: **implemented**, `tests/dump.js`; not played by a person.
- **2026-12-26, WATER's cards and RECYCLE** (build `2026-11-17xf`, branch `claude/zen-cerf-3m8mq5`): the owner: "Any element next just get the word" (WATER the agent's pick), then "Build water.", of the agent's draft. RECYCLE puts random cards of your own discard pile back into your deck; a card that recycles is burned once used. WASH AWAY recycles for each status it washes off, SPRING TIDE six cards, HIGH WATER hits harder the fuller your deck, CRUSHING TIDE costs 3 and burns the enemy's deck for each SOAKED enemy; SUDS by the same rules. Numbers provisional. `CARD-REDESIGN.md` §6.3.
- **2026-12-26, no hidden dodge; the enemy's discard pile counted** (build `2026-11-17xg`, branch `claude/zen-cerf-3m8mq5`): the owner: "Yeah, I shouldn't have a secret dodge. Yeah, take it out. Yeah, you could show how many are in the enemy discard pile." A Toxic Brawler's or Technician's basic attack no longer makes 75% of the hits on it miss for a moment; its see-through look stays. The enemy's tile has DISC beside HAND and DECK.
- **2026-12-26, ELECTRIC's cards, DRAW and MULTIPACK** (build `2026-11-17xp`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Electric", of the agent's draft. DRAW takes the top card of your deck into your hand (KINDLE, CAPACITOR, ATTUNE, LIVE FEED); MULTIPACK makes the second MOREWATT! card of a round cost 1 less; JOLT costs 3 and burns the enemy's deck; CHAIN REACTION does +20% for each other tactic card of the round; AFFINITY cut. The Electric Carrier by the same rules. Numbers provisional. `CARD-REDESIGN.md` §6.4.
- **2026-12-26, ICE's cards, ON ICE and REFUND** (build `2026-11-17xq`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Ice", of the agent's draft as listed. One card of your hand is set aside ON ICE (COLD CASE, MARK) and comes back from the next round on, a tactic card for 1 less, once; DEEP FREEZE does +25% for each round it has waited; KELVIN+CROSS's attack cards put 1 energy back into the deck when they land, once an attack; FINISH burns 3 cards of the enemy's deck for a knockout; BACKLASH may be OVERLOADED. Nothing cut. The Ice Carrier by the same rules. Numbers provisional. `CARD-REDESIGN.md` §6.5.
- **2026-12-26, CORE's cards, SAVE and WARRANTY** (build `2026-11-17yk`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Core", of the agent's draft as listed. Once a round the first CORE card you pay for puts 1 of that energy back into your deck; MOTHERWALL's guard cards go back into the deck when whoever they guarded took no damage; PUSHBACK and NEST EGG new; BASTION burns a card of the enemy's deck for each attacker; QUAKE may be OVERLOADED; OPEN CIRCUIT gives back the first energy spent each round. Nothing cut. The Core Carrier plays block cards by the same rules. Numbers provisional. `CARD-REDESIGN.md` §6.6.
- **2026-12-27, FLUX's cards, TRADE and NEVER HERE** (build `2026-11-17yr`, branch `claude/zen-cerf-3m8mq5`): the owner: "Build", of the agent's draft as listed. TRADE gives up a card of the hand for any card that was in your discard pile before this round; a card that trades is BURNED. ELSEWHERE's cards may be played once from the discard pile, one a round, at their full price, then BURNED. LOST AND FOUND and DEJA VU new; SWAP trades too; PHASE SWAP burns 2 cards of the enemy's deck. The Flux Carrier and SUDS by the same rules. Numbers provisional. `CARD-REDESIGN.md` §6.7.
- **2026-12-27, BLOSSOM's cards and a RECYCLE you pick** (build `2026-11-17yw`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Blossom", of the agent's draft as listed. SECOND SPRING and PERENNIAL new; EARLY BLOOM also puts back 2 cards you pick and is BURNED; HANDOFF burns a card of the enemy's deck when an ally joins; REFILL on MEND, CLEANSE, BLOOM BURST, LATE BLOOM, HANDOFF, PERENNIAL and RALLY, not on RESTORE or GREENHOUSE. No robot plays them. Numbers provisional. `CARD-REDESIGN.md` §6.8.
- **2026-12-27, a creature that gets faster the more energy it has** (build `2026-11-17yw`, branch `claude/zen-cerf-3m8mq5`): the owner's rule, the creature left to the agent: the ELECTRO SKINK. RUNNING CURRENT replaces STATIC WAKE. Numbers provisional. `PASSIVES.md` §1a.
- **2026-12-27, GROUND's cards and DIG** (build `2026-11-17zf`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Ground", of the agent's draft as listed. DIG: the last energy spent back to the hand; PAY DIRT, DIRTY WORK, GOLD RUSH, CAVE-IN and LOOSE EARTH new; UPHEAVAL and TREMOR STEP (approved 2026-12-11) built, TREMOR STEP at 1 energy for anyone, not a class card; OVERLOAD on PLANTED FEET, UPHEAVAL and CAVE-IN; Brak's deck changed from his second stage, over "Brak: keep the deck" (2026-12-13, **Superseded**). Numbers provisional. `CARD-REDESIGN.md` §6.9.
- **2026-12-27, METAL's attack cards** (build `2026-11-17ze`, branch `claude/element-chart`): the three pictures approved ("Sure"). On METAL's cards the Technician has no ring of crystals ("that's not metal. It doesn't need to have any rings around it"). `ATTACK-CARD-ART.md` §4.
- **2026-12-27, ROCK's cards, the last element's** (build `2026-11-17zk`, branch `claude/zen-cerf-3m8mq5`): the owner: "build Rock", of the agent's draft as listed. Its cards are worth more for each card in their own side's discard pile: HEAVY LOAD, LANDSLIDE, GABION, QUARRY; DUMP TRUCK and HURL fill it, WRECKING BALL burns the 6 oldest of it, ROCK BOTTOM is for an empty deck. OVERLOAD on four of them and on RAW POWER, TAG TEAM, FOR THE FALLEN, SHOULDER TO SHOULDER and TEMPER; not QUICK STEP. Gravel's deck changed from his second stage. The agent's: WRECKING BALL takes only cards from before the round. Numbers provisional. `CARD-REDESIGN.md` §6.10.
- **2026-12-27, DIG reaches both discard piles** (build `2026-11-17zl`, branch `claude/zen-cerf-3m8mq5`): the owner, to the Quests and Storyline session: "I believe we settled on ground being able to dig for energy that has been discarded on either side of the field"; of a pile to pick: "can't you just, like, go to both piles?"; to this one, asked to build it so: "Go ahead". The two piles as one, the newest first, 3 in all, the enemy's yours from then on; Brak the same. GOLD RUSH's count left open, then settled 2026-12-28: "Keep Gold Rush on both piles". Over DIG from its own side's pile alone (`2026-11-17zf`, **Superseded**). `CARD-REDESIGN.md` §6.9.
- **2026-12-28, SIR SALVAGE, METAL's robot** (branch `claude/sharp-meitner-whvn59` over main's `2026-11-17zm`; nothing built): a knight in mismatched armour he collected, who talks like a Renaissance knight, stands near Brak in the Underground, fights fast at first and changes to a longer, defensive game around the third or fourth battle, and loses graciously. `METAL-LINE.md` §7.
- **2026-12-28, SIR SALVAGE's body: draft C, THE WANDERING COLLECTOR** (the owner: "C"; over A, THE FOUND KNIGHT, and B, THE JUNKYARD KNIGHT; `design/robots/salvage-drafts.png`; nothing in the game yet). `METAL-LINE.md` §7.
- **2026-12-28, SIR SALVAGE's last four answers** (question boxes): his defensive game **after two wins** over him (not from battle 3 win or lose, not mid-battle); **a METAL egg and a METAL energy card for the first win**, once a save; **METAL's cards out of the shop and the packs till he is beaten**; **build him now**. `METAL-LINE.md` §7.
- **2026-12-28, SIR SALVAGE built** (build `2026-11-17zs`; the owner: "SIR SALVAGE: build him now"): the first robot whose way of playing changes with your wins over him, and the first element whose tactic cards wait for its robot. The agent's calls, to approve: his spot in The Underground's square (the storage room has floor for one robot), COLLECTOR's rules, his decks, his lines. He keeps the owner's rule that every robot plays the starter cards till the arena's four are done; whether he should is an open question. `METAL-LINE.md` §7.
- **2026-12-28, NO REFUNDS sells cans** (question boxes, five rounds; nothing built): the owner's "repackaged packs from a dealer underground" are the black-market dealer's of 2026-12-19: RE-FRESH, a drink can of 4 cards of any company and 2 energy, a flavour an element, no sure good card, ◆70, no limit; you shake it and pull the tab. ◆70 and not cheaper because a can's cards sell upstairs for about ◆68. He is a 1980s fitness star on his machine's screen; to be drawn before he is built. `FACILITY-CIRCUIT.md` §0.
- **2026-12-29, meeting SUDS** (build `2026-12-29w`): calm and polite, a battle you must win first, the MUD PUP mission on your next visit, called through the pipes; he loves the big MUD PUP and calls it PUDDLES; a lullaby in text while you wait; horrified by the flask, then forgives; thanks through the pipes only. `FACILITY-CIRCUIT.md` §0.
- **2026-12-28, SIR SALVAGE keeps the starter-cards rule** (the owner: "SIR SALVAGE: keep the rule"): his METAL cards wait till the arena's four have each been beaten three times, as every robot's cards do. `METAL-LINE.md` §7.
- **2026-12-28, METAL's loose ends** (answered with SIR SALVAGE): METAL ENERGY's and CHAINMAIL LINER's pictures stay as they are (**superseded the same day:** the hot bar, and CHAINMAIL LINER's links close, each the owner's pick of twenty, `METAL-LINE.md` §6); the MANTA RAY stays electric; every follower eases back to rest after an attack in a card battle, not METAL's three alone (not built yet).
- **2026-12-28, more companies in every element** (build `2026-11-17zo`, branch `claude/zen-cerf-3m8mq5`): the owner: "Company plan, build it all. Yes." The element is the trick, the company is the job; nine cards change company and take its trait, eight new cards; what the plan left open (OVERLOADs, WARRANTY on BAIT, HAZMAT 1 an attacker, an empty hand) settled by the agent, provisional. Both sides. `CARD-REDESIGN.md` §6.12.
- **2026-12-28, the species' habits** (build `2026-11-17zn`, branch `claude/zen-cerf-3m8mq5`): the owner: "Start on the species"; of building the draft with its three picks: "That sounds great." REBUILD (GOLEM), SHED (SPINE-LEG, by itself), RETURN (ELEMENTAL), HOLD and PEARL (MOLLUSK), SOAK UP (JELLY, every card that goes back into the deck), FETCH (DRONE); a GOLEM with no guard card in the pile gets its last energy back. Both sides. `CARD-REDESIGN.md` §7.
