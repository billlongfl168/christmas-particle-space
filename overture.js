import * as T from './model/three.module.js';
import {lettering} from './materials.js';

// Sample the live tree in world space, including its ribbons and ornaments.
function sampleTree(root) {
  root.updateMatrixWorld(true);
  const p=new T.Vector3(), dest=[], colors=[];
  root.traverseVisible(o=>{
    if(!o.isPoints)return;
    const {position,color}=o.geometry.attributes;
    for(let i=0;i<position.count;i+=1){
      if(Math.random()>.083)continue;
      p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
      dest.push(p.x,p.y,p.z);
      colors.push(color.getX(i),color.getY(i),color.getZ(i));
    }
  });
  return {dest,colors};
}
async function sampleScript(count){
  const mask=new Image();
  mask.src=lettering;
  await mask.decode();
  const {width:w,height:h}=mask,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(mask,0,0);
  const pixels=ctx.getImageData(0,0,w,h).data, ink=[];
  for(let i=0;i<w*h;i++)if(pixels[i*4]>128)ink.push(i);
  const targets=[];
  for(let i=0;i<count;i++){
    const k=ink[Math.floor(Math.random()*ink.length)];
    targets.push(((k%w)+Math.random())/w-.5,(h*.5-Math.floor(k/w)-Math.random())/w,Math.random());
  }
  return targets;
}
export function createOpening(scene,tree,uniforms,reduced,onReady){
  const clock={value:0},width={value:1},aspect={value:1};
  let cloud,started=null,playing=false,loading;
  async function build(){
    const {dest,colors}=sampleTree(tree.root);
    const shape=await sampleScript(dest.length/3);
    const g=new T.BufferGeometry();
    for(const [key,values] of Object.entries({position:dest,ink:shape,tint:colors}))
      g.setAttribute(key,new T.Float32BufferAttribute(values,3));
    const mat=new T.ShaderMaterial({
      depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
      uniforms:{clock,width,aspect,ratio:uniforms.pixelRatio},
      vertexShader:`
        uniform float clock,width,aspect,ratio;
        attribute vec3 ink,tint;
        varying vec3 glow;
        float hash(float p){return fract(sin(p)*43758.5453);}
        void main(){
          float s=ink.z,a=6.283*hash(s*71.),r=hash(s*298.);
          float t=clock;
          float form=smoothstep(.16+.72*r+.52*(ink.x+.5),2.3+.68*r+.42*ink.x,t);
          float gather=smoothstep(4.55+.54*s-.21*position.y,6.78+.52*r-.12*position.y,t);
          vec3 text=vec3(ink.xy*width,(s-.5)*.064);
          float angle=a+t*(.52+r*.45)+form*2.1;
          vec3 dust=vec3(cos(angle)*(.1+r)*max(4.,aspect*3.6),sin(angle)*(.5+r*4.1),4.8*(s-.46));
          vec3 p=mix(dust,text,form);
          p.y+=.032*sin(1.8*t+ink.x*5.)*form;
          float curve=sin(gather*3.14159);
          p=mix(p,position,gather)+curve*vec3(1.2*sin(a+gather*3.),.45+cos(a)*.86,1.6*sin(a*3.));
          float wave=exp(-abs(ink.x-(t-3.15)*.86+.57)*17.);
          float twinkle=pow(max(0.,sin(s*280.+t*2.8)),16.);
          vec3 gold=mix(vec3(.59,.19,.036),vec3(1.,.77,.37),s);
          glow=mix(gold*(.19+.52*r+twinkle*.6+wave*2.8),tint*1.35,gather);
          glow*=smoothstep(0.,.7,t)*(1.-smoothstep(6.55,7.45,t));
          vec4 v=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*v;
          gl_PointSize=ratio*clamp((1.1+1.4*r+twinkle*1.6+wave*1.2)*6.5/(-v.z),1.,9.);
        }`,
      fragmentShader:`
        varying vec3 glow;
        void main(){
          float d=length(gl_PointCoord-.5)*2.;
          gl_FragColor=vec4(glow,exp(-d*d*3.7));
        }`
    });
    cloud=new T.Points(g,mat);cloud.frustumCulled=false;cloud.visible=false;scene.add(cloud);
  }
  // The same spark sweeps under the lettering and lands on the treetop.
  const star=new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d'),img=ctx.createImageData(256,256);
  for(let i=0;i<65536;i++){
    const x=(i%256-128)/128,y=(Math.floor(i/256)-128)/128,d=Math.hypot(x,y);
    const f=Math.exp(-d*6)*.62+Math.exp(-Math.abs(x*y)*178)*(1-Math.min(d,1))**2;
    img.data.set([255,223,161,Math.min(255,f*270)],i*4);
  }
  ctx.putImageData(img,0,0);
  star.material.map=new T.CanvasTexture(canvas);scene.add(star);
  const trailGeometry=new T.BufferGeometry();
  const trailPositions=new T.BufferAttribute(new Float32Array(480*3),3);
  trailGeometry.setAttribute('position',trailPositions);
  const tail=new T.Points(trailGeometry,new T.PointsMaterial({
    size:.047,map:star.material.map,color:0xffdb91,transparent:true,depthWrite:false,
    depthTest:false,blending:T.AdditiveBlending
  }));
  tail.frustumCulled=false;tail.visible=false;scene.add(tail);
  const seeds=Float32Array.from({length:480},()=>Math.random());
  function path(t,target){
    const u=T.MathUtils.clamp((t-3.15)/1.28,0,1),v=T.MathUtils.smoothstep(t,4.43,5.75);
    return target.set((u-.5)*width.value*(1-v),(-.24+.055*Math.sin(5.4*u))*width.value*(1-v)+2.115*v,.1);
  }
  const sample=new T.Vector3();
  function finish(){
    tail.visible=false;
    playing=false;started=null;uniforms.reveal.value=1;
    if(cloud)cloud.visible=false;
    tree.root.visible=true;star.visible=false;
    document.body.classList.remove('intro');onReady();
  }
  function play(){
    if(reduced.matches){finish();return;}
    playing=true;started=null;star.visible=false;
    document.body.classList.add('intro');
    loading??=build().catch(e=>{console.warn(e);finish()});
    tree.root.visible=false;
  }
  function tick(now,camera,isTree){
    if(!playing){
      star.visible=isTree&&camera.position.z>3.0;
      if(star.visible){
        star.position.set(0,2.115,0).applyQuaternion(tree.root.quaternion);
        star.scale.setScalar(.98);star.material.opacity=(.68+.08*Math.sin(uniforms.time.value*2.))*T.MathUtils.smoothstep(camera.position.z,3.,4.);
      }
      return;
    }
    if(reduced.matches){finish();return}
    if(!cloud)return;
    started??=now;const t=clock.value=(now-started)/1000;
    if(t>=7.45){finish();return}
    width.value=Math.min(7.5, camera.position.z*.87*camera.aspect*.84);
    aspect.value=camera.aspect;
    cloud.visible=true;
    tree.root.visible=t>6.1;
    uniforms.reveal.value=T.MathUtils.smoothstep(t,6.1,7.35);
    star.visible=t>3.15;
    path(t,star.position);
    tail.visible=t>3.15&&t<6.65;
    if(tail.visible){
      for(let i=0;i<seeds.length;i++){
        const delay=seeds[i]*Math.min(.88,t-3.15),phase=i*2.4+t*1.7;
        path(t-delay,sample);
        const spread=delay*delay*.24+.012;
        trailPositions.setXYZ(i,sample.x+Math.cos(phase)*spread,sample.y+Math.sin(phase)*spread-.14*delay,sample.z);
      }
      trailPositions.needsUpdate=true;
      tail.material.opacity=1-T.MathUtils.smoothstep(t,5.65,6.65);
    }
    star.material.opacity=T.MathUtils.smoothstep(t,3.15,3.4)*(.65+1.6*Math.exp(-((t-5.75)**2)/.13));
    star.scale.setScalar(1.3+2.65*Math.exp(-((t-5.75)**2)/.15));
  }
  return {play,finish,tick,star,get playing(){return playing}};
}
