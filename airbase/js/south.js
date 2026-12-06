// ---- 남서쪽 알러트 (13R 서쪽 끝 남쪽): F-22 ×2(서쪽 끝, 세로로 두 동 · 동쪽을 봄) · F-35 ×4(남쪽 한 줄 · 북쪽을 봄)
// 대각선 대기실이 F-22 2번 격납고 남쪽 벽과 F-35 1번 격납고 서쪽 벽에 직접 붙어 있고, 이웃한 격납고끼리는 옆문 + 짧은 통로로 이어짐 → 조종사가 대기실에서 실내로 곧장 뛰어감
// 격납고: 골함석 벽 + 높은 아치 지붕 + 콘크리트 기단 + 채광창 띠 + 바깥으로 열리는 두 짝 대형 문(경고 줄무늬) · 문 위 간판 · 경광등 · 투광등 · 문 옆 제어반(E로 개폐)
const SA_F22=[[-1478,603],[-1478,631]],SA_F35=[-1372,-1348,-1324,-1300].map(x=>[x,700]),SA_PANELS=[];
const saMetT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#868b82';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=10){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(i,0,2,h);g.fillStyle='rgba(255,255,255,.09)';g.fillRect(i+2,0,2,h);}stain(g,w,h,10,'rgba(62,58,48,A)',.2);speck(g,w,h,1500,.08);},[6,1.8]);
const saDoorT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#7c837d';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=32){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(i,0,3,h);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(i+3,0,2,h);}
  for(let j=1;j<4;j++){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,j*h/4-2,w,4);}for(let i=-h;i<w;i+=26){g.fillStyle='#e0b020';g.beginPath();g.moveTo(i,h);g.lineTo(i+13,h);g.lineTo(i+13+22,h-22);g.lineTo(i+22,h-22);g.fill();}
  g.fillStyle='#1d1f20';for(let i=-h;i<w;i+=26){g.beginPath();g.moveTo(i+13,h);g.lineTo(i+26,h);g.lineTo(i+26+22,h-22);g.lineTo(i+13+22,h-22);g.fill();}stain(g,w,h,6,'rgba(50,45,38,A)',.18);});
// 남쪽 알러트 격납고 벽 · 지붕: 거푸집 자국(패널 이음 · 타이 구멍) · 빗물 얼룩이 있는 노출 콘크리트 (북쪽 알러트처럼 단단해 보이게)
const saConcT=canvasTex(512,512,(g,w,h)=>{concDraw(g,w,h);g.fillStyle='rgba(30,30,28,.28)';for(let i=1;i<4;i++)g.fillRect(0,i*h/4-1,w,3);for(let i=1;i<3;i++)g.fillRect(i*w/3-1,0,3,h);
  g.fillStyle='rgba(25,25,22,.45)';for(let i=0;i<6;i++)for(let j=0;j<8;j++){g.beginPath();g.arc(w/12+i*w/6,h/16+j*h/8,3.2,0,7);g.fill();}
  for(let i=0;i<26;i++){const x=Math.random()*w,l=h*(.15+Math.random()*.5),gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,'rgba(48,46,40,.22)');gr.addColorStop(1,'rgba(48,46,40,0)');g.fillStyle=gr;g.fillRect(x,0,3+Math.random()*7,l);}},[2.5,1.1]);
const saPoolM=new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}),color:0xfff0d8,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false});
// sd: 옆문 [[옆(-1 · 1), 깊이 lz], ...] — 사람 문(폭 1.8 · 높이 2.4)
function sHangar(x,z,ry,W,D,Hh,Do,nm,tag,sd=[]){const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;scene.add(G);
  const wM=M(0xe2ded4,.93,0,{map:saConcT}),cM=M(0xb7b2a6,.92,0),fM=M(0x3a4046,.5,.55),dM=M(0xffffff,.55,.45,{map:saDoorT}),rM=M(0xa9a59b,.95,0,{map:saConcT}),
    sk=M(0xcfe0e6,.2,.1,{transparent:true,opacity:.55,emissive:0x8a9aa0,emissiveIntensity:.15}),bandM=M(0x24405e,.6,.2),Rf=3.2;
  const b=(w,h,d,m,px,py,pz)=>box(w,h,d,m,px,py,pz,G);
  G.updateMatrixWorld(true);const wpt=(lx,lz)=>{const v=G.localToWorld(new THREE.Vector3(lx,0,lz));return [v.x,v.z];},eb=(x0,x1,z0,z1)=>{const a=wpt(x0,z0),c=wpt(x1,z1);extBoxes.push([Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[1],c[1])]);};
  for(const s of[-1,1]){const dz=sd.filter(q=>q[0]===s).map(q=>q[1]).sort((a,c)=>a-c),cuts=[-D/2,...dz.flatMap(q=>[q-.9,q+.9]),D/2];
    for(let i=0;i<cuts.length;i+=2){const z0=cuts[i],z1=cuts[i+1];if(z1-z0<.05)continue;b(1.1,Hh,z1-z0,wM,s*W/2,Hh/2,(z0+z1)/2);b(.9,.9,z1-z0,cM,s*(W/2+.1),.45,(z0+z1)/2);eb(s*W/2-.4,s*W/2+.4,z0,z1);}
    for(const q of dz){b(.45,Hh-2.4,1.8,wM,s*W/2,(Hh+2.4)/2,q);b(.6,.18,2.3,fM,s*(W/2+.1),2.5,q);for(const e of[-1,1])b(.6,2.5,.15,fM,s*(W/2+.1),1.25,q+e*1);}
    b(1.6,Hh+.6,1.8,wM,s*(W/2+.2),(Hh+.6)/2,-D/2);for(let k=-2;k<=2;k++)b(.7,Hh-.2,1.1,wM,s*(W/2+.75),(Hh-.2)/2,k*D/5);   // 두꺼운 앞기둥 · 옆벽 콘크리트 부벽
    b(.12,.5,D-2,M(0x5a5d58,.9,0),s*(W/2+.56),Hh-.6,0);}
  b(W,Hh,1.1,wM,0,Hh/2,D/2);b(W+.6,.9,1.4,cM,0,.45,D/2+.2);eb(-W/2,W/2,D/2-.3,D/2+.6);
  b(W+3.2,Hh-Do+.6,1.6,wM,0,(Hh+Do+.6)/2,-D/2);b(W+3.2,.45,2.2,wM,0,Hh+.35,-D/2-.4);b(W-.6,.35,.6,fM,0,Do+.2,-D/2-.6);b(W+.2,.22,1.62,M(0xe0b020,.6,.1),0,Do+.72,-D/2-.01);
  // 평평한 직사각형 지붕: 지붕판 + 가장자리 파라펫 + 옥상 공조기 · 환기구
  const roof=b(W+1.4,.6,D+1.6,rM,0,Hh+.3,-.2);
  for(const s of[-1,1]){b(.6,.8,D+1.6,wM,s*(W/2+.7),Hh+1,-.2);b(W+2,.8,.6,wM,0,Hh+1,s<0?-D/2-1.1:D/2+.7);}
  for(const s of[-1,1]){b(2.6,1.5,1.8,M(0x9aa0a2,.6,.4),s*W/5,Hh+1.35,D/4);b(2.2,.12,1.4,fM,s*W/5,Hh+2.15,D/4);}
  for(let k=0;k<3;k++){const v=cyl(.35,.45,.8,fM,10);v.position.set((k-1)*W/4,Hh+1,-D/6);G.add(v);}
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W-.5,D-.5),concMat(W,D));fl.rotation.x=-PI/2;fl.position.y=.015;G.add(fl);
  b(.22,.02,D-3,yLineM,0,.03,.5);b(3.4,.02,.3,yLineM,0,.03,-D/2+2.6);for(const s of[-1,1])b(.18,.02,D-2,M(0xc23a2a,.7,0),s*(W/2-1.4),.03,0);
  // 실내 천장: 철골 트러스(상현재 · 하현재 · 사재) · 환기 덕트
  const tsM=M(0x4a5056,.55,.6);for(let k=0;k<6;k++){const tz=-D/2+1.5+k*(D-3)/5;b(W-.5,.45,.25,tsM,0,Hh-.25,tz);b(W-.5,.18,.18,tsM,0,Hh-1.6,tz);
    for(let i=0;i<8;i++){const t=b(.12,1.5,.12,tsM,-W/2+1+(i+.5)*(W-2)/8,Hh-.95,tz);t.rotation.z=i%2?.45:-.45;}}
  for(const s of[-1,1])b(.9,.9,D-2,M(0x9ca3a8,.45,.7),s*W/3.2,Hh-2.3,0);
  // 고천장 LED 조명(하우징 + 발광판 + 빛기둥) · 바닥에 떨어지는 빛 웅덩이
  const coneG=new THREE.CylinderGeometry(.5,3,Hh-2.2,20,1,true),poolG=new THREE.PlaneGeometry(7,7);
  for(const lx of[-W/4,0,W/4])for(const lz of[-D/3,0,D/3]){b(1.5,.25,1.5,housM,lx,Hh-2.05,lz);b(1.3,.05,1.3,lampM,lx,Hh-2.2,lz);
    const c=new THREE.Mesh(coneG,hazeM);c.position.set(lx,(Hh-2.2)/2,lz);G.add(c);const pl=new THREE.Mesh(poolG,saPoolM);pl.rotation.x=-PI/2;pl.position.set(lx,.03,lz);G.add(pl);}
  // 벽면 LED 띠 · 벽등 · 뒷벽 정비 장비(공구함 · 소화기 · 호스릴) · 대형 벽면 표지
  for(const s of[-1,1]){b(.08,.14,D-2,lampM,s*(W/2-.3),Hh-3,0);for(let k=-1;k<=1;k++){b(.3,.4,.5,housM,s*(W/2-.45),4.2,k*D/3);b(.05,.3,.4,lampM,s*(W/2-.62),4.2,k*D/3);}}
  for(let i=0;i<4;i++){const tx=-W/2+2+i*1.3;b(1.2,1.6,.6,M(0xb3262a,.45,.35),tx,.8,D/2-.6);b(1.15,.05,.55,M(0x9aa0a2,.4,.7),tx,1.62,D/2-.6);}
  for(const s of[-1,1]){const e=cyl(.13,.13,.6,M(0xc8201a,.4,.2),10);e.position.set(s*(W/2-.5),.7,D/2-3);G.add(e);const r=cyl(.45,.45,.25,M(0xd0a81c,.5,.3),16);r.rotation.z=PI/2;r.position.set(s*(W/2-.4),1.8,D/2-5);G.add(r);}
  {const mt=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#1c2128';g.fillRect(0,0,w,h);g.fillStyle='#e0b020';g.fillRect(0,0,w,14);g.fillRect(0,h-14,w,14);g.fillStyle='#fff';g.font='bold 96px sans-serif';g.textAlign='center';g.fillText(tag,w/2,140);g.fillStyle='#e0b020';g.font='bold 40px sans-serif';g.fillText('QUICK REACTION ALERT · 5 MIN',w/2,206);});
    const mw=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(W*.7,16),4),new THREE.MeshBasicMaterial({map:mt}));mw.position.set(W/8,Hh-4.6,D/2-.25);mw.rotation.y=PI;G.add(mw);}
  for(const s of[-1,1]){b(.7,.3,.4,lampM,s*(W/2-1.4),Do+.75,-D/2-.6);b(1.1,2.2,.08,M(0x2a3138,.4,.4),s*(W/2+.27),1.1,D/2-2);
    const pq=wpt(s*(W/2+2.5),-D/2-6),p=cyl(.1,.13,9,steelM,8);p.position.set(pq[0],4.5,pq[1]);scene.add(p);const hq=wpt(s*(W/2+1.9),-D/2-6.4),h=box(.9,.35,.5,lampM,hq[0],9,hq[1]);h.rotation.y=ry;}
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),abeaconM);bc.position.set(W/2-.8,Hh+1.55,-D/2-.4);G.add(bc);
  hangarProps(G,W,D,Hh);
  // 접이식 상승 문(바이폴드): 윗판은 문틀 위 경첩, 아랫판은 윗판 아래 끝에 경첩 — 열리면 가운데가 앞으로 꺾이며 올라가 두 판이 포개진 채 앞으로 튀어나온 차양이 됨
  const dw=W-.8,hh=Do/2,zf=-D/2-.35,leaves=[],pan=(up)=>{const p=new THREE.Group();const l=new THREE.Mesh(new THREE.BoxGeometry(dw,hh,.3),dM);l.position.set(0,-hh/2,-.15);l.castShadow=true;p.add(l);
      for(const fy of[.12,.5,.88]){const r=new THREE.Mesh(new THREE.BoxGeometry(dw,.16,.12),fM);r.position.set(0,-hh*fy,-.33);p.add(r);};   // 가로 보강재
      for(const fx of[-.5,-.25,0,.25,.5]){const r=new THREE.Mesh(new THREE.BoxGeometry(.16,hh,.1),fM);r.position.set(fx*(dw-.2),-hh/2,-.34);p.add(r);};   // 세로 프레임
      if(up)for(const fx of[-.3,.3]){const wd=new THREE.Mesh(new THREE.BoxGeometry(dw*.16,.6,.32),M(0x2b3a46,.15,.7));wd.position.set(fx*dw,-hh*.45,-.15);p.add(wd);}
      else for(const fx of[-.42,0,.42]){const h=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.2),M(0x8a8f92,.4,.7));h.position.set(fx*dw,-.05,-.2);p.add(h);}   // 접히는 경첩
      G.add(p);return p;};
  const pU=pan(true),pL=pan(false);pU.position.set(0,Do,zf);
  const arms=[-1,1].map(s=>{const a=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,1),M(0x8a8f92,.4,.7));G.add(a);return [a,s];});   // 양옆 유압 실린더(문틀 → 접힘 지점)
  shadows(G);roof.receiveShadow=true;
  PAVES.push((()=>{const a=wpt(-W/2,-D/2),c=wpt(W/2,D/2);return [Math.min(a[0],c[0]),Math.max(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[1],c[1])];})());
  const rot=Math.abs(Math.sin(ry))>.5,H={x,z,W,D,ex:rot?[D/2,W/2]:[W/2,D/2],nm,d:0,dT:0,sp:7,leaves,setLeaves(){const th=Math.min(this.d,1)*PI/2*.985,fy=Do-hh*Math.cos(th),fz=zf-hh*Math.sin(th);
    pU.rotation.x=th;pL.position.set(0,fy,fz);pL.rotation.x=-th;
    for(const [a,s] of arms){const ax=s*(dw/2+.25),y0=Do*.45,z0=zf+.3,dy=fy-y0,dz=fz-z0,L=Math.hypot(dy,dz);a.position.set(ax,(y0+fy)/2,(z0+fz)/2);a.scale.z=L;a.rotation.x=-Math.atan2(dy,dz);}}};H.setLeaves();BH.push(H);
  {b(.8,1.3,.4,M(0xe3b21f,.6,.2),W/2+1.8,1.25,-D/2-1.3);b(.5,.3,.05,M(0x2a7a2a,.4,.3),W/2+1.8,1.5,-D/2-1.53);b(.2,1,.2,steelM,W/2+1.8,.5,-D/2-1.3);const q=wpt(W/2+1.8,-D/2-1.3);SA_PANELS.push({kind:'bhdoor',H,pos:new THREE.Vector3(q[0],1.45,q[1])});}
  return H;}
// 격납고 실내 장비(07호 엄체호처럼): 지상 전원 카트 · 무장 트레일러(미사일) · 질소/산소 카트 · 정비 스탠드 · 바퀴 고임목 · 공구 사물함 · 상황판 · 드럼통 팔레트 · 케이블 릴 · 바닥 접지점
let HPM=null;
function hangarProps(G,W,D,Hh){const Q=HPM||(HPM={y:M(0xd8b11e,.6,.2),g:M(0x4d5a46,.7,.2),k:M(0x26292c,.6,.4),s:M(0x9aa0a4,.4,.7),r:M(0xb3262a,.45,.35),w:M(0xe8e6e0,.6,.1),bl:M(0x2a5a8a,.5,.4),gr:M(0x2e6b3a,.5,.3),mi:M(0xe8e8e0,.5,.3),lk:M(0x6c7a86,.5,.5),pl:M(0x8a6a3a,.8,0),cn:M(0xff6a1a,.6,.1),rd:M(0xc23a2a,.7,0),wl:M(0xe8e6e0,.6,0),bt:null}),
    b=(w,h,d,m,px,py,pz)=>box(w,h,d,m,px,py,pz,G),yM=Q.y,gM=Q.g,kM=Q.k,sM=Q.s,rM=Q.r,wM=Q.w,
    whl=(px,pz,r=.28)=>{const c=cyl(r,r,.2,kM,12);c.rotation.z=PI/2;c.position.set(px,r,pz);G.add(c);},xL=-W/2+2.2,xR=W/2-2.2;
  // 지상 전원 카트(노랑, 바퀴 4) + 케이블
  b(1.5,1.1,2.4,yM,xL,.9,-D/2+6);b(1.3,.08,2.2,kM,xL,1.48,-D/2+6);for(const s of[-1,1])for(const t of[-1,1])whl(xL+s*.75,-D/2+6+t*.8);b(.08,.08,3,kM,xL+1.6,.05,-D/2+7.5);
  // 무장 트레일러: AIM-120 2발 · AIM-9 1발
  b(1.6,.15,3.6,gM,xR,.65,-D/2+7);for(const s of[-1,1])whl(xR+s*.8,-D/2+7,.25);b(.12,.12,1.4,gM,xR,.5,-D/2+4.6);
  for(const [dx,r,l] of[[-.4,.09,3.6],[.4,.09,3.6],[0,.065,2.9]]){const m=cyl(r,r,l,Q.mi,10);m.rotation.x=PI/2;m.position.set(xR+dx,.92+(dx?0:.2),-D/2+7);G.add(m);}
  // 질소 · 산소 카트(초록 · 회색 실린더)
  for(let i=0;i<3;i++){const c=cyl(.22,.22,1.6,i?Q.gr:sM,12);c.position.set(xL+.6*i-.3,1.05,D/2-6);G.add(c);}b(2,.2,.9,kM,xL+.3,.3,D/2-6);for(const s of[-1,1])whl(xL+.3+s*.9,D/2-6,.22);
  // 정비 스탠드(계단 + 발판 + 난간)
  {const x=xR-.2,z=D/2-7;for(let i=0;i<5;i++)b(1,.08,.35,yM,x,.35+i*.4,z-1+i*.32);b(1.2,.1,1.2,yM,x,2.2,z+.9);for(const s of[-1,1]){b(.06,1,.06,yM,x+s*.6,2.7,z+.9);b(.06,2.4,.06,yM,x+s*.6,1.2,z+1.5);}b(1.2,.06,.06,yM,x,3.2,z+.9);}
  // 바퀴 고임목 · 접지점 · 안전 콘
  for(const [cx,cz] of[[-1.6,-2],[1.6,-2],[0,4.2]])for(const t of[-1,1])b(.45,.25,.2,yM,cx,.13,cz+t*.5);
  b(.25,.04,.25,sM,2.4,.02,1);{const c=new THREE.Mesh(new THREE.ConeGeometry(.22,.7,12),Q.cn);c.position.set(0,.35,-D/2+2);G.add(c);}
  // 뒷벽: 조종사 · 정비사 사물함 · 상황판(편대 · 무장 · 정비 상태) · 드럼통 팔레트 · 케이블 릴
  for(let i=0;i<6;i++){b(.6,1.9,.5,Q.lk,W/2-2-i*.65,.95,D/2-.9);b(.04,.3,.02,sM,W/2-2.15-i*.65,1.1,D/2-1.16);}
  {const t=Q.bt||(Q.bt=canvasTex(512,256,(g,w,h)=>{g.fillStyle="#f2f2ee";g.fillRect(0,0,w,h);g.fillStyle='#1d3f72';g.fillRect(0,0,w,34);g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText('ALERT STATUS BOARD',12,24);
      g.strokeStyle='#888';for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,34+i*36);g.lineTo(w,34+i*36);g.stroke();}g.fillStyle='#222';g.font='18px sans-serif';
      [['A/C','READY'],['FUEL','FULL 100%'],['ARM','AIM-120 ×6 · AIM-9 ×2'],['PILOT','ON CALL'],['MX','NO DISCREP']].forEach(([a,c],i)=>{g.fillText(a,12,60+i*36);g.fillStyle=i===4?'#1a7a2a':'#222';g.fillText(c,150,60+i*36);g.fillStyle="#222";});}));
    const p=new THREE.Mesh(new THREE.PlaneGeometry(3,1.5),Q.bm||(Q.bm=new THREE.MeshBasicMaterial({map:t})));p.position.set(-W/2+4,2.2,D/2-.6);p.rotation.y=PI;G.add(p);b(3.2,1.7,.08,kM,-W/2+4,2.2,D/2-.52);}
  b(1.3,.15,1.3,Q.pl,-W/2+1.6,.08,D/2-3);for(let i=0;i<4;i++){const d=cyl(.29,.29,.9,i%2?rM:Q.bl,12);d.position.set(-W/2+1.3+(i%2)*.6,.6,D/2-3.3+(i>>1)*.6);G.add(d);}
  for(const s of[-1,1]){const r=cyl(.5,.5,.3,kM,16);r.rotation.z=PI/2;r.position.set(s*(W/2-.75),2.4,0);G.add(r);b(.1,.3,.3,yM,s*(W/2-.6),2.4,0);}
  // 바닥: 기체 정지선 · 안전 구역 빗금 · 소화기 카트
  b(W-4,.02,.15,Q.rd,0,.03,D/2-4);b(.12,.02,D-8,Q.wl,-W/2+4.5,.03,0);b(.12,.02,D-8,Q.wl,W/2-4.5,.03,0);
  {const e=cyl(.25,.25,1.1,rM,12);e.position.set(-W/2+1.4,.75,-D/2+3);G.add(e);b(.6,.1,.6,kM,-W/2+1.4,.2,-D/2+3);for(const s of[-1,1])whl(-W/2+1.4+s*.35,-D/2+3,.15);}}
// 짧은 덮개 통로 (두 점 사이, 축 정렬): 벽 두 줄 + 지붕
function saLink(x0,z0,x1,z1,w=2.4){const m=M(0x868b82,.75,.3,{map:saMetT}),r=M(0x4c5258,.7,.3),cx=(x0+x1)/2,cz=(z0+z1)/2,L=Math.hypot(x1-x0,z1-z0),alongX=Math.abs(x1-x0)>Math.abs(z1-z0);
  for(const s of[-1,1]){const bx=box(alongX?L:.25,3,alongX?.25:L,m,cx+(alongX?0:s*w/2),1.5,cz+(alongX?s*w/2:0));bx.castShadow=true;}box(alongX?L+.4:w+.6,.25,alongX?w+.6:L+.4,r,cx,3.1,cz);}
{pave(-1377.5,607.5,245,41,asphMat(245,41),-.02);pave(-1442.5,575,115,24,asphMat(115,24),-.021);pave(-1444,636,38,16,asphMat(38,16),-.0195);pave(-1336,657,96,58,asphMat(96,58),-.0195);
  line(-1446,606,-1262,606,.3,yLineM,-.008);line(-1262,606,-1250,594,.3,yLineM,-.008);line(-1250,594,-1240,NTWZ+10,.3,yLineM,-.008);line(-1388,602,-1388,587,.3,yLineM,-.008);
  SA_F22.forEach(([x,z],i)=>{line(x+15,z,x+32,z,.3,yLineM,-.008);line(x+32,z,-1430,606,.3,yLineM,-.008);SA_F22[i].H=sHangar(x,z,-PI/2,26,30,12,8.2,`F-22 알러트 격납고 ${i+1}`,`ALERT S${i+1} · F-22`,i?[[-1,12],[1,12]]:[[1,12]]);});
  SA_F35.forEach(([x,z],i)=>{line(x,z-14,x,606,.3,yLineM,-.008);SA_F35[i].H=sHangar(x,z,0,22,28,11.2,7.6,`F-35 알러트 격납고 ${i+1}`,`ALERT S${i+3} · F-35`,[...(i?[[-1,11]]:[[-1,11]]),...(i<3?[[1,11]]:[])]);});
  saLink(-1490,616.2,-1490,617.8);for(let i=0;i<3;i++){const x=SA_F35[i][0]+11;saLink(x+.2,711,x+1.8,711);}
  // 대각선 대기실 (F-22 2번 격납고 남쪽 벽 ↔ F-35 1번 격납고 서쪽 벽) + 양 끝 현관
  const A=[-1484,652],B=[-1392,707],cx=(A[0]+B[0])/2,cz=(A[1]+B[1])/2,L=Math.hypot(B[0]-A[0],B[1]-A[1]),ry=-Math.atan2(B[1]-A[1],B[0]-A[0]),Dd=12,Hd=4.6;
  const rt=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#d7d0c0';g.fillRect(0,0,w,h);for(let i=0;i<24;i++){const px=i*w/24+8;g.fillStyle='#2b3946';g.fillRect(px,26,w/24-16,58);g.fillStyle='rgba(170,200,225,.35)';g.fillRect(px+2,28,(w/24-16)/2,54);}g.fillStyle='#24405e';g.fillRect(0,h-22,w,10);stain(g,w,h,10,'rgba(90,85,75,A)',.1);},[1,1]);
  const rmM=M(0xffffff,.85,.05,{map:rt}),rfM=M(0x6d6a64,.9,0),G=new THREE.Group();G.position.set(cx,0,cz);G.rotation.y=ry;scene.add(G);
  box(L,Hd,Dd,[M(0xd7d0c0,.85,.05),M(0xd7d0c0,.85,.05),rfM,rfM,rmM,rmM],0,Hd/2,0,G);box(L+.8,.5,Dd+.8,rfM,0,Hd+.25,0,G);box(L*.7,.3,3.2,M(0x3a4046,.5,.5),0,3.2,-Dd/2-1.6,G);
  for(let k=0;k<6;k++)box(.25,3.1,.25,steelM,-L*.33+k*L*.132,1.55,-Dd/2-3,G);
  const st=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('남쪽 알러트 대기실 · 스톰 / 번개',w/2,86);});
  const sgn=new THREE.Mesh(new THREE.PlaneGeometry(22,2.6),new THREE.MeshBasicMaterial({map:st}));sgn.position.set(0,Hd+1.6,-Dd/2-.2);sgn.rotation.y=PI;G.add(sgn);box(22.4,3,.25,rfM,0,Hd+1.6,-Dd/2,G);
  shadows(G);for(let k=0;k<=12;k++){const t=k/12,px=A[0]+(B[0]-A[0])*t,pz=A[1]+(B[1]-A[1])*t;extBoxes.push([px-4,px+4,pz-4,pz+4]);}
  box(12,Hd,8,M(0xd7d0c0,.85,.05),-1488,Hd/2,648.2);box(12.6,.5,8.6,rfM,-1488,Hd+.25,648.2);extBoxes.push([-1494,-1482,644.2,652.2]);
  box(8,Hd,12,M(0xd7d0c0,.85,.05),-1387,Hd/2,708);box(8.6,.5,12.6,rfM,-1387,Hd+.25,708);extBoxes.push([-1391,-1383,702,714]);}
// 북쪽을 보는 기체 기준 좌표(dx,dz)를 heading hd 기체 기준으로 돌려 월드 좌표로
const saW=(x,z,hd,dx,dz)=>{const a=hd-PI,c=Math.cos(a),s=Math.sin(a);return [x+dx*c+dz*s,z-dx*s+dz*c];};
const saDep=(hx,hz,f22)=>(o={})=>{const P=f22?[[hx,hz,2],[hx+16,hz,5],[-1448,hz,6],...(hz>606?[[-1442,hz-9,7]]:[]),[-1432,598,8]]:[[hx,hz,2],[hx,hz-18,5],[hx,602,8]];
  const w=polyV([...P,[-1388,596,9],[-1388,NTWZ,11],[-1388,RWZ2+RWW/2+20,9]],10);w[w.length-1][3]=5;const iH=w.length-1,R=runwayRun(w,RWZ2,false,o.lo,o.vlo,false);
  return {w,iM:2,iLC:-1,iX:-1,iTo:iH,iH,iLU:R.iLU,iAir:R.iAir,iDoor:1,rwz:RWZ2,rwx:null};};
// 귀환: 남쪽 유도로 → 알러트 유도선 → 격납고 입구 앞에서 기수를 안쪽으로 두고 정지 (토잉카가 돌려서 후진 주기)
const saTail=(hx,hz,f22)=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[-1235,NTWZ,12],[-1250,594,8],[-1262,606,7],...(f22?[[-1428,606,6],[-1440,hz,4],[-1450,hz,1.2]]:[[hx+16,606,6],[hx+4,616,4],[hx,632,4],[hx,666,3],[hx,674,1.2]])],8);
// 조종사 실내 경로: 대기실 → 현관 → 격납고 옆문(이웃 격납고는 옆문 통로로 통과) → 사다리
const saRun=(f22,k,hx,hz)=>f22?(k?[[-1484,652],[-1490,648],[-1490,642],[-1476,640]]:[[-1484,652],[-1490,648],[-1490,642],[-1490,612],[-1474,612]])
  :[[-1392,707],[-1386,711],[-1380,711],...SA_F35.slice(1,k+1).map(([x])=>[x-8,711]),[hx+7,711],[hx+7,697]];
function initAlert2(mk){if(!mk)return;
  [[SA_F22,'f22','스톰','INT','F-22','남쪽 알러트 — 스톰 편대 (F-22 ×2, 공대공)',PI/2],[SA_F35,'f35','번개','STK','F-35','남쪽 알러트 — 번개 편대 (F-35 ×4)',PI]].forEach(([X,ty,cs,mis,tn,name,hd])=>{const f22=ty==='f22';
    const jets=X.map(([hx,hz],k)=>{const J=mk(ty);J.type=ty;setLoadout(J.g,ty,'AA');if(ty==='f35')insPut(J.g.children[0],'f35','roklow');J.m.ab.forEach(c=>c.userData.keep=true);regFlightJet(J,ty);J.home={bh:X[k].H,dep:saDep(hx,hz,f22),arr:{side:'S',lcS:true,tail:saTail(hx,hz,f22)},tow:{c:[hx,hz],hd}};parkPose(J,J.home);return J;});
    const F={name,cs,type:tn,ac:ty,jets,role:f22?'AA':'ALL',order:jets.slice(),st:'park',t:30,closed:1,reposed:1,alert:true,mis,clr:{cross:false,toF:false,crossL:false},req:null,tmpP:[],mt:0};
    jets.forEach((J,i)=>{J.F=F;J.cs=cs+(i+1);J.k=i;J.trail=[];J.sp=J.home;});FLIGHTS.push(F);
    F.pilots=X.map(([hx,hz],k)=>{const t=f22?.14+k*.05:.7+k*.05,sx=-1484+92*t,sz=652+55*t,P=mkPerson(sx,sz,PI*.6,{uni:pM.flight,gsuit:true,bare:true}),q=(dx,dz)=>saW(hx,hz,hd,dx,dz);
      P.lad=q(2.4,-3.4);P.runW=[[sx,sz,0,5.2],...saRun(f22,k,hx,hz).map(([x,z])=>[x,z,0,5.2]),[...q(3,-6),0,4.5],[...P.lad,0,2]];P.climbW=[[...P.lad,0,.7],[...q(1.6,-3.9),1.6,.7],[...q(.6,-4.6),2.6,.7]];P.home=[sx,sz];return P;});
    F.crew=X.map(([hx,hz])=>{const q=saW(hx,hz,hd,-6,-20);return mkPerson(q[0],q[1],hd,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});});
    F.onPark=F2=>{F2.jets.forEach(J=>{J.engT=null;J.pilotIn=false;});F2.pilots.forEach(P=>{P.g.visible=true;P.run=false;P.path=mkPath([[...P.lad,0,1.3],...P.runW.slice(0,-1).reverse().map(w=>[w[0],w[1],0,1.3])]);P.s=0;P.speed=1.3;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';};});
      F2.crew.forEach(c=>{if(c)c.mode='idle';});radio(F2.cs+'1','알러트 복귀. 재무장 후 5분 대기 전환.');};
    ALERTF.push(F);});}
// ---- 공중급유기 대대 (폭격기 대대와 헬기 대대 사이): KC-330 ×4, 뒤쪽 출발 유도로를 동쪽으로 연장
const KCX=[-90,-5,80,165];
pave(15,(NTWZ+12+BREAR-11)/2,350,BREAR-11-NTWZ-12,concMat(350,BREAR-11-NTWZ-12),-.015);

for(const x of KCX)line(x,NTWZ+12,x,BREAR-11,.3,yLineM,-.01);
bldg(15,748,70,16,2,PI,'제261공중급유비행대대 본부');
const kcTail=x=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[x+44,NTWZ,8],[x,NTWZ+36,4],[x,BZ-16,1.2]],20);   // 앞 유도로에서 기수부터 들어와 멈춤 → 토잉카가 180° 돌려 후진 주기
// KC-330 (A330 MRTT) — 기본 도형으로 만든 모델 (기수 +z). 공군 회색 도장(저시인성 표식) · 매끈한 동체(회전체) · 엔진 나셀 · 날개 끝 윙렛 · 급유 포드 · 붐. 바퀴는 따로 만들어 굴러감
const KC_ZN=29.4,KC_ZT=-31.2;
const kcSkin=canvasTex(1024,2048,(g,W,H)=>{const V=z=>(1-(z-KC_ZT)/(KC_ZN-KC_ZT))*H,U=u=>u*W;
  g.fillStyle="#bcc1c5";g.fillRect(0,0,W,H);
  const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(40,44,48,.28)');gr.addColorStop(.2,'rgba(40,44,48,0)');gr.addColorStop(.8,'rgba(40,44,48,0)');gr.addColorStop(1,'rgba(40,44,48,.28)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.fillStyle="#c4c8cb";g.fillRect(0,0,W,V(28.3));g.fillStyle='rgba(30,34,38,.28)';g.fillRect(0,V(28.0)-1,W,2);   // 레이돔 (기수 끝만)
  g.strokeStyle="rgba(30,34,38,.1)";g.lineWidth=1.2;for(let z=-26;z<27;z+=1.6){g.beginPath();g.moveTo(0,V(z));g.lineTo(W,V(z));g.stroke();}
  for(const u of[.12,.22,.4,.6,.78,.88]){g.beginPath();g.moveTo(U(u),V(27));g.lineTo(U(u),V(-26));g.stroke();}
  for(const [u0,dir] of[[.3018,1],[.6982,-1]]){
    g.fillStyle='#24292e';for(let z=-15.5;z<19.5;z+=.53){if(Math.abs(z-6.5)<1.2||Math.abs(z+3)<.7)continue;g.fillRect(U(u0)-8,V(z)-5,16,10);}
    g.strokeStyle='rgba(25,28,32,.75)';g.lineWidth=2;for(const z of[21,9.8,-6.5,-18.5]){g.strokeRect(U(u0)-22,V(z)-30,44,60);}
    g.save();g.translate(U(u0+dir*.055),V(11));g.rotate(dir*PI/2);g.scale(1,1.6);g.fillStyle='rgba(48,54,60,.85)';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('REPUBLIC OF KOREA AIR FORCE',0,0);g.restore();
    g.save();g.translate(U(u0+dir*.055),V(-1.5));g.rotate(dir*PI/2);g.scale(1,1.6);g.fillStyle='rgba(48,54,60,.85)';g.font='bold 34px sans-serif';g.textAlign='center';g.fillText('대한민국 공군',0,0);g.restore();
    g.save();g.translate(U(u0+dir*.02),V(-11.5));g.scale(1,.58);g.fillStyle='rgba(60,66,72,.9)';g.beginPath();g.arc(0,0,26,0,PI*2);g.fill();g.fillStyle='rgba(110,118,124,.95)';g.beginPath();g.arc(0,0,20,PI,0);g.fill();g.fillStyle='rgba(40,46,52,.95)';g.beginPath();g.arc(0,0,20,0,PI);g.fill();g.restore();}
  // A330 조종석 창: 정면 2 · 측면(슬라이딩) 2 · 뒤쪽 2 — 비스듬한 기수 윗면에 띠 모양으로, 아래선이 옆으로 갈수록 뒤로 휨 (θ: 꼭대기에서 잰 각도)
  {const Q=(th,z,s)=>[U(.5+s*th/360),V(z)],P=[[[3,25.62],[33,25.38],[37,26.0],[3,26.38]],[[39,25.33],[63,24.98],[68,25.52],[43,25.94]],[[65,24.93],[77,24.66],[81,25.08],[70,25.46]]];
    for(const s of[1,-1]){for(const q of P){g.fillStyle='#1a1f24';g.beginPath();q.forEach(([th,z],k)=>{const [x,y]=Q(th,z,s);k?g.lineTo(x,y):g.moveTo(x,y);});g.closePath();g.fill();
      g.strokeStyle='rgba(150,160,168,.55)';g.lineWidth=2;g.stroke();g.fillStyle='rgba(150,175,195,.22)';const [x0,y0]=Q(q[0][0]+3,q[0][1]+.06,s),[x1,y1]=Q(q[1][0]-6,q[1][1]+.06,s);g.fillRect(Math.min(x0,x1),Math.min(y0,y1),Math.abs(x1-x0),5);}}
    g.fillStyle='#3a4046';g.fillRect(U(.5)-3,V(26.38),6,V(25.62)-V(26.38));}
  g.fillStyle='rgba(225,180,40,.55)';g.fillRect(U(.5)-3,V(-15),6,V(-24)-V(-15));
  stain(g,W,H,18,'rgba(60,62,60,A)',.08);speck(g,W,H,9000,.05);});
function mkKC(no=1){const G=new THREE.Group(),body=M(0xffffff,.5,.32,{map:kcSkin}),grey=M(0xa9aeb2,.5,.3),dk=M(0x1e2226,.4,.4),eng=M(0xb3b8bc,.42,.4),lip=M(0xb8bdc1,.3,.8),tyre=M(0x1b1b1b,.9,0),hub=M(0xd0d0d0,.5,.4),wM=M(0xb0b5b9,.5,.3);wM.side=THREE.DoubleSide;const whl=[];G.userData.whl=whl;
  const add=(geo,m,x,y,z,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);G.add(o);return o;};
  const plan=(pts,th,bv=0)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));return new THREE.ExtrudeGeometry(s,bv?{depth:th,bevelEnabled:true,bevelThickness:bv,bevelSize:bv,bevelSegments:2}:{depth:th,bevelEnabled:false});};
  // 동체: 회전체 + 꼬리 위로 치켜든 형상(업스윕)
  const prof=[[KC_ZT,0],[-31,.35],[-30.3,.65],[-28.5,1.2],[-26,1.75],[-23,2.25],[-20,2.6],[-17,2.78],[-14,2.82],[-10,2.82],[-6,2.82],[-2,2.82],[2,2.82],[6,2.82],[10,2.82],[14,2.82],[18,2.82],[20,2.82],[21.5,2.82],[23,2.8],[24,2.8],[25,2.8],[25.8,2.8],[26.5,2.8],[27.2,2.8],[27.8,2.8],[28.3,2.8],[28.7,2.8],[29,2.8],[29.2,2.8],[29.32,2.8],[KC_ZN,0]];
  const fg=new THREE.LatheGeometry(prof.map(([z,r])=>new THREE.Vector2(r,z)),48);fg.rotateX(PI/2);
  // A330 기수: 윗선은 조종석 창에서 비스듬히 내려가고 아랫선은 완만히 올라가 기수 끝이 중심선보다 낮음 (단면: 윗선 · 아랫선 · 반폭)
  // 지붕선이 조종석 창 위에서 꺾여 가파른 앞유리 → 창 아래에서 다시 꺾여 완만하고 길게 뾰족해지는 기수 (평면도도 일찍부터 좁아짐)
  const NOSE=[[20,2.82,-2.82,2.82]];{const z0=22.6,yc=-.5;for(let k=1;k<=30;k++){const t=k/30,z=z0+(KC_ZN-z0)*t;NOSE.push([z,yc+(2.8-yc)*Math.pow(Math.max(0,1-Math.pow(t,1.55)),.6),yc+(-2.8-yc)*Math.pow(Math.max(0,1-Math.pow(t,2.4)),.5),2.82*Math.pow(Math.max(0,1-Math.pow(t,2.1)),.5)]);}}   // 사진 기준 A330 기수: 둥근 총알형, 윗선은 조종석 창에서 일찍 내려오고 끝은 중심선보다 약간 아래
  const noseAt=z=>{for(let k=1;k<NOSE.length;k++)if(z<=NOSE[k][0]+1e-4){const a=NOSE[k-1],c=NOSE[k],t=(z-a[0])/(c[0]-a[0]);return [0,1,2,3].map(j=>a[j]+(c[j]-a[j])*t);}return NOSE[NOSE.length-1];};
  {const p=fg.attributes.position,uv=fg.attributes.uv;for(let i=0;i<p.count;i++){const z=p.getZ(i);let x=p.getX(i),y=p.getY(i);if(z<-14)y+=Math.pow((-14-z)/17.2,1.4)*1.5;
    if(z>20){const r=Math.hypot(x,y),[,tp,bt,hw]=noseAt(z),nx=r>1e-5?x/r:0,ny=r>1e-5?y/r:1;x=nx*hw;y=(tp+bt)/2+ny*(tp-bt)/2;p.setX(i,x);}
    p.setY(i,y+5.2);uv.setY(i,(z-KC_ZT)/(KC_ZN-KC_ZT));}fg.computeVertexNormals();}
  const fus=new THREE.Mesh(fg,body);fus.material.side=THREE.DoubleSide;G.add(fus);
  {const bf=add(new THREE.SphereGeometry(1,24,12),grey,0,3.05,0.6);bf.scale.set(2.55,1.05,10.5);}                // 날개-동체 페어링
  // 주 날개 (후퇴각 · 상반각) + 윙렛 + 플랩 트랙 페어링
  for(const sd of[1,-1]){const w=add(plan([[2.5*sd,6.2],[30*sd,-9.4],[30*sd,-11.6],[2.5*sd,-4.4]],.32,.12),wM,0,4.2,0,PI/2);w.rotation.order='ZXY';w.rotation.z=sd*.085;
    const wl=add(plan([[0,0],[-2.3,0],[-3.3,2.9],[-2.3,2.9]],.18,.05),wM,sd*30.05,6.35,-9.5,0,-PI/2,-sd*.25);
    for(const fx of[6.5,13,19.5]){const tz=-4.4-(fx-2.5)/27.5*7.2,fy=4.2+Math.sin(.085)*fx-.32;const f=add(new THREE.CylinderGeometry(.22,.05,3.4,8),grey,sd*fx,fy-.18,tz-.6,PI/2);}
    // 엔진 (나셀 회전체 + 흡입구 · 스피너 · 배기 콘) + 파일론
    const nac=new THREE.LatheGeometry([[1.2,8.75],[1.4,8.62],[1.52,8.2],[1.55,7.0],[1.5,5.0],[1.34,3.4],[1.12,2.4]].map(([r,z])=>new THREE.Vector2(r,z)),26);nac.rotateX(PI/2);
    const nm=new THREE.Mesh(nac,eng);nm.position.set(sd*10,2.7,0);nm.material.side=THREE.DoubleSide;G.add(nm);
    add(new THREE.TorusGeometry(1.3,.12,8,26),lip,sd*10,2.7,8.72);
    add(new THREE.CircleGeometry(1.22,24),dk,sd*10,2.7,8.45);const sp=add(new THREE.ConeGeometry(.42,.9,16),M(0x2c3034,.35,.6),sd*10,2.7,8.85,PI/2);
    const core=new THREE.LatheGeometry([[.95,2.6],[.9,1.6],[.72,.6],[.4,-.2],[0,-.5]].map(([r,z])=>new THREE.Vector2(r,z)),20);core.rotateX(PI/2);const cm=new THREE.Mesh(core,M(0x55595d,.45,.7));cm.position.set(sd*10,2.7,0);G.add(cm);
    add(new THREE.BoxGeometry(.45,1.5,6.2),wM,sd*10,4.0,3.4);
    // 날개 밑 급유 포드 (프로펠러 터빈 + 드로그 바스켓)
    const px=sd*23.5,py=4.2+Math.sin(.085)*23.5-.95,pz=-6.8;add(new THREE.CylinderGeometry(.42,.32,3.4,12),eng,px,py,pz,PI/2);add(new THREE.ConeGeometry(.42,.7,12),eng,px,py,pz+2.05,PI/2);
    add(new THREE.BoxGeometry(.18,.75,1.8),wM,px,py+.55,pz);add(new THREE.BoxGeometry(.06,.9,.12),dk,px,py,pz+2.5);add(new THREE.ConeGeometry(.5,.6,12,1,true),dk,px,py,pz-2.0,-PI/2);
    // 수평 꼬리날개
    add(plan([[1.1*sd,-22.6],[10*sd,-28.3],[10*sd,-30.2],[1.1*sd,-28.6]],.22,.08),wM,0,6.55,0,PI/2);}
  // 수직 꼬리날개 + 기번
  add(plan([[-19.6,7.2],[-28,7.2],[-30.6,16.6],[-27.6,16.6]],.36,.1),wM,.18,0,0,0,-PI/2);
  {const t=canvasTex(512,256,(g,w,h)=>{g.fillStyle="#b0b5b9";g.fillRect(0,0,w,h);g.fillStyle="rgba(44,50,56,.9)";g.font='bold 88px sans-serif';g.textAlign='center';g.fillText(`19-00${no}`,w/2,150);g.font='bold 34px sans-serif';g.fillText('KC-330 시그너스',w/2,210);
      g.save();g.translate(w/2,52);g.fillStyle='rgba(60,66,72,.95)';g.beginPath();g.arc(0,0,30,0,PI*2);g.fill();g.fillStyle='rgba(110,118,124,1)';g.beginPath();g.arc(0,0,23,PI,0);g.fill();g.fillStyle='rgba(38,44,50,1)';g.beginPath();g.arc(0,0,23,0,PI);g.fill();g.restore();});
    for(const sd of[1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.1),new THREE.MeshStandardMaterial({map:t,roughness:.55,metalness:.3,transparent:false}));p.position.set(sd*.33,11.6,-26.8);p.rotation.y=sd*PI/2;G.add(p);}}
  // 공중급유 붐 (꼬리 밑, 접어 올린 위치) + 러더베이터
  {const bp=new THREE.Group();bp.position.set(0,5.05,-27.8);bp.rotation.x=-.3;G.add(bp);const bm=new THREE.Mesh(new THREE.CylinderGeometry(.24,.3,11.5,10),eng);bm.rotation.x=PI/2;bm.position.z=-5.6;bp.add(bm);
    const nz=new THREE.Mesh(new THREE.CylinderGeometry(.1,.12,2.2,8),lip);nz.rotation.x=PI/2;nz.position.z=-12.3;bp.add(nz);
    for(const s of[1,-1]){const rv=new THREE.Mesh(new THREE.BoxGeometry(1.9,.08,.8),wM);rv.position.set(s*.9,.28,-9.6);rv.rotation.z=s*.6;bp.add(rv);}
    const fa=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),grey);fa.scale.set(.55,.45,1.8);fa.position.set(0,.1,0);bp.add(fa);}
  // 안테나 · 경광등 · APU 배기구 · 조종석 앞 와이퍼 자리
  for(const [x,y,z,h] of[[0,8.05,10,.55],[0,8.05,-4,.45],[0,2.36,14,.4],[0,2.36,-8,.4]]){const a=add(new THREE.BoxGeometry(.06,h,.5),dk,x,y+(y>5?h/2:-h/2),z);a.rotation.x=y>5?-.35:.35;}
  add(new THREE.CylinderGeometry(.22,.22,.2,10),dk,0,6.72,-31.15,PI/2);
  // 착륙장치 (앞 2륜 · 주 4륜 보기 ×2) + 바퀴 덮개
  const wheel=(x,y,z,r)=>{const h=new THREE.Object3D();h.position.set(x,y,z);const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.42,16),tyre);t.rotation.z=PI/2;h.add(t);h.add(new THREE.Mesh(new THREE.BoxGeometry(.44,.14,r*1.3),hub));G.add(h);whl.push(h);};
  add(new THREE.CylinderGeometry(.15,.15,2.2,8),dk,0,1.7,22);add(new THREE.BoxGeometry(.08,1.5,2.4),grey,.55,2.0,21.8);add(new THREE.BoxGeometry(.08,1.5,2.4),grey,-.55,2.0,21.8);for(const sd of[1,-1])wheel(sd*.32,.55,22,.55);
  for(const sd of[1,-1]){add(new THREE.CylinderGeometry(.25,.25,3.2,8),dk,sd*5.4,2.2,-1);add(new THREE.CylinderGeometry(.12,.12,2.6,6),dk,sd*4.6,2.3,-.2,.5,0,sd*.5);add(new THREE.BoxGeometry(.3,.3,2.6),dk,sd*5.4,.63,-1);
    add(new THREE.BoxGeometry(.08,1.9,2.6),grey,sd*6.2,2.6,-1);for(const a of[-.55,.55])for(const b of[-.95,.95])wheel(sd*5.4+a,.63,-1+b,.63);}
  return G;}
function initTankers(){KCX.forEach((x,i)=>{const m=mkKC(i+1),g=new THREE.Group();g.add(m);paintUp('kc330',m);g.userData.whl=m.userData.whl;g.position.set(x,0,BZ);g.rotation.y=PI;g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});scene.add(g);g.userData.type='kc330';blob(x,BZ,30,58,.5);
  regAir('kc330',g);equip(g,'kc330');const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:'kc330'},no=`KC-330 ${i+1}호기`;
  J.home={dep:bomDep(x,-350,80,false),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'S',1388,kcTail(x)),arr:{side:'S',tail:kcTail(x)},big:true,tow:{c:[x,BZ],hd:PI}};
  const U={no,type:'kc330',side:'K',grp:'K',J,F:null,label:`${no} (공중급유기 주기장)`};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,J.home);
  const it=AIRS.find(q=>q.g===g);if(it){it.J=J;it.off=()=>J.act||!g.visible;}});}
// 헬기 대대 (활주로 남쪽 · 폭격기 대대 동쪽): UH-60 블랙호크 ×4 · AH-64 아파치 ×4 · CH-47 치누크 ×2
const HZ0=640,HO=900,HELI_SPOTS=[['uh60',0,HZ0],['uh60',40,HZ0],['uh60',80,HZ0],['uh60',120,HZ0],['ah64',196,HZ0],['ah64',234,HZ0],['ah64',272,HZ0],['ah64',310,HZ0],['ch47',395,HZ0+2],['ch47',458,HZ0+2]].map(([n,x,z])=>[n,x+HO,z]);   // 헬기 대대는 남쪽 주기장 동쪽 끝으로 옮김 — 옛 자리에는 F-16 쌍둥이 격납고
{const pad=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#e8e6dc';g.lineWidth=10;g.beginPath();g.arc(w/2,h/2,w/2-10,0,PI*2);g.stroke();g.fillStyle='#e8e6dc';g.font='bold 150px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',w/2,h/2+8);});
  const padY=canvasTex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#e3b21f';g.lineWidth=12;g.beginPath();g.arc(w/2,h/2,w/2-10,0,PI*2);g.stroke();g.fillStyle='#e8e6dc';g.font='bold 150px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('H',w/2,h/2+8);});
  HELI_SPOTS.forEach(([n,x,z])=>{decal(n==='ch47'?padY:pad,x,z,n==='ch47'?26:20,n==='ch47'?26:20,PI/2,-.006);});
  line(-20+HO,HZ0-26,490+HO,HZ0-26,.3,yLineM,-.008);
  // 정비고(아치 지붕) · 대대 본부
  const hm=M(0xb9bbb6,.75,.2),dm=M(0x6c7072,.6,.4);const HX=230+HO,HZZ=722;box(80,9,32,hm,HX,4.5,HZZ);const roof=new THREE.Mesh(new THREE.CylinderGeometry(16.6,16.6,80,24,1,false,0,PI),M(0x9da1a3,.7,.3));roof.rotation.set(0,0,PI/2);roof.position.set(HX,9,HZZ);roof.scale.set(.45,1,1);roof.castShadow=roof.receiveShadow=true;scene.add(roof);
  for(let i=0;i<4;i++)box(19.4,8.4,.3,dm,HX-29.25+i*19.5,4.2,HZZ-16.1);extBoxes.push([HX-40,HX+40,HZZ-16,HZZ+16]);
  {const t=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#1c2a3a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('제2항공여단 헬기 정비고',w/2,88);});const b=new THREE.Mesh(new THREE.PlaneGeometry(26,3.2),new THREE.MeshBasicMaterial({map:t}));b.position.set(HX,11.4,HZZ-16.4);b.rotation.y=PI;scene.add(b);}
  bldg(400+HO,736,50,16,3,PI,'제2항공여단 헬기대대 본부',0xd2cbbb);
  // 급유 트럭 · 헬기 지상 장비
  {const ft=fuelTruck();ft.position.set(160+HO,0,680);ft.rotation.y=-PI/2;}
  // 정비조 · 조종사 · 경계병 · 장비
  HELI_SPOTS.forEach(([n,x,z],i)=>{const w=n==='ch47'?12:10;mkPerson(x+w,z+2,-PI/2,{uni:pM.olive,mode:i%3?'work':'idle'});if(i%2===0)mkPerson(x-w,z-3,PI/2,{uni:pM.flight,mode:'idle'});});
  mkPerson(-14+HO,HZ0-20,PI,{uni:armyM,helm:pM.helm,rifle:true});mkPerson(500+HO,HZ0+18,-PI/2,{uni:armyM,helm:pM.helm,rifle:true});
  walker(mkPerson(-10+HO,668,0,{uni:pM.olive}),[[-10+HO,668,0,1],[480+HO,668,0,1],[-10+HO,668,0,1]],1.3,[[1,10]]);
  {const put=(n,x,z,ry=0)=>{const T=PROPT[n];if(!T)return;const g=T.g.clone(true);g.position.set(x,0,z);g.rotation.y=ry;g.traverse(q=>{if(q.isMesh){q.castShadow=q.receiveShadow=true;}});scene.add(g);extBoxes.push([x-T.fx-.1,x+T.fx+.1,z-T.fz-.1,z+T.fz+.1]);};
    HELI_SPOTS.forEach(([n,x,z],i)=>{const w=n==='ch47'?14:11.5;put(['age','fire','tool','n2','hyd'][i%5],x-w,z+6);put('fire',x+w,z-6);if(n==='ah64')put('msl',x+w+3,z+9);});}
}
// ---- 남쪽 쌍둥이 격납고 (옛 헬기 대대 자리): 아치 지붕 격납고 2동이 붙은 한 쌍 × 16 = 32동, F-16 한 대씩 (위치 · 각도 · 문 방향은 사령관 실측 배치도 그대로)
// 앞면 (사령관 그림): 아치 아래 계단 모양 얇은 두 짝 문 — 양옆은 낮고 가운데(꼬리날개 자리)는 높으며 태극기. 문 위로는 격납고 앞벽이 남음. 문짝은 양쪽 벽에 경첩, 바깥(앞)으로 90° 열림
// 출발: 문 앞 → (대각선 · 옆 문은 옆 통로로) → 북쪽 유도로(NTWZ) → 13R. 귀환: 같은 길을 거꾸로 와서 문 앞에 기수를 넣고 멈춤 → 토잉카가 돌려 꼬리부터 밀어 넣음
const TW_W=21,TW_D=30,TW_HW=5.2,TW_HA=4.3,TW_H1=4.2,TW_H2=8.0,TW_CW=3.8,TWINS=[];
const TWIN_DEF=[[226.8,621.8,PI/2,null,10],[231.6,678.5,1.937,275],[248.4,720.2,1.937,290],[303,751.4,PI,308],[362.2,736.9,-2.293,328],[385.9,639.6,-PI/2,343],[386.1,684.4,-PI/2,343],
  [428.6,633.7,PI,null],[421.3,677.1,PI/2,462],[435,728.4,2.221,475],[488.7,755,PI,null],[541.7,744.5,-2.594,null],[579,703.8,-1.998,null],[590.9,650.2,-PI/2,547.1]];   // [중심 x, z, 문 방향, 빠지는 통로 x, 문 앞 직진 거리] — 사령관 실측 배치도 (14쌍)
const twFlagT=canvasTex(256,170,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);const cx=w/2,cy=h/2,r=h*.25;g.save();g.translate(cx,cy);g.rotate(.59);g.fillStyle='#c8202f';g.beginPath();g.arc(0,0,r,PI,0);g.fill();g.fillStyle='#1f3c8c';g.beginPath();g.arc(0,0,r,0,PI);g.fill();
  g.fillStyle='#c8202f';g.beginPath();g.arc(-r/2,0,r/2,0,PI*2);g.fill();g.fillStyle='#1f3c8c';g.beginPath();g.arc(r/2,0,r/2,0,PI*2);g.fill();g.restore();
  g.fillStyle='#111';for(const [ax,ay,a] of[[-1,-1,.98],[1,1,.98],[1,-1,-.98],[-1,1,-.98]]){g.save();g.translate(cx+ax*w*.3,cy+ay*h*.3);g.rotate(a);for(let k=-1;k<=1;k++)g.fillRect(-h*.11,k*h*.055-h*.018,h*.22,h*.036);g.restore();}});
const twDoorT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#d8c9a6';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=32){g.fillStyle='rgba(60,50,30,.16)';g.fillRect(i,0,3,h);}for(let j=0;j<h;j+=64){g.fillStyle='rgba(60,50,30,.18)';g.fillRect(0,j,w,3);}stain(g,w,h,10,'rgba(90,80,60,A)',.18);speck(g,w,h,1500,.06);});
function twinHangar(cx,cz,th,lane,pi,ex=20){const ry=th+PI,G=new THREE.Group();G.position.set(cx,0,cz);G.rotation.y=ry;scene.add(G);
  const o=[Math.sin(th),Math.cos(th)],W2=TW_W/2,T={cx,cz,th,o,bays:[]};
  const cm=concM.clone();cm.side=THREE.DoubleSide;cm.color.setHex(0xaeaba3);   // 앞·뒷벽도 몸통과 같은 콘크리트
  const dM=M(0xffffff,.6,.2,{map:twDoorT}),fM=M(0x3a4046,.5,.55),flM=new THREE.MeshBasicMaterial({map:twFlagT}),yM=M(0xe3b21f,.6,.2);
  const ay=x=>TW_HW+TW_HA*Math.sqrt(Math.max(0,1-(x/W2)**2)),xs=W2*Math.sqrt(1-((TW_H1-TW_HW)/TW_HA)**2);
  G.updateMatrixWorld(true);const wpt=(lx,lz)=>{const v=G.localToWorld(new THREE.Vector3(lx,0,lz));return [v.x,v.z];};
  for(const s of[-1,1]){const bx=s*(W2+.4),P=[[bx-W2,0],[bx-W2,TW_HW]];for(let i=1;i<24;i++){const a=PI-PI*i/24;P.push([bx+W2*Math.cos(a),TW_HW+TW_HA*Math.sin(a)]);}P.push([bx+W2,TW_HW],[bx+W2,0]);
    const rf=vault(P,-TW_D/2,TW_D/2,shellM,6);G.add(rf);
    const bw=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(P)),cm);bw.position.z=TW_D/2;G.add(bw);
    {const J2=W2-.5,pts=[[-J2,0],[-W2,0],[-W2,TW_HW]];for(let i=1;i<24;i++){const a=PI-PI*i/24;pts.push([W2*Math.cos(a),TW_HW+TW_HA*Math.sin(a)]);}pts.push([W2,TW_HW],[W2,0],[J2,0],[J2,TW_H1],[TW_CW,TW_H1],[TW_CW,TW_H2],[-TW_CW,TW_H2],[-TW_CW,TW_H1],[-J2,TW_H1]);   // 문짝과 벽 사이 틈까지 막음   // 문 위로 남는 앞벽 (계단 모양 문틀)
      const gm=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(pts)),cm);gm.position.set(bx,0,-TW_D/2);G.add(gm);
      for(const q of[-1,1])box(W2-TW_CW,.35,.45,fM,bx+q*(W2+TW_CW)/2,TW_H1+.17,-TW_D/2,G);box(TW_CW*2,.35,.45,fM,bx,TW_H2+.17,-TW_D/2,G);}
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(TW_W-.4,TW_D),concMat(TW_W,TW_D));fl.rotation.x=-PI/2;fl.position.set(bx,.012,0);G.add(fl);
    box(.2,.02,TW_D-3,yLineM,bx,.03,1,G);for(const lz of[-8,1,10])box(1.3,.12,.6,lampM,bx,ay(0)-.5,lz,G);
    const lw=(TW_W-1)/2,leaves=[];
    for(const h of[-1,1]){const p=new THREE.Group();p.position.set(bx+h*(W2-.5),0,-TW_D/2-.3);G.add(p);
      box(lw-TW_CW,TW_H1,.3,dM,-h*(lw-TW_CW)/2,TW_H1/2,0,p);box(TW_CW,TW_H2,.3,dM,-h*(lw-TW_CW/2),TW_H2/2,0,p);box(lw,.3,.38,fM,-h*lw/2,.15,0,p);box(TW_CW,.25,.38,fM,-h*(lw-TW_CW/2),TW_H2-.12,0,p);box(.14,TW_H2-.4,.36,fM,-h*(lw-TW_CW),TW_H2/2,0,p);
      
      leaves.push([p,h]);}
    {const pg=new THREE.Group();pg.position.x=bx;G.add(pg);hangarProps(pg,TW_W,TW_D,TW_HW);}   // 실내 장비
    const [wx,wz]=wpt(bx,0),no=`S${String(pi*2+(s<0?1:2)).padStart(2,'0')}`;
    const H={x:wx,z:wz,W:TW_W,D:TW_D,ex:[9,9],nm:`쌍둥이 격납고 ${no}`,d:0,dT:0,sp:7,leaves,setLeaves(){for(const [p,h] of this.leaves)p.rotation.y=-h*this.d*PI/2;}};H.setLeaves();BH.push(H);
    {const px=bx+s*(W2+1.8),pz=-TW_D/2-1.6;box(.8,1.3,.4,yM,px,1.25,pz,G);box(.5,.3,.05,M(0x2a7a2a,.4,.3),px,1.5,pz-.23,G);box(.2,1,.2,steelM,px,.5,pz,G);const q=wpt(px,pz);SA_PANELS.push({kind:'bhdoor',H,pos:new THREE.Vector3(q[0],1.45,q[1])});}
    const c=[wx,wz],at=k=>[c[0]+o[0]*k,c[1]+o[1]*k],P1=at(TW_D/2+6),P2=at(TW_D/2+ex),R=[[c[0],c[1],2],[P1[0],P1[1],4],[P2[0],P2[1],6]];
    let lx=P2[0];if(lane!=null){lx=lane;if(Math.abs(P2[0]-lane)>2){const qz=P2[1]-Math.min(12,Math.abs(lane-P2[0])*Math.max(0,-o[1])/Math.max(.3,Math.abs(o[0])));R.push([lane,qz,7]);}}
    R.push([lx,NTWZ+16,8]);
    for(let i=1;i<R.length;i++)line(R[i-1][0],R[i-1][1],R[i][0],R[i][1],.3,yLineM,-.008);
    const dep=(op={})=>op.lc?depNorth([...R,[lx-16,NTWZ,10],[-1373,NTWZ,12]],{...op,fromS:true,rwT:op.rw||'R',iDoor:1}):dep0(op),dep0=(op={})=>{const w=polyV([...R,[lx-16,NTWZ,10],[-1373,NTWZ,12],[-1388,NTWZ-14,6],[-1388,RWZ2+RWW/2+20,5]],9);w[w.length-1][3]=5;const iH=w.length-1,RR=runwayRun(w,RWZ2,false,op.lo,op.vlo,false);
      return {w,iM:firstIdx(w,p=>p[0]<-1360),iLC:-1,iX:-1,iTo:iH,iH,iLU:RR.iLU,iAir:RR.iAir,iDoor:1,rwz:RWZ2,rwx:null};};
    const stop=at(TW_D/2+8),tail=polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[lx+16,NTWZ,9],...R.slice(2).reverse().map(p=>[p[0],p[1],5]),[stop[0],stop[1],1.2]],8);
    T.bays.push({H,wx,wz,dep,tail,no});}
  box(1.2,.5,TW_D,cm,0,TW_HW+.1,0,G);box(1.0,TW_HW+.2,TW_D,cm,0,(TW_HW+.2)/2,0,G);   // 두 동 사이 벽: 앞에서 틈으로 안이 보이지 않게
  const Wt=TW_W+.4;for(let x=-Wt;x<=Wt+.1;x+=4){const q=wpt(x,TW_D/2);extBoxes.push([q[0]-1.6,q[0]+1.6,q[1]-1.6,q[1]+1.6]);}
  for(const sx of[-Wt,0,Wt])for(let z=-TW_D/2;z<=TW_D/2;z+=4){const q=wpt(sx,z);extBoxes.push([q[0]-1.4,q[0]+1.4,q[1]-1.4,q[1]+1.4]);}
  {const C=[wpt(-Wt,-TW_D/2),wpt(Wt,-TW_D/2),wpt(-Wt,TW_D/2),wpt(Wt,TW_D/2)];PAVES.push([Math.min(...C.map(q=>q[0])),Math.max(...C.map(q=>q[0])),Math.min(...C.map(q=>q[1])),Math.max(...C.map(q=>q[1]))]);}
  shadows(G);bakeStatic(G,new Set(T.bays.flatMap(b=>b.H.leaves.map(l=>l[0]))));TWINS.push(T);return T;}
TWIN_DEF.forEach(([x,z,th,lane,ex],i)=>twinHangar(x,z,th,lane,i,ex));
// ---- 남쪽 이글루 엄체호 29~38호 (F-35A ×10): 45° 기울어진 두 줄 × 5동 (사령관 배치도), 20~27호와 같은 돔형 문 · 그림 크기에 맞춰 0.78배
// 서쪽 줄은 북동쪽, 동쪽 줄은 북서쪽으로 문이 나 있고, 두 줄 사이 통로로 빠져 북쪽 유도로(NTWZ) → 13R
const FD_K=.78,FD_C=[[639.6,1,667],[709.8,-1,682],[752.4,1,780],[822.6,-1,795]],FD_Z=[616,662.3,709.6,755.9];   // 4줄 × 4동 = 16동: 1·3번째 줄은 북동쪽, 2·4번째 줄은 북서쪽으로 문 (서로 마주 보는 두 줄 사이가 통로)
const FDOME=FD_C.flatMap(([x,e,ln])=>FD_Z.map(z=>[x,z,e,ln])).map(([x,z,e,ln],i)=>{const S=shelter(x,z,e>0?PI*.75:-PI*.75,String(i+1),false,true,FD_K);S.loop=null;S.lw=CAPW-2;   // F-35 엄체호 1~16호: 이웃 문과 안 겹치게 덜 열림
  const lane=ln,L=FZ+FT,P1=shW(S,0,L+3),P2=shW(S,0,L+18),R=[[x,z,2],[P1[0],P1[1],4],[P2[0],P2[1],6]],qz=P2[1]-Math.min(12,Math.abs(lane-P2[0]));
  if(qz>NTWZ+22)R.push([lane,qz,7]);R.push([lane,NTWZ+16,8]);for(let k=1;k<R.length;k++)line(R[k-1][0],R[k-1][1],R[k][0],R[k][1],.3,yLineM,-.008);
  S.dep=(op={})=>op.lc?depNorth([...R,[lane-16,NTWZ,10],[-1373,NTWZ,12]],{...op,fromS:true,rwT:op.rw||'R',iDoor:1}):S.dep0(op);S.dep0=(op={})=>{const w=polyV([...R,[lane-16,NTWZ,10],[-1373,NTWZ,12],[-1388,NTWZ-14,6],[-1388,RWZ2+RWW/2+20,5]],9);w[w.length-1][3]=5;const iH=w.length-1,RR=runwayRun(w,RWZ2,false,op.lo,op.vlo,false);
    return {w,iM:firstIdx(w,p=>p[0]<-1360),iLC:-1,iX:-1,iTo:iH,iH,iLU:RR.iLU,iAir:RR.iAir,iDoor:1,rwz:RWZ2,rwx:null};};
  const st=shW(S,0,L+12);S.tail=polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[lane+16,NTWZ,9],...R.slice(2).reverse().map(p=>[p[0],p[1],5]),[st[0],st[1],1.2]],8);return S;});
// 엄체호 유도요원: 문이 열리면 수신호
SHELTERS.filter(S=>['02','05','13','16'].includes(S.no)).forEach(S=>{const q=shW(S,-14,FZ+FT+16);const P=mkPerson(q[0],q[1],S.hd+PI,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});P.marshalIf=()=>S.d>.3;});
mkPerson(1228,67,0,{uni:armyM,helm:pM.helm,rifle:true});mkPerson(1252,67,0,{uni:armyM,helm:pM.helm,rifle:true});
{alertG.updateMatrixWorld(true);const q=alertG.localToWorld(new THREE.Vector3(6,0,9));mkPerson(q.x,q.z,ACR,{uni:pM.cover,vest:pM.vest,mode:'guard'});}
