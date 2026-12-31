'use strict'
// Солнечный бульвар, 1. Local origin is the centre of the long west face
// of OSM way 48762219. The parking aisles and the two bays follow that way.
const marketGlass=[[-6.3,.14],[-6.52,1.49],[-7.17,2.984],[-8.574,4.126],[-10.19,4.991],[-12.02,5.686],[-13.53,5.46],[-14.16,5.202],[-14.62,7.407],[-16.79,6.949],[-19.36,5.721],[-21.234,4.038],[-22.419,2.077],[-23.04,-.11],[-23.198,-1.682],[-24.794,-1.283],[-25.12,-4.334],[-24.067,-6.82],[-22.86,-9.011],[-20.378,-10.65]]
function marketFacade(m){
 const steel=0x9ca5ad,green=0x1d5146,iron=0x2a353d,snow=0xd6d9d8,white=0xe7e9e7
 const tile=0xb9c0c3,blue=0x3169ad,glass=0x4b667d,red=0xe4302f
 const rect=(x,y,z,w,h,k,t=0)=>m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k,t)
 const box=(...a)=>m.box(...a)
 const bar=(a,b,w,k=steel,t=0)=>m.beam(a,b,w,k,t)
 // Back-painted glass. Each lite has a separate reflected horizon.
 function pane(A,B,y,Y,col,phase){
   const u=.065+.043*(phase%3),v=.409+.021*(phase%5)
   for(let [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    const p=i?B:A
    m.point([p[0],j?Y:y,p[1]],j?col:tint(col,.73),12,u+.28*i,v+.423*j)
   }
 }
 // The soffit projects over the pavement, leaving the sliding doors recessed.
 m.shadow(0,.068,1.53,19,7.44)
 m.flat(0,.052,1.894,13.74,4.32,0xc3bdb3,2,2.4)
 m.flat(0,.056,3.98,13.77,.16,snow,3)
 box(-.045,6.195,1.596,13.887,4.99,3.46,0x71777d,10,5.09)
 box(-.045,8.739,1.589,14.012,.173,3.527,snow,3)
 // Large square rain-screen panels. Dark joints and folded side return.
 for(let j=0;j<5;j++){
  const y=3.746+.983*j
  for(let i=0;i<14;i++){
   const k=tint(tile,.959+.026*sin(i*7.9+j*2.1))
   rect((i-6.5)*.99-.045,y,3.34,.969,.963,k)
  }
  for(let i=0;i<4;i++){
   const v=i*.846-.048
   m.quad([6.915,y,v],[6.915,y,v+.826],[6.915,y+.96,v+.826],[6.915,y+.96,v],tint(tile,.84))
  }
 }
 for(let z of [.621,1.599,2.618])box(0,3.689,z,13.789,.049,.054,steel)
 for(let x of [-6.15,-2.36,2.36,6.15]){
  m.shadow(x,.066,2.65,1.266,1.222)
  m.cone(x,.07,2.65,.301,.295,.319,steel,10,10)
  m.cone(x,.389,2.65,.24,.241,3.268,green,10,10)
  m.cone(x,3.571,2.65,.293,.325,.135,green,10)
  for(let y of [.467,1.357,3.363])m.cone(x,y,2.65,.249,.249,.043,0x51736c,10)
 }
 for(let x of [-4.25,0,4.25]){
  box(x,3.635,1.622,1.787,.091,.268,iron,10)
  box(x,3.575,1.622,1.663,.039,.159,x>1?steel:0xffe6c6,x>1?0:-1)
  if(x<=0)m.glow(x,3.481,1.622,.752,0xd3be96)
 }
 // Shopfront, aluminium profiles, safety stripes and automatic opener.
 box(0,1.854,.326,13.724,3.715,.635,iron)
 for(let j=0;j<12;j++){
  const x=(j-5.5)*1.13
  pane([x-.557,.657],[x+.557,.657],.136,3.584,j===5||j===6?0xa9bbc0:glass,j)
  box(x-.563,1.871,.675,.068,3.566,.079,steel,10)
  rect(x,1.238,.708,1.078,.066,0xe5b959)
  rect(x,.126,.707,1.075,.127,steel,10)
 }
 box(6.78,1.871,.675,.068,3.566,.079,steel,10)
 box(0,2.688,.716,13.7,.124,.108,steel)
 box(0,3.521,.716,13.7,.135,.117,green)
 for(let s of [-1,1]){
  const x=s*.581
  box(x,1.351,.739,1.152,2.52,.118,green,10)
  pane([x-.516,.807],[x+.516,.807],.23,2.529,0x6a7886,1)
  rect(x,1.231,.821,1.058,.096,0xffd57b)
  rect(x,.147,.821,1.061,.12,steel,10)
  rect(x,1.62,.814,.024,.153,white)
  for(let j of [-1,1])bar([x,1.69,.821],[x+.19*s,1.69+j*.081,.821],.021,white)
  for(let i=0;i<2;i++)box(s*(1.189+i*1.065),1.37,.718,.063,2.469,.118,green)
 }
 box(0,2.615,.785,4.586,.213,.197,green)
 box(0,2.635,.945,.32,.107,.166,iron)
 rect(0,2.622,1.035,.051,.035,0xf64e2a,-1)
 m.glow(0,2.651,1.051,.131,red)
 m.label(0,3.066,.747,1.075,.287,'ВХОД','#f3eee1','#1c5645')
 m.label(1.711,1.82,.752,.779,.383,'8 – 23','#f5eede','#245746')
 rect(1.711,1.146,.746,.511,.413,white,14)
 box(0,.079,1.285,3.491,.047,1.109,iron,23,.9)
 box(0,.117,.952,2.458,.069,.323,steel,10)
 // Illuminated price boards. Leave reflections in the intervening windows.
 for(let i of [-5,-3,3,5]){
  const x=i*1.129+(i<0?.561:-.561),k=i===3||i===-5?0x9a242a:0x295a47
  box(x,1.445,.719,1.017,1.843,.092,iron)
  rect(x,.566,.772,.955,1.746,0xf4ddae)
  rect(x,1.963,.78,.955,.343,k)
  m.label(x,2.121,.787,.908,.283,i<0?'СКИДКИ':'АКЦИЯ','#fff6ce',i<0?'#ab302f':'#285945')
  rect(x,.6,.78,.87,.335,k)
  m.label(x,.765,.787,.824,.287,'− 30 %','#fff4cc','#9a2623')
  for(let j=0;j<4;j++){
   const u=x+(j%2-.5)*.326,y=1.272+floor(j/2)*.319
   const pt=h=>[u+.205*cos(h*PI*.25),y+.194*sin(h*PI*.25),.799+.005*j]
   for(let h=0;h<8;h++)m.tri(pt(h),pt(h+1),[u,y,.801+.005*j],i<0?0xc22c19:0xe89327)
   m.tri([u,y+.171,.828],[u+.058,y+.27,.828],[u+.151,y+.273,.828],green)
   rect(u-.057,y+.053,.829,.068,.039,0xfacc8e)
  }
 }
 // Extruded strokes rather than a rectangular sign texture. Coordinates
 // run bottom to top in a 5 by 7 signwriter's grid.
 const glyph={
  В:[[0,0,0,7,3.56,7,4.7,6.25,4.7,4.59,3.64,3.64,0,3.64],[3.64,3.64,5,2.83,5,.88,3.67,0,0,0]],
  И:[[0,7,0,0],[.4,.344,4.6,6.656],[5,7,5,0]],К:[[0,0,0,7],[0,3.39,1.76,3.39,5,7],[1.76,3.39,5,0]],
  Т:[[0,7,5,7],[2.5,7,2.5,0]],О:[[1.4,0,0,1.4,0,5.6,1.4,7,3.6,7,5,5.6,5,1.4,3.6,0,1.4,0]],
  Р:[[0,0,0,7,3.8,7,5,5.9,5,4.2,3.8,3.14,0,3.14]],Я:[[5,0,5,7,1.2,7,0,5.92,0,4.24,1.2,3.18,5,3.18],[2.5,3.18,0,0]],
  С:[[5,6.26,3.91,7,1.44,7,0,5.55,0,1.45,1.44,0,3.91,0,5,.79]],У:[[0,7,2.5,2.96],[5,7,1.15,0,0,0]],
  П:[[0,0,0,7,5,7,5,0]],Е:[[5,7,0,7,0,0,5,0],[0,3.5,4,3.5]],М:[[0,0,0,7,2.5,2.87,5,7,5,0]],
  А:[[.08,.04,2.32,6.86],[2.68,6.86,4.92,.04],[1.16,2.51,3.84,2.51]]
 }
 function letters(text,y,f,b,depth,k,edge){
  for(let i=0;i<text.length;i++)for(let path of glyph[text[i]]){
   const pt=(j,q=.0)=>[f*((i-(text.length-1)/2)*7.5+path[j]-2.5),y+f*path[j+1],3.363+q]
   const w=f*b/2,closed=path[0]===path[path.length-2]&&path[1]===path[path.length-1]
   function joint(j,side){
    const P=pt(j)
    function normal(k){
     const x=path[k+2]-path[k],y=path[k+3]-path[k+1],h=hypot(x,y)
     return [y/h,-x/h]
    }
    const last=path.length-2
    if(!closed&&(j===0||j===last)){
     const [a,b]=normal(j?last-2:0),s=j?-1:1
     return [P[0]+w*(a*side+b*s),P[1]+w*(b*side-a*s),P[2]]
    }
    const A=normal(j?j-2:last-2),B=normal(j===last?0:j)
    const t=w*side/(1+A[0]*B[0]+A[1]*B[1])
    return [P[0]+t*(A[0]+B[0]),P[1]+t*(A[1]+B[1]),P[2]]
   }
   for(let j=0;j<path.length-2;j+=2){
    const base=[joint(j,1),joint(j+2,1),joint(j+2,-1),joint(j,-1)]
    const face=base.map(([x,y,z])=>[x,y,z+depth])
    m.quad(...face,k,-1)
    for(let n=0;n<4;n++)if(n%2===0||!closed&&(n===1?j+4===path.length:j===0))m.quad(base[n],base[(n+1)%4],face[(n+1)%4],face[n],edge)
   }
  }
 }
 letters('ВИКТОРИЯ',5.974,.206,1.413,.246,0xe03434,0x922421)
 letters('СУПЕРМАРКЕТ',4.55,.091,1.027,.129,0xe5e6da,0xb7bdbe)
 // Connected curtain walls wrap both rounded volumes. Each strip follows
 // the footprint rather than a full cylinder intersecting the pavement.
 const outline=marketGlass
 for(let j=0;j<outline.length-1;j++){
  const A=outline[j],B=outline[j+1]
  function P(t,y,d=0){
   const prev=outline[max(0,j-1)],next=outline[min(j+2,outline.length-1)]
   const nx=mix(B[1]-prev[1],next[1]-A[1],t),nz=mix(prev[0]-B[0],A[0]-next[0],t)
   const f=d/hypot(nx,nz)
   return [mix(A[0],B[0],t)+nx*f,y,mix(A[1],B[1],t)+nz*f]
  }
  const vertical=(y,h,d,k,t=0)=>m.quad(P(0,y,d),P(1,y,d),P(1,y+h,d),P(0,y+h,d),k,t)
  const slab=(y,d,D,k,t=0)=>m.quad(P(0,y,d),P(1,y,d),P(1,y,D),P(0,y,D),k,t)
  const high=j>=7,top=high?11.31:10.34,shade=.934+.159*sin(j*1.99)
  vertical(0,.536,0,0x687479,21)
  vertical(.514,top-.515,-.042,iron)
  for(let i=0;i<6;i++){
   const y=.53+(top-.53)*i/6,h=(top-.53)/6
   pane(A,B,y,y+h,tint(i<2?0x576574:i===2?0x638497:0x92b2c5,shade),j+i)
   bar(P(0,y,.031),P(1,y,.031),.067,0x263e50)
  }
  for(let t of [0,.5])bar(P(t,.432,.035),P(t,top,.035),t?.061:.096,0x263e50)
  for(let [y,h,d,col] of [[3.854,.326,.613,blue],[top-.13,.245,.374,steel]]){
   slab(y,-.236,d,0x273c51)
   vertical(y,h,d,col,10)
   slab(y+h,-.19,d,snow,3)
   bar(P(0,y+.031,d+.012),P(1,y+.031,d+.012),.062,steel)
  }
  slab(top+.118,-2.53,.186,snow,3)
  // Open white truss, alternating diagonal webs beneath the snow cap.
  const lo=top+.208,hi=top+1.079
  for(let y of [lo,hi])bar(P(0,y,.37),P(1,y,.37),.117,white)
  bar(P(0,lo,.37),P(.5,hi,.37),.087,white)
  bar(P(.5,hi,.37),P(1,lo,.37),.087,white)
  bar(P(.5,hi,.37),P(.5,lo,-.65),.058,steel)
  if(j===0||j===7)bar(P(0,lo,.37),P(0,hi,.37),.091,white)
  if(j===6||j===outline.length-2)bar(P(1,lo,.37),P(1,hi,.37),.091,white)
 }
 // Paving over the service aisles. Parked cars use the city's normal
 // vehicle batch so their position and collision geometry are identical.
 const park=(u,v,y)=>[-2+.776*u-.631*v,y,10.4+.631*u+.776*v]
 function paint(x,z,w,d,y,k,t=0,U=1,V=1){
  const at=(u,v)=>park(x+w*u*.5,z+d*v*.5,y)
  m.quad(at(-1,-1),at(1,-1),at(1,1),at(-1,1),k,t,U,V)
 }
 paint(3.48,-.3,25.39,14.93,.031,0xaaaeb1,1,6.5,3.75)
 for(let u of [0,5.19,10.38]){
  for(let s of [-1,1])paint(u,1.215*s,5.16,.119,.044,0xf2eee3,0)
  paint(u-2.595,0,.119,2.425,.044,0xf2eee3,0)
 }
 paint(12.975,0,.119,2.425,.044,0xf2eee3,0)
}
