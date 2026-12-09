// extras.js — дополнения к железнодорожному симулятору
function initExtras(G){
const {THREE,scene,camera,strips,trainGroup,strip,ensure,loaded,fit,VIS,hemi,sun,S,msg}=G;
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

// ---- дорога ----
const rd=strip(8), asp=M(0x333333), dsh=M(0xffffff);
for(let z=-520;z<200;z+=8){const t=new THREE.Group();B(9,.06,8.1,asp,0,.03,0,t);B(.18,.07,3,dsh,0,.07,0,t);t.position.set(19,0,z);rd.add(t);}

// ---- мост над рекой ----
const br=strip(1300), BZ=-700, steel=M(0x607d8b);
B(800,.02,60,M(0x2a6fb0),0,.02,BZ,br); B(10,.12,70,M(0x424242),2.2,.1,BZ,br);
[-2.9,7.3].forEach(x=>{B(.25,.25,70,steel,x,3,BZ,br);B(.25,.25,70,steel,x,.3,BZ,br);
for(let z=-35;z<=35;z+=5)B(.18,2.8,.18,steel,x,1.6,BZ+z,br);});

// ---- станция с людьми ----
const st=strip(900), SZ=-400;
B(3.2,.9,100,M(0x9e9e9e),-3.8,.45,SZ,st); B(.15,.02,100,M(0xffeb3b),-2.35,.91,SZ,st);
B(3.4,.2,60,M(0xb71c1c),-4,4.2,SZ,st);
for(let z=-25;z<=25;z+=12.5)B(.2,3.4,.2,M(0x555555),-5.3,2.6,SZ+z,st);
const ppl=[];for(let i=0;i<24;i++){const p=person([0x1565c0,0x2e7d32,0x6a1b9a,0xf9a825,0xc62828][i%5]);p.position.set(-3.8+(R()-.5)*1.8,.9,SZ+(R()-.5)*90);p.userData.v=(R()-.5)*1.2;ppl.push(p);st.add(p);}

// ---- зацеперы ----
let sp=[], atSt=false;
function spawn(s,zc){sp.forEach(p=>trainGroup.remove(p));sp=[];const n=2+((R()*2)|0);
for(let i=0;i<n;i++){const k=(R()*3)|0;
const tz=k===0?-.45:k===2?s.len+.45:s.len*(1+((R()*s.wagons)|0))/(s.wagons+1);
const p=person([0xff6f00,0x212121,0xd32f2f][i%3]);
p.userData={t:0,a:new THREE.Vector3(-3.6,.6,Math.max(zc-45,Math.min(zc+45,tz))),b:new THREE.Vector3(k===1?-1.75:0,.9,tz)};
p.position.copy(p.userData.a);trainGroup.add(p);sp.push(p);}
msg('Зацеперы цепляются к составу!');}
function updSp(dt,s){const zc=st.position.z+SZ, at=Math.abs(zc-s.len/2)<40&&s.speed<.5&&s.go;
if(at&&!atSt){atSt=true;spawn(s,zc);} if(s.speed>3) atSt=false;
sp.forEach(p=>{const u=p.userData;
if(u.fall){u.vy-=20*dt;p.position.y+=u.vy*dt;p.position.x-=3*dt;p.rotation.z+=3*dt;if(p.position.y<-1)u.dead=1;return;}
if(u.t<1){u.t=Math.min(1,u.t+dt/2.5);p.position.lerpVectors(u.a,u.b,u.t*u.t*(3-2*u.t));}
else if(s.speed>95&&(u.h=(u.h||0)+dt)>4){u.fall=1;u.vy=2;msg('Зацепер сорвался с поезда!');}});
sp=sp.filter(p=>{if(p.userData.dead){trainGroup.remove(p);return false;}return true;});}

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
rb.style.cssText='position:fixed;top:60px;right:10px;z-index:10;padding:10px 14px;border-radius:10px;border:2px solid rgba(255,255,255,.6);background:rgba(0,0,0,.6);color:#fff;font-size:14px;cursor:pointer';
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
const cb=document.createElement('button');cb.textContent='🎥 Кабина';cb.style.cssText=rb.style.cssText.replace('top:60px','top:110px');
cb.onclick=()=>{window.CAB=!window.CAB;cb.textContent=window.CAB?'🎥 Снаружи':'🎥 Кабина';};document.body.appendChild(cb);
let fl=0;const nightC=new THREE.Color(0x070b18),white=new THREE.Color(0xffffff),grey2=new THREE.Color();

return {update(dt,now,dv,trav){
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
c.o.position.set(c.x+bx(c.z),0,c.z);c.o.rotation.y=by(c.z);});
updSp(dt,s);
// дождь
rain+=((rainOn?1:0)-rain)*Math.min(1,dt*.8);
const dayK=Math.max(0,Math.min(1,.5+Math.sin(now/150000+1)*1.1));
fl=Math.max(0,fl-dt*3);if(rain>.6&&R()<dt*.15)fl=1;
scene.background.copy(nightC).lerp(sky,dayK).lerp(grey2.copy(grey).multiplyScalar(.15+.85*dayK),rain).lerp(white,fl*.5);
scene.fog.color.copy(scene.background);
hemi.intensity=.15+.85*dayK*(1-.4*rain)+fl*2;sun.intensity=.9*dayK*(1-.65*rain);
hl.intensity=2.2*(1-dayK)+.6*rain+.25;mm.color.copy(mc).multiplyScalar(.12+.88*dayK);cm.color.setScalar(.15+.85*dayK);
cl.forEach(g=>{g.position.z+=dt*2+dv*.05;if(g.position.z>400)g.position.z=-500;});
ppl.forEach(p=>{p.position.z+=p.userData.v*dt;if(p.position.z>SZ+45||p.position.z<SZ-45)p.userData.v*=-1;});
rg.visible=rain>.03;
if(rg.visible){rg.position.copy(camera.position);rg.material.opacity=.5*rain;
for(let i=0;i<N;i++){Y[i]-=40*dt;Z[i]+=dv;
if(rg.position.y+Y[i]<0)Y[i]=30;if(Z[i]>40)Z[i]-=80;
const k=i*6;P[k]=X[i];P[k+1]=Y[i];P[k+2]=Z[i];P[k+3]=X[i];P[k+4]=Y[i]+1.2;P[k+5]=Z[i]-Math.min(dv*.5,1.5);}
rg.geometry.attributes.position.needsUpdate=true;}
}};
}
