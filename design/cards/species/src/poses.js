// the final poses: [the MOVE view, a second MOVE view, the BLOCK stance, the stance a little turned] for each creature
const fs=require('fs'); const K=1.75,M=.35;
const S={ quillstone:[9930,{rx:.45,ry:-.5,y:.05}], thermite:[9931,{a:-1,rx:.1}], maw:[9932,{e:{sw:.1,rot:.75,z:0,y:.25,fang:.15}},{e:{sw:0,rot:0,z:0,y:0,fang:0}}], igloo:[9933,{ry:1.57,rz:.16}], thunderhead:[9934,{rx:.5}], hovershell:[9935,{rx:.68,y:.25}], mimic:[9936,{row:.4,r:1.05,lean:.25}],
 gooproxy:[9937,{kin:[[-.3,-.1,.28,-.3],[0,-.18,.36,0],[.3,-.1,.28,.3]]}], hornshell:[9938,{e:{pull:1,ring:0}}], hammerslug:[9939,{rx:.2,y:.05}], hydrastone:[9940,{a:-1.5,rx:.25}], divepod:[9941,{rx:.6,ry:-.4,a:.5}], sundew:[9942,{e:.55}], shrub:[9943,{a:.01,t:1.13}], coralcrab:[9944,{e:{dig:1}}],
 dustjaw:[9945,{e:{dig:1}},{e:{walk:1,step:.9}}], adobe:[9946,{dn:.16,a:-.3,ry:.3}], dustfeeler:[9947,{a:1.6,heap:[2,2,2,2]}], grindstone:[9948,{a:-1}], capstone:[9949,{a:-1.9}], amberlash:[9950,{hide:.65}],
 // METAL (2026-12-27)
 deadweight:[9951,{wind:{a0:1.5,da:-2.4,r:.46,y0:-.12,y1:-.16}},{go:1,t:.7,roll:.9}], silverhood:[9952,{rx:-.06,kn:[[-.12,.4,.42,-.7],[.12,.4,.47,.7]]},{t:.3}], acceleratorbug:[9953,{shut:.15},{t:.7}] };
const L=Object.keys(S),n=3; const J=L.map(k=>({id:k,of:k,form:S[k][0],views:[[M,0,0,Object.assign({t:1},S[k][2]||{})],[1.0,0,0,Object.assign({t:1},S[k][2]||{})],[K,0,0,S[k][1]],[K+.45,0,0,S[k][1]]]}));
{ const q=id=>J.find(x=>x.id===id); q('silverhood').views[2][0]=1.3; q('acceleratorbug').views[2][0]=2.1; }
{ const j=J.find(x=>x.id==='dustjaw'); j.views[0][0]=.52; j.views[2][0]=1.68; } // his hood toward you, and toward the blow
J.push({id:'blightspider',of:'blightspider',views:[[M,1,0],[1,1,0],[K,0,0],[K,0,0]]},{id:'tidestrider',of:'tidestrider',views:[[M,1,0],[1,1,0],[K,0,0],[K,0,0]]},{id:'seeper',of:'seeper',views:[[M,1,0],[1,1,0],[K,0,0],[K,0,0]]});
for(let i=0;i<n;i++) fs.writeFileSync('rest/s4_'+i+'.json',JSON.stringify(J.filter((_,j)=>j%n===i)));
