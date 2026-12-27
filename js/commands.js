// ─────────────────────────────────────────────────────────
//  THE LONG-PRESS RING'S ORDERS, AND THE INFO PANEL
// ─────────────────────────────────────────────────────────
// A press and hold opens a ring (js/input.js handleLongHold; js/draw.js drawRadialMenu draws it and sets selectedRadialAction as the finger crosses a button), and executeCommand does the thing when the press
// ends. On YOUR FOLLOWER: INFO (its info page, js/unitinfo.js), ROSTER CARD (the Command Center with its card in view, js/commandcenter.js ccShowUnit), RE-ROLL (made again at the Crystal, js/helpers.js startFollowerReroll) and,
// while it holds a place, CALL BACK; on a CREATURE: ATTACK / STOW (the gun, js/gunfire.js) and INFO, the same page; on the ground: POSITION (the command pool holds that tile), CALL BACK while any does, and INFO
// (the INDEX, js/infodex.js). In a card battle: INFO on a creature, and no orders. What each offers: js/draw.js ringOptions.

// POSITION: the command pool (js/helpers.js getCommandPool) holds the tile
function issueMoveCommand(tile) {
    if (typeof cardBattleActive === "function" && cardBattleActive()) return;   // (never in a battle: a creature moves by its MOVE card there. The owner, 2026-12-27)
    getCommandPool().forEach(a => { a.job={ type:"move", target:tile, hex:true }; a.stance="hold"; });   // (hex: in the 3D game, a hex's middle there, js/npc.js, §2.85 of docs/CARD-BATTLES.md)
}

// CALL BACK (the owner, 2026-12-27: "I'm able to position my followers, but whenever they're positioned, I can't recall them. So, can you make it to where whenever a follower is positioned, you can call them back?"):
// one that holds the spot it was sent to follows you again; one that holds a room comes back to the squad if it has room (js/party.js partyCall says why not). On its ring, on its squad tile (js/party.js) and,
// for all of the squad at once, on the floor's ring. Returns how many come.
function followerPlaced(f) { return !!f && !f.dead && f.team === "green" && (!!f.post || (!!f.job && f.job.type === "move")); }
function followersPlaced() { return typeof followers === "undefined" ? [] : followers.filter(f => !f.post && followerPlaced(f)); }   // (the squad's: those that hold rooms have left it)
function followersCallBack(list) {
    let n = 0;
    for (const f of list || []) { if (!followerPlaced(f)) continue;
        if (f.post) { if (typeof partyCall !== "function" || !partyCall(f)) continue; } else { f.job = null; f.stance = "follow"; f._fpPath = null; f._guardEnemy = null; f._hexOwn = undefined; }
        n++; if (typeof floatingTexts !== "undefined") floatingTexts.push({ world: true, x: f.x, y: f.y, text: "COMING BACK", color: "#19e6c1", size: 12, life: 60, vy: -0.03 }); }
    if (n && typeof partyBarRender === "function") partyBarRender(true);
    return n;
}

// ── INFO PANEL (js/infodex.js draws it) ──
function openInfoPanel(targetTile, subject) {
    infoPanelTarget = targetTile;
    infoPanelSubject = subject || null;   // the follower or enemy that was pressed
    infoPanelOpen   = true;
    infoPanelPage   = null;      // always open on the target readout
}
function closeInfoPanel() {
    infoPanelOpen   = false;
    infoPanelTarget = null;
    infoPanelPage   = null;
    infoPanelSubject = null;
}

// ── COMMAND EXECUTION ─────────────────────────────────────
// Cycle the role of every follower in the command pool: brawler → mage ("sniper") → technician ("camper"). An evolved follower's role is its
// form's (js/evolution.js): it is skipped. The phone menu's SWITCH ROLES and the roster's squad orders use it. Returns how many it changed.
function cycleCommandPoolRoles() {
    const roles=["brawler","sniper","camper"];
    const pool=getCommandPool().filter(a=>!a.dead);
    let n=0;
    pool.forEach(f=>{ if (f.evolved) return; const i=roles.indexOf(f.role); f.role=roles[(i+1)%roles.length]; n++; });
    if (pool.length>0)
        floatingTexts.push({x:canvas.width/2,y:canvas.height/2-80,
            text:"→ "+roleLabel((pool.find(f=>!f.evolved)||pool[0]).role),color:"#0f8",life:90,vy:-0.2});
    return n;
}
function executeCommand() {
    commandMode=false; commandPendingTap=false;
    if (!selectedRadialAction) return;
    if (selectedRadialAction==="noop") { selectedRadialAction=null; return; }
    // a unit's order needs no tile under the press: a follower or a creature can be pressed where there is none
    const isUnitCmd = selectedRadialAction==="roster_card" || selectedRadialAction==="reroll_follower" || selectedRadialAction==="attack_mode" || selectedRadialAction==="stow_weapon" || selectedRadialAction==="call_back"
                      || (selectedRadialAction==="info" && (commandEnemyTarget||commandFollowerTarget)) || /_tech$/.test(selectedRadialAction);   // (rubble's orders need no tile; a fallen body's did, till the Specimens went, 2026-12-11)
    if (!commandTarget && !isUnitCmd) { commandMode=false; selectedRadialAction=null; return; }

    switch(selectedRadialAction) {
        // ── DOWN, on the ground: POSITION ──
        case "position": {
            if (commandTarget) issueMoveCommand(commandTarget);
            break;
        }
        // ── RIGHT: INFO ──
        case "info": {
            // (a creature's: the glass info page every card's INFO opens, js/unitinfo.js; the owner, 2026-12-27: "whenever you long press on a creature, it says info. Make sure that brings up a proper info page about
            // the creature". Until then it was the old panel's readout. On the bare floor: the INDEX, not a page that says NOTHING HERE)
            const who = commandEnemyTarget || commandFollowerTarget; if (who && typeof unitInfoOpen === "function") { unitInfoOpen(who); break; }
            openInfoPanel(commandTarget, { follower: commandFollowerTarget, enemy: commandEnemyTarget }); if (!who) infoPanelPage = "codex";
            break;
        }
        // ── CALL BACK: the one pressed, or on the floor's ring all of the squad that hold a place ──
        case "call_back": { followersCallBack(commandFollowerTarget ? [commandFollowerTarget] : followersPlaced()); break; }
        // ── UP on your follower: its card in the roster ──
        case "roster_card": {
            if (commandFollowerTarget && typeof ccShowUnit === "function") ccShowUnit(commandFollowerTarget);
            break;
        }
        // ── ARM / STOW ──
        case "attack_mode": {
            setPlayerAttackMode(true);
            // Fire straight away at whatever was long-pressed, so arming is one
            // gesture rather than two, and lock on to it: click it as often as you like, or hold (js/gunfire.js).
            if (commandEnemyTarget && !commandEnemyTarget.dead) { if (typeof gunLock === "function") gunLock(commandEnemyTarget); firePlayerShot(commandEnemyTarget); }
            break;
        }
        case "stow_weapon": {
            setPlayerAttackMode(false);
            break;
        }
        case "reroll_follower": {
            if (commandFollowerTarget) startFollowerReroll(commandFollowerTarget);
            break;
        }
        default: {
            // ── RUBBLE (js/techabilities.js): THERMITE DRILL sends a fire technician of the squad to drill it ──
            if (/_tech$/.test(selectedRadialAction) && commandTechTarget && typeof techRingAct === "function") techRingAct(commandTechTarget, selectedRadialAction.replace(/_tech$/, ""));
            break;
        }
    }
    commandTechTarget = null;
    commandMode=false; commandTarget=null;
}
