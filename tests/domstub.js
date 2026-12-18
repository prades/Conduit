// A browser, and nothing else.
//
// Every other suite hand-builds its sandbox: it declares the handful of game
// globals the code under test happens to touch. That is fine for testing one
// function, but it means a variable the game reads and never declares is
// invisible — the fixture supplies it. That is exactly how the shop removal
// shipped a crash: five perm-bonus scalars lost their declarations, six files
// kept reading them, and three suites were injecting them into the sandbox.
//
// So this stub supplies DOM, timers and storage, and deliberately supplies no
// game state at all. Anything the game needs, the game has to declare.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

// The <script> tags, in the order the page lists them.
function scriptOrder() {
    return fs.readFileSync(path.join(ROOT, 'game.html'), 'utf8')
        .split('\n')
        .map(l => (l.match(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/) || [])[1])
        .filter(Boolean);
}

const stubEl = () => ({
    style: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} },
    textContent: '', innerHTML: '', value: '', checked: false,
    appendChild() {}, removeChild() {}, addEventListener() {}, remove() {},
    getContext: () => stubCtx(), setAttribute() {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    width: 64, height: 64, querySelector: () => stubEl(), querySelectorAll: () => [],
});

const stubCtx = () => new Proxy({}, {
    get(t, k) {
        if (k in t) return t[k];
        if (k === 'canvas') return stubEl();
        return (...a) => {
            if (k === 'createRadialGradient' || k === 'createLinearGradient')
                return { addColorStop() {} };
            if (k === 'createPattern') return {};
            if (k === 'createImageData') return { data: new Uint8ClampedArray(4 * 96 * 96) };
            if (k === 'measureText') return { width: 10 };
            return undefined;
        };
    },
    set(t, k, v) { t[k] = v; return true; },
});

// `store` is handed in so a test can seed localStorage before the page boots,
// which is the only way to exercise the restore-from-save paths.
// `search`: the page's address after the ?, for a suite that needs a switch at boot (the old Sewers' suites: '?oldsewers', js/facilitymap.js OLD_SEWERS_ON).
// THE TESTS' OWN GAME SINCE THE HEXAGON FLOOR BECAME EVERY ADDRESS'S (2026-12-12; docs/HEXAGON-SWITCH-PLAN.md §(e)): with no address given, a suite gets '?tutorial=skip', the hexagon floor
// with the old three followers (electric, core, fire) and the Circuit's tutorial passed, the game most suites test their fights, cards and followers in. Until the switch it was the old floor's
// plain address. A suite that means the plain address (a new game: no follower until one picks you) says so with '' (tests/foundation.js, tests/circuittutorial.js). Since 2026-12-12 (the owner:
// "Now") no suite sets its checks up on the old floor but the address rule's own check (tests/engineplan.js) and the Circuit's (tests/circuit.js, tests/circuittutorial.js); the few checks held
// there for a fault of the hexagon floor's open their own context and say why (tests/facility.js, tests/fluxlab.js).
const TESTS_DEFAULT_SEARCH = '?tutorial=skip';
function makeBrowserSandbox(store = {}, search) {
    if (search === undefined) search = TESTS_DEFAULT_SEARCH;
    const sandbox = {
        console,
        Math, JSON, Date, Object, Array, String, Number, Boolean, Map, Set, WeakMap, Symbol,
        Promise, RegExp, Error, TypeError, Proxy, Reflect,
        Float32Array, Uint8ClampedArray, Int32Array,
        isNaN, isFinite, parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
        setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
        requestAnimationFrame: () => 0,   // never actually start the loop
        // config.js sizes the canvas from the viewport. Without these,
        // canvas.width is undefined and every layout computed from it is NaN.
        innerWidth: 900, innerHeight: 700,
        performance: { now: () => 0 },
        navigator: { hardwareConcurrency: 8, userAgent: 'node', maxTouchPoints: 0 },
        location: { search: search || '', href: 'http://localhost/game.html' + (search || ''), hash: '' },   // a browser always has one (js/attract.js reads ?attract); the page boots the facility
        // No config files on disk here, and the game already handles that.
        fetch: () => Promise.resolve({ ok: false, json: () => Promise.resolve({}) }),
        localStorage: {
            getItem(k) { return k in store ? store[k] : null; },
            setItem(k, v) { store[k] = String(v); },
            removeItem(k) { delete store[k]; },
        },
        document: {
            getElementById: () => stubEl(),
            createElement: () => stubEl(),
            addEventListener() {},
            body: stubEl(),
            documentElement: stubEl(),
            querySelector: () => stubEl(),
            querySelectorAll: () => [],
        },
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    sandbox.window.addEventListener = () => {};
    sandbox.addEventListener = () => {};
    sandbox.window.removeEventListener = () => {};   // (the start's guard against input puts its listeners up and takes them down: js/init.js)
    sandbox.removeEventListener = () => {};
    sandbox.window.visualViewport = null;
    sandbox.getComputedStyle = () => ({ height: '0px' });
    sandbox.AudioContext = function () {
        return { createGain: () => ({ connect() {}, gain: {} }), destination: {} };
    };
    return sandbox;
}

// Numeric constants lifted straight out of js/config.js, for the fixtures that
// evaluate one file in isolation and have to supply its globals by hand.
//
// Read, never restated. Three suites hand-built their sandbox and broke the
// moment generation started reading a new named constant, and hardcoding the
// values in each of them is how a fixture ends up testing a number the game no
// longer uses.
function configNums(names) {
    const src = fs.readFileSync(path.join(ROOT, 'js/config.js'), 'utf8');
    const out = {};
    for (const n of names) {
        const m = src.match(new RegExp(`const\\s+${n}\\s*=\\s*(-?[\\d.]+)`));
        if (!m) throw new Error('js/config.js no longer defines ' + n);
        out[n] = Number(m[1]);
    }
    return out;
}

// The SOURCE of a named top-level function, for the fixtures that evaluate one
// file in isolation and need a helper it calls. Evaluating the real thing beats
// stubbing it: a stub is a second copy of the rule, and this codebase has been
// bitten more than once by the copy that did not get updated.
function fnSource(relFile, name) {
    const src = fs.readFileSync(path.join(ROOT, relFile), 'utf8');
    const at = src.indexOf('function ' + name + '(');
    if (at === -1) throw new Error(relFile + ' has no function ' + name);
    let i = src.indexOf('{', at), depth = 0;
    for (;;) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}') depth--;
        if (depth === 0) break;
        i++;
        if (i >= src.length) throw new Error('unterminated ' + name + ' in ' + relFile);
    }
    return src.slice(at, i + 1);
}

// the same for a suite's real page (a copy of game.html opened in the browser): its address gets '?tutorial=skip' unless it names the tutorial, the website's background, a test room
// or the catalog's stage itself (2026-12-12, the switch to the hexagon floor)
function testPage(url) {
    const u = String(url), q = u.indexOf('?') >= 0 ? u.slice(u.indexOf('?')) : '';
    if (/[?&](tutorial=|attract|fluxlab|testchamber)/.test(q)) return u;
    return u + (q && q !== '?' ? '&' : q === '?' ? '' : '?') + 'tutorial=skip';
}
// (oldFloorPage, which put a suite's real page on the old floor, retired 2026-12-12: no suite's page is on the old floor now)
module.exports = { ROOT, scriptOrder, makeBrowserSandbox, testPage, stubEl, stubCtx, configNums, fnSource };
