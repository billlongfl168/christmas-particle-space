import {Dust,quality} from './particle-art.js?v=stardust';

// Within the snow globe, each spray grows out from a bent limb. The frost
// sits on upward-facing needles, leaving the undersides dark between tiers.
export function frostFir(w){
  const pine=new Dust(), frost=new Dust(), gold=new Dust(), bulbs=new Dust(), glass=new Dust();
  const cx=-.18, tau=2*Math.PI;
  let seed=181225;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const emit=(dust,x,y,z,color,power)=>{
    if(rand()<quality)dust.add(x+cx,y,z,color,power);
  };
  for(let i=0;i<1750;i++){
    const t=rand(),a=i*2.4,r=.053*(1-.88*t);
    emit(pine,r*Math.cos(a),-1.31+t*2.87,r*Math.sin(a),0x956245,.25+.48*rand());
  }
  const tips=[];
  for(let layer=0;layer<12;layer++){
    const t=layer/11, count=5+Math.floor(6*t);
    for(let j=0;j<count;j++){
      const a=tau*(j+.22*rand())/count+layer*2.39996;
      const x=Math.sin(a),z=Math.cos(a);
      const span=(.063+.933*t**.88)*(.9+rand()*.17);
      const y=1.44-2.29*t+(rand()-.5)*.077;
      const droop=(.04+.19*t)*(.77+rand()*.53);
      const reach=.05+.037*rand(), twist=(rand()-.5)*.24;
      const light=(.75+rand()*.37)*(1-.23*x+.12*z);
      const height=u=>y-droop*u*(1.8-.8*u)+reach*u**5;
      const sprays=7+Math.round(10*span);
      for(let i=0;i<sprays;i++){
        const u=(i+.2+.77*rand())/sprays;
        const width=(.052+.19*(1-u**1.65))*Math.min(1,.35+span);
        const side=twist*u*u*span;
        const wet=.46+.25*Math.sin(8*u+layer+2*j);
        for(const sign of [-1,1]){
          const fan=width*(.69+.43*rand()),rise=(rand()-.23)*.084;
          const icy=rand()<wet;
          for(let k=0;k<7;k++){
            const v=(k+rand())/7;
            const d=span*u+fan*.63*v,lateral=side+sign*fan*v;
            const bx=x*d+z*lateral, bz=z*d-x*lateral;
            const by=height(u)+rise*v+.016*Math.sin(v*Math.PI);
            const angle=a+sign*(.8+(k%2?1:-1)*(.4+.65*rand()));
            const length=(.03+.044*rand())*Math.min(1,span+.45);
            const dx=Math.sin(angle)*length,dz=Math.cos(angle)*length,dy=length*(rand()*1.05-.16);
            const shade=light*(.24+.87*u)*(.6+.56*rand())*(.7+.44*v);
            const tone=dy<.005?0x12505a:rand()<.49?0x287680:0x429da2;
            for(let n=0;n<3;n++){
              const f=(n+.95*rand())/3;
              emit(pine,bx+dx*f,by+dy*f,bz+dz*f,tone,shade*(.44+.81*f));
            }
            if(icy&&dy>0){
              const amount=1+Math.floor(4*rand());
              for(let n=0;n<amount;n++){
                const f=.43+.62*rand();
                emit(frost,bx+dx*f,by+dy*f+.012*rand(),bz+dz*f,
                  rand()<.21?0xe4f7ff:0xa0d3ed,shade*(.66+.64*rand()));
              }
            }
          }
        }
      }
      const radial=span+.023;
      const px=x*radial+z*twist*span,pz=z*radial-x*twist*span;
      tips.push([px,height(1),pz]);
      if(layer<2||j%4!==layer%4)continue;
      const r=.029+.021*rand();
      for(let i=0;i<20;i++)emit(gold,px,height(1)-.055*rand(),pz,0xffcb79,.83);
      for(let i=0;i<185;i++){
        const h=rand()*2-1,q=Math.sqrt(1-h*h),b=i*2.39996;
        const dx=q*Math.sin(b),dz=q*Math.cos(b);
        const key=Math.max(0,-.46*dx+.65*h+.59*dz);
        const glint=Math.max(0,-.32*dx+.42*h+.849*dz)**36;
        emit(glass,px+dx*r,height(1)-.05-r+h*r,pz+dz*r,glint>.37?0xfff0db:0xc83146,.32+.79*key+2.6*glint);
      }
    }
  }
  for(const [x,y,z] of tips){
    for(let i=0;i<12;i++){
      const a=i*2.39996,b=rand()*.017;
      emit(bulbs,x+b*Math.cos(a),y+.02+b*Math.sin(a),z+.011*rand(),0xffbe54,1.12+rand());
    }
    bulbs.add(x+cx,y+.02,z,0xffedb2,3.7);
  }
  // Slender faceted, eight-ray star built up on both sides.
  for(let i=0;i<1660;i++){
    const j=i%16,a=j*Math.PI/8,b=a+Math.PI/8;
    const radius=k=>k%2?.04:k%4?.092:.145;
    const u=rand(),v=Math.sqrt(rand());
    const x=v*((1-u)*radius(j)*Math.sin(a)+u*radius(j+1)*Math.sin(b));
    const y=v*((1-u)*radius(j)*Math.cos(a)+u*radius(j+1)*Math.cos(b));
    emit(gold,x,1.639+y,(rand()>.5?1:-1)*.051*(1-v),j%2?0xffc05e:0xffe2a1,.94+rand()*.77);
  }
  pine.object(w.inner,.016);frost.object(w.inner,.015);
  gold.object(w.inner,.012);glass.object(w.inner,.016);bulbs.object(w.inner,.025);
}
