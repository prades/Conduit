// ─────────────────────────────────────────────────────────
//  THE QUEST LINE: TWO SHOWS (docs/QUEST-LINE.md) — what there is to do after the tutorial, and what the Crystal says about it
// ─────────────────────────────────────────────────────────
// ASKED (the owner, 2027-01-01): "I need you to hone in and dedicate yourself to figuring out a quest and storyline that can be implemented into the game. The other quest system that follows the story as it is
// so far as it lets the player go after the tutorial." Picked the same day: "STORY: yes, that's it", "BOARD: four wins", "UNDERGROUND: no hint", "QUEST LINE: build it now"; of the board first
// "BOARD: A, the marquee", then "I don't like the marquee [...] I like the second one more" (B, the flip board), "BOARD SPOT: yes, there", "CHAPTER 2: THE LOUDER SHOW". Nobody signs the board (the owner, 2027-01-02: "I don't wanna have it to where you draw your name").
//   CHAPTER 1, GET ON THE BOARD   upstairs: look at the board (js/flipboard.js), BLAZE's two scenes (js/blaze.js), beat CORE, TOXIC, ELECTRIC and FLUX CARRIER once each (a WIN turns up beside each): the fourth is the end of it.
//   CHAPTER 2, THE LOUDER SHOW    The Underground's: SUDS, PUDDLES, SIDE QUEST's offer, the three drains, opening night (js/mudpup.js, js/league.js, js/snare.js: their own words come first, as ever). QUESTS says
//                                 nothing of it until you have gone down by yourself, and then only what you have done and what is next.
//   CHAPTER 3, THE BEGINNER TOURNAMENT   once the four WINs are up: TOASTY, BLAZE and PROMO in the arena (js/tournament.js).
// A STEP IS DONE WHEN THE GAME SAYS SO: read off what is saved already (who is beaten, the quests' records), so a game saved before this opens at the right step. Its own record is small: questState("story").
// WHAT THERE IS TO DO NOW (js/tutorial.js objectiveCurrent) goes by where you are: The Underground's chapter down there, the Circuit's up here; QUESTS (js/questbox.js) lists both under it and is never empty.
// The Crystal's words are the draft the owner passed with the story; the ones marked (the agent's) and every number here are PROVISIONAL.
const STORY = {
    col: "#ffce5e", under: "#b06cff",
    told: 600,                 // frames after the tutorial (or after a game is loaded) before the Crystal sends you to the board
    near: 4.6,                 // tiles: how near the board you have looked at it
    ring: 90, ringSee: 15,     // the ring at the board's foot while there is something to do at it: how often (frames), from how far (tiles)
    quiet: 90,                 // frames with nobody talking before the Crystal speaks
    flick: 130,                // frames the lights upstairs stutter
    lines: {
        told: "Oh! One more thing. See my big board? That's where the WINs go. Go and look!",
        board: "This is THE BOARD. Beat a robot, and up goes a WIN.",
        four: "CORE, TOXIC, ELECTRIC and FLUX. Beat all four.",
        some: n => "CORE, TOXIC, ELECTRIC and FLUX. Beat all four. You have " + n + " already!",                    // (the agent's: a game with some of them beaten before)
        all: "CORE, TOXIC, ELECTRIC and FLUX. You beat all four already?! Look at all those WINs!",                // (the agent's)
        you: "?", top: "The top one? Nobody asks about that one.",
        stamps: ["One! The crowd is on its feet. I forgot to buy chairs.", "Two! I felt that one in my speakers!", "Three! One more. I can hardly look!", "FOUR! Look at that. It's official."],
        lights: "Who turned my lights down? TOASTY?", toasty: "Why is it ALWAYS me?!",
    },
};
const _qs = { F: null, t0: 0, quiet: 0, down: false, flickAt: -1e9, up: 0 };   // (this moment's: nothing of it is saved)
function storyState() { return questState("story"); }
// the quest line is on: the hexagon floor, the tutorial over (its starter deck picked)
function storyOn() { return typeof circuitOn === "function" && circuitOn() && typeof _fp !== "undefined" && !!_fp && !!_fp.F && typeof player !== "undefined" && !!player && typeof _ci !== "undefined" && !(typeof circuitTutorialOn === "function" && circuitTutorialOn()) && !_stOldTut(); }
function _stOldTut() { const S = _fp.tut && _fp.tut.script; return !!S && typeof TUT_STEPS !== "undefined" && S.step < TUT_STEPS.length; }   // (the old floor's tutorial, which only the tests still run: its objectives come first)
function storyReset() { Object.assign(_qs, { F: null, t0: 0, quiet: 0, down: false, flickAt: -1e9, up: 0 }); }
function _stF() { return typeof frame !== "undefined" ? frame : 0; }
function _stNow() { return Math.max(1, typeof techClock === "number" ? techClock : _stF()); }
function _stDown() { return typeof _lgDown === "function" && _lgDown(); }
function _stBeaten(id) { const r = typeof circuitRobots === "function" ? circuitRobots().find(q => q.id === id) : null; return !!(r && r.beaten); }
function _stLeague() { return typeof leagueState === "function" ? leagueState() : {}; }
function _stPup() { return typeof mudpupState === "function" ? mudpupState() : {}; }
const _stName = id => String(id).replace("carrier_", "").toUpperCase();
function _stList(L) { return L.length < 2 ? L.join("") : L.slice(0, -1).join(", ") + " AND " + L[L.length - 1]; }

// ── THE CHAPTERS ── each step: its id, its title (QUESTS' list), its words and hint (the objective), done(). `hush`: only what is done and what is next is listed
const STORY_CHAPTERS = [
    { id: "board", n: 1, title: "GET ON THE BOARD", col: STORY.col, open: () => true, steps: [
        { id: "look", title: "LOOK AT THE BIG BOARD", text: "THAT IS WHERE THE WINS GO.", hint: "ON THE WALL OF THE MAIN HALLWAY, BESIDE THE WATER.", done: () => storyState().seenAt > 0 },
        { id: "form", title: "SEE WHAT BLAZE WANTS", text: "HE IS WAITING AT THE BOARD.", hint: "IN THE MAIN HALLWAY, BESIDE THE WATER.", when: () => storyState().formAt > 0 || (typeof blazeBoardDue === "function" && blazeBoardDue()), done: () => storyState().formAt > 0 },   // (js/blaze.js: three of the four beaten and three followers; the words are the agent's)
        { id: "four", title: () => "BEAT THE FOUR ROBOTS  \u00b7  " + boardCount() + "/4", text: () => (boardCount() ? "STILL TO BEAT: " : "BEAT ") + _stList(BOARD.four.filter(id => !_stBeaten(id)).map(_stName)) + ".", hint: "THEY WALK THE MAIN HALLWAY, TWO AT A TIME. WALK UP TO ONE.", done: () => boardCount() >= 4 } ] },
    { id: "louder", n: 2, title: "THE LOUDER SHOW", col: STORY.under, hush: true, open: () => storyState().downAt > 0, steps: [
        { id: "suds", title: "BEAT SUDS", text: "SUDS KEEPS THE WATER PURE DOWN HERE. HE WANTS A BATTLE.", hint: "THE PURIFICATION CHAMBER.", done: () => _stBeaten("suds") || _stPup().pupAt > 0 },
        { id: "pup", title: "HELP SUDS WITH PUDDLES", text: "SUDS IS LISTENING TO THE WATER. LOOK AROUND DOWN HERE WHILE HE DOES.", hint: "HE WILL CALL YOU THROUGH THE PIPES.", done: () => _stPup().pupAt > 0 },
        { id: "offer", title: "HEAR SIDE QUEST OUT", text: "SIDE QUEST IS UP ON THE RAIL, AND HE HAS SOMETHING TO SAY.", hint: "ROUND JUNCTION.", done: () => _stLeague().yesAt > 0 || _stLeague().leftAt > 0 || _stLeague().openAt > 0 },
        { id: "league", title: () => _stLeague().leftAt ? "THE LEAGUE, WITHOUT YOU" : "CLEAR THE THREE DRAINS", text: () => _stLeague().leftAt ? _stWithout() : "CLEAR THE THREE DRAINS FOR SIDE QUEST.", hint: "", done: () => _stLeague().doneAt > 0 || _stLeague().openAt > 0 },
        { id: "night", title: "OPENING NIGHT: BEAT SNARE", text: "SNARE IS WAITING AT THE RING. TELL SIDE QUEST YOU ARE READY.", hint: "ROUND JUNCTION.", done: () => _stLeague().nightAt > 0 } ] },
    { id: "beginner", n: 3, title: "THE BEGINNER TOURNAMENT", col: STORY.col, open: () => storyState().seenAt > 0 && boardCount() >= 4, steps: [
        { id: "m1", title: "MATCH 1: TOASTY", text: () => tourneyAt() ? "HE PLAYS HIS OWN CARDS TONIGHT." : "THE BEGINNER TOURNAMENT IS OPEN. BRING THREE FOLLOWERS.", hint: "THE ARENA.", done: () => _stCup() || tourneyAt() > 1 },   // (the words are the agent's)
        { id: "m2", title: "MATCH 2: BLAZE", text: "HE BURNS HIS OWN CARDS TO HIT HARDER. OUTLAST HIM.", hint: "THE ARENA.", done: () => _stCup() || tourneyAt() > 2 },
        { id: "m3", title: "THE FINAL: PROMO", text: "THREE SPONSORS, AND THEIR LOGOS ARE ON ITS CHEST. LOOK, THEN CHANGE YOUR DECK IF YOU LIKE.", hint: "THE ARENA.", done: () => _stCup() } ] },
];
function _stWithout() { const n = Math.max(0, (typeof LEAGUE !== "undefined" ? LEAGUE.wins : 3) - (_stLeague().wins | 0)); return n > 0 ? "SIDE QUEST IS BUILDING HIS LEAGUE WITHOUT YOU. WIN " + n + " MORE BATTLE" + (n === 1 ? "" : "S") + ", THEN COME BACK DOWN." : "SIDE QUEST'S LEAGUE IS ABOUT TO OPEN. GO UP, THEN COME BACK DOWN."; }
function _stCup() { return typeof tourneyState === "function" && tourneyState().wonAt > 0; }   // (the Beginner tournament won)
const _stT = v => typeof v === "function" ? v() : v;
function storyChapter(id) { return STORY_CHAPTERS.find(c => c.id === id) || null; }
function _stSteps(c) { return c.steps.filter(s => !s.when || s.when()); }   // (a step with a `when` is there only from then on)
function storyStep(c) { const L = _stSteps(c), i = L.findIndex(s => !s.done()); return i < 0 ? L.length : i; }
function storyChapterNow() {   // the chapter of where you are: The Underground's down there, the Circuit's first unfinished one up here
    if (!storyOn()) return null; if (_stDown()) return storyChapter("louder"); const up = STORY_CHAPTERS.filter(c => c.id !== "louder" && c.open()); return up.find(c => storyStep(c) < _stSteps(c).length) || up[up.length - 1];
}
// THE OBJECTIVE (js/tutorial.js objectiveCurrent, after the tutorial's, an egg's, SUDS's and the league's own)
function storyObjective() {
    const c = storyChapterNow(); if (!c) return null; const i = storyStep(c), s = _stSteps(c)[i];
    if (!s && c.id === "beginner") return { key: "story:beginner:done", title: c.title, body: "YOU WON IT. THE ARENA'S DOORS STAY OPEN IF YOU WANT TO DO IT AGAIN.", hint: "THE ARENA.", col: c.col };   // (what comes after it is not built)
    if (!s) return { key: "story:" + c.id + ":done", title: c.title, body: "SNARE WANTS A REMATCH, AND A CARD RIDES ON IT.", hint: "ROUND JUNCTION.", col: c.col };   // (chapter 2 over: the ladder after it is not built)
    return { key: "story:" + c.id + ":" + s.id + (s.id === "four" ? boardCount() : ""), title: _stT(s.title), body: _stT(s.text), hint: _stT(s.hint), col: c.col };
}
// ITS STEPS (js/questbox.js questBoxSections): each chapter you have started, the one of where you are first; one that is over is its title and a tick
function storySections() {
    if (!storyOn()) return []; const now = storyChapterNow(), L = STORY_CHAPTERS.filter(c => c.open()).sort((a, b) => (b === now) - (a === now) || a.n - b.n);
    return L.map(c => { const S = _stSteps(c), i = storyStep(c), over = i >= S.length, t = "CHAPTER " + c.n + "  \u00b7  " + c.title;
        return { id: "story:" + c.id, title: over ? t + "  \u2713" : t, col: c.col, steps: over ? [] : S.slice(0, c.hush ? i + 1 : S.length).map((s, k) => ({ mark: k < i ? "\u2713" : k === i ? "\u25b6" : "\u25cb", text: _stT(s.title) })) }; });
}

// ── THE CRYSTAL SPEAKS ── once a turn of the story, never in a battle and never over somebody else
function _stSay(text, o) { _qs.quiet = 0; return typeof dialogueSay === "function" ? dialogueSay("crystal", text, Object.assign({ key: "story:" + String([].concat(text)[0]).slice(0, 20), group: "story" }, o || {})) : null; }
function _stBusy() { return (typeof _lgBusy === "function" && _lgBusy()) || (typeof boardOpen !== "undefined" && boardOpen) || (typeof dialogueCurrent === "function" && !!dialogueCurrent()) || (typeof dialoguePaused === "function" && dialoguePaused()); }
function storyLook() {   // you have stood at the board (or opened it): what it is, and the line nobody asks about
    const Q = storyState(); if (Q.seenAt || !storyOn()) return false; const n = boardCount(), L = STORY.lines; Q.seenAt = _stNow(); Q.stamps = Math.max(Q.stamps, n); if (!Q.toldAt) Q.toldAt = Q.seenAt;
    _stSay([L.board, n >= 4 ? L.all : n ? L.some(n) : L.four]); if (typeof dialogueSay === "function") dialogueSay("player", L.you, { key: "story:you", group: "story" }); const D = n >= 4 && typeof tourneyTold === "function" ? tourneyTold(true) : null; _stSay(D ? [L.top, D] : L.top);
    if (typeof facilitySaveWrite === "function") facilitySaveWrite(); return true;
}
// THE LIGHTS UPSTAIRS: how bright, 1 as ever (the 3D view: view3d/gamemap.js `flick`, view3d/flipboard.js). They stutter once, the first time you come up after SIDE QUEST's league took the power
function storyFlick() { const t = _stF() - _qs.flickAt; if (t < 0 || t >= STORY.flick || _qs.down) return 1; if (_qs.calm === undefined) _qs.calm = typeof matchMedia === "function" && !!(matchMedia("(prefers-reduced-motion: reduce)") || {}).matches;
    if (_qs.calm) return 1 - 0.45 * Math.sin(Math.PI * t / STORY.flick); return [1, 0.45, 0.9, 0.3, 0.3, 0.75, 0.5, 0.35, 0.6, 0.55, 0.85, 0.7, 1][Math.floor(t / 10)]; }
function storyTick() {
    if (!storyOn() || typeof dialogueSay !== "function") return; const Q = storyState(), f = _stF(); if (_qs.F !== _fp.F || f < _qs.t0) { storyReset(); _qs.F = _fp.F; _qs.t0 = f; }
    const down = _stDown(); if (down !== _qs.down) { _qs.down = down; _qs.up = f; } if (down && !Q.downAt) Q.downAt = _stNow();
    if (_stBusy()) { _qs.quiet = 0; return; } _qs.quiet++; if (down) return; const B = typeof boardView === "function" ? boardView() : null; if (!B) return; const d = Math.hypot(player.x - B.x, player.y - B.y), n = boardCount();
    if (!Q.seenAt && d < STORY.ringSee && f % STORY.ring === 0 && typeof elementEffects !== "undefined") elementEffects.push({ type: "ring", x: B.x, y: B.y + 1.1, radius: 1.5, color: STORY.col, life: 44 });
    if (!Q.seenAt && d <= STORY.near) { storyLook(); return; } if (_qs.quiet < STORY.quiet) return;
    if (!Q.toldAt && !Q.seenAt && f - _qs.t0 > STORY.told && typeof circuitTutorialBeat === "function" && /^(done|won)$/.test(String(circuitTutorialBeat()))) { Q.toldAt = _stNow(); _stSay(STORY.lines.told); return; }
    if (n > Q.stamps && (Q.toldAt || Q.seenAt)) { Q.stamps = n; const D = n >= 4 && typeof tourneyTold === "function" ? tourneyTold(true) : null; _stSay(D ? [STORY.lines.stamps[3], D] : STORY.lines.stamps[n - 1]); return; }
    if (!Q.lightsAt && f - _qs.up > 240 && typeof leagueBuilt === "function" && leagueBuilt()) { Q.lightsAt = _stNow(); _qs.flickAt = f; _stSay(STORY.lines.lights); const r = circuitRobots().find(q => q.id === "carrier_fire"); if (r) dialogueSay(circuitSpeaker(r), STORY.lines.toasty, { key: "story:toasty", group: "story" }); }
}
