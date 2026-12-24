/* The workshop, lounge and tuning studio, plus the sprites used on cards and in races. */
'use strict';
(()=>{
const {Geo,Renderer,mat,mix,clamp,ease,norm,shade,mul,T,S,RX,RY,RZ,L,PAINT,GLASS,ADD,lightMatrix,perspective,hex}=SW
const {sin,cos,PI,abs,min,max,floor,hypot}=Math
const HZ=1/1.2247 // artwork height → world height
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const SUN=[.5,.68,-1]
const C={dark:mat('#1a1e2b',{r:.55}),steel:mat('#a7b0be',{r:.32,m:1}),chrome:mat('#eef2f7',{r:.12,m:1}),frame:mat('#232939',{r:.5}),rubber:mat('#1b1c22',{r:.85}),oak:mat('#c98d5c',{r:.5,t:L.grain,s:60}),walnut:mat('#8a5334',{r:.45,t:L.grain,s:60}),cream:mat('#efe6d3',{r:.7}),plate:mat('#8d95a5',{r:.35,m:.8,t:L.plate,s:46}),white:mat('#f3f3ef',{r:.6}),card:mat('#b98a58',{r:.85,t:L.grain,s:40}),screen:mat('#ffffff',{t:L.panels,e:.95}),red:mat('#d8402f',{r:.3})}
const uvq=(g,a,b,c,d,M,u0,v0,u1,v1)=>g.quad(a,b,c,d,M,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
const casters=(g,pts)=>{for(const [x,z] of pts){g.lathe([x-1,2,z],[x+1,2,z],[[0,2],[2,2]],10,C.rubber);g.box(x-1.4,3.4,z-1.4,2.8,1.4,2.8,C.steel,.3)}}
const tyre=(g,x,y,z,r,w,axis='y')=>{const a=axis==='y'?[x,y,z]:[x,y,z],b=axis==='y'?[x,y+w,z]:axis==='z'?[x,y,z+w]:[x+w,y,z];g.lathe(a,b,[[0,r*.62],[.5,r*.9],[1.4,r],[w-1.4,r],[w-.5,r*.9],[w,r*.62]],22,C.rubber,false);g.lathe(a,b,[[.6,r*.62],[w-.6,r*.62]],18,mat('#0c0d12'),false)}

/* ---------- Equipment along the sign wall (footprint 28 × 77) ---------- */
function equipment(type,pos=0){
 const g=new Geo
 const kind=type||[0,'bench','tyres','crates'][pos]
 if(kind===0){ // roll cabinet
  const r=mat('#cf3a2c',{r:.22,k:PAINT}),d=mat('#a82c21',{r:.25,k:PAINT});casters(g,[[5,6],[24,6],[5,70],[24,70]])
  g.box(2,4.6,2,25,33,73,r,1.2);const rows=[[6,7],[13.6,6],[20.2,5.2],[26,4.6],[31.2,4.4]];for(const [y,h] of rows)for(const [z,w] of [[4,42],[47.4,25.8]]){g.box(26.4,y,z,1.4,h,w,d,.4);g.box(27.6,y+h-1.5,z+1.2,1.1,.9,w-2.4,C.chrome,.35)}
  g.box(3,37.6,3,23,1,71,C.dark,.4);g.box(2,37.6,2,17,15,52,r,1.1);for(const y of [39,43.4,47.6]){g.box(18.4,y,3.6,1.3,3.7,48.6,d,.35);g.box(19.5,y+2.4,5,.9,.8,45.8,C.chrome,.3)}
  g.box(4,38.6,58,14,8,13,mat('#e9a032',{r:.4}),1);g.pipe([[11,46.6,60],[11,49.6,61],[11,49.6,68],[11,46.6,69]],.7,C.dark);g.lathe([21,38.6,63],[21,44,63],[[0,1.8],[4,1.8],[5.4,1]],10,mat('#3f86c9',{r:.35}))
 }else if(kind==='bench'){
  for(const z of [3,68])for(const x of [3,21])g.box(x,0,z,4,33,4,C.frame,.5);g.box(3,8,5,21,2,66,C.steel,.4);g.box(0,33,0,28,4,76,C.oak,1);g.box(18,24,6,8.6,8.6,28,mat('#3a5678',{r:.4}),.8);g.box(26.4,27.6,14,1,1.2,12,C.chrome,.4)
  g.box(20,37,58,7,5,9,mat('#3f6ea8',{r:.4}),.9);g.box(22,42,60,5,3.4,5,C.steel,.5);g.tube([26,40,55],[26,40,72],.7,C.chrome)
  g.box(5,37,8,12,8,20,C.red,1);g.box(9.6,45,12,2.4,3.4,12,C.dark,.6);for(const [z,c] of [[34,'#f0ae3c'],[39,'#48b6a4'],[44,'#e6e2d4']])g.lathe([7,37,z],[7,45,z],[[0,2.1],[6,2.1],[7,1],[8.4,.9]],12,mat(c,{r:.35}))
  g.at(mul(T(15,37.6,44),RY(.4)),h=>{h.box(-6,0,-.6,12,.7,1.2,C.chrome,.2);h.lathe([-7,0,0],[-7,.8,0],[[0,1.6],[.8,1.6]],8,C.chrome)});g.box(5,10,12,17,9,20,mat('#38414f'),.8);g.lathe([13,10,50],[13,22,50],[[0,6],[12,6]],16,mat('#2c78a8',{r:.35}));g.lathe([13,21.8,50],[13,23,50],[[0,6.3],[1.2,6.3]],16,C.steel)
 }else if(kind==='tyres'){for(const [z,n] of [[18,3],[54,4]])for(let k=0;k<n;k++)tyre(g,15+(k%2)*1.4,k*8.2,z+(k%2?-.8:.6),14.4,7.8);g.at(mul(T(27,0,37),RZ(.0)),h=>tyre(h,3,13.2,0,13,7,'x'))}
 else if(kind==='crates'){const q=(x,y,z,l,h,d)=>{g.box(x,y,z,l,h,d,C.card,.5);g.box(x-.1,y+h*.42,z-.1,l+.2,2.4,d+.2,mat('#e5cda0',{r:.6}),.2)};q(3,0,5,26,21,32);q(4,0,42,25,17,31);q(6,21,8,20,13,22);q(8,17,48,17,11,18);g.lathe([14,28,57],[14,37,57],[[0,3.6],[9,3.6]],14,mat('#3e8f8c',{r:.4}))}
 else if(kind===1){ // tyre rack
  for(const z of [2,72])for(const x of [2,23]){g.box(x,0,z,2.6,52,2.6,mat('#e08a33',{r:.35}),.4)}for(const y of [5,30]){for(const x of [6,19])g.box(x,y,2,2,2.4,72,mat('#e08a33',{r:.35}),.4);for(let k=0;k<5;k++)tyre(g,14,y+13,6+k*13.4,12.4,8.4,'z')}g.box(1,52,1,26,1.4,75,C.frame,.4);for(const [z,w] of [[5,18],[27,14],[46,20]])g.box(4,53.4,z,19,8,w,C.card,.5)}
 else if(kind===2){ // drinks cooler
  g.box(0,0,0,31,65,49,mat('#2f6f9e',{r:.28,k:PAINT}),1.6);g.box(30.4,14,3,1.2,46,34,C.dark,.4);uvq(g,[31.8,58.6,4.4],[31.8,58.6,35.6],[31.8,15.6,35.6],[31.8,15.6,4.4],C.screen,0,.02,.48,.95);g.box(30.4,38,39.5,1.4,17,7,C.dark,.5);g.box(31.6,49,41,.6,4,4,mat('#5ff0c0',{e:1}),.2);for(let k=0;k<3;k++)g.box(31.6,40+k*2.6,41.2,.6,1.6,3.6,C.steel,.2);g.box(30.2,5,6,1.8,6,29,C.dark,.6);g.box(30.4,60.6,3,1.1,3,43,mat('#ffffff',{e:.9}),.3);g.glow([34,38,20],[0,0,34],[0,40,0],'#8fd6ff',.16)}
 else if(kind===3){ // diagnostics
  casters(g,[[5,6],[23,6],[5,61],[23,61]]);g.box(2,4.6,2,24,28,63,mat('#2d3a52',{r:.35}),1.2);for(const y of [7,16,25])g.box(25.6,y,5,1.1,6.4,36,mat('#3d4d6b',{r:.35}),.4);g.box(0,32.6,0,29,2.4,67,C.oak,.8);g.box(8,35,29,8,1,12,C.dark,.3);g.box(11,36,33.5,2,6,3,C.dark,.3);g.box(9,40,14,2.6,23,41,C.dark,.8);uvq(g,[11.9,61.8,15.4],[11.9,61.8,53.6],[11.9,41.2,53.6],[11.9,41.2,15.4],C.screen,.5,.5,1,1);g.glow([15,51,34],[0,0,38],[0,30,0],'#46e8cc',.2);g.box(16,35,22,8,1,24,mat('#4a5266'),.3);g.pipe([[26,28,48],[33,20,50],[33,6,54],[40,1,60]],.6,C.rubber);g.box(3,8,44,24,3,18,mat('#1f293b'),.5)}
 else{ // polish station
  casters(g,[[5,6],[21,6],[5,58],[21,58]]);for(const y of [5,20,34])g.box(1,y,1,25,1.8,64,C.steel,.4);for(const z of [2,62])for(const x of [2,23])g.box(x,3,z,1.8,46,1.8,C.chrome,.3);const cs=['#ef5a49','#f0b43f','#53c0aa','#6fa0ef'];for(let k=0;k<6;k++)g.lathe([9,35.8,7+k*9.6],[9,49,7+k*9.6],[[0,2.6],[8,2.6],[10,1.2],[12.6,1.2]],12,mat(cs[k%4],{r:.3}));for(let k=0;k<4;k++)g.box(6,21.8,6+k*14,14,5+k%2*2,11,mat(cs[(k+1)%4],{r:.9,t:L.cloth,s:16}),1.6);g.lathe([18,37.6,34],[24,38.6,34],[[0,3],[5,2.6],[6,1.6]],14,C.dark);g.lathe([16,36.2,50],[16,38.4,50],[[0,5.4],[2,5.6]],18,mat('#f3df9a',{r:.95}));g.lathe([13,6.8,18],[13,18,18],[[0,5.4],[11,6.6]],16,mat('#d8503f',{r:.5}),false);g.lathe([13,6.8,44],[13,18,44],[[0,5.4],[11,6.6]],16,mat('#3d7fc4',{r:.5}),false)}
 g.blob(-5,-6,44,90,.62);return g}

/* ---------- Lounge furniture ---------- */
function furniture(t){
 const g=new Geo
 if(t===0){const l=mat('#c4552f',{r:.62,t:L.cloth,s:34}),h=mat('#e27a45',{r:.62,t:L.cloth,s:34});for(const [x,z] of [[4,5],[36,5],[4,88],[36,88]])g.tube([x,0,z],[x,4,z],1.1,C.walnut,8,1.5);g.box(1,4,1,40,9,94,l,2);g.at(mul(T(1,10,2),RZ(.1)),q=>{for(let k=0;k<3;k++)q.box(0,0,7+k*26.2,9,24,25.6,h,4)});for(let k=0;k<3;k++)g.box(10,12.4,8+k*26.6,30,7,26.2,h,3);for(const z of [0,86])g.box(1,4,z,40,20,10,l,4.2);g.at(mul(T(16,20,16),mul(RY(.35),RZ(.35))),q=>q.box(-3,-1,-7,6,14,14,mat('#f0d9a8',{r:.9,t:L.cloth,s:20}),2.9));g.at(mul(T(16,20,78),mul(RY(-.3),RZ(.35))),q=>q.box(-3,-1,-7,6,14,14,mat('#2f7f8b',{r:.9,t:L.cloth,s:20}),2.9))}
 if(t===1){for(const [x,z,a,b] of [[5,6,-1,-1],[37,6,1,-1],[5,60,-1,1],[37,60,1,1]])g.tube([x+a*2,0,z+b*2],[x,15,z],.9,C.dark,8,1.5);g.box(0,14.6,0,42,2.6,66,C.walnut,1.2);g.box(4,6,7,34,1.2,52,C.walnut,.5);g.at(mul(T(17,17.2,24),RY(.25)),q=>{q.box(-9,0,-12,18,1.4,23,mat('#d95f4a',{r:.5}),.3);q.box(-8,1.4,-11,16,1.3,21,C.cream,.3);q.box(-7,2.7,-9,13,1,18,mat('#38597c',{r:.5}),.3)});g.lathe([31,17.2,48],[31,23,48],[[0,2],[5,2.5]],14,C.white,false);g.lathe([31,21.6,48],[31,21.8,48],[[0,2.3],[.2,2.3]],14,mat('#3a2013',{r:.2}));g.lathe([27,17.2,8],[27,20,8],[[0,3],[2.8,4.6]],14,mat('#45b7a2',{r:.4}))}
 if(t===2){g.lathe([15,0,15],[15,19,15],[[0,7.4],[2,8],[17,11],[19,11.2]],20,mat('#e6d3b4',{r:.8}),false);g.lathe([15,17.4,15],[15,17.8,15],[[0,10.4],[.4,10.4]],18,mat('#2d1f18',{r:1}));for(let n=0;n<13;n++){const a=n*2.4,h=30+(n*7)%26,r=13+(n*5)%9,c=mat(['#2f8a5e','#49a873','#3b9a68'][n%3],{r:.45}),e=[15+cos(a)*r*.45,h+8,15+sin(a)*r*.45];g.tube([15,17,15],e,.5,mat('#3f7a4c'),5);const o=[cos(a),0,sin(a)],p=[-sin(a),0,cos(a)];g.grid((u,v)=>{const w=sin(PI*Math.pow(u,.75))*6.4,q=(v*2-1)*w,d=u*22;return [e[0]+o[0]*d+p[0]*q,e[1]+7*sin(u*2.1)-u*u*13-abs(q)*.18,e[2]+o[2]*d+p[2]*q]},7,4,c,{normal:(P,N)=>N[1]<0?N.map(v=>-v):N})}}
 if(t===3){const p=mat('#5a45b4',{r:.3,k:PAINT});g.box(0,0,1,30,30,42,p,1.4);g.box(0,30,1,16,46,42,p,1.4);g.at(mul(T(16,33,0),RZ(-.16)),q=>{q.box(-3,0,3,4,27,38,C.dark,.8);uvq(q,[1.3,25.4,5],[1.3,25.4,39],[1.3,2,39],[1.3,2,5],C.screen,.5,.01,1,.49)});for(const z of [1,40.4])g.box(0,30,z,24,45,2.6,p,1);g.box(8,66,1,18,10,42,p,1.4);g.box(25.6,67.4,3,1,7,38,mat('#ff5c9a',{e:1}),.4);g.at(mul(T(16,30,0),RZ(-.12)),q=>q.box(0,0,2,20,3,40,mat('#34276f',{r:.4}),1));g.tube([28,31,14],[28,37,14],.6,C.chrome);g.ball([28,38,14],1.9,C.red,10,8);for(let k=0;k<4;k++)g.lathe([26+(k%2)*4,31,25+k*3.4],[26+(k%2)*4,32.6,25+k*3.4],[[0,1.3],[1.6,1.1]],10,mat(['#ffcf4d','#48e0b8','#ff6a5a','#6fb0ff'][k],{e:.6}));g.glow([34,52,22],[0,0,34],[0,30,0],'#ff6fc0',.22)}
 if(t===4){g.box(0,0,0,3,66,80,mat('#1a1410'),.6);for(const z of [0,76])g.box(0,0,z,26,66,4,C.walnut,1);g.box(0,0,0,26,5,80,C.walnut,1);g.box(0,62.4,0,26,3.6,80,C.walnut,1);for(const y of [5,24,43])g.box(2,y,4,23,1.2,72,mat('#c8dbe6',{r:.1,m:.4}),.2);const gold=mat('#e8b23a',{r:.18,m:1}),silver=mat('#d5dbe4',{r:.18,m:1});for(let r=0;r<3;r++)for(let k=0;k<4;k++){const y=6.2+r*19,z=13+k*18,m=(r+k)%3?gold:silver;g.box(11,y,z-2.6,5.4,2,5.4,C.dark,.3);g.lathe([13.7,y+2,z],[13.7,y+13,z],[[0,1.9],[1,.7],[4,.8],[6,2.7],[10.6,3.3]],12,m,false);for(const q of [-1,1])g.pipe([[13.7,y+11.5,z+q*3],[13.7,y+11,z+q*5],[13.7,y+8,z+q*4.4],[13.7,y+7.4,z+q*2.6]],.4,m,5)}g.box(25,62,4,1,1.4,72,mat('#fff0cc',{e:1}),.2);g.glow([26,36,40],[0,0,52],[0,36,0],'#ffd78f',.16);g.soft().quad([26.3,6,4],[26.3,61,4],[26.3,61,76],[26.3,6,76],{...mat('#9fc4dc',{r:.05,k:GLASS}),a:.16})}
 if(t===5){g.lathe([10,0,10],[10,2,10],[[0,9],[1,9],[2,3]],22,C.dark);g.tube([10,2,10],[10,58,10],.7,mat('#d9a05a',{r:.25,m:1}));g.lathe([10,50,10],[10,68,10],[[0,11],[18,7.6]],24,mat('#ffe3ad',{e:.85}),false);g.glow([13,58,13],[22,0,-22],[0,30,0],'#ffcf86',.5)}
 if(t===6){for(const [x,z] of [[3,4],[29,4],[3,64],[29,64]])g.tube([x,0,z],[x,7,z],.9,C.dark,8,1.3);g.box(0,7,0,20,28,68,mat('#17130f'),.6);for(const y of [7,20.6,32.8])g.box(0,y,0,32,2.2,68,C.walnut,.6);for(const z of [0,65])g.box(0,7,z,32,28,3,C.walnut,.8);for(let r=0;r<2;r++){let z=4;let n=r*7;while(z<62){const w=1+(n*5%3)*.5;g.box(19,9.3+r*13.4,z,11,10+(n%3)*.3,w,mat(['#f0ad4f','#443150','#7ba0a6','#d85c4a','#e9dfc9','#2e6f7c'][n%6],{r:.6}),.15);z+=w+.35;n++}}g.box(5,35,8,24,3.4,30,C.dark,.8);g.lathe([17,38.4,24],[17,39.4,24],[[0,10.4],[1,10.4]],26,mat('#121319',{r:.2}));g.lathe([17,39.4,24],[17,39.7,24],[[0,3.4],[.3,3.4]],14,mat('#ff8a52'));g.tube([26,39.6,34],[19,40.6,29],.4,C.chrome);g.box(4,35,46,20,17,18,C.walnut,1);g.lathe([24,43,55],[24.8,43,55],[[0,6],[.8,5.6]],20,mat('#1a1c25'))}
 if(t===7){g.lathe([12,0,12],[12,2,12],[[0,9],[1.4,8.4],[2,2.4]],20,C.chrome);g.tube([12,2,12],[12,23,12],1.5,C.chrome,12);g.lathe([12,9,12],[12,10.4,12],[[0,6.6],[1.4,6.6]],20,C.chrome,false);g.lathe([12,22,12],[12,28,12],[[0,9.4],[1,10.4],[4.6,10.6],[6,9]],24,mat('#d43c31',{r:.35}));g.lathe([12,23.6,12],[12,25,12],[[0,10.8],[1.4,10.8]],24,C.chrome,false)}
 const [w,d]=[[45,96],[42,66],[30,30],[42,44],[30,80],[20,20],[32,68],[24,24]][t];g.blob(-6,-6,w+14,d+14,.55);return g}
const TALL=[34,20,70,77,67,68,53,28]

/* ---------- Two-post lift: fixed columns and the moving carriage ---------- */
function liftPosts(accent){
 const g=new Geo,p=mat(accent,{r:.3,k:PAINT}),d=C.dark
 for(const q of [1,-1]){const z=q*55;g.box(-11,0,z-9,22,1.6,18,mat('#2a3042',{r:.5}),.5);for(const [x,s] of [[-8,-6],[8,-6],[-8,6],[8,6]])g.lathe([x,1.6,z+s],[x,2.6,z+s],[[0,1.2],[1,1.2]],6,C.steel)
  g.box(-7,1.6,z+(q>0?2.4:-4.4),14,95,2,p,.5);for(const x of [-7,5])g.box(x,1.6,z-4,2,95,8,p,.5);g.box(-5,1.6,z-1,10,95,1,d,.2);g.box(-8,96,z-5,16,3,10,d,.8);g.tube([0,2,z-q*1.4],[0,94,z-q*1.4],.8,C.chrome,8)
  g.box(-6.9,2,z+(q>0?4:-4.7),13.8,11,.7,mat('#ffffff',{t:L.hazard,s:30}),.1);if(q>0){g.box(-3.4,50,z+4.2,6.8,14,2.6,d,.6);g.box(-1.6,59,z+6.7,3.2,2.4,.5,mat('#5ff0b4',{e:1}),.2);g.lathe([0,54.6,z+6.6],[0,54.6,z+7.6],[[0,1.5],[1,1.3]],10,C.red);g.pipe([[3,50,z+5],[6,30,z+6],[6,4,z+6]],.6,C.rubber)}
  g.blob(-19,z-15,38,30,.62)}
 return g}
function liftArms(accent){
 const g=new Geo,p=mat(shade(accent,.86),{r:.35,k:PAINT})
 for(const q of [1,-1]){const z=q*55;g.box(-5.4,-3,z-q*2-3,10.8,17,6,C.dark,.8)
  for(const x of [-34,31]){const a=[x>0?4:-4,0,z-q*5],b=[x,0,q*25],l=hypot(b[0]-a[0],b[2]-a[2]),w=Math.atan2(b[0]-a[0],b[2]-a[2]);g.at(mul(T(...a),RY(w)),h=>{h.box(-2.4,-1.6,0,4.8,3.4,l*.62,p,.6);h.box(-1.8,-1.1,l*.5,3.6,2.5,l*.5,C.steel,.5)});g.lathe([x,-1.4,q*25],[x,4.6,q*25],[[0,2.8],[2,2.8],[2.4,1.6],[4.4,1.6],[4.5,3],[6,3]],14,C.rubber)}}
 return g}
function cart(){const g=new Geo,y=mat('#e3a63a',{r:.3,k:PAINT});casters(g,[[-7,-10],[7,-10],[-7,10],[7,10]]);g.box(-9,4.6,-12,18,2,24,y,.6);g.box(-9,17,-12,18,2,24,y,.6);g.box(-9,30,-12,18,3.4,24,y,.8);for(const x of [-8.4,6.8])for(const z of [-11.4,9.8])g.box(x,5,z,1.6,26,1.6,C.dark,.3);g.box(-6,33.4,-9,8,3.4,9,C.red,.7);g.lathe([4,33.4,5],[4,40,5],[[0,1.8],[5,1.8],[6.6,.9]],10,mat('#4fb8d0',{r:.3}));for(let k=0;k<4;k++)g.tube([-6+k*2.2,33.8,3],[-6+k*2.2,33.8,10],.45,C.chrome,6);g.box(-6,19,-8,12,6,15,mat('#39465e'),.8);g.pipe([[-9,31,-12],[-9,35,-15.5],[9,35,-15.5],[9,31,-12]],.7,C.chrome);g.blob(-14,-17,28,34,.6);return g}

/* ---------- Building shell ---------- */
const WIN=[16,172,328]
function shell(o){
 const {accent,wing,theme}=o,floor=new Geo,g=new Geo,cap=new Geo,back=new Geo,depth=200+160*wing,total=480+depth
 const slab=mat(['#8b8d97','#80909a','#8b899c'][theme],{r:.34,t:L.concrete,s:122}),wood=mat('#c98a60',{r:.42,t:L.planks,s:118})
 floor.quad([0,0,0],[0,0,480],[490,0,480],[490,0,0],slab)
 floor.quad([0,0,480],[0,0,680],[490,0,680],[490,0,480],wood);if(wing)floor.quad([0,0,680],[0,0,total],[490,0,total],[490,0,680],{...slab,c:hex('#6a6e7c')})
 const edge=mat('#39415a',{r:.7}),accM=mat(accent,{e:.95}),accP=mat(accent,{r:.4}),br=mat(['#77809c','#6d8899','#7c77a0'][theme],{r:.85,t:L.brick,s:92}),low=mat('#252c40',{r:.45,k:0}),conc=mat('#8b93a8',{r:.8,t:L.concrete,s:90}),frame=mat('#1d2331',{r:.4,m:.3}),HH=125
 g.box(-8,-18.4,-8,506,18,total+16,edge,1);for(const [y,m] of [[-4,accM]])g.quad([-8,y,total+8.2],[498,y,total+8.2],[498,y-1.4,total+8.2],[-8,y-1.4,total+8.2],m),g.quad([498.2,y,total+8],[498.2,y,-8],[498.2,y-1.4,-8],[498.2,y-1.4,total+8],m)
 // Window wall
 const seg=(x0,x1,y0,y1,m,z=-8,d=8)=>g.box(x0,y0,z,x1-x0,y1-y0,d,m,.05)
 const xs=[0,...WIN.flatMap(x=>[x,x+138]),490]
 seg(-8,490,-.5,26,br);seg(-8,490,97,HH,br);for(let k=0;k<xs.length;k+=2)seg(xs[k]-(k?0:8),xs[k+1],26,97,br)
 for(const [m,y0,y1,z] of [[low,0,26,.7],[accP,26.4,28.4,1.2]]){if(y0)xs.forEach((x,k)=>{if(k%2===0&&xs[k+1]-x>2)g.box(x,y0,0,xs[k+1]-x,2,z,m,.3)});else g.box(0,0,0,490,y1,z,m,.3)}
 for(let k=0;k*49<490;k++)g.box(k*49+2,3,.6,45,20,.8,mat('#2d354c',{r:.45}),.6)
 g.box(0,0,0,490,3.4,1.8,C.dark,.5);g.box(-8,HH,-9,500,4,10.5,mat('#aab2c4',{r:.6}),.8)
 WIN.forEach((x,i)=>{
  const u=[.75,1.35,1.95][i];uvq(back,[x-4,100,-7.4],[x+142,100,-7.4],[x+142,22,-7.4],[x-4,22,-7.4],mat('#ffffff',{t:L.city,e:.92}),u,.40,u+.6,.82)
  for(let k=0;k<=4;k++)g.box(x+k*34.5-(k===4?2.4:k?1:0),26,-4.6,k%4?2:2.4,71,3.4,frame,.4);for(const y of [26,49,73,95])g.box(x,y,-4.6,138,y===26||y===95?2.2:1.8,3.4,frame,.4)
  g.box(x-3,24,-1,144,2.6,6.4,C.oak,.6);g.glow([x+69,62,1],[92,0,0],[0,52,0],['#ff9f5e','#ff9f7a','#ff8f8f'][theme],.13)
  if(i===1){g.lathe([x+20,26.6,2.4],[x+20,32,2.4],[[0,2],[5.4,2.7]],12,mat('#c9683f'));for(let n=0;n<7;n++)g.ball([x+20+cos(n*2.4)*2.4,34+n%3*1.6,2.4+sin(n*2.4)*1.6],[1.5,2.4,1.4],mat('#5aa86a'),6,5)}
  // Visible light shafts
  const dir=norm([-SUN[0],-SUN[1],1]),sh=g.soft();for(const y of [38,62,86]){const M=mat('#ffb877',{t:L.beam,k:ADD,a:.20}),a=[x,y,1],b=[x+138,y,1],e=v=>[v[0]+dir[0]*y*1.62,v[1]+dir[1]*y*1.62,v[2]+dir[2]*y*1.62];sh.quad(a,b,e(b),e(a),M,[[0,0],[1,0],[1,1],[0,1]])}
 })
 // Sign wall
 g.box(-8,-.5,0,8,HH+.5,480,br,.05);g.box(0,0,0,.7,46,480,low,.3);for(let k=0;k<10;k++)g.box(.5,4,k*48+2,.9,39,44,mat('#2d354c',{r:.45}),.6);g.box(0,46,0,1.4,2.2,480,accP,.4);g.box(0,0,0,1.9,3.4,480,C.dark,.5);g.box(-9,HH,-9,10.5,4,490,mat('#aab2c4',{r:.6}),.8)
 g.box(0,57,46,4,34,392,mat('#141927',{r:.3}),1.6);g.box(3.2,56.4,46,1.6,1.2,392,accM,.4);g.box(3.2,90.4,46,1.6,1.2,392,accM,.4)
 {const M=mat(accent,{t:L.sign,e:1});g.soft().quad([4.6,89,428],[4.6,89,56],[4.6,59,56],[4.6,59,428],M,[[.02,.02],[.98,.02],[.98,.236],[.02,.236]]);g.glow([5.5,74,242],[0,0,230],[0,46,0],accent,.34)}
 // Services: conduit, ducting, lamps, extinguisher, pegboard
 for(const y of [113,117.4])g.tube([2.6,y,4],[2.6,y,478],1.2,mat(y>115?'#b86b45':'#8f98a8',{r:.35,m:.8}),8);for(let k=0;k<8;k++)g.box(0,111,30+k*60,4.6,8,2,C.frame,.4)
 g.lathe([18,108,2],[18,108,478],[[0,8.4],[474,8.4]],18,mat('#a4adba',{r:.38,m:.75}));for(let k=0;k<8;k++){g.lathe([18,108,20+k*62],[18,108,23+k*62],[[0,9.2],[3,9.2]],18,mat('#7f8896',{r:.4,m:.7}));if(k%2)g.box(11,96.6,34+k*62,14,3.4,18,C.dark,.6)}
 for(const z of [84,242,400]){g.box(0,98,z-22,12,1.4,1.6,C.frame,.3);g.box(0,98,z+20,12,1.4,1.6,C.frame,.3);g.box(9,95,z-34,5,3,68,C.frame,.8);g.box(9.6,94.2,z-32,3.8,1.2,64,mat('#f2fbff',{e:1}),.5);g.glow([13,94,z],[0,0,56],[9,-13,0],'#cfeaff',.26)}
 for(const x of [85,241,397]){g.box(x-34,102,1.5,68,3,5,C.frame,.8);g.box(x-32,101.2,2.1,64,1.2,3.8,mat('#f2fbff',{e:1}),.5);g.glow([x,101,6],[56,0,0],[0,-13,9],'#cfeaff',.26)}
 for(const z of [96.6]){g.box(0,49,z+58,1.2,.1,.1,C.dark,.02)}
 g.box(1.2,50,8,1,40,32,mat('#c7a878',{r:.9}),.4);for(let r=0;r<3;r++)for(let k=0;k<5;k++){const z=12+k*6,y=83-r*13;if((r*5+k)%7===3){g.lathe([2.4,y-4,z],[3.4,y-4,z],[[0,2.6],[1,2.6]],12,C.chrome);continue}g.box(2.2,y-9,z-.5,.9,9,1.1,r===1?mat(['#d8402f','#f0ae3c'][k%2]):C.chrome,.25);g.lathe([2.2,y,z],[3.2,y,z],[[0,1.5],[1,1.5]],8,C.chrome)}
 g.lathe([7,30,456],[7,47,456],[[0,3.6],[14,3.6],[16,1.6],[17,1.6]],16,C.red);g.box(4,47,454.6,8,1.6,2.8,C.dark,.5);g.box(1,29,452,3,3,8,C.steel,.4);g.box(1.2,52,450,.8,7,10,C.red,.3)
 g.box(0,55,446-3,5,0,0,C.dark,.01)
 // Corner column and hose reel
 g.box(0,0,0,9,HH,9,mat('#4b5570',{r:.5}),1);g.box(-.2,2,-.2,9.6,16,9.6,mat('#ffffff',{t:L.hazard,s:34}),.4)
 // Lounge wall
 const LH=102;g.box(-8,-.5,480,8,LH+.5,depth+8,mat('#4e5878',{r:.85}),.05);g.box(-9,LH,480,10.5,3.4,depth+9,mat('#aab2c4',{r:.6}),.8);g.box(0,0,480,1.2,34,200,C.walnut,.3);for(let k=0;k<13;k++)g.box(1,3,482+k*15.4,.9,29,13.6,mat('#7a4a30',{r:.5,t:L.grain,s:60}),.5);g.box(0,34,480,2.4,1.8,depth,C.oak,.5);g.box(0,0,480,2,3,depth,C.dark,.5)
 for(let n=0;n<1+wing*2;n++){const z=500+n*(n?0:0)+n*168,w=n?96:120;if(z+w>total)break;if(n===0)[0,1,2].forEach(k=>{const a=504+k*58;g.box(0,44,a-2,2.6,48,44,C.dark,.6);uvq(g,[2.9,90,a+40],[2.9,90,a],[2.9,46,a],[2.9,46,a+40],mat('#ffffff',{t:L.posters,r:.4}),(k+.02)/3.01,.0,(k+.97)/3.01,1);g.box(0,95,a+12,6,1.6,16,mat('#d9a05a',{r:.25,m:1}),.5);g.glow([4,82,a+20],[0,0,30],[0,26,0],'#ffd79a',.2)})
  else{const a=700+(n-1)*160;if(a+100>total)break;g.box(0,48,a,3,34,104,mat('#141927',{r:.3}),1.2);g.soft().quad([3.4,76,a+98],[3.4,76,a+6],[3.4,54,a+6],[3.4,54,a+98],mat(n%2?accent:'#7fe0d4',{t:L.sign,e:1}),n%2?[[.03,.27],[.97,.27],[.97,.43],[.03,.43]]:[[.03,.49],[.97,.49],[.97,.69],[.03,.69]]);g.glow([5,65,a+52],[0,0,76],[0,30,0],n%2?accent:'#7fe0d4',.24)}}
 g.box(0,-.2,479,490,.7,3,C.steel,.3)
 // Rug, bay markings and floor wear
 const sf=g.soft(),flat=(x,z,l,d,m,y=.4,uv)=>sf.quad([x,y,z],[x,y,z+d],[x+l,y,z+d],[x+l,y,z],m,uv)
 flat(14,505,146,146,mat('#ffffff',{t:L.rug,r:.95}),.5,[[0,0],[0,1],[1,1],[1,0]]);g.blob(8,500,160,158,.4,.35)
 for(let n=0;n<2;n++)for(let k=0;k<3;k++){const x=56+216*n,z=29+148*k,m=mat(n?accent:'#dfe9f2',{r:.5,a:.92}),d=mat('#262c3e',{r:.4,a:n?.44:.24})
  flat(x,z,192,117,d,.3);flat(x,z,192,2.4,m,.42);flat(x,z+114.6,192,2.4,m,.42);flat(x,z,2.4,117,m,.42);if(!n)flat(x+189.6,z,2.4,117,m,.42)
  const c=(n*3+k);flat(x+150,z+94,32,24*.9,mat(n?accent:'#eaf3fa',{t:L.marks,r:.5,a:.95}),.45,[[(c%3)/3.0118,(c/3|0)*.25],[(c%3)/3.0118,(c/3|0)*.25+.25],[((c%3)+1)/3.0118,(c/3|0)*.25+.25],[((c%3)+1)/3.0118,(c/3|0)*.25]])
  if(n){flat(x+189.6,z,2.4,117,m,.42);for(let q=0;q<2;q++)flat(x+4+q*176,z+4,8,109,mat('#ffffff',{t:L.hazard,s:30,a:.5}),.4)}
  for(let q=0;q<4;q++){const rr=8+(k*7+q*5+n*3)%15;g.blob(x+30+(q*47+k*31+n*17)%120,z+18+(q*29+k*13)%70,rr*2,rr*1.6,.24)}
  if(n)for(const q of [-22,22])flat(x-4,z+56+q,60,5,mat('#0c0d14',{a:.18,t:L.beam}),.38,[[0,0],[1,0],[1,1],[0,1]])}
 for(let q=0;q<3;q++){flat(262-6,60+q*148,5,54,mat('#10131c',{r:.6}),.4);for(let j=0;j<13;j++)flat(256.6,61.6+q*148+j*4,3.8,2.2,mat('#7d8698',{r:.35,m:.7}),.46)}
 g.blob(-22,-40,54,730,.55);g.blob(-40,-30,580,64,.5)
 // Display plinths in the gallery
 for(let k=0;k<2*wing;k++){const x=130+220*(k%2),z=760+160*(k>>1);g.box(x-100,-.4,z-62,200,4.4,124,mat('#1b2133',{r:.28}),1);g.box(x-101,.8,z-63,202,1.4,126,accM,.4);g.glow([x,1.2,z],[128,0,0],[0,0,-88],accent,.16)}
 // Unseen roof line so the low sun only enters through the windows
 cap.quad([-60,HH,-4],[1300,HH,-4],[1300,700,-4],[-60,700,-4],C.dark);cap.quad([489,-4,-4],[1300,-4,-4],[1300,700,-4],[489,700,-4],C.dark)
 return {floor,g,cap,back,depth,total}}

/* ---------- Scene manager ---------- */
const carKey=(i,c)=>[i,c.paint,c.rim,c.stripe,c.power>=3?1:0].join()
class Stage{
 constructor(o){this.r=new Renderer(o);this.cache=new Map}
 mesh(key,make,limit=140){let m=this.cache.get(key);if(!m){m=this.r.upload(make());if(this.cache.size>limit)for(const [k,v] of this.cache)if(k[0]==='c'){this.r.free(v);this.cache.delete(k);break}}else this.cache.delete(key);this.cache.set(key,m);return m}
 car(i,c,m,spin=0,o={}){
  const s=SW.carSpec[i],k=carKey(i,c),body=this.mesh('c'+k,()=>SW.carGeo(i,c)),w=this.mesh(`w${s.r},${c.rim}`,()=>{const g=new Geo;SW.carWheel(g,s.r,9,c.rim);return g})
  const L=[{mesh:body,m,refl:true,...o}],[a,b]=s.ax
  for(const x of [a,b])for(const q of [1,-1])L.push({mesh:w,m:mul(m,mul(T(x,s.r+(o.droop||0),q*(s.W+s.flare*.75-4.6)),mul(RY(q>0?0:PI),RZ(-spin*q)))),refl:true,...o})
  return L}
}
let live=null,studio=null,view=null,raf=0,slow=0,quality=1,last=0,frameAt=0,seen=true
const lifts={}
const iso=(vb,w,h,ox,oy)=>{ // matches the page's xy(u,v,h) projection exactly
 const [x,y,W,H]=vb,s=min(w/W,h/H),px=(w-W*s)/2,py=(h-H*s)/2,f=[.6123724,.5,.6123724],a=2*s/w,b=2*s/h
 const cx=((ox-x)*s+px)*2/w-1,cy=1-((oy-y)*s+py)*2/h
 return {view:f,vp:[a,-b*.5,-f[0]/1400,0,0,b*1.2247449,-f[1]/1400,0,-a,-b*.5,-f[2]/1400,0,cx,cy,.32,1]}}
const skies=[[1.05,.52,.32],[.75,.72,.62],[.95,.50,.62]],suns=[[5.6,3.0,1.35],[4.7,3.3,2.0],[5.0,2.5,2.1]]
const rgb=(h,k)=>hex(h).map(v=>Math.pow(v/255,2.2)*k)
function lamps(d,extra=[]){const a=d.accent;return [{p:[30,72,150],r:210,c:rgb(a,1.0)},{p:[30,72,340],r:210,c:rgb(a,1.0)},{p:[60,86,590],r:260,c:[1.0,.68,.42]},{p:[330,120,590],r:320,c:[.55,.42,.32]},...extra]}
function light(d,hero){
 const total=480+200+160*(d.wing||0)
 return {sun:SUN,sunC:suns[d.theme],sky:skies[d.theme],sunM:lightMatrix(SUN,[-10,-4,-10],[500,125,300]),topM:lightMatrix([.20,1,.27],[-10,-4,-10],[500,125,hero?480:total+10]),lights:lamps(d)}}

function garageList(d,t,now){
 const L=[],st=live,sh=st.shells||(st.shells={}),key=[d.accent,d.wing,d.theme].join()
 if(st.shellKey!==key){for(const k of ['floor','g','cap','back'])if(sh[k])st.r.free(sh[k]);const q=shell(d);sh.floor=st.r.upload(q.floor);sh.g=st.r.upload(q.g);sh.cap=st.r.upload(q.cap);sh.back=st.r.upload(q.back);st.shellKey=key}
 L.push({mesh:sh.floor,floor:true,cast:false},{mesh:sh.g},{mesh:sh.back,cast:false},{mesh:sh.cap,only:'sun'})
 d.layout.forEach((ty,k)=>{L.push({mesh:st.mesh(`e${ty},${ty?0:k}`,()=>equipment(ty,k)),m:T(5,0,[65,166,275,382][k]),refl:true})})
 if(d.mode==='hero'){const c=d.hero;L.push({mesh:st.mesh('t'+d.accent,()=>{const g=new Geo;g.lathe([0,0,0],[0,3,0],[[0,104],[2,104],[3,102]],72,mat('#20242f',{r:.55}));g.lathe([0,.6,0],[0,1.8,0],[[0,104.6],[1.2,104.6]],72,mat(d.accent,{e:1}),false);g.lathe([0,3,0],[0,3.1,0],[[0,96],[.1,95]],72,mat(d.accent,{e:.8}),false);g.glow([0,.6,0],[150,0,0],[0,0,-150],d.accent,.35);return g}),m:T(...c.at),refl:true});L.push(...st.car(c.i,c.c,mul(T(c.at[0],3,c.at[2]),RY(c.yaw)),0));return L}
 const roomAt=T(0,0,480)
 d.items.forEach(f=>{L.push({mesh:st.mesh('f'+f.t,()=>furniture(f.t)),m:mul(roomAt,mul(T(f.x,0,f.y),f.r?[0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,1]:SW.ident())),refl:true})})
 d.cars.forEach(q=>L.push(...st.car(q.i,q.c,T(q.x,q.y||0,q.z),0)))
 let busy=false
 d.bays.forEach((b,k)=>{
  if(!b)return
  const v=88+148*k,x=367,id=b.job?b.job.end0||b.job.key:0
  L.push({mesh:st.mesh('p'+d.accent,()=>liftPosts(d.accent)),m:T(x-5,0,v),refl:true},{mesh:st.mesh('k',cart),m:mul(T(x-88,0,v+70),RY(.12)),refl:true})
  const S0=lifts[k]||(lifts[k]={y:0,at:0,id:null});let y=0
  if(b.job){
   if(S0.id!==id){S0.id=id;S0.at=b.arriving&&!calm()?now:-1e5;S0.y=b.arriving?0:b.job.lift&&b.job.working?26:0}
   const e=(now-S0.at)/1000,roll=ease(min(1,e/1.7)),off=(1-roll)*150,want=b.job.lift&&b.job.working&&e>1.9?26:0
   if(S0.y!==want){const v2=.42*min(3,st.dt/16.7);S0.y+=clamp(want-S0.y,-v2,v2);busy=true}
   if(calm())S0.y=want;if(e<1.8)busy=true;y=S0.y
   const lit=e<2.6
   L.push(...st.car(b.job.car,b.job.c,mul(T(x+off,y,v),SW.ident()),-off/12,{fade:clamp(e/.7),droop:-min(y,2.4)}))
   if(lit)L.push({mesh:st.mesh('h',()=>{const g=new Geo;g.glow([0,0,0],[26,0,-26],[0,30,0],'#fff2cf',.9);return g}),m:T(x+off+80,26,v+22),cast:false,fade:1},{mesh:st.mesh('h',()=>new Geo),m:T(x+off+80,26,v-22),cast:false})
  }else{S0.id=null;if(S0.y>0){S0.y=max(0,S0.y-.6);busy=true}y=S0.y}
  const s=b.job&&SW.carSpec[b.job.car];L.push({mesh:st.mesh('a'+d.accent,()=>liftArms(d.accent)),m:T(x-5,max(4.4,y+(s?s.y0-3.4:4)),v),refl:true})
  const mode=!b.job?'idle':!b.job.working?'done':b.job.lift?'lift':'detail',rk=mode+(b.job?b.job.car:'')
  if(S0.rk!==rk){S0.rk=rk;S0.plan=SW.routine(mode,x,v,k,s?s.ax[1]:50,s?s.L/2:82)}
  const wait=mode!=='idle'&&now-S0.at<2700,R=wait?SW.perform(SW.routine('done',x,v,k),3.4):SW.perform(S0.plan,calm()?1.2:t+k*7.3)
  if(wait){R.pose=SW.POSE.stand;R.tool=null;R.x=x-66;R.z=v+82}
  R.bones=S0.bones||(S0.bones=new Float32Array(320));SW.skeleton(R,S0.bones)
  L.push({mesh:st.mesh('m'+b.staff,()=>SW.crewGeo(b.staff)),bones:S0.bones,refl:true},{mesh:st.mesh('s',()=>{const g=new Geo;g.blob(-13,-13,26,26,.6);return g}),m:T(R.x,.08,R.z),cast:false})
  if(R.tool==='gun'&&R.jit!==undefined&&b.job.id===2&&!calm()&&sin(t*23)+sin(t*13.7)>.5)L.push({mesh:st.mesh('z',()=>{const g=new Geo;g.glow([0,0,0],[9,0,-9],[0,11,0],'#ffd27a',1);for(let n=0;n<7;n++)g.glow([cos(n*2.4)*6,n%4*2-3,sin(n*2.4)*6],[1,0,-1],[0,1.3,0],'#ffe9b0',1);return g}),m:mul(T(R.x,(y||0)+15,v+44),RZ(t*40)),cast:false})
 })
 st.busy=busy;return L}

function roomList(d){
 const st=live,L=[];if(!st.roomShell){const f=new Geo,g=new Geo;f.quad([0,0,0],[0,0,200],[480,0,200],[480,0,0],mat('#c98a60',{r:.42,t:L_.planks,s:118}));g.box(-6,-12,-6,492,11.6,212,mat('#39415a'),1);g.box(-8,-.4,-6,8,62,212,mat('#4e5878',{r:.85}),.2);g.box(0,0,0,1.4,26,200,C.walnut,.3);g.box(0,26,0,2.4,1.8,200,C.oak,.5);[0,1,2].forEach(k=>{const a=22+k*58;g.box(0,31,a-2,2.4,28,44,C.dark,.6);uvq(g,[2.7,57,a+40],[2.7,57,a],[2.7,33,a],[2.7,33,a+40],mat('#ffffff',{t:L_.posters,r:.4}),(k+.02)/3.01,.1,(k+.97)/3.01,.72)});g.soft().quad([14,.5,25],[14,.5,171],[160,.5,171],[160,.5,25],mat('#ffffff',{t:L_.rug,r:.95}),[[0,0],[0,1],[1,1],[1,0]]);g.blob(-14,-30,40,260,.5);st.roomShell=[st.r.upload(f),st.r.upload(g)]}
 L.push({mesh:st.roomShell[0],floor:true,cast:false},{mesh:st.roomShell[1]})
 d.items().forEach(f=>L.push({mesh:st.mesh('f'+f.t,()=>furniture(f.t)),m:mul(T(f.x,0,f.y),f.r?[0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,1]:SW.ident()),refl:true}))
 return L}
const L_=L

// If anything in the 3D view fails, hand over to the classic artwork instead of breaking the page
function draw(now){try{frame(now)}catch(e){console.error(e);live.r.lost=true;view=null;setTimeout(()=>SW.onlost?.())}}
function frame(now){
 raf=0;if(!view||!live||live.r.lost)return
 const {el,d}=view,cv=live.r.canvas;if(!cv.isConnected)return
 const quick=live.busy||view.drag||view.spin,hold=calm()&&!quick&&!view.dirty
 if(!document.hidden&&seen&&!hold&&(view.dirty||quick||now-frameAt>31)){
  live.dt=min(100,now-(frameAt||now-16));frameAt=now
  const b=el.getBoundingClientRect(),dpr=min(3,devicePixelRatio||1)*quality,cap=Math.sqrt(min(1,2.6e6/max(1,b.width*b.height*dpr*dpr))),w=max(2,Math.round(b.width*dpr*cap)),h=max(2,Math.round(b.height*dpr*cap))
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  if(b.width>4){
   const t0=performance.now(),t=now/1000;let list,cam,o=light(d.mode==='room'?{...d,wing:0}:d,d.mode==='hero')
   if(d.mode==='room'){list=roomList(d);cam=iso(view.vb,w,h,0,0);o.sunM=lightMatrix(SUN,[0,0,-900],[10,10,-890]);o.topM=lightMatrix([.2,1,.27],[-10,-4,-10],[490,110,210]);o.lights=[{p:[60,80,100],r:260,c:[1,.68,.42]},{p:[330,120,100],r:340,c:[.8,.6,.45]}]}
   else if(d.mode==='hero'){
    const H=d.hero;if(view.spin&&!view.drag){H.yaw+=view.vel;view.vel*=.95;if(abs(view.vel)<.0006)view.spin=false}
    list=garageList(d,t,now);live.busy=false;const a=w/h,k=max(1,1.62/a);cam=perspective([H.at[0]+196*k,64*k,H.at[2]+214*k],[H.at[0]-3,25,H.at[2]-3],.50,a,40,1600);o.studio=.7;o.lights.push({p:[H.at[0]+150,95,H.at[2]+130],r:330,c:[1.0,1.0,1.1]},{p:[H.at[0]-120,60,H.at[2]+140],r:260,c:rgb(d.accent,1.2)})
   }else{list=garageList(d,t,now);cam=iso(view.vb,w,h,520,170)}
   o.reflect=quality>.8?(d.mode==='hero'?.5:.17):0;live.r.render(list,cam,o);view.dirty=false
   // Ease off on slower phones
   const gap=now-last;last=now;if(!quick&&gap<200){slow=slow*.92+(gap>58?1:0)*.08;if(slow>.6&&quality>.55){quality-=.2;slow=0}}
  }
 }
 if(!SW.hold)raf=requestAnimationFrame(draw)}
const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)}
document.addEventListener('visibilitychange',()=>{frameAt=0;kick()});addEventListener('resize',()=>{if(view)view.dirty=true;kick()})
const watch=typeof IntersectionObserver==='function'?new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting}):null

// Mount the live canvas behind an overlay. `el` is the box it fills.
SW.show=(el,d,vb)=>{
 if(!live)return false
 const cv=live.r.canvas,same=view&&view.d.mode===d.mode
 cv.className='live3d';cv.setAttribute('aria-hidden','true');el.prepend(cv);if(d.mode==='hero'&&same&&view.d.hero)d.hero.yaw=view.d.hero.yaw
 view={el,d,vb,dirty:true};watch?.disconnect();watch?.observe(el);seen=true
 if(d.mode==='hero'){let x0=0;el.onpointerdown=e=>{view.drag=true;view.spin=true;view.vel=0;x0=e.clientX;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(!view.drag)return;const dx=(e.clientX-x0)*.0105;x0=e.clientX;d.hero.yaw+=dx;view.vel=dx};el.onpointerup=el.onpointercancel=()=>{view.drag=false}}
 cancelAnimationFrame(raf);raf=0;draw(performance.now());return true}
SW.hide=()=>{view=null;cancelAnimationFrame(raf);raf=0}
SW.touch=()=>{if(view)view.dirty=true;kick()}

/* ---------- Still pictures for cards, crew and races ---------- */
const stills=new Map,queue=[];let working=false
function still(key,w,h){
 const id=key+'@'+w;if(stills.has(id))return stills.get(id)
 const [kind,...a]=key.split('|'),r=studio.r,cv=r.canvas;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 let list,cam,o={studio:1,sunC:[2.2,1.5,1.0],sky:[1,.6,.42]}
 if(kind==='car'||kind==='side'||kind==='rim'){
  const [i,paint,rim,stripe,power]=a,c={paint,rim:+rim,stripe:+stripe,power:+power},s=SW.carSpec[+i]
  if(kind==='car'){list=studio.car(+i,c,RY(.0));const k=s.L/2+(s.wing===2||s.wing?8:0)-8;cam=perspective([k*2.15,72,k*2.5],[2,s.cab[5]*.47,0],.46,w/h);const z=max(1,(s.cab[5]+14)/62);if(z>1)cam=perspective([k*2.15*z,72*z,k*2.5*z],[2,s.cab[5]*.5,0],.46,w/h)}
  else{const q=1.95*w/360;cam={view:[0,.0,1],vp:kind==='rim'?[1/(s.r*.86),0,0,0,0,1/(s.r*.86),0,0,0,0,-1/400,0,0,-1/.86,0,1]:[2*q/w,0,0,0,0,2*q/h,0,0,0,0,-1/400,0,0,-.80,0,1]}
   const W=studio.mesh(`${kind}${s.r},${rim}`,()=>{const g=new Geo;SW.carWheel(g,s.r,9,+rim,kind==='rim'?'rim':'tyre');return g})
   list=kind==='rim'?[{mesh:W,m:T(0,s.r,0)}]:[studio.car(+i,c,SW.ident())[0],...s.ax.map(x=>({mesh:W,m:T(x,s.r,s.W+s.flare*.75-4.6)}))]}
 }else{
  let R,cx,y,g,b
  if(kind==='crew'){R=1.62;const p=a[1]==='1'?SW.perform(SW.routine('idle',0,0,0),14.2):SW.perform(SW.routine('idle',0,0,0),8.4);p.yaw=.62;const B=SW.skeleton(p);list=[{mesh:studio.mesh('m'+a[0],()=>SW.crewGeo(+a[0])),bones:B}];const S1=h/84;cam={view:norm([.6,.32,.6]),...flatCam(p.x,p.z,33,S1,w,h)}}
  else{const n=+a[0],furn=kind==='furn';g=studio.mesh(kind+n,()=>furn?furniture(n):equipment(n));b=furn?[[45,96],[42,66],[30,30],[42,44],[30,80],[20,20],[32,68],[24,24]][n]:[28,76];const H=furn?TALL[n]:58;list=[{mesh:g}];cam={view:[.6123724,.5,.6123724],...flatCam(b[0]/2,b[1]/2,H*.5,min(w/((b[0]+b[1])*1.12),h/((b[0]+b[1])*.56+H*1.3)),w,h)}}
 }
 r.render(list,cam,o);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(cv,0,0)
 stills.set(id,c);if(stills.size>160)stills.delete(stills.keys().next().value);return c}
const flatCam=(x,z,y,s,w,h)=>{const f=[.6123724,.5,.6123724],a=2*s/w,b=2*s/h;return {vp:mul([a,-b*.5,-f[0]/900,0,0,b*1.2247,-f[1]/900,0,-a,-b*.5,-f[2]/900,0,0,0,0,1],T(-x,-y,-z))}}
const paintStill=e=>{const w=min(1100,Math.round((e.clientWidth||300)*min(3,devicePixelRatio||1))),a=+e.dataset.ratio||1.8,W=e.dataset.still.startsWith('rim')?220:max(120,Math.ceil(w/80)*80),h=Math.round(W/a),s=still(e.dataset.still,W,h);e.width=W;e.height=h;e.getContext('2d').drawImage(s,0,0);e.classList.add('ready')}
function work(){const t=performance.now();while(queue.length&&performance.now()-t<14){const e=queue.shift();if(e.isConnected)try{paintStill(e)}catch(x){console.error(x)}}if(queue.length)requestAnimationFrame(work);else working=false}
SW.hydrate=(root=document)=>{if(!studio)return;root.querySelectorAll('canvas[data-still]:not(.ready)').forEach(e=>{if(!e.width)return;const id=e.dataset.still;queue.includes(e)||queue.push(e)});if(!working&&queue.length){working=true;work()}}
SW.TALL=TALL;SW.carKey=(i,c)=>[i,c.paint,c.rim,c.stripe,c.power>=3?3:0].join('|')
SW.start=()=>{
 if(new URLSearchParams(location.search).has('classic'))return false
 try{live=new Stage({shadows:true});studio=new Stage({shadows:false});live.dt=16;new MutationObserver(()=>SW.hydrate()).observe(document.body,{childList:true,subtree:true});return true}
 catch(e){console.warn('3D view unavailable, using the classic artwork:',e.message);live=studio=null;return false}}
SW.step=t=>{view.dirty=true;draw(t)}
SW.debug=()=>({quality,cache:live?.cache.size,stills:stills.size})
})()
