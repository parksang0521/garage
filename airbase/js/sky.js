// 풍향계
{box(.15,6,.15,steelM,-900,3,300);const s=new THREE.Mesh(new THREE.ConeGeometry(.55,3.2,12,1,true),M(0xff6a1a,.7,0,{side:THREE.DoubleSide}));s.rotation.z=PI/2;s.position.set(-898.2,5.6,300);scene.add(s);}
// 조명탑 (계류장 · 유도선)
const mastHeadM=new THREE.MeshStandardMaterial({color:0xfff2d6,emissive:0xffd9a0,emissiveIntensity:3});
{const P=[],H=[];for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<110)continue;   // x<50: F-22 차양 지붕과 겹쳐 없앰
 P.push([x,9,LANEZ+11]);H.push([x,18,LANEZ+11]);}for(let x=-880;x<=-260;x+=70){P.push([x,9,720]);H.push([x,18,720]);}for(const x of[])for(const z of[84,136]){P.push([x,9,z]);H.push([x,18,z]);}
  inst(new THREE.CylinderGeometry(.18,.28,18,8),steelM,P,true);inst(new THREE.BoxGeometry(1.6,.35,.9),mastHeadM,H);}
const apL=new THREE.PointLight(0xffd9a0,1.2,70,1.4);apL.position.set(0,16,FZ+24);scene.add(apL);
const flL=new THREE.PointLight(0xffd9a0,1.2,90,1.4);flL.position.set(330,16,110);scene.add(flL);
// 야간 조명: 밤이 되면 엄체호 앞 · 주기장 · 계류장 · 폭격기 · 수송기 · 알러트 단지에 투광등이 켜짐.
// 실제 광원(PointLight)을 수십 개 두면 무거워지므로, 땅에 빛 웅덩이(더하기 혼합 원판) + 등 머리 빛번짐으로 표현 — 낮에는 숨김
const NIGHT=[];
{const pool=[],pole=[],head=[],glow=[];const L=(x,z,r)=>pool.push([x,.06,z,0,r]);const Pl=(x,z,h=16)=>{pole.push([x,h/2,z,0,1,h/18]);head.push([x,h,z]);glow.push(x,h-.3,z);};
  for(const S of SHELTERS){const q=shW(S,0,FZ+FT+13);L(q[0],q[1],27);const p=shW(S,-((S.lw||LEAF)+LEAF/2+2.2),FZ+FT+2.5);Pl(p[0],p[1],12);}
  for(const [x] of APRON_W){L(x,108,24);Pl(x,74);}
  for(const [x] of APRON_E)L(x,93,17);   // 2026-12-09: F-22 격납고 안 조명은 없앰
  for(let x=-320;x<=500;x+=55){if(HCON.some(c=>Math.abs(c-x)<16)||(x>90&&x<470)||x<110)continue;L(x,LANEZ+11,24);glow.push(x,17.7,LANEZ+11);}
  for(let x=-880;x<=-260;x+=70){L(x,720,26);glow.push(x,17.7,720);}
  for(const x of[-1100,-1010,-920,-820,-730,-655,-580,-505,-390])L(x,BZ-6,30);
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
  sun.intensity=2.4*f;sun.color.copy(SUN_W).lerp(SKY_S.sun,tw*.8);const day=f>.3;if(day!==DAY)setTime(day);wxApply(f);}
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
// 항공기 등화: 실제 등처럼 작고 또렷한 점 + 짧은 번짐 (예전엔 넓게 번져 뿌옇게 보였음)
const lgtT=canvasTex(128,128,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);[[0,1],[.06,.95],[.12,.55],[.22,.16],[.4,.04],[1,0]].forEach(([a,b])=>gr.addColorStop(a,`rgba(255,255,255,${b})`));q.fillStyle=gr;q.fillRect(0,0,w,h);});
const lgcT=canvasTex(64,64,(q,w,h)=>{const gr=q.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);[[0,1],[.3,1],[.5,.5],[.7,0],[1,0]].forEach(([a,b])=>gr.addColorStop(a,`rgba(255,255,255,${b})`));q.fillStyle=gr;q.fillRect(0,0,w,h);});
const LMAT={};const lmat=c=>LMAT[c]||(LMAT[c]=new THREE.SpriteMaterial({map:lgtT,color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));
// 낮에는 더하기(Additive) 빛번짐만으로는 밝은 배경에 묻혀 빨강 · 초록 불이 안 보임 → 불투명한 색 알맹이를 겹쳐 낮에도 보이게
const LCORE={};const lcore=c=>LCORE[c]||(LCORE[c]=new THREE.SpriteMaterial({map:lgcT,color:c,transparent:true,depthWrite:false,fog:false}));
function equip(g,type){const GB=GEARB[type],LP=LTP[type];if(!GB||!LP)return;g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  const boxes=[],tops=[];for(let i=0;i<6;i++){const b=GB.box[i];boxes.push(b?new THREE.Vector4(b[0],b[1],b[2],b[3]):new THREE.Vector4(0,0,0,0));tops.push(0);}
  const e={type,gu:0,down:true,tops,boxes,L:[],t:Math.random()*5};g.userData.eq=e;
  g.children[0].traverse(m=>{if(!m.isMesh)return;const uGM=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld);const mats=Array.isArray(m.material)?m.material:[m.material];
    const nm=mats.map(mt=>{const c=mt.clone();c.onBeforeCompile=sh=>{if(mt.userData.pt)paintSh(sh,mt.userData.pt);sh.uniforms.uGM={value:uGM};sh.uniforms.uGBox={value:boxes};sh.uniforms.uGTop={value:tops};
      sh.vertexShader='uniform mat4 uGM;varying vec3 vGL;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvGL=(uGM*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader='uniform vec4 uGBox[6];uniform float uGTop[6];varying vec3 vGL;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<6;i++){vec4 b=uGBox[i];if(vGL.y<uGTop[i]&&vGL.x>b.x&&vGL.x<b.y&&vGL.z>b.z&&vGL.z<b.w)discard;}');};
      c.customProgramCacheKey=()=>mt.userData.pt?'gearp':'gear';return c;});m.material=Array.isArray(m.material)?nm:nm[0];});
  const sp=(c,p,k,base)=>{const s=new THREE.Sprite(lmat(c));s.position.set(...p);s.userData.keep=true;s.visible=false;g.add(s);if(k!=="land"){const cs=new THREE.Sprite(lcore(c));cs.scale.setScalar(.16);s.add(cs);}e.L.push({s,k,base});};
  sp(0xff3a2a,LP.tip,'nav',.5);sp(0x3aff6a,[-LP.tip[0],LP.tip[1],LP.tip[2]],'nav',.5);sp(0xffffff,LP.tail,'nav',.4);
  sp(0xffffff,[LP.tip[0]-.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);sp(0xffffff,[-LP.tip[0]+.15,LP.tip[1],LP.tip[2]-.1],'strobe',.9);
  LP.bcn.forEach((q,i)=>sp(0xff2a1a,q,'bcn'+i,.8));sp(0xfff4dc,LP.land,'land',1.8);if(GEAR_COV.has(type))gearCov(g,e);}
// 2026-12-08: 기어 덮개 — 기어를 지우는 상자가 배 밑 동체까지 지워 구멍(열린 폭탄창처럼 보임)이 나던 B-2: 기어를 다 접으면 상자 둘레의 동체 높이를 재서 만든 덮개판이 그 자리를 막음
const GEAR_COV=new Set(['b2']);
function gearCov(g,e){const rc=new THREE.Raycaster(),body=g.children[0],up=new THREE.Vector3(0,1,0),N=8,mat=M(0x3b4044,.62,.3,{side:THREE.DoubleSide});e.cov=[];g.updateMatrixWorld(true);
  const belly=(x,z)=>{rc.set(g.localToWorld(new THREE.Vector3(x,-2,z)),up);const h=rc.intersectObject(body,true).map(q=>g.worldToLocal(q.point.clone()).y).filter(y=>y>.4)[0];return h;};
  for(const [x0,x1,z0,z1] of GEARB[e.type].box){const S=[];for(let i=0;i<=10;i++){const u=i/10;for(const [px,pz] of[[x0+(x1-x0)*u,z0-.3],[x0+(x1-x0)*u,z1+.3],[x0-.3,z0+(z1-z0)*u],[x1+.3,z0+(z1-z0)*u]]){const y=belly(px,pz);if(y!=null)S.push([px,pz,y]);}}if(S.length<4)continue;
    const geo=new THREE.PlaneGeometry(1,1,N,N),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=x0+(p.getX(i)+.5)*(x1-x0),z=z0+(.5-p.getY(i))*(z1-z0);let ws=0,ys=0;for(const s of S){const w=1/Math.pow(Math.hypot(s[0]-x,s[1]-z)+.05,2);ws+=w;ys+=w*s[2];}p.setXYZ(i,x,ys/ws-.02,z);}
    geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.visible=false;m.castShadow=true;g.add(m);e.cov.push(m);}}
const landSpot=new THREE.SpotLight(0xfff2d8,0,700,.28,.5,1.2);landSpot.position.set(0,-100,0);scene.add(landSpot,landSpot.target);
let landBest=null,landBD=1e9;
function eqTick(J,dt){const g=J.g,e=g.userData.eq;if(!e)return;if(g.userData.whl&&e.gu<.9){const r=(J.v||0)*dt/.63;for(const w of g.userData.whl)w.rotation.x+=r;}const p=g.position,alt=p.y,on=!!((J.act||J.engT!=null)&&g.visible&&!J.done);e.t+=dt;
  let down=e.down;if(alt<1)down=true;else if(alt>10)down=!!(J.R&&!J.landed&&J.s>=J.m.path.ws[J.R.iBase]);e.down=down;
  e.gu=Math.max(0,Math.min(1,e.gu+(down?-1:1)*dt/5));if(g.userData.gearM){const gv=e.gu<.5;for(const q of g.userData.gearM)q.visible=gv;}const GB=GEARB[e.type];for(let i=0;i<GB.top.length;i++)e.tops[i]=GB.top[i]*e.gu-(e.gu<.01?5:0);if(e.cov)for(const c of e.cov)c.visible=e.gu>.96;
  const d=Math.hypot(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z),ft=e.t%1.4,fb=e.t%1.2,rw=on&&(alt>1||(J.v||0)>15);
  for(const L of e.L){let v=false,k=1;if(on){if(L.k==='nav')v=true;else if(L.k==='bcn0')v=fb<.22;else if(L.k==='bcn1')v=fb>.6&&fb<.82;else if(L.k==='strobe')v=rw&&(ft<.06||(ft>.18&&ft<.24));else if(L.k==='land'){v=down&&(alt>1||(J.v||0)>2);k=alt>1||(J.v||0)>12?1:.55;}}
    L.s.visible=v;if(v)L.s.scale.setScalar(Math.max(L.base*k*1.1,d*.0032*L.base*k*(L.k==='land'?2:1))*(L.k==='strobe'?1.6:1));}   // 거리가 멀어도 점처럼 보이게 (화면 크기 거의 일정)
  if(on&&down&&(alt>1||(J.v||0)>12)&&d<landBD){landBD=d;landBest=g;}}
function landSpotTick(){if(landBest&&landBD<2500){const g=landBest,P=LTP[g.userData.eq.type].land;landSpot.position.copy(g.localToWorld(_pv.set(P[0],P[1],P[2]+.5)));landSpot.target.position.copy(g.localToWorld(_pv.set(0,-22,80)));landSpot.intensity=2.2;}else landSpot.intensity=0;landBest=null;landBD=1e9;}
function mkJet(src,extra,stores,ab,type){const g=new THREE.Group();const a=src.clone(true);a.visible=true;g.add(a);if(extra){const d=extra.clone(true);d.visible=true;g.add(d);}
  (stores||[]).forEach(n=>{if(STORE[n]){const q=STORE[n].clone(true);q.visible=true;g.add(q);}});if(type==='f15e')snugAll(g,'f15e');g.traverse(q=>{if(q.isMesh)q.castShadow=true;});scene.add(g);
  const J={g,m:{g,o:{},ab:addAB(g,ab),v:0,path:null}};J.m.ab.forEach(c=>c.userData.keep=true);if(extra)g.children[1].userData.doors=true;if(type)equip(g,type);return J;}
