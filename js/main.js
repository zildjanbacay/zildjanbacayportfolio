const D=window.MODELS;
const cap=s=>s.replace(/_/g,' ').replace(/(^|[\s(\/])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const $=i=>document.getElementById(i),V=()=>new THREE.Vector3();
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
try{
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));$('view').prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,1,1,1e6);
S.add(new THREE.HemisphereLight(0xffffff,0x445055,.85));const L=new THREE.DirectionalLight(0xffffff,.6);L.position.set(1,2,1.5);C.add(L);S.add(C);
const cache=[];let k=0,G0,mid,size,walls;
function build(d){const W=[],grp=new THREE.Group(),re=new RegExp(d.walls,'i'),box=new THREE.Box3();
const G=d.geo.map(gs=>gs.map(g=>{const q=new Uint16Array(bin(g.p)),p=new Float32Array(q.length);q.forEach((v,i)=>p[i]=g.o[i%3]+v*g.s[i%3]);
let b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(p,3));b.setIndex(new THREE.BufferAttribute(g.b?new Uint32Array(bin(g.i)):new Uint16Array(bin(g.i)),1));b=b.toNonIndexed();b.computeVertexNormals();
return[b,new THREE.MeshStandardMaterial({color:new THREE.Color(...g.c.map(v=>v/255)),roughness:.65,metalness:.15,side:2,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),new THREE.EdgesGeometry(b,30)]}));
d.inst.forEach(i=>{const o=new THREE.Group(),see=re.test(i.n);o.name=i.n;
G[i.g].forEach(([g,m,l])=>{if(see){m=m.clone();W.push(m)}o.add(new THREE.Mesh(g,m),new THREE.LineSegments(l,ink))});
o.applyMatrix4(new THREE.Matrix4().set(...i.m,0,0,0,1));grp.add(o)});
grp.updateMatrixWorld(true);box.setFromObject(grp);return{grp,W,mid:box.getCenter(V()),size:box.getSize(V()).length()}}
const ink=new THREE.LineBasicMaterial({color:0x101719});
function show(n){forget();k=(n+D.length)%D.length;const m=cache[k]||(cache[k]=build(D[k]));
if(G0)S.remove(G0);G0=m.grp;S.add(G0);({mid,size}=m);walls=m.W;z=1;th=-.7854;ph=.9553;
document.title=$('title').textContent=cap(D[k].title);$('about').textContent=D[k].about;
$('count').textContent=(k+1)+' of '+D.length;$('part').textContent='';look()}
let th=-.7854,ph=.9553,z=1;
function draw(){const w=$('view').clientWidth,h=$('view').clientHeight;if(w!==R.W||h!==R.H){R.setSize(w,h);R.W=w;R.H=h}C.aspect=w/h;C.near=size/40;C.far=size*40;C.updateProjectionMatrix();
const r=size*1.65*z/Math.min(1,C.aspect*1.1);
C.position.set(Math.sin(ph)*Math.sin(th+[-Math.PI/2,0,Math.PI/2,Math.PI,Math.PI/2,0][k]),Math.cos(ph),Math.sin(ph)*Math.cos(th+[-Math.PI/2,0,Math.PI/2,Math.PI,Math.PI/2,0][k])).multiplyScalar(r).add(mid);C.lookAt(mid);R.render(S,C);$('cube').style.transform='translateZ(-32px) rotateX('+(ph-Math.PI/2)+'rad) rotateY('+(-th)+'rad)'}
$('cube').onclick=e=>{const v=e.target.dataset.v;if(v){[th,ph]=v.split(',').map(Number);draw()}};
const names=['Shaded','Shaded with edges','See-through walls'];let mode=0;
function look(){if(k===2&&mode===2)mode=1;ink.visible=mode>0;walls.forEach(m=>{m.transparent=mode===2;m.opacity=mode===2?.25:1;m.depthWrite=mode!==2;m.needsUpdate=true});$('mode').textContent='View: '+names[mode];draw()}
$('mode').onclick=()=>{mode=(mode+1)%(k===2?2:3);look()};ink.visible=false;
let busy=false;
async function go(dir){if(busy)return;busy=true;const el=R.domElement,ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:280;
const off=x=>({transform:'translateX('+x+'%)',opacity:0}),on={transform:'none',opacity:1};
const a=el.animate([on,off(-30*dir)],{duration:ms,easing:'ease-in',fill:'forwards'});
try{await a.finished;show(k+dir);a.cancel();await el.animate([off(30*dir),on],{duration:ms,easing:'ease-out'}).finished}finally{a.cancel();busy=false}}
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
const zoom=f=>{z=Math.min(3,Math.max(.25,z*f));draw()};$('in').onclick=()=>zoom(.8);$('out').onclick=()=>zoom(1.25);
const c=R.domElement,pts=new Map();let moved=0;
c.onpointerdown=ev=>{c.setPointerCapture(ev.pointerId);pts.set(ev.pointerId,ev);moved=0};
c.onpointermove=ev=>{const o=pts.get(ev.pointerId);if(!o)return;const dx=ev.clientX-o.clientX,dy=ev.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);
const other=[...pts.values()].find(q=>q.pointerId!==ev.pointerId);pts.set(ev.pointerId,ev);
if(other){const a=Math.hypot(o.clientX-other.clientX,o.clientY-other.clientY),b=Math.hypot(ev.clientX-other.clientX,ev.clientY-other.clientY);zoom(a/(b||1))}
else{th-=dx*.008;ph=Math.min(3,Math.max(.1,ph-dy*.008));draw()}};
c.onpointercancel=ev=>pts.delete(ev.pointerId);
c.onpointerup=ev=>{pts.delete(ev.pointerId);if(moved>6)return;const r=c.getBoundingClientRect(),ray=new THREE.Raycaster();
ray.setFromCamera({x:(ev.clientX-r.left)/r.width*2-1,y:1-(ev.clientY-r.top)/r.height*2},C);
const h=ray.intersectObjects(G0.children,true)[0];$('part').textContent=h?cap(h.object.parent.name):''};
let playing=false,T=0,last=0,rig=null;
const Mx=()=>new THREE.Matrix4(),tr=(x,y,z)=>Mx().makeTranslation(x,y,z);
const turn=(ax,p,a)=>tr(...p).multiply(Mx()['makeRotation'+ax](a)).multiply(tr(-p[0],-p[1],-p[2]));
// [names, axis, pivot, radians per second]
const SPIN=[[
[/^(Feeder|Spacer|35mm|Cover Plate|Key|Roller Chain Sprocket)/,'Z',[129,48,0],-.9],
[/^(BLADE|Blade Flange|Blade Drive|Synchronous Pulley1)/,'Z',[376,48,0],9],
[/^Synchronous Pulley2/,'Z',[376,-212,0],5.8],
[/^Roller Chain Sprocket/,'Z',[129,-277,0],-2.7]],[
[/Pulley/,'Z',[-232,408,0],-5],[/Pulley/,'Z',[-336,681,0],-5],
[/^(Roller|Shaft|Roller Chain)/,'X',[0,929,-118],-2],[/^(Roller|Shaft|Roller Chain)/,'X',[0,993,-118],2],
[/^(Rubber|Shaft|Roller Chain)/,'X',[0,969,-245],2.1],[/^Roller Chain/,'X',[0,726,-118],2.1]],[],[[/Roller/,'X',[0,-194,-213],-3],[/Roller/,'X',[0,-194,-265],3],[/Roller/,'X',[0,-244,-252],-3],[/Roller/,'X',[0,-295,-255],3],[/Roller/,'X',[0,-295,-332],3],[/^Screw/,'Z',[-12,29,0],5],[/^rotor/,'Z',[-12,-286,0],14]],[]];
function ball(r,c,half){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14,0,half?Math.PI:Math.PI*2),new THREE.MeshStandardMaterial({color:c,roughness:.9,side:2}));m.visible=false;G0.add(m);return m}
function makeRig(){const o=G0.children.slice();o.forEach(p=>{if(!p.userData.base){p.updateMatrix();p.matrixAutoUpdate=false;p.userData.base=p.matrix.clone();p.userData.c=new THREE.Box3().setFromObject(p).getCenter(V())}});
const parts=o.filter(p=>p.userData.base),mv=[],props=[];
parts.forEach(p=>{const c=p.userData.c,s=(SPIN[k]||[]).find(([re,ax,v])=>re.test(p.name)&&(ax==='Z'?Math.hypot(c.x-v[0],c.y-v[1]):Math.hypot(c.y-v[1],c.z-v[2]))<25);
if(s)mv.push([p,t=>turn(s[1],s[2],s[3]*t)])});
const make=(...a)=>{const b=ball(...a);props.push(b);return b};let extra=()=>{},off;
if(k===0){const pts=[];[[129,47,92],[129,-277,32]].forEach(([x,y,r])=>{for(let i=0;i<360;i++){const a=i/360*6.2832;pts.push([x+r*Math.cos(a),y+r*Math.sin(a)])}});
pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=l=>{const h=[];for(const q of l){while(h.length>1){const[a,b]=h.slice(-2);if((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])>0)break;h.pop()}h.push(q)}h.pop();return h};
const H=half(pts).concat(half(pts.slice().reverse()));let len=0;const E=H.map((a,i)=>{const b=H[(i+1)%H.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]),e={a,b,d,s:len,ang:Math.atan2(b[1]-a[1],b[0]-a[0])};len+=d;return e});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),mean=(a,b)=>a+wrap(b-a)/2;E.forEach((e,i)=>{e.a0=mean(E[(i+E.length-1)%E.length].ang,e.ang);e.a1=mean(e.ang,E[(i+1)%E.length].ang)});
const at=s=>{s=(s%len+len)%len;const e=E.find(e=>s<=e.s+e.d)||E[0],f=(s-e.s)/e.d;return[e.a[0]+(e.b[0]-e.a[0])*f,e.a[1]+(e.b[1]-e.a[1])*f,e.a0+wrap(e.a1-e.a0)*f]};
parts.filter(p=>/Chain Link/.test(p.name)).forEach(p=>{const c=p.userData.c;let best=1e9,s0=0;for(let s=0;s<len;s+=2){const q=at(s),d=Math.hypot(q[0]-c.x,q[1]-c.y);if(d<best){best=d;s0=s}}
const q0=at(s0);mv.push([p,t=>{const q=at(s0-81*t);return tr(q[0],q[1],0).multiply(Mx().makeRotationZ(q[2]-q0[2])).multiply(tr(-q0[0],-q0[1],0))}])});
const h=[make(65,0x6b4527,1),make(65,0x6b4527,1)];h[1].rotation.y=Math.PI;
const meat=new THREE.MeshStandardMaterial({color:0xf7f3e8,roughness:.8,side:2});h.forEach(m=>m.add(new THREE.Mesh(new THREE.RingGeometry(47,64.5,32),meat),new THREE.Mesh(new THREE.SphereGeometry(47,20,14,0,Math.PI),meat)));
const drops=[0,1,2,3,4,5].map(()=>make(10,0x5aa9d6));
const Z=new THREE.Vector3(0,0,1),w=.9,P=9*Math.PI/4/w,D2R=Math.PI/180,ride=u=>{const a=152.5*D2R-w*u;return[129+180*Math.cos(a),48+180*Math.sin(a)]};
const hit=(152.5-48.6)*D2R/w,cut=(152.5-10)*D2R/w;
extra=t=>{const u=t%P;let x,y,gap=0,fall=0;
if(u<cut){[x,y]=ride(u);const e=Math.min(1,u/.87);x=-210+(x+210)*e;y=400+(y-400)*e;gap=14*Math.max(0,(u-hit)/(cut-hit))}
else{const v=u-cut,[x0,y0]=ride(cut),bed=x=>-250-.444*(x+7);fall=1;gap=14+40*Math.min(1,v/.6);
if(v<.7){const f=v/.7;x=x0+(340-x0)*f;y=y0+(bed(340)-y0)*f*f}
else if(v<3.3){const f=(v-.7)/2.6;x=340+271*f*f;y=bed(x)}
else{const f=Math.min(1,(v-3.3)/.7);x=611+189*f;y=bed(611)+(-935-bed(611))*f*f}}
const spin=u<cut?0:Math.max(0,Math.min(x,800)-340)/65;
h.forEach((m,i)=>{m.position.set(x,y,94+(i?-gap:gap));m.rotation.set(0,i*Math.PI,0);m.rotateOnWorldAxis(Z,-spin)});
const c=ride(hit);drops.forEach((m,i)=>{const g=(u-hit)/1.3-i*.08;m.visible=g>0&&g<1;m.position.set(c[0]+20-110*g+i*6,c[1]-40-900*g*g,94)})}}
if(k===1){const L=parts.filter(p=>/Chain Link/.test(p.name)),left=L.slice(1),Q=[L[0]];
while(left.length){const c=Q[Q.length-1].userData.c;let j=0;left.forEach((p,i)=>{if(p.userData.c.distanceTo(c)<left[j].userData.c.distanceTo(c))j=i});Q.push(left.splice(j,1)[0])}
const N=Q.length,C=i=>Q[(i%N+N)%N].userData.c,ang=i=>Math.atan2(C(i+1).z-C(i-1).z,C(i+1).y-C(i-1).y),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
Q.forEach((p,i)=>{const c=C(i),a0=ang(i);mv.push([p,t=>{const s=i-50*t/12.7,j=Math.floor(s),f=s-j,A=C(j),B=C(j+1),a=ang(j)+wr(ang(j+1)-ang(j))*f;
return tr(c.x,A.y+(B.y-A.y)*f,A.z+(B.z-A.z)*f).multiply(Mx().makeRotationX(a-a0)).multiply(tr(-c.x,-c.y,-c.z))}])});
const box=(w,h,l,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshStandardMaterial({color:c,roughness:.9}));m.visible=false;G0.add(m);props.push(m);return m};
const P=[[280,946],[-14,946],[-70,961],[-300,961],[-325,940],[-550,752]],E=[];let len=0;
P.slice(1).forEach((b,i)=>{const a=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);E.push({a,b,d,s:len});len+=d});
const pieces=[...Array(10).keys()].map(j=>({j,leaf:box(100,3,31,0x7c9a3d),cut:[...Array(8).keys()].map(n=>box(8,3,32,0x9bb54a))}));
extra=t=>{const u=t%((len+420)/120+.9),hit=.9+400/120,ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},open=1.2*ease(u/.8)*(1-ease((u-hit)/.4));
parts.filter(p=>p.name==='Stamper'||(p.name==='HINGE2'&&p.userData.c.z>-10)).forEach(p=>p.matrix.copy(turn('X',[0,949,-2],open).multiply(p.userData.base)));
pieces.forEach(({j,leaf,cut})=>{const d=120*(u-.9)-j*30,e=E.find(e=>d<=e.s+e.d),f=e?(d-e.s)/e.d:1,q=e||E[E.length-1];
let z=q.a[0]+(q.b[0]-q.a[0])*f,y=q.a[1]+(q.b[1]-q.a[1])*f,tilt=Math.atan2(q.b[1]-q.a[1],q.a[0]-q.b[0]);
if(!e){const r=Math.floor(j/5),c=j%5-2;z=-542+(r%2?-c:c)*23;y=700+(z+610)*.834+r*5;tilt=-.695}
leaf.visible=d>=0&&z>-14;leaf.position.set(-304,y,z);leaf.rotation.x=tilt;
cut.forEach((m,n)=>{m.visible=d>=0&&z<=-14;m.position.set(-343+n*11,y,z);m.rotation.x=tilt})})}}
if(k===2){const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t%11-a)/(b-a)));return x*x*(3-2*x)};
const clamp=t=>66*(ease(t,1.5,2.5)-ease(t,8.7,9.7)),down=t=>350*(ease(t,2.8,5.6)-ease(t,6.1,8.5));
parts.forEach(p=>{if(/Motor with|Motor Plate|Lezaj|CHUCK|drill|_r$/.test(p.name)){const spin=/CHUCK|drill/.test(p.name);
mv.push([p,t=>tr(0,-down(t),0).multiply(spin?turn('Y',[-9,0,-200],25*t):Mx())])}
else if(/ALIGNER|Piston Rod/.test(p.name))mv.push([p,t=>tr(0,-clamp(t),0)])});
const nut=make(65,0x6b4527),drops=[0,1,2,3,4,5].map(()=>make(8,0x5aa9d6));
extra=t=>{const e=ease(t,0,1.3);nut.position.set(231-240*e,-888+60*Math.sin(Math.PI*e),-200);const u=t%11;
drops.forEach((m,i)=>{const g=(t*1.3+i/6)%1;m.visible=u>4.8&&u<10.8;m.position.set(-9,-955-470*g*g,-200)})}}
if(k===3){const loops=[[162,-194,-213,-244,-252,-1],[-186,-194,-265,-295,-255,1],[162,-295,-255,-295,-332,1]];
const dist=(c,[x,y1,z1,y2,z2])=>{const dy=y2-y1,dz=z2-z1,f=Math.max(0,Math.min(1,((c.y-y1)*dy+(c.z-z1)*dz)/(dy*dy+dz*dz)));return Math.abs(c.x-x)*10+Math.hypot(c.y-y1-dy*f,c.z-z1-dz*f)};
const pins=parts.filter(p=>/^PIN/.test(p.name)),near=p=>loops.reduce((a,b)=>dist(p.userData.c,b)<dist(p.userData.c,a)?b:a);
loops.forEach(l=>{const left=pins.filter(p=>near(p)===l);if(left.length<3)return;const Q=[left.shift()];
while(left.length){const c=Q[Q.length-1].userData.c;let j=0;left.forEach((p,i)=>{if(p.userData.c.distanceTo(c)<left[j].userData.c.distanceTo(c))j=i});Q.push(left.splice(j,1)[0])}
const N=Q.length,C=i=>Q[(i%N+N)%N].userData.c,ang=i=>Math.atan2(C(i+1).z-C(i-1).z,C(i+1).y-C(i-1).y),wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
let area=0,len=0;for(let i=0;i<N;i++){area+=C(i).y*C(i+1).z-C(i).z*C(i+1).y;len+=C(i).distanceTo(C(i+1))}
const rate=3*22/(len/N)*l[5]*Math.sign(area);
Q.forEach((p,i)=>{const c=C(i),a0=ang(i);mv.push([p,t=>{const s=i+rate*t,j=Math.floor(s),f=s-j,A=C(j),B=C(j+1),a=ang(j)+wr(ang(j+1)-ang(j))*f;
return tr(c.x,A.y+(B.y-A.y)*f,A.z+(B.z-A.z)*f).multiply(Mx().makeRotationX(a-a0)).multiply(tr(-c.x,-c.y,-c.z))}])})});
// sheet path as [z,y]: die, then around the rollers, then wound on the last one
const P=[[-239,-143],[-239,-194]],R=27,D2=Math.PI/180;
const arc=(z,y,a,b,r0=R,r1=R)=>{const n=Math.ceil(Math.abs(b-a)/6);for(let i=0;i<=n;i++){const q=(a+(b-a)*i/n)*D2,r=r0+(r1-r0)*i/n;P.push([z+r*Math.cos(q),y+r*Math.sin(q)])}};
arc(-265,-194,0,-75);arc(-252,-244,105,267);arc(-255,-295,87,-90);P.push([-332,-295-R]);
const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
const v=[],ix=[];P.forEach(([z,y],i)=>{v.push(-72,y,z,48,y,z);if(i){const n=i*2;ix.push(n-2,n-1,n,n-1,n+1,n)}});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
const sheet=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xefe3b8,roughness:.9,side:2}));G0.add(sheet);props.push(sheet);
const roll=new THREE.Mesh(new THREE.CylinderGeometry(1,1,120,64),sheet.material);roll.rotation.z=Math.PI/2;roll.position.set(-12,-295,-332);G0.add(roll);props.push(roll);
const lumps=[0,1,2,3,4,5,6,7].map(()=>make(11,0xefe3b8)),dough=[...Array(14).keys()].map(()=>make(15,0xefe3b8)),L=S[S.length-1];
extra=t=>{const d=78*(t%(L/78+8)),w=Math.min(1,Math.max(0,(d-L)/(78*6))),r=R+18*w;roll.visible=d>=L;roll.scale.set(r,1,r);
const end=g.attributes.position,last=P.length-1;end.setY(last*2,-295-r);end.setY(last*2+1,-295-r);end.needsUpdate=true;let n=0;while(n<S.length-1&&S[n+1]<=d)n++;g.setDrawRange(0,n*6);
lumps.forEach((m,i)=>{const f=(t*.8+i/8)%1;m.position.set(-12+(i%3-1)*18,250-215*f*f,165+(i%2?14:-14))});
dough.forEach((m,i)=>{const f=(t*.16+i/14)%1,z=165-350*f;m.position.set(-12,29,z)})}}
if(k===4){const ease=(u,a,b)=>{const x=Math.min(1,Math.max(0,(u-a)/(b-a)));return x*x*(3-2*x)};
const out=[u=>ease(u,1.5,3)-ease(u,8.8,10.3),u=>ease(u,3,4.5)-ease(u,7.3,8.8)];
const trays=parts.filter(p=>/^MESH TRAY/.test(p.name)).sort((a,b)=>b.userData.c.y-a.userData.c.y);
trays.forEach((p,i)=>mv.push([p,t=>tr(330*out[i](t%26),0,0)]));
parts.filter(p=>p.name==='DOOR'||(p.name==='DOOR HANDLE'&&p.userData.c.y>-200)).forEach(p=>mv.push([p,t=>turn('Y',[200,0,200],-1.9*(ease(t%26,0,1.5)-ease(t%26,10.3,11.8)))]));
const white=new THREE.MeshStandardMaterial({color:0xf7f3e8,roughness:.8,side:2});
const nuts=trays.map(p=>[...Array(8).keys()].map(n=>{const m=make(45,0x6b4527);m.geometry=new THREE.SphereGeometry(45,20,10,0,6.2832,1.5708,1.5708);
m.rotation.x=Math.PI;const ring=new THREE.Mesh(new THREE.RingGeometry(34,45,24),white);ring.rotation.x=-1.5708;m.add(ring,new THREE.Mesh(new THREE.SphereGeometry(34,20,10,0,6.2832,1.5708,1.5708),white));return m}));
const heat=[];parts.filter(p=>p.name==='HEATING PIPE').forEach(p=>p.children.forEach(c=>{if(c.isMesh){c.material=c.material.clone();heat.push(c.material)}}));
const air=[...Array(36).keys()].map(i=>{const sx=((i*37)%11-5)*22,sz=((i*53)%13-6)*26,ox=(i%6-2.5)*15,oy=(Math.floor(i/6)-2.5)*15;
const curve=new THREE.CatmullRomCurve3([[ox,-150+oy,800],[ox,-150+oy,540],[ox/2,-150+oy/2,226],[sx,-125,sz],[sx+14*Math.sin(i),0,sz],[sx,200,sz+14*Math.cos(i)],[ox/3,276,oy/3],[ox*2,520,oy*2]].map(a=>new THREE.Vector3(...a)),false,'centripetal');
const g=new THREE.TubeGeometry(curve,140,1.8,5),p=g.attributes.position,col=[];for(let n=0;n<p.count;n++){const c=new THREE.Color(p.getZ(n)>500?0x3d8bfd:0xff7a18);col.push(c.r,c.g,c.b)}
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));m.visible=false;G0.add(m);props.push(m);return m});
extra=t=>{const u=t%26;nuts.forEach((tray,i)=>tray.forEach((m,n)=>{const f=ease(u,4.6+i*.9+n*.09,5.1+i*.9+n*.09);m.visible=f>0;
m.position.set((n%2?70:-70)+330*out[i](u),trays[i].userData.c.y+2+120*(1-f),-147+98*Math.floor(n/2))}));
const on=u>12;heat.forEach(m=>{m.emissive.setHex(0xff6a00);m.emissiveIntensity=.9*ease(u,12,13.5)});
air.forEach((m,i)=>{const g=(u-12)*.3-(i*.618)%1;m.visible=on&&g>0;if(!m.visible)return;
const head=Math.floor((g%1)*170),a=Math.max(0,head-30),b=Math.min(140,head);m.geometry.setDrawRange(a*30,Math.max(0,b-a)*30)})};
off=()=>heat.forEach(m=>m.emissiveIntensity=0)}
if(k===5){const ease=(u,a,b)=>{const x=Math.min(1,Math.max(0,(u-a)/(b-a)));return x*x*(3-2*x)},T6=t=>t%38;
const door=t=>ease(T6(t),0,1.5)-ease(T6(t),13.6,15.1),fd=t=>ease(T6(t),15.3,16.5)-ease(T6(t),21.4,22.8);
const trays=parts.filter(p=>/Grill Racks/.test(p.name)).sort((a,b)=>b.userData.c.y-a.userData.c.y);
const out=(i,u)=>ease(u,1.5+i*.5,3+i*.5)-ease(u,8.5+(7-i)*.5,10+(7-i)*.5);
trays.forEach((p,i)=>mv.push([p,t=>tr(0,0,480*out(i,T6(t)))]));
parts.forEach(p=>{const c=p.userData.c,n=p.name;
if(c.x<500&&((c.z>325&&/Door|Polyethylene|Insulation|Hook Draw/.test(n))||(c.z>365&&/Hinge Right/.test(n))))mv.push([p,t=>turn('Y',[-147,0,362],-1.9*door(t))]);
else if(n==='Furnace Door'||(/Hinge Left/.test(n)&&c.y<175))mv.push([p,t=>turn('X',[0,181,254],-1.7*fd(t))])});
const silver=new THREE.MeshStandardMaterial({color:0xb9c6cc,metalness:.4,roughness:.35}),body=new THREE.SphereGeometry(1,8,6),o=new THREE.Object3D();
const fish=trays.map(()=>{const m=new THREE.InstancedMesh(body,silver,48);for(let n=0;n<48;n++){o.position.set(-32+(n%6)*76,0,-83+Math.floor(n/6)*55);o.scale.set(28,5,7);o.rotation.y=(n%3-1)*.12;o.updateMatrix();m.setMatrixAt(n,o.matrix)}m.frustumCulled=false;G0.add(m);props.push(m);return m});
const rock=new THREE.DodecahedronGeometry(30),coalMat=new THREE.MeshStandardMaterial({color:0x1c1a19,roughness:1,emissive:0xff5a00,emissiveIntensity:0});
const coal=[...Array(40).keys()].map(n=>{const m=new THREE.Mesh(rock,coalMat);m.rotation.set(n,n*2,n*3);G0.add(m);props.push(m);return m});
const air=[...Array(45).keys()].map(i=>{const py=140+100*(i%3),pz=-40+100*(Math.floor(i/3)%3),a=i*2.4,r=4+2*Math.floor(i/9),ox=Math.cos(a)*r,oy=Math.sin(a)*r,hy=240+(py-240)*.3,hz=60+(pz-60)*.3,gx=-40+50*(i%9),gz=-85+72*Math.floor(i/9);
const curve=new THREE.CatmullRomCurve3([[2200,142+oy,230+ox],[1960,150+oy,130+ox],[1860,240+oy,60+ox],[1800,240+oy,60+ox],[1640,py+oy,pz+ox],[1500,py+oy,pz+ox],[1320,py+oy,pz+ox],[1130,py+oy,pz+ox],[940,py+oy,pz+ox],[760,py+oy,pz+ox],[660,py+oy,pz+ox],[470,hy,hz],[425,hy,hz],[(gx+425)/2,300,(gz+60)/2],[gx,390,gz],[gx,620,gz],[gx,860,gz],[157+ox,1030,60+oy],[157+ox,1080,60+oy],[157+ox*4,1350,60+oy*4]].map(a=>new THREE.Vector3(...a)),false,'catmullrom',.2);
const g=new THREE.TubeGeometry(curve,320,3,5),p=g.attributes.position,col=[];for(let n=0;n<p.count;n++){const c=new THREE.Color(p.getX(n)>1500?0x3d8bfd:0xff7a18);col.push(c.r,c.g,c.b)}
g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true}));G0.add(m);props.push(m);return m});
const puffs=[...Array(36).keys()].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshLambertMaterial({color:0x9a9a9a,transparent:true,opacity:0,depthWrite:false}));G0.add(m);props.push(m);return m});
extra=t=>{const u=T6(t),lit=ease(u,19.6,21.5);puffs.forEach((m,i)=>{const h=(t*.14+i/36)%1,y=-290+1500*h,sway=Math.sin(i*2.1+t),above=Math.max(0,y-987);
// keep each puff inside the hood, which narrows from y 687 to a 100 mm stack at y 886
const f=Math.min(1,Math.max(0,(y-600)/286)),r=above?30+.25*above:(22+50*h)*(1-f)+30*f,wx=240*(1-f)+14*f,wz=95*(1-f)+14*f;
m.visible=lit>0;m.scale.setScalar(r);m.material.opacity=.45*lit*Math.min(1,h*8)*Math.min(1,(1-h)*3);
m.position.set(1133+(((i*37)%11)-5)/5*wx+14*sway*(1-f)+.15*above*sway,y,60+(((i*53)%7)-3)/3*wz)});fish.forEach((m,i)=>{const f=ease(u,6.6+i*.18,7.1+i*.18);m.visible=f>0;m.position.set(0,trays[i].userData.c.y+7+35*(1-f),480*out(i,u))});
coal.forEach((m,n)=>{const f=ease(u,16.6+n*.04,17.6+n*.04),x=905+(n%10)*51,z=-25+Math.floor(n/10)*55;m.visible=f>0;
m.position.set(1137+(x-1137)*f,f<.6?-20+60*Math.sin(f/.6*3.14):-20-305*Math.pow((f-.6)/.4,2),520+(z-520)*f)});
coalMat.emissiveIntensity=ease(u,19.4,21.2)*(.8+.2*Math.sin(t*7));
air.forEach((m,i)=>{const g=(u-23)*.28-(i*.618)%1;m.visible=u>23&&g>0;const head=Math.floor((g%1)*390),a=Math.max(0,head-65),b=Math.min(320,head);m.geometry.setDrawRange(a*30,Math.max(0,b-a)*30)})}}
const run=t=>{props.forEach(p=>p.visible=true);mv.forEach(([p,fn])=>p.matrix.copy(fn(t).multiply(p.userData.base)));extra(t);G0.updateMatrixWorld(true)};run.off=off;return run}
function frame(now){if(!playing)return;T+=Math.min(.05,(now-last)/1000);last=now;rig(T);draw();requestAnimationFrame(frame)}
function halt(){playing=false;$('play').textContent='Play animation'}
function forget(){halt();if(rig&&rig.off)rig.off();if(rig&&G0){G0.children.slice().forEach(p=>{if(p.userData.base)p.matrix.copy(p.userData.base);else G0.remove(p)});G0.updateMatrixWorld(true)}rig=null;T=0}
$('play').onclick=()=>{if(playing){halt();return}rig=rig||makeRig();if(k>=4&&mode!==2){mode=2;look()}playing=true;last=performance.now();$('play').textContent='Pause animation';requestAnimationFrame(frame)};
D.forEach((d,i)=>{const c=document.createElement('div');c.className='card';
const add=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;c.append(e);return e};
add('h3',cap(d.title));add('p',d.about);add('button','View in 3D').onclick=()=>{show(i);$('stage').scrollIntoView()};$('cards').append(c)});
addEventListener('resize',draw);show(0);
}catch(err){$('part').textContent='The 3D model could not load. Check your connection and that WebGL is enabled, then reload.'}
