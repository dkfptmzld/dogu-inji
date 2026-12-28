// 뒤죽박죽 의자 더미: 의자 24개를 하나씩 떨어뜨려 실제로 쌓이는 자세를 구한다
import R from '@dimforge/rapier3d-compat'; import fs from 'fs'; await R.init();
const LEG=.55,SEAT=.08,BACK=.62,CW=.86,e=CW/2-.05;
const B=[]; const b=(w,h,d,x,y,z)=>B.push([w/2,h/2,d/2,x,y,z]);
[[-e,-e],[e,-e],[-e,e],[e,e]].forEach(([x,z])=>b(.08,LEG,.08,x,LEG/2,z)); b(CW,SEAT,CW,0,LEG+SEAT/2,0);
[-e,e].forEach(x=>b(.08,BACK,.08,x,LEG+SEAT+BACK/2,-e)); [.3,.62].forEach(f=>b(CW-.1,.09,.07,0,LEG+SEAT+BACK*f,-e)); b(CW,.1,.09,0,LEG+SEAT+BACK-.04,-e);
function run(seed){ let s=seed*7919+13; const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const w=new R.World({x:0,y:-9.8,z:0}); w.timestep=1/120; w.createCollider(R.ColliderDesc.cuboid(20,.5,20).setTranslation(0,-.5,0).setFriction(1.2));
 const L=[]; const add=(x,y,z,q)=>{const rb=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(q).setLinearDamping(.6).setAngularDamping(2).setCcdEnabled(true));
  B.forEach(([a,c,d,px,py,pz])=>w.createCollider(R.ColliderDesc.cuboid(a,c,d).setTranslation(px,py,pz).setFriction(1.1).setRestitution(0).setDensity(1),rb)); L.push(rb);};
 const q=(yaw,ax,az,t)=>{ // yaw 다음 기울임
  const sy=Math.sin(yaw/2),cy=Math.cos(yaw/2),n=Math.hypot(ax,az)||1,st=Math.sin(t/2)/n,ct=Math.cos(t/2); const A={x:ax*st,y:0,z:az*st,w:ct},C={x:0,y:sy,z:0,w:cy};
  return {w:A.w*C.w-A.y*C.y,x:A.x*C.w-A.z*C.y,y:A.w*C.y+A.y*C.w,z:A.z*C.w+A.x*C.y};};
 [[-1,-.5],[0,-.55],[1,-.5],[-.95,.5],[.05,.5],[1,.5]].forEach(([x,z])=>add(x+(r()-.5)*.06,0.002,z+(r()-.5)*.06,q(Math.floor(r()*4)*Math.PI/2+(r()-.5)*.3,1,0,0)));
 for(let i=0;i<60;i++)w.step();
 for(let k=6;k<24;k++){ const top=Math.max(...L.map(o=>o.translation().y)); const rad=.75*(1-(k-6)/22), a=r()*6.28;
  const inv=r()<.4; add(Math.cos(a)*rad*r(),top+1.7+(inv?.9:0),Math.sin(a)*rad*r()*.8,q(r()*6.28,r()-.5,r()-.5,(inv?Math.PI:0)+(r()-.5)*.9)); for(let i=0;i<260;i++)w.step(); }
 for(let i=0;i<600;i++)w.step();
 const P=L.map(o=>{const t=o.translation(),q=o.rotation(); return [t.x,t.y,t.z,q.x,q.y,q.z,q.w].map(v=>+v.toFixed(3));});
 // 의자 중심(앉는 판) 위치로 평가
 const C=L.map(o=>{const t=o.translation(),q=o.rotation(),y=.6; return [t.x+2*(q.x*q.y-q.w*q.z)*y,t.y+(1-2*(q.x*q.x+q.z*q.z))*y,t.z+2*(q.y*q.z+q.w*q.x)*y];});
 const h=Math.max(...C.map(c=>c[1])), out=C.filter(c=>Math.hypot(c[0],c[2])>1.9).length, avg=C.reduce((a,c)=>a+c[1],0)/24; return {seed,h,out,avg,P,score:h+avg*1.5-out*.5}; }
let best=[]; const t0=Date.now(); for(let i=1;i<400&&Date.now()-t0<50000;i++){best.push(run(i));} best.sort((a,b)=>b.score-a.score);
console.log(best.length,best.slice(0,4).map(b=>[b.seed,b.h.toFixed(2),b.out,b.avg.toFixed(2)])); fs.writeFileSync('pile.json',JSON.stringify(best[0].P));
