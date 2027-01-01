'use strict'
// Moskovsky and the edges of Nizhny Pond. Coordinates belong to district.js.
// Distinguish adjoining OSM outlines even when they share an identical wall.
const pondSites={
 88234174:'office',149093747:'quay64',149093748:'quay68',149093746:'quay74',442975960:'youth',
 103842729:'fuel',103842713:'wash',1556831353:'tyres',1556595436:'diner',
 1531738350:'food',105730136:'crescent',105730142:'end',105730134:'wedding',
 105730147:'long',90443440:'shops',105154976:'court17',105154971:'court19'
}
// The cross street behind the clinic. Order: address, parapet, render,
// plinth, access side, number of entrances, balcony lining.
const clinicRows={
 95935561:['uni11',13.74,0xe2dac3,0x897869,1,6,0xcad3cf],
 1460799057:['uni1a',13.74,0xe2dac3,0x897869,2,1,0xcad3cf],
 105154982:['nursery',8.38,0xf2bc63,0xac573d],
 207442135:['sauna',3.96,0xbe5540,0x913f31],
 90441078:['sev6',13.62,0xdedbc8,0x7d8174,0,4,0xb7c9c7],
 90441085:['sev15',13.74,0x91aa87,0x724b43,3,6,0x97aaa2],
 90441088:['sev16',13.69,0xd9c7af,0x897362,1,4,0xd3c2a8],
 90441109:['sev27',13.71,0xe2dcca,0x756e65,0,4,0xa6b8bf]
}
function pond(ctx,osm,k,n,p,t){
 const row=clinicRows[osm],site=pondSites[osm]||row?.[0]
 if(!site)return false
 const office=site==='office',tower=site.startsWith('quay'),youth=site==='youth',station=site==='fuel',wash=site==='wash',
  garage=site==='tyres',diner=site==='diner',store=site==='food',wedding=site==='wedding',
  long=site==='long',end=site==='end',bend=site==='crescent',court=site.startsWith('court'),shops=site==='shops'
 const edges=[]
 ctx.corners(p,(x,z,u,v,L,a)=>{
   ctx.lineWall(x,z,u,v,.063,n*(n===1?3.62:2.68)+.34)
   edges.push({x:(x+u)/2,z:(z+v)/2,L,a:a+PI,i:edges.length})
 },true)
 const door=edges.reduce((a,b)=>a.L>=b.L?a:b),threshold=relief.grade(door.x,door.z)
 const base=office?facadeDatum(p,threshold,.68):threshold
 // The widest edge can face the service yard. Register the customer
 // entrance as well when the two are on different streets.
 for(const e of new Set([door,diner?edges[1]:youth?edges[22]:door]))
   ctx.spot(e.x+.47*sin(e.a),e.z+.47*cos(e.a),'locked',undefined,e.a)
 // The river wing and the recessed court are separate staircases.
 // Numbered entrances are projected from the OSM nodes on each edge.
 const porches=site==='quay68'?{0:[.69,'70'],3:[-1.08,'68'],5:[-2.37,'66']}:
   site==='quay64'?{0:[1.05,'64'],3:[-.33,'62'],5:[-1.93,'64']}:
   site==='quay74'?{3:[.52,'74']}:null
 if(site==='quay68'||site==='sev15'){
   const e=edges[3],u=porches?porches[3][0]:courtAxes(osm,3).find(s=>s[2]==='21')[1]
   ctx.spot(e.x+u*cos(e.a)+.47*sin(e.a),e.z-u*sin(e.a)+.47*cos(e.a),'locked',undefined,e.a)
 }
 const ash=0x9b9791,stone=0xc9c5bc,coal=0x343338,snow=0xe6e5e2,steel=0x596068,iron=0x424044,bronze=0xad8253,
  ivory=0xf6edda,sage=0xc6d4c7,white=0xf7f8f6,yellow=0xffc054,red=0xb53f39,green=0x3e7561
 const H=row?row[1]:office?14.384:tower?29.86:youth?5.916:station?4.749:wash?4.118:garage?6.607:diner?3.981:store?5.933:wedding?5.318:
   long||bend?23.393:end?29.685:11.869
 const paint=row?row[2]:office?0x9b9792:tower?site==='quay74'?0xdacfb7:0xb8ab99:youth?yellow:wedding?0xafcbd3:station?white:wash?0xad6957:
   garage?0xe1cfac:diner?0x384043:store?0x797875:shops?0xf9bd57:court?0xe9c9ad:0xe9e5db

 function job(e,fn,near=false,x=0){
   const u=cos(e.a)*x,v=-sin(e.a)*x
   ctx.job(e.x+u,e.z+v,m=>fn(m,e.L),near,e.a,base)
 }
 function light(e,x,h,d,r,c){
   const u=e.x+cos(e.a)*x+sin(e.a)*d,v=e.z-sin(e.a)*x+cos(e.a)*d
   ctx.light(u,h+base-relief.grade(u,v),v,r,c)
 }
 function floorAt(e,x,d=0){
   return relief.grade(e.x+cos(e.a)*x+sin(e.a)*d,e.z-sin(e.a)*x+cos(e.a)*d)-base
 }
 function panel(m,x,y,z,w,h,col,tex=0,u=1,v=1){
   m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,tex,u,v)
 }
 function trim(m,x,y,z,w,h,d,c,mat=0){
   m.box(x,y+h/2,z+d/2,w,h,d,c,mat)
 }
 function pane(m,x,y,z,w,h,r){
   const t=r()<.025?12:r()<.25?16:29+floor(r()*4)
   panel(m,x,y-.048,z-.014,w+.116,h+.137,0x444243)
   panel(m,x,y,z,w,h,t===12?0xfed196:tint(white,.85+r()*.217),t)
   if(y<8.5&&w>.8)dressedWindow(m,x,y,z+.009,w,h,stone,0)
   if(y<8.5){
     m.flat(x,y,z+.03,w+.1,.205,stone)
     panel(m,x,y-.045,z+.134,w+.125,.063,snow)
   }
 }
 function strip(m,x,y,z,w,h,c,bars=4,glass=17){
   panel(m,x,y-.081,z-.016,w+.169,h+.146,iron)
   panel(m,x,y,z,w,h,0xc0c6c8,glass,diner&&x>0?-1:Math.max(1,Math.floor(w/2.5)),1)
   for(let j=0;j<=bars;j++)panel(m,x+w*(j/bars-.5),y,z+.024,.049,h,c)
   for(let h1 of [0,h*.754,h-.056])panel(m,x,y+h1,z+.031,w,.064,c)
 }
 function entry(m,x,z,c,cap=true){
   trim(m,x,.052,z-.064,1.729,2.246,.145,c)
   panel(m,x,.168,z+.109,1.51,1.966,0xb6b8c2,diner?17.17:17.19)
   panel(m,x,.168,z+.12,.105,1.966,c)
   for(let s of [-1,1]){
     for(let y of [.569,1.765])panel(m,x+s*.407,y,z+.136,.741,.064,c)
     m.box(x+s*.128,1.102,z+.203,.037,.459,.067,bronze)
   }
   trim(m,x,.016,z,1.936,.093,.379,ash,21)
   if(cap){
     trim(m,x,2.373,z,2.246,.138,.723,c)
     m.flat(x,2.518,z+.39,2.306,.776,snow,3)
     for(let s of [-1,1])m.beam([x+s*.961,2.373,z+.629],[x+s*.961,2.028,z+.048],.043,steel)
   }
 }
 function arch(m,x,y,z,r,d,col,segs=12){
   const pt=(i,r,z)=>[x+r*cos(PI*i/segs),y+r*sin(PI*i/segs),z]
   for(let i=0;i<segs;i++){
     m.quad(pt(i,r,z),pt(i+1,r,z),pt(i+1,r+d,z),pt(i,r+d,z),col)
     m.quad(pt(i,r+d,z),pt(i+1,r+d,z),pt(i+1,r+d,z-.346),pt(i,r+d,z-.346),ash)
     m.quad(pt(i,r,z),pt(i+1,r,z),pt(i+1,r,z-.346),pt(i,r,z-.346),tint(col,.57))
   }
 }
 // The main roof is flat and level. The foundation reaches below the lowest
 // sampled point of the slope. A separate sill at each edge follows its base.
 const top=t.length?t:[...p.slice(0,6),...p.slice(4,8),p[0],p[1]]
 const center=edges.reduce(([x,z],e)=>[x+e.x/edges.length,z+e.z/edges.length],[0,0])
 ctx.job(...center,m=>{
   m.at()
   for(let i=0;i<top.length;i+=6)m.tri([top[i],H,top[i+1]],[top[i+2],H,top[i+3]],[top[i+4],H,top[i+5]],snow,3)
 },false,0,base)
 function shell(m,e){
   const {x,z,a,L,i}=e
   let ymin=0
   for(let j=0;j<=8;j++){
     const u=L*(j/8-.5)
     ymin=min(ymin,relief.grade(x+u*cos(a),z-u*sin(a))-base)
   }
   const y=ymin-.273,courtHouse=court||shops
   const c=tower&&[1,7,9].includes(i)?tint(paint,.925):paint
   const t=row?site.startsWith('uni')?7:0:wash?7:tower||diner||long||bend||end?11:youth||wedding?0:6
   panel(m,0,y,0,L+.006,H-y,c,t,L/(t===7?2.54:6.126),H/(t===7?2.156:5.927))
   if(site==='sev15'||site==='sev27'){
     const belt=site==='sev15'?5.489:2.923
     panel(m,0,y,.011,L,belt-y,c,21,L/6.126,belt/5.927)
     panel(m,0,belt-.052,.034,L,.091,row[3])
   }
   panel(m,0,y,.017,L,.572-y,row?row[3]:courtHouse?0x74706b:0x736d67,21,L/2,.654-y/2)
   trim(m,0,H-.15,-.045,L+.093,.191,courtHouse?.329:.218,steel)
   m.flat(0,H+.051,.081,L+.152,.452,snow,3)
   if(L<2.1)return
   if(door===e&&!tower&&!court&&(!row||site==='nursery')){
     m.y=threshold-base
     if(office)m.y+=max(0,sillGrade(m,0,.183,1.51,base)-.074)
     entry(m,0,.074,station||store||diner?steel:long||wedding?white:0x4c4947,!diner&&!store&&!station)
     m.y=0
   }
 }
 // Shallow steps follow the road slope while the canopy keeps a level lintel.
 function vestibule(m,e,x,c,gable=false){
   const h=floorAt(e,x,.237),H=2.22
   trim(m,x,h-.126,.023,1.563,.205,.384,ash,21)
   trim(m,x,h+.078,.03,1.27,H-h,.123,iron)
   panel(m,x,h+.12,.166,1.129,H-h-.114,c,23)
   panel(m,x,h+.183,.181,.892,.437,tint(c,.78))
   panel(m,x,1.642,.189,.853,.367,tint(c,.65),gable?23:17)
   trim(m,x+.395,1.018,.179,.046,.314,.077,bronze)
   trim(m,x+.767,1.206,.051,.157,.306,.075,steel)
   panel(m,x+.766,1.417,.141,.098,.029,0xe9816d,-1)
   if(gable){
     for(let s of [-1,1]){
       m.beam([x,2.788,.859],[x+s*.962,2.406,.859],.082,iron)
       m.quad([x,2.818,.007],[x,2.818,.88],[x+s*.978,2.443,.88],[x+s*.978,2.443,.007],snow,3)
       m.beam([x+s*.816,2.355,.825],[x+s*.816,2.021,.096],.039,coal)
     }
   }else{
     trim(m,x,2.354,.011,1.979,.143,.842,stone,21)
     m.flat(x,2.508,.437,1.993,.865,snow,3)
     panel(m,x,2.233,.166,.338,.064,0xffcb86,-1)
   }
 }
 function saunaWall(m,e){
   const {i,L}=e
   const c=0x516f91
   trim(m,0,H-.321,.011,L,.272,.107,c,10)
   if(e===door)vestibule(m,e,0,0x684338)
   if(i!==3)return
   for(let s of [-1,1]){
     vestibule(m,e,s*1.867,0x725244,true)
     trim(m,s*2.466,H-.699,.035,1.129,.691,.118,c,10)
     for(let k=-6;k<=6;k++)panel(m,s*2.466+k*.083,H-.68,.174,.017,.644,steel)
   }
   trim(m,-1.867,2.826,.058,1.53,.731,.148,0xb83424)
   m.label(-1.867,3.184,.221,1.447,.568,'САУНА','#fff7db','#ae251c',0,'glass')
   pane(m,-.601,.889,.066,.542,1.214,rng(osm))
   trim(m,2.765,.343,.023,.096,2.647,.11,steel)
   trim(m,.06,3.419,.013,4.52,.063,.078,iron)
 }
 function nurseryWall(m,e,r){
   const {i,L}=e
   panel(m,0,.524,.029,L,.472,0xb65a41)
   if(i===3||i===4){
    for(let s of [-1,1])foundationShrubs(m,s*L*.344,0,.519,2,.77,i===3?3.11:2.141)
   }
   for(let y of [2.876,5.496,8.094]){
     panel(m,0,y,.033,L,.176,0xefd18a)
     const count=L>6?3:2
     for(let k=0;k<count;k++){
       if(e===door&&k===1&&y<3)continue
       const x=L*((k+.5)/count-.5),w=L/count*.658
       panel(m,x,y-1.865,.027,w+.247,1.775,ivory)
       pane(m,x,y-1.769,.067,w,1.57,r)
       panel(m,x,y-1.755,.09,.052,1.533,white)
       panel(m,x,y-.607,.091,w,.056,white)
     }
   }
   if([1,5,7].includes(i))for(let k=0;k<8;k++){
     const x=L*((k+.5)/8-.5)
     panel(m,x,.748,.064,.115,.118,k%2?ivory:0xdd9952)
   }
 }
 // The clinic annex shares one complete edge with the long residential
 // wing. Its lower storey must not have a second set of doors or windows.
 function rowHouse(m,e,r){
   const {L,i}=e
   const [,,,plinth,side,count,lining]=row
   const clinic=site==='uni11',corner=site==='uni1a',access=i===side
   if((clinic&&(i===0||i===5))||(corner&&i===3))return
   if(site==='sauna')return saunaWall(m,e)
   if(site==='nursery')return nurseryWall(m,e,r)
   const endWall=!access&&i!==(side+2)%4
   const overClinic=clinic&&i===3
   const brick=clinic||corner
   if(brick&&(access||corner&&i===1)){
     // The clinic courtyard has apricot render above a dark red base.
     panel(m,0,.574,.021,L,H-.722,0xd3a997,21,L/5,H/6)
     panel(m,0,.574,.028,L,2.338,0xa86653,21,L/5,.647)
   }
   if(clinic&&access){
     // The white tiled band continues behind the tree line.
     panel(m,0,2.964,.031,L,H-3.148,0xe2ddd1,11,L/4.46,H/4.02)
     for(let j=1;j<5;j++)panel(m,0,2.848+j*2.554,.045,L,.062,0xa69b91)
   }
   const width=L/count,axes=access?courtAxes(osm,i):[]
   if(!brick){
     const xCount=endWall?2:count*3
     for(let j=1;j<xCount;j++)panel(m,L*(j/xCount-.5),.568,.023,.034,H-.75,tint(paint,.749))
     for(let j=1;j<=5;j++)panel(m,0,.287+2.615*j,.025,L,.039,tint(paint,.772))
   }
   trim(m,0,H-.436,.01,L,.193,.116,tint(paint,1.056))
   if(endWall){
     if(!brick||i===4){
       panel(m,L*.304,.578,.038,L*.233,H-.985,tint(plinth,1.297))
       for(let j=0;j<5;j++)pane(m,-L*.127,1.039+j*2.583,.057,1.348,1.416,r)
     }
     return
   }
   if(!overClinic&&e===door){
     if(!access)vestibule(m,e,0,plinth)
     else{
       // The original locked interaction lies between two staircases.
       // Give that exact spot a low louvred utility door.
       const y=floorAt(e,0,.12)
       trim(m,0,y-.139,.023,1.336,2.074-y,.128,iron)
       panel(m,0,y,.164,1.136,1.846-y,steel,23)
       for(let j=0;j<7;j++)panel(m,0,1.301+j*.052,.179,.732,.028,coal)
       trim(m,.444,.887,.171,.039,.259,.07,bronze)
       trim(m,0,1.953,.027,1.579,.089,.291,snow)
     }
   }
   for(let j=0;j<count;j++){
     const x=axes[j]?.[1]??width*(j+.5-count/2)
     if(access){
       if(site==='sev15'){
         // Red steel doors below three panes and a dark, shallow hood.
         const h=floorAt(e,x,.639)
         for(let t=0;t<3;t++)trim(m,x,h-.056+t*.093,.024,1.794,.108,1.016-.187*t,ash,21)
         trim(m,x,h+.236,.024,1.643,2.095-h,.103,iron)
         panel(m,x,h+.245,.141,1.557,1.564-h,0x874239,23)
         for(let s=-1;s<=1;s++)panel(m,x+s*.533,1.86,.141,s?.371:.632,.399,0xbcc1c6,17)
         trim(m,x+.395,1.027,.149,.046,.314,.062,bronze)
         trim(m,x,2.479,.015,2.096,.098,.758,iron)
         m.flat(x,2.581,.398,2.097,.761,snow,3)
         trim(m,x+.914,1.051,.032,.136,.273,.086,steel)
         for(let f=0;f<6;f++)panel(m,x-.671+(f%3)*.214,1.184+.235*(f>>1),.146,.163,.189,f===2?0xdc763c:ivory)
         if(axes[j]?.[2]==='21'){
           m.beam([x-.855,h+.817,.926],[x-.855,h+1.031,.109],.04,green)
           for(let z of [.122,.907])trim(m,x-.855,h+.095,z,.04,z<.5?.924:.723,.04,green)
         }
       }else vestibule(m,e,x,brick?0x80372f:j%2?0x4c5752:0x69524b)
       if(corner){
         m.address(0,x-1.071,2.185,.071,.31,.234,'1А')
         const h=floorAt(e,x,.671)
         for(let j=0;j<3;j++)trim(m,x,h-.074+.059*j,.019,1.719,.071,1.05-.254*j,stone,21)
         m.beam([x-.855,h+.865,.961],[x-.855,h+1.052,.128],.039,iron)
         for(let z of [.124,.941])trim(m,x-.855,h+.072,z,.042,z<.5?.965:.791,.042,iron)
       }
       courtNumber(m,x-1.071,2.185,.071,axes[j]?.[2])
       const post=j%2?plinth:tint(plinth,1.194)
       panel(m,x,2.529,.041,1.466,H-3.119,tint(paint,.879))
       for(let s of [-1,1])trim(m,x+.738*s,2.512,.017,.114,H-2.95,.126,post)
       trim(m,x+.814,H-.069,-2.681,1.427,.742,.873,plinth,21)
       trim(m,x+.814,H+.673,-2.74,1.516,.093,.989,iron)
       m.flat(x+.814,H+.774,-2.245,1.538,1.028,snow,3)
       for(let k=0;k<4;k++){
         const h=2.939+k*2.54
         pane(m,x,h,.083,.941,1.486,r)
         panel(m,x,h+.889,.099,.939,.055,ivory)
       }
     }
     const bays=access?2:3
     for(let b=0;b<bays;b++){
       // Unequal end bays follow the actual party walls. Keep panes
       // clear of the stair piers and of the downpipe on the end wall.
       const space=access?(b?(axes[j+1]?(axes[j+1][1]-x)*.5:L*.5-x):(axes[j-1]?(x-axes[j-1][1])*.5:L*.5+x)):0
       if(access&&space<2.71)continue
       const u=access?x+(b?1:-1)*(.5*space+.553):x+width*(b-1)*.33
       const stack=!access&&(b===(j%2?0:2)||site==='sev27'&&b===1)
       const w=stack?min(2.789,width*.315):access?min(1.869,width*.224,space-1.61):min(1.869,width*.211)
       for(let f=overClinic?1:0;f<5;f++){
         if(f===0&&abs(u)<1.821&&door===e)continue
         const h=.997+f*2.551
         if(!stack||!f){
           pane(m,u,h,.073,w,1.436,r)
           if(f<=2)panel(m,u+w*.139,h,.096,.043,1.418,ivory)
           if(f===0&&abs(u)>2&&j%3===0){
             for(let g=-4;g<=4;g++)panel(m,u+g*w*.113,h,.159,.024,1.44,iron)
             for(let dy of [.287,1.144])panel(m,u,h+dy,.161,w,.027,iron)
           }
           continue
         }
         const glazed=brick||r()<.682,d=.763
         const c=r()<.472?lining:r()<.46?ivory:0x898c87
         panel(m,u,h-.491,.06,w,2.162,coal)
         trim(m,u,h-.504,.061,w+.101,.127,d,stone)
         // Glazed return and concrete upstand share the same side planes.
         for(let s of [-1,1]){
           const a=u+s*w*.5,Y=h-.383,V=glazed?h+1.91:h+.511
           m.quad([a,Y,.063],[a,Y,d+.064],[a,V,d+.064],[a,V,.063],tint(c,.817))
         }
         panel(m,u,h-.386,d+.071,w,.891,c,10)
         if(!glazed)for(let k=-4;k<=4;k++)panel(m,u+k*w*.109,h-.352,d+.102,.036,.842,iron)
         panel(m,u,h+.496,d+.089,w+.051,.073,snow)
         if(glazed){
           panel(m,u,h+.575,d+.07,w,1.369,0xbfc6c9,17)
           for(let v=-2;v<=2;v++)panel(m,u+v*w*.246,h+.576,d+.085,.051,1.365,c)
           panel(m,u,h+1.636,d+.088,w,.061,c)
           if(f===4)trim(m,u,h+1.955,.031,w+.127,.138,.895,snow)
         }else pane(m,u,h+.019,.103,w*.717,1.426,r)
       }
     }
   }
 }
 function serviceSide(m,e){
   if(e.i!==row[4])return
   const span=e.L-.574,axes=courtAxes(osm,e.i)
   if(site==='uni1a'||site==='uni11'){
     const x=site==='uni1a'?-4.934:e.L*.5-.787
     trim(m,x,2.045,.033,.789,.477,.317,stone)
     panel(m,x-.091,2.088,.359,.451,.389,steel)
     for(let j=0;j<7;j++)panel(m,x-.091,2.106+j*.054,.37,.449,.014,coal)
     trim(m,x+.441,1.795,.037,.039,.505,.042,ivory)
   }
   trim(m,0,2.585,.091,span,.067,.067,0xbf9950)
   for(let k=0;k<row[5];k++){
     const doorX=axes[k]?.[1]??e.L*((k+.5)/row[5]-.5)
     const x=doorX+1.123,h=floorAt(e,x)
     trim(m,doorX-1.071,1.214,.018,.528,.754,.053,steel)
     panel(m,doorX-1.071,1.271,.084,.446,.641,0x897562)
     for(let q=0;q<3;q++){
       const u=doorX-1.16+.174*(q%2),v=1.311+.251*(q>>1)
       panel(m,u,v,.096,.142,.197,q===1?0xe2c37b:ivory)
       for(let line=0;line<4;line++)panel(m,u,v+.058+line*.03,.111,.095,.011,steel)
     }
     trim(m,x,1.848,.091,.069,.797,.066,0xb29b60)
     trim(m,x,1.231,.021,.321,.632,.149,0x848078,23)
     for(let j=0;j<4;j++)panel(m,x,1.56+j*.051,.183,.263,.019,coal)
     if(h<.265){
       panel(m,x,.279,.049,1.052,.239,steel)
       for(let j=-4;j<=4;j++)panel(m,x+j*.107,.281,.066,.045,.237,iron)
     }
   }
 }
 function towerWall(m,e,r){
   const {i,L}=e
   const porch=porches[i],hidden=i>=7,blank=i===1||i===7
   const wing=i===3||i===5||i===0
   const count=blank?0:wing||L>8?4:3,d=L/(count||1)
   const courtyard=site==='quay74'&&(i===5||i===6)
   const river=site==='quay64'&&(i===5||i===6||i===8)
   if(courtyard||river){
     panel(m,0,.436,.019,L,H-.652,courtyard?0x9d8c84:0xb8aa98,11,L/4.55,H/4.6)
     for(let j=1;j<=3;j++)panel(m,0,H-.34-j*.175,.031,L,.052,0xe1dfd7)
   }
   if(!hidden)panel(m,0,.131,.039,L,1.08,0x875143,21,L/3,.55)
   for(let l=0;l<=12;l++)panel(m,0,.304+l*2.37,.029,L,.043,0x75716c)
   for(let j=1;j<count;j++)panel(m,-L*.5+j*d,1.205,.037,.056,H-1.45,0x74716e)
   for(let x=-L*.5+.197;x<L*.5;x+=.429){
     panel(m,x,H-1.144,.045,.086,.78,ash)
     panel(m,x,H-.84,.061,.123,.212,steel)
   }
   // The long galleries turn the corner towards the embankment.
   // Their painted parapets are shared by pairs of adjacent windows.
   const start=i===3||i===5?0:i===0?2:i===4||i===6||i===9?0:-1
   const span=wing?2:1,balconyX=d*(start+(span-count)/2),w=d*span-.11
   if(start>=0)for(let s of [-1,1])trim(m,balconyX+s*w*.49,2.64,.015,.083,H-3.432,.437,paint)
   for(let b=0;b<count;b++){
     const x=d*(b+.5-count/2)
     for(let l=hidden?2:0;l<12;l++){
       if(!l&&(porch&&abs(x-porch[0])<1.88||e===door&&abs(x)<1.718))continue
       const y=.321+2.37*l
       if(l&&start>=0&&b>=start&&b<start+span){
         if(b!==start)continue
         const X=balconyX,open=r()<.43
         panel(m,X,y,.069,w,2.239,0x5d5652)
         panel(m,X,y+.644,open?.087:.436,open?w*.811:w-.107,1.564,open?0x928879:r()<.4?0xbbcad0:white,r()<.581?16:30,span)
         const color=r()<.421?0x928573:concreteTint(l)
         panel(m,X,y,.462,w-.044,.767,courtyard&&l%3!==0?0xd4d3cc:color,6)
         if(courtyard||river){
           panel(m,X,y+.748,.49,w-.022,.049,0xebe7dc)
           panel(m,X,y+.103,.491,w-.018,.056,0x858483)
           if(!open)panel(m,X,y+1.837,.487,w-.114,.059,ivory)
         }
         panel(m,X,y+.766,.481,w,.075,stone)
         m.flat(X,y,.228,w,.472,iron)
         const bars=open?2:span*3
         for(let j=1;j<bars;j++)panel(m,X+w*(j/bars-.5),y+.832,.469,.047,1.36,open?steel:ivory)
       }else pane(m,x,y+.381,.061,b===1?.927:d*.532,1.261,r)
     }
   }
   // Retain the centre lock in the recessed bay as a service door.
   if(e===door){
     if(porch)vestibule(m,e,0,steel)
     else entry(m,0,.074,steel)
   }
   if(!porch)return
   const [x,num]=porch,h=floorAt(e,x,.154),rust=0x75392d
   trim(m,x,h-.18,.032,1.96,2.48,.093,0x603a31)
   panel(m,x,h+.176,.137,1.48,2.025,0x622b21,23)
   panel(m,x+.337,h+.176,.151,.027,2.02,coal)
   trim(m,x+.251,h+1.073,.143,.044,.268,.083,bronze)
   trim(m,x+.813,h+1.134,.14,.196,.408,.067,iron)
   panel(m,x+.813,h+1.463,.221,.106,.022,0xd78e55,-1)
   trim(m,x,h+2.519,.024,2.222,.116,.917,rust)
   m.flat(x,h+2.641,.494,2.274,.958,snow,3)
   for(let j=0;j<3;j++)stoneStep(m,x,h+.203-j*.065,.308+j*.212,1.817,.233,rust)
   courtNumber(m,x-.572,h+1.837,.184,num)
 }
 function concreteTint(i){return i%3===0?0xcbb9a5:0xb5b0aa}
 function centre(m,e){
   const {i,L}=e
   if(L<3)return
   const principal=i===22,front=[18,20,22,24,26].includes(i)
   const count=Math.floor(L/1.65),d=L/count
   for(let j=0;j<count;j++){
     const x=(j+.5-count/2)*d
     if(e===door&&abs(x)<1.699||principal&&abs(x)<4.96)continue
     if(!front&&i>3&&i<17){
       trim(m,x-d*.499,.237,.039,.127,5.481,.166,white)
       continue
     }
     if(j%4!==0){
       panel(m,x,.591,.05,d*.732,4.933,0xbeb99e,16,1,2)
       panel(m,x,2.936,.073,d,.182,ivory)
     }
     trim(m,x-d*.499,.237,.039,.127,5.481,.166,white)
   }
   trim(m,0,5.604,.01,L,.244,.326,ivory)
   if(principal){
     trim(m,0,.029,.038,9.97,5.577,.194,white)
     strip(m,0,.339,.258,5.583,3.641,steel,8)
     entry(m,0,.279,steel,false)
     for(let s of [-1,1])trim(m,s*3.118,.017,.041,.478,4.814,.705,ivory)
     trim(m,0,4.053,.052,6.667,.205,.737,white)
     m.label(0,5.012,.299,7.284,.626,'ЦЕНТР МОЛОДЁЖИ','#44372b','#f4be49',0,'glass')
   }else if(front)for(let s of [-1,1]){
     const x=s*L*.313
     trim(m,x,1.392,.228,1.827,2.623,.093,white)
     panel(m,x,1.49,.348,1.61,2.413,s===1?0x8e6e59:0x7b989f,14)
   }
 }
 function roadside(m,e){
   const {i,L}=e
   if(station){
     // Store, petrol pumps and canopy are contained in the old collision hull.
     // Existing open pavement under the lip stays clear of new obstacles.
     const front=i===7||i===9
     if(front||i===8){
       panel(m,0,.053,.032,L,3.737,0x354548)
       const count=front?4:2,d=L/count
       for(let j=0;j<count;j++){
         const x=d*(j+.5-count/2)
         const sill=max(.337,floorAt(e,x-d*.4,.085)+.128,floorAt(e,x+d*.4,.085)+.128)
         if(abs(x)>1.912||door!==e)strip(m,x,sill,.085,d*.791,3.31-sill,steel)
         if(front){
           const h=floorAt(e,x,.259)
           trim(m,x-d*.483,-.671,.099,.211,4.416,.236,green)
           trim(m,x,3.581,.017,d+.047,.158,.979,0x456053)
           trim(m,x,h-.178,.066,1.451,.281,.391,ash,21)
           trim(m,x,h+.078,.092,.929,1.57,.271,0xd3cd83)
           panel(m,x,h+.921,.378,.855,.654,green)
           panel(m,x,h+1.232,.395,.491,.24,iron)
           for(let k of [-1,0,1])panel(m,x+k*.167,h+1.037,.408,.078,.089,k?yellow:red)
           for(let s of [-1,1]){
             let last
             for(const [a,b] of [[.451,1.513],[.702,1.447],[.81,.558],[.686,.32],[.538,.492],[.501,1.064]]){
               const here=[x+s*a,h+b,.271]
               if(last)m.beam(last,here,.057,coal)
               last=here
             }
             trim(m,x+s*.536,h+.957,.259,.091,.336,.11,s>0?green:yellow)
           }
           panel(m,x,3.519,.739,.737,.065,0xffddb5,-1)
           m.glow(x,3.489,.775,.717,0xefaf73)
         }
       }
     }
     if(i===8){
       for(let s of [-1,1])trim(m,s*2.559,-.683,.086,.284,4.44,.368,green)
       m.label(0,4.031,1.026,3.871,.476,'АЗС   •   24','#fff5da','#1a6951',0,'glass')
     }
     const d=front||i===8?.991:.279
     trim(m,0,3.691,.021,L,.746,d,green)
     panel(m,0,3.765,d+.043,L,.106,yellow)
     trim(m,0,4.39,.025,L,.121,d+.032,snow)
     return
   }
   if(garage){
     // No. 83A climbs the slope. The workshop opens below a glazed
     // showroom while the rear elevation meets the raised square.
     const street=i>=1&&i<=6,face=i===2
     if(street){
       const colour=i%2?0xa82e26:0x478336
       panel(m,0,-.415,.028,L,3.664,colour,11,L/1.76,1.58)
       if(face||i===3||i===6){
         const y=floorAt(e,0,.088)-.127
         const w=min(3.54,L-.431)
         trim(m,0,y,.031,w,2.748-y,.089,0x293533)
         panel(m,0,y+.056,.128,w-.184,2.519-y,0x3e4c49,10)
         for(let j=1;j<=6;j++)panel(m,0,y+j*.362,.145,w-.162,.023,steel)
         for(let t of [-1,1])trim(m,t*(w/2+.065),y,.045,.154,2.915-y,.211,red)
         trim(m,0,2.867,.018,w+.402,.115,.761,green)
         m.flat(0,2.989,.392,w+.412,.769,snow,3)
       }
     }
     if(L>1.101){
       const n=Math.max(1,Math.round(L/3.91)),d=L/n
       for(let j=0;j<n;j++){
         const x=d*(j+.5-n/2)
         strip(m,x,3.774,.053,d-(street?.139:.589),2.293,ivory,Math.ceil(d/.92),27)
         if(!street)trim(m,x-d*.48,3.167,.013,.205,3.192,.174,ivory)
       }
     }
     if(face){
       trim(m,0,3.219,.018,L,.568,.161,0x88af38)
       m.label(0,3.507,.208,5.534,.5,'ШИНДОРАДО','#c6221b','#a1bd43',0,'glass')
       panel(m,0,3.266,.193,L,.044,ivory)
       panel(m,0,3.708,.193,L,.044,ivory)
     }
     trim(m,0,H-.35,.012,L,.134,.358,steel)
     if(!street&&L>8)for(let k=0;k<2;k++){
       trim(m,L*.4,1.372+k*.698,.041,.684,.506,.258,stone)
       panel(m,L*.4,1.468+k*.698,.311,.433,.317,steel,23)
     }
     return
   }
   if(wash){
     if(L<3.12)return
     const count=Math.max(1,Math.floor(L/3.859)),d=L/count
     for(let j=0;j<count;j++){
       const x=d*(j+.5-count/2)
       if(e===door&&abs(x)<2)continue
       const h=2.923,y=floorAt(e,x,.087)-.231
       trim(m,x,y,.021,d*.823,h-y,.124,steel,10)
       for(let v=y+.251;v<h;v+=.361)panel(m,x,v,.161,d*.821,.041,iron)
       strip(m,x,h-.961,.175,d*.641,.666,ash,3)
     }
     trim(m,0,H-.812,.014,L,.252,.32,red)
     if(e===door)m.label(0,H-.4,.153,4.434,.426,'БЛЕСК-АВТО','#c3b9a2','#64302c',0,'glass')
     return
   }
   if(diner){
     const count=L>10?7:1,d=L/count
     for(let j=0;j<count;j++){
       const x=(j+.5-count/2)*d
       const h=Math.min(.128,floorAt(e,x,.132))
       if(abs(x)<1.827&&count>1){
         if(e!==door){
           entry(m,x,.097,steel,false)
           trim(m,x,h-.189,.031,2.031,.235-h,.343,ash,21)
         }
       }else strip(m,x,h+.224,.077,d-.331,2.357-h,steel,4,17.17)
       trim(m,x-d*.472,.013,.043,.341,3.66,.214,0x35404a)
       for(let offset of [-.143,.143])trim(m,x-d*.472+offset,3.177,.122,.163,.526,.386,iron)
     }
     trim(m,0,2.697,.036,L,.722,.211,0x455b52)
     if(i===1){
       const x=-6.813
       for(const dx of [-.077,.187]){
         m.beam([x+dx-.117,3.247,.271],[x+dx+.124,2.877,.271],.126,0xffa52f)
       }
       for(let j=0;j<10;j++){
         const pt=k=>[x-.271+.102*cos(k*PI/5),2.947+.102*sin(k*PI/5),.274]
         m.tri([x-.271,2.947,.274],pt(j),pt(j+1),0xe8533c)
       }
       m.label(-1.408,3.059,.282,4.716,.558,'ВКУСНО — И ТОЧКА','#f4f3ec','#364d46',0,'glass')
       for(let x of [-9,-3,2,7]){
         m.glow(x,2.587,.338,.604,0xf6be71)
         panel(m,x,2.637,.153,.536,.071,0xffd686,-1)
       }
     }
     return
   }
   if(L<3.3)return
   if(i===0||i===5||i===2||i===3){
     const count=Math.ceil(L/4.027),d=L/count
     for(let s=0;s<count;s++){
       const x=d*(s+.5-count/2)
       const sill=min(.238,floorAt(e,x,.093))+.122
       if(e!==door||abs(x)>1.967)strip(m,x,sill,.083,d*.829,3.223-sill,steel,5)
       trim(m,x-d/2,.132,.066,.302,4.921,.204,0xc6b79f)
     }
     trim(m,0,3.277,.035,L,.165,.899,0xd4c4ae)
     trim(m,0,3.468,.019,L,1.594,.17,0xb6a48c,10)
     if(i===2||i===3){
       m.label(0,4.344,.298,5.547,.934,i===2?'МОСКОВСКИЙ':'УНИВЕРСАМ','#ffdbb0','#833734',0,'glass')
     }else{
       // Paired round emblems above the rebuilt storefronts.
       const x=i===5?L*.422:-L*.412
       trim(m,x,.072,.036,2.928,6.712,.49,0xc3b69e)
       trim(m,x+1.184,.095,.479,.178,6.669,.117,ivory)
       arch(m,x-.062,5.127,.918,.934,.067,red,14)
       for(let j=0;j<14;j++){
         const pt=k=>[x-.062+.96*cos(k*PI/14),5.127-.96*sin(k*PI/14),.901]
         m.beam(pt(j),pt(j+1),.072,red)
       }
       for(let s of [-1,1]){
         m.beam([x-.062,4.658,.827],[x-.062+s*.548,5.662,.827],.158,red)
         m.beam([x-.062+s*.548,5.662,.827],[x-.062+s*.563,4.638,.827],.158,red)
       }
       // Five-point star in the crest above the M.
       const rim=j=>[x-.062+sin(j*PI/5)*(j%2?.103:.24),5.759+cos(j*PI/5)*(j%2?.103:.24),.846]
       for(let j=0;j<10;j++)m.tri([x-.062,5.759,.846],rim(j),rim(j+1),red)
       m.glow(x-.062,5.068,1.032,2.534,0xc58237)
     }
   }else if(L>5)for(let y of [2.41,4.024])strip(m,0,y,.049,L*.763,.736,steel,Math.ceil(L/1.527))
 }
 function apartment(m,e,r){
   const {i,L}=e
   // The upper dwellings run behind the independent low plinth of the
   // registry office and the supermarket. Keep the two roof lines apart.
   const count=Math.max(2,Math.round(L/1.927)),d=L/count
   // Entrances 85–93 are behind the supermarket in the bent block.
   const stairs=long?courtAxes(osm,i).map(([,u,id])=>[u,id]):bend&&({2:[[4.13,'85'],[-4.18,'87']],3:[[.02,'89']],4:[[5.73,'91'],[-5.63,'93']]})[i]
   const floors=end?12:9,step=end?2.387:2.442
   const front=long&&i===5||bend&&(i===6||i===0||i===9||i===8)
   if(long&&i===5||bend&&i===6){
     // White tiled piers separate the recessed loggias. The stairwell
     // ribbon comes forward slightly at the top of each section.
     const finish=long?0xd4c7bd:0xe1dfd8
     panel(m,0,.444,.022,L,H-.531,finish,11,L/3.6,H/4.27)
     for(let j=0;j<count;j++){
       if(j%7!==2&&j%7!==6)continue
       const x=(j+.5-count/2)*d
       trim(m,x,.272,.038,.157,H-.362,.134,0xe6e1d8)
       for(let f=1;f<floors;f++)panel(m,x,f*step+.114,.18,.151,.034,0xb7aaa4)
     }
   }
   for(let j=0;j<count;j++){
     let x=(j+.5-count/2)*d,glazed=j%7>2&&j%7<6
     if(long&&stairs.some(([u])=>abs(u-x)<1.718))continue
     if(glazed)panel(m,x,.238,.041,d,H-.423,long||end?0xb7abb6:0xbfb8af,11,d/6,H/6)
     for(let l=0;l<floors;l++){
       if(!l&&(abs(x)<1.814&&door===e||stairs&&stairs.some(([u])=>abs(u-x)<1.756))||front&&l<2)continue
       const y=.819+step*l
       const sill=l?y:max(y,floorAt(e,x-d/2,.08)+.414,floorAt(e,x+d/2,.08)+.414)
       if(end&&i===4&&j>0&&j<3||glazed){
         const open=r()<.128
         panel(m,x,sill-.198,.072,d-.067,1.787+y-sill,open?0x544d46:0xc2c4cd,open?10:17)
         if(open)panel(m,x,sill+.019,.089,d*.589,1.151+y-sill,0x73706c,16)
         panel(m,x,sill-.18,.111,d,.079,white)
         if(!open&&(long&&i===5||bend&&i===6)){
           panel(m,x,sill-.088,.114,d-.057,.524,0xbcbbb7,11)
           for(let k=-1;k<=1;k++)panel(m,x+k*d*.245,sill+.412,.127,.046,1.161+y-sill,white)
           panel(m,x,sill+1.231,.136,d-.071,.05,white)
         }
       }else pane(m,x,sill,.078,j%3===0?1.291:.981,1.236+y-sill,r)
     }
   }
   for(let y=.275;y<H-.44;y+=step)panel(m,0,y,.093,L,.083,white)
   if(stairs)for(const [x,num] of stairs){
     if(long){
       // The three north and six east-facing stairwells are offset
       // from the apartment grid, with their own half-landing glazing.
       panel(m,x,2.516,.114,1.974,H-2.91,0x8e8d92,11)
       for(let s of [-1,1])trim(m,x+s*.941,2.508,.081,.098,H-2.89,.155,stone)
       for(let f=0;f<8;f++){
         const y=2.936+f*step
         panel(m,x,y-.048,.134,1.342,1.577,iron)
         panel(m,x,y,.152,1.225,1.445,0xb7bdca,17)
         panel(m,x,y,.174,.059,1.432,ivory)
         panel(m,x,y+.978,.179,1.238,.066,ivory)
         panel(m,x,y-.047,.195,1.395,.071,snow)
       }
     }
     vestibule(m,e,x,0x665045)
     courtNumber(m,x-.922,1.941,.068,num)
     trim(m,x-.925,1.091,.033,.417,.602,.075,steel)
     panel(m,x-.945,1.128,.128,.296,.459,ivory,14)
   }
   if(end&&e===door)courtNumber(m,-1.197,1.912,.073,'19')
   if(end&&i===4)m.box(0,H+.656,-1.543,1.192,1.315,1.841,ash)
 }
 function palace(m,e){
   const {L,i}=e
   if(i===3)return
   const front=i===7
   if(front){
     const y=5.537
     // Four fluted piers carry the projecting entrance canopy.
     for(let k=0;k<4;k++)trim(m,0,-.239+k*.109,.012,6.338,.119,1.899-.191*k,0xa36555,21)
     trim(m,0,.071,.016,6.351,.121,1.159,0xad6c58,21)
     trim(m,0,4.339,.023,6.381,.164,1.847,ivory)
     for(const side of [-1,1])trim(m,side*3.06,4.41,.03,.316,.732,1.831,ivory)
     trim(m,0,4.362,1.516,6.429,1.072,.364,ivory)
     for(const h of [4.507,5.325])trim(m,0,h,1.813,6.479,.064,.111,white)
     panel(m,0,4.733,1.894,6.286,.029,0x958372)
     strip(m,0,2.408,.105,1.791,1.446,ivory,3)
     for(let s of [-1,1])strip(m,s*1.781,.449,.074,.917,3.421,white,2)
     entry(m,0,.076,white,false)
     for(let x of [-3.046,-1.152,1.152,3.046]){
       trim(m,x,-.084,1.479,.386,y+.084,.371,white)
       trim(m,x,4.172,1.501,.443,1.382,.411,ivory)
       panel(m,x,.388,1.855,.047,3.682,steel)
       panel(m,x,4.8,1.934,.147,.48,bronze)
       for(let v of [.881,2.669])panel(m,x,v,1.854,.37,.025,0xbfb9a9)
       for(let h of [.027,4.147,y-.219])trim(m,x,h,1.446,.446,.238,.47,stone)
     }
     arch(m,0,y,1.902,1.432,.294,ivory,19)
     for(let j=1;j<12;j++)m.beam([0,y,1.934],[1.365*cos(j*PI/12),y+1.365*sin(j*PI/12),1.934],.042,bronze)
     // Paired gold rings flank the inscription on the cream fascia.
     for(let side of [-1,1])for(let u of [-.066,.066]){
       const x=2.087*side+u
       const pt=(i,r)=>[x+r*cos(i*PI/6),4.911+r*sin(i*PI/6),1.933+u*.026]
       for(let i=0;i<12;i++)m.quad(pt(i,.101),pt(i+1,.101),pt(i+1,.143),pt(i,.143),bronze)
     }
     m.label(0,4.916,1.938,3.426,.512,'ДВОРЕЦ БРАКОСОЧЕТАНИЙ','#936328','#ebdfc6',0,'glass')
     m.glow(0,4.306,1.898,.548,0xddb46f)
     return
   }
   if(i===5||i===1){
     const count=i===5?10:8,d=L/count
     for(let j=0;j<count;j++){
       const x=d*(j+.5-count/2),arched=i===5?j<5:j>=3
       const bottom=min(.018,floorAt(e,x-d*.5,.143)-.161)
       trim(m,x-d*.5,bottom,.024,.274,(arched?4.939:4.405)-bottom,.32,white)
       if(arched){
         strip(m,x,.513,.061,d*.54,3.132,white,2)
         trim(m,x,3.815,.015,d,.225,.264,white)
         arch(m,x,4.896,.396,d*.5-.132,.179,white,10)
       }else strip(m,x,.261,.084,d-.438,2.628,white)
     }
     const sx=(i===5?2.5:-2.5)*d
     trim(m,sx,3.061,.012,(count-5)*d,1.259,.233,i===5?0x456782:ash)
     if(i===5){
       for(let j=5;j<10;j++){
         const x=d*(j+.5-count/2)
         panel(m,x,.294,.063,d-.376,2.704,0xc9d2d3,27)
         panel(m,x,.284,.096,d-.404,.548,0x827e79)
         panel(m,x,2.374,.107,d-.426,.063,white)
         if(j===6||j===7){
           panel(m,x,.259,.142,.935,2.128,0x647477,17)
           panel(m,x,1.22,.156,.931,.048,white)
         }
       }
       trim(m,sx,4.254,.064,(count-5)*d,.094,.873,0x35577b)
       trim(m,sx,3.201,.847,(count-5)*d,1.123,.067,0x345579)
       for(const side of [-1,1])trim(m,sx+side*d*2.47,3.179,.063,.118,1.189,.863,0x3f6286)
     }
     if(i===5)m.label(sx,3.684,.928,7.22,.563,'БАНК САНКТ-ПЕТЕРБУРГ','#f0f1f0','#41698a',0,'glass')
   }
 }
 function street(m,e,r){
   const {i,L}=e
   const retail=shops&&i===1,count=Math.max(2,Math.floor(L/2.484)),d=L/count
   const pair=court&&e===door
   if(office||shops||court){
     panel(m,0,.041,.046,L,office?1.029:2.808,office?0x6a6865:court?0x995647:0x858280,office?21:6,L/4,.614)
     trim(m,0,H-.482,.041,L,.143,.342,court?ivory:steel)
   }
   if(office&&i===0){
     // The long south elevation sits above the planted bank.
     panel(m,0,.392,.052,L,H-.811,0xbfbeb6,11,L/5,H/4.7)
     for(let j=1;j<=4;j++)panel(m,0,.477+2.582*j,.076,L,.069,0x93938e)
     for(let j=0;j<count;j++){
       const x=d*(j+.5-count/2)
       if(j%3===0)trim(m,x-d*.46,.058,.069,.101,H-.561,.071,0x8c8a83)
     }
   }
   for(let j=0;j<count;j++){
     const x=d*(j+.5-count/2)
     // Two stairs per municipal record. Axes are inferred from the
     // seven bays. Keep the existing inspection point at the service hatch.
     const stair=pair&&(j===1||j===count-2)
     if(stair)vestibule(m,e,x,site==='court17'?0x394b45:0x544341)
     if(pair&&j===3){
       const y=floorAt(e,x)
       trim(m,x,y-.051,.016,1.235,1.752,.139,iron)
       panel(m,x,y+.094,.166,1.047,1.461,steel,23)
       trim(m,x+.326,y+.862,.181,.064,.175,.094,bronze)
     }
     if(office&&i===3&&j>1&&j<5){
       strip(m,x,7.489,.083,d*.857,5.331,ivory,2)
       panel(m,x,10.06,.124,d,.181,white)
     }
     if(retail){
       strip(m,x,.388,.092,d*.862,1.971,iron)
       panel(m,x,2.411,.143,d,.739,j%4?steel:0x60443c)
     }
     const step=office?2.582:2.643
     for(let l=0;l<(office?5:4);l++){
       if(!l&&(stair||retail||e===door&&abs(x)<1.618||office&&i===3&&abs(x)<1.615)||office&&i===3&&j>1&&j<5&&l>1)continue
       const y=(office?1.148:.69)+l*step
       const sill=l?y:max(y,floorAt(e,x-.53,.094)+.242,floorAt(e,x+.53,.094)+.242)
       if(shops&&i===2)panel(m,x,y-.518,.051,d*.62,step,0xc45d33,6)
       pane(m,x,stair?y-.482:sill,.094,stair?.812:court?.944:1.482,1.468+y-sill,r)
       if(office&&i===0&&l>0){
         panel(m,x,y+.978,.135,1.449,.061,0xd3d3cc)
         panel(m,x,y+.06,.131,.054,1.436,0xcdcecc)
       }
       if(!office&&!pair&&i%2===1&&l&&j%5===1){
         trim(m,x,y-.385,.021,d*.983,.143,.675,ash)
         trim(m,x,y-.25,.577,d*.966,.728,.068,l%2?stone:0xb17259,10)
         for(let s of [-1,1])m.beam([x+s*d*.463,y+.447,.611],[x+s*d*.463,y+.447,.041],.053,steel)
       }
     }
   }
   if(office&&i===3){
     // The west end is downhill of the principal lock. Set the canopy,
     // steps and jambs against this edge's grade, not the roof datum.
     const y=max(floorAt(e,0,.203),sillGrade(m,0,.211,1.72,base)-.046)
     trim(m,0,y-.274,.043,2.088,2.589,.137,iron)
     strip(m,0,y+.144,.211,1.72,2.044,ivory,2)
     trim(m,0,y-.194,.047,2.426,.296,.473,stone,21)
     trim(m,0,y+2.356,.021,3.498,.159,1.064,iron)
     m.flat(0,y+2.519,.561,3.564,1.103,snow,3)
     courtNumber(m,1.321,y+1.814,.111,'95')
   }
   if(retail)m.label(L*.318,2.731,.161,3.187,.412,'CELEBRATE LIFE','#ebe5dc','#444140',0,'glass')
   if(court||shops){
     const x=L*.178
     trim(m,x,H,-1.807,.642,1.139,.638,0x985e43,7)
     trim(m,x,H+1.123,-1.867,.748,.193,.751,steel)
   }
 }
 for(const e of edges){
   if(youth&&[0,1,2,3,6,7,8,9,12,13,14,15,16].includes(e.i))continue
   job(e,m=>{
     shell(m,e)
     const r=rng(osm+e.i*13)
     if(row)rowHouse(m,e,r)
     else if(tower)towerWall(m,e,r)
     else if(youth)centre(m,e)
     else if(long||bend||end)apartment(m,e,r)
     else if(wedding)palace(m,e)
     else if(shops||court||office)street(m,e,r)
     else roadside(m,e)
   })
   if(e.L>6.58&&(e===door||!station&&!diner&&!wedding&&!youth))job(e,(m,L)=>{
     if(row)serviceSide(m,e)
     const x=L*.5-.231
     if(!station&&!diner&&!wedding&&!youth){
       trim(m,x,.219,.091,.119,H-.348,.144,0x706f73,23)
       m.beam([x,.478,.176],[x,.241,.414],.127,steel)
     }
     if(e===door&&site!=='uni11'){
       trim(m,1.241,1.261,.019,.416,.326,.071,bronze)
       for(let j=0;j<4;j++)panel(m,1.241,1.345+j*.056,.11,.256,.017,iron)
     }
   },true)
 }
 if(store)for(let j of [0,5])light(edges[j],j===5?edges[j].L*.422:-edges[j].L*.412,5.42,1.38,4.14,0xffc681)
 if(wedding)light(edges[7],.07,3.401,1.825,3.793,0xc29462)
 if(station)light(edges[7],1.713,3.011,1.212,5.837,0xf5c797)
 if(diner)light(edges[1],0,2.884,1.007,5.422,0xffba74)
 if(youth)light(edges[22],0,4.264,.941,6.458,0xfebf67)
 return true
}
