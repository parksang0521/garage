/* ---------- 2026-12-11: 휴전선 아래 최전방 포병대대 ----------
   K9 자주포 20문(포대 4개 × 5문, 산을 파고 만든 콘크리트 진지 안) · 천무 다련장 8대(흙 방벽 안) · 대대 본부 · 생활관 · 철조망 울타리
   위치: 중부전선, 휴전선(z -20000)에서 남쪽으로 약 4km. 포는 모두 북쪽(적 방향)을 겨눔. 지도 바로 가기로 갈 수 있음 */
var ARTY={x:-6000,z:-15600,x0:-620,x1:680,z0:-260,z1:340};
function inArty(x,z){const A=ARTY;return !!A&&x>A.x+A.x0+1.5&&x<A.x+A.x1-1.5&&z>A.z+A.z0+1.5&&z<A.z+A.z1-1.5;}
{const AX=ARTY.x,AZ=ARTY.z,rnd=Math.random;
// 한국군 위장 무늬: 바탕 + 둥근 얼룩 + 크림색 구불구불한 줄 (화면 밝기에 맞춰 조금 어둡게)
const blob=(g,x,y,R)=>{const n=9,P=[];for(let k=0;k<n;k++){const a=k/n*PI*2,r=R*(.55+rnd()*.6);P.push([x+Math.cos(a)*r*1.5,y+Math.sin(a)*r]);}
  g.beginPath();g.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let k=0;k<n;k++){const a=P[k],b=P[(k+1)%n];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}g.fill();};
const camoTex=(base,cols,sq,n,R)=>canvasTex(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);
  for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];const x=rnd()*w,y=rnd()*h,r=R*(.6+rnd()*.8);for(const ox of[-w,0,w])for(const oy of[-h,0,h])blob(g,x+ox,y+oy,r);}
  g.strokeStyle=sq;g.lineCap='round';for(let i=0;i<10;i++){g.lineWidth=5+rnd()*5;const x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+30,y-40,x+60,y+30,x+90+rnd()*40,y-10);g.stroke();}
  speck(g,w,h,5000,.12);},[1,1]);
const vehT=camoTex('#4d5a33',['#8a7148','#5a4228','#1d1e18','#3f4a2a'],'#cfc6a6',26,44);
const vehM=M(0x9a9a92,.82,.08,{map:vehT}),D=M(0x11130d,.85,.1),rubM=M(0x080808,.92,0),blkM=M(0x020202,1,0);
const trkT=canvasTex(64,256,(g,w,h)=>{g.fillStyle='#1b1b18';g.fillRect(0,0,w,h);g.fillStyle='#34342e';for(let y=0;y<h;y+=16){g.fillRect(0,y,w,9);g.fillStyle='#0c0c0a';g.fillRect(w/2-4,y+2,8,5);g.fillStyle='#34342e';}},[1,8]);
const trkM=M(0xffffff,.85,.3,{map:trkT});
const seg=(g,w,t,mat,x,y1,z1,y2,z2)=>{const L=Math.hypot(y2-y1,z2-z1),b=box(w,t,L,mat,x,(y1+y2)/2,(z1+z2)/2,g);b.rotation.x=-Math.atan2(y2-y1,z2-z1);return b;};
const cy=(g,a,b,h,mat,x,y,z,rx,rz,s=14)=>{const c=cyl(a,b,h,mat,s);c.position.set(x,y,z);if(rx)c.rotation.x=rx;if(rz)c.rotation.z=rz;g.add(c);return c;};

// ---- K9 천둥 155mm 자주포: 궤도(보기륜 6쌍 · 앞 기동륜 · 뒤 유동륜) · 경사진 앞 장갑 · 길고 각진 포탑 · 52구경장 포신(배연기 · 다공식 포구 제퇴기)
function k9Mesh(){const g=new THREE.Group();
  for(const sd of[-1,1]){const X=sd*1.42;
    for(let i=0;i<6;i++){const z=-2.5+i*1.0;cy(g,.34,.34,.5,vehM,X,.36,z,0,PI/2,16);cy(g,.15,.15,.52,D,X,.36,z,0,PI/2,10);cy(g,.345,.345,.12,rubM,X+sd*.2,.36,z,0,PI/2,16);}
    cy(g,.33,.33,.5,D,X,.8,3.05,0,PI/2,12);cy(g,.37,.37,.16,D,X,.8,3.05,0,PI/2,10);cy(g,.3,.3,.48,vehM,X,.62,-3.25,0,PI/2,14);
    for(const z of[-1.6,0,1.6])cy(g,.1,.1,.4,D,X,.98,z,0,PI/2,8);
    box(.58,.1,5.7,trkM,X,.05,-.05,g);box(.58,.08,6.3,trkM,X,1.17,-.1,g);seg(g,.58,.09,trkM,X,.05,2.8,.9,3.42);seg(g,.58,.09,trkM,X,.9,3.42,1.17,3.1);
    seg(g,.58,.09,trkM,X,.05,-2.85,.7,-3.56);seg(g,.58,.09,trkM,X,.7,-3.56,1.17,-3.2);
    box(.62,.06,7.3,vehM,X,1.33,-.1,g);box(.06,.25,7.3,vehM,X+sd*.31,1.22,-.1,g);
    for(let i=0;i<3;i++)box(.04,.4,.55,D,sd*1.73,1.6,-2.4+i*1.5,g);
    const hl=box(.42,.34,.32,D,sd*1.3,2.08,3.45,g);box(.16,.12,.03,vX.lens,sd*1.3,2.1,3.62,g);box(.1,.1,.03,vX.ind,sd*1.08,2.1,3.62,g);
    box(.04,.5,.04,D,sd*1.52,2.1,3.58,g);box(.04,.5,.04,D,sd*1.08,2.1,3.58,g);box(.48,.04,.04,D,sd*1.3,2.33,3.58,g);
    cy(g,.07,.07,.25,D,sd*.75,.85,3.95,PI/2);}
  box(2.25,.95,6.9,vehM,0,.95,-.15,g);box(3.42,.55,7.0,vehM,0,1.6,-.25,g);
  seg(g,2.6,.14,vehM,0,.5,3.25,1.25,3.95);seg(g,3.42,.14,vehM,0,1.25,3.95,1.9,2.9);box(3.42,.3,.4,vehM,0,1.4,3.3,g);
  cy(g,.38,.38,.08,vehM,-.85,1.98,2.55);for(let i=0;i<3;i++)box(.18,.12,.1,M(0x1a2632,.15,.7),-.85+(i-1)*.22,2.02,2.95,g);
  box(.08,.08,1.3,D,-.35,1.95,2.6,g).rotation.y=.35;box(.08,.08,1.3,D,.35,1.95,2.6,g).rotation.y=-.35;
  box(3.3,1.3,4.6,vehM,0,2.525,-1.35,g);seg(g,3.1,.3,vehM,0,2.35,1.05,3.05,.75);box(3.3,.6,.6,vehM,0,2.15,1.1,g);
  box(3.1,.12,4.3,vehM,0,3.22,-1.45,g);
  for(const sd of[-1,1]){box(.35,.75,2.6,vehM,sd*1.83,2.45,-1.3,g);box(.37,.04,2.62,D,sd*1.83,2.55,-1.3,g);
    for(let i=0;i<4;i++){const s=cy(g,.065,.065,.32,D,sd*1.62,2.95-i*.0,.55-i*.16,PI/2-.5);s.rotation.z=-sd*.35;}
    box(.05,.5,.05,D,sd*1.2,3.5,-3.5,g);}
  box(3.2,.08,.9,D,0,2.95,-4.05,g);for(const sd of[-1,0,1])box(.05,.55,.05,D,sd*1.55,3.2,-4.45,g);box(3.15,.05,.05,D,0,3.45,-4.45,g);box(3.1,.45,.8,M(0x1c1f12,.95,0),0,3.2,-4.05,g);
  cy(g,.5,.55,.35,vehM,-.9,3.42,-.6,0,0,16);cy(g,.46,.46,.06,vehM,-.9,3.63,-.6,0,0,16);for(let i=0;i<5;i++){const a=i/5*PI*2;box(.12,.1,.06,M(0x1a2632,.15,.7),-.9+Math.sin(a)*.5,3.45,-.6+Math.cos(a)*.5,g).rotation.y=a;}
  box(.18,.24,.85,D,-.9,3.85,-.35,g);cy(g,.035,.04,1.3,D,-.9,3.88,.6,PI/2,0,6);box(.22,.2,.3,M(0x3d4a2a,.8,.1),-.68,3.78,-.4,g);box(.5,.4,.04,D,-.9,3.9,.15,g);
  cy(g,.4,.4,.08,vehM,.85,3.3,-1.2);box(.35,.22,.35,D,.85,3.42,-.3,g);box(.25,.18,.2,M(0x1a2632,.15,.7),.85,3.42,-.13,g);
  for(const ax of[-1.3,1.3]){const an=cy(g,.012,.02,3.2,D,ax,4.85,-3.3,0,0,5);an.rotation.x=-.12;}
  box(1.45,1.1,.55,vehM,0,2.45,1.6,g);box(.95,.85,.9,vehM,0,2.45,2.1,g);
  const gun=new THREE.Group();gun.position.set(0,2.45,1.6);gun.rotation.x=-.015;g.add(gun);
  cy(gun,.28,.28,1.9,vehM,0,0,1.4,PI/2,0,18);cy(gun,.31,.31,.12,D,0,0,.5,PI/2,0,18);
  cy(gun,.14,.175,6.4,vehM,0,0,5.55,PI/2,0,18);cy(gun,.23,.23,1.0,vehM,0,0,4.3,PI/2,0,18);cy(gun,.165,.23,.3,vehM,0,0,4.95,PI/2,0,18);cy(gun,.23,.165,.3,vehM,0,0,3.65,PI/2,0,18);
  cy(gun,.19,.19,1.15,D,0,0,9.3,PI/2,0,16);for(let i=0;i<6;i++)cy(gun,.225,.225,.1,vehM,0,0,8.82+i*.19,PI/2,0,16);cy(gun,.24,.24,.12,vehM,0,0,8.72,PI/2,0,16);
  cy(gun,.13,.13,.02,blkM,0,0,9.89,PI/2,0,14);
  return packVeh(g);}

// ---- 천무 다련장(K239): 8×8 차륜 · 방탄 캡(경사진 앞유리 2장 · V자 그릴) · 장비실 · 회전 발사대 · 발사관 6개씩 든 포드 2개
function chunMesh(ready){const g=new THREE.Group();
  for(const z of[3.3,1.85,-1.55,-3.0]){vWheel(g,-1.08,z,.6,.45);vWheel(g,1.08,z,.6,.45);}
  for(const sd of[-1,1]){vFender(g,sd*1.08,2.58,.6,.5,vehM);vFender(g,sd*1.08,-2.28,.6,.5,vehM);
    box(.5,.55,1.1,vehM,sd*1.12,1.35,.15,g);box(.52,.04,1.12,D,sd*1.12,1.45,.15,g);
    cy(g,.09,.12,1.1,D,sd*1.25,.75,-4.25);box(.4,.05,.4,D,sd*1.25,.2,-4.25,g);cy(g,.09,.12,1.1,D,sd*1.3,.75,.62);
    for(let k=0;k<3;k++)box(.45,.04,.3,D,sd*1.2,.75+k*.42,2.35,g);
    const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.62),vM.glass);w.position.set(sd*1.281,2.95,3.45);w.rotation.y=sd*PI/2;g.add(w);
    box(.02,1.8,.04,D,sd*1.285,2.3,2.85,g);box(.02,1.8,.04,D,sd*1.285,2.3,4.05,g);box(.03,.06,.2,vX.chrome,sd*1.3,2.4,3.0,g);
    box(.55,.04,.04,D,sd*1.5,3.25,4.35,g);box(.08,.45,.25,D,sd*1.78,3.05,4.35,g);
    cy(g,.11,.11,.06,vX.chrome,sd*.85,1.25,4.88,PI/2);cy(g,.09,.09,.07,vX.lens,sd*.85,1.25,4.9,PI/2);cy(g,.08,.08,.06,vX.ind,sd*1.12,1.25,4.88,PI/2);
    const an=cy(g,.012,.022,3.6,D,sd*1.05,5.1,2.4,-.42,0,5);}
  box(1.0,.45,9.4,D,0,.95,-.1,g);box(2.55,1.4,2.6,vehM,0,1.7,3.45,g);box(2.55,1.1,1.95,vehM,0,2.95,3.12,g);
  seg(g,2.55,.12,vehM,0,2.4,4.75,3.5,4.1);box(2.5,.12,2.0,vehM,0,3.52,3.12,g);
  for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.8),vM.glass);p.position.set(sd*.58,2.98,4.47);p.rotation.x=-Math.atan2(.65,1.1);g.add(p);}
  box(.1,1.2,.06,D,0,2.95,4.45,g).rotation.x=-Math.atan2(.65,1.1);
  for(const sd of[-1,1]){box(.9,.06,.04,D,sd*.48,2.05,4.77,g).rotation.z=sd*.32;box(.9,.06,.04,D,sd*.48,1.85,4.77,g).rotation.z=sd*.32;}
  box(1.2,.5,.03,vX.grill,0,1.55,4.76,g);seg(g,2.4,.12,vehM,0,.95,4.95,1.05,4.75);box(2.6,.32,.3,D,0,1.0,4.9,g);
  for(const sd of[-1,1])cy(g,.05,.05,.2,vM.red,sd*.7,1.0,5.1,PI/2,0,8);
  box(2.45,2.0,1.5,vehM,0,2.2,1.35,g);for(let i=0;i<4;i++)box(2.47,.04,.04,D,0,1.6+i*.4,1.35,g);
  box(2.5,.35,5.2,vehM,0,1.5,-2.0,g);vRear(g,-4.62,2.5,1.15);
  cy(g,1.0,1.1,.5,D,0,1.93,-2.4,0,0,18);
  const L=new THREE.Group();L.position.set(0,2.18,-2.4);g.add(L);box(2.3,.35,3.6,D,0,.17,-.2,L);
  const P=new THREE.Group();P.position.set(0,.35,-2.1);L.add(P);
  box(2.6,1.55,4.3,vehM,0,.775,2.15,P);box(.06,1.57,4.32,D,0,.775,2.15,P);
  for(const z of[.4,2.15,3.9]){box(2.64,.06,.08,D,0,1.56,z,P);box(2.64,.06,.08,D,0,.0,z,P);for(const sd of[-1,1])box(.04,1.56,.08,D,sd*1.31,.775,z,P);}
  const capM=M(0xd2c7a0,.8,0,{map:vehT});box(2.56,1.5,.06,D,0,.775,4.3,P);
  for(const pd of[-1,1])for(let c=0;c<3;c++)for(let r=0;r<2;r++){const cx=pd*.65+(c-1)*.39,yy=.45+r*.62;
    cy(P,.17,.17,.06,capM,cx,yy,4.34,PI/2,0,14);box(.3,.035,.02,D,cx,yy,4.38,P);box(.035,.3,.02,D,cx,yy,4.38,P);}
  if(ready){L.rotation.y=PI;P.rotation.x=-.8;}
  return packVeh(g);}

// ---- 자주포 진지 (사진처럼): 흙으로 덮은 콘크리트 굴 — 앞면은 사다리꼴 위장 도색 벽 · 위 차양 · 양옆 계단 · 철제 환기문 2개, 안은 콘크리트, 앞뒤로 뚫림
const conT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9d9a90';g.fillRect(0,0,w,h);speck(g,w,h,6000,.12);g.fillStyle='rgba(60,58,50,.15)';for(let i=0;i<12;i++)g.fillRect(rnd()*w,0,3+rnd()*6,h*rnd());},[1,1]);
const conM=M(0xa8a8a2,.92,0,{map:conT});
const facT=camoTex('#4f7a48',['#232a3e','#6b5c4c','#232a3e','#3e6a3a'],'#e8e0c8',16,38);facT.repeat.set(1/14,1/14);
const facM=M(0x80807a,.9,0,{map:facT});
const earthT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#55603a';g.fillRect(0,0,w,h);const C=['#6d6142','#46522e','#7a6c4a','#3a4527'];for(let i=0;i<900;i++){g.fillStyle=C[i%4];g.fillRect(rnd()*w,rnd()*h,2+rnd()*9,2+rnd()*5);}speck(g,w,h,3000,.15);},[1,1]);
earthT.repeat.set(1/8,1/8);const earthM=M(0xb0b0a8,1,0,{map:earthT});
const ventT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#2a2e2c';g.fillRect(0,0,w,h);for(let y=6;y<h-6;y+=9){g.fillStyle='#151816';g.fillRect(6,y,w-12,4);g.fillStyle='#3e4340';g.fillRect(6,y+4,w-12,2);}g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4);g.fillRect(w/2-2,0,4,h);});
const ventM=M(0xffffff,.6,.5,{map:ventT});
const shellM=M(0x1c2016,.6,.4),fuzeM=M(0x4a4020,.4,.6);
function bunkerMesh(){const g=new THREE.Group(),S=new THREE.Shape();
  [[-13,0],[-3.5,0],[-3.5,5.8],[3.5,5.8],[3.5,0],[13,0],[6.5,8.2],[-6.5,8.2]].forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));
  const eg=new THREE.ExtrudeGeometry(S,{depth:16,bevelEnabled:false});eg.translate(0,0,-8);const mo=new THREE.Mesh(eg,[facM,earthM]);g.add(mo);
  for(const sd of[-1,1])box(.3,5.8,16,conM,sd*3.35,2.9,0,g);box(7,.3,16,conM,0,5.65,0,g);box(7,.1,16.4,conM,0,.05,0,g);
  box(9.6,.4,1.8,conM,0,6.1,8.9,g);box(9.6,.12,.12,D,0,5.88,9.75,g);
  for(const sd of[-1,1]){box(3.8,2.6,.25,ventM,sd*6.1,1.3,8.12,g);box(4.0,.15,.35,conM,sd*6.1,2.68,8.12,g);
    for(let k=0;k<11;k++){const t=(k+.5)/11;box(.8,.45,1.3,conM,sd*(13-6.5*t-.2),8.2*t+.12,7.35,g);}
    }
  box(8.4,.12,7,conM,0,.06,11.5,g);
  const pole=cy(g,.07,.09,5.5,D,9.8,2.75,10.5,0,0,8);box(.9,.15,.35,D,9.4,5.5,10.5,g);box(.6,.06,.25,M(0xfff4d8,.3,0,{emissive:0x8a7a50}),9.3,5.42,10.5,g);
  for(let i=0;i<10;i++){const x=2.65+(i%2)*.24,z=-6.8+(i>>1)*.28;cy(g,.078,.078,.62,shellM,x,.41,z,0,0,10);cy(g,.078,.02,.24,fuzeM,x,.84,z,0,0,10);}
  box(1.2,.5,.6,M(0x161c0e,.85,0),-2.4,.35,-6.2,g);box(1.2,.5,.6,M(0x161c0e,.85,0),-2.4,.85,-6.2,g);
  return packVeh(g);}

// ---- 천무 방벽: ㄷ자 흙 둑(사다리꼴 단면), 앞(남쪽)이 트임
const bermGeo=len=>{const S=new THREE.Shape();[[-2.6,0],[2.6,0],[.7,3.3],[-.7,3.3]].forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));const e=new THREE.ExtrudeGeometry(S,{depth:len,bevelEnabled:false});e.translate(0,0,-len/2);return e;};
const bSide=bermGeo(17),bBack=bermGeo(18.5);

const k9T=k9Mesh(),bkT=bunkerMesh(),chT=chunMesh(false),chR=chunMesh(true);
const place=(tpl,x,z,ry)=>{const o=tpl.clone();o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);return o;};
// 포대 4개 × 5문: 북쪽 줄 A·B, 남쪽 줄 C·D. 진지는 북쪽(적)을 향하고, 가운데가 조금 앞으로 나온 활 모양
const BAT=[[-420,-150],[-110,-150],[-420,60],[-110,60]];ARTY.k9=[];
BAT.forEach(([bx,bz],b)=>{for(let j=0;j<5;j++){const x=AX+bx+(j-2)*50,z=AZ+bz+Math.abs(j-2)*7;place(bkT,x,z,PI);ARTY.k9.push(place(k9T,x,z-.5,PI));
  extBoxes.push([x-13,x-3.2,z-8,z+8],[x+3.2,x+13,z-8,z+8],[x-1.8,x+1.8,z-4.6,z+3.5],[x-10,x-9.6,z-10.7,z-10.3]);
  for(const sd of[-1,1]){const tr=new THREE.Mesh(new THREE.ConeGeometry(1.2+rnd()*.5,3.4+rnd()*1.2,7),M(0x16240f,.95,0));tr.position.set(x+sd*(2+rnd()*3),8.2+1.8,z+(rnd()-.5)*8);tr.castShadow=true;scene.add(tr);}}});
// 천무 8대: 동쪽 방벽 안, 뒤로 들어가 앞(남쪽)을 보고 섬. 2대는 발사대를 돌려 북쪽으로 세운 사격 준비 자세
ARTY.ch=[];for(let i=0;i<8;i++){const x=AX+265+i*50,z=AZ-40;
  for(const sd of[-1,1]){const m=new THREE.Mesh(bSide,earthM);m.position.set(x+sd*6.6,0,z);m.castShadow=m.receiveShadow=true;scene.add(m);extBoxes.push([x+sd*6.6-2.6,x+sd*6.6+2.6,z-8.5,z+8.5]);}
  const bk=new THREE.Mesh(bBack,earthM);bk.rotation.y=PI/2;bk.position.set(x,0,z-10.2);bk.castShadow=bk.receiveShadow=true;scene.add(bk);extBoxes.push([x-9.2,x+9.2,z-12.8,z-7.6]);
  box(9,.1,18,conM,x,.05,z+.5);ARTY.ch.push(place(i===2||i===5?chR:chT,x,z,0));extBoxes.push([x-1.35,x+1.35,z-4.8,z+4.95]);}

// 바닥 · 길: 부대 터(흙 섞인 풀밭) · 자갈길(본 도로 · 포대 뒤 길 · 정문 길)
{const gT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5b6640';g.fillRect(0,0,w,h);const C=['#6b7148','#4d5934','#7d7652','#525f37'];for(let i=0;i<2500;i++){g.fillStyle=C[i%4];g.fillRect(rnd()*w,rnd()*h,3+rnd()*14,2+rnd()*8);}speck(g,w,h,8000,.12);},[40,20]);
  const W=ARTY.x1-ARTY.x0+80,H=ARTY.z1-ARTY.z0+80,gp=new THREE.Mesh(new THREE.PlaneGeometry(W,H),M(0xb4b4ac,1,0,{map:gT}));gp.rotation.x=-PI/2;gp.position.set(AX+(ARTY.x0+ARTY.x1)/2,.02,AZ+(ARTY.z0+ARTY.z1)/2);gp.receiveShadow=true;scene.add(gp);
  const rT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8c8574';g.fillRect(0,0,w,h);speck(g,w,h,9000,.25);g.fillStyle='rgba(70,62,48,.25)';g.fillRect(w*.22,0,w*.14,h);g.fillRect(w*.64,0,w*.14,h);},[1,1]);
  const road=(x0,z0,x1,z1,wd)=>{const L=Math.hypot(x1-x0,z1-z0),t=rT.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,L/wd/1.5);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(wd,L),M(0xc8c8c0,1,0,{map:t}));m.rotation.set(-PI/2,0,Math.atan2(x1-x0,z1-z0)+PI);m.position.set(AX+(x0+x1)/2,.06,AZ+(z0+z1)/2);m.receiveShadow=true;scene.add(m);};
  road(-600,190,660,190,9);road(20,190,20,ARTY.z1+300,8);road(-420,190,-420,-118,7);road(-110,190,-110,-118,7);road(440,190,440,-22,7);
  for(const [bx,bz] of BAT)road(bx-135,bz+24,bx+135,bz+24,7);road(240,-20,640,-20,8);}

// 대대 본부 · 생활관 · 정비반 · 태극기 · 철조망 울타리 · 정문
bldg(AX+20,AZ+240,44,16,2,PI,'제○○포병대대 본부',0xd2cbb8);bldg(AX-90,AZ+250,50,14,3,PI,'생활관 1동',0xcfc6b2);bldg(AX+135,AZ+250,50,14,3,PI,'생활관 2동',0xcfc6b2);
bldg(AX+330,AZ+245,46,18,1,PI,'포대 정비반 · 탄약 정비',0xbdb6a2);flagPole(AX+20,AZ+214,false,12);flagPole(AX+12,AZ+214,false,10);
for(let i=0;i<4;i++){const t=armyTruck();t.position.set(AX+300+i*7,0,AZ+222);t.rotation.y=PI;extBoxes.push([AX+296+i*7,AX+304+i*7,AZ+218,AZ+226]);}
{const fT=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(150,155,150,.9)';g.lineWidth=2;for(let k=-w;k<w*2;k+=16){g.beginPath();g.moveTo(k,0);g.lineTo(k+h,h);g.stroke();g.beginPath();g.moveTo(k+h,0);g.lineTo(k,h);g.stroke();}});
  fT.wrapS=fT.wrapT=THREE.RepeatWrapping;const fM=M(0xffffff,.6,.5,{map:fT,transparent:true,alphaTest:.3,side:THREE.DoubleSide}),posts=[];
  const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),geo=new THREE.PlaneGeometry(L,2.6),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/2.6,uv.getY(i));
    const m=new THREE.Mesh(geo,fM);m.position.set(AX+(x0+x1)/2,1.3,AZ+(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);scene.add(m);
    const w=box(L,.03,.03,D,AX+(x0+x1)/2,2.85,AZ+(z0+z1)/2);w.rotation.y=m.rotation.y;const w2=box(L,.03,.03,D,AX+(x0+x1)/2,3.05,AZ+(z0+z1)/2);w2.rotation.y=m.rotation.y;
    const n=Math.ceil(L/4);for(let i=0;i<=n;i++)posts.push([AX+x0+(x1-x0)*i/n,1.6,AZ+z0+(z1-z0)*i/n]);};
  const {x0,x1,z0,z1}=ARTY;fence(x0,z0,x1,z0);fence(x1,z0,x1,z1);fence(x0,z1,x0,z0);fence(x0,z1,8,z1);fence(32,z1,x1,z1);
  inst(new THREE.CylinderGeometry(.05,.05,3.2,6),D,posts,false);
  for(const sd of[-1,1]){box(1,3.5,1,conM,AX+20+sd*13,1.75,AZ+z1);box(2.4,2.6,2.4,M(0xd8d2c0,.8,0),AX+20+sd*16,1.3,AZ+z1+4);}
  const bar=box(11,.12,.12,M(0xc0221a,.5,.1),AX+14,1.1,AZ+z1);bar.rotation.z=.9;
  mkPerson(AX+5,AZ+z1+3,PI,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});mkPerson(AX+35,AZ+z1+3,PI,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});}
for(let b=0;b<4;b++){const [bx,bz]=BAT[b];mkPerson(AX+bx-30,AZ+bz+16,0,{uni:armyM,helm:pM.helm,mode:'talk'});mkPerson(AX+bx-29,AZ+bz+17.2,PI,{uni:armyM,helm:pM.helm,mode:'talk'});
  mkPerson(AX+bx+52,AZ+bz-14,PI,{uni:armyM,helm:pM.helm,rifle:true,mode:'idle'});}

// 주변 산 · 숲 (사진처럼 뒤로 산줄기, 부대 둘레는 소나무 숲)
{const hm=M(0x3c4a2c,1,0,{flatShading:true}),cx=AX+30,cz=AZ+40;
  for(let i=0;i<60;i++){const a=rnd()*PI*2,d=1100+rnd()*2600,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d*.8-(a>PI?400:0);if(z<-19700)continue;
    const r=260+rnd()*600,h=90+rnd()*230,ddx=Math.max(0,AX+ARTY.x0-x,x-AX-ARTY.x1),ddz=Math.max(0,AZ+ARTY.z0-z,z-AZ-ARTY.z1);if(Math.hypot(ddx,ddz)<r+250)continue;const geo=new THREE.ConeGeometry(r,h,11,3),p=geo.attributes.position;
    for(let k=0;k<p.count;k++){const y=p.getY(k);if(y<h/2-1){const s=1+(rnd()-.5)*.25;p.setX(k,p.getX(k)*s);p.setZ(k,p.getZ(k)*s);p.setY(k,y+(rnd()-.5)*h*.06);}}geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,hm);m.position.set(x,h/2-2,z);m.rotation.y=rnd()*3;scene.add(m);}
  const T=[],R=ARTY;for(let i=0;i<1500&&T.length<1100;i++){const x=AX+R.x0-500+rnd()*(R.x1-R.x0+1000),z=AZ+R.z0-400+rnd()*(R.z1-R.z0+800);
    if(x>AX+R.x0-12&&x<AX+R.x1+12&&z>AZ+R.z0-12&&z<AZ+R.z1+12)continue;if(Math.abs(x-AX-20)<10&&z>AZ+R.z1)continue;T.push([x,0,z,rnd()*3,.8+rnd()*.6]);}
  const pg=mergeGeos([[2.4,3.6,3.0],[1.9,3.2,4.6],[1.3,2.6,6.0]].map(([r,h,y])=>{const c=new THREE.ConeGeometry(r,h,8);c.translate(0,y,0);return c;}));
  const pm=inst(pg,M(0xffffff,.95,0),T,true),tc=new THREE.Color();T.forEach((_,i)=>{tc.setHSL(.27+rnd()*.06,.38+rnd()*.1,.1+rnd()*.06);pm.setColorAt(i,tc);});pm.instanceColor.needsUpdate=true;
  inst(new THREE.CylinderGeometry(.18,.28,2.4,6),M(0x3a2e20,.9,0),T.map(t=>[t[0],1.2*t[4],t[2],0,t[4]]),false);}
GEO.push(['🎯 아군 포병대대 (K9 · 천무)',AX,AZ+900]);}
