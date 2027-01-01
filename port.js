'use strict'
// Floating museum exhibits. The x axis follows the keel and points to the bow.
// The two ships occupy their OSM berths. Height zero is the river surface here.
// Interpolate between actual hull stations, including the raised bow.
function onHull(frames,at,x){
 for(let i=1;i<frames.length;i++){
   const d=at(i)
   if(d[0]<x)continue
   const a=at(i-1),k=(x-a[0])/(d[0]-a[0])
   return [x,mix(a[1],d[1],k),mix(a[2],d[2],k)]
 }
}
// Mount the enamel board on two brackets. Its face follows the local
// direction of the hull and clears the flare above the waterline.
function nameBoard(m,side,skin,x,y,w,h,title,fg,bg,style){
 const slope=(skin(x+w/2,y)-skin(x-w/2,y))/w
 const yaw=(side<0?PI:0)-Math.atan(slope)
 const z=skin(x,y)+side*.096
 for(const u of [-.36*w,.36*w]){
   const X=x+u*cos(yaw),Z=z-u*sin(yaw)
   for(const H of [y-h*.31,y+h*.31])m.beam([X,H,skin(X,H)-side*.024],[X,H,Z],.058,0x44484a)
 }
 const edge=(u,v,t)=>[x+u*cos(yaw),y+v,z-u*sin(yaw)-side*t]
 const corners=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]
 for(let j=0;j<4;j++){
   const a=corners[j],b=corners[(j+1)%4]
   m.quad(edge(...a,0),edge(...b,0),edge(...b,.046),edge(...a,.046),0x535756)
 }
 m.label(x,y,z,w,h,title,fg,bg,yaw,style)
}
function moored(m,lightship){
 const blue=0x203142,red=0xc22d20,rust=0x874737,cream=0xece7d9,rail=0xabadac,
       hull=lightship?red:0x1a232f,len=lightship?12.41:10.91,b=lightship?2.48:1.93
 const deck=lightship?2.237:1.88,cap=lightship?2.72:2.28
 const edge=[[-.993,.28,.14],[-.944,.78,.09],[-.77,.981,.06],[-.5,1,0],[.292,1,0],[.64,.886,.126],[.839,.504,.34],[1,0,.7]]
 function point(i,s,j){
   const [u,w,lift]=edge[i],Y=[-.5,.116,deck-.355,deck,cap][j]
   return [len*u*[.834,.899,.979,.987,1][j],Y+lift*[0,.04,.897,1,1.05][j],s*b*w*[.64,.883,.985,1,1][j]]
 }
 const rim=(x,s)=>onHull(edge,i=>point(i,s,4),x)
 const {cord}=carving(m,302)
 function stay(start,end,color){
   m.box(...end,.135,.099,.151,rail)
   m.beam(start,end,.029,color)
 }
 for(let s of [-1,1]){
  const pt=(i,j)=>point(i,s,j)
  for(let i=1;i<edge.length;i++){
    for(let j=0;j<4;j++)m.quad(pt(i-1,j),pt(i,j),pt(i,j+1),pt(i-1,j+1),tint(j===0?rust:hull,1-i*.018),10,1,.75)
    for(let j of [3,4])m.beam(pt(i-1,j),pt(i,j),.063,lightship?0x802623:0x11151c)
    const a=pt(i-1,4),d=pt(i,4),n=Math.ceil((d[0]-a[0])/1.28)
    const railAt=(u,y)=>[mix(a[0],d[0],u),mix(a[1],d[1],u)+y,mix(a[2],d[2],u)]
    const spans=s<0&&a[0]<4.45&&d[0]>5.55?
      [[0,(4.45-a[0])/(d[0]-a[0])],[(5.55-a[0])/(d[0]-a[0]),1]]:[[0,1]]
    for(const [l,r] of spans){
      const count=Math.ceil(n*(r-l))
      for(let j=0;j<count;j++){
       const t=mix(l,r,j/count)
       m.beam(railAt(t,0),railAt(t,.37),.026,rail)
      }
      if(r<1||i===edge.length-1)m.beam(railAt(r,0),railAt(r,.37),.026,rail)
      for(let y of [.17,.37])m.beam(railAt(l,y),railAt(r,y),.021,rail)
    }
    m.quad(pt(i-1,3),pt(i,3),[pt(i,3)[0],pt(i,3)[1],0],[pt(i-1,3)[0],pt(i-1,3)[1],0],0x948b81,10)
  }
  for(let u of [-.692,-.431,.232,.603]){
   const x=u*len,y=deck-.45
   // The tyre hangs outside the shell, from a loop over its upper rim.
   const z=X=>rim(X,s)[2]+s*.099
   for(let j=0;j<14;j++){
    const at=i=>{
     const X=x+.29*sin(i*PI/7)
     return [X,y+.29*cos(i*PI/7),z(X)]
    }
    m.beam(at(j),at(j+1),.157,0x151820)
   }
   const hook=rim(x,s)
   m.box(...hook,.173,.077,.101,rail)
   cord([[...hook,.023],[x,y+.43,z(x)+s*.076,.021],[x,y+.29,z(x)+s*.114,.021],
    [x,y+.181,z(x),.021],[x,y+.29,z(x)-s*.09,.021],[...hook,.023]],0xa38458,7,3)
  }
  const skin=(x,y)=>{
   const lo=onHull(edge,i=>pt(i,1),x),hi=onHull(edge,i=>pt(i,2),x)
   return mix(lo[2],hi[2],(y-lo[1])/(hi[1]-lo[1]))
  }
  if(lightship)for(let j=-6;j<=6;j++){
    const x=j*1.22,y=1.682
    const p=(i,r,d)=>{
      const u=x+r*cos(i*PI/6),v=y+r*sin(i*PI/6)
      return [u,v,skin(u,v)+s*d]
    }
    for(let i=0;i<12;i++){
      m.tri(p(i,.091,.028),p(i+1,.091,.028),p(i,0,.028),blue)
      m.quad(p(i,.091,.029),p(i+1,.091,.029),p(i+1,.114,.029),p(i,.114,.029),rail)
    }
  }
  if(lightship)nameBoard(m,s,skin,-1.32,1.066,7.27,.655,'И Р Б Е Н С К И Й','#272528','#f1eade','glass')
  else nameBoard(m,s,skin,3.92,1.082,2.27,.494,'СРТ-129','#ffffff','#18222b','glass')
 }
 for(let j=0;j<4;j++)m.quad(point(0,-1,j),point(0,1,j),point(0,1,j+1),point(0,-1,j+1),hull)
 function wheelhouse(x,y,w,d,h,n){
   m.box(x,y+h/2,0,w,h,d,cream,6)
   m.box(x,y+h+.038,0,w+.28,.123,d+.23,0xb0aca3,10)
   m.flat(x,y+h+.104,0,w+.27,d+.21,0xcacdd2,3)
   for(let s of [-1,1]){
    for(let i=0;i<n;i++)m.box(x+w*((i+.5)/n-.5),y+h*.66,s*d/2,w/n*.72,h*.437,.042,blue,17)
    for(let i=0;i<5;i++)m.box(x+s*w/2,y+h*.66,d*(i-2)/5,.04,h*.48,d*.148,blue,16)
    for(let j=0;j<=n;j++)m.box(x+w*(j/n-.5),y+h+.23,s*d/2,.021,.34,.021,rail)
    m.box(x,y+h+.399,s*d/2,w+.044,.026,.026,rail)
   }
 }
 const y=deck
 if(lightship){
   wheelhouse(-1.46,y,9.33,3.54,1.45,12)
   wheelhouse(.31,y+1.46,4.12,3,1.33,7)
   for(const [x,r,h] of [[-5.46,.16,8.52],[1.07,.41,9.41]]){
    m.cone(x,y+1.36,0,r,r*.75,h-y-1.36,red,16,10)
    for(let j of [-1,1]){
     stay([x,h-.28,0],[x-.2,y+(x<0?1.55:2.89),j*(x<0?1.62:1.39)],0x76504b)
     stay([x,h-.78,0],rim(x+(x<0?-4.24:5.82),j),0x675654)
    }
    const R=x<0?1.32:.836
    m.cone(x,h-.41,0,r,R,.36,red,18)
    m.cone(x,h-.056,0,R,R,.118,red,18)
    if(x<0){
      m.cone(x,h+.064,0,.14,.037,1.12,rust)
      m.box(x,h+.623,0,1.62,.052,.11,rail)
    }else{
      m.cone(x,h,0,.467,.467,.842,0xffedc2,14,-5)
      m.cone(x,h+.82,0,.608,.126,.305,red,14)
      for(let j=0;j<12;j++){
       const u=PI*j/6
       m.box(x+.47*cos(u),h+.42,.47*sin(u),.062,.88,.062,red)
       m.beam([x+R*cos(u),h+.44,R*sin(u)],[x+R*cos(u+PI/6),h+.44,R*sin(u+PI/6)],.031,red)
       m.box(x+R*cos(u),h+.24,R*sin(u),.026,.48,.026,red)
      }
    }
   }
   m.box(-7.614,y+.29,0,2.4,.58,2.56,rust,10)
   m.box(6.23,y+.31,0,1.813,.62,1.994,0xa13d28)
 }else{
   wheelhouse(-3.12,y,5.27,2.68,1.34,6)
   wheelhouse(-2.446,y+1.34,2.84,2.89,1.24,5)
   m.cone(-4.33,y+1.42,0,.389,.321,1.9,0xc79757)
   m.cone(-4.33,y+3.18,0,.338,.338,.49,0x27282b)
   m.box(3.21,y+.245,0,4,.491,1.803,0x795439,8)
   for(let j=-1;j<=1;j++)m.box(3.2+1.55*j,y+.5,0,.085,.047,1.86,rail)
   for(let [x,h] of [[-2.67,7.47],[4.92,8.3]]){
    m.cone(x,y,0,.139,.054,h-y,0xbd9139,9)
    m.box(x,h-.96,0,.081,.067,2.67,0xd4c59b)
    for(let side of [-1,1]){
     stay([x,h-.94,side*1.33],x<0?[x-.94,y+2.68,side*1.37]:rim(x-.94,side),0x3e3832)
     stay([x,h-.06,0],rim(x+(x>0?2.99:-4.38),side),0x303337)
    }
   }
   m.beam([-2.67,7.47,0],[4.92,8.3,0],.024,rail)
   m.beam([4.94,y+.45,.82],[.8,5.02,.65],.125,0xb88a42)
   m.beam([.8,5.02,.65],[4.92,7.46,0],.031,0x474747)
 }
 // The sill sits on the stone coping. Land inside the gap in the rails.
 const shore=-b-(lightship?.36:.84),height=1.81+.238
 const end=rim(5,-1)
 const ramp=(s,f,h=0)=>[5+s,mix(height,end[1]+.093,f)+h,mix(shore,end[2]+.036,f)]
 for(const s of [-.483,.483]){
  m.beam(ramp(s,0),ramp(s,1),.083,rail)
  m.beam(ramp(s,0,.66),ramp(s,1,.66),.043,rail)
  for(const f of [0,.5,1])m.beam(ramp(s,f),ramp(s,f,.66),.034,rail)
 }
 m.quad(ramp(-.48,0),ramp(.48,0),ramp(.48,1),ramp(-.48,1),rail,10)
 if(lightship)for(let i=1;i<=4;i++)m.box(...ramp(0,i/4),.952,.061,.163,rail,10)
 m.box(5,end[1]+.045,end[2],1.012,.118,.165,rail)
}
// Exposition sphere over the glazed wave canopy. 42 m full-size diameter.
function oceanGlobe(m){
 const R=10.72,top=11.23
 const sphere=(a,b)=>[R*cos(a)*cos(b),top+R*sin(b),R*sin(a)*cos(b)]
 for(let i=0;i<48;i++){
  const a=i*PI/24,b=a+PI/24
  for(let j=-10;j<11;j++){
   const h=j*PI/22,g=h+PI/22
   const color=tint([0x4899cf,0x3379a3,0x539ac6,0x397baa,0x4289b6][(i*53+j*j)%5],1+j*.029)
   m.quad(sphere(a,h),sphere(b,h),sphere(b,g),sphere(a,g),color,27,.56,.45)
   if(j%3==0)m.beam(sphere(a,h),sphere(b,h),.055,0x294960)
   if(i%3==0)m.beam(sphere(a,h),sphere(a,g),.057,0x294960)
  }
 }
 m.cone(0,-.21,0,9.21,9.21,.56,0x48515a,42,21)
 m.cone(0,.35,0,9.21,9.13,3.177,0x526774,42,27)
 // Swept shell the colour of oxidised copper, reflected in the blue ball.
 const wave=(u,v)=>[u,3.97+u*u*.014+v*.49+v*v*1.14,9.71+6.38*v+.56*cos(u*.19)]
 for(let i=-13;i<13;i++)for(let j=0;j<4;j++){
   const A=wave(i,j/4),B=wave(i+1,j/4),C=wave(i+1,(j+1)/4),D=wave(i,(j+1)/4)
   m.quad(A,B,C,D,0x67989d,27)
   m.beam(A,B,.086,0x2d4347);m.beam(A,D,.08,0x293f43)
   if(j===3)m.beam(C,D,.154,0x183139)
   if(j===0&&oceanSupports.includes(i)){
    const foot=[A[0]*.91,0,A[2]+2]
    m.beam(foot,[A[0]*.96,2.1,foot[2]],.292,0x56595a)
    for(const t of [-1,1])m.beam([A[0]*.96,2.1,foot[2]],wave(i+t,.69),.177,0x56595a)
   }
 }
 // Stone foot around the rectangular wing and the entrance backs.
 m.box(-22.91,.042,3.71,23.16,.196,12.45,0x48515a,21)
 m.box(-22.91,6.52,3.71,23.12,12.86,12.41,0x9ca5ac,27)
 for(let i=0;i<6;i++)m.box(-22.91,i*2.1+2.35,9.994,23.21,.363,.27,0xd4d3c9,21)
 for(let i=0;i<12;i++)m.box(-34+i*2,6.5,10,.207,13.07,.23,0xcbc8c0)
}
// Both river-facing doors share the same dimensions, contact plane and
// interaction offset. Keep them distinct from the art museum at the Exchange.
const oceanSupports=[-12,-8,-4,4,8,12]
const oceanEntrances=[[0,11.44,4.76],[-20.36,10.48,4.33]]
function oceanDoors(m,x,z,w){
 const frame=0x9caeb1,metal=0x344656
 const box=(u,y,v,...args)=>m.box(x+u,y,z+v,...args)
 box(0,.026,-1.69,w+.032,.144,3.352,0x48515a,21)
 box(0,1.718,-1.69,w,3.274,3.32,0x345169,27)
 box(0,1.43,.017,w-.11,2.76,.112,metal)
 for(let j of [-1.5,-.5,.5,1.5]){
   const u=j*(w-.2)/4
   box(u,1.34,.088,(w-.29)/4,2.53,.125,frame)
   box(u,1.36,.159,(w-.74)/4,2.305,.03,abs(j)<1?0x957b5b:0x5d8291,17)
   box(u,.275,.189,(w-.46)/4,.214,.045,metal,10)
   box(u,1.39,.191,(w-.46)/4,.086,.041,0xc0dadb)
   if(abs(j)<1){
     const a=j*.34
     for(const y of [.91,1.59])box(a,y,.254,.052,.059,.179,frame)
     box(a,1.25,.341,.055,.775,.065,0xe5c288,10)
     box(u,1.77,.202,.299,.052,.019,0xf2dda4,-1)
   }
 }
 box(0,2.99,.137,w,.676,.29,0x17334c)
 m.label(x,2.998,z+.299,w-.255,.528,x===0?'ПЛАНЕТА ОКЕАН':'МУЗЕЙ МИРОВОГО ОКЕАНА','#f3eacc','#17334c')
 box(0,3.39,.398,w+.44,.136,1.261,frame)
 box(0,3.316,.659,w-.417,.032,.141,0xffe6af,-1)
 for(const s of [-1,1]){
   m.glow(x+s*.835,3.21,z+.647,.912,0xfac37e)
   box(s*(w/2+.011),1.69,.13,.106,3.35,.248,frame)
 }
 box(0,.075,.556,w+.257,.077,1.127,0x434a4c,23)
 for(let j=-5;j<=5;j++)box(0,.117,.566+j*.089,w+.117,.009,.021,0x6a7779)
}
function historicFleet(m){
 oceanLiner(m.at(-423,35,0,-1.81))
 submarine(m.at(-366.9,32.2,0,-1.81))
 moored(m.at(-300,25.94,.398,-1.81),false)
 moored(m.at(-329.58,29.82,.006,-1.81),true)
 oceanGlobe(m.at(-363.11,8.35))
}
// Memorial to Baltic sailors. The angular OSM outline describes the whole
// base, not an apartment block. Raise the bow, keep the hull clear of it.
function memorialBoat(m){
 const gray=0x9caba8,strip=0xd4dacc,red=0x9e3930,iron=0x41494b
 const f=(x,y,z)=>[x,3.03+.25*x+y,z]
 const fittings=carving(m,314)
 m.cushion(0,.141,0,17,.323,5.04,0x806660,.047,314)
 m.box(0,.315,0,16.9,.062,5,0xcacdd2,3)
 for(let s of [-1,1]){
  const face=z=>[[-6,.41,z],[-4.8,1.53,z],[1.3,2.86,z],[3.6,2.44,z],[1.8,.4,z]]
  const a=face(s*1.04)
  m.quad(a[0],a[1],a[2],a[4],0xb8ab94,21,4,1)
  m.tri(a[4],a[2],a[3],0xcbbca8,21)
  m.label(-.483,1.04,1.05*s,4.51,.645,'МОРЯКАМ-БАЛТИЙЦАМ','#cfb881','#302e2a',s>0?0:PI,'stone')
  for(let i of [1,2,3])m.beam(a[i],[a[i][0],a[i][1],-a[i][2]],.442,0xb7afa4,21)
 }
 const shape=[[-6,.76,0],[-4,.984,.01],[2.28,1,.06],[3.73,.808,.13],[4.92,.441,.272],[5.87,0,.427]]
 for(let s of [-1,1]){
  for(let j=1;j<shape.length;j++){
    const vertex=(i,n)=>{
     let [x,w,h]=shape[i]
     return f(x+[0,0,.09,.24][n],[-.438,-.155,-.072,.544][n]+h,s*w*[.54,.948,1,1.011][n])
    }
    for(let i=0;i<3;i++)m.quad(vertex(j-1,i),vertex(j,i),vertex(j,i+1),vertex(j-1,i+1),[red,strip,gray][i],10)
    const a=vertex(j-1,3),b=vertex(j,3)
    m.quad(a,b,[b[0],b[1],0],[a[0],a[1],0],0x75837d,10)
    m.beam(a,b,.055,iron)
    m.beam([a[0],a[1]+.298,a[2]],[b[0],b[1]+.298,b[2]],.025,gray)
    for(let k=0;k<4;k++){
     let x=mix(a[0],b[0],k/4),z=mix(a[2],b[2],k/4),y=mix(a[1],b[1],k/4)
     m.box(x,y+.151,z,.026,.325,.026,gray)
    }
  }
  const tube=(a,b,r,k)=>fittings.cord([[...f(a,.757,s*.69),r],[...f(b,.757,s*.69),r]],k,24,1)
  tube(-4.37,1.47,.18,0x65706d);tube(1.45,1.58,.173,red)
  for(const u of [-4.33,-3.47,-1.85,.218,1.438])tube(u-.036,u+.036,.204,iron)
  fittings.egg(...f(1.578,.76,s*.69),.039,.171,.171,0x454947,20)
  fittings.egg(...f(-4.37,.757,s*.69),.056,.181,.18,gray)
  for(let j=0;j<20;j++){
    const x=-3.89+j*.283
    fittings.egg(...f(x,.384,s*.998),.017,.017,.024,0x515e58,7)
  }
  for(const v of [-1,1]){
    const center=v*2.35-.483
    for(const j of [-1,1])fittings.egg(center,1.04+j*.262,s*1.064,.024,.027,.02,0xc69858,9)
  }
  m.label(2.84,4.019,s*.951,1.035,.373,'123','#e9eccf','#73817e',s>0?.123:PI-.123,'glass')
  m.beam(f(-2.01,.552,.488*s),f(1.517,.552,.488*s),.551,gray)
  m.beam(f(-1.1,.974,.414*s),f(.751,.974,.414*s),.475,gray)
  for(let i=-2;i<2;i++)m.box(i*.33,4.079+i*.082,s*.657,.227,.162,.042,iron)
 }
 m.beam(f(-5.96,.14,0),f(5.41,.2,0),.991,0x747c78)
 m.beam(f(-1.17,1.275,0),f(.803,1.275,0),.882,gray)
 m.beam(f(-1.42,.97,0),f(-2.21,4.493,0),.092,gray)
 for(let y of [2.41,3.45,4.03]){
  const u=-1.42-.224*(y-.97)
  m.beam(f(u,y,-.747),f(u,y,.747),.045,gray)
 }
 m.cone(-4,2.57,0,.41,.437,.713,gray)
 m.beam(f(-4,1.31,0),f(-5.273,1.44,0),.097,iron)
 m.box(-5.96,1.57,0,.191,.933,1.51,gray)
}
function port(ctx,osm,k,n,p,t){
 if(![997577042,173642988,997577007,853053301,1366176071,1366176074].includes(osm))return false
 if(osm!==1366176071&&osm!==1366176074)ctx.corners(p,(x,z,u,v)=>ctx.lineWall(x,z,u,v,.063,osm===997577007?3:6),true)
 if(osm===997577007){
  ctx.job(71.627,-122.818,memorialBoat, false,PI+.186)
  ctx.light(68.9,.79,-125.05,6.79,0xffd898)
  ctx.light(69.7,.79,-120.04,6.63,0xe5efff)
 }
 if(osm===997577042)ctx.job(-329.58,29.82,m=>moored(m,true),false,.006,-1.81)
 if(osm===173642988)ctx.job(-300,25.94,m=>moored(m,false),false,.398,-1.81)
 if(osm===853053301){
   ctx.job(-363.11,8.35,m=>{
     oceanGlobe(m)
     for(const e of oceanEntrances)oceanDoors(m,...e)
   },false,0,0)
   for(const [u,v,w] of oceanEntrances){
     const x=-363.11+u,z=8.35+v
     ctx.wall(x,z-1.357,w+.14,3.119,3.41)
     ctx.spot(x,z+.884,'locked')
     ctx.light(x,2.75,z+1.11,5.87,0xffc583)
   }
 }
 return true
}

// Four corner towers around recessed stairwells. Keep open sky between the suspended galleries.
// Low-detail west silhouette for the view across the foundations. Keep the
// sky visible through the two vertical openings between the paired shafts.
function sovietSkyline(){
 const m=new Mesh().at(-51,-221,0,relief.grade(-51,-221))
 const wall=0x94a9b5,shadow=0x475967
 m.box(0,1.67,0,29.4,3.8,22.58,shadow)
 for(const s of [-1,1]){
   const z=s*6.66
   m.box(0,19.65,z,29.54,32.51,8.07,wall)
   m.box(0,36.57,z,18,1.47,6.32,wall)
   m.box(-14.67,12.84,z,.58,2.1,8.24,shadow)
   for(let j=0;j<14;j++){
     const y=j<3?5.89+j*1.87:14.84+(j-3)*1.844
     for(let k=-2;k<=2;k++){
       const v=z+k*1.66
       m.quad([-14.82,y-.51,v-.43],[-14.82,y-.51,v+.43],[-14.82,y+.51,v+.43],[-14.82,y+.51,v-.43],shadow)
     }
   }
 }
 for(const y of [10.26,27.68])m.box(0,y,0,22.7,2.67,6.17,wall)
 m.box(0,13,0,28.7,1.96,6.1,wall)
 m.box(-8,39.61,-6.66,.25,4.91,.25,shadow)
 return m
}

function houseOfSoviets({job,wall,projected,spots,light}){
 const x=-51,z=-221,pale=0xd6d9d4,slate=0x94acb6,glass=0x263645,iron=0x535960
 wall(x,z,29.8,23.2,38)
 projected(x,z,m=>{
   m.flat(0,.039,0,39,33,0x959b9c,2,2.1)
   m.shadow(0,.052,0,41,34)
   // Follow the slope all the way down from the terrace, including the kerbs.
   for(let j=0;j<7;j++){
     let v=18.41+3.83*j
     m.flat(0,.035,v,6.42,3.83,0x948979,2,2.4)
     for(let s of [-1,1]){
       m.flat(s*3.23,.046,v,.24,3.81,0xa7a09a,21,1.3)
       m.flat(s*3.51,.03,v,.34,3.83,0xe2e1dc,3)
     }
   }
 })
 // Field of precast planters, old bolts and a broken run of site fencing.
 for(let s of [-1,1]){
   for(let j=0;j<3;j++){
     const X=x+s*(j?5.33:10.21),Z=z+[14.7,20.56,28.76][j]
     wall(X,Z,3.48,1.29,.87)
     job(X,Z,m=>{
       const r=rng(495+j+95*s)
       m.shadow(0,.087,0,5.6,2.95)
       m.box(0,.06,0,3.29,.81,1.123,0x878078,21)
       m.box(0,.47,0,3.48,.162,1.29,0xb7b09d,21)
       m.flat(0,.552,0,3.21,1.01,0x443832,8)
       m.flat(-.51,.564,-.031,2.13,.77,0xccc6bd,3)
       for(let k=0;k<23;k++){
         const u=(r()-.5)*3,v=(r()-.5)*.8,h=.597+r()*.59
         const tip=[u+.176*r(),h,v+.18*r()]
         m.beam([u,.552,v],tip,.021,0x614d39)
         if(k%2)m.beam([u+.065,h-.129,v],[u-.113,h+.039,v-.046],.013,0x665342)
       }
     })
   }
   for(let j=0;j<3;j++){
     const X=x+s*16.36,Z=z+5.2*j
     wall(X,Z,.36,5.2,2.18)
     job(X,Z,m=>{
       m.box(0,1.137,0,.076,1.95,5.13,0x3c656a,10)
       for(let i=0;i<32;i++)m.box(0,1.137,(i-15.5)*.161,.109,1.949,.044,0x315458)
       for(let u of [-2.55,0,2.55])m.box(0,.93,u,.183,2.55,.14,iron,10)
       m.box(0,2.14,0,.184,.076,5.2,0xd3dce2,3)
     })
   }
 }
 job(x,z,m=>{
   m.box(0,1.12,0,29.67,4.87,23,0x937961,7)
   for(let s of [-1,1]){
    for(let u of [-1,1]){
     // The four shafts, roof plant rooms and cantilevered end walls.
     const X=s*8.71,Z=u*6.66
     m.box(X,19.7,Z,11.44,32.62,7.79,0xaec4cd,6)
     m.box(s*4.68,20.06,Z,3.54,33.66,7.92,slate,6)
     m.box(s*6.27,36.69,Z,6.52,1.04,6.23,0xb7c9ce,6)
     m.box(s*6.27,37.25,Z,6.84,.119,6.55,0xd4e1e4,3)
     for(let i=0;i<17;i++){
      m.box(s*2.88,5.04+i*1.77,Z,.139,.976,7.55,glass,27)
      m.box(X,4.2+i*1.77,Z,11.52,.083,7.946,0x718992)
     }
     m.box(s*4.69,20.39,u*10.67,3.44,33.03,.22,0xbbd1dc,6)
     for(let i=0;i<5;i++)m.box(s*(3.25+i*.714),20.31,u*10.803,.05,33.12,.083,slate)
    }
    // Broad elevations face Shevchenko and Moskovsky. The gaps and
    // suspended corridors belong to the short ends facing the castle.
    for(const y of [10.26,27.68]){
     m.box(s*10.08,y,0,3.54,2.67,6.12,slate,6)
     m.box(s*11.87,y+.14,0,.106,1.09,5.84,glass,27)
     for(let i=-6;i<=6;i++)m.box(s*11.944,y+.14,i*.428,.076,1.18,.057,pale)
    }
    m.box(s*10.62,13,0,7.88,1.96,6.17,0x829caa,6)
    // Deep support piers below the projecting north bank, and the
    // recessed continuous bands between them, seen across Shevchenko.
    m.box(s*9.56,5.94,-11.19,4.38,4.83,1.12,0x9ca6a6,6)
    for(const u of [-1,1])m.box(s*9.56+u*2.08,5.94,-11.79,.179,4.83,.16,slate)
    if(s<0){
      m.box(0,6.07,-11.23,14.64,4.94,.39,0x859097,6)
      for(let j=0;j<3;j++){
       const y=4.55+j*1.54
       m.box(0,y,-11.47,14.59,.926,.121,glass,27)
       m.box(0,y+.61,-11.51,14.6,.256,.32,pale,6)
       for(let i=-9;i<=9;i++)m.box(i*.761,y,-11.56,.087,.94,.062,slate)
      }
    }
    // Set-back service glazing below the projecting window banks.
    m.box(s*9.54,3.48,0,7.6,2.36,5.89,0x393e3d,27)
    for(const y of [2.77,3.64,4.52])m.box(s*13.39,y,0,.23,.112,5.95,pale)
    m.box(0,19.5,s*6.66,6.1,31.76,7.8,slate,6)
    for(let i of [-4,4]){
     m.box(i*1.41,2.484,s*11.64,1.382,2.14,.167,0x484842,10)
     for(let j=0;j<3;j++)m.box(i*1.41,2.06+j*.48,s*11.739,1.36,.035,.041,0x6a6259)
    }
    m.box(0,2,s*11.54,9.25,3.52,.243,iron)
    m.box(0,1.72,s*11.78,8.48,2.77,.25,glass,27)
    for(let i=-3;i<=3;i++)m.box(i*1.142,1.71,s*11.944,.095,2.87,.154,slate)
    m.box(0,3.49,s*12.01,10.36,.636,2.72,pale,6)
    for(let i of [-4,-2,0,2,4]){
     m.box(i,3.149,s*12.69,.99,.064,.208,i===-2?iron:0xffe6a9,i===-2?0:-1)
     if(i!==-2)m.glow(i,3.04,s*12.696,.69,0xf4c879)
    }
    for(let i of [-1,1]){
     m.box(i*4.77,1.61,s*12.641,.288,3.18,.426,0xb4afa3,10)
     m.guard(i*4.77,s*12.641,.288,.426,3.18)
     m.box(i*.209,1.554,s*11.997,.058,.722,.123,0x9a7849)
    }
    m.label(1.69,1.82,s*11.921,.89,.417,'ВХОДА НЕТ','#e9dfcf','#782f21',s>0?0:PI)
    for(let j=0;j<3;j++)m.tread(0,.104+j*.137,s*(12.974-j*.393),10.723,.188,.402,0x8c8173,21)
    m.guard(0,s*11.78,9,.51,3)
    for(let u of [-12.2,-7.95])m.box(u*s,4.03,0,.6,3,22.26,0xb7b0a5)
    for(let j=0;j<4;j++)m.box(s*(8.1+j*1.61),1.81,-11.57,.14,3.52,.23,0xa99884,21)
    for(let j=0;j<6;j++){
     const y=37.42+.76*j
     m.beam([-8-.36*s,y,3],[-8+.36*s,y+.76,3],.053,j%2?pale:0xac3d2c)
    }
   }
   for(const s of [-1,1])m.box(-8+s*.36,39.61,3,.069,4.91,.068,pale)
   m.box(-8,36.98,3,1.86,1.17,1.76,iron,10)
   m.glow(-8,42,3,1.64,0xff3816)
 })
 // Bevelled precast frames, with recessed pairs of panes and a dark service floor.
 function bank(X,Z,a,side,center=false){
  job(X,Z,m=>{
    const bays=side?5:center?6:4,pitch=side?1.66:center?2.135:1.982,span=bays*pitch
    m.box(0,19.61,-1.23,span,31.29,2.35,0x626664,21)
    for(let y of [4.03,12.95,35.18])m.box(0,y,0,span+.16,1.927,.742,pale,6)
    if(!side){
     m.box(0,11.38,.097,span,1.34,.213,glass,27)
     for(let j=0;j<2*bays;j++)m.box(j*pitch/2-span/2,11.4,.225,.093,1.31,.102,slate)
     for(const y of [10.68,12.06])m.box(0,y,.27,span,.17,.49,pale,6)
     if(!center)m.box(0,11.4,.32,2.194,1.86,.48,slate,6)
    }
    for(let i=0;i<bays;i++){
     const x=(i+.5-bays/2)*pitch
     m.box(x-pitch*.465,11.821,.143,.138,2.36,.344,slate)
     for(let j=0;j<14;j++){
      if(Z<z&&!side&&j<2)continue
      const y=j<3?5.89+j*1.87:14.84+(j-3)*1.844
      const signal=j===6&&i===1&&!side&&!center,half=signal?.323:.281
      const pt=(k,f)=>[x+[-1,1,1,-1][k]*pitch*(f?half:.5),y+[-1,-1,1,1][k]*(f?.581:.921),f?.027:.441]
      for(let k=0;k<4;k++)m.quad(pt(k,0),pt((k+1)%4,0),pt((k+1)%4,1),pt(k,1),[pale,0xadbabe,0x818e95,0xb8c3c4][k])
      m.quad(pt(0,1),pt(1,1),pt(2,1),pt(3,1),signal?0xc68a42:tint(glass,1+.29*sin(i*3+j*2)),27)
      m.box(x,y,.066,.059,1.167,.081,slate)
     }
    }
    for(let u of [-1,1])m.box(u*span/2,20,-.94,.163,32.27,2.77,pale,6)
    for(let u=0;u<=bays;u++)m.box(u*pitch-span/2,36.36,0,.042,.597,.05,iron)
    m.box(0,36.65,0,span,.06,.05,iron)
  },false,a,relief.grade(x,z))
 }
 for(let s of [-1,1]){
  bank(x,z+s*10.846,s>0?0:PI,false,true)
  for(let u of [-1,1])bank(x+u*10.367,z+s*10.846,s>0?0:PI,false)
  for(let u of [-1,1])bank(x+s*14.622,z+u*6.66,s*PI/2,true)
  light(x,3.11,z+s*12,6,0xc0dcee)
  spots.push({x,z:z+s*12.4,kind:'inspect',facade:[x+1.69,1.82,z+s*11.921,1.56,.04,s>0?-.19:PI+.19],line:'На стекле объявление. «В связи со сносом здания вход временно перенесён на восемнадцатый этаж».'})
 }
}

// One of the two amber windows in the recessed bays closes like an eyelid.
// Match bank()'s fourth upper row, including the central mullion.
function houseWindows(m,t){
 const k=clamp((t-1.42)*2.2)*clamp((5.19-t)*2.2)
 if(k<=0)return
 const y=relief.grade(-51,-221)+14.84+3*1.844
 for(const side of [-1,1])for(const tower of [-1,1]){
   const open=tower===side?clamp((abs(t-3.49)-.12)/.22):1
   m.at(-51+tower*10.367-side*.991,-221+side*10.846,side>0?0:PI,y)
   for(const pane of [-1,1]){
     m.box(pane*.33,0,.048,.593,1.14,.017,0x18202a,-1)
     if(open>.01)m.box(pane*.33,0,.071,.593,1.14*open,.016,tint(0xffc781,k),-1)
   }
   if(open>.01)m.glow(0,0,.55,2.95*open,tint(0xfaa04f,k))
 }
}

function oceanLiner(m){
 const white=0xece7da,steel=0x888d90,ochre=0xc79852,black=0x252731,glass=0x273c4d,green=0x285e4c
 const b=(...a)=>m.box(...a),line=(...a)=>m.beam(...a)
 const frames=[[-29.7,.45,.62],[-28.4,2.56,.26],[-25.9,3.97,.1],[-19.1,4.44,0],[12,4.44,0],[18,4.27,.39],[24,3.26,.94],[29.1,1.68,1.58],[32,.04,2.07]]
 for(const s of [-1,1]){
   const pt=(i,j)=>{
    let [u,w,y]=frames[i]
    return [u*[.91,.944,.957,.991,1][j],[-1,.3,.68,3.8,4.12][j]+[0,.01,.05,.97,1][j]*y,s*w*[.73,.936,.976,1,1][j]]
   }
   for(let i=1;i<frames.length;i++){
    for(let j=0;j<4;j++)m.quad(pt(i-1,j),pt(i,j),pt(i,j+1),pt(i-1,j+1),[0x462e2a,green,white,0xd3cbbc][j],10,3,1)
    const a=pt(i-1,4),d=pt(i,4),p=(f,v)=>[mix(a[0],d[0],f),mix(a[1],d[1],f)+v,mix(a[2],d[2],f)]
    m.quad(a,d,[d[0],d[1],0],[a[0],a[1],0],0x997755,8)
    for(let v of [.31,.59])line(p(0,v),p(1,v),.044,white)
    for(let j=0;j<d[0]-a[0];j+=1.17)line(p(j/(d[0]-a[0]),0),p(j/(d[0]-a[0]),.6),.045,white)
   }
   const skin=(x,y)=>{
    const lo=onHull(frames,k=>pt(k,2),x),hi=onHull(frames,k=>pt(k,3),x)
    return mix(lo[2],hi[2],(y-lo[1])/(hi[1]-lo[1]))
   }
   for(let i=-22;i<16;i++){
    const x=i+.21,z=skin(x,3.02)
    b(x,3.02,z,.36,.346,.087,steel);b(x,3.02,z+s*.048,.253,.251,.032,glass)
   }
   nameBoard(m,s,skin,20.85,3.64,4.293,.76,'ВИТЯЗЬ','#19283b','#ece7da')
   for(let x of [-10.2,-3.3]){
    for(let u of [-1,1]){
     line([x+u*2.54,5.73,s*3.16],[x+u*2.2,8.185,s*4.12],.14,white)
     line([x+u*2.2,8.19,s*4.12],[x+u*1.96,6.51,s*4.19],.029,black)
    }
    m.cushion(x,6.69,s*4.13,5.28,1.067,1.36,0xe55c26,.49)
    m.cushion(x,7.19,s*4.13,4.75,.303,1.264,white,.13)
   }
 }
 for(const [x,y,w,d,h] of [[-2.61,4.1,32,7.99,2.13],[-.7,6.23,23.36,6.24,2.11],[6.68,8.34,6.65,6.17,1.934],[7.12,10.27,6.22,7.34,1.569]]){
  b(x,y+h/2,0,w,h,d,white,10)
  b(x,y+h,0,w+.57,.163,d+.638,steel)
  b(x,y+h+.102,0,w+.57,.051,d+.638,white)
  for(const s of [-1,1]){
   for(let i=.72;i<w-.18;i+=1.21)b(x+i-w*.5,y+h*.617,s*(d/2+.033),.765,h*.378,.073,glass,27)
   for(let i=.62;i<d-.13;i+=1.13)b(x+s*(w/2+.029),y+h*.617,i-d/2,.083,h*.36,.666,glass)
  }
 }
 for(let [y,h,c] of [[8.24,2.53,ochre],[10.77,.59,white],[11.36,.42,0x4681a8],[11.78,1.04,black]])m.cone(-4.3,y,0,1.63,1.63,h,c,22)
 for(let x of [-20,15.77]){
  const deckAt=u=>onHull(frames,i=>[frames[i][0],4.12+frames[i][2],frames[i][1]],u)
  const foot=deckAt(x)[1]-.02
  m.cone(x,foot,0,.316,.125,17.36-foot,ochre)
  for(let y of [11.77,15.37,16.367])b(x,y,0,.121,.13,4.48,ochre)
  for(let s of [-1,1]){
   const [u,y,w]=deckAt(x+s*6.37)
   const cleat=x*s>0?[u,y,s*(w-.29)]:x<0?[u,6.35,3.67]:[u,11.96,-3.41]
   b(...cleat,.213,.134,.184,steel)
   line([x,16.93,0],cleat,.036,black)
   // Swing the forward derrick outside the bridge wing.
   const tip=x>0&&s<0?[11.62,11.23,-4.55]:[x+7.385*s,11.23,s*1.32]
   line([x,6.31,0],tip,.21,ochre)
   line([x,15.96,0],tip,.039,black)
  }
  m.glow(x,17.39,0,.872,0xd78f58)
 }
 line([-20,17,0],[15.77,17,0],.032,black)
 m.cone(6.7,11.9,0,.142,.06,4.1,white)
 b(6.7,15.15,0,.481,.392,3.342,white)
}
function submarine(m){
 const skin=0x232e35
 const section=(j,k)=>[22.61*cos(j*PI/28),.49+2.18*sin(j*PI/28)*sin(k*PI/9),2.37*sin(j*PI/28)*cos(k*PI/9)]
 for(let i=0;i<28;i++){
  for(let k=0;k<18;k++)m.quad(section(i,k),section(i+1,k),section(i+1,k+1),section(i,k+1),skin,10)
 }
 m.cushion(1.43,4,0,6.65,4.4,1.8,0x344047,.78)
 m.label(1.95,4.76,-.918,2.32,.642,'Б-413','#ebe6cf','#344047',PI)
 for(let i=0;i<5;i++)m.cone(i*.74-.36,6.11,0,.092,.084,1.15+.68*(i%3),0x6a7075)
 // The two uppermost vertices of every section form a strip of
 // constant height across the crown. Seat the coaming on *those* vertices,
 // including on the taper, and break both rails at the conning tower.
 const deck=(i,s,dy=0)=>{
   const [x,y,z]=section(i,4)
   return [x,y+dy,s*z*.88]
 }
 for(let i=6;i<22;i++){
   m.quad(deck(i,-1,.017),deck(i,1,.017),deck(i+1,1,.017),deck(i+1,-1,.017),0x445157,10)
   for(const s of [-1,1]){
     m.beam(deck(i,s),deck(i+1,s),.093,0x303b42)
     if(i>=12&&i<15)continue
     for(const h of [.37,.733])m.beam(deck(i,s,h),deck(i+1,s,h),h>.5?.046:.024,0x899397)
   }
 }
 for(const i of [6,7,8,9,10,11,12,15,16,17,18,19,20,21,22]){
    for(const s of [-1,1]){
      m.beam(deck(i,s,-.061),deck(i,s,.75),.057,0x68757d)
      m.box(...deck(i,s,.048),.139,.083,.119,0x525b5b)
    }
    if(i===12||i===15)for(const s of [-1,1])for(const h of [.37,.733]){
      const [x,y,z]=deck(i,s,h)
      m.beam([x,y,z],[i===12?4.14:-1.55,y,z],h>.5?.046:.024,0x899397)
    }
    if(i===6||i===22)for(const h of [.37,.733])m.beam(deck(i,-1,h),deck(i,1,h),.043,0x899397)
 }

}

function maritimeWalk({job,wall,spots,light,bench,projected}){
 const white=0xefe8d6,metal=0x586365,green=0x495548,black=0x242c2d
 job(-423,35,oceanLiner,false,0,-1.81)
 job(-366.9,32.2,submarine,false,0,-1.81)
 wall(-386.1,17.41,23.71,2.4,14)
 for(const i of oceanSupports)wall(-363.11+.935*i,20.06+.56*cos(i*.19),.31+abs(i)*.05,.31,4.2)
 // Paving extends past the clipped survey mesh. The steel piles meet the water.
 for(let i=0;i<10;i++){
  const x=-352.5-i*10
  job(x,13,m=>{
   m.flat(0,.026,0,10.01,27.28,0xb7ac9a,2,2.27)
   m.flat(0,.042,11.8,10.01,.77,0x76746d,8)
   m.box(0,-1,13.62,10.01,2.42,.41,0x817c76,21)
   for(let j=-5;j<5;j+=2){
    m.box(j,.692,13.49,.117,1.22,.13,white)
    for(let s of [-1,1])m.beam([j,.71+s*.398,13.49],[j+2,.71-s*.398,13.49],.059,white)
   }
   for(let y of [.244,1.153,1.27])m.box(0,y,13.49,10,.072,.088,white)
   if(i===0)m.box(5,.692,13.49,.117,1.22,.13,white)
   m.cone(3,.021,13.09,.254,.251,.075,black)
   m.cone(3,.091,13.09,.197,.179,.414,black)
   m.cone(3,.496,13.09,.246,.239,.088,black)
   if(i%2===0){
    for(const s of [-1,1])m.box(.406*s,1.183,13.42,.09,.116,.184,metal)
    for(let j=0;j<20;j++){
     const p=k=>[.414*cos(k*PI/10),1.19+.414*sin(k*PI/10),13.348]
     m.beam(p(j),p(j+1),.137,j%5===0?white:0xe54020)
    }
   }
  })
 }
 for(let i=0;i<8;i++){
   const x=-379.13-8.67*i,z=20.24
   wall(x,z,4.86,1.34,2)
   job(x,z,m=>{
    m.box(0,.19,0,4.94,.34,1.438,0x767d80,21)
    m.shadow(0,.044,0,6.487,2.526)
    m.box(0,.369,0,4.99,.05,1.47,0xe5e2dc,3)
    m.box(1.71,.793,.601,.063,.87,.058,metal)
    m.box(1.71,1.174,.614,.866,.446,.09,0x28455d)
    m.label(1.71,1.174,.668,.823,.288,['МИНЫ','ТОРПЕДА','СНАРЯДЫ'][i%3],'#f4eed7','#28455d')
    if(i%3===0){
     for(let k of [-1,1]){
      const x=k*.93
      m.cone(x,.383,0,.386,.47,.29,black)
      for(let j=-5;j<5;j++)m.cone(x,1.196+.578*sin(j*PI/10),0,.578*cos(j*PI/10),.578*cos((j+1)*PI/10),.578*(sin((j+1)*PI/10)-sin(j*PI/10)),green,16)
      for(let j=0;j<9;j++){
       const p=r=>[x+cos(j*2.4)*r,1.196+sin(j*2.4)*r,r*.49]
       m.beam(p(.488),p(.741),.061,black)
      }
     }
    }else if(i%3===1){
     for(let s of [-1,1])m.box(s*1.21,.728,0,.174,.746,.833,metal)
     const P=(u,r,j)=>[u,1.182+r*cos(j*PI/8),r*sin(j*PI/8)]
     for(let [a,r,b,R,c] of [[-2.27,.079,-1.59,.316,green],[-1.59,.316,1.549,.316,green],[1.549,.316,1.721,.316,white],[1.721,.316,2.054,.244,black],[2.054,.244,2.301,.02,black]]){
      for(let j=0;j<16;j++)m.quad(P(a,r,j),P(a,r,j+1),P(b,R,j+1),P(b,R,j),c,10)
     }
     m.box(-2,.978,0,.432,.871,.056,green)
     m.box(-2,1.182,0,.422,.053,1,green)
    }else{
     for(let k=-2;k<=2;k++){
      const X=k*.548,h=1.48-.164*abs(k)
      m.cone(X,.393,0,.193,.181,h*.6,0xb3894c,16)
      m.cone(X,.393+h*.6,0,.178,.136,h*.22,green,16)
      m.cone(X,.393+h*.82,0,.136,.013,h*.18,black,16)
     }
    }
   })
   if(i%2)bench(x-3.98,z+.409,0)
   light(x,.88,z+1.231,4.91,0x95c6d3)
 }
 // The last tree bed meets the broken western quay at x = -448.
 // Leave the lip exposed. The timber, snow and step share the same cut.
 const west=-448+1.15
 for(let x=-408;x> -449;x-=10){
   const left=max(west,x-4.305),right=x+4.305,w=right-left
   job((left+right)/2,8.2,m=>{
     m.tread(0,.106,0,w,.162,9.573,0x857a66,8)
     m.flat(0,.189,0,w-.27,9.37,0xc0c1b2,3)
   })
 }
 for(let i=0;i<8;i++){
   const x=-405-5.62*i
   wall(x,7,.48,.48,6)
   job(x,7,m=>{
     m.cone(0,-.074,0,.334,.14,5.783,0x453832,9,8)
     for(let j=0;j<27;j++){
      const a=j*2.4,h=2+j%7*.43
      m.beam([0,h,0],[cos(a)*1.14,h+1.86,sin(a)*1.14],.114,0x443630)
      for(let k of [-1,1])m.beam([cos(a)*.95,h+1.55,sin(a)*.95],[cos(a+k*.39)*1.82,h+2.42,sin(a+k*.39)*1.82],.04,0x493834)
     }
    })
 }
}
function littleCitizens({job,wall,spots}){
 for(const [who,x,z,y,yaw,remark] of [
  [0,1.306,6.117,1.275,0,'Дедушка Карл. За ночь очки опять запотели.'],
  [1,-379.44,26.49,1.306,PI,'Витя вышел в море на двойном листочке в клетку.'],
  [2,-212.7,99.28,.86,1.41,'Папа Лео. Шляпу снял, а так и не решил, с кем поздороваться.']
 ]){
   spots.push({x:x+.37*sin(yaw),z:z+.37*cos(yaw),kind:'inspect',line:remark,homlin:{x,z,y,yaw,who}})
   if(who===2)wall(x,z,.51,.51,1.1)
   job(x,z,m=>{
    if(who===2){
     m.cushion(0,.37,-.135,.49,.74,.34,0x645e58,.018,314)
     m.cushion(0,.794,-.145,.552,.132,.389,0x878583,.014,314)
    }
    castCitizen(m,y,who)
   },false,yaw)
 }
}

// Reserve the paved square and the open western range during seeded planting.
function castleGround(x,z){
 return x>-166&&x< -3&&z> -264+.155*(x+3)&&z< -195+.143*(x+3)
}
function castleHill({job,projected,wall,lineWall,tree,light,corners}){
 const {cut:[x,z,a,w,d],walk,court,beds,aisle,trees}=district.castleHill
 const at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
 const snow=0xdce1df,iron=0x293237,stone=0xb6aca0,wood=0x77523c
 // The survey ring follows the outside of the masonry. Expose a smaller
 // rectangle within it, with a solid coping tied to the same four edges.
 const floorY=1.96
 for(let side of [-1,1])for(let across of [false,true]){
   const L=across?w:d,count=Math.ceil(L*2/2.5)
   const edge=u=>across?at(u,side*d):at(side*w,u)
   lineWall(...edge(-L),...edge(L),.29,1.15)
   for(let j=0;j<count;j++){
    const span=L*2/count,mid=-L+(j+.5)*span,[X,Z]=edge(mid)
    const h=u=>relief.grade(...edge(mid+u)),l=-span/2,r=-l
    job(X,Z,m=>{
     const p=(u,v,y)=>[u,h(u)+y,v]
     const b=(u,v)=>[u,floorY-.1,v]
     for(const s of [-1,1]){
      const v=.155*s
      m.quad(b(l,v),b(r,v),p(r,v,.14),p(l,v,.14),0x726252,21,span/1.5,2)
      m.quad(p(l,v,-.123),p(r,v,-.123),p(r,v,.152),p(l,v,.152),stone,21)
     }
     m.quad(p(l,-.16,.155),p(r,-.16,.155),p(r,.16,.155),p(l,.16,.155),snow,3)
     for(const y of [.208,.971,1.143])m.beam(p(l,0,y),p(r,0,y),.031,iron)
     // Joints in the pale coping, and the small feet under each panel.
     m.beam(p(0,-.16,.157),p(0,.16,.157),.012,0x645f56)
     m.box(l,h(l)+.176,0,.136,.047,.142,iron)
     m.box(l,h(l)+.65,0,.065,1.043,.065,iron)
     for(let k=1;k<14;k++){
       const u=l+k*span/14
       const long=k===7
       m.box(u,h(u)+(long?.665:.588),0,.017,long?.962:.767,.017,iron)
     }
    },false,a+(across?0:-PI/2),0)
   }
 }
 // Fieldstone footings, spalled brick courses and irregular snow caps.
 // Heights in the trench are independent of the street above.
 function cellar(u,v,fn,detail=false){
   job(...at(u,v),m=>{m.at(x,z,a);fn(m)},detail,0,floorY)
 }
 cellar(0,0,m=>{
   m.flat(0,0,0,2*w+.2,2*d+.2,0x6a5141,8,2.4)
   for(const s of [-1,1]){
     m.box(s*(w-.61),.25,0,1.07,.59,40.31,0x85705b,21)
     for(let j=0;j<14;j++){
      const v=-18.83+j*2.88
      m.flat(s*(w-.61),.55,v,1.02,2.61,j%3?0xb7af9f:0x9c9081,3)
     }
   }
   for(const [u,v,l,b] of [[-2,-7,4.7,3.8],[3.6,4.8,3.5,4.4],[-1.3,15.2,5.1,3.2]]){
    m.flat(u,.036,v,l,b,0x53646c,27)
    for(let i=0;i<5;i++)m.flat(u-.4+i*.16,.046,v+.46*i-1,.85+.4*sin(i),.04,0xa7b0b0)
   }
 })
 function ruin(u,v,L,along,H,width,seed){
   const count=Math.ceil(L/.63),step=L/count
   const pt=(t,s)=>along?[u+s,v+t]:[u+t,v+s]
   cellar(u,v,m=>{
    const rand=rng(seed)
    for(let j=0;j<count;j++){
     const [U,V]=pt((j+.5)*step-L/2,0)
     const h=H+rand()*.34+.32*sin(j*.48+seed)-.19,b=width+.23*rand()
     const block=(y,W,B,c,t)=>m.box(U,y,V,along?b:W,B,along?W:b,c,t)
     block(h*.38-.03,step+.012,h*.76+.06,tint(0x9a8674,.84+rand()*.28),21)
     block(h*.875,step+.01,h*.25,tint(0x935e48,.66+rand()*.47),7)
     // Split fieldstones stand proud of the damp mortar. Break up the
     // otherwise continuous flat brick cap with isolated patches of snow.
     for(const side of [-1,1]){
       const [X,Z]=pt((j+rand()*.52+.21)*step-L/2,side*b*.337)
       const R=.184+.186*rand(),base=h-.23*R
       const grey=tint(j%3?0xb7a891:0x958673,.72+.41*rand())
       const rock=(t,r,y)=>[X+R*r*cos(t*PI/3),base+R*y,Z+R*r*.79*sin(t*PI/3)]
       for(let i=0;i<6;i++){
         const a=rock(i,.623,.51),c=rock(i+1,.623,.51)
         m.quad(rock(i,1,0),rock(i+1,1,0),c,a,tint(grey,.87+.11*cos(i)),21)
         m.tri(a,c,rock(1,.17,.67),(j+side)%3?grey:snow,3)
       }
     }
     if(rand()>.48)m.flat(U,h+.012,V,along?b*.69:step,along?step:b*.69,snow,3)
    }
   })
   cellar(u,v,m=>{
    const rand=rng(seed+803)
    for(let i=0;i<count*2;i++){
     const [U,V]=pt((rand()-.5)*L,(i%2?1:-1)*width*.46),r=.13+.196*rand()
     m.cone(U,.19+rand()*H*.48,V,r,.63*r,r*1.14,tint(0xc3ac91,.63+rand()*.53),6,21)
    }
   },true)
 }
 for(const s of [-1,1])ruin(s*(w-1.6),1.83,34.4,true,s<0?1.72:2.79,1.02,48+s)
 ruin(.42,1.4,29.3,true,1.62,.92,921)
 for(const [i,v] of [-13,-8.6,-2.36,3.7,9.43,14.61,18.68].entries()){
   ruin(-2.74,v,4.71,false,1.41+.36*(i%3),.84,113+i)
   if(i!==3)ruin(3.36,v,3.07,false,1.75+.28*(i%3),.76,323+i)
 }
 // Curved base of the corner tower. Leave the broken sector open.
 cellar(-2,-16,m=>{
   for(let i=0;i<24;i++){
    const phi=(i-4)*PI/14,H=2.21+.215*sin(i*.671)
    const p=(k,r,y)=>[-1.47+r*cos(phi+k*PI/14),y,-15.58+r*sin(phi+k*PI/14)]
    for(const r of [2.83,4.048]){
     m.quad(p(0,r,0),p(1,r,0),p(1,r,H-.38),p(0,r,H-.38),0xa08c7a,21)
     m.quad(p(0,r,H-.38),p(1,r,H-.38),p(1,r,H),p(0,r,H),0xa35237,7)
    }
    for(const k of [0,1])m.quad(p(k,2.83,0),p(k,4.048,0),p(k,4.048,H),p(k,2.83,H),0x885239,7)
    m.quad(p(0,2.83,H),p(1,2.83,H),p(1,4.048,H),p(0,4.048,H),i%5?snow:stone,3)
   }
 })
 // Broken barrel vault and the two plank crossings used during excavation.
 for(const v of [-5.7,12.1])cellar(-2.61,v,m=>{
   const p=(i,t,r)=>[-2.63+r*cos(i*PI/13),1.07+r*sin(i*PI/13),v+t]
   for(let j=0;j<13;j++){
    const back=1.39+.276*sin(j*9+v)
    for(const r of [1.32,1.607])m.quad(p(j,-1.34,r),p(j+1,-1.34,r),p(j+1,back,r),p(j,back,r),0x965237,7)
    for(const t of [-1.34,back])m.quad(p(j,t,1.32),p(j,t,1.607),p(j+1,t,1.607),p(j+1,t,1.32),j%3?0xbf714d:0x93492e,7)
   }
   for(const s of [-1,1])m.box(-2.63+s*1.47,.52,v,.313,1.13,2.7,0x846450,7)
 })
 for(const v of [-10.54,6.21])cellar(4,v,m=>{
   for(const s of [-1,1]){
    m.box(3.13,2.99,v+.48*s,5.99,.179,.124,wood,8)
    for(const u of [.86,5.42])m.box(u,1.51,v+.48*s,.134,3.05,.136,wood,8)
   }
   for(let i=0;i<23;i++)m.box(.33+i*.255,3.125,v,.239,.102,1.21,tint(0xa48664,.87+.11*sin(i)),8)
   for(const s of [-1,1]){
     m.beam([.42,.053,v+s*.245],[1.68,3.4,v+s*.245],.056,iron)
     for(const u of [.86,3.3,5.42])m.box(u,3.62,v+.56*s,.064,1.01,.066,wood,8)
     m.box(3.14,4.11,v+.56*s,4.62,.075,.079,wood,8)
   }
   for(let j=0;j<12;j++)m.box(.5+j*.103,.26+.273*j,v,.05,.043,.55,iron)
 })
 // Stone and granite inlays follow the triangles of the hill. Split long
 // paving into independently streamed groups and keep world-space UVs.
 function paving(points,y,color,size){
   for(let i=0;i<points.length;i+=6){
    const X=(points[i]+points[i+2]+points[i+4])/3,Z=(points[i+1]+points[i+3]+points[i+5])/3
    projected(X,Z,m=>{
      m.at()
      for(let j=i;j<i+6;j+=2){
       const U=points[j],V=points[j+1]
       m.point([U,y,V],color,291,(U+.155*V)/size,(V-.155*U)/size)
      }
    })
   }
 }
 paving(court,.038,0xa9a29a,1.38)
 paving(walk,.044,0xbeb5a8,1.06)
 for(const ring of beds)corners(ring,(X,Z,U,V,L,A)=>{
   projected((X+U)/2,(Z+V)/2,m=>{
    m.flat(0,.054,0,L+.06,.27,0x8b7867,21)
    m.flat(0,.061,0,L,.131,snow,3)
   },false,A)
 },true)
 function lane(X,Z,U,V,B){
   const L=hypot(U-X,V-Z),A=Math.atan2(Z-V,U-X)
   projected((X+U)/2,(Z+V)/2,m=>{
    m.flat(0,.053,0,L,B,0xaf796d,291,1.06)
    m.flat(0,.059,0,L,B*.68,0xbfb5aa,291,1.06)
    for(const s of [-1,1])m.flat(0,.064,s*B*.348,L,.088,0x7d6159,21)
   },false,A)
 }
 lane(-163,-213.88,-89,-204.11,5.55)
 // Tile border parallel to the inset iron fence. The joint between
 // the paving and the rail must not reveal the underlying earth.
 for(let j=0;j<8;j++){
   const L=d/4
   projected(...at(w+2.31,(j-3.5)*L),m=>{
     m.flat(0,.052,0,4.62,L+.005,0xa59c90,291,.79)
     for(const u of [-1.76,-.22,.13]){
       m.flat(u,.066,0,.079,L,0x886458,21)
     }
     for(const u of [-2.08,-1.15])m.flat(u,.063,0,.49,L,0x98675b,291,.74)
   },false,a)
 }
 lane(-92,-207,-88.71,-239,4.27)
 for(const [X,Z,r] of [[-161.76,-213.84,4.13],[-141.6,-211.13,2.99],[-119.49,-208.17,2.93]]){
   projected(X,Z,m=>{
    for(let j=0;j<32;j++){
     const p=(i,b,y)=>[r*b*cos(i*PI/16),y,r*b*sin(i*PI/16)]
     m.quad(p(j,.77,.07),p(j,1,.07),p(j+1,1,.07),p(j+1,.77,.07),0xa96758,21)
     m.tri([0,.071,0],p(j,.77,.071),p(j+1,.77,.071),0xc0ad95,21)
    }
   })
 }
 // Swan-neck lanterns stand on the inner side of the iron rail.
 function lantern(X,Z,A){
   wall(X,Z,.29,.29,4.26)
   job(X,Z,m=>{
    m.cone(0,.01,0,.157,.109,.566,iron,8)
    m.cone(0,.56,0,.074,.048,3.38,iron,8)
    for(let i=0;i<9;i++){
      const p=j=>[.497-.497*cos(PI*j/9),3.94+.494*sin(PI*j/9),0]
      m.beam(p(i),p(i+1),.049,iron)
    }
    const curl=i=>{
      const t=i*.494,r=.32-.016*i
      return [.338-r*cos(t),3.955+r*sin(t),0]
    }
    for(let i=0;i<12;i++)m.beam(curl(i),curl(i+1),.027,iron)
    m.beam([0,3.41,0],curl(10),.027,iron)
    m.cone(0,.51,0,.13,.076,.16,iron,8)
    for(const y of [.14,.58,3.44])m.cone(0,y,0,y>3?.084:.143,y>3?.084:.143,.057,iron,8)
    m.cone(.991,3.86,0,.263,.064,.148,iron,8)
    m.cone(.991,3.54,0,.122,.186,.32,0xffdeb1,8,-1)
    m.cone(.991,3.47,0,.051,.157,.07,iron,8)
    m.glow(.991,3.7,0,.9,0xf8c07e)
   },false,A)
   light(X+.99*cos(A),3.62,Z-.99*sin(A),5.69,0xf5c990)
 }
 for(let j=-2;j<=2;j++)lantern(...at(w+4.41,j*8.46+2.64),a+PI)
 for(let j=0;j<6;j++)lantern(-157+j*11.65,-211.13+j*1.53,PI/2)
 // Retained fragment along Moskovsky, below the red paving.
 for(const [X,Z,U,V] of [[-155.6,-210.7,-156.8,-205.9],[-156.8,-205.9,-144.4,-204.7],[-144.4,-204.7,-126.7,-203.7],[-126.7,-203.7,-116.7,-202.2]]){
   const L=hypot(U-X,V-Z),A=Math.atan2(Z-V,U-X)
   lineWall(X,Z,U,V,.72,.83)
   projected((X+U)/2,(Z+V)/2,m=>{
    const n=Math.ceil(L/.75)
    for(let j=0;j<n;j++){
     const u=((j+.5)/n-.5)*L,h=.57+.18*sin(2.42*j)
     m.box(u,h/2,0,L/n+.01,h,.71,0x966449,7)
     m.flat(u,h+.008,0,L/n,.64,snow,3)
    }
   },false,A)
 }
 // The old plan remains reachable on both sides at its saved position.
 job(-101.81,-203,m=>{
   for(const s of [-1,1])m.box(1.15*s,.94,0,.085,2.24,.104,iron)
   m.box(0,1.41,0,2.82,.81,.106,iron)
   for(const s of [-1,1])m.label(0,1.42,.059*s,2.71,.56,'КОРОЛЕВСКИЙ ЗАМОК','#e6dac2','#50372b',s<0?PI:0,'enamel')
 })
 lineWall(-103.19,-203,-100.43,-203,.16,2)
 // Keep two long aisles open. The row on Shevchenko is separated from
 // traffic by a grass verge. The central corridor frames the lit windows.
 const [[X,Z],[U,V]]=aisle,A=Math.atan2(U-X,V-Z)
 const lot=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
 // Older square concrete panels and patched expansion joints under the bays.
 for(let i=0;i<13;i++)for(let j=0;j<4;j++){
   projected(...lot(i*5.31+3.46,j*5.31-3.98),m=>{
     m.flat(0,.042,0,5.29,5.29,tint(0xaca69e,1+.046*sin(i+11*j)),291,1.327)
     for(const side of [-1,1]){
       m.flat(side*2.53,.045,0,.173,5.29,0x776e64,21)
       m.flat(0,.045,side*2.53,4.9,.173,0x776e64,21)
     }
   },false,A)
 }
 for(const [first,last,v] of [[3,69,-4.36],[5,68,4.03],[5,66,13.69],[-76,-12,.2],[-39,-17,9.5]]){
   for(let j=first;j<last;j+=2.66){
    projected(...lot(j,v),m=>{
     m.flat(0,.048,0,.071,4.6,0xc3bca7,21)
     m.flat(.266,.049,2.28,.6,.078,0xc3bca7,21)
     if((j-first)%13<2.66)for(const s of [-1,1])m.flat(.79+s*.55,.054,.1,.077,3.66,0x776b61,1)
    },false,A)
   }
 }
 for(const [u,v,id,k,plate] of [
   [19,-4.36,4,0xe3aa38,'Н 829 ТМ  39'],[21.64,-4.36,2,0x626671,'Т 340 КХ  39'],
   [24.28,-4.36,4,0xd1cccc,'О 228 ВО  39'],[32.26,-4.36,4,0xcacdd0,'А 627 ВЕ  39'],
   [37.58,-4.36,8,0x566370,'Н 145 РК  39'],[48.2,-4.36,3,0x545851,'С 317 ЕЕ  39'],
   [9.65,-4.36,4,0xbabab2,'Н 385 АС  39'],[15,4,2,0x46514f,'С 649 ЕХ  39'],[40.2,-4.36,0,0x757887,'К 304 ЕН  39'],[48.89,13.69,5,0x493935,'Е 397 ОХ  39'],[-24.4,.2,9,0x879597,'Т 551 ОН  39'],[-51,.2,1,0x722e25,'А 198 ХЕ  39']]){
   const [q,b]=lot(u,v),yaw=A+(id%2?PI:0)
   const [W,L,,,,H]=coachwork[id]
   lineWall(...lot(u,v-L+W),...lot(u,v+L-W),2*W,H)
   job(q,b,m=>winterCar(m,id,k,plate),false,yaw)
 }
 for(const u of [1,65,-68]){
   const [q,b]=lot(u,-6.27)
   wall(q,b,.115,.115,2.76)
   job(q,b,m=>{
    m.box(0,1.3,0,.068,2.76,.068,0x657077,10)
    m.box(0,2.47,0,.697,.711,.069,iron)
    m.label(0,2.47,-.041,.665,.672,'P','#fafafa','#214f93',PI,'enamel')
    m.box(0,2.47,.046,.64,.675,.013,0x7f888b,10)
   },false,A)
 }
 // Tall concrete hoarding around the plinth. The gap in front of the
 // notice stays aligned with the two stair flights and the playable door.
 for(const s of [-1,1])for(let j=0;j<5;j++){
   const X=-51+s*(6.85+j*2.21),Z=-236.18
   lineWall(X-1.11,Z,X+1.11,Z,.191,1.77)
   job(X,Z,m=>{
    m.box(0,.85,0,2.19,1.83,.183,0x99978c,21)
    m.box(1.047,.888,0,.118,1.91,.28,0x666560,21)
    m.box(0,1.815,0,2.21,.098,.26,snow,3)
    for(let i=0;i<3;i++)m.box(0,.41+i*.52,-.093,1.923,.401,.032,tint(0x838071,.97+.065*sin(j+i)),21)
   })
 }
 // Short saplings on a grass strip, with a clear view of the towers
 // between the two vans. Leave the crosswalk at the west end free.
 projected(...lot(37,-8.26),m=>{
   m.flat(0,.078,0,64.5,2.28,0x88816a,8,1.96)
   for(let i=0;i<20;i++){
     m.flat(-30.4+i*3.2,.083,.32*sin(i*7),2.71,1.19,0xc1bdb0,3)
   }
   for(const side of [-1,1])m.flat(0,.087,side*1.14,64.52,.144,0xbfb8ab,21)
 },false,A)
 for(const [[q,b],[r,t],n] of [[...trees,10],[lot(4,-8.31),lot(69,-8.31),8]]){
   for(let i=0;i<=n;i++){
     if(n===8&&i===3)continue
     tree(mix(q,r,i/n),mix(b,t,i/n),(n===8?.575:1.15)+.116*sin(i*17))
   }
 }
}
