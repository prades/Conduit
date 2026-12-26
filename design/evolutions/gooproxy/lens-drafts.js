// THE GOO PROXY's LENS, round 2 (docs/OPEN-QUESTIONS.md). The owner, 2026-12-26, of round 1's THE LENS: "Still work on the lens idea I want to look like it's refracting a crystal that can't be seen. It's like
// another dimension." So the crystal is never drawn: a ray of light is followed into it, off its inner faces and out, and only what lies behind it is seen, cut up and moved, its colours a little apart at the cuts.
//   A THE WINDOW: the ring is a window on another place; the crystal is in there. B THE BREACH: the crystal comes out of the window, both ways. C THE CUT BALL: no window: the ball of goo sits in the crystal,
//   and only the ball is seen, in pieces. D ALL OF IT: the window, the crystal coming out of it, the ball in pieces inside.
// Drafts: nothing in the game loads this file; every shape and number is the agent's. The ring stands in x and y, its front +z.
const LENS_KIT = T => {
  const K = GOO_KIT(T), V = K.V, R0 = 0.262;
  // the crystal: a long gem through the ring, front to back, its cut a little uneven; its faces as planes [x, y, z, how far out]
  const planes = (r, len, sl, tab) => { const L = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.22, w = [0, 0.05, -0.04, 0.03, -0.05, 0.02][i], c = Math.cos(a), s = Math.sin(a); L.push([c, s, 0, r * (1 + w)]); for (const z of [1, -1]) { const b = a + z * 0.12, n = V(Math.cos(b), Math.sin(b), z * (sl + w)).normalize(); L.push([n.x, n.y, n.z, len * n.z * z]); } } if (tab) for (const z of [1, -1]) { const n = V(0.05, 0.2, z).normalize(); L.push([n.x, n.y, n.z, len * tab]); } return L; };
  // its solid: each plane's face cut down by all the others
  const solid = L => { const P = [], N = []; for (const p of L) { const n = V(p[0], p[1], p[2]), u = Math.abs(n.y) < 0.9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0).cross(n).normalize(), v = n.clone().cross(u), c = n.clone().multiplyScalar(p[3]); let F = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(q => c.clone().addScaledVector(u, q[0]).addScaledVector(v, q[1]));
      for (const q of L) { if (q === p || !F.length) continue; const m = V(q[0], q[1], q[2]), O = []; F.forEach((a, i) => { const b = F[(i + 1) % F.length], da = m.dot(a) - q[3], db = m.dot(b) - q[3]; if (da <= 0) O.push(a); if ((da < 0) !== (db < 0) && Math.abs(da - db) > 1e-9) O.push(a.clone().lerp(b, da / (da - db))); }); F = O; }
      for (let i = 1; i < F.length - 1; i++) for (const w of [F[0], F[i], F[i + 1]]) { P.push(w.x, w.y, w.z); N.push(n.x, n.y, n.z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
  const f = x => x.toFixed(5);
  // what is seen: `far` the other place is behind it (else the room: left clear), `ball` the ball of goo in the middle, `cut` the crystal is entered at this very surface (else it waits behind the window)
  const mat = (L, o) => { const m = new T.ShaderMaterial({ side: T.DoubleSide, transparent: !o.far, toneMapped: false, uniforms: { uT: { value: 0 }, uC: { value: V(0, 0, 1) }, uD: { value: V(0, 0, -1) }, uO: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN;\n#include <common>\nvoid main() { vP = position; vN = normal;\n#include <begin_vertex>\n#include <project_vertex>\n}',
    fragmentShader: `varying vec3 vP; varying vec3 vN; uniform vec3 uC, uD; uniform float uT, uO;
#include <common>
const vec3 CC = vec3(0.0, ${f(-0.55 * Math.abs(o.back || 0))}, ${f(o.back || 0)});   // (behind the window, set low: the battle camera looks down through it)
// where a ray inside the crystal leaves it: how far, and that face
float leave(vec3 p, vec3 d, out vec3 n) { float t = 9.0; n = vec3(0.0); float q, k;
${L.map(p => `  k = dot(d, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])})); if (k > 1e-5) { q = (${f(p[3])} - dot(p, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}))) / k; if (q < t) { t = q; n = vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}); } }`).join('\n')}
  return max(t, 0.0); }
// where a ray outside enters it (or -1)
float enter(vec3 p, vec3 d, out vec3 n) { float a = 0.0, b = 9.0, k, q; n = vec3(0.0);
${L.map(p => `  k = dot(d, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])})); q = (${f(p[3])} - dot(p, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}))) / k; if (k > 0.0) b = min(b, q); else if (q > a) { a = q; n = vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}); }`).join('\n')}
  return a < b && a > 0.0 ? a : -1.0; }
float dia(vec2 q, float w, float h) { q = abs(q); return pow(max(0.0, 1.0 - q.y / h), 1.25) * w - q.x; }   // its thin diamond (inside, over 0)
vec3 band(float v) { vec3 c = vec3(0.004, 0.001, 0.016); c = mix(c, vec3(0.022, 0.003, 0.10), smoothstep(0.30, 0.33, v)); c = mix(c, vec3(0.085, 0.008, 0.42), smoothstep(0.52, 0.55, v)); c = mix(c, vec3(0.24, 0.035, 0.85), smoothstep(0.72, 0.75, v)); return mix(c, vec3(0.62, 0.30, 1.0), smoothstep(0.90, 0.92, v)); }
// the other place: slow bands of its goo, a floor and a sky of hexagons running off to nowhere, an eye far in
vec3 place(vec3 p, vec3 d) { vec3 q = d * 2.1 + p * 1.2; q += 0.55 * sin(q.yzx * 1.9 + vec3(0.0, 1.3, 2.1) + uT * 0.35); q += 0.32 * sin(q.zxy * 3.1 + vec3(1.0, 0.2, 0.7) - uT * 0.25);
  vec3 c = band(0.40 + 0.34 * sin(q.x * 2.0 + q.y * 1.4) + 0.2 * sin(q.z * 2.6 - q.y));
  vec3 u = normalize(p * 0.5 + d) * 9.0, w = floor(u), z = fract(u) - 0.5; float a0 = fract(sin(dot(w, vec3(12.9, 78.2, 37.7))) * 43758.5); if (a0 > 0.86) c = mix(c, vec3(0.8, 0.7, 1.0), smoothstep(0.13, 0.07, length(z)));
  if (abs(d.y) > 0.02) { float s = (d.y > 0.0 ? 0.6 : -0.6) - p.y, t = s / d.y; if (t > 0.0) { vec2 g = (p + d * t).xz * 3.2; vec2 r = vec2(1.0, 1.7320508), a = mod(g, r) - r * 0.5, b = mod(g - r * 0.5, r) - r * 0.5; vec2 h = dot(a, a) < dot(b, b) ? a : b; h = abs(h); float e = 0.5 - max(dot(h, vec2(0.5, 0.8660254)), h.x); c = mix(c, vec3(0.45, 0.2, 1.0), smoothstep(0.045, 0.02, e) * smoothstep(2.6, 0.4, t) * 0.75); } }
  float side = d.z < 0.0 ? -0.62 : 0.62, t = (side - p.z) / d.z; if (t > 0.0) { vec2 g = (p + d * t).xy; float k = dia(g, 0.062, 0.205); c = mix(c, vec3(0.95, 0.88, 1.0), smoothstep(-0.003, 0.003, k)); c = mix(c, vec3(0.012, 0.0, 0.03), smoothstep(-0.003, 0.003, dia(g, 0.018, 0.135))); }
  return c; }
// the ball of goo in the middle of it
bool ball(vec3 p, vec3 d, float far, out vec3 c) { const float R = 0.125; float b = dot(p, d), k = b * b - dot(p, p) + R * R; if (k < 0.0) return false; float t = -b - sqrt(k); if (t < 0.0 || t > far) return false; vec3 n = (p + d * t) / R; float l = dot(n, normalize(vec3(0.35, 0.8, 0.45)));
  c = mix(vec3(0.05, 0.004, 0.30), vec3(0.13, 0.012, 0.66), smoothstep(-0.15, -0.05, l)); c = mix(c, vec3(0.30, 0.06, 0.95), smoothstep(0.55, 0.62, l)); c = mix(c, vec3(0.75, 0.55, 1.0), smoothstep(0.972, 0.98, l));
  vec2 g = vec2(n.x, n.y - 0.3); if (abs(n.z) > 0.05) { c = mix(c, vec3(0.97, 0.92, 1.0), smoothstep(-0.01, 0.01, dia(g, 0.25, 0.78))); c = mix(c, vec3(0.012, 0.0, 0.03), smoothstep(-0.01, 0.01, dia(g, 0.075, 0.5))); } return true; }
vec4 see(vec3 p, vec3 d, float ior) { vec3 n, c; float t;
  ${o.cut ? 'n = normalize(vN); if (dot(n, d) > 0.0) n = -n;' : 't = enter(p - CC, d, n); if (t < 0.0) return vec4(place(p, d), 1.0); p += d * t;'}
  p -= CC; d = refract(d, n, 1.0 / ior);
  for (int i = 0; i < 4; i++) { t = leave(p, d, n);
${o.ball ? '    if (ball(p, d, t, c)) return vec4(c, 1.0);' : ''}
    p += d * t; vec3 q = refract(d, -n, ior); if (dot(q, q) > 0.01) { d = q; break; } d = reflect(d, -n); }
  return ${o.far ? 'vec4(place(p + CC, d), 1.0)' : 'vec4(0.0)'}; }
void main() { vec3 d = normalize(mix(vP - uC, uD, uO)); vec4 r = see(vP, d, 1.425), g = see(vP, d, 1.44), b = see(vP, d, 1.455);
  gl_FragColor = vec4(r.r, g.g, b.b, max(r.a, max(g.a, b.a)));${o.far ? '' : `
  // (nothing behind it but the room: a breath of light on the faces that catch it, no more)
  float s = pow(max(0.0, dot(reflect(d, normalize(vN) * -sign(dot(vN, d))), normalize(vec3(0.3, 0.75, 0.6)))), 14.0); if (gl_FragColor.a < 0.5) gl_FragColor = vec4(0.85, 0.75, 1.0, 0.03 + 0.4 * s);`}
#include <encodings_fragment>
}` }); return m; };
  const aim = (mesh, m) => { const I = new T.Matrix4(), v = V(0, 0, 0); mesh.onBeforeRender = (r, s, cam) => { I.copy(mesh.matrixWorld).invert(); m.uniforms.uC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I); m.uniforms.uD.value.set(0, 0, -1).transformDirection(cam.matrixWorld).transformDirection(I); m.uniforms.uO.value = cam.isOrthographicCamera ? 1 : 0; m.uniformsNeedUpdate = true; }; return K.noInk(mesh); };
  // one lens: its ring, its window, the crystal nobody sees, the ball of goo in it
  function lens(S, b, o, MS) { const M = K.M; const oR = K.ring(0.3, 0.045, M.glass, 100); oR.scale.z = 1.5; b.add(oR); K.light(S, K.at(K.ring(0.262, 0.006, M.lt, 100), 0, 0, 0.03), b); K.light(S, K.at(K.ring(0.262, 0.006, M.lt, 100), 0, 0, -0.03), b);
    const L = planes(o.r, o.len, o.sl, o.tab); if (o.window) { const m = mat(L, { far: true, back: o.back || 0 }); MS.push(m); if (o.back) { /* (seen from behind, the crystal lies the other way) */ const m2 = mat(L, { far: true, back: -o.back }); m.side = T.FrontSide; m2.side = T.BackSide; const q = aim(new T.Mesh(new T.CircleGeometry(R0, 80), m2), m2); MS.push(m2); b.add(q); } b.add(aim(new T.Mesh(new T.CircleGeometry(R0, 80), m), m)); }
    if (o.gem) { const m = mat(L, { far: o.window, ball: o.ball, cut: true }); m.side = T.FrontSide; MS.push(m); const c = aim(new T.Mesh(solid(L), m), m); c.renderOrder = 3; b.add(c); } }
  // what gives it its character
  const MORE = {
    // it holds on to the window from the other side: two hands of goo come over the rim, one at its top, one low on the other side
    hands(S, b) { const G0 = K.M.goo, hand = (as, l) => as.forEach((a, i) => { const t = a * Math.PI / 180, q = (r, z, w, da) => { const u = t + (da || 0); return [Math.cos(u) * r, Math.sin(u) * r, z, w]; }, k = l[i]; b.add(K.horn([q(0.15, 0.03, 0.012, -k), q(0.2, 0.062, 0.021, -k * 0.5), q(0.25, 0.088, 0.024), q(0.3, 0.094, 0.023), q(0.345, 0.07, 0.023), q(0.366, 0.03 - Math.abs(k) * 0.1, 0.02), q(0.366, 0.012 - Math.abs(k) * 0.1, 0.001)], G0)); }); hand([140, 122, 105], [0.25, 0, -0.25]); hand([-52, -35, -18], [0.25, 0, -0.25]); },
    // the other place runs out over the bottom of the rim: a body of goo hanging from the lens, drawn out to a curling point
    spill(S, b) { b.add(K.horn([[0, -0.17, 0.05, 0.001], [0, -0.215, 0.05, 0.07], [0, -0.27, 0.03, 0.135], [0, -0.34, 0.005, 0.155], [0, -0.43, -0.015, 0.12], [0.015, -0.52, -0.05, 0.075], [0.06, -0.595, -0.07, 0.046], [0.13, -0.615, -0.03, 0.028], [0.17, -0.575, 0.02, 0.014], [0.165, -0.54, 0.04, 0.001]], K.M.goo)); for (const [r, x, y, z] of [[0.032, -0.21, -0.4, 0.05], [0.018, -0.2, -0.5, 0.06], [0.022, 0.2, -0.34, 0.08]]) b.add(K.drop(r, x, y, z)); },
    // two thinner rings hang loose round it and tilt as it looks about, as a brow and a cheek would
    gyre(S, b) { const a = new T.Group(), c = new T.Group(); a.add(K.ring(0.43, 0.017, K.M.glass, 110)); K.light(S, K.ring(0.446, 0.0045, K.M.lt, 110), a); b.add(a); c.add(K.ring(0.385, 0.013, K.M.glass, 120)); K.light(S, K.ring(0.397, 0.004, K.M.lt, 120), c); b.add(c); for (const [g, R, t] of [[a, 0.43, 0.5], [a, 0.43, 3.6], [c, 0.385, 2.2]]) { const d = new T.Mesh(new T.OctahedronGeometry(1, 0), K.std('#5712cf', 0, 0.1, { flatShading: true, emissive: 0x3a10b0, emissiveIntensity: 0.7 })); d.scale.set(0.03, 0.06, 0.03); d.position.set(Math.cos(t) * R, Math.sin(t) * R, 0); d.rotation.z = t; g.add(d); } return f => { a.rotation.set(1.5 + 0.07 * Math.sin(f / 40), 0.16 + 0.1 * Math.cos(f / 53), 0); c.rotation.set(-0.3 + 0.1 * Math.cos(f / 47), 0.12 * Math.sin(f / 61), 0); }; },
    // three small windows of its own keep it company: the same eye looks out of every one
    kin(S, b, o, MS) { const G = [[-0.43, 0.13, 0.1, 0.36, 0.35], [0.4, 0.27, -0.06, 0.27, -0.3], [0.42, -0.17, 0.14, 0.32, -0.35]].map(([x, y, z, s, t]) => { const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = t; lens(S, g, o, MS); b.add(g); return { g, y }; }); return f => G.forEach((q, i) => { q.g.position.y = q.y + 0.018 * Math.sin(f / 26 + i * 2.1); }); },
  };
  const build = o => { const S = K.start(), MS = []; lens(S, S.b, o, MS); const mv = (o.more || []).map(k => MORE[k](S, S.b, o, MS)).filter(Boolean); return K.end(S, o.y || 0.46, f => { for (const m of MS) m.uniforms.uT.value = f / 60; mv.forEach(q => q(f)); }); };
  return build;
};
const LENS = { lensA: { r: 0.12, len: 0.2, sl: 0.6, tab: 0.62, window: true, back: -0.24 }, lensB: { r: 0.17, len: 0.36, sl: 0.5, window: true, gem: true }, lensC: { r: 0.205, len: 0.28, sl: 0.85, tab: 0.72, gem: true, ball: true }, lensD: { r: 0.195, len: 0.28, sl: 0.8, tab: 0.72, window: true, gem: true, ball: true } };
// round 3: the fans gone (the owner: "The first lens look didn't have the weird hovering fans [...] I don't think we need that"), and more to it (the owner: "he needs to have a little bit more to him. To his character")
const LENS_D = { r: 0.195, len: 0.24, sl: 0.8, tab: 0.8, window: true, gem: true, ball: true };
Object.assign(LENS, { peek: { ...LENS_D, more: ['hands'] }, spill: { ...LENS_D, more: ['spill'], y: 0.68 }, gyre: { ...LENS_D, more: ['gyre'], y: 0.5 }, kin: { ...LENS_D, more: ['kin'], y: 0.48 } });
for (const k in LENS) GOO_DRAFTS[k] = T => LENS_KIT(T)(LENS[k]);
