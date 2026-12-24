/* Shiftworks 3D: a small self-contained WebGL2 renderer. No dependencies, no build step.
   World units: 36.5 = 1 metre. x runs along the window wall, z along the sign wall, y is up. */
'use strict';
var SW=window.SW=window.SW||{};
(()=>{
const {sin,cos,PI,abs,min,max,sqrt,floor,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>min(b,max(a,x)),ease=t=>{t=clamp(t);return t*t*(3-2*t)}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}
// Column-major 4x4 matrices
const ident=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1]
const RY=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],RX=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],RZ=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1]
const basis=(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1]
const pt=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]]
const vec=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const shade=(h,k)=>'#'+hex(h).map(v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255)).toString(16).padStart(2,'0')).join('')
const PAINT=1,GLASS=.5,ADD=.25
// Material: colour, roughness, metalness, emission, kind, texture layer, texture scale, alpha
const mat=(c,o={})=>({c:hex(c),r:.7,m:0,e:0,k:0,t:0,s:100,a:1,arch:false,...o})

class Geo{
 constructor(){this.f=[];this.q=[];this.i=[];this.n=0;this.m=ident();this.blend=null;this.bone=0}
 soft(){return this.blend||(this.blend=Object.assign(new Geo,{m:this.m}))}
 at(m,fn){const old=this.m;this.m=mul(old,m);if(this.blend)this.blend.m=this.m;fn(this);this.m=old;if(this.blend)this.blend.m=old;return this}
 vert(p,n,uv,M){
  const P=pt(this.m,p),N=norm(vec(this.m,n))
  this.f.push(P[0],P[1],P[2],N[0],N[1],N[2])
  if(M.arch)this.f.push(p[0],p[1],-1,p[2]);else this.f.push(uv[0],uv[1],M.t,this.bone)
  this.q.push(M.c[0],M.c[1],M.c[2],M.a*255,M.r*255,M.m*255,M.e*255,M.k*255)
  return this.n++
 }
 quad(a,b,c,d,M,uv){
  const n=norm(cross(sub(b,a),sub(d,a)))
  const s=M.s,U=uv||(abs(n[1])>.7?p=>[p[0]/s,p[2]/s]:abs(n[0])>abs(n[2])?p=>[p[2]/s,-p[1]/s]:p=>[p[0]/s,-p[1]/s])
  const k=[a,b,c,d].map((p,i)=>this.vert(p,n,uv?uv[i]:U(p),M));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])
 }
 // Parametric surface. `out` is a point (or function) the surface should face away from.
 grid(fn,nu,nv,M,o={}){
  const P=[],W=nu+1
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(fn(i/nu,j/nv))
  const at=(i,j)=>P[j*W+i],N=[]
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const i0=o.wrap&&i===0?nu-1:max(0,i-1),i1=o.wrap&&i===nu?1:min(nu,i+1),j0=max(0,j-1),j1=min(nv,j+1)
   let du=sub(at(i1,j),at(i0,j)),dv=sub(at(i,j1),at(i,j0))
   if(hypot(...du)<1e-4)du=sub(at(i1,j?j-1:1),at(i0,j?j-1:1))
   let n=norm(cross(du,dv));const p=at(i,j)
   if(o.normal)n=o.normal(p,n)
   else if(o.out){const c=typeof o.out==='function'?o.out(p):o.out;if(dot(n,sub(p,c))<0)n=n.map(x=>-x)}
   N.push(n)
  }
  const s=M.s,first=this.n
  P.forEach((p,k)=>this.vert(p,N[k],o.uv?o.uv((k%W)/nu,floor(k/W)/nv,p):[p[0]/s,p[2]/s],M))
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=first+j*W+i;this.i.push(a,a+1,a+W+1,a,a+W+1,a+W)}
  return {P,N,nu,nv}
 }
 // Box with bevelled, softly shaded edges
 box(x,y,z,l,h,d,M,b=.8){
  b=min(b,l/2.01,h/2.01,d/2.01)
  const s=M.s,id={},lo=[x,y,z],sz=[l,h,d]
  for(let c=0;c<8;c++)for(let ax=0;ax<3;ax++){
   const g=[c&1,c>>1&1,c>>2&1],p=[0,1,2].map(k=>lo[k]+(k===ax?(g[k]?sz[k]:0):(g[k]?sz[k]-b:b))),n=[0,0,0];n[ax]=g[ax]?1:-1
   id[c*3+ax]=this.vert(p,n,ax===1?[p[0]/s,p[2]/s]:ax===0?[p[2]/s,-p[1]/s]:[p[0]/s,-p[1]/s],M)
  }
  const Q=(a,b,c,d)=>this.i.push(a,b,c,a,c,d)
  for(let ax=0;ax<3;ax++){
   const u=1<<(ax+1)%3,v=1<<(ax+2)%3
   for(const g of [0,1<<ax])Q(id[g*3+ax],id[(g|u)*3+ax],id[(g|u|v)*3+ax],id[(g|v)*3+ax])
   const a1=(ax+1)%3,a2=(ax+2)%3
   for(const g of [0,u,v,u|v])Q(id[g*3+a1],id[(g|1<<ax)*3+a1],id[(g|1<<ax)*3+a2],id[g*3+a2])
  }
  for(let c=0;c<8;c++)this.i.push(id[c*3],id[c*3+1],id[c*3+2])
  return this
 }
 // Surface of revolution between two points; profile = [[distance along axis, radius], ...]
 lathe(a,b,prof,seg,M,caps=true){
  const d=norm(sub(b,a)),u=norm(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u)
  const P=(t,r,k)=>{const w=2*PI*k;return [0,1,2].map(i=>a[i]+d[i]*t+r*(u[i]*cos(w)+v[i]*sin(w)))}
  for(let j=0;j<prof.length-1;j++){
   const [t0,r0]=prof[j],[t1,r1]=prof[j+1],sl=norm([r0-r1,t1-t0,0])
   const first=this.n
   for(let k=0;k<=seg;k++){
    const w=2*PI*k/seg,rad=[0,1,2].map(i=>u[i]*cos(w)+v[i]*sin(w)),n=[0,1,2].map(i=>rad[i]*sl[1]+d[i]*sl[0])
    this.vert(P(t0,r0,k/seg),n,[k/seg*4,t0/M.s],M);this.vert(P(t1,r1,k/seg),n,[k/seg*4,t1/M.s],M)
   }
   for(let k=0;k<seg;k++){const f=first+k*2;this.i.push(f,f+1,f+3,f,f+3,f+2)}
  }
  if(caps)for(const e of [0,prof.length-1]){
   const [t,r]=prof[e];if(r<.01)continue
   const n=d.map(x=>e?x:-x),c=this.vert(P(t,0,0),n,[0,0],M),f=this.n
   for(let k=0;k<=seg;k++){const p=P(t,r,k/seg);this.vert(p,n,[p[0]/M.s,p[2]/M.s],M)}
   for(let k=0;k<seg;k++)this.i.push(c,f+k,f+k+1)
  }
  return this
 }
 tube(a,b,r,M,seg=8,r2=r){return this.lathe(a,b,[[0,r],[hypot(...sub(b,a)),r2]],seg,M)}
 pipe(points,r,M,seg=6){for(let i=0;i<points.length-1;i++)this.tube(points[i],points[i+1],r,M,seg);return this}
 ball(c,r,M,nu=12,nv=8){const R=Array.isArray(r)?r:[r,r,r];this.grid((a,b)=>[c[0]+R[0]*sin(b*PI)*cos(a*2*PI),c[1]+R[1]*cos(b*PI),c[2]+R[2]*sin(b*PI)*sin(a*2*PI)],nu,nv,M,{normal:p=>norm([0,1,2].map(i=>(p[i]-c[i])/(R[i]*R[i])))});return this}
 // Flat soft contact shadow on the floor
 blob(x,z,l,d,a=.6,y=.35){const M=mat('#05060d',{t:SW.L.blob,a,r:1}),g=this.soft();g.quad([x,y,z],[x,y,z+d],[x+l,y,z+d],[x+l,y,z],M,[[0,0],[0,1],[1,1],[1,0]]);return this}
 glow(p,ax,ay,c,a=.5){const M=mat(c,{t:SW.L.halo,a,e:1,k:ADD}),g=this.soft();g.quad([0,1,2].map(i=>p[i]-ax[i]-ay[i]),[0,1,2].map(i=>p[i]+ax[i]-ay[i]),[0,1,2].map(i=>p[i]+ax[i]+ay[i]),[0,1,2].map(i=>p[i]-ax[i]+ay[i]),M,[[0,1],[1,1],[1,0],[0,0]]);return this}
}

/* ---------- Painted textures (drawn once at start) ---------- */
const names='white concrete brick planks grain rug city sign marks plate cloth hazard posters panels shutter blob halo beam'.split(' ')
SW.L=Object.fromEntries(names.map((n,i)=>[n,i]))
const SIZE=512
function paintTextures(){
 let seed=7
 const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const x=seed/2147483647;return b===undefined?x*a:a+x*(b-a)}
 const draw={
  white(c){c.fillStyle='#fff';c.fillRect(0,0,512,512)},
  // Polished, slightly stained workshop slab
  concrete(c){
   c.fillStyle='#d2d2d2';c.fillRect(0,0,512,512)
   for(let i=0;i<260;i++){const x=rnd(512),y=rnd(512),r=rnd(18,95),v=rnd()<.5?'255,255,255':'60,62,72'
    for(const [dx,dy] of [[0,0],[512,0],[-512,0],[0,512],[0,-512]]){const g=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);g.addColorStop(0,`rgba(${v},.075)`);g.addColorStop(1,`rgba(${v},0)`);c.fillStyle=g;c.fillRect(0,0,512,512)}}
   for(let i=0;i<5200;i++){c.fillStyle=`rgba(${rnd()<.5?'255,255,255':'20,22,32'},${rnd(.05,.24)})`;c.fillRect(rnd(512),rnd(512),rnd(1,2.6),rnd(1,2.6))}
   c.lineWidth=1.1
   for(let i=0;i<7;i++){c.strokeStyle='rgba(28,30,42,.38)';c.beginPath();let x=rnd(80,430),y=rnd(80,430),a=rnd(6.28);c.moveTo(x,y);for(let k=0;k<9;k++){a+=rnd(-.7,.7);x+=cos(a)*11;y+=sin(a)*11;c.lineTo(x,y)}c.stroke()}
   for(let i=0;i<9;i++){c.strokeStyle=`rgba(255,255,255,${rnd(.05,.12)})`;c.lineWidth=rnd(1,4);c.beginPath();c.arc(rnd(512),rnd(512),rnd(30,120),rnd(6),rnd(6,8));c.stroke()}
   c.strokeStyle='rgba(18,20,30,.62)';c.lineWidth=3.4;c.strokeRect(0,0,512,512);c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=1.2;c.strokeRect(2.6,2.6,507,507)
  },
  brick(c){
   c.fillStyle='#77727a';c.fillRect(0,0,512,512)
   for(let r=0;r<16;r++)for(let k=-1;k<8;k++){
    const x=k*64+(r%2)*32,y=r*32,v=rnd(168,236),q=rnd(-9,9)
    c.fillStyle=`rgb(${v+q},${v},${v-q})`;c.fillRect(x+2.5,y+2.5,59,27)
    c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+2.5,y+2.5,59,2.4)
    c.fillStyle='rgba(15,12,25,.34)';c.fillRect(x+2.5,y+26,59,3.5);c.fillRect(x+58.5,y+4,3,25)
    for(let j=0;j<12;j++){c.fillStyle=`rgba(${rnd()<.5?'255,255,255':'20,15,30'},.13)`;c.fillRect(x+rnd(4,56),y+rnd(4,24),rnd(1,6),rnd(1,3))}
   }
  },
  planks(c){
   for(let r=0;r<8;r++){
    let x=-rnd(160);while(x<512){const w=rnd(190,300),y=r*64,b=rnd(.80,1.08)
     c.save();c.beginPath();c.rect(x,y,w,64);c.clip();c.fillStyle=`rgb(${190*b},${132*b},${90*b})`;c.fillRect(x,y,w,64)
     for(let j=0;j<26;j++){c.strokeStyle=`rgba(${rnd()<.6?'70,36,18':'255,214,160'},${rnd(.06,.22)})`;c.lineWidth=rnd(.7,2.4);const g=y+rnd(64);c.beginPath();c.moveTo(x,g);c.bezierCurveTo(x+w*.3,g+rnd(-6,6),x+w*.6,g+rnd(-6,6),x+w,g+rnd(-3,3));c.stroke()}
     if(rnd()<.35){const kx=x+rnd(40,w-40),ky=y+rnd(18,46);for(let q=5;q>0;q--){c.strokeStyle='rgba(70,34,16,.3)';c.lineWidth=1.3;c.beginPath();c.ellipse(kx,ky,q*3.4,q*1.7,0,0,7);c.stroke()}}
     c.fillStyle='rgba(255,232,196,.24)';c.fillRect(x,y,w,2);c.fillStyle='rgba(28,12,6,.62)';c.fillRect(x,y+61.5,w,2.5);c.fillRect(x+w-2.5,y,2.5,64);c.restore();x+=w}
   }
  },
  grain(c){c.fillStyle='#e8e2dc';c.fillRect(0,0,512,512);for(let i=0;i<340;i++){c.strokeStyle=`rgba(${rnd()<.65?'60,30,18':'255,255,255'},${rnd(.05,.24)})`;c.lineWidth=rnd(.6,3);const y=rnd(512);c.beginPath();c.moveTo(0,y);c.bezierCurveTo(170,y+rnd(-14,14),340,y+rnd(-14,14),512,y);c.stroke()}},
  rug(c){
   c.fillStyle='#1f5568';c.fillRect(0,0,512,512);c.strokeStyle='#e9b46c';c.lineWidth=16;c.strokeRect(20,20,472,472);c.lineWidth=4;c.strokeRect(46,46,420,420)
   for(let y=0;y<5;y++)for(let x=0;x<5;x++){const X=88+x*84,Y=88+y*84;c.fillStyle=(x+y)%2?'#2f7f8b':'#d9784e';c.beginPath();c.moveTo(X,Y-34);c.lineTo(X+34,Y);c.lineTo(X,Y+34);c.lineTo(X-34,Y);c.fill();c.fillStyle='#f3d9a4';c.beginPath();c.moveTo(X,Y-13);c.lineTo(X+13,Y);c.lineTo(X,Y+13);c.lineTo(X-13,Y);c.fill()}
   for(let i=0;i<256;i++){c.fillStyle=`rgba(0,0,0,${i%2?.13:.03})`;c.fillRect(0,i*2,512,1.2)}
  },
  // Lakefront sunset seen through the windows
  city(c){
   const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#4a3a78');g.addColorStop(.42,'#c0628a');g.addColorStop(.7,'#ff9a62');g.addColorStop(1,'#ffd596');c.fillStyle=g;c.fillRect(0,0,512,512)
   const s=c.createRadialGradient(355,235,8,355,235,190);s.addColorStop(0,'rgba(255,250,215,1)');s.addColorStop(.2,'rgba(255,236,170,.95)');s.addColorStop(.23,'rgba(255,205,130,.5)');s.addColorStop(1,'rgba(255,170,110,0)');c.fillStyle=s;c.fillRect(0,0,512,512)
   for(let i=0;i<9;i++){c.fillStyle=`rgba(255,214,190,${rnd(.12,.3)})`;const x=rnd(512),y=rnd(70,230);c.beginPath();c.ellipse(x,y,rnd(50,120),rnd(3,8),0,0,7);c.fill()}
   for(const [col,base,vary,win] of [['#a45b78',150,150,.12],['#5a3b66',90,170,.36],['#2c2447',40,130,.6]]){let x=-10;while(x<512){const w=rnd(24,54),h=base+rnd(vary);c.fillStyle=col;c.fillRect(x,512-h,w,h);if(rnd()<.4)c.fillRect(x+w*.3,500-h,w*.4,14);if(rnd()<.3)c.fillRect(x+w/2,475-h,2,40)
    for(let wy=512-h+9;wy<506;wy+=11)for(let wx=x+5;wx<x+w-5;wx+=8)if(rnd()<win){c.fillStyle=rnd()<.8?'#ffd48c':'#9fd8ff';c.fillRect(wx,wy,3.6,5)}x+=w+rnd(0,3)}}
   c.fillStyle='#231d3c';c.fillRect(120,150,46,362);c.fillRect(127,120,32,40);c.fillRect(134,58,3,70);c.fillRect(148,66,3,60)
   for(let y=164;y<506;y+=11)for(let x=124;x<162;x+=8)if(rnd()<.55){c.fillStyle='#ffd48c';c.fillRect(x,y,3.6,5)}
  },
  sign(c){c.clearRect(0,0,512,512);c.fillStyle='#fff';c.font='italic 900 78px system-ui,Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText('SHIFTWORKS').width;c.save();c.translate(256,66);c.scale(min(1,480/w),1);c.fillText('SHIFTWORKS',0,0);c.restore()
   c.font='800 36px system-ui,Arial,sans-serif';c.fillText('SERVICE  •  TUNING  •  RACE',256,180,490);c.font='900 60px system-ui,Arial,sans-serif';c.fillText('EST. CHICAGO',256,300,480)},
  marks(c){c.clearRect(0,0,512,512);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 78px system-ui,Arial,sans-serif'
   'P01 P02 P03 B01 B02 B03 G01 G02 G03 G04'.split(' ').forEach((t,i)=>c.fillText(t,(i%3)*170+85,floor(i/3)*128+64,160))
   c.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){c.globalAlpha=rnd(.2,.8);c.fillRect(rnd(512),rnd(512),rnd(1,5),rnd(1,3))}},
  plate(c){c.fillStyle='#b9bcc4';c.fillRect(0,0,512,512);for(let y=0;y<16;y++)for(let x=0;x<16;x++){c.save();c.translate(x*32+16,y*32+16);c.rotate((x+y)%2?.78:-.78);c.fillStyle='rgba(20,22,32,.5)';c.beginPath();c.ellipse(1.4,1.8,11,3.8,0,0,7);c.fill();c.fillStyle='#f6f7fb';c.beginPath();c.ellipse(0,0,10.5,3,0,0,7);c.fill();c.restore()}},
  cloth(c){c.fillStyle='#ebebeb';c.fillRect(0,0,512,512);for(let y=0;y<128;y++)for(let x=0;x<128;x++){c.fillStyle=`rgba(0,0,0,${((x+y)%2)*.09+rnd(.06)})`;c.fillRect(x*4,y*4,4,4)}},
  hazard(c){c.fillStyle='#f7b432';c.fillRect(0,0,512,512);c.fillStyle='#1b1c26';for(let i=-4;i<8;i++){c.beginPath();c.moveTo(i*128,512);c.lineTo(i*128+64,512);c.lineTo(i*128+576,0);c.lineTo(i*128+512,0);c.fill()}},
  // Three framed prints (left, middle, right columns)
  posters(c){
   const P=[['#f3ead6','#d8533c'],['#123b4a','#ffb14e'],['#2a2145','#ff6f91']]
   P.forEach(([bg,fg],i)=>{const x=i*170;c.save();c.beginPath();c.rect(x,0,170,512);c.clip();c.fillStyle=bg;c.fillRect(x,0,170,512);c.fillStyle=fg
    if(i===0){c.beginPath();c.arc(x+85,190,64,0,7);c.fill();c.fillStyle='#24304a';c.beginPath();c.moveTo(x+12,262);c.quadraticCurveTo(x+22,226,x+56,224);c.quadraticCurveTo(x+76,194,x+112,198);c.lineTo(x+136,226);c.quadraticCurveTo(x+160,232,x+160,262);c.fill();c.fillStyle=bg;for(const q of [44,130]){c.beginPath();c.arc(x+q,262,17,0,7);c.fill()}c.fillStyle='#24304a';for(const q of [44,130]){c.beginPath();c.arc(x+q,262,12,0,7);c.fill()}}
    if(i===1){for(let k=0;k<6;k++){c.fillStyle=k%2?'#e8643c':fg;c.fillRect(x+12+k*25,330-k*34,20,60+k*34)}c.fillStyle='#fff1d0';c.beginPath();c.arc(x+116,96,30,0,7);c.fill()}
    if(i===2){c.lineWidth=13;c.strokeStyle=fg;c.beginPath();c.arc(x+85,210,56,2.4,7);c.stroke();c.strokeStyle='#ffd27a';c.lineWidth=7;c.beginPath();c.moveTo(x+85,210);c.lineTo(x+120,170);c.stroke()}
    c.fillStyle=i?'#fff':'#24304a';c.textAlign='center';c.font='900 30px system-ui,Arial,sans-serif';c.fillText(['LAKE SHORE','THE LOOP','REDLINE'][i],x+85,440,150);c.font='700 16px system-ui,Arial,sans-serif';c.fillText(['GRAND TOURING','NIGHT SPRINTS','9000 RPM CLUB'][i],x+85,470,150);c.restore()})},
  // Appliance fronts: drinks (left half), arcade screen (top right), diagnostics (bottom right)
  panels(c){
   c.fillStyle='#0d1a2a';c.fillRect(0,0,512,512);const cans=['#ff6a4d','#ffc34a','#48d3b5','#6fa3ff','#ef5b9c']
   for(let r=0;r<6;r++){for(let k=0;k<5;k++){const x=14+k*47,y=16+r*80;c.fillStyle=cans[(k+r*2)%5];c.fillRect(x,y,34,54);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x+5,y+3,5,48);c.fillStyle='rgba(255,255,255,.85)';c.fillRect(x+2,y+20,30,10)}c.fillStyle='#c4d7e8';c.fillRect(6,72+r*80,242,6)}
   c.fillStyle='#1a1552';c.fillRect(256,0,256,256);c.fillStyle='#ff5ca8';c.beginPath();c.arc(384,96,52,0,7);c.fill();c.fillStyle='#1a1552';for(let i=0;i<5;i++)c.fillRect(320,100+i*11,130,4);c.strokeStyle='#43e8ff';c.lineWidth=3;for(let i=-6;i<7;i++){c.beginPath();c.moveTo(384+i*12,150);c.lineTo(384+i*46,256);c.stroke()}for(let i=0;i<5;i++){c.beginPath();c.moveTo(256,152+i*i*5);c.lineTo(512,152+i*i*5);c.stroke()}
   c.fillStyle='#071f2a';c.fillRect(256,256,256,256);c.strokeStyle='#4ff0cf';c.lineWidth=5;c.beginPath();for(let x=0;x<230;x+=4)c.lineTo(268+x,330-sin(x/16)*26-(x%64<8?28:0));c.stroke();cans.forEach((q,i)=>{c.fillStyle=q;c.fillRect(272+i*44,490-28*(1+(i*3)%4),30,28*(1+(i*3)%4))})},
  shutter(c){for(let i=0;i<16;i++){const g=c.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#fff');g.addColorStop(.5,'#c9ccd4');g.addColorStop(.88,'#8c90a0');g.addColorStop(1,'#3c3f4e');c.fillStyle=g;c.fillRect(0,i*32,512,32)}},
  blob(c){const d=c.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const f=v=>ease(min(v,511-v)/150),k=(y*512+x)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*f(x)*f(y)}c.putImageData(d,0,0)},
  halo(c){const d=c.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const r=clamp(1-hypot(x-255.5,y-255.5)/255),k=(y*512+x)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*r*r*r}c.putImageData(d,0,0)},
  beam(c){const d=c.createImageData(512,512);for(let y=0;y<512;y++)for(let x=0;x<512;x++){const k=(y*512+x)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*ease(min(x,511-x)/110)*(1-y/511)*(1-y/511)*ease(y/30)}c.putImageData(d,0,0)}
 }
 return names.map(n=>{const e=document.createElement('canvas');e.width=e.height=SIZE;const c=e.getContext('2d');draw[n](c);return e})
}
let painted

/* ---------- Shaders ---------- */
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 t;layout(location=3)in vec4 c;layout(location=4)in vec4 m;
uniform mat4 uVP,uModel,uSunM,uTopM,uBone[20];uniform bool uSkin;uniform float uMirror;
out vec3 P,N;out vec4 X,C,M;out vec3 A,B;invariant gl_Position;
void main(){
 mat4 w=uModel;if(uSkin)w=w*uBone[int(t.w+.5)];
 vec4 q=w*vec4(p,1.);P=q.xyz;N=mat3(w)*n;X=t;C=c;M=m;
 A=(uSunM*q).xyz*.5+.5;B=(uTopM*q).xyz*.5+.5;
 q.y*=uMirror;gl_Position=uVP*q;
}`
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;precision highp sampler2DShadow;
in vec3 P,N;in vec4 X,C,M;in vec3 A,B;out vec4 O;
uniform sampler2DArray uTex;uniform sampler2DShadow uSunS,uTopS;
uniform vec3 uView,uEye,uSun,uSunC,uAccent,uSkyC;uniform vec4 uArch;uniform float uPersp,uMirror,uShadows,uFade,uRefl,uStudio;
uniform vec4 uLP[8];uniform vec3 uLC[8];uniform float uTint;
// What shiny surfaces see: ceiling tubes, the sunset windows, then the dark floor
vec3 env(vec3 r,float g){
 float h=smoothstep(-.10-g*.7,.10+g*.7,r.y);
 vec3 c=mix(vec3(.030,.033,.048),mix(vec3(.17,.20,.29),vec3(.055,.065,.11),smoothstep(0.,.9,r.y)),h);
 float up=max(r.y,.05);vec2 q=r.xz/up;float w=.05+g*.75;
 float bar=abs(fract(q.y*.62+.32)-.5)/.62,tube=smoothstep(.17+w,.17-w,bar)*smoothstep(2.6,1.7,abs(q.x+.2))*smoothstep(.12,.3,r.y);
 c+=vec3(1.,1.04,1.12)*tube*(2.3/(1.+g*9.));
 float win=smoothstep(-.12,.35,-r.z)*smoothstep(.02,.14,r.y)*smoothstep(.62+g*.3,.42-g*.2,r.y);
 float mull=mix(smoothstep(.03,.07,abs(fract(r.x*2.3)-.5)),1.,min(1.,g*3.));
 c+=uSkyC*win*mull*(1.15/(1.+g*3.));
 c+=vec3(.9,.95,1.05)*uStudio*smoothstep(.25,.6,r.y)*smoothstep(.1,.5,r.z)*.5;
 return c;
}
float sunAt(){
 if(uShadows<.5)return .55;
 if(any(lessThan(A,vec3(.001)))||any(greaterThan(A,vec3(.999))))return 0.;
 float s=0.;vec2 e=vec2(1.1/2048.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSunS,vec3(A.xy+vec2(i,j)*e,A.z-.0016));
 return s/9.;
}
float topAt(){
 if(uShadows<.5)return 1.;
 if(any(lessThan(B,vec3(.001)))||any(greaterThan(B,vec3(.999))))return 1.;
 float s=0.;const vec2 k[12]=vec2[](vec2(-.33,-.84),vec2(.46,-.69),vec2(.96,-.19),vec2(-.70,-.40),vec2(.19,-.21),vec2(-.20,.17),vec2(.52,.35),vec2(-.92,.18),vec2(-.52,.62),vec2(.07,.89),vec2(.79,.70),vec2(-.05,.45));
 for(int i=0;i<12;i++)s+=texture(uTopS,vec3(B.xy+k[i]*vec2(.0052),B.z-.006));
 return s/12.;
}
void main(){
 if(uFade<1.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>uFade)discard;
 vec4 tx=vec4(1.);
 if(X.z<-.5){ // painted bodywork: open the wheel arches
  if(abs(X.w)>uArch.w){vec2 a=X.xy-vec2(uArch.x,uArch.z),b=X.xy-vec2(uArch.y,uArch.z);float R=uArch.z+1.8;if(min(dot(a,a),dot(b,b))<R*R)discard;}
 }else if(X.z>.5)tx=texture(uTex,vec3(X.xy,floor(X.z+.5)));
 vec3 base=pow(C.rgb,vec3(2.2))*tx.rgb;float alpha=C.a*tx.a;
 float rough=M.x,metal=M.y,emis=M.z,kind=M.w;
 if(kind>.15&&kind<.35){O=vec4(base*alpha*1.3,0.);return;}
 vec3 V=uPersp>.5?normalize(uEye-P):uView;V.y*=1.;
 if(uMirror<0.)V=normalize(vec3(V.x,-V.y,V.z));
 vec3 n=normalize(N);float d=dot(n,V);if(d<0.)n=normalize(n-1.04*d*V);
 float lum=dot(tx.rgb,vec3(.333));
 float curve=min(1.,length(fwidth(n))*1.5);rough=max(rough,curve*.6);
 float nv=max(dot(n,V),0.),sun=sunAt(),top=topAt();
 vec3 R=reflect(-V,n);
 vec3 amb=mix(vec3(.105,.095,.115),vec3(.255,.275,.335),n.y*.5+.5)*mix(.62,1.,top)+vec3(.09,.075,.06)*max(n.z,0.)+vec3(.05,.055,.07)*max(n.x,0.);
 vec3 T=normalize(vec3(.22,1.,.30));
 vec3 light=amb*1.25+uSunC*max(dot(n,uSun),0.)*sun+vec3(.90,.92,1.)*max(dot(n,T)*.86+.14,0.)*mix(.10,1.,top)*.80;
 for(int i=0;i<8;i++){vec3 l=uLP[i].xyz-P;float q=dot(l,l),f=max(0.,1.-q/(uLP[i].w*uLP[i].w));light+=uLC[i]*f*f*(max(dot(n,l/sqrt(q+1.)),0.)*.8+.2);}
 float F0=mix(.04,.0,metal);
 vec3 H=normalize(uSun+V);float gl=mix(220.,6.,rough),sp=pow(max(dot(n,H),0.),gl)*sun*(1.-rough)*2.4;
 vec3 HT=normalize(T+V);sp+=pow(max(dot(n,HT),0.),gl*.6)*top*(1.-rough)*.35;
 float fres=pow(1.-nv,5.);
 vec3 col;
 if(kind>.75){ // metallic flake under clear coat
  vec3 e=env(R,.03+curve*.5);
  col=base*light*(.80+.34*pow(nv,2.5))+base*pow(max(dot(n,HT),0.),9.)*top*.30+base*pow(max(dot(n,H),0.),14.)*sun*.7;
  col+=e*(.085+.70*fres)+base*e*.26+uSunC*sp*.55;
 }else if(kind>.4){ // tinted glass
  col=base*light*.55+env(R,.01+curve*.5)*(.24+.7*fres)+uSunC*sp*.7;
 }else{
  col=base*light*(1.-metal*.72);
  vec3 e=env(R,rough);
  col+=e*mix(vec3(F0+.42*fres*(1.-rough)),base*(.95+.4*fres),metal)*(1.-rough*.55)*mix(.45,1.,top);
  col+=mix(uSunC*.6,uSunC*base,metal)*sp*(1.-rough);
 }
 col*=uTint;
 col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);
 col=pow(col,vec3(1./2.2));
 col=mix(col,pow(C.rgb*pow(tx.rgb,vec3(1./2.2)),vec3(.92))*1.04,emis);
 if(uMirror<0.)alpha*=uRefl*exp(-max(P.y,0.)*.045)*smoothstep(-1.,.5,P.y);
 O=vec4(col*alpha,alpha);
}`
const DVS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=2)in vec4 t;uniform mat4 uVP,uModel,uBone[20];uniform bool uSkin;
void main(){mat4 w=uModel;if(uSkin)w=w*uBone[int(t.w+.5)];gl_Position=uVP*w*vec4(p,1.);}`
const DFS=`#version 300 es
precision highp float;void main(){}`

/* ---------- Renderer ---------- */
class Renderer{
 constructor(o={}){
  const cv=this.canvas=document.createElement('canvas')
  const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:true,stencil:true,premultipliedAlpha:true,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL2 unavailable')
  this.shadows=o.shadows!==false;this.lost=false
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;SW.onlost?.()})
  this.main=this.program(VS,FS);this.depth=this.program(DVS,DFS)
  painted||(painted=paintTextures())
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex)
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY,10,gl.SRGB8_ALPHA8,SIZE,SIZE,names.length)
  painted.forEach((c,i)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,SIZE,SIZE,1,gl.RGBA,gl.UNSIGNED_BYTE,c))
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,min(8,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  this.sunMap=this.shadowMap(this.shadows?2048:1,1);this.topMap=this.shadowMap(this.shadows?1024:1,2)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 }
 program(v,f){
  const gl=this.gl,p=gl.createProgram()
  for(const [k,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(k);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}
  return {p,u}
 }
 shadowMap(size,unit){
  const gl=this.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size)
  for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  return {f,size}
 }
 upload(geo){
  const gl=this.gl,part=g=>{
   if(!g||!g.i.length)return null
   const buf=new ArrayBuffer(g.n*48),f=new Float32Array(buf),b=new Uint8ClampedArray(buf)
   for(let k=0;k<g.n;k++){for(let j=0;j<10;j++)f[k*12+j]=g.f[k*10+j];for(let j=0;j<8;j++)b[k*48+40+j]=g.q[k*8+j]}
   const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW)
   ;[[0,3,gl.FLOAT,false,0],[1,3,gl.FLOAT,false,12],[2,4,gl.FLOAT,false,24],[3,4,gl.UNSIGNED_BYTE,true,40],[4,4,gl.UNSIGNED_BYTE,true,44]].forEach(([l,n,t,q,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,q,48,o)})
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);gl.bindVertexArray(null)
   return {vao,vb,ib,n:g.i.length}
  }
  return {solid:part(geo),soft:part(geo.blend),arch:geo.arch||[0,0,0,1e6]}
 }
 free(m){const gl=this.gl;for(const p of [m?.solid,m?.soft])if(p){gl.deleteVertexArray(p.vao);gl.deleteBuffer(p.vb);gl.deleteBuffer(p.ib)}}
 // list: [{mesh, m, bones, floor, refl, cast, fade}]
 render(list,cam,o={}){
  const gl=this.gl;if(this.lost)return
  const draw=(P,d,part,prev)=>{const q=d.mesh[part];if(!q)return
   gl.uniformMatrix4fv(P.u.uModel,false,d.m||ident());gl.uniform1i(P.u.uSkin,d.bones?1:0);if(d.bones)gl.uniformMatrix4fv(P.u.uBone,false,d.bones)
   if(P===this.main){gl.uniform4fv(P.u.uArch,d.mesh.arch);gl.uniform1f(P.u.uFade,d.fade??1)}
   gl.bindVertexArray(q.vao);gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0)}
  gl.disable(gl.BLEND);gl.depthMask(true);gl.colorMask(true,true,true,true)
  if(this.shadows){
   gl.useProgram(this.depth.p);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3)
   for(const [map,M,key] of [[this.sunMap,o.sunM,'sun'],[this.topMap,o.topM,'top']]){
    gl.bindFramebuffer(gl.FRAMEBUFFER,map.f);gl.viewport(0,0,map.size,map.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(this.depth.u.uVP,false,M)
    for(const d of list)if(d.cast!==false&&(d.only||key)===key&&(d.fade??1)>.5)draw(this.depth,d,'solid')
   }
   gl.disable(gl.POLYGON_OFFSET_FILL)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);gl.clearColor(...(o.clear||[0,0,0,0]));gl.clearStencil(0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT)
  const P=this.main,u=P.u;gl.useProgram(P.p)
  gl.uniform1i(u.uTex,0);gl.uniform1i(u.uSunS,1);gl.uniform1i(u.uTopS,2)
  gl.uniformMatrix4fv(u.uVP,false,cam.vp);gl.uniformMatrix4fv(u.uSunM,false,o.sunM||ident());gl.uniformMatrix4fv(u.uTopM,false,o.topM||ident())
  gl.uniform3fv(u.uView,cam.view);gl.uniform3fv(u.uEye,cam.eye||[0,0,0]);gl.uniform1f(u.uPersp,cam.eye?1:0)
  gl.uniform3fv(u.uSun,norm(o.sun||[.55,.5,-1]));gl.uniform3fv(u.uSunC,o.sunC||[2.5,1.45,.72]);gl.uniform3fv(u.uSkyC,o.sky||[1,.52,.32]);gl.uniform1f(u.uStudio,o.studio||0)
  gl.uniform1f(u.uShadows,this.shadows?1:0);gl.uniform1f(u.uMirror,1);gl.uniform1f(u.uRefl,0);gl.uniform1f(u.uTint,o.tint||1)
  const lp=new Float32Array(32),lc=new Float32Array(24);for(let i=0;i<8;i++)lp[i*4+3]=1;(o.lights||[]).slice(0,8).forEach((l,i)=>{lp.set([...l.p,l.r],i*4);lc.set(l.c,i*3)});gl.uniform4fv(u.uLP,lp);gl.uniform3fv(u.uLC,lc)
  const floors=list.filter(d=>d.floor),rest=list.filter(d=>!d.floor&&!d.only)
  if(floors.length){
   const mirror=o.reflect?rest.filter(d=>d.refl):[]
   gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);floors.forEach(d=>draw(P,d,'solid'))
   if(mirror.length){
    gl.stencilFunc(gl.EQUAL,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1f(u.uMirror,-1);gl.uniform1f(u.uRefl,o.reflect)
    gl.colorMask(false,false,false,false);mirror.forEach(d=>draw(P,d,'solid'));gl.colorMask(true,true,true,true)
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);mirror.forEach(d=>draw(P,d,'solid'));gl.depthMask(true);gl.disable(gl.BLEND)
    gl.uniform1f(u.uMirror,1);gl.disable(gl.STENCIL_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);floors.forEach(d=>draw(P,d,'solid'));gl.colorMask(true,true,true,true)
   }
   gl.disable(gl.STENCIL_TEST)
  }
  rest.forEach(d=>draw(P,d,'solid'))
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)
  for(const d of [...floors,...rest])draw(P,d,'soft')
  gl.depthMask(true);gl.disable(gl.BLEND)
 }
}
// Fit an orthographic light around a box of world space
function lightMatrix(dir,lo,hi){
 const f=norm(dir),r=norm(cross(abs(f[1])>.95?[0,0,1]:[0,1,0],f)),u=cross(f,r),R=[r,u,f],a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9]
 for(let c=0;c<8;c++){const p=[c&1?hi[0]:lo[0],c&2?hi[1]:lo[1],c&4?hi[2]:lo[2]];R.forEach((ax,i)=>{const v=dot(ax,p);a[i]=min(a[i],v);b[i]=max(b[i],v)})}
 const s=[2/(b[0]-a[0]),2/(b[1]-a[1]),-2/(b[2]-a[2]+400)],m=new Array(16).fill(0)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[j*4+i]=R[i][j]*s[i]
 m[12]=-(a[0]+b[0])/2*s[0];m[13]=-(a[1]+b[1])/2*s[1];m[14]=-(a[2]+b[2]+400)/2*s[2];m[15]=1;return m
}
function perspective(eye,at,fov,aspect,near=20,far=2000){
 const f=norm(sub(eye,at)),r=norm(cross([0,1,0],f)),u=cross(f,r),k=1/Math.tan(fov/2)
 const v=[r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,eye),-dot(u,eye),-dot(f,eye),1]
 return {vp:mul([k/aspect,0,0,0,0,k,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0],v),eye,view:f}
}
Object.assign(SW,{Geo,Renderer,mat,lightMatrix,perspective,shade,hex,mix,clamp,ease,sub,add,dot,cross,norm,ident,mul,T,S,RX,RY,RZ,basis,pt,vec,PAINT,GLASS,ADD})
})()
