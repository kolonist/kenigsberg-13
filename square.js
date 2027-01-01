'use strict'
// Public silhouettes from the north edge of the square and market.
// Keep the urbanBlock collision edges, sill elevations and locked door anchors.
const square=(()=>{
 const fog=0xd4d8db,ecru=0xe6e1d3,pale=0xf7f0db,
       dark=0x242f32,steel=0x52575a,gilt=0xb08e58
 function build(ctx,id,n,p,t,design){
  let longest=0,front
  const H=.34+n*(n===1?3.62:2.68)
  const frames=[]
  ctx.corners(p,(x,z,u,v,L,rot)=>{
   const a=rot+PI,C=cos(a),S=sin(a),cx=(x+u)*.5,cz=(z+v)*.5
   function at(x,d=0){return [cx+x*C+d*S,cz-x*S+d*C]}
   const f={x:cx,z:cz,L,a,at}
   if(L>longest){longest=L;front=f}
   frames.push(f)
   ctx.lineWall(x,z,u,v,.063,H)
  },true)
  const base=relief.grade(front.x,front.z)
  const campus=design===technical||design===faculty||design===arena||design===gymnasium
  const face=(f,fn)=>ctx.job(f.x,f.z,m=>{
   const office=m.office
   if(campus)m.office=true
   fn(m)
   m.office=office
  },false,f.a,base)
  function roof(h=H){
   ctx.job(front.x,front.z,m=>{
    m.at()
    const pos=(p,i)=>[p[i],h,p[i+1]]
    if(t.length)for(let i=0;i<t.length;i+=6)m.tri(pos(t,i),pos(t,i+2),pos(t,i+4),fog,3)
    else for(let j=2;j<p.length-2;j+=2)m.tri(pos(p,0),pos(p,j),pos(p,j+2),fog,3)
   },false,0,base)
  }
  design({id,H,frames,base,face,roof,front})
  ctx.spot(...front.at(0,.47),'locked',undefined,front.a)
 }
 function pane(m,x,y,d,w,h,c,t=0,U=1,V=1){
  m.quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d],[x-w/2,y+h,d],c,t,U,V)
 }
 function gate(m,x,g,z,w,k=steel,glass=true){
  pane(m,x,g-.069,z,w+.14,2.369,dark)
  for(const s of [-1,1]){
   const X=x+s*w*.25
   pane(m,X,g+.023,z+.026,w*.5-.036,2.181,k)
   pane(m,X,g+.172,z+.047,w*.5-.181,1.929,0x84959a,glass?17:26)
   if(glass)pane(m,X,g+.886,z+.063,w*.5-.076,.092,k)
   for(let h of [.932,1.264])m.box(x+s*.104,g+h,z+.102,.038,.049,.103,gilt)
   m.box(x+s*.104,g+1.086,z+.167,.039,.368,.043,gilt)
  }
 }
 function strip(m,x,y,z,w,h,k,depth=.159,covered=false){
  if(z>0)return m.box(x,y+h/2,z+depth*.5,w,h,depth,k)
  // Omit the back buried inside the wall. Keep the two returns so the
  // reveals cast shadows and still register as solid near the pavement.
  const a=x-w/2,b=x+w/2,d=z+depth
  pane(m,x,y,d,w,h,k)
  m.quad([b,y,d],[b,y,z],[b,y+h,z],[b,y+h,d],tint(k,.67))
  m.quad([a,y,z],[a,y,d],[a,y+h,d],[a,y+h,z],tint(k,.82))
  if(!covered)m.flat(x,y+h,z+depth*.5,w,depth,tint(k,1.18))
  if(y>.06)m.flat(x,y,z+depth*.5,w,depth,tint(k,.67))
 }
 function glazing(m,x,y,z,w,h,k=0x98b3b7,count=4){
  pane(m,x,y,z,w,h,k,17,1,1)
  for(let i=1;i<count;i++)pane(m,x+(i/count-.5)*w,y,z+.016,.037,h,steel)
 }

 // A recessed opening, the lower reveal and its sill cost eight triangles.
 function lightwell(m,x,y,w,h,t=30,d=0,k=0xefe9e1,trim=0xb6b8b2){
  pane(m,x,y-.067,d+.016,w+.146,h+.147,dark)
  pane(m,x,y,d+.032,w,h,k,t)
  m.flat(x,y,d+.101,w+.18,.176,trim)
  pane(m,x,y-.078,d+.189,w+.18,.079,trim)
 }
 function wall(m,w,H,k,t=11,foot=0x5c5b59,b=.54){
  pane(m,0,-2.018,0,w+.006,H+2.018,k,t,w/6,H/6)
  pane(m,0,-2.016,.012,w,b+2.016,foot,21,w/4,.46)
  strip(m,0,H-.139,-.143,w+.03,.141,steel,.31,true)
  m.flat(0,H+.005,.012,w+.06,.344,fog,3)
 }
 function steps(m,x,g,w,n=2){
  for(let i=0;i<n;i++)m.tread(x,g-.105+i*.083,.194,w-.129*i,.34+i*.083,.55+(n-i)*.358,0x888481,21)
 }
 function eave(m,x,y,w,d,k){
  m.box(x,y,d*.45,w,.168,d+.02,k)
  m.box(x,y+.107,d*.45,w+.02,.057,d+.03,fog,3)
  m.box(x,y-.092,.24,.42,.038,.159,0xffdb9e,-1)
  m.glow(x,y-.138,.296,.44,0xffc88a)
 }

 // Arched frame in front of a window with a separate transom.
 function arch(m,x,y,d,w,h,b=.49,k=ecru){
  const n=w<1.2?6:8
  const pt=(i,r,z)=>[x+w*.5*r*cos(i*PI/n),y+h+b*r*sin(i*PI/n),z]
  pane(m,x,y,d,w,h,0x93a5b2,17)
  for(let i=0;i<n;i++){
   m.tri([x,y+h,d],pt(i,1,d),pt(i+1,1,d),0x526372)
   m.quad(pt(i,1,d+.034),pt(i+1,1,d+.034),pt(i+1,1.139,d+.034),pt(i,1.139,d+.034),k)
  }
  for(let s of [-1,1])pane(m,x+s*(w/2+.033),y,d+.012,.075,h,k)
  pane(m,x,y,d+.046,.055,h+b,pale)
  pane(m,x,y+h-.03,d+.026,w,.074,pale)
  m.flat(x,y,d+.061,w+.224,.195,ecru)
 }
 function roundel(m,x,y,d,r,k){
  const point=(i,R)=>[x+R*sin(i*PI/8),y+R*cos(i*PI/8),d]
  for(let i=0;i<16;i++){
   m.tri([x,y,d],point(i,r),point(i+1,r),0x33404a,16)
   m.quad(point(i,r),point(i+1,r),point(i+1,r+.086),point(i,r+.086),k)
  }
  pane(m,x,y-r,d+.025,.051,r*2,k)
  pane(m,x,y-.026,d+.025,r*2,.051,k)
 }
 // Brick exhibition hall. Two low wings flank each end of the long
 // high nave. The western plaza faces edge 13 of the OSM polygon.
 function exhibition({face,frames,front,base,roof}){
  const h=6.625,high=10.481,red=0xc97558
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,h,red,7,0x535156,.573)
   if(f===front){
    for(let s of [-1,1]){
     for(let j=0;j<5;j++)lightwell(m,s*(12.417+j*1.453),3.782,1.06,1.09,16,.012)
     for(let j=0;j<3;j++)lightwell(m,s*(13.192+j*2.293),1.062,1.394,1.283,31,.026)
     strip(m,15.779*s,5.319,-.039,8.868,.107,0xa3583d,.271)
    }
    return
   }
   if(i===2||i===10)return
   for(let j=0,n=Math.round(w/2.746);j<n;j++){
    const x=(j-(n-1)*.5)*w/n,g=relief.grade(...f.at(x))-base
    lightwell(m,x,g+.987,1.556,1.26,16)
    lightwell(m,x,4.234,1.352,1.186,29)
    pane(m,x,5.458,.041,1.592,.113,0xe5ccac)
   }
  })
  face(front,m=>{
   const w=22.311,d=69.639
   m.box(.187,high/2,-d/2+.011,w,high,d,red,7,5)
   for(let s of [-1,1]){
    let x=.187+s*w/2
    m.quad([x,high,-d],[x,high,0],[.187,high+.232,0],[.187,high+.232,-d],fog,3,23,4)
    for(let j=1;j<27;j++){
     let z=-d*j/27
     m.quad([x,high+.022,z],[x,high+.022,z+.062],[.187,high+.256,z+.062],[.187,high+.256,z],0x819398)
    }
   }
   m.box(.187,high,0,w+.368,.236,.493,0x874c3b)
   m.tri([-10.17,high,.017],[10.49,high,.017],[.187,high+.236,.017],red,7)
   // Window headers in stone, and alternating piers of the tall hall.
   for(let j=-6;j<=6;j++){
    let x=.183+j*1.567
    strip(m,x,3.319,-.038,.86,3.907,dark,.239)
    glazing(m,x,3.522,.216,.758,3.512,0x897f73,2)
    pane(m,x,5.243,.247,.759,.044,steel)
    strip(m,x,7.196,-.032,1.067,.106,0x885240,.367)
    lightwell(m,x,7.942,.848,1.671,16,.022)
    strip(m,x,9.694,-.044,1.104,.104,0x8c4c3b,.293)
   }
   for(let s of [-1,1]){
    const sill=max(.315,sillGrade(m,s*6.166,.064,8.642,base)+.156)
    glazing(m,s*6.166,sill,.064,8.642,2.533-sill,0x7d8e91,9)
    strip(m,s*6.166,2.663,-.066,8.72,.628,dark,.48)
   }
   gate(m,0,.138,.093,1.972,dark)
   steps(m,0,0,3.163)
   eave(m,0,2.651,4.126,.942,steel)
   // The centre marker projects above the entrance while the gable stays bare.
   m.box(0,3.126,.302,4.14,.819,.372,0xcac9c6)
   m.label(0,3.111,.497,3.69,.583,'ЭПИЦЕНТР','#334d70','#d0d0c8',0,'office')
   for(let s of [-1,1]){
    pane(m,s*6.124,2.839,.432,7.981,.262,0x484658)
    for(let i=0;i<5;i++)pane(m,s*(3.52+1.24*i),2.921,.438,.986,.067,0xe3d7c6)
    pane(m,s*4.183,.173,.147,1.513,2.264,0xb6382e)
    for(let i=0;i<3;i++)pane(m,s*4.183,.887+.221*i,.156,1.116,.068,0xf0d6b7)
   }
  })
  for(let i of [2,10])face(frames[i],m=>{
   const w=frames[i].L
   strip(m,0,5.889,-.14,w+.144,4.518,red,.296)
   for(let j=0;j<17;j++){
    const x=(j-8)*w/17
    lightwell(m,x,7.32,1.041,2.064,16,.158)
    if(i===2&&j%3===0)lightwell(m,x,2.242,1.216,1.517,30,.02)
   }
  })
 }
 // Akropol. The double glass lift shaft stands at the south-east corner.
 function gallery({frames,front,face,base,roof,H}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,publicSide=i===12||i===15
   wall(m,w,H,0x64686a,10,0x63473f,.552)
   if(w<6){
    if(w>2.65){
     const sill=max(.513,sillGrade(m,0,.055,w-.212,base)+.142)
     glazing(m,0,sill,.055,w-.212,H-.409-sill,0x839fa9,3)
     for(let q=1;q<9;q++)pane(m,0,q*1.996,.088,w-.102,.045,0xaab8b7)
    }
    return
   }
   pane(m,0,12.67,.022,w,H-12.879,0xe3e5e5,11,w/7,.931)
   for(let y of [12.482,15.668,H-.407])strip(m,0,y,-.066,w+.066,.173,0xb7bdc2,.247)
   if(!publicSide){
    for(let j=0;j<7;j++)glazing(m,0,1.311+j*2.454,.036,w*.822,1.391,0x7d8b8d,Math.round(w*.455))
    return
   }
   for(let j=0,n=Math.round(w/.827);j<n;j++){
    const x=(j/n-.5)*w
    pane(m,x,4.629,.032,.066,7.821,0x383e41)
    pane(m,x+.065,4.629,.059,.06,7.821,0x969da4)
   }
   for(let y of [7.23,9.957])pane(m,0,y,.041,w,.066,0x333333)
   const sill=max(.423,sillGrade(m,0,.031,w-.161,base)+.138)
   glazing(m,0,sill,.031,w-.161,4.14-sill,0x9caba8,Math.round(w/.872))
   pane(m,0,2.351,.061,w,.055,0x242a33)
   for(let j=0,n=Math.round(w/2.63);j<=n;j++){
    const x=(w-.436)*(j/n-.5)
    if(f===front&&(Math.abs(x)<1.02||Math.abs(x-3.691)<1.14))continue
    // Brick fins taper towards their outer arrises.
    const point=(s,y,d)=>[x+s*(d>.3?.122:.263),y,d]
    for(const s of [-1,1])m.quad(point(s,-.56,.04),point(s,-.56,.442),point(s,4.16,.442),point(s,4.16,.04),s<0?0x9c5e51:0x75463b,7,.31,2.1)
    pane(m,x,-.56,.442,.244,4.72,0xaa7165,7,.28,2.1)
   }
   strip(m,0,4.159,-.037,w+.111,.537,0x8a8886,.504)
   pane(m,0,4.231,.477,w+.096,.381,0x847673,7,w/3,.19)
   if(f===front){
    const W=w*.443,x=-w*.178
    for(let j=0;j<3;j++){
     glazing(m,x,10.471+j*2.243,.065,W,1.972,0x9cb3c3,17)
     strip(m,x,10.238+j*2.243,-.064,W,.217,fog,.291)
    }
    for(let s of [-1,1]){
     const X=s<0?3.691:15.241
     const plinth=max(-.048,sillGrade(m,X,.444,2.482,base)+.122)
     m.box(X,(H+plinth)/2,.093,2.482,H-plinth,.702,0x34565d,17,5)
     const bottom=max(.341,sillGrade(m,X,.461,2.123,base)+.12)
     glazing(m,X,bottom,.461,2.123,H-.418-bottom,0x8ab4c2,3)
     for(let j=0;j<9;j++)pane(m,X,j*2.027+.551,.489,2.189,.071,0xc3d1d2)
     for(let j=0;j<3;j++){
      const y=bottom+.345+j*2.035
      pane(m,X,y,.491,1.868,1.346,0x6e929f,27)
      pane(m,X,y+1.329,.497,1.868,.066,0xcdd1cf)
     }
     for(let u of [-1,1])strip(m,X+u*1.154,.187,.417,.098,H-.321,0xaab8b7,.114)
     m.box(X,H-.13,.149,2.497,.341,.801,ecru)
    }
    gate(m,0,max(.13,sillGrade(m,0,.107,1.861,base)+.042),.107,1.861,dark)
    steps(m,0,0,5.863)
    // Brick plinth and the visible plate of the raised walkway.
    for(const s of [-1,1]){
     const length=w*.5-2.95,x=s*(2.95+length*.5)
     pane(m,x,-.45,.38,length,.883,0x8d6454,7,length/2,.27)
     for(const y of [.51,1.07])pane(m,x,y,.392,length,.038,0xaaa19b)
     for(let j=0;j<=8;j++)pane(m,x+length*(j/8-.5),.426,.402,.033,.699,0x9c9b95)
    }
    for(let i=-1;i<=1;i++){
     pane(m,i*1.62,1.267,.067,1.46,.717,0xa8834c,16)
     pane(m,i*1.62,2.546,.067,1.46,1.446,0x67949f,17)
    }
    // Original seasonal window graphics, two faded panels beside the lifts.
    for(let j=0;j<2;j++){
     const x=-4.362+4.183*j
     strip(m,x,5.787,-.018,3.959,2.257,j?0x853331:0xbd8f3d,.205)
     for(let t=0;t<6;t++)m.tri([x,6.927,.203],[x+.931*cos(t*PI/3),6.927+.931*sin(t*PI/3),.203],[x+.861*cos(t*PI/3+.165),6.927+.861*sin(t*PI/3+.165),.203],ecru)
    }
   }else{
    const g=relief.grade(...f.at(0))-base
    steps(m,0,g,3.428)
    gate(m,0,max(g+.171,sillGrade(m,0,.084,2.153,base)+.042),.084,2.153,steel)
    strip(m,10.901,4.316,-.142,1.772,11.115,0xa33536,.403)
    for(let j=0;j<8;j++){
     const y=4.691+j*1.357
     pane(m,10.544,y,.271,.737,.061,ecru)
     pane(m,10.131,y,.271,.053,.545,ecru)
     pane(m,10.981,y+.498,.271,.659,.055,ecru)
    }
   }
  })
 }
 // A covered hall between two shopping arcades. The survey height estimate
 // treated three of the retail strips as apartment towers. Their long roof
 // lines and lower eaves can be seen end-on from Baranova.
 function marketRow({id,frames,face,front,roof}){
  const shed=id===494080835,inner=id===149099500,outer=id===149099505,
        middle=id===149099508,west=id===149099510
  const h=shed?3.871:inner?3.011:outer?5.82:middle?6.316:west?5.628:4.7
  const main=frames[shed?0:inner?1:outer?3:middle?2:west?4:1]
  const tiles=inner?0x716966:west?0x61717a:0xaa5041
  roof(h)
  if(outer)face(main,m=>{
   const points=frames.map(f=>{
    let [x,z]=f.at(f.L/2)
    return [(x-main.x)*cos(main.a)-(z-main.z)*sin(main.a),h-.066,(x-main.x)*sin(main.a)+(z-main.z)*cos(main.a)]
   })
   const A=[27.248,h+2.015,-3.18],B=[-26.663,h+2.015,-3.18],C=[-26.663,h+2.015,-39.09],D=[17.387,h+2.015,-39.09]
   const centre=[C,B,A,A,B,C,D,D]
   for(let j=0;j<8;j++){
    const k=(j+1)%8
    if(centre[j]===centre[k])m.tri(points[j],points[k],centre[j],tiles,25)
    else m.quad(points[j],points[k],centre[k],centre[j],tiles,25,frames[j].L/2,1.806)
   }
   for(let [x,z] of [[A,B],[B,C],[C,D]])m.beam(x,z,.154,tiles)
  })
  else face(main,m=>{
   const w=main.L*.5+(west?3.018:.065),d=shed?16.54:inner?4.08:middle?10.04:west?5.96:6.472,
         x=west?3.018:0,y=h+(inner?.75:shed?1.371:2.328),z=-d/2
   for(let s of [-1,1]){
    let Z=z+s*d/2
    m.quad([x-w,h-.033,Z],[x+w,h-.033,Z],[x+w,y,z],[x-w,y,z],tiles,shed?10:25,w*.663,d*.208)
    const X=x+w*s
    m.tri([X,h-.049,0],[X,h-.049,-d],[X,y,z],shed?0x9e8d76:0xc9ac8a,11)
   }
   strip(m,x,y-.029,z-.119,2*w,.176,0xd4cdc0,.238)
   if(shed){
    for(let j=-13;j<=13;j++){
     const x=j*3.721
     m.quad([x-.056,y+.066,z],[x+.056,y+.066,z],[x+.056,h+.029,0],[x-.056,h+.029,0],0xe9e5d1)
     m.quad([x-.056,y+.066,z],[x+.056,y+.066,z],[x+.056,h+.029,-d],[x-.056,h+.029,-d],0xe9e5d1)
    }
   }
  })
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,old=!inner&&!shed&&f===main
   const streetRow=old&&id===149099496
   wall(m,w,h,streetRow?0xe4c891:old?0xc27b57:outer?0xe0c284:0xc5ac87,old&&!streetRow?7:11,0x514b44,.389)
   if(streetRow)pane(m,0,.078,.082,w,.512,0x944837,7,w/3,.19)
   if(w<2.391)return
   if(west&&w>8){
    pane(m,0,.411,.013,w,h-.432,0xa2543c,7,w/3,h/2)
    pane(m,0,h-.257,.023,w,.121,steel)
   }
   const bays=Math.round(w/(shed?3.423:2.663)),b=w/bays
   for(let j=0;j<bays;j++){
    let x=b*(j+.5-bays/2)
    if(f!==front||Math.abs(x)>1.285){
     if(j%4===0||inner){
      pane(m,x,.206,.029,b-.211,2.183,0x675e55,10)
      for(let q=1;q<=7;q++)pane(m,x,.118+q*.298,.064,b-.234,.025,0x3f3c39)
     }else glazing(m,x,.39,.029,b-.189,2.013,0x788782,3)
    }
    if(h>4)lightwell(m,x,h-2.147,b*.569,1.463,29,.009)
    if(shed||old){
     pane(m,x,2.596,.034,b-.057,.355,j%3===0?0x8d3f32:0x46584f)
     if(j%3===1&&shed)m.box(x,2.501,.178,.391,.052,.291,0xf6d8a4,-1)
    }
   }
   if(streetRow){
    for(let j=0;j<bays;j++){
     let x=b*(j+.5-bays/2)
     pane(m,x,2.539,.106,b-.147,.37,j%3?0x266b59:0x894834)
     if(j%2)pane(m,x,2.682,.12,b*.665,.068,0xf5df9a)
     pane(m,x-b*.5,.34,.112,.166,h-.452,0xc17f57)
    }
   }else if(old)strip(m,0,2.698,-.02,w+.04,.329,0x2d655c,.247)
   if(shed||inner)strip(m,0,2.487,-.087,w+.079,.116,0x4f4946,.654)
   if(f===front){
    gate(m,0,.102,.069,1.862,steel)
    steps(m,0,0,2.849,1)
    if(!inner&&!shed)eave(m,0,2.772,3.281,.683,steel)
   }
  })
 }
 // Meet the inset roof edges on the angle bisectors, including returns.
 // The back of each roof strip closes it against the flat inner membrane.
 function slope(m,frames,i,h,d,r,k){
  const f=frames[i],w=f.L*.5
  const dx=s=>Math.max(-2.01,Math.min(2.01,Math.tan((frames[(i+s+frames.length)%frames.length].a-f.a)/2)))
  const a=-w-d*dx(1),b=w-d*dx(-1)
  if(a>=b)return
  m.quad([-w,h-.057,0],[w,h-.057,0],[b,h+r,-d],[a,h+r,-d],k,25,w*.954,d*.488)
  m.quad([a,h-.06,-d],[b,h-.06,-d],[b,h+r,-d],[a,h+r,-d],steel,10,w,1)
  for(const [x,X] of [[-w,a],[w,b]])m.tri([x,h-.044,0],[X,h-.044,-d],[X,h+r,-d],k,25)
 }
 // Sovetsky Prospekt 1. The street entrance has five bronze-framed openings.
 // The older sculpted portal is around the corner, behind the fountain.
 function sovietsky(m,w,h){
  const sandstone=0xc6b79f,rim=0x5b524b,bronze=0x94734a
  wall(m,w,h,0xe9e3d6,6,0x897c70,1.083)
  strip(m,0,1.062,.021,w,.085,sandstone,.094)
  for(const y of [4.191,9.744,12.254])strip(m,0,y,.003,w,.106,ecru,.147)
  strip(m,0,h-.362,.02,w+.52,.342,ecru,.861)
  m.flat(0,h+.033,.41,w+.599,.998,fog,3)
  // Twenty-three axes and a hipped red roof behind the projecting cornice.
  const r=w/2,d=2.84
  m.quad([-r,h+.074,.449],[r,h+.074,.449],[r-d,h+3.036,-d],[-r+d,h+3.036,-d],0xd8744c,25,w*.98,1.58)
  m.quad([-r+d,h+3.036,-d],[r-d,h+3.036,-d],[r-d,h,-d],[-r+d,h,-d],0x773b2a,25)
  for(const sign of [-1,1]){
   m.tri([r*sign,h+.074,.449],[(r-d)*sign,h+3.036,-d],[r*sign,h,-d],0xa35038,25)
   m.tri([r*sign,h,-d],[(r-d)*sign,h+3.036,-d],[(r-d)*sign,h,-d],0x773b2a,25)
  }
  for(const j of [-7,-2,4,8]){
   const x=j*w/23
   m.quad([x-.31,h+.92,-.519],[x+.31,h+.92,-.519],[x+.31,h+1.424,-1.072],[x-.31,h+1.424,-1.072],0x909497,16)
  }
  for(let j=-11;j<=11;j++){
   const x=j*w/23
   if(Math.abs(j)>3){
    lightwell(m,x,.187,.812,.569,16,.049)
    for(let i=0;i<3;i++)pane(m,x,.302+.142*i,.112,.813,.029,steel)
   }
   for(let r=Math.abs(j)<=3?1:0;r<4;r++){
    const y=1.932+2.722*r
    pane(m,x,y-.08,.051,1.017,1.865,0x998874)
    pane(m,x,y,.069,.94,1.747,pale)
    pane(m,x,y+.066,.085,.815,1.606,0x899ca1,16)
    pane(m,x,y,.107,.064,1.724,pale)
    for(const dy of [.575,1.119])pane(m,x,y+dy,.114,.927,.049,pale)
    pane(m,x,y-.064,.111,1.06,.076,pale)
   }
  }
  // Deep dark reveals, horizontal bars, and the blue and gold university crest.
  pane(m,0,-.071,.102,11.771,4.664,0x211c1a)
  for(let i=-2;i<=2;i++){
   const x=i*2.293
   const doors=Math.abs(i)===1
   pane(m,x,.049,.142,2.153,4.282,0x443f39)
   glazing(m,x,.211,.16,1.914,3.988,0x3c4748,4)
   if(doors){
    gate(m,x,.217,.227,1.806,rim)
    // Paired directory boards fixed to the transoms.
    pane(m,x,2.619,.243,1.69,1.491,0x72685a)
    pane(m,x,2.659,.253,1.61,1.411,0xebe4d7)
    for(let j=0;j<12;j++)pane(m,x,2.79+.1*j,.264,j===11?.839:1.425,.029,j===11?0x8e573d:0x81796f)
   }else if(i){
    for(let j=2;j<=7;j++)pane(m,x,.526*j,.199,1.923,.046,steel)
    pane(m,x,.207,.226,1.924,.848,sandstone)
    pane(m,x,1.053,.237,1.975,.069,bronze)
   }
   for(const s of [-1,1]){
    strip(m,x+s*1.075,.034,.13,.136,4.427,rim,.417)
    pane(m,x+s*1.075,.045,.557,.043,4.363,bronze)
    pane(m,x+s*.977,.193,.342,.071,4.057,0x89857b)
    pane(m,x+s*1.027,.058,.489,.048,4.232,dark)
   }
   strip(m,x,4.221,.158,2.164,.147,rim,.374)
   pane(m,x,4.295,.543,2.123,.042,bronze)
   pane(m,x,4.357,.715,.258,.081,steel)
   pane(m,x,4.357,.729,.203,.043,0xffe6bb,-1)
  }
  strip(m,0,4.439,.069,11.889,.492,ecru,.526)
  m.label(0,4.698,.606,11.623,.49,'КАЛИНИНГРАДСКИЙ ГОСУДАРСТВЕННЫЙ ТЕХНИЧЕСКИЙ УНИВЕРСИТЕТ','#ffc342','#554632',0,'glass')
  pane(m,0,.354,.24,1.896,3.823,ecru)
  for(const s of [-1,1]){
   pane(m,s*6.307,1.444,.064,.645,1.544,bronze)
   for(let j=0;j<6;j++)pane(m,s*6.307,1.61+j*.236,.084,.524,.048,0x47392b)
   m.beam([s*5.87,4.816,.533],[s*6.59,6.158,1.414],.038,steel)
   for(let j=0;j<3;j++){
    const p=(u,v)=>[s*(6.59+.76*u-.145*v),6.158-.202*u-.225*v,1.414+.31*u-.148*v]
    m.quad(p(0,j),p(1,j),p(1,j+1),p(0,j+1),[pale,0x2558a3,0xa53031][j])
   }
   for(let j=0;j<5;j++){
    const y=2.029+j*.149
    m.tri([s*.18,y,.316],[s*(.746+.025*j),y+.381,.316],[s*.503,y+.048,.316],j%2?gilt:0x28578a)
   }
   m.tri([0,1.827,.356],[s*.426,2.194,.356],[0,2.194,.356],0x214578)
   m.beam([0,1.827,.388],[s*.426,2.194,.388],.048,gilt)
   pane(m,s*.426,2.179,.391,.052,.757,gilt)
   m.beam([s*.286,2.193,.44],[-s*.251,2.741,.44],.052,gilt)
   m.tri([s*.286,2.171,.45],[s*.139,2.188,.45],[s*.326,2.338,.45],gilt)
  }
  pane(m,0,2.19,.359,.852,.746,0x214578)
  pane(m,0,2.899,.391,.905,.062,gilt)
  for(let i=-2;i<=2;i++){
   const x=i*.164
   m.tri([x-.119,3.037,.39],[x+.119,3.037,.39],[x*1.17,3.352+.067*(i%2),.39],gilt)
  }
  pane(m,0,2.996,.389,.812,.111,gilt)
  m.label(0,1.258,.311,1.617,.537,'КГТУ','#264479','#e6dfce',0,'glass')
  for(let j=0;j<3;j++)pane(m,0,.652+j*.107,.321,1.18-j*.112,.031,0x665c4d)
  steps(m,0,-.061,11.825,3)
 }
 // Black iron bars, with a shallower fan above the basement transom.
 function grille(m,x,y,w,h,d,count){
  for(let j=1;j<=count;j++)pane(m,x+w*(j/(count+1)-.5),y,d,.026,h,dark)
  for(const u of [.16,.83])pane(m,x,y+h*u,d+.009,w,.046,dark)
 }
 function technical({face,frames,front,roof,base}){
  const h=12.801,roofTile=0xb65e40,granite=0x938b80
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   if(f===front)return sovietsky(m,w,h)
   if(i===20)return
   wall(m,w,h,i===15||i===13?0xcad3aa:0xe9e3d6,0,granite,2.911)
   if(w<.79)return
   slope(m,frames,i,h,1.977,i===13||i===15?.35:2.839,roofTile)
   strip(m,0,2.878,-.029,w,.177,ecru,.272)
   strip(m,0,h-.576,-.033,w,.263,pale,.251)
   for(let j=0;j<6;j++)pane(m,0,j*.511,.034,w,.034,0x514f4a)
   if(w<3)return
   const park=i===18||i===22,apron=park?relief.grade(f.x,f.z)-base:0
   if(park){
    strip(m,0,2.994,-.02,w,.136,granite,.358)
    for(const sign of [-1,1]){
     const x=sign*(w/2-.241)
     strip(m,x,apron-.31,-.016,.134,h-apron+.275,0x645749,.201)
     for(let j=0;j<4;j++)pane(m,x,apron+.59+j*2.997,.193,.196,.083,steel)
    }
   }
   let count=Math.round(w/2.661),b=w/count
   for(let j=0;j<count;j++){
    const x=(j-(count-1)*.5)*b
    // The fountain court stands above the square. A sill at .926 was
    // below ground around the corner from the main university entrance.
    const bottom=relief.grade(...f.at(x))-base+.399
    lightwell(m,x,bottom,1.171,Math.min(1.571,2.616-bottom),16,.037)
    if(park){
     grille(m,x,bottom,1.171,2.616-bottom,.121,5)
     pane(m,x,2.616,.091,1.419,.117,granite)
     for(const sign of [-1,1])pane(m,x+sign*.807,apron,.036,.027,2.859-apron,0x584e45)
    }
    for(let j=0;j<3;j++){
     let y=3.649+j*2.965
     lightwell(m,x,y,1.262,1.934,29,.018)
     pane(m,x,y+1.38,.074,1.267,.067,ecru)
     pane(m,x,y,.08,.058,1.948,ecru)
    }
    strip(m,x+b*.448,2.958,-.046,.224,9.467,ecru,.16,true)
    if((j+1)%2===0&&w>7){
     pane(m,x,h-.019,-.046,1.296,1.265,roofTile,25)
     for(const sign of [-1,1]){
      const side=x+sign*.648
      m.tri([side,h,-.046],[side,h+1.244,-.046],[side,h+1.244,-1.356],roofTile,25)
     }
     pane(m,x,h+.126,-.039,.923,1.029,0x49332b,31)
     m.flat(x,h+1.247,-.641,1.463,1.392,0x953c26,25)
    }
   }
  })
  const rear=frames[20]
  face(rear,m=>{
   const g=relief.grade(rear.x,rear.z)-base
   // The ground rises by more than a metre across this block.
   m.y=g
   wall(m,rear.L,h,0xeee7d9,6,granite,2.911)
   for(let j=0;j<6;j++)pane(m,0,j*.511,.034,rear.L,.034,0x514f4a)
   // Close both ends of the steep tiled mansard and the shallower hip.
   m.box(0,h-.426,-1.946,13.163,1.342,3.882,ecru,6)
   m.quad([-6.59,h,.02],[6.59,h,.02],[6.59,h+2.36,-.872],[-6.59,h+2.36,-.872],roofTile,25,5,1)
   m.quad([-6.59,h+2.36,-.872],[6.59,h+2.36,-.872],[5.01,h+3.285,-3.931],[-5.01,h+3.285,-3.931],roofTile,25,5,1)
   for(let s of [-1,1]){
    m.quad([s*6.59,h,.02],[s*6.59,h+2.36,-.872],[s*6.59,h+2.36,-3.931],[s*6.59,h,-3.931],roofTile,25)
    m.tri([s*6.59,h+2.36,-.872],[s*5.01,h+3.285,-3.931],[s*6.59,h+2.36,-3.931],roofTile,25)
   }
   m.box(0,h+1.563,-3.923,10.02,3.311,.121,granite)
   m.beam([-5.01,h+3.287,-3.931],[5.01,h+3.287,-3.931],.082,fog)
   // The main body projects just enough for shadows to read from the park.
   strip(m,0,2.944,-.074,13.115,9.672,0xe5e2d9,.228)
   // Rough-cut granite courses below the white pilasters. The two
   // central windows have arched heads, the outer pair have square heads.
   for(let j=0;j<7;j++){
    const y=.407*j-.095
    for(const sign of [-1,1]){
     const x=sign*3.86
     pane(m,x,y,.048,5.25,.389,j%2?0x766f67:0x817a71,21,2.1,.22)
     pane(m,x,y,.052,5.25,.026,0x423e38)
     for(let k=0;k<4;k++)pane(m,sign*(1.799+1.285*k+(j%2)*.34),y,.055,.022,.39,0x4e4b46)
    }
   }
   for(let j=-2;j<=2;j++){
    const x=j*2.438
    if(!j)continue
    if(Math.abs(j)===2){
     lightwell(m,x,.438,1.171,1.904,29,.079)
     pane(m,x,1.556,.138,1.18,.073,pale)
     pane(m,x,.448,.144,.069,1.884,pale)
     pane(m,x,2.427,.126,1.478,.145,ecru)
     continue
    }
    arch(m,x,.543,.068,1.213,1.397,.588,granite)
    grille(m,x,.543,1.212,1.397,.131,7)
    for(let i=-2;i<=2;i++){
     const a=i*.492
     m.quad([x-.017,1.948,.135],[x+.017,1.948,.135],[x+.587*sin(a)+.016,1.948+.569*cos(a),.135],[x+.587*sin(a)-.016,1.948+.569*cos(a),.135],dark)
    }
    strip(m,x,.437,-.025,1.489,.106,granite,.282)
    m.flat(x,.545,.181,1.479,.145,fog,3)
    pane(m,x,2.486,.156,.226,.237,0xbdb09b)
   }
   for(const [x,y,r] of [[-2.438,1.928,.634],[2.438,1.928,.634],[0,2.655,1.018]]){
    const p=(j,d)=>[x+d*cos(j*PI/9),y+d*sin(j*PI/9),.244]
    for(let j=0;j<9;j++){
     const a=p(j+.04,r),b=p(j+.96,r),c=p(j+.96,r+.274),d=p(j+.04,r+.274)
     m.quad(a,b,c,d,j%2?0x716964:0x817971,21)
     m.quad(d,c,p(j+.96,r+.347),p(j+.04,r+.347),ecru)
    }
    pane(m,x,y+r-.008,.257,.217,.364,0xdfd7c7,21)
   }
   for(let j=-2;j<=2;j++){
    const x=j*2.438
    for(let u=0;u<3;u++){
     const y=3.596+u*2.931
     if(!u&&!j)continue
     lightwell(m,x,y,1.323,1.969,29,.156)
     pane(m,x,y+1.35,.221,1.309,.055,pale)
     for(const side of [-1,1]){
      pane(m,x+side*.72,y,.226,.117,1.979,ecru)
      pane(m,x+side*.773,y+.09,.236,.043,1.714,pale)
     }
     if(u!==2){
      pane(m,x,y-.599,.205,1.516,.422,0xcac4b6)
      pane(m,x,y-.563,.215,1.408,.34,0xede8dc)
     }
     pane(m,x,y,.219,.061,1.968,pale)
     strip(m,x,y+1.984,.124,1.837,.148,pale,.205)
     if(u!==2){
      for(let j=0;j<8;j++){
       const p=(j,d)=>[x+d*cos(j*PI/8),y+2.111+.39*d*sin(j*PI/8),.292]
       m.quad(p(j,.592),p(j+1,.592),p(j+1,.857),p(j,.857),j%2?ecru:pale)
      }
      pane(m,x,y+2.119,.309,.313,.248,pale,21)
     }
    }
   }
   for(let j=-3;j<=2;j++){
    const x=(j+.5)*2.438
    strip(m,x,2.891,.065,.762,9.218,pale,.241)
    strip(m,x,11.913,.099,1.212,.372,ecru,.274)
    for(let s of [-1,1])strip(m,x+s*.504,11.943,.269,.163,.279,granite,.129)
   }
   // Door recess, fanlight, paired Doric pillars and carved cartouche.
   pane(m,0,.13,.184,3.349,4.413,0x665b50,21)
   for(let j=0;j<7;j++){
    const y=.407*j-.095
    for(const side of [-1,1]){
     pane(m,side*1.288,y,.19,.648,.389,j%2?0x716964:0x817971,21)
     pane(m,side*1.288,y,.194,.648,.026,0x423e38)
    }
   }
   arch(m,0,.334,.203,1.999,2.403,.863,0xcac0a6)
   gate(m,0,.247,.245,1.741,0x583929,false)
   pane(m,0,2.953,.287,.649,.304,0x6d392d)
   for(let j=0;j<3;j++)pane(m,0,3.003+j*.078,.299,.478,.02,ecru)
   // Double panelled leaves and a segmented fanlight over the doors.
   for(const s of [-1,1]){
    for(const y of [.491,1.471]){
     pane(m,s*.438,y,.306,.679,.761,0x361f16)
     pane(m,s*.438,y+.043,.317,.598,.676,0x614331,26)
    }
    pane(m,s*.438,2.245,.309,.711,.098,0x382419)
    for(const a of [.509,1.022])m.beam([s*.052,2.764,.271],[s*.981*sin(a),2.743+.827*cos(a),.271],.043,0x624536)
    pane(m,s*1.801,1.556,.07,.309,.442,0x4c4944)
    pane(m,s*1.801,1.577,.091,.272,.391,0xe0ceac)
   }
   strip(m,0,2.582,-.044,2.064,.138,0x483729,.438)
   steps(m,0,0,2.928,3)
   for(const s of [-1,1]){
    for(let i=0;i<8;i++){
     const z=.491+i*.124,top=1.073-.029*i
     m.beam([s*1.299,.32-.031*i,z],[s*1.299,top,z],.032,dark)
    }
    m.beam([s*1.299,1.087,.441],[s*1.299,.848,1.412],.052,dark)
   }
   for(let s of [-1,1]){
    let x=s*1.358
    m.cone(x,.114,.305,.244,.203,3.681,ecru,10)
    for(let y of [.137,3.676,3.842])m.cone(x,y,.305,.332,.337,.116,pale,10)
    m.beam([s*.914,4.534,.297],[s*1.706,3.845,.297],.193,pale)
    m.beam([s*.79,4.583,.327],[s*.981,4.861,.327],.114,ecru)
    m.beam([s*.981,4.861,.327],[s*1.438,4.838,.327],.127,ecru)
    m.beam([s*1.438,4.838,.327],[s*1.663,4.392,.327],.14,ecru)
    for(let i=0;i<5;i++){
     const a=i*PI/6
     m.tri([s*1.472,4.061,.533],[s*(1.472+.195*cos(a)),4.061+.178*sin(a),.521],[s*(1.472+.195*cos(a+.524)),4.061+.178*sin(a+.524),.521],i%2?pale:ecru)
    }
   }
   for(let j=0;j<12;j++){
    const point=(i,r)=>[r*.697*sin(i*PI/6),4.328+r*.822*cos(i*PI/6),.402]
    m.quad(point(j,.89),point(j+1,.89),point(j+1,1.08),point(j,1.08),ecru)
   }
   m.box(0,4.34,.213,1.09,1.131,.186,0xbcae93,21)
   for(let j=0;j<12;j++){
    const point=i=>[.497*cos(i*PI/6),4.377+.531*sin(i*PI/6),.428]
    m.tri([0,4.377,.497],point(j),point(j+1),j<6?pale:ecru)
   }
   for(const s of [-1,1]){
    m.beam([s*.445,4.667,.362],[s*.322,4.151,.362],.113,ecru)
    m.beam([s*.322,4.151,.362],[0,3.948,.362],.11,pale)
    for(let i=0;i<5;i++)pane(m,s*(.634+i*.165),3.833,.417,.093,.162,ecru)
   }
   m.beam([-.445,4.667,.362],[.445,4.667,.362],.109,pale)
   m.cone(0,4.101,.348,.112,.081,.423,ecru,8)
   strip(m,0,h-.428,-.078,13.369,.536,ecru,.596)
   for(const s of [-1,1])for(let i=0;i<8;i++){
    const x=s*(.11+i*.068)
    m.tri([0,h+.635,.499],[x,h+.019,.492],[x+.124*s,h+.019,.492],i%2?ecru:pale)
   }
   for(let j=-14;j<=14;j++)pane(m,j*.453,h-.751,.344,.183,.326,pale)
   for(let j=-2;j<=2;j++){
    const x=j*2.49
    if(j){
     pane(m,x,h+.71,-.226,1.047,1.131,roofTile,25)
     roundel(m,x,h+1.314,-.189,.459,granite)
    }
   }
   strip(m,0,h+.313,.155,12.631,.114,ecru,.157)
   for(let j=-28;j<=28;j++)pane(m,j*.219,h+.085,.223,.071,.296,pale)
   // Central attic cartouche interrupts the row of ox-eye windows.
   for(let j=-2;j<=2;j++)strip(m,j*.331,h-.086,.196,.352,.789-.122*Math.abs(j),pale,.196)
   roundel(m,0,h+.667,.433,.404,ecru)
   m.cone(0,h+1.094,.321,.239,.064,.329,pale,8)
   for(let j=-3;j<3;j++){
    const x=(j+.5)*2.49
    m.box(x,h+.374,.128,.387,.52,.352,ecru)
    m.cone(x,h+.633,.128,.268,.064,.385,pale,8)
   }
   m.y=0
  })
 }
 // The yellow and ivory faculty building has a five-bay central hall
 // with tall windows and an attic panel. The courtyard steps back twice.
 function faculty({frames,face,front,roof,base}){
  const h=12.837
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,main=i===1,yard=i>=5
   wall(m,w,h,main?0xeee1c5:i===2?0xe4c282:0xe1d5bc,0,yard?0x918776:0xb8a489,2.865)
   slope(m,frames,i,h,2.61,2.695,0xb85838)
   if(w<2.5)return
   strip(m,0,2.898,-.063,w,.207,pale,.276)
   strip(m,0,9.676,-.064,w,.239,pale,.307)
   strip(m,0,h-.423,-.052,w,.214,pale,.21)
   if(yard){
    // Recessed back court towards Chernyakhovskogo. Keep drainage and
    // service fittings against the walls, clear of the narrow return.
    strip(m,0,-.181,-.027,w,.617,0x625e58,.111)
    for(let j=1;j<6;j++)pane(m,0,.423+j*.398,.026,w,.022,0x625c53)
    if(i===7||i===9||i===10){
     const x=(i===9?-1:1)*(w/2-.304)
     strip(m,x,-.222,-.048,.136,h+.206,0x7d7771,.284)
     for(const y of [.464,1.874,3.187,6.422,9.712])pane(m,x,y,.245,.224,.069,0x474542)
     m.beam([x,.624,.154],[x,.327,.323],.149,steel)
    }
    if(i===8){
     const g=relief.grade(f.x,f.z)-base
     strip(m,0,g-.119,-.014,1.817,2.452,0x6a6153,.127)
     pane(m,0,g,.124,1.586,2.246,dark)
     for(const s of [-1,1]){
      pane(m,s*.379,g+.013,.142,.736,2.161,0x576369,10)
      pane(m,s*.379,g+1.548,.156,.613,.482,dark)
      for(let j=0;j<6;j++)pane(m,s*.379,g+1.589+j*.075,.167,.604,.044,steel)
      pane(m,s*.379,g+.081,.167,.728,.136,steel)
      m.beam([s*.799,g+2.039,.094],[s*.799,g+2.386,.641],.052,steel)
     }
     m.box(.126,g+1.127,.211,.047,.307,.092,0xab9e81)
     strip(m,0,g+2.373,-.046,2.118,.128,steel,.842)
     m.flat(0,g+2.505,.369,2.144,.896,fog,3)
     pane(m,-1.167,g+1.158,.058,.331,.546,0xcac1aa)
     pane(m,-1.167,g+1.224,.073,.262,.312,0x886553)
    }
   }else{
    for(let j=1;j<7;j++)pane(m,0,j*.422,.033,w,.029,0x847361)
    strip(m,0,.047,-.044,w,.306,0x72685d,.194)
   }
   for(let j=0,n=Math.round(w/2.647);j<n;j++){
    const b=w/n,x=(j-(n-1)*.5)*b
    if(main&&Math.abs(x)<7.46)continue
    for(let q=0;q<4;q++){
     if(!q&&(i===8&&Math.abs(x)<.1||i===2&&j===1))continue
     const y=q?3.974+(q-1)*3.193:.746
     lightwell(m,x,y,1.34,1.731,27,.037)
     pane(m,x,y+1.221,.096,1.343,.067,ecru)
     pane(m,x,y,.099,.063,1.734,ecru)
     if(!q&&yard)grille(m,x,y,1.34,1.731,.112,5)
     if(q===1&&!yard){
      strip(m,x,y+1.771,-.014,1.481,.148,pale)
      for(let a=0;a<8;a++){
       const pt=r=>[x+.657*cos(PI*r/8),y+1.914+.453*sin(PI*r/8),.049]
       m.tri([x,y+1.916,.049],pt(a),pt(a+1),ecru)
      }
     }
    }
    if(j%4===0){
     strip(m,x+b*.427,2.953,-.028,.298,9.515,pale)
     m.box(x,h+.563,-.876,1.364,1.384,1.621,0x9d543e,25)
     pane(m,x,h+.338,-.058,.912,.742,0x6a6561,16)
    }
   }
   if(i===2){
    // Curved service canopy at the east end of the Baranova facade.
    const x=(1.5/Math.round(w/2.647)-.5)*w
    pane(m,x,.044,.141,1.951,2.493,0x50382d,26)
    pane(m,x,.044,.164,.073,2.487,steel)
    const pt=(j,d)=>[x+1.263*cos(j*PI/10),2.511+.769*sin(j*PI/10),d]
    for(let j=0;j<10;j++){
     m.quad(pt(j,.031),pt(j,1.267),pt(j+1,1.267),pt(j+1,.031),0x445663,10)
     m.beam(pt(j,1.267),pt(j+1,1.267),.067,steel)
    }
   }
   if(!main)return
   for(let j=-2;j<=2;j++){
    const x=j*2.591
    arch(m,x,3.436,.184,1.746,4.886,.766,ecru)
    for(let i=0;i<5;i++)pane(m,x,4.363+i*.811,.244,1.751,.054,pale)
    for(let s of [-1,1])pane(m,x+s*.412,3.452,.247,.045,4.91,ecru)
    lightwell(m,x,10.367,1.288,1.536,30,.014)
    if(j){
     // Shallow, rusticated window heads in the base of the great hall.
     arch(m,x,.548,.123,1.561,1.417,.476,pale)
     for(const s of [-1,1])pane(m,x+s*.413,.548,.196,.052,1.415,pale)
     strip(m,x,.41,-.042,1.822,.143,ecru,.341)
     pane(m,x,2.399,.194,.231,.272,pale)
    }
    m.box(x,9.868,.068,.613,.568,.418,ecru)
   }
   for(let j=-3;j<3;j++){
    const x=(j+.5)*2.591
    strip(m,x,2.974,-.038,.516,6.657,ecru,.354)
    strip(m,x,9.264,-.027,.738,.354,pale,.476)
   }
   for(let s of [-1,1]){
    strip(m,7.608*s,2.916,-.044,.576,6.752,pale,.266)
    m.box(7.178*s,10.018,.032,.811,.688,.368,ecru)
    m.cone(7.178*s,10.376,.089,.323,.124,.521,0xc7c8b7,9)
   }
   m.tri([-4.921,h,.063],[4.921,h,.063],[0,h+1.664,.063],0xefe0ab,11)
   for(let s of [-1,1])m.beam([0,h+1.679,.064],[s*4.951,h,.064],.163,pale)
   for(let j=0;j<12;j++){
    const pt=(i,r)=>[r*cos(i*PI/12),h+.139+r*.627*sin(i*PI/12),.076]
    m.tri([0,h+.139,.074],pt(j,1.178),pt(j+1,1.178),0xe2d1af)
    m.quad(pt(j,1.18),pt(j+1,1.18),pt(j+1,1.278),pt(j,1.278),pale)
   }
   for(let j of [-2,-1,1,2]){
    let x=j*2.569-(j<0?-1.248:1.248)
    m.box(x,9.909,.167,.562,.284,.493,0xcac1ae)
    m.cone(x,10.031,.126,.245,.178,1.269,ecru,6)
    m.cone(x,11.284,.126,.102,.168,.184,pale,6)
    m.cone(x,11.468,.126,.168,.106,.183,pale,6)
   }
   for(const s of [-1,1]){
    strip(m,s*1.064,.19,-.015,.207,2.496,ecru,.351)
    strip(m,s*1.064,2.469,-.048,.388,.168,pale,.473)
    pane(m,s*1.466,1.242,.058,.364,.471,0x594a35)
    pane(m,s*1.466,1.268,.072,.319,.414,0xc39f63)
   }
   gate(m,0,.21,.093,1.729,0x5f4b39,false)
   steps(m,0,0,2.348,3)
   eave(m,0,2.673,2.594,.617,0x776a55)
  })
 }
 // The circular Dynamo sports hall has a polygonal shell with a lantern.
 function arena({face,frames,front,roof}){
  const h=5.974,wallTint=0xe6b34b
  roof(h)
  const X=frames.reduce((a,f)=>a+f.x,0)/frames.length
  const Z=frames.reduce((a,f)=>a+f.z,0)/frames.length
  face(front,m=>{
   m.at()
   for(let f of frames){
    const P=s=>{let [x,z]=f.at(s*f.L*.5);return [x,h-.07,z]}
    m.tri(P(-1),P(1),[X,h+1.709,Z],0x75837d,10)
   }
   m.cone(X,h+1.371,Z,1.393,1.393,.865,0x829ba6,16,17)
   for(let j=0;j<12;j++){
    const a=PI*j/6
    m.box(X+1.391*cos(a),h+1.807,Z+1.391*sin(a),.092,.798,.093,steel)
   }
   m.cone(X,h+2.134,Z,1.583,.117,.436,fog,16,3)
  })
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,entrance=i===6
   wall(m,w,h,wallTint,0,0x746750,.468)
   const jamb=entrance?1.294:f===front?.892:0
   if(jamb){
    const span=w*.5-jamb
    for(const s of [-1,1])strip(m,s*(jamb+span*.5),.459,-.032,span,.089,0xb09769,.169)
   }else strip(m,0,.459,-.032,w,.089,0xb09769,.169)
   strip(m,0,h-.426,-.064,w+.098,.192,ecru,.241)
   if(f===front){
    gate(m,0,.076,.06,1.52,0x526862,false)
    steps(m,0,0,1.794,1)
    roundel(m,0,3.98,.034,.452,pale)
   }
   if(entrance){
    for(let s of [-1,1]){
     strip(m,s*1.427,.444,-.061,.234,2.39,ecru,.322)
     strip(m,s*1.427,2.536,-.014,.397,.189,pale,.346)
     pane(m,s*1.94,1.222,.059,.644,.759,dark)
     pane(m,s*1.94,1.273,.069,.551,.656,s<0?0x1c4662:0x904933)
     for(let j=0;j<4;j++)pane(m,s*1.94,1.403+j*.108,.082,.406,.032,ecru)
     strip(m,s*2.417,.477,-.068,.117,2.287,ecru,.241)
    }
    gate(m,0,.148,.083,2.367,ecru)
    steps(m,0,0,2.487)
    m.approach(0,.065,.827,2.487,0x888481)
    eave(m,0,2.803,w+.068,.593,0xd7d1b4)
    for(let j=-1;j<2;j++)roundel(m,j*1.493,3.947,.067,.445,ecru)
    strip(m,0,4.981,-.07,w,.103,pale,.346)
    m.label(0,5.416,.081,2.475,.439,'ДИНАМО','#32598c','#e6b34b',0,'enamel')
    for(const s of [-1,1])strip(m,s*1.431,.439,.21,.103,2.322,0xf5edcd,.098)
   }else{
    // One tall sash per facet, with a lower segmental opening. The
    // locked service door replaces the lower sash on the north side.
    if(front!==f){
     arch(m,0,3.023,.047,1.384,1.206,.687)
     for(const s of [-1,1])pane(m,s*.345,3.023,.111,.048,1.206,ecru)
     arch(m,0,.739,.047,1.292,1.339,.271)
     grille(m,0,.739,1.292,1.339,.132,5)
    }
    for(const s of [-1,1]){
     const x=s*(w/2-.466)
     strip(m,x,.549,-.011,.372,4.877,0xdfbf84,.168)
     strip(m,x,4.929,-.032,.529,.172,ecru,.302)
    }
    strip(m,0,2.678,-.047,w+.019,.136,ecru,.226)
   }
   m.box(w/2-.133,h*.449,.074,.072,h-.586,.081,steel)
   for(let j=0;j<4;j++)pane(m,w/2-.133,j*1.383+.73,.132,.122,.069,ecru)
  })
 }
 // A curved school footprint behind the cathedral. Only the public exterior
 // is represented. The window count is compressed along the short returns.
 function gymnasium({frames,face,front,roof,base}){
  const h=8.179,teal=0x5b7972
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,wide=w>6.36,riser=i===4||i===23
   const court=i<=9
   wall(m,w,h,0xe5e4d8,0,0x787970,court?-.426:.504)
   if(w<2.1)return
   slope(m,frames,i,h,1.933,1.711,teal)
   strip(m,0,2.723,-.05,w+.025,.149,teal,.187)
   strip(m,0,h-.462,-.066,w,.219,ecru,.258)
   if(court){
    // The inside of the arc faces the lower cathedral yard. Green drain
    // stacks sit in the joints, so the white piers stay uninterrupted.
    strip(m,0,-.483,-.052,w,.102,teal,.197)
    pane(m,0,-.316,.019,w,.686,0x585956,21,w/2,.27)
    pane(m,0,.382,.024,w,.064,pale)
    if(wide){
     const x=w/2-.421,g=relief.grade(...f.at(x))-base
     strip(m,x,g+.269,-.031,.157,h-g-.317,0x365450,.267)
     m.beam([x,g+.386,.144],[x,g+.164,.339],.169,teal)
     for(const y of [.288,2.799,5.416,7.526])pane(m,x,y,.245,.235,.061,0x2d423f)
    }
   }
   if(riser){
    const W=w*.474
    strip(m,0,.148,-.046,W*2,h-.084,ecru,.185)
    for(let j=0;j<12;j++){
     let pt=(q,z)=>[W*cos(q*PI/12),h-.058+W*sin(q*PI/12),z]
     m.tri([0,h-.061,.159],pt(j,.159),pt(j+1,.159),ecru)
     m.quad(pt(j,.176),pt(j+1,.176),pt(j+1,-2.974),pt(j,-2.974),teal,10)
    }
    roundel(m,0,h+.803,.196,.823,pale)
    roundel(m,0,h-.962,.237,.364,pale)
    arch(m,0,.477,.194,1.97,4.724,.964)
    for(let j of [1.731,3.315,4.891])pane(m,0,j,.257,1.982,.082,pale)
    if(court)for(const s of [-1,1]){
     pane(m,s*.494,.477,.263,.056,4.707,pale)
     strip(m,s*1.641,-.193,-.043,.288,7.888,pale,.361)
     strip(m,s*1.641,2.576,-.033,.538,.259,ecru,.412)
     strip(m,s*1.641,-.296,-.043,.486,.451,teal,.397)
    }
    return
   }
   for(let j=0,n=Math.round(w/(wide?2.672:2.188));j<n;j++){
    const x=(j-(n-1)*.5)*w/n
    if(court){
     // White two-light classroom windows below continuous, tall arched
     // recesses. The spandrel sits behind the projecting horizontal bar.
     const bottom=relief.grade(...f.at(x))-base+.976
     lightwell(m,x,bottom,1.413,2.265-bottom,27,.028,pale,teal)
     pane(m,x,bottom,.096,.073,2.265-bottom,pale)
     pane(m,x,1.674,.097,1.411,.075,pale)
     pane(m,x,3.112,.037,1.094,1.823,0xb7c7cc,27)
     arch(m,x,4.892,.047,1.094,1.789,.558,pale)
     pane(m,x,3.112,.086,.061,1.798,pale)
     for(const y of [4.354,6.087])pane(m,x,y,.096,1.094,.059,pale)
     for(const s of [-1,1])pane(m,x+s*.611,3.081,.099,.108,3.619,pale)
     strip(m,x,4.736,-.052,1.367,.259,ecru,.253)
     m.flat(x,3.081,.123,1.313,.291,teal)
     continue
    }
    if(f!==front||Math.abs(x)>1.583)lightwell(m,x,.663,1.286,1.684,27,.018)
    pane(m,x,3.245,.023,.839,3.899,0x7d8c8a)
    lightwell(m,x,3.134,.917,1.473,j%2?32:29,.033)
    arch(m,x,5.307,.043,.94,1.409,.424)
   }
   if(wide){
    const foot=court?-.421:.432
    for(let s of [-1,1])strip(m,s*(w/2-.147),foot,-.054,.253,h-foot-.266,pale,.239)
    m.box(w*.211,h+.579,-1.543,.751,2.627,.781,0xb76742,7)
    m.box(w*.211,h+1.922,-1.543,.861,.124,.882,0x975538)
   }
   if(f===front){
    gate(m,0,.12,.092,1.841,teal)
    steps(m,0,0,2.581)
    eave(m,0,2.673,2.784,.875,teal)
   }
  })
 }
 // Small pavilions at the Gorkogo end of the market. They sit below the
 // ridges of the two longitudinal arcades rather than above them.
 function marketCorner({id,frames,face,front,roof}){
  const double=id===149099512,h=double?5.659:3.843
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   const cheeses=id===149099487
   wall(m,w,h,cheeses?0x785349:0xb9573a,cheeses?8:7,0x59483f,.418)
   pane(m,0,h-.279,.016,w,.146,0x514443)
   if(cheeses&&w>5){
    // Narrow dark boarding above the covered passage. Brick surrounds
    // are kept on the existing entrance plane.
    pane(m,0,2.529,.101,w,1.102,0x494647,8,w/1.48,1)
    if(i===3){
     m.label(0,3.099,.151,3.23,.643,'РЫНОК','#95c952','#313c31',0,'glass')
     for(const s of [-1,1])strip(m,s*1.233,.048,.077,.338,2.524,0xaf5939,.191)
    }
   }
   if(w<1.6)return
   const c=id===149099511?0x8e3932:cheeses?0x454947:0x34634e
   for(let j=0,n=Math.round(w/2.773);j<n;j++){
    const b=w/n,x=(j+.5-n*.5)*b
    if(f!==front||Math.abs(x)>1.203){
     if(j%4===0){
      pane(m,x,.186,.042,b-.221,2.189,0x8d938e,10)
      for(let q=1;q<=9;q++)pane(m,x,.118+q*.244,.064,b-.234,.026,steel)
     }else{
      glazing(m,x,.44,.037,b-.224,1.904,0x707b7a,3)
      pane(m,x,1.635,.079,b-.205,.057,0x8f6e5d)
     }
    }
    if(j%4===2||j%4===1){
     let X=x+b*.18
     pane(m,X,.713,.079,b*.227,.735,0xb6a780)
     pane(m,X,1.241,.097,b*.226,.089,0x752f25)
     pane(m,X,.804,.105,b*.148,.238,j%2?0x46685b:0x976636)
    }
    if(double){
     pane(m,x+b*.5-.079,.427,.083,.16,h-.562,0xae5e3d)
     pane(m,x,3.431,.009,b*.806,1.863,0xf2deb3)
     lightwell(m,x,3.646,b*.621,1.413,30,.035)
    }
    if(!cheeses)pane(m,x,2.754,.089,b-.084,.463,id===149099509?c:j%4?c:0x8e4942)
   }
   strip(m,0,2.465,-.064,w+.029,.244,steel,.566)
   if(f===front){
    steps(m,0,0,2.514,1)
    gate(m,0,.076,.083,1.885,dark)
    // Shop signs over the individual entrances.
    if(id===149099509)m.label(0,2.978,.119,2.148,.331,'ПРЕССА','#faf3da','#183856')
    if(cheeses&&i!==3)m.label(0,2.975,.119,1.848,.526,'СЫРЫ','#ffe2a6','#554336',0,'glass')
    if(id===149099512)m.label(0,2.976,.119,1.81,.409,'ЦВЕТЫ','#eeede1','#594b48',0,'glass')
    if(id===149099511)m.label(0,2.976,.119,2.423,.371,'САЛОН','#ad2021','#e6decf',0,'glass')
   }
  })
 }
 return function square(ctx,osm,k,n,p,t){
  switch(osm){
   case 48003301: build(ctx,osm,n,p,t,exhibition);return true
   case 58649308: build(ctx,osm,n,p,t,gallery);return true
   case 494080835: build(ctx,osm,n,p,t,marketRow);return true
   case 149099500: build(ctx,osm,n,p,t,marketRow);return true
   case 149099505: build(ctx,osm,n,p,t,marketRow);return true
   case 149099508: build(ctx,osm,n,p,t,marketRow);return true
   case 149099510: build(ctx,osm,n,p,t,marketRow);return true
   case 149099496: build(ctx,osm,n,p,t,marketRow);return true
   case 88259319: build(ctx,osm,n,p,t,technical);return true
   case 88377808: build(ctx,osm,n,p,t,faculty);return true
   case 58651393: build(ctx,osm,n,p,t,arena);return true
   case 128028009: build(ctx,osm,n,p,t,gymnasium);return true
   case 149099487: build(ctx,osm,n,p,t,marketCorner);return true
   case 149099509: build(ctx,osm,n,p,t,marketCorner);return true
   case 149099511: build(ctx,osm,n,p,t,marketCorner);return true
   case 149099512: build(ctx,osm,n,p,t,marketCorner);return true
   default:return false
  }
 }
})()

// Keep the sightline to the former courthouse clear of seeded planting.
function bisonGarden(x,z){
 const [[u,v]]=district.bison
 return abs(x-u)<5.3&&abs(z-v)<11.2
}
function fightingBison(ctx){
 const [[x,z],[u,v]]=district.bison,a=Math.atan2(u-x,v-z)
 const at=(b,d)=>[x+b*cos(a)+d*sin(a),z-b*sin(a)+d*cos(a)]
 const gray=0x958f85,stone=0xc4bcaa,snow=0xd4d8db,bronze=0x536257,base=1.617
 const front=2*hypot(u-x,v-z)-.819
 ctx.projected(x,z,m=>{
  m.flat(0,.046,.83,10.7,19.92,0xb7aaa0,2,1.32)
  for(const s of [-1,1]){
   m.flat(s*3.488,.053,.83,.247,19.846,0x63554c,2)
   m.flat(s*4.867,.054,.83,.771,19.892,snow,3)
  }
 },false,a)
 ctx.job(x,z,m=>{
  m.box(0,.147,0,6.148,.374,1.813,gray,21)
  m.box(0,.889,0,5.926,1.144,1.581,gray,21)
  for(const s of [-1,1])for(let row=0;row<3;row++){
   const n=row===1?6:5,w=5.928/n
   for(let j=0;j<n;j++)m.box((j-(n-1)/2)*w,.512+row*.379,s*.788,w-.012,.369,.073,tint(stone,1-.043*((j+row)%3)),21)
  }
  m.box(0,1.485,0,6.061,.077,1.714,stone,21)
  m.flat(0,1.531,0,6.079,1.726,snow,3)
  m.box(0,1.571,0,5.776,.092,1.291,bronze,10)
  // A dry tiled trough with two cast rosettes at the foot of the plinth.
  m.box(0,.052,(front+.81)/2,5.684,.125,front-.81,0x625e55,21)
  m.flat(0,.126,(front+.81)/2,5.607,front-.856,0x98a4aa,3,1.777)
  const {egg}=carving(m)
  for(const s of [-1,1]){
   m.box(s*2.886,.151,(front+.81)/2,.314,.412,front-.81,gray,21)
   m.box(s*2.886,.379,(front+.81)/2,.357,.066,front-.81,stone,21)
   m.flat(s*2.886,.416,(front+.81)/2,.326,front-.81,snow,3)
   const X=s*1.52
   for(let j=0;j<10;j++)egg(X+.146*sin(j*PI/5),.486+.146*cos(j*PI/5),.859,.057,.062,.063,0x998253,6)
   egg(X,.486,.916,.144,.141,.129,0x958150,12)
   egg(X,.465,1.031,.076,.064,.022,0x252922,8)
   m.shadow(X,.133,1.126,.683,.667)
  }
  m.box(0,.158,front,6.067,.405,.309,gray,21)
  m.box(0,.38,front,6.122,.064,.364,stone,21)
  m.flat(0,.418,front,6.128,.331,snow,3)
 },false,a)
 for(const s of [-1,1]){
  ctx.job(x,z,m=>castBison(m,s,base),false,a)
  ctx.lineWall(...at(s*2.884,.71),...at(s*2.884,front),.323,.422)
  ctx.lineWall(...at(s*2.922,-.775),...at(s*2.922,.754),.162,1.54)
  ctx.bench(...at(s*5.037,2.38),a-s*PI/2)
  ctx.tree(...at(s*5.444,-3.18),1.71)
  ctx.tree(...at(s*5.444,6.72),1.62)
  const [lx,lz]=at(s*2.346,1.736)
  ctx.light(lx,.695,lz,3.122,0x966d49)
 }
 for(const d of [-.786,.813])ctx.lineWall(...at(-2.951,d),...at(2.951,d),.147,3.546)
 ctx.lineWall(...at(-3.03,front),...at(3.03,front),.332,.416)
}
