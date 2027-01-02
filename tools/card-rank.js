// THE CARD RANKING (the owner, 2026-12-29: "a readout stat list of all the cards, playable cards, and we should rank them and update the pricing on them and ban any that are standouts";
// docs/CARD-MARKET.md §2e): `node tools/card-rank.js file.jsonl [more files]` reads the battles tools/card-sim.js played and prints what each card is worth.
//   WORTH     a least-squares fit of every battle's margin (−1 to 1) on the two cards in the deck, your three forms, the robot and the temper, all at once: what ×6 of a card adds to the margin, everything else the same.
//             0 is no card at all in its place (a deck of six fewer: '-').
//   ±         its standard error. A card seen few times has a wide one, so its worth is PULLED TOWARD the average card by how unsure it is (empirical Bayes): a lucky card does not top the list.
//   SURE      the chance that a card truly is better than the average card.
// `--onto design/card-ranking.json` (2027-01-02): only the cards that table has not got are measured, in battles of their own (SIM_ONLY), every other card held at the worth it has there: its rows and its average
//   stay as they are and the new ones join it (the first 12,573 battles were not kept, only their table). IT NEEDS CONTROL BATTLES (2027-01-02): some 600 of cards the table has (SIM_ONLY), played on the same build,
//   in the same files. Without them every battle has a new card in it, and how high the new ones all stand cannot be told: they come out too high or too low together.
// `--json out.json` writes the table; `--pick n` prints the ids of the n best and n worst (for the second round of battles).
const fs = require('fs'), args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; }, OUT = opt('--json'), PICK = +opt('--pick') || 0, ONTO = opt('--onto');

function solve(A, b) {   // the inverse and the answer, by Gauss-Jordan (some 210 unknowns)
    const n = b.length, M = A.map((r, i) => { const x = new Float64Array(2 * n + 1); for (let j = 0; j < n; j++) x[j] = r[j]; x[n + i] = 1; x[2 * n] = b[i]; return x; });
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = c; j <= 2 * n; j++) M[c][j] /= d;
        for (let r = 0; r < n; r++) { if (r === c) continue; const k = M[r][c]; if (k) for (let j = c; j <= 2 * n; j++) M[r][j] -= k * M[c][j]; } }
    return { x: M.map(r => r[2 * n]), inv: M.map(r => r.slice(n, 2 * n)) };
}
const phi = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };

function rank(rows, known) {
    if (known) { const K = {}; for (const t of known.cards) K[t.id] = t.raw; if (!rows.some(r => r.cards.every(c => c === '-' || K[c] !== undefined))) console.error('NO CONTROL BATTLES: how the new cards stand among themselves is right, how high they all stand is not. Play some of the table\'s own cards too (docs/CARD-MARKET.md §2f)');
        rows = rows.map(r => Object.assign({}, r, { margin: r.margin - r.cards.reduce((a, c) => a + (K[c] || 0), 0), cards: r.cards.filter(c => K[c] === undefined), all: r })); }
    const names = [], at = {}, col = k => at[k] === undefined ? (at[k] = names.push(k) - 1) : at[k]; col('mean');
    const X = rows.map(r => [0, ...r.cards.filter(c => c !== '-').map(c => col('c:' + c)), ...r.forms.map(f => col('f:' + f)), col('r:' + r.robot), ...(r.eager ? [col('eager')] : [])]), n = names.length;
    const A = Array.from({ length: n }, () => new Float64Array(n)), b = new Float64Array(n); X.forEach((L, i) => { for (const p of L) { b[p] += rows[i].margin; for (const q of L) A[p][q]++; } });
    for (let i = 1; i < n; i++) A[i][i] += names[i][0] === 'c' ? 1e-6 : 1;   // (forms and robots: held lightly to 0, so three a battle are not one too many)
    const { x, inv } = solve(A, b); let ss = 0; X.forEach((L, i) => { const e = rows[i].margin - L.reduce((a, p) => a + x[p], 0); ss += e * e; }); const s2 = ss / Math.max(1, rows.length - n);
    const T = {}; for (const r of rows) for (const c of r.cards) { if (c === '-') continue; const t = T[c] = T[c] || { id: c, n: 0, won: 0, used: 0, plays: 0, rounds: 0 }; t.n++; t.won += r.win; t.plays += r.played[c] || 0; t.used += r.played[c] ? 1 : 0; t.rounds += r.rounds; }
    const L = Object.values(T).map(t => { const i = at['c:' + t.id]; return Object.assign(t, { raw: x[i], se: Math.sqrt(s2 * inv[i][i]) }); });
    // how far cards truly differ: the spread of the raw worths less what chance alone gives
    if (known) { const k2 = known.tau * known.tau; for (const t of L) { const k = k2 / (k2 + t.se ** 2); t.worth = known.mean + k * (t.raw - known.mean); t.sd = Math.sqrt(k2 * t.se ** 2 / (k2 + t.se ** 2)); t.z = (t.worth - known.mean) / known.tau; t.sure = phi((t.worth - known.mean) / t.sd); }
        return { cards: known.cards.concat(L).sort((p, q) => q.worth - p.worth), mean: known.mean, tau: known.tau, sd: known.sd, battles: known.battles + rows.length }; }
    let mean = 0, w = 0; for (const t of L) { mean += t.raw / (t.se * t.se); w += 1 / (t.se * t.se); } mean /= w; let tau2 = 0; for (const t of L) tau2 += (t.raw - mean) ** 2 - t.se ** 2; tau2 = Math.max(1e-5, tau2 / L.length);
    for (const t of L) { const k = tau2 / (tau2 + t.se ** 2); t.worth = mean + k * (t.raw - mean); t.sd = Math.sqrt(tau2 * t.se ** 2 / (tau2 + t.se ** 2)); t.z = (t.worth - mean) / Math.sqrt(tau2); t.sure = phi((t.worth - mean) / t.sd); }
    L.sort((p, q) => q.worth - p.worth); return { cards: L, mean, tau: Math.sqrt(tau2), sd: Math.sqrt(s2), battles: rows.length };
}
module.exports = { rank };

if (require.main === module) {
    const seen = new Set(), rows = args.flatMap(f => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))).filter(r => !r.err && !r.bad && !(r.foe < 0.6)).filter((r, i, L) => !seen.has(r.s) && seen.add(r.s)), R = rank(rows, ONTO ? JSON.parse(fs.readFileSync(ONTO, 'utf8')) : null), f2 = v => (v >= 0 ? '+' : '') + v.toFixed(3);
    if (PICK) { console.log([...R.cards.slice(0, PICK), ...R.cards.slice(-PICK)].map(t => t.id).join(',')); process.exit(0); }
    console.log(R.battles + ' battles · average card ' + f2(R.mean) + ' · cards truly differ by ' + R.tau.toFixed(3) + ' · one battle varies by ' + R.sd.toFixed(2) + '\nrank card worth ± z sure battles won used plays');
    R.cards.forEach((t, i) => console.log([i + 1, t.id, f2(t.worth), t.sd.toFixed(3), t.z.toFixed(2), Math.round(t.sure * 100) + '%', t.n, Math.round(t.won / t.n * 100) + '%', Math.round(t.used / t.n * 100) + '%', (t.plays / t.n).toFixed(1)].join(' ')));
    if (OUT) fs.writeFileSync(OUT, JSON.stringify(R, (k, v) => typeof v === 'number' ? Math.round(v * 1e4) / 1e4 : v));
}
