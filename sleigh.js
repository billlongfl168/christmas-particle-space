import * as T from './model/three.module.js';
import { Dust, quality, backing } from './particle-art.js?v=bill-stars';

const red=0xc9142a, lacquer=0x990f21, gold=0xffbd51, ivory=0xffefd6, skin=0xffab79;
const chestnut=0xb6612c, honey=0xdf8a3f, hoof=0x70412e, ink=0x140e16;
const V=(...v)=>new T.Vector3(...v);

// One particle cloud per articulated part. Batch the geometry underneath by
// material so the thin reins, fingers and antlers do not add draw calls.
function workshop(group){
  const beads=new Dust(), substrates=new Map();
  function piece(geometry,color,count){
    const position=geometry.attributes.position, normals=geometry.attributes.normal;
    const index=geometry.index?.array;
    const buffer=substrates.get(color)||{p:[],n:[],ids:[]};
    substrates.set(color,buffer);
    const base=buffer.p.length/3;
    const a=V(), b=V(), c=V(), normal=V(), direction=V(-.36,.74,.57).normalize();
    const area=[], n=index?.length??position.count;
    let total=0;
    for(let i=0;i<position.count;i++){
      a.fromBufferAttribute(position,i);
      buffer.p.push(a.x,a.y,a.z);
      normal.fromBufferAttribute(normals,i);
      buffer.n.push(normal.x,normal.y,normal.z);
    }
    for(let i=0;i<n;i+=3){
      const j=index?index[i]:i, k=index?index[i+1]:i+1, l=index?index[i+2]:i+2;
      buffer.ids.push(base+j,base+k,base+l);
      a.fromBufferAttribute(position,j);b.fromBufferAttribute(position,k);c.fromBufferAttribute(position,l);
      total+=b.sub(a).cross(c.sub(a)).length();
      area.push(total);
    }
    const pigment=new T.Color(color);
    // Stratifying samples by triangle area also gives tiny features coverage.
    let tri=0;
    const samples=Math.ceil(count*quality);
    for(let i=0;i<samples;i++){
      const target=(i+Math.random())*total/samples;
      while(tri<area.length-1 && area[tri]<target)tri++;
      const t=tri*3, j=index?index[t]:t, k=index?index[t+1]:t+1, l=index?index[t+2]:t+2;
      let u=Math.random(),v=Math.random();
      if(u+v>1){u=1-u;v=1-v}
      a.fromBufferAttribute(position,j);b.fromBufferAttribute(position,k);c.fromBufferAttribute(position,l);
      a.multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v);
      normal.fromBufferAttribute(normals,j).multiplyScalar(1-u-v);
      normal.addScaledVector(b.fromBufferAttribute(normals,k),u).addScaledVector(c.fromBufferAttribute(normals,l),v).normalize();
      const diffuse=Math.max(0,normal.dot(direction));
      const specular=color===gold?1.35*diffuse**21:color===lacquer?.40*diffuse**38:0;
      const shade=(.27+.79*diffuse+specular)*(.81+.4*Math.random());
      beads.positions.push(a.x,a.y,a.z);
      beads.colors.push(pigment.r*shade,pigment.g*shade,pigment.b*shade);
    }
    geometry.dispose();
  }
  function egg(color,count,center,axes,tilt=0,yaw=0){
    const g=new T.SphereGeometry(1,count<200?9:16,count<200?6:11);
    piece(g.scale(...axes).rotateZ(tilt).rotateY(yaw).translate(...center),color,count);
  }
  // Radii are given at each knot, including taper at the tips.
  function path(color,count,knots){
    const curve=new T.CatmullRomCurve3(knots.map(p=>V(p[0],p[1],p[2])));
    const steps=4*(knots.length-1), sides=8;
    const g=new T.TubeGeometry(curve,steps,1,sides,false);
    const p=g.attributes.position, n=g.attributes.normal;
    for(let j=0;j<=steps;j++){
      const u=curve.getUtoTmapping(j/steps)*(knots.length-1);
      const lo=Math.min(knots.length-2,Math.floor(u));
      const r=T.MathUtils.lerp(knots[lo][3],knots[lo+1][3],u-lo);
      const center=curve.getPointAt(j/steps);
      for(let k=0;k<=sides;k++){
        const i=j*(sides+1)+k;
        p.setXYZ(i,center.x+r*n.getX(i),center.y+r*n.getY(i),center.z+r*n.getZ(i));
      }
    }
    g.computeVertexNormals();
    piece(g,color,count);
  }
  function finish(){
    const cloud=beads.object(group,.011);
    for(const [color,{p,n,ids}] of substrates){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
      geo.setIndex(ids);
      const mesh=new T.Mesh(geo,new T.MeshBasicMaterial());
      mesh.userData.particleOccluder=true;
      mesh.renderOrder=-2;
      group.add(mesh);
      // Reuse the same reveal and depth shader as the tree's gift wrapping.
      backing({children:[mesh]},color,color===ivory?.56:.47);
    }
    return cloud;
  }
  return {piece,egg,path,finish};
}

function carriage({piece,egg,path}){
  // A scooped seat, swept dash and carved runners.
  const side=new T.Shape();
  side.moveTo(-1.64,.66);
  side.bezierCurveTo(-1.30,.65,-1.27,.38,-.91,.39);
  side.bezierCurveTo(-.68,.39,-.68,.54,-.50,.54);
  side.bezierCurveTo(-.58,.39,-.54,.24,-.76,.19);
  side.lineTo(-1.44,.19);side.closePath();
  const rim=side.getPoints(11);
  piece(new T.BoxGeometry(.75,.13,.44).translate(-1.09,.27,0),lacquer,1150);
  const apron=new T.Shape();
  apron.moveTo(-.50,.54);
  apron.bezierCurveTo(-.58,.39,-.54,.24,-.76,.19);
  apron.lineTo(-.768,.216);
  apron.bezierCurveTo(-.57,.26,-.61,.40,-.53,.54);
  apron.closePath();
  piece(new T.ExtrudeGeometry(apron,{depth:.46,bevelEnabled:false}).translate(0,0,-.23),lacquer,1320);
  piece(new T.BoxGeometry(.025,.509,.46).rotateZ(.4).translate(-1.537,.427,0),lacquer,1190);
  for(const [x,y] of [[-.516,.54],[-1.634,.656]])
    path(gold,320,[[x,y,-.248,.015],[x,y,.248,.015]]);
  for(const sign of [-1,1]){
    const z=.232*sign;
    piece(new T.ExtrudeGeometry(side,{depth:.026,bevelThickness:.008,bevelSize:.008,bevelSegments:2})
      .translate(0,0,z-.013),red,3140);
    path(gold,1110,rim.map(p=>[p.x,p.y,z+.017*sign,.014]));
    path(gold,1190,[[-1.66,.065,z,.015],[-1.52,.019,z,.018],[-.69,.019,z,.018],[-.46,.069,z,.018],[-.39,.18,z,.017],[-.45,.23,z,.015],[-.51,.2,z,.010],[-.5,.164,z,.005]]);
    for(const x of [-1.36,-.78]){
      path(gold,240,[[x-.10,.022,z,.02],[x,.12,z,.018],[x-.02,.21,z,.028]]);
    }
    for(const dir of [-1,1]){
      const scroll=[0,.14,.23,.28,.26,.21,.20].map((v,i)=>
        [-1.09+dir*v,[.29,.25,.27,.326,.37,.36,.33][i],.263*sign,.009]);
      path(gold,215,scroll);
    }
    egg(gold,125,[-1.09,.29,.261*sign],[.044,.044,.017]);
  }
  // Wrapped parcels behind the driver's seat.
  for(const s of [-1,1]){
    const x=-1.46+.045*s, y=.61-.038*s, z=.106*s;
    piece(new T.BoxGeometry(.195,.31,.19).translate(x,y,z),s<0?gold:0x0d7460,655);
    piece(new T.BoxGeometry(.042,.32,.20).translate(x,y,z),ivory,203);
    piece(new T.BoxGeometry(.205,.04,.20).translate(x,y+.061,z),ivory,170);
  }
}

function santa(root,body){
  const {egg,path}=body;
  egg(red,3040,[-1.04,.60,0],[.291,.30,.235]);
  path(ivory,300,[[-1.04,.69,.231,.02],[-1.05,.55,.235,.019],[-1.05,.4,.18,.021]]);
  for(const y of [.55,.64])egg(gold,73,[-1.04,y,.254],[.019,.019,.010]);
  path(red,1060,[[-.95,.72,-.09,.105],[-.82,.58,-.169,.085],[-.65,.63,-.13,.077]]);
  egg(ivory,300,[-.662,.636,-.13],[.047,.09,.09],.32);
  egg(lacquer,375,[-.585,.653,-.13],[.087,.072,.073]);
  const face=new T.Group();face.position.set(-1.049,.915,.071);face.rotation.y=.33;root.add(face);
  const f=workshop(face);
  f.egg(skin,1450,[0,0,0],[.185,.177,.174]);
  f.egg(ivory,1170,[0,-.123,.074],[.182,.155,.14]);
  for(let i=-2;i<=2;i++)f.egg(ivory,235,[i*.058,-.167+.017*i*i,.163-.013*i*i],[.06,.121,.06],i*.21);
  for(const s of [-1,1]){
    f.egg(skin,150,[s*.166,-.023,.013],[.043,.052,.034]);
    f.egg(ink,85,[s*.067,.022,.161],[.019,.024,.013]);
    f.egg(ivory,24,[s*.067-.005,.03,.173],[.005,.006,.004]);
    f.egg(ivory,122,[s*.076,.062,.153],[.048,.012,.017],-s*.12);
    f.egg(ivory,278,[s*.072,-.069,.205],[.084,.038,.041],-s*.25);
  }
  f.egg(0xf27652,250,[0,-.02,.191],[.048,.042,.041]);
  f.egg(lacquer,85,[0,-.102,.224],[.031,.014,.008]);
  f.path(red,2330,[[0,.119,0,.195],[-.037,.254,-.007,.133],[-.15,.32,-.014,.081],[-.245,.28,.012,.043],[-.274,.22,.023,.013]]);
  f.egg(ivory,790,[0,.127,0],[.223,.066,.211],-.049);
  f.egg(ivory,413,[-.279,.215,.024],[.067,.067,.067]);
  f.finish();

  const arm=new T.Group();root.add(arm);arm.position.set(-.815,.704,.152);
  const wave=workshop(arm);
  wave.path(red,1000,[[0,0,0,.099],[.109,.006,.052,.088],[.173,.137,.062,.068]]);
  wave.egg(ivory,370,[.171,.138,.059],[.089,.044,.083],-.37);
  wave.egg(lacquer,510,[.205,.218,.062],[.066,.087,.059],-.26);
  wave.egg(lacquer,110,[.147,.208,.084],[.035,.049,.032],.71);
  wave.finish();
  return arm;
}

function deer(root,body,x,z,leader){
  const {egg,path}=body, fur=leader?honey:chestnut;
  egg(fur,2150,[x,.476,z],[.294,.143,.124]);
  egg(ivory,495,[x-.025,.414,z],[.23,.084,.109]);
  egg(ivory,239,[x-.292,.524,z],[.09,.042,.044],-.64);
  path(fur,1200,[[x+.13,.455,z,.125],[x+.209,.56,z,.121],[x+.244,.732,z,.077]]);
  egg(ivory,411,[x+.274,.56,z],[.065,.13,.087],-.32);
  for(const sign of [-1,1]){
    const near=z+sign*.078;
    for(const rear of [true,false]){
      const joint=x+(rear?-.186:.18), step=sign*(leader?1:-1)*(rear?.061:-.044);
      const ankle=joint+step+(rear?-.032:.023);
      egg(fur,460,[joint,.417,near],[rear?.096:.064,.147,.065],rear?.22:-.12);
      path(fur,455,[[joint,.395,near,.055],[joint+(rear?.04:-.028),.293,near,.037],[joint+(rear?-.05:.004)+step,.195,near,.027],[ankle,.041,near,.018]]);
      egg(gold,75,[ankle,.072,near],[.027,.012,.026]);
      egg(hoof,133,[ankle+.011,.031,near],[.043,.031,.028],-.11);
    }
    for(let k=0;k<6;k++){
      const t=k/6;
      egg(ivory,18,[x-.192+.19*t,.531+.015*Math.sin(k*3),z+sign*(.079+t*.036)],[.011,.011,.009]);
    }
  }
  for(const [y,r,c] of [[.614,.11,gold],[.638,.112,red],[.667,.098,gold]]){
    const g=new T.TorusGeometry(r,c===red?.025:.008,7,27);
    body.piece(g.rotateX(Math.PI/2).rotateZ(-.18).translate(x+.226,y,z),c,c===red?445:215);
  }
  egg(gold,189,[x+.329,.599,z+.041],[.038,.039,.038]);
  const neck=new T.Group();root.add(neck);neck.position.set(x+.255,.746,z);
  const head=workshop(neck);
  head.egg(fur,1310,[.025,.067,0],[.136,.121,.111],-.16);
  head.egg(ivory,475,[.132,.024,0],[.112,.069,.078],-.19);
  head.egg(leader?red:hoof,255,[.227,.037,0],[.042,.036,.052]);
  for(const s of [-1,1]){
    head.egg(ink,85,[.09,.089,s*.09],[.022,.025,.015]);
    head.egg(ivory,23,[.099,.096,s*.104],[.005,.006,.003]);
    head.egg(fur,212,[-.083,.132,s*.089],[.098,.039,.045],-.55,.41*s);
    head.egg(skin,87,[-.092,.132,s*.127],[.061,.021,.017],-.55,.41*s);
    // Separate the crowns in depth, with staggered tines for a natural silhouette.
    const dz=s*.13;
    const beam=(a,b,c,r)=>[a+.046*s*(b-.15)*4,b,dz*c,r];
    head.path(gold,476,[beam(-.008,.141,.45,.023),beam(-.054,.25,.95,.019),beam(-.145,.31,1.29,.016),beam(-.192,.412,1.56,.012),beam(-.174,.474,1.57,.002)]);
    head.path(gold,171,[beam(-.051,.244,.91,.014),beam(.009,.299,1.04,.012),beam(.008,.378,1.18,.003)]);
    head.path(gold,161,[beam(-.137,.312,1.26,.013),beam(-.095,.394,1.35,.009),beam(-.097,.439,1.39,.002)]);
    head.path(gold,120,[beam(-.174,.371,1.45,.012),beam(-.245,.405,1.51,.007),beam(-.265,.445,1.54,.002)]);
  }
  head.finish();
  return neck;
}

export function makeSleigh(){
  const root=new T.Group(), body=workshop(root);
  carriage(body);
  const arm=santa(root,body);
  const pair=[deer(root,body,.122,.076,false),deer(root,body,1.115,-.076,true)];
  for(const s of [-1,1]){
    body.path(gold,485,[[-.586,.66,-.13,.007],[-.417,.592,s*.175,.007],[-.107,.526,.076+s*.153,.007],[.328,.635,.076+s*.109,.007]]);
    body.path(gold,498,[[.328,.635,.076+s*.109,.007],[.79,.486,-.076+s*.153,.007],[1.09,.507,-.076+s*.153,.007],[1.333,.641,-.076+s*.109,.007]]);
  }
  body.finish();
  function animate(time){
    arm.rotation.z=.23*Math.sin(time*3.7)*Math.pow(.5+.5*Math.cos(time*1.07),3);
    pair.forEach((neck,i)=>{
      neck.rotation.y=-.18-.11*Math.sin(time*.77+i*1.81);
      neck.rotation.z=.039*Math.sin(time*1.8+i*2.1);
    });
  }
  animate(0);
  return {root,animate};
}
