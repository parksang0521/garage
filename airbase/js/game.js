{
const $=id=>document.getElementById(id);
const PI=Math.PI;
const MODEL_URLS=['f15e.glb'];
const FLEET_URLS=['fleet.glb'];
const EXTRA_URLS=['extra.glb'];

/* ---------- 무장 / 스테이션 / 임무 데이터 ---------- */
const W={
  AIM9:{short:'AIM-9',ko:'단거리 공대공 미사일',kg:85,tpl:'aim9-l1'},
  AIM120:{short:'AIM-120',ko:'중거리 공대공 미사일',kg:161,tpl:'aim120-l1'},
  GBU12:{short:'GBU-12',ko:'500파운드급 레이저 유도폭탄',kg:227,tpl:'gbu12-lc1'},
  GBU24:{short:'GBU-24',ko:'2,000파운드급 레이저 유도폭탄',kg:1050,tpl:'gbu24-l'},
  MK82:{short:'Mk-82',ko:'500파운드급 일반 폭탄',kg:241,tpl:'@mk82'},
  MK84:{short:'Mk-84',ko:'2,000파운드급 일반 폭탄',kg:925,tpl:'@mk84'},
  GBU31:{short:'GBU-31',ko:'2,000파운드급 JDAM (GPS 유도)',kg:934,tpl:'@gbu31'},
  TANK:{short:'600 GAL',ko:'외부 연료탱크(연료 포함)',kg:2000,tpl:'tank-c'}
};
const BODY_R={MK82:.137,MK84:.229,GBU31:.229};
const AC_NAME={F15E:'F-15K',B52:'B-52',B1B:'B-1B',B2:'B-2',F22:'F-22',F35:'F-35'};
// F-15E 스테이션: 날개(레일·파일런) + 동체 중앙 + 좌우 컨포멀 연료탱크(CFT) 접선 장착점
const STA_DEF=[
  ['2A','좌측 날개 외측 레일','rail',{AIM9:'aim9-l1',AIM120:'aim120-l1'}],
  ['2','좌측 날개 파일런','pyl',{TANK:'tank-l',GBU24:'gbu24-l',MK84:'mk84-l'}],
  ['2B','좌측 날개 내측 레일','rail',{AIM9:'aim9-l2',AIM120:'aim120-l2'}],
  ['LC1','좌측 CFT 전방','cft',{GBU12:'gbu12-lc1',MK82:'mk82-lc1'}],
  ['LC2','좌측 CFT 중앙','cft',{GBU12:'gbu12-lc2',MK82:'mk82-lc2'}],
  ['LC3','좌측 CFT 후방','cft',{GBU12:'gbu12-lc3',MK82:'mk82-lc3'}],
  ['5','동체 중앙(센터라인)','pyl',{TANK:'tank-c'}],
  ['RC3','우측 CFT 후방','cft',{GBU12:'gbu12-rc3',MK82:'mk82-rc3'}],
  ['RC2','우측 CFT 중앙','cft',{GBU12:'gbu12-rc2',MK82:'mk82-rc2'}],
  ['RC1','우측 CFT 전방','cft',{GBU12:'gbu12-rc1',MK82:'mk82-rc1'}],
  ['8B','우측 날개 내측 레일','rail',{AIM9:'aim9-r1',AIM120:'aim120-r1'}],
  ['8','우측 날개 파일런','pyl',{TANK:'tank-r',GBU24:'gbu24-r',MK84:'mk84-r'}],
  ['8A','우측 날개 외측 레일','rail',{AIM9:'aim9-r2',AIM120:'aim120-r2'}]
];
// 폭격기: 주기 위치와 폭탄창 장착점(기체 기준 좌표, 기수 +z)
const BOMBERS={
  B52:{node:'b52',x:-820,z:640,ry:PI,len:49,carts:['MK82'],slots:[]},
  B1B:{node:'b1b',x:-730,z:640,ry:PI,len:45,carts:['MK82','MK84','GBU31'],slots:[]},
  B2:{node:'b2',x:-390,z:640,ry:PI,len:21,carts:['MK84','GBU31'],slots:[]},
  F22:{node:'f22',doors:'f22_do',x:475,z:110,len:19,carts:['AIM120'],slots:[]},
  F35:{node:'f35',doors:'f35_do',x:600,z:110,len:17,carts:['AIM120','GBU31','GBU12'],slots:[]}
};
[[2.9,'앞'],[5.1,'가운데'],[7.3,'뒤']].forEach(([z,w],i)=>[[.42,'좌'],[-.42,'우']].forEach(([x,sd],j)=>BOMBERS.B52.slots.push({id:`W${i*2+j+1}`,name:`폭탄창 ${w} ${sd}`,x,z,top:1.2,allow:['MK82']})));
[['F',6.85,'전방'],['M',1.98,'중앙'],['A',-8.19,'후방']].forEach(([b,z,w])=>[[0,3.47,'아래'],[.67,4.14,'좌'],[-.67,4.14,'우']].forEach(([x,cy,sd],j)=>BOMBERS.B1B.slots.push({id:`${b}${j+1}`,name:`${w} 폭탄창 ${sd}`,x,z,cy,allow:['MK82','MK84','GBU31']})));
[[1.18,'L','좌측'],[-1.19,'R','우측']].forEach(([bx,b,w])=>[-.45,.45].forEach(dx=>[[2.8,'앞'],[-.8,'뒤']].forEach(([z,f])=>BOMBERS.B2.slots.push({id:`${b}${BOMBERS.B2.slots.filter(q=>q.id[0]===b).length+1}`,name:`${w} 폭탄창 ${f} ${Math.abs(bx+dx)>Math.abs(bx)?'바깥':'안쪽'}`,x:bx+dx,z,cy:2.1,allow:['MK84','GBU31']}))));
[1,-1].forEach(sd=>[.35,.65,.95].forEach((x,i)=>BOMBERS.F22.slots.push({id:`${sd>0?'L':'R'}${i+1}`,name:`${sd>0?'좌측':'우측'} 주 무장창 ${['안쪽','가운데','바깥'][i]}`,x:sd*x,z:.46,cy:1.12,allow:['AIM120']})));
[1,-1].forEach(sd=>{BOMBERS.F35.slots.push({id:`${sd>0?'L':'R'}1`,name:`${sd>0?'좌측':'우측'} 무장창 안쪽 (공대공)`,x:sd*.6,z:-.76,cy:1.82,allow:['AIM120']});
  BOMBERS.F35.slots.push({id:`${sd>0?'L':'R'}2`,name:`${sd>0?'좌측':'우측'} 무장창 바깥 (공대지)`,x:sd*1.08,z:-.76,cy:1.78,allow:['GBU31','GBU12']});});
let STA=[];
const MISSIONS=[
  {ac:'F15E',name:'근접 항공 지원 (CAS)',desc:'지상군을 직접 지원합니다. CFT에 GBU-12 여섯 발, 자위용 공대공 미사일, 센터라인 연료탱크.',req:{GBU12:6,AIM120:2,AIM9:2,TANK:1}},
  {ac:'F15E',name:'정밀 타격 (딥 스트라이크)',desc:'적 후방의 견고한 표적. 날개 파일런에 GBU-24 두 발, CFT에 GBU-12 네 발.',req:{GBU24:2,GBU12:4,AIM120:2,TANK:1}},
  {ac:'F15E',name:'재래식 폭격 (Mk 폭탄)',desc:'유도 장치 없는 일반 폭탄. CFT에 Mk-82 여섯 발, 날개 파일런에 Mk-84 두 발.',req:{MK82:6,MK84:2,AIM120:2,AIM9:2,TANK:1}},
  {ac:'F15E',name:'공대공 호위',desc:'타격 편대를 엄호합니다. 날개 레일에 공대공 미사일, 외부 연료탱크 세 개.',req:{AIM120:2,AIM9:2,TANK:3}},
  {ac:'B52',name:'B-52 융단 폭격',desc:'폭격기 주기장의 B-52. 폭탄창에 Mk-82 여섯 발을 매답니다.',req:{MK82:6}},
  {ac:'B1B',name:'B-1B 장거리 타격',desc:'세 개의 폭탄창 회전 발사기에 GBU-31·Mk-84·Mk-82를 세 발씩.',req:{GBU31:3,MK84:3,MK82:3}},
  {ac:'B2',name:'B-2 스텔스 침투 타격',desc:'좌우 폭탄창에 GBU-31 네 발과 Mk-84 네 발. 동체 밑이 낮아 앉아서(C) 들어가야 합니다.',req:{GBU31:4,MK84:4}},
  {ac:'F15E',name:'자유 장착 (F-15K)',desc:'목표 없이 스테이션 규칙 안에서 원하는 대로 장착해봅니다.',req:null}
];

/* ---------- 렌더러 ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,logarithmicDepthBuffer:true});
// 그래픽: 고품질(블룸 · 큰 그림자 · 60fps) / 가벼움(해상도 1배 · 작은 그림자 · 30fps). 아이패드 · 휴대폰은 처음에 가벼움
const LOWDEV=('ontouchstart' in window)||navigator.maxTouchPoints>0;let FX=!LOWDEV;try{const q=localStorage.getItem('f15gq');if(q)FX=q==='high';}catch(e){}
const pxr=()=>FX?Math.min(devicePixelRatio,1.5):1;let lastFrame=0,SHF=0;
renderer.setPixelRatio(pxr());
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=FX?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x161c28,45,150);
const camera=new THREE.PerspectiveCamera(68,1,.08,9000);
camera.rotation.order='YXZ';scene.add(camera);
var composer=null,bloom=null,finalPass=null;
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);finalPass.uniforms.res.value.set(innerWidth,innerHeight);}}
addEventListener('resize',resize);resize();
// 금속·도장면 반사를 위한 은은한 실내 환경광
let envTex=null;
try{ if(THREE.RoomEnvironment){ const pm=new THREE.PMREMGenerator(renderer); envTex=pm.fromScene(new THREE.RoomEnvironment(),.04).texture; } }catch(e){}

function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
const M=(c,r=.6,m=.2,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const box=(w,h,d,mat,x,y,z,p)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);me.position.set(x,y,z);(p||scene).add(me);return me;};
const cyl=(a,b,h,mat,s=16)=>new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),mat);
const shadows=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});return o;};

scene.background=canvasTex(4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#050812');gr.addColorStop(.55,'#12203a');gr.addColorStop(.75,'#2b2f4a');gr.addColorStop(1,'#141822');g.fillStyle=gr;g.fillRect(0,0,w,h);});

/* ---------- 항공기 엄체호(HAS) — 흙을 덮은 콘크리트 아치 격납고 ---------- */
const HX=13,HZ=20,WALL=4,ARCH=5.6;     // 내부 반폭 · 반길이 · 수직벽 높이 · 아치 높이 (천장 최고 9.6m)
const FZ=19.4,FT=2;                     // 전면 콘크리트 파사드 안쪽 면 · 두께
const DZ=FZ+FT+.65;
// 07호 엄체호는 90° 돌려서 문이 동쪽을 봄: 겉모습만 그룹으로 돌리고(rot07), 충돌 · 상호작용 계산은 원래(07 기준) 좌표로 바꿔서 함
const R07=PI/2,C07=Math.cos(R07),S07=Math.sin(R07),DZ07=22;let ROT07=false;   // DZ07: 07호 엄체호를 남쪽으로 옮긴 거리 (제102전투비행대대 본부와 같은 줄)
const in07L=(lx,lz)=>Math.abs(lx)<30&&lz>-26&&lz<62;
const l07=(x,z)=>ROT07?[x*C07-(z-DZ07)*S07,x*S07+(z-DZ07)*C07]:[x,z];
function to07(x,z){if(!ROT07)return [x,z];const q=l07(x,z);return in07L(q[0],q[1])?q:[x,z];}
const _w07=new THREE.Vector3(),w07=v=>_w07.set(v.x*C07+v.z*S07,v.y,-v.x*S07+v.z*C07+DZ07);                     // 방폭문 중심 z
const archY=x=>WALL+ARCH*Math.sqrt(Math.max(0,1-(x/HX)**2));
function profile(sx=1,sy=1,n=44){const p=[[-HX*sx,0],[-HX*sx,WALL]];for(let i=1;i<n;i++){const t=i/n*PI;p.push([-HX*sx*Math.cos(t),WALL+ARCH*sy*Math.sin(t)]);}p.push([HX*sx,WALL],[HX*sx,0]);return p;}
function vault(p,z0,z1,mat,segZ=12){
  const pos=[],uv=[],idx=[],L=[0];
  for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const col=[],ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  for(let j=0;j<=segZ;j++){const z=z0+(z1-z0)*j/segZ;p.forEach(([x,y],i)=>{pos.push(x,y,z);uv.push(L[i]/4,(z-z0)/4);const k=(.5+.5*ss(0,3.6,y))*(.72+.28*ss(0,2.5,z-z0));col.push(k,k,k);});}
  const n=p.length;for(let j=0;j<segZ;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m;
}
const shapeOf=p=>{const s=new THREE.Shape();p.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s;};

// 프리캐스트 콘크리트 질감 (4m 단위 이음매, 빗물 얼룩)
// 프리캐스트 콘크리트: 높이맵 하나에서 색 · 노멀맵을 함께 만듦 (패널 이음매, 기포 자국, 거푸집 타이 구멍)
function hmap(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,w,h);fn(g,w,h);return c;}
function normalTex(hc,str){const w=hc.width,h=hc.height,sd=hc.getContext('2d').getImageData(0,0,w,h).data,o=new ImageData(w,h),d=o.data;
  const H=(x,y)=>sd[((((y+h)%h)*w)+((x+w)%w))*4];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x+1,y)-H(x-1,y))/255*str,dy=(H(x,y+1)-H(x,y-1))/255*str,l=Math.hypot(dx,dy,1),i=(y*w+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255;}
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;}
const blotch=(g,w,h,n,cols,a)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=30+Math.random()*120,c=cols[i%cols.length],gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c.replace('A',a));gr.addColorStop(1,c.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}};
const bug=[...Array(260)].map(()=>[Math.random()*512,Math.random()*512,.5+Math.random()*1.3]);
const concH=hmap(512,512,(g,w,h)=>{
  blotch(g,w,h,34,['rgba(60,60,60,A)','rgba(200,200,200,A)'],.2);
  for(let i=0;i<42000;i++){const v=85+Math.random()*90|0;g.fillStyle=`rgba(${v},${v},${v},.25)`;g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5);}
  g.fillStyle='#1e1e1e';bug.forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,PI*2);g.fill();});
  const groove=hz=>[[0,4,45],[4,3,95],[-4,4,45],[-7,3,95]].forEach(([o,sz,v])=>{g.fillStyle=`rgb(${v},${v},${v})`;const q=o<0?(hz?h:w)+o:o;hz?g.fillRect(0,q,w,sz):g.fillRect(q,0,sz,h);});
  groove(true);groove(false);
  g.fillStyle='#333';for(const x of[128,384])for(const y of[128,384]){g.beginPath();g.arc(x,y,7,0,PI*2);g.fill();}
});
const concC=document.createElement('canvas');concC.width=concC.height=512;
{const g=concC.getContext('2d');g.fillStyle='#979994';g.fillRect(0,0,512,512);
  g.globalCompositeOperation='overlay';g.globalAlpha=.5;g.drawImage(concH,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  blotch(g,512,512,12,['rgba(128,118,100,A)','rgba(150,158,164,A)','rgba(90,92,88,A)'],.22);
  for(let i=0;i<12;i++){const y=Math.random()*512,hh=6+Math.random()*26,gr=g.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,'rgba(70,72,68,0)');gr.addColorStop(.5,'rgba(70,72,68,.14)');gr.addColorStop(1,'rgba(70,72,68,0)');g.fillStyle=gr;g.fillRect(0,y,512,hh);}
  g.fillStyle='rgba(45,45,45,.3)';bug.forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r*.8,0,PI*2);g.fill();});}
const concTex=rep=>{const t=new THREE.CanvasTexture(concC);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;};
const concN=normalTex(concH,3.2),concN4=concN.clone();concN4.needsUpdate=true;concN4.repeat.set(.25,.25);
const vaultM=M(0xffffff,.93,.02,{envMapIntensity:.35,map:concTex(1),normalMap:concN,normalScale:new THREE.Vector2(.9,.9),side:THREE.DoubleSide,vertexColors:true});
const concM=M(0xffffff,.93,.02,{envMapIntensity:.35,map:concTex(.25),normalMap:concN4,normalScale:new THREE.Vector2(.9,.9)});

// 바닥
const FW=1040,FH=1600,P=(x,z)=>[(x+HX)*40,(z+HZ)*40];
const oil=[];for(let i=0;i<48;i++){const [a,b]=i<18?P((Math.random()-.5)*4,-6-Math.random()*6):i<28?P(-10.6+(Math.random()-.5)*2,(Math.random()-.5)*22):[Math.random()*FW,Math.random()*FH];
  oil.push([a,b,10+Math.random()*(i<28?40:80),i<28?.38:.16,.5+Math.random()*.5,Math.random()*PI]);}
function marks(g,C){
  g.strokeStyle=C('rgba(25,25,25,.85)');g.lineWidth=3;
  for(const x of[-4,4])for(const z of[-15,-6,3,12]){const [a,b]=P(x,z);g.beginPath();g.arc(a,b,7,0,PI*2);g.stroke();}
  g.fillStyle=C('#d9aa22');
  let [a,b]=P(-.08,-11);g.fillRect(a,b,6.4,30.2*40);
  [a,b]=P(-1.5,11.5);g.fillRect(a,b,120,10);
  g.setLineDash([40,26]);g.strokeStyle=C('#d9aa22');g.lineWidth=7;[a,b]=P(-7.5,-11.5);g.strokeRect(a,b,15*40,23.5*40);g.setLineDash([]);
  [a,b]=P(-12.6,-12.4);const bw=4.3*40,bh=25.2*40;
  g.fillStyle=C('#b8362b');g.fillRect(a,b,bw,12);g.fillRect(a,b+bh-12,bw,12);g.fillRect(a,b,12,bh);g.fillRect(a+bw-12,b,12,bh);
  g.fillStyle=C('rgba(235,235,230,.9)');for(let x=a;x<a+bw;x+=48){g.fillRect(x,b,24,12);g.fillRect(x,b+bh-12,24,12);}for(let y=b;y<b+bh;y+=48){g.fillRect(a,y,12,24);g.fillRect(a+bw-12,y,12,24);}
  g.save();[a,b]=P(-8.95,0);g.translate(a,b);g.rotate(-PI/2);g.fillStyle=C('#d9aa22');g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('ARMAMENT STAGING · 무장 대기구역',0,0);g.restore();
  g.fillStyle=C('#d9aa22');g.textAlign='center';[a,b]=P(0,14.2);g.font='bold 48px sans-serif';g.fillText('STOP',a,b);
  [a,b]=P(-HX,18.4);g.fillStyle=C('#d9aa22');g.fillRect(a,b,FW,40);g.fillStyle=C('#1b1b1b');for(let x=-40;x<FW;x+=60){g.beginPath();g.moveTo(x,b+40);g.lineTo(x+30,b);g.lineTo(x+55,b);g.lineTo(x+25,b+40);g.fill();}
  g.fillStyle=C('#d9aa22');g.font='bold 44px sans-serif';[a,b]=P(0,17.2);g.fillText('방폭문 작동구역 · 문 개폐 중 진입 금지',a,b);
}
const oilShape=(g,fill)=>oil.forEach(([x,y,r,al,ry,rot])=>{const gr=g.createRadialGradient(x,y,0,x,y,r);fill(gr,al);g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*ry,rot,0,PI*2);g.fill();});
const floorH=hmap(FW,FH,(g,w,h)=>{
  blotch(g,w,h,40,['rgba(60,60,60,A)','rgba(200,200,200,A)'],.16);
  for(let i=0;i<70000;i++){const v=80+Math.random()*96|0;g.fillStyle=`rgba(${v},${v},${v},.3)`;g.fillRect(Math.random()*w,Math.random()*h,2,2);}
  g.fillStyle='#262626';for(let x=0;x<=w;x+=173)g.fillRect(x-2,0,4,h);for(let y=0;y<=h;y+=200)g.fillRect(0,y-2,w,4);
  g.strokeStyle='rgba(35,35,35,.85)';g.lineWidth=1.3;for(let i=0;i<16;i++){let x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<12;k++){x+=(Math.random()-.5)*34;y+=(Math.random()-.5)*34;g.lineTo(x,y);}g.stroke();}
});
const floorC=document.createElement('canvas');floorC.width=FW;floorC.height=FH;
{const g=floorC.getContext('2d');g.fillStyle='#7a7d7c';g.fillRect(0,0,FW,FH);
  g.globalCompositeOperation='overlay';g.globalAlpha=.55;g.drawImage(floorH,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;
  blotch(g,FW,FH,36,['rgba(98,100,96,A)','rgba(140,141,136,A)','rgba(112,104,92,A)'],.22);
  for(const [x,z0] of [[0,6],[-1.62,-2],[1.62,-2]]){const [a,b0]=P(x,z0);for(let i=0;i<6;i++){g.strokeStyle=`rgba(22,22,22,${.04+Math.random()*.06})`;g.lineWidth=8+Math.random()*12;g.beginPath();g.moveTo(a+(Math.random()-.5)*14,b0);g.bezierCurveTo(a+(Math.random()-.5)*30,b0+300,a+(Math.random()-.5)*40,FH-300,a+(Math.random()-.5)*60,FH);g.stroke();}}
  oilShape(g,(gr,al)=>{gr.addColorStop(0,`rgba(26,22,16,${al})`);gr.addColorStop(.7,`rgba(26,22,16,${al*.6})`);gr.addColorStop(1,'rgba(26,22,16,0)');});
  marks(g,c=>c);
  for(let i=0;i<16000;i++){g.fillStyle=`rgba(120,122,120,${.25+Math.random()*.35})`;g.fillRect(Math.random()*FW,Math.random()*FH,2+Math.random()*3,2);}
}
const roughC=document.createElement('canvas');roughC.width=FW;roughC.height=FH;
{const g=roughC.getContext('2d');g.fillStyle='rgb(176,176,176)';g.fillRect(0,0,FW,FH);
  blotch(g,FW,FH,40,['rgba(120,120,120,A)','rgba(215,215,215,A)'],.4);
  {const [a]=P(0,0),gr=g.createLinearGradient(a-120,0,a+120,0);gr.addColorStop(0,'rgba(120,120,120,0)');gr.addColorStop(.5,'rgba(120,120,120,.6)');gr.addColorStop(1,'rgba(120,120,120,0)');g.fillStyle=gr;g.fillRect(a-120,0,240,FH);}
  oilShape(g,(gr,al)=>{gr.addColorStop(0,`rgba(40,40,40,${Math.min(1,al*2.4)})`);gr.addColorStop(1,'rgba(40,40,40,0)');});
  marks(g,()=>'rgb(115,115,115)');}
const tx=(c,srgb)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;};
const floor=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ*2),new THREE.MeshStandardMaterial({map:tx(floorC,true),normalMap:normalTex(floorH,2.4),normalScale:new THREE.Vector2(.7,.7),roughnessMap:tx(roughC),roughness:1,metalness:0,envMapIntensity:.45}));
floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
box(HX*2,.02,FT+1.4,M(0x6b6d6e,.85,.05),0,-.005,FZ+FT/2+.6).receiveShadow=true;

// 아치 볼트 + 뒷벽 + 전면 파사드 + 흙 덮개
vault(profile(),-HZ,FZ,vaultM,24);
const back=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(profile())),concM);back.position.z=-HZ;back.receiveShadow=true;scene.add(back);
const grassTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2e3a22';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const c=['#3b4a2a','#26301c','#4a4a2c','#334126'][i%4];g.fillStyle=c;g.fillRect(Math.random()*w,Math.random()*h,2,3);}},[10,10]);
const grassM=M(0xffffff,1,0,{map:grassTex});

// 내벽 하단 도장 띠 · 천장 덕트 · 케이블 트레이
const lowM=M(0x3d4247,.8,.1),yM=M(0xe3b21f,.6,.1),steelM=M(0x6d737a,.5,.6);
for(const sx of[-1,1]){box(.04,1.3,HZ+FZ,lowM,sx*(HX-.03),.65,(FZ-HZ)/2);box(.05,.1,HZ+FZ,yM,sx*(HX-.04),1.35,(FZ-HZ)/2);}
box(HX*2-.1,1.3,.04,lowM,0,.65,-HZ+.03);box(HX*2-.1,.1,.05,yM,0,1.35,-HZ+.04);
{const d=cyl(.42,.42,HZ+FZ,M(0x8b9096,.45,.6),20);d.rotation.x=PI/2;d.position.set(0,archY(0)-.55,(FZ-HZ)/2);scene.add(d);
  for(let z=-18;z<=18;z+=4){const r=cyl(.44,.44,.08,steelM,20);r.rotation.x=PI/2;r.position.set(0,archY(0)-.55,z);scene.add(r);}}
for(const sx of[-1,1])box(.45,.07,HZ+FZ,steelM,sx*8.6,archY(8.6)-.25,(FZ-HZ)/2);

// 뒷벽: 배기 그릴 · 표지
{box(6.4,2.6,.25,M(0x23272c,.7,.5),0,2.4,-HZ+.13);for(let y=1.3;y<3.6;y+=.28)box(6.2,.06,.12,steelM,0,y,-HZ+.3);
  const t=canvasTex(1024,220,(g,w,h)=>{g.fillStyle='#1d2a20';g.fillRect(0,0,w,h);g.fillStyle='#e3b21f';g.fillRect(0,h-14,w,14);g.fillStyle='#fff';g.font='bold 76px sans-serif';g.textAlign='center';g.fillText('HAS 07 · 항공기 엄체호',w/2,92);g.font='bold 40px sans-serif';g.fillStyle='#e3b21f';g.fillText('무장 취급은 2인 1조 · 안전핀 제거는 이륙 직전',w/2,164);});
  const bn=new THREE.Mesh(new THREE.PlaneGeometry(12,2.6),new THREE.MeshBasicMaterial({map:t}));bn.position.set(0,6.6,-HZ+.06);scene.add(bn);}

/* ---------- 방폭문 (좌우로 미끄러지는 강철 문) ---------- */
function doorTex(txt){return canvasTex(512,400,(g,w,h)=>{g.fillStyle='#4b5537';g.fillRect(0,0,w,h);
  const cs=['#2f3824','#6a5b3c','#5a6942','#3c4a2c'];for(let i=0;i<46;i++){g.fillStyle=cs[i%4];g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*70,16+Math.random()*34,Math.random()*PI,0,PI*2);g.fill();}
  g.fillStyle='rgba(0,0,0,.28)';for(let y=0;y<h;y+=44)g.fillRect(0,y,w,4);for(let x=0;x<w;x+=128)g.fillRect(x,0,3,h);
  g.fillStyle='rgba(235,235,225,.9)';g.font='bold 150px sans-serif';g.textAlign='center';g.fillText(txt,w/2,h*.62);});}
const steelTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#6f757b';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,5,h);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(x+5,0,2,h);}g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,h/2,w,6);},[3,3]);
const doorEdge=M(0x3a3f44,.6,.6);
// ---- 이글루형 엄체호 외형 (영국 공군 HAS처럼 맨 콘크리트 아치, 앞면은 아치 링 + 좌우로 미끄러지는 아치 반쪽 문)
const OUTR=15.2,OUTH=12,LEAF=HX+.45;
const OUTP=(()=>{const p=[];for(let i=0;i<=40;i++){const a=PI-PI*i/40;p.push([OUTR*Math.cos(a),Math.max(0,OUTH*Math.sin(a))]);}return p;})();
const shellM=M(0xffffff,.95,.02,{envMapIntensity:.3,map:concTex(1),normalMap:concN,normalScale:new THREE.Vector2(.9,.9),vertexColors:true,side:THREE.DoubleSide});
const camoT=(()=>{const t=doorTex('');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1/9,1/7);return t;})();
const leafGeo=[-1,1].map(sx=>{const sh=new THREE.Shape(),X=x=>sx*x;sh.moveTo(0,0);sh.lineTo(X(LEAF),0);for(let i=0;i<=24;i++){const x=LEAF-LEAF*i/24,cx=Math.min(x,HX-.01);sh.lineTo(X(x),archY(cx)+.45);}sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false,curveSegments:2});g.translate(0,0,-.6);return g;});
const leafFront=M(0xffffff,.8,.25,{map:camoT}),leafSide=M(0x3a3f44,.6,.6);
// 모든 이글루 엄체호 문 (사령관 그림대로): 얇은 철판(엄체호 바깥 아치와 똑같은 반원을 반씩 나눈 두 짝) + 그 앞의 곧은 철 골조.
// 한 짝마다 세로 띠 3줄(옆에서 보면 직각삼각형: 세운 철판 · 바닥 받침판 · 곧은 빗변) + 가로 띠 2줄(곧은 토막을 이어 곡면처럼) → 앞에서 보면 3×3 격자
// 닫으면 엄체호 앞면을 꼭대기까지 덮고, 열면 좌우로 미끄러져 입구 가장자리까지만 비켜남
const CAPD=6,DOMT=.35,CAPW=HX+.1;
function mergeG(gs){const L=gs.map(g0=>g0.index?g0.toNonIndexed():g0),n=L.reduce((s,g)=>s+g.attributes.position.count,0),uvOK=L.every(g=>g.attributes.uv),cOK=L.every(g=>g.attributes.color),col=cOK?new Float32Array(n*3):null;
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=uvOK?new Float32Array(n*2):null;let o=0;
  for(const g of L){const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,o*3);if(uv)uv.set(g.attributes.uv.array,o*2);if(col)col.set(g.attributes.color.array,o*3);o+=c;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)g.setAttribute('uv',new THREE.BufferAttribute(uv,2));if(col)g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
// 렉 줄이기: 움직이지 않는 부품을 재질별로 한 덩어리로 합침 (문짝 등 keep에 든 것은 그대로)
function bakeStatic(G,keep){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),B=new Map();
  G.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.visible)return;for(let p=o;p&&p!==G;p=p.parent)if(keep.has(p)||!p.visible)return;
    const k=o.material.uuid+(o.castShadow?'c':'')+(o.receiveShadow?'r':'')+(o.renderOrder||0);let b=B.get(k);if(!b)B.set(k,b={m:o.material,cs:o.castShadow,rs:o.receiveShadow,o:[]});b.o.push(o);});
  for(const b of B.values()){if(b.o.length<2||(b.m.vertexColors&&!b.o.every(o=>o.geometry.attributes.color)))continue;const gs=b.o.map(o=>o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)));
    const m=new THREE.Mesh(mergeG(gs),b.m);m.castShadow=b.cs;m.receiveShadow=b.rs;G.add(m);b.o.forEach(o=>o.parent.remove(o));}}
function bar(a,b,w){const d=new THREE.Vector3().subVectors(b,a),L=d.length(),g=new THREE.BoxGeometry(w,w,L);const m=new THREE.Matrix4().lookAt(new THREE.Vector3(),d,Math.abs(d.y)/L>.99?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0));m.setPosition(a.clone().add(b).multiplyScalar(.5));g.applyMatrix4(m);return g;}
const capGeo=[-1,1].map(sx=>{const V=(x,y,z)=>new THREE.Vector3(x,y,z),yt=x=>OUTH*Math.sqrt(Math.max(0,1-(x/OUTR)**2));
  const sh=new THREE.Shape();sh.moveTo(0,0);for(let i=0;i<=28;i++){const a=PI/2*i/28;sh.lineTo(sx*OUTR*Math.cos(a),OUTH*Math.sin(a));}sh.closePath();
  const plate=new THREE.ExtrudeGeometry(sh,{depth:DOMT,bevelEnabled:false,curveSegments:2});
  const RX=[.23/OUTR,.37,.63].map(f=>sx*f*OUTR),T=[];   // 첫 세로 띠는 문짝 맨 끝: 닫으면 양쪽 띠가 딱 붙음
  const fs=new THREE.Shape();fs.moveTo(0,DOMT);fs.lineTo(sx*OUTR,DOMT);fs.lineTo(RX[2]+sx*.3,DOMT+CAPD);fs.lineTo(0,DOMT+CAPD);fs.closePath();
  const foot=new THREE.ExtrudeGeometry(fs,{depth:.3,bevelEnabled:false,curveSegments:2});foot.rotateX(PI/2);foot.translate(0,.3,0);T.push(foot);
  for(const x of RX){const h=yt(x);   // 세로 띠: 속이 빈 직각삼각형 뼈대 (판에 붙은 세로 기둥 + 곧은 빗변, 바닥은 발판)
    T.push(bar(V(x,.15,DOMT+.2),V(x,h-.1,DOMT+.2),.4),bar(V(x,h,DOMT),V(x,.15,DOMT+CAPD),.45));}
  for(const f of[.34,.66]){const P=RX.map(x=>V(x,f*yt(x),DOMT+CAPD*(1-f))),ye=f*yt(RX[2])*.62,E=V(sx*OUTR*Math.sqrt(1-(ye/OUTH)**2)-sx*.3,ye,DOMT+.15);   // 가로 띠: 곧은 토막 3개
    T.push(bar(P[0],P[1],.4),bar(P[1],P[2],.4),bar(P[2],E,.4));}
  return {plate,rib:mergeG(T)};});
const concM2=concM.clone();concM2.side=THREE.DoubleSide;   // 앞 테두리: 옆에서도 보이게 양면
const capM=M(0xd6d0bf,.85,.12),capRibM=M(0xb4ad9b,.6,.4);
function stencil(txt,w,h){return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:canvasTex(256,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle='rgba(235,235,225,.92)';g.font='bold 96px sans-serif';g.textAlign='center';g.fillText(txt,W/2,98);}),transparent:true,depthWrite:false}));}
function iglooExt(no,dome=true){   // 원점 기준으로 짓고(captureInto로 묶어) 옮김. 반환: 문짝 2개
  vault(OUTP,-HZ-1.6,FZ,shellM,10);
  const cap=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(OUTP)),concM);cap.position.z=-HZ-1.6;cap.rotation.y=PI;cap.receiveShadow=true;scene.add(cap);
  const ip=profile().slice().sort((a,b)=>0);const inner=(ip[0][0]<ip[ip.length-1][0]?ip.slice().reverse():ip);const fs=shapeOf([...OUTP,...inner]);   // 바깥 아치 → 안쪽 아치 역순: 구멍 없는 C자 단면
  const f=new THREE.Mesh(new THREE.ExtrudeGeometry(fs,{depth:dome?DZ-FZ-.04:FT,bevelEnabled:false,curveSegments:2}),concM2);f.position.z=FZ;f.castShadow=f.receiveShadow=true;scene.add(f);   // 돔형 문: 앞 테두리를 철판 바로 뒤까지 늘려 옆 틈을 막음
  box(OUTR*2+1.2,.5,FT+2.6,concM,0,.2,FZ+FT/2-.2).receiveShadow=true;                  // 기초 띠
  const PX=dome?29.2:27.6;box(PX*2,.06,.35,steelM,0,.03,DZ);for(const sx of[-1,1]){box(.5,2.2,.5,M(0x4a5056,.6,.5),sx*PX,1.1,DZ);box(.55,.5,.55,M(0xe3b21f,.6,.2),sx*PX,2.4,DZ);}
  const n=stencil(no,3.2,1.6);n.position.set(0,archY(0)+1.15,(dome?DZ-.04:FZ+FT)+.03);scene.add(n);
  if(dome)return [-1,1].map((sx,i)=>{const L=new THREE.Group(),c=capGeo[i];L.position.set(0,0,DZ);scene.add(L);for(const [g,m] of[[c.plate,capM],[c.rib,capRibM]]){const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;L.add(q);}
    const t=stencil(sx<0?'HAS':no,3.4,1.7);t.position.set(sx*6.4,3.4,DOMT+.03);L.add(t);return L;});
  return [-1,1].map((sx,i)=>{const m=new THREE.Mesh(leafGeo[i],[leafFront,leafSide]);m.position.set(0,0,DZ);m.castShadow=m.receiveShadow=true;scene.add(m);
    const t=stencil(sx<0?'HAS':no,3.4,1.7);t.position.set(sx*6.7,3.6,.61);m.add(t);box(.2,.5,1.3,M(0xe3b21f,.6,.2),sx*(LEAF-.2),.35,0,m);return m;});}
const leaves=iglooExt('07');
let door=0,doorT=0,lastHorn=0;const DOOR_TIME=9;
const beaconM=new THREE.MeshStandardMaterial({color:0x3a2200,emissive:0xff9a1a,emissiveIntensity:0});
const BEACON_ON=4.5;
[[-11.6,5.3,FZ-.15],[11.6,5.3,FZ-.15],[-10.6,8.3,FZ+FT+.25],[10.6,8.3,FZ+FT+.25]].forEach(([x,y,z])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),beaconM);b.position.set(x,y,z);scene.add(b);box(.3,.15,.3,steelM,x,y-.2,z);});
const beaconL=new THREE.PointLight(0xff9a1a,0,20,2);beaconL.position.set(0,6,FZ-1.5);scene.add(beaconL);
// 문 제어반 (안쪽 · 바깥쪽)
// 문 제어반: 문 양옆에 세운 노란 기둥형 제어반 (안쪽 2 · 바깥쪽 2), 불 켜진 표지 위에 달림
const panelM=M(0xe3b21f,.5,.3),panelDk=M(0x23262a,.5,.4);
const hazT=canvasTex(128,128,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#151515';for(let i=-w;i<w*2;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i+16,0);g.lineTo(i+16-h,h);g.lineTo(i-h,h);g.fill();}});
const signT=canvasTex(512,200,(g,w,h)=>{g.fillStyle='#0f1a12';g.fillRect(0,0,w,h);g.strokeStyle='#e3b21f';g.lineWidth=8;g.strokeRect(6,6,w-12,h-12);g.fillStyle='#fff';g.font='bold 66px sans-serif';g.textAlign='center';g.fillText('격납고 문',w/2,88);g.fillStyle='#e3b21f';g.font='bold 38px sans-serif';g.fillText('HANGAR DOOR · E',w/2,152);});
const signM=new THREE.MeshBasicMaterial({map:signT});signM.color.multiplyScalar(1.5);
const statusM=new THREE.MeshStandardMaterial({color:0x332200,emissive:0xffa21a,emissiveIntensity:.3});
const PANELS=[[-11.2,18.0,PI],[11.2,18.0,PI],[-15.5,24.6,0],[15.5,24.6,0]];
function panel(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(.22,1.0,.22,M(0xffffff,.6,.3,{map:hazT}),0,.5,0,g);
  box(1.0,.8,.34,panelM,0,1.4,0,g);box(.86,.62,.02,panelDk,0,1.4,.18,g);
  for(const [t,xx,c,e] of [['열기',-.2,0x1f8a3c,0x2ecc55],['닫기',.2,0x8a1f1a,0xe8392d]]){
    const b=cyl(.1,.1,.08,new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:1.4}),20);b.rotation.x=PI/2;b.position.set(xx,1.45,.22);g.add(b);
    const lt=canvasTex(128,48,(q,w,h)=>{q.fillStyle='#23262a';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 32px sans-serif';q.textAlign='center';q.fillText(t,w/2,36);});
    const l=new THREE.Mesh(new THREE.PlaneGeometry(.26,.1),new THREE.MeshBasicMaterial({map:lt}));l.position.set(xx,1.24,.192);g.add(l);}
  box(.06,.42,.06,panelDk,0,1.98,0,g);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.43),signM);s.position.set(0,2.3,0);g.add(s);const s2=s.clone();s2.rotation.y=PI;g.add(s2);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),statusM);lamp.position.set(0,1.92,.06);g.add(lamp);
  shadows(g);}
PANELS.forEach(([x,z,r])=>panel(x,z,r));


/* 조명 */
const hemi=new THREE.HemisphereLight(0xbcd0ea,0x4a4436,.16);scene.add(hemi);
const lampM=new THREE.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff2d6,emissiveIntensity:2.6});
const hazeA=canvasTex(4,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#777');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const hazeM=new THREE.MeshBasicMaterial({color:0xffe9cc,alphaMap:hazeA,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
const housM=M(0x3b4046,.5,.6);
for(const x of[-5,5])for(const z of[-14,-5,4,13]){const y=archY(x),g=new THREE.Group();g.position.set(x,y-.32,z);g.rotation.z=-x/HX*.45;scene.add(g);
  box(.62,.16,2.5,housM,0,.07,0,g);box(.5,.04,2.36,lampM,0,-.03,0,g);
  const hh=y-.45,c=new THREE.Mesh(new THREE.CylinderGeometry(.3,2.4,hh,20,1,true),hazeM);c.position.set(x,hh/2,z);scene.add(c);}
for(const x of[-5,5])for(const z of[-10,1,12]){const p=new THREE.PointLight(0xffeed6,.62,20,1.8);p.position.set(x,archY(x)-.8,z);scene.add(p);}
const spot=new THREE.SpotLight(0xfff4e4,1.6,48,.95,.55,1);spot.position.set(3,8.7,5);spot.target.position.set(0,0,0);
spot.castShadow=true;spot.shadow.mapSize.set(2048,2048);spot.shadow.bias=-.0004;spot.shadow.camera.near=2;spot.shadow.camera.far=32;scene.add(spot,spot.target);
const spot2=new THREE.SpotLight(0xffe8c4,1.4,26,.75,.6,1);spot2.position.set(-9,7.4,-1);spot2.target.position.set(-10.6,0,0);scene.add(spot2,spot2.target);
box(1.2,.14,1.2,lampM,3,archY(3)-.25,5);box(1.2,.14,1.2,lampM,-9,archY(9)-.25,-1);

/* ---------- 공군기지: 엄체호 줄 · 계류장 · 유도로 · 활주로 · 관제탑 · 주변 산 ---------- */
const extBoxes=[];                                   // 바깥 충돌 상자 [x0,x1,z0,z1]
const SHELTERS=[{x:0,z:0,hd:0,c:1,s:0,own:true,open:false,no:'07',lw:CAPW}];
const RWZ=262,RWL=2800,RWW=45,TWZ=150,LANEZ=66;
const LCX=[-1290,-1258,-1226,-1194],LCZ1=177,LCZ=192,LCZ2=208,LCHD=Math.atan2(-18,15);   // 라스트 찬스 구역
const LCC=[];   // 라스트 찬스 칸별 정비사
const tileTex=(w,h,draw,rx,ry)=>canvasTex(w,h,draw,[rx,ry]);
const speck=(g,w,h,n,a)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;g.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2.5,1+Math.random()*2.5);}};
const stain=(g,w,h,n,col,a)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,r=10+Math.random()*60,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col.replace('A',a));gr.addColorStop(1,col.replace('A',0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}};
const concDraw=(g,w,h)=>{g.fillStyle='#8a8c89';g.fillRect(0,0,w,h);speck(g,w,h,7000,.1);stain(g,w,h,14,'rgba(60,58,52,A)',.18);g.fillStyle='rgba(40,40,40,.55)';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);};
const asphDraw=(g,w,h)=>{g.fillStyle='#34363a';g.fillRect(0,0,w,h);for(let i=0;i<22000;i++){const v=Math.random()<.5?20:120;g.fillStyle=`rgba(${v},${v},${v+4},${Math.random()*.18})`;g.fillRect(Math.random()*w,Math.random()*h,1,1);}stain(g,w,h,10,'rgba(18,18,20,A)',.22);};
const concMat=(w,d)=>M(0xffffff,.9,0,{map:tileTex(256,256,concDraw,w/7.5,d/7.5)});
const asphMat=(w,d)=>M(0xffffff,.9,0,{map:tileTex(256,256,asphDraw,w/5,d/5)});
const PAVES=[];function pave(cx,cz,w,d,mat,y){PAVES.push([cx-w/2,cx+w/2,cz-d/2,cz+d/2]);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-PI/2;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
const yLineM=M(0xd2a21c,.7,0),wLineM=M(0xe8e8e4,.7,0);
function line(x0,z0,x1,z1,wd,mat,y=.012){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.PlaneGeometry(wd,L),mat);m.rotation.x=-PI/2;m.rotation.z=Math.atan2(-dx,-dz);m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;scene.add(m);return m;}
function decal(tex,cx,cz,w,d,ry,y=.014){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),M(0xffffff,.75,0,{map:tex,transparent:true,depthWrite:false}));m.rotation.x=-PI/2;m.rotation.z=ry;m.position.set(cx,y,cz);m.receiveShadow=true;scene.add(m);return m;}
function inst(geo,mat,list,shadow){const m=new THREE.InstancedMesh(geo,mat,list.length),o=new THREE.Object3D();list.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[3]||0,0);o.scale.set(a[4]||1,a[5]||a[4]||1,a[4]||1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.castShadow=!!shadow;m.receiveShadow=true;scene.add(m);return m;}

// 땅 (잔디)
const grassT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#55633a';g.fillRect(0,0,w,h);const cs=['#5f6e40','#4a572f','#667545','#434e2a','#6f7a4a','#5a5a36'];for(let i=0;i<30000;i++){g.fillStyle=cs[i%6];g.fillRect(Math.random()*w,Math.random()*h,1.5,3.5);}stain(g,w,h,20,'rgba(110,96,60,A)',.25);},[700,700]);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000),M(0xffffff,1,0,{map:grassT}));ground.rotation.x=-PI/2;ground.position.y=-.06;ground.receiveShadow=true;scene.add(ground);

// 포장면: 엄체호 앞 패드 · 유도선 · 연결 유도로 · 평행 유도로 · 활주로 · 개방 계류장 · 정비고 앞
pave(0,(FZ+FT+58)/2,48,58-(FZ+FT),concMat(48,58-(FZ+FT)),-.012);    // 07호 앞 패드
// 엄체호 고리 유도로 끝 4곳(-585 · -200 · 60 · 300) → 평행 유도로 직결 (옛 유도선 LANEZ는 없앰)
const HCON=[-585,-200,60,300];for(const x of HCON)pave(x,(50+139)/2,18,89,asphMat(18,89),-.013);
pave(25,106,1030,64,concMat(1030,64),-.0172);                     // 엄체호 단지 앞 콘크리트 주기장 (x -490..540)
pave(1251,100,268,74,concMat(268,74),-.016);                       // 수송기 계류장 동쪽 콘크리트
pave(0,TWZ,2800,24,asphMat(2800,24),-.02);                        // 평행 유도로
for(const x of[-1388,-400,400,1388])pave(x,(162+RWZ-RWW/2)/2,23,RWZ-RWW/2-162,asphMat(23,RWZ-RWW/2-162),-.021);
pave(330,(80+138)/2,180,58,concMat(180,58),-.015);                 // 개방 계류장(비행대기선)
pave(430,25,84,50,concMat(84,50),-.016);                          // 정비고 앞
pave(-775,109,650,62,concMat(650,62),-.015);                       // 서쪽 전투기 주기장 (F-16)
const APRON_W=[...Array(8)].map((_,i)=>[-905+40*i,"f18"]),APRON_E=[[115,'f35'],[140,'f35'],[165,'f35'],[190,'f35'],[215,'f35'],[240,'f35'],[338,'f35'],[364,'f35'],[390,'f35'],[416,'f35'],[442,'f35']],
  APRON_C=[...[...Array(12)].map((_,i)=>[-574+30*(i+.5),"f22"]),...[...Array(8)].map((_,i)=>[-188+29.25*(i+.5),"f22"])];   // 제1 엄체호 단지 아래 F-22 랩터 차양 주기장 A(12칸 — 서쪽 빈터까지 확장) · B(8칸)
pave(900,97,420,74,concMat(420,74),-.015);                         // 수송기 계류장 (C-17 ×2 · C-130)
pave(558,109,244,54,concMat(244,54),-.015);                        // 스텔스 전투기 대기선
// 활주로 (가장자리선 · 중앙 점선 반복 텍스처)
{const t=canvasTex(512,256,(g,w,h)=>{asphDraw(g,w,h);g.fillStyle='rgba(15,15,15,.35)';g.fillRect(0,h*.38,w,h*.24);g.fillStyle='#e6e6e2';const e=h*.9/45;g.fillRect(0,4,w,e);g.fillRect(0,h-4-e,w,e);g.fillRect(0,h/2-e/2,w*.6,e);},[RWL/50,1]);
  pave(0,RWZ,RWL+40,RWW+16,asphMat(RWL,RWW+16),-.025);
  pave(0,RWZ,RWL,RWW,M(0xffffff,.85,0,{map:t}),-.018);}
// 활주로 시단: 피아노 건반 + 번호 (09 / 27)
function rwEnd(num,cx,ry,rz=RWZ){const t=canvasTex(512,768,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e8e8e4';const kw=w/45*1.8;for(let i=0;i<6;i++){const x1=w/2-w/45*1.5-(i+1)*kw*1.85,x2=w/2+w/45*1.5+i*kw*1.85;g.fillRect(x1,h-h*30/60,kw,h*30/60-8);g.fillRect(x2,h-h*30/60,kw,h*30/60-8);}g.fillRect(0,h-8,w,8);g.font=`bold ${h*(num.length>2?.26:.34)}px sans-serif`;g.textAlign='center';g.fillText(num,w/2,h*.44);});
  decal(t,cx,rz,RWW,60,ry);}
rwEnd('13L',-RWL/2+30,-PI/2);rwEnd('31R',RWL/2-30,PI/2);
for(const s of[-1,1])for(const dz of[-7,7])line(s*(RWL/2-400)-30,RWZ+dz,s*(RWL/2-400)+30,RWZ+dz,9,wLineM,-.006);
// 라스트 찬스(EOR) 점검 구역: 13L 서쪽 끝 옆, 평행 유도로와 활주로 사이
// 점검반 대기실(작은 컨테이너) · 소화기
// 칸마다 정비사 둘(라스트 찬스 크루): 날개 끝 바깥에서 대기하다 기체가 서면 다가간다
line(-1400,TWZ,1400,TWZ,.3,yLineM,-.008);
for(const x of HCON)line(x,52,x,138,.3,yLineM,-.007);
for(const x of[...APRON_W.map(q=>q[0]),...APRON_E.map(q=>q[0]),475,600])line(x,96,x,138,.3,yLineM,-.01);for(const x of[770,845,945,1040])line(x,70,x,138,.3,yLineM,-.01);line(650,82,650,138,.3,yLineM,-.01);line(100,82,650,82,.3,yLineM,-.01);
for(const x of[-1388,-400,400,1388])line(x,162,x,RWZ-RWW/2,.3,yLineM,-.009);
line(0,FZ+FT,0,LANEZ,.3,yLineM,-.01);
{const hs=canvasTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#d2a21c';g.fillRect(0,4,w,5);g.fillRect(0,14,w,5);for(let x=0;x<w;x+=24){g.fillRect(x,28,14,5);g.fillRect(x,38,14,5);}});
  for(const x of[-1388,-400,400,1388])decal(hs,x,RWZ-RWW/2-45,23,4,0,-.007);}
// 가장자리 조명: 유도로(파랑) · 활주로(흰색) · 시단(녹/적)
const OG=new Map();   // 0.5m 격자: 칸마다 머리가 닿는 가장 낮은 높이
function ogAdd(x0,x1,z0,z1,y){for(let i=Math.floor(x0*2);i<Math.ceil(x1*2);i++)for(let j=Math.floor(z0*2);j<Math.ceil(z1*2);j++){const k=i*100000+j,v=OG.get(k);if(v===undefined||y<v)OG.set(k,y);}}
function ogAt(x,z){if(ROT07)[x,z]=to07(x,z);const v=OG.get(Math.floor(x*2)*100000+Math.floor(z*2));return v===undefined?99:v;}
function ogMin(x,z,r=.3){return Math.min(ogAt(x,z),ogAt(x-r,z-r),ogAt(x+r,z-r),ogAt(x-r,z+r),ogAt(x+r,z+r));}
function addCells(cells,X,Z,ry){const c=Math.cos(ry),sn=Math.sin(ry);const axis=Math.abs(sn)<1e-6||Math.abs(c)<1e-6;for(const [x0,x1,z0,z1,y] of cells){
  if(!axis){for(let x=x0;x<=x1+1e-6;x+=.25)for(let z=z0;z<=z1+1e-6;z+=.25){const wx=X+x*c+z*sn,wz=Z-x*sn+z*c,k=Math.floor(wx*2)*100000+Math.floor(wz*2),v=OG.get(k);if(v===undefined||y<v)OG.set(k,y);}continue;}
 const P=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z])=>[X+x*c+z*sn,Z-x*sn+z*c]);ogAdd(Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1])),y);}}
const F15E_COLL=[[1.5,2.0,-5.5,-5.0,1.24],[-2.0,-1.5,-2.0,-1.5,0.0],[-2.5,-2.0,-2.0,-1.5,1.47],[-2.0,-1.5,1.0,1.5,0.83],[-2.0,-1.5,-2.5,-2.0,0.0],[-2.0,-1.5,1.5,2.0,0.83],[-2.0,-1.5,-5.5,-5.0,1.25],[-2.0,-1.5,-3.0,-2.5,1.47],[-2.5,-2.0,-3.0,-2.5,1.47],[-2.5,-2.0,0.5,1.0,1.52],[-2.5,-2.0,0.0,0.5,1.5],[-2.5,-2.0,-0.5,0.0,1.5],[-2.0,-1.5,0.5,1.0,1.5],[-2.0,-1.5,-0.5,0.0,1.24],[-2.5,-2.0,-5.0,-4.5,1.53],[-2.0,-1.5,-5.0,-4.5,1.47],[-2.5,-2.0,-4.5,-4.0,1.51],[-2.0,-1.5,-4.5,-4.0,1.25],[-2.0,-1.5,2.0,2.5,0.83],[-1.0,-0.5,2.0,2.5,1.59],[1.5,2.0,2.0,2.5,0.84],[0.5,1.0,2.0,2.5,1.59],[-2.0,-1.5,0.0,0.5,1.24],[-2.5,-2.0,-1.0,-0.5,1.72],[-2.0,-1.5,-1.0,-0.5,1.44],[-1.5,-1.0,-4.5,-4.0,1.42],[-1.5,-1.0,-5.5,-5.0,1.44],[-2.0,-1.5,-6.0,-5.5,1.57],[-1.5,-1.0,-6.0,-5.5,1.46],[-2.0,-1.5,-6.5,-6.0,1.66],[-1.5,-1.0,-6.5,-6.0,1.51],[-2.0,-1.5,-7.0,-6.5,1.72],[-1.5,-1.0,-7.0,-6.5,1.54],[-1.5,-1.0,-7.5,-7.0,1.56],[-2.0,-1.5,-7.5,-7.0,1.88],[-2.5,-2.0,-3.5,-3.0,1.79],[-2.5,-2.0,-4.0,-3.5,1.82],[1.5,2.0,-4.5,-4.0,1.24],[2.0,2.5,-4.5,-4.0,1.51],[2.0,2.5,-5.0,-4.5,1.53],[1.5,2.0,-5.0,-4.5,1.47],[1.5,2.0,0.5,1.0,1.5],[2.0,2.5,0.5,1.0,1.53],[1.5,2.0,-0.5,0.0,1.24],[2.0,2.5,-0.5,0.0,1.5],[2.0,2.5,0.0,0.5,1.5],[2.0,2.5,-2.0,-1.5,1.47],[2.0,2.5,-3.0,-2.5,1.47],[1.5,2.0,-2.0,-1.5,0.0],[1.5,2.0,-3.0,-2.5,1.47],[1.5,2.0,-2.5,-2.0,0.0],[1.5,2.0,1.5,2.0,0.84],[1.5,2.0,1.0,1.5,0.84],[2.0,2.5,-3.5,-3.0,1.79],[2.0,2.5,-4.0,-3.5,1.82],[1.5,2.0,-7.5,-7.0,1.88],[1.5,2.0,-7.0,-6.5,1.72],[1.0,1.5,-7.5,-7.0,1.56],[1.0,1.5,-7.0,-6.5,1.54],[1.5,2.0,-6.5,-6.0,1.66],[1.0,1.5,-6.5,-6.0,1.51],[1.5,2.0,-6.0,-5.5,1.57],[1.0,1.5,-6.0,-5.5,1.46],[1.0,1.5,-5.5,-5.0,1.44],[1.0,1.5,-4.5,-4.0,1.42],[1.5,2.0,-1.0,-0.5,1.44],[2.0,2.5,-1.0,-0.5,1.72],[1.5,2.0,0.0,0.5,1.24],[-2.0,-1.5,-1.5,-1.0,0.0],[-2.0,-1.5,-3.5,-3.0,1.25],[-2.5,-2.0,-2.5,-2.0,1.47],[-1.0,-0.5,2.5,3.0,1.94],[-2.0,-1.5,2.5,3.0,0.83],[0.5,1.0,2.5,3.0,1.94],[1.5,2.0,2.5,3.0,0.84],[2.0,2.5,-2.5,-2.0,1.47],[1.5,2.0,-3.5,-3.0,1.24],[1.5,2.0,-1.5,-1.0,0.0],[-2.0,-1.5,-4.0,-3.5,1.25],[-1.5,-1.0,-5.0,-4.5,1.42],[1.5,2.0,-4.0,-3.5,1.24],[1.0,1.5,-5.0,-4.5,1.42],[-1.5,-1.0,-2.5,-2.0,0.0],[1.0,1.5,-2.5,-2.0,0.0],[-0.5,0.0,-0.5,0.0,1.19],[-0.5,0.0,0.5,1.0,1.19],[0.0,0.5,0.5,1.0,1.19],[0.0,0.5,-0.5,0.0,1.19],[-0.5,0.0,0.0,0.5,1.19],[0.0,0.5,0.0,0.5,1.19],[-0.5,0.0,-1.0,-0.5,1.18],[0.0,0.5,-1.0,-0.5,1.18],[0.0,0.5,-1.5,-1.0,1.18],[-0.5,0.0,-1.5,-1.0,1.18],[0.0,0.5,-2.5,-2.0,1.17],[-0.5,0.0,-2.5,-2.0,1.17],[0.0,0.5,-2.0,-1.5,1.18],[-0.5,0.0,-2.0,-1.5,1.18],[0.0,0.5,-3.0,-2.5,1.17],[-0.5,0.0,-3.5,-3.0,1.17],[0.0,0.5,-4.0,-3.5,1.17],[-0.5,0.0,-3.0,-2.5,1.17],[0.0,0.5,-3.5,-3.0,1.17],[-0.5,0.0,-4.0,-3.5,1.17],[-3.5,-3.0,-2.5,-2.0,2.2],[-3.5,-3.0,-2.0,-1.5,2.2],[-3.5,-3.0,-4.0,-3.5,2.19],[-3.5,-3.0,-4.5,-4.0,2.18],[3.0,3.5,-2.5,-2.0,2.2],[3.0,3.5,-2.0,-1.5,2.2],[3.0,3.5,-4.0,-3.5,2.19],[3.0,3.5,-4.5,-4.0,2.18],[-4.5,-4.0,-9.0,-8.5,2.07],[-4.0,-3.5,-9.0,-8.5,2.07],[-4.0,-3.5,-9.5,-9.0,2.08],[-4.0,-3.5,-10.0,-9.5,2.1],[-4.5,-4.0,-8.5,-8.0,2.1],[-4.0,-3.5,-8.0,-7.5,2.07],[-4.0,-3.5,-8.5,-8.0,2.07],[-3.0,-2.5,-7.0,-6.5,2.06],[-3.0,-2.5,-7.5,-7.0,2.05],[-3.0,-2.5,-9.5,-9.0,2.09],[-3.0,-2.5,-9.0,-8.5,2.08],[-3.0,-2.5,-8.5,-8.0,2.06],[-2.0,-1.5,-9.0,-8.5,2.03],[-2.0,-1.5,-9.5,-9.0,2.03],[-2.0,-1.5,-8.0,-7.5,2.03],[4.0,4.5,-9.0,-8.5,2.07],[3.5,4.0,-9.0,-8.5,2.07],[3.5,4.0,-9.5,-9.0,2.08],[3.5,4.0,-10.0,-9.5,2.1],[4.0,4.5,-8.5,-8.0,2.1],[3.5,4.0,-8.0,-7.5,2.07],[3.5,4.0,-8.5,-8.0,2.07],[2.5,3.0,-7.0,-6.5,2.06],[2.5,3.0,-7.5,-7.0,2.05],[2.5,3.0,-9.5,-9.0,2.09],[2.5,3.0,-9.0,-8.5,2.08],[2.5,3.0,-8.5,-8.0,2.06],[1.5,2.0,-9.0,-8.5,2.03],[1.5,2.0,-9.5,-9.0,2.03],[1.5,2.0,-8.0,-7.5,2.03],[-1.5,-1.0,-1.5,-1.0,0.0],[-1.0,-0.5,-1.5,-1.0,1.42],[-1.0,-0.5,-0.5,0.0,1.44],[-1.5,-1.0,-0.5,0.0,1.46],[-1.0,-0.5,-1.0,-0.5,1.42],[0.0,0.5,9.5,10.0,1.94],[0.0,0.5,10.0,10.5,2.08],[0.0,0.5,8.0,8.5,1.73],[0.0,0.5,7.5,8.0,1.72],[0.5,1.0,7.5,8.0,2.03],[0.0,0.5,8.5,9.0,1.76],[0.0,0.5,9.0,9.5,1.83],[-0.5,0.0,9.5,10.0,1.94],[-0.5,0.0,8.0,8.5,1.73],[-0.5,0.0,7.5,8.0,1.72],[-1.0,-0.5,7.5,8.0,2.03],[-0.5,0.0,8.5,9.0,1.76],[-0.5,0.0,9.0,9.5,1.84],[0.0,0.5,4.0,4.5,1.46],[0.0,0.5,4.5,5.0,1.73],[0.0,0.5,5.0,5.5,1.73],[-0.5,0.0,5.0,5.5,1.74],[-0.5,0.0,4.5,5.0,1.73],[-0.5,0.0,4.0,4.5,1.46],[-0.5,0.0,5.5,6.0,1.48],[0.0,0.5,5.5,6.0,1.48],[1.0,1.5,-2.0,-1.5,0.0],[1.0,1.5,-1.5,-1.0,0.0],[0.5,1.0,-0.5,0.0,1.44],[0.5,1.0,-1.5,-1.0,1.42],[1.0,1.5,-0.5,0.0,1.46],[0.5,1.0,-1.0,-0.5,1.42],[0.0,0.5,-8.0,-7.5,1.96],[-0.5,0.0,-8.0,-7.5,1.96],[-0.5,0.0,-7.5,-7.0,1.52],[0.0,0.5,-7.5,-7.0,1.52],[-0.5,0.0,-6.0,-5.5,1.45],[0.0,0.5,-6.0,-5.5,1.45],[-1.5,-1.0,-2.0,-1.5,0.0],[0.0,0.5,7.0,7.5,1.47],[-0.5,0.0,7.0,7.5,1.47],[1.5,2.0,-8.5,-8.0,2.03],[-2.0,-1.5,-8.5,-8.0,2.03],[0.0,0.5,2.5,3.0,1.68],[-0.5,0.0,2.5,3.0,1.69],[-0.5,0.0,2.0,2.5,1.69],[0.0,0.5,2.0,2.5,1.68],[-0.5,0.0,6.5,7.0,1.73],[0.0,0.5,6.5,7.0,1.73],[0.0,0.5,6.0,6.5,1.74],[-0.5,0.0,6.0,6.5,1.74],[0.0,0.5,3.5,4.0,0.0],[-0.5,0.0,3.5,4.0,0.0],[-0.5,0.0,1.5,2.0,1.69],[0.0,0.5,1.5,2.0,1.68],[0.0,0.5,-4.5,-4.0,1.42],[-1.0,-0.5,4.5,5.0,1.99],[-1.0,-0.5,5.5,6.0,1.98],[-1.0,-0.5,6.0,6.5,1.98],[-1.0,-0.5,6.5,7.0,1.96],[-1.0,-0.5,7.0,7.5,1.98],[-1.5,-1.0,-3.0,-2.5,1.42],[-0.5,0.0,-4.5,-4.0,1.42],[-1.0,-0.5,0.5,1.0,1.49],[-1.5,-1.0,0.5,1.0,1.49],[-1.5,-1.0,-8.5,-8.0,2.05],[-1.5,-1.0,-8.0,-7.5,2.03],[-1.0,-0.5,1.0,1.5,1.52],[-1.0,-0.5,1.5,2.0,1.56],[-0.5,0.0,1.0,1.5,1.65],[-1.5,-1.0,2.0,2.5,0.84],[0.5,1.0,4.5,5.0,1.99],[0.5,1.0,5.5,6.0,1.98],[0.5,1.0,6.0,6.5,1.98],[0.5,1.0,6.5,7.0,1.96],[0.5,1.0,7.0,7.5,1.98],[1.0,1.5,-3.0,-2.5,1.42],[1.0,1.5,0.5,1.0,1.49],[0.5,1.0,0.5,1.0,1.49],[1.0,1.5,-8.5,-8.0,2.05],[1.0,1.5,-8.0,-7.5,2.03],[0.5,1.0,1.5,2.0,1.56],[0.5,1.0,1.0,1.5,1.52],[0.0,0.5,1.0,1.5,1.64],[1.0,1.5,2.0,2.5,0.84],[-3.5,-3.0,-3.0,-2.5,2.19],[-3.5,-3.0,-3.5,-3.0,2.19],[3.0,3.5,-3.0,-2.5,2.19],[3.0,3.5,-3.5,-3.0,2.19],[-4.5,-4.0,-9.5,-9.0,2.08],[-3.5,-3.0,-8.0,-7.5,2.06],[-3.5,-3.0,-9.5,-9.0,2.08],[-3.0,-2.5,-8.0,-7.5,2.06],[-3.5,-3.0,-8.5,-8.0,2.06],[-3.5,-3.0,-9.0,-8.5,2.07],[-2.5,-2.0,-6.5,-6.0,2.12],[-2.5,-2.0,-7.0,-6.5,2.04],[-2.5,-2.0,-9.0,-8.5,2.08],[-2.5,-2.0,-7.5,-7.0,2.05],[-2.5,-2.0,-8.0,-7.5,2.06],[-2.5,-2.0,-9.5,-9.0,2.1],[-2.5,-2.0,-8.5,-8.0,2.06],[4.0,4.5,-9.5,-9.0,2.08],[3.0,3.5,-8.0,-7.5,2.06],[3.0,3.5,-9.5,-9.0,2.08],[2.5,3.0,-8.0,-7.5,2.06],[3.0,3.5,-8.5,-8.0,2.06],[3.0,3.5,-9.0,-8.5,2.07],[2.0,2.5,-7.0,-6.5,2.04],[2.0,2.5,-6.5,-6.0,2.12],[2.0,2.5,-9.0,-8.5,2.08],[2.0,2.5,-7.5,-7.0,2.05],[2.0,2.5,-8.0,-7.5,2.06],[2.0,2.5,-9.5,-9.0,2.1],[2.0,2.5,-8.5,-8.0,2.06],[-1.5,-1.0,-1.0,-0.5,1.44],[1.0,1.5,-1.0,-0.5,1.44],[0.0,0.5,-6.5,-6.0,1.51],[-0.5,0.0,-7.0,-6.5,1.55],[-0.5,0.0,-6.5,-6.0,1.51],[0.0,0.5,-7.0,-6.5,1.55],[-0.5,0.0,3.0,3.5,0.0],[-1.0,-0.5,4.0,4.5,2.0],[-1.0,-0.5,3.5,4.0,1.95],[-1.0,-0.5,5.0,5.5,1.97],[-1.0,-0.5,-2.5,-2.0,1.42],[-1.5,-1.0,-4.0,-3.5,1.42],[-1.0,-0.5,-3.5,-3.0,1.42],[-1.5,-1.0,0.0,0.5,1.47],[-1.0,-0.5,-2.0,-1.5,1.42],[-1.5,-1.0,-3.5,-3.0,1.42],[-1.0,-0.5,0.0,0.5,1.47],[-1.5,-1.0,1.5,2.0,0.85],[-1.5,-1.0,1.0,1.5,0.84],[0.0,0.5,3.0,3.5,0.0],[0.5,1.0,3.5,4.0,1.95],[0.5,1.0,4.0,4.5,2.0],[0.5,1.0,5.0,5.5,1.97],[0.5,1.0,-2.5,-2.0,1.42],[0.5,1.0,-3.5,-3.0,1.42],[1.0,1.5,-4.0,-3.5,1.42],[1.0,1.5,0.0,0.5,1.47],[0.5,1.0,-2.0,-1.5,1.42],[1.0,1.5,-3.5,-3.0,1.42],[0.5,1.0,0.0,0.5,1.47],[1.0,1.5,1.0,1.5,0.84],[1.0,1.5,1.5,2.0,0.85],[-3.5,-3.0,-7.5,-7.0,2.06],[3.0,3.5,-7.5,-7.0,2.06],[0.5,1.0,8.0,8.5,2.13],[-1.0,-0.5,8.0,8.5,2.13],[-1.0,-0.5,-3.0,-2.5,1.42],[0.5,1.0,-3.0,-2.5,1.42],[-1.0,-0.5,-4.5,-4.0,1.42],[0.5,1.0,-4.5,-4.0,1.42],[-0.5,0.0,-5.5,-5.0,1.44],[0.0,0.5,-5.5,-5.0,1.44],[-1.0,-0.5,-5.5,-5.0,1.35],[-1.0,-0.5,-6.0,-5.5,1.43],[-1.0,-0.5,-7.0,-6.5,1.48],[0.5,1.0,-5.5,-5.0,1.35],[0.5,1.0,-6.0,-5.5,1.43],[0.5,1.0,-7.0,-6.5,1.48],[-0.5,0.0,-5.0,-4.5,1.43],[-1.0,-0.5,-5.0,-4.5,1.33],[-1.0,-0.5,-6.5,-6.0,1.45],[0.5,1.0,-5.0,-4.5,1.33],[0.0,0.5,-5.0,-4.5,1.43],[0.5,1.0,-6.5,-6.0,1.45],[0.5,1.0,-7.5,-7.0,1.48],[-1.0,-0.5,-7.5,-7.0,1.48],[-1.0,-0.5,-4.0,-3.5,1.82],[0.5,1.0,-4.0,-3.5,1.82],[-1.5,-1.0,2.5,3.0,0.84],[-1.5,-1.0,3.0,3.5,0.84],[-2.0,-1.5,3.0,3.5,0.83],[1.0,1.5,2.5,3.0,0.84],[1.5,2.0,3.0,3.5,0.85],[1.0,1.5,3.0,3.5,0.86]];
const FLEET_COLL={"f16":[[0,1,-2,-1,0.0],[-1,0,-2,-1,0.0],[-1,0,2,3,1.06],[-1,0,0,1,0.0],[0,1,2,3,1.05],[0,1,0,1,1.06],[-1,0,-1,0,0.0],[0,1,-1,0,0.0],[-1,0,1,2,0.0],[0,1,1,2,0.0],[-1,0,-6,-5,0.0],[-1,0,-4,-3,0.66],[0,1,-4,-3,0.66],[0,1,-6,-5,0.0],[-1,0,-5,-4,0.91],[0,1,-5,-4,0.91],[4,5,-4,-3,1.89],[3,4,-3,-2,1.63],[3,4,-4,-3,1.7],[1,2,-3,-2,0.0],[1,2,-4,-3,2.0],[2,3,-3,-2,1.68],[2,3,-4,-3,1.76],[2,3,-7,-6,1.65],[2,3,-6,-5,1.65],[1,2,-6,-5,0.0],[1,2,-7,-6,0.0],[1,2,-5,-4,1.98],[4,5,-3,-2,1.81],[4,5,-2,-1,1.78],[1,2,-1,0,1.57],[1,2,0,1,1.86],[3,4,-2,-1,1.62],[2,3,-2,-1,1.59],[2,3,-1,0,1.57],[0,1,-7,-6,0.0],[1,2,-2,-1,0.0],[-1,0,6,7,1.68],[0,1,6,7,1.69],[-1,0,5,6,1.61],[-1,0,4,5,1.57],[0,1,5,6,1.61],[0,1,4,5,1.59],[-5,-4,-4,-3,1.89],[-2,-1,-2,-1,0.0],[-5,-4,-3,-2,1.81],[1,2,1,2,1.94],[0,1,3,4,1.63],[-2,-1,-1,0,1.57],[-2,-1,0,1,1.86],[-2,-1,1,2,1.94],[-2,-1,-6,-5,0.0],[-1,0,3,4,1.62],[-2,-1,-4,-3,2.0],[-1,0,-3,-2,1.09],[0,1,-3,-2,1.1],[-2,-1,-3,-2,0.0],[-3,-2,-3,-2,1.68],[-4,-3,-3,-2,1.63],[-4,-3,-4,-3,1.7],[-3,-2,-1,0,1.57],[-3,-2,-2,-1,1.59],[-4,-3,-2,-1,1.62],[-2,-1,-5,-4,1.98],[-3,-2,-4,-3,1.76],[-3,-2,-7,-6,1.65],[-3,-2,-6,-5,1.65],[-2,-1,-7,-6,0.0],[-5,-4,-2,-1,1.78],[-1,0,-7,-6,0.0],[-1,0,7,8,1.71],[0,1,7,8,1.71]],"b1b":[[1,2,-5,-4,0.0],[2,3,-5,-4,0.0],[2,3,-4,-3,0.0],[1,2,-4,-3,0.0],[1,2,-3,-2,0.0],[2,3,-3,-2,0.0],[-3,-2,-3,-2,0.0],[-2,-1,-3,-2,0.0],[-3,-2,-5,-4,0.0],[-2,-1,-5,-4,0.0],[-2,-1,-4,-3,0.0],[-3,-2,-4,-3,0.0],[-1,0,13,14,0.0],[0,1,13,14,0.0],[0,1,-11,-10,2.13],[0,1,-10,-9,2.13],[0,1,-9,-8,2.14],[0,1,-7,-6,2.14],[0,1,-6,-5,2.14],[0,1,-8,-7,2.14],[-1,0,-11,-10,2.14],[-1,0,-10,-9,2.14],[-1,0,-9,-8,2.14],[-1,0,-7,-6,2.13],[-1,0,-6,-5,2.13],[-1,0,-8,-7,2.14],[0,1,4,5,2.15],[0,1,8,9,2.17],[0,1,7,8,2.17],[0,1,6,7,2.17],[0,1,9,10,2.18],[0,1,5,6,2.17],[-1,0,4,5,2.13],[-1,0,6,7,2.16],[-1,0,5,6,2.16],[-1,0,9,10,2.16],[-1,0,8,9,2.16],[-1,0,7,8,2.16],[0,1,-1,0,2.14],[0,1,0,1,2.15],[0,1,1,2,2.15],[0,1,2,3,2.15],[0,1,3,4,2.15],[-1,0,3,4,2.13],[-1,0,2,3,2.13],[-1,0,1,2,2.13],[-1,0,0,1,2.13],[-1,0,-1,0,2.13],[4,5,-11,-10,1.9],[3,4,-11,-10,1.93],[2,3,-11,-10,1.91],[4,5,-3,-2,2.02],[3,4,-2,-1,2.05],[4,5,-2,-1,2.05],[2,3,-2,-1,2.07],[-5,-4,-11,-10,1.91],[-4,-3,-11,-10,1.93],[-3,-2,-11,-10,1.91],[-4,-3,-2,-1,2.05],[-5,-4,-2,-1,2.05],[-5,-4,-3,-2,2.02],[-3,-2,-2,-1,2.07],[3,4,-3,-2,2.02],[-4,-3,-3,-2,2.02],[4,5,-9,-8,1.85],[4,5,-10,-9,1.87],[2,3,-9,-8,1.85],[2,3,-8,-7,1.84],[2,3,-10,-9,1.87],[3,4,-4,-3,1.98],[4,5,-4,-3,1.99],[4,5,-5,-4,1.91],[3,4,-9,-8,1.88],[3,4,-10,-9,1.9],[3,4,-5,-4,1.91],[4,5,-6,-5,1.87],[4,5,-8,-7,1.84],[3,4,-8,-7,1.85],[2,3,-7,-6,1.84],[4,5,-7,-6,1.84],[3,4,-7,-6,1.85],[-5,-4,-9,-8,1.85],[-5,-4,-10,-9,1.87],[-5,-4,-8,-7,1.84],[-3,-2,-9,-8,1.85],[-3,-2,-10,-9,1.87],[-4,-3,-4,-3,1.98],[-5,-4,-4,-3,1.99],[-5,-4,-5,-4,1.91],[-4,-3,-9,-8,1.88],[-4,-3,-10,-9,1.9],[-4,-3,-8,-7,1.85],[-4,-3,-5,-4,1.91],[-5,-4,-6,-5,1.87],[-3,-2,-8,-7,1.84],[-3,-2,-7,-6,1.84],[-5,-4,-7,-6,1.84],[-4,-3,-7,-6,1.85],[2,3,-6,-5,1.87],[3,4,-6,-5,1.87],[-3,-2,-6,-5,1.87],[-4,-3,-6,-5,1.87],[1,2,-2,-1,0.0],[-2,-1,-2,-1,0.0],[0,1,12,13,0.0],[-1,0,12,13,0.0]],"b2":[[0,1,9,10,0.0],[-7,-6,-2,-1,0.0],[-7,-6,-1,0,0.0],[-6,-5,-1,0,0.0],[-6,-5,-2,-1,0.0],[5,6,-2,-1,0.0],[5,6,-1,0,0.0],[6,7,-2,-1,0.0],[6,7,-1,0,0.0],[6,7,-3,-2,0.0],[5,6,-3,-2,0.0],[-1,0,9,10,0.0],[2,3,4,5,0.0],[2,3,2,3,0.0],[2,3,0,1,0.0],[2,3,-2,-1,0.0],[2,3,-3,-2,0.0],[2,3,3,4,0.0],[2,3,1,2,0.0],[2,3,-1,0,0.0],[0,1,8,9,0.0],[-1,0,8,9,0.0],[0,1,4,5,0.0],[0,1,2,3,0.0],[-1,0,0,1,0.0],[-1,0,-2,-1,0.0],[-1,0,-3,-2,0.0],[-1,0,4,5,0.0],[-1,0,2,3,0.0],[0,1,3,4,0.0],[-1,0,1,2,0.0],[-1,0,-1,0,0.0],[-1,0,3,4,0.0],[0,1,1,2,0.0],[5,6,0,1,0.0],[-6,-5,0,1,0.0],[-6,-5,2,3,0.0],[5,6,2,3,0.0],[-6,-5,-3,-2,0.0],[-7,-6,-3,-2,0.0],[-7,-6,0,1,0.0],[-7,-6,1,2,0.0],[6,7,0,1,0.0],[6,7,1,2,0.0],[-6,-5,1,2,0.0],[5,6,1,2,0.0],[0,1,-3,-2,0.0],[0,1,-2,-1,0.0],[0,1,0,1,0.0],[0,1,-1,0,0.0],[-1,0,7,8,0.0],[0,1,7,8,0.0],[-1,0,6,7,0.0],[0,1,6,7,0.0],[-3,-2,-3,-2,0.0],[-3,-2,-2,-1,0.0],[-3,-2,0,1,0.0],[-3,-2,2,3,0.0],[-3,-2,4,5,0.0],[-3,-2,-1,0,0.0],[-3,-2,1,2,0.0],[-3,-2,3,4,0.0],[1,2,6,7,1.38],[1,2,7,8,1.39],[3,4,-6,-5,2.13],[5,6,-4,-3,1.87],[2,3,-4,-3,1.75],[2,3,-6,-5,2.1],[-1,0,-6,-5,1.9],[-4,-3,-6,-5,2.13],[-3,-2,-6,-5,2.1],[-6,-5,-4,-3,1.87],[-3,-2,-4,-3,1.75],[0,1,-4,-3,1.52],[3,4,-5,-4,1.94],[2,3,-5,-4,1.93],[4,5,-5,-4,2.04],[0,1,-7,-6,2.09],[-1,0,-7,-6,2.08],[-5,-4,-5,-4,2.04],[-3,-2,-5,-4,1.93],[-4,-3,-5,-4,1.94],[-5,-4,-4,-3,1.83],[4,5,-4,-3,1.83],[-2,-1,-4,-3,1.62],[-4,-3,-3,-2,1.66],[1,2,-4,-3,1.62],[3,4,-3,-2,1.66],[-2,-1,-5,-4,1.83],[-1,0,-5,-4,1.72],[0,1,-5,-4,1.71],[1,2,-5,-4,1.83],[1,2,-6,-5,2.0],[1,2,-7,-6,2.18],[-2,-1,-7,-6,2.18],[3,4,-4,-3,1.8],[5,6,-5,-4,2.11],[-6,-5,-5,-4,2.11],[-4,-3,-4,-3,1.8],[1,2,-3,-2,1.52],[-2,-1,-3,-2,1.52],[-2,-1,-6,-5,2.0],[3,4,6,7,2.17],[2,3,5,6,1.45],[5,6,3,4,1.91],[0,1,5,6,1.16],[8,9,0,1,2.12],[8,9,-2,-1,2.12],[-9,-8,-2,-1,2.12],[-9,-8,0,1,2.12],[-6,-5,3,4,1.91],[-3,-2,5,6,1.45],[-4,-3,6,7,2.17],[-2,-1,7,8,1.39],[-2,-1,8,9,2.03],[1,2,8,9,1.92],[-2,-1,6,7,1.38],[3,4,5,6,1.93],[4,5,4,5,1.8],[1,2,5,6,1.36],[3,4,4,5,1.56],[3,4,3,4,1.49],[6,7,2,3,1.98],[7,8,2,3,2.08],[3,4,-1,0,1.58],[4,5,-1,0,1.69],[6,7,-5,-4,2.15],[9,10,-2,-1,2.18],[-10,-9,-2,-1,2.18],[-7,-6,-5,-4,2.15],[-5,-4,-1,0,1.69],[-4,-3,-1,0,1.58],[-8,-7,2,3,2.08],[-7,-6,2,3,1.98],[-4,-3,3,4,1.49],[-5,-4,4,5,1.8],[-4,-3,4,5,1.56],[-1,0,5,6,1.3],[-2,-1,5,6,1.36],[-4,-3,5,6,1.93],[-4,-3,1,2,1.52],[-5,-4,2,3,1.64],[-5,-4,1,2,1.66],[3,4,1,2,1.52],[4,5,1,2,1.66],[4,5,2,3,1.64],[-5,-4,-2,-1,1.71],[-7,-6,-4,-3,2.0],[6,7,-4,-3,2.0],[4,5,-2,-1,1.71],[-8,-7,-3,-2,2.1],[-8,-7,-1,0,1.99],[-8,-7,-2,-1,2.0],[-8,-7,0,1,1.99],[7,8,-3,-2,2.1],[7,8,-1,0,1.99],[7,8,-2,-1,2.0],[7,8,0,1,1.99],[2,3,6,7,1.73],[-3,-2,6,7,1.73],[-3,-2,7,8,2.02],[2,3,7,8,2.02],[4,5,5,6,2.11],[5,6,4,5,2.18],[1,2,4,5,1.25],[3,4,0,1,1.6],[8,9,-1,0,2.12],[8,9,-3,-2,2.18],[-5,-4,5,6,2.11],[3,4,2,3,1.57],[-8,-7,1,2,2.02],[7,8,1,2,2.02],[3,4,-2,-1,1.65],[-4,-3,-2,-1,1.65],[-4,-3,2,3,1.57],[-6,-5,4,5,2.18],[-4,-3,0,1,1.6],[-9,-8,-3,-2,2.18],[-9,-8,-1,0,2.12],[-2,-1,4,5,1.25]],"b52":[[-1,0,-13,-12,1.91],[-1,0,-12,-11,1.87],[0,1,-13,-12,1.92],[0,1,-15,-14,2.2],[0,1,-12,-11,1.86],[-1,0,-8,-7,1.32],[0,1,-8,-7,1.31],[-2,-1,-8,-7,1.63],[-2,-1,5,6,1.43],[-2,-1,8,9,0.0],[-1,0,0,1,1.26],[-1,0,5,6,1.26],[-2,-1,0,1,1.43],[0,1,0,1,1.26],[0,1,5,6,1.26],[0,1,-6,-5,0.0],[-1,0,-6,-5,0.0],[-1,0,23,24,1.87],[0,1,23,24,1.87],[-1,0,22,23,1.59],[0,1,22,23,1.58],[0,1,20,21,1.3],[-1,0,20,21,1.3],[-2,-1,20,21,1.57],[-1,0,21,22,1.39],[0,1,19,20,1.27],[-1,0,19,20,1.27],[-2,-1,19,20,1.52],[0,1,21,22,1.39],[-2,-1,21,22,1.63],[-1,0,17,18,1.26],[-2,-1,17,18,1.4],[0,1,17,18,1.26],[-2,-1,14,15,1.48],[1,2,-8,-7,1.63],[1,2,0,1,1.43],[1,2,5,6,1.43],[1,2,20,21,1.55],[1,2,19,20,1.5],[1,2,21,22,1.67],[1,2,17,18,1.4],[-2,-1,22,23,1.93],[1,2,22,23,1.93],[1,2,-2,-1,0.0],[-2,-1,-7,-6,0.0],[-1,0,-7,-6,0.0],[-2,-1,-4,-3,0.0],[-2,-1,-6,-5,0.0],[1,2,-6,-5,1.54],[1,2,-4,-3,0.0],[-2,-1,10,11,0.0],[-2,-1,11,12,0.0],[-2,-1,12,13,0.0],[1,2,11,12,0.0],[1,2,10,11,0.0],[0,1,-5,-4,0.0],[1,2,13,14,0.0],[-1,0,8,9,0.0],[-1,0,9,10,0.0],[1,2,9,10,0.0],[0,1,9,10,0.0],[-1,0,-2,-1,0.0],[0,1,-2,-1,0.0],[-2,-1,-3,-2,0.0],[-1,0,13,14,0.0],[0,1,13,14,0.0],[-1,0,12,13,0.0],[-1,0,11,12,0.0],[0,1,11,12,0.0],[0,1,10,11,0.0],[0,1,12,13,0.0],[-1,0,10,11,0.0],[0,1,-4,-3,0.0],[-1,0,-4,-3,0.0],[-1,0,-5,-4,0.0],[0,1,-3,-2,0.0],[-1,0,-3,-2,0.0],[-1,0,-14,-13,2.08],[-1,0,-11,-10,1.68],[-1,0,-9,-8,1.46],[-2,-1,-11,-10,2.01],[-2,-1,-9,-8,1.35],[-2,-1,7,8,1.5],[-2,-1,6,7,1.42],[-1,0,3,4,1.26],[-1,0,1,2,1.26],[-2,-1,3,4,1.5],[-2,-1,1,2,1.58],[-1,0,18,19,1.26],[-2,-1,18,19,1.48],[-2,-1,16,17,1.56],[-2,-1,15,16,1.41],[0,1,-14,-13,2.08],[0,1,-9,-8,1.46],[0,1,-11,-10,1.68],[1,2,-9,-8,1.35],[1,2,-11,-10,2.17],[0,1,3,4,1.26],[0,1,1,2,1.26],[1,2,3,4,1.58],[1,2,1,2,1.51],[0,1,18,19,1.26],[1,2,18,19,1.49],[1,2,-1,0,1.43],[-2,-1,13,14,1.49],[1,2,-5,-4,0.0],[-1,0,7,8,1.26],[-1,0,6,7,1.26],[0,1,8,9,1.27],[0,1,6,7,1.26],[1,2,6,7,1.5],[1,2,8,9,1.5],[0,1,7,8,1.26],[0,1,-7,-6,1.29],[1,2,-7,-6,1.56],[-1,0,-1,0,1.26],[0,1,-1,0,1.26],[-2,-1,-2,-1,1.59],[-2,-1,-1,0,1.43],[-1,0,16,17,1.26],[-1,0,14,15,1.26],[0,1,16,17,1.26],[0,1,14,15,1.26],[0,1,15,16,1.26],[1,2,16,17,1.48],[1,2,15,16,1.4],[-1,0,-10,-9,1.59],[-1,0,-15,-14,2.2],[-2,-1,-10,-9,1.89],[-1,0,2,3,1.26],[-2,-1,2,3,1.43],[0,1,-10,-9,1.59],[1,2,-10,-9,1.99],[1,2,2,3,1.43],[0,1,2,3,1.26],[1,2,7,8,1.42],[-2,-1,9,10,0.0],[-1,0,15,16,1.26],[1,2,12,13,0.0],[1,2,-3,-2,0.0],[-2,-1,-5,-4,0.0],[22,23,-7,-6,0.0],[-23,-22,-7,-6,0.0],[23,24,-2,-1,1.59],[24,25,-2,-1,1.61],[23,24,-1,0,1.72],[24,25,-1,0,1.73],[23,24,-10,-9,1.57],[24,25,-10,-9,1.58],[24,25,-9,-8,1.58],[23,24,-9,-8,1.57],[23,24,-11,-10,1.68],[24,25,-11,-10,1.7],[23,24,-5,-4,1.58],[24,25,-5,-4,1.6],[23,24,-6,-5,1.58],[24,25,-6,-5,1.59],[24,25,-3,-2,1.6],[24,25,-4,-3,1.6],[23,24,-3,-2,1.62],[23,24,-4,-3,1.59],[23,24,-8,-7,1.57],[24,25,-7,-6,1.59],[24,25,-8,-7,1.59],[23,24,-7,-6,1.59],[-24,-23,-2,-1,1.59],[-25,-24,-2,-1,1.61],[-24,-23,-1,0,1.72],[-25,-24,-1,0,1.75],[-24,-23,-9,-8,1.57],[-25,-24,-9,-8,1.58],[-25,-24,-10,-9,1.58],[-24,-23,-10,-9,1.57],[-25,-24,-11,-10,1.68],[-24,-23,-11,-10,1.68],[-25,-24,-5,-4,1.6],[-24,-23,-5,-4,1.58],[-25,-24,-6,-5,1.59],[-24,-23,-6,-5,1.58],[-24,-23,-4,-3,1.59],[-25,-24,-3,-2,1.61],[-25,-24,-4,-3,1.6],[-24,-23,-3,-2,1.6],[-25,-24,-8,-7,1.59],[-24,-23,-7,-6,1.58],[-25,-24,-7,-6,1.63],[-24,-23,-8,-7,1.57],[18,19,-1,0,1.52],[18,19,0,1,1.38],[19,20,0,1,1.42],[19,20,-1,0,1.75],[18,19,3,4,1.43],[19,20,3,4,1.47],[18,19,2,3,1.37],[19,20,2,3,1.42],[18,19,1,2,1.35],[19,20,1,2,1.4],[17,18,-1,0,1.52],[17,18,0,1,1.38],[16,17,0,1,1.83],[17,18,3,4,1.43],[16,17,3,4,1.8],[17,18,2,3,1.37],[16,17,2,3,1.71],[17,18,1,2,1.35],[16,17,1,2,1.67],[18,19,-2,-1,1.94],[10,11,5,6,1.92],[10,11,6,7,1.78],[11,12,5,6,1.94],[11,12,6,7,1.78],[10,11,9,10,1.83],[11,12,9,10,1.81],[10,11,8,9,1.79],[11,12,8,9,1.77],[10,11,7,8,1.77],[11,12,7,8,1.75],[9,10,6,7,1.78],[9,10,5,6,1.92],[9,10,9,10,1.81],[9,10,8,9,1.77],[9,10,7,8,1.75],[-19,-18,0,1,1.38],[-19,-18,-1,0,1.52],[-20,-19,0,1,1.48],[-20,-19,-1,0,1.68],[-19,-18,3,4,1.43],[-20,-19,3,4,1.47],[-19,-18,2,3,1.37],[-20,-19,2,3,1.42],[-19,-18,1,2,1.35],[-20,-19,1,2,1.4],[-18,-17,-1,0,1.52],[-18,-17,0,1,1.38],[-17,-16,0,1,1.8],[-18,-17,3,4,1.43],[-17,-16,3,4,1.72],[-18,-17,2,3,1.37],[-17,-16,2,3,1.45],[-18,-17,1,2,1.35],[-17,-16,1,2,1.43],[-19,-18,-2,-1,1.94],[-11,-10,6,7,1.78],[-11,-10,5,6,1.92],[-12,-11,6,7,1.8],[-12,-11,5,6,1.97],[-11,-10,9,10,1.81],[-12,-11,9,10,1.83],[-11,-10,8,9,1.77],[-12,-11,8,9,1.79],[-11,-10,7,8,1.75],[-12,-11,7,8,1.77],[-10,-9,5,6,1.92],[-10,-9,6,7,1.78],[-10,-9,9,10,1.81],[-10,-9,8,9,1.77],[-10,-9,7,8,1.75],[17,18,-2,-1,1.94],[-18,-17,-2,-1,1.94]],"f22":[[-1,0,9,10,1.65],[-1,0,8,9,1.4],[0,1,9,10,1.64],[0,1,8,9,1.38],[-1,0,2,3,0.86],[-1,0,3,4,0.0],[-1,0,7,8,1.25],[0,1,7,8,1.24],[-1,0,6,7,1.17],[0,1,6,7,1.14],[-1,0,5,6,1.09],[-1,0,4,5,0.0],[0,1,5,6,1.04],[0,1,3,4,0.0],[0,1,2,3,0.88],[0,1,4,5,0.0],[0,1,-8,-7,1.5],[0,1,-9,-8,1.79],[-1,0,-8,-7,1.5],[-1,0,-9,-8,1.77],[0,1,1,2,0.87],[0,1,0,1,0.88],[-1,0,1,2,0.86],[-1,0,0,1,0.86],[1,2,3,4,0.96],[-2,-1,3,4,0.96],[1,2,-7,-6,1.39],[1,2,-8,-7,1.62],[-2,-1,-7,-6,1.39],[-2,-1,-8,-7,1.63],[0,1,-7,-6,1.27],[-1,0,-1,0,0.86],[0,1,-1,0,0.88],[-1,0,-2,-1,0.87],[-1,0,-3,-2,0.0],[-1,0,-4,-3,0.95],[0,1,-4,-3,0.95],[0,1,-3,-2,0.0],[0,1,-2,-1,0.88],[0,1,-5,-4,1.04],[0,1,-6,-5,1.13],[-1,0,-5,-4,1.04],[-1,0,-6,-5,1.13],[-1,0,-7,-6,1.27],[1,2,1,2,0.88],[1,2,2,3,0.88],[-2,-1,2,3,0.87],[-2,-1,1,2,0.86],[-2,-1,0,1,0.87],[1,2,0,1,0.88],[1,2,-1,0,0.88],[1,2,-4,-3,1.05],[1,2,-3,-2,0.0],[1,2,-2,-1,0.0],[1,2,-6,-5,1.25],[1,2,-5,-4,1.15],[-2,-1,-1,0,0.87],[-2,-1,-2,-1,0.0],[-2,-1,-4,-3,1.05],[-2,-1,-3,-2,0.0],[-2,-1,-6,-5,1.25],[-2,-1,-5,-4,1.15],[1,2,-9,-8,1.83],[-2,-1,-9,-8,1.83],[2,3,-1,0,1.81],[1,2,4,5,1.95],[-2,-1,4,5,1.95],[2,3,0,1,1.84],[-3,-2,0,1,1.84],[-3,-2,-1,0,1.81],[2,3,1,2,1.89],[-3,-2,1,2,1.89],[4,5,-6,-5,1.69],[4,5,-5,-4,1.67],[3,4,-5,-4,1.78],[2,3,-6,-5,1.69],[3,4,-6,-5,1.79],[2,3,-7,-6,1.8],[2,3,-5,-4,1.7],[5,6,-5,-4,1.71],[5,6,-6,-5,1.76],[5,6,-3,-2,1.69],[5,6,-4,-3,1.68],[6,7,-4,-3,1.65],[4,5,-2,-1,1.74],[4,5,-3,-2,1.72],[3,4,-1,0,1.79],[3,4,-2,-1,1.77],[4,5,-9,-8,1.8],[4,5,-8,-7,1.81],[2,3,-8,-7,1.8],[2,3,-10,-9,1.84],[2,3,-9,-8,1.81],[3,4,-8,-7,1.79],[3,4,-9,-8,1.8],[3,4,-10,-9,1.84],[3,4,-7,-6,1.82],[2,3,-3,-2,0.0],[2,3,-2,-1,0.0],[2,3,-4,-3,1.81],[3,4,-3,-2,1.77],[3,4,-4,-3,1.78],[4,5,-4,-3,1.74],[6,7,-5,-4,1.68],[-5,-4,-5,-4,1.67],[-5,-4,-6,-5,1.69],[-3,-2,-6,-5,1.69],[-4,-3,-5,-4,1.78],[-4,-3,-6,-5,1.79],[-3,-2,-7,-6,1.8],[-3,-2,-5,-4,1.7],[-6,-5,-5,-4,1.71],[-6,-5,-6,-5,1.76],[-6,-5,-4,-3,1.68],[-6,-5,-3,-2,1.69],[-7,-6,-4,-3,1.65],[-5,-4,-2,-1,1.74],[-5,-4,-3,-2,1.72],[-4,-3,-1,0,1.79],[-4,-3,-2,-1,1.76],[-5,-4,-9,-8,1.8],[-5,-4,-8,-7,1.81],[-3,-2,-10,-9,1.84],[-3,-2,-8,-7,1.8],[-3,-2,-9,-8,1.81],[-4,-3,-9,-8,1.8],[-4,-3,-8,-7,1.79],[-4,-3,-10,-9,1.84],[-4,-3,-7,-6,1.83],[-3,-2,-2,-1,0.0],[-3,-2,-3,-2,0.0],[-3,-2,-4,-3,1.81],[-4,-3,-4,-3,1.78],[-4,-3,-3,-2,1.78],[-5,-4,-4,-3,1.74],[-7,-6,-5,-4,1.68]],"f35":[[4,5,-4,-3,0.81],[4,5,-5,-4,0.81],[4,5,-3,-2,0.81],[4,5,-2,-1,0.81],[-5,-4,-5,-4,0.81],[-5,-4,-4,-3,0.81],[-5,-4,-3,-2,0.81],[-5,-4,-2,-1,0.81],[3,4,-3,-2,0.82],[3,4,-4,-3,0.82],[3,4,-2,-1,0.82],[-4,-3,-4,-3,0.82],[-4,-3,-3,-2,0.82],[-4,-3,-2,-1,0.82],[-6,-5,-4,-3,0.95],[-6,-5,-3,-2,0.95],[5,6,-4,-3,0.95],[5,6,-3,-2,0.98],[0,1,5,6,0.0],[-1,0,5,6,0.0],[0,1,3,4,0.0],[0,1,4,5,0.0],[-1,0,3,4,0.0],[-1,0,4,5,0.0],[0,1,8,9,1.08],[-1,0,8,9,1.08],[-1,0,6,7,0.66],[0,1,6,7,0.66],[-1,0,7,8,1.03],[0,1,7,8,1.03],[-1,0,1,2,0.0],[0,1,1,2,0.0],[0,1,0,1,0.0],[-1,0,0,1,0.0],[-2,-1,1,2,0.0],[-2,-1,0,1,0.0],[-2,-1,-1,0,0.0],[-1,0,-3,-2,0.0],[0,1,-3,-2,0.0],[0,1,-4,-3,0.0],[-1,0,-4,-3,0.0],[0,1,-7,-6,0.0],[-1,0,-7,-6,0.0],[-3,-2,-2,-1,0.0],[-3,-2,-1,0,0.0],[2,3,-2,-1,0.0],[2,3,-1,0,0.0],[-2,-1,-5,-4,0.42],[-2,-1,-6,-5,0.58],[-3,-2,-5,-4,0.96],[-4,-3,-5,-4,1.21],[-2,-1,-7,-6,0.78],[1,2,-7,-6,0.78],[1,2,-6,-5,0.58],[2,3,-5,-4,0.96],[3,4,-5,-4,1.21],[1,2,-5,-4,0.42],[0,1,-6,-5,0.0],[0,1,-2,-1,0.0],[0,1,-5,-4,0.0],[1,2,-2,-1,0.0],[1,2,-4,-3,0.26],[2,3,-4,-3,0.89],[1,2,-3,-2,0.0],[2,3,-3,-2,0.0],[0,1,-1,0,0.0],[1,2,-1,0,0.0],[1,2,0,1,0.0],[1,2,1,2,0.0],[1,2,2,3,0.0],[0,1,2,3,0.0],[5,6,-5,-4,1.23],[-1,0,-6,-5,0.0],[-1,0,-2,-1,0.0],[-1,0,-5,-4,0.0],[-2,-1,-2,-1,0.0],[-3,-2,-4,-3,0.89],[-2,-1,-4,-3,0.26],[-3,-2,-3,-2,0.0],[-2,-1,-3,-2,0.0],[-1,0,-1,0,0.0],[-2,-1,2,3,0.0],[-1,0,2,3,0.0],[-6,-5,-5,-4,1.23],[1,2,3,4,1.04],[-2,-1,3,4,1.08],[2,3,-6,-5,1.16],[3,4,-6,-5,1.21],[-3,-2,-6,-5,1.16],[-4,-3,-6,-5,1.21],[-3,-2,-7,-6,1.2],[-2,-1,-8,-7,0.89],[-1,0,-8,-7,0.92],[-4,-3,-8,-7,1.2],[-4,-3,-7,-6,1.2],[-4,-3,-9,-8,1.21],[-1,0,-9,-8,1.15],[-2,-1,-9,-8,1.12],[-3,-2,-9,-8,1.21],[-3,-2,-8,-7,1.2],[2,3,-7,-6,1.2],[1,2,-8,-7,0.89],[0,1,-8,-7,0.92],[3,4,-8,-7,1.2],[3,4,-7,-6,1.2],[3,4,-9,-8,1.21],[0,1,-9,-8,1.15],[1,2,-9,-8,1.12],[2,3,-9,-8,1.21],[2,3,-8,-7,1.2]],"c17":[[-2,-1,17,18,1.14],[0,1,10,11,0.68],[3,4,2,3,0.0],[0,1,22,23,0.0],[0,1,23,24,0.0],[4,5,3,4,0.0],[4,5,2,3,0.0],[3,4,1,2,0.79],[4,5,5,6,0.0],[4,5,7,8,0.0],[3,4,7,8,0.0],[2,3,1,2,0.83],[1,2,2,3,0.0],[2,3,2,3,0.0],[-5,-4,3,4,0.0],[-4,-3,1,2,0.82],[-3,-2,7,8,0.66],[-4,-3,7,8,0.0],[-2,-1,5,6,0.0],[-2,-1,4,5,0.0],[-2,-1,1,2,1.03],[-3,-2,2,3,0.0],[-3,-2,1,2,0.79],[-2,-1,2,3,0.0],[-2,-1,7,8,0.0],[-2,-1,8,9,1.14],[-4,-3,2,3,0.0],[3,4,9,10,0.91],[-3,-2,-5,-4,2.19],[-3,-2,-3,-2,1.95],[-3,-2,-2,-1,1.94],[-3,-2,-1,0,1.27],[-2,-1,0,1,1.15],[-1,0,0,1,1.1],[-3,-2,0,1,0.98],[-4,-3,0,1,1.11],[2,3,-5,-4,2.18],[2,3,-2,-1,1.92],[2,3,-3,-2,1.94],[0,1,0,1,1.02],[1,2,0,1,1.15],[1,2,1,2,1.15],[0,1,1,2,0.99],[3,4,0,1,1.05],[2,3,-1,0,1.27],[2,3,0,1,0.98],[2,3,12,13,1.43],[2,3,13,14,1.62],[1,2,13,14,1.15],[1,2,11,12,1.15],[1,2,12,13,1.15],[-2,-1,12,13,1.25],[-2,-1,13,14,1.38],[-3,-2,12,13,1.43],[-1,0,13,14,1.06],[-1,0,11,12,1.06],[-2,-1,16,17,1.4],[-1,0,16,17,1.08],[0,1,13,14,0.98],[0,1,16,17,1.0],[-2,-1,18,19,1.44],[-1,0,18,19,1.12],[0,1,18,19,1.04],[0,1,5,6,0.0],[0,1,8,9,0.97],[0,1,11,12,0.98],[-3,-2,11,12,1.13],[-2,-1,11,12,1.2],[-4,-3,11,12,1.45],[-4,-3,9,10,0.91],[-3,-2,9,10,0.85],[-5,-4,7,8,0.0],[-5,-4,5,6,0.0],[2,3,16,17,1.63],[1,2,16,17,1.17],[1,2,18,19,1.21],[1,2,5,6,0.0],[1,2,8,9,1.14],[2,3,11,12,1.13],[3,4,11,12,1.25],[2,3,9,10,0.85],[2,3,7,8,0.72],[1,2,7,8,0.0],[1,2,4,5,0.0],[1,2,22,23,1.78],[0,1,21,22,1.35],[1,2,21,22,1.67],[0,1,20,21,1.2],[1,2,20,21,1.53],[0,1,19,20,1.13],[1,2,19,20,1.3],[-2,-1,22,23,1.98],[-1,0,22,23,0.0],[-1,0,21,22,1.42],[-2,-1,21,22,1.71],[-1,0,20,21,1.27],[-2,-1,20,21,1.53],[-1,0,19,20,1.16],[-2,-1,19,20,1.42],[-1,0,23,24,0.0],[-4,-3,3,4,0.0],[4,5,4,5,0.0],[4,5,6,7,0.0],[3,4,5,6,0.0],[3,4,3,4,0.0],[-3,-2,6,7,0.0],[-2,-1,6,7,0.0],[-3,-2,5,6,0.0],[-2,-1,3,4,0.0],[4,5,8,9,1.47],[3,4,8,9,0.76],[3,4,-1,0,1.35],[-1,0,1,2,1.07],[-3,-2,14,15,2.1],[-3,-2,15,16,1.87],[-2,-1,14,15,1.47],[-2,-1,15,16,1.32],[-1,0,14,15,1.1],[-1,0,15,16,1.05],[-3,-2,17,18,1.9],[-1,0,17,18,1.08],[-3,-2,13,14,1.75],[-1,0,2,3,0.0],[-1,0,3,4,0.0],[-1,0,6,7,1.06],[-1,0,7,8,0.0],[-1,0,9,10,1.06],[-1,0,10,11,1.03],[-1,0,12,13,1.03],[-4,-3,10,11,1.11],[-3,-2,10,11,0.99],[-2,-1,10,11,1.18],[-2,-1,9,10,1.14],[-4,-3,8,9,0.81],[-3,-2,8,9,0.76],[-5,-4,6,7,0.0],[-5,-4,4,5,0.0],[2,3,15,16,1.63],[2,3,14,15,2.1],[1,2,15,16,1.16],[1,2,14,15,1.47],[0,1,15,16,0.99],[0,1,14,15,1.1],[2,3,17,18,1.9],[1,2,17,18,1.19],[0,1,17,18,1.02],[0,1,3,4,0.0],[0,1,7,8,0.0],[1,2,6,7,0.0],[0,1,9,10,0.97],[0,1,12,13,0.98],[3,4,10,11,1.05],[2,3,10,11,0.99],[1,2,9,10,1.14],[1,2,10,11,1.18],[2,3,8,9,0.89],[1,2,3,4,0.0],[2,3,5,6,0.0],[2,3,6,7,0.0],[1,2,23,24,2.11],[2,3,18,19,2.03],[2,3,19,20,1.95],[-3,-2,18,19,2.03],[-4,-3,5,6,0.0],[-4,-3,4,5,0.0],[3,4,4,5,0.0],[-3,-2,4,5,0.0],[3,4,-2,-1,2.17],[-4,-3,-1,0,2.03],[0,1,6,7,0.97],[2,3,4,5,0.0],[2,3,20,21,2.14],[-3,-2,-4,-3,2.07],[2,3,-4,-3,2.06],[-3,-2,16,17,1.99],[-1,0,5,6,0.0],[-1,0,8,9,1.05],[3,4,6,7,0.0],[0,1,2,3,0.0],[0,1,4,5,0.0],[2,3,3,4,0.0],[-4,-3,6,7,0.0],[-5,-4,2,3,0.0],[-1,0,4,5,0.0],[-3,-2,3,4,0.0],[0,1,24,25,0.0],[-1,0,24,25,0.0]],"c17_ramp":[[-3,-2,-5,-4,1.87],[-3,-2,-3,-2,1.53],[-3,-2,-2,-1,1.22],[-3,-2,-1,0,1.22],[-2,-1,0,1,1.18],[-1,0,0,1,1.1],[-3,-2,0,1,1.15],[2,3,-5,-4,1.87],[2,3,-2,-1,1.22],[2,3,-3,-2,1.53],[1,2,0,1,1.15],[0,1,0,1,1.06],[2,3,-1,0,1.22],[2,3,0,1,1.15],[1,2,-7,-6,1.9],[0,1,-7,-6,1.8],[-1,0,-7,-6,1.8],[-2,-1,-7,-6,1.9],[-2,-1,-3,-2,1.3],[0,1,-3,-2,1.14],[1,2,-3,-2,1.3],[-2,-1,-5,-4,1.52],[0,1,-5,-4,1.55],[1,2,-5,-4,1.52],[-3,-2,-4,-3,1.73],[2,3,-4,-3,1.59],[-1,0,-2,-1,1.15],[-2,-1,-1,0,1.22],[0,1,-1,0,1.12],[1,2,-2,-1,1.22],[-1,0,-1,0,1.12],[-2,-1,-4,-3,1.5],[-1,0,-4,-3,1.33],[0,1,-4,-3,1.33],[-1,0,-6,-5,1.74],[2,3,-6,-5,1.96],[0,1,-6,-5,1.72],[-2,-1,-6,-5,1.83],[-3,-2,-7,-6,2.13],[-1,0,-3,-2,1.22],[-2,-1,-2,-1,1.22],[0,1,-2,-1,1.1],[1,2,-6,-5,1.83],[-1,0,-5,-4,1.63],[-3,-2,-6,-5,2.09],[2,3,-7,-6,2.13],[1,2,-4,-3,1.5]]};
addCells(F15E_COLL,0,0,0);
const glow=(c,k)=>{const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);m.userData.base=k;m.userData.col=new THREE.Color(c);return m;};
const bl=glow(0x3d6dff,4),wl=glow(0xfff1c8,4),gl=glow(0x37ff6a,4),rl=glow(0xff3b2c,4),glowN=bl;
const lampGeo=new THREE.CylinderGeometry(.09,.12,.35,8);
// 등화 보강용: 노란 등 · 경계등(교대 깜빡임) · 바닥 매립등 · 빛 번짐(밤에만, 멀리서도 점으로 보이게)
const yl=glow(0xffb52e,4),wigA=glow(0xffb020,5),wigB=glow(0xffb020,5),HALOS=[],PAPI=[],REIL=[];
const LAMPM=new Map([[bl,[0x4f7dff,2.2]],[wl,[0xfff1c8,3.4]],[gl,[0x4dff7a,3.6]],[rl,[0xff4a35,3.2]],[yl,[0xffb52e,3]]]);
const flushGeo=new THREE.CylinderGeometry(.2,.24,.07,8);
const HTX=canvasTex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.18,'rgba(255,255,255,.6)');r.addColorStop(.45,'rgba(255,255,255,.14)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
const haloSpr=(c,s)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:HTX,color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sp.scale.set(s,s,1);return sp;};
{const L=[];for(let x=-1390;x<=1390;x+=30){L.push([x,.17,TWZ-12.6],[x,.17,TWZ+12.6]);}for(const x of HCON)for(let z=62;z<=130;z+=17)L.push([x-9.6,.17,z],[x+9.6,.17,z]);inst(lampGeo,bl,L);
  const R=[];for(let x=-RWL/2;x<=RWL/2-600;x+=60)R.push([x,.17,RWZ-RWW/2-1.5],[x,.17,RWZ+RWW/2+1.5]);inst(lampGeo,wl,R);
  const G=[],Rr=[];for(let z=RWZ-24;z<=RWZ+24;z+=3){G.push([-RWL/2-2,.17,z]);Rr.push([RWL/2+2,.17,z]);G.push([RWL/2+2.6,.17,z]);Rr.push([-RWL/2-2.6,.17,z]);}inst(lampGeo,gl,G);inst(lampGeo,rl,Rr);
  // 진입등 (양 끝 바깥)
  alsBuild(RWZ);}
// 활주로 진입등(ALSF-2 비슷하게): 활주로 끝 바깥 900m, 30m마다 높아지는 기둥 + 5등 바렛, 150 · 300 · 450m 가로 막대, 시단 쪽 빨간 옆줄, 섬광등(래빗)이 바깥에서 시단 쪽으로 흐름
function alsBuild(z){const ALSR=window.ALSR||(window.ALSR=[]);const P=[],L=[],Rd=[],barM=M(0x6d7277,.6,.5);
  for(const s of[-1,1]){const x0=s*RWL/2;
    for(let d=30;d<=900;d+=30){const x=x0+s*d,h=.5+d*.011;P.push([x,h/2,z,0,1,h]);for(const dz of[-2,-1,0,1,2])L.push([x,h+.12,z+dz]);
      if(d<=270)for(const sd of[-1,1])for(const dz of[6,7,8])Rd.push([x,h+.12,z+sd*dz]);
      if(d===150||d===300||d===450){const hw=d===300?16:d===150?8:10;box(.25,.18,hw*2,barM,x,h,z);for(let q=-hw;q<=hw+.01;q+=1.6)if(Math.abs(q)>2.6)L.push([x,h+.12,z+q]);}}
    const r=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),wl);r.userData.als={x0,s,z};r.add(haloSpr(0xffffff,11));scene.add(r);ALSR.push(r);}
  inst(new THREE.BoxGeometry(.16,1,.16),barM,P);inst(lampGeo,wl,L);inst(lampGeo,rl,Rd);}
function alsTick(now){const t=(now/500)%1;for(const r of window.ALSR||[]){const a=r.userData.als,d=900-t*870;r.position.set(a.x0+a.s*d,.62+d*.011,a.z);}lightTick(now,t);}
// 밤 빛 번짐 · 경계등 깜빡임 · REIL 섬광 · PAPI(보는 높이에 따라 흰색/빨강: 정상 활공각 3°면 흰2 · 빨강2)
function lightTick(now,t){
  if(!HALOS.done&&ready){HALOS.done=1;const B=new Map(),m4=new THREE.Matrix4(),p=new THREE.Vector3();
    scene.traverse(o=>{if(!o.isInstancedMesh||!LAMPM.has(o.material))return;o.updateMatrixWorld();const A=B.get(o.material)||[];B.set(o.material,A);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.premultiply(o.matrixWorld);p.setFromMatrixPosition(m4);A.push(p.x,p.y+.3,p.z);}});
    B.forEach((A,mt)=>{const [c,s]=LAMPM.get(mt),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));
      const m=new THREE.PointsMaterial({color:c,size:s,map:HTX,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
      m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n\tgl_PointSize=clamp(gl_PointSize,3.0,40.0);');};
      const P=new THREE.Points(g,m);P.frustumCulled=false;P.renderOrder=3;scene.add(P);HALOS.push(P);});}
  const nt=!DAY;for(const P of HALOS)P.visible=nt;
  const w=(now/550|0)%2,k=nt?5:2;wigA.color.copy(wigA.userData.col).multiplyScalar(w?k:.04);wigB.color.copy(wigB.userData.col).multiplyScalar(w?.04:k);
  const f=t<.07||(t>.12&&t<.17);for(const h of REIL)h.visible=f;   // REIL: 래빗이 시단에 닿을 때 두 번 번쩍
  const c=camera.position;for(const q of PAPI){const dx=(q.x-c.x)*-q.s,ang=dx>0?Math.atan2(c.y-.5,dx)*180/PI:-1,wh=ang>q.a;
    q.m.color.setHex(wh?0xffffff:0xff2a1a).multiplyScalar(nt?4:2.5);q.h.material.color.setHex(wh?0xffffff:0xff3020);q.h.visible=nt;}}
// 유도 안내 표지판 (검정 바탕 노란 글씨)
function tsign(txt,x,z,ry){const t=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.fillStyle='#f0c020';g.font='bold 60px sans-serif';g.textAlign='center';g.fillText(txt,w/2,68);});
  const gr=new THREE.Group();gr.position.set(x,0,z);gr.rotation.y=ry;scene.add(gr);box(2.4,.9,.3,M(0x1a1a1a,.6,.2),0,.75,0,gr);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.85),new THREE.MeshBasicMaterial({map:t}));p.position.set(0,.75,.16);gr.add(p);const q=p.clone();q.rotation.y=PI;q.position.z=-.16;gr.add(q);}
HCON.forEach((x,i)=>tsign('A'+(i+1),x+14,134,0));tsign('B1',-1388+20,170,0);tsign('B2',-400,170,0);tsign('B3',400,170,0);tsign('B4',1388-20,170,0);
for(const x of[-1388,-400,400,1388])tsign('13L-31R',x+14,RWZ-RWW/2-46,0);

// 다른 엄체호들: 위치(x,z) · 문 방향(hd)을 자유롭게 — 폭격에 대비해 마을 집처럼 흩어 배치
const shW=(S,lx,lz)=>{const k=S.k||1;lx*=k;lz*=k;return [S.x+lx*S.c+lz*S.s,S.z-lx*S.s+lz*S.c];},shL=(S,x,z)=>{const dx=x-S.x,dz=z-S.z,k=S.k||1;return [(dx*S.c-dz*S.s)/k,(dx*S.s+dz*S.c)/k];};   // k: 축소 엄체호(29~38호)
function shelter(x,z,hd,no,open,cap,k=1){const S={x,z,hd,k,c:Math.cos(hd),s:Math.sin(hd),open,own:false,no,d:open?1:0,dT:open?1:0,lw:CAPW};
  const g=captureInto(()=>{S.leaves=iglooExt(no,true);
    vault(profile(),-HZ,FZ,vaultM,10);const b=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(profile())),concM);b.position.z=-HZ;b.receiveShadow=true;scene.add(b);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(HX*2,HZ+FZ+FT),concMat(26,41));fl.rotation.x=-PI/2;fl.position.set(0,-.004,(FZ+FT-HZ)/2);fl.receiveShadow=true;scene.add(fl);
    line(0,-11,0,FZ+FT,.16,yLineM,.002);
    for(const lx of[-5,5])for(const lz of[-14,-5,4,13]){const y=archY(lx),q=box(.5,.06,2.36,lampM,lx,y-.35,lz);q.rotation.z=-lx/HX*.45;}
    panel(15.5,24.6,0);panel(11.2,18.0,PI);
    if(k===1){const ap=new THREE.Mesh(new THREE.PlaneGeometry(30,26),concMat(30,26));ap.rotation.x=-PI/2;ap.position.set(0,-.011,FZ+FT+13);ap.receiveShadow=true;scene.add(ap);}
    line(0,FZ+FT,0,FZ+FT+26,.3,yLineM,-.008);});
  g.position.set(x,0,z);g.rotation.y=hd;g.scale.setScalar(k);S.g=g;S.leaves.forEach((m,i)=>m.position.x=(i?1:-1)*S.lw*S.d);
  bakeStatic(g,new Set(S.leaves));PAVES.push([x-26*k,x+26*k,z-26*k,z+26*k]);SHELTERS.push(S);return S;}
// 활주로 건너편(북쪽) 엄체호 줄: 같은 엄체호를 180° 돌려 활주로를 보게 배치
function captureInto(fn){const n0=scene.children.length;fn();const g=new THREE.Group();scene.children.slice(n0).forEach(o=>g.add(o));scene.add(g);return g;}
const RWZ2=RWZ+215,NTWZ=RWZ2+98,NLANEZ=NTWZ+50,NZ=NLANEZ+58,NFL=NZ-24;
pave(0,NTWZ,2800,24,asphMat(2800,24),-.02);line(-1400,NTWZ,1400,NTWZ,.3,yLineM,-.008);
// 라스트 찬스(EOR) 구역 4곳 — 활주로 끝마다 하나: 13L 서쪽(LW) · 31R 동쪽(LE)은 평행 유도로와 13L 사이, 13R 서쪽(RW) · 31L 동쪽(RE)은 13R과 남쪽 유도로 사이.
// 칸 8개(한 편대 4기 × 2편대). 좌표는 13L 서쪽 구역(LW) 기준으로 짓고 좌우(x) · 남북(z)을 옮겨 나머지 세 곳을 만든다
const LCX8=[...Array(8)].map((_,i)=>-1345+27.5*i);
function lcZone(id,sx,tw,rw){const k=(rw-tw)/(RWZ-TWZ),Z={id,sx,tw,rw,k,occ:Array(8).fill(null),crew:[],base:0};Z.P=(fx,fz)=>[sx*fx,tw+(fz-TWZ)*k];return Z;}
const LCZONES={LW:lcZone('LW',1,TWZ,RWZ),LE:lcZone('LE',-1,TWZ,RWZ),RW:lcZone('RW',1,NTWZ,RWZ2),RE:lcZone('RE',-1,NTWZ,RWZ2)};
// 칸 고르기: 편대 1번기가 빈 4칸 묶음(0~3 / 4~7)을 고른다. 출발은 서쪽(안쪽) 칸부터, 귀환은 반대로
function lcPickBig(Z){const f=[0,4].find(b=>[0,1,2,3].every(i=>!Z.occ[b+i]));const b=f!=null?f:(Z.base?0:4);Z.base=b;for(let i=0;i<4;i++)Z.occ[b+i]=true;return b+1;}   // 대형기(폭격기): 4칸 묶음 하나를 통째로 쓰고 가운데에 섬
function lcPick(Z,k,rev){if(k===0){const f=[0,4].find(b=>[0,1,2,3].every(i=>!Z.occ[b+i]));Z.base=f!=null?f:(Z.base?0:4);}const s=Z.base+(rev?3-k:k);Z.occ[s]=true;return s;}
for(const Z of Object.values(LCZONES)){const P=Z.P,ln=(a,b,c,d)=>{const p=P(a,b),q=P(c,d);line(p[0],p[1],q[0],q[1],.3,yLineM,-.008);},c=P(-1243,190);
  pave(c[0],c[1],266,56*Math.abs(Z.k),concMat(266,56*Math.abs(Z.k)),-.016);
  ln(-1135,LCZ1,-1340,LCZ1);ln(-1340,LCZ2,-1372,LCZ2);ln(-1120,TWZ+8,-1135,LCZ1);
  const t=canvasTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e8e4d8';g.fillRect(0,26,w,12);});
  for(const x of LCX8){ln(x+18,LCZ1,x,LCZ);ln(x,LCZ,x-24,LCZ2);const a=P(x+18,LCZ1),b=P(x,LCZ);decal(t,b[0],b[1],7,1.6,Math.atan2(b[0]-a[0],b[1]-a[1])+PI/2,-.006);}
  const cb=P(-1370,LCZ1-10);box(6,2.6,2.6,M(0x5d6650,.8,.1),cb[0],1.3,cb[1]);box(6.1,.12,2.7,M(0x3a3f34,.8,.1),cb[0],2.66,cb[1]);extBoxes.push([cb[0]-3,cb[0]+3,cb[1]-1.3,cb[1]+1.3]);}
for(const x of[-1388,-400,400,1388]){pave(x,(RWZ+RWW/2+NTWZ-12)/2,23,NTWZ-12-RWZ-RWW/2,asphMat(23,NTWZ-12-RWZ-RWW/2),-.021);line(x,RWZ+RWW/2,x,RWZ2-RWW/2,.3,yLineM,-.009);line(x,RWZ2+RWW/2,x,NTWZ-12,.3,yLineM,-.009);}
{const L=[];for(let x=-1390;x<=1390;x+=30)L.push([x,.17,NTWZ-12.6],[x,.17,NTWZ+12.6]);inst(new THREE.CylinderGeometry(.09,.12,.35,8),glowN,L);}
// 두 번째 활주로 13R/31L — 대구(K-2)처럼 첫 활주로와 나란히(중심 간격 215m), 양 바깥쪽에 엄체호 단지
{const t=canvasTex(512,256,(g,w,h)=>{asphDraw(g,w,h);g.fillStyle='rgba(15,15,15,.35)';g.fillRect(0,h*.38,w,h*.24);g.fillStyle='#e6e6e2';const e=h*.9/45;g.fillRect(0,4,w,e);g.fillRect(0,h-4-e,w,e);g.fillRect(0,h/2-e/2,w*.6,e);},[RWL/50,1]);
  pave(0,RWZ2,RWL+40,RWW+16,asphMat(RWL,RWW+16),-.025);pave(0,RWZ2,RWL,RWW,M(0xffffff,.85,0,{map:t}),-.018);
  rwEnd('13R',-RWL/2+30,-PI/2,RWZ2);rwEnd('31L',RWL/2-30,PI/2,RWZ2);
  for(const sx of[-1,1])for(const dz of[-7,7])line(sx*(RWL/2-400)-30,RWZ2+dz,sx*(RWL/2-400)+30,RWZ2+dz,9,wLineM,-.006);
  // 두 활주로 사이 잔디 띠 · 활주로 사이 연결 유도로 정지선 · 표지
  const hs=canvasTex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#d2a21c';g.fillRect(0,4,w,5);g.fillRect(0,14,w,5);for(let x=0;x<w;x+=24){g.fillRect(x,28,14,5);g.fillRect(x,38,14,5);}});
  for(const x of[-1388,-400,400,1388]){decal(hs,x,RWZ+RWW/2+40,23,4,PI,-.007);decal(hs,x,RWZ2-RWW/2-40,23,4,0,-.007);decal(hs,x,RWZ2+RWW/2+40,23,4,PI,-.007);
    tsign('13L-31R',x+14,RWZ+RWW/2+41,PI);tsign('13R-31L',x+14,RWZ2-RWW/2-41,0);tsign('13R-31L',x+14,RWZ2+RWW/2+41,PI);}
  const R=[],G=[],Rr=[],A=[],TL=[];
  for(let x=-RWL/2;x<=RWL/2-600;x+=60)R.push([x,.17,RWZ2-RWW/2-1.5],[x,.17,RWZ2+RWW/2+1.5]);
  for(let z=RWZ2-24;z<=RWZ2+24;z+=3){G.push([-RWL/2-2,.17,z],[RWL/2+2.6,.17,z]);Rr.push([RWL/2+2,.17,z],[-RWL/2-2.6,.17,z]);}
  alsBuild(RWZ2);
  for(const x of[-1388,-400,400,1388])for(let z=RWZ+RWW/2+8;z<RWZ2-RWW/2-4;z+=24)TL.push([x-10.6,.17,z],[x+10.6,.17,z]);
  inst(lampGeo,wl,R);inst(lampGeo,gl,G);inst(lampGeo,rl,Rr);inst(lampGeo,bl,TL);}
// ---- 등화 보강(실제 공항처럼): 활주로 중심선등(끝 900m 빨강·흰색 교대 → 마지막 300m 빨강) · 접지구역등(TDZ) · 끝 600m 노란 가장자리등 · PAPI · REIL 섬광
//      유도로 녹색 중심선등 · 활주로 앞은 녹색/노란 교대 · 정지 위치 노란 경계등(좌우 교대로 깜빡)
{const C=[],Cr=[],T=[],Y=[],G=[],GY=[],WA=[],WB=[],WG=[],WR=[],hM=M(0x4c5156,.6,.4);
  for(const rz of[RWZ,RWZ2]){
    for(let x=-RWL/2+15,i=0;x<RWL/2;x+=15,i++){const e=RWL/2-x;(e<300||(e<900&&i%2)?Cr:C).push([x,.035,rz]);}
    for(const s of[-1,1])for(let d=60;d<=900;d+=30)for(const sd of[-1,1])for(const q of[9,10.5,12])T.push([s*(RWL/2-d),.035,rz+sd*q]);
    for(const s of[-1,1])for(const sd of[-1,1])for(let q=RWW/2+4;q<=RWW/2+16;q+=3)(s<0?WG:WR).push([s*(RWL/2+2),.17,rz+sd*q]);   // 시단 날개등(녹색, 활주로 밖으로 뻗음) · 반대편 끝 빨강
    for(let x=-RWL/2;x<=RWL/2;x+=60)if(x>RWL/2-600)Y.push([x,.17,rz-RWW/2-1.5],[x,.17,rz+RWW/2+1.5]);
    for(const s of[-1,1]){const x=s*(RWL/2-300);
      for(let i=0;i<4;i++){const z=rz+s*(RWW/2+16+i*9);   // 착륙 방향 왼쪽(13: 북쪽 · 31: 남쪽)
        box(1.1,.75,.9,hM,x,.42,z);const m=glow(0xffffff,4),l=new THREE.Mesh(new THREE.BoxGeometry(.08,.34,.7),m);l.position.set(x+s*.58,.5,z);scene.add(l);
        const h=haloSpr(0xffffff,5);h.position.set(x+s*.8,.5,z);scene.add(h);PAPI.push({m,h,x,z,s,a:[3.5,3.17,2.83,2.5][i]});}
      for(const sd of[-1,1]){const px=s*(RWL/2+6),pz=rz+sd*(RWW/2+10);box(.5,.7,.5,hM,px,.35,pz);const h=haloSpr(0xeef4ff,16);h.position.set(px,1,pz);scene.add(h);REIL.push(h);}}}
  for(const tz of[TWZ,NTWZ])for(let x=-1390;x<=1390;x+=15)G.push([x,.035,tz]);
  for(const x of[-1388,-400,400,1388]){
    for(let z=TWZ+15,i=0;z<NTWZ-12;z+=15,i++){if([RWZ,RWZ2].some(rz=>Math.abs(z-rz)<RWW/2+2))continue;const near=[RWZ,RWZ2].some(rz=>Math.abs(z-rz)<RWW/2+45);(near&&i%2?GY:G).push([x,.035,z]);}
    for(const hz of[RWZ-RWW/2-45,RWZ+RWW/2+40,RWZ2-RWW/2-40,RWZ2+RWW/2+40])for(const sd of[-1,1]){const px=x+sd*13.5;box(.25,.6,.25,hM,px,.3,hz);WA.push([px-.32,.72,hz]);WB.push([px+.32,.72,hz]);}}
  const sg=new THREE.SphereGeometry(.17,10,8);
  inst(flushGeo,wl,C);inst(flushGeo,rl,Cr);inst(flushGeo,wl,T);inst(lampGeo,yl,Y);inst(flushGeo,gl,G);inst(flushGeo,yl,GY);inst(sg,wigA,WA);inst(sg,wigB,WB);inst(lampGeo,gl,WG);inst(lampGeo,rl,WR);}
// ---- 엄체호 분산 단지: 유도선(LANEZ)에서 갈라져 들어갔다 나오는 한 방향 고리 유도로 2개, 엄체호마다 짧은 진입로
const LOOPS={W:[[-200,58],[-200,-30],[-250,-140],[-370,-205],[-510,-185],[-585,-80],[-585,58]],E:[[300,58],[300,-30],[255,-135],[150,-195],[60,-150],[60,58]]};
const HAS_DEF=[['01','W',-262.0,-4.0,1.745,false],['02','W',-158.6,-84.0,-1.389,true],['03','W',-298.4,-91.8,2.137,false],['04','W',-262.0,-214.7,-0.287,false],['05','W',-386.1,-143.2,2.471,true],['06','W',-428.0,-259.3,0.247,false],['08','W',-484.4,-124.0,-2.79,false],['09','W',-586.9,-180.6,0.811,true],['10','W',-525.4,-56.8,-2.017,false],["11","W",-645.0,-30.8,1.361,false],["28","W",-526.0,20.0,-1.5708,false],['12','E',238.0,10.0,1.745,false],['13','E',338.6,-92.2,-1.375,true],['14','E',198.9,-108.5,2.15,false],['15','E',230.3,-218.2,-0.38,false],['16','E',116.2,-247.4,0.289,true],['17','E',109.9,-103.4,-2.469,false],['18','E',-2.0,-103.8,1.431,true],['19','E',122.0,-28.8,-1.396,false]];
const vecLen=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function projRoad(Rd,p){let best=null;for(let i=0;i<Rd.length-1;i++){const a=Rd[i],b=Rd[i+1],L=vecLen(a,b),t=Math.max(.08,Math.min(.92,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L/L)),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],d=vecLen(q,p);if(!best||d<best.d)best={i,q,d};}return best;}
for(const k in LOOPS){const Rd=LOOPS[k];for(let i=0;i<Rd.length-1;i++){const [a,b]=[Rd[i],Rd[i+1]];line(a[0],a[1],b[0],b[1],18,asphMat(18,vecLen(a,b)),-.02);line(a[0],a[1],b[0],b[1],.3,yLineM,-.009);}
  for(let i=1;i<Rd.length-1;i++){const c=new THREE.Mesh(new THREE.CircleGeometry(9,24),asphMat(18,18));c.rotation.x=-PI/2;c.position.set(Rd[i][0],-.021,Rd[i][1]);scene.add(c);}
  const tl=[];for(let i=0;i<Rd.length-1;i++){const a=Rd[i],b=Rd[i+1],L=vecLen(a,b),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;for(let d=12;d<L-6;d+=30)for(const sd of[-1,1])tl.push([a[0]+(b[0]-a[0])*d/L+nx*9.6*sd,.17,a[1]+(b[1]-a[1])*d/L+nz*9.6*sd]);}inst(lampGeo,bl,tl);}
const HAS=HAS_DEF.map(([no,lp,x,z,hd,open])=>{const S=shelter(x,z,hd,no,open);S.loop=lp;const A=shW(S,0,FZ+FT+26),J=projRoad(LOOPS[lp],A);S.A=A;S.J=J;
  line(A[0],A[1],J.q[0],J.q[1],16,asphMat(16,vecLen(A,J.q)+4),-.019);line(A[0],A[1],J.q[0],J.q[1],.3,yLineM,-.01);const c=new THREE.Mesh(new THREE.CircleGeometry(8,20),asphMat(16,16));c.rotation.x=-PI/2;c.position.set(A[0],-.0195,A[1]);scene.add(c);return S;});
// 제3 엄체호 단지(서쪽, 20~27호): 이글루형 엄체호 8동, 문은 남쪽(평행 유도로). 한 동씩 걸러 7m 뒤로 물려(지그재그) 배치 —
// 아치형 미닫이 문짝이 옆으로 열릴 때 이웃 엄체호 문짝과 앞뒤 높이가 달라 서로 겹치지 않고 지나감 → 간격을 60m에서 45m로 줄인 공간 절약형 배치
pave(-1130,103,390,70,concMat(390,70),-.0165);
const WHAS=["20","21","22","23","24","25","26","27"].map((no,i)=>{const x=-1290+45*i,z=i%2?39:46,S=shelter(x,z,0,no,false,true);S.loop=null;S.A=[x,104];line(x,z+42,x,TWZ-12,.3,yLineM,-.009);return S;});
function whDep(S){return (o={})=>depNorth([[S.x,S.z,2],[S.x,S.z+FZ+FT+3,4],[S.x,104,6],[S.x,TWZ-14,7],[S.x+14,TWZ,9],[-1373,TWZ,15]],{...o,iDoor:2});}
function whTail(S){return polyV([[400,TWZ+12,8],[386,TWZ,7],[S.x+16,TWZ,11],[S.x,TWZ-14,6],[S.x,104,5],...hasTurn(S).slice(1)],8).slice(1);}
bldg(-1358,36,44,18,3,0,'제103전투비행대대 본부',0xd4ccbc);
bldg(-80,22,70,22,3,0,'제102전투비행대대 본부 · 작전동',0xd6cfbf);
// 새 건물: 제2 엄체호 단지 남쪽 · 서쪽 F-16 주기장 북쪽 2동 · 제1 엄체호 단지 남쪽
bldg(146,44,62,28,3,0,'제110전투비행대대 본부',0xd6cfbf);
bldg(-839,56,92,41,3,0,'미 해군 VFA-154 분견대 본부 (F/A-18)',0xd4ccbc);
bldg(-697,56,100,41,2,0,'제38항공정비대대 정비동',0xcfc8b8);
// 콘크리트로 메운 잔디: 유류 트럭 주차장 남쪽 띠 · C-5 계류장과 유도로 사이 · 제102전투비행대대 본부와 관제탑 둘레
pave(1029,59,136,10,concMat(136,10),-.0335);pave(1029,132.5,136,13,concMat(136,13),-.0335);
pave(-107,66,180,20,concMat(180,20),-.0335);pave(500,773,710,18,concMat(710,18),-.0335);
bldg(378.5,601.5,52,28,2,0,'남쪽 비행대대 본부 (F-16 · F-35)',0xd4ccbc);bldg(586,607,55,38,2,0,'남쪽 격납고 정비동',0xcfc8b8);pave(-71,35,108,46,concMat(108,46),-.0335);
bldg(-397,28,62,28,3,0,'제111전투비행대대 본부',0xd6cfbf);
// 북쪽 수송기 계류장 · F-35 차양 주변의 잔디 틈을 콘크리트로 메움 (기존 포장 아래 깔림)
for(const [x0,x1,z0,z1] of[[295,700,30,150],[660,975,-15,150],[1095,1140,60,150]])pave((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,concMat(x1-x0,z1-z0),-.034);

{const sl=new THREE.PointLight(0xffeed6,.9,40,1.6);const S=HAS.find(q=>q.no==='02');const q=shW(S,0,2);sl.position.set(q[0],7.5,q[1]);scene.add(sl);}
{const sl=new THREE.PointLight(0xffeed6,.8,40,1.6);const S=HAS.find(q=>q.no==='13');const q=shW(S,0,2);sl.position.set(q[0],7.5,q[1]);scene.add(sl);}
// ---- 폭격기 대대 (활주로 남쪽): 야외 주기장(B-52 1 · B-1B 3) + B-2 전용 대형 격납고 2동 + 뒤쪽 출발 유도로
const BZ=640,BREAR=705;
pave(-685,(NTWZ+12+BREAR-11)/2,430,BREAR-11-NTWZ-12,concMat(430,BREAR-11-NTWZ-12),-.015);
for(const x of[-1100,-1010,-920,-820,-730,-655,-580,-505])line(x,NTWZ+12,x,BREAR-11,.3,yLineM,-.01);
// 서쪽 확장: B-52 3대 추가 주기 + 뒤쪽 출발 유도로 연장 · 남쪽 알러트와 폭격기 주기장 사이 정비동

bldg(-1212,724,46,22,2,PI,'항공기 종합정비동',0xd2cbbb);
const BH=[];
function b2Hangar(x,z){const W=76,D=36,Hh=10.5,Rf=3.2,G=new THREE.Group();G.position.set(x,0,z);scene.add(G);const H={x,z,W,D,d:0,dT:0,leaves:[]};
  const metT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8a8f8a';g.fillRect(0,0,w,h);for(let i=0;i<w;i+=16){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(i,0,3,h);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(i+3,0,2,h);}stain(g,w,h,8,'rgba(70,64,55,A)',.18);},[W/8,2]);
  const wM=M(0xffffff,.7,.35,{map:metT}),rM=M(0x6d7268,.7,.3),fM=M(0x40464c,.5,.5);
  for(const sx of[-1,1]){const w=box(1,Hh,D,wM,sx*(W/2),Hh/2,0,G);w.castShadow=w.receiveShadow=true;extBoxes.push([x+sx*W/2-.6,x+sx*W/2+.6,z-D/2,z+D/2]);}
  const rp=[];for(let i=0;i<=24;i++){const a=PI-PI*i/24;rp.push([W/2*Math.cos(a)*1.01,Hh+Rf*Math.sin(a)]);}rp.push([W/2+.5,Hh],[-W/2-.5,Hh]);
  const roof=vault(rp.slice(0,25),-D/2-.6,D/2+.6,M(0xffffff,.75,.3,{map:metT,side:THREE.DoubleSide,vertexColors:true}),4);G.add(roof);
  for(const sz of[-1,1]){const hd=new THREE.Mesh(new THREE.ShapeGeometry(shapeOf([[-W/2,Hh],...rp.slice(0,25),[W/2,Hh]])),wM);hd.position.z=sz*D/2;G.add(hd);
    box(W+30,1.1,1.4,fM,0,Hh-.4,sz*(D/2+.8),G);for(const px of[-1,1])box(1.2,Hh,1.6,fM,px*(W/2+15),Hh/2,sz*(D/2+.8),G);
    for(let k=0;k<4;k++){const lf=box(W/4+.4,Hh-1.1,.5,wM,0,(Hh-1.1)/2,sz*(D/2+.4+(k%2)*.6),G);lf.castShadow=true;lf.userData.k=k;lf.userData.sz=sz;H.leaves.push(lf);}}
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),concMat(W,D));fl.rotation.x=-PI/2;fl.position.y=-.012;G.add(fl);PAVES.push([x-W/2,x+W/2,z-D/2,z+D/2]);
  for(const lx of[-24,-8,8,24])for(const lz of[-9,9]){const l=box(1.6,.12,.6,lampM,lx,Hh-.2,lz,G);}const pl=new THREE.PointLight(0xffeed6,.8,60,1.5);pl.position.set(0,Hh-1,0);G.add(pl);
  const t=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#22313f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('B-2 SPIRIT 격납고',w/2,82);});
  for(const sz of[-1,1]){const sg=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:t}));sg.position.set(0,Hh+1.8,sz*(D/2+.62));if(sz<0)sg.rotation.y=PI;G.add(sg);}
  for(const sz of[-1,1]){const ap=new THREE.Mesh(new THREE.PlaneGeometry(W,40),concMat(W,40));ap.rotation.x=-PI/2;ap.position.set(0,-.013,sz*(D/2+20));G.add(ap);}
  shadows(G);H.setLeaves=()=>H.leaves.forEach(lf=>{const k=lf.userData.k,base=-W*3/8+k*W/4,dir=base<0?-1:1;lf.position.x=base+dir*H.d*(W/2+16-Math.abs(base)+(k%2?0:-1.2));});H.setLeaves();BH.push(H);return H;}
const B2H=[b2Hangar(-390,BZ),b2Hangar(-260,BZ)];
{const W=3000,D=768-(NTWZ+12),sl=new THREE.Mesh(new THREE.PlaneGeometry(W,D),concMat(W,D));sl.rotation.x=-PI/2;sl.position.set(0,-.035,(768+NTWZ+12)/2);sl.receiveShadow=true;scene.add(sl);PAVES.push([-W/2,W/2,NTWZ+12,768]);}
// 폭격기 대대: 대대 본부 + 생활관 2동 (3층) · 주차장 · 국기 게양대
function bldg(x,z,w,d,fl,ry,name,col=0xd9d2c3){const G=new THREE.Group();G.position.set(x,0,z);G.rotation.y=ry;scene.add(G);const H=fl*3.4+.6;
  const wt=canvasTex(512,256,(g,W,Hh)=>{g.fillStyle='#'+col.toString(16).padStart(6,'0');g.fillRect(0,0,W,Hh);const nx=8,ny=4;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const px=i*W/nx+10,py=j*Hh/ny+12,ww=W/nx-20,hh=Hh/ny-26;g.fillStyle='#3d4a55';g.fillRect(px,py,ww,hh);g.fillStyle='rgba(180,205,225,.35)';g.fillRect(px+2,py+2,ww/2-3,hh-4);g.fillStyle='#bdb5a5';g.fillRect(px-3,py+hh,ww+6,5);}stain(g,W,Hh,10,'rgba(90,85,75,A)',.12);},[w/26,fl/4]);
  const wm=M(0xffffff,.85,.05,{map:wt}),rm=M(0x8d8a84,.9,0),tm=M(0x6b6458,.8,.1);
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),[wm,wm,rm,rm,wm,wm]);b.position.y=H/2;b.castShadow=b.receiveShadow=true;G.add(b);
  box(w+.6,.8,d+.6,tm,0,H+.2,0,G);box(w-1,1.4,d-1,rm,0,H+.5,0,G).visible=false;
  box(8,.35,4,tm,0,3.3,d/2+2,G);for(const sx of[-3.6,3.6])box(.35,3.3,.35,steelM,sx,1.65,d/2+3.8,G);box(4,2.6,.15,M(0x23303a,.2,.6),0,1.3,d/2+.08,G);
  const t=canvasTex(512,96,(g,W,Hh)=>{g.fillStyle='#16324f';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText(name,W/2,64);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.6,16),2.6),new THREE.MeshBasicMaterial({map:t}));sg.position.set(0,H-1.2,d/2+.05);G.add(sg);
  const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-w/2-.3,x+w/2+.3,z-d/2-.3,z+d/2+.3]:[x-d/2-.3,x+d/2+.3,z-w/2-.3,z+w/2+.3]);return G;}
const BNZ=750;bldg(-820,BNZ,46,16,3,PI,'제8폭격비행대대 본부',0xd6cfbf);bldg(-700,BNZ,54,14,4,PI,'대대 생활관 1동 (병사)',0xcfc6b2);bldg(-580,BNZ,54,14,4,PI,'대대 생활관 2동 (간부 숙소)',0xcfc6b2);
{for(let i=0;i<10;i++)line(-508+i*6,BNZ-6,-508+i*6,BNZ+6,.15,wLineM,-.01);const cars=[0x2b2f36,0xd8d8d8,0x7a1d1d,0x23324a,0x8a8a8a];for(let i=0;i<7;i++){const g=new THREE.Group();g.position.set(-505+i*6*(1+(i%3===1)),0,BNZ);scene.add(g);box(1.8,.9,4.4,M(cars[i%5],.35,.5),0,.75,0,g);box(1.6,.7,2.2,M(0x1b232b,.1,.8),0,1.45,-.2,g);shadows(g);}
  const fp=cyl(.12,.16,14,steelM,8);fp.position.set(-852,7,BNZ-11);scene.add(fp);const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,2.4),new THREE.MeshStandardMaterial({map:canvasTex(256,170,(g,W,Hh)=>{g.fillStyle='#fff';g.fillRect(0,0,W,Hh);g.save();g.translate(W/2,Hh/2);g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,42,PI,0);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,42,0,PI);g.fill();g.restore();g.fillStyle='#111';for(const [ax,ay] of[[40,35],[W-40,35],[40,Hh-35],[W-40,Hh-35]])g.fillRect(ax-14,ay-12,28,24);}),side:THREE.DoubleSide}));fl.position.set(-850.1,12.6,BNZ-11);fl.rotation.y=PI/2;scene.add(fl);}
// B-2 격납고 문 제어반 (앞 · 뒤)
const BH_PANELS=B2H.flatMap(H=>[-1,1].map(sz=>{const px=H.x+H.W/2+3,pz=H.z+sz*(H.D/2+2.2);const pn=box(.8,1.3,.4,M(0xe3b21f,.6,.2),px,1.25,pz);box(.5,.3,.05,M(0x2a7a2a,.4,.3),px,1.5,pz+sz*.22);box(.2,1,.2,steelM,px,.5,pz);
  return {kind:'bhdoor',H,pos:new THREE.Vector3(px,1.45,pz)};}));


// 건물: 관제탑 · 작전동 · 정비고 · 소방대
const winTex=(cols,rows,lit)=>canvasTex(512,256,(g,w,h)=>{g.fillStyle='#b9b4a8';g.fillRect(0,0,w,h);speck(g,w,h,3000,.15);const cw=w/cols,rh=h/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){g.fillStyle=Math.random()<lit?'#ffd99a':'#24303c';g.fillRect(c*cw+cw*.18,r*rh+rh*.25,cw*.64,rh*.45);}});
const bldM=(cols,rows,lit,rx=1)=>M(0xffffff,.85,.05,{map:winTex(cols,rows,lit),emissive:0xffffff,emissiveMap:winTex(cols,rows,lit),emissiveIntensity:0});
const litMats=[];
function building(x,z,w,h,d,cols,rows,ry=0){const top=M(0x8f8a80,.9,0);const mA=bldM(cols,rows,.35),mB=bldM(Math.max(2,cols*d/w|0),rows,.3);litMats.push(mA,mB);
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),[mB,mB,top,top,mA,mA]);m.position.set(x,h/2,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;scene.add(m);
  extBoxes.push(ry?[x-d/2,x+d/2,z-w/2,z+w/2]:[x-w/2,x+w/2,z-d/2,z+d/2]);return m;}
// 관제탑
const TWR={x:-62,z:56};   // 관제탑: 제102전투비행대대 본부 바로 앞(남쪽) — 옛 자리(정비고 동쪽)엔 소방대 · 공병대대
{const x=TWR.x,z=TWR.z;building(x,z,22,7,16,10,2);
  box(6.5,24,6.5,M(0xa7a399,.85,0),x,19,z).castShadow=true;for(let y=10;y<30;y+=3.2)box(6.6,.25,6.6,M(0x8d8a82,.85,0),x,y,z);
  const cab=new THREE.Mesh(new THREE.CylinderGeometry(5.6,4.8,4.2,8,1,true),M(0x1d2a35,.08,.9,{emissive:0x9fc6e8,emissiveIntensity:0,transparent:true,opacity:.9,side:THREE.DoubleSide}));cab.position.set(x,33.1,z);scene.add(cab);litMats.push(cab.material);window.towerCab=cab;

  box(9,.5,9,M(0x3d4045,.8,0),x,30.8,z);const roof=cyl(6.2,6.2,.6,M(0x555a5f,.6,.4),8);roof.position.set(x,35.5,z);scene.add(roof);
  for(const a of[0,1,2])box(.12,4+a*1.5,.12,steelM,x-2+a*2,37.8+a*.7,z+1);
  const tl=canvasTex(512,96,(g,w,h)=>{g.fillStyle='#e9e5dc';g.fillRect(0,0,w,h);g.fillStyle='#22313f';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText('관제탑 CONTROL TOWER',w/2,66);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(10,1.9),new THREE.MeshStandardMaterial({map:tl,roughness:.6}));s.position.set(x,5.2,z+8.02);scene.add(s);
  window.towerBeacon=new THREE.Group();towerBeacon.position.set(x,37,z);scene.add(towerBeacon);
  const bG=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),glow(0x37ff6a,6)),bW=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),glow(0xffffff,6));bG.position.x=.5;bW.position.x=-.5;towerBeacon.add(bG,bW);}
building(640,20,48,9,18,16,3);building(760,22,26,8,16,8,2);building(860,-30,60,10,20,20,3);
// 정비고 (제11정비대대 항공기 종합정비고): 철골 문형 프레임 + 골강판 벽 · 낮은 박공지붕(채광 띠) · 8짝 대형 미닫이 문(양쪽으로 겹쳐 열림) · 동쪽 2층 정비 지원동
// 안쪽: 에폭시 바닥 · 유도선 · 천장 크레인 · 고천장 조명 · 정비 작업대 · 공구함 · 엔진 거치대 / 앞마당은 큰 주기장 · 동쪽 순환 유도로 · 소방대 앞 콘크리트로 이어짐
{const x=432,z=-34,w=112,d=68,H=16,rid=3.6,zf=z+d/2,zb=z-d/2,x0=x-w/2,x1=x+w/2;
  const corr=(base,hl)=>canvasTex(256,256,(g,W,Hh)=>{g.fillStyle=base;g.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=8){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(i,0,2,Hh);g.fillStyle=hl;g.fillRect(i+2,0,2,Hh);}stain(g,W,Hh,8,'rgba(70,72,70,A)',.12);speck(g,W,Hh,1200,.06);},[w/6,H/6]);
  const wallM=M(0xffffff,.55,.45,{map:corr('#aeb6bc','rgba(255,255,255,.12)'),side:THREE.DoubleSide}),stl=M(0x5a6670,.45,.7),stlY=M(0xd9a81c,.5,.3),roofM=M(0x6d757c,.5,.55,{side:THREE.DoubleSide}),
    doorM=M(0xffffff,.5,.5,{map:canvasTex(256,256,(g,W,Hh)=>{g.fillStyle='#9aa5ad';g.fillRect(0,0,W,Hh);for(let i=0;i<W;i+=16){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(i,0,3,Hh);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(i+3,0,3,Hh);}
      g.fillStyle='#24323d';g.fillRect(0,Hh*.16,W,Hh*.1);g.fillStyle='rgba(150,190,215,.35)';for(let i=4;i<W;i+=32)g.fillRect(i,Hh*.17,24,Hh*.08);
      for(let i=-Hh;i<W;i+=28){g.fillStyle='#e0b020';g.beginPath();g.moveTo(i,Hh);g.lineTo(i+14,Hh);g.lineTo(i+34,Hh-20);g.lineTo(i+20,Hh-20);g.fill();}stain(g,W,Hh,6,'rgba(60,58,52,A)',.15);},[1,1])});
  // 벽 (뒤 · 양옆) + 기둥(바깥 H형강) + 박공 삼각벽
  box(w,H,.5,wallM,x,H/2,zb);for(const sx of[-1,1]){box(.5,H,d,wallM,x+sx*w/2,H/2,z);
    const tri=new THREE.Shape([new THREE.Vector2(zb,H),new THREE.Vector2(zf,H),new THREE.Vector2(z,H+rid)]);const tg=new THREE.ShapeGeometry(tri);const tm=new THREE.Mesh(tg,wallM);tm.rotation.y=-PI/2;tm.position.x=x+sx*w/2;scene.add(tm);}
  for(let i=0;i<=8;i++){const px=x0+w*i/8;box(.8,H+.4,.8,stl,px,(H+.4)/2,zb-.6);}for(let i=0;i<=6;i++){const pz=zb+d*i/6;for(const sx of[-1,1])box(.8,H+.4,.8,stl,x+sx*(w/2+.6),(H+.4)/2,pz);}
  // 고창(채광창) 띠 — 옆벽 위쪽
  const clr=M(0x22303a,.1,.85,{emissive:0xffe6b8,emissiveIntensity:0});litMats.push(clr);for(const sx of[-1,1])box(.2,1.6,d-6,clr,x+sx*(w/2+.28),H-2.2,z);box(w-6,1.6,.2,clr,x,H-2.2,zb-.28);
  // 박공지붕 (용마루가 앞뒤 가운데) + 채광 띠 + 처마 홈통 + 지붕 위 환기구
  for(const sz of[-1,1]){const L=Math.hypot(d/2,rid),r=box(w+1.6,.35,L+1.2,roofM,x,H+rid/2,z+sz*d/4);r.rotation.x=sz*Math.atan2(rid,d/2);r.castShadow=true;
    for(let i=1;i<8;i++){const s=box(2.2,.05,L-4,M(0xdfe8ee,.2,.1,{transparent:true,opacity:.75}),x0+w*i/8,H+rid/2+.2,z+sz*d/4);s.rotation.x=r.rotation.x;}
    box(w+1.8,.45,.45,stl,x,H-.1,z+sz*(d/2+.6));}
  box(w+1.8,.6,.6,stl,x,H+rid+.1,z);for(let i=0;i<4;i++){const vx=x0+14+i*28;box(3,1.6,3,M(0x8a9298,.5,.5),vx,H+rid+.6,z);box(3.4,.3,3.4,stl,vx,H+rid+1.5,z);}
  // 문틀 위 대형 문보(헤더) + 간판 + 투광등
  box(w+.6,3.2,1.6,stl,x,H-1.4,zf+.2);box(w+.6,.25,1.8,stlY,x,H-3.1,zf+.25);
  const tx=canvasTex(1024,128,(g,W,Hh)=>{g.fillStyle='#16324f';g.fillRect(0,0,W,Hh);g.fillStyle='#f2c230';g.fillRect(0,Hh-10,W,10);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText('제11정비대대 · 항공기 종합정비고  HANGAR 1',W/2,82);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(40,5),new THREE.MeshBasicMaterial({map:tx}));sg.position.set(x,H-1.4,zf+1.02);scene.add(sg);
  for(let i=0;i<5;i++){const fx=x0+12+i*22;box(1.4,.5,.9,M(0x2a2f33,.5,.5),fx,H-3.6,zf+1.2);box(1.2,.1,.6,lampM,fx,H-3.88,zf+1.3);}
  // 8짝 미닫이 문: 양쪽에 4짝씩 두 줄 레일로 겹쳐 열려 가운데 54m 열림
  const lw=(w-4)/8,dh=H-3.2;for(const sx of[-1,1])for(let k=0;k<4;k++){const tr=k%2,cx=x+sx*(w/2-2-lw/2-(k>>1)*lw),cz=zf+.5+tr*1.1;const lf=box(lw-.1,dh,.5,doorM,cx,dh/2,cz);lf.castShadow=true;box(lw-.1,.3,.6,stlY,cx,.15,cz);}
  for(const sx of[-1,1])extBoxes.push(sx<0?[x0,x0+2+lw*2,zf-.2,zf+2.2]:[x1-2-lw*2,x1,zf-.2,zf+2.2]);
  box(w,.12,.25,stl,x,.06,zf+.5);box(w,.12,.25,stl,x,.06,zf+1.6);
  // 안: 에폭시 바닥 · 유도선 · 천장 크레인 · 조명 · 작업대 · 공구함 · 엔진 거치대
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(w-1,d-1),M(0x8d9499,.35,.1));fl.rotation.x=-PI/2;fl.position.set(x,.03,z);fl.receiveShadow=true;scene.add(fl);
  line(x,zb+6,x,zf,.3,yLineM,.04);line(x-18,z-6,x+18,z-6,.25,yLineM,.04);for(const sx of[-1,1])line(x+sx*30,zb+4,x+sx*30,zf-3,.2,wLineM,.04);
  for(const cz of[zb+10,zb+30,zb+50]){box(w-2,.9,.9,stlY,x,H-2.6,cz);}const hb=box(2,1.4,3.2,stlY,x-10,H-3.6,zb+30);box(.12,6,.12,steelM,x-10,H-7.2,zb+30);box(.9,.6,.9,M(0x2b2f33,.6,.4),x-10,H-10.4,zb+30);
  const LL=[];for(let i=0;i<6;i++)for(let j=0;j<4;j++)LL.push([x0+10+i*18.4,H-1.2,zb+8+j*15]);inst(new THREE.BoxGeometry(2.4,.25,.8),lampM,LL);
  const il=new THREE.PointLight(0xfff0d8,.9,70,1.4);il.position.set(x,H-3,z);scene.add(il);
  const red=M(0xb0281e,.45,.35),gry=M(0x6e767c,.5,.6);
  for(let i=0;i<6;i++){const tx2=x0+6+i*2.2;box(1.6,1.1,.8,red,tx2,.55,zb+1.2);box(1.6,.06,.8,M(0x333,.5,.5),tx2,1.12,zb+1.2);}
  for(const [sx2,sz2] of[[-1,-8],[1,-8],[-1,10],[1,10]]){const px=x+sx2*14,pz=z+sz2;for(const a of[-1,1])for(const b of[-1,1])box(.12,3.2,.12,stlY,px+a*1.4,1.6,pz+b*2.4);box(3,.12,5,stlY,px,3.2,pz);for(const a of[-1,1])box(.06,1.1,5,stlY,px+a*1.45,3.75,pz);}
  {const e=cyl(1.1,.9,4.6,gry,20);e.rotation.x=PI/2;e.position.set(x+34,1.7,zb+14);scene.add(e);const ef=new THREE.Mesh(new THREE.CircleGeometry(1.05,20),M(0x1b1e22,.5,.6));ef.position.set(x+34,1.7,zb+16.32);scene.add(ef);
    box(2.6,.3,4.4,stlY,x+34,.5,zb+14);for(const a of[-1,1])box(.2,.9,.2,stlY,x+34+a*1,.95,zb+14);for(const a of[-1,1])for(const b of[-1,1])box(.3,.3,.3,M(0x111,.8,0),x+34+a*1.1,.15,zb+14+b*1.9);}
  // 동쪽 2층 정비 지원동 (부품 창고 · 사무실)
  building(x1+6.5,z+2,12,8,56,4,2);
  extBoxes.push([x0-.4,x1+.4,zb-1,zb+.4],[x0-.4,x0+.4,zb,zf],[x1-.4,x1+.4,zb,zf]);
  // 앞마당 · 이어지는 길: 남쪽 주기장 · 서쪽 순환 유도로(엄체호 단지) · 동쪽 소방대 앞 콘크리트
  pave(x,26,126,52,concMat(126,52),-.0157);pave(x,58,126,12,concMat(126,12),-.0158);pave(337,24,64,16,concMat(64,16),-.0159);
  line(x,0,x,62,.3,yLineM,-.008);line(305,24,x-6,24,.3,yLineM,-.008);for(const sx of[-1,1])line(x+sx*40,4,x+sx*40,50,.2,wLineM,-.008);}
// 비행대기선 차양(선쉐이드) 3칸
// 차양 주기장(선쉐이드): 칸마다 독립된 캔틸레버 지붕 — 뒤쪽 H형강 기둥 + 테이퍼 보 + 경사 버팀대 + 골강판 지붕(뒤로 물매) + 앞 처마(칸 번호 · 파란 띠) + 빗물받이 + 천장 조명
function sunshade(x0,x1,n,tag,first,title){const bw=(x1-x0)/n,zb=79,zf=112,D=zf-zb+3,zc=(zb+zf)/2+1.5,H=9.2,sl=-.035;
  const ribT=canvasTex(256,64,(g,w,h)=>{for(let x=0;x<w;x+=16){const gr=g.createLinearGradient(x,0,x+16,0);gr.addColorStop(0,'#8f9496');gr.addColorStop(.45,'#dfe3e4');gr.addColorStop(1,'#8f9496');g.fillStyle=gr;g.fillRect(x,0,16,h);}stain(g,w,h,4,'rgba(80,70,50,A)',.12);},[bw/4,1]);
  const deckM=M(0xffffff,.42,.62,{map:ribT}),under=M(0xa4a9ad,.7,.4),stl=M(0x46505a,.42,.72),fas=M(0x262d33,.55,.45),strip=M(0x2456a8,.45,.3),hz=M(0xe3b21f,.6,.2);
  for(let i=0;i<=n;i++){const x=x0+bw*i;
    box(.32,H+.9,1.0,stl,x,(H+.9)/2,zb);for(const dz of[-.45,.45])box(.9,H+.9,.1,stl,x,(H+.9)/2,zb+dz);box(1.7,.45,1.7,hz,x,.22,zb);
    const bm=box(.55,1.5,D,stl,x,H+.2,zc);bm.rotation.x=sl;const st=box(.26,.26,15,stl,x,H-1.6,zb+7);st.rotation.x=-.34;const bk=box(.22,.22,9,stl,x,H-2,zb-3.4);bk.rotation.x=.62;
    extBoxes.push([x-.6,x+.6,zb-.6,zb+.6]);}
  const LL=[];
  for(let i=0;i<n;i++){const cx=x0+bw*(i+.5),w=bw-.25;
    const r=box(w,.16,D,deckM,cx,H+1.05,zc);r.rotation.x=sl;r.castShadow=r.receiveShadow=true;const u=box(w,.04,D-.4,under,cx,H+.95,zc);u.rotation.x=sl;
    box(w,1.35,.3,fas,cx,H+.62+(D/2)*.035,zf+3);box(w,.24,.32,strip,cx,H+.05+(D/2)*.035,zf+3);box(w,.45,.7,stl,cx,H+.55-(D/2)*.035,zb-1.6);
    const t=canvasTex(256,96,(g,W,Hh)=>{g.fillStyle='#262d33';g.fillRect(0,0,W,Hh);g.fillStyle='#ffd23a';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText(`${tag} ${String(first+i).padStart(2,'0')}`,W/2,68);});
    const s=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.15),new THREE.MeshBasicMaterial({map:t}));s.position.set(cx,H+.66+(D/2)*.035,zf+3.17);scene.add(s);
    for(const dz of[-14,0,14])for(const dx of[-bw/4,bw/4])LL.push([cx+dx,H+.88+(zc+dz-zc)*.035,zc+dz]);
    line(cx-3.5,111,cx+3.5,111,.35,wLineM,-.006);}
  inst(new THREE.BoxGeometry(1.5,.1,.55),lampM,LL);
  const t=canvasTex(1024,112,(g,W,Hh)=>{g.fillStyle='#16283a';g.fillRect(0,0,W,Hh);g.fillStyle='#fff';g.font='bold 60px sans-serif';g.textAlign='center';g.fillText(title,W/2,78);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(x1-x0-6,26),2.85),new THREE.MeshBasicMaterial({map:t}));sg.position.set((x0+x1)/2,H+3.1+(D/2)*.035,zf+2.6);scene.add(sg);
  for(const sx of[-1,1])box(.3,2.4,.3,stl,(x0+x1)/2+sx*Math.min(x1-x0-6,26)/2.2,H+1.9+(D/2)*.035,zf+2.5);}
sunshade(102.5,252.5,6,'F-35',1,'F-35 라이트닝 차양 주기장 A');sunshade(325,455,5,'F-35',7,'F-35 라이트닝 차양 주기장 B');
// F-22 랩터 차양 주기장 (제1 엄체호 단지 아래 빈 주기장): 뒤쪽 기둥 캔틸레버 + 칸마다 둥근 볼트 지붕 + 앞 처마 LED 띠 + 칸 번호 · 대형 간판
function sunshadeR(x0,x1,n,first,title){const bw=(x1-x0)/n,zb=75,zf=113,D=zf-zb,H=10.5,zc=(zb+zf)/2,rise=1.9,stl=M(0x3a434c,.38,.78),fas=M(0x1b2229,.5,.5),gd=M(0xe3b21f,.6,.2);
  const deckT=canvasTex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#98a0a6');gr.addColorStop(.5,'#eef1f3');gr.addColorStop(1,'#98a0a6');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(60,70,80,.22)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,2);},[1,4]);
  const deckM=M(0xffffff,.4,.55,{map:deckT,side:THREE.DoubleSide}),ledM=new THREE.MeshBasicMaterial({color:0x6cc8ff});
  for(let i=0;i<=n;i++){const x=x0+bw*i;
    box(.7,H,.7,stl,x,H/2,zb);box(1.1,.5,1.1,stl,x,.25,zb);box(2.2,.35,2.2,gd,x,.18,zb);                 // 기둥 · 베이스 · 노란 보호대
    box(.45,1.3,D+2,stl,x,H+.4,zc+1);                                                                    // 캔틸레버 주보
    const st=box(.3,.3,Math.hypot(18,5.5),stl,x,H-2.75,zb+9);st.rotation.x=-Math.atan2(5.5,18);             // 경사 버팀대 (기둥 → 보)
    const bk=box(.32,.32,Math.hypot(5.5,7.2),stl,x,(H-2.7)/2,zb-2.75);bk.rotation.x=-Math.atan2(7.2,5.5);    // 뒤 버팀대 (땅 → 기둥)
    box(.12,.12,D,ledM,x,H-.28,zc+1);                                                                      // 보 밑 LED 줄
    extBoxes.push([x-.6,x+.6,zb-.6,zb+.6],[x-.3,x+.3,zb-6,zb-.6]);}
  const LL=[];
  for(let i=0;i<n;i++){const cx=x0+bw*(i+.5),w=bw-.5;
    const pg=new THREE.PlaneGeometry(w,D,14,1);pg.rotateX(-PI/2);const pa=pg.attributes.position;for(let k=0;k<pa.count;k++){const u=pa.getX(k)/(w/2);pa.setY(k,rise*(1-u*u));}pg.computeVertexNormals();
    const r=new THREE.Mesh(pg,deckM);r.position.set(cx,H+1.05,zc+1);r.castShadow=r.receiveShadow=true;scene.add(r);
    box(w,1.1,.35,fas,cx,H+.75,zf+2);
    const t=canvasTex(256,96,(g,W,Hh)=>{g.fillStyle='#1b2229';g.fillRect(0,0,W,Hh);g.fillStyle='#7fd0ff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText(`F-22 ${String(first+i).padStart(2,'0')}`,W/2,68);});
    const s=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.0),new THREE.MeshBasicMaterial({map:t}));s.position.set(cx,H+.75,zf+2.19);scene.add(s);
    for(const dz of[-14,-2,10])LL.push([cx,H+.85+rise,zc+dz]);
    line(cx-3.5,111,cx+3.5,111,.35,wLineM,-.006);line(cx,96,cx,138,.3,yLineM,-.01);}
  inst(new THREE.BoxGeometry(1.6,.1,.6),lampM,LL);
  box(x1-x0+.8,.12,.14,ledM,(x0+x1)/2,H+.14,zf+2.22);box(x1-x0+.8,.08,.12,ledM,(x0+x1)/2,H+1.36,zf+2.22);   // 앞 처마 LED 띠 (위 · 아래)
  const tt=canvasTex(1024,160,(g,W,Hh)=>{g.fillStyle='#0f161c';g.fillRect(0,0,W,Hh);g.fillStyle='#4fb8ff';g.fillRect(0,Hh-10,W,10);g.fillStyle='#fff';g.font='bold 64px sans-serif';g.textAlign='center';g.fillText(title,W/2,90);g.fillStyle='#9fb4c4';g.font='28px sans-serif';g.fillText('ROKAF 11TH FIGHTER WING · F-22 RAPTOR',W/2,136);});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(30,4.7),new THREE.MeshBasicMaterial({map:tt}));sg.position.set((x0+x1)/2,H+5.2,zf+1.8);scene.add(sg);
  for(const sx of[-1,1])box(.35,3.6,.35,stl,(x0+x1)/2+sx*12,H+2.8,zf+1.6);}
sunshadeR(-574,-214,12,1,"F-22 랩터 주기장 A");sunshadeR(-188,46,8,13,'F-22 랩터 주기장 B');
// 차량: 연료차 · 견인차 · 소방차
function truck(x,z,ry,body,len,kind){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(2.5,2.4,2.4,M(body,.5,.3),0,1.6,len/2-1.2,g);box(2.4,.9,1.2,M(0x1b232b,.1,.8),0,2.3,len/2-.2,g);
  if(kind==='fuel'){const t=cyl(1.2,1.2,len-3,M(0xd8d8d0,.4,.5),18);t.rotation.x=PI/2;t.position.set(0,1.9,-1.2);g.add(t);}
  else box(2.5,2.2,len-3,M(body,.5,.3),0,1.6,-1.2,g);
  for(const sz of[len/2-1.4,-len/2+1.2,-len/2+2.4])for(const sx of[-1.15,1.15]){const w=cyl(.5,.5,.4,M(0x111111,.9,0),14);w.rotation.z=PI/2;w.position.set(sx,.5,sz);g.add(w);}
  shadows(g);const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-1.4,x+1.4,z-len/2,z+len/2]:[x-len/2,x+len/2,z-1.4,z+1.4]);}
truck(300,90,0,0x6b7a3a,9,'fuel');truck(25,48,-.4,0xd8a31c,5,'tug');truck(640,52,PI/2,0xc0281f,9,'fire');truck(-40,52,PI/2,0x6b7a3a,9,'fuel');
truck(-1090,100,0,0xd8a31c,5,'tug');
truck(807,112,.12,0x6b7a3a,10,"fuel");truck(891,114,-.15,0x6b7a3a,10,"fuel");truck(770,80,PI/2,0xd8a31c,8,"tug");truck(845,80,PI/2,0xd8a31c,8,"tug");truck(515,90,0,0x6b7a3a,9,'fuel');truck(-235,48,-.3,0x6b7a3a,9,'fuel');
// 유류 저장소 (원통형 탱크와 방류벽)
{const tm=M(0xc9ccc8,.5,.4);for(const [x,z] of[[1010,-40],[1040,-40],[1025,-66]]){const t=cyl(11,11,10,tm,28);t.position.set(x,5,z);t.castShadow=t.receiveShadow=true;scene.add(t);const r=cyl(11.2,11.2,.6,M(0x8f9396,.6,.4),28);r.position.set(x,10.3,z);scene.add(r);extBoxes.push([x-11,x+11,z-11,z+11]);}
  box(70,1.4,.6,concM,1025,.7,-12);box(70,1.4,.6,concM,1025,.7,-90);box(.6,1.4,78,concM,990,.7,-51);box(.6,1.4,78,concM,1060,.7,-51);
  const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#b3261e';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 54px sans-serif';g.textAlign='center';g.fillText('유류 저장소 · 화기 엄금',W/2,66);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(10,1.9),new THREE.MeshBasicMaterial({map:t}));s.position.set(1025,2.4,-11.6);scene.add(s);}
// 공항 감시 레이더 (회전)
{box(1.2,14,1.2,steelM,620,7,-25);window.radarHead=new THREE.Group();radarHead.position.set(620,14.6,-25);scene.add(radarHead);
  const dish=new THREE.Mesh(new THREE.CylinderGeometry(4.5,4.5,.3,24,1,true,-.9,1.8),M(0xdfe2e4,.4,.6,{side:THREE.DoubleSide}));dish.rotation.z=PI/2;dish.scale.set(1,1,.35);radarHead.add(dish);
  box(.5,1,.5,steelM,0,-.4,0,radarHead);}
// 비상대기(알러트) 단지: 활주로 서쪽 끝 대각선 방향, 활주로를 향해 45°
//   격납고 2동씩 붙은 두 쌍 + 가운데 조종사 대기실(양옆 격납고로 바로 통하는 문)
const ACX=-1455,ACZ=115,ACR=PI/4,ALERT_X=[-47.5,-22.5,22.5,47.5];
const alertG=new THREE.Group();alertG.position.set(ACX,0,ACZ);alertG.rotation.y=ACR;scene.add(alertG);
const ALC=[];   // 단지 기준 충돌 상자 [x0,x1,z0,z1,y]
const ALDOOR=[],ADOOR=[],ALERT_PANEL=[],aDoor=[0,0,0,0],aDoorT=[0,0,0,0];
const abeaconM=new THREE.MeshStandardMaterial({color:0x550000,emissive:0xff2a1a,emissiveIntensity:.6});
{const G=alertG,gb=(w,h,d,m,x,y,z,col=true)=>{const b=box(w,h,d,m,x,y,z,G);b.castShadow=b.receiveShadow=true;if(col)ALC.push([x-w/2,x+w/2,z-d/2,z+d/2,Math.max(0,y-h/2)]);return b;};
  const roofM=M(0x8b8a84,.8,.1,{map:concTex(.25),normalMap:concN4}),wallA=M(0x9a978f,.85,.05,{map:concTex(.25),normalMap:concN4}),doorA=M(0x8a9095,.5,.55),trimY=M(0xe3b21f,.6,.2),inLamp=new THREE.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff2d6,emissiveIntensity:2.2});
  // 바닥 · 앞마당 · 활주로까지 대각선 유도로 (단지 좌표)
  const fl=(w,d,x,z,m,y=-.008)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);q.rotation.x=-PI/2;q.position.set(x,y,z);q.receiveShadow=true;G.add(q);};
  fl(128,30,0,0,concMat(128,30),-.006);fl(130,32,0,30,asphMat(130,32),-.01);
  const yl=(x0,z0,x1,z1)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(.3,Math.hypot(x1-x0,z1-z0)),yLineM);q.rotation.x=-PI/2;q.rotation.z=Math.atan2(-(x1-x0),-(z1-z0));q.position.set((x0+x1)/2,.004,(z0+z1)/2);G.add(q);};
  yl(0,16,0,48);ALERT_X.forEach(x=>{yl(x,-6,x,26);yl(x,26,0,40);});
  // 벽: 바깥 ±60, 쌍 사이 ±35, 대기실과 맞닿은 ±10 (문 있음)
  const DZ0=-7.4,DZ1=-4.2;
  for(const x of[-60,-35,-10,10,35,60]){const hasDoor=Math.abs(x)<40;
    if(hasDoor){gb(.5,9,13.5+DZ0,wallA,x,4.5,(-13.5+DZ0)/2);gb(.5,9,13.5-DZ1,wallA,x,4.5,(DZ1+13.5)/2);gb(.5,6.6,DZ1-DZ0,wallA,x,5.7,(DZ0+DZ1)/2,false);
      gb(.56,.12,DZ1-DZ0+.3,trimY,x,2.42,(DZ0+DZ1)/2,false);}
    else gb(.5,9,27,wallA,x,4.5,0);}
  const hazT2=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#111';for(let i=-h;i<w+h;i+=40){g.beginPath();g.moveTo(i,h);g.lineTo(i+20,h);g.lineTo(i+20+h,0);g.lineTo(i+h,0);g.fill();}},[3,1]);
  const towerM=M(0x3d4246,.5,.6),hazM=M(0xffffff,.6,.3,{map:hazT2});
  ALERT_X.forEach((x,i)=>{gb(26,1.4,28,roofM,x,9.7,-.2);gb(25,9,.9,wallA,x,4.5,-13.6);
    // 뒷벽 배기 루버 (엔진 시동 시 후류 배출)
    box(16,3.2,.3,M(0x2a2e32,.6,.5),x,6.2,-13.1,G);for(let y=4.9;y<7.6;y+=.42)box(15.6,.08,.5,steelM,x,y,-13.0,G);
    // 수직 상승식 방폭문: 양쪽 가이드 타워 + 상단 빔
    for(const sx of[-1,1]){gb(1.2,19,1.4,towerM,x+sx*12.2,9.5,14.5);box(1.25,2.2,1.45,hazM,x+sx*12.2,1.1,14.5,G);}
    gb(25.6,1.4,1.6,towerM,x,19.2,14.5,false);gb(23,1.1,.9,roofM,x,10.9,13.7,false);
    const dt=canvasTex(512,192,(g,w,h)=>{g.fillStyle='#5b6167';g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.25)';for(let y=0;y<h;y+=24)g.fillRect(0,y,w,3);
      g.fillStyle='#e3b21f';g.fillRect(0,h-30,w,30);g.fillStyle='#111';for(let k=-30;k<w;k+=36){g.beginPath();g.moveTo(k,h);g.lineTo(k+18,h);g.lineTo(k+48,h-30);g.lineTo(k+30,h-30);g.fill();}
});
    const dm=new THREE.Mesh(new THREE.BoxGeometry(23.4,8.6,.5),[doorA,doorA,doorA,doorA,M(0xffffff,.55,.4,{map:dt}),M(0xffffff,.55,.4,{map:dt})]);dm.position.set(x,4.3,14.5);dm.castShadow=dm.receiveShadow=true;G.add(dm);ADOOR.push(dm);
    for(const lz of[-8,-1,6])box(.5,.08,3,inLamp,x,8.85,lz,G);
    // 바닥 빨간 출격선
    const rl2=new THREE.Mesh(new THREE.PlaneGeometry(.5,28),M(0xb3261e,.7,0));rl2.rotation.x=-PI/2;rl2.position.set(x,.006,0);G.add(rl2);
    // 문 제어반 (안쪽 오른벽 쪽)
    const pg=captureInto(()=>panel(x+10.6,10.8,-PI/2));G.add(pg);ALERT_PANEL.push({i,lx:x+10.1,lz:10.8});
    const pg2=captureInto(()=>panel(x+12.2,17.4,0));G.add(pg2);ALERT_PANEL.push({i,lx:x+12.2,lz:17.4});
    const bc=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8),abeaconM);bc.position.set(x,10.6,-6);G.add(bc);const bc2=bc.clone();bc2.position.set(x-11,11.7,14.5);G.add(bc2);
    gb(1.3,1,2,M(0xd6a41e,.55,.3),x+8.5,.5,6);});
  // 조종사 대기실 (x -10..10, z -12..4): 뒤쪽 출입문, 앞쪽 큰 창, 양옆 격납고로 통하는 문
  const RZ0=-12,RZ1=4,RH=4.2,inM=M(0xa39f97,.85,0),winM=M(0x1a2633,.1,.85,{transparent:true,opacity:.75});
  gb(9,RH,.4,inM,-5.5,RH/2,RZ0);gb(9,RH,.4,inM,5.5,RH/2,RZ0);gb(2,RH-2.4,.4,inM,0,RH-.9,RZ0,false);
  const frM=M(0x40464c,.5,.5),glassM=M(0x9fc3d8,.05,.6,{transparent:true,opacity:.42});
  for(const sg of[-1,1]){gb(8.6,1,.4,inM,sg*5.7,.5,RZ1,false);box(8.4,2.6,.08,winM,sg*5.7,2.3,RZ1,G);ALC.push([sg<0?-10:1.45,sg<0?-1.45:10,RZ1-.2,RZ1+.2,0]);gb(.25,3.6,.35,frM,sg*1.5,1.8,RZ1,false);}
  gb(20,.6,.4,inM,0,RH-.3,RZ1,false);gb(3.2,.25,.4,frM,0,3.62,RZ1,false);
  for(const x of[-8,-4,4,8])gb(.12,2.6,.3,frM,x,2.3,RZ1,false);
  // 출입구: 유리 자동문(앞) + 뒤쪽 자동문, 차양 · 표지 · 발판
  for(const [dz,face] of[[RZ1,1],[RZ0,-1]])for(const sg of[-1,1]){const lf=new THREE.Group();lf.position.set(sg*.7,0,dz+face*.1);G.add(lf);
    box(1.36,3.4,.05,glassM,0,1.74,0,lf);box(.07,3.4,.09,frM,sg*.66,1.74,0,lf);box(.07,3.4,.09,frM,-sg*.66,1.74,0,lf);box(1.4,.08,.09,frM,0,3.42,0,lf);box(1.4,.08,.09,frM,0,.05,0,lf);box(.05,.8,.07,steelM,-sg*.52,1.2,face*.06,lf);
    ALDOOR.push({g:lf,sg,z:dz,o:0});}
  gb(5,.22,2.8,roofM,0,3.95,RZ1+1.4,false);for(const sg of[-1,1])gb(.15,3.9,.15,frM,sg*2.3,1.95,RZ1+2.6,false);
  {const et=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#1f7a3a';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 50px sans-serif';g.textAlign='center';g.fillText('출입구 ENTRANCE',W/2,66);});
    const es=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.64),new THREE.MeshBasicMaterial({map:et}));es.position.set(0,4.12,RZ1+2.82);G.add(es);
    const mat=new THREE.Mesh(new THREE.PlaneGeometry(3,2),M(0x2b2d2f,.95,0));mat.rotation.x=-PI/2;mat.position.set(0,.012,RZ1+1.3);G.add(mat);}
  gb(20.6,.4,16.6,roofM,0,RH+.2,(RZ0+RZ1)/2,false);
  const rf=new THREE.Mesh(new THREE.PlaneGeometry(19.5,15.6),M(0x9a958c,.6,.05));rf.rotation.x=-PI/2;rf.position.set(0,.01,(RZ0+RZ1)/2);G.add(rf);
  for(const x of[-5,5])for(const z of[-8,0])box(1.2,.05,1.2,inLamp,x,RH-.05,z,G);
  const sofaM=M(0x2f4a6b,.8,0),woodM=M(0x7a5a3a,.7,0),lockM=M(0x5e6a74,.5,.5);
  gb(5,.45,1,sofaM,-5,.35,-10.8);gb(5,.8,.25,sofaM,-5,.8,-11.4,false);gb(5,.45,1,sofaM,5,.35,-10.8);gb(5,.8,.25,sofaM,5,.8,-11.4,false);
  gb(3,.08,1.4,woodM,0,.72,-5.5);for(const x of[-1.2,1.2])gb(.08,.7,.08,woodM,x,.36,-5.5,false);
  for(let i=0;i<6;i++){const sx=i<3?-1:1,zz=-11.2+(i%3)*1.0;gb(.6,2,.92,lockM,sx*9.35,1,zz);const h=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),M(0xd8d2c4,.4,.1));h.position.set(sx*9.35,2.15,zz);G.add(h);}
  // 대기실 양옆 통로 문틀 · 표지 (대기실 → ALERT 2 / ALERT 3)
  for(const [sx,no] of[[-1,2],[1,3]]){const x=sx*10;for(const zz of[DZ0,DZ1])gb(.62,2.45,.14,M(0x40464c,.5,.5),x,1.22,zz,false);
    const t=canvasTex(256,64,(q,w,h)=>{q.fillStyle='#b3261e';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 34px sans-serif';q.textAlign='center';q.fillText(`→ ALERT ${no} 격납고`,w/2,44);});
    const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:t}));pl.position.set(x-sx*.3,2.85,(DZ0+DZ1)/2);pl.rotation.y=-sx*PI/2;G.add(pl);
    const t2=canvasTex(256,64,(q,w,h)=>{q.fillStyle='#1f7a3a';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 34px sans-serif';q.textAlign='center';q.fillText('조종사 대기실',w/2,44);});
    const p2=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.55),new THREE.MeshBasicMaterial({map:t2}));p2.position.set(x+sx*.3,2.85,(DZ0+DZ1)/2);p2.rotation.y=sx*PI/2;G.add(p2);}
  const bt=canvasTex(512,256,(g,w,h)=>{g.fillStyle='#10161c';g.fillRect(0,0,w,h);g.fillStyle='#f2c230';g.font='bold 34px sans-serif';g.fillText('비상대기 현황 ALERT STATUS',20,44);
    [['ALERT 1','F-15K','공대공','대기'],['ALERT 2','F-15K','공대공','대기'],['ALERT 3','F-15K','공대지','대기'],['ALERT 4','F-15K','공대지','대기']].forEach((r,i)=>{g.fillStyle='#e8edf2';g.font='26px sans-serif';g.fillText(r.slice(0,3).join('   '),20,96+i*40);g.fillStyle='#5be37a';g.fillText(r[3],420,96+i*40);});});
  const sb=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.8),new THREE.MeshBasicMaterial({map:bt}));sb.position.set(5,2.1,RZ0+.22);G.add(sb);
  const at=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#22313f';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 48px sans-serif';g.textAlign='center';g.fillText('조종사 비상대기실',W/2,64);});
  const as=new THREE.Mesh(new THREE.PlaneGeometry(8,1.5),new THREE.MeshBasicMaterial({map:at}));as.position.set(0,RH+2.1,RZ1+.25);G.add(as);
  const as2=as.clone();as2.rotation.y=PI;as2.position.set(0,RH+1.2,RZ0-.25);G.add(as2);
  {const bx=box(1.1,1.3,.5,M(0x2b2f33,.5,.5),-5,1.1,RZ0+.45,G);const btn=cyl(.2,.2,.12,new THREE.MeshStandardMaterial({color:0x7a0e0a,emissive:0xff2a1a,emissiveIntensity:1.6}),24);btn.rotation.x=PI/2;btn.position.set(-5,1.25,RZ0+.75);G.add(btn);
    const st=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#b3261e';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 38px sans-serif';g.textAlign='center';g.fillText('SCRAMBLE',w/2,46);});const sp=new THREE.Mesh(new THREE.PlaneGeometry(1,.25),new THREE.MeshBasicMaterial({map:st}));sp.position.set(-5,1.9,RZ0+.71);G.add(sp);}
  const red=new THREE.Mesh(new THREE.SphereGeometry(.18,12,8),new THREE.MeshStandardMaterial({color:0x550000,emissive:0xff2a1a,emissiveIntensity:2.5}));red.position.set(0,RH-.3,-3);G.add(red);
  const w=canvasTex(512,128,(g,W,H)=>{g.fillStyle='#f2c230';g.fillRect(0,0,W,H);g.fillStyle='#111';g.font='bold 48px sans-serif';g.textAlign='center';g.fillText('비상대기 구역',W/2,56);g.font='bold 34px sans-serif';g.fillText('인가자 외 출입 통제',W/2,104);});
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshBasicMaterial({map:w}));ws.position.set(0,1.6,-22);ws.rotation.y=PI;G.add(ws);gb(.1,1.6,.1,steelM,0,.8,-21.9,false);
  const aL=new THREE.PointLight(0xffeed6,.8,30,1.6);aL.position.set(0,3.6,-4);G.add(aL);}
addCells(ALC,ACX,ACZ,ACR);
alertG.updateMatrixWorld(true);
const ALERT_INTERACT=[...ALERT_PANEL.map(q=>({kind:'adoor',i:q.i,pos:alertG.localToWorld(new THREE.Vector3(q.lx,1.45,q.lz))})),{kind:'scramble',pos:alertG.localToWorld(new THREE.Vector3(-5,1.25,-11.3))}];
const toAL=(x,z)=>{const dx=x-ACX,dz=z-ACZ,c=Math.cos(ACR),sn=Math.sin(ACR);return [dx*c-dz*sn,dx*sn+dz*c];};
function alertBlocked(x,z){const [lx,lz]=toAL(x,z);if(lz<13.5||lz>15.4)return false;for(let i=0;i<4;i++)if(Math.abs(lx-ALERT_X[i])<12.4&&aDoor[i]<.8)return true;return false;}
function updateAlert(raw,now){let moving=false;
  for(let i=0;i<4;i++){if(aDoor[i]!==aDoorT[i]){moving=true;aDoor[i]+=Math.sign(aDoorT[i]-aDoor[i])*raw/6;aDoor[i]=Math.max(0,Math.min(1,aDoor[i]));if(Math.abs(aDoor[i]-aDoorT[i])<1e-3)aDoor[i]=aDoorT[i];}
    ADOOR[i].position.y=4.3+aDoor[i]*9.6;}
  {const [lx,lz]=toAL(pos.x,pos.z);for(const D of ALDOOR){const near=Math.abs(lx)<2.6&&Math.abs(lz-D.z)<3.4;const o0=D.o;D.o=Math.max(0,Math.min(1,D.o+(near?1:-1)*raw*2.2));if(o0===0&&D.o>0)tone(900,1100,.06,'sine',.03);D.g.position.x=D.sg*(.7+D.o*1.3);}}
  abeaconM.emissiveIntensity=(moving||scramble.on)?(Math.floor(now/220)%2?5:.3):.6;
  if(moving&&!scramble.on&&now-alertHorn>1200){alertHorn=now;tone(520,500,.4,'sawtooth',.03);}}
let alertHorn=0;
// 패트리어트 방공 포대 — 미 육군 편제 기준: 다기능 위상배열 레이더(AN/MPQ-65, M860 세미트레일러) · 교전통제소(ECS, M927 5톤 6×6)
// · 발전소(EPP III, HEMTT, 150kW 발전기 2대) · 안테나 마스트(AMG, 5톤) · 발사대 8기(M903, M983 HEMTT 견인 M860) — PAC-2 4발 / PAC-3 16발
{const PX=1240,PZ=-8;   // 활주로 31R 북쪽 · 수송기 계류장 동쪽 콘크리트 바로 위로 옮김
  const camoT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4d5534';g.fillRect(0,0,w,h);const C=['#5e4c32','#23271b','#3e4a2b','#5a6440'];
    for(let i=0;i<80;i++){g.fillStyle=C[i%4];g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<8;k++)g.lineTo(x+(Math.random()-.5)*150,y+(Math.random()-.5)*100);g.closePath();g.fill();}
    speck(g,w,h,5000,.1);g.fillStyle='rgba(120,100,70,.2)';g.fillRect(0,h*.84,w,h*.16);},[1,1]);
  const od=M(0xffffff,.8,.12,{map:camoT}),odD=M(0x3f4630,.75,.2),dk=M(0x1b1e16,.85,.1),tire=M(0x0a0a0a,.9,0,{envMapIntensity:.3}),hubM=M(0x2f3524,.6,.3),glassD=M(0x141c24,.08,.85),
    capM=M(0xddd6bf,.7,0),metal=M(0x5d6250,.5,.6),lightM=new THREE.MeshStandardMaterial({color:0xfff1c8,emissive:0x2a2210,roughness:.3});
  const all=g=>g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
  const grp=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);return g;};
  const wheel=(g,x,z,r)=>{const t=cyl(r,r,.48,tire,18);t.rotation.z=PI/2;t.position.set(x,r,z);g.add(t);const h=cyl(r*.5,r*.5,.5,hubM,10);h.rotation.z=PI/2;h.position.set(x,r,z);g.add(h);};
  const axle=(g,z,hw=1.05,r=.62)=>{wheel(g,-hw,z,r);wheel(g,hw,z,r);box(hw*2-.4,.16,.16,dk,0,r,z,g);};
  // 대형 전술 트럭 캡 (앞 = +z): 앞유리 · 옆창 · 거울 · 라디에이터 그릴 · 범퍼 · 전조등 · 배기관 · 공기흡입구
  function cab(g,z,w=2.44){const y=1.05;box(w,1.75,2.2,od,0,y+1.15,z,g);box(w-.1,.12,2.1,odD,0,y+2.08,z,g);
    const ws=new THREE.Mesh(new THREE.PlaneGeometry(w-.3,.9),glassD);ws.position.set(0,y+1.55,z+1.11);ws.rotation.x=-.12;g.add(ws);
    for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(1,.72),glassD);sw.position.set(s*(w/2+.01),y+1.55,z+.35);sw.rotation.y=s*PI/2;g.add(sw);
      box(.06,.45,.25,dk,s*(w/2+.35),y+1.55,z+.95,g);box(.4,.05,.05,dk,s*(w/2+.18),y+1.55,z+.95,g);box(.24,.16,.06,lightM,s*(w/2-.36),y+.35,z+1.42,g);box(.5,.12,.5,dk,s*(w/2-.3),y-.15,z+.9,g);}
    box(w,1.0,.5,odD,0,y+.3,z+1.25,g);for(let i=0;i<6;i++)box(w-.6,.05,.04,dk,0,y+.05+i*.13,z+1.51,g);
    box(w+.1,.28,.3,dk,0,y-.2,z+1.55,g);const ex=cyl(.09,.09,1.7,metal,8);ex.position.set(w/2-.15,y+2.45,z-1.2);g.add(ex);box(.5,1.1,.6,odD,-(w/2-.3),y+.9,z-1.3,g);}
  // M983 HEMTT 견인차 8×8
  function tractor(g,z){box(1.1,.45,8.2,dk,0,1.05,z-3.2,g);cab(g,z);axle(g,z-.1);axle(g,z-1.6);axle(g,z-5.4);axle(g,z-6.9);box(2.3,.25,2.6,metal,0,1.5,z-6.1,g);
    for(const s of[-1,1]){box(.6,.5,1.4,odD,s*1.05,1.35,z-3.2,g);const ft=cyl(.32,.32,1.3,metal,12);ft.rotation.x=PI/2;ft.position.set(s*1.0,1.3,z-4.4);g.add(ft);}}
  // M860 세미트레일러: 거위목(z0 쪽) · 화물대 · 뒤 2축 · 전개된 아웃리거 4개
  function semitrailer(g,z0,z1){const zc=(z0+z1)/2,L=Math.abs(z0-z1),d=Math.sign(z0-z1);box(2.44,.32,L,od,0,1.55,zc,g);box(2.44,.5,2.6,od,0,2.05,z0-d*.9,g);
    axle(g,z1+d*1.4,1.0,.55);axle(g,z1+d*2.6,1.0,.55);
    for(const [sx,zz] of[[-1,z1+d*.6],[1,z1+d*.6],[-1,z0-d*1.2],[1,z0-d*1.2]]){box(.9,.18,.18,metal,sx*1.6,1.45,zz,g);box(.14,1.4,.14,metal,sx*2.0,.75,zz,g);box(.55,.06,.55,dk,sx*2.0,.03,zz,g);}}
  // 토제 방호벽 (사다리꼴 단면 흙둑)
  const bermM=M(0xffffff,1,0,{map:canvasTex(256,256,(q,w,h)=>{q.fillStyle='#66683e';q.fillRect(0,0,w,h);const C=['#7a6a48','#59603a','#86774f','#4d5533'];for(let i=0;i<6000;i++){q.fillStyle=C[i%4];q.fillRect(Math.random()*w,Math.random()*h,2,3);}},[4,1])});
  const bermSh=new THREE.Shape([new THREE.Vector2(-3,0),new THREE.Vector2(3,0),new THREE.Vector2(.7,2.4),new THREE.Vector2(-.7,2.4)]);
  function berm(g,x,z,len,ry){const geo=new THREE.ExtrudeGeometry(bermSh,{depth:len,bevelEnabled:false,curveSegments:1});geo.translate(0,0,-len/2);const m=new THREE.Mesh(geo,bermM);m.position.set(x,0,z);m.rotation.y=ry;m.receiveShadow=m.castShadow=true;g.add(m);}
  // 발사대 M903 (+z = 사격 방향): 견인차 · 트레일러 앞 발전기 · 회전대 · 70° 가까이 세운 캐니스터 팩(거의 수직 발사) · 기립 실린더, 둘레에 U자 방호벽(뒤쪽 진입로)
  function launcher(x,z,ry,pac3){const g=grp(x,z,ry);tractor(g,9.2);semitrailer(g,4.2,-7.8);
    box(2.2,1.2,1.6,odD,0,2.85,4.2,g);for(let i=0;i<5;i++)box(.04,.7,1.3,dk,1.11,2.85,3.6+i*.3,g);box(1.2,1,1,od,-.5,2.2,2.2,g);
    const tt=cyl(1.1,1.2,.35,metal,20);tt.position.set(0,1.88,-5.6);g.add(tt);
    const L=new THREE.Group();L.position.set(0,2.2,-7.2);L.rotation.x=-1.2;g.add(L);const len=pac3?5.3:6.1;
    for(const cx of[-.5,.5])for(const cy of[.52,1.56]){box(.98,.98,len,od,cx,cy,len/2,L);for(let r=.6;r<len;r+=1.3)box(1.03,1.03,.08,odD,cx,cy,r,L);
      if(pac3){for(const dx of[-.22,.22])for(const dy of[-.22,.22]){const f=new THREE.Mesh(new THREE.CircleGeometry(.17,16),capM);f.position.set(cx+dx,cy+dy,len+.01);L.add(f);}}
      else{const f=new THREE.Mesh(new THREE.CircleGeometry(.42,24),capM);f.position.set(cx,cy,len+.01);L.add(f);}}
    box(2.3,.2,len+.4,metal,0,0,len/2,L);for(const s of[-1,1])box(.16,2.3,.2,metal,s*1.08,1.05,len-.3,L);
    for(const s of[-1,1]){const rm=cyl(.12,.12,4.05,metal,10);rm.position.set(s*.8,2.87,-5.15);rm.rotation.x=-.6;g.add(rm);}
    berm(g,-5.2,1,22,0);berm(g,5.2,1,22,0);berm(g,0,13.8,16,PI/2);all(g);
    addCells([[-1.3,1.3,-8.2,10.6,0],[-2.3,2.3,-7.6,-6.6,0],[-8.2,-2.2,-10,12,0],[2.2,8.2,-10,12,0],[-8.2,8.2,10.8,16.8,0]],x,z,ry);}
  // 레이더 AN/MPQ-65 (+z = 탐색 방향, 전방 120°): 셸터 + 8각 주 배열 · IFF · 부엽 상쇄 · TVM 안테나, 견인차는 떼어 옆에 세움
  function radar(x,z,ry){const g=grp(x,z,ry);semitrailer(g,-6.2,5.8);
    box(2.5,2.6,6.4,od,0,3.0,-.4,g);box(2.56,.12,6.46,odD,0,4.32,-.4,g);for(let i=0;i<4;i++)box(.05,1.8,.9,dk,1.26,3.0,-2.7+i*1.5,g);box(1.1,1.2,.9,odD,-.7,2.4,-4.1,g);
    const A=new THREE.Group();A.position.set(0,3.5,3.4);A.rotation.x=-.38;g.add(A);box(3.5,3.6,.5,odD,0,0,0,A);
    const arr=canvasTex(512,512,(q,w,h)=>{q.fillStyle='#3b4231';q.fillRect(0,0,w,h);q.fillStyle='#262b20';for(let y=4;y<h;y+=9)for(let xx=(y/9|0)%2?4:8;xx<w;xx+=9)q.fillRect(xx,y,4,4);});
    const face=new THREE.Mesh(new THREE.CircleGeometry(1.58,8),M(0xffffff,.7,.2,{map:arr}));face.position.z=.26;face.rotation.z=PI/8;A.add(face);
    const ring=new THREE.Mesh(new THREE.RingGeometry(1.58,1.7,8),dk);ring.position.z=.27;ring.rotation.z=PI/8;A.add(ring);
    box(1.4,.32,.12,M(0xffffff,.7,.2,{map:arr}),0,1.55,.3,A);for(const sx of[-1,1])box(.38,.38,.14,M(0xffffff,.7,.2,{map:arr}),sx*1.45,-1.45,.3,A);
    const tvm=new THREE.Mesh(new THREE.CircleGeometry(.26,16),M(0x262b20,.6,.2));tvm.position.set(1.35,1.35,.3);A.add(tvm);box(2.4,.5,1.0,metal,0,-1.95,-.35,A);
    for(const sx of[-1,1]){const st=box(.16,2.2,.16,metal,sx*1.2,2.2,2.6,g);st.rotation.x=.35;}
    berm(g,-5,0,18,0);berm(g,5,0,18,0);all(g);addCells([[-1.4,1.4,-7.6,6.4,0],[-1.9,1.9,2.6,4.6,0],[-8,-2,-9,9,0],[2,8,-9,9,0]],x,z,ry);
    const t=grp(x+12,z+16,ry+.25);tractor(t,4);all(t);addCells([[-1.4,1.4,-4.4,5.8,0]],x+12,z+16,ry+.25);}
  // M927 5톤 6×6
  function truck5(g,z){box(1.0,.4,7.4,dk,0,.95,z-3,g);cab(g,z,2.4);axle(g,z-.2,1.0,.55);axle(g,z-4.6,1.0,.55);axle(g,z-5.9,1.0,.55);}
  function ecs(x,z,ry){const g=grp(x,z,ry);truck5(g,2.8);box(2.2,2.1,3.7,od,0,2.55,-2.6,g);box(2.26,.1,3.76,odD,0,3.65,-2.6,g);box(.05,1.7,.85,dk,1.11,2.4,-2.2,g);box(.6,.5,.45,metal,-.6,3.9,-3.8,g);
    box(.9,.7,.4,odD,0,2.2,-4.65,g);for(const ax of[-.8,.8]){const w=cyl(.03,.03,3.2,metal,6);w.position.set(ax,5.2,-1.2);g.add(w);}box(.8,.2,.5,metal,1.4,.5,-2.2,g);
    all(g);addCells([[-1.3,1.3,-5,4.4,0]],x,z,ry);}
  function epp(x,z,ry){const g=grp(x,z,ry);box(1.1,.45,8,dk,0,1.05,-3.2,g);cab(g,1.2);axle(g,1.1);axle(g,-.4);axle(g,-4.6);axle(g,-6.1);
    for(const zz of[-2.3,-5.3]){box(2.3,1.7,2.6,od,0,2.4,zz,g);for(const sx of[-1,1])for(let i=0;i<8;i++)box(.04,1.2,.12,dk,sx*1.16,2.4,zz-1+i*.28,g);const st=cyl(.1,.1,.9,metal,8);st.position.set(.7,3.6,zz);g.add(st);}
    for(const sx of[-1,1]){const ft=cyl(.35,.35,1.4,metal,12);ft.rotation.x=PI/2;ft.position.set(sx*1.05,1.3,-.9);g.add(ft);}all(g);addCells([[-1.4,1.4,-7.2,2.8,0]],x,z,ry);}
  function amg(x,z,ry){const g=grp(x,z,ry);truck5(g,2.8);box(2.2,1.2,3.6,od,0,2,-2.6,g);
    for(const [mx,h] of[[-.6,26],[.6,22]]){const mz=-4;for(let y=1;y<h;y+=1.4)box(.32,.04,.32,metal,mx,2+y,mz,g);for(const dx of[-.16,.16])for(const dz of[-.16,.16])box(.04,h,.04,metal,mx+dx,2+h/2,mz+dz,g);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.9,.25,.5,18,1,true),M(0xc8c6b8,.6,.3,{side:THREE.DoubleSide}));d.rotation.x=PI/2;d.position.set(mx,2+h,mz-.6);g.add(d);}
    for(const [sx,zz] of[[-1,0],[1,0],[-1,-5],[1,-5]]){box(.14,1.2,.14,metal,sx*1.7,.6,zz,g);box(.5,.05,.5,dk,sx*1.7,.03,zz,g);}all(g);addCells([[-1.3,1.3,-5,4.4,0]],x,z,ry);}
  // 위장망 (장대에 걸쳐 드리운 그물)
  const netT=canvasTex(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);const C=['rgba(70,82,48,.95)','rgba(92,78,52,.95)','rgba(40,46,30,.95)'];for(let i=0;i<900;i++){q.fillStyle=C[i%3];q.beginPath();q.ellipse(Math.random()*w,Math.random()*h,6+Math.random()*10,3+Math.random()*5,Math.random()*PI,0,PI*2);q.fill();}},[3,3]);
  const netM=new THREE.MeshStandardMaterial({map:netT,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:1});
  function camoNet(x,z,w,d,h,ry){const geo=new THREE.PlaneGeometry(w,d,20,20),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const u=p.getX(i)/(w/2),v=p.getY(i)/(d/2),k=Math.min(1,(1-Math.max(Math.abs(u),Math.abs(v)))/.2);p.setZ(i,h*k+.25*Math.sin(u*9)*Math.cos(v*7)*k);}
    geo.computeVertexNormals();const m=new THREE.Mesh(geo,netM);m.rotation.x=-PI/2;const g=grp(x,z,ry);g.add(m);m.castShadow=true;
    for(const [px,pz] of[[-w*.3,-d*.3],[w*.3,-d*.3],[-w*.3,d*.3],[w*.3,d*.3]]){const pole=cyl(.05,.05,h,metal,6);pole.position.set(px,h/2,pz);g.add(pole);}}
  const cable=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),c=cyl(.035,.035,L,dk,6);c.rotation.z=PI/2;c.rotation.y=-Math.atan2(z1-z0,x1-x0);c.position.set((x0+x1)/2,.04,(z0+z1)/2);scene.add(c);};
  pave(PX,PZ,210,144,M(0xffffff,.95,0,{map:canvasTex(256,256,(q,w,h)=>{q.fillStyle='#8a8676';q.fillRect(0,0,w,h);speck(q,w,h,9000,.25);stain(q,w,h,14,'rgba(70,62,46,A)',.25);},[30,20])}),-.016);
  // 배치: 레이더 중앙(북쪽을 향함) · 발사대 8기 부채꼴 · 뒤쪽 ECS · EPP · AMG
  // 새 배치: 발사대 6기 — 서쪽 줄 3기는 북쪽을 향하고, 동쪽 줄 3기는 서쪽을 향함. 레이더(AN/MPQ-65)는 남서쪽 구석에서 북서쪽을 감시
  // 서쪽 절반 = 패트리어트 포대: 레이더 · 발사대 6기(모두 PAC-3 캐니스터) 2줄 · ECS · EPP · AMG
  radar(PX-62,PZ+26,-PI*.75);
  for(const z of[PZ-50,PZ-12])for(const x of[PX-92,PX-62,PX-32])launcher(x,z,PI,true);
  ecs(PX-24,PZ+40,PI*.97);epp(PX-46,PZ+52,PI);amg(PX-90,PZ+52,PI*1.05);
  camoNet(PX-24,PZ+39,7,13,3.9,0);camoNet(PX-46,PZ+50,7,13,4.1,0);
  cable(PX-24,PZ+34,PX-58,PZ+28);cable(PX-46,PZ+46,PX-58,PZ+32);cable(PX-28,PZ+40,PX-42,PZ+46);cable(PX-28,PZ+40,PX-88,PZ+48);
  // 동쪽 절반 = 사드(THAAD) 포대 (풍경용 모형): 발사대 트럭 4대 · 평판 레이더 · 장비 · 발전 트레일러 · 통제 차량
  const arrT=canvasTex(512,256,(q,w,h)=>{q.fillStyle='#3a4130';q.fillRect(0,0,w,h);q.fillStyle='#2a3023';for(let y=3;y<h;y+=8)for(let xx=(y/8|0)%2?3:7;xx<w;xx+=8)q.fillRect(xx,y,4,4);q.strokeStyle='rgba(20,24,16,.6)';q.lineWidth=3;for(let xx=0;xx<=w;xx+=w/6){q.beginPath();q.moveTo(xx,0);q.lineTo(xx,h);q.stroke();}});
  // 발사대: 8×8 트럭 + 뒤쪽 축을 중심으로 비스듬히 세운 캐니스터 상자(8발) + 아웃리거, 양옆 · 앞에 흙둑
  function thaadL(x,z,ry){const g=grp(x,z,ry);tractor(g,5);box(2.4,.3,5.6,metal,0,1.55,-1.2,g);
    const L=new THREE.Group();L.position.set(0,2.0,-3.6);L.rotation.x=-.5;g.add(L);
    box(2.45,1.35,7.4,od,0,.75,3.7,L);for(let r=.6;r<7.4;r+=1.6)box(2.52,1.42,.1,odD,0,.75,r,L);box(2.6,.2,7.6,metal,0,0,3.7,L);
    for(let c=0;c<4;c++)for(let rr=0;rr<2;rr++){const f=new THREE.Mesh(new THREE.CircleGeometry(.24,16),capM);f.position.set(-.9+c*.6,.42+rr*.66,7.41);L.add(f);}
    for(const s of[-1,1]){const rm=cyl(.11,.11,3.2,metal,10);rm.position.set(s*.9,2.4,-1.9);rm.rotation.x=-.9;g.add(rm);}
    for(const [sx,zz] of[[-1,-3.2],[1,-3.2],[-1,1.2],[1,1.2]]){box(.8,.16,.16,metal,sx*1.5,1.2,zz,g);box(.14,1.2,.14,metal,sx*1.9,.6,zz,g);box(.5,.06,.5,dk,sx*1.9,.03,zz,g);}
    berm(g,-6.5,0,20,0);berm(g,6.5,0,20,0);berm(g,0,11,14,PI/2);all(g);
    addCells([[-1.4,1.4,-4.6,6.4,0],[-9.5,-3.5,-10,10,0],[3.5,9.5,-10,10,0],[-7,7,8,14,0]],x,z,ry);}
  // 레이더: 트레일러 위 큰 직사각형 평판 안테나(살짝 뒤로 기움) + 뒤 받침대 · 장비 상자
  function tpy2(x,z,ry){const g=grp(x,z,ry);semitrailer(g,-6.4,6.4);box(2.5,1.4,4.2,od,0,2.4,-3.4,g);
    const A=new THREE.Group();A.position.set(0,2.0,2.2);A.rotation.x=-.28;g.add(A);
    box(8.4,4.4,.9,odD,0,2.2,0,A);const fc=new THREE.Mesh(new THREE.PlaneGeometry(8.0,4.0),M(0xffffff,.7,.2,{map:arrT}));fc.position.set(0,2.2,.46);A.add(fc);
    box(8.6,.18,1.0,dk,0,4.45,0,A);box(8.6,.18,1.0,dk,0,-.05,0,A);
    for(const sx of[-1,1]){const s=box(.22,4.0,.22,metal,sx*3.2,1.9,-1.4,A);s.rotation.x=.45;}
    berm(g,-6,0,20,0);berm(g,6,0,20,0);all(g);addCells([[-4.4,4.4,-7.6,7.6,0],[-9,-3,-10,10,0],[3,9,-10,10,0]],x,z,ry);}
  // 장비 · 냉각 · 발전 트레일러 (상자형 컨테이너 + 환기구 · 배기관)
  function unitTr(x,z,ry,h,stack){const g=grp(x,z,ry);semitrailer(g,4.5,-4.5);box(2.44,h,7.2,od,0,1.75+h/2,0,g);box(2.5,.12,7.26,odD,0,1.75+h,0,g);
    for(const sx of[-1,1])for(let i=0;i<4;i++)box(.05,h*.5,.9,dk,sx*1.23,1.75+h/2,-2.6+i*1.7,g);
    if(stack)for(const sz of[-1.5,1.5]){const st=cyl(.16,.16,1.2,metal,8);st.position.set(.6,1.75+h+.6,sz);g.add(st);}all(g);addCells([[-1.4,1.4,-5,5,0]],x,z,ry);}
  for(const x of[PX+22,PX+46,PX+70,PX+94])thaadL(x,PZ-46,PI);
  tpy2(PX+58,PZ+14,PI);unitTr(PX+30,PZ+16,PI,2.4,false);unitTr(PX+86,PZ+16,PI,2.4,false);unitTr(PX+94,PZ+48,PI,2.2,true);
  ecs(PX+26,PZ+50,PI);ecs(PX+44,PZ+50,PI*1.03);amg(PX+66,PZ+52,PI);
  camoNet(PX+35,PZ+48,22,12,4.2,0);
  cable(PX+58,PZ+21,PX+30,PZ+21);cable(PX+58,PZ+21,PX+86,PZ+21);cable(PX+90,PZ+44,PX+86,PZ+22);cable(PX+30,PZ+46,PX+30,PZ+22);cable(PX+48,PZ+46,PX+64,PZ+48);
  {const P=[];for(let z=PZ-70;z<=PZ+30;z+=4)P.push([PX,1.25,z]);inst(new THREE.BoxGeometry(.08,2.5,.08),steelM,P);   // 두 포대 사이 칸막이 울타리
    const n=new THREE.Mesh(new THREE.PlaneGeometry(100,2.4),M(0x8a9096,.7,.5,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));n.position.set(PX,1.25,PZ-20);n.rotation.y=PI/2;scene.add(n);addCells([[PX-.3,PX+.3,PZ-70,PZ+30,0]],0,0,0);}
  // 울타리 · 출입 통제 표지 · 초소
  {const F=[];for(let x=PX-105;x<=PX+105;x+=4){F.push([x,1.25,PZ-72],[x,1.25,PZ+72]);}for(let z=PZ-72;z<=PZ+72;z+=4){F.push([PX-105,1.25,z],[PX+105,1.25,z]);}
    inst(new THREE.BoxGeometry(.08,2.5,.08),steelM,F);
    for(const [cx,cz,w,ry] of[[PX,PZ-72,210,0],[PX-105,PZ,144,PI/2],[PX+105,PZ,144,PI/2],[PX-57.5,PZ+72,95,0],[PX+57.5,PZ+72,95,0]]){const n=new THREE.Mesh(new THREE.PlaneGeometry(w,2.4),M(0x8a9096,.7,.5,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));n.position.set(cx,1.25,cz);n.rotation.y=ry;scene.add(n);}
    addCells([[PX-105,PX+105,PZ-72.3,PZ-71.7,0],[PX-105.3,PX-104.7,PZ-72,PZ+72,0],[PX+104.7,PX+105.3,PZ-72,PZ+72,0],[PX-105,PX-10,PZ+71.7,PZ+72.3,0],[PX+10,PX+105,PZ+71.7,PZ+72.3,0]],0,0,0);
    const t=canvasTex(512,160,(q,w,h)=>{q.fillStyle='#22313f';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 50px sans-serif';q.textAlign='center';q.fillText('패트리어트 방공 포대',w/2,66);q.fillStyle='#f2c230';q.font='bold 34px sans-serif';q.fillText('방공구역 · 인가자 외 출입 통제',w/2,122);});
    const t2=canvasTex(512,160,(q,w,h)=>{q.fillStyle='#22313f';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='bold 50px sans-serif';q.textAlign='center';q.fillText('사드(THAAD) 포대',w/2,66);q.fillStyle='#f2c230';q.font='bold 34px sans-serif';q.fillText('방공구역 · 인가자 외 출입 통제',w/2,122);});
    for(const [tx,sx] of[[t,PX-30],[t2,PX+30]]){const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,1.9),new THREE.MeshBasicMaterial({map:tx}));sg.position.set(sx,2.4,PZ+72.4);scene.add(sg);box(.12,1.6,.12,steelM,sx-2,.8,PZ+72.4);box(.12,1.6,.12,steelM,sx+2,.8,PZ+72.4);}
    const gh=grp(PX-16,PZ+78,0);box(2.4,2.6,2.4,M(0x8f8a76,.85,0),0,1.3,0,gh);box(2.8,.2,2.8,odD,0,2.7,0,gh);box(2.42,.8,1.6,glassD,0,1.8,.2,gh);all(gh);addCells([[-1.3,1.3,-1.3,1.3,0]],PX-16,PZ+78,0);
    const bar=box(8,.1,.1,M(0xd23a2a,.5,.2),PX-5,1,PZ+76);}
  }
// ================= 기지 차량 · 사람 · 육군 기갑부대 =================
const VEH=[],PPL=[],FLAGS=[],_pv=new THREE.Vector3();
const vM={olive:M(0x4a5233,.75,.2),oliveD:M(0x30351f,.8,.15),tire:M(0x0b0b0b,.9,0,{envMapIntensity:.3}),hub:M(0x2c2f28,.6,.3),glass:M(0x16202a,.08,.85),yel:M(0xd9a81c,.55,.2),
  white:M(0xdfe2e2,.45,.2),blue:M(0x1f4f8f,.5,.2),steel:M(0x7d8287,.4,.7),red:M(0xb3261e,.5,.2),canvas:M(0x5d5f3e,.95,0),bomb:M(0x56603f,.6,.3),
  light:new THREE.MeshStandardMaterial({color:0xfff2c8,emissive:0x443818,roughness:.3}),amber:new THREE.MeshStandardMaterial({color:0x553300,emissive:0xffa21a,emissiveIntensity:1.6})};
const armyCamoT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#55603d';g.fillRect(0,0,w,h);const C=['#3b4428','#6b6a45','#2a2d20','#7a7454'];for(let i=0;i<1400;i++){g.fillStyle=C[i%4];const x=(Math.random()*w/8|0)*8,y=(Math.random()*h/8|0)*8;g.fillRect(x,y,8*(1+(Math.random()*3|0)),8*(1+(Math.random()*2|0)));}},[1,1]);
const tankCamoT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#4f5a35';g.fillRect(0,0,w,h);const C=['#2b2e21','#6e5a3a','#3e4a2a'];for(let i=0;i<60;i++){g.fillStyle=C[i%3];g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+(Math.random()-.5)*190,y+(Math.random()-.5)*120);g.closePath();g.fill();}speck(g,w,h,4000,.1);},[1,1]);
const tankM=M(0xffffff,.78,.2,{map:tankCamoT}),armyM=M(0xffffff,.85,0,{map:armyCamoT});
const G=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;scene.add(g);return g;};
const shade=g=>g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});
function vWheel(g,x,z,r=.5,w=.35){const t=cyl(r,r,w,vM.tire,16);t.rotation.z=PI/2;t.position.set(x,r,z);g.add(t);const h=cyl(r*.55,r*.55,w+.02,vM.hub,8);h.rotation.z=PI/2;h.position.set(x,r,z);g.add(h);}
function vCab(g,z,w,h,mat,len=2,y=.75){box(w,h,len,mat,0,y+h/2,z,g);const ws=new THREE.Mesh(new THREE.PlaneGeometry(w-.25,h*.42),vM.glass);ws.position.set(0,y+h*.68,z+len/2+.01);g.add(ws);
  for(const sd of[-1,1]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(len*.45,h*.38),vM.glass);sw.position.set(sd*(w/2+.01),y+h*.68,z+len*.15);sw.rotation.y=sd*PI/2;g.add(sw);
    box(.2,.12,.05,vM.light,sd*(w/2-.32),y+.28,z+len/2+.02,g);box(.05,.3,.18,vM.oliveD,sd*(w/2+.22),y+h*.72,z+len*.38,g);}
  box(w+.08,.22,.22,vM.oliveD,0,y+.06,z+len/2+.1,g);}
const textPlane=(txt,w,h,bg,fg,font)=>{const t=canvasTex(512,Math.round(512*h/w),(q,W,H)=>{q.fillStyle=bg;q.fillRect(0,0,W,H);q.fillStyle=fg;q.font=font||`bold ${H*.55|0}px sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(txt,W/2,H/2+2);});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));};
// 항공유 급유차 (6×6 탱크로리)
function fuelTruck(){const g=G(0,0);box(1.0,.35,8,vM.oliveD,0,.85,-.6,g);vCab(g,2.4,2.4,1.7,vM.olive,1.9);
  const tk=new THREE.Mesh(new THREE.CylinderGeometry(1,1,5.2,24),vM.olive);tk.rotation.x=PI/2;tk.scale.set(1.15,1,1);tk.position.set(0,2.0,-1.75);g.add(tk);
  for(const z of[-4.35,.85]){const e=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,PI*2,0,PI/2),vM.olive);e.scale.set(1.15,.25,1);e.rotation.x=z<0?-PI/2:PI/2;e.position.set(0,2.0,z);g.add(e);}
  for(const sd of[-1,1]){const tp=textPlane('항공유 JP-8 · 화기엄금',4,.45,'#d9a81c','#111');tp.position.set(sd*1.17,2.1,-1.75);tp.rotation.y=sd*PI/2;g.add(tp);}
  box(2.2,1.1,.9,vM.oliveD,0,1.45,-4.9,g);const reel=cyl(.45,.45,1.6,vM.steel,16);reel.rotation.z=PI/2;reel.position.set(0,1.55,-4.9);g.add(reel);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,2.75,2.4);g.add(bc);
  vWheel(g,-1.05,2.6,.55);vWheel(g,1.05,2.6,.55);for(const z of[-2.6,-3.8]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}shade(g);return g;}
// 무장 적재차량(MJ-1 '재머') + 폭탄 트레일러
function loaderVeh(){const g=G(0,0);box(1.5,.7,3.2,vM.yel,0,.75,0,g);box(1.3,.5,1.1,vM.oliveD,0,1.25,-.9,g);box(.5,.08,.5,vM.oliveD,0,1.55,-.9,g);
  const arm=box(.3,.3,2.4,vM.yel,0,1.0,2.4,g);arm.rotation.x=.1;box(1.1,.12,.7,vM.steel,0,.95,3.5,g);for(const sd of[-1,1])box(.08,.25,.7,vM.steel,sd*.5,1.05,3.5,g);
  vWheel(g,-.7,1.0,.35,.3);vWheel(g,.7,1.0,.35,.3);vWheel(g,-.7,-1.1,.35,.3);vWheel(g,.7,-1.1,.35,.3);box(.08,.08,1,vM.steel,0,.5,-2.1,g);shade(g);return g;}
function bombTrailer(){const g=G(0,0);box(1.3,.12,3.0,vM.oliveD,0,.55,0,g);box(.08,.08,.9,vM.steel,0,.5,2.0,g);for(const z of[-1,1])for(const sd of[-1,1])vWheel(g,sd*.62,z,.25,.2);
  for(const sd of[-.33,.33]){const b=cyl(.2,.2,2.3,vM.bomb,14);b.rotation.x=PI/2;b.position.set(sd,.9,0);g.add(b);const n=new THREE.Mesh(new THREE.ConeGeometry(.2,.5,14),vM.bomb);n.rotation.x=PI/2;n.position.set(sd,.9,1.4);g.add(n);
    for(let k=0;k<4;k++){const f=box(.02,.32,.3,vM.bomb,sd,.9,-1.2,g);f.rotation.z=k*PI/4;}box(.42,.04,.06,vM.yel,sd,.9,.9,g);}shade(g);return g;}
// 조종사 수송 승합차
function crewVan(){const g=G(0,0);box(2.0,1.75,5.0,vM.white,0,1.35,0,g);box(1.96,.6,1.2,vM.white,0,.75,2.9,g);
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.75,.75),vM.glass);ws.position.set(0,1.85,2.51);ws.rotation.x=-.35;g.add(ws);
  for(const sd of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.6),vM.glass);w.position.set(sd*1.01,1.75,-.1);w.rotation.y=sd*PI/2;g.add(w);
    box(.02,.16,4.9,vM.blue,sd*1.01,1.15,0,g);const t=textPlane('대한민국 공군',1.8,.32,'#dfe2e2','#1f4f8f');t.position.set(sd*1.015,1.42,.6);t.rotation.y=sd*PI/2;g.add(t);box(.2,.12,.05,vM.light,sd*.7,.85,3.51,g);}
  for(const z of[1.7,-1.6]){vWheel(g,-.9,z,.38,.25);vWheel(g,.9,z,.38,.25);}shade(g);return g;}
// 유도 차량 (FOLLOW ME)
function followMe(){const g=G(0,0);box(1.9,.8,4.8,vM.yel,0,.95,0,g);box(1.85,.8,1.8,vM.yel,0,1.75,.6,g);const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.6),vM.glass);ws.position.set(0,1.8,1.51);g.add(ws);
  const sg=textPlane('FOLLOW ME',1.7,.45,'#111','#f2c230');sg.position.set(0,2.6,.3);g.add(sg);const sg2=sg.clone();sg2.rotation.y=PI;g.add(sg2);box(1.4,.12,.25,vM.amber,0,2.25,.6,g);
  for(const z of[1.5,-1.5]){vWheel(g,-.85,z,.38,.25);vWheel(g,.85,z,.38,.25);}shade(g);return g;}
// 육군 카고 트럭 (덮개 씌운 적재함)
function armyTruck(){const g=G(0,0);box(1.0,.4,7,vM.oliveD,0,.9,-.5,g);vCab(g,2.5,2.4,1.6,armyM,1.9,.85);
  box(2.4,.5,4.6,armyM,0,1.45,-1.6,g);const cv=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.2,4.6,16,1,false,0,PI),vM.canvas);cv.rotation.set(PI/2,0,PI/2);cv.scale.set(1,1,.85);cv.position.set(0,1.7,-1.6);g.add(cv);
  box(2.4,1.0,4.6,vM.canvas,0,2.1,-1.6,g);vWheel(g,-1.05,2.5,.55);vWheel(g,1.05,2.5,.55);for(const z of[-1.9,-3.1]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}shade(g);return g;}
// K2 전차: 궤도 · 6쌍 보기륜 · 사이드 스커트 · 경사 장갑 · 각진 포탑 · 120mm 55구경장 주포
function k2Tank(x,z,ry,turret=0){const g=G(x,z,ry),D=M(0x1f221a,.85,.1);
  for(const sd of[-1,1]){box(.66,.9,7.4,D,sd*1.6,.47,0,g);for(let i=0;i<6;i++){const w=cyl(.36,.36,.5,M(0x2c2f24,.7,.2),14);w.rotation.z=PI/2;w.position.set(sd*1.6,.4,-2.8+i*1.12);g.add(w);}
    const sp=cyl(.42,.42,.55,D,12);sp.rotation.z=PI/2;sp.position.set(sd*1.6,.75,-3.45);g.add(sp);box(.1,.75,6.6,tankM,sd*1.95,1.05,.3,g);}
  box(3.3,.72,6.6,tankM,0,1.28,0,g);const gl=box(3.3,.12,1.8,tankM,0,1.35,3.75,g);gl.rotation.x=-.32;const lp=box(3.2,.12,.9,tankM,0,.95,4.45,g);lp.rotation.x=.9;
  box(3.1,.3,2.2,tankM,0,1.75,-2.3,g);for(let i=0;i<6;i++)box(2.6,.04,.12,D,0,1.91,-3.2+i*.32,g);
  for(const sd of[-1,1])box(.2,.12,.06,vM.light,sd*1.3,1.5,3.3,g);
  const T=new THREE.Group();T.position.set(0,1.62,.3);T.rotation.y=turret;g.add(T);
  box(2.9,.82,3.1,tankM,0,.42,0,T);for(const sd of[-1,1]){const ch=box(.9,.8,1.5,tankM,sd*1.0,.42,1.85,T);ch.rotation.y=-sd*.42;}
  box(2.5,.7,1.7,tankM,0,.4,-2.25,T);box(2.6,.45,.12,D,0,.45,-3.12,T);
  box(.9,.62,.7,tankM,0,.45,1.75,T);const br=cyl(.09,.12,6.6,M(0x3b4128,.6,.35),14);br.rotation.x=PI/2;br.position.set(0,.45,5.3);T.add(br);
  for(let i=0;i<3;i++){const sl=cyl(.14,.14,.9,tankM,14);sl.rotation.x=PI/2;sl.position.set(0,.45,3.0+i*1.25);T.add(sl);}const mz=box(.16,.16,.2,D,0,.62,8.4,T);
  const cs=cyl(.2,.2,.55,D,12);cs.position.set(.75,1.05,.45);T.add(cs);box(.42,.38,.5,D,.75,1.45,.45,T);box(.5,.32,.55,D,-.95,.95,1.0,T);
  for(const hx of[.75,-.6]){const h=cyl(.36,.36,.08,tankM,16);h.position.set(hx,.86,-.5);T.add(h);}
  for(const sd of[-1,1])for(let i=0;i<4;i++){const sm=cyl(.07,.07,.3,D,8);sm.rotation.z=PI/2+sd*.4;sm.position.set(sd*1.35,.75,1.0-i*.22);T.add(sm);}
  for(const ax of[-.9,-1.1]){const an=cyl(.012,.012,2.6,D,4);an.position.set(ax,2.0,-2.6);T.add(an);}
  const mg=cyl(.04,.04,1.1,D,6);mg.rotation.x=PI/2;mg.position.set(.75,1.0,1.2);T.add(mg);shade(g);addCells([[-1.95,1.95,-3.8,4.8,0]],x,z,ry);return g;}
// ---- 소방대 · 공병대대 (정비고 동쪽, 옛 관제탑 자리): 기지가 피탄되면 소방차가 먼저 불을 끄고 공병대대가 패인 곳을 메워 복구
function fireTruck(){const g=G(0,0),R=M(0xc0221a,.45,.25),W=vM.white;
  box(2.5,2.0,6.4,R,0,1.8,-1.3,g);vCab(g,2.9,2.5,1.7,R,1.6,.85);box(2.52,.2,6.4,W,0,1.3,-1.3,g);
  for(const sd of[-1,1])for(let i=0;i<3;i++)box(.04,1.2,1.7,M(0x8a8f94,.4,.6),sd*1.27,1.9,-3.6+i*2.0,g);
  const tur=cyl(.2,.2,.5,vM.steel,10);tur.position.set(0,3.05,1.0);g.add(tur);const nz=cyl(.09,.13,1.7,vM.steel,10);nz.rotation.x=PI/2-.35;nz.position.set(0,3.35,1.7);g.add(nz);
  for(const sd of[-1,1]){box(.5,.14,.2,M(0x330000,.3,0,{emissive:0xff2a1a,emissiveIntensity:1.4}),sd*.75,2.67,2.9,g);const t=textPlane('119 소방대',2.6,.5,'#c0221a','#fff');t.position.set(sd*1.27,2.45,-1.4);t.rotation.y=sd*PI/2;g.add(t);}
  for(const z of[2.3,-2.0,-3.6]){vWheel(g,-1.15,z,.58,.4);vWheel(g,1.15,z,.58,.4);}shade(g);return g;}
function dumpTruck(){const g=G(0,0),Y=M(0xd9a81c,.5,.2);box(1.0,.4,6.4,vM.oliveD,0,.9,-.6,g);vCab(g,2.3,2.4,1.6,vM.olive,1.8,.85);
  box(2.4,1.2,3.8,Y,0,1.85,-1.7,g);box(2.2,.5,3.4,M(0x7a6a52,1,0),0,2.4,-1.8,g);
  for(const sd of[-1,1]){const t=textPlane('공병대대',2.4,.42,'#d9a81c','#111');t.position.set(sd*1.21,1.85,-1.7);t.rotation.y=sd*PI/2;g.add(t);}
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,2.6,2.3);g.add(bc);
  vWheel(g,-1.05,2.4,.55);vWheel(g,1.05,2.4,.55);for(const z of[-2.0,-3.2]){vWheel(g,-1.05,z,.55);vWheel(g,1.05,z,.55);}shade(g);return g;}
function wheelLoader(){const g=G(0,0),Y=M(0xd9a81c,.5,.2);box(2.0,1.0,4.2,Y,0,1.25,-.4,g);box(1.5,1.4,1.5,Y,0,2.45,-.7,g);
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.9),vM.glass);ws.position.set(0,2.6,.06);g.add(ws);
  for(const sd of[-1,1]){const a=box(.18,.18,2.4,Y,sd*.8,1.3,2.0,g);a.rotation.x=.25;}box(2.5,.9,.9,vM.steel,0,.65,3.3,g);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(0,3.25,-.7);g.add(bc);
  for(const z of[1.2,-1.5]){vWheel(g,-1.1,z,.75,.5);vWheel(g,1.1,z,.75,.5);}shade(g);return g;}
{building(526,20,34,9,18,12,2);building(586,20,30,9,18,10,2);
  for(let i=0;i<3;i++){const dx=515+i*11;box(8.6,6,.15,M(0xb52a20,.5,.2),dx,3,29.1);for(let k=0;k<10;k++)box(8.6,.05,.17,M(0x7a1a14,.6,0),dx,.4+k*.6,29.12);}
  const s1=textPlane('제11전투비행단 소방대 · FIRE RESCUE',22,1.5,'#b52a20','#fff');s1.position.set(526,7.6,29.06);scene.add(s1);
  const s2=textPlane('공병대대 · CIVIL ENGINEER',20,1.5,'#3a4a2a','#f2c230');s2.position.set(586,7.6,29.06);scene.add(s2);
  for(const [x,z,r] of[[608,48,3.5],[616,56,2.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(r,r*.8,14),M(0x9a8a68,1,0));m.position.set(x,r*.4,z);m.receiveShadow=m.castShadow=true;scene.add(m);}
  for(let i=0;i<4;i++)box(3,.12,1.6,vM.steel,600,.06+i*.13,62);
  line(505,32,505,70,.3,yLineM,-.01);line(610,32,610,70,.3,yLineM,-.01);}
const TEAM=(n,L)=>({n,job:null,out:false,veh:L.map(([g,x,z])=>{g.position.set(x,0,z);return {g,home:[x,z],moving:false};})});
const FTEAM=TEAM('소방대',[[fireTruck(),518,42],[fireTruck(),532,42]]),ETEAM=TEAM('공병대대',[[dumpTruck(),578,42],[wheelLoader(),592,42]]);
// 소방대 · 공병대대 앞 잔디 → 콘크리트 주기장 (소방차 · 공병 장비 대기선)
pave(585,46,180,36,concMat(180,36),-.0156);
// 공병대대 앞 중장비: 덤프트럭 · 굴착기(포크레인) · 기중기(크레인 차)
function excavator(){const g=G(0,0),Y=M(0xe0a81c,.5,.25),K=M(0x22252a,.8,.2);
  for(const sd of[-1,1]){box(.7,.9,4.6,K,sd*1.25,.45,0,g);for(let i=0;i<5;i++){const w=cyl(.32,.32,.72,M(0x3a3d40,.7,.3),12);w.rotation.z=PI/2;w.position.set(sd*1.25,.42,-1.7+i*.85);g.add(w);}}
  const up=new THREE.Group();up.position.y=1.0;up.rotation.y=.5;g.add(up);box(2.6,1.1,3.4,Y,0,.65,-.5,up);box(2.4,.8,1.2,K,0,.6,-2.0,up);
  box(1.0,1.6,1.3,Y,-.75,1.95,.6,up);const ws=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.1),vM.glass);ws.position.set(-.75,2.05,1.26);up.add(ws);
  const b1=box(.45,.6,4.4,Y,.45,2.6,2.4,up);b1.rotation.x=-.55;const b2=box(.38,.5,3.2,Y,.45,3.0,5.0,up);b2.rotation.x=.75;const bk=box(1.2,.9,.9,K,.45,1.35,5.9,up);bk.rotation.x=.4;
  const cy=cyl(.12,.12,2.6,vM.steel,8);cy.rotation.x=PI/2-.6;cy.position.set(.45,2.0,1.6);up.add(cy);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(-.75,2.85,.6);up.add(bc);shade(g);return g;}
function mobileCrane(){const g=G(0,0),Y=M(0xe0a81c,.5,.25),K=M(0x26292d,.7,.3),W=M(0xd8d8d0,.5,.3);
  box(2.5,1.0,11,Y,0,1.25,0,g);box(2.5,1.9,1.9,Y,-.1,2.1,4.7,g);const ws=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.0),vM.glass);ws.position.set(-.6,2.4,5.66);g.add(ws);
  for(const z of[-4,-2.5,-1,2.5,4])for(const sd of[-1,1])vWheel(g,sd*1.15,z,.62,.5);
  for(const z of[-4.6,3.4])for(const sd of[-1,1]){box(1.6,.25,.3,K,sd*1.9,.75,z,g);box(.6,.1,.6,K,sd*2.6,.05,z,g);box(.18,.8,.18,K,sd*2.6,.4,z,g);}
  const tt=new THREE.Group();tt.position.set(0,1.75,-2.6);tt.rotation.y=.15;g.add(tt);box(2.3,1.3,3.4,Y,0,.65,0,tt);box(2.2,.9,1.1,K,0,.45,-1.8,tt);box(.9,1.4,1.3,Y,1.0,1.4,1.1,tt);
  const bm=new THREE.Group();bm.position.set(0,1.4,.4);bm.rotation.x=-.42;tt.add(bm);box(1.0,.9,9,W,0,0,4.5,bm);box(.8,.7,7,W,0,0,11.5,bm);box(.6,.55,5,W,0,0,17,bm);
  const hk=box(.5,.7,.5,K,0,-.6,19.4,bm);const rope=cyl(.03,.03,6,vM.steel,6);rope.position.set(0,-3,19.4);bm.add(rope);
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),vM.amber);bc.position.set(-.1,3.15,4.7);g.add(bc);shade(g);return g;}
{const add=(m,x,z,ry=0)=>{m.position.set(x,0,z);m.rotation.y=ry;extBoxes.push([x-1.8,x+1.8,z-3.6,z+3.6]);return m;};
  add(dumpTruck(),606,45);add(dumpTruck(),615,45);add(excavator(),629,47,-.2);const cr=add(mobileCrane(),648,46,.06);extBoxes.push([645,651,40,52]);
  for(const [cx,cz,r] of[[662,56,3.4],[669,49,2.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(r,r*.8,14),M(0x9a8a68,1,0));m.position.set(cx,r*.4,cz);m.receiveShadow=m.castShadow=true;scene.add(m);}
  const s=textPlane('공병대대 중장비 주기장',9,1.1,'#3a4a2a','#f2c230');s.position.set(630,2.6,30.2);scene.add(s);for(const sx of[-4,4])box(.12,2.6,.12,steelM,630+sx,1.3,30.1);}
// 수송대대 본부 (유류 저장소 서쪽) + 주차장
bldg(922,-28,54,18,3,0,'제251수송비행대대 본부',0xd4ccbc);
{const cars=[0x2b2f36,0xd8d8d8,0x23324a,0x8a8a8a,0x4a5233];for(let i=0;i<6;i++){const g=new THREE.Group();g.position.set(902+i*6.5,0,-8);scene.add(g);box(1.8,.9,4.4,M(cars[i%5],.35,.5),0,.75,0,g);box(1.6,.7,2.2,M(0x1b232b,.1,.8),0,1.45,-.2,g);shadows(g);}
  for(let i=0;i<7;i++)line(899+i*6.5,-11,899+i*6.5,-5,.15,wLineM,-.01);}
// C-17 뒤쪽 진입 유도로 (계류장 북쪽): 귀환한 C-17이 뒤로 돌아 들어와 기수를 유도로 쪽으로 두고 주기
pave(800,47,224,26,asphMat(224,26),-.0157);line(714,TWZ-28,714,62,.3,yLineM,-.009);line(734,44,866,44,.3,yLineM,-.009);
// 방공포병대대 본부 (패트리어트 포대 앞, 동쪽 콘크리트)
bldg(1250,96,62,20,3,0,'방공포병대대 본부 · 작전통제소',0xcfc8b6);
{box(.5,22,.5,steelM,1286,11,90);for(const y of[14,18,21])box(2.6,.12,.12,steelM,1286,y,90);const dsh=new THREE.Mesh(new THREE.SphereGeometry(1.4,16,10,0,PI*2,0,PI/2),M(0xe8e8e2,.5,.2));dsh.rotation.x=-PI/2;dsh.position.set(1258,11.8,92);scene.add(dsh);
  for(let i=0;i<3;i++){const t=armyTruck();t.position.set(1206+i*5,0,121);t.rotation.y=PI;extBoxes.push([1204+i*5,1208+i*5,117,125]);}
  const fp=cyl(.12,.16,12,steelM,8);fp.position.set(1222,6,110);scene.add(fp);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.1),new THREE.MeshStandardMaterial({map:canvasTex(256,170,(g,W,Hh)=>{g.fillStyle='#fff';g.fillRect(0,0,W,Hh);g.save();g.translate(W/2,Hh/2);g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,42,PI,0);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,42,0,PI);g.fill();g.restore();g.fillStyle='#111';for(const [ax,ay] of[[40,35],[W-40,35],[40,Hh-35],[W-40,Hh-35]])g.fillRect(ax-14,ay-12,28,24);}),side:THREE.DoubleSide}));fl.position.set(1223.7,10.9,110);scene.add(fl);}
// ---- C-5M 수퍼 갤럭시 (직접 만든 모델): 길이 75.3m · 날개폭 67.9m · 높이 19.8m — 고익 · 후퇴익(하반각) · T꼬리 · CF6 엔진 4발 · 바퀴 28개 · 미 공군 AMC 회색
// 기수는 +z. 동체는 단면(위 · 아래 높이 · 폭)을 앞뒤로 이어 붙인 매끈한 곡면, 날개 · 꼬리날개는 NACA 익형을 이어 붙여 만듦
const AF=(()=>{const n=14,t=u=>5*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4),P=[];for(let i=n;i>=0;i--){const u=(1-Math.cos(PI*i/n))/2;P.push([u,t(u)]);}for(let i=1;i<n;i++){const u=(1-Math.cos(PI*i/n))/2;P.push([u,-t(u)]);}return P;})();
function loftMesh(S,map,mat,uvf){const R=AF.length,pos=[],uv=[],idx=[];
  for(const s of S)for(const [u,v] of AF){const p=map(s,u,v);pos.push(...p);uv.push(...uvf(p));}
  for(let k=0;k<S.length-1;k++)for(let i=0;i<R;i++){const a=k*R+i,b=k*R+(i+1)%R,c=(k+1)*R+i,d=(k+1)*R+(i+1)%R;idx.push(a,c,b,b,c,d);}
  for(const k of[0,S.length-1]){const base=pos.length/3;let cx=0,cy=0,cz=0;for(let i=0;i<R;i++){cx+=pos[(k*R+i)*3];cy+=pos[(k*R+i)*3+1];cz+=pos[(k*R+i)*3+2];}pos.push(cx/R,cy/R,cz/R);uv.push(0,0);for(let i=0;i<R;i++)idx.push(base,k*R+i,k*R+(i+1)%R);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;return m;}
let C5MAT=null;const C5S=[];
function c5Galaxy(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  if(!C5MAT){const pan=canvasTex(1024,512,(q,w,h)=>{q.fillStyle="#8a9096";q.fillRect(0,0,w,h);q.strokeStyle="rgba(38,42,46,.38)";q.lineWidth=1.3;
      for(let i=0;i<=w;i+=w/40){q.beginPath();q.moveTo(i,0);q.lineTo(i,h);q.stroke();}for(let j=0;j<=h;j+=h/8){q.beginPath();q.moveTo(0,j);q.lineTo(w,j);q.stroke();}
      q.fillStyle='rgba(34,38,42,.22)';for(let i=0;i<w;i+=w/40)for(let j=0;j<h;j+=6)q.fillRect(i+3,j,1.4,1.4);
      for(let i=0;i<14;i++){q.fillStyle=`rgba(${100+Math.random()*30|0},${106+Math.random()*30|0},${112+Math.random()*30|0},.25)`;q.fillRect(Math.random()*w,Math.random()*h,w/40*(1+Math.random()*3),h/8);}
      stain(q,w,h,22,'rgba(58,60,58,A)',.12);speck(q,w,h,5000,.05);});
    C5MAT={skin:M(0xffffff,.55,.32,{map:pan,side:THREE.DoubleSide}),dark:M(0x34383c,.6,.35),glass:M(0x0f1820,.06,.9,{envMapIntensity:1.4}),tire:M(0x0d0d0d,.92,0),hub:M(0x9aa0a4,.4,.6),
      inlet:M(0x15181b,.5,.6),lip:M(0xc8ccd0,.3,.8),hot:M(0x5a524a,.45,.75),strut:M(0xb9bec2,.35,.7),walk:M(0x4a4f54,.7,.2)};}
  const C=C5MAT,ZT=-37.6,ZN=37.7;
  // 동체 단면: [반폭, 바닥 높이, 지붕 높이] — 무릎 꿇는 착륙장치라 바닥이 낮음 · 뒤는 위로 솟는 꼬리 원뿔 · 앞은 둥근 기수(바이저)
  // 기수(z 27~): 평평한 지붕 → 조종석 앞유리에서 가파르게 꺾임(u .4~.58) → 그 아래 완만하고 길게 뾰족해짐. 바닥은 평평하다 앞에서 올라감. 평면도는 일찍부터 좁아져 끝이 뾰족
  const sec=zz=>{if(zz>=27){const u=Math.min(1,(zz-27)/(ZN-27)),cl=v=>Math.max(0,Math.min(1,v)),sm=v=>v*v*(3-2*v);
      const yc=5.6,el=v=>Math.sqrt(Math.max(0,1-v*v)),yt=u<.45?10.25-.2*sm(cl(u/.45)):u<.6?10.05-1.15*((u-.45)/.15):yc+(8.9-yc)*el((u-.6)/.4);   // 사진 기준: 평평한 지붕 → 가파른 조종석 앞유리 → 둥글게 내려오는 뭉툭한 바이저 기수
      return [3.55*Math.pow(Math.max(0,1-Math.pow(cl((u-.15)/.85),2.4)),.5),yc-(yc-2.05)*Math.pow(Math.max(0,1-Math.pow(cl((u-.25)/.75),2.2)),.5),yt];}   // 실제 C-5 기수: 바닥은 거의 평평하다가 끝에서 둥글게 올라가고, 윗선은 조종석 창 뒤에서 완만히 → 창 앞에서 둥글게 내려와 뭉툭한 기수 끝이 동체 가운데보다 약간 낮음
    if(zz>=-14)return [3.55,2.05,10.25];const t=(-14-zz)/(-14-ZT);return [3.55*(1-.82*Math.pow(t,1.15)),2.05+6.6*Math.pow(t,1.25),10.25-.9*t];};
  const E=2/2.4,NS=110,NR=40,pos=[],uv=[],idx=[];
  for(let i=0;i<=NS;i++){const s=i/NS,zz=ZT+(ZN-ZT)*(.5-.5*Math.cos(PI*s)),[a,yb,yt]=sec(zz),yc=(yb+yt)/2,hh=(yt-yb)/2,E1=zz<27?E:2/(2.4-.5*Math.min(1,(zz-27)/(ZN-27)));   // 기수 끝으로 갈수록 둥근 단면
    for(let j=0;j<=NR;j++){const th=j/NR*PI*2,c=Math.cos(th),sn=Math.sin(th);pos.push(a*Math.sign(c)*Math.pow(Math.abs(c),E1),yc+hh*Math.sign(sn)*Math.pow(Math.abs(sn),E1),zz);uv.push((zz-ZT)/9,j/NR*3);}}
  for(let i=0;i<NS;i++)for(let j=0;j<NR;j++){const p=i*(NR+1)+j,q=p+NR+1;idx.push(p,p+1,q,q,p+1,q+1);}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));fg.setIndex(idx);fg.computeVertexNormals();
  const fus=new THREE.Mesh(fg,C.skin);fus.castShadow=fus.receiveShadow=true;g.add(fus);
  const tc=new THREE.Mesh(new THREE.SphereGeometry(.68,12,8),C.skin);tc.scale.set(1,.55,1.4);tc.position.set(0,9,ZT);g.add(tc);
  const surf=(zz,y,sd)=>{const [a,yb,yt]=sec(zz),yc=(yb+yt)/2,hh=(yt-yb)/2,sv=Math.min(.999,Math.pow(Math.abs(y-yc)/hh,1/E)),cv=Math.sqrt(1-sv*sv);return sd*a*Math.pow(cv,E);};
  const decalM=(tex)=>new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  // 조종석 창 (기수 위 경사면) · 옆창 · 바이저 이음선
  {const z0=33.0,[a,yb,yt]=sec(z0),yc=(yb+yt)/2,hh=(yt-yb)/2,dt=(sec(z0+.2)[2]-sec(z0-.2)[2])/.4,da=(sec(z0+.2)[0]-sec(z0-.2)[0])/.4;
    for(const deg of[58,69,80,91,102,113,124]){const th=deg*PI/180,c=Math.cos(th),sn=Math.sin(th),px=a*Math.sign(c)*Math.pow(Math.abs(c),E),py=yc+hh*Math.pow(sn,E),n=new THREE.Vector3(px/(a*a+.01),(py-yc)/(hh*hh+.01),-dt*sn/(hh+.01)-da*Math.abs(c)/(a+.01)).normalize();
      const wp=new THREE.Mesh(new THREE.PlaneGeometry(.78,.62),C.glass);wp.position.set(px+n.x*.04,py+n.y*.04,z0+n.z*.04);wp.lookAt(wp.position.x+n.x,wp.position.y+n.y,wp.position.z+n.z);g.add(wp);}
    for(const sd of[-1,1])for(const zz of[31.4,30.3]){const y=8.6,px=surf(zz,y,sd);const wp=new THREE.Mesh(new THREE.PlaneGeometry(.7,.5),C.glass);wp.position.set(px+sd*.05,y,zz);wp.rotation.y=sd*PI/2;g.add(wp);}
    const ring=[];for(let j=0;j<=48;j++){const th=j/48*PI*2,[a2,yb2,yt2]=sec(27.4),c=Math.cos(th),sn=Math.sin(th);ring.push(new THREE.Vector3(a2*1.003*Math.sign(c)*Math.pow(Math.abs(c),E),(yb2+yt2)/2+(yt2-yb2)/2*1.003*Math.sign(sn)*Math.pow(Math.abs(sn),E),27.4));}
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring),new THREE.LineBasicMaterial({color:0x2a2e32})));
    // 조종석 위 공중급유 리셉터클(UARRSI) + 흰 유도선 · 기수 아래 앞바퀴실 문 · 기수 끝 피토관
    {const zz=29.2,yt=sec(zz)[2];box(1.1,.07,1.5,C.dark,0,yt+.02,zz,g);for(const sx of[-.35,.35])box(.07,.05,3.4,M(0xe8e8e8,.6,0),sx,yt+.03,zz-2.6,g);
      for(const sd of[-1,1]){const d=box(.06,.9,3.6,C.dark,sd*1.05,sec(27.6)[1]+.2,27.6,g);}
      for(const sd of[-1,1]){const pt=cyl(.04,.04,1.1,C.strut,6);pt.rotation.x=PI/2;pt.position.set(sd*.9,sec(36)[1]+.9,36.2);g.add(pt);}}}
  // 위층(병력 수송칸) 작은 창 · 앞 출입문 · 글씨 · 국적 표지
  for(const sd of[-1,1]){for(let i=0;i<7;i++){const zz=-4-i*2.1,y=8.4,px=surf(zz,y,sd);const wp=new THREE.Mesh(new THREE.CircleGeometry(.2,12),C.glass);wp.position.set(px+sd*.03,y,zz);wp.rotation.y=sd*PI/2;g.add(wp);}
    {const zz=22.5,px=surf(zz,4.3,sd);const dr=box(.06,2.1,1.1,C.dark,px,4.1,zz,g);}
    const tx=canvasTex(1024,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(50,54,58,.9)';q.font='bold 92px sans-serif';q.textAlign='center';q.fillText('U.S. AIR FORCE',w/2,96);});
    const tp=new THREE.Mesh(new THREE.PlaneGeometry(12,1.5),decalM(tx));tp.position.set(sd*(surf(15,7.6,1)+.05),7.6,15);tp.rotation.y=sd*PI/2;g.add(tp);
    const st=new THREE.Mesh(new THREE.PlaneGeometry(3.0,1.3),insTex('uslow'));st.position.set(sd*(surf(-19,7.2,1)+.06),7.2,-19);st.rotation.y=sd*PI/2;g.add(st);}
  // 날개 (고익 · 후퇴각 28° · 하반각 5.5°) + 플랩 트랙 페어링 + 날개 끝 항법등
  const wS=[{x:2.6,y:9.95,z:6.8,c:13.2,t:1.5},{x:12,y:9.05,z:1.8,c:9.8,t:1.05},{x:33.95,y:6.93,z:-9.9,c:4.5,t:.45}];
  for(const sd of[-1,1]){g.add(loftMesh(wS,(s,u,v)=>[sd*s.x,s.y+v*s.t,s.z-u*s.c],C.skin,p=>[p[0]/9,p[2]/9]));
    for(const fx of[7,13,18,24,29]){const zL=6.8-.532*(fx-2.6),yw=9.95-(fx-2.6)*.0963,ch=fx<12?13.2-(fx-2.6)*.36:9.8-(fx-12)*.24;const f=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),C.skin);f.scale.set(1,1,7);f.position.set(sd*fx,yw-.45,zL-ch*.82);g.add(f);}
    const nl=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),glow(sd<0?0x37ff6a:0xff3030,3));nl.position.set(sd*33.95,6.95,-10.6);g.add(nl);
    // 엔진 (CF6-80C2 · 파일런)
    for(const ex of[11.6,21.6]){const zL=6.8-.532*(ex-2.6),yw=9.95-(ex-2.6)*.0963,ny=yw-2.75,nz=zL+1.0;
      const prof=[[.6,-4.4],[1.0,-3.9],[1.1,-3.5],[1.22,-2.4],[1.42,0],[1.5,2.0],[1.47,3.4],[1.36,3.75],[1.22,3.6],[1.2,3.2]].map(([r,y])=>new THREE.Vector2(r,y));
      const lg=new THREE.LatheGeometry(prof,28);lg.rotateX(PI/2);const nac=new THREE.Mesh(lg,C.skin);nac.position.set(sd*ex,ny,nz);nac.castShadow=true;g.add(nac);
      const lip=new THREE.Mesh(new THREE.TorusGeometry(1.36,.09,8,28),C.lip);lip.position.set(sd*ex,ny,nz+3.72);g.add(lip);
      const fan=new THREE.Mesh(new THREE.CircleGeometry(1.2,28),C.inlet);fan.position.set(sd*ex,ny,nz+3.1);g.add(fan);
      const sp=new THREE.Mesh(new THREE.ConeGeometry(.36,.8,16),C.lip);sp.rotation.x=PI/2;sp.position.set(sd*ex,ny,nz+3.45);g.add(sp);
      const cc=new THREE.Mesh(new THREE.ConeGeometry(.55,1.8,16),C.hot);cc.rotation.x=-PI/2;cc.position.set(sd*ex,ny,nz-5.0);g.add(cc);
      const py=box(.36,yw-.45-(ny+1.4),7,C.skin,sd*ex,(yw-.45+ny+1.4)/2,nz-.6,g);py.castShadow=true;}}
  // 꼬리날개 (T꼬리): 수직 꼬리날개 + 꼭대기 수평 꼬리날개 + 총알형 페어링
  g.add(loftMesh([{y:9.4,z:-21,c:13.5,t:1.25},{y:19.25,z:-29.6,c:7.6,t:.75}],(s,u,v)=>[v*s.t,s.y,s.z-u*s.c],C.skin,p=>[p[2]/9,p[1]/9]));
  for(const sd of[-1,1])g.add(loftMesh([{x:0,y:19.3,z:-29.2,c:7.4,t:.7},{x:10.5,y:19.05,z:-33.9,c:3.0,t:.3}],(s,u,v)=>[sd*s.x,s.y+v*s.t,s.z-u*s.c],C.skin,p=>[p[0]/9,p[2]/9]));
  {const bf=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),C.skin);bf.scale.set(.7,.7,4.6);bf.position.set(0,19.35,-31.6);g.add(bf);
    const tt=canvasTex(512,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(48,52,56,.9)';q.font='bold 120px sans-serif';q.textAlign='center';q.fillText('AMC',w/2,120);q.font='bold 64px sans-serif';q.fillText('AF 86-0021',w/2,214);});
    for(const sd of[-1,1]){const tp=new THREE.Mesh(new THREE.PlaneGeometry(4.6,2.3),decalM(tt));tp.position.set(sd*.62,14.2,-27.8);tp.rotation.y=sd*PI/2;tp.rotation.z=0;g.add(tp);}
    const bcn=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),glow(0xff2a1a,4));bcn.position.set(0,10.45,6);g.add(bcn);const bc2=bcn.clone();bc2.position.set(0,1.95,-4);g.add(bc2);}
  // 착륙장치: 동체 옆 주바퀴 페어링(스폰슨) 2개 · 6륜 보기 4조(24륜) + 앞바퀴 4륜 = 28륜
  for(const sd of[-1,1]){const sp=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),C.skin);sp.scale.set(1.25,1.35,10.5);sp.position.set(sd*3.1,2.95,-.4);sp.castShadow=true;g.add(sp);
    for(const bz of[-4.6,3.6]){box(.5,1.6,.5,C.strut,sd*2.7,1.55,bz,g);box(.35,.35,3.4,C.strut,sd*2.7,.66,bz,g);
      for(const dz of[-1.3,0,1.3])for(const wx of[2.15,3.25]){const t=cyl(.62,.62,.46,C.tire,18);t.rotation.z=PI/2;t.position.set(sd*wx,.62,bz+dz);t.castShadow=true;g.add(t);const hb=cyl(.3,.3,.48,C.hub,12);hb.rotation.z=PI/2;hb.position.copy(t.position);g.add(hb);}}}
  box(.32,1.9,.32,C.strut,0,1.45,27.6,g);box(2.6,.3,.3,C.strut,0,.56,27.6,g);for(const wx of[-1.05,-.35,.35,1.05]){const t=cyl(.55,.55,.4,C.tire,16);t.rotation.z=PI/2;t.position.set(wx,.55,27.6);t.castShadow=true;g.add(t);}
  {const cm=M(0xe3b21f,.7,0);for(const [cx,cz] of[[0,28.4],[0,26.8],[2.7,-1.1],[-2.7,-1.1],[2.7,8.6],[-2.7,8.6]])box(cx?1.4:2.8,.3,.35,cm,cx,.15,cz,g);}
  // 땅바닥 그림자 · 충돌 영역 (동체 · 주바퀴)
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(10,76),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-PI/2;sh.position.y=.03;g.add(sh);
  g.userData.gearM=g.children.filter(q=>q.material===C.tire||q.material===C.hub||q.material===C.strut);   // 이륙 후 바퀴 · 다리 숨김
  const c=Math.abs(Math.cos(ry))>.5;extBoxes.push(c?[x-4.4,x+4.4,z-36,z+36]:[x-36,x+36,z-4.4,z+4.4]);C5S.push(g);return g;}
// ---- 이동: 순환 경로 · 정차 · 항공기와 사람에게 양보
function addVeh(g,W,o={}){const P=mkPath(W);const v={g,P,s:0,v:0,o:{},stops:(o.stops||[]).map(([i,d])=>({s:P.ws[i],d,done:false})),wait:o.wait||0,len:o.len||6,w:o.w||2.4,trailers:o.trailers||[],hdg:0};
  if(o.s0)v.s=P.ws[o.s0];VEH.push(v);return v;}
function updVehicles(dt){for(const v of VEH){const P=v.P,L=P[P.length-1][4],p=v.g.position;
    if(v.wait>0){v.wait-=dt;v.v=Math.max(0,v.v-4*dt);}
    else{let vt=pathAt(P,v.s,v.o)[3];
      for(const st of v.stops){let ds=st.s-v.s;if(ds<-1)ds+=L;if(ds<20&&!st.done)vt=Math.min(vt,Math.max(.5,Math.sqrt(2*1.4*Math.max(0,ds))));if(ds<.4&&!st.done){st.done=true;v.wait=st.d;}if(ds>25)st.done=false;}
      const hx=Math.sin(v.hdg),hz=Math.cos(v.hdg);
      for(const a of ACT){if(a.alt>6)continue;const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);if(d<40||(d<110&&dx*hx+dz*hz>0&&Math.abs(dx*hz-dz*hx)<25))vt=0;}
      for(const u of VEH){if(u===v)continue;const q=u.g.position,dx=q.x-p.x,dz=q.z-p.z,al=dx*hx+dz*hz,cr=Math.abs(dx*hz-dz*hx);if(al>0&&al<v.len+12&&cr<3.6)vt=Math.min(vt,Math.max(0,(al-(v.len+u.len)/2-3)*.6));}
      if(!towerMode){const dx=camera.position.x-p.x,dz=camera.position.z-p.z,al=dx*hx+dz*hz;if(Math.hypot(dx,dz)<v.len/2+3||(al>0&&al<v.len/2+7&&Math.abs(dx*hz-dz*hx)<2.2))vt=0;}
      v.v+=Math.max(-3.5*dt,Math.min(1.6*dt,vt-v.v));if(v.v<0)v.v=0;v.s=(v.s+v.v*dt)%L;}
    const q=pathAt(P,v.s,v.o),a=pathAt(P,(v.s+2)%L,{}),b=pathAt(P,(v.s-2+L)%L,{});v.hdg=Math.atan2(a[0]-b[0],a[1]-b[1]);p.set(q[0],0,q[1]);v.g.rotation.y=v.hdg;
    for(const T of v.trailers){const s0=(v.s-T.off+L*4)%L,c=pathAt(P,s0,{}),ta=pathAt(P,(s0+1.5)%L,{}),tb=pathAt(P,(s0-1.5+L)%L,{});T.g.position.set(c[0],0,c[1]);T.g.rotation.y=Math.atan2(ta[0]-tb[0],ta[1]-tb[1]);}}}
// ---- 사람
const pM={skin:M(0xc99a7a,.7,0),boot:M(0x1b1b19,.8,0),olive:M(0x4c5236,.88,0),cover:M(0x2c3529,.9,0),flight:M(0x55543c,.88,0),navy:M(0x283241,.85,0),
  vest:new THREE.MeshStandardMaterial({color:0xc8e43a,emissive:0x273000,roughness:.6}),orange:new THREE.MeshStandardMaterial({color:0xff7a1a,emissive:0x3a1400,roughness:.6}),helm:M(0x3b4128,.6,.2),cap:M(0x2f3a2a,.85,0),whiteH:M(0xe8e8e4,.6,0),gsuit:M(0x8a8458,.85,0)};
const PG={thigh:new THREE.CylinderGeometry(.08,.066,.44,8),shin:new THREE.CylinderGeometry(.062,.048,.44,8),knee:new THREE.SphereGeometry(.066,8,6),boot:new THREE.BoxGeometry(.12,.11,.29),
  hips:new THREE.BoxGeometry(.34,.18,.22),waist:new THREE.BoxGeometry(.32,.2,.2),chest:new THREE.BoxGeometry(.42,.3,.25),shoulder:new THREE.SphereGeometry(.078,8,6),
  uarm:new THREE.CylinderGeometry(.056,.048,.3,8),farm:new THREE.CylinderGeometry(.047,.038,.27,8),elbow:new THREE.SphereGeometry(.05,8,6),hand:new THREE.BoxGeometry(.07,.11,.045),neck:new THREE.CylinderGeometry(.05,.056,.1,8),
  head:new THREE.SphereGeometry(.104,14,12),nose:new THREE.BoxGeometry(.026,.045,.035),earS:new THREE.SphereGeometry(.024,6,5),helm:new THREE.SphereGeometry(.13,14,8,0,PI*2,0,PI/2),
  cap:new THREE.CylinderGeometry(.108,.112,.07,14),brim:new THREE.BoxGeometry(.18,.016,.09),vest:new THREE.BoxGeometry(.445,.46,.27),belt:new THREE.BoxGeometry(.335,.05,.215),
  ear:new THREE.SphereGeometry(.05,8,6),band:new THREE.TorusGeometry(.12,.012,4,12,PI),gs:new THREE.BoxGeometry(.36,.26,.24),wand:new THREE.CylinderGeometry(.028,.028,.46,6),
  rStock:new THREE.BoxGeometry(.05,.1,.25),rBody:new THREE.BoxGeometry(.06,.09,.42),rBar:new THREE.CylinderGeometry(.012,.012,.36,6),rMag:new THREE.BoxGeometry(.035,.17,.07),hair:new THREE.SphereGeometry(.108,12,8,0,PI*2,0,PI/2.2)};
const hairM=M(0x1a1612,.9,0),rifleM=M(0x1f2022,.6,.4),beltM=M(0x2a2a24,.7,.2);
function limb(par,x,y,g1,g2,mat,l1,l2,endG,endM,endP,jG){const A=new THREE.Group();A.position.set(x,y,0);par.add(A);const u=new THREE.Mesh(g1,mat);u.position.y=-l1/2;A.add(u);
  const B=new THREE.Group();B.position.y=-l1;A.add(B);if(jG){const j=new THREE.Mesh(jG,mat);B.add(j);}const l=new THREE.Mesh(g2,mat);l.position.y=-l2/2;B.add(l);const e=new THREE.Mesh(endG,endM);e.position.set(endP[0],-l2+endP[1],endP[2]);B.add(e);return {a:A,b:B,end:e};}
function mkPerson(x,z,ry,o={}){const g=G(x,z,ry),U=o.uni||pM.olive;
  const legs=[-1,1].map(sd=>limb(g,sd*.095,.93,PG.thigh,PG.shin,U,.44,.44,PG.boot,pM.boot,[0,-.03,.05],PG.knee));
  const T=new THREE.Group();T.position.y=.93;g.add(T);const add=(geo,m,x,y,z)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);T.add(q);return q;};
  add(PG.hips,U,0,.05,0);add(PG.waist,U,0,.2,0);add(PG.chest,U,0,.4,0);add(PG.belt,beltM,0,.13,0);
  if(o.vest)add(PG.vest,o.vest,0,.32,0);if(o.gsuit){const q=new THREE.Mesh(PG.gs,pM.gsuit);q.position.y=.78;g.add(q);}
  for(const sd of[-1,1])add(PG.shoulder,U,sd*.22,.51,0);add(PG.neck,pM.skin,0,.6,0);
  const H=new THREE.Group();H.position.y=.72;T.add(H);H.add(new THREE.Mesh(PG.head,pM.skin));H.children[0].scale.set(.92,1.08,1);
  const ns=new THREE.Mesh(PG.nose,pM.skin);ns.position.set(0,-.01,.1);H.add(ns);for(const sd of[-1,1]){const e=new THREE.Mesh(PG.earS,pM.skin);e.position.set(sd*.098,0,0);H.add(e);}
  if(o.helm){const h=new THREE.Mesh(PG.helm,o.helm);h.position.y=.02;H.add(h);}
  else{const hr=new THREE.Mesh(PG.hair,hairM);hr.position.y=.012;H.add(hr);if(!o.bare){const c=new THREE.Mesh(PG.cap,o.capM||pM.cap);c.position.y=.075;H.add(c);const b=new THREE.Mesh(PG.brim,o.capM||pM.cap);b.position.set(0,.05,.1);H.add(b);}}
  if(o.ear){for(const sd of[-1,1]){const e=new THREE.Mesh(PG.ear,pM.orange);e.position.set(sd*.105,0,0);e.scale.set(.6,1,1);H.add(e);}const bd=new THREE.Mesh(PG.band,pM.orange);bd.position.y=.02;bd.rotation.y=PI/2;H.add(bd);}
  const arms=[-1,1].map(sd=>{const L=limb(T,sd*.235,.5,PG.uarm,PG.farm,U,.3,.27,PG.hand,pM.skin,[0,-.06,0],PG.elbow);if(o.wands){const w=new THREE.Mesh(PG.wand,pM.orange);w.position.set(0,-.24,.0);L.end.add(w);}return L;});
  if(o.rifle){const R=new THREE.Group();R.position.set(.06,.32,.2);R.rotation.set(-.15,0,.9);T.add(R);[[PG.rBody,0,0,0],[PG.rStock,0,-.02,-.3],[PG.rMag,0,-.1,.06]].forEach(([q,x,y,z])=>{const m=new THREE.Mesh(q,rifleM);m.position.set(x,y,z);R.add(m);});const br=new THREE.Mesh(PG.rBar,rifleM);br.rotation.x=PI/2;br.position.z=.38;R.add(br);}
  g.traverse(q=>{if(q.isMesh)q.castShadow=true;});const P={g,T,H,legs,arms,ph:Math.random()*10,mode:o.mode||'idle',s:0,v:0,o:{},...o.beh};if(o.rifle&&P.mode==='idle')P.mode='guard';PPL.push(P);return P;}
function walker(P,W,speed=1.35,stops=[]){P.path=mkPath(W);P.speed=speed;P.stops=stops.map(([i,d])=>({s:P.path.ws[i],d,done:false}));P.wait=0;P.mode='walk';return P;}
function pose(P,hl,kl,hr,kr,sl,el,sr,er,lean=0,slz=0,srz=0){const L=P.legs,A=P.arms;L[0].a.rotation.set(hl,0,0);L[0].b.rotation.set(kl,0,0);L[1].a.rotation.set(hr,0,0);L[1].b.rotation.set(kr,0,0);
  A[0].a.rotation.set(sl,0,slz);A[0].b.rotation.set(el,0,0);A[1].a.rotation.set(sr,0,srz);A[1].b.rotation.set(er,0,0);P.T.rotation.x=lean;}
function updPeople(dt){const cx=camera.position.x,cz=camera.position.z,far=towerMode?1e9:220;for(const P of PPL){const g=P.g;
    {const dx=Math.abs(g.position.x-cx),dz=Math.abs(g.position.z-cz),v=dx<far&&dz<far,sh=dx<90&&dz<90;if(P._cv!==v){P._cv=v;for(const c of g.children)c.visible=v;}if(P._sh!==sh){P._sh=sh;g.traverse(q=>{if(q.isMesh)q.castShadow=sh;});}if(!v&&!P.path&&!P.att&&!P.run)continue;}
    if(!P.path&&!P.att&&!P.run&&(Math.abs(g.position.x-cx)>220||Math.abs(g.position.z-cz)>220)){continue;}   // 멀리 있는 정지 인원은 애니메이션 생략
    P.ph+=dt;let walk=0,spd=1.35;
    if(P.path){const L=P.path[P.path.length-1][4],p=g.position;let vt=P.speed;spd=P.speed;
      if(P.wait>0){P.wait-=dt;vt=0;}else for(const st of P.stops||[]){let ds=st.s-P.s;if(ds<-1)ds+=L;if(ds<.3&&!st.done){st.done=true;P.wait=st.d;}if(ds>3)st.done=false;}
      if(!P.run){for(const a of ACT){if(a.alt<6&&Math.hypot(a.x-p.x,a.z-p.z)<45)vt=0;}for(const v of VEH){if(Math.hypot(v.g.position.x-p.x,v.g.position.z-p.z)<v.len/2+2.5)vt=0;}if(!towerMode&&Math.hypot(cx-p.x,cz-p.z)<1.3)vt=0;}
      P.v+=(vt-P.v)*Math.min(1,dt*4);if(P.once){P.s=Math.min(L,P.s+P.v*dt);if(P.s>=L-.05&&P.onEnd){const f=P.onEnd;P.onEnd=null;f(P);}}else P.s=(P.s+P.v*dt)%L;
      if(P.path){const L=P.path[P.path.length-1][4];const q=pathAt(P.path,P.once?Math.min(P.s,L-1e-3):P.s,P.o),a=pathAt(P.path,P.once?Math.min(P.s+.8,L-1e-3):(P.s+.8)%L,{}),b=pathAt(P.path,P.once?Math.max(0,P.s-.8):(P.s-.8+L)%L,{});
      p.set(q[0],q[2]||0,q[1]);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.05)g.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);walk=P.v/1.35;}}
    if(P.att){const v=P.att.v,vg=v.g;g.position.copy(vg.localToWorld(_pv.set(P.att.x,P.att.y||0,P.att.z)));g.rotation.y=vg.rotation.y+(P.att.ry||0);walk=P.att.ride?0:Math.min(1.2,v.v/1.35);}
    let mode=P.mode;if(P.marshalIf)mode=P.marshalIf()?'marshal':'idle';if(P.path||P.att)mode=walk>.05?(spd>2.5?'run':'walk'):(P.att&&!P.att.ride?'work':P.att&&P.att.ride?'sit':(P.restMode||'idle'));
    g.position.y=(P.path?g.position.y:(P.lift||0));
    const t=P.ph,w=Math.min(1.2,walk);
    if(mode==='walk'||mode==='run'){const run=mode==='run',f=run?9.5:(P.march?6.8:6.2),s1=Math.sin(t*f),c1=Math.cos(t*f),A=run?.8:(P.march?.55:.45);
      const kn=x=>Math.max(0,x)*(run?1.5:.85)+.08;pose(P,-A*s1*w,kn(c1)*w,A*s1*w,kn(-c1)*w,(run?.9:P.march?.75:.42)*s1*w,-(run?1.3:.3)-.15*Math.max(0,s1),-(run?.9:P.march?.75:.42)*s1*w,-(run?1.3:.3)-.15*Math.max(0,-s1),run?.28:.04);
      g.position.y+=Math.abs(Math.sin(t*f))*(run?.07:.025)*w;}
    else if(mode==='work'){pose(P,-.05,.1,.05,.1,-1.0+.25*Math.sin(t*2.6),-.6+.3*Math.sin(t*3.1),-.75+.3*Math.sin(t*2.6+1.7),-.7,.18);}
    else if(mode==='kneel'){g.position.y=(P.lift||0)-.42;pose(P,-1.5,1.5,-.05,1.65,-.9+.25*Math.sin(t*2.2),-.8,-.7+.3*Math.sin(t*2.2+1.4),-.9,.25);}
    else if(mode==='marshal'){const k=.5+.5*Math.sin(t*3.2);pose(P,0,.05,0,.05,0,-(.3+k*.9),0,-(.3+k*.9),0,-2.7,2.7);}
    else if(mode==='sit'){g.position.y=(P.lift||0)-.42;pose(P,-1.5,1.5,-1.5,1.5,-.7,-.6,-.7,-.6,-.05);}
    else if(mode==='guard'){pose(P,0,.04,0,.04,-.35,-1.3,-.55,-1.1,0,.15,-.35);}
    else if(mode==='talk'){pose(P,0,.04,.08,.1,.05,-.2,-.35-.35*Math.max(0,Math.sin(t*2.1)),-.9-.3*Math.sin(t*3),0);P.H.rotation.y=.15*Math.sin(t*.7);}
    else if(mode==='climb'){const s1=Math.sin(t*5);pose(P,-.9-.4*s1,1.2,-.9+.4*s1,1.2,-2.4+.4*s1,-.4,-2.4-.4*s1,-.4,.2);}
    else{const b=Math.sin(t*1.3);pose(P,0,.03,0,.03,.04*b,-.12,-.04*b,-.12,.01*b);P.H.rotation.y=.25*Math.sin(t*.31+P.ph*.01);}}}
// 유류 저장소 앞 급유차 주차장 (사령관 배치도): 가로 주차 20칸 = 4줄 × 5대. 1 · 3번째 줄은 동쪽, 2 · 4번째 줄은 서쪽을 봄 → 1·2줄, 3·4줄이 마주 보고 그 사이가 출입 통로
// 차량 사이마다 콘크리트 칸막이. 비행 뒤 급유하러 가는 급유차는 모두 여기서 나가고, 일을 마치면 제 칸으로 돌아옴
const FLOT=[],lotFree=L=>{L.busy=false;L.g.visible=true;},lotTake=()=>{const f=FLOT.filter(l=>!l.busy);if(!f.length)return null;const L=f[(Math.random()*f.length)|0];L.busy=true;L.g.visible=false;return L;};
{const X0=956,X1=1094,Z0=-6,Z1=56;pave((X0+X1)/2,(Z0+Z1)/2,X1-X0,Z1-Z0,concMat(X1-X0,Z1-Z0),-.0158);
  const ROWS=[-.4,8,16.4,24.8,33.2],dvM=M(0xc9c4b6,.9,0);
  [[998,1],[1018.3,-1],[1033.9,1],[1053.7,-1]].forEach(([cx,dir],ci)=>{const lane=ci<2?1008.1:1043.8,mx=cx-dir*.6;
    for(const z of ROWS){const ft=fuelTruck();ft.position.set(cx,0,z);ft.rotation.y=dir*PI/2;FLOT.push({g:ft,x:cx,z,lane,busy:false});extBoxes.push([cx-4.6,cx+4.6,z-1.4,z+1.4]);}
    {const bw=[991.5,1026.2,1026.2,1060.9][ci],fx=cx+dir*4.2;for(let r=1;r<=ROWS.length;r++){const z=ROWS[0]-4.2+r*8.4;box(Math.abs(fx-bw),3.6,.3,dvM,(fx+bw)/2,1.8,z);extBoxes.push([Math.min(fx,bw),Math.max(fx,bw),z-.3,z+.3]);}}
    line(cx+dir*3.9,ROWS[0]-4.2,cx+dir*3.9,ROWS[4]+4.2,.2,wLineM,-.007);});
  for(const lx of[1008.1,1043.8])line(lx,-5,lx,56,.3,yLineM,-.007);
  {const W=M(0xc9c4b6,.9,0);box(69.4,3.6,.3,W,1026.2,1.8,-4.6);for(const x of[991.5,1026.2,1060.9]){box(.3,3.6,42,W,x,1.8,16.4);extBoxes.push([x-.3,x+.3,-4.6,37.4]);}}   // 트럭보다 높은 칸막이 담 (북쪽 · 뒤쪽 · 칸 사이)
  const t=canvasTex(512,96,(g,W,H)=>{g.fillStyle='#1f3a24';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='bold 46px sans-serif';g.textAlign='center';g.fillText('급유차 주차장 · 화기 엄금',W/2,64);});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(7,1.3),new THREE.MeshBasicMaterial({map:t}));s.position.set(1025,2.3,57.5);scene.add(s);box(.12,1.6,.12,steelM,1021.8,.8,57.6);box(.12,1.6,.12,steelM,1028.2,.8,57.6);
  for(const x of[960,1090])box(.35,9,.35,steelM,x,4.5,58);}
// ---- 공군 기지: 차량 배치

{const lv=loaderVeh(),t1=bombTrailer(),t2=bombTrailer();
  const v=addVeh(lv,[[440,72,0,4],[312,72,0,4],[300,58,0,3],[300,-20,0,4],[262,-120,0,4],[150,-190,0,4],[66,-150,0,4],[60,40,0,4],[72,72,0,3],[440,72,0,4.5]],
    {stops:[[3,40],[5,40],[7,30],[0,20]],len:4,w:1.6,trailers:[{g:t1,off:4.3},{g:t2,off:7.8}]});
  mkPerson(0,0,0,{uni:pM.cover,vest:pM.vest,ear:true,beh:{att:{v,x:0,y:.55,z:-.9,ride:true}}});
  [[1.6,-1.2],[-1.6,-3.2],[1.7,-6.2]].forEach(([x,z])=>mkPerson(0,0,0,{uni:pM.cover,vest:pM.vest,ear:true,beh:{att:{v,x,z}}}));}
{const cv=crewVan();const v=addVeh(cv,[[640,45,0,8],[540,58,0,9],[440,95,0,6],[430,128,0,5],[330,131,0,3],[240,128,0,5],[225,100,0,5],[235,70,0,6],[400,63,0,9],[540,60,0,9],[640,45,0,5]],{stops:[[4,22],[0,25]],len:5.2,w:2.1,s0:2});
  mkPerson(0,0,0,{uni:pM.navy,beh:{att:{v,x:.5,y:.15,z:1.6,ride:true}}});}

{const fm=followMe();const v=addVeh(fm,[[-1200,146,0,11],[1200,146,0,11],[1212,152,0,5],[1200,156,0,6],[-1200,156,0,11],[-1212,150,0,5],[-1200,146,0,6]],{len:5,w:2});
  v.beacon=fm;mkPerson(0,0,0,{uni:pM.cover,beh:{att:{v,x:.45,y:.3,z:.5,ride:true}}});}
// ---- 공군 기지: 정비사 · 조종사 · 유도요원 · 경계병
[[-930,92],[-600,92],[-540,112]].forEach(([x,z],i)=>mkPerson(x,z,i*1.3,{uni:pM.cover,vest:pM.vest,ear:true,mode:i===1?'work':'idle'}));
mkPerson(431,113,-PI/2,{uni:pM.flight,gsuit:true,capM:pM.cap,mode:'talk'});mkPerson(433.2,113.3,PI/2,{uni:pM.flight,gsuit:true,mode:'talk'});
[[475,110],[475,110],[600,110],[600,110]].forEach(([x,z],i)=>mkPerson(x+(i%2?2.2:-2.4),z+2,i%2?-PI/2:PI/2,{uni:pM.cover,vest:i<2?pM.vest:null,mode:i%2?'kneel':'work'}));
walker(mkPerson(640,40,0,{uni:pM.olive}),[[640,40,0,1],[560,66,0,1],[470,70,0,1],[440,125,0,1],[380,128,0,1],[440,125,0,1],[470,70,0,1],[560,66,0,1],[640,40,0,1]],1.35,[[4,12],[0,15]]);
walker(mkPerson(-560,48,0,{uni:pM.olive}),[[-560,48,0,1],[-420,48,0,1],[-230,50,0,1],[-66,40,0,1],[-230,50,0,1],[-420,48,0,1],[-560,48,0,1]],1.3,[[3,18],[0,12]]);
walker(mkPerson(450,70,0,{uni:pM.flight,gsuit:true}),[[450,70,0,1],[0,62,0,1],[0,30,0,1],[0,62,0,1],[450,70,0,1]],1.4,[[2,25],[0,20]]);
walker(mkPerson(-850,738.5,0,{uni:pM.cover}),[[-850,738.5,0,1],[-700,738.5,0,1],[-560,738.5,0,1],[-700,738.5,0,1],[-850,738.5,0,1]],1.2,[[1,10],[2,14]]);
mkPerson(-813,737.6,PI,{uni:pM.cover,helm:pM.helm,rifle:true});mkPerson(-790,739,.4,{uni:pM.flight,mode:'talk'});mkPerson(-788.2,739.8,PI+.4,{uni:pM.flight,mode:'talk'});mkPerson(-700,738,PI+.3,{uni:pM.olive,mode:'talk'});mkPerson(-698.4,736.9,-.9,{uni:pM.olive,mode:'talk'});mkPerson(-596,737.5,PI,{uni:pM.cover,mode:'idle'});
walker(mkPerson(-880,690,0,{uni:pM.cover,vest:pM.vest}),[[-880,690,0,1],[-760,690,0,1],[-670,690,0,1],[-580,690,0,1],[-670,690,0,1],[-760,690,0,1],[-880,690,0,1]],1.2,[[1,15],[3,15]]);

/* ---------- 지상 장비 (인스턴싱): 엄체호 · 주기장 · 폭격기 · 수송기 주변 ---------- */
const PROPT={},PROPC=[];
{let rs=20261130;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const pm={olv:M(0x4b5233,.8,.15),olvD:M(0x323823,.8,.15),yel:M(0xc99a1c,.6,.25),gry:M(0x6f7478,.6,.4),gryD:M(0x3e4246,.7,.3),red:M(0xa82a20,.55,.2),blu:M(0x2c4f7a,.6,.3),wht:M(0xd5d7d3,.6,.2),
  blk:M(0x1a1a1a,.8,.1),wood:M(0x8a6a42,.9,0),grn:M(0x3c5a3a,.7,.3),ora:M(0xe0661c,.6,.1),msl:M(0xb9bcbc,.45,.35),band:M(0xd9a81c,.5,.2),brn:M(0x6b4a2a,.6,.2),chr:M(0x9ea3a6,.3,.8)};
const B=(g,w,h,d,m,x,y,z,rx=0,ry=0,rz=0)=>{const q=box(w,h,d,m,x,y,z,g);q.rotation.set(rx,ry,rz);return q;};
const Cy=(g,r1,r2,h,m,x,y,z,rx=0,rz=0,sg=12)=>{const q=cyl(r1,r2,h,m,sg);q.position.set(x,y,z);q.rotation.set(rx,0,rz);g.add(q);return q;};
const Wh=(g,x,z,r=.22,w=.14)=>Cy(g,r,r,w,pm.blk,x,r,z,0,PI/2,10);
const T=(name,fx,fz,f)=>{const g=new THREE.Group();f(g);PROPT[name]={g,fx,fz,P:[]};};
// 미사일 트레일러 (AIM-9 3발)
T('msl',.8,2.3,g=>{B(g,1.3,.1,3.8,pm.olv,0,.5,0);for(const sx of[-.6,.6])B(g,.08,.14,3.8,pm.olv,sx,.6,0);B(g,.1,.1,1.1,pm.olv,0,.45,2.4);for(const sx of[-.55,.55])for(const sz of[-1.4,1.4])Wh(g,sx,sz);
  for(const sz of[-1,1])B(g,1.2,.22,.2,pm.olvD,0,.66,sz);for(const sx of[-.36,0,.36]){Cy(g,.064,.064,2.85,pm.msl,sx,.86,0,PI/2);Cy(g,0,.064,.28,pm.msl,sx,.86,1.56,PI/2);Cy(g,.066,.066,.06,pm.band,sx,.86,1.2,PI/2);Cy(g,.066,.066,.05,pm.brn,sx,.86,-.1,PI/2);
    for(const k of[0,1]){B(g,.01,.3,.22,pm.msl,sx,.86,1.05,0,0,k*PI/2);B(g,.01,.34,.3,pm.msl,sx,.86,-1.25,0,0,k*PI/2);}}});
// 드럼통 4개 (팔레트)
T('drums',.72,.72,g=>{B(g,1.3,.12,1.3,pm.wood,0,.06,0);[[-.31,-.31],[.31,-.31],[-.31,.31],[.31,.31]].forEach(([x,z],i)=>{Cy(g,.29,.29,.88,i===2?pm.olv:pm.blu,x,.56,z,0,0,14);for(const y of[.4,.72])Cy(g,.295,.295,.03,pm.blk,x,y,z,0,0,14);});});
// 지상 발전기 (AGE)
T('age',.95,1.85,g=>{B(g,1.5,1.1,2.6,pm.yel,0,1.0,-.1);B(g,1.54,.1,2.64,pm.blk,0,.42,-.1);for(let i=0;i<6;i++)for(const sd of[-1,1])B(g,.03,.5,.08,pm.blk,sd*.76,1.05,-.9+i*.3);
  Cy(g,.32,.32,.5,pm.blk,0,1.0,1.42,0,PI/2,14);B(g,.12,.12,1,pm.yel,0,.45,1.7);for(const sx of[-.62,.62])for(const sz of[-.9,.8])Wh(g,sx,sz,.26,.16);Cy(g,.06,.06,.5,pm.blk,.45,1.8,-.9);});
// 질소 카트
T('n2',.7,1.2,g=>{B(g,1.2,.1,2.2,pm.grn,0,.42,0);for(const sx of[-.3,.3])for(const sz of[-.55,.2])Cy(g,.17,.17,1.45,pm.grn,sx,1.2,sz,0,0,12);B(g,1.2,.06,.06,pm.gryD,0,1.6,-.55);B(g,1.2,.06,.06,pm.gryD,0,1.6,.2);
  B(g,.5,.4,.3,pm.gry,0,.75,.85);for(const sx of[-.5,.5])for(const sz of[-.8,.8])Wh(g,sx,sz,.18,.12);B(g,.08,.08,.8,pm.grn,0,.38,1.4);});
// 할론 소화기 카트
T('fire',.45,.5,g=>{Cy(g,.24,.24,1.0,pm.red,0,.82,0,0,0,14);Cy(g,.12,.24,.16,pm.red,0,1.38,0,0,0,14);B(g,.6,.06,.06,pm.gryD,0,.3,-.25);for(const sd of[-1,1])Wh(g,sd*.33,0,.2,.08);Cy(g,.035,.035,.9,pm.blk,.24,.9,.12,.2,0,6);B(g,.06,.9,.06,pm.gryD,0,.75,-.3,-.25);});
// 공구함 (롤 캐비닛)
T('tool',.42,.32,g=>{B(g,.8,.95,.5,pm.red,0,.58,0);for(let i=0;i<5;i++)B(g,.7,.02,.02,pm.chr,0,.25+i*.17,.26);B(g,.84,.04,.54,pm.blk,0,1.07,0);for(const sx of[-.32,.32])for(const sz of[-.18,.18])Cy(g,.05,.05,.04,pm.blk,sx,.05,sz,0,PI/2,8);});
// 정비 스탠드 (B-4)
T('stand',.8,1.3,g=>{B(g,1.2,.08,2.0,pm.yel,0,1.8,.2);for(const sx of[-.55,.55])for(const sz of[-.7,1.1])B(g,.07,1.8,.07,pm.yel,sx,.9,sz);for(const sx of[-.6,.6])B(g,.05,.05,2.0,pm.yel,sx,2.75,.2);for(const sx of[-.6,.6])for(const sz of[-.7,1.1])B(g,.05,.95,.05,pm.yel,sx,2.3,sz);
  for(let i=0;i<6;i++)B(g,.9,.04,.12,pm.yel,0,.25+i*.28,-.85-i*.07);for(const sx of[-.45,.45])B(g,.05,2.0,.05,pm.yel,sx,.95,-1.05,-.2);for(const sx of[-.55,.55])for(const sz of[-.7,1.1])Cy(g,.07,.07,.05,pm.blk,sx,.06,sz,0,PI/2,8);});
// 견인 트랙터 (MB-4)
T('tug',1.0,1.9,g=>{B(g,1.7,.7,3.0,pm.yel,0,.75,0);B(g,1.6,.4,1.2,pm.yel,0,1.3,.85);B(g,.6,.5,.5,pm.blk,0,1.35,-.4);B(g,.6,.1,.5,pm.blk,0,1.6,-.15);for(const sx of[-.7,.7])B(g,.07,1.3,.07,pm.blk,sx,1.9,-.75);B(g,1.47,.07,.07,pm.blk,0,2.55,-.75);
  Cy(g,.18,.18,.04,pm.blk,0,1.7,.25,-.9);for(const sx of[-.75,.75])for(const sz of[-1,1.05])Wh(g,sx,sz,.36,.3);B(g,.3,.2,.3,pm.blk,0,.5,-1.6);B(g,.2,.12,.05,pm.wht,.55,1.0,1.51);B(g,.2,.12,.05,pm.wht,-.55,1.0,1.51);});
// 탄약상자 (팔레트)
T('ammo',.62,.62,g=>{B(g,1.2,.12,1.2,pm.wood,0,.06,0);for(let a=0;a<3;a++)for(let b=0;b<2;b++)for(let c=0;c<3-a%2;c++)B(g,.36,.24,.52,pm.olv,-.38+a*.38,.25+c*.25,-.27+b*.54);for(let a=0;a<3;a++)B(g,.12,.03,.05,pm.yel,-.38+a*.38,.62,.27);});
// 유압 시험 카트
T('hyd',.8,1.4,g=>{B(g,1.3,1.0,2.2,pm.olv,0,.9,0);B(g,1.32,.08,2.22,pm.blk,0,.4,0);Cy(g,.3,.3,.3,pm.blk,.5,1.0,.6,0,PI/2,12);Cy(g,.3,.3,.3,pm.blk,.5,1.0,-.2,0,PI/2,12);B(g,.6,.4,.05,pm.gry,0,1.15,1.11);
  for(const sx of[-.55,.55])for(const sz of[-.8,.8])Wh(g,sx,sz,.22,.14);B(g,.1,.1,.9,pm.olv,0,.4,1.5);});
// 냉방 카트
T('acu',.8,1.35,g=>{B(g,1.3,1.2,2.2,pm.wht,0,1.0,0);for(let i=0;i<5;i++)for(const sd of[-1,1])B(g,.03,.7,.12,pm.gryD,sd*.66,1.1,-.8+i*.35);B(g,1.32,.08,2.22,pm.blk,0,.4,0);
  Cy(g,.2,.2,1.6,pm.yel,.35,.55,1.6,PI/2,0,12);for(const sx of[-.55,.55])for(const sz of[-.8,.8])Wh(g,sx,sz,.22,.14);});
// 사다리 (탑승용)
T('ladder',.4,.7,g=>{for(const sx of[-.25,.25]){B(g,.05,2.9,.05,pm.yel,sx,1.4,0,-.28);B(g,.05,2.2,.05,pm.yel,sx,1.05,-.6,.28);}for(let i=0;i<8;i++)B(g,.5,.03,.06,pm.chr,0,.3+i*.33,.4-i*.1);});
// 나무 상자
T('crate',.65,.65,g=>{B(g,1.2,.85,1.2,pm.wood,0,.43,0);B(g,.9,.6,.9,pm.wood,.1,1.15,-.05);B(g,1.22,.06,.06,pm.brn,0,.6,.61);B(g,.06,.06,1.22,pm.brn,.61,.6,0);});
// 라바콘
T('cone',.2,.2,g=>{Cy(g,.03,.17,.55,pm.ora,0,.3,0,0,0,10);B(g,.38,.04,.38,pm.ora,0,.02,0);Cy(g,.08,.11,.08,pm.wht,0,.38,0,0,0,10);});
// 바퀴 고임목 세트
T('chockS',.35,.3,g=>{for(const sz of[-.15,.15])B(g,.5,.18,.22,pm.yel,0,.09,sz);});

const add=(n,x,z,ry,solid=true)=>{const t=PROPT[n];t.P.push([x,z,ry]);if(!solid)return;const c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry)),hx=t.fx*c+t.fz*sn,hz=t.fx*sn+t.fz*c;extBoxes.push([x-hx,x+hx,z-hz,z+hz]);};
const heading=S=>{const a=shW(S,0,0),b=shW(S,0,1);return Math.atan2(b[0]-a[0],b[1]-a[1]);};
const IN=['tool','drums','n2','fire','ammo','stand','hyd','acu','crate','tool','msl','age'],OUT=['age','n2','fire','drums','ammo','tug','acu','hyd','msl','crate','tool'];
// 엄체호: 안쪽 벽 따라 · 바깥 파사드 양옆
for(const S of HAS){const hd=heading(S);
  for(const sd of[-1,1]){let lz=-HZ+2.2;while(lz<FZ-4){const n=pick(IN),t=PROPT[n];if(rnd()<.25){lz+=2;continue;}const lx=sd*(HX-1.2-t.fx),cz=lz+t.fz;if(cz+t.fz>FZ-2.5)break;const q=shW(S,lx,cz);add(n,q[0],q[1],hd+(rnd()<.5?0:PI));lz=cz+t.fz+.8+rnd()*2.2;}}
  {const q=shW(S,-9.2,-11);add('fire',q[0],q[1],hd);}
  for(const sd of[-1,1]){const k=1+(rnd()<.6);for(let i=0;i<k;i++){const n=pick(OUT),t=PROPT[n],lx=sd*(16.5+rnd()*5),lz=25.5+i*4.2+t.fz;const q=shW(S,lx,lz);add(n,q[0],q[1],hd+(rnd()-.5)*.6);}}
  if(S.open)for(const sd of[-1,1]){const c=shW(S,sd*8.5,FZ+FT+10);add('cone',c[0],c[1],0,false);}}
// 서쪽 주기장: 날개 끝 바깥 정비 구역(도착 통로는 비움)
for(const [x] of APRON_W)for(const sd of[-1,1]){const xs=x+sd*9.8;let z=104+rnd()*2;for(let i=0;i<2+(rnd()<.5);i++){const n=pick(OUT.filter(q=>q!=='msl'&&q!=='tug')),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>129)break;add(n,xs,zc,rnd()<.5?0:PI);z=zc+t.fz+1.2+rnd()*2;}
  add('cone',x+sd*6.6,117,0,false);}
// 동쪽 차양: 칸 사이(25m) 가운데
for(const [x] of [...APRON_E,[475],[600]]){const xs=x+12.5;if(xs>395&&xs<445)continue;if(xs>612)continue;let z=98+rnd()*1.5;for(let i=0;i<2;i++){const n=pick(['tool','fire','n2','drums','ammo','acu','hyd','crate']),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>113.5)break;add(n,xs,zc,0);z=zc+t.fz+1.0+rnd()*1.5;}}
for(const x of[475,600])add('chockS',x,113.6,0,false);
// 폭격기: 오른쪽 날개 아래 · B-2 격납고 벽 쪽
// 폭격기 사이(날개 끝 바깥) 정비 구역 — 출발·도착 경로 밖
for(const xm of[-872,-766,-675,-585,-478]){let z=BZ-13;for(let i=0;i<4;i++){const n=pick(['age','msl','n2','hyd','acu','drums','fire','tug','ammo','stand']),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>BZ+9)break;add(n,xm+(i%2?3.2:-3.2),zc,0);z=zc+t.fz+1.2+rnd()*1.5;}}
for(const [x,sp] of[[-1100,28.5],[-1010,28.5],[-920,28.5],[-820,28.5],[-730,21.3],[-655,21.3],[-580,21.3],[-505,21.3]])for(const sd of[-1,1])add('cone',x+sd*(sp+1.2),BZ+2,0,false);
for(const H of B2H)for(const sd of[-1,1]){let z=H.z-13;while(z<H.z+11){const n=pick(['tool','drums','n2','fire','ammo','stand','hyd','acu','crate','age','msl']),t=PROPT[n];const zc=z+t.fz;if(zc+t.fz>H.z+12)break;add(n,H.x+sd*(H.W/2-1.8-t.fx),zc,0);z=zc+t.fz+1+rnd()*2;}}
// C-17: 꼬리 양옆 화물 대기 · K-로더 대신 팔레트/상자
for(const x of[770,845])for(const sd of[-1,1]){add("crate",x+sd*19,72,0);add(pick(['ammo','drums']),x+sd*21.5,72,0);add('tug',x+sd*23.5,100,0);}
for(const x of[945,1040])add("age",x+15,114,0);
// 인스턴스 메시로 묶기: 장비 종류 × 재질마다 메시 하나 (그리기 호출 최소화)
const mergeG=L=>{let n=0;const G=L.map(g=>{const q=g.index?g.toNonIndexed():g;n+=q.attributes.position.count;return q;});const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const q of G){P.set(q.attributes.position.array,o*3);N.set(q.attributes.normal.array,o*3);if(q.attributes.uv)U.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.computeBoundingSphere();return g;};
for(const n in PROPT){const t=PROPT[n];if(!t.P.length)continue;t.g.updateMatrixWorld(true);const byM=new Map();
  t.g.traverse(q=>{if(!q.isMesh)return;const g=q.geometry.clone();g.applyMatrix4(q.matrixWorld);if(!byM.has(q.material))byM.set(q.material,[]);byM.get(q.material).push(g);});
  const o=new THREE.Object3D();
  for(const [mat,L] of byM){const im=new THREE.InstancedMesh(mergeG(L),mat,t.P.length);t.P.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,p[2],0);o.updateMatrix();im.setMatrixAt(i,o.matrix);});
    im.castShadow=n!=='cone'&&n!=='chockS';im.receiveShadow=true;im.frustumCulled=false;scene.add(im);PROPC.push(im);}}
}
function updProps(){}

/* ---------- 장병: 엄체호 정비조 · 경계병 · 주기장 정비사 · 폭격기 정비조 · 이동 인원 ---------- */
{let rs=777;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const UN=[pM.cover,pM.olive,pM.flight,pM.cover,pM.navy],MO=['work','kneel','idle','work','talk'];
const per=(x,z,ry,o)=>mkPerson(x,z,ry,o);
const face=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);
const heading=S=>{const a=shW(S,0,0),b=shW(S,0,1);return Math.atan2(b[0]-a[0],b[1]-a[1]);};
for(const S of HAS){const hd=heading(S),c=shW(S,0,0);
  const n=2+(rnd()<.55);for(let i=0;i<n;i++){const sd=i%2?1:-1,lx=sd*(8.2+rnd()*1.2),lz=-6+rnd()*12,q=shW(S,lx,lz),m=pick(MO);per(q[0],q[1],m==='talk'?hd+PI/2*sd:face(q[0],q[1],c[0],c[1]),{uni:pick(UN),vest:rnd()<.3?pM.vest:null,ear:rnd()<.4,mode:m==='talk'?'idle':m});}
  if(rnd()<.6){const q=shW(S,-20,24.5);per(q[0],q[1],hd,{uni:armyM,helm:pM.helm,rifle:true});}
  if(S.open){const q=shW(S,10,30);per(q[0],q[1],hd+.4,{uni:pM.cover,mode:'talk'});const q2=shW(S,11.3,31);per(q2[0],q2[1],hd+PI+.4,{uni:pM.flight,mode:'talk'});}}
// 주기 기체 옆 (날개 끝 바깥 — 기체가 움직여도 비켜 있는 자리)
for(const [x] of APRON_W){per(x-7.3,118,face(x-7.3,118,x,112),{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});if(rnd()<.75)per(x+7.3,108+rnd()*12,-PI/2,{uni:pick(UN),mode:pick(['work','idle','kneel'])});}
for(const [x] of APRON_E){per(x+7.8,109,face(x+7.8,109,x,104),{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});if(rnd()<.6)per(x-7.8,98+rnd()*10,PI/2,{uni:pick(UN),mode:pick(['work','kneel'])});}
for(const [x,sp] of[[-1100,28.5],[-1010,28.5],[-920,28.5],[-820,28.5],[-730,21.3],[-655,21.3],[-580,21.3],[-505,21.3]]){per(x-sp-4,BZ-14,PI,{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});per(x+sp+2.5,BZ-3,-PI/2,{uni:pM.cover,mode:'work'});per(x+sp+2.8,BZ+4,-PI/2,{uni:pM.olive,vest:pM.vest,mode:'kneel'});}
for(const xm of[-766,-675,-585]){per(xm+1,BZ+12,.3,{uni:pM.flight,mode:'talk'});per(xm+2.4,BZ+13.2,PI+.3,{uni:pM.flight,mode:'talk'});per(xm-1.5,BZ-14,PI/2,{uni:pick(UN),mode:'work'});}
for(const H of B2H){per(H.x+30.5,H.z+2,-PI/2,{uni:pM.cover,mode:'work'});per(H.x-30.5,H.z-4,PI/2,{uni:pM.olive,mode:'kneel'});per(H.x-31,H.z+6,PI/2,{uni:pM.cover,vest:pM.vest,mode:'idle'});per(H.x+H.W/2-4,H.z+H.D/2+4,0,{uni:armyM,helm:pM.helm,rifle:true});}
// 이동 인원: 주기장 뒤 보행로 · 엄체호 단지 도로변 · 폭격기 주기장
walker(per(-1080,90,0,{uni:pM.cover}),[[-1080,90,0,1],[-660,90,0,1],[-1080,90,0,1]],1.25,[[1,12]]);
walker(per(-660,91.2,0,{uni:pM.olive}),[[-660,91.2,0,1],[-1080,91.2,0,1],[-660,91.2,0,1]],1.4,[[1,8]]);
walker(per(232,80,0,{uni:pM.flight,gsuit:true}),[[232,80,0,1],[640,80,0,1],[232,80,0,1]],1.3,[[1,14]]);
walker(per(-206,50,0,{uni:pM.cover,vest:pM.vest}),[...LOOPS.W.map(([x,z])=>[x-10.5,z,0,1])].concat([...LOOPS.W].reverse().map(([x,z])=>[x-10.5,z,0,1]).slice(1)),1.3,[[3,10]]);
walker(per(294,50,0,{uni:pM.olive}),[...LOOPS.E.map(([x,z])=>[x+10.5,z,0,1])].concat([...LOOPS.E].reverse().map(([x,z])=>[x+10.5,z,0,1]).slice(1)),1.3,[[2,10]]);
walker(per(-880,700,0,{uni:pM.olive,vest:pM.vest}),[[-880,690,0,1],[-500,690,0,1],[-880,690,0,1]],1.3,[[1,10]]);
// 행군 조 (4명) — 폭격기 대대 건물 ↔ 주기장
for(let i=0;i<4;i++){const P=walker(per(-860,742.5+(i%2)*1.1,0,{uni:pM.olive}),[[-860+0*i,742.5+(i%2)*1.1,0,1],[-540,742.5+(i%2)*1.1,0,1],[-860,742.5+(i%2)*1.1,0,1]],1.25);P.s=(i>>1)*1.6;}
}
for(const Z of Object.values(LCZONES))for(let j=0;j<4;j++){const x=LCX8[2*j],P=[];for(const dx of[12,17]){const h=Z.P(x+dx,166),c=Z.P(x+14,LCZ),ry=Math.atan2(c[0]-h[0],c[1]-h[1]);const q=mkPerson(h[0],h[1],ry,{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});q.home=h;q.hry=ry;q.back=true;P.push(q);}Z.crew[j]={P,busy:null};}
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
// 풍향계
{box(.15,6,.15,steelM,-900,3,300);const s=new THREE.Mesh(new THREE.ConeGeometry(.55,3.2,12,1,true),M(0xff6a1a,.7,0,{side:THREE.DoubleSide}));s.rotation.z=PI/2;s.position.set(-898.2,5.6,300);scene.add(s);}
// 조명탑 (계류장 · 유도선)
const mastHeadM=new THREE.MeshStandardMaterial({color:0xfff2d6,emissive:0xffd9a0,emissiveIntensity:3});
{const P=[],H=[];for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<50)continue;   // x<50: F-22 차양 지붕과 겹쳐 없앰
 P.push([x,9,LANEZ+11]);H.push([x,18,LANEZ+11]);}for(let x=-880;x<=-260;x+=70){P.push([x,9,BREAR+15]);H.push([x,18,BREAR+15]);}for(const x of[])for(const z of[84,136]){P.push([x,9,z]);H.push([x,18,z]);}
  inst(new THREE.CylinderGeometry(.18,.28,18,8),steelM,P,true);inst(new THREE.BoxGeometry(1.6,.35,.9),mastHeadM,H);}
const apL=new THREE.PointLight(0xffd9a0,1.2,70,1.4);apL.position.set(0,16,FZ+24);scene.add(apL);
const flL=new THREE.PointLight(0xffd9a0,1.2,90,1.4);flL.position.set(330,16,110);scene.add(flL);
// 야간 조명: 밤이 되면 엄체호 앞 · 주기장 · 계류장 · 폭격기 · 수송기 · 알러트 단지에 투광등이 켜짐.
// 실제 광원(PointLight)을 수십 개 두면 무거워지므로, 땅에 빛 웅덩이(더하기 혼합 원판) + 등 머리 빛번짐으로 표현 — 낮에는 숨김
const NIGHT=[];
{const pool=[],pole=[],head=[],glow=[];const L=(x,z,r)=>pool.push([x,.06,z,0,r]);const Pl=(x,z,h=16)=>{pole.push([x,h/2,z,0,1,h/18]);head.push([x,h,z]);glow.push(x,h-.3,z);};
  for(const S of SHELTERS){const q=shW(S,0,FZ+FT+13);L(q[0],q[1],27);const p=shW(S,-18,FZ+FT+2.5);Pl(p[0],p[1],12);}
  for(const [x] of APRON_W){L(x,108,24);Pl(x,74);}
  for(const [x] of[...APRON_C,...APRON_E])L(x,97,17);
  for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<50)continue;L(x,LANEZ+11,24);glow.push(x,17.7,LANEZ+11);}
  for(let x=-880;x<=-260;x+=70){L(x,BREAR+15,26);glow.push(x,17.7,BREAR+15);}
  for(const x of[-1100,-1010,-920,-820,-730,-655,-580,-505,-390,-260])L(x,BZ-6,30);
  for(const x of[705,807,890,993,1090]){L(x,95,30);Pl(x,58);}
  L(ACX,ACZ,55);for(const sd of[-1,1]){Pl(ACX+sd*40,ACZ-40,14);}
  L(-1130,104,40);L(-158,30,30);L(-80,40,30);
  const pt=canvasTex(128,128,(q,w,h)=>{const g=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.45,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=g;q.fillRect(0,0,w,h);});
  const pg=new THREE.PlaneGeometry(2,2);pg.rotateX(-PI/2);
  const pm=inst(pg,new THREE.MeshBasicMaterial({map:pt,color:0xffcf8a,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}),pool);pm.receiveShadow=false;pm.renderOrder=2;NIGHT.push(pm);
  inst(new THREE.CylinderGeometry(.14,.22,18,8),steelM,pole,true);inst(new THREE.BoxGeometry(1.6,.35,.9),mastHeadM,head);
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(glow,3));
  const gp=new THREE.Points(gg,new THREE.PointsMaterial({map:pt,color:0xffe2b0,size:9,sizeAttenuation:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));gp.frustumCulled=false;scene.add(gp);NIGHT.push(gp);}
// 울타리 · 나무 · 산
{const F=[];for(let x=-1500;x<=1500;x+=4)F.push([x,1.25,770]);inst(new THREE.BoxGeometry(.08,2.5,.08),steelM,F);
  const net=new THREE.Mesh(new THREE.PlaneGeometry(3000,2.4),M(0x8a9096,.7,.5,{transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));net.position.set(0,1.25,770);scene.add(net);}
{const T=[];let n=0;while(T.length<1400&&n<20000){n++;const x=(Math.random()-.5)*5200,z=(Math.random()-.5)*5200-200;if(x>-1620&&x<1560&&z>-70&&z<810)continue;if(x>1120&&x<1480&&z>-290&&z<-60)continue;if(x>650&&x<750&&z>-160&&z<-60)continue;if(Math.abs(x)<420&&z<-20&&z>-70)continue;if(x>-720&&x<420&&z>-330&&z<-40)continue;const s=.7+Math.random()*.9;T.push([x,5*s,z,Math.random()*6,s]);}
  const tm=inst(new THREE.ConeGeometry(3.2,10,7),M(0x2f4026,.95,0),T,true);
  const tr=inst(new THREE.CylinderGeometry(.35,.45,2.4,6),M(0x4a3a28,.9,0),T.map(t=>[t[0],1.1,t[2],0,t[4]]));}
{const ring=(R,hMul,col,seed)=>{const seg=400,pos=[],idx=[];for(let i=0;i<=seg;i++){const a=i/seg*PI*2;let h=160+150*Math.sin(a*3+seed)+110*Math.sin(a*7+seed*2)+55*Math.sin(a*13+seed*3)+30*Math.sin(a*31+seed);h=Math.max(40,h)*hMul;const r=R+260*Math.sin(a*5+seed);pos.push(Math.cos(a)*r,-30,Math.sin(a)*r,Math.cos(a)*(r+500),h,Math.sin(a)*(r+500));if(i<seg){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   const m=new THREE.Mesh(g,M(col,1,0,{side:THREE.DoubleSide}));scene.add(m);};
  ring(3000,1.0,0x34452c,1.3);ring(4300,1.8,0x3c4c58,4.1);}

/* ---------- 하늘 · 해 · 낮/밤 ---------- */
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(-.45,.55,.7).normalize()},sunCol:{value:new THREE.Color(1,.92,.8)},sunAmt:{value:1}};
const skyMat=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,bot,sunCol,sunDir;uniform float sunAmt;varying vec3 vD;void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.5)):mix(hor,bot,clamp(-y*8.,0.,1.));float s=max(dot(d,sunDir),0.);c+=sunCol*(pow(s,900.)*8.+pow(s,10.)*.25)*sunAmt;gl_FragColor=vec4(c,1.);}'});
const sky=new THREE.Mesh(new THREE.SphereGeometry(7500,32,16),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const stars=(()=>{const N=1600,p=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*PI*2,y=Math.random()*.95+.05,r=Math.sqrt(1-y*y);p.set([Math.cos(a)*r*7000,y*7000,Math.sin(a)*r*7000],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));return new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:.8,depthWrite:false}));})();
stars.frustumCulled=false;scene.add(stars);
const sun=new THREE.DirectionalLight(0xfff0dc,2.4);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,near:1,far:400});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
let DAY=true;try{DAY=localStorage.getItem('f15day')!=='0';}catch(e){}
let envOutside=null;
function makeSkyEnv(){try{const s=new THREE.Scene();
  const g=new THREE.SphereGeometry(50,32,16),c=[],P=g.attributes.position,T=skyU.top.value,H=skyU.hor.value,B=skyU.bot.value,col=new THREE.Color();
  for(let i=0;i<P.count;i++){const y=P.getY(i)/50;if(y>=0)col.copy(H).lerp(T,Math.pow(y,.5));else col.copy(H).lerp(DAY?new THREE.Color(0x4c5340):B,Math.min(1,-y*6));c.push(col.r,col.g,col.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  if(DAY){const sm=new THREE.MeshBasicMaterial({color:0xfff0d8});sm.color.multiplyScalar(30);const sp=new THREE.Mesh(new THREE.SphereGeometry(2.5,12,8),sm);sp.position.copy(skyU.sunDir.value).multiplyScalar(40);s.add(sp);}
  const pm=new THREE.PMREMGenerator(renderer),old=envOutside;envOutside=pm.fromScene(s,.04,.1,200).texture;pm.dispose();if(old)old.dispose();}catch(e){console.warn(e);envOutside=envTex;}}
function setTime(day){DAY=day;try{localStorage.setItem('f15day',day?'1':'0');}catch(e){}
  if(day){skyU.top.value.set(0x2f62a8);skyU.hor.value.set(0xc8d6e2);skyU.bot.value.set(0x7a8270);skyU.sunAmt.value=1;scene.fog.color.set(0xb4c3d2);scene.fog.near=900;scene.fog.far=8000;}
  else{skyU.top.value.set(0x02040b);skyU.hor.value.set(0x121a2b);skyU.bot.value.set(0x07090d);skyU.sunAmt.value=0;scene.fog.color.set(0x0d121b);scene.fog.near=250;scene.fog.far=4200;}
  sun.visible=day;stars.visible=!day;apL.visible=flL.visible=!day;NIGHT.forEach(o=>o.visible=!day);
  mastHeadM.emissiveIntensity=day?.15:3;litMats.forEach(m=>m.emissiveIntensity=day?0:1.1);
  [bl,wl,gl,rl,yl].forEach(m=>{m.color.copy(m.userData.col).multiplyScalar(day?1.2:m.userData.base);});
  makeSkyEnv();
  scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});
  todLbl();}
// 낮밤 자동 순환: 아침 7시 시작 → 현실 15분 뒤 저녁 7시(해 짐) → 밤 → 새벽 6시 해 뜸
let TOD=7,dayF=1;const TOD_RATE=12/900;
// 시간 고정: null=자동(흐름) · day · dawn · night — 버튼으로 자동 → 낮 → 새벽 → 밤 → 자동 순서로 바뀜
const TODLK={day:12.5,dawn:5.92,night:23},TODNM={day:'낮',dawn:'새벽',night:'밤'};let TODLOCK=null;try{const q=localStorage.getItem('f15tod');if(TODLK[q])TODLOCK=q;}catch(e){}
function todLbl(){['tod','tod2'].forEach(i=>{const b=$(i);if(b)b.textContent=TODLOCK?`시간: ${TODNM[TODLOCK]} 고정 (바꾸기)`:`시간: 자동 · 지금 ${DAY?'낮':'밤'} (바꾸기)`;});}
const SKY_D={top:new THREE.Color(0x2f62a8),hor:new THREE.Color(0xc8d6e2),bot:new THREE.Color(0x7a8270),fog:new THREE.Color(0xb4c3d2)},SKY_N={top:new THREE.Color(0x02040b),hor:new THREE.Color(0x121a2b),bot:new THREE.Color(0x07090d),fog:new THREE.Color(0x0d121b)},
  SKY_S={top:new THREE.Color(0x34508a),hor:new THREE.Color(0xf09a52),sun:new THREE.Color(0xffa860)},SUN_W=new THREE.Color(0xfff0dc);
function todTick(dt){TOD=TODLOCK?TODLK[TODLOCK]:(TOD+dt*TOD_RATE)%24;const el=Math.sin(PI*(TOD-6)/13),f=Math.max(0,Math.min(1,(el+.05)/.2)),tw=Math.max(0,1-Math.abs(el+.02)/.16);dayF=f;
  const u=skyU;u.top.value.copy(SKY_N.top).lerp(SKY_D.top,f).lerp(SKY_S.top,tw*.45);u.hor.value.copy(SKY_N.hor).lerp(SKY_D.hor,f).lerp(SKY_S.hor,tw*.75);u.bot.value.copy(SKY_N.bot).lerp(SKY_D.bot,f);
  scene.fog.color.copy(SKY_N.fog).lerp(SKY_D.fog,f).lerp(SKY_S.hor,tw*.3);scene.fog.near=250+650*f;scene.fog.far=4200+3800*f;u.sunAmt.value=Math.max(f,tw*.6);
  const az=PI*Math.max(0,Math.min(1,(TOD-6)/13));u.sunDir.value.set(Math.cos(az),Math.max(.03,el)*1.5,.55).normalize();
  sun.intensity=2.4*f;sun.color.copy(SUN_W).lerp(SKY_S.sun,tw*.8);const day=f>.3;if(day!==DAY)setTime(day);}
const todStr=()=>`${String(Math.floor(TOD)).padStart(2,'0')}:${String(Math.floor(TOD%1*60)).padStart(2,'0')}`;
scene.background=null;

/* ---------- 움직이는 기체: 택싱 → 이륙(09R) → 선회 → 착륙(27R) → 택싱 순환 ---------- */
// 착륙 플레어: 공중(3~900m)에서 땅(0m)으로 내려오는 빠른 구간이면, 접지 앞 최대 320m에서 강하각을 2차 곡선으로 줄여 바퀴가 살짝 닿게 함 (접지 지점은 그대로)
function flareF(a,b,L){if(!(a[2]>2&&a[2]<900&&b[2]<=.01&&b[3]>25&&L>200))return null;const h=a[2],se=.011,df=Math.min(L*.45,320),g=(h-df*se/2)/(L-df/2),hf=df*(g+se)/2,c2=(g-se)/(2*df);
  return t=>{const d=(1-t)*L;return d>=df?hf+(h-hf)*(d-df)/(L-df):se*d+c2*d*d;};}
function mkPath(W){const P=[];P.ws=[];let s=0;for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/5)),fl=flareF(a,b,L);
    for(let k=0;k<n;k++){const t=k/n,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,fl?fl(t):a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];if(P.length){const r=P[P.length-1];s+=Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2]);}if(k===0)P.ws[i]=s;q.push(s);P.push(q);}}
  const e=W[W.length-1],r=P[P.length-1];s+=Math.hypot(e[0]-r[0],e[1]-r[1],e[2]-r[2]);P.ws[W.length-1]=s;P.push([e[0],e[1],e[2],e[3],s]);return P;}
function arc(cx,cz,r,t0,t1,alt,v,n=18,a1=alt,v1=v){const o=[];for(let i=1;i<=n;i++){const f=i/n,t=t0+(t1-t0)*f;o.push([cx+r*Math.cos(t),cz+r*Math.sin(t),alt+(a1-alt)*f,v+(v1-v)*f]);}return o;}
const MOVERS=[];const _v=new THREE.Vector3();
function pathAt(P,s,o){const L=P[P.length-1][4];s=((s%L)+L)%L;let i=o.i||0;if(P[i][4]>s)i=0;while(i<P.length-2&&P[i+1][4]<s)i++;o.i=i;const a=P[i],b=P[i+1],t=(s-a[4])/Math.max(1e-6,b[4]-a[4]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];}
const abM=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});abM.color.multiplyScalar(3);
function addAB(g,pts){const L=[];pts.forEach(([x,y,z])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.42,3.2,14,1,true),abM);c.rotation.x=-PI/2;c.position.set(x,y,z-1.5);c.visible=false;g.add(c);L.push(c);});return L;}
/* ---------- 랜딩기어(접기·펴기) · 항공등(항법등·비컨·스트로브·착륙등) ----------
   기어는 셰이더로 기어 위치 상자 안을 아래부터 지워 가며 동체 안으로 접혀 들어가게 보인다 */
const GEARB={kc330:{top:[2.3,3.8,3.8],box:[[-.9,.9,20.4,23.6],[4.2,6.6,-2.8,.8],[-6.6,-4.2,-2.8,.8]]},f15e:{top:[1.2,1.32,1.32],box:[[-.65,.65,2.3,4.4],[.95,2.35,-3.1,-.9],[-2.35,-.95,-3.1,-.9]]},
  f16:{top:[1.12,1.25,1.25],box:[[-.45,.45,.45,2.1],[.15,1.45,-2.25,-.5],[-1.45,-.15,-2.25,-.5]]},
  f22:{top:[.86,.95,.95],box:[[-.6,.6,2.9,5.2],[1.2,3.2,-3.6,-1.3],[-3.2,-1.2,-3.6,-1.3]]},
  f35:{top:[1.12,1.18,1.18],box:[[-.6,.6,2.4,5.4],[.9,2.5,-3.6,-.4],[-2.5,-.9,-3.6,-.4]]},
  b52:{top:[2.9,2.9,3.6,3.6],box:[[-2.8,2.8,7.4,14.2],[-2.8,2.8,-7.6,-1.4],[20.5,25.5,-8.6,-5.4],[-25.5,-20.5,-8.6,-5.4]]},
  b1b:{top:[3.3,3.5,3.5],box:[[-1.6,1.3,11.2,14.3],[.6,3.9,-5.9,-1.1],[-3.9,-.6,-5.9,-1.1]]},
  b2:{top:[2.2,2.3,2.3],box:[[-1.6,1.2,5.4,10.2],[4.6,8.2,-3.7,2.7],[-8.2,-4.6,-3.7,2.7]]},   // 가운데 상자(배 밑 동체까지 지워 폭탄창이 열린 것처럼 구멍이 났음) 제거
  c17:{top:[2.4,2.5,2.5],box:[[-.7,.8,22.5,24.1],[1.8,4.7,2.5,7.2],[-4.7,-1.7,2.5,7.2]]},
  c130:{top:[1.7,1.75,1.75],box:[[-.7,.7,10.2,12],[1.3,3,-.1,3.4],[-3,-1.3,-.1,3.4]]},c5:{top:[],box:[]},f18:{top:[],box:[]}};
const LTP={f18:{tip:[6.5,2.05,-3.0],tail:[0,1.96,-9.5],bcn:[[0,3.0,-1.5],[0,1.3,.6]],land:[0,.9,5.4]},kc330:{tip:[30.1,6.3,-11.5],tail:[0,6.2,-30.4],bcn:[[0,8.2,4],[0,2.3,2]],land:[0,2.6,21.5]},f16:{tip:[4.55,1.93,-2.88],tail:[0,3.05,-6.75],bcn:[[0,5.14,-6.58],[0,.95,-.6]],land:[0,.85,1.9]},f15e:{tip:[6.4,1.6,-3.2],tail:[0,1.95,-9.6],bcn:[[0,2.55,1],[0,.95,-.5]],land:[0,1.12,3.9]},f22:{tip:[6.7,1.3,-3.6],tail:[0,1.5,-8.6],bcn:[[0,2.3,0],[0,.8,-.5]],land:[0,.95,4.3]},
  f35:{tip:[5.3,1.45,-2.2],tail:[0,1.7,-7.2],bcn:[[0,2.55,.2],[0,.95,-.6]],land:[0,1.05,4.2]},b52:{tip:[27.6,4.4,-7],tail:[0,4.2,-23],bcn:[[0,6.4,6],[0,2.6,0]],land:[0,2.4,14]},
  b1b:{tip:[12,4.2,-7],tail:[0,5,-20],bcn:[[0,6.2,4],[0,3.4,0]],land:[0,2.4,12]},b2:{tip:[25.8,2,-9],tail:[0,2.5,-11],bcn:[[0,3.6,0],[0,1.9,0]],land:[0,1.7,8.5]},
  c17:{tip:[25.6,5.2,-4],tail:[0,8,-26],bcn:[[0,8.6,6],[0,.7,10]],land:[0,2.2,23.5]},c130:{tip:[20,6.6,-.6],tail:[0,8.6,-14.6],bcn:[[0,11.9,-11],[0,.6,2]],land:[0,1.3,11.6]},c5:{tip:[33.95,6.95,-10.6],tail:[0,9.1,-38.2],bcn:[[0,10.7,6],[0,1.7,-4]],land:[0,1.4,27.6]}};
const glowT=canvasTex(64,64,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,w,h);});
const LMAT={};const lmat=c=>LMAT[c]||(LMAT[c]=new THREE.SpriteMaterial({map:glowT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
// 낮에는 더하기(Additive) 빛번짐만으로는 밝은 배경에 묻혀 빨강 · 초록 불이 안 보임 → 불투명한 색 알맹이를 겹쳐 낮에도 보이게
const LCORE={};const lcore=c=>LCORE[c]||(LCORE[c]=new THREE.SpriteMaterial({map:glowT,color:c,transparent:true,depthWrite:false,fog:false}));
function equip(g,type){const GB=GEARB[type],LP=LTP[type];if(!GB||!LP)return;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const boxes=[],tops=[];for(let i=0;i<6;i++){const b=GB.box[i];boxes.push(b?new THREE.Vector4(b[0],b[1],b[2],b[3]):new THREE.Vector4(0,0,0,0));tops.push(0);}
  const e={type,gu:0,down:true,tops,boxes,L:[],t:Math.random()*5};g.userData.eq=e;
  g.children[0].traverse(m=>{if(!m.isMesh)return;const uGM=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);const mats=Array.isArray(m.material)?m.material:[m.material];
    const nm=mats.map(mt=>{const c=mt.clone();c.onBeforeCompile=sh=>{if(mt.userData.pt)paintSh(sh,mt.userData.pt);sh.uniforms.uGM={value:uGM};sh.uniforms.uGBox={value:boxes};sh.uniforms.uGTop={value:tops};
      sh.vertexShader='uniform mat4 uGM;varying vec3 vGL;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvGL=(uGM*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader='uniform vec4 uGBox[6];uniform float uGTop[6];varying vec3 vGL;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<6;i++){vec4 b=uGBox[i];if(vGL.y<uGTop[i]&&vGL.x>b.x&&vGL.x<b.y&&vGL.z>b.z&&vGL.z<b.w)discard;}');};
      c.customProgramCacheKey=()=>mt.userData.pt?'gearp':'gear';return c;});m.material=Array.isArray(m.material)?nm:nm[0];});
  const sp=(c,p,k,base)=>{const s=new THREE.Sprite(lmat(c));s.position.set(...p);s.userData.keep=true;s.visible=false;g.add(s);if(k!=="land"){const cs=new THREE.Sprite(lcore(c));cs.scale.setScalar(.42);s.add(cs);}e.L.push({s,k,base});};
  sp(0xff3a2a,LP.tip,'nav',.5);sp(0x3aff6a,[-LP.tip[0],LP.tip[1],LP.tip[2]],'nav',.5);sp(0xffffff,LP.tail,'nav',.4);
  sp(0xffffff,[LP.tip[0]-.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);sp(0xffffff,[-LP.tip[0]+.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);
  LP.bcn.forEach((q,i)=>sp(0xff2a1a,q,'bcn'+i,.8));sp(0xfff4dc,LP.land,'land',1.8);}
const landSpot=new THREE.SpotLight(0xfff2d8,0,700,.28,.5,1.2);landSpot.position.set(0,-100,0);scene.add(landSpot,landSpot.target);
let landBest=null,landBD=1e9;
function eqTick(J,dt){const g=J.g,e=g.userData.eq;if(!e)return;if(g.userData.whl&&e.gu<.9){const r=(J.v||0)*dt/.63;for(const w of g.userData.whl)w.rotation.x+=r;}const p=g.position,alt=p.y,on=!!((J.act||J.engT!=null)&&g.visible&&!J.done);e.t+=dt;
  let down=e.down;if(alt<1)down=true;else if(alt>10)down=!!(J.R&&!J.landed&&J.s>=J.m.path.ws[J.R.iBase]);e.down=down;
  e.gu=Math.max(0,Math.min(1,e.gu+(down?-1:1)*dt/5));if(g.userData.gearM){const gv=e.gu<.5;for(const q of g.userData.gearM)q.visible=gv;}const GB=GEARB[e.type];for(let i=0;i<GB.top.length;i++)e.tops[i]=GB.top[i]*e.gu-(e.gu<.01?5:0);
  const d=Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z),ft=e.t%1.4,fb=e.t%1.2,rw=on&&(alt>1||(J.v||0)>15);
  for(const L of e.L){let v=false,k=1;if(on){if(L.k==='nav')v=true;else if(L.k==='bcn0')v=fb<.22;else if(L.k==='bcn1')v=fb>.6&&fb<.82;else if(L.k==='strobe')v=rw&&(ft<.06||(ft>.18&&ft<.24));else if(L.k==='land'){v=down&&(alt>1||(J.v||0)>2);k=alt>1||(J.v||0)>12?1:.55;}}
    L.s.visible=v;if(v)L.s.scale.setScalar(Math.max(L.base*k*1.5,d*.006*L.base*k*(L.k==='land'?2:1)));}
  if(on&&down&&(alt>1||(J.v||0)>12)&&d<landBD){landBD=d;landBest=g;}}
function landSpotTick(){if(landBest&&landBD<2500){const g=landBest,P=LTP[g.userData.eq.type].land;landSpot.position.copy(g.localToWorld(_pv.set(P[0],P[1],P[2]+.5)));landSpot.target.position.copy(g.localToWorld(_pv.set(0,-22,80)));landSpot.intensity=2.2;}else landSpot.intensity=0;landBest=null;landBD=1e9;}
function mkJet(src,extra,stores,ab,type){const g=new THREE.Group();const a=src.clone(true);a.visible=true;g.add(a);if(extra){const d=extra.clone(true);d.visible=true;g.add(d);}
  (stores||[]).forEach(n=>{if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;g.add(q);}});if(type==='f15e')snugAll(g,'f15e');g.traverse(q=>{if(q.isMesh)q.castShadow=true;});scene.add(g);
  const J={g,m:{g,o:{},ab:addAB(g,ab),v:0,path:null}};J.m.ab.forEach(c=>c.userData.keep=true);if(extra)g.children[1].userData.doors=true;if(type)equip(g,type);return J;}
// 경로 위의 자세: 진행 방향 · 상승각 · 선회 경사 · 애프터버너(가속·상승 중)
function poseAt(m,s,dt,vAct){const P=m.path,L=P[P.length-1][4];if(!m.loop)s=Math.max(0,Math.min(L-1e-3,s));
  const p=pathAt(P,s,m.o),v=vAct??p[3],k=p[2]>5?40:8;
  const a=pathAt(P,m.loop?s+k:Math.min(L-1e-3,s+k),{}),b=pathAt(P,m.loop?s-k:Math.max(0,s-k),{});
  const dx=a[0]-b[0],dz=a[1]-b[1],hd=Math.hypot(dx,dz),hdg=hd>.5?Math.atan2(dx,dz):(m.hdg??0);
  const pitch=-Math.atan2(a[2]-b[2],Math.max(hd,1))-(p[2]>.5&&p[2]<60&&v>60?.12:0);
  let dh=hdg-(m.hdg??hdg);dh=Math.atan2(Math.sin(dh),Math.cos(dh));const tb=p[2]>20&&dt>0?Math.max(-1.35,Math.min(1.35,-dh/dt*v/9.8)):0;m.bank=(m.bank||0)*.92+tb*.08;m.hdg=hdg;
  const pt=(dt>0&&m.pt!=null&&Math.abs(pitch-m.pt)<.6)?m.pt+(pitch-m.pt)*Math.min(1,dt*1.8):pitch;m.pt=pt;   // 자세를 천천히 바꿈: 접지 뒤 기수가 툭 떨어지지 않음
  m.g.position.set(p[0],p[2],p[1]);m.g.rotation.order='YXZ';m.g.rotation.set(pt,hdg,m.bank);
  const acc=dt>0?(v-(m.v??v))/dt:0,clb=dt>0?(p[2]-(m.alt??p[2]))/dt:0;m.v=v;m.alt=p[2];
  m.abT=((v>6&&acc>2.5&&p[2]<5)||(clb>8&&v>60&&p[2]<1400))?1.2:Math.max(0,(m.abT||0)-dt);
  m.ab.forEach(c=>{c.visible=m.abT>0;c.scale.setScalar(.8+Math.random()*.4);});
  return Math.hypot(p[0]-camera.position.x,p[1]-camera.position.z,p[2]-camera.position.y)/(v>20?1:3);}
function poseMover(m,dt){const L=m.path[m.path.length-1][4];const v=pathAt(m.path,m.s,m.o)[3];if(m.loop||m.s<L)m.s+=v*dt;return poseAt(m,m.s,dt);}
function tTable(P){P[0].t=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];b.t=a.t+(b.hold!=null?b.hold:(b[4]-a[4])/Math.max(.8,(a[3]+b[3])/2));}P.T=P[P.length-1].t;return P;}
// 경로 위 지점 s에서 d초 정지(관제 대기): 같은 위치 점을 두 번 넣고 두 번째에 대기 시간을 붙인다
function withHolds(P,holds){for(const h of holds.slice().sort((a,b)=>b.s-a.s)){if(!(h.d>0))continue;let i=P.findIndex(q=>q[4]>=h.s);if(i<1)i=1;const a=P[i-1],b=P[i],f=(h.s-a[4])/Math.max(1e-6,b[4]-a[4]);
  const q=a.map((v,j)=>v+(b[j]-v)*f);q[3]=.3;const q2=q.slice();q2.hold=h.d;P.splice(i,0,q,q2);}return P;}
function sAtT(P,t){if(t<=0)return 0;if(t>=P.T)return P[P.length-1][4];let lo=0,hi=P.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(P[q].t<=t)lo=q;else hi=q;}const a=P[lo],b=P[hi];return a[4]+(b[4]-a[4])*(t-a.t)/Math.max(1e-6,b.t-a.t);}
function tAtS(P,s){let lo=0,hi=P.length-1;while(hi-lo>1){const q=(lo+hi)>>1;if(P[q][4]<=s)lo=q;else hi=q;}const a=P[lo],b=P[hi];return a.t+(b.t-a.t)*(s-a[4])/Math.max(1e-6,b[4]-a[4]);}
/* ---------- 편대 운항: 일렬 택싱 → 13L 간격 이륙 → 소티 → 편대로 귀환(오버헤드 브레이크) → 13R 착륙 → 엄체호·대기선으로 ----------
   건너편 단지는 모든 지상 이동이 서쪽으로 한 방향으로 흐르게 짰다: 서쪽 끝에서 활주로 2를 건너 13L로 이륙, 13R에 내려 동쪽 연결로로 빠져나옴 */
// ===== 지상 경로 =====
// 점 목록 [x,z,속도] → 꺾이는 곳 모서리를 반경 r로 깎아 부드럽게, 꺾임이 크면 감속
function polyV(P,r=11){const out=[];for(let i=0;i<P.length;i++){const p=P[i];if(i===0||i===P.length-1){out.push([p[0],p[1],0,p[2]]);continue;}
  const a=P[i-1],b=P[i+1],l1=Math.hypot(p[0]-a[0],p[1]-a[1]),l2=Math.hypot(b[0]-p[0],b[1]-p[1]);if(l1<1e-3||l2<1e-3){out.push([p[0],p[1],0,p[2]]);continue;}
  const t1=[(p[0]-a[0])/l1,(p[1]-a[1])/l1],t2=[(b[0]-p[0])/l2,(b[1]-p[1])/l2],turn=Math.acos(Math.max(-1,Math.min(1,t1[0]*t2[0]+t1[1]*t2[1])));
  if(turn<.1){out.push([p[0],p[1],0,p[2]]);continue;}const rr=Math.min(r,l1*.45,l2*.45),vv=Math.min(p[2],turn>1.2?6:turn>.6?8:11);
  out.push([p[0]-t1[0]*rr,p[1]-t1[1]*rr,0,vv],[p[0]+t2[0]*rr,p[1]+t2[1]*rr,0,vv]);}return out;}
// ===== 활주로 선택 · 라스트 찬스 · 출발 경로 =====
// 13L(북쪽, z=RWZ) · 13R(남쪽, z=RWZ2). 출발은 모두 서쪽 끝에서 동쪽으로 이륙. 건너편 활주로를 쓰려면 서쪽 끝 연결로에서 가로질러 간다.
const RWN=z=>z===RWZ?'13L':'13R';
// 라스트 찬스(EOR) 점검 구역: 13L 서쪽 끝 옆 — 평행 유도로와 활주로 사이. 들어오는 줄(LCZ1) → 비스듬한 점검 칸(LCZ) → 나가는 줄(LCZ2) → 정지선
// 활주로 정렬 · 이륙 활주 · 상승. fromN: 북쪽에서 진입(전투기·수송기), 아니면 남쪽(폭격기)
function runwayRun(w,z,heavy,lo,vlo,fromN){const s=fromN?-1:1;
  if(heavy){w.push([-1388,z+s*16,0,5],[-1374,z+s*4,0,5],[-1352,z,0,5],[-1336,z,0,6]);const iLU=w.length-1;
    w.push([lo,z,0,vlo],[lo+650,z,70,vlo+16],[lo+2400,z-150,420,vlo+45]);const iAir=w.length-1;w.push([lo+8000,RWZ-700,1500,150],[lo+16000,RWZ-1500,3200,185]);return {iLU,iAir};}
  w.push([-1388,z+s*14,0,7],[-1376,z,0,8],[-1355,z,0,10],[-1340,z,0,13]);const iLU=w.length-1;
  w.push([-960,z,0,80],[-700,z,38,100],[150,z,360,150]);const iAir=w.length-1;w.push([2000,RWZ-150,1100,200],[5200,RWZ-650,2600,240],[9400,RWZ-1300,4000,260]);return {iLU,iAir};}
const firstIdx=(w,f)=>{for(let i=0;i<w.length;i++)if(f(w[i]))return i;return Math.max(0,w.length-1);};
// 북쪽(전투기 · 수송기): raw는 [-1373,TWZ]로 끝나는 택싱 경로(x,z,속도)
function idxNear(w,x,z){let b=0,bd=1e9;w.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=i;}});return b;}
function depNorth(raw,o={}){const B=raw.slice(0,-1).map(p=>p.slice(0,3)),fs=!!o.fromS,rw=fs?'R':(o.rw||'L');let w,iLC=-1,iX=-1,iTo,lcz=null,slot=-1,cross2=false,south=false;
  if(o.lc){const Z=rw==='R'?LCZONES.RW:LCZONES.LW,P=Z.P;lcz=Z;slot=o.big?lcPickBig(Z):lcPick(Z,o.k||0,false);const x=o.big?(LCX8[slot]+LCX8[slot+1])/2:LCX8[slot],q=(a,b,v)=>[...P(a,b),v];
    const l=B[B.length-1],eb=B.length>1&&l[0]>B[B.length-2][0]+1;let pre=B.slice();
    if(fs){pre.push([-1108,NTWZ,o.big?7:10],[-1094,NTWZ-12,5]);south=true;}   // 남쪽 출발(쌍둥이 격납고 · F-35 엄체호 · 폭격기): 남쪽 유도로에서 곧장 13R 옆 남쪽 구역으로
    else if(rw==='R'){pre.push([-1373,TWZ,12],[-1388,TWZ+14,7],[-1388,RWZ-RWW/2-14,5],[-1388,RWZ2+RWW/2+16,6],[-1388,NTWZ-12,6],[-1373,NTWZ,9],[-1108,NTWZ,10],[-1094,NTWZ-12,5]);cross2=true;south=true;}
    else if(eb)pre.push([-1100,TWZ,8],[-1088,TWZ+12,5]);else if(l[1]<TWZ+3&&l[0]>-1100)pre.push([-1100,TWZ,9]);
    const S1=polyV([...pre,q(-1135,LCZ1,6),q(x+18,LCZ1,4),q(x,LCZ,2.5)],o.big?16:9),S2=polyV([q(x,LCZ,2.5),q(x-9,LCZ+7.5,3),q(x-24,LCZ2,5),q(-1372,LCZ2,6),q(-1388,LCZ2+10,5),q(-1388,RWZ-RWW/2-14,4)],o.big?14:8);
    iLC=S1.length-1;w=[...S1,...S2.slice(1)];if(rw==='R'&&!fs)iX=idxNear(w,-1388,RWZ-RWW/2-14);iTo=w.length-1;
    if(fs&&o.rwT==='L'){iX=iTo;w.push([-1388,RWZ2,0,5],[-1388,RWZ+RWW/2+16,0,4]);iTo=w.length-1;}}   // 남쪽에서 13L로: 13R을 건너서
  else{w=polyV([...B,[-1373,TWZ,12],[-1388,TWZ+14,7],[-1388,RWZ-RWW/2-14,5]],o.heavy?24:11);iTo=w.length-1;
    if(rw==='R'){iX=iTo;w.push([-1388,RWZ,0,6],[-1388,RWZ+RWW/2+14,0,7],[-1388,RWZ2-RWW/2-14,0,6]);iTo=w.length-1;}}
  const iM=firstIdx(w,p=>p[0]<-1100&&p[1]>TWZ+4);
  const toL=fs&&o.rwT==='L'&&iX>=0,z=toL?RWZ:rw==='R'?RWZ2:RWZ,R=runwayRun(w,z,!!o.heavy,o.lo,o.vlo,!south);
  return {w,iM,iLC,iX,iTo,iH:iTo,iLU:R.iLU,iAir:R.iAir,iDoor:o.iDoor??-1,rwz:z,rwx:toL?RWZ2:(rw==='R'&&!fs?RWZ:null),lcz,slot,cross2,big:!!o.big};}

// 남쪽(폭격기): raw는 [-1373,NTWZ]로 끝남. 13R은 바로 정렬, 13L은 13R을 건너서
function depSouth(raw,o={}){if(o.lc)return depNorth(raw,{...o,fromS:true,heavy:true,big:true,rwT:o.rw||'R'});   // 폭격기: 남쪽 라스트 찬스 구역에서 점검 뒤 이륙
  const B=raw.slice(0,-1).map(p=>p.slice(0,3)),rw=o.rw||'R';
  const w=polyV([...B,[-1373,NTWZ,12],[-1388,NTWZ-14,6],[-1388,RWZ2+RWW/2+20,5]],22);w[w.length-1][3]=5;
  const iM=firstIdx(w,p=>p[0]<-1360),iH=w.length-1;let iX=-1,iTo=iH;
  if(rw==='L'){iX=iH;w.push([-1388,RWZ2,0,5],[-1388,RWZ+RWW/2+16,0,4]);iTo=w.length-1;}
  const z=rw==='L'?RWZ:RWZ2,R=runwayRun(w,z,true,o.lo,o.vlo,false);
  return {w,iM,iLC:-1,iX,iTo,iH:iTo,iLU:R.iLU,iAir:R.iAir,iDoor:o.iDoor??-1,rwz:z,rwx:rw==='L'?RWZ2:null};}
// 엄체호: 진입로 → 고리 유도로(한 방향) → 유도선 서쪽 → 서쪽 끝 연결로(-1120) → 평행 유도로
function hasRaw(S){const Rd=LOOPS[S.loop],J=S.J,c=shW(S,0,0),d=shW(S,0,FZ+FT+3),P=[[c[0],c[1],2],[d[0],d[1],4],[S.A[0],S.A[1],6],[J.q[0],J.q[1],7]];
  for(let i=J.i+1;i<Rd.length-1;i++)P.push([Rd[i][0],Rd[i][1],9]);const xe=Rd[Rd.length-1][0];P.push([xe,62,8],[xe,TWZ-14,7],[xe-14,TWZ,9],[-1373,TWZ,15]);return P;}
const hasDep=(S)=>(o={})=>depNorth(hasRaw(S),{...o,iDoor:2});
function hasTail(S){const Rd=LOOPS[S.loop],J=S.J,x0=Rd[0][0],P=[[400,TWZ+12,8],[386,TWZ,7],[x0+14,TWZ,11],[x0,TWZ-14,7],[x0,62,8]];for(let i=1;i<=J.i;i++)P.push([Rd[i][0],Rd[i][1],9]);
  P.push([J.q[0],J.q[1],7],...hasTurn(S));return polyV(P,8).slice(1);}
// 귀환: 엄체호 앞마당으로 곧장 들어와 입구 앞에 기수를 안쪽으로 두고 멈춤 → 토잉카가 돌려서 꼬리부터 밀어 넣음
function hasTurn(S){const L=FZ+FT;return [[0,L+26,4],[0,L+20,1.2]].map(([x,z,v])=>[...shW(S,x,z),v]);}
// 야외 주기장: 기수가 유도로 쪽 → 곧바로 평행 유도로
const apDep=(x,pz=108)=>(o={})=>depNorth([[x,pz,2],[x,128,6],[x,TWZ,8],[-1373,TWZ,15]],o);
function aeTail(x){return polyV([[1388,TWZ+12,8],[1388,TWZ,7],[662,TWZ,13],[650,TWZ-14,6],[650,98,5],[640,82,4],[x+15,82,5],[x+5,85,3.5],[x,93,3],[x,100,1.2]],7).slice(1);}
function apTail(x,h=30,pz=108){return polyV([[1388,TWZ+12,8],[1388,TWZ,7],[x+h+12,TWZ,13],[x+h,TWZ-14,6],[x+h,pz-16,5],[x+h-10,pz-26,4],[x+4,pz-24,3.5],[x,pz-14+(pz<108?4:4),3],[x,pz,1.2]],8).slice(1);}
// 수송기 계류장: 기수 남쪽 → 앞으로 나가 평행 유도로. 돌아올 때는 옆 통로(cx)로 북쪽까지 올라갔다가 기수부터 자리로
const TPZ=92;   // 수송기 주기 위치(기체 중심 z)
const tDep=(x,lo,vlo)=>(o={})=>depNorth([[x,TPZ,2],[x,TPZ+24,4],[x,TWZ,5],[-1373,TWZ,11]],{...o,heavy:true,lo,vlo,lc:false});
const tTail=(x,cx)=>cx<x?polyV([[1388,TWZ+12,8],[1388,TWZ,7],[cx+30,TWZ,9],[cx,TWZ-28,5],[cx,64,5],[cx+20,44,4],[x-26,44,4],[x,66,3],[x,80,2.5],[x,TPZ,1.2]],24).slice(1):polyV([[1388,TWZ+12,8],[1388,TWZ,7],[cx+30,TWZ,9],[cx,TWZ-28,5],[cx,68,5],[cx-26,46,4],[x+26,46,4],[x,70,3],[x,82,2.5],[x,TPZ,1.2]],24).slice(1);
// 폭격기(활주로 남쪽): 주기 위치에서 앞으로 → 뒤쪽 출발 유도로 서쪽 → 연결로
const bomDep=(x,lo,vlo,inH)=>(o={})=>depSouth([[x,BZ,2],[x,BZ-30,4],[x,NTWZ,6],[-1373,NTWZ,12]],{...o,lo,vlo,iDoor:inH?1:-1});
const bomTail2=x=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[x+40,NTWZ,8],[x,NTWZ+30,4],[x,BZ-40,1.2]],20);   // B-2: 격납고 뒷문 밖에서 멈추고 토잉카가 끌어 넣음
const bomTail=x=>polyV([[1388,NTWZ-12,8],[1388,NTWZ,7],[x+44,NTWZ,8],[x,NTWZ+36,4],[x,BZ-16,1.2]],20);   // 주기장 뒷길 없음: 앞 유도로에서 기수부터 들어와 멈춤 → 토잉카가 돌려 후진 주기 (B-2는 격납고 앞에서)
// 착지 후 활주 · 탈출: 북쪽(전투기 · 수송기)은 동쪽 끝(ex)에서 북쪽으로, 남쪽(폭격기)은 남쪽으로. 건너편 활주로를 가로지르면 정지선(iC) 반환
// 전투기 착륙 후: 활주로 동쪽 끝에서 라스트 찬스 구역(13L → LE, 13R → RE)에 들어가 잠깐 점검 → 주기장. 13R에서 내리면 400 연결로로 두 활주로를 건넘
// 귀환 점검 구역은 착륙 활주로가 아니라 '돌아갈 곳(격납고) 방향'으로 정함 — 편대 전체가 같은 줄에서 점검
// 북쪽 집(엄체호 · 북쪽 주기장) → 31R 동쪽(LE) 구역, 남쪽 집(남쪽 알러트 등) → 31L 동쪽(RE) 구역. 반대쪽 활주로에 내렸으면 동쪽 끝에서 다른 활주로를 건너감
function rollExitLC(w,zl,tail,k,south){const Z=south?LCZONES.RE:LCZONES.LE,sl=lcPick(Z,k,true),x=LCX8[sl],q=(a,b,v)=>[...Z.P(a,b),v];
  w.push([700,zl,0,28],[1260,zl,0,10]);let iC=null,xz=null,p0;
  if(!south&&zl===RWZ)p0=[1376,zl-12,8];
  else if(south&&zl===RWZ2)p0=[1376,zl+12,8];
  else if(!south){w.push([1376,zl-12,0,8],[1388,RWZ2-RWW/2-12,0,7]);p0=[1388,RWZ+RWW/2+14,6];xz=RWZ;}     // 13R 착륙 → 13L 건너 북쪽 구역
  else{w.push([1376,zl+12,0,8],[1388,RWZ+RWW/2+12,0,7]);p0=[1388,RWZ2-RWW/2-14,6];xz=RWZ2;}           // 13L 착륙 → 13R 건너 남쪽 구역
  if(xz!=null)iC=w.length;
  const S1=polyV([p0,q(-1388,RWZ-RWW/2-12,7),q(-1388,LCZ2+10,5),q(-1372,LCZ2,5),q(x-24,LCZ2,4),q(x-9,LCZ+7.5,3),q(x,LCZ,2)],8);w.push(...S1);const iLC=w.length-1,c0=Z.P(-1372,LCZ2);let iEnt=null;for(let i=w.length-S1.length;i<w.length;i++)if(Math.hypot(w[i][0]-c0[0],w[i][1]-c0[1])<9){iEnt=i;break;}
  const post=[q(x,LCZ,2),q(x+18,LCZ1,4),q(-1135,LCZ1,6),q(-1120,TWZ,8)];
  const T=tail.slice();if(south)while(T.length>1&&(T[0][0]>1110||T[0][1]<NTWZ-3))T.shift();else while(T.length&&(T[0][1]>TWZ+3||T[0][0]>1300))T.shift();
  w.push(...polyV([...post,[T[0][0],T[0][1],T[0][3]||8]],8).slice(1,-1),...T);
  return {iC,xz,xc:1388,iLC,lcz:Z,slot:sl,iEnt,lcT:T};}
// 귀환 점검 칸 다시 고르기: 점검 구역 입구에 먼저 도착한 기체가 가장 안쪽 빈 칸으로 — 활주로가 달라 도착 순서가 뒤바뀌어도 앞 칸 기체를 지나쳐 갈 일이 없음
function lcReslot(F,J){J.lcEnt=true;const R=J.R,Z=R.lcz,b=J.lcSlot<4?0:4,taken=new Set(F.order.filter(q=>q!==J&&q.lcEnt&&q.lcZ===Z&&!q.done).map(q=>q.lcSlot));
  const ns=[b+3,b+2,b+1,b].find(s=>!taken.has(s));if(ns==null||ns===J.lcSlot)return;const x=LCX8[ns],q=(a,c,v)=>[...Z.P(a,c),v],p=pathAt(J.m.path,J.s,J.m.o),T=R.lcT;
  const w=polyV([[p[0],p[1],Math.max(4,J.v||4)],q(-1372,LCZ2,5),q(x-24,LCZ2,4),q(x-9,LCZ+7.5,3),q(x,LCZ,2)],8),iLC=w.length-1,post=[q(x,LCZ,2),q(x+18,LCZ1,4),q(-1135,LCZ1,6),q(-1120,TWZ,8)];
  w.push(...polyV([...post,[T[0][0],T[0][1],T[0][3]||8]],8).slice(1,-1),...T);
  J.lcSlot=ns;J.m.path=mkPath(w);J.s=0;J.m.o={};J.sLC=J.m.path.ws[iLC];J.gates=[lcAGate(F,J,J.sLC)];}
const lcAGate=(F,J,s)=>({s,id:"lcA",ok:()=>J.lcDone&&F.order.every(q=>q===J||q.crashed||q.done||!F.jets.includes(q)||(q.landed&&(q.lcDone||q.sLC<0)))&&lcArrOut(F.order,J)});
function rollExit(w,zl,side,ex,tail){
  if(side==='S'){w.push([700,zl,0,26],[1270,zl,0,10],[1376,zl+12,0,8],[1388,zl+RWW/2+12,0,8]);
    if(zl===RWZ){w.push([1388,RWZ2-RWW/2-14,0,6]);const iC=w.length-1;w.push([1388,RWZ2+RWW/2+12,0,8],...tail);return {iC,xz:RWZ2};}
    w.push(...tail);return {iC:null,xz:null};}
  if(ex>1000)w.push([700,zl,0,28],[1260,zl,0,10]);else w.push([100,zl,0,20],[ex-80,zl,0,10]);
  w.push([ex-12,zl-12,0,7],[ex,zl-RWW/2-12,0,8]);
  if(zl===RWZ2){w.push([ex,RWZ+RWW/2+14,0,6]);const iC=w.length-1;w.push([ex,RWZ-RWW/2-12,0,8],[ex,TWZ+12,0,8],...tail);return {iC,xz:RWZ};}
  w.push([ex,TWZ+12,0,8],...tail);return {iC:null,xz:null};}
// 오버헤드 패턴: 13R 위 이니셜 → 브레이크 → 다운윈드(남쪽) → 선회 강하 → 배정 활주로(zl) 최종접근 → 착지
function buildPattern(pre,xb,zj,k,arr,zl=RWZ2){const zdw=RWZ2+700,r=(zdw-zj)/2,zf=zl+(k%2?3:-3),r2=(zdw-zf)/2,w=pre.slice();w.push([xb,zj,460,125]);const iB=w.length-1;
  w.push(...arc(xb,zj+r,r,-PI/2,PI/2,460,125,26,360,98),[-2900,zdw,330,90]);const iBase=w.length-1;
  w.push(...arc(-2900,zf+r2,r2,PI/2,PI*1.5,330,88,26,120,76));const iF=w.length-1;
  const td=w.length,ex=arr.ex||1388;w.push([-1150,zf,0,68],[-700,zf,0,40]);const X=!arr.noLC&&(arr.side!=='S'||arr.lcS)?rollExitLC(w,zl,arr.tail,k,arr.side==='S'):rollExit(w,zl,arr.side,ex,arr.tail);
  return {w,td,iB,iBase,iF,iC:X.iC,xz:X.xz,xc:X.xc??(arr.side==='S'?1388:ex),ovh:true,iLC:X.iLC,lcz:X.lcz,slot:X.slot,iEnt:X.iEnt,lcT:X.lcT};}
function retW(k,arr,p0,zl){const zj=RWZ2-15*k,x0=-22*k,pre=p0?[p0]:[];pre.push([-11000+x0,zj,650,150],[-5200+x0,zj,470,132]);return buildPattern(pre,-200+600*k,zj,k,arr,zl);}   // 편대(에셜론 대형)로 천천히 이니셜 진입
// 야간 전투기: 오버헤드 없이 폭격기처럼 긴 직선 접근. 2·3·4번기는 완만한 S자로 돌아 들어가 앞 기체와 약 1.8km씩 간격을 벌림
// (13L로 내리는 기체는 북쪽, 13R은 남쪽으로 돌아서 서로 겹치지 않음)
function nightW(k,arr,p0,zl){const w=[p0||[-19000,RWZ2,1300,190]],a=w[0],ax=-8000,ay=430,L=Math.hypot(ax-a[0],zl-a[1]),E=1800*k,sg=zl===RWZ?-1:1;
  const pt=(t,d)=>[a[0]+(ax-a[0])*t,a[1]+(zl-a[1])*t+sg*d*(1-Math.cos(2*PI*t))/2];let d=0;
  if(E>0){let lo=0,hi=15000;for(let it=0;it<32;it++){const m=(lo+hi)/2;let s=0,q=pt(0,m);for(let i=1;i<=60;i++){const r=pt(i/60,m);s+=Math.hypot(r[0]-q[0],r[1]-q[1]);q=r;}if(s-L<E)lo=m;else hi=m;}d=lo;}
  const N=E>0?30:4;for(let i=1;i<=N;i++){const t=i/N,r=pt(t,d);w.push([r[0],r[1],a[2]+(ay-a[2])*t+60*k*Math.sin(PI*t),a[3]+(100-a[3])*t]);}
  const iA=w.length-1,ex=arr.ex||1388,zf=zl+(k%2?3:-3);w.push([-4000,zf,190,86]);const td=w.length;w.push([-1150,zf,0,70],[-700,zf,0,40]);
  const X=!arr.noLC&&(arr.side!=='S'||arr.lcS)?rollExitLC(w,zl,arr.tail,k,arr.side==='S'):rollExit(w,zl,arr.side,ex,arr.tail);
  return {w,td,iB:iA,iBase:iA,iF:iA,iC:X.iC,xz:X.xz,xc:X.xc??(arr.side==='S'?1388:ex),ovh:false,night:true,iLC:X.iLC,lcz:X.lcz,slot:X.slot,iEnt:X.iEnt,lcT:X.lcT};}
const fRet=()=>DAY?retW:nightW;
// 대형기(폭격기 · 수송기) 직진 입항
function straightIn(p0,zl,side,ex,tail,vt=72){const o=p0?1:0,w=[...(p0?[p0]:[]),[-17000,zl,1500,150],[-7500,zl,500,vt+20],[-1100,zl,0,vt],[0,zl,0,38]];
  if(side==='S'){w.push([1000,zl,0,14],[1376,zl+12,0,8],[1388,zl+RWW/2+12,0,8]);let iC=null,xz=null;if(zl===RWZ){w.push([1388,RWZ2-RWW/2-14,0,6]);iC=w.length-1;xz=RWZ2;w.push([1388,RWZ2+RWW/2+12,0,8]);}w.push(...tail);return {w,td:2+o,iB:o,iBase:1+o,iF:1+o,ovh:false,iC,xz,xc:1388};}
  w.push([1000,zl,0,12],[1376,zl-12,0,8],[1388,zl-RWW/2-12,0,8]);let iC=null,xz=null;if(zl===RWZ2){w.push([1388,RWZ+RWW/2+14,0,6]);iC=w.length-1;xz=RWZ;w.push([1388,RWZ-RWW/2-12,0,8]);}
  w.push([1388,TWZ+12,0,8],...tail);return {w,td:2+o,iB:o,iBase:1+o,iF:1+o,ovh:false,iC,xz,xc:1388};}
/* ---------- 관제 · 운항 엔진 ----------
   사령관(나)이 격납고를 골라 편대를 만들고 임무를 내리면: 무장 장착 → 조종사 탑승 → 시동 → 택싱 → 한 대씩 연속 이륙 → 임무 공역 → (귀환 명령) → 오버헤드 → 착륙 → 격납고.
   지상에서는 앞 기체와 50m 간격을 유지하고, 관제 허가가 없는 정지선에서 멈춘다. 허가는 자동 관제가 내주거나 관제탑에서 직접 내준다. */
const FLIGHTS=[],SKY=[],UNITS=[];
const CTRL={manual:false,ops:0,acc:0,warn:[],crash:null};
const WIND='바람 130도 6노트';const ME='관제탑(나)';
let ACT=[],dtG=0;
const MIS={CAP:{n:'전투초계비행 (CAP)',s:'CAP',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1500},
  ACM:{n:'공대공 훈련 (BFM)',s:'공대공 훈련',load:{f15e:'TR',f22:'AA',f35:'AA'},bingo:1080},
  BOMB:{n:'폭격 훈련 (공대지 사격장)',s:'폭격 훈련',load:{f15e:'CAS',f35:'AG'},bingo:1320},
  ESC:{n:'호위',s:'호위',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1900},
  TESC:{n:'수송기 호위',s:'수송기 호위',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:2400},
  RECON:{n:'전술 정찰 (사진 정찰)',s:'전술 정찰',load:{f15e:'TR',f35:'AA'},bingo:1700},
  AAR:{n:'공중급유 훈련 (KC-330)',s:'공중급유 훈련',load:{f15e:'AA',f22:'AA',f35:'AA'},bingo:1500},
  MAR:{n:'해상 초계 (동해)',s:'해상 초계',load:{f15e:'AG',f35:'AG',f22:'AA'},bingo:1800},
  TRN:{n:'수송 임무',s:'화물 수송',bingo:9000},TNK:{n:'공중급유 지원 (KC-330 급유 궤도)',s:'공중급유 지원',bingo:7000},
  CAPR:{n:'CAP 공중급유 (초계기 연료 보급)',s:'CAP 공중급유',bingo:7600},
  STRIKE:{n:'실전 타격 (작전 표적)',s:'실전 타격',load:{f15e:'AG',f35:'AG'},bingo:2600},
  INT:{n:'긴급 요격 (방공)',s:'긴급 요격',bingo:1500},STK:{n:'타격 대기 궤도',s:'타격 대기',bingo:1500}};
const BOMBER_T=new Set(['b52','b1b','b2','c17','c130','c5','kc330']),BOMB_T=new Set(['b52','b1b','b2']),TRANS_T=new Set(['c17','c130','c5']);   // BOMBER_T: 대형기(직진 입항 · 단기 편성)
const misOK=(m,ty)=>ty==='kc330'?(m==='TNK'||m==='CAPR'):(m==='TNK'||m==='CAPR')?false:TRANS_T.has(ty)?m==='TRN':m==='TRN'?false:(m==='BOMB'||m==='STRIKE')?ty!=='f22':BOMB_T.has(ty)?false:m==='RECON'?ty!=='f22':true;
const RANGE={x:3000,z:-6500,y:-1.2};
function parkPose(J,sp){if(sp.onPark)sp.onPark();J.m.path=tTable(mkPath(sp.dep().w));J.m.o={};J.m.hdg=undefined;J.m.bank=0;J.m.loop=false;J.s=0;J.v=0;J.kin=false;poseAt(J.m,0,0,0);J.m.ab.forEach(c=>c.visible=false);J.g.visible=true;J.act=false;J.R=null;J.gates=null;J.waitG=null;
  if(J.it){J.g.updateMatrixWorld(true);J.it.pos.copy(J.g.localToWorld(new THREE.Vector3(J.it.eye.x+SIDE[J.it.type],1.4,J.it.eye.z)));}}
function regFlightJet(J,type){const e=new THREE.Vector3(...EYE[type]);const it={kind:'board',type,g:J.g,eye:e,pos:new THREE.Vector3(),J,off:()=>J.act||!J.g.visible};J.it=it;AIRS.push(it);interact.push(it);}
function dissolve(F){const i=FLIGHTS.indexOf(F);if(i>=0)FLIGHTS.splice(i,1);(F.tmpP||[]).forEach(rmPerson);F.tmpP=[];
  F.jets.forEach(J=>{J.F=null;J.act=false;J.kin=false;if(J.U){J.U.F=null;J.cs=J.U.no;}});}
function profV(P,s){return pathAt(P,Math.max(0,Math.min(P[P.length-1][4]-1e-3,s)),{})[3];}
// 지상 이동: 경로 속도표 + 정지선 + 앞 기체 간격(중심 간 50m · 엔진 후류 고려)
function stepJet(J,dt){const P=J.m.path,L=P[P.length-1][4],p=pathAt(P,J.s,J.m.o);J.waitG=null;
  if(p[2]>3&&J.v>=20)J.v=p[3];
  else{const roll=J.sTo!=null&&J.s>J.sTo+.5&&!J.air&&profV(P,J.s+40)>25;   // 이륙 활주: 정해진 회전 지점에서 이륙 속도가 되도록 일정하게 가속 (예전엔 경로 속도표를 따라가 처음이 너무 느렸음)
    if(roll&&J.rollA==null){let sR=0,vR=80;for(let i=1;i<P.length;i++)if(P[i][4]>J.s&&P[i][2]>3){sR=P[i-1][4];vR=P[i-1][3];break;}J.rollV=vR+6;J.rollA=Math.max(1.8,Math.min(9,(vR*vR-Math.max(J.v,4)**2)/(2*Math.max(60,sR-J.s))));}
    if(!roll)J.rollA=null;
    let vt=roll?J.rollV:Math.max(p[3],profV(P,J.s+40));if(!roll)for(const d of[10,25,50,90])vt=Math.min(vt,Math.sqrt(profV(P,J.s+d)**2+2*3.2*d));
    let gS=1e9;if(J.gates)for(const g of J.gates){if(g.s>J.s-.5&&!g.ok()){gS=g.s;vt=Math.min(vt,Math.sqrt(2*2.2*Math.max(0,g.s-J.s-.3)));if(g.s-J.s<6)J.waitG=g.id;break;}}
    if(J.hold!=null){vt=Math.min(vt,Math.sqrt(2*2.5*J.hold));if(J.hold<4&&!J.waitG)J.waitG='yield';}
    if(J.F&&J.F.tStop&&canStopJ(J))vt=0;   // 사령관 '택싱 정지' 지시: 그 자리에 멈춰 알러트에 길을 내줌
    if(J.v<25){let AH=null;for(const Q of ACT){if(Q.J===J||Q.alt>3)continue;const dx=Q.x-p[0],dz=Q.z-p[1],d=Math.hypot(dx,dz);if(d>135)continue;let g=-1;
        // 같은 편대도 다른 편대도: 내 앞길(다음 정지 관문까지) 위에 있을 때만 50m 뒤에서 따라감 — 라스트 찬스 칸처럼 옆자리에 서 있으면 지나감
        {if(!AH){AH=[];const o={i:J.m.o.i||0};for(const q of[6,16,26,36,46,58,70,84,100,118]){const a=pathAt(P,Math.min(L-1e-3,J.s+q),o);AH.push([a[0],a[1],q]);}}
          for(const a of AH)if(J.s+a[2]<=gS+3&&Math.hypot(Q.x-a[0],Q.z-a[1])<13){g=a[2];break;}}
        if(g>=0)vt=Math.min(vt,Math.max(0,(g-50)*.4));}}
    const up=roll?J.rollA:profV(P,J.s+40)>25?8:2.2;J.v+=Math.max(-3.5*dt,Math.min(up*dt,vt-J.v));if(J.v<0)J.v=0;}
  J.s=Math.min(L,J.s+J.v*dt);return poseAt(J.m,J.s,dt,J.v);}
// ---- 활주로 상황 (활주로별)
const onRwy=(Q,z)=>Q.alt<4&&Math.abs(Q.z-z)<RWW/2+10&&Q.x>-1460&&Q.x<1460;
function rwyFree(z,F){if(z==null)return true;for(const Q of ACT){if(F&&Q.F===F)continue;if(onRwy(Q,z))return false;}return true;}
function crossFree(z,F,xc){if(z==null)return true;for(const Q of ACT){if(F&&Q.F===F)continue;if(!onRwy(Q,z))continue;if(Q.v<1&&!Q.J.R&&Math.abs(Q.x-xc)>45)continue;return false;}return true;}
function rwyClearLand(J){const z=J.rwz||RWZ2;for(const Q of ACT){if(Q.J===J||!onRwy(Q,z))continue;if(Q.F===J.F&&Q.J.landed&&Q.J.rwz===z&&Q.x>-1000)continue;return false;}return true;}
// 그 활주로에 내려오는 기체(베이스 이후) 또는 착륙 후 아직 활주로 위
function arrShort(z){if(z==null)return false;for(const Q of ACT){const J=Q.J;if(!J.R||!J.m||J.kin||(J.rwz||RWZ2)!==z)continue;if(!J.landed&&J.s>=J.m.path.ws[J.R.iBase])return true;if(J.landed&&onRwy(Q,z))return true;}return false;}
const depRollZ=(z,F)=>FLIGHTS.some(G=>G!==F&&G.st==='dep'&&G.order.some(J=>J.rwz===z&&!J.air&&!J.kin&&J.s>J.sTo+3&&J.v<55&&J.waitG!=='go'));
const scrPending=F=>FLIGHTS.some(G=>G!==F&&G.alert&&(G.st==='scr'||(G.st==='dep'&&G.order.some(J=>!J.air&&!J.kin))));
const rwyBlocked=z=>ACT.some(Q=>onRwy(Q,z)&&Q.v<3&&!Q.J.R);   // 정렬해 서 있는 출발기(이륙 명령 대기 등)
// ---- 허가
function clrCrossX(F,id,auto){if(F.clr[id])return;F.clr[id]=true;radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${id==='crossL'?'13L':id==='crossB'?'13R · 13L':'13R'} 횡단 승인.`);}
const clrCrossL=(F,auto)=>clrCrossX(F,'crossL',auto);
function clrTaxi(F,auto){if(F.st!=='prep'&&F.st!=='scr')return;if(!F.ready)return;startDep(F);const L=F.order[0],rw=RWN(L.rwz);
  radio(auto?'관제탑':ME,F.alert?`${F.cs} 편대, 스크램블. 활주로 13L로 택싱, 정지선에서 멈추지 말 것. ${WIND}.`
    :`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${rw}로 택싱${F.lc?', 라스트 찬스 구역 경유':''}${L.rwx!=null?`, ${RWN(L.rwx)} 정지선 앞 대기`:''}.`);}
function clrCross(F,auto){if(F.clr.cross)return;F.clr.cross=true;const L=F.order[0];radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, 활주로 ${RWN(L.rwx)} 횡단 승인. ${RWN(L.rwz)}로 계속 택싱.`);}
function clrTakeoff(F,auto){if(F.clr.toF)return;F.clr.toF=true;const n=F.order.length,rw=RWN(F.order[0].rwz);
  if(F.holdGo){radio(auto?'관제탑':ME,`${F.cs}1, 활주로 ${rw} 진입 후 정렬 대기 (라인업 앤 웨이트). ${WIND}.`);setTimeout(()=>radio(`${F.cs}1`,`${rw} 정렬 대기, ${F.cs}1.`),1500);return;}
  radio(auto?'관제탑':ME,`${F.cs}${F.bomber?'1':' 편대'}, ${WIND}, 활주로 ${rw} ${n>1?'한 대씩 차례로 ':''}이륙 허가.`);setTimeout(()=>radio(`${F.cs}1`,F.alert?'이륙 허가, 13L. 맥스 애프터버너.':`${rw} 이륙 허가, ${F.cs}${F.bomber?'1':' 편대'}.`),1500);}
// 폭격기: 활주로에 정렬해 멈춘 뒤 사령관 이륙 명령
function orderGo(F){if(!F||F.st!=='dep'||!F.holdGo||F.goCmd)return;F.goCmd=true;const rw=RWN(F.order[0].rwz),who=F.cs+(F.bomber?'1':' 편대');radio('합참의장(나)',`${who}, 출격하라.`);ordUpd=1;
  setTimeout(()=>radio('관제탑',`${who}, ${WIND}, 활주로 ${rw} ${F.order.length>1?'한 대씩 차례로 ':''}이륙 허가.`),1200);setTimeout(()=>radio(`${F.cs}1`,`${rw} 이륙, ${who}. 출력 최대.`),2600);}
// 착륙 활주로 배정: 1번기 13R → 2번기 13L → 3번기 13R → 4번기 13L (막혀 있으면 다른 쪽)
// 편대(2기 이상 전투기)는 무조건 번갈아: 13R이 막혀 있으면 순서만 뒤집어 13L부터 — 그래도 한 활주로에 연달아 내리지 않음. 막힌 활주로 앞에서는 복행
function planLand(F){const bl={[RWZ]:rwyBlocked(RWZ),[RWZ2]:rwyBlocked(RWZ2)},big=F.bomber||F.order.length<2,flip=!big&&bl[RWZ2]&&!bl[RWZ];
  F.order.forEach((J,k)=>{if(F.lrw){J.rwzPlan=F.lrw==='L'?RWZ:RWZ2;return;}const sp=J.home||J.sp;if(sp&&sp.arr&&sp.arr.side==='S'&&!sp.arr.lcS){J.rwzPlan=RWZ2;return;}
    let z=(k%2===0)!==flip?RWZ2:RWZ;if(big&&bl[z]&&!bl[z===RWZ?RWZ2:RWZ])z=z===RWZ?RWZ2:RWZ;J.rwzPlan=z;});}
// 사령관 지정 착륙 활주로 (L · R · null=교대). 이미 패턴에 들어온 편대는 브레이크 전 기체만 새 활주로로 다시 배정
function setLandRw(F,r){F.lrw=r;const nm=r?`13${r}`:'13L · 13R 교대';radio('합참의장(나)',`${F.cs}${F.bomber?'1':' 편대'}, 착륙 활주로 ${nm}.`);
  if(F.st==='rtb'&&F.appr)planLand(F);
  if(F.st==='ret'){planLand(F);let n=0;F.order.forEach(J=>{if(J.landed||!J.R||J.s>=J.m.path.ws[J.R.iB]||J.rwzPlan===J.rwz)return;const p=J.g.position,p0=[p.x,p.z,p.y,J.v],z=J.rwzPlan;
      const R=J.sp.ret?J.sp.ret(J.k,p0,z):fRet()(J.k,J.sp.arr,p0,z);J.rwz=z;J.m.path=mkPath(R.w);J.R=R;J.s=0;J.m.o={};J.landClr=false;J.baseCall=false;J.brk=false;J.gates=crossGates(J,R);n++;});
    J0=F.order[0];setTimeout(()=>radio(`${F.cs}1`,n?`착륙 활주로 ${nm}로 변경.`:`이미 패턴 진입 — 다음 접근부터 ${nm}.`),1400);}
  else setTimeout(()=>radio(`${F.cs}1`,`착륙 활주로 ${nm}, 확인.`),1400);ordUpd=1;}
let J0=null;
/* ---------- 토잉카(견인차): 귀환기를 엄체호 · 격납고 안으로 밀어 넣고, 유도로에서 마주쳐 멈춘 기체를 옆으로 빼 줌 ---------- */
const NOSE={f18:9.3,c5:37.7,f15e:9.8,f16:7.6,f22:9.6,f35:7.9,b2:10.6,b52:24,b1b:22,c17:26,c130:15,kc330:29};
function mkTug(){const g=new THREE.Group(),y=M(0xd8a31c,.55,.25),dk=M(0x1b1e22,.8,.2);box(2.3,1.0,4.4,y,0,.95,0,g);box(2.0,1.15,1.5,dk,0,2.0,-1.1,g);box(2.1,.1,1.6,y,0,2.62,-1.1,g);
  const bar=box(.16,.16,3.4,M(0x8a8d90,.5,.6),0,.6,3.8,g);for(const sx of[-1,1])for(const sz of[-1.5,1.5]){const w=cyl(.48,.48,.38,dk,12);w.rotation.z=PI/2;w.position.set(sx*1.15,.48,sz);g.add(w);}
  const bc=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),abeaconM);bc.position.set(0,2.75,-1.1);g.add(bc);shadows(g);scene.add(g);return g;}
// o.turn: 기체가 격납고 입구에 기수를 들이밀고(전면) 멈춘 상태 → 토잉카가 기수에 붙어 뒤로 밀며 180° 돌린 뒤 꼬리부터 밀어 넣음(후면 주차)
function towStart(J,A,B,hd,o={}){const T=J.tow={A,B,hd,ph:0,t:0,o,tug:mkTug()};J.stuckT=0;J.v=0;
  if(o.turn){const h0=J.g.rotation.y,fi=[Math.sin(h0),Math.cos(h0)];T.A0=A;T.hd0=h0;T.A=[A[0]-fi[0]*7,A[1]-fi[1]*7];const d=Math.atan2(Math.sin(hd-h0),Math.cos(hd-h0));T.dir=d>=0?1:-1;}}
function towTick(J,dt){const T=J.tow,g=J.g,n=NOSE[J.type||(J.F&&J.F.ac)]||10,lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ease=t=>t*t*(3-2*t);T.t+=dt;
  let P=T.ph<2?T.A:T.ph<4?T.B:T.A,tugOff=4.6,H=T.hd;const D=Math.hypot(T.B[0]-T.A[0],T.B[1]-T.A[1]),dur=Math.max(8,D/1.3);
  if(T.ph===0){if(T.o.turn){P=T.A0;H=T.hd0;}tugOff=4.6+30*(1-ease(Math.min(1,T.t/7)));if(T.t>8.5){T.ph=T.o.turn?5:1;T.t=0;}}
  else if(T.ph===5){const TD=16,u=ease(Math.min(1,T.t/TD)),r=[Math.cos(T.hd0),-Math.sin(T.hd0)],q=lerp(T.A0,T.A,u),sw=T.dir*6*Math.sin(PI*u);
    P=[q[0]+r[0]*sw,q[1]+r[1]*sw];H=T.hd0+T.dir*PI*u;if(T.t>=TD){T.ph=1;T.t=0;}}
  else if(T.ph===1){P=lerp(T.A,T.B,ease(Math.min(1,T.t/dur)));if(T.t>=dur){T.ph=T.o.back?2:4;T.t=0;}}
  else if(T.ph===2){P=T.B;const clear=!ACT.some(Q=>Q.J!==J&&Q.alt<3&&Math.hypot(Q.x-T.A[0],Q.z-T.A[1])<45);T.cl=clear?(T.cl||0)+dt:0;if(T.cl>3||T.t>120){T.ph=3;T.t=0;radio('지상 통제',`${J.cs} 원위치 견인. 택싱 재개.`);}}
  else if(T.ph===3){P=lerp(T.B,T.A,ease(Math.min(1,T.t/dur)));if(T.t>=dur){T.ph=4;T.t=0;}}
  else if(T.ph===4){P=T.o.back?T.A:T.B;tugOff=4.6+30*ease(Math.min(1,T.t/7));if(T.t>7){scene.remove(T.tug);J.tow=null;if(T.o.back){J.stuckT=0;J.v=0;}return;}}
  const f=[Math.sin(H),Math.cos(H)];g.position.x=P[0];g.position.z=P[1];g.rotation.set(0,H,0);const q=T.tug;q.position.set(P[0]+f[0]*(n+tugOff),0,P[1]+f[1]*(n+tugOff));q.rotation.y=H+PI;}
// ---- 택싱 정지: 지상에서 움직이는 편대를 그 자리에 세움 (이륙 활주 중 · 착륙 활주 중엔 불가) → 알러트가 먼저 지나감
const canStopJ=J=>{const F=J.F;if(!F||J.air||J.kin||J.done||J.tow||!J.act)return false;if(F.st==='dep')return J.sTo==null||J.s<J.sTo-2;if(F.st==='ret')return J.landed&&J.v<30;return F.st==='cxl';};
const canStopF=F=>(F.st==='dep'||F.st==='ret'||F.st==='cxl')&&F.order.some(canStopJ);
function taxiStop(F){if(!F)return;if(!F.tStop&&!canStopF(F)){toast(`${F.cs} 편대는 지금 지상 택싱 중이 아닙니다`);return;}F.tStop=!F.tStop;F.tsT=0;F.tsAuto=F.tStop&&(!!EV.cur||ALERTF.some(A=>A.st==='scr'||A.st==='dep'));ordUpd=1;
  radio('합참의장(나)',F.tStop?`${F.cs} 편대, 현 위치에서 정지! 알러트 편대 먼저 보낸다.`:`${F.cs} 편대, 택싱 재개하라.`);setTimeout(()=>radio(`${F.cs}1`,F.tStop?'현 위치 정지, 대기하겠다.':'택싱 재개.'),1300);}
function tStopTick(F,dt){if(!F.tStop)return;if(!canStopF(F)&&F.st!=='dep'&&F.st!=='ret'&&F.st!=='cxl'){F.tStop=false;return;}if(!F.tsAuto)return;
  const busy=!!(EV.cur&&EV.cur.st==='wait')||ALERTF.some(A=>A.st==='scr'||(A.st==='dep'&&A.order.some(J=>!J.air&&!J.kin)));F.tsT=busy?0:F.tsT+dt;
  if(F.tsT>20){F.tStop=false;ordUpd=1;radio('지상 통제',`알러트 편대 이륙 완료. ${F.cs} 편대, 택싱 재개.`);}}
function stuckTick(J,dt){if(J.F&&J.F.tStop){J.stuckT=0;return;}if(!J.air&&!J.tow&&J.waitG==='yield'&&J.v<.3)J.stuckT=(J.stuckT||0)+dt;else J.stuckT=0;}
function towCall(J){if(!J||J.tow||J.air)return;const p=J.g.position,hd=J.g.rotation.y,f=[Math.sin(hd),Math.cos(hd)],r=[Math.cos(hd),-Math.sin(hd)];
  const cand=[1,-1].map(sd=>[p.x-f[0]*20+r[0]*18*sd,p.z-f[1]*20+r[1]*18*sd]),sc=c=>Math.min(...ACT.filter(Q=>Q.J!==J&&Q.alt<3).map(Q=>Math.hypot(Q.x-c[0],Q.z-c[1])),999);
  const B=sc(cand[0])>=sc(cand[1])?cand[0]:cand[1];towStart(J,[p.x,p.z],B,hd,{back:true});ordUpd=1;radio('합참의장(나)',`지상 통제, ${J.cs} 쪽에 토잉카 보내.`);setTimeout(()=>radio('지상 통제',`${J.cs}, 토잉카 투입. 유도로 옆으로 밀어 길을 튼다. 브레이크 풀고 대기.`),1400);}
// 라스트 찬스 점검이 끝난 편대: 비행단장이 활주로 진입을 허가해야 정지선으로 나감
function lcGo(F){if(!F||F.st!=='dep'||F.lcGo)return;F.lcGo=true;ordUpd=1;const rw=RWN(F.order[0].rwz);radio('합참의장(나)',`${F.cs} 편대, 라스트 찬스에서 나와 활주로 ${rw} 진입하라.`);
  setTimeout(()=>radio(`${F.cs}1`,`활주로 ${rw} 진입, ${F.cs} 편대.`),1500);}
const lcWait=F=>F.st==='dep'&&F.lc&&!F.lcGo&&!F.alert&&F.order.every(J=>J.lcDone||J.sLC<0)&&F.order.some(J=>J.sLC>=0);
// 라스트 찬스에서 나갈 때는 반드시 1번기부터: 앞 번호 기체가 칸을 빠져나가(30m 이상 진행) 있어야 다음 기체가 출발
const lcPrevOut=(ord,k)=>{for(let i=0;i<k;i++){const Q=ord[i];if(Q.sLC>=0&&!Q.air&&!Q.done&&!Q.crashed&&Q.act&&Q.s<Q.sLC+30)return false;}return true;};
const lcArrOut=(ord,J)=>{for(const Q of ord){if(Q===J||Q.lcZ!==J.lcZ||Q.lcSlot<=J.lcSlot)continue;if(Q.sLC>=0&&Q.landed&&!Q.done&&!Q.crashed&&Q.act&&Q.s<Q.sLC+30)return false;}return true;};
function clrApproach(F,auto){if(F.st!=='rtb'||F.appr)return;F.appr=true;F.req=null;planLand(F);const P=F.order.map((J,k)=>`${k+1}번기 ${RWN(J.rwzPlan)}`).join(' · ');
  radio(auto?'관제탑':ME,F.bomber?`${F.cs}1, 활주로 ${RWN(F.order[0].rwzPlan)} 직진 입항 승인. ${WIND}. 최종접근 5마일에서 보고.`:!DAY?`${F.cs} 편대, 야간 직진 입항 승인. ${WIND}. 착륙 활주로 ${P}. 1번기부터 간격 벌려 최종접근, 5마일에서 보고.`:`${F.cs} 편대, 오버헤드 승인. ${WIND}. 착륙 활주로 ${P}. 브레이크 보고.`);
  F.L0hold=false;const L=F.order[0];if(L.nav==='circ'){L.nav='pat';L.W=rtbW(F);}}
const rtbW=F=>mkW(!F.bomber&&!DAY?[[-22000,RWZ2,1500,240],[-19000,RWZ2,1200,190]]:F.bomber?[[-21500,RWZ2,1800,200],[-18500,RWZ2,1500,170]]:[[-14500,RWZ2,1400,270],[-12000,RWZ2,900,200]],-1,F.bomber?2500:800);
function clrLand(F,auto){const J=F.order.find(J=>!J.landClr&&!J.landed&&J.R);if(!J)return;J.landClr=true;radio(auto?'관제탑':ME,`${J.cs}, ${WIND}, 활주로 ${RWN(J.rwz)} 착륙 허가.`);}
function orderGA(F){const J=F.order.find(J=>!J.landed&&J.R&&J.s>=J.m.path.ws[J.R.iBase]);if(!J)return;radio(ME,`${J.cs}, 복행하라. 활주로 ${RWN(J.rwz)} 사용 불가.`);goAround(J);}
function crossGates(J,R){const F=J.F,G=[],ws=J.m.path.ws;
  J.lcArr=true;J.lcEnt=false;J.lcDone=false;J.lcPh=0;J.lcZ=R.lcz||null;J.lcSlot=R.slot??-1;J.sLC=R.iLC!=null?ws[R.iLC]:-1;
  // 귀환 점검: 편대 전 기가 점검을 마칠 때까지 칸에서 기다렸다가, 1번기부터 차례로 함께 격납고로 (먼저 끝난 기체가 혼자 가지 않음)
  if(R.iLC!=null)G.push(lcAGate(F,J,ws[R.iLC]));
  if(R.iC!=null){const id=R.xz==='B'?'crossB':R.xz===RWZ?'crossL':'crossR',zs=R.xz==='B'?[RWZ,RWZ2]:[R.xz];
    G.push({s:ws[R.iC],id,ok:()=>F.clr[id]&&zs.every(z=>crossFree(z,F,R.xc??1388)&&!arrShort(z)&&!depRollZ(z,null))});}
  return G.length?G:null;}
function goAround(J){const p=J.g.position;const R=buildPattern([[p.x,p.z,p.y,J.v],[p.x+800,J.rwz,Math.max(p.y,40)+80,118],[1100,RWZ2,340,132]],2300,RWZ2,J.k,J.sp.arr,J.rwz);
  J.m.path=mkPath(R.w);J.R=R;J.s=0;J.m.o={};J.landClr=false;J.baseCall=false;J.brk=true;J.gates=crossGates(J,R);radio(J.cs,'복행, 복행. 오버헤드 재진입.');}
// ---- 출발
const spOpen=sp=>{if(sp.sh)sp.sh.dT=1;if(sp.bh)sp.bh.dT=1;if(sp.ai!=null)aDoorT[sp.ai]=1;},spClose=sp=>{if(sp.sh)sp.sh.dT=sp.sh.open?1:0;if(sp.bh)sp.bh.dT=0;if(sp.ai!=null)aDoorT[sp.ai]=0;},spDoor=sp=>!!(sp.sh||sp.bh||sp.ai!=null);
function depOpts(F,k){return {rw:F.rw||'L',lc:!!F.lc,k};}
// ---- 출발 순서: 편대 안에서는 1→2→3→4번기, 여러 편대가 함께 나가면 먼저 명령받은 편대부터 — 섞이지 않게 한 줄로
// 기체마다 '앞 기체' 하나를 정해, 내 경로가 처음으로 앞 기체 경로에 닿는 곳(합류 지점) 바로 앞에서 앞 기체가 지나갈 때까지 기다림
let DSEQ=0;
function seqMerge(J,Q){const P=J.m.path,PQ=Q.m.path;if(!P||!PQ)return null;const sep=(RAD[J.type||J.F.ac]||10)+(RAD[Q.type||Q.F.ac]||10)+4,A=[],o={i:0},eQ=Math.min(Q.sTo??1e9,PQ[PQ.length-1][4]);
  for(let s=0;s<=eQ;s+=5){const a=pathAt(PQ,s,o);A.push(a[0],a[1],s);}
  const eJ=Math.min(J.sTo??1e9,P[P.length-1][4]),o2={i:0};
  for(let s=0;s<=eJ;s+=4){const a=pathAt(P,s,o2);let bd=sep,bs=-1;for(let i=0;i<A.length;i+=3){const dx=A[i]-a[0],dz=A[i+1]-a[1];if(dx<bd&&dx>-bd&&dz<bd&&dz>-bd){const d=Math.hypot(dx,dz);if(d<bd){bd=d;bs=A[i+2];}}}
    if(bs>=0)return {sJ:Math.max(0,s-8),sQ:bs};}
  return null;}
const seqGone=Q=>!Q.act||Q.air||Q.kin||Q.done||Q.crashed||!Q.F||Q.F.st!=='dep'||!FLIGHTS.includes(Q.F);
// 라스트 찬스 칸이 아직 먼저 온 기체로 차 있으면(세 편대 이상 동시 출격) 그 기체가 칸을 떠날 때까지 출발 대기
const lcSlotBusy=J=>{if(J.sLC<0||!J.lcZ)return false;const lo=J.lcBig?J.lcSlot-1:J.lcSlot,hi=J.lcBig?J.lcSlot+2:J.lcSlot;
  for(const G of FLIGHTS){if(G.st!=='dep')continue;for(const X of G.order){if(X===J||X.lcZ!==J.lcZ||X.sLC<0||seqGone(X)||(X.dseq||0)>=(J.dseq||0))continue;const a=X.lcBig?X.lcSlot-1:X.lcSlot,b=X.lcBig?X.lcSlot+2:X.lcSlot;if(a<=hi&&b>=lo&&X.s<X.sLC+30)return true;}}return false;};
function depSeq(F){const ord=F.order;ord.forEach(J=>J.dseq=++DSEQ);
  const prev=F.alert?[]:FLIGHTS.filter(G=>G!==F&&!G.alert&&G.st==='dep').flatMap(G=>G.order.filter(q=>!seqGone(q)&&q.m&&q.m.path));
  // 앞서 가야 할 모든 기체(다른 편대 + 같은 편대 앞 번호)의 경로에 처음 닿는 곳 바로 앞에서, 그 기체들이 모두 지나갈 때까지 대기
  ord.forEach((J,k)=>{const M=[];for(const Q of[...prev,...ord.slice(0,k)]){const m=seqMerge(J,Q);if(m)M.push([Q,m.sQ,m.sJ]);}
    if(!M.length&&!J.lcZ)return;const sJ=M.length?Math.min(...M.map(q=>q[2])):0;
    J.gates.push({s:sJ,id:'seq',ok:()=>M.every(([Q,sQ])=>seqGone(Q)||Q.s>sQ+35)&&!lcSlotBusy(J)});J.gates.sort((a,b)=>a.s-b.s);});}
function startDep(F){F.st='dep';F.t=0;F.req=null;F.clr={cross:false,toF:false,crossL:false,crossR:false};F.goCmd=false;F.lcGo=false;const ord=F.order;
  ord.forEach((J,k)=>{const sp=J.home;J.sp=sp;J.k=k;J.el=k>>1;J.cs=F.cs+(k+1);const D=sp.dep(depOpts(F,k));J.m.path=tTable(mkPath(D.w));J.m.o={};J.m.loop=false;J.s=0;J.v=0;J.done=false;J.air=false;J.kin=false;J.doorShut=false;J.act=true;J.g.visible=true;J.R=null;J.lastReq=null;
    J.rwz=D.rwz??RWZ;J.rwx=D.rwx??null;J.lcDone=false;J.lcPh=0;J.lcArr=false;J.lcZ=D.lcz||null;J.lcSlot=D.slot??-1;J.cross2=!!D.cross2;J.lcBig=!!D.big;J.goCall=false;J.uid=J.uid||(++UIDN);ladder(J,false);
    const P=J.m.path;J.Tm=tAtS(P,P.ws[D.iM]);J.sX=D.iX!=null&&D.iX>=0?P.ws[D.iX]:-1;J.sTo=P.ws[D.iTo??D.iH];J.sH=J.sTo;J.sLU=P.ws[D.iLU];J.sAir=P.ws[D.iAir];J.sKin=P.ws[D.iAir+1];J.sDoor=P.ws[D.iDoor??3];J.sLC=D.iLC!=null&&D.iLC>=0?P.ws[D.iLC]:-1;
    J.gates=[...(J.sLC>=0?[{s:J.sLC,id:"lc",ok:()=>J.lcDone&&F.lcGo&&lcPrevOut(ord,k)}]:[]),
      ...(J.sX>=0?[{s:J.sX,id:'cross',ok:()=>F.clr.cross&&crossFree(J.rwx,F,-1388)&&!arrShort(J.rwx)&&!depRollZ(J.rwx,F)&&(!J.cross2||(crossFree(RWZ2,F,-1388)&&!arrShort(RWZ2)&&!depRollZ(RWZ2,F)))}]:[]),
      {s:J.sTo,id:'to',ok:()=>F.clr.toF&&!flightRolling(F,J)&&!depRollZ(J.rwz,F)&&(F.alert||(rwyFree(J.rwz,F)&&!arrShort(J.rwz)))},
      ...(F.holdGo?[{s:J.sLU,id:'go',ok:()=>F.goCmd}]:[])];
    if(spDoor(sp))spOpen(sp);if(J.g.userData.bayOpen)setBay(J.g,F.ac,false);if(sp.onDep)sp.onDep();});
  depSeq(F);
  if(!ord.some(J=>J.sX>=0))F.clr.cross=true;
  F.engStop=()=>F.jets.forEach(J=>{if(J.eng){const e=J.eng;e.pg.gain.setTargetAtTime(0,ac.currentTime,1.2);setTimeout(()=>{try{e.o.nodes.forEach(n=>n.stop());}catch(x){}},5000);J.eng=null;}});
  for(const J of ord)if(J.home.bk)for(const k in st.loaded){const l=st.loaded[k];if(l.mesh&&l.ac===J.home.bk)J.g.attach(l.mesh);}
  const gap=F.alert?5:F.bomber?14:7,t0=ord.map((J,k)=>ord[0].Tm+gap*k-J.Tm),mn=Math.min(...t0);ord.forEach((J,k)=>{J.t0=(F.alert?0:2)+t0[k]-mn;const B=J.g.userData.pb;if(B&&B.d>0)J.t0=Math.max(J.t0,B.d*5+1.5);});   // 폭탄창이 다 닫힌 뒤 격납고에서 나옴
  if(!F.alert)setTimeout(()=>radio(`${F.cs}1`,`${F.cs}${F.bomber?'1':` 편대 ${ord.length}기`}, 택싱.`),1500);}
let UIDN=0;
// ---- 라스트 찬스 점검: 점검 칸에 멈추면 칸마다 대기하던 정비사 둘이 다가가 안전핀 · 누유 · 타이어 · 무장을 확인하고 물러난다
const lcFree=J=>{const o=J.lcZ.occ;if(J.lcBig){for(let i=-1;i<3;i++)o[J.lcSlot+i]=null;}else o[J.lcSlot]=null;};
function lcTick(F,J){if(J.sLC<0||J.lcDone||!J.lcZ)return;const C=J.lcZ.crew[J.lcSlot>>1];if(!C)return;
  if(J.lcPh===0){if(J.s>=J.sLC-1.2&&J.v<.4&&!C.busy){C.busy=J;J.lcPh=1;J.lcT=F.t;if(J.k===0)radio('라스트 찬스',J.lcArr?`${F.cs} 편대, 귀환 점검. 무장 안전핀 꽂고 누유 · 타이어 확인.`:`${F.cs} 편대, 라스트 찬스 점검 시작. 브레이크 유지, 손은 캐노피 레일 위로.`);
      C.P.forEach((P,i)=>{const tg=J.lcBig?(i?loc(J,-7.5,-3):loc(J,6.5,6)):i?loc(J,-3.6,-1.6):loc(J,2.4,3.4);P.mode='walk';P.path=mkPath([[P.g.position.x,P.g.position.z,0,1.4],[tg[0],tg[1],0,1.4]]);P.s=0;P.speed=1.4;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode=i?'work':'kneel';P.g.rotation.y=Math.atan2(J.g.position.x-P.g.position.x,J.g.position.z-P.g.position.z);};});}}
  else if(J.lcPh===1&&F.t>J.lcT+(J.lcArr?12:30)){J.lcPh=2;C.P.forEach((P,i)=>{P.mode='walk';P.path=mkPath([[P.g.position.x,P.g.position.z,0,1.4],[P.home[0],P.home[1],0,1.4]]);P.s=0;P.speed=1.4;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';P.g.rotation.y=P.hry;P.back=true;};P.back=false;});}
  else if(J.lcPh===2&&C.P.every(P=>P.back)){J.lcPh=3;J.lcDone=true;C.busy=null;lcFree(J);C.P.forEach(P=>P.mode='marshal');setTimeout(()=>C.P.forEach(P=>{if(!C.busy)P.mode='idle';}),6000);
    if(J.lcArr){const all=F.order.every(q=>q.crashed||q.done||(q.landed&&(q.lcDone||q.sLC<0)));
      if(all){radio('라스트 찬스',`${J.cs} 귀환 점검 이상 없음.`);setTimeout(()=>radio(`${F.cs}1`,`${F.cs} 편대 전 기 귀환 점검 완료. 안쪽 칸 기체부터 차례로 함께 주기장 이동.`),1500);}
      else radio('라스트 찬스',`${J.cs} 귀환 점검 이상 없음. 편대 전 기 점검 끝날 때까지 칸에서 대기.`);return;}
    radio('라스트 찬스',`${J.cs} 점검 이상 없음. 무장 안전핀 제거 완료.`);if(F.order.every(q=>q.lcDone||q.sLC<0)){ordUpd=1;setTimeout(()=>{radio(`${F.cs}1`,`의장님, ${F.cs} 편대 라스트 찬스 완료. 활주로 진입 허가 바랍니다.`);toast(`🛫 ${F.cs} 편대 라스트 찬스 완료 — G 또는 작전(K)에서 활주로 진입 허가`);tone(660,880,.18,'triangle',.08);},1400);}}}
// ---- 귀환 (오버헤드 진입 지점에서 공중 자유비행 → 패턴 경로로 전환)
function startRet(F){F.st='ret';F.t=0;F.req=null;F.clr.crossL=false;F.clr.crossR=false;F.clr.crossB=false;planLand(F);
  F.order.forEach((J,k)=>{const sp=J.home;J.sp=sp;J.k=k;J.cs=F.cs+(k+1);let z=J.rwzPlan||(k%2?RWZ:RWZ2);J.rwz=z;J.rwzPlan=null;
    const K=J.K,K0=F.order[0].K;let p0=K?[K.x,K.z,K.y,K.v]:null;
    // 전투기 편대: 오른쪽 기체가 선두 — 2·3·4번기를 1번기 왼쪽 뒤 에셜론 자리(뒤 22m · 왼쪽 15m)에 붙여 진입, 브레이크(우선회)는 오른쪽 선두부터
    if(k>0&&K0&&!sp.ret&&!F.bomber){p0=[K0.x-22*k,K0.z-15*k,K0.y+3*k,K0.v];}
    const R=sp.ret?sp.ret(k,p0,z):fRet()(k,sp.arr,p0,z);J.kin=false;J.m.loop=false;J.m.path=mkPath(R.w);J.R=R;J.s=0;J.v=R.w[0][3];
    J.m.o={};J.done=false;J.opened=false;J.landClr=false;J.landed=false;J.baseCall=false;J.brk=false;J.act=true;J.g.visible=true;J.uid=J.uid||(++UIDN);J.gates=crossGates(J,R);poseAt(J.m,0,0,J.v);});}
// ---- 자동 관제
// 편대 안에서 앞뒤가 바뀌어도(라스트 찬스 칸이 먼저 비는 등) 제일 앞선 기체 기준으로 허가
function autoDep(F){const c=F.clr,ord=F.order;
  const X=ord.find(J=>!J.air&&!J.kin&&J.sX>=0&&J.s>=J.sX-30&&J.s<J.sX+5);
  if(!c.cross&&X&&crossFree(X.rwx,F,-1388)&&!arrShort(X.rwx)&&!depRollZ(X.rwx,F))clrCross(F,true);
  const T=ord.find(J=>!J.air&&!J.kin&&J.s>=J.sTo-(F.alert?260:45)&&(F.alert||(J.lcDone&&F.lcGo)||J.sLC<0));
  if(!c.toF&&T&&rwyFree(T.rwz,F)&&!depRollZ(T.rwz,F)&&!arrShort(T.rwz)&&(F.alert||T.rwz!==RWZ||!scrPending(F)))clrTakeoff(F,true);}
// 같은 편대에서 지금 활주로에 들어가 이륙 활주 중인 기체가 있으면 다음 기체는 정지선에서 기다림 (한 대씩)
// 편대 안 이륙 간격: 앞 기체가 활주를 시작(애프터버너 점화)하면 바로 다음 기체가 활주로에 들어섬 (폭격기는 기존대로 길게)
const flightRolling=(F,J)=>F.order.some(q=>q!==J&&!q.air&&!q.kin&&q.s>q.sTo+1&&q.s<q.sLU+(F.bomber?320:4));
function reqAtGate(F,J){if(J.waitG==='go'&&!J.goCall){J.goCall=true;radio(J.cs,`의장님, ${F.cs}${F.bomber?'1':` 편대 ${F.order.length}기`} 라스트 찬스 점검 완료, 활주로 ${RWN(J.rwz)} 정렬. 출격 명령 대기.`);toast(`🛫 ${F.cs} 편대 이륙 준비 완료 — G 또는 작전(K)에서 출격 명령`);tone(660,880,.18,'triangle',.08);ordUpd=1;return;}
  if(!CTRL.manual||(J.k!==0&&F.order.some(q=>q!==J&&q.waitG===J.waitG)))return;
  if(J.waitG==='cross')radio(J.cs,`관제탑, ${F.cs}${F.bomber?'1':' 편대'} ${RWN(J.rwx)} 정지선 대기. 횡단 요청.`);
  else if(J.waitG==='to')radio(J.cs,`관제탑, ${F.cs}${F.bomber?'1':' 편대'} ${RWN(J.rwz)} 정지선, ${F.holdGo?'진입 요청':'이륙 준비 완료'}.`);
  else if(J.waitG==='crossL'||J.waitG==='crossR'||J.waitG==='crossB')radio(J.cs,`관제탑, ${F.cs} 편대 ${J.waitG==='crossL'?'13L':J.waitG==='crossB'?'13R · 13L':'13R'} 정지선 대기. 횡단 요청.`);}
// ---- 지상 충돌 방지: 앞으로 갈 길(130m)이 서로 겹치면 우선순위 낮은 쪽 · 충돌 지점에서 먼 쪽이 그 앞에서 멈춰 기다린다 (지시 없이 자동)
const RAD={f18:9,c5:36,f15e:10,f16:8,f22:10,f35:8.5,b52:30,b1b:24,b2:27,c17:28,c130:22,kc330:31};
function gndDeconf(){const G=[];
  for(const a of ACT){const J=a.J;J.hold=null;if(a.alt>3||J.kin||J.air||!J.m||!J.m.path||J.done||J.tow)continue;const P=J.m.path,L=P[P.length-1][4];if(J.s>=L-.5)continue;
    let gS=1e9;if(J.gates)for(const g of J.gates){if(g.s>J.s-.5&&!g.ok()){gS=g.s;break;}}
    const n=Math.min(130,L-J.s,Math.max(0,gS-J.s+2)),la=[],o={i:0};for(let d=0;d<=n;d+=6){const q=pathAt(P,J.s+d,o);if(q[2]>3)break;la.push(q[0],q[1],d);}
    const st=J.F&&J.F.t<J.t0&&J.F.st==='dep';
    G.push({a,J,la,r:RAD[J.type||(J.F&&J.F.ac)]||10,pri:(J.F&&J.F.alert&&J.F.st==='dep'?5:0)+(onRwy(a,RWZ)||onRwy(a,RWZ2)?3:0)+(a.v>.5?1:0)-(st?2:0)-(J.F&&J.F.tStop?4:0)});}
  for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const A=G[i],B=G[j];
    if(A.J.F&&A.J.F===B.J.F&&A.J.F.st==='dep'){   // 같은 편대: 한 줄로 따라가는 중이면 앞 기체 따라가기에 맡기고, 서로 다른 통로에서 합류하는 중이면 아래에서 한 대가 양보
      const inL=(X,Y)=>{for(let p=0;p<X.la.length;p+=3)if(Math.hypot(X.la[p]-Y.a.x,X.la[p+1]-Y.a.z)<14)return true;return false;};if(inL(A,B)||inL(B,A))continue;}if(Math.abs(A.a.x-B.a.x)>300||Math.abs(A.a.z-B.a.z)>300)continue;
    const sep=A.r+B.r;let best=1e9,qa=0,qb=0;
    for(let p=0;p<A.la.length;p+=3)for(let q=0;q<B.la.length;q+=3){const sm=A.la[p+2]+B.la[q+2];if(sm>=best)continue;const dx=A.la[p]-B.la[q],dz=A.la[p+1]-B.la[q+1];if(dx*dx+dz*dz<sep*sep){best=sm;qa=A.la[p+2];qb=B.la[q+2];}}
    if(best===1e9)continue;
    let yA=A.pri!==B.pri?A.pri<B.pri:Math.abs(qa-qb)>3?qa>qb:(A.J.uid||0)>(B.J.uid||0);
    if(yA&&qa<4&&qb>=4)yA=false;else if(!yA&&qb<4&&qa>=4)yA=true;
    const Y=yA?A:B,qy=yA?qa:qb;if(qy<4&&(yA?qb:qa)<4)continue;const h=Math.max(0,qy-Y.r-5);Y.J.hold=Y.J.hold==null?h:Math.min(Y.J.hold,h);}}
function buildAct(){ACT=[];for(const F of FLIGHTS)for(const J of F.jets){if(!J.act||!J.g.visible)continue;const p=J.g.position;ACT.push({J,F,x:p.x,z:p.z,alt:p.y,v:J.v||0,cs:J.cs});}}

/* ---------- 공중: 자유 비행(속도 · 선회율 · 상승률 한계) ---------- */
function kinInit(J){const g=J.g,m=J.m;J.K={x:g.position.x,y:g.position.y,z:g.position.z,hd:m.hdg??PI/2,v:J.v||180,vy:(J.v||180)*.3,rate:0,bank:m.bank||0};J.kin=true;J.air=true;
  const ty=J.type||J.F.ac;J.bmax=BOMBER_T.has(ty)?.55:1.15;J.vMax=BOMBER_T.has(ty)?235:(ty==='f15e'?300:320);J.accMax=BOMBER_T.has(ty)?2:5.5;J.vyMax=BOMBER_T.has(ty)?18:85;}
const mkW=(p,lf=-1,adv=700,i=0)=>({p,lf,adv,i,lap:0});
function track(cx,cz,hl,r,alt,v,n=7){const W=[];for(let i=0;i<=n;i++){const a=PI/2-PI*i/n;W.push([cx+hl+r*Math.cos(a),cz+r*Math.sin(a),alt,v]);}
  for(let i=0;i<=n;i++){const a=-PI/2-PI*i/n;W.push([cx-hl+r*Math.cos(a),cz+r*Math.sin(a),alt,v]);}return W;}
function navT(J){const K=J.K;
  if(J.nav==='pat'){const W=J.W;let q=W.p[W.i];
    if(W.i===W.ti&&W.ti>0){const A=W.p[W.ti-1],ux=q[0]-A[0],uz=q[1]-A[1],Ln=Math.hypot(ux,uz),u0=ux/Ln,u1=uz/Ln,t=(K.x-A[0])*u0+(K.z-A[1])*u1,la=J.bmax<.8?Math.max(4500,K.v*22):Math.max(1800,K.v*9);
      if(t<Ln-200)return [A[0]+u0*(t+la),A[1]+u1*(t+la),q[2],q[3]];W.i++;if(W.i>=W.p.length)W.i=W.lf;return W.p[W.i];}if(!q)return [K.x+Math.sin(K.hd)*3000,K.z+Math.cos(K.hd)*3000,K.y,K.v];
    const dx=q[0]-K.x,dz=q[1]-K.z,d=Math.hypot(dx,dz),off=Math.abs(Math.atan2(Math.sin(Math.atan2(dx,dz)-K.hd),Math.cos(Math.atan2(dx,dz)-K.hd)));
    const Rt=K.v*K.v/(9.8*Math.tan(J.bmax||1));if(d<W.adv||(d<Math.max(W.adv*4,2.2*Rt)&&off>1.25)){W.i++;if(W.i>=W.p.length){if(W.lf>=0){W.i=W.lf;W.lap++;}else W.i=W.p.length-1;}q=W.p[W.i];}return q;}
  if(J.nav==='pt')return J.pt;
  if(J.nav==='form'){const L=J.lead.K;if(!L)return [K.x,K.z,K.y,K.v];const [sd,bk,up]=J.slot,dL=Math.hypot(L.x-K.x,L.z-K.z);
    if(dL>3500)return [L.x,L.z,L.y,Math.min(J.vMax,L.v+Math.min(75,(dL-1500)*.04))];
    const H=J.lead.hist||[],td=Math.max(.3,Math.min(11,bk/Math.max(L.v,80))),tt=SIMT-td;let a=null,b=null;for(let i=H.length-1;i>0;i--){if(H[i-1][0]<=tt){a=H[i-1];b=H[i];break;}}
    let px=L.x,pz=L.z,py=L.y,hd=L.hd;if(a){const f=Math.max(0,Math.min(1,(tt-a[0])/Math.max(1e-3,b[0]-a[0])));px=a[1]+(b[1]-a[1])*f;py=a[2]+(b[2]-a[2])*f;pz=a[3]+(b[3]-a[3])*f;if(Math.hypot(b[1]-a[1],b[3]-a[3])>1)hd=Math.atan2(b[1]-a[1],b[3]-a[3]);}
    const f0=Math.sin(hd),f1=Math.cos(hd),dx=px-Math.cos(hd)*sd,dz=pz+Math.sin(hd)*sd,ex=dx-K.x,ez=dz-K.z,along=ex*f0+ez*f1,la=Math.max(250,K.v*2.2);
    return [dx+f0*la,dz+f1*la,py+up,Math.max(120,Math.min(J.vMax,L.v+Math.max(-60,Math.min(60,along*.05))))];}
  if(J.nav==='chase'){const Q=J.tgt.K,r0=-Math.cos(Q.hd),r1=Math.sin(Q.hd);return [Q.x+r0*J.off+Math.sin(Q.hd)*600,Q.z+r1*J.off+Math.cos(Q.hd)*600,J.chAlt,260];}
  if(J.nav==='circ'){const C=J.C,a=Math.atan2(K.z-C.z,K.x-C.x)+C.dir*.5;return [C.x+C.r*Math.cos(a),C.z+C.r*Math.sin(a),C.alt+C.amp*Math.sin(SIMT*.07+C.ph),C.v+25*Math.sin(SIMT*.05+C.ph)];}
  return [K.x+Math.sin(K.hd)*3000,K.z+Math.cos(K.hd)*3000,K.y,K.v];}
function airStep(J,dt){const K=J.K;let [tx,tz,ty,tv]=navT(J);const bmax=J.nav==='circ'?1.35:J.bmax;
  const des=Math.atan2(tx-K.x,tz-K.z);let dh=des-K.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
  const mr=9.8*Math.tan(bmax)/Math.max(K.v,60),rt=Math.max(-mr,Math.min(mr,dh*.9));K.rate+=(rt-K.rate)*Math.min(1,dt*1.6);K.hd+=K.rate*dt;
  for(const Q of J.F.jets){if(Q===J||!Q.kin)continue;const d=Math.hypot(Q.K.x-K.x,Q.K.y-K.y,Q.K.z-K.z);if(d<70)ty+=(K.y>=Q.K.y?1:-1)*80;}
  const vyT=Math.max(-50,Math.min(J.vyMax,(ty-K.y)*.12));K.vy+=(vyT-K.vy)*Math.min(1,dt*.8);K.y=Math.max(150,K.y+K.vy*dt);
  tv=Math.min(tv,J.vMax);K.v+=Math.max(-8*dt,Math.min(J.accMax*dt,tv-K.v));
  K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;
  const tb=Math.max(-bmax,Math.min(bmax,Math.atan(-K.rate*K.v/9.8)));K.bank+=(tb-K.bank)*Math.min(1,dt*2.5);
  const g=J.g;g.position.set(K.x,K.y,K.z);g.rotation.order='YXZ';g.rotation.set(-Math.atan2(K.vy,K.v),K.hd,K.bank);
  J.v=K.v;const m=J.m;m.hdg=K.hd;m.bank=K.bank;m.v=K.v;m.alt=K.y;
  m.abT=(tv-K.v>35||K.vy>55)?1.2:Math.max(0,(m.abT||0)-dt);m.ab.forEach(c=>{c.visible=m.abT>0;c.scale.setScalar(.8+Math.random()*.4);});
  return Math.hypot(K.x-camera.position.x,K.z-camera.position.z,K.y-camera.position.y);}

/* ---------- 임무: 전투초계 · 공대공 훈련(BFM) · 폭격 훈련 · 비상출격 ---------- */
const CAPT=track(0,-9500,4000,2500,6500,220),INTT=track(-3000,-10500,3000,2500,7500,230),STKT=track(-6500,-4500,2500,2500,6000,215);
const RECONW=[[-9000,-16000,6500,250],[4000,-23000,6500,250],[16000,-15000,6000,250],[13000,-4000,5500,250],[-2000,-9000,6000,250]],RECON_NM=['북서 산악 진지','북쪽 교량','동쪽 해안 레이더','남동 항만','기지 북쪽 보급로'];
const CAPRT=track(-1500,-15500,4500,3000,7600,205);   // CAP 급유 궤도: CAP 궤도(기지 북쪽 9.5km) 바로 북쪽
const AART=track(-15000,-15000,6000,3200,7000,210),MART=track(22000,-6000,6000,3500,1200,230);
const MAR_ID=['우리 어선, 조업 구역 안. 이상 없음.','해경 경비함. 이상 없음.','외국 상선, 정상 항로 운항. 이상 없음.','해군 호위함, 훈련 중. 교신 확인.'];
const ACMC=[{x:9500,z:-1500},{x:6500,z:-9800}];
const bombPat=(b,T)=>{const X=(T||RANGE).x,Z=(T||RANGE).z;return b?[[X-13000,Z,3000,195],[X,Z,3000,195],[X+7000,Z,3200,200],[X+9000,Z-9000,3500,200],[X-9000,Z-11000,3500,200],[X-21000,Z-1500,3200,200]]
  :[[X-9000,Z,1300,230],[X,Z,1200,230],[X+4000,Z,2000,230],[X+6000,Z-3500,2500,220],[X-6000,Z-5500,2500,220],[X-13500,Z-800,1600,225]];};
const SLOT={1:[-260,160,30],2:[-520,320,60],3:[-780,480,90]};
function msnNav(F,J){const k=J.k,L=F.order[0];
  if(F.mis==='ESC'||F.mis==='TESC'){escNav(F,J);return;}
  if(F.mis==='RECON'||F.mis==='AAR'||F.mis==='MAR'){const R=F.mis==='RECON'?RECONW:F.mis==='AAR'?AART:MART,pre=F.mis==='RECON'?[[-2500,-3500,5000,260]]:F.mis==='AAR'?[[-4000,-4000,6000,240]]:[[6000,-2000,2500,250]];
    if(k===0){J.nav='pat';J.W=mkW([...pre,...R],pre.length,F.mis==='RECON'?1500:800);}else{J.nav='form';J.lead=k===3?F.order[2]:L;J.slot=k===3?SLOT[1]:SLOT[k];}return;}
  if(F.mis==='TNK'){J.nav='pat';J.W=mkW([[-4000,-4000,6000,200],...AART],1,800);return;}
  if(F.mis==='CAPR'){J.nav='pat';J.W=mkW([[-1500,-6000,6500,200],...CAPRT],1,800);return;}
  if(F.mis==='TRN'){J.nav='pat';J.W=mkW([[-1500,-6000,4500,170],[(F.dest||TRN_DEST).x*.5,(F.dest||TRN_DEST).z*.6,6500,180],[(F.dest||TRN_DEST).x,(F.dest||TRN_DEST).z,6500,180]],-1,2500);F.trn=F.trn||0;return;}
  const form=(lead,slot)=>{J.nav='form';J.lead=lead;J.slot=slot;};
  if(F.mis==='CAP'||F.mis==='INT'||F.mis==='STK'){const ev=F.mis==='INT'&&F.evt,eo=Math.max(0,F.evK||0),T=F.mis==='CAP'?CAPT:ev?track(ev.x+eo*3500,ev.z+eo*1200,2500,2500,Math.max(1500,ev.alt)+eo*900,230):F.mis==='INT'?INTT:STKT,pre=ev?[[ev.x*.45+eo*2500,ev.z*.45,Math.max(1500,ev.alt)+eo*900,300]]:F.mis==='INT'?[[-1500,-5500,7500,290]]:F.mis==='STK'?[[-3000,-1500,5500,250]]:[[4200,-4200,5200,245]];
    if(k===0){J.nav='pat';J.W=mkW([...pre,...T],pre.length);}else if(k===2&&F.mis==='CAP'){J.nav='pat';J.W=mkW([...pre,...T.slice(8),...T],pre.length+8);}else form(k===3&&F.mis==='CAP'?F.order[2]:L,k===3&&F.mis==='CAP'?SLOT[1]:SLOT[k]);}
  else if(F.mis==='ACM'){if(k===0){J.nav='pat';J.W=mkW([[ACMC[0].x-6000,ACMC[0].z+2500,4500,250],[ACMC[0].x-2500,ACMC[0].z,4500,250]],-1);}else form(L,SLOT[k]);}
  else if(F.mis==='BOMB'||F.mis==='STRIKE'){const b=!!J.home.big,T=F.tgt,P=bombPat(b,T),pre=T?[[T.x*.4,T.z*.4,b?4500:4000,b?225:245],P[5]]:b?[[-2000,-3500,3000,200],P[5]]:[[4500,-2500,2200,230],P[5]];J.nav='pat';J.W=mkW([...pre,...P],pre.length,b?3000:800,0);J.W.ti=pre.length+1;J.passes=0;
    if(b){J.nb={b52:18,b1b:12,b2:6}[J.type];J.per={b52:6,b1b:4,b2:2}[J.type];}else{J.bombs=J.g.children.filter(c=>/gbu|GBU|mk8|MK8/.test(c.userData.wt||''));J.per=J.type==='f35'?1:2;J.nb=J.bombs.length;if(F.mis==='STRIKE'&&!J.nb){J.bombs=null;J.nb=b?J.nb:4;J.per=b?J.per:2;}if(J.type==='f16'||J.type==='f18'){J.bombs=null;J.nb=4;J.per=2;}}}}
// 폭격기 호위: 공중에 있는 폭격기 편대를 찾아 양옆 뒤 위쪽에 붙는다. 없으면 타격 대기 궤도에서 기다림
const escOK=G=>G&&FLIGHTS.includes(G)&&G.order[0]&&!G.order[0].hid&&['dep','msn','rtb'].includes(G.st)&&G.order[0].kin&&G.order[0].K;   // 호위: 작전에서 지정한 주 편대 → 없으면 공중의 폭격기 · 수송기 · 타격 편대
const escTarget=F=>escOK(F.escOf)?F.escOf:FLIGHTS.find(G=>G!==F&&G.mis!=='ESC'&&G.mis!=='TESC'&&(F.mis==='TESC'?TRANS_T.has(G.ac):(BOMB_T.has(G.ac)||TRANS_T.has(G.ac)||G.mis==='STRIKE'))&&escOK(G));
function escNav(F,J){const k=J.k,L=F.order[0],B=escTarget(F);F.escB=B||null;
  if(!B){if(k===0){J.nav='pat';J.W=mkW([[-3000,-1500,5500,250],...STKT],1);}else{J.nav='form';J.lead=k===3?F.order[2]:L;J.slot=k===3?SLOT[1]:SLOT[k];}return;}
  const T=B.order[0];if(k===0){J.nav='form';J.lead=T;J.slot=[1300,450,450];}else if(k===2){J.nav='form';J.lead=T;J.slot=[-1300,450,450];}else{J.nav='form';J.lead=k===1?L:F.order[2];J.slot=SLOT[1];}}
// 수송: 목적지 기지까지 비행 → 착륙 · 하역(목적지에 내려가 있는 동안 레이더에서 사라짐) → 자동 귀환
const tkName=()=>{const T=FLIGHTS.find(G=>G.mis==="TNK"&&G.st==="msn");return T?`${T.cs}1 (KC-330)`:"시그너스 (KC-330)";};
const TRN_DEST={x:-46000,z:-34000,name:'원주 기지'};
function setMs(F,s){F.ms=s;}
// CAP 공중급유: 급유 궤도에 도착한 KC-330이 연료가 줄어든 초계 편대(CAP · 요격 · 타격 대기 · 호위 · 해상 초계)를 한 편대씩 불러
// 급유기 왼쪽 뒤에 줄 세운 뒤 한 대씩 붐 접촉 위치(급유기 바로 뒤 아래)로 → 24초 급유 → 오른쪽으로 빠짐 → 전 기 끝나면 연료 만탱크로 원래 임무 복귀
const CAPR_OK=new Set(['CAP','INT','STK','ESC','TESC','MAR']);
function capRefuel(T,L,dt){let G=T.rfG;
  if(G&&(!FLIGHTS.includes(G)||G.st!=='msn'||G.commit||!G.rf)){if(G.rf){G.rf=null;if(FLIGHTS.includes(G)&&G.st==='msn')G.order.forEach(J=>{if(J.kin&&!J.hid)msnNav(G,J);});}G=T.rfG=null;}
  if(!G){T.rfQ=(T.rfQ||0)+dt;if(T.rfQ<5)return;T.rfQ=0;
    // 출격 때 지정한 급유 대상 편대가 있으면 그 편대만(연료가 덜 줄었어도 바로) — 없으면 연료가 줄어든 초계 편대를 알아서
    const tg=(T.rfTo||[]).filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==T);
    const C=tg.length?tg.filter(Q=>Q.st==='msn'&&!Q.rf&&!Q.commit&&Q.order[0]&&Q.order[0].kin):FLIGHTS.filter(Q=>Q!==T&&Q.st==='msn'&&CAPR_OK.has(Q.mis)&&!Q.rf&&!Q.commit&&!BOMBER_T.has(Q.ac)&&Q.order[0]&&Q.order[0].kin&&(Q.mt||0)>MIS[Q.mis].bingo*.15);
    if(!C.length)return;C.sort((a,b)=>b.mt/MIS[b.mis].bingo-a.mt/MIS[a.mis].bingo);G=T.rfG=C[0];G.rf={T,ph:0,t:0,k:-1};
    const ord=G.order.filter(J=>J.kin&&!J.hid),bg=BOMBER_T.has(G.ac);ord.forEach((J,i)=>{J.nav='form';J.lead=L;J.slot=bg?[-90-70*i,110+50*i,-10]:[-55-38*i,60+30*i,-8];});
    radio(`${T.cs}1`,`${G.cs} 편대, ${T.cs} — CAP 급유 궤도 대기 중. 연료 보급 가능, 합류하라.`);setTimeout(()=>radio(`${G.cs}1`,`${T.cs}, ${G.cs} 편대 ${ord.length}기 급유 합류한다.`),2200);return;}
  const R=G.rf,ord=G.order.filter(J=>J.kin&&!J.hid);R.t+=dt;if(!ord.length){G.rf=null;T.rfG=null;return;}
  if(R.ph===0){const d=Math.hypot(ord[0].K.x-L.K.x,ord[0].K.z-L.K.z);if(d<1200||R.t>160){R.ph=1;R.t=0;radio(`${T.cs}1`,`${G.cs} 편대 급유 위치 확인. 붐 내림 — ${ord[0].cs}부터 접촉 위치로.`);}return;}
  const k=Math.floor(R.t/24);
  if(k!==R.k){if(R.k>=0&&ord[R.k]){ord[R.k].slot=[55+38*R.k,60+30*R.k,-8];radio(`${T.cs}1`,`${ord[R.k].cs}, 급유 완료. 분리.`);}R.k=k;
    if(k<ord.length){const J=ord[k];J.slot=BOMBER_T.has(G.ac)?[0,58,-12]:[0,32,-7];radio(J.cs,'접촉. 급유 중.');}
    else{G.mt=0;G.joker=false;G.rf=null;T.rfG=null;if((T.rfTo||[]).includes(G))G.rfOK=T;T.rfJ=(T.rfJ||0)+ord.length;ord.forEach(J=>msnNav(G,J));radio(`${G.cs}1`,`${T.cs}, 편대 전 기 급유 완료 — 연료 만탱크. 임무 구역 복귀.`);}}}
function msnTick(F,dt){const ord=F.order,L=ord[0];if(!L.kin)return;
  if(F.rf){if(!FLIGHTS.includes(F.rf.T)||F.rf.T.st!=='msn'){F.rf=null;ord.forEach(J=>{if(J.kin&&!J.hid)msnNav(F,J);});}
    else{setMs(F,F.rf.ph?`KC-330 공중급유 중 (${Math.max(0,Math.min(ord.length,F.rf.k+1))}/${ord.length})`:`${F.rf.T.cs} 급유기로 합류 중`);return;}}
  if(F.mis==='CAPR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;radio(`${F.cs}1`,'CAP 급유 궤도 도착. 붐 · 날개 급유 포드 준비 완료 — 초계 편대 급유 대기.');}
    if(F.onSta)capRefuel(F,L,dt);
    const left=(F.rfTo||[]).filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==F);setMs(F,!F.onSta?'CAP 급유 궤도로 이동 중':F.rfG?`${F.rfG.cs} 편대 급유 중`:left.length?`급유 궤도 선회 — ${left.map(Q=>Q.cs).join(' · ')} 편대 대기`:`CAP 급유 궤도 선회 · 초계기 대기 (급유 완료 ${F.rfJ||0}기)`);return;}
  if(F.mis==='ESC'||F.mis==='TESC'){F.escT=(F.escT||0)+dt;if(F.escT>4){F.escT=0;const B=escTarget(F);if(B!==F.escB){F.escCall=false;ord.forEach(J=>{if(J.kin)escNav(F,J);});}}
    const B=F.escB;if(B&&!F.escCall&&B.order[0].K&&Math.hypot(L.K.x-B.order[0].K.x,L.K.z-B.order[0].K.z)<3500){F.escCall=true;radio(`${F.cs}1`,`${B.cs}1, ${F.cs} 편대 호위 위치 합류. 위협 감시 중.`);}
    if(F.mis==='TESC'){setMs(F,B?`${B.cs}(${B.type}) 수송기 엄호 중`:'호위 대상 수송기 대기 — 기지 북서쪽 대기 궤도 선회');return;}
    setMs(F,B?`${B.cs} 편대(${B.type}) 호위 중`:'호위 대상 대기 — 대기 궤도 선회');return;}
  if(F.mis==='TRN'){
    if(!F.trn&&Math.hypot(L.K.x-(F.dest||TRN_DEST).x,L.K.z-(F.dest||TRN_DEST).z)<5000){F.trn=1;F.trT=0;ord.forEach(J=>{J.hid=true;J.g.visible=false;});radio(`${F.cs}1`,`${(F.dest||TRN_DEST).name} 착륙. 화물 하역 시작.`);}
    if(F.trn===1){F.trT+=dt;if(F.trT>150){F.trn=2;ord.forEach(J=>{J.hid=false;J.g.visible=true;const K=J.K;K.y=1600;K.v=165;K.hd=Math.atan2(-K.x,-K.z);});radio(`${F.cs}1`,`${(F.dest||TRN_DEST).name} 하역 완료, 이륙. 기지로 귀환한다.`);orderRTB(F,'trn');}}
    setMs(F,!F.trn?`${(F.dest||TRN_DEST).name}(으)로 화물 수송 비행 중`:F.trn===1?`${(F.dest||TRN_DEST).name} 착륙 · 화물 하역 중`:'귀환 중');return;}
  if(F.mis==='RECON'){const W=L.W;if(F.rcI==null){F.rcI=W.i;F.rcN=0;}
    if(W.i!==F.rcI){const p=F.rcI;F.rcI=W.i;if(p>=W.lf&&!F.rcDone){F.rcN++;radio(`${F.cs}1`,`정찰 지점 ${F.rcN} (${RECON_NM[p-W.lf]}) 통과 — 사진 촬영 완료.`);
      if(F.rcN>=RECONW.length){F.rcDone=true;F.wantRTB=true;setTimeout(()=>radio(`${F.cs}1`,'의장님, 정찰 임무 완료. 영상 자료 데이터링크 전송 완료. 귀환 지시 대기.'),2500);}}}
    setMs(F,F.rcDone?'정찰 완료 · 귀환 지시 대기 (정찰 경로 반복 비행)':W.i<W.lf?'정찰 경로 진입 중':`정찰 경로 비행 — 촬영 ${F.rcN||0}/${RECONW.length}`);return;}
  if(F.mis==='TNK'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;radio(`${F.cs}1`,'급유 궤도 도착. 붐 · 날개 급유 포드 준비 완료 — 수유기 대기.');}
    if(F.onSta&&(F.rfTo||[]).length){capRefuel(F,L,dt);const left=F.rfTo.filter(Q=>FLIGHTS.includes(Q)&&Q.rfOK!==F);setMs(F,F.rfG?`${F.rfG.cs} 편대 급유 중`:left.length?`급유 궤도 선회 — ${left.map(Q=>Q.cs).join(' · ')} 편대 대기`:`지정 편대 급유 완료 (${F.rfJ||0}기)`);return;}
    const n=FLIGHTS.filter(G=>G.mis==='AAR'&&G.onSta&&!G.aDone).length;setMs(F,!F.onSta?'급유 궤도로 이동 중':n?`급유 궤도 — 전투기 ${n}개 편대 급유 중`:'급유 궤도 선회 · 수유기 대기');return;}
  if(F.mis==='AAR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;F.aT=0;F.aK=-1;radio(`${F.cs}1`,`시그너스, ${F.cs} 편대 ${ord.length}기 급유 궤도 합류. 급유 요청.`);setTimeout(()=>radio(tkName(),`${F.cs} 편대, 붐 준비 완료. ${F.cs}1부터 접촉 위치로.`),2200);}
    if(F.onSta&&!F.aDone){F.aT+=dt;const k=Math.floor((F.aT-6)/28);if(k>=0&&k!==F.aK&&k<ord.length){F.aK=k;const J=ord[k];radio(J.cs,'접촉. 급유 중.');setTimeout(()=>radio(tkName(),`${J.cs}, 급유 완료. 분리.`),20000);}
      if(F.aT>6+28*ord.length){F.aDone=true;F.mt=0;F.joker=false;F.wantRTB=true;radio(`${F.cs}1`,'편대 전 기 급유 완료. 연료 만탱크 — 체공 시간 연장. 귀환 지시 대기.');}}
    setMs(F,!F.onSta?'급유 궤도로 이동 중':F.aDone?'급유 완료 · 급유기 옆 대기 궤도':`KC-330 공중급유 중 (${Math.max(0,Math.min(ord.length,(F.aK??-1)+1))}/${ord.length})`);return;}
  if(F.mis==='MAR'){if(!F.onSta&&L.W.i>=L.W.lf){F.onSta=true;F.staT=0;radio(`${F.cs}1`,'동해 초계 구역 도착. 해상 레이더 탐색 시작, 고도 4천 피트.');}
    if(F.onSta){F.staT+=dt;if(!F.mr&&F.staT>40){F.mr=1;F.mrId=MAR_ID[Math.random()*MAR_ID.length|0];radio(`${F.cs}1`,'해상 미상 선박 1척 포착, 초계 구역 동쪽 15마일. 저고도 확인 비행 실시.');}
      if(F.mr===1&&F.staT>85){F.mr=2;F.wantRTB=true;radio(`${F.cs}1`,`식별 완료 — ${F.mrId}`);}}
    setMs(F,!F.onSta?'초계 구역으로 이동 중':F.mr===2?'해상 초계 중 · 특이사항 없음 (귀환 지시 대기 가능)':F.mr===1?'미상 선박 식별 중':'해상 초계 궤도 비행 중');return;}
  if(F.mis==='ACM'){if(!F.acm)F.acm=[null,null];
    for(let e=0;e<2;e++){const a=ord[2*e],b=ord[2*e+1];if(!a||!a.kin)continue;const C=ACMC[e];
      if(!F.acm[e]){if(e===1&&a.nav!=='pt'&&F.acm[0]){a.nav='pt';a.pt=[C.x,C.z,4500,250];if(b&&b.kin){b.nav='form';b.lead=a;b.slot=SLOT[1];}}
        if(Math.hypot(a.K.x-C.x,a.K.z-C.z)<(e?3000:3500)){F.acm[e]={ph:'split',t:0,set:1};radio(a.cs,`${b?a.cs+'·'+b.cs:a.cs}, 훈련 공역 진입. 셋업 시작.`);}else continue;}
      const E=F.acm[e];E.t+=dt;
      if(!b||!b.kin){a.nav='circ';a.C={x:C.x,z:C.z,r:2200,dir:1,alt:4500,amp:600,ph:0,v:230};continue;}
      if(E.ph==='split'){a.nav='pt';a.pt=[C.x+5500,C.z+400,4700,240];b.nav='pt';b.pt=[C.x-5500,C.z-400,4300,240];setMs(F,`BFM 세트 ${E.set} — 셋업 (분리 기동)`);
        if(E.t>38||Math.hypot(a.K.x-b.K.x,a.K.z-b.K.z)>9500){E.ph='in';E.t=0;radio(a.cs,`${a.cs}·${b.cs}, 파이츠 온!`);}}
      else if(E.ph==='in'){a.nav='chase';a.tgt=b;a.off=450;a.chAlt=4700;b.nav='chase';b.tgt=a;b.off=450;b.chAlt=4300;setMs(F,`BFM 세트 ${E.set} — 정면 합류(머지) 중`);
        if(Math.hypot(a.K.x-b.K.x,a.K.z-b.K.z)<1700||E.t>90){E.ph='fight';E.t=0;const mx=(a.K.x+b.K.x)/2,mz=(a.K.z+b.K.z)/2,dir=Math.sign(Math.cos(Math.atan2(a.K.z-mz,a.K.x-mx)+a.K.hd))||1;
          const atk=E.set%2;a.nav='circ';a.C={x:mx,z:mz,r:1700,dir,alt:4500,amp:650,ph:0,v:atk?238:214};b.nav='circ';b.C={x:mx,z:mz,r:1700,dir,alt:4500,amp:650,ph:PI,v:atk?214:238};radio(b.cs,'머지! 선회전 돌입.');}}
      else if(E.ph==='fight'){setMs(F,`BFM 세트 ${E.set} — 선회 교전 중`);const C=a.C,ang=Q=>Math.atan2(Q.K.z-C.z,Q.K.x-C.x);let g=(ang(b)-ang(a))*C.dir;g=((g%(2*PI))+2*PI)%(2*PI);const atk=g<PI?a:b,dfd=atk===a?b:a,gap=g<PI?g:2*PI-g;
        atk.C.v=214+28*Math.max(0,Math.min(1,(gap-.45)/.8));dfd.C.v=214;
        if(E.t>25&&gap<.55&&Math.hypot(atk.K.x-dfd.K.x,atk.K.z-dfd.K.z)<1600){radio(atk.cs,`폭스 투! ${dfd.cs} 킬 콜.`);setTimeout(()=>radio(dfd.cs,'킬 확인.'),1200);E.ph='kio';E.t=0;}
        else if(E.t>110){E.ph='kio';E.t=0;}}
      else if(E.ph==='kio'){if(E.t>3){E.ph='split';E.t=0;E.set++;radio(a.cs,'나크 잇 오프, 나크 잇 오프. 셋업 재개.');}}}
    if(!F.acm[0])setMs(F,'훈련 공역으로 이동 중');}
  else if(F.mis==='BOMB'||F.mis==='STRIKE'){let all=true;const RG=F.tgt||RANGE;
    for(const J of ord){if(!J.kin)continue;const W=J.W;if(J.nb>0)all=false;
      if(W.i===W.ti&&J.nb>0&&J.relLap!==W.lap){const K=J.K;{
          if(!J.runCall){J.runCall=true;radio(J.cs,'IP 통과. 런인, 표적 정동 방향.');}
          const ip=impactPt(K),A=W.p[W.ti-1],T=W.p[W.ti],Ln=Math.hypot(T[0]-A[0],T[1]-A[1]),u0=(T[0]-A[0])/Ln,u1=(T[1]-A[1])/Ln,al=(ip[0]-T[0])*u0+(ip[1]-T[1])*u1,lat=Math.abs((ip[0]-T[0])*u1-(ip[1]-T[1])*u0);
          if(al>=-4&&lat>(F.tgt?2200:J.home.big?650:350)){J.relLap=W.lap;J.runCall=false;radio(J.cs,'라인업 불량 — 드라이 패스. 재진입.');}
          else if(al>=-4){J.relLap=W.lap;J.runCall=false;J.passes++;const n=F.tgt?J.nb:Math.min(J.per,J.nb);for(let i=0;i<n;i++)setTimeout(()=>dropBomb(J),i*(J.home.big?380:300));J.nb-=n;
            radio(J.cs,`투하! ${J.nb>0?`잔여 ${J.nb}발.`:'윈체스터.'}`);if(J.nb<=0){J.W=mkW(track(RG.x,RG.z-1500,3500,3000,J.home.big?5000:4500,210),0,J.home.big?2500:700);J.W.ti=-1;}}}}}
    const P=ord.filter(J=>J.kin).reduce((s,J)=>s+J.passes,0);setMs(F,all?(F.tgt?'전 기 윈체스터 · 표적 상공 이탈 대기 (귀환 지시 대기)':'전 기 윈체스터 · 사격장 상공 대기 (귀환 지시 대기)'):L.W.i<2&&!P?(F.tgt?`${F.tgt.nm}(으)로 침투 중`:'사격장으로 이동 중'):`${F.tgt?'표적 공격':'폭격'} 패스 진행 (누적 ${P}회 투하)`);
    if(all&&!F.wcall){F.wcall=true;radio(`${F.cs}1`,`의장님, ${F.cs} 편대 전 기 윈체스터. 귀환 지시 대기.`);if(F.evt&&F.evt.ag&&!F.evt.res)setTimeout(()=>{if(F.evt&&!F.evt.res)evEnd(F,true);},2500);}}
  else{const T=F.mis;if(!F.onSta&&L.W&&L.W.i>=L.W.lf&&L.W.lf>=0){F.onSta=true;F.staT=0;
      radio(`${F.cs}1`,T==='INT'?`요격 지점 도착. 레이더 콘택트, ${F.evt?F.evt.what:'미상 항적 1기, 고도 2만 2천.'}`:T==='STK'?'타격 대기 궤도 진입. 표적 지시 대기.':`CAP 스테이션 도착. 레이더 탐색 중, 피아식별 이상 없음.`);}
    if(F.onSta){F.staT+=dt;const ev=F.evt;if(T==='INT'&&!F.vid&&F.staT>35){F.vid=true;radio(`${F.cs}1`,ev?'탈리 호. '+ev.id[0]:'탈리 호. 육안 확인 — 민간 경비행기, 항로 이탈. 무선 교신 시도 중.');}
      if(T==='INT'&&F.vid===true&&F.staT>80){F.vid=2;radio(`${F.cs}1`,ev?ev.id[1]:'미상 항적 교신 성공, 항로 복귀 유도 완료. CAP 유지.');if(ev)evEnd(F,true);else F.wantRTB=true;}}
    setMs(F,!F.onSta?(T==='INT'?'요격 지점으로 초음속 대시':'임무 공역으로 이동 중'):T==='INT'?(F.vid===2?'요격 완료 · CAP 유지':'미상 항적 요격 중'):T==='STK'?'타격 대기 궤도 비행 중':'CAP 궤도 비행 중 (레이스트랙)');}}
// 투하 · 탄도 · 폭발
const BOMBS=[],FXS=[];const _bq=new THREE.Quaternion(),_bv=new THREE.Vector3();
function impactPt(K){let x=K.x,y=K.y,z=K.z,vx=Math.sin(K.hd)*K.v,vz=Math.cos(K.hd)*K.v,vy=K.vy;const h=.25;for(let i=0;i<300&&y>RANGE.y;i++){const sp=Math.hypot(vx,vy,vz),k=1.1e-4*sp;vx-=k*vx*h;vz-=k*vz*h;vy-=(9.8+k*vy)*h;x+=vx*h;y+=vy*h;z+=vz*h;}return [x,z];}
const bombGeo=new THREE.CylinderGeometry(.18,.18,2.3,10),bombM=M(0x56604a,.6,.3);
function dropBomb(J){if(!J.kin)return;const K=J.K;let m;
  if(J.bombs&&J.bombs.length){const s=J.bombs.shift();J.g.updateMatrixWorld(true);s.getWorldPosition(_bv);s.getWorldQuaternion(_bq);m=s.clone(true);s.visible=false;m.position.copy(_bv);m.quaternion.copy(_bq);}
  else{m=new THREE.Mesh(bombGeo,bombM);m.position.copy(J.g.localToWorld(_bv.set((Math.random()-.5)*1.2,-.6,(Math.random()-.5)*4)));}
  scene.add(m);BOMBS.push({m,vx:Math.sin(K.hd)*K.v,vy:K.vy-1.5,vz:Math.cos(K.hd)*K.v,cs:J.cs,big:!!J.home.big});}
function bombTick(dt){for(let i=BOMBS.length-1;i>=0;i--){const B=BOMBS[i],p=B.m.position,sp=Math.hypot(B.vx,B.vy,B.vz),k=1.1e-4*sp;B.vx-=k*B.vx*dt;B.vz-=k*B.vz*dt;B.vy-=(9.8+k*B.vy)*dt;p.x+=B.vx*dt;p.y+=B.vy*dt;p.z+=B.vz*dt;
    B.m.lookAt(p.x+B.vx,p.y+B.vy,p.z+B.vz);B.m.rotateX(PI/2);
    if(p.y<=RANGE.y+.3){scene.remove(B.m);BOMBS.splice(i,1);boomFX(p.x,p.z,B.big);const d=Math.hypot(p.x-RANGE.x,p.z-RANGE.z);
      if(!B.big&&Math.random()<.9){const cl=((Math.round(Math.atan2(p.x-RANGE.x,RANGE.z-p.z)/(PI/6))+12)%12)||12;setTimeout(()=>radio('사격장 통제',d<6?`${B.cs}, 탄착 불스아이!`:`${B.cs}, 탄착 ${d|0}미터, ${cl}시 방향.`),2500);}}}
  for(let i=FXS.length-1;i>=0;i--){const F=FXS[i];F.t+=dt;const t=F.t,S=F.big?1.6:1;F.fl.scale.setScalar((t<.45?t/.45:1)*16*S);F.fl.material.opacity=Math.max(0,1-t/1.1);F.L.intensity=Math.max(0,7*(1-t/.9));
    F.sm.forEach((q,j)=>{q.position.y+=q.userData.vy*dt*Math.exp(-t/9);q.position.x+=dt*(1.5+j*.1);q.scale.setScalar((4+t*1.7)*S*q.userData.s);q.material.opacity=Math.max(0,.62*(1-t/40));});
    F.dust.scale.setScalar((4+t*30)*S);F.dust.material.opacity=Math.max(0,.5*(1-t/5));if(t>40){scene.remove(F.g);F.sm.forEach(q=>q.material.dispose());FXS.splice(i,1);}}}
const fxSph=new THREE.SphereGeometry(1,12,8),fxFire=new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),fxRing=new THREE.RingGeometry(.6,1,32);
function boomFX(x,z,big){const g=new THREE.Group();g.position.set(x,RANGE.y,z);scene.add(g);const fm=fxFire.clone();fm.color.setRGB(2.4,1.3,.5);const fl=new THREE.Mesh(fxSph,fm);fl.position.y=3;g.add(fl);
  const L={intensity:0};   // 폭발마다 조명을 새로 넣으면 장면 전체 셰이더가 다시 컴파일돼 멈칫함 → 불덩이 밝기만 사용
  const dust=new THREE.Mesh(fxRing,new THREE.MeshBasicMaterial({color:0x9a8a70,transparent:true,depthWrite:false,side:THREE.DoubleSide}));dust.rotation.x=-PI/2;dust.position.y=.5;g.add(dust);
  const sm=[];for(let i=0;i<12;i++){const q=new THREE.Mesh(fxSph,new THREE.MeshStandardMaterial({color:i<4?0x3a3530:0x6e665c,roughness:1,transparent:true,opacity:.6,depthWrite:false}));q.position.set((Math.random()-.5)*16,2+Math.random()*5,(Math.random()-.5)*16);q.userData.vy=i<4?2+Math.random()*3:9+Math.random()*16;q.userData.s=i<4?1.4+Math.random()*.6:.7+Math.random()*.8;g.add(q);sm.push(q);}
  FXS.push({g,fl,L,sm,dust,t:0,big});boomSnd(x,z,big);}
function boomSnd(x,z,big){if(!ac||!NB)return;const d=Math.hypot(x-camera.position.x,z-camera.position.z,camera.position.y);if(d>16000)return;const t=ac.currentTime+d/343;
  const s=ac.createBufferSource();s.buffer=NB;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=d<2500?700:d<6000?260:140;const g=ac.createGain(),v=Math.min(.9,(big?900:550)/(d+300));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(v*.25,t+.5);g.gain.exponentialRampToValueAtTime(.0005,t+(big?3.8:2.8));s.connect(lp).connect(g).connect(master);if(wetG)g.connect(wetG);s.start(t,Math.random()*1.5,4);
  const o=ac.createOscillator();o.type='sine';o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(28,t+1.2);const og=ac.createGain();og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(v*.8,t+.03);og.gain.exponentialRampToValueAtTime(.0005,t+1.8);o.connect(og).connect(master);o.start(t);o.stop(t+2);}
// 사격장: 산 너머 남동쪽 평지 · 표적 원 · 폐전차 표적
{const ft=grassT.clone();ft.needsUpdate=true;ft.repeat.set(5200,5200);const fl=new THREE.Mesh(new THREE.RingGeometry(3700,52000,64,1),M(0xffffff,1,0,{map:ft}));fl.rotation.x=-PI/2;fl.position.y=RANGE.y;scene.add(fl);   // 산 너머 바깥 지면
  const rg=new THREE.Mesh(new THREE.CircleGeometry(900,48),M(0xa89a78,1,0,{map:grassT}));rg.rotation.x=-PI/2;rg.position.set(RANGE.x,RANGE.y+.04,RANGE.z);rg.receiveShadow=true;scene.add(rg);
  const wm=new THREE.MeshBasicMaterial({color:0xe8e4da});for(const [a,b] of[[27,31],[60,63],[110,113]]){const r=new THREE.Mesh(new THREE.RingGeometry(a,b,48),wm);r.rotation.x=-PI/2;r.position.set(RANGE.x,RANGE.y+.08,RANGE.z);scene.add(r);}
  const hm=M(0x3d3a33,.9,.2);for(let i=0;i<6;i++){const a=i*1.1,r=i?40+i*9:0,b=box(6.5,2.2,3.4,hm,RANGE.x+Math.cos(a)*r,RANGE.y+1.1,RANGE.z+Math.sin(a)*r);b.rotation.y=a*1.7;}
  const cm=M(0x5a5246,1,0);for(let i=0;i<40;i++){const a=Math.random()*PI*2,r=Math.random()*260,c=new THREE.Mesh(new THREE.CircleGeometry(3+Math.random()*5,14),cm);c.rotation.x=-PI/2;c.position.set(RANGE.x+Math.cos(a)*r,RANGE.y+.07,RANGE.z+Math.sin(a)*r);scene.add(c);}}

/* ---------- 출격 준비: 무장반 장착 → 조종사 탑승 → 시동 → 점검 → 택싱 요청 ---------- */
const LAD={f18:[2.3,3.2,.6,4.1,2.5],c5:[3.9,22.5,1.0,22.5,1.9],c17:[3.7,19.5,1.0,19.5,1.9],c130:[2.5,9.4,.6,9.4,1.1],f16:[2.1,2.9,.5,3.1,2.3],f15e:[2.4,3.4,.6,4.6,2.6],f22:[2.3,3.6,.6,4.8,2.3],f35:[2.2,2.8,.6,3.7,2.4],b52:[2,16,0,16.5,2.2],b1b:[2,12.5,0,13,2.4],b2:[1.8,5,0,5.5,1.9],kc330:[3.7,22,1.0,22,1.9]};
const CREWN={f18:1,c5:5,f16:1,f15e:2,f22:1,f35:1,b52:5,b1b:4,b2:2,c17:3,c130:4,kc330:3};
function rmPerson(P){if(!P)return;scene.remove(P.g);const i=PPL.indexOf(P);if(i>=0)PPL.splice(i,1);}
const loc=(J,x,z)=>{J.g.updateMatrixWorld(true);const q=J.g.localToWorld(new THREE.Vector3(x,0,z));return [q.x,q.z];};
const CSN={f18:['블랙나이트','스팅어','다이아몬드백'],c5:['리치','갤럭시'],kc330:['시그너스','오아시스'],f15e:['이글','스트라이크','레이','매드독','코브라'],f16:['바이퍼','팰컨','와일드캣'],f22:['랩터','고스트'],f35:['라이트닝','팬텀'],b52:['스트래토'],b1b:['랜서'],b2:['스피릿'],c17:['리치','무버'],c130:['허크']};
function pickCS(ty){const used=new Set(FLIGHTS.map(F=>F.cs));return (CSN[ty]||['블루']).find(c=>!used.has(c))||((CSN[ty]||['블루'])[0]+(FLIGHTS.length+1));}
function orderSortie(us,mk,rw,O){if(!us.length||CTRL.crash)return null;const ty=us[0].type,cs=pickCS(ty);rw=rw||'L';
  const jets=us.map(u=>u.J).map(J=>{const D=J.home.dep({rw}),P=tTable(mkPath(D.w));return [J,tAtS(P,P.ws[D.iM])];}).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);
  const F={name:`${cs} 편대`,cs,type:ANAME[ty],ac:ty,jets,order:jets.slice(),st:'prep',t:0,step:0,mis:mk,bomber:BOMBER_T.has(ty),rw,lc:!BOMBER_T.has(ty)||BOMB_T.has(ty),holdGo:true,trans:TRANS_T.has(ty),clr:{cross:false,toF:false,crossL:false,crossR:false},req:null,tmpP:[],crew:[],mt:0};
  jets.forEach((J,i)=>{J.F=F;J.k=i;J.cs=cs+(i+1);J.sp=J.home;J.trail=[];J.pilotIn=false;J.engT=null;J.inT=null;J.bombs=null;J.nb=0;J.passes=0;J.relLap=-1;});us.forEach(u=>u.F=F);FLIGHTS.push(F);if(O){F.op=O;if(mk==="STRIKE"&&O.tgt)F.tgt=O.tgt;if(O.dest)F.dest=O.dest;}
  radio('합참의장(나)',`${F.name}${F.bomber?'':` ${jets.length}기`}, ${MIS[mk].n} 임무 하달. 활주로 ${rw==='R'?'13R':'13L'} 사용. 출격 준비하라.`);
  setTimeout(()=>radio(`${cs}1`,`${cs}${F.bomber?'1':' 편대'}, 임무 수령. ${F.trans?'화물 적재':'무장 장착'} 후 출격 준비.`),1800);return F;}
function spawnPrepCrew(F){F.jets.forEach((J,k)=>{const ty=J.type,hd=J.g.rotation.y,big=BOMBER_T.has(ty);
    const arm=(big?[[4.5,-1],[-4.5,-1],[0,-8]]:[[3.4,.4],[-3.4,.4]]).map(([x,z],i)=>{const q=loc(J,x,z);const P=mkPerson(q[0],q[1],hd+(x>0?-PI/2:x<0?PI/2:0),{uni:pM.cover,vest:pM.vest,ear:true});P.mode='kneel';P.loc=[x,z];F.tmpP.push(P);return P;});J.armers=arm;
    const c=loc(J,big?6:4.2,big?LAD[ty][1]+8:10.5),C=mkPerson(c[0],c[1],hd+PI,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});C.mode='idle';F.tmpP.push(C);F.crew[k]=C;});}
function armDone(F){const key=MIS[F.mis].load&&MIS[F.mis].load[F.ac];let near=false;
  F.jets.forEach(J=>{if(key){setLoadout(J.g,F.ac,key);}const p=J.g.position;if(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<70)near=true;
    (J.armers||[]).forEach(P=>{const [x,z]=P.loc,sx=x>0?1:x<0?-1:0,big=BOMBER_T.has(J.type),a=loc(J,x,z),b=loc(J,(big?14:10)*sx||-3,big?-12:-11);P.mode='walk';P.path=mkPath([[...a,0,1.3],[...b,0,1.3]]);P.s=0;P.speed=1.3;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';};});});
  if(near)clunk();if(F.trans){radio('화물반',`${F.cs}1 463L 팔레트 적재 · 결박 완료. 적재 중량 확인.`);return;}radio('무장반',`${F.cs} 편대 ${key?PRESET[F.ac]&&PRESET[F.ac][key]?PRESET[F.ac][key].split(' (')[0]+' 무장':'무장':F.bomber?'폭탄창':'무장'} 장착 완료. 안전핀 꽂힘 상태.`);}
function spawnPilots(F){F.jets.forEach((J,k)=>{const ty=J.type,n=CREWN[ty]||1,L=LAD[ty],big=BOMBER_T.has(ty);J.crewIn=0;J.crewN=n;
    for(let i=0;i<n;i++){const st=big?loc(J,16+i*1.4,L[1]+4):loc(J,9.5,-15-i*1.3),W=big?[[...st,0,1.45],[...loc(J,L[0]+3,L[1]),0,1.45],[...loc(J,L[0]+.3,L[1]),0,1.2]]:[[...st,0,1.45],[...loc(J,9.5,L[1]),0,1.45],[...loc(J,L[0]+.4,L[1]),0,1.2]];
      const P=mkPerson(st[0],st[1],J.g.rotation.y,{uni:pM.flight,gsuit:!big,bare:true});F.tmpP.push(P);P.path=mkPath(W);P.s=0;P.speed=1.45;P.once=true;P.o={};P.wait=i*3.5;P.mode='walk';
      P.onEnd=()=>{P.path=mkPath([[...loc(J,L[0],L[1]),0,.55],[...loc(J,(L[0]+L[2])/2,(L[1]+L[3])/2),L[4]*.55,.55],[...loc(J,L[2],L[3]),L[4],.55]]);P.s=0;P.speed=.55;P.o={};
        P.onEnd=()=>{P.g.visible=false;P.path=null;J.crewIn++;if(J.crewIn>=J.crewN){J.pilotIn=true;J.inT=F.t;}};};}});}
// 비상벨: '따르르릉' 하는 소방벨(전기식 벨 — 망치가 종을 초당 약 22번 때림) 약 2.5초 — 알러트 단지 스피커, 거리에 따라 크기
const BELL_DUR=2.5;
function klaxStart(F){if(!ac)return;const t0=ac.currentTime+.05,end=t0+BELL_DUR;
  const env=ac.createGain();env.gain.value=0;const pos=ac.createGain();pos.gain.value=0;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=600;
  env.connect(hp).connect(pos).connect(master);if(wetG)pos.connect(wetG);
  const os=[[1180,.5],[2790,.3],[3960,.2],[5650,.12],[7300,.06]].map(([f,a])=>{const o=ac.createOscillator();o.type='sine';o.frequency.value=f*(1+(Math.random()-.5)*.004);const g=ac.createGain();g.gain.value=a;o.connect(g).connect(env);o.start(t0);o.stop(end+.4);return o;});
  // 망치 타격마다 '띵'하고 빠르게 줄어듦 — 이어지면 '따르르릉'. 끝에서 종이 잠깐 울리다 멈춤
  const per=1/22;env.gain.setValueAtTime(0,t0);for(let s=t0;s<end;s+=per){const k=.85+Math.random()*.15;env.gain.setValueAtTime(k,s);env.gain.exponentialRampToValueAtTime(.28*k,s+per*.92);}
  env.gain.setValueAtTime(.8,end);env.gain.exponentialRampToValueAtTime(.001,end+.38);
  F.kx={pos};}
function klaxTick(F){if(!F.kx||!ac)return;const d=Math.hypot(camera.position.x-ACX,camera.position.z-ACZ);const [lx,lz]=toAL(camera.position.x,camera.position.z),inA=Math.abs(lx)<60&&lz>-13.6&&lz<14;
  F.kx.pos.gain.setTargetAtTime(inA?.32:Math.min(.3,26/(d+50)),ac.currentTime,.1);}
// 공통: 출격 준비 진행(일반 편대 'prep' · 비상대기 'scr')
function prepTick(F,dt){const t=F.t,A=F.alert;
  if(A){if(F.klax>0){F.klax-=dt;klaxTick(F);}if(F.step===0){F.step=2;F.doorAt=1.5;}}
  else{if(F.step===0){F.step=1;F.doorAt=1.2;spawnPrepCrew(F);}
    if(F.step===1&&t>30){F.step=2;armDone(F);spawnPilots(F);}}
  if(F.doorAt&&t>=F.doorAt){F.doorAt=0;F.jets.forEach(J=>spOpen(J.home));if(A)radio('알러트 정비',`${F.cs} 엄체호 문 개방!`);}
  if(F.step>=2){F.jets.forEach((J,k)=>{if(J.pilotIn&&J.engT==null&&F.t>J.inT+(A?3:6)+k*(A?2.5:4)){J.engT=F.t;ladder(J,false);const p=J.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);
        if(ac&&d<700){const pg=ac.createGain();pg.gain.value=0;pg.connect(master);J.eng={o:engStart(pg),pg};}const c=F.crew[k];if(c)c.mode='work';
        if(k===0)radio(`${F.cs}1`,A?'탑승 완료, JFS 시동.':'탑승 완료. JFS 시동, 엔진 시동 시작.');}
      if(J.eng&&ac){const p=J.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);J.eng.pg.gain.setTargetAtTime(Math.min(1.1,28/(d+8)),ac.currentTime,.2);}});
    if(F.step===2&&F.jets.every(J=>J.engT!=null&&F.t>J.engT+(A?66:40))){F.step=3;F.s3=F.t;radio(`${F.cs}1`,A?'양쪽 엔진 정상. 무장 안전핀 제거, 즉시 출격 가능.':F.lc?'엔진 정상. 관성항법 정렬, 조종면 점검 중. 안전핀은 라스트 찬스에서 제거.':'엔진 정상. 관성항법 정렬, 조종면 점검 중.');F.crew.forEach(c=>{if(c)c.mode='kneel';});}
    if(F.step===3&&F.t>F.s3+(A?20:24)){F.step=4;F.ready=true;F.crew.forEach(c=>{if(c)c.mode='marshal';});
      if(F.stby){radio(`${F.cs}1`,`${F.cs} 편대 엔진 시동 완료, 격납고에서 대기. 출격 명령 기다린다.`);ordUpd=1;}
      else{radio(`${F.cs}1`,A?`관제탑, ${F.cs} 편대 스크램블, 즉시 택싱!`:`관제탑, ${F.cs}${F.bomber?'1':` 편대 ${F.jets.length}기`} 출격 준비 완료. 택싱 요청.`);if(!CTRL.manual)F.taxiAt=F.t+(A?.5:3);else F.req='taxi';}}
    if(F.step===4&&F.taxiAt&&F.t>=F.taxiAt&&!CTRL.manual){F.taxiAt=0;clrTaxi(F,true);}}}
// ---- 사령관 명령: 귀환
function orderRTB(F,auto){if(!F||(F.st!=='msn'&&F.st!=='dep'))return;if(F.st==='dep'&&!F.order.every(J=>J.kin))return;F.wantRTB=false;ordUpd=1;if(F.evt&&!F.evt.res){const E=F.evt;if((E.Fs||[]).some(G=>G!==F&&G.evt===E&&FLIGHTS.includes(G)&&['scr','dep','msn'].includes(G.st)))F.evt=null;else evEnd(F,false);}F.st='rtb';F.appr=false;F.req=null;F.rtbT=0;
  if(!auto)radio('합참의장(나)',`${F.name}, 임무 종료. 기지로 귀환하라.`);if(auto!=='trn')setTimeout(()=>radio(`${F.cs}1`,auto?`빙고 연료. ${F.cs} 편대 귀환한다.`:'임무 종료 확인, 귀환한다.'),auto?0:1700);
  F.order.forEach(J=>{if(J.hid){J.hid=false;J.g.visible=true;}});
  F.order.forEach((J,k)=>{J.bombs=J.bombs||null;if(k===0){J.nav='pat';J.W=rtbW(F);}else{J.nav='form';J.lead=F.order[0];J.slot=[-15*k,22*k,3*k];}});}
const arrBusy=F=>FLIGHTS.some(G=>G!==F&&((G.st==='ret'&&G.order.some(J=>!J.landed&&J.s<J.m.path.ws[J.R.iBase]))||(G.st==='rtb'&&G.appr)));
function rtbTick(F,dt){const L=F.order[0];F.rtbT+=dt;if(F.hold){if(!CTRL.manual)holdToggle(F);else{setMs(F,"⏸ 공역 대기 (홀딩) — 해제 지시 대기");return;}}setMs(F,F.appr?(F.bomber||!DAY?'직진 입항 중':'오버헤드 진입 중'):'기지로 귀환 비행 중');
  const inb=L.nav==='pat'&&L.W&&L.W.i===1,dI=inb?Math.hypot(L.K.x-L.W.p[1][0],L.K.z-L.W.p[1][1]):1e9;
  if(!F.appr&&(inb&&dI<5000||L.nav==='circ')){
    if(!CTRL.manual&&!arrBusy(F))clrApproach(F,true);
    else{if(CTRL.manual){if(F.req!=='init'){F.req='init';F.reqT=0;}F.reqT-=dt;if(F.reqT<=0){F.reqT=40;radio(`${F.cs}1`,`관제탑, ${F.cs} 편대 ${F.jets.length}기, 기지 서쪽 15km. 이니셜 진입 요청.`);}}
      else if(!F.holdCall){F.holdCall=true;radio('관제탑',`${F.cs} 편대, 선행 편대 착륙 중. 기지 서쪽 홀딩, 고도 ${F.stack=FLIGHTS.filter(G=>G.st==='rtb'&&G.L0hold).length,Math.round((1400+F.stack*450+(F.bomber?600:0))*3.281/100)*100}피트 유지.`);}
      if(L.nav!=='circ'){F.L0hold=true;L.nav='circ';L.C={x:-16000,z:RWZ2+2500,r:3200,dir:1,alt:1400+(F.stack||0)*450+(F.bomber?600:0),amp:0,ph:0,v:F.bomber?170:190};}setMs(F,'기지 서쪽 대기 선회 · 진입 허가 대기');}}
  else if(F.appr&&F.order.every(J=>J.kin)){F.nearT=inb&&dI<(F.bomber?4500:3000)?(F.nearT||0)+dt:0;if(inb&&dI<(F.bomber?2500:1100)||F.nearT>15){F.nearT=0;startRet(F);}}}
function initAlertFlights(){const fab=[[.62,1.9,-9.4],[-.62,1.9,-9.4]];if(!alertJets.length)return;
  [[0,1,'알러트','INT'],[2,3,'썬더','STK']].forEach(([a,b,cs,mis],fi)=>{const jets=[a,b].map(i=>{const g=alertJets[i];const J={g,m:{g,o:{},ab:addAB(g,fab),v:0,path:null},type:'f15e'};J.m.ab.forEach(c=>c.userData.keep=true);equip(g,'f15e');
      J.home={ai:i,dep:alertDep(i),arr:{ex:400,tail:[[388,TWZ,0,9],...alertTail(i)]},tow:{c:aw(ALERT_X[i],0),hd:ACR}};return J;});
    const F={name:fi?'썬더 편대 (ALERT 3·4, 공대지)':'알러트 편대 (ALERT 1·2, 공대공)',cs,type:'F-15K',ac:'f15e',jets,role:fi?'AG':'AA',order:jets.slice(),st:'park',t:30,closed:1,reposed:1,alert:true,mis,clr:{cross:false,toF:false,crossL:false},req:null,tmpP:[],mt:0};
    jets.forEach((J,i)=>{J.F=F;J.cs=cs+(i+1);J.k=i;J.trail=[];J.sp=J.home;});FLIGHTS.push(F);
    F.pilots=[a,b].map((i,k)=>{const lx=ALERT_X[i],sx=lx<0?-1:1,rx=sx*(2+k*1.6),start=aw(rx,-6.5-k*.6);const P=mkPerson(start[0],start[1],ACR+PI,{uni:pM.flight,gsuit:true,bare:true});
      const door=Math.abs(lx)>30?[[sx*9,-5.8],[sx*12,-5.8],[sx*33,-5.8],[sx*37,-5.8]]:[[sx*9,-5.8],[sx*12,-5.8]];
      P.runW=[[...start,0,5.2],...door.map(([x,z])=>[...aw(x,z),0,5.2]),[...aw(lx+2.6,-2),0,4.5],[...aw(lx+2.4,3.4),0,2]];P.climbW=[[...aw(lx+2.4,3.4),0,.7],[...aw(lx+1.6,3.9),1.6,.7],[...aw(lx+.6,4.6),2.6,.7]];P.home=start;return P;});
    F.crew=[a,b].map(i=>{const lx=ALERT_X[i],q=aw(lx+8.5,12);return mkPerson(q[0],q[1],ACR+PI,{uni:pM.cover,vest:pM.vest,ear:true,wands:true});});
    F.onPark=F2=>{F2.jets.forEach(J=>{J.engT=null;J.pilotIn=false;});F2.pilots.forEach((P,k)=>{const q=aw(ALERT_X[[a,b][k]]+2.4,3.4);P.g.visible=true;P.run=false;P.path=mkPath([[...q,0,1.3],...P.runW.slice(0,-1).reverse().map(w=>[w[0],w[1],0,1.3])]);P.s=0;P.speed=1.3;P.once=true;P.o={};P.onEnd=()=>{P.path=null;P.mode='idle';};});
      F2.crew.forEach(c=>{if(c)c.mode='idle';});radio(F2.cs+'1','알러트 복귀. 재무장 후 5분 대기 전환.');};
    ALERTF.push(F);
    jets.forEach(J=>{const it=AIRS.find(q=>q.g===J.g);if(it){it.J=J;it.off=()=>J.act||!J.g.visible;}});});
  // 남쪽 유도로 서쪽 끝 ↔ 알러트 유도로 연결
  // 알러트 앞마당 → 13L 시단 · 평행 유도로 서쪽 끝을 잇는 넓은 아스팔트 유도 구역 (유도선 여러 갈래)
  {const sh=new THREE.Shape([[-1470,192],[-1378,100],[-1374,140],[-1374,236],[-1404,236],[-1440,216]].map(([x,z])=>new THREE.Vector2(x,-z)));
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M(0xffffff,.9,0,{map:tileTex(256,256,asphDraw,.2,.2),side:THREE.DoubleSide}));m.rotation.x=-PI/2;m.position.y=-.014;m.receiveShadow=true;scene.add(m);
    const yl2=P=>{for(let i=0;i<P.length-1;i++)line(P[i][0],P[i][1],P[i+1][0],P[i+1][1],.3,yLineM,-.007);};
    yl2([aw(0,46),[-1406,166],[-1392,194],[-1388,228]]);yl2([aw(0,46),aw(0,52),[-1384,150]]);yl2([aw(-45,46),[-1436,204],[-1402,230],[-1388,236]]);yl2([aw(45,46),[-1388,152]]);
    const L=[];for(const [x,z] of[[-1470,192],[-1450,172],[-1430,152],[-1410,132],[-1390,112],[-1440,216],[-1420,228],[-1404,236]])L.push([x,.17,z]);inst(lampGeo,bl,L);}}
const ALERTF=[],aw=(a,b)=>{const q=alertG.localToWorld(new THREE.Vector3(a,0,b));return [q.x,q.z];};
// 비상출격 택싱: 빠른 택싱 → 활주로 끝에 들어서는 대로 정지 없이 맥스 애프터버너 (13L 서쪽 끝에서 바로 진입)
const alertDep=i=>()=>{const lx=ALERT_X[i];return {rwz:RWZ,iTo:6,w:[[...aw(lx,0),0,2],[...aw(lx,8),0,6],[...aw(lx,24),0,9],[...aw(lx*.4,36),0,9],[...aw(0,46),0,10],[-1406,166,0,11],[-1392,194,0,10],[-1388,228,0,9],
  [-1378,RWZ,0,9],[-1362,RWZ,0,11],[-1345,RWZ,0,13],[-930,RWZ,0,78],[-620,RWZ,30,98],[200,RWZ,240,140],[2200,RWZ-150,820,190],[5600,RWZ-650,2100,240],[9800,RWZ-1300,3600,260]],iM:4,iH:6,iLU:10,iAir:13,iDoor:3};};
const alertTail=i=>{const lx=ALERT_X[i];return [[-1290,TWZ,0,12],[-1384,TWZ,0,7],[...aw(0,52),0,6],[...aw(0,46),0,6],[...aw(lx*.4,36),0,5],[...aw(lx,31),0,3],[...aw(lx,25),0,1.2]];};   // 입구 앞에 기수를 안쪽으로 두고 정지 → 토잉카가 돌려서 후진 주기
function orderScramble(F){if(!F||F.st!=='park'||CTRL.crash)return;if(F.jets.some(J=>J.svc)){toast(`${F.cs} 편대는 재급유 · 재무장 중 — 끝나야 출격 가능`);return;}
  if(F.half&&!F.allJ&&F.jets.length===4){F.allJ=F.jets;F.jets=F.jets.slice(0,2);F.order=F.jets.slice();}   // 2기만 출격: 3 · 4번기는 격납고에 그대로
  F.st='scr';F.t=0;F.ready=false;F.req=null;F.step=0;F.taxiAt=0;F.onSta=false;F.vid=false;F.mt=0;
  radio('관제탑',F.stby?`배틀 스테이션! ${F.cs}${F.jets.map((_,k)=>k+1).join('·')}, 탑승 · 엔진 시동 후 격납고에서 대기!`:`스크램블, 스크램블! ${F.cs}${F.jets.map((_,k)=>k+1).join('·')}, ${F.mis==='INT'?'방공':'타격'} 긴급 출격!`);F.klax=BELL_DUR+.4;klaxStart(F);
  F.jets.forEach((J,k)=>{J.pilotIn=false;J.engT=null;const P=F.pilots[k];P.g.visible=true;P.wait=0;P.path=mkPath(P.runW);P.s=0;P.speed=5.2;P.once=true;P.run=true;P.v=2.5;P.o={};
    P.onEnd=()=>{P.path=mkPath(P.climbW);P.s=0;P.speed=.7;P.o={};P.onEnd=()=>{P.g.visible=false;P.path=null;J.pilotIn=true;J.inT=F.t;};};});}

/* ---------- 돌발 상황: 중앙방공통제소(MCRC)가 미확인 항적을 통보 → 비행단장이 알러트 비상출격을 명령해야 함 ---------- */
const EVDEF=[
  {k:'KADIZ',t:'미확인 항적 KADIZ 접근',d:'동해 방공식별구역 북쪽, 고도 3만 피트 · 480노트로 남하 중',x:15000,z:-26000,alt:9000,vx:-25,vz:95,
    what:'미상 항적 1기, 고도 3만, 남하 중.',ids:[['육안 식별 — 러시아 정찰기 Tu-142. 방공식별구역 진입 확인, 경고 방송 실시.','Tu-142 방공식별구역 이탈, 북동쪽으로 회항. 상황 종료.'],['육안 식별 — 중국 Y-9 정찰기. 근접 감시 비행 실시.','Y-9 방공식별구역 이탈 확인. 상황 종료.']]},
  {k:'DRONE',t:'저고도 저속 미상 항적',d:'북쪽 산악 지역, 저고도 · 저속 — 소형 무인기 의심',x:-7000,z:-24000,alt:1500,vx:6,vz:28,
    what:'저고도 저속 항적, 소형 무인기 추정.',ids:[['육안 식별 — 소형 무인기. 위치 지속 추적 중.','무인기 북쪽으로 이탈, 지상 방공부대에 감시 인계. 상황 종료.'],['식별 — 기상 관측용 풍선. 위협 없음.','풍선 위치 통보 완료. 상황 종료.']]},
  {k:'NORDO',t:'교신 두절 민항기',d:'민항기 1기 관제 교신 두절 · 항로 이탈 — 상태 확인 필요',x:-18000,z:-15000,alt:10000,vx:110,vz:35,
    what:'민항기 1기, 트랜스폰더 정상, 무선 응답 없음.',ids:[['육안 확인 — 조종석 이상 없음. 날개 흔들기 신호, 비상 주파수 교신 시도.','주파수 설정 오류 확인, 관제 교신 회복. 정상 항로 복귀. 상황 종료.']]},
  {k:'SEA',t:'해상 저고도 고속 항적',d:'동해상 해면 고도, 고속으로 해안 접근 — 피아 식별 불가',x:24000,z:-9000,alt:500,vx:-60,vz:10,
    what:'해면 고도 고속 항적 1기.',ids:[['식별 — 아군 해상초계기 P-3C, 피아식별 장비 고장.','P-3C와 교신 성공, 피아식별 정상화. 상황 종료.'],['식별 — 해경 헬기, 비행계획 미제출.','해경 헬기 기지로 복귀 유도. 상황 종료.']]},
  {k:'NLL',t:'북방 전투기 군사분계선 접근',d:'서부 전선 북쪽, 전투기 2기 편대 고속 남하 — 고도 2만 피트',x:-26000,z:-30000,alt:6000,vx:40,vz:150,
    what:'편대 항적 2기, 고속 남하 중.',ids:[['육안 식별 — 북측 MiG-29 2기. 경고 통신 실시, 군사분계선 북쪽에서 선회.','MiG-29 편대 북쪽으로 회항 확인. 전방 감시 유지, 상황 종료.']]},
  {k:'HELO',t:'미상 저고도 헬기',d:'기지 북동쪽 산악 저고도, 비행계획 없는 헬기 1기',x:12000,z:-18000,alt:700,vx:-20,vz:30,
    what:'저고도 회전익 항적 1기.',ids:[['육안 식별 — 산림청 진화 헬기, 비행계획 누락.','산림청 헬기 교신 확인, 비행 승인 처리. 상황 종료.'],['식별 — 민간 촬영 헬기, 비행금지구역 접근.','헬기 비행금지구역 밖으로 유도 완료. 상황 종료.']]},
  {k:'BAL',t:'고고도 대형 풍선',d:'북서쪽 고고도 5만 피트, 바람 따라 남동진하는 대형 풍선',x:-30000,z:-22000,alt:15000,vx:30,vz:22,
    what:'고고도 저속 물체 1개.',ids:[['육안 식별 — 대형 정찰 풍선 추정, 탑재물 장착. 사진 촬영 실시.','풍선 이동 경로 합참 보고, 지속 추적 인계. 상황 종료.']]}];
const EV={cur:null,next:150+Math.random()*450,ok:0,miss:0,lastK:null,sel:[]};let ordUpd=1,ordT=0,ordLast='';
// 알러트 편대 역할: F-15K 알러트(공대공) · F-22 스톰(공대공) = 방공만, F-15K 썬더 = 지상 · 해상 타격만, F-35 번개 = 둘 다 가능
const ROLE_TXT={AA:'공대공 (방공)',AG:'공대지 (지상 · 해상 타격)',ALL:'공대공 · 공대지 겸용'};
const roleOK=(F,E)=>!E||F.role==='ALL'||(E.ag?F.role==='AG':F.role==='AA');
const alertFree=F=>F.alert&&(F.st==='park'||(F.st==='scr'&&F.stby))&&!F.jets.some(J=>J.svc);
// 시동 대기(배틀 스테이션): 공대공 알러트(알러트 F-15K · 스톰 F-22)가 문 열고 시동만 건 채 대기 — 우선 CAP 편대가 대응
const stbyF=E=>ALERTF.filter(F=>F.st==='park'&&!F.jets.some(J=>J.svc)&&F.role==='AA');
function evStandby(){const E=EV.cur;if(!E||E.res||E.ag)return;const L=stbyF(E);if(!L.length){toast('시동 대기시킬 공대공 알러트 편대가 없습니다');return;}
  radio('합참의장(나)',`${L.map(F=>F.cs).join(' · ')} 편대 시동 걸고 대기! 우선 CAP 편대가 대응한다.`);
  const cap=FLIGHTS.filter(F=>F.mis==='CAP'&&F.st==='msn');setTimeout(()=>radio('작전과장',cap.length?`CAP ${cap.map(F=>F.cs).join(' · ')} 편대가 요격에 나섭니다. 알러트는 시동 상태로 대기합니다.`:'의장님, 지금 공중에 CAP 편대가 없습니다. 필요하면 대기 중인 알러트를 바로 출격시키십시오.'),2200);
  L.forEach(F=>{F.stby=true;orderScramble(F);});ordUpd=1;}
function stbyGo(F){F.stby=false;if(F.step>=4){if(!CTRL.manual)F.taxiAt=F.t+.5;else F.req='taxi';radio(`${F.cs}1`,`관제탑, ${F.cs} 편대 대기 해제, 즉시 택싱!`);}}
// 상황이 끝나면 시동 대기 편대는 시동 끄고 문 닫고 알러트 대기로 복귀 · 2기만 나갔던 편대는 4기 편대로 되돌림
function stbyTick(){const E=EV.cur;for(const F of ALERTF){if(F.stby&&F.st==='scr'&&(!E||E.res)){F.stby=false;radio('관제탑',`${F.cs} 편대, 상황 종료. 엔진 끄고 알러트 대기로 복귀하라.`);cancelSortie(F,true);setTimeout(()=>radio(`${F.cs}1`,'엔진 정지, 격납고 문 닫는다. 알러트 대기 복귀.'),1800);}
    if(F.allJ&&F.st==='park'){F.jets=F.allJ;F.order=F.allJ.slice();F.allJ=null;}}}
const evAlertF=E=>ALERTF.find(F=>alertFree(F)&&roleOK(F,E));
/* 공대지 돌발상황: 합참이 적 함대 출현 · 도발 징후를 통보 → 공대지 알러트(썬더 F-15K · 번개 F-35)를 비상출격시켜 선제타격 */
const EVSTK=[
  {k:'FLEET',t:'동해 적 함대 출현',d:'동해 NLL 북방, 적 유도탄 고속정 · 호위함 4척이 남하 중 — 함대지 미사일 발사 준비 징후',x:36000,z:-30000,vx:-3,vz:7,nm:'동해 적 함정 편대',
    ok:'표적 명중! 적 호위함 대파, 유도탄 고속정 2척 격침 — 잔여 함정 북쪽으로 퇴각.',fail:'적 함대 NLL 남쪽으로 진입 — 해군에 대응 인계. 타격 기회 상실.'},
  {k:'TEL',t:'적 탄도미사일 발사 징후 포착',d:'평안북도 산악지대, 이동식 발사대(TEL) 3대가 갱도 밖으로 기동 · 연료 주입 중 — 선제타격 승인',x:-15000,z:-44000,vx:0,vz:0,nm:'적 이동식 발사대 (TEL)',
    ok:'표적 명중! 이동식 발사대 3대 파괴, 2차 폭발 확인 — 발사 저지 성공.',fail:'적 미사일 발사대 갱도로 복귀 — 선제타격 실패. 합참 보고 바람.'},
  {k:'ARTY',t:'적 해안포 진지 포문 개방',d:'서해 NLL 인근 해안포 진지 포문 개방 · 사격 준비 징후 — 도발 전 선제타격 승인',x:-32000,z:-24000,vx:0,vz:0,nm:'적 해안포 진지',
    ok:'표적 명중! 해안포 갱도 입구 붕괴, 포 4문 파괴 — 도발 징후 소멸.',fail:'해안포 진지 포문 폐쇄 — 타격 기회 상실. 감시 지속.'},
  {k:'SUB',t:'적 잠수함 출항 징후',d:'동해안 적 잠수함 기지, 잠수함 2척 출항 준비 · 어뢰 적재 — 부두 선제타격 승인',x:30000,z:-42000,vx:0,vz:0,nm:'동해안 적 잠수함 기지 부두',
    ok:'표적 명중! 잠수함 부두 · 어뢰 창고 파괴 — 잠수함 출항 저지.',fail:'적 잠수함 출항 — 해군 대잠 전력에 인계. 타격 실패.'},
  {k:'CMDP',t:'적 도발 징후 — 전방 지휘소 병력 집결',d:'휴전선 북방 적 전방 지휘소에 병력 · 장비 대규모 집결, 도발 임박 — 선제타격 승인',x:-6000,z:-34000,vx:0,vz:0,nm:'적 전방 지휘소',
    ok:'표적 명중! 적 전방 지휘소 파괴, 통신 두절 확인 — 도발 징후 소멸.',fail:'적 병력 분산 — 선제타격 기회 상실. 경계 태세 유지.'}];
function evStart(force){const ag=(force===true||Math.random()<.4)&&evAlertF({ag:1}),C=ag?EVSTK.filter(d=>d.k!==EV.lastK):EVDEF.filter(d=>d.k!==EV.lastK),D=C[Math.random()*C.length|0],R=a=>1-a+Math.random()*a*2;
  const E=ag?Object.assign({},D,{ag:1,st:'wait',left:180+Math.random()*90,alt:0,id:['',''],what:D.d,Fs:[]}):Object.assign({},D,{st:'wait',left:110+Math.random()*100,id:D.ids[Math.random()*D.ids.length|0],Fs:[]});EV.lastK=D.k;EV.sel=[];
  E.x+=(Math.random()-.5)*(ag?8000:14000);E.z+=(Math.random()-.5)*(ag?6000:9000);if(!ag){E.alt*=R(.3);E.vx*=R(.35);E.vz*=R(.35);}EV.cur=E;ordUpd=1;
  const av=()=>ALERTF.filter(F=>alertFree(F)&&roleOK(F,E)).map(F=>`${F.cs}(${F.type})`).join(' · ');
  if(ag){radio('합동참모본부',`제11전투비행단, 여기는 합참. ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장',`의장님, 공대지 알러트 편대를 골라 출격시켜 주십시오. 출격 가능: ${av()}`),2600);}
  else{radio('MCRC',`제11전투비행단, 여기는 중앙방공통제소. ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장',`의장님, 출격시킬 알러트 편대를 지정해 주십시오. 대기 중: ${av()}`),2600);}
  toast(`🚨 돌발상황: ${E.t} — 오른쪽 목록에서 알러트 편대를 터치해 고른 뒤 ‘출격’`);for(let i=0;i<4;i++)setTimeout(()=>tone(990,990,.18,'square',.09),i*380);}
function evTick(dt){if(!st.started||CTRL.crash)return;stbyTick();const E=EV.cur;
  if(!E){EV.next-=(CTRL.manual?1.15:1)*dt;if(EV.next<=0){EV.next=Math.random()<.2?90+Math.random()*120:260+Math.random()*720;if(evAlertF())evStart();else EV.next=60;}return;}
  EV.sel=EV.sel.filter(F=>alertFree(F)&&roleOK(F,E));
  if(E.st==='wait'&&!E.hostile){E.x+=E.vx*dt;E.z+=E.vz*dt;E.left-=dt;if(E.left<=0){EV.miss++;EV.cur=null;EV.sel=[];ordUpd=1;
    if(E.ag){radio('합동참모본부',`${E.t} — ${E.fail}`);toast('⚠ 선제타격 실패 — 출격이 늦었습니다');}else{radio('MCRC',`${E.t} — 요격기 미출격, 항적 감시 실패. 합참 상황 보고 바람.`);toast('⚠ 돌발상황 대응 실패');}}}}
// 비상출격: 오른쪽 목록에서 알러트 편대를 터치해 여러 개 고른 뒤 ‘출격’ → 고른 편대가 한꺼번에 스크램블 (예: 적기 4기 → F-22 2기 + F-15K 2기)
function evToggle(F){const E=EV.cur;if(!E||E.st!=='wait'||!F)return;if(!alertFree(F)){toast(`${F.cs} 편대는 지금 출격할 수 없습니다`);return;}
  if(!roleOK(F,E)){toast(`${F.cs} 편대는 ${ROLE_TXT[F.role]} 편대 — ${E.ag?'지상 · 해상 타격':'공중 요격'} 임무에는 못 나갑니다`);return;}
  const i=EV.sel.indexOf(F);if(i>=0)EV.sel.splice(i,1);else EV.sel.push(F);ordUpd=1;}
function evGo(){const E=EV.cur;if(!E||E.st!=='wait')return;const L=EV.sel.filter(F=>alertFree(F)&&roleOK(F,E));
  if(!L.length){toast(evAlertF(E)?'먼저 출격시킬 알러트 편대를 터치해 고르세요 (여러 편대 동시 선택 가능)':'출격 가능한 알러트 편대가 없습니다');return;}evLaunch(E,L);}
function evLaunch(E,L){E.st='go';E.Fs=(E.Fs||[]).concat(L);E.F=E.Fs[0];EV.sel=[];ordUpd=1;
  radio('합참의장(나)',`${L.map(F=>F.cs).join(' · ')} 편대 비상출격! ${E.t}, ${E.ag?'표적을 타격하라':E.hostile?'적기를 요격하라':'요격 · 식별하라'}.`);
  L.forEach(F=>{const k=E.Fs.indexOf(F);F.evt=E;F.evK=k;if(!F.mis0)F.mis0=F.mis;
    if(E.ag){F.mis='STRIKE';F.tgt={x:E.x+k*2200,z:E.z+k*1500,nm:E.nm};}else F.mis='INT';
    if(F.ac==='f35')(F.allJ||F.jets).forEach(J=>setLoadout(J.g,'f35',E.ag?'AG':'AA'));if(F.st==='scr'&&F.stby)stbyGo(F);else orderScramble(F);});}
function evScramble(F){const E=EV.cur;if(!E||E.res)return;if(!F){toast('오른쪽 목록에서 출격시킬 알러트 편대를 터치해 고른 뒤 ‘출격’을 누르세요');return;}
  if(!alertFree(F)){toast(`${F.cs} 편대는 지금 출격할 수 없습니다`);return;}if(!roleOK(F,E)){toast(`${F.cs} 편대는 ${ROLE_TXT[F.role]} 편대 — 이 상황에는 못 나갑니다`);return;}evLaunch(E,[F]);}
function evEnd(F,ok){const E=F.evt;if(!E||E.res)return;E.res=true;if(EV.cur===E)EV.cur=null;ordUpd=1;const Fs=(E.Fs&&E.Fs.length?E.Fs:[F]).filter(G=>FLIGHTS.includes(G)&&G.evt===E);
  if(ok){EV.ok++;Fs.forEach(G=>{G.wantRTB=true;if(G.mis==='INT')G.vid=2;});
    if(E.ag){radio(`${F.cs}1`,E.ok);for(let i=0;i<6;i++)setTimeout(()=>airBoom(E.x+(Math.random()-.5)*600,30+Math.random()*90,E.z+(Math.random()-.5)*600,2.2),800+i*700);setTimeout(()=>radio('합동참모본부',`선제타격 성공 — ${E.t} 상황 종료. 비행단의 신속한 대응에 감사.`),3500);}
    else setTimeout(()=>radio('MCRC','상황 종료 확인. 비행단의 신속한 대응에 감사.'),2500);
    setTimeout(()=>radio('작전과장',`의장님, ${Fs.map(G=>G.cs).join(' · ')} 편대 귀환 명령을 내려 주십시오.`),6000);}
  else radio(E.ag?'합동참모본부':'MCRC',E.ag?`타격 편대 이탈 — ${E.fail}`:'요격기 이탈 — 지상 레이더로 감시 인계.');}
// 명령 대기 목록 (오른쪽 위): 클릭하거나 G로 첫 번째 명령 실행
function ordList(){const L=[],E=EV.cur;warOrders(L);
  if(E&&E.st==='wait'){const n=EV.sel.length;L.push({red:1,a:'evgo',h:`${E.ag?'💥':'🚨'} <b>${E.t}</b><small>${E.d}<br>${evAlertF(E)?`${E.ag?'공대지':'공대공'} 알러트 편대를 터치해 고른 뒤(여러 편대 가능) ‘출격’`:'출격 가능한 알러트 없음'} · 남은 시간 ${Math.max(0,Math.ceil(E.left))}초</small>`});
    ALERTF.forEach(F=>{const sb=F.st==='scr'&&F.stby;if(F.st!=='park'&&!sb)return;const ok=alertFree(F)&&roleOK(F,E),on=EV.sel.includes(F),n=F.half&&F.jets.length===4?2:F.jets.length;
      L.push({red:0,sel:on,dim:!ok,a:'evtog',f:FLIGHTS.indexOf(F),h:`${on?'☑':'☐'} <b>${F.cs} 편대</b> · ${F.type} ${n}기${sb?' · 🔥 시동 대기 중':''}<small>${ROLE_TXT[F.role]}${!ok?(F.jets.some(J=>J.svc)?' — 재무장 중':' — 이 상황엔 출격 불가'):on?' — 선택됨':' — 터치해 선택'}</small>`});
      if(F.st==='park'&&(F.jets.length===4||F.allJ))L.push({red:0,fn:()=>{F.half=!F.half;toast(`${F.cs} 편대 비상출격 대수: ${F.half?'2기 (1·2번기)':'4기 전부'}`);},h:`　↳ ✈ <b>${F.cs} 출격 대수: ${F.half?'2기만':'4기 전부'}</b><small>터치해 ${F.half?'4기 전부로':'2기만으로'} 바꾸기</small>`});});
    if(!E.ag&&stbyF(E).length)L.push({red:0,fn:evStandby,h:`🔥 <b>공대공 알러트 시동만 걸고 대기 · 우선 CAP 대응</b><small>${stbyF(E).map(F=>`${F.cs}(${F.type})`).join(' · ')} 문 열고 엔진 시동 후 대기 — 상황 끝나면 자동으로 시동 끄고 문 닫음</small>`});
    L.push({red:n?1:0,dim:!n,a:'evgo',h:`🚀 <b>${n?`선택한 ${n}개 편대 비상출격`:'비상출격 (편대를 먼저 고르세요)'}</b><small>${n?EV.sel.map(F=>`${F.cs}(${F.type} ${F.jets.length}기)`).join(' + '):'위에서 알러트 편대를 터치'}</small>`});}
  if((E&&E.st==='wait')||ALERTF.some(A=>A.st==='scr'||(A.st==='dep'&&A.order.some(J=>!J.air&&!J.kin))))FLIGHTS.forEach((F,i)=>{if(F.alert||!canStopF(F))return;
    L.push({red:F.tStop?0:1,a:'tstop',f:i,h:F.tStop?`▶ <b>${F.cs} 편대 택싱 재개</b><small>정지 중 — 알러트가 다 이륙하면 자동으로 재개</small>`:`⏸ <b>${F.cs} 편대 택싱 정지</b><small>${F.type} ${F.jets.length}기 지상 이동 중 — 세워서 알러트에 길을 내줌</small>`});});
  FLIGHTS.forEach((F,i)=>{if(lcWait(F))L.push({a:'lcgo',f:i,h:`🛫 <b>${F.cs} 편대 활주로 진입 허가</b><small>라스트 찬스 점검 완료 · 활주로 ${RWN(F.order[0].rwz)} 진입 대기</small>`});
    if(F.st==='ret'){const J=F.order.find(J=>!J.landed&&J.R&&!J.landClr&&J.s>=J.m.path.ws[J.R.iBase]);if(J&&CTRL.manual)L.push({a:'land',f:i,h:`🛬 <b>${J.cs} 착륙 허가</b><small>활주로 ${RWN(J.rwz)} 최종접근 · 허가 대기 (안 주면 복행)</small>`});}
    F.order.forEach(J=>{if(J.stuckT>15&&!J.tow)L.push({red:1,a:'tow',f:i,J,h:`🚜 <b>${J.cs} 토잉카 호출</b><small>유도로에서 다른 기체와 마주쳐 멈춤 — 옆으로 밀어내 길을 터 줌</small>`});});
    if(F.st==='rtb'&&F.req==='init'&&CTRL.manual)L.push({a:'app',f:i,h:`↘ <b>${F.cs} 편대 ${F.bomber||!DAY?'직진 입항':'오버헤드'} 승인</b><small>기지 서쪽 이니셜 진입 요청</small>`});
    if((F.st==='prep'||F.st==='scr')&&F.req==='taxi'&&CTRL.manual)L.push({a:'taxi',f:i,h:`🚦 <b>${F.cs} 편대 택싱 승인</b><small>출격 준비 완료 · 택싱 요청</small>`});
    if(F.st==='dep'&&F.holdGo&&!F.goCmd&&F.order[0].waitG==='go')L.push({a:'go',f:i,h:`🛫 <b>${F.cs} 편대 출격 명령</b><small>${F.type} ${F.jets.length}기 · ${MIS[F.mis].s} · 활주로 ${RWN(F.order[0].rwz)} 정렬 완료</small>`});
    else if(F.st==='msn'&&F.wantRTB)L.push({a:'rtb',f:i,h:`↩ <b>${F.cs} 편대 귀환 명령</b><small>${F.ms||MIS[F.mis].s}</small>`});});
  // 알러트 출격 취소: 이륙 전이면(조종사 달려가는 중 · 시동 · 택싱) 언제든 — CAP 편대가 먼저 해결했을 때 등. G키로 실수로 눌리지 않게 목록 맨 끝
  ALERTF.forEach(F=>{if(F.st!=='park'&&canCancel(F))L.push({a:'cxl',f:FLIGHTS.indexOf(F),h:`✖ <b>${F.cs} 편대 비상출격 취소</b><small>${F.type} ${F.jets.length}기 · 이륙 전 — 누르면 알러트 격납고로 복귀</small>`});});
  return L;}
function scrF(F){const E=EV.cur;if(E&&!E.res&&F&&F.alert)evScramble(F);else orderScramble(F);}
function ordDo(o){if(!o)return;if(o.fn){o.fn();ordUpd=1;tone(900,900,.04,'square',.03);return;}const F=FLIGHTS[o.f];if(o.a==='evscr')evScramble(F);else if(o.a==='evtog')evToggle(F);else if(o.a==='evgo')evGo();else if(o.a==='tstop')taxiStop(F);else if(o.a==='evsel')evScramble();else if(o.a==='go')orderGo(F);else if(o.a==='rtb')orderRTB(F);else if(o.a==='lcgo')lcGo(F);else if(o.a==='land')clrLand(F);else if(o.a==='app')clrApproach(F);else if(o.a==='taxi')clrTaxi(F);else if(o.a==='tow')towCall(o.J);else if(o.a==='cxl')cancelSortie(F);ordUpd=1;tone(900,900,.04,'square',.03);}
function ordTick(now){if(!ordUpd&&now-ordT<500)return;ordUpd=0;ordT=now;const L=ordList(),h=L.map((o,i)=>`<div class="od${o.red?' red':''}${o.sel?' sel':''}${o.dim?' dim':''}" data-i="${i}">${i===0&&o.a!=='cxl'?'<span class="k">G</span>':''}${o.h}</div>`).join('');if(h!==ordLast){ordLast=h;$('orders').innerHTML=h;}}
$('orders').addEventListener('click',e=>{const d=e.target.closest('.od');if(d)ordDo(ordList()[+d.dataset.i]);});
// 사령관실로 이동 · 자동 시작
function goOffice(msg){if(boarded)unboard();if(towerMode)setTower(false);if(mapOpen)openMap(false);pos.set(HQ.x-11.3,1.7,HQ.z+.4);yaw=-PI/2;pitch=-.22;crouch=false;if(msg)toast(msg);}
function autoStart(){st.mi=MISSIONS.length-1;resetLoad();goOffice();st.started=true;renderMission();renderLoad();
  const cr=document.querySelector('#menu p.small');if(cr)$('pause').querySelector('.card').appendChild(cr);
  st.playing=true;$('menu').hidden=$('pause').hidden=$('done').hidden=true;$('hud').hidden=false;$('touch').hidden=!TOUCH;$('topbar').hidden=false;
  TOD=7;setTimeout(()=>radio('부관','의장님, 북한의 기습 도발로 전쟁 상황입니다. 데프콘 2 발령! 알러트 4개 편대 5분 대기 중 — CAP 편대를 띄워 두시면 적기 침투에 바로 대응할 수 있습니다.'),1500);
  setTimeout(()=>toast(TOUCH?'책상의 지휘 단말기를 보고 E — 편대 편성 · 출격 명령':'화면을 클릭하면 마우스로 둘러봅니다 · 책상 단말기 E 또는 K로 지휘'),600);}
addEventListener('pointerdown',()=>initAudio(),{capture:true});addEventListener('keydown',()=>initAudio(),{capture:true});
/* ================= 전시 상황 (데프콘 2) — 미사일 공습 · 방공포대 요격 · 북한 전투기 침투 · 합참 작전 하달 =================
   · 미사일 공습: MCRC 탐지 → 공습경보 사이렌 → 패트리어트 포대 교전(승인하면 멀리서부터 교전) → 요격 / 기지 피탄
   · 적기 침투: 알러트 편대 비상출격 + CAP 비행 중인 편대가 함께 요격 → AIM-120/AIM-9 발사 → 격추
   · 작전 하달: 합참이 작전을 무작위로 내림 → 비행단장 승인 → 필요한 폭격기 · 호위기 · 급유기 · 수송기를 직접 편성해 출격 */
const WAR={on:true,t:0,raidT:150+Math.random()*60,airT:330+Math.random()*90,opT:40,kill:0,icp:0,icpN:0,hit:0,opOk:0,opFail:0,mMul:1,aMul:1,siren:null,raid:null,op:null,lastOp:null,ammo:24,shake:0};
const SAMP=[[1148,-58,PI],[1178,-20,PI],[1208,-58,PI],[1148,-20,PI],[1178,-58,PI],[1208,-20,PI]];   // 패트리어트 발사대 8기 (기지 동쪽 포대) — 서쪽 줄 · 동쪽 줄을 번갈아 사용
// ---- 하늘 섬광 · 파편: 거리가 멀어도 보이도록 섬광은 카메라 거리에 맞춰 커짐
const BURST=[],DEBRIS=[],debM=new THREE.MeshStandardMaterial({color:0x2a2622,roughness:.8,metalness:.3}),debG=new THREE.BoxGeometry(1,.5,1.6);
function flashAt(x,y,z,size,life,col,far=.02,norm=false){const m=new THREE.SpriteMaterial({map:glowT,color:col||0xffd080,blending:norm?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});const s=new THREE.Sprite(m);s.position.set(x,y,z);s.renderOrder=5;scene.add(s);BURST.push({s,size,life,t:0,far});}
function burstTick(dt){for(let i=BURST.length-1;i>=0;i--){const b=BURST[i];b.t+=dt;const f=b.t/b.life;if(f>=1){scene.remove(b.s);b.s.material.dispose();BURST.splice(i,1);continue;}
    const d=camera.position.distanceTo(b.s.position),g=f<.12?f/.12:1;b.s.scale.setScalar(Math.max(b.size,d*b.far)*(.35+.65*g));b.s.material.opacity=f<.12?1:Math.pow(1-(f-.12)/.88,1.6);}
  for(let i=DEBRIS.length-1;i>=0;i--){const q=DEBRIS[i];q.t+=dt;if(q.t>q.life||q.m.position.y<0){scene.remove(q.m);DEBRIS.splice(i,1);continue;}q.v[1]-=9.8*dt;q.v[0]*=1-.35*dt;q.v[2]*=1-.35*dt;
    q.m.position.x+=q.v[0]*dt;q.m.position.y+=q.v[1]*dt;q.m.position.z+=q.v[2]*dt;q.m.rotation.x+=q.w*dt;q.m.rotation.z+=q.w*.7*dt;q.e+=dt;
    if(q.e>.06){q.e=0;const p=q.m.position;puff(SMK,p.x,p.y,p.z,1.5*q.k,7*q.k,3+Math.random()*2,.2,.19,.18);if(q.t<1.4)puff(FIR,p.x,p.y,p.z,1.2*q.k,3*q.k,.25,1,.6,.2);}}}
// 요격 성공: 하늘에서 터지는 효과 — 흰 섬광 → 주황 불덩이 → 검은 연기구름 + 연기 꼬리를 끌며 떨어지는 파편
function skyBurst(x,y,z,s=1){const d=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z),k=s*Math.max(1,d/2200);
  flashAt(x,y,z,140*k,.7,0xfff4dc,.05);flashAt(x,y,z,90*k,1.8,0xff9a40,.035);flashAt(x,y,z,55*k,1.3,0xff8a1e,.022,true);flashAt(x,y,z,30*k,.8,0xffe08a,.012,true);   // 낮에도 보이는 불덩이 알맹이
  for(let i=0;i<26;i++)puff(FIR,x+(Math.random()-.5)*14*k,y+(Math.random()-.5)*14*k,z+(Math.random()-.5)*14*k,6*k,(26+Math.random()*22)*k,.6+Math.random()*.8,1,.5+Math.random()*.3,.12);
  for(let i=0;i<30;i++)puff(SMK,x+(Math.random()-.5)*26*k,y+(Math.random()-.5)*18*k,z+(Math.random()-.5)*26*k,8*k,(34+Math.random()*30)*k,8+Math.random()*6,.17,.16,.15,(Math.random()-.5)*6,(Math.random()-.2)*3,(Math.random()-.5)*6);
  for(let i=0;i<16;i++){const m=new THREE.Mesh(debG,debM);m.position.set(x,y,z);m.scale.setScalar((.6+Math.random()*1.4)*Math.min(k,4));scene.add(m);const a=Math.random()*PI*2,e=Math.random()*1.2-.3,v=40+Math.random()*90;
    DEBRIS.push({m,v:[Math.cos(a)*Math.cos(e)*v,Math.sin(e)*v,Math.sin(a)*Math.cos(e)*v],w:(Math.random()-.5)*12,t:0,life:5+Math.random()*4,e:0,k:Math.min(k,5)});}
  boomSnd(x,z,true);}
// ---- 연기 · 불꽃 입자 (인스턴스 한 덩어리로 그려서 가벼움)
function mkPool(n,mat){const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),mat,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=3;
  const c=new THREE.Color(),z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<n;i++){m.setColorAt(i,c.setRGB(1,1,1));m.setMatrixAt(i,z);}m.count=0;scene.add(m);return {m,n,a:[]};}
const SMK=mkPool(LOWDEV?1400:2600,new THREE.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false,fog:false})),
  FIR=mkPool(LOWDEV?300:600,new THREE.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}));
function puff(P,x,y,z,s0,s1,life,r,g,b,vx=0,vy=0,vz=0){if(P.a.length>=P.n)P.a.shift();P.a.push({x,y,z,s0,s1,life,t:0,r,g,b,vx,vy,vz});}
const _pm=new THREE.Matrix4(),_pc=new THREE.Color(),_pq=new THREE.Quaternion(),_ps=new THREE.Vector3(),_pp=new THREE.Vector3();
function poolTick(P,dt,lit){const br=lit?1:.25+.75*dayF,A=P.a;let k=0;   // 살아 있는 입자만 앞으로 모아 그 개수만 그림
  for(let i=0;i<A.length;i++){const p=A[i];p.t+=dt;if(p.t>p.life)continue;A[k]=p;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const f=p.t/p.life,s=p.s0+(p.s1-p.s0)*Math.sqrt(f),q=lit?Math.max(0,1-f*f):1-Math.pow(f,3);
    _pm.compose(_pp.set(p.x,p.y,p.z),_pq,_ps.setScalar(s*(lit?1:Math.max(.05,q*.6+.4))));P.m.setMatrixAt(k,_pm);P.m.setColorAt(k,_pc.setRGB(p.r*br*q,p.g*br*q,p.b*br*q));k++;}
  A.length=k;if(k||P.m.count){P.m.count=k;P.m.instanceMatrix.needsUpdate=true;if(P.m.instanceColor)P.m.instanceColor.needsUpdate=true;}}
// 공중 폭발 · 지상 피탄 (불기둥 + 오래 가는 검은 연기 · 그을음 자국 · 화면 흔들림)
const EMIT=[];
function airBoom(x,y,z,s=1){for(let i=0;i<10;i++)puff(FIR,x+(Math.random()-.5)*8*s,y+(Math.random()-.5)*8*s,z+(Math.random()-.5)*8*s,4*s,16*s+Math.random()*10*s,.5+Math.random()*.5,1,.55+Math.random()*.25,.18);
  for(let i=0;i<14;i++)puff(SMK,x+(Math.random()-.5)*14*s,y+(Math.random()-.5)*10*s,z+(Math.random()-.5)*14*s,5*s,22*s+Math.random()*12*s,5+Math.random()*4,.22,.21,.2,(Math.random()-.5)*4,(Math.random()-.3)*3,(Math.random()-.5)*4);
  boomSnd(x,z,s>1.2);}
const scorchM=new THREE.MeshBasicMaterial({color:0x141210,transparent:true,opacity:.75,depthWrite:false});
function groundHit(x,z,big=true){boomFX(x,z,big);for(let i=0;i<6;i++)puff(FIR,x+(Math.random()-.5)*20,4+Math.random()*12,z+(Math.random()-.5)*20,8,30,1+Math.random(),1,.5,.15);
  const sc=new THREE.Mesh(new THREE.CircleGeometry(big?16:10,20),scorchM);sc.rotation.x=-PI/2;sc.position.set(x,.06,z);scene.add(sc);const em={x,z,t:0,life:big?150:90,a:0};EMIT.push(em);if(st.started)dmgAdd(x,z,sc,em);
  const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d<1500)WAR.shake=Math.max(WAR.shake,(1-d/1500)*.9);}
function emitTick(dt){for(let i=EMIT.length-1;i>=0;i--){const E=EMIT[i];E.t+=dt;E.a+=dt;if(E.t>E.life){EMIT.splice(i,1);continue;}const f=1-E.t/E.life;
  while(E.a>.22){E.a-=.22;puff(SMK,E.x+(Math.random()-.5)*8,3,E.z+(Math.random()-.5)*8,4,26+Math.random()*14,14+Math.random()*6,.13,.12,.11,2.2+Math.random(),7+Math.random()*4,(Math.random()-.5)*1.5);
    if(Math.random()<f)puff(FIR,E.x+(Math.random()-.5)*6,1.5+Math.random()*2,E.z+(Math.random()-.5)*6,2.2*f+1,4*f+2,.5+Math.random()*.4,1,.45,.12,0,3,0);}}}
// ---- 소리: 공습경보 사이렌 (오르내리는 경보음) · 로켓 발사음
function sirenOn(){if(!ac||WAR.siren)return;const o=ac.createOscillator(),o2=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),lg2=ac.createGain(),g=ac.createGain(),lp=ac.createBiquadFilter();
  o.type='sawtooth';o2.type='sine';o.frequency.value=560;o2.frequency.value=562;l.type='sine';l.frequency.value=.11;lg.gain.value=210;lg2.gain.value=210;l.connect(lg).connect(o.frequency);l.connect(lg2).connect(o2.frequency);
  lp.type='lowpass';lp.frequency.value=1500;g.gain.value=0;g.gain.linearRampToValueAtTime(.05,ac.currentTime+4);o.connect(lp);o2.connect(lp);lp.connect(g).connect(master);if(wetG)g.connect(wetG);o.start();o2.start();l.start();WAR.siren={o,o2,l,g};}
function sirenOff(){const S=WAR.siren;if(!S||!ac)return;WAR.siren=null;S.g.gain.cancelScheduledValues(ac.currentTime);S.g.gain.setValueAtTime(S.g.gain.value,ac.currentTime);S.g.gain.linearRampToValueAtTime(0,ac.currentTime+5);setTimeout(()=>{try{S.o.stop();S.o2.stop();S.l.stop();}catch(e){}},5600);}
function rocketSnd(x,z,v0=1){if(!ac||!NB)return;const d=Math.hypot(x-camera.position.x,z-camera.position.z);if(d>12000)return;const t=ac.currentTime+d/343,s=ac.createBufferSource();s.buffer=NB;
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=d<1500?2400:700;const g=ac.createGain(),v=Math.min(.75,600/(d+250))*v0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.exponentialRampToValueAtTime(v*.3,t+1.2);g.gain.exponentialRampToValueAtTime(.0005,t+4);
  s.connect(lp).connect(g).connect(master);if(wetG)g.connect(wetG);s.start(t,Math.random(),4.2);}
// ---- 미사일 모양 (탄체 · 탄두 · 핀 · 불꽃)
function mkMsl(len,r,col,fin=0xcfcfcf){const g=new THREE.Group(),bm=M(col,.5,.3),fm=M(fin,.6,.3);const b=cyl(r,r,len*.82,bm,12);b.rotation.x=PI/2;g.add(b);
  const n=new THREE.Mesh(new THREE.ConeGeometry(r,len*.18,12),bm);n.rotation.x=PI/2;n.position.z=len*.5;g.add(n);
  for(let i=0;i<4;i++){const f=box(.04,r*3,len*.12,fm,0,0,0,g);f.rotation.z=i*PI/2;f.position.set(Math.sin(i*PI/2)*r*1.4,Math.cos(i*PI/2)*r*1.4,-len*.36);}
  const fl=new THREE.Mesh(fxSph,new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));fl.name='fl';fl.scale.set(r*1.6,r*1.6,len*.35);fl.position.z=-len*.55;g.add(fl);
  g.traverse(q=>{if(q.isMesh)q.castShadow=false;});return g;}
let MSL_T=null;const mslT=()=>MSL_T||(MSL_T={srbm:mkMsl(9,.45,0x4a5638,0xb02020),cm:mkMsl(6.5,.3,0x5b6248,0x5b6248),pac:mkMsl(5.2,.13,0xe8e8e0),aam:mkMsl(3.7,.09,0xe8e8e0,0xaaaaaa),r73:mkMsl(2.9,.08,0x8a9070,0x8a9070)});
const MSLS=[];   // 날아가는 모든 미사일: 적 탄도/순항미사일 · 요격미사일 · 공대공미사일
function addMsl(kind,o){const g=mslT()[kind].clone();scene.add(g);const m=Object.assign({kind,g,t:0,alive:true,smk:0,fl:g.getObjectByName('fl')},o);MSLS.push(m);return m;}
const _m1=new THREE.Vector3();
function mslPose(m,x,y,z){const g=m.g,dx=x-g.position.x,dy=y-g.position.y,dz=z-g.position.z;g.position.set(x,y,z);if(Math.hypot(dx,dy,dz)>1e-3){_m1.set(x+dx,y+dy,z+dz);g.lookAt(_m1);}}
/* ---- 적 탄도미사일 (KN-23 계열 · 높은 포물선) · 순항미사일 (저고도 지형 추종): 출발 → 탄착 매개변수 비행 */
function mslAt(m,u){const x=m.sx+(m.tx-m.sx)*u,z=m.sz+(m.tz-m.sz)*u;let y;
  if(m.kind==='srbm')y=m.sy*(1-u)+m.H*4*u*(1-u);else{const dv=Math.max(0,(u-.96)/.04);y=m.sy*(1-dv);}
  return [x,y,z];}
function raidStart(){const cm=Math.random()<.35,n=cm?2+(Math.random()*3|0):3+(Math.random()*4|0),R={n,left:n,ms:[],roe:false,t:0,ok:0,leak:0,end:0,cm};WAR.raid=R;const eta=cm?115:70;
  for(let i=0;i<n;i++){const tx=(Math.random()-.5)*2400,tz=-250+Math.random()*1300,sx=cm?tx+(Math.random()-.5)*16000:-30000+Math.random()*60000,sz=cm?-34000-Math.random()*4000:-90000-Math.random()*20000,D=eta+Math.random()*12+i*3;
    setTimeout(()=>{if(WAR.raid!==R)return;const m=addMsl(cm?'cm':'srbm',{sx,sy:cm?150:9000,sz,tx,tz,H:22000,D,eng:0,miss:0,shotT:-99});m.g.visible=false;R.ms.push(m);},i*1500+Math.random()*1200);}
  radio('MCRC',cm?`순항미사일 ${n}발 저고도 남하 탐지! 기지 방향, 도달 예상 ${eta}초.`:`북한 지역 탄도미사일 ${n}발 발사 탐지! 탄착 예상 제11전투비행단, ${eta}초 후.`);
  setTimeout(()=>radio('방송실','공습경보! 공습경보! 전 장병은 가까운 대피소로 대피하라. 이것은 실제 상황이다.'),1800);
  setTimeout(()=>radio('패트리어트 포대','표적 추적 개시. 의장님, 교전 승인 바랍니다 — 승인 전에는 근거리에서만 자동 교전합니다.'),4200);
  sirenOn();toast(`🚀 ${cm?'순항':'탄도'}미사일 공습! G 또는 오른쪽 목록 — 방공포대 교전 승인`);for(let i=0;i<6;i++)setTimeout(()=>tone(700,1100,.3,'square',.08),i*420);ordUpd=1;}
function raidROE(){const R=WAR.raid;if(!R||R.roe)return;R.roe=true;radio('합참의장(나)','방공포대, 교전 승인. 자유 교전!');setTimeout(()=>radio('패트리어트 포대','교전 승인 수신. 표적 할당 완료, 원거리 교전 개시.'),1400);ordUpd=1;}
let samI=0;
function samFire(m){const B=1.4,ft=(m.kind==='srbm'?7:6)+B,u1=(m.t+ft)/m.D;if(u1>.985)return false;
  if(WAR.ammo<=0){if(!WAR.noAmmo){WAR.noAmmo=1;radio('패트리어트 포대','요격탄 소진! 재장전까지 교전 불가!');}return false;}WAR.ammo--;
  const L=SAMP[samI++%SAMP.length],P=mslAt(m,u1),lx=L[0]-Math.sin(L[2])*5.3,lz=L[1]-Math.cos(L[2])*5.3;   // 캐니스터 입구(발사대 뒤쪽 위)에서 나감
  // 수직에 가까운 발사: 조종점을 발사대 바로 위 높이 두어 처음엔 하늘로 곧게 솟구쳤다가 표적 쪽으로 꺾임
  // 발사 모션: 캐니스터 방향(약 70°)으로 1.4초 동안 불기둥을 뿜으며 가속해 솟구친 뒤(부스터), 표적 쪽으로 꺾여 요격 비행
  const dir=[Math.sin(L[2])*.36,.93,Math.cos(L[2])*.36],h=.5*70*B*B,E=[lx+dir[0]*h,7.4+dir[1]*h,lz+dir[2]*h];
  const I=addMsl('pac',{L0:[lx,7.4,lz],dir,B,L:E,C:[E[0]+Math.sin(L[2])*40,Math.max(2200,P[1]*.7),E[2]+Math.cos(L[2])*40],P,ft,tg:m,pk:m.kind==='srbm'?.72:.82});I.g.position.set(lx,7,lz);mslPose(I,lx+dir[0],7.4+dir[1],lz+dir[2]);
  for(let i=0;i<18;i++)puff(SMK,lx+(Math.random()-.5)*8,1.5+Math.random()*4,lz+(Math.random()-.5)*8,3,16+Math.random()*8,5+Math.random()*3,.88,.86,.82,(Math.random()-.5)*9,1.5+Math.random()*2,(Math.random()-.5)*9);
  for(let i=0;i<8;i++)puff(FIR,lx+(Math.random()-.5)*2,5+Math.random()*3,lz+(Math.random()-.5)*2,2,9,.4,1,.7,.3);flashAt(lx,8,lz,26,.5,0xffd8a0,.012);rocketSnd(lx,lz);m.eng++;WAR.icpN++;return true;}
function raidTick(dt){const R=WAR.raid;if(!R)return;R.t+=dt;const bx=1240,bz=-8;
  for(const m of R.ms){if(!m.alive)continue;m.t+=dt;const u=m.t/m.D;if(u>(m.kind==='srbm'?.5:.2))m.g.visible=true;
    if(u>=1){m.alive=false;scene.remove(m.g);R.left--;R.leak++;WAR.hit++;groundHit(m.tx,m.tz,true);
      radio('기지 상황실',`피탄! ${m.tz>500?'활주로 남쪽 계류장 인근':m.tx<-600?'서쪽 지역':m.tx>600?'동쪽 유도로 인근':'활주로 사이 녹지'} 탄착. 피해 조사반 출동.`);continue;}
    const p=mslAt(m,u);mslPose(m,...p);m.smk+=dt;if(m.g.visible&&m.smk>.06){m.smk=0;puff(SMK,p[0],p[1],p[2],m.kind==="srbm"?9:4,m.kind==="srbm"?40:20,m.kind==="srbm"?10:7,.7,.68,.64);}
    if(m.fl)m.fl.scale.z=(m.kind==='srbm'?3:2)*(.8+Math.random()*.4);
    const d=Math.hypot(p[0]-bx,p[1],p[2]-bz),rng=R.roe?(m.kind==='srbm'?30000:26000):(m.kind==='srbm'?20000:15000);
    if(d<rng&&m.eng<(R.roe?2:1)+m.miss&&R.t-m.shotT>1.6&&!MSLS.some(q=>q.alive&&q.tg===m&&q.kind==='pac'&&m.eng>=2+m.miss)){if(samFire(m)){m.shotT=R.t;if(m.eng===1)radio('패트리어트 포대',`발사! ${m.kind==='srbm'?'탄도탄':'순항미사일'} 표적 ${R.ms.indexOf(m)+1}번 교전.`);}else m.shotT=R.t+99;}}
  if(R.ms.length===R.n&&R.left<=0&&!R.end){R.end=R.t;const ok=R.ok,lk=R.leak;setTimeout(()=>radio('MCRC',`공습 종료. 요격 ${ok}발${lk?` · 기지 피탄 ${lk}발`:' · 기지 피해 없음'}.`),1500);
    setTimeout(()=>{radio('방송실','공습경보 해제. 각 부대는 피해 상황을 보고하라.');if(!(EV.cur&&EV.cur.hostile))sirenOff();},6000);setTimeout(()=>{WAR.ammo=24;WAR.noAmmo=0;radio('패트리어트 포대','요격탄 재장전 완료.');},60000);}
  if(R.end&&R.t-R.end>8){WAR.raid=null;ordUpd=1;}}
// ---- 요격미사일 (PAC-3) · 공대공미사일 비행
function bez(a,b,c,t){const s=1-t;return [s*s*a[0]+2*s*t*b[0]+t*t*c[0],s*s*a[1]+2*s*t*b[1]+t*t*c[1],s*s*a[2]+2*s*t*b[2]+t*t*c[2]];}
function mslTick(dt){for(let i=MSLS.length-1;i>=0;i--){const m=MSLS[i];if(!m.alive){MSLS.splice(i,1);continue;}if(m.kind==='srbm'||m.kind==='cm')continue;m.t+=dt;
    if(m.kind==='pac'&&m.B&&m.t<m.B){const d=.5*70*m.t*m.t,p=[m.L0[0]+m.dir[0]*d,m.L0[1]+m.dir[1]*d,m.L0[2]+m.dir[2]*d];mslPose(m,...p);m.smk+=dt;   // 부스터 상승
      if(m.smk>.025){m.smk=0;puff(SMK,p[0],p[1],p[2],2.2,13,6+Math.random()*3,.92,.9,.86,(Math.random()-.5)*2,.5,(Math.random()-.5)*2);puff(FIR,p[0]-m.dir[0]*2,p[1]-m.dir[1]*2,p[2]-m.dir[2]*2,1.4,3.2,.18,1,.75,.35);}
      if(m.fl)m.fl.scale.z=2.2+Math.random();continue;}
    if(m.kind==='pac'){const tg=m.tg,f=Math.min(1,m.B?(m.t-m.B)/(m.ft-m.B):m.t/m.ft);
      if(tg.alive){const q=mslAt(tg,Math.min(.999,(tg.t+(m.ft-m.t))/tg.D)),a=Math.min(1,dt*3);m.P=[m.P[0]+(q[0]-m.P[0])*a,m.P[1]+(q[1]-m.P[1])*a,m.P[2]+(q[2]-m.P[2])*a];}
      const p=bez(m.L,m.C,m.P,Math.pow(f,1.35));mslPose(m,...p);m.smk+=dt;if(m.smk>.04){m.smk=0;puff(SMK,p[0],p[1],p[2],5,24,9,.74,.73,.7);}if(m.fl)m.fl.scale.z=1+Math.random()*.6;
      if(f>=1){m.alive=false;scene.remove(m.g);const R=WAR.raid;
        if(tg.alive&&Math.random()<m.pk){tg.alive=false;scene.remove(tg.g);skyBurst(p[0],p[1],p[2],tg.kind==='srbm'?1.6:1.1);if(R){R.left--;R.ok++;}WAR.icp++;radio('패트리어트 포대',`요격 성공! 표적 격추.${R&&R.left>0?` 잔여 ${R.left}발.`:''}`);}
        else{airBoom(p[0],p[1],p[2],.5);if(tg.alive&&!MSLS.some(q=>q.alive&&q.tg===tg&&q.kind==='pac')){tg.miss++;radio('패트리어트 포대','요격 실패! 재교전!');}}}continue;}
    // 공대공 (AIM-120 · AIM-9 · 적 R-73): 표적 예측 지점으로 추적
    const T=m.tg,K=T.K,g=m.g;if(!K||(T.alive===false&&T.st!=='fall')||(T.kin===false)){m.alive=false;scene.remove(g);continue;}
    const px=g.position.x,py=g.position.y,pz=g.position.z,dx=K.x-px,dy=K.y-py,dz=K.z-pz,d=Math.hypot(dx,dy,dz),tgo=d/Math.max(200,m.v),vx=Math.sin(K.hd)*K.v,vz=Math.cos(K.hd)*K.v;
    const ax=K.x+vx*tgo-px,ay=K.y+(K.vy||0)*tgo-py,az=K.z+vz*tgo-pz,al=Math.hypot(ax,ay,az)||1;m.v=Math.min(m.vMax,m.v+260*dt);
    const nx=px+ax/al*m.v*dt,ny=py+ay/al*m.v*dt,nz=pz+az/al*m.v*dt;mslPose(m,nx,ny,nz);m.smk+=dt;if(m.smk>.03){m.smk=0;puff(SMK,nx,ny,nz,1.2,6,4,.92,.91,.89);}
    if(d<45||m.t>m.life){m.alive=false;scene.remove(g);if(d<60&&Math.random()<m.pk&&T.alive)m.onHit(T);else if(m.onMiss)m.onMiss(T);}}}
/* ---- 북한 전투기 (MiG-29 형상, 회청색 위장 · 붉은 별) */
let MIG_T=null;
function mkMig(){if(MIG_T)return MIG_T.clone();const G=new THREE.Group(),g=new THREE.Group();G.add(g);
  const camo=canvasTex(256,256,(q,w,h)=>{q.fillStyle='#87919a';q.fillRect(0,0,w,h);const C=['#78838c','#959ea2','#6f7a83'];for(let i=0;i<26;i++){q.fillStyle=C[i%3];q.beginPath();q.ellipse(Math.random()*w,Math.random()*h,20+Math.random()*40,10+Math.random()*20,Math.random()*3,0,PI*2);q.fill();}speck(q,w,h,2500,.08);},[2,2]);
  const sk=M(0xffffff,.55,.3,{map:camo}),dk=M(0x2c3034,.5,.5),gl=M(0x1a2630,.08,.8),noz=M(0x4a4640,.45,.75);
  const star=canvasTex(128,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='#1d3a8c';q.beginPath();q.arc(w/2,h/2,62,0,PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(w/2,h/2,52,0,PI*2);q.fill();q.fillStyle='#c8102e';q.beginPath();q.arc(w/2,h/2,44,0,PI*2);q.fill();q.fillStyle='#fff';q.beginPath();q.arc(w/2,h/2,34,0,PI*2);q.fill();q.fillStyle='#c8102e';starP(q,w/2,h/2,31);});
  const fus=new THREE.Mesh(new THREE.CylinderGeometry(.62,.9,9,14),sk);fus.rotation.x=PI/2;fus.position.z=2;g.add(fus);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(.62,4.2,14),sk);nose.rotation.x=PI/2;nose.position.z=8.6;g.add(nose);const rd=new THREE.Mesh(new THREE.ConeGeometry(.3,1.1,12),M(0xc9c6b6,.6,.1));rd.rotation.x=PI/2;rd.position.z=10.3;g.add(rd);
  const can=new THREE.Mesh(new THREE.SphereGeometry(.58,14,10),gl);can.scale.set(.85,.8,2.6);can.position.set(0,.62,5.6);g.add(can);
  const ws=new THREE.Shape();ws.moveTo(0,6);ws.lineTo(1.4,1.8);ws.lineTo(5.7,-2.2);ws.lineTo(5.7,-3.3);ws.lineTo(1.9,-3.6);ws.lineTo(0,-3.6);
  const wg=new THREE.ExtrudeGeometry(ws,{depth:.18,bevelEnabled:false});wg.rotateX(PI/2);
  const ts=new THREE.Shape();ts.moveTo(0,0);ts.lineTo(2.9,0);ts.lineTo(2.2,3.1);ts.lineTo(1.3,3.1);const tg=new THREE.ExtrudeGeometry(ts,{depth:.1,bevelEnabled:false});
  const hs=new THREE.Shape();hs.moveTo(0,0);hs.lineTo(3.2,-1.2);hs.lineTo(3.2,-2.2);hs.lineTo(0,-2.4);const hg=new THREE.ExtrudeGeometry(hs,{depth:.1,bevelEnabled:false});hg.rotateX(PI/2);
  const sm=new THREE.MeshBasicMaterial({map:star,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  for(const s of[1,-1]){const w=new THREE.Mesh(wg,sk);w.scale.x=s;w.position.y=.05;g.add(w);
    box(1.2,1.1,7.8,sk,s*1.25,-.35,-1.2,g);box(1.1,1.05,.3,dk,s*1.25,-.35,2.75,g);const nz=cyl(.55,.5,1.2,noz,12);nz.rotation.x=PI/2;nz.position.set(s*1.15,-.3,-5.6);g.add(nz);
    const t=new THREE.Mesh(tg,sk);t.rotation.set(0,-PI/2,-s*.14);t.position.set(s*1.75,.55,-5.2);g.add(t);
    const sd=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),sm);sd.rotation.set(0,PI/2,-s*.14);sd.position.set(s*1.75+s*.08,2.05,-3.9);g.add(sd);
    const h=new THREE.Mesh(hg,sk);h.scale.x=s;h.position.set(s*1.4,-.15,-4.6);g.add(h);
    for(const pz of[-.3,-1.3]){const ms=mkMsl(2.9,.08,0x8a9070,0x8a9070);ms.position.set(s*(2.6+(pz<-1?1.3:0)),-.35,pz);ms.getObjectByName('fl').visible=false;g.add(ms);}}
  g.traverse(q=>{if(q.isMesh)q.castShadow=true;});MIG_T=G;return G.clone();}
const BANDITS=[];
function airRaidStart(){const n=2+(Math.random()<.45?2:0),bx=(Math.random()-.5)*40000,bz=-78000-Math.random()*12000,kind=Math.random()<.6?'MiG-29':'MiG-23';
  const E={k:'HOSTILE',hostile:true,t:`북한 ${kind} ${n}기 영공 침투`,d:`군사분계선을 넘어 고속 남하 중 — 고도 2만 피트, 기지 방향. 즉시 요격 필요`,x:bx,z:bz,alt:6000,vx:0,vz:240,st:'wait',left:999,id:['',''],what:`적 ${kind} ${n}기, 고속 남하 중.`,B:[],kills:0};
  for(let i=0;i<n;i++){const g=mkMig();scene.add(g);g.rotation.order='YXZ';const B={g,alive:true,st:'in',cs:`적기 ${i+1}`,K:{x:bx+(i%2?600:-600)*(1+(i>>1)),y:6000+(i%2)*300,z:bz-(i>>1)*1500,hd:0,v:240,vy:0,rate:0,bank:0},
      tgt:[(Math.random()-.5)*1600,0,-150+Math.random()*900],ev:0,shot:0,E};B.K.hd=Math.atan2(B.tgt[0]-B.K.x,B.tgt[2]-B.K.z);E.B.push(B);BANDITS.push(B);}
  EV.cur=E;ordUpd=1;
  radio('MCRC',`긴급! ${E.t}! ${E.d}.`);setTimeout(()=>radio('작전과장','의장님, 알러트 편대 비상출격을 명령해 주십시오. 공중의 CAP 편대는 자동으로 합류해 요격합니다.'),2600);
  toast(`✈ 적기 침투: ${E.t} — 알러트 편대 비상출격!`);for(let i=0;i<4;i++)setTimeout(()=>tone(990,990,.18,'square',.09),i*380);
  setTimeout(()=>{if(EV.cur===E&&E.B.some(b=>b.alive&&b.st==='in'&&Math.hypot(b.K.x,b.K.z)<45000)){sirenOn();radio('방송실','공습경보! 적 항공기 접근 중. 전 장병 대피하라.');}},50000);}
function banditStep(B,dt){const K=B.K,g=B.g;
  if(B.st==='fall'){K.vy-=9.8*dt;K.y+=K.vy*dt;K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;K.v=Math.max(80,K.v-12*dt);K.bank+=1.8*dt;B.smk=(B.smk||0)+dt;
    if(B.smk>.05){B.smk=0;puff(SMK,K.x,K.y,K.z,3,14,9,.12,.11,.1);puff(FIR,K.x,K.y,K.z,2.5,4,.4,1,.5,.15);}
    g.position.set(K.x,K.y,K.z);g.rotation.set(.5,K.hd,K.bank);if(K.y<=0){B.st='dead';scene.remove(g);if(Math.hypot(K.x,K.z)<30000)boomFX(K.x,K.z,true);}return;}
  let tx,tz,ty,tv=240;
  if(B.st==='in'){const d=Math.hypot(B.tgt[0]-K.x,B.tgt[2]-K.z);tx=B.tgt[0];tz=B.tgt[2];ty=d<16000?900:d<40000?2500:6000;tv=d<20000?260:235;
    if(d<2600){B.st='out';WAR.hit++;radio('기지 상황실',`${B.cs} 기지 상공 침투! 폭탄 투하 — 피탄!`);for(let i=0;i<2;i++)setTimeout(()=>groundHit(B.tgt[0]+(Math.random()-.5)*120+i*60,B.tgt[2]+(Math.random()-.5)*120,true),3000+i*700);B.outHd=Math.atan2((Math.random()-.5)*30000,-90000);}}
  else{tx=K.x+Math.sin(B.outHd)*20000;tz=K.z+Math.cos(B.outHd)*20000;ty=3000;tv=270;if(K.z<-95000){B.st='gone';scene.remove(g);return;}}
  if(B.ev>0){B.ev-=dt;tx=K.x+Math.sin(K.hd+B.evd)*5000;tz=K.z+Math.cos(K.hd+B.evd)*5000;ty=K.y-600;tv=280;}
  const des=Math.atan2(tx-K.x,tz-K.z),dh=Math.atan2(Math.sin(des-K.hd),Math.cos(des-K.hd)),mr=9.8*Math.tan(1.15)/K.v;K.rate+=(Math.max(-mr,Math.min(mr,dh))-K.rate)*Math.min(1,dt*1.5);K.hd+=K.rate*dt;
  K.vy+=(Math.max(-60,Math.min(60,(ty-K.y)*.1))-K.vy)*Math.min(1,dt);K.y=Math.max(120,K.y+K.vy*dt);K.v+=Math.max(-8*dt,Math.min(6*dt,tv-K.v));K.x+=Math.sin(K.hd)*K.v*dt;K.z+=Math.cos(K.hd)*K.v*dt;
  K.bank+=(Math.max(-1.2,Math.min(1.2,Math.atan(-K.rate*K.v/9.8)))-K.bank)*Math.min(1,dt*2.5);g.position.set(K.x,K.y,K.z);g.rotation.set(-Math.atan2(K.vy,K.v),K.hd,K.bank);}
const AAM_N={f18:6,f15e:8,f22:8,f35:4,f16:6};
function fireAAM(J,B){const ir=Math.hypot(J.K.x-B.K.x,J.K.y-B.K.y,J.K.z-B.K.z)<7000,g=J.g;
  const m=addMsl('aam',{tg:B,v:J.K.v,vMax:ir?850:1250,life:ir?18:45,pk:ir?.78:.72,shooter:J,
    onHit:T=>{T.alive=false;T.st='fall';T.K.vy=-10;airBoom(T.K.x,T.K.y,T.K.z,1.1);WAR.kill++;T.E.kills++;radio(J.cs,`스플래시 ${['원','투','쓰리','포'][Math.min(3,T.E.kills-1)]}! ${T.cs} 격추 확인.`);ordUpd=1;},
    onMiss:T=>{if(T.alive)radio(J.cs,'미사일 빗나감. 재공격.');}});
  const p=g.localToWorld(new THREE.Vector3((J.amm%2?1:-1)*2,-.6,0));m.g.position.copy(p);mslPose(m,p.x+Math.sin(J.K.hd),p.y,p.z+Math.cos(J.K.hd));J.amm--;
  radio(J.cs,ir?'폭스 투!':'폭스 쓰리!');rocketSnd(p.x,p.z,.6);B.ev=Math.random()<.7?5:0;B.evd=(Math.random()<.5?-1:1)*1.4;
  if(B.alive&&!B.shot&&Math.random()<.45){B.shot=1;setTimeout(()=>{if(!B.alive||!J.kin)return;const em=addMsl('r73',{tg:J,v:B.K.v,vMax:800,life:14,pk:0,onHit:()=>{},onMiss:()=>radio(J.cs,'채프 · 플레어! 적 미사일 회피 성공.')});
      em.g.position.set(B.K.x,B.K.y-1,B.K.z);radio(J.cs,'미사일 경보! 회피 기동!');for(let i=0;i<10;i++)setTimeout(()=>{if(!J.kin)return;const K=J.K;puff(FIR,K.x,K.y-2,K.z,1.4,2.2,1.6,1,.95,.8,(Math.random()-.5)*40,-25,(Math.random()-.5)*40);},i*180);},1500);}}
function interceptTick(dt){for(let i=BANDITS.length-1;i>=0;i--){const B=BANDITS[i];if(B.st==='dead'||B.st==='gone'){BANDITS.splice(i,1);continue;}banditStep(B,dt);}
  const E=EV.cur;if(!E||!E.hostile)return;const live=E.B.filter(b=>b.alive&&b.st!=='gone');
  if(live.length){let cx=0,cz=0;live.forEach(b=>{cx+=b.K.x;cz+=b.K.z;});E.x=cx/live.length;E.z=cz/live.length;E.left=Math.max(0,Math.min(...live.map(b=>b.st==='in'?Math.hypot(b.tgt[0]-b.K.x,b.tgt[2]-b.K.z):0))/250);}
  // 요격: 비상출격 편대 + CAP 중인 편대가 함께 교전
  const hunters=FLIGHTS.filter(F=>F.st==='msn'&&F.order[0].K&&(F.evt===E||(F.mis==='CAP'&&live.some(b=>Math.hypot(b.K.x-F.order[0].K.x,b.K.z-F.order[0].K.z)<90000))));
  for(const F of hunters){if(!live.length)break;if(F.mis==='CAP'&&F.commit!==E){F.commit=E;radio(`${F.cs}1`,`${F.cs} 편대 커밋! 적기 요격하러 간다.`);}if(F.evt===E)F.vid=2;
    for(const J of F.order){if(!J.kin)continue;if(J.amm==null)J.amm=AAM_N[J.type||F.ac]||4;
      let B=J.tgt&&live.includes(J.tgt)?J.tgt:null;if(!B)B=live.reduce((a,b)=>Math.hypot(b.K.x-J.K.x,b.K.z-J.K.z)<Math.hypot(a.K.x-J.K.x,a.K.z-J.K.z)?b:a);
      const hi=hunters.indexOf(F);J.nav='chase';J.tgt=B;J.off=(J.k%2?-1:1)*(500+hi*380);J.chAlt=B.K.y+200+hi*450;const d=Math.hypot(B.K.x-J.K.x,B.K.y-J.K.y,B.K.z-J.K.z);J.fT=(J.fT||0)-dt;
      if(J.amm>0&&J.fT<=0&&d<(J.amm>2?32000:8000)&&!MSLS.some(m=>m.alive&&m.tg===B&&m.shooter)){J.fT=6+Math.random()*4;fireAAM(J,B);}}}
  if(!live.length&&!E.res&&!E.B.some(b=>b.st==='fall')){const scs=FLIGHTS.filter(F=>F.evt===E),sc=scs[0],k=E.kills,n=E.B.length;scs.slice(1).forEach(G=>{G.order.forEach(J=>{if(J.kin){J.tgt=null;J.nav='circ';J.C={x:J.K.x,z:J.K.z,r:3500,dir:1,alt:6800,amp:300,ph:0,v:220};}});G.vid=2;});
    FLIGHTS.forEach(F=>{if(F.commit===E){F.commit=null;F.order.forEach(J=>{if(J.kin){J.tgt=null;msnNav(F,J);}});radio(`${F.cs}1`,'교전 종료. CAP 스테이션 복귀.');}});
    if(sc){sc.order.forEach(J=>{if(J.kin){J.tgt=null;J.nav='circ';J.C={x:J.K.x,z:J.K.z,r:3500,dir:1,alt:6000,amp:300,ph:0,v:220};}});evEnd(sc,k>0);sc.vid=2;}
    else{E.res=true;if(EV.cur===E)EV.cur=null;ordUpd=1;if(k>0)EV.ok++;else EV.miss++;}
    radio('MCRC',k===n?`적기 ${n}기 전원 격추 확인. 훌륭한 대응이다!`:k?`적기 ${k}기 격추, ${n-k}기 북쪽으로 도주.`:'적기 전원 이탈 — 요격 실패. 합참 보고 바람.');
    if(WAR.siren&&!WAR.raid)setTimeout(()=>{radio('방송실','공습경보 해제.');sirenOff();},4000);}}
/* ---- 작전 표적 목록 (합참의장이 작전을 직접 구성할 때 고르는 적 표적들) ---- */
const OPDEF=[
  {k:'MSL',code:'섬광',n:'야간 적 탄도미사일 기지 정밀폭격',night:true,tgt:{x:-16000,z:-46000,nm:'평안북도 산악 미사일 기지'},d:'이동식 발사대(TEL) 6대와 지하 미사일 저장고 식별. 다음 공습 전에 파괴하라.',eff:'msl',
    need:[{m:'STRIKE',t:['b2','b1b','b52'],n:1,l:'전략폭격기 (B-2 권장)'},{m:'ESC',t:['f22','f15e','f35'],n:2,l:'호위 전투기 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'공중급유기 (선택)',opt:true}]},
  {k:'AB',code:'철퇴',n:'적 전방 비행장 활주로 파괴',tgt:{x:9000,z:-42000,nm:'적 전방 비행장'},d:'적 MiG 편대의 출격 기지. 활주로와 유도로를 파괴해 적기 침투를 막아라.',eff:'air',
    need:[{m:'STRIKE',t:['b1b','b52'],n:1,l:'폭격기 (B-1B · B-52)'},{m:'ESC',t:['f22','f15e','f35'],n:2,l:'호위 전투기 2기 이상'}]},
  {k:'ART',code:'불벼락',n:'적 장사정포 진지 타격',tgt:{x:-9000,z:-30000,nm:'휴전선 북방 장사정포 갱도 진지'},d:'수도권을 겨눈 장사정포 갱도 진지 8곳. 정밀유도폭탄으로 갱도 입구를 무너뜨려라.',
    need:[{m:'STRIKE',t:['f15e','f35','f16'],n:2,l:'타격 전투기 2기 이상 (F-15K 권장)'},{m:'CAP',t:['f22','f15e','f35'],n:2,l:'전투초계 엄호 (선택)',opt:true}]},
  {k:'SEAD',code:'유령',n:'적 방공망 제압 (SEAD)',tgt:{x:4000,z:-36000,nm:'적 지대공 미사일 기지'},d:'후속 폭격을 위해 적 지대공 미사일 레이더와 발사대를 먼저 제거하라.',eff:'air',
    need:[{m:'STRIKE',t:['f35','f15e'],n:2,l:'타격기 2기 이상 (스텔스 F-35A 권장)'},{m:'ESC',t:['f22','f15e'],n:2,l:'호위 2기 이상 (F-22 권장)'}]},
  {k:'LIFT',code:'생명선',n:'전방 부대 긴급 탄약 공수',d:'전방 기지에 탄약과 의약품을 긴급 수송하라. 적기 위협 — 호위 필요.',
    need:[{m:'TRN',t:['c17','c130','c5'],n:1,l:"수송기 (C-17 · C-5)"},{m:'TESC',t:['f15e','f22','f35'],n:2,l:'수송기 호위 2기 이상'}]},
  {k:'REC',code:'매의 눈',n:'적 지휘소 · 미사일 기지 사진 정찰',d:'다음 타격을 위해 적 지휘소와 발사 진지를 정찰 촬영하라.',
    need:[{m:'RECON',t:['f15e','f35'],n:1,l:'정찰기 (F-15K · F-35)'},{m:'ESC',t:['f22','f15e'],n:2,l:'호위 (선택)',opt:true}]},
  {k:'NAV',code:'해일',n:'적 해군기지 정밀타격',tgt:{x:30000,z:-44000,nm:'동해안 적 잠수함 기지'},d:'잠수함 기지 방공호와 부두를 타우러스 · JDAM으로 정밀 타격하라. 장거리 — 급유기 지원 필요.',
    need:[{m:'STRIKE',t:['f15e'],n:2,l:'F-15K 타격 편대 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'KC-330 공중급유기'}]},
  {k:'CMD',code:'참수',n:'야간 적 지휘부 벙커 파괴',night:true,tgt:{x:-4000,z:-52000,nm:'적 전방 지휘부 지하 벙커'},d:'지하 깊은 벙커 — 대형 관통탄을 실은 B-2 스텔스 폭격기만 가능. 야간에 은밀히 침투하라.',eff:'msl',
    need:[{m:'STRIKE',t:['b2'],n:1,l:'B-2 스텔스 폭격기'},{m:'ESC',t:['f22'],n:2,l:'F-22 호위 2기 이상'},{m:'TNK',t:['kc330'],n:1,l:'공중급유기 (선택)',opt:true}]}];
/* ---- 작전 (합참의장이 직접 구성): 작전 유형 · 표적(목적지) 지정 → 편대 패키지 구성 → 작전 개시 → 결과 판정 */
const TARGETS=OPDEF.filter(o=>o.tgt).map(o=>Object.assign({},o.tgt,{eff:o.eff}));
const TRN_DESTS=[{x:-46000,z:-34000,name:'원주 기지'},{x:-30000,z:-52000,name:'전방 기지 (철원)'},{x:42000,z:-20000,name:'강릉 기지'}];
const OPTYPE={STRIKE:{n:'적 표적 타격',ic:'💥',roles:['STRIKE','ESC','TNK','CAP'],main:'STRIKE',tgt:true},
  CAP:{n:'전투초계 (공중 방어)',ic:'🛡',roles:['CAP','CAPR','TNK'],main:'CAP'},
  CAPR:{n:'CAP 공중급유 (초계기 연료 보급)',ic:'⛽',roles:['CAPR','ESC'],main:'CAPR'},
  TRN:{n:'수송 임무',ic:'📦',roles:['TRN','ESC'],main:'TRN',dest:true},
  RECON:{n:'정찰 임무',ic:'📷',roles:['RECON','ESC'],main:'RECON'},
  MAR:{n:'해상 초계',ic:'🌊',roles:['MAR','TNK'],main:'MAR'},
  TRAIN:{n:'훈련 비행',ic:'🎯',roles:['BOMB','ACM','AAR','TNK'],main:null}};
const OPCODE=['섬광','철퇴','불벼락','유령','매의 눈','해일','참수','생명선','천둥','독수리','송골매','청룡','백두','한라'];
WAR.ops=[];WAR.opN=0;
function opLaunch(){const D=CMD.op,T=OPTYPE[D.type];if(!T||!D.pkg.length)return;if(T.tgt&&D.tgt==null){toast('표적을 고르세요');return;}if(CTRL.crash)return;
  const c=OPCODE[WAR.opN%OPCODE.length],code=WAR.opN>=OPCODE.length?`${c}-${Math.floor(WAR.opN/OPCODE.length)+1}`:c;WAR.opN++;
  const O={code,type:D.type,n:T.n,tgt:T.tgt?TARGETS[D.tgt]:null,dest:T.dest?TRN_DESTS[D.dest||0]:null,st:'act',T:0,fl:[],res:null,main:null};
  radio('합참의장(나)',`작전 '${code}' 개시 — ${T.n}${O.tgt?` · 표적 ${O.tgt.nm}`:''}${O.dest?` · 목적지 ${O.dest.name}`:''}. 전 편대 출격 준비하라.`);
  const byP={};for(const p of D.pkg){const us=p.u.map(i=>UNITS[i]).filter(U=>U&&!uBusy(U));if(!us.length)continue;const F=orderSortie(us,p.m,p.rw,O);if(F){O.fl.push(F);byP['p'+p.id]=F;F.rfK=p.rfT;}}
  // 급유기: 지정한 편대(이번 작전 편성표 · 이미 떠 있는 편대)를 실제 편대에 연결
  for(const F of O.fl)if(F.rfK&&F.rfK.length){F.rfTo=F.rfK.map(k=>k[0]==='p'?byP[k]:FLIGHTS.find(G=>'f'+G.fid===k)).filter(Boolean);
    if(F.rfTo.length)setTimeout(()=>radio(`${F.cs}1`,`급유 대상 확인 — ${F.rfTo.map(G=>G.cs).join(' · ')} 편대. 궤도 도착하면 바로 연료 보급한다.`),3600);}
  if(!O.fl.length){WAR.opN--;return;}
  O.main=O.fl.find(F=>F.mis===T.main)||O.fl[0];O.fl.forEach(F=>{if(F.mis==='ESC'&&F!==O.main)F.escOf=O.main;});
  WAR.ops.push(O);D.pkg=[];CMD.sel=[];ordUpd=1;clunk();}
function opTick(dt){for(const O of WAR.ops){O.T+=dt;if(O.st!=='act')continue;const T=OPTYPE[O.type],mf=O.fl.filter(F=>F.mis===T.main);
    if(O.type==='STRIKE')mf.forEach(F=>{const L=F.order[0];if(F.st==='msn'&&!F.ingr&&L.K&&Math.hypot(L.K.x-O.tgt.x,L.K.z-O.tgt.z)<16000){F.ingr=1;const es=O.fl.filter(G=>G.mis==='ESC'&&G.st==='msn').length;
      radio(`${F.cs}1`,es?'표적 지역 진입. 호위기 엄호 하에 공격 개시.':'표적 지역 진입 — 호위기 없음! 적 대공 위협 고조.');if(!es&&Math.random()<.55)setTimeout(()=>radio(`${F.cs}1`,'적 지대공 미사일 발사! 회피 기동 — 기체 경미 손상, 임무 계속.'),6000);}});
    if(!O.res&&mf.some(F=>(O.type==='STRIKE'&&F.wcall&&F.order.some(J=>J.passes>0))||(O.type==='RECON'&&F.rcDone)||(O.type==='TRN'&&F.trn===2))){O.res='ok';WAR.opOk++;ordUpd=1;
      radio(O.type==='STRIKE'?`${mf[0].cs}1`:'합동참모본부',O.type==='STRIKE'?'표적 명중! 2차 폭발 다수 — 표적 파괴 확인.':O.type==='RECON'?'정찰 영상 분석 완료 — 적 지휘소 · 발사 진지 위치 확정.':`${O.dest.name} 화물 하역 완료. 전방 부대 보급 성공!`);
      setTimeout(()=>radio('합동참모본부',`작전 '${O.code}' 목표 달성! 편대 귀환 명령을 내리십시오.`),3500);
      if(O.tgt&&O.tgt.eff==='msl'){WAR.mMul*=.6;setTimeout(()=>radio('합동참모본부','적 미사일 전력 감소 — 미사일 공습 빈도가 줄어들 것이다.'),8000);}
      if(O.tgt&&O.tgt.eff==='air'){WAR.aMul*=.6;setTimeout(()=>radio('합동참모본부','적 항공 전력 감소 — 적기 침투 빈도가 줄어들 것이다.'),8000);}
      if(O.tgt)for(let i=0;i<5;i++)setTimeout(()=>airBoom(O.tgt.x+(Math.random()-.5)*400,40+Math.random()*80,O.tgt.z+(Math.random()-.5)*400,2.2),1500+i*900);}
    if(!O.fl.some(F=>FLIGHTS.includes(F)&&F.st!=='park')){O.st='done';O.endT=O.T;ordUpd=1;
      if(!O.res){if(T.main&&['STRIKE','RECON','TRN'].includes(O.type)){O.res='fail';WAR.opFail++;radio('합동참모본부',`작전 '${O.code}' — 목표 미달성으로 종료.`);}else{O.res='ok';radio('합동참모본부',`작전 '${O.code}' 종료. 전 편대 귀환 완료.`);}}
      else radio('합동참모본부',`작전 '${O.code}' 종료 — 전 편대 귀환 완료. 수고했다.`);}}
  WAR.ops=WAR.ops.filter(O=>O.st==='act'||O.T-O.endT<90);}
// ---- 화면: 위쪽 전황판 · 명령 목록 · 작전 화면 · 레이더
let warEl=null,warLast='';
function warHud(){if(!warEl){warEl=document.createElement('div');warEl.id='warbar';warEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:10px;z-index:31;background:rgba(40,8,6,.78);border:1px solid #c0392b;color:#ffd9d2;font:600 12px/1.35 system-ui,sans-serif;padding:5px 12px;border-radius:6px;text-align:center;pointer-events:none;max-width:min(640px,52vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis';$('hud').appendChild(warEl);}
  const R=WAR.raid,E=EV.cur&&EV.cur.hostile?EV.cur:null,na=WAR.ops.filter(O=>O.st==='act').length,dm=DMG.filter(D=>D.st!=='done').length;
  const h=`<span style="color:#ff6b5a">⚔ 전시 · 데프콘 2</span> │ 격추 ${WAR.kill} │ 요격 ${WAR.icp} │ 피탄 ${WAR.hit} │ 작전 ${WAR.opOk}성공 ${WAR.opFail}실패${na?` │ 📜 진행 ${na}`:''}${dm?` │ <span style="color:#ffb07a">🚒 복구 중 ${dm}곳</span>`:''}${R?` │ <span style="color:#ffcf4a">🚀 공습 — 잔여 ${R.left}발</span>`:''}${E?` │ <span style="color:#ffcf4a">✈ 적기 ${E.B.filter(b=>b.alive).length}기 · 기지 도달 ${Math.ceil(E.left)}초</span>`:''}`;
  if(h!==warLast){warLast=h;warEl.innerHTML=h;}}
function warOrders(L){const R=WAR.raid;if(R&&!R.roe&&R.left>0)L.push({red:1,fn:raidROE,h:`🚀 <b>패트리어트 포대 교전 승인</b><small>미사일 ${R.n}발 접근 — 승인하면 원거리부터 2발씩 요격 (안 하면 근거리에서 1발만)</small>`});}
function warHTML(){const R=WAR.raid;let h=`<div class="strip" style="border-color:#c0392b;background:rgba(60,12,8,.35)"><div><b>⚔ 전시 상황 — 데프콘 2</b></div><div class="st">적기 격추 ${WAR.kill} · 미사일 요격 ${WAR.icp} (요격탄 ${WAR.icpN}발 발사) · 기지 피탄 ${WAR.hit} · 작전 성공 ${WAR.opOk} · 실패 ${WAR.opFail} · 패트리어트 잔탄 ${WAR.ammo}/24</div>`;
  if(R)h+=`<div class="st" style="color:#ffcf4a">🚀 미사일 공습 진행 중 — 잔여 ${R.left}발 · 요격 ${R.ok} · 피탄 ${R.leak}</div><div class="bt"><button class="b red${R.roe?' dis':''}" data-a="roe">${R.roe?'교전 승인됨 (자유 교전)':'패트리어트 교전 승인'}</button></div>`;
  const dm=DMG.filter(D=>D.st!=='done');if(dm.length)h+=`<div class="st" style="color:#ffb07a">🚒 기지 피해 복구: ${dm.map(D=>DMG_TXT[D.st]).join(' · ')}</div>`;
  return h+'</div>';}
function warRadar(c,P,W,R,now){c.font='bold 9px sans-serif';const cl=(x,z)=>{let [px,py]=P(x,z);const dx=px-W/2,dy=py-W/2,d=Math.hypot(dx,dy);if(d>R-6){px=W/2+dx/d*(R-6);py=W/2+dy/d*(R-6);}return [px,py,d>R-6];};
  for(const B of BANDITS){if(!B.alive&&B.st!=='fall')continue;const [x,y,o]=cl(B.K.x,B.K.z);c.strokeStyle=c.fillStyle=B.alive?'#ff3a2a':'#ff9a6a';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+5,y+4);c.lineTo(x-5,y+4);c.closePath();c.stroke();if(!o&&B.alive)c.fillText(B.cs,x+7,y-4);}
  for(const m of MSLS){if(!m.alive||!m.g.visible)continue;const p=m.g.position,[x,y]=cl(p.x,p.z);c.fillStyle=m.kind==='srbm'||m.kind==='cm'||m.kind==='r73'?(Math.floor(now/250)%2?'#ff2a1a':'#ffd0a0'):'#ffe14a';c.fillRect(x-1.5,y-1.5,3,3);}
  for(const O of WAR.ops){const T=O.tgt||O.dest;if(!T||O.st!=='act')continue;const [x,y]=cl(T.x,T.z);c.strokeStyle=c.fillStyle='#ffcf4a';c.lineWidth=1.5;c.beginPath();c.arc(x,y,6,0,PI*2);c.moveTo(x-9,y);c.lineTo(x+9,y);c.moveTo(x,y-9);c.lineTo(x,y+9);c.stroke();c.fillText('작전 '+O.code+(O.tgt?' 표적':' 목적지'),x+8,y+12);}
  for(const D of DMG){if(D.st==='done')continue;const [x,y]=cl(D.x,D.z);c.strokeStyle='#ff8a3a';c.lineWidth=2;c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x+4,y+4);c.moveTo(x+4,y-4);c.lineTo(x-4,y+4);c.stroke();}}

/* ---- F-15K 탑승 사다리: 시동 걸면 정비사가 떼어 냄 → 귀환해 주기하면 다시 검 */
function ladder(J,on){if((J.type||(J.F&&J.F.ac))!=='f15e')return;J.g.traverse(o=>{if(o.name==='airframe_20')o.visible=on;});}
// F-16: 양쪽 날개 안쪽 파일런(4·6번 스테이션, 동체 중심에서 약 2.1m)에 370갤런 외부 연료탱크 — 탱크 윗면이 파일런에, 파일런은 날개 밑면(약 2.0m 높이)에 붙음
function f16Tanks(g){if(g.userData.f16t)return;g.userData.f16t=1;const pm2=M(0x8a9096,.5,.3);for(const sd of[-1,1]){const t=buildWeapon('TANK');t.scale.set(.93,.93,.86);t.position.set(sd*2.1,1.29,-1.0);t.userData.keep=true;g.add(t);
    const py=box(.11,.44,1.7,pm2,sd*2.1,1.8,-1.3,g);py.rotation.x=.02;py.userData.keep=true;}}

/* ---- 귀환 후 정비: 주기 → 급유차 주유 → 무장 차량 재무장 → 문 닫힘 (끝나기 전엔 재출격 불가) */
const SVC_PH={wait:'🛬 주기 · 정비 대기',fuelGo:'⛽ 급유차 오는 중',fuel:'⛽ 주유 중',fuelOut:'⛽ 주유 끝 · 급유차 철수',armGo:'🔧 무장 차량 오는 중',arm:'🔧 무장 재정비 중',armOut:'🔧 무장 끝 · 차량 철수',close:'🚪 문 닫는 중'};
const SVCJ=[],DVS=[];
const uBusy=U=>!!U.F||!!(U.J&&U.J.svc);
function dvGo(g,pts,v,onEnd,trail){const P=mkPath(pts.map(p=>[p[0],p[1],0,v]));const d={g,P,s:0,v:0,vmax:v,onEnd,trail,o:{}};g.visible=true;DVS.push(d);return d;}
function dvTick(dt){for(let i=DVS.length-1;i>=0;i--){const d=DVS[i],P=d.P,L=P[P.length-1][4],p=d.g.position;let vt=d.vmax;if(L-d.s<14)vt=Math.min(vt,Math.max(1.2,(L-d.s)*.6));
    for(const a of ACT){if(a.alt>6||a.v<.5)continue;if(Math.hypot(a.x-p.x,a.z-p.z)<38)vt=0;}   // 움직이는 항공기 근처에선 멈춤
    d.v+=Math.max(-5*dt,Math.min(2.2*dt,vt-d.v));if(d.v<0)d.v=0;d.s=Math.min(L-.01,d.s+d.v*dt);
    const q=pathAt(P,d.s,d.o),a=pathAt(P,Math.min(L-.01,d.s+1.5),{}),b=pathAt(P,Math.max(0,d.s-1.5),{});p.set(q[0],0,q[1]);if(Math.hypot(a[0]-b[0],a[1]-b[1])>.2)d.g.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);
    if(d.trail){const T=d.trail,s0=Math.max(0,d.s-T.off),c=pathAt(P,s0,{}),ta=pathAt(P,Math.min(L-.01,s0+1),{}),tb=pathAt(P,Math.max(0,s0-1),{});T.g.position.set(c[0],0,c[1]);if(Math.hypot(ta[0]-tb[0],ta[1]-tb[1])>.1)T.g.rotation.y=Math.atan2(ta[0]-tb[0],ta[1]-tb[1]);}
    if(d.s>=L-.06){DVS.splice(i,1);if(d.onEnd)d.onEnd(d);}}}
// 정비 차량 경로: 기체의 출발 경로를 거꾸로 (유도로 쪽 120m 지점에서 출발) → 기수 앞 정차 지점
function svcRoute(J,front){let w=[];try{w=J.home.dep({}).w||[];}catch(e){}const pts=[];
  if(w.length>2){pts.push([w[1][0],w[1][1]]);let acc=0;for(let k=2;k<w.length;k++){const a=w[k-1],b=w[k],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(acc+d>120){const f=(120-acc)/d;pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);break;}acc+=d;pts.push([b[0],b[1]]);}pts.reverse();}
  else{const p=loc(J,0,60);pts.push(p);}
  pts.push(front);return pts.filter((p,i)=>i===0||Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1])>.5);}
// 급유차: 유류 트럭 주차장 제 칸 → 통로 → C-5 계류장 사이 길 → 평행 유도로(남쪽 기체는 31 끝 연결로로 건너감) → 항공기 출발 경로를 거꾸로 → 기체 옆
function lotRoute(J,L,front){let w=[];try{w=J.home.dep({}).w||[];}catch(e){}if(w.length<3)return null;
  const out=[[L.x,L.z],[L.lane,L.z],[L.lane,58],[992,62],[992,TWZ]];let i=w.findIndex((p,k)=>k>0&&Math.abs(p[1]-TWZ)<4);
  if(i>0)out.push([w[i][0],TWZ]);else{i=w.findIndex((p,k)=>k>0&&Math.abs(p[1]-NTWZ)<4);if(i<=0)return null;out.push([1388,TWZ],[1388,NTWZ],[w[i][0],NTWZ]);}
  for(let k=i-1;k>=1;k--)out.push([w[k][0],w[k][1]]);out.push(front);return out.filter((p,k)=>k===0||Math.hypot(p[0]-out[k-1][0],p[1]-out[k-1][1])>.5);}
function fvHome(S,cb){const g=S.fv,Lt=S.lot;if(!g)return;S.fv=null;S.lot=null;dvGo(g,S.route.slice().reverse(),S.fs||7,()=>{scene.remove(g);if(Lt)lotFree(Lt);if(cb)cb();});}
function svcStart(J){if(J.svc||!J.home)return;const ty=J.type||(J.F&&J.F.ac);if(!ty||ty==='heli')return;
  J.svc={ph:'wait',t:0,ty,big:BOMBER_T.has(ty),arm:!TRANS_T.has(ty)&&ty!=='kc330',P:[]};SVCJ.push(J);ladder(J,true);}
function svcCrew(J,S,spots){spots.forEach(([x,z])=>{const q=loc(J,x,z),P=mkPerson(q[0],q[1],J.g.rotation.y+(x>0?-PI/2:PI/2),{uni:pM.cover,vest:pM.vest,ear:true});P.mode='kneel';S.P.push(P);});}
function svcDrop(S){S.P.forEach(rmPerson);S.P=[];}
function svcArm(J,S){const ty=S.ty,g=J.g;if(J.F&&J.F.alert)setLoadout(g,'f15e',g.userData.load||'AA');else if(ty==='f15e')setLoadout(g,'f15e','TR');else if(ty==='f16')f16Tanks(g);else if(ty==='f22'||ty==='f35')setLoadout(g,ty,'NONE');}
function svcTick(dt){for(let i=SVCJ.length-1;i>=0;i--){const J=SVCJ[i],S=J.svc;if(!S||J.act){if(S){svcDrop(S);if(S.ph==='fuel')fvHome(S);J.svc=null;}SVCJ.splice(i,1);continue;}S.t+=dt;const nz=(NOSE[S.ty]||10)+(S.big?9:7),sx=S.big?10:5;
    if(S.ph==='wait'&&S.t>3){S.ph='fuelGo';S.t=0;const g=fuelTruck(),fr=loc(J,sx,nz),Lt=lotTake(),lr=Lt&&lotRoute(J,Lt,fr);if(Lt&&!lr)lotFree(Lt);S.lot=lr?Lt:null;S.fs=lr?12:7;S.route=lr||svcRoute(J,fr);g.position.set(S.route[0][0],0,S.route[0][1]);S.fv=g;
      dvGo(g,S.route,S.fs,()=>{if(J.svc!==S){fvHome(S);return;}S.ph='fuel';S.t=0;svcCrew(J,S,[[S.big?5:2.6,S.big?6:3]]);});}
    else if(S.ph==='fuel'&&S.t>(S.big?40:26)){S.ph='fuelOut';S.t=0;svcDrop(S);const nx=()=>{if(J.svc!==S||S.ph!=='fuelOut')return;if(S.arm){S.ph='armGo';S.t=0;}else{S.ph='close';S.t=0;}};if(S.lot){S.nxT=nx;fvHome(S);}else fvHome(S,nx);}
    else if(S.ph==='fuelOut'&&S.nxT&&S.t>14){const f=S.nxT;S.nxT=null;f();}
    else if(S.ph==='armGo'&&!S.av){const g=loaderVeh(),tr=bombTrailer(),rt=svcRoute(J,loc(J,-sx,nz));S.aroute=rt;g.position.set(rt[0][0],0,rt[0][1]);tr.position.copy(g.position);S.av=g;S.at=tr;
      dvGo(g,rt,5,()=>{S.ph='arm';S.t=0;svcCrew(J,S,S.big?[[4.5,-1],[-4.5,-1]]:[[3.4,.4],[-3.4,.4]]);},{g:tr,off:5.2});}
    else if(S.ph==='arm'&&S.t>(S.big?40:26)){S.ph='armOut';S.t=0;svcDrop(S);svcArm(J,S);const g=S.av,tr=S.at;dvGo(g,S.aroute.slice().reverse(),5,()=>{scene.remove(g);scene.remove(tr);S.av=S.at=null;S.ph='close';S.t=0;},{g:tr,off:-5.2});}
    else if(S.ph==='close'&&S.t>.2&&!S.cl){S.cl=1;spClose(J.home);}
    else if(S.ph==='close'&&S.t>5){J.svc=null;SVCJ.splice(i,1);ordUpd=1;}}}

/* ---- 기지 피탄 복구: 소방대 화재 진압 → 공병대대 패인 곳 메우기 · 재포장 */
const DMG=[],DMG_TXT={fire:'🔥 화재 · 소방대 출동',go:'🚒 소방차 출동 중',spray:'🚒 화재 진압 중',repair:'🚧 공병 출동 대기',eng:'🚧 공병대대 이동 중',fix:'🚧 공병 복구 중',done:'복구 완료'};
const patchM=M(0x6f706c,.95,0);
function dmgAdd(x,z,sc,em){if(Math.abs(x)>1800||z<-400||z>1150)return;DMG.push({x,z,sc,em,st:'fire',t:0});ordUpd=1;
  if(!dmgAdd.c||performance.now()-dmgAdd.c>8000){dmgAdd.c=performance.now();setTimeout(()=>radio('기지 소방대','소방대 출동! 피탄 지점 화재 진압 간다.'),2500);setTimeout(()=>radio('공병대대','공병대대 피해복구반 출동 대기. 진화되는 대로 복구 착수.'),5500);}}
function teamGo(T,D,v,onArr){T.job=D;T.out=true;let n=0;T.veh.forEach((V,i)=>{const p=V.g.position,tg=[D.x+(i?-11:11),D.z+9],pts=V.away?[[p.x,p.z],tg]:[[p.x,p.z],[p.x,68],[tg[0],68],tg];V.away=true;
    dvGo(V.g,pts.filter((q,k)=>k===0||Math.hypot(q[0]-pts[k-1][0],q[1]-pts[k-1][1])>.5),v,()=>{if(++n===T.veh.length)onArr();});});}
function teamHome(T){T.job=null;T.out=false;T.veh.forEach(V=>{const p=V.g.position,pts=[[p.x,p.z],[V.home[0],68],V.home];V.away=false;dvGo(V.g,pts.filter((q,k)=>k===0||Math.hypot(q[0]-pts[k-1][0],q[1]-pts[k-1][1])>.5),12,()=>{V.g.rotation.y=0;});});}
function dmgTick(dt){for(const D of DMG)D.t+=dt;
  if(!FTEAM.job&&!DVS.some(d=>FTEAM.veh.some(V=>V.g===d.g))){const D=DMG.find(D=>D.st==='fire');if(D){D.st='go';teamGo(FTEAM,D,16,()=>{D.st='spray';D.sp=0;if(D.em)D.em.life=Math.min(D.em.life,D.em.t+16);radio('기지 소방대','현장 도착, 방수 개시!');});}
    else if(FTEAM.out&&!DMG.some(D=>D.st==='fire'))teamHome(FTEAM);}
  if(!ETEAM.job&&!DVS.some(d=>ETEAM.veh.some(V=>V.g===d.g))){const D=DMG.find(D=>D.st==='repair');if(D){D.st='eng';teamGo(ETEAM,D,11,()=>{D.st='fix';D.fx=0;radio('공병대대','현장 도착. 파편 제거 · 피탄 구덩이 메우기 시작.');});}
    else if(ETEAM.out&&!DMG.some(D=>D.st==='repair'))teamHome(ETEAM);}
  for(const D of DMG){
    if(D.st==='spray'){D.sp+=dt;D.a=(D.a||0)+dt;while(D.a>.05){D.a-=.05;for(const V of FTEAM.veh){const n=V.g.localToWorld(new THREE.Vector3(0,3.6,2.4)),tx=D.x+(Math.random()-.5)*8,tz=D.z+(Math.random()-.5)*8;
          puff(SMK,n.x,n.y,n.z,.5,2.6,1.2,.92,.95,1,(tx-n.x)/1.15,(1-n.y)/1.15+5.5,(tz-n.z)/1.15);}}
      if(D.sp>18){D.st='repair';FTEAM.job=null;radio('기지 소방대','화재 진압 완료. 잔불 없음 — 공병대대 투입 바람.');}}
    else if(D.st==='fix'){D.fx+=dt;D.b=(D.b||0)+dt;if(D.b>.35){D.b=0;puff(SMK,D.x+(Math.random()-.5)*12,1,D.z+(Math.random()-.5)*12,1.5,7,3,.55,.5,.42,(Math.random()-.5)*2,1.5,(Math.random()-.5)*2);}
      if(D.sc)D.sc.scale.setScalar(Math.max(.05,1-D.fx/36));
      if(D.fx>36){D.st='done';ETEAM.job=null;if(D.sc)scene.remove(D.sc);const pt=new THREE.Mesh(new THREE.CircleGeometry(7,20),patchM);pt.rotation.x=-PI/2;pt.position.set(D.x,.05,D.z);pt.receiveShadow=true;scene.add(pt);
        radio('공병대대','피해 복구 완료. 재포장 끝, 운용 재개 가능.');ordUpd=1;}}}
  for(let i=DMG.length-1;i>=0;i--)if(DMG[i].st==='done')DMG.splice(i,1);}

/* ---- 출격 취소 · 임무 변경 · 공역 대기 */
const canCancel=F=>F.st==='prep'||F.st==='scr'||(F.st==='dep'&&F.order.every(J=>!J.air&&!J.kin));
function cancelSortie(F,quiet){if(!F||!canCancel(F))return;ordUpd=1;F.stby=false;if(!quiet){radio('합참의장(나)',`${F.name}, 출격 취소! 전 기 주기 위치로 복귀하라.`);setTimeout(()=>radio(`${F.cs}1`,'출격 취소 수신. 원위치 복귀한다.'),1600);}
  const E=F.evt;if(E&&!E.res&&EV.cur===E){E.Fs=(E.Fs||[]).filter(G=>G!==F&&G.evt===E);if(!E.Fs.length){E.st='wait';E.F=null;}else E.F=E.Fs[0];}F.evt=null;if(F.mis0){F.mis=F.mis0;F.mis0=null;}F.klax=0;
  const stopEng=J=>{if(J.eng&&ac){const e=J.eng;e.pg.gain.setTargetAtTime(0,ac.currentTime,.8);setTimeout(()=>{try{e.o.nodes.forEach(n=>n.stop());}catch(x){}},4000);}J.eng=null;};
  if(F.engStop){F.engStop();F.engStop=null;}F.jets.forEach(stopEng);F.noSvc=true;F.req=null;
  for(const J of F.order){if(J.lcZ&&J.lcSlot>=0){if(J.lcZ.occ)lcFree(J);const C=J.lcZ.crew&&J.lcZ.crew[J.lcSlot>>1];if(C&&C.busy===J){C.busy=null;C.P.forEach(P=>{P.path=null;P.mode='idle';P.g.position.set(P.home[0],P.g.position.y,P.home[1]);P.g.rotation.y=P.hry;P.back=true;});}}}
  if(F.st==='prep'||F.st==='scr'){F.st='park';F.t=0;F.closed=0;F.reposed=0;F.jets.forEach(J=>{J.pilotIn=false;J.engT=null;ladder(J,true);});return;}
  F.st='cxl';F.t=0;F.order.forEach(J=>{const sp=J.sp||J.home;let D=null;try{D=sp.dep(depOpts(F,J.k));}catch(e){}const w=D?D.w:[[J.g.position.x,J.g.position.z]],P=J.m.path,p=J.g.position;
    let i=0;if(P&&P.ws)for(let k=0;k<w.length&&k<P.ws.length;k++)if(P.ws[k]<=J.s)i=k;const stop=sp.sh||sp.ai!=null?Math.min(2,w.length-1):1,rev=[[p.x,p.z,0,5]];
    for(let k=i;k>=stop;k--){const q=w[k];if(Math.hypot(q[0]-rev[rev.length-1][0],q[1]-rev[rev.length-1][1])>1)rev.push([q[0],q[1],0,k<=stop+1?3:8]);}
    if(rev.length<2)rev.push([p.x+Math.sin(J.g.rotation.y)*.5,p.z+Math.cos(J.g.rotation.y)*.5,0,1]);
    J.cxTow=sp.tow||{c:[w[0][0],w[0][1]],hd:w.length>1?Math.atan2(w[1][0]-w[0][0],w[1][1]-w[0][1]):J.g.rotation.y};
    J.cxNoTow=J.s<3;J.m.path=tTable(mkPath(rev));J.m.o={};J.s=0;J.v=Math.min(J.v,2);J.gates=null;J.waitG=null;J.done=false;J.act=true;J.goCall=true;});}
function chgList(F){return ['CAP','ESC','STRIKE','BOMB','RECON','AAR','MAR','ACM'].filter(k=>k!==F.mis&&misOK(k,F.ac)&&(k!=='STRIKE'||F.tgt||(F.op&&F.op.tgt)));}
function chgMis(F,k){if(!(F.st==='msn'||(F.st==='dep'&&F.order.every(J=>J.kin))))return;if(!chgList(F).includes(k))return;
  if(k==='STRIKE')F.tgt=F.tgt||F.op.tgt;if(F.alert&&!F.mis0)F.mis0=F.mis;if(F.evt&&F.evt.res)F.evt=null;
  const old=F.mis;F.mis=k;F.onSta=false;F.vid=false;F.staT=0;F.rcI=null;F.rcN=0;F.rcDone=false;F.aDone=false;F.aT=0;F.aK=-1;F.mr=0;F.acm=null;F.wcall=false;F.wantRTB=false;F.commit=null;F.escB=null;F.escCall=false;F.ingr=0;
  F.order.forEach(J=>{if(J.kin){J.tgt=null;J.runCall=false;J.relLap=-1;msnNav(F,J);}});ordUpd=1;
  radio('합참의장(나)',`${F.name}, 임무 변경 — ${MIS[old].s} 끝, ${MIS[k].n}(으)로 전환하라.`);setTimeout(()=>radio(`${F.cs}1`,`임무 변경 수신. ${MIS[k].s} 전환한다.`),1600);}
// 공역 대기(홀딩): 직접 관제 중 귀환 편대를 기지 서북서 8km 대기 공역에서 선회시킴 — 해제하면 이니셜 진입 요청
function holdToggle(F){if(!F||F.st!=='rtb')return;const L=F.order[0];ordUpd=1;
  if(!F.hold){F.hold=true;F.appr=false;F.req=null;const n=FLIGHTS.filter(G=>G.hold).length-1;F.hAlt=1500+n*300+(F.bomber?600:0);L.nav='circ';L.C={x:-8000,z:RWZ2-3500,r:2600,dir:1,alt:F.hAlt,amp:0,ph:0,v:F.bomber?165:185};
    radio('관제탑',`${F.cs} 편대, 기지 서북서 대기 공역에서 홀딩. 고도 ${Math.round(F.hAlt*3.281/100)*100}피트 유지, 다음 지시 대기.`);setTimeout(()=>radio(`${F.cs}1`,'홀딩 지시 수신, 대기 공역 선회.'),1500);}
  else{F.hold=false;F.L0hold=false;L.nav='pat';L.W=rtbW(F);radio('관제탑',`${F.cs} 편대, 홀딩 해제. 서쪽 이니셜 포인트로 진입하라.`);}}

/* ---- 지도 이름표: 움직이는 항공기 (예: 이글 편대 1호기) · 격납고 정비 상태 · 피탄 복구 현장 */
function liveLabels(){const out=[];
  for(const a of ACT){const F=a.F,J=a.J;if(!F)continue;out.push({n:`✈ ${F.name} ${(J.k??0)+1}호기${a.alt>30?` · ${Math.round(a.alt*3.281/100)*100}ft`:''}`,x:a.x,z:a.z,c:'ac'});}
  const jets=[...UNITS.map(U=>[U.J,U.label]),...ALERTF.flatMap(F=>F.jets.map(J=>[J,`알러트 ${J.cs}`]))];
  for(const [J,nm] of jets){if(!J||J.act)continue;const F=J.F,s=J.svc?SVC_PH[J.svc.ph]:F&&F.st==='prep'?`출격 준비 — ${PREP_TXT(F)}`:F&&F.st==='scr'?`🚨 비상출격 — ${PREP_TXT(F)}`:F&&F.st==='park'&&F.alert?null:null;if(!s)continue;const p=J.g.position;out.push({n:`${nm} · ${s}`,x:p.x,z:p.z,c:'sv'});}
  for(const D of DMG)out.push({n:DMG_TXT[D.st]||'피탄',x:D.x,z:D.z,c:'dm'});
  return out;}
function warTick(dt){if(!WAR.on||!st.started)return;dt=Math.min(dt,.1);if(st.playing){WAR.t+=dt;EV.next=1e9;
    if(!WAR.raid){WAR.raidT-=dt*WAR.mMul;if(WAR.raidT<=0){WAR.raidT=260+Math.random()*260;raidStart();}}
    if(!EV.cur){WAR.airT-=dt*WAR.aMul;if(WAR.airT<=0){WAR.airT=330+Math.random()*300;if(evAlertF({ag:1})&&(Math.random()<.45||!(ALERTF.some(F=>F.st==='park'&&F.role!=='AG')||FLIGHTS.some(F=>F.mis==='CAP'&&F.st==='msn'))))evStart(true);   // 전시에도 공대지 · 공대함 돌발상황(적 함대 · 이동식 발사대 등)이 섞여 나옴
      else if(ALERTF.some(F=>F.st==='park')||FLIGHTS.some(F=>F.mis==='CAP'&&F.st==='msn'))airRaidStart();else WAR.airT=60;}}
    opTick(dt);raidTick(dt);interceptTick(dt);mslTick(dt);emitTick(dt);}
  poolTick(SMK,dt,false);poolTick(FIR,dt,true);burstTick(dt);warHud();
  if(WAR.shake>0){WAR.shake=Math.max(0,WAR.shake-dt*.8);const s=WAR.shake*.25;camera.position.x+=(Math.random()-.5)*s;camera.position.y+=(Math.random()-.5)*s;camera.position.z+=(Math.random()-.5)*s;}}

/* ---------- 매 프레임 운항 갱신 ---------- */
function updTraffic(dt){let near=1e9;const N=d=>{if(d<near)near=d;};dtG=dt;SIMT+=dt;heliTick(dt);bayTick(dt);buildAct();gndDeconf();for(const a of ACT)recHist(a);
  for(const a of ACT){const J=a.J;J.trT=(J.trT||0)+dt;if(J.trT>(a.alt>3?3:1.2)){J.trT=0;(J.trail=J.trail||[]).push([a.x,a.z]);if(J.trail.length>7)J.trail.shift();}}
  bombTick(dt);svcTick(dt);dvTick(dt);dmgTick(dt);
  if(CTRL.crash){fxTick();return near;}
  for(const F of FLIGHTS)for(const J of F.jets)if(J.tow)towTick(J,dt);
  for(const F of FLIGHTS.slice()){F.t+=dt;tStopTick(F,dt);
    if(F.st==='scr'||F.st==='prep'){prepTick(F,dt);continue;}
    if(F.st==='park'){if(F.jets.some(J=>J.tow)){F.t=0;continue;}if(F.t>4&&!F.closed){F.closed=1;if(F.noSvc)F.jets.forEach(J=>spClose(J.home));if(F.onPark)F.onPark(F);}   // 문은 급유 · 재무장이 끝나야 닫힘
      if(F.t>14&&!F.reposed){F.reposed=1;F.jets.forEach(J=>{parkPose(J,J.home);ladder(J,true);if(!F.noSvc)svcStart(J);});F.noSvc=false;(F.tmpP||[]).forEach(rmPerson);F.tmpP=[];if(!F.alert)dissolve(F);}continue;}
    if(F.st==='cxl'){let all=true;   // 출격 취소: 지나온 유도로를 거꾸로 되짚어 입구까지 → 토잉카가 원래 자리로 밀어 넣음
      for(const J of F.order){if(J.tow){all=false;continue;}if(J.done)continue;all=false;N(stepJet(J,dt));const P=J.m.path,L=P[P.length-1][4];
        if(J.s>=L-.3){J.done=true;J.act=false;const tw=J.cxTow,p=J.g.position;if(J.cxNoTow||!tw)parkPose(J,J.home);else towStart(J,[p.x,p.z],tw.c,tw.hd,{fwd:tw.fwd,turn:!tw.fwd&&Math.cos(J.g.rotation.y-tw.hd)<0});}}
      if(all){F.st='park';F.t=0;F.closed=0;F.reposed=0;F.goCmd=false;F.lcGo=false;F.ms='';radio('지상 통제',`${F.cs} 편대 출격 취소 — 주기 위치 복귀 완료.`);}continue;}
    if(F.st==='dep'){if(!CTRL.manual)autoDep(F);
      for(const J of F.order){if(J.kin){N(airStep(J,dt));continue;}if(J.tow)continue;if(F.t<J.t0){N(poseAt(J.m,0,dt,0));continue;}N(stepJet(J,dt));stuckTick(J,dt);
        if(spDoor(J.sp)&&!J.doorShut&&J.s>J.sDoor)J.doorShut=true;   // 문은 출격 뒤에도 열어 둔다 — 귀환해 주기한 뒤 닫음if(!J.air&&J.s>=J.sAir){J.air=true;CTRL.ops++;}
        lcTick(F,J);if(J.waitG&&J.waitG!==J.lastReq){J.lastReq=J.waitG;reqAtGate(F,J);}
        if(J.s>=J.sKin){kinInit(J);msnNav(F,J);if(J.k===0)radio(`${F.cs}1`,`출발 관제 전환. ${MIS[F.mis].s} 공역으로 이동.`);}}
      if(F.tmpP&&F.tmpP.length&&F.t>32&&F.order.every(J=>J.doorShut||!spDoor(J.sp))){F.tmpP.forEach(rmPerson);F.tmpP=[];}
      if(F.engStop&&F.order.every(J=>J.air||J.kin)){F.engStop();F.engStop=null;}
      msnTick(F,dt);if(F.order.every(J=>J.kin)){F.st='msn';F.mt=0;}continue;}
    if(F.st==='msn'){F.mt+=dt;for(const J of F.order)if(!J.hid)N(airStep(J,dt));msnTick(F,dt);const B=MIS[F.mis].bingo;
      if(!F.joker&&F.mt>B-240){F.joker=true;radio(`${F.cs}1`,'조커 연료. 약 4분 후 빙고.');}if(F.mt>B)orderRTB(F,true);continue;}
    if(F.st==='rtb'){const L0=F.order[0],RW=L0.W;let bk=1;   // 귀환 비행은 시간을 빠르게: 서쪽 진입 지점까지 최대 6배, 돌아 들어오는 선회 구간 최대 3배, 이니셜 2.5km 앞부터 정상 속도
      if(L0.nav==='pat'&&RW&&L0.K){const q=RW.p[Math.min(RW.i,RW.p.length-1)],d=Math.hypot(L0.K.x-q[0],L0.K.z-q[1]);bk=RW.i===0?Math.max(1,Math.min(2.5,(d-1500)/1600)):Math.max(1,Math.min(2,(d-2500)/1500));}if(F.hold)bk=1;F.bk=bk;   // 예전엔 최대 6배로 빨리 감아 레이더 밖으로 순식간에 사라져 보였음
      for(const J of F.order)N(airStep(J,dt*bk));rtbTick(F,dt);continue;}
    if(F.st==='ret'){let done=true;const rj=F.order.filter(J=>!J.done),far=J=>!J.landed&&J.R&&(J.R.ovh?J.s<J.m.path.ws[J.R.iB]-4500:J.s<J.m.path.ws[J.R.iBase]-2500),rb=rj.length&&rj.every(far)?(rj[0].R.ovh?2:3.5):rj.every(J=>J.landed&&J.v<16)?2.2:1;   // 오버헤드는 이니셜 4.5km 앞부터 실제 속도   // 편대 전체를 같은 배율로(간격 유지): 기지 진입 전 3.5배, 착륙 후 택싱 2.2배
      for(const J of F.order){if(J.done)continue;done=false;const P=J.m.path,L=P[P.length-1][4],R=J.R,sTd=P.ws[R.td];
        if(!J.landed){if(!J.brk&&J.s>=P.ws[R.iB]){J.brk=true;if(J.k===0&&R.ovh)radio(J.cs,'브레이크.');}
          if(!J.baseCall&&J.s>=P.ws[R.iBase]){J.baseCall=true;radio(J.cs,`${R.ovh?'기어 다운, 베이스.':'최종접근 5마일, 기어 다운.'}${CTRL.manual&&!J.landClr?' 착륙 허가 요청.':''}`);}
          if(!J.landClr&&!CTRL.manual&&J.s>=P.ws[R.iBase]&&rwyClearLand(J))clrLand(F,true);
          if(!J.landClr&&J.s>=sTd-900){goAround(J);continue;}
          if(J.s>=sTd){J.landed=true;CTRL.ops++;if(spDoor(J.sp)&&!J.opened){J.opened=true;spOpen(J.sp);}}}
        if(J.tow)continue;N(stepJet(J,dt*rb));if(J.landed)stuckTick(J,dt);if(J.waitG&&J.waitG!==J.lastReq){J.lastReq=J.waitG;reqAtGate(F,J);}if(J.landed&&!CTRL.manual&&(J.waitG==='crossL'||J.waitG==='crossR'||J.waitG==='crossB')&&!F.clr[J.waitG])clrCrossX(F,J.waitG,true);if(J.landed){if(!J.lcEnt&&J.R&&J.R.iEnt!=null&&J.s>=J.m.path.ws[J.R.iEnt]-3)lcReslot(F,J);lcTick(F,J);}
        if(J.s>=L-.3){J.done=true;J.act=false;J.m.ab.forEach(c=>c.visible=false);if(J.sp.tow){const p=J.g.position,tw=J.sp.tow,turn=!tw.fwd&&Math.cos(J.g.rotation.y-tw.hd)<0;towStart(J,[p.x,p.z],tw.c,tw.hd,{fwd:tw.fwd,turn});radio('지상 통제',`${J.cs} 입구 정지. 토잉카 투입, ${tw.fwd?'격납고 안으로 견인':'돌려서 꼬리부터 후진 주기'}.`);}}}
      if(done){F.st='park';F.t=0;F.evt=null;if(F.mis0){F.mis=F.mis0;F.mis0=null;}F.onSta=false;F.vid=false;F.rcI=null;F.rcN=0;F.rcDone=false;F.aDone=false;F.mr=0;F.closed=F.reposed=0;F.req=null;F.ms='';F.appr=false;F.holdCall=false;F.joker=false;F.wcall=false;F.acm=null;radio('관제탑',`${F.cs} 편대 주기 완료. 수고했다.`);}}}
  for(const F of FLIGHTS)for(const J of F.jets)eqTick(J,dt);landSpotTick();
  checkConflicts();
  return near;}
// ---- 근접 · 침범 경고와 충돌 판정
function checkConflicts(){const W=[];
  for(let i=0;i<ACT.length;i++)for(let j=i+1;j<ACT.length;j++){const a=ACT[i],b=ACT[j],same=a.F&&a.F===b.F;if(a.J.tow||b.J.tow)continue;
    const dx=a.x-b.x,dz=a.z-b.z,dy=a.alt-b.alt,dh=Math.hypot(dx,dz),d=Math.hypot(dh,dy);
    if(a.alt<3&&b.alt<3){if(d<(same?9:13))return crash(a,b);if(!same&&d<45&&(a.v>10||b.v>10)){W.push(`지상 근접: ${a.cs} ↔ ${b.cs} ${d|0}m`);a.w=b.w=1;}}
    else{if(d<(same?5:30))return crash(a,b);if(!same&&a.alt>30&&b.alt>30&&dh<800&&Math.abs(dy)<150){W.push(`공중 근접: ${a.cs} ↔ ${b.cs} ${dh|0}m`);a.w=b.w=1;}}}
  for(const a of ACT){const J=a.J;if(!J.R||J.landed||J.kin||!J.m||J.s<J.m.path.ws[J.R.iF]-60)continue;
    const z=J.rwz||RWZ2;for(const b of ACT){if(b===a||!onRwy(b,z)||(b.F===a.F&&b.J.landed))continue;W.push(`활주로 ${RWN(z)} 침범! ${b.cs} — ${a.cs} 최종접근`);a.w=b.w=1;}}
  for(const a of ACT){if(!a.F||!a.F.alert||a.alt>3||a.v<20)continue;for(const b of ACT){if(b===a||b.F===a.F||!onRwy(b,RWZ))continue;W.push(`활주로 13L: 스크램블 ${a.cs} 이륙 중 — ${b.cs} 활주로 위`);a.w=b.w=1;}}
  CTRL.warn=[...new Set(W)];}
function fireFX(x,y,z){const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);const L=new THREE.PointLight(0xff7a2a,4,90,1.6);L.position.y=3;g.add(L);
  const fm=new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});fm.color.multiplyScalar(2.5);
  for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(1.2+Math.random(),4+Math.random()*3,10,1,true),fm);f.position.set((Math.random()-.5)*8,2,(Math.random()-.5)*8);g.add(f);}
  const sm=new THREE.MeshStandardMaterial({color:0x2a2a2a,transparent:true,opacity:.5,depthWrite:false,roughness:1});g.userData.smoke=[];
  for(let i=0;i<18;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(2.5,8,6),sm);q.userData.t=Math.random();g.add(q);g.userData.smoke.push(q);}return g;}
function fxTick(){const C=CTRL.crash;if(!C||!C.fx)return;const g=C.fx;g.children.forEach(c=>{if(c.isMesh&&c.geometry.type==='ConeGeometry')c.scale.set(1,.7+Math.random()*.6,1);});g.children[0].intensity=3+Math.random()*2;
  for(const q of g.userData.smoke){q.userData.t=(q.userData.t+dtG*.08)%1;const t=q.userData.t;q.position.set(Math.sin(t*9+q.id)*3+t*20,4+t*55,Math.cos(t*7+q.id)*3);q.scale.setScalar(1+t*5);}}
function crash(a,b){if(CTRL.crash)return;const x=(a.x+b.x)/2,z=(a.z+b.z)/2;CTRL.acc++;
  CTRL.crash={a:a.cs,b:b.cs,fx:fireFX(x,0,z)};
  for(const q of[a,b]){const g=q.J.g;q.J.crashed=true;if(q.alt>3){g.position.y=0;g.position.x+=(Math.random()-.5)*60;g.position.z+=(Math.random()-.5)*60;CTRL.crash.fx.position.set(g.position.x,0,g.position.z);}g.rotation.z+=.45;g.rotation.x+=.1;q.J.m.ab.forEach(c=>c.visible=false);}
  radio('관제탑',`사고 발생! ${a.cs} · ${b.cs}. 전 기 정지, 소방·구조대 출동!`);for(let k=0;k<4;k++)setTimeout(()=>tone(380,300,.8,'sawtooth',.15),k*900);
  $('crashTxt').textContent=`${a.cs} ↔ ${b.cs} · ${a.alt<3&&b.alt<3?'지상 충돌':'공중 충돌'}`;$('crashBox').hidden=false;}
function resolveCrash(){const C=CTRL.crash;if(!C)return;scene.remove(C.fx);
  for(const F of FLIGHTS.slice())if(F.jets.some(J=>J.crashed)){if(F.engStop){F.engStop();F.engStop=null;}F.jets.forEach(J=>{J.crashed=false;J.done=true;J.kin=false;parkPose(J,J.home);spClose(J.home);});
    (F.tmpP||[]).forEach(rmPerson);F.tmpP=[];if(F.alert){F.st='park';F.t=20;F.closed=1;F.reposed=1;F.req=null;if(F.onPark)F.onPark(F);}else dissolve(F);}
  CTRL.crash=null;CTRL.warn=[];$('crashBox').hidden=true;radio('관제탑','사고 수습 완료. 활주로 점검 끝, 운항 재개.');}
const bomRet=x=>(k,p0,zl)=>straightIn(p0,zl||RWZ2,'S',1388,bomTail(x));
const BOMBER_DEF=[['B52','b52',-820,'B-52H',-150,78],[null,'b52',-920,'B-52H',-150,78],[null,'b52',-1010,'B-52H',-150,78],[null,'b52',-1100,'B-52H',-150,78],["B1B","b1b",-730,"B-1B",-380,86],[null,"b1b",-655,"B-1B",-380,86],[null,"b1b",-580,"B-1B",-380,86],[null,"b1b",-505,"B-1B",-380,86],['B2','b2',-390,'B-2A',-320,80],[null,'b2',-260,'B-2A',-320,80]];
const BGS={};
function initBombers(){const n={};
  for(const [k,node,x,nm,lo,vlo] of BOMBER_DEF){const g=BGS[x];if(!g)continue;equip(g,node);const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:node};n[node]=(n[node]||0)+1;
    const inH=node==='b2',bh=inH?B2H.find(h=>h.x===x):null,no=`${nm} ${n[node]}호기`;
    addBay(J);J.home=inH?{dep:bomDep(x,lo,vlo,inH),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'S',1388,bomTail2(x)),arr:{side:'S',tail:bomTail2(x)},bk:k,bh,big:true,tow:{c:[x,BZ],hd:PI}}:{dep:bomDep(x,lo,vlo,inH),ret:bomRet(x),arr:{side:'S',tail:bomTail(x)},bk:k,bh,big:true,tow:{c:[x,BZ],hd:PI}};const U={no,type:node,side:'B',grp:'B',J,F:null,label:inH?`${no} (B-2 격납고)`:`${no} (폭격기 주기장)`};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,J.home);
    const it=AIRS.find(q=>q.g===g);if(it){it.J=J;it.off=()=>J.act||!g.visible;}}}
/* ---------- F/A-18E 슈퍼호넷 (미 해군) — 모델 파일에 없어 코드로 만든 기체 (기수 +z, 바닥 y=0, 길이 18.3m · 날개폭 13.6m) ----------
   단면을 이어 붙인 동체 · 사각 공기흡입구 · LEX · 사다리꼴 주날개 · 수평꼬리 · 바깥으로 기운 쌍수직꼬리 · 쌍발 노즐 · 날개 끝 AIM-9 · 날개 밑 연료탱크 · 접히는 랜딩기어
   도장: 해군 저시인성 회색 2톤 · 미 해군 성조 휘장(작게) · NAVY 글씨 · 꼬리 부호 */
function loftGeo(S,seg=20){const pos=[],idx=[],ring=seg;
  for(const [z,hw,hh,yc,n] of S)for(let i=0;i<ring;i++){const t=i/ring*PI*2,c=Math.cos(t),s=Math.sin(t),e=2/(n||2);pos.push(hw*Math.sign(c)*Math.pow(Math.abs(c),e),yc+hh*Math.sign(s)*Math.pow(Math.abs(s),e),z);}
  for(let k=0;k<S.length-1;k++)for(let i=0;i<ring;i++){const a=k*ring+i,b=k*ring+(i+1)%ring,c=a+ring,d=b+ring;idx.push(a,c,b,b,c,d);}
  for(const [k,fl] of[[0,1],[S.length-1,0]]){const cI=pos.length/3;pos.push(0,S[k][3],S[k][0]);for(let i=0;i<ring;i++){const a=k*ring+i,b=k*ring+(i+1)%ring;if(fl)idx.push(cI,a,b);else idx.push(cI,b,a);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;}
// 평면도 다각형(x,z) → 두께 t짜리 판 (y = y0 중심)
function plateGeo(P,t){const sh=new THREE.Shape();P.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});g.rotateX(-PI/2);g.translate(0,-t/2,0);g.computeVertexNormals();return g;}
let F18T=null;
function buildF18(){if(F18T)return F18T;const root=new THREE.Group();root.name='f18';
  const top=M(0x939ba1,.6,.22),bot=M(0xaab0b5,.6,.2),dk=M(0x2b2f33,.55,.5),noz=M(0x5a524b,.42,.8),gl=new THREE.MeshStandardMaterial({color:0x2a3a44,roughness:.05,metalness:.7,transparent:true,opacity:.7}),
    tire=M(0x111111,.9,0),strut=M(0xd4d7da,.35,.6),wht=M(0xe6e6e2,.5,.1),rad=M(0x8c9296,.55,.15),edge=M(0x7d848a,.6,.3),gold=M(0x8a6a28,.2,.9),seat=M(0x1c1f22,.8,.1),well=M(0xcfd2d4,.6,.2);
  paintMat(top,[1.15,1,.9]);paintMat(bot,[1.15,1,.8]);
  const add=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;};
  const plate=(P,t,mat,y,flip)=>{const Q=flip?P.map(([x,z])=>[-x,z]).reverse():P;return add(plateGeo(Q,t),mat,0,y,0);};
  // 동체: 아래로 살짝 처진 레이돔 → 각진 차인(옆 모서리)이 있는 앞동체 → 조종석 → 넓은 중앙동체 → 쌍발 엔진 뒷동체
  add(loftGeo([[9.32,.03,.03,1.96,2],[9.0,.17,.16,1.97,2],[8.4,.34,.31,1.99,2.1],[7.6,.49,.45,2.03,2.3],[6.6,.63,.57,2.08,2.7],[5.6,.74,.64,2.13,3.1],[4.6,.8,.7,2.18,3.3],
    [3.6,.88,.73,2.19,3.5],[2.6,1.02,.74,2.16,3.7],[1.4,1.24,.75,2.11,3.9],[0,1.4,.76,2.07,4],[-2,1.44,.74,2.05,4],[-4.2,1.38,.68,2.01,3.8],[-6.2,1.26,.6,1.98,3.4],[-7.8,1.12,.53,1.96,3],[-8.45,1.06,.5,1.95,2.8]],28),top);
  add(loftGeo([[9.36,.04,.04,1.96,2],[9.05,.15,.14,1.965,2]]),rad);
  // 차인(앞동체 옆 날카로운 모서리) — 기수에서 LEX로 이어짐
  for(const s of[1,-1])plate([[.05,8.6],[.66,6.4],[.84,4.6],[1.0,3.2],[.9,3.2],[.72,4.6],[.55,6.4],[.0,8.6]],.05,top,2.0,s<0);
  // 캐노피(물방울형) · 앞유리 틀 · 뒤 틀 · 사출좌석 머리받이 · 계기판 덮개 · 등줄기
  {const c=new THREE.Mesh(new THREE.SphereGeometry(1,28,14,0,PI*2,0,PI/2),gl);c.scale.set(.58,.56,2.65);c.position.set(0,2.8,3.45);root.add(c);   // F형 복좌기: 앞 · 뒤 조종석을 덮는 긴 캐노피
   const fr=(z,w,h)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,20,PI),edge);t.scale.set(w,h,1);t.position.set(0,2.8,z);root.add(t);};fr(5.35,.42,.33);fr(3.3,.57,.55);fr(1.3,.5,.45);
   box(.08,.07,4.4,edge,0,3.35,3.3,root);for(const sz of[4.15,2.35])box(.5,.62,.4,seat,0,3.0,sz,root);box(.5,.2,.35,dk,0,2.95,3.0,root);   // 앞 · 뒤 사출좌석 + 뒷좌석 계기판box(.62,.16,.5,dk,0,2.98,5.1,root);box(.05,.2,.35,gold,0,3.12,5.32,root);   // HUD 유리판
   add(loftGeo([[1.1,.5,.42,2.76,2.2],[-.6,.44,.3,2.7,2.2],[-3.8,.3,.2,2.58,2]]),top);}
  // LEX: 조종석 옆부터 주날개 앞전까지 크게 굽은 판 + 위 펜스(작은 세로판)
  for(const s of[1,-1]){plate([[.7,6.0],[.95,5.2],[1.25,4.2],[1.55,3.0],[1.8,1.8],[1.95,.9],[1.95,.2],[1.0,.2],[.75,3.0]],.12,top,2.36,s<0);box(.04,.28,.9,top,s*1.45,2.55,1.0,root);}
  // 공기흡입구(사다리꼴 캐럿형): 동체 옆으로 붙은 각진 덕트 + 앞쪽으로 기운 입구 · 안쪽 검은 덕트 · 경계층 분리판
  for(const s of[1,-1]){add(loftGeo([[2.6,.34,.5,1.62,6],[1.6,.42,.52,1.6,6],[0,.42,.5,1.63,5],[-2.2,.32,.42,1.72,4]],16),bot,s*1.32,0,0);
    const ip=new THREE.Mesh(new THREE.PlaneGeometry(.62,.9),dk);ip.position.set(s*1.32,1.62,2.62);ip.rotation.set(-.25,0,s*.12);root.add(ip);
    box(.04,.86,.7,edge,s*.93,1.7,2.3,root);}
  // 주날개: 앞전 개(dog)이빨(바깥 앞전 플랩이 살짝 앞으로 튀어나옴) · 날개 접힘선 · 앞전 플랩 · 뒷전 플랩 · 에일러론
  for(const s of[1,-1]){plate([[1.6,1.2],[4.3,-.55],[4.3,-.4],[6.45,-1.82],[6.45,-3.32],[4.3,-3.58],[1.6,-3.75]],.17,top,2.02,s<0);
    plate([[1.9,.98],[4.25,-.55],[4.25,-.78],[1.9,.72]],.18,edge,2.03,s<0);plate([[4.36,-.42],[6.4,-1.8],[6.4,-2.0],[4.36,-.64]],.18,edge,2.03,s<0);   // 앞전 플랩
    plate([[1.7,-3.2],[4.25,-3.08],[4.25,-3.6],[1.7,-3.73]],.18,edge,2.03,s<0);plate([[4.35,-3.05],[6.4,-2.92],[6.4,-3.3],[4.35,-3.56]],.18,edge,2.03,s<0);   // 플랩 · 에일러론
    plate([[4.55,-.6],[4.62,-.6],[4.62,-3.55],[4.55,-3.55]],.19,dk,2.03,s<0);   // 날개 접힘선
    // 날개 끝 AIM-9X 레일 + 미사일
    box(.08,.12,2.0,edge,s*6.5,2.02,-2.4,root);const m=cyl(.065,.065,2.9,wht,10);m.rotation.x=PI/2;m.position.set(s*6.62,1.98,-2.2);root.add(m);const sk=cyl(.0,.065,.32,M(0x9aa6b0,.2,.6),10);sk.rotation.x=PI/2;sk.position.set(s*6.62,1.98,-.6);root.add(sk);
    for(const a of[0,PI/2]){const fn=box(.34,.02,.22,wht,s*6.62,1.98,-3.5,root);fn.rotation.z=a;}
    // 파일런 3개: 안쪽 480갤런 탱크 · 가운데 · 바깥 AIM-120
    for(const [px,kind] of[[2.6,'tank'],[3.85,'amr'],[5.1,'amr']]){box(.12,.34,1.7,bot,s*px,1.8,-1.5,root);
      if(kind==='tank'){const tk=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),bot);tk.scale.set(.37,.37,2.5);tk.position.set(s*px,1.36,-1.4);root.add(tk);for(const a of[0,PI/2])box(.02,.6,.4,bot,s*px,1.36,-3.6,root).rotation.z=a+PI/4;}
      else{const a=cyl(.09,.09,3.65,wht,10);a.rotation.x=PI/2;a.position.set(s*px,1.5,-1.4);root.add(a);const n=new THREE.Mesh(new THREE.ConeGeometry(.09,.35,10),wht);n.rotation.x=PI/2;n.position.set(s*px,1.5,.5);root.add(n);
        for(const r of[0,PI/2]){box(.4,.015,.28,wht,s*px,1.5,-.2,root).rotation.z=r+PI/4;box(.5,.015,.3,wht,s*px,1.5,-3.1,root).rotation.z=r+PI/4;}}}
    // 수평꼬리(전동식 스태빌레이터)
    plate([[1.25,-5.8],[3.65,-7.35],[3.65,-8.25],[2.4,-8.5],[1.25,-8.9]],.12,top,1.98,s<0);
    // 수직꼬리: 바깥으로 20° 기운 판 + 방향타 · 끝 항법등 자리 · 뿌리 페어링
    const V=new THREE.Group();V.position.set(s*1.02,2.5,0);V.rotation.z=-s*.35;root.add(V);
    const vg=plateGeo([[0,-3.7],[0,-7.7],[3.05,-8.45],[3.05,-7.0]],.13);vg.rotateZ(PI/2);V.add(new THREE.Mesh(vg,top));
    const rg=plateGeo([[.25,-7.1],[.25,-7.7],[1.9,-8.1],[1.9,-7.55]],.14);rg.rotateZ(PI/2);V.add(new THREE.Mesh(rg,edge));
    const cap=box(.15,.12,.9,dk,0,3.07,-7.85,V);
    // 엔진 노즐: 바깥 링 + 꽃잎(페탈) 12장 + 안쪽 애프터버너 링
    const nz=cyl(.52,.47,1.15,noz,20);nz.rotation.x=PI/2;nz.position.set(s*.62,1.94,-8.85);root.add(nz);
    for(let i=0;i<12;i++){const a=i/12*PI*2,p=box(.2,.03,.5,noz,s*.62+Math.cos(a)*.47,1.94+Math.sin(a)*.47,-9.55,root);p.rotation.z=a+PI/2;p.rotation.x=0;}
    const ni=new THREE.Mesh(new THREE.CircleGeometry(.42,18),dk);ni.position.set(s*.62,1.94,-9.42);ni.rotation.y=PI;root.add(ni);const ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.04,6,18),M(0x6b5a48,.4,.8));ring.position.set(s*.62,1.94,-9.38);root.add(ring);}
  // 표적 포드(ATFLIR, 왼쪽 흡입구 밑) · 공중급유 프로브(오른쪽 기수 위, 접힘 문) · 테일후크 · 안테나 · 등 조명
  {const p=cyl(.17,.17,2.1,bot,14);p.rotation.x=PI/2;p.position.set(1.32,.98,.2);root.add(p);const d=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),gold);d.position.set(1.32,.98,1.25);root.add(d);box(.1,.2,.8,bot,1.32,1.15,.2,root);
   const pr=cyl(.05,.05,1.5,strut,8);pr.rotation.x=PI/2;pr.position.set(-.58,2.62,6.55);root.add(pr);box(.1,.1,1.6,top,-.58,2.55,6.4,root);
   const hk=box(.08,.08,1.9,dk,0,1.42,-7.4,root);hk.rotation.x=.12;box(.14,.1,.25,M(0xd8b11e,.5,.3),0,1.32,-8.3,root);
   box(.05,.3,.25,dk,0,2.98,-1.5,root);box(.05,.22,.2,dk,0,1.3,1.0,root);for(const z of[-4.5,-6])box(.3,.02,.06,M(0xa8d8a0,.4,.1),0,2.53,z,root);}
  // 랜딩기어(이륙하면 숨김): 앞바퀴 쌍 + 사출 런치바 · 바퀴 문 / 주바퀴(트레일링 암) + 사선 지지대 + 바퀴 문 · 기어 수납부
  const gear=[];const gm=m=>{gear.push(m);return m;};
  gm(box(.13,1.2,.13,strut,0,.85,6.2,root));gm(box(.2,.2,.3,strut,0,.45,6.22,root));for(const x of[-.18,.18]){const w=cyl(.3,.3,.17,tire,14);w.rotation.z=PI/2;w.position.set(x,.3,6.25);root.add(gm(w));}
  {const lb=box(.06,.06,.9,strut,0,.55,6.7,root);lb.rotation.x=.5;gm(lb);for(const s of[1,-1])gm(box(.03,.55,1.1,bot,s*.3,1.2,6.2,root));gm(box(.55,.05,1.2,well,0,1.35,6.2,root));}
  for(const s of[1,-1]){gm(box(.15,1.1,.15,strut,s*1.58,.95,-.75,root));const br=box(.08,.08,1.2,strut,s*1.58,1.05,-.3,root);br.rotation.x=-.6;gm(br);
    gm(box(.04,.9,1.5,bot,s*1.98,1.1,-.6,root));gm(box(.7,.05,1.4,well,s*1.45,1.28,-.7,root));
    const w=cyl(.43,.43,.32,tire,18);w.rotation.z=PI/2;w.position.set(s*1.62,.43,-1.0);root.add(gm(w));const hb=cyl(.2,.2,.34,strut,12);hb.rotation.z=PI/2;hb.position.set(s*1.62,.43,-1.0);root.add(gm(hb));}
  // 휘장 · 글씨: 미 해군 저시인성 성조 휘장(작게) — 동체 옆 · 왼쪽 날개 위 · 오른쪽 날개 밑
  const ins=insTex('uslow'),txt=(w,h,f)=>new THREE.MeshStandardMaterial({map:canvasTex(w,h,f),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,roughness:.6});
  const navy=txt(512,128,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.font='bold 96px sans-serif';q.textAlign='center';q.fillText('NAVY',w/2,100);});
  const tail=txt(256,256,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.textAlign='center';q.font='bold 110px sans-serif';q.fillText('NK',w/2,118);q.font='bold 64px sans-serif';q.fillText('VFA-154',w/2,206);});
  const bno=txt(256,96,(q,w,h)=>{q.clearRect(0,0,w,h);q.fillStyle='rgba(58,62,66,.9)';q.font='bold 70px sans-serif';q.textAlign='center';q.fillText('201',w/2,76);});
  const dec=(mat,w,h,x,y,z,ry,rx=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');m.userData.ins=1;root.add(m);return m;};
  for(const s of[1,-1]){dec(ins,1.2,.52,s*1.46,2.05,-3.4,s*PI/2);dec(navy,1.5,.38,s*1.31,2.1,-6.0,s*PI/2);dec(bno,.7,.26,s*.83,2.25,6.4,s*PI/2);}
  dec(ins,1.5,.65,4.0,2.115,-2.2,0,-PI/2).rotation.z=PI;dec(ins,1.5,.65,-4.0,1.925,-2.2,0,PI/2);
  for(const s of[1,-1]){const V=root.children.find(c=>c.isGroup&&Math.sign(c.position.x)===s);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5),tail);m.position.set(.075*s,1.6,-6.9);m.rotation.y=s*PI/2;m.userData.ins=1;V.add(m);}
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});root.userData.gearIdx=gear.map(m=>root.children.indexOf(m));
  return F18T=root;}
// 복제한 기체에서 바퀴 · 다리를 찾아 이륙 뒤 숨김(eqTick의 gearM)
function f18Gear(g){const a=g.children[0];g.userData.gearM=F18T.userData.gearIdx.map(i=>a.children[i]).filter(Boolean);}
// 출격 자원: 엄체호(F-15K만) · 서쪽 주기장(F-16) · 동쪽 차양(F-35) · 중앙 차양(F-22) · 폭격기 대대
function initUnits(lod,F){const fab=[[.62,1.9,-9.4],[-.62,1.9,-9.4]],f22ab=[[.55,1.55,-8.6],[-.55,1.55,-8.6]],f35ab=[[0,1.5,-7.3]],f16ab=[[0,1.92,-6.0]];
  const f18ab=[[.62,1.94,-9.45],[-.62,1.94,-9.45]];
  const mk=ty=>ty==='f18'?(J=>{f18Gear(J.g);return J;})(mkJet(buildF18(),null,[],f18ab,'f18')):ty==='f15e'?mkJet(lod,null,[],fab,'f15e'):ty==='f22'?mkJet(F('f22'),F('f22_dc'),[],f22ab,'f22'):ty==='f35'?mkJet(F('f35'),F('f35_dc'),[],f35ab,'f35'):mkJet(F('f16'),null,[],f16ab,'f16');
  const add=(no,ty,side,grp,home,label)=>{const J=mk(ty);J.home=home;J.type=ty;if(ty==='f16')f16Tanks(J.g);else if(ty!=='f18')setLoadout(J.g,ty,ty==='f15e'?'TR':'NONE');if(ty==='f35')insPut(J.g.children[0],'f35',grp==='AE'?'uslow':'roklow');regFlightJet(J,ty);const U={no,type:ty,side,grp,J,F:null,label};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,home);};
  for(const S of HAS)add(S.no+'호','f15e','H',S.loop==='W'?'H1':'H2',{sh:S,dep:hasDep(S),arr:{ex:400,tail:hasTail(S)},tow:{c:[S.x,S.z],hd:S.hd}},`${S.no}호 엄체호`);
  for(const S of WHAS)add(S.no+'호','f15e','H','H3',{sh:S,dep:whDep(S),arr:{ex:400,tail:whTail(S)},tow:{c:[S.x,S.z],hd:0}},`${S.no}호 엄체호 (서쪽)`);
  const ap=(L,grp,nm)=>L.forEach(([x,ty],i)=>{if(ty!=='f15e'&&ty!=='f18'&&!F(ty))return;add(`${{AW:'서',AE:'동',AC:'랩'}[grp]}${i+1}`,ty,'A',grp,{x,dep:apDep(x,grp==="AW"?108:100),arr:{ex:1388,tail:grp==="AW"?apTail(x,20):grp==="AC"?apTail(x,14.6,100):aeTail(x)}},`${nm} ${i+1}번`);});
  ap(APRON_W,'AW','서쪽 주기장');ap(APRON_E,'AE','동쪽 F-35 차양');ap(APRON_C,'AC','F-22 랩터 차양');
  if(F('f16'))TWINS.forEach(T=>T.bays.forEach(b=>add(b.no,'f16','A','HS',{bh:b.H,dep:b.dep,arr:{side:'S',lcS:true,tail:b.tail},tow:{c:[b.wx,b.wz],hd:T.th}},`쌍둥이 격납고 ${b.no} (단지 ${+b.no.slice(1)>14?2:1})`)));
  if(F('f35'))FDOME.forEach(S=>add('F'+S.no.padStart(2,'0'),'f35','H','HF',{sh:S,dep:S.dep,arr:{side:'S',lcS:true,tail:S.tail},tow:{c:[S.x,S.z],hd:S.hd}},`F-35 엄체호 ${S.no}호 (단지 ${+S.no>8?2:1})`));MKJ=mk;}
let MKJ=null;
// 렉 줄이기: 문 닫힌 엄체호 · 격납고 안에 서 있는 기체는 밖(45m 넘게 떨어진 곳)에서 안 보이므로 그리지 않음
// 렉 줄이기 2: 멀리 있는 작은 물체(가로등 · 표지판 · 작은 장비 등)는 화면에 몇 점밖에 안 되므로 그리지 않음 (지도 볼 때는 모두 그림) — 연기 · 불꽃 입자 묶음(InstancedMesh)처럼 여러 곳에 흩어져 그려지는 물체는 빼야 함(예전엔 이것까지 숨겨 미사일 연기 · 폭발이 안 보였음)
let DC=null,dcT0=0;
function distCull(){const cp=camera.position;
  if(!DC){if(!dcT0){dcT0=performance.now();return;}if(performance.now()-dcT0<6000)return;
    const ex=new Set([sky,stars]);UNITS.forEach(U=>U.J&&ex.add(U.J.g));PPL.forEach(P=>ex.add(P.g));VEH.forEach(v=>{ex.add(v.g);(v.trailers||[]).forEach(t=>ex.add(t.g));});
    DC=[];const s=new THREE.Sphere();for(const top of scene.children){if(ex.has(top)||!top.visible)continue;top.updateMatrixWorld(true);const ms=[];
      top.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||!m.frustumCulled||!m.visible||!m.geometry)return;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();s.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);if(s.radius<25)ms.push({m,x:s.center.x,y:s.center.y,z:s.center.z,r:Math.max(.05,s.radius),h:0});});
      if(ms.length)DC.push({top,p:top.position.clone(),ms});}}
  for(let i=DC.length-1;i>=0;i--){const e=DC[i];if(e.top.parent!==scene||e.top.position.distanceToSquared(e.p)>.25){e.ms.forEach(q=>{if(q.h){q.m.visible=true;q.h=0;}});DC.splice(i,1);continue;}
    for(const q of e.ms){const d=Math.hypot(q.x-cp.x,q.y-cp.y,q.z-cp.z),hide=!mapOpen&&d>220&&d>q.r*600;if(hide&&!q.h){if(!q.m.visible)continue;q.m.visible=false;q.h=1;}else if(!hide&&q.h){q.m.visible=true;q.h=0;}}}}
let pcT=0,pcMap=false;function parkCull(now){if(mapOpen!==pcMap){pcMap=mapOpen;pcT=0;}if(now-pcT<400)return;pcT=now;const cp=camera.position;distCull();
  for(const U of UNITS){const J=U.J,h=J.home;if(!J||!h)continue;const D=h.sh&&!h.sh.own?h.sh:h.bh;let hide=false;
    if(D&&!J.act&&!J.tow&&!J.svc&&D.d===0&&D.dT===0){const p=J.g.position;hide=Math.hypot(p.x-D.x,p.z-D.z)<10&&Math.hypot(cp.x-D.x,cp.z-D.z)>45;}
    if(hide&&J.g.visible){J.g.visible=false;J._pc=1;}else if(!hide&&J._pc){J.g.visible=true;J._pc=0;}}}
/* ---------- 관제탑 화면: 레이더 스코프 · 운항 스트립 ---------- */
let towerMode=false,ZOOM=1,towerSave=null;
function setZoom(z){ZOOM=Math.max(1,Math.min(15,z));const zi=$('zoomInd');zi.textContent=`확대 ×${ZOOM.toFixed(1)}`;zi.style.opacity=ZOOM>1.02?1:0;clearTimeout(zi._t);zi._t=setTimeout(()=>zi.style.opacity=0,1400);$('atcZoom').textContent=`×${ZOOM.toFixed(1)}`;}
function setTower(on){if(on===towerMode)return;towerMode=on;document.body.classList.toggle('tower',on);
  if(on){towerSave={x:pos.x,z:pos.z,yaw,pitch,fb:fallback};fallback=true;if(document.pointerLockElement)document.exitPointerLock();yaw=PI;pitch=-.05;if(window.towerCab)towerCab.visible=false;$('atc').hidden=false;
    radio('관제탑','관제석 착석. 레이더 · 육안 감시 시작.');}
  else{const S=towerSave;if(S){pos.x=S.x;pos.z=S.z;yaw=S.yaw;pitch=S.pitch;fallback=S.fb;}if(window.towerCab)towerCab.visible=true;$('atc').hidden=true;setZoom(1);
    if(CTRL.manual){CTRL.manual=false;radio('관제탑','근무 교대 — 자동 관제로 전환.');}if(!TOUCH&&st.playing)lock();}
  tbKey='';}
const RADAR={range:12000,last:0,cx:0,cz:380,lastHTML:'',strip:0};
function drawRadar(now,cv=$('radar'),rng=RADAR.range){const c=cv.getContext('2d'),W=cv.width,R=W/2-3,sc=R/rng,P=(x,z)=>[W/2+(x-RADAR.cx)*sc,W/2+(z-RADAR.cz)*sc];
  c.clearRect(0,0,W,W);c.save();c.beginPath();c.arc(W/2,W/2,R,0,PI*2);c.clip();
  const bg=c.createRadialGradient(W/2,W/2,0,W/2,W/2,R);bg.addColorStop(0,'#06301c');bg.addColorStop(1,'#020f08');c.fillStyle=bg;c.fillRect(0,0,W,W);
  c.strokeStyle='rgba(90,255,150,.16)';c.lineWidth=1;c.font='9px sans-serif';c.fillStyle='rgba(120,255,170,.45)';const st=rng/4;
  for(let r=st;r<=rng+1;r+=st){c.beginPath();c.arc(W/2,W/2,r*sc,0,PI*2);c.stroke();c.fillText(`${(r/1000).toFixed(r<4000?1:0)}km`,W/2+3,W/2-r*sc+10);}
  c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,W);c.moveTo(0,W/2);c.lineTo(W,W/2);c.stroke();
  c.setLineDash([3,6]);c.strokeStyle='rgba(120,255,170,.28)';for(const z of[RWZ,RWZ2]){const a=P(-RWL/2-9000,z),b=P(-RWL/2,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}c.setLineDash([]);
  c.strokeStyle='rgba(120,200,160,.35)';c.lineWidth=Math.max(1,12*sc);for(const z of[TWZ,NTWZ]){const a=P(-1350,z),b=P(1350,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
  c.strokeStyle='rgba(210,255,225,.8)';c.lineWidth=Math.max(2,RWW*sc);for(const z of[RWZ,RWZ2]){const a=P(-RWL/2,z),b=P(RWL/2,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}
  if(rng<=5000){c.fillStyle='rgba(210,255,225,.8)';c.font='bold 10px sans-serif';const a=P(-RWL/2-40,RWZ),b=P(-RWL/2-40,RWZ2);c.fillText('13L',a[0]-22,a[1]+4);c.fillText('13R',b[0]-22,b[1]+4);}
  {const t=P(TWR.x,TWR.z);c.fillStyle='#ffd34a';c.fillRect(t[0]-2,t[1]-2,4,4);const al=P(ACX,ACZ);c.fillStyle='#ff6a5a';c.fillRect(al[0]-2,al[1]-2,4,4);}
  const ang=(now/2600)%1*PI*2-PI/2;for(let i=0;i<26;i++){const a2=ang-i*.025;c.strokeStyle=`rgba(80,255,140,${.32*(1-i/26)})`;c.lineWidth=2;c.beginPath();c.moveTo(W/2,W/2);c.lineTo(W/2+Math.cos(a2)*R,W/2+Math.sin(a2)*R);c.stroke();}
  c.font='bold 10px sans-serif';
  for(const a of ACT){const [px,py]=P(a.x,a.z),air=a.alt>3,col=a.w?(Math.floor(now/300)%2?'#ff4a3a':'#ffb0a0'):air?'#86ff9e':'#5fd3ff';
    (a.J.trail||[]).forEach((q,i)=>{const [tx,ty]=P(q[0],q[1]);c.fillStyle=`rgba(140,255,170,${.12+i*.05})`;c.fillRect(tx-1,ty-1,2,2);});
    c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.4;if(air){c.beginPath();c.moveTo(px,py-4);c.lineTo(px+4,py);c.lineTo(px,py+4);c.lineTo(px-4,py);c.closePath();c.stroke();}else c.fillRect(px-2.5,py-2.5,5,5);
    if(rng>5000&&!air)continue;
    c.beginPath();c.moveTo(px+4,py-4);c.lineTo(px+12,py-12);c.stroke();c.fillText(a.cs,px+13,py-16);c.font='9px sans-serif';
    c.fillText(`${String(Math.max(0,Math.round(a.alt*3.281/100))).padStart(3,'0')} ${Math.round(a.v*1.944)}kt`,px+13,py-6);c.font='bold 10px sans-serif';}
  if(EV.cur){const E=EV.cur;let [ex,ey]=P(E.x,E.z);const ddx=ex-W/2,ddy=ey-W/2,dd=Math.hypot(ddx,ddy);if(dd>R-10){ex=W/2+ddx/dd*(R-10);ey=W/2+ddy/dd*(R-10);}
    const col=Math.floor(now/400)%2?'#ff4a3a':'#ffd0c0';c.strokeStyle=c.fillStyle=col;c.lineWidth=2;c.strokeRect(ex-5,ey-5,10,10);c.font='bold 10px sans-serif';c.fillText(dd>R-10?'미상 ▶':'미상 ?',ex+8,ey-6);}
  warRadar(c,P,W,R,now);
  if(CTRL.crash){c.fillStyle='#ff3a2a';c.font='bold 13px sans-serif';c.fillText('✖ 사고',W/2-24,W/2+40);}
  c.restore();c.strokeStyle='#2a5a40';c.lineWidth=2;c.beginPath();c.arc(W/2,W/2,R,0,PI*2);c.stroke();c.fillStyle='#8fdcaa';c.font='bold 11px sans-serif';c.fillText('N',W/2-4,13);}
function fBtn(i,a,label,cls=''){return `<button data-f="${i}" data-a="${a}" class="${cls}">${label}</button>`;}
function jetPhase(J,F){if(F.tStop&&canStopJ(J))return '⏸ 정지 지시 (알러트 우선)';if(F.st==='dep'){if(J.kin)return '임무 공역으로';if(J.air)return '상승';if(J.s>J.sLU+8)return '이륙 활주';
    if(J.waitG==='go')return `${RWN(J.rwz)} 정렬 · 이륙 명령 대기`;if(J.s>J.sTo+3)return `${RWN(J.rwz)} 진입 · 정렬`;
    if(J.waitG==='to'||(J.s>=J.sTo-6&&J.v<1))return `${RWN(J.rwz)} 정지선`;
    if(J.waitG==='cross')return `${RWN(J.rwx)} 정지선 (횡단 대기)`;if(J.sX>=0&&J.s>J.sX&&J.s<J.sX+130)return `${RWN(J.rwx)} 횡단`;
    if(J.sLC>=0&&J.lcDone&&!F.lcGo&&J.s<J.sLC+2)return '라스트 찬스 · 진입 허가 대기';
    if(J.sLC>=0&&!J.lcDone&&J.s>=J.sLC-40)return J.lcPh?'라스트 찬스 점검 중':'라스트 찬스 구역';if(J.waitG==='yield')return '양보 대기';if(J.waitG==='seq')return '앞 번호 기체 대기';return F.t<J.t0?'시동 대기':'택싱';}
  if(F.st==='ret'){if(J.done)return '주기';if(J.landed&&J.sLC>=0&&!J.lcDone&&J.s>=J.sLC-40)return J.lcPh?'라스트 찬스 귀환 점검 중':'라스트 찬스 구역';if(J.landed&&J.waitG==='lcA'&&J.lcDone)return '귀환 점검 완료 · 편대 전 기 대기';if(J.landed)return J.waitG==='crossB'?'13R · 13L 정지선':J.waitG==='crossL'?'13L 정지선':J.waitG==='crossR'?'13R 정지선':J.waitG==='yield'?'양보 대기':'착륙 · 택싱';const P=J.m.path,R=J.R;if(J.s<P.ws[R.iB])return '이니셜';if(J.s<P.ws[R.iBase])return '다운윈드';
    return (J.s<P.ws[R.iF]?'베이스':'최종접근')+` ${RWN(J.rwz)}`+(J.landClr?' ✓허가':' · 허가 대기');}return '';}
const PREP_TXT=F=>F.alert?['비상벨 · 조종사 달려가는 중','조종사 탑승 · 엔진 시동','엔진 시동 · 점검','최종 점검','출격 준비 완료'][Math.min(4,F.step)]
  :[F.trans?'화물반 투입':'무장반 투입',F.trans?'화물 적재 중':'무장 장착 중','조종사 탑승 · 엔진 시동','관성항법 정렬 · 조종면 점검','출격 준비 완료'][Math.min(4,F.step)];
function atcHTML(){const man=CTRL.manual;let h='';
  FLIGHTS.forEach((F,i)=>{if(F.st==='park'&&F.alert)return;let st='',b='',req=false;
    if(F.st==='prep'||F.st==='scr'){req=F.req==='taxi';st=req?`${F.alert?'비상출격':'출격'} 준비 완료 · <b>택싱 요청</b>`:`${F.alert?'🚨 ':''}${PREP_TXT(F)}`;if(man&&req)b+=fBtn(i,'taxi',F.alert?'택싱 승인 (최우선)':'택싱 승인','go');}
    else if(F.st==='dep'){st=F.order.map(J=>`${J.cs} ${jetPhase(J,F)}`).join(' · ');req=F.order.some(J=>J.waitG);
      if(man){if(!F.clr.cross)b+=fBtn(i,'cross',`${RWN(F.order[0].rwx)} 횡단 승인`);if(!F.clr.toF)b+=fBtn(i,'to',F.holdGo?`${RWN(F.order[0].rwz)} 진입 · 정렬 허가`:`이륙 허가 (${F.cs}${F.bomber?'1':' 편대'})`,'go');}
      if(F.holdGo&&!F.goCmd&&F.order[0].waitG==='go')b+=fBtn(i,'go1','이륙 명령 (사령관)','go');}
    else if(F.st==='msn'){st=`${MIS[F.mis].s} · ${F.ms||'임무 비행 중'}`;}
    else if(F.st==='rtb'){req=F.req==='init';st=req?'귀환 · <b>이니셜 진입 요청</b>':F.ms||'귀환 비행 중';if(man&&req)b+=fBtn(i,'app',F.bomber||!DAY?'직진 입항 승인':'오버헤드 승인','go');}
    else if(F.st==='ret'){st=F.order.map(J=>`${J.cs} ${jetPhase(J,F)}`).join(' · ');const nx=F.order.find(J=>!J.landClr&&!J.landed);req=F.order.some(J=>!J.landClr&&!J.landed&&J.s>=J.m.path.ws[J.R.iBase]);
      if(man&&nx)b+=fBtn(i,'land',`착륙 허가 (${nx.cs})`,'go');for(const id of['crossL','crossR'])if(man&&F.order.some(J=>J.waitG===id)&&!F.clr[id])b+=fBtn(i,id,`${id==='crossL'?'13L':'13R'} 횡단 승인`);if(man&&F.order.some(J=>!J.landed&&J.s>=J.m.path.ws[J.R.iBase]))b+=fBtn(i,'ga','복행 지시','red');}
    else if(F.st==='park')st='주기 중';
    if(canStopF(F)||F.tStop)b+=fBtn(i,"tstop",F.tStop?"▶ 택싱 재개":"⏸ 택싱 정지",F.tStop?"go":"red");
    h+=`<div class="strip${req?' req':''}${F.alert?' alert':''}"><div><b>${F.name}</b>${F.mis&&!F.alert?` · ${MIS[F.mis].s}`:''}</div><div class="st">${st}</div>${b?`<div class="bt">${b}</div>`:''}</div>`;});
  if(!FLIGHTS.some(F=>F.st!=='park'))h+=`<div class="st" style="color:#9fb0bd;font-size:12px">운항 중인 편대가 없습니다. 작전 메뉴(K)에서 격납고를 골라 편대를 편성하고 임무를 내리세요.</div>`;
  h+=`<div class="strip alert"><div><b>비상대기 (알러트) F-15K 4기</b></div><div class="st">${scramble.on?'<b>스크램블 진행 중</b> — 활주로 13L 최우선':'5분 대기 · 1·2번기 공대공 / 3·4번기 공대지'}</div><div class="bt">${ALERTF.map(F=>fBtn(FLIGHTS.indexOf(F),'scr',`비상출격 ${F.cs}`,'red'+(F.st!=='park'?' dis':''))).join('')}</div></div>`;
  if(!man)h+=`<div class="st" style="color:#9fb0bd;font-size:12px">지금은 자동 관제 중입니다. 위의 ‘자동 관제 중’을 누르면 직접 허가를 내줄 수 있어요.</div>`;return h;}
function atcTick(now){if(!towerMode)return;if(now-RADAR.last>70){RADAR.last=now;drawRadar(now);}
  if(now-RADAR.strip>250){RADAR.strip=now;const h=atcHTML();if(h!==RADAR.lastHTML){RADAR.lastHTML=h;$('strips').innerHTML=h;}
    const w=CTRL.warn.slice(0,4).map(x=>`<div>⚠ ${x}</div>`).join('');if($('atcWarn').innerHTML!==w)$('atcWarn').innerHTML=w;
    if(CTRL.warn.length&&now-(RADAR.beep||0)>1500){RADAR.beep=now;tone(1250,1250,.12,'square',.05);}
    $('atcScore').textContent=`무사고 이착륙 ${CTRL.ops} · 사고 ${CTRL.acc}`;$('atcMode').textContent=CTRL.manual?'✋ 직접 관제 중':'🤖 자동 관제 중';$('atcMode').className=CTRL.manual?'red':'';}}
$('atc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,F=FLIGHTS[+b.dataset.f];
  if(a==='range'){RADAR.range=RADAR.range>10000&&RADAR.range<20000?25000:RADAR.range>20000?4000:12000;b.textContent=`레이더 ${RADAR.range/1000}km`;}
  else if(a==='mode'){CTRL.manual=!CTRL.manual;radio('관제탑',CTRL.manual?'직접 관제 시작. 모든 허가는 관제석에서 낸다.':'자동 관제로 전환.');}
  else if(a==='zin')setZoom(ZOOM*1.5);else if(a==='zout')setZoom(ZOOM/1.5);else if(a==='exit')setTower(false);
  else if(F){if(a==='scr')scrF(F);else if(a==='taxi')clrTaxi(F);else if(a==='cross')clrCross(F);else if(a==='to')clrTakeoff(F);else if(a==='app')clrApproach(F);else if(a==='land')clrLand(F);else if(a==='ga')orderGA(F);else if(a==='crossL'||a==='crossR')clrCrossX(F,a);else if(a==="go1")orderGo(F);else if(a==="tstop")taxiStop(F);}
  RADAR.strip=0;tone(900,900,.05,'square',.04);});
$('crashOk').addEventListener('click',resolveCrash);
let uiOpen=false,acT=null,cmdLast='',cmdT=0;
function uiMode(on){uiOpen=on;if(on){if(document.pointerLockElement)document.exitPointerLock();}else if(!TOUCH&&st.playing&&!towerMode&&!mapOpen)lock();}
function toggleCmd(){const h=$('cmd').hidden;$('cmd').hidden=!h;$('acp').hidden=true;$('bOps').classList.toggle('on',h);uiMode(h);cmdLast='';cmdTick(performance.now(),true);}
/* ---------- 사령관 지휘소: 격납고 선택 → 편대 편성 → 임무 → 출격 / 귀환 명령 ---------- */
const CMD={sel:[],mis:null,rw:'L',op:{type:null,tgt:null,dest:0,pkg:[]},chg:null,rfT:[]};let FIDN=0,PKN=0;
const fstate=F=>({park:F.alert?(F.jets.some(J=>J.svc)?'⛽ 재급유 · 재무장 중 — 출격 불가':'5분 비상대기'):'주기 · 정비',prep:'출격 준비 — '+PREP_TXT(F),scr:'🚨 비상출격 — '+PREP_TXT(F),dep:F.holdGo&&!F.goCmd&&F.order[0].waitG==='go'?`🛫 활주로 ${RWN(F.order[0].rwz)} 정렬 완료 — 이륙 명령 대기`:F.order.some(J=>J.lcPh===1)?'라스트 찬스 점검 중':F.order.every(J=>J.kin)?'임무 공역으로 이동':'택싱 · 이륙',msn:F.ms||'임무 비행 중',rtb:F.ms||'귀환 비행',ret:'오버헤드 · 착륙',cxl:'✖ 출격 취소 — 주기 위치로 복귀 중',crash:'사고'}[F.st]||F.st);
const fuel=F=>F.st==='msn'||F.st==='rtb'?Math.max(8,Math.round(100-(F.mt||0)/MIS[F.mis].bingo*75)):null;
const pkgBusy=i=>CMD.op.pkg.some(p=>p.u.includes(i));
// 편대 한 줄: 상태 + 이륙 명령 · 출격 취소 · 귀환 · 임무 변경 · 공역 대기 · 관제 지시
function flightRow(F){const i=FLIGHTS.indexOf(F),air=F.st==='msn'||(F.st==='dep'&&F.order.every(J=>J.kin));let b='';
  if(F.holdGo&&F.st==='dep'&&!F.goCmd&&!air)b+=`<button class="b go${F.order[0].waitG==='go'?'':' dis'}" data-a="go1" data-f="${i}">${F.order[0].waitG==='go'?'🛫 이륙 명령':'이륙 명령 (정렬 후 가능)'}</button>`;
  if(canStopF(F)||F.tStop)b+=`<button class="b ${F.tStop?'go':'red'}" data-a="tstop" data-f="${i}">${F.tStop?'▶ 택싱 재개':'⏸ 택싱 정지'}</button>`;
  if(canCancel(F))b+=`<button class="b red" data-a="cxl" data-f="${i}">✖ 출격 취소</button>`;
  if(air){b+=`<button class="b" data-a="rtb" data-f="${i}">↩ 귀환 명령</button>`;if(chgList(F).length)b+=`<button class="b${CMD.chg===F?' on':''}" data-a="chg" data-f="${i}">🔀 임무 변경</button>`;}
  if(F.st==='rtb'&&(CTRL.manual||F.hold))b+=`<button class="b${F.hold?' on':''}" data-a="hold" data-f="${i}">${F.hold?'▶ 대기 해제 · 진입':'⏸ 공역 대기'}</button>`;
  b+=cmdATC(F,i);const fu=fuel(F);
  let h=`<div class="strip${F.alert?' alert':''}"><div><b>${F.name}</b> · ${F.type} ${F.jets.length}기 · ${MIS[F.mis].s}</div><div class="st">${fstate(F)}${fu!=null?` · 연료 ${fu}%`:''}</div>${b?`<div class="bt">${b}</div>`:''}`;
  if(CMD.chg===F&&air)h+=`<div class="st" style="color:#ffcf4a">바꿀 임무를 고르세요</div><div class="bt">${chgList(F).map(k=>`<button class="b" data-a="chgto" data-f="${i}" data-m="${k}">${MIS[k].n}</button>`).join('')}</div>`;
  return h+'</div>';}
function cmdHTML(){const sel=CMD.sel.map(i=>UNITS[i]),ty=sel[0]&&sel[0].type,D=CMD.op,T=D.type&&OPTYPE[D.type];
  let h='';   // 비상대기(알러트) · 돌발상황 출격은 오른쪽 목록에서 바로 명령 (작전 창에서는 뺌)
  h=warHTML()+h;
  h+=`<div class="st" style="color:#9fb0bd">돌발상황 대응: 성공 ${EV.ok} · 실패 ${EV.miss} · 관제: ${CTRL.manual?'✋ 직접 관제 (허가 · 공역 대기를 여기서 직접 냅니다)':'🤖 자동 관제'} · 무사고 이착륙 ${CTRL.ops} · 사고 ${CTRL.acc}</div><div class="bt"><button class="b${CTRL.manual?' on':''}" data-a="atcmode">${CTRL.manual?'✋ 직접 관제 중 → 자동으로':'🤖 자동 관제 중 → 직접 관제로'}</button></div>`;
  const act=WAR.ops;h+=`<h4>📜 진행 중인 작전 (${act.filter(O=>O.st==='act').length})</h4>`;if(!act.length)h+=`<div class="st" style="color:#8a9aa6">진행 중인 작전이 없습니다. 아래에서 새 작전을 구성하세요.</div>`;
  for(const O of act){h+=`<div class="strip" style="border-color:#d4a72c"><div><b>작전 '${O.code}'</b> · ${OPTYPE[O.type].ic} ${O.n}</div><div class="st">${O.tgt?`표적: ${O.tgt.nm} (기지 북쪽 ${Math.round(Math.hypot(O.tgt.x,O.tgt.z)/1000)}km) · `:''}${O.dest?`목적지: ${O.dest.name} · `:''}${O.res==='ok'?'✅ 목표 달성':O.res==='fail'?'✖ 실패':'진행 중'}${O.st==='done'?' · 종료':` · 경과 ${Math.floor(O.T/60)}분`}</div></div>`;
    O.fl.filter(F=>FLIGHTS.includes(F)).forEach(F=>h+=flightRow(F));}
  FLIGHTS.filter(F=>!F.alert&&!F.op).forEach(F=>h+=flightRow(F));
  h+=`<h4>🗺 새 작전 구성</h4><div class="st">① 작전 유형</div><div class="bt">${Object.keys(OPTYPE).map(k=>`<button class="b${D.type===k?' on':''}" data-a="optype" data-t="${k}">${OPTYPE[k].ic} ${OPTYPE[k].n}</button>`).join('')}</div>`;
  if(T){let n=2;
    if(T.tgt)h+=`<div class="st">${'②③'[n++-2]} 표적</div><div class="bt">${TARGETS.map((t,i)=>`<button class="b u${D.tgt===i?' on':''}" data-a="optgt" data-i="${i}">${t.nm}<small>북쪽 ${Math.round(Math.hypot(t.x,t.z)/1000)}km${t.eff==='msl'?' · 미사일 전력':t.eff==='air'?' · 항공 전력':''}</small></button>`).join('')}</div>`;
    if(T.dest)h+=`<div class="st">${'②③'[n++-2]} 목적지</div><div class="bt">${TRN_DESTS.map((t,i)=>`<button class="b${(D.dest||0)===i?' on':''}" data-a="opdest" data-i="${i}">${t.name}</button>`).join('')}</div>`;
    h+=`<div class="st">${'②③④'[n-2]} 편대 구성 — 격납고 · 주기 위치를 골라(같은 기종 최대 4대 · 대형기 1대) 역할을 정하고 ‘편대 추가’</div>`;
    for(const [t,sd] of[['제1 엄체호 단지 — F-15K (01~11 · 28호)','H1'],['제2 엄체호 단지 — F-15K (12~19호)','H2'],['제3 엄체호 단지 — F-15K (20~27호, 서쪽)','H3'],['서쪽 주기장 — F/A-18E 슈퍼호넷 (미 해군)','AW'],['쌍둥이 격납고 단지 1 · 2 — F-16 (S01~S28)','HS'],['F-35 엄체호 단지 1 · 2 — F-35 (1~16호)','HF'],['F-22 랩터 차양 주기장 (A · B)','AC'],['동쪽 차양 주기장 — F-35','AE'],['폭격기 대대 — B-52 · B-1B · B-2','B'],["수송기 계류장 — C-17 · C-5","T"],['공중급유기 대대 — KC-330','K']]){h+=`<div class="st" style="margin:6px 0 2px;color:#aebdca">${t}</div><div class="bt">`;
      UNITS.forEach((U,i)=>{if(U.grp!==sd)return;const on=CMD.sel.includes(i),busy=uBusy(U)||pkgBusy(i);h+=`<button class="b u${on?' on':''}${busy?' dis':''}" data-a="pick" data-u="${i}">${sd==='B'||sd==='T'||sd==='K'?U.no.replace('호기',''):U.no}<small>${U.F?U.J.cs+' 작전 중':U.J.svc?SVC_PH[U.J.svc.ph].replace(/^\S+ /,''):pkgBusy(i)?'편성됨':ANAME[U.type]}</small></button>`;});h+='</div>';}
    h+=`<div class="st" style="margin-top:8px">선택: <b>${sel.length?sel.map(U=>U.no).join(', ')+` — ${ANAME[ty]} ${sel.length}기`:'없음'}</b></div><div class="bt">${T.roles.map(k=>{const ok=!ty||misOK(k,ty);return `<button class="b${CMD.mis===k?' on':''}${ok?'':' dis'}" data-a="mis" data-m="${k}">${MIS[k].n}</button>`;}).join('')}</div>`;
    h+=`<div class="bt"><span class="st" style="margin-right:6px">이륙 활주로</span>${['L','R'].map(r=>`<button class="b${CMD.rw===r?' on':''}" data-a="rw" data-r="${r}">13${r}${r==='L'?' (북쪽)':' (남쪽)'}</button>`).join('')}</div>`;
    if(ty==='kc330'&&(CMD.mis==='TNK'||CMD.mis==='CAPR')){const R=CMD.rfT||(CMD.rfT=[]),cand=[...D.pkg.filter(p=>p.m!=='TNK'&&p.m!=='CAPR').map(p=>({k:'p'+p.id,t:`편성표: ${ANAME[UNITS[p.u[0]].type]} ${p.u.length}기`,s:MIS[p.m].s})),
        ...FLIGHTS.filter(F=>F.st!=='park'&&F.ac!=='kc330'&&!TRANS_T.has(F.ac)).map(F=>({k:'f'+(F.fid||(F.fid=++FIDN)),t:`${F.cs} 편대 (${F.type} ${F.jets.length}기)`,s:F.st==='msn'?(F.ms||MIS[F.mis].s):'출격 중'}))];
      h+=`<div class="st" style="margin-top:6px">⛽ 급유해 줄 편대 — 여러 편대 선택 가능 (안 고르면 연료가 줄어든 초계 편대를 알아서 급유)</div><div class="bt">${cand.length?cand.map(c=>`<button class="b u${R.includes(c.k)?' on':''}" data-a="rft" data-k="${c.k}">${c.t}<small>${c.s}</small></button>`).join(''):'<span class="st" style="color:#8a9aa6">먼저 다른 편대를 편성표에 추가하거나 출격시키세요.</span>'}</div>`;}
    if(ty&&CMD.mis&&MIS[CMD.mis].load){const k=MIS[CMD.mis].load[ty];h+=`<div class="st" style="color:#8a9aa6;font-size:12px">무장: ${k&&PRESET[ty]?PRESET[ty][k]:BOMB_T.has(ty)?'폭탄창 (Mk-82 · Mk-84 · JDAM)':ty==='f16'?'날개 연료탱크 ×2 · 기본 무장':'—'}</div>`;}
    const ready=sel.length&&CMD.mis&&misOK(CMD.mis,ty)&&T.roles.includes(CMD.mis);h+=`<div class="bt"><button class="b go${ready?'':' dis'}" data-a="addf">＋ 편대 추가</button>${sel.length?'<button class="b" data-a="clear">선택 해제</button>':''}</div>`;
    h+=`<div class="st" style="margin-top:6px">작전 편성표 (${D.pkg.length}개 편대)</div>`;
    D.pkg.forEach((p,j)=>{const U0=UNITS[p.u[0]];h+=`<div class="strip"><div><b>${MIS[p.m].n}</b> · ${ANAME[U0.type]} ${p.u.length}기 · 13${p.rw}${p.rfT&&p.rfT.length?` · ⛽ 급유 대상 ${p.rfT.length}개 편대`:''}</div><div class="st">${p.u.map(i=>UNITS[i].label).join(' · ')}</div><div class="bt"><button class="b" data-a="rmf" data-j="${j}">✖ 빼기</button></div></div>`;});
    const okGo=D.pkg.length&&(!T.tgt||D.tgt!=null);h+=`<div class="bt"><button class="b go${okGo?'':' dis'}" data-a="oplaunch">🚀 작전 개시</button>${D.pkg.length?'<button class="b" data-a="opclr">편성 초기화</button>':''}</div>`;
    h+=`<div class="st" style="color:#8a9aa6;font-size:12px">${T.tgt?'타격 편대가 표적에 폭탄을 모두 투하하면 성공. 호위 편대는 타격 편대에 붙어 엄호합니다. ':''}${T.dest?'수송기가 목적지에 화물을 하역하고 돌아오면 성공. ':''}각 편대는 라스트 찬스 점검 뒤 활주로에 정렬해 ‘이륙 명령’(G)을 기다립니다.</div>`;}
  h+=`<h4>🚁 헬기 대대 — 누르면 시동 → 이륙 → 기지 남쪽 훈련 비행 → 원래 패드로 착륙 (비행 중 다시 누르면 귀환)</h4><div class="bt">`;HELIS.forEach((H,i)=>{h+=`<button class="b u${H.st!=='park'?' on':''}" data-a="heli" data-h="${i}">${H.no}<small>${heliSt(H)}</small></button>`;});h+='</div>';
  return h+`<div class="st" style="color:#8a9aa6;font-size:12px;margin-top:6px">귀환한 기체는 주기 뒤 급유차 주유 → 무장 차량 재무장 → 문 닫힘까지 끝나야 다시 출격할 수 있습니다. 직접 관제 중이면 택싱 · 이착륙 허가와 공역 대기를 여기서 냅니다.</div>`;}
function cmdATC(F,i){let b='';const B=(a,t,c='',x='')=>`<button class="b ${c}" data-a="${a}" data-f="${i}" ${x}>${t}</button>`,man=CTRL.manual;
  if(['msn','rtb','ret'].includes(F.st)){b+=`<span class="st" style="margin:0 4px">착륙 활주로</span>`;for(const r of['L','R',''])b+=B('lrw',r?`13${r}`:'교대',(F.lrw||'')===r?'on':'',`data-r="${r}"`);}
  if(lcWait(F))b+=B('lcgo','🛫 활주로 진입 허가','go');
  if(man){if((F.st==='prep'||F.st==='scr')&&F.req==='taxi')b+=B('taxi','택싱 승인','go');
    if(F.st==='dep'){if(!F.clr.cross)b+=B('cross',`${RWN(F.order[0].rwx)} 횡단 승인`);if(!F.clr.toF)b+=B('to',F.holdGo?`${RWN(F.order[0].rwz)} 진입 · 정렬 허가`:'이륙 허가','go');}
    if(F.st==='rtb'&&F.req==='init')b+=B('app',F.bomber||!DAY?'직진 입항 승인':'오버헤드 승인','go');
    if(F.st==='ret'){const nx=F.order.find(J=>!J.landClr&&!J.landed);if(nx)b+=B('land',`착륙 허가 (${nx.cs})`,'go');for(const id of['crossL','crossR','crossB'])if(F.order.some(J=>J.waitG===id)&&!F.clr[id])b+=B(id,`${id==='crossL'?'13L':'13R'} 횡단 승인`);}}
  if(F.st==='ret'&&F.order.some(J=>!J.landed&&J.R&&J.s>=J.m.path.ws[J.R.iBase]))b+=B('ga','복행 지시','red');
  return b;}
function cmdTick(now,force){if($('cmd').hidden||(!force&&now-cmdT<500))return;cmdT=now;const h=cmdHTML();if(h!==cmdLast){cmdLast=h;$('cmdBody').innerHTML=h;}}
function cmdPick(i){const U=UNITS[i];if(!U||uBusy(U)||pkgBusy(i))return;const j=CMD.sel.indexOf(i);if(j>=0){CMD.sel.splice(j,1);return;}
  const S=CMD.sel.map(k=>UNITS[k]);if(S.length&&(S[0].type!==U.type||S[0].side!==U.side||U.side==='B'||U.side==='T'||U.side==='K'))CMD.sel=[];if(CMD.sel.length>=4)CMD.sel.shift();CMD.sel.push(i);
  const T=CMD.op.type&&OPTYPE[CMD.op.type];if(CMD.mis&&!misOK(CMD.mis,U.type))CMD.mis=null;if(!CMD.mis&&T)CMD.mis=T.roles.find(k=>misOK(k,U.type))||null;}
$('cmd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,F=FLIGHTS[+b.dataset.f];
  if(a==='close'){$('cmd').hidden=true;uiMode(false);return;}
  if(a==='roe')raidROE();
  if(a==='evscr')evScramble(F);
  if(a==='heli')heliGo(HELIS[+b.dataset.h]);
  if(a==='scr')scrF(F);
  else if(a==='rtb'){orderRTB(F);CMD.chg=null;}
  else if(a==='cxl')cancelSortie(F);
  else if(a==='tstop')taxiStop(F);
  else if(a==='chg')CMD.chg=CMD.chg===F?null:F;
  else if(a==='chgto'){chgMis(F,b.dataset.m);CMD.chg=null;}
  else if(a==='hold')holdToggle(F);
  else if(a==='pick')cmdPick(+b.dataset.u);
  else if(a==='mis'){const ty=CMD.sel.length&&UNITS[CMD.sel[0]].type;if(!ty||misOK(b.dataset.m,ty))CMD.mis=b.dataset.m;}
  else if(a==='optype'){const t=b.dataset.t;if(CMD.op.type!==t){CMD.op={type:t,tgt:null,dest:0,pkg:[]};CMD.sel=[];}CMD.mis=OPTYPE[t].roles[0];}
  else if(a==='optgt')CMD.op.tgt=+b.dataset.i;
  else if(a==='opdest')CMD.op.dest=+b.dataset.i;
  else if(a==='addf'){const us=CMD.sel.filter(i=>!uBusy(UNITS[i])&&!pkgBusy(i)),T=OPTYPE[CMD.op.type];if(T&&us.length&&CMD.mis&&T.roles.includes(CMD.mis)&&misOK(CMD.mis,UNITS[us[0]].type)){const tk=UNITS[us[0]].type==='kc330';CMD.op.pkg.push({id:++PKN,u:us,m:CMD.mis,rw:CMD.rw,rfT:tk?(CMD.rfT||[]).slice():null});CMD.sel=[];CMD.rfT=[];clunk();}}
  else if(a==='rft'){const R=CMD.rfT||(CMD.rfT=[]),k=b.dataset.k,j=R.indexOf(k);if(j>=0)R.splice(j,1);else R.push(k);}
  else if(a==='rmf')CMD.op.pkg.splice(+b.dataset.j,1);
  else if(a==='opclr'){CMD.op.pkg=[];CMD.sel=[];}
  else if(a==='oplaunch')opLaunch();
  else if(a==='clear')CMD.sel=[];
  else if(a==='rw')CMD.rw=b.dataset.r;
  else if(a==='go1')orderGo(F);
  else if(a==='atcmode'){CTRL.manual=!CTRL.manual;radio('관제탑',CTRL.manual?'직접 관제 시작. 허가는 의장님 지시로 낸다.':'자동 관제로 전환.');}
  else if(a==='lrw'&&F)setLandRw(F,b.dataset.r||null);
  else if(a==='lcgo')lcGo(F);
  else if(F&&a==='taxi')clrTaxi(F);else if(F&&a==='cross')clrCross(F);else if(F&&a==='to')clrTakeoff(F);else if(F&&a==='app')clrApproach(F);else if(F&&a==='land')clrLand(F);else if(F&&a==='ga')orderGA(F);else if(F&&(a==='crossL'||a==='crossR'||a==='crossB'))clrCrossX(F,a);
  tone(900,900,.04,'square',.03);cmdLast='';cmdTick(performance.now(),true);});
function openAc(it){acT=it;$('acp').hidden=false;$('cmd').hidden=true;uiMode(true);renderAc();}
function renderAc(){const it=acT;if(!it)return;const g=it.g,ty=it.type,J=it.J,F=J&&J.F,U=J&&J.U,mis=Object.values(BOMBERS).some(B=>B.g===g),free=!F||F.st==='park';
  $('acpT').textContent=`${ANAME[ty]} 기체 관리${U?` · ${U.label}`:''}${F?` · ${F.name}`:''}`;let h='';
  h+=`<div class="bt"><button class="b go${free?'':' dis'}" data-a="board">조종석 탑승</button>${(ty==='f22'||ty==='f35')&&free?`<button class="b" data-a="bay">무장창 ${g.userData.bayOpen?'닫기':'열기'}</button>`:''}</div>`;
  if(PRESET[ty]&&!mis&&free&&!(F&&F.alert)){h+=`<h4>무장 장착 (정비사 작업)</h4><div class="bt">`;for(const k in PRESET[ty])h+=`<button class="b${g.userData.load===k?' on':''}" data-a="load" data-k="${k}">${PRESET[ty][k]}</button>`;h+='</div>';}
  if(mis)h+=`<div class="st" style="margin-top:8px;color:#aebdca">이 기체는 옆의 무장 카트에서 무장을 하나씩 직접 장착할 수 있습니다.</div>`;
  if(F){h+=`<h4>편대</h4><div class="st">${fstate(F)}</div>${F.alert?`<div class="bt"><button class="b red${F.st!=='park'?' dis':''}" data-a="scr">비상출격 명령</button></div>`:''}`;}
  else if(U)h+=`<h4>사령관 지휘</h4><div class="bt"><button class="b go" data-a="cmdsel">이 기체로 편대 편성 →</button></div>`;
  $('acpBody').innerHTML=h;}
$('acp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,it=acT;
  if(a==='close'){$('acp').hidden=true;uiMode(false);return;}if(!it)return;const F=it.J&&it.J.F;
  if(a==='board'){if(F&&F.st!=='park')return;$('acp').hidden=true;uiMode(false);board(it);return;}
  if(a==='bay')setBay(it.g,it.type,!it.g.userData.bayOpen);
  if(a==='load'){setLoadout(it.g,it.type,b.dataset.k);clunk();toast(`${ANAME[it.type]} · ${PRESET[it.type][b.dataset.k]}`);}
  if(a==='scr'&&F)scrF(F);
  if(a==='cmdsel'&&it.J.U){const i=UNITS.indexOf(it.J.U);if(!CMD.sel.includes(i))cmdPick(i);$('acp').hidden=true;$('cmd').hidden=false;cmdLast='';cmdTick(performance.now(),true);return;}
  renderAc();});
/* 스크램블: 문 열림 → 택싱 → 활주로 13L 이륙 → 동쪽으로 상승 이탈 → 잠시 후 복귀 */
const scramble={get on(){return ALERTF.some(F=>F.st!=='park');},t:0,jets:[]};
function startScramble(){if(ALERTF[0])orderScramble(ALERTF[0]);}
function updateScramble(){}
const alertJets=[];
/* ---------- 다른 기체 주기 (모델 로드 후) ---------- */
const chockM=M(0xe3b21f,.7,0);
// 장착점 중심을 기체(내 F-15K 원본) 기준 좌표로 — 엄체호 07을 돌린 뒤로 월드 좌표를 그대로 쓰면 우측 무장이 엉뚱한 곳에 붙었음
function storeC(n){const c=centerOf(STORE[n]);if(jetRoot){jetRoot.updateMatrixWorld(true);jetRoot.worldToLocal(c);}return c;}
function addStore(g,t,ref,dy){if(!TPL[t]||!STORE[ref])return;const m=buildWeapon(t);m.userData.wt=t;m.position.copy(storeC(ref));m.position.y+=dy;g.add(m);snug(g,m,'st|'+t+'|'+ref);}
function addSmallTank(g){const m=buildWeapon('TANK');m.scale.set(.76,.76,.78);const c=storeC('tank-c');m.position.set(c.x,c.y+.4*.24,c.z);g.add(m);snug(g,m,'smtank');}
let TAURUS=null;
// 단면을 이어 붙인 몸체(둥근 사각 단면): [z, 폭, 높이, 단면 중심 y, 모서리 반경]
function loft(secs,mat,n=10){const pos=[],idx=[];const ring=([z,w,h,y,r])=>{const P=[],hw=w/2,hh=h/2,rr=Math.min(r,hw*.95,hh*.95);
    const C=[[hw-rr,hh-rr,0],[-hw+rr,hh-rr,PI/2],[-hw+rr,-hh+rr,PI],[hw-rr,-hh+rr,PI*1.5]];for(const [cx,cy,a0] of C)for(let k=0;k<=n;k++){const a=a0+PI/2*k/n;P.push([cx+rr*Math.cos(a),y+cy+rr*Math.sin(a),z]);}return P;};
  const rings=secs.map(ring),m=rings[0].length;rings.forEach(P=>P.forEach(p=>pos.push(...p)));
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m,c=a+m,d=b+m;idx.push(a,b,c,b,d,c);}
  for(const [j,flip] of[[0,true],[rings.length-1,false]]){const ci=pos.length/3,s=secs[j];pos.push(0,s[3],s[0]);for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;flip?idx.push(ci,b,a):idx.push(ci,a,b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return new THREE.Mesh(g,mat);}
// 타우러스 KEPD 350K: 길이 5.1m · 폭 1.08m · 둥근 사각 단면(납작한 상자형), 위에서 아래로 깎인 쐐기형 기수, 접힌 주익(동체 아래), 십자형 꼬리날개, 측면 공기흡입구
function taurusMesh(){if(TAURUS)return TAURUS.clone(true);const G=new THREE.Group(),m=M(0x6f7579,.62,.2),dk=M(0x34393d,.55,.4),gl=M(0x1d2a33,.15,.7),yb=M(0xd9b21c,.55,.1);
  const B=loft([[-2.55,.52,.26,-.02,.1],[-2.42,.74,.34,-.01,.13],[-2.15,.98,.44,0,.15],[-1.7,1.08,.48,0,.16],[1.3,1.08,.48,0,.16],[1.72,1.06,.44,-.02,.15],[2.05,.98,.34,-.06,.13],[2.32,.84,.22,-.1,.1],[2.5,.62,.12,-.14,.06],[2.55,.42,.06,-.16,.03]],m);G.add(B);
  // 기수 위 탐색기 창 · 꼬리 노즐
  const sw=loft([[1.95,.36,.03,.1,.012],[2.2,.32,.03,.03,.012]],gl,4);G.add(sw);
  const nz=cyl(.13,.15,.12,dk,20);nz.rotation.x=PI/2;nz.position.set(0,-.01,-2.58);G.add(nz);
  // 십자형(X) 꼬리날개
  for(let i=0;i<4;i++){const h=new THREE.Group(),a=PI/4+i*PI/2;h.rotation.z=a;h.position.z=-2.22;const fin=new THREE.Shape();fin.moveTo(0,.16);fin.lineTo(0,-.2);fin.lineTo(.26,-.24);fin.lineTo(.24,0);fin.closePath();
    const q=new THREE.Mesh(new THREE.ExtrudeGeometry(fin,{depth:.018,bevelEnabled:false}),m);q.rotation.set(PI/2,0,0);q.position.set(.3,.009,0);h.add(q);G.add(h);}
  // 접힌 주익(동체 아래 겹쳐 수납) · 측면 흡입구 · 상부 탑재 레일과 러그 · 실탄 표지 띠
  const wg=box(.96,.035,1.0,m,0,-.258,.05,G);box(.9,.02,.04,dk,0,-.24,.55,G);
  for(const sx of[-1,1]){const ip=box(.04,.12,.6,dk,sx*.54,-.08,-1.05,G);const lip=box(.06,.02,.62,m,sx*.53,-.015,-1.05,G);}
  box(.22,.05,2.4,m,0,.265,-.1,G);for(const z of[.25,-.5])box(.07,.06,.12,dk,0,.31,z,G);
  const bd=loft([[1.0,1.088,.488,0,.162],[1.08,1.088,.488,0,.162]],yb,6);G.add(bd);
  shadows(G);TAURUS=G;return G.clone(true);}
function addTaurus(g,pylonRef){const c=storeC(pylonRef),bb=new THREE.Box3().setFromObject(STORE[pylonRef]),m=taurusMesh();m.position.set(c.x,bb.max.y-.34,c.z+.15);m.userData.wt='TAURUS';g.add(m);snug(g,m,'taurus|'+pylonRef);}
// 무장을 파일런·CFT 랙에 밀착: 무장 윗면에서 위로 광선을 쏴 기체(파일런)까지 남은 틈만큼 올림 (기종·위치별로 한 번 계산해 재사용)
const SNUG={},_rc=new THREE.Raycaster(),_up=new THREE.Vector3(0,1,0);
function snug(g,m,key){if(SNUG[key]!==undefined){m.position.y+=SNUG[key];return;}
  const air=g.children[0];g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m),L=bb.max.z-bb.min.z,Wd=bb.max.x-bb.min.x,ws=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0);
  const sides=[];air.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{sides.push([mt,mt.side]);mt.side=THREE.DoubleSide;});});
  m.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(mt=>{sides.push([mt,mt.side]);mt.side=THREE.DoubleSide;});});
  let best=1e9;
  for(const fz of[-.32,-.16,0,.16,.32])for(const fx of[-.2,0,.2]){const x=(bb.min.x+bb.max.x)/2+fx*Wd*.5,z=(bb.min.z+bb.max.z)/2+fz*L;
    _rc.set(ws.set(x,bb.max.y+.02,z),dn);_rc.far=bb.max.y-bb.min.y+.04;const hs=_rc.intersectObject(m,true);if(!hs.length)continue;const top=hs[0].point.y;   // 이 지점의 무장 윗면
    _rc.set(ws.set(x,top+.7,z),dn);_rc.far=.85;const ha=_rc.intersectObject(air,true);if(!ha.length)continue;const low=ha[ha.length-1].point.y;if(low<top-.15||low>top+.69)continue;best=Math.min(best,low-top);}
  sides.forEach(([mt,sd])=>mt.side=sd);
  const d=best<1?best-.008:0;SNUG[key]=d;m.position.y+=d;}
function snugAll(g,type){if(type!=='f15e')return;for(let i=1;i<g.children.length;i++){const c=g.children[i];if(c.userData.doors||c.userData.keep||c.isSprite||!c.visible&&!c.userData.wt)continue;snug(g,c,'f15e|'+(c.name||c.userData.wt));}}
function putAc(src,cells,x,z,ry,o={}){
  const g=new THREE.Group();const a=src.clone(true);a.visible=true;g.add(a);
  (o.stores||[]).forEach(n=>{if(STORE[n]){const s=STORE[n].clone(true);s.visible=true;g.add(s);}});
  g.position.set(x,0,z);g.rotation.y=ry;if(o.type==='f15e')snugAll(g,'f15e');g.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});scene.add(g);
  if(o.blob){const b=blob(x,z,o.blob[0],o.blob[1],.5);b.rotation.z=-ry;}
  addCells(cells,x,z,ry);
  (o.chocks||[]).forEach(([cx,cz])=>{const p=new THREE.Vector3(cx,0,cz).applyAxisAngle(new THREE.Vector3(0,1,0),ry);box(.5,.18,.62,chockM,x+p.x,.09,z+p.z).rotation.y=ry;});
  if(o.type)regAir(o.type,g);
  return g;}
/* 탑승: 조종석 눈 위치(기체 기준)와 타는 쪽 거리 */
const EYE=Object.assign({f18:[0,3.0,4.4],kc330:[.6,6.4,25.2],f15e:[0,3.49,4.91],c130:[.55,4.05,11.4]},{"b52": [0.62, 4.96, 19.6], "b1b": [0.47, 5.64, 15.37], "b2": [0.53, 3.48, 7.33], "c17": [0.73, 5.83, 23.24], "f22": [0, 2.93, 5.13], "f35": [0, 3.2, 4.04], "f16": [0, 2.65, 3.0]});
const SIDE={f18:2.4,c5:3.9,kc330:3.4,f16:2.2,f15e:2.8,f22:2.4,f35:2.3,b52:2.7,b1b:2.9,b2:3.4,c17:3.4,c130:3.1};
const ANAME={f18:'F/A-18E',c5:'C-5M',kc330:'KC-330',f16:'F-16',f15e:'F-15K',f22:'F-22',f35:'F-35',b52:'B-52',b1b:'B-1B',b2:'B-2',c17:'C-17',c130:'C-130H'};
const AIRS=[];
function regAir(type,g){g.updateMatrixWorld(true);const e=new THREE.Vector3(...EYE[type]);const it={kind:'board',type,g,eye:e,pos:g.localToWorld(new THREE.Vector3(e.x+SIDE[type],1.4,e.z))};AIRS.push(it);interact.push(it);}
function cutBay(g,n){g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const R=n==='f22'?[[-1.1,1.1,.45,1.38,-1.9,2.82]]:[[.3,1.46,.85,1.95,-2.8,1.3],[-1.46,-.3,.85,1.95,-2.8,1.3]];
  // 외피를 셰이더로 무장창 영역만 투명하게 (삼각형 크기와 무관하게 정확히 잘림)
  const bx=R.map(r=>new THREE.Vector3(r[0],r[2],r[4])),by=R.map(r=>new THREE.Vector3(r[1],r[3],r[5]));while(bx.length<2){bx.push(new THREE.Vector3(9,9,9));by.push(new THREE.Vector3(9,9,9));}
  g.userData.cut=true;g.children[0].traverse(m=>{if(!m.isMesh)return;const mats=Array.isArray(m.material)?m.material:[m.material];const nm=mats.map(mt=>{const c=mt.clone();c.side=THREE.DoubleSide;
      c.onBeforeCompile=sh=>{sh.uniforms.uInv={value:inv};sh.uniforms.uA0={value:bx[0]};sh.uniforms.uB0={value:by[0]};sh.uniforms.uA1={value:bx[1]};sh.uniforms.uB1={value:by[1]};
        sh.vertexShader='varying vec3 vBayW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvBayW=(modelMatrix*vec4(transformed,1.0)).xyz;');
        sh.fragmentShader='varying vec3 vBayW;uniform mat4 uInv;uniform vec3 uA0,uB0,uA1,uB1;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec3 bayL=(uInv*vec4(vBayW,1.0)).xyz;if((all(greaterThan(bayL,uA0))&&all(lessThan(bayL,uB0)))||(all(greaterThan(bayL,uA1))&&all(lessThan(bayL,uB1))))discard;');};
      c.customProgramCacheKey=()=>'bay'+n;return c;});m.material=Array.isArray(m.material)?nm:nm[0];});
  // 무장창 안쪽: 회색 프라이머 벽면 · 늑골 · 발사 레일
  const bayM=M(0xa7acb0,.55,.35,{side:THREE.BackSide}),rib=M(0x6d7276,.5,.5),rail=M(0x3a3e42,.5,.6);
  const W=n==='f22'?[[-1.08,1.08,.46,1.52,-1.88,2.8]]:[[.31,1.45,.86,2.1,-2.78,1.28],[-1.45,-.31,.86,2.1,-2.78,1.28]];
  for(const [x0,x1,y0,y1,z0,z1] of W){const bx=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),bayM);bx.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);bx.userData.keep=true;g.add(bx);
    for(let z=z0+.35;z<z1;z+=.55)box(x1-x0-.04,.05,.05,rib,(x0+x1)/2,y1-.04,z,g).userData.keep=true;
    const nr=n==='f22'?3:1;for(let k=0;k<nr;k++){const rx=n==='f22'?(x0+.35+k*((x1-x0-.7)/2)):(x0+x1)/2;box(.08,.12,(z1-z0)*.7,rail,rx,y1-.14,(z0+z1)/2,g).userData.keep=true;}}}
const PRESET={f15e:{AA:'공대공 (AIM-120×6 · AIM-9×2 · 연료탱크)',TR:'기본 (AIM-9 훈련탄×2 · 날개 연료탱크×2)',AG:'공대지 (JDAM×4 · 타우러스×2)',CAS:'근접지원 (GBU-12×6 · AIM-9×2)',NONE:'무장 해제'},f22:{AA:'공대공 (AIM-120×6, 내부)',NONE:'무장 해제'},f35:{AA:'공대공 (AIM-120×4, 내부)',AG:'공대지 (JDAM×2 · AIM-120×2, 내부)',NONE:'무장 해제'}};
function setLoadout(g,type,key){for(let i=g.children.length-1;i>0;i--){const c=g.children[i];if(c.userData.doors||c.userData.keep||c.isSprite)continue;g.remove(c);}g.userData.load=key;
  if(type==='f15e'){const cft=['gbu12-lc1','gbu12-lc3','gbu12-rc1','gbu12-rc3'],add=n=>{if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;q.userData.wt=n;q.traverse(m=>{if(m.isMesh)m.castShadow=true;});g.add(q);snug(g,q,'f15e|'+n);}};
    if(key==='AA'){['tank-l','tank-r','aim9-l1','aim120-l2','aim120-r1','aim9-r2'].forEach(add);
      // CFT 앞쪽 두 발을 먼저 붙이고, 뒤쪽 두 발은 앞쪽과 같은 높이로 맞춤 (뒤쪽은 CFT 꼬리 곡면 때문에 동체 속으로 파고들던 문제)
      ['gbu12-lc1','gbu12-rc1'].forEach(n=>addStore(g,'AIM120',n,.05));
      [['gbu12-lc3','gbu12-lc1'],['gbu12-rc3','gbu12-rc1']].forEach(([n,f])=>{const kf='st|AIM120|'+f;if(SNUG[kf]!==undefined)SNUG['st|AIM120|'+n]=SNUG[kf]+(storeC(f).y-storeC(n).y);addStore(g,'AIM120',n,.05);});}
    else if(key==='AG'){['aim9-l1','aim120-l2','aim120-r1','aim9-r2'].forEach(add);cft.forEach(n=>addStore(g,'GBU31',n,-.09));addSmallTank(g);['tank-l','tank-r'].forEach(n=>addTaurus(g,n));}
    else if(key==='TR'){['tank-l','tank-r','aim9-l1','aim9-r2'].forEach(add);}
    else if(key==='CAS'){['tank-c','aim9-l1','aim9-r2','gbu12-lc1','gbu12-lc2','gbu12-lc3','gbu12-rc1','gbu12-rc2','gbu12-rc3'].forEach(add);}}
  else if(type==='f22'||type==='f35'){const S=type==='f22'?BOMBERS.F22.slots:BOMBERS.F35.slots;S.forEach(sl=>{let t=null;if(key==='AA')t='AIM120';else if(key==='AG')t=sl.allow.includes('GBU31')?'GBU31':'AIM120';if(!t)return;
    const m=buildWeapon(t);m.userData.wt=t;m.position.set(sl.x,sl.cy!==undefined?sl.cy:(sl.top-(BODY_R[t]||.2)),sl.z);g.add(m);});}}
function setBay(g,type,open){const F=window.__FLEET;if(!F)return;const old=g.children.find(c=>c.userData.doors);if(old)g.remove(old);if(open&&!g.userData.cut)cutBay(g,type);
  const d=F.getObjectByName(type+(open?'_do':'_dc'));if(d){const c=d.clone(true);c.visible=true;c.userData.doors=true;c.traverse(q=>{if(q.isMesh)q.castShadow=true;});g.add(c);}g.userData.bayOpen=open;tone(200,120,.5,'sawtooth',.05);}

/* ---------- C-17 화물칸: 내부 셸 + 뒤 램프 · 램프 끝판 · 위쪽 화물문 개폐 ---------- */
const C17PIV={"ramp": [0.079, 1.1458, 0.0118], "ramp2": [0.079, 2.457, -6.5797], "cdoor": [0.079, 4.5028, -16.0482]},C17A={r:-19,r2:-92,d:-20},C17S=[];
const _rc17=new THREE.Raycaster(),_dn17=new THREE.Vector3(0,-1,0);
function c17Ray(C,objs,lx,lz,y0){const o=C.g.localToWorld(new THREE.Vector3(lx,y0,lz));_rc17.set(o,_dn17);_rc17.far=y0+1;const h=_rc17.intersectObjects(objs,true)[0];return h?C.g.worldToLocal(h.point.clone()).y:null;}
function pallet463(g,lz,y,h,seed){const P=new THREE.Group();P.position.set(0,y,lz);g.add(P);const al=M(0xb7bbbd,.4,.7),bx=[M(0x7a6a4c,.85,0),M(0x5b6146,.85,0),M(0x8b7b5c,.85,0)],net=M(0x262a20,.9,0);
  box(2.24,.06,2.74,al,0,.03,0,P);let k=seed;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<(h>1.4?2:1);c++){k=(k*7+3)%11;const hh=.55+(k%3)*.12;box(1.02,hh,1.28,bx[k%3],(a-.5)*1.06,.08+hh/2+c*.72,(b-.5)*1.32,P);}
  const top=h>1.4?1.55:.85;for(let i=0;i<5;i++){box(2.2,.025,.025,net,0,top,-1.1+i*.55,P);box(.025,top,.025,net,1.11,top/2,-1.1+i*.55,P);box(.025,top,.025,net,-1.11,top/2,-1.1+i*.55,P);}
  for(let i=0;i<4;i++)box(.025,.025,2.7,net,-.8+i*.53,top,0,P);P.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=true;}});return P;}
function c17Build(F,put,x,z,ry,no){const g=put('c17',x,z,ry,[20,50]);if(!g)return;addCells(FLEET_COLL.c17_ramp,x,z,ry);
  const C={g,x,z,ry,no,d:0,dT:0,obs:[]};
  const bay=F('c17_bay').clone(true);bay.visible=true;bay.traverse(q=>{if(q.isMesh){q.castShadow=false;q.receiveShadow=false;const m=q.material.clone();m.emissive=m.color.clone();m.emissiveMap=m.map||null;m.emissiveIntensity=.2;q.material=m;}});g.add(bay);
  const piv=(n,p,par,b)=>{const P=new THREE.Group();P.position.set(p[0]-b[0],p[1]-b[1],p[2]-b[2]);par.add(P);const m=F(n).clone(true);m.visible=true;m.position.set(-p[0],-p[1],-p[2]);m.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;}});P.add(m);return P;};
  C.R=piv('c17_ramp',C17PIV.ramp,g,[0,0,0]);C.R2=piv('c17_ramp2',C17PIV.ramp2,C.R,C17PIV.ramp);C.D=piv('c17_cdoor',C17PIV.cdoor,g,[0,0,0]);
  C.set=()=>{const d=C.d,e=Math.max(0,Math.min(1,(d-.2)/.6));C.R.rotation.x=C17A.r*d*PI/180;C.R2.rotation.x=C17A.r2*e*PI/180;C.D.rotation.x=C17A.d*Math.min(1,d*1.6)*PI/180;};
  g.updateMatrixWorld(true);
  C.fly=c17Ray(C,[bay],0,8,3.2)||1.75;
  C.zH=C17PIV.ramp[2]-.05;C.zF=20.2;C.zE=C.zH-9;
  C.d=1;C.set();g.updateMatrixWorld(true);C.pf=[];for(let k=0;k<=36;k++){const lz=C.zH-k*.25;let y=null;for(const lx of[-1.4,0,1.4]){const v=c17Ray(C,[C.R],lx,lz,4.5);if(v!==null&&(y===null||v>y))y=v;}C.pf.push(y===null?-1:y);}
  for(let k=0;k<C.pf.length;k++)if(C.pf[k]<0){C.zE=C.zH-k*.25;C.pf.length=k;break;}
  C.d=0;C.set();
  C.prof=lz=>{const t=(C.zH-lz)/.25,k=Math.max(0,Math.min(C.pf.length-1.001,t)),i=Math.floor(k),f=k-i;return Math.max(0,(C.pf[i]||0)*(1-f)+(C.pf[i+1]===undefined?0:C.pf[i+1])*f);};
  // 화물: 463L 팔레트 · 사람
  const PZ=no===1?[[5.2,1.6],[8.4,1.0],[11.6,1.6]]:[[6.0,1.0],[9.2,1.6]];
  PZ.forEach(([lz,h],i)=>{pallet463(g,lz,C.fly,h,i+no*3);C.obs.push([-1.2,1.2,lz-1.45,lz+1.45]);});
  const W=(lx,lz)=>{const c=Math.cos(ry),sn=Math.sin(ry);return [x+lx*c+lz*sn,z-lx*sn+lz*c];};
  C.ppl=[];const lm=(lx,lz,face,o)=>{const q=W(lx,lz);const P=mkPerson(q[0],q[1],ry+face,o);P.lift=C.fly;P.g.position.y=C.fly;P.c17=C;C.ppl.push(P);return P;};
  lm(1.6,3.6,PI,{uni:pM.flight,mode:'work'});lm(-1.6,14.5,PI/2,{uni:pM.olive,mode:'idle'});if(no===1)lm(1.5,13.2,-PI/2,{uni:pM.flight,mode:'kneel'});
  {const q=W(-17,-12);mkPerson(q[0],q[1],ry,{uni:pM.cover,vest:pM.vest,ear:true,mode:'idle'});const q2=W(16,-13.5);mkPerson(q2[0],q2[1],ry+.5,{uni:pM.flight,mode:'talk'});const q3=W(17.2,-12.6);mkPerson(q3[0],q3[1],ry+PI+.5,{uni:pM.olive,mode:'talk'});}
  // 제어반: 꼬리 왼쪽 바깥 · 화물칸 안쪽(앞)
  const pm=M(0xe3b21f,.6,.2),po=W(-4.6,-4),pi=W(2.05,1.4);box(.8,1.3,.4,pm,po[0],1.25,po[1]).rotation.y=ry;box(.2,1,.2,steelM,po[0],.5,po[1]);
  const ip=box(.08,.7,.5,pm,0,C.fly+1.3,1.4,g);ip.position.x=2.1;
  interact.push({kind:'c17ramp',C,pos:new THREE.Vector3(po[0],1.45,po[1]),off:()=>!!(C.J&&C.J.act)},{kind:'c17ramp',C,pos:new THREE.Vector3(pi[0],C.fly+1.45,pi[1]),off:()=>!!(C.J&&C.J.act)});
  C17S.push(C);return C;}
function c17Q(x,z){for(const C of C17S){if(C.J&&C.J.act)continue;const dx=x-C.x,dz=z-C.z,c=Math.cos(C.ry),sn=Math.sin(C.ry),lx=dx*c-dz*sn,lz=dx*sn+dz*c;if(Math.abs(lx)<3.4&&lz>C.zE-1&&lz<22)return {C,lx,lz};}return null;}
function c17Inside(x,z){const q=c17Q(x,z);return !!q&&Math.abs(q.lx)<2.15&&q.lz>q.C.zH-1&&q.lz<q.C.zF;}
function c17Blk(x,z){const q=c17Q(x,z);if(!q)return null;const {C,lx,lz}=q,ax=Math.abs(lx),open=C.d>.97,ins=c17Inside(pos.x,pos.z);
  for(const b of C.obs)if(lx>b[0]-.3&&lx<b[1]+.3&&lz>b[2]-.3&&lz<b[3]+.3&&(open||ins))return true;
  if(lz>C.zH&&lz<C.zF){if(!(open||ins))return null;return ax<2.05?false:true;}
  if(lz<=C.zH&&lz>C.zE){if(!open)return ins?true:null;return ax<2.05?false:true;}
  return null;}
function c17Floor(x,z){const q=c17Q(x,z);if(!q)return 0;const {C,lx,lz}=q;if(Math.abs(lx)>2.2)return 0;if(lz>C.zH&&lz<C.zF)return C.fly;if(lz<=C.zH&&lz>C.zE&&C.d>.97)return C.prof(lz);return 0;}
function updC17(raw){for(const C of C17S){if(C.d===C.dT)continue;const was=C.d;C.d+=Math.sign(C.dT-C.d)*raw/14;C.d=Math.max(0,Math.min(1,C.d));if(Math.abs(C.d-C.dT)<1e-3){C.d=C.dT;tone(140,60,.3,'square',.06);}C.set();}}
function placeFleet(lod,fleet){window.__FLEET=fleet;
  const F=n=>fleet&&fleet.getObjectByName(n);
  const fc=[[1.6,-1.9],[-1.6,-1.9],[0,5.7]];
  const jet=(x,z,ry,stores,bl=true)=>putAc(lod,F15E_COLL,x,z,ry,{stores,chocks:fc,blob:bl?[6,21]:null,type:'f15e'});
  // 알러트 편대: 1·2번기 공대공, 3·4번기 공대지
  alertG.updateMatrixWorld(true);
  ALERT_X.forEach((lx,i)=>{const w=alertG.localToWorld(new THREE.Vector3(lx,0,0));
    const aa=i<2;
    const g=alertJets[i]=putAc(lod,F15E_COLL,w.x,w.z,ACR,{stores:[],chocks:fc,blob:[6,21],type:'f15e'});
    setLoadout(g,'f15e',aa?'AA':'AG');});   // 공대공 알러트는 CAP과 똑같은 무장
  if(!fleet)return;
  const put=(n,x,z,ry,bl,dn)=>{const s=F(n);if(!s)return;const g=putAc(s,FLEET_COLL[n],x,z,ry,{blob:bl,type:n});const d=dn&&F(dn);if(dn&&/_do$/.test(dn)){cutBay(g,n);g.userData.bayOpen=true;}if(d){const c=d.clone(true);c.visible=true;c.userData.doors=true;c.traverse(q=>{if(q.isMesh)q.castShadow=true;});g.add(c);}g.userData.type=n;return g;};
  c17Build(F,put,770,92,0,1);c17Build(F,put,845,92,0,2);c5Galaxy(945,96,0);c5Galaxy(1040,96,0);   // C-130 자리 · 빈 공간에 C-5 갤럭시 2대
  initUnits(lod,F);
  for(const k in BOMBERS){if(k==='F22'||k==='F35')continue;const B=BOMBERS[k];B.g=put(B.node,B.x,B.z,B.ry||0,k==='B2'?[30,20]:[B.len<20?6:14,B.len],B.doors);
    if(['B52','B1B','B2'].includes(k)){BGS[B.x]=B.g;B.carts.forEach((t,i)=>cart(t,B.x-13-i*2.6,B.z+3));}else B.carts.forEach((t,i)=>cart(t,B.x+4+i*2.6,B.z+B.len/2+6));}
  for(const [k,node,x] of BOMBER_DEF)if(!k)BGS[x]=put(node,x,BZ,PI,node==='b2'?[30,20]:[14,45]);
  initAlertFlights();initAlert2(MKJ);initBombers();initTransports();initC5();initTankers();
}
function addTrans(g,ty,no,x,cx,lo,vlo,C){equip(g,ty);const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:ty};
  J.home={x,dep:tDep(x,lo,vlo),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'N',1388,tTail(x,cx),66),arr:{side:'N',ex:1388,tail:tTail(x,cx)},big:true,
    onDep:()=>{if(C){C.dT=0;C.d=0;C.set();C.ppl.forEach(P=>P.g.visible=false);}},onPark:()=>{if(C&&C.ppl)C.ppl.forEach(P=>P.g.visible=true);}};
  const U={no,type:ty,side:'T',grp:'T',J,F:null,label:`${no} (수송기 계류장)`};J.U=U;J.cs=no;UNITS.push(U);if(C)C.J=J;parkPose(J,J.home);
  const it=AIRS.find(q=>q.g===g);if(it){it.J=J;it.off=()=>J.act||!g.visible;}return J;}
function initTransports(){C17S.forEach((C,i)=>addTrans(C.g,"c17",`C-17A ${i+1}호기`,C.x,714,-660,72,C));}
// C-5M 갤럭시 출격: 기수를 남쪽(유도로)으로 두고 주기 → 바로 앞으로 나가 북쪽 유도로로 이륙. 귀환하면 기수부터 주기 칸에 들어와 멈추고 토잉카가 돌려 후진 주기
function initC5(){C5S.forEach((g,i)=>{const x=g.position.x,z=g.position.z;equip(g,'c5');
  const J={g,m:{g,o:{},ab:addAB(g,[]),v:0,path:null},type:'c5'},tail=polyV([[1388,TWZ+12,8],[1388,TWZ,7],[x+36,TWZ,6],[x,TWZ-30,2.5],[x,z+20,1.2]],24).slice(1);
  J.home={x,dep:(o={})=>depNorth([[x,z,2],[x,z+26,4],[x,TWZ,5],[-1373,TWZ,11]],{...o,heavy:true,lo:-420,vlo:74,lc:false}),ret:(k,p0,zl)=>straightIn(p0,zl||RWZ2,'N',1388,tail,68),arr:{side:'N',ex:1388,tail},big:true,tow:{c:[x,z],hd:0}};
  const no=`C-5M ${i+1}호기`,U={no,type:'c5',side:'T',grp:'T',J,F:null,label:`${no} (수송기 계류장)`};J.U=U;J.cs=no;UNITS.push(U);parkPose(J,J.home);});}

/* ---------- 무장 카트 · 표지판 (모델 로드 후 생성) ---------- */
const interact=PANELS.map(([x,z])=>({kind:'door',pos:new THREE.Vector3(x,1.45,z)}));
interact.push(...ALERT_INTERACT);
interact.push(...BH_PANELS,...SA_PANELS);interact.push(...SHELTERS.filter(S=>!S.own).flatMap(S=>[[15.5,24.6],[11.2,18.0]].map(([px,pz])=>{const q=shW(S,px,pz);return {kind:'sdoor',S,pos:new THREE.Vector3(q[0],1.45,q[1])};})));
function updShelters(raw){for(const S of SHELTERS){if(S.own||S.d===S.dT)continue;S.d+=Math.sign(S.dT-S.d)*raw/8;S.d=Math.max(0,Math.min(1,S.d));if(Math.abs(S.d-S.dT)<1e-3){S.d=S.dT;tone(120,50,.25,'square',.06);}
  S.leaves.forEach((m,i)=>m.position.x=(i?1:-1)*(S.lw||LEAF)*S.d);}
  for(const H of BH){if(H.d===H.dT)continue;H.d+=Math.sign(H.dT-H.d)*raw/(H.sp||16);H.d=Math.max(0,Math.min(1,H.d));if(Math.abs(H.d-H.dT)<1e-3)H.d=H.dT;H.setLeaves();}}
const boxes=[...PANELS.map(([x,z])=>[x-.55,x+.55,z-.25,z+.25])];   // 제어반 (기체는 높이가 있는 격자로 따로 처리)
function sign(a,b){const t=canvasTex(512,170,(g,w,h)=>{g.fillStyle='#e3b21f';g.fillRect(0,0,w,h);g.fillStyle='#111';g.textAlign='center';g.font='bold 72px sans-serif';g.fillText(a,w/2,82);g.font='bold 34px sans-serif';g.fillText(b,w/2,138);});return new THREE.Mesh(new THREE.PlaneGeometry(2.1,.7),new THREE.MeshBasicMaterial({map:t}));}

/* ---------- F-15E 모델 ---------- */
const STORE={};          // 이름 → 기체에 붙어 있는 무장 오브젝트 (보이기/숨기기)
const GHOST={};          // 이름 → 반투명 미리보기
const GHOSTT={};         // 무장 종류 → 반투명 미리보기(폭탄창용)
const TPL={};            // 무장 종류 → 원점 중심으로 맞춘 템플릿
const ghostM=new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.32,depthWrite:false});
const dotM=new THREE.MeshBasicMaterial({color:0x8fe3a0});
let ready=false,jetRoot=null,lodTpl=null,F15T=null,fleetRoot=null,jetOK=false,fleetOK=false,fleetFail=false;
const LP={a:0,b:0,c:0};

function buildWeapon(t){ const g=TPL[t].clone(true); return shadows(g); }
function centerOf(o){ return new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()); }

function onModel(gltf){
  const root=gltf.scene; jetRoot=root; scene.add(root); root.updateMatrixWorld(true);
  root.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; const m=o.material;
    if(m){ m.envMapIntensity=.8; if(/Livery/.test(m.name)){m.color.setScalar(1.45);m.envMapIntensity=1.3;}   // F-15K 도장 텍스처가 너무 어두워 그늘진 면이 시커멓게 보였음 → 실제 건쉽 그레이 톤으로 밝힘
      if(m.map) m.map.anisotropy=renderer.capabilities.getMaxAnisotropy();
      if(m.transparent){ m.depthWrite=false; o.castShadow=false; } m.needsUpdate=true; } } });
  const top=root.getObjectByName('F-15E')||root;
  [...top.children].forEach(n=>{ if(n.name==='lod'){ lodTpl=n; n.visible=false; } else if(n.name!=='airframe'){ STORE[n.name]=n; n.visible=false; } });
  jetOK=true;maybeReady();
}
/* ---------- 기체 도장 디테일: 패널 라인 · 얼룩(그을음 · 오일 · 빛바램) · 부위별 거칠기 · 국적 마크 ----------
   F-15K(07호 기체 원본)를 뺀 모든 기체에 셰이더로 덧입힘. 장착 셰이더(equip)가 재질을 복제해도 userData.pt로 이어 붙음 */
const PAINT_HEAD=`varying vec3 vPO;varying vec3 vNO;uniform float uPS,uPL,uPG;float pGr=.5,pLn=0.;
float ph3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float pn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ph3(i),ph3(i+vec3(1,0,0)),f.x),mix(ph3(i+vec3(0,1,0)),ph3(i+vec3(1,1,0)),f.x),f.y),mix(mix(ph3(i+vec3(0,0,1)),ph3(i+vec3(1,0,1)),f.x),mix(ph3(i+vec3(0,1,1)),ph3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function paintSh(sh,cfg){sh.uniforms.uPS={value:cfg[0]};sh.uniforms.uPL={value:cfg[1]};sh.uniforms.uPG={value:cfg[2]};
  sh.vertexShader='varying vec3 vPO;varying vec3 vNO;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPO=transformed*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vNO=normalize(objectNormal);');
  sh.fragmentShader=PAINT_HEAD+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 P=vPO*uPS;pGr=pn3(P*.45)*.5+pn3(P*1.9+7.1)*.3+pn3(P*7.5+3.3)*.2;
   vec3 cl=vec3(1.25,1.05,1.7),q=abs(fract(P/cl)-.5),dd=(.5-q)*cl,fw=fwidth(P)+.0001,nn=abs(normalize(vNO));
   vec3 ln=(1.-smoothstep(vec3(.012),.012+fw*1.5,dd))*(1.-smoothstep(.55,.85,nn));float fade=1.-smoothstep(.04,.16,max(fw.x,max(fw.y,fw.z)));
   pLn=max(ln.x,max(ln.y,ln.z))*fade;
   float streak=pn3(vec3(P.x*2.2,P.y*2.2,P.z*.18))*smoothstep(.3,-.6,vNO.y);
   diffuseColor.rgb*=(1.-uPL*.32*pLn)*mix(1.-uPG*.2,1.+uPG*.05,pGr)*(1.-uPG*.12*streak);}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*mix(.78,1.2,pGr)+pLn*.12,.04,1.);');}
function paintMat(m,cfg){if(!m||!m.isMeshStandardMaterial||m.userData.pt||m.transparent)return;const c=m.color;if(c.r+c.g+c.b<.1&&m.roughness<.15)return;   // 유리 · 캐노피 제외
  m.userData.pt=cfg;m.extensions=Object.assign(m.extensions||{},{derivatives:true});m.onBeforeCompile=sh=>paintSh(sh,cfg);m.customProgramCacheKey=()=>'paint';m.needsUpdate=true;}
const PAINT_CFG={f22:[1,1,.8],f35:[1,1,.9],f16:[1,1,1],b52:[.62,1,1.2],b1b:[.7,1,1],b2:[.55,.9,.8],c17:[.6,1,1],c130:[.65,1,1.2],kc330:[.6,1,.9],uh60:[1,1,1.2],ah64:[1,1,1],ch47:[.9,1,1.2]};
// 기종별 실제 도색: F-22 두 톤 회색(FS36170/36176) · C-17 회색(FS36173) 등 — 원본 모델이 너무 밝거나 반사가 강했던 곳 보정
function retint(n,root){root.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||m.userData.rt)return;m.userData.rt=1;const nm=m.name||'';
  if(n==='f22'){if(/^ac3dmat1(2|3)?(\.|$)/.test(nm)){m.color.set(/13/.test(nm)?0x6f777e:0x7f878e);m.metalness=.28;m.roughness=.46;}
    else if(/Gear/.test(nm)){m.color.set(0xd2d4d2);m.roughness=.45;m.metalness=.25;}else if(/Nozzle/.test(nm)){m.color.set(0x5d5952);m.roughness=.5;m.metalness=.65;}else if(/Inner_Side/.test(nm)){m.color.set(0x8e949a);m.roughness=.6;m.metalness=.15;}}
  else if(n==='c17'&&m.map){m.color.set(0xa7adb3);m.roughness=.62;m.metalness=.18;}
  else if(n==='f35'){if(/ac3dmat6/.test(nm)){m.emissive.set(0x22ff44);}else if(/ac3dmat3/.test(nm)){m.emissive.set(0xff2a1a);}else if(m.map){m.roughness=.62;m.metalness=.22;}}
  else if((n==='b2'||n==='b1b')&&m.map){m.roughness=.6;m.metalness=.2;}
  else if(n==='b52'&&m.map){m.roughness=.66;m.metalness=.22;}
  if(m.map)m.envMapIntensity=.7;});});}
// 국적 마크: 태극 원형(대한민국 공군) · 성조 휘장(미 공군, 저시인성 회색)
const INS={};
function insTex(k){if(INS[k])return INS[k];const low=/low/.test(k),us=/^us/.test(k);
  const t=canvasTex(us?512:256,us?220:256,(q,w,h)=>{q.clearRect(0,0,w,h);
    if(us){const cx=w/2,cy=h/2,r=h*.42,ink=low?'rgba(70,74,78,.85)':'#22306b',lt=low?'rgba(150,154,158,.8)':'#fff';q.fillStyle=ink;q.fillRect(cx-r*2.05,cy-r*.52,r*4.1,r*1.04);q.fillStyle=lt;q.fillRect(cx-r*1.95,cy-r*.42,r*3.9,r*.84);
      if(!low){q.fillStyle='#b22234';q.fillRect(cx-r*1.95,cy-r*.12,r*3.9,r*.24);}q.fillStyle=ink;q.beginPath();q.arc(cx,cy,r,0,PI*2);q.fill();q.fillStyle=lt;starP(q,cx,cy,r*.92);return;}
    const cx=w/2,cy=h/2,R=w*.48;q.fillStyle=low?'rgba(64,68,72,.85)':'#1c2f6e';q.beginPath();q.arc(cx,cy,R,0,PI*2);q.fill();q.fillStyle=low?'rgba(150,154,158,.85)':'#fff';q.beginPath();q.arc(cx,cy,R*.8,0,PI*2);q.fill();
    const r=R*.62,red=low?'rgba(92,96,100,.9)':'#c60c30',blu=low?'rgba(52,56,60,.9)':'#003478';q.save();q.translate(cx,cy);q.rotate(Math.atan2(2,3));
    q.fillStyle=red;q.beginPath();q.arc(0,0,r,PI,0);q.fill();q.fillStyle=blu;q.beginPath();q.arc(0,0,r,0,PI);q.fill();q.fillStyle=red;q.beginPath();q.arc(-r/2,0,r/2,0,PI*2);q.fill();q.fillStyle=blu;q.beginPath();q.arc(r/2,0,r/2,0,PI*2);q.fill();q.restore();});
  return INS[k]=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,roughness:.62,metalness:.1});}
// 기종별 기본 마크(모든 같은 기종에 공통): 미군기(F-22 · 폭격기 · 수송기)는 미 공군 성조 휘장, F-16(남쪽 쌍둥이 격납고 = 한국 공군)은 태극 원형.
// F-35는 소속이 섞여 있어(동쪽 차양 = 미군, 남쪽 엄체호 · 남쪽 알러트 = 한국 공군) 기체마다 따로 붙임(insPut)
const INS_OF={f22:'uslow',b52:'uslow',b1b:'uslow',b2:'uslow',c17:'uslow',f16:'rok',c130:'uslow'};
const INS_CAP={f22:.62,f35:.6,f16:.62,b52:1.25,b1b:1.05,b2:1.1,c17:1.3,c130:1.1};   // 마크 세로 크기 상한(m) — 예전보다 훨씬 작게
const INSP={};   // 기종별 마크 자리(기체 기준 좌표): 한 번 계산해 두고 기체마다 붙일 때 씀
function insPut(node,n,k){const L=INSP[n];if(!L||!k)return;for(const q of L){const us=/^us/.test(k);if(us&&q.s<0)continue;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(us?q.h*2.3:q.h,q.h),insTex(k));
    mesh.position.copy(q.p);mesh.quaternion.copy(q.q);mesh.userData.ins=1;mesh.castShadow=false;mesh.receiveShadow=true;node.add(mesh);}}
function addInsignia(n,node){if(!INS_OF[n]&&n!=='f35')return;node.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(node.matrixWorld).invert(),bb=new THREE.Box3(),tb=new THREE.Box3(),m4=new THREE.Matrix4();
  node.traverse(o=>{if(o.isMesh&&o.visible!==false){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();tb.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));bb.union(tb);}});
  if(bb.isEmpty())return;const hw=Math.max(-bb.min.x,bb.max.x),L=bb.max.z-bb.min.z,rc=new THREE.Raycaster(),W=v=>node.localToWorld(v.clone());
  const hitAt=(x,z)=>{const o=W(new THREE.Vector3(x,bb.max.y+2,z)),d=W(new THREE.Vector3(x,bb.min.y-2,z)).sub(o);const len=d.length();rc.set(o,d.normalize());rc.far=len;const h=rc.intersectObject(node,true).find(h=>!h.object.material.transparent&&h.object.userData.ins!==1);return h||null;};
  const sides=[1,-1],PL=INSP[n]=[];
  for(const s of sides){const x=s*hw*(n==='b2'?.42:.56);let run=[],best=[];for(let i=0;i<=80;i++){const z=bb.min.z+L*i/80,h=hitAt(x,z);if(h){run.push(z);if(run.length>best.length)best=run.slice();}else run=[];}
    if(best.length<2)continue;const cz=(best[0]+best[best.length-1])/2,ch=best[best.length-1]-best[0],h=hitAt(x,cz);if(!h)continue;
    const p=node.worldToLocal(h.point.clone()),nrm=h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(inv);if(nrm.y<0)nrm.negate();
    const sz=Math.min(ch*.62,hw*.36,INS_CAP[n]||.8);
    const fw=new THREE.Vector3(0,0,1).addScaledVector(nrm,-nrm.z).normalize(),xa=new THREE.Vector3().crossVectors(fw,nrm),qq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xa,fw,nrm));
    PL.push({p:p.clone().addScaledVector(nrm,.03),q:qq,h:sz,s});}
  if(INS_OF[n])insPut(node,n,INS_OF[n]);}
function paintUp(n,node,ins=true){if(!node)return;retint(n,node);const cfg=PAINT_CFG[n]||[1,1,1];node.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>paintMat(m,cfg));});if(ins)try{addInsignia(n,node);}catch(e){console.warn(e);}}
function onFleet(gltf){fleetRoot=gltf.scene.getObjectByName('root')||gltf.scene;fleetRoot.traverse(o=>{if(o.isMesh){const m=o.material;if(m){m.envMapIntensity=.8;if(m.map)m.map.anisotropy=renderer.capabilities.getMaxAnisotropy();if(m.transparent)m.depthWrite=false;}}});
  ['mk82','mk84','gbu31'].forEach(n=>{const o=fleetRoot.getObjectByName(n);if(o)STORE['@'+n]=o;});
  for(const [n,j] of[['mk84',false],['gbu31',true]]){const g=mk84Mesh(j);g.visible=false;scene.add(g);STORE['@'+n]=g;}
  for(const n of['f22','f35','f16','b52','b1b','b2','c17'])paintUp(n,fleetRoot.getObjectByName(n));for(const n of['f22_dc','f22_do','f35_dc','f35_do','c17_bay','c17_cdoor','c17_ramp','c17_ramp2'])paintUp(n.split('_')[0],fleetRoot.getObjectByName(n),false);
  {const p=fleetRoot.getObjectByName('f35_1');if(p)p.visible=false;}   // F-35: 날개 밑 외부 파일런(f35_1) 제거 — 무장은 내부 무장창만
  fleetOK=true;maybeReady();}
// Mk-84 2,000lb 일반폭탄(실탄: 올리브 드랍 + 노란 띠) · GBU-31 JDAM(같은 탄체 + 회색 꼬리 키트 · 스트레이크)
function mk84Mesh(jdam){const G=new THREE.Group(),R=.229,od=M(0x4c5636,.62,.12),yb=M(0xd9b21c,.55,.1),kit=M(0x6c706a,.6,.3),fz=M(0x6d6a60,.5,.5),lug=M(0x3a3c3a,.5,.6);
  const pr=[[0,1.64],[.045,1.62],[.08,1.56],[.13,1.42],[.175,1.22],[.207,1.0],[.224,.78],[R,.55],[R,-.75],[.222,-1.0],[.2,-1.28],[.17,-1.5],[.15,-1.64]];
  const lat=new THREE.LatheGeometry(pr.map(([r,z])=>new THREE.Vector2(r,z)),32);lat.rotateX(PI/2);const b=new THREE.Mesh(lat,od);G.add(b);
  const band=(z,w)=>{let r=0;for(let i=1;i<pr.length;i++){const [r0,z0]=pr[i-1],[r1,z1]=pr[i];if(z<=z0&&z>=z1){r=r0+(r1-r0)*(z0-z)/(z0-z1);break;}}const c=new THREE.Mesh(new THREE.CylinderGeometry(r+.004,r+.004,w,32,1,true),yb);c.rotation.x=PI/2;c.position.z=z;G.add(c);};
  band(1.05,.06);band(.92,.06);band(-1.2,.06);
  const f=new THREE.Mesh(new THREE.CylinderGeometry(.025,.05,.08,16),fz);f.rotation.x=PI/2;f.position.z=1.66;G.add(f);
  for(const z of[.38,-.38]){const l=box(.05,.06,.11,lug,0,R+.03,z,G);}
  const sw=box(.32,.012,.18,lug,0,R+.004,0,G);
  if(jdam){const tk=new THREE.LatheGeometry([[.15,-1.62],[.17,-1.7],[.17,-2.05],[.12,-2.22],[.06,-2.26],[0,-2.27]].map(([r,z])=>new THREE.Vector2(r,z)),24);tk.rotateX(PI/2);G.add(new THREE.Mesh(tk,kit));
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=PI/4+i*PI/2;box(.3,.014,.4,kit,.31,0,-1.98,h);box(.16,.014,.12,kit,.24,0,-1.73,h);G.add(h);}
    for(const a of[PI/4,3*PI/4,-PI/4,-3*PI/4]){const s=box(.06,.012,1.1,kit,0,0,.1,null);s.position.set(Math.cos(a)*(R+.025),Math.sin(a)*(R+.025),.15);s.rotation.z=a;G.add(s);}
}
  else{const cn=new THREE.LatheGeometry([[.15,-1.62],[.16,-1.7],[.11,-2.1],[.07,-2.2]].map(([r,z])=>new THREE.Vector2(r,z)),24);cn.rotateX(PI/2);G.add(new THREE.Mesh(cn,od));
    for(let i=0;i<4;i++){const h=new THREE.Group();h.rotation.z=PI/4+i*PI/2;const q=box(.012,.34,.52,od,0,.27,-1.92,h);G.add(h);}}
  G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return G;}
/* ---------- 작전본부 · 합참의장실 (게임 시작 위치) — 합참의장 대장 ★★★★ ---------- */
const HQ={x:-158,z:22};   // 비행단 본부: 제102전투비행대대 본부 바로 서쪽, 나란히 (둘 다 남쪽 활주로를 봄)
let hqBoard=null;
const taegukTex=()=>canvasTex(300,200,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);q.save();q.translate(w/2,h/2);q.rotate(Math.atan2(2,3));q.fillStyle='#c60c30';q.beginPath();q.arc(0,0,h/4,PI,0);q.fill();q.fillStyle='#003478';q.beginPath();q.arc(0,0,h/4,0,PI);q.fill();
  q.fillStyle='#c60c30';q.beginPath();q.arc(-h/8,0,h/8,0,PI*2);q.fill();q.fillStyle='#003478';q.beginPath();q.arc(h/8,0,h/8,0,PI*2);q.fill();q.restore();
  q.fillStyle='#000';const tri=(cx,cy,ang,pat)=>{q.save();q.translate(cx,cy);q.rotate(ang);pat.forEach((b,i)=>{const y=(i-1)*13;if(b)q.fillRect(-22,y-4,44,8);else{q.fillRect(-22,y-4,19,8);q.fillRect(3,y-4,19,8);}});q.restore();};
  tri(w/2-95,h/2-62,-Math.atan2(2,3)+PI/2,[1,1,1]);tri(w/2+95,h/2+62,-Math.atan2(2,3)+PI/2,[0,0,0]);tri(w/2+95,h/2-62,Math.atan2(2,3)+PI/2,[0,1,0]);tri(w/2-95,h/2+62,Math.atan2(2,3)+PI/2,[1,0,1]);});
const starP=(q,cx,cy,r)=>{q.beginPath();for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,rr=i%2?r*.42:r;q.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}q.closePath();q.fill();};
// 장성기: 빨간 바탕에 흰 별 넷 (대장 · 합참의장)
const twoStarTex=()=>canvasTex(300,200,(q,w,h)=>{q.fillStyle='#b5161e';q.fillRect(0,0,w,h);q.fillStyle='#e7c24a';q.fillRect(0,0,w,8);q.fillRect(0,h-8,w,8);q.fillStyle='#fff';for(const dx of[-99,-33,33,99])starP(q,w/2+dx,h/2,28);});
{const X=HQ.x,Z=HQ.z,W2=14,D2=6,H=4.2,T=.3;
  const wallM=M(0xd9d2c4,.85,0),inM=M(0xd8cfbd,.92,0),woodM=M(0x6b4528,.5,.05),darkW=M(0x3a2514,.45,.05),floorM=M(0x7d5d3e,.55,0,{map:canvasTex(256,256,(g,w,h)=>{for(let i=0;i<16;i++){const v=110+(Math.random()*30|0);g.fillStyle=`rgb(${v+20},${v-10},${v-40})`;g.fillRect(0,i*16,w,15);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(Math.random()*w,i*16,2,16);}},[4,4])}),
    carpetM=M(0x1d3152,.95,0),tileM=M(0xcfcac0,.4,.05),glassM=new THREE.MeshStandardMaterial({color:0xa9cde0,roughness:.05,metalness:.5,transparent:true,opacity:.25,side:THREE.DoubleSide}),
    leatherM=M(0x1c1b1d,.45,.1),goldM=M(0xd0a53c,.3,.85),stl=M(0x9aa1a7,.4,.7),blk=M(0x15181c,.4,.3);
  const wall=(x0,x1,z0,z1,y0=0,y1=H,m=wallM,col=true)=>{const b=box(x1-x0,y1-y0,z1-z0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);b.castShadow=b.receiveShadow=true;if(col)extBoxes.push([x0,x1,z0,z1]);return b;};
  const solid=(w,h,d,m,x,y,z,col)=>{const b=box(w,h,d,m,x,y,z);b.castShadow=b.receiveShadow=true;if(col)extBoxes.push([x-w/2,x+w/2,z-d/2,z+d/2]);return b;};
  const plane=(w,h,mat,x,y,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);p.position.set(x,y,z);p.rotation.y=ry;scene.add(p);return p;};
  const zb=Z-D2,zf=Z+D2,xw=X-W2,xe=X+W2,xp=X+2;   // 북쪽 벽 · 남쪽(활주로 쪽) 벽 · 서 · 동 · 칸막이
  // 바깥 벽 · 지붕
  wall(xw-T,xe+T,zb-T,zb);wall(xw-T,xw,zb,zf);wall(xe,xe+T,zb,zf);
  wall(xw-T,xp,zf,zf+T,0,1,wallM);wall(xw-T,xp,zf,zf+T,3,H,wallM,false);box(xp-xw,2,.06,glassM,(xw+xp)/2,2,zf+.15);   // 비행단장실 통창 (활주로 쪽)
  for(let x=xw+2;x<xp;x+=2.3)solid(.12,2,.2,blk,x,2,zf+.15,false);
  wall(xp,X+7,zf,zf+T);wall(X+9.4,xe+T,zf,zf+T);wall(X+7,X+9.4,zf,zf+T,2.7,H,wallM,false);box(2.4,2.7,.05,glassM,X+8.2,1.35,zf+.5).visible=false;
  wall(xp,xp+.2,zb,Z-1.2,0,H,inM);wall(xp,xp+.2,Z+1.2,zf,0,H,inM);wall(xp,xp+.2,Z-1.2,Z+1.2,2.6,H,inM,false);
  solid(xe-xw+2*T,.25,zf-zb+2*T,M(0x8b8781,.9,0),X,H+.12,Z,false);solid(xe-xw+2*T+.4,.6,.3,wallM,X,H+.5,zf+T+.05,false);solid(xe-xw+2*T+.4,.6,.3,wallM,X,H+.5,zb-T-.05,false);
  solid(xe-xw-.2,.04,zf-zb-.2,inM,X,H-.03,Z,false);
  // 바닥
  solid(xp-xw,.04,zf-zb,floorM,(xw+xp)/2,.02,Z,false);solid(xe-xp,.04,zf-zb,tileM,(xp+xe)/2,.02,Z,false);solid(7.5,.02,6,carpetM,X-9.2,.05,Z,false);
  PAVES.push([xw,xe,zb,zf]);
  // 천장 조명
  const lampE=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4e0,emissiveIntensity:.9});
  for(const [x,z] of[[X-10,Z-2.5],[X-10,Z+2.5],[X-5,Z-2.5],[X-5,Z+2.5],[X-1,Z],[X+6,Z-2.5],[X+6,Z+2.5],[X+11,Z]])box(1.4,.05,.6,lampE,x,H-.07,z);
  const pl=new THREE.PointLight(0xfff0d8,1.6,32,1.4);pl.position.set(X-6,H-.6,Z);scene.add(pl);
  // 비행단장 책상 (집무 책상: 의자에 앉으면 방 안쪽 · 출입문을 봄)
  const dx=X-9.5;solid(1.2,.06,2.8,darkW,dx,.76,Z,true);solid(1.05,.72,.5,woodM,dx,.37,Z-1.1);solid(1.05,.72,.5,woodM,dx,.37,Z+1.1);solid(.05,.6,1.7,woodM,dx+.5,.42,Z);
  solid(.03,.05,2.8,goldM,dx+.6,.73,Z,false);
  const ch=new THREE.Group();ch.position.set(X-10.9,0,Z);scene.add(ch);box(.62,.12,.62,leatherM,0,.5,0,ch);box(.14,.95,.66,leatherM,-.32,1.02,0,ch);box(.06,.45,.06,stl,0,.25,0,ch);box(.6,.04,.06,stl,0,.03,0,ch);box(.06,.04,.6,stl,0,.03,0,ch);
  // 모니터 · 키보드(지휘 통제 단말기) · 빨간 비상 전화 · 명패
  const scr=canvasTex(256,160,(g,w,h)=>{g.fillStyle='#0b1f33';g.fillRect(0,0,w,h);g.fillStyle='#3fa9ff';g.font='bold 18px sans-serif';g.fillText('C4I 지휘통제체계',12,26);g.fillStyle='#8fd3ff';g.font='14px sans-serif';['합참 작전 현황','편대 편성 · 출격 · 귀환','알러트 대기: 4개 편대'].forEach((s,i)=>g.fillText(s,14,58+i*26));g.strokeStyle='#3fa9ff';g.strokeRect(6,6,w-12,h-12);});
  const mz=Z+.95;box(.05,.5,.8,blk,dx-.1,1.1,mz);const mon=plane(.74,.44,new THREE.MeshBasicMaterial({map:scr,toneMapped:false}),dx-.13,1.1,mz,-PI/2);box(.05,.3,.05,blk,dx-.06,.88,mz);
  box(.22,.02,.5,blk,dx-.05,.8,Z+.3);
  box(.24,.08,.18,M(0xb3121b,.35,.2),dx-.1,.83,Z-.95);box(.06,.05,.2,M(0x8e0d14,.35,.2),dx-.1,.9,Z-.95);
  const npT=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';for(const sx of[28,60,92,124])starP(g,sx,64,16);g.font='bold 40px sans-serif';g.fillText('합참의장 · 대장',156,60);g.font='24px sans-serif';g.fillStyle='#cfd8e0';g.fillText('합동참모본부',158,100);});
  const np=plane(.7,.18,new THREE.MeshBasicMaterial({map:npT}),dx+.42,.88,Z-.5,PI/2);np.rotation.x=0;box(.06,.16,.7,goldM,dx+.38,.86,Z-.5);
  for(let i=0;i<3;i++)box(.22,.03,.3,M([0xf3f0e7,0xdcd6c6,0x9bb5d0][i],.9,0),dx-.25,.8+i*.03,Z-.35-i*.04);
  HQ.desk={kind:'hqdesk',pos:new THREE.Vector3(dx-.1,1,Z+.6)};HQ.phone={kind:'hqphone',pos:new THREE.Vector3(dx-.1,.95,Z-.95)};
  // 뒤쪽 벽: 태극기 · 장성기(★★★★) · 비행단 문장
  for(const [z,tx] of[[Z+1.9,taegukTex()],[Z-1.9,twoStarTex()]]){const p=cyl(.03,.03,2.7,goldM,8);p.position.set(xw+.7,1.35,z);scene.add(p);const tp=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),goldM);tp.position.set(xw+.7,2.72,z);scene.add(tp);
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1,8,1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.85}));f.position.set(xw+.72,2.05,z+(z<Z?.78:-.78));f.rotation.y=PI/2;if(z<Z)f.scale.x=-1;scene.add(f);
    const ps=f.geometry.attributes.position;for(let i=0;i<ps.count;i++)ps.setZ(i,Math.sin(ps.getX(i)*5)*.05);ps.needsUpdate=true;solid(.4,.06,.4,goldM,xw+.7,.03,z,false);}
  const emT=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#0f2340';g.beginPath();g.arc(w/2,h/2,240,0,PI*2);g.fill();g.strokeStyle='#d6ad45';g.lineWidth=14;g.stroke();
    g.fillStyle='#d6ad45';g.beginPath();g.moveTo(w/2,120);g.lineTo(w/2+40,250);g.lineTo(w/2+190,300);g.lineTo(w/2+40,300);g.lineTo(w/2+70,390);g.lineTo(w/2,350);g.lineTo(w/2-70,390);g.lineTo(w/2-40,300);g.lineTo(w/2-190,300);g.lineTo(w/2-40,250);g.closePath();g.fill();
    g.fillStyle='#fff';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('제11전투비행단',w/2,450);g.font='bold 28px sans-serif';g.fillText('11th FIGHTER WING',w/2,96);});
  plane(1.6,1.6,new THREE.MeshStandardMaterial({map:emT,roughness:.5}),xw+.03,2.6,Z,PI/2);
  // 작전 상황판 (북쪽 벽, 실시간)
  const bc=document.createElement('canvas');bc.width=1024;bc.height=448;const bt=new THREE.CanvasTexture(bc);bt.encoding=THREE.sRGBEncoding;
  solid(6.6,2.9,.12,blk,X-5.6,2.15,zb+.07,false);const bp=plane(6.3,2.7,new THREE.MeshBasicMaterial({map:bt,toneMapped:false}),X-5.6,2.15,zb+.14,0);
  hqBoard={c:bc,tex:bt,t:-1e9};HQ.board={kind:'hqboard',pos:new THREE.Vector3(X-5.6,1.8,zb+.2)};
  // 회의 탁자 · 의자
  solid(4.4,.06,1.5,woodM,X-5.6,.75,Z-2.4,true);solid(4,.7,.08,darkW,X-5.6,.38,Z-2.4);
  for(const sz of[-1,1])for(let i=0;i<3;i++){const g=new THREE.Group();g.position.set(X-7+i*1.4,0,Z-2.4+sz*1.1);g.rotation.y=sz>0?0:PI;scene.add(g);box(.5,.1,.5,leatherM,0,.48,0,g);box(.5,.6,.08,leatherM,0,.82,.26,g);box(.05,.45,.05,stl,0,.24,0,g);}
  // 소파 · 탁자 (창가)
  solid(2.6,.45,.85,M(0x4a3428,.7,.05),X-5.6,.23,Z+3.4,true);solid(2.6,.6,.2,M(0x4a3428,.7,.05),X-5.6,.65,Z+3.0,false);for(const sx of[-1,1])solid(.2,.6,.85,M(0x4a3428,.7,.05),X-5.6+sx*1.3,.4,Z+3.4,false);
  solid(1.4,.06,.7,glassM,X-5.6,.45,Z+4.6,true);solid(1.2,.4,.06,stl,X-5.6,.22,Z+4.6,false);
  // 책장 (칸막이 벽)
  solid(.45,2.4,3.4,woodM,xp-.25,1.2,Z-3.9,true);for(let r=0;r<4;r++){for(let i=0;i<10;i++){const h=.3+Math.random()*.08;box(.3,h,.22,M([0x7a1d1d,0x23324a,0x2f4a2a,0x6e5b3a,0x1f1f24][(i+r)%5],.8,0),xp-.3,.25+r*.55+h/2,Z-5.4+i*.3);}}
  // 화분 · 벽시계
  for(const [x,z] of[[xw+.6,zf-.6],[xp-.6,zf-.6],[xw+.6,zb+.6]]){const p=cyl(.28,.22,.55,M(0x3d3d3d,.6,.2),12);p.position.set(x,.28,z);scene.add(p);const l=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),M(0x2f6b2f,.9,0));l.position.set(x,1.1,z);l.scale.set(1,1.5,1);scene.add(l);extBoxes.push([x-.35,x+.35,z-.35,z+.35]);}
  const clk=new THREE.Mesh(new THREE.CircleGeometry(.32,24),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.beginPath();g.arc(64,64,62,0,PI*2);g.fill();g.strokeStyle='#222';g.lineWidth=5;g.stroke();g.fillStyle='#222';for(let i=0;i<12;i++){const a=i*PI/6;g.fillRect(64+Math.cos(a)*50-2,64+Math.sin(a)*50-2,4,4);}g.lineWidth=4;g.beginPath();g.moveTo(64,64);g.lineTo(64,28);g.moveTo(64,64);g.lineTo(90,70);g.stroke();})}));
  clk.position.set(xp-.01,3.2,Z+3.4);clk.rotation.y=-PI/2;scene.add(clk);
  // 로비: 안내 데스크 · 비행단 표어
  solid(3,1.05,.7,woodM,X+8.2,.53,Z-3.2,true);solid(3.1,.05,.8,darkW,X+8.2,1.07,Z-3.2,false);
  plane(7,1.2,new THREE.MeshBasicMaterial({map:canvasTex(1024,176,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';g.font='bold 74px sans-serif';g.textAlign='center';g.fillText('제11전투비행단 본부',w/2,82);g.fillStyle='#cfd8e0';g.font='bold 44px sans-serif';g.fillText('영공 수호 · 필승 공군',w/2,146);})}),X+8.2,2.8,zb+.04,0);
  plane(1.3,.5,new THREE.MeshBasicMaterial({map:canvasTex(256,96,(g,w,h)=>{g.fillStyle='#14233a';g.fillRect(0,0,w,h);g.fillStyle='#e9c75a';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText('합참의장실 ★★★★',w/2,62);})}),xp+.22,2.9,Z,PI/2);
  // 바깥: 현판 · 국기 게양대
  {const t=textPlane('제11전투비행단 본부',10,1.3,'#14233a','#fff');t.position.set(X+8.2,3.45,zf+T+.02);scene.add(t);}
  for(const [fx,tx] of[[X-4,taegukTex()],[X,twoStarTex()]]){const pole=cyl(.07,.09,10,stl,8);pole.position.set(fx,5,zf+8);scene.add(pole);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(3,2,10,1),new THREE.MeshStandardMaterial({map:tx,side:THREE.DoubleSide,roughness:.8}));fl.position.set(fx+1.55,8.8,zf+8);scene.add(fl);FLAGS.push(fl);}
  pave(X+8.2,zf+7,3,14,M(0xbdb7aa,.85,0),.012);
  // 웅장한 외관: 본관 2·3층 + 중앙 탑(문장) + 좌우 날개동 + 정문 포치(흰 기둥) + 앞 광장 (제102전투비행대대 본부와 마주봄)
  {const wt=canvasTex(512,256,(g,W,Hh)=>{g.fillStyle='#ddd6c8';g.fillRect(0,0,W,Hh);for(let i=0;i<10;i++)for(let j=0;j<2;j++){const px=i*W/10+9,py=j*Hh/2+20,ww=W/10-18,hh=Hh/2-44;g.fillStyle='#2b3946';g.fillRect(px,py,ww,hh);g.fillStyle='rgba(170,200,225,.38)';g.fillRect(px+2,py+2,ww/2-3,hh-4);g.fillStyle='#b9b1a1';g.fillRect(px-4,py+hh,ww+8,7);}stain(g,W,Hh,8,'rgba(90,85,75,A)',.1);},[3,1]);
    const um=M(0xffffff,.85,.05,{map:wt}),rm=M(0x8d8a84,.9,0),cm=M(0xefe9dd,.55,.05),W0=2*W2+2*T,D0=2*D2+2*T,UH=7;
    solid(W0,UH,D0,[um,um,rm,rm,um,um],X,H+.25+UH/2,Z,false);solid(W0+1.6,.7,D0+1.6,rm,X,H+.25+UH+.2,Z,false);solid(W0+.8,.35,D0+.8,cm,X,H+.3,Z,false);
    const TW=11,TH=8;solid(TW,TH,D0+.4,[um,um,rm,rm,um,um],X+8.2,H+.25+UH+TH/2,Z,false);solid(TW+1.4,.8,D0+1.8,rm,X+8.2,H+UH+TH+.6,Z,false);
    for(const sz of[1,-1])plane(5.2,5.2,new THREE.MeshStandardMaterial({map:emT,roughness:.5}),X+8.2,H+UH+TH/2+.4,Z+sz*(D0/2+.22),sz>0?0:PI);
    {const fp=cyl(.08,.1,7,stl,8);fp.position.set(X+8.2,H+UH+TH+4.4,Z);scene.add(fp);const fl=new THREE.Mesh(new THREE.PlaneGeometry(3,2,10,1),new THREE.MeshStandardMaterial({map:taegukTex(),side:THREE.DoubleSide,roughness:.8}));fl.position.set(X+9.75,H+UH+TH+6.6,Z);scene.add(fl);FLAGS.push(fl);}
    bldg(X-26,Z+.5,22,15,3,0,'비행단 본부 · 작전처',0xddd6c8);bldg(X+26,Z+.5,22,15,3,0,'비행단 본부 · 정보통신처',0xddd6c8);
    // 정문 포치: 지붕 슬래브 + 흰 원기둥 4개 + 계단
    solid(11,.55,6.4,cm,X+8.2,5.4,zf+T+3.2,false);solid(11.6,.3,7,rm,X+8.2,5.8,zf+T+3.2,false);
    for(const cx of[-4.4,-1.6,1.6,4.4]){const c=cyl(.36,.4,5.1,cm,16);c.position.set(X+8.2+cx,2.6,zf+T+5.9);c.castShadow=true;scene.add(c);box(.95,.3,.95,cm,X+8.2+cx,.15,zf+T+5.9);extBoxes.push([X+8.2+cx-.45,X+8.2+cx+.45,zf+T+5.45,zf+T+6.35]);}
    for(let k=0;k<3;k++)solid(12-k*.6,.16,1.1,cm,X+8.2,.08+k*.16,zf+T+7.2-k*.9,false);
    // 광장 · 화단 · 가로등
    pave(X,zf+18,76,34,concMat(76,34),.004);
    for(const sx of[-1,1]){for(const [cx,w] of[[sx*21,12],[sx*32,7]]){solid(w,.5,2.4,M(0x8d8a84,.9,0),X+cx,.25,zf+12,false);const h=box(w-.4,.6,2,M(0x2f5a2c,.95,0),X+cx,.75,zf+12);h.castShadow=true;}
      for(const lz of[zf+6,zf+20,zf+32]){const p=cyl(.07,.09,4.5,stl,8);p.position.set(X+sx*9,2.25,lz);scene.add(p);box(.5,.25,.5,lampM,X+sx*9,4.5,lz);}}
  }
  interact.push(HQ.desk,HQ.phone,HQ.board);}
// 상황판: 편대 상태 · 돌발상황을 1초마다 다시 그림
function hqBoardTick(now){if(!hqBoard||now-hqBoard.t<1000)return;if(Math.hypot(camera.position.x-HQ.x,camera.position.z-HQ.z)>45)return;hqBoard.t=now;
  const g=hqBoard.c.getContext('2d'),w=1024,h=448;g.fillStyle='#061420';g.fillRect(0,0,w,h);g.strokeStyle='#2a6a9a';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);
  g.fillStyle='#e9c75a';g.font='bold 34px sans-serif';g.fillText('작전 상황판 · 제11전투비행단',24,48);const d=new Date();g.fillStyle='#8fd3ff';g.font='bold 26px monospace';g.textAlign='right';g.fillText(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`,w-24,46);g.textAlign='left';
  let y=96;const E=EV.cur;
  if(E){g.fillStyle=Math.floor(now/500)%2?'#ff4a3a':'#7a1a14';g.fillRect(16,y-30,w-32,42);g.fillStyle='#fff';g.font='bold 26px sans-serif';g.fillText(`🚨 ${E.t} — ${E.st==='wait'?`비상출격 명령 대기 (${Math.max(0,Math.ceil(E.left))}초)`:'알러트 편대 대응 중'}`,28,y);y+=48;}
  else{g.fillStyle='#4fd18b';g.font='bold 24px sans-serif';g.fillText(`● 영공 이상 없음 · 돌발상황 대응 ${EV.ok}건 성공 / ${EV.miss}건 실패`,28,y);y+=44;}
  g.font='22px sans-serif';
  for(const F of FLIGHTS){if(y>h-20)break;const act=F.st!=='park';if(!act&&!F.alert)continue;const fu=fuel(F);g.fillStyle=F.st==='dep'&&F.holdGo&&!F.goCmd&&F.order[0].waitG==='go'?'#f2c230':act?'#cfe8ff':'#6f8799';
    g.fillText(`${F.alert?'ALERT':'✈'} ${F.cs} ${F.type}×${F.jets.length} · ${F.alert&&!act?'5분 대기':MIS[F.mis].s} — ${fstate(F)}${fu!=null?` · 연료 ${fu}%`:''}`.slice(0,64),28,y);y+=34;}
  if(FLIGHTS.every(F=>F.alert||F.st==='park')){g.fillStyle='#6f8799';g.fillText('작전 중인 편대 없음 — 책상의 지휘 단말기(E / K)에서 편대를 편성하세요',28,y);}
  hqBoard.tex.needsUpdate=true;}
function maybeReady(){if(!jetOK||!(fleetOK||fleetFail)||ready)return;
  // 템플릿: 종류별로 대표 무장을 원점 중심으로 복제
  for(const t in W){
    if(!STORE[W[t].tpl])continue;
    const src=STORE[W[t].tpl], c=centerOf(src), g=new THREE.Group(), k=src.clone(true);
    k.visible=true; k.position.sub(c); g.add(k);
    const bb=new THREE.Box3().setFromObject(g); W[t].h=(bb.max.y-bb.min.y)/2; W[t].len=bb.max.z-bb.min.z; W[t].w=bb.max.x-bb.min.x;
    TPL[t]=g;
  }
  // 고스트
  for(const t in TPL){const g=TPL[t].clone(true);g.traverse(m=>{if(m.isMesh){m.material=ghostM;m.castShadow=false;}});g.visible=false;scene.add(g);GHOSTT[t]=g;}
  for(const n in STORE){ if(n[0]==='@')continue; const g=STORE[n].clone(true); g.traverse(m=>{ if(m.isMesh){ m.material=ghostM; m.castShadow=false; m.receiveShadow=false; } }); g.visible=false; scene.add(g); GHOST[n]=g; }
  // 스테이션
  STA=STA_DEF.map(([id,name,kind,map])=>{ const first=STORE[Object.values(map)[0]], pos=centerOf(first);
    const s={id,name,kind,map,allow:Object.keys(map).filter(t=>STORE[map[t]]),pos,isSta:true,ac:'F15E',key:'F15E:'+id};
    s.dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),dotM); s.dot.position.copy(pos); s.dot.visible=false; scene.add(s.dot); return s; });
  if(fleetRoot)for(const k in BOMBERS){if(k==='F22'||k==='F35')continue;const B=BOMBERS[k];B.slots.forEach(q=>{const rc=Math.cos(B.ry||0),rs=Math.sin(B.ry||0),pos=new THREE.Vector3(B.x+q.x*rc+q.z*rs,q.cy!==undefined?q.cy:q.top-.2,B.z-q.x*rs+q.z*rc);
    const s={id:q.id,name:q.name,kind:'bay',allow:q.allow,pos,cy:q.cy,top:q.top,isSta:true,ac:k,key:k+':'+q.id};
    s.dot=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),dotM);s.dot.position.copy(pos);s.dot.visible=false;scene.add(s.dot);STA.push(s);});}
  interact.push(...STA);
  // 카트 (엄체호 왼쪽 벽을 따라 + 뒤쪽 Mk 폭탄)
  cart('AIM9',-10.6,-10);cart('AIM120',-10.6,-5.4);cart('GBU12',-10.6,-.9);cart('GBU24',-10.6,3.9);cart('TANK',-10.6,9.6);
  if(TPL.MK82)cart('MK82',-5.5,-15.5);if(TPL.MK84)cart('MK84',5.5,-15.5);
  // 모든 F-15K = 07호 엄체호 기체(고정밀)와 똑같은 외형. 멀리 있을 때만 가벼운 모델로 바꿔 그려서 속도 유지
  {const af=(jetRoot.getObjectByName('F-15E')||jetRoot).getObjectByName('airframe');if(af){const L=new THREE.LOD(),hi=af.clone(true),lo=lodTpl.clone(true);hi.visible=lo.visible=true;L.addLevel(hi,0);L.addLevel(lo,LOWDEV?140:260);L.visible=false;F15T=L;}}
  placeFleet(F15T||lodTpl,fleetRoot);
  regAir('f15e',jetRoot);
  rot07();setTimeout(captureEnv,200);
  ready=true; $('go').textContent='사령관실 입실'; autoStart();
}
function rot07(){const G=new THREE.Group();G.rotation.y=R07;G.position.z=DZ07;const skip=new Set([camera]);UNITS.forEach(U=>skip.add(U.J.g));FLIGHTS.forEach(F=>F.jets.forEach(J=>skip.add(J.g)));VEH.forEach(v=>skip.add(v.g));Object.values(GHOSTT).forEach(g=>skip.add(g));
  const bb=new THREE.Box3(),sz=new THREE.Vector3(),m4=new THREE.Matrix4(),p=new THREE.Vector3();
  for(const o of scene.children.slice()){if(skip.has(o)||o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight||o.isCamera)continue;if(!in07L(o.position.x,o.position.z))continue;
    if(o.isInstancedMesh){if(!o.count||!o.frustumCulled)continue;   // 연기 · 불꽃 입자 묶음(처음엔 0개)은 07 엄체호와 상관없음 — 예전엔 여기 딸려 들어가 입자가 엉뚱한 곳(회전 · 이동된 자리)에 그려졌음
      let ok=true;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);p.setFromMatrixPosition(m4);if(!in07L(p.x,p.z)){ok=false;break;}}if(!ok)continue;}
    else{bb.setFromObject(o);if(!bb.isEmpty()){bb.getSize(sz);if(sz.x>130||sz.z>130)continue;}}
    G.add(o);}
  scene.add(G);G.updateMatrixWorld(true);
  for(const it of interact)if(it.pos&&!it.J&&in07L(it.pos.x,it.pos.z))it.f07=true;
  ROT07=true;}
function cart(type,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const len=Math.max(4.1,W[type].len+.4),cm=M(0xd8a31c,.5,.25),dk=M(0x262626,.85,.1);
  box(1.3,.1,len,cm,0,.5,0,g);box(.08,.08,len,cm,-.6,.6,0,g);box(.08,.08,len,cm,.6,.6,0,g);
  for(const sx of[-.55,.55])for(const sz of[-len/2+.3,len/2-.3]){const w=cyl(.17,.17,.12,dk,14);w.rotation.z=PI/2;w.position.set(sx,.17,sz);g.add(w);box(.06,.28,.06,cm,sx,.36,sz,g);}
  // 받침대(크래들)
  for(const sz of[-len/4,len/4])box(1.1,.12,.18,M(0x3a3d42,.7,.3),0,.6,sz,g);
  const slots=type==='AIM9'?[-.36,0,.36]:(type==='AIM120'||type==='GBU12')?[-.33,.33]:[0];
  slots.forEach(ix=>{const m=buildWeapon(type);m.position.set(ix,.66+W[type].h,0);g.add(m);});
  box(.06,2.2,.06,dk,.68,1.1,0,g);
  const s=sign(W[type].short,W[type].ko);s.position.set(.72,2.35,0);s.rotation.y=PI/2;g.add(s);
  shadows(g);blob(x,z,1.9,len+.8,.45);
  interact.push({kind:'cart',type,pos:new THREE.Vector3(x+.8,.9,z)});
  boxes.push([x-.75,x+.75,z-len/2,z+len/2]);
}
/* 아이패드 · 아이폰 · 맥 사파리: three r128의 GLTFLoader는 사파리에서도 ImageBitmap으로 텍스처를 읽는데, 사파리는 이 방식의 옵션을 무시해
   도장 텍스처가 빈(검은) 그림으로 올라감 → 기체가 통째로 시커멓게 보임. 최신 three.js처럼 사파리에선 일반 이미지 로더를 쓰게 한다. */
try{const ua=navigator.userAgent;if(/^((?!chrome|android).)*safari/i.test(ua)||/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1))window.createImageBitmap=undefined;}catch(e){}
function loadGLB(urls,ok,key,fail,i=0){
  new THREE.GLTFLoader().load(urls[i],ok,
    x=>{if(x.total){LP[key]=x.loaded/x.total;if(!ready)$('go').textContent=`기체 불러오는 중… ${Math.round((LP.a+LP.b)/2*100)}%`;}},
    e=>{if(i+1<urls.length)loadGLB(urls,ok,key,fail,i+1);else fail(e);});}
loadGLB(MODEL_URLS,onModel,'a',e=>{$('go').textContent='기체 모델을 불러오지 못했습니다';console.error(e);});
loadGLB(FLEET_URLS,onFleet,'b',e=>{console.error(e);fleetFail=true;LP.b=1;maybeReady();});
loadGLB(EXTRA_URLS,g=>{const f=()=>{if(!ready)return setTimeout(f,300);try{placeExtra(g.scene);}catch(e){console.error(e);}};f();},'c',e=>console.error(e));
const EXTRA_COLL={"uh60":[[1,2,2,3,0.0],[1,2,3,4,0.51],[-2,-1,2,3,0.0],[-2,-1,3,4,0.51],[0,1,-7,-6,0.0],[0,1,-6,-5,0.56],[-1,0,-7,-6,0.0],[-1,0,-6,-5,0.56],[0,1,3,4,0.56],[-1,0,3,4,0.56],[0,1,1,2,0.57],[1,2,1,2,0.66],[1,2,0,1,0.66],[-2,-1,1,2,0.66],[-2,-1,0,1,0.66],[-1,0,1,2,0.57],[-1,0,-9,-8,1.2],[0,1,-9,-8,1.2],[-1,0,-8,-7,1.05],[-3,-2,-8,-7,1.69],[-3,-2,-9,-8,1.7],[0,1,-8,-7,1.05],[2,3,-8,-7,1.69],[2,3,-9,-8,1.7],[-2,-1,-8,-7,1.69],[-2,-1,-9,-8,1.7],[1,2,-8,-7,1.69],[1,2,-9,-8,1.7],[-1,0,-5,-4,0.71],[-1,0,-3,-2,0.64],[-2,-1,-1,0,0.69],[-1,0,-1,0,0.58],[-1,0,-4,-3,0.69],[-1,0,-2,-1,0.58],[-1,0,5,6,0.64],[-1,0,4,5,0.57],[-2,-1,4,5,0.69],[-2,-1,-2,-1,0.86],[0,1,5,6,0.64],[-1,0,0,1,0.58],[-1,0,2,3,0.57],[0,1,-4,-3,0.69],[0,1,4,5,0.57],[1,2,4,5,0.69],[0,1,-3,-2,0.64],[0,1,-5,-4,0.71],[0,1,-2,-1,0.58],[0,1,-1,0,0.58],[1,2,-1,0,0.69],[0,1,2,3,0.57],[1,2,-2,-1,0.86],[0,1,0,1,0.58],[1,2,5,6,1.08],[-2,-1,5,6,1.08]],"ah64":[[-1,0,6,7,0.67],[0,1,6,7,0.68],[0,1,5,6,0.46],[0,1,4,5,0.0],[-1,0,4,5,0.0],[-1,0,5,6,0.46],[-1,0,3,4,0.91],[-2,-1,2,3,0.72],[-2,-1,1,2,1.63],[-2,-1,0,1,1.88],[-1,0,1,2,0.81],[-1,0,2,3,0.87],[-1,0,0,1,0.39],[-2,-1,-1,0,1.87],[-1,0,-1,0,0.53],[0,1,0,1,0.39],[0,1,8,9,1.48],[0,1,7,8,1.3],[-1,0,8,9,1.48],[-1,0,7,8,1.3],[0,1,-1,0,0.55],[1,2,0,1,1.88],[1,2,-1,0,1.87],[-2,-1,3,4,0.74],[-3,-2,2,3,0.72],[-3,-2,3,4,0.74],[-3,-2,1,2,1.58],[2,3,3,4,0.93],[2,3,2,3,0.97],[2,3,1,2,1.59],[1,2,3,4,0.75],[1,2,2,3,0.72],[-1,0,-3,-2,0.37],[0,1,-3,-2,0.37],[0,1,-2,-1,0.51],[-1,0,-2,-1,0.51],[-1,0,-7,-6,0.51],[0,1,-7,-6,0.51],[-1,0,-8,-7,0.0],[0,1,-5,-4,1.32],[-1,0,-4,-3,0.59],[-1,0,-6,-5,0.56],[0,1,2,3,0.84],[0,1,3,4,0.92],[0,1,1,2,0.81],[1,2,1,2,1.63],[1,2,-7,-6,1.25],[1,2,-8,-7,1.22],[0,1,-8,-7,0.0],[-2,-1,-7,-6,1.25],[-2,-1,-8,-7,1.22],[1,2,4,5,0.0],[-2,-1,4,5,0.0],[-2,-1,5,6,1.07],[0,1,-6,-5,0.55],[1,2,5,6,1.13],[-2,-1,6,7,1.34],[-1,0,-5,-4,1.37],[0,1,-4,-3,0.62]],"ch47":[[-1,0,8,9,0.92],[0,1,8,9,0.91],[-2,-1,4,5,0.0],[-2,-1,2,3,0.89],[-2,-1,0,1,0.9],[-2,-1,-2,-1,0.87],[-2,-1,6,7,0.87],[-2,-1,7,8,0.87],[-2,-1,-1,0,0.87],[-2,-1,1,2,0.87],[-2,-1,3,4,0.0],[1,2,4,5,0.0],[1,2,6,7,0.87],[1,2,2,3,0.89],[1,2,3,4,0.0],[1,2,0,1,0.9],[1,2,1,2,0.87],[1,2,-2,-1,0.87],[1,2,-1,0,0.87],[1,2,7,8,0.87],[-2,-1,-4,-3,0.5],[1,2,-4,-3,0.5],[-2,-1,-5,-4,1.3],[-1,0,-5,-4,1.23],[1,2,-5,-4,1.3],[0,1,-5,-4,1.23],[-2,-1,5,6,0.88],[1,2,5,6,0.88],[0,1,6,7,0.86],[-1,0,6,7,0.86],[0,1,0,1,0.86],[-1,0,3,4,0.93],[-2,-1,-3,-2,0.26],[0,1,-3,-2,0.86],[-1,0,-3,-2,0.86],[1,2,-3,-2,0.26],[0,1,7,8,0.86],[-1,0,7,8,0.88],[-2,-1,-6,-5,2.13],[-1,0,-6,-5,2.05],[0,1,-6,-5,2.05],[1,2,-6,-5,2.13],[-1,0,9,10,1.15],[0,1,9,10,1.15],[-2,-1,8,9,1.02],[1,2,8,9,1.02],[0,1,-2,-1,0.86],[0,1,-4,-3,0.86],[-1,0,-4,-3,0.88],[0,1,3,4,0.86],[0,1,1,2,0.86],[0,1,-1,0,0.86],[-1,0,4,5,0.87],[-1,0,5,6,0.86],[-1,0,2,3,0.86],[-1,0,0,1,0.86],[-1,0,-2,-1,0.87],[-1,0,-1,0,0.86],[0,1,4,5,0.86],[0,1,5,6,0.87],[0,1,2,3,0.86]],"c130":[[-1,0,11,12,0.0],[0,1,11,12,0.0],[-2,-1,-3,-2,0.99],[1,2,-3,-2,0.99],[-1,0,-3,-2,0.73],[0,1,-3,-2,0.73],[-2,-1,-4,-3,1.7],[1,2,-4,-3,1.7],[-1,0,-4,-3,1.38],[-1,0,-6,-5,2.04],[-2,-1,-6,-5,2.18],[0,1,-6,-5,2.04],[0,1,-4,-3,1.38],[1,2,-6,-5,2.18],[1,2,4,5,0.93],[2,3,4,5,1.15],[1,2,-2,-1,0.79],[0,1,-2,-1,0.79],[1,2,3,4,0.78],[0,1,3,4,0.78],[2,3,0,1,0.0],[2,3,-1,0,0.8],[2,3,-2,-1,0.82],[1,2,0,1,0.0],[1,2,-1,0,0.78],[2,3,2,3,0.0],[2,3,3,4,0.8],[1,2,2,3,0.0],[0,1,-1,0,0.74],[-1,0,-2,-1,0.79],[-2,-1,-2,-1,0.79],[-3,-2,-2,-1,0.82],[-2,-1,0,1,0.0],[-2,-1,-1,0,0.78],[-1,0,3,4,0.78],[-2,-1,2,3,0.0],[-1,0,-1,0,0.74],[-3,-2,-1,0,0.8],[-3,-2,3,4,0.8],[-2,-1,3,4,0.78],[-2,-1,4,5,0.93],[-3,-2,4,5,1.15],[-3,-2,0,1,0.0],[-3,-2,2,3,0.0],[2,3,1,2,0.0],[-3,-2,1,2,0.0],[-1,0,4,5,0.74],[0,1,4,5,0.74],[0,1,10,11,0.0],[-1,0,10,11,0.0],[-2,-1,10,11,1.0],[1,2,10,11,1.0],[1,2,9,10,1.05],[1,2,8,9,0.97],[-2,-1,8,9,0.97],[-2,-1,11,12,1.12],[1,2,11,12,1.12],[-2,-1,12,13,1.32],[1,2,12,13,1.32],[-1,0,12,13,0.96],[-2,-1,7,8,2.02],[0,1,12,13,0.97],[-2,-1,6,7,1.2],[-1,0,13,14,1.07],[-2,-1,5,6,2.01],[0,1,13,14,1.07],[1,2,7,8,1.03],[1,2,6,7,1.38],[-3,-2,5,6,2.14],[1,2,5,6,1.2],[-1,0,14,15,1.31],[0,1,14,15,1.31],[2,3,5,6,2.14],[-3,-2,6,7,2.17],[2,3,6,7,2.17],[-3,-2,-3,-2,2.06],[2,3,-3,-2,2.06],[-1,0,0,1,0.77],[0,1,0,1,0.77],[-1,0,2,3,0.74],[0,1,2,3,0.74],[-1,0,8,9,0.78],[-1,0,6,7,0.76],[0,1,6,7,0.76],[0,1,8,9,0.78],[-2,-1,13,14,1.96],[1,2,13,14,1.96],[0,1,9,10,0.65],[-1,0,9,10,0.65],[-2,-1,1,2,0.0],[1,2,1,2,0.0]]};
// 헬기 대대(활주로 남쪽, 폭격기 대대 동쪽)
let EXTRA=null;
function placeExtra(root){EXTRA=root;root.updateMatrixWorld(true);const F=n=>root.getObjectByName(n);['c130','uh60','ah64','ch47'].forEach(n=>paintUp(n,F(n),n==='c130'));
  // C-130은 계류장에서 뺌 (그 자리에 C-5 갤럭시)
  const hel=(n,x,z,ry,bl)=>{const s=F(n);if(!s)return null;const g=putAc(s,EXTRA_COLL[n],x,z,ry,{blob:bl});g.userData.type=n;return g;};
  HELI_SPOTS.forEach(([n,x,z])=>{const g=hel(n,x,z,PI,n==='ch47'?[8,22]:[5,15]);if(g)heliAdd(n,x,z,g);});
  cmdLast='';}
// ---- 헬기 출격: 로터 회전(반투명 원판) → 수직 이륙 → 기지 남쪽 훈련 비행 → 원래 패드로 착륙
const HELIS=[],HELI_CS={uh60:'블랙호크',ah64:'데몬',ch47:'빅윈드'},HELI_NM={uh60:'UH-60',ah64:'AH-64',ch47:'CH-47'},HELI_R={uh60:8.2,ah64:7.3,ch47:9.1},HELI_V={uh60:62,ah64:68,ch47:66};
let rotTex=null;
function heliAdd(n,x,z,g){const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new THREE.Vector3()),R=HELI_R[n],top=b.max.y-.25;
  if(!rotTex)rotTex=canvasTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);for(let j=0;j<4;j++){const a=j*PI/2;c.beginPath();c.moveTo(w/2,h/2);c.arc(w/2,h/2,w/2-2,a,a+.55);c.closePath();c.fillStyle='rgba(20,20,20,.42)';c.fill();}c.beginPath();c.arc(w/2,h/2,w/2-2,0,PI*2);c.fillStyle='rgba(30,30,30,.16)';c.fill();});
  const k=HELIS.filter(q=>q.n===n).length+1,H={n,x,z,g,st:'park',t:0,rpm:0,hd:PI,v:0,w:0,y:0,k,no:`${HELI_NM[n]} ${k}호기`,cs:`${HELI_CS[n]} ${k}`,discs:[]};g.rotation.order='YXZ';
  const dm=new THREE.MeshBasicMaterial({map:rotTex,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const off=Math.max(5,sz.z/2-R),zs=n==='ch47'?[off,-off]:[0];
  zs.forEach((dz,i)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(R,40),dm);d.rotation.x=-PI/2;const p=new THREE.Vector3(x,top+(n==='ch47'&&i===1?.6:0),z+dz);g.worldToLocal(p);d.position.copy(p);d.visible=false;g.add(d);H.discs.push(d);});
  HELIS.push(H);}
const heliRoute=H=>{const x=H.x,z=H.z;return [[x+20,z+250,80],[x+700,1700,280],[2600,3600,320],[-2400,3900,320],[-3200,1900,260],[x-300,z+900,150],[x,z+320,45],[x,z,15]];};
const heliSt=H=>({park:'주기 · 출격 가능',spin:H.t<0?'출격 대기':'시동 · 로터 회전',up:'이륙 · 제자리 비행',fly:H.W&&H.wi>=H.W.length-3?'기지로 복귀 중':'훈련 비행 중',hover:'패드 위 제자리 비행',down:'착륙 중',cool:'착륙 · 로터 정지 중'}[H.st]);
function heliGo(H,delay=0){if(!H)return;if(H.st==='park'){const n=HELIS.filter(q=>q.st==='spin'&&q.t<20).length;H.ao=(HELIS.indexOf(H)%5)*25;H.st='spin';H.t=-(delay||n*15);H.rpm=0;H.y=0;H.v=0;H.hd=PI;radio(H.cs,'엔진 시동. 로터 회전 시작.');}
  else if(H.st==='fly'&&H.wi<H.W.length-3){H.wi=H.W.length-3;radio(H.cs,'귀환 지시 접수. 기지로 복귀한다.');}}
function heliTick(dt){for(const H of HELIS){if(H.st==='park')continue;H.t+=dt;const g=H.g,P=g.position;let acc=0;
  if(H.st==='spin'){H.rpm=Math.max(0,Math.min(1,H.t/25));if(H.t>27){H.st='up';H.t=0;radio(H.cs,`관제탑, ${H.cs} 패드에서 이륙. 기지 남쪽 훈련 공역으로 간다.`);}}
  else if(H.st==='up'){H.y=Math.min(15,H.y+2.2*dt);if(H.y>=15&&H.t>8){if(!H.W){H.W=heliRoute(H);H.wi=0;}const w=H.W[0];let dh=Math.atan2(w[0]-P.x,w[1]-P.z)-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.w=Math.sign(dh)*Math.min(.35,Math.abs(dh));H.hd+=H.w*dt;if(Math.abs(dh)<.05){H.st='fly';H.t=0;H.w=0;}}}
  else if(H.st==='fly'){const last=H.wi===H.W.length-1,w=H.W[H.wi],dx=w[0]-P.x,dz=w[1]-P.z,d=Math.hypot(dx,dz);let dh=Math.atan2(dx,dz)-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));
    H.w=Math.max(-.25,Math.min(.25,dh*.8));H.hd+=H.w*dt;const tv=last?Math.max(2.5,Math.min(HELI_V[H.n],d*.16)):HELI_V[H.n]*(Math.abs(dh)>.8?.6:1),nv=H.v+Math.max(-4*dt,Math.min(3*dt,tv-H.v));acc=(nv-H.v)/dt;H.v=nv;
    const ty=last?Math.min(w[2]+d*.1,H.y):w[2]+(H.wi<H.W.length-2?H.ao||0:0);H.y+=Math.max(-5*dt,Math.min(5*dt,ty-H.y));P.x+=Math.sin(H.hd)*H.v*dt;P.z+=Math.cos(H.hd)*H.v*dt;
    if(last&&d<4){H.st='hover';H.t=0;}else if(!last&&d<150)H.wi++;}
  else if(H.st==='hover'){H.v*=Math.max(0,1-dt);H.w=0;P.x+=(H.x-P.x)*Math.min(1,dt*.8);P.z+=(H.z-P.z)*Math.min(1,dt*.8);let dh=PI-H.hd;dh=Math.atan2(Math.sin(dh),Math.cos(dh));H.hd+=Math.sign(dh)*Math.min(Math.abs(dh),.3*dt);if(H.t>4&&Math.abs(dh)<.02){H.st='down';H.t=0;}}
  else if(H.st==='down'){P.x+=(H.x-P.x)*Math.min(1,dt);P.z+=(H.z-P.z)*Math.min(1,dt);H.y-=(H.y>3?1.8:.7)*dt;if(H.y<=0){H.y=0;H.st='cool';H.t=0;H.v=0;radio(H.cs,'패드 착륙 완료. 엔진 정지.');}}
  else if(H.st==='cool'){H.rpm=Math.max(0,1-H.t/35);if(H.t>36){H.st='park';H.rpm=0;H.W=null;P.set(H.x,0,H.z);H.hd=PI;}}
  P.y=H.y;g.rotation.set(H.st==='fly'?Math.max(-.12,Math.min(.18,.09*H.v/65+acc*.02)):0,H.hd,-Math.max(-.4,Math.min(.4,H.w*1.6)));
  for(const d of H.discs){d.visible=H.rpm>.02;d.material.opacity=Math.min(1,H.rpm*1.1);d.rotation.z+=(4+H.rpm*40)*dt;}}}
// 폭격기 폭탄창 문 (모델에 문이 없어 따로 만듦): 무장 장착 중에는 열리고, 엔진 시동이 걸리면 택싱 전에 닫힘
const PBAY={b52:[[0,-3,5,2.0]],b1b:[[0,2,8,1.8],[0,-7,-2,1.8]],b2:[[-1.8,-2,4,1.5],[1.8,-2,4,1.5]]};
function addBay(J){const g=J.g,L=PBAY[J.type];if(!L)return;g.updateMatrixWorld(true);const rc=new THREE.Raycaster(),dm=M(0x34383b,.6,.3),bk=new THREE.MeshBasicMaterial({color:0x050505}),B={d:0,leaves:[],holes:[]};
  for(const [bx,z0,z1,w] of L){const zc=(z0+z1)/2,len=z1-z0,o=g.localToWorld(new THREE.Vector3(bx,-1,zc));rc.set(o,new THREE.Vector3(0,1,0));const hit=rc.intersectObject(g.children[0],true).find(h=>g.worldToLocal(h.point.clone()).y>1.2);if(!hit)continue;
    const yb=g.worldToLocal(hit.point.clone()).y-.03,hole=new THREE.Mesh(new THREE.PlaneGeometry(w,len),bk);hole.rotation.x=PI/2;hole.position.set(bx,yb+.02,zc);hole.visible=false;g.add(hole);B.holes.push(hole);
    for(const s of[-1,1]){const p=new THREE.Group();p.position.set(bx+s*w/2,yb,zc);const l=new THREE.Mesh(new THREE.BoxGeometry(w/2,.06,len),dm);l.position.x=-s*w/4;l.castShadow=true;p.add(l);g.add(p);B.leaves.push([p,s]);}}
  if(B.leaves.length)g.userData.pb=B;}
function bayTick(dt){for(const U of UNITS){const J=U.J,B=J.g.userData.pb;if(!B)continue;const F=U.F,want=F&&F.st==='prep'&&J.engT==null?1:0;if(B.d===want)continue;
  B.d=Math.max(0,Math.min(1,B.d+Math.sign(want-B.d)*dt/5));for(const [p,s] of B.leaves)p.rotation.z=s*1.45*B.d;B.holes.forEach(h=>h.visible=B.d>.02);}}
function heliCrew(){/* 헬기 정비조 · 경계 */}

/* 그 밖의 장비 */
const redM=M(0xb8261f,.5,.3);
[[6.5,-19.2],[8.7,-19.2],[-6,-19.2]].forEach(([x,z])=>{box(1.8,1.1,.7,redM,x,.55,z);box(1.8,.06,.72,M(0x222222,.5,.5),x,.8,z);boxes.push([x-.9,x+.9,z-.35,z+.35]);});
box(1,.9,3,M(0x5d646b,.6,.5),11.9,.45,-12);boxes.push([11.4,12.4,-13.5,-10.5]);
for(const z of[-6,12]){const f=cyl(.12,.12,.6,redM);f.position.set(-12.7,.3,z);scene.add(f);}
/* ---------- 정비 장비 · 소품 ---------- */
const blobT=canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
function blob(x,z,sx,sz,o=.5){const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sz),new THREE.MeshBasicMaterial({map:blobT,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(x,.012,z);scene.add(m);return m;}
blob(0,0,6,21,.55);blob(0,-1.5,15,8,.22);
const chestM=M(0xa8201a,.35,.4),chromeM=M(0xd9dde2,.2,.9),tireM=M(0x1a1a1a,.9,0),gpuY=M(0xd6a41e,.55,.3),liftY=M(0xd8a31c,.5,.3);
function chest(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  box(1.5,1.0,.65,chestM,0,.62,0,g);box(1.5,.55,.55,chestM,0,1.42,-.04,g);box(1.52,.04,.67,M(0x222222,.6,.3),0,1.13,0,g);
  for(let i=0;i<5;i++){box(1.42,.012,.01,M(0x5a0f0b,.5,.3),0,.25+i*.19,.33,g);box(.9,.025,.03,chromeM,0,.32+i*.19,.34,g);}
  for(let i=0;i<3;i++){box(1.42,.012,.01,M(0x5a0f0b,.5,.3),0,1.2+i*.16,.24,g);box(.6,.025,.03,chromeM,0,1.26+i*.16,.25,g);}
  for(const sx of[-.65,.65])for(const sz of[-.25,.25]){const w=cyl(.06,.06,.05,tireM,12);w.rotation.z=PI/2;w.position.set(sx,.06,sz);g.add(w);}
  shadows(g);blob(x,z,.9,1.8,.4);}
chest(12.2,-6.6,-PI/2);chest(12.2,-4.7,-PI/2);boxes.push([11.7,12.6,-7.5,-3.8]);
// 작업대 · 공구판
{const g=new THREE.Group();g.position.set(12.3,0,1.5);g.rotation.y=-PI/2;scene.add(g);
  box(2.4,.06,.8,M(0x8a6a44,.8,0),0,.92,0,g);box(2.4,.04,.75,steelM,0,.3,0,g);
  for(const sx of[-1.1,1.1])for(const sz of[-.33,.33])box(.06,.9,.06,steelM,sx,.45,sz,g);
  box(2.4,1.0,.04,M(0x6f7478,.6,.5),0,1.5,-.4,g);
  for(let i=0;i<9;i++)box(.04,.2+Math.random()*.15,.02,chromeM,-1+i*.25,1.55,-.37,g);
  box(.25,.15,.2,M(0x2c4a7a,.5,.4),.8,1.02,.1,g);box(.4,.25,.3,chestM,-.7,1.07,0,g);
  shadows(g);boxes.push([11.8,12.7,.2,2.8]);}
// 지상 전원 장비(GPU)와 전원 케이블
{const g=new THREE.Group();g.position.set(8.2,0,9.5);g.rotation.y=.35;scene.add(g);
  box(1.3,1.1,2.4,gpuY,0,.95,0,g);box(1.32,.25,2.42,M(0x2a2a2a,.6,.3),0,.42,0,g);
  for(let i=0;i<8;i++)box(.02,.6,.08,M(0x6b5410,.6,.3),.66,1.0,-.9+i*.22,g);
  box(.5,.4,.04,M(0x222831,.4,.5),-.25,1.15,1.21,g);
  for(const sx of[-.6,.6])for(const sz of[-.85,.85]){const w=cyl(.3,.3,.18,tireM,18);w.rotation.z=PI/2;w.position.set(sx,.3,sz);g.add(w);}
  const bar=box(.06,.06,1.4,steelM,0,.35,1.9,g);bar.rotation.x=.25;
  const lb=canvasTex(256,80,(c,w,h)=>{c.fillStyle='#d6a41e';c.fillRect(0,0,w,h);c.fillStyle='#111';c.font='bold 44px sans-serif';c.textAlign='center';c.fillText('지상 전원',w/2,56);});
  const l=new THREE.Mesh(new THREE.PlaneGeometry(.9,.28),new THREE.MeshBasicMaterial({map:lb}));l.position.set(.662,1.25,0);l.rotation.y=PI/2;g.add(l);
  shadows(g);blob(8.2,9.5,2.2,3.2,.45);boxes.push([7.0,9.4,8.0,11.0]);
  const cp=[new THREE.Vector3(7.9,.95,8.4),new THREE.Vector3(7.2,.05,7.7),new THREE.Vector3(4.5,.04,7.2),new THREE.Vector3(2,.04,6.6),new THREE.Vector3(1.1,.5,6.2),new THREE.Vector3(1.0,1.05,6.0)];
  const cb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp),80,.035,8),M(0x151515,.7,0));cb.castShadow=true;scene.add(cb);}
// 바퀴 달린 소화기
function ext(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=cyl(.24,.24,1.0,redM,18);t.position.y=.85;g.add(t);
  const tp=new THREE.Mesh(new THREE.SphereGeometry(.24,16,8,0,PI*2,0,PI/2),redM);tp.position.y=1.35;g.add(tp);box(.08,.14,.08,chromeM,0,1.62,0,g);
  for(const s of[-1,1]){const w=cyl(.22,.22,.08,tireM,16);w.rotation.z=PI/2;w.position.set(s*.32,.22,-.1);g.add(w);}box(.7,.05,.05,steelM,0,.22,-.1,g);
  const h=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0,1.55,.1),new THREE.Vector3(.25,1.3,.28),new THREE.Vector3(.22,.6,.28),new THREE.Vector3(.1,.45,.25)]),20,.022,6),M(0x111111,.8,0));g.add(h);
  shadows(g);blob(x,z,.9,.9,.4);boxes.push([x-.45,x+.45,z-.4,z+.4]);}
ext(10.8,15.6);ext(-11.6,15.6);
// 날개 끝 · 꼬리 안전 콘
const coneM=M(0xff5a14,.6,0),whiteM=M(0xf2f2f2,.6,0);
[[7.3,-1.8],[-7.3,-1.8],[3.6,-12],[-3.6,-12]].forEach(([x,z])=>{const c=cyl(.02,.17,.7,coneM,16);c.position.set(x,.37,z);c.castShadow=true;scene.add(c);const b=cyl(.075,.11,.12,whiteM,16);b.position.set(x,.45,z);scene.add(b);box(.42,.03,.42,coneM,x,.015,z);});
// 무장 리프트(재머)
{const g=new THREE.Group();g.position.set(-11.2,0,-15.8);scene.add(g);
  box(1.1,.35,2.6,liftY,0,.45,0,g);box(1.0,.5,.7,liftY,0,.85,-.9,g);box(.5,.6,.4,M(0x2a2a2a,.6,.4),0,.9,1.0,g);
  const arm=box(.25,.18,2.4,liftY,0,.85,.9,g);arm.rotation.x=-.12;box(.9,.08,.5,steelM,0,1.02,2.0,g);
  for(const sx of[-.5,.5])for(const sz of[-1,.9]){const w=cyl(.2,.2,.16,tireM,14);w.rotation.z=PI/2;w.position.set(sx,.2,sz);g.add(w);}
  const hd=box(.05,.05,1.3,steelM,0,1.1,-1.8,g);hd.rotation.x=-.6;
  shadows(g);blob(-11.2,-15.4,1.6,3.6,.45);boxes.push([-11.8,-10.6,-17.4,-13.2]);}
// 정비 작업대(B-4 스탠드)
{const g=new THREE.Group();g.position.set(9.4,0,-13);g.rotation.y=-.3;scene.add(g);
  box(1.2,.06,1.8,steelM,0,1.8,0,g);
  for(const sx of[-.55,.55])for(const sz of[-.85,.85])box(.06,1.8,.06,liftY,sx,.9,sz,g);
  for(const sx of[-.55,.55]){box(.04,.04,1.8,liftY,sx,2.8,0,g);for(const sz of[-.85,.85])box(.04,1.0,.04,liftY,sx,2.3,sz,g);}
  for(let i=0;i<5;i++)box(1.0,.04,.26,steelM,0,.33*(i+1),.95+(4-i)*.3,g);
  for(const sx of[-.52,.52]){const r=box(.04,.04,2.1,liftY,sx,1.25,1.65,g);r.rotation.x=.72;}
  shadows(g);blob(9.4,-12.5,1.8,3.4,.4);boxes.push([8.5,10.3,-14.3,-10.6]);}
// 엔진 밑 기름받이
for(const x of[-.65,.65])box(.9,.05,1.2,M(0x1d1d1d,.35,.4),x,.025,-8.9);
// 벽 배관 · 전기 박스 · 분전반
const condM=M(0x8d9298,.4,.7);
for(const sx of[-1,1]){for(const y of[2.25,2.45]){const c=cyl(.035,.035,HZ+FZ-1,condM,8);c.rotation.x=PI/2;c.position.set(sx*(HX-.1),y,(FZ-HZ)/2);scene.add(c);}
  for(let z=-17;z<=17;z+=6)box(.12,.32,.26,M(0x7d8389,.5,.5),sx*(HX-.08),2.35,z);}
box(.25,1.6,1.0,M(0x7b8187,.5,.5),HX-.14,1.5,-15);box(.02,1.4,.02,M(0x333333,.5,.5),HX-.27,1.5,-15.2);
box(.1,.16,.16,M(0xc62828,.5,.2),HX-.06,1.6,10);
// 배수 트렌치
{const gt=canvasTex(512,16,(g,w,h)=>{g.fillStyle='#161718';g.fillRect(0,0,w,h);g.fillStyle='#5a5e62';for(let x=0;x<w;x+=6)g.fillRect(x,0,3,h);},[8,1]);
  const dr=new THREE.Mesh(new THREE.PlaneGeometry(HX*2-.2,.35),M(0xffffff,.5,.6,{map:gt}));dr.rotation.x=-PI/2;dr.position.set(0,.008,17.75);scene.add(dr);}
// 표지 · 비상문 · 상태판
function wsign(t1,t2,bg,fg,w,h,x,y,z,ry){const t=canvasTex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=6;g.strokeRect(8,8,W-16,H-16);g.fillStyle=fg;g.textAlign='center';g.font=`bold ${Math.round(H*.4)}px sans-serif`;g.fillText(t1,W/2,H*.52);g.font=`bold ${Math.round(H*.17)}px sans-serif`;g.fillText(t2,W/2,H*.82);});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.45}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);}
wsign('금연','NO SMOKING','#c62828','#fff',1.0,.5,HX-.02,3.0,-9,-PI/2);
wsign('소화기','FIRE EXTINGUISHER','#c62828','#fff',.9,.45,HX-.02,2.2,15.6,-PI/2);
wsign('소화기','FIRE EXTINGUISHER','#c62828','#fff',.9,.45,-HX+.02,2.2,15.6,PI/2);
wsign('청력 보호구 착용','HEARING PROTECTION REQUIRED','#1f5fae','#fff',1.4,.55,HX-.02,3.0,6,-PI/2);
wsign('비상구','EXIT','#1b8a3a','#fff',1.0,.42,8.5,2.65,-HZ+.04,0);
box(1.1,2.2,.12,M(0x5a6068,.5,.6),8.5,1.1,-HZ+.06);box(.12,.04,.06,chromeM,8.9,1.05,-HZ+.14);
{const t=canvasTex(768,480,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#1d2a20';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText('항공기 상태판 · HAS 07',24,50);
    [['기번','80-0007'],['상태','무장 장착 중'],['연료','JP-8 만재'],['작업','무장정비 2인 1조'],['비고','이륙 전 안전핀 확인']].forEach(([a,b],i)=>{const y=128+i*68;g.fillStyle='#555';g.font='30px sans-serif';g.fillText(a,30,y);g.fillStyle='#1f3c8a';g.font='bold 32px "Comic Sans MS",sans-serif';g.fillText(b,200,y);g.strokeStyle='#c8c8c4';g.lineWidth=2;g.beginPath();g.moveTo(24,y+22);g.lineTo(w-24,y+22);g.stroke();});});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.5),new THREE.MeshStandardMaterial({map:t,roughness:.25}));m.position.set(-7.6,2.2,-HZ+.06);scene.add(m);box(2.52,1.6,.04,steelM,-7.6,2.2,-HZ+.02);}

/* 공기 중 먼지 */
const dustN=700,dp=new Float32Array(dustN*3);for(let i=0;i<dustN;i++){dp[i*3]=(Math.random()-.5)*24;dp[i*3+1]=.3+Math.random()*8.5;dp[i*3+2]=-19+Math.random()*38;}
const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const dotT=canvasTex(32,32,g=>{const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);});
scene.add(new THREE.Points(dg,new THREE.PointsMaterial({size:.03,map:dotT,transparent:true,opacity:.55,color:0xfff2dc,depthWrite:false,blending:THREE.AdditiveBlending})));
function updateDust(dt,now){for(let i=0;i<dustN;i++){dp[i*3]+=Math.sin(now*.0002+i)*dt*.05;dp[i*3+1]+=Math.sin(now*.00031+i*1.7)*dt*.04;dp[i*3+2]+=Math.cos(now*.00017+i)*dt*.05;}dg.attributes.position.needsUpdate=true;}

/* 실제 엄체호 내부를 찍어 반사 환경맵으로 사용 (문이 열리고 닫힐 때마다 다시 찍음) */
let envInside=envTex;scene.environment=envTex;
function captureEnv(){try{
  // 8비트 RGBA: 아이패드 · 휴대폰에서도 렌더 가능 (반정밀 RGB 큐브맵은 일부 기기에서 통째로 까맣게 찍혀 기체가 시커멓게 됨)
  const rt=new THREE.WebGLCubeRenderTarget(256,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const cc=new THREE.CubeCamera(.1,150,rt);cc.position.set(0,4.5,2+DZ07);scene.add(cc);
  const tm=renderer.toneMapping,jv=jetRoot&&jetRoot.visible;renderer.toneMapping=THREE.NoToneMapping;if(jetRoot)jetRoot.visible=false;
  cc.update(renderer,scene);renderer.toneMapping=tm;if(jetRoot)jetRoot.visible=jv;scene.remove(cc);
  // 찍힌 환경맵이 거의 까맣다면(그래픽 칩이 렌더를 거부 · 컨텍스트 손실 중) 기본 환경맵을 그대로 씀
  let lit=0;try{const px=new Uint8Array(16*16*4);for(let f=0;f<6;f++){renderer.readRenderTargetPixels(rt,120,120,16,16,px,f);for(let i=0;i<px.length;i+=4)lit+=px[i]+px[i+1]+px[i+2];}}catch(e){lit=999;}
  if(lit<60){rt.dispose();if(envInside!==envTex){const o=envInside;envInside=envTex;if(o)o.dispose();}return;}
  const pm=new THREE.PMREMGenerator(renderer),old=envInside;envInside=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();if(old&&old!==envTex)old.dispose();
}catch(e){console.warn(e);}}
captureEnv();
/* 그래픽 칩이 잠깐 리셋되면(WebGL 컨텍스트 손실 — 무거운 로딩 중 인텔 내장 그래픽에서 흔함) 반사용 환경맵이 지워져
   금속·도장면이 시커멓게 보임. 복구되는 즉시 하늘 · 실내 · 기본 환경맵을 다시 찍는다. */
renderer.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>{try{
  const oldE=envTex;if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);envTex=pm.fromScene(new THREE.RoomEnvironment(),.04).texture;pm.dispose();}
  if(envInside===oldE)envInside=envTex;makeSkyEnv();captureEnv();
  scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true);});
}catch(e){console.warn(e);}},60));

// 바퀴 고임목
for(const [x,z] of [[1.6,-1.9],[-1.6,-1.9],[0,5.7]]){ box(.5,.18,.22,M(0xe3b21f,.7,0),x,.09,z-.45); box(.5,.18,.22,M(0xe3b21f,.7,0),x,.09,z+.45); }

/* ---------- 상태 ---------- */
const st={mi:0,loaded:{},held:null,heldMesh:null,started:false,t0:0,doneAt:0,playing:false};
let yaw=Math.atan2(8,15),pitch=-.12;const pos=new THREE.Vector3(15,1.7,-8);let crouch=false,eyeH=1.7,floorY=0,travelOpen=false;
const headH=()=>crouch?.9:1.85;
const keys={};let eDown=false,prog=0,cur=null,curT=null,locked=false,fallback=false,drag=false,bob=0;

/* 소리 */
let windG=null,ac=null,master=null,wetG=null,doorG=null,stepBuf=null,lastStep=0,jetG=null,runK=0,NB=null,CRK=null,VOICES=[],vehV=null,SIMT=0;
function initAudio(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  master=ac.createGain();master.gain.value=.9;const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master.connect(comp);comp.connect(ac.destination);
  const conv=ac.createConvolver(),len=ac.sampleRate*2.2|0,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}conv.buffer=ir;
  wetG=ac.createGain();wetG.gain.value=.18;master.connect(conv);conv.connect(wetG);wetG.connect(comp);
  // 백색 잡음 · 갈색 잡음 · 애프터버너 파열음(간헐 펄스)
  NB=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);{const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const BB=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);{const d=BB.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5;}}
  CRK=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=CRK.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(Math.random()<.0035)v=(Math.random()*2-1)*(.6+Math.random()*.8);v*=.86;d[i]=v+(Math.random()*2-1)*.05;}}
  const bed=(buf,gain,freq,dest)=>{const s=loopSrc(buf),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=ac.createGain();g.gain.value=gain;s.connect(f).connect(g).connect(dest);return g;};
  windG=bed(BB,.02,300,master);doorG=bed(BB,0,150,master);jetG=ac.createGain();
  stepBuf=ac.createBuffer(1,ac.sampleRate*.08|0,ac.sampleRate);{const sd=stepBuf.getChannelData(0);for(let i=0;i<sd.length;i++)sd[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.011));}
  for(let i=0;i<3;i++)VOICES.push(mkVoice());vehV=mkVehVoice();}
function loopSrc(buf,rate=1){const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.start(0,Math.random()*(buf.duration-.1));return s;}
// 전투기 한 대의 소리: 굉음(저역 잡음) · 울림 · 애프터버너 파열음 · 압축기 고음(휘파람). 거리·방향·도플러·음속 지연을 반영
function mkVoice(){const out=ac.createGain();out.gain.value=0;const pan=ac.createStereoPanner?ac.createStereoPanner():null,sum=ac.createGain();out.connect(sum);const dl=ac.createDelay(.2);dl.delayTime.value=.005;const rg=ac.createGain();rg.gain.value=.55;out.connect(dl).connect(rg).connect(sum);
  if(pan){sum.connect(pan);pan.connect(master);}else sum.connect(master);
  const V={out,pan,dl,J:null};const lane=(buf,rate,type,f,q)=>{const s=loopSrc(buf,rate),fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=ac.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(out);return {s,fl,g};};
  V.roar=lane(NB,1,'lowpass',700);V.rum=lane(NB,.5,'lowpass',120);V.crk=lane(CRK,1,'bandpass',900,.6);
  V.wo=ac.createOscillator();V.wo.type='sine';V.wo.frequency.value=2400;V.wg=ac.createGain();V.wg.gain.value=0;V.wo.connect(V.wg).connect(out);V.wo.start();
  V.wo2=ac.createOscillator();V.wo2.type='triangle';V.wo2.frequency.value=1250;V.wg2=ac.createGain();V.wg2.gain.value=0;V.wo2.connect(V.wg2).connect(out);V.wo2.start();return V;}
function mkVehVoice(){const out=ac.createGain();out.gain.value=0;out.connect(master);const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=42;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=220;o.connect(f).connect(out);o.start();
  const n=loopSrc(NB,.6),nf=ac.createBiquadFilter();nf.type='lowpass';nf.frequency.value=500;const ng=ac.createGain();ng.gain.value=.25;n.connect(nf).connect(ng).connect(out);return {out,o};}
// 발소리: 군화 뒤꿈치의 둔탁한 저음 + 밑창이 콘크리트를 긁는 짧은 고음
function indoor(x,z){if(ROT07)[x,z]=to07(x,z);for(const S of SHELTERS){const [lx,lz]=shL(S,x,z);if(Math.abs(lx)<HX&&lz>-HZ&&lz<FZ)return true;}for(const H of BH)if(Math.abs(x-H.x)<(H.ex?H.ex[0]:H.W/2)&&Math.abs(z-H.z)<(H.ex?H.ex[1]:H.D/2))return true;const [lx,lz]=toAL(x,z);return Math.abs(lx)<60&&lz>-13.6&&lz<14;}
function surface(x,z){if(x>-1150&&x<-650&&z>-855&&z<-425)return 'gravel';if(indoor(x,z))return 'conc';if(Math.abs(z-RWZ)<RWW/2+8||Math.abs(z-RWZ2)<RWW/2+8)return 'conc';for(const r of PAVES)if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return 'conc';return 'grass';}
function step(run){if(!ac)return;const t=ac.currentTime,sf=surface(pos.x,pos.z);
  if(sf!=='conc'){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(80,t);o.frequency.exponentialRampToValueAtTime(45,t+.08);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(run?.12:.07,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g).connect(master);o.start(t);o.stop(t+.12);
    for(let k=0;k<(sf==='gravel'?3:2);k++){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();s.buffer=NB;f.type='bandpass';f.frequency.value=sf==='gravel'?2200+Math.random()*900:3800+Math.random()*1500;f.Q.value=sf==='gravel'?1.2:.7;
      const t0=t+k*(sf==='gravel'?.018:.03),dur=sf==='gravel'?.045:.07;h.gain.setValueAtTime(0,t0);h.gain.linearRampToValueAtTime((sf==='gravel'?.11:.045)*(run?1.4:1)*(.7+Math.random()*.5),t0+.005);h.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f).connect(h).connect(master);s.start(t0,Math.random()*2,dur+.02);}
    return;}const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(105+Math.random()*25,t);o.frequency.exponentialRampToValueAtTime(52,t+.07);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(run?.2:.13,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(master);o.start(t);o.stop(t+.11);
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();s.buffer=stepBuf;s.playbackRate.value=.85+Math.random()*.3;f.type='highpass';f.frequency.value=1500+Math.random()*700;h.gain.value=(run?.06:.035)*(.8+Math.random()*.4);s.connect(f).connect(h).connect(master);s.start(t+.006);}
// 효과음: 거친 사각파 대신 부드럽게 걸러낸 소리
function tone(f1,f2,d,type='square',v=.12){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=type==='sawtooth'?1300:2600;
  o.type=type==='square'?'triangle':type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.6,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d+.06);o.connect(lp).connect(g).connect(master);o.start(t);o.stop(t+d+.1);}
// 기체 위치 기록(음속 지연 계산용)
function recHist(a){const J=a.J,h=J.hist||(J.hist=[]);const ab=(J.m&&J.m.abT>0)?1:0;h.push([SIMT,a.x,a.alt,a.z,ab,a.v]);while(h.length>2&&SIMT-h[0][0]>12)h.shift();}
function histAt(h,t){if(t<=h[0][0])return h[0];for(let i=h.length-1;i>0;i--){const b=h[i],a=h[i-1];if(a[0]<=t){const f=(t-a[0])/Math.max(1e-6,b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*f);}}return h[h.length-1];}
const _cr=new THREE.Vector3(),_cf=new THREE.Vector3();
function updateJetAudio(){if(!ac||!VOICES.length)return;const L=camera.position,C=343,t=ac.currentTime;
  if(windG){const k=.5+.5*Math.sin(t*.13)*Math.sin(t*.37+1);windG.gain.setTargetAtTime(towerMode?.012:.012+.035*k,t,.8);}
  {const ins=indoor(L.x,L.z);wetG.gain.setTargetAtTime(ins?.5:.12,t,.4);}camera.getWorldDirection(_cf);_cr.set(-_cf.z,0,_cf.x).normalize();
  const cand=[];for(const a of ACT){const h=a.J.hist;if(!h||h.length<2)continue;let S=h[h.length-1];for(let k=0;k<2;k++){const d=Math.hypot(S[1]-L.x,S[2]-L.y,S[3]-L.z);S=histAt(h,SIMT-d/C);}
    const P=histAt(h,S[0]-.3),d=Math.max(5,Math.hypot(S[1]-L.x,S[2]-L.y,S[3]-L.z)),ux=(S[1]-L.x)/d,uy=(S[2]-L.y)/d,uz=(S[3]-L.z)/d;
    const vx=(S[1]-P[1])/.3,vy=(S[2]-P[2])/.3,vz=(S[3]-P[3])/.3,sp=Math.hypot(vx,vy,vz)||1,vr=vx*ux+vy*uy+vz*uz,front=-(vx*ux+vy*uy+vz*uz)/sp;
    const ab=S[4]>.5,air=S[2]>3,T=ab?1:air?.55:(S[5]>35?.75:.22);cand.push({a,J:a.J,d,vr,front,ab,T,air,pan:_cr.x*ux+_cr.z*uz,score:T*(ab?2:1)/(d+40)});}
  cand.sort((p,q)=>q.score-p.score);const top=cand.slice(0,3);
  for(const V of VOICES){if(V.J&&!top.some(c=>c.J===V.J))V.J=null;}
  for(const c of top){if(!VOICES.some(V=>V.J===c.J)){const V=VOICES.find(V=>!V.J);if(V)V.J=c.J;}}
  for(const V of VOICES){const c=top.find(c=>c.J===V.J);const tc=.08;
    if(!c){V.out.gain.setTargetAtTime(0,t,.4);continue;}
    const dop=Math.max(.55,Math.min(1.8,C/(C+c.vr))),gd=Math.pow(1+c.d/110,-1.35),behind=(1-c.front)/2;
    V.out.gain.setTargetAtTime(.85+.3*Math.random(),t,.05);if(V.pan)V.pan.pan.setTargetAtTime(Math.max(-1,Math.min(1,c.pan)),t,tc);
    {const hs=Math.max(.5,c.a.alt+1),hl=camera.position.y,dh=Math.max(1,Math.sqrt(Math.max(1,c.d*c.d-(hs-hl)**2)));const dd=(Math.hypot(dh,hs+hl)-Math.hypot(dh,hs-hl))/C;V.dl.delayTime.setTargetAtTime(Math.max(.00005,Math.min(.15,dd)),t,.04);}
    const cut=Math.max(280,Math.min(9000,15000/(1+c.d/170)))*(c.ab?1:.75);
    V.roar.fl.frequency.setTargetAtTime(cut,t,tc);V.roar.s.playbackRate.setTargetAtTime(dop*(.85+.25*c.T),t,tc);V.roar.g.gain.setTargetAtTime(gd*(.12+.9*c.T)*(.55+.9*behind)*(c.ab?1.5:1),t,tc);
    V.rum.s.playbackRate.setTargetAtTime(dop*.5,t,tc);V.rum.g.gain.setTargetAtTime(gd*(.25+c.T)*(c.ab?1.3:.7),t,tc);
    V.crk.s.playbackRate.setTargetAtTime(dop,t,tc);V.crk.g.gain.setTargetAtTime(c.ab?gd*1.6*(.5+behind):0,t,.12);
    const wf=(c.air?2350:2150)*dop*(.88+.25*c.T);V.wo.frequency.setTargetAtTime(wf,t,tc);V.wo2.frequency.setTargetAtTime(wf*.52,t,tc);
    const wh=gd*(c.air?.05:.09)*(.3+1.2*Math.max(0,c.front))*(c.ab?.5:1)*Math.min(1,900/(c.d+200));V.wg.gain.setTargetAtTime(wh,t,tc);V.wg2.gain.setTargetAtTime(wh*.5,t,tc);}
  // 차량 엔진: 가장 가까운 움직이는 차량 하나
  if(vehV){let best=null,bd=1e9;for(const v of VEH){const p=v.g.position,d=Math.hypot(p.x-L.x,p.z-L.z);if(d<bd){bd=d;best=v;}}
    if(best){vehV.o.frequency.setTargetAtTime(38+best.v*3.5,t,.2);vehV.out.gain.setTargetAtTime(Math.min(.35,14/(bd+12))*(.5+Math.min(1,best.v/6)),t,.2);}else vehV.out.gain.setTargetAtTime(0,t,.3);}}
// F-15 엔진 시동: JFS(제트연료 시동기)가 휘파람 소리를 내며 돌고 → 오른쪽 엔진 크랭킹 → 점화(쿵) → 아이들 → 왼쪽 엔진 → JFS 정지
function engStart(dest){const t=ac.currentTime,o={nodes:[],g:ac.createGain()};const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;o.g.connect(lp).connect(dest||master);o.g.gain.value=1;
  const A=n=>{o.nodes.push(n);return n;},G=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g;};
  const jw=A(ac.createOscillator());jw.type='sine';jw.frequency.setValueAtTime(160,t);jw.frequency.exponentialRampToValueAtTime(3400,t+7);jw.frequency.setValueAtTime(3400,t+27);jw.frequency.exponentialRampToValueAtTime(300,t+33);
  const jg=G();jg.gain.setValueAtTime(0,t);jg.gain.linearRampToValueAtTime(.03,t+2.5);jg.gain.setValueAtTime(.03,t+27);jg.gain.linearRampToValueAtTime(0,t+33);jw.connect(jg).connect(o.g);jw.start(t);
  const jn=A(loopSrc(NB)),jb=ac.createBiquadFilter();jb.type='bandpass';jb.Q.value=1.3;jb.frequency.setValueAtTime(260,t);jb.frequency.exponentialRampToValueAtTime(2600,t+7);
  const jng=G();jng.gain.setValueAtTime(0,t);jng.gain.linearRampToValueAtTime(.07,t+3);jng.gain.setValueAtTime(.07,t+27);jng.gain.linearRampToValueAtTime(0,t+33);jn.connect(jb).connect(jng).connect(o.g);
  o.eng=[0,1].map(i=>{const t0=t+8+i*12,f=2150+i*65;
    const w=A(ac.createOscillator());w.type='sine';w.frequency.setValueAtTime(110,t0);w.frequency.exponentialRampToValueAtTime(f*.5,t0+5);w.frequency.exponentialRampToValueAtTime(f,t0+14);
    const wg=G();wg.gain.setValueAtTime(0,t0);wg.gain.linearRampToValueAtTime(.025,t0+4);wg.gain.linearRampToValueAtTime(.04,t0+14);w.connect(wg).connect(o.g);w.start(t0);
    const w2=A(ac.createOscillator());w2.type='triangle';w2.frequency.setValueAtTime(55,t0);w2.frequency.exponentialRampToValueAtTime(f*.505,t0+14);const w2g=G();w2g.gain.setValueAtTime(0,t0);w2g.gain.linearRampToValueAtTime(.018,t0+14);w2.connect(w2g).connect(o.g);w2.start(t0);
    const r=A(loopSrc(NB)),rl=ac.createBiquadFilter();rl.type='lowpass';rl.frequency.setValueAtTime(180,t0);rl.frequency.linearRampToValueAtTime(1050,t0+14);
    const rg=G();rg.gain.setValueAtTime(0,t0);rg.gain.linearRampToValueAtTime(.04,t0+4.5);rg.gain.linearRampToValueAtTime(.2,t0+5.4);rg.gain.linearRampToValueAtTime(.15,t0+14);r.connect(rl).connect(rg).connect(o.g);
    const b=A(ac.createOscillator());b.type='sine';b.frequency.setValueAtTime(72,t0+5);b.frequency.exponentialRampToValueAtTime(34,t0+6.4);const bg=G();bg.gain.setValueAtTime(0,t0+5);bg.gain.linearRampToValueAtTime(.32,t0+5.08);bg.gain.exponentialRampToValueAtTime(.001,t0+6.8);b.connect(bg).connect(o.g);b.start(t0+5);b.stop(t0+7);
    return {w,w2,rl,rg,wg,w2g};});
  setTimeout(()=>{if(engineOn===o)toast('JFS 가동 · 오른쪽 엔진 크랭킹');},7500);setTimeout(()=>{if(engineOn===o)toast('오른쪽 엔진 점화');},13000);setTimeout(()=>{if(engineOn===o)toast('왼쪽 엔진 점화');},25000);setTimeout(()=>{if(engineOn===o)toast('양쪽 엔진 아이들 · JFS 정지');},34000);
  return o;}
function engStop(o){const t=ac.currentTime;const hold=(p,v)=>{p.cancelScheduledValues(t);p.setValueAtTime(Math.max(1e-4,p.value),t);return p;};
  o.eng.forEach(e=>{hold(e.w.frequency).exponentialRampToValueAtTime(80,t+12);hold(e.w2.frequency).exponentialRampToValueAtTime(30,t+12);hold(e.rg.gain).linearRampToValueAtTime(0,t+9);hold(e.rl.frequency).linearRampToValueAtTime(140,t+9);hold(e.wg.gain).linearRampToValueAtTime(0,t+12);hold(e.w2g.gain).linearRampToValueAtTime(0,t+12);});
  o.g.gain.setValueAtTime(1,t+12);o.g.gain.linearRampToValueAtTime(0,t+13);setTimeout(()=>o.nodes.forEach(n=>{try{n.stop();}catch(e){}}),14000);}
const clunk=()=>{tone(150,60,.18,'sine',.22);setTimeout(()=>tone(1400,1100,.05,'triangle',.05),60);};

const RADIO=[];function radio(who,msg){const el=document.createElement('div');el.innerHTML=`📻 <b>${who}</b> ${msg}`;$('radio').appendChild(el);RADIO.push(el);while(RADIO.length>4)RADIO.shift().remove();setTimeout(()=>{el.style.opacity=0;setTimeout(()=>el.remove(),1300);},9000);}
let toastT=0;function toast(s){const t=$('toast');t.textContent=s;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,1800);}
const fmtT=ms=>{const s=Math.floor(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;};
const curAc=()=>MISSIONS[st.mi].ac;
const counts=()=>{const c={};for(const k in st.loaded){const l=st.loaded[k];if(l.ac!==curAc())continue;c[l.type]=(c[l.type]||0)+1;}return c;};
const weight=()=>Object.values(st.loaded).filter(l=>l.ac===curAc()).reduce((a,l)=>a+W[l.type].kg,0);
const slotPos=(s,t)=>new THREE.Vector3(s.pos.x,s.cy!==undefined?s.cy:s.top-(BODY_R[t]||.2),s.pos.z);

function setHeld(t){
  if(st.heldMesh){camera.remove(st.heldMesh);st.heldMesh=null;}
  st.held=t;
  if(t){const m=buildWeapon(t);m.scale.setScalar(t==='TANK'?.16:(t==='GBU24'||t==='MK84'||t==='GBU31')?.17:.22);m.position.set(.3,-.3,-.85);m.rotation.set(.08,PI-.04,0);m.traverse(o=>{o.castShadow=false;});camera.add(m);st.heldMesh=m;}
  $('held').textContent=t?`들고 있는 무장: ${W[t].short} · ${W[t].ko}`:'';
  STA.forEach(s=>s.dot.visible=!!t&&!st.loaded[s.key]&&s.allow.includes(t));
}
function mount(s){
  const t=st.held,rec={type:t,ac:s.ac};
  if(s.map){rec.name=s.map[t];STORE[rec.name].visible=true;}
  else{const m=buildWeapon(t);m.position.copy(slotPos(s,t));if(BOMBERS[s.ac])m.rotation.y=BOMBERS[s.ac].ry||0;scene.add(m);rec.mesh=m;}
  st.loaded[s.key]=rec;setHeld(null);clunk();toast(`${AC_NAME[s.ac]} ${s.id} · ${W[t].short} 장착`);afterChange();
}
function unmount(s){
  const l=st.loaded[s.key];if(l.name)STORE[l.name].visible=false;if(l.mesh&&l.mesh.parent)l.mesh.parent.remove(l.mesh);delete st.loaded[s.key];setHeld(l.type);tone(300,500,.12,'triangle');toast(`${AC_NAME[s.ac]} ${s.id} 분리`);afterChange();
}
function afterChange(){renderLoad();renderMission();checkDone();}

/* 문 개폐 */
const doorWord=()=>door===doorT?(door>0?'열림':'닫힘'):(doorT>door?'여는 중':'닫는 중');
function toggleDoor(){
  const next=doorT>0?0:1;
  if(next===0&&(q=>q[1]>FZ-.6&&q[1]<DZ+1&&Math.abs(q[0])<30)(l07(pos.x,pos.z)))return toast('방폭문 작동구역에서 벗어난 뒤 닫으세요');
  doorT=next;lastHorn=0;tone(700,700,.12,'square',.08);toast(next?'방폭문 개방':'방폭문 폐쇄');
}
function updateDoor(raw,now){
  const moving=door!==doorT;
  if(moving){door+=Math.sign(doorT-door)*raw/DOOR_TIME;door=Math.max(0,Math.min(1,door));if(Math.abs(door-doorT)<1e-4)door=doorT;
    leaves.forEach((l,i)=>l.position.x=(i?1:-1)*CAPW*door);
    if(now-lastHorn>1300){lastHorn=now;tone(430,410,.55,'sawtooth',.035);}
    if(door===doorT){tone(120,50,.35,'square',.15);setTimeout(captureEnv,60);}}
  if(doorG)doorG.gain.setTargetAtTime(moving?.5:0,ac.currentTime,.25);
  const on=moving&&Math.floor(now/260)%2===0;
  beaconM.emissiveIntensity=moving?(on?BEACON_ON:.4):0;beaconL.intensity=moving?(on?1.4:.2):0;
}

function actionFor(t){
  if(!t)return null;const h=st.held;
  if(t.kind==='hqdesk')return {txt:`<kbd>E</kbd>지휘 통제 단말기 — 편대 편성 · 임무 하달 · 출격 · 귀환 명령`,run:toggleCmd};
  if(t.kind==='hqphone'){const E=EV.cur,A=evAlertF();if(E&&E.st==='wait')return {txt:`<kbd>E</kbd>🚨 비상 직통전화 — ${E.t}: 출격시킬 알러트 편대 고르기`,run:()=>evScramble()};
    return A?{txt:`<kbd>E</kbd>비상 직통전화 — ${A.cs} 편대 비상출격 명령`,run:()=>orderScramble(A)}:{txt:'비상 직통전화 — 출격 가능한 알러트 편대 없음'};}
  if(t.kind==='hqboard')return {txt:`<kbd>E</kbd>작전 상황판 — 관제탑 레이더 화면으로 보기`,run:()=>setTower(true)};
  if(t.kind==='c17ramp')return {txt:`<kbd>E</kbd>C-17 화물 램프 · 화물문 ${t.C.dT>0?'닫기':'열기'}${t.C.d!==t.C.dT?' · 작동 중':''}`,run:()=>{{const q=c17Q(pos.x,pos.z);if(t.C.dT>0&&q&&q.C===t.C&&q.lz<=t.C.zH&&Math.abs(q.lx)<2.2){toast('램프 위에서는 닫을 수 없습니다 — 화물칸 안이나 밖으로 비켜 주세요');return;}}t.C.dT=t.C.dT>0?0:1;tone(420,420,.15,'square',.08);toast(`C-17 화물 램프 ${t.C.dT?'내림 — 화물칸으로 걸어 들어갈 수 있습니다':'올림'}`);}};
  if(t.kind==='bhdoor')return {txt:`<kbd>E</kbd>${t.H.nm||'B-2 격납고 대형 문'} ${t.H.dT>0?'닫기':'열기'}${t.H.d!==t.H.dT?' · 작동 중':''}`,run:()=>{t.H.dT=t.H.dT>0?0:1;tone(520,520,.15,'square',.08);toast(`${t.H.nm||'B-2 격납고 문'} ${t.H.dT?'개방':'폐쇄'}`);}};
  if(t.kind==='sdoor')return {txt:`<kbd>E</kbd>엄체호 ${t.S.no}호 방폭문 ${t.S.dT>0?'닫기':'열기'}${t.S.d!==t.S.dT?' · 작동 중':''}`,run:()=>{t.S.dT=t.S.dT>0?0:1;tone(700,700,.12,'square',.08);toast(`엄체호 ${t.S.no}호 방폭문 ${t.S.dT?'개방':'폐쇄'}`);}};
  if(t.kind==='adoor')return {txt:`<kbd>E</kbd>ALERT ${t.i+1} 방폭문 ${aDoorT[t.i]>0?'닫기':'열기'}`,run:()=>{aDoorT[t.i]=aDoorT[t.i]>0?0:1;tone(700,700,.12,'square',.08);}};
  if(t.kind==='scramble')return {txt:ALERTF[0]&&ALERTF[0].st!=='park'?'ALERT 1·2 출격 진행 중':`<kbd>E</kbd>스크램블 — ALERT 1·2 공대공 편대 비상출격`,run:ALERTF[0]&&ALERTF[0].st==='park'?startScramble:null};
  if(t.kind==='board')return {txt:`<kbd>E</kbd>${ANAME[t.type]} 기체 관리 — 탑승 · 무장 · 무장창`,run:()=>openAc(t)};
  if(t.kind==='door')return {txt:`<kbd>E</kbd>방폭문 ${doorT>0?'닫기':'열기'} · 현재 ${doorWord()}`,run:toggleDoor};
  if(t.kind==='cart'){
    if(h)return {txt:`<kbd>E</kbd>${W[h].short} 카트에 반납`,run:()=>{setHeld(null);tone(500,300,.1,'triangle');}};
    return {txt:`<kbd>E</kbd>${W[t.type].short} 꺼내기 · ${W[t.type].ko}`,run:()=>{setHeld(t.type);tone(400,700,.1,'triangle');}};
  }
  const o=st.loaded[t.key],allow=t.allow.map(a=>W[a].short).join(', '),nm=`${AC_NAME[t.ac]} ${t.id}`;
  if(h){
    if(o)return {txt:`${nm} 사용 중 (${W[o.type].short}) — 먼저 빈손으로 분리하세요`,bad:true};
    if(!t.allow.includes(h))return {txt:`${W[h].short}은(는) ${nm}에 장착할 수 없습니다 · 허용: ${allow}`,bad:true};
    return {txt:`<kbd>E 길게</kbd>${W[h].short} → ${nm} ${t.name} 장착`,hold:t.kind==='bay'?1.8:1.4,run:()=>mount(t)};
  }
  if(o)return {txt:`<kbd>E 길게</kbd>${nm} ${W[o.type].short} 분리`,hold:1,run:()=>unmount(t)};
  return {txt:`${nm} · ${t.name} — 비어 있음 · 허용: ${allow}`};
}
const fwd=new THREE.Vector3(),tmp=new THREE.Vector3();
function findTarget(){
  camera.getWorldDirection(fwd);let best=null,bs=-9;
  for(const it of interact){if(it.off&&it.off())continue;tmp.subVectors(it.f07?w07(it.pos):it.pos,camera.position);const d=tmp.length();if(d>4.2)continue;tmp.divideScalar(d);const dot=fwd.dot(tmp);if(dot<(it.kind==='board'?.8:.9))continue;
    let sc=dot-d*.025;if(st.held&&it.isSta&&!st.loaded[it.key]&&it.allow.includes(st.held))sc+=.03;if(sc>bs){bs=sc;best=it;}}
  return best;
}

/* ---------- HUD ---------- */
function renderLoad(){
  $('loadT').textContent=`로드아웃 · ${AC_NAME[curAc()]}`;
  $('stList').innerHTML=STA.filter(s=>s.ac===curAc()).map(s=>{const l=st.loaded[s.key];return `<div class="sta${l?' on':''}${curT===s?' hl':''}"><b>${s.id}</b><span>${l?W[l.type].short:'—'}</span></div>`;}).join('');
  $('wt').innerHTML=`${curAc()==='F15E'?'외부':'탑재'} 무장 중량 <span class="num">${weight().toLocaleString()}</span> kg`;
}
function renderMission(){
  const m=MISSIONS[st.mi],c=counts();$('mName').textContent=m.name;
  if(!m.req){$('mReq').innerHTML=Object.keys(W).map(t=>`<li><span>${W[t].short}</span><span class="num">${c[t]||0}</span></li>`).join('');return;}
  let h=Object.entries(m.req).map(([t,n])=>{const k=c[t]||0;return `<li class="${k===n?'ok':k>n?'over':''}"><span>${W[t].short}</span><span class="num">${k} / ${n}</span></li>`;}).join('');
  for(const t in c)if(!m.req[t])h+=`<li class="over"><span>불필요: ${W[t].short}</span><span class="num">${c[t]}</span></li>`;
  $('mReq').innerHTML=h;
}
function checkDone(){
  const m=MISSIONS[st.mi];if(!m.req||st.doneAt)return;const c=counts();
  const ok=Object.keys(W).every(t=>(c[t]||0)===(m.req[t]||0));const nLoaded=Object.values(st.loaded).filter(l=>l.ac===m.ac).length;
  if(ok){st.doneAt=performance.now();$('dName').textContent=m.name;$('dTime').textContent=fmtT(st.doneAt-st.t0);
    $('dInfo').textContent=`${AC_NAME[m.ac]} 장착 스테이션 ${nLoaded}곳 · 무장 중량 ${weight().toLocaleString()}kg. 정비사 최종 점검과 안전핀 제거만 남았습니다.`;
    tone(520,1040,.35,'triangle',.12);setTimeout(()=>tone(780,1560,.4,'triangle',.1),180);
    st.playing=false;document.exitPointerLock&&document.exitPointerLock();$('pause').hidden=true;$('done').hidden=false;}
}
function resetLoad(){for(const k in st.loaded){const l=st.loaded[k];if(l.name)STORE[l.name].visible=false;if(l.mesh)scene.remove(l.mesh);}st.loaded={};setHeld(null);st.doneAt=0;st.t0=performance.now();afterChange();}

/* ---------- 메뉴 ---------- */
function renderMenu(){}
function lock(){if(TOUCH||towerMode){fallback=true;return;}try{const p=renderer.domElement.requestPointerLock();if(p&&p.catch)p.catch(()=>{fallback=true;});}catch(e){fallback=true;}}
function play(){st.playing=true;$('menu').hidden=$('pause').hidden=$('done').hidden=true;$('hud').hidden=false;$('touch').hidden=!TOUCH;$('topbar').hidden=false;lock();}
function startPos(){const a=curAc();if(a==="F15E"){pos.set(8,1.7,15+DZ07);yaw=Math.atan2(8,15);}else{const B=BOMBERS[a],f=B.ry?-1:1;pos.set(B.x+9,1.7,B.z+f*(B.len/2+11));yaw=Math.atan2(9,f*(B.len/2+6));}pitch=-.06;}
$('go').onclick=()=>{if(!ready)return;initAudio();if(boarded)unboard();resetLoad();startPos();crouch=false;st.started=true;renderMission();renderLoad();play();if(curAc()!=='F15E')toast(`${AC_NAME[curAc()]} 앞입니다 · 옆의 무장 트레일러에서 폭탄을 꺼내세요`);};
$('resume').onclick=play;
$('reset').onclick=()=>{resetLoad();play();};
const toMenu=()=>{$('pause').hidden=$('done').hidden=true;goOffice('사령관실');play();};
$('toMenu').onclick=toMenu;$('dMenu').onclick=toMenu;
$('dStay').onclick=()=>{$('done').hidden=true;play();};
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked&&st.playing&&!fallback&&!mapOpen&&!uiOpen)pause();});
document.addEventListener('pointerlockerror',()=>{fallback=true;});
function pause(){st.playing=false;$('touch').hidden=true;$('topbar').hidden=true;toggleRadar(false);joyReset();Object.keys(keys).forEach(k=>keys[k]=false);eDown=false;
  $('pInfo').textContent=`합동참모의장 · 대장 ★★★★ · 근무 ${fmtT(performance.now()-st.t0)} · 작전 중 편대 ${FLIGHTS.filter(F=>F.st!=='park').length} · 돌발상황 대응 ${EV.ok}건`;$('pause').hidden=false;}
renderer.domElement.addEventListener('click',()=>{if(st.started&&st.playing&&!locked&&!fallback)lock();});
renderer.domElement.addEventListener('mousedown',()=>drag=true);addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(!st.playing)return;if(mapOpen){if(drag){const k=2*MV.h/innerHeight;MV.cx-=e.movementX*k;MV.cz-=e.movementY*k;}return;}if(locked||(fallback&&drag)){yaw-=e.movementX*.0022/ZOOM;pitch=Math.max(-1.45,Math.min(1.35,pitch-e.movementY*.0022/ZOOM));}});
addEventListener('keydown',e=>{
  if(!st.playing){return;}
  keys[e.code]=true;
  const wasB=!!boarded;
  if(e.code==='KeyE'&&!e.repeat&&!wasB){eDown=true;if(cur&&cur.run&&!cur.hold)cur.run();}
  if(e.code==='KeyQ'&&st.held){toast(`${W[st.held].short} 카트로 반납`);setHeld(null);}
  if(e.code==='KeyC'&&!e.repeat){if(crouch&&ogMin(pos.x,pos.z)<1.85)toast('머리 위가 낮아 일어설 수 없어요');else crouch=!crouch;}
  if(e.code==='KeyM'&&!e.repeat&&!boarded)openMap(!mapOpen);
  if(e.code==='KeyT'&&!e.repeat&&!mapOpen)toggleRadar();
if(e.code==='KeyV'&&!e.repeat&&!boarded&&!towerMode){TP=!TP;toast(TP?'3인칭 시점 — 다시 V를 누르면 1인칭':'1인칭 시점');}
  if(e.code==='KeyK'&&!e.repeat&&!mapOpen)toggleCmd();
  if(e.code==='KeyG'&&!e.repeat&&!mapOpen){const o=ordList()[0];if(o&&o.a!=='cxl')ordDo(o);}
  if(e.code==='KeyH'&&!e.repeat)goOffice('사령관실로 돌아왔습니다');
  if(e.code==='KeyZ'&&!e.repeat)setZoom(ZOOM>1.5?1:4);
  if(mapOpen&&/^(Digit|Numpad)\d$/.test(e.code)){trBuf+=e.code.slice(-1);$('trBuf').textContent=`이동 번호: ${trBuf}`;clearTimeout(trTimer);trTimer=setTimeout(goBuf,900);}
  if(mapOpen&&(e.code==='Enter'||e.code==='NumpadEnter'))goBuf();
  if(wasB&&(e.code==='KeyF'||e.code==='KeyE')&&!e.repeat)unboard();
  if(boarded&&e.code==='KeyR'&&!e.repeat)toggleEngine();
  if(e.code==='Escape'&&mapOpen){openMap(false);return;}
  if(e.code==='Escape'&&fallback)pause();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE')eDown=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;eDown=false;});
/* ---------- 아이패드 · 터치 조작: 왼쪽 아래 조이스틱 + 오른쪽 버튼 + 화면 드래그로 시선 ---------- */
const TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
if(TOUCH)document.body.classList.add('touch');
const JOY={on:false,id:null,x:0,y:0};
function joyReset(){JOY.on=false;JOY.id=null;JOY.x=JOY.y=0;$('knob').style.transform='';$('joy').classList.remove('run');}
function joyMove(t){const r=$('joy').getBoundingClientRect(),R=r.width/2;let dx=t.clientX-(r.left+R),dy=t.clientY-(r.top+R);const m=Math.hypot(dx,dy),M=R-14;if(m>M){dx*=M/m;dy*=M/m;}
  JOY.x=dx/M;JOY.y=dy/M;$('knob').style.transform=`translate(${dx}px,${dy}px)`;$('joy').classList.toggle('run',Math.hypot(JOY.x,JOY.y)>.82);}
$('joy').addEventListener('touchstart',e=>{e.preventDefault();const t=e.changedTouches[0];JOY.on=true;JOY.id=t.identifier;joyMove(t);},{passive:false});
$('joy').addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===JOY.id)joyMove(t);},{passive:false});
const joyEnd=e=>{for(const t of e.changedTouches)if(t.identifier===JOY.id)joyReset();};
$('joy').addEventListener('touchend',joyEnd);$('joy').addEventListener('touchcancel',joyEnd);
const RUN={on:false};let runShow=false,runShown=false;
let tbKey='';const TB=k=>document.querySelector(`#tbtns [data-k="${k}"]`);
function tbUpdate(){if(!TOUCH||!st.playing)return;const k=[!!boarded,!!st.held,crouch,mapOpen,towerMode].join();if(k===tbKey)return;tbKey=k;
  TB('KeyQ').style.visibility=st.held&&!boarded?'visible':'hidden';TB('KeyR').style.visibility=boarded?'visible':'hidden';
  TB('KeyE').innerHTML=boarded?'<b>E</b>내리기':'<b>E</b>사용<br><small style="font-size:11px">길게: 장착</small>';
  TB('KeyC').innerHTML=crouch?'<b>C</b>일어서기':'<b>C</b>앉기';TB('KeyC').style.visibility=boarded?'hidden':'visible';
  TB('KeyM').innerHTML=mapOpen?'<b>M</b>지도 닫기':'<b>M</b>지도';$('joy').style.visibility=boarded||mapOpen||towerMode?'hidden':'visible';$('tbtns').style.visibility=towerMode?'hidden':'visible';}
const fireKey=(code,type)=>dispatchEvent(new KeyboardEvent(type,{code,key:code}));
document.querySelectorAll('#tbtns .tb').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('touchstart',e=>{e.preventDefault();b.classList.add('on');fireKey(k,'keydown');},{passive:false});
  const up=e=>{e.preventDefault();b.classList.remove('on');fireKey(k,'keyup');};b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false});});
