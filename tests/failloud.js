// FAIL LOUD (2026-12-12; the owner: "Yes" to fail-loud handlers in the suites that swallowed unhandled rejections). A suite used to start with
// process.on('unhandledRejection', () => {}): a throw outside a check was swallowed, and node exited 0 with checks unrun, so the run counted the suite as passing.
// Now (the pattern tests/levels.js set): an unhandled rejection or an uncaught error prints a FAIL and the suite exits non-zero; its main block's own throw is caught the same way.
//   const { failLoud, failLoudCatch, failLoudExit } = require('./failloud.js'); failLoud();
//   (async () => { ...; failLoudExit(failures); })().catch(failLoudCatch);
function failLoud() {
    process.on('unhandledRejection', e => { console.log('\n  FAIL unhandled rejection — ' + (e && e.stack || e)); process.exitCode = 1; });
    process.on('uncaughtException', e => { console.log('\n  FAIL uncaught error — ' + (e && e.stack || e)); process.exitCode = 1; process.exit(1); });
}
// the main block threw: say so, and fail
function failLoudCatch(e) { console.log('\n  FAIL the suite threw — ' + (e && e.stack || e)); process.exit(1); }
// the end: non-zero when a check failed or anything above was caught
function failLoudExit(failures) { process.exit(failures || process.exitCode ? 1 : 0); }
module.exports = { failLoud, failLoudCatch, failLoudExit };
