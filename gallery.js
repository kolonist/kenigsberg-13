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
 // The little gull and egg are a landmark on the balcony. The surface on its
 // back is polished by hands, while the edges and bolts have turned green.
 const a=-1.24
 m.at(43.4+4.061*sin(a),46.4-4.061*cos(a),-a,15.419)
 const ell=(x,y,z,rx,ry,rz,k)=>{
   const p=(u,v)=>[x+rx*cos(u)*cos(v),y+ry*sin(v),z+rz*sin(u)*cos(v)]
   for(let j=0;j<6;j++){
    const t=-PI*.5+j*PI/6
    for(let i=0;i<12;i++){
     const a=i*PI/6
     m.quad(p(a,t),p(a+.524,t),p(a+.524,t+.524),p(a,t+.524),tint(k,.85+.14*sin(i*.524+.3)+.09*sin(t)))
    }
   }
 }
 m.box(0,.013,0,.635,.034,.225,oxide,23)
 for(let s of [-1,1]){
   const z=s*.043
   m.beam([.012,.11,z],[-.012,.144,z],.016,bronze)
   m.beam([-.007,.146,z],[0,.049,z],.015,bronze)
   for(let j=-1;j<2;j++)m.beam([0,.045,z],[.066,.037,z+.021*j],.012,bronze)
   for(let i=0;i<5;i++){
     const y=.186+i*.014
     m.beam([.032,y,z*1.65],[-.221-.014*i,y+.012,z*.72],.022,i%2?oxide:bronze)
   }
 }
 ell(0,.209,0,.177,.084,.085,bronze)
 ell(.114,.27,0,.073,.102,.069,bronze)
 ell(.145,.339,0,.072,.062,.066,gold)
 m.beam([.188,.337,0],[.279,.316,0],.024,gold)
 for(let s of [-1,1])ell(.172,.35,.058*s,.012,.013,.009,black)
 ell(.178,.098,.029,.045,.068,.045,gold)
 for(let i=0;i<9;i++)m.cone(-.284+.022*i,.034,.075*sin(i*3.13+1.24),.023,.022,.005+i*.0006,i%2?gold:bronze,9)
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
