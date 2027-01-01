"use strict";
// Bake the four fixed street placements under the loading fade. Keep
// their glints, the lens sparkle and pickup checks live and in order.
const restingRelics=new Map()
function extras(city){
 if(!restingRelics.size&&typeof placeModel==='function'){
   const mesh=new FrameMesh()
   for(const [id,x,z] of relics){
     placeModel(mesh.reset(),id,x,.379+relief.grade(x,z),z,.314,0,0,0,0,'fixed')
     restingRelics.set(id,mesh.v.slice())
   }
 }
 city.spots.push({x:71.45,z:85.16,a:0,kind:'glass',id:'mirror',pos:[71.45,1.17,85.16]})
 for(let [id,x,z] of relics)city.spots.push({x,z,id,kind:'relic'})
 // A path made by two children, now burned into the pavement.
 function swallow(m,x,z,a,scale){
  m.at(x,z,a,.044)
  let p=(x,z)=>[x*scale,.01,z*scale]
  let k=0x291e1c
  for(let s of [-1,1]){
   m.tri(p(0,-.55),p(.93*s,-.22),p(.08*s,.09),k)
   m.tri(p(.57*s,-.29),p(.93*s,-.22),p(1.38*s,.48),k)
   m.tri(p(.12*s,-.12),p(0,.35),p(.37*s,1.02),k)
  }
  m.tri(p(-.139,-.29),p(0,-.85),p(.139,-.29),0x78281f)
  m.tri(p(-.17,-.43),p(.17,-.43),p(0,.45),k)
  m.glow(0,.086,0,.409,0x972a1f)
 }
 const trail=new Mesh();trail.offsetX=-92;trail.offsetZ=-73
 for(let i=0;i<8;i++)swallow(trail,-81+5.25*i,-62.47+.56*sin(i*1.35),-PI/2-.16*cos(i*1.31),.82)
 swallow(trail,-40.3,-62,-PI/2,1.18);swallow(trail,-37.7,-62,PI/2,1.18)
 for(let i=0;i<32;i++){
   let point=j=>[-39+.54*sin(PI*j/16),.054,-62+.54*cos(PI*j/16)]
   trail.at().beam(point(i),point(i+1),.061,0x873629)
 }
 return trail
}
function drawRelics(m,P,time,found){
 for(let [id,x,z] of relics){
   if(hypot(P.x-x,P.z-z)>95||found.includes(id))continue
   let sky=id=='lens'||id=='orbit'
   const ground=relief.grade(x,z)
   m.at(x,z,0,ground)
   m.box(0,.115,0,.54,.23,.37,0x513f38,8)
   m.box(0,.26,0,.552,.067,.384,0x997857,10)
   m.box(0,.305,0,.431,.048,.314,0x2a292c)
   if(sky)m.cone(0,.334,0,.115,.1,.036,0xe2e1d9,14)
   else m.box(0,.36,0,.24,.062,.1,0xc3ac91,6)
   const fixed=restingRelics.get(id)
   if(fixed&&m instanceof FrameMesh){
     m.reserve(fixed.length);m.data.set(fixed,m.used);m.used+=fixed.length
     if(id==='lens')placeModel(m,id,x,.379+ground,z,.314,time,0,0,0,'motion')
   }else if(typeof placeModel=='function')placeModel(m,id,x,.379+ground,z,.314,time,0)
   m.at(x,z,0,ground).glint(0,.39+.314*propHeight(id),0)
 }
}
