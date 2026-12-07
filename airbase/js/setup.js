/* ---------- 렌더러 ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,logarithmicDepthBuffer:true});
// 그래픽: 고품질(블룸 · 큰 그림자 · 60fps) / 가벼움(해상도 1배 · 작은 그림자 · 30fps). 아이패드 · 휴대폰은 처음에 가벼움
const LOWDEV=('ontouchstart' in window)||navigator.maxTouchPoints>0;let FX=!LOWDEV;try{const q=localStorage.getItem('f15gq');if(q)FX=q==='high';}catch(e){}
const pxr=()=>FX?Math.min(devicePixelRatio,1.5):1;let lastFrame=0,SHF=0;
renderer.setPixelRatio(pxr());
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=FX?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;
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

