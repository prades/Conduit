// JACKPOT'S FACE (the owner, 2026-12-29: "Make the face dependent on little articles or grid shots of a face, see how many expressions you can create and develop the character based on the looks"): an invented man, nobody
// real, sculpted in numbers so he can be posed, lit hard from one side like an old press photograph. Each expression is one pose; his reels show crops of it (grid.js). Draws in a browser: jackpotFace(T, W, H)(pose) -> canvas.
//   pose: bL, bR how high each brow (-1..1), aL, aR its slant (-1 angry .. 1 worried), oL, oR how open each eye (0..1.4), uL, uR the lower lid pushed up (0..1), gx, gy where he looks, m the mouth open (0..1),
//         s its corners up or down (-1..1), k its lean to one side, w its width, t teeth shown (0..1), c the cheeks up (0..1), hx, hy, hz the head turned, nodded, tilted
const JP_POSE0 = { bL: 0, bR: 0, aL: 0, aR: 0, oL: 0.75, oR: 0.75, uL: 0.1, uR: 0.1, gx: 0, gy: 0, m: 0, s: 0, k: 0, w: 0.3, t: 0, c: 0, hx: 0, hy: 0, hz: 0 };
const JP_POSES = {
  // the four the owner decided (2026-12-12)
  happy: { bL: 0.35, bR: 0.35, aL: 0.15, aR: 0.15, oL: 0.62, oR: 0.62, uL: 0.45, uR: 0.45, s: 0.8, w: 0.4, m: 0.22, t: 1, c: 0.7, hz: -0.05 },
  angry: { bL: -0.75, bR: -0.75, aL: -1, aR: -1, oL: 0.72, oR: 0.72, uL: 0.4, uR: 0.4, s: -0.7, w: 0.36, m: 0.3, t: 1, c: 0.25, hy: 0.12 },
  money: { bL: 0.95, bR: 0.95, aL: 0.1, aR: 0.1, oL: 1.3, oR: 1.3, gy: -0.35, s: 0.55, w: 0.34, m: 0.12, t: 1, c: 0.4, hy: 0.1 },
  laughing: { bL: 0.6, bR: 0.6, aL: 0.5, aR: 0.5, oL: 0.1, oR: 0.1, uL: 0.9, uR: 0.9, s: 0.75, w: 0.42, m: 1, t: 1, c: 1, hy: -0.22, hz: 0.12 },
  // the agent's, proposed
  furious: { bL: -1, bR: -1, aL: -1.2, aR: -1.2, oL: 1.15, oR: 1.15, uL: 0.1, uR: 0.1, s: -0.5, w: 0.38, m: 0.95, t: 1, c: 0.4, hy: 0.05 },
  smug: { bL: 0.75, bR: -0.35, aL: 0.1, aR: -0.35, oL: 0.45, oR: 0.4, uL: 0.3, uR: 0.35, gx: 0.45, s: 0.45, k: 0.9, w: 0.32, c: 0.35, hz: -0.1, hx: -0.15 },
  suspicious: { bL: -0.55, bR: 0.45, aL: -0.6, aR: -0.1, oL: 0.28, oR: 0.45, uL: 0.6, uR: 0.45, gx: -0.75, s: -0.25, w: 0.25, hx: 0.18 },
  shocked: { bL: 1.1, bR: 1.1, aL: 0.6, aR: 0.6, oL: 1.45, oR: 1.45, uL: 0, uR: 0, s: -0.1, w: 0.2, m: 0.8, t: 0.3 },
  bored: { bL: 0.1, bR: 0.1, aL: 0.25, aR: 0.25, oL: 0.3, oR: 0.3, gy: 0.35, s: -0.35, w: 0.28, hz: 0.12 },
  crushed: { bL: 0.55, bR: 0.55, aL: 1.2, aR: 1.2, oL: 0.6, oR: 0.6, uL: 0.45, uR: 0.45, gy: -0.45, s: -1, w: 0.3, hy: 0.12 },
  wink: { bL: 0.7, bR: -0.4, aL: 0, aR: -0.2, oL: 0.85, oR: 0.02, uL: 0.1, uR: 0.85, s: 0.7, k: 0.5, w: 0.36, m: 0.08, t: 1, c: 0.6, hz: 0.1 },
  sleeping: { bL: 0, bR: 0, aL: 0.3, aR: 0.3, oL: 0, oR: 0, s: -0.15, w: 0.24, m: 0.14, hy: 0.16, hz: 0.14 },
};
function jackpotFace(T, W, H) {
  const F = `precision highp float; uniform vec2 R; uniform vec4 B, E, O, M, N; uniform vec4 Hd; uniform float Lz;
  float sm(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
  float el(vec3 p, vec3 r){ float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
  float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * h) - mix(ra, rb, h); }
  float hash(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noi(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // B: bL bR aL aR; E: oL oR uL uR; O: gx gy cheek 0; M: open smile lean width; N: teeth
  float yc(float x){ float u = x / M.w; return -0.545 + M.y * 0.10 * (u * u - 0.35) + M.z * 0.07 * u - M.x * 0.03; }
  float mz(float x){ return 0.87 - x * x * 1.05; }
  vec2 browPts(float x){ float mxx = smoothstep(-0.12, 0.12, x), b = mix(B.x, B.y, mxx), a = mix(B.z, B.w, mxx); return vec2(0.335 + b * 0.085 + a * 0.075, 0.375 + b * 0.075 - a * 0.045); }
  float hairY(vec3 p){ return 0.80 - 0.30 * smoothstep(0.30, 0.72, abs(p.x)) - 0.10 * exp(-p.x * p.x * 50.0) + 0.05 * abs(p.x); }
  vec2 mp(vec3 p){ float s = p.x < 0.0 ? -1.0 : 1.0, ax = abs(p.x); vec3 q = vec3(ax, p.yz); float jaw = M.x * 0.17, chk = O.z;
    float d = el(p - vec3(0.0, 0.30, -0.02), vec3(0.70, 0.86, 0.84)); d = sm(d, el(p - vec3(0.0, -0.52 - jaw * 0.7, 0.20), vec3(0.50, 0.46, 0.56)), 0.22); d = sm(d, el(p - vec3(0.0, -0.83 - jaw, 0.52), vec3(0.20, 0.13, 0.19)), 0.13);
    d = sm(d, el(q - vec3(0.50, -0.62 - jaw * 0.6, 0.05), vec3(0.11, 0.22, 0.32)), 0.24);   // the jaw's corner, heavy
    d = sm(d, el(q - vec3(0.41, -0.10 + chk * 0.075, 0.55), vec3(0.17, 0.10, 0.14)), 0.24);   // cheekbone
    d = sm(d, el(q - vec3(0.36, -0.42 + chk * 0.05, 0.55), vec3(0.13, 0.20, 0.15) * (1.0 + 0.14 * chk)), 0.24);   // jowl
    vec2 bp = browPts(p.x); float br = cap(q, vec3(0.10, bp.x, 0.815), vec3(0.50, bp.y, 0.60), 0.070, 0.050); d = sm(d, br, 0.15);
    d = -sm(-d, el(q - vec3(0.29, 0.155, 0.86), vec3(0.19, 0.12, 0.16)), 0.10);   // the socket
    d = sm(d, cap(p, vec3(0.0, 0.29, 0.80), vec3(0.0, -0.10, 1.03), 0.062, 0.085), 0.07); d = sm(d, length((p - vec3(0.0, -0.155, 1.04)) * vec3(1.0, 1.05, 1.0)) - 0.105, 0.05); d = sm(d, el(q - vec3(0.115, -0.185 + 0.02 * N.y, 0.925), vec3(0.068, 0.062, 0.09)), 0.035);
    d = -sm(-d, el(q - vec3(0.055, -0.245, 1.0), vec3(0.032, 0.026, 0.06)), 0.02);
    d = sm(d, el(q - vec3(0.72, 0.05, -0.05), vec3(0.07, 0.21, 0.13)), 0.04);   // ears
    // folds: from the nose round the mouth, deeper as the cheeks lift; brow lines; crow's feet; between the brows
    float fx = 0.155 + 0.17 * smoothstep(-0.2, -0.62, p.y) + 0.03 * chk; d += 0.022 * (0.45 + 0.75 * max(chk, abs(M.y))) * exp(-pow((ax - fx) / 0.036, 2.0)) * smoothstep(-0.16, -0.26, p.y) * smoothstep(-0.80, -0.62, p.y) * step(0.3, p.z);
    float up = clamp(max(B.x, B.y), 0.0, 1.0); d += (0.004 + 0.011 * up) * pow(0.5 + 0.5 * sin(p.y * 62.0 + 0.9 * sin(p.x * 5.0) + p.x * 1.5), 5.0) * smoothstep(0.46, 0.53, p.y) * smoothstep(0.74, 0.66, p.y) * step(0.3, p.z);
    float an = clamp(-(B.z + B.w) * 0.5, 0.0, 1.2); d += 0.028 * an * exp(-pow((ax - 0.052) / 0.016, 2.0)) * smoothstep(0.24, 0.32, p.y) * smoothstep(0.55, 0.42, p.y);
    float sq = s < 0.0 ? E.z : E.w; vec2 cf = vec2(ax - 0.47, p.y - 0.13); d += 0.012 * sq * pow(0.5 + 0.5 * cos(atan(cf.y, cf.x) * 11.0), 6.0) * smoothstep(0.0, 0.03, cf.x) * smoothstep(0.17, 0.09, length(cf));
    d += 0.012 * exp(-pow((p.y - (0.005 - 0.12 * pow((ax - 0.29) / 0.2, 2.0) * -1.0)) / 0.018, 2.0)) * smoothstep(0.24, 0.12, abs(ax - 0.29));   // the bag under the eye
    d += (noi(p * 16.0) - 0.5) * 0.010 + (noi(p * 46.0) - 0.5) * 0.004;
    // the mouth: carved open, two lips round it
    float X = p.x, W0 = M.w, u = clamp(abs(X) / W0, 0.0, 1.0), y0 = yc(clamp(X, -W0, W0)), op = M.x * 0.17 * sqrt(max(0.0, 1.0 - u * u)) + 0.004, Zs = mz(X), ex = max(abs(X) - W0, 0.0);
    float th = mix(0.027, 0.009, u * u) + 0.0007 * sin(X * 170.0); float ul = length(vec3(ex, p.y - (y0 + op * 0.8 + th * 0.7), p.z - Zs)) - th, ll = length(vec3(ex, p.y - (y0 - op * 1.25 - th * 0.9), p.z - Zs + 0.012 + M.x * 0.03)) - th * 1.4;
    float hole = max(max(abs(p.y - (y0 - op * 0.22)) - op * 1.02, abs(X) - W0 * 0.98), abs(p.z - Zs) - 0.17); d = -sm(-d, hole, 0.018); vec2 res = vec2(d, 1.0); float lp = min(ul, ll); float dl = sm(d, lp, 0.028); if (lp < d + 0.004) res = vec2(dl, 2.0); else res.x = dl;
    if (M.x > 0.03) { float gum = max(el(p - vec3(0.0, y0 + op * 0.8, 0.565), vec3(W0 * 1.02, 0.10, 0.275)), -(p.y - (y0 + op * 0.8 - 0.030 - 0.034 * M.x))); float lo = max(el(p - vec3(0.0, y0 - op * 1.25, 0.53), vec3(W0 * 0.92, 0.08, 0.27)), (p.y - (y0 - op * 1.25 + 0.034))); float tt = min(gum, lo + (0.3 - N.x * 0.3)); tt = mix(0.4, tt, step(0.2, N.x)); if (tt < res.x) res = vec2(tt, 5.0); }
    // the eyes: a ball, lids over it cut to the opening
    vec3 e = q - vec3(0.29, 0.135, 0.565); float eb = length(e) - 0.180; float o = s < 0.0 ? E.x : E.y, a = s < 0.0 ? B.z : B.w; float ex2 = (ax - 0.29) / 0.165, sh = max(0.0, 1.0 - ex2 * ex2), yt = (o * 0.112 - 0.022) * sqrt(sh) - 0.022 * a * -1.0 * ex2 * -1.0, ybt = (-0.052 + sq * 0.052) * sh - 0.012; yt = max(yt, ybt - 0.004 + 0.006 * o); float cut = max(max(e.y - yt, ybt - e.y), abs(ax - 0.29) - 0.17);
    float lid = max(length(e) - 0.199 + 0.004 * noi(p * 40.0) - 0.006 * exp(-pow((e.y - yt - 0.03) / 0.008, 2.0)), -cut); lid = max(lid, -(e.z - 0.02)); float dd = sm(res.x, lid, 0.045); if (lid < res.x) res.y = 1.0; res.x = dd; if (eb < res.x) res = vec2(eb, 3.0);
    return res; }
  void main(){ vec2 uv = (gl_FragCoord.xy - 0.5 * R) / R.y; vec3 ro = vec3(0.0, -0.02, 6.2), rd = normalize(vec3(uv * 2.15 / 6.2 * vec2(1.0), -1.0)); float ca = cos(Hd.x), sa = sin(Hd.x), cb = cos(Hd.y), sb = sin(Hd.y), cc = cos(Hd.z), sc = sin(Hd.z);
    mat3 Q = mat3(ca, 0, -sa, 0, 1, 0, sa, 0, ca) * mat3(1, 0, 0, 0, cb, sb, 0, -sb, cb) * mat3(cc, sc, 0, -sc, cc, 0, 0, 0, 1); ro = ro * Q; rd = rd * Q; float t = 4.6; vec2 h; bool hit = false; for (int i = 0; i < 110; i++) { h = mp(ro + rd * t); if (h.x < 0.0012) { hit = true; break; } t += h.x * 0.72; if (t > 8.0) break; }
    float bg = 0.16 + 0.10 * (uv.x + 0.5) + 0.05 * noi(vec3(uv * 6.0, 1.0)); if (!hit) { gl_FragColor = vec4(vec3(bg), 1.0); return; }
    vec3 p = ro + rd * t; vec2 e = vec2(0.0022, 0.0); vec3 n = normalize(vec3(mp(p + e.xyy).x - mp(p - e.xyy).x, mp(p + e.yxy).x - mp(p - e.yxy).x, mp(p + e.yyx).x - mp(p - e.yyx).x));
    vec3 L = normalize(vec3(-0.62, 0.62, 0.72)) * 1.0, L2 = normalize(vec3(0.9, 0.12, 0.25)); L = L * Q; L2 = L2 * Q; float sh = 1.0, tt = 0.03; for (int i = 0; i < 28; i++) { float d = mp(p + n * 0.006 + L * tt).x; sh = min(sh, 9.0 * d / tt); tt += clamp(d, 0.012, 0.12); if (sh < 0.01 || tt > 1.6) break; } sh = clamp(sh, 0.0, 1.0);
    float ao = 1.0; for (int i = 1; i <= 4; i++) { float r = 0.035 * float(i); ao -= (r - mp(p + n * r).x) * 1.6 / float(i); } ao = clamp(ao, 0.0, 1.0); float df = max(dot(n, L), 0.0), al = 0.70, sp = 0.0; vec3 hv = normalize(L - rd); sp = pow(max(dot(n, hv), 0.0), 22.0) * 0.30; float s = p.x < 0.0 ? -1.0 : 1.0, ax = abs(p.x);
    if (h.y < 1.5) { al += (noi(p * 9.0) - 0.5) * 0.12; vec2 ed = vec2(ax - 0.29, (p.y - 0.135) * 1.25); al *= 1.0 - 0.36 * smoothstep(0.23, 0.12, length(ed)); { float u = p.x / M.w, op = M.x * 0.17 * sqrt(max(0.0, 1.0 - u * u)); if (abs(u) < 1.0 && p.z < mz(p.x) - 0.035 && abs(p.y - yc(p.x) + op * 0.22) < op * 1.15 + 0.012) { al = 0.03; sp = 0.0; } } vec2 bp = browPts(p.x); float k = clamp((ax - 0.09) / 0.42, 0.0, 1.0), by = mix(bp.x, bp.y, k) + 0.035 * sin(k * 3.14) + 0.012; float bw = mix(0.040, 0.016, k); float bh = smoothstep(bw + 0.014, bw - 0.012, abs(p.y - by)) * smoothstep(0.075, 0.12, ax) * smoothstep(0.55, 0.49, ax) * step(0.3, p.z); bh *= 0.72 + 0.28 * sin((p.y * 1.4 - ax) * 260.0 + noi(p * 50.0) * 5.0); al = mix(al, 0.05, bh);
      float hair = smoothstep(-0.02, 0.015, p.y - hairY(p) + 0.018 * noi(vec3(p.x * 40.0, 1.0, 2.0))) ; hair = max(hair, smoothstep(0.60, 0.64, ax) * smoothstep(-0.12, 0.02, p.y) * smoothstep(0.2, 0.05, abs(p.z - 0.18))); if (hair > 0.0) { al = mix(al, 0.045 + 0.05 * pow(0.5 + 0.5 * sin(p.x * 150.0 + p.y * 12.0 + noi(p * 12.0) * 4.0), 3.0), hair); sp = mix(sp, pow(max(dot(n, hv), 0.0), 9.0) * 0.55 * (0.55 + 0.45 * sin(p.x * 150.0 + p.y * 12.0 + noi(p * 12.0) * 4.0)), hair); }
      float mu0 = clamp(p.x, -M.w, M.w), ym = yc(mu0) + M.x * 0.136 * sqrt(max(0.0, 1.0 - mu0 * mu0 / (M.w * M.w))) + 0.082 - 0.05 * ax; float mu = smoothstep(0.030, 0.016, abs(p.y - ym) + max(0.0, ax - 0.12) * 0.10) * smoothstep(0.018, 0.032, ax) * smoothstep(0.29, 0.25, ax) * step(0.4, p.z); al = mix(al, 0.05, mu * 0.95);   // a thin moustache
      float bd = smoothstep(-0.28, -0.6, p.y) * step(0.1, p.z); al -= bd * 0.13 * (0.5 + noi(p * 60.0)); }
    else if (h.y < 2.5) { al = 0.36 + 0.10 * noi(vec3(p.x * 90.0, p.y * 14.0, 1.0)); sp *= 0.8; } else if (h.y < 3.5) { vec3 ec = vec3(ax, p.yz) - vec3(0.29, 0.135, 0.565); vec2 g = vec2(ec.x * s, ec.y) - vec2(O.x * 0.075, -O.y * 0.05 + 0.004); float r = length(g); al = 0.86; al = mix(al, 0.28 + 0.2 * noi(vec3(atan(g.y, g.x) * 9.0, 1.0, 1.0)), smoothstep(0.076, 0.070, r)); al = mix(al, 0.06, smoothstep(0.010, 0.002, abs(r - 0.073))); al = mix(al, 0.01, smoothstep(0.036, 0.031, r)); sp = smoothstep(0.018, 0.010, length(g - vec2(-0.026, 0.030))) * 1.2; ao = mix(ao, 1.0, 0.35); }
    else { al = 0.82; al *= 0.35 + 0.65 * smoothstep(0.0, 0.10, abs(sin(p.x * 58.0))); if (p.x > 0.055 && p.x < 0.128 && p.y > yc(p.x) - 0.02) al *= 0.45; sp *= 1.2; }
    float c = al * (df * sh * 1.25 + 0.17 * max(dot(n, L2), 0.0) * 2.2 + 0.10 * ao) * mix(0.55, 1.0, ao) + sp * sh; c = pow(clamp(c, 0.0, 1.0), 0.62); gl_FragColor = vec4(vec3(c), 1.0); }`;
  const R = new T.WebGLRenderer({ preserveDrawingBuffer: true, antialias: false }); R.setSize(W, H, false); const u = { R: { value: new T.Vector2(W, H) } }; for (const k of ['B', 'E', 'O', 'M', 'N', 'Hd']) u[k] = { value: new T.Vector4() };
  const sc = new T.Scene(), cam = new T.Camera(); sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: F })));
  return pose => { const p = Object.assign({}, JP_POSE0, pose); u.B.value.set(p.bL, p.bR, p.aL, p.aR); u.E.value.set(p.oL, p.oR, p.uL, p.uR); u.O.value.set(p.gx, p.gy, p.c, 0); u.M.value.set(p.m, p.s, p.k, p.w); u.N.value.set(p.t, p.c, 0, 0); u.Hd.value.set(p.hx, p.hy, p.hz, 0); R.render(sc, cam); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(R.domElement, 0, 0); return c; };
}
