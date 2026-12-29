// THE ATTACK CARDS' PICTURES (docs/ATTACK-CARD-ART.md; the owner's brief, 2026-11-17). One card's art, 450 x 630 (the card's .cd-art, 225 x 315, at 2x).
// A Brawler card (the impact style): BRAWLER, below: the same 3-D model and camera, then the card's glass shattered from the blow and the card roughed up.
// A Mage card (the elemental style): the follower's OWN 3-D model (design/evolutions/forms*.js), posed mid-cast, under a tilted perspective camera (a Dutch angle),
// its body charged with its element, its element's world far behind it (js/energygem.js, the energy cards' worlds), and its element in the very front of the card as the focus.
//   node design/cards/attack/bake_attack.js <three-dir> <sample> <out.png> [--model]
//     <three-dir>: an unpacked three@0.128.0 npm package (its package/build/three.min.js)
//     <sample>:    a key of SAMPLES below
//     --model:     the 3-D render alone on grey (to look at the pose and the camera)
// Its glows are gradients and blur: a picture baked once, not an effect drawn every frame (docs/EFFECTS.md's flat-colour rule is for those).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const THREE_DIR = process.argv[2], SAMPLE = process.argv[3], OUT = process.argv[4], MODEL_ONLY = process.argv.includes('--model');
const ROOT = path.join(__dirname, '..', '..', '..'), EVO = path.join(ROOT, 'design', 'evolutions');
const files = ['forms-core.js'].concat(fs.readdirSync(EVO).filter(f => /^forms\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5))));
const formsSrc = files.map(f => fs.readFileSync(path.join(EVO, f), 'utf8')).join('\n');
const worldSrc = fs.readFileSync(path.join(ROOT, 'js', 'energygem.js'), 'utf8');

// THE SAMPLES. Each is a style sample of an existing attack (no card's name, stats or effect: those are not drawn here).
const SAMPLES = {
  // THE EMBER HOOD (fire Mage, evolved form 'embercowl', design No. 938: design/evolutions/bake.js JOBS) casting HEXFIRE: its "lighting up" (the sheet's second extra block,
  // columns 24-31: its hood swells, glows hot, its diamond and gems blaze; the owner, 2026-11-12: "he lights up and then a crater erupts lava"). The pose: the block's full
  // swell (sw 1.2) with its heat held at 0.35 (at the block's full heat, 1, the hood's faces glow one flat orange and its shape is lost at a card's size).
  // The front of the card is the crater erupting under the camera (the enemy's place): a lava jet, blobs and sparks near the lens, flames at its edge.
  embercowl_hexfire: {
    form: 938, color: '#ff3300', rim: '#ff6a3a', world: 'fire', seed: 938,
    pose: { t: 0.55, act: 0, v: { sw: 1.2, ball: 0, heat: 0.35 } },
    yaw: 0.3,                   // the model turned so its open front (+z), the diamond in its hollow, faces the camera
    cam: { pos: [2.2, 0.8, 9.0], look: [-0.3, 0.72, 0], fov: 33, roll: -0.27 },   // low, looking up at it a little; roll: the Dutch angle (radians; negative tilts the horizon up to the right)
  },
  // THE FROST MAW (ice Brawler, evolved form 'maw', design No. 934: design/evolutions/bake.js JOBS, forms10.js) biting with CHOMP: the bite's own frame (the sheet's second extra block,
  // its first column: "the bite is its first frame": the swollen body slamming forward over the enemy, the fangs down). The camera is the enemy: the jaws close on the lens,
  // and the card's glass shatters from that point (the brawler style: an impact, the screen shattered, the card roughed up). Its 3-D model sits ON the floor (sunk into it, as the game's).
  maw_chomp: {
    style: 'brawler', form: 934, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 934,
    pose: { t: 0.3, act: 0, v: { sw: 0.6, rot: 0.1, z: 0.45, y: 0.2, fang: 0.24 } },   // (between its sheet's last rearing frame and the bite's first (sw 0.55, rot 0.32): the mouth still facing the lens as the fangs come down; at the bite's own frame the mouth tips to the floor and hides)
    yaw: -0.2, impact: [0, 0.95, 1.9],   // impact: the point of the bite, in the world (the front of its open mouth, between the fangs): the glass breaks there
    lights: { hemi: [0x8aa8d0, 0x061426, 0.3], key: [0xe8f4ff, 0.6], low: [0x9fe8ff, 0, 0, 0.3, 3.0] },
    cam: { pos: [0.5, 0.4, 8.6], look: [0, 0.8, 0.5], fov: 36, roll: -0.22 },   // low, close, square to its mouth; a lighter tilt than the Mage's (about 12.6 degrees)
  },
  // ROUND 2 of the same (the owner, 2026-11-17, "Needs change": "Fewer, bigger cracks" and "Pieces flying out"; "Head-on, jaws bigger"; "Cleaner"): the camera head-on, closer and
  // lower, the open mouth and fangs filling the card; the glass in a few large slabs with its middle burst out toward the lens; less grit and fewer scratches.
  maw_chomp_r2: {
    style: 'brawler', form: 934, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 9342,
    pose: { t: 0.3, act: 0, v: { sw: 0.6, rot: 0.1, z: 0.45, y: 0.2, fang: 0.24 } },
    yaw: 0, hit: [0.5, 0.5], glass: 'slabs', powder: 0.35,
    clear: [[80, 305, 55], [305, 235, 55]],   // (its two fangs, on the picture: no flying piece lands on them)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.3], key: [0xe8f4ff, 0.6], low: [0x9fe8ff, 0, 0, 0.3, 3.0] },
    cam: { pos: [0.0, 0.25, 6.4], look: [0.12, 0.95, 0.6], fov: 40, roll: -0.22 },
  },
  // ROUND 3 (2026-11-17): the owner's round 2 choices kept; the Frost Maw is now design No. 947 (powder snow: the owner's redesign, docs/DECISION-LOG.md, build 2026-11-17k).
  // The camera back a little and up a little, turned a touch, so his snowy dome shows round his open mouth (head-on he read as an arch); the flying pieces clear glass, all round.
  maw_chomp_r3: {
    style: 'brawler', form: 947, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 9473,
    pose: { t: 0.3, act: 0, v: { sw: 0.6, rot: 0.1, z: 0.45, y: 0.2, fang: 0.24 } },
    yaw: -0.3, hit: [0.45, 0.51], glass: 'slabs', pieces: 'clear', powder: 0.35,
    clear: [[108, 300, 48], [285, 255, 46], [165, 240, 32], [225, 232, 30]],   // (its two fangs and the teeth between them, on the picture: no flying piece lands on them)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.3], key: [0xe8f4ff, 0.6], low: [0x9fe8ff, 0, 0, 0.3, 3.0] },
    cam: { pos: [-0.35, 0.7, 7.8], look: [-0.25, 0.85, 0.5], fov: 38, roll: -0.22 },   // (shifted so his mouth and fangs sit in the middle, clear of the frame's edge)
  },
  // THE HAMMER SLUG (core Technician, evolved form 'hammerslug', design No. 469: design/evolutions/bake.js JOBS, forms20.js _slugReal) in the Technician style (the owner, 2026-11-17:
  // "surrounded by a very intact ring of crystals while they raise their claws or whatever they have"). It has no claws: it rears its front up (his head, raised),
  // in its action pose (act 1: the lunge, its fin raised and its scutes flared), inside a whole ring of the game's crystals, the core energy card's reactor behind.
  hammerslug_ring: {
    style: 'tech', form: 469, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 469,
    pose: { t: 0.4, act: 1 }, yaw: 1.2, rear: 0.5, lift: 0.15,   // (turned side-on to the camera, its head to the right: its long tiled body, spiked spine and raised head all show)
    ring: { n: 12, r: 2.0, h: [0.3, 1.25], w: 0.14 },
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.4], key: [0xf0fffa, 0.9], rim: 2.4, back: 1.4, low: [0x19e6c1, 0, 0, 0.4, 2.2] },
    cam: { pos: [1.3, 1.4, 7.6], look: [0.3, -0.25, 0], fov: 38, roll: -0.18 },   // (above the ring, looking down into it a little, so the whole ring shows round it, all above the name plate; rolled about 10 degrees)
  },
  // ROUND 2 (the owner, 2026-11-17: "He needs to have a pudding like body, and he needs to fold upwards"; "Only on the card"; his head is his own soft head, not a hammer):
  // the same card with his body and head as glossy jelly (P.pudding, above: this render only, the game's model unchanged) and his front half folding up at his middle
  // instead of the whole model tipped back. Everything else as round 1.
  hammerslug_ring_r2: {
    style: 'tech', form: 469, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 469,
    pose: { t: 0.4, act: 1 }, yaw: 1.75,   // (side-on to the camera, his front to the right, so the fold shows in profile)
    pudding: { top: 0x13a890, low: 0x1236b4, glow: 0x063d35, glowK: 0.45, plump: 1.18, wobble: 0.012, headThick: 4, z0: -0.2, fold: 1.4, arc: 0.95, yp: 0.28, headTip: 0.9 },
    ring: { n: 12, r: 2.0, h: [0.3, 1.25], w: 0.14 },
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.4], key: [0xf0fffa, 0.9], rim: 2.4, back: 1.4, low: [0x19e6c1, 0, 0, 0.4, 2.2] },
    cam: { pos: [1.3, 1.5, 8.2], look: [0.35, 0.3, 0], fov: 38, roll: -0.18 },   // (back a little and aimed higher than round 1: his folded-up front fits under the top, and the scene sits lower on the card)
  },
  // ROUND 3 (the owner, 2026-11-17: "Forget about the pudding body, man. He looks fine other than that one picture where you gave him a iron hammer head"): his own look as the
  // game's model has it, the fold upwards kept (P.fold: the same bend as round 2), his head lit matte as living flesh in a lifted navy, not a dark metal slab. Else as rounds 1 and 2.
  hammerslug_ring_r3: {
    style: 'tech', form: 469, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 469,
    pose: { t: 0.4, act: 1 }, yaw: 1.75,
    fold: { z0: -0.2, fold: 1.4, arc: 0.95, yp: 0.22, headTip: 0.9, headTurn: -0.8, headColour: 0x0a1a48, headGlow: 0 },
    ring: { n: 12, r: 2.0, h: [0.3, 1.25], w: 0.14 },
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.4], key: [0xf0fffa, 0.9], rim: 2.4, back: 1.4, low: [0x19e6c1, 0, 0, 0.4, 2.2] },
    cam: { pos: [1.3, 1.5, 8.2], look: [0.35, 0.3, 0], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 1 (the owner, 2026-11-17: "Start with some followers"): each in its role's approved style, a style sample of its own existing second attack ----------
  // THE THUNDERHEAD (electric Mage, evolved form 'thunderhead', design No. 543: design/evolutions/bake.js JOBS, forms21.js _storm) casting STATIC VORTEX (docs/COMBAT.md: "a stationary
  // pull that bites"), in the Mage style as the Ember Hood's: charged with its element, the camera rolled, lightning in the very front. Its action pose (act 1: the arcs between its
  // crown spikes, its glow at full); the storm energy card's world behind (js/energygem.js 'electric'). STORM, below, paints it.
  thunderhead_vortex: {
    style: 'storm', form: 543, color: '#ffee33', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 543,
    pose: { t: 0.55, act: 1 }, yaw: 0.7,
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.45], key: [0xfff6d8, 0.9], rim: 2.4, back: 1.3, low: [0xffe040, 3, -1.6, 0.5, 3.2] },
    cam: { pos: [2.0, 0.6, 8.6], look: [-0.75, 0.75, 0], fov: 35, roll: -0.27 },
    vortex: { eye: [0.25, 0.53], rx: 0.4, squash: 0.36, arms: 4, inner: 0.35, bodyArcs: 4, edgeArcs: 20,
      lens: [{ w: 9, pts: [[-30, -20], [50, 90], [15, 190], [112, 334]] }, { w: 6, pts: [[-30, 520], [40, 450], [70, 400], [112, 334]] }] },   // (the nearest bolts: a huge one down the left edge into the whirl's eye, a smaller one across the foot)
  },
  // THE QUILLSTONE (fire Brawler, evolved form 'quillstone', design No. 927: design/evolutions/bake.js JOBS, forms15.js _porcupine) with EMBER SLASH (docs/COMBAT.md: a dash 4 tiles
  // in a line toward the nearest enemy and through it, a streak of fire behind it), in the Brawler style as the Frost Maw's round 3: it dives head-on at the lens (its everyday dive
  // pose, act 1: forward, nose down, its quills bristling), and the card's glass breaks where its nose strikes. The fire energy card's lava cave behind.
  quillstone_emberslash: {
    style: 'brawler', form: 927, color: '#ff3300', rim: '#ff6a3a', fx: '#ff7a2a', world: 'fire', seed: 927,
    pose: { t: 0.3, act: 1 }, yaw: 0, hit: [0.5, 0.52], glass: 'slabs', pieces: 'clear', powder: 0,
    flame: { from: [0.66, 0.5], to: [0.5, 0.64], width: 0.42, n: 90, quillFlames: 26 },
    tone: { sky: '#120201', hz: ['rgba(60,11,5,0)', 'rgba(90,20,6,0.85)', '#3c0b05'], hot: '255,200,120', halo: 'rgba(10,2,0,1)', chip: ['#3a2a26', '#1a0d0a', '#060202', 'rgba(255,90,20,0.35)'], vig: 'rgba(10,2,1,0.65)', foot: ['rgba(10,2,1,0)', 'rgba(10,2,1,0.7)'] },
    clear: [[225, 125, 100], [150, 215, 38], [305, 205, 42]],   // (its crown of quills and its two front spikes: no flying piece lands on them)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
    cam: { pos: [0.2, 0.55, 6.0], look: [0, 0.5, 0.3], fov: 42, roll: -0.22 },
  },
  // ROUND 2 (the owner, 2026-12-25: QUILLSTONE is a GOLEM in dark basalt, design No. 958, docs/QUILLSTONE-GOLEM.md; of its card: "QUILLSTONE: redraw the card"): the same card, its
  // composition, camera, pose, glass and fire as round 1 (the same seed: the same cracks), with its new model in place of No. 927's black gem: dull dark stone, deep red crystal quills.
  // Under round 1's light the stone came out the colour of cork and the crystals orange (the lava's light, 12, and the orange rim, 2.2, from the front left, wash every face it has):
  // so its stone darkened (P.stoneDark, as the forms' baker darkens it for the roster's picture) and those two lights turned down, so it reads as dark stone and its quills as red.
  quillstone_emberslash_basalt: {
    style: 'brawler', form: 958, color: '#ff3300', rim: '#ff6a3a', fx: '#ff7a2a', world: 'fire', seed: 927,
    pose: { t: 0.3, act: 1 }, yaw: 0, hit: [0.5, 0.52], glass: 'slabs', pieces: 'clear', powder: 0,
    stoneDark: 0.6, lights: { rim: 1.0, back: 0.8, low: [0xff5a14, 3, -2.4, 0.4, 3.2] },
    flame: { from: [0.66, 0.5], to: [0.5, 0.64], width: 0.42, n: 90, quillFlames: 26 },
    tone: { sky: '#120201', hz: ['rgba(60,11,5,0)', 'rgba(90,20,6,0.85)', '#3c0b05'], hot: '255,200,120', halo: 'rgba(10,2,0,1)', chip: ['#3a2a26', '#1a0d0a', '#060202', 'rgba(255,90,20,0.35)'], vig: 'rgba(10,2,1,0.65)', foot: ['rgba(10,2,1,0)', 'rgba(10,2,1,0.7)'] },
    clear: [[225, 125, 100], [150, 215, 38], [305, 205, 42]],
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
    cam: { pos: [0.2, 0.55, 6.0], look: [0, 0.5, 0.3], fov: 42, roll: -0.22 },
  },
  // THE STONEPETAL (bloom Technician, evolved form 'coralcrab', design No. 923: design/evolutions/bake.js JOBS, forms38.js _coralTick) for STAKE RING, in the Technician style as the
  // Hammer Slug's round 3: inside a whole ring of the game's crystals in bloom's pink, raising what it has: it has no claws, so it rears (its action's rearing, its head lifted)
  // and raises its front pair of stake legs (P.raise: this render only; the game's model is not changed). The bloom energy card's garden behind.
  coralcrab_stakering: {
    style: 'tech', form: 923, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 923,
    pose: { t: 1.124, act: 1 }, yaw: 0.9, raise: { seg: 40, stake: 150, fwd: 25 },
    ring: { n: 12, r: 1.35, h: [0.3, 1.0], w: 0.12, dim: [0.4, 0.2] },
    tone: { sky: '#14030c', hz: ['rgba(58,10,38,0)', 'rgba(80,16,52,0.85)', '#3a0a26'], halo: 'rgba(10,2,6,1)', white: '255,230,242', ringWhite: '#ffe6f2', star: '255,236,246', vig: 'rgba(10,2,6,0.6)', foot: ['rgba(12,3,8,0)', 'rgba(12,3,8,0.65)'], worldK: 0.8, ringGlow: [0.4, 0.15] },
    lights: { hemi: [0xd0a0b8, 0x1a0610, 0.45], key: [0xfff0f6, 1.0], rim: 2.4, back: 1.4, low: [0xff7ab8, 2.2, 0, 0.4, 2.2] },
    cam: { pos: [0.7, 1.15, 6.3], look: [-0.15, 0.2, 0], fov: 38, roll: -0.18 },
  },  // ROUND 2 (the owner, 2026-11-17: "The Stone Petal has his arms completely 180 degrees in the air, when in reality he should only be moving his shoulder ... Upper arm, and he has his
  // forearm still angled towards the ground"): each front leg lifts at its shoulder only (its short upper segment raised, up and a little out), bent at its knee (the elbow), the stake
  // (the forearm) still angled down toward the ground, its point hanging down. Everything else as round 1.
  coralcrab_stakering_r2: {
    style: 'tech', form: 923, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 923,
    pose: { t: 1.124, act: 1 }, yaw: 0.9, raise: { seg: 75, stake: 22, fwd: 10, lighten: 0x12060c },
    ring: { n: 12, r: 1.35, h: [0.3, 1.0], w: 0.12, dim: [0.4, 0.2] },
    tone: { sky: '#14030c', hz: ['rgba(58,10,38,0)', 'rgba(80,16,52,0.85)', '#3a0a26'], halo: 'rgba(10,2,6,1)', white: '255,230,242', ringWhite: '#ffe6f2', star: '255,236,246', vig: 'rgba(10,2,6,0.6)', foot: ['rgba(12,3,8,0)', 'rgba(12,3,8,0.65)'], worldK: 0.8, ringGlow: [0.4, 0.15] },
    lights: { hemi: [0xd0a0b8, 0x1a0610, 0.45], key: [0xfff0f6, 1.0], rim: 2.4, back: 1.4, low: [0xff7ab8, 2.2, 0, 0.4, 2.2] },
    cam: { pos: [0.7, 1.15, 6.3], look: [-0.15, 0.2, 0], fov: 38, roll: -0.18 },
  },
  // ROUND 3 (the owner, 2026-12-25: STONEPETAL is a stone tulip, design No. 955, docs/STONEPETAL-TULIP.md; "Draw the STAKE RING card and show me first"): the same style, ring and garden, its new
  // model inside: it has no claws or legs, so it rocks back on its heel (its body slam's wind-up) and raises its grass, stood on end as when it digs in.
  coralcrab_stakering_r3: {
    style: 'tech', form: 955, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 955,
    pose: { t: 0.65, act: 1, v: { dig: 0.55, open: 0 } }, yaw: 0.3, ink: 0.013,   // (ink: the black outline the owner asked for on its grass, as the 3D view draws it, round every part of it)
    ring: { n: 12, r: 1.42, h: [0.3, 0.95], w: 0.12, dim: [0.4, 0.2] },
    tone: { sky: '#14030c', hz: ['rgba(58,10,38,0)', 'rgba(80,16,52,0.85)', '#3a0a26'], halo: 'rgba(10,2,6,1)', white: '255,230,242', ringWhite: '#ffe6f2', star: '255,236,246', vig: 'rgba(10,2,6,0.6)', foot: ['rgba(12,3,8,0)', 'rgba(12,3,8,0.65)'], worldK: 0.8, ringGlow: [0.4, 0.15] },
    lights: { hemi: [0xc8a8b8, 0x1a0a14, 0.32], key: [0xfff0f6, 0.75], rim: 1.7, back: 1.0, low: [0xff7ab8, 0.9, 0, 0.4, 2.2] },
    cam: { pos: [0.8, 1.7, 8.2], look: [-0.05, 0.42, 0], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 2 (the owner, 2026-11-17: "Continue") ----------
  // THE VOIDSTAR (flux Mage, evolved form 'voidstar', design No. 946: design/evolutions/bake.js JOBS, forms24.js _starfish) casting MAELSTROM (docs/COMBAT.md; the owner, 2026-11-12: "a little
  // maelstrom AoE effect that throws like purple crystals everywhere"), in the Mage style as the Ember Hood's: its pose the reach as the swirl opens (the sheet's extra block, column 22:
  // lift 1, thrust 1: the arms that face the enemy lifted and thrust at it); charged with the void (VOID_MAGE, below); the swirl of crystals in the very front of the card, at the lens.
  voidstar_maelstrom: {
    style: 'void', form: 946, color: '#9933ff', rim: '#b366ff', fx: '#9933ff', world: 'flux', seed: 946,
    pose: { t: 0.55, act: 0, v: { lift: 1, thrust: 1 } }, yaw: 0.25,   // (its front, the arms that reach, turned to the lens: the enemy's place)
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 4, -1.4, 0.5, 3.4] },
    cam: { pos: [1.4, 1.6, 6.6], look: [-0.5, 0.12, 1.2], fov: 42, roll: -0.27 },   // (above it and looking down past it to the floor in front, so its five arms and its orb read up on the right and the swirl fills the middle left; rolled as the Ember Hood's)
    swirl: { at: [-0.42, 0.06], r: 1.0, arms: 3, per: 7, thrown: 18, size: 0.17, nearBlur: 2.2,
      lens: [{ w: 5, pts: [[-20, 100], [30, 170], [60, 245]] }, { w: 3.5, pts: [[-20, 450], [40, 400], [90, 340]] }],   // (the nearest filaments: down the left edge into the eye, and up from the lower left; each ends at the eye) cast: [0.6, 0.27],   // (the swirl's middle on the floor where the ray through this point of the picture (-1..1) meets it; its radius, world units)
      near: [[-0.85, 0.75, 1.3, 0.16, 0.6], [0.9, 0.85, 1.5, 0.13, -0.4], [-0.95, -0.2, 1.2, 0.12, 2.2], [0.7, 0.2, 1.7, 0.08, 1.0], [-0.55, 0.95, 2.0, 0.07, -1.2]] },   // (the nearest crystals, flying past the lens: [x, y on the picture, distance, size, turn])
  },
  // THE IGLOO SKATER (ice Technician, evolved form 'igloo', design No. 857: design/evolutions/bake.js JOBS, forms31.js _iglooBricks) for SKATE CHARGE, in the Technician style as the Hammer
  // Slug's round 3: inside a whole ring of the game's crystals in ice's colour, raising what it has: it has no claws or arms, only its four diamonds (its skates) set under its box of
  // bricks, so it rears its front end up (P.rear: its body is fitted bricks, rigid, so the whole of it tips back), its front diamonds lifted off the ice, still pointing down.
  // The ice energy card's glacier under its aurora behind.
  igloo_skatecharge: {
    style: 'tech', form: 857, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 857,
    pose: { t: 0.4, act: 0 }, yaw: 1.05, rear: 0.5, lift: 0.12,   // (side-on, its front to the right: its back diamonds on the ice, its front end and front diamonds raised)
    ring: { n: 12, r: 1.6, h: [0.3, 1.1], w: 0.13, dim: [0.35, 0.15] },   // (dimmed as the Stonepetal's: ice's pale blue whites the crystals out otherwise)
    tone: { sky: '#020818', hz: ['rgba(12,42,74,0)', 'rgba(20,60,100,0.85)', '#0c2a4a'], halo: 'rgba(0,6,16,1)', white: '225,245,255', ringWhite: '#e0f4ff', star: '235,248,255', vig: 'rgba(0,4,12,0.6)', foot: ['rgba(2,8,18,0)', 'rgba(2,8,18,0.65)'], worldK: 0.6, ringGlow: [0.35, 0.15] },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xf0f8ff, 1.0], rim: 2.4, back: 1.4, low: [0x99ddff, 1.2, 0, 0.6, 1.8] },
    cam: { pos: [1.2, 1.5, 7.4], look: [-0.1, 0.05, 0], fov: 38, roll: -0.18 },   // (above the ring, rolled about 10 degrees, as the Hammer Slug's, the whole ring in the card)
  },
  // THE SEEPER (toxic Brawler, evolved form 'seeper', design No. 936: design/evolutions/bake.js JOBS, forms22.js _walker) with TOXIC STOMP (docs/COMBAT.md: "it stomps: every enemy within
  // 1.5 tiles"; it plays the Seeper's own leg stomp, goo thrown out of its caldera), in the Brawler style as the Frost Maw's round 3: TOXIC STOMP over ERUPTION, as the stomp comes down
  // head-on: its front foot slams down on the lens (the enemy's place), and the card's glass breaks where it lands. Its pose: the stomp block (its sheet's columns 16-23: v up, fwd,
  // lean, splat), between its leg raised highest and the slam. The toxic energy card's swamp behind.
  seeper_stomp: {
    style: 'brawler', form: 936, color: '#66ff66', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 936,
    pose: { t: 0.3, act: 0, v: { up: 0.3, fwd: 0.42, lean: 0.02, splat: 0 } }, yaw: -0.8, hit: [0.456, 0.468], glass: 'slabs', pieces: 'clear', powder: 0,
    clear: [[120, 235, 55], [240, 120, 85], [260, 240, 55], [350, 220, 50], [150, 325, 40]],   // (its eye, its cone, its stomping leg, its shell's side and its front legs: no flying piece lands on them)   // (yaw: its stomping leg, which reaches forward and out at 45 degrees, aimed at the lens)
    lights: { hemi: [0x90c090, 0x041a06, 0.55], key: [0xf0fff0, 1.15], rim: 3.0, back: 1.5, low: [0x66ff66, 1.5, 0, 1.4, 1.6] },
    cam: { pos: [0.0, 0.3, 3.2], look: [-0.25, 0.36, 0.3], fov: 50, roll: -0.22 },
    goo: { from: [0.54, 0.15], n: 10, splash: 18, flash: 70 }, through: 36,   // (the stomp's goo (docs/COMBAT.md: "goo thrown out of its caldera"): drops flung up out of its caldera (from, on the picture) and a splash where the foot lands)
    tone: { sky: '#020902', hz: ['rgba(10,42,10,0)', 'rgba(16,64,14,0.85)', '#0a2a0a'], hot: '210,255,200', halo: 'rgba(0,8,0,1)', chip: ['#4a6a40', '#1a2a14', '#040a03', 'rgba(102,255,102,0.35)'], vig: 'rgba(0,6,0,0.65)', foot: ['rgba(1,8,1,0)', 'rgba(1,8,1,0.7)'], dim: 0.35, glow: 0.25, edge: [3, 0.8, '#9dff80'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },   // (low on the floor where the foot will land, the enemy's place, looking up at it; rolled as the Frost Maw's)
  },
  // ---------- FOLLOWERS, ROUND 3 (2026-11-17: the owner of round 2, "I love those cards. Keep going.") ----------
  // THE RIMESTAR (ice Mage, evolved form 'rimestar', design No. 940: design/evolutions/bake.js JOBS, forms32.js _rimestar) casting ICICLE VOLLEY (docs/COMBAT.md: "three icicles in a fan at the
  // nearest enemy"; the owner, 2026-11-12: "it turns into a fan and it shoots crystals at the enemy"), in the Mage style as the Ember Hood's: its pose the fan's release (the sheet's second extra
  // block, column 30: the fan at full, a crystal at each blade's tip, three thrown; its haze lighter than the sheet's 0.52, so the blades read); charged with frost (ICE_MAGE, below); the game's
  // own icicles flying off the fan at the lens, in the very front of the card. The ice energy card's glacier behind.
  rimestar_volley: {
    style: 'ice', form: 940, color: '#7fd6ff', rim: '#99ddff', fx: '#7fd6ff', world: 'ice', seed: 940,
    pose: { t: 0.55, act: 0, v: { fan: 1, cry: 1, rot: 4.9, blur: 0.3, go: 0.5 } }, yaw: 0.45,
    lights: { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xf0f8ff, 1.0], rim: 2.4, back: 1.3, low: [0x9fe8ff, 2, -0.6, 1.6, 3.0] },
    cam: { pos: [2.2, 1.1, 7.8], look: [-0.8, 0.3, 0], fov: 38, roll: -0.27 },   // (it up on the right, the volley flying out to the left above the name plate; rolled as the Ember Hood's)
    volley: { icicles: [[0.05, 0.02, 2.1, 0.88, 0.3, -0.1], [-0.22, 0.58, 3.4, 0.85, 1.1, 0.1], [0.04, 0.33, 4.8, 0.8, 2.0, 0]],   // (each: [x, y on the picture, distance, size, roll, its turn in the fan])
      screen: [3.35, 1.5], near: [[-0.8, 0.8, 1.4, 0.35, 0.5, 0.15]], nearBlur: 3,   // (all flying left and a little down on the picture, and at the lens; one more at the lens, top left, out of focus)
      release: [-0.2, 1.1, 0.9], trail: 340, trailW: 18, dim: 0.5, floorDim: 0.45, glow: [0.5, 0.45], inner: 0.25, heartGlow: 0.1, burst: 0.5 },   // (the world, the floor and its own glow held down: a white follower on the snow)
  },
  // THE ELECTRO SKINK (electric Brawler, evolved form 'electroskink', design No. 905: design/evolutions/bake.js JOBS, forms36.js _electroSkink) with ZIGZAG DASH (docs/COMBAT.md: "it darts through the
  // nearest enemy within 4 tiles and on, a hop of 2.5 tiles at a time, 3 at most"), in the Brawler style as the Frost Maw's round 3 and the Seeper's: it dashes head-on at the lens, its action's
  // strike (act 1: reared, then lunging forward, its head thrust out), and the card's glass breaks where its snout hits. Its zigzag way behind it in lightning (ZIG_DASH). The storm behind.
  electroskink_zigzag: {
    style: 'brawler', form: 905, color: '#ffe033', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 905,
    pose: { t: 1.24, act: 1 }, yaw: -0.25, hit: [0.4, 0.47], glass: 'slabs', pieces: 'clear', powder: 0, through: 56,   // (yaw: its head at the lens, its body and its bolt of a tail running back up to the right; through: its head punched through the glass)
    clear: [[185, 280, 90], [300, 250, 70], [360, 170, 60], [390, 280, 50]],   // (its head, its body, its tail and its hind legs: no flying piece lands on them)
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.5], key: [0xfff6d8, 1.1], rim: 3.0, back: 1.5, low: [0xffe040, 1.5, 0, 0.6, 2.0] },
    cam: { pos: [0.0, 1.0, 4.3], look: [-0.6, -0.05, 0.6], fov: 42, roll: -0.22 },   // (a little above it, so its tail shows behind its body; rolled as the Frost Maw's)
    zig: { path: [[3.2, 0.05, -7], [-2.0, 0.05, -3.6], [0.2, 0.15, -0.6]], band: 22, w: 2.6, flash: 120, forks: 5, edgeArcs: 8 },   // (its last two hops, on the floor behind it)
    tone: { sky: '#0a0814', hz: ['rgba(26,22,48,0)', 'rgba(40,34,64,0.85)', '#1a1630'], hot: '255,250,200', halo: 'rgba(4,2,10,1)', chip: ['#5a5470', '#2a2638', '#08060e', 'rgba(255,238,51,0.35)'], vig: 'rgba(6,4,14,0.65)', foot: ['rgba(6,4,14,0)', 'rgba(6,4,14,0.7)'], dim: 0.35, glow: 0.3, edge: [3, 1.0, '#fff27a'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // THE THERMITE BURROWER (fire Technician, evolved form 'thermite', design No. 855: design/evolutions/bake.js JOBS, forms31.js _thermiteBlack, the bear) for MAGMA VENT, in the Technician style as the
  // Hammer Slug's round 3 and the Igloo Skater's: inside a whole ring of the game's crystals in fire's colour, raising what it has: it is a bear-like tank animal on four clawed paws with a drill
  // for a snout, so it rears up as a bear does (P.rear: the whole model tipped back, its hind paws on the floor), its front paws lifted off it, still hanging down, its drill raised. Its action
  // pose (act 1: the drill turning, its tip white-hot, sparks off it). The fire energy card's lava cave behind.
  thermite_magmavent: {
    style: 'tech', form: 855, color: '#ff3300', rim: '#ff6a3a', fx: '#ff4a1a', world: 'fire', seed: 855,
    pose: { t: 1.2, act: 0.35 }, yaw: 1.0, rear: 0.8, lift: 0.15,   // (its action a third of the way in: the drill turning, its tip hot, not yet white; turned side-on, its drill to the right; reared about 46 degrees)
    ring: { n: 12, r: 1.35, h: [0.3, 1.0], w: 0.12, dim: [0.5, 0.35] },   // (dimmed as the Stonepetal's: under the white key light fire's red turned the crystals pale yellow)
    tone: { sky: '#120201', hz: ['rgba(60,11,5,0)', 'rgba(90,20,6,0.85)', '#3c0b05'], halo: 'rgba(10,2,0,1)', white: '255,225,190', ringWhite: '#ffe0c8', star: '255,236,210', vig: 'rgba(10,2,1,0.6)', foot: ['rgba(10,2,1,0)', 'rgba(10,2,1,0.65)'], worldK: 0.6, ringGlow: [0.5, 0.25],
      dim: 0.3, floorDim: 0.35, edge: [3, 0.9, '#ff8a4a'] },   // (the world and the glowing floor held down, a thin bright edge round its black body: a dark follower on a dark-red cave)
    lights: { hemi: [0x8a6a60, 0x1a0602, 0.45], key: [0xffeee0, 1.1], rim: 2.6, back: 1.4, low: [0xff5a14, 1.2, 0, 0.6, 2.0] },
    cam: { pos: [1.2, 1.75, 7.3], look: [-0.05, 0.0, 0], fov: 37, roll: -0.18 },   // (above the ring, rolled about 10 degrees, as the Hammer Slug's, the whole ring in the card)
  },
  // THE RIFT MIMIC (flux Brawler, evolved form 'mimic', design No. 937: design/evolutions/bake.js JOBS, forms6.js _groundDesign, stab) with RIFT IMPALE (docs/COMBAT.md: "it glitches out and pops up under
  // the nearest enemy it can see within 5 tiles, impaling it"), in the Brawler style as the Frost Maw's round 3: RIFT IMPALE over GRAVITY SLAM, as the impale comes up at the lens (its big shard thrust
  // up at the enemy above it, the camera) while GRAVITY SLAM flattens it on the floor, away from the glass. Its pose: its own big shard risen out of the blob and tipped at the enemy (the sheet's
  // extra block, v up, tilt), the shard's point striking the glass; it glitching back into being (RIFT_GLITCH). The flux energy card's void behind.
  mimic_riftimpale: {
    style: 'brawler', form: 937, color: '#9933ff', rim: '#b366ff', fx: '#b366ff', world: 'flux', seed: 937,
    pose: { t: 0.3, act: 0, v: { up: 0.45, tilt: 1, grow: 1 } }, yaw: 0.8, hit: [0.718, 0.158], glass: 'slabs', pieces: 'clear', powder: 0, through: 30,   // (its big shard half risen out of it and tipped at the enemy; turned so the shard thrusts up across the card to the upper right; through: the shard's point punched through the glass)
    clear: [[190, 250, 40], [240, 195, 40], [285, 145, 35], [240, 340, 110], [110, 380, 70], [380, 330, 60]],   // (its shard along its length, and its blob: no flying piece lands on them)
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 1.5, 0, 1.2, 2.0] },
    cam: { pos: [1.05, 1.2, 3.05], look: [0.1, 0.45, 0.2], fov: 56, roll: -0.22 },   // (close and a little above it, the enemy's place over it; rolled as the Frost Maw's)
    glitch: { n: 6, h: 9, shift: 22, strips: 10, rift: [0, 0.02, 0, 1.25], flash: 110 },   // (slices knocked sideways, strips of violet beside it, the rift on the floor round it)
    tone: { sky: '#06030e', hz: ['rgba(40,12,80,0)', 'rgba(46,14,90,0.8)', '#14062a'], hot: '241,227,255', halo: 'rgba(4,1,10,1)', chip: ['#4a3a6a', '#1e1430', '#06030c', 'rgba(153,51,255,0.35)'], vig: 'rgba(6,2,14,0.65)', foot: ['rgba(6,2,14,0)', 'rgba(6,2,14,0.7)'],
      dim: 0.45, glow: 0.9, edge: [2, 1.0, '#f0dcff'] },   // (the void dimmed, a strong violet glow and a bright edge round it: its near-black shard stands out against the void as a silhouette)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // ---------- FOLLOWERS, ROUND 4 (2026-11-17: the owner of round 3, "They're awesome.") ----------
  // THE HORNSHELL (core Mage, evolved form 'hornshell', design No. 942: design/evolutions/bake.js JOBS, forms13.js _fatDragger) casting ECHO PULSE (docs/COMBAT.md: "every enemy within 4 tiles", its
  // wind-up broken), in the Mage style as the Ember Hood's: its pose the pulse's release (the sheet's extra block, column 22: its tentacles drawn into the jar, a ring of water spreading round it);
  // turned so its mouth and horn face out to the left of the lens; charged with the core (CORE_MAGE, below); the pulse's rings sent out of its mouth at the lens, in the very front of the card.
  // The core energy card's reactor lattice behind.
  hornshell_echopulse: {
    style: 'core', form: 942, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 942,
    pose: { t: 0.55, act: 0, v: { pull: 1, ring: 0.2 } }, yaw: -0.8,   // (its jar lies on its side: turned so its mouth and horn face left, toward the lens)
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.5], key: [0xf0fffa, 1.0], rim: 2.6, back: 1.4, low: [0x19e6c1, 2, -0.6, 1.6, 3.0] },
    cam: { pos: [3.0, 1.7, 5.4], look: [-0.35, 0.05, -0.2], fov: 38, roll: -0.27 },   // (rolled as the Ember Hood's; aimed low, so its body sits above the name plate)
    pulse: { rings: [1.1], near: [], mouth: [0.12, 0.95, -0.12], edge: [3, 0.9, '#7fffe6'],   // (rings: the pulse's ring on the floor round it; mouth: its jar's mouth, where its inner light is strongest)
      echo: { from: [0.12, 0.95, -0.12], to: [0.4, 1.05, 4.4], rings: [[0.3, 0.4, 4, 0.8], [0.52, 0.6, 7, 0.95], [0.74, 0.85, 10, 1], [0.93, 1.2, 16, 1]], blurFrom: 0.9, film: 0.1 },   // (each ring: [how far along its way, radius, width, strength]; the nearest out of focus)
      lens: [[0.08, 0.1, 30, 0.3], [0.9, 0.06, 22, 1.0], [0.04, 0.52, 18, 0.6]] },   // (hex shards of light at the lens, out of focus: [x, y on the picture, size, turn])
  },
  // THE STATIC ORB (electric Brawler, evolved form 'staticorb', design No. 791: design/evolutions/bake.js JOBS, forms28.js _orbBrawler) with SONIC ROLL (docs/COMBAT.md; STATIC RUSH renamed: an instant dash
  // to the nearest enemy, a stun, a shock jumping on), in the Brawler style as the Frost Maw's round 3 and the Electro Skink's: SONIC ROLL over CAPACITOR DISCHARGE, as the roll rams head-on at the lens
  // while the discharge stands still storing charges. Its action pose (act 1: its tread spinning, its core flared, static arcing), turned a little so its amber core shows through its open shell,
  // and the card's glass breaks where its tread band hits. Its way behind it in lightning (ZIG_DASH). The storm behind.
  staticorb_sonicroll: {
    style: 'brawler', form: 791, color: '#ffe033', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 791,
    pose: { t: 0.3, act: 1 }, yaw: -0.45, hit: [0.3, 0.4], glass: 'slabs', pieces: 'clear', powder: 0, through: 40,
    clear: [[135, 250, 75], [250, 250, 60], [195, 115, 50], [320, 100, 50], [95, 140, 40]],   // (its tread band, its core, its two brackets: no flying piece lands on them; through: the band punched through the glass)
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.5], key: [0xfff6d8, 1.1], rim: 3.0, back: 1.5, low: [0xffe040, 0, 0.6, 2.0, 2.0] },
    cam: { pos: [0.3, 1.3, 5.0], look: [0, 0.4, 0], fov: 44, roll: -0.22 },   // (rolled as the Frost Maw's; aimed low, so its body sits above the name plate)
    zig: { path: [[4.5, 0.05, -9], [2.0, 0.08, -4], [0.5, 0.1, -0.4]], band: 34, w: 3.2, flash: 120, forks: 6, edgeArcs: 10 },   // (its roll behind it, on the floor: from far back on the right, in to it; it is straight in the game, a slight bend here so it shows past its body)
    tone: { sky: '#0a0814', hz: ['rgba(26,22,48,0)', 'rgba(40,34,64,0.85)', '#1a1630'], hot: '255,250,200', halo: 'rgba(4,2,10,1)', chip: ['#5a5470', '#2a2638', '#08060e', 'rgba(255,238,51,0.35)'], vig: 'rgba(6,4,14,0.65)', foot: ['rgba(6,4,14,0)', 'rgba(6,4,14,0.7)'], dim: 0.35, glow: 0.3, edge: [3, 1.0, '#fff27a'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // THE GOO PROXY (flux Technician, evolved form 'gooproxy', design No. 853: design/evolutions/bake.js JOBS, forms31.js _gooFrog) for PHASE SWAP, in the Technician style as the Hammer Slug's round 3:
  // inside a whole ring of the game's crystals in flux's colour, raising what it has. Its model is a frog's head of violet goo with two bulging eyes, sitting in a black ring with four spikes at its
  // quarters: it has no legs or claws, so it rears up (P.rear: the ring rigid, the whole of it tipped back) and raises the two spikes at its sides at their root, as arms (P.spikes: this render only,
  // the game's model is not changed). Its action pose (act 1: its head puffed, its eyes popped). The flux energy card's void behind.
  gooproxy_phaseswap: {
    style: 'tech', form: 853, color: '#9933ff', rim: '#b366ff', fx: '#9933ff', world: 'flux', seed: 853,
    pose: { t: 0.4, act: 1 }, yaw: 0.15, rear: 0.35, lift: 0.08, spikes: { up: 1.0 },   // (reared about 20 degrees; its side spikes turned up about 57 degrees at their root, from leaning down a little to pointing up and out)
    ring: { n: 12, r: 1.0, h: [0.25, 0.8], w: 0.1, dim: [0.4, 0.2] },   // (dimmed as the Stonepetal's: under the white key light flux's violet whitened the crystals)
    tone: { sky: '#06030e', hz: ['rgba(40,12,80,0)', 'rgba(46,14,90,0.8)', '#14062a'], halo: 'rgba(4,1,10,1)', white: '235,220,255', ringWhite: '#ecdcff', star: '241,227,255', vig: 'rgba(6,2,14,0.6)', foot: ['rgba(6,2,14,0)', 'rgba(6,2,14,0.65)'], worldK: 0.6, ringGlow: [0.5, 0.25] },
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 1.2, 0, 0.6, 2.0] },
    cam: { pos: [1.0, 1.75, 5.3], look: [0, 0.05, 0], fov: 38, roll: -0.18 },   // (above the ring, rolled about 10 degrees, as the Hammer Slug's, the whole ring in the card)
  },
  // ROUND 2 (the owner, 2026-12-26: GOO PROXY is the lens, design No. 963, docs/GOO-PROXY-LENS.md; "Draw his new attack card and show me first"): the same style, ring and void, its new body. It has no
  // claws: what it raises is its three little ones, risen in an arc over it (P.kin: [x, y, z, size, turn] each, in the model's own units; this render only), all looking out at you.
  gooproxy_phaseswap_r2: {
    style: 'tech', form: 963, color: '#9933ff', rim: '#b366ff', fx: '#9933ff', world: 'flux', seed: 853, whole: true,
    pose: { t: 0.0, act: 0 }, yaw: 0.0, rear: -0.1, lift: -0.36,
    kin: [[-0.38, 0.33, 0.06, 0.38, 0.1], [0.0, 0.52, -0.02, 0.33, 0], [0.38, 0.36, 0.06, 0.36, -0.15]],
    ring: { n: 12, r: 1.75, h: [0.35, 1.05], w: 0.14, dim: [0.4, 0.2] },
    tone: { sky: '#06030e', hz: ['rgba(40,12,80,0)', 'rgba(46,14,90,0.8)', '#14062a'], halo: 'rgba(4,1,10,1)', white: '235,220,255', ringWhite: '#ecdcff', star: '241,227,255', vig: 'rgba(6,2,14,0.6)', foot: ['rgba(6,2,14,0)', 'rgba(6,2,14,0.65)'], worldK: 0.6, edge: [3, 0.9, '#c79aff'], ringGlow: [0.5, 0.25] },
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 1.2, 0, 0.6, 2.4] },
    cam: { pos: [1.0, 1.9, 7.6], look: [-0.12, 0.42, 0], fov: 38, roll: -0.18 },
  },
  // PHASE FIELD, his new Secondary's own picture (the owner, 2026-12-26: "Draw the PHASE FIELD card and show me first"; docs/TECHNICIAN-SECONDARIES.md: 7 hexes, everyone in it moves only 1 hex a MOVE):
  // the same body, style, ring and void, seen from higher up, so the field shows: the 7 hexes on the floor in the ring, its ripples and its wavering strands (P.field, in TECH: the look the game
  // gives it, docs/EFFECTS.md), his three little ones raised over it, each pouring its light down on a hex.
  gooproxy_phasefield: {
    style: 'tech', form: 963, color: '#9933ff', rim: '#b366ff', fx: '#9933ff', world: 'flux', seed: 9631, whole: true,
    pose: { t: 0.0, act: 0 }, yaw: 0.04, rear: 0.16, lift: -0.12,
    kin: [[-0.47, 0.24, 0.1, 0.35, 0.12], [0.03, 0.435, -0.1, 0.29, 0], [0.47, 0.27, 0.1, 0.35, -0.12]],
    ring: { n: 12, r: 1.95, h: [0.3, 0.85], w: 0.13, dim: [0.36, 0.18], turn: 0.26 },
    field: { s: 0.62, lit: [0.2, 0.13, 0.17, 0.1, 0.2, 0.11, 0.16], ripples: [0.4], strands: 14, beams: [[-1.07, 0.0], [0, -1.07], [1.07, 0.0]] },   // (s: a hex's size, middle to corner; lit: each hex's light; beams: where each little one's light lands, [x, z])
    tone: { sky: '#0e0524', hz: ['rgba(40,12,80,0)', 'rgba(46,14,90,0.8)', '#14062a'], halo: 'rgba(4,1,10,1)', white: '235,220,255', ringWhite: '#ecdcff', star: '241,227,255', vig: 'rgba(6,2,14,0.6)', foot: ['rgba(6,2,14,0)', 'rgba(6,2,14,0.65)'], worldK: 0.6, edge: [3, 0.9, '#c79aff'], ringGlow: [0.45, 0.2] },
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 1.6, 0, 0.5, 2.2] },
    cam: { pos: [0.9, 4.1, 8.3], look: [-0.06, -0.09, 0], fov: 38, roll: -0.18 },
  },
  // THE THORNWHIP (bloom Mage, evolved form 'shrub', design No. 921: design/evolutions/bake.js JOBS, forms39.js _bloomShrub) with BRIAR SWEEP (docs/COMBAT.md: it sweeps its whip in a circle, every enemy
  // within 2 tiles, leaves, petals and thorns shaken off), in the Mage style as the Ember Hood's: BRIAR SWEEP over SEEDFALL, as SEEDFALL is a heal (it hurts no enemy) while the sweep throws its
  // petals, leaves and thorns out at the lens. Its pose: its action with its vines whipped out along the floor (pr 0.56, just after the crack); charged with bloom (BLOOM_MAGE, below). The bloom
  // energy card's garden behind.
  shrub_briarsweep: {
    style: 'bloom', form: 921, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 921,
    pose: { t: 1.24, act: 1 }, yaw: -0.6,   // (its vines struck out to the left of the lens)
    lights: { hemi: [0xd0a0b8, 0x1a0610, 0.5], key: [0xfff0f6, 1.0], rim: 2.4, back: 1.3, low: [0xff7ab8, 2, -0.6, 1.6, 3.0] },
    cam: { pos: [2.4, 1.5, 8.4], look: [-0.9, 0.1, 0], fov: 40, roll: -0.27 },   // (rolled as the Ember Hood's; it up on the right, the sweep out to the left; aimed low, so its whip sits above the name plate)
    sweep: { arc: [2.3, -2.4, 1.0], n: 110, scale: 1.6, edge: [3, 0.6, '#ffc2e0'],   // (arc: the sweep on the floor round it, [radius, from, to] radians; n: the pieces along it)
      mid: [[0.2, 0.3, 26, 0, -2.6], [0.1, 0.44, 30, 1, -2.9], [0.32, 0.19, 20, 2, -2.4], [0.25, 0.47, 22, 2, 2.9], [0.38, 0.34, 16, 1, -2.2], [0.07, 0.21, 20, 1, -2.8], [0.46, 0.24, 12, 0, -2.0]],   // (nearer pieces, in focus: [x, y, size, kind (0 petal, 1 leaf, 2 thorn), way])
      lens: [[0.12, 0.14, 30, 0, 0.6], [0.86, 0.06, 18, 2, 2.2], [0.04, 0.62, 26, 1, -0.4], [0.5, 0.05, 14, 0, 1.4], [0.3, 0.6, 22, 0, 2.0]] },   // (at the lens, out of focus)
  },
  // THE SUNDEW (bloom Brawler, evolved form 'sundew', design No. 925: design/evolutions/bake.js JOBS, forms37.js _sundewPitcher, sting) for SWEET SCENT (docs/COMBAT.md: a lure, no damage), in the Brawler style
  // as the Frost Maw's round 3: SWEET SCENT has no blow of its own, so the impact is its own body's strike, its blade-leaf's sting (its action: the stem arching over from behind like a scorpion's tail
  // to stab with the blade), caught as the blade swings down at the lens, the card's glass breaking at its point. The bloom energy card's garden behind.
  sundew_sweetscent: {
    style: 'brawler', form: 925, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 925,
    pose: { t: 1.195, act: 1 }, yaw: 0.2, hit: [0.765, 0.425], glass: 'slabs', pieces: 'clear', powder: 0, through: 28,   // (its sting's swing, just before the stab lands; through: the blade's point punched through the glass)
    clear: [[150, 250, 80], [290, 180, 45], [200, 95, 35], [150, 110, 40], [245, 300, 40]],   // (its flower, its blade, the head of its stem, its roots: no flying piece lands on them)
    sting: { flash: 80, sparks: 60, drops: 10, petals: 6 },
    lights: { hemi: [0xd0a0b8, 0x1a0610, 0.55], key: [0xfff0f6, 1.1], rim: 3.0, back: 1.5, low: [0xff7ab8, 1.5, 0, 1.2, 2.0] },
    cam: { pos: [-0.2, 0.95, 3.5], look: [0.35, 0.25, 0], fov: 52, roll: -0.22 },   // (low in front of it, the enemy's place, its blade swinging down at the lens; rolled as the Frost Maw's)
    tone: { sky: '#14030c', hz: ['rgba(58,10,38,0)', 'rgba(80,16,52,0.85)', '#3a0a26'], hot: '255,230,242', halo: 'rgba(10,2,6,1)', chip: ['#7a4a5e', '#3a1a2a', '#0a0306', 'rgba(255,122,184,0.35)'], vig: 'rgba(10,2,6,0.65)', foot: ['rgba(12,3,8,0)', 'rgba(12,3,8,0.7)'], dim: 0.35, glow: 0.3, edge: [3, 0.9, '#ffc2e0'] },   // (the garden dimmed, a pink glow and a pale-pink edge round it: its dark blade-leaf and stem read against the garden)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // ---------- FOLLOWERS, ROUND 5 (2026-11-17: the owner of round 4, "Keep going"): the last four ----------
  rotshard_rottendecoy: {
    style: 'toxic', form: 945, color: '#14c040', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 945,
    pose: { t: 0.55, act: 0, v: { split: 1, go: 0.45 } }, yaw: 0.6,
    decoy: { form: 101, at: [2.66, 0.37], sink: 0.35, yaw: 0.4, split: true, lightK: 0.32 },
    lights: { hemi: [0x90c090, 0x041a06, 0.5], key: [0xf0fff0, 1.0], rim: 2.6, back: 1.4, low: [0x66ff66, 1.5, 0, 1.6, 2.6] },
    cam: { pos: [-0.2, 1.5, 7.6], look: [0.8, 0.4, 0], fov: 40, roll: -0.27 },
    toxic: { dim: 0.4, floorDim: 0.5, glow: 0.5, inner: 0.3, edge: [3, 0.6, '#b8ff9a'], blackEdge: [2, 0.55, '#c8d4cc'], bodyArcs: 4, edgeArcs: 12, bubbles: 16,
      burst: { from: [0.47, 0.57], dir: -1.95, spread: 2.8, reach: 330, n: 45, flash: 80 }, maxY: 0.6,   // (the poison thrown up out of its pool where the crystal tears free)
      mid: [[0.5, 0.22, 11, -1.2], [0.6, 0.36, 8, -0.6], [0.42, 0.12, 9, -1.8], [0.68, 0.17, 7, -0.9]],   // (nearer drops, in focus, flying at the lens in the gap between it and the decoy)
      lensDrops: [[0.13, 0.09, 30, -2.2], [0.93, 0.33, 22, -0.5], [0.64, 0.04, 16, -1.3], [0.03, 0.6, 20, 2.6]], lensBubbles: [[0.8, 0.12, 24], [0.32, 0.03, 14]], lensBlur: 3.5,
      lens: [{ w: 4.5, pts: [[470, 160], [410, 110], [380, 40], [330, -10]], forks: 3 }, { w: 3.5, pts: [[-20, 140], [25, 80], [15, 20], [60, -10]], forks: 2 }] },
  },
  // ROUND 2 (2026-12-26): the same picture with the dirt lying flat (the owner, of the Rotshard: "He's supposed to be tilted, but the little thing on the ground, which is like the dirt around him, should be flat."): No. 945 as it is now, the decoy the same model
  rotshard_rottendecoy_r2: {
    style: 'toxic', form: 945, color: '#14c040', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 945,
    pose: { t: 0.55, act: 0, v: { split: 1, go: 0.45 } }, yaw: 0.6,
    decoy: { form: 945, at: [2.66, 0.37], sink: 0.1, yaw: 0.4, split: true, lightK: 0.32 },
    lights: { hemi: [0x90c090, 0x041a06, 0.5], key: [0xf0fff0, 1.0], rim: 2.6, back: 1.4, low: [0x66ff66, 1.5, 0, 1.6, 2.6] },
    cam: { pos: [-0.2, 1.5, 7.6], look: [0.8, 0.4, 0], fov: 40, roll: -0.27 },
    toxic: { dim: 0.4, floorDim: 0.5, glow: 0.5, inner: 0.3, edge: [3, 0.6, '#b8ff9a'], blackEdge: [2, 0.55, '#c8d4cc'], bodyArcs: 4, edgeArcs: 12, bubbles: 16,
      burst: { from: [0.47, 0.57], dir: -1.95, spread: 2.8, reach: 330, n: 45, flash: 80 }, maxY: 0.6,   // (the poison thrown up out of its pool where the crystal tears free)
      mid: [[0.5, 0.22, 11, -1.2], [0.6, 0.36, 8, -0.6], [0.42, 0.12, 9, -1.8], [0.68, 0.17, 7, -0.9]],   // (nearer drops, in focus, flying at the lens in the gap between it and the decoy)
      lensDrops: [[0.13, 0.09, 30, -2.2], [0.93, 0.33, 22, -0.5], [0.64, 0.04, 16, -1.3], [0.03, 0.6, 20, 2.6]], lensBubbles: [[0.8, 0.12, 24], [0.32, 0.03, 14]], lensBlur: 3.5,
      lens: [{ w: 4.5, pts: [[470, 160], [410, 110], [380, 40], [330, -10]], forks: 3 }, { w: 3.5, pts: [[-20, 140], [25, 80], [15, 20], [60, -10]], forks: 2 }] },
  },
  blightspider_venombite: {
    style: 'tech', form: 873, color: '#33dd55', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 873,
    pose: { t: 0.4, act: 1 }, yaw: 0.35, legs: { k: [2, 5], thigh: [0.5, 0.85, 0.35], shin: [0.25, -0.8, 0.55] },
    ring: { n: 12, r: 1.02, h: [0.25, 0.85], w: 0.1, dim: [0.4, 0.2] },
    tone: { sky: '#020902', hz: ['rgba(10,42,10,0)', 'rgba(16,64,14,0.85)', '#0a2a0a'], halo: 'rgba(0,8,0,1)', white: '225,255,215', ringWhite: '#e0ffd8', star: '235,255,230', vig: 'rgba(0,6,0,0.6)', foot: ['rgba(1,8,1,0)', 'rgba(1,8,1,0.65)'], worldK: 0.6, ringGlow: [0.45, 0.2],
      dim: 0.3, floorDim: 0.4, edge: [3, 0.9, '#b8ff9a'] },
    lights: { hemi: [0x90c090, 0x041a06, 0.5], key: [0xf0fff0, 1.1], rim: 2.6, back: 1.4, low: [0x66ff66, 1.2, 0, 0.6, 2.0] },
    cam: { pos: [0.8, 1.55, 5.3], look: [0, -0.15, 0], fov: 38, roll: -0.18 },
  },
  hovershell_shockzap: {
    style: 'tech', form: 882, color: '#ffe033', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 882,
    pose: { t: 1.23, act: 1 }, yaw: 0.35, wings: { up: 0.75 },
    ring: { n: 12, r: 1.25, h: [0.28, 0.95], w: 0.11, dim: [0.35, 0.15] },
    tone: { sky: '#0a0814', hz: ['rgba(26,22,48,0)', 'rgba(40,34,64,0.85)', '#1a1630'], halo: 'rgba(4,2,10,1)', white: '255,250,210', ringWhite: '#fff8d0', star: '255,250,220', vig: 'rgba(6,4,14,0.6)', foot: ['rgba(6,4,14,0)', 'rgba(6,4,14,0.65)'], worldK: 0.6, ringGlow: [0.45, 0.2],
      dim: 0.3, floorDim: 0.4, edge: [3, 0.9, '#fff27a'] },
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.5], key: [0xfff6d8, 1.1], rim: 2.6, back: 1.4, low: [0xffe040, 1.2, 0, 0.6, 2.0] },
    cam: { pos: [0.8, 1.7, 6.4], look: [0, -0.05, 0], fov: 38, roll: -0.18 },
  },
  // THE MANTA RAY for SHOCK ZAP (the electric Technician since build 2026-11-17de, design No. 948: design/evolutions/forms42.js; the owner, 2026-11-24: "Make the pictures and cards").
  // In the Technician style as the Hover Shell's card above (approved; it still bakes as it was): inside the whole ring of crystals, in the storm's world. It has no claws or legs, so it
  // RAISES ITS WINGS (its own action's lift, held: pose.v.up), its crystals flaring and an arc jumping between them (pose.v.zap), its tails spread behind it. The ring wider than the Hover
  // Shell's: the manta is wider. whole: its picture alone (for its glow and edge) taken with every material on, as BLADE ROLL's (the ring's block leaves shared ones off).
  mantaray_shockzap: {
    style: 'tech', form: 948, color: '#ffe033', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 948, whole: true,
    pose: { t: 1.15, act: 1, v: { up: 1.1, zap: 1, whip: 0.35 } }, yaw: 1.15,
    ring: { n: 14, r: 1.65, h: [0.3, 1.0], w: 0.12, dim: [0.35, 0.15] },
    tone: { sky: '#0a0814', hz: ['rgba(26,22,48,0)', 'rgba(40,34,64,0.85)', '#1a1630'], halo: 'rgba(4,2,10,1)', white: '255,250,210', ringWhite: '#fff8d0', star: '255,250,220', vig: 'rgba(6,4,14,0.6)', foot: ['rgba(6,4,14,0)', 'rgba(6,4,14,0.65)'], worldK: 0.6, ringGlow: [0.45, 0.2],
      dim: 0.3, floorDim: 0.4, edge: [3, 0.9, '#c9b8ff'] },
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.5], key: [0xfff6d8, 1.1], rim: 2.6, back: 1.4, low: [0xffe040, 1.2, 0, 0.6, 2.0] },
    cam: { pos: [1.0, 5.2, 7.0], look: [-0.3, -0.25, -0.3], fov: 38, roll: -0.18 },
  },
  jellyram_wobbleslam: {
    style: 'brawler', form: 935, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 935,
    pose: { t: 0.3, act: 0 }, yaw: 0, rear: -0.4, lift: 0.7, hit: [0.47, 0.37], glass: 'slabs', pieces: 'clear', powder: 0, through: 40,
    clear: [[205, 150, 85], [205, 232, 62], [200, 320, 70], [310, 310, 40], [148, 350, 35]],   // (its glass head, its collar and its tentacles: no flying piece lands on them)
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.55], key: [0xf0fffa, 1.1], rim: 3.0, back: 1.5, low: [0x19e6c1, 0, 0.3, 1.5, 2.0] },
    cam: { pos: [0, 0.45, 4.2], look: [0, 0.95, 0.3], fov: 52, roll: -0.22 },
    tone: { sky: '#010a09', hz: ['rgba(4,38,31,0)', 'rgba(6,60,50,0.85)', '#04261f'], hot: '215,255,246', halo: 'rgba(0,8,6,1)', chip: ['#3a6a60', '#14302a', '#020a08', 'rgba(25,230,193,0.35)'], vig: 'rgba(1,10,9,0.65)', foot: ['rgba(1,10,9,0)', 'rgba(1,10,9,0.7)'], dim: 0.55, glow: 0.2, edge: [2, 1.0, '#e0fff8'] },   // (the reactor dimmed hard, a white edge: its see-through glass and jelly on the teal reactor)
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // ---------- FOLLOWERS, ROUND 11: THE WATER LINE (the owner, 2026-12-26: "draw the rest of the creatures"), each in its role's approved style, drafts to approve; their water is fx_water.js ----------
  // HYDRA STONE (No. 949) with WHIRLPOOL (the 18 hexes round it, each enemy hit and pulled 1 hex in): it in the eye of its whirlpool, the sea wound into a funnel round it (P.whirl), leaned toward the lens
  // as its body is (P.rear), its big crystal coming up through the glass, which breaks there.
  hydrastone_whirlpool: {
    style: 'brawler', form: 949, color: '#2f8cff', rim: '#8ccaff', fx: '#2f8cff', world: 'water', seed: 949,
    pose: { t: 0.9, act: 0 }, yaw: 0.3, rear: -0.36, hit: [0.455, 0.27], glass: 'slabs', pieces: 'clear', powder: 0, through: 64, clear: [[205, 235, 125]],
    blue: [0.36, 0.68, 1.02, 1.15],
    whirl: { rim: 3.0, h: [0.12, 1.7], twist: 1.15, slant: 0.36, streaks: 110, foam: 46, spray: 260,
      drops: [[0.93, 0.13, 9, -0.6, 1.4], [0.08, 0.27, 8, 2.6, 1.3], [0.82, 0.47, 7, 0.5, 1.4]], near: [[0.95, 0.4, 20, 0.2, 1.2], [0.05, 0.5, 17, 2.8, 1.2]] },
    lights: { hemi: [0x5a8ad0, 0x03102a, 0.18], key: [0xcfe4ff, 0.36], rim: 1.7, back: 0.7, low: [0x2f8cff, 0.4, 0, 1.2, 1.6] },
    cam: { pos: [0.1, 1.95, 6.3], look: [0.1, -0.62, 0], fov: 44, roll: -0.22 },
    tone: { sky: '#030b1c', hz: ['rgba(6,32,74,0)', 'rgba(10,52,110,0.8)', '#06204a'], hot: '225,243,255', halo: 'rgba(1,6,18,1)', chip: ['#eaf7ff', '#7cc0ff', '#1d5fd0', 'rgba(8,40,120,0.45)'], vig: 'rgba(1,5,16,0.65)', foot: ['rgba(2,8,22,0)', 'rgba(2,8,22,0.7)'], glow: 0.35, edge: [2.5, 1, '#e4f4ff'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // TIDESTRIDER (No. 950) with BOLT BARRAGE (three shots of water in a fan, each pushing 1 hex back): charged with water, reared back off its front blades as it fires, its three bolts bursting from its
  // diamond at the lens (P.bolts: fx_water.js), the nearest the front of the card.
  tidestrider_boltbarrage: {
    style: 'water', form: 950, color: '#2f8cff', rim: '#8ccaff', fx: '#2f8cff', world: 'water', seed: 950,
    pose: { t: 0.5, act: 0.6 }, yaw: -0.1, rear: 0.3, lift: 0.22, blue: [0.6, 0.85, 1.05],
    bolts: { len: 5.2, list: [[0.17, 0.43, 5.7, 0.21, 0.4], [0.52, 0.475, 4.9, 0.225, 1.6], [0.88, 0.41, 5.7, 0.2, 2.7]], leaps: 30, inner: 0.22,
      drops: [[0.9, 0.12, 7, -0.5, 1.4]], near: [[0.04, 0.5, 18, 2.6, 1.2], [0.97, 0.5, 15, 0.4, 1.2]] },
    lights: { hemi: [0x5a8ad0, 0x03102a, 0.3], key: [0xdcecff, 0.6], rim: 1.5, back: 1.0, low: [0x4fa4ff, 0.8, 0, 0.8, 1.8] },
    cam: { pos: [0.4, 1.75, 7.0], look: [-0.3, -0.5, 0], fov: 38, roll: -0.27 },
  },
  // DIVEPOD (No. 962, the turtle) with MURK (its 7 hexes clouded for 2 turns; no ranged attack passes through): inside the whole ring of 12 crystals, its paddles raised (P.oars), its murk boiling up round it
  // (P.murk: fx_water.js), piled up behind like a wall and low in front.
  divepod_murk_reef: {   // (the agent's own MURK, not used: the game has the approved divepod_murk below, 2026-12-26)
    style: 'tech', form: 962, color: '#2f8cff', rim: '#8ccaff', fx: '#2f8cff', world: 'water', seed: 962, whole: true,
    pose: { t: 1.2, act: 0 }, yaw: 0.35, rear: 0.06, lift: 0.14, oars: [[0.5, 0.1, 0.8], [0.35, 0.1, 0.7]],
    ring: { n: 12, r: 1.8, h: [0.3, 1.9], w: 0.125, dim: [0.3, 0.3] },
    murk: { n: 130, r: 1.4, hi: 1.1, lo: 0.12, size: 1.15, op: 0.6, cols: [[7, 18, 42], [26, 68, 118], [112, 182, 226]], bubbles: 34 },
    tone: { sky: '#030b1c', hz: ['rgba(6,32,74,0)', 'rgba(10,52,110,0.8)', '#06204a'], halo: 'rgba(1,6,18,1)', white: '230,245,255', ringWhite: '#d8efff', star: '235,247,255', vig: 'rgba(1,5,16,0.6)', foot: ['rgba(2,8,22,0)', 'rgba(2,8,22,0.65)'], worldK: 0.7, edge: [2, 0.9, '#cfeaff'], ringGlow: [0.45, 0.2] },
    lights: { hemi: [0x5a8ad0, 0x03102a, 0.35], key: [0xe6f2ff, 0.7], rim: 1.6, back: 1.1, low: [0x4fa4ff, 0.6, 0, 0.6, 2.2] },
    cam: { pos: [0.95, 3.05, 8.6], look: [-0.34, -0.06, 0], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 9: THE ROCK LINE (the owner, 2026-12-26: "Draw the attack cards for all three and show me first"), each in its role's approved style, drafts to approve ----------
  // GRINDSTONE (No. 959) with BREATHE IN: the camera is what it is dragging in: its mouth gapes at the lens, the air, dust and stones streaming into it (P.breath), and the glass breaks at its teeth.
  grindstone_breathein: {
    style: 'brawler', form: 959, color: '#ffb74a', rim: '#ffc870', fx: '#ffb74a', world: 'rock', seed: 959,
    pose: { t: 0.5, act: 1 }, yaw: 0, hit: [0.5, 0.41], glass: 'slabs', pieces: 'clear', powder: 0, clear: [[225, 245, 120]],
    breath: { at: [0.5, 0.41], lines: 90, stones: 26 },
    lights: { hemi: [0x8fa4bd, 0x0a0c10, 0.4], key: [0xdfe8ff, 0.7], rim: 0.9, back: 0.7, low: [0xff9a2a, 0.7, 0, 0.3, 1.6] },
    cam: { pos: [0.1, 0.8, 5.5], look: [0.17, 0.24, 0.3], fov: 44, roll: -0.22 },
    tone: { sky: '#0a0d12', hz: ['rgba(26,32,40,0)', 'rgba(44,42,40,0.85)', '#1a1f26'], hot: '255,220,160', halo: 'rgba(4,5,8,1)', chip: ['#9aa7b6', '#4a5562', '#161b22', 'rgba(20,26,34,0.45)'], vig: 'rgba(4,5,8,0.65)', foot: ['rgba(5,7,10,0)', 'rgba(5,7,10,0.7)'], glow: 0.3 },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // CAPSTONE (No. 960) with RING OF STONES: charged with amber, its crystal blazing, the stones turning round it, the nearest at the lens (P.stones: [angle, radius, height, size]).
  capstone_stonering: {
    style: 'rock', form: 960, color: '#ffb74a', rim: '#ffc870', fx: '#ffb74a', world: 'rock', seed: 960,
    pose: { t: 0.5, act: 0.15 }, yaw: 0.2,
    lights: { hemi: [0x8fa4bd, 0x0a0c10, 0.45], key: [0xdfe8ff, 0.7], rim: 1.3, back: 1.0, low: [0xff9a2a, 0.9, 0.3, 1.2, 2.6] },
    cam: { pos: [1.3, 3.2, 9.6], look: [0.2, 0.36, 0], fov: 36, roll: -0.27 },
    stones: { r: 1.95, y: 0.6, n: 17, size: 0.18, near: [[-0.86, -0.3, 3.0, 0.25], [0.88, 0.7, 3.6, 0.17]] },
  },
  // AMBERLASH (No. 961) with TONGUE GRAB: whole ring of crystals round it, "while they raise their claws or whatever they have": it has a tongue, raised high (P.lift: this render only).
  amberlash_tonguegrab: {
    style: 'tech', form: 961, color: '#ff9420', rim: '#ffc870', fx: '#ffb74a', world: 'rock', seed: 961, whole: true,
    pose: { t: 0.5, act: 0.4 }, yaw: 0.35, lift: 1.15,
    ring: { n: 12, r: 1.95, h: [0.3, 1.0], w: 0.13, dim: [0.45, 0.25] },
    tone: { sky: '#0a0d12', hz: ['rgba(26,32,40,0)', 'rgba(44,42,40,0.85)', '#1a1f26'], halo: 'rgba(4,5,8,1)', white: '255,240,210', ringWhite: '#ffd890', star: '255,244,220', vig: 'rgba(4,5,8,0.6)', foot: ['rgba(5,7,10,0)', 'rgba(5,7,10,0.65)'], worldK: 0.8, ringGlow: [0.4, 0.15] },
    lights: { hemi: [0x8fa4bd, 0x0a0c10, 0.4], key: [0xdfe8ff, 0.62], rim: 0.9, back: 0.7, low: [0xff9a2a, 0.9, 0.9, 0.9, 2.2] },
    cam: { pos: [0.8, 2.2, 8.6], look: [0.13, 0.12, 0], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 13: THE METAL LINE (Nos. 964 to 966: forms49.js; docs/METAL-LINE.md §6), each in its role's approved style, its world the foundry (the drawing: fx_metal.js), drafts to approve ----------
  // DEADWEIGHT (No. 964) with CHAIN HOOK: the card's viewer is the enemy it has hooked: its chain thrown at the lens, the hook through the glass, its spikes waiting at the other end.
  deadweight_chainhook: {
    style: 'brawler', form: 964, color: '#7d93b8', rim: '#cfe0ff', fx: '#a9c4f5', world: 'metal', seed: 964,
    pose: { t: 0.5, act: 0 }, yaw: 0.25, hit: [0.36, 0.56], glass: 'slabs', pieces: 'clear', powder: 0, clear: [[265, 175, 135], [130, 370, 80]],
    chain: { from: [0.05, 0.62, 0.55], s: 0.62, over: 2, way: [[0.62, -0.2, 3.9], [0.5, -0.5, 3.2], [0.1, -0.42, 2.7], [-0.24, -0.02, 2.5], [-0.38, 0.0, 2.2]], hook: { at: [-0.48, -0.16, 2.1], s: 0.58, roll: -0.35 } },
    lights: { hemi: [0x9fb4d8, 0x0a0d14, 0.55], key: [0xe8f0ff, 1.0], rim: 1.8, back: 1.3, low: [0x9fc0ff, 0.9, 0, 0.4, 2.4] },
    cam: { pos: [0.1, 1.05, 4.7], look: [-0.28, 0.4, 0], fov: 44, roll: -0.22 },
    tone: { sky: '#080b11', hz: ['rgba(20,28,42,0)', 'rgba(48,62,88,0.8)', '#182030'], hot: '225,238,255', halo: 'rgba(3,5,9,1)', chip: ['#93a5c2', '#465268', '#141a26', 'rgba(20,26,38,0.45)'], vig: 'rgba(3,5,9,0.65)', foot: ['rgba(5,7,12,0)', 'rgba(5,7,12,0.7)'], glow: 0.3 },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // SILVERHOOD (No. 965) with THERE AND BACK: charged with cold steel light, one kunai coming out at the lens, the other on its way back to it.
  silverhood_thereandback: {
    style: 'metal', form: 965, color: '#7d93b8', rim: '#cfe0ff', fx: '#a9c4f5', world: 'metal', seed: 965,
    pose: { t: 0.5, act: 0.5 }, yaw: 0.25, eyes: [[0.1, 1.36, 0.0], [0.12, 0.98, 0.2]],
    lights: { hemi: [0x9fb4d8, 0x0a0d14, 0.6], key: [0xe8f0ff, 1.0], rim: 2.0, back: 1.4, low: [0x9fc0ff, 1.4, 0.4, 1.0, 2.4] },
    cam: { pos: [1.2, 1.4, 7.6], look: [0.0, 0.16, 0], fov: 36, roll: -0.27 },
    knives: [{ at: [0.62, 0.5, 1.7], face: 0.37, off: [-0.1, -0.26, 0], s: 0.95, w: 26, trail: [[0.12, 0.42, 8.0], [0.3, 0.62, 6.0], [0.5, 0.66, 3.4]] },   // (round 2, the owner, 2026-12-27: "his knives aren't facing the camera. They should": both points at the lens. face, off: the flat turned up a little, so the blade shows)
      { at: [-0.54, 0.08, 1.35], face: -0.37, off: [0.1, -0.26, 0], s: 1.12, w: 44, trail: [[0.02, 0.32, 7.2], [-0.14, 0.36, 4.6], [-0.38, 0.26, 2.6]] }],
  },
  // The ACCELERATOR BUG (No. 966) with FAST LANE. Round 2 (the owner, 2026-12-27: "the accelerator bug has icicles around him, and that's not metal. It doesn't need to have any rings around it, and he
  // doesn't need to be bouncing"): no crystals, no ring, flat on the floor; its lane lit under it and ahead, 2 hexes by 3.
  acceleratorbug_fastlane: {
    style: 'tech', form: 966, color: '#6f9cf0', rim: '#cfe0ff', fx: '#7fa8ff', world: 'metal', seed: 966, whole: true,
    pose: { t: 0.5, act: 0 }, yaw: -0.62,
    ring: { n: 0, r: 1.95, h: [0.28, 1.2], w: 0.13, dim: [0.45, 0.25] }, lane: { at: [0.3, 0.25], dir: -0.45, s: 0.86, a: [0.8, 1, 0.8] },
    tone: { sky: '#080b11', hz: ['rgba(20,28,42,0)', 'rgba(48,62,88,0.8)', '#182030'], halo: 'rgba(3,5,9,1)', white: '232,242,255', ringWhite: '#dbe8ff', star: '235,244,255', vig: 'rgba(3,5,9,0.6)', foot: ['rgba(5,7,12,0)', 'rgba(5,7,12,0.65)'], worldK: 0.8, edge: [2, 0.8, '#dbe8ff'], ringGlow: [0.45, 0.2] },
    lights: { hemi: [0x9fb4d8, 0x0a0d14, 0.5], key: [0xe8f0ff, 0.9], rim: 1.3, back: 1.0, low: [0x6f9cff, 0.9, 0.9, 0.9, 2.2] },
    cam: { pos: [0.9, 3.0, 6.6], look: [-0.15, -0.1, 0.35], fov: 40, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 12: THE GROUND LINE (Nos. 952 to 954: forms44.js; docs/GROUND-LINE.md §5.4 to §5.6), each in its role's approved style, its world the dry cracked plain (the drawing: fx_ground.js) ----------
  // THE NEW DUSTJAW (No. 967, forms50.js; docs/GROUND-LINE.md §3.1) with BULLDOZE: the card's viewer is the enemy: he drives straight at the lens, the hood's edge down, dirt thrown up either side of him,
  // the glass broken where the hood strikes. A draft for the owner.
  dustjaw_bulldoze: {
    style: 'brawler', form: 967, color: '#b9925e', rim: '#ffe0ae', fx: '#b9925e', world: 'ground', seed: 967,
    pose: { t: 0.5, act: 0, v: { drive: 1, walk: 1, step: 0.9 } }, yaw: 0.3, hit: [0.55, 0.6], glass: 'slabs', pieces: 'clear', powder: 0, clear: [[240, 370, 215]], dirtK: 0.62, plow: true, out: [[240, 372, 225]],
    lights: { hemi: [0xc8b490, 0x1a1008, 0.12], key: [0xfff0d6, 0.42], rim: 0.9, back: 0.7, low: [0xffd9a0, 0.15, 0.6, 2.5, 0.8] },
    cam: { pos: [-0.35, 1.35, 4.5], look: [0.12, 0.5, 0.3], fov: 40, roll: -0.2 },
    tone: { sky: '#1a1109', hz: ['rgba(122,88,51,0)', 'rgba(122,88,51,0.5)', '#7a5833'], hot: '255,232,186', halo: 'rgba(10,6,3,1)', chip: ['#c9a878', '#7d6040', '#33230f', 'rgba(40,24,10,0.45)'], vig: 'rgba(8,5,2,0.62)', foot: ['rgba(10,6,3,0)', 'rgba(10,6,3,0.7)'], glow: 0.25 },
    rough: { scuffs: 12, scrapes: 3, singles: 12, longs: 1, grain: 6, specks: 0.0006, edgeSpecks: 0.005, dust: 20, chips: 14 },
  },
  // DUSTJAW (No. 952) with FROM UNDER: it comes up out of the floor under its enemies: the card's viewer is the enemy, its mouth coming up at the lens and through the glass, the floor thrown open round it.
  dustjaw_fromunder: {
    style: 'brawler', form: 952, color: '#b9925e', rim: '#ffe0ae', fx: '#b9925e', world: 'ground', seed: 952,
    pose: { t: 0.5, act: 1 }, yaw: 0.1, hit: [0.52, 0.37], glass: 'slabs', pieces: 'clear', powder: 0, clear: [[255, 190, 140], [212, 318, 62]], dirtK: 0.62,
    burst: { lean: 0.52, sink: 0.12, skinK: 0.8, out: [[259, 180, 134], [205, 150, 106]], plates: { r: [0.98, 1.75, 2.6, 3.5], n: [9, 11, 13], tilt: [1.0, 0.5, 0.2], lift: [0.25, 0.08, 0], th: 0.18 }, split: [11, 1.2, 5, 0.05], litter: [60, 1, 3.6, 0.1], thrown: [60, 1.4, 3.0, 2.2, 0.11], near: [[0.88, 0.5, 1.5, 0.07], [-0.92, 0.36, 1.6, 0.075]], rays: 60, dust: 70, dustA: 0.3, grit: 130 },
    lights: { hemi: [0xd8c4a0, 0x2a1a0c, 0.2], key: [0xfff0d6, 0.5], rim: 1.1, back: 0.9, low: [0xffd9a0, 0.15, 0.6, 0.5, 2.0] },
    cam: { pos: [-0.26, 3.52, 1.8], look: [-0.2, 2.21, 1.0], fov: 65, roll: -0.22 },
    tone: { sky: '#1a1109', hz: ['rgba(122,88,51,0)', 'rgba(122,88,51,0.5)', '#7a5833'], hot: '255,232,186', halo: 'rgba(10,6,3,1)', chip: ['#c9a878', '#7d6040', '#33230f', 'rgba(40,24,10,0.45)'], vig: 'rgba(8,5,2,0.62)', foot: ['rgba(10,6,3,0)', 'rgba(10,6,3,0.7)'], glow: 0.25 },
    rough: { scuffs: 12, scrapes: 3, singles: 12, longs: 1, grain: 6, specks: 0.0006, edgeSpecks: 0.005, dust: 20, chips: 14 },
  },
  // ADOBE (No. 953) with BOULDER: a great boulder down on a hex in front of it, the ground quaking round it; ADOBE charged behind, its core's light between its bricks. An Earthquake attack: rock, dust, cracks, no flames.
  adobe_boulder: {
    style: 'quake', form: 953, color: '#b9925e', rim: '#ffd9a0', fx: '#b9925e', world: 'ground', seed: 953,
    pose: { t: 0.5, act: 1 }, yaw: 0.35, dirtK: 0.62, keepOff: [[137, 228, 122], [330, 238, 108]],
    quake: { at: [1.95, 1.4], r: 1.12, y: 0.7, turn: [-0.55, 0.9, 0.1], plates: { r: [0.95, 1.5, 2.15, 3.0], n: [9, 12, 15], tilt: [-0.25, 0.75, 0.3], lift: [-0.05, 0.1, 0.02], th: 0.2 }, split: [15, 1.6, 7, 0.07], litter: [70, 1.1, 3.8, 0.09], thrown: [56, 1.3, 3.0, 1.7, 0.1], near: [[0.93, 0.02, 3.0, 0.1], [0.1, -0.22, 3.0, 0.1], [-0.95, 0.1, 3.2, 0.1]], dust: [34, 26], grit: 110, shaken: 40 },
    lights: { hemi: [0xd8c4a0, 0x2a1a0c, 0.32], key: [0xfff0d6, 0.75], rim: 1.6, back: 1.1, low: [0xffb860, 0, 0.6, 0.8, 1.8] },
    cam: { pos: [1.63, 2.59, 9.24], look: [0.62, -0.24, 0.25], fov: 42, roll: -0.27 },
  },
  // DUST FEELER (No. 954) with TUNNEL: the whole ring of 12 crystals round it, its two feelers raised; one mouth of the tunnel open at its mounds, the other on another hex, the churned earth of the way
  // between them running out under the ring (its crystals whole). The insect itself is never shown (the owner).
  dustfeeler_tunnel: {
    style: 'tech', form: 954, color: '#b9925e', rim: '#ffd9a0', fx: '#d9ab6a', world: 'ground', seed: 954, whole: true,
    pose: { t: 0.5, act: -0.4 }, yaw: 0.5,
    ring: { n: 12, r: 1.75, h: [0.3, 1.0], w: 0.13, dim: [0.5, 0.28] }, dirtK: 0.7,
    tunnel: { near: [0.88, 0.81, 0.38], far: [2.05, 2.1, 0.56], way: [0.4, 0.3, 0.1], litter: [50, 0.6, 5, 0.09], light: 0.4, shaft: [0, 130], dust: 10 },
    tone: { sky: '#1a1109', hz: ['rgba(122,88,51,0)', 'rgba(122,88,51,0.5)', '#7a5833'], halo: 'rgba(10,6,3,1)', white: '255,240,210', ringWhite: '#ffe6b8', star: '255,244,220', vig: 'rgba(8,5,2,0.6)', foot: ['rgba(10,6,3,0)', 'rgba(10,6,3,0.7)'], worldK: 0.8, ringGlow: [0.32, 0.12], edge: [2, 0.7, '#ffe2b0'] },
    lights: { hemi: [0xd8c4a0, 0x2a1a0c, 0.32], key: [0xfff0d6, 0.7], rim: 1.8, back: 1.2, low: [0xffd9a0, 0, 0.9, 0.9, 2.2] },
    cam: { pos: [1.84, 6.53, 10.43], look: [0.32, -0.74, 0.82], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 14: FOUR FOLLOWERS' OTHER SECOND ATTACKS (the owner, 2026-12-28: yes to four cards that had no picture of their own), each in the style, light and finish of the same follower's
  // approved card, drafts to approve; what each attack throws is fx_second.js, after the game's own 3D view of it ----------
  // THE QUILLSTONE (No. 958, basalt) with QUILL BURST (five quills at once off its back, in a fan; each stops at the first enemy and pushes it back): it has turned its back to the enemy, the viewer, and its quills
  // are on their way: five of its own nine off it, a streak of heat behind each back to where it sat, the middle one through the glass. The camera low, looking up at them.
  quillstone_quillburst: {
    style: 'brawler', form: 958, color: '#ff3300', rim: '#ff6a3a', fx: '#ff7a2a', world: 'fire', seed: 9582,
    pose: { t: 0.3, act: 0.2, v: { turn: 1, q: 1, fly: 0 } }, yaw: 0.12, hit: [0.52, 0.24], glass: 'slabs', pieces: 'clear', powder: 0, stoneDark: 0.42,
    quills: { off: [0, 2, 4, 6, 8], fat: 0.1, trail: 22, list: [{ at: [-0.7, 0.34, 4.7], len: 1.35 }, { at: [-0.45, 0.62, 4.5], len: 1.35 }, { at: [0.04, 0.52, 3.0], len: 1.4, over: true }, { at: [0.52, 0.64, 4.5], len: 1.35 }, { at: [0.74, 0.36, 4.7], len: 1.35 }] },
    lights: { rim: 1.0, back: 0.8, low: [0xff5a14, 3, 0, 1.9, 1.6] },
    cam: { pos: [0.1, 0.95, 6.4], look: [0, 0.75, 0], fov: 44, roll: -0.22 },
    clear: [[225, 290, 105], [70, 200, 62], [122, 120, 62], [122, 60, 40], [235, 130, 75], [235, 60, 40], [340, 110, 62], [360, 55, 40], [395, 195, 62], [80, 330, 62], [385, 320, 56]],
    tone: { sky: '#120201', hz: ['rgba(60,11,5,0)', 'rgba(90,20,6,0.85)', '#3c0b05'], hot: '255,200,120', halo: 'rgba(10,2,0,1)', chip: ['#3a2a26', '#1a0d0a', '#060202', 'rgba(255,90,20,0.35)'], vig: 'rgba(10,2,1,0.65)', foot: ['rgba(10,2,1,0)', 'rgba(10,2,1,0.7)'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // THE SEEPER (No. 936) with ERUPTION (an Earthquake attack: everyone within 2 hexes hit and pushed out): its caldera bursts, a column of goo up and out through the glass, long throws of it falling away all round;
  // the floor heaved open round it, its slabs thrown up, a ring of light racing out.
  seeper_eruption: {
    style: 'brawler', form: 936, color: '#66ff66', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 9364,
    pose: { t: 0.3, act: 1 }, yaw: 0.25, spread: [0.96, 1.1, 0.96], hit: [0.55, 0.15], glass: 'slabs', pieces: 'clear', powder: 0,
    broken: { cols: { side: ['#33502c', '#070d06'], lump: ['#22301e', '#2f4228', '#141c12'], pit: ['#2fae2a', '#0c3a10'], crack: '#7dff5a', env: 0.5, rough: 0.8 }, plates: { r: [1.55, 2.15, 2.8, 3.5], n: [14, 17, 19], tilt: [0.62, 0.34, 0.14], lift: [0.14, 0.05, 0.01], front: 0.75, th: 0.16, gap: [0.05, 0.12, 0.3] }, split: [13, 1.6, 7, 0.06], litter: [60, 1.4, 4, 0.1], thrown: [46, 1.7, 3.3, 1.7, 0.11], near: [[0.9, -0.05, 2.0, 0.09], [-0.95, 0.35, 2.2, 0.08]] },
    eruption: { mouth: [0, 1.42, 0], lean: [0.3, 1, 0.12], tall: 1.05, r: [0.27, 0.17, 0.16], strands: 5, reach: 1.9, drops: 60, splats: 16, rings: [[2.75, 0.4, 1], [3.7, 0.2, 0.5]],
      throws: [[1.0, 1.3, 0.55, 1.0, 0.12], [-1.1, 1.35, 0.5, 0.9, 0.13], [1.7, 1.55, 0.4, 0.5, 0.11], [-1.8, 1.6, 0.42, 0.35, 0.11], [2.6, 1.1, 0.6, 0.4, 0.1], [-2.7, 1.1, 0.65, 0.5, 0.1], [0.25, 1.0, 0.4, 0.75, 0.1], [1.35, 0.85, 0.3, 0.6, 0.08, 0.6], [-1.45, 0.9, 0.3, 0.7, 0.08, 0.66]],
      over: [[-1, 5, 27], [-20, 21, 15], [24, 17, 16], [14, -23, 13], [-22, -15, 10], [44, -1, 9], [-38, 9, 7], [-50, -25, 5], [60, -19, 6], [37, -41, 5], [-12, 21, -12, 89, 8, 6], [-12, 92, 9.5], [14, 19, 15, 131, 9, 6.5], [15, 135, 11], [35, 17, 36, 61, 6, 4.5], [36, 63, 7]] },
    lights: { hemi: [0x90c090, 0x041a06, 0.55], key: [0xf0fff0, 1.15], rim: 3.0, back: 1.5, low: [0x66ff66, 1.6, 0.4, 1.2, 2.0] },
    cam: { pos: [0.2, 1.75, 6.3], look: [0, 0.78, 0], fov: 46, roll: -0.22 },
    clear: [[225, 280, 120], [150, 150, 60], [330, 160, 75]], keepOff: [[225, 280, 110]],
    tone: { sky: '#020902', hz: ['rgba(10,42,10,0)', 'rgba(16,64,14,0.85)', '#0a2a0a'], hot: '210,255,200', halo: 'rgba(0,8,0,1)', chip: ['#4a6a40', '#1a2a14', '#040a03', 'rgba(102,255,102,0.35)'], vig: 'rgba(0,6,0,0.65)', foot: ['rgba(1,8,1,0)', 'rgba(1,8,1,0.7)'], dim: 0.35, glow: 0.25, edge: [3, 0.8, '#9dff80'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // THE RIFT MIMIC (No. 937) with GRAVITY SLAM (an Earthquake attack: everyone within 2 hexes hit and pushed back): its action's slam, spread flat in the crater it drove into the floor, the air pressed down onto it in
  // streaks of violet, black blades of its own shards' shape up out of the floor round it, the slabs thrown up, a ring of light racing out; the glass broken from the slam.
  mimic_gravityslam: {
    style: 'brawler', form: 937, color: '#9933ff', rim: '#b366ff', fx: '#b366ff', world: 'flux', seed: 9372,
    pose: { t: 0.3, act: 1 }, yaw: 0.8, spread: [1.12, 0.92, 1.12], hit: [0.5, 0.41], glass: 'slabs', pieces: 'clear', powder: 0, through: 44,
    broken: { noGlow: true, cols: { side: ['#3a2a5e', '#0a0616'], lump: ['#241a3c', '#32254f', '#120c20'], pit: ['#7a35d8', '#1c0840'], crack: '#a050ff', env: 0.8, rough: 0.45 }, plates: { r: [2.2, 2.75, 3.35, 4.1], n: [17, 20, 22], tilt: [1.0, 0.6, 0.25], lift: [0.4, 0.16, 0.03], front: 0.92, th: 0.22, gap: [0, 0.1, 0.25] }, pit: [2.2, 0.5], split: [13, 2.4, 8, 0.035], litter: [70, 1.9, 4.6, 0.1], thrown: [70, 2.2, 3.8, 1.6, 0.16], near: [[0.9, 0.1, 2.0, 0.1], [-0.95, -0.12, 2.0, 0.1]] },
    slam: { n: 12, r: 2.55, h: [1.3, 2.1], lean: 0.5, front: 0.72, press: 50, dust: 40, rings: [[3.35, 0.6, 1.1], [4.3, 0.22, 0.45]] },
    lights: { hemi: [0x9a88c0, 0x0a0418, 0.5], key: [0xf4ecff, 1.0], rim: 2.6, back: 1.4, low: [0xb070ff, 2.5, 0, 1.6, 2.0] },
    cam: { pos: [0.3, 2.2, 6.3], look: [0, 0.05, 0], fov: 50, roll: -0.22 },
    clear: [[225, 285, 125], [90, 225, 62], [150, 180, 55], [310, 160, 62], [395, 195, 62]], keepOff: [[225, 285, 120]],
    tone: { sky: '#06030e', hz: ['rgba(40,12,80,0)', 'rgba(46,14,90,0.8)', '#14062a'], hot: '241,227,255', halo: 'rgba(4,1,10,1)', chip: ['#4a3a6a', '#1e1430', '#06030c', 'rgba(153,51,255,0.35)'], vig: 'rgba(6,2,14,0.65)', foot: ['rgba(6,2,14,0)', 'rgba(6,2,14,0.7)'], dim: 0.45, glow: 0.5, edge: [2, 0.8, '#f0dcff'] },
    rough: { scuffs: 10, scrapes: 2, singles: 10, longs: 1, grain: 6, specks: 0.0015, edgeSpecks: 0.008, dust: 25, chips: 14 },
  },
  // THORNWHIP (No. 921) with SEEDFALL (seeds dropped on the six hexes by it, which heal its own squad; it hurts no one): the Mage style as its BRIAR SWEEP's, but a gift, not a blow: no thorns, no flash. Its action's own
  // offering: its two vines reared round the glowing seed; the other seeds falling round it, the buds they grow into on the six hexes, the nearest in the very front of the card, its light rising off it.
  shrub_seedfall: {
    style: 'seed', form: 921, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 9212,
    pose: { t: 1.16, act: 1 }, yaw: 0.3,
    lights: { hemi: [0xd0a0b8, 0x1a0610, 0.5], key: [0xfff0f6, 1.0], rim: 2.4, back: 1.3, low: [0xff7ab8, 1.8, 0.9, 1.5, 1.8] },
    cam: { pos: [1.3, 1.9, 7.8], look: [-0.35, 0.4, 0], fov: 41, roll: -0.27 },
    buds: { from: [0, 0.95, 0.75], hold: 42, inner: 0.27, lamp: [0.1, 0.9, 1.5, 1.3], shafts: [[-20, 60, 110, 0.2], [70, 24, 50, 0.16], [-120, 20, 44, 0.12]],
      list: [[-0.2, 3.25, 0.9, 0.45, 0.7], [1.55, 1.75, 0.7, 0.27, 0.4], [-1.75, 1.05, 0.75, 0.3, 0.35], [2.0, -0.2, 0.8, 0.26, 0.3], [-1.9, -0.9, 0.85, 0.27, 0.3], [0.6, -2.0, 0.8, 0.3, 0.3]],
      seeds: [[-1.9, 2.2, 1.6, 0.6, 0.075], [1.9, 2.4, 1.5, 0.62, 0.08], [-2.6, 0.2, 1.7, 0.55, 0.07], [2.8, 0.8, 1.6, 0.5, 0.07], [0.9, 3.2, 1.3, 0.7, 0.085]],
      crosses: [[0, 44, -26, 10, 0.9], [0, 74, 6, 15, 1], [0, 122, -12, 10, 0.8], [1, 24, 4, 7, 0.9], [2, 26, -4, 7, 0.9], [2, 52, 8, 5, 0.7], [3, 20, 0, 5, 0.75], [4, 20, 0, 5, 0.75]],
      petals: [[0.86, 0.1, 13, 0.7, 0.8, 3], [0.1, 0.12, 9, 2.2, 0.7, 1.5], [0.92, 0.42, 16, 1.2, 0.7, 5], [0.06, 0.3, 7, 0.4, 0.8, 0], [0.7, 0.05, 6, 2.6, 0.7, 0], [0.38, 0.06, 5, 1.0, 0.8, 0]] },
  },
  // ---------- FOLLOWERS, ROUND 6 (the owner, 2026-11-18: "We want spikes roll"; asked, of three choices, "Draw a new rolling picture": a new one for BLADE ROLL "showing him rolling with his
  // spikes out"; his approved ring picture, hammerslug_ring_r3, stays where it is, on SHELL GUARD) ----------
  // THE HAMMER SLUG (core Technician, No. 469) rolling with BLADE ROLL (docs/COMBAT.md: "it rolls up into a ball and rolls through them at a slow pace, slicing each as it reaches it"; while it
  // rolls the game draws a ball of its scales with its back's spikes round its rim: design/effects/bake_fx.js slugball, a small piece made for a sprite). The card shows that ball as HIS OWN MODEL
  // ROLLED UP (P.curl, in the page below: this render only): his hex tiles, his back's spikes out all round, his head in the middle of the curl. Still a Technician's card, as his round 3: inside the
  // whole ring of 12 teal crystals, the reactor behind, the same camera aimed a little lower (he sits in the card's upper middle, for the battle's small card). The style's "raise their claws or
  // whatever they have" is, in a roll, his spikes, out. New for this card, as it shows the attack: he is moving (ROLL_FX, below: where he has just been, his way on the floor, his spikes' sweep).
  hammerslug_bladeroll: {
    style: 'tech', form: 469, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 4696,
    pose: { t: 0.4, act: 0.6 }, yaw: -1.0,   // (act: his action pose's flare of his spikes, part of the way; yaw: he rolls to the left and toward the lens, his near side and its eye to the camera)
    curl: { R: 0.6, turn: 7.6, mid: 0.4, dive: [0.68, 0.5, 1.5], cy: 0.61, spin: -0.3, at: [0.3, -0.19], headColour: 0x0a1a48, headRot: 0.5, lamp: [1.0, 0.9, 0.2],   // (R: the rim, a little over his own girth's worth, so the ball is not all spikes; turn: once round and a fifth more, his head end turning in; at: a little back along his way from the ring's middle, so his spikes clear the card's left edge; headColour: his round 3 head's)
      ghosts: [[0.3, 0.36], [0.65, 0.28], [1.05, 0.2], [1.5, 0.13]], way: [1.9, 0.3], sweep: [1.15, 0.7, 7], sparks: 26, shadow: 0.8 },   // (all inside the ring: the furthest back is 1.5 behind him, the ring's crystals 2 from its middle)
    tone: { edge: [2, 0.8, '#9ff5e4'] },   // (a thin bright edge round him: his spikes are near-black on the dark floor)
    ring: { n: 12, r: 2.0, h: [0.3, 1.25], w: 0.14 },
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.4], key: [0xf0fffa, 0.9], rim: 2.4, back: 1.4, low: [0x19e6c1, 0, 0, 0.4, 2.2] },
    cam: { pos: [1.3, 1.5, 8.2], look: [0.35, 0.05, 0], fov: 38, roll: -0.18 },
  },
  // ---------- FOLLOWERS, ROUND 11 (the owner, 2026-12-26: "let's update the technician secondaries to where they match their actual in-game attack"): the Technicians' new Secondaries
  // (docs/TECHNICIAN-SECONDARIES.md), each with a picture of what it does in the game now, as the Goo Proxy's PHASE FIELD has. DRAFTS, for the owner. The same style: its own model of today inside
  // the whole ring, seen from higher up so the attack shows. P.move: the attack's own shapes, as the 3D view draws them (view3d/attacks_tech.js), in 3D (MOVE_3D) and as light (MOVE_FX);
  // move.hex: its hexes on the floor (at: the first one's middle [x, z]; dir: the way of the line; s: a hex's size; cells: [steps along the line, steps along the next way round]). ----------
  // TOXIC THREAD (the Blight Spider): "a straight gooey poison blob ... it leaves a trail": a blob of goo lobbed out along its line at the lens, dripping, a puddle bubbling on each hex it has passed.
  blightspider_toxic_thread: {
    style: 'tech', form: 873, color: '#33dd55', rim: '#7dff6a', fx: '#66ff66', world: 'toxic', seed: 8731, whole: true,
    pose: { t: 0.4, act: 1 }, yaw: 0.45, at: [-0.42, 0, -0.5], legs: { k: [2, 5], thigh: [0.5, 0.85, 0.35], shin: [0.25, -0.8, 0.55] },
    ring: { n: 12, r: 1.55, h: [0.26, 0.85], w: 0.11, dim: [0.32, 0.14], turn: 0.2 },
    move: { kind: 'thread', col: '#8dff4a', seed: 31, hex: { at: [0.12, 0.42], dir: 0.62, s: 0.42, cells: [[0, 0], [1, 0]], lit: [0.14, 0.14] }, from: [-0.17, 0.4, 0.0], to: [1.35, 0.1, 1.45], blob: 0.23, u: 0.66 },
    tone: { sky: '#020902', hz: ['rgba(10,42,10,0)', 'rgba(16,64,14,0.85)', '#0a2a0a'], halo: 'rgba(0,8,0,1)', white: '225,255,215', ringWhite: '#e0ffd8', star: '235,255,230', vig: 'rgba(0,6,0,0.6)', foot: ['rgba(1,8,1,0)', 'rgba(1,8,1,0.65)'], worldK: 0.6, ringGlow: [0.32, 0.12],
      dim: 0.3, floorDim: 0.4, edge: [3, 0.9, '#b8ff9a'] },
    lights: { hemi: [0x90c090, 0x041a06, 0.5], key: [0xf0fff0, 1.1], rim: 2.6, back: 1.4, low: [0x66ff66, 1.0, 0, 0.6, 2.0] },
    cam: { pos: [0.9, 3.3, 6.4], look: [0.02, -0.12, 0], fov: 38, roll: -0.18 },
  },
  // THERMAL VENT (the Thermite Burrower): it "digs a vent on a hex": the vent's cone of dark rock with its molten mouth and its column of fire (the 3D view's MAGMA VENT vent, which it reuses), on
  // its one lit hex, the bear beside it on its paws, its drill still hot.
  thermite_thermal_vent: {
    style: 'tech', form: 855, color: '#ff3300', rim: '#ff6a3a', fx: '#ff4a1a', world: 'fire', seed: 8551, whole: true,
    pose: { t: 1.2, act: 0.35 }, yaw: 0.95, at: [-0.52, 0, -0.35], rear: 0.3, lift: 0.04,
    ring: { n: 12, r: 1.6, h: [0.24, 0.85], w: 0.11, dim: [0.34, 0.2], turn: 0.2 },
    move: { kind: 'vent', col: '#ff7a2a', seed: 5, hex: { at: [0.66, 0.55], dir: 0.5, s: 0.62, cells: [[0, 0]], lit: [0.3] }, size: 0.95, flame: 1.4 },
    tone: { sky: '#120201', hz: ['rgba(60,11,5,0)', 'rgba(90,20,6,0.85)', '#3c0b05'], halo: 'rgba(10,2,0,1)', white: '255,225,190', ringWhite: '#ffe0c8', star: '255,236,210', vig: 'rgba(10,2,1,0.6)', foot: ['rgba(10,2,1,0)', 'rgba(10,2,1,0.65)'], worldK: 0.6, ringGlow: [0.36, 0.16],
      dim: 0.3, floorDim: 0.45, edge: [3, 0.9, '#ff8a4a'] },
    lights: { hemi: [0x8a6a60, 0x1a0602, 0.45], key: [0xffeee0, 1.1], rim: 2.6, back: 1.4, low: [0xff5a14, 2.0, 0.6, 0.9, 1.0] },
    cam: { pos: [0.9, 3.4, 6.6], look: [0.0, 0.06, 0], fov: 38, roll: -0.18 },
  },
  // ION ORB (the Manta Ray, the Hover Shell's form): a ball of yellow light over its hex, crackling, its reach a faint ring on the floor; the manta behind it with its wings raised.
  hovershell_ion_orb: {
    style: 'tech', form: 948, color: '#ffe033', rim: '#fff27a', fx: '#ffee33', world: 'electric', seed: 9481, whole: true,
    pose: { t: 1.15, act: 1, v: { up: 1.1, zap: 1, whip: 0.35 } }, yaw: 0.75, at: [-0.12, 0.1, -0.55],
    ring: { n: 14, r: 1.75, h: [0.26, 0.9], w: 0.11, dim: [0.28, 0.11] },
    move: { kind: 'orb', col: '#ffe733', seed: 11, hex: { at: [0.6, 0.72], dir: 0.35, s: 0.5, cells: [[0, 0]], lit: [0.22] }, y: 0.74, r: 0.28, reach: 0.95 },
    tone: { sky: '#0a0814', hz: ['rgba(26,22,48,0)', 'rgba(40,34,64,0.85)', '#1a1630'], halo: 'rgba(4,2,10,1)', white: '255,250,210', ringWhite: '#fff8d0', star: '255,250,220', vig: 'rgba(6,4,14,0.6)', foot: ['rgba(6,4,14,0)', 'rgba(6,4,14,0.65)'], worldK: 0.6, ringGlow: [0.28, 0.1],
      dim: 0.3, floorDim: 0.45, edge: [3, 0.9, '#c9b8ff'] },
    lights: { hemi: [0x8a84b0, 0x0a0618, 0.5], key: [0xfff6d8, 1.0], rim: 2.6, back: 1.4, low: [0xffe040, 1.8, 0.6, 0.7, 0.9] },
    cam: { pos: [1.0, 3.7, 7.4], look: [-0.02, 0.05, 0], fov: 38, roll: -0.18 },
  },
  // GLACIER WALL (the Igloo Skater): a wall of ice crystals burst up out of the floor on two hexes side by side, taller than anything in the ring, frost round its foot; the Skater before it.
  igloo_glacier_wall: {
    style: 'tech', form: 857, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 8571, whole: true,
    pose: { t: 0.4, act: 0 }, yaw: 0.8, at: [-0.68, 0, 0.0], rear: 0.28, lift: 0.05,
    ring: { n: 12, r: 1.75, h: [0.22, 0.62], w: 0.1, dim: [0.2, 0.08] },
    move: { kind: 'wall', col: '#9fe8ff', seed: 3, hex: { at: [0.42, 0.72], dir: -1.0, s: 0.62, cells: [[0, 0], [1, 0]], lit: [0.12, 0.12] }, h: 1.85 },
    tone: { sky: '#020818', hz: ['rgba(12,42,74,0)', 'rgba(20,60,100,0.85)', '#0c2a4a'], halo: 'rgba(0,6,16,1)', white: '225,245,255', ringWhite: '#e0f4ff', star: '235,248,255', vig: 'rgba(0,4,12,0.6)', foot: ['rgba(2,8,18,0)', 'rgba(2,8,18,0.65)'], worldK: 0.6, ringGlow: [0.25, 0.08], floorDim: 0.35 },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xf0f8ff, 0.95], rim: 2.4, back: 1.4, low: [0x99ddff, 0.9, 0, 0.6, 1.8] },
    cam: { pos: [0.82, 3.7, 7.3], look: [-0.1, 0.2, 0], fov: 38, roll: -0.18 },
  },
  igloo_glacier_wall2: {
    style: 'tech', form: 857, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 8571, whole: true,
    pose: { t: 0.4, act: 0 }, yaw: 0.5, at: [-0.3, 0, -0.72], rear: 0.42, lift: 0.34,
    ring: { n: 12, r: 1.75, h: [0.12, 0.3], w: 0.07, dim: [0.12, 0.04] },
    move: { kind: 'wall', col: '#9fe8ff', seed: 3, hex: { at: [-0.42, 0.62], dir: 0.12, s: 0.62, cells: [[0, 0], [1, 0]], lit: [0.16, 0.16] }, h: 1.3, face: 5, ice: ['#1560c4', '#0a36a8', 0.5] },
    tone: { sky: '#020818', hz: ['rgba(12,42,74,0)', 'rgba(20,60,100,0.85)', '#0c2a4a'], halo: 'rgba(0,6,16,1)', white: '225,245,255', ringWhite: '#e0f4ff', star: '235,248,255', vig: 'rgba(0,4,12,0.6)', foot: ['rgba(2,8,18,0)', 'rgba(2,8,18,0.65)'], worldK: 0.6, ringGlow: [0.25, 0.08], floorDim: 0.35 },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xf0f8ff, 0.95], rim: 2.4, back: 1.4, low: [0x99ddff, 0.9, 0, 0.6, 1.8] },
    cam: { pos: [0.82, 3.7, 7.3], look: [-0.1, 0.2, 0], fov: 38, roll: -0.18 },
  },
  igloo_glacier_wall3: {
    style: 'tech', form: 857, color: '#7fd6ff', rim: '#99ddff', fx: '#99ddff', world: 'ice', seed: 8571, whole: true,
    pose: { t: 0.4, act: 0 }, yaw: 0.85, at: [-0.82, 0, -0.1], rear: 0.36, lift: 0.14,
    ring: { n: 12, r: 1.75, h: [0.12, 0.3], w: 0.07, dim: [0.12, 0.04] },
    move: { kind: 'wall', col: '#9fe8ff', seed: 3, hex: { at: [0.32, 0.82], dir: -0.8, s: 0.62, cells: [[0, 0], [1, 0]], lit: [0.16, 0.16] }, h: 1.8, face: 5, ice: ['#1560c4', '#0a36a8', 0.5] },
    tone: { sky: '#020818', hz: ['rgba(12,42,74,0)', 'rgba(20,60,100,0.85)', '#0c2a4a'], halo: 'rgba(0,6,16,1)', white: '225,245,255', ringWhite: '#e0f4ff', star: '235,248,255', vig: 'rgba(0,4,12,0.6)', foot: ['rgba(2,8,18,0)', 'rgba(2,8,18,0.65)'], worldK: 0.6, ringGlow: [0.25, 0.08], floorDim: 0.35 },
    lights: { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xf0f8ff, 0.95], rim: 2.4, back: 1.4, low: [0x99ddff, 0.9, 0, 0.6, 1.8] },
    cam: { pos: [0.82, 3.7, 7.3], look: [-0.1, 0.2, 0], fov: 38, roll: -0.18 },
  },
  // BLADE ROLL, with its shield goo (the Hammer Slug): his approved rolling picture (hammerslug_bladeroll above: P.curl) seen from higher up, the amber goo he leaves behind him two hexes wide, and
  // the thin amber light of his own shield round him.
  hammerslug_goo_roll: {
    style: 'tech', form: 469, color: '#00ccaa', rim: '#19e6c1', fx: '#19e6c1', world: 'core', seed: 4697,
    pose: { t: 0.4, act: 0.6 }, yaw: -1.22,
    curl: { R: 0.6, turn: 7.6, mid: 0.4, dive: [0.68, 0.5, 1.5], cy: 0.61, spin: -0.3, at: [-0.38, 0.1], headColour: 0x0a1a48, headRot: 0.5, lamp: [1.0, 0.9, 0.2],
      ghosts: [], way: [0.6, 0.3], sweep: [1.15, 0.7, 7], sparks: 22, shadow: 0.8 },
    ring: { n: 12, r: 2.0, h: [0.26, 0.85], w: 0.12, dim: [0.5, 0.4] },
    move: { kind: 'goo', col: '#ffcf73', seed: 9, hex: { at: [0.42, 0.34], dir: -0.351, s: 0.46, cells: [[0, 0], [1, 0], [0, -1], [1, -1], [2, -1]], lit: [0.12, 0.12, 0.12, 0.12, 0.12] }, shield: true },
    tone: { edge: [2, 0.8, '#9ff5e4'], floorDim: 0.3, ringGlow: [0.4, 0.2] },
    lights: { hemi: [0x8ad0c0, 0x02140f, 0.4], key: [0xf0fffa, 0.9], rim: 2.4, back: 1.4, low: [0x19e6c1, 0, 0, 0.4, 2.2] },
    cam: { pos: [0.75, 4.5, 9.1], look: [-0.27, 0.02, 0], fov: 38, roll: -0.18 },
  },
  // TAPROOT (the Stonepetal, the stone tulip, No. 955): it presses down into the floor, its grass on end (pose v.dig, its own move's), and roots burst up out of the floor before it and curl in over
  // the one hex, ringed pink as a rooted enemy's is, earth thrown up.
  coralcrab_taproot: {
    style: 'tech', form: 955, color: '#ff7ab8', rim: '#ff9ccc', fx: '#ff7ab8', world: 'blossom', seed: 9551, whole: true,
    pose: { t: 0.0, act: 0, v: { dig: 1, open: 0 } }, yaw: 0.3, ink: 0.013, at: [-0.45, 0, -0.55],
    ring: { n: 12, r: 1.7, h: [0.22, 0.75], w: 0.1, dim: [0.32, 0.13], turn: 0.2 },
    move: { kind: 'root', col: '#ff8fc8', seed: 4, hex: { at: [0.55, 0.62], dir: 0.4, s: 0.66, cells: [[0, 0]], lit: [0.1] }, n: 8, h: 1.2, r: 0.66, w: 0.12 },
    tone: { sky: '#14030c', hz: ['rgba(58,10,38,0)', 'rgba(80,16,52,0.85)', '#3a0a26'], halo: 'rgba(10,2,6,1)', white: '255,230,242', ringWhite: '#ffe6f2', star: '255,236,246', vig: 'rgba(10,2,6,0.6)', foot: ['rgba(12,3,8,0)', 'rgba(12,3,8,0.65)'], worldK: 0.8, ringGlow: [0.32, 0.1] },
    lights: { hemi: [0xc8a8b8, 0x1a0a14, 0.36], key: [0xfff0f6, 0.8], rim: 1.7, back: 1.0, low: [0xff7ab8, 0.9, 0, 0.4, 2.2] },
    cam: { pos: [0.82, 3.7, 7.5], look: [-0.1, 0.24, 0], fov: 38, roll: -0.18 },
  },
  // MURK (the Divepod, the sleek turtle, No. 962; its first card picture): a dark cloud billowed out low over seven hexes, ink blue, a little teal light on its tops, haze curling off its edge; the
  // turtle floating over it, its paddles raised.
  divepod_murk: {
    style: 'tech', form: 962, color: '#2f8cff', rim: '#7cc4ff', fx: '#4fa8ff', world: 'water', seed: 9621, whole: true,
    pose: { t: 0.9, act: 0.0 }, yaw: 0.55, rear: 0.16, lift: 0.3, at: [-0.05, 0.34, -0.1],
    ring: { n: 12, r: 1.42, h: [0.26, 0.85], w: 0.11, dim: [0.34, 0.16] },
    move: { kind: 'murk', col: '#3a8fb0', seed: 21, hex: { at: [0, 0], dir: 0.2, s: 0.44, cells: [[0, 0], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], lit: [0.2, 0.2, 0.2, 0.2, 0.2, 0.2, 0.2] } },
    tone: { sky: '#020a1c', hz: ['rgba(8,34,70,0)', 'rgba(14,52,96,0.85)', '#08264a'], halo: 'rgba(0,4,12,1)', white: '220,240,255', ringWhite: '#d8ecff', star: '230,244,255', vig: 'rgba(0,4,12,0.6)', foot: ['rgba(1,6,16,0)', 'rgba(1,6,16,0.65)'], worldK: 0.8, ringGlow: [0.36, 0.14], edge: [3, 0.9, '#9fd0ff'], floorDim: 0.25 },
    lights: { hemi: [0x8ab0d8, 0x04101e, 0.5], key: [0xf0f8ff, 1.0], rim: 2.4, back: 1.4, low: [0x4fa8ff, 1.0, 0, 0.6, 2.0] },
    cam: { pos: [0.8, 3.2, 5.8], look: [0.0, 0.16, 0], fov: 38, roll: -0.18 },
  },
};

// ---------- A BRAWLER'S PICTURE (the impact style): the follower's world behind it, the follower, the blow coming at the lens, and then the card itself HIT: its glass
// shattered from the point of impact (cracks radiating out, rings of cracks round it, the shards knocked out of line, the middle crushed and a few pieces knocked out),
// and the card roughed up (scratches, scuffs, grit, chipped edges, dust). Run in the page (its source is put there with toString), after the 3-D renders.
function BRAWLER(o) {
  const { W, H, R, cv, model, floorCv, hzAt, slope, up, info, P } = o, PI = Math.PI, TAU = 2 * PI;
  const FX = P.fx, rgb = (h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)])(FX), fxa = a => 'rgba(' + rgb.join(',') + ',' + a + ')';
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const HIT = P.impact ? o.mouthAt.slice() : [P.hit[0] * W, P.hit[1] * H];   // the point of impact on the glass (where the bite lands: at its mouth, in front of the fangs)
  // the world's tones (followers round 1: P.tone for a Brawler in another world than the ice; the defaults are the Frost Maw's, unchanged)
  const TN = Object.assign({ sky: '#020818', hz: ['rgba(12,42,74,0)', 'rgba(20,60,100,0.85)', '#0c2a4a'], hot: '220,245,255', halo: 'rgba(0,6,16,1)', chip: ['#f4fcff', '#a8dcf6', '#3a7cb0', 'rgba(20,70,120,0.45)'],
    vig: 'rgba(0,4,12,0.65)', foot: ['rgba(2,8,18,0)', 'rgba(2,8,18,0.7)'] }, P.tone || {});
  // 1. FAR: its element's world (the ice energy card's glacier under an aurora: js/energygem.js, with that card's own seed), tilted with the horizon, softened
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = TN.sky; g.fillRect(0, 0, W, H);
  // (the world's glacier and aurora fill the sky from the card's top down to the horizon: drawn wider than it is tall, as the tilted sky needs the width; its blur hides the stretch)
  { const hz = hzAt(W / 2), top = -(hz + 60), hh = hz + 110, kx = 1.7;
    g.save(); g.translate(W / 2, hz); g.rotate(slope); g.filter = 'blur(2px)'; g.drawImage(ws, -225 * kx, top, 450 * kx, hh); g.filter = 'none';
    g.globalAlpha = 0.5; g.drawImage(wm, -225 * kx, top, 450 * kx, hh); g.restore(); g.globalAlpha = 1; }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -120, 0, 30); lg.addColorStop(0, TN.hz[0]); lg.addColorStop(0.8, TN.hz[1]); lg.addColorStop(1, TN.hz[2]);
  g.fillStyle = lg; g.fillRect(-W, -120, 2 * W, 150); g.restore();
  if (TN.dim) { g.fillStyle = 'rgba(0,0,0,' + TN.dim + ')'; g.fillRect(0, 0, W, H); }   // (followers round 2: the world dimmed behind a dark follower, so it stands out)
  // 2. THE FLOOR (3-D), a cold line of light along the horizon (so the tilt reads)
  g.drawImage(floorCv, 0, 0);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[26, 0.12], [8, 0.25], [2, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, fxa(0)); lb.addColorStop(0.5, h < 4 ? 'rgba(' + TN.hot + ',' + a + ')' : fxa(a)); lb.addColorStop(1, fxa(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  // 3. THE FOLLOWER: a cold glow round its silhouette (its element), then its own render, darkened a touch at its foot so the snow shell stands off the floor
  const mask = (blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(model, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  g.save(); g.globalAlpha = 0.85; g.drawImage(mask(14, TN.halo), 0, 6); g.restore();   // (a dark halo behind it: its outline reads against the bright aurora and floor)
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TN.glow == null ? 0.5 : TN.glow; g.drawImage(mask(18, FX), 0, 0); g.restore();
  if (TN.edge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TN.edge[1]; g.drawImage(mask(TN.edge[0], TN.edge[2]), 0, 0); g.restore(); }   // (followers round 2: a thin bright edge round a dark follower's silhouette, so its shape reads through the cracks)
  g.drawImage(model, 0, 0);
  // 4. THE BITE AT THE LENS: a burst of powder and ice chips thrown out of its mouth at the camera, a cold flash where the fangs strike
  g.save(); g.globalCompositeOperation = 'lighter';
  const PW = P.powder == null ? 1 : P.powder;   // (round 2: less, so its open mouth stays clear)
  blob(g, HIT[0], HIT[1], 160, [[0, 'rgba(230,250,255,' + 0.3 * PW + ')'], [0.25, fxa(0.16 * PW)], [1, fxa(0)]]);
  for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 20 + R() * 120; blob(g, HIT[0] + Math.cos(a) * d, HIT[1] + Math.sin(a) * d * 0.8, 18 + R() * 40, [[0, 'rgba(230,245,255,' + 0.16 * PW + ')'], [1, 'rgba(200,235,255,0)']]); }   // (the powder)
  g.restore();
  if (P.flame) FLAME_DASH({ g, W, H, R, cv, model, HIT, up, P, PI, TAU });
  if (P.whirl) WHIRL_FX({ g, W, H, R, cv, model, HIT, up, P, pr: o.pr });   // (followers round 11, WHIRLPOOL: fx_water.js)
  if (P.breath) BREATH_IN({ g, W, H, R, cv, model, HIT, up, P, PI, TAU });
  if (P.goo) GOO_SPLASH({ g, W, H, R, cv, model, HIT, up, P, PI, TAU });
  if (P.glitch) RIFT_GLITCH({ g, W, H, R, cv, model, HIT, up, P, PI, TAU, pr: o.pr });   // (followers round 3, RIFT IMPALE: it glitches back into being, a rift under it, the strike's flash)
  if (P.sting) STING_BURST({ g, W, H, R, cv, model, HIT, up, P, PI, TAU });   // (followers round 4, the Sundew: the flash, sparks, nectar and petals where its blade-leaf strikes)
  if (P.zig) ZIG_DASH({ g, W, H, R, cv, model, HIT, up, P, PI, TAU, pr: o.pr });   // (followers round 3, ZIGZAG DASH: its way behind it a zigzag of lightning, arcs off it, the strike's bolts at the lens)   // (followers round 2, TOXIC STOMP: goo flung out of its caldera, a splash of it where the foot lands)   // (followers round 1, EMBER SLASH: its dash's streak of fire behind it, its quills burning, flames bursting at the strike)
  if (o.SX) SECOND_FX(o, g, HIT);   // (followers round 14: QUILL BURST, ERUPTION, GRAVITY SLAM, fx_second.js)
  if (P.plow) PLOW_FX(o, g, HIT);   // (the new DUSTJAW's BULLDOZE: the dirt and dust thrown up either side of its hood)
  if (P.burst) FROM_UNDER(o, g, HIT);   // (followers round 11, DUSTJAW: the dust and clods thrown up round it)
  const chip = (G, x, y, r, ang, alpha) => {   // a faceted chip of ice: a lit face and a shaded one, a white edge
    const n = 4 + Math.floor(R() * 3), pts = []; for (let i = 0; i < n; i++) { const a = ang + i / n * TAU + (R() - 0.5) * 0.6, rr = r * (0.55 + R() * 0.6) * (i % 2 ? 1 : 1.6); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75]); }
    G.save(); G.globalAlpha = alpha; G.beginPath(); pts.forEach(([px, py], i) => i ? G.lineTo(px, py) : G.moveTo(px, py)); G.closePath();
    G.fillStyle = rad(G, x - r * 0.3, y - r * 0.3, r * 1.8, [[0, TN.chip[0]], [0.5, TN.chip[1]], [1, TN.chip[2]]]); G.fill(); G.strokeStyle = 'rgba(255,255,255,0.9)'; G.lineWidth = 1; G.stroke();
    G.beginPath(); G.moveTo(x, y); G.lineTo(pts[0][0], pts[0][1]); G.lineTo(pts[1][0], pts[1][1]); G.closePath(); G.fillStyle = TN.chip[3]; G.fill(); G.restore(); };
  const chips = cv(), cg = chips.getContext('2d');
  for (let i = 0; i < 18; i++) { const a = R() * TAU, d = 40 + Math.pow(R(), 0.8) * 200, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d * 0.9; if (y > H * 0.66) continue; chip(cg, x, y, 2.5 + R() * 6 * (d / 200), a, 0.9); }
  g.drawImage(chips, 0, 0);
  { const big = cv(), bg = big.getContext('2d'); [[W * 0.08, H * 0.12, 20], [W * 0.92, H * 0.2, 16], [W * 0.86, H * 0.05, 11], [W * 0.15, H * 0.42, 12]].forEach(([x, y, r]) => chip(bg, x, y, r, R() * TAU, 0.85));
    g.save(); g.filter = 'blur(4px)'; g.drawImage(big, 0, 0); g.restore(); }   // (the nearest chips, flying past the lens, out of focus)
  // 5. THE GRADE before the hit: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.5, H * 0.42, H * 0.78, [[0.45, 'rgba(0,0,0,0)'], [1, TN.vig]]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.62, 0, H); lg.addColorStop(0, TN.foot[0]); lg.addColorStop(1, TN.foot[1]); g.fillStyle = lg; g.fillRect(0, H * 0.62, W, H * 0.38); g.restore();

  // ---------- 6. THE GLASS SHATTERED ----------
  // The crack pattern: lines radiating from the point of impact (jagged), crossed by rings of cracks round it; each cell between them is a shard. Cells merge where a ring's crack
  // is missing (real glass does not break into a perfect web). The inner shards are knocked further out of line and turned more; a few of the second ring are knocked out.
  const snap = cv(); snap.getContext('2d').drawImage(out, 0, 0);
  const SLABS = P.glass === 'slabs', RU = Object.assign({ scuffs: 22, scrapes: 7, singles: 40, longs: 3, grain: 14, specks: 0.006, edgeSpecks: 0.03, dust: 60, chips: 26 }, P.rough || {});   // (round 2's glass and its cleaner finish; the defaults are round 1's)
  const fade = y => y > H * 0.7 ? 0.45 : 1;   // (lighter over the name plate)
  if (SLABS) SHATTER_SLABS({ g, W, H, R, cv, clear: P.clear || [], clearGlass: P.pieces === 'clear', info, snap, HIT, blob, fxa, fade, PI, TAU }); else {
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const NR = P.cracks || 13, RINGS = [0, 22, 52, 96, 160, 250, 380, 1100];
  const angs = []; for (let i = 0; i < NR; i++) angs.push((i + (R() - 0.5) * 0.7) / NR * TAU); angs.sort((a, b) => a - b);
  const V = angs.map((a, i) => RINGS.map((r, k) => { if (k === 0) return HIT.slice(); const aa = a + (R() - 0.5) * 0.12 * (k < 3 ? 1.5 : 1), rr = r * (0.85 + R() * 0.3); return [HIT[0] + Math.cos(aa) * rr, HIT[1] + Math.sin(aa) * rr]; }));
  const ringOn = angs.map(() => RINGS.map((r, k) => k === 0 || k === RINGS.length - 1 || R() < (k < 3 ? 0.9 : k < 5 ? 0.7 : 0.45)));   // (is the ring's crack there between line i and i+1)
  const ringMid = angs.map((a, i) => RINGS.map((r, k) => { const p = V[i][k], q = V[(i + 1) % NR][k]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - HIT[0], dy = m[1] - HIT[1], L = Math.hypot(dx, dy) || 1, b = (R() - 0.3) * 0.18 * r; return [m[0] + dx / L * b, m[1] + dy / L * b]; }));
  const shards = [];
  for (let i = 0; i < NR; i++) { const j = (i + 1) % NR; let k0 = 0;
    for (let k = 1; k < RINGS.length; k++) { if (!ringOn[i][k]) continue;
      const poly = []; for (let q = k0; q <= k; q++) poly.push(V[i][q]); poly.push(ringMid[i][k]); for (let q = k; q >= k0; q--) poly.push(V[j][q]); if (k0 > 0) poly.push(ringMid[i][k0]);
      shards.push({ poly, k0, k, i }); k0 = k; } }
  // the dark behind the glass (what shows in the gaps and the holes)
  g.fillStyle = '#01040a'; g.fillRect(0, 0, W, H);
  const holes = [];
  { const cand = shards.filter(s => s.k0 >= 1 && s.k0 <= 3 && s.k <= 4 && Math.max(...s.poly.map(p => p[1])) < H * 0.6 && A(...s.poly.reduce((a, p) => [a[0] + p[0] / s.poly.length, a[1] + p[1] / s.poly.length], [0, 0])) <= 20);   // (one cluster of pieces knocked out, off the follower: one hole, not two, which would read as eyes)
    if (cand.length) { const c0 = cand[Math.floor(R() * cand.length)]; c0.out = true; cand.forEach(s => { if (s !== c0 && (s.i === (c0.i + 1) % NR) && R() < 0.7) s.out = true; }); } }
  shards.forEach(s => {
    const c = s.poly.reduce((a, p) => [a[0] + p[0] / s.poly.length, a[1] + p[1] / s.poly.length], [0, 0]), dx = c[0] - HIT[0], dy = c[1] - HIT[1], L = Math.hypot(dx, dy) || 1;
    const f = Math.pow(Math.max(0, 1 - s.k0 / 6), 1.6);   // (how hard this shard was hit: the nearer the middle, the harder)
    const onIt = A(c[0], c[1]) > 20;   // (over the follower: never knocked out, so it reads)
    if (s.out) { holes.push(s); return; }   // (knocked out)
    s.on = onIt;
    const calm = onIt ? 0.6 : 1, push = (1.2 + 6 * f) * (0.5 + R()) * calm, side = (R() - 0.5) * 4 * f * calm, rot = (R() - 0.5) * 0.06 * f * calm;
    s.d = [dx / L * push - dy / L * side, dy / L * push + dx / L * side]; s.rot = rot; s.c = c;
    g.save(); g.beginPath(); s.poly.forEach(([x, y], q) => { const X = x + s.d[0], Y = y + s.d[1]; q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.clip();
    g.translate(c[0] + s.d[0], c[1] + s.d[1]); g.rotate(rot); g.translate(-c[0], -c[1]); g.drawImage(snap, 0, 0); g.restore();
    // each shard catches the light a little differently (a sheen across it), so the pieces read as glass
    g.save(); g.beginPath(); s.poly.forEach(([x, y], q) => { const X = x + s.d[0], Y = y + s.d[1]; q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.clip();
    const a = R() * TAU, sh = g.createLinearGradient(c[0] - Math.cos(a) * 80, c[1] - Math.sin(a) * 80, c[0] + Math.cos(a) * 80, c[1] + Math.sin(a) * 80);
    const st = 0.03 + 0.09 * R() * (0.4 + f); sh.addColorStop(0, 'rgba(220,245,255,0)'); sh.addColorStop(0.5, 'rgba(220,245,255,' + st + ')'); sh.addColorStop(1, 'rgba(220,245,255,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
  });
  // the crack lines: each shard's edge as a bevel (a dark line, a bright edge where the glass's thickness catches the light), heavier near the middle and thinner going out
  shards.forEach(s => { if (!s.d) return; const f = Math.max(0, 1 - s.k0 / 6);
    const path = (ox, oy) => { g.beginPath(); s.poly.forEach(([x, y], q) => { const X = x + s.d[0] + ox, Y = y + s.d[1] + oy; q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); };
    g.save(); g.lineJoin = 'round'; const al = fade(s.c[1]) * (s.on ? 0.75 : 1);
    g.strokeStyle = 'rgba(0,4,12,' + (0.75 * al) + ')'; g.lineWidth = 1.4 + 1.6 * f; path(0, 0); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(200,240,255,' + ((0.35 + 0.4 * f) * al) + ')'; g.lineWidth = 0.9; path(-0.7, -0.7); g.stroke();
    g.restore(); });
  // the holes: pieces knocked out, black behind, their broken edge glinting
  holes.forEach(s => { g.save(); g.beginPath(); s.poly.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = '#010309'; g.fill();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(220,248,255,0.8)'; g.lineWidth = 1.2; g.stroke(); g.restore(); });
  // the middle crushed: a white star of fine fractures and powdered glass right at the point of impact, with a cold flash
  g.save(); g.globalCompositeOperation = 'lighter';
  blob(g, HIT[0], HIT[1], 34, [[0, 'rgba(255,255,255,0.7)'], [0.3, 'rgba(210,245,255,0.25)'], [1, fxa(0)]]);
  for (let i = 0; i < 90; i++) { const a = R() * TAU, r0 = R() * 8, r1 = r0 + 5 + Math.pow(R(), 1.5) * 36; g.strokeStyle = 'rgba(235,250,255,' + (0.25 + R() * 0.5) + ')'; g.lineWidth = 0.5 + R() * 0.8;
    g.beginPath(); g.moveTo(HIT[0] + Math.cos(a) * r0, HIT[1] + Math.sin(a) * r0); g.lineTo(HIT[0] + Math.cos(a + (R() - 0.5) * 0.2) * r1, HIT[1] + Math.sin(a + (R() - 0.5) * 0.2) * r1); g.stroke(); }
  for (let i = 0; i < 120; i++) { const a = R() * TAU, d = Math.pow(R(), 2) * 60; g.fillStyle = 'rgba(240,252,255,' + (0.3 + R() * 0.6) + ')'; g.fillRect(HIT[0] + Math.cos(a) * d, HIT[1] + Math.sin(a) * d, 1 + R() * 1.5, 1 + R() * 1.5); }
  g.restore();
  // hairline cracks branching off the main ones, out toward the edges
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const s = shards[Math.floor(R() * shards.length)]; if (!s.d || s.k0 < 2) continue; const p = s.poly[Math.floor(R() * s.poly.length)];
    let x = p[0] + s.d[0], y = p[1] + s.d[1], a = Math.atan2(y - HIT[1], x - HIT[0]) + (R() - 0.5) * 1.6; const pts = [[x, y]]; for (let q = 0; q < 4; q++) { a += (R() - 0.5) * 0.6; x += Math.cos(a) * (6 + R() * 14); y += Math.sin(a) * (6 + R() * 14); pts.push([x, y]); }
    const al = fade(y); g.strokeStyle = 'rgba(0,4,12,' + (0.5 * al) + ')'; g.lineWidth = 0.9; g.beginPath(); pts.forEach(([X, Y], q) => q ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.stroke();
    g.strokeStyle = 'rgba(210,240,255,' + (0.3 * al) + ')'; g.lineWidth = 0.5; g.beginPath(); pts.forEach(([X, Y], q) => q ? g.lineTo(X - 0.6, Y - 0.6) : g.moveTo(X - 0.6, Y - 0.6)); g.stroke(); }
  g.restore();
  // a few glints: bright points where the broken edges catch the light
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) { const s = shards[Math.floor(R() * shards.length)]; if (!s.d || s.k0 > 4) continue; const p = s.poly[Math.floor(R() * s.poly.length)], x = p[0] + s.d[0], y = p[1] + s.d[1]; if (y > H * 0.7) continue;
    blob(g, x, y, 7 + R() * 7, [[0, 'rgba(255,255,255,0.85)'], [0.3, 'rgba(200,240,255,0.3)'], [1, 'rgba(200,240,255,0)']]);
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.7; const L = 8 + R() * 10; g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L * 0.6); g.lineTo(x, y + L * 0.6); g.stroke(); }
  g.restore();
  info.shards = shards.length; info.holes = holes.length;
  }
  if (P.burst || P.out) UP_THROUGH(o, g);   // (followers round 11, DUSTJAW: its head and neck up through the broken glass)
  if (P.through) { g.save(); g.beginPath(); g.arc(HIT[0], HIT[1], P.through, 0, TAU); g.clip(); g.drawImage(model, 0, 0); g.restore(); }   // (followers round 2: its foot punched through the glass: in the hole where the glass came out, the follower itself, unbroken)

  // ---------- 7. ROUGHED UP: scratches, scuffs, grit, dust, chipped edges ----------
  // scuffs: rubbed patches (lighter, soft) and grime (darker, soft), mostly toward the edges and corners
  g.save();
  for (let i = 0; i < RU.scuffs; i++) { const edge = R() < 0.7, x = edge ? (R() < 0.5 ? R() * W * 0.25 : W - R() * W * 0.25) : R() * W, y = R() * H, r = 20 + R() * 60, light = R() < 0.55;
    g.save(); g.translate(x, y); g.rotate(R() * PI); g.scale(1, 0.3 + R() * 0.5); blob(g, 0, 0, r, light ? [[0, 'rgba(200,220,235,0.1)'], [1, 'rgba(200,220,235,0)']] : [[0, 'rgba(10,8,6,0.28)'], [1, 'rgba(10,8,6,0)']]); g.restore(); }
  g.restore();
  // scratches: fine bright lines, some alone, some in parallel bunches (a scrape), a few long ones across the card
  const scratch = (x, y, a, L, w, al) => { const bend = (R() - 0.5) * L * 0.15, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L, mx = (x + ex) / 2 - Math.sin(a) * bend, my = (y + ey) / 2 + Math.cos(a) * bend;
    const gr = g.createLinearGradient(x, y, ex, ey); gr.addColorStop(0, 'rgba(230,240,250,0)'); gr.addColorStop(0.2, 'rgba(230,240,250,' + al + ')'); gr.addColorStop(0.75, 'rgba(230,240,250,' + al * 0.7 + ')'); gr.addColorStop(1, 'rgba(230,240,250,0)');
    g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,' + al * 0.5 + ')'; g.lineWidth = w * 0.8; g.beginPath(); g.moveTo(x + 0.8, y + 0.8); g.quadraticCurveTo(mx + 0.8, my + 0.8, ex + 0.8, ey + 0.8); g.stroke(); };
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < RU.scrapes; i++) { const x = R() * W, y = R() * H, a = -0.4 + (R() - 0.5) * 1.2, n = 3 + Math.floor(R() * 5); for (let q = 0; q < n; q++) scratch(x + q * 2.2 + R(), y + q * 3 + R() * 2, a + (R() - 0.5) * 0.04, 30 + R() * 70, 0.6 + R() * 0.5, 0.26 + R() * 0.24); }
  for (let i = 0; i < RU.singles; i++) scratch(R() * W, R() * H, R() * TAU, 6 + R() * 30, 0.5 + R() * 0.6, 0.15 + R() * 0.25);
  for (let i = 0; i < RU.longs; i++) scratch(R() * W * 0.3, R() * H, -0.3 + (R() - 0.5) * 0.5, 200 + R() * 200, 0.8, 0.22);
  g.restore();
  // grit: a fine speckle of dark and light specks all over, thicker at the edges
  { const id = g.getImageData(0, 0, W, H), d = id.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y), edge = e < 30 ? 1 - e / 30 : 0, n = R(), i4 = (y * W + x) * 4, j = (R() - 0.5) * RU.grain;   // (a light grain over everything)
      d[i4] += j; d[i4 + 1] += j; d[i4 + 2] += j;
      if (n < RU.specks + RU.edgeSpecks * edge) { const v = R() < 0.6 ? -70 - R() * 60 : 60 + R() * 60; d[i4] += v; d[i4 + 1] += v; d[i4 + 2] += v; } }
    g.putImageData(id, 0, 0); }
  if (P.overCv) { const sh = cv(), q = sh.getContext('2d'); q.filter = 'blur(7px)'; q.drawImage(P.overCv, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = 'rgba(2,4,9,0.75)'; q.fillRect(0, 0, W, H); g.drawImage(sh, 6, 10); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.filter = 'blur(2px)'; q.drawImage(P.overCv, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = P.rim; q.fillRect(0, 0, W, H); g.save(); g.globalAlpha = 0.7; g.drawImage(sh, 0, 0); g.restore(); g.drawImage(P.overCv, 0, 0); }   // (followers round 13, CHAIN HOOK: what comes out through the glass)
  if (o.SX) SECOND_OVER(o, g, HIT);   // (followers round 14: the quill, the goo out through the glass)
  // dust: soft motes in the air and a haze of grit settled along the bottom and in the corners
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < RU.dust; i++) { const x = R() * W, y = R() * H, r = 0.6 + Math.pow(R(), 3) * 3; blob(g, x, y, r * 2.5, [[0, 'rgba(220,235,250,' + (0.25 + R() * 0.35) + ')'], [1, 'rgba(220,235,250,0)']]); }
  g.restore();
  // chipped edges: bites knocked out of the card's edge (the dark card stock showing, a pale broken rim), more at the corners
  g.save();
  const chipEdge = (x, y, nx, ny, r) => { const tx = -ny, ty = nx, pts = [[x - tx * r, y - ty * r]]; const n = 4 + Math.floor(R() * 3);
    for (let q = 1; q < n; q++) { const t = q / n, dep = r * (0.4 + R() * 0.7) * Math.sin(t * PI); pts.push([x + tx * r * (2 * t - 1) + nx * -dep + (R() - 0.5) * 2, y + ty * r * (2 * t - 1) + ny * -dep]); } pts.push([x + tx * r, y + ty * r]);
    pts.push([x + tx * r + nx * 4, y + ty * r + ny * 4]); pts.push([x - tx * r + nx * 4, y - ty * r + ny * 4]);
    g.beginPath(); pts.forEach(([X, Y], q) => q ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.closePath(); g.fillStyle = '#05070c'; g.fill();
    g.strokeStyle = 'rgba(190,215,235,0.55)'; g.lineWidth = 0.9; g.beginPath(); pts.slice(0, n + 1).forEach(([X, Y], q) => q ? g.lineTo(X, Y) : g.moveTo(X, Y)); g.stroke(); };
  for (let i = 0; i < RU.chips; i++) { const side = Math.floor(R() * 4), t = R() < 0.4 ? (R() < 0.5 ? R() * 0.12 : 1 - R() * 0.12) : R(), r = 2 + Math.pow(R(), 2) * 9;
    if (side === 0) chipEdge(t * W, 0, 0, -1, r); else if (side === 1) chipEdge(t * W, H, 0, 1, r); else if (side === 2) chipEdge(0, t * H, -1, 0, r); else chipEdge(W, t * H, 1, 0, r); }
  // the corners worn: rounded off and rubbed pale
  for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) blob(g, cx, cy, 28 + R() * 14, [[0, 'rgba(200,215,230,0.22)'], [1, 'rgba(200,215,230,0)']]);
  g.restore();
  info.hit = HIT.map(Math.round);
  return { png: out.toDataURL('image/png'), info };
}

// ROUND 2's GLASS (the owner, 2026-11-17: "Fewer, bigger cracks" and "Pieces flying out"): a few bold breaks from the point of impact that split the card into large slabs, the
// middle knocked clean out, and those pieces (and a few more) bursting toward the viewer: bigger as they come nearer, turned, each carrying its own bit of the picture, with the
// glass's thickness at its edge. The gaps they left are dark, their broken rims glinting.
function SHATTER_SLABS(o) {
  const { g, W, H, R, cv, clear, snap, HIT, blob, fxa, fade, PI, TAU } = o;
  const NR = 7, RAD = [0, 46, 120, 215, 330, 500, 1100];   // (radii along each break; rings of cracks only at 46 (the hole's rim), sometimes at 120 or 215, and the edge)
  const angs = []; for (let i = 0; i < NR; i++) angs.push((i + (R() - 0.5) * 0.55) / NR * TAU + 0.35); angs.sort((a, b) => a - b);
  const V = angs.map(a => RAD.map((r, k) => { if (k === 0) return HIT.slice(); const aa = a + (R() - 0.5) * (k === 1 ? 0.25 : 0.1), rr = r * (0.88 + R() * 0.24); return [HIT[0] + Math.cos(aa) * rr, HIT[1] + Math.sin(aa) * rr]; }));
  const ringOn = angs.map(() => RAD.map((r, k) => k === 1 || k === RAD.length - 1 || ((k === 2 || k === 3) && R() < 0.3)));
  const mid = angs.map((a, i) => RAD.map((r, k) => { const p = V[i][k], q = V[(i + 1) % NR][k], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], dx = m[0] - HIT[0], dy = m[1] - HIT[1], L = Math.hypot(dx, dy) || 1, b = (R() - 0.2) * 0.22 * r; return [m[0] + dx / L * b, m[1] + dy / L * b]; }));
  const shards = [];
  for (let i = 0; i < NR; i++) { const j = (i + 1) % NR; let k0 = 0;
    for (let k = 1; k < RAD.length; k++) { if (!ringOn[i][k]) continue;
      const poly = []; for (let q = k0; q <= k; q++) poly.push(V[i][q]); poly.push(mid[i][k]); for (let q = k; q >= k0; q--) poly.push(V[j][q]); if (k0 > 0) poly.push(mid[i][k0]);
      const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]); shards.push({ poly, k0, k, i, c }); k0 = k; } }
  // which go: every piece of the middle (inside the hole's rim), and one or two of the slabs round it whose middle is dark (the cave or the sky: the Maw's shell stays in place)
  const lum = (x, y) => { const d = snap.getContext('2d').getImageData(Math.max(0, Math.min(W - 1, x | 0)), Math.max(0, Math.min(H - 1, y | 0)), 1, 1).data; return 0.3 * d[0] + 0.59 * d[1] + 0.11 * d[2]; };
  shards.forEach(s => { if (s.k0 === 0) s.out = true; });
  const cand = shards.filter(s => s.k0 === 1 && s.k === 2 && s.c[1] < H * 0.62 && lum(s.c[0], s.c[1]) < 90 && (!o.clearGlass || s.poly.every(([x, y]) => clear.every(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) > cr))));   // (round 3: not over its fangs and teeth)
  for (let n = 0; n < 1 && cand.length; n++) cand.splice(Math.floor(R() * cand.length), 1)[0].out = true;
  const path = (G, poly, d, ox, oy) => { G.beginPath(); poly.forEach(([x, y], q) => { const X = x + d[0] + (ox || 0), Y = y + d[1] + (oy || 0); q ? G.lineTo(X, Y) : G.moveTo(X, Y); }); G.closePath(); };
  // behind the glass: dark, a cold light leaking round the hole
  g.fillStyle = '#01040a'; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, HIT[0], HIT[1], 120, [[0, fxa(0.22)], [1, fxa(0)]]); g.restore();
  // the slabs that stay: nudged out of line a little and turned a hair, each with its own sheen
  shards.forEach(s => { if (s.out) return; const dx = s.c[0] - HIT[0], dy = s.c[1] - HIT[1], L = Math.hypot(dx, dy) || 1, push = (s.k0 === 1 ? 4 : 2) + R() * 2.5, side = (R() - 0.5) * 3;
    s.d = [dx / L * push - dy / L * side, dy / L * push + dx / L * side]; const rot = (R() - 0.5) * (s.k0 === 1 ? 0.02 : 0.01);
    g.save(); path(g, s.poly, s.d); g.clip(); g.translate(s.c[0] + s.d[0], s.c[1] + s.d[1]); g.rotate(rot); g.translate(-s.c[0], -s.c[1]); g.drawImage(snap, 0, 0); g.restore();
    g.save(); path(g, s.poly, s.d); g.clip(); const a = R() * TAU, sh = g.createLinearGradient(s.c[0] - Math.cos(a) * 140, s.c[1] - Math.sin(a) * 140, s.c[0] + Math.cos(a) * 140, s.c[1] + Math.sin(a) * 140);
    sh.addColorStop(0, 'rgba(220,245,255,0)'); sh.addColorStop(0.5, 'rgba(220,245,255,' + (0.04 + 0.06 * R()) + ')'); sh.addColorStop(1, 'rgba(220,245,255,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore(); });
  // the bold breaks: a dark gap, the glass's thick edge catching the light on one side
  shards.forEach(s => { if (!s.d) return; const al = fade(s.c[1]);
    g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(0,3,10,' + (0.85 * al) + ')'; g.lineWidth = 3.2; path(g, s.poly, s.d); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(190,235,255,' + (0.55 * al) + ')'; g.lineWidth = 1.5; path(g, s.poly, s.d, -1.1, -1.1); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + (0.35 * al) + ')'; g.lineWidth = 0.6; path(g, s.poly, s.d, -1.6, -1.6); g.stroke(); g.restore(); });
  // the gaps' rims: the broken edge of the glass round where the pieces came out, glinting, a few short fractures running off it
  shards.forEach(s => { if (!s.out) return; const rim = s.k0 === 0 ? s.poly.filter(p => p !== HIT && !(p[0] === HIT[0] && p[1] === HIT[1])) : s.poly;   // (the middle's pieces: only their outer edge is the hole's rim)
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(210,245,255,0.75)'; g.lineWidth = 1.4; g.beginPath(); rim.forEach(([x, y], q) => q ? g.lineTo(x, y) : g.moveTo(x, y)); if (s.k0) g.closePath(); g.stroke(); g.restore(); });
  g.save(); g.lineCap = 'round';
  for (let n = 0; n < 26; n++) { const a = R() * TAU, r0 = 44 + R() * 8, r1 = r0 + 8 + R() * 26, x0 = HIT[0] + Math.cos(a) * r0, y0 = HIT[1] + Math.sin(a) * r0, x1 = HIT[0] + Math.cos(a + (R() - 0.5) * 0.15) * r1, y1 = HIT[1] + Math.sin(a + (R() - 0.5) * 0.15) * r1;
    g.strokeStyle = 'rgba(0,3,10,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(210,240,255,0.45)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x0 - 0.6, y0 - 0.6); g.lineTo(x1 - 0.6, y1 - 0.6); g.stroke(); }
  g.restore();
  // THE PIECES FLYING OUT: each piece that went, and the middle broken in two more, thrown out from the hit toward the lens: further out and bigger the nearer they come,
  // turned and tipped (a skew), the glass's thickness drawn as a pale edge behind its face, its face carrying its bit of the picture under a bright sheen, its rim white.
  if (o.clearGlass) CLEAR_PIECES(); else {
  const pieces = []; shards.forEach(s => { if (!s.out) return;
    pieces.push(s.poly); });
  const fly = [];
  pieces.forEach(poly => { const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]); let dx = c[0] - HIT[0], dy = c[1] - HIT[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const near = fly.length / pieces.length * 0.8 + R() * 0.2; fly.push({ poly, c, dx, dy, dist: 40 + near * 250 + L * 0.4, sc: 1.3 + near * 1.6, rot: (R() - 0.5) * 1.2, skew: (R() - 0.5) * 0.5, near }); });   // (spread from near the hole to past the lens)
  fly.sort((a, b) => a.near - b.near);   // (the nearest drawn last)
  fly.forEach(f => {
    const pc = cv(), pg = pc.getContext('2d'); pg.save(); path(pg, f.poly, [0, 0]); pg.clip(); pg.drawImage(snap, 0, 0); pg.restore();
    let X, Y, ok = false; for (let t = 0; t < 60; t++) {   // (where it lands: along its way out, nudged off the follower's fangs (clear: [x, y, r] on the picture) so they stay in sight)
      const a = Math.atan2(f.dy, f.dx) + (t ? (R() - 0.5) * 1.4 : 0), d = f.dist * (t ? 0.7 + R() * 0.6 : 1); X = f.c[0] + Math.cos(a) * d; Y = f.c[1] + Math.sin(a) * d * 0.9;
      const sz = 22 * f.sc; if (Y + sz * 0.5 < H * 0.6 && clear.every(([cx, cy, cr]) => Math.hypot(X - cx, Y - cy) > cr + sz)) { ok = true; break; } }   // (and none over the name plate)
    if (!ok) return;   // (nowhere clear for it: left out)
    const put = (G, fn) => { G.save(); G.translate(X, Y); G.rotate(f.rot); G.transform(1, 0, f.skew, 1, 0, 0); G.scale(f.sc, f.sc); G.translate(-f.c[0], -f.c[1]); fn(G); G.restore(); };
    const lay = cv(), lg = lay.getContext('2d');
    put(lg, G => { G.fillStyle = 'rgba(70,140,180,0.9)'; path(G, f.poly, [2.5, 3.5]); G.fill(); G.strokeStyle = 'rgba(200,240,255,0.7)'; G.lineWidth = 1 / f.sc; G.stroke(); });   // (its thickness)
    put(lg, G => { G.globalAlpha = 0.6; G.drawImage(pc, 0, 0); G.globalAlpha = 1; G.save(); path(G, f.poly, [0, 0]); G.clip();
      const sh = G.createLinearGradient(f.c[0] - 60, f.c[1] - 60, f.c[0] + 60, f.c[1] + 60); sh.addColorStop(0, 'rgba(230,250,255,0.3)'); sh.addColorStop(0.45, 'rgba(200,240,255,0.04)'); sh.addColorStop(1, 'rgba(200,240,255,0.14)');
      G.fillStyle = sh; G.fillRect(0, 0, W, H); G.strokeStyle = 'rgba(255,255,255,0.35)'; G.lineWidth = 5 / f.sc; path(G, f.poly, [0, 0]); G.stroke(); G.restore(); G.strokeStyle = 'rgba(255,255,255,0.95)'; G.lineWidth = 1.4 / f.sc; path(G, f.poly, [0, 0]); G.stroke(); });   // (a clear face: the world behind shows through it, its rim bright inside and out)
    g.save(); g.globalAlpha = 0.6; g.filter = 'blur(6px)'; g.drawImage(lay, 0, 0); g.restore();   // (a soft shadow-glow round it, for depth)
    g.save(); if (f.near > 0.75) g.filter = 'blur(' + (1.5 + (f.near - 0.75) * 10) + 'px)'; g.drawImage(lay, 0, 0); g.restore();   // (the nearest out of focus)
  });
  }
  // ROUND 3's PIECES (clear glass): each piece that went (the middle's broken in two), thrown out all round the hit (up, down and to the sides), bigger the nearer they come.
  // Each is CLEAR: what lies behind it on the card seen through it, shifted and a little magnified (refraction) and faintly tinted; a bright streak of reflection across it;
  // its thickness as a pale band along one side with a bright line; a white rim with a hair of colour split at its edge; a faint shadow behind. The nearest out of focus.
  function CLEAR_PIECES() {
    const pieces = []; shards.forEach(s => { if (!s.out) return; if (s.k0 === 0) { const p = s.poly, m = Math.floor(p.length / 2); pieces.push(p.slice(0, m + 1), p.slice(m).concat([p[0]])); } else pieces.push(s.poly); });   // (the middle's each broken in two; a piece with nowhere clear to land is left out)
    const n = pieces.length, ord = pieces.map((p, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ord[i], ord[j]] = [ord[j], ord[i]]; }
    const fly = [];
    ord.forEach((pi, q) => { const poly = pieces[pi], c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length], [0, 0]), near = R();
      fly.push({ poly, c, ang: (q + 0.5) / n * TAU + (R() - 0.5) * 0.4, dist: 100 + near * 190, sc: 1.3 + near * 1.5, rot: (R() - 0.5) * 1.4, skew: (R() - 0.5) * 0.5, near }); });   // (their ways out spread evenly round the hit)
    fly.sort((a, b) => a.near - b.near);
    const back = cv(); back.getContext('2d').drawImage(g.canvas, 0, 0);   // (the card as it is now, cracked: what is seen through each piece)
    let placed = 0;
    fly.forEach(f => {
      let X, Y, ok = false; for (let t = 0; t < 90; t++) { const a = f.ang + (t ? (R() - 0.5) * 0.9 : 0), d = Math.max(95, f.dist * (t ? 0.55 + R() * 0.9 : 1));   // (flown well clear of its mouth)
        X = HIT[0] + Math.cos(a) * d; Y = HIT[1] + Math.sin(a) * d * 0.9;
        const sz = 20 * f.sc, plate = Y + sz * 0.5 < H * 0.56 || X < 50 || X > W - 50;   // (the name kept clear: below its top only down the card's two sides)
        if (plate && X > -10 && X < W + 10 && Y > -10 && clear.every(([cx, cy, cr]) => Math.hypot(X - cx, Y - cy) > cr + sz)) { ok = true; break; } }
      if (!ok) return; placed++;
      const tf = G => { G.translate(X, Y); G.rotate(f.rot); G.transform(1, 0, f.skew, 1, 0, 0); G.scale(f.sc, f.sc); G.translate(-f.c[0], -f.c[1]); };
      const shape = (G, ox, oy) => { G.save(); G.translate(ox || 0, oy || 0); tf(G); path(G, f.poly, [0, 0]); G.restore(); };   // (the path stays after restore, in screen space)
      const lay = cv(), L = lay.getContext('2d'), th = [2 + f.sc * 1.6, 3 + f.sc * 2];
      shape(L, th[0], th[1]); L.fillStyle = 'rgba(110,180,220,0.42)'; L.fill(); L.strokeStyle = 'rgba(210,245,255,0.7)'; L.lineWidth = 1; L.stroke();   // its thickness
      shape(L); L.save(); L.clip(); L.clearRect(0, 0, W, H);
      const rx = (R() - 0.5) * 14, ry = (R() - 0.5) * 14; L.translate(X, Y); L.scale(1.1, 1.1); L.translate(-X + rx, -Y + ry); L.drawImage(back, 0, 0); L.setTransform(1, 0, 0, 1, 0, 0);   // the card behind, refracted
      L.fillStyle = 'rgba(170,225,255,0.13)'; L.fillRect(0, 0, W, H);   // its tint
      const sa = -0.8 + (R() - 0.5) * 0.6, sw = 18 * f.sc, so = (R() - 0.5) * 14 * f.sc, sx = X + Math.cos(sa + PI / 2) * so, sy = Y + Math.sin(sa + PI / 2) * so;   // a streak of reflection across it
      const st = L.createLinearGradient(sx - Math.cos(sa + PI / 2) * sw, sy - Math.sin(sa + PI / 2) * sw, sx + Math.cos(sa + PI / 2) * sw, sy + Math.sin(sa + PI / 2) * sw);
      st.addColorStop(0, 'rgba(255,255,255,0)'); st.addColorStop(0.45, 'rgba(255,255,255,0.32)'); st.addColorStop(0.55, 'rgba(255,255,255,0.4)'); st.addColorStop(1, 'rgba(255,255,255,0)'); L.fillStyle = st; L.fillRect(0, 0, W, H);
      shape(L); L.strokeStyle = 'rgba(220,250,255,0.35)'; L.lineWidth = 6; L.stroke(); L.restore();   // (a glow inside its edge)
      shape(L, 1, 0.5); L.strokeStyle = 'rgba(255,140,150,0.35)'; L.lineWidth = 1; L.stroke(); shape(L, -1, -0.5); L.strokeStyle = 'rgba(120,230,255,0.45)'; L.stroke();   // (a hair of colour split at its rim)
      shape(L); L.strokeStyle = 'rgba(255,255,255,0.95)'; L.lineWidth = 1.4; L.stroke();
      g.save(); g.filter = 'blur(5px)'; shape(g, 5, 8); g.fillStyle = 'rgba(0,4,14,0.35)'; g.fill(); g.restore();   // (a faint shadow behind, to lift it off the card)
      g.save(); if (f.near > 0.72) g.filter = 'blur(' + (1 + (f.near - 0.72) * 9) + 'px)'; g.drawImage(lay, 0, 0); g.restore(); });
    o.info.pieces = placed;
  }
  // splinters: small bright slivers of glass thrown out with them
  g.save();
  for (let n = 0; n < 14; n++) { const a = R() * TAU, d = 40 + Math.pow(R(), 0.7) * 230, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d, L = 4 + R() * 12 * (d / 150), w = 1.5 + R() * 3;
    g.save(); g.translate(x, y); g.rotate(a + (R() - 0.5) * 1.5); g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, -w); g.lineTo(L * 0.7, 0); g.lineTo(0, w * 0.6); g.closePath();
    g.fillStyle = 'rgba(200,240,255,0.55)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 0.7; g.stroke(); g.restore(); }
  g.restore();
  // the hit's cold flash, small, at the heart of the hole
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, HIT[0], HIT[1], 40, [[0, 'rgba(255,255,255,0.55)'], [0.4, fxa(0.2)], [1, fxa(0)]]); g.restore();
}

// ---------- A TECHNICIAN'S PICTURE (the ring style: the owner, 2026-11-17, "surrounded by a very intact ring of crystals while they raise their claws or whatever they have"):
// its element's world behind, the floor, the follower rearing inside a WHOLE ring of crystals (in the 3-D render), the ring's light on the floor and rising off it. Clean: no cracks,
// no grit (those are the Brawlers'). Run in the page (its source is put there with toString), after the 3-D renders.
function TECH(o) {
  const { W, H, R, cv, model, ringCv, bodyCv, floorCv, pr, hzAt, slope, up, info, P, ringTips } = o, PI = Math.PI, TAU = 2 * PI;
  const rgb = (h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)])(P.fx), fxa = a => 'rgba(' + rgb.join(',') + ',' + a + ')';
  const out = cv(), g = out.getContext('2d');
  // the world's tones (followers round 1: P.tone for a Technician in another world than the core; the defaults are the Hammer Slug's, unchanged)
  const TN = Object.assign({ sky: '#010a09', hz: ['rgba(4,38,31,0)', 'rgba(6,60,50,0.85)', '#04261f'], halo: 'rgba(0,8,6,1)', white: '220,255,248', ringWhite: '#d8fff6', star: '230,255,250', vig: 'rgba(0,8,6,0.6)', foot: ['rgba(1,10,9,0)', 'rgba(1,10,9,0.65)'],
    worldK: 0.6, ringGlow: [0.55, 0.35] }, P.tone || {});
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  // 1. FAR: the core energy card's reactor (its hex lattice and rings: js/energygem.js, with that card's own seed), tilted with the horizon, softened
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = TN.sky; g.fillRect(0, 0, W, H);
  { const hz = hzAt(W / 2), top = -(hz + 60), hh = hz + 110, kx = 1.6;
    g.save(); g.translate(W / 2, hz); g.rotate(slope); g.filter = 'blur(1.5px)'; g.drawImage(ws, -225 * kx, top, 450 * kx, hh); g.filter = 'none';
    g.globalAlpha = TN.worldK; g.drawImage(wm, -225 * kx, top, 450 * kx, hh); g.restore(); g.globalAlpha = 1; }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -110, 0, 30); lg.addColorStop(0, TN.hz[0]); lg.addColorStop(0.8, TN.hz[1]); lg.addColorStop(1, TN.hz[2]);
  g.fillStyle = lg; g.fillRect(-W, -110, 2 * W, 140); g.restore();
  if (TN.dim) { g.fillStyle = 'rgba(0,0,0,' + TN.dim + ')'; g.fillRect(0, 0, W, H); }   // (followers round 3: the world dimmed behind a dark follower, as the Seeper's)
  // 2. THE FLOOR (3-D), a line of the reactor's light along the horizon, and the ring's light on the floor: a glowing circle where the crystals stand, soft light pooled inside it
  if (TN.floorDim) { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = 'rgba(0,0,0,' + TN.floorDim + ')'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); } else
  g.drawImage(floorCv, 0, 0);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[24, 0.1], [7, 0.22], [2, 0.5]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, fxa(0)); lb.addColorStop(0.5, fxa(a)); lb.addColorStop(1, fxa(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  const circ = (r, y) => { const pts = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * TAU; pts.push(pr([Math.sin(a) * r, y || 0.01, Math.cos(a) * r])); } return pts; };
  const line = (pts, w, col, blur) => { g.save(); g.globalCompositeOperation = 'lighter'; if (blur) g.filter = 'blur(' + blur + 'px)'; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
  if (P.ring.n) { const pool = circ(P.ring.r); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(14px)'; g.fillStyle = fxa(0.16); g.beginPath(); pool.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.restore();
    line(pool, 14, fxa(0.25), 8); line(pool, 3, fxa(0.7), 1); line(pool, 1, 'rgba(' + TN.white + ',0.8)');
    const inner = circ(P.ring.r * 0.72); g.save(); g.setLineDash([10, 9]); line(inner, 1.5, fxa(0.45)); g.restore(); }   // (an inner dashed ring, as the reactor's own)
  if (P.lane) LANE_FX(o, g);   // (followers round 13, FAST LANE: its six hexes, under him)
  if (P.tunnel) TUNNEL_FX(o, g, 0);   // (followers round 11, DUST FEELER: its tunnel's two mouths, under it)
  if (P.move) MOVE_FX(o, g, mask, TN, 0);   // (a new Secondary's hexes, followers round 11)
  if (P.field) FIELD_FX(o, g, fxa, TN, 0);   // (PHASE FIELD: its seven hexes on the floor, under him)
  if (o.roll) ROLL_FX(o, g, mask, 0);   // (followers round 6, BLADE ROLL: his shadow and his way on the floor, under him)
  // 3. THE FOLLOWER AND ITS RING: a dark halo behind them so they stand off the floor, the follower's teal glow, the 3-D render (the ring in it, whole), the ring's glow
  g.save(); g.globalAlpha = 0.75; g.drawImage(mask(bodyCv, 12, TN.halo), 0, 5); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45; g.drawImage(mask(bodyCv, 16, P.fx), 0, 0); g.restore();
  if (TN.edge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TN.edge[1]; g.drawImage(mask(bodyCv, TN.edge[0], TN.edge[2]), 0, 0); g.restore(); }   // (followers round 3: a thin bright edge round a dark follower, as the Seeper's)
  g.drawImage(model, 0, 0);
  if (P.pudding) {   // (the jelly's soft glow from within: a light inside his body, strongest at its middle, kept inside his outline)
    const ig = cv(), ic = ig.getContext('2d'); ic.drawImage(mask(bodyCv, 10, '#6fffe6'), 0, 0); ic.globalCompositeOperation = 'destination-in'; ic.drawImage(mask(bodyCv, 0, '#000'), 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.28; g.drawImage(ig, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TN.ringGlow[0]; g.drawImage(mask(ringCv, 12, P.fx), 0, 0); g.globalAlpha = TN.ringGlow[1]; g.drawImage(mask(ringCv, 3, TN.ringWhite), 0, 0); g.restore();
  if (P.murk) MURK_FX(o, g);   // (followers round 11, MURK: its cloud over it and its ring, fx_water.js)
  if (P.tunnel) TUNNEL_FX(o, g, 1);
  if (P.move) MOVE_FX(o, g, mask, TN, 1);
  if (P.field) FIELD_FX(o, g, fxa, TN, 1);   // (its strands and the little ones' light, over it)
  if (o.roll) ROLL_FX(o, g, mask, 1);   // (followers round 6, BLADE ROLL: where he has just been, his spikes' sweep, the sparks, over him)
  // light rising off each crystal's point (the world's up), and a bright star at the tallest points
  g.save(); g.globalCompositeOperation = 'lighter';
  let tips = ringTips; if (P.move) { const rd = ringCv.getContext('2d').getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && rd[(Math.round(y) * W + Math.round(x)) * 4 + 3] > 90; tips = ringTips.filter(([x, y]) => [[0, 3], [0, 6], [-2, 6], [2, 6]].some(([a, b]) => on(x + a, y + b))); }   // (followers round 11: no light off a crystal that something stands in front of)
  tips.forEach(([x, y]) => { const L = 50 + R() * 70, ex = x + up[0] * L, ey = y + up[1] * L, gr = g.createLinearGradient(x, y, ex, ey); gr.addColorStop(0, fxa(0.35)); gr.addColorStop(1, fxa(0));
    g.strokeStyle = gr; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); blob(g, x, y, 9, [[0, 'rgba(' + TN.star + ',0.7)'], [0.4, fxa(0.3)], [1, fxa(0)]]); });
  // motes of the reactor's light rising inside the ring
  for (let i = 0; i < 40; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * P.ring.r * 0.95, p = pr([Math.sin(a) * rr, 0.1 + R() * 1.6, Math.cos(a) * rr]); blob(g, p[0], p[1], 1.5 + R() * 2.5, [[0, 'rgba(' + TN.white + ',0.9)'], [0.4, fxa(0.5)], [1, fxa(0)]]); }
  g.restore();
  // 4. THE GRADE: a vignette, darker at the foot (the name plate reads over it). Clean: the ring is whole and the card is unmarked.
  g.save(); g.fillStyle = rad(g, W * 0.5, H * 0.42, H * 0.78, [[0.5, 'rgba(0,0,0,0)'], [1, TN.vig]]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.62, 0, H); lg.addColorStop(0, TN.foot[0]); lg.addColorStop(1, TN.foot[1]); g.fillStyle = lg; g.fillRect(0, H * 0.62, W, H * 0.38); g.restore();
  return { png: out.toDataURL('image/png'), info };
}

// ---------- PHASE FIELD (the Goo Proxy): called by TECH twice, only for a picture with P.field. Under him (front 0): the seven hexes on the floor, each a violet of its own strength, their edges
// lit, ripples running out from the middle, strands of light wavering up at the back; over him (front 1): the strands at the front and each little one's light down onto its hex.
function FIELD_FX(o, g, fxa, TN, front) {
  const { pr, P, B, R } = o, F = P.field, PI = Math.PI, TAU = 2 * PI, s = F.s, white = a => 'rgba(' + TN.white + ',' + a + ')';
  const mids = [[0, 0]]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mids.push([Math.cos(a) * s * Math.sqrt(3), Math.sin(a) * s * Math.sqrt(3)]); }
  const hex = (c, k) => { const q = []; for (let i = 0; i < 6; i++) { const a = PI / 6 + i / 6 * TAU; q.push(pr([c[0] + Math.cos(a) * s * k, 0.012, c[1] + Math.sin(a) * s * k])); } return q; };
  const path = (q, shut) => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (shut) g.closePath(); };
  const strand = (x, z, h, k) => { const q = []; for (let i = 0; i <= 24; i++) { const v = i / 24, w = 0.035 * Math.sin(v * 7 + k) * (0.3 + v); q.push(pr([x + w, 0.02 + h * v, z + 0.05 * Math.cos(v * 6 + k)])); }
    const gr = g.createLinearGradient(q[0][0], q[0][1], q[24][0], q[24][1]); gr.addColorStop(0, white(0.75)); gr.addColorStop(0.35, fxa(0.6)); gr.addColorStop(1, fxa(0)); g.strokeStyle = gr; g.lineCap = 'round';
    g.filter = 'blur(3px)'; g.lineWidth = 5; g.globalAlpha = 0.6; path(q); g.stroke(); g.filter = 'none'; g.lineWidth = 1.3; g.globalAlpha = 1; path(q); g.stroke(); };
  g.save(); g.globalCompositeOperation = 'lighter';
  if (!front) {
    mids.forEach((c, i) => { const a = F.lit[i]; g.fillStyle = fxa(a); path(hex(c, 0.95), true); g.fill(); g.filter = 'blur(6px)'; g.fillStyle = fxa(a * 0.9); path(hex(c, 0.6), true); g.fill(); g.filter = 'none'; });
    for (const [w, c, bl] of [[6, fxa(0.45), 5], [2, 'rgba(150,80,255,0.7)', 0], [0.8, white(0.6), 0]]) { g.filter = bl ? 'blur(' + bl + 'px)' : 'none'; g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; mids.forEach(m => { path(hex(m, 0.95), true); g.stroke(); }); }
    g.filter = 'none';
    F.ripples.forEach((r, i) => { const q = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU, rr = r * (1 + 0.025 * Math.sin(a * 9 + i)); q.push(pr([Math.cos(a) * rr, 0.014, Math.sin(a) * rr])); }
      g.filter = 'blur(2px)'; g.lineWidth = 5; g.strokeStyle = fxa(0.5 - i * 0.1); path(q, true); g.stroke(); g.filter = 'none'; g.lineWidth = 1.2; g.strokeStyle = white(0.7 - i * 0.15); path(q, true); g.stroke(); });
  }
  const n = F.strands, r0 = s * 2.6; for (let i = 0; i < n; i++) { const a = (i + 0.3 + 0.4 * R()) / n * TAU, z = Math.sin(a) * r0, h = 0.5 + 0.7 * R(), k = R() * 6; if ((z > 0.15) === !!front) strand(Math.cos(a) * r0, z, front ? h * 0.6 : h, k); }
  if (front && B.kin) B.kin.forEach((kin, i) => { const L = F.beams[i]; if (!L) return; const w = kin.getWorldPosition(new THREE.Vector3()), S = kin.getWorldScale(new THREE.Vector3()).x * 0.3, y0 = w.y - S * 0.95, behind = L[1] < -0.5;
    const top = pr([w.x, y0, w.z]), q = []; for (let k = 0; k <= 32; k++) { const a = k / 32 * TAU; q.push(pr([L[0] + Math.cos(a) * s * 0.62, 0.015, L[1] + Math.sin(a) * s * 0.62])); }
    const xs = q.map(p => p[0]), lo = q[xs.indexOf(Math.min(...xs))], hi = q[xs.indexOf(Math.max(...xs))], mid = pr([L[0], 0.015, L[1]]); if (behind) return;   // (the one behind him: hidden by him)
    const gr = g.createLinearGradient(top[0], top[1], mid[0], mid[1]); gr.addColorStop(0, white(0.75)); gr.addColorStop(0.3, fxa(0.65)); gr.addColorStop(1, fxa(0.3)); g.filter = 'blur(2px)'; g.fillStyle = gr;
    g.beginPath(); g.moveTo(top[0] - 7, top[1]); g.lineTo(lo[0], lo[1]); g.lineTo(hi[0], hi[1]); g.lineTo(top[0] + 7, top[1]); g.closePath(); g.fill(); g.fillStyle = white(0.22); path(q, true); g.fill(); g.filter = 'none'; g.lineWidth = 1.2; g.strokeStyle = white(0.8); path(q, true); g.stroke(); });
  g.restore();
}

// ---------- THE TECHNICIANS' NEW SECONDARIES (followers round 11: P.move). MOVE_3D: the attack's solid shapes, put in the scene with the follower (so each hides what is behind it), after the 3D
// view's (view3d/attacks_tech.js; the vent view3d/attacks_fire.js magmavent). MOVE_FX, called by TECH twice: under the follower (front 0) its hexes lit on the floor in the colour the game lights
// them (js/techsecond.js TECH_SECOND.col), over it (front 1) its light: glow, flame, crackle, haze. Both with a random run of their own, so an attack can be changed and the ring stays as it was.
function MOVE_CELLS(H) { const u = [Math.cos(H.dir), Math.sin(H.dir)], a = H.dir + Math.PI / 3, v = [Math.cos(a), Math.sin(a)], k = H.s * Math.sqrt(3); return H.cells.map(([i, j]) => [H.at[0] + (u[0] * i + v[0] * j) * k, H.at[1] + (u[1] * i + v[1] * j) * k]); }
function MOVE_3D(P) {
  const Q = P.move, g = new THREE.Group(), PI = Math.PI, TAU = 2 * PI, C = MOVE_CELLS(Q.hex); let sd = Q.seed * 7919 + 1; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const lin = h => new THREE.Color(h).convertSRGBToLinear(), V = (x, y, z) => new THREE.Vector3(x, y, z), at = {};
  const goo = (h, e, k) => { const m = new THREE.MeshPhysicalMaterial({ color: lin(h), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.07, emissive: lin(e), emissiveIntensity: k }); m.envMapIntensity = 0.6; return m; };
  const put = (geo, m, p, s, ry) => { const q = new THREE.Mesh(geo, m); q.position.copy(p); if (s) q.scale.set(...(s.length ? s : [s, s, s])); if (ry) q.rotation.y = ry; g.add(q); return q; };
  // a lump: a ball a little out of round; a puddle: a low dome of goo with a wandering edge; a tapered tube along points
  const lump = (n, w) => { const q = new THREE.SphereGeometry(1, 40, 28), p = q.attributes.position, f = [r() * 6, r() * 6, r() * 6]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + w * (Math.sin(x * n + f[0]) * Math.sin(y * n + f[1]) + 0.6 * Math.sin(z * n * 1.3 + f[2])); p.setXYZ(i, x * k, y * k, z * k); } q.computeVertexNormals(); return q; };
  const puddle = (x, z, R, h, m) => { const N = 64, K = 10, pos = [], idx = [], f = [r() * 6, r() * 6, r() * 6]; for (let k = 0; k <= K; k++) for (let i = 0; i <= N; i++) { const a = (i % N) / N * TAU, t = k / K, e = 1 + 0.13 * Math.sin(3 * a + f[0]) + 0.09 * Math.sin(5 * a + f[1]) + 0.05 * Math.sin(8 * a + f[2]); pos.push(Math.cos(a) * R * e * t, h * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3))) + 0.004, -Math.sin(a) * R * e * t); }
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return put(q, m, V(x, 0, z)); };
  const tube = (pts, rad, sides) => { const c = new THREE.CatmullRomCurve3(pts), N = 40, fr = c.computeFrenetFrames(N, false), pos = [], idx = []; for (let i = 0; i <= N; i++) { const p = c.getPointAt(i / N), R = rad(i / N); for (let j = 0; j < sides; j++) { const a = j / sides * TAU, n = fr.normals[i].clone().multiplyScalar(Math.cos(a) * R).addScaledVector(fr.binormals[i], Math.sin(a) * R); pos.push(p.x + n.x, p.y + n.y, p.z + n.z); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const dome = (x, z, R, y, m) => put(new THREE.SphereGeometry(1, 20, 14), m, V(x, y || 0.02, z), R);
  const rock = (sz, m, p) => { const q = new THREE.IcosahedronGeometry(1, 0), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.75 + 0.5 * Math.abs(Math.sin(a.getX(i) * 7 + a.getY(i) * 5 + a.getZ(i) * 3 + p.x * 9)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * 0.8, a.getZ(i) * k); } q.computeVertexNormals(); const o = put(q, m, p, sz, r() * 6); o.rotation.x = r() * 6; return o; };
  const matte = (h, e, k) => { const m = new THREE.MeshStandardMaterial({ color: lin(h), roughness: 0.9, metalness: 0, flatShading: true, emissive: lin(e || '#000000'), emissiveIntensity: k || 0 }); m.envMapIntensity = 0.5; return m; };

  if (Q.kind === 'thread') {
    const G = goo('#1f5f0c', '#174f06', 0.3), L = goo('#47a814', '#2f8a08', 0.35), A = V(...Q.from), B = V(...Q.to), arc = u => V(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u + Math.sin(u * PI) * 0.62, A.z + (B.z - A.z) * u);
    C.forEach(([x, z]) => { puddle(x, z, Q.hex.s * 0.74, 0.045, G); for (let i = 0; i < 5; i++) { const a = r() * TAU, d = Q.hex.s * 0.5 * Math.sqrt(r()); dome(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.025 + 0.045 * r(), 0.045, L); } });
    // the blob, drawn out behind along its way, and the drops trailing back to the spider, smaller and smaller
    const U = Q.u, p = arc(U), t = arc(U + 0.02).sub(arc(U - 0.02)).normalize(), b = put(lump(3.1, 0.05), L, p, [Q.blob, Q.blob * 0.95, Q.blob * 1.2]); b.quaternion.setFromUnitVectors(V(0, 0, 1), t);
    const pts = []; for (let i = 0; i <= 12; i++) pts.push(arc(U * i / 12)); g.add(new THREE.Mesh(tube(pts, u => 0.022 + 0.018 * Math.pow(Math.sin(u * 19), 2) + 0.2 * Math.pow(u, 7), 14), L));
    [[0.86, 0.11], [0.72, 0.085], [0.58, 0.07], [0.42, 0.055], [0.26, 0.045]].forEach(([k, s]) => put(lump(3, 0.06), L, arc(U * k), [s, s * 1.1, s]));
    // it drips: drops hanging off it and falling to its trail
    [[0.99, 0.5, 0.055], [0.93, 0.36, 0.045], [0.74, 0.22, 0.036], [0.55, 0.3, 0.03]].forEach(([k, d, s], i) => { const q = arc(U * k); put(new THREE.SphereGeometry(1, 16, 12), L, V(q.x + 0.05 * (i % 2 ? 1 : -1), q.y - d, q.z), [s, s * 1.5, s]); });
    at.blob = [p.x, p.y, p.z];
  } else if (Q.kind === 'vent') {
    const [x, z] = C[0], S = Q.size, prof = [[0.62, -0.02], [0.52, 0.07], [0.4, 0.2], [0.3, 0.34], [0.25, 0.42], [0.19, 0.4], [0.16, 0.3], [0.15, 0.2]].map(([a, b]) => new THREE.Vector2(a * S, b * S)), q = new THREE.LatheGeometry(prof, 17), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + y * 9), out = Math.floor(i % prof.length); p.setXYZ(i, p.getX(i) * k, y * (1 + 0.12 * Math.sin(a * 2 + out)), p.getZ(i) * k); } q.computeVertexNormals();
    const rk = matte('#2c1d19', '#240a05', 0.3); rk.side = THREE.DoubleSide; put(q, rk, V(x, 0, z));
    const lavaM = new THREE.MeshBasicMaterial({ color: lin('#ff7a1e'), toneMapped: false }); for (let i = 0; i < 9; i++) { let a = (i + 0.5 * r()) / 9 * TAU, pts = []; const n = i % 3 ? 5 : 7; for (let j = 0; j < n; j++) { const [R0, y0] = [[0.235, 0.43], [0.3, 0.35], [0.345, 0.275], [0.41, 0.2], [0.465, 0.14], [0.53, 0.075], [0.6, 0.02]][j], k = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5 + y0 * S * 9); pts.push(V(x + Math.cos(a) * R0 * S * k, y0 * S + 0.005, z + Math.sin(a) * R0 * S * k)); a += (r() - 0.5) * 0.22; } g.add(new THREE.Mesh(tube(pts, u => 0.024 * (1.1 - u), 6), lavaM)); }   // (lava run down its sides)
    put(new THREE.CircleGeometry(0.2 * S, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: lin('#ffb03a'), toneMapped: false }), V(x, 0.33 * S, z));
    for (let i = 0; i < 16; i++) { const a = r() * TAU, d = S * (0.6 + 0.2 * r()); rock(0.035 + 0.06 * r(), rk, V(x + Math.cos(a) * d, 0.03, z + Math.sin(a) * d)); }   // (what it dug out of the floor, round it)
    at.mouth = [x, 0.4 * S, z];
  } else if (Q.kind === 'orb') {
    const [x, z] = C[0]; put(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshBasicMaterial({ color: lin('#ffe45a'), toneMapped: false }), V(x, Q.y, z), Q.r); at.orb = [x, Q.y, z];
  } else if (Q.kind === 'wall') {
    const ice = new THREE.MeshPhysicalMaterial({ color: lin(Q.ice ? Q.ice[0] : '#5fa3cc'), roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.15, flatShading: true, emissive: lin(Q.ice ? Q.ice[1] : '#0f4a80'), emissiveIntensity: Q.ice ? Q.ice[2] : 0.3 }); ice.envMapIntensity = 0.5; const ed = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
    const shard = (x, z, h, w, lx, lz) => { const o = new THREE.Group(), tip = w * 2.1, a = new THREE.CylinderGeometry(w * 0.86, w * 0.7, h - tip, 6, 1), b = new THREE.ConeGeometry(w * 0.86, tip, 6, 1); a.translate(0, (h - tip) / 2, 0); b.translate(0, h - tip / 2, 0); [a, b].forEach(q => { o.add(new THREE.Mesh(q, ice)); o.add(new THREE.LineSegments(new THREE.EdgesGeometry(q, 20), ed)); });
      o.position.set(x, -0.06, z); o.quaternion.setFromUnitVectors(V(0, 1, 0), V(lx, 1, lz).normalize()); o.rotateY(r() * 1); g.add(o); };
    at.tops = []; const d = [C[1][0] - C[0][0], C[1][1] - C[0][1]], dl = Math.hypot(...d), s = Q.hex.s, ln = [d[0] / dl, d[1] / dl];
    if (Q.face) {   // ONE WALL (the owner, 2026-12-26: "Redraw the Glacier Wall card"): broad crystals shoulder to shoulder along the two hexes, tallest in the middle, a second row behind showing between them, broken ice along its foot
      const L = dl / 2 + s * 0.72, mx = (C[0][0] + C[1][0]) / 2, mz = (C[0][1] + C[1][1]) / 2, nx = -ln[1], nz = ln[0], on = (u, v) => [mx + ln[0] * u + nx * v, mz + ln[1] * u + nz * v], n = Q.face;
      for (let k = 0; k < 2; k++) for (let i = 0; i < n + k; i++) { const t = (i + 0.5) / (n + k) * 2 - 1, [x, z] = on(t * L, (k ? -0.17 : 0.1) + (r() - 0.5) * 0.07), h = Q.h * (k ? 1 : 0.8) * (1 - 0.3 * t * t) * (0.74 + 0.42 * r()); shard(x, z, h, L / n * (1.22 + 0.3 * r()), ln[0] * t * 0.13, ln[1] * t * 0.13); if (k && i % 2) at.tops.push([x, h * 0.97, z]); }
      for (let i = 0; i < 15; i++) { const t = (i + 0.5) / 15 * 2 - 1, [x, z] = on(t * (L + 0.08), 0.3 + 0.12 * r()); shard(x, z, Q.h * (0.1 + 0.17 * r()), 0.06 + 0.04 * r(), nx * 0.35 + ln[0] * t * 0.4, nz * 0.35 + ln[1] * t * 0.4); }
    } else C.forEach(([x, z], i) => { shard(x - ln[0] * 0.2, z - ln[1] * 0.2, Q.h * (i ? 0.86 : 1), 0.25, 0.03, -0.02); shard(x + ln[0] * 0.22, z + ln[1] * 0.22, Q.h * (i ? 0.95 : 0.8), 0.23, ln[0] * 0.04, ln[1] * 0.04); shard(x + ln[1] * 0.2, z - ln[0] * 0.2, Q.h * 0.66, 0.2, ln[1] * 0.1, -ln[0] * 0.1); shard(x - ln[1] * 0.24, z + ln[0] * 0.24, Q.h * 0.56, 0.19, -ln[1] * 0.12, ln[0] * 0.12); at.tops.push([x, Q.h * 0.92, z]);
      for (let j = 0; j < 8; j++) { const a = (j + 0.5) / 8 * TAU + (r() - 0.5) * 0.4, R = s * (0.52 + 0.16 * r()), l = 0.2 + 0.25 * r(); shard(x + Math.cos(a) * R, z + Math.sin(a) * R, Q.h * (0.3 + 0.32 * r()), 0.085 + 0.045 * r(), Math.cos(a) * l, Math.sin(a) * l); } });
  } else if (Q.kind === 'goo') {
    const A = goo('#c07a18', '#8a5210', 0.4), B = goo('#e6ab4e', '#b8781c', 0.4);
    C.forEach(([x, z]) => { puddle(x, z, Q.hex.s * 0.84, 0.075, A); for (let i = 0; i < 4; i++) { const a = r() * TAU, d = Q.hex.s * 0.55 * Math.sqrt(r()); dome(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.03 + 0.055 * r(), 0.07, B); } });
  } else if (Q.kind === 'root') {
    const [x, z] = C[0], bark = matte('#63402f', '#2a1016', 0.35), dark = matte('#4a2f25', '#2a1016', 0.3), ink = new THREE.MeshBasicMaterial({ color: 0x0b0609, side: THREE.BackSide }), tipM = goo('#d8508e', '#c03878', 0.5), earth = matte('#6a4a38', '#200a10', 0.3); at.tips = [];
    for (let i = 0; i < Q.n; i++) { const a = (i + 0.25 * r()) / Q.n * TAU + 0.35, ca = Math.cos(a), sa = Math.sin(a), h = Q.h * (0.82 + 0.3 * r()), tw = (r() - 0.5) * 0.9, R = Q.r, w = Q.w * (0.85 + 0.35 * r());
      const pts = [V(x + ca * R * 0.98, -0.12, z + sa * R * 0.98), V(x + ca * R * 1.0 - sa * tw * 0.2, h * 0.34, z + sa * R * 1.0 + ca * tw * 0.2), V(x + ca * R * 0.86 - sa * tw * 0.4, h * 0.72, z + sa * R * 0.86 + ca * tw * 0.4), V(x + ca * R * 0.42 - sa * tw * 0.5, h * 0.96, z + sa * R * 0.42 + ca * tw * 0.5), V(x + ca * R * 0.08 - sa * tw * 0.3, h * 0.74, z + sa * R * 0.08 + ca * tw * 0.3)];
      const rad = u => w * (1.05 - 0.9 * Math.pow(u, 1.15)) * (1 + 0.16 * Math.sin(u * 23 + i) * Math.sin(u * 9 + 2 * i)); g.add(new THREE.Mesh(tube(pts, rad, 8), i % 2 ? dark : bark)); g.add(new THREE.Mesh(tube(pts, u => rad(u) + 0.014, 8), ink));
      const cu = new THREE.CatmullRomCurve3(pts); for (const [u, L] of (i % 2 ? [[0.42, 0.34]] : [[0.3, 0.3], [0.62, 0.24]])) { const b = cu.getPointAt(u + 0.06 * (r() - 0.5)), ang = a + (r() < 0.5 ? -1 : 1) * (0.7 + 0.6 * r()), q = [b, V(b.x + Math.cos(ang) * L * 0.5, b.y + L * 0.28, b.z + Math.sin(ang) * L * 0.5), V(b.x + Math.cos(ang) * L * 0.8, b.y + L * 0.75, b.z + Math.sin(ang) * L * 0.8)], rr = v => w * 0.34 * (1.05 - 0.95 * v); g.add(new THREE.Mesh(tube(q, rr, 6), i % 2 ? dark : bark)); g.add(new THREE.Mesh(tube(q, v => rr(v) + 0.011, 6), ink)); }   // (rootlets off it)
      const e = pts[4]; put(new THREE.SphereGeometry(1, 14, 10), tipM, e, w * 0.32); at.tips.push([e.x, e.y, e.z]);
      for (let j = 0; j < 4; j++) { const b = a + (r() - 0.5) * 0.7, d = R * (0.95 + 0.4 * r()); rock(0.035 + 0.055 * r(), earth, V(x + Math.cos(b) * d, 0.03, z + Math.sin(b) * d)); } }
    for (let i = 0; i < 12; i++) { const a = r() * TAU, d = Q.r * (1.0 + 0.55 * r()); rock(0.02 + 0.03 * r(), earth, V(x + Math.cos(a) * d, 0.12 + 0.55 * r(), z + Math.sin(a) * d)); }   // (earth thrown up as they burst out)
    at.mid = [x, 0.5, z];
  } else if (Q.kind === 'murk') {
    // each hex its own cloud: a bunch of round lumps, dark below, a little teal light on its tops (view3d/attacks_flux.js CLOUDS in MURK's ink)
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); m.envMapIntensity = 0.12; const lo = lin('#02060b'), md = lin('#0b1a26'), hi = lin('#256078'), k = new THREE.Color();
    const billow = () => { const q = new THREE.SphereGeometry(1, 56, 40), p = q.attributes.position, f = [r() * 6, r() * 6, r() * 6]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = (w, a) => Math.abs(Math.sin(x * w + f[0] + a) + Math.sin(y * w + f[1] - a) + Math.sin(z * w + f[2] + 2 * a)) / 3, e = 0.8 + 0.34 * n(3.1, 0) + 0.16 * n(6.7, 1); p.setXYZ(i, x * e, y * e, z * e); } q.computeVertexNormals(); return q; };
    C.forEach(([x, z]) => { const n = 7; for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), d = i ? Q.hex.s * (0.45 + 0.4 * r()) : 0, R = Q.hex.s * (i ? 0.34 + 0.24 * r() : 0.66), y = Q.hex.s * (i ? 0.12 + 0.36 * r() : 0.34), geo = billow(), p = geo.attributes.position, cl = [];
      for (let j = 0; j < p.count; j++) { const u = Math.max(0, Math.min(1, (y + p.getY(j) * R) / (Q.hex.s * 0.95))); k.copy(lo).lerp(md, Math.min(1, u * 1.5)).lerp(hi, Math.pow(Math.max(0, u - 0.4) / 0.6, 1.4)); cl.push(k.r, k.g, k.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); put(geo, m, V(x + Math.cos(a) * d, y, z + Math.sin(a) * d), R); } });
  }
  g.userData.at = at; return g;
}
function MOVE_FX(o, g, mask, TN, front) {
  const { pr, P, cv, W, H, fxCv, up, moveAt: at } = o, Q = P.move, PI = Math.PI, TAU = 2 * PI, X = Q.hex, C = MOVE_CELLS(X); let sd = Q.seed * 104729 + 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)].join(','), cl = rgb(Q.col), c = a => 'rgba(' + cl + ',' + a + ')', white = a => 'rgba(' + TN.white + ',' + a + ')';
  const path = (q, shut) => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (shut) g.closePath(); };
  const blob = (x, y, R, stops) => { const gr = g.createRadialGradient(x, y, 0, x, y, R); stops.forEach(([q, k]) => gr.addColorStop(q, k)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); };
  const ppu = p => { const a = pr(p), b = pr([p[0], p[1] + 0.1, p[2]]); return Math.hypot(a[0] - b[0], a[1] - b[1]) * 10; };   // (how many pixels a unit is there)
  const ring = (m, R, y) => { const q = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU; q.push(pr([m[0] + Math.cos(a) * R, y || 0.012, m[1] + Math.sin(a) * R])); } return q; };
  g.save(); g.globalCompositeOperation = 'lighter';
  if (!front) {
    const hex = (m, k) => { const q = []; for (let i = 0; i < 6; i++) { const a = X.dir + PI / 6 + i / 6 * TAU; q.push(pr([m[0] + Math.cos(a) * X.s * k, 0.012, m[1] + Math.sin(a) * X.s * k])); } return q; };
    C.forEach((m, i) => { g.fillStyle = c(X.lit[i]); path(hex(m, 0.95), true); g.fill(); g.filter = 'blur(8px)'; g.fillStyle = c(X.lit[i]); path(hex(m, 0.8), true); g.fill(); g.filter = 'none'; });
    for (const [w, k, bl] of [[7, c(0.45), 5], [2.4, c(0.85), 0], [0.9, white(0.65), 0]]) { g.filter = bl ? 'blur(' + bl + 'px)' : 'none'; g.lineWidth = w; g.strokeStyle = k; g.lineJoin = 'round'; C.forEach(m => { path(hex(m, 0.95), true); g.stroke(); }); } g.filter = 'none';
    if (Q.kind === 'orb') for (const [w, k, bl] of [[8, c(0.3), 6], [1.6, c(0.75), 0]]) { g.filter = bl ? 'blur(' + bl + 'px)' : 'none'; g.lineWidth = w; g.strokeStyle = k; path(ring(C[0], Q.reach)); g.stroke(); }   // (its reach: yours within a hex of it)
    if (Q.kind === 'murk') { g.globalCompositeOperation = 'source-over'; g.filter = 'blur(12px)'; g.fillStyle = 'rgba(4,10,18,0.75)'; path(ring(C[0], X.s * 2.5), true); g.fill(); }
    g.restore(); return;
  }
  const glow = (b, a) => { g.globalAlpha = a; g.drawImage(mask(fxCv, b, Q.col), 0, 0); g.globalAlpha = 1; };
  if (Q.kind === 'thread') { glow(12, 0.16); const [x, y] = pr(at.blob), k = ppu(at.blob) * Q.blob;
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(240,255,225,0.85)'; g.lineCap = 'round'; g.lineWidth = k * 0.1; g.filter = 'blur(0.6px)'; g.beginPath(); g.arc(x, y, k * 0.72, PI * 1.12, PI * 1.42); g.stroke(); g.beginPath(); g.arc(x, y, k * 0.72, PI * 1.5, PI * 1.54); g.stroke(); g.filter = 'none'; }
  else if (Q.kind === 'vent') { const [x, y] = pr(at.mouth), k = ppu(at.mouth), ua = Math.atan2(up[1], up[0]);
    // the smoke, then the column of fire: tongues in three tones, the red widest, the pale heart low and thin
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 12; i++) { const q = i / 12, d = k * Q.flame * (0.6 + 0.9 * q), sx = x + up[0] * d + (r() - 0.5) * 40, sy = y + up[1] * d; blob(sx, sy, 16 + 26 * q, [[0, 'rgba(50,30,26,0.32)'], [1, 'rgba(50,30,26,0)']]); }
    const tongue = (x0, y0, L, w, a, bend, col) => { const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, tx = x0 + dx * L + px * bend, ty = y0 + dy * L + py * bend; g.fillStyle = col; g.beginPath(); g.moveTo(x0 - px * w * 0.7, y0 - py * w * 0.7);
      g.bezierCurveTo(x0 - px * w * 1.35 + dx * L * 0.3, y0 - py * w * 1.35 + dy * L * 0.3, x0 - px * w * 0.25 + dx * L * 0.62 + px * bend * 0.3, y0 - py * w * 0.25 + dy * L * 0.62 + py * bend * 0.3, tx, ty);
      g.bezierCurveTo(x0 + px * w * 0.6 + dx * L * 0.62 + px * bend * 0.5, y0 + py * w * 0.6 + dy * L * 0.62 + py * bend * 0.5, x0 + px * w * 1.35 + dx * L * 0.3, y0 + py * w * 1.35 + dy * L * 0.3, x0 + px * w * 0.7, y0 + py * w * 0.7); g.closePath(); g.fill(); };
    const F = k * Q.flame, w = k * 0.17; g.globalCompositeOperation = 'lighter'; blob(x, y - F * 0.3, F * 0.75, [[0, 'rgba(255,90,20,0.4)'], [1, 'rgba(255,60,10,0)']]); g.globalCompositeOperation = 'source-over'; g.filter = 'blur(0.7px)';
    for (const [col, L, ww, n] of [['rgba(214,44,8,0.92)', 1, 1, 5], ['rgba(255,112,20,0.95)', 0.78, 0.74, 4], ['rgba(255,196,64,0.97)', 0.52, 0.5, 3], ['rgba(255,244,205,0.95)', 0.28, 0.28, 1]]) for (let i = 0; i < n; i++) { const s = n > 1 ? i / (n - 1) - 0.5 : 0; tongue(x + s * w * 1.1 * ww, y, F * L * (1 - 0.75 * Math.abs(s)) * (0.92 + 0.12 * r()), w * ww * (n > 1 ? 0.62 : 1), ua + s * 0.55, (r() - 0.5) * w * 1.6, col); }
    g.filter = 'none'; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = ua + (r() - 0.5) * 1.3, d = F * (0.25 + 1.0 * r()); blob(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8 + 3.2 * r(), [[0, 'rgba(255,238,190,1)'], [0.35, 'rgba(255,140,40,0.8)'], [1, 'rgba(255,60,10,0)']]); } }
  else if (Q.kind === 'orb') { const [x, y] = pr(at.orb), k = ppu(at.orb) * Q.r;
    blob(x, y, k * 3.4, [[0, 'rgba(255,225,60,0.42)'], [0.4, 'rgba(255,215,40,0.16)'], [1, 'rgba(255,210,30,0)']]);
    g.globalCompositeOperation = 'source-over'; blob(x, y, k, [[0, 'rgba(255,255,240,1)'], [0.42, 'rgba(255,248,180,0.95)'], [0.8, 'rgba(255,220,50,0.6)'], [1, 'rgba(240,170,10,0.75)']]); g.globalCompositeOperation = 'lighter';
    // its crackle: arcs of light flicking out of it, some down to the floor of its reach
    const bolt = (x0, y0, x1, y1, w) => { const n = 7, q = [[x0, y0]]; for (let i = 1; i < n; i++) { const t = i / n, L = Math.hypot(x1 - x0, y1 - y0) * 0.13 * (r() - 0.5) * 2; q.push([x0 + (x1 - x0) * t - (y1 - y0) / Math.hypot(x1 - x0, y1 - y0) * L, y0 + (y1 - y0) * t + (x1 - x0) / Math.hypot(x1 - x0, y1 - y0) * L]); } q.push([x1, y1]); g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [ww, col, bl] of [[w * 4, c(0.35), 3], [w * 1.6, c(0.95), 0], [w * 0.7, 'rgba(255,255,235,1)', 0]]) { g.filter = bl ? 'blur(' + bl + 'px)' : 'none'; g.lineWidth = ww; g.strokeStyle = col; path(q); g.stroke(); } g.filter = 'none'; };
    for (let i = 0; i < 9; i++) { const a = (i + 0.6 * r()) / 9 * TAU, l = k * (1.75 + 0.9 * r()); bolt(x + Math.cos(a) * k * 0.95, y + Math.sin(a) * k * 0.95, x + Math.cos(a) * l, y + Math.sin(a) * l, 1.5); }
    for (const a of [0.5, 2.3, 4.6]) { const f = pr([C[0][0] + Math.cos(a) * Q.reach, 0.015, C[0][1] + Math.sin(a) * Q.reach]), b = Math.atan2(f[1] - y, f[0] - x); bolt(x + Math.cos(b) * k, y + Math.sin(b) * k, f[0], f[1], 1.8); blob(f[0], f[1], 13, [[0, 'rgba(255,255,225,0.95)'], [0.3, c(0.6)], [1, c(0)]]); } }
  else if (Q.kind === 'wall') { glow(16, 0.14); at.tops.forEach(p => { const [x, y] = pr(p); blob(x, y, 18, [[0, 'rgba(240,250,255,0.25)'], [0.3, c(0.12)], [1, c(0)]]); });
    C.forEach(m => { for (let i = 0; i < 12; i++) { const a = r() * TAU, d = X.s * (0.7 + 0.5 * r()), [x, y] = pr([m[0] + Math.cos(a) * d, 0.05 + 0.35 * r() * r(), m[1] + Math.sin(a) * d]), R = 5 + 11 * r(); blob(x, y, R, [[0, 'rgba(235,248,255,0.2)'], [1, 'rgba(200,232,255,0)']]); } }); }   // (snow thrown up round its foot)
  else if (Q.kind === 'goo') { glow(12, 0.14); const p = o.roll && o.roll.hub; if (p && Q.shield) {   // (his own shield: a line of amber light round all of him, a wide soft one behind it, neither over him)
      const sh = cv(), q = sh.getContext('2d'); q.globalAlpha = 0.75; q.drawImage(mask(o.bodyCv, 11, Q.col), 0, 0); q.globalAlpha = 1; for (let i = 0; i < 3; i++) q.drawImage(mask(o.bodyCv, 2.6, Q.col), 0, 0); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2; i++) q.drawImage(o.bodyCv, 0, 0); g.drawImage(sh, 0, 0); } }
  else if (Q.kind === 'root') { const [x, y] = pr([C[0][0], 0.1, C[0][1]]); blob(x, y, X.s * ppu([C[0][0], 0, C[0][1]]) * 0.9, [[0, c(0.12)], [1, c(0)]]); at.tips.forEach(p => { const [a, b] = pr(p); blob(a, b, 10, [[0, 'rgba(255,240,248,0.6)'], [0.3, c(0.35)], [1, c(0)]]); }); }
  else if (Q.kind === 'murk') { g.globalCompositeOperation = 'source-over'; g.filter = 'blur(7px)'; g.globalAlpha = 0.5; g.drawImage(fxCv, 0, 0); g.globalAlpha = 1; g.filter = 'none';   // (haze curling off its edge and over it)
    for (let i = 0; i < 34; i++) { const a = r() * TAU, d = X.s * (1.5 + 1.2 * r()), [x, y] = pr([C[0][0] + Math.cos(a) * d, 0.12 + 0.3 * r(), C[0][1] + Math.sin(a) * d]), R = 20 + 30 * r(); blob(x, y, R, [[0, 'rgba(12,30,44,0.42)'], [1, 'rgba(12,30,44,0)']]); } }
  g.restore();
}

// ---------- BLADE ROLL'S MOTION (followers round 6, the Hammer Slug rolling; the owner, 2026-11-18: "showing him rolling with his spikes out"): what a Technician's picture gains when it shows
// a roll. Called by TECH twice, only for a picture with o.roll (the 3-D part's rollFx): under the follower (front 0), his shadow on the floor, the way he has come as a streak of his element's
// light fading back along it, and a prick of light where each spike last bit the floor; over him (front 1), where he has just been (the 3-D renders of him further back along his way and turned
// back with it, as light, fainter the further back, never over him), the sweep of light behind each big spike's point as it turns, and sparks where the next spike goes into the floor.
// Clean, as the style is: light only, nothing broken or scratched.
function ROLL_FX(o, g, mask, front) {
  const { W, H, R, cv, P, bodyCv, roll, up } = o, Q = P.curl, TAU = 2 * Math.PI, WH = '225,255,248';
  const rgb = (h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)])(P.fx), fxa = a => 'rgba(' + rgb.join(',') + ',' + a + ')';
  const blob = (x, y, r, stops) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  if (!front) {
    g.save(); g.filter = 'blur(8px)'; g.fillStyle = 'rgba(0,8,6,0.55)'; g.beginPath(); roll.shadow.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.restore();
    const wy = cv(), wg = wy.getContext('2d');
    for (let i = 1; i < roll.way.length; i++) { const [a0, b0, t0] = roll.way[i - 1], [a1, b1] = roll.way[i]; wg.fillStyle = fxa(0.55 * Math.pow(1 - t0, 1.5)); wg.beginPath(); wg.moveTo(a0[0], a0[1]); wg.lineTo(a1[0], a1[1]); wg.lineTo(b1[0], b1[1]); wg.lineTo(b0[0], b0[1]); wg.closePath(); wg.fill(); }
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(7px)'; g.drawImage(wy, 0, 0); g.filter = 'blur(2px)'; g.globalAlpha = 0.45; g.drawImage(wy, 0, 0); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; roll.marks.forEach(([x, y, t]) => { const k = 1 - 0.7 * t; blob(x, y, 13, [[0, 'rgba(' + WH + ',' + 0.95 * k + ')'], [0.25, fxa(0.6 * k)], [1, fxa(0)]]); }); g.restore();
    return;
  }
  // where he has just been
  if (roll.ghosts.length) { const gh = cv(), gc = gh.getContext('2d'); gc.globalCompositeOperation = 'lighter';
    roll.ghosts.forEach(([c, a]) => { gc.globalAlpha = a; gc.drawImage(mask(c, 1.5, P.fx), 0, 0); });
    gc.globalAlpha = 1; gc.globalCompositeOperation = 'destination-out'; gc.drawImage(bodyCv, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(gh, 0, 0); g.restore(); }
  // the sweep behind each big spike's point: a blade of light, bright at the point, thinning back round the turn
  const sw = cv(), sg = sw.getContext('2d');
  roll.trails.forEach(pts => { const n = pts.length - 1, L = [], Rr = [];
    for (let i = 0; i <= n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, hw = Q.sweep[2] * 0.5 * Math.pow(1 - i / n, 0.9); L.push([pts[i][0] - dy / dl * hw, pts[i][1] + dx / dl * hw]); Rr.unshift([pts[i][0] + dy / dl * hw, pts[i][1] - dx / dl * hw]); }
    const gr = sg.createLinearGradient(pts[0][0], pts[0][1], pts[n][0], pts[n][1]); gr.addColorStop(0, 'rgba(' + WH + ',1)'); gr.addColorStop(0.35, fxa(0.85)); gr.addColorStop(1, fxa(0));
    sg.fillStyle = gr; sg.beginPath(); L.concat(Rr).forEach(([x, y], i) => i ? sg.lineTo(x, y) : sg.moveTo(x, y)); sg.closePath(); sg.fill(); });
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.globalAlpha = 0.7; g.drawImage(sw, 0, 0); g.filter = 'blur(0.5px)'; g.globalAlpha = 1; g.drawImage(sw, 0, 0); g.restore();
  // sparks where the next spike goes into the floor ahead of him
  if (roll.bite) { const [bx, by] = roll.bite, ua = Math.atan2(up[1], up[0]); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    blob(bx, by, 30, [[0, 'rgba(' + WH + ',0.95)'], [0.22, fxa(0.6)], [1, fxa(0)]]);
    for (let k = 0; k < Q.sparks; k++) { const a = ua + (R() - 0.5) * 2.7, d0 = 3 + R() * 10, L = 8 + Math.pow(R(), 1.7) * 62, x0 = bx + Math.cos(a) * d0, y0 = by + Math.sin(a) * d0 * 0.7, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
      const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(' + WH + ',0.95)'); gr.addColorStop(0.4, fxa(0.8)); gr.addColorStop(1, fxa(0)); g.strokeStyle = gr; g.lineWidth = 0.8 + R() * 1.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.restore(); }
}

// ---------- AN ELECTRIC MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the storm: followers round 1, 2026-11-17): the storm energy card's world behind,
// tilted with the horizon; the follower CHARGED (its silhouette glowing yellow, lit from within, arcs crawling over it and off its edges); and in the very front of the card, the
// focus, its STATIC VORTEX: a whirl of lightning at the lens (the enemy's place), its arms of bolts spiralling in to a white-hot eye, big forks crossing the nearest plane.
// Run in the page (its source is put there with toString), after the 3-D renders.
function STORM_MAGE(o) {
  const { W, H, R, cv, model, floorCv, hzAt, slope, up, info, P, heart } = o, PI = Math.PI, TAU = 2 * PI;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const Y = a => 'rgba(255,238,51,' + a + ')', Yw = a => 'rgba(255,250,200,' + a + ')';   // (electric's colour, js/config.js ELEMENTS, and its white-hot core)
  const V = P.vortex || {};
  // a jagged bolt along a path: each point pushed off its line at random, finer and finer (midpoint displacement)
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60;
    q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  // a bolt drawn as light: a wide soft glow, a yellow body, a white-hot core
  const bolt = (G, pts, w, a) => { G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (3 + w * 2.5) + 'px)'; stroke(G, pts, w * 5, Y(0.22 * a)); G.filter = 'blur(' + (1 + w * 0.6) + 'px)'; stroke(G, pts, w * 2, Y(0.7 * a)); G.filter = 'none'; stroke(G, pts, Math.max(0.6, w * 0.7), Yw(a)); G.restore(); };
  const fork = (G, pts, w, a, n, len) => { for (let f = 0; f < n; f++) { const i = 2 + Math.floor(R() * (pts.length - 4)), p = pts[i], q = pts[Math.min(pts.length - 1, i + 2)], ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + (R() < 0.5 ? -1 : 1) * (0.4 + R() * 0.7), L = len * (0.5 + R() * 0.7);
    bolt(G, jag([p, [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L]], 26, 4), w * 0.55, a * 0.85); } };
  // 1. FAR: the storm energy card's world (its clouds and lightning: js/energygem.js, with that card's own seed), tilted with the horizon, softened
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#0a0814'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(2px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.75; g.drawImage(wm, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  // the haze along the horizon, and the storm's glow beyond it
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -150, 0, 40); lg.addColorStop(0, 'rgba(26,22,48,0)'); lg.addColorStop(0.75, 'rgba(40,34,64,0.85)'); lg.addColorStop(1, '#1a1630');
  g.fillStyle = lg; g.fillRect(-W, -150, 2 * W, 190); g.restore();
  g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = V.cool || 'rgba(70,50,170,0.7)'; g.fillRect(0, 0, W, H); g.restore();   // (the storm's sky cooled toward violet, so the yellow of its lightning stands out)
  // 2. THE FLOOR (3-D), a line of the storm's light along the horizon (so the tilt reads), a glow round the follower
  { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = V.floorDim || 'rgba(12,10,26,0.5)'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }   // (the wet slate darkened under the storm, so the lightning is the light)
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[30, 0.1], [10, 0.22], [2.5, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, Y(0)); lb.addColorStop(0.5, h < 4 ? Yw(a) : Y(a)); lb.addColorStop(1, Y(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 240, [[0, Y(0.16)], [0.45, Y(0.05)], [1, Y(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE FOLLOWER, CHARGED: its silhouette glowing (wide and tight), arcs crawling off its edges, its own render, then lit from within (a yellow light inside its outline,
  //    strongest at its heart) with fine arcs running over its body, and sparks thrown off it
  const mask = (blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(model, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85; g.drawImage(mask(22, '#ffd400'), 0, 0); g.globalAlpha = 0.7; g.drawImage(mask(6, '#fff27a'), 0, 0); g.restore();
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const inside = []; for (let y = 2; y < H - 2; y += 4) for (let x = 2; x < W - 2; x += 4) if (A(x, y) > 200) inside.push([x, y]);
  const halo = cv(), hg = halo.getContext('2d');
  for (let i = 0; i < (V.edgeArcs || 22); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const dx = e[0] - heart[0], dy = e[1] - heart[1], L = Math.hypot(dx, dy) || 1, len = 18 + R() * 46, a = Math.atan2(dy, dx) + (R() - 0.5) * 0.9;
    bolt(hg, jag([e, [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len]], 30, 3), 0.9 + R() * 0.8, 0.8); }
  g.drawImage(halo, 0, 0);
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, heart[0], heart[1] + 20, 110, [[0, 'rgba(255,240,140,0.8)'], [0.4, 'rgba(255,220,40,0.4)'], [1, 'rgba(255,200,0,0.05)']]); ic.fillRect(0, 0, W, H);
    for (let i = 0; i < (V.bodyArcs || 7); i++) { const a = inside[Math.floor(R() * inside.length)], b = inside[Math.floor(R() * inside.length)]; if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 50) { i -= 0.5; continue; } bolt(ic, jag([a, b], 40, 4), 0.8 + R() * 0.6, 0.9); }
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = V.inner == null ? 0.75 : V.inner; g.drawImage(ig, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 36; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 8 + R() * 70, x = e[0] + (e[0] - heart[0]) / 120 * d + (R() - 0.5) * 20, y = e[1] + (e[1] - heart[1]) / 120 * d + (R() - 0.5) * 20; blob(g, x, y, 1.2 + R() * 2.4, [[0, Yw(1)], [0.4, Y(0.8)], [1, Y(0)]]); }
  g.restore();
  // 4. NEAR: STATIC VORTEX at the lens. Its eye (where the pull bites) low on the left; arms of lightning spiralling in to it, on a ring lying on the floor (so it tilts with the
  //    world), big enough that its near arms sweep across the very front of the card; a bolt from the Thunderhead down into it (the cast); forks off every arm; sparks pulled in.
  const E = [W * (V.eye ? V.eye[0] : 0.3), H * (V.eye ? V.eye[1] : 0.68)], RX = W * (V.rx || 0.62), RY = RX * (V.squash || 0.42), ang0 = slope;
  const onRing = (t, r) => { const a = t, x = Math.cos(a) * r * RX, y = Math.sin(a) * r * RY; return [E[0] + x * Math.cos(ang0) - y * Math.sin(ang0), E[1] + x * Math.sin(ang0) + y * Math.cos(ang0)]; };
  const vx = cv(), vg = vx.getContext('2d');
  // the whirl's glow: a dim disc of light, brightest at its eye
  vg.save(); vg.globalCompositeOperation = 'lighter'; vg.translate(E[0], E[1]); vg.rotate(ang0); vg.scale(1, RY / RX); blob(vg, 0, 0, RX * 0.9, [[0, Yw(0.4)], [0.12, Y(0.18)], [0.5, Y(0.04)], [1, Y(0)]]); vg.restore();
  const arms = V.arms || 4;
  for (let a = 0; a < arms; a++) { const t0 = a / arms * TAU + R() * 0.4, turns = 1.15 + R() * 0.3, pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, r = Math.pow(1 - u, 1.25) * 1.08, t = t0 + u * turns * TAU; pts.push(onRing(t, Math.max(0.015, r))); }
    vg.save(); vg.globalCompositeOperation = 'lighter'; vg.filter = 'blur(7px)'; stroke(vg, pts, 14, Y(0.16)); vg.filter = 'none'; vg.restore();   // (the whirl's arm as a soft band of light, so the spiral reads under its crackle)
    const J = jag(pts, V.armJag || 18, 3), w = 2.4 + R() * 1.2;
    bolt(vg, J, w, 1); fork(vg, J, w, 1, 2, 50); }
  // the inner whorl: tight bright arcs round the eye
  for (let i = 0; i < 7; i++) { const t0 = R() * TAU, pts = []; for (let k = 0; k <= 8; k++) pts.push(onRing(t0 + k / 8 * 2.2, 0.06 + 0.12 * R() + k * 0.004)); bolt(vg, jag(pts, 20, 2), 1.2, 0.9); }
  vg.save(); vg.globalCompositeOperation = 'lighter'; blob(vg, E[0], E[1], 36, [[0, 'rgba(255,255,245,1)'], [0.3, Yw(0.7)], [1, Y(0)]]); blob(vg, E[0], E[1], 14, [[0, 'rgba(255,255,255,1)'], [1, Yw(0)]]); vg.restore();
  // the cast: a bolt from the follower's crown down into the eye
  { const c0 = [heart[0] + (V.castFrom ? V.castFrom[0] : 0), heart[1] + (V.castFrom ? V.castFrom[1] : -40)]; const J = jag([c0, [(c0[0] + E[0]) / 2 + 30, (c0[1] + E[1]) / 2 - 10], E], 60, 4); bolt(vg, J, 2.2, 0.9); fork(vg, J, 2, 0.8, 2, 50); }
  // sparks pulled in along the whirl
  vg.save(); vg.globalCompositeOperation = 'lighter'; vg.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const r = 0.15 + R() * 1.0, t = R() * TAU, p = onRing(t, r), q = onRing(t - 0.12 - 0.1 * R(), r * 1.08), sg = vg.createLinearGradient(p[0], p[1], q[0], q[1]); sg.addColorStop(0, Yw(1)); sg.addColorStop(1, Y(0)); vg.strokeStyle = sg; vg.lineWidth = 0.8 + R() * 1.6; vg.beginPath(); vg.moveTo(p[0], p[1]); vg.lineTo(q[0], q[1]); vg.stroke(); }
  vg.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(10px)'; g.globalAlpha = 0.3; g.drawImage(vx, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(vx, 0, 0); g.restore();
  // the nearest plane: two huge forks right at the lens, across the foot and up the left edge, out of focus, with crisp cores
  { const nr = cv(), ng = nr.getContext('2d');
    (V.lens || [[[-20, H * 0.98], [W * 0.18, H * 0.82], [W * 0.42, H * 0.86], [W * 0.62, H * 0.76]], [[-10, H * 0.25], [W * 0.08, H * 0.42], [W * 0.04, H * 0.58], [W * 0.16, H * 0.7]]]).forEach(path => { const w = path.w || 5, J = jag(path.pts || path, 46, 4); bolt(ng, J, w, 1); fork(ng, J, w * 0.8, 1, 2, 80 + w * 6); });
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(3px)'; g.drawImage(nr, 0, 0); g.filter = 'blur(1px)'; g.globalAlpha = 0.6; g.drawImage(nr, 0, 0); g.restore(); }
  // bokeh: a few soft sparks right at the lens
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * H * 0.6, r = 10 + R() * 22; blob(g, x, y, r, [[0, Y(0.16)], [0.75, Y(0.11)], [1, Y(0)]]); }
  g.restore();
  // 5. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.55, H * 0.4, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(6,4,14,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.7, 0, H); lg.addColorStop(0, 'rgba(6,4,14,0)'); lg.addColorStop(1, 'rgba(6,4,14,' + (V.foot == null ? 0.45 : V.foot) + ')'); g.fillStyle = lg; g.fillRect(0, H * 0.7, W, H * 0.3); g.restore();
  return { png: out.toDataURL('image/png'), info: Object.assign({ eye: E.map(Math.round) }, info) };
}

// ---------- A FLUX MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the void: followers round 2, 2026-11-17): the flux energy card's world (the void over its
// warped grid) behind, tilted with the horizon; the follower CHARGED with the void (its silhouette glowing violet, a light inside its outline, fine violet filaments crawling off its
// edges and over it); and in the very front of the card, the focus, its MAELSTROM: a swirl of violet light on the floor at the lens round a dark eye, the game's crystals turning in
// it and thrown out all round (3-D, in swirlCv), and the nearest crystals flying past the lens, out of focus (nearCv). Run in the page (its source is put there with toString).
function VOID_MAGE(o) {
  const { W, H, R, cv, model, floorCv, swirlCv, nearCv, pr, hzAt, slope, up, info, P, heart, swirlC } = o, PI = Math.PI, TAU = 2 * PI;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const V = a => 'rgba(153,51,255,' + a + ')', Vl = a => 'rgba(190,130,255,' + a + ')', Vw = a => 'rgba(241,227,255,' + a + ')';   // (flux's colour, js/config.js ELEMENTS; a lighter violet; its white-hot core)
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60;
    q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const fil = (G, pts, w, a) => { G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (2 + w * 2) + 'px)'; stroke(G, pts, w * 4, V(0.3 * a)); G.filter = 'blur(1px)'; stroke(G, pts, w * 1.8, Vl(0.7 * a)); G.filter = 'none'; stroke(G, pts, Math.max(0.5, w * 0.6), Vw(a)); G.restore(); };   // (a filament of the void's energy)
  const S = P.swirl;
  // 1. FAR: the flux energy card's world (the void, its nebula and stars over its warped grid: js/energygem.js, with that card's own seed), tilted with the horizon, softened
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#06030e'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(1.5px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.62 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.85; g.drawImage(wm, -225 * k, -630 * 0.62 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -130, 0, 30); lg.addColorStop(0, 'rgba(40,12,80,0)'); lg.addColorStop(0.8, 'rgba(46,14,90,0.8)'); lg.addColorStop(1, '#14062a');
  g.fillStyle = lg; g.fillRect(-W, -130, 2 * W, 160); g.restore();
  // 2. THE FLOOR (3-D), a line of violet light along the horizon (so the tilt reads), a glow round the follower
  g.drawImage(floorCv, 0, 0);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[28, 0.12], [9, 0.25], [2.5, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, V(0)); lb.addColorStop(0.5, h < 4 ? Vw(a) : V(a)); lb.addColorStop(1, V(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 230, [[0, V(0.2)], [0.45, V(0.07)], [1, V(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE FOLLOWER, CHARGED: a dark halo (so its near-black body stands off the floor), its silhouette glowing violet (wide and tight), filaments crawling off its edges, its own
  //    render, then lit from within (a violet light inside its outline, strongest at its orb) with fine filaments running over it, and motes thrown off it
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  g.save(); g.globalAlpha = 0.7; g.drawImage(mask(model, 10, 'rgba(4,1,10,1)'), 0, 4); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(mask(model, 20, '#8a2be2'), 0, 0); g.globalAlpha = 0.75; g.drawImage(mask(model, 5, '#c08cff'), 0, 0); g.restore();
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const inside = []; for (let y = 2; y < H - 2; y += 4) for (let x = 2; x < W - 2; x += 4) if (A(x, y) > 200) inside.push([x, y]);
  { const hl = cv(), hg = hl.getContext('2d');
    for (let i = 0; i < 26; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const dx = e[0] - heart[0], dy = e[1] - heart[1], len = 14 + R() * 38, a = Math.atan2(dy, dx) + (R() - 0.5) * 1.0;
      fil(hg, jag([e, [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len]], 26, 3), 0.8 + R() * 0.6, 0.85); }
    g.drawImage(hl, 0, 0); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, heart[0], heart[1], 150, [[0, 'rgba(220,170,255,0.7)'], [0.35, 'rgba(160,70,255,0.4)'], [1, 'rgba(120,40,220,0.12)']]); ic.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const a = inside[Math.floor(R() * inside.length)], b = inside[Math.floor(R() * inside.length)]; if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 40) { i -= 0.5; continue; } fil(ic, jag([a, b], 34, 4), 0.7 + R() * 0.5, 0.9); }
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6; g.drawImage(ig, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 8 + R() * 60, x = e[0] + up[0] * d + (R() - 0.5) * 24, y = e[1] + up[1] * d + (R() - 0.5) * 12; blob(g, x, y, 1.2 + R() * 2.2, [[0, Vw(1)], [0.4, Vl(0.8)], [1, V(0)]]); }
  g.restore();
  // 4. NEAR: MAELSTROM at the lens. On the floor round its middle, a swirl of violet light (bands spiralling in to a dark eye, lying on the floor so it tilts with the world), filaments
  //    along its arms; the game's crystals turning in it and thrown out all round (3-D), their glow; a filament from the Voidstar's reaching arm into it (the cast).
  const E = pr(swirlC), on = (t, r) => pr([swirlC[0] + Math.cos(t) * r * S.r * 1.5, 0.02, swirlC[2] + Math.sin(t) * r * S.r * 1.5]);
  const vx = cv(), vg = vx.getContext('2d');
  { const rim = []; for (let i = 0; i <= 48; i++) rim.push(on(i / 48 * TAU, 1)); vg.save(); vg.globalCompositeOperation = 'lighter'; vg.filter = 'blur(18px)'; vg.fillStyle = V(0.22); vg.beginPath(); rim.forEach(([x, y], i) => i ? vg.lineTo(x, y) : vg.moveTo(x, y)); vg.fill(); vg.restore(); }
  for (let a = 0; a < 4; a++) { const t0 = a / 4 * TAU + R() * 0.4, turns = 1.1 + R() * 0.3, pts = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, r = Math.pow(1 - u, 1.2) * 1.05, t = t0 - u * turns * TAU; pts.push(on(t, Math.max(0.02, r))); }
    vg.save(); vg.globalCompositeOperation = 'lighter'; vg.filter = 'blur(6px)'; stroke(vg, pts, 16, V(0.22)); vg.filter = 'blur(2px)'; stroke(vg, pts, 5, Vl(0.35)); vg.restore();
    fil(vg, jag(pts, 12, 3), 1.6 + R(), 0.9); }
  vg.save(); vg.globalCompositeOperation = 'lighter'; blob(vg, E[0], E[1], 46, [[0, Vw(0.5)], [0.35, Vl(0.45)], [1, V(0)]]); vg.restore();
  vg.save(); vg.fillStyle = rad(vg, E[0], E[1], 14, [[0, 'rgba(6,0,14,0.95)'], [0.7, 'rgba(20,4,40,0.8)'], [1, 'rgba(20,4,40,0)']]); vg.translate(E[0], E[1]); vg.scale(1, 0.55); vg.translate(-E[0], -E[1]); vg.beginPath(); vg.arc(E[0], E[1], 14, 0, TAU); vg.fill(); vg.restore();   // (the void at its eye)
  { const c0 = S.cast ? [S.cast[0] * W, S.cast[1] * H] : [heart[0] - 30, heart[1] + 10]; fil(vg, jag([c0, [(c0[0] + E[0]) / 2, (c0[1] + E[1]) / 2 - 20], E], 50, 4), 1.8, 0.8); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(8px)'; g.globalAlpha = 0.4; g.drawImage(vx, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(vx, 0, 0); g.restore();
  // the crystals: their violet glow, then the crystals themselves; streaks of light behind the thrown ones would be motion (left out: the swirl turns, it is not a shot)
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(mask(swirlCv, 10, '#9933ff'), 0, 0); g.restore();
  const deep = (src, col) => { const c = cv(), m = c.getContext('2d'); m.drawImage(src, 0, 0); m.globalCompositeOperation = 'multiply'; m.fillStyle = col; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'destination-in'; m.drawImage(src, 0, 0); return c; };   // (the crystals' faces deepened toward violet: the key light whitens them)
  g.drawImage(deep(swirlCv, S.tint || '#c090ff'), 0, 0);
  // motes pulled in along the swirl
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const r = 0.15 + R() * 1.0, t = R() * TAU, p = on(t, r), q = on(t + 0.14 + 0.1 * R(), r * 1.06), sg = g.createLinearGradient(p[0], p[1], q[0], q[1]); sg.addColorStop(0, Vw(1)); sg.addColorStop(1, V(0)); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.4; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  g.restore();
  // the nearest plane: big crystals flying past the lens, out of focus, with their glow
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(14px)'; g.globalAlpha = 0.9; g.drawImage(mask(nearCv, 0, '#9933ff'), 0, 0); g.restore();
  g.save(); g.filter = 'blur(' + (S.nearBlur || 4) + 'px)'; g.drawImage(deep(nearCv, S.tint || '#c090ff'), 0, 0); g.restore();
  // the nearest filaments: big ones at the lens curling in from the card's edge to the eye, out of focus, with crisp cores (as the Thunderhead's bolts)
  { const nr = cv(), ng = nr.getContext('2d');
    (S.lens || []).forEach(L => { const J = jag(L.pts.concat([E]), 40, 4); fil(ng, J, L.w, 1); for (let f = 0; f < 2; f++) { const i = 2 + Math.floor(R() * (J.length - 4)), p = J[i], an = R() * TAU, len = 40 + R() * 50; fil(ng, jag([p, [p[0] + Math.cos(an) * len, p[1] + Math.sin(an) * len]], 26, 3), L.w * 0.5, 0.8); } });
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(3px)'; g.drawImage(nr, 0, 0); g.filter = 'blur(1px)'; g.globalAlpha = 0.6; g.drawImage(nr, 0, 0); g.restore(); }
  // bokeh: a few soft violet motes right at the lens
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * H * 0.6, r = 10 + R() * 22; blob(g, x, y, r, [[0, Vl(0.14)], [0.75, V(0.1)], [1, V(0)]]); }
  g.restore();
  // 5. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.5, H * 0.42, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(6,2,14,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.66, 0, H); lg.addColorStop(0, 'rgba(6,2,14,0)'); lg.addColorStop(1, 'rgba(6,2,14,0.55)'); g.fillStyle = lg; g.fillRect(0, H * 0.66, W, H * 0.34); g.restore();
  return { png: out.toDataURL('image/png'), info: Object.assign({ eye: E.map(Math.round) }, info) };
}

// ---------- AN ICE MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the ice: followers round 3, 2026-11-17): the ice energy card's world (its glacier under the
// aurora) behind, tilted with the horizon; the follower CHARGED with frost (its silhouette glowing ice-blue, a cold light inside its outline strongest at its diamond, branching frost
// creeping off its edges, glints on it); and in the very front of the card, the focus, its ICICLE VOLLEY: the game's own icicles (3-D, in iceCv) flying off its fan at the lens, a trail of
// frost behind each, a burst of frost where they left the fan, and ice dust and shards right at the lens, out of focus. Run in the page (its source is put there with toString).
function ICE_MAGE(o) {
  const { W, H, R, cv, model, floorCv, iceCv, iceNearCv, pr, hzAt, slope, up, info, P, heart, iceTips } = o, PI = Math.PI, TAU = 2 * PI;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const I = a => 'rgba(127,214,255,' + a + ')', Il = a => 'rgba(190,236,255,' + a + ')', Iw = a => 'rgba(240,250,255,' + a + ')';   // (ice's colour, js/config.js ELEMENTS; a paler blue; its white)
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  // frost: a crystal's branching growth from a point along a way, side branches at 60 degrees, finer as it goes (drawn as light)
  const frost = (G, x, y, a, L, w, al, depth) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
    G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (1 + w) + 'px)'; stroke(G, [[x, y], [ex, ey]], w * 3, I(0.35 * al)); G.filter = 'none'; stroke(G, [[x, y], [ex, ey]], Math.max(0.5, w * 0.7), Iw(0.9 * al)); G.restore();
    if (depth > 0) { const n = 2 + Math.floor(R() * 2); for (let k = 1; k <= n; k++) { const t = k / (n + 1) + (R() - 0.5) * 0.1, bx = x + (ex - x) * t, by = y + (ey - y) * t, s = R() < 0.5 ? -1 : 1;
      frost(G, bx, by, a + s * PI / 3, L * (0.45 - 0.25 * t) * (0.7 + R() * 0.5), w * 0.65, al * 0.9, depth - 1); } } };
  const glint = (G, x, y, r, al) => { G.save(); G.globalCompositeOperation = 'lighter'; blob(G, x, y, r * 0.6, [[0, Iw(al)], [0.4, Il(0.4 * al)], [1, I(0)]]);
    for (const [dx, dy, k] of [[1, 0, 1], [0, 1, 1], [0.7, 0.7, 0.45], [0.7, -0.7, 0.45]]) { const gr = G.createLinearGradient(x - dx * r * k, y - dy * r * k, x + dx * r * k, y + dy * r * k); gr.addColorStop(0, Iw(0)); gr.addColorStop(0.5, Iw(al)); gr.addColorStop(1, Iw(0));
      G.strokeStyle = gr; G.lineWidth = 1.1; G.beginPath(); G.moveTo(x - dx * r * k, y - dy * r * k); G.lineTo(x + dx * r * k, y + dy * r * k); G.stroke(); } G.restore(); };
  const V = P.volley;
  // 1. FAR: the ice energy card's world (its glacier under the aurora: js/energygem.js, with that card's own seed), tilted with the horizon, softened, a little dimmed so the white follower reads
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#020818'; g.fillRect(0, 0, W, H);
  { const hz = hzAt(W / 2), top = -(hz + 60), hh = hz + 110, kx = 1.7;
    g.save(); g.translate(W / 2, hz); g.rotate(slope); g.filter = 'blur(2px)'; g.drawImage(ws, -225 * kx, top, 450 * kx, hh); g.filter = 'none';
    g.globalAlpha = 0.6; g.drawImage(wm, -225 * kx, top, 450 * kx, hh); g.restore(); g.globalAlpha = 1; }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -120, 0, 30); lg.addColorStop(0, 'rgba(12,42,74,0)'); lg.addColorStop(0.8, 'rgba(20,60,100,0.85)'); lg.addColorStop(1, '#0c2a4a');
  g.fillStyle = lg; g.fillRect(-W, -120, 2 * W, 150); g.restore();
  if (V.dim) { g.fillStyle = 'rgba(1,4,14,' + V.dim + ')'; g.fillRect(0, 0, W, H); }
  // 2. THE FLOOR (3-D, darkened under the volley so the ice is the light), a cold line of light along the horizon (so the tilt reads), a glow round the follower
  { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = 'rgba(2,8,22,' + (V.floorDim || 0) + ')'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[28, 0.1], [9, 0.22], [2.5, 0.55]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, I(0)); lb.addColorStop(0.5, h < 4 ? Iw(a) : I(a)); lb.addColorStop(1, I(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 230, [[0, I(V.heartGlow == null ? 0.2 : V.heartGlow)], [0.45, I(0.07)], [1, I(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE FOLLOWER, CHARGED: a dark halo (its white fins stand off the snow), its silhouette glowing ice-blue (wide and tight), frost creeping off its edges, its own render, then a cold light
  //    inside its outline (strongest at its diamond), fine frost over it, glints at its tips, motes of frost rising off it
  g.save(); g.globalAlpha = 0.75; g.drawImage(mask(model, 12, 'rgba(0,4,14,1)'), 0, 5); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = V.glow ? V.glow[0] : 0.85; g.drawImage(mask(model, 20, '#3aa8ff'), 0, 0); g.globalAlpha = V.glow ? V.glow[1] : 0.7; g.drawImage(mask(model, 5, '#bfeaff'), 0, 0); g.restore();
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const inside = []; for (let y = 2; y < H - 2; y += 4) for (let x = 2; x < W - 2; x += 4) if (A(x, y) > 200) inside.push([x, y]);
  { const hl = cv(), hg = hl.getContext('2d');
    for (let i = 0; i < (V.edgeFrost || 18); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const a = Math.atan2(e[1] - heart[1], e[0] - heart[0]) + (R() - 0.5) * 0.8; frost(hg, e[0], e[1], a, 14 + R() * 26, 1.3, 0.85, 2); }
    g.drawImage(hl, 0, 0); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, heart[0], heart[1], 150, [[0, 'rgba(225,245,255,0.7)'], [0.35, 'rgba(120,200,255,0.35)'], [1, 'rgba(80,160,255,0.08)']]); ic.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const p = inside[Math.floor(R() * inside.length)]; if (!p) continue; frost(ic, p[0], p[1], R() * TAU, 10 + R() * 18, 0.9, 0.8, 1); }
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = V.inner == null ? 0.5 : V.inner; g.drawImage(ig, 0, 0); g.restore(); }
  for (let i = 0; i < 10; i++) { const e = edges[Math.floor(R() * edges.length)]; if (e) glint(g, e[0], e[1], 7 + R() * 9, 0.85); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 8 + R() * 60, x = e[0] + up[0] * d + (R() - 0.5) * 24, y = e[1] + up[1] * d + (R() - 0.5) * 12; blob(g, x, y, 1.2 + R() * 2.2, [[0, Iw(1)], [0.4, Il(0.8)], [1, I(0)]]); }
  g.restore();
  // 4. NEAR: ICICLE VOLLEY at the lens. A burst of frost where they left the fan; a trail of frost and powder behind each icicle, back toward the fan; the icicles' cold glow; the icicles
  //    themselves (the game's own, 3-D); ice dust and splinters around them; the nearest out of focus.
  const F0 = V.release ? pr(V.release) : heart;
  g.save(); g.globalCompositeOperation = 'lighter'; const BU = V.burst == null ? 1 : V.burst; blob(g, F0[0], F0[1], 90, [[0, Iw(0.5 * BU)], [0.3, Il(0.25 * BU)], [1, I(0)]]);
  for (let i = 0; i < 20; i++) { const a = R() * TAU, d = 10 + R() * 60; blob(g, F0[0] + Math.cos(a) * d, F0[1] + Math.sin(a) * d * 0.8, 14 + R() * 26, [[0, Iw(0.12)], [1, Il(0)]]); }
  g.restore();
  iceTips.forEach(([tip, tail, k]) => {   // (the trail: from the icicle's tail back along its way toward the fan, a widening band of frost, streaks in it, flakes shed)
    const dx = tail[0] - tip[0], dy = tail[1] - tip[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, len = Math.min(V.trail || 260, Math.hypot(F0[0] - tail[0], F0[1] - tail[1]) * 1.1), nx = -uy, ny = ux, wd = (V.trailW || 18) * k;
    const tr = cv(), tg = tr.getContext('2d'), e = [tail[0] + ux * len, tail[1] + uy * len];
    tg.globalCompositeOperation = 'lighter';
    const band = tg.createLinearGradient(tail[0], tail[1], e[0], e[1]); band.addColorStop(0, Iw(0.55)); band.addColorStop(0.25, Il(0.3)); band.addColorStop(1, I(0)); tg.fillStyle = band;
    tg.beginPath(); tg.moveTo(tail[0] + nx * wd * 0.35, tail[1] + ny * wd * 0.35); tg.lineTo(e[0] + nx * wd, e[1] + ny * wd); tg.lineTo(e[0] - nx * wd, e[1] - ny * wd); tg.lineTo(tail[0] - nx * wd * 0.35, tail[1] - ny * wd * 0.35); tg.closePath(); tg.fill();
    for (let s = 0; s < 7; s++) { const o2 = (R() - 0.5) * wd * 1.2, l2 = len * (0.3 + R() * 0.7), gr = tg.createLinearGradient(tail[0], tail[1], tail[0] + ux * l2, tail[1] + uy * l2); gr.addColorStop(0, Iw(0.7)); gr.addColorStop(1, Iw(0)); tg.strokeStyle = gr; tg.lineWidth = 0.8 + R() * 1.4 * k;
      tg.beginPath(); tg.moveTo(tail[0] + nx * o2 * 0.3, tail[1] + ny * o2 * 0.3); tg.lineTo(tail[0] + ux * l2 + nx * o2, tail[1] + uy * l2 + ny * o2); tg.stroke(); }
    for (let s = 0; s < 22; s++) { const t = Math.pow(R(), 0.7), x = tail[0] + ux * len * t + nx * (R() - 0.5) * wd * 2 * t, y = tail[1] + uy * len * t + ny * (R() - 0.5) * wd * 2 * t; blob(tg, x, y, (1 + R() * 2.5) * k, [[0, Iw(0.9)], [0.4, Il(0.5)], [1, I(0)]]); }
    g.save(); g.filter = 'blur(' + (1.5 + 2 * k) + 'px)'; g.drawImage(tr, 0, 0); g.filter = 'blur(0.5px)'; g.globalAlpha = 0.6; g.drawImage(tr, 0, 0); g.restore(); });
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(mask(iceCv, 12, '#5ab8ff'), 0, 0); g.globalAlpha = 0.5; g.drawImage(mask(iceCv, 3, '#e8f8ff'), 0, 0); g.restore();
  g.drawImage(iceCv, 0, 0);
  iceTips.forEach(([tip, tail, k]) => glint(g, tip[0], tip[1], 12 + 10 * k, 0.95));   // (a glint at each icicle's point)
  // ice dust and splinters thrown with them
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < 60; i++) { const q = iceTips[Math.floor(R() * iceTips.length)]; if (!q) continue; const [tip, tail, k] = q, a = Math.atan2(tip[1] - tail[1], tip[0] - tail[0]) + (R() - 0.5) * 1.2, d = R() * 120 * k, x = (tip[0] + tail[0]) / 2 + Math.cos(a) * d + (R() - 0.5) * 30, y = (tip[1] + tail[1]) / 2 + Math.sin(a) * d + (R() - 0.5) * 30, L = 3 + R() * 10 * k;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, Iw(0.95)); sg.addColorStop(1, I(0)); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
  // the nearest plane: icicles and shards of ice right at the lens, out of focus, with their glow
  if (iceNearCv) { g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(14px)'; g.globalAlpha = 0.8; g.drawImage(mask(iceNearCv, 0, '#5ab8ff'), 0, 0); g.restore();
    g.save(); g.filter = 'blur(' + (V.nearBlur || 4) + 'px)'; g.drawImage(iceNearCv, 0, 0); g.restore(); }
  // bokeh: soft flakes of frost right at the lens
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) { const x = R() * W, y = R() * H * 0.62, r = 8 + R() * 22; blob(g, x, y, r, [[0, Il(0.16)], [0.75, I(0.1)], [1, I(0)]]); }
  g.restore();
  // 5. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.5, H * 0.42, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(1,6,16,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.66, 0, H); lg.addColorStop(0, 'rgba(1,6,16,0)'); lg.addColorStop(1, 'rgba(1,6,16,0.55)'); g.fillStyle = lg; g.fillRect(0, H * 0.66, W, H * 0.34); g.restore();
  return { png: out.toDataURL('image/png'), info: Object.assign({ release: F0.map(Math.round) }, info) };
}

// ---------- A CORE MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the reactor: followers round 4, 2026-11-17): the core energy card's world (its reactor lattice) behind,
// tilted with the horizon; the follower CHARGED with the core (a dark halo and a bright teal edge round its near-black shell, a teal light inside its outline strongest at its mouth, fine teal
// arcs and hex sparks crawling off it); and in the very front of the card, the focus, its ECHO PULSE (docs/COMBAT.md: "every enemy within 4 tiles"; the game's two rings, js/elements.js): rings of
// teal energy spreading out from it along the floor, the nearest a great wave of light breaking across the front of the card at the lens, its crest white-hot, sparks and hex shards thrown off
// it, out of focus. Run in the page (its source is put there with toString), after the 3-D renders.
function CORE_MAGE(o) {
  const { W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, heart, ahead } = o, PI = Math.PI, TAU = 2 * PI, Q = P.pulse;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  function T3(a) { this.x = a[0]; this.y = a[1]; this.z = a[2]; }   // (a small vector, for the echo's rings)
  Object.assign(T3.prototype, { add(b) { return new T3([this.x + b.x, this.y + b.y, this.z + b.z]); }, sub(b) { return new T3([this.x - b.x, this.y - b.y, this.z - b.z]); }, scale(k) { return new T3([this.x * k, this.y * k, this.z * k]); },
    len() { return Math.hypot(this.x, this.y, this.z); }, norm() { return this.scale(1 / this.len()); }, cross(b) { return new T3([this.y * b.z - this.z * b.y, this.z * b.x - this.x * b.z, this.x * b.y - this.y * b.x]); }, arr() { return [this.x, this.y, this.z]; } });
  const C = a => 'rgba(25,230,193,' + a + ')', Cw = a => 'rgba(215,255,246,' + a + ')', Cd = a => 'rgba(0,204,170,' + a + ')';   // (core's colours, js/config.js ELEMENTS: #00ccaa and its light #19e6c1, and a white-hot teal)
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60;
    q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const arc = (G, pts, w, a) => { G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (2 + w * 2) + 'px)'; stroke(G, pts, w * 4, C(0.25 * a)); G.filter = 'none'; stroke(G, pts, w * 1.6, C(0.75 * a)); stroke(G, pts, Math.max(0.5, w * 0.6), Cw(a)); G.restore(); };
  const hex = (G, x, y, r, rot, fill, line, lw) => { G.beginPath(); for (let k = 0; k <= 6; k++) { const a = rot + k / 6 * TAU; k ? G.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : G.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } if (fill) { G.fillStyle = fill; G.fill(); } if (line) { G.strokeStyle = line; G.lineWidth = lw || 1; G.stroke(); } };
  const mask = (blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(model, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  // 1. FAR: the core energy card's world (its reactor lattice and rings: js/energygem.js, with that card's own seed), tilted with the horizon, softened, dimmed so the dark follower reads
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#010a09'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(2px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.7; g.drawImage(wm, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -150, 0, 40); lg.addColorStop(0, 'rgba(4,38,31,0)'); lg.addColorStop(0.75, 'rgba(6,60,50,0.85)'); lg.addColorStop(1, '#04261f');
  g.fillStyle = lg; g.fillRect(-W, -150, 2 * W, 190); g.restore();
  g.fillStyle = 'rgba(0,0,0,' + (Q.dim == null ? 0.35 : Q.dim) + ')'; g.fillRect(0, 0, W, H);   // (the reactor dimmed behind its near-black shell, as the Seeper's swamp)
  // 2. THE FLOOR (3-D, darkened so the pulse is the light), a line of the reactor's light along the horizon (so the tilt reads), a glow round the follower
  { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = 'rgba(1,10,9,' + (Q.floorDim == null ? 0.5 : Q.floorDim) + ')'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[30, 0.1], [10, 0.22], [2.5, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, C(0)); lb.addColorStop(0.5, h < 4 ? Cw(a) : C(a)); lb.addColorStop(1, C(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 230, [[0, C(0.16)], [0.45, C(0.05)], [1, C(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE PULSE'S FAR RINGS on the floor round it (behind the near wave): circles of teal light spreading out from its foot, lying on the floor so they tilt with the world
  const ctr = Q.c || [0, 0.02, 0], ring = (r, n) => { n = n || 120; const runs = [[]]; for (let i = 0; i <= 2 * n; i++) { const a = i / n * TAU, w = [ctr[0] + Math.cos(a) * r, ctr[1], ctr[2] + Math.sin(a) * r];   // (a circle on the floor; where it passes behind the camera it is cut, the arc in front kept whole)
      if (ahead(w)) runs[runs.length - 1].push(pr(w)); else if (runs[runs.length - 1].length) runs.push([]); }
    const best = runs.reduce((a, b) => b.length > a.length ? b : a, []); return best.length > n + 1 ? best.slice(0, n + 1) : best; };
  const rc = cv(), rg = rc.getContext('2d');
  (Q.rings || [0.9, 1.7]).forEach((r, i) => { const pts = ring(r); rg.save(); rg.globalCompositeOperation = 'lighter'; rg.filter = 'blur(8px)'; stroke(rg, pts, 16, C(0.22)); rg.filter = 'blur(2px)'; stroke(rg, pts, 5, C(0.55)); rg.filter = 'none'; stroke(rg, pts, 1.6, Cw(0.85)); rg.restore(); });
  g.drawImage(rc, 0, 0);
  // 4. THE FOLLOWER, CHARGED: a dark halo (its near-black shell stands off the floor), its silhouette glowing teal (wide and tight) and a thin bright edge, fine arcs crawling off its edges,
  //    its own render, then a teal light inside its outline (strongest at its mouth) with fine arcs over it, and hex sparks thrown off it
  g.save(); g.globalAlpha = 0.85; g.drawImage(mask(14, 'rgba(0,8,6,1)'), 0, 6); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.glow == null ? 0.7 : Q.glow; g.drawImage(mask(22, '#00ccaa'), 0, 0); g.globalAlpha = 0.6; g.drawImage(mask(6, '#19e6c1'), 0, 0); g.restore();
  if (Q.edge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.edge[1]; g.drawImage(mask(Q.edge[0], Q.edge[2]), 0, 0); g.restore(); }
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const inside = []; for (let y = 2; y < H - 2; y += 4) for (let x = 2; x < W - 2; x += 4) if (A(x, y) > 200) inside.push([x, y]);
  for (let i = 0; i < (Q.edgeArcs || 16); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const a = Math.atan2(e[1] - heart[1], e[0] - heart[0]) + (R() - 0.5) * 0.9, len = 14 + R() * 36;
    arc(g, jag([e, [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len]], 30, 3), 0.8 + R() * 0.6, 0.8); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'), M0 = Q.mouth ? pr(Q.mouth) : heart; ic.fillStyle = rad(ic, M0[0], M0[1], 120, [[0, 'rgba(200,255,240,0.85)'], [0.35, C(0.45)], [1, Cd(0.05)]]); ic.fillRect(0, 0, W, H);
    for (let i = 0; i < (Q.bodyArcs || 4); i++) { const a = inside[Math.floor(R() * inside.length)], b = inside[Math.floor(R() * inside.length)]; if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 40) { i -= 0.5; continue; } arc(ic, jag([a, b], 40, 4), 0.7 + R() * 0.5, 0.9); }
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.inner == null ? 0.5 : Q.inner; g.drawImage(ig, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 8 + R() * 70, x = e[0] + (e[0] - heart[0]) / 120 * d + (R() - 0.5) * 20, y = e[1] + (e[1] - heart[1]) / 120 * d + (R() - 0.5) * 20;
    if (R() < 0.4) hex(g, x, y, 2 + R() * 3, R() * PI, Cw(0.9)); else blob(g, x, y, 1.2 + R() * 2.2, [[0, Cw(1)], [0.4, C(0.8)], [1, C(0)]]); }
  g.restore();
  // 5. NEAR: the ECHO PULSE's wave at the lens. The nearest rings of the pulse, so near they sweep across the front of the card as great arcs of light (a soft band, a bright body, a
  //    white-hot crest), each echoed by a fainter ring just inside it; the wave's crest throwing off sparks and hex shards toward the lens; a ripple of the glitch where it passes.
  const wv = cv(), wg = wv.getContext('2d');
  (Q.near || []).forEach(([r, wd, a0]) => { const pts = ring(r, 240).filter(([x, y]) => y > -200 && y < H + 400 && x > -400 && x < W + 400);
    wg.save(); wg.globalCompositeOperation = 'lighter';
    wg.filter = 'blur(' + (wd * 1.4) + 'px)'; stroke(wg, pts, wd * 4.5, C(0.2 * a0)); wg.filter = 'blur(' + (wd * 0.4) + 'px)'; stroke(wg, pts, wd * 1.6, C(0.6 * a0)); wg.filter = 'none'; stroke(wg, pts, wd * 0.45, Cw(0.95 * a0));
    const pi = ring(r * 0.94, 240).filter(([x, y]) => y > -200 && y < H + 400); wg.filter = 'blur(2px)'; stroke(wg, pi, wd * 0.5, C(0.35 * a0)); wg.restore(); });
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(10px)'; g.globalAlpha = 0.35; g.drawImage(wv, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(wv, 0, 0); g.restore();
  // THE ECHO at the lens: the pulse's rings sent out of its mouth toward the lens (Q.echo: from its mouth to a point by the camera), each a circle square to its way, bigger and nearer in
  //    turn, the nearest so near it frames the front of the card, out of focus; each a soft band, a bright body and a white-hot crest, a fainter echo just inside it
  const crest = []; if (Q.echo) { const E = Q.echo, F = new T3(E.from), D = new T3(E.to).sub(F), Ln = D.len(), d = D.scale(1 / Ln), u0 = Math.abs(d.y) < 0.9 ? new T3([0, 1, 0]) : new T3([1, 0, 0]), s1 = d.cross(u0).norm(), s2 = s1.cross(d).norm();
    const ec = cv(), eg = ec.getContext('2d'), near = cv(), ng2 = near.getContext('2d');
    E.rings.forEach(([t, r, wd, a0], i) => { const c = F.add(d.scale(Ln * t)), runs = [[]];
      for (let k = 0; k <= 180; k++) { const a = k / 180 * TAU, w = c.add(s1.scale(Math.cos(a) * r)).add(s2.scale(Math.sin(a) * r)).arr(); if (ahead(w)) runs[runs.length - 1].push(pr(w)); else if (runs[runs.length - 1].length) runs.push([]); }
      const G2 = t >= (E.blurFrom || 2) ? ng2 : eg;
      if (E.film && runs.length === 1 && runs[0].length > 2) { const pts = runs[0]; G2.save(); G2.globalCompositeOperation = 'lighter'; G2.filter = 'blur(' + (wd * 2) + 'px)'; G2.fillStyle = C(E.film * a0); G2.beginPath(); pts.forEach(([x, y], q) => q ? G2.lineTo(x, y) : G2.moveTo(x, y)); G2.fill(); G2.restore(); }   // (a faint film of the pulse across the ring: the wave's body)
      runs.filter(q => q.length > 1).forEach(pts => { G2.save(); G2.globalCompositeOperation = 'lighter'; G2.filter = 'blur(' + (wd * 1.4) + 'px)'; stroke(G2, pts, wd * 4.5, C(0.2 * a0)); G2.filter = 'blur(' + (wd * 0.4) + 'px)'; stroke(G2, pts, wd * 1.6, C(0.6 * a0));
        G2.filter = 'none'; stroke(G2, pts, wd * 0.45, Cw(0.95 * a0)); G2.restore(); pts.forEach(p => { if (p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H * (Q.sparkMaxY || 0.68)) crest.push(p); }); }); });
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(10px)'; g.globalAlpha = 0.35; g.drawImage(ec, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(ec, 0, 0);
    g.filter = 'blur(' + (E.nearBlur || 3) + 'px)'; g.drawImage(near, 0, 0); g.restore(); }
  // sparks off the crest: short streaks thrown out along the floor (away from its middle), and arcs leaping off it
  (Q.near || []).forEach(([r]) => ring(r, 240).forEach(p => { if (p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H * (Q.sparkMaxY || 0.68)) crest.push(p); }));
  const c0 = pr(ctr);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let i = 0; i < (Q.sparks || 80); i++) { const p = crest[Math.floor(R() * crest.length)]; if (!p) continue; const a = Math.atan2(p[1] - c0[1], p[0] - c0[0]) + (R() - 0.5) * 0.7, d = R() * 40, L = 8 + R() * 30, x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d - R() * 20;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, Cw(1)); sg.addColorStop(0.3, C(0.85)); sg.addColorStop(1, C(0)); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
  for (let i = 0; i < (Q.crestArcs || 8); i++) { const p = crest[Math.floor(R() * crest.length)]; if (!p) continue; const a = -PI / 2 + slope + (R() - 0.5) * 1.4, len = 20 + R() * 50; arc(g, jag([p, [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len]], 34, 3), 0.9 + R() * 0.7, 0.85); }
  // the nearest plane: hex shards of the reactor's light flying past the lens, out of focus, and soft bokeh
  { const nr = cv(), ng = nr.getContext('2d'); ng.globalCompositeOperation = 'lighter';
    (Q.lens || []).forEach(([x, y, r, rot]) => { hex(ng, x * W, y * H, r, rot, C(0.22), Cw(0.9), 2.5); hex(ng, x * W, y * H, r * 0.62, rot, null, C(0.6), 1.5); });
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(' + (Q.lensBlur || 4) + 'px)'; g.drawImage(nr, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * H * 0.6, r = 10 + R() * 22; blob(g, x, y, r, [[0, C(0.15)], [0.75, C(0.1)], [1, C(0)]]); }
  g.restore();
  // 6. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.55, H * 0.4, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(1,10,9,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.7, 0, H); lg.addColorStop(0, 'rgba(1,10,9,0)'); lg.addColorStop(1, 'rgba(1,10,9,' + (Q.foot == null ? 0.5 : Q.foot) + ')'); g.fillStyle = lg; g.fillRect(0, H * 0.7, W, H * 0.3); g.restore();
  return { png: out.toDataURL('image/png'), info };
}

// ---------- A ROCK MAGE'S PICTURE (followers round 9, CAPSTONE; the Mage style as approved): the rock energy card's cavern behind, tilted; the follower CHARGED (an amber glow round it and inside it,
// strongest at its crystal, thin sparks off its edges); its RING OF STONES turning round it, a streak of dust behind each; and at the very front the nearest stones, amber bolts leaping off the crystal to them.
function ROCK_MAGE(o) {
  const { W, H, R, cv, model, floorCv, stoneBack, stoneFront, stoneNear, pr, hzAt, slope, info, P, heart, gemAt } = o, PI = Math.PI, TAU = 2 * PI, Q = P.stones;
  const out = cv(), g = out.getContext('2d'), C = a => 'rgba(255,160,50,' + a + ')', Cw = a => 'rgba(255,240,205,' + a + ')';
  const rad = (G, x, y, r, st) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); st.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, st) => { G.fillStyle = rad(G, x, y, r, st); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60; q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const arc = (G, pts, w, a) => { G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (2 + w * 2) + 'px)'; stroke(G, pts, w * 4, C(0.3 * a)); G.filter = 'none'; stroke(G, pts, w * 1.6, C(0.85 * a)); stroke(G, pts, Math.max(0.5, w * 0.6), Cw(a)); G.restore(); };
  // 1. far: the cavern, dimmed
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647; _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#0a0d12'; g.fillRect(0, 0, W, H); const hz = hzAt(W / 2);
  g.save(); g.translate(W / 2, hz); g.rotate(slope); g.filter = 'blur(2px)'; g.drawImage(ws, -382, -(hz + 80), 765, hz + 130); g.filter = 'none'; g.drawImage(wm, -382, -(hz + 80), 765, hz + 130);
  let lg = g.createLinearGradient(0, -130, 0, 30); lg.addColorStop(0, 'rgba(26,32,40,0)'); lg.addColorStop(0.8, 'rgba(52,44,34,0.8)'); lg.addColorStop(1, '#1a1f26'); g.fillStyle = lg; g.fillRect(-W, -130, 2 * W, 160); g.restore();
  g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 0, W, H);
  // 2. the floor, the light along the horizon, the glow round it
  g.drawImage(floorCv, 0, 0);
  g.save(); g.translate(W / 2, hz); g.rotate(slope); g.globalCompositeOperation = 'lighter'; for (const [h, a] of [[30, 0.12], [9, 0.25], [2, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, C(0)); lb.addColorStop(0.5, h < 4 ? Cw(a) : C(a)); lb.addColorStop(1, C(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); } g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 260, [[0, C(0.3)], [0.45, C(0.1)], [1, C(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. the stones' way round it: bands of dust and amber light, the far half behind it, the near half over it
  const cd = Math.atan2(P.cam.pos[0], P.cam.pos[2]), half = near => { const p = []; for (let i = 0; i <= 60; i++) { const a = cd + (near ? -PI / 2 : PI / 2) + i / 60 * PI; p.push(pr([Math.sin(a) * Q.r, Q.y, Math.cos(a) * Q.r])); } return p; };
  const band = near => { const p = half(near); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(9px)'; stroke(g, p, near ? 30 : 18, C(near ? 0.2 : 0.16)); g.filter = 'blur(2px)'; stroke(g, p, near ? 5 : 3, C(0.5)); g.filter = 'none'; stroke(g, p, 1.2, Cw(0.65)); g.restore(); };
  const stones = (src, gl) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = gl; g.drawImage(mask(src, 9, '#ff9a2a'), 0, 0); g.restore(); g.drawImage(src, 0, 0); };
  band(false); stones(stoneBack, 0.5);
  // 4. the follower, charged
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3], edges = [], inside = [];
  for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); if (A(x, y) > 200 && !(x % 4) && !(y % 4)) inside.push([x, y]); }
  g.save(); g.globalAlpha = 0.85; g.drawImage(mask(model, 14, '#040508'), 0, 6); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.75; g.drawImage(mask(model, 22, '#ff8a1a'), 0, 0); g.globalAlpha = 0.6; g.drawImage(mask(model, 6, '#ffb74a'), 0, 0); g.globalAlpha = 0.8; g.drawImage(mask(model, 2, '#ffe0a0'), 0, 0); g.restore();
  for (let i = 0; i < 16; i++) { const e = edges[Math.floor(R() * edges.length)], a = Math.atan2(e[1] - heart[1], e[0] - heart[0]) + (R() - 0.5) * 0.9, len = 14 + R() * 34; arc(g, jag([e, [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len]], 30, 3), 0.8 + R() * 0.7, 0.85); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, gemAt[0], gemAt[1], 130, [[0, Cw(0.9)], [0.25, C(0.6)], [1, C(0.06)]]); ic.fillRect(0, 0, W, H); for (let i = 0; i < 3; i++) { const b = inside[Math.floor(R() * inside.length)]; arc(ic, jag([gemAt, b], 40, 4), 0.7 + R() * 0.6, 0.9); } ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.34; g.drawImage(ig, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, gemAt[0], gemAt[1], 60, [[0, Cw(0.3)], [0.3, C(0.35)], [1, C(0)]]); g.restore();
  // 5. the near half of the ring over it, and at the lens the focus: the nearest stones, lit from the crystal, with bolts leaping to them
  band(true); stones(stoneFront, 0.55);
  g.save(); g.filter = 'blur(1.6px)'; stones(stoneNear, 0.75); g.restore();
  (Q.near || []).forEach(([nx, ny], i) => { const e = [(nx * 0.5 + 0.5) * W, (0.5 - ny * 0.5) * H], w = i ? 1.8 : 3.6; if (i < 2) { arc(g, jag([gemAt, e], 60, 5), w, 1); arc(g, jag([gemAt, e], 80, 5), w * 0.4, 0.7); } for (let k = 0; k < 7; k++) { const a = R() * TAU, L = 30 + R() * 60; arc(g, jag([e, [e[0] + Math.cos(a) * L, e[1] + Math.sin(a) * L]], 40, 4), 1 + R() * 1.2, 0.9); } g.save(); g.globalCompositeOperation = 'lighter'; blob(g, e[0], e[1], i ? 45 : 80, [[0, Cw(0.6)], [0.3, C(0.3)], [1, C(0)]]); g.restore(); });
  // grit and sparks thrown along the ring
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const np = half(true); for (let i = 0; i < 80; i++) { const j = Math.floor(R() * 59), p = np[j], q = np[j + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), L = 8 + R() * 26, x = p[0] + (R() - 0.5) * 40, y = p[1] + (R() - 0.5) * 60, sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, Cw(1)); sg.addColorStop(0.3, C(0.85)); sg.addColorStop(1, C(0)); stroke(g, [[x, y], [x - Math.cos(a) * L, y - Math.sin(a) * L]], 0.8 + R() * 1.5, sg); } g.restore();
  // 6. the grade
  g.fillStyle = rad(g, W * 0.52, H * 0.4, H * 0.76, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(4,5,8,0.62)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.68, 0, H); lg.addColorStop(0, 'rgba(5,7,10,0)'); lg.addColorStop(1, 'rgba(5,7,10,0.6)'); g.fillStyle = lg; g.fillRect(0, H * 0.68, W, H * 0.32);
  return { png: out.toDataURL('image/png'), info };
}

// ---------- BREATHE IN on a Brawler card (followers round 9, GRINDSTONE): the air dragged into its mouth: streaks curling in from the card's edges, stones tumbling along them (big at the edge, small at
// the teeth), an amber heat deep in its throat. Called by BRAWLER before the glass breaks.
function BREATH_IN(o) {
  const { g, W, H, R, cv, P, TAU, PI } = o, F = P.breath, M0 = [F.at[0] * W, F.at[1] * H];
  g.save(); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(M0[0], M0[1], 0, M0[0], M0[1], 80); gl.addColorStop(0, 'rgba(255,150,40,0.5)'); gl.addColorStop(0.5, 'rgba(255,120,20,0.18)'); gl.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const at = (a, d) => { const t = a + 0.9 * (1 - d / 420); return [M0[0] + Math.cos(t) * d, M0[1] + Math.sin(t) * d * 0.95]; }; g.lineCap = 'round';
  for (let i = 0; i < F.lines; i++) { const a = R() * TAU, d1 = 120 + R() * 280, d0 = d1 - 50 - R() * 90, warm = R() < 0.4, c = warm ? '255,190,90' : '200,214,230'; for (let k = 0; k < 8; k++) { const p = at(a, d1 + (d0 - d1) * k / 8), q = at(a, d1 + (d0 - d1) * (k + 1) / 8); g.strokeStyle = 'rgba(' + c + ',' + (0.05 + 0.45 * (k / 8)) + ')'; g.lineWidth = (0.6 + 2.4 * (d1 / 400)) * (1 - 0.6 * k / 8); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
  g.restore();
  for (let i = 0; i < F.stones; i++) { const a = R() * TAU, d = 95 + 260 * R(), p = at(a, d), r = 2.5 + 15 * Math.pow(d / 355, 2) * (0.6 + 0.7 * R()); if (p[1] > H * 0.74) continue; const n = 6, ph = R() * TAU, pts = []; for (let k = 0; k < n; k++) { const t = ph + k / n * TAU, q = r * (0.75 + 0.45 * R()); pts.push([p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q * 0.85]); }
    g.save(); if (r > 11) g.filter = 'blur(1.4px)'; const poly = (ps, c) => { g.fillStyle = c; g.beginPath(); ps.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }; poly(pts, '#5b6775'); const m = [p[0] - r * 0.15, p[1] - r * 0.15]; pts.forEach((q, k) => { const z = pts[(k + 1) % n], up = -((q[1] + z[1]) / 2 - p[1]) / r, in_ = (M0[0] - p[0]) * ((q[0] + z[0]) / 2 - p[0]) + (M0[1] - p[1]) * ((q[1] + z[1]) / 2 - p[1]) > 0; poly([m, q, z], in_ && up < 0.4 ? '#a8794a' : up > 0.35 ? '#a3b0bf' : up > -0.2 ? '#64707e' : '#2b333d'); }); g.strokeStyle = '#0b0e13'; g.lineWidth = Math.max(0.8, r * 0.09); g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); g.restore(); }
}

// ---------- A BLOOM MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the garden: followers round 4, 2026-11-17): the bloom energy card's world (the garden, its shafts of
// light) behind, tilted with the horizon; the follower CHARGED with bloom (a pink glow round it, a pink light inside its outline, glowing pollen thrown off it); and in the very front of the card, the
// focus, its BRIAR SWEEP (docs/COMBAT.md: it sweeps its whip in a circle, "a bunch of leaves pop off of them, and leaves and thorns shake off"; the game's "briarburst", js/elements.js: pink petals,
// green leaves and brown thorns thrown out all round): the sweep's arc of pink light on the floor round it, and its petals, leaves and thorns flung out along it at the lens, the nearest big and out of
// focus. Run in the page (its source is put there with toString), after the 3-D renders.
function BLOOM_MAGE(o) {
  const { W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, heart, ahead } = o, PI = Math.PI, TAU = 2 * PI, Q = P.sweep;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const Pk = a => 'rgba(255,122,184,' + a + ')', Pw = a => 'rgba(255,230,242,' + a + ')';   // (bloom's colour, js/config.js ELEMENTS #ff7ab8, and its white-hot pink)
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const mask = (blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(model, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  // the pieces BRIAR SWEEP throws (the game's own three: a pink petal, a green leaf, a brown thorn), each lit with bloom's light at its edge
  const petal = (G, x, y, r, a) => { G.save(); G.translate(x, y); G.rotate(a); const gr = G.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#c2457f'); gr.addColorStop(0.55, '#ff9ccc'); gr.addColorStop(1, '#ffe2f0'); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-r, 0); G.bezierCurveTo(-r * 0.4, -r * 0.62, r * 0.6, -r * 0.55, r, 0); G.bezierCurveTo(r * 0.6, r * 0.55, -r * 0.4, r * 0.62, -r, 0); G.fill();
    G.strokeStyle = 'rgba(255,240,248,0.7)'; G.lineWidth = Math.max(0.6, r * 0.06); G.stroke(); G.restore(); };
  const leaf = (G, x, y, r, a) => { G.save(); G.translate(x, y); G.rotate(a); const gr = G.createLinearGradient(0, -r * 0.5, 0, r * 0.5); gr.addColorStop(0, '#9be07f'); gr.addColorStop(0.5, '#6fbf5a'); gr.addColorStop(1, '#2f6a2a'); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-r, 0); G.quadraticCurveTo(0, -r * 0.62, r, 0); G.quadraticCurveTo(0, r * 0.62, -r, 0); G.fill(); G.strokeStyle = 'rgba(30,70,25,0.9)'; G.lineWidth = Math.max(0.6, r * 0.07);
    G.beginPath(); G.moveTo(-r * 0.9, 0); G.lineTo(r * 0.85, 0); G.stroke(); G.strokeStyle = Pk(0.75); G.lineWidth = Math.max(0.6, r * 0.06); G.beginPath(); G.moveTo(-r, 0); G.quadraticCurveTo(0, -r * 0.62, r, 0); G.stroke(); G.restore(); };
  const thorn = (G, x, y, r, a) => { G.save(); G.translate(x, y); G.rotate(a); G.fillStyle = '#3a2418'; G.beginPath(); G.moveTo(r * 1.2, 0); G.lineTo(-r * 0.6, -r * 0.42); G.lineTo(-r * 0.45, r * 0.42); G.closePath(); G.fill();
    G.strokeStyle = Pk(0.9); G.lineWidth = Math.max(0.7, r * 0.1); G.beginPath(); G.moveTo(r * 1.2, 0); G.lineTo(-r * 0.6, -r * 0.42); G.stroke(); G.restore(); };
  const piece = (G, k, x, y, r, a) => (k === 0 ? petal : k === 1 ? leaf : thorn)(G, x, y, r, a);
  // 1. FAR: the bloom energy card's garden (js/energygem.js, with that card's own seed), tilted with the horizon, softened, dimmed so the follower and the sweep read
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#14030c'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(2px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.7; g.drawImage(wm, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -150, 0, 40); lg.addColorStop(0, 'rgba(58,10,38,0)'); lg.addColorStop(0.75, 'rgba(80,16,52,0.85)'); lg.addColorStop(1, '#3a0a26');
  g.fillStyle = lg; g.fillRect(-W, -150, 2 * W, 190); g.restore();
  g.fillStyle = 'rgba(0,0,0,' + (Q.dim == null ? 0.3 : Q.dim) + ')'; g.fillRect(0, 0, W, H);
  // 2. THE FLOOR (3-D, darkened so the sweep is the light), a line of the garden's light along the horizon (so the tilt reads), a glow round the follower
  { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = 'rgba(12,3,8,' + (Q.floorDim == null ? 0.45 : Q.floorDim) + ')'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[30, 0.1], [10, 0.22], [2.5, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, Pk(0)); lb.addColorStop(0.5, h < 4 ? Pw(a) : Pk(a)); lb.addColorStop(1, Pk(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 230, [[0, Pk(0.16)], [0.45, Pk(0.05)], [1, Pk(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE SWEEP on the floor: the arc its whip swept round it (Q.arc: [radius, from, to] in radians round it), a band of pink light, brightest and widest at its leading end
  const ctr = Q.c || [0, 0.03, 0], arcPts = []; for (let i = 0; i <= 120; i++) { const a = Q.arc[1] + (Q.arc[2] - Q.arc[1]) * i / 120, w = [ctr[0] + Math.sin(a) * Q.arc[0], ctr[1], ctr[2] + Math.cos(a) * Q.arc[0]]; if (ahead(w)) arcPts.push([pr(w), i / 120]); }
  { const sc = cv(), sg = sc.getContext('2d'); sg.globalCompositeOperation = 'lighter';
    for (let i = 1; i < arcPts.length; i++) { const [p0] = arcPts[i - 1], [p1, t] = arcPts[i], e = Math.pow(t, 1.5);
      sg.filter = 'blur(10px)'; stroke(sg, [p0, p1], 6 + 40 * e, Pk(0.12 + 0.2 * e)); sg.filter = 'blur(2px)'; stroke(sg, [p0, p1], 2 + 10 * e, Pk(0.3 + 0.5 * e)); sg.filter = 'none'; stroke(sg, [p0, p1], 0.8 + 2.5 * e, Pw(0.35 + 0.6 * e)); }
    g.drawImage(sc, 0, 0); }
  // 4. THE FOLLOWER, CHARGED: a dark halo, its silhouette glowing pink (wide and tight) and a thin bright edge, its own render, then a pink light inside its outline (strongest at its heart),
  //    and glowing pollen thrown off its edges
  g.save(); g.globalAlpha = 0.8; g.drawImage(mask(14, 'rgba(10,2,6,1)'), 0, 6); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.glow == null ? 0.6 : Q.glow; g.drawImage(mask(22, '#ff7ab8'), 0, 0); g.globalAlpha = 0.5; g.drawImage(mask(6, '#ff9ccc'), 0, 0); g.restore();
  if (Q.edge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.edge[1]; g.drawImage(mask(Q.edge[0], Q.edge[2]), 0, 0); g.restore(); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, heart[0], heart[1], 120, [[0, 'rgba(255,220,236,0.8)'], [0.4, Pk(0.4)], [1, Pk(0.04)]]); ic.fillRect(0, 0, W, H);
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(model, 0, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.inner == null ? 0.4 : Q.inner; g.drawImage(ig, 0, 0); g.restore(); }
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 8 + R() * 70, x = e[0] + (e[0] - heart[0]) / 120 * d + (R() - 0.5) * 20, y = e[1] + (e[1] - heart[1]) / 120 * d + (R() - 0.5) * 20; blob(g, x, y, 1.2 + R() * 2.4, [[0, Pw(1)], [0.4, Pk(0.8)], [1, Pk(0)]]); }
  g.restore();
  // 5. NEAR: the pieces flung off the sweep: along its arc, thrown outward from it (away from its middle on the picture), bigger the nearer the front of the card, never on the follower; then the
  //    nearest few right at the lens, big and out of focus. Light streaks behind each, back along its flight.
  const c0 = pr(ctr), fly = cv(), fg2 = fly.getContext('2d');
  for (let i = 0; i < (Q.n || 50); i++) { const pick = arcPts[Math.floor(Math.pow(R(), 0.6) * arcPts.length)]; if (!pick) continue; const [p, t] = pick, a = Math.atan2(p[1] - c0[1], p[0] - c0[0]) + (R() - 0.5) * 0.9, d = R() * 90 * (0.4 + t);
    const x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d * 0.7 - R() * 50, r = (3 + R() * 5) * (0.6 + 1.2 * Math.max(0, y / H)) * (Q.scale || 1); if (A(x, y) > 20 || y > H * (Q.maxY || 0.66) || y < 0) continue;
    fg2.save(); fg2.globalCompositeOperation = 'lighter'; const L = r * 4, sg = fg2.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, Pk(0.45)); sg.addColorStop(1, Pk(0)); fg2.strokeStyle = sg; fg2.lineWidth = r * 0.6; fg2.lineCap = 'round';
    fg2.beginPath(); fg2.moveTo(x, y); fg2.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); fg2.stroke(); fg2.restore();
    piece(fg2, i % 3, x, y, r, a + (R() - 0.5) * 2); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.globalAlpha = 0.5; g.drawImage(fly, 0, 0); g.restore();   // (their glow)
  g.drawImage(fly, 0, 0);
  (Q.mid || []).forEach(([x, y, r, kind, a]) => { const X = x * W, Y = y * H, L = r * 5, b = a + PI, sg = g.createLinearGradient(X, Y, X + Math.cos(b) * L, Y + Math.sin(b) * L);   // (the nearer pieces, in focus: flying at the lens, a streak of light back along their way)
    g.save(); g.globalCompositeOperation = 'lighter'; sg.addColorStop(0, Pk(0.5)); sg.addColorStop(1, Pk(0)); g.strokeStyle = sg; g.lineCap = 'round'; g.lineWidth = r * 0.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(b) * L, Y + Math.sin(b) * L); g.stroke();
    g.filter = 'blur(' + (r * 0.4) + 'px)'; blob(g, X, Y, r * 1.5, [[0, Pk(0.3)], [1, Pk(0)]]); g.restore(); piece(g, kind, X, Y, r, a + (kind === 2 ? 0 : 0.5)); });
  { const nr = cv(), ng = nr.getContext('2d'); (Q.lens || []).forEach(([x, y, r, kind, a]) => { ng.save(); ng.globalCompositeOperation = 'lighter'; ng.filter = 'blur(' + (r * 0.5) + 'px)'; blob(ng, x * W, y * H, r * 1.6, [[0, Pk(0.35)], [1, Pk(0)]]); ng.restore(); piece(ng, kind, x * W, y * H, r, a); });
    g.save(); g.filter = 'blur(' + (Q.lensBlur || 4) + 'px)'; g.drawImage(nr, 0, 0); g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = R() * W, y = R() * H * 0.6, r = 10 + R() * 22; blob(g, x, y, r, [[0, Pk(0.14)], [0.75, Pk(0.09)], [1, Pk(0)]]); }
  g.restore();
  // 6. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.55, H * 0.4, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(12,3,8,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.7, 0, H); lg.addColorStop(0, 'rgba(12,3,8,0)'); lg.addColorStop(1, 'rgba(12,3,8,' + (Q.foot == null ? 0.5 : Q.foot) + ')'); g.fillStyle = lg; g.fillRect(0, H * 0.7, W, H * 0.3); g.restore();
  return { png: out.toDataURL('image/png'), info };
}

// ---------- A TOXIC MAGE'S PICTURE (the Mage style, as approved on the Ember Hood, carried to the swamp: followers round 5, 2026-11-17): the toxic energy card's world (its swamp) behind, tilted
// with the horizon; the follower CHARGED with toxic (a dark halo, its silhouette glowing green, a green light inside its crystal, crackles of flat neon green over it: the owner's look for its
// CORRODE SHOT, 2026-11-12, "Crackling with neon, bright neon green, but no gradient just highlighter color"); its black pieces (P.decoy: the decoy and the crystal breaking free) in a layer of
// their own with no green glow round them (the owner, 2026-11-09: "I don't like the green aura"), only a thin neutral edge; and in the very front of the card, the focus, the poison thrown as the
// crystal tears free: drops of toxic ooze flung out of its pool at the lens (the nearest huge and out of focus), bubbles, and neon crackles snapping across the front. Run in the page (its source is
// put there with toString), after the 3-D renders.
function TOXIC_MAGE(o) {
  const { W, H, R, cv, model, blackCv, floorCv, pr, hzAt, slope, up, info, P, heart } = o, PI = Math.PI, TAU = 2 * PI, Q = P.toxic, glowCv = o.glowCv || model;
  const out = cv(), g = out.getContext('2d');
  const rad = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); return gr; };
  const blob = (G, x, y, r, stops) => { G.fillStyle = rad(G, x, y, r, stops); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const Gr = a => 'rgba(102,255,102,' + a + ')', Gw = a => 'rgba(225,255,215,' + a + ')', NEON = '#9dff3c';   // (toxic's colour, js/config.js ELEMENTS #66ff66, its white-hot green, and a flat highlighter neon)
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60;
    q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const crackle = (G, pts, w, a) => { G.save(); G.globalAlpha = a; G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (2 + w * 2) + 'px)'; stroke(G, pts, w * 3.5, Gr(0.35)); G.filter = 'none'; G.globalCompositeOperation = 'source-over'; stroke(G, pts, w, NEON); G.restore(); };   // (flat neon, a soft glow under it)
  const mask = (src, blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(src, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  const drop = (G, x, y, r, ang, stretch) => { G.save(); G.translate(x, y); G.rotate(ang);   // (a drop of ooze: a teardrop along its flight, dark green at its tail, bright at its head, a white glint)
    const gr = G.createLinearGradient(-r * stretch, 0, r, 0); gr.addColorStop(0, 'rgba(20,90,20,0)'); gr.addColorStop(0.5, 'rgba(60,200,50,0.9)'); gr.addColorStop(0.85, '#8dff70'); gr.addColorStop(1, '#d8ffc8'); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-r * stretch, 0); G.quadraticCurveTo(-r * 0.2, -r, r * 0.4, -r * 0.95); G.arc(r * 0.4, 0, r * 0.95, -PI / 2, PI / 2); G.quadraticCurveTo(-r * 0.2, r, -r * stretch, 0); G.fill();
    G.fillStyle = 'rgba(240,255,235,0.9)'; G.beginPath(); G.arc(r * 0.6, -r * 0.35, r * 0.22, 0, TAU); G.fill(); G.restore(); };
  const bubble = (G, x, y, r) => { G.save(); G.fillStyle = 'rgba(60,200,50,0.18)'; G.strokeStyle = Gw(0.7); G.lineWidth = Math.max(0.8, r * 0.09); G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); G.stroke();
    G.fillStyle = 'rgba(245,255,240,0.85)'; G.beginPath(); G.ellipse(x - r * 0.38, y - r * 0.4, r * 0.24, r * 0.14, -0.7, 0, TAU); G.fill(); G.restore(); };
  // 1. FAR: the toxic energy card's world (its swamp: js/energygem.js, with that card's own seed), tilted with the horizon, softened, dimmed so the follower and the black decoy read
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.fillStyle = '#020902'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(2px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.7; g.drawImage(wm, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -150, 0, 40); lg.addColorStop(0, 'rgba(10,42,10,0)'); lg.addColorStop(0.75, 'rgba(16,64,14,0.85)'); lg.addColorStop(1, '#0a2a0a');
  g.fillStyle = lg; g.fillRect(-W, -150, 2 * W, 190); g.restore();
  g.fillStyle = 'rgba(0,0,0,' + (Q.dim == null ? 0.35 : Q.dim) + ')'; g.fillRect(0, 0, W, H);
  // 2. THE FLOOR (3-D, darkened so the poison is the light), a line of the swamp's light along the horizon (so the tilt reads), a glow round the follower (not the decoy)
  { const fl = cv(), fc = fl.getContext('2d'); fc.drawImage(floorCv, 0, 0); fc.globalCompositeOperation = 'source-atop'; fc.fillStyle = 'rgba(1,8,1,' + (Q.floorDim == null ? 0.5 : Q.floorDim) + ')'; fc.fillRect(0, 0, W, H); g.drawImage(fl, 0, 0); }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[30, 0.1], [10, 0.22], [2.5, 0.6]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, Gr(0)); lb.addColorStop(0.5, h < 4 ? Gw(a) : Gr(a)); lb.addColorStop(1, Gr(0)); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, heart[0], heart[1], 200, [[0, Gr(0.14)], [0.45, Gr(0.04)], [1, Gr(0)]]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE FOLLOWER, CHARGED: a dark halo, its silhouette glowing green (wide and tight) and a thin bright edge, its own render, a green light inside it (strongest at its heart), flat neon crackles
  //    over it and off its edges, bubbles rising off it
  g.save(); g.globalAlpha = 0.85; g.drawImage(mask(model, 14, 'rgba(0,8,0,1)'), 0, 6); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.glow == null ? 0.6 : Q.glow; g.drawImage(mask(glowCv, 22, '#33dd33'), 0, 0); g.globalAlpha = 0.5; g.drawImage(mask(glowCv, 6, '#7dff6a'), 0, 0); g.restore();
  if (Q.edge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.edge[1]; g.drawImage(mask(glowCv, Q.edge[0], Q.edge[2]), 0, 0); g.restore(); }
  const md = glowCv.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const mm = model.getContext('2d').getImageData(0, 0, W, H).data, Am = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : mm[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];   // (the whole follower, its shell shard too: nothing thrown lands on it)
  const bd = blackCv ? blackCv.getContext('2d').getImageData(0, 0, W, H).data : null, Bk = (x, y) => !bd || x < 0 || y < 0 || x >= W || y >= H ? 0 : bd[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const inside = []; for (let y = 2; y < H - 2; y += 4) for (let x = 2; x < W - 2; x += 4) if (A(x, y) > 200 && y < (Q.innerMaxY || H) * 1) inside.push([x, y]);
  for (let i = 0; i < (Q.edgeArcs || 14); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const a = Math.atan2(e[1] - heart[1], e[0] - heart[0]) + (R() - 0.5) * 0.9, len = 14 + R() * 34, e1 = [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len];
    if (Bk(e1[0], e1[1]) > 20) continue; crackle(g, jag([e, e1], 30, 3), 1 + R() * 0.8, 0.9); }
  g.drawImage(model, 0, 0);
  { const ig = cv(), ic = ig.getContext('2d'); ic.fillStyle = rad(ic, heart[0], heart[1], 130, [[0, 'rgba(220,255,210,0.8)'], [0.35, Gr(0.45)], [1, Gr(0.05)]]); ic.fillRect(0, 0, W, H);
    ic.globalCompositeOperation = 'destination-in'; ic.drawImage(glowCv, 0, 0);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.inner == null ? 0.45 : Q.inner; g.drawImage(ig, 0, 0); g.restore(); }
  { const cc = cv(), c2 = cc.getContext('2d');   // (crackles over its body, clipped to it)
    for (let i = 0; i < (Q.bodyArcs || 4); i++) { const a = inside[Math.floor(R() * inside.length)], b = inside[Math.floor(R() * inside.length)]; if (!a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 40) { i -= 0.5; continue; } crackle(c2, jag([a, b], 40, 4), 1.1 + R() * 0.6, 1); }
    c2.globalCompositeOperation = 'destination-in'; c2.drawImage(glowCv, 0, 0); g.drawImage(cc, 0, 0); }
  for (let i = 0; i < (Q.bubbles || 14); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 6 + R() * 60, x = e[0] + up[0] * d + (R() - 0.5) * 16, y = e[1] + up[1] * d; if (Bk(x, y) > 20 || Am(x, y) > 20) continue; bubble(g, x, y, 1.5 + R() * 3.5); }
  // 4. ITS BLACK PIECES (the decoy rising, the crystal breaking free): a dark halo, a thin neutral edge, their own render; no green glow round them
  if (blackCv) { g.save(); g.globalAlpha = 0.7; g.drawImage(mask(blackCv, 10, 'rgba(0,4,0,1)'), 0, 4); g.restore();
    if (Q.blackEdge) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Q.blackEdge[1]; g.drawImage(mask(blackCv, Q.blackEdge[0], Q.blackEdge[2]), 0, 0); g.restore(); }
    g.drawImage(blackCv, 0, 0); }
  // 5. NEAR: the poison thrown as the crystal tears free (Q.burst: where on the picture, from the follower's pool): drops of ooze flung out and at the lens, bigger the further out (nearer the
  //    lens), never on the follower or the decoy; the nearest at the lens, big and out of focus; bubbles; and flat neon crackles snapping across the very front (Q.lens: [[x, y], ...] on the picture)
  const S = [Q.burst.from[0] * W, Q.burst.from[1] * H], fly = cv(), fg = fly.getContext('2d');
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, S[0], S[1], Q.burst.flash || 70, [[0, Gw(0.35)], [0.35, Gr(0.2)], [1, Gr(0)]]); g.restore();
  for (let i = 0; i < Q.burst.n; i++) { const a = Q.burst.dir + (R() - 0.5) * Q.burst.spread, d = 20 + Math.pow(R(), 0.8) * Q.burst.reach, x = S[0] + Math.cos(a) * d, y = S[1] + Math.sin(a) * d - d * d * 0.0006, r = 2 + (d / Q.burst.reach) * (4 + R() * 9);
    if (y > H * (Q.maxY || 0.66) || y < 0 || x < 0 || x > W || Am(x, y) > 20 || Bk(x, y) > 20) continue; drop(fg, x, y, r, a, 2.2 + R() * 2.5); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.globalAlpha = 0.5; g.drawImage(fly, 0, 0); g.restore(); g.drawImage(fly, 0, 0);
  (Q.mid || []).forEach(([x, y, r, a]) => { g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(' + (r * 0.5) + 'px)'; blob(g, x * W, y * H, r * 2, [[0, Gr(0.3)], [1, Gr(0)]]); g.restore(); drop(g, x * W, y * H, r, a, 3); });
  { const nr = cv(), ng = nr.getContext('2d'); (Q.lensDrops || []).forEach(([x, y, r, a]) => drop(ng, x * W, y * H, r, a, 3.2)); (Q.lensBubbles || []).forEach(([x, y, r]) => bubble(ng, x * W, y * H, r));
    g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(10px)'; g.globalAlpha = 0.6; g.drawImage(nr, 0, 0); g.restore();
    g.save(); g.filter = 'blur(' + (Q.lensBlur || 4) + 'px)'; g.drawImage(nr, 0, 0); g.restore(); }
  (Q.lens || []).forEach(L => { const pts = jag(L.pts, 70, 5); crackle(g, pts, L.w, 1); for (let f = 0; f < (L.forks || 0); f++) { const p0 = pts[Math.floor(R() * pts.length)], a = R() * TAU, len = 30 + R() * 60; crackle(g, jag([p0, [p0[0] + Math.cos(a) * len, p0[1] + Math.sin(a) * len]], 50, 3), L.w * 0.45, 0.9); } });
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) { const x = R() * W, y = R() * H * 0.6, r = 10 + R() * 22; blob(g, x, y, r, [[0, Gr(0.12)], [0.75, Gr(0.08)], [1, Gr(0)]]); }
  g.restore();
  // 6. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(g, W * 0.55, H * 0.4, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(1,8,1,0.6)']]); g.fillRect(0, 0, W, H);
  lg = g.createLinearGradient(0, H * 0.7, 0, H); lg.addColorStop(0, 'rgba(1,8,1,0)'); lg.addColorStop(1, 'rgba(1,8,1,' + (Q.foot == null ? 0.5 : Q.foot) + ')'); g.fillStyle = lg; g.fillRect(0, H * 0.7, W, H * 0.3); g.restore();
  return { png: out.toDataURL('image/png'), info };
}

// ---------- THE SUNDEW'S STING on a Brawler card (followers round 4; docs/COMBAT.md: NECTAR STING, its blade-leaf's sting): the moment its blade-leaf strikes the glass: a pink flash at its point,
// sparks of bloom's light and drops of nectar thrown out from it, a few petals shaken loose; none on its body. Called by BRAWLER after the follower is drawn, before the glass breaks.
function STING_BURST(o) {
  const { g, W, H, R, model, HIT, P, PI, TAU } = o, Q = P.sting;
  const blob = (x, y, r, stops) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, onIt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && md[((y | 0) * W + (x | 0)) * 4 + 3] > 20;
  g.save(); g.globalCompositeOperation = 'lighter'; blob(HIT[0], HIT[1], Q.flash || 120, [[0, 'rgba(255,235,245,0.6)'], [0.3, 'rgba(255,122,184,0.32)'], [1, 'rgba(255,122,184,0)']]); g.lineCap = 'round';
  for (let k = 0; k < (Q.sparks || 60); k++) { const a = R() * TAU, d = 30 + Math.pow(R(), 0.7) * 210, L = 6 + R() * 22, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d; if (y > H * 0.7 || onIt(x, y)) continue;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, 'rgba(255,240,248,1)'); sg.addColorStop(0.3, 'rgba(255,156,204,0.85)'); sg.addColorStop(1, 'rgba(255,122,184,0)'); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
  for (let k = 0; k < (Q.drops || 10); k++) { const a = R() * TAU, d = 30 + R() * 130, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d * 0.85, r = 2 + R() * 4.5; if (y > H * 0.7 || onIt(x, y)) continue;   // (drops of nectar: glossy, pink-gold, a white glint)
    g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(-r * 3, 0, r, 0); gr.addColorStop(0, 'rgba(255,150,190,0)'); gr.addColorStop(0.55, 'rgba(255,170,200,0.85)'); gr.addColorStop(1, '#ffe6c8'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-r * 3, 0); g.quadraticCurveTo(-r * 0.2, -r, r * 0.4, -r * 0.95); g.arc(r * 0.4, 0, r * 0.95, -PI / 2, PI / 2); g.quadraticCurveTo(-r * 0.2, r, -r * 3, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(r * 0.6, -r * 0.35, r * 0.22, 0, TAU); g.fill(); g.restore(); }
  for (let k = 0; k < (Q.petals || 6); k++) { const a = R() * TAU, d = 40 + R() * 150, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d, r = 4 + R() * 6; if (y > H * 0.7 || onIt(x, y)) continue;
    g.save(); g.translate(x, y); g.rotate(R() * TAU); const gr = g.createLinearGradient(-r, 0, r, 0); gr.addColorStop(0, '#c2457f'); gr.addColorStop(0.55, '#ff9ccc'); gr.addColorStop(1, '#ffe2f0'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-r, 0); g.bezierCurveTo(-r * 0.4, -r * 0.62, r * 0.6, -r * 0.55, r, 0); g.bezierCurveTo(r * 0.6, r * 0.55, -r * 0.4, r * 0.62, -r, 0); g.fill(); g.restore(); }
}

// ---------- EMBER SLASH'S FIRE on a Brawler card (followers round 1, the Quillstone): the dash's streak of fire behind it (docs/COMBAT.md: "A streak of fire follows it"), coming
// from far back down the line it ran, hidden where its body is; its quills burning, flames streaming back off its top edges; and the strike's burst of flame and embers at the lens.
// Called by BRAWLER after the follower is drawn, before the glass breaks (the fire is in the picture the glass breaks over).
function FLAME_DASH(o) {
  const { g, W, H, R, cv, model, HIT, up, P, PI, TAU } = o, F = P.flame;
  const FIRE = [[0, 'rgba(255,240,190,1)'], [0.25, 'rgba(255,170,50,0.95)'], [0.6, 'rgba(255,70,10,0.7)'], [1, 'rgba(200,20,0,0)']];
  const tongue = (G, x, y, len, wid, ang, bend, alpha) => { G.save(); G.translate(x, y); G.rotate(ang); G.globalAlpha = alpha;
    const gr = G.createLinearGradient(0, 0, 0, -len); FIRE.forEach(([q, c]) => gr.addColorStop(q, c)); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-wid, 0); G.bezierCurveTo(-wid * 1.1, -len * 0.35, bend * 0.5 - wid * 0.4, -len * 0.7, bend, -len);
    G.bezierCurveTo(bend * 0.5 + wid * 0.4, -len * 0.7, wid * 1.1, -len * 0.35, wid, 0); G.quadraticCurveTo(0, wid * 0.8, -wid, 0); G.fill(); G.restore(); };
  const blob = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); G.fillStyle = gr; G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  // 1. the streak: from the vanishing point behind it (F.from, on the picture) out past its sides, widening toward the lens, its flames streaming back along it
  const tr = cv(), tg = tr.getContext('2d'); tg.globalCompositeOperation = 'lighter';
  const V0 = [F.from[0] * W, F.from[1] * H], C = [F.to[0] * W, F.to[1] * H];
  for (let k = 0; k < (F.n || 160); k++) { const t = Math.pow(R(), 0.8), x = V0[0] + (C[0] - V0[0]) * t, y = V0[1] + (C[1] - V0[1]) * t, half = 6 + t * F.width * W, s = (R() - 0.5) * 2 * half, ang = Math.atan2(V0[1] - C[1], V0[0] - C[0]) + PI / 2;
    tongue(tg, x + Math.cos(ang - PI / 2) * 0 + (R() - 0.5) * half * 0.3 + s * Math.cos(ang), y + s * Math.sin(ang) * 0.35, (30 + R() * 90) * (0.4 + t), (5 + R() * 12) * (0.5 + t), ang + (R() - 0.5) * 0.4, (R() - 0.5) * 20, 0.12 + R() * 0.2); }
  { const id = tg.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < W * H; i++) { const a = md[i * 4 + 3]; if (a) d[i * 4 + 3] = d[i * 4 + 3] * (1 - a / 255); } tg.putImageData(id, 0, 0); }   // (hidden where its body is: the streak is behind it)
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(8px)'; g.globalAlpha = 0.7; g.drawImage(tr, 0, 0); g.filter = 'blur(1px)'; g.globalAlpha = 1; g.drawImage(tr, 0, 0); g.restore();
  // 2. its quills burning: flames rooted on the top of its silhouette, streaming back (up the picture: it is rushing at the lens)
  const edges = []; for (let x = 2; x < W - 2; x += 3) { for (let y = 0; y < H; y++) if (A(x, y) > 128) { edges.push([x, y]); break; } }
  const upAng = Math.atan2(up[0], -up[1]);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < (F.quillFlames || 60); k++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; tongue(g, e[0], e[1] + 5, 14 + R() * 34, 3 + R() * 5, upAng + (R() - 0.5) * 0.5, (R() - 0.5) * 14, 0.35 + R() * 0.4); }
  for (let k = 0; k < 40; k++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 10 + R() * 80; blob(g, e[0] + (R() - 0.5) * 30, e[1] - d, 1.5 + R() * 2.5, [[0, 'rgba(255,230,160,1)'], [0.4, 'rgba(255,120,30,0.8)'], [1, 'rgba(255,60,10,0)']]); }
  g.restore();
  // 3. the strike: a flash of flame where its nose hits, embers and sparks thrown out at the lens
  g.save(); g.globalCompositeOperation = 'lighter';
  blob(g, HIT[0], HIT[1], 120, [[0, 'rgba(255,230,170,0.55)'], [0.3, 'rgba(255,120,30,0.3)'], [1, 'rgba(255,60,10,0)']]);
  for (let k = 0; k < 24; k++) { const a = R() * TAU; tongue(g, HIT[0] + Math.cos(a) * 10, HIT[1] + Math.sin(a) * 10, 30 + R() * 60, 6 + R() * 10, a + PI / 2, (R() - 0.5) * 20, 0.18 + R() * 0.2); }
  g.lineCap = 'round';
  for (let k = 0; k < 70; k++) { const a = R() * TAU, d = 30 + Math.pow(R(), 0.7) * 230, L = 6 + R() * 26, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d; if (y > H * 0.72) continue;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, 'rgba(255,248,215,1)'); sg.addColorStop(0.3, 'rgba(255,170,50,0.85)'); sg.addColorStop(1, 'rgba(255,60,10,0)'); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
}

// ---------- TOXIC STOMP'S GOO on a Brawler card (followers round 2, the Seeper; docs/COMBAT.md: the stomp "with goo thrown out of its caldera"): glossy drops of toxic goo flung up out
// of its caldera and arcing over, a splash of it bursting where its foot lands (at the lens), a green glow there. Called by BRAWLER before the glass breaks (in the picture it breaks over).
function GOO_SPLASH(o) {
  const { g, W, H, R, HIT, up, P, PI, TAU } = o, Q = P.goo;
  const drop = (x, y, r, ang, stretch, a) => { g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = a;   // (a drop: a teardrop along its flight, dark green at its tail, bright at its head, a white glint)
    const gr = g.createLinearGradient(-r * stretch, 0, r, 0); gr.addColorStop(0, 'rgba(20,90,20,0)'); gr.addColorStop(0.5, 'rgba(60,200,50,0.9)'); gr.addColorStop(0.85, '#8dff70'); gr.addColorStop(1, '#d8ffc8'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-r * stretch, 0); g.quadraticCurveTo(-r * 0.2, -r, r * 0.4, -r * 0.95); g.arc(r * 0.4, 0, r * 0.95, -PI / 2, PI / 2); g.quadraticCurveTo(-r * 0.2, r, -r * stretch, 0); g.fill();
    g.fillStyle = 'rgba(240,255,235,0.9)'; g.beginPath(); g.arc(r * 0.6, -r * 0.35, r * 0.22, 0, TAU); g.fill(); g.restore(); };
  const blob = (x, y, r, stops) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const md = o.model.getContext('2d').getImageData(0, 0, W, H).data, onIt = (x, y) => x >= 0 && y >= 0 && x < W && y < H && md[((y | 0) * W + (x | 0)) * 4 + 3] > 20;   // (no drop lands on its body: it must read)
  const drop0 = drop; const dropOff = (x, y, ...r) => { if (!onIt(x, y)) drop0(x, y, ...r); };
  const upA = Math.atan2(up[1], up[0]);
  // 1. out of its caldera: drops flung up and over, on arcs falling away to the sides
  const C = [Q.from[0] * W, Q.from[1] * H];
  g.save(); g.globalCompositeOperation = 'lighter'; blob(C[0], C[1], 50, [[0, 'rgba(140,255,120,0.35)'], [1, 'rgba(60,200,50,0)']]); g.restore();
  for (let i = 0; i < Q.n; i++) { const a = upA + (R() - 0.5) * 2.2, sp = 30 + R() * 150, x = C[0] + Math.cos(a) * sp, y = C[1] + Math.sin(a) * sp * 0.7 + sp * sp * 0.002; if (y < 4) continue; dropOff(x, y, 2 + R() * 4.5, a + PI + (R() - 0.5) * 0.4, 2 + R() * 2.5, 0.9); }
  // 2. where the foot lands: a burst of green light, a crown of goo splashing out all round, drops flung at the lens
  g.save(); g.globalCompositeOperation = 'lighter'; blob(HIT[0], HIT[1], Q.flash || 130, [[0, 'rgba(200,255,180,0.45)'], [0.3, 'rgba(102,255,102,0.25)'], [1, 'rgba(60,200,50,0)']]); g.restore();
  for (let i = 0; i < Q.splash; i++) { const a = R() * TAU, d = 20 + Math.pow(R(), 0.8) * 150, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d * 0.8; if (y > H * 0.7) continue; dropOff(x, y, 3 + R() * 6 * (d / 150 + 0.4), a, 2.5 + R() * 3, 0.95); }
}

// ---------- ZIGZAG DASH'S LIGHTNING on a Brawler card (followers round 3, the Electro Skink; docs/COMBAT.md: "it darts through the nearest enemy ... a hop of 2.5 tiles at a time, 3 at most"): the dash's
// way behind it as a zigzag of lightning along the floor (its hops, from far back to it: P.zig.path, world points), hidden where its body is; arcs crawling off its edges; and the strike's
// flash at the lens, short bolts and sparks thrown out from it. Called by BRAWLER after the follower is drawn, before the glass breaks (in the picture the glass breaks over).
function ZIG_DASH(o) {
  const { g, W, H, R, cv, model, HIT, P, PI, TAU, pr } = o, Z = P.zig;
  const Y = a => 'rgba(255,238,51,' + a + ')', Yw = a => 'rgba(255,250,200,' + a + ')';   // (electric's colour, js/config.js ELEMENTS, and its white-hot core)
  const jag = (pts, amp, depth) => { let p = pts; for (let d = 0; d < depth; d++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, k = (R() - 0.5) * amp * L / 60;
    q.push([(x0 + x1) / 2 - (y1 - y0) / L * k, (y0 + y1) / 2 + (x1 - x0) / L * k], [x1, y1]); } p = q; amp *= 0.62; } return p; };
  const stroke = (G, pts, w, col) => { G.strokeStyle = col; G.lineWidth = w; G.lineJoin = 'round'; G.lineCap = 'round'; G.beginPath(); pts.forEach(([x, y], i) => i ? G.lineTo(x, y) : G.moveTo(x, y)); G.stroke(); };
  const bolt = (G, pts, w, a) => { G.save(); G.globalCompositeOperation = 'lighter'; G.filter = 'blur(' + (3 + w * 2.5) + 'px)'; stroke(G, pts, w * 5, Y(0.22 * a)); G.filter = 'blur(' + (1 + w * 0.6) + 'px)'; stroke(G, pts, w * 2, Y(0.7 * a)); G.filter = 'none'; stroke(G, pts, Math.max(0.6, w * 0.7), Yw(a)); G.restore(); };
  const blob = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); G.fillStyle = gr; G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  // 1. the way it dashed: its hops as straight runs with sharp turns (a zigzag), a wide band of light along the floor under a bolt, two thinner bolts beside it, hidden where its body is
  const way = Z.path.map(pr), tr = cv(), tg = tr.getContext('2d');
  { const band = []; way.forEach(p => band.push(p)); tg.save(); tg.globalCompositeOperation = 'lighter'; tg.filter = 'blur(10px)';
    for (let i = 1; i < band.length; i++) { const t = i / (band.length - 1); stroke(tg, [band[i - 1], band[i]], (Z.band || 30) * (0.35 + 0.65 * t), Y(0.18 + 0.2 * t)); } tg.restore(); }
  for (let i = 1; i < way.length; i++) { const t = i / (way.length - 1), w = (Z.w || 3) * (0.4 + 0.6 * t); bolt(tg, jag([way[i - 1], way[i]], 30, 4), w, 0.7 + 0.3 * t);
    for (let k = 0; k < 2; k++) { const off = (k ? 1 : -1) * (6 + 10 * t); bolt(tg, jag([[way[i - 1][0], way[i - 1][1] + off], [way[i][0], way[i][1] + off]], 40, 4), w * 0.4, 0.5); } }
  { const id = tg.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < W * H; i++) { const a = md[i * 4 + 3]; if (a) d[i * 4 + 3] = d[i * 4 + 3] * (1 - a / 255); } tg.putImageData(id, 0, 0); }   // (behind it)
  g.drawImage(tr, 0, 0);
  // 2. arcs crawling off its edges, out from its middle
  const edges = []; for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) { if (A(x, y) > 120 && (A(x - 3, y) < 40 || A(x + 3, y) < 40 || A(x, y - 3) < 40 || A(x, y + 3) < 40)) edges.push([x, y]); }
  const mid = edges.reduce((a, p) => [a[0] + p[0] / edges.length, a[1] + p[1] / edges.length], [0, 0]);
  for (let i = 0; i < (Z.edgeArcs || 16); i++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const a = Math.atan2(e[1] - mid[1], e[0] - mid[0]) + (R() - 0.5) * 0.9, len = 14 + R() * 36; bolt(g, jag([e, [e[0] + Math.cos(a) * len, e[1] + Math.sin(a) * len]], 30, 3), 0.8 + R() * 0.6, 0.8); }
  // 3. the strike: a flash where its snout hits, short forked bolts thrown out from it, sparks at the lens
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, HIT[0], HIT[1], Z.flash || 120, [[0, Yw(0.6)], [0.3, Y(0.3)], [1, Y(0)]]); g.restore();
  for (let k = 0; k < (Z.forks || 7); k++) { const a = R() * TAU, L = 50 + R() * 90, e = [HIT[0] + Math.cos(a) * L, HIT[1] + Math.sin(a) * L * 0.85]; if (e[1] > H * 0.68) continue; bolt(g, jag([HIT, e], 40, 4), 1.2 + R() * 1.2, 0.85); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let k = 0; k < 60; k++) { const a = R() * TAU, d = 30 + Math.pow(R(), 0.7) * 220, L = 6 + R() * 22, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d; if (y > H * 0.7) continue;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, Yw(1)); sg.addColorStop(0.3, Y(0.85)); sg.addColorStop(1, Y(0)); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
}

// ---------- RIFT IMPALE'S GLITCH on a Brawler card (followers round 3, the Rift Mimic; docs/COMBAT.md: "it glitches out and pops up under the nearest enemy ... impaling it"; js/elements.js
// "riftglitch": its shape in strips that slide together as it reappears, in the game's three violets): slices of the follower knocked sideways as it pops back into being, a few flat strips of
// violet beside them, a rift of violet light opened in the floor under it, and a flash where its shard strikes. Called by BRAWLER after the follower is drawn, before the glass breaks.
function RIFT_GLITCH(o) {
  const { g, W, H, R, cv, model, HIT, P, PI, TAU, pr } = o, Q = P.glitch, COLS = ['#e0a8ff', '#9933ff', '#5a1fa8'];
  const blob = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([q, c]) => gr.addColorStop(q, c)); G.fillStyle = gr; G.beginPath(); G.arc(x, y, r, 0, TAU); G.fill(); };
  const md = model.getContext('2d').getImageData(0, 0, W, H).data; let y0 = H, y1 = 0, x0 = W, x1 = 0;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (md[(y * W + x) * 4 + 3] > 60) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  // 1. the rift under it: a ring of violet light on the floor round where it came up, torn (jagged), its glow
  if (Q.rift) { const pts = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, r = Q.rift[3] * (0.9 + 0.2 * R()); pts.push(pr([Q.rift[0] + Math.cos(a) * r, Q.rift[1], Q.rift[2] + Math.sin(a) * r])); }
    const rc = cv(), rg = rc.getContext('2d'); rg.lineJoin = 'round';
    for (const [w, c, b] of [[18, 'rgba(153,51,255,0.35)', 10], [6, 'rgba(190,130,255,0.7)', 2], [1.6, 'rgba(241,227,255,0.95)', 0]]) { rg.save(); rg.filter = b ? 'blur(' + b + 'px)' : 'none'; rg.strokeStyle = c; rg.lineWidth = w; rg.beginPath(); pts.forEach(([x, y], i) => i ? rg.lineTo(x, y) : rg.moveTo(x, y)); rg.stroke(); rg.restore(); }
    const id = rg.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < W * H; i++) { const a = md[i * 4 + 3]; if (a) d[i * 4 + 3] = d[i * 4 + 3] * (1 - a / 255); } rg.putImageData(id, 0, 0);   // (behind it where its body is)
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(rc, 0, 0); g.restore(); }
  // 2. the glitch: slices of it knocked sideways (each a copy of its own render, tinted one of the three violets at its edge), and flat strips of violet beside them
  const snap = cv(); snap.getContext('2d').drawImage(g.canvas, 0, 0);
  for (let i = 0; i < Q.n; i++) { const y = y0 + (Q.band ? Q.band[0] + R() * (Q.band[1] - Q.band[0]) : R()) * (y1 - y0), h = 2 + R() * Q.h, dx = (R() < 0.5 ? -1 : 1) * (5 + R() * Q.shift), c = COLS[i % 3];
    g.save(); g.beginPath(); g.rect(0, y, W, h); g.clip(); g.drawImage(snap, dx, 0); g.globalCompositeOperation = 'source-atop'; g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.fillStyle = c; const sl = cv(), sc = sl.getContext('2d'); sc.drawImage(model, dx, 0); sc.globalCompositeOperation = 'source-in'; sc.fillStyle = c; sc.fillRect(0, 0, W, H);
    g.beginPath(); g.rect(0, y, W, h); g.clip(); g.drawImage(sl, 0, 0); g.restore(); }
  for (let i = 0; i < Q.strips; i++) { const y = y0 + R() * (y1 - y0), side = R() < 0.5, wd = 14 + R() * 40, x = side ? x0 - wd - R() * 30 : x1 + R() * 30;
    g.save(); g.globalAlpha = 0.55 + 0.35 * R(); g.fillStyle = COLS[i % 3]; g.fillRect(x, y, wd, 2 + R() * 4); g.restore(); }
  // 3. the strike: a violet flash where its shard's point hits, sparks of the void thrown out
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, HIT[0], HIT[1], Q.flash || 110, [[0, 'rgba(241,227,255,0.6)'], [0.3, 'rgba(153,51,255,0.3)'], [1, 'rgba(153,51,255,0)']]); g.lineCap = 'round';
  for (let k = 0; k < 50; k++) { const a = R() * TAU, d = 30 + Math.pow(R(), 0.7) * 200, L = 6 + R() * 20, x = HIT[0] + Math.cos(a) * d, y = HIT[1] + Math.sin(a) * d; if (y > H * 0.7) continue;
    const sg = g.createLinearGradient(x, y, x - Math.cos(a) * L, y - Math.sin(a) * L); sg.addColorStop(0, 'rgba(241,227,255,1)'); sg.addColorStop(0.3, 'rgba(190,130,255,0.85)'); sg.addColorStop(1, 'rgba(153,51,255,0)'); g.strokeStyle = sg; g.lineWidth = 0.8 + R() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke(); }
  g.restore();
}

const page = `<!doctype html><html><body style="margin:0;background:#000"><script src="three.min.js"></script><script>
${worldSrc}
${BRAWLER.toString()}
${SHATTER_SLABS.toString()}
${TECH.toString()}
${FIELD_FX.toString()}
${MOVE_CELLS.toString()}
${MOVE_3D.toString()}
${MOVE_FX.toString()}
${ROLL_FX.toString()}
${STORM_MAGE.toString()}
${FLAME_DASH.toString()}
${GOO_SPLASH.toString()}
${VOID_MAGE.toString()}
${ICE_MAGE.toString()}
${ZIG_DASH.toString()}
${RIFT_GLITCH.toString()}
${CORE_MAGE.toString()}
${BLOOM_MAGE.toString()}
${require('./fx_water.js').source}
${ROCK_MAGE.toString()}
${fs.readFileSync(path.join(__dirname, 'fx_ground.js'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'fx_metal.js'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'fx_second.js'), 'utf8')}
${BREATH_IN.toString()}
${TOXIC_MAGE.toString()}
${STING_BURST.toString()}
window.__card = async function (P, W, H, modelOnly) {
  ${formsSrc}
  {   // (a block of its own: the forms' code above declares names of its own, mask among them)
  const SS = 2;   // rendered at twice the size and drawn down, for clean edges
  let seed = P.seed || 1; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // (a fixed seed: the same picture on every bake)
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w || W; c.height = h || H; return c; };
  // ---------- THE 3-D SCENE: the follower's own model and the floor it hovers over, under a perspective camera ----------
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, premultipliedAlpha: false });
  renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false); renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);
  // the forms' baker's environment (design/evolutions/bake.js: "the shop's lights", for reflections), with the lava's warm light under it
  const es = new T.Scene(); es.background = new T.Color(0x020203);
  es.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: 0x0a0c10, side: T.BackSide })));
  const soft = (w, h, x, y, z, c, ry, rx) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, 0); es.add(m); };
  soft(3, 4, 9, 2, 2, 0x8a9bb0, -PI / 2); soft(2, 4, -9, 2, -3, 0x3c5478, PI / 2); soft(6, 1.2, 0, 2.5, 9, 0x5a6678, PI);
  const ICE = P.world === 'ice';   // (the ice world: cold light everywhere; the fire world's lava below is the Mage sample's)
  const CORE = P.world === 'core';   // (the core world: the reactor's teal light)
  const STORM = P.world === 'electric', GARDEN = P.world === 'blossom';   // (followers round 1: the storm's yellow light; the garden's pink)
  const VOID = P.world === 'flux', SWAMP = P.world === 'toxic', SLATE = P.world === 'rock', DEEP = P.world === 'water', STEEL = P.world === 'metal';   // (followers round 2: the void's violet; the swamp's green)
  soft(14, 6, 0, -6, 3, DEEP ? 0x0a3a6a : SLATE ? 0x1c1a1c : SWAMP ? 0x1a5a10 : VOID ? 0x2a0a5a : STORM ? 0x4a4010 : GARDEN ? 0x5a1a3a : CORE ? 0x0a5a4a : ICE ? 0x1a4a70 : 0x8a2a08, 0, PI / 2); if (STEEL) { es.children[es.children.length - 1].material.color.set(0x26344e); soft(10, 1.6, 0, 7, 1, 0xdfeaff, 0, PI / 2); }   // (followers round 13: the foundry's cold light, a strip of it overhead)
  const env = new T.PMREMGenerator(renderer).fromScene(es, 0.03).texture;
  EL = { color: P.color }; setElementColour(P.color); M.crystal.color.multiplyScalar(0.5); M.crystal.emissive.multiplyScalar(0.8);   // (as the forms' baker sets a numbered form's crystal)
  const scene = new T.Scene(); scene.environment = env;
  const Lt = Object.assign(ICE ? { hemi: [0x8aa8d0, 0x061426, 0.45], key: [0xe8f4ff, 1.1], rim: 2.6, back: 1.4, low: [0x9fe8ff, 6, -0.6, 0.3, 3.0] } : { hemi: [0x8a6a60, 0x1a0602, 0.35], key: [0xffe6d0, 0.8], rim: 2.2, back: 1.2, low: [0xff5a14, 12, -2.4, 0.4, 3.2] }, P.lights || {});
  scene.add(new T.HemisphereLight(Lt.hemi[0], Lt.hemi[1], Lt.hemi[2]));
  const key = new T.DirectionalLight(Lt.key[0], Lt.key[1]); key.position.set(3, 6, 4); scene.add(key);
  const rim = new T.DirectionalLight(new T.Color(P.rim), Lt.rim); rim.position.set(-5, 1.6, -1); scene.add(rim);
  const back = new T.DirectionalLight(new T.Color(P.rim), Lt.back); back.position.set(3, 1, -5); scene.add(back);
  const lava = new T.PointLight(Lt.low[0], Lt.low[1], 10, 2); lava.position.set(Lt.low[2], Lt.low[3], Lt.low[4]); scene.add(lava);   // the fire sample: the eruption in front of it, lighting it from below; the ice sample: the impact's cold flash in front of its mouth
  const B = FORMS2[P.form].build(); scene.add(B.g); B.g.rotation.y = P.yaw;
  // (its glow sprites are kept: the diamond's blaze is the model's own; the game's sheets leave them to the game, design/evolutions/bake.js)
  if (P.lift) B.lift = P.lift;   // (AMBERLASH's tongue raised: design/evolutions/forms46.js, 0 everywhere else)
  B.update(P.pose.t, P.pose.act, P.pose.v);
  if (P.stoneDark) {   // ITS BASALT DARKENED AS THE FORMS' BAKER DARKENS IT (the Quillstone's round 2; design/evolutions/forms15.js _basaltGem: that baker's studio light is brighter than the game's 3D view, so
    // the stone is darkened there, x0.3, "Dark body"; this baker's light is the same studio's with the lava under it, and it does not set window.__bake, so its stone came out the colour of cork):
    // the stone's one material (rough, matte, its grain painted on: its rock, its underside and its two front spikes share it) darkened by P.stoneDark; this render only, the model unchanged
    const seen = new Set(); B.g.traverse(m => { const mt = m.isMesh && m.material; if (!mt || seen.has(mt) || !mt.map || mt.roughness !== 0.96 || mt.metalness !== 0) return; seen.add(mt); mt.color.multiplyScalar(P.stoneDark); });
  }
  if (P.pudding || P.fold) {   // THE CARD-ONLY PUDDING BODY AND FOLD (the owner, 2026-11-17, of the Hammer Slug card: "He needs to have a pudding like body, and he needs to fold upwards"; "Only on the card":
    // the game's model is not changed, only this render of it). His body and his head (the wide lobe at its front: his own head, soft like the rest of him, not a hammer) turn to one
    // glossy, soft, plump jelly in his colours (the teal glow of his tiles over his deep blue, the blue of his sole underneath); his hex tiles, sole and keel are smoothed away into it;
    // his back spikes and eye-stalks stay as they are. Then the body FOLDS UP at its middle: everything ahead of the bend point curls up along an arc (the front half lifting, as a
    // slug rears), the back half staying on the floor; the spikes and his head ride the curl, turned with it.
    // (P.fold, round 3: the owner, "Forget about the pudding body": the FOLD alone, on his own look (his tiles, colours and spikes as the game's model has them); only his head is
    // lit matte, as living flesh, never a dark metal slab: "He looks fine other than that one picture where you gave him a iron hammer head")
    const JELLY = !!P.pudding, Q = P.pudding || P.fold, PL = JELLY ? Q.plump * 1.15 : 1, bb = B.g.children[0], tube = bb.children[0];
    const jelly = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, emissive: new T.Color(Q.glow), emissiveIntensity: Q.glowK, reflectivity: 0.6 }); jelly.envMapIntensity = 0.7;
    const tint = (geo, toB) => { const pa = geo.attributes.position, na = geo.attributes.normal, col = new Float32Array(pa.count * 3), top = new T.Color(Q.top), low = new T.Color(Q.low), c = new T.Color(), n = new T.Vector3();
      for (let i = 0; i < pa.count; i++) { n.set(na.getX(i), na.getY(i), na.getZ(i)); if (toB) n.applyMatrix3(toB).normalize(); const k = Math.max(0, Math.min(1, 0.5 + 0.8 * n.y)); c.copy(low).lerp(top, k).convertSRGBToLinear(); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      geo.setAttribute('color', new T.BufferAttribute(col, 3)); };
    const head = bb.children.find(c => c.isGroup && c.children.some(k => k.isMesh && k.geometry.type === 'BufferGeometry'));
    let keel = null;
    if (JELLY) {
    // the soft body: plumper, its skin rippled a little (a set pudding's wobble)
    tube.scale.x *= Q.plump; tube.scale.y *= Q.plump * 1.15; tube.updateMatrix();
    { const geo = tube.geometry; geo.computeVertexNormals(); const pa = geo.attributes.position, na = geo.attributes.normal;
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), w = Q.wobble * (Math.sin(z * 9 + x * 4) * 0.6 + Math.sin(z * 4.3 - y * 6 + 1) * 0.4); pa.setXYZ(i, x + na.getX(i) * w, y + na.getY(i) * w, z + na.getZ(i) * w); } }
    // his head: the same jelly, thicker (a soft lobe, not a flat bar)
    if (head) { head.scale.y *= Q.headThick; head.traverse(m => { if (m.isMesh && m.geometry.type === 'BufferGeometry') { m.geometry = m.geometry.clone(); m.geometry.computeVertexNormals(); tint(m.geometry); m.material = jelly; }
      else if (m.isMesh) m.scale.y /= Q.headThick; }); }   // (the round beads at its two ends stay his: glossy black, like eyes, and round)
    bb.children.forEach(c => { if (c.isGroup && c.children.length === 1 && c.children[0].isMesh && c.children[0].geometry.type === 'CylinderGeometry') c.visible = false; });   // (the hex tiles: smoothed away)
    bb.children.forEach(c => { if (c.isMesh && (c.geometry.type === 'CylinderGeometry' || c.geometry.type === 'BoxGeometry')) c.visible = false; });   // (the sole and the keel: inside the jelly now)
    tube.material = jelly;
    } else {
      // his head as living flesh: its own shape, in a deep navy lifted from the near-black of the model's head and matte (no sheen, no reflections), so it lights like a creature's
      // head, not a dark slab of metal; the round beads at its ends stay glossy black (they read as eyes)
      if (head) head.traverse(m => { if (m.isMesh && m.geometry.type === 'BufferGeometry') { const fm = new T.MeshStandardMaterial({ color: new T.Color(Q.headColour), emissive: new T.Color(Q.headGlow || 0), roughness: 0.95, metalness: 0, side: T.DoubleSide }); fm.envMapIntensity = 0; m.material = fm; } });
      // his sole (a flat disc under him) kept under the back half only: the folded-up front's underside is his body's own belly
      const foot = bb.children.find(c => c.isMesh && c.geometry.type === 'CylinderGeometry'); if (foot) { const back = foot.position.z - foot.scale.z, half = (Q.z0 - back) / 2; foot.position.z = back + half; foot.scale.z = half; }
      // his keel (a thin ridge down his back), cut finer along its length so it can bend with him
      keel = bb.children.find(c => c.isMesh && c.geometry.type === 'BoxGeometry'); if (keel) { const pr0 = keel.geometry.parameters; keel.geometry = new T.BoxGeometry(pr0.width, pr0.height, pr0.depth, 1, 1, 40); }
    }
    // THE FOLD: a bend of constant curvature starting at z0 (in the body's own space: +z is his front), turning up to Q.fold radians, then straight on
    const z0 = Q.z0, kc = Q.fold / Q.arc, rho = 1 / kc, sMax = Q.arc;
    const yp = Q.yp || 0;   // (the bend's middle line, about the body's own middle height: rho must be more than any point's distance from it, or the top would fold through itself)
    const bend = (y, z) => { const sA = z - z0; if (sA <= 0) return [y, z, 0]; const d = y - yp, s2 = Math.min(sA, sMax), th = kc * s2, ez = z0 + (rho - d) * Math.sin(th), ey = yp + rho - (rho - d) * Math.cos(th), rest = sA - s2;
      return [ey + Math.sin(th) * rest, ez + Math.cos(th) * rest, th]; };
    // his head set on the front end of his body (in the model it hangs low at the front, at the sole's height: on a body folded up it would end up on the belly side of the fold)
    if (head) { let zm = -9; const pa0 = tube.geometry.attributes.position; tube.updateMatrix(); const v0 = new T.Vector3(); for (let i = 0; i < pa0.count; i++) { v0.set(pa0.getX(i), pa0.getY(i), pa0.getZ(i)).applyMatrix4(tube.matrix); zm = Math.max(zm, v0.z); }
      head.position.set(0, (Q.yp || 0) / PL, zm - (Q.headIn || 0.12)); if (Q.headTurn) head.rotateY(Q.headTurn); }   // (headTurn, round 3: his head turned on his neck toward the camera, so its width shows, not its end)
    for (const msh of [tube].concat(keel ? [keel] : [])) { const tube = msh; tube.updateMatrix(); const geo = tube.geometry, pa = geo.attributes.position, Mt = tube.matrix, Mi = new T.Matrix4().copy(Mt).invert(), v = new T.Vector3();
      for (let i = 0; i < pa.count; i++) { v.set(pa.getX(i), pa.getY(i), pa.getZ(i)).applyMatrix4(Mt); const [y2, z2] = bend(v.y, v.z); v.y = y2; v.z = z2; v.applyMatrix4(Mi); pa.setXYZ(i, v.x, v.y, v.z); }
      pa.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); if (JELLY) tint(geo, new T.Matrix3().getNormalMatrix(Mt)); tube.frustumCulled = false; }
    bb.children.forEach(c => { if (c === tube || c === keel || !c.visible || (c.isLight && JELLY) || (!JELLY && c.isMesh && c.geometry.type === 'CylinderGeometry')) return; c.position.y *= PL; const [y2, z2, th] = bend(c.position.y, c.position.z); c.position.y = y2; c.position.z = z2;   // (sat on the plumper body, then carried by the fold)
      if (c.isLight) return;   // (round 3: his own glow light carried inside the fold with him, as in the model it sits inside his body; round 2 left it where it was)
      c.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -(c === head ? Math.max(0, th - (Q.headTip || 0)) : th))); });   // (his head tipped forward again off the top of the fold, looking out)
  }
  if (P.ink) {   // A BLACK OUTLINE round every part of it (the Stonepetal's round 3; the owner, 2026-12-25: "it should have that border, that black outline"): each part's shape again, black, a little fatter, seen from inside
    const parts = []; B.g.traverse(m => { if (m.isMesh && m.geometry.attributes.normal && !(m.material && m.material.isMeshBasicMaterial)) parts.push(m); });
    for (const m of parts) { const geo = m.geometry.clone(), q = geo.attributes.position, n = geo.attributes.normal; let k = P.ink; const sc = new T.Vector3(); m.updateWorldMatrix(true, false); m.getWorldScale(sc); k /= Math.max(0.001, (Math.abs(sc.x) + Math.abs(sc.y) + Math.abs(sc.z)) / 3); for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + n.getX(i) * k, q.getY(i) + n.getY(i) * k, q.getZ(i) + n.getZ(i) * k); m.add(new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x0b0609, side: T.BackSide, toneMapped: false }))); }
  }
  if (P.raise) {   // RAISING ITS FRONT LEGS (followers round 1, the Stonepetal: "while they raise their claws or whatever they have"; it has stake legs, no claws): this render only, the game's
    // model is not changed. Each front leg (the meshes hung straight on the model's scaled group, forward of its middle: its short segment, its knee and its stake) is raised as an
    // arm: the segment turned up about its hip (seg degrees), then the stake turned about its knee (stake degrees), up and out, and tipped forward (fwd degrees), its point held high.
    const Q = P.raise, bb = B.g.children[0], v = new T.Vector3(), PIo = PI / 180;
    const about = (p, M) => new T.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(M).multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
    const meshes = bb.children.filter(m => m.isMesh), mid = m => { if (m.geometry.type === 'SphereGeometry') return m.position.clone(); const pa = m.geometry.attributes.position, c = new T.Vector3(); for (let i = 0; i < pa.count; i++) c.add(v.fromBufferAttribute(pa, i)); return c.divideScalar(pa.count); };
    const move = (m, M) => { if (m.geometry.type === 'SphereGeometry') { m.position.applyMatrix4(M); return; } const pa = m.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(M); pa.setXYZ(i, v.x, v.y, v.z); }
      pa.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.frustumCulled = false; };
    [-1, 1].forEach(s => { const mine = meshes.filter(m => { const c = mid(m); return c.z > (Q.minZ || 0) && Math.sign(c.x) === s; });
      const segM = mine.find(m => m.geometry.type !== 'SphereGeometry' && m.geometry.attributes.position.count <= 60), knee = mine.find(m => m.geometry.type === 'SphereGeometry'), stake = mine.find(m => m !== segM && m !== knee);
      if (!segM || !knee || !stake) return;
      const pa0 = segM.geometry.attributes.position, hip = new T.Vector3(); for (let i = 0; i < 10; i++) hip.add(v.fromBufferAttribute(pa0, i)); hip.divideScalar(10);
      const M1 = about(hip, new T.Matrix4().makeRotationZ(s * Q.seg * PIo)); [segM, knee, stake].forEach(m => move(m, M1));
      const M2 = about(knee.position.clone(), new T.Matrix4().makeRotationX(-Q.fwd * PIo).multiply(new T.Matrix4().makeRotationZ(s * (Q.stake - Q.seg) * PIo))); move(stake, M2); });
    if (Q.lighten) { const lm = new Map(); meshes.forEach(m => { if (!lm.has(m.material)) { const c = m.material.clone(); if (c.emissive) c.emissive.add(new T.Color(Q.lighten)); lm.set(m.material, c); } m.material = lm.get(m.material); }); }   // (round 2: all four legs lifted a touch against the dark plum, a faint glow of their own; their own copy of the material, the body untouched)
  }
  if (P.lightenDark) { const lm = new Map(); B.g.traverse(m => { if (!m.isMesh || !m.material || !m.material.color || m.material.transparent) return; const c = m.material.color; if (c.r + c.g + c.b > 0.15) return;
    if (!lm.has(m.material)) { const k = m.material.clone(); if (k.emissive) k.emissive.add(new T.Color(P.lightenDark)); lm.set(m.material, k); } m.material = lm.get(m.material); }); }   // (followers round 3, the Rift Mimic: its near-black shards lit a touch from within against the void; their own copy of the material, this render only)
  if (P.spikes) {   // RAISING ITS SIDE SPIKES (followers round 4, the Goo Proxy: it has no claws or legs, only the four spikes out at its ring's quarters): this render only, the game's model is not changed.
    // Each spike hangs on its own group (tilted down by its model's o.tilt), on a group turned to its quarter; the two at the sides (odd quarters) are turned up at their root by P.spikes.up radians.
    B.g.traverse(m => { if (!m.isGroup || !m.parent || !m.children.some(k => k.isMesh && k.geometry.type === 'ConeGeometry')) return; const k = Math.round(m.parent.rotation.y / (PI / 2));
      if (Math.abs(m.parent.rotation.y - k * PI / 2) < 1e-6 && k % 2 === 1) m.rotation.x -= P.spikes.up; }); }
  if (P.legs) {   // RAISING ITS FRONT LEGS AT THE SHOULDER (followers round 5, the Blight Spider: "while they raise their claws or whatever they have"; the owner on the Stonepetal, 2026-11-17: "he should only be
    // moving his shoulder ... Upper arm, and he has his forearm still angled towards the ground"): this render only, the game's model is not changed. Its six legs are each a thigh (a box from hip to knee), a knee
    // and a shin (a spike from knee to foot), hung on the model's scaled group in the order the model makes them; the front pair (P.legs.k) is re-laid: each thigh turned up at its hip along P.legs.thigh
    // (its length kept), its shin from the new knee along P.legs.shin, still angled down (its length kept). x is mirrored for the left leg.
    const Q = P.legs, bb = B.g.children[0], kids = bb.children.filter(m => m.isMesh);
    const thighs = kids.filter(m => m.geometry.type === 'BoxGeometry' && m.geometry.parameters.height === 1), shins = kids.filter(m => m.geometry.type === 'ConeGeometry' && m.geometry.parameters.radialSegments === 4), knees = kids.filter(m => m.geometry.type === 'IcosahedronGeometry');
    const upv = new T.Vector3(0, 1, 0), lay = (m, a, b, base) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(base ? a : a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(upv, d.divideScalar(L)); m.scale.set(1, L, 1); };
    if (thighs.length === 6 && shins.length === 6 && knees.length === 6) Q.k.forEach(k => { const th = thighs[k], sh = shins[k], kn = knees[k], knee = sh.position.clone(), hip = th.position.clone().multiplyScalar(2).sub(knee), sx = Math.sign(knee.x) || 1;
      const foot = knee.clone().add(new T.Vector3(0, 1, 0).applyQuaternion(sh.quaternion).multiplyScalar(sh.scale.y)), tl = knee.distanceTo(hip), sl = foot.distanceTo(knee);
      const k2 = hip.clone().add(new T.Vector3(sx * Q.thigh[0], Q.thigh[1], Q.thigh[2]).normalize().multiplyScalar(tl)), f2 = k2.clone().add(new T.Vector3(sx * Q.shin[0], Q.shin[1], Q.shin[2]).normalize().multiplyScalar(sl));
      lay(th, hip, k2, false); kn.position.copy(k2); lay(sh, k2, f2, true); });
  }
  if (P.wings) {   // RAISING ITS WINGS (followers round 5, the Hover Shell: it has no claws or legs, only its two long manta wings out of its sides): this render only, the game's model is not changed.
    // Each wing is a group mirrored by its scale (x -1 for the left); both are turned up about the body's long axis at their root by P.wings.up radians, as a manta lifts its wings.
    B.g.traverse(m => { if (!m.isGroup || m.scale.x !== -1 || !m.parent) return; const twin = m.parent.children.find(k => k !== m && k.isGroup && k.scale.x === 1 && k.position.y === m.position.y && k.children.length === m.children.length);
      if (!twin) return; m.rotation.z = -P.wings.up; twin.rotation.z = P.wings.up; }); }
  // BLADE ROLL: THE HAMMER SLUG ROLLED UP (followers round 6; the owner, 2026-11-18: "We want spikes roll", a picture "showing him rolling with his spikes out"). This render only: the game's
  // model is not changed and nothing is added to him. His own body (forms20.js _slugReal: a tube of 30 rings of 18 sides, his hex tiles, his back's spikes, his head) is curled up as a pill bug
  // curls: his back, with its spikes, on the outside all the way round (every ring of him set so that his back lies on one circle, P.curl.R, the rim he rolls on; +z, his front, is the way he
  // rolls), his belly inside (his sole, the flat disc under him, is tucked into the curl: hidden), his tail wrapped round the outside, and his head end turning in under his tail (P.curl.dive) so
  // that his head sits in the middle of the curl, across the axle he rolls about: a round bead of its end, which reads as his eye, looks out of the middle of the ball on each side. His head is
  // lit matte, as living flesh (as his round 3: never a dark metal slab; the owner, 2026-11-17: "he does not have an actual iron hammer as his head"). His spikes are his own, flared as his
  // action pose flares them (pose.act); they are not moved along him, so his tail's stretch, which has none, has none here (P.curl.spin turns that stretch to the floor).
  let roll = null;
  if (P.curl) {
    const Q = P.curl, bb = B.g.children[0], tube = bb.children[0], v = new T.Vector3();
    const foot = bb.children.find(c => c.isMesh && c.geometry.type === 'CylinderGeometry'); if (foot) foot.visible = false;
    const keel = bb.children.find(c => c.isMesh && c.geometry.type === 'BoxGeometry'); if (keel) { const pr0 = keel.geometry.parameters; keel.geometry = new T.BoxGeometry(pr0.width, pr0.height, pr0.depth, 1, 1, 60); }   // (his keel, the thin ridge down his back: cut finer, so it bends with him)
    const head = bb.children.find(c => c.isGroup && c.children.some(k => k.isMesh && k.geometry.type === 'BufferGeometry'));
    if (head) head.traverse(m => { if (m.isMesh && m.geometry.type === 'BufferGeometry') { const fm = new T.MeshStandardMaterial({ color: new T.Color(Q.headColour), roughness: 0.95, metalness: 0, side: T.DoubleSide }); fm.envMapIntensity = 0; m.material = fm; } });
    // along him: each ring's place (z, tail to head) and how high his back is there
    tube.updateMatrix(); const pa0 = tube.geometry.attributes.position, S = 18, N = pa0.count / S, rz = [], rt = [];
    for (let i = 0; i < N; i++) { let z = 0, top = -9; for (let j = 0; j < S; j++) { v.fromBufferAttribute(pa0, i * S + j).applyMatrix4(tube.matrix); z += v.z / S; top = Math.max(top, v.y); } rz.push(z); rt.push(top); }
    const zT = rz[0], len = rz[N - 1] - zT, topAt = z => { const f = Math.max(0, Math.min(N - 1.001, (z - zT) / len * (N - 1))), i = Math.floor(f), k = f - i; return rt[i] * (1 - k) + rt[i + 1] * k; };
    // THE CURL: a point of him (y up, z along him) goes to the wheel's plane, [up, forward] from its middle: turned round it by how far along him it is (P.curl.turn radians from tail to head, the
    // part P.curl.mid along him at the top), as far from the middle as it is below his back (his back on the rim, R); past P.curl.dive[0] along him, sinking in toward the middle (his head end)
    const curl = (y, z) => { const u = (z - zT) / len, ph = (u - Q.mid) * Q.turn, dv = Q.dive[1] * Math.pow(Math.max(0, Math.min(1, (u - Q.dive[0]) / (1 - Q.dive[0]))), Q.dive[2]), rr = Math.max(0.02, Q.R + y - topAt(z) - dv); return [rr * Math.cos(ph), rr * Math.sin(ph), ph]; };
    for (const msh of [tube].concat(keel ? [keel] : [])) { msh.updateMatrix(); const pa = msh.geometry.attributes.position, Mt = msh.matrix, Mi = new T.Matrix4().copy(Mt).invert();
      for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(Mt); const [y2, z2] = curl(v.y, v.z); v.y = y2; v.z = z2; v.applyMatrix4(Mi); pa.setXYZ(i, v.x, v.y, v.z); }
      pa.needsUpdate = true; msh.geometry.computeVertexNormals(); msh.geometry.computeBoundingSphere(); msh.frustumCulled = false; }
    // his tiles, his spikes and the horn on his head ride the curl, each turned with it; his head lies across the middle, its beads on the axle, turned about it a little (P.curl.headRot) so
    // its broad top shows over the near bead, as a brow over an eye; his own light (the model's, his element's colour) is set beside him on the camera's side (P.curl.lamp), to light his tiles
    const wheel = new T.Group(), ax = new T.Vector3(1, 0, 0);
    bb.children.slice().forEach(c => { if (c.isLight) { if (Q.lamp) c.position.set(...Q.lamp); return; }
      if (c === head) { const bob = c.children.find(k => k.isMesh && k.geometry.type === 'SphereGeometry'); c.rotation.set(Q.headRot || 0, 0, 0); c.position.set(0, 0, bob ? -bob.position.z : 0).applyAxisAngle(ax, Q.headRot || 0); }
      else if (c !== tube && c !== keel && c !== foot) { const [y2, z2, ph] = curl(c.position.y, c.position.z); c.position.y = y2; c.position.z = z2; c.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax, ph)); }
      wheel.add(c); });
    wheel.position.y = Q.cy; wheel.rotation.x = Q.spin; bb.add(wheel);   // (cy: the middle's height, so the rim rests on the floor; spin: how far round he has turned)
    if (Q.at) B.g.position.set(Q.at[0], 0, Q.at[1]);   // (where he is on the floor, inside the ring)
    roll = { wheel, hubY: Q.cy * bb.scale.y };
  }
  if (P.kin && B.kin) B.kin.forEach((k, i) => { const q = P.kin[i]; if (!q) return; k.position.set(q[0], 0.48 + q[1], q[2]); k.scale.setScalar(q[3]); k.rotation.set(0, q[4], 0); });   // (the GOO PROXY's little ones raised: this render only)
  if (P.rear) { B.g.rotation.order = 'YXZ'; B.g.rotation.x = -P.rear; B.g.position.y = P.lift || 0; }   // (a Technician rearing its front up: the whole model tipped back about its middle, its tail sunk into the floor)
  if (P.at) { B.g.position.x = P.at[0]; if (P.at[1]) B.g.position.y = P.at[1]; B.g.position.z = P.at[2]; }   // (followers round 11: where it is in the ring, its attack beside it)
  const moveG = P.move ? MOVE_3D(P) : null; if (moveG) scene.add(moveG);
  // ROTTEN DECOY'S BLACK PIECES (followers round 5, the Rotshard): the decoy, the game's own black Rotshard (design/effects/bake_fx.js rotdecoy, approved in the game 2026-11-09: "Approve the black decoy"):
  // the Rotshard's own model (No. 101) all in its old shell's glassy black, its pool tar-black, its glows, washes and light off, only its shell shard's hairline green crack kept; rising out of the floor
  // where it is set (P.decoy: its place in the follower's own space, how far it is still sunk, its turn). And the second black crystal breaking free of the Rotshard's pool (its own model's split).
  // Both are drawn in a layer of their own, never inside the follower's green glow (the owner, 2026-11-09: "I don't like the green aura"), lit by a neutral light at their edges, not green.
  const blackG = new T.Group(), blackParts = [];
  if (P.decoy) { const Q = P.decoy, glass = new T.MeshPhysicalMaterial({ color: 0x060607, metalness: 0.35, roughness: 0.32, clearcoat: 1.0, clearcoatRoughness: 0.06, flatShading: true }); glass.envMapIntensity = 1.7;
    const tar = new T.MeshPhysicalMaterial({ color: 0x030303, metalness: 0.05, roughness: 0.75, clearcoat: 0.25, clearcoatRoughness: 0.35 }); tar.envMapIntensity = 0.35;
    const D = FORMS2[Q.form].build(); D.update(P.pose.t, 0); D.g.traverse(o => { if (o.isSprite || o.isLight) { o.visible = false; if (o.isLight) o.intensity = 0; return; } if (!o.isMesh) return; const m = o.material;
      if (m === M.glow) return; if (m.transparent || m.blending === T.AdditiveBlending) { o.visible = false; return; } o.material = (m === M.slurry || m === M.rotDk) ? tar : glass; });
    const c = Math.cos(P.yaw), s = Math.sin(P.yaw); D.g.position.set(Q.at[0] * c + Q.at[1] * s, -Q.sink, -Q.at[0] * s + Q.at[1] * c); D.g.rotation.y = Q.yaw; blackG.add(D.g); scene.add(blackG); }
  if (P.decoy && P.decoy.split) { const bb = B.g.children[0], sp = bb.children.find(c => c.isGroup && c.visible && c.children.length === 2 && c.children.every(k => k.isGroup));   // (its split: two crossed plates of the old black shell)
    if (sp) { sp.traverse(k => { if (k.isMesh) k.material = k.material.clone(); }); blackParts.push(sp); } }   // (its own copy of the shell's black: the follower can be drawn depth-only while it is drawn)
  // THE RING OF CRYSTALS (a Technician card, the owner, 2026-11-17: "surrounded by a very intact ring of crystals"): the game's own crystal (hexCrystal: a six-sided prism with
  // pointed ends, the element's colour, its edges white) set all round the follower on the floor, every one whole; tall at the back and sides, short at the front so the follower shows over them.
  const ringG = new T.Group(), ringTips = []; if (P.ring) { const Q = P.ring, cdir = Math.atan2(P.cam.pos[0], P.cam.pos[2]) + (Q.turn || 0);   // (turn: the whole ring turned, PHASE FIELD's)
   
    for (let i = 0; i < Q.n; i++) { const a = (i + 0.5) / Q.n * 2 * PI + cdir, f = 0.5 + 0.5 * Math.cos(a - cdir), cr = Q.r * (0.97 + 0.06 * R());   // (f: 1 in front, toward the camera, 0 behind)
      const put = (h, r, da, lean, dr) => { const c = hexCrystal(r, h, r * 1.8); const aa = a + da, x = Math.sin(aa) * (cr + dr), z = Math.cos(aa) * (cr + dr); c.position.set(x, h * 0.42, z);
        c.rotation.order = 'YXZ'; c.rotation.y = aa; c.rotation.x = lean; c.rotation.z = (R() - 0.5) * 0.12; ringG.add(c); ringTips.push([x + Math.sin(aa) * Math.sin(lean) * (h * 0.5 + r * 1.8), h * 0.42 + Math.cos(lean) * (h * 0.5 + r * 1.8), z + Math.cos(aa) * Math.sin(lean) * (h * 0.5 + r * 1.8)]); };
      const h = Q.h[1] - (Q.h[1] - Q.h[0]) * Math.pow(f, 0.7) * (0.85 + 0.3 * R());
      put(h, Q.w * (0.9 + 0.2 * R()), 0, 0.12 + R() * 0.12, 0);   // the main crystal of this place in the ring, leaning a little outward
      put(h * (0.45 + 0.2 * R()), Q.w * 0.6, (R() < 0.5 ? -1 : 1) * 0.09, 0.35 + R() * 0.2, 0.08);   // and a smaller one at its foot, leaning further
    } scene.add(ringG);
    const cm = M.crystal.clone(), em = new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }); ringG.traverse(m => { if (m.isLineSegments) m.material = em; else if (m.isMesh) m.material = cm; }); }   // (its own materials, so the follower can be drawn depth-only over it)
  if (P.ring && P.ring.dim) ringG.traverse(m => { if (m.isMesh && !m.material.userData.dimmed) { m.material.userData.dimmed = true; m.material.color.multiplyScalar(P.ring.dim[0]); m.material.emissive.multiplyScalar(P.ring.dim[1]); } });   // (followers round 1: a light element colour, bloom's pink, whites out the crystals; dimmed once, they share one material)
  // MAELSTROM'S SWIRL (followers round 2, the Voidstar; js/elements.js "maelstrom": three spiral arms of crystals turning, crystals thrown out all round on arcs, a dark crystal at its middle):
  // the game's diamond crystals (a four-sided bipyramid, flat-shaded, white edges) in flux's violets, in 3-D, set after the camera (their place is found through it). Built only for P.swirl.
  const swirlG = new T.Group(), nearG = new T.Group(); let swirlC = null;
  const gemOf = (sz, col, emi) => { const geo = new T.OctahedronGeometry(1, 0); geo.scale(sz * 0.55, sz, sz * 0.55); const m = new T.Mesh(geo, new T.MeshPhysicalMaterial({ color: col, emissive: emi, roughness: 0.3, metalness: 0, clearcoat: 0.4, flatShading: true })); m.material.envMapIntensity = 0.5;
    m.add(new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({ color: 0xf1e3ff, transparent: true, opacity: 0.55 }))); return m; };
  // THE FLOOR: dark lava crust split by glowing cracks, far into the haze (so the tilted horizon is a real one), and the hot glow under the follower
  const ft = cv(1024, 1024), fg = ft.getContext('2d'), fe = cv(1024, 1024), fge = fe.getContext('2d');
  const crack = (g, pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  if (CORE) {   // THE CORE FLOOR: dark teal plates in a hex lattice (the reactor's), their seams faintly lit
    fg.fillStyle = '#06201c'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 300; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 40; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '14,52,46' : '2,12,10') + ',' + (0.25 + R() * 0.35) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    const s6 = 64, h6 = s6 * Math.sqrt(3) / 2; for (let row = -1; row * h6 * 2 < 1100; row++) for (let col = -1; col * s6 * 1.5 < 1100; col++) { const x = col * s6 * 1.5, y = row * h6 * 2 + (col % 2 ? h6 : 0), pts = []; for (let k = 0; k <= 6; k++) pts.push([x + Math.cos(k / 6 * 2 * PI) * s6 * 0.97, y + Math.sin(k / 6 * 2 * PI) * s6 * 0.97]);
      crack(fg, pts, 4, '#020a08'); crack(fge, pts, 1.5, 'rgba(25,230,193,' + (0.12 + 0.18 * R()) + ')'); }
  } else if (STORM) {   // THE STORM FLOOR: dark wet slate under the storm clouds, scorched lines where the lightning ran catching a faint yellow light
    fg.fillStyle = '#100e1a'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 420; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '42,38,64' : '6,5,12') + ',' + (0.25 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k < 26; k++) { let x = R() * 1024, y = R() * 1024, a = R() * 2 * PI; const pts = [[x, y]]; for (let j = 0; j < 10; j++) { a += (R() - 0.5) * 1.9; x += Math.cos(a) * 26; y += Math.sin(a) * 26; pts.push([x, y]); }
      const w = 1 + R() * 2.5; crack(fg, pts, w + 3, '#050409'); crack(fge, pts, w + 6, 'rgba(255,220,40,0.12)'); crack(fge, pts, w, 'rgba(255,230,90,0.45)'); }
  } else if (VOID) {   // THE VOID FLOOR: near-black violet glass, a warped grid faintly lit (the flux energy card's own grid, under the stars)
    fg.fillStyle = '#0c0618'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 360; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '40,20,72' : '4,2,10') + ',' + (0.25 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k <= 8; k++) { const q = k * 128; crack(fge, [[q, 0], [q + 20, 512], [q, 1024]], 2, 'rgba(180,120,255,0.3)'); crack(fge, [[0, q], [512, q - 20], [1024, q]], 2, 'rgba(180,120,255,0.3)'); }
    for (let k = 0; k < 40; k++) { const x = R() * 1024, y = R() * 1024; fge.fillStyle = 'rgba(220,190,255,' + (0.3 + R() * 0.5) + ')'; fge.beginPath(); fge.arc(x, y, 1 + R() * 2, 0, 2 * PI); fge.fill(); }
  } else if (SWAMP) {   // THE SWAMP FLOOR: black-green mud, pools of toxic ooze glowing green, rings of scum round them (the toxic energy card's swamp)
    fg.fillStyle = '#0a160a'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 420; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '28,52,24' : '3,8,3') + ',' + (0.25 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k < 26; k++) { const x = R() * 1024, y = R() * 1024, r = 14 + R() * 50, sq = 0.5 + R() * 0.5;
      for (const [G2, c] of [[fg, '#0e3a0c'], [fge, 'rgba(102,255,102,' + (0.14 + R() * 0.16) + ')']]) { G2.fillStyle = c; G2.beginPath(); G2.ellipse(x, y, r, r * sq, R() * PI, 0, 2 * PI); G2.fill(); }
      fge.strokeStyle = 'rgba(160,255,120,0.35)'; fge.lineWidth = 2; fge.beginPath(); fge.ellipse(x, y, r * 1.08, r * sq * 1.08, 0, 0, 2 * PI); fge.stroke(); }
  } else if (GARDEN) {   // THE GARDEN FLOOR: dark plum earth and moss under the garden's light, fallen petals glowing faintly pink
    fg.fillStyle = '#1a0812'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 420; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '62,22,44' : '10,3,8') + ',' + (0.25 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k < 160; k++) { const x = R() * 1024, y = R() * 1024, s2 = 4 + R() * 7, a = R() * 2 * PI; for (const [G2, c] of [[fg, 'rgba(255,150,200,0.5)'], [fge, 'rgba(255,122,184,' + (0.12 + R() * 0.25) + ')']]) { G2.save(); G2.translate(x, y); G2.rotate(a); G2.fillStyle = c; G2.beginPath(); G2.ellipse(0, 0, s2, s2 * 0.55, 0, 0, 2 * PI); G2.fill(); G2.restore(); } }
  } else if (SLATE) {   // THE SLATE FLOOR (followers round 9): blue-grey slabs, dark seams, a few amber veins glowing in them (the rock energy card's cavern)
    fg.fillStyle = '#1b2129'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 420; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '66,78,92' : '10,13,18') + ',' + (0.2 + R() * 0.35) + ')'; fg.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * 2 * PI, q = r * (0.6 + 0.6 * R()); fg.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } fg.fill(); }
    for (let k = 0; k < 30; k++) { let x = R() * 1024, y = R() * 1024, a = R() * 2 * PI; const pts = [[x, y]]; for (let j = 0; j < 7; j++) { a += (R() - 0.5) * 1.5; x += Math.cos(a) * 34; y += Math.sin(a) * 34; pts.push([x, y]); }
      const w = 1 + R() * 2.5; crack(fg, pts, w + 3, '#07090d'); if (k % 3 === 0) { crack(fge, pts, w + 7, 'rgba(255,140,30,0.14)'); crack(fge, pts, w, 'rgba(255,183,74,0.6)'); } }
  } else if (STEEL) { METAL_FLOOR(fg, fge, R);   // (followers round 13: the foundry's steel plates, fx_metal.js)
  } else if (DEEP) {   // THE DEEP FLOOR (followers round 11): dark blue sand and stone far under water, the light from above wavering over it in a net (the water energy card's deep)
    fg.fillStyle = '#071a30'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 420; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 44; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '22,58,92' : '3,10,22') + ',' + (0.22 + R() * 0.35) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k < 60; k++) { const x = R() * 1024, y = R() * 1024, n = 6 + Math.floor(R() * 3), r = 26 + R() * 40, pts = []; for (let j = 0; j <= n; j++) { const a = (j % n) / n * 2 * PI, q = r * (0.75 + 0.35 * Math.abs(Math.sin(j % n * 2.3 + k))); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.7]); } crack(fge, pts, 6, 'rgba(70,150,230,0.07)'); crack(fge, pts, 1.6, 'rgba(130,200,255,0.2)'); }
  } else if (ICE) {   // THE ICE FLOOR: packed snow and blue ice, frost cracks catching a faint cold light, far into the haze
    fg.fillStyle = '#121f33'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 500; k++) { const x = R() * 1024, y = R() * 1024, r = 8 + R() * 46; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '70,100,140' : '14,30,52') + ',' + (0.25 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
    for (let k = 0; k < 30; k++) { let x = R() * 1024, y = R() * 1024, a = R() * 2 * PI; const pts = [[x, y]]; for (let j = 0; j < 8; j++) { a += (R() - 0.5) * 1.6; x += Math.cos(a) * 30; y += Math.sin(a) * 30; pts.push([x, y]); }
      const w = 1 + R() * 3; crack(fg, pts, w + 3, '#0a1626'); crack(fge, pts, w, 'rgba(120,200,255,0.35)'); }
  } else {
  fg.fillStyle = '#1a0805'; fg.fillRect(0, 0, 1024, 1024); fge.fillStyle = '#000'; fge.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 400; k++) { const x = R() * 1024, y = R() * 1024, r = 10 + R() * 40; fg.fillStyle = 'rgba(' + (R() < 0.5 ? '40,16,10' : '10,4,3') + ',' + (0.3 + R() * 0.4) + ')'; fg.beginPath(); fg.arc(x, y, r, 0, 2 * PI); fg.fill(); }
  for (let k = 0; k < 34; k++) { let x = R() * 1024, y = R() * 1024, a = R() * 2 * PI; const pts = [[x, y]]; for (let j = 0; j < 9; j++) { a += (R() - 0.5) * 1.3; x += Math.cos(a) * 34; y += Math.sin(a) * 34; pts.push([x, y]); }
    const w = 2 + R() * 5; crack(fg, pts, w + 4, '#080202'); crack(fge, pts, w + 10, 'rgba(255,60,10,0.25)'); crack(fge, pts, w, '#ff6a1a'); crack(fge, pts, w * 0.4, '#ffd27a'); }
  }
  const tx = t => { const x = new T.CanvasTexture(t); x.encoding = T.sRGBEncoding; x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(6, 6); x.anisotropy = 8; return x; };
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ map: tx(ft), emissiveMap: tx(fe), emissive: new T.Color(0xffffff), emissiveIntensity: 1.3, roughness: (ICE || STORM || VOID || SWAMP || DEEP) ? 0.55 : 0.85, metalness: 0.1 }));
  floor.rotation.x = -PI / 2; scene.add(floor);
  if (SLATE || STEEL || P.move) { floor.scale.setScalar(4); [floor.material.map, floor.material.emissiveMap].forEach(t => t.repeat.set(24, 24)); }   // (the slate floor runs on to the horizon, no edge in the haze)
  const pool = cv(256, 256), pg = pool.getContext('2d'); const pgr = pg.createRadialGradient(128, 128, 0, 128, 128, 128); if (ICE) { pgr.addColorStop(0, 'rgba(150,220,255,0.5)'); pgr.addColorStop(0.4, 'rgba(90,170,255,0.2)'); pgr.addColorStop(1, 'rgba(60,140,255,0)'); } else { pgr.addColorStop(0, 'rgba(255,120,40,0.9)'); pgr.addColorStop(0.4, 'rgba(255,60,10,0.4)'); pgr.addColorStop(1, 'rgba(255,40,0,0)'); } pg.fillStyle = pgr; pg.fillRect(0, 0, 256, 256);
  if (STORM || GARDEN || VOID || SWAMP || SLATE || DEEP || STEEL) { pg.clearRect(0, 0, 256, 256); const g2 = pg.createRadialGradient(128, 128, 0, 128, 128, 128); const cc = STEEL ? '125,165,235' : DEEP ? '79,168,255' : SLATE ? '255,183,74' : STORM ? '255,230,80' : VOID ? '170,100,255' : SWAMP ? '102,255,102' : '255,122,184'; g2.addColorStop(0, 'rgba(' + cc + ',0.45)'); g2.addColorStop(0.5, 'rgba(' + cc + ',0.14)'); g2.addColorStop(1, 'rgba(' + cc + ',0)'); pg.fillStyle = g2; pg.fillRect(0, 0, 256, 256); }
  if (CORE) { pg.clearRect(0, 0, 256, 256); const g2 = pg.createRadialGradient(128, 128, 0, 128, 128, 128); g2.addColorStop(0, 'rgba(60,240,205,0.45)'); g2.addColorStop(0.5, 'rgba(25,200,170,0.15)'); g2.addColorStop(1, 'rgba(25,200,170,0)'); pg.fillStyle = g2; pg.fillRect(0, 0, 256, 256); }
  const glowUnder = new T.Mesh(new T.PlaneGeometry(4.2, 4.2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(pool), transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  glowUnder.rotation.x = -PI / 2; glowUnder.position.y = 0.02; scene.add(glowUnder);
  const HAZE = STEEL ? '#182030' : DEEP ? '#08264a' : SLATE ? '#1a1f26' : SWAMP ? '#0a2a0a' : VOID ? '#14062a' : STORM ? '#1a1630' : GARDEN ? '#3a0a26' : CORE ? '#04261f' : ICE ? '#0c2a4a' : '#3c0b05'; scene.fog = new T.Fog(new T.Color(HAZE), 5, 26);
  const cam = new T.PerspectiveCamera(P.cam.fov, W / H, 0.05, 80);
  cam.position.set(...P.cam.pos); cam.lookAt(new T.Vector3(...P.cam.look)); cam.rotateZ(P.cam.roll); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  if (P.swirl) { const Q = P.swirl, COLS = [[0x3a1290, 0x14043a], [0x6a28d8, 0x22085a], [0x9a5cf0, 0x30106e]];   // (the game's three violets, deepened: under the scene's white key light the game's own whiten out)
    const ray = (nx, ny) => new T.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
    { const d = ray(Q.at[0], Q.at[1]), t = -cam.position.y / d.y; swirlC = cam.position.clone().addScaledVector(d, t); }
    for (let arm = 0; arm < Q.arms; arm++) for (let j = 0; j < Q.per; j++) {   // (the arms turning in it, growing outward)
      const an = arm * 2 * PI / Q.arms + j * 0.62, rd = Q.r * (0.12 + 0.13 * j), C = COLS[(arm + j) % 3], m = gemOf(Q.size * (0.7 + 0.12 * j), C[0], C[1]);
      m.position.set(swirlC.x + Math.cos(an) * rd, 0.12 + 0.05 * j, swirlC.z + Math.sin(an) * rd); m.rotation.set(0.5 + R() * 0.4, -an, an + 1.2); swirlG.add(m); }
    for (let i = 0; i < Q.thrown; i++) {   // (crystals thrown out all round, each on its arc: further out, higher, then falling)
      const an = i * 2.4 + R() * 0.6, u = 0.15 + 0.85 * R(), dist = Q.r * (0.3 + 1.6 * u), h = 0.15 + Math.sin(PI * Math.min(1, u * 1.1)) * 1.1, C = COLS[i % 3], m = gemOf(Q.size * (1.2 - 0.5 * u), C[0], C[1]);
      m.position.set(swirlC.x + Math.cos(an) * dist, h, swirlC.z + Math.sin(an) * dist); m.rotation.set(R() * PI, R() * PI, R() * PI); swirlG.add(m); }
    { const m = gemOf(Q.size * 1.6, 0x2a0f55, 0x12042a); m.position.set(swirlC.x, 0.18, swirlC.z); m.rotation.set(0, 0.4, 0); swirlG.add(m); }   // (its middle: the dark crystal)
    (Q.near || []).forEach(([nx, ny, d, sz, rot], i) => { const C = COLS[(i + 1) % 3], m = gemOf(sz, C[0], C[1]); m.position.copy(cam.position).addScaledVector(ray(nx, ny), d); m.rotation.set(rot, rot * 1.7, rot * 0.6); nearG.add(m); });
    swirlG.visible = nearG.visible = false; scene.add(swirlG); scene.add(nearG); }
  // ICICLE VOLLEY'S ICICLES (followers round 3, the Rimestar): the game's own icicle (design/effects/bake_fx.js 'icicle', approved 2026-11-09: a slender six-sided spike of pale blue ice, long-pointed
  // in front, a short faceted point behind, a little uneven, glossy flat-shaded facets, a cold glow from within), each set where a ray through the picture meets its distance, pointing on along
  // its way from the fan (where they left it) toward the lens. Built only for P.volley.
  const iceG = new T.Group(), iceNearG = new T.Group(), iceAxes = [];
  if (P.volley) { const Q = P.volley; B.g.updateMatrixWorld(true);
    const rel = Q.release ? new T.Vector3(...Q.release) : B.g.localToWorld(new T.Vector3(0, B.core, 0.4)); Q.release = [rel.x, rel.y, rel.z];
    const ray = (nx, ny) => new T.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
    const ice = new T.MeshStandardMaterial({ color: new T.Color(0x7cc8f2).convertSRGBToLinear(), emissive: new T.Color(0x1f6fc4).multiplyScalar(0.45), roughness: 0.3, metalness: 0.05, flatShading: true }); ice.envMapIntensity = 0.55;
    const icicle = (len, r, back, sd) => { const front = len - back, mk = (h, tip, sd2) => { const geo = new T.ConeGeometry(r, h, 6, 1), q = geo.attributes.position;
        for (let v = 0; v < q.count; v++) { const x = q.getX(v), y = q.getY(v), z = q.getZ(v), n = _hz(Math.round(x * 400) + sd2, Math.round(y * 400), Math.round(z * 400)); q.setXYZ(v, x * (0.8 + 0.4 * n), y, z * (0.8 + 0.4 * (1 - n))); }
        geo.translate(0, h / 2, 0); geo.computeVertexNormals(); const m = new T.Mesh(geo, ice); if (!tip) m.rotation.z = PI; return m; };
      const sp = new T.Group(); sp.add(mk(front, true, sd)); sp.add(mk(back, false, sd + 7)); return { sp, front, back }; };   // (its point along +y, its widest at the origin)
    const place = (grp, list, near) => list.forEach(([nx, ny, d, sc, roll, aim], i) => { const ic = icicle(0.95 * sc, 0.085 * sc, 0.15 * sc, 3 + i * 11 + (near ? 50 : 0)), pos = cam.position.clone().addScaledVector(ray(nx, ny), d);
      let dir = pos.clone().sub(rel).normalize(); if (aim && !Q.screen) dir.lerp(cam.position.clone().sub(pos).normalize(), aim).normalize();   // (along its way from the fan; aim: turned a little more toward the lens)
      if (Q.screen) { const e = cam.matrixWorld.elements, rx = new T.Vector3(e[0], e[1], e[2]), uy = new T.Vector3(e[4], e[5], e[6]), bz = new T.Vector3(e[8], e[9], e[10]), a = Q.screen[0] + (aim || 0);   // (screen: its way set on the picture (an angle, 0 to the right, up positive) and how far it comes at the lens; aim: its own turn in the fan)
        dir = rx.multiplyScalar(Math.cos(a)).add(uy.multiplyScalar(Math.sin(a))).add(bz.multiplyScalar(Q.screen[1])).normalize(); }
      if (Q.flat) { const fw = new T.Vector3(); cam.getWorldDirection(fw); dir.addScaledVector(fw, -dir.dot(fw) * Q.flat).normalize(); }   // (flat: turned more across the picture, so its long point shows, not its end)
      ic.sp.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); ic.sp.rotateY(roll || 0); ic.sp.position.copy(pos); grp.add(ic.sp);
      if (!near) iceAxes.push([pos.clone().addScaledVector(dir, ic.front), pos.clone().addScaledVector(dir, -ic.back), sc]); });
    place(iceG, Q.icicles, false); place(iceNearG, Q.near || [], true);
    iceG.visible = iceNearG.visible = false; scene.add(iceG); scene.add(iceNearG); }
  // RING OF STONES (followers round 9, CAPSTONE): blue-grey stones turning round it at one height; then the few at the lens ([x, y on the picture from -1 to 1, how far, size])
  const stoneG = new T.Group(), stoneNearG = new T.Group(), stoneAt = []; if (P.stones) { const Q = P.stones, mk = sz => { const geo = new T.IcosahedronGeometry(sz, 1).toNonIndexed(), q = geo.attributes.position, sd = R() * 50; const pl = []; for (let i = 0; i < 12; i++) pl.push([new T.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), sz * (0.7 + 0.22 * R())]);
      const v = new T.Vector3(); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); for (const [n, h] of pl) { const d = v.dot(n) - h; if (d > 0) v.addScaledVector(n, -d); } q.setXYZ(i, v.x * 1.15, v.y * 0.95, v.z); } geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: new T.Color([0x6d7a89, 0x566270, 0x8a96a4][Math.floor(R() * 3)]).convertSRGBToLinear(), roughness: 0.9, flatShading: true })); m.material.envMapIntensity = 0.5; m.rotation.set(R() * 6, R() * 6, R() * 6); return m; };
    for (let i = 0; i < Q.n; i++) { const a = (i + 0.35 * R()) / Q.n * 2 * PI, m = mk(Q.size * (0.7 + 0.75 * R())), rr = Q.r * (0.95 + 0.1 * R()); m.position.set(Math.sin(a) * rr, Q.y + (R() - 0.5) * 0.28, Math.cos(a) * rr); stoneG.add(m); stoneAt.push([m.position.x, m.position.y, m.position.z, a]); }
    (Q.near || []).forEach(([nx, ny, d, sz]) => { const m = mk(sz); m.position.copy(cam.position).addScaledVector(new T.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize(), d); stoneNearG.add(m); });
    stoneG.visible = stoneNearG.visible = false; scene.add(stoneG); scene.add(stoneNearG); }
  const WX = P.world === 'water' ? WATER_SCENE({ T, renderer, scene, P, R, B, ringG, cam, cv, floor, glowUnder, W, H }) : null;   // (followers round 11, the water line: its light, its sea bed and what its attacks are made of, fx_water.js)
  const grab = () => { renderer.render(scene, cam); const c = cv(); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, W, H); return c; };
  const MX = STEEL ? METAL_SCENE({ T, P, R, B, scene, cam }) : null;   // (followers round 13, the METAL line: the chain, the knives, the bug's pose, fx_metal.js)
  const EARTH = P.world === 'ground' ? GROUND_SCENE({ T, P, R, cv, W, H, B, scene, cam, renderer, floor, glowUnder, grab }) : null;   // (followers round 11, the GROUND line: the dry cracked plain and what each attack does to it, fx_ground.js)
  if (P.spread) B.g.scale.set(...P.spread);   // (followers round 14, GRAVITY SLAM: it spread flat, as the game's 3D view spreads it)
  const SX = P.broken || P.quills || P.eruption || P.slam || P.buds ? SECOND_SCENE({ T, P, R, W, H, B, scene, cam, floor, glowUnder, blade: typeof blade === 'function' ? blade : null }) : null;   // (followers round 14, the other second attacks: fx_second.js)
  B.g.visible = false; ringG.visible = false; blackG.visible = false; if (moveG) moveG.visible = false; const floorCv = grab();
  B.g.visible = true; if (moveG) moveG.visible = true; ringG.visible = true; glowUnder.visible = false;
  if (P.style === 'brawler' || P.style === 'tech') { floor.material.colorWrite = false; floor.renderOrder = -1; } else floor.visible = false;   // (a Brawler sits ON the floor, sunk into it: the floor hides what is under it (its cave's lower half) but is not drawn)
  if (SX) SX.under();
  if (EARTH) EARTH.under();   // (its broken ground hides what is behind it, but is drawn with the floor)
  let glowCv = null; if (P.decoy) {   // (the follower without its own black shell shard, for its glows: no green haze round black shell)
    const hid = []; B.g.traverse(m => { if (m.isMesh && m.material === M.black && m.parent && m.parent.visible) { hid.push(m.parent); } }); hid.forEach(q => { q.visible = false; }); blackParts.forEach(sp => { sp.visible = false; }); glowCv = grab(); hid.forEach(q => { q.visible = true; }); }
  blackParts.forEach(sp => { sp.visible = false; }); const model = grab(); blackParts.forEach(sp => { sp.visible = true; }); blackG.visible = true;   // (the follower alone: its black pieces are drawn in a layer of their own)
  let swirlCv = null, nearCv = null; if (P.swirl) {   // (the swirl where it shows: the follower drawn depth-only, hiding what is behind it; then the nearest crystals alone)
    const cw = []; B.g.traverse(m => { if (m.material) [].concat(m.material).forEach(x => { cw.push([x, x.colorWrite]); x.colorWrite = false; }); });
    swirlG.visible = true; swirlCv = grab(); swirlG.visible = false; B.g.visible = false; nearG.visible = true; nearCv = grab(); nearG.visible = false; B.g.visible = true; cw.forEach(([x, v]) => { x.colorWrite = v; }); }
  if (MX) MX.layers(grab);
  let stoneBack = null, stoneFront = null, stoneNear = null; if (P.stones) {   // (the stones behind it, those in front of it, those at the lens)
    const cd = new T.Vector3(cam.position.x, 0, cam.position.z).normalize(), behind = m => m.position.x * cd.x + m.position.z * cd.z < 0; B.g.visible = false; stoneG.visible = true;
    stoneG.children.forEach(m => { m.visible = behind(m); }); stoneBack = grab(); stoneG.children.forEach(m => { m.visible = !behind(m); }); stoneFront = grab(); stoneG.visible = false; stoneNearG.visible = true; stoneNear = grab(); stoneNearG.visible = false; B.g.visible = true; }
  let iceCv = null, iceNearCv = null; if (P.volley) { B.g.visible = false; iceG.visible = true; iceCv = grab(); iceG.visible = false; if ((P.volley.near || []).length) { iceNearG.visible = true; iceNearCv = grab(); iceNearG.visible = false; } B.g.visible = true; }   // (the icicles alone: they fly in front of it)
  let blackCv = null; if (P.decoy) {   // (the black pieces alone: the follower drawn depth-only, hiding what is behind it, the floor depth-only, hiding the decoy's sunk part; lit neutral at their edges)
    const cw = []; B.g.traverse(m => { if (m.material && !blackParts.some(sp => { let q = m; while (q) { if (q === sp) return true; q = q.parent; } return false; })) [].concat(m.material).forEach(x => { cw.push([x, x.colorWrite]); x.colorWrite = false; }); });
    const fv = floor.visible, fcw = floor.material.colorWrite; floor.visible = true; floor.material.colorWrite = false; floor.renderOrder = -1; const rc = rim.color.clone(), bc = back.color.clone(), lc = lava.color.clone();
    rim.color.set(P.decoy.light || 0xdfe6e2).multiplyScalar(P.decoy.lightK || 1); back.color.set(P.decoy.light || 0xdfe6e2).multiplyScalar(P.decoy.lightK || 1); lava.color.set(P.decoy.light || 0xdfe6e2).multiplyScalar(P.decoy.lightK || 1);
    blackCv = grab(); rim.color.copy(rc); back.color.copy(bc); lava.color.copy(lc); floor.visible = fv; floor.material.colorWrite = fcw; cw.forEach(([x, v]) => { x.colorWrite = v; }); }
  let fxCv = null; const moveOff = []; if (moveG) {   // (the attack alone, the follower and the ring drawn depth-only, for its glow; then it is drawn depth-only itself while the ring is taken alone)
    const cw = []; [B.g, ringG].forEach(q => q.traverse(m => { if (m.material) [].concat(m.material).forEach(x => { if (!cw.some(e => e[0] === x)) cw.push([x, x.colorWrite]); x.colorWrite = false; }); })); fxCv = grab(); cw.forEach(([x, v]) => { x.colorWrite = v; });
    moveG.traverse(m => { if (m.material) m.material.colorWrite = false; }); }
  let ringCv = null, bodyCv = null; if (P.ring) {   // (the ring where it shows (the follower drawn depth-only, hiding what is behind it) and the follower alone, for their glows)
    const cw = []; B.g.traverse(m => { if (m.material) [].concat(m.material).forEach(x => { cw.push([x, x.colorWrite]); x.colorWrite = false; }); });
    ringCv = grab(); if (moveG) moveG.visible = false; cw.forEach(([x, v]) => { x.colorWrite = v; }); ringG.visible = false; bodyCv = grab(); ringG.visible = true;
    if (P.whole) { B.g.traverse(m => { if (m.material) [].concat(m.material).forEach(x => { x.colorWrite = true; }); }); ringG.visible = false; bodyCv = grab(); ringG.visible = true; } }   // (P.whole, the Manta Ray's: the follower whole in its picture alone, as BLADE ROLL's below)
  // where things land on the picture: the heart (its diamond), its foot, the horizon (eye-level points far off, projected)
  const pr = v => { const p = new T.Vector3(...v).project(cam); return [(p.x * 0.5 + 0.5) * W, (1 - (p.y * 0.5 + 0.5)) * H]; };
  const heart = pr([0, B.core, 0]), foot = pr([0, 0, 0]);
  const fw = new T.Vector3(); cam.getWorldDirection(fw); fw.y = 0; fw.normalize(); const sideV = new T.Vector3(-fw.z, 0, fw.x), cp = cam.position;
  const far = s => pr([cp.x + (fw.x + sideV.x * s) * 500, cp.y, cp.z + (fw.z + sideV.z * s) * 500]);
  const hA = far(-0.6), hB = far(0.6), slope = Math.atan2(hB[1] - hA[1], hB[0] - hA[0]);
  const hzAt = x => hA[1] + (x - hA[0]) * Math.tan(slope);   // the horizon's height at x
  const up = [Math.sin(slope), -Math.cos(slope)];   // the world's up, on the picture (square to the horizon)
  const info = { heart: heart.map(Math.round), foot: foot.map(Math.round), horizonDeg: +(slope * 180 / PI).toFixed(1), horizonMid: Math.round(hzAt(W / 2)) };
  if (WX) P.wx = WX.layers(grab, pr);
  if (modelOnly) { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#5a5f68'; g.fillRect(0, 0, W, H); g.drawImage(floorCv, 0, 0); g.drawImage(model, 0, 0); if (blackCv) g.drawImage(blackCv, 0, 0); if (SX) { const L = SX.layers(grab); [L.fx, L.near, L.over].forEach(q => { if (q) g.drawImage(q, 0, 0); }); } return { png: c.toDataURL('image/png'), info }; }
  // BLADE ROLL'S MOTION (followers round 6, the Hammer Slug rolling: P.curl), for ROLL_FX: he rolls without slipping, so a way back along his line he was turned back by that way over his
  // middle's height. From that: where he has just been (P.curl.ghosts, [how far back, how strong]: he is drawn there alone, the ring's crystals hiding what they cover), his way on the floor
  // (P.curl.way, [its length, its half width]) and where each spike last bit it (a spike now th round from the top pointed down th + pi ago), the sweep behind each big spike's point
  // (P.curl.sweep, [the least reach that gets one, its arc in radians, its width]), the place the next spike is going into the floor ahead of him, and his shadow.
  let rollFx = null; if (roll) { const Q = P.curl, hubY = roll.hubY, wheel = roll.wheel, dir = new T.Vector3(Math.sin(P.yaw), 0, Math.cos(P.yaw)), p0 = B.g.position.clone(), s0 = wheel.rotation.x;
    const at = (r, th, back) => { const f = r * Math.sin(th) - (back || 0); return pr([p0.x + dir.x * f, hubY + r * Math.cos(th), p0.z + dir.z * f]); };   // (a point of the wheel's plane on the picture: r from his middle, th round from straight up toward the way he rolls)
    const onFloor = (f, s) => pr([p0.x + dir.x * f + dir.z * s, 0.012, p0.z + dir.z * f - dir.x * s]);   // (a point of the floor: f ahead of where he touches it, s to the side)
    scene.updateMatrixWorld(true); const tips = [], hub = new T.Vector3(p0.x, hubY, p0.z);
    wheel.children.forEach(c => { if (!c.isGroup || c.children.length !== 2 || !c.children[0].isMesh || c.children[0].geometry.type !== 'ConeGeometry') return;   // (his back's spikes: each its mesh and its edges)
      const w = c.localToWorld(new T.Vector3(0, c.children[0].geometry.parameters.height, 0)).sub(hub), f = w.x * dir.x + w.z * dir.z; tips.push([Math.hypot(w.y, f), Math.atan2(f, w.y)]); });
    const trails = tips.filter(([r, th]) => r > Q.sweep[0] && hubY + r * Math.cos(th) > 0.15).map(([r, th]) => { const pts = []; for (let k = 0; k <= 18; k++) pts.push(at(r, th - Q.sweep[1] * k / 18)); return pts; });
    const marks = tips.filter(([r]) => r > hubY).map(([r, th]) => (th + PI) * hubY).filter(d => d < Q.way[0]).map(d => onFloor(-d, 0).concat([d / Q.way[0]]));
    const way = []; for (let k = 0; k <= 24; k++) { const t = k / 24; way.push([onFloor(-t * Q.way[0], Q.way[1]), onFloor(-t * Q.way[0], -Q.way[1]), t]); }
    const biter = tips.filter(([r, th]) => th > 0 && r * Math.cos(th) < -hubY).sort((a, b) => b[0] - a[0])[0], bite = biter ? onFloor(-hubY * Math.tan(biter[1]), 0) : null;
    const shadow = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI; shadow.push(onFloor(Math.sin(a) * Q.shadow, Math.cos(a) * Q.shadow)); }
    // (the ring's block above leaves every material that several of his meshes share switched off, so its picture of the follower alone holds only part of him: the earlier Technicians were
    // approved with it and bake as they did. Here he must be whole, for where he has been and for his glow and edge: his materials are switched back on and he is drawn alone again)
    B.g.traverse(m => { if (m.material) [].concat(m.material).forEach(x => { x.colorWrite = true; }); }); ringG.visible = false; bodyCv = grab(); ringG.visible = true;
    const rm = []; ringG.traverse(m => { if (m.material && rm.indexOf(m.material) < 0) rm.push(m.material); }); rm.forEach(x => { x.colorWrite = false; });
    const ghosts = Q.ghosts.map(([d, a]) => { B.g.position.copy(p0).addScaledVector(dir, -d); wheel.rotation.x = s0 - d / hubY; return [grab(), a]; });
    B.g.position.copy(p0); wheel.rotation.x = s0; rm.forEach(x => { x.colorWrite = true; });
    rollFx = { ghosts, trails, marks, way, bite, shadow, hub: at(0, 0) }; info.roll = { hub: rollFx.hub.map(Math.round), tips: tips.map(([r, th]) => [+r.toFixed(2), Math.round(th * 180 / PI)]), bite: bite && bite.map(Math.round) }; }
  if (P.style === 'water') return WATER_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart });   // (followers round 11: fx_water.js)
  if (P.style === 'tech') return TECH({ W, H, R, cv, model, ringCv, bodyCv, floorCv, EARTH: EARTH && EARTH.layers(info), pr, hzAt, slope, up, info, P, B, heart, ringTips: ringTips.map(pr), roll: rollFx, fxCv, moveAt: moveG && moveG.userData.at });
  if (P.style === 'ice') { const k0 = Math.max(...iceAxes.map(q => q[2])); return ICE_MAGE({ W, H, R, cv, model, floorCv, iceCv, iceNearCv, pr, hzAt, slope, up, info, P, B, heart, iceTips: iceAxes.map(([a, b, sc]) => [pr([a.x, a.y, a.z]), pr([b.x, b.y, b.z]), sc / k0]) }); }
  if (P.style === 'void') return VOID_MAGE({ W, H, R, cv, model, floorCv, swirlCv, nearCv, pr, hzAt, slope, up, info, P, B, heart, swirlC: [swirlC.x, swirlC.y, swirlC.z] });
  if (P.style === 'core') return CORE_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart, ahead: v => new T.Vector3(...v).project(cam).z < 1 });
  if (P.style === 'seed') return SEED_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart, SX: SX.layers(grab) });   // (followers round 14, SEEDFALL: fx_second.js)
  if (P.style === 'bloom') return BLOOM_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart, ahead: v => new T.Vector3(...v).project(cam).z < 1 });
  if (P.style === 'toxic') return TOXIC_MAGE({ W, H, R, cv, model, glowCv, blackCv, floorCv, pr, hzAt, slope, up, info, P, B, heart });
  if (P.style === 'quake') return QUAKE_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart, EARTH: EARTH.layers(info) });   // (followers round 11, ADOBE's BOULDER)
  if (P.style === 'rock') { B.g.updateMatrixWorld(true); const gp = B.gem.getWorldPosition(new T.Vector3()); return ROCK_MAGE({ W, H, R, cv, model, floorCv, stoneBack, stoneFront, stoneNear, pr, hzAt, slope, up, info, P, B, heart, gemAt: pr([gp.x, gp.y, gp.z]) }); }
  if (P.style === 'metal') return METAL_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart, MX });
  if (P.style === 'storm') return STORM_MAGE({ W, H, R, cv, model, floorCv, pr, hzAt, slope, up, info, P, B, heart });
  if (P.style === 'brawler') return BRAWLER({ W, H, R, cv, model, floorCv, SX: SX && SX.layers(grab), EARTH: EARTH && EARTH.layers(info), pr, hzAt, slope, up, info, P, B, mouthAt: P.impact ? pr(P.impact) : heart });

  // ---------- THE PICTURE, back to front ----------
  const out = cv(), g = out.getContext('2d');
  const rad = (x, y, r, stops) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const blob = (G, x, y, r, stops) => { const gr = G.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, c]) => gr.addColorStop(o, c)); G.fillStyle = gr; G.beginPath(); G.arc(x, y, r, 0, 2 * PI); G.fill(); };
  // 1. FAR: its element's world (the fire energy card's lava cave: js/energygem.js, painted with that card's own seed), tilted with the horizon, its floor line on the horizon, softened
  const ws = cv(450, 630), wm = cv(450, 630); { let s = 7; for (const ch of 'world' + P.world) s = (s * 31 + ch.charCodeAt(0)) % 2147483647; const RW = () => (s = (s * 16807) % 2147483647) / 2147483647;
    _EW_PAINT[P.world](ws.getContext('2d'), wm.getContext('2d'), wm.getContext('2d'), 450, 630, RW); }
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.filter = 'blur(2.5px)'; const k = 1.55; g.drawImage(ws, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.filter = 'none';
  g.globalAlpha = 0.6; g.drawImage(wm, -225 * k, -630 * 0.74 * k, 450 * k, 630 * k); g.restore(); g.globalAlpha = 1;
  // the haze along the horizon (the floor's fog, into the cave), and the glow of the lava beyond it
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); let lg = g.createLinearGradient(0, -160, 0, 40); lg.addColorStop(0, 'rgba(60,11,5,0)'); lg.addColorStop(0.75, 'rgba(90,20,6,0.85)'); lg.addColorStop(1, HAZE);
  g.fillStyle = lg; g.fillRect(-W, -160, 2 * W, 200); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(0, 0, W * 0.9, [[0, 'rgba(255,90,20,0.35)'], [1, 'rgba(255,60,10,0)']]); g.scale(1, 0.25); g.fillRect(-W, -W, 2 * W, 2 * W); g.restore();
  // 2. THE FLOOR (3-D), the far lava's glow along the horizon (so the tilt reads), and a heat glow round the follower
  g.drawImage(floorCv, 0, 0);
  g.save(); g.translate(W / 2, hzAt(W / 2)); g.rotate(slope); g.globalCompositeOperation = 'lighter';
  for (const [h, a] of [[34, 0.16], [12, 0.3], [3, 0.7]]) { const lb = g.createLinearGradient(0, -h, 0, h); lb.addColorStop(0, 'rgba(255,90,20,0)'); lb.addColorStop(0.5, 'rgba(255,' + (h < 5 ? 190 : 110) + ',' + (h < 5 ? 90 : 30) + ',' + a + ')'); lb.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = lb; g.fillRect(-W, -h, 2 * W, 2 * h); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(heart[0], heart[1], 230, [[0, 'rgba(255,110,30,0.55)'], [0.45, 'rgba(255,60,10,0.22)'], [1, 'rgba(255,40,0,0)']]); g.fillRect(0, 0, W, H); g.restore();
  // 3. THE FOLLOWER, CHARGED: its own silhouette glowing round it (wide and tight), flames licking up off its edges, its own render, its hollow and diamond blazing, embers rising off it
  const mask = (blur, col) => { const c = cv(), m = c.getContext('2d'); m.filter = 'blur(' + blur + 'px)'; m.drawImage(model, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'source-in'; m.fillStyle = col; m.fillRect(0, 0, W, H); return c; };
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.9; g.drawImage(mask(22, '#ff3a08'), 0, 0); g.globalAlpha = 0.8; g.drawImage(mask(7, '#ff8a2a'), 0, 0); g.restore();
  // the flames off its edges: tongues rooted on the top of its silhouette, leaning up the world's up
  const md = model.getContext('2d').getImageData(0, 0, W, H).data, A = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : md[(Math.floor(y) * W + Math.floor(x)) * 4 + 3];
  const edges = []; for (let x = 2; x < W - 2; x += 3) { for (let y = 0; y < H; y++) if (A(x, y) > 128) { edges.push([x, y]); break; } }
  const tongue = (G, x, y, len, wid, ang, bend, cols, alpha) => {   // a flame: a teardrop from its root (x, y) along ang, bending at its tip
    G.save(); G.translate(x, y); G.rotate(ang); G.globalAlpha = alpha;
    const gr = G.createLinearGradient(0, 0, 0, -len); cols.forEach(([o, c]) => gr.addColorStop(o, c)); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-wid, 0); G.bezierCurveTo(-wid * 1.1, -len * 0.35, bend * 0.5 - wid * 0.4, -len * 0.7, bend, -len);
    G.bezierCurveTo(bend * 0.5 + wid * 0.4, -len * 0.7, wid * 1.1, -len * 0.35, wid, 0); G.quadraticCurveTo(0, wid * 0.8, -wid, 0); G.fill(); G.restore(); };
  const FIRE = [[0, 'rgba(255,240,190,1)'], [0.25, 'rgba(255,170,50,0.95)'], [0.6, 'rgba(255,70,10,0.7)'], [1, 'rgba(200,20,0,0)']];
  const upAng = Math.atan2(up[0], -up[1]);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 70; k++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; tongue(g, e[0], e[1] + 4, 14 + R() * 30, 3 + R() * 5, upAng + (R() - 0.5) * 0.5, (R() - 0.5) * 14, FIRE, 0.35 + R() * 0.4); }
  g.restore();
  g.drawImage(model, 0, 0);
  g.save(); g.globalCompositeOperation = 'lighter'; blob(g, heart[0], heart[1], 70, [[0, 'rgba(255,230,160,0.55)'], [0.35, 'rgba(255,120,30,0.3)'], [1, 'rgba(255,60,10,0)']]); blob(g, heart[0], heart[1], 26, [[0, 'rgba(255,250,225,0.8)'], [1, 'rgba(255,200,120,0)']]);   // (the diamond blazing)

  for (let k = 0; k < 40; k++) { const e = edges[Math.floor(R() * edges.length)]; if (!e) continue; const d = 10 + R() * 90, x = e[0] + up[0] * d + (R() - 0.5) * 30, y = e[1] + up[1] * d + (R() - 0.5) * 10; blob(g, x, y, 1.5 + R() * 3, [[0, 'rgba(255,230,160,1)'], [0.4, 'rgba(255,120,30,0.8)'], [1, 'rgba(255,60,10,0)']]); }
  g.restore();
  // 4. NEAR: the crater erupting under the camera (HEXFIRE's crater opens where its enemy stands: here, at the lens). A fountain of lava bursts up the left, its spray arcing over
  //    toward the lens, sparks flying out of it; the crater's broken lip across the foot; flames at the very front, out of focus.
  const perp = [-up[1], up[0]];   // (across the world's up, on the picture: to the right)
  const at = (o, a, b) => [o[0] + up[0] * a + perp[0] * b, o[1] + up[1] * a + perp[1] * b];   // a point a along the world's up and b across from o
  const F0 = [W * 0.3, H * 0.84], FL = 470;   // the fountain's foot (behind the lip) and its height
  const fc = t => { const c = at(F0, FL * t, -18 * t * t + 10 * Math.sin(t * 7)); return c; };   // its middle line, leaning a little left as it rises
  const fw2 = t => 20 + 30 * t + 30 * Math.pow(t, 4);   // its half width: flaring at its top
  const lavaGrad = (G, x0, y0, x1, y1) => { const gr = G.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(150,20,0,0)'); gr.addColorStop(0.18, 'rgba(210,40,4,0.9)'); gr.addColorStop(0.38, '#ff7a14'); gr.addColorStop(0.5, '#ffe6a0'); gr.addColorStop(0.62, '#ff9a24'); gr.addColorStop(0.82, 'rgba(210,40,4,0.9)'); gr.addColorStop(1, 'rgba(150,20,0,0)'); return gr; };
  const drop = (G, x, y, ang, r, stretch) => { G.save(); G.translate(x, y); G.rotate(ang);
    const gr = G.createLinearGradient(-r * stretch, 0, r, 0); gr.addColorStop(0, 'rgba(200,30,0,0)'); gr.addColorStop(0.55, 'rgba(255,110,20,0.9)'); gr.addColorStop(0.85, '#ffd27a'); gr.addColorStop(1, '#fff4d0'); G.fillStyle = gr;
    G.beginPath(); G.moveTo(-r * stretch, 0); G.quadraticCurveTo(-r * 0.2, -r, r * 0.6, -r * 0.92); G.arc(r * 0.4, 0, r * 0.95, -PI / 2, PI / 2); G.quadraticCurveTo(-r * 0.2, r, -r * stretch, 0); G.fill();
    G.fillStyle = 'rgba(255,255,240,0.9)'; G.beginPath(); G.arc(r * 0.6, -r * 0.35, r * 0.22, 0, 2 * PI); G.fill(); G.restore(); };
  const fount = cv(), fo = fount.getContext('2d');
  // the plume: flames stacked up its middle line, rooted all the way up it and leaning with it (stacked light: white-hot where they crowd, at its heart and its foot)
  fo.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 230; k++) { const t = Math.pow(R(), 1.25) * 0.9, c = fc(t), w = fw2(t), p0 = at(c, 0, (R() - 0.5) * 1.5 * w), L = (50 + R() * 110) * (0.7 + 0.6 * t), wd = (8 + R() * 16) * (0.8 + 0.8 * t);
    tongue(fo, p0[0], p0[1], L, wd, upAng + (R() - 0.5) * 0.35, (R() - 0.5) * 30, FIRE, 0.11 + R() * 0.17); }
  fo.globalCompositeOperation = 'source-over';
  // the burst at its top and the drops flung out of it: arcs up and over, each drop stretched along its flight with a hot head and a glint
  const top = fc(0.86); const drops = [];
  for (let k = 0; k < 46; k++) { const a = Math.atan2(up[1], up[0]) + (R() - 0.35) * 2.4, sp = 40 + R() * 300, x = top[0] + Math.cos(a) * sp * (0.4 + R() * 0.6) + (R() - 0.5) * 30, y = top[1] + Math.sin(a) * sp * 0.5 + sp * sp * 0.0011 * R();
    const r = 2.5 + Math.pow(R(), 2) * 9; drops.push([x, y, a + 0.3 * R(), r, 2.5 + R() * 4]); }
  drops.forEach(d => drop(fo, ...d));
  for (let k = 0; k < 18; k++) { const a = Math.atan2(up[1], up[0]) + (R() - 0.5) * 1.2, d = R() * 50, p0 = [top[0] + Math.cos(a) * d, top[1] + Math.sin(a) * d]; blob(fo, p0[0], p0[1], 16 + R() * 22, [[0, 'rgba(255,240,190,0.95)'], [0.4, 'rgba(255,150,40,0.8)'], [1, 'rgba(220,40,4,0)']]); }   // (the burst's crown)
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(16px)'; g.drawImage(fount, 0, 0); g.filter = 'blur(5px)'; g.globalAlpha = 0.7; g.drawImage(fount, 0, 0); g.restore();   // (its heat: a wide glow and a near one)
  g.save(); g.filter = 'blur(0.6px)'; g.drawImage(fount, 0, 0); g.restore();
  // sparks: thin bright streaks thrown out of it, up and to the right, some across the follower
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let k = 0; k < 110; k++) { const t0 = 0.15 + R() * 0.75, s0 = fc(t0), a = Math.atan2(up[1], up[0]) + 0.25 + R() * 1.25, d = 20 + Math.pow(R(), 0.7) * 420, L = 6 + R() * 30;
    const x = s0[0] + Math.cos(a) * d, y = s0[1] + Math.sin(a) * d, ex = x - Math.cos(a) * L, ey = y - Math.sin(a) * L, lgS = g.createLinearGradient(x, y, ex, ey);
    lgS.addColorStop(0, 'rgba(255,248,215,1)'); lgS.addColorStop(0.3, 'rgba(255,170,50,0.85)'); lgS.addColorStop(1, 'rgba(255,60,10,0)'); g.strokeStyle = lgS; g.lineWidth = 0.8 + R() * 1.8; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); }
  g.restore();
  // the crater's lip: broken dark rock across the foot, tilted with the horizon, its edge glowing where the lava lights it, so the fountain bursts from behind it
  const lip = []; { let x = -20; while (x < W + 30) { const base = hzAt(x) + 170 + 26 * Math.sin(x * 0.011 + 1), y = base + (R() - 0.5) * 22 - (R() < 0.25 ? 18 * R() : 0); lip.push([x, y]); x += 8 + R() * 22; } }
  g.save(); g.beginPath(); g.moveTo(-20, H + 20); lip.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 30, H + 20); g.closePath();
  const lyl = Math.min(...lip.map(q => q[1])); let lr = g.createLinearGradient(0, lyl, 0, H); lr.addColorStop(0, '#3a1208'); lr.addColorStop(0.18, '#160604'); lr.addColorStop(1, '#060202'); g.fillStyle = lr; g.fill();
  g.clip(); for (let k = 0; k < 40; k++) { const q = lip[Math.floor(R() * lip.length)], x = q[0], y = q[1] + 10 + R() * 120; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 60, y + 20 + R() * 50); g.stroke(); }   // (its cracks and facets)
  g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(F0[0], F0[1], 260, [[0, 'rgba(255,90,20,0.5)'], [1, 'rgba(255,60,10,0)']]); g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  const lipPath = () => { g.beginPath(); lip.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
  g.restore();
  // its top face lit by the lava: a band under the edge, brightest near the fountain, and the edge itself catching the light there
  g.save(); g.beginPath(); g.moveTo(-20, H + 20); lip.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W + 30, H + 20); g.closePath(); g.clip();
  for (let i = 1; i < lip.length; i++) { const [x0, y0] = lip[i - 1], [x1, y1] = lip[i], dF = Math.hypot((x0 + x1) / 2 - F0[0], (y0 + y1) / 2 - F0[1]), k = Math.max(0.12, 1 - dF / 300);
    const th = 8 + 10 * R(); g.fillStyle = 'rgba(' + Math.round(120 + 110 * k) + ',' + Math.round(30 + 40 * k) + ',8,' + (0.25 + 0.5 * k) + ')'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x1 - 2, y1 + th); g.lineTo(x0 + 2, y0 + th * (0.6 + 0.4 * R())); g.closePath(); g.fill(); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  for (let i = 1; i < lip.length; i++) { const [x0, y0] = lip[i - 1], [x1, y1] = lip[i], dF = Math.hypot((x0 + x1) / 2 - F0[0], (y0 + y1) / 2 - F0[1]), k = Math.max(0, 1 - dF / 260);
    if (k <= 0) continue; g.strokeStyle = 'rgba(255,170,70,' + (0.7 * k) + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  g.restore();
  // flames at the lens: big soft tongues rising off the lip at the front left and right, out of focus (the nearest plane)
  const near = cv(), ng = near.getContext('2d'); ng.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 34; k++) { const x = -30 + Math.pow(R(), 1.4) * W * 0.5, y = H + 10 - R() * 60; tongue(ng, x, y, 80 + R() * 190 * (1 - x / W), 12 + R() * 22, upAng + (R() - 0.5) * 0.45, (R() - 0.5) * 50, FIRE, 0.22 + R() * 0.3); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(2.5px)'; g.drawImage(near, 0, 0); g.filter = 'none'; g.restore();
  // drops right at the lens: big, soft, flying past the top corners
  { const lens = cv(), lg2 = lens.getContext('2d'); [[W * 0.78, H * 0.1, 0.5, 15], [W * 0.95, H * 0.24, 0.9, 11], [W * 0.06, H * 0.05, -2.2, 13], [W * 0.62, H * 0.03, 0.2, 8]].forEach(([x, y, a, r]) => drop(lg2, x, y, a, r, 5));
    g.save(); g.filter = 'blur(5px)'; g.globalCompositeOperation = 'lighter'; g.drawImage(lens, 0, 0); g.filter = 'blur(2px)'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8; g.drawImage(lens, 0, 0); g.restore(); }
  // bokeh: a few soft embers right at the lens
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 8; k++) { const x = R() * W, y = R() * H * 0.55, r = 10 + R() * 24; blob(g, x, y, r, [[0, 'rgba(255,170,70,0.18)'], [0.75, 'rgba(255,110,30,0.13)'], [1, 'rgba(255,80,20,0)']]); }
  g.restore();
  // 5. THE GRADE: a vignette, darker at the foot (the name plate reads over it)
  g.save(); g.fillStyle = rad(W * 0.55, H * 0.4, H * 0.75, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(10,2,1,0.6)']]); g.fillRect(0, 0, W, H); g.restore();
  return { png: out.toDataURL('image/png'), info };
  }
};
</script></body></html>`;

(async () => {
  const P = SAMPLES[SAMPLE] && JSON.parse(JSON.stringify(SAMPLES[SAMPLE]));
  if (P && process.env.CARD_TRY) { const o = JSON.parse(process.env.CARD_TRY); for (const k in o) P[k] = (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) ? Object.assign(P[k] || {}, o[k]) : o[k]; }   // (CARD_TRY: a JSON of settings to try in place of the sample's, for looking; never the baked card's)
  if (!THREE_DIR || !P || !OUT) { console.error('usage: node design/cards/attack/bake_attack.js <three-dir> <' + Object.keys(SAMPLES).join('|') + '> <out.png> [--model]'); process.exit(1); }
  const W = 450, H = 630;
  if (process.env.CARD_PAGE) fs.writeFileSync(process.env.CARD_PAGE, page);   // (CARD_PAGE: write the page out, to look for a slip in it)
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/three.min.js', r => r.fulfill({ contentType: 'application/javascript', body: fs.readFileSync(path.join(THREE_DIR, 'package/build/three.min.js'), 'utf8') }));
  await p.route('http://card.local/', r => r.fulfill({ contentType: 'text/html', body: page }));
  await p.goto('http://card.local/');
  const res = await p.evaluate(([P, W, H, m]) => window.__card(P, W, H, m), [P, W, H, MODEL_ONLY]);
  if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, Buffer.from(res.png.split(',')[1], 'base64'));
  console.log('wrote ' + OUT + ' (' + W + ' x ' + H + ', ' + fs.statSync(OUT).size + ' bytes)  ' + JSON.stringify(res.info));
  await b.close();
})();
