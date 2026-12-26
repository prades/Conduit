// ── GOO PROXY AS THE LENS · No. 963, FLUX's TECHNICIAN (id gooproxy) · docs/GOO-PROXY-LENS.md ─────────────────────────────────────────────────────
// The owner, 2026-12-26: "Take a stab at the Goo proxy."; of nine drafts, "GOO PROXY: 1, the Lens"; then "I want to look like it's refracting a crystal that can't be seen. It's like another dimension.";
// "The first lens look didn't have the weird hovering fans [...] I feel like he needs to have a little bit more to him. To his character."; of four, "4", THE LITTLE ONES: "That one looks super cool."
// It replaces the frog, No. 853 (forms31.js, kept as history). A black ring standing in the air, a window on another place in it; the ball of goo with its thin diamond eye in the middle, inside a crystal that is
// NEVER DRAWN: each ray of light is followed into it, off its inner faces and out, and only what lies behind it is seen, cut up and moved. Three small windows of its own float with it, the same eye in each.
// The light's way is worked out on the graphics card (a ShaderMaterial), for the few points of the screen the windows cover. The sizes, shades and timing are the agent's, PROVISIONAL. Its front is +z.
(function () {
  const V = (x, y, z) => new T.Vector3(x, y, z), lin = h => new T.Color(h).convertSRGBToLinear(), R0 = 0.262, C = { r: 0.195, len: 0.24, sl: 0.8, tab: 0.8 };
  const planes = (r, len, sl, tab) => { const L = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.22, w = [0, 0.05, -0.04, 0.03, -0.05, 0.02][i], c = Math.cos(a), s = Math.sin(a); L.push([c, s, 0, r * (1 + w)]); for (const z of [1, -1]) { const b = a + z * 0.12, n = V(Math.cos(b), Math.sin(b), z * (sl + w)).normalize(); L.push([n.x, n.y, n.z, len * n.z * z]); } } if (tab) for (const z of [1, -1]) { const n = V(0.05, 0.2, z).normalize(); L.push([n.x, n.y, n.z, len * tab]); } return L; };
  const solid = L => { const P = [], N = []; for (const p of L) { const n = V(p[0], p[1], p[2]), u = Math.abs(n.y) < 0.9 ? V(0, 1, 0).cross(n).normalize() : V(1, 0, 0).cross(n).normalize(), v = n.clone().cross(u), c = n.clone().multiplyScalar(p[3]); let F = [[-2, -2], [2, -2], [2, 2], [-2, 2]].map(q => c.clone().addScaledVector(u, q[0]).addScaledVector(v, q[1]));
      for (const q of L) { if (q === p || !F.length) continue; const m = V(q[0], q[1], q[2]), O = []; F.forEach((a, i) => { const b = F[(i + 1) % F.length], da = m.dot(a) - q[3], db = m.dot(b) - q[3]; if (da <= 0) O.push(a); if ((da < 0) !== (db < 0) && Math.abs(da - db) > 1e-9) O.push(a.clone().lerp(b, da / (da - db))); }); F = O; }
      for (let i = 1; i < F.length - 1; i++) for (const w of [F[0], F[i], F[i + 1]]) { P.push(w.x, w.y, w.z); N.push(n.x, n.y, n.z); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; };
  const f = x => x.toFixed(5);
  // what is seen through the window (`cut`: at the crystal's own face, so by way of the crystal)
  const mat = (L, o) => { const m = new T.ShaderMaterial({ side: o.cut ? T.FrontSide : T.DoubleSide, toneMapped: false, uniforms: { uT: { value: 0 }, uC: { value: V(0, 0, 1) }, uD: { value: V(0, 0, -1) }, uO: { value: 0 }, uL: { value: new T.Vector2() }, uDim: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec3 vN;\n#include <common>\nvoid main() { vP = position; vN = normal;\n#include <begin_vertex>\n#include <project_vertex>\n}',
    fragmentShader: `varying vec3 vP; varying vec3 vN; uniform vec3 uC, uD; uniform float uT, uO, uDim; uniform vec2 uL;
#include <common>
// where a ray inside the crystal leaves it: how far, and that face
float leave(vec3 p, vec3 d, out vec3 n) { float t = 9.0; n = vec3(0.0); float q, k;
${L.map(p => `  k = dot(d, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])})); if (k > 1e-5) { q = (${f(p[3])} - dot(p, vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}))) / k; if (q < t) { t = q; n = vec3(${f(p[0])}, ${f(p[1])}, ${f(p[2])}); } }`).join('\n')}
  return max(t, 0.0); }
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
  vec2 g = vec2(n.x * sign(n.z) - uL.x, n.y - 0.3 - uL.y); if (abs(n.z) > 0.05) { c = mix(c, vec3(0.97, 0.92, 1.0), smoothstep(-0.01, 0.01, dia(g, 0.25, 0.78))); c = mix(c, vec3(0.012, 0.0, 0.03), smoothstep(-0.01, 0.01, dia(g, 0.075, 0.5))); } return true; }
vec3 see(vec3 p, vec3 d, float ior) { ${o.cut ? `vec3 n = normalize(vN), c; float t; if (dot(n, d) > 0.0) n = -n; d = refract(d, n, 1.0 / ior);
  for (int i = 0; i < 4; i++) { t = leave(p, d, n); if (ball(p, d, t, c)) return c; p += d * t; vec3 q = refract(d, -n, ior); if (dot(q, q) > 0.01) { d = q; break; } d = reflect(d, -n); }
  ` : ''}return place(p, d); }
void main() { vec3 d = normalize(mix(vP - uC, uD, uO)), c = ${o.cut ? 'vec3(see(vP, d, 1.425).r, see(vP, d, 1.44).g, see(vP, d, 1.455).b)' : 'see(vP, d, 1.0)'};
  gl_FragColor = vec4(mix(c, vec3(dot(c, vec3(0.3, 0.5, 0.2)) * 0.4 + 0.02), uDim), 1.0);
#include <encodings_fragment>
}` }); return m; };
  const std = (h, o) => { const m = new T.MeshStandardMaterial(Object.assign({ metalness: 0.45, roughness: 0.16 }, o || {})); m.color = lin(h); return m; };
  const lit = h => { const m = new T.MeshBasicMaterial({ toneMapped: false }); m.color = lin(h); m.userData.noInk = true; return m; };
  const ring = (R, r, m, a0, a1) => { const o = new T.Mesh(new T.TorusGeometry(R, r, a0 === undefined ? 20 : 6, a0 === undefined ? 72 : 24, a0 === undefined ? TAU : a1 - a0), m); if (a0 !== undefined) o.rotation.z = a0; return o; };
  function lens() {
    const g = G(), b = G(), body = G(), LIFT = 0.48; g.add(b); b.scale.setScalar(2.6); b.add(body);
    const L = planes(C.r, C.len, C.sl, C.tab), winM = mat(L, {}), gemM = mat(L, { cut: true }), disc = new T.CircleGeometry(R0, 56), gem = solid(L), U = { t: 0, x: 0, y: 0 }, I = new T.Matrix4();
    // (the view gives each part its own copy of its material: so what the light needs to know is set on whichever copy is being drawn)
    const see = (geo, m) => { const o = new T.Mesh(geo, m); o.userData.noInk = o.userData.inkMask = o.userData.dynamic = true; o.onBeforeRender = (r, s, cam, q, mm) => { if (!mm || !mm.uniforms || !mm.uniforms.uC) return; const u = mm.uniforms; I.copy(o.matrixWorld).invert(); u.uC.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(I);
      u.uD.value.set(0, 0, -1).transformDirection(cam.matrixWorld).transformDirection(I); u.uO.value = cam.isOrthographicCamera ? 1 : 0; u.uT.value = U.t; u.uL.value.set(U.x, U.y); mm.uniformsNeedUpdate = true; }; return o; };
    const black = std('#1a1724'), light = lit('#c284ff'), shA = lit('#b3a4dc'), shB = lit('#51477a');
    const one = p => { const o = ring(0.3, 0.045, black); o.scale.z = 1.5; p.add(o); for (const z of [1, -1]) { const e = ring(R0, 0.007, light); e.position.z = z * 0.03; p.add(e); for (const [a, c, m] of [[1.75, 2.55, shA], [2.68, 2.82, shA], [5.1, 5.75, shB]]) { const s = ring(0.312, 0.006, m, a, c); s.position.z = z * 0.063; p.add(s); } }   // (the black's shine, drawn on it: the view shades in flat steps)
      p.add(see(disc, winM)); p.add(see(gem, gemM)); };
    one(body);
    const kin = [[-0.43, 0.13, 0.1, 0.36, 0.35], [0.4, 0.27, -0.06, 0.27, -0.3], [0.42, -0.17, 0.14, 0.32, -0.35]].map(([x, y, z, s, turn]) => { const k = G(); k.scale.setScalar(s); one(k); b.add(k); return { k, x, y, z, turn }; });
    // it hovers, leaning a little to look about; its little ones drift, each in its own time; as it acts they swing out and forward and turn with it
    return { g, core: LIFT * 2.6, kin: kin.map(q => q.k), update(t, act) { const a = act || 0, w = 1.6 * t; U.t = t; U.x = 0.13 * Math.sin(w) * (1 - a); U.y = 0.05 * Math.sin(w + 1.1) * (1 - a);
      body.position.y = LIFT + 0.014 * Math.sin(w + 0.4); body.rotation.set(0.04 * Math.sin(w + 0.8) - 0.1 * a, 0.1 * Math.sin(w), 0.03 * Math.sin(w + 2));
      kin.forEach((q, i) => { const e = 1 + 0.14 * a; q.k.position.set(q.x * e, LIFT + q.y * e + 0.02 * Math.sin(w + i * 2.1), q.z + 0.12 * a + 0.012 * Math.cos(w + i * 1.7)); q.k.rotation.set(0, q.turn * (1 - a) + 0.12 * Math.sin(w + i * 2.1 + 1), 0.05 * Math.sin(w + i)); }); } };
  }
  fx(963, 'GOO PROXY, the flux Technician, as the lens (picked 2026-12-26: "That one looks super cool"): a black ring standing in the air, a window on another place, its ball of goo with a thin diamond eye inside a crystal that is never drawn, only what it bends; three small windows float with it, the same eye in each.', () => lens());
})();
