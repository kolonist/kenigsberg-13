'use strict'
// Victory Square. The two railway station buildings are on different streets.
// Edge numbers follow the oriented rings of district.js. +Z faces the street.
// Perimeter treads follow the incline of the square.
function victoryLevel(x,z){
 if(abs(x+480)>30||abs(z+744)>30)return null
 const c=cos(-.705),s=sin(-.705),dx=x+480,dz=z+744
 const r=max(abs(dx*c-dz*s),abs(dx*s+dz*c))
 return r>20.89?null:relief.grade(x,z)+(r>20.57?.12:r>20.25?.24:.36)
}
// Keep seeded yard furniture outside the formal forecourts and rail head.
function squareGround(x,z){
 if(x< -565||x> -398||z> -548||z< -868)return false
 const u=(x+480)*.761+(z+744)*.648,v=(z+744)*.761-(x+480)*.648
 if(u> -27&&u<52&&v> -36&&v<35||x> -551&&x< -485&&z< -790&&(z> -840||x> -529))return true
 if(x> -461&&x< -425&&z< -767&&z> -806)return true
 const d=(x+455.31)*.658+(z+593.13)*.753
 if(d> -9&&d<39&&abs((x+455.31)*.753-(z+593.13)*.658)<18)return true
 return x> -554&&x< -461&&z> -666&&z< -584&&
   (abs((x+498.77)*.374-(z+594.76)*.928)<7||abs((x+498.77)*.856+(z+594.76)*.517)<7)
}
const {north,victorySquare,motherRussia,memorialGarden,europaSquareDoor,europaParkingBay}=(()=>{
 const steel=0x343b41,iron=0x20282d,slate=0x57524e,warm=0xffdb9c,
       snow=0xd4d8db,ivory=0xf3eddb,oat=0xd0bfa3,pale=0xe6e1d3,
       wine=0x57312f,brass=0xc59853,gold=0xf1ba4d,grit=0x8c827a
 const tau=PI*2
 function edge(p,i){
  const j=(i+1)*2%p.length,x=p[i*2],z=p[i*2+1],u=p[j],v=p[j+1]
  const L=hypot(u-x,v-z),a=Math.atan2(v-z,x-u)
  return axis((u+x)/2,(v+z)/2,a,L)
 }
 function axis(x,z,a,L=0){
  const C=cos(a),S=sin(a)
  return {x,z,a,L,at:(u,d=0)=>[x+C*u+S*d,z-S*u+C*d]}
 }
 function section(ctx,p,t,base,H,fn,skip=-1){
  for(let i=0;i<p.length/2;i++){
   const f=edge(p,i)
   if(i!==skip)ctx.lineWall(...f.at(-f.L/2),...f.at(f.L/2),.063,H)
   fn(f,i)
  }
  ctx.job(p[0],p[1],m=>{
   m.at()
   const point=(v,i)=>[v[i],H,v[i+1]]
   if(t.length)for(let i=0;i<t.length;i+=6)m.tri(point(t,i),point(t,i+2),point(t,i+4),snow,3)
   else for(let j=2;j<p.length-2;j+=2)m.tri(point(p,0),point(p,j),point(p,j+2),snow,3)
  },false,0,base)
 }
 function face(ctx,f,base,fn,detail=false,x=0,z=0){
  ctx.job(...f.at(x,z),fn,detail,f.a,base)
 }
 function latch(ctx,f,u=0,d=.14,bright=true){
  ctx.spot(...f.at(u,d+.38),'locked',undefined,f.a)
  if(bright){
   const [x,z]=f.at(u,d+1.12)
   ctx.light(x,2.71,z,4.87,0xffcb85)
  }
 }
 function pane(m,x,y,z,w,h,k,t=0,U=1,V=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k,t,U,V)
 }
 function wall(m,w,h,c,t=6){
  pane(m,0,-1.62,0,w+.006,h+1.62,c,t,w/4.5,h/4.5)
  pane(m,0,-1.7,.009,w,.57+1.7,grit,21,w/1.82,.74)
  m.box(0,h-.107,0,w+.075,.185,.338,slate,10)
  m.box(0,h+.016,.046,w+.105,.074,.391,snow,3)
 }
 function band(m,x,y,z,w,h,k,depth=.115){
  // Raised strip, painted face and shaded returns.
  const lo=x-w/2,hi=x+w/2,d=z+depth
  pane(m,x,y,d,w,h,k)
  m.flat(x,y+h,z+depth*.5,w,depth,tint(k,1.08))
  m.flat(x,y,z+depth*.5,w,depth,tint(k,.54))
  for(const u of [lo,hi])m.quad([u,y,z],[u,y,d],[u,y+h,d],[u,y+h,z],tint(k,.72))
 }
 function windowBay(m,x,y,z,w,h,trim=ivory,style=16,sill=true){
  pane(m,x,y,z,w,h,0x423e3e)
  pane(m,x,y+.04,z+.014,w-.082,h-.089,trim)
  pane(m,x,y+.12,z+.026,w-.222,h-.237,0xbec6cb,style)
  pane(m,x,y+.08,z+.041,.055,h-.168,trim)
  if(w>1.09)pane(m,x,y+.7*h,z+.046,w-.12,.045,trim)
  if(sill)band(m,x,y-.051,z-.01,w+.137,.081,trim,.177)
 }
 function fan(m,x,y,z,r,h,c,t=0){
  const pos=i=>[x+r*cos(PI*i/16),y+h*sin(PI*i/16),z]
  for(let i=0;i<16;i++)m.tri(pos(i),pos(i+1),[x,y,z],c,t)
 }
 function arch(m,x,y,z,r,h,w,c){
  const pos=(i,b)=>[x+(r+b)*cos(PI*i/16),y+(h+b)*sin(PI*i/16),z]
  for(let i=0;i<16;i++)m.quad(pos(i,0),pos(i,w),pos(i+1,w),pos(i+1,0),c)
 }
 function disc(m,x,y,z,r,k,n=24){
  const at=i=>[x+r*cos(tau*i/n),y+r*sin(tau*i/n),z]
  for(let j=0;j<n;j++)m.tri([x,y,z],at(j),at(j+1),k,k===0xe45121?-1:0)
 }
 function glassDoor(m,x,y,z,w,h,c,handle=brass){
  pane(m,x,y,z,w,h,iron)
  for(const s of [-1,1]){
   const u=x+s*w*.25
   pane(m,u,y+.027,z+.02,w*.5-.025,h-.045,c)
   pane(m,u,y+.179,z+.039,w*.5-.169,h-.261,0x718992,17)
   pane(m,u,y+.91,z+.054,w*.5-.061,.084,c)
   for(let v of [.848,1.39])m.box(x+s*.123,y+v,z+.098,.048,.045,.095,handle)
   m.box(x+s*.123,y+1.11,z+.161,.04,.592,.04,handle)
  }
 }
 function hip(m,x,z,y,w,d,h,k){
  for(const s of [-1,1]){
   const r=.5*d*s
   m.quad([x-w/2,y,z+r],[x+w/2,y,z+r],[x+w/2-d*.349,y+h,z],[x-w/2+d*.349,y+h,z],s<0?tint(k,.7):k,25,w*.36,d*.18)
   m.tri([x+w*.5*s,y,z+r],[x+w*.5*s,y,z-r],[x+(w*.5-d*.349)*s,y+h,z],tint(k,.85),25)
  }
  m.box(x,y+h,z,w-d*.691,.084,.144,snow,3)
 }
 // Old station, today the business centre. The portico is traversable,
 // so only the nine shafts, flank walls and the set-back rear wall collide.
 function business(ctx,p,t){
  const H=12.52,f=edge(p,11),base=relief.grade(f.x,f.z),W=9.418,depth=3.155
  section(ctx,p,t,base,H,(e,i)=>{
   if(i===11)return
   const L=e.L
   face(ctx,e,base,m=>{
    wall(m,L,H,0xe2ded0)
    if(i===9){
     // Curved stairwell glazing on the corner next to the glass link.
     pane(m,0,-1,.026,L,4.19,0x8d6252,7,L/2,2)
     fan(m,.41,10.75,.034,1.672,1.793,0x586673)
     pane(m,.41,3.124,.043,3.34,7.63,0x94acb7,17,3,2)
     for(let q=-2;q<=2;q++)band(m,.41+q*.789,3,.046,.078,7.77,ivory)
     for(let j=0;j<4;j++)pane(m,.41,3.35+j*2.35,.17,3.37,.065,ivory)
     for(let s of [-1,1])band(m,.41+s*1.83,3,0,.286,7.77,ivory,.24)
     arch(m,.41,10.75,.243,1.67,1.793,.29,ivory)
     glassDoor(m,.41,.098,.064,1.93,2.284,steel)
     m.box(.41,2.681,.64,4.841,.485,1.327,wine)
     m.label(.41,2.681,1.313,4.721,.432,'КРУАССАН','#f9e4b7','#5c332a',0,'shop')
     return
    }
    const bays=floor(L/2.39)
    for(let b=0;b<bays;b++)for(let j=0;j<4;j++)windowBay(m,((b+.5)/bays-.5)*L,.931+j*2.539,.025,1.174,1.513,pale,j%2?30:16,false)
   })
  },11)
  for(const s of [-1,1]){
   ctx.lineWall(...f.at(s*f.L*.5),...f.at(s*W),.063,H)
   ctx.lineWall(...f.at(s*W),...f.at(s*W,-depth),.063,H)
   const cx=s*(W+f.L*.5)*.5,w=f.L*.5-W
   face(ctx,f,base,m=>{
    wall(m,w,H,0xf5ebd7,0)
    pane(m,0,2.386,.014,w,.085,0xbbaf96)
    band(m,0,11.876,0,w,.253,ivory,.258)
    const start=s<0?.42:-1.27
    for(let i=0;i<8;i++){
     const x=start+(i-3.5)*2.144
     if((s>0&&i===6)||(s<0&&i===4))glassDoor(m,x,sillGrade(m,x,.08,1.385,base)+.048,.08,1.385,2.107,0xe5dcbe)
     else{
      const sill=max(.4,sillGrade(m,x,.037,1.192,base)+.18)
      windowBay(m,x,sill,.037,1.192,2.22-sill,ivory,29)
     }
     for(let j=0;j<3;j++)windowBay(m,x,2.843+2.557*j,.047,1.224,1.677,ivory,(i+j*3)%3?30:16)
     windowBay(m,x,10.686,.055,.953,.434,ivory,16,false)
    }
    for(let j=0;j<6;j++){
     const x=(j-2.5)*2.972
     m.box(x,13.199,-1.531,1.076,.19,1.012,0x504d47,10)
     pane(m,x,13.201,-1.013,1.009,.143,pale)
    }
    hip(m,0,-4.21,H+.049,w,8.48,1.857,0x686363)
    if(s>0)for(let i=0;i<2;i++)m.label(-4.84+i*6.66,2.479,.164,2.423,.371,i?'САЛОН':'ОПТИКА','#ad2021','#e6decf',0,'glass')
   },false,cx)
  }
  // The cut-out follows the affine basis of the measured façade.
  ctx.lineWall(...f.at(-W,-depth),...f.at(W,-depth),.08,H)
  const pitch=(W-.317)/4
  for(let i=-4;i<=4;i++)ctx.wall(...f.at(i*pitch,-.327),.684,.871,11.53)
  face(ctx,f,base,m=>{
   const granite=0xd3c5ac
   m.flat(0,10.804,-1.364,W*2,3.711,0x70695e,21,3.1)
   m.box(0,11.65,-1.41,2*W+.242,1.712,3.77,granite,11,6)
   m.box(0,12.549,-1.08,2*W+.456,.168,3.45,pale)
   m.box(0,12.803,-1.073,7.22,.412,.402,oat)
   m.box(0,13.036,-1.074,7.429,.088,.483,snow,3)
   pane(m,0,-1,-depth,2*W,12.316,0x9d8d79,21,6,4)
   for(const s of [-1,1])m.box(s*W,5.217,-1.562,.206,11.513,3.227,grit,21)
   for(let i=-4;i<=4;i++){
    const u=i*pitch
    m.box(u,5.187,-.366,.652,11.256,1.09,granite,11,5.637)
    m.box(u,.239,-.336,.695,.734,1.152,0x827464,21)
    if(i===4)break
    const v=u+pitch*.5
    pane(m,v,3.706,.09-depth,1.606,6.631,0x3f433d)
    pane(m,v,3.799,.11-depth,1.456,6.402,0x98afb8,17,1,3)
    for(let j=0;j<4;j++)pane(m,v,4.537+1.435*j,.148-depth,1.47,.07,0x928978)
    glassDoor(m,v,.015,.085-depth,1.543,2.436,0x443832)
    m.box(v,10.753,-1.384,.722,.167,.722,brass)
    m.box(v,10.632,-1.384,.643,.088,.603,i===2?warm:0xd9d3ba,i===2?-1:0)
   }
   m.label(0,3.152,.107-depth,15.791,.713,'КАЛИНИНГРАДСКИЙ ДЕЛОВОЙ ЦЕНТР','#392c23','#b4a58c',0,'glass')
   // The pale parapet spans the whole granite lintel.
   band(m,0,11.904,.482,2*W+.183,.689,ivory,.108)
   disc(m,0,13.025,.552,.569,pale,20);disc(m,0,13.025,.568,.387,0x796a4c,20)
   for(let i=-3;i<=3;i++)m.beam([i*.048,12.789,.58],[i*.075,13.21,.58],.031,brass)
  })
  latch(ctx,f,-pitch*.5,-depth+.14)
  for(const s of [-1,1]){
   const [x,z]=f.at(5.1*s,-1.332)
   ctx.light(x,3.372,z,5.09,0xffcf91)
  }
 }

 // North-side ticket hall. The one-storey frontage is distinct from the
 // old façade on the square, and sits on the slope beyond the arcade.
 function railway(ctx,p,t){
  const front=edge(p,2),base=relief.grade(front.x,front.z)
  // White winter decal across the glass. Leave the mullions and
  // the door leaves clear on both sides of the entrance.
  function winter(m,x){
   const white=0xe7ede9,glass=0x51616a
   const pt=(u,v)=>[x+u,v,.086]
   const mark=(u,v,w,h,c=white)=>pane(m,x+u,v,.086,w,h,c)
   const line=(u,v,a,b,h)=>{
    m.quad(pt(u,v),pt(a,b),pt(a,b+h),pt(u,v+h),white)
   }
   for(let j=0;j<20;j++){
    const u=j*.18-1.8
    line(u,.92+.06*sin(j*.91),u+.18,.92+.06*sin((j+1)*.91),.046)
   }
   for(const [u,h] of [[-.37,.7],[.18,1.31],[.67,.88],[1.29,1.59],[1.64,.74]]){
    mark(u,1.002,.054,h*.28)
    for(let i=0;i<4;i++){
     const y=1.09+h*i*.22,w=h*(.26-.052*i)
     m.tri(pt(u-w,y),pt(u+w,y),pt(u,y+.36*h),white)
    }
   }
   mark(-1.16,1.26,1.32,.126)
   mark(-1.29,1.38,.938,.365)
   mark(-.735,1.386,.377,.692)
   mark(-.715,2.079,.535,.059)
   mark(-1.63,1.73,.124,.345)
   mark(-1.63,2.027,.215,.067)
   mark(-1.058,1.715,.167,.147)
   m.tri(pt(-1.851,1.26),pt(-1.67,1.26),pt(-1.67,1.46),white)
   pane(m,x-.732,1.817,.089,.215,.194,glass)
   for(const [u,r] of [[-1.595,.104],[-1.28,.151],[-.763,.184]]){
    disc(m,x+u,1.216,.091,r,white,12)
    disc(m,x+u,1.216,.093,r*.61,glass,10)
    disc(m,x+u,1.216,.095,.033,white,6)
   }
   line(-1.59,1.199,-.766,1.199,.035)
   for(const [u,v,r] of [[-1.49,2.211,.107],[-1.28,2.387,.161],[-.96,2.533,.202],[-.574,2.531,.236],[-.26,2.64,.184],[.084,2.852,.177],[.36,2.899,.102]]){
    disc(m,x+u,v,.086,r,white,10)
   }
  }
  section(ctx,p,t,base,4.14,(f,i)=>{
   face(ctx,f,base,m=>{
    const W=f.L,n=i%2?1:6,step=W/n
    wall(m,W,4.14,0xd4d3ce)
    pane(m,0,-1,.026,W,1.708,0x73787a,10,W/3,.5)
    pane(m,0,.686,.043,W,.083,0xc53328)
    for(let j=0;j<n;j++){
     const x=(j-(n-1)/2)*step
     pane(m,x,.283,.041,step-.155,2.981,steel)
     for(let k=-2;k<=2;k++)pane(m,x+k*(step-.31)/5,.793,.068,(step-.69)/5,2.384,0x69838c,17)
     pane(m,x,2.626,.09,step-.214,.068,0x42474a)
     if(i===2&&j===4)winter(m,x)
     if(i===2&&j===1)for(let k=-1;k<=1;k++){
      const u=x+k*(step-.31)/5
      pane(m,u,1.14,.085,.59,1.258,0xe9e9dc)
      pane(m,u,2.222,.088,.532,.129,0xa43d35)
      for(let r=0;r<12;r++)pane(m,u,1.24+.079*r,.088,.47,.022,r%4?0x66717b:0x343e45)
     }
     band(m,x-step*.5+.121,-.931,0,.251,4.32,pale,.178)
     if(i===2&&(j===2||j===3)){
      // Two pairs under the station board, another in the next bay.
      for(const gap of j===2?[-.963,.963]:[0]){
       const u=x+gap,sill=sillGrade(m,u,.12,1.573,base)+.11
       pane(m,u,sill-.23,.104,1.573,2.861-sill,steel)
       for(const s of [-1,1]){
        pane(m,u+s*.39,sill,.12,.701,2.491-sill,0x738590,17)
        disc(m,u+s*.39,1.463,.146,.085,0xe9ca4b,10)
        pane(m,u+s*.081,.871,.158,.039,.443,0x899093)
       }
      }
     }
    }
    band(m,W*.5-.087,-.942,0,.176,4.41,pale,.169)
    if(i===2){
     const x=-step/2
     m.box(x,3.686,.099,step+.16,.803,.303,steel)
     m.label(x+1.06,3.853,.265,1.901,.314,'Северный вокзал','#ebebdf','#27303c',0,'glass')
     m.label(x+1.06,3.552,.267,1.871,.293,'Severny station','#c9ccd3','#27303c',0,'glass')
     pane(m,x,3.227,.265,step+.094,.124,0xd43323)
     m.label(x-2.73,3.637,.102,1.27,.665,'РЖД','#c8271f','#d4d3ce',0,'glass')
     for(let j=0;j<=6;j++){
      const u=(j-3)*step+.11
      pane(m,u,.685,.186,.259,.087,0xc53328)
      pane(m,u,3.291,.186,.272,.052,0xb63b2e)
     }
    }
   })
  })
  latch(ctx,front,-front.L/12)
  // Concentric squares and the darker border run parallel to the façade.
  ctx.projected(...front.at(0,2.43),m=>{
   m.flat(0,.042,0,front.L,4.86,0xbcbcc0,291,front.L/1.26,3.86)
   m.flat(0,.05,2.27,front.L,.37,0x895f52)
   for(let j=-2;j<=2;j++){
    const u=j*4.74
    for(let k=0;k<4;k++){
     const size=2.76-.55*k
     m.flat(u,.051+.006*k,0,size,size,k%2?0xc6ad8d:0x906253)
    }
   }
  },false,front.a)
  // Freestanding wing lamps along the edge of the paving.
  for(const u of [-9,-3,3,9]){
   const [X,Z]=front.at(u,4.37)
   // As with the rail masts, keep new furniture out of the seeded
   // courtyard survey. Register the real post before the collision index.
   const fit=()=>ctx.wall(X,Z,.22,.22,3.94)
   if(ctx.afterPlanting)ctx.afterPlanting.push(fit)
   else fit()
   ctx.job(X,Z,m=>{
    m.cone(0,-.045,0,.105,.087,3.89,0xb8bec3,8)
    m.box(0,4.032,0,.058,.33,.06,steel)
    for(const s of [-1,1]){
     const wing=(x,y,z)=>[x*s,y,z]
     for(const [a,b,y,h] of [[0,.21,4.17,4.39],[.21,.47,4.39,4.54],[.47,.74,4.54,4.58]]){
      const shape=[wing(a,y,-.149),wing(b,h,-.149),wing(b,h,.149),wing(a,y,.149)]
      m.quad(...shape,steel)
      m.quad(...shape.map(([x,v,z])=>[x,v-.014,z]),0xffe6ae,-1)
     }
    }
   },false,front.a)
  }
  for(const u of [-9.472,6.237,9.472]){
   ctx.lineWall(...front.at(u-1.534,.54),...front.at(u+1.534,.54),.487,.884)
   face(ctx,front,relief.grade(...front.at(u)),m=>{
    for(const j of [-1,1]){
     m.beam([1.176*j,.429,.354],[1.176*j,-.102,.743],.073,steel,10)
     m.beam([1.176*j,.457,.674],[1.176*j,-.121,.312],.073,steel,10)
     m.beam([1.176*j,.397,.38],[1.176*j,.948,.26],.069,steel,10)
    }
    for(let n=0;n<6;n++)m.box(0,.468+n*.085,.398-n*.021,3.11,.062,.063,0x8c979d,10)
    for(let n=0;n<4;n++)m.box(0,.446,.411+n*.093,3.11,.058,.081,0x959da3,10)
   },true,u)
  }
 }
 function link(ctx,p,t){
  // Raised glass link over a pedestrian cut-through to the ticket hall.
  const e=edge(p,3),h=relief.grade(e.x,e.z)
  for(const i of [0,2]){
   const f=edge(p,i)
   ctx.lineWall(...f.at(f.L/2),...f.at(-f.L/2),.089,9)
   face(ctx,f,h,m=>wall(m,f.L,9.186,0x9e7b5d))
  }
  for(const i of [1,3]){
   const f=edge(p,i)
   face(ctx,f,h,m=>{
    const w=f.L
    m.box(0,3.891,-.24,w+.13,.466,.57,0x9f7753,10)
    m.box(0,9.173,-.226,w+.094,.19,.66,grit,21)
    m.box(0,9.306,-.201,w+.13,.093,.713,snow,3)
    const n=7
    for(let r=0;r<n;r++){
     const x=((r+.5)/n-.5)*w
     pane(m,x,4.055,.019,w/n+.02,5.057,0x699fba,27,1,2)
     band(m,x-w/(n*2),3.893,0,.036,5.26,0x647469,.098)
    }
    for(let j=0;j<4;j++)band(m,0,4.216+j*1.531,0,w,.059,0x718275,.074)
    if(i===3){
     m.flat(0,3.673,-2.253,w,4.513,0x4c4943,10)
     m.flat(0,9.365,-2.268,w,4.638,snow,3)
     for(let j=-2;j<=2;j++)m.box(j*1.826,3.609,-2.272,.128,.26,4.688,steel)
     m.box(0,3.223,-1.994,3.82,.794,.208,steel)
     for(const a of [0,PI])m.label(0,3.223,-1.994+cos(a)*.117,3.741,.729,a?'ПЛОЩАДЬ  ПОБЕДЫ':'↑  К  ПОЕЗДАМ','#ece0cb','#313940',a,'glass')
     for(let j of [-1,1])m.beam([j*1.585,3.22,-1.994],[j*1.585,3.676,-1.994],.044,iron)
    }
   })
  }
  ctx.light(e.x,3.282,e.z,4.12,0xffdb9c)
 }
 function clockFace(m){
  // This face starts at the outer edge of the belfry.
  const cream=0xe1cc9a
  pane(m,0,14.038,.029,4.573,4.443,cream,6)
  fan(m,0,18.375,.036,2.31,1.77,cream)
  arch(m,0,18.375,.081,2.175,1.643,.173,0x76513a)
  for(let i=-1;i<=1;i++){
   const x=i*1.074
   fan(m,x,16.297,.083,.392,.495,0x344442)
   pane(m,x,13.265,.088,.784,3.049,0x73a499,17)
   for(let j=0;j<2;j++)pane(m,x,14.714+j*1.32,.102,.794,.057,0x516961)
  }
  const y=18.41
  for(const [d,r,k] of [[.084,1.11,0x705543],[.099,1.017,brass],[.11,.946,0xb32819],[.12,.829,0xe45121]])disc(m,0,y,d,r,k,36)
  const point=(a,r,d)=>[sin(a)*r,y+cos(a)*r,d]
  for(let i=0;i<12;i++){
   const a=PI*i/6
   m.beam(point(a,i%3?.718:.593,.141),point(a,.859,.141),.056,0xffdf8b,-1)
  }
  // 06:13 on the four dials.
  for(const [a,r] of [[tau*13/60,.798],[PI+tau*13/720,.579]])m.beam(point(a,-.148,.18),point(a,r,.18),.061,0xffe6a1,-1)
  disc(m,0,y,.225,.113,gold,9)
 }
 function passage(ctx,p,t){
  const e=edge(p,2),base=relief.grade(e.x,e.z),L=edge(p,1).L
  section(ctx,p,t,base,13.97,(f,i)=>{
   const w=f.L
   face(ctx,f,base,m=>{
    wall(m,w,13.97,0xe2c69a,11)
    if(i===2)return
    const n=i?14:3,pitch=w/n
    for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*pitch
     const sill=max(.444,sillGrade(m,x,.023,pitch-.126,base)+.122)
     pane(m,x,sill,.023,pitch-.126,3.409-sill,0x758588,17)
     for(let r=0;r<4;r++)windowBay(m,x,4.163+2.274*r,.048,pitch*.54,1.716,0xc3ac84,r===2?16:30,r<3)
     if(i===1){
      band(m,x-pitch*.5,3.218,0,.132,10.437,0xb29876,.161)
      if(j%3===0)glassDoor(m,x,sillGrade(m,x,.148,1.583,base)+.046,.148,1.583,2.46,0x5c5140)
     }
    }
    for(const [y,h,k] of [[3.396,.264,0x735132],[3.745,.165,ivory],[13.112,.329,0x756049],[13.444,.244,0x977257]]){
     band(m,0,y,0,w,h,k,.383)
    }
    if(i===1){
     let names=['ОБУВЬ','ЯНТАРЬ','ПАССАЖ','КАФЕ']
     for(let j=0;j<4;j++)m.label((j-1.5)*w/4,3.118,.288,5.717,.54,names[j],'#ffdd9c','#4f3830',0,'shop')
     m.box(0,3.644,.835,w+.164,.163,1.823,0xb98d5d,10)
     m.box(0,3.773,.804,w+.176,.101,1.871,snow,3)
    }
   })
  })
  const tower=axis(...e.at(.07,-2.19),e.a),d=2.345
  face(ctx,edge(p,1),base,m=>hip(m,0,-e.L/2,14.04,L,e.L*1.071,1.84,0x783c2d))
  face(ctx,e,base,m=>{
   for(let i=0;i<11;i++){
    const x=-3.267,z=-5.447-i*2.88
    m.box(x,14.434,z,1.095,1.277,1.265,0xbfa284,6)
    m.box(x,15.148,z,1.32,.141,1.545,0x7d4532,25)
    m.box(x-.559,14.534,z,.037,.747,.708,0x566774,17)
    // Curved brow of the mansard window, seen from the square.
    const point=(k,r)=>[x-.64,14.878+r*sin(k*PI/6),z+r*cos(k*PI/6)]
    for(let k=0;k<6;k++){
     m.tri([x-.64,14.878,z],point(k,.376),point(k+1,.376),0x526676)
     m.quad(point(k,.376),point(k,.546),point(k+1,.546),point(k+1,.376),0xd6c6a9)
    }
   }
   for(let i=-1;i<=1;i++){
    pane(m,i*1.33,.396,.242,1.298,12.827,0x80b5c3,27,1,5)
    band(m,(i-.5)*1.329,.078,.194,.065,13.23,0xa7834f,.104)
   }
   for(let j=0;j<6;j++)band(m,0,.486+2.417*j,.236,4.012,.063,0x886e4c,.118)
   glassDoor(m,0,.143,.378,2.48,2.371,0x8c7449)
   for(const s of [-1,1])band(m,s*2.182,-.132,.086,.37,13.304,0xdfc9a1,.463)
   m.box(0,3.035,.467,4.73,.747,.77,0x604235)
   m.label(0,3.034,.885,4.545,.659,'ПАССАЖ','#ebb963','#452e2c',0,'shop')
   m.box(0,2.733,.939,5.147,.124,1.926,0xe7982a,10)
   m.box(0,2.83,.947,5.192,.076,1.981,snow,3)
  })
  for(let j=0;j<4;j++){
   const a=tower.a+j*PI*.5,f=axis(tower.x,tower.z,a)
   face(ctx,f,base,clockFace,false,0,d)
  }
  face(ctx,tower,base,m=>{
   m.box(0,16.04,0,4.684,4.86,4.684,0xcdb78b,6)
   m.box(0,18.542,0,4.643,.357,4.643,0x674936)
   const top=[0,24.036,0],point=(i,j)=>[(i?1:-1)*2.376,18.621,(j?1:-1)*2.376]
   const corners=[point(0,0),point(1,0),point(1,1),point(0,1)]
   for(let i=0;i<4;i++){
    m.tri(corners[i],corners[(i+1)%4],top,tint(0x413b3f,1+i*.086),10)
    m.beam(corners[i],top,.071,0x776659,10)
   }
   m.cone(0,23.825,0,.069,.036,1.217,brass,7)
   m.cone(0,24.12,0,.139,.154,.207,gold,7)
   m.beam([-.66,24.646,0],[.66,24.646,0],.083,brass)
  })
  latch(ctx,e,0,.48)
 }

 // Chapel of Peter and Fevronia. The paired drums share a base, while
 // their onion profiles and crosses separate above the window arcade.
 function chapel(ctx,p,t){
  const front=edge(p,3),H=9.9,base=relief.grade(front.x,front.z)
  const center=axis(...front.at(0,-4.137),front.a)
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L,side=i%2===0
   face(ctx,f,base,m=>{
    pane(m,0,-1.035,0,w,H+1.052,0xf5eddb)
    pane(m,0,-1.212,.017,w,2.088,grit,21,w/1.94,.77)
    for(let k=0;k<8;k++)pane(m,0,1.19+k*1.025,.023,w,.031,0x90867b)
    const ht=8.09,r=w*(side?.369:.334)
    fan(m,0,ht,.066,r,r,0x435462)
    pane(m,0,.718,.061,r*2,ht-.68,0x928e85,17,2,3)
    for(let j=-4;j<=4;j++){
     const x=r*j/4.5,h=ht+Math.sqrt(r*r-x*x)
     pane(m,x,.837,.086,.041,h-.862,0xa18b69)
    }
    for(let y=1.11;y<ht+r-.024;y+=1.07)pane(m,0,y,.094,y>ht?2*Math.sqrt(r*r-(y-ht)**2):2*r,.047,0x968369)
    for(const [d,dr,th,k] of [[.135,0,.178,oat],[.24,.177,.227,ivory],[.365,.401,.097,0xc3b89e],[.391,.49,.331,ivory]]){
     arch(m,0,ht,d,r+dr,r+dr,th,k)
     for(const s of [-1,1])band(m,s*(r+dr+th*.5),.737,0,th,ht-.712,k,d)
    }
    for(let j=0;j<20;j++){
     const pt=(i,d)=>[(r+.82)*cos(i*PI/20),ht+(r+.82)*sin(i*PI/20),d]
     m.quad(pt(j,-1.24),pt(j,.394),pt(j+1,.394),pt(j+1,-1.24),snow,3)
    }
    if(side){
     for(const s of [-1,1]){
      band(m,s*1.297,.778,.131,.929,5.811,ivory,.388)
      for(let j=0;j<12;j++){
       const pt=(v,k)=>[s*(.386+k+(1-v*v)*.929),6.561+v*3.165,.519]
       const k=j/12,l=k+1/12
       m.quad(pt(k,-.48),pt(k,.48),pt(l,.48),pt(l,-.48),ivory)
      }
     }
    }
    for(const s of [-1,1]){
     const x=s*(w/2-.549)
     band(m,x,2.967,0,1.081,.162,brass,.473)
     band(m,x,3.126,0,1.115,.103,ivory,.528)
     for(let q=0;q<5;q++)pane(m,x-.419+.213*q,7.877,.402,.072,.296,0xa99c7e)
    }
    glassDoor(m,0,.668,.143,1.628,2.176,0xd1a96b,gold)
    fan(m,0,2.873,.164,.811,.811,0x483e30)
    arch(m,0,2.873,.583,.861,.861,.238,ivory)
    arch(m,0,2.873,.591,1.105,1.105,.075,brass)
    for(const s of [-1,1]){
     m.cone(s*.98,.587,.348,.151,.117,2.279,ivory,9)
     m.cone(s*.98,2.667,.348,.127,.195,.213,brass,9)
    }
    for(let j=0;j<14;j++){
     const rim=(k,d)=>[1.164*cos(k*PI/14),2.873+1.164*sin(k*PI/14),d]
     m.quad(rim(j,0),rim(j,.58),rim(j+1,.58),rim(j+1,0),0xa8834b)
    }
    m.box(0,2.828,.366,1.683,.079,.394,brass)
    if(i===3){pane(m,0,2.795,.544,.818,.046,warm,-1);m.glow(0,2.738,.597,.704,0xf7cd80)}
    const rise=.6515-sillGrade(m,0,1.682,3.513,base)
    const steps=max(2,Math.ceil(rise/.163))
    for(let j=0;j<steps;j++){
      const d=1.07+.612*j/(steps-1)
      stoneStep(m,0,.6515-rise*j/steps,d/2,3.513,d,0xb6aea7,base)
    }
   })
   for(const j of [-1,1])ctx.lineWall(...f.at(.98*j,.27),...f.at(.98*j,.43),.247,2.77)
  })
  latch(ctx,front,0,.563)
  face(ctx,center,base,m=>{
   m.box(0,10.135,0,5.781,.943,7.813,ivory)
   m.box(0,10.576,0,5.853,.111,7.921,snow,3)
   for(const s of [-1,1]){
    const z=1.837*s
    for(const [y,r,R,h,k] of [
     [10.513,2.644,2.46,.651,ivory],[11.163,2.467,2.053,.617,ivory],[11.78,2.129,2.081,.141,snow],
     [11.92,1.981,1.979,3.207,ivory],[15.123,2.028,2.022,.128,0xa68836],
     [15.247,2.011,2.04,.185,gold],[15.427,2.011,2.138,.533,0xbb8726],
     [15.958,2.138,2.051,.586,0xf4bf4a],[16.541,2.051,1.744,.629,0xe9a942],
     [17.167,1.744,1.173,.62,0xf3b84e],[17.78,1.173,.511,.643,0xf9cb71],
     [18.419,.511,.154,.748,gold],[19.164,.165,.161,.215,0xb98734]
    ])m.cone(0,y,z,r,R,h,k,22)
    for(let j=0;j<13;j++){
     const a=tau*j/13,c=cos(a),b=sin(a)
     if(s*c<-.884)continue
     const pt=(x,y)=>[b*1.994+x*c,y,z+c*1.994-x*b]
     m.quad(pt(-.296,12.328),pt(.296,12.328),pt(.296,14.379),pt(-.296,14.379),0x6d7268,17)
     for(let j=0;j<8;j++){
      const arc=k=>pt(.296*cos(PI*k/8),14.379+.296*sin(PI*k/8))
      m.tri(arc(j),arc(j+1),pt(0,14.379),steel)
     }
     m.beam(pt(-.289,13.418),pt(.289,13.418),.038,brass)
    }
    m.cone(0,19.339,z,.061,.052,1.447,gold,8)
    for(let [y,w] of [[.837,.512],[1.231,.279],[.368,.284]])m.beam([-w,y+19.33,z],[w,y+19.33,z],.086,gold)
   }
  })
 }

 // Lakeland red granite, winter drain and relief of St George.
 function victoryMonument(m){
  const red=0x9e554c,marble=0x853e39,patina=0x4c4434
  const ring=(r,k,y,width,n=44)=>{
   const pt=(i,d)=>[d*sin(i*tau/n),y,d*cos(i*tau/n)]
   for(let i=0;i<n;i++)m.quad(pt(i,r),pt(i,r+width),pt(i+1,r+width),pt(i+1,r),k)
  }
  m.cone(0,-.183,0,3.789,3.818,.46,marble,36,10)
  m.cone(0,.271,0,3.85,3.773,.172,red,36,10)
  m.cone(0,.429,0,3.502,3.502,.033,0x897e70,36,3)
  ring(3.43,snow,.47,.288)
  for(const s of [-1,1])for(const t of [-1,1]){
   m.box(s*2.554,.258,t*2.554,.663,.626,.663,marble,10)
   m.box(s*2.554,.594,t*2.554,.646,.062,.646,snow,3)
  }
  for(const [w,y,h,k] of [[4,.43,1.194,red],[4.09,1.62,.222,marble],[3.92,1.839,.143,red],[3.54,1.973,2.833,red],[3.714,4.804,.195,marble],[4.123,4.996,.172,red],[4.169,5.157,.056,snow],[3.344,5.213,.732,red],[2.938,5.939,.321,marble]]){
   m.cushion(0,y+h/2,0,w,h,w,k,.027,314)
  }
  for(const [y,r,R,h,k] of [[6.251,1.44,1.41,.138,patina],[6.389,1.398,1.226,.232,patina],[6.618,1.269,1.269,.097,brass]]){
   m.cone(0,y,0,r,R,h,k,24)
  }
  for(let j=0;j<13;j++){
   const r=1.204-.017*j
   const profile=carving(m,314)
   const Y=6.707+j*1.083
   profile.loft([[Y,r-.018,r-.018,0,0],[Y+.021,r,r,0,0],[Y+1.062,r-.017,r-.017,0,0],[Y+1.082,r-.032,r-.032,0,0]],tint(red,j%3===0?1:1.04),48,1)
  }
  m.cone(0,20.742,0,1.087,1.239,.263,patina,24)
  m.box(0,21.103,0,2.71,.24,2.71,red,10)
  m.box(0,21.262,0,2.932,.091,2.932,snow,3)
  m.cone(0,21.304,0,.977,.924,.144,patina,16)
  m.cone(0,21.445,0,.752,.856,.247,patina,16)
  m.cone(0,21.692,0,.854,.582,.48,patina,16)
  m.cone(0,22.17,0,.58,.243,.376,patina,16)
  m.cone(0,22.53,0,.207,.139,.82,patina,24)
  // Double-sided bronze order with rays between the five facets.
  const {cord:C,egg:E}=carving(m,317)
  const old=0x5c4027,gilt=0xb08243,field=0x483a2d
  const H=24.073
  for(const s of [-1,1]){
    const pt=(a,r,d)=>[sin(a)*r,H+cos(a)*r,s*d]
    for(let j=0;j<5;j++){
      const a=j*tau/5
      for(let i=0;i<9;i++){
        const b=a+tau/5*(.195+.61*i/8),r=1.38-.063*abs(i-4)
        C([[...pt(b,.687,.136),.036],[...pt(b,r-.04,.126),.062],[...pt(b,r,.117),.021]],i%2?old:gilt,9,1)
      }
      for(const f of [-1,1]){
        const A=pt(a,1.76,.165),B=pt(a+f*tau/10,.816,.179),D=pt(a,.673,.369)
        m.tri(A,B,D,f===1?0x82623b:0x694729)
        m.tri(B,D,pt(a+f*tau/10,.596,.334),old)
        m.quad(A,B,pt(a+f*tau/10,.816,0),pt(a,1.76,0),old)
        C([[...A,.026],[...B,.045]],gilt,9,1)
        for(let i=1;i<=8;i++)E(...A.map((v,k)=>mix(v,B[k],i/9)),.039,.039,.037,0x956836,9)
      }
    }
    disc(m,0,H,s*.381,.752,field,64)
    for(const r of [.628,.74])C(Array.from({length:65},(_,i)=>[...pt(i*tau/64,r,.382),.023]),gilt,9,1)
    for(let j=0;j<42;j++){
      const a=j*tau/42
      C([[...pt(a-.044,.642,.397),0],[...pt(a,.685,.407),.033],[...pt(a+.071,.72,.397),0]],j%2?old:gilt)
    }
    // Crenellations, flanking towers and the clock on the central tower.
    m.cushion(0,H-.213,s*.406,1.04,.132,.066,old,.009,317)
    for(let i=-9;i<=9;i++)m.cushion(.054*i,H-.124,s*.409,.033,.071,.053,gilt,.006,317)
    for(let i=-1;i<=1;i++){
      const x=.399*i,h=H+(i?-.019:.118),r=i?.063:.097
      m.cushion(x,(H-.279+h)/2,s*.452,2*r,h-H+.279,.068,gilt,.012,317)
      m.cushion(x,h,s*.458,r*2.35,.043,.087,old,.009,317)
      m.tri([x-r,h+.02,s*.457],[x+r,h+.02,s*.457],[x,h+(i?.169:.271),s*.467],gilt)
      for(let k=-1;k<=1;k++)pane(m,x+.038*k,H-.226,s*.49,.017,.089,field)
    }
    disc(m,0,H+.019,s*.496,.062,field)
    C([[-.028,H+.04,s*.502,.007],[0,H+.019,s*.502,.008],[.013,H+.061,s*.502,.006]],gilt,7,1)
    E(0,H+.388,s*.464,.027,.027,.016,gilt,12)
    m.label(0,H+.479,s*.414,.52,.123,'СССР','#d1aa6d','#473626',s===1?0:PI,'glass')
    m.label(0,H-.419,s*.414,.699,.143,'ПОБЕДА','#d1aa6d','#473626',s===1?0:PI,'glass')
  }
 }
 function bronze(m){
  // Rounded bronze relief on the granite face. The horse, rider and
  // wind-blown cloak stand at different depths above the ground.
  const {egg:E,cord:C}=carving(m,317)
  const dark=0x392f21,metal=0xa98b58,gilt=0xc19d63,old=0x6a5638
  m.cushion(0,3.354,.069,3.294,2.531,.162,0x423e34,.038,10)
  pane(m,0,2.177,.157,3.084,2.349,0x393833,10)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const r=.021-i*.011
      C([[s*(1.566-i*.069),2.147,.18,r],[s*(1.566-i*.069),4.561,.18,r]],metal,10,1)
      const h=3.354+s*(1.188-i*.061)
      C([[-1.565,h,.18,r],[1.565,h,.18,r]],metal,10,1)
    }
    for(const j of [2.26,4.466])E(s*1.418,j,.185,.049,.049,.024,gilt)
    m.label(s*1.187,3.408,.17,.515,.222,s===1?'1945':'1941','#b09867','#353531',0,'glass')
    for(let j=0;j<10;j++){
      const h=.11*cos(j*.37),x=.788+.054*j
      C([[s*x,3.77+h,.193,.008],[s*(x+.094),3.803+h,.2,.042],[s*(x+.222),3.836+h,.192,.001]],j%2?old:metal)
    }
    C([[s*1.41,2.39,.19,.015],[s*1.142,2.432,.207,.021],[s*.86,2.648,.19,.003]],old)
  }
  E(-.145,2.984,.21,.492,.164,.111,metal,24)
  E(-.472,2.978,.237,.202,.187,.117,metal,20)
  E(.198,3.027,.239,.181,.208,.11,metal,18)
  C([[.168,2.979,.23,.139],[.292,3.212,.23,.124],[.418,3.365,.245,.097],[.55,3.39,.23,.07],[.704,3.264,.232,.054]],metal,14,4)
  E(.702,3.26,.235,.061,.063,.071,gilt)
  E(.558,3.389,.311,.019,.016,.009,dark,10)
  E(.564,3.394,.32,.005,.005,.003,gilt,8)
  E(.729,3.269,.299,.012,.008,.006,dark,10)
  C([[.683,3.285,.291,.007],[.645,3.253,.287,.009],[.614,3.269,.281,.006]],old)
  C([[.481,3.434,.282,.008],[.528,3.337,.319,.011],[.616,3.298,.287,.009],[.693,3.328,.271,.006]],old)
  for(const z of [.371,.382])C([[.644,3.292,.292,.007],[.487,3.248,z,.008],[.291,3.277,z,.006],[.112,3.274,z,.002]],old,8,4)
  for(const s of [-1,1])C([[.479,3.413,.218+s*.062,.03],[.485+.05*s,3.536,.212+s*.048,.002]],metal)
  for(let i=0;i<7;i++){
    const x=.148+.046*i,h=3.215+.039*i
    C([[x+.08,h-.044,.243,.012],[x,h,.238,.027],[x-.141,h-.039,.221,.001]],old)
    C([[-.546,3.035,.199,.014],[-.784,3.086+i*.014,.201,.021],[-1.03,2.94+i*.025,.213,.015],[-1.2,3.032+i*.016,.213,.002]],i%2?metal:old)
  }
  for(const [x,y,u,h,b,d,f] of [[-.433,2.94,-.748,2.748,-1.036,2.8,.217],[-.374,2.969,-.272,2.68,-.102,2.586,.288],
    [.159,3.003,.518,2.944,.728,2.732,.186],[.212,3.009,.524,3.087,.851,2.99,.284]]){
    C([[x,y,f,.081],[u,h,f,.045],[b,d,f,.026],[b+.038,d-.057,f,.032]],f<.23?old:metal,10,3)
    E(b+.034,d-.056,f,.041,.028,.034,old,10)
  }
  for(let j=0;j<6;j++){
    const h=3.54-j*.054+.016*sin(j*2.7)
    C([[-.156,3.464,.23,.029],[-.48,h,.237,.065],[-.697,h+.049,.217,.059],[-.818,h-.003,.208,.036],[-.913+.042*sin(j),h-.059,.204,.002]],j%2?old:metal,12,4)
  }
  C([[-.081,3.143,.291,.097],[-.164,3.381,.273,.127],[-.166,3.53,.278,.061]],gilt,16,3)
  E(-.167,3.632,.276,.096,.119,.074,metal)
  E(-.175,3.697,.273,.119,.078,.096,old)
  E(-.08,3.62,.293,.029,.019,.016,gilt)
  E(-.092,3.646,.318,.012,.005,.006,dark,10)
  C([[-.113,3.653,.327,.005],[-.095,3.656,.326,.007],[-.076,3.651,.312,.003]],gilt)
  C([[-.115,3.598,.329,.004],[-.08,3.594,.309,.003]],old)
  C([[-.197,3.732,.271,.039],[-.16,3.759,.284,.031],[-.148,3.806,.287,0]],metal,12,3)
  C([[-.256,3.675,.328,.014],[-.178,3.683,.367,.013],[-.044,3.677,.309,.01]],gilt)
  C([[-.216,3.69,.351,.012],[-.196,3.605,.35,.024],[-.202,3.542,.328,.009]],old)
  E(-.178,3.458,.33,.083,.061,.041,old,16)
  for(let i=0;i<5;i++){
    const b=3.172+.043*i
    C([[-.193,b,.318,.008],[-.105,b-.007,.399,.013],[.003,b+.017,.33,.007]],old)
  }
  C([[-.19,3.143,.363,.016],[-.02,3.133,.382,.018],[.026,3.201,.346,.007]],old)
  C([[.06,2.945,.374,.065],[-.033,2.794,.373,.038],[.051,2.775,.373,.03]],old,12,3)
  E(-.61,3.746,.357,.042,.04,.034,gilt)
  C([[-.173,3.429,.297,.068],[.075,3.25,.354,.042],[.36,3.343,.318,.029]],metal,12)
  C([[-.149,3.145,.319,.074],[.06,2.985,.368,.067],[-.033,2.794,.37,.036],[.046,2.778,.367,.032]],gilt,12)
  C([[-.27,3.456,.274,.051],[-.465,3.547,.292,.056],[-.613,3.738,.31,.033]],metal)
  C([[-.732,3.907,.367,.018],[.402,2.502,.367,.011]],gilt,10,1)
  for(let j=0;j<3;j++){
    const pts=Array.from({length:16},(_,i)=>[-1.216+i*.163,2.32+.061*j+.042*sin(i*1.86),.196,.012])
    C(pts,metal,7)
  }
  m.cushion(0,2.38,.235,2.416,.227,.072,old,.025,317)
  m.label(0,2.38,.273,2.313,.192,'ВЕЛИКОЙ ПОБЕДЕ ПОСВЯЩАЕТСЯ','#c9a264','#45342a',0,'glass')
  E(0,4.178,.188,.16,.16,.056,old,24)
  C(Array.from({length:41},(_,j)=>[.12*sin(j*tau/40),4.178+.12*cos(j*tau/40),.267,.012]),gilt,8,1)
  for(let j=0;j<25;j++){
    const a=tau*j/25
    C([[.119*sin(a),4.178+.119*cos(a),.22,.013],[.213*sin(a),4.178+.213*cos(a),.21,.008]],metal,6,1)
  }
  for(let j=0;j<5;j++){
    const a=tau*j/5
    m.tri([.269*sin(a),4.178+.27*cos(a),.253],[.12*sin(a+.88),4.178+.12*cos(a+.88),.253],[.12*sin(a-.88),4.178+.12*cos(a-.88),.253],0xc39c62)
  }
 }
 function globeLamp(m){
  const cast=0x373431
  for(const [y,r,R,h] of [[-.09,.241,.237,.566],[.461,.242,.169,.175],[.635,.121,.071,3.535],[4.165,.157,.157,.091],[4.256,.123,.064,.781]])m.cone(0,y,0,r,R,h,cast,8)
  for(let j=0;j<5;j++){
   const x=j<4?.629*cos(j*PI/2):0,z=j<4?.629*sin(j*PI/2):0,y=j<4?4.296:4.777
   if(j<4){
    const p=(u,v)=>[u*x,v,u*z]
    for(const [a,b,c,d] of [[0,3.691,.533,3.717],[.533,3.717,1,3.921],[1,3.921,1,4.36],[0,4.18,.625,4.061],[.625,4.061,.907,3.811]])m.beam(p(a,b),p(c,d),.052,cast)
   }
   m.cone(x,y-.192,z,.098,.147,.206,cast,7)
   for(const [h,r,R,t,k] of [[0,.117,.209,.191,0xffefd7],[.19,.209,.157,.193,0xffe6c6],[.38,.157,.072,.089,0xffecd4],[.469,.076,.007,.162,cast]])m.cone(x,y+h,z,r,R,t,k,7,k===cast?0:-1)
   m.glow(x,y+.25,z,.644,0xffc88a)
  }
 }
 function fountain(ctx,x,z,r,extension=0){
  const f=axis(x,z,-.661),base=relief.grade(x,z)+(extension ? .31 : 0)
  ctx.job(x,z,m=>{
   const n=extension?14:24,ends=[]
   for(let j=0;j<=n;j++){
    const a=PI*j/n
    ends.push([extension+sin(a)*r,cos(a)*r])
   }
   for(let j=0;j<=n;j++){
    const a=PI*j/n
    ends.push([-extension-sin(a)*r,-cos(a)*r])
   }
   for(let i=0;i<ends.length;i++){
    const a=ends[i],b=ends[(i+1)%ends.length]
    if(a[0]===b[0]&&a[1]===b[1])continue
    const profile=extension?[[-.52,1,.436,.956,grit],[.436,.956,.501,1,ivory],[.501,1,.591,1,0x958477],[.592,1,.602,.855,snow],[.601,.855,.231,.855,0x585852]]:
     [[-.19,1.26,.136,1.26,slate],[.136,1.26,.159,1.12,grit],[.159,1.12,.286,1.12,0x635f5d],
      [.286,1.12,.305,1,0xbfb8ab],[.305,1,.52,1,0x837f7b],[.52,1,.615,1.042,0xaca8a1],
      [.615,1.042,.71,1.028,0xcac6bf],[.71,1.028,.727,.916,snow],[.727,.916,.656,.879,grit],[.656,.879,.224,.879,slate]]
    for(const [lo,r0,hi,r1,k] of profile){
     const pt=(p,u,y)=>[Math.sign(p[0])*extension+(p[0]-Math.sign(p[0])*extension)*u,y,p[1]*u]
     m.quad(pt(a,r0,lo),pt(b,r0,lo),pt(b,r1,hi),pt(a,r1,hi),k,k===snow?3:0)
    }
    m.tri([a[0]*.91,.236,a[1]*.91],[b[0]*.91,.236,b[1]*.91],[0,.236,0],0xb8bec1,3)
   }
   if(extension>0){
    for(let i=-3;i<=3;i++)m.cone(i*.741,.214,0,.094,.071,.093,steel,7)
   }else{
    // Dismantled for winter, only the manifolds and nozzles remain.
    for(const [R,n] of [[.58,10],[1.84,24]])for(let i=0;i<n;i++){
     const p=(j,r,y)=>[r*cos(j*tau/n),y,r*sin(j*tau/n)]
     m.quad(p(i,R-.054,.29),p(i,R+.054,.29),p(i+1,R+.054,.29),p(i+1,R-.054,.29),steel)
     const [u,,v]=p(i,R,0)
     m.cone(u,.235,v,.05,.031,.198,brass,5)
    }
    m.cone(0,.23,0,.24,.21,.194,steel,10)
   }
  },false,f.a,base)
  if(!extension){
   ctx.projected(x,z,m=>{
    const point=(i,r)=>[r*cos(tau*i/40),.046,r*sin(tau*i/40)]
    for(let i=0;i<40;i++)for(const [r,R,k] of [[3.4,3.8,oat],[3.8,5.29,i%2?0xa57462:0x986c5b],[5.29,5.46,slate]])
     m.quad(point(i,r),point(i+1,r),point(i+1,R),point(i,R),k,2)
   })
   solidCircle(ctx,f,r*1.25,.72)
   return
  }
  ctx.lineWall(...f.at(-extension),...f.at(extension),r*1.87,.918)
  for(const i of [-1,1])for(const t of [0,.67])ctx.wall(...f.at(i*extension),2*r*(1-t*.45),2*r*(.661+t*.5),.598)
 }
 // Preserve the city's planting sequence, but keep the stairs and the
 // central sight line from the fountain free of random trees and fences.
 function memorialGarden(X,Z){
  const [[x,z],[u,v]]=district.motherRussia
  const dx=X-x,dz=Z-z
  if(abs(dx)>30||abs(dz)>30)return false
  const a=Math.atan2(u-x,v-z),d=dx*sin(a)+dz*cos(a)
  return hypot(dx,dz)<7.8||d>0&&d<29&&abs(dx*cos(a)-dz*sin(a))<3.65
 }
 function motherRussia(ctx){
  const [[x,z],[u,v]]=district.motherRussia
  const a=Math.atan2(u-x,v-z),f=axis(x,z,a),length=hypot(u-x,v-z)
  const wall=(i,j,k,l,w,h)=>ctx.lineWall(...f.at(i,j),...f.at(k,l),w,h)
  const granite=0x87554a,red=0x79443a,base=relief.grade(...f.at(0,5.75))
  const n=9,rise=.147,run=.335,H=n*rise,D=2.74,F=D+n*run
  // The axis is shared by the paver inlay, flight, plinth and statue.
  ctx.projected(x,z,m=>{
   const d=length-5.6
   for(const [w,h,col] of [[6.94,.057,0xc39c8b],[4.61,.062,0xa37e6e],[.105,.068,0x645958]]){
    m.flat(0,h,d/2,w,d,col,1,1.8)
   }
   for(let j=7;j<length-6;j+=2.34)m.flat(0,.071,j,6.94,.104,0xd3c2a8,2)
  },false,a)
  ctx.stair(x,z,a,-1.89,1.89,D,F,H,n,0,base)
  ctx.stair(x,z,a,-2.62,2.62,-D,D,H,1,0,base)
  // Low octagonal bank around the landing. Only the flight breaks its kerb.
  const rim=[[2.24,F],[4.42,4.14],[6.04,1.29],[5.87,-2.46],[2.65,-5.62],[-2.65,-5.62],[-5.87,-2.46],[-6.04,1.29],[-4.42,4.14],[-2.24,F]]
  const lip=[[2.24,D],[2.62,D],[2.62,.92],[2.62,-D],[1.58,-D],[-1.58,-D],[-2.62,-D],[-2.62,.92],[-2.62,D],[-2.24,D]]
  const bank=[],foot=b=>relief.grade(...f.at(...b))-base
  for(let i=1;i<rim.length;i++){
   const l=rim[i-1],r=rim[i],h=foot(l)+.14,k=foot(r)+.14
   const A=[l[0],h,l[1]],B=[r[0],k,r[1]]
   const top=([u,v])=>[u,H-.04,v]
   bank.push([A,B,top(lip[i])],[A,top(lip[i]),top(lip[i-1])])
  }
  // Sample the very same triangles for boots, so the bank can be crossed
  // from either street and a previous position never ends up under snow.
  function bankHeight(X,Z){
   if(abs(X-x)>8||abs(Z-z)>8)return null
   const dx=(X-x)*cos(a)-(Z-z)*sin(a),dz=(X-x)*sin(a)+(Z-z)*cos(a)
   for(const [A,B,C] of bank){
    const U=B[0]-A[0],V=B[2]-A[2],I=C[0]-A[0],J=C[2]-A[2]
    const t=dx-A[0],w=dz-A[2],det=U*J-V*I
    const b=(t*J-w*I)/det,c=(w*U-t*V)/det
    if(b>=0&&c>=0&&b+c<=1)return base+A[1]+(B[1]-A[1])*b+(C[1]-A[1])*c
   }
   return null
  }
  for(const s of [-1,1]){
   wall(s*2.08,D,s*2.08,F+.15,.38,H+.22)
   wall(s*1.74,-1.68,s*1.74,1.68,.06,H+.36)
   wall(-1.74,s*1.68,1.74,s*1.68,.06,H+.36)
   wall(-.89,s*.89,.89,s*.89,.07,H+7.82)
   wall(s*.89,-.89,s*.89,.89,.07,H+7.82)
   const [X,Z]=f.at(3.48*s,4.53)
   ctx.wall(X,Z,.36,.33,1.02)
   ctx.light(X,1.16,Z,4.35,0x966d42)
  }
  ctx.job(x,z,m=>{
   for(let i=0;i<bank.length;i+=2){
    const [A,B,C]=bank[i],E=bank[i+1][2]
    m.quad([A[0],A[1]-.25,A[2]],[B[0],B[1]-.25,B[2]],B,A,granite,21)
    m.quad(A,B,C,E,snow,3,2,2)
   }
   m.box(0,H-.145,0,5.24,.29,2*D,granite,21)
   m.flat(0,H+.005,0,5.21,D*2-.02,0xcabcb3,1,2.3)
   for(let j=0;j<n;j++){
    const h=(j+1)*rise,d=F-(j+.5)*run
    m.box(0,h-.107,d,3.8,.214,run,red,21)
    m.flat(0,h+.003,d,3.78,run,0xb49283,2)
    for(let i=0;i<5;i++){
     const w=.43+.31*cos(i*67+j*13)
     m.flat((i-2)*.74,h+.007,d-.087,w,.108+.053*sin(i+j),snow,3)
    }
   }
   for(const s of [-1,1]){
    const L=s*1.88,R=s*2.3
    for(const i of [L,R])m.quad([i,-.12,F],[i,.23,F],[i,H+.12,D],[i,-.12,D],red,21)
    m.quad([L,.23,F],[R,.23,F],[R,H+.12,D],[L,H+.12,D],granite,21)
    m.box(s*2.09,.06,F+.13,.53,.34,.31,red,21)
    m.beam([s*2.27,.24,F],[s*2.27,H+.13,D],.046,snow,3)
    const b=s*3.48
    m.box(b,.35,4.53,.094,.53,.094,steel)
    m.cushion(b,.664,4.53,.36,.33,.23,steel,.034)
    m.quad([b-.147,.65,4.39],[b+.147,.65,4.39],[b+.147,.827,4.55],[b-.147,.827,4.55],warm,-1)
    m.glow(b,.81,4.43,.28,warm)
   }
   // Red granite courses, recessed joints and a curled stone decree.
   m.cushion(0,H+.142,0,3.49,.272,3.36,red,.018,314)
   m.cushion(0,H+.368,0,2.59,.186,2.56,granite,.018,314)
   m.box(0,H+1.79,0,1.68,2.68,1.68,0x402e30)
   m.flat(0,H+.282,0,3.48,3.35,0xbdc1c1,3)
   m.flat(0,H+.463,0,2.58,2.55,0xbec5c8,3)
   for(let j=0;j<4;j++){
    const w=1.83-j*.037,h=H+.47+j*.665
    for(let i=-1;i<=1;i++)m.cushion(i*w/3,h+.327,0,w/3-.008,.654,w,j%2===0?red:0x824e42,.009,314)
   }
   m.cushion(0,H+3.208,0,1.73,.186,1.69,0x453e39,.016,314)
   const slab=atlas.art?.('oblast-decree',ct=>{
    ct.fillStyle='#cebc9f';ct.fillRect(0,0,256,256)
    ct.strokeStyle='#776559';ct.lineWidth=2;ct.strokeRect(9,12,238,232)
    ct.fillStyle='#59493d';ct.textAlign='center'
    const lines=['УКАЗОМ','ПРЕЗИДИУМА ВЕРХОВНОГО СОВЕТА СССР','В 1946 ГОДУ','В СОСТАВЕ РСФСР ОБРАЗОВАНА','КАЛИНИНГРАДСКАЯ','ОБЛАСТЬ']
    lines.forEach((s,i)=>{ct.font='bold '+(i===1||i===3?18:24)+'px serif';ct.fillText(s,128,49+i*33,220)})
   })??6
   const corner=(i,s)=>[i*.112,H+2.01+s*(.378+i*i*.001),.922+.0041*i*i]
   for(let i=-6;i<6;i++){
    for(const [j,t] of [[i,-1],[i+1,-1],[i+1,1],[i,-1],[i+1,1],[i,1]])
     m.point(corner(j,t),0xfff4e0,slab,.5+j*.082,.5-t*.493)
    for(const s of [-1,1])m.beam(corner(i,s),corner(i+1,s),.035,s>0?snow:oat)
   }
   for(const s of [-1,1])m.beam(corner(s*6,-1),corner(s*6,1),.061,oat)
   castMother(m,H+3.3)
  },false,a,base)
  winterPool(ctx,u,v,a)
  ctx.bench(...f.at(-4.2,14.4),a+PI/2)
  ctx.bench(...f.at(5.96,19.65),a-PI/2)
  for(const [i,d,h] of [[7.35,13.2,6.45],[7.21,16.5,5.21],[-7.84,18.43,5.65]]){
   const [X,Z]=f.at(i,d)
   if(!ctx.plant(X,Z,h*.21))continue
   ctx.wall(X,Z,.54,.54,1.96)
   ctx.job(X,Z,m=>snowSpruce(m,X,Z,h))
  }
  return bankHeight
 }
 function winterPool(ctx,x,z,a){
  const r=3.6*.51,N=48
  const pt=(i,R,h)=>[R*sin(i*tau/N),h,R*cos(i*tau/N)]
  ctx.projected(x,z,m=>{
   // Concentric granite bands and the radial brick pattern around the bowl.
   for(let i=0;i<N;i++){
    let inner=0
    for(const [outer,k] of [[2.28,grit],[2.43,slate],[3.14,oat],[3.21,ivory],[5.19,i%2?0xa97262:0xa26b5b],[5.29,slate],[5.96,oat]]){
     m.quad(pt(i,inner,.075),pt(i+1,inner,.075),pt(i+1,outer,.075),pt(i,outer,.075),k,1,1,1.5)
     inner=outer
    }
    if(i%2===0)m.quad(pt(i,3.21,.08),pt(i+.09,3.21,.08),pt(i+.09,5.19,.08),pt(i,5.19,.08),oat,2)
   }
  },false,a)
  ctx.job(x,z,m=>{
   const section=[[r,-.15],[r,.19],[r-.04,.21],[r-.04,.42],[r+.04,.44],[r+.04,.61],[r-.18,.61],[r-.18,.29]]
   for(let i=0;i<N;i++){
    for(let j=1;j<section.length;j++){
     const P=(k,l)=>pt(k,...section[l])
     m.quad(P(i,j-1),P(i+1,j-1),P(i+1,j),P(i,j),[0,grit,slate,0xb5ada2,slate,i%3?0xc0b5a6:0xb0a599,snow,slate][j],j===6?3:21)
    }
    m.tri([0,.31,0],pt(i,r-.17,.31),pt(i+1,r-.17,.31),0xb7c5ca,3)
    m.beam(pt(i,1.21,.35),pt(i+1,1.21,.35),.043,steel)
    if(i%2===0)m.beam(pt(i,1.21,.344),pt(i,1.18,.43),.036,brass)
   }
   m.cone(0,.3,0,.24,.21,.128,steel,18)
   m.cone(0,.428,0,.073,.067,.108,brass,12)
  },false,a)
  const f=axis(x,z,a),end=k=>{const [u,,v]=pt(k,r,0);return f.at(u,v)}
  for(let i=0;i<N;i+=4){
   ctx.lineWall(...end(i),...end(i+4),.12,.62)
  }
 }
 function parking(ctx){
  const [x,z,a,w,d]=relief.cuts[0],f=axis(x,z,a),base=relief.grade(x,z)
  for(const s of [-1,1]){
   const g=axis(x,z,a+(s<0?PI:0))
   ctx.lineWall(...g.at(-w,d),...g.at(w,d),.16,1.05)
   ctx.lineWall(...g.at(w,-d),...g.at(w,d),.32,1.18)
   face(ctx,g,base,m=>{
    // Opposed one-way ramps under a common tinted skylight.
    const slope=(u,v,h=0)=>[u,(v-d)*.283+.05+h,v]
    m.quad(slope(-w,0),slope(w,0),slope(w,d),slope(-w,d),0x494848,1,1,4)
    for(let i=0;i<16;i++){
     const v=d-.32-i*.51
     m.quad(slope(-1.51,v,.01),slope(1.51,v,.01),slope(1.51,v+.042,.01),slope(-1.51,v+.042,.01),grit)
    }
    m.box(w,-1.11,0,.298,3.407,d*2,0x985e4f,21)
    m.box(w,.637,0,.372,.113,d*2,0xb28174,21)
    for(let i=-5;i<=5;i++)m.box(w,.932,i*1.83,.045,.58,.045,0x919ba0)
    for(const y of [.802,.995,1.206])m.box(w,y,0,.047,.045,d*2,0x92999b)
    m.box(0,.499,.947,3.32,.236,1.924,steel)
    m.quad([-w,.68,1.94],[w,.68,1.94],[w,1.46,0],[-w,1.46,0],0x526862,27)
    for(let i=-2;i<=2;i++)m.beam([i*.804,.698,1.94],[i*.804,1.49,0],.047,iron)
    for(const j of [-1,1])m.tri([j*w,.661,0],[j*w,1.46,0],[j*w,.661,1.94],steel)
    pane(m,0,-2.61,.086,3.27,3,0x161b1f)
    pane(m,0,.363,1.938,2.489,.067,warm,-1)
    m.box(-1.34,.483,d,.334,.984,.314,0xde8b40)
    m.box(-1.34,.831,d+.162,.239,.116,.025,iron)
    m.box(0,.756,d,2.86,.098,.091,ivory)
    for(let j=-3;j<=3;j++)pane(m,j*.404,.711,d+.052,.191,.09,0xb2342b)
    m.box(-1.87,1.302,d-.325,.067,2.67,.067,steel)
    m.box(-1.87,2.34,d-.29,.778,.802,.077,ivory)
    m.label(-1.87,2.34,d-.239,.724,.747,'P','#ffffff','#2059a1')
    m.box(-1.87,1.722,d-.29,.632,.342,.077,ivory)
    m.label(-1.87,1.722,d-.239,.604,.319,s<0?'ВЪЕЗД':'ВЫЕЗД','#21354c','#f6f1db',0,'glass')
   })
  }
 }
 function stationTracks(ctx){
  // Upper buffer stops behind the ticket hall. The fourth track runs
  // beneath the former terminus, between two retaining walls.
  const [x,z,a,w,d]=relief.cuts[1],trench=axis(x,z,a)
  const rail=(m,h,L)=>{
   m.box(0,h-.136,0,1.91,.222,L,0x60534b,2)
   for(let j=.24;j<L;j+=.394)m.flat(0,h,-L/2+j,1.399,.161,0x998e7c,21)
   for(let s of [-1,1]){
    m.box(s*.389,h+.053,0,.063,.104,L,0x654942)
    m.flat(s*.389,h+.109,0,.081,L,0xb8bbba)
   }
  }
  for(const s of [-1,1]){
   ctx.lineWall(...trench.at(w*s,-d),...trench.at(w*s,d),.236,1.16)
   ctx.lineWall(...trench.at(-w,s*d),...trench.at(w,s*d),.24,1.16)
  }
  face(ctx,trench,relief.grade(x,z),m=>{
   rail(m,-3.11,2*d)
   for(const s of [-1,1]){
    m.box(s*w,-1.42,0,.29,3.89,d*2,0xb0aaa2,21)
    m.box(s*1.42,-3.037,0,1.11,.561,d*2,oat,21)
    m.flat(s*1.073,-2.749,0,.145,d*2,0xdfb654)
    m.box(0,-1.414,s*d,4.32,3.88,.35,0x795350,7)
    const z=s*(d-.19)
    pane(m,0,-3.106,z,1.983,2.184,0x13181e)
    fan(m,0,-.922,z,.992,.886,0x13181e)
    arch(m,0,-.922,z-s*.012,.992,.886,.119,ivory)
    for(const side of [-1,1])pane(m,side*1.051,-3.106,z-s*.012,.119,2.184,ivory)
    for(let j=-9;j<=9;j++){
     const z=j*1.866
     m.quad([s*w,.354,z-.035],[s*w,.354,z+.035],[s*w,1.224,z+.035],[s*w,1.224,z-.035],steel)
    }
    for(const h of [.72,1.18])m.box(s*w,h,0,.055,.059,2*d,steel)
    m.box(0,.874,s*d,4.134,.69,.237,slate)
   }
   // The lower level is seen from above the retaining wall. The covered
   // landing and its brick steps sit inside the existing cut.
   const lip=.86,back=w-.145
   m.box((lip+back)/2,-2.12,0,back-lip,1.27,18,0xcac5bb,21)
   m.flat((lip+back)/2,-1.478,0,back-lip,18,0xa65e42,21)
   for(const s of [-1,1]){
    for(let i=0;i<10;i++){
     const y=-1.485-(i+1)*.127
     const z=s*(9+.127+i*.254)
     m.flat((lip+back)/2,y,z,back-lip,.254,0xb57150)
     pane(m,(lip+back)/2,y-.127,z+s*.127,back-lip,.127,0x9d503a)
     const a=[lip,-2.75,z-s*.127],b=[lip,-2.75,z+s*.127]
     m.quad(a,b,[lip,y,z+s*.127],[lip,y,z-s*.127],0xcac5bb)
    }
    m.beam([lip,-.616,9*s],[lip,-1.886,11.54*s],.047,steel)
    for(let i=0;i<=4;i++)m.box(lip,-1.052-i*.317,s*(9+i*.635),.042,.866,.042,steel)
   }
   for(let i=-9;i<=9;i++)m.quad([lip,-1.484,i-.026],[lip,-1.484,i+.026],[lip,-.618,i+.026],[lip,-.618,i-.026],steel)
   for(const h of [-.618,-1.346])m.box(lip,h,0,.044,.048,18,steel)
   const rib=(i,z)=>[mix(.72,back,i/6),.764+.197*sin(PI*i/6),z]
   for(let i=0;i<6;i++)m.quad(rib(i,-8),rib(i+1,-8),rib(i+1,8),rib(i,8),0xb9a894,10,.4,7)
   for(let z=-8;z<=8;z+=2){
    for(let i=0;i<6;i++){
     const a=rib(i,z),b=rib(i+1,z)
     m.quad(a,b,[b[0],b[1]-.064,z],[a[0],a[1]-.064,z],steel)
    }
    if(z%4===0)m.box(lip,-.367,z,.076,2.296,.076,0xa9aba9)
    else{
     for(let i=0;i<3;i++){
      const y=-1.076+i*.09
      m.quad([back-.216,y,z-.762],[back-.216,y,z+.762],[back-.216,y+.064,z+.762],[back-.216,y+.064,z-.762],0x95684b)
     }
     m.box(back-.262,-1.171,z,.387,.067,1.524,0x946041)
     for(const s of [-1,1])m.box(back-.267,-1.338,z+s*.596,.319,.298,.078,steel)
    }
   }
  })
  const g=axis(-516.91,-831.46,2.728)
  const poles=[0,12,24,40,53,66,79,92]
  const tracks=[[-522.13,-833.13],[-520.26,-831.94],[-513.55,-829.58]].map(([X,Z])=>{
   const dx=X-g.x,dz=Z-g.z
   return [dx*cos(g.a)-dz*sin(g.a),dx*sin(g.a)+dz*cos(g.a)]
  })
  // The northern rim cuts the three tracks obliquely. Keep the two
  // lengths of ballast separate and leave the seven-metre fault open.
  const rim=edge(district.edge,19)
  const distance=(X,Z)=>(X-rim.x)*sin(rim.a)+(Z-rim.z)*cos(rim.a)
  const advance=cos(g.a-rim.a)
  for(const [u,start] of tracks){
   const cut=-distance(...g.at(u))/advance
   for(const [from,to] of [[start-.5,cut-.54],[cut+9.4,poles.at(-1)]]){
    ctx.projected(...g.at(u,(from+to)/2),m=>rail(m,.102,to-from),false,g.a)
   }
   ctx.lineWall(...g.at(u-.744,start),...g.at(u+.744,start),.894,1.09)
   face(ctx,g,relief.grade(...g.at(u,start)),m=>{
    for(const s of [-1,1]){
     m.beam([s*.476,.154,1.217],[s*.476,.987,0],.134,iron)
     m.box(s*.476,.555,0,.115,.938,.13,iron)
    }
    m.box(0,.955,0,1.71,.234,.236,0xb7382d)
    for(const j of [-1,0,1])pane(m,j*.58,.861,-.124,.253,.186,ivory)
   },false,u,start)
  }
  // Split platform height and walking surface share the same local datum.
  const [px,pz]=g.at(0,11.44),ph=relief.grade(px,pz)
  ctx.stair?.(px,pz,g.a,-2.052,2.052,-13.4,13.4,.48,1,0,ph)
  ctx.stair?.(px,pz,g.a+PI,-2.052,2.052,13.4,14.8,.6,5,0,ph-.24)
  ctx.job(px,pz,m=>{
   m.box(0,.04,0,4.103,.88,26.8,0xafa495,21)
   for(let j=0;j<5;j++){
    const h=.36-.12*j
    m.box(0,h/2-.224,-13.54-.28*j,4.103,h+.448,.28,grit,21)
    m.flat(0,h+.005,-13.642-.28*j,4.099,.044,oat)
   }
   for(const s of [-1,1])m.flat(s*1.748,.486,0,.17,26.8,0xffcf5a)
  },false,g.a)
  // Barrel roofs end short of the fault and clear the crossarms.
  // Align the centre supports with the two existing masts.
  for(const u of [0,7.63]){
   const W=u?1.46:1.923
   if(u)ctx.projected(...g.at(u,9.9),m=>{
     m.flat(.36,.044,0,3.04,23.28,0xaca59c,291,1.08)
     m.flat(-1.04,.052,0,.14,23.28,0xe3b349)
   },false,g.a)
   for(const d of [0,6,12]){
    const [X,Z]=g.at(u,d)
    if(u||d===6)ctx.wall(X,Z,.28,.28,4.23)
   }
   for(const d of [3,9])ctx.lineWall(...g.at(u,d-1.06),...g.at(u,d+1.06),1.1,1.46)
   face(ctx,g,ph,m=>{
    const rib=(j,z)=>[W*j/4,3.535+.688*(1-(j/4)**2),z]
    for(let j=-4;j<4;j++){
     m.quad(rib(j,-1.62),rib(j+1,-1.62),rib(j+1,14.18),rib(j,14.18),
      j%2?0x8c8170:0x978c7a,10,.5,6)
    }
    for(const j of [-4,-2,0,2,4])m.beam(rib(j,-1.62),rib(j,14.18),.068,steel)
    for(const d of [-1.62,0,3,6,9,12,14.18]){
     for(let j=-4;j<4;j++){
      const a=rib(j,d),b=rib(j+1,d)
      m.quad(a,b,[b[0],b[1]-.093,d],[a[0],a[1]-.093,d],steel)
     }
    }
    for(const d of [0,6,12]){
     if(u||d===6)m.box(0,1.947,d,.168,4.611,.171,0xbfc4c1)
     for(const s of [-1,1]){
      m.beam([0,2.846,d],rib(s*4,d),.087,steel)
      m.beam([0,3.576,d],rib(s*2,d),.065,steel)
     }
     m.box(0,3.613,d,W*1.98,.089,.076,steel)
    }
    // Wood slats on either side of the centre supports. Keep the outer
    // routes clear between the seats and the yellow platform edges.
    for(const d of [3,9]){
     const y=u?relief.grade(...g.at(u,d))-ph:.48
     for(const s of [-1,1]){
      m.box(s*.314,y+.427,d,.47,.073,2.12,0xad7550,10)
      for(let j=0;j<4;j++){
       const h=y+.523+j*.092,x=s*.091
       m.quad([x,h,d-1.06],[x,h,d+1.06],[x,h+.067,d+1.06],[x,h+.067,d-1.06],0x966347,10)
      }
      for(const q of [-1,1])m.box(s*.314,y+.203,d+q*.846,.383,.409,.068,steel)
     }
    }
    for(const s of [-1,1]){
     m.box(s*W,3.496,6.28,.116,.16,15.8,steel)
     m.box(s*.52,3.807,6.28,.087,.089,15.8,steel)
     m.flat(s*.52,3.758,6.28,.065,15.79,0xcacccd,-1)
    }
   },false,u)
  }
  // The longer span clears both banks. Anchor the contact and messenger
  // wires at the same mast heights, with a dropper at midspan.
  for(const [i,d] of poles.entries()){
   const [X,Z]=g.at(0,d),h=relief.grade(X,Z)
   if(d<=24)ctx.wall(X,Z,.32,.32,6)
   ctx.job(X,Z,m=>{
    m.box(0,2.953,0,.204,6.11,.18,0x4d6358)
    m.box(1.03,5.431,0,10.38,.123,.119,0x42514b)
    for(const s of [-1,1])m.beam([0,4.37,0],[s*2.236,5.431,0],.107,steel)
    for(const [u] of tracks){
     m.beam([u,4.769,0],[u,5.431,0],.076,iron)
     if(!i)continue
     const prev=poles[i-1],L=d-prev,y=relief.grade(...g.at(0,prev))-h
     const A=[u,5.48+y,-L],B=[u,4.91+y/2,-L/2],C=[u,5.48,0]
     const wire=(a,b)=>{
      const side=(p,s)=>[p[0]+s*.016,p[1],p[2]]
      const up=(p,s)=>[p[0],p[1]+s*.016,p[2]]
      for(const edge of [side,up])m.quad(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),iron)
     }
     wire(A,B)
     wire(B,C)
     wire([u,4.769+y,-L],[u,4.769,0])
     m.beam(B,[u,4.769+y/2,-L/2],.023,iron)
    }
   },false,g.a)
  }
 }
 function solidCircle(ctx,f,r,h){
  const p=i=>f.at(r*cos(i*PI/12),r*sin(i*PI/12))
  for(let i=0;i<24;i++)ctx.lineWall(...p(i),...p(i+1),.115,h)
  ctx.wall(f.x,f.z,r*1.39,r*1.39,h)
 }
 function parterre(ctx,f){
  const red=0x875348
  for(let side=0;side<4;side++){
   const a=f.a+side*PI/2,g=axis(f.x,f.z,a)
   for(const s of [-1,1]){
    const end=side%2?12.4:16.7
    const l=s<0?-end:4,r=s<0?-4:end,w=r-l
    ctx.projected(...g.at((l+r)/2,20.04),m=>{
     m.box(0,.397,0,w,.57,.45,red,21)
     m.box(0,.705,0,w+.08,.098,.54,0xad7967,21)
     m.flat(0,.759,0,w+.084,.544,snow,3)
    },false,a)
    ctx.lineWall(...g.at(l,20.04),...g.at(r,20.04),.47,.76)
    // Slab seats and clipped evergreen standards on either side of each flight.
    for(let i=0;i<(side%2?1:2);i++){
     const u=s*(6.37+i*6.13)
     ctx.job(...g.at(u,18.86),m=>{
      for(const j of [-1,1])m.box(j*1.04,.5,0,.368,.355,.536,0x8e7567,21)
      m.box(0,.714,0,3.52,.184,.731,0xb4917f,21)
      // Two narrow metal nosings and the recessed drip line below each.
      for(const j of [-1,1]){
       const lip=(h,d,c,H,D)=>m.quad([-1.758,h,j*d],[1.758,h,j*d],[1.758,H,j*D],[-1.758,H,j*D],c)
       lip(.713,.368,0x423631,.749,.368)
       lip(.749,.368,0x92755a,.763,.382)
       lip(.763,.382,0xbb976a,.792,.382)
       lip(.792,.382,oat,.806,.366)
      }
      m.flat(0,.814,0,3.53,.737,snow,3)
     },false,a)
     ctx.lineWall(...g.at(u-1.76,18.86),...g.at(u+1.76,18.86),.72,.84)
    }
    const [X,Z]=g.at(s*9.39,18.76)
    ctx.wall(X,Z,.923,.923,1.38)
    ctx.job(X,Z,m=>{
     m.vessel(0,.316,0,.572,.718,0xdb8d68,0xac674f,0xdde1e0,9,true)
     m.beam([0,.987,0],[.018,1.56,0],.083,0x614738,8)
     m.boxwood(0,1.344,0,.519,.917,17*side+s)
    })
   }
  }
 }
 function victorySquare(ctx){
  const x=-480,z=-744,a=-.705,base=relief.grade(x,z)+.36,f=axis(x,z,a)
  ctx.job(x,z,victoryMonument,false,a,base)
  face(ctx,f,base,bronze,true,0,1.741)
  solidCircle(ctx,f,3.855,1.01)
  ctx.wall(x,z,4.118,4.118,23)
  // Low red coping, metal rings on the square piers, and the exposed
  // winter nozzle rail. Keep the two original bronze meshes independent.
  face(ctx,f,base,m=>{
   const pt=(i,r,h)=>[r*cos(i*tau/48),h,r*sin(i*tau/48)]
   for(let i=0;i<48;i++){
    m.quad(pt(i,3.825,.225),pt(i+1,3.825,.225),pt(i+1,3.867,.252),pt(i,3.867,.252),0x6a3730)
    m.quad(pt(i,3.185,.481),pt(i+1,3.185,.481),pt(i+1,3.276,.481),pt(i,3.276,.481),steel)
    if(i%2===0&&i%12!==6){
     const [u,,v]=pt(i,3.23,0)
     m.cone(u,.454,v,.043,.028,.13,brass,6)
    }
   }
   for(const s of [-1,1])for(const t of [-1,1]){
    for(let i=0;i<16;i++){
     const P=(j,r)=>[s*(2.554+r*cos(j*PI/8)),.329+r*sin(j*PI/8),t*2.896]
     m.quad(P(i,.128),P(i+1,.128),P(i+1,.166),P(i,.166),brass)
    }
   }
  })
  // Reserve the survey's planting sequence before fitting the paths.
  const fit=()=>{parterre(ctx,f);stationTracks(ctx);parking(ctx)}
  if(ctx.afterPlanting)ctx.afterPlanting.push(fit)
  else fit()
  ctx.projected(x,z,m=>{
   for(let j=0;j<3;j++){
    const L=41.78-.64*j
    m.box(0,.12*j+.06,0,L,.12,L,j===2?0xb7aa99:0x947163,2,2.4)
   }
   // Eight tapered panels split by the axial and diagonal granite walks.
   for(const s of [-1,1])for(const t of [-1,1])for(const flip of [false,true]){
    const corners=[[.8,4.89],[2.79,4.33],[17.31,18.83],[.8,18.83]]
    const pt=(i,d)=>{
     let [u,v]=corners[i];u=mix(6.7,u,d);v=mix(13.9,v,d)
     return [s*(flip?v:u),.371,t*(flip?u:v)]
    }
    for(let i=0;i<4;i++){
     const j=(i+1)%4
     for(const [v,k,g] of [[1,0x80483e,.924],[.924,0xdfc9ab,.883],[.883,0x65443e,.856]])
      m.quad(pt(i,v),pt(j,v),pt(j,g),pt(i,g),k,2,7,.4)
     for(const p of [pt(i,.856),pt(j,.856),pt(i,0)])m.point(p,0xbeb3a4,291,p[0]/1.22,p[2]/1.22)
    }
   }
   // The brass compass rose on the axis leading to the cathedral.
   const knot=(i,r,h)=>[r*sin(tau*i/16),h,-22.87+r*cos(tau*i/16)]
   for(let i=0;i<16;i++){
    m.tri(knot(i,3.322,.052),knot(i+1,3.322,.052),[0,.052,-22.87],wine)
    m.tri(knot(i,i%2?1:i%4?1.956:2.71,.058),knot(i+1,i%2?i%4===1?1.956:2.71:1,.058),[0,.058,-22.87],i%2?brass:0x4a3f2a)
   }
  },false,a)
  for(let [u,d] of [[-16,18.98],[16,18.98],[-19.48,3.73],[19.48,3.73],[-16,-19.11],[16,-19.11]]){
   const [X,Z]=f.at(u,d)
   ctx.job(X,Z,globeLamp,false,0,relief.grade(X,Z)+.36)
   ctx.light(X,4.389,Z,8.739,0xffd49f)
   ctx.wall(X,Z,.324,.324,4.366)
  }
  fountain(ctx,-445.55,-713.886,2.717)
  fountain(ctx,-454.198,-741.026,1.282,2.449)
  fountain(ctx,-485.17,-768.833,1.282,2.449)
  // Open car park in front of the old station. Leave the walking aisle free.
  ctx.projected(-523,-761,m=>{
   const rim=[[-532.12,-774.21],[-508.27,-767.46],[-507.89,-766.74],[-508.04,-765.8],[-509.89,-761.03],[-515.53,-752.33],[-518,-749.45],[-520.11,-748.61],[-523.6,-749.06],[-537.34,-755.34]]
   for(let i=0;i<rim.length;i++)for(let [x,z] of [rim[i],rim[(i+1)%rim.length],[-523,-761]])m.point([x+523,.032,z+761],0xbdb9b4,1,x/4,z/4)
  })
  ctx.projected(-521.687,-768.86,m=>{
   for(let x=-10;x<12;x+=2.333)m.flat(x,.041,0,.076,4.315,0xd4cac0)
   m.flat(.504,.041,-2.14,21.07,.102,0xd4cac0)
  },false,-.275)
 }


 // Кловер Сити-центр, пл. Победы 10. The plinth follows the survey
 // polygon. The hotel is two set-back wings above, not a 7-floor box.
 function hotelWing(m,left,right,r1,r2,near,deep,base,first){
  const ring=[],rear=near-deep,step=2.527,levels=5,top=base+step*levels
  // Sample the perimeter in window-width segments. Left and right have
  // different radii, even the rounded end keeps continuous fascia bands.
  const pt=(x,z,a)=>[x,z,sin(a),cos(a)]
  function row(a,b,dist){
   const count=max(1,Math.round(dist/1.316))
   for(let j=0;j<count;j++)ring.push(a.map((x,i)=>mix(x,b[i],j/count)))
  }
  function corner(x,z,r,a){
   const n=max(2,Math.round(r*PI/2/1.253))
   for(let j=0;j<n;j++){
    const u=a+PI/2*j/n
    ring.push(pt(x+r*sin(u),z+r*cos(u),u))
   }
  }
  row(pt(left+r1,near,0),pt(right-r2,near,0),right-left-r1-r2)
  corner(right-r2,near-r2,r2,0)
  row(pt(right,near-r2,PI/2),pt(right,rear+r2,PI/2),deep-2*r2)
  corner(right-r2,rear+r2,r2,PI/2)
  row(pt(right-r2,rear,PI),pt(left+r1,rear,PI),right-left-r1-r2)
  corner(left+r1,rear+r1,r1,PI)
  row(pt(left,rear+r1,-PI/2),pt(left,near-r1,-PI/2),deep-2*r1)
  corner(left+r1,near-r1,r1,-PI/2)
  const point=(v,y,offset=0)=>[v[0]+v[2]*offset,y,v[1]+v[3]*offset]
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],forward=a[3]>.3
   const ribbon=(y,h,d,k,t=0,V=1)=>m.quad(point(a,y,d),point(b,y,d),point(b,y+h,d),point(a,y+h,d),k,t,1,V)
   for(let j=0;j<levels;j++){
    const y=base+j*step,slot=first?(i+floor(j*.5)*2)%4:i%3
    if(slot===0){
     ribbon(y,step,0,i===15&&j===2?0xe9dab9:0x9caeb7,i===15&&j===2?30:17)
     ribbon(y+.358,.072,.019,steel)
    }else{
     ribbon(y,step,0,slot===1?0xc1ccce:0xe9e9e3)
    }
    ribbon(y,.092,.057,0x697577)
    m.quad(point(a,y+.092,.056),point(b,y+.092,.056),point(b,y+.092),point(a,y+.092),0xeedbc1)
   }
   const q=a.map((x,j)=>mix(x,b[j],.036))
   m.quad(point(a,base,.028),point(q,base,.028),point(q,top,.028),point(a,top,.028),steel)
   ribbon(top-.164,.338,.046,0x798580)
   ribbon(top+.174,.098,.047,first?0xffe6b9:pale,first?-1:0)
   ribbon(top+.266,.283,.054,0xbec5c8)
   m.tri(point(a,top+.496,.054),point(b,top+.496,.054),[(left+right)*.5,top+.496,(near+rear)*.5],snow,3)
   if(first&&(forward||a[2]<-.29)){
    // Lightweight open steel crown over the curved end.
    if(!(i%2))m.beam(point(a,top+.324,.061),point(a,top+1.272,.704),.068,steel)
    ribbon(top+1.12,.089,.605,steel)
    ribbon(top+1.249,.063,.697,pale)
   }
  }
  m.box((left+right)*.5,top+1.012,(near+rear)*.5,(right-left)*.529,1.161,deep*.353,0x989e9f,10)
  m.box((left+right)*.5,top+1.638,(near+rear)*.5,(right-left)*.53,.125,deep*.359,snow,3)
  if(first)m.label((left+right)*.5,top+.893,near+.792,6.214,1.22,'Radisson','#e1e9e7','#204263',0,'glass')
 }
 function curtain(m,x,y,z,w,h,n,v,k,trim){
  // Keep a single horizon in tall displays. Separate metal bars split it.
  pane(m,x,y,z,w,h,k,17,max(1,Math.round(n/3)),1)
  for(let i=0;i<=n;i++)pane(m,x+(i/n-.5)*w,y,z+.031,.047,h,trim)
  for(let j=0;j<=v;j++)pane(m,x,y+h*j/v,z+.037,w,.056,trim)
 }
 function clover(ctx,p,t){
  const street=edge(p,4),H=9.594,base=relief.grade(p[0],p[1]),stone=0xc18a6b,nickel=0xc8c6b7,goldStone=0xdfae88
  const corner=axis(p[12],p[13],(edge(p,5).a+edge(p,6).a)/2)
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L
   face(ctx,f,base,m=>{
    pane(m,0,-.612,0,w+.006,H+.612,stone,11,w/7,H/7)
    pane(m,0,-.621,.013,w,1.182,slate,21,w/4,.5)
    for(let j=0;j<7;j++)pane(m,0,.224+1.32*j,.021,w,.476,0xf5dfcc,11,w/7,.07)
    m.box(0,H-.084,.019,w+.089,.177,.289,0x8e7155)
    m.box(0,H+.05,.024,w+.095,.091,.314,snow,3)
    if(i===5||i===6){
     // The two glazed shop walls turn slightly at the open portico.
     const s=i===6?-1:1,span=w-4.32,x=s*(w-span)/2
     const sill=max(.13,sillGrade(m,x,.073,span,base)+.146)
     curtain(m,x,sill,.073,span,8.65-sill,6,6,0x93c5db,0x506365)
     band(m,s*(w/2-.117),0,.113,.253,8.786,nickel,.217)
     const u=-s*span/2
     pane(m,u,-.12,.045,4.32,8.872,0x283335)
     const edgeSill=max(.078,sillGrade(m,u,.073,4.29,base)+.138)
     curtain(m,u,edgeSill,.073,4.29,8.734-edgeSill,4,4,0x567685,steel)
     glassDoor(m,u,max(.058,sillGrade(m,u,.162,2.369,base)+.05),.162,2.369,2.568,0x364548,pale)
     if(i===6){
      disc(m,x-1.837,4.247,.167,.479,0xd78e33)
      disc(m,x-1.837,4.247,.181,.324,0x674529)
      m.label(x+.272,4.241,.183,3.126,.583,'ЯНТАРЬ','#e2c99b','#483429',0,'glass')
     }else{
      m.label(x-.82,2.947,.164,3.718,.737,'Борщ & Сало','#9d392b','#efe2cc',0,'glass')
      m.label(x-.82,5.235,.162,3.84,.722,'Британника','#e2c99b','#483429',0,'glass')
      const X=w/2-1.365
      for(let j=0;j<7;j++){
       const y=1.42+j*.932
       band(m,X,y,.13,2.452,.905,[0x722e2c,0xb6923f,0x3e6579,0x45535d,0x533644,0x404465,0x724641][j],.07)
       for(let r=0;r<3;r++)pane(m,X,y+.237+r*.181,.213,r===1?1.933:1.04,.057,pale)
      }
     }
    }else if(i===0){
     curtain(m,w*.5-1.144,.311,.044,2.298,8.12,2,5,0x92bece,steel)
     // Shop band above the drive leading to the hotel's glazed lobby.
     for(let j=0;j<9;j++){
      const u=w/2-5.967-j*7.477
     curtain(m,u,6.539,.037,7.177,1.992,6,2,0x94b6bf,steel)
     if(j!==5)curtain(m,u,3.763,.037,6.982,1.627,6,2,0x7d9dad,steel)
     if(j<4){
      const sill=max(.27,sillGrade(m,u,.039,6.912,base)+.127)
      curtain(m,u,sill,.041,6.943,3.494-sill,6,2,0x879fa8,steel)
      pane(m,u,5.412,.046,7.021,.535,0xcb976a,11)
     }
      if(j===0||j===2||j===3||j===5||j===6){
       const brand=['МЕБЕЛЬ','','Леонардо','ДЕТСКИЙ МИР','','СПОРТ','СТИЛЬ'][j]
       m.label(u,7.551,.133,6.36,1.281,brand,'#edebd8',j===3?'#3e5b72':'#48403c',0,'glass')
      }
      if(j===5||j===4){
       const sill=max(.343,sillGrade(m,u,.057,7.40,base)+.141)
       curtain(m,u,sill,.057,7.40,5.564-sill,5,3,0x7da2a9,steel)
       glassDoor(m,u,relief.grade(...f.at(u))+.037-base,.123,2.62,2.629,0x796f63,pale)
      }
     }
     const sill=max(.053,sillGrade(m,24.234,.077,5.355,base)+.136)
     curtain(m,24.234,sill,.077,5.355,2.994-sill,4,2,0x769fa7,steel)
     glassDoor(m,24.234,max(.042,sillGrade(m,24.234,.163,2.284,base)+.044),.163,2.284,2.382,steel,pale)
     m.box(-3.821,3.864,2.736,13.466,.517,5.658,stone,11)
     m.box(-3.821,4.126,2.736,13.571,.077,5.776,snow,3)
     m.label(-3.84,4.795,5.419,5.333,1.278,'Radisson','#ddebeb','#204263',0,'glass')
     for(let j=0;j<5;j++)for(let q=0;q<2;q++)m.box(-3.821+(j-2)*2.811,3.581,1.853+2.142*q,.184,.073,.193,j===2?warm:pale,j===2?-1:0)
    }else if(i===4){
     const count=15,step=w/count
     for(let j=0;j<count;j++){
      const x=(j-(count-1)*.5)*step,grade=relief.grade(...f.at(x))-base
      curtain(m,x,grade+.18,.051,step-.654,3.89-grade,3,3,0x7499a9,steel)
      if(j===2||j===5||j===8||j===11)glassDoor(m,x,grade+.044,.131,1.882,2.287,steel,pale)
      if(j<9&&j>0)curtain(m,x,5.523,.043,step-.63,2.093,4,2,0x97bec8,steel)
      band(m,x-step*.5+.247,-.19,0,.638,4.439,goldStone,.21)
     }
     for(const [j,label] of [[3,'КЛОВЕР'],[9,'ГОСТИНИЦА']])m.label((j-7)*step,4.563,.163,5.688,.66,label,'#47667a','#ceb293',0,'glass')
     curtain(m,22.159,5.871,.067,27.343,2.671,19,2,0x94bdc0,0x8c9492)
     m.box(22.14,8.639,.329,27.98,.292,.992,0xb6aea7,10)
     m.box(22.14,8.833,.346,28.114,.106,1.13,snow,3)
    }else{
     const n=max(1,floor(w/4.73))
     for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      curtain(m,x,5.74,.061,w/n-.744,1.473,3,1,0x829eaa,steel)
      if(!j&&i!==2)pane(m,x,1.109,.047,w/n-.831,2.498,0x697477,5,1,1)
     }
    }
   })
   if(i===5||i===6)latch(ctx,f,(i===5?-1:1)*(w-4.32)/2,.216,i===6)
   if(i===0){
    latch(ctx,f,-7.562,.19)
    latch(ctx,f,24.234,.234,false)
   }
   if(i===4)for(let j of [2,8])latch(ctx,f,(j-7)*w/15,.18,false)
  })
  // Pale stone apron with bands of russet paving leading to the fountain.
  ctx.projected(corner.x,corner.z,m=>{
   m.flat(.994,.043,5.527,25.374,11.704,0xd7b697,2,1.841)
   for(let j=0;j<4;j++){
    m.flat(.994,.047,1.462+j*2.636,25.33,.717,0x905344,2,1.662)
    m.flat(.994,.048,1.998+j*2.636,25.33,.221,0xfde5bd,2,1.881)
   }
  },false,corner.a)
  ctx.projected(-445.55,-713.886,m=>{
   for(let j=0;j<32;j++){
    const v=(i,r,h)=>[r*sin(tau*i/32),h,r*cos(tau*i/32)]
    for(let [r,outer,c] of [[2.585,3.402,0x90725e],[3.402,3.687,0xe3cec0],[3.687,5.561,0xaa795e],[5.562,5.91,0x544d47]]){
     m.quad(v(j,r,.051),v(j+1,r,.051),v(j+1,outer,.051),v(j,outer,.051),c,2,.75,(outer-r)/1.682)
    }
   }
  })
  // Four open bays below the signs, with the doors behind the banners.
  face(ctx,corner,base,m=>{
   const tile=0xd4bea6,red=0x9b6554
   for(let j=-2;j<=2;j++){
    const x=j*2.159
    m.box(x,4.299,1.569,.441,8.789,1.86,tile,11)
    m.box(x,.237,1.569,.462,.538,1.905,grit,21)
    for(let i=0;i<7;i++)m.box(x,.944+i*1.188,1.569,.449,.294,1.875,red,11)
    for(const s of [-1,1])pane(m,x+s*.175,.549,2.519,.041,8.072,steel)
    m.guard(x,1.57,.441,1.86,8.8)
   }
   for(let j=-2;j<2;j++){
    const x=(j+.5)*2.159,c=j%2?0x493548:0xcec4af,k=j%2?0xd4b592:0x564647
    for(const s of [-1,1])m.beam([x+s*.711,6.359,2.188],[x+s*.711,8.787,2.188],.023,steel)
    m.box(x,4.968,2.188,1.628,3.052,.049,c,5)
    for(let i=0;i<2;i++)m.box(x,3.439+i*3.052,2.189,1.667,.041,.064,nickel)
    disc(m,x,5.338,2.222,.464,k)
    disc(m,x+.104,5.442,2.229,.387,c)
    for(let i=0;i<4;i++)pane(m,x,4.007+i*.122,2.223,i===3?1.185:.783,.042,k)
    m.box(x,3.187,1.227,1.762,.099,2.326,steel,10)
    m.box(x,3.118,1.693,.313,.056,.195,warm,-1)
    m.glow(x,3.041,1.693,.515,0xffdb91)
   }
   m.box(.984,8.974,1.075,24.181,.774,3.169,tile,11)
   for(let i=-9;i<=11;i++)pane(m,i*1.131,8.594,2.664,.019,.743,slate)
   for(let i=-14;i<=16;i++){
    const x=i*.789
    m.box(x,9.506,1.55,.064,.17,4.427,steel,10)
    if(i<16)m.flat(x+.394,9.57,1.55,.735,4.382,0x95afb2,17)
   }
   for(let j=0;j<5;j++)m.box(.798,9.581,.312+j*.863,23.827,.073,.06,nickel)
   m.box(.798,9.64,3.781,23.931,.077,.106,snow,3)
   m.label(0,8.956,2.697,6.879,.699,'ТОРГОВЫЙ ЦЕНТР','#244c83','#dbcbb0',0,'glass')
   for(const s of [-1,1]){
    const x=s*7.818
    m.label(x,8.959,2.698,4.181,.702,'Кловер Сити-центр','#224d3b','#dbcbb0',0,'glass')
    for(let j=0;j<4;j++)disc(m,s*3.911+.118*sin(j*PI/2),8.946+.118*cos(j*PI/2),2.71,.132,j%2?0x458155:0x92ad4d,9)
   }
  })
  face(ctx,street,base,m=>hotelWing(m,-29.912,7.664,6.895,1.774,-.487,14.957,H,true),false)
  face(ctx,street,base,m=>hotelWing(m,9.469,35.42,1.271,1.281,-.441,12.663,H,false),false)
 }

 // Street ribbon opposite Clover. The apartment block sits behind a separate
 // OSM footprint. The two shells must agree on the absolute cornice level.
 function oceanHouses(ctx,p,t){
  const base=12.043,H=13.808
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L
   face(ctx,f,base,m=>{
    wall(m,w,H,0xe2c0a8,6)
    if(i===3){
     const n=6,S=w/n
     pane(m,0,4.264,.032,w,9.171,0xccc6b6,11,w/7,1.3)
     for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      band(m,x,4.329,.046,1.563,H-4.012,0xa17668,.416)
      pane(m,x,4.412,.479,1.139,8.429,0x41494b)
      for(let r=0;r<4;r++){
       pane(m,x,r*2.045+4.658,.493,.821,1.673,0x708087,17)
       pane(m,x,r*2.045+6.369,.504,1.074,.039,0xbfb5ac)
       for(let s of [-1,1])for(let q of [1.667,3.257]){
        const u=x+s*q
        windowBay(m,u,4.938+r*2.029,.073,1.165,1.187,0xd4cdc0,(j+r*7+Math.round(q))%13===1?12:(r+j)%2?31:29,false)
       }
      }
      band(m,x,12.969,.452,1.634,1.103,0x9b7366,.081)
      band(m,x+S/2-.063,4.391,.072,.126,9.21,pale)
     }
     return
    }
    const bays=i===1?23:2
    for(let j=0;j<bays;j++){
     const x=((j+.5)/bays-.5)*w,lobby=i===1&&j%6===2,y=relief.grade(...f.at(x))-base
     if(lobby){
      glassDoor(m,x,y+.04,.121,1.454,2.117,0x544d3c)
      m.box(x,y+2.356,.614,2.188,.192,1.291,slate)
      m.box(x,y+2.486,.614,2.219,.071,1.328,snow,3)
     }else{
      windowBay(m,x,2.034,.029,1.351,1.361,grit,29,false)
      band(m,x,1.913,.043,1.433,.062,steel,.136)
      for(let j=0;j<6;j++)pane(m,x-.539+.218*j,2.019,.131,.028,1.367,steel)
     }
     for(let r=0;r<4;r++){
      const h=4.923+r*2.029
      windowBay(m,x,h,.028,1.389,1.248,(r+j)%5?ivory:0x9c755e,(j+r)%3?30:16,false)
      if(i===1&&(j%6===1||j%6===4)){
       m.box(x,h-.16,.491,1.944,.119,1.046,0x8e8578)
       band(m,x,h-.14,.868,1.929,.686,[0xb19b87,0x806658,0x958476,0xcec1aa][(r+j)%4],.114)
       if((r+j)%3)curtain(m,x,h+.566,.879,1.913,1.188,3,1,0xabb9c5,ivory)
       for(const s of [-1,1])m.box(x+s*.939,h+.172,.483,.077,.738,.872,grit)
      }
     }
    }
   })
   if(i===1)latch(ctx,f,w*(8.5/23-.5),.193,false)
  })
 }
 function oceanShops(ctx,p,t){
  const base=12.043,H=4.455
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L,N=i===1?21:i===0?3:1,D=w/N
   face(ctx,f,base,m=>{
    wall(m,w,H,0x886857,11)
    if(i>2)return
    for(let j=0;j<N;j++){
     const x=(j-(N-1)*.5)*D,g=relief.grade(...f.at(x))-base
     band(m,x-D*.5+.113,-.262,.017,.217,H+.222,0x826957,.125)
     curtain(m,x,g+.212,.038,D-.39,3.31-g,3,2,0xa0bcbc,steel)
     if(j%4===2||i===0&&j===1)glassDoor(m,x,g+.031,.111,1.838,2.245,j%3===0?steel:0x725942,pale)
     else if(j%3===0){
      const X=x-.421,c=(j%2)?0xb79168:0x516253
      pane(m,X,1.939,.091,.754,1.068,c)
      pane(m,X,2.709,.112,.519,.198,ivory)
      for(let l=0;l<4;l++)pane(m,X,2.113+.112*l,.107,.547-.073*l,.036,ivory)
     }else if(j%3===1){
      for(let l=0;l<13;l++)pane(m,x,3.271-l*.063,.114,D-.514,.044,0x917d69)
     }
     pane(m,x,3.561,.11,D-.096,.641,0x423e38)
     // 2024 cladding conceals the historic sawtooth coping. Strip signs
     // alternate with uninterrupted brown piers, topped by black canopies.
     if(i===1&&[4,8,12,16].includes(j)){
      for(let k=0;k<3;k++)pane(m,x,g+.069*k,.316+k*.019,D-.173,.061,0xb6aaa0)
      pane(m,x,3.664,.184,D-.114,.445,j===12?0x456375:0x865341)
      pane(m,x,3.849,.192,D*.638,.069,ivory)
     }
     if(i===1&&j%3===0&&j!==6&&j!==18){
      band(m,x,g-.159,.152,D-.514,4.309-g,0xb28270,.113)
      for(let r=1;r<6;r++)pane(m,x,.387+r*.602,.284,D-.571,.027,0x544238)
     }
     if((i===1&&j%4===2)||(i===0&&j===1)){
      m.box(x,4.257,.489,D*2.114,.221,1.011,0x343338)
      m.box(x,4.409,.502,D*2.144,.079,1.046,snow,3)
     }
    }
    if(i===1)for(const [j,name] of [[6,'TOMATTI'],[10,'ОПТИКА'],[18,'ЯНТАРНАЯ МАНУФАКТУРА']])m.label((j-10)*D,3.878,.187,4.83,.582,name,'#edd6aa','#433a33',0,'glass')
   })
   if(i===1)for(let j of [6,10,18])latch(ctx,f,(j-10)*D,.19,j===6)
  })
 }


 // Teatralnaya 30. The Paris stair is centred on the OSM entrance.
 function screen(m,w,h,top,k=0x57595b){
  pane(m,0,h,.031,w,top,k,5,w/5,top/4)
  for(let i=0,n=Math.ceil(w/4);i<=n;i++)pane(m,w*(i/n-.5),h,.068,.071,top,pale)
  pane(m,0,h+top-.086,.074,w,.123,snow)
 }
 function bankWing(m,w,H,side,base){
  const n=side?3:5,S=w/n,h=8.206
  pane(m,0,-1.47,0,w,H+1.462,0x673f34,7,w/3,H/3)
  pane(m,0,h,.019,w,H-h,0xecd2a2,11,w/7,(H-h)/7)
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*S
   const sill=max(-.16,sillGrade(m,x,.031,S-.527,base)+.143)
   curtain(m,x,sill,.031,S-.527,7.077-sill,4,4,0x70b0aa,0x406267)
   band(m,x,2.573,0,S-.125,.319,0x945c46,.172)
   band(m,x,5.08,0,S-.125,.246,0x956356,.172)
   if(j===1&&!side){
    glassDoor(m,x,max(.052,sillGrade(m,x,.14,2.101,base)+.044),.14,2.101,2.428,0x445556,pale)
    m.box(x,2.766,.701,3.664,.271,1.554,0x78554a,11)
    m.box(x,2.944,.659,3.728,.094,1.677,snow,3)
   }
   for(let r=0;r<3;r++)curtain(m,x,8.845+2.151*r,.037,S-.689,1.293,6,1,0x80afa1,0x525b50)
   if(!side)for(let k=-1;k<=1;k++){
    const u=x+k*S*.318
    m.box(u,H-.096,.232,.13,.099,.18,0xffe6c1,-1)
    m.glow(u,H-.168,.287,.47,0xffd898)
   }
   band(m,x-S/2+.189,-1.049,.011,.448,h+1.034,0x633f36,.197)
   if(side)band(m,x-S/2+.515,-1.158,.032,.433,h+.985,pale,.188)
  }
  band(m,0,h-.156,.054,w,.153,0xb3936f,.199)
  screen(m,w,H,2.147)
  if(side)m.label(-.82,H+1.033,.135,6.118,.953,'SONY','#f7f0e2','#52595b',0,'glass')
  else{
   m.label(-4.463,H+1.068,.137,6.453,1.443,'М.Видео','#c42519','#56514c',0,'glass')
   m.label(6.461,H+1.068,.137,4.166,1.256,'ВТБ','#e0e5e6','#505b65',0,'glass')
   for(const [i,name] of ['Райффайзен БАНК','Sony Centre','iCenter'].entries())
    m.label([-6.59,.06,6.52][i],7.56,.24,[8.49,4.25,8.52][i],.827,name,i?'#f7f1e4':'#292323',i?'#613d33':'#ffce17',0,'glass')
   for(const u of [4.42,8.84])m.label(u,2.38,.22,4.04,.544,'ВТБ','#effaff','#153976',0,'glass')
  }
 }
 // The Moscow doors and the perpendicular parking spaces share the OSM
 // facade frame. Cars stop short of the retaining wall and stair rails.
 let squareFace
 function squareAxis(){
  return squareFace??=edge(district.blocks.find(b=>b[0]===101820195)[3],2)
 }
 function europaSquareDoor(){
  const f=squareAxis()
  return [...f.at(-8),f.a]
 }
 function europaParkingBay(){
  const f=squareAxis()
  return [...f.at(2.4,5.25),f.a+PI]
 }
 function terrace(ctx,f,base,l,r,top){
  face(ctx,f,base,m=>{
   const w=r-l
   m.tread(0,top-.94,1.15,w,1.88,2.3,0x743c32,7)
   m.flat(0,top+.006,1.15,w,2.3,0xad9285,21,w/2,1.15)
   const n=Math.ceil(w/1.04)
   for(let j=0;j<=n;j++){
    const u=w*(j/n-.5)
    m.box(u,top+.473,2.26,.046,.99,.046,iron)
    if(j<n)for(const d of [-1,1])m.beam([u,top+.453,2.26],[u+w/n/2,top+.453+d*.354,2.26],.025,iron)
   }
   for(const y of [.09,.91])m.box(0,top+y,2.26,w,.062,.064,iron)
   m.guard(0,2.26,w,.08,top+.95)
  },false,(l+r)/2)
 }
 function mallBay(m,u,width,y,variant,noCanopy=false){
  const x=u,A=width*.318,wa=A*2,plaster=0xe7ded0,brick=0x73483e
  band(m,x-width/2+.183,-1,0,.427,15.762,0x734038,.288)
  for(let j=0;j<4;j++)pane(m,x-width*.5+.194,j*3.911,.305,.491,.179,plaster)
  // Pale upper gallery with recessed dark rectangular openings.
  pane(m,x,11.353,.04,width-.426,3.39,plaster,11,width/3.5,1.111)
  pane(m,x,11.749,.072,width-.737,2.117,brick,7,width/3.5,.841)
  pane(m,x,12.062,.086,wa*1.022,1.595,plaster)
  pane(m,x,12.151,.128,wa*.933,1.418,0x202c34,27)
  band(m,x,13.835,.028,width-.414,.991,plaster,.268)
  for(const s of [-1,1])pane(m,x+s*(width*.5-.342),11.541,.126,.178,2.271,plaster)
  band(m,x,11.249,.03,width-.351,.296,plaster,.263)
  band(m,x,10.951,.031,width-.429,.302,0xbaa98c,.15)
  for(let j=-4;j<=4;j++)pane(m,x+j*width*.09,10.973,.192,.133,.263,plaster)
  for(let s of [-1,1]){
   band(m,x+s*(A+.212),2.815,.007,.449,6.631,plaster,.247)
   for(let j=0;j<9;j++)pane(m,x+s*(A+.212),3.676+j*.621,.256,.452,.037,0x907c66)
   band(m,x+s*(A+.199),3.131,.046,.638,.412,0xc0ad8e,.296)
   band(m,x+s*(A+.199),9.16,.029,.712,.281,0xc8b697,.275)
  }
  fan(m,x,9.279,.049,A,.858,0xaa8660)
  if(width<3.5)arch(m,x,9.279,.275,A+.164,1.022,.038,0xa48e79)
  arch(m,x,9.279,.265,A,.858,.493,plaster)
  band(m,x,9.782,.122,.489,.718,ivory,.222)
  pane(m,x,3.172,.081,wa,6.164,0xc6ab85)
  pane(m,x,3.963,.127,wa*.841,5.331,0x71443a)
  const [ink,paper]=[[0xf9d1a2,0x8e3020],[0xd8bba2,0x282e37],[0xe3ccac,0x385b56],[0xedcb96,0x62453c]][variant%4]
  // Painted tenant prints under the Roman arches, made from geometry.
  pane(m,x,4.049,.161,wa*.769,5.156,paper)
  for(const yy of [4.17,8.996])pane(m,x,yy,.172,wa*.689,.049,ink)
  for(let j=0;j<4;j++)pane(m,x,4.551+j*.23,.176,wa*(j===1?.543:.333),j===3?.147:.042,ink)
  m.label(x,8.633,.205,wa*.686,.404,'ЕВРОПА','#faf2d8','#342e33',0,'glass')
  switch(variant%4){
   case 0:
    disc(m,x,7.107,.179,A*.643,ink)
    disc(m,x,7.107,.197,A*.551,paper)
    for(let s of [-1,1])pane(m,x+s*.232,6.464,.218,.173,1.297,ink)
    break
   case 1:
    for(let s of [-1,1]){
     m.quad([x,6.153,.184],[x+s*A*.51,6.153,.184],[x+s*.203,7.672,.184],[x,7.672,.184],ink)
     m.beam([x+s*.154,7.309,.192],[x+s*.601,8.311,.192],.077,ink)
    }
    break
   case 2:
    for(let l=0;l<3;l++)arch(m,x,6.922+l*.331,.179,A*.524,.472,.099,ink)
    break
   default:
    for(let l=-1;l<=1;l++)pane(m,x+.338*l,6.176,.174,.193,1.874-.525*abs(l),ink)
  }
  curtain(m,x,y+.071,.059,wa+.53,2.919,5,2,0x7d9696,0x423e38)
  glassDoor(m,x,y+.068,.147,1.913,2.223,0x443c32,pale)
  if(!noCanopy){
   const f=(j,s)=>[x+s*A*.877,y+2.681+.837*cos(j*PI/14),.153+1.419*sin(j*PI/14)]
   for(let j=0;j<7;j++){
    m.quad(f(j,-1),f(j,1),f(j+1,1),f(j+1,-1),tint(0x35685e,1-.063*j))
    for(let s of [-1,1])m.tri(f(j,s),f(j+1,s),[x+s*A*.866,y+2.681,.147],0x275549)
   }
   pane(m,x,y+2.371,1.576,A*1.759,.319,0x294239)
   pane(m,x,y+2.393,1.587,A*1.703,.036,0xe6d6a0)
  }
 }
 function europe(ctx,p,t){
  const [x,z,a]=district.doors.mall,entry=axis(x,z,a),base=relief.grade(x,z),H=14.971
  const square=edge(p,2),[X,Z]=europaSquareDoor(),level=relief.grade(X,Z)-base+1.008
  const brand=(m,x,y,w,text,bg='#383637',ink='#fff7e6',h=.82,d=.344)=>m.label(x,y,d,w,h,text,ink,bg,0,'glass')
  function hotel(m,left,w,y){
    pane(m,left+w/2,-1,.064,w,16,0x643a32,7,w/3,5)
    pane(m,left+w/2,7.284,.103,w,7.68,0xead6ae,11,w/6,1.3)
    const n=Math.round(w/4.42),pitch=w/n
    for(let i=0;i<n;i++){
     const x=left+(i+.5)*pitch
     curtain(m,x,y,.133,pitch-.81,5.18-y,4,4,0x6da6aa,iron)
     for(let j=0;j<4;j++)curtain(m,x,5.69+2.42*j,.138,pitch-.71,1.19,5,1,0x77a4aa,steel)
     if(i<2)brand(m,x,y+2.76,pitch-.91,i?'РИВ ГОШ':'ОТЕЛЬ ЕВРОПА','#283939','#ffffed',.45)
    }
    screen(m,w,H,1.63)
    brand(m,0,H+.86,w*.84,'ОТЕЛЬ  ЕВРОПА')
  }
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L
   face(ctx,f,base,m=>{
    if(i===9)return bankWing(m,w,H,false,base)
    if(i===8){
     pane(m,0,-.939,0,w,H+.939,0x967753,11,w/7,H/7)
     for(let j=0;j<4;j++)curtain(m,-2.781+6.029*j,1.47,.055,4.712,11.741,4,6,0x808a84,steel)
     return
    }
    wall(m,w,H,0x855045,7)
    if(i===0){
     // Leninsky. Four advertising bays, directory, then the flat glass link.
     for(let j=0;j<4;j++)mallBay(m,-w/2+3.46+j*3.13,3.13,relief.grade(...f.at(-w/2+3.46+j*3.13))-base,j)
     for(const [j,label] of ['GUESS','LIME','MISS SIXTY','strellson',"COLIN’S"].entries())
       brand(m,2.928,10-j*1.12,2.316,label,'#623e37','#f5ede6',.59)
     band(m,-4.32,14.4,.01,16.04,.627,oat,.24)
     pane(m,-w/2+.92,11.343,.081,1.832,3.532,ivory,11)
     pane(m,-w/2+.92,12.046,.089,1.653,1.572,0x6a483e,7)
     pane(m,-w/2+.92,12.179,.101,1.391,1.248,0x212b32,27)
     for(let j=0;j<13;j++)pane(m,-4.32,H+.025+j*.123,.124,16.04,.043,0xa7aeb0)
     for(const [j,label] of ['MAAG','ЛЭТУАЛЬ','Спортмастер'].entries())
       brand(m,-9.86+5.25*j,H+.84,4.83,label)
    }else if(i===1||i===10){
     const sill=max(.084,sillGrade(m,0,.038,w-.345,base)+.188)
     curtain(m,0,sill,.038,w-.345,13.946-sill,3,8,0x7ca7b4,steel)
    }else if(i===2){
     const pitch=(w/2+4)/7
     for(let j=0;j<7;j++)mallBay(m,-4+(j+.5)*pitch,pitch,level-.063,j)
     band(m,11.88,14.41,.03,31.76,.54,oat,.21)
     for(const [j,label] of ['РИВ ГОШ','LIME','BORK','GUESS','COLIN’S'].entries())
       brand(m,-.6+j*6.28,H+.86,5.96,label)
     brand(m,-4+pitch/2,3.93,2.74,'YOGURTISSIMO','#493b2c','#fff0d9',.401)
    }else if(i===3){
     const n=7
     for(let j=0;j<n;j++){
       const u=(j+.5)*w/n-w/2
       if(j<3){
        const sill=max(-.96,sillGrade(m,u,.081,w/n-.86,base)+.14)
        curtain(m,u,sill,.081,w/n-.86,6.95-sill,4,5,0x61929d,iron)
       }
       else{
        for(let r=0;r<3;r++)curtain(m,u,2.19+r*3.56,.082,w/n-2.37,1.57,5,1,0x536874,steel)
        if(j===5)glassDoor(m,u,-.563,.142,2.41,2.48,iron,pale)
       }
     }
     brand(m,w*.284,2.24,5.11,'БИЗНЕС ЦЕНТР','#24463c','#ffdd8f',.487)
    }else if(i===5||i===4){
     const n=i===5?4:1
     for(let j=0;j<n;j++)mallBay(m,((j+.5)/n-.5)*w,w/n,relief.grade(f.x,f.z)-base,j+2,true)
    }
   })
   if(i===9){
    latch(ctx,f,-w*.2,.211,false)
    for(const j of [-2,-1,0,1,2]){
     const [u,v]=f.at(j*w/5,1.08)
     ctx.light(u,H-.53,v,4.36,0xffce81)
     ctx.light(u,6.83,v,4.07,0xffd0ae)
    }
   }
   if(i===8)face(ctx,f,base,m=>bankWing(m,15.867,H,true,base),false,-w*.5+7.933,.135)
   if(i===0||i===2){
    const l=i===0?-w/2:-4,r=i===0?3.81:w/2
    face(ctx,f,base,m=>screen(m,r-l,H,1.67),false,(l+r)/2)
   }
   if(i===2){
    const width=w/2-12
    terrace(ctx,f,base,-w/2,-11.9,level)
    terrace(ctx,f,base,-4.1,w/2,level)
    face(ctx,f,base,m=>hotel(m,-width/2,width,level),false,-12-width/2)
    // Winter terrace. Closed parasols and planters behind the rail.
    face(ctx,f,base,m=>{
     for(let j=0;j<6;j++){
      const u=-26+j*2.39
      m.box(u,level+.36,1.47,1.52,.715,.49,0x50342b,8)
      m.box(u,level+.737,1.47,1.59,.094,.54,snow,3)
      m.box(u,level+1.64,1.47,.044,2.11,.044,iron)
      m.cone(u,level+1.04,1.47,.21,.068,1.56,0xc3b39c,9)
      m.guard(u,1.47,1.56,.51,level+1)
     }
    })
   }
   if(i===3)latch(ctx,f,w*2/7,.217,false)
  })
  for(const [f,portal] of [[entry,'paris'],[axis(X,Z,square.a),'moscow']]){
   const raised=portal==='moscow'
   ctx.lineWall(...f.at(-4,.68),...f.at(4,.68),.15,3.8)
   face(ctx,f,relief.grade(f.x,f.z),m=>entranceModel(m,'mall',raised))
   ctx.spot(...f.at(0,.56),'enter','mall',f.a,portal)
   ctx.light(f.x+sin(f.a)*2.18,raised?3.82:2.81,f.z+cos(f.a)*2.18,8,0xffcf96)
  }
  face(ctx,entry,base,m=>{for(const s of [-1,1])m.guard(s*5.58,6.83,.065,7,.42)})
  ctx.projected(x,z,m=>{
   for(const side of [-1,1]){
    for(let i=0;i<7;i++){
     const u=side*5.58,v=3.33+i
     m.box(u,.209,v,.04,.39,.042,iron)
     for(const a of [-1,1])m.beam([u,.063,v+.5+a*.5],[u,.39,v+.5-a*.5],.022,iron)
     m.box(u,.405,v+.5,.039,.037,1,iron)
    }
    m.flat(side*7.64,.044,6.771,4.05,6.97,0x88928a,3,2,3)
   }
   for(let i=0;i<12;i++){
    const d=.5+i
    m.flat(0,.048,d,10.72,1,i%3?0x9c6e60:0x715355,21,5,1)
    for(const s of [-1,1])m.flat(s*4.86,.052,d,.17,1,0x473b3a)
   }
  },false,a)
  ctx.projected(square.x,square.z,m=>{
   for(let i=-1;i<=7;i++)m.flat(2.4+(i+.5)*2.62,.056,5.24,.083,5.01,0xd3cbb6)
  },false,square.a)
 }

 // Berlin atrium. The north annex and the covered connector are different
 // OSM rings. Keep the two shared party walls unadorned.
 function berlinGlass(ctx,p,t){
  const base=11.854,H=12.187
  section(ctx,p,t,base,H,(f,i)=>{
   if(i<2||i===3)return
   face(ctx,f,base,m=>{
    const sill=max(-.294,sillGrade(m,0,.169,f.L,base)+.157)
    // The Berlin connector has no opaque wall behind its glass.
    const [low]=streetFoot(m,0,.129,f.L,.08,base)
    pane(m,0,low-.088,.159,f.L+.012,sill-low+.098,slate,21,f.L/2,.32)
    curtain(m,0,sill,.169,f.L,H-.024-sill,8,7,0x71a1ae,steel)
    m.box(0,H,.007,f.L,.23,.676,slate)
    m.box(0,H+.14,.01,f.L+.07,.077,.707,snow,3)
    if(i===2){
     const y=max(.043,streetFoot(m,0,.38,3.01,.47,base)[1]+.045)
     stoneStep(m,0,y,.38,3.01,.47,slate,base)
     glassDoor(m,0,y,.244,2.733,2.63-y,steel,pale)
     m.box(0,2.919,.814,5.871,.324,1.949,steel)
     m.box(0,3.124,.823,5.921,.091,1.998,snow,3)
     m.label(0,3.76,.312,6.42,.918,'ЕВРОПА','#98cbe4','#213546',0,'glass')
    }
   })
   if(i===2)latch(ctx,f,0,.314)
  })
 }
 function berlin(ctx,p,t){
  const H=12.171,base=11.854,red=0xb45b45,roof=0x5c6371
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L,count=i%2?4:6,D=w/count
   face(ctx,f,base,m=>{
    wall(m,w,H,red,7)
    if(i===2){
     curtain(m,0,9,.147,w,2.819,26,2,0x859796,steel)
     return
    }
    pane(m,0,-1,.052,w,4.117,0xddd4bd,11,w/7,.567)
    for(let j=0;j<count;j++){
     const x=(j-(count-1)*.5)*D
     const g=relief.grade(...f.at(x))-base
     const col=(s,y,d=.241)=>[x+D*.5*s,y,d]
     if(i!==2){
      m.tri(col(-1,11.86),col(1,11.86),col(0,H+2.882),0xad5a42,7)
      for(let s of [-1,1]){
       m.beam(col(s,H-.053),col(0,H+2.874),.142,0xe2d2bd)
       m.quad(col(s,H-.057),col(0,H+2.877),col(0,H+2.877,-4.114),col(s,H-.057,-4.114),roof,25,2,2)
      }
      for(let r=-1;r<=1;r++)pane(m,x+r*.745,12.567,.251,.533,r?.893:1.524,pale)
     }
     const sill=max(g+.112,sillGrade(m,x,.114,D*.596,base)+.121)
     curtain(m,x,sill,.114,D*.596,2.44-sill,4,1,0x78949a,steel)
     fan(m,x,2.443,.121,D*.298,.467,0x586771)
     if(j%2===0)glassDoor(m,x,max(g+.058,sillGrade(m,x,.197,1.853,base)+.052),.197,1.853,2.184,steel)
     for(let q=0;q<2;q++){
      const y=3.639+q*3.926
      if(q){
       for(let k=-1;k<=1;k++){
        const X=x+D*.183*k
        pane(m,X,y,.119,D*.127,2.66,0xffddb4,-1)
        fan(m,X,y+2.66,.127,D*.0635,.326,0xffd9ab,-1)
       }
       continue
      }
      curtain(m,x,y,.109,D*.664,2.619,6,2,0x9ca5b4,0x644744)
      fan(m,x,y+2.622,.121,D*.331,.793,0x5a676a)
      arch(m,x,y+2.612,.166,D*.333,.793,.193,0x903b28)
      band(m,x,y-.111,0,D*.694,.118,ivory,.198)
      for(let s of [-1,1])pane(m,x+s*D*.112,y,.194,.085,3.271,0x6a4940)
     }
     band(m,x-D*.5+.321,3.12,.025,.413,8.967,0xdcbfaf,.244)
     for(let j=0;j<21;j++)pane(m,x-D*.5+.326,3.19+j*.417,.286,.455,.049,0x7d4835)
    }
   })
   if(i!==2)latch(ctx,f,(-.5+.5/count)*w,.272,false)
  })
  // The clock and illuminated programme occupy the cut corner between
  // the two rows of red gables at the west end of the cinema.
  const west=axis(p[0],p[1],(edge(p,0).a+edge(p,3).a)/2)
  const [wx,wz]=west.at(0,1.43)
  for(const h of [3.2,8.48,12.88])ctx.light(wx,h,wz,5.11,0xffbe88)
  face(ctx,west,base,m=>{
   m.box(0,6.22,-.91,4.01,12.46,2.21,red,7)
   m.tri([-2,12.12,.21],[2,12.12,.21],[0,14.96,.21],red,7)
   for(const s of [-1,1]){
    m.beam([s*2.08,12.1,.24],[0,15,.24],.181,ivory)
    for(let k=0;k<23;k++)pane(m,s*1.866,3.25+k*.389,.218,.36,.34,pale)
   }
   const sill=max(0,sillGrade(m,0,.24,3.53,base)+.131)
   curtain(m,0,sill,.24,3.53,2.5-sill,6,2,0x86b9c9,iron)
   fan(m,0,2.49,.253,1.768,.58,0x436873)
   arch(m,0,2.49,.299,1.77,.58,.21,pale)
   pane(m,0,3.43,.24,2.97,7.19,ivory)
   pane(m,0,3.59,.26,2.71,6.93,0x482725)
   m.label(0,9.42,.28,2.43,.81,'СИНЕМА ПАРК','#ffffef','#512624',0,'glass')
   m.label(0,8.22,.28,2.37,.79,'IMAX','#ffffef','#242435',0,'glass')
   m.label(0,7.02,.28,2.37,.79,'4DX','#ffffef','#512624',0,'glass')
   for(let j=0;j<2;j++){
    const y=3.79+j*1.35
    pane(m,0,y,.294,2.4,1.26,j?0x334a71:0x793d47)
    disc(m,.44,y+.83,.303,.31,0xffdb94)
    for(let k=-6;k<=6;k++)pane(m,k*.176,y,.316,.171,.41+.21*cos(k*8),0x212233)
   }
   for(const [r,c] of [[1.314,ivory],[1.209,brass],[1.143,iron],[.744,0x9e261c]])disc(m,0,12.23,.414-r*.058,r,c,36)
   for(const y of [4,7.77,10.48,13.43]){
    m.box(0,y,.518,2.52,.038,.071,0xffdeb4,-1)
    m.glow(0,y,.611,.781,0xffbc68)
   }
   for(let j=0;j<12;j++)disc(m,.978*sin(j*PI/6),12.23+.978*cos(j*PI/6),.428,.084,gold)
   for(const [a,r] of [[PI*13/30,1.01],[PI*6.217/6,.64]])m.beam([0,12.23,.451],[r*sin(a),12.23+r*cos(a),.451],.066,gold)
  })
  const f=edge(p,0)
  face(ctx,f,base,m=>hip(m,0,-14.327,H-.024,f.L-.011,28.648,4.217,roof),false)
 }

 // Театральная 34. Concave plan, rounded central elevation and mansard.
 function amber(ctx,p,t){
  const H=12.633,base=12.137,stucco=0xf5cc81,roof=0x524f4d
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L,front=i>=10&&i<=15,door=i===10||i===15
   face(ctx,f,base,m=>{
    wall(m,w,H,stucco)
    pane(m,0,-.373,.018,w,1.662,0xa75f4e)
    for(let h of [11.886,11.989,12.333]){
     if(h===11.989)pane(m,0,h,.248,w+.181,.138,pale)
     else band(m,0,h,.046,w+.181,.138,pale,.199)
    }
    if(door){
     const x=i===10?.43:-.43
     pane(m,x,-.222,.048,2.026,3.516,ivory)
     pane(m,x,-.227,.077,1.454,3.29,0x49312b,26)
     pane(m,x,2.365,.116,1.543,.165,ivory)
     if(i===10){
      pane(m,x,2.491,.093,1.41,.664,0x443630)
      for(let j=0;j<7;j++){
       const pt=(k,r)=>[x+r*cos(k*PI/7),2.602+r*sin(k*PI/7),.134]
       m.quad(pt(j,.552),pt(j+1,.552),pt(j+1,.602),pt(j,.602),0xb9a893)
       if(j>0)m.quad([x-.021,2.601,.138],[x+.021,2.601,.138],pt(j+.08,.548),pt(j-.08,.548),0x8a6c58)
      }
      for(const s of [-1,1]){
       pane(m,x+s*.368,.179,.106,.639,2.163,0x683728,26)
       for(let j=0;j<2;j++){
        pane(m,x+s*.366,.291+j*.958,.129,.474,.823,0x3f261c)
        pane(m,x+s*.366,.327+j*.958,.148,.414,.759,0x703e2d,26)
       }
       m.box(x+s*.092,1.112,.152,.04,.32,.073,brass)
      }
     }
     pane(m,x,4.027,.073,.891,6.171,0x9f9e97,17,1,3)
     band(m,x,3.861,.026,1.846,.164,pale,.212)
     for(let j=0;j<3;j++)pane(m,x,5.381+j*1.521,.102,1.048,.086,steel)
     for(let s of [-1,1])band(m,x+s*.695,3.967,.027,.161,6.587,pale,.126)
     if(i===15)m.label(.028,11.153,.103,3.753,.493,'РОССЕТИ','#c49b4f','#425061',0,'glass')
    }else{
     const n=max(1,Math.round(w/2.447))
     if(i===9){
      pane(m,0,-.339,.029,w,1.712,0x9a5142)
      pane(m,0,1.294,.047,w,.083,0x8a5244)
      for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5)
       pane(m,x,.292,.061,.561,.651,0x393336)
       for(let k=0;k<5;k++)pane(m,x,.311+.111*k,.077,.527,.044,0x74625a)
       if(j%2===0){
        pane(m,x,1.341,.106,.134,.137,0x86736a)
        pane(m,x,1.414,.122,.215,.23,0x8c9395,23)
       }
      }
     }
     if(i===12){
      // Three steps, a stepped white surround and the raised wreath.
      band(m,0,.197,.051,2.273,3.019,pale,.178)
      band(m,0,3.18,.082,1.197,.803,ivory,.174)
      band(m,0,3.934,.104,1.486,.099,pale,.217)
      disc(m,0,3.586,.271,.259,0xc0ad8e,16)
      disc(m,0,3.586,.287,.184,pale,14)
      pane(m,0,.329,.253,1.484,2.548,0xd1a07e,26)
      pane(m,0,2.396,.265,1.342,.385,0x403833)
      for(let j=-1;j<2;j++)m.beam([0,2.413,.298],[j*.549,2.774,.298],.043,0x70412a)
      for(let s of [-1,1]){
       m.box(s*.086,1.446,.294,.035,.327,.098,brass)
       m.box(s*1.221,.261,.781,.405,.847,1.268,0xa75f4e)
       m.box(s*1.221,.692,.781,.456,.085,1.279,0xae6e51)
      }
      for(let j=0;j<3;j++)m.tread(0,.274-j*.119,.382+j*.362,2.118,.128,.597,0xa29b8a,21)
     }
     for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(front&&i!==12){
       pane(m,x,.336,.043,1.01,.473,0x393336)
       for(let v=-3;v<=3;v++)pane(m,x+v*.143,.341,.068,.025,.468,0x79625c)
      }
      for(let r=i===12?1:0;r<4;r++){
       const y=1.346+r*2.693
       windowBay(m,x,y,.053,1.143,r===3?1.38:1.64,pale,30,front)
       if(r===3&&front){
        disc(m,x,y-.501,.114,.231,ivory,12)
        disc(m,x,y-.501,.136,.139,0xa9a088,12)
       }else if(r>0&&front){
        pane(m,x,y-.871,.066,1.248,.638,ivory)
        pane(m,x,y-.794,.087,1.104,.497,0xb4a68d)
       }
      }
      if(front)band(m,x-w/(2*n)+.037,1.139,.006,.11,10.741,0xd3c2a6,.117)
     }
    }
   })
   if(door)latch(ctx,f,i===10?.43:-.43,.123,i===10)
   if(i===12){
    latch(ctx,f,0,1.417,false)
    for(const j of [-1,1])ctx.lineWall(...f.at(1.221*j,.15),...f.at(1.221*j,1.41),.409,.742)
   }
  })
  // Both gables share the same ridge height with the curved roof section.
  for(const [i,d] of [[9,6.772],[16,6.522]]){
   const f=edge(p,i)
   face(ctx,f,base,m=>{
    hip(m,0,-d/2,H+.006,f.L+.286,d,2.907,roof)
    for(let s of [-1,1]){
     const x=f.L*.304*s
     m.box(x,H+1.018,-.955,1.261,2.113,2.043,0x67625e,10)
     windowBay(m,x,H+.223,.09,.873,1.239,ivory,16,false)
     hip(m,x,-.927,H+2.056,1.429,2.353,.392,roof)
    }
   })
  }
  ctx.job(-576.384,-630.892,m=>{
   const pt=(j,y,r)=>[r*sin(j*.094-.304),y,r*cos(j*.094-.304)]
   for(let j of [0,21])m.tri(pt(j,H-.039,10.503),pt(j,H-.039,4.116),pt(j,H+2.914,7.166),roof)
   for(let j=0;j<21;j++){
    m.quad(pt(j,H,10.503),pt(j+1,H,10.503),pt(j+1,H+2.914,7.166),pt(j,H+2.914,7.166),roof,25,.392,1.591)
    m.quad(pt(j,H,4.116),pt(j+1,H,4.116),pt(j+1,H+2.914,7.166),pt(j,H+2.914,7.166),0x484441,25,.216,1.892)
    for(let u of [.071,.477])if(j%6===1){
     const q=(t,x,r)=>pt(j+u+t,H+x,r)
     m.quad(q(0,.294,10.23),q(.312,.294,10.23),q(.312,.937,9.494),q(0,.937,9.494),0xb2c2ca)
    }
   }
  },false,-1.278,base)
 }


 // Морской бизнес-центр. Dark podium, white stone attic frames and
 // a glazed cylinder at the turn of the two converging streets.
 function sea(ctx,p,t){
  const base=12.268,H=20.377,stone=0xe7e5df,dark=0x332c2c
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L,n=max(1,Math.round(w/4.541))
   face(ctx,f,base,m=>{
    pane(m,0,-.673,0,w,H+.672,dark,10,w/4,H/5)
    curtain(m,0,4.963,.067,w,15.292,n*4,7,0x617b97,0x435775)
    for(let j=0;j<7;j++)pane(m,0,5.118+j*2.311,.121,w,.129,0x9ca5b3)
    for(let j=0;j<n;j++){
     const x=((j+.5)/n-.5)*w
     const sill=max(-.149,sillGrade(m,x,.058,w/n-.471,base)+.132)
     curtain(m,x,sill,.058,w/n-.471,4.725-sill,3,2,0x58717d,steel)
     if((i===2&&j===0)||(i===3&&j===n-1))glassDoor(m,x,relief.grade(...f.at(x))-base+.086,.177,2.411,2.541,steel,pale)
     if(i!==0&&i!==1&&!(i===2&&j===0||i===3&&j===n-1)){
      band(m,x,5.089,.052,w/n+.041,8.118,stone,.258)
      for(let r=0;r<3;r++)curtain(m,x,5.476+r*2.431,.369,w/n-.979,1.768,5,1,0x6a757c,steel)
     }
     band(m,x-w/(2*n)+.183,-.423,.013,.368,5.419,dark,.274)
    }
    band(m,0,4.263,.078,w,.87,0x453e36,.199)
    if(i===2)m.label(-w*.5+3.683,4.678,.311,6.818,.683,'МОРСКОЙ БИЗНЕС ЦЕНТР','#f6e8cd','#342f2b',0,'glass')
   })
   if(i===2||i===3)latch(ctx,f,(i===2?-1:1)*(w*.5-w/(2*n)),.235,i===2)
  })
  ctx.job(-591.984,-603.322,m=>{
   const radius=5.273
   for(let j=0;j<3;j++)m.cone(0,H+j*.769,0,radius,radius,.778,0xb7bdc1,32,10)
   m.cone(0,H+2.31,0,radius+.168,radius+.168,.178,snow,32,3)
   for(let j=0;j<32;j++){
    const pt=(i,h)=>[radius*sin(tau*i/32),H+h,radius*cos(tau*i/32)]
    m.beam(pt(j,2.442),pt(j,3.126),.049,pale)
    m.beam(pt(j,3.106),pt(j+1,3.106),.049,pale)
   }
  },false,0,base)
 }
 // Маяк and the small glazed lantern at the northern end.
 function beacon(ctx,p,t){
  const base=11.172,H=9.224,azure=0x738290,red=0xbe3026
  section(ctx,p,t,base,H,(f,i)=>{
   const w=f.L
   face(ctx,f,base,m=>{
    pane(m,0,-.596,.011,w,H+.598,azure,11,w/7,1.408)
    pane(m,0,H-1.536,.033,w,1.53,0xe4e5e1,11,w/7,.217)
    band(m,0,H,.044,w,.085,snow,.24)
    if(i===1||i===6){
     const n=i===1?10:15,L=w/n
     curtain(m,0,.387,.059,w-.083,7.648,n,6,0xc0caca,0x74633a)
     const x=i===1?6.897:-w*.5+3.212,y=relief.grade(...f.at(x))-base
     for(let s of [-1,1])band(m,x+1.462*s,y-.083,.121,.381,3.049,red,.447)
     band(m,x,y+2.632,.121,3.288,.388,red,.451)
     glassDoor(m,x,y+.012,.117,2.482,2.591,0x67583c,pale)
     const X=i===1?-4.244:4.772
     band(m,X,7.595,.094,9.221,1.08,0xe9e5d7,.399)
     m.label(X,8.127,.518,8.971,.928,'EUROSPAR','#b12f23','#eae8df',0,'glass')
     if(i===1){
      m.box(-.318,H+1.102,-.18,13.079,2.128,.48,0xb88992)
      m.label(-.318,H+1.112,.118,12.827,1.958,'kari   |   kari KIDS','#f5ddee','#af627a',0,'glass')
      m.label(-2.362,H+2.987,.027,6.634,1.524,'МАЯК','#253557','#ddd8cd',0,'glass')
      // Yellow verticals and the light cladding below the glazed lantern.
      const end=w*.5-1.397
      pane(m,end,.106,.157,2.685,H-.106,0xcacdd0,11,.58,2.1)
      for(let j=0;j<3;j++){
       pane(m,end-.782+j*.364,.122,.179,.221,8.58,j===1?0x314967:0xe9bc50)
      }
      for(let j=0;j<7;j++)pane(m,end,.17+j*1.252,.183,2.682,.047,0x928e87)
      band(m,0,3.126,.111,w-.183,.214,0xb08d63,.113)
      for(const u of [-6.91,-3.91]){
       const sill=max(.235,sillGrade(m,u,.195,2.126,base)+.074)
       for(const s of [-1,1])pane(m,u+s*1.2,.094,.201,.286,2.973,red)
       pane(m,u,2.831,.206,2.741,.265,red)
       pane(m,u,sill,.195,2.126,2.795-sill,0x8a9ba8,17)
       pane(m,u,sill+.019,.205,.048,2.737-sill,0xbda577)
       for(const s of [-1,1])pane(m,u+s*.159,1.119,.221,.042,.487,ivory)
      }
      for(let j=0;j<4;j++)pane(m,-.16+1.317*j,.179,.138,1.141,2.716,[0xdeb05d,0xcacdd1,0x536e9f,0x8b4960][j])
     }else{
      pane(m,-1.139,2.597,.136,7.619,5.201,0xa83149)
      m.label(-1.138,6.946,.164,7.218,1.241,'BALTMAXIMUS','#e8e4de','#b12946',0,'glass')
      for(let j=0;j<6;j++)pane(m,-1.139,3.523+j*.322,.181,j%2?3.15:5.358,.151,ivory)
     }
     for(let j=0;j<n;j++)band(m,(j-(n-1)*.5)*L,.012,.124,.082,7.785,0x936e41,.027)
    }else if(i===2||i===3){
     const n=floor(w/4.531)
     for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      pane(m,x,0,.059,3.805,6.701,0xc4a283,11,.596,1)
      for(let r=0;r<2;r++)curtain(m,x,2.164+r*2.114,.117,2.384,1.263,3,1,0x7d8b8b,steel)
     }
    }
   })
   if(i===1||i===6)latch(ctx,f,i===1?6.897:-w*.5+3.212,.55,i===1)
  })
  ctx.job(-492.329,-561.96,m=>{
   m.cone(0,H-.084,0,2.938,2.938,2.26,0xe3e6e5,24,11)
   m.cone(0,H+2.174,0,3.045,3.045,.187,0x57483a,24)
   const pt=(j,k)=>[2.894*sin(j*tau/16)*cos(k*PI/12),H+2.346+2.667*sin(k*PI/12),2.894*cos(j*tau/16)*cos(k*PI/12)]
   for(let j=0;j<16;j++)for(let k=0;k<6;k++){
    m.quad(pt(j,k),pt(j+1,k),pt(j+1,k+1),pt(j,k+1),j%3?0x516374:0x738399)
    const edge=(q,s)=>{
     const [x,y,z]=pt(j,q),angle=j*tau/16
     return [x+s*.056*cos(angle),y,z-s*.056*sin(angle)]
    }
    m.quad(edge(k,-1),edge(k,1),edge(k+1,1),edge(k+1,-1),ivory)
    if(k===2)m.beam(pt(j,k),pt(j+1,k),.086,ivory)
   }
  },false,0,base)
 }

 function north(ctx,id,k,n,p,t){
  switch(id){
   case 128027854: business(ctx,p,t);return true
   case 55978585: railway(ctx,p,t);return true
   case 128027856: link(ctx,p,t);return true
   case 128027853: passage(ctx,p,t);return true
   case 161274858: chapel(ctx,p,t);return true
   case 58651399: clover(ctx,p,t);return true
   case 99248192: oceanHouses(ctx,p,t);return true
   case 148445792: oceanShops(ctx,p,t);return true
   case 101820195: europe(ctx,p,t);return true
   case 220227707: berlin(ctx,p,t);return true
   case 461629060: berlinGlass(ctx,p,t);return true
   case 102523048: amber(ctx,p,t);return true
   case 148061757: sea(ctx,p,t);return true
   case 77806551: beacon(ctx,p,t);return true
   default:return false
  }
 }
 return {north,victorySquare,motherRussia,memorialGarden,europaSquareDoor,europaParkingBay}
})()
