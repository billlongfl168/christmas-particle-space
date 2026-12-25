import * as T from './model/three.module.js';
import { Dust, surface, backing, quality } from './particle-art.js?v=bill-stars';

// Hand turned wooden toy. Group all parts of one lacquer colour before sampling
// so the buttons, eyes and striped stockings need no individual draw calls.
function workshop(parent) {
  const batches=new Map();
  function add(shape,colour,count){
    if(!batches.has(colour))batches.set(colour,{xyz:[],count:0});
    const batch=batches.get(colour);
    batch.count+=count;
    const flat=shape.index?shape.toNonIndexed():shape;
    batch.xyz.push(...flat.attributes.position.array);
    if(shape!==flat)flat.dispose();
    shape.dispose();
  }
  function oval(colour,count,x,y,z,rx,ry,rz,tilt=0){
    const g=new T.SphereGeometry(1,14,10);
    add(g.scale(rx,ry,rz).rotateZ(tilt).translate(x,y,z),colour,count);
  }
  // Successive elliptical sections [height, width radius, depth radius, x, z].
  function turn(colour,count,profile) {
    const xyz=[],ids=[],sides=24;
    for(const [y,w,d,x=0,z=0] of profile){
      const k=xyz.length/3;
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides;
        xyz.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
        const left=k+j,right=k+(j+1)%sides;
        if(k)ids.push(left-sides,right-sides,left,right-sides,right,left);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    add(g.setIndex(ids),colour,count);
  }
  function rod(colour,count,a,b,r,tip=r) {
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const v=end.clone().sub(start),mid=start.lerp(end,.5);
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
    add(new T.CylinderGeometry(tip,r,v.length(),12).applyQuaternion(q).translate(...mid.toArray()),colour,count);
  }
  function finish(){
    for(const [colour,{xyz,count}] of batches){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.computeVertexNormals();
      const layer=surface(parent,g,colour,count,.012);
      backing(layer,colour,.49);
    }
  }
  return {oval,turn,rod,finish};
}

export function makeElf(){
  const root=new T.Group(),lamp=new T.Group();
  const {oval,rod,turn,finish}=workshop(root);
  const trim=new Dust();
  const red=0xcb1634,green=0x108064,fur=0xffefca,gold=0xffbb4c;
  const skin=0xffb37d,hair=0x71361e,dark=0x211327,rose=0xfa6550;

  for(const s of [-1,1]){
    // Striped stockings and curled boots.
    for(let j=0;j<5;j++)rod(j%2?fur:red,98,
      [s*.063,.09+j*.033,0],[s*.063,.123+j*.033,0],.037);
    oval(hair,470,.072*s,.047,.032,.057,.046,.089);
    oval(hair,160,.103*s,.054,.089,.062,.031,.046,.51*s);
    oval(hair,215,.063*s,.098,0,.052,.033,.051);
    oval(gold,64,.152*s,.088,.095,.016,.016,.016);
    oval(gold,55,.064*s,.10,.049,.014,.012,.006);
  }
  turn(green,1880,[[.223,0,0],[.223,.148,.123],[.249,.145,.121],
    [.329,.116,.101],[.438,.115,.093],[.48,.082,.08],[.498,.052,.051]]);
  turn(gold,240,[[.228,.15,.125],[.24,.15,.125]]);
  turn(hair,337,[[.305,.131,.114],[.342,.121,.104]]);
  for(let s of [-1,1]){
    trim.line([-.029,.323+s*.016,.117],[.029,.323+s*.016,.117],40,gold);
    trim.line([s*.029,.307,.117],[s*.029,.339,.117],24,gold);
  }
  for(let i=0;i<2;i++)oval(gold,45,0,.373+i*.039,.101,.011,.011,.011);
  rod(green,461,[.085,.435,0],[.186,.312,.037],.046,.041);
  rod(fur,170,[.17,.335,.029],[.194,.307,.038],.049);
  oval(red,209,.202,.285,.05,.043,.052,.042,.35);
  oval(red,62,.172,.295,.082,.018,.029,.019,.46);
  rod(green,415,[-.085,.435,0],[-.19,.384,.035],.048,.042);
  rod(green,299,[-.184,.38,.036],[-.259,.453,.093],.042,.036);
  oval(green,95,-.186,.384,.036,.044,.043,.042);
  rod(fur,160,[-.238,.43,.075],[-.265,.457,.095],.047);
  oval(red,231,-.285,.475,.112,.048,.046,.042,-.77);
  oval(red,60,-.259,.492,.14,.021,.03,.021,-.33);
  // A folded crimson neckerchief with gold fringe.
  oval(red,558,0,.48,0,.137,.046,.124,.055);
  oval(red,257,.092,.408,.096,.032,.102,.024,.24);
  for(let j=0;j<6;j++)trim.line([.085+j*.01,.334,.113],[.09+j*.01,.31,.113],15,gold,.004);

  oval(hair,986,0,.654,-.033,.177,.158,.146);
  oval(skin,2410,0,.644,.019,.165,.152,.147);
  for(const s of [-1,1]){
    turn(skin,290,[[.588,.002,.002,.161*s],[.609,.035,.029,.169*s],
      [.663,.052,.03,.188*s],[.72,.002,.002,.248*s]]);
    oval(rose,136,.189*s,.65,.026,.019,.049,.009,-s*.73);
    oval(gold,66,.171*s,.594,.025,.012,.015,.013);
    oval(hair,227,.138*s,.696,.083,.035,.078,.035,.21*s);
    oval(rose,147,.095*s,.603,.133,.03,.02,.012,-.4*s);
    oval(dark,122,.061*s,.652,.157,.018,.025,.013);
    oval(fur,20,.061*s-.004,.659,.17,.005,.006,.004);
    oval(hair,57,.061*s,.697,.148,.026,.006,.007,-.16*s);
  }
  oval(skin,126,0,.623,.167,.021,.017,.018);
  for(let j=0;j<14;j++){
    const p=t=>[.038*t,.569+.017*t*t,.151+.004*t*t];
    trim.line(p(j/7-1),p((j+1)/7-1),9,0x661c1e,.003);
  }

  // Crooked cap with a fur edging, piping and a small brass bell.
  turn(red,1960,[[.748,.18,.153],[.825,.167,.144],[.9,.143,.121,.021],
    [.957,.119,.092,.059],[.996,.088,.061,.108],[1.024,.055,.047,.154],
    [1.04,.025,.018,.207],[1.047,.002,.002,.245]]);
  turn(fur,725,[[.726,.156,.145],[.741,.189,.174],[.788,.186,.17],[.797,.165,.142]]);
  turn(gold,254,[[.806,.176,.155],[.819,.174,.153]]);
  oval(gold,224,.241,1.011,0,.036,.036,.036);
  for(const s of [-1,1])oval(green,131,-.098+.029*s,.806,.146,.021,.043,.014,-.8*s);
  for(let j=0;j<3;j++)oval(red,46,-.111+.016*j,.775+.014*(j%2),.168,.014,.014,.014);
  trim.object(root,.009);
  finish();

  // The cage hangs from the mitten. Keep the pivot at its ring, in local space.
  root.add(lamp);
  lamp.position.set(-.3,.466,.127);
  const cage=workshop(lamp);
  for(const s of [-1,1]){
    cage.rod(gold,77,[0,0,0],[s*.041,-.066,0],.005);
    for(const t of [-1,1])cage.rod(gold,89,[s*.045,-.211,t*.045],[s*.045,-.117,t*.045],.006);
  }
  cage.turn(gold,472,[[-.118,.079,.079],[-.109,.079,.079],[-.063,.027,.027],[-.06,0,0]]);
  cage.turn(gold,209,[[-.226,0,0],[-.223,.069,.069],[-.208,.069,.069],[-.208,0,0]]);
  cage.finish();
  const flame=new Dust();
  for(let i=0;i<242*quality;i++){
    const a=i*2.39996,t=Math.random(),r=.034*Math.sin(Math.PI*t)**.56;
    flame.add(Math.cos(a)*r,-.208+t*.094,Math.sin(a)*r,0xffab38,2.2+3*(1-t));
  }
  flame.object(lamp,.02);
  const core=new Dust();
  core.add(0,-.169,0,0xffdf84,2.6);
  core.object(lamp,.067);
  function animate(time){
    lamp.rotation.z=.115*Math.sin(time*1.72);
    lamp.rotation.x=.07*Math.sin(time*1.22);
    root.rotation.z=.014*Math.sin(time*1.24);
  }
  return {root,animate};
}
