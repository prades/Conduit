# The capsule

**Frozen: no agent edits anything in this folder.** It is not built, stamped, bundled or tested by any tool.

## What it is

A playable copy of Conduit as it was on **2026-12-12, at build `2026-11-17ke`** (main at `234fb2cd`), kept for two parts of the game that the main game no longer carries:

- **the 2D game** (`?engine=2d`): the game drawn in 2D, its fights in real time;
- **the old ground floor** (`?hexfloor=off`): the floor before the hexagon floor, with its old opening (the blackout, the old tutorial, the relays' and junction's repair, the class choice).

The owner, 2026-12-12: "Save the game as a capsule for now. We can't afford usage on its future development along side the circuit/underground story." Asked which: "Both". Asked how: "Separate copy".

The main game sends `?engine=2d` and `?hexfloor=off` here when they are asked for over the web (`js/config.js`, `enginePlan`'s `capsule`).

## The addresses

| Address | What it is |
|---|---|
| `capsule/` (`capsule/index.html`) | opens `play.html?engine=2d&hexfloor=off`: the 2D game on the old ground floor |
| `capsule/play.html?engine=2d&hexfloor=off` | the same, spelled out |
| `capsule/play.html?engine=2d` | the 2D game on the hexagon floor, as build `ke` had it |
| `capsule/play.html?engine=3d&battles=cards&hexfloor=off` | the 3D view with card battles on the old floor, as build `ke` had it (the view and three.js are in the copy) |

Any other word that build `ke` read still works here as it did then (`js/config.js` `enginePlan` in that build).

## Its saves

The capsule keeps its own saves. `play.html` here has one script added before the game's scripts that keeps every `localStorage` key the page asks for under `conduit_fp_capsule_` (the game's `conduit_fp_save` is stored as `conduit_fp_capsule_save`). The main game never reads or writes those keys, and the capsule never sees the main game's, though both are on the same site. A game saved on the old floor in the main game before the capsule was made is not carried over.

## What is in it, and how it was made

Copied at the same relative paths the page loads them from, from the main game at build `2026-11-17ke`:

- `play.html`: the players' page (made by `tools/bundle.js` from `game.html`), with the save script added and a note at its top;
- `js/init.js` (the page loads it after the bundle), `dist/conduit.js` (the game's scripts), `dist/view3d.js` and `vendor/three.min.js` (the 3D view, fetched only where the view is on);
- `fonts/battle/` (the battle faces and their licences);
- every picture in `js/imgmap.js` at the address the game loads it from (the WebP or PNG named there): `img/{cards,cards/attack,cave,evo,fx,hd,hud,props}`;
- `index.html` and this file, written for the capsule.

Nothing under `design/`, `docs/`, `tests/` or `tools/` was copied: the page loads none of it. It was opened over `http://` (Python's `http.server`) in Chromium at 1024×768: the old floor's opening in the Crystal Chamber, the network offline, the 2D picture, no page errors and no failed request.

To play it from a checkout, serve the repository over http (`python3 -m http.server`) and open `/capsule/`; a file opened from disk may be refused its fetches by the browser.
