// the three foil packs (bake.js): a pillow of foil crimped at both ends, its print a flat picture
MK.pack = { env: { rim: '#ffffff', left: '#ffffff', right: '#dfe8ff' }, key: '#ffffff', kk: 1.7, ex: 1.05, sat: 1.25, fit: [0.5, 0.5, 0.9, 0.93] };
const IMG = {}; const img = (n, u) => new Promise(z => { const i = new Image(); i.onload = () => { IMG[n] = i; z(); }; i.onerror = () => z(console.log('no ' + u)); i.src = u; });
const TW = 1000, TH = 1440, PW = 4, PH = 5.76, CR = 0.42;   // the print's px, the pack's size, a crimp's height
function foil(paint) {   // the pack: a pillow of foil, crimped flat at both ends, creased from the crimps
    const t = tex(TW, TH, (x, w, h) => { paint(x, w, h);
        for (const top of [0, 1]) { const y0 = top ? 0 : h - 105; const g = x.createLinearGradient(0, y0, 0, y0 + 105); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = g; x.fillRect(0, y0, w, 105); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, top ? 103 : h - 107, w, 3); }
        x.globalCompositeOperation = 'destination-out'; for (const top of [0, 1]) { x.beginPath(); const n = 34; for (let i = 0; i < n; i++) { const a = i / n * w, b = (i + 1) / n * w, m = (a + b) / 2; if (top) { x.moveTo(a, 0); x.lineTo(b, 0); x.lineTo(m, 22); } else { x.moveTo(a, h); x.lineTo(b, h); x.lineTo(m, h - 22); } } x.fill(); } x.globalCompositeOperation = 'source-over'; });
    const g = new T.PlaneGeometry(PW, PH, 220, 320), P = g.attributes.position, cre = []; for (let i = 0; i < 26; i++) cre.push([rnd(-PW / 2, PW / 2), i % 2 ? 1 : -1, rnd(0.03, 0.1), rnd(0.5, 1.5), rnd(-0.35, 0.35), rnd(0.012, 0.04)]);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), u = Math.abs(x) / (PW / 2), v = Math.max(0, Math.abs(y) - (PH / 2 - CR)) / CR; let z;
        if (v > 0) z = 0.035 * Math.sin(x * 46) * Math.min(1, v * 6);
        else { const e = 1 - Math.pow(u, 3.2), q = 1 - Math.pow(Math.abs(y) / (PH / 2 - CR), 5); z = 0.42 * Math.pow(Math.max(0, e), 0.7) * Math.pow(Math.max(0, q), 0.62);
            for (const [cx, sd, w, len, sl, am] of cre) { const d = PH / 2 - CR - y * sd; if (d < 0 || d > len) continue; const xx = x - cx - d * sl; z += am * Math.exp(-xx * xx / (w * w)) * (1 - d / len) * Math.min(1, d * 8) * (sd > 0 ? 1 : 1); }
            z += 0.012 * Math.sin(x * 2.3 + y * 1.7) + 0.009 * Math.sin(y * 3.1 - x * 1.3); }
        P.setZ(i, z); }
    g.computeVertexNormals();
    const m = add(g, new T.MeshPhysicalMaterial({ map: t, metalness: 0.27, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.15, alphaTest: 0.5, side: 2 })); m.castShadow = false; m.receiveShadow = false; return m;
}
const F = 'italic 900 $px saira', hexes = (x, w, h, s, c, lw) => { x.strokeStyle = c; x.lineWidth = lw || 2; for (let r = -1; r * s * 1.5 < h + s; r++) for (let q = -1; q * s * 1.732 < w + s; q++) { const cx = q * s * 1.732 + (r & 1 ? s * 0.866 : 0), cy = r * s * 1.5; x.beginPath(); for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * s, cy + Math.sin(a) * s); } x.closePath(); x.stroke(); } };
const say = (x, t, X0, y, size, c, o) => { o = o || {}; x.save(); x.font = F.replace('$', size); x.textAlign = o.a || 'left'; x.textBaseline = 'alphabetic'; if (o.w) { let z = size; while (x.measureText(t).width > o.w && z > 10) { z -= 2; x.font = F.replace('$', z); } } if (o.sk) { x.lineJoin = 'round'; x.lineWidth = o.sk; x.strokeStyle = o.sc || '#000'; x.strokeText(t, X0, y); } x.fillStyle = c; x.fillText(t, X0, y); x.restore(); };
const hero = (x, n, cx, cy, w, glow) => { const i = IMG[n]; if (!i) return; const h = w * i.height / i.width; if (glow) { const g = x.createRadialGradient(cx, cy, 0, cx, cy, w * 0.75); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, TW, TH); } x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 40; x.shadowOffsetY = 26; x.drawImage(i, cx - w / 2, cy - h / 2, w, h); x.restore(); };
const rays = (x, cx, cy, c, n) => { x.save(); x.translate(cx, cy); x.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = a + PI / n * 0.8; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 1900, Math.sin(a) * 1900); x.lineTo(Math.cos(b) * 1900, Math.sin(b) * 1900); x.fill(); } x.restore(); };
const slab = (x, y, h, c, k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, y + k); x.lineTo(TW, y); x.lineTo(TW, y + h); x.lineTo(0, y + h + k); x.fill(); };
GOODS.pack1 = { m: 'pack', r: [0, 0, 0], f() { foil((x, w, h) => {
    const g = x.createLinearGradient(0, 0, w * 0.7, h); g.addColorStop(0, '#2ff0dc'); g.addColorStop(0.45, '#0fa8b4'); g.addColorStop(1, '#05384f'); x.fillStyle = g; x.fillRect(0, 0, w, h); rays(x, 500, 660, 'rgba(255,255,255,.07)', 18); hexes(x, w, h, 74, 'rgba(255,255,255,.13)', 3);
    hero(x, 'electric', 500, 640, 800, 'rgba(255,240,150,.75)'); slab(x, 1010, 190, 'rgba(3,22,36,.92)', 60); slab(x, 1000, 12, '#ffe45a', 60); slab(x, 1198, 8, '#2ff0dc', 60);
    x.save(); x.translate(0, 0); x.rotate(-0.06); say(x, 'PACK 1', -4, 1236, 218, '#ffffff', { w: 800 }); x.restore();
    say(x, 'CONDUIT', 70, 236, 128, '#ffffff', { sk: 16, sc: 'rgba(3,40,56,.85)', w: 600 }); say(x, '8 CARDS', 930, 232, 60, '#ffe45a', { a: 'right', sk: 10, sc: 'rgba(3,40,56,.85)' }); }); } };
GOODS.series2 = { m: 'pack', r: [0, 0, 0], f() { foil((x, w, h) => {
    const g = x.createLinearGradient(w, 0, 0, h); g.addColorStop(0, '#d08bff'); g.addColorStop(0.4, '#7a33e0'); g.addColorStop(1, '#1b0a48'); x.fillStyle = g; x.fillRect(0, 0, w, h); rays(x, 500, 650, 'rgba(255,255,255,.08)', 24);
    for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(255,190,255,' + (0.28 - i * 0.028) + ')'; x.lineWidth = 5; x.beginPath(); x.ellipse(500, 650, 230 + i * 78, 230 + i * 78, 0, 0, 7); x.stroke(); }
    hero(x, 'flux', 500, 640, 800, 'rgba(255,170,255,.8)'); slab(x, 1070, 190, 'rgba(18,4,48,.92)', -60); slab(x, 1060, 12, '#7ff6ff', -60); slab(x, 1258, 8, '#ff8af0', -60);
    x.save(); x.rotate(0.06); say(x, 'SERIES 2', 128, 1158, 200, '#ffffff', { w: 800 }); x.restore();
    say(x, 'CONDUIT', 70, 236, 128, '#ffffff', { sk: 16, sc: 'rgba(30,6,80,.85)', w: 600 }); say(x, '8 CARDS', 930, 232, 60, '#7ff6ff', { a: 'right', sk: 10, sc: 'rgba(30,6,80,.85)' }); }); } };
GOODS.double8 = { m: 'pack', r: [0, 0, 0], f() { foil((x, w, h) => {
    x.fillStyle = '#e3141c'; x.fillRect(0, 0, w, h); rays(x, 500, 690, '#ffcf1a', 16); const g = x.createRadialGradient(500, 690, 60, 500, 690, 900); g.addColorStop(0, 'rgba(255,245,170,.85)'); g.addColorStop(0.5, 'rgba(255,180,20,.15)'); g.addColorStop(1, 'rgba(160,0,10,.55)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    hero(x, 'jab', 500, 690, 980); slab(x, 1050, 230, '#ffd21a', 0); slab(x, 1042, 10, '#ffffff', 0); slab(x, 1278, 10, '#ffffff', 0); x.font = '100px dela'; x.textAlign = 'center'; let z = 150; do { z -= 2; x.font = z + 'px dela'; } while (x.measureText('DOUBLE EIGHT').width > 880); x.fillStyle = '#c80f18'; x.textBaseline = 'middle'; x.fillText('DOUBLE EIGHT', 500, 1168);
    x.font = '260px dela'; x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = '#ffffff'; x.strokeText('88', 300, 280); x.lineWidth = 0; x.fillStyle = '#c80f18'; x.fillText('88', 300, 280); burst(x, 790, 300, 150, '2 OF', 'EACH!', '#ffe11f', '#d3101a'); x.textAlign = 'left'; }); } };
window.packReady = async () => { const C = '../../../img/'; await Promise.all(['italic 900 20px saira', '20px dela'].map(f => document.fonts.load(f))); await Promise.all([img('electric', C + 'cards/energy_electric.png'), img('flux', C + 'cards/energy_flux.png'), img('jab', C + 'goods/jab.webp')]); };
