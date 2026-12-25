// Run with node tools/check-particles.mjs from the repo. No DOM or renderer needed.
import assert from 'node:assert/strict';
import * as T from '../model/three.module.js';

Object.assign(globalThis,{
  innerWidth:1280,innerHeight:840,devicePixelRatio:2,
  document:{createElementNS(){return {addEventListener(){},removeEventListener(){}}}}
});
const {populateWorld}=await import('../christmas-worlds.js');
const {makeSleigh}=await import('../sleigh.js');
const {makeElf}=await import('../elf.js');
function check(root,name){
  let points=0;
  root.traverse(obj=>{
    if(obj.isGroup)return;
    assert(obj.isPoints,name+' must draw only particles');
    const {position,color,seed,grainNormal}=obj.geometry.attributes;
    for(const attr of [position,color,seed,grainNormal].filter(Boolean)){
      assert.equal(attr.count,position.count);
      assert(attr.array.every(Number.isFinite));
    }
    points+=position.count;
  });
  assert(points>0);
  console.log(name,points,'points');
}
for(let i=0;i<5;i++){
  const root=new T.Group(),w={inner:new T.Group(),animations:[],detail:.4};
  root.add(w.inner);
  populateWorld(w,String(i));
  for(const t of [0,1.25,9.2])for(const animate of w.animations)animate(t);
  check(root,'gift '+(i+1));
}
for(const create of [makeSleigh,makeElf]){
  const {root,animate}=create();
  animate(2.4);check(root,create.name);
}
