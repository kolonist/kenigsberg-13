'use strict'
// Ленинский проспект, 83. The long wall follows the Pregolya, not the
// viaduct. All faces, stair heights and collision planes share this frame.
const exchange=(()=>{
 const X=-198.38,Z=70.53,a=-.06827,c=cos(a),s=sin(a)
 const loc=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const world=(u,v)=>[X+u*c+v*s,Z-u*s+v*c]
 const L=17.95,C=2.57,F=1.84,wing=-6.394
 const ochre=0xe6c78f,lightStone=0xf5ddb3,cream=0xffedd2,ivory=0xf6ede0,brass=0xcdaa65,ice=0xdddfe2
 const sandstone=0xc8ac83,steel=0x9ca5a7,ash=0xb6aba0,rust=0x805642,dark=0x272323,iron=0x3e4148,black=0x19191c,slate=0x4c5d6a
 const runs=[[C,2.77,1.08,4.85,12],[wing,1.23,.86,3.98,12]]
 const mainLip=1.008,lionU=-L-runs[0][3]+.605
 const lions=[-1,1].map(side=>world(lionU,C+side*(runs[0][1]+mainLip/2)))
 function level(x,z,tread=false){
  if(x< -224||x> -214||z<60||z>78)return null
  const [u,v]=loc(x,z),d=-u-L
  for(const [center,half,landing,end,n] of runs)
   if(abs(v-center)<half+.225&&d>-.073&&d<end+.069){
    const f=clamp((end-d)/(end-landing))
    return tread&&d>landing&&d<=end?F*(min(n-1,floor(f*n))+.5)/n:F*f
   }
  return null
 }
 function clear(x,z){
  if(x< -231||x> -168||z<56||z>131)return false
  const [u,v]=loc(x,z)
  return u>-26&&u<20&&v>-11&&v<11||abs(u)<11.4&&v>19.5&&v<48
 }
 function rect(m,x,y,z,w,h,k,t=0,U=1,V=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k,t,U,V)
 }
 function disc(m,x,y,z,r,col,n=10){
  const pt=i=>[x+r*cos(2*PI*i/n),y+r*sin(2*PI*i/n),z]
  for(let i=0;i<n;i++)m.tri(pt(i),pt(i+1),[x,y,z],col)
 }
 function course(m,x,y,z,w,h,d,k,t=0){
  const l=x-w/2,r=x+w/2
  rect(m,x,y,z+d,w,h,k,t,w/2,h/2)
  m.flat(x,y+h,z+d/2,w,d,tint(k,1.08),t)
  m.flat(x,y,z+d/2,w,d,tint(k,.68),t)
  for(let u of [l,r])m.quad([u,y,z],[u,y,z+d],[u,y+h,z+d],[u,y+h,z],tint(k,.83),t)
 }
 // Recesses have independent fanlights, reveals, wedge-shaped voussoirs
 // and keystones. The outer wall is intentionally visible between bays.
 function arch(m,x,y,z,r,h,k,kind=0){
  const simple=kind===2,n=simple?5:kind===1?10:7,b=simple?.057:.118
  const darkK=tint(k,.58),Y=y+h-r
  const pt=(i,d,f)=>[x+d*cos(i*PI/n),Y+d*sin(i*PI/n),z+f]
  rect(m,x,y,z,2*r,Y-y,darkK)
  rect(m,x,y+.047,z+.012,2*r-.085,Y-y-.057,k,10)
  rect(m,x,y,z+.023,.043,Y-y,iron)
  rect(m,x,Y-(Y-y)*.271,z+.025,2*r,.038,dark)
  rect(m,x,Y-.029,z+.025,2*r+.04,.063,dark)
  for(let i=0;i<n;i++){
   m.tri([x,Y,z+.008],pt(i,r,.008),pt(i+1,r,.008),darkK)
   m.quad(pt(i,r,.083),pt(i+1,r,.083),pt(i+1,r+b,.083),pt(i,r+b,.083),i%2?lightStone:ochre)
   if(!simple)m.quad(pt(i,r,.01),pt(i+1,r,.01),pt(i+1,r,.083),pt(i,r,.083),sandstone)
  }
  for(const j of [-1,1]){
   const u=x+j*(r+b/2)
   rect(m,u,y,z+.079,b,Y-y,lightStone)
   if(!simple){
    m.quad([u-j*b*.5,y,z],[u-j*b*.5,y,z+.08],[u-j*b*.5,Y,z+.08],[u-j*b*.5,Y,z],sandstone)
    rect(m,u,Y-.065,z+.104,b+.103,.091,cream)
   }
  }
  if(simple)return
  const top=Y+r
  if(kind===1){
   for(let j of [-1,1]){
    const u=x+j*.719
    disc(m,u,top+.018,z+.08,.087,sandstone,8)
    disc(m,u,top+.018,z+.091,.055,lightStone,6)
    rect(m,x+j*r*.947,y,z+.064,.045,Y-y,0x423731)
   }
  }
  m.quad([x-.054,top-.041,z+.101],[x+.054,top-.041,z+.101],[x+.101,top+.182,z+.101],[x-.101,top+.182,z+.101],cream)
  for(let j of [-1,1])m.beam([x,Y,z+.019],[x+j*r*.66,Y+r*.682,z+.019],.026,dark)
  rect(m,x,y-.06,z+.062,2*r+.31,.085,lightStone)
 }
 function column(m,x,y,z,h,rich){
  const r=rich?.151:.123,d=rich?.492:.364
  m.box(x,y+.287,z,d,.574,d,sandstone,6)
  m.box(x,y+.577,z,d+.073,.077,d+.065,lightStone)
  m.cone(x,y+.615,z,r*1.35,r*1.13,.098,lightStone,8)
  m.cone(x,y+.696,z,r,r*.91,h-.928,lightStone,9)
  m.cone(x,y+h-.239,z,r,r*1.46,.183,ochre,8)
  m.box(x,y+h-.043,z,d,.111,d,cream)
  if(rich){
   for(let j of [-1,0,1]){
    let u=x+j*.124
    m.tri([x+j*.067,y+h-.247,z+.15],[u-.052,y+h-.081,z+.201],[u+.064,y+h-.081,z+.201],cream)
    disc(m,u,y+h-.121,z+.211,.056,lightStone,6)
   }
  }
 }
 function balustrade(m,x,y,z,w,h,count,near){
  if(!near){
   m.box(x,y+h-.048,z,w,.089,.189,lightStone)
   m.box(x,y+.05,z,w,.102,.21,sandstone)
   rect(m,x,y,z-.076,w,h,0x776659)
   return
  }
  const pitch=w/count
  for(let j=0;j<count;j++){
   let u=x+(j+.5-count/2)*pitch
   const pt=(v,f)=>[u+pitch*f,y+h*v,z+.015]
   const row=[[.116,.271],[.338,.405],[.632,.143],[.828,.312]]
   for(let k=1;k<row.length;k++){
    const [a,b]=row[k-1],[c,d]=row[k]
    m.quad(pt(a,-b),pt(a,b),pt(c,d),pt(c,-d),k===2?lightStone:ochre)
   }
  }
 }
 function banner(m,x,y,z,w,h,i){
  const sheet=i%2?0xd4c4a9:0x5d2739
  const type=i%2?0x411e2c:0xffe6c1
  rect(m,x,y,z,w,h,sheet,5)
  rect(m,x,y+.031,z+.013,w-.05,.071,type)
  rect(m,x,y+h-.061,z+.013,w-.05,.047,type)
  const P=(u,v)=>[x+w*u,y+h*v,z+.012]
  // A woodcut of the waterfront under an eclipsed sun.
  disc(m,x-w*.087,y+h*.734,z+.017,w*.246,i%2?0xb56945:0xcd9762,16)
  for(let j=-2;j<3;j++){
   const u=j*.174,v=.423+.043*cos(j*2.7)
   m.quad(P(u-.081,.284),P(u+.08,.284),P(u+.08,v),P(u-.081,v),type)
   m.tri(P(u-.092,v),P(u+.087,v),P(u,v+(j===0?.261:.079)),type)
   rect(m,x+u*w,y+.207*h,z+.03,.027,.063*h,type)
  }
  m.label(x,y+.161*h,z+.031,.929*w,.116*h,i%2?'ПРЕГОЛЯ':'КЁНИГСБЕРГ','#f1e2c7','#562732')
  rect(m,x,y+.068*h,z+.035,.627*w,.019,type)
  for(let Y of [y,y+h])m.box(x,Y,z,w+.096,.047,.075,iron)
 }
 // Roofline and friezes continue around the ends of the building.
 function trim(m,w,z,roof=10.67){
  for(let [y,h,d,k]of [[.17,.145,.128,ash],[1.591,.105,.177,sandstone],[1.713,.127,.246,lightStone],
    [5.159,.088,.148,ochre],[5.265,.393,.163,lightStone],[5.667,.148,.306,cream],[5.806,.041,.312,ice],
    [roof-1.304,.091,.156,cream],[roof-.791,.121,.27,sandstone],[roof-.681,.137,.394,cream],[roof-.54,.042,.433,ice]]){
   course(m,0,y,z,w+.042,h,d,k,k===ice?3:0)
  }
  const count=Math.ceil(w/2.09)
  for(let i=0;i<count;i++){
   let u=w*((i+.5)/count-.5)
   rect(m,u,5.366,z+.173,w/count-.088,.191,ochre)
   rect(m,u,5.353,z+.18,.056,.256,sandstone)
  }
  rect(m,0,roof-.481,z+.023,w,.461,0x756651)
  for(let i=0;i<=count;i++)rect(m,w*(i/count-.5),roof-.491,z+.144,.339,.534,ochre)
  course(m,0,roof-.021,z,w+.143,.073,.267,lightStone)
  m.flat(0,roof+.057,z+.042,w+.16,.493,ice,3)
 }
 function roofDetail(m,w,z,y=10.67){
  const count=Math.ceil(w/2.09)
  for(let i=0;i<count;i++)balustrade(m,w*((i+.5)/count-.5),y-.526,z+.079,w/count-.284,.597,7,true)
  const n=Math.ceil(w/.211)
  for(let j=0;j<n;j++)rect(m,w*((j+.5)/n-.5),y-.908,z+.147,.082,.12,lightStone)
 }
 // The central attic is a separate raised volume with nine pairs of lights.
 function attic(m){
  for(let i=-4;i<=4;i++)for(let j of [-1,1])
   arch(m,1.629*i+j*.353,10.718,.021,.252,1.506,0x4d4641,2)
  for(let i=-4;i<=4;i++)rect(m,1.629*i+.781,10.635,.135,.129,1.849,ochre)
  for(let [y,h,d,k]of [[10.512,.144,.171,ochre],[12.443,.105,.246,sandstone],[12.56,.116,.283,lightStone],[12.684,.22,.141,ochre],[12.921,.081,.217,ice]])
   course(m,0,y,0,16.762,h,d,k)
 }
 function longWall(m,rear){
  const w=L*2
  trim(m,w,0)
  // Wide cream ashlar panels, blue tinted glass and deeper warm reveals.
  rect(m,0,rear?5.92:1.877,.009,w,rear?3.393:7.436,0xe3c598)
  for(let q=rear?10:0;q<19;q++)rect(m,0,1.951+.39*q,.014,w,.025,sandstone)
  for(let group of [-1,0,1]){
   const count=group?5:9,pitch=group?1.527:1.629
   for(let i=0;i<count;i++){
    const x=group*13.324+(i-(count-1)/2)*pitch
    if(!rear){
     arch(m,x,.187,.041,.424,1.26,0x474343,2)
     arch(m,x,2.242,.047,.563,2.697,0x535f68)
    }
    arch(m,x,6.311,.018,.578,2.867,i===2&&group<0?0xaf8b5a:0x4d5966)
    rect(m,x,5.921,.126,1.185,.271,sandstone)
    for(let j=-2;j<=2;j++)rect(m,x+j*.214,5.934,.137,.102,.246,lightStone)
   }
  }
  for(let i of [-1,1]){
   for(let u of [7.481,8.941,17.299]){
    m.box(u*i,6.037,.117,.238,6.596,.211,sandstone,6)
    for(let y of [5.198,5.856,9.236])m.box(u*i,y,.166,.354,.147,.259,cream)
   }
   for(let u of [7.54,8.88,17.501]){
    rect(m,u*i,.182,.128,.39,4.945,lightStone)
    for(let j=0;j<12;j++)rect(m,u*i,.227+j*.411,.14,.394,.021,sandstone)
   }
   if(!rear)banner(m,8.202*i,6.253,.196,1.19,2.848,i<0?0:1)
  }
 }
 function terrace(m){
  rect(m,0,1.87,.012,33.777,3.346,0xe4c695)
  for(let q=0;q<9;q++)rect(m,0,1.918+.39*q,.021,33.777,.025,sandstone)
  for(let j=0;j<21;j++){
   const x=(j-10)*1.527
   arch(m,x,-.243,.056,.36,1.471,0x50565c,2)
   arch(m,x,2.194,.036,.549,2.841,j===14?0xd1a977:0x637581)
   rect(m,x,1.885,.111,1.117,.18,lightStone)
  }
  for(let [y,h,d,k]of [[-.76,.21,.388,ash],[.035,.035,.28,iron],[1.537,.179,.216,sandstone],[1.729,.12,.233,lightStone],[5.231,.426,.206,ash],[5.682,.155,.304,cream],[5.843,.045,.318,ice]])
   course(m,0,y,0,35.868,h,d,k)
  for(let i of [-1,1]){
   const u=i*17.014
   m.box(u,3.11,.229,1.852,7.982,.378,lightStone,6,3.23)
   m.box(u,7.112,.223,2.035,.185,.58,cream)
   m.box(u,7.237,.223,2.071,.081,.602,ice,3)
   disc(m,u,6.372,.462,.59,sandstone,16)
   disc(m,u,6.372,.475,.523,ivory,16)
   for(let q of [-1,1])for(let k=0;k<8;k++)rect(m,u+q*.785,2.13+k*.412,.426,.285,.031,sandstone)
   for(let x of [6.8,12.97])m.box(i*x,2.707,.198,.115,5.97,.121,iron,10)
  }
  for(let j=-9;j<=9;j++){
   m.box(1.812*j,-.267,.484,.063,.952,.069,rust,10)
   rect(m,1.812*j,-1.815,.037,.232,1.009,0x46534a,6)
  }
  for(let h of [-.297,.194])m.box(0,h,.478,32.73,.038,.045,rust)
 }
 // Small cast letters stand proud of the frieze. The same inscription is
 // legible from a low camera and does not stretch a 256 px atlas label.
 function lettering(m){
  const paths={
   М:'0007234740',У:'0723 47231000',Е:'47070040 0333',Й:'07004740 181938',И:'07004740',
   О:'100106173746413010',Б:'4707003041433303',Н:'0700 0343 4740',С:'4637170601103041',З:'061737464433234341301001',
   Р:'00073746443303',А:'002740 1333',Т:'0747 2720',Л:'00174740',Ь:'070040433303',Ы:'0700303303 4740',
   Х:'0740 0047',К:'0700 031347 1340',В:'000737464433031343413000'
  }
  const text='МУЗЕЙ ИЗОБРАЗИТЕЛЬНЫХ ИСКУССТВ',step=.277
  for(let i=0;i<text.length;i++)for(let stroke of (paths[text[i]]||'').split(' ')){
   const x=(i-(text.length-1)/2)*step
   for(let j=0;j+3<stroke.length;j+=2){
    const U=n=>x+(+stroke[n]-2)*.044,V=n=>9.492+stroke[n]*.041
    let u=U(j),v=V(j+1),du=U(j+2)-u,dv=V(j+3)-v
    if(!du&&!dv)continue
    const d=.022/hypot(du,dv)
    function span(dx,dy,z,k){
     const pt=(s,t)=>[u+du*(t+d*(2*t-1))+s*dv*d+dx,v+dv*(t+d*(2*t-1))-s*du*d+dy,z]
     m.quad(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),k)
    }
    span(.019,-.026,.452,0x563920)
    span(0,0,.473,0xdaaa58)
   }
  }
 }
 function portico(m,west,detail){
  const pitch=1.831
  if(detail){
   roofDetail(m,12.86,0,10.67)
   for(let i=-2;i<=2;i++){
    balustrade(m,i*pitch,5.864,.368,pitch-.41,.516,7,true)
    if(abs(i)===2||!west)balustrade(m,i*pitch,F,.368,pitch-.371,.511,7,true)
   }
   for(let j=-15;j<=15;j++){
    const u=j*.402
    rect(m,u,5.361,.421,.107,.232,sandstone)
    rect(m,u,5.363,.431,.031,.236,cream)
   }
   if(west)lettering(m)
   return
  }
  trim(m,12.86,0)
  rect(m,0,1.852,.02,9.713,7.519,0xcfac80)
  for(let q=0;q<23;q++)rect(m,0,1.914+.33*q,.028,9.711,.02,0xae8d66)
  for(let i=-2;i<=2;i++){
   const x=i*pitch
   arch(m,x,6.239,.042,.662,2.822,0x455b67,1)
   arch(m,x,1.874,.037,.638,3.012,i?0x49434a:0x252326,1)
   balustrade(m,x,5.864,.368,pitch-.41,.516,7,false)
   if(abs(i)===2||!west)balustrade(m,x,F,.368,pitch-.371,.511,7,false)
   if(abs(i)===2){
    for(let j of [-1,1]){
     rect(m,x+j*.337,.487,.184,.517,.952,0x252525,10)
     for(let q=-1;q<=1;q++)rect(m,x+j*.337+q*.134,.511,.197,.021,.898,iron)
    }
   }
   if(i<2&&i>-2&&west){
    if(i===0){
     for(let j of [-1,1]){
      rect(m,j*.311,1.848,.12,.614,2.352,0x624434,26)
      m.box(j*.072,2.915,.187,.037,.395,.073,brass)
      m.box(j*.587,3.042,.118,.074,2.348,.127,0x352817,8)
      m.flat(j*.292,F+.011,.721,.581,.41,iron,5)
     }
     rect(m,-.337,3.223,.131,.288,.373,0xdfd7bd,14)
     m.box(0,4.223,.157,1.243,.117,.235,dark)
     m.box(0,4.156,.246,.276,.061,.079,0xffdda3,-1)
     m.glow(0,4.112,.31,.52,0xf5bd77)
    }else banner(m,x,1.896,.128,1.193,2.347,i<0?1:0)
   }
  }
  for(let i=-2.5;i<3;i++){
   column(m,i*pitch,F,.384,3.336,true)
   column(m,i*pitch,5.817,.384,3.538,true)
  }
  for(let i of [-1,1]){
   const x=5.543*i
   rect(m,x,.187,.144,1.682,9.212,ochre,6,.6,3.46)
   for(let q of [-1,1]){
    const u=x+q*.731
    rect(m,u,1.898,.189,.206,3.239,lightStone)
    for(let j=0;j<10;j++)rect(m,u,1.919+.317*j,.212,.233,.022,sandstone)
    m.box(u,7.628,.221,.214,3.379,.157,sandstone)
   }
   banner(m,x,6.372,.23,1.171,2.612,i<0?0:1)
   disc(m,x,6.12,.226,.173,sandstone)
   disc(m,x,6.12,.235,.127,lightStone)
   rect(m,x,2.144,.209,1.238,2.72,tint(ochre,.954),6)
   if(west&&i===1){
    m.address(.2,x,2.235,.243,.421,.235,'83','#edf1ed','#1b3654')
    m.label(x,2.044,.243,.783,.132,'ЛЕНИНСКИЙ','#edf1ed','#1b3654')
   }
   if(west&&i===-1){
    m.box(x,3.27,.262,.826,1.172,.067,brass)
    rect(m,x,3.004,.303,.649,.617,0xb9975e,14)
   }
   for(let y of [2.33,6.49,9.33])m.box(x,y,.237,1.729,.082,.254,cream)
  }
  for(let [y,h,d,k]of [[5.172,.083,.614,sandstone],[5.252,.378,.405,ochre],[5.653,.137,.667,cream],[5.789,.04,.647,ice],
      [9.363,.526,.414,lightStone],[9.827,.174,.602,cream],[10.038,.125,.675,lightStone],[10.17,.055,.68,ice]])
   course(m,0,y,0,9.735,h,d,k)
 }
 function clockWing(m,west){
  rect(m,0,.08,.019,4.973,5.634,ochre)
  for(let j=0;j<14;j++)rect(m,0,.111+j*.388,.039,4.973,.022,sandstone)
  for(let x of [-.61,.61]){
   arch(m,x,F+.1,.061,.469,2.932,0x454648)
   if(x<0)rect(m,x,F,.163,.885,2.315,0x5d493c,26)
  }
  for(let x of [-1.22,0,1.22])column(m,x,F,.317,3.373,false)
  for(let [y,h,d,k]of [[1.672,.161,.236,cream],[5.183,.421,.283,lightStone],[5.638,.121,.422,cream],[5.777,.068,.456,ice]])
   course(m,0,y,0,5.057,h,d,k)
  if(!west)return
  m.box(-1.532,6.346,0,1.872,1.627,.747,ochre,6,2.77)
  m.box(-1.532,7.113,0,2.007,.145,.911,cream)
  m.box(-1.532,7.223,0,2.073,.089,.982,ice,3)
  disc(m,-1.532,6.362,.397,.607,0x886e55,16)
  disc(m,-1.532,6.362,.409,.535,ivory,20)
  for(let i=0;i<12;i++){
   const t=i*PI/6
   rect(m,-1.532+.442*sin(t),6.342+.442*cos(t),.424,.041,.046,iron)
  }
  m.beam([-1.532,6.362,.443],[-1.137,6.441,.443],.032,iron)
  m.beam([-1.532,6.362,.443],[-1.399,6.584,.443],.036,iron)
  disc(m,-1.532,6.362,.472,.054,iron,8)
  for(let j of [-1,1])for(let q=0;q<5;q++)rect(m,-1.532+j*.816,5.968+q*.237,.383,.223,.037,sandstone)
 }
 function steps(m,width,landing,end,n,main){
  const d=(end-landing)/n,h=F/n
  m.shadow(0,.067,end*.5,width*3.25,end*1.74)
  m.box(0,F/2,landing*.5,width*2,F,landing,0xb3a99b,21,2.53)
  for(let j=0;j<n;j++){
   const z=end-(j+.5)*d,y=(j+.5)*h
   rect(m,0,y-h,z+d/2,2*width,h,j%3?ash:0xa99884,21,2.53,.129)
   m.flat(0,y,z,width*2,d+.002,j%3?0xc2bdb2:0xb0a594,21,1.98)
   m.flat(0,y+.004,z+d*.408,width*2,.031,cream)
   for(let i of [-1,1])m.flat((width-.16)*i,y+.005,z,.217+.161*cos(j*2.52),d,ice,3)
  }
  rect(m,0,F-h,landing,2*width,h,ash)
  const lip=main?mainLip:.529
  for(let i of [-1,1]){
   const x=i*(width+lip*.5)
   m.box(x,.956,end/2,lip,1.912,end,0xd3be96,6,3.38)
   m.box(x,.185,end/2,lip+.112,.288,end+.06,ash,21)
   m.box(x,1.886,end/2,lip+.124,.132,end+.134,lightStone)
   m.box(x,1.969,end/2,lip+.09,.043,end+.123,ice,3)
   for(let j=1;j<=6;j++)rect(m,x,j*.249+.162,end+.012,lip,.022,sandstone)
   if(main)m.box(x,2.018,end-.605,lip+.043,.167,1.245,dark,21)
  }
  if(!main)return
  const x=.564
  for(let i=0;i<=3;i++){
   const u=i/3,y=F*(1-u)+.049,z=mix(landing,end,u)
   m.box(x,y+.382,z,.036,.937,.034,iron,10)
  }
  for(let y of [.374,.885])m.beam([x,F+y,landing],[x,y,end],.041,iron)
 }
 // Hundrieser's sandstone lions. Mirror the raised paw but not the light.
 // The haunches, chest, ruff, face, paw pads and escutcheon are separate
 // carved volumes so the animal reads in profile on the stairs as well.
 function lion(m,side){
  const body=0x64645f,light=0x84827b,mane=0x4c4c48,depth=0x262625
  const p=(x,y,z)=>[x*side,y+2.102,z]
  const stone=carving(m,314,2.102)
  function sculpt(rows,k,n=8){
   stone.loft(rows.map(([h,w,d,x,z])=>[h,w,d,x*side,z]),k,max(12,n*2),3)
  }
  function orb(x,y,z,w,h,d,k,n=6){
   stone.egg(x*side,y,z,w,h,d,k,max(12,n*2))
  }
  sculpt([[.014,.286,.404,0,-.076],[.202,.338,.49,0,-.091],[.53,.302,.424,0,-.065],
   [.823,.274,.32,0,.033],[1.023,.306,.306,0,.069],[1.171,0,0,0,.135]],body,10)
  for(let i of [-1,1]){
   orb(.24*i,.277,-.224,.167,.299,.32,body,7)
   orb(.2*i,.102,.017,.127,.097,.322,body)
  }
  sculpt([[.061,.124,.141,.231,.311],[.283,.09,.102,.238,.253],[.606,.112,.127,.211,.201],
    [.847,.165,.203,.208,.125],[1.023,0,0,.226,.041]],body)
  orb(.234,.097,.376,.129,.072,.191,light)
  for(let j=-1;j<2;j++)orb(.239+.066*j,.072,.502,.051,.056,.073,light,5)
  // Tail folds back across the slab, ending in a split tuft.
  const line=(nodes,col,n=9,r=3)=>stone.cord(nodes.map(([x,h,z,r])=>[side*x,h,z,r]),col,n,r)
  line([[.233,.338,-.47,.038],[.39,.14,-.457,.041],[.408,.105,-.161,.04],[.379,.101,.26,.042],[.35,.098,.49,.038],[.262,.072,.564,.033]],body,12,4)
  for(let i=0;i<5;i++)line([[.291,.075,.541,.01],[.23,.063+.01*i,.563,.018],[.149,.048+.012*i,.581,.021],[.079,.039+.011*i,.571+.007*i,0]],mane)
  // A convex field, bevel and recessed fillet are concentric shells. Carry
  // the curvature out to the corners rather than drawing a flat badge.
  const contour=[[-.39,.777],[-.355,.829],[-.19,.848],[.026,.855],[.26,.842],[.367,.811],[.389,.767],
    [.349,.612],[.323,.389],[.252,.226],[.124,.097],[0,.012],[-.121,.096],[-.257,.224],[-.326,.391],[-.362,.606],[-.39,.777]]
  const face=stone.spline(contour,5)
  function shield(i,f,d){
    const [x,y]=face[i],u=x*f,v=(y-.451)*f
    return [-.045+u,.451+v,.669-.64*u*u-.43*v*v-.106*v+d]
  }
  const rings=[[0,0],[.22,0],[.45,0],[.64,0],[.78,0],[.825,0],[.84,-.008],[.86,.006],[.899,.015],[.922,.008],[.94,.008],[.96,.029],[.988,.028],[1,.013],[1,-.068],[.962,-.099],[0,-.106]]
  for(let j=1;j<rings.length;j++){
    const [f,d]=rings[j],[g,e]=rings[j-1]
    const colour=j<=5?0x73736e:j===6?mane:j===8||j===12?light:body
    for(let i=1;i<face.length;i++){
      const point=(k,r,b)=>{
        const [x,h,z]=shield(k,r,b)
        const extra=(e-d)/hypot(f-g||.00001)*2.5
        const nx=(1.28+extra)*(x+.045),ny=(.86+extra)*(h-.451)+.106,D=hypot(nx,ny,1)
        m.smooth(p(x,h,z),[side*nx/D,ny/D,(j>14?-1:1)/D],colour,314)
      }
      point(i-1,g,e);point(i,f,d);point(i-1,f,d)
      point(i-1,g,e);point(i,g,e);point(i,f,d)
    }
  }
  for(const s of [-1,1]){
    const x=-.045+s*.365
    line([[x-s*.047,.838,.446,.048],[x,.786,.504,.068],[x+s*.013,.72,.563,.066],[x+s*.021,.677,.591,.049]],body,16,3)
    const spiral=Array.from({length:34},(_,i)=>{
      const t=i/33,a=-.72+2.42*PI*t,r=.076-.066*t
      return [x+s*r*sin(a),.699+r*cos(a),.6+.038*t+.032*sin(a)*r,.022-.009*t]
    })
    line(spiral,light,9,1)
    line([[x-s*.051,.702,.59,.017],[x-s*.02,.64,.582,.033],[x-s*.009,.578,.547,.021],[x-s*.025,.482,.538,.001]],body)
  }
  // Wrist and weight-bearing toes overlap the upper moulding.
  line([[-.203,.917,.136,.112],[-.228,.975,.292,.122],[-.169,.965,.433,.114],[-.126,.925,.509,.105]],body,20)
  orb(-.126,.936,.498,.159,.098,.122,body,10)
  for(let q=0;q<4;q++){
    const x=-.24+q*.077,h=.91+.023*sin(q)
    line([[x-.013,.938,.429,.027],[x,h+.019,.525,.05],[x+.009,h,.586,.047],[x+.012,h-.071,.597,.034],[x+.01,h-.093,.583,0]],light,13,4)
    line([[x-.007,h-.003,.627,0],[x-.003,h-.039,.633,.015],[x+.006,h-.088,.619,0]],body)
  }
  // Fluted ruff. Bend the flutes along the length of the neck.
  stone.loft([[.619,.167,.163,0,.104],[.892,.313,.263,0,.119],[1.138,.37,.325,0,.077],
    [1.341,.351,.303,0,.068],[1.494,.234,.206,0,.108],[1.552,0,0,0,.127]],mane,128,8,([x,h,z],a)=>{
     const q=a+.077*sin(16*h+3*a)+.14*h
     const r=.021*sin(21*q)+.006*sin(42*q+.4)+.011*sin(9*q)
     return [x+r*sin(a),h,z+r*cos(a)]
  })
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const t=i/8,h=1.484-.366*t,w=.145+.111*sin(3.14*t)+.042*t
      const lock=[[s*(w-.103),h-.059,.314,.012],[s*w,h,.298+.032*cos(i),.047],
        [s*(w+.07),h-.037,.323,.053],[s*(w+.092),h-.123,.326+.037*sin(i),.048],
        [s*(w+.053),h-.175,.345,.033],[s*(w+.068),h-.222,.359,.007]]
      line(lock,i%2?body:mane,12,4)
      for(let j of [-1,1])line(lock.map(([x,y,z,r])=>[x+j*r*.32,y+j*r*.23,z+r*.93,.24*r]),body,7,3)
    }
    orb(.241*s,1.4,.267,.068,.084,.047,body)
    line([[s*.188,1.409,.316,0],[s*.243,1.466,.295,.018],[s*.292,1.426,.298,.021],[s*.258,1.371,.297,.004]],light)
    for(let i=0;i<6;i++)line([[s*.008,1.461+.012*i,.349-.017*i,.019],[s*.079,1.485+.012*i,.346-.022*i,.026],
      [s*.17,1.438+.013*i,.312-.026*i,.029],[s*.234,1.408+.008*i,.317-.021*i,.009]],body)
  }
  // A raised feline muzzle. Recessed eyes sit under an overhanging brow.
  sculpt([[1.04,.119,.086,0,.34],[1.156,.207,.137,0,.332],[1.255,.228,.151,0,.319],
    [1.375,.199,.158,0,.302],[1.446,.157,.129,0,.276],[1.486,0,0,0,.217]],body,16)
  orb(0,1.14,.442,.129,.114,.081,depth,11)
  sculpt([[.991,0,0,0,.413],[1.017,.082,.084,0,.445],[1.058,.132,.113,0,.458],[1.101,.106,.08,0,.477],[1.11,0,0,0,.49]],body,13)
  line([[-.124,1.093,.476,.014],[-.079,1.085,.549,.018],[0,1.087,.565,.019],[.079,1.085,.549,.018],[.124,1.093,.476,.014]],light,12)
  for(const s of [-1,1]){
    orb(.102*s,1.326,.449,.062,.032,.024,depth,9)
    orb(.101*s,1.324,.465,.023,.02,.018,body,8)
    line([[.027*s,1.294,.477,.004],[s*.074,1.351,.467,.026],[s*.128,1.367,.434,.029],[s*.183,1.352,.391,.015],[s*.212,1.372,.346,0]],light,12)
    line([[s*.054,1.311,.469,0],[s*.101,1.307,.477,.009],[s*.163,1.333,.427,.008],[s*.193,1.312,.387,0]],light)
    line([[s*.017,1.307,.461,.012],[s*.03,1.367,.454,.021],[s*.018,1.433,.409,.016],[s*.027,1.462,.365,.002]],body)
    line([[s*.167,1.302,.406,.011],[s*.155,1.268,.432,.034],[s*.127,1.225,.464,.039],[s*.113,1.158,.469,.021],[s*.118,1.12,.477,.004]],body,12)
    orb(s*.066,1.224,.524,.084,.068,.081,light,12)
    line([[0,1.213,.603,.004],[s*.039,1.176,.593,.018],[s*.091,1.166,.558,.018],[s*.133,1.179,.514,.006]],body)
    for(let j=0;j<4;j++)for(let k=0;k<2;k++)orb(s*(.037+.019*j),1.216+.017*k-.006*j,.598+.005*sin(j),.004,.004,.004,mane,4)
  }
  sculpt([[1.234,.053,.041,0,.494],[1.285,.072,.087,0,.492],[1.361,.052,.049,0,.446],[1.4,.019,.016,0,.435]],light,11)
  sculpt([[1.226,0,0,0,.587],[1.255,.061,.035,0,.593],[1.283,.085,.033,0,.583],[1.298,.062,.025,0,.565],[1.311,0,0,0,.526]],mane,12)
  for(const s of [-1,1])orb(s*.047,1.269,.611,.016,.009,.009,depth)
 }
 // The raised paw is on the other side of the muzzle on the second lion.
 // Use the carving's own coordinates for the lens, water and shield impacts.
 const impacts=[1.58,2.77,3.54,4.76]
 const lip=1.069,release=lip-.033,rim=.853,dropTime=Math.sqrt(2*(release-rim-.012)/9.81)
 function lionView(q,cue){
   const {x,z,t}=q,side=x===lions[0][0]?-1:1,angle=a-PI/2
   const y=relief.grade(x,z)+2.102
   const point=(u,h,v)=>[x+side*u*cos(angle)+v*sin(angle),y+h,z-side*u*sin(angle)+v*cos(angle)]
   const close=t>=2.04,k=clamp(close?(t-2.04)/3.2:(t-.82)/1.22)
   const eye=close?point(.38-.13*k,1.128-.043*k,1.33-.061*k):point(.78-.23*k,1.23,2.21-.26*k)
   const aim=close?point(.045,1.049,.547):point(.016,1.002,.341)
   for(let i=0;i<impacts.length;i++)if(cue(impacts[i]))sound.fx('stoneDrop',side*.14,i===2?.73:1)
   return {eye,aim,fov:close?2.16:2.08,macro:close,wet:[x,y,z,t]}
 }
 function lionWater(m,q){
   const {x,z,t}=q,side=x===lions[0][0]?-1:1
   m.at(x,z,a-PI/2,relief.grade(x,z)+2.102)
   // Stretch the neck of a pendant drop before it separates, then let
   // surface tension round it out. Use the tap's reflective water material.
   function bead(u,h,v,r,length=r,neck=0){
     if(r<.0004)return
     const ring=(j,i)=>{
       const b=PI*j/8,k=PI*i/6,Y=cos(b),w=sin(b)*(1-neck*Y)
       return [[side*u+r*w*cos(k),h+length*Y,v+r*w*sin(k)],[sin(b)*cos(k),Y,sin(b)*sin(k)]]
     }
     let row=Array.from({length:12},(_,i)=>ring(0,i))
     for(let j=1;j<=8;j++){
       const next=Array.from({length:12},(_,i)=>ring(j,i))
       for(let i=0;i<12;i++){
         const k=(i+1)%12
         for(const p of [row[i],row[k],next[i],next[i],row[k],next[k]])m.smooth(...p,0xc3ebee,324)
       }
       row=next
     }
   }
   for(const at of impacts){
     const dt=t-at,free=dt+dropTime
     if(free<-.48||dt>.18)continue
     const r=at===impacts[2]?.011:.014
     if(free<0){
       const f=clamp(1+free/.48),neck=f**5,h=f*.016+neck*.017
       bead(.063,lip-h,.553,r*f,h,.62*neck)
     }else if(dt<0){
       const h=release-4.905*free*free
       bead(.063,h,.553,r,r*(1+.73*Math.exp(-free*29)),.31*Math.exp(-free*33))
     }else for(let i=0;i<8;i++){
       const a=i*2.4,v=.4+.065*i,r=(.21+.068*i)*dt
       const h=rim+v*dt-4.905*dt*dt
       if(h>rim)bead(.063+r*cos(a),h,.553+r*sin(a),.0056*(1-dt/.18))
     }
   }
   m.at()
 }
 // Aerial plan in a single frame, +u towards the river bend (east),
 // -v towards the museum. Keep all four cross-aisles open.
 function square({job,light,spots,lineWall,wall}){
  const x=-200.97,z=106.3,yaw=-.0874
  const xy=(u,v)=>[x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)]
  const at=(u,v,a,fn,near=false)=>job(...xy(u,v),fn,near,yaw+a)
  const lamp=(u,v,y,r,c)=>{const [X,Z]=xy(u,v);light(X,y,Z,r,c)}
  const cap=0xcac0ad
  at(0,0,0,m=>{
    m.flat(0,.039,1.9,46.6,35.6,0xb7b6ac,2,2.4)
    for(let i=-15;i<=15;i++)m.flat(i*1.5,.041,1.9,.017,35.6,0x726f68)
    for(let i=-10;i<=13;i++)m.flat(0,.042,i*1.5,46.6,.017,0x77756c)
    m.flat(0,.044,0,12.42,8.48,0x857f76,21,2.21)
    // West pair of circles and east pair of squares, as seen from above.
    // Recessed winter covers, no jets or collision across the grille.
    function drain(u,v,a,len){
      const p=(d,w,h)=>[u+d*cos(a)-w*sin(a),h,v+d*sin(a)+w*cos(a)]
      const strip=(d,l,w,h,col,t=0)=>m.quad(p(d-l,-w,h),p(d-l,w,h),p(d+l,w,h),p(d+l,-w,h),col,t)
      strip(0,len/2,.143,.05,steel)
      strip(0,len/2,.112,.053,0x282e31)
      strip(0,len/2,.021,.055,0xffdca3,-1)
      for(let j=.057;j<len;j+=.104)strip(j-len/2,.014,.116,.057,0x8e8d84)
    }
    for(const s of [-1,1]){
     drain(0,s*2.628,0,6.52)
     drain(4.35*s,0,PI/2,3.04)
     for(let j=0;j<36;j++){
       const a=PI*j/18
       drain(-4.35+1.14*cos(a),s*2.628+1.14*sin(a),a+PI/2,.204)
     }
     for(const k of [-1,1]){
       drain(4.35+k*1.073,s*2.628,PI/2,2.16)
       drain(4.35,s*2.628+k*1.073,0,2.16)
       drain(1.48*k,0,PI/2,2.99)
       lamp(4.35*k,s*2.628,.33,2.661,0xffcf93)
     }
     drain(0,1.478*s,0,3.01)
    }
    for(let i=-4;i<=4;i++)drain(i*.29,0,PI/2,2.59)
    for(let i=-4;i<=4;i++)for(let j of [-1,1]){
      const u=i*.8,v=j*2.635
      m.cone(u,.058,v,.111,.111,.014,steel,14)
      m.cone(u,.072,v,.089,.073,.012,0x38352e,12)
      m.glow(u,.089,v,.21,0xffdb94)
    }
  })
  spots.push({x,z,kind:'inspect',line:'Сухой фонтан. В декабре его отключают. Откуда тогда плеск под решёткой?'})
  // Tangent frames for both the stone kerbs and their collision segments.
  function bank(points,seed,seats){
    const path=carving(null).spline(points,9)
    const frames=path.map(([u,v,r],j)=>{
     const [a,b]=path[max(0,j-1)],[c,d]=path[min(path.length-1,j+1)]
     const t=Math.atan2(b-d,c-a)
     return (w,h,l=0)=>[u+w*sin(t)+l*cos(t),h,v+w*cos(t)-l*sin(t)]
    })
    const side=seats?Math.sign(points[0][0]*points[0][1]):1
    const front=(j,d=0)=>-side*(path[j][2]+d)
    const edge=(j,w)=>{const [u,,v]=frames[j](w,0);return xy(u,v)}
    const end=path.length-1
    for(let j=0;j<end;j+=3){
     const k=min(j+3,end),width=path[Math.round((j+k)/2)][2]*2
     lineWall(...edge(j,0),...edge(k,0),width,.65)
     if(seats&&j>=9&&j<end-9)lineWall(...edge(j,front(j,.37)),...edge(k,front(k,.37)),.62,.92)
    }
    at(0,0,0,m=>{
      const r=rng(seed)
      for(let j=0;j<end;j++){
       const A=frames[j],B=frames[j+1],w=path[j][2],W=path[j+1][2]
       for(let s of [-1,1]){
        m.quad(A(s*w,.027),B(s*W,.027),B(s*W,.245),A(s*w,.245),0x726e66,21,.29,.26)
        m.quad(A(s*w,.246),B(s*W,.246),B(s*(W-.127),.246),A(s*(w-.127),.246),cap)
        m.quad(A(s*(w-.126),.219),B(s*(W-.126),.219),B(0,.42),A(0,.42),0x767043,8,.35,.64)
       }
       if(j%2===0&&w>.35){
        for(let l=-1;l<=1;l++){
         const [u,,v]=A(l*w*.52,.24)
         const h=.28+.175*r()
         m.cone(u,.241,v,min(.593,w*.51),min(.449,w*.42),h,tint(0x632f29,.69+r()*.63),7,8)
        }
       }
      }
      for(let j=0;j<=end;j+=end){
        const [u,v,w]=path[j]
        m.cone(u,.031,v,w,w,.21,0x807d72,18,21)
        m.cone(u,.241,v,w,w-.13,.014,cap,18)
        m.cone(u,.25,v,w-.13,w*.51,.32,0x632f29,13,8)
      }
      if(!seats)return
      // A slatted seat following the inside of the sweep, with a continuous
      // rail and upright ribs that fan out around the bends.
      const rail=(j,d,h)=>frames[j](front(j,d),h)
      for(let j=9;j<end-9;j++){
       for(const [d,h] of [[.11,.718],[.13,.37],[.593,.37]]){
        m.beam(rail(j,d,h),rail(j+1,d,h),.055,iron)
       }
       for(let k=0;k<4;k++){
        const d=.179+.126*k
        m.quad(rail(j,d,.46),rail(j+1,d,.46),rail(j+1,d+.114,.46),rail(j,d+.114,.46),0x789180)
       }
       const a=rail(j,.11,.44),b=rail(j+1,.11,.44)
       const N=max(1,Math.round(hypot(a[0]-b[0],a[2]-b[2])/.102))
       for(let k=0;k<N;k++){
         const f=(d,y)=>rail(j,d,y).map((u,i)=>mix(u,rail(j+1,d,y)[i],(k+.5)/N))
         const paint=tint(0x658474,.84+.29*r())
         m.beam(f(.18,.443),f(.044,.934),.071,paint)
         m.beam(f(.094,.416),f(.674,.416),.072,paint)
         m.beam(f(.658,.424),f(.648,.049),.067,paint)
       }
       if(j%4===1)m.beam(rail(j,.13,.048),rail(j,.13,.46),.09,iron)
      }
    })
    at(0,0,0,m=>{
      const r=rng(seed+433)
      for(let j=0;j<=end;j++)for(let i=0;i<6;i++){
       const [u,,v]=frames[j]((r()-.5)*1.58*path[j][2],0,(r()-.5)*.24)
       const h=.71+.32*r(),du=r()*.34-.17,dv=r()*.34-.17
       const stem=[u+du,h,v+dv]
       m.beam([u,.297,v],stem,.018,0x54211b)
       m.beam([u+.54*du,h*.74,v+.54*dv],[u-du*.62,h-.058,v-dv*.61],.012,0x80362e)
      }
    },true)
  }
  for(const s of [-1,1])for(const k of [-1,1]){
   const east=s>0,river=k<0
   const plan=[[5.1,10.81,1.58],[7.46,12.45,1.96],[10.78,12.63,2.08],
     [13.5,11.02,1.97],[14.72,8.66,1.82],[15.48,6.42,1.76],[15.29,4.14,1.51]]
   bank(plan.map(([u,v,w],j)=>[s*(u+(east?.38:0)+.46*sin(j+k)),k*(v+(river?-.83:.69)+.39*cos(j+s)),w]),471+s*23+k*101,true)
  }
  // Peripheral islands leave a winding route behind the four benches.
  ;[[[-20,12,1.12],[-20,16,1.66],[-16,17.1,1.6],[-10,18.3,1.11],[-4.5,17.96,1.04]],
    [[4.8,18.57,1.19],[12,18.15,1.39],[18.75,16,2.3],[20.6,11.2,1.99]],
    [[20.58,6.38,1.47],[20.31,2,1.58],[20.77,-2.3,1.67]],
    [[20.63,-6.76,1.46],[19.37,-11.27,2.3],[16.91,-13.14,1.58]]].forEach((p,j)=>bank(p,844+j,false))
  for(const [u,v] of [[-13,11.96],[-14,-9],[11.3,-11],[13.93,11.23],[-20,-9.41],[20.38,2.91],[-4.47,17.91],[19.13,-11.39],[-17.77,16.3]]){
    wall(...xy(u,v),.29,.29,5)
    at(u,v,0,m=>{
     const r=rng(411+floor(u*58))
     m.cone(0,.047,0,.182,.067,5.67,0x6a4834,11,23)
     m.shadow(0,.049,0,4.3,4.3)
     for(let i=0;i<37;i++){
      const a=i*2.4,y=1.93+i*.098,L=(.86+r()*1.04)*(1-i*.017)
      const X=L*sin(a),Z=L*cos(a)
      m.beam([0,y,0],[X,y+.49,Z],.052,0x453c32)
      for(let j=0;j<7;j++){
       const t=a+j*2.36,u=X*.81+.42*sin(t),v=Z*.81+.42*cos(t),h=y+.26+r()*.33
       const q=h+.73+r()*.67,b=.54+r()*.51,k=tint(0x779572,.76+r()*.45)
       m.quad([u-b*cos(t),h,v+b*sin(t)],[u+b*cos(t),h,v-b*sin(t)],
         [u+b*cos(t),q,v-b*sin(t)],[u-b*cos(t),q,v+b*sin(t)],k,286,.5,1)
      }
     }
    })
  }
  for(const s of [-1,1]){
    const u=s*8.46,v=s>0?-6.34:6.4
    lineWall(...xy(u-1.5,v),...xy(u+1.5,v),.64,.77)
    at(u,v,s<0?PI:0,m=>{
      m.shadow(0,.053,0,4.3,1.42)
      for(let j=0;j<50;j++){
        const b=(j-24.5)*.06,h=.244*Math.sqrt(max(0,1-((j%16-7.5)/7.6)**2))
        m.box(b,.26+h/2,0,.056,.434-h,.667,0xded7c6,21)
        m.box(b,.569,-.261,.056,.358,.153,0xded7c6,21)
        m.beam([b,.452,-.123],[b,.556,-.223],.055,0xded7c6)
      }
    })
  }
 }

 function model(ctx,osm,k,n,p,t){
  if(osm===90681756||osm===956387369)return apartments(ctx,p,osm===956387369)
  if(osm!==90681702)return false
  const {job,spot,light,lineWall,corners,wall}=ctx
  const at=(u,v,rot,fn,near=false)=>job(...world(u,v),fn,near,a+rot)
  const bulb=(u,v,y,r,k)=>{const [x,z]=world(u,v);light(x,y,z,r,k)}
  corners(p,(x,z,u,v)=>lineWall(x,z,u,v,.111,10.26),true)
  // The river wing is one storey below the hall. It starts at the old
  // quay line and continues down to the actual in-game water surface.
  at(0,0,0,m=>{
   m.box(0,5.017,C,2*L,10.291,12.851,ochre,6,3.8)
   m.box(0,.801,C,2*L+.018,1.602,12.876,sandstone,21,3.25)
   m.box(0,1.893,-6.373,2*L,7.764,5.148,ochre,6,4.23)
   m.box(0,5.827,-6.373,2*L,.112,5.18,ice,3)
   m.box(0,10.177,C,2*L,.087,12.86,ice,3)
   m.box(0,11.538,C,16.632,2.833,12.396,lightStone,6,3.6)
   m.box(0,12.974,C,16.79,.139,12.591,ice,3)
   for(let i of [-1,1]){
    m.box(i*17.034,6.451,-8.081,1.814,1.302,1.937,lightStone,21,2.8)
    m.box(i*17.034,7.167,-8.081,1.986,.17,2.144,ice,3)
   }
   m.flat(-21.327,.049,-.469,7.041,16.683,0xbab5a8,2,2.61)
   m.flat(0,.046,10.545,39.12,3.037,0xb7b2ac,2,2.561)
   m.shadow(0,.063,8.922,50.093,4.997)
   for(let i of [-1,1])m.shadow(L*i,.062,C,6.52,18.05)
  })
  for(let i of [-1,1]){
   const rot=i*PI/2
   at(i*L,C,rot,m=>portico(m,i<0,false))
   at(i*8.342,C,rot,m=>{
    rect(m,0,10.574,.046,12.397,2.038,ochre)
    for(let q=0;q<6;q++)rect(m,0,10.648+.344*q,.058,12.397,.029,sandstone)
    for(let j=-4;j<=4;j++)rect(m,j*1.319,10.66,.155,.171,1.903,lightStone)
    course(m,0,12.583,0,12.419,.121,.3,cream)
    course(m,0,12.94,0,12.616,.109,.389,ice)
   })
   at(i*L,C,rot,m=>portico(m,i<0,true),true)
   at(i*L,wing,rot,m=>clockWing(m,i<0))
   at(0,C+i*6.434,i===1?0:PI,m=>longWall(m,i<0))
   at(0,C+i*6.434,i===1?0:PI,m=>roofDetail(m,L*2,0),true)
   at(0,C+i*6.222,i===1?0:PI,m=>attic(m))
  }
  at(0,-8.976,PI,terrace)
  for(const [center,half,landing,end,n] of runs){
   const main=center===C,lip=main?mainLip:.529
   at(-L,center,-PI/2,m=>steps(m,half,landing,end,n,main))
   for(let i of [-1,1]){
    const v=center+i*(half+lip/2)
    lineWall(...world(-L,v),...world(-L-end,v),lip,2.254)
    if(main){
     at(lionU,v,-PI/2,m=>lion(m,i))
     wall(...world(lionU,v),.94,1.193,3.68)
     bulb(-L-end-.46,v,4.08,4.589,0xd4b68f)
    }
   }
   if(main)lineWall(...world(-L-landing,center+.564),...world(-L-end,center+.564),.067,2.814)
   spot(...world(-L-.667,center),main?'enter':'locked',main?'museum':undefined,a-PI/2)
  }
  bulb(-L-.816,C,3.85,4.528,0xffcf9a)
  bulb(-L-.891,wing,3.44,4.153,0xb6bbbf)
  bulb(-6.43,-9.41,2.1,7.641,0xffbc69)

  return true
 }
 // The 1970s block on the far edge of the square was re-clad as part of
 // the Museum Quarter. Its shopfront wraps the corner at Leninsky Avenue.
 function apartments({job,light,corners,lineWall,spot,projected,bench},p,corner){
  const [x,z,u,v]=corner?[p[0],p[1],p[6],p[7]]:[p[2],p[3],p[0],p[1]]
  const W=hypot(u-x,v-z),D=corner?hypot(p[2]-p[0],p[3]-p[1]):hypot(p[6]-p[0],p[7]-p[1])
  const yaw=Math.atan2(z-v,u-x),ci=cos(yaw),si=sin(yaw)
  const point=(t,b)=>[(x+u)/2+t*ci+b*si,(z+v)/2-t*si+b*ci]
  const at=(t,b,turn,fn,near=false)=>job(...point(t,b),fn,near,yaw+turn)
  const H=corner?16.48:12.06,rows=corner?6:4,dh=2.21
  const bay=corner?W/5:W/24,sections=corner?1:4,count=corner?5:6
  const silver=0x9ca8af,pearl=0xdee0d8,petrol=0x586f76,basalt=0x31343a
  const jamb=0x555d65,sea=0x617584
  corners(p,(x,z,u,v)=>lineWall(x,z,u,v,.111,H),true)
  at(0,0,0,m=>{
   m.box(0,H/2-.133,-D/2,W,H+.252,D,pearl,6,4.95)
   m.box(0,H-.436,-D/2,W+.025,.931,D+.037,corner?petrol:silver)
   m.box(0,H+.05,-D/2,W+.29,.096,D+.312,basalt)
   m.box(0,H+.128,-D/2,W+.322,.077,D+.338,ice,3)
   m.box(0,1.481,-D/2,W+.043,3.126,D+.058,basalt)
   if(corner){
    // Roof screen over the short return to Leninsky, 93.
    for(const z of [.064,-D-.064]){
      rect(m,0,H+.156,z,W,.663,0x879697,23)
      for(let j=0;j<=8;j++)rect(m,W*(j/8-.5),H+.153,z+.013,.055,.701,iron)
      rect(m,0,H+.819,z,W,.052,iron)
    }
   }
   for(let j=0;j<sections;j++){
    const t=W*((j+.5)/sections-.5)
    m.box(t,H+.342,-D*.631,1.716,.464,1.128,slate,6)
    m.box(t,H+.617,-D*.631,1.787,.097,1.211,ash)
    m.shadow(t,.065,.28,W/sections*1.77,3.84)
   }
  })
  function balcony(m,t,depth,k){
   m.box(t,(H+2.982)/2,depth*.486,bay*1.075,H-2.982,depth,k)
   for(let i=0;i<rows;i++){
    const y=3.387+dh*i
    rect(m,t,y,depth+.019,bay*1.071,1.442,0x82919d,17)
    m.flat(t,y-.054,depth*.5,bay*1.096,depth+.11,basalt)
    for(let j of [-1,1]){
     const U=t+j*.535*bay
     m.quad([U,y,.022],[U,y,depth],[U,y+1.438,depth],[U,y+1.438,.022],0x81939a,16)
    }
   }
   m.box(t,H+.045,depth*.535,bay*1.117,.076,depth+.13,iron,10)
   m.flat(t,H+.093,depth*.535,bay*1.106,depth+.118,ice,3)
  }
  function windows(m,j){
   const darkWing=corner||j===2
   const skin=darkWing?petrol:j===0?0xd4ac76:pearl,base=darkWing?0x2d3e48:silver
   const width=W/sections
   rect(m,0,3.013,.044,width,H-3.013,skin)
   rect(m,0,H-2.644,.051,width,2.664,base)
   for(let f of [3.229,H-2.727,H-.71])course(m,0,f,.052,width,.093,.122,skin)
   for(let q=0;q<count;q++){
    const t=(q-(count-1)/2)*bay
    const glazed=corner?q===1||q===3:q===1||q===4
    if(glazed){balcony(m,t,.757,darkWing?sea:silver);continue}
    const strip=darkWing&&q%2===0
    rect(m,t,3.032,.073,bay-.14,H-3.667,strip?0xb7c4c6:skin)
    for(let i=0;i<rows;i++){
     const y=3.598+dh*i
     const warm=(j*19+q*7+i*13)%31===4
     rect(m,t,y-.067,.098,1.282,1.34,jamb)
     rect(m,t,y,.119,1.159,1.194,warm?0xffce8f:0xcecfd1,16)
     if(i<3)dressedWindow(m,t,y,.133,1.159,1.194,silver,0)
     else m.flat(t,y-.049,.136,1.286,.154,pearl)
     if(strip&&i===rows-2)for(let k=0;k<2;k++)rect(m,t,y+1.41+k*.237,.084,bay-.105,.113,basalt)
    }
   }
   if(darkWing){
    course(m,0,H-.018,.091,width,.376,.098,petrol)
    course(m,0,H+.285,.091,width+.115,.129,.19,iron)
    m.flat(0,H+.424,.192,width+.132,.241,ice,3)
   }
  }
  function shop(m,w,n,idx){
   const step=w/n
   course(m,0,.082,.038,w,.267,.098,basalt)
   m.box(0,2.656,.429,w,.598,.847,slate,10)
   m.box(0,2.429,.866,w,.067,.137,iron)
   m.box(0,3.014,.455,w,.103,.974,silver)
   m.flat(0,3.081,.455,w,.976,ice,3)
   for(let i=0;i<n;i++){
    const t=step*(i-(n-1)/2),door=i===Math.floor(n/2)
    if(door){
     const width=1.538
     m.box(t,.097,.236,width+.241,.114,.496,ash,21)
     for(let q of [-1,1]){
      rect(m,t+q*width/4,.118,.137,width/2-.023,2.11,0xa6bfce,16)
      rect(m,t+q*.409,.213,.146,.724,.511,iron,10)
      m.box(t+q*.111,1.074,.159,.033,.371,.076,steel,10)
      rect(m,t+q*.831,.14,.133,.123,2.116,steel)
     }
     rect(m,t+.359,1.357,.175,.344,.45,0xcbc6ae,14)
    }else{
     const k=idx===3?0xffe6c6:i%2?0x878b92:0xa8b5bd
     if(idx===2||idx===4)shopDisplay(m,t,.354,.146,step-.264,1.912,idx===2?'books':'coffee',i)
     else if(idx===1&&i===1){
       rect(m,t,.354,.146,step-.223,1.912,k,16)
       streetKit(m,'atm',t,0,.574,idx)
     }else rect(m,t,.354,.146,step-.223,1.912,k,17)
    }
    const l=t-step/2+.088
    m.box(l,1.294,.169,.286,2.163,.269,i%2?silver:sea)
    rect(m,l,.396,.316,.291,1.338,pearl)
   }
   const signs=['ФОТО','БАНК','КНИГИ','ОПТИКА','КАФЕ']
   if(idx<5)m.label(0,2.714,.875,2.397,.417,signs[idx],'#e9efed',['#4b5965','#274765','#62333a','#385550','#6b4638'][idx],0,'glass')
   else{
    // Porcelain cup and saucer on the corner fascia.
    m.quad([-.149,2.589,.879],[.139,2.589,.879],[.22,2.79,.879],[-.215,2.79,.879],cream)
    rect(m,0,2.542,.876,.574,.026,cream)
    disc(m,.218,2.714,.875,.085,cream,8)
    disc(m,.222,2.713,.883,.043,slate,8)
   }
   if(idx===3){
    m.box(0,2.338,.665,1.236,.051,.097,0xfad5a3,-1)
    m.glow(0,2.252,.594,.732,0xefbc83)
   }
  }
  for(let j=0;j<sections;j++){
   const t=W*((j+.5)/sections-.5)
   at(t,0,0,m=>{
    windows(m,j)
    shop(m,W/sections,5,corner?4:j)
    if(!corner&&j===2)streetKit(m,'bookstall',W/sections*.268,.034,.914,13)
    if(!corner&&j===3)m.address(.065,4.882,3.361,.115,.593,.251,'85','#edf1ed','#1b3654')
   })
    projected(...point(t,0),m=>m.flat(0,.032,1.956,W/sections-.009,3.91,0xbbb5ab,291,1.302),false,yaw)
   spot(...point(t,.518),'locked',undefined,yaw)
   if(!corner&&j===2)bench(...point(t-W/sections*.287,.962),yaw)
   if(!corner&&j===2)for(let s of [-1,1]){
     const [u,v]=point(t+s*3,1.27)
     light(u,2.08,v,5.761,0xffba70)
   }
   if(!corner&&j===3){
    const [u,v]=point(t,1.071)
    light(u,2.017,v,4.064,0xe0ab85)
   }
   if(!corner)continue
   at(t,-D,PI,m=>{
    const w=W/sections
    rect(m,0,.197,.052,w,2.76,0xb7b2a5,6,4,1)
    for(let q=0;q<count;q++)for(let i=0;i<rows+1;i++){
     if(q===2&&!i)continue
     const U=(q-(count-1)/2)*bay
     rect(m,U,.845+i*dh,.083,1.177,1.266,0xc0c6c8,16)
    }
    const U=(2-(count-1)/2)*bay
    m.box(U,1.119,.149,1.489,2.186,.151,jamb,10)
    rect(m,U,.122,.236,1.091,1.96,0x383c3e,26)
    m.box(U,2.371,.587,2.012,.133,1.275,slate,10)
    m.flat(U,2.448,.587,2.029,1.264,ice,3)
    m.box(U,.078,.469,1.781,.104,.796,ash,21)
    m.box(w*.465,5.931,.211,.117,11.645,.119,iron)
   })
   spot(...point(t-(2-(count-1)/2)*bay,-D-.4),'locked',undefined,yaw+PI)
  }
  if(!corner){
   // The four shop groups facing the square do not determine the six
   // stairwells behind them. Local +X in this elevation points east.
   const stairs=[-22.13,-13.28,-4.45,4.44,13.29,22.17]
   for(const [i,t] of stairs.entries()){
    const width=W/6
    at(-t,-D,PI,m=>{
     rect(m,0,.138,.049,width,2.882,0xb7b2a5,6,2,1)
     rect(m,0,2.997,.059,2.045,H-3.193,i%2?0xa2b4ac:0x8c9f96,11,.74,2)
     for(let j=0;j<5;j++){
      const y=.811+j*dh
      if(j){
       rect(m,0,y-.17,.078,1.149,1.326,0x687a80,16)
       m.flat(0,y-.19,.122,1.305,.24,pearl)
      }
      for(const s of [-1,1]){
       const u=s*2.437
       rect(m,u,y,.091,1.672,1.271,0xc0c6c8,(j+i+s+2)%4+29)
       rect(m,u,y-.053,.11,1.793,.068,silver)
       m.flat(u,y-.011,.128,1.812,.274,pearl)
      }
     }
     const door=i%3===0?0x5d493b:i%3===1?0x375050:0x41494b
     m.box(0,1.112,.144,1.489,2.186,.151,jamb,10)
     rect(m,0,.122,.236,1.19,1.96,door,10)
     m.box(.463,1.026,.304,.033,.356,.104,steel)
     m.box(-.749,1.285,.185,.131,.246,.105,iron)
     m.box(0,2.371,.587,2.012,.133,1.275,slate,10)
     m.flat(0,2.448,.587,2.029,1.264,ice,3)
     for(const s of [-1,1])m.beam([s*.819,2.293,.958],[s*.819,1.884,.054],.044,iron)
     m.box(0,.078,.469,1.781,.104,.796,ash,21)
     m.box(4.127,5.931,.211,.117,11.645,.119,iron)
     if(i!==2)courtNumber(m,1.136,1.713,.117,['91','89','','85','85А','85Б'][i])
    })
    // Keep four closed-door actions on the closest corresponding porches.
    if(i!==1&&i!==4)spot(...point(-t,-D-.4),'locked',undefined,yaw+PI)
   }
  }
  if(corner){
   at(W/2,-D/2,PI/2,m=>{
    rect(m,0,2.996,.063,D,H-2.987,petrol)
    shop(m,D+.82,3,5)
    for(let i=0;i<rows;i++){
     const y=3.618+dh*i
     rect(m,1.45,y,.094,1.18,1.23,silver,16)
     rect(m,-1.23,y,.094,1.69,1.27,pearl,16)
    }
    for(let b of [-2.84,-.023,2.798])rect(m,b,3.015,.145,.247,H-3.45,0xa6b8ad)
    rect(m,0,H+.156,.053,D,.663,0x879697,23)
    for(let k=0;k<=7;k++)rect(m,D*(k/7-.5),H+.153,.064,.052,.701,iron)
    rect(m,0,H+.819,.065,D,.052,iron)
    for(let k=0;k<3;k++)rect(m,0,H-2.996+.298*k,.179,D,.115,basalt)
   })
   spot(...point(W/2+.51,-D/2),'locked',undefined,yaw+PI/2)
  }
  return true
 }
 function plaza(x,z){
   if(abs(x+201)>27||abs(z-107)>24)return false
   const [u,v]=loc(x,z)
   return abs(u)<23.8&&v>19.5&&v<56.1
 }
 return Object.assign(model,{level,clear,plaza,square,lions,lionView,lionWater})
})()
