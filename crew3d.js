/* Mechanics: jointed figures with foot-planted walking and blended work poses. */
'use strict';
(()=>{
const {Geo,mat,mix,clamp,ease,sub,add,dot,cross,norm,shade,mul,T,S,RX,RY,RZ,pt,basis}=SW
const {sin,cos,PI,abs,min,max,sqrt,floor,hypot,pow,sign,atan2}=Math
const COAT=['#e8873a','#2fae98','#8d7be0','#d9485f'],SKIN=['#f0b088','#a0603f','#d99b68','#6f4632'],HAIR=['#4a2f22','#1c1518','#6e4a2c','#15131a']
const B={pelvis:0,chest:1,head:2,uaL:3,uaR:4,faL:5,faR:6,haL:7,haR:8,thL:9,thR:10,shL:11,shR:12,ftL:13,ftR:14,gun:15,cloth:16,pad:17,mug:18,NB:20}
const UA=11.4,FA=10.4,TH=16.4,SH=15,ANK=3.3

function figure(k){
 const g=new Geo,coat=mat(COAT[k],{r:.8,t:SW.L.cloth,s:22}),deep=mat(shade(COAT[k],.72),{r:.82,t:SW.L.cloth,s:22}),skin=mat(SKIN[k],{r:.55}),hair=mat(HAIR[k],{r:.6}),navy=mat('#232a3d',{r:.8,t:SW.L.cloth,s:22}),boot=mat('#241d1c',{r:.5}),sole=mat('#0d0d12',{r:.9}),glove=mat('#2c303d',{r:.75}),refl=mat('#e9edf0',{r:.35,e:.12}),metal=mat('#c9d0da',{r:.25,m:1})
 const on=(b,fn)=>{g.bone=b;fn()}
 // Rounded body section lofted between heights: [y, half width, half depth, z offset]
 const loft=(rows,M,nu=16)=>g.grid((a,b)=>{const f=b*(rows.length-1),i=min(rows.length-2,floor(f)),t=f-i,[p,q]=[rows[i],rows[i+1]],r=p.map((v,j)=>mix(v,q[j],t)),w=a*2*PI,c=cos(w),s=sin(w);return [sign(c)*pow(abs(c),.82)*r[1],r[0],sign(s)*pow(abs(s),.82)*r[2]+(r[3]||0)]},nu,(rows.length-1)*2,M,{wrap:true,out:p=>[0,p[1],0]})
 const limb=(b,rows,M)=>on(b,()=>g.lathe([0,0,0],[0,-1,0],rows,11,M))
 on(B.pelvis,()=>{loft([[-5.5,.4,.4],[-5,4.2,3.6],[-2.5,6.4,4.8,-.3],[1,6.6,4.8,-.2],[4,6,4.3],[4.6,.3,.3]],coat);g.grid((a,b)=>{const w=a*2*PI;return [cos(w)*6.5,mix(2.2,4,b),sin(w)*4.8]},18,1,sole,{wrap:true,out:[0,3,0]});g.box(-1.2,2,4.5,2.4,2.2,.8,metal,.3);g.box(5.6,-2.6,-1.6,1.8,5,3.6,mat('#7a4a2c',{r:.7}),.5)})
 on(B.chest,()=>{
  loft([[-1,5.6,4],[3,6.1,4.4],[8,7.3,5,.2],[12.5,8,5.1,.1],[16,7.6,4.5,-.3],[18.4,4.6,3.4,-.5],[19.4,2.8,2.7,-.4]],coat,18)
  loft([[17.6,2.6,2.6,-.2],[21.5,2.35,2.4,.3]],skin,10)
  g.grid((a,b)=>{const w=mix(-.4,PI+.4,a);return [cos(w)*3.9,mix(17.6,20.2,b)-(sin(w)>0?1.4*sin(w):0),sin(w)*3.3*-1]},12,1,deep,{out:[0,18,0]})
  for(const y of [8.6])g.grid((a,b)=>{const w=a*2*PI,c=cos(w),s=sin(w);return [sign(c)*pow(abs(c),.82)*7.72,mix(y,y+1.7,b),sign(s)*pow(abs(s),.82)*5.34+.2]},22,1,refl,{wrap:true,out:p=>[0,p[1],0]})
  g.box(-.22,1,4.6,.44,16,.75,deep,.15);g.box(2,11.8,4.4,3.6,2.4,.9,mat('#f4efe2'),.2);g.box(-5.8,11.2,4.3,3.4,3.4,.8,deep,.2)
 })
 on(B.head,()=>{
  g.ball([0,5.6,.2],[4.55,5.6,4.95],skin,16,12);g.ball([0,2.6,1.2],[3.5,2.9,3.7],skin,12,8);g.ball([0,4.5,5.1],[.85,1.15,1.05],skin,8,6)
  for(const q of [1,-1]){g.ball([q*4.5,4.9,0],[.75,1.4,1],skin,8,6);g.ball([q*1.85,5.7,4.62],[.72,.85,.4],mat('#fbfbfb',{r:.3}),8,6);g.ball([q*1.8,5.65,4.95],[.42,.55,.22],mat('#1a1416',{r:.2}),6,5);g.box(q*1.9-1,7,4.55,2,.45,.5,hair,.2)}
  g.box(-1.25,2.4,4.55,2.5,.42,.4,mat(shade(SKIN[k],.62)),.2)
  g.ball([0,6.6,-.9],[4.85,5.2,4.7],hair,16,10);if(k===2)g.ball([0,1.9,1.5],[3.62,2.6,3.65],hair,12,8);if(k===2)g.box(-1.6,3.05,4.6,3.2,.6,.6,hair,.25)
  if(k===1||k===3){g.ball([0,6.4,-5.6],[1.8,1.8,1.6],hair,8,6);g.lathe([0,6.3,-6],[0,-2.2,-7.6],[[0,1.6],[4,2],[7.6,1.3],[8.7,.2]],9,hair)}
  // Cap
  g.grid((a,b)=>{const w=a*2*PI,p=b*PI/2;return [5.05*cos(p)*cos(w),8.2+4.3*sin(p),5.35*cos(p)*sin(w)-.1]},18,7,deep,{wrap:true,out:[0,7,0]});g.grid((a,b)=>{const w=mix(.32,PI-.32,a);return [cos(w)*mix(4.8,5.3,b),8.2-b*.7,sin(w)*mix(4.9,9.6,b)]},12,3,deep,{normal:()=>[0,1,.12]});g.grid((a,b)=>{const w=a*2*PI;return [5.12*cos(w),mix(7.7,8.9,b),5.42*sin(w)-.1]},18,1,navy,{wrap:true,out:[0,8,0]});g.box(-1.5,9.2,4.3,3,1.7,.9,mat('#fff3dc'),.3)
 })
 for(const [u,f,h,q] of [[B.uaL,B.faL,B.haL,1],[B.uaR,B.faR,B.haR,-1]]){
  on(u,()=>{g.ball([0,-.4,0],[2.85,2.8,2.85],coat,10,8);g.lathe([0,0,0],[0,-1,0],[[0,2.75],[4,2.65],[UA,2.35]],11,coat);g.lathe([0,0,0],[0,-1,0],[[6.6,2.72],[8,2.62]],11,refl,false)})
  on(f,()=>{g.ball([0,0,0],[2.4,2.4,2.4],coat,9,7);g.lathe([0,0,0],[0,-1,0],[[0,2.35],[3,2.3],[4.4,2.45],[4.6,1.9]],11,coat);g.lathe([0,0,0],[0,-1,0],[[4.2,1.95],[8,1.6],[FA,1.4]],10,skin)})
  on(h,()=>{g.lathe([0,.9,0],[0,-1,0],[[0,1.75],[1,1.6],[1.9,1.5]],9,glove);g.ball([0,-1.6,.1],[1.35,2.1,1.85],glove,9,7);g.ball([0,-3,.9],[1.2,1.6,1.3],glove,8,6);g.ball([-q*.6,-1.3,1.9],[.7,1.3,.75],glove,7,5)})}
 for(const [t,s,f] of [[B.thL,B.shL,B.ftL],[B.thR,B.shR,B.ftR]]){
  limb(t,[[0,3.6],[4,3.65],[10,3.15],[TH,2.75]],coat);on(t,()=>g.ball([0,0,0],[3.6,3.4,3.7],coat,10,7))
  on(s,()=>{g.ball([0,0,.1],[2.85,2.85,2.95],coat,10,8);g.box(-2,-2.4,1.9,4,4.6,1.3,deep,.6);g.lathe([0,0,0],[0,-1,0],[[0,2.75],[4,2.8],[9.8,2.45],[11.4,2.7],[11.6,2.1]],11,coat);g.lathe([0,0,0],[0,-1,0],[[7,2.78],[8.5,2.68]],11,refl,false);g.lathe([0,0,0],[0,-1,0],[[10.6,2.2],[SH+.4,2.25]],11,boot)})
  on(f,()=>{g.ball([0,-.7,1.3],[2.45,2.3,4.7],boot,12,8);g.box(-2.45,-ANK,-3.2,4.9,1.2,9.4,sole,.55)})}
 on(B.gun,()=>{const r=mat('#e2452f',{r:.4}),d=mat('#1a1d28');g.box(-1.1,-4.6,-.6,2.2,5,2.6,d,.7);g.lathe([0,.9,-2.6],[0,.9,5],[[0,1.6],[.8,2.1],[4.6,2.1],[6,1.4],[7.6,1.2]],12,r);g.lathe([0,.9,5],[0,.9,9],[[0,.85],[4,.85]],8,metal);g.box(-1.5,-6.6,-1.2,3,2.2,3.8,d,.5)})
 on(B.cloth,()=>g.box(-3,-3.4,1.2,6,1.6,5,mat('#ffe9a8',{r:.9,t:SW.L.cloth,s:12}),.7))
 on(B.pad,()=>{g.box(-5,-.5,-3.6,10,.9,7.4,mat('#171a24',{r:.3}),.4);g.quad([-4.4,.5,-3],[4.4,.5,-3],[4.4,.5,3.2],[-4.4,.5,3.2],mat('#ffffff',{t:SW.L.panels,e:.9}),[[.5,.5],[1,.5],[1,1],[.5,1]])})
 on(B.mug,()=>{g.lathe([0,-1.8,2.4],[0,2,2.4],[[0,1.3],[3.8,1.55]],12,mat('#f4efe2',{r:.3}),false);g.lathe([0,1.4,2.4],[0,1.5,2.4],[[0,1.4],[.1,1.4]],12,mat('#3b2217',{r:.2}));g.box(-.4,-1,3.8,.8,2.2,1.4,mat('#f4efe2'),.3)})
 return g
}

/* Pose vector: hip height, lean, twist, roll, head yaw, head pitch, left hand xyz, right hand xyz (chest space), stance, kneel, squash */
const POSE={
 stand:[0,.02,0,0,0,.03,10.6,-4.4,1.6,-10.6,-4.4,1.6,3.9,0],
 hips:[-.4,-.03,.06,.03,.25,-.04,8.4,.6,-1.2,-8.4,.6,-1.2,5.2,0],
 wheel:[-6.4,.44,-.16,0,-.02,.14,3.8,3.8,16.4,-3.6,4.6,14.8,6,0],
 wheelB:[-6.1,.48,.10,0,.06,.12,5,5.4,16.4,-2.4,3.6,15.4,6,0],
 low:[-18,.42,-.10,0,.05,.10,7.4,3,10,-4.4,6.4,17,5,1],
 lowB:[-17.7,.46,.16,0,-.05,.12,7.4,3.2,10,-8.6,9.6,16.6,5,1],
 tablet:[-.2,.05,0,.02,-.03,.50,3.6,6.4,11,-2.4,8.6,11.4,4.2,0],
 rummage:[-1.8,.34,0,0,.1,.38,5.2,1.2,14.6,-5.4,.6,13.6,4.6,0],
 under:[-2.6,.12,.10,0,-.08,-.10,4.6,8.4,15.4,-3.4,10.6,14.8,5.4,0],
 wipe:[0,-.05,0,.05,-.12,-.05,9.6,-3.6,2,-1.4,23.4,7.6,4,0],
 lookup:[-.6,-.10,.12,0,.12,-.42,9,1.2,2.4,-3,14.6,10.5,4.8,0],
 sip:[0,-.02,0,.02,.05,-.02,8.4,.4,-1,-3.4,17.4,8,4.2,0],
 mugrest:[0,.02,.05,0,.32,.02,8.4,.4,-1,-5.4,7.6,10.4,4.2,0],
 stretch:[.4,-.16,0,.04,0,-.22,7.4,27,1.6,-7.4,27,1.6,4.8,0]}
const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
function solve(a,b,l1,l2,pole){ // two-bone IK
 let d=sub(b,a),L=hypot(...d);const M=l1+l2-.05;if(L>M){d=d.map(v=>v*M/L);b=add(a,d);L=M}
 const n=norm(d),k=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-k*k)),p=norm(sub(pole,n.map(v=>v*dot(pole,n))))
 return [add(add(a,n,k),p,h),b]}
const bone=(a,b,ref)=>{const y=norm(sub(a,b));let z=norm(sub(ref,y.map(v=>v*dot(ref,y))));return basis(cross(y,z),y,z,a)}

// Turn root position + pose + gait into bone matrices
function skeleton(R,out=new Float32Array(320)){
 const p=R.pose,root=mul(mul(T(R.x,0,R.z),RY(R.yaw)),S(R.scale||.94)),W=R.walk||0,ph=R.phase||0,put=(k,m)=>out.set(m,k*16)
 const br=sin(R.t*1.9),bob=W*(-1.5+.85*cos(ph*4*PI)),sway=W*1.0*sin(ph*2*PI)+(1-W)*(R.shift||0)*1.5
 const hipY=35.4+p[0]+bob
 const pel=mul(mul(T(sway,hipY,p[13]*-1),mul(RY(W*.13*sin(ph*2*PI)),RZ(W*.045*sin(ph*2*PI)-(1-W)*(R.shift||0)*.05))),RX(p[1]*.4))
 const chest=mul(mul(pel,T(0,3.6,0)),mul(RY(p[2]-W*.27*sin(ph*2*PI)),mul(RZ(p[3]+(1-W)*(R.shift||0)*.07),RX(p[1]*.62+W*.06+br*.012))))
 const head=mul(mul(chest,T(0,20.2+br*.12,.1)),mul(RY(p[4]+W*.12*sin(ph*2*PI)),mul(RX(p[5]*.8-p[1]*.4-.05),S(1.1))))
 put(B.pelvis,mul(root,pel));put(B.chest,mul(root,chest));put(B.head,mul(root,head))
 for(const q of [1,-1]){
  // Arms
  const o=q>0?6:9,sh=pt(chest,[q*8.4,15.6,-.2]),sw=W*sin(ph*2*PI)*q*-1
  let tg=[p[o],p[o+1]+br*.12,p[o+2]];tg=lerp(tg,[q*(10.4-abs(sw)*.8),-3.6+max(0,sw)*3.4,1.6+sw*9.4],W)
  const hand=pt(chest,tg),pole=SW.vec(chest,[q*.75,-.55,-.75]),[el,wr]=solve(sh,hand,UA,FA,pole),fr=SW.vec(chest,[0,0,1])
  put(q>0?B.uaL:B.uaR,mul(root,bone(sh,el,fr)));put(q>0?B.faL:B.faR,mul(root,bone(el,wr,fr)))
  const f=norm(sub(wr,el)),reach=1-W
  const hd=bone(wr,add(wr,norm([f[0],f[1]-.25,f[2]])),abs(f[1])>.8?fr:[0,1,.2]);put(q>0?B.haL:B.haR,mul(root,hd))
  if(q<0){const at=(m,on)=>mul(root,mul(m,S(on?1:0)));const c=add(wr,f,2.4)
   put(B.gun,at(mul(T(...c),mul(RY(atan2(f[0],f[2])*.5),RX(.05+(R.jit||0)*.05))),R.tool==='gun'&&reach>.05));put(B.cloth,at(hd,R.tool==='cloth'));put(B.mug,at(mul(T(c[0],c[1],c[2]-1),RX(R.tip||0)),R.tool==='mug'))}
  else put(B.pad,mul(root,mul(mul(chest,mul(T(tg[0]-3,tg[1]+1.2,tg[2]+1.4),RX(-.55+.0))),S(R.tool==='pad'?1:0))))
  // Legs: planted foot stays put on the ground while the other swings through
  const hip=pt(pel,[q*3.7,-1.6,0]);let foot,pitch=0
  const rest=[q*p[12]+(p[13]&&q<0?-1:0),ANK,p[13]?(q>0?8.5*p[13]:-9.5*p[13]):q>0?1.6:-1.4]
  const u=((ph+(q>0?0:.5))%1+1)%1,ST=R.stride||30
  let gz,gy=ANK;if(u<.6){gz=(.3-u)*ST;pitch=u>.44?(u-.44)*4.2:u<.07?-(.07-u)*4:0;gy+=u>.44?(u-.44)*16:0}else{const t=(u-.6)/.4,e=ease(t);gz=mix(-.3,.3,e)*ST;gy+=sin(t*PI)*5.2+(1-t)*2.4*(1-t);pitch=mix(.67,-.28,e)}
  foot=lerp(rest,[q*3,gy,gz],W);pitch*=W;if(p[13]&&q<0){pitch=mix(pitch,1.05*p[13],1-W);foot[1]+=2.6*p[13]*(1-W)}
  if(R.turn&&W<.5){const l=max(0,sin(R.turn*PI*4+(q>0?0:PI)));foot[1]+=l*2.6}
  const [kn,an]=solve(hip,foot,TH,SH,[q*(.16+.10*(1-W)),p[13]&&q<0?-.4:.1,1])
  put(q>0?B.thL:B.thR,mul(root,bone(hip,kn,[0,0,1])));put(q>0?B.shL:B.shR,mul(root,bone(kn,an,[0,.25,1])));put(q>0?B.ftL:B.ftR,mul(root,mul(T(...an),mul(RY(q*.14),RX(pitch)))))
 }
 put(19,root);return out
}

/* ---------- What each mechanic does over time ---------- */
const SPEED=33
const angle=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d}
// Script entries: {at:[x,z], face, acts:[[pose, seconds, tool]…]}; walks between stops follow `via` points
function plan(stops){
 const seg=[];let t=0
 stops.forEach((s,i)=>{for(const [pose,dur,tool] of s.acts){seg.push({k:'act',t,dur,pose,tool,s});t+=dur}
  const n=stops[(i+1)%stops.length];if(stops.length>1){const P=[s.at,...(s.via||[]),n.at],D=[0];for(let k=1;k<P.length;k++)D.push(D[k-1]+hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));const len=D[D.length-1],dur=len/SPEED+.55;seg.push({k:'walk',t,dur,P,D,len,s,n});t+=dur}})
 return {seg,total:t}}
function along(w,d){d=clamp(d,0,w.len);let i=1;while(i<w.D.length-1&&w.D[i]<d)i++;const t=(d-w.D[i-1])/((w.D[i]-w.D[i-1])||1);return [mix(w.P[i-1][0],w.P[i][0],t),mix(w.P[i-1][1],w.P[i][1],t)]}
const dist=(w,t)=>{const r=.55,v=w.len/(w.dur-r);return t<r?v*t*t/(2*r):t>w.dur-r?w.len-v*(w.dur-t)**2/(2*r):v*(t-r/2)}
const vary=(name,t)=>{
 const P=POSE[name]
 if(name==='wheel'){const k=.5+.5*sin(t*1.35),q=lerp(P,POSE.wheelB,ease(k)),j=sin(t*47)*.22*(sin(t*1.35)>-.3?1:0);q[11]+=j;q[10]+=j*.6;return q}
 if(name==='low'){const q=lerp(P,POSE.lowB,.5+.5*sin(t*2.1));q[10]+=2.4*cos(t*4.2);q[9]+=2.2*sin(t*4.2);return q}
 if(name==='under'){const q=P.slice(),j=sin(t*47)*.2*(sin(t*1.6)>-.2?1:0);q[10]+=j+1.2*sin(t*1.6);q[7]+=1.1*sin(t*1.6);q[11]+=j;return q}
 if(name==='tablet'){const q=P.slice(),b=max(0,sin(t*5.2))*max(0,sin(t*.9+.4));q[10]-=b*1.6;q[9]+=sin(t*1.7)*1.1;q[4]+=.42*ease(clamp(sin(t*.55)*3-1.6));q[5]-=.4*ease(clamp(sin(t*.55)*3-1.6));return q}
 if(name==='rummage'){const q=P.slice();q[7]+=1.6*sin(t*3.1);q[8]+=1.6*cos(t*2.3);q[10]+=1.8*sin(t*2.7+1);q[9]+=1.7*sin(t*1.9);return q}
 if(name==='wipe'){const q=P.slice();q[9]+=2.6*sin(t*4.4);q[4]+=.07*sin(t*4.4);return q}
 if(name==='hips'||name==='stand'||name==='lookup'){const q=P.slice();q[4]+=.42*sin(t*.61)*ease(clamp(abs(sin(t*.31))*2-.4));q[5]+=.05*sin(t*.9);return q}
 return P}
function perform(p,T0){
 const t=((T0%p.total)+p.total)%p.total;let i=p.seg.length-1;while(i&&p.seg[i].t>t)i--
 const g=p.seg[i],u=t-g.t,prev=p.seg[(i+p.seg.length-1)%p.seg.length],R={t:T0,shift:sin(T0*.52)*ease(clamp(abs(sin(T0*.26))*2)),stride:30}
 const base=POSE.stand
 if(g.k==='act'){
  const [x,z]=g.s.at;R.x=x;R.z=z;let pose=vary(g.pose,T0)
  if(u<.55){const from=prev.k==='act'?vary(prev.pose,T0):base;pose=lerp(from,pose,ease(u/.55))}
  const nx=p.seg[(i+1)%p.seg.length];if(nx.k==='walk'&&g.dur-u<.45)pose=lerp(base,pose,ease((g.dur-u)/.45))
  R.pose=pose;R.yaw=g.s.face;R.tool=u<.2&&prev.k==='act'?prev.tool:g.tool;if(g.pose==='wheel'||g.pose==='low'||g.pose==='under')R.shift=0
  if(g.pose==='wheel'||g.pose==='under')R.jit=sin(T0*61)
  if(g.pose==='sip')R.tip=-.5*ease(clamp(u/.9-.4))
  if(prev.k==='walk'&&u<.5){const a=heading(prev,prev.len);R.yaw=a+angle(a,g.s.face)*ease(u/.5);R.turn=u/.5}
 }else{
  const d=dist(g,u);[R.x,R.z]=along(g,d);R.phase=d/R.stride;R.pose=base;R.tool=g.s.carry||null
  R.walk=ease(clamp(min(u,g.dur-u)/.38));R.yaw=heading(g,d);if(u<.5){R.yaw=g.s.face+angle(g.s.face,R.yaw)*ease(u/.5);R.turn=u/.5}
 }
 return R}
function heading(w,d){const a=along(w,d-7),b=along(w,d+7);return atan2(b[0]-a[0],b[1]-a[1])}
// Bay coordinates → routine. mode: 'lift' | 'detail' | 'done' | 'idle'
function routine(mode,x,v,k,ax=50,half=82){
 const N=PI,z1=v+61,z2=v+77
 if(mode==='lift'){const F=[x+half+19,v+4],C=[x+ax+1,z1],K=[x-68,v+74]
  return plan([{at:K,face:-PI/2,acts:[['rummage',3.2],['tablet',2.6,'pad']]},{at:C,face:N,via:undefined,acts:[['wheel',6.4,'gun'],['wipe',2.2,'gun']],carry:'gun'},{at:F,face:-PI/2,acts:[['lookup',3],['under',5.2,'gun'],['hips',2.2]]}].map((s,i)=>({...s,via:i===0?[[x-40,z2],[x+30,z2]]:i===1?[[x+half+6,v+58],[x+half+18,v+36]]:[[x+half+18,v+36],[x+half,z2],[x-40,z2]]})))}
 if(mode==='detail')return plan([{at:[x+half+20,v+8],face:-PI/2,acts:[['low',4.6,'cloth'],['wipe',1.8]],via:[[x+half+16,v+38],[x+half-4,v+64]]},{at:[x+30,v+58],face:N,acts:[['low',4.4,'cloth'],['hips',2.6]],via:[[x+half-4,v+64],[x+half+16,v+38]]}])
 if(mode==='done')return plan([{at:[x+half+19,v+10],face:.70,acts:[['hips',5],['tablet',4.4,'pad'],['stand',2.4]]}])
 return plan([{at:[x+30,v+16],face:.62+k*.2,acts:[['mugrest',4.2,'mug'],['sip',2,'mug'],['hips',4],['stretch',2.2],['tablet',4.6,'pad']]}])}
Object.assign(SW,{crewGeo:figure,skeleton,routine,perform,POSE,COAT})
})()
