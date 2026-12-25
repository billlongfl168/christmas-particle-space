import {Dust,quality} from './particle-art.js?v=stardust';

// A continuous ridge with two unequal slopes. The erosion field follows the
// fall line so crevices run down the mountains instead of speckling the sky.
const peaks=[[-1.88,.05],[-1.60,.61],[-1.40,.54],[-1.25,.83],[-1.03,.72],[-.71,1.22],[-.54,1.09],[-.43,1.13],[-.13,.81],[.14,.92],[.28,.82],[.71,1.36],[.84,1.14],[1.02,1.05],[1.22,.70],[1.52,.87],[1.68,.57],[1.88,.04]];
const clamp=n=>Math.max(0,Math.min(1,n));
function hash(i){
  let h=Math.imul(i,0x5bd1e995);
  h=Math.imul(h^(h>>>13),0x5bd1e995);
  return ((h^(h>>>15))>>>0)/2147483648-1;
}
function noise(x){
  const i=Math.floor(x),t=x-i;
  return hash(i)+(hash(i+1)-hash(i))*t*t*(3-2*t);
}
function height(x){
  let i=1;
  while(i<peaks.length-1&&peaks[i][0]<x)i++;
  const a=peaks[i-1],b=peaks[i];
  return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]))
    +.083*noise(x*11)+.039*noise(x*23)+.022*noise(x*54)+.012*noise(x*117);
}
function folds(x,t){
  const u=x+.091*Math.sin(x*6.4+1.2)*t+.025*Math.sin(12*x+8*t)*t+.012*noise(x*16+t*8);
  return .143*noise(u*6.7)+.053*noise(u*21)+.015*noise(u*54)+.009*noise(u*111+t*12);
}
export function mountainRange(w){
  const range=new Dust(),lake=new Dust(),gleam=new Dust();
  const random=Math.random;
  const N=Math.floor(60200*quality);
  for(let i=0;i<N;i++){
    const x=((i+random())/N-.5)*3.76;
    const sign=random()<.67?1:-1,t=random();
    const limit=Math.sqrt(1.925**2-x*x);
    const crest=limit*(-.615+.083*Math.sin(x*4.8)+.077*noise(x*4.5));
    const foot=sign===1?limit*(-.15+.11*noise(x*2.8)+.15*x*x):-.995*limit;
    const ridge=folds(x,t);
    const transverse=(folds(x+.008,t)-ridge)/.008;
    const z=Math.max(-limit,crest+(foot-crest)*t+sign*ridge*(.21+Math.sin(t*Math.PI))*(limit*.49));
    const y=-1.09+Math.max(0,Math.max(.015,height(x))*(1-t)+ridge*t*(1-t)*1.66+(random()-.5)*.018);
    const light=clamp(.49+.55*transverse/Math.sqrt(3+transverse*transverse)+ridge*.63);
    const ice=clamp(.57+(y+.294)*3.75+ridge*1.8+.18*noise(x*27+t*5)+.37*(light-.5));
    const frost=random()<ice;
    const pigment=frost?(light>.55?0xc4e4ff:0x73a8d5):(light>.46?0x416893:0x224674);
    const power=(.20+.87*light)*(.42+random()*.85)*(1-.47*t)*(sign===1?1:.61);
    range.add(x,y,z,pigment,power);
  }
  range.object(w.inner,.016);
  // Reflections emerge as broken ripples on the lake surface, never as a plane.
  for(let i=0;i<20800*quality;i++){
    const a=i*2.399963,r=1.927*Math.sqrt(random());
    const x=r*Math.sin(a),z=r*Math.cos(a);
    const wave=.5+.5*Math.sin(z*104+2.7*Math.cos(x*7.4)+Math.sin(x*11+z*28));
    const green=Math.exp(-((x+.25+.19*Math.sin(z*4)+.052*noise(z*43))**2)*15);
    lake.add(x,-1.085+.006*wave,z,green>random()?0x35c4b2:0x3574a2,(.11+wave*.38)*(.47+random()*.62));
  }
  lake.object(w.inner,.015);
  for(let i=0;i<285*quality;i++){
    const z=-.35+random()*2.16;
    const x=(random()-.5)*1.56+.065*Math.sin(z*7);
    if(Math.hypot(x,z)>1.83)continue;
    const r=.014+.069*random()**2;
    gleam.line([x-r,-1.076,z],[x+r,-1.076,z+.006*noise(i)],14,random()<.42?0x4ab9b4:0x67a1c3,.011);
  }
  const glitter=gleam.object(w.inner,.012);
  w.animations.push(t=>{glitter.position.x=.018*Math.sin(t*.54);glitter.position.z=.012*Math.cos(t*.43);});
}
