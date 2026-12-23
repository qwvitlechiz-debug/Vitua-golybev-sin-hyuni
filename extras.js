// extras.js — дополнения к железнодорожному симулятору
function initExtras(G){
const {THREE,scene,camera,strips,trainGroup,strip,ensure,loaded,fit,fitLen,VIS,hemi,sun,S,msg,makePerson,posePerson}=G;
const R=Math.random, M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c},o||{}));
const B=(w,h,d,m,x,y,z,p)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o;};
const rm=M(0x555555,{metalness:.8,roughness:.3}), sm=M(0x3e2723), dark=M(0x223344);
function tile(g,x,z,yaw){const t=new THREE.Group();B(.12,.15,4.05,rm,-.75,.15,0,t);B(.12,.15,4.05,rm,.75,.15,0,t);
B(2.6,.1,.25,sm,0,.05,-1,t);B(2.6,.1,.25,sm,0,.05,1,t);t.position.set(x,0,z);t.rotation.y=yaw||0;g.add(t);}
function person(c){const g=new THREE.Group();
const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,1,8),M(c));b.position.y=.5;g.add(b);
const h=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),M(0xf1c9a5));h.position.y=1.2;g.add(h);return g;}

// ---- повороты: изгиб сцены впереди поезда ----
let curve=0; const K=1.7e-4;
const bx=z=>z<0?curve*K*z*z:0, by=z=>z<0?Math.atan(2*curve*K*z):0;

// ---- второй путь (встречный) ----
const t2=strip(4); for(let z=-520;z<200;z+=4) tile(t2,4.5,z);

// ---- развилка: ответвление влево ----
const fk=strip(1100);
for(let i=0;i<50;i++){const t=Math.min(i/30,1),x=-9*(3*t*t-2*t*t*t),dx=i<30?-9*(6*t-6*t*t)/30:0;tile(fk,x,-500-i*4,Math.atan2(dx,-4));}
B(.3,1.2,.3,M(0xd32f2f),-1.9,.6,-496,fk);

// ---- дорога: извилистая, с бордюрами и фонарями ----
const RW=240, rdx=w=>7*Math.sin(w*Math.PI*2/RW), rd=strip(RW), asp=M(0x2b2d31), dsh=M(0xf4f4f4), kerb=M(0xdfe8f0), lampM=new THREE.MeshBasicMaterial({color:0xffd98a});
for(let z=-720;z<200;z+=8){const t=new THREE.Group(); B(9,.06,8.4,asp,0,.04,0,t); B(.18,.07,3,dsh,0,.08,0,t); B(.5,.25,8.4,kerb,-4.8,.12,0,t); B(.5,.25,8.4,kerb,4.8,.12,0,t);
if(((z%48)+48)%48===0){B(.15,6,.15,asp,5.6,3,0,t); B(1.6,.12,.12,asp,4.9,6,0,t); B(.6,.2,.35,lampM,4.2,5.9,0,t);}
t.position.set(19+rdx(z),0,z); t.rotation.y=Math.atan(rdx(z+4)/8-rdx(z-4)/8); rd.add(t);}

// ---- замёрзшая река с изгибами и арочный мост ----
const br=strip(1300), BZ=-700, steel=M(0x9c3d2e), ice=M(0x7fb6d9), bank=M(0xf4f8fc);
for(let x=-200;x<200;x+=10){const bendR=u=>14*Math.sin(u/37)*Math.min(1,Math.abs(u)/40), z=BZ+bendR(x+5), a=-Math.atan((bendR(x+10)-bendR(x))/10);
[[10.6,34,.02,ice,0],[11,4,.5,bank,-19],[11,4,.5,bank,19]].forEach(([w,l,h,m,o])=>{ if(o&&x>-20&&x<20) return; const q=B(w,h,l,m,x+5,.02,z+o,br); q.rotation.y=a; });
if(x%30===0&&Math.abs(x)>20) B(3,.15,2,bank,x,.1,z+(x%60?7:-8),br).rotation.y=x;}
B(10,.12,76,M(0x424242),2.2,.1,BZ,br);
[-3,7.4].forEach(x=>{ const H=u=>1.2+8*(1-(u/36)**2);
for(let u=-36;u<36;u+=6){ const y0=H(u),y1=H(u+6), q=B(.35,.35,Math.hypot(6,y1-y0),steel,x,(y0+y1)/2,BZ+u+3,br); q.rotation.x=-Math.atan2(y1-y0,6); B(.18,y0,.18,steel,x,y0/2,BZ+u,br); }
B(.3,.3,76,steel,x,1.2,BZ,br); });
[-22,22].forEach(u=>B(11.5,.3,.3,steel,2.2,7,BZ+u,br));

// ---- станция с людьми ----
const st=strip(900), SZ=-400, wood=M(0x8a5a33), trim=M(0xeef3f8), green=M(0x2f6b57), win=new THREE.MeshBasicMaterial({color:0xffd76a});
B(3.2,.9,100,M(0x8d8f94),-3.8,.45,SZ,st); B(.15,.02,100,M(0xffcc00),-2.35,.91,SZ,st);
B(4,.25,64,green,-4.2,4.4,SZ,st); B(4.1,.15,64,trim,-4.2,4.6,SZ,st);
for(let z=-30;z<=30;z+=10){ B(.22,3.5,.22,green,-5.3,2.6,SZ+z,st); B(1.6,.1,.5,wood,-4.7,1.45,SZ+z+5,st); B(.3,.15,.3,win,-3.6,4.2,SZ+z,st); }
[[-13,0,7,18],[-13,-15,5,9],[-13,15,5,9]].forEach(([x,z,h,l])=>{ B(6,h,l,M(0xc96f4a),x,h/2,SZ+z,st); B(7,.7,l+1,trim,x,h+.3,SZ+z,st); for(let k=-l/2+2;k<l/2;k+=3){ B(.1,1.8,1.4,trim,x+3.05,2.4,SZ+z+k,st); B(.12,1.5,1.1,win,x+3.08,2.4,SZ+z+k,st); } });
// пешеходный мост над путями
B(17,.4,3,M(0x4a5968),1.5,7.6,SZ+40,st); [1.6,-1.6].forEach(o=>B(17,.9,.12,green,1.5,8.4,SZ+40+o,st)); [-7,10].forEach(x=>{ B(.5,7.6,.5,green,x,3.8,SZ+40,st); for(let i=0;i<14;i++) B(1.8,.2,.55,M(0x4a5968),x+(x<0?-1.3:1.3),.5+i*.53,SZ+33+i*.5,st); });

// ---- люди: сочленённые фигурки с анимацией ----
const SKIN=[0xf1c9a5,0xe0b08a,0xc68642,0x8d5524,0xffdbac], HAIR=[0x2a1b0f,0x4a3524,0x8a6a3a,0x111111,0xb0b0b0],
SHIRT=[0x1565c0,0x2e7d32,0x6a1b9a,0xf9a825,0xc62828,0x37474f,0x00838f,0xeeeeee], PANTS=[0x22262e,0x37474f,0x4e342e,0x1a237e,0x263238];
const pick=a=>a[(R()*a.length)|0];
const crowd=()=>{const P=makePerson({skin:pick(SKIN),hair:pick(HAIR),shirt:pick(SHIRT),pants:pick(PANTS)});P.g.scale.setScalar(.93+R()*.14);return P;};
function turn(g,dx,dz,dt){if(dx*dx+dz*dz<1e-6)return;let d=Math.atan2(dx,dz)-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*12);}
const GY=(x,z)=>(x>-5.5&&x<-2.2&&Math.abs(z)<50)?.9:0;   // высота земли: платформа или насыпь
const cuff=P=>{P.armL.a.rotation.x=P.armR.a.rotation.x=.75;P.armL.b.rotation.x=P.armR.b.rotation.x=-.6;P.armL.a.rotation.z=.15;P.armR.a.rotation.z=-.15;};

// площадка действий: живёт в системе координат станции (центр платформы = 0), едет и изгибается вместе с ней
const act=new THREE.Group(); act.position.set(0,0,SZ); st.add(act);
const ppl=[];
for(let i=0;i<22;i++){const P=crowd(),v=R()<.6?(R()<.5?-1:1)*(.6+R()*.7):0;
P.g.position.set(-3.8+(R()-.5)*1.8,.9,(R()-.5)*90);P.g.rotation.y=v>=0?0:Math.PI;ppl.push({P,v,ph:R()*6});act.add(P.g);}
function updPeople(dt){ppl.forEach(o=>{const g=o.P.g;
if(o.v){g.position.z+=o.v*dt;if(Math.abs(g.position.z)>45)o.v*=-1;g.rotation.y=o.v>0?0:Math.PI;o.ph+=Math.abs(o.v)*dt*5;posePerson(o.P,'walk',o.ph,.5);}
else{o.ph+=dt;posePerson(o.P,'walk',0,0);o.P.torso.rotation.y=Math.sin(o.ph*.7)*.15;o.P.head.rotation.y=Math.sin(o.ph*.5)*.4;}});}

// ---- зацеперы + полиция и ТБ ----
let sp=[], cops=[], atSt=false, copT=-1, caughtN=0;
const clr=()=>{sp.forEach(z=>z.g.parent&&z.g.parent.remove(z.g));sp=[];cops.forEach(c=>c.g.parent&&c.g.parent.remove(c.g));cops=[];};
function spawn(s,zc){clr();const n=2+((R()*2)|0);
for(let i=0;i<n;i++){const k=(R()*3)|0;
const tz=k===0?-.45:k===2?s.len+.45:s.len*(1+((R()*s.wagons)|0))/(s.wagons+1);
const P=makePerson({shirt:[0xff6f00,0x212121,0xd32f2f,0x455a64][i%4],pants:0x1b1b1b,hair:pick(HAIR),skin:pick(SKIN),cap:R()<.4?0x111111:undefined});
const a=new THREE.Vector3(-3.6,.6,Math.max(zc-45,Math.min(zc+45,tz))), b=new THREE.Vector3(k===1?-1.75:0,.9,tz);
const z={P,g:P.g,mode:'approach',t:0,a,b,k,face:k===0?0:k===1?Math.PI/2:Math.PI,fate:R()<.55?'caught':'escape',ph:R()*6,rt:0,h:0,chaser:null};
z.g.position.copy(a);trainGroup.add(z.g);sp.push(z);}
copT=4+R()*3;msg('Зацеперы цепляются к составу!');}
function spawnCops(){
[{r:'police',z:46},{r:'police',z:-46},{r:'tb',z:-49}].forEach((d,i)=>{
const P=makePerson(d.r==='police'?{shirt:0x3d5a80,pants:0x1e2a3a,cap:0x1e2a3a,hair:0x222222}:{shirt:0x1a1a1a,pants:0x111111,vest:0xc0ca33,cap:0x111111,hair:0x222222});
const c={P,g:P.g,role:d.r,mode:'walkin',ph:R()*6,tz:null,timer:0,exitZ:0,prey:null};
c.g.position.set(-3.2+(i-1)*.5,.9,d.z);act.add(c.g);cops.push(c);});
msg('Транспортная полиция и ТБ окружают состав!');}
function startFlee(z,zc){const g=z.g,w=g.position.clone();trainGroup.remove(g);
g.position.set(w.x,w.y+trainGroup.position.y,w.z-zc);g.rotation.set(0,0,0);act.add(g);
const ang=(R()-.5)*.8;z.dir=new THREE.Vector2(Math.cos(ang),Math.sin(ang));
z.v=z.fate==='caught'?5.0:7.3;z.vy=1.5;z.mode='jump';z.ph=0;}
function walkTo(c,x,z,v,dt){const p=c.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
if(d>.3){p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;turn(c.g,dx,dz,dt);c.ph+=dt*v*5;posePerson(c.P,'walk',c.ph,.6);}
else posePerson(c.P,'walk',0,0);
p.y+=(GY(p.x,p.z)-p.y)*Math.min(1,dt*10);return d;}
function updZ(dt,s,zc,active){
sp.forEach(z=>{const g=z.g,P=z.P;
if(z.mode==='approach'){z.t=Math.min(1,z.t+dt/2.5);const e=z.t*z.t*(3-2*z.t),px=g.position.x,pz=g.position.z;
g.position.lerpVectors(z.a,z.b,e);
if(z.t<.65){turn(g,g.position.x-px,g.position.z-pz,dt);z.ph+=dt*11;posePerson(P,'run',z.ph);}
else{g.rotation.y+=(z.face-g.rotation.y)*Math.min(1,dt*8);z.ph+=dt*6;posePerson(P,'climb',z.ph);}
if(z.t>=1)z.mode='hang';}
else if(z.mode==='hang'){z.h+=dt;posePerson(P,'hang',z.h*3);g.rotation.y+=(z.face-g.rotation.y)*Math.min(1,dt*8);
if(s.speed>95&&z.h>4){z.mode='fall';z.vy=2;msg('Зацепер сорвался с поезда!');}
else if(active){
if(z.rt>0){z.rt-=dt;if(z.rt<=0)startFlee(z,zc);}
else{for(const c of cops){if(c.mode!=='walkin')continue;
const d=Math.hypot(c.g.position.x-z.b.x,c.g.position.z-(z.b.z-zc));
if(d<14){sp.forEach(q=>{if(q.mode==='hang'&&q.rt===0)q.rt=.2+R()*1.0;});msg('Зацеперы заметили полицию и бегут!');break;}}}}}
else if(z.mode==='fall'){z.vy-=20*dt;g.position.y+=z.vy*dt;g.position.x-=3*dt;g.rotation.z+=3*dt;z.ph+=dt*9;posePerson(P,'fall',z.ph);if(g.position.y<-1)z.dead=1;}
else if(z.mode==='jump'){z.vy-=22*dt;g.position.y+=z.vy*dt;g.position.x+=z.dir.x*z.v*.6*dt;g.position.z+=z.dir.y*z.v*.6*dt;z.ph+=dt*8;posePerson(P,'fall',z.ph);
if(g.position.y<=0){g.position.y=0;z.mode='run';}}
else if(z.mode==='run'){g.position.x+=z.dir.x*z.v*dt;g.position.z+=z.dir.y*z.v*dt;turn(g,z.dir.x,z.dir.y,dt);z.ph+=dt*z.v*2.4;posePerson(P,'run',z.ph);
if(g.position.x>48){z.mode='gone';g.visible=false;msg('Зацепер скрылся в поле!');}}
else if(z.mode==='cuffed'){posePerson(P,'cuffed',0);}
});
sp=sp.filter(z=>{if(z.dead){z.g.parent&&z.g.parent.remove(z.g);return false;}return true;});}
function updCops(dt,zc,active){
cops.forEach(c=>{const g=c.g,p=g.position;
if(!active&&c.mode==='walkin')c.mode='return';
if(c.mode==='walkin'){
const h=sp.filter(z=>z.mode==='hang'||z.mode==='approach');
if(!h.length){c.mode=sp.some(z=>z.mode==='jump'||z.mode==='run')?'chase':'return';}
else{let best=null,bd=1e9;h.forEach(z=>{const d=Math.abs(p.z-(z.b.z-zc));if(d<bd){bd=d;best=z;}});walkTo(c,-3.2,best.b.z-zc,2.1,dt);}}
else if(c.mode==='chase'){
let z=c.prey;
if(!z||(z.mode!=='run'&&z.mode!=='jump')){z=null;let bd=1e9;
sp.forEach(q=>{if(q.mode==='run'||q.mode==='jump'){const d=Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)+(q.chaser&&q.chaser!==c?30:0);if(d<bd){bd=d;z=q;}}});
c.prey=z;if(z&&!z.chaser)z.chaser=c;}
if(!z){c.mode='return';}
else{const dx=z.g.position.x-p.x,dz=z.g.position.z-p.z,d=Math.hypot(dx,dz)+1e-6,v=z.fate==='caught'?8.4:5.2;
p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;p.y+=(GY(p.x,p.z)-p.y)*Math.min(1,dt*10);turn(g,dx,dz,dt);c.ph+=dt*v*2.4;posePerson(c.P,'run',c.ph);
if(z.fate==='caught'&&z.mode==='run'&&d<1.2){z.mode='cuffed';z.cop=c;c.mode='cuff';c.timer=1.6;msg('Полиция задержала зацепера!');}}}
else if(c.mode==='cuff'){c.timer-=dt;posePerson(c.P,'grab',c.timer*4);
if(c.prey){turn(g,c.prey.g.position.x-p.x,c.prey.g.position.z-p.z,dt);}
if(c.timer<=0){c.mode='escort';c.exitZ=p.z>0?60:-60;if(c.prey)c.prey.mode='escort';}}
else if(c.mode==='escort'){
walkTo(c,-3.2,c.exitZ,1.7,dt);const z=c.prey;
if(z){const f=new THREE.Vector2(Math.sin(g.rotation.y),Math.cos(g.rotation.y));
z.g.position.set(p.x-f.x*1.05,p.y,p.z-f.y*1.05);z.g.rotation.y=g.rotation.y;posePerson(z.P,'walk',c.ph,.5);cuff(z.P);}
if(Math.abs(p.z)>=Math.abs(c.exitZ)-.6){caughtN++;msg('Задержано зацеперов: '+caughtN);g.visible=false;if(z){z.g.visible=false;z.mode='gone';}c.mode='idle';}}
else if(c.mode==='return'){const d=walkTo(c,-3.2,Math.max(-40,Math.min(40,p.z)),2.2,dt);if(d<.4)c.mode='idle';}
else if(c.mode==='idle'){c.ph+=dt;posePerson(c.P,'walk',0,0);turn(g,1,0,dt);c.P.head.rotation.y=Math.sin(c.ph*.6)*.5;}
});}
function updActors(dt,s){const zc=st.position.z+SZ,at=Math.abs(zc-s.len/2)<40&&s.speed<.5&&s.go;
if(at&&!atSt){atSt=true;spawn(s,zc);} if(s.speed>3){atSt=false;copT=-1;}
if(copT>0){copT-=dt;if(copT<=0&&atSt)spawnCops();}
const active=atSt&&s.speed<3;
updZ(dt,s,zc,active);updCops(dt,zc,active);updPeople(dt);}

// ---- встречный поезд ----
const on=new THREE.Group(); scene.add(on);
for(let i=0;i<4;i++)B(2.9,3.2,13.5,M(i?0x1565c0:0x00695c),0,2.1,-i*14.1-6.7,on);
B(2.3,1.1,.05,dark,0,2.9,.1,on);
let oz=-700, oTimer=3;

// ---- машины ----
const cars=[], carG=new THREE.Group(); scene.add(carG); let carModel=false;
function mkCar(){const g=new THREE.Group();
B(1.8,.7,4.2,M([0xc62828,0x1565c0,0xf9a825,0xeeeeee,0x2e7d32,0x6a1b9a][(R()*6)|0]),0,.7,0,g);B(1.6,.6,2.2,dark,0,1.3,-.2,g);
[-.9,.9].forEach(x=>[-1.3,1.3].forEach(z=>B(.25,.6,.6,M(0x111111),x,.3,z,g)));return g;}
function buildCars(){while(carG.children.length)carG.remove(carG.children[0]);cars.length=0;const src=loaded['car.glb'];
for(let i=0;i<8;i++){const lane=i%2;let m;
if(src){m=fit(src,false);m.scale.setScalar(4.2/m.userData.len);}else m=mkCar();
m.rotation.y=lane?Math.PI:0;const o=new THREE.Group();o.add(m);carG.add(o);
cars.push({o,x:lane?21:17,vz:lane?12+R()*8:-(12+R()*8),z:-400+R()*600});}}
buildCars(); ensure('car.glb');

// ---- дождь ----
const N=2000,X=[],Y=[],Z=[],P=new Float32Array(N*6);
for(let i=0;i<N;i++){X.push((R()-.5)*80);Y.push(R()*30);Z.push((R()-.5)*80);}
const rg=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xaaccee,transparent:true,opacity:.5}));
rg.geometry.setAttribute('position',new THREE.BufferAttribute(P,3)); rg.frustumCulled=false; rg.visible=false; scene.add(rg);
let rain=0,rainOn=false; const sky=new THREE.Color(0x87CEEB),grey=new THREE.Color(0x66727c);
const rb=document.createElement('button'); rb.textContent='🌧 Дождь';
rb.style.cssText='position:fixed;top:154px;right:10px;z-index:10;padding:10px 14px;border-radius:10px;border:2px solid rgba(255,255,255,.6);background:rgba(0,0,0,.6);color:#fff;font-size:14px;cursor:pointer';
rb.onclick=()=>{rainOn=!rainOn;}; document.body.appendChild(rb);

// ---- вывеска станции ----
{const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#0d47a1';x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='bold 64px Arial';x.textAlign='center';x.fillText('СТАНЦИЯ',256,88);
const m=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(-5.4,3.2,SZ);m.rotation.y=Math.PI/2;st.add(m);}
// ---- фара, облака, горы, вид из кабины, смена дня и ночи ----
const hl=new THREE.SpotLight(0xfff2cc,0,160,.5,.5,1);hl.position.set(0,2.6,-1);hl.target.position.set(0,.5,-70);scene.add(hl,hl.target);
const cl=[],cm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,fog:false});
for(let i=0;i<16;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const q=new THREE.Mesh(new THREE.SphereGeometry(14+R()*10,10,8),cm);q.scale.y=.45;q.position.set(j*16-24,R()*4,R()*10);g.add(q);}
g.position.set((R()-.5)*900,110+R()*40,-500+R()*800);scene.add(g);cl.push(g);}
const mc=new THREE.Color(0x6f8aa8),mm=new THREE.MeshBasicMaterial({color:0x6f8aa8,fog:false});
for(let i=0;i<22;i++){const a=i/22*Math.PI*2,h=90+R()*90,m=new THREE.Mesh(new THREE.ConeGeometry(110+R()*60,h,7),mm);m.position.set(Math.cos(a)*650,h/2-5,Math.sin(a)*650+40);scene.add(m);}
let fl=0;const nightC=new THREE.Color(0x070b18),white=new THREE.Color(0xffffff),grey2=new THREE.Color();

// встречный поезд из настоящих моделей
let onReal=false; 
function realOncoming(){ const l=loaded['2te116-.glb'], w=loaded['gruzovoy_vagon.glb']; if(onReal||!l||!w) return; onReal=true;
while(on.children.length) on.remove(on.children[0]);
const a=fit(l,true); on.add(a); let z=-a.userData.len/2;
for(let i=0;i<5;i++){ const c=fitLen(w,8.8,Math.PI/2); z-=c.userData.len/2+.7; c.position.z=z; on.add(c); z-=c.userData.len/2; } }
return {update(dt,now,dv,trav){
realOncoming();
const s=S();
curve=(s.hasRail?1:0)*Math.max(-1,Math.min(1,1.8*Math.sin(trav/1100)));
strips.forEach(q=>{const gz=q.g.position.z;q.g.children.forEach(c=>{const u=c.userData;
if(u.bx===undefined){u.bx=c.position.x;u.by=c.rotation.y;}
const z=gz+c.position.z;c.position.x=u.bx+bx(z);c.rotation.y=u.by+by(z);});});
// встречный
if(oTimer>0){oTimer-=dt;on.visible=false;if(oTimer<=0){oz=-700;on.visible=true;}}
else{oz+=dv+35*VIS*dt;on.position.set(4.5+bx(oz-28),0,oz);on.rotation.y=by(oz-28);
if(oz-56>s.len+200){oTimer=10+R()*25;}}
// машины
if(!carModel&&loaded['car.glb']){carModel=true;buildCars();}
cars.forEach(c=>{c.z+=dv+c.vz*VIS*dt;if(c.z>250)c.z-=650;if(c.z<-400)c.z+=650;
c.o.position.set(c.x+rdx(c.z-rd.position.z)+bx(c.z),0,c.z);c.o.rotation.y=by(c.z);});
updActors(dt,s);
// дождь
rain+=((rainOn?1:0)-rain)*Math.min(1,dt*.8);
const dayK=Math.max(0,Math.min(1,.5+Math.sin(now/150000+1)*1.1));
fl=Math.max(0,fl-dt*3);if(rain>.6&&R()<dt*.15)fl=1;
scene.background.copy(nightC).lerp(sky,dayK).lerp(grey2.copy(grey).multiplyScalar(.15+.85*dayK),rain).lerp(white,fl*.5);
scene.fog.color.copy(scene.background);
hemi.intensity=.15+.85*dayK*(1-.4*rain)+fl*2;sun.intensity=.9*dayK*(1-.65*rain);
hl.intensity=2.2*(1-dayK)+.6*rain+.25;mm.color.copy(mc).multiplyScalar(.12+.88*dayK);cm.color.setScalar(.15+.85*dayK);
cl.forEach(g=>{g.position.z+=dt*2+dv*.05;if(g.position.z>400)g.position.z=-500;});
rg.visible=rain>.03;
if(rg.visible){rg.position.copy(camera.position);rg.material.opacity=.5*rain;
for(let i=0;i<N;i++){Y[i]-=40*dt;Z[i]+=dv;
if(rg.position.y+Y[i]<0)Y[i]=30;if(Z[i]>40)Z[i]-=80;
const k=i*6;P[k]=X[i];P[k+1]=Y[i];P[k+2]=Z[i];P[k+3]=X[i];P[k+4]=Y[i]+1.2;P[k+5]=Z[i]-Math.min(dv*.5,1.5);}
rg.geometry.attributes.position.needsUpdate=true;}
}};
}
