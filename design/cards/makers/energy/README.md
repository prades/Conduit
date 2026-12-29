# Energy cards by company, and the type tabs (2026-12-28)

The owner: each company its own energy card; Newpeak's flat symbol stays; "the other ones I want to use like actual artwork or really poppy 70s vibe [...] or 80s vibe"; "if it's a blossom card, make sure it has a pink little logo"; "rework the like modify tab and incorporate with each of the designs, but make sure it's in the same place so it's easy to recognize".

| File | What it is |
|---|---|
| `1-flat-symbols-turned-down.jpg` | A flat symbol for every company. Turned down (Newpeak's kept) |
| `2-glyph-draft.jpg`, `glyph-logo-owner.png`, `glyph.path`, `trace.py` | GLYPH, the owner's own company: their logo, never to be altered, and its two-in-one energy card as it was first, the logo itself. Turned down (the owner: "I don't like how glyph is just the whole card is the logo") |
| `3-energy-artwork-draft.jpg` | Artwork for each company. Good, except GRUDGE HEAVY and KELVIN+CROSS |
| `4-tabs-draft.jpg` | The type tabs, one place on every card. Good |
| `5-grudge-kelvin-ideas.jpg` | Three ideas each for the two. None picked |
| `6-energy-artwork.jpg` | The set, with the two in the owner's direction: GRUDGE HEAVY "power tools, advertisement type iconography", KELVIN+CROSS "cold steel precision" |
| `7-real-artwork-test-shots.jpg` | **The flat drawings turned down** (the owner: "they need to have actual artwork [...] I'm not liking your direction where it's just 2D [...] give me some real stuff to work with"; "use that tool for all of them redoing them all except for maybe polish new peak"): the same subjects made and lit in Blender. Test shots, small and grainy |
| `8-motherwall-logos.jpg` | motherwall's new logo and vibe (the owner: "needs new logo and vibe", "Fallout shelter"): a poured concrete card, a 70s shelter behind a round blast door, four logos to pick from |
| `9-glyph-three-ideas.jpg` | GLYPH's card again, three ideas in real 3D: A carved stones, B the block, C the split gem. **C picked** |
| `blender/` | The scenes: `lib.py` the studio (metals, paint, glass, fire, light, camera, print), `s_<company>.py <element>` one company's picture, `labels.py` what is printed on the tins. `pip install bpy pillow scipy` in a Python 3.13 environment, then `python s_mother.py core`; `Q=.45 N=28` before it for a quick look. GLYPH's: `s_split.py <element> L` and `R` (a half of the gem at a time) and `s_split.py base L` (the room), then `s_split_print.py .` (each pair's picture); `s_glyph.py`, the three ideas |

`art/` holds the finished prints (720 x 840, NEWPEAK's 720 x 1008), one for each company and element, and GLYPH's one for each pair of elements; NEWPEAK's is its flat pyramid. `node tools/goods.js energy` sets them in the companies' frames (`../studio/layouts.html`) as `img/goods/frame-<maker>-energy-<element>.webp`, then `node tools/images.js`. The rules and what the owner said of each: `docs/CARD-MAKERS.md` §4f.
