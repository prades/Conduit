// A CARD THAT CHANGED COMPANY (docs/CARD-REDESIGN.md §6.14; the owner, 2026-12-28, "Yes," to moving 35 cards): its product keeps its shape and is made again in its new company's colours, lit in its new company's
// light, with its new company's name on it. HOME: who makes it now (its model is still in its first maker's file). SKINS: "<first maker>><new maker>", a colour of the first's materials and labels -> the new one's.
// MOTHERWALL's own are here too: its look changed the same day (ceramic and navy -> the fallout shelter's cream, olive and lamp light)
const HOME = { rock_bottom: 'grudge', hurl: 'grudge', precision_cut: 'grudge', blood_thinner: 'grudge', res_assembly_line: 'motherwall', hand_me_down: 'motherwall', iron_supplement: 'motherwall', res_quarry: 'motherwall', rally: 'motherwall',
    overcharge: 'morewatt', miswire: 'morewatt', quake: 'morewatt', nest_egg: 'morewatt', dirty_work: 'morewatt', firewall: 'kelvin', cauterize: 'kelvin', corrode: 'honeybane', heavy_petal: 'honeybane', stand_firm: 'honeybane', early_bloom: 'honeybane', breakwater: 'honeybane',
    crushing_tide: 'elsewhere', bait: 'elsewhere', planted_feet: 'elsewhere', upheaval: 'elsewhere', cave_in: 'elsewhere', res_loose_earth: 'elsewhere' };
const SKINS = {
    'motherwall>motherwall': { '#0f2a4e': '#46521a', '#12a5a8': '#1d8a7c', '#38e8d8': '#ffd27a', '#d8d0c0': '#e2d5b4' },
    'elsewhere>grudge': { '#7a3cff': '#ff3d08', '#c9b2ff': '#a8adb5', '#150c2a': '#1b1d22', '#e9e4f6': '#4a4f58', '#4ff2ff': '#ffb04a', '#ff5fd8': '#ff5a1a' },
    'kelvin>grudge': { '#1e252f': '#22242a', '#8fdcff': '#ff7a2a', '#ff4a4a': '#ffb81a' },
    'honeybane>grudge': { '#e0a83a': '#ff3d08', '#f7f1df': '#e8ecf2', '#5a3410': '#1b1d22' },
    'morewatt>motherwall': { '#ffd400': '#e2d5b4', '#ff2fae': '#46521a', '#1d1038': '#262c0c', '#66f6ff': '#ffc861' },
    'elsewhere>motherwall': { '#7a3cff': '#46521a', '#c9b2ff': '#e2d5b4', '#150c2a': '#262c0c', '#e9e4f6': '#d8d0c0', '#4ff2ff': '#ffd27a', '#ff5fd8': '#ffb13a' },
    'honeybane>motherwall': { '#5a3410': '#46521a', '#8a5a08': '#46521a' },
    'grudge>morewatt': { '#ff3d08': '#ff2fae', '#1b1d22': '#2a1560', '#121315': '#1d1038', '#ffb81a': '#66f6ff', '#4a4f58': '#5a3ca0' },
    'elsewhere>morewatt': { '#7a3cff': '#ff2fae', '#c9b2ff': '#ffd400', '#150c2a': '#1d1038', '#ff5fd8': '#ffe033' },
    'motherwall>kelvin': { '#d8d0c0': '#cfdce6', '#0f2a4e': '#1e252f', '#12a5a8': '#5f6f80', '#38e8d8': '#8fdcff' },
    'honeybane>kelvin': { '#e0a83a': '#dfe7ef', '#f7f1df': '#2c323b', '#5a3410': '#1e252f', '#c86a0a': '#5fb8f0', '#1f3312': '#e3ecf4', '#8a5a08': '#8fdcff' },
    'grudge>honeybane': { '#ff3d08': '#e0a83a', '#1b1d22': '#3a5a1c', '#121315': '#25331a', '#ffb81a': '#f7f1df', '#4a4f58': '#8a5a08' },
    'motherwall>honeybane': { '#d8d0c0': '#f7f1df', '#0f2a4e': '#2f5a16', '#12a5a8': '#e0a83a', '#38e8d8': '#ffd35a' },
    'morewatt>honeybane': { '#ffd400': '#e0a83a', '#1d1038': '#2f5a16', '#66f6ff': '#ffd35a' },
    'grudge>elsewhere': { '#ff3d08': '#7a3cff', '#1b1d22': '#1c1040', '#121315': '#150c2a', '#ffb81a': '#4ff2ff', '#4a4f58': '#c9b2ff' },
    'motherwall>elsewhere': { '#d8d0c0': '#e9e4f6', '#0f2a4e': '#3a1f86', '#12a5a8': '#ff5fd8', '#38e8d8': '#4ff2ff' },
};
const HOUSE = { grudge: ['GRUDGE', '$ stencil'], motherwall: ['motherwall', '$ caprasimo'], morewatt: ['MOREWATT!', '$ dela'], kelvin: ['KELVIN+CROSS', '$ michroma'], honeybane: ['Honeybane', '700 $ bodoni'], elsewhere: ['ELSEWHERE', '700 $ syncopate'], double8: ['DOUBLE EIGHT', '900 $ mono'], offbrand: ['', '$ marker'] };
let SKIN = null;
function skinOn(id) { const o = GOODS[id], to = HOME[id] || o.m, c = SKINS[o.m + '>' + to]; SKIN = c ? { c, name: o.m === to ? null : HOUSE[to], to } : null; return to; }
const skinCol = c => SKIN && typeof c === 'string' && SKIN.c[c.toLowerCase()] || c;
{   // the labels are canvases: the same colours, and the first maker's name made the new one's, in its letters
    const P = CanvasRenderingContext2D.prototype, D = Object.getOwnPropertyDescriptor(P, 'fillStyle'); Object.defineProperty(P, 'fillStyle', { get() { return D.get.call(this); }, set(v) { D.set.call(this, skinCol(v)); } });
    const WHO = /grudge heavy|grudge|motherwall|morewatt!?|kelvin\+cross|honeybane|elsewhere/i, draw = f => function (t, ...a) { if (!SKIN) return f.call(this, t, ...a); if (SKIN.to === 'motherwall' && /unbounded/.test(this.font)) this.font = this.font.replace(/^\d+ /, '').replace('unbounded', 'caprasimo'); if (!SKIN.name || !WHO.test(t)) return f.call(this, t, ...a); const k = this.font, w = P.measureText.call(this, t).width, z = parseFloat(/([\d.]+)px/.exec(k)[1]); let y = z; t = String(t).replace(WHO, SKIN.name[0]); const set = () => { this.font = SKIN.name[1].replace('$', y.toFixed(1) + 'px'); }; set(); while (P.measureText.call(this, t).width > w && y > 6) { y *= 0.96; set(); } const r = f.call(this, t, ...a); this.font = k; return r; };
    P.fillText = draw(P.fillText); P.strokeText = draw(P.strokeText);
}
