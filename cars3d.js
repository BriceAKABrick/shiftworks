/* Procedural car bodies. Each car has its own wheelbase, overhangs, roofline and face. */
'use strict';
(()=>{
const {Geo,mat,mix,clamp,ease,sub,add,dot,cross,norm,shade,PAINT,GLASS}=SW
const {sin,cos,PI,abs,min,max,sqrt,pow,hypot,sign}=Math
/* L length, W half width, y0 sill height, r tyre radius, ax [rear axle, front axle]
   top: bonnet/deck line [x,y]…  cab: base rear/front x, roof rear/front x, base y, roof y, roof width ratio
   n: how square the body section is, R: nose/tail rounding, flare: arch width */
const spec=[
 /* Apex S2    coupe  */{L:160,W:33,y0:6,r:12.2,ax:[-46,49],top:[[-80,32],[-58,34.5],[-20,34],[24,33],[50,32],[70,30],[80,27.5]],cab:[-62,27,-27,0,32,46.5,.76],R:[17,11],flare:1.4,hl:'slim',gr:'low',pil:[-.12]},
 /* Metro RS   hatch  */{L:144,W:32,y0:6.5,r:12,ax:[-45,46],top:[[-72,34],[-45,36],[20,35],[46,33.5],[62,31.5],[72,29]],cab:[-70,28,-58,2,34,53,.78],R:[14,8],flare:1.2,hl:'round2',gr:'mid',pil:[-.32,.12],hatch:1},
 /* Rook V8    muscle */{L:173,W:34.5,y0:6.5,r:13,ax:[-49,53],top:[[-86,34],[-55,36.5],[-20,35.5],[18,35],[52,34.5],[76,33],[86,31]],cab:[-66,20,-36,-8,34,49,.75],R:[9,8],flare:2.2,hl:'slim',gr:'wide',pil:[-.2],scoop:1,n:5},
 /* Summit XR  suv    */{L:167,W:34,y0:10.5,r:14.6,ax:[-49,51],top:[[-83,41],[-50,42.5],[22,41.5],[50,40.5],[72,38.5],[83,35.5]],cab:[-80,30,-70,3,40,63,.80],R:[11,9],flare:1.6,hl:'slim',gr:'tall',pil:[-.42,.12],clad:1,rails:1,hatch:1,n:5},
 /* Vela GT    gt     */{L:168,W:35,y0:5.5,r:13,ax:[-47,55],top:[[-84,31],[-62,35],[-30,34],[16,32],[52,32],[74,28.5],[84,24.5]],cab:[-74,20,-30,-9,31.5,45.5,.72],R:[22,14],flare:2.2,hl:'slim',gr:'oval',pil:[-.02],vents:1},
 /* Strata R   sport  */{L:163,W:36,y0:4.6,r:13,ax:[-46,50],top:[[-81,33],[-55,36],[-25,34],[20,30.5],[50,30.5],[70,26],[81,21]],cab:[-70,30,-24,1,31,43.5,.70],R:[20,13],flare:2.8,hl:'blade',gr:'low',pil:[-.05],vents:1,wing:1,split:1},
 /* Cedar 150  pickup */{L:176,W:33.5,y0:10,r:14,ax:[-52,55],top:[[-88,40],[-20,40],[26,39.5],[56,39],[78,37.5],[88,35]],cab:[-22,34,-16,8,39,60,.80],R:[9,6],flare:1.3,hl:'box',gr:'tall',pil:[],bed:[-84,-24],n:6},
 /* Alpine Est wagon  */{L:171,W:32.5,y0:6.5,r:12.3,ax:[-50,52],top:[[-85,34],[-50,35.5],[22,34.5],[52,33],[75,31],[85,28.5]],cab:[-83,28,-68,1,34,51,.78],R:[15,9],flare:1,hl:'slim',gr:'mid',pil:[-.42,.12],rails:1,hatch:1},
 /* Parcel     van    */{L:162,W:33,y0:8.5,r:12.4,ax:[-48,53],top:[[-81,39],[20,39],[48,38.5],[70,36.5],[81,33]],cab:[-79,56,-77,24,38,72,.86],R:[13,5],flare:.6,hl:'round',gr:'mid',pil:[-.06,.42],van:1,hatch:1,n:6},
 /* Solstice   roadster*/{L:144,W:31.5,y0:5.5,r:12,ax:[-42,46],top:[[-72,30],[-50,34],[-25,32.5],[14,31.5],[46,31],[62,28],[72,24.5]],cab:[-30,16,-24,1,31,44,.80],R:[19,15],flare:2,hl:'round2',gr:'oval',pil:[],open:[-34,8]},
 /* Tundra RX  rally  */{L:150,W:34,y0:8.5,r:13.4,ax:[-46,47],top:[[-75,36],[-45,37.5],[20,36.5],[46,35],[64,32.5],[75,29.5]],cab:[-72,28,-55,3,35.5,54,.77],R:[12,8],flare:2.8,hl:'slim',gr:'mid',pil:[-.32,.12],wing:1,scoop:1,num:'08',lamps:1,hatch:1},
 /* Keystone S sedan  */{L:176,W:33.5,y0:6,r:12.8,ax:[-51,54],top:[[-88,34],[-58,35.5],[-10,35],[26,34],[54,33],[78,31],[88,28.5]],cab:[-66,31,-38,3,34,50.5,.76],R:[16,10],flare:1,hl:'slim',gr:'wide',pil:[-.42,.08]},
 /* Ranger HD  pickup */{L:183,W:36,y0:13,r:16,ax:[-54,57],top:[[-91,45],[-20,45],[30,44.5],[58,43],[80,40.5],[91,37]],cab:[-34,38,-30,12,44,67,.82],R:[7,5],flare:2.6,hl:'box',gr:'tall',pil:[-.05],bed:[-87,-37],n:7,clad:1,bar:1},
 /* Boulder 4X offroad*/{L:150,W:34.5,y0:14,r:17,ax:[-46,48],top:[[-75,44],[20,44],[48,43],[66,41.5],[75,39]],cab:[-73,26,-70,14,43,69,.88],R:[5,4],flare:3.6,hl:'round',gr:'slots',pil:[-.42,.12],clad:1,rack:1,spare:1,n:8,hatch:1,bar:1},
 /* Vandal 72  muscle */{L:175,W:35,y0:6.5,r:13.2,ax:[-50,53],top:[[-87,32],[-66,35.5],[-30,34],[14,34],[52,33],[78,31],[87,29]],cab:[-80,16,-34,-11,33,47.5,.74],R:[7,6],flare:2,hl:'round2',gr:'full',pil:[-.02],scoop:2,n:5,twin:1,duck:1},
 /* Alpine T-R wagon  */{L:172,W:34.5,y0:5.4,r:13.2,ax:[-50,53],top:[[-86,34],[-50,36],[22,34.5],[53,33.5],[76,31],[86,27.5]],cab:[-84,28,-66,1,34,50,.76],R:[15,10],flare:2.6,hl:'blade',gr:'wide',pil:[-.42,.12],rails:1,split:1,hatch:1,vents:1},
 /* Nova V12   super  */{L:168,W:37,y0:4.4,r:13.2,ax:[-49,51],top:[[-84,33],[-58,36],[-25,34],[26,29.5],[51,30],[70,24.5],[84,18]],cab:[-66,42,-16,8,30,42,.66],R:[13,15],flare:3,hl:'blade',gr:'split',pil:[.1],intake:1,split:1,slats:1},
 /* Obsidian X proto  */{L:173,W:37.5,y0:4,r:13.4,ax:[-50,53],top:[[-86,31],[-55,35.5],[-25,31],[28,27.5],[52,30.5],[70,25],[86,15.5]],cab:[-72,38,-12,10,28.5,41.5,.56],R:[18,17],flare:3.4,hl:'blade',gr:'split',pil:[.14],intake:1,split:1,wing:2,fin:1}
]
// Smooth interpolation through the profile points
function curve(P){return x=>{
 if(x<=P[0][0])return P[0][1];const n=P.length-1;if(x>=P[n][0])return P[n][1]
 let i=0;while(x>P[i+1][0])i++
 const [x1,y1]=P[i],[x2,y2]=P[i+1],h=x2-x1,m=k=>k<=0||k>=n?(P[min(n,k+1)][1]-P[max(0,k-1)][1])/(P[min(n,k+1)][0]-P[max(0,k-1)][0]):(P[k+1][1]-P[k-1][1])/(P[k+1][0]-P[k-1][0]),t=(x-x1)/h
 return (2*t**3-3*t*t+1)*y1+(t**3-2*t*t+t)*h*m(i)+(3*t*t-2*t**3)*y2+(t**3-t*t)*h*m(i+1)}}
const RIMS=['#dfe6ee','#d79a4e','#3c4150']
const M={
 trim:mat('#12141d',{r:.55}),black:mat('#08090e',{r:.9}),clad:mat('#1d2029',{r:.75}),
 glass:mat('#16202e',{r:.04,k:GLASS}),chrome:mat('#eef2f7',{r:.12,m:1}),steel:mat('#9aa3b2',{r:.35,m:1}),
 tyre:mat('#2a2b32',{r:.82}),side:mat('#3a3c45',{r:.7}),disc:mat('#a9afb9',{r:.35,m:1}),lampIn:mat('#0c0f18',{r:.12}),
 led:mat('#f4fbff',{e:1}),lens:mat('#cfe2f2',{r:.05,m:.4,e:.35}),red:mat('#ff1f36',{e:.85}),dred:mat('#7d0b1c',{r:.1,k:GLASS}),amber:mat('#ff9a2e',{e:.7}),
 plate:mat('#ece6d2',{r:.6}),seat:mat('#2b2f3d',{r:.8}),tan:mat('#b9784f',{r:.7}),bed:mat('#22252f',{r:.85})}

/* Wheel, centred on the origin; the outside faces +z */
function wheel(g,r,w,rim,part='all'){
 const R=mat(RIMS[rim],{r:rim===2?.35:.22,m:.6}),ri=r*.79
 if(part!=='rim'){
  const s=w*.5
  g.lathe([0,0,-s],[0,0,s],[[0,ri],[.4,r*.93],[1.8,r],[w-1.8,r],[w-.5,r*.94],[w,ri+.2]],30,M.tyre,false)
  g.lathe([0,0,s-.55],[0,0,s+.1],[[0,r*.93],[.45,r*.86],[.5,ri]],30,M.side,false)
  g.lathe([0,0,-s],[0,0,s-1.2],[[0,ri*.96],[w-1.4,ri*.94]],26,M.black,false)
  g.lathe([0,0,0],[0,0,.7],[[0,ri*.74],[.7,ri*.74]],22,M.disc)
  g.box(ri*.36,-ri*.42,.2,ri*.34,ri*.84,2,mat('#f0412c',{r:.35}),.5)
 }
 if(part!=='tyre'){
  const s=w*.5
  g.lathe([0,0,s-1.4],[0,0,s+.35],[[0,ri*.86],[.9,ri*.9],[1.7,ri*.97],[1.75,ri*1.04]],30,R,false)
  const n=[5,10,7][rim],tw=rim===0
  for(let k=0;k<n;k++)for(const o of tw?[-.15,.15]:[0]){
   const a=2*PI*k/n+o,wd=(rim===1?.085:tw?.075:.15)*r,c=cos(a),q=sin(a),f=(d,t,z)=>[c*d-q*t,q*d+c*t,z]
   const A=ri*.14,B=ri*.93,z0=s-.9,z1=s+.05
   g.quad(f(A,-wd,z0),f(A,wd,z0),f(B,wd*.8,z1),f(B,-wd*.8,z1),R)
   g.quad(f(A,-wd,z0),f(B,-wd*.8,z1),f(B,-wd*.8,z1-1.3),f(A,-wd,z0-1.3),R);g.quad(f(A,wd,z0),f(B,wd*.8,z1),f(B,wd*.8,z1-1.3),f(A,wd,z0-1.3),R)
  }
  g.lathe([0,0,s-2],[0,0,s-.3],[[0,ri*.24],[1.3,ri*.23],[1.7,ri*.13]],14,R)
  for(let k=0;k<5;k++){const a=2*PI*k/5+.3;g.ball([cos(a)*ri*.17,sin(a)*ri*.17,s-.6],.42,M.trim,6,4)}
 }
}

function build(i,c){
 const s=spec[i],g=new Geo,{L,W,y0,r}=s,[xr,xf]=s.ax,H=L/2,top=curve(s.top),nn=s.n||4
 const paint=mat(c.paint,{r:.2,k:PAINT,arch:true}),flat={...paint,arch:false},dark=mat(shade(c.paint,.42),{r:.4,k:PAINT}),flareM=s.clad?M.clad:{...flat}
 g.arch=[xr,xf,r,W*.55]
 const bump=x=>Math.exp(-(((x-xr)/(r*1.25))**4))+Math.exp(-(((x-xf)/(r*1.25))**4))
 const [cbr,cbf,crr,crf,cy0,cy1,cw]=s.cab,crown=s.van?1.5:2.6
 /* ---- lower body: rings lofted from tail to nose ---- */
 const half=(x,e)=>{ // e = inset at the rounded ends, 0..1
  const t=top(x),front=x>0,taper=1-.13*pow(max(0,(x-xf*.72)/(H-xf*.72)),2)-.07*pow(max(0,(-x+xr*.8)/(H+xr*.8)),2)
  const w=W*taper*(1-e*.13)+s.flare*bump(x)*(1-e),yb=y0+e*3+(front?max(0,(x-xf-r)/(H-xf-r))*2.2:max(0,(xr-r-x)/(H+xr-r))*(s.bed||s.spare?2:5)),yt=t-e*(front?5:3)
  const h=yt-yb,k=nn>5?.4:1,fender=s.bed||s.van?0:.55*s.flare*bump(x)
  const bed=s.bed&&x>s.bed[0]&&x<s.bed[1],open=s.open&&x>s.open[0]&&x<s.open[1],cr=(nn>5?.8:1.9)*(1-e)
  const P=[[0,yb],[w*.55,yb],[w*.88,yb+.2],[w*.945,yb+1.6],[w*.968,yb+h*.22],[w*.985,yb+h*.42],[w,yb+h*.62],[w*.992,yb+h*.76],[w*(1-.028*k),yb+h*.88],[w*(1-.062*k),yb+h*.957+fender*.4],[w*(1-.125*k),yt-.1+fender]]
  if(bed)P.push([w*.90,yt],[w*.87,yt-1],[w*.86,y0+13],[w*.5,y0+12.6],[0,y0+12.6])
  else if(open)P.push([w*.84,yt+.2],[w*.80,yt-2],[w*.78,y0+9],[w*.4,y0+8],[0,y0+8])
  else P.push([w*.76,yt+cr*.45+fender*.7],[w*.6,yt+cr*.7+fender*.15],[w*.42,yt+cr*.85],[w*.2,yt+cr*.96],[0,yt+cr])
  return P
 }
 const st=[],Rr=s.R[1],Rf=s.R[0]
 for(const a of [0,.12,.28,.5,.74,1])st.push([-H+Rr*(1-cos(a*PI/2)),1-sin(a*PI/2)])
 const N=44;for(let k=1;k<N;k++)st.push([mix(-H+Rr,H-Rf,k/N),0])
 for(const a of [1,.8,.6,.42,.26,.12,0])st.push([H-Rf*(1-cos(a*PI/2)),1-sin(a*PI/2)])
 for(const cut of [s.bed,s.open])if(cut)for(const x of cut)for(const d of [-.15,.15])st.push([x+d,0])
 st.sort((a,b)=>a[0]-b[0])
 const bow=[max(4,W*.19*(nn>5?.55:1)),nn>5?2:5]
 const bend=(x,y,z)=>{const q=(z/W)**2;return [x-(x>xf?bow[0]*q*ease((x-xf)/(H-xf)):0)+(x<xr?bow[1]*q*ease((xr-x)/(H+xr)):0),y,z]}
 const rings=st.map(([x,e])=>{const h=half(x,e);return [...h.map(([z,y])=>bend(x,y,z)),...h.slice(1,-1).reverse().map(([z,y])=>bend(x,y,-z))]})
 const nr=rings[0].length,first=g.n,tris=[]
 const inner=(k)=>{const x=st[k][0];return (s.bed&&x>s.bed[0]&&x<s.bed[1])||(s.open&&x>s.open[0]&&x<s.open[1])}
 const G=g.grid((a,b)=>rings[Math.round(b*(rings.length-1))][Math.round(a*nr)%nr],nr,rings.length-1,paint,{wrap:true,out:p=>[clamp(p[0],-H+16,H-16),y0+10,0],normal:(s.bed||s.open)?(p,n)=>{
  const ref=[p[0]*.0,p[1]-(y0+9),p[2]];const inside=((s.bed&&p[0]>s.bed[0]&&p[0]<s.bed[1])||(s.open&&p[0]>s.open[0]&&p[0]<s.open[1]))&&abs(p[2])<W*.875&&p[1]>y0+7
  if(inside)return p[1]<y0+15?[0,1,0]:n[1]<0?n.map(v=>-v):n
  return dot(n,[clamp(p[0],-H+16,H-16)-p[0],-ref[1],-ref[2]])>0?n.map(v=>-v):n}:null})
 // end caps
 for(const e of [0,rings.length-1]){const R=rings[e],sg=e?1:-1,cx=[R.reduce((a,p)=>a+p[0],0)/nr+sg*1.2,R.reduce((a,p)=>a+p[1],0)/nr,0]
  g.grid((a,b)=>{const p=R[Math.round(a*nr)%nr];return [mix(p[0],cx[0],b),mix(p[1],cx[1],b),mix(p[2],0,b)]},nr,3,paint,{wrap:true,normal:(p,n)=>norm([sg,(p[1]-cx[1])*.028,p[2]*.012])})}
 // Triangles for projecting lamps, seams and trim onto the surface
 {const f=g.f,ix=g.i;for(let k=0;k<ix.length;k+=3)tris.push([ix[k],ix[k+1],ix[k+2]].map(v=>({p:[f[v*10],f[v*10+1],f[v*10+2]],n:[f[v*10+3],f[v*10+4],f[v*10+5]]})))}
 const caster=list=>{ // bucket triangles by projected position for quick lookups
  const cache={};return (o,d)=>{
   const key=d.map(v=>v.toFixed(3)).join();let B=cache[key]
   if(!B){const rt=norm(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),up=cross(d,rt),cells=new Map;for(const t of list){const u=t.map(v=>dot(v.p,rt)),w=t.map(v=>dot(v.p,up));for(let a=Math.floor(min(...u)/6);a<=max(...u)/6;a++)for(let b=Math.floor(min(...w)/6);b<=max(...w)/6;b++){const q=a*1000+b;(cells.get(q)||cells.set(q,[]).get(q)).push(t)}}B=cache[key]={rt,up,cells}}
   let best=null;for(const t of B.cells.get(Math.floor(dot(o,B.rt)/6)*1000+Math.floor(dot(o,B.up)/6))||[]){
    const e1=sub(t[1].p,t[0].p),e2=sub(t[2].p,t[0].p),h=cross(d,e2),det=dot(e1,h);if(abs(det)<1e-7)continue
    const q=sub(o,t[0].p),u=dot(q,h)/det;if(u<-1e-4||u>1.0001)continue
    const w=cross(q,e1),v=dot(d,w)/det;if(v<-1e-4||u+v>1.0001)continue
    const k=dot(e2,w)/det;if(!best||k<best.k){const n=norm([0,1,2].map(j=>t[0].n[j]*(1-u-v)+t[1].n[j]*u+t[2].n[j]*v));best={k,p:add(o,d,k),n:dot(n,d)>0?n.map(x=>-x):n}}}
   return best}}
 let cast=caster(tris)
 // Project a patch onto the body. F(a,b) gives a start point outside the car.
 const patch=(F,nu,nv,dir,off,m,mirror=false)=>{
  const hits=[];for(let b=0;b<=nv;b++)for(let a=0;a<=nu;a++)hits.push(cast(F(a/nu,b/nv),dir))
  for(const sd of mirror?[1,-1]:[1]){
   const id=hits.map(h=>h&&g.vert([h.p[0]+h.n[0]*off,h.p[1]+h.n[1]*off,(h.p[2]+h.n[2]*off)*sd],[h.n[0],h.n[1],h.n[2]*sd],[0,0],m))
   for(let b=0;b<nv;b++)for(let a=0;a<nu;a++){const q=b*(nu+1)+a,k=[id[q],id[q+1],id[q+nu+2],id[q+nu+1]];if(k.every(v=>v!==null))g.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
  }}
 const sideP=(x0,x1,lo,hi,m,o={})=>patch((a,b)=>{const x=mix(x0,x1,a);return [x+(o.slant||0)*(b-.5),mix(typeof lo==='function'?lo(x):lo,typeof hi==='function'?hi(x):hi,b),70]},o.nu||12,o.nv||2,[0,0,-1],o.off||.22,m,true)
 const line=(pts,w,m,off=.2)=>{ // thin seam along side-view points
  for(let k=0;k<pts.length-1;k++){const [a,b]=[pts[k],pts[k+1]],d=[b[0]-a[0],b[1]-a[1]],l=hypot(...d)||1,nx=-d[1]/l*w/2,ny=d[0]/l*w/2,q=max(1,Math.ceil(l/4))
   patch((u,v)=>[mix(a[0],b[0],u)+nx*(v*2-1),mix(a[1],b[1],u)+ny*(v*2-1),70],q,1,[0,0,-1],off,m,true)}}
 const topP=(x0,x1,z0,z1,m,o={})=>patch((a,b)=>[mix(x0,x1,a),100,typeof z0==='function'?z0(a,b):mix(z0,z1,b)],o.nu||8,o.nv||4,[0,-1,0],o.off||.2,m,!!o.mirror)
 const nose=(z0,z1,lo,hi,m,o={})=>patch((a,b)=>{const z=mix(z0,z1,a);return [(o.back?-1:1)*(H+30),mix(typeof lo==='function'?lo(a):lo,typeof hi==='function'?hi(a):hi,b),z]},o.nu||10,o.nv||3,[o.back?1:-1,0,0],o.off||.25,m,!!o.mirror)
 // Lamp clusters wrap the corner, so they are projected diagonally
 const corner=(end,zi,wrap,lo,hi,m,off=.35,nu=9)=>{
  const al=.62,d=[-end*cos(al),0,-sin(al)],A=[end*H,zi],B=[end*(H-wrap),W],k=([x,z])=>-x*sin(al)*end+z*cos(al)
  const s0=k(A),s1=k(B);patch((a,b)=>{const q=mix(s0,s1,a);return [end*(cos(al)*160)-end*sin(al)*q,mix(lo(a),hi(a),b),sin(al)*160+cos(al)*q]},nu,3,d,off,m,true)}

 /* ---- underbody, wheel wells, arch lips ---- */
 g.box(-H+9,y0-1.6,-W*.8,L-18,5,W*1.6,M.black,1)
 for(const x of [xr,xf]){g.grid((a,b)=>{const w=mix(-.12,PI+.12,a);return [x+(r+2.3)*cos(w),r+(r+2.3)*sin(w),mix(-1,1,b)*(W+s.flare*.8)]},22,1,M.black,{normal:p=>[0,-1,0]});for(const q of [1,-1])g.quad([x-r-2,y0,q*(W-15)],[x+r+2,y0,q*(W-15)],[x+r*.8,r*2+1,q*(W-15)],[x-r*.8,r*2+1,q*(W-15)],M.black)
  const lip=s.clad?4.4:1.5,Ro=r+1.5,a0=-.18,a1=PI+.18
  patch((a,b)=>{const w=mix(a0,a1,a),q=mix(Ro,Ro+lip,b);return [x+q*cos(w),max(y0+.6,r+q*sin(w)),70]},26,2,[0,0,-1],s.clad?1.5:.75,flareM,true)}
 if(s.clad)sideP(xr+r+3.4,xf-r-3.4,y0+.4,y0+6,M.clad,{off:1.1,nu:8})
 else sideP(xr+r+3.2,xf-r-3.2,y0+.3,y0+2.6,M.trim,{off:.5,nu:8})
 /* ---- wheels ---- */
 const wheels=[];for(const x of [xr,xf])for(const q of [1,-1])wheels.push([x,r,q*(W+s.flare*.75-4.6),q])
 g.wheels=wheels;g.rimR=r*.79;g.r=r

 /* ---- cabin ---- */
 const isOpen=!!s.open,ne=nn>5?6:4.2
 const ring=q=>{const t=clamp(q),bf=s.van?5:2.2,br=s.hatch?1.6:3
  return {a:mix(cbr,crr,t)-br*4*t*(1-t),b:mix(cbf,crf,t)+bf*4*t*(1-t),w:mix(W*.925,W*cw,t)+1.1*4*t*(1-t),y:mix(cy0,cy1,t)}}
 const arch2=(x,q)=>-ease(q)*1.6*((x-(crr+crf)/2)/((crf-crr)/2+8))**2*(nn>5?.35:1)
 const cab=(X,Z,q)=>{const R=ring(q),x=mix(R.a,R.b,X*.5+.5);return [x,R.y+arch2(x,q),R.w*Z]}
 const sidePt=(X,q)=>cab(X,pow(max(0,1-pow(abs(X),ne)),1/ne),q),frontPt=(Z,q,e)=>cab(e*pow(max(0,1-pow(abs(Z),ne)),1/ne),Z,q)
 const cc=p=>[clamp(p[0],crr+6,crf-6),cy0+2,0]
 if(!isOpen){
  const loop=a=>{const c=cos(a*2*PI),d=sin(a*2*PI);return [sign(c)*pow(abs(c),2/ne),sign(d)*pow(abs(d),2/ne)]}
  g.grid((a,b)=>{const [X,Z]=loop(a);if(b<=.5)return cab(X,Z,b*2)
   const t=(b-.5)*2,k=pow(1-t,.75),R=ring(1),mx=(R.a+R.b)/2,x=mx+(mix(R.a,R.b,X*.5+.5)-mx)*k;return [x,R.y+arch2(x,1)+crown*(1-pow(k,3.2)),R.w*Z*k]},52,20,flat,{wrap:true,out:cc})
  // Glasshouse: patches sit a hair above the shell, each over a dark seal
  const win=(f,a0,a1,q0,q1,nu,o=0)=>{for(const [e,off,m] of [[1,.18,M.trim],[0,.42,M.glass]])g.grid((a,b)=>{const da=e*o,p=f(mix(a0-da,a1+da,a),mix(q0-e*.045,q1+e*.045,b)),n=norm(sub(p,cc(p)));return add(p,n,off)},nu,6,m,{out:cc})}
  const xs=[-.90,...s.pil,.90]
  for(const sd of [1,-1]){const f=(X,q)=>{const p=sidePt(X,q);p[2]*=sd;return p}
   for(let k=0;k<xs.length-1;k++){if(s.van&&k<2&&k>0&&0)continue;win(f,xs[k]+(k?.026:0),xs[k+1]-(k<xs.length-2?.026:0),.14,.90,10,.02)}}
  win((Z,q)=>frontPt(Z,q,1),-.87,.87,.07,.93,14,.02)
  win((Z,q)=>frontPt(Z,q,-1),-.84,.84,s.hatch?.2:.12,.9,14,.02)
  if(s.fin)g.grid((a,b)=>[mix(-70,-6,a),mix(33,mix(46,43,a),b*ease(min(1,a*3+.25))),0],12,3,flat,{normal:()=>[0,0,1]})
  if(['gt','sport'].includes(s.kind)||[4,5,15,16].includes(i))g.grid((a,b)=>{const x=mix(crr+5,crf-3,a),z=mix(-W*cw*.74,W*cw*.74,b),R=ring(1),mx=(R.a+R.b)/2,k=max(abs((x-mx)/((R.b-R.a)/2)),abs(z/R.w));return [x,cy1+arch2(x,1)+crown*(1-pow(k,3.2))+.35,z]},10,8,M.glass,{out:cc})
 }else{
  // Open cockpit: raked screen, seats, wheel and roll hoops
  const scr=(Z,q)=>[mix(17,3,q)-7*Z*Z,mix(31,45,q),Z*mix(W*.86,W*.72,q)]
  g.soft().grid((a,b)=>scr(a*2-1,b),14,5,{...M.glass,a:.42},{normal:()=>norm([.75,.6,0])})
  g.pipe(Array.from({length:13},(_,k)=>scr(k/6-1,1)),.75,flat,6);for(const q of [-1,1])g.tube(scr(q,0),scr(q,1),.8,flat,6)
  for(const q of [-1,1]){g.box(-24,y0+8,q*12-8,20,6,16,M.tan,2.4);g.at(SW.mul(SW.T(-23,y0+12,q*12),SW.RZ(.22)),h=>{h.box(-3,0,-7.5,5,19,15,M.tan,2.2);h.box(-2.6,19,-4.5,4,5,9,M.tan,1.8)});g.pipe([[-31,33,q*12-6],[-31,42,q*12-5],[-31,43.6,q*12],[-31,42,q*12+5],[-31,33,q*12+6]],.9,M.chrome,6)}
  g.box(4,29,-W*.76,7,4,W*1.52,M.trim,1.6);g.at(SW.mul(SW.T(-1,31,-12),SW.RZ(-.35)),h=>h.lathe([0,0,0],[1,0,0],[[0,5.2],[.5,5.8],[1,5.2]],16,M.trim,false))
 }
 // Belt moulding under the glass
 if(!isOpen)for(const q of [1,-1])g.grid((a,b)=>{const X=mix(-.93,.93,a),p=sidePt(X,mix(.055,.105,b));return [p[0],p[1],(p[2]+.55)*q]},18,1,i===4||i===11||i===7?M.chrome:M.trim,{out:cc})

 /* ---- doors, handles, mirrors ---- */
 const seam=mat('#07080d',{r:.95,a:1}),belt=cy0-1,two=s.pil.length>1,dF=min(xf-r-5,cbf-3)
 const bx=k=>mix(ring(.1).a,ring(.1).b,k*.5+.5)
 const door=(a,b)=>line([[b,top(b)-3],[b+.6,mix(y0,belt,.5)],[b-1.5,y0+5],[a+2,y0+5],[a,mix(y0,belt,.5)],[a,top(a)-3]],.42,seam)
 if(s.van){door(bx(.42),dF);line([[bx(-.06)-20,38],[bx(-.06)-20,y0+6],[bx(.42)-1,y0+6]],.42,seam);sideP(xr+r+5,bx(.4),25,25.8,M.steel,{off:.5})}
 else if(two){door(bx(s.pil[1]),dF);door(max(xr+r*.5+6,bx(s.pil[0])-2),bx(s.pil[1])-.6)}
 else door(s.bed?bx(-.86):max(xr+r+4,bx(s.pil[0]??-.4)-2),dF)
 const hy=mix(y0,belt,.77);for(const x of two||s.van?[bx(s.pil[1]??0)+4,bx(s.pil[0])+4]:[s.bed?bx(-.8)+3:max(xr+r+8,bx(s.pil[0]??-.4)+2)]){const h=cast([x+3,hy,70],[0,0,-1]);if(h)for(const q of [1,-1])g.box(x,hy-.6,q*(h.p[2]+.35)-.55,6.4,1.3,1.1,[4,11].includes(i)?M.chrome:flat,.5)}
 const mx=isOpen?12:mix(cbf,crf,.26)-2,mz=isOpen?W*.86:sidePt(.8,.2)[2]
 for(const q of [1,-1]){g.box(mx,cy0+3.2,q>0?mz-1:-mz-3.5,2.2,1.3,4.5,M.trim,.4);g.box(mx-1.6,cy0+3,q>0?mz+.9:-mz-7.3,3.8,(s.bed||s.spare||s.van)?7.5:4.4,6.4,flat,1.5);g.box(mx-1.9,cy0+3.6,q>0?mz+1.5:-mz-6.7,.7,(s.bed||s.spare||s.van)?6:3.2,5.2,M.chrome,.3)}
 // Character line catching the light, and a tucked-in lower door
 if(nn<6)line([[xr+r*.4,mix(y0,top(xr),.80)],[0,mix(y0,top(0),.79)],[xf-r*.4,mix(y0,top(xf),.79)]],.3,{...mat(shade(c.paint,.5),{r:.3,k:PAINT}),arch:true},.12)
 if(c.stripe){const w={...mat('#f8f6ef',{r:.25,k:PAINT}),arch:true},f=k=>x=>mix(y0,top(x),k);sideP(-H+6,H-9,f(.40),f(.52),w,{nu:46,off:.3});sideP(-H+6,H-9,f(.56),f(.59),w,{nu:46,off:.3})}
 if(s.van)sideP(-H+5,H-8,x=>28.5,x=>33.5,{...mat('#fff2d6',{r:.3,k:PAINT}),arch:true},{nu:40,off:.3})

 /* ---- bonnet and boot ---- */
 const hz=W*.66,bz=x=>mix(W*.80,hz,clamp((x-cbf)/(H-cbf)))
 for(const q of [1,-1])topP(cbf+3,H-s.R[0]*.8,(a,b)=>q*(bz(mix(cbf+3,H,a))+b*.42),0,seam,{nu:14,nv:1})
 if(s.scoop){const x=mix(cbf,xf,.55),y=top(x)+1.2;g.box(x-13,y,-9,24,s.scoop>1?4.6:3.4,18,s.scoop>1?M.trim:flat,1.6);g.box(x+10,y+.9,-7.6,1.6,2.1,15.2,M.black,.3)}
 if(s.twin)for(const q of [1,-1])for(const [a,b] of [[cbf+2,H-7],[-H+4,cbr+10]])topP(a,b,q*4,q*12,mat('#15171f',{r:.3,k:PAINT}),{nu:16,nv:3,off:.24})
 if(s.twin)for(const q of [1,-1])g.grid((a,b)=>{const R=ring(1),mx2=(R.a+R.b)/2,x=mix(R.a+2,R.b-1,a),z=q*mix(4,12,b),k=max(abs((x-mx2)/((R.b-R.a)/2)),abs(z/R.w));return [x,cy1+arch2(x,1)+crown*(1-pow(min(1,k),3.2))+.3,z]},8,2,mat('#15171f',{r:.3,k:PAINT}),{out:cc})
 if(s.vents){for(let k=0;k<3;k++)sideP(xf-r-10-k*3.4,xf-r-8.4-k*3.4,x=>mix(y0,top(x),.62),x=>mix(y0,top(x),.80),M.black,{nu:2,slant:2.4,off:.35});for(const q of [1,-1])topP(xf-22,xf-10,q*9,q*17,M.black,{nu:3,nv:2})}
 if(s.intake)patch((a,b)=>{const x=mix(-34,4,a),m=mix(y0+11,top(x)-5,.5);return [x,m+(b-.5)*mix(16,1.5,pow(a,.7)),70]},14,3,[0,0,-1],.4,M.black,true)
 if(s.slats)for(let k=0;k<4;k++)g.box(-56+k*9,top(-56+k*9)+2.6+k*1.6,-17,6.5,1,34,M.trim,.4)
 if(s.num){const q=mat('#f5f3ea',{r:.4});patch((a,b)=>{const w=a*2*PI,k=b*9.4;return [-6+k*cos(w),22+k*sin(w),70]},22,2,[0,0,-1],.34,q,true)
  const dg=['1110111','1111111'];s.num.split('').forEach((ch,j)=>{const n=dg[ch==='0'?0:1],x=-10.4+j*4.9,y=18,w=3.6,h=8,B=(a,b,l,t)=>sideP(x+a,x+a+l,y+b,y+b+t,M.trim,{off:.6,nu:1,nv:1});if(+n[0])B(0,h-1.2,w,1.2);if(+n[1])B(0,h/2,1.2,h/2);if(+n[2])B(w-1.2,h/2,1.2,h/2);if(+n[3])B(0,h/2-.6,w,1.2);if(+n[4])B(0,0,1.2,h/2);if(+n[5])B(w-1.2,0,1.2,h/2);if(+n[6])B(0,0,w,1.2)})}

 /* ---- face ---- */
 const yn=top(H)-3,ym=top(H-10),lo=y0+4.6
 const lampY={slim:[yn-3.6,yn+.8],blade:[yn-1.6,yn+1.4],box:[yn-7,yn+.6],round:[yn-7,yn+1],round2:[yn-5,yn+.6]}[s.hl]
 const grille=(z,a,b,bars=3,m=M.black)=>{nose(-z,z,a,b,m,{nu:14,off:.2});for(let k=1;k<=bars;k++){const y=mix(a,b,k/(bars+1));nose(-z*.97,z*.97,y-.28,y+.28,M.steel,{nu:14,nv:1,off:.5})}}
 if(s.hl==='slim'||s.hl==='blade'){const f=s.hl==='blade'?9:5.5,wz=s.hl==='blade'?.42:.44;corner(1,W*wz,H-xf-r-2,a=>lampY[0]+a*f*.55,a=>lampY[1]+a*f*(s.hl==='blade'?.75:.62),M.lampIn);corner(1,W*(wz+.03),(H-xf-r-2)*.8,a=>lampY[1]-1.5+a*f*.60,a=>lampY[1]-.4+a*f*.62,M.led,.6);corner(1,W*(wz+.06),(H-xf-r)*.35,a=>lampY[0]+.6+a*f*.4,a=>lampY[0]+1.9+a*f*.42,M.led,.6)}
 else if(s.hl==='box'){corner(1,W*.5,9,()=>lampY[0],()=>lampY[1],M.lampIn);corner(1,W*.53,5,()=>lampY[0]+1.2,()=>lampY[1]-1,M.led,.6);corner(1,W*.9,9,()=>lampY[0]+1.2,()=>lampY[1]-1,M.amber,.62,4)}
 else{const R=s.hl==='round'?4.4:3.3,zs=i===14?[W*.80,W*.56]:[W*.68],y=yn-(s.hl==='round'?3.4:2)
  for(const z of zs)for(const q of [1,-1]){const h=cast([H+30,y,z],[-1,0,0]);if(!h)continue;const x=h.p[0]-.6;g.lathe([x-2,y,q*z],[x+2,y,q*z],[[0,R+1.1],[3.2,R+1],[3.6,R+.2]],20,M.chrome,false);g.lathe([x-1,y,q*z],[x+2.2,y,q*z],[[0,R],[2.2,R*.95],[3.1,R*.4],[3.2,0]],18,M.led,false)}}
 const G2={low:()=>{nose(-W*.62,W*.62,lo,lo+6.2,M.black,{nu:16});nose(-W*.34,W*.34,yn-3,yn-1.2,M.black,{nv:1})},mid:()=>{grille(W*.42,yn-4.6,yn-.4,2);nose(-W*.6,W*.6,lo,lo+5,M.black,{nu:16})},wide:()=>{grille(W*.44,yn-6.4,yn+.2,3);nose(-W*.6,W*.6,lo,lo+4,M.black,{nu:16})},
  tall:()=>{grille(W*.46,yn-9.5,yn+.4,4);nose(-W*.7,W*.7,lo-1,lo+4,M.clad,{nu:16,off:.8})},oval:()=>{const f=a=>sqrt(max(0,1-(a*2-1)**2));nose(-W*.44,W*.44,a=>lo+6-5*f(a),a=>lo+6+5.4*f(a),M.black,{nu:18});for(let k=-2;k<3;k++)nose(k*4.4-.3,k*4.4+.3,lo+2.6,lo+9.4,M.chrome,{nu:1,off:.5})},
  slots:()=>{for(let k=-3;k<4;k++)nose(k*4.3-1.3,k*4.3+1.3,yn-8,yn,M.black,{nu:2,off:.35})},full:()=>{grille(W*.82,yn-6,yn+.8,4)},split:()=>{for(const q of [1,-1])nose(q*W*.24,q*W*.72,lo-.4,lo+5.4,M.black,{nu:8,off:.35});nose(-W*.2,W*.2,lo,lo+2.4,M.black,{nu:6})}}
 G2[s.gr]()
 if(i===14){g.box(H-3.4,y0+5,-W*.93,4.6,4,W*1.86,M.chrome,1.4);g.box(-H-1.2,y0+8,-W*.93,4.2,4,W*1.86,M.chrome,1.4)}
 if(s.clad){g.box(H-6,y0+.6,-W*.8,6.6,6,W*1.6,M.clad,2);g.box(-H-.6,y0+3,-W*.84,6,5.4,W*1.68,M.clad,2);g.box(H-2.4,y0,-W*.38,3.6,2.6,W*.76,M.steel,.8)}
 {const h=cast([H+30,lo+3,0],[-1,0,0]);if(h&&s.gr!=='oval'&&s.gr!=='split')g.box(h.p[0]-.2,lo+1.2,-6.6,1.1,4,13.2,M.plate,.3)}
 if(s.split){g.grid((a,b)=>{const z=mix(-W*.96,W*.96,a),e=H-6-bow[0]*(z/W)**2;return [mix(e-16,e+7.5,b),y0-1.1,z]},16,1,M.trim,{normal:()=>[0,1,0]});for(const q of [1,-1])g.box(xr+r+4,y0-1.2,q>0?W*.9:-W*.9-4.6,xf-xr-2*r-8,1.6,4.6,M.trim,.4)}

 /* ---- tail ---- */
 const yt=top(-H)-2.5
 if(s.bed||s.van||s.spare){const h=s.van?11:9;corner(-1,W*.80,3,()=>yt-h-1,()=>yt-1,M.red,.4,5);corner(-1,W*.80,3,()=>yt-h-1+h*.36,()=>yt-h-1+h*.55,M.lens,.55,5)}
 else{corner(-1,W*.34,9,a=>yt-5.4+a*1.2,a=>yt-.6+a*.8,M.dred,.35);corner(-1,W*.36,8,a=>yt-2.6+a*1,a=>yt-1.1+a*.9,M.red,.6);if([4,5,11,15,16,17].includes(i))nose(-W*.4,W*.4,yt-2.6,yt-1.1,M.red,{back:1,nv:1,off:.6})}
 nose(-W*.62,W*.62,y0+5.5,y0+10,M.trim,{back:1,nu:14});g.box(-H-.2,yt-(s.bed?14:12.5),-6.8,1.2,4.2,13.6,M.plate,.3)
 for(const q of i===8||s.bed?[1]:[1,-1])for(const o of s.flare>2?[0,4.6]:[0])g.lathe([-H+4,y0+3.2,q*(W*.52-o)],[-H-1.6,y0+3.2,q*(W*.52-o)],[[0,1.7],[5.4,1.8],[5.6,1.4],[2,1.2]],12,M.chrome,false)
 if(s.duck||[2,14].includes(i))g.grid((a,b)=>{const z=mix(-W*.86,W*.86,a);return [-H+3-b*4.5+2*(z/W)**2,top(-H+6)-.5+b*b*4,z]},14,3,flat,{normal:(p,n)=>n[1]<0?n.map(v=>-v):n})
 if(s.wing||c.power>=3&&!s.bed){
  const roof=s.hatch,x=roof?crr-6:-H+9,y=roof?cy1+4.5:max(top(-H+9)+(s.wing?14:10),cy0+9),hw=roof?W*.74:W*.96
  g.grid((a,b)=>{const w=b*2*PI,z=mix(-hw,hw,a);return [x+cos(w)*5.6,y+sin(w)*1+(cos(w)<0?1.4:0),z]},8,12,s.wing===2?M.trim:flat,{out:p=>[x,y+.4,p[2]]})
  for(const q of [1,-1]){g.box(x-(roof?5.5:7),y-(roof?1.6:3.4),q*hw-.5,roof?11:14,roof?3.6:7,1,M.trim,.4);if(!roof)g.box(x-2.4,top(x)-1,q*W*.5-.6,4.8,y-top(x)+1,1.2,M.trim,.4);else g.box(x-2,y-4.6,q*W*.4-.6,7,5,1.2,M.trim,.4)}
 }
 /* ---- working kit ---- */
 if(s.rails)for(const q of [1,-1]){const z=q*W*cw*.88;g.pipe([[crr+1,cy1+.4,z],[crr+5,cy1+3.6,z],[crf-7,cy1+3.6,z],[crf-2,cy1+.6,z]],.75,i===3?M.trim:M.chrome,7)}
 if(s.rack){for(const q of [1,-1])g.pipe([[crr+3,cy1+5.4,q*W*.76],[crf-2,cy1+5.4,q*W*.76]],1,M.trim,7);for(let k=0;k<6;k++){const x=mix(crr+3,crf-2,k/5);g.tube([x,cy1+5.4,-W*.76],[x,cy1+5.4,W*.76],.8,M.trim,6)}g.box(crr+8,cy1+6,-15,26,8,22,mat('#c8683a',{r:.7}),1.2)
  for(const q of [-18,-6,6,18]){g.lathe([crf-1,cy1+5.5,q],[crf+2.4,cy1+5.5,q],[[0,3.4],[3,3.6],[3.4,3]],14,M.trim,false);g.lathe([crf+1,cy1+5.5,q],[crf+2.2,cy1+5.5,q],[[0,3],[1.1,3],[1.2,0]],14,M.led,false)}}
 if(s.bar&&s.bed){for(const q of [1,-1])g.pipe([[-38,44,q*W*.78],[-42,71,q*W*.66]],1.6,M.trim,8);g.tube([-42,71,-W*.66],[-42,71,W*.66],1.6,M.trim,8);for(const q of [-14,14]){g.lathe([-42,73,q],[-37.6,73,q],[[0,3],[4,3.4],[4.4,3]],14,M.trim);g.lathe([-38.4,73,q],[-37.2,73,q],[[0,2.8],[1.1,2.8],[1.2,0]],14,M.led,false)}}
 if(s.bed)for(let k=-5;k<6;k++)g.box(s.bed[0]+1,y0+12.4,k*W*.155-1.2,s.bed[1]-s.bed[0]-2,1.1,2.4,M.bed,.4)
 if(s.bar)g.pipe([[H-1,y0+3,-14],[H+3.4,y0+5,-14],[H+3.4,y0+20,-12],[H+3.4,y0+20,12],[H+3.4,y0+5,14],[H-1,y0+3,14]],1.2,M.trim,7)
 if(s.spare)g.at(SW.mul(SW.T(-H-4.6,34,4),SW.RY(-PI/2)),h=>wheel(h,14.5,9,2))
 if(s.lamps){for(const q of [-13,-4.5,4.5,13]){const y=ym-.6,x=H-4;g.lathe([x-2,y,q],[x+3,y,q],[[0,3.4],[4.4,3.9],[5,3.4]],16,M.trim);g.lathe([x+2.4,y,q],[x+3.4,y,q],[[0,3.2],[.9,3.2],[1,0]],16,M.led,false)};for(const x of [xr,xf])for(const q of [1,-1])g.box(x-r-5,3,q>0?W-9:-W+1,1,9,8,mat('#e8402f',{r:.8}),.3)}
 g.blob(-H-9,-W-7,L+18,2*W+14,.86);g.blob(-H+4,-W+1,L-8,2*W-2,.9,.38)
 g.info={L,W,H:cy1+crown,r,ax:s.ax,y0,front:H,lampY:yn,bed:s.bed}
 return g
}
Object.assign(SW,{carGeo:build,carWheel:wheel,carSpec:spec})
})()
