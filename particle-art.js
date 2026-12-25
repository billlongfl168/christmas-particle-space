import * as T from './model/three.module.js';

import {pearl} from './materials.js';
const lightMap=new T.TextureLoader().load(pearl);
lightMap.flipY=false;
export const quality = innerWidth < 600 ? .58 : 1;
export const uniforms = {
  lightMap:{value:lightMap},
  reveal:{value:1},
  viewportHeight:{value:innerHeight},
  time: { value: 0 },
  pixelRatio: { value: Math.min(devicePixelRatio, 2.5) },
};
const vertexShader = `
attribute vec3 color;
attribute float seed;
uniform float time;
uniform float pointSize;
uniform float pixelRatio;
uniform float viewportHeight;
varying vec3 tint;
varying float diameter;
varying float coverage;
varying float polish;
void main() {
  vec4 view=modelViewMatrix*vec4(position,1.);
  float lamp=step(.034,pointSize);
  float gold=smoothstep(.02,.28,color.r-color.b);
  polish=mix(.16,.94,gold);
  float depth=clamp((view.z+7.)*.105,-.28,.17);
  float pulse=1.+lamp*(.74+.30*sin(seed*29.+time*1.4));
  tint=color*pulse*(1.+depth);
  gl_Position=projectionMatrix*view;
  float focal=.5*projectionMatrix[1][1]*viewportHeight;
  float size=pointSize*focal*(.88+.35*seed)/max(.12,-view.z);
  diameter=clamp(size*pixelRatio,1.7,96.);
  gl_PointSize=diameter;
  float density=mix(1.,.21,smoothstep(7.,38.,size));
  coverage=1.-smoothstep(density-.075,density+.075,fract(seed*37.19));
  coverage*=mix(.54,1.,smoothstep(.2,1.65,size*pixelRatio));
  if(coverage<.015)gl_Position=vec4(2.,2.,2.,1.);
}`;
const fragmentShader = `
uniform sampler2D lightMap;
uniform float reveal;
varying vec3 tint;
varying float diameter;
varying float coverage;
varying float polish;
void main() {
  vec2 q=gl_PointCoord*2.-1.;
  float r2=dot(q,q);
  if(r2>1. || coverage<.015) discard;
  float detail=smoothstep(2.2,8.,diameter);
  float feather=clamp(1.6/diameter,.075,.72);
  float rim=1.-smoothstep(1.-feather,1.,sqrt(r2));
  float alpha=mix(exp(-1.72*r2),rim,detail)*coverage*reveal;
  if(alpha<.075)discard;
  vec3 lit=tint;
  if(detail>.0){
    float light=texture2D(lightMap,gl_PointCoord).r;
    float spec=pow(max(0.,(light-.68)*3.1),3.);
    vec3 reflected=vec3(1.,.94,.81)*(.32+.68*polish)*spec*min(1.,length(tint)*1.8);
    lit=mix(tint,tint*(.20+1.92*light*light)+reflected,detail);
  }
  gl_FragColor=vec4(lit,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function particles(positions, colors, size = .018) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('seed', new T.Float32BufferAttribute(Array.from({length:positions.length/3}, () => Math.random()), 1));
  const material = new T.ShaderMaterial({
    uniforms: { ...uniforms, pointSize: { value: size } },
    vertexShader, fragmentShader, transparent: true, depthWrite: true,
  });
  return new T.Points(geometry, material);
}
export class Dust {
  constructor() { this.positions=[]; this.colors=[]; }
  add(x,y,z,color,brightness=1) {
    this.positions.push(x,y,z);
    const c=new T.Color(color).multiplyScalar(brightness);
    this.colors.push(c.r,c.g,c.b);
  }
  line(a,b,count,color,width=.006) {
    count=Math.ceil(count*quality);
    for(let i=0;i<count;i++) {
      const t=Math.random();
      this.add(
        T.MathUtils.lerp(a[0],b[0],t)+(Math.random()-.5)*width,
        T.MathUtils.lerp(a[1],b[1],t)+(Math.random()-.5)*width,
        T.MathUtils.lerp(a[2],b[2],t)+(Math.random()-.5)*width,
        color,.65+Math.random()*.6);
    }
  }
  object(parent,size=.018) {
    const p=particles(this.positions,this.colors,size);parent.add(p);return p;
  }
}
export function surface(parent,geometry,color,count=2000,size=.016) {
  const position=geometry.attributes.position, index=geometry.index;
  const triangleCount=Math.floor((index?index.count:position.count)/3);
  const areas=[], triangles=[];
  let total=0;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  for(let i=0;i<triangleCount;i++) {
    const ids=[0,1,2].map(k=>index?index.getX(i*3+k):i*3+k);
    a.fromBufferAttribute(position,ids[0]);b.fromBufferAttribute(position,ids[1]);c.fromBufferAttribute(position,ids[2]);
    const normal=b.clone().sub(a).cross(c.clone().sub(a));
    total+=normal.length()*.5;
    areas.push(total);triangles.push({a:a.clone(),b:b.clone(),c:c.clone(),normal:normal.normalize()});
  }
  const dust=new Dust();
  for(let i=0;i<count*quality;i++) {
    const choice=Math.random()*total;
    let low=0,high=areas.length-1;
    while(low<high){const middle=(low+high)>>1;if(areas[middle]<choice)low=middle+1;else high=middle;}
    const triangle=triangles[low];
    let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v;}
    const p=triangle.a.clone().multiplyScalar(1-u-v).addScaledVector(triangle.b,u).addScaledVector(triangle.c,v);
    const shade=.50+.35*Math.max(0,triangle.normal.dot(new T.Vector3(.4,.8,.5).normalize()))+Math.random()*.25;
    dust.add(p.x,p.y,p.z,color,shade);
  }
  const object=dust.object(parent,size);
  const depthMaterial=new T.MeshBasicMaterial({
    colorWrite:false,depthWrite:true,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1,
  });
  const depthSurface=new T.Mesh(geometry,depthMaterial);
  depthSurface.renderOrder=-2;
  depthSurface.userData.particleOccluder=true;
  object.add(depthSurface);
  return object;
}
// Let the opaque depth proxy carry a little reflected light in gaps between grains.
export function backing(points,color,reflectance){
  const mesh=points.children.find(c=>c.userData.particleOccluder);
  mesh.userData.backing=true;
  mesh.material.dispose();
  mesh.material=new T.ShaderMaterial({
    uniforms:{base:{value:new T.Color(color).multiplyScalar(reflectance)},reveal:uniforms.reveal},
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:2,
    vertexShader:`
      varying float light;
      void main(){
        vec3 n=normalize(normalMatrix*normal);
        light=.56+.57*max(0.,dot(n,normalize(vec3(-.54,.62,.73))));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 base;
      uniform float reveal;
      varying float light;
      void main(){
        gl_FragColor=vec4(base*light*reveal,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}
export function boxSurface(parent,w,h,d,color,count=2500) {
  return surface(parent,new T.BoxGeometry(w,h,d),color,count);
}
export function starShape(radius) {
  const shape=new T.Shape();
  for(let i=0;i<10;i++) {
    const a=Math.PI/2+i*Math.PI/5,r=radius*(i%2?.43:1);
    if(i)shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);else shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.closePath();return shape;
}
function splitDust(w,left,right,size=.014) {
  left.object(w.left,size);right.object(w.right,size);
}
// Stratified needle samples keep each blade distinct at close range.
function firNeedle(dust,base,dx,dy,dz,pigment,shade,random) {
  const count=quality<1?3:4;
  for(let n=0;n<count;n++){
    const u=(n+random()*.75)/count;
    const light=shade*(.50+.75*u);
    dust.positions.push(base[0]+dx*u,base[1]+dy*u+.007*u*(1-u),base[2]+dz*u);
    dust.colors.push(light*pigment.r,light*pigment.g,light*pigment.b);
  }
}

export function makeFir(w,height=3.7,offset=new T.Vector3(),scale=1) {
  const tips=[];
  const foliage=[new Dust(),new Dust()], timber=[new Dust(),new Dust()];
  const frost=[new Dust(),new Dust()],lights=[new Dust(),new Dust()];
  // Keep the silhouette and lighting identical between reloads and quality levels.
  let state=80231;
  const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
  const greens=[0x103b2b,0x1c5039,0x286149,0x387557,0x50886b,0x82a88e].map(v=>new T.Color(v));
  const tau=2*Math.PI;
  const cord=t=>{
    const a=t*tau*5.65+.21*Math.sin(t*28);
    const r=(.128+t**.88*1.67+.038*Math.sin(a*3.1))*scale;
    return [offset.x+Math.sin(a)*r,offset.y+(height*(.48-.912*t)-.065*Math.sin(2.7*a))*scale,offset.z+Math.cos(a)*r];
  };
  const wire=Array.from({length:287},(_,i)=>cord(i/286));
  for(let tier=0;tier<17;tier++){
    const t=tier/16;
    const branches=6+Math.floor(t*7);
    for(let j=0;j<branches;j++){
      const a=(j+.23*(random()-.5))/branches*tau+tier*2.399;
      const sn=Math.sin(a),cs=Math.cos(a),side=sn<0?0:1;
      const length=(.076+Math.pow(t,.86)*1.56)*scale*(.91+random()*.17);
      const y=offset.y+(height*(.49-.887*t)+(random()-.5)*.10)*scale;
      const sag=(.06+t*.23)*(.72+random()*.53)*scale;
      const lean=(random()-.5)*.26;
      const lift=.042+random()*.075;
      const branchLight=(.76+random()*.45)*(.87-.16*sn+.11*cs+.10*Math.sin(2.17*tier));
      const point=(u,sideways=0,up=0)=>{
        const lateral=sideways+lean*length*u*u;
        const h=y-sag*u*(1.55-.55*u)+scale*lift*u**6+up;
        return [offset.x+sn*length*u+cs*lateral,h,offset.z+cs*length*u-sn*lateral];
      };
      // Three short spans follow the limb's bow, avoiding straight exposed spokes.
      for(let span=0;span<3;span++)
        timber[side].line(point(span/3),point((span+1)/3),26+Math.round(length*18),0x45382a,.009*scale);
      const sprigs=Math.floor(7+17*length);
      for(let k=0;k<sprigs;k++){
        const u=(k+.32+random()*.46)/sprigs;
        const start=point(u);
        const spread=(.043+.24*(1-u**1.7))*(.27+.73*Math.min(1,length/.82))*scale;
        for(const direction of [-1,1]){
          const width=spread*(.65+random()*.60);
          const end=point(u+.58*width/length,direction*width,(random()-.24)*.095*scale);
          timber[side].line(start,end,Math.max(4,Math.round(width*62)),0x244934,.004);
          if(w.id==='tree'&&u>.75)tips.push(new T.Vector3(...end));
          const snowy=tier>0&&random()<.18;
          const light=(.23+.94*u**1.55)*branchLight*(.84+.27*random());
          const variation=random()*.47;
          const near=Math.max(0,Math.min(286,Math.round((offset.y+.48*height*scale-end[1])/(height*.912*scale)*286)));
          let d2=1;
          if(u>.47)for(let ii=Math.max(0,near-11);ii<=Math.min(286,near+11);ii+=2){
            const b=wire[ii];
            d2=Math.min(d2,(end[0]-b[0])**2+(end[1]-b[1])**2+(end[2]-b[2])**2);
          }
          const warmth=.105*Math.exp(-d2/(.012*scale*scale));
          const pigment=new T.Color();
          for(let needle=0;needle<11;needle++){
            const v=(needle+random())/11;
            const base=[start[0]+(end[0]-start[0])*v,start[1]+(end[1]-start[1])*v+.035*scale*v*(1-v),start[2]+(end[2]-start[2])*v];
            const size=(.044+.05*random())*(.55+.45*Math.min(1,length/.6))*scale;
            const angle=a+direction*(.85+(needle%2?1:-1)*(.35+random()*.94));
            const dy=size*(random()*.92-.16+.18*v);
            const dx=Math.sin(angle)*size,dz=Math.cos(angle)*size;
            const index=Math.min(5,Math.floor((variation+random()*.42+v*.17)*5.1));
            pigment.copy(greens[index]);
            pigment.r+=warmth; pigment.g+=warmth*.47;
            firNeedle(foliage[side],base,dx,dy,dz,pigment,light*(.66+.47*v+.31*dy/size),Math.random);
            if(snowy&&needle%3===0&&dy>0){
              const tip=[base[0]+dx,base[1]+dy,base[2]+dz];
              frost[side].line(tip,[tip[0]-.31*dx,tip[1]+.002,tip[2]-.31*dz],4,0xa1beca,.004);
            }
          }
        }
      }
    }
  }
  wire.forEach(([x,y,z],i)=>{
    const side=x<offset.x?0:1;
    lights[side].add(x,y,z,i%5===0?0xffdfa1:0xffb958,1.15+.85*random());
    if(i>0)timber[side].line(wire[i-1],[x,y,z],10,0xaa7a39,.003);
  });
  splitDust(w,foliage[0],foliage[1],.012);
  splitDust(w,timber[0],timber[1],.010);
  splitDust(w,frost[0],frost[1],.011);
  splitDust(w,lights[0],lights[1],.036);
  if(w.id==='tree'){
    const baubles=new Dust();
    for(let k=0;k<36;k++){
      const u=(k+.7)/37, a=k*2.39996+.32, r=(.104+1.54*u**.87);
      const y=1.68-3.23*u;
      let x=Math.sin(a)*r,z=Math.cos(a)*r;
      for(let step=1;step<=8&&w.bellCenters?.some(c=>(x-c.x)**2+(y-c.y)**2+(z-c.z)**2<.32**2);step++){
        x=Math.sin(a-step*.13)*r;z=Math.cos(a-step*.13)*r;
      }
      const radius=.042+.029*Math.sin(2.3+k*1.1)**2;
      baubles.line([x,y+radius*.92,z],[x,y+radius+.052,z],22,0xc69451,.009);
      for(let i=0;i<40*quality;i++){
        const t=i*.7;
        baubles.add(x+.013*Math.cos(t),y+radius+.009*Math.random(),z+.013*Math.sin(t),0xffce80,.9);
      }
      for(let j=0;j<410*quality;j++){
        const dy=Math.random()*2-1, phi=Math.random()*Math.PI*2;
        const dx=Math.sqrt(1-dy*dy)*Math.cos(phi), dz=Math.sqrt(1-dy*dy)*Math.sin(phi);
        const lambert=Math.max(0,-.4*dx+.72*dy+.55*dz);
        const spec=Math.pow(Math.max(0,-.34*dx+.48*dy+.809*dz),32);
        baubles.add(x+radius*dx,y+radius*dy,z+radius*dz,spec>.40?0xffebbf:k%3?0xb31b32:0xdda043,.19+lambert*.81+spec*1.95);
      }
    }
    baubles.object(w.inner,.014);
  }
  const trunk=surface(w.inner,new T.CylinderGeometry(.055*scale,.14*scale,height*scale,24),0x8a6242,2500*scale,.012);
  trunk.position.copy(offset);
  return tips;
}
export function makeBell(parent,x,y,z,scale=1) {
  const root=new T.Group();root.position.set(x,y,z);root.scale.setScalar(scale);parent.add(root);
  const outline=[];
  for(let i=0;i<=35;i++){
    const t=i/35;
    outline.push(new T.Vector2(.065+.025*t+.14*t**4,.19-t*.37));
  }
  const shell=surface(root,new T.LatheGeometry(outline,48),0xe59e44,7900,.013);
  // Curved brass alternates narrow reflected highlights with a dark return.
  backing(shell,0xce8432,.18);
  const {position,color}=shell.geometry.attributes;
  for(let i=0;i<position.count;i++){
    const h=(.19-position.getY(i))/.37;
    const a=Math.atan2(position.getX(i),position.getZ(i));
    const facing=Math.cos(a+.44+.38*h*h);
    const strip=1.42*Math.max(0,facing)**62+.75*Math.max(0,Math.cos(a-1.03))**72;
    const bevel=.65*Math.exp(-(((h-.845)/.028)**2));
    const reflected=.135+.28*facing*facing+.23*Math.cos(h*6.2)**2+bevel*.72;
    color.setXYZ(i,reflected+strip,reflected*.56+strip*.86,reflected*.15+strip*.52);
  }
  const lip=surface(root,new T.TorusGeometry(.23,.012,8,64),0xffebaf,900,.014);lip.rotation.x=Math.PI/2;lip.position.y=-.18;
  const clapper=new T.Group();clapper.position.y=.12;root.add(clapper);
  const rod=surface(clapper,new T.CylinderGeometry(.009,.009,.30,8),0xbd9b61,240,.012);rod.position.y=-.15;
  const ball=surface(clapper,new T.SphereGeometry(.038,16,12),0xffe2a1,500,.014);ball.position.y=-.31;
  return {root,clapper,shell};
}
export function makeGift(parent,color) {
  const root=new T.Group();parent.add(root);
  const body=new T.Group();root.add(body);
  const wall=.012,w=.44,h=.32,d=.38;
  // A darker side plane and a warm crease under the lid separate the paper faces.
  function paper(parent,width,height,depth,count,shade){
    const plane=boxSurface(parent,width,height,depth,color,count);
    backing(plane,color,.29*shade);
    const attrs=plane.geometry.attributes;
    const rgb=attrs.color,pos=attrs.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)/width, y=pos.getY(i)/height;
      const crease=1-.47*T.MathUtils.smoothstep(y,.29,.5);
      const value=shade*(.89-.29*x+.24*y)*(height>.1?crease:1.10);
      rgb.setXYZ(i,rgb.getX(i)*value,rgb.getY(i)*value,rgb.getZ(i)*value);
    }
    return plane;
  }
  const bottom=paper(body,w,wall,d,1100,.45);bottom.position.y=-h/2;
  for(const side of [-1,1]){
    const front=paper(body,w,h,wall,2850,side>0?1.0:.78);front.position.z=side*d/2;
    const lateral=paper(body,wall,h,d,2340,side>0?.54:.75);lateral.position.x=side*w/2;
  }
  const lid=new T.Group();lid.position.y=.18;root.add(lid);
  paper(lid,w+.025,.045,d+.025,3100,1.08);
  const ribbon=new Dust();
  for(const side of [-1,1]){
    for(let i=0;i<1150*quality;i++){
      const u=Math.random()-.5,v=Math.random()-.5;
      const satin=.52+.54*Math.cos(u*5.5)**2+.58*Math.exp(-(((u-.26)/.09)**2));
      const arch=.004*Math.cos(u*3);
      ribbon.add(u*.056,v*.317,side*(.201+arch),0xffdf9e,satin);
      ribbon.add(v*.44,.051+u*.049,side*(.201+arch),0xffdf9e,satin);
      ribbon.add(side*(.231+arch),.051+u*.049,v*.39,0xf5bc65,satin*.75);
    }
  }
  ribbon.object(body,.013);
  const bow=new T.Group();lid.add(bow);
  const bowDust=new Dust(),lidTrim=new Dust();
  for(const side of [-1,1]){
    for(let i=0;i<1720*quality;i++){
      const a=Math.random()*Math.PI*2,v=Math.random()-.5;
      const wave=Math.sin(a),stretch=Math.cos(a);
      const width=.047*(1+.24*stretch);
      const x=side*(.072+.068*stretch+.007*Math.cos(v*4));
      const y=.067+.042*wave+.027*stretch+.012*v*stretch;
      const z=v*width+.034*wave-.018*stretch*wave+side*.037*(1+stretch);
      const satin=.44+.61*(wave*.5+.5)+1.72*Math.max(0,Math.cos(a+.52+v*.6))**16;
      bowDust.add(x,y,z,0xffda8a,satin);
    }
    for(let i=0;i<700*quality;i++){
      const u=Math.random()-.5, v=Math.random()-.5;
      lidTrim.add(u*.055,.026,v*.40,0xffdf9c,1.1);
      lidTrim.add(v*.46,.026,u*.046,0xffd993,.77);
      lidTrim.add(u*.055,v*.044,side*.207,0xffdf9c,.97);
    }
  }
  for(let i=0;i<350*quality;i++){
    const a=Math.random()*Math.PI*2,y=Math.random()-.5;
    bowDust.add(.026*Math.sin(a),.042+y*.046,.025*Math.cos(a),0xffda8a,.8+.55*Math.cos(a));
  }
  bowDust.object(bow,.012);
  lidTrim.object(lid,.012);
  const rimDust=new Dust();
  for(const side of [-1,1]){
    rimDust.line([-.21,.165,side*.18],[.21,.165,side*.18],450,0xfff0ba);
    rimDust.line([side*.21,.165,-.18],[side*.21,.165,.18],400,0xfff0ba);
  }
  const rim=rimDust.object(root,.022);rim.visible=false;
  const ropeDust=new Dust();ropeDust.line([0,.24,0],[0,.32,0],92,0xd4bd8a,.003);ropeDust.object(root,.009);
  const proxyMaterial=new T.MeshBasicMaterial({visible:false});
  const lidTarget=new T.Mesh(new T.BoxGeometry(.48,.12,.43),proxyMaterial);lidTarget.position.y=.025;lid.add(lidTarget);
  const rimTarget=new T.Group();rimTarget.position.y=.16;root.add(rimTarget);
  for(const side of [-1,1]){
    const horizontal=new T.Mesh(new T.BoxGeometry(.46,.07,.045),proxyMaterial);
    horizontal.position.z=side*.18;rimTarget.add(horizontal);
    const vertical=new T.Mesh(new T.BoxGeometry(.045,.07,.38),proxyMaterial);
    vertical.position.x=side*.21;rimTarget.add(vertical);
  }
  return {root,body,lid,bow,rim,lidTarget,rimTarget,open:0,preview:null};
}
export function starWorld(w) {
  const outer=starShape(2.05),hole=starShape(.58);
  outer.holes.push(new T.Path(hole.getPoints().reverse()));
  const geometry=new T.ExtrudeGeometry(outer,{depth:.34,bevelEnabled:true,bevelSize:.025,bevelThickness:.018,bevelSegments:2,steps:1});
  geometry.translate(0,0,-.17);
  const temporary=new T.Group();
  const p=surface(temporary,geometry,0xd7cee0,105000,.014);
  const positions=p.geometry.attributes.position.array,colors=p.geometry.attributes.color.array;
  const sides=[new Dust(),new Dust()];
  for(let i=0;i<positions.length;i+=3) {
    const x=positions[i],y=positions[i+1],z=positions[i+2];
    const r=Math.hypot(x,y);
    const color=new T.Color().setRGB(colors[i],colors[i+1],colors[i+2]);
    color.lerp(new T.Color(0xffedcb),Math.max(0,1-r/2));
    sides[x<0?0:1].add(x,y,z,color,(.55+Math.random()*.4)*Math.max(.22,1.4-r*.55));
  }
  const edge=starShape(.59).getPoints(10);
  for(let i=0;i<edge.length-1;i++){
    const a=edge[i],b=edge[i+1];
    const side=(a.x+b.x)<0?0:1;
    for(let k=0;k<1100*quality;k++){
      const u=Math.random(),z=(Math.random()-.5)*.36;
      sides[side].add(T.MathUtils.lerp(a.x,b.x,u)+(Math.random()-.5)*.018,T.MathUtils.lerp(a.y,b.y,u)+(Math.random()-.5)*.018,z,0xfff5e1,.85+Math.random()*.45);
    }
  }
  splitDust(w,sides[0],sides[1],.015);
  p.geometry.dispose();p.material.dispose();
  const dust=new Dust();
  for(let i=0;i<1800*quality;i++){
    const a=Math.random()*6.283,r=2.15+Math.random()*1.2;
    dust.add(Math.cos(a)*r,Math.sin(a)*r,(Math.random()-.5)*2,0x9da4d1,.2+Math.random()*.4);
  }
  dust.object(w.inner,.009);
}
export function orbitStreams(w,tree=false) {
  for(let layer=0;layer<3;layer++){
    const dust=new Dust(),count=1400;
    for(let i=0;i<count*quality;i++){
      const t=Math.random(),a=t*Math.PI*(tree?10:2),r=.21+layer*.16;
      dust.add(Math.cos(a)*r,tree?t*3.1-1.5:Math.sin(a)*r,tree?Math.sin(a)*r:(layer-1)*.22,layer%2?0xa7d6ac:0xf1dda3,.75);
    }
    const stream=dust.object(w.inner,.012);
    w.animations.push(time=>{
      stream.visible=w.detail>.1;
      stream.rotation[tree?'y':'z']=time*(.26+layer*.17)*(layer===1?-1:1);
    });
  }
}
export function ground(parent,radius=2.1,y=-1.8,color=0x7896aa,count=9000) {
  const dust=new Dust();
  for(let i=0;i<count*quality;i++){
    const a=Math.random()*6.283,r=Math.sqrt(Math.random())*radius;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    const falloff=1-T.MathUtils.smoothstep(r/radius,.45,1);
    const h=.022*Math.sin(4*x+z)*Math.sin(2*z-x)+Math.random()*.014;
    if(Math.random()<falloff)dust.add(x,y+h,z,color,(.12+Math.random()*.33)*falloff);
  
  }
  return dust.object(parent,.014);
}
