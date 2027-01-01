'use strict'
// Tyulenina Street. Local +Z points from the corresponding OSM edge
// towards the street. Every street in this group slopes towards the river.
const eastSites={
 54989255:'bank',88381002:'house',89434676:'garden',91249500:'college',91249574:'louise',
 105730106:'gym',105730141:'court',207442139:'annex',262667346:'mos97',1239601272:'vet'
}
function east(ctx,osm,k,n,p,t){
 const site=eastSites[osm]
 if(!site)return false
 const bank=site==='bank',house=site==='house',garden=site==='garden',
  school=site==='louise',college=site==='college',annex=site==='annex',
  gym=site==='gym',court=site==='court',vet=site==='vet',mos=site==='mos97'
 const edges=[],hull=.34+(n===1?3.62:n*2.68)
 ctx.corners(p,(x,z,u,v,L,a)=>{
   ctx.lineWall(x,z,u,v,.063,hull)
   edges.push({x:(x+u)/2,z:(z+v)/2,L,a:a+PI,i:edges.length})
 },true)
 const door=edges.reduce((a,b)=>a.L>=b.L?a:b),threshold=relief.grade(door.x,door.z)
 // The kindergarten's entrance is at the bottom of the slope. Keep
 // both floors level and let the stone foundation grow downhill.
 const ground=garden?facadeDatum(p,threshold,.43):threshold
 ctx.spot(door.x+.47*sin(door.a),door.z+.47*cos(door.a),'locked',undefined,door.a)
 const ash=0x9c9489,pearl=0xcdc6b8,slate=0x56595f,iron=0x303036,roof=0x5d5a5d,snow=0xe6e5e3,
  lead=0x45494e,timber=0x652e27,white=0xf5f2e7,cream=0xffe6aa,brass=0xc79659,brick=0xad583e,plum=0x91452e
 const H={bank:12.872,house:15.481,garden:6.616,college:12.541,louise:13.896,
  gym:8.912,court:13.574,annex:13.286,mos97:14.273,vet:3.93}[site]
 const paint={bank:0xaa5639,house:0xdfd5bd,garden:0xd9d3c4,college:0xce5935,louise:0xc66143,
  gym:0xcac8bc,court:0xd1cdc0,annex:0xc27458,mos97:0xd4c9b0,vet:0xf2bc59}[site]
 const top=t.length?t:[...p.slice(0,6),...p.slice(4,8),p[0],p[1]]
 const center=edges.reduce(([x,z],e)=>[x+e.x/edges.length,z+e.z/edges.length],[0,0])
 ctx.job(...center,m=>{
   m.at()
   for(let j=0;j<top.length;j+=6)m.tri([top[j],H,top[j+1]],[top[j+2],H,top[j+3]],[top[j+4],H,top[j+5]],snow,3)
 },false,0,ground)
 function job(e,draw,near=false){
   ctx.job(e.x,e.z,m=>draw(m,e.L),near,e.a,ground)
 }
 function grade(e,u){
   return relief.grade(e.x+cos(e.a)*u,e.z-sin(e.a)*u)-ground
 }
 function panel(m,x,y,z,w,h,col,tex=0,u=1,v=1){
   m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,tex,u,v)
 }
 function raised(m,x,y,z,w,h,d,c,tex=0){
   const f=z+d
   panel(m,x,y,f,w,h,c,tex,w/3.15,h/2.896)
   m.flat(x,y+h,z+d/2,w,d,tint(c,1.08))
   m.flat(x,y,z+d/2,w,d,tint(c,.6))
   for(let a of [x-w/2,x+w/2])m.quad([a,y,z],[a,y,f],[a,y+h,f],[a,y+h,z],tint(c,.72))
 }
 function planeRib(m,x,y,u,v,z,w,c){
   const q=w*.5/(hypot(x-u,y-v)||1),dx=(y-v)*q,dy=(u-x)*q
   m.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],c)
 }
 function arch(m,x,y,z,w,h,c,fill,b=.113,count=8){
   const pt=(i,d)=>[x+(w*.5+d)*cos(PI*i/count),y+(h+d)*sin(PI*i/count),z]
   for(let j=0;j<count;j++){
     m.quad(pt(j,0),pt(j+1,0),pt(j+1,b),pt(j,b),c)
     if(fill)m.tri(pt(j,0),pt(j+1,0),[x,y,z],fill)
   }
 }
 function pane(m,x,y,z,w,h,r,c=white,deep=false){
   const tex=r()<.027?12:29+floor(r()*4)
   panel(m,x,y-.057,z-.022,w+.155,h+.15,iron)
   panel(m,x,y,z,w,h,tex===12?0xffdda8:tint(white,.84+r()*.217),tex)
   if(deep){
     panel(m,x,y,z+.03,.053,h,c)
     panel(m,x,y+h*.732,z+.031,w,.06,c)
     for(let s of [-1,1])panel(m,x+s*(w*.5+.011),y,z+.034,.066,h+.096,c)
   }
   if(y<5.24){
     m.flat(x,y,z+.027,w+.158,.256,pearl)
     panel(m,x,y-.068,z+.155,w+.168,.07,c)
   }
 }
 function doorway(m,x,y,z,c,cap=true){
   raised(m,x,y+.015,z-.074,1.786,2.288,.199,c)
   for(let s of [-1,1]){
     panel(m,x+s*.407,y+.272,z+.143,.697,1.896,0xb7bdc3,17)
     for(let v of [.43,.709,1.772])panel(m,x+s*.407,y+v,z+.164,.715,.06,c)
     m.box(x+s*.146,y+1.191,z+.217,.039,.423,.047,brass)
   }
   m.tread(x,y+.028,z+.223,2.006,.17,.586,0x897d72,21)
   if(cap){
     raised(m,x,y+2.331,z-.055,2.482,.151,.992,c)
     m.flat(x,y+2.493,z+.445,2.528,1.073,snow,3)
     panel(m,x,y+2.36,z+.953,.774,.057,0xffcf84,-1)
   }
 }
 function shell(m,e){
   const {i,L}=e
   const formal=bank&&[1,2,3,4,5].includes(i),masonry=school||college||annex||bank&&!formal
   const c=formal?0xd4c8b3:paint,mat=masonry?7:vet?11:6
   let y=0
   for(let j=0;j<=8;j++)y=min(y,grade(e,L*(j/8-.5)))
   panel(m,0,y-.315,0,L+.008,H-y+.315,c,mat,L/(masonry?2.611:6.392),H/(masonry?2.316:5.896))
   panel(m,0,y-.242,.017,L,.774-y,school?0x777374:college?plum:slate,21,L/2,.586-y/2)
   if(L<1)return
   raised(m,0,H-.177,-.081,L+.095,.183,.284,school?white:roof)
   m.flat(0,H+.019,.057,L+.174,.384,snow,3)
   if(e===door&&!school)doorway(m,0,threshold-ground,.066,bank||college||annex?timber:iron)
 }
 // The raised wings face different streets. Place each roof by its outside
 // wall so that all eaves stay inside the corresponding return.
 function pitched(e,D,h,c,hip=0){
   job(e,(m,L)=>{
     const x=L/2,d=-D/2
     const a=[-x,H,.065],b=[x,H,.065],f=[x,H,-D],g=[-x,H,-D]
     const p=[-x+hip,H+h,d],q=[x-hip,H+h,d]
     for(const [s,t,u,v] of [[a,b,q,p],[f,g,p,q]])m.quad(s,t,u,v,c,25,L*.315,D*.234)
     m.tri(a,g,p,hip?c:paint,hip?25:7)
     m.tri(b,f,q,hip?c:paint,hip?25:7)
     m.beam(p,q,.128,iron)
     for(let j=0;j<Math.floor(L/7);j++){
       const u=(j+.5)*L/Math.floor(L/7)-x
       m.box(u,H+h-.088,d,.786,1.479,.712,brick,7)
       m.box(u,H+h+.695,d,.902,.131,.817,slate)
     }
   })
 }
 function cornice(m,L,y,c,w=.19){
   raised(m,0,y,-.021,L+.05,.129,w,c)
   panel(m,0,y-.081,w+.009,L,.079,tint(c,.65))
 }

 // The former bank has a carved, pale central bay towards Tyulenina Street
 // and red brick facing the viaduct. Different opening sizes and heights.
 function bankPortal(m,y){
   const stone=0xc6b79f,sepia=0x897667
   const h=4.28-y
   raised(m,0,y,.041,2.573,h,.293,sepia,21)
   panel(m,0,y+.116,.375,1.949,h-.92,0x382823,8)
   arch(m,0,3.396,.389,1.969,.669,stone,iron)
   for(let s of [-1,1]){
     for(let v of [.566,1.309,2.697])panel(m,s*.469,y+v,.399,.709,.475,0x56352a,8)
     m.box(s*.131,y+1.153,.427,.036,.347,.082,brass)
     for(let x of [s*1.193,s*1.613]){
       m.cone(x,y,.481,.229,.175,h,stone,12,21)
       for(let v of [y+.125,y+.357,3.753,3.994])
         m.cone(x,v,.481,.284,.254,.178,sepia,12)
       m.box(x,4.089,.451,.588,.244,.552,stone,21)
     }
     raised(m,s*1.647,4.488,.077,.588,.623,.77,stone,21)
     raised(m,s*1.439,5.057,.05,.429,H-5.351,.252,stone,6)
     for(let v of [5.032,H-.824])raised(m,s*1.439,v,.044,.666,.246,.338,pearl,21)
   }
   for(let j=0;j<3;j++)m.tread(0,y+.012+j*.101,.641-.16*j,2.115,.143,.472,ash,21)
   raised(m,0,4.178,.016,4.11,.328,.982,stone,21)
   for(let i=0;i<15;i++)panel(m,(i-7)*.192,4.524,.949,.044,.659,iron)
   panel(m,0,5.163,.962,3.033,.071,iron)
   const a=[-3.484,H,.172],b=[3.484,H,.172],v=[0,H+1.661,.172]
   m.tri(a,b,v,stone,6)
   for(let p of [a,b])m.beam(p,v,.181,pearl)
   arch(m,0,H+.193,.232,1.856,.735,ash,sepia)
   arch(m,0,H+.321,.256,.72,.323,stone,0)
 }
 function bankWing(m,e,r){
   const {i,L}=e
   if(L<2.113)return
   const main=i===3,carved=main||i===5
   const count=main?9:i===17?11:Math.round(L/(carved?2.36:2.271))
   const step=L/count
   if(i===1){
     // The return has its own brick courses, arched window heads and
     // a circular fanlight on the narrower end bay.
     panel(m,0,.063,.029,L,H-.314,0xa84d34,7,L/2.63,H/2.1)
     for(const y of [1.124,4.118,8.398])cornice(m,L,y,0x793822,.168)
     for(let j=0;j<count;j++){
       const x=step*(j+.5-count/2)
       if(j&&j<count-1)panel(m,x-step*.474,4.336,.089,.29,3.719,0xcb9e7b)
       panel(m,x,.432,.051,.907,.653,0x392d29)
       for(let k=0;k<4;k++)panel(m,x,.479+k*.133,.073,.861,.035,0x6a483d)
       for(let f=0;f<3;f++){
         const y=[1.573,5.124,9.455][f],h=[1.926,2.086,2.067][f]
         const w=min(1.386,step*.628)
         panel(m,x,y-.111,.056,w+.224,h+.178,0x7d392b,7)
         pane(m,x,y,.098,w,h,r,0x784c36,true)
         arch(m,x,y+h,.155,w,.262,0x803a2c,iron,.131,8)
         if(!f)for(let k=-2;k<=2;k++)panel(m,x+k*.201,y,.176,.027,h,iron)
       }
     }
     return
   }
   if(carved){
     cornice(m,L,4.216,pearl,.226)
     cornice(m,L,8.782,pearl)
     panel(m,0,.457,.031,L,.676,0x897d6d,21,L/1.557,.52)
     if(main){
       raised(m,0,.485,.014,step*3.165,H-.532,.131,0xcac0ad,6)
       bankPortal(m,grade(e,0))
     }
     for(let j=0;j<count;j++){
       const x=step*(j+.5-count/2),W=min(step*.597,1.415)
       const mid=main&&abs(x)<step*1.366,z=mid?.227:.072
       for(let f=0;f<3;f++){
         if(!f&&main&&j===4)continue
         const y=[1.484,5.33,9.646][f],h=[1.846,2.266,2.254][f]
         panel(m,x,y-.144,z-.027,W+.313,h+.266,0xb0a18a,21)
         pane(m,x,y,z,W,h,r,timber,true)
         if(f===0){
           arch(m,x,y+h,z+.035,W,mid?.387:.238,ash,0x494347)
           panel(m,x,y+h-.056,z+.044,W+.013,.067,timber)
         }else if(f===1){
           arch(m,x,y+h+.236,z+.041,W+.104,.349,ash,0xb9ac94,.128)
           arch(m,x,y+h+.224,z+.062,W*.584,.183,pearl,0,.077)
           for(let s of [-1,1])raised(m,x+s*W*.476,y-.264,z,.224,.251,.108,pearl,21)
         }
       }
     }
   }else{
     if(i===18||i===10){
       for(let f of [1,3])cornice(m,L,3.152*f,plum)
       panel(m,0,3.774,.031,L*.76,5.186,0x944732,7,L/3.151,2.27)
       for(let s of [-1,1]){
         panel(m,s*L*.384,3.697,.057,.142,5.334,plum)
         planeRib(m,-L*.307,6.488,L*.307,6.488+s*1.28,.052,.128,0x783c31)
       }
       return
     }
     for(let f=0;f<4;f++){
       const y=f*3.036+1.045
       if(f>0)panel(m,0,y-.687,.032,L,.112,0x7d4835,7,L/2,.27)
       for(let j=0;j<count;j++){
         const x=step*(j+.5-count/2),w=min(step*.545,1.415)
         if(e===door&&!f&&abs(x)<1.583)continue
         const high=i===17&&j===5
         const h=high?2.196:1.814
         const sill=f?y:max(y,grade(e,x-w/2)+.241,grade(e,x+w/2)+.241)
         pane(m,x,sill,.08,w,h+y-sill,r,0x4c3531,y<6)
         if(i===17||f===0||i===7||i===9)arch(m,x,y+h,.114,w,.199,0x803e2c,iron,.131,6)
         else panel(m,x,y+h,.114,w+.093,.151,0x7d4230)
       }
     }
     if(i===17){
       raised(m,0,2.583,.062,2.61,.354,.326,plum,7)
       for(let x of [-1.396,1.396])raised(m,x,2.432,.032,.277,H-2.807,.21,plum,7)
     }
   }
 }
 // The school entrance is set into a yellow portico. Crowned pairs of
 // windows on either side sit above rusticated grey basement blocks.
 function portico(m){
   const grey=0x8c8586
   raised(m,0,.294,.023,4.244,6.326,.297,cream,6)
   raised(m,0,.168,.061,2.736,3.122,.317,slate,21)
   arch(m,0,3.198,.396,2.655,.799,grey,0x50443e,.192)
   panel(m,0,.149,.412,2.109,2.684,0x572d23,8)
   arch(m,0,2.83,.451,2.098,.736,white,iron,.116)
   for(let s of [-1,1]){
     panel(m,s*.513,.267,.441,.825,2.137,0x633626,8)
     panel(m,s*.514,1.66,.458,.696,.79,0x534443,17)
     m.box(s*.124,1.287,.477,.047,.401,.056,brass)
     raised(m,s*1.32,.236,.297,.22,3.974,.245,white,21)
     raised(m,s*1.32,4.127,.251,.388,.251,.371,pearl,21)
     m.beam([s*1.494,4.401,.429],[0,6.041,.429],.169,white)
     panel(m,s*1.803,1.492,.346,.377,1.64,slate)
     arch(m,s*1.803,3.13,.37,.391,.212,white,iron,.076)
     m.cone(s*1.361,4.424,.436,.154,.218,.587,white,8)
   }
   m.tread(0,.045,.597,2.607,.129,.413,ash,21)
   m.box(0,4.381,.445,2.949,.167,.396,white,21)
   arch(m,0,4.668,.451,.688,.315,white,slate,.112)
   panel(m,0,4.094,.626,1.124,.197,grey,21)
   m.cone(0,5.943,.431,.113,.057,.574,grey,8)
 }
 function schoolWing(m,e,r){
   const {i,L}=e,front=i===0
   cornice(m,L,3.806,white,.186)
   cornice(m,L,10.106,white,.191)
   cornice(m,L,H-.492,white,.297)
   const count=front?17:max(1,Math.round(L/2.422)),step=L/count
   if(front){
     portico(m)
     // Two pale string courses continue across the long school elevation.
     for(let y of [6.671,12.742])raised(m,0,y,.009,L,.088,.132,pearl)
     // The brick front has a deep continuous stone course below the arches.
     for(let side of [-1,1]){
       const w=L/2-1.837,x=side*(1.837+w/2)
       raised(m,x,.748,.026,w,.091,.205,pearl,21)
       panel(m,x,.632,.075,w,.055,iron)
     }
   }
   for(let j=0;j<count;j++){
     const x=step*(j+.5-count/2),w=step*.571
     const edge=front&&(j%4===0||j===7||j===9)
     if(front&&j!==8){
       panel(m,x,.184,.023,step,.563,slate,21)
       for(let l=0;l<2;l++)panel(m,x+(l-.5)*step*.511,.323,.037,step*.456,.293,ash,21)
     }
     if(edge&&j!==8){
       const u=x+(j>8?1:-1)*step*.467
       raised(m,u,.347,.026,.267,H-.646,.211,white,21)
       for(let h of [3.519,9.393,12.58])raised(m,u,h,.196,.413,.297,.128,pearl,21)
     }
     for(let f=0;f<4;f++){
       if(front&&((f===0||f===1)&&abs(x)<step*1.124))continue
       const y=f*3.075+1.063,h=f===0?1.714:2.041
       const bar=front&&f<2
       panel(m,x,y-.109,.049,w+.341,h+.216,white)
       pane(m,x,y,.096,w,h,r,white,front||f<2)
       if(bar){
         arch(m,x,y+h,.131,w,.451,white,lead,.141)
         panel(m,x,y+h+.328,.166,.196,.319,white)
       }else if(edge&&f===2){
         for(let s of [-1,1])planeRib(m,x+s*w*.645,y+h+.084,x,y+h+.46,.142,.094,white)
       }
     }
   }
 }

 // Music college. The taller corner has a ribbon of small square clerestory
 // windows over white panels between brick piers. The adjacent block is
 // darker and has narrow vertical windows below its steep gable.
 function music(m,e,r){
   const {i,L}=e
   if(L<2.113)return
   const bays=max(1,Math.round(L/(annex?2.54:2.315))),d=L/bays
   const tower=college&&(i===6||i===5)
   if(tower){
    raised(m,0,H+1.614,-.14,L+.21,.174,.521,0x583c33)
    raised(m,0,H+.101,-.12,L,.107,.452,plum)
   }
   if(annex&&i===5){
    raised(m,0,.298,.029,L,.394,.174,plum,7)
    for(let s of [-1,1])foundationShrubs(m,s*L*.341,0,.47,4,.717,1.575)
   }
   for(let b=0;b<bays;b++){
     const x=d*(b+.5-bays*.5)
     const high=tower&&(i===5?b>=bays-2:b<=1)
     if(!annex){
       if(high){
         raised(m,x,H-.203,-3.941,d,1.955,4.173,paint,7)
         raised(m,x,H+1.692,-4.107,d+.114,.205,4.551,roof)
         raised(m,x,H-.271,.05,d+.057,.136,.303,plum)
         panel(m,x,H+1.496,.254,d,.123,plum)
         pane(m,x,H+.305,.27,d*.604,.998,r,white,true)
       }
       if(e!==door||abs(x)>1.873)panel(m,x,.744,.031,d*.659,8.925,white)
       raised(m,x-d*.438,.478,.029,d*.178,H-.636,.193,paint,7)
       for(let f=0;f<3;f++){
         if(e===door&&!f&&abs(x)<1.952)continue
         const y=[1.046,4.355,7.596][f]
         pane(m,x,y,.083,d*.663,1.943,r,white,f<2||high)
       }
       if(!high){
         pane(m,x,10.449,.076,d*.507,1.212,r,timber)
         arch(m,x,11.67,.121,d*.515,.251,plum,iron,.121)
       }
     }else{
       for(let f=0;f<4;f++){
         if(!f&&e===door&&abs(x)<1.662)continue
         pane(m,x,1.039+3.038*f,.072,d*.516,1.816,r,pearl,f<=1)
       }
     }
   }
   if(!annex)cornice(m,L,9.931,brick)
   if(e===door||L>9.369)for(let s of [-1,1])raised(m,s*(L*.5-.132),.171,.051,.101,H-.262,.115,slate)
 }
 function strip(m,x,y,z,w,h,bars,c){
   panel(m,x,y-.059,z-.016,w+.123,h+.129,iron)
   panel(m,x,y,z,w,h,0xc0c7ca,17,max(1,Math.round(w/2.39)),1)
   for(let j=0;j<=bars;j++)panel(m,x+(j/bars-.5)*w,y,z+.024,.052,h,c)
   for(let a of [0,h*.706,h-.054])panel(m,x,y+a,z+.036,w,.057,c)
 }
 function offices(m,e,r){
   const {i,L}=e
   if(L<1.853)return
   const count=max(1,Math.round(L/(house?2.063:2.345))),d=L/count
   if(mos&&i===8){
     panel(m,0,.402,.036,L,H-.652,0xbcbbb5,11,1.68,3.54)
     panel(m,0,1.07,.049,1.185,H-1.446,slate)
     for(let j=0;j<5;j++)pane(m,0,.966+2.656*j,.084,.832,1.424,r)
     // The light billboard on the end wall is weathered blank.
     raised(m,L*.261,H-5.652,.047,2.781,4.632,.124,ash)
     panel(m,L*.261,H-5.54,.188,2.563,4.402,pearl,6)
     for(let s of [-1,1])raised(m,L*.261+s*1.193,H-5.971,.024,.094,.36,.158,lead)
     raised(m,L*.261,H-.997,.034,2.896,.102,.264,iron)
     return
   }
   const blank=house&&(i===2||i===6||i===0||i===11)
   if(court&&i===3){
     panel(m,0,.378,.037,L,H-.456,0x9c9486,11,L/3.15,H/4.593)
     panel(m,0,.227,.043,L,2.496,0x72685b,21,L/3.81,.63)
   }
   if(mos&&(i===9||i===11)){
     // Seen over the slope from Moskovsky Prospekt.
     panel(m,0,.154,.032,L,H-.328,0xd1d2c8,11,L/3.2,H/3.5)
     for(let j=0;j<count;j++){
       const x=d*(j+.5-count/2)
       panel(m,x-d*.46,.359,.052,.102,H-.528,0xbcbbb4)
       for(let f=0;f<5;f++){
         const y=f*2.673+1.052
         panel(m,x,y-.084,.056,d*.639,1.682,0xadaea9)
         if(f>0)panel(m,x,y-.311,.054,d*.637,.116,0xaca8a0)
       }
     }
   }
   if(!blank)for(let f=0;f<5;f++){
     const y=(house?2.955:2.673)*f+1.052
     if(house&&f)cornice(m,L,y-.629,pearl,.133)
     for(let j=0;j<count;j++){
       const x=d*(j+.5-count/2)
       if(!f&&e===door&&abs(x)<1.852)continue
       const width=d*(house?.853:mos?.622:.693)
       if(court&&i===3&&f>0&&j%3!==0){
         // Enclosed galleries share a dark front across two bays.
         const shade=f===1?0x64564d:0x73675b
         panel(m,x,y-.431,.087,d,.825,shade,11)
         if(j%3===1){
           raised(m,x+d*.5,y-.527,.074,d*1.988,.639,.526,shade,11)
           strip(m,x+d*.5,y+.104,.554,d*1.963,1.493,6,f%2?0xa9a8a0:ash)
           panel(m,x+d*.5,y+.127,.602,d*1.977,.043,pearl)
         }
       }else if(court&&j%4===1&&(f>0||e!==door)){
         raised(m,x,y-.536,.038,d*.922,.637,.532,0x887d70,11)
         strip(m,x,y+.126,.483,d*.91,1.632,3,pearl)
       }else pane(m,x,y,.076,width,house?1.859:1.55,r)
       if(house){
         panel(m,x-d*.449,.657+2.955*f,.087,.157,2.626,ash)
         if(i===1&&j%6===4)panel(m,x,y,.116,.048,1.823,white)
       }
     }
   }
   if(court&&L>=11){
     for(let s of [-1,1])foundationShrubs(m,s*L*.325,threshold-ground,.461,4,.724,1.528)
     for(let j=1;j<5;j++)panel(m,0,.411+2.673*j,.051,L,.045,0x897f74)
     if(e===door){
       raised(m,0,2.447,.021,2.28,.116,.847,slate)
       m.flat(0,2.566,.432,2.321,.882,snow,3)
     }
     for(let j=0;j<count;j++)panel(m,(j-count/2)*d,.47,.045,.042,H-.672,ash)
   }
   if(house&&i===1){
     raised(m,0,2.684,-.025,L+.078,.267,.784,pearl,6)
     for(let j=0;j<4;j++)raised(m,L*.5-1.453-j*2.581,H-.011,-2.235,.171,2.668,.173,lead)
     raised(m,0,H,-1.979,L*.774,.792,1.445,paint,6)
     // The lattice aerial, visible against the sky from the viaduct.
     for(let i=0;i<5;i++){
       const y=H+.677+i*.631
       for(let s of [-1,1])m.beam([-8.495+s*.271,y,-1.266],[-8.495-s*.271,y+.631,-1.266],.038,iron)
     }
     m.cone(-8.495,H+.598,-1.266,.091,.051,3.221,iron,8)
   }
   if((house||mos)&&!blank){
     // Distinct fixtures and junction boxes, without allocating signs.
     for(let j=0;j<count;j++)if(r()>.617){
       const x=(j+.394-count/2)*d
       const y=(house?2.955:2.673)*(1+floor(r()*3))+.322
       raised(m,x,y,.02,.804,.482,.269,pearl,11)
       for(let a=0;a<4;a++)panel(m,x-.112,y+.099+a*.087,.311,.443,.034,slate)
     }
   }
 }
 function littleSchool(m,e,r){
   const {i,L}=e
   const side=i===1||i===3||i===13||i===17
   const count=side?2:3,d=L/count
   if(i===4||i===6){
     for(let s of [-1,1])foundationShrubs(m,s*L*.327,threshold-ground,.423,3,.714,1.226)
     raised(m,0,3.747,.006,L,.113,.15,pearl)
   }
   panel(m,0,.277,.034,L,.791,0xb78a70,6,L/2,.686)
   panel(m,0,3.236,.028,L,.598,0xaa9e91,6,L/2,.508)
   for(let b=0;b<count;b++){
     const x=d*(b+.5-count/2)
     if(i!==5&&i!==15)panel(m,x+d*.486,1.059,.052,.09,H-1.226,ash)
     for(let f=0;f<2;f++){
       if(!f&&e===door&&abs(x)<1.757)continue
       if(side&&b===0){
         pane(m,x,2.286+f*2.651,.097,d*.583,.731,r)
       }else{
         const y=1.264+2.667*f
         pane(m,x,y,.094,d*.785,1.729,r,white,true)
       }
     }
   }
   if(e===door){
     raised(m,0,threshold-ground+2.607,-.025,3.216,.185,1.176,0x59818c)
     raised(m,0,threshold-ground+.033,.212,2.046,.205,.493,0x67696b)
   }
 }
 function hall(m,e){
   const {i,L}=e
   const bays=4,w=L/bays
   panel(m,0,.193,.026,L,2.276,0x80776d,21,L/3,.867)
   if(i===1||i===3){
    raised(m,0,2.457,.028,L,.123,.179,ash)
    for(let s of [-1,1])foundationShrubs(m,s*L*.262,threshold-ground,.426,3,.637,1.935)
    return
   }
   for(let j=0;j<bays;j++){
     const x=w*(j-1.5)
     raised(m,x-w*.478,.484,.033,.356,H-.543,.255,ash)
     strip(m,x,3.59,.091,w*.8,4.164,5,pearl)
     panel(m,x,5.696,.133,w*.8,.126,pearl)
   }
 }
 function clinic(m,e){
   const {i,L}=e
   if(i===1||i===3){
     panel(m,0,.261,.046,L,3.23,cream,11,L*.33,1.97)
     for(let s of [-1,1])strip(m,s*L*.277,.543,.089,L*.242,1.797,3,iron)
     raised(m,0,2.497,.038,L+.042,.278,.951,0x88715d)
     raised(m,0,2.921,.038,3.217,.736,.118,0xf6c84a,11)
     for(let j=0;j<2;j++)panel(m,0,3.119+j*.247,.177,2.017-j*.273,.069,0x836627)
     raised(m,-L*.38,.654,.044,1.037,1.156,.136,0x435945)
     panel(m,-L*.38,1.118,.21,.811,.22,white)
     panel(m,-L*.38,.829,.23,.22,.821,white)
   }else if(i===2){
     panel(m,0,.159,.029,L,3.578,pearl,11,L/3,1.974)
     for(let x of [-2.174,0,2.174])strip(m,x,.452,.087,1.88,2.222,2,lead)
     raised(m,0,2.799,.04,L+.08,.226,.572,ash)
     for(let x of [-3.033,-1.077,1.077,3.033]){
       raised(m,x,-.147,.176,.066,2.939,.066,white)
       raised(m,x,2.653,.093,.083,.086,.51,white)
     }
   }
 }
 // Retain full silhouettes at every distance. Small ironwork and mouldings
 // follow the engine's 48 m detail threshold instead of the block radius.
 function closeBank(m,L){
   const step=L/9,stone=0xb3a38b
   for(let j=0;j<9;j++){
     const x=step*(j-4),w=step*.655,z=abs(j-4)<=1?.313:.164
     for(let s of [-1,1]){
       const u=x+s*(w/2-.116)
       if(j!==4)raised(m,u,7.976,z-.055,.156,.224,.103,pearl,21)
       if(j!==4)panel(m,x+s*w*.196,1.607,z,.021,1.722,timber)
     }
     if(j===4)continue
     for(let y of [5.06,9.418])raised(m,x,y,z-.084,w+.196,.117,.157,pearl,21)
     const v=step*.161
     for(let s of [-1,1]){
       planeRib(m,x,8.483,x+s*v,8.108,z+.083,.073,pearl)
       planeRib(m,x+s*v,8.108,x+s*.043,7.928,z+.081,.098,stone)
     }
   }
   for(let x of [-3.043,3.043,-L*.486,L*.486]){
     for(let y=.953;y<H-.762;y+=.62)panel(m,x,y,.169,.292,.534,ash,21)
   }
   for(let j=0;j<9;j++){
     const x=step*(j-4),z=abs(j-4)<=1?.381:.216
     for(let y of [5.33,9.646]){
       m.flat(x,y,z-.027,1.578,.349,snow)
       panel(m,x,y-.081,z+.143,1.572,.083,pearl)
     }
   }
 }
 function closeSchool(m,e){
   const step=e.L/17
   for(let j=0;j<17;j++){
     const x=step*(j-8)
     if(abs(x)<2.488)continue
     for(let f of [0,1]){
       const y=1.063+3.075*f
       for(let s of [-1,1]){
         raised(m,x+s*.61,y+1.626,.13,.169,.175,.091,white,21)
         planeRib(m,x,y+1.692,x+s*.348,y+2.044,.18,.046,white)
       }
       raised(m,x,y-.148,.088,1.652,.079,.173,white)
     }
   }
   for(let s of [-1,1]){
     const x=s*2.569
     for(let k=0;k<4;k++)raised(m,x,.267+k*.733,.119,.342,.65,.115,slate,21)
     raised(m,x,3.293,.086,.461,.353,.15,white,21)
   }
   for(let j=0;j<17;j++){
     const x=step*(j-8)
     for(let y of [7.213,10.288]){
       m.flat(x,y,.147,1.561,.266,snow)
       panel(m,x,y-.061,.28,1.566,.076,white)
     }
   }
 }
 function drains(m,L){
   for(let s of [-1,1]){
     const x=s*(L*.5-.219)
     m.box(x,H*.5,.221,.115,H-.144,.128,0x625e5a)
     for(let j=1;j<5;j++)panel(m,x,j*H/5,.299,.156,.103,pearl)
     m.beam([x,.196,.221],[x,.078,.39],.107,iron)
   }
 }
 if(bank){
   pitched(edges[3],8.538,1.474,roof,1.286)
   pitched(edges[17],6.689,1.778,roof,2.107)
   pitched(edges[14],7.896,1.706,roof,2.486)
 }else if(school){
   pitched(edges[0],8.38,1.488,0x9e4735,1.615)
   pitched(edges[1],7.935,1.172,0xa54a39,1.668)
   pitched(edges[7],7.746,1.171,0xa54a39,1.664)
 }else if(college){
   pitched(edges[2],6.666,1.515,brick,1.454)
   pitched(edges[6],8.863,1.419,brick,1.764)
 }else if(annex)pitched(edges[8],11.343,2.257,brick)
 for(const e of edges){
   job(e,m=>{
     const r=rng((osm+e.i*73)%1034179)
     shell(m,e)
     if(bank)bankWing(m,e,r)
     else if(school)schoolWing(m,e,r)
     else if(college||annex)music(m,e,r)
     else if(garden)littleSchool(m,e,r)
     else if(vet)clinic(m,e)
     else if(gym)hall(m,e)
     else offices(m,e,r)
   })
   if(bank&&e.i===3)job(e,closeBank,true)
   if(school&&e===door)job(e,m=>closeSchool(m,e),true)
   if(e.L>9.47&&(bank||school||mos||annex||house))job(e,drains,true)
   if(e===door){
     job(e,m=>{
       m.y=threshold-ground
       m.shadow(0,.04,.406,3.698,2.352)
       m.box(-1.122,1.392,.177,.167,.381,.139,iron)
       panel(m,-1.122,1.466,.262,.111,.051,0xe8a451,-1)
       for(let i=0;i<4;i++)panel(m,-1.122,1.29+.031*i,.255,.093,.017,ash)
     },true)
   }
 }
 return true
}
