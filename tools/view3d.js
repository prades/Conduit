// Makes THE GAME'S 3D VIEW, dist/view3d.js (docs/VIEW-3D.md; the owner, 2026-11-16: "The real game in 3D"). The game fetches it, with vendor/three.min.js, only with its switch on
// (?engine=3d: js/view3d.js), and makes the view from it once the game has started.
//   node tools/view3d.js    dist/view3d.js, from the sources below (the stamp runs it: tools/stamp.js)
// What goes into it, as one function (window.__view3d(opts) gives the view), in this order:
//   the followers' forms (design/evolutions/forms-core.js, forms*.js) and the props' models (design/props/models/*.js): the game's own 3D models, as its bakers load them
//   the reader of the game's map (view3d/gamemap.js), and the map it reads from the running game: the rooms the view builds (VIEW3D_ROOMS)
//   the round 2 kit, chamber and styles (design/style-evolution/round2/), the lab floor's builder (design/style-evolution/live/floor.js), the sewer look (view3d/sewerdress.js: the Sewers' and the sewer dungeon's rooms dressed, 1 FAITHFUL) and the 3D core (view3d/core.js): the look, as the
//   test page has it (lab3d/, tools/lab3d.js)
//   the bakers' table of jobs (design/evolutions/bake.js JOBS: which model, in which colour, posed how, each sprite sheet is baked from), as VIEW3D_JOBS
//   the attacks in 3D (view3d/attacks.js: their registry, the Frost Maw's first; view3d/attacks_fire.js: the fire line's; view3d/attacks_ice.js: the ice line's; view3d/attacks_electric.js: the electric line's; view3d/attacks_toxic.js: the toxic line's; view3d/attacks_flux.js: the flux line's; view3d/attacks_core.js: the core line's; view3d/attacks_bloom.js: the bloom line's; view3d/attacks_water.js: the water line's everyday attacks; view3d/attacks_ground.js: the ground line's everyday attacks; view3d/attacks_tech.js: the Technicians' new Secondaries in a card battle; view3d/attacks_enemy.js: the enemies'), the card battles' Ultimates' fields (view3d/fields.js: drafts, drawn only where the registry draws none: "Approved looks win", the owner, 2026-11-21), the catalog's practice dummy (view3d/dummy.js: drawn only on its stage, js/showcase.js), the Circuit's robot, the Carrier (view3d/robot.js, js/circuit.js), the evolve room (view3d/evolveroom.js: a room of its own on a canvas of its own, js/evolveroom.js) and the view (view3d/gameview.js)
// Comments are taken out by TypeScript's printer, as tools/bundle.js does. Do not edit dist/view3d.js by hand: tests/view3d.js fails when it is behind its sources.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), LAB = require('./lab3d.js');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const R2 = 'design/style-evolution/round2', LIVE = 'design/style-evolution/live', OUT = 'dist/view3d.js';

// the bakers' table: the array literal `const JOBS = [ ... ].filter(...)` in design/evolutions/bake.js, read as it is (it names PI and TAU)
function jobs() {
  const src = rd('design/evolutions/bake.js'), a = src.indexOf('const JOBS = ['), b = a < 0 ? -1 : src.indexOf('\n].filter(', a);
  if (a < 0 || b < 0) throw new Error('design/evolutions/bake.js: its JOBS table was not found');
  const list = new Function('PI', 'TAU', 'return ' + src.slice(a + 'const JOBS = '.length, b) + '\n];')(Math.PI, Math.PI * 2), out = {};
  for (const j of list) { if (!j || typeof j.id !== 'string') throw new Error('a job with no id'); out[j.id] = j; }
  return out;
}
function sources() {
  const S = LAB.sources();
  return { forms: S.forms, models: S.models, map: ['view3d/gamemap.js'], look: [R2 + '/kit.js', R2 + '/chamber.js', R2 + '/styles.js', LIVE + '/floor.js', 'view3d/channelbridges.js', 'view3d/sewerdress.js', 'view3d/ace.js', 'view3d/bodega.js', 'view3d/graftlab.js', 'view3d/core.js'], view: ['design/clay/claypass.js', 'view3d/undergroundstage.js', 'view3d/attacks_fire.js', 'view3d/attacks_ice.js', 'view3d/attacks_electric.js', 'view3d/attacks_toxic.js', 'view3d/attacks_flux.js', 'view3d/attacks_core.js', 'view3d/attacks_bloom.js', 'view3d/attacks_water.js', 'view3d/attacks_ground.js', 'view3d/attacks_rock.js', 'view3d/attacks_metal.js', 'view3d/attacks_tech.js', 'view3d/attacks_smoke.js', 'view3d/attacks.js', 'view3d/lowcam.js', 'view3d/robot.js', 'view3d/clinicbots.js', 'view3d/carrierdoor.js', 'view3d/salvagebot.js', 'view3d/snarebot.js', 'view3d/blazebot.js', 'view3d/promobot.js', 'view3d/beachstage.js', 'view3d/arenaplaces.js', 'view3d/placechange.js', 'view3d/hulamesh.js', 'view3d/hulabot.js', 'view3d/mudpupmesh.js', 'view3d/mudpups.js', 'view3d/flipboard.js', 'view3d/norefundsbody.js', 'view3d/leaguering.js', 'view3d/lair.js', 'view3d/dummy.js', 'view3d/statuses.js', 'view3d/fields.js', 'view3d/elementmarks.js', 'view3d/impacts.js', 'view3d/evolveroom.js', 'view3d/indexstage.js', 'view3d/titlestage.js', 'view3d/gameview.js'] };
}
function build() {
  const S = sources(), ts = LAB.loadTs(), one = f => '/* ' + f + ' */\n' + LAB.strip(ts, rd(f), f) + '\n;\n';
  const version = (rd('js/config.js').match(/BUILD_VERSION = "([^"]+)"/) || [])[1]; if (!version) throw new Error('js/config.js names no build');
  const J = jobs();
  let js = '// GENERATED by tools/view3d.js (the game at build ' + version + '): the game\'s 3D view (docs/VIEW-3D.md). ' + (ts ? 'Without its sources\' comments. ' : '') + 'Do not edit: change the sources and run node tools/view3d.js.\n';
  js += 'window.__view3d = function (opts) {\n' + S.forms.map(one).join('');
  js += 'if (!T.Pass) T.Pass = class {};\n';
  js += 'const px = h => h / 73.48469228349533, PROPS = {};\n(function () {\n' + S.models.map(one).join('') + '})();\n{\n';
  js += S.map.map(one).join('') + 'const map = view3dMap(VIEW3D_GAME.fp.F, VIEW3D_ROOMS, true);\n';
  js += S.look.map(one).join('') + 'const VIEW3D_JOBS = ' + JSON.stringify(J) + ';\n' + S.view.map(one).join('') + 'return GAMEVIEW;\n}\n};\n';
  return { js, version, hash: crypto.createHash('sha1').update(js).digest('hex').slice(0, 10), files: S.forms.concat(S.models, S.map, S.look, S.view, ['design/evolutions/bake.js']), jobs: Object.keys(J).length, stripped: !!ts };
}
function write() { const b = build(); fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true }); fs.writeFileSync(path.join(ROOT, OUT), b.js); return b; }
module.exports = { build, write, sources, jobs, OUT };
if (require.main === module) {
  const b = write();
  console.log(OUT + ': ' + b.files.length + ' sources, ' + b.jobs + ' jobs, ' + (b.js.length / 1024).toFixed(0) + ' KB' + (b.stripped ? ' (comments out)' : ' (TypeScript not found: comments kept)') + ', fingerprint ' + b.hash + ', the game at build ' + b.version);
}
