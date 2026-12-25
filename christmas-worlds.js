import * as T from './model/three.module.js';
import {Dust,quality,surface,backing,makeBell,orbitStreams} from './particle-art.js?v=bill-stars';
import {keepsakes} from './keepsakes.js?v=winter-ride';

// Decode only the gift that's been opened. Each face carries the light and occlusion
// sampled in Blender. A dim solid core keeps the back faces out of the glitter.
function miniature(w,id){
  const bytes=Uint8Array.from(atob(keepsakes[id]),s=>s.charCodeAt(0)),view=new DataView(bytes.buffer);
  const nv=view.getUint16(0,true),nf=view.getUint16(2,true);
  const vertices=[];
  for(let i=0;i<nv;i++){
    const v=4+i*6;
    vertices.push(new T.Vector3(view.getInt16(v,true),view.getInt16(v+2,true),view.getInt16(v+4,true)).multiplyScalar(.0001));
  }
  const xyz=new Float32Array(nf*9),rgb=new Float32Array(nf*9),areas=new Float32Array(nf);
  const e=new T.Vector3(),f=new T.Vector3(),tint=new T.Color();
  let total=0;
  for(let i=0;i<nf;i++){
    const p=4+6*nv+i*10;
    const a=vertices[view.getUint16(p,true)],b=vertices[view.getUint16(p+2,true)],c=vertices[view.getUint16(p+4,true)];
    a.toArray(xyz,i*9);b.toArray(xyz,i*9+3);c.toArray(xyz,i*9+6);
    tint.setHex(bytes[p+6]*65536+bytes[p+7]*256+bytes[p+8]).multiplyScalar(bytes[p+9]/96);
    for(let j=0;j<3;j++)tint.toArray(rgb,i*9+j*3);
    const area=e.subVectors(b,a).cross(f.subVectors(c,a)).length();
    total+=area*(1+.4*Math.min(1,tint.r));areas[i]=total;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  const body=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xb6b6b6,vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.3,polygonOffsetUnits:2}));
  body.userData.particleOccluder=true;body.userData.backing=true;body.name='Baked miniature';
  w.inner.add(body);
  const grains=new Dust(),count=Math.floor([94000,130000,98000,87000,107000][id]*quality);
  let face=0;
  for(let i=0;i<count;i++){
    const target=total*(i+Math.random())/count;
    while(face<nf-1&&areas[face]<target)face++;
    const k=9*face;
    let u=Math.random(),v=Math.random();
    if(u+v>1){u=1-u;v=1-v;}
    const sparkle=.64+Math.random()**3*1.7;
    for(let j=k;j<k+3;j++){
      grains.positions.push(xyz[j]*(1-u-v)+xyz[j+3]*u+xyz[j+6]*v);
      grains.colors.push(rgb[j]*sparkle);
    }
  }
  grains.object(w.inner,id==='0'?.013:.016);
}
function solid(parent,geo,color,count=850){
  const p=surface(parent,geo,color,count,.012);
  backing(p,color,.48);return p;
}
function crystal(w){
  const center=solid(w.inner,new T.OctahedronGeometry(.25),0xffd468,4200);
  center.scale.y=1.45;
  const halo=new Dust();
  for(let i=0;i<5500*quality;i++){
    const a=i*2.39996,r=2.16+Math.random()**2*.53;
    halo.add(Math.cos(a)*r,Math.sin(a)*r,(Math.random()-.5)*.26,i%9?0x98d8eb:0xffdc89,.25+Math.random()*.7);
  }
  const dust=halo.object(w.inner,.011);
  w.animations.push(t=>{center.rotation.y=t*.75;center.position.y=Math.sin(t*1.45)*.049;dust.rotation.z=t*.035});
  orbitStreams(w);
}
function village(w){
  const rails=new Dust();
  for(let i=0;i<7600*quality;i++){
    const a=Math.random()*2*Math.PI,r=1.64+(i%2?.066:-.066);
    rails.add(Math.sin(a)*r,-.502,Math.cos(a)*r,0xf6bd6b,.9);
  }
  for(let i=0;i<84;i++){
    const a=i*Math.PI/42,x=Math.sin(a),z=Math.cos(a);
    rails.line([x*1.52,-.52,z*1.52],[x*1.76,-.52,z*1.76],27,0x6a4230,.022);
  }
  rails.object(w.inner,.014);
  for(let car=0;car<3;car++){
    const g=new T.Group();w.inner.add(g);
    const wheels=[];
    function block(x,y,z,a,b,c,col){
      const p=solid(g,new T.BoxGeometry(a,b,c),col,600);p.position.set(x,y,z);
    }
    block(0,.077,0,.41,.07,.206,0x932136);
    block(car?0:-.097,.196,0,car?.365:.16,.175,.177,car===1?0x0f6362:0xc81c32);
    block(car?0:-.097,.292,0,car?.395:.213,.034,.215,0x1e3141);
    for(const sign of [-1,1]){
      for(let j=0;j<(car?3:1);j++)block(-.105+j*.107,.214,.09*sign,.068,.068,.009,0xffd267);
      for(const x of [-.122,.108]){
        const wheel=solid(g,new T.CylinderGeometry(.058,.058,.028,12),0x362b3a,260);
        wheel.rotation.x=Math.PI/2;wheel.position.set(x,.058,sign*.082);
        const spoke=solid(wheel,new T.BoxGeometry(.09,.038,.014),0xe1b16a,90);
        wheels.push(wheel);
      }
    }
    if(car===0){
      const boiler=solid(g,new T.CylinderGeometry(.078,.078,.211,16),0xb07b3c);
      boiler.rotation.z=Math.PI/2;boiler.position.set(.09,.16,0);
      const steam=solid(g,new T.CylinderGeometry(.045,.029,.12,12),0x3b3040);
      steam.position.set(.147,.266,0);
      const lamp=solid(g,new T.SphereGeometry(.036,8,6),0xffef98,160);lamp.position.set(.201,.168,0);
    }
    w.animations.push(t=>{
      const a=t*.31-car*.281+.25;
      g.position.set(Math.sin(a)*1.64,-.494,Math.cos(a)*1.64);g.rotation.y=a;
      for(const wheel of wheels)wheel.rotation.y=-a*28;
    });
  }
  const horse=new T.Group();horse.position.set(0,-.316,.85);w.inner.add(horse);
  const body=solid(horse,new T.SphereGeometry(.116,16,12),0xbb6230,1200);body.scale.set(1.4,.64,.6);
  const neck=solid(horse,new T.BoxGeometry(.064,.17,.06),0xc68a42);neck.position.set(.114,.09,0);neck.rotation.z=-.32;
  const head=solid(horse,new T.SphereGeometry(.059,10,10),0xcf8240);head.position.set(.165,.17,0);head.scale.x=1.43;
  const rocker=new Dust();
  for(const sign of [-1,1]){
    const eye=solid(horse,new T.SphereGeometry(.014,8,6),0x291616,70);
    eye.position.set(.165,.182,sign*.055);
    const ear=solid(horse,new T.ConeGeometry(.023,.069,6),0x74322a,110);
    ear.position.set(.135,.226,sign*.028);
    for(const x of [-.1,.1]){
      const leg=solid(horse,new T.BoxGeometry(.038,.16,.04),0x74322a,150);
      leg.position.set(x,-.108,sign*.067);leg.rotation.z=x*2;
    }
  }
  rocker.line([-.12,.03,0],[-.21,-.118,0],230,0x6f2c21,.053);
  rocker.line([.049,.026,0],[.121,.206,0],250,0x753422,.057);
  for(const s of [-1,1]){
    const rail=[];
    for(let i=0;i<=16;i++){
      const a=3.77+i*.118;
      rail.push(new T.Vector3(Math.cos(a)*.26,.053+Math.sin(a)*.261,s*.07));
    }
    solid(horse,new T.TubeGeometry(new T.CatmullRomCurve3(rail),18,.016,6,false),0x9d4c22,520);

  }
  rocker.object(horse,.016);w.animations.push(t=>horse.rotation.z=Math.sin(t*1.62)*.13);
}
function grove(w){
  const globe=new Dust(),flakes=new Dust();
  for(let i=0;i<16000*quality;i++){
    const h=-1.28+Math.random()*3.25,a=i*2.39996,r=Math.sqrt(4.16-(h+.05)**2);
    globe.add(Math.sin(a)*r,h,Math.cos(a)*r,0x9ccaea,.081+Math.random()*.36);
  }
  globe.object(w.inner,.008);
  const sheen=new Dust();
  for(const [a,length,thickness] of [[2.17,.52,.067],[2.8,.18,.029],[.1,.42,.023]]){
    for(let i=0;i<1450*quality;i++){
      const t=Math.random(),u=a+t*length,r=1.977+thickness*(Math.random()-.5)*Math.sin(t*Math.PI);
      sheen.add(Math.cos(u)*r,Math.sin(u)*r-.05,Math.sqrt(4.16-r*r),0xcdefff,.43*Math.sin(t*Math.PI)**2);
    }
  }
  sheen.object(w.inner,.009);
  const trim=new Dust();
  for(let i=0;i<12500*quality;i++){
    const t=Math.random(),a=t*31.416,r=1.02-t*.8;
    trim.add(-.18+r*Math.sin(a),-1.042+1.96*t+.089*Math.sin(a*2),r*Math.cos(a),0xffc75b,.58+Math.random()*.67);
  }
  trim.object(w.inner,.012);
  const frost=new Dust();
  for(let layer=0;layer<5;layer++){
    const radius=.99-layer*.133;
    for(let j=0;j<32;j++){
      const edge=k=>{
        const angle=k*Math.PI/16+layer,r=radius*(k%2?1:.86);
        return new T.Vector3(r*Math.sin(angle),.1*(k%2),r*Math.cos(angle));
      };
      const a=edge(j),b=edge(j+1),p=new T.Vector3();
      for(let i=0;i<107*quality;i++){
        p.lerpVectors(a,b,Math.random());
        const h=Math.random()**2*(.13+.04*Math.sin(j*4.7)),r=1.018-h;
        frost.add(-.18+p.x*r,-1.03+layer*.351+p.y+r*.007+h*.88,p.z*r,0xbadbea,.35+.48*Math.random());
      }
    }
  }
  frost.object(w.inner,.014);
  for(let i=0;i<1470*quality;i++){
    const a=i*2.39996,r=.48+Math.random()*1.09;
    flakes.add(Math.cos(a)*r,Math.random()*2.48-1.26,Math.sin(a)*r,0xe5f2ff,.4+Math.random()*.64);
  }
  const fall=flakes.object(w.inner,.014),pos=fall.geometry.attributes.position,orig=pos.array.slice();
  w.animations.push(t=>{
    fall.rotation.y=t*.07;
    for(let i=1;i<orig.length;i+=3)pos.array[i]=1.22-((1.22-orig[i]+t*(.11+i%7*.026))%2.48);
    pos.needsUpdate=true;
  });
}
function tower(w){
  for(const side of [-1,1]){
    const bell=makeBell(w.inner,side*.576,.34,0,2.16);
    const rim=new Dust();
    for(let i=0;i<4800*quality;i++){
      const a=i*2.39996,y=Math.random()*.37,r=.065+.025*y/.37+.14*(y/.37)**4;
      rim.add(r*Math.sin(a),.19-y,r*Math.cos(a),0xeab761,.44+.86*Math.max(0,Math.cos(a+.4))**14);
    }
    rim.object(bell.root,.016);
    const pulse=new Dust();
    for(let i=0;i<920*quality;i++){
      const a=Math.random()*6.283;pulse.add(Math.cos(a)*.49,-.13,Math.sin(a)*.49,0xffdd8e,.85);
    }
    const ring=pulse.object(w.inner,.012);ring.position.x=side*.576;
    w.animations.push(t=>{
      const phase=t*1.5+side*.8;
      bell.root.rotation.z=Math.sin(phase)*.146;
      bell.clapper.rotation.z=Math.sin(phase-.8)*.40;
      const age=((phase-.8+Math.PI*1.5)%Math.PI)/2;
      ring.scale.setScalar(1+age*.95);
      ring.material.uniforms.pointSize.value=.014*(1-age);
      ring.visible=age<.86;
    });
  }
  const swing=new T.Group();swing.position.set(0,.9,-.21);w.inner.add(swing);
  const stem=solid(swing,new T.CylinderGeometry(.032,.032,1.68,10),0xdca864);
  stem.position.y=-.84;
  for(const [r,z,color] of [[.239,0,0xffbf59],[.185,.054,0xad5126],[.134,.088,0xf1bb67]]){
    const bob=solid(swing,new T.CylinderGeometry(r,r,.09,32),color,1800);
    bob.position.set(0,-1.72,z);bob.rotation.x=Math.PI/2;
  }
  w.animations.push(t=>swing.rotation.z=Math.sin(t*1.5)*.139);
  for(const factor of [1,12]){
    const hand=new T.Group();hand.position.set(0,1.43,.756);w.inner.add(hand);
    const h=factor===1?.242:.319;
    solid(hand,new T.BoxGeometry(.033,h,.02),0xffd67f,260).position.y=h*.42;
    w.animations.push(t=>hand.rotation.z=(factor===1?1:-1)-t*.002*factor);
  }
}
function aurora(w){
  // Layered folded curtains with bright lower ridges and wispy tops.
  for(let layer=0;layer<3;layer++){
    const dust=new Dust(),n=Math.floor(19500*quality),random=Math.random;
    const a=new T.Color([0x29eabd,0x67dbfe,0x45d6ab][layer]),b=new T.Color(0x966ced),tint=new T.Color();
    for(let j=0;j<600;j++){
      const x=4.38*(j/599-.5),intensity=(.36+random()*.59)*Math.max(0,1-(x/2.19)**2)**1.28;
      const base=.24+.31*Math.cos(x*2.25+layer*1.87)+layer*.18;
      const z=-.86+.39*Math.sin(x*2+layer*.8)-layer*.46;
      for(let i=0;i<n/600;i++){
        const u=random()**1.88;
        dust.add(x+.14*u+random()*.025,base+u*(1.33+.33*Math.cos(x*2.87))+(random()-.5)*.094,z+u*.14,
          tint.copy(a).lerp(b,u),intensity*(1-u)**1.45*.45);
      }
    }
    const curtain=dust.object(w.inner,.023);curtain.material.blending=T.AdditiveBlending;curtain.material.depthWrite=false;curtain.renderOrder=2;
    const pos=curtain.geometry.attributes.position,orig=pos.array.slice(),stride=Math.ceil(n/600)*3;
    curtain.frustumCulled=false;
    w.animations.push(t=>{
      for(let i=0;i<orig.length;i+=stride){
        const x=4.38*((i/stride)/599-.5),dy=.217*Math.sin(x*2.62+t*.37+layer)+.091*Math.sin(x*4.7-t*.38),dz=.29*Math.sin(x*1.9+t*.3+layer);
        for(let j=i;j<i+stride;j+=3){
          pos.array[j+1]=orig[j+1]+dy;pos.array[j+2]=orig[j+2]+dz;
        }
      }
      pos.needsUpdate=true;
    });
  }
}
export function populateWorld(w,id){
  miniature(w,id);
  [crystal,village,grove,tower,aurora][Number(id)](w);
}
