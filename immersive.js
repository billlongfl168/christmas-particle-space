import {makeSleigh} from './sleigh.js?v=winter-ride';
import {makeElf} from './elf.js?v=winter-ride';
import {createCosmos,cosmosGLSL} from './cosmos.js';
import {createOpening} from './overture.js?v=bill-stars';
import * as T from './model/three.module.js';
import {backing,Dust,particles,uniforms,quality,makeFir,makeGift,makeBell,surface,starShape,ground,orbitStreams} from './particle-art.js?v=bill-stars';
// The five Blender meshes should never delay the opening or tree controls.
let populateWorld,worldRequest,worldError=false;
function preloadGifts(){
 if(!worldRequest){
   worldError=false;
   worldRequest=import('./christmas-worlds.js?v=winter-ride').then(mod=>{
     populateWorld=mod.populateWorld;
   }).catch(()=>{
     worldError=true;worldRequest=null;
   });
 }
 return worldRequest;
}

const renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
renderer.setClearColor(0x000000);
const sky=createCosmos();
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.2;
document.body.prepend(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.03,80);
const previewCamera=new T.PerspectiveCamera(47,1,.03,80);
const ray=new T.Raycaster();
const video=document.querySelector('video');
const start=document.querySelector('#start'),error=document.querySelector('#error');
const zoomLockButton=document.querySelector('#zoom-lock');
let zoomLocked=false;
const worlds=new Map(),states=new Map(),gifts=[],hands=new Map();
const invisible=new T.MeshBasicMaterial({visible:false});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let current='tree',model,stream,transition=null,lastVideo=-1,lastDetection=0,lastFrame=0,frame=0;
let enteredGift=null,hasInteracted=false,lastHandVisible=0;
let openingGift=null;
function tilt(id){return ({1:.29,2:.095,3:.06,4:.18})[id]||0}
function createWorld(id) {
  const root=new T.Group(),left=new T.Group(),right=new T.Group(),inner=new T.Group();
  root.add(left,right,inner);scene.add(root);
  const w={id,root,left,right,inner,animations:[],detail:0,proxies:[]};
  worlds.set(id,w);
  states.set(id,{pitch:tilt(id),yaw:0,zoom:7.1,displayZoom:7.1,vx:0,vy:0});
  root.visible=id===current;
  return w;
}
function subjectProxy(w,geometry,parent=w.root) {
  const mesh=new T.Mesh(geometry,invisible);mesh.userData={kind:'subject',world:w.id};
  parent.add(mesh);w.proxies.push(mesh);return mesh;
}
const tree=createWorld('tree');
const bellCenters=Array.from({length:5},(_,i)=>{
  const a=i*1.37+.3,r=1.0+i*.09;
  return new T.Vector3(Math.sin(a)*r,-.6-i*.12,Math.cos(a)*r);
});
tree.bellCenters=bellCenters;
const branchTips=makeFir(tree);
ground(tree.inner,2,-1.97);
orbitStreams(tree,true);
for(const side of [-1,1]){
  const proxy=subjectProxy(tree,new T.ConeGeometry(1.65,3.7,18,1,false,side<0?Math.PI:0,Math.PI),side<0?tree.left:tree.right);

}
// A folded gold star has alternating ridges and valleys on both faces.
const facets=[];
const outline=starShape(.228).getPoints().slice(0,10);
for(const sign of [1,-1]){
  for(let i=0;i<10;i++){
    const a=outline[i],b=outline[(i+1)%10];
    const ridge=[0,0,.117*sign];
    const tip=[a.x,a.y,0],next=[b.x,b.y,0];
    facets.push(...ridge,...(sign>0?tip:next),...(sign>0?next:tip));
  }
}
const topper=new T.BufferGeometry();
topper.setAttribute('position',new T.Float32BufferAttribute(facets,3));
topper.computeVertexNormals();
const star=surface(tree.inner,topper,0xffc153,4600,.013);
star.position.y=2.115;
backing(star,0xffb443,.42);
const colors=[0xc98429,0xe03347,0xa8ddf6,0x55b09b,0x728ede];
const anchors=[
  {a:-.6,y:.24,r:.90}, {a:.71,y:-.41,r:1.2},
  {a:2.25,y:-.08,r:1.08}, {a:3.39,y:-.77,r:1.38},
  {a:4.65,y:-.63,r:1.47},
];
for(let i=0;i<5;i++){
  const anchor=anchors[i],parent=Math.sin(anchor.a)<0?tree.left:tree.right;
  const gift=makeGift(parent,colors[i]);
  gift.id=String(i);
  gift.root.position.set(Math.sin(anchor.a)*anchor.r,anchor.y,Math.cos(anchor.a)*anchor.r);
  gift.root.rotation.y=anchor.a;
  gift.restRotation=anchor.a;
  const support=new Dust();
  const knot=gift.root.position.clone();
  knot.y+=.32;
  let nearest=Infinity,hook;
  for(const pt of branchTips){
    if(pt.y<knot.y+.015||pt.y>knot.y+.4)continue;
    const distance=pt.distanceToSquared(knot);
    if(distance<nearest){hook=pt;nearest=distance}
  }
  if(hook){
    const bend=knot.clone().lerp(hook,.45);
    bend.y-=.045;
    const wire=new T.QuadraticBezierCurve3(knot,bend,hook).getPoints(10);
    for(let j=0;j<10;j++)support.line(wire[j].toArray(),wire[j+1].toArray(),18,0xb79151,.004);
  }
  support.object(parent,.011);
  gift.bodyTarget=new T.Mesh(new T.BoxGeometry(.46,.34,.40),invisible);
  gift.root.add(gift.bodyTarget);
  gift.bodyTarget.userData={kind:'gift',gift};
  gift.lidTarget.userData={kind:'lid',gift};
  gift.rimTarget.userData={kind:'mouth',gift};
  gifts.push(gift);
  if(i===0){
    const charm=surface(gift.root,new T.ShapeGeometry(starShape(.055)),0xfff0b4,500,.009);
    charm.position.set(.13,-.06,.205);
  }
}
const bells=[];
for(const {x,y,z} of bellCenters){
  const bell=makeBell(x<0?tree.left:tree.right,x,y,z,.65);
  bells.push(bell);
}
// A stationary tableau on snow, with its own joints. It follows the tree's rotation.
const sleigh=makeSleigh(),elf=makeElf();
const procession=new T.Group();
tree.inner.add(procession);
procession.add(sleigh.root,elf.root);
sleigh.root.rotation.y=-.17;elf.root.rotation.y=-.47;
const powder=new Dust(), lamplight=new Dust();
const iceTint=new T.Color(0x93b6de),flameTint=new T.Color(0xffbc5c),snowTint=new T.Color();
for(let i=0;i<24500*quality;i++){
 const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random());
 const x=Math.cos(a)*r*3.58,z=Math.sin(a)*r*1.4;
 const edge=1-T.MathUtils.smoothstep(r,.59,1);
 const y=-.015+.009*Math.sin(6*x+z)+.011*Math.sin(9*z)+.008*Math.random()-.11*(1-edge);
 const glow=Math.exp(-((x-1.71)**2+(z-.04)**2)*4);
 powder.add(x,y,z,snowTint.copy(iceTint).lerp(flameTint,glow**.69),(.032+Math.random()*.165+glow*.3)*edge);
 if(i%29===0)lamplight.add(x,y+Math.random()**4*.46,z,0xffda89,Math.random()*.88*edge);
}
const drift=powder.object(procession,.012);
const sparks=lamplight.object(procession,.012);
function frameProcession(){
 const wide=T.MathUtils.smoothstep(camera.aspect,.88,1.43);
 const scale=.72+.22*wide;
 procession.position.set(0,-1.965,1.14);
 sleigh.root.position.set(-.61-.79*wide,0,.17);
 sleigh.root.scale.setScalar(scale);
 elf.root.position.set(1.55+.52*wide,0,.08);
 elf.root.scale.setScalar(.84+.23*wide);
 drift.scale.x=sparks.scale.x=.72+.28*wide;
}
tree.animations.push(time=>{
 sleigh.animate(time);elf.animate(time);
 sparks.position.y=.026*Math.sin(time*.76);
});
function build(id) {
  if(worlds.has(id))return worlds.get(id);
  const w=createWorld(id);
  populateWorld(w,id);
  if(id==='0'){
    const shape=starShape(2.05);shape.holes.push(new T.Path(starShape(.58).getPoints().reverse()));
    const geometry=new T.ExtrudeGeometry(shape,{depth:.38,bevelEnabled:false});geometry.translate(0,0,-.19);
    const plain=geometry.index?geometry.toNonIndexed():geometry;
    for(const side of [-1,1]){
      const coordinates=plain.attributes.position.array,triangles=[];
      for(let i=0;i<coordinates.length;i+=9){
        const center=(coordinates[i]+coordinates[i+3]+coordinates[i+6])/3;
        if(center*side<0)continue;
        for(let vertex=0;vertex<3;vertex++){
          const offset=i+vertex*3;
          triangles.push(side*Math.max(0,coordinates[offset]*side),coordinates[offset+1],coordinates[offset+2]);
        }
      }
      const half=new T.BufferGeometry();
      half.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
      half.computeVertexNormals();
      subjectProxy(w,half,side<0?w.left:w.right);
    }
    geometry.dispose();if(plain!==geometry)plain.dispose();
  }else{
    for(const side of [-1,1]){
      const proxy=subjectProxy(w,new T.BoxGeometry(2,3.4,3.5),side<0?w.left:w.right);
      proxy.position.x=side*.95;
    }
  }
  return w;
}
const snowDust=new Dust();
for(let i=0;i<158*quality;i++)snowDust.add((Math.random()-.5)*14,(Math.random()-.5)*10,(Math.random()-.5)*9,0xb3c6e1,.09+Math.random()*.18);
const snow=snowDust.object(scene,.016);
const snowStart=snow.geometry.attributes.position.array.slice();
const returnGift=makeGift(scene,0xe6c393);
returnGift.root.scale.setScalar(.66);returnGift.open=1;returnGift.lid.position.y=.54;returnGift.lid.rotation.z=-.7;returnGift.rim.visible=true;
returnGift.root.visible=false;
returnGift.bodyTarget=new T.Mesh(new T.BoxGeometry(.46,.34,.40),invisible);
returnGift.root.add(returnGift.bodyTarget);
for(const target of [returnGift.bodyTarget,returnGift.lidTarget,returnGift.rimTarget]){
 target.userData={kind:'gift',gift:returnGift};
}

const cursorDust=new Dust();
for(let i=0;i<95;i++){
 const a=i/95*Math.PI*2;cursorDust.add(Math.cos(a)*.065,Math.sin(a)*.065,0,0xffe4b5,1);
}
const cursors=[0,1].map(()=>{
 const p=particles(cursorDust.positions,cursorDust.colors,.019);
 p.material.depthTest=false;p.renderOrder=100;scene.add(p);p.visible=false;return p;
});
const mainTarget=new T.WebGLRenderTarget(innerWidth,innerHeight,{type:T.HalfFloatType});
const compositeScene=new T.Scene();
const compositeCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
const compositeMaterial=new T.ShaderMaterial({
 uniforms:{opacity:{value:1},skyMap:sky.uniform,source:{value:mainTarget.texture},texel:{value:new T.Vector2(1/innerWidth,1/innerHeight)}},
 vertexShader:'varying vec2 uvScreen; void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform float opacity; uniform sampler2D source; uniform vec2 texel; varying vec2 uvScreen;
 ${cosmosGLSL}
 vec3 highlights(vec2 at) {
   vec3 c=texture2D(source,at).rgb;
   return c*smoothstep(.68,1.65,max(c.r,max(c.g,c.b)));
 }
 void main(){
   vec3 base=texture2D(source,uvScreen).rgb;
   vec2 s=texel*1.55;
   vec3 nearGlow=highlights(uvScreen+s)+highlights(uvScreen-s)
     +highlights(uvScreen+vec2(s.x,-s.y))+highlights(uvScreen+vec2(-s.x,s.y));
   s*=2.48;
   vec3 farGlow=highlights(uvScreen+vec2(s.x,0.))+highlights(uvScreen-vec2(s.x,0.))
     +highlights(uvScreen+vec2(0.,s.y))+highlights(uvScreen-vec2(0.,s.y));
   vec3 background=cosmos(uvScreen,texel);
   gl_FragColor=vec4(base+nearGlow*.088+farGlow*.029+background,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`,
 depthTest:false,depthWrite:false,
});
compositeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),compositeMaterial));
const feedbackDust=new Dust();
for(let i=0;i<180;i++){
 const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*.12;
 feedbackDust.add(Math.cos(a)*r,Math.sin(a)*r,(Math.random()-.5)*.05,0xffeac0,.8+Math.random()*.5);
}
const feedback=[0,1].map(()=>{
 const p=particles(feedbackDust.positions,feedbackDust.colors,.018);
 p.material.depthWrite=false;p.visible=false;scene.add(p);return p;
});
const portalScene=new T.Scene();
const portalCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
// Match the sky, exposure and highlight filtering on both sides of the transition.
const portalMaterial=new T.ShaderMaterial({
  uniforms:{skyMap:sky.uniform,source:{value:null},texel:{value:new T.Vector2()},opacity:{value:1}},
  vertexShader:'varying vec2 uvScreen; void main(){uvScreen=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:compositeMaterial.fragmentShader,
  depthTest:false,depthWrite:false,transparent:true
});
const portalQuad=new T.Mesh(new T.PlaneGeometry(2,2),portalMaterial);portalScene.add(portalQuad);

function setCamera(cam,state) {
 cam.position.set(0,.12,(state.displayZoom??state.zoom)*Math.max(1,.85/camera.aspect));
 cam.lookAt(0,0,0);cam.aspect=camera.aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld();
}
function applyState(w) {
 const s=states.get(w.id);
 w.root.rotation.set(s.pitch,s.yaw,0);
 w.detail=T.MathUtils.clamp((3.5-s.zoom)/2.8,0,1);
 w.left.position.x=0;w.right.position.x=0;
 const granular=w.detail>.60;
 if(w.granular!==granular){
  w.granular=granular;
  w.root.traverse(object=>{
   if(object.userData.particleOccluder)object.visible=object.userData.backing||!granular;
  });
 }
}
function setGiftOpen(gift,value) {
 if(value>0&&!populateWorld)return;
 gift.open=T.MathUtils.clamp(value,0,1);
 gift.lid.position.set(-gift.open*.10,.18+gift.open*.55,0);
 gift.lid.rotation.z=-gift.open*1.05;
 gift.bow.scale.setScalar(1+Math.sin(gift.open*Math.PI)*.45);
 gift.rim.visible=gift.open>.80;
 if(gift.open>.12&&!gift.preview) {
  build(gift.id);
  const target=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType});
  const material=new T.MeshBasicMaterial({map:target.texture,side:T.DoubleSide});
  const opening=new T.Mesh(new T.PlaneGeometry(.405,.345),material);
  opening.rotation.x=-Math.PI/2;opening.position.y=.155;
  gift.root.add(opening);gift.preview={target,opening};
 }
 if(gift.preview)gift.preview.opening.visible=gift.open>.12;
}
function renderPreview(gift,time) {
 if(!gift.preview)return;
 const w=build(gift.id);
 const starVisible=opening.star.visible;opening.star.visible=false;
 const visibility=[...worlds.values()].map(item=>[item,item.root.visible]);
 for(const item of worlds.values())item.root.visible=item===w;
 const snowVisible=snow.visible;snow.visible=false;
 const returnVisible=returnGift.root.visible;returnGift.root.visible=false;
 const cursorVisibility=cursors.map(c=>c.visible);cursors.forEach(c=>c.visible=false);
 const feedbackVisibility=feedback.map(c=>c.visible);feedback.forEach(c=>c.visible=false);
 applyState(w);w.animations.forEach(fn=>fn(time));
 setCamera(previewCamera,states.get(gift.id));
 const oldRatio=uniforms.pixelRatio.value;
 const oldHeight=uniforms.viewportHeight.value;
 uniforms.pixelRatio.value=1;
 uniforms.viewportHeight.value=gift.preview.target.height;
 renderer.setRenderTarget(gift.preview.target);renderer.render(scene,previewCamera);renderer.setRenderTarget(null);
 for(const [item,visible]of visibility)item.root.visible=visible;
 uniforms.pixelRatio.value=oldRatio;
 uniforms.viewportHeight.value=oldHeight;
 opening.star.visible=starVisible;snow.visible=snowVisible;returnGift.root.visible=returnVisible;cursors.forEach((c,i)=>c.visible=cursorVisibility[i]);feedback.forEach((c,i)=>c.visible=feedbackVisibility[i]);
}
function projectPoint(point) {
 const p=point.clone().project(camera);
 return {x:(p.x+1)/2,y:(1-p.y)/2};
}
function screenPoint(x,y,distance) {
 return new T.Vector3(x*2-1,1-y*2,.5).unproject(camera).sub(camera.position).normalize().multiplyScalar(distance).add(camera.position);
}
function cancelGrabs() {
 for(const hand of hands.values()){hand.target=null;hand.lastTap=null;hand.armed=false;hand.blocked=true;}
}
function startTransition(gift,returning=false) {
 if(transition)return;
 cancelGrabs();
 const p=new T.Vector3();
 if(returning){
  current='tree';
  for(const [id,w]of worlds)w.root.visible=id==='tree';
  returnGift.root.visible=false;
  applyState(tree);setCamera(camera,states.get('tree'));scene.updateMatrixWorld(true);
 }
 gift.root.getWorldPosition(p);
 const screen=projectPoint(p);
 const previewScale=Math.min(1,2048/Math.max(mainTarget.width,mainTarget.height));
 gift.preview.target.setSize(Math.round(mainTarget.width*previewScale),Math.round(mainTarget.height*previewScale));
 transition={gift,returning,start:performance.now(),screen};
 enteredGift=gift;refresh();
 if(!returning){
  const color=new T.Color(colors[Number(gift.id)]);
  const paper=[...returnGift.body.children.slice(0,-1),returnGift.lid.children[0]];
  for(const object of paper){
   const backingMesh=object.children.find(o=>o.userData.backing);
   if(backingMesh)backingMesh.material.uniforms.base.value.copy(color).multiplyScalar(.22);
   const attribute=object.geometry?.attributes.color;
   if(!attribute)continue;
   for(let i=0;i<attribute.count;i++){
    const brightness=.60+(i%11)/22;
    attribute.setXYZ(i,color.r*brightness,color.g*brightness,color.b*brightness);
   }
   attribute.needsUpdate=true;
  }
 }
}
function finishTransition() {
 transition.gift.preview.target.setSize(512,512);
 current=transition.returning?'tree':transition.gift.id;
 for(const [id,w]of worlds)w.root.visible=id===current;
 if(transition.returning)setGiftOpen(transition.gift,0);
 returnGift.root.visible=current!=='tree';transition=null;cancelGrabs();refresh();
}
function toggleZoomLock() {
 if(transition||openingGift)return;
 zoomLocked=!zoomLocked;
 zoomLockButton.setAttribute('aria-pressed',String(zoomLocked));
 const state=states.get(current);
 if(zoomLocked)state.zoom=state.displayZoom;
 for(const hand of hands.values()){
  hand.zoomAperture=hand.openness;
  hand.zoomDelta=0;
  hand.lastZoomAt=undefined;
 }
}
zoomLockButton.onclick=toggleZoomLock;

function hit(hand) {
 if(!zoomLockButton.hidden){
  const bounds=zoomLockButton.getBoundingClientRect();
  const dx=hand.x*innerWidth-(bounds.left+bounds.width/2);
  const dy=hand.y*innerHeight-(bounds.top+bounds.height/2);
  if(Math.hypot(dx,dy)<=bounds.width/2+12)return {kind:'zoom-lock'};
 }
 ray.setFromCamera(new T.Vector2(hand.x*2-1,1-hand.y*2),camera);
 const w=worlds.get(current);
 const objects=[...w.proxies];
 if(current==='tree'){
  for(const gift of gifts){objects.push(gift.bodyTarget,gift.lidTarget);if(gift.open>.80)objects.push(gift.rimTarget);}
 }else objects.push(returnGift.bodyTarget,returnGift.lidTarget,returnGift.rimTarget);
 const hits=ray.intersectObjects(objects,true);
 const nearest=hits[0];
 const direct=nearest?.object.userData.kind?nearest.object.userData:nearest?.object.parent.userData;
 if(direct?.gift)return {kind:direct.kind,gift:direct.gift,open:direct.gift.open,point:nearest.point.clone()};

 // Allow a finger-sized screen margin, but reject branch gifts behind the tree.
 let candidate=null,best=Infinity;
 for(const gift of current==='tree'?gifts:[returnGift]){
  const center=gift.bodyTarget.getWorldPosition(new T.Vector3());
  const screen=projectPoint(center);
  const pixels=Math.hypot((screen.x-hand.x)*innerWidth,(screen.y-hand.y)*innerHeight);
  const radius=Math.max(38,Math.min(innerWidth,innerHeight)*.065);
  if(pixels>radius||pixels>=best)continue;
  if(gift!==returnGift){
   ray.setFromCamera(new T.Vector2(screen.x*2-1,1-screen.y*2),camera);
   const obstruction=ray.intersectObjects(w.proxies,true)[0];
   if(obstruction&&obstruction.distance+.32<camera.position.distanceTo(center))continue;
  }
  candidate={kind:'gift',gift,open:gift.open,point:center};best=pixels;
 }
 if(candidate)return candidate;
 if(direct?.kind==='subject')return {kind:'rotate',point:nearest.point.clone()};
 return {kind:'zoom'};
}
function beginGrab(hand,now,target) {
 if(!hand.armed||hand.blocked||transition||openingGift)return;
 const previous=hand.lastTap;
 const sticky=previous&&now-previous.time<=1300&&Math.hypot(hand.x-previous.x,hand.y-previous.y)<.14;
 if(target.kind==='zoom-lock'){
  if(![...hands.values()].some(other=>other.target?.kind==='zoom-lock'))toggleZoomLock();
  hand.lastTap=null;
 }
 hand.target=sticky&&target.kind!=='zoom-lock'?{kind:'gift',gift:previous.gift,open:previous.gift.open}:target;
 if(hand.target.point)hand.target.localPoint=worlds.get(current).root.worldToLocal(hand.target.point.clone());
 hand.start={x:hand.x,y:hand.y};hand.last={...hand.start};hand.grabAt=now;
 hasInteracted=true;
 const state=states.get(current);state.vx=state.vy=0;
}
function releaseGrab(hand,now=null) {
 const target=hand.target;
 hand.target=null;
 if(now===null||!target?.gift){
  hand.lastTap=null;
  return;
 }
 const moved=Math.hypot(hand.x-hand.start.x,hand.y-hand.start.y);
 if(now-hand.grabAt>700||moved>.10){
  hand.lastTap=null;
  return;
 }
 const previous=hand.lastTap;
 if(previous?.gift===target.gift&&now-previous.time<=1300&&!openingGift&&!transition){
  const gift=target.gift;
  gift.tapUntil=0;
  if(gift===returnGift){
   startTransition(enteredGift,true);
  }else{
   enter(gift);cancelGrabs();
  }
 }else{
  hand.lastTap={gift:target.gift,time:now,x:hand.x,y:hand.y};
  target.gift.tapUntil=performance.now()+1300;
 }
}
function trackHands(result,now) {
 if(result.landmarks.length){lastHandVisible=now;if(error.dataset.tracking==='true'){error.textContent='';delete error.dataset.tracking;}}
 const seen=new Set();
 let wave=0;
 for(let i=0;i<result.landmarks.length;i++){
  const p=result.landmarks[i],id=result.handedness[i][0].categoryName;
  seen.add(id);
  let h=hands.get(id);
  const raw={x:1-p[8].x,y:p[8].y};
  if(!h){h={...raw,pinched:false,armed:false,blocked:true,count:0,seen:now};hands.set(id,h);}
  const dt=Math.min(.1,(now-h.seen)/1000);h.seen=now;
  const smoothing=1-Math.exp(-Math.max(.016,dt)*17);
  h.x+=(raw.x-h.x)*smoothing;h.y+=(raw.y-h.y)*smoothing;
  const aspect=video.videoWidth/video.videoHeight||4/3;
  const distance=(a,b)=>Math.hypot((a.x-b.x)*aspect,a.y-b.y);
  const palmX=1-(p[0].x+p[5].x+p[9].x+p[13].x+p[17].x)/5;
  const previousPalm=h.palmX;
  h.palmX=previousPalm===undefined?palmX:previousPalm+(palmX-previousPalm)*smoothing;
  const extended=[8,12,16,20].filter(tip=>distance(p[tip],p[0])>distance(p[tip-2],p[0])*1.12).length;
  const palmLength=Math.max(.025,distance(p[0],p[9]));
  const aperture=[12,16,20].reduce((sum,tip)=>sum+distance(p[tip],p[tip-3])/palmLength,0)/3;
  const openness=T.MathUtils.clamp((aperture-.20)/.95,0,1);
  const previousOpenness=h.openness;
  h.openness=previousOpenness===undefined?openness:previousOpenness+(openness-previousOpenness)*smoothing;
  h.openDelta=previousOpenness===undefined?0:h.openness-previousOpenness;
  const ratio=distance(p[8],p[4])/palmLength;
  const openPalm=extended>=3;
  const aim=hit(h);
  h.overZoomLock=aim.kind==='zoom-lock';
  const pendingTap=h.lastTap&&now-h.lastTap.time<=1300&&Math.hypot(h.x-h.lastTap.x,h.y-h.lastTap.y)<.14;
  if(!h.pinched&&aim.gift)h.giftAim={target:aim,time:now,x:h.x,y:h.y};
  const recentAim=h.giftAim&&now-h.giftAim.time<=200&&Math.hypot(h.x-h.giftAim.x,h.y-h.giftAim.y)<.06;
  const target=h.overZoomLock||aim.gift||!recentAim?aim:h.giftAim.target;
  const giftGesture=!!(h.target?.gift||pendingTap||target.gift);
  const fingersReady=distance(p[8],p[0])/palmLength>1.05;
  if(!h.pinched&&ratio>=.42){h.armed=true;h.blocked=false;}
  if(!h.pinched)h.openRatio=Math.max(ratio,(h.openRatio??ratio)-.025);

  // Compare with the user's own opening, then latch a release distance for this pinch.
  const closing=ratio<.36||ratio<.56&&(h.openRatio??ratio)-ratio>.12;
  const pressed=h.pinched?ratio<h.releaseRatio:
   h.armed&&!h.blocked&&closing&&(h.overZoomLock||giftGesture||fingersReady&&Math.abs(h.openDelta)<.035);
  if(pressed!==h.pinched)h.count++;else h.count=0;
  if(h.count>=2){
   h.count=0;h.pinched=pressed;
   if(pressed){
    h.releaseRatio=T.MathUtils.clamp(ratio+.13,.40,.65);
    beginGrab(h,now,target);
   }else{
    h.openRatio=ratio;
    releaseGrab(h,now);
   }
  }

  if(zoomLocked||h.overZoomLock||h.zoomAperture===undefined||h.pinched||pressed||transition||openingGift)h.zoomAperture=h.openness;
  const apertureChange=h.openness-h.zoomAperture;
  h.zoomDelta=0;
  if(Math.abs(apertureChange)>.024){
   h.zoomDelta=apertureChange;h.zoomAperture=h.openness;h.lastZoomAt=now;
  }
  if(openPalm&&h.openPalm&&previousPalm!==undefined&&!h.pinched&&!pressed&&
    !h.overZoomLock&&(zoomLocked||Math.abs(h.openDelta)<.018&&now-(h.lastZoomAt??-Infinity)>120)){
   const delta=h.palmX-previousPalm;
   if(Math.abs(delta)>.002&&Math.abs(delta)<.10&&Math.abs(delta)>Math.abs(wave))wave=delta;
  }
  h.openPalm=openPalm;
 }
 for(const [id,h]of hands){
  if(!seen.has(id)){
   states.get(current).vx=states.get(current).vy=0;h.openPalm=false;h.palmX=undefined;h.openness=undefined;h.openDelta=0;h.zoomAperture=undefined;h.giftAim=null;h.count=0;
   if(now-h.seen>260){
    releaseGrab(h);h.armed=false;h.blocked=true;hands.delete(id);
   }
  }
 }
 zoomLockButton.toggleAttribute('data-hand-hover',[...hands.entries()].some(([id,h])=>seen.has(id)&&h.overZoomLock));
 if(transition||openingGift)return;
 if([...hands.entries()].some(([id,h])=>h.target&&!seen.has(id)))return;
 const active=[...hands.values()].filter(h=>h.pinched&&h.target&&!h.blocked);
 const s=states.get(current);
 const palms=[...hands.entries()]
  .filter(([id,h])=>seen.has(id)&&!h.target&&!h.pinched)
  .map(([,h])=>h);
 if(!active.length&&palms.length){
  const delta=palms.reduce((sum,h)=>sum+h.zoomDelta,0)/palms.length;
  if(!zoomLocked&&delta){
   s.vx=s.vy=0;
   s.zoom=T.MathUtils.clamp(s.zoom*Math.exp(-delta*2.65),.72,12);
   hasInteracted=true;
  }else if(wave){
   s.yaw+=wave*7.5;s.vx=wave*.45;s.vy=0;
   hasInteracted=true;
  }
 }
 for(const h of active){
  const dx=h.x-h.last.x,dy=h.y-h.last.y,target=h.target;
  if(target.kind==='rotate'){
   s.yaw+=dx*6;s.pitch=T.MathUtils.clamp(s.pitch+dy*5,-1.5,1.5);
   s.vx=dx*1.2;s.vy=dy;
  }else if(target.kind==='lid'){
   setGiftOpen(target.gift,Math.min(target.open,target.open+(h.start.y-h.y)*4.5));
  }
  h.last={x:h.x,y:h.y};
 }
}
const canvas=renderer.domElement, mouse=document.querySelector('#mouse');
const back=document.querySelector('#back'), replay=document.querySelector('#replay'), hint=document.querySelector('#hint');
let mode='mouse',generation=0,drag=null,tap=null,gestureScale=0;
const opening=createOpening(scene,tree,uniforms,reducedMotion,()=>{lastHandVisible=performance.now();refresh()});
function refresh(){
 mouse.setAttribute('aria-pressed',String(mode==='mouse'));
 start.setAttribute('aria-pressed',String(mode==='hand'));
 start.querySelector('span').textContent=start.disabled?'连接中…':'手势';
 zoomLockButton.hidden=mode!=='hand';
 back.hidden=current==='tree'||!!transition;
 replay.disabled=!!transition||!!openingGift;
 replay.hidden=reducedMotion.matches||current!=='tree';
 hint.textContent=mode==='mouse'
  ? (current==='tree'?'拖动旋转　·　捏合或滚轮缩放　·　双击礼盒进入':'拖动旋转　·　捏合或滚轮缩放　·　Esc 返回')
  : '捏合拖动旋转　·　张合缩放　·　连续捏合两次打开礼盒';
}
function restore(){
 const s=states.get(current);
 Object.assign(s,{pitch:tilt(current),yaw:0,zoom:7.1,vx:0,vy:0});
 hasInteracted=true;cancelGrabs();tap=drag=null;
}
function pointerMode(message=''){
 generation++;mode='mouse';start.disabled=false;hands.clear();drag=tap=null;
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
 zoomLocked=false;zoomLockButton.setAttribute('aria-pressed','false');
 zoomLockButton.removeAttribute('data-hand-hover');delete error.dataset.tracking;
 error.textContent=message;refresh();
}
mouse.onclick=()=>pointerMode();
start.onclick=async()=>{
 if(mode==='hand'||start.disabled||opening.playing)return;
 const id=++generation;
 start.disabled=true;error.textContent='';refresh();
 try{
  const next=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'},audio:false});
  if(id!==generation){next.getTracks().forEach(t=>t.stop());return}
  stream=next;video.srcObject=stream;
  next.getVideoTracks()[0].addEventListener('ended',()=>{if(id===generation)pointerMode('摄像头已断开，已切回鼠标。')});
  await video.play();
  if(id!==generation)return;
  if(!model){
   const {FilesetResolver,HandLandmarker}=await import('./model/vision_bundle.mjs');
   if(id!==generation)return;
   const detector=await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('./model/wasm'),{
    baseOptions:{modelAssetPath:'./model/hand_landmarker.task'},runningMode:'VIDEO',numHands:2,
    minHandDetectionConfidence:.55,minTrackingConfidence:.6,
   });
   if(id!==generation){detector.close();return}
   model=detector;
  }
  mode='hand';tap=drag=null;start.disabled=false;lastVideo=-1;lastHandVisible=performance.now();refresh();
 }catch(e){
  if(id===generation)pointerMode(e.name==='NotAllowedError'?'摄像头未获授权，可继续使用鼠标或重新选择手势。':'摄像头或模型无法启动，已切回鼠标。');
 }
};
addEventListener('pagehide',()=>pointerMode());
const busy=()=>!!transition||!!openingGift||opening.playing;
const enabled=()=>mode==='mouse'&&!busy();
function zoom(factor){
 const s=states.get(current);
 s.zoom=T.MathUtils.clamp(s.zoom*factor,.72,12);
 hasInteracted=true;tap=null;
}
function rotate(dx,dy){
 lastPointerMotion=performance.now();
 const s=states.get(current);
 s.yaw+=dx;s.pitch=T.MathUtils.clamp(s.pitch+dy,-1.5,1.5);
 s.vx=s.vy=0;hasInteracted=true;tap=null;
}
function enter(gift){
 if(busy())return;
 if(gift===returnGift)startTransition(enteredGift,true);
 else {
   if(!populateWorld)preloadGifts();
   openingGift={gift,start:populateWorld?performance.now():null,from:gift.open};
 }
 tap=null;refresh();
}
function goBack(){if(!busy()&&current!=='tree')enter(returnGift)}
back.onclick=goBack;
function cancelWaiting(){
 if(openingGift?.start===null){openingGift=null;refresh();return true}
 return false;
}
document.querySelector('#reset').onclick=()=>{if(!cancelWaiting()&&!busy())restore()};
document.querySelector('#skip').onclick=opening.finish;
replay.onclick=()=>{
 if(busy()||current!=='tree')return;
 restore();states.get(current).displayZoom=7.1;
 hands.clear();zoomLockButton.removeAttribute('data-hand-hover');
 if(error.dataset.tracking){error.textContent='';delete error.dataset.tracking}
 for(const gift of gifts)setGiftOpen(gift,0);
 opening.play();
};
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(opening.playing)opening.finish();else if(!cancelWaiting())goBack()}
 if(!enabled()||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotate(e.key==='ArrowLeft'?-.12:.12,0);
 if(e.key==='ArrowUp'||e.key==='ArrowDown')rotate(0,e.key==='ArrowUp'?-.1:.1);
 if(e.key==='+'||e.key==='=')zoom(.86);
 if(e.key==='-')zoom(1.16);
 if(e.key==='0')restore();
 if(current==='tree'&&/^[1-5]$/.test(e.key))enter(gifts[Number(e.key)-1]);
});
function aim(e){return hit({x:e.clientX/innerWidth,y:e.clientY/innerHeight}).gift}
canvas.onpointerdown=e=>{
 if(!enabled()||e.button!==0||!e.isPrimary)return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 hasInteracted=true;canvas.style.cursor='grabbing';
};
canvas.onpointermove=e=>{
 if(!enabled())return;
 if(!drag){canvas.style.cursor=aim(e)?'pointer':'grab';return}
 if(e.pointerId!==drag.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<5)return;
 drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;
 rotate(dx*5.4/Math.min(innerWidth,innerHeight),dy*4.2/Math.min(innerWidth,innerHeight));
};
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const moved=drag.moved;drag=null;canvas.style.cursor='grab';
 if(!enabled()||moved)return;
 const gift=aim(e),now=performance.now();
 if(gift&&tap?.gift===gift&&now-tap.time<530){enter(gift);return}
 tap=gift?{gift,time:now}:null;
 if(gift){gift.tapUntil=now+650;hint.textContent=gift===returnGift?'双击礼盒返回圣诞树':(['星光','雪村','雪林','钟楼','极光山谷'][+gift.id]+'　·　双击进入');setTimeout(()=>{if(tap?.time===now)tap=null;refresh()},1400)}
 else if(e.detail===2)restore();
};
canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;canvas.style.cursor='grab'};
canvas.ondblclick=e=>{if(enabled()&&!aim(e))restore()};
canvas.addEventListener('wheel',e=>{
 if(!enabled())return;
 e.preventDefault();
 if(gestureScale)return;
 const unit=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
 if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY))rotate(-e.deltaX*unit*.005,0);
 else zoom(Math.exp(T.MathUtils.clamp(e.deltaY*unit*(e.ctrlKey?.011:.002),-.35,.35)));
},{passive:false});
for(const name of ['gesturestart','gesturechange','gestureend']){
 canvas.addEventListener(name,e=>{
  if(name==='gestureend'){gestureScale=0;return}
  if(!enabled())return;
  e.preventDefault();
  if(name==='gesturechange'&&gestureScale&&e.scale>0)zoom(gestureScale/e.scale);
  gestureScale=e.scale;
 },{passive:false});
}
reducedMotion.addEventListener('change',refresh);
camera.aspect=innerWidth/innerHeight;frameProcession();refresh();opening.play();preloadGifts();
let nativeRatio=1,interactive=false,slowFrames=0,lastMotion=-Infinity,lastPointerMotion=-Infinity,previousYaw=0,previousPitch=0;
function setResolution(ratio){
 renderer.setPixelRatio(ratio);
 uniforms.pixelRatio.value=ratio;
 uniforms.viewportHeight.value=innerHeight;
 mainTarget.setSize(Math.max(1,Math.floor(innerWidth*ratio)),Math.max(1,Math.floor(innerHeight*ratio)));
 compositeMaterial.uniforms.texel.value.set(1/mainTarget.width,1/mainTarget.height);
}
function resize(){
 nativeRatio=Math.min(devicePixelRatio,2.5,Math.sqrt(8200000/(innerWidth*innerHeight)));
 interactive=false;slowFrames=0;
 renderer.setSize(innerWidth,innerHeight);
 setResolution(nativeRatio);

 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();frameProcession();
}
addEventListener('resize',resize);resize();
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-(lastFrame||now))/1000);lastFrame=now;frame++;
 const time=reducedMotion.matches?0:now/1000;uniforms.time.value=time;
 if(!opening.playing&&mode==='hand'&&model&&stream&&video.readyState>=2&&video.currentTime!==lastVideo&&now-lastDetection>50){
  lastVideo=video.currentTime;lastDetection=now;
  try{trackHands(model.detectForVideo(video,now),now);}
  catch{model.close();model=null;pointerMode('手势识别中断，已切回鼠标。')}
 }
 if(!opening.playing&&mode==='hand'&&stream&&model&&now-lastHandVisible>1800){
  error.dataset.tracking='true';
  error.textContent='未识别到手，请将整只手放进镜头，并先张开拇指和食指。';
 }
 if(openingGift){
  if(worldError){
    openingGift=null;refresh();hint.textContent='礼盒加载失败，请刷新页面重试';
  }else if(!populateWorld){
    hint.textContent='正在加载礼盒…　点击复位可取消';
  }else{
    openingGift.start??=now;
    const {gift,start:openedAt,from}=openingGift;
    const progress=T.MathUtils.clamp((now-openedAt)/550,0,1);
    setGiftOpen(gift,T.MathUtils.lerp(from,1,progress*progress*(3-2*progress)));
    if(progress===1){
     openingGift=null;startTransition(gift);
    }
  }
 }
 const s=states.get(current),w=worlds.get(current);
 s.displayZoom=T.MathUtils.lerp(s.displayZoom??s.zoom,s.zoom,1-Math.exp(-dt*10));
 if(!opening.playing&&!hasInteracted&&!reducedMotion.matches&&current==='tree')s.yaw+=(Math.sin(time*.12)*.13-s.yaw)*(1-Math.exp(-dt*2));
 if(![...hands.values()].some(h=>h.target)&&!transition){
  s.yaw+=s.vx*dt*60;s.pitch=T.MathUtils.clamp(s.pitch+s.vy*dt*60,-1.5,1.5);
  s.vx*=Math.exp(-dt*10);s.vy*=Math.exp(-dt*10);
 }
 applyState(w);setCamera(camera,s);
 w.animations.forEach(fn=>fn(time));
 for(const bell of bells){bell.root.rotation.z=Math.sin(time*1.4+bell.root.position.x)*.025+s.vx*.4;bell.clapper.rotation.z=Math.sin(time*1.4-.6)*.04;}
 for(const gift of gifts){
  gift.root.rotation.z=Math.sin(time*1.1+gift.root.position.x)*.012+s.vx*.2;
  if(!openingGift){
   const pulse=now<(gift.tapUntil||0)?1.4:1+Math.sin(gift.open*Math.PI)*.45;
   gift.bow.scale.lerp(new T.Vector3(pulse,pulse,pulse),1-Math.exp(-dt*12));
  }
  const holding=[...hands.values()].some(h=>h.target?.kind==='mouth'&&h.target.gift===gift);
  if(gift.preview&&!holding&&!transition)gift.preview.opening.scale.lerp(new T.Vector3(1,1,1),1-Math.exp(-dt*6));
 }
 const snowPositions=snow.geometry.attributes.position.array;
 for(let i=0;i<snowPositions.length;i+=3){
  snowPositions[i]=snowStart[i]+Math.sin(time*.13+i)*.08;
  snowPositions[i+1]=((snowStart[i+1]+5-time*.045)%10+10)%10-5;
 }
 snow.geometry.attributes.position.needsUpdate=true;
 returnGift.root.position.copy(screenPoint(.12,.83,camera.position.z*.72));
 returnGift.root.scale.setScalar(.66*s.displayZoom/7.1);
 returnGift.root.rotation.set(.35,.2,0);
 returnGift.bow.scale.setScalar(now<(returnGift.tapUntil||0)?1.4:1);
 const tracked=[...hands.values()];
 cursors.forEach((cursor,i)=>{
  const h=tracked[i];cursor.visible=!!h;
  if(!h){feedback[i].visible=false;return;}
  cursor.position.copy(screenPoint(h.x,h.y,camera.position.z*.55));
  cursor.scale.setScalar((h.pinched?.62:1)*s.displayZoom/7.1);
  cursor.material.uniforms.pointSize.value=h.pinched?.035:.019;
  if(frame%4===0&&!h.target)h.hover=hit(h);
  const target=h.target||h.hover;
  cursor.material.uniforms.pointSize.value=h.pinched?.045:(target?.kind==='zoom'?.017:.028);
  const sparkle=feedback[i];
  sparkle.visible=!!target&&target.kind!=='zoom';
  const attachment=target?.localPoint?w.root.localToWorld(target.localPoint.clone()):target?.point;
  sparkle.position.copy(attachment||cursor.position);
  const radius=h.pinched?.35:1;
  sparkle.scale.lerp(new T.Vector3(radius,radius,radius),1-Math.exp(-dt*12));
  sparkle.rotation.z=time*.3;
 });
 // Reduce cost only during sustained movement. The sky stays at its original resolution.
 const moving=now-lastPointerMotion<110||Math.abs(s.vx)+Math.abs(s.vy)>.00025||
  Math.abs(s.zoom-s.displayZoom)>.008||(hasInteracted&&Math.abs(s.yaw-previousYaw)+Math.abs(s.pitch-previousPitch)>.001);
 previousYaw=s.yaw;previousPitch=s.pitch;
 if(moving)lastMotion=now;
 if(!transition&&!opening.playing&&!openingGift){
   slowFrames=moving&&dt>.026?slowFrames+1:Math.max(0,slowFrames-2);
   if(!interactive&&nativeRatio>1.45&&slowFrames>=12){
     interactive=true;setResolution(Math.max(1.4,nativeRatio*.77));
   }else if(interactive&&now-lastMotion>450){
     interactive=false;slowFrames=0;setResolution(nativeRatio);
   }
 }
 opening.tick(now,camera,current==='tree');
 if(current==='tree'&&!opening.playing&&!transition){
  for(let i=0;i<gifts.length;i++)if(gifts[i].open>.12&&frame%10===i*2)renderPreview(gifts[i],time);
 }
 if(transition)renderPreview(transition.gift,time);
 renderer.setRenderTarget(mainTarget);renderer.render(scene,camera);renderer.setRenderTarget(null);
 renderer.render(compositeScene,compositeCamera);
 if(transition){
  const u=T.MathUtils.clamp((now-transition.start)/950,0,1),ease=u*u*(3-2*u);
  const amount=transition.returning?1-ease:ease;
  const preview=transition.gift.preview.target;
  portalMaterial.uniforms.source.value=preview.texture;
  portalMaterial.uniforms.texel.value.set(1/preview.width,1/preview.height);
  portalMaterial.uniforms.opacity.value=transition.returning?Math.min(1,(1-u)*3):1;
  const start=transition.screen;
  portalQuad.position.set((start.x*2-1)*(1-amount),(1-start.y*2)*(1-amount),0);
  portalQuad.scale.set(.06+.94*amount,.06+.94*amount,1);
  renderer.autoClear=false;renderer.clearDepth();renderer.render(portalScene,portalCamera);renderer.autoClear=true;
  if(u>=1)finishTransition();
 }
});
