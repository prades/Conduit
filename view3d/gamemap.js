// THE GAME'S MAP, FOR THE 3D VIEW (view3d/gamemap.js; docs/VIEW-3D.md). The rooms as the running game has them, in the records the 3D room builders take
// (design/style-evolution/round2/chamber.js, design/style-evolution/live/floor.js): a room's tiles, walls, doors, wall fittings, floor marks, and every prop with the model
// variant the game picks for it. Run in the game's own page, in two places:
//   the game's 3D view (dist/view3d.js, made by tools/view3d.js): the map is read from the game as it stands when the view is built
//   the exporter (design/style-evolution/round2/export.js): the same code, run in a headless game, writes the test page's snapshot (design/style-evolution/live/lab.json)
// It reads the game's own names through VIEW3D_GAME, made in the page's outermost scope: inside the view's bundle some of those names mean other things.

const VIEW3D_GAME = (0, eval)(`({
  get fp() { return typeof _fp !== "undefined" ? _fp : null; }, get player() { return player; }, get actors() { return actors; }, get crystal() { return crystal; }, get frame() { return typeof frame !== "undefined" ? frame : 0; },
  get canvas() { return canvas; }, get TILE_W() { return TILE_W; }, get TILE_H() { return TILE_H; }, get wallH() { return FP_WALL_H; }, get wallT() { return typeof FP_WALL_T !== "undefined" ? FP_WALL_T : 1; },
  get pal() { return typeof FP_PAL !== "undefined" ? FP_PAL : null; }, get tank() { return typeof FP_TANK !== "undefined" ? FP_TANK : null; }, get roomStyle() { return typeof FP_ROOM_STYLE !== "undefined" ? FP_ROOM_STYLE : {}; },
  get psFamily() { return PS_FAMILY; }, psKind(s) { return typeof psKind === "function" ? psKind(s) : s.kind; }, psHash(s) { return _psHash(s); }, psResolve(fam, kind, dims, st, seed) { return _psResolve(fam, kind, dims, st, seed); },
  psStates(fam, kind, dims) { return typeof _psStates === "function" ? _psStates(fam, kind, dims) : []; }, propState(id) { return typeof facilityPropState === "function" ? facilityPropState(id) : null; },   // THE SEWER KIT's states (js/propsprites.js; docs/SEWER-PROPS.md §10)
  roomAt(x, y, F) { return facilityRoomAt(x, y, F); }, wallOut(w, F) { return _fpWallOut(w, w.a, w.b, F); }, heightAt(x, y, F) { return typeof facilityHeightAt === "function" ? facilityHeightAt(x, y, F, true) : 0; },   /* (true: a room's own floor, under a bridge) */
  get elevPx() { return typeof FP_ELEV_PX !== "undefined" ? FP_ELEV_PX : 0; }, roomHeight(id, F) { return typeof facilityRoomHeight === "function" ? facilityRoomHeight(id, F) : 0; }, liftPx(x, y) { return typeof facilityLiftPx === "function" ? facilityLiftPx(x, y) : 0; }, get camLift() { return typeof _fpCam !== "undefined" ? _fpCam : 0; },
  evolvedDef(f) { return typeof evolvedDef === "function" ? evolvedDef(f) : null; }, evoFrame(f, d, f0) { return _evoFrame(f, d, f0); }, eggSheet(f) { return typeof hdEggSheet === "function" ? hdEggSheet(f) : null; },
  playerState() { return typeof hdPlayerState === "function" ? hdPlayerState() : { row: 1, walking: false, f0: 0 }; }, playerGear(w) { return typeof playerGearSheet === "function" ? playerGearSheet(w) : null; },
  gearFacing(r) { return typeof playerGearFacing === "function" ? playerGearFacing(r) : r; },
  isFoe(a) { return typeof isRivalFollower === "function" && isRivalFollower(a); },   // (an enemy: a robot's form, js/circuit.js; the creatures were, till 2026-12-11)
  get EVO_MOLT() { return typeof EVO_MOLT !== "undefined" ? EVO_MOLT : 120; }, get EVO_SCALE() { return typeof EVO_SCALE !== "undefined" ? EVO_SCALE : 96 / 144; },
  get HD_UNIT() { return typeof HD_PX_PER_UNIT !== "undefined" ? HD_PX_PER_UNIT : 144 / 3.4; }, get HD_PLAYER() { return typeof HD_PLAYER_SCALE !== "undefined" ? HD_PLAYER_SCALE : 0.82; }, get HD_EGG() { return typeof HD_EGG_SCALE !== "undefined" ? HD_EGG_SCALE : 1; },
  burrowDepth(f) { return typeof burrowerDepth === "function" ? burrowerDepth(f) : null; }, swirling(f) { return typeof skinkSwirling === "function" && skinkSwirling(f); },
  visible(x, y) { return typeof visibleForDraw === "function" ? visibleForDraw(x, y) : true; }, shows(a) { return typeof facilityShowsActor === "function" ? facilityShowsActor(a) : true; },
  roomLight(id) { return typeof _fpRoomLight === "function" ? _fpRoomLight(id) : 1; }, tileLight(x, y, id) { return typeof _fpTileLight === "function" ? _fpTileLight(x, y, id) : 1; },
  get lit() { return typeof _fpLit === "function" ? _fpLit() : 1; }, get viewTurn() { return typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.turn : 0; }, get camLow() { return typeof VIEW3D !== "undefined" && VIEW3D.cam === "low"; }, get viewZoom() { return typeof VIEW3D !== "undefined" && VIEW3D.showing ? VIEW3D.zoom : 1; }, get viewTwist() { return typeof VIEW3D !== "undefined" && VIEW3D.showing ? (VIEW3D.twist || 0) : 0; }, get blackout() { return typeof facilityBlackout === "function" ? facilityBlackout() : false; }, get darkAmt() { return typeof _fpDarkAmt === "function" ? _fpDarkAmt() : (typeof FP_DARK !== "undefined" ? FP_DARK : 0.82); },
  get battleFighters() { return typeof cardBattleFighters === "function" ? cardBattleFighters() : null; },
  get hidePlayer() { return typeof showcaseOn === "function" && showcaseOn(); }, dummy(a) { return typeof showcaseDummy === "function" && showcaseDummy(a); }, get dummyHidden() { return typeof showcaseDummyHidden === "function" && showcaseDummyHidden(); }, get robots() { return typeof circuitView === "function" ? circuitView() : null; }, get robotOut() { return typeof circuitFoe === "function" ? circuitFoe() : null; },   // (THE CIRCUIT's robots: js/circuit.js)   // THE CATALOG'S STAGE (js/showcase.js): no cube; the practice dummy drawn in place of its unit
  get noRefunds() { return typeof norefundsView === "function" ? norefundsView() : null; },   // (NO REFUNDS, the vending machine: how lit he is and his mood, js/norefunds.js)
  get board() { return typeof boardView === "function" ? boardView() : null; },   // (THE BOARD, the Circuit's flip board: its WINs, your name, its flaps turning, js/flipboard.js)
  boardBits() { return { face: boardPaint, clock: boardClock, hands: boardHands }; }, get flick() { return typeof storyFlick === "function" ? storyFlick() : 1; },   // (flick: how bright the lights upstairs are, js/story.js)
  noRefundsBits() { return { src: nrSrc, moods: NR_MOODS, ticker: () => norefundsTicker(10), flavours: NR_CANS.map(c => c.concat(norefundsCanOut(c[0]))) }; },
  get league() { return typeof leagueView === "function" ? leagueView() : null; },   // (SIDE QUEST on the rail, the pieces, and whether Round Junction is the league's grotto: js/league.js, view3d/leaguering.js)
  lairSrc(n) { const v = typeof IMG_LAIR !== "undefined" ? IMG_LAIR[n] : null; return "img/lair/" + n + ".webp" + (v ? "?v=" + v : ""); },   // (the lair's rock and flagstones, once the league is built: view3d/lair.js)
  get carrierDoor() { return typeof circuitDoor === "function" ? circuitDoor() : null; },   // (THE CARRIERS' DOOR: js/circuit.js)
  get pupFree() { return typeof mudpupFree === "function" && mudpupFree(); },   // (beaten: the big MUD PUP swims with the small ones)
  get mudpup() { return typeof mudpupResting === "function" ? mudpupResting() : null; },   // (THE BIG MUD PUP lying there, while SUDS's mission is on: js/mudpup.js)
  get blaze() { return typeof blazeView === "function" ? blazeView() : null; },   // (BLAZE, doing his laps in the arena, and his old poster in the Main Hallway: js/blaze.js, view3d/blazebot.js)
  get blazePoster() { return typeof blazePoster === "function" ? blazePoster() : null; },
  get graft() { return typeof graftView === "function" ? graftView() : null; },   // (GRAFT, in his garden: js/graft.js)
  get clinic() { return typeof clinicView === "function" ? clinicView() : null; },   // (HIT and STAND, the mechanic and the medic: js/clinic.js)
  fluxPlace(id) { const s = typeof fluxObject === "function" ? fluxObject(id) : null; return s && typeof fluxPlace === "function" ? fluxPlace(s) : null; }, get fluxStamp() { return typeof _fp !== "undefined" && _fp ? _fp.fluxStamp || 0 : 0; }, get fluxMoves() { return typeof _fp !== "undefined" && _fp && _fp.moved ? _fp.moved.length : 0; },   // FLUX MOVE ON THE HEXES (js/fluxmove.js): where a movable prop stands now, for the view to place it (view3d/gameview.js fluxSync)
  get focusSeen() { const f = typeof view3dFocusCam === "function" && view3dFocusCam() && typeof view3dFocusUnit === "function" ? view3dFocusUnit() : null; return f ? [f] : null; },   // THE FOLLOWER'S CLOSE-UP: the member watched, for the view to keep in sight (view3d/gameview.js seeThrough; 2026-11-27)
  roomOf(x, y) { return typeof facilityRoomIdAt === "function" ? facilityRoomIdAt(x, y) : null; },   // CARD BATTLES: everyone in the battle, for the view to keep in sight (view3d/gameview.js seeThrough)
  get meteor() { return typeof cardUltNumbers === "function" ? cardUltNumbers() : null; },   // (METEOR RAIN's own timings, for its rocks in 3D: view3d/fields.js)
  get battleMarks() { return typeof cardBattleStateMarks === "function" ? cardBattleStateMarks() : null; },   // CARD BATTLES: who blocks and who charges, for the view to mark on their bodies (view3d/fields.js battleMarksMake)
  get battlePins() { return typeof cardBattlePins === "function" ? cardBattlePins() : null; },
  get heldMove() { return typeof cardBattleHeld === "function" ? cardBattleHeld() : null; },   // THE CREATURE PICKED UP (the owner, 2026-12-26): one of yours dragged to its MOVE, and the point of the floor under the finger (js/cardbattle.js cardBattleHeld; view3d/gameview.js heldAt)
  get movePreviews() { return typeof cardBattleMovePreviews === "function" ? cardBattleMovePreviews() : null; },   // THE MOVE PREVIEW (2026-12-23): declared MOVEs while planning, for the hologram ribbon + glass ghost on each destination hex (view3d/gameview.js moveGhosts); the player's only, never an enemy's   // CARD BATTLES: each enemy's pin, for the view to stand behind it (view3d/fields.js battlePinsMake)
  statusMask(u) { return typeof statusLookMask === "function" ? statusLookMask(u) : 0; },   // STATUS LOOKS: which statuses a unit carries now, a bit each (js/combat.js STATUS_LOOKS), for the view to draw on its body (view3d/statuses.js)
  get elementMarks() { return typeof elSeenMarks === "function" ? elSeenMarks() : null; },   // HOW EACH ELEMENT EARNS: what stands on the field of it now (js/elementseen.js), for the view to draw (view3d/elementmarks.js)
  get comboFlashes() { return typeof statusComboNow === "function" ? statusComboNow() : null; },   // A COMBO LANDS: the flashes of the combos now (js/combat.js statusComboSay), for the view to draw on their bodies (view3d/statuses.js)
  get battleFields() { return typeof cardUltFields === "function" ? cardUltFields() : null; },   // CARD BATTLES: the fields the Ultimates left, for the view to draw (view3d/fields.js)
  get battleSmoke() { return typeof cardHazeView === "function" ? cardHazeView() : null; },   // CARD BATTLES: SMOKE BOMB's smoke on the field, for the view to draw (js/smokebomb.js; view3d/attacks_smoke.js)
  get battleActor() { return typeof _cb !== "undefined" && _cb.phase === "on" && _cb.turn && _cb.turn.who === "act" ? _cb.turn.f || null : null; },   // CARD BATTLES: the one whose card is playing out now (its Ultimate's bursts are its: view3d/fields.js)
  get battleImpacts() { return typeof battleImpacts === "function" ? battleImpacts() : null; }, get cardStance() { return typeof cardPlayStance === "function" && cardPlayStance(); }, get battleSpot() { return typeof battleSpot === "function" ? battleSpot() : null; },   // (js/montage.js: the blows that burst now; the attacker and the one it strikes, the rest dimmed)
  ultHidden(e) { return !!e && !!e._cbUlt && typeof cardUltShown === "function" && !cardUltShown(e); },   // CARD BATTLES: an Ultimate's field not seen now, outside its caster's turn (docs/CARD-BATTLES.md §2.68): the attacks' registry leaves it out then, as view3d/fields.js does
  get focusCam() { return typeof view3dFocusCam === "function" ? view3dFocusCam() : null; },   // THE FOLLOWER'S CLOSE-UP (js/view3d.js): the camera on a squad member, or null
  get battleCam() { return typeof cardBattleCam === "function" ? cardBattleCam(true) : null; },   // CARD BATTLES (js/cardbattle.js): the battle's camera, or null (true: asked by the view, which draws with it: its fit and idle camera read the picture as drawn with that)
  get ace() { return typeof aceView === "function" ? aceView() : null; },   // (ACE, the casino's owner: his mood at the table and your credits, js/casino.js)
  aceBits() { return typeof ACE_CH === "undefined" ? null : { moods: ACE_MOODS, chars: Object.keys(ACE_CH), reel: aceReel, bulbs: aceBulbs }; },
  get holdemCam() { return typeof heCam === "function" ? heCam() : null; },   // THE HOLD'EM TABLE (js/holdem.js): the map camera zoomed into the casino table, cardBattleCam's shape, or null on the map as usual
  get holdem() { return typeof heViewState === "function" ? heViewState() : null; },   // THE HOLD'EM TABLE in the world: the shadow balls and the cards on the map table's felt (view3d/gameview.js holdemTick)
  get snare() { return typeof snareView === "function" ? snareView() : null; },   // SNARE (js/snare.js snareView; view3d/snarebot.js, view3d/beachstage.js)
  get tourney() { return typeof tourneyView === "function" ? tourneyView() : null; },   // (THE BEGINNER TOURNAMENT: the arena turned into a place while you stand in it, and the change from one to the next, js/tournament.js)
  get placeAway() { return typeof battlePlaceAway === "function" ? battlePlaceAway() : 0; },   // (the way a battle's camera looks in a place)
  get stageNext() { return typeof battleStageNext === "function" ? battleStageNext() : null; },   // (the place the next battle will be fought in, made ahead)
  get stage() { return typeof battleStageView === "function" ? battleStageView() : null; }, get stageWatch() { return typeof battleStageWatch === "function" ? battleStageWatch() : null; }, get stageRoom() { return typeof BATTLE_STAGE !== "undefined" ? BATTLE_STAGE.room : 'battle_stage'; },   // THE BATTLE STAGE (js/battlestage.js): its look and furniture while a battle is on it, or null
  solidOpen(id) { const F = typeof _fp !== "undefined" && _fp ? _fp.F : null; if (!F || !F.solids) return false; if (this._solF !== F) { this._solF = F; this._sol = new Map(F.solids.map(q => [q.id, q])); } const s = this._sol.get(id); return !!(s && s.open); },   // A SOLID TAKEN OFF ITS TILE (js/facilityplay.js facilitySolidSet): a flask that went off, till it comes back (view3d/gameview.js hazardSync)
  rubble(id) { const r = typeof _techRubble === "function" ? _techRubble(id) : null; return r ? { room: r.room, open: typeof techRubbleOpen === "function" && techRubbleOpen(r) } : null; },   // A RUBBLE PATCH (js/techabilities.js): its room, and whether it is drilled through (the Sewers' rubble in 3D: view3d/gameview.js)
  get lightOn() { return typeof _fp !== "undefined" && !!_fp && !!_fp.light; },
  // the sewers (js/facilitysewers.js): their water's colours as the 2D has them, the toxic green clearing as the purification runs; the Nest's state; its eggs, junk and rim where the
  // 2D puts them; the dam's pools
  sewerCol(h) { return typeof _fpSwCol === "function" ? _fpSwCol(h) : h; }, sewerTone(a, b) { return typeof _fpSwRgba === "function" ? _fpSwRgba(a, b, 1) : "rgb(" + a.join() + ")"; }, nestTone(f) { return typeof _fpNestTone === "function" ? _fpNestTone(f) : null; },
  sewerItems(F) { return typeof facilitySewerItems === "function" ? facilitySewerItems(F) : []; }, get damPools() { return typeof FP_DAM_POOLS !== "undefined" ? [...FP_DAM_POOLS] : []; },
  waterLow(id) { return typeof sewerDungeonWaterLow === "function" && sewerDungeonWaterLow(id); },
  culvertShut(id) { return typeof sewerDungeonCulvertShut === "function" && sewerDungeonCulvertShut(id); },   // (THE SEWER DUNGEON's culverts: is its door shut: js/facilityplay.js)
  flightLift(a) { return a && a._flight && typeof techFlightLift === "function" ? techFlightLift(a) : 0; },
  // THE ATTACKS IN 3D (view3d/attacks.js): the effects the game is drawing, LOW graphics, and the Frost Maw's own measures (CHOMP's frames, the bite's slowing reach)
  get fx() { return typeof elementEffects !== "undefined" ? elementEffects : null; }, get gfxLow() { return typeof gfxLow !== "undefined" && !!gfxLow; },
  get mawChomp() { return typeof MAW_CHOMP !== "undefined" ? MAW_CHOMP : { snap: 16, total: 32 }; }, get mawSlowR() { return typeof MAW_SLOW_R !== "undefined" ? MAW_SLOW_R : 1.6; },
  // the fire line's (view3d/attacks_fire.js): the shots in flight (QUILL BURST's and QUILLSTORM's quills, the Ember Hood's FIREBALL), and the measures its looks follow (read once: the game's own constants)
  get shots() { return typeof followerProjectiles !== "undefined" ? followerProjectiles : null; },
  get fireMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { emberDash: v("EMBER_DASH", 10), emberBand: v("EMBER_BAND", 0.8), quillAnim: v("QUILL_ANIM_FRAMES", 95), quillFire: v("QUILL_FIRE", 12), quillArc: v("QUILL_ARC", 16), meteor: v("ULT_METEOR", null), meteorCool: v("METEOR_COOL", 156),
      haloR: v("HALO_RADIUS", 1.2), magmaR: v("MAGMA_RADIUS", 1.5), faultTrace: v("TECH_AB", null) ? TECH_AB.fault.trace : 90 }; },
  // the ice line's (view3d/attacks_ice.js): the measures its looks follow (read once: the game's own constants)
  get iceMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { skateBand: v("SKATE_BAND", 0.8), icicleFreeze: v("ICICLE_FREEZE", 90), quillArc: v("QUILL_ARC", 16), rink: v("ULT_RINK", null), whiteout: v("ULT_WHITEOUT", null) }; },
  // the electric line's (view3d/attacks_electric.js): the measures its looks follow, and two of the game's own drawing rules it keeps to (the STATIC VORTEX's flash, the swirl's cells), read once
  get electricMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { snap: v("THUNDER_SNAP", 1.5), pull: v("THUNDER_PULL", 1.3), vortexR: v("VORTEX_RADIUS", 2.5), vortexFrame: v("VORTEX_FRAME", 6), vortexAlpha: v("VORTEX_ALPHA", 0.7), vortexFlash: v("staticVortexFlash", null),
      swirl: v("SKINK_SWIRL", null), circuit: v("ULT_CIRCUIT", null), drift: v("ULT_DRIFT", null), storm: v("ULT_STORM", null), overdrive: v("ULT_OVERDRIVE", null), capReach: v("CAP_REACH", 2),
      mantaStun: v("MANTA_STUN", 45), zapGlitch: v("ZAP_GLITCH", 30) }; },
  // the toxic line's (view3d/attacks_toxic.js): the measures its looks follow (read once: the game's own constants)
  get toxicMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { stompSlam: v("STOMP_SLAM", 12), stompR: v("STOMP_RADIUS", 1.5), calderaR: v("CALDERA_RADIUS", 2.4), undertow: v("ULT_UNDERTOW", null), network: v("ULT_NETWORK", null), puddle: v("ULT_PUDDLE", null),
      decoyLob: v("DECOY_LOB", 14), spikeAround: v("ROT_SPIKE_AROUND", null), spikeH: v("ROT_SPIKE_H", 26), venomR: v("VENOM_RANGE", 1.8), podSize: v("TECH_AB", null) ? TECH_AB.blight.size : 2 }; },
  // the flux line's (view3d/attacks_flux.js): the measures its looks follow (read once: the game's own constants)
  get fluxMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { maelR: v("MAEL_RADIUS", 1.8), maelTick: v("MAEL_TICK", 30), riftOut: v("RIFT_OUT", 10), mimicShot: v("MIMIC_SHOT", null), mimicR: v("MIMIC_RADIUS", 2.2), swapBurst: v("SWAP_BURST", 1),
      vortex: v("ULT_VORTEX", null), horizon: v("ULT_HORIZON", null), proxy: v("ULT_PROXY", null), whirl: v("SHARD_WHIRL", null) }; },
  // the core line's (view3d/attacks_core.js): the measures its looks follow (read once: the game's own constants)
  get coreMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { rollStep: v("ROLL_STEP", 0.08), rollBand: v("ROLL_BAND", 0.8), guardLure: v("GUARD_LURE", 3), wobbleR: v("WOBBLE_RADIUS", 1.5), echoR: v("ECHO_RADIUS", 4), slam: v("ULT_SLAM", null), wave: v("ULT_WAVE", null), jelly: v("ULT_JELLY", null) }; },
  // the bloom line's (view3d/attacks_bloom.js): the measures its looks follow (read once: the game's own constants), and two lists of the game's own its Stonepetal draws: STAKE RING's spikes and
  // REEF PILLAR's outcrops (js/techabilities.js techSpikes, techReefs: read each frame, never written)
  get bloomMeasures() { const v = (n, d) => { try { const x = (0, eval)(n); return x === undefined ? d : x; } catch (e) { return d; } };
    return { budR: v("BUD_RADIUS", 1.5), budTick: v("BUD_TICK", 30), briarR: v("BRIAR_RADIUS", 2), scentR: v("SCENT_RADIUS", 5), scentHealR: v("SCENT_HEAL_R", 3), scentStun: v("SCENT_STUN", 60), stakeR: v("STAKE_RADIUS", 1.8),
      thicket: v("ULT_THICKET", null), consume: v("ULT_CONSUME", null), pillar: v("TECH_AB", null) ? TECH_AB.pillar : null, reefShards: v("TECH_AB", null) ? TECH_AB.reef.shards : 16, quillArc: v("QUILL_ARC", 16) }; },
  get spikes() { return typeof techSpikes !== "undefined" ? techSpikes : null; }, get reefs() { return typeof techReefs !== "undefined" ? techReefs : null; },
})`);

// the lab's ground floor: the eight rooms on the Crystal Chamber's level (the test page's, and the game's 3D view's first, docs/VIEW-3D.md stage 1)
const VIEW3D_LAB = ['crystal_chamber', 'teleport_room_1', 'front_lobby', 'security_room', 'show_room', 'lab_hallway', 'lounge', 'lab_passage'];
// the rooms the game's 3D view builds: the lab's ground floor and its other floors, up and down its stairs (stage 2: the Experiment Lab, the Stair Room, Teleport Room 2, the Observation Deck),
// and the arena with its catwalks and spur, its rock in the look the owner shaped (docs/VIEW-3D.md stage 2; a draft behind ?draft=arena until build 2026-11-17e)
const VIEW3D_ROOMS = VIEW3D_LAB.concat(['experiment_lab', 'teleport_stair_room', 'teleport_room_2', 'observation_deck', 'arena', 'catwalks', 'catwalk_spur', 'cold_storage', 'cold_tunnel', 'cold_annex', 'sewers'])
  // THE SEWER DUNGEON's rooms, when the game has them (?sewerdungeon: docs/SEWER-DUNGEON.md; the owner, 2026-11-22: "we're going to begin to create the 3D world")
  .concat((VIEW3D_GAME.fp && VIEW3D_GAME.fp.F ? VIEW3D_GAME.fp.F.rooms : []).filter(r => r.id.slice(0, 3) === 'sd_').map(r => r.id))
  // THE HEXAGON GROUND FLOOR's rooms, when the game has them (?hexfloor: docs/FACILITY.md, "The hexagon ground floor")
  .concat((VIEW3D_GAME.fp && VIEW3D_GAME.fp.F ? VIEW3D_GAME.fp.F.rooms : []).filter(r => r.id.slice(0, 3) === 'hx_').map(r => r.id))
  // THE TEST CHAMBER, when the game has it (?testchamber: js/testchamber.js; the owner, 2026-11-23: "a room that has 3D and card battles")
  .concat((VIEW3D_GAME.fp && VIEW3D_GAME.fp.F ? VIEW3D_GAME.fp.F.rooms : []).filter(r => r.id === 'test_chamber').map(r => r.id))
  // THE BATTLE STAGE, when the game has it (the hexagon floor: js/facilitymap.js BATTLE_STAGE_MAP, js/battlestage.js): every card battle is fought there
  .concat((VIEW3D_GAME.fp && VIEW3D_GAME.fp.F ? VIEW3D_GAME.fp.F.rooms : []).filter(r => r.id === 'battle_stage').map(r => r.id));

// a room in full. lab: with what a floor of many rooms needs besides (a round prop's radius, a window's name, the room's label). live: a tile carries its height if it has one, in the
// game's px ([x, y, h]: a floor off the ground floor's level, a staircase's tread), and the room its floor's (base)
function view3dRoomRecord(F, R, lab, live) {
  const G = VIEW3D_GAME, room = F.rooms.find(r => r.id === R);
  // THE ARENA'S BOWL (js/facilitymap.js r_arena_bowl): a room's sunk floor, its height (the game's px, as a tile's) and its middle; null for a room with none
  const bowlOf = id => { const r = (F.ramps || []).find(q => q.zone && q.zone.bowl && (q.rooms || []).includes(id)); if (!r) return null; const B = r.zone.bowl; return { h: r.zone.hB * G.elevPx, c: [(B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2], r: B.round ? B.r : 0, steps: r.zone.steps || 1 }; };   // (r: a ROUND bowl's court radius, 2026-12-18, THE ROUND ARENA: its terraces rings, `steps` drops a tile apart; 0, square on the tiles)
  const strip = o => JSON.parse(JSON.stringify(o, (k, v) => k === 'raw' || k === 'note' ? undefined : v));
  const solid = s => {   // a prop, with the family and the variant of its model the game draws it from (js/propsprites.js)
    const circle = s.shape === 'circle', c = circle ? [s.at[0], s.at[1]] : Array.isArray(s.at) ? [s.at[0], s.at[1]] : [(s.bb[0] + s.bb[2]) / 2, (s.bb[1] + s.bb[3]) / 2];   // (at: a piece's own origin, a corner unit's on its corner)
    const dk = G.psKind(s), seed = G.psHash(String(s.id)), dims = circle ? 'r' + Math.round(s.r * 100) : s.size || (Math.round(s.bb[2] - s.bb[0]) + 'x' + Math.round(s.bb[3] - s.bb[1]));   // (size: a turned piece's own, js/facility.js)
    let variant = null, fam = G.psFamily[dk] || null;
    // THE ARENA'S BOWL KIT (2026-12-13; design/props/models/_arena.js): its boulders and its stadium lamps (the floodlights marked `mast`), the lamps turned to the bowl's middle
    const kit = s.kind === 'boulder' && circle ? 'boulder.' + Math.round(s.r * 100) + '.' + (seed % 6) : s.kind === 'floodlight' && s.mast ? 'mast' : null;
    if (kit) { const bz = bowlOf(s.room); const o = { id: s.id, kind: s.kind, room: s.room, bb: s.bb, c, fam: 'arenakit', variant: kit, cover: !!s.cover, low: !!s.low };
      if (kit === 'mast' && bz) o.face = Math.atan2(bz.c[0] - c[0], bz.c[1] - c[1]); if (lab && circle) o.r = s.r; return o; }
    // THE RESORT PALMS (2026-12-24; the owner, of Circuit Royale's palms: "I want there to be some palm trees in the map... a real polished tree"):
    // the hangout avenue's six planters and the two on the way to the Observation Deck are full palm trees (design/props/models/plant.js
    // palm0..2, three heights/leans in turn); the other plant props stay potted plants. Same props, same footprints: only the model changes.
    const PALMS = { hx_plant_1: 'palm0', hx_plant_2: 'palm1', hx_plant_3: 'palm2', hx_plant_4: 'palm0', hx_plant_5: 'palm1', hx_plant_6: 'palm2', hx_plant_9: 'palm1', hx_plant_10: 'palm0' };
    if (s.kind === 'plant') variant = PALMS[s.id] || (seed % 3 === 0 ? 'd' + (seed % 2) : 'p' + (seed % 4));
    else if (fam) variant = G.psResolve(fam, dk, dims, s.kind === 'relay' || s.kind === 'charger' ? 'on' : null, seed);   // (dk: the kind it is drawn as, six-sided for the cargo FLUX MOVE can move)
    // (a prop of THE SEWER KIT that has states: every state's model is built, and the one the game last set is the one shown: design/style-evolution/round2/chamber.js, view3d/gameview.js propState)
    const sts = fam === 'sewer' || fam === 'clinic' || fam === 'league' ? G.psStates(fam, s.kind, dims) : [], state = sts.length ? (sts.indexOf(G.propState(s.id)) >= 0 ? G.propState(s.id) : sts[0]) : null; if (state) variant = G.psResolve(fam, s.kind, dims, state, seed);
    const o = { id: s.id, kind: s.kind, room: s.room, bb: s.bb, c, fam, variant, cover: !!s.cover, low: !!s.low };
    if (s.id === 'sd_pup_flask') o.moves = true;   // (the flask afloat in Round Junction's pool: a thing of its own, view3d/mudpups.js afloat)
    if (s.flux && !circle) { o.moves = true; const fp = live && typeof fluxPlace === "function" ? fluxPlace(s) : null; if (fp) { o.c = [fp.x, fp.y]; o.dir = fp.two ? fp.dir : 0; o.along = fp.two && Math.round(s.bb[3] - s.bb[1]) > Math.round(s.bb[2] - s.bb[0]) && /\.1x2$/.test(String(variant)) ? 1 : 0; } }   // (a prop FLUX MOVE can move: a thing of its own in the view, on its hex's middle, turned by sixths; `along`: its model was built lying along y)
    if (typeof s.face === 'number') o.face = s.face; if (typeof s.stretch === 'number') o.stretch = s.stretch; if (state) { o.state = state; o.states = sts.map(st => [st, G.psResolve(fam, s.kind, dims, st, seed)]); } if (lab && circle) o.r = s.r; if (s.poly && /^(river|pool|gate|boss_gate)$/.test(s.kind)) o.poly = s.poly.map(q => q.slice()); return o;   // (the lab floor's: a round prop's radius, for where one can walk)
  };
  const cells = []; for (let x = Math.floor(room.bb[0]); x <= Math.ceil(room.bb[2]); x++) for (let y = Math.floor(room.bb[1]); y <= Math.ceil(room.bb[3]); y++) { const r = G.roomAt(x, y, F); if (!r || r.id !== R) continue; const h = live ? G.heightAt(x, y, F) * G.elevPx : 0; cells.push(h ? [x, y, h] : [x, y]); }
  const walls = F.walls.filter(w => w.room === R).map(w => { const o = { a: w.a, b: w.b, kind: w.kind, out: G.wallOut(w, F) }; if (lab && w.window) { o.window = w.window; if (w.divider) o.divider = true; } return o; });   // (out: +1 a near wall, the room behind the face the camera sees; -1 a far wall; window: glass, or with divider a thin solid wall)
  const doors = (F.openings || []).filter(o => o.rooms && o.rooms.includes(R)).map(o => ({ id: o.id, a: o.a, b: o.b, to: o.rooms.find(x => x !== R), door: o.door }));
  const obj = (room.objects || []).find(o => o.type === 'objective');
  const rec = { id: R, poly: room.poly, bb: room.bb, cells, walls, doors, crystal: obj ? obj.at : null,
    fixtures: (F.fixtures || []).filter(f => f.room === R).map(strip), decor: (F.decor || []).filter(d => d.room === R).map(strip), floor: (F.floors || []).find(f => f.room === R) || null,
    solids: F.solids.filter(s => s.room === R).map(solid), style: G.roomStyle[R] || (R.slice(0, 3) === 'sd_' ? G.roomStyle.sewers || null : R.slice(0, 3) === 'hx_' ? G.roomStyle[R.slice(3)] || G.roomStyle.lab_hallway || null : null) };   // (THE HEXAGON GROUND FLOOR's: the look of today's room of its name, else the hallway's)   // (THE SEWER DUNGEON's rooms: the Sewers' own look in 3D, the damp concrete and the checker plate)
  const decks = (F.decks || []).filter(d => d.room === R); if (decks.length) rec.decks = decks.map(d => Object.assign({}, d, { h: d.h * G.elevPx, rise: d.rise.map(q => [q[0], q[1] * G.elevPx]) }));   // (THE BRIDGES over the Central Channel, their heights in the game's px: view3d/channelbridges.js)
  if (room.raw && room.raw.hex_floor) rec.hex = true;
  if (room.raw && room.raw.hex_tiles) rec.hexTiles = true;   // (THE UNDERGROUND's: the hex tiles over its dressed floor, view3d/sewerdress.js; its walls as traced)   // (THE HEXAGON GROUND FLOOR's: its slanted walls built straight, design/style-evolution/live/floor.js)
  if (lab) rec.label = room.label || R; if (live) rec.base = G.roomHeight(R, F) * G.elevPx;
  if (live && bowlOf(R)) rec.bowl = bowlOf(R);   // (THE ARENA'S BOWL: its floor's height, where its marks lie and what stands on it is set: design/style-evolution/live/floor.js)
  if (live && (rec.solids.some(s => s.kind === 'river' || s.kind === 'pool') || rec.decor.some(d => d.kind === 'egg_cluster' || d.kind === 'junk'))) {   // (the Nest's eggs, the dam's junk and its rim, where the 2D puts them: js/facilitysewers.js)
    rec.nest = G.sewerItems(F).filter(it => it.room === R && (it.what === 'egg' || it.what === 'junk' || it.what === 'rim')).map(it => ({ what: it.what, x: it.x, y: it.y, s: it.s, seed: it.seed, u: it.u, w: it.w, half: it.half }));
    rec.dam = G.damPools.filter(id => rec.solids.some(s => s.id === id)); }
  if (live && room.raw && room.raw.structure) rec.structure = room.raw.structure; return rec;   // (structure: 'scaffold', the catwalks and the spur, steel decks: their edges stay steel)
}
// the map the builders take: the Crystal Chamber (the pictures' room), and with `ids` those rooms as one floor (`lab`) with the openings between them.
// live: for the game's own view. The Crystal stands where the game stands it (the middle of its tile: the pictures and the test page have it where the map's note is, half a tile off), and
// an opening the game hangs no door in (a stairway, a way left open, a mouth in the rock: js/facilityplay.js) has none here either.
function view3dMap(F, ids, live) {
  const G = VIEW3D_GAME, CH = F.rooms.some(r => r.id === 'crystal_chamber') ? 'crystal_chamber' : (F.rooms.find(r => (r.objects || []).some(o => o.type === 'objective')) || F.rooms[0]).id, out = { chamber: view3dRoomRecord(F, CH, false),   /* (CH: the Crystal's room; on THE HEXAGON GROUND FLOOR, one room, the floor itself) */ wallH: G.wallH, wallT: G.wallT, pal: G.pal, tile: [G.TILE_W, G.TILE_H], antColour: G.antColour, tank: G.tank };
  if (ids) ids = ids.filter(id => F.byId ? F.byId.has(id) : F.rooms.some(r => r.id === id));   // (only the rooms the map has: with ?hexfloor today's ground floor's are not all there, docs/FACILITY.md)
  if (ids) out.lab = { rooms: ids.map(id => view3dRoomRecord(F, id, true, live)), openings: (F.openings || []).filter(o => o.rooms && o.rooms.some(x => ids.includes(x))).map(o => ({ id: o.id, a: o.a, b: o.b, rooms: o.rooms, door: o.door || null, open: !!o.open })) };
  if (live) { const at = [G.crystal.x, G.crystal.y]; out.chamber.crystal = at; out.live = true;
    if (out.lab) { for (const r of out.lab.rooms) if (r.id === CH) r.crystal = at;
      for (const o of out.lab.openings) { const src = F.openings.find(q => q.id === o.id); if (!src || src.cave || src.open || (F.connections || []).some(c => c.opening === o.id && c.ramp)) o.door = null; } } }
  return out;
}
