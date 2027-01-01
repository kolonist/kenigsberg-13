'use strict'
// General Karbyshev quay, Solnechny and the view back across the Pregolya.
// Keep collision on the OSM shell. The rotunda shares a wall with a garage.
// All coordinates inside an elevation use +Z towards the street.
const islandSites={
 148564507:'blue',98888830:'lime',90910005:'mint',90910043:'pavlova12',
 90910036:'pavlova14',90910021:'pavlova22',90910035:'pavlova30',
 90910080:'grocer',1469020391:'kiosk',405006202:'garden',
 98888772:'five',98888770:'nine',98888783:'oct53',
 1087109735:'copper',135629137:'rotunda',146462889:'tower21',146462883:'tower15',90861313:'long',
 220336562:'garage',90861317:'turret',146462895:'spar'
}
function island(ctx,osm,k,n,p,t){
 const site=islandSites[osm]
 if(!site)return false
 const blue=site==='blue',quay=blue||site==='lime'||site==='mint',pav=site.startsWith('pavlova'),
  garden=site==='garden',rotunda=site==='rotunda',copper=site==='copper',
  market=site==='grocer',kiosk=site==='kiosk',twin=site.startsWith('tower'),end=site==='oct53',long=site==='long',
  garage=site==='garage',turret=site==='turret',spar=site==='spar'
 // The two neighbouring blocks were assigned each other's storey counts.
 // Keep the original camera hull. The nine-storey block has two stairs,
 // the five-storey return along the parking court has five.
 const short=site==='nine',high=site==='five',housing=short||high
 const snow=0xe7e9eb,ivory=0xf5ebce,white=0xf7f8f6,iron=0x32353a,lead=0x4c5258,pearl=0xc6c7c7,
  ash=0x928e88,slate=0x75808f,rust=0xbe5c3a,brick=0x934635,gold=0xdbaa65,patina=0x5d988e
 const wall={blue:0xd9e6ef,lime:0xe6e8df,mint:0xe1d5c6,pavlova12:0xe9ebef,
  pavlova14:0xefe9dc,pavlova22:0xe7e6dd,pavlova30:0xc2a687,grocer:0x606166,kiosk:0x674331,
  garden:0xffefcf,five:0xd9dde1,nine:0xd6e1e7,oct53:0xe3e1dc,copper:patina,
  rotunda:0xf7f8fa,tower21:0xd68159,tower15:0xe6976e,long:0xaa5e42,
  garage:0x78797e,turret:0xb95e47,spar:0x97756b}[site]
 const accent=blue?0x8db6d2:site==='lime'?0xa6c683:site==='mint'?0xb97156:
  site==='pavlova12'?0x536986:site==='pavlova14'?0x667c91:site==='pavlova22'?0x7793a9:
  site==='pavlova30'?0x979392:end?0x576a7a:garden?0xe9aa7a:0x868885
 const edges=[],hull=n*(n===1?3.62:k==='white'?2.89:2.68)+.34
 ctx.corners(p,(x,z,u,v,L,a)=>{
   ctx.lineWall(x,z,u,v,.063,hull)
   edges.push({x:(x+u)/2,z:(z+v)/2,L,a:a+PI,i:edges.length})
 },true)
 const door=edges.reduce((a,b)=>a.L>=b.L?a:b),ground=relief.grade(door.x,door.z)
 const offices=rotunda?edges[15]:null
 if(offices){
   const {x,z,a}=offices
   for(const dx of [-2.88,2.88])ctx.spot(x+.59*sin(a)+dx*cos(a),z+.59*cos(a)-dx*sin(a),'locked',undefined,a)
 }else ctx.spot(door.x+.47*sin(door.a),door.z+.47*cos(door.a),'locked',undefined,door.a)
 // The retail unit is a single deep hall. Its original OSM height fallback
 // (five full storeys) is kept only for the existing camera obstruction.
 const floors=short?5:high?9:n
 const H=housing?floors*2.68+.34:market?6.19:kiosk?3.438:rotunda?34.83:copper?15.57:garden?8.987:garage?3.146:spar?3.726:hull
 function job(e,draw,near=false){
   ctx.job(e.x,e.z,m=>draw(m,e.L),near,e.a,ground)
 }
 function panel(m,x,y,z,w,h,col,tex=0,u=1,v=1){
   m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,tex,u,v)
 }
 function projecting(m,x,y,z,w,h,d,c,tex=0){
   const f=z+d
   panel(m,x,y,f,w,h,c,tex,w/3.15,h/2.56)
   m.flat(x,y+h,z+d/2,w,d,tint(c,1.08))
   m.flat(x,y,z+d/2,w,d,tint(c,.6))
   for(let a of [x-w/2,x+w/2])m.quad([a,y,z],[a,y,f],[a,y+h,f],[a,y+h,z],tint(c,.72))
 }
 // Window surrounds are in the atlas. Reserve extra geometry for deep
 // reveals, the first two floors and the visible edges of balcony slabs.
 function pane(m,x,y,z,w,h,r){
   const a=r(),tex=a<.021?12:a<.19?16:29+floor(r()*4)
   panel(m,x,y-.048,z-.014,w+.135,h+.112,iron)
   panel(m,x,y,z,w,h,tex===12?0xffd3a1:tint(white,.84+r()*.227),tex)
   if(y<5.4){
     m.flat(x,y,z+.046,w+.154,.221,snow)
     panel(m,x,y-.045,z+.157,w+.154,.049,pearl)
   }
 }
 function strip(m,x,y,z,w,h,count,c){
   panel(m,x,y,z,w,h,0xc0c7ca,17,max(1,Math.round(w/2.4)),1)
   for(let j=0;j<=count;j++)panel(m,x+(j/count-.5)*w,y,z+.024,.051,h,c)
   for(let t of [0,h*.706,h-.054])panel(m,x,y+t,z+.036,w,.057,c)
 }
 function entrance(m){
   const publicDoor=copper||market||kiosk||garden||rotunda
   const c=garden?white:rotunda?slate:kiosk?0x553832:iron
   projecting(m,0,.056,.073,1.834,2.24,.104,c)
   for(let s of [-1,1]){
     panel(m,s*.412,.139,.191,.742,2.071,publicDoor?0xb7bdc3:lead,publicDoor?17:10)
     for(let y of [.189,.703,1.806])panel(m,s*.412,y,.205,.761,.053,c)
     m.box(s*.132,1.189,.242,.043,.461,.075,publicDoor?gold:ash)
   }
   m.tread(0,.028,.209,2.055,.186,.554,0x928d82,21)
   if(!market&&!kiosk){
     projecting(m,0,2.33,-.076,2.654,.184,1.172,garden?brick:c)
     m.flat(0,2.523,.534,2.69,1.16,snow,3)
     panel(m,0,2.36,1.105,1.324,.062,0xffdb9c,-1)
   }
 }
 const top=t.length?t:[...p.slice(0,6),...p.slice(4,8),p[0],p[1]]
 const center=edges.reduce(([x,z],e)=>[x+e.x/edges.length,z+e.z/edges.length],[0,0])
 ctx.job(...center,m=>{
   m.at()
   for(let i=0;i<top.length;i+=6)m.tri([top[i],H,top[i+1]],[top[i+2],H,top[i+3]],[top[i+4],H,top[i+5]],garage?pearl:snow,garage?21:3)
 },false,0,ground)
 function shell(m,e){
   const {L,i}=e
   const shade=copper&&[10,14,17,21,26].includes(i)?0x604741:wall
   const tex=copper&&shade!==wall||turret||twin||long||spar?7:kiosk?8:market||rotunda||copper||quay||garage||end||pav&&site!=='pavlova30'?11:6
   panel(m,0,-.478,0,L+.006,H+.478,shade,tex,L/(tex===7?2.54:6.16),H/(tex===7?2.11:5.82))
   panel(m,0,-.2,.018,L,garden?1.087:.798,garden?brick:lead,garden?7:21,L/2.22,.47)
   if(L<.8)return
   projecting(m,0,H-.164,-.09,L+.083,.176,.262,garden?brick:rotunda?white:lead)
   m.flat(0,H+.024,.065,L+.156,.362,snow,3)
   if(e===door&&!garage&&!turret&&!rotunda&&!(housing&&e.i===1))entrance(m)
   if(e===door&&(twin||long)){
     courtNumber(m,1.217,1.84,.086,long?'17':site.slice(-2))
     for(const s of [-1,1])m.beam([s*1.113,1.954,.056],[s*1.113,2.347,.968],.042,iron)
   }
 }
 // Three projecting bays on Epronovskaya. Each convex loggia is a curve
 // across a complete wall segment. A continuous shell links its floor slabs.
 function curved(m,e){
   const {L,i}=e,mid=i===7
   const w=L-.128,step=H/16,segments=8
   const arc=(j,h,b=0)=>{
     const q=2*j/segments-1
     return [q*w*.5,h,.041+.678*(1-q*q)+b]
   }
   for(let j=0;j<segments;j++){
     const strip=(y,h,b,c,t=0)=>m.quad(arc(j,y,b),arc(j+1,y,b),arc(j+1,y+h,b),arc(j,y+h,b),tint(c,.95-.056*j),t)
     strip(.08,H-.08,0,white)
     for(let l=0;l<16;l++){
       const y=.112+l*step
       if(j>=2&&j<6){
         strip(y+.371,1.529,.041,l%4?0x212736:0x383c46,17)
         strip(y+.27,.626,.08,l<8?slate:pearl)
         strip(y+.891,.058,.108,snow)
         strip(y+1.846,.093,.07,0xcecdd2)
       }else{
         if(j===0||j===segments-1)continue
         strip(y+.677,1.104,.063,0xd3dadf,29)
       }
     }
   }
   const r=mid?2.27:1.75,h=mid?2.216:1.192
   m.cone(0,H,-1.98,r+.376,r+.376,.384,pearl,24)
   m.cone(0,H+.384,-1.98,r,r,h,0x7f858c,24,17)
   for(let j=0;j<18;j++){
     const a=j*PI/9
     m.box(r*cos(a),H+.38+h/2,r*sin(a)-1.98,.082,h,.082,iron)
   }
   m.cone(0,H+h+.38,-1.98,r+.256,r+.256,.207,iron,24)
   m.cone(0,H+h+.587,-1.98,r+.283,r+.167,.082,snow,24)
 }
 function riverTower(m,e,r){
   const {i,L}=e
   if(i===3||i===7||i===12){curved(m,e);return}
   if(i>=16&&i<=20){
     // Bands of pale, closed balconies above the garage, visible from
     // the school. The terraces are continuous at the change of angle.
     const count=i===16?2:1,step=L/count
     for(let j=0;j<count;j++){
       const x=step*(j+.5-count/2),wide=i%2===0
       const w=wide?step*.722:step*.516
       projecting(m,x,3.396,.019,w+.186,H-3.734,.528,wide?0xd4d8da:0xa3a5a9,11)
       for(let f=2;f<16;f++){
         const y=H*f/16+.508
         panel(m,x,y,.593,w,1.376,0xa9b8bf,17,wide?2:1,1)
         panel(m,x,y-.131,.614,w+.184,.153,white)
         if(wide)for(const u of [-.395,-.132,.132,.395])panel(m,x+u*w,y,.622,.042,1.36,pearl)
         for(let s of [-1,1]){
           panel(m,x+s*w*.267,y,.624,.055,1.358,white)
           if(!wide)pane(m,x+s*step*.394,y,.061,.678,1.193,r)
         }
       }
     }
     return
   }
   const joining=i===5||i===10
   const count=max(1,Math.round(L/(joining?1.31:1.929))),step=L/count
   if(joining){
     panel(m,0,.416,.029,L,7*H/16,0x656f7a,11,L/3.561,2.23)
     panel(m,0,7*H/16,.028,L,4*H/16,0xb3b6ba,11,L/3.561,1.6)
     for(let s of [-1,1])projecting(m,s*(L*.5-.302),.324,.016,.372,H-.431,.164,white)
   }else{
     panel(m,0,.165,.029,L,7*H/16,pearl,11,L/3.565,3.8)
     for(let y of [7*H/16,11*H/16])panel(m,0,y,.031,L,.133,snow)
   }
   for(let j=0;j<count;j++){
     const x=step*(j+.5-count/2)
     for(let f=0;f<16;f++){
       if(!f&&e===offices&&abs(abs(x)-2.88)<1.5)continue
       pane(m,x,.748+H*f/16,.058,min(step*.69,1.295),1.136,r)
     }
   }
   if(i===15){
     // Curved canopies over the small ground-level office vestibules.
     for(const s of [-1,1]){
       const x=2.88*s
       projecting(m,x,.187,.044,1.574,2.273,.156,lead)
       panel(m,x,.444,.222,1.351,1.908,0xc3b9ab,17)
       panel(m,x,.591,.248,.085,1.731,0x652e25)
       if(s===1)courtNumber(m,x-.983,1.764,.088,'20')
       for(const side of [-1,1])m.box(x+side*.124,1.293,.292,.039,.423,.097,gold)
       m.tread(x,.081,.271,1.784,.185,.578,ash,21)
       const pt=(j,z)=>[x+cos(PI*j/12)*1.034,2.446+.352*sin(PI*j/12),z]
       for(let j=0;j<12;j++){
         m.quad(pt(j,.086),pt(j+1,.086),pt(j+1,.89),pt(j,.89),0x6a4836,10)
         m.beam(pt(j,.904),pt(j+1,.904),.052,iron)
       }
       for(let a of [-1,1])m.beam([x+a*.923,2.116,.061],[x+a*1.013,2.459,.859],.039,iron)
     }
   }
 }

 // The half-hipped standing-seam roof is pulled in towards the court.
 // Map each shared vertex once so the sloping sheets meet at the corners.
 function copperRoof(){
   const hip=(x,z)=>[mix(x,center[0],.218),H+3.46,mix(z,center[1],.218)]
   ctx.job(...center,m=>{
     m.at()
     for(let i=0;i<top.length;i+=6)m.tri(hip(top[i],top[i+1]),hip(top[i+2],top[i+3]),hip(top[i+4],top[i+5]),snow,3)
     for(let i=0;i<p.length;i+=2){
       const j=(i+2)%p.length,x=p[i],z=p[i+1],u=p[j],v=p[j+1]
       const a=[x,H,z],b=[u,H,v],c=hip(u,v),d=hip(x,z),L=hypot(u-x,v-z)
       m.quad(a,b,c,d,patina,10,L*.418,2.1)
       for(let k=0;k<L;k+=.752){
         const f=k/L,g=min(1,(k+.04)/L)
         const rib=(P,Q,l,h)=>P.map((p,j)=>mix(p,Q[j],l)+(j===1?h:0))
         m.quad(rib(a,b,f,.058),rib(a,b,g,.058),rib(d,c,g,.058),rib(d,c,f,.058),0x426658)
       }
     }
   },false,0,ground)
 }
 function gable(m,x,w){
   const z=.167,h=H+3.998,q=h-1.42
   projecting(m,x,.324,.011,w,H-.308,z,0x684d45,7)
   m.tri([x-w/2,H,z],[x+w/2,H,z],[x,h,z],0x59423d,7)
   for(let s of [-1,1]){
     const a=[x+s*w/2,H,z],b=[x,h,z],c=[x,h,-3.816],d=[x+s*w/2,H,-3.816]
     m.quad(a,b,c,d,0x507769,10,2,3)
     m.beam(a,b,.129,lead)
     const u=x+.123*s,v=x+w*.298*s
     m.tri([u,H+.313,z+.034],[v,H+.313,z+.034],[u,q,z+.034],0x263336)
     m.beam([u,H+.327,z+.066],[v,H+.327,z+.066],.061,ash)
     m.beam([u,H+.327,z+.071],[u,q,z+.071],.063,pearl)
   }
 }
 function riverHouses(m,e,r){
   const {i,L}=e
   if(L<2.1)return
   const bays=max(1,Math.round(L/(i===25?4.7:5.74))),d=L/bays
   for(let b=0;b<bays;b++){
     const x=d*(b+.5-bays/2)
     const peak=[10,14,17,21,26].includes(i)||i===25&&b===2
     const bright=[12,19,23,4].includes(i)||i===25&&b%2===1
     if(peak)gable(m,x,d-.035)
     else if(bright){
       projecting(m,x,.434,.014,d-.053,H-.537,.081,0xeee7d9,6)
       if(i===25){
         for(let sign of [-1,1])panel(m,x+sign*(d*.5-.064),2.591,.106,.106,H-2.704,0x6da29c)
         panel(m,x,H-.871,.108,d-.121,.777,0x73a69e,11)
       }
     }
     else for(let j=x-d*.5+.242;j<x+d*.5;j+=.558)panel(m,j,2.6,.035,.038,H-2.773,0x346958)
     const z=peak?.242:bright?.151:.081
     if(!(e===door&&abs(x)<1.9)){
       strip(m,x,.267,z,d*.853,2.131,4,iron)
       projecting(m,x,2.535,z-.048,d*.903,.098,.61,lead)
     }
     for(let f=1;f<6;f++){
       const y=f*2.559+.451
       for(let s of [-1,1])pane(m,x+s*d*.233,y,z,min(1.566,d*.335),1.676,r)
       if(!peak&&(i<=19||i===23||i===25)&&f<5){
         const u=x+(bright?.203:-.203)*d
         const w=min(2.64,d*.552)
         projecting(m,u,y-.241,z-.092,w,.172,.84,iron)
         panel(m,u,y-.081,z+.726,w,.787,0x61706e,17)
         panel(m,u,y+.673,z+.793,w,.054,iron)
         for(let s of [-1,1])m.quad([u+s*w*.5,y,z],[u+s*w*.5,y,z+.744],[u+s*w*.5,y+.706,z+.744],[u+s*w*.5,y+.706,z],iron,10)
       }
     }
     if(!peak){
       // A hooded dormer rises above the lower copper eave.
       const w=min(d*.581,2.235)
       projecting(m,x,H-.213,-4.23,w,2.24,4.311,bright?pearl:patina,10)
       pane(m,x,H+.094,.139,w*.833,1.688,r)
       m.flat(x,H+2.053,-1.571,w+.107,3.546,snow,3)
     }
   }
 }
 function gardenRoof(){
   const pts=ringPoints(p),roof=0x9d4940
   function hip(A,B,C,D,h){
     const mid=(a,b,f=.5)=>a.map((v,j)=>mix(v,b[j],f))
     const X=mid(A,D),Y=mid(B,C),[x,z]=mid(X,Y)
     ctx.job(x,z,m=>{
       m.at()
       const pt=([x,z],h)=>[x,h,z],a=pt(A,H),b=pt(B,H),c=pt(C,H),d=pt(D,H)
       const u=pt(mid(X,Y,.158),H+h),v=pt(mid(Y,X,.158),H+h)
       for(let [i,j,l,r] of [[a,b,v,u],[c,d,u,v]])m.quad(i,j,l,r,roof,25,hypot(i[0]-j[0],i[2]-j[2])*.34,1.785)
       m.tri(d,a,u,roof,25);m.tri(b,c,v,roof,25)
       for(let [i,j] of [[a,u],[d,u],[b,v],[c,v],[u,v]])m.beam(i,j,.148,0x6a372a)
       m.box(x,H+h+.407,z,.67,1.17,.799,brick,7)
       m.box(x,H+h+1.062,z,.794,.161,.953,snow,3)
     },false,0,ground)
   }
   hip(pts[1],pts[2],[228.92,152.61],pts[0],1.61)
   hip(pts[16],pts[17],pts[18],[230.19,152.88],1.983)
   hip(pts[6],pts[11],pts[12],pts[5],1.387)
   hip(pts[4],pts[13],pts[14],pts[3],1.225)
 }
 function nursery(m,e,r){
   const {i,L}=e
   if(L<3.52)return
   const face=i===18||i===19||i===1,count=max(1,Math.round(L/3.105)),d=L/count
   const pos=face?floor(count*.251):-1
   if(i===18){
    // Broad overhanging red eaves behind the glazed semicircular stair head.
    projecting(m,0,H-.132,-.197,L+.29,.196,.749,0x96463b)
    m.quad([-L/2,H,.541],[L/2,H,.541],[L/2,H+.653,-1.62],[-L/2,H+.653,-1.62],0xae513b,25,L/3,1)
    for(let s of [-1,1])foundationShrubs(m,s*.338*L,0,.496,5,.769,1.224)
   }
   for(let j=0;j<count;j++){
     let x=(j+.5-count/2)*d
     if(j===pos){
       projecting(m,x,.382,.018,d,H-.462,.138,white)
       strip(m,x,.834,.203,d*.913,H-1.158,2,white)
       for(let y of [2.72,5.668])panel(m,x,y,.261,d*.94,.952,rust)
       const curve=(j,s,b)=>[x+cos(j*PI/14)*(d*.5-s),H-.314+sin(j*PI/14)*(d*.5-s),b]
       for(let q=0;q<14;q++){
         m.tri(curve(q,0,.191),curve(q+1,0,.191),[x,H-.314,.191],0x5b6f77)
         m.quad(curve(q,0,.225),curve(q+1,0,.225),curve(q+1,.184,.225),curve(q,.184,.225),white)
       }
       panel(m,x,H-.346,.235,.093,d*.5,white)
       panel(m,x,H-.396,.229,d,.131,white)
       continue
     }
     for(let f=0;f<3;f++){
       const band=f===1||f===0&&j%6<3
       if(band)panel(m,x,.879+f*2.663,.033,d,2.659,f?accent:0xe37847)
       if(e===door&&abs(x)<2.441&&f===0)continue
       const y=f*2.663+.969,w=d*.74
       pane(m,x,y,.08,w,1.745,r)
       for(let t of [-1,1])panel(m,x+t*w*.173,y,.103,.057,1.745,white)
       panel(m,x,y+1.217,.118,w,.056,white)
     }
     if(i===18&&j!==pos){
       panel(m,x,H-1.024,.048,d,.387,ivory)
       panel(m,x,3.349,.051,d,.143,0xf5c794)
       panel(m,x,6.014,.051,d,.143,0xf5c794)
     }
     if(j%4===0)projecting(m,x-d/2,.254,.027,.117,H-.319,.122,0x7d7772)
   }
   if(e===door){
     projecting(m,0,2.656,.084,4.69,.795,.175,accent)
     m.label(0,3.056,.289,4.51,.688,'ДЕТСКИЙ САД','#ffffed','#df723e',0,'glass')
   }
 }

 function trade(m,e){
   const {i,L}=e
   if(market){
     const green=0x248946,orange=0xe57730,front=i===4||i===6
     panel(m,0,H-.982,.037,L,.812,green)
     // Service yard facing the cathedral. Leave the existing door clear.
     if(i===0){
       m.label(-8.66,H-.58,.061,4.52,.779,'Пятёрочка','#fffbec','#1e8241',0,'glass')
       for(let j=0;j<6;j++){
         const x=-11.61+j*1.669
         panel(m,x,1.447,.05,.972,.388,ash)
         panel(m,x,1.496,.07,.852,.284,iron)
       }
       for(let x of [3.62,8.48]){
         projecting(m,x,3.319,.008,3.889,.142,.949,lead,10)
         m.flat(x,3.473,.471,3.906,.971,snow,3)
         if(x<5){
           projecting(m,x,.08,.037,3.491,1.406,.82,slate,10)
           projecting(m,x,1.571,.036,2.964,1.156,.681,pearl)
           for(let j=-1;j<2;j++)for(let v=0;v<8;v++){
             const pt=u=>[x+j*.955+.43*cos(u*PI/4),2.151+.43*sin(u*PI/4),.742]
             m.tri([x+j*.955,2.151,.742],pt(v),pt(v+1),iron)
           }
         }else{
           strip(m,x,3.663,.057,1.25,1.164,2,white)
           projecting(m,x,.123,.032,2.97,3.191,.218,iron)
           for(let j=0;j<12;j++)panel(m,x,.238+j*.249,.276,2.74,.224,lead)
         }
       }
       for(let x of [-9,-3,3,9])m.box(x,H+.158,-2,.323,.311,.322,lead)
     }
     if(!front&&i!==7)return
     if(i===4){
       panel(m,0,.26,.033,L,3.719,0x444346,11,5,1.52)
       for(let s of [-1,1]){
         strip(m,s*L*.235,.238,.084,L*.262,2.526,4,iron)
         for(let j=0;j<5;j++)projecting(m,s*(L*.391+j*.227),.194,.024,.114,3.81,.303,orange)
       }
       projecting(m,0,.093,.027,1.721,3.918,.223,orange)
       projecting(m,0,3.923,-.041,L+.087,.136,.411,lead)
       m.label(-3.001,3.404,.141,3.757,.69,'ростерхит','#ffe8d9','#3f4140',0,'glass')
     }else{
       panel(m,0,.134,.033,L,3.555,0xb5b1a7,11,5,2)
       strip(m,0,.271,.075,L*.823,2.547,8,iron)
       projecting(m,0,3.078,-.059,L,.921,.69,green)
       if(i===6)m.label(0,3.506,.642,4.52,.779,'Пятёрочка','#fffbec','#1e8241',0,'glass')
     }
   }else{
     for(let j=.281;j<H-.27;j+=.192)panel(m,0,j,.024,L,.03,iron)
     projecting(m,0,H-.454,-.041,L+.088,.427,.233,0x453636)
     if(L<2.1)return
     for(let s of [-1,1]){
       let x=s*L*.283
       if(e===door&&abs(x)<1.668)continue
       strip(m,x,.987,.049,L*.311,1.342,2,iron)
       projecting(m,x,.889,.023,L*.351,.097,.343,0x4e3730)
     }
     projecting(m,0,2.521,-.056,L,.236,.643,rust)
     if(i===5||i===1){
       projecting(m,0,.784,.04,1.232,1.64,.076,0x352421)
       for(let j=0;j<6;j++){
         const w=[.875,1.02,1.133,1.02,.859,.674][j]
         panel(m,0,1.132+j*.129,.158,w,.121,[gold,0x99432c,0x78a949,0xffbc47,gold,gold][j])
       }
     }
   }
 }
 // The Epronovskaya garage doubles as a low podium. Its four north
 // edges meet the tower directly and receive neither windows nor trim.
 function garageWall(m,e){
   const {i,L}=e
   if(e===door){
     const w=4.567
     projecting(m,0,.027,.029,w+.615,2.658,.137,iron)
     panel(m,0,.089,.215,w,2.428,slate,10,2,1.3)
     for(let j=0;j<17;j++)panel(m,0,.169+j*.137,.247,w,.028,lead)
     for(let s of [-1,1]){
       projecting(m,s*(w/2+.116),.039,.068,.216,2.576,.246,ash)
       for(let j=0;j<6;j++)panel(m,s*(w/2+.116),.093+.263*j,.329,.2,.13,j%2?gold:iron)
     }
     m.box(0,2.681,.302,4.981,.158,.303,lead)
     panel(m,0,2.62,.468,1.234,.076,0xffcb82,-1)
   }
   for(let j=.49;j<H-.14;j+=.701)panel(m,0,j,.033,L,.028,lead)
   const count=max(1,Math.floor(L/1.741))
   for(let j=0;j<count;j++){
     const x=L*((j+.5)/count-.5)
     if(e===door&&abs(x)<3.15)continue
     panel(m,x,2.094,.047,1.117,.538,iron)
     for(let k=0;k<4;k++)panel(m,x,2.116+k*.125,.079,1.139,.058,slate)
   }
   // Coping and railing follow the bent perimeter on the school side.
   panel(m,0,H+.051,-.108,L,.833,0x64666a,11,L/3.5,.44)
   m.flat(0,H+.892,-.181,L,.179,snow)
   for(let j=0;j<=count;j++)m.box((j/count-.5)*L,H+1.175,-.159,.062,.626,.071,lead)
   for(let y of [H+.989,H+1.476])panel(m,0,y,-.101,L,.051,pearl)
 }
 function cornerShop(m,e){
   const {i,L}=e
   if(L<2||i===5)return
   const bays=max(1,Math.round(L/2.238))
   for(let j=0;j<bays;j++){
     const x=L*((j+.5)/bays-.5)
     if(e===door&&abs(x)<2.06)continue
     strip(m,x,.628,.081,L/bays*.865,1.736,3,0x76513f)
     projecting(m,x,.557,.026,L/bays*.91,.091,.189,pearl)
   }
   projecting(m,0,2.536,-.162,L+.046,.679,.468,0x426c50)
   panel(m,0,2.566,.341,L,.074,0xb32e34)
   if(i===2||i===3)m.label(0,2.903,.342,2.812,.535,'SPAR','#f9efdf','#346247',0,'glass')
 }
 // A dark brick pair with slim contrasting slots at the parapet. The
 // stepped, river-facing corners receive bands of loggias in the recesses.
 function brickTower(m,e,r){
   const {i,L}=e
   if(L<1.53)return
   const loggia=i===1||i===2||i===5||i===6
   const count=loggia?2:max(1,Math.round(L/2.636))
   const step=L/count
   for(let b=0;b<count;b++){
     const x=step*(b+.5-count/2)
     if(loggia){
       bay(m,{x,w:step*.979,type:0,start:i===1?2:1,d:.562,c:b===0?0x853d38:0x643a36},r)
       continue
     }
     for(let j=0;j<14;j++){
       if(!j&&e===door&&abs(x)<1.86)continue
       if(i===3&&b!==1)continue
       const y=.841+j*2.568
       const w=min(step*.712,i===3?1.314:1.524)
       pane(m,x,y,.07,w,1.334,r)
       panel(m,x,y-.086,.08,w+.206,.072,pearl)
     }
   }
   const teeth=Math.ceil(L/.816)
   for(let j=0;j<teeth;j++)panel(m,L*((j+.5)/teeth-.5),H-1.446,.035,.23,1.215,ivory)
   if(i===0){
     projecting(m,0,H,-4.319,3.892,1.391,2.543,brick,7)
     for(let u of [-1.238,0,1.238])panel(m,u,H+.272,-1.749,.759,.92,lead)
     m.box(.85,H+1.902,-2.841,.419,1.443,.493,ash)
     m.cone(-1.382,H+1.289,-3.03,.047,.021,2.418,iron,8)
     for(let j=0;j<3;j++)m.box(-1.382,H+3.478-j*.235,-3.03,.845-j*.119,.031,.051,iron)
   }
 }
 function eave(m,e){
   const {L}=e
   projecting(m,0,H-.211,-.113,L+.23,.173,.314,0x522d23)
   const n=Math.ceil(L/.392)
   for(let j=0;j<n;j++){
     const x=L*((j+.5)/n-.5)
     panel(m,x,H-.457,.044,.135,.299,0x69352a)
     panel(m,x,H-.32,.084,.173,.154,0x4e2e27)
   }
 }
 function manorRoof(m,e){
   // Local origin is the eastern facade. +X points towards the bridge.
   const {L}=e,D=edges[1].L,w=L/2+.218,rise=2.813,peak=H+rise
   const roof=0xb5543e
   const a=[-w,H,.231],b=[w,H,.231],c=[w,H,-D-.231],d=[-w,H,-D-.231]
   const u=[-1.51,peak,-D/2],v=[1.51,peak,-D/2]
   m.quad(a,b,v,u,roof,25,2.96,2.831)
   m.quad(c,d,u,v,roof,25,2.96,2.831)
   m.tri(d,a,u,roof,25);m.tri(b,c,v,roof,25)
   for(const [x,y] of [[a,u],[b,v],[d,u],[c,v],[u,v]])m.beam(x,y,.111,0x7b3628)
   for(let q of [u,v]){
     m.cone(q[0],peak,q[2],.067,.011,.707,iron,8)
     m.cone(q[0],peak+.226,q[2],.105,.075,.103,iron,8)
   }
   for(const x of [-1.189,0,1.189]){
     m.box(x,H+.509,-1.007,.999,1.105,1.76,0xbb7449,7)
     panel(m,x,H+.094,-.095,.665,.875,iron)
     panel(m,x,H+.171,-.061,.487,.721,0x82858b,17)
     m.box(x,H+1.104,-1.049,1.036,.203,2.014,roof,25)
   }
   // Octagonal corner turret. The cap flares out over the ochre arches.
   const X=w-1.042,Z=-.876,cream=0xe6b464
   m.cone(X,.095,Z,1.008,1.008,H-3.142,brick,8,7)
   m.cone(X,H-3.047,Z,1.014,1.351,.358,cream,8)
   m.cone(X,H-2.689,Z,1.35,1.35,3.068,cream,8,7)
   m.cone(X,H+.379,Z,1.568,1.568,.194,0x5c3022,8)
   m.cone(X,H+.573,Z,1.554,1.029,.789,roof,8,25)
   m.cone(X,H+1.362,Z,1.029,.119,2.567,roof,8,25)
   m.cone(X,H+3.929,Z,.173,.031,.433,iron,8)
   m.cone(X,H+4.362,Z,.033,.01,.524,iron,6)
   for(let j=0;j<8;j++){
     const a=PI*j/4,u=cos(a),v=sin(a)
     m.beam([X+1.05*u,H+1.326,Z+1.05*v],[X+.098*u,H+3.929,Z+.098*v],.048,0x682f26)
   }
   for(let j=-1;j<3;j++){
     const a=PI*(j+.5)/4,dx=sin(a),dz=cos(a)
     const vertex=(x,y,r)=>[X+dx*r+dz*x,y,Z+dz*r-dx*x]
     const opening=(w,y,h,r,c,t)=>m.quad(vertex(-w/2,y,r),vertex(w/2,y,r),vertex(w/2,y+h,r),vertex(-w/2,y+h,r),c,t)
     opening(.761,H-2.492,2.073,1.273,brick,7)
     opening(.551,H-2.347,1.544,1.286,iron)
     opening(.442,H-2.286,1.406,1.302,0xa7acbc,17)
     const arch=t=>vertex(.387*cos(PI*t/8),H-.427+.321*sin(PI*t/8),1.277)
     for(let i=0;i<8;i++)m.tri(vertex(0,H-.426,1.277),arch(i),arch(i+1),brick)
   }
 }
 function manor(m,e,r){
   const {i,L}=e,ochre=0xfcc653,stone=0xb69b77
   const corner=i===1||i===2,dir=i===1?-1:1
   const bays=corner?3:4,d=(L-(corner?1.306:.316))/bays
   eave(m,e)
   panel(m,0,.237,.036,L,.265,0x70392e,7)
   projecting(m,0,7.697,.002,L+.126,.231,.187,ochre,7)
   panel(m,0,7.516,.035,L,.126,ochre)
   const u=dir*(L*.5-.231)
   // The end towards the bridge is almost blind. Only one stack of
   // casements interrupts the masonry, below a small rounded attic light.
   if(i===0){
     const x=L*.09
     for(let side of [-1,1]){
       for(let j=0;j<26;j++)panel(m,side*(L*.5-.227),.505+j*.373,.051,.445+(j%2)*.195,.375,ochre,7)
     }
     panel(m,0,.49,.044,L,.143,ochre)
     for(let j=0;j<3;j++){
       const y=.981+2.406*j
       panel(m,x,y-.122,.052,1.016,1.573,ochre)
       panel(m,x,y,.068,.798,1.196,0xaab4bb,17)
       panel(m,x,y,.085,.043,1.193,0x56352a)
       panel(m,x,y+.765,.086,.807,.041,0x56352a)
       panel(m,x,y-.048,.092,1.007,.071,0x654236)
     }
     panel(m,x,8.589,.048,.946,.681,ochre)
     panel(m,x,8.644,.064,.713,.348,iron)
     for(let j=0;j<6;j++){
       const point=t=>[x+.357*cos(PI*t/6),8.992+.131*sin(PI*t/6),.065]
       m.tri([x,8.992,.065],point(j),point(j+1),iron)
     }
     for(let j=0;j<16;j++){
       const u=(j/15-.5)*(L-.76)
       for(let y of [7.315,H-.453])panel(m,u,y,.064,.129,.233,0x8c563d)
     }
     return
   }
   if(corner){
     for(let j=0;j<18;j++)panel(m,u+dir*(j%2)*.083,.503+j*.384,.035,.47+(j%2)*.164,.387,ochre,7)
     if(i===1){
       panel(m,-.271,6.037,.034,L-.542,1.474,ochre,7,3,.812)
       panel(m,u,7.919,.044,.447,2.809,ochre,7,1,1)
     }
   }
   for(let j=0;j<bays;j++){
     const x=dir*(-L/2+.161+d*(j+.5))
     for(let f=0;f<4;f++){
       if(!f&&((e===door||i===1)&&abs(x)<1.493))continue
       const y=.778+f*2.574,w=d*.53
       panel(m,x,y-.09,.059,w+.262,1.742,f===3?ochre:stone)
       pane(m,x,y,.099,w,1.537,r)
       panel(m,x,y+.976,.132,w,.038,0x422923)
       panel(m,x,y,.141,.04,1.537,0x422923)
       projecting(m,x,y-.14,.036,w+.218,.089,.106,0x803b2f)
     }
   }
   if(corner){
     m.label(-dir*.506,10.427,.183,3.076,.426,'МОДУЛЬ СТРОЙГРАД','#f1c65f','#5b3827',0,'glass')
     if(i===1){
       // Blue street plate on the stepped yellow brick return by the drain.
       m.address(0,u+.233,2.623,.061,.768,.504,'12','#f0f3f5','#236298',0,'street')
       m.box(u-.155,4.027,.149,.124,7.628,.137,iron)
       for(let q=0;q<5;q++)m.box(u-.155,.499+q*1.778,.156,.174,.059,.165,lead)
       m.beam([u-.155,.234,.149],[u-.155,.112,.363],.126,iron)
       m.box(0,1.352,.126,1.341,2.336,.223,0x582e20,8)
       panel(m,0,1.198,.25,1.128,1.17,0x817d76,17)
       for(let j=0;j<4;j++)m.tread(0,.039+.1*j,.912-.151*j,1.659,.131,.349,lead,21)
       for(let s of [-1,1]){
         m.guard(s*.827,.533,.055,.996,1.36)
         m.beam([s*.827,1.334,.026],[s*.827,.987,1.04],.053,iron)
         m.box(s*.827,.544,1.007,.042,.876,.041,iron)
       }
     }else{
       entrance(m)
       manorRoof(m,e)
     }
   }
 }
 function longHouse(m,e,r){
   const {i,L}=e,wide=i===1||i===3,red=0x9d4937
   eave(m,e)
   const count=wide?10:3,step=L/count
   for(let j=0;j<count;j++){
     const x=step*(j+.5-count/2)
     if(j===0||j===count-1||j===5)projecting(m,x+(j===0?-1:1)*step*.409,.245,.031,.288,H-.567,.154,red,7)
     for(let q=0;q<4;q++){
       if(e===door&&!q&&abs(x)<1.932)continue
       const y=q*2.589+.829,w=step*.539
       panel(m,x,y-.067,.062,w+.272,1.869,0xb68363,7)
       pane(m,x,y,.086,w,1.689,r)
       panel(m,x,y,.139,.043,1.685,ivory)
       panel(m,x,y+1.208,.152,w,.052,ivory)
       panel(m,x,y-.115,.144,w+.221,.084,0xd7b88c)
     }
   }
   for(let f of [1,3])projecting(m,0,.313+2.589*f,.005,L+.082,.086,.165,0xb57555,7)
   if(wide){
     const peak=H+2.137,d=edges[0].L*.5
     for(let x of [-L*.491,-L*.101,L*.491]){
       m.box(x,H*.5,.146,.11,H,.138,0x5c4d48)
       for(let j=0;j<4;j++)panel(m,x,j*2.62+.478,.228,.146,.092,ash)
     }
     m.quad([-L/2,H,.189],[L/2,H,.189],[L/2,peak,-d],[-L/2,peak,-d],0x835055,10,7,2)
     for(let j=0;j<4;j++){
       const x=L*(j/4-.375)
       m.tri([x-.651,H+.241,-.342],[x+.651,H+.241,-.342],[x,H+1.097,-.342],red,7)
       m.tri([x-.411,H+.312,-.32],[x+.411,H+.312,-.32],[x,H+.843,-.32],iron)
       for(let s of [-1,1])m.quad([x,H+1.097,-.31],[x+s*.671,H+.241,-.31],[x+s*.671,H+.241,-2.445],[x,H+1.097,-2.445],0x763e36,10)
     }
   }else m.tri([-L/2,H,0],[L/2,H,0],[0,H+2.157,0],wall,7)
 }
 // The three kinds of repeated bay are assembled vertically. A continuous
 // backing and side returns replace hundreds of hidden per-storey box faces.
 function bay(m,{x,w,type,start,d,c},r){
   const y=.352+2.68*start
   projecting(m,x,y,.044,w,H-y-.181,d-.168,type===1?lead:c,11)
   if(type===1){
     for(let s of [-1,1])projecting(m,x+s*(w*.5-.133),y,.038,.236,H-y-.165,d,c)
   }
   for(let f=start;f<n;f++){
     const a=.318+2.68*f
     if(type===2){
       const mesh=blue&&f>=5?0xd4e3ec:c
       panel(m,x,a+.041,d-.1,w*.828,2.428,0x434d5b)
       for(let j=-1;j<2;j++)panel(m,x+j*w*.207,a,d-.075,w*.054,2.503,mesh)
       for(let k=0;k<4;k++)panel(m,x,a+.55+k*.607,d-.064,w*.941,.134,mesh)
       panel(m,x,a+.046,d-.056,w,.071,pearl)
     }else if(type===1){
       panel(m,x,a+.203,d-.087,w*.746,2.091,0x383940,17)
       panel(m,x,a+.084,d+.033,w,.795,tint(c,r()*.253+.819),10)
       panel(m,x,a+.835,d+.051,w,.062,snow)
       m.flat(x,a+.047,d*.5,w,d+.128,ash)
     }else{
       const bw=w*.958
       const enclosed=r()<.831
       panel(m,x,a+.231,d-.083,w,.68,end?0x495969:r()>.27?c:ash,10)
       panel(m,x,a+.904,d-.072,bw,1.626,enclosed?pearl:0x3c4651,enclosed?29+floor(r()*4):17)
       panel(m,x,a+.913,d-.052,.048,1.62,enclosed?white:lead)
       panel(m,x,a+.849,d-.039,w,.08,white)
       m.flat(x,a+.145,d/2,w+.09,d+.113,lead)
       panel(m,x,a+.122,d+.066,w+.092,.098,snow)
     }
   }
   projecting(m,x,H-.131,-.085,w+.168,.168,d+.255,pearl)
   m.flat(x,H+.048,d/2,w+.199,d+.364,snow,3)
 }
 // The four parallel blocks on Pavlova have fully blind ends. No. 30
 // retains its panel joints. The other three have insulated patchwork ends.
 const raw=site==='pavlova30',twelve=site==='pavlova12',fourteen=site==='pavlova14'
 function pavlova(m,e,r){
   const {i,L}=e
   if(L<8){
     if(raw){
       panel(m,0,H-3.24,.037,L,3.015,0xe7dfd2,6,2,1)
       for(let j=1;j<4;j++)panel(m,L*(j/4-.5),.624,.058,.081,H-.944,ivory)
       for(let j=1;j<10;j++)panel(m,0,.33+j*2.68,.061,L,.091,ivory)
     }else{
       // Offsets and widths in fractions of the gable, heights in metres.
       const squares=twelve?[[.18,.58,.64,2.39],[-.10,.58,.52,5.67],[-.27,5.14,.46,5.76],[.294,13,.258,3.51],[-.174,17.1,.254,3.53],[.213,22.64,.177,2.58]]:
         fourteen?[[-.11,.58,.78,3.92],[.32,.58,.36,7.23],[-.31,9.43,.38,3.14],[.223,14.61,.226,3.31],[-.182,17.33,.291,3.42],[.273,22.572,.134,1.498]]:
         [[.035,.58,.544,4.14],[.162,4.31,.676,3.034],[.018,4.21,.19,5.48],[.246,10.82,.156,2.26],[-.29,13.21,.242,3.36],[.273,18.79,.188,2.518],[-.329,23.653,.143,1.726]]
       squares.forEach(([x,y,w,h],j)=>panel(m,L*x,y,.032+.006*j,L*w,h,j%3===1?accent:j%3===0?0xbac7d3:0x97abba))
     }
     return
   }
   const glazed=twelve?sin(e.a)>0:sin(e.a)<0
   const bays=glazed?'aaNanaaaanaNaa':'waanwawwanawa'
   const d=L/bays.length
   for(let b=0;b<bays.length;b++){
     const x=d*(b+.5-bays.length/2),kind=bays[b],stair=b===4||b===(glazed?9:8),port=e===door&&abs(x)<1.9
     if(kind==='a'&&!stair){
       const w=d-.042,depth=raw?.396:.31
       projecting(m,x,port?3.024:.59,.019,w,H-(port?3.362:.938),depth,raw?0x8e8073:pearl,11)
       for(let j=port?1:0;j<10;j++){
         const y=.43+j*2.68,z=depth+.069
         const c=raw?(r()<.21?0x827464:0xb8aa98):r()<.77?0xdbdfe3:0xa7b0be
         panel(m,x,y+.193,z,w,.69,c,10)
         panel(m,x,y+.892,z,w-.058,1.609,r()<.157?0x697381:white,29+floor(r()*4))
         panel(m,x,y+.208,z+.011,w,.096,white)
         if(j<5)for(let k of [-1,1])panel(m,x+k*w*.245,y+.894,z+.016,.039,1.611,c)
       }
     }else{
       const W=kind==='w'?1.457:kind==='N'?1.141:.808
       if(stair){
         projecting(m,x,.157,.021,d,H-.31,.21,raw?0xab9b8a:b===4?accent:0xb6c1cb,11)
         if(glazed){
           m.box(x,H+.78,-1.634,2.879,1.716,3.256,raw?0x8b7b68:slate,21)
           m.flat(x,H+1.655,-1.634,3.042,3.381,snow,3)
           panel(m,x,H+1.021,.023,1.831,.335,lead)
         }
       }
       for(let j=port?1:0;j<10;j++){
         const y=1.011+2.68*j,z=stair?.266:.074
         pane(m,x,y,z,W,1.384,r)
         if(raw)panel(m,x,y-.718,.027,d,.053,ivory)
       }
     }
   }
   if(e===door)for(let a of [-1,1]){
     panel(m,1.364*a,.772,.049,.485,.233,iron)
     for(let q=-1;q<2;q++)panel(m,1.364*a+q*.118,.785,.066,.028,.216,lead)
   }
 }
 // Oktyabrskaya 39–51. The long wall with five entry porches looks west,
 // the much taller return has its two entrances facing the north court.
 function octCourt(m,e,r){
   const {i,L,x,z,a}=e,axes=courtAxes(osm,i)
   if(axes.length){
     const grade=u=>relief.grade(x+u*cos(a),z-u*sin(a))-ground
     courtElevation(m,{osm,axes,w:L,h:H,n:floors,grade,paint:wall,accent:0x859591,variant:high?1:2,service:e===door})
     // Pale concrete panels and horizontal half-landing lights on the
     // two stair shafts. Keep the existing door axes and thresholds.
     if(high){
       for(let j=1;j<9;j++)panel(m,0,j*2.68+.277,.073,L,.046,0x8d999e)
       for(let k=1;k<11;k++)panel(m,L*(k/11-.5),.373,.062,.032,H-.651,0x9ca7ac)
       for(const [,u] of axes){
         for(let j=1;j<9;j++){
           const y=2.851+(j-1)*2.68
           panel(m,u,y-.172,.231,1.681,1.787,0xbcc5c6,11)
           panel(m,u,y+.356,.251,1.382,.671,0x98afb8,17)
           for(let s of [-1,1])panel(m,u+s*.233,y+.347,.268,.056,.684,white)
         }
       }
     }
     for(let [j,[,u]] of axes.entries()){
       if(short){
         // Small slab balcony beside each stair opening. Keep the existing
         // window behind the open parapet, never project onto the door.
         const X=u+1.91
         for(let f=1;f<5;f++){
           const y=.526+f*2.68
           const c=f===4&&j===1?0x316591:j===4&&f<4?0x4f8966:0x919ba1
           projecting(m,X,y,.016,1.746,.11,.633,ash)
           panel(m,X,y+.086,.659,1.682,.679,c,10)
           for(let s of [-1,1])m.quad([X+s*.841,y+.092,.056],[X+s*.841,y+.092,.656],[X+s*.841,y+.835,.656],[X+s*.841,y+.835,.056],c)
           m.flat(X,y+.795,.659,1.728,.097,snow)
           // Two glazed enclosures among the open parapets.
           if(j===1&&f===4||j===3&&f===3){
             panel(m,X,y+.795,.647,1.692,1.787,0xb7c5c6,17)
             for(let k=-2;k<=2;k++)panel(m,X+k*.397,y+.799,.676,.048,1.787,pearl)
             panel(m,X,y+2.529,.674,1.701,.066,pearl)
           }
         }
       }
       m.box(u,H+(high?.714:.286),-1.583,high?2.583:1.291,high?1.481:.598,1.498,ash,21)
       m.flat(u,H+(high?1.47:.61),-1.583,high?2.708:1.417,1.594,snow)
     }
     return
   }
   if(L<7){
     if(short){
       panel(m,0,.387,.042,L,H-.592,0xe1d7b5,6,1,2)
       panel(m,0,H-1.744,.069,L,.079,ash)
     }else{
       const u=i===0?-L*.247:L*.247
       projecting(m,u,.316,.044,L*.472,H-.699,.438,ash)
       for(let f=0;f<9;f++){
         panel(m,u,.891+f*2.68,.514,L*.441,1.535,white,30+f%3)
         panel(m,0,.438+f*2.68,.041,L,.046,ash)
       }
     }
     return
   }
   const bays=high?'aannnaaannnaa':'wwawwwawwaawwwawwwaw',d=L/bays.length
   for(let j=0;j<bays.length;j++){
     const u=d*(j+.5-bays.length/2),balcony=bays[j]==='a',port=e===door&&abs(u)<1.746
     if(balcony)projecting(m,u,port?3.11:.481,.048,d-.032,H-(port?3.416:.781),.419,high?0xaa9e90:pearl,11)
     for(let f=port?1:0;f<floors;f++){
       const y=.902+f*2.68
       if(balcony){
         panel(m,u,y,.493,d-.079,1.606,white,29+floor(r()*4))
         panel(m,u,y-.17,.513,d,.131,ash)
       }else pane(m,u,y,.079,bays[j]==='n'?.946:1.399,1.392,r)
     }
   }
 }
 function layout(e){
   const {L,i}=e
   const count=max(1,Math.round(L/(quay?2.611:2.572))),d=L/count
   const inner=quay&&!blue&&i===2,section=blue||i===0?6:5
   const slots=[]
   if(L>=7.7||end)for(let b=0;b<count;b++){
     const x=d*(b+.5-count/2)
     const stair=quay&&!inner&&b%section===2
     const balcony=end?count>=3&&(i===3?b===count-1:b===0):
       inner?b%5!==2:quay?b%section===1||b%section===3:
       (b%5===1||b%5===3)&&L>=10
     const type=stair?2:balcony?0:-1
     slots.push({b,x,type,w:d*(stair?.809:.929),start:e===door&&abs(x)<2.241?1:0,
       d:type===1?.851:type===2?.562:.726,c:inner?0xd5d4ce:quay?accent:end?0x465668:0x8e8982})
   }
   return {slots,count,d}
 }
 function slab(m,e,r,{slots,count,d}){
   const {i,L}=e,levels=n
   if(blue&&i===0){
     // The riverward gable carries a patch of saturated paint. Its curves
     // stand on their own, without a photographic decal.
     panel(m,0,1.82,.044,L,H-2.116,0x66adca)
     for(let k=0;k<3;k++){
       const point=(j,w)=>[L*(j/24-.5),11.388+3.86*k+sin(j*.228+k*.37)*3.16+w,.063+.007*k]
       for(let j=0;j<24;j++)m.quad(point(j,0),point(j+1,0),point(j+1,2.224),point(j,2.224),[white,0x3684ad,0xd95141][k])
     }
   }
   if(blue&&i===1){
     for(let q=1;q<=count;q++){
       panel(m,(q-.5-count/2)*d,H-.581,.056,d-.136,.236,iron)
     }
   }
   if(end&&i===3){
     // White cap over the dark glazed bays at the street corner.
     panel(m,0,H-1.046,.044,L,1.135,0xe5e7e5,6)
     panel(m,0,H+.071,.059,L,.111,0x81929c)
     for(let j=1;j<levels;j++)panel(m,0,j*2.68+.362,.029,L,.089,0xabb3b5)
   }
   if(end&&i===5){
     // East service face of No. 53, looking into the passage to No. 55.
     for(let j=1;j<5;j++)panel(m,L*(j/5-.5),.35,.032,.037,H-.561,ash)
     for(let j=0;j<11;j++)panel(m,0,.376+j*2.68,.031,L,.042,ash)
     projecting(m,-L*.471,.284,.017,.372,H-.554,.171,0xba7451,11)
   }
   for(const slot of slots){
     const {x,b,type}=slot
     if(end&&b===count-1&&[0,3,4,5].includes(i)){
       const u=i===3?x-d:x
       projecting(m,u,.226,.025,d*.777,H+.462,.289,0xc57750,11)
       for(let f=0;f<levels;f++){
         if(e===door&&!f&&abs(u)<1.76)continue
         pane(m,u,f*2.68+.967,.365,.718,1.44,r)
       }
       if(i!==3)continue
     }
     if(end&&i===3&&b===count-2)continue
     if(quay&&!blue&&i===2&&type<0){
       panel(m,x,.383,.044,d,H-.543,site==='mint'?wall:accent,11,1,7)
       projecting(m,x,H,-1.92,d-.143,1.211,1.778,lead,11)
       m.flat(x,H+1.232,-1.021,d+.082,1.921,snow,3)
     }
     if(quay&&type>=0){
       panel(m,x,.464,.033,d,H-.676,accent,11,1,7)
     }
     if(type===2){
       bay(m,slot,r)
       projecting(m,x,H,-1.621,d*.947,1.662,1.576,accent,11)
       m.flat(x,H+1.689,-.867,d+.076,1.853,snow,3)
     }else if(type>=0){
       bay(m,slot,r)
       if(site==='mint'&&i===2)for(let f=slot.start;f<10;f++){
         panel(m,x,.956+2.68*f,slot.d-.021,slot.w,.198,r()>.18?accent:ash)
       }
     }else{
       for(let l=0;l<levels;l++){
         if(e===door&&!l&&abs(x)<1.789)continue
         const y=.947+2.68*l
         const w=quay&&!blue&&i===2?1.071:min(d*.77,1.591)
         pane(m,x,y,.077,w,1.428,r)
       }
     }
   }
 }
 // Cached local layout. The near mesh may stream in before the full wall
 // or survive a round trip, so it must never depend on other jobs running.
 function closeBay(m,{x,w,type,start,d,c}){
   for(let f=start;f<min(n,7);f++){
     const y=.318+2.68*f
     if(type===2){
       for(let j=0;j<4;j++){
         const a=y+.55+j*.607
         m.flat(x,a+.131,d-.019,w*.941,.126,pearl)
         panel(m,x,a+.046,d+.044,w*.935,.087,blue&&f>=5?0xd4e3ec:c)
       }
     }else{
       for(let j of [-1,1])panel(m,x+j*w*.25,y+.909,d-.037,.044,1.618,pearl)
       panel(m,x,y+2.088,d-.034,w*.943,.043,white)
       m.flat(x,y+.924,d-.037,w,.137,snow)
     }
   }
 }
 if(copper)copperRoof()
 if(garden)gardenRoof()
 for(const e of edges){
   if(garage&&e.i<4)continue
   const bays=housing||pav||rotunda||copper||garden||market||kiosk||garage||turret||twin||spar||long?null:layout(e)
   job(e,m=>{
     const r=rng((osm+e.i*73)%1034179)
     shell(m,e)
     if(rotunda)riverTower(m,e,r)
     else if(garage)garageWall(m,e)
     else if(spar)cornerShop(m,e)
     else if(twin)brickTower(m,e,r)
     else if(turret)manor(m,e,r)
     else if(long)longHouse(m,e,r)
     else if(copper)riverHouses(m,e,r)
     else if(garden)nursery(m,e,r)
     else if(market||kiosk)trade(m,e)
     else if(pav)pavlova(m,e,r)
     else if(housing)octCourt(m,e,r)
     else slab(m,e,r,bays)
   })
   if(bays){
     const details=bays.slots.filter(a=>a.type===0||a.type===2)
     if(details.length)job(e,m=>details.forEach(a=>closeBay(m,a)),true)
   }
   if(e===door&&!rotunda&&!garage&&!(housing&&e.i===1)){
     job(e,m=>{
       m.shadow(0,.039,.368,3.96,2.46)
       for(let s of [-1,1]){
         m.box(s*.131,1.168,.294,.037,.399,.051,gold)
         for(let y of [.991,1.352])m.box(s*.131,y,.264,.039,.044,.094,ash)
       }
       m.box(-1.09,1.335,.178,.156,.318,.142,iron)
       panel(m,-1.09,1.365,.254,.105,.041,0xe8a451,-1)
       for(let i=0;i<4;i++)panel(m,-1.09,1.251+.026*i,.253,.096,.012,ash)
       if(!market&&!kiosk)m.glow(0,2.326,1.123,.526,0xffc680)
     },true)
   }
 }
 return true
}
