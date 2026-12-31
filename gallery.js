'use strict'
// East walkway on the viaduct. The eye is set just inside the handrail.
// Aim from the actual place where the player stopped, even across the river.
function islandView(player,{x,z,fleet}){
 const savedCamera={a:player.a,lamp:player.lamp}
 const axis=fleet?Math.atan2(-325-x,z-25):Math.atan2(-56-x,z+20.4)
 let bearing=axis,elevation=fleet?-.045:.008,zoom=0,close=false,t=0
 function drag(x,y){
  const factor=.0043*(1-zoom*.73)
  bearing+=x*factor;elevation-=y*factor
 }
 function update(dt,xMove,yMove){
  t+=dt
  zoom=mix(zoom,Number(close),1-Math.exp(-dt*5.2))
  const turn=dt*(1-zoom*.74)
  bearing=clamp(bearing+xMove*turn,fleet?-3.05:.35,fleet?-.35:3.05)
  elevation=clamp(elevation+yMove*turn*.67,-1.23,.38)
  player.a=bearing
  const y=player.y+1.62+.009*sin(t*1.41)
  return {pos:[x,y,z],aim:[x+sin(bearing),y+Math.tan(elevation+(fleet?-.012:.031)*zoom),z-cos(bearing)]}
 }
 return {savedCamera,update,drag,lights(){},toggle(){close=!close},fov:()=>2.69+4.63*zoom}
}
// Observation ring at the Fishing Village lighthouse. Angles use game north.
function galleryRing(m){
 const bronze=0x9c7951,gold=0xd6a969,oxide=0x53726e,black=0x303738
 // Restored rim, rivets and information boards on the outside of the rail.
 for(let i=0;i<20;i++){
   const a=(i+.5)*PI/10
   m.at(43.4+4.032*sin(a),46.4-4.032*cos(a),-a,14.34)
   m.box(0,1.083,0,1.284,.044,.094,black)
   m.box(0,1.108,0,1.27,.011,.084,0xd3dadf,3)
   for(let j of [-.54,.54])m.box(j,1.12,0,.026,.014,.028,bronze)
   if(i%5===1){
     m.box(0,.88,.03,.87,.394,.071,oxide)
     m.box(0,.88,.069,.817,.35,.01,0xd3c5a6,14,.67)
     for(let j=0;j<7;j++)m.box(.14,.751+j*.039,.078,.426-j%3*.033,.013,.008,black)
     m.box(-.25,.875,.078,.229,.27,.005,0xa38f75,22)
   }
 }
 // The lighthouse bird is seen from inside the balcony. The primary
 // feathers splay from the shoulder along a twisting, lifted wing.
 const a=-1.24
 m.at(43.4+4.061*sin(a),46.4-4.061*cos(a),-a,15.419)
 const {egg:E,cord:C,loft:L}=carving(m,317)
 const chest=0x875531,wing=0x65432a,shadow=0x39271b,rim=0xae7336
 m.cushion(0,.016,0,.68,.039,.249,0x563e28,.011,317)
 for(let s of [-1,1]){
   const z=s*.059
   C([[-.116,.046,z,.012],[-.099,.137,z,.017],[-.127,.169,z,.018],[-.104,.216,z,.035]],rim,12)
   for(let j=-1;j<2;j++)C([[-.127,.046,z,.01],[-.072,.048,z+.012*j,.009],[-.021,.04,z+.033*j,0]],rim,8)
 }
 for(let i=0;i<8;i++){
   const k=i/7
   C([[-.132,.217,.024,.021],[-.241,.226,-.063+.125*k,.035],
    [-.345,.228+.039*k,-.079+.159*k,.022],[-.444+.037*sin(k*PI),.231+.056*k,-.1+.2*k,0]],i%2?wing:chest,9,3)
 }
 L([[.116,0,0,-.074,0],[.131,.097,.067,-.062,0],[.195,.172,.114,-.065,0],[.251,.182,.123,-.071,0],
   [.321,.123,.093,-.035,-.013],[.366,.084,.071,.011,-.014],[.422,.062,.06,.029,-.014],
   [.483,.031,.028,.064,-.021]],chest,32,3)
 L([[.234,.089,.065,-.091,-.042],[.308,.155,.069,-.138,-.06],[.419,.121,.046,-.188,-.092],
    [.551,.103,.029,-.217,-.123],[.654,.059,.02,-.26,-.135],[.71,0,0,-.296,-.154]],wing,32,3,
    ([x,h,z],q)=>[x,h,z+.007*cos(21*q+11*h)])
 for(let i=0;i<12;i++){
   const t=i/11,x=-.118-.288*t,h=.625+.153*sin(2.07*t)
   C([[-.099,.314,-.072,.021],[-.102-.141*t,.465,-.054,.031],[x+.038+.033*t,h-.168,-.077,.027],
      [x+.015,h-.056,-.12,.018],[x,h,-.153,0]],i%2?chest:wing,11,4)
   C([[-.104-.114*t,.44,-.027,0],[x+.036+.032*t,h-.168,-.049,.004],[x+.011,h-.052,-.106,0]],rim)
 }
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const t=i/8,x=-.073-.168*t,h=.292+.046*j
   C([[x+.03,h-.03,.011,.017],[x,h+.01,.002,.025],[x-.027,h+.083,-.021,.014],[x-.044,h+.114,-.032,0]],(i+j)%3?wing:chest)
 }
 // Egg and folded wing project towards the visitor.
 L([[.035,0,0,.189,.015],[.043,.061,.059,.189,.015],[.083,.095,.089,.19,.015],
    [.146,.105,.099,.193,.015],[.22,.086,.084,.2,.015],[.272,.052,.051,.21,.015],[.295,0,0,.216,.015]],0xd99b38,42,4)
 for(let i=0;i<8;i++){
   const t=i/7,h=.081+.014*i
   C([[-.158,.23+.051*t,.034,.027],[-.092,.147+.134*t,.096,.041],[.016,h+.031,.131,.034],
     [.15-.069*t,h,.127,.023],[.284-.105*t,h+.023,.072+.058*t,.014],[.324-.114*t,h+.061,.012+.089*t,0]],i%2?chest:wing,11,3)
 }
 C([[.009,.357,-.017,.067],[.028,.418,-.014,.066],[.073,.458,-.007,.067],[.124,.451,.002,.047]],chest,20,4)
 E(.142,.434,.006,.088,.079,.075,chest,28)
 for(const s of [-1,1]){
   C([[.108,.458,.078*s,0],[.16,.452,.074*s,.008],[.194,.424,.058*s,.007],[.209,.405,.045*s,0]],rim)
   E(.167,.432,.076*s,.015,.015,.008,shadow,15)
   E(.17,.436,.083*s,.004,.004,.003,gold,9)
 }
 C([[.178,.399,.01,.03],[.22,.37,.017,.024],[.228,.339,.022,.016],[.22,.307,.022,.002]],rim,16,4)
 C([[.166,.379,.014,.017],[.199,.351,.019,.016],[.22,.315,.019,.002]],wing,12,4)
 for(let i=0;i<9;i++)m.cone(-.295+.022*i,.036,.082*sin(i*3.13+1.24),.023,.022,.005+i*.0006,i%2?gold:bronze,14)
}
function galleryView(player,memory){
 const savedCamera={a:player.a,lamp:player.lamp},hasLens=memory.pocket.includes('lens')
 let bearing=-.826,elevation=-.133,zoom=0,close=false,t=0,dwell=0,returned=false
 function drag(x,y){
   const f=.0056*(1-zoom*.55)
   bearing+=x*f;elevation=clamp(elevation-y*f,-1.03,.31)
 }
 function update(dt,x,y,say){
   t+=dt
   bearing+=dt*x*(1.17-.61*zoom)
   elevation=clamp(elevation+dt*y*.72,-1.03,.31)
   zoom=mix(zoom,Number(close),1-Math.exp(-dt*6))
   const u=sin(bearing),v=-cos(bearing)
   const pos=[43.4+3.21*u,15.968+.008*sin(t*1.3),46.4+3.21*v]
   player.x=pos[0];player.z=pos[2];player.a=bearing;player.y=14.34
   const aim=[pos[0]+u,pos[1]+Math.tan(elevation),pos[2]+v]
   // A narrow beam swings below the water. Stay with it for a moment and it answers.
   const facing=clamp((cos(bearing+1.57)-.92)/.066)*clamp(1.48-abs(elevation+.565)*3.2)
   dwell=facing>.36?dwell+dt:max(0,dwell-2*dt)
   if(!returned&&dwell>1.31){
     returned=true;sound.fx('signal')
     say(hasLens?'Через линзу видно дно. Там внизу горят окна.':'Свет идёт со дна. Как в книге смотрителя.',4.5)
   }
   return {pos,aim}
 }
 function lights(m,lights){
   const flash=clamp(1-abs(t%4.5-2.63)*2.22)
   const c=hasLens?0x95e3eb:0x84b6d3
   if(flash>0){
     lights.unshift([15.3,-1.3,46.6,13*flash,c])
     m.at(15.3,46.6).glow(0,-1.68,0,2.7+flash*6.6,tint(c,flash))
   }
   if(returned&&hasLens){
     m.at(15,46.6,-.23,-1.769)
     for(let r=0;r<3;r++)for(let j=0;j<5;j++){
       if((r*17+j*7)%4===0)continue
       m.flat(j*1.68-3,0,r*1.85-2,.67,1.23,tint(0xa6cfce,.53+.31*sin(.82*t+j)),-1)
     }
   }
 }
 return {drag,update,lights,savedCamera,toggle(){close=!close},fov:()=>1.8+1.99*zoom}
}
