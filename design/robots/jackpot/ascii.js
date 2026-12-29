// JACKPOT'S FACE IN BULBS (the owner, 2026-12-29, of the scoreboard with the cut-up face: "body yes, face no", then "Old score board ascii"): his mood typed out in an old scoreboard's bulbs, each character a reel that spins.
//   three   A: three great characters, eye, mouth, eye
//   many    B: seven across and three down, a face drawn in characters
const JP_FONT = (() => { const F = { 'L': '16,12,3,0,14,14,0', 'R': '1,6,24,0,14,14,0', 'm': '0,0,0,0,14,17,17', ' ': '0,0,0,0,0,0,0', '^': '0,4,10,17,0,0,0', '_': '0,0,0,0,0,0,31', '-': '0,0,0,31,0,0,0', '\\': '0,16,8,4,2,1,0', '/': '0,1,2,4,8,16,0', '$': '4,15,20,14,5,30,4', 'O': '14,17,17,17,17,17,14', 'o': '0,0,14,17,17,17,14', 'X': '17,17,10,4,10,17,17', 'x': '0,0,17,10,4,10,17', 'T': '31,4,4,4,4,4,4', 'D': '30,17,17,17,17,17,30', 'z': '0,0,31,2,4,8,31', '7': '31,1,2,4,8,8,8', '@': '14,17,1,13,21,21,14', '=': '0,0,31,0,31,0,0', '~': '0,0,8,21,2,0,0', '>': '8,4,2,1,2,4,8', '<': '2,4,8,16,8,4,2', 'u': '0,0,17,17,17,17,14', 'n': '0,0,14,17,17,17,17', '.': '0,0,0,0,0,12,12', "'": '12,4,8,0,0,0,0', '|': '4,4,4,4,4,4,4', '#': '10,10,31,10,31,10,10', '(': '2,4,8,8,8,4,2', ')': '8,4,2,2,2,4,8', '!': '4,4,4,4,4,0,4', '*': '0,4,21,14,21,4,0', '?': '14,17,1,2,4,0,4' }; for (const k of Object.keys(F)) F[k] = F[k].split(',').map(Number); return F; })();
const JP_ASCII = {   // name: [three, [three rows of seven]]
  "HAPPY": ["^u^", [" ^   ^ ", "       ", " \\___/ "]],
  "ANGRY": ["LmR", [" \\   / ", " o   o ", " /===\\ "]],
  "DOLLAR SIGNS": ["$u$", [" $   $ ", "       ", " \\___/ "]],
  "LAUGHING": [">D<", [" >   < ", " _____ ", " \\###/ "]],
  "FURIOUS": ["LOR", [" \\\\ // ", " O   O ", " |###| "]],
  "SMUG": ["-~^", ["     ^ ", " -   - ", "   __/ "]],
  "SUSPICIOUS": ["=_o", ["     / ", " =   o ", "  ---  "]],
  "SHOCKED": ["OoO", [" ^   ^ ", " O   O ", "   O   "]],
  "BORED": ["-_-", ["       ", " -   - ", "  ---  "]],
  "CLEANED OUT": ["TnT", [" T   T ", " | _ | ", "  / \\  "]],
  "THE WINK": ["ou-", [" ^     ", " o   - ", " \\___/ "]],
  "CLOSED": ["zzz", ["     zz", " -   - ", "   o   "]],
  "YOU WON": ["x_x", [" x   x ", "       ", " ~~~~~ "]],
  "JACKPOT!": ["777", ["* 777 *", " ^   ^ ", " \\###/ "]] };
const jpaH = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
function jackpotAscii(name, kind, w, h, hot) {   // the panel, drawn w by h; hot: its lit colour
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), col = hot || '255,58,42', three = kind === 'three', rows = three ? [JP_ASCII[name][0]] : JP_ASCII[name][1], nx = rows[0].length, ny = rows.length, gp = w * (three ? 0.022 : 0.012), cw = (w - gp * (nx + 1)) / nx, ch = (h - gp * (ny + 1)) / ny; g.fillStyle = '#08080a'; g.fillRect(0, 0, w, h);
  rows.forEach((R, r) => [...R].forEach((k, q) => { const X = gp + q * (cw + gp), Y = gp + r * (ch + gp), bits = JP_FONT[k] || JP_FONT[' ']; const bg = g.createLinearGradient(0, Y, 0, Y + ch); bg.addColorStop(0, '#0c0c0e'); bg.addColorStop(0.45, '#1b1a1b'); bg.addColorStop(1, '#0a0a0c'); g.fillStyle = bg; g.fillRect(X, Y, cw, ch);
    const pt = Math.min(cw / 5.5, ch / 7.6), sx = Math.min(cw / 5.5, pt * 1.18), sy = Math.min(ch / 7.6, pt * 1.75), ox = X + cw / 2 - 2 * sx, oy = Y + ch / 2 - 3 * sy, rad = pt * (three ? 0.47 : 0.52);
    for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) { const on = bits[y] >> (4 - x) & 1, px = ox + x * sx, py = oy + y * sy, dim = jpaH(q * 7 + x + r * 41, y) > 0.95 ? 0.55 : 1; if (on) { const v = g.createRadialGradient(px, py, 0, px, py, rad * 2.9); v.addColorStop(0, 'rgba(' + col + ',' + 0.72 * dim + ')'); v.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = v; g.fillRect(px - rad * 2.9, py - rad * 2.9, rad * 5.8, rad * 5.8); }
      g.fillStyle = on ? 'rgba(' + col + ',' + dim + ')' : '#2a2322'; g.beginPath(); g.arc(px, py, rad, 0, 7); g.fill(); g.fillStyle = on ? 'rgba(255,226,214,' + 0.95 * dim + ')' : 'rgba(255,255,255,0.10)'; g.beginPath(); g.arc(px - (on ? 0 : rad * 0.3), py - (on ? 0 : rad * 0.3), rad * (on ? 0.5 : 0.22), 0, 7); g.fill(); } }));
  return c;
}
