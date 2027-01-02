// AN UPDATE IS READY (js/updatecheck.js; docs/WEBSITE.md, "An update is ready"). The owner, 2027-01-02, of the game kept on an iPad's home screen: "I already have a PWA it would be great if it had
// the ability to show when an update is available to download".
// WHY IT IS NEEDED: a game opened from the home screen is not loaded again when it is opened again: the iPad brings back the page it had, so a player can play an old build for days and never
// know a new one is out. Nothing told them.
// HOW: the bundler writes the build's name into a tiny file beside the game, dist/build.json (tools/bundle.js, so every stamp). The running game asks for that file, never from a kept copy:
// a little after it starts, each time its page comes back into view (the home screen's icon tapped again), and every few minutes while it is open. If the name there is not the build that is
// running, a small glass plate comes up low in the middle of the screen, above the squad's bar: UPDATE AVAILABLE / TAP TO UPDATE. It only tells: nothing is loaded again until the player taps it.
// A TAP: the game is saved, the page is fetched afresh (so the browser's kept copy is the new one) and the page is loaded again. If that brings the same build (the new one not yet everywhere),
// the plate does not come back for that build in this sitting (UPDATE_CHECK.triedKey), so a tap can never go round in a circle.
// NOT IN A BATTLE: the plate is hidden while a card battle is on and comes back when it is over, so a tap never throws a battle away.
// ONLY FOR PLAYERS: over the web, not the website's background (?attract). In a test or from a file on disk nothing is asked for.
// THE NUMBERS AND THE WORDS ARE THE AGENT'S, PROVISIONAL: first 15 s after the start, then every 10 minutes, and 2 s after the page comes back into view.
const UPDATE_CHECK = { file: "dist/build.json", first: 15000, every: 600000, back: 2000, watch: 1000, wait: 4000, word: "UPDATE AVAILABLE", sub: "TAP TO UPDATE", busy: "UPDATING", triedKey: "conduit_fp_update_tried" };
const _upd = { found: null, busy: false, el: null, asked: 0, timer: null, started: false };
function updateCheckOn() { try { return typeof location !== "undefined" && location.protocol === "https:" && !/[?&]attract\b/.test(location.search || "") && typeof fetch === "function"; } catch (e) { return false; } }
// the build a fetched dist/build.json names, or null (anything else: a page of an error, a half file)
function updateBuildOf(text) { try { const o = typeof text === "string" ? JSON.parse(text) : text, b = o && o.build; return typeof b === "string" && /^20\d\d-\d\d-\d\d[a-z]{1,3}$/.test(b) ? b : null; } catch (e) { return null; } }
function _updTried() { try { return sessionStorage.getItem(UPDATE_CHECK.triedKey); } catch (e) { return null; } }
// a build was read: another than the one running (and not one a tap already tried to fetch in this sitting) is an update
function updateFound(b) {
    if (!b || typeof BUILD_VERSION === "undefined" || b === BUILD_VERSION) { _upd.found = null; updateShow(); return false; }
    if (b === _updTried()) return false;
    _upd.found = b; updateShow(); return true;
}
// ask now (a promise of whether an update was found); never throws, never from a kept copy
function updateCheckNow() {
    _upd.asked++;
    try { return fetch(UPDATE_CHECK.file + "?t=" + Date.now(), { cache: "no-store" }).then(r => (r && r.ok ? r.text() : null)).then(t => updateFound(updateBuildOf(t)), () => false); } catch (e) { return Promise.resolve(false); }
}
function updateHidden() { return !_upd.found || (typeof cardBattleActive === "function" && cardBattleActive()); }   /* (not in a battle) */
function updateShow() {
    if (typeof document === "undefined" || !document.createElement || !document.body) return;
    if (!_upd.el) { if (!_upd.found) return; const b = document.createElement("button"); b.id = "updateNote"; b.type = "button"; b.onclick = updateNow; document.body.appendChild(b); _upd.el = b; }
    const b = _upd.el, want = (_upd.busy ? UPDATE_CHECK.busy : UPDATE_CHECK.word) + "|" + (_upd.busy ? "" : UPDATE_CHECK.sub);
    if (b._words !== want) { b._words = want; b.innerHTML = "<b>" + (_upd.busy ? UPDATE_CHECK.busy : UPDATE_CHECK.word) + "</b>" + (_upd.busy ? "" : "<small>" + UPDATE_CHECK.sub + "</small>"); }
    const on = !updateHidden(); if (b._on !== on) { b._on = on; b.className = on ? "on" : ""; }
}
// the tap: save, fetch the page afresh, load it again (once)
function updateNow() {
    if (_upd.busy || !_upd.found) return false; _upd.busy = true; updateShow();
    try { if (typeof facilitySaveWrite === "function") facilitySaveWrite(); } catch (e) {}
    try { sessionStorage.setItem(UPDATE_CHECK.triedKey, _upd.found); } catch (e) {}
    let gone = false; const go = () => { if (gone) return; gone = true; try { location.reload(); } catch (e) {} };
    try { fetch(location.pathname + location.search, { cache: "reload" }).then(go, go); } catch (e) { go(); }
    setTimeout(go, UPDATE_CHECK.wait); return true;
}
function updateCheckStart() {
    if (_upd.started || !updateCheckOn()) return false; _upd.started = true;
    setTimeout(updateCheckNow, UPDATE_CHECK.first); _upd.timer = setInterval(() => { if (typeof document === "undefined" || !document.hidden) updateCheckNow(); }, UPDATE_CHECK.every);
    setInterval(() => { if (_upd.found) updateShow(); }, UPDATE_CHECK.watch);   /* (in and out of a battle) */
    if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(updateCheckNow, UPDATE_CHECK.back); });
    if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("pageshow", ev => { if (ev && ev.persisted) setTimeout(updateCheckNow, UPDATE_CHECK.back); });
    return true;
}
updateCheckStart();
