import json,re,html,os
from PIL import Image
W=os.path.dirname(os.path.abspath(__file__))+'/'
D=json.load(open(W+'data.json')); FF={f['id']:f for f in D['f'] if f.get('got')==f['id']}
# element: name, field, word on the field, ink on the field, accent on white
E=[('fire','Fire','#ff5a2b','#ff7a50','#2a0800','#b83208'),('electric','Electric','#ffdc2e','#ffe978','#2b2300','#7d6200'),('ice','Ice','#4aa3dd','#6fb9e8','#03253b','#1a689c'),
('toxic','Toxic','#2f9e4a','#4db566','#03210b','#1f7a37'),('flux','Flux','#7b45d9','#9264e6','#ffffff','#6a35c8'),('core','Core','#0b8272','#2a9788','#ffffff','#08705f'),
('blossom','Bloom','#ff8fc6','#ffabd5','#3a0620','#b02a74'),('water','Water','#1f5fd0','#4078dd','#ffffff','#1c56bd'),('ground','Ground','#cfa067','#dcb685','#2c1a04','#875a1e'),
('rock','Rock','#eca33c','#f3b963','#2e1a00','#8f5a08'),('metal','Metal','#8ba0c2','#a3b5d1','#0c1626','#48607f')]
S='Support'; N0='No damage'
# id: flavor, basic, seconds [(name, support?, words)], ability (name, words), ultimate words, support?
T={
'quillstone':('Black rock with a back full of red-hot crystals. Do not pat.','Can set an enemy on fire.',[('QUILL BURST',0,'Five quills in a fan. Shoves enemies back.'),('EMBER SLASH',0,'Charges through a line of enemies and comes out behind them.')],None,('QUILLSTORM',0,'Sixteen quills, in every direction at once.')),
'embercowl':('A hood with nobody in it. Just the coals, wide awake.','Can set an enemy on fire.',[('HEXFIRE',0,'A burst of fire that throws enemies outward.')],('WILDFIRE','Hit an enemy that is already burning and the ones beside it catch fire too.'),('METEOR RAIN',0,'Fourteen burning rocks fall on one patch of floor.')),
'thermite':('Half bear, half drill. Doors are for other people.','Dives under the floor, comes up under an enemy.',[('THERMAL VENT',0,'A hot vent. Friends on it gain fire energy, enemies on it get hurt.')],('DEEP BURROW','Next to its own vent, it is always blocking.'),('FAULTLINE',0,'Tunnels in a line, with a spike for each enemy on it.')),
'electroskink':('A lizard with a lightning bolt for a tail. Already behind you.','Can stun.',[('ZIGZAG DASH',0,'Zigzags through and hits everyone on the way.')],('RUNNING CURRENT','The more energy it holds, the faster it is.'),('LIGHTNING CIRCUIT',0,'A ring of lightning for three turns. It shocks whoever is inside and stuns whoever crosses it.')),
'thunderhead':('A storm cloud with horns. An umbrella will not help.','Jumps from enemy to enemy, and can stun them.',[('STATIC VORTEX',0,'Drags a whole crowd of enemies toward one spot.')],('GROUNDING ROD','Catches electric energy a friend was about to lose.'),('THUNDERSTORM',0,'Four bolts a turn, for three turns. It moves with it.')),
'hovershell':('It glides. It hums. Everything near it runs a little faster.','Landing it earns an electric energy.',[('ION ORB',0,'A floating orb. Friends near it move farther and gain energy. Enemies that touch it get zapped.')],('CONDUCTIVE SKIN','Electric energy boosts the friends beside it as if it were their own element.'),('DRIFT SLASH',0,'Cuts all round an enemy and glitches it. Your whole squad speeds up.')),
'maw':('That is not a cave. Caves do not breathe out.','Can slow an enemy down.',[('CHOMP',0,'Bites an enemy and everyone beside it, and drags them closer.')],('COLD SNAP','Enemies next to it cannot walk as far.'),('ABSOLUTE ZERO',2,'Swallows the three nearest enemies whole. They are gone for three turns.')),
'rimestar':('Three blades, one crystal, zero small talk.','Can slow an enemy down.',[('ICICLE VOLLEY',0,'Three icicles in a fan. Shoves enemies back.')],('PERMAFROST AIM','A slowed enemy cannot dodge it by moving.'),('WHITEOUT',0,'A blizzard for three turns that moves with it. It hurts and slows.')),
'igloo':('Somebody put skates on a wall. The wall loves it.','One solid ram.',[('GLACIER WALL',1,'A wall of ice for three turns. Nobody walks or attacks through it.')],None,('ICE RINK',0,'Freezes the floor for three turns. Enemies are hurt and slowed, your squad speeds up.')),
'seeper':('A small volcano that learned to walk. It leaks.','Can poison.',[('ERUPTION',0,'Blows its top. Everyone nearby is thrown back.'),('TOXIC STOMP',0,'Stamps, and knocks back whoever is next to it.')],('PRESSURE VALVE','Give an enemy the same status twice and it sprays onto the ones beside it.'),('TOXIC UNDERTOW',0,'A poison wave. Everyone near flies three spaces.')),
'rotshard':('It looks like treasure. That is the first trick.','Eats through armor, so every later hit does more.',[('ROTTEN DECOY',0,'A fake that hurts and poisons enemies next to it.')],('DECOY BOMB','Leave the fake for three rounds and it explodes.'),('TOXIC PUDDLE',0,'A pool for three turns. Shards hurt enemies in it, and they are poisoned.')),
'blightspider':('Eight legs, one barrel, and nobody has read the label.','A quick stab.',[('TOXIC THREAD',2,'A thread that poisons an enemy, then stays on the floor as a trap.')],('THREAD TRIP','Leaves poison thread everywhere it walks.'),('CONTAMINATION NETWORK',0,'A web over the field for five turns. Touch a strand: hurt and poisoned.')),
'mimic':('A puddle with four knives. The puddle is the friendly part.','Can blind.',[('GRAVITY SLAM',0,'Slams down and throws back everyone nearby.'),('RIFT IMPALE',0,'Pops up right beside its target.')],('ECHO STEP','Stops next to an enemy and gets to act first.'),('SHARD VORTEX',0,'Whirling shards for four turns. Pulls enemies in, hurts them, and heals itself.')),
'voidstar':('A spiked starfish carrying a little galaxy. Carefully.','Can blind.',[('MAELSTROM',0,'A swirl that throws a crowd outward.')],('EVENT SHADOW','Attack it and miss, and you lose your next attack.'),('EVENT HORIZON',0,'A black hole for three turns. It pulls enemies in and crushes them.')),
'gooproxy':('A window to somewhere else. Something is looking back.','A nudge from another dimension.',[('PHASE FIELD',2,'Bends a patch of space. Everyone in it, friends too, moves one step at a time.')],('SPLIT ATTENTION','The first attack each round on a friend beside it might just miss.'),('PROXY SWARM',0,'Three copies lure enemies in, then burst.')),
'jellyram':('A jellyfish round a glass cage. It bounces. You will not.','Can stun.',[('WOBBLE SLAM',0,'Drops its weight and knocks back whoever is close.')],('JELLY BODY','Cannot be pushed. Trying only makes it hit harder.'),('JELLY SHIELDS',1,'Wraps your whole squad in jelly for five turns. Attackers bounce off.')),
'hornshell':('A spiked wheel with tentacles. It gets loud.','Can glitch an enemy.',[('ECHO PULSE',0,'A pulse that shoves back every enemy near it. Needs a round to recharge.')],None,('WAVE MAKER',0,'Three big waves in a row, each one pushing enemies farther back.')),
'hammerslug':('In no hurry at all, right up until it rolls.','One very sharp hello.',[('SHELL GUARD',0,'Hits every enemy nearby and pulls them in.'),('BLADE ROLL',0,'Rolls through enemies and leaves shield goo behind for friends.')],('GOO ECONOMY','The goo lasts longer with a friend beside it.'),('SHOCKWAVE SLAM',0,'Stuns everyone round it and pushes them back.')),
'sundew':('Smells like dessert. You are the dessert.','Can poison.',[('SWEET SCENT',0,'Smells so good that enemies come closer. It hurts.')],('NECTAR DRIP','Friends that stop beside it heal a little.'),('CONSUME',0,'Swallows an enemy and chews for three turns.')),
'shrub':('The flower at the end of the garden nobody waters twice.','Can poison.',[('SEEDFALL',1,'Drops seeds that heal your squad.'),('BRIAR SWEEP',0,'Swings its thorns and pushes everyone back.')],('BRAMBLE LINE','Enemies that walk past it get snagged.'),('PINK THICKET',0,'Holds and hurts enemies, and heals friends.')),
'coralcrab':('A stone tulip in pink grass. Lovely. Weighs a ton.','A tap from a very heavy flower.',[('TAPROOT',2,'Roots an enemy to the spot. It can still swing, it just cannot leave.')],('ROOTED GROUND','Friends beside it cannot be pushed.'),('REEF PILLAR',1,'Grows a wall for five turns. Nobody gets past it, and it heals your squad.')),
'hydrastone':('A wave that found a rock and decided to keep it.','Can soak an enemy.',[('WHIRLPOOL',0,'Spins everyone nearby in closer.')],('SOAKS ATTACKERS','Hit it, and you get soaked.'),('TIDAL WAVE',0,'One big wave. Everyone it hits is soaked.')),
'tidestrider':('It walks on water. It would like you to notice.','Can soak an enemy.',[('BOLT BARRAGE',0,'Three shots in a fan. Shoves enemies back.')],('RAIN DANCER','Hits harder when its target is soaked.'),('RAIN STORM',2,'Four turns of rain on every enemy. Nobody dries off.')),
'divepod':('Part turtle, part submarine. Entirely unbothered.','Can soak an enemy.',[('MURK',1,'A cloud of dark water. No ranged attack gets through it, yours included.')],('SONAR PING','Marks an enemy so your squad hits it harder.'),('BUBBLE FLOOD',2,'Bubbles everywhere for three turns. Enemies are soaked and slowed.')),
'dustjaw':('The floor has teeth now. Sorry.','Can slow an enemy down.',[('FROM UNDER',0,'Digs in, comes up under an enemy, mouth first.')],('ANCHORED AMBUSH','Cannot be pushed or pulled. If it has not moved, its bite always slows.'),('SINKHOLE',0,'The floor gives way under an enemy and everyone beside it. They are stuck for a turn.')),
'adobe':('A bell made of bricks. When it rings, look up.','Can slow an enemy down.',[('BOULDER',0,'Lands at the end of the next round. Anyone still under it is out.')],('BRICK ARMOUR','Physical hits hurt it less.'),('FORT',1,'A brick wall across the field for three turns.')),
'dustfeeler':('You will only ever see the feelers. Be glad.','Can slow an enemy down.',[('TUNNEL',1,'Digs a tunnel your squad can use for two turns.')],('TREMOR SENSE','Enemies that stop near it are slowed.'),('TUNNEL NETWORK',1,'For three turns your squad can pop up anywhere.')),
'grindstone':('A cave that chews. Always with its mouth open.','Exactly what it sounds like.',[('BREATHE IN',0,'Breathes in, and enemies slide toward the teeth.')],('CHEWS ITS ARMOR BACK','Heals every time it chews someone.'),('FEEDING FRENZY',0,'Grinds through everyone in a line, wall to wall.')),
'capstone':('An upside-down pyramid on legs. No refunds.','A straight shot from the crystal in its chest.',[('RING OF STONES',0,'For three turns, stones hit whoever is next to it.')],('CRYSTAL CHARGES','Skip a round of attacking and its next beam is half again as strong.'),('GREAT BEAM',0,'One huge beam that hits everyone in the line.')),
'amberlash':('Just a boulder. Nothing to see here. Come a little closer.','Longer than you think.',[('TONGUE GRAB',0,'Yanks a friend or an enemy to its side.')],('JUST A ROCK','Sits still for a round, and enemies take it for a rock.'),('GIANT SWEEP',0,'One enormous tongue swing. Everyone in front is knocked back.')),
'deadweight':('A wrecking ball that got tired of waiting for a crane.','Can leave an enemy bleeding.',[('CHAIN HOOK',0,'Hooks an enemy and drags it onto the spikes.')],('BUILDS UP SPEED','The farther it rolls, the harder its next hit.'),('SKY DROP',0,'Goes up. Comes down. On everyone.')),
'silverhood':('Under the cloak: knives. Under the knives: more knives.','Can leave an enemy bleeding.',[('THERE AND BACK',0,'Knives that hit on the way out and the way back.')],('OPENS WOUNDS','Hits harder when its target is already bleeding.'),('ONE FOR EVERYONE',0,'One big knife for each enemy on the field.')),
'acceleratorbug':('A train of iron plates with somewhere to be.','Can leave an enemy bleeding.',[('FAST LANE',1,'Friends on this strip move two spaces farther.')],('FRIENDS NEARBY ARE FAST','Friends that start the round beside it move farther.'),('LAUNCH THE TEAM',0,'Fires each friend at the nearest enemy.')),
}
ORDER=list(T)
NAMES={'blossom':'Bloom'}
esc=html.escape
def typ(f,c,sup):
    return N0 if sup==2 else S if sup else c.capitalize() if c else ''
def move(kind,name,ty,words):
    sup=' sup' if ty==S else ''
    head=(f'<b>{esc(name)}</b> ' if name else '')+(f'<i class="ty{sup}">{esc(ty)}</i>' if ty else '')
    if not name: return f'<div class="m"><dt>{kind}</dt><dd><i class="ty">{esc(ty)}.</i> {esc(words)}</dd></div>'
    return f'<div class="m"><dt>{kind}</dt><dd>{"<span class=h>"+head+"</span>" if head else ""}{esc(words)}</dd></div>'
chk=[]
def card(i):
    f=FF[i]; fl,ba,sec,ab,ul=T[i]; cs={c['name']:c for c in f['cards']}
    w,h=Image.open(W+f'img/{i}.webp').size
    b=[c for c in f['cards'] if c['kind']=='basic'][0]; bn='' if b['name']=='BASIC ATTACK' else b['name']; out=[move('Basic',bn,typ(f,b['dtype'],0),ba)]
    mv=[c['name'] for c in f['cards'] if c['kind']=='move']; assert sorted(mv)==sorted(s[0] for s in sec),(i,mv)
    for n,(name,sup,words) in enumerate(sec): out.append(move('Secondary',name,typ(f,cs[name]['dtype'],sup),words))
    if ab:
        P=[p['name'] for p in f['passive']]; assert any(ab[0] in p.split(' · ') for p in P),(i,ab[0],P); out.append(move('Ability',ab[0],'',ab[1]))
    U=[c['name'] for c in f['cards'] if c['kind']=='ult'][0]; assert U==ul[0],(i,U); ut=f['ultTypes'] or []
    ut=' and '.join(t.capitalize() for t in ut) if ut and not ul[1] else (N0 if ul[1]==2 else S)
    if i=='acceleratorbug': ut="Friends' own hits"
    out.append(move('Ultimate',U,ut,ul[2]))
    tall='tall' if h/w>1.05 else ''
    return f'''<article class="f" id="{i}"><figure><img src="img/{i}.webp" width="{w}" height="{h}" alt="{esc(f['name'].title())}"></figure><div class="t"><h3>{esc(f['name'])}</h3><p class="c">{f['cls'].capitalize()} <span>{f['fam'].capitalize()}</span></p><p class="fl">{esc(fl)}</p><dl>{''.join(out)}</dl></div></article>'''
def nm(x): return NAMES.get(x,x.capitalize())
def lst(v): return ', '.join(nm(x) for x in v if x!='light')
def band(k,extra=''):
    e=E[k]; ids=ORDER[k*3:k*3+3]; assert all(FF[i]['el']==e[0] for i in ids),(e,ids)
    be,bt=D['beats'][e[0]],D['beaten'][e[0]]
    ic=D['icons'].get(e[0],'')
    return f'''<section class="band {e[0]}" style="--fd:{e[2]};--wd:{e[3]};--on:{e[4]};--ac:{e[5]}"><header><h2>{e[1]}</h2><p class="vs">{extra}<span><b>Strong against</b> {lst(be)}</span><span><b>Weak to</b> {lst(bt)}</span></p></header><div class="trio">{''.join(card(i) for i in ids)}</div></section>'''
def cover():
    cols=''.join(f'''<div class="col" style="--fd:{e[2]};--on:{e[4]}"><h2>{e[1]}{"<em>Coming soon</em>" if e[0]=="metal" else ""}</h2>'''+''.join(f'<div class="u"><img src="img/{i}.webp" alt=""><span>{esc(FF[i]["name"].title())}</span></div>' for i in ORDER[k*3:k*3+3])+'</div>' for k,e in enumerate(E))
    return f'''<section class="sheet cover"><div class="title"><h1>Conduit</h1><p>Every follower starts out plain: a Brawler, a Mage or a Technician. Give it one energy and it becomes one of these.</p></div><div class="wall">{cols}</div></section>'''
def key():
    sp={}
    for i in ORDER:
        f=FF[i]; sp[f['fam']]=(f['weak'],f['resist'])
    rows=''.join(f'<tr><th>{k.capitalize()}</th><td>{", ".join(x.capitalize() for x in w)}</td><td>{", ".join(x.capitalize() for x in r)}</td></tr>' for k,(w,r) in sorted(sp.items()))
    st=[('Burning','loses health each turn'),('Bleeding','loses health each turn'),('Poisoned','its hits are 40% weaker'),('Soaked','electric, ice and toxic hit it harder'),('Slowed','walks fewer spaces'),('Stunned','loses its turn'),('Glitched','loses its next attack'),('Blinded','half its attacks miss')]
    return f'''<section class="key"><div><h2>Three jobs</h2><p><b>Brawlers</b> get in close and take the hits.</p><p><b>Mages</b> do their damage from far away.</p><p><b>Technicians</b> look after everyone else: walls, traps, shields, shortcuts.</p><p>The Ultimate is the big one. It takes a lot of energy, so you have to earn it.</p></div><div><h2>Six species</h2><table><thead><tr><th></th><th>Hurt more by</th><th>Shrugs off</th></tr></thead><tbody>{rows}</tbody></table></div><div><h2>Bad things that happen</h2><dl>{''.join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in st)}</dl></div></section>'''
CSS=open(W+'sheet.css').read()
body=cover()+''.join(f'<div class="sheet">{band(a)}{band(b)}</div>' for a,b in [(0,1),(2,3),(4,5),(6,7),(8,9)])+f'<div class="sheet">{band(10,"<span class=soon>Coming soon</span>")}{key()}</div>'
open(W+'index.html','w').write(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Conduit: The Followers</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="claude:search" content="Every follower in Conduit: picture, element, attacks, damage types, ability and Ultimate"><style>{CSS}</style></head><body><main>{body}</main></body></html>''')
print('ok',len(T),'followers')
