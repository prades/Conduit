// ─────────────────────────────────────────────────────────
//  THE LONG-PRESS RING'S ORDERS, AND THE INFO PANEL
// ─────────────────────────────────────────────────────────
// A press and hold on a creature shows its glass info box while held (js/holdinfo.js, js/input.js handleLongHold); on the ground it does
// nothing. The old ring (POSITION / INFO / ROSTER CARD / ATTACK) was erased by the owner 2026-12-24. Only rubble keeps a ring
// (THERMITE DRILL, js/draw.js drawRadialMenu), and executeCommand does that when the press ends.

// POSITION: the command pool (js/helpers.js getCommandPool) holds the tile
function issueMoveCommand(tile) {
    getCommandPool().forEach(a => { a.job={ type:"move", target:tile, hex:true }; a.stance="hold"; });   // (hex: in the 3D game, a hex's middle there, js/npc.js, §2.85 of docs/CARD-BATTLES.md)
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
    // Only rubble's ring remains (THERMITE DRILL). The creature/ground POSITION/INFO ring was erased 2026-12-24 (js/holdinfo.js).
    if (selectedRadialAction && /_tech$/.test(selectedRadialAction) && commandTechTarget && typeof techRingAct === "function")
        techRingAct(commandTechTarget, selectedRadialAction.replace(/_tech$/, ""));
    selectedRadialAction = null;
    commandTechTarget = null;
    commandMode=false; commandTarget=null;
}
