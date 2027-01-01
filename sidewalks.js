'use strict'
// All models share the street atlas and the streaming cells used by buildCity.
function streetFurniture({job,wall,light,roads,spot},sheltersOnly=false){
 const iron=0x323841,rubber=0x17181c,steel=0x969da0,snow=0xe0e4e6,blue=0x295a91,ivory=0xdedbc8
 function panel(m,x,y,z,w,h,k,t=0){
  m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],k,t)
 }
 function end(m,x,y,z,w,h,k,t=0){
  m.quad([x,y-h/2,z+w/2],[x,y-h/2,z-w/2],[x,y+h/2,z-w/2],[x,y+h/2,z+w/2],k,t)
 }
 function disk(m,x,y,z,r,col,n=10,t=0){
  const pt=i=>[x+r*cos(2*PI*i/n),y+r*sin(2*PI*i/n),z]
  for(let i=0;i<n;i++)m.tri(pt(i),pt(i+1),[x,y,z],col,t)
 }
 function line(m,x,y,u,v,z,w,k,t=0){
  const d=w/(2*hypot(x-u,y-v)),dx=d*(v-y),dy=d*(x-u)
  m.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],k,t)
 }
 // Local u follows the kerb, +v looks out from the shop or shelter.
 function site(x,z,a){
  const c=cos(a),s=sin(a)
  function edge(u,v,U,V,h,th=.09){
   const dx=(U-u)*c+(V-v)*s,dz=(V-v)*c-(U-u)*s
   const n=Math.ceil(min(abs(dx),abs(dz))/.44)||1
   for(let i=0;i<n;i++)wall(x+c*u+s*v+dx*(i+.5)/n,z+c*v-s*u+dz*(i+.5)/n,abs(dx)/n+th,abs(dz)/n+th,h)
  }
  return {
   draw:(f,close=false)=>job(x,z,f,close,a),
   bulb:(u,y,v,r,k)=>light(x+c*u+s*v,y,z+c*v-s*u,r,k),
   edge,hull:(w,d,h)=>{
    for(let i of [-1,1]){
     edge(-w/2,i*d/2,w/2,i*d/2,h)
     edge(i*w/2,-d/2,i*w/2,d/2,h)
    }
   }
  }
 }
 function shelter(x,z,a,name){
  const p=site(x,z,a)
  spot(x+cos(a)*1.23-sin(a)*.37,z-sin(a)*1.23-cos(a)*.37,'timetable',name,a)
  p.edge(-1.99,-.67,1.99,-.67,2.52)
  p.edge(-1.99,-.67,-1.99,.51,2.52)
  p.edge(1.99,-.67,1.99,.51,2.52)
  p.edge(-1.69,-.26,.45,-.26,.84,.42)
  p.bulb(.98,2.19,.12,4.55,0xdedace)
  p.draw(m=>{
   const start=m.v.length
   m.shadow(0,.068,0,6.2,3.8)
   m.box(0,.04,0,4.44,.122,1.83,0x939597,2)
   m.box(0,.21,-.67,4.03,.22,.076,iron,10)
   // Frosted lower glazing, open slot across the top of the windbreak.
   panel(m,0,1.12,-.67,3.98,1.62,0x91a3ae,12)
   for(let i of [-1,1]){
    for(let v of [-.67,.51])m.box(i*1.99,1.26,v,.09,2.46,.096,iron,10)
    end(m,i*1.99,1.12,-.08,1.17,1.62,0x778490,12)
    m.box(i*1.99,1.94,-.08,.085,.064,1.2,steel,10)
   }
   m.box(0,1.94,-.67,4.02,.067,.08,steel,10)
   m.box(0,2.43,.04,4.38,.13,1.86,0x344c5c,10)
   m.box(0,2.53,.04,4.37,.078,1.85,snow,3)
   m.box(0,2.34,.919,4.38,.302,.117,iron)
   m.label(.05,2.34,.982,min(3.43,.178*name.length),.268,name,'#f8f6dd','#1d3955')
   m.box(-.61,.474,-.263,2.12,.096,.477,0xb09272,8)
   for(let i of [-1,1])m.box(-.61+i*.88,.28,-.255,.067,.41,.388,iron)
   for(let v of [.78,.92])m.box(-.61,v,-.508,2.12,.12,.068,0x9a7350,8)
   m.box(1.228,1.36,-.593,1.21,1.742,.142,iron,10)
   m.box(.98,2.342,.04,1.79,.042,.083,0xe3eae2,-1)
   m.glow(1.1,2.31,.04,.68,0x9ba9b7)
   seatFurniture(m,start,relief.grade(x,z))
  })
  p.draw(m=>{
   const start=m.v.length
   for(let v of [-.341,-.18])m.flat(-.61,.525,v,2.102,.017,iron)
   for(let x of [-.97,.533])m.box(x,1.226,-.657,.055,2.29,.078,iron)
   for(let i of [-1,1]){
    for(let h of [.32,1.07])m.box(i*1.99,h,-.08,.066,.059,1.2,iron)
    m.beam([1.98*i,1.95,-.63],[1.98*i,2.408,.557],.066,steel)
    m.box(-.61+i*.88,.71,-.54,.055,.548,.06,iron)
   }
   // Bus stop pictogram and a separate backlit schematic behind the bench.
   panel(m,-1.925,2.34,.986,.333,.264,blue)
   panel(m,-1.925,2.34,.988,.258,.17,ivory)
   panel(m,-1.925,2.34,.991,.207,.087,rubber)
   for(let i of [-1,1]){
    disk(m,-1.925+i*.063,2.29,.992,.019,rubber,6)
    panel(m,-1.925+i*.05,2.352,.993,.072,.036,ivory)
   }
   panel(m,1.23,1.36,-.517,1.107,1.65,0xe5e1d4,0)
   m.label(1.23,2.043,-.512,1.065,.169,'СХЕМА МАРШРУТОВ','#eee9e0','#1b395c')
   line(m,.718,1.256,1.746,1.543,-.511,.058,0x92acbc)
   line(m,.719,1.193,1.743,1.48,-.511,.03,0x9ca7b2)
   for(let j=0;j<3;j++){
    const color=[0xb4332d,0x1d6173,0xe0942e][j],u=.807+.325*j,v=u+[.094,-.093,.073][j]
    line(m,u,1.847,u,1.63,-.505,.03,color)
    line(m,u,1.63,v,1.389,-.505,.03,color)
    line(m,v,1.389,v,1.042,-.505,.03,color)
    for(let i=0;i<5;i++){
     const y=1.84-i*.194,X=y>1.5?u:v
     panel(m,X,y,-.502,.062,.062,color)
     panel(m,X+.084,y,-.502,.083,.017,iron)
     panel(m,X+.074,y-.026,-.502,.064,.012,iron)
    }
    for(let i=0;i<6;i++)panel(m,.904+j*.325,.633+i*.051,-.5,.27,.019,i===5?color:steel)
   }
   if(name.length%2) {
    m.cone(-1.37,.527,-.194,.058,.068,.168,0xa15936,7)
    m.cone(-1.37,.695,-.194,.074,.071,.018,ivory,7)
   }
   seatFurniture(m,start,relief.grade(x,z))
  },true)
 }
 function bus(x,z,a,variant){
  const p=site(x,z,a),red=[0xf4491c,0xe84c24,0xff682c][variant],cream=0xe8dbc4
  p.hull(6.91,2.33,2.98)
  p.bulb(-3.77,.82,.73,5.6,0xffcd86)
  p.bulb(3.66,1.04,-.85,3.1,0xda2817)
  p.draw(m=>{
   m.shadow(0,.066,0,9.78,4.01)
   m.box(.1,.45,0,6.55,.314,1.9,iron,10)
   m.box(0,.918,0,6.94,1.057,2.32,red,10)
   m.box(0,1.31,0,6.978,.17,2.353,cream,10)
   m.box(.061,2.053,0,6.725,1.342,2.305,rubber,10)
   m.box(.04,2.761,0,6.854,.171,2.323,red,10)
   m.box(.04,2.885,0,6.83,.084,2.278,snow,3)
   m.box(.974,2.982,0,2.276,.166,1.396,steel,23)
   m.box(.974,3.094,0,2.283,.072,1.386,snow,3)
   for(let i of [-1,1]){
    m.box(0,.423,i*1.16,6.94,.101,.045,iron,10)
    m.box(3.416*i,.567,0,.191,.242,2.352,iron,10)
    for(let X of [-1.903,2.018]){
     const pt=(j,r,Z)=>[X+r*cos(j*PI/6),.492+r*sin(j*PI/6),Z*i]
     for(let j=0;j<12;j++){
      m.quad(pt(j,.466,.854),pt(j+1,.466,.854),pt(j+1,.466,1.228),pt(j,.466,1.228),rubber)
      m.tri(pt(j,.466,1.228),pt(j+1,.466,1.228),[X,.492,i*1.228],0x23252b)
      if(j<6)m.quad(pt(j,.458,1.189),pt(j+1,.458,1.189),pt(j+1,.529,1.189),pt(j,.529,1.189),iron,10)
     }
     disk(m,X,.492,i*1.231,.287,steel,12)
     disk(m,X,.492,i*1.235,.187,iron,8)
     disk(m,X,.492,i*1.239,.112,0xa9a597,8)
    }
    for(let j=0;j<6;j++){
     const X=-2.759+1.123*j
     if(i<0&&(j===0||j===3)){
      panel(m,X,1.5,-1.19,1.126,2.263,rubber)
      for(let s of [-1,1]){
       const u=X+s*.263
       panel(m,u,1.49,-1.194,.485,2.146,red,10)
       panel(m,u,1.705,-1.198,.435,1.581,rubber)
       panel(m,u,1.705,-1.201,.378,1.456,0x748694,12)
       panel(m,u,1.283,-1.205,.416,.072,cream)
       panel(m,u,.715,-1.205,.302,.147,iron)
      }
      m.box(X,.357,-1.17,1.174,.081,.167,steel,10)
     }else{
      panel(m,X,2.022,1.158*i,1.039,1.142,0x707c89,12)
      panel(m,X,2.451,1.162*i,1.036,.281,0x5b6b7c,10)
      panel(m,X,2.304,1.164*i,1.036,.03,iron)
      panel(m,X,2.452,1.164*i,.032,.282,iron)
     }
    }
   }
   // Recessed rear emergency window and slanted front windscreen.
   end(m,3.429,2.024,0,2.078,1.118,0x61717d,12)
   const face=(y,z,inset=0)=>[-3.52+(y-1.11)*.082-inset,y,z]
   m.quad(face(1.11,-1.157),face(1.11,1.157),face(2.697,1.157),face(2.697,-1.157),rubber,10)
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
    m.point(face(1.197+v*1.022,1.093*(2*u-1),.012),0x90a7b3,12,.065+.4*u,.38+.524*v)
   }
   m.quad(face(1.226,-1.061,.014),face(1.226,1.061,.014),face(1.29,1.048,.014),face(1.281,-.598,.014),iron,10)
   for(let i of [-1,1]){
    m.beam(face(1.152,i*1.132),face(2.686,i*1.132),.078,red,10)
    m.beam([-3.405,2.532,i*1.071],[-3.551,2.396,i*1.394],.034,iron)
    m.box(-3.546,2.215,i*1.394,.121,.394,.174,iron,10)
    end(m,-3.501,.855,.844*i,.473,.226,rubber)
    end(m,-3.504,.87,.79*i,.305,.126,i>0?0xffefbf:steel,i>0?-1:10)
    end(m,-3.505,.87,1.018*i,.084,.144,0xc57826)
    end(m,3.488,.992,.987*i,.179,.487,iron)
    end(m,3.494,.958,.987*i,.133,.252,i<0?0xf12f17:0x91241a,i<0?-1:0)
   }
   m.label(-3.462,2.442,0,1.862,.343,'13    В ПАРК','#ffd07c','#110d09',-PI/2)
   end(m,-3.478,.874,0,.958,.288,rubber)
   m.glow(-3.57,.873,.79,1.358,0xffcd82)
   m.glow(3.536,.953,-.984,.867,0xef2616)
  })
  p.draw(m=>{
   for(let i of [-1,1]){
    const v=i*.539
    m.beam([-3.554,1.167,v+.197],[-3.51,1.795,v-.238],.025,rubber)
    m.beam([-3.531,1.534,v-.308],[-3.491,2.097,v-.131],.034,iron)
    end(m,i*3.518,.57,0,.492,.114,ivory)
    for(let j=0;j<6;j++){
     const u=-2.76+j*1.123
     if(i<0&&(j===0||j===3))continue
     panel(m,u+.53,.925,i*1.165,.013,.581,0x7f362f)
     panel(m,u,1.132,i*1.164,1.122,.046,0xac2f18)
     for(let s of [-1,1]){
      const x=u+s*.47
      m.tri([x,1.21,i*1.169],[x+.043,1.21,i*1.169],[x-.03,.89+.17*sin(x*3),i*1.169],0x854531,10)
     }
    }
    for(let u of [-3.23,-.734,1.01,3.23])panel(m,u,.707,i*1.171,.126,.055,0xee953c)
   }
   for(let j=0;j<6;j++){
    end(m,-3.483,.759+j*.043,0,.939,.012,steel)
    end(m,3.488,.815+j*.064,0,1.336,.031,iron)
   }
   for(let j=0;j<11;j++){
    const theta=j*.571,len=.213+.101*sin(j*4.44)
    const y=1.812+len*sin(theta),v=.54+len*cos(theta)
    m.tri([-3.491,1.803,.54],[-3.491,1.822,.546],[-3.543+(y-1.11)*.082,y,v],0xb8c3c4)
   }
   m.shadow(-3.9,.072,.63,1.843,1.292)
  },true)
 }
 function kiosk(x,z,a,amber){
  const p=site(x,z,a),trim=amber?0x683c27:0x204763,wood=amber?8:23,body=amber?0xaf7b55:0xbfc6bf
  p.hull(3,2.18,amber?3.16:2.79)
  p.edge(-1.39,1.37,1.39,1.37,2.18,.15)
  p.bulb(.2,1.93,1.38,4.77,amber?0xff9941:0xffe6ad)
  p.draw(m=>{
   m.shadow(0,.068,.07,5.08,4.25)
   m.box(0,.144,0,2.957,.27,2.158,iron,10)
   m.box(0,1.267,0,2.851,2.103,2.07,body,wood)
   for(let i of [-1,1]){
    for(let s of [-1,1])m.box(i*1.378,1.276,s*1.024,.132,2.274,.126,trim,wood)
    m.box(i*1.431,1.405,0,.056,1.339,1.36,trim,wood)
    end(m,i*1.465,1.41,0,1.271,1.247,amber?0xc57932:0xb3a38b,17)
    m.box(i*1.479,1.4,0,.052,1.312,.056,trim)
   }
   m.box(0,1.439,1.064,2.668,1.383,.094,trim,wood)
   panel(m,0,1.436,1.12,2.552,1.266,amber?0x52331c:0x565960,10)
   for(let v of [.783,1.241,2.085])m.box(0,v,1.18,2.769,.063,v<.8?.477:.149,trim,wood)
   for(let u of [-1.297,-.394,.406,1.297])m.box(u,1.449,1.189,.068,1.301,.116,trim,wood)
   m.box(0,2.249,1.18,2.908,.366,.16,trim,wood)
   m.box(0,2.05,1.194,2.363,.035,.067,amber?0xffc463:0xffebc3,-1)
   if(amber){
    m.label(0,2.244,1.271,2.18,.315,'ЯНТАРЬ','#ffda86','#632d14')
    for(let i of [-1,1]){
     m.tri([-1.443,2.396,i*1.035],[1.443,2.396,i*1.035],[0,3.319,i*1.035],body,8)
     m.quad([0,3.396,-1.34],[1.69*i,2.379,-1.34],[1.69*i,2.379,1.49],[0,3.396,1.49],snow,3)
     m.quad([0,3.334,-1.32],[1.683*i,2.317,-1.32],[1.683*i,2.317,1.447],[0,3.334,1.447],trim,8)
     m.beam([0,3.319,1.48],[1.695*i,2.306,1.48],.152,trim,8)
     m.beam([0,3.319,-1.329],[1.695*i,2.306,-1.329],.152,trim,8)
     m.box(1.644*i,2.309,.065,.132,.169,2.828,trim,8)
     m.beam([0,2.47,1.06],[i*.424,3.061,1.06],.069,trim,8)
    }
    m.box(0,2.869,1.05,.072,.894,.08,trim,8)
    for(let i=-9;i<=9;i++){
      const u=i*.181,h=3.246-abs(u)*.6
      const color=i%4===0?0xf24b27:i%3===0?0xffab3d:0xffecb0
      m.box(u,h,1.562,.045,.089,.047,iron)
      m.box(u,h-.069,1.571,.054,.072,.053,color,-1)
      m.glow(u,h-.069,1.583,.177,color)
    }
   }else{
    m.label(0,2.245,1.27,2.148,.331,'ПРЕССА','#faf3da','#183856')
    m.box(0,2.473,.169,3.153,.143,2.723,trim,10)
    m.box(0,2.593,.167,3.141,.108,2.715,snow,3)
    for(let i of [-1,1]){
     m.beam([1.37*i,1.93,1.056],[1.37*i,2.452,1.476],.055,iron)
     end(m,i*1.435,2.235,0,1.752,.28,trim)
    }
   }
   m.glow(0,1.994,1.302,.59,amber?0xffb454:0xf9d09e)
  })
  p.draw(m=>{
   for(let i of [-1,1]){
    for(let y of [.823,1.415,2.006])m.box(i*1.471,y,0,.05,.052,1.28,trim,wood)
    m.box(i*.504,.661,1.135,.038,.291,.312,iron)
   }
   if(amber){
    for(let j=0;j<3;j++){
     const x=(j-1)*.86
     // Different lengths of honey and cognac beads, with pendant drops.
     for(let q=0;q<14;q++){
      const c=[0xffd883,0xd78b28,0xffb348][(q+j)%3]
      panel(m,x+.27*cos(q*PI/13),1.978-(.394+j*.061)*sin(q*PI/13),1.148,.057,.063,c,-1)
     }
     disk(m,x,1.515-j*.061,1.156,.084,0xd98024,7,-1)
     panel(m,x,1.521-j*.061,1.161,.043,.082,0xffda73,-1)
     for(let k=0;k<4;k++){
      const u=x+(k-1.5)*.177,h=.112+.055*sin(k*2+j)
      panel(m,u,.843,1.153,.161,.063,0x936a3e)
      disk(m,u,.86+h*.62,1.144,h*.69,k%2?0xbf6516:0xf9a52a,6,-1)
      panel(m,u-.021,.86+h*.89,1.149,.035,.026,0xffc977,-1)
      panel(m,u,1.143,1.159,.118,.053,ivory)
     }
    }
   }else{
    for(let y of [.996,1.449,1.832])for(let i=0;i<9;i++){
     if(i===4&&y>1)continue
     const u=(i-4)*.282
     panel(m,u,y,1.13,.257,.324,[ivory,0xc5c4ba,0xb7bdca][i%3],i%2?14:13)
     panel(m,u,y+.124,1.138,.244,.056,[0xb73636,0x185987,0xba7c41][floor(i+y*2)%3])
    }
    panel(m,0,1.654,1.133,.263,.326,0x37302a)
    m.box(0,1.302,1.238,.432,.036,.274,steel,10)
    for(let u of [-.61,.62])for(let j=0;j<3;j++)m.box(u,.846+.054*j,1.265,.392,.052,.249,ivory,14,.412)
   }
  },true)
 }
 function sign(x,z,a,bike){
  wall(x,z,.079,.079,2.69)
  job(x,z,m=>{
   m.box(0,1.229,0,.068,2.415,.068,steel,10)
   if(bike){
    disk(m,0,2.349,.049,.368,ivory,16)
    disk(m,0,2.349,.054,.336,blue,16)
    for(let i of [-1,1]){
     disk(m,i*.153,2.288,.057,.102,ivory,10)
     disk(m,i*.153,2.288,.059,.079,blue,10)
    }
    for(let [x,y,u,v] of [[-.153,2.288,-.067,2.411],[-.153,2.288,.011,2.288],[.011,2.288,.101,2.414],[-.069,2.409,.102,2.414],[.153,2.288,.069,2.504],[.069,2.504,.158,2.504],[-.103,2.455,-.036,2.455],[-.075,2.455,.011,2.288]])line(m,x,y,u,v,.063,.021,ivory)
   }else{
    m.box(0,2.344,.058,.69,.698,.05,steel)
    m.label(0,2.344,.089,.682,.69,'P','#edf1eb','#1e5191')
   }
  },true,a)
 }
 function rail(x,z,a,count,bike){
  const p=site(x,z,a),w=count*1.521
  p.edge(-w/2,0,w/2,0,1.04)
  p.draw(m=>{
   for(let y of [.251,.957])m.box(0,y,0,w,.063,.051,iron,10)
   m.flat(0,.992,0,w,.051,snow,3)
   for(let j=0;j<=count;j++){
    const u=j*1.521-w/2
    m.box(u,.528,0,.068,1.041,.068,iron,10)
    if(j<count){
     m.beam([u,.23,0],[u+1.521,.973,0],.035,iron)
     m.beam([u,.972,0],[u+1.521,.23,0],.035,iron)
    }
   }
  },true)
  const u=-w/2-.55
  if(bike!==undefined)sign(x+cos(a)*u+sin(a)*.33,z-sin(a)*u+cos(a)*.33,a-PI/2,bike)
 }
 // Project surveyed stop points onto the nearest carriageway. Keep the
 // point itself unless the mapped kerb leaves too little room for a roof.
 const main=roads.filter(r=>r[5]<=2)
 function project(x,z,avenue=false){
  let dist=Infinity,p
  for(const [u,v,U,V,name,,w] of main){
   if(avenue&&name!=='Ленинский проспект')continue
   const dx=U-u,dz=V-v,f=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
   const X=u+f*dx,Z=v+f*dz,d=(x-X)**2+(z-Z)**2
   if(d<dist){
    dist=d
    const s=avenue||(Z-z)*dx>(X-x)*dz?1:-1
    p=[X,Z,Math.atan2(-s*dz,s*dx),w/2]
   }
  }
  return p
 }
 // The shelter on the south bank at -246,201 uses its own OSM footprint in lowbank.
 for(const [u,v,variant] of [[-238,-355,0],[-211,-186],[-51,-140,1],[74,70],[-561,-689,2],[-444,-609]]){
  const stop=district.stops.find(([x,z])=>abs(u-x)<.6&&abs(v-z)<.6)
  if(!stop)continue
  const [x,z,name]=stop,[X,Z,a,r]=project(x,z),s=sin(a),c=cos(a),d=max(0,r+1.079-hypot(X-x,Z-z))
  shelter(x-s*d,z-c*d,a,name)
  if(!sheltersOnly&&variant!==undefined){
   const offset=[1.49,2.19,1.76][variant],lane=r-1.53
   bus(X-s*lane-c*offset,Z-c*lane+s*offset,a+[.015,-.046,.026][variant],variant)
  }
 }
 if(sheltersOnly)return
 // The wires are fixed to the roof ridges, clear of the pedestrian path.
 job(-32.5,2.1,m=>{
   let last
   for(let i=0;i<=37;i++){
     let f=i/37,u=-4.692+f*9.31,v=1.285+.45*f,h=3.335-.594*sin(PI*f)
     const here=[u,h,v]
     if(last)m.beam(last,here,.018,iron)
     last=here
     if(i===22||i===23)continue
     const c=i%3?0xffdf98:0xe67834
     m.box(u,h-.069,v,.041,.14,.037,iron)
     m.box(u,h-.157,v,.067,.088,.067,c,-1)
     m.glow(u,h-.167,v,.294,c)
   }
 })
 light(-32.5,2.72,3.61,5.1,0xffbb65)
 kiosk(-27.85,2.36,-.022,true)
 kiosk(-36.78,1.926,-.29,true)
 kiosk(-244,-357,2.44,false)
 kiosk(97,54,.66,false)
 kiosk(-433.82,-626.49,-1.15,false)
 // Short runs leave gaps around driveways, crossings and tram platforms.
 for(const [x,z,n,bike] of [[-244,173,6,true],[-256,167,5],[-251,220,4,false],[-190,-232,5,true],[-211,-336,6,false],[-271,-405,6],[-285,-402,5],[-311,-451,7,true],[-345,-461,5],[-368,-504,6,false],[-379,-515,5],[-422,-597,6],[-450,-632,5,true],[-455,-654,5],[-448,-656,5,false]]){
  const [X,Z,a,r]=project(x,z,true)
  rail(X+sin(a)*(r+.24),Z+cos(a)*(r+.24),a,n,bike)
 }
}
