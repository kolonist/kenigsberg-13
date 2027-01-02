'use strict'
// The low annex, grille and neighbouring brickwork along Universitetskaya.
function clinicEntrance(m){
 const silver=0x9ca3a7,dark=0x292d32
 m.box(0,1.81,.20,6.42,3.83,.56,0x443d36,23)
 for(let s of [-1,1]){
  m.box(2.98*s,1.76,.474,.38,3.61,.426,0xa6856b,21)
  m.box(.538*s,1.19,.526,1.071,2.38,.118,0x877668,10)
  const x=.538*s
  m.quad([x-.438,.639,.629],[x+.438,.639,.629],[x+.438,2.24,.629],[x-.438,2.24,.629],0xb3bfc1,17)
  m.box(.538*s,.352,.616,.887,.414,.048,0x6a726d,23)
  for(let h of [.681,1.44,2.26])m.box(.538*s,h,.642,.941,.044,.047,silver)
  m.box(.164*s,1.26,.714,.04,.488,.045,0xb7bdbe)
  for(let h of [1.046,1.484])m.box(.164*s,h,.681,.04,.065,.105,0xb7bdbe)
  m.box(s*1.946,1.55,.522,1.605,1.87,.06,0x4d6374,10)
  for(let i=0;i<8;i++)m.box((1.17+i*.221)*s,1.56,.618,.024,1.952,.032,silver)
  for(let h of [.59,1.545,2.51])m.box(s*1.946,h,.601,1.685,.038,.053,silver)
 }
 m.box(0,3.117,.488,6.58,1.17,1.05,0xbcc4c9,10)
 for(let x=-3.27;x<3.3;x+=.083)m.box(x,3.117,1.021,.027,1.163,.041,silver)
 m.box(0,3.753,.44,6.676,.14,1.27,0xdbe0e6,3)
 m.label(0,3.031,1.06,3.92,.454,'ПОЛИКЛИНИКА   № 2','#eef2e8','#344b65')
 m.label(-1.891,1.78,.65,.854,.371,'1 ЯНВАРЯ','#1f2431','#fff1d2')
 m.label(2.99,2.24,.704,.31,.234,'1А')
 for(let x of [-2.46,2.46]){m.box(x,2.48,.76,.411,.061,.123,0xd7e3fc,-1);m.glow(x,2.423,.84,.83,0xafd9ed)}
 m.tread(0,.044,.892,4.14,.097,1.12,0x948977,21)
 m.flat(0,.094,1.241,1.94,.37,0x302d2d,5)
 // The five-storey residential wall is rendered by OSM way 95935561.
 // Only the single-storey annex belongs to the clinic footprint.
 m.shadow(0,.058,1.35,8.9,3.5)
}
// A short flight down under the amber barrel vault. The terrain cut is in render.js.
// Centre of the covered stair at the door, inside the diagonal courtyard fence.
const bunkerSteps={x:-166,z:-392.47,first:2.03,depth:.321,rise:.132,count:10}
function bunkerLevel(x,z,tread=false){
 const local=z-bunkerSteps.z
 if(abs(x-bunkerSteps.x)>=1.49||local<-.04||local>=5.29)return 0
 if(!tread)return -1.32*clamp((5.29-local)/3.3)
 const {first,depth,rise,count}=bunkerSteps
 return -1.321+rise*clamp(floor((local-first+.17)/depth),0,count)
}
function museumCourt({wall,light,job,spot}){
 const bronze=0x523c2a,iron=0x252327,snow=0xd7dbe0
 const {x,z}=bunkerSteps
 wall(x,z-3.53,9.66,7.26,3.2);spot(x,z+.7,'enter','bunker')
 light(x,.8,z+.85,4.27,0xffbb7b);light(x,2.3,z+5.4,5.63,0xffe6cd)
 for(let s of [-1,1])wall(x+s*1.495,z+2.71,.21,5.38,2.5)
 job(x,z,m=>{
   m.box(0,1.03,-3.59,9.63,2.246,7.27,0xd8cdac,28,5.38)
   m.box(0,2.17,-3.59,9.86,.19,7.74,0x929186,23)
   m.box(0,2.32,-3.59,9.95,.162,7.88,snow,3)
   m.box(0,.11,.08,3.14,3.25,.28,0x686758,21)
   m.box(0,-.076,.248,1.923,2.6,.142,iron)
   m.box(.045,-.081,.334,1.735,2.36,.091,0x585941,23)
   for(let s of [-1,1]){
    m.box(s*.833,-.08,.409,.081,2.3,.104,0x363933)
    for(let i=0;i<3;i++)m.box(s*.835,-.873+i*.8,.451,.19,.127,.146,bronze)
    m.box(3.43*s,1.18,.096,1.46,.538,.22,0x423e30,23)
    m.box(3.43*s,1.19,.218,1.24,.311,.081,0x1b1b20)
    for(let i=0;i<9;i++)m.box(3.43*s-.562+i*.142,1.19,.292,.061,.32,.07,0x383731)
    m.cone(s*3.61,2.25,-2.16,.258,.25,1.05,iron,10,23)
    m.cone(s*3.61,3.22,-2.16,.411,.041,.302,0x765040,10,23)
    m.box(s*1.527,-.369,2.684,.285,2.18,5.55,0xd9cbb9,21)
    m.box(s*1.527,.762,2.69,.359,.116,5.58,0x96857a,21)
    for(let h of [.84,1.56,1.69])m.box(s*1.466,h,2.79,.059,.061,5.33,iron)
    for(let j=0;j<25;j++){
      const z=.2+j*.215
      m.box(s*1.468,1.336,z,.036,1.036,.036,iron)
      m.cone(s*1.466,1.81,z,.054,.001,.137,iron,4)
      if(j%2)m.box(s*1.468,1.331,z,.036,.039,.434,iron)
    }
    m.beam([s*1.224,-.337,1.881],[s*1.224,.966,5.28],.059,0x96856a,23)
    for(let k of [.1,.45,.806]){
     let z=1.881+k*3.4
     m.box(s*1.224,k*1.32-.785,z,.034,.94,.037,bronze)
    }
   }
   for(let h of [-1.167,-.771,.346,.976])m.box(0,h,.411,1.74,.068,.084,0x4e4b40)
   m.box(.574,-.178,.516,.422,.076,.094,0xbbae95)
   m.label(0,.64,.455,.704,.214,'ВХОД','#e4e6d7','#3a5443')
   m.box(0,1.22,.384,.66,.097,.236,0xffeace,-1);m.glow(0,1.189,.561,.961,0xffc475)
   m.box(0,-1.426,1.14,3.02,.216,2.44,0x76706a,21)
   for(let j=0;j<=bunkerSteps.count;j++){
    let z=bunkerSteps.first+bunkerSteps.depth*j,h=-1.321+bunkerSteps.rise*j
    m.box(0,h-.107,z,2.93,.217,.34,0x938271,21)
    m.box(0,h-.015,z-.168,2.92,.051,.041,0xc0ad8e,23)
   }
   const pt=(i,z,r)=>[cos(i*PI/16)*r,1.57+sin(i*PI/16)*1.163,z]
   for(let i=0;i<16;i++){
    m.quad(pt(i,.13,1.61),pt(i,5.513,1.61),pt(i+1,5.513,1.61),pt(i+1,.13,1.61),i%2?0x98663e:0xa36238,10,2,.34)
    for(let j=0;j<=4;j++)m.beam(pt(i,.09+1.36*j,1.58),pt(i+1,.09+1.36*j,1.58),.075,iron)
    if(i>2&&i<13)m.quad(pt(i,.05,1.646),pt(i,5.542,1.646),pt(i+1,5.542,1.646),pt(i+1,.05,1.646),snow,3)
   }
   for(let s of [-1,1])for(let j=0;j<=4;j++)m.box(s*1.565,1.2,.09+1.36*j,.078,.97,.078,bronze)
   m.label(0,2.295,5.588,2.19,.471,'МУЗЕЙ  БУНКЕР','#efe0b3','#3b3a31')
   m.shadow(0,.049,5.83,4.91,2.36)
 })
}
