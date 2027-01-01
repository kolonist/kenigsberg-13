'use strict'
// Old Pregolya, southern quays, Kneiphof stalls and the ends of the
// adjoining streets. The survey is keyed by OSM way in survey/lowbank.json.
// Each elevation runs from the second vertex towards the first, +Z outside.
const lowbank=(()=>{
 const snow=0xdadfe2,white=0xf5f2e8,ivory=0xe6d6b7,iron=0x32383d,lead=0x545e68,
  zinc=0x9fa7a9,glass=0x5c7686,wood=0x603e2b,red=0x963c2b,rust=0xb46243,gold=0xdcae62
 function panel(m,x,y,z,w,h,col,t=0,u=1,v=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,t,u,v)
 }
 // Fascia open to the supporting wall. Only the exposed faces are needed.
 function lip(m,x,y,z,w,h,d,c,t=0){
  panel(m,x,y,z+d,w,h,c,t,w/3,h/3)
  m.flat(x,y+h,z+d/2,w,d,tint(c,1.08))
  m.flat(x,y,z+d/2,w,d,tint(c,.6))
  for(let X of [x-w/2,x+w/2])m.quad([X,y,z],[X,y,z+d],[X,y+h,z+d],[X,y+h,z],tint(c,.7))
 }
 function circle(m,x,y,z,r,c,count=14){
  const pt=i=>[x+r*cos(2*PI*i/count),y+r*sin(2*PI*i/count),z]
  for(let i=0;i<count;i++)m.tri(pt(i),pt(i+1),[x,y,z],c)
 }
 function strip(m,x,y,z,w,h,k,c=iron,color=0xcad3d8){
  panel(m,x,y,z,w,h,color,17,max(1,Math.round(w/2.5)),1)
  for(let j=0;j<=k;j++)panel(m,x+(j/k-.5)*w,y,z+.016,.052,h,c)
  for(let v of [0,h*.724,h-.051])panel(m,x,y+v,z+.021,w,.051,c)
 }
 function front(m,x,y,z,w,c=iron,clear=true,h=2.14){
  lip(m,x,y,z,w,h,.102,c)
  const X=w*.225,Z=z+.13
  for(let s of [-1,1]){
   panel(m,x+X*s,y+.104,Z,w*.413,h-.205,clear?0xb7c7cc:tint(c,1.42),clear?17:10)
   for(let v of [.158,.76,h-.357])panel(m,x+X*s,y+v,Z+.018,w*.423,.056,c)
   m.box(x+s*.115,y+1.013,Z+.052,.033,.438,.065,clear?gold:zinc)
  }
  m.tread(x,y+.017,z+.174,w+.17,.115,.347,zinc,21)
 }
 function survey(ctx,osm,k,n,p,t){
  const special=district.doors[k],edges=[],throughBays=osm===601588938
  const hull=n*(k==='market'?4.12:n===1?3.62:2.68)+.34
  ctx.corners(p,(x,z,u,v,L,b)=>{
   if(!throughBays)ctx.lineWall(x,z,u,v,.063,hull)
   const a=b+PI,X=(x+u)/2,Z=(z+v)/2
   const at=(d=0,r=0)=>[X+cos(a)*d+sin(a)*r,Z-sin(a)*d+cos(a)*r]
   const job=(fn,d=0,near=false)=>ctx.job(...at(d),fn,near,a,g)
   const level=d=>relief.grade(...at(d))-g
   edges.push({x:X,z:Z,a,L,i:edges.length,at,level,job})
  },true)
  const main=edges.reduce((a,b)=>a.L>=b.L?a:b)
  const entry=special||[main.x,main.z,main.a],g=relief.grade(...entry)
  // Six former locked prompts pointed inside adjoining premises. Keep
  // each on its original building, facing a free street or a yard.
  const exposed={90681649:1,132692411:3,146462925:1,133035100:0,133035121:2,238150714:1}
  const door=!special&&!throughBays&&main.L>5.5?edges[exposed[osm]]||main:null
  if(door){
   const {x,z,a}=door
   ctx.spot(x+sin(a)*.47,z+cos(a)*.47,'locked',undefined,a)
   if(rng(osm%1327339)()<.59)ctx.light(x+sin(a),2.7,z+cos(a),4.5,0xc08d60)
  }
  // Standing-seam, tile and flat roofs use the same watertight top below.
  function shell(H,c,texture=6,base=lead,cap=zinc){
   const top=t.length?t:p.length===8?[...p.slice(0,6),...p.slice(4),p[0],p[1]]:p
   const pt=i=>[top[i],H,top[i+1]]
   ctx.job(...main.at(0,-2),m=>{
    m.at()
    for(let i=0;i+5<top.length;i+=6)m.tri(pt(i),pt(i+2),pt(i+4),snow,3)
   },false,0,g)
   for(const e of edges){
    const {L,job,level}=e,N=Math.ceil(L/18),w=L/N
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,lo=min(0,level(x),level(x-w/2),level(x+w/2))-.43
     const scale=texture===7?2.45:texture===8?1.83:5.7
     job(m=>{
      panel(m,0,lo,0,w+.006,H-lo,c,texture,w/scale,(H-lo)/scale)
      if(base)panel(m,0,lo,.012,w,.388-lo,base,21,w/2.8,.46)
      if(cap){
       panel(m,0,H-.139,.075,w,.145,cap)
       m.flat(0,H+.019,.011,w+.025,.229,snow,3)
      }
     },x)
    }
   }
  }
  // Keep the entire walkable portal, its trigger and the curved glass wall
  // on the game's existing datum, independently from the new elevations.
  function visit(){
   const [x,z,a]=special
   const at=(u,h)=>[x+cos(a)*u+sin(a)*h,z-sin(a)*u+cos(a)*h]
   if(k==='school'){
    for(let i of [-1,1])ctx.lineWall(...at(i*1.32,.15),...at(i*1.32,1.52),.08,1.2)
    ctx.lineWall(...at(-1.32,.65),...at(1.32,.65),.14,2)
    ctx.job(x,z,m=>entranceModel(m,'school',true),false,a,g)
   }else{
    ctx.lineWall(...at(-6.76,.66),...at(6.76,.66),.12,3.8)
    for(let i=1;i<marketGlass.length;i++)ctx.lineWall(...at(...marketGlass[i-1]),...at(...marketGlass[i]),.12,9.3)
    for(let u of [-6.15,-2.36,2.36,6.15])ctx.wall(...at(u,2.65),.43,.43,3.8)
    ctx.job(x,z,marketFacade,false,a,g)
   }
   ctx.spot(...at(0,k==='market'?1.12:.56),'enter',k,a)
   ctx.light(x+sin(a),2.5,z+cos(a),7,0xffcf96)
  }
  return {ctx,osm,n,p,g,entry,main,edges,door,shell,visit}
 }

 // Four brick storeys on a tapered parcel. The centre has five oculi
 // under a separate gable. The door does not lie on the centre line.
 function academy({edges,p,shell,visit,ctx,g,entry}){
  const H=10.72,brick=0xad5439,clay=0x9a4933,stone=0xf0d6a5,slate=0x66515a
  shell(H,brick,7,null,null)
  visit()
  function sash(m,x,y,w,h,lit=false,z=.041){
   panel(m,x,y-.044,z,w+.117,h+.131,0x522f2a)
   panel(m,x,y,z+.016,w,h,white)
   panel(m,x,y+.069,z+.036,w-.094,h-.116,lit?0xdaac70:0x435566,10)
   panel(m,x,y+.047,z+.046,.051,h-.083,white)
   panel(m,x,y+h*.695,z+.054,w,.061,white)
   lip(m,x,y-.094,z,w+.156,.09,.148,ivory)
   m.flat(x,y+.017,z+.096,w+.18,.187,snow,3)
  }
  function roundhead(m,x,y,z,w,h,col){
   const pt=i=>[x+w*cos(i*PI/10)/2,y+h*sin(i*PI/10),z]
   for(let j=0;j<10;j++)m.tri(pt(j),pt(j+1),[x,y-.017,z],col)
  }
  edges[1].job(m=>{
   const w=edges[1].L/13
   panel(m,0,-.415,.013,16.75,1.138,0x673d33,7,6.65,.427)
   for(let i=-6;i<=6;i++){
    const x=i*w,c=abs(i)<=2,top=c?9.597:7.817
    if(i!==-2&&i!==-1){
     const u=x+.061
     sash(m,u,.978,.755,1.527,false,.049)
     roundhead(m,u,2.496,.077,.788,.124,white)
     roundhead(m,u,2.457,.093,.666,.104,0x455362)
     roundhead(m,u,.283,.027,.811,.211,stone)
     panel(m,u,.072,.036,.741,.189,iron)
     roundhead(m,u,.253,.039,.741,.195,iron)
     for(let q=-2;q<=2;q++)panel(m,u+q*.134,.081,.052,.026,.325-.021*q*q,zinc)
     panel(m,u,.19,.055,.738,.024,zinc)
    }
    // Three courses of stepped corbelling at the edge of each recessed bay.
    for(let k=0;k<3;k++){
      lip(m,x-w*.5,5.973-.099*k,.151,.323-.035*k,.077,.066,clay,7)
    }
    const a=top-.443
    panel(m,x,3.124,.016,w-.271,a-3.116,clay,7,.38,2.1)
    roundhead(m,x,a,.018,w-.278,.395,0x803926)
    for(let s of [-1,0,1]){
     panel(m,x+s*.255,4.832,.024,.139,.895,stone)
     if(c)panel(m,x+s*.255,7.208,.024,.134,.876,stone)
    }
    panel(m,x,3.213,.022,.733,.266,stone)
    for(let j=0;j<2;j++){
     const y=3.595+2.251*j
     sash(m,x,y,.729,1.329,i===-4&&j===1,.039)
     roundhead(m,x,y+1.303,.075,.735,.116,white)
     roundhead(m,x,y+1.256,.088,.631,.092,0x5b626a)
    }
    if(c){
     circle(m,x,8.595,.049,.366,stone)
     circle(m,x,8.595,.061,.274,glass)
     panel(m,x,8.315,.081,.062,.56,white)
     panel(m,x,8.605,.081,.565,.046,white)
    }
    lip(m,x-w*.5,3.138,.029,.238,top-3.13,.134,brick,7)
    for(let j=0;j<3;j++)panel(m,x-w*.5,a-.137*j,.172,.252+j*.039,.071,red)
    if(i<6)panel(m,x,top-.073,.166,.369,.202,stone)
   }
   for(let y of [2.841,3.054])lip(m,0,y,.033,16.782,.113,.169,y>3?brick:slate)
   for(let s of [-1,1]){
    const x=s*4.5*w
    lip(m,x,7.944,.038,w*4,.103,.153,slate)
    panel(m,x,8.047,.062,w*3.823,2.421,stone)
    for(let i of [-1.77,0,1.77])lip(m,x+i*w,8.035,.069,.226,2.564,.089,brick,7)
    for(let i of [-1.198,-.681,.681,1.198])sash(m,x+i*w,8.672,.407,.848,false,.096)
    m.beam([s*8.199,.178,.225],[s*8.199,H,.225],.105,slate)
    m.beam([s*3.253,3.19,.223],[s*3.253,H+.866,.223],.087,slate)
   }
   // Higher central attic and short transverse ridge.
   const B=w*2.52,Y=11.687
   panel(m,0,9.842,.099,B*2,Y-9.83,stone)
   m.tri([-B,Y,.098],[B,Y,.098],[0,Y+.669,.098],stone)
   for(let i of [-2.46,-1.5,-.5,.5,1.5,2.46]){
    lip(m,i*w,9.7,.107,.194,Y-9.73+(1-abs(i)/2.52)*.632,.089,brick,7)
   }
   sash(m,0,10.451,.562,.867,false,.132)
   lip(m,0,9.656,.068,B*2,.174,.18,red,7)
   for(let s of [-1,1]){
    m.quad([s*B,H,0],[s*B,Y,0],[s*B,Y,-3.66],[s*B,H,-3.66],brick,7)
    m.quad([s*(B+.11),Y,.325],[0,Y+.697,.325],[0,Y+.697,-3.67],[s*(B+.11),Y,-3.67],red,25,1.689,1.47)
    m.beam([s*(B+.117),Y,.318],[0,Y+.687,.318],.143,red)
    m.beam([s*(B+.117),Y+.101,.318],[0,Y+.788,.318],.07,snow)
   }
   m.tri([-B,Y,-3.66],[B,Y,-3.66],[0,Y+.669,-3.66],red)
   panel(m,0,H,-3.658,2*B,Y-H,brick,7)
  })
  // The main roof gets wider towards the fire escape. The eaves meet
  // both actual cornice lines instead of overshooting the narrow north end.
  ctx.job(...entry.slice(0,2),m=>{
   m.at()
   const v=i=>[p[2*i],H,p[2*i+1]],ridge=(i,j,y)=>[(v(i)[0]+v(j)[0])/2,y,(v(i)[2]+v(j)[2])/2]
   const A=ridge(0,1,H+1.113),B=ridge(2,3,H+1.113)
   m.quad(v(1),v(2),B,A,0xae4334,25,7,1.836)
   m.quad(v(0),v(3),B,A,0x984032,25,7,1.83)
   m.beam(A,B,.183,0x973e33)
   for(const [i,j,u] of [[0,1,A],[2,3,B]]){
    m.tri(v(i),v(j),u,brick,7)
    for(const k of [i,j])m.beam(v(k),u,.173,red)
   }
  },false,0,g)
  for(const {i,L,job} of edges){
   if(i===1)continue
   job(m=>{
    panel(m,0,-.4,.015,L,1.073,0x6a483d,7,L/2,.389)
    lip(m,0,H-.244,.021,L,.178,.198,red)
    if(i===3){
     for(let j=0;j<10;j++){
      const x=(j-4.5)*L/10
      for(let f=0;f<4;f++)sash(m,x,.938+2.473*f,.786,1.375,j===7&&f===1)
     }
     for(const x of [-7.93,-1.37,7.91])m.box(x,5.374,.158,.087,10.682,.094,slate)
     return
    }
    panel(m,0,.697,.033,L,H-.982,0xb25841,6,L/4,2.89)
    if(i===0)return
    // A locked grille under the sheared lower flight.
    m.guard(-.49,.47,2.38,.83)
    for(let u of [-1.69,.67])m.box(u,1.05,.82,.078,2.1,.078,iron)
    for(let q=0;q<19;q++)m.box(-1.6+q*.122,.947,.822,.028,1.779,.027,iron)
    for(let y of [.146,1.788,1.912])m.box(-.51,y,.82,2.411,.063,.078,iron)
    m.beam([-1.661,.166,.872],[.674,1.755,.872],.077,red)
    for(let j=0;j<3;j++){
     const s=j===1?-1:1,x=s*1.751,y=.026+j*2.66
     lip(m,x,y+2.617,.068,1.98,.094,.544,red)
     panel(m,x,y+2.721,.082,.808,1.863,white)
     panel(m,x,y+2.848,.102,.698,1.673,glass,16)
     for(let r=j?0:8;r<14;r++){
      const u=(r-6.5)*.242*s,Y=y+(r+1)*.19
      m.flat(u,Y,.346,.253,.541,red)
      panel(m,u,Y,.598,.034,.754,red)
     }
     for(let off of [.054,.795])m.beam([j?-1.606*s:.262,y+off+(j?0:1.55),.611],[1.618*s,y+off+2.66,.611],.075,red)
     for(let r=0;r<=10;r++)panel(m,x+(r-5)*.193,y+2.671,.617,.032,.803,red)
     m.box(x,y+3.46,.617,2,.055,.066,red)
    }
   })
  }
 }

 // Solnechny 1, the blue-grey envelope before the refurbishment. Both
 // long sides reveal a triangular field of brick wider at pavement level.
 function victoria({edges,shell,visit}){
  const H=8.67,steel=0xc0c7ca,brick=0xb8583f
  shell(H,steel,10,0x73777c,zinc)
  visit()
  for(let i of [0,15]){
   const {L,job}=edges[i],w=L/2,s=i===0?-1:1,cut=w-(i===0?13.12:10.45)
   job(m=>{
    m.quad([s*w,-.2,.032],[s*cut,-.2,.032],[s*cut,3.54,.032],[s*w,7.37,.032],brick,7,5.88,3.41)
    m.beam([s*w,7.37,.078],[s*cut,3.54,.078],.119,zinc)
    m.box(s*cut,1.746,.046,.16,3.62,.128,zinc)
    for(let x=-w+.9;x<w;x+=1.229){
     const y=x*s>cut?3.563+3.83*(x*s-cut)/(w-cut):.17
     panel(m,x,y,.016,.018,H-y-.125,0x969da4)
    }
    for(let x of [-w*.81,-w*.31,.07*w,w*.69]){
     m.box(x,H-.911,.116,.391,.181,.252,iron)
     panel(m,x,H-1.026,.256,.269,.085,0xbbc5c6)
    }
    for(let x of [s*(cut+2),-s*6])lip(m,x,4.496,.046,.47,.334,.291,0xadb4b5,10)
    if(i===0){
     front(m,4.31,.04,.05,1.624,0xa0a6ae,false,1.997)
     m.label(s*cut+.879,2.088,.044,1.19,.401,'СОЛНЕЧНЫЙ  1','#f6f1e8','#254168')
     for(let X of [-2.45,3.45]){
      const P=[X,H+.741,-.017]
      m.beam([X,H,-.66],P,.074,iron)
      m.beam([X,H,-.77],[X,H+.645,-.36],.068,zinc)
      circle(m,X,H+.774,.012,.31,zinc)
      circle(m,X,H+.774,.025,.256,steel)
      m.beam(P,[X,H+.641,.374],.031,lead)
     }
    }
   })
  }
  // Facing the gymnasium the metal cladding steps back to two loading bays.
  // Axial exhaust fans at two levels and twin flues above the cold store.
  for(let i of [16,17,18]){
   const {L,job}=edges[i]
   job(m=>{
    const fans=i===17?2:i===16?4:6,w=i===18?1.07:.924,f=i===18?-4.198:0
    const Y=i===18?4.331:6.83
    lip(m,f,Y-.088,.017,w*fans+.42,.114,.613,lead)
    for(let j=0;j<fans;j++){
     const x=f+w*(j-(fans-1)/2)
     lip(m,x,Y,.041,w-.084,.729,.492,white,10)
     circle(m,x,Y+.391,.548,.276,iron,10)
     circle(m,x,Y+.391,.554,.207,lead,10)
     for(let v of [-.114,0,.114])panel(m,x,Y+.375+v,.561,.459,.028,zinc)
    }
    if(i===17)return
    for(let x=-L/2+.72;x<L/2;x+=1.126)panel(m,x,.432,.018,.02,H-.66,zinc)
    if(i===16){
     front(m,-1.82,.031,.023,1.27,zinc,false)
     for(let x of [-3.6,2.1])panel(m,x,3.226,.016,1.334,1.209,0x89bdb6,16)
     return
    }
    for(let x of [2.41,5.86]){
     lip(m,x,.077,.049,3.267,3.459,.114,iron)
     panel(m,x,.18,.182,2.875,3.22,0x66534f,10)
     for(let j=0;j<15;j++)panel(m,x,.26+j*.204,.201,2.874,.028,0x3e3836)
     for(let s of [-1,1])m.box(x+s*1.596,.534,.207,.149,1.059,.26,gold)
    }
    lip(m,4.167,4.042,.016,8.17,.154,1.247,lead)
    m.flat(4.167,4.219,.615,8.176,1.353,snow,3)
    for(let X of [1.73,6.422]){
     m.beam([X,5.338,.044],[X,4.095,1.12],.052,lead)
     panel(m,X,5.724,.061,1.264,1.58,zinc,16)
    }
    for(let x of [-6.4,-5.806]){
     m.cone(x,3.738,.267,.18,.18,4.216,zinc,7,10)
     m.beam([x,7.937,.267],[x,8.238,-.644],.29,zinc)
    }
    for(let x of [-.374,.229]){
     m.cone(x,6.162,.204,.086,.086,4.062,lead,7)
     for(let y of [8.14,9.92])m.cone(x,y,.204,.131,.131,.104,zinc,7)
    }
   })
  }
 }

 // Individual shutters, goods and box office on the Kneiphof retail row.
 function booths({edges,shell,door,osm},kind){
  const pale=kind==='cash',round=kind==='cafe',dark=0x2d3034,birch=0xd4b68f
  const C=pale?birch:dark,H=kind==='counter'?2.83:kind==='quay'?2.89:3.22
  shell(H,C,8,null,null)
  for(const e of edges){
   const {i,L,job,level}=e
   const left=round&&(i===1||i===2||i===3)
   const shelf=kind==='row'&&i===0,sign=({
    cash:{3:'КАССА / TICKETS'},cakes:{4:'BREAD    ДЕСЕРТЫ    COFFEE',5:'ХЛЕБ    DESSERTS    КОФЕ'},
    cafe:{2:'КУХНЯ ДЕ ПРУСС',8:'ПОДАРКИ'},corner:{2:'МУЗЕЙНАЯ ЛАВКА'}
   }[kind]||{})[i]
   const lit=({
    cash:[3],cakes:[0,1,4,5],cafe:[0,1,2,3,6,8],corner:[1,2,3],news:[1,2,3],
    row:[0],counter:[0,2],quay:[2]
   })[kind].includes(i)
   const skin=left?0xe5c59a:pale?birch:C
   const y=level(0),T=H-.756
   job(m=>{
    lip(m,0,T,.013,L+.034,H-T,.129,skin,8)
    for(let x=-L/2+.065;x<L/2;x+=.133)panel(m,x,T,.15,.014,H-T,tint(skin,.77))
    m.flat(0,H+.019,.039,L+.103,.336,snow,3)
    if(!lit){
     if(pale||kind==='quay'||kind==='counter'){
      const N=Math.ceil(L/.57),w=L/N
      for(let j=0;j<N;j++){
       const x=w*(j+.5-N/2),k=tint(skin,j%2?.673:1.415)
       for(let s of [-1,1])for(let f=0;f<15;f++){
        const Y=T-.16*(f+1),B=x+s*w/2
        m.quad([x,Y,.022],[B,Y+.119,.022],[B,Y+.163,.022],[x,Y+.044,.022],k)
       }
      }
     }else for(let u=-L/2+.095;u<L/2;u+=.122)panel(m,u,y,.024,.029,T-y,0x161b1f)
     return
    }
    const N=shelf?5:1,w=L/N
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,A=shelf?w-.447:w-.122
     const showcase=shelf||kind==='cakes'&&i!==5||kind==='counter'||round&&i===8
     panel(m,x,y+.067,.037,A,T-y-.081,tint(0xa6b8bf,.83+.14*cos(j*2.85)),17)
     const bars=shelf?2:max(1,Math.round(A/.937))
     for(let q=0;q<=bars;q++)m.box(x+(q/bars-.5)*A,(T+y)*.5,.075,.059,T-y,.098,iron)
     lip(m,x,y+.018,.031,w,.09,.158,iron)
     if(showcase){
      const R=rng(osm+371*j+12*i)
      for(let f=0;f<3;f++){
       const u=y+.375+f*.497,N=Math.ceil(A/.252)
       panel(m,x,u,.079,A-.123,.459,0x3f3330)
       for(let v=0;v<N;v++){
        const s=x+A*(v+.5-N/2)/N
        const c=[0xbd6942,0xd09559,0x896148,0xc0ad8e,0x4b7f83][floor(R()*5)]
        panel(m,s,u+.036,.093,(.43+R()*.33)*A/N,.189+R()*.216,c)
        panel(m,s,u+.081,.098,.066,.094,ivory)
       }
       lip(m,x,u,.094,A,.061,.063,wood)
      }
      lip(m,x,y+1.049,.081,A+.081,.094,.291,0x764d36,8)
      m.guard(x,.21,A+.063,.352,1.34)
     }
     if(shelf){
      const text=['СУВЕНИРЫ','GIFTS','COFFEE','SOUVENIR','GESCHENKE'][j]
      m.label(x,T+.297,.164,w*.798,.325,text,'#efe8d9','#282a2d')
      for(let k=0;k<12;k++)for(let s of [-1,1]){
       const u=x-.5*w,v=y+.21+k*.177
       m.quad([u,v,.044],[u+.205*s,v+.181,.044],[u+.205*s,v+.268,.044],[u,v+.087,.044],0x41474c)
      }
     }
    }
    if(sign)m.label(0,T+.296,.166,min(L*.947,3.051),.331,sign,pale||left?'#302f2a':'#eee8df',left?'#e5c59a':pale?'#d2b58e':'#26292f')
    if(kind==='cakes'&&sign){
     for(let q=1;q<5;q++)panel(m,(q/5-.5)*L,T+.031,.158,.031,.674,0x15181c)
     panel(m,0,T-.041,.161,L,.041,0x202428)
    }
    if(pale||shelf){
     // Dark frames and a continuous transom unite the winter retail row.
     panel(m,0,T-.244,.143,L-.081,.057,0x24333f)
     for(let k=0;k<=(shelf?5:3);k++){
      const x=L*(k/(shelf?5:3)-.5)
      panel(m,x,y+.069,.143,.078,T-y-.092,0x24333f)
     }
    }
    if(kind==='news'&&i===3){
     // Set-back display by the office and a full-height slatted return.
     lip(m,1.3,y+.072,.069,1.709,T-y-.068,.099,0x292a29,8)
     for(let j=0;j<17;j++)panel(m,.509+j*.097,y+.073,.184,.023,T-y-.069,0x101719)
     m.beam([-1.872,y+.201,.092],[-1.222,T-.057,.094],.053,iron)
     for(let r=0;r<4;r++)panel(m,-1.288,.702+r*.398,.098,.917,.056,wood)
     panel(m,-.087,.796,.137,.706,.975,ivory)
     for(let r=0;r<7;r++)panel(m,-.093,1.563-r*.091,.156,r%4?.523:.413,.029,lead)
    }
    if(kind==='corner'&&i===2){
     circle(m,.669,1.656,.157,.444,0xe9e9de,18)
     m.label(.669,1.503,.184,.618,.134,'В СОБОРЕ','#39393d','#e9e9de')
     for(let s of [-1,1]){
      const u=.668+.117*s
      m.tri([u-.06,1.816,.174],[u+.056,1.816,.174],[u,1.972,.174],0x383936)
      panel(m,u,1.646,.174,.098,.171,0x383936)
      panel(m,u,1.729,.181,.036,.058,ivory)
     }
     panel(m,.668,1.646,.175,.238,.124,0x383936)
     m.tri([.571,1.757,.178],[.767,1.757,.178],[.668,1.846,.178],0x383936)
     for(let r=0;r<5;r++){
      const X=-1.263+.257*r
      m.tri([X,.257,.136],[X-.172,.539+r*.129,.136],[X+.098,.567+r*.125,.136],0x52654e)
      circle(m,X,.567+r*.128,.153,.117,[0xaf3435,0xc9794f,0xe2c37b][r%3],7)
     }
    }
    if(kind==='counter'&&i===2){
     m.label(-1.082,T+.296,.166,1.727,.293,'ЕДА / FOOD','#eee8df','#26292f')
     m.label(1.082,T+.296,.166,1.784,.293,'ПОДАРКИ','#eee8df','#26292f')
    }
    if(pale){
     for(let u of [-.985,1.072]){
      panel(m,u,1.344,.15,.328,.277,0x952f24)
      for(let j=0;j<3;j++)panel(m,u,1.384+.071*j,.159,.24,.021,white)
      circle(m,u+.238,1.269,.166,.067,0x86ba45)
     }
    }
    if(left&&i===2||pale||kind==='cakes'&&i===5){
     lip(m,0,T-.053,.064,1.246,.041,.063,0xffcf8a)
     m.glow(0,T-.089,.226,.615,0xd79c62)
    }
   })
   if(e===door)job(m=>front(m,0,y,.177,1.391,dark,lit,2.117))
  }
  if(round){
   const e=edges[2]
   // Cylindrical return above the folding cafe doors, divided into
   // narrow timber staves. Leave a flat patch across the readable sign.
   e.job(m=>{
    const pt=(a,y)=>[1.893*sin(a),y,1.893*cos(a)-1.65]
    for(let s of [-1,1])for(let j=0;j<12;j++){
     const a=s*(.448+j*.085),b=a+.085*s
     m.quad(pt(a,2.474),pt(b,2.474),pt(b,H),pt(a,H),tint(0xe5c59a,.94+.061*cos(3*j)),8)
     m.quad(pt(a,2.451),pt(b,2.451),pt(b,2.474),pt(a,2.474),iron)
     m.quad(pt(a,H+.008),pt(b,H+.008),[0,H+.008,-1.69],[0,H+.008,-1.601],snow,3)
    }
   })
  }
 }
 function facilities({edges,shell}){
  // The actual public convenience at Kant 1B has a brick enclosure and
  // a narrow roof lantern visible above it, with a vent stack to the east.
  const H=2.816
  shell(H,0xbe6340,7,0x64554c,0x7e4134)
  for(let i of [3,9])edges[i].job(m=>{
   m.quad([-2.351,H,.102],[2.351,H,.102],[2.351,H+.873,-2.523],[-2.351,H+.873,-2.523],0x909ca1,10,2.56,1.54)
   for(let j=-3;j<=3;j++)m.beam([j*.783,H,.111],[j*.783,H+.912,-2.523],.08,red)
   for(let s of [-1,1]){
    m.tri([s*2.308,H,.092],[s*2.308,H,-2.534],[s*2.308,H+.869,-2.534],rust,7)
    m.box(s*2.141,1.371,.136,.096,2.779,.117,wood)
   }
  })
  for(let i of [0,6])edges[i].job(m=>{
   if(i===0){
    // Double pointed arch seen from the monument.
    for(let s of [-1,1]){
     const arch=(v,w,z)=>[s*w*cos(v*PI*.5),1.284+1.991*sin(v*PI*.5),z]
     lip(m,s*1.168,.031,.06,.212,1.284,.247,rust,7)
     panel(m,s*.536,.055,.046,1.076,1.331,wood,8)
     for(let j=0;j<10;j++){
      const v=j*.1,u=v+.1
      m.quad(arch(v,1.16,.045),arch(u,1.16,.045),[0,1.23,.045],[s*.912,1.23,.045],wood,8)
      m.quad(arch(v,1.206,.296),arch(u,1.206,.296),arch(u,1.206,-.553),arch(v,1.206,-.553),0x6a6865)
      m.beam(arch(v,1.206,.311),arch(u,1.206,.311),.152,rust)
      m.beam(arch(v,1.047,.209),arch(u,1.047,.209),.074,0xd78b62)
     }
    }
   }
   front(m,0,0,.064,1.232,wood,false,1.954)
   if(i===0){
    for(let s of [-1,1])panel(m,s*.637,.083,.204,.039,1.955,0xe6b458)
    panel(m,0,2.033,.207,1.322,.044,0xe6b458)
   }
   m.label(0,2.121,.189,.556,.281,'WC')
  })
  edges[7].job(m=>{
   m.cone(.243,2.813,-.712,.136,.139,.894,lead,8,10)
   m.cone(.243,3.704,-.712,.248,.082,.146,zinc,8)
   m.box(.563,1.368,.104,.085,2.794,.108,0x54352a)
  })
  // The clipped conifers are part of the narrow border facing the square.
  // Stay virtually flush with the wall so the aisle remains unobstructed.
  edges[9].job(m=>{
   const R=rng(571116093)
   m.tread(-.16,.119,.133,3.634,.163,.418,lead,21)
   m.flat(-.161,.207,.132,3.706,.443,snow)
   for(let j=0;j<4;j++){
    const X=-1.408+.852*j,h=3.052+.539*R()
    // Overlapping rows of short, spreading branches around a tapered core.
    for(let r=0;r<10;r++){
     const t=r*.1,y=.24+t*h,w=.418*(1-.899*t*t),turn=r*.432
     const at=(a,q,p)=>[X+q*w*cos(a),p,.055+q*w*sin(a)*.861]
     for(let k=0;k<8;k++){
      const a=turn+PI*k/4,b=a+PI/4,mid=(a+b)*.5
      const Y=y+h*(r===9?.124:.191),q=r===9?0:.435
      const tip=at(mid,1.081+R()*.132,y+.039*R())
      const c=tint(0x405445,.761+t*.452+R()*.346)
      m.quad(at(a,.883,y+.078),tip,at(mid,q,Y),at(a,q,Y),c)
      m.quad(tip,at(b,.883,y+.078),at(b,q,Y),at(mid,q,Y),tint(c,.87))
      if(R()<.284)m.tri(at(a,.628,y+.216),at(mid,.922,y+.121),at(mid,.724,y+.231),0x8d9996)
     }
    }
   }
  })
 }

 function pane(m,x,y,z,w,h,tex=30,c=white){
  panel(m,x,y-.044,z,w+.096,h+.097,0x443f3d)
  panel(m,x,y,z+.016,w,h,c,tex)
  if(y<5.4){
   m.flat(x,y,z+.072,w+.153,.175,snow,3)
   panel(m,x,y-.052,z+.159,w+.158,.058,zinc)
  }
 }
 function hip(m,L,D,y,rise,c,inset=.3){
  const w=L/2+.102,d=D/2,b=w-min(w*.916,D*inset)
  for(const s of [-1,1]){
   const z=-d+(d+.131)*s
   m.quad([-w,y,z],[w,y,z],[b,y+rise,-d],[-b,y+rise,-d],c,25,L/2,D*.247)
   m.tri([w*s,y,.13],[w*s,y,-D-.13],[b*s,y+rise,-d],tint(c,.87),25)
   m.beam([s*w,y,z],[s*b,y+rise,-d],.113,tint(c,.81))
   m.beam([-w,y,z],[w,y,z],.086,snow)
  }
  m.beam([-b,y+rise,-d],[b,y+rise,-d],.151,tint(c,.75))
 }
 // Maly lane 15. Two storeys of salmon render below the cantilever,
 // glass at the corner, two lift shafts breaking through the roof.
 function maly({edges,door,shell}){
  const H=17.47,plinth=4.375,sand=0xc87f68,strata=0xa79e94
  shell(H,strata,6,0x765844,lead)
  for(const e of edges){
   const {i,L,job,level}=e,N=[2,0,6,0,3,1,1,1,7][i],w=L/N
   job(m=>{
    panel(m,0,.276,.021,L,plinth-.281,sand,6,L/3.5,1.3)
    lip(m,0,plinth,-.013,L,.122,.261,0x514443)
    if(i===1||i===3)return
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,corner=i===8&&(j===0||j===6)
     if(abs(x)>1.21||door!==e){
      for(let y of [.61,2.54]){
       const u=i===8&&y<1?.83:min(w*.579,1.691)
       pane(m,x,y,.048,u,1.367,30)
       if(y<1&&i===8){
        for(let s=-3;s<=3;s++)panel(m,x+s*.122,y-.045,.204,.031,1.422,iron)
        for(let z of [y+.121,y+.986])panel(m,x,z,.213,u+.078,.047,iron)
       }
      }
     }
     if(corner){
      const inlay=(side,y)=>[x+side*w*.43,y,.597]
      for(let s of [-1,1]){
       const P=y=>[x+s*w*.537,y,.071]
       m.quad(P(plinth),inlay(s,plinth),inlay(s,H),P(H),0x97887c,6,.25,4.267)
       for(let f=0;f<5;f++){
        const Y=plinth+.851+2.519*f
        m.quad(P(Y),inlay(s,Y),inlay(s,Y+1.462),P(Y+1.462),white,16)
       }
      }
      panel(m,x,plinth,.603,w*.87,H-plinth,strata,6,.76,4.676)
      m.flat(x,plinth,.307,w,.628,lead)
      m.flat(x,H,.307,w,.628,snow)
      for(let j=0;j<5;j++){
       const y=plinth+.847+2.52*j
       strip(m,x,y,.632,w*.827,1.454,3,white)
       panel(m,x,y-.101,.654,w*.891,.083,zinc)
       m.flat(x,y,.693,w*.905,.147,snow)
      }
     }else{
      const out=i===8&&(j===2||j===4)
      if(out)lip(m,x,plinth,.009,w*.978,H-plinth,.282,0x9b9088,6)
      const z=out?.317:.046
      for(let j=0;j<5;j++){
       const w0=i===0||out?1.09:1.524
       pane(m,x,plinth+.721+2.514*j,z,min(w*.724,w0),1.497,29+(j+i)%4)
      }
     }
    }
    if(i===8){
     for(let [X,W] of [[-L/2+1.613,3.114],[-.211,3.35]]){
      m.box(X,H+.912,-1.344,W,2.019,2.771,strata,6,4)
      m.flat(X,H+1.936,-1.353,W+.114,2.875,snow)
      pane(m,X,H+.37,.086,.847,1.105,16)
     }
     for(const x of [-4.855,4.517])m.box(x,8.739,.151,.078,17.332,.096,0x594539)
     lip(m,-6.49,1.742,.028,2.183,.566,.069,0x882926)
     for(let r=0;r<4;r++)panel(m,-6.49,1.833+r*.097,.106,r%2?1.654:1.836,.037,ivory)
     m.label(-6.07,2.672,.151,.884,.252,'МАЛЫЙ  15')
    }
    if(i===0)m.box(-1.61,11.771,.126,.093,11.524,.13,lead)
    if(e===door){
     const y=level(0)
     front(m,0,y,.077,1.54,wood)
     m.box(0,y+2.396,.518,2.522,.194,1.02,0x633f3c,8)
     m.flat(0,y+2.506,.528,2.548,1.04,snow)
     for(let s of [-1,1])m.beam([s*1.103,y+1.886,.112],[s*1.103,y+2.29,.936],.063,iron)
    }
   })
  }
 }
 // Narrow, broken roof over the low building seen between the two towers.
 function mansard({edges,shell,door}){
  const H=2.792,c=0xdfcdb9,roof=0x87554b
  shell(H,c,6,0x947f72,0x806a61)
  for(const {i,L,job} of [edges[0],edges[2]])job(m=>{
   const w=L/2+.093
   for(let s of [-1,1]){
    const a=[s*w,H,.088],b=[s*w*.682,H+1.807,.088],d=[0,H+2.717,.088]
    const B=p=>[p[0],p[1],-4.483]
    m.tri(a,b,[0,H,.086],c,6)
    m.tri(b,d,[0,H,.086],c,6)
    for(const [u,v] of [[a,b],[b,d]]){
     m.quad(u,v,B(v),B(u),roof,25,1.665,2.78)
     m.beam(u,v,.164,0x6a483e)
     m.beam([u[0],u[1]+.093,.14],[v[0],v[1]+.093,.14],.087,snow)
    }
    pane(m,s*1.136,H+.168,.111,.816,1.235,16)
    pane(m,s*1.631,.689,.022,1.135,1.536,29)
    m.box(s*1.239,H+.189,.334,.041,.378,.526,iron)
   }
   m.box(0,H+1.434,.207,3.454,.161,.418,lead)
   m.beam([-1.702,H+1.464,.439],[0,H+1.792,.439],.076,iron)
   m.beam([1.702,H+1.464,.439],[0,H+1.792,.439],.076,iron)
   m.flat(0,H+.051,.272,3.391,.644,snow)
   for(let j=-7;j<=7;j++)m.box(j*.205,H+.427,.583,.027,.825,.048,iron)
   m.box(0,H+.812,.578,3.161,.052,.059,iron)
  })
  for(let e of [edges[1],edges[3]])e.job(m=>{
   for(let x of [-2.814,2.814])pane(m,x,.744,.026,1.199,1.392)
   if(e===door)front(m,0,0,.063,1.423,wood,false)
   m.box(-3.463,1.387,.132,.093,2.805,.112,lead)
  })
 }
 function pink({shell,edges,main,door}){
  const H=10.486
  shell(H,0xe29d8f,6,0x836d65,0x9e8b81)
  main.job(m=>{
   hip(m,main.L,8.598,H,2.238,0x605a5b,.176)
   for(let x of [-9.761,5.854]){
    m.box(x,H+1.94,-4.186,.875,2.738,.668,rust,7)
    m.box(x,H+3.311,-4.186,1.018,.132,.831,zinc)
    m.flat(x,H+3.394,-4.186,1.04,.862,snow)
   }
  })
  for(let e of edges)e.job(m=>{
   const N=e.L>14?13:3,w=e.L/N
   if(e.i===0)return
   if(e.i===3){
    panel(m,0,.391,.019,e.L,H-.54,0xc3b7ab,6,6,2)
    for(let r=1;r<4;r++){
     const y=.381+r*2.503
     lip(m,0,y,.048,e.L-.091,.182,.64,0x89756a)
     lip(m,0,y+.87,.577,e.L-.061,.159,.129,0x927969)
     for(let q=-41;q<=41;q++)panel(m,q*.361,y+.182,.672,.084,.701,0xc2aa93)
    }
    front(m,8.225,0,.071,1.482,wood,false)
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    for(let r=0;r<4;r++){
     if((e===door&&j===6||e.i===3&&abs(x-8.225)<1.76)&&!r)continue
     const y=.719+r*2.503
     panel(m,x,y-.094,.027,1.431,1.716,0xf3cbad)
     pane(m,x,y,.046,1.187,1.518,29+(j+r)%4)
    }
   }
   for(let x of e.L>14?[-14.687,-5.736,5.74,14.689]:[-3.79,3.79])m.box(x,5.187,.141,.094,10.483,.117,0x816659)
   if(e===door){
    front(m,0,0,.057,1.736,wood,false)
    lip(m,0,2.336,.04,2.78,.139,1.015,lead)
    m.flat(0,2.498,.539,2.819,1.071,snow)
   }
  })
 }

 // The western stair and glazed winter garden stop at the second floor.
 // The narrower terracotta slab behind has two contrasting attic floors.
 function quay({shell,edges,door}){
  const plinth=5.672,h=2.561,H=plinth+h*6+.386,chalk=0xe6d6c3,coal=0x5c514c,clay=0xb35b41
  shell(plinth,chalk,6,0x443f3d,0xcac1b2)
  for(const e of edges)e.job(m=>{
   const {i,L}=e
   if(i===3||i===4){
    strip(m,0,plinth-2.329,.046,L-.16,2.184,i===3?4:3,white)
    panel(m,0,.662,.028,L-.087,2.251,0x514b43)
    for(let s of [-1,0,1])lip(m,s*(L-.183)/2,.551,.04,.177,2.647,.122,chalk)
    lip(m,0,3.019,-.017,L+.131,.214,.296,chalk)
    for(const s of [-1,1])lip(m,s*(L-.166)*.5,3.217,.026,.097,2.38,.164,white)
    lip(m,0,5.494,-.012,L+.131,.158,.294,white)
    lip(m,0,H-15.864,.01,L,.121,.241,white)
    return
   }
   if(i===5||i===1){
    strip(m,-L*.147,.415,.04,L*.604,2.527,2,iron)
    for(let x of [-.236,.221])pane(m,x*L,3.218,.041,.691,2.127,16)
    return
   }
   for(let j of [-1,1]){
    strip(m,j*L*.33,.454,.044,L*.276,2.398,4,iron)
    for(let k=0;k<4;k++){
     const x=j*(k+.966)*L*.1095
     if(i===0&&k===0){
      pane(m,x,3.298,.049,.621,1.569,16)
      lip(m,x,4.963,.046,.948,.121,.378,0xb6aea1)
      m.flat(x,5.095,.226,.963,.391,snow)
     }else{
      pane(m,x,3.281,.049,.681,2.082,16)
      if(i===0)panel(m,x,4.477,.084,.686,.047,white)
     }
     lip(m,x,3.129,.034,1.02,.108,.174,zinc)
    }
   }
   front(m,0,0,.073,e===door?2.185:1.817,coal)
   if(i===0)courtNumber(m,1.352,1.827,.107,'8А')
   lip(m,0,2.361,0,3.084,.134,.557,coal)
   if(i===0)for(let s of [-1,1]){
    panel(m,s*1.713,.411,.037,.239,2.418,chalk)
    panel(m,s*1.619,3.104,.031,.056,2.361,0xc6b7a3)
   }
  })
  const {job,L}=edges[0],D=5.76
  job(m=>{
   m.flat(0,H,-D/2,L+.212,D+.253,snow,3)
   for(let x of [-2.167,4.632])m.box(x,H+.526,-D/2,1.557,1.106,1.792,coal,10)
  })
  for(let [e,length,d,dx] of [[edges[0],L,0,0],[edges[1],D,0,0],[edges[2],L,0,1.709],[edges[5],D,1.45,0]]){
   // Western face extends behind the low annex.
   e.job(m=>{
    const side=e.i%2
    panel(m,0,plinth-.061,0,length+.026,H-plinth+.061,clay,6,length/4,4)
    panel(m,0,plinth+h*4,.014,length,h*2+.317,chalk,6,length/4,1.5)
    if(!side)for(let s of [-1,1]){
     panel(m,s*length*.303,plinth+1.655,.028,1.658,H-plinth-1.655,coal,6,1,3)
     m.box(s*(length/2-.157),plinth+7.884,.098,.069,15.863,.091,coal)
    }
    for(let r=0;r<6;r++){
     const y=plinth+r*h
     if(side){
      strip(m,.058,y+.307,.078,4.538,2.103,9,white)
      lip(m,.058,y+.043,.016,4.695,.242,.228,r<4?clay:chalk)
     }else{
      for(let j of [-2,-1,0,1,2]){
       const x=length*.1515*j
       pane(m,x,y+.621,.058,j===0?.957:1.393,1.658,j===0?16:31)
      }
     }
    }
    lip(m,0,H-.182,-.006,length+.173,.192,.197,coal)
   },d||dx)
  }
 }
 // Sections are drawn from street surveys and roof outlines. A string
 // describes one elevation, one character per bay, from left to right.
 // w ordinary, t wide, n narrow, e stair and entry, b open balcony,
 // a loggia, g projecting glazed bay, p pilaster, . blank.
 function bay(m,x,w,Y,h,F,form,c,accent,j){
  const closed=form==='a',angled=form==='g',project=closed||angled
  const d=angled?.653:.471,W=w*(angled?.964:.907),bw=W*(angled?.79:1),top=Y+h*F
  if(project){
   panel(m,x,Y,d,W*(angled?.79:1),h*F,accent,6,W/3,h*F/4)
   for(let s of [-1,1]){
    const A=x+s*bw/2,B=x+s*W/2
    m.quad([A,Y,d],[B,Y,.042],[B,top,.042],[A,top,d],tint(c,.91),6,.214,F)
   }
   m.flat(x,Y,d/2,bw,d,lead)
   m.flat(x,top,d/2,bw,d,snow)
  }
  for(let f=0;f<F;f++){
   const y=Y+f*h
   if(project){
    panel(m,x,y+.752,d+.027,bw-.186,h-.97,white,30+(j+f)%3)
    panel(m,x,y+.065,d+.045,bw,.086,0xcac9be)
    if(angled)for(let s of [-1,1]){
     const A=x+s*bw/2,B=x+s*W/2
     m.quad([A,y+.754,d+.016],[B,y+.754,.068],[B,y+h-.215,.068],[A,y+h-.215,d+.016],white,16)
    }
   }else{
    const width=min(1.364,w*.727)
    panel(m,x,y+.305,.047,width,1.986,white,31)
    panel(m,x,y+.086,d,W,.678,(j+2*f)%7===2?0xa2aba8:accent,10)
    m.flat(x,y+.126,d*.5,W,d,snow)
    panel(m,x,y+.768,d+.009,W,.064,iron)
    for(let s of [-1,1])m.quad([x+s*W/2,y+.087,.037],[x+s*W/2,y+.087,d],[x+s*W/2,y+.789,d],[x+s*W/2,y+.789,.037],tint(accent,.747))
   }
  }
 }
 function lobby(m,x,y,paint,caption){
  lip(m,x,y,.027,1.478,2.211,.107,0x645d54)
  panel(m,x,y+.043,.159,1.255,2.098,paint,10)
  panel(m,x,y+1.228,.18,.708,.535,zinc,17)
  panel(m,x+.467,y+.765,.182,.047,.385,zinc)
  lip(m,x,y+2.251,.04,2.174,.158,.662,0x757675)
  m.flat(x,y+2.426,.419,2.204,.798,snow)
  if(caption)m.label(x,y+2.552,.108,1.31,.294,caption)
 }
 function slab(site,levels,c,accent,skin,faces,roof=[],trades={},omit=[]){
  const {edges,shell,door}=site,h=2.55,base=Object.keys(trades).length?3.21:2.732,H=base+h*(levels-1)+.419
  shell(H,c,skin,0x736d63,lead)
  for(const [index,depth,rise,col,run,move,vents] of roof){
   const e=edges[index]
   const L=run||e.L
   e.job(m=>{
    hip(m,L,depth,H,rise,col,.269)
    const n=vents||max(1,floor(L/9))
    for(let k=0;k<n;k++)for(let d of vents?[.203,.779]:[.416]){
     const x=L*((k+.5)/n-.48),z=-depth*d
     m.box(x,H+rise-.062,z,.742,1.344,.691,0x80584a,7)
     m.flat(x,H+rise+.623,z,.856,.862,snow)
    }
   },move)
  }
  for(const e of edges){
   const {i,L,job,level}=e
   if(omit.includes(i)||L<1.261)continue
   const bays=faces[i]||'w'.repeat(max(1,Math.round(L/2.63))),N=bays.length,w=L/N
   const shops=trades[i],ns=shops?.length,SW=L/ns
   const locked=e===door
   if(shops)for(let j=0;j<ns;j++){
    const [name,paint=lead]=shops[j],X=SW*(j+.5-ns/2)
    job(m=>{
     const count=max(2,Math.round(SW/1.968)),step=SW/count
     const entry=locked&&abs(X)<=SW/2+.011?-X:step*floor((count-1)/2)+step*.5-SW/2
     panel(m,0,.147,.044,SW,base-.16,paint,11,SW/3,1)
     for(let q=0;q<count;q++){
      const x=step*(q+.5-count/2)
      if(abs(x-entry)<1.487)continue
      strip(m,x,.388,.078,step-.153,1.814,2,iron)
     }
     if(abs(entry)<SW/2-.2)lobby(m,entry,level(X+entry),iron)
     lip(m,0,2.389,.011,SW,.742,.229,paint)
     if(name)m.label(0,2.741,.272,min(SW-.331,name.length*.418+.715),.49,name,'#fff6e2','#'+paint.toString(16).padStart(6,'0'))
    },X)
   }
   if(locked&&!shops)job(m=>lobby(m,0,level(0),0x445758))
   for(let j=0;j<N;j++){
    const unit=bays[j],x=(j+.5-N/2)*w
    if(unit==='.')continue
    job(m=>{
     const entrance=unit==='e',move=locked&&abs(x)<1.57,shade=entrance||unit==='p'
     if(shade)panel(m,0,base-.028,.026,w*.886,H-base-.116,accent,6,w/4,(H-base)/5)
     const W=min(w*.79,entrance?.991:unit==='n'?1.047:unit==='t'?1.925:1.393)
     if(!shops&&!move){
      if(entrance)lobby(m,0,level(x),lead)
      else pane(m,0,.781,.049,W,1.512,29+j%4)
     }
     if(unit==='a'||unit==='b'||unit==='g')bay(m,0,w,base,h,levels-1,unit,c,accent,j)
     else if(unit!=='p'){
      const y=entrance?.119:.652
      for(let f=0;f<levels-1;f++){
       const Y=base+f*h+y
       if(f===0)pane(m,0,Y,.059,W,1.506,29+(i+j+f)%4)
       else panel(m,0,Y,.06,W,1.506,white,29+(i+j+f)%4)
      }
     }
     if(entrance&&levels>6&&!roof.length){
      m.box(0,H+.668,-1.549,w*.773,1.48,2.291,accent,skin)
      m.flat(0,H+1.425,-1.549,w*.804,2.354,snow)
     }
     if(skin===11)panel(m,w*.5,.373,.071,.034,H-.521,0x847b71)
    },x)
   }
   if(L>7){
    const K=Math.ceil(L/16)
    for(let r=0;r<K;r++)job(m=>{
     panel(m,0,base-.118,.086,L/K,.102,0xdbd1be)
     if(skin===11)for(let f=1;f<levels;f++)panel(m,0,base+f*h,.036,L/K,.039,0x8e8d86)
    },L*((r+.5)/K-.5))
    for(let s of [-1,1])job(m=>m.box(0,H*.5,.121,.089,H-.195,.113,lead),s*(L/2-.14))
   }
  }
 }
 // The curved Pirate House corner is carried by two OSM segments.
 // Framed panes, individual medallions and a continuous folded awning
 // join across that bend. The rear stair and retail divisions are inferred.
 function pirate(site){
  const {edges}=site,c=0xdf7e66,roof=0x5d5655
  const signs={2:[['ХОББИ',0x604a39],['ПОЧТА',0x1f4980]],3:[['',0x86614a]],4:[['',0x86614a]]}
  slab(site,5,c,0xb86552,6,{0:'ww',1:'.',2:'wawwtw',3:'wwbwwbwwwntw',4:'twntwbwwwbwww',5:'n.w',6:'wwewwbwwweww',7:'wwaeweaww',8:'ww',9:'w.',10:'bweww',11:'nwtwaw'},
   [[4,7.573,2.371,roof],[3,7.32,2.336,roof],[2,8.173,2.44,roof],[11,8.988,2.44,roof]],signs)
  for(const i of [3,4]){
   const {L,job}=edges[i],w=2.132,N=6
   const x=(L-N*w)/2*(i===3?-1:1)
   job(m=>{
    const W=N*w
    panel(m,0,.048,.207,W,3.155,0x966d50,21,W/2,1.3)
    for(let j=0;j<N;j++){
     const X=w*(j+.5-N/2)
     strip(m,X,.674,.232,w-.388,1.393,2,wood,0x926f54)
     for(let s of [-1,0,1]){
      circle(m,X+s*.506,.429,.259,.221,wood,10)
      circle(m,X+s*.506,.429,.279,.168,0xa7643f,10)
     }
     lip(m,X-.497*w,.183,.235,.127,2.209,.138,wood,8)
     m.box(X-.837,2.003,.362,.157,.298,.186,0xe29b50)
    }
    const a=2.474,H=2.227
    m.quad([-W/2,a,.149],[W/2,a,.149],[W/2,H,.717],[-W/2,H,.717],0x592c28,25,W/1.39,.33)
    panel(m,0,H-.118,.72,W,.142,0x532c24)
    lip(m,0,2.517,.192,W,.663,.131,0x654332)
    m.label(0,2.832,.344,3.124,.551,'ПиратХауз','#faf0d2','#50262b')
    const X=4.714*(i===3?-1:1)
    circle(m,X,2.874,.355,.544,white)
    circle(m,X,2.874,.377,.478,iron)
    for(let s of [-1,1])m.beam([X-s*.264,2.662,.402],[X+s*.264,3.098,.402],.047,white)
   },x)
   const K=i===3?4:5,y=13.831
   for(let j=0;j<K;j++)job(m=>{
    m.tri([-1.325,y,.075],[1.325,y,.075],[0,y+1.439,.075],c,6)
    for(let s of [-1,1]){
     m.quad([s*1.358,y,.129],[0,y+1.55,.129],[0,y+1.55,-2.433],[s*1.358,y,-.469],roof,25)
     m.beam([s*1.358,y,.162],[0,y+1.55,.162],.077,white)
    }
    panel(m,0,y+.038,.112,.823,.72,white,16)
   },L*((j+.5)/K-.5))
  }
 }
 // The west end has a blank brick panel between slightly projecting
 // piers. The ridge is off-centre and the longer pitch faces the fence.
 function riverStall({edges,door,shell}){
  const roof=0x4f4a51,H=2.314,brick=0xd25732
  shell(H,brick,7,null,null)
  edges[0].job(m=>{
   const end=z=>[[-1.535,H,z],[.473,H+.889,z],[1.405,H,z]]
   const a=end(.181),b=end(-6.421)
   for(let p of [a,b]){
    m.tri(...p,roof,10)
    m.beam(p[0],p[2],.109,0x342f34)
    for(let i=0;i<2;i++)m.beam(p[i],p[i+1],.118,0x362b31)
   }
   for(let i=0;i<2;i++){
    m.quad(a[i],a[i+1],b[i+1],b[i],0x57474a,10,1,3)
    m.beam(a[i],b[i],.091,snow)
   }
   for(let s of [-1,1])lip(m,s*1.012,.013,.012,.261,H-.022,.108,0xbb4924,7)
   const mark=[[-.406,1.125],[-.335,1.276],[-.339,1.098],[-.226,1.237],[-.187,1.095],[-.112,1.262],[-.051,1.118],[.082,1.25],[.047,1.086]]
   for(let i=1;i<mark.length;i++)m.beam([...mark[i-1],.027],[...mark[i],.027],.018,0x523e36)
  })
  edges[1].job(m=>{
   const y=.802
   lip(m,.19,y,.016,3.911,1.227,.097,0x513634)
   panel(m,.19,y+.094,.139,3.727,1.071,0x705855,10)
   for(let i=1;i<11;i++)panel(m,.19,y+.079+i*.097,.157,3.71,.031,0x513b36)
   lip(m,.19,y-.038,.082,4.063,.093,.203,lead)
   m.flat(.19,y+.07,.189,4.069,.246,snow)
  })
  door.job(m=>{
   front(m,0,door.level(0),.044,1.389,0x65443e,false,1.992)
   pane(m,-1.89,1.158,.052,1.207,.753,16)
  })
 }
 // Solnechny 18 and 20. Both use a coloured end wall with scattered
 // rectangular inlays. All colour fields are separate geometry.
 function solar({edges,shell,door},south){
  const h=2.519,H=10*h+.655,pearl=0xddd8d0,periwinkle=0x939dba,pink=0xc6abb0
  shell(H,pearl,11,0x76575b)
  for(const e of edges){
   const {i,L,job,level}=e,num=south?3:2
   if(L<10){
    const art=!south||i===1
    const spots=south?[[.29,.21,.17,.13,periwinkle],[-.19,.326,.272,.164,0xc0c7d1],[-.392,.38,.222,.087,periwinkle],[.331,.718,.223,.118,pink],[.103,.761,.293,.161,0x939bb9],[-.395,.86,.079,.061,0x9ca7bd]]:
     [[-.289,.216,.184,.131,periwinkle],[.351,.296,.212,.142,0xb7bdca],[.147,.486,.302,.163,periwinkle],[-.227,.514,.103,.071,0xabbad0],[-.158,.747,.185,.103,pink],[.322,.867,.126,.112,0xadbac8],[.411,.939,.077,.068,periwinkle]]
    job(m=>{
     if(!south&&i===0){
      for(let [x,y,w,c] of [[-.19,4.52,.374,periwinkle],[.144,10.48,.24,0x9ca9bb],[-.212,15.836,.202,0x8394ae],[.255,16.963,.082,0x65738c],[.084,21.011,.168,0xa0abb5]])
       panel(m,x*L,y,.046,w*L,w*H*.703,c)
     }else if(art)for(let [x,y,w,d,c] of spots)panel(m,x*L,(y-.5*d)*H,.043,w*L,d*H,c,11,1,1)
     else for(let j=0;j<10;j++)panel(m,0,.733+j*h,.049,1.202,1.551,white,30)
     for(let s of [-1,1])m.box(s*(L/2-.095),H/2,.095,.089,H-.105,.117,zinc)
    })
    continue
   }
   const street=south?i===0:i===3,span=L/num
   for(let j=0;j<num;j++){
    const x=(j+.5-num/2)*span,colour=(j===0||!south&&j===1)?periwinkle:south?0xd4cabc:pink
    job(m=>{
     const x0=street?span*.199:-span*.191,W=span*.145
     lip(m,x0,.268,.033,W,H-.117,.644,colour,11)
     m.flat(x0,H+.177,.284,W+.086,.831,snow)
     for(let r=0;r<10;r++){
      const y=r*h+.693
      if(r===0&&abs(x+x0)<1.827&&e===door)continue
      panel(m,x0,y,.708,.914,1.476,white,31)
     }
     const N=4
     for(let k=0;k<N;k++){
      const X=span*(k+.5-N/2)/N,ww=span*.229
      if(abs(X-x0)<span*.151)continue
      const extra=X>x0?span*.044:-span*.044,u=X+extra*.17
      for(let f=0;f<10;f++){
       const Y=.317+f*h
       if(f===0&&e===door&&abs(x+u)<2)continue
       const open=(k*7+f+2*j)%9===2
       if(street){
        panel(m,u,Y+.327,.069,ww,1.795,open?0x66696e:white,open?17:31)
        panel(m,u,Y+.357,.093,ww,.161,0xc4c8cb)
        if(!open)panel(m,u-.244*ww,Y+.558,.103,.048,1.542,white)
       }else if(south&&(k===0||k===3)){
        panel(m,X,Y+.293,.071,ww,1.913,white,30+(f+k)%3)
        panel(m,X,Y+.091,.084,ww,.469,f===4&&j===0?0x729eb2:0xbdb9be,11)
       }else panel(m,X,Y+.435,.059,1.594,1.527,white,30+(f+k)%3)
      }
     }
     for(let f=1;f<10;f++){
      const y=f*h+.182
      panel(m,0,y,.129,span,.132,0x9397a0)
      m.flat(0,y+.142,.19,span,.21,snow)
     }
     m.box(0,H+.578,-1.562,2.117,1.293,2.683,zinc,11)
    },x)
   }
   if(e===door)job(m=>lobby(m,0,level(0),0x526372))
  }
 }
 // Four colourways of the Moskovsky relief. Keep the four
 // large circles, three smaller ones and the inset painted reveal
 // together in a single texture layer, repeated up each stair.
 function stairScreens(ctx,S){
  const W=S/4,tones=['#a04736','#cc8133','#437c97','#518475']
  ctx.fillStyle='#cec9bb'
  ctx.fillRect(0,0,S,S)
  for(let k=0;k<4;k++){
   const hole=(x,y,r,dark)=>{
    const g=ctx.createRadialGradient(x+2,y+2,r*.43,x,y,r)
    for(let [t,col] of [[0,dark?'#282929':'#bdb7ac'],[.38,dark?'#1d2224':'#c6c3b9'],[.49,tones[k]],[.691,tones[k]],[.731,'#514942'],[.826,'#f1e7d8'],[1,'#b3aea2']])g.addColorStop(t,col)
    ctx.fillStyle=g
    ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill()
   }
   for(let j=0;j<4;j++){
    hole((j+.5)*W,(k+.474)*W,.391*W,j>0&&j<3)
    if(j)hole(j*W,(k+.771)*W,.186*W,true)
   }
  }
  const rand=rng(1134)
  for(let j=0;j<2709;j++){
   ctx.fillStyle=rand()<.5?'#3025111f':'#ffefe820'
   ctx.fillRect(rand()*S,rand()*S,1.51,1.181)
  }
 }
 function apertures(m,w,H,theme){
  const id=atlas.art?.('moskovsky-8-38-reveals',stairScreens)??6
  const count=21,R=H-2.565
  lip(m,0,2.52,.04,w,R,.593,0xbfb8ab)
  for(let j=0;j<count;j++){
   const y=2.561+j*(R-.092)/count
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
    m.point([(u-.5)*w,y+v*(R-.092)/count,.679],white,id,u,(theme+.017+.96*(1-v))*.25)
  }
  lip(m,0,2.323,.03,w+.084,.226,.851,lead)
 }
 function moskovsky(site){
  const {edges}=site,H=26.579
  const omit=[13,14,15,16,17,18,19,20,21,22]
  slab(site,10,0xddd8cd,0x969da0,11,{
   0:'awwawwwaawwwwawwwaawwwawwwaaww',1:'.',2:'.',3:'wattatw',4:'.',
   5:'wawwawwwaawwwawwwaaawwaw',
   6:'waewwwaeww',7:'n.w',8:'aataawwaata',9:'nw',10:'twewwt',11:'wwttw',12:'n.w',23:'.n.'
  },[],{11:[['БРИСТОЛЬ',0x8e3833]]},omit)
  for(let [i,run] of [[13,[[21.914,14,0],[11.663,16,3],[2.125,18,1],[-9.582,20,2],[-20.987,22,0]]],[22,[[36.12,26,3],[19.79,28,1],[9.822,30,2],[0,32,0],[-9.372,34,2],[-18.939,36,3],[-28.505,38,1]]]]){
   const {job,level,L}=edges[i]
   for(let j=0;j<run.length;j++){
    const [x,num,tone]=run[j]
    job(m=>{
     apertures(m,3.717,H,tone)
     lobby(m,0,level(x),lead)
     m.address(0,1.047,1.948,.042,.525,.264,String(num))
     m.box(0,H+.384,-1.546,2.374,1.119,2.569,lead)
     m.flat(0,H+.962,-1.546,2.493,2.722,snow)
    },x)
   }
   const pos=[L/2,...run.map(([x])=>x),-L/2]
   for(let j=1;j<pos.length;j++){
    const A=j===1?pos[j-1]:pos[j-1]-1.927,B=j===pos.length-1?pos[j]:pos[j]+1.927
    const width=A-B
    if(width<1.6)continue
    const n=max(1,Math.round(width/2.053)),w=width/n
    job(m=>{
     for(let q=0;q<n;q++){
      const x=w*(q+.5-n/2)
      if(q===0||q===n-1)bay(m,x,w,.311,2.554,10,'g',0xc3c5c6,0x818891,q)
      else for(let r=0;r<10;r++)panel(m,x,.748+r*2.554,.073,w*.826,1.526,white,30+r%3)
     }
    },(A+B)*.5)
   }
  }
  // The rounded brick volume at number 24 interrupts the long slab.
  for(let e of edges.slice(14,22))e.job(m=>{
   const {i,L,level}=e
   panel(m,0,.189,.044,L,H-.249,0xad4f34,7,L/2,H/3)
   const W=min(1.466,L*.593)
   panel(m,0,3.348,.078,W,20.778,0x5d727c,17,1,7)
   for(let y=3.355;y<24;y+=1.143)panel(m,0,y,.102,W,.077,0x4e4b46)
   for(let s of [-1,0,1])panel(m,s*W*.473,3.332,.115,.072,20.843,0x4e4b46)
   if(i===17)front(m,0,level(0),.089,1.732,iron)
   else pane(m,0,.767,.071,1.144,1.624,31)
   lip(m,0,H-.267,.027,L,.252,.214,0x8b3f2a)
  })
 }
 // Bagramyana 6–12. The west stairs have near-black metal screens
 // with a rectangular cutout pattern and angled balconies on either side.
 function riverside(site){
  const {edges}=site,L=edges[2].L,H=26.101
  slab(site,10,0xddd8cd,0x797777,11,['aawwtawawtwaawwtwaaw','.n.','wgwgwgwgwgwgwgwgwgwg','.n.'])
  for(let i=0;i<4;i++){
   const x=L*((i+.5)/4-.5),W=2.866
   edges[2].job(m=>{
    const navy=0x304552
    lip(m,0,2.447,.066,W,H-2.418,.797,navy)
    for(let j=0;j<9;j++){
     const y=2.858+2.538*j
     for(let q=0;q<3;q++){
      const X=.726*(q-1)
      panel(m,X,y,.894,.611,q===1?.731:1.101,0x202126)
      panel(m,X,y+1.31,.894,.611,.748,0x202126)
      panel(m,X+(q%2?.089:-.112),y+.366,.916,.103,1.699,navy)
     }
     panel(m,0,y+1.649,.913,W,.081,navy)
    }
    lobby(m,0,edges[2].level(x),lead)
   },x)
  }
  for(const i of [1,3])edges[i].job(m=>{
   for(let j=0;j<4;j++)panel(m,0,.367+j*.878,.169,edges[i].L,.557,lead)
  })
 }
 function bTower({edges,door,shell}){
  const dark=0x445774,c=0xe8e5de,ochre=0xa9744f,H=31.255,h=2.547
  shell(H,c,11,lead)
  for(const e of edges){
   const {i,L,job,level}=e,N=max(1,Math.round(L/2.292)),w=L/N
   const gallery=i===7||i===6||i===4
   job(m=>{
    if(!gallery&&i!==1)panel(m,0,.342,.041,L,H-.513,ochre,11,L/3,H/3)
    if(gallery)panel(m,0,.422,.041,L,H-.562,dark,11,L/3,H/3)
    if(i===2)front(m,0,0,.095,1.924,iron)
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,stack=!gallery&&j%3!==1
     if(stack)panel(m,x,2.852,.073,w*.799,H-3.112,dark,11,1,7)
     for(let r=0;r<12;r++){
      if(!r&&(i===4||(i===2||e===door)&&abs(x)<1.645))continue
      const y=.831+r*h
      if(gallery){
       panel(m,x,y,.086,w-.059,1.645,white,31)
       if(r>0)panel(m,x,y,.098,.041,1.645,0xaeb9c4)
       panel(m,x,y-.131,.127,w,.088,0x223650)
      }else panel(m,x,y,.117,w*.629,1.505,white,30)
     }
    }
    if(i===7||i===6)for(let sign of [-1,1])panel(m,sign*(L*.5-.129),2.811,.146,.248,H-2.952,c)
    if(i===7||i===6)lip(m,0,1.147,.151,.415,H-1.228,.266,zinc,11)
    if(i===4){
     strip(m,0,.318,.106,L-.571,1.947,7,iron)
     front(m,0,level(0),.216,1.551,iron)
     lip(m,0,2.305,.129,L,.554,.277,0x496565)
     m.label(0,2.569,.438,3.661,.465,'КАНТ МАРКЕТ','#fff3c9','#364e54')
    }
    if(e===door)lobby(m,0,level(0),lead)
    if(i===3||i===7)for(let y of [.516,1.477,2.438])panel(m,0,y,.147,L,.303,lead)
   })
  }
 }
 // Oktyabrskaya 57. Low end sections, stepped roofline and a shop
 // gallery. Wall divisions follow the developer's street perspective.
 // One painted sheet for the river shops and the old tagged casing
 // in the square, with different UV ranges and type at street level.
 function lettering(ctx,S){
  const charcoal='#252629',pale='#efeadb'
  ctx.fillStyle=charcoal;ctx.fillRect(0,0,S,S)
  ctx.textAlign='center';ctx.textBaseline='middle'
  const words=['HOT  DOGGER','KRAV','К Е Р А М И К А','ARIVA','WOODPLAY']
  for(let i=0;i<5;i++){
   let y=18.3+i*32
   ctx.fillStyle=pale;ctx.font=i===3?'24px Georgia':'bold 22px Arial'
   ctx.fillText(words[i],128,y,217)
   if(i===2||i===0){
    ctx.fillStyle=i===0?'#b3322c':'#d4825c'
    ctx.save();ctx.translate(i?21:102,y-1);ctx.rotate(.77)
    ctx.fillRect(-4.3,-4.3,8.6,8.6)
    ctx.restore()
   }
  }
  ctx.fillStyle='#777b7a';ctx.fillRect(0,161,S,95)
  // Abstract blocks in the observed colours, deliberately redrawn.
  const rand=rng(997577058)
  for(let i=0;i<8;i++){
   ctx.save()
   ctx.translate(17+i*31,198+rand()*12)
   ctx.rotate(rand()*.23-.114)
   ctx.lineWidth=3.3;ctx.strokeStyle='#e3dedc'
   ctx.fillStyle=i%3?'#1b2021':'#4a9654'
   ctx.font='900 65px Impact, Arial Narrow, Arial'
   ctx.strokeText('K!NR○X7A'[i],0,0,38)
   ctx.fillText('K!NR○X7A'[i],0,0,38)
   ctx.restore()
  }
  ctx.fillStyle='#efedde';ctx.font='bold 17px Arial'
  ctx.fillText('ПРЕГОЛЯ     •     КЕНИГСБЕРГ',125,237,235)
  for(let i=0;i<1226;i++){
   ctx.fillStyle=i%3?'#14221955':'#f1ded459'
   ctx.fillRect(rand()*S,162+rand()*92,rand()*3,rand()*4)
  }
 }
 function riverMark(m,x,y,z,w,h,i){
  const id=atlas.art?.('lowbank-paint',lettering)??6,top=i===5?163:i*32+2,span=i===5?89:28
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
   m.point([x+(u-.5)*w,y+v*h,z],white,id,.013+.974*u,(top+span*(1-v))/256)
 }
 function parkBox({shell,edges}){
  const H=1.439
  shell(H,0x93989b,10,lead,0x6a6b69)
  for(const {job,L,i} of edges)job(m=>{
   m.box(0,H-.043,.033,L+.19,.132,.173,lead,10)
   m.flat(0,H+.03,.031,L+.229,.194,snow)
   if(i===3||i===1){
    riverMark(m,0,.142,.037,L-.072,1.161,5)
    if(i===1){
     panel(m,0,.199,.043,L-.116,.151,0x9ca99e)
     for(let j=0;j<4;j++)panel(m,L*(j/4-.374),.256,.049,.153,.741,0x384148)
    }
    for(let j=0;j<=4;j++){
     let x=L*(j/4-.5)
     panel(m,x,.131,.054,.021,1.182,iron)
     if(j<4)m.box(x+.112,.673,.068,.04,.116,.061,zinc)
    }
   }else{
    for(let j=0;j<9;j++){
     const x=(j-4)*.231
     m.beam([x-.131,.167,.041],[x+.252,1.223,.049],.167,[0x6f8088,0x994b61,0x65976b,0x594952][(i+j)%4])
    }
    lip(m,0,.677,.127,1.146,.529,.083,iron)
    for(let j=0;j<6;j++)panel(m,0,.699+.082*j,.219,1.081,.037,zinc)
   }
  })
 }
 function october57({edges,door,shell}){
  const cream=0xf0d6aa,brick=0xb56b50,graphite=0x34363c,band=0x656359,h=2.558,H=19.026
  shell(H,cream,6,0x5f554c)
  for(const e of edges){
   if(e.L<3.41)continue
   const {i,L,job,level}=e,N=Math.round(L/2.551),w=L/N
   const street=[0,1,7,8,9].includes(i),groups=Math.ceil(L/12)
   for(let q=0;q<groups;q++){
    const run=L/groups,x=run*(q+.5-groups/2),raised=i===9?1:i===0&&q===2?1:0
    if(street)job(m=>{
     let Y=H+raised*h
     if(raised){
      const depth=i===9?11.684:8.617
      m.box(0,H+h*.5,-depth*.5,run,h,depth,cream,6)
      const n=Math.round(run/2.683)
      for(let j=0;j<n;j++)panel(m,(j+.5-n/2)*run/n,H+.351,.036,1.764,1.589,white,31)
      m.flat(0,Y+.024,-depth*.5,run+.119,depth+.166,snow)
     }
     for(const z of [-2.129,-5.542]){
      m.box(-.256,Y+.618,z,.994,1.439,1.067,cream,6)
      m.box(-.256,Y+1.315,z,1.093,.167,1.178,band)
      m.flat(-.256,Y+1.417,z,1.114,1.181,snow)
     }
     lip(m,0,Y-.171,.019,run,.168,.261,cream)
     m.flat(0,Y+.032,.163,run,.326,snow)
    },x)
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w,screen=i===9&&abs(x)<w*2.345
    job(m=>{
     if(street){
      // Deep stone portals with a glass wall set back behind the jambs.
      panel(m,0,.121,.046,w,3.257,graphite,11,w/2.361,1.098)
      if(e!==door||abs(x)>1.503)strip(m,0,.236,.082,w-.318,2.218,3,iron)
      lip(m,-w/2,.095,.044,.288,2.834,.494,graphite,11)
      lip(m,0,2.492,.043,w,.902,.506,graphite,11)
      m.flat(0,3.418,.298,w,.586,snow)
      for(let v of [3.461,3.733])panel(m,0,v,.389,w,.048,iron)
      for(let k=0;k<8;k++)panel(m,w*(k/8-.5),3.466,.409,.026,.267,iron)
      if(i===9&&j%3===2&&j<=14)riverMark(m,0,2.713,.571,2.918,.463,floor(j/3))
      if(i===0&&j%5===3)riverMark(m,0,2.738,.575,3.186,.438,4)
     }else if((i===2||i===3)&&j%6===2){
      // The service side of the long stepped block faces the parking court.
      front(m,0,level(x),.054,1.493,graphite)
      lip(m,0,2.411,.048,2.267,.154,.774,band,10)
      m.flat(0,2.578,.446,2.303,.847,snow)
      panel(m,0,2.787,.071,w-.122,H-2.978,0xc3b7ab,6,1,4)
     }else{
      panel(m,0,.733,.072,w*.633,1.709,white,30)
      if(j%2)panel(m,0,.161,.064,.775,.284,lead)
     }
     if(screen)return
     const red=street&&(j%8<5&&i!==1),green=i===8&&j<5
     if(red)lip(m,0,3.539,.022,w,H-3.667,.132,brick,7)
     for(let f=0;f<6;f++){
      let y=3.854+f*h,z=red?.197:!street?.103:.064
      if(green)panel(m,0,y-.211,z,w,1.659,0x97ad85,6)
      if(f===0&&red){
       panel(m,0,y-.241,z,w,2.478,cream,6)
       z+=.018
      }
      pane(m,0,y,z,w*(red?.764:.667),1.668,30+(j%3))
      if(red)panel(m,0,y+1.693,z+.043,w*.84,.098,0xc99574)
      if(f>0&&red&&j%3===2)panel(m,w*.458,y-.081,z+.046,.23,1.818,cream)
     }
    },x)
   }
   if(e===door)job(m=>{
    front(m,0,level(0),.161,1.946,iron)
    m.label(-4.96,2.927,.598,3.516,.414,'ОКТЯБРЬСКАЯ 57')
   })
  }
  // The deep blue central section projects beyond the two red wings.
  const e=edges[9],w=e.L/Math.round(e.L/2.551)*5
  e.job(m=>{
   const top=H+h-.107,h0=(top-3.57)/14,d=.808
   lip(m,0,3.51,.077,w,top-3.491,d,0x506671,10)
   for(let i=0;i<15;i++){
    const x=w*((i+.5)/15-.5),W=w/15
    for(let j=0;j<14;j++){
     const y=3.57+j*h0,key=(i*17+j*31+j*i*3)%37
     panel(m,x,y,d+.097,W-.052,h0-.063,[0x8eacad,0x4f616b,0x63767b,0x728a92][key%4],10)
     if(key===1||key===5)panel(m,x,y,d+.114,W-.104,h0-.112,0xd1b660)
     else if(j%2===0&&i%3!==1)panel(m,x,y+.071,d+.111,W-.146,h0-.159,0x94b4c3,17)
    }
   }
   m.flat(0,top+.033,.517,w+.106,.843,snow)
  })
  // Only the two radiating faces at the inner joint meet here.
  // Sweep their aprons through the 29 degree turn in eight segments.
  const turn=edges[0].a-e.a,L=edges[0].L
  edges[0].job(m=>{
   const p=(j,y,r)=>[L/2+r*sin(-turn*j/8),y,r*cos(turn*j/8)]
   for(let j=0;j<8;j++){
    for(let [a,b,r,c] of [[.11,3.39,.559,graphite],[3.391,3.468,.569,snow],[3.51,H-.161,.211,cream]])
     m.quad(p(j,a,r),p(j+1,a,r),p(j+1,b,r),p(j,b,r),tint(c,.87+.11*j/8),11,.073,(b-a)*.358)
   }
  })
 }
 function portTower({shell,edges,door}){
  const sand=0xe4c28b,clay=0xac6450,H=36.584,h=2.536
  shell(H,sand,6,0x705048,lead)
  for(let e of edges){
   const {i,L,job,level}=e
   job(m=>{
    const rib=i===2||i===12||i===16||i===8
    if(rib){
     lip(m,0,.336,.014,L,H-.317,.194,clay,6)
     m.box(0,H+1.757,-1.312,L-.131,3.788,2.717,clay,7)
     panel(m,0,H+.887,.071,.937,1.648,lead,16)
     m.flat(0,H+3.683,-1.312,L+.104,2.872,snow)
    }
    panel(m,0,.299,.043,L,6.192,clay,6,L/2,1.742)
    if(L<2.22||i===11||i===13)return
    const N=Math.round(L/1.968),w=L/N
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     for(let f=0;f<14;f++){
      if(!f&&abs(x)<1.717&&(e===door||i===8||i===16))continue
      const balcony=i===0||i===4
      const W=w*(balcony?.887:rib?.539:.689)
      const y=.809+f*h
      panel(m,x,y,rib?.236:.076,W,1.57,white,30+(j+f)%3)
      if(balcony)panel(m,x,y-.234,.084,w,.176,0xd18d67)
     }
    }
    if(e===door||i===8||i===16)lobby(m,0,level(0),0x6f4535)
    if(N>1)for(let y of [6.491,H-2.994])panel(m,0,y,.287,L,.257,white)
   })
  }
 }
 // Shallow grey deck roofs to either side of Leninsky Prospekt.
 // Short rows of vents distinguish the blocks even from the overpass.
 function walkup(site,c,accent,faces,vents,trades={},omit=[]){
  const hasShops=Object.keys(trades).length>0
  slab(site,5,c,accent,11,faces,[],trades,omit)
  const H=(hasShops?3.21:2.732)+4*2.55+.419
  for(let [edgeNum,n,depth] of vents){
   const {L,job}=site.edges[edgeNum]
   for(let j=0;j<n;j++){
    const x=L*((j+.5)/n-.5)
    job(m=>{
     for(let z of [1.32,depth-1.42]){
      m.box(0,H+.387,-z,.677,.782,1.116,0x93908d,6)
      panel(m,0,H+.432,-z+.572,.539,.199,iron)
      m.flat(0,H+.794,-z,.731,1.173,snow)
     }
    },x)
   }
  }
 }
 function precinct(site){
  walkup(site,0xb8a898,0x978477,['..','twewwetwww','w..','bgwwagwwwb'],[[1,2,6.901]])
  site.edges[0].job(m=>{
   for(let j=0;j<5;j++)pane(m,-1.625,.779+2.55*j,.051,1.041,1.413,16)
   panel(m,1.422,.319,.047,3.179,12.816,0xc7b8ac,6)
  })
  site.edges[1].job(m=>{
   m.label(1.403,1.445,.267,.986,.574,'№19','#e9c381','#304e67')
   m.label(0,2.369,.729,1.906,.279,'ПОЛИЦИЯ','#e9c381','#304e67')
  })
 }
 // The western corner of 11–15 is visible across the street behind
 // Parus. White gallery rails continue around a rose-coloured base.
 function krasny(site){
  const c=0xd6cbb9,rose=0xad7874,cream=0xe6e1d7
  slab(site,10,c,0xbfb8b1,11,{0:'wweww',1:'.n.',2:'wgaagw',3:'wn',4:'.',7:'wawewwwewaw'},[],{},[5,6])
  for(let i of [5,6]){
   const e=site.edges[i],{L,job,level}=e,N=i===6?3:12,w=L/N
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w,porch=i===6?j<2:[0,1,4,7,10,11].includes(j)
    job(m=>{
     const h=2.55
     panel(m,0,.341,.053,w,7.44,rose,11,1,3)
     if(e===site.door&&abs(x)<1.164){
      if(x<0)lobby(m,-x,level(0),0x46656b)
     }
     else if(porch)strip(m,0,.708,.086,w-.107,1.695,3,cream)
     else pane(m,0,.763,.081,1.388,1.541,30)
     for(let r=1;r<10;r++){
      const y=.172+r*h
      if(porch){
       const rail=r<3?0xcbc8c0:cream
       panel(m,0,y+.116,.377,w-.064,2.351,0x444846)
       panel(m,0,y+.839,.408,w-.119,1.457,white,30+(j+r)%3)
       lip(m,0,y+.121,.081,w,.798,.384,rail,6)
       panel(m,0,y+.031,.438,w,.147,cream)
       panel(m,-w*.493,y+.872,.443,.068,1.546,cream)
       m.flat(0,y+.927,.442,w,.133,snow)
      }else pane(m,0,y+.709,.085,1.438,1.512,29+r%4)
      panel(m,0,y-.036,.079,w,.062,r<3?0x966b68:0xc2b7ab)
     }
     if(porch){
      m.flat(0,25.649,.264,w,.523,snow)
      panel(m,0,25.593,.462,w,.061,zinc)
      for(let s of [-1,1]){
       const t=w*s*.496
       m.quad([t,2.731,.061],[t,2.731,.426],[t,25.636,.426],[t,25.636,.061],c,6,.141,5)
      }
     }
    },x)
   }
  }
 }
 // Three pairs of stair towers on Generala Pavlova, seen from the elevated
 // road. The stair flights get a pair of small square windows at every
 // half-landing. The adjoining brick corners have a lower roof line.
 function bridgeFlats(site,east,plaster,rails,faces){
  const e=site.edges[east],w=e.L/2,H=23.551,Y=2.732
  slab(site,9,plaster,rails,11,faces,[],{},[east])
  if(e===site.door)e.job(m=>lobby(m,0,e.level(0),lead))
  // Winter view looking east over the yards. Narrow paired lights
  // flank the banks of loggias. The two lobby hoods sit well below them.
  const west=site.edges[(east+2)%4],yellow=east===3
  west.job(m=>{
   for(let j=0;j<12;j++){
    const x=(j-5.5)*west.L/12
    panel(m,x,H-1.11,.052,west.L/12-.054,.779,yellow?0xc6ab7e:0x9ca4a3)
    if(j===1||j===10)panel(m,x,H-.769,.086,.371,.282,iron)
   }
   for(const a of [-1,1]){
    const x=west.L*(a<0?-.314:.283)
    panel(m,x,.272,.097,3.027,2.068,yellow?0xbd9a63:0x95a3a4,11)
    lobby(m,x,west.level(x),iron)
    lip(m,x,2.458,.031,3.291,.175,.866,white)
    for(const dir of [-1,1])panel(m,x+dir*1.471,.252,.222,.102,2.147,zinc)
   }
  })
  if(yellow){
   const end=site.edges[0]
   end.job(m=>{
    lip(m,0,.191,.047,2.943,H-.843,.187,0xdedacc,6)
    for(let i=0;i<9;i++){
     const y=i*2.55+.679
     panel(m,0,y,.251,2.752,1.532,white,30+i%3)
     panel(m,0,y-.315,.272,2.916,.256,i<2?0x73937e:zinc)
    }
   })
  }
  for(let bank=0;bank<2;bank++)e.job(m=>{
   const t=w*(bank?.098:.114),a=w*.217
   for(let f=0;f<=8;f++)panel(m,0,Y+f*2.55,.028,w,.049,0x776e62)
   // The flat stair box stands proud of the balconies.
   lip(m,t,.315,.019,a*1.382,H-.304,.704,0xb0b9b7,11)
   m.box(t,H+.827,-.948,a*1.387,1.719,3.349,0xa9b3b0,11)
   m.flat(t,H+1.709,-.953,a*1.399,3.474,snow)
   for(let f=0;f<18;f++){
    const y=.863+1.275*f
    panel(m,t,y-.372,.743,a*1.388,.062,0x827870)
    for(let s of [-1,1]){
     panel(m,t+s*a*.43,y,.749,.55,.49,0x8c8375)
     panel(m,t+s*a*.43,y+.083,.765,.393,.316,0x303941)
    }
   }
   for(let s of [-1,0,1])panel(m,t+s*a*.686,.351,.747,.047,H+1.165,0x857971)
   panel(m,t,H+1.024,.755,a*1.396,.612,0x877967,21,3,1)
   for(let s of [-1,1]){
    const x=(s<0?-.406:.448)*w
    panel(m,x-.076*w,.393,.049,.044,H-.553,0x83786c)
    for(let f=0;f<9;f++){
     const y=f?Y+(f-1)*2.55:0
     if(f===0&&abs(x+(bank-.5)*w)<1.511&&e===site.door)continue
     panel(m,x,y+.647,.062,1.183,1.493,white,29+(bank+f+(s+1)/2)%3)
    }
    const u=w*(s<0?-.222:.326),B=s<0?w*.201:w*.136
    panel(m,u,.729,.061,B-.171,1.526,white,30)
    lip(m,u,Y,.009,B,20.44,.37,0x675e56)
    for(let f=0;f<8;f++){
     const y=Y+f*2.55,j=(bank+5*f+s+2)%7
     panel(m,u,y,.398,B,.827,j===4||j===6?0xd4cbbc:j===1?0x998e7c:rails,10)
     panel(m,u,y+.845,.403,B-.076,1.589,j===2?0xa9afaf:white,30+f%3)
     panel(m,u,y+.765,.421,B,.06,0x63544a)
    }
    m.flat(u,H-.327,.205,B+.115,.573,snow)
   }
   for(let j=0;j<7;j++){
    const x=w*((j+.5)/7-.5)
    panel(m,x,H-.349,.089,w/7-.047,.294,0x877c6d)
   }
  },w*(bank-.5))
 }
 function bridgeCorner(site,levels,c,rails,faces,trade){
  const shops=trade?{3:[['ПРОДУКТЫ',0x5b7367]],0:[['OZON',0x224688]]}:{}
  slab(site,levels,c,rails,7,faces,[],shops,[1])
  const e=site.edges[1],Y=trade?3.21:2.732,H=Y+2.55*(levels-1)+.419,w=e.L/3
  const corner=site.edges[2]
  if(faces[2]!=='.'){
   // No. 40, south face seen beyond the end of the last grey slab.
   corner.job(m=>{
    const x=corner.L*.343
    lip(m,x,.119,.022,2.658,H-.237,.244,0xb0a18a,7)
    for(let f=0;f<8;f++)for(let a of [-1,1]){
     const y=.957+2.55*f
     panel(m,x+a*.542,y,.294,.533,.761,white)
     panel(m,x+a*.542,y+.061,.309,.436,.637,iron)
     panel(m,x+a*.542,y+.314,.325,.428,.059,zinc)
    }
    for(let a of [-1,1]){
     const u=-corner.L*.333+a*.866
     lip(m,u,H-2.125,.039,1.347,1.596,.197,zinc)
     panel(m,u,H-1.775,.264,.871,.729,lead,16)
    }
   })
  }else{
   // Stepped returns towards the five-storey neighbours at 26 and 34.
   const flank=site.edges[3]
   flank.job(m=>{
    for(let j=0;j<4;j++)panel(m,(j-1.5)*flank.L/4,H-.781,.076,flank.L/4-.086,.564,trade?0xb7afa4:0xd9cbb2)
    m.box(-1.322,H+.341,-1.834,1.921,.764,1.429,zinc,21)
   })
  }
  e.job(m=>{
   for(let j=-1;j<2;j++){
    const x=w*j,B=w*.843
    if(site.door===e&&j===0)lobby(m,0,e.level(0),lead)
    else pane(m,x,.744,.035,B-.137,1.501,29)
    panel(m,x,H-.421,.042,B*.872,.249,0x594e47)
    for(let f=0;f<levels-1;f++){
     const y=Y+2.55*f
     panel(m,x,y+.039,.071,B,.882,j===0&&f%4===0?ivory:rails,10)
     panel(m,x,y+.932,.066,B,1.441,white,30+(f+j+2)%3)
     panel(m,x,y+.745,.087,B,.065,0x644d42)
    }
    lip(m,x-B/2-.138,Y-.082,.014,.261,H-Y-.051,.179,0xc0ad8e,7)
   }
  })
 }
 // Maly Lane 23–27. Two shallow white bays on the third and fourth
 // floors terminate in dark glazed balconies directly under the eaves.
 function ochreCourt(site){
  const c=0xd09d5e,Y=2.732,H=13.351,bayX=3.315
  slab(site,5,c,0xc0ad8e,6,
   {0:'ww',1:'nn',4:'ew',7:'nw',8:'ww',9:'twetw',11:'ewwwe'},
   [[9,4.399,1.728,0xc26947],[10,5.415,1.797,0xb35e43],[11,4.436,1.749,0xc26947]],{},[10])
  const {job,L,level}=site.edges[10]
  job(m=>{
   panel(m,0,.258,.019,L,2.939,0xb2a58b,21,L/1.633,1.551)
   for(let j=0;j<7;j++)panel(m,0,.545+.43*j,.039,L,.043,0x776551)
   lip(m,0,3.126,.013,L,.101,.122,0xcebb95)
   lip(m,0,H-.177,.012,L+.21,.164,.297,0x795b42)
   for(let s of [-1,1]){
    const x=s*bayX
    m.box(s*(L/2-.133),H/2,.095,.092,H,.127,0x744f40)
    lip(m,x,Y+2.55,.023,2.204,5.198,.455,0xd4cbbc,6)
    lip(m,x,Y+7.748,.035,2.289,.141,.519,0x625448)
    strip(m,x,Y+7.906,.469,2.119,2.019,5,s<0?zinc:iron)
    for(let d of [-1,1]){
     const a=x+d*1.061
     m.quad([a,10.614,.038],[a,10.614,.454],[a,12.681,.454],[a,12.681,.038],0x889395,17)
    }
    lip(m,x,12.681,.032,2.27,.14,.561,wood)
    m.flat(x,12.833,.321,2.293,.624,snow)
    for(let f=0;f<5;f++){
     const y=f?Y+(f-1)*2.55+.668:.757
     pane(m,s*5.178,y,.075,1.101,1.497,31)
     if(f<4)for(let d of [-1,1])pane(m,x+d*.509,y,f>1?.517:.069,.727,1.525,29)
     if(f>0)for(let d of [-1,1])pane(m,s*1.064+d*.463,y,.071,.686,1.498,29)
     else pane(m,s*1.462,y,.077,.937,1.507)
    }
   }
   front(m,0,level(0),.087,1.1,wood,false)
   lip(m,0,2.244,.053,1.518,.269,.171,0xa18b69,21)
   for(let s of [-1,1]){
    lip(m,s*.639,.087,.067,.171,2.165,.078,0x9e8d70,21)
    circle(m,s*.641,2.742,.074,.21,0x8c7c67,10)
    circle(m,s*.641,2.742,.098,.153,0xb9a68c,10)
   }
   circle(m,0,2.708,.113,.278,0x867660,12)
   circle(m,0,2.708,.146,.204,0xc1ac8d,12)
  })
 }
 function audioCourt({edges,shell,door},shop){
  const H=shop?3.981:4.553
  shell(H,shop?0xb58a6d:0xc49182,shop?7:6,0x62544c,lead)
  for(const e of edges){
   const {i,L,job,level}=e,N=shop?3:5,w=L/N
   job(m=>{
    if(L>8){
     for(let q=0;q<N;q++){
      const x=w*(q+.5-N/2)
      if(e===door&&abs(x)<1.07)continue
      if(i===3&&!shop){
       lip(m,x,.052,.04,w-.213,2.669,.102,lead)
       for(let j=0;j<13;j++)panel(m,x,.103+j*.187,.157,w-.352,.028,iron)
      }else{
       strip(m,x,shop?.625:1.021,.067,w-.281,shop?1.833:1.512,4,0x786057)
       for(let j=-5;j<=5;j++)panel(m,x+j*w*.078,1,.141,.029,1.56,iron)
      }
      lip(m,x-w/2,.27,.045,.147,H-.354,.162,tint(shop?rust:0xab7969,.93))
     }
    }
    lip(m,0,H-.145,-.057,L+.071,.137,.299,lead)
    m.flat(0,H+.019,.072,L+.104,.346,snow)
    if(e===door){
     const y=level(0)
     front(m,0,y,.033,1.937,shop?iron:lead,shop)
     lip(m,0,2.704,.066,shop?4.161:5.054,.763,.156,0x292f33)
     m.label(0,3.051,.235,shop?3.5:4.261,.489,shop?'АВТОСВЕТ':'АВТОЗВУК',shop?'#ffc985':'#f1ece2','#2a3035')
     for(let x of [-1.631,1.532]){
      m.beam([x,3.636,.067],[x,3.477,.51],.037,zinc)
      m.box(x,3.427,.506,.382,.104,.24,iron)
     }
    }
   })
  }
 }
 // Two small courts, photographed separately. The typography is drawn
 // here in strips so the whole group shares one atlas page.
 function workshopSigns(ctx,S){
  const words=[
   ['А В Т О С В Е Т','#e8eef3','#252832'],
   ['ШИНОМОНТАЖ','#f7bd4c','#193546'],
   ['Автоэлектрик','#fff3e6','#452d3a'],
   ['П Р И Ё М Н А Я','#fff1d9','#aa2827'],
   ['МОЙКА  •  24','#f1ebe4','#a62226'],
   ['РЕМОНТ ДВИГАТЕЛЯ','#9a332f','#ecdfcf'],
   ['ДЕТЕЙЛИНГ','#271f1a','#d6944f'],
   ['С Е Р В И С','#ffce71','#26272b']
  ]
  ctx.textAlign='center';ctx.textBaseline='middle'
  for(let i=0;i<words.length;i++){
   const [word,color,bg]=words[i],y=i*S/8
   ctx.fillStyle=bg;ctx.fillRect(0,y,S,S/8)
   ctx.fillStyle=color;ctx.font='bold 23px Arial'
   ctx.fillText(word,S/2,y+16.7,S-22)
   ctx.fillStyle='#fffbda55';ctx.fillRect(1,y+3,S-2,1.3)
   ctx.fillStyle='#110d1070';ctx.fillRect(1,y+28,S-2,2)
  }
 }
 function fascia(m,x,y,z,w,h,style){
  const id=atlas.art?.('lowbank-workshops',workshopSigns)??6
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
   m.point([x+(u-.5)*w,y+v*h,z],white,id,.013+.974*u,(style+.081+.838*(1-v))/8)
 }
 function motorShutter(m,x,y,z,w,h,paint,closed=true){
  lip(m,x,y,z,w,h,.067,iron)
  const Z=z+.081
  panel(m,x,y+.066,Z,w-.141,h-.135,closed?paint:0x1d2123,10)
  const limit=closed?.1:h-.57
  for(let v=h-.176;v>limit;v-=.131){
   panel(m,x,y+v,Z+.013,w-.142,.123,paint)
   panel(m,x,y+v,Z+.017,w-.147,.019,tint(paint,1.29))
  }
  for(const s of [-1,1])lip(m,x+s*(w/2-.056),y+.016,Z,.096,h-.031,.043,zinc)
  if(!closed){
   panel(m,x,y+h-.731,Z+.026,w*.54,.044,0xf2f9de,-1)
   panel(m,x-w*.293,y+.134,Z+.028,w*.149,.849,0x353d43,10)
   panel(m,x+w*.321,y+.124,Z+.028,w*.075,1.693,0x334763)
   m.glow(x,y+h-.746,Z+.074,.271,0xe5f1ee)
  }
 }
 function autoLight({shell,edges}){
  const H=3.724,leaf=0x789641,rose=0xe29d88,trim=0x52565a
  shell(H,leaf,6,rose,trim)
  for(const {job,L,i} of edges)job(m=>{
   panel(m,0,.32,.018,L,.257,rose,6)
   if(i===2)for(let s of [-1,1])pane(m,2.77*s,1.568,.032,1.684,.711,16)
   if(i===3)for(let j=0;j<20;j++)panel(m,(j-9.5)*.216,.056,.031,.199,H-.194,0x969493,10)
  })
  // Seen from the north. The left bay has a glazed wicket and steel
  // sheeting. The right door rolls up between two coral-coloured rails.
  edges[0].job(m=>{
   const y=edges[0].level(0)
   panel(m,-2.564,y,.049,4.039,2.343,0x919592,10)
   for(let j=0;j<29;j++)panel(m,-4.513+.136*j,y,.063,.029,2.326,tint(zinc,.72))
   lip(m,-2.557,2.231,.043,4.139,1.065,.148,trim)
   fascia(m,-2.532,2.566,.202,3.911,.633,0)
   for(let s of [-1,1]){
    let x=-2.56+s*1.117
    panel(m,x,2.342,.215,.538,.13,glass)
    panel(m,x,2.371,.227,.427,.054,snow,-1)
    for(let j=0;j<3;j++)panel(m,x+s*(.357+j*.107),2.358+j*.047,.224,.165,.027,gold)
   }
   strip(m,-3.322,.771,.079,1.913,1.224,2,snow)
   for(let j=0;j<3;j++){
    const u=-3.606+j*.194
    panel(m,u,1.661,.119,.133,.159,[0xdb4743,0xe3cc43,0x8cbe60][j])
   }
   for(let u of [-4.292,-2.324])panel(m,u,.726,.122,.056,1.311,snow)
   panel(m,-3.309,2.011,.123,2.021,.065,snow)
   front(m,-1.471,y,.088,1.456,white,true,2.108)
   panel(m,-1.479,y+.219,.251,1.143,.586,0x929d9e,10)
   for(let j=0;j<4;j++)panel(m,-1.943+.304*j,.282,.271,.029,1.687,lead)
   lip(m,0,3.293,.034,9.369,.096,.117,rose)
   for(let x of [-4.56,-.504,1.514,4.402])lip(m,x,.432,.033,.116,2.906,.096,rose)
   motorShutter(m,2.956,y,.044,2.762,3.208,0xa9a9a7)
   m.box(3.772,3.57,.156,.316,.145,.226,iron)
   panel(m,3.771,3.531,.278,.234,.067,white,-1)
   m.beam([-4.573,3.484,.141],[-3.73,3.405,.137],.021,iron)
   m.beam([-3.73,3.405,.137],[-.387,3.337,.137],.021,iron)
   // A narrow duct follows the parapet towards the pipe bracket.
   m.beam([4.507,3.408,.055],[4.507,3.408,.873],.118,0x7f5244)
   m.cone(4.507,y,.841,.081,.081,3.412,0x825640,9,10)
   m.cone(4.507,y,.841,.213,.183,.309,0x776b5e,10,21)
   m.beam([4.507,3.424,.841],[4.507,3.424,4.697],.228,0x89857e,10)
   for(let i=0;i<6;i++)m.box(4.507,3.421,.958+.689*i,.259,.26,.051,0x675648)
   m.beam([4.507,3.422,4.697],[4.507,3.422,9.766],.244,lead,10)
   m.cone(4.507,y,9.309,.098,.098,3.418,0x704739,10,10)
   m.cone(4.507,y,9.309,.248,.197,.238,0x716761,10,21)
   for(let j=0;j<7;j++)m.box(4.507,3.421,4.873+j*.71,.262,.275,.047,0x53463f)
  })
 }
 // The small transformer house by the riverside car park.
 function exchangePower({edges,shell}){
  const H=2.566,blue=0x175e9d,crimson=0xc03c50,pink=0xe390a2
  shell(H,0xe5e7db,6,0xc0b5ac,0x8c8179)
  for(const {L,i,job} of edges){
   job(m=>{
    const a=L*.5
    lip(m,0,H-.104,-.041,L+.289,.102,.195,lead)
    m.flat(0,H+.019,.071,L+.287,.237,snow)
    if(i===1||i===2){
     const x=i===2?-a+.311:a-.311
     lip(m,x,1.616,.029,1.232,.721,.052,0x305b74)
     for(let j=0;j<7;j++)panel(m,x,1.676+j*.086,.092,1.168,.041,0x5b8da5)
    }
    const p=(u,v)=>[u*L-a,v*H,.032]
    m.tri(p(0,.15),p(.409,.471),p(.354,.113),pink)
    m.tri(p(.354,.113),p(.409,.471),p(.624,.083),crimson)
    m.tri(p(.409,.471),p(.634,.582),p(.624,.083),0xe37987)
    m.tri(p(.624,.083),p(.894,.289),p(.634,.582),0xe0a1a5)
    if(i===3){
     m.tri(p(0,.96),p(.231,.705),p(.231,.96),0xecafb7)
     m.tri(p(0,.119),p(.231,.705),p(0,.693),crimson)
     m.tri(p(.231,.705),p(.441,.96),p(.231,.96),0xd05767)
     for(let j=-1;j<2;j++){
      const x=j*1.123
      lip(m,x,.091,.042,.85,1.731,.057,0x23466e)
      for(let s of [-1,1]){
       const u=x+s*.199
       panel(m,u,.124,.114,.382,1.662,blue,10)
       for(let v of [.219,1.646])panel(m,x+s*.368,v,.132,.075,.039,zinc)
      }
      panel(m,x-.158,1.125,.141,.201,.162,white)
      m.tri([x-.236,1.141,.151],[x-.083,1.141,.151],[x-.163,1.263,.151],red)
      m.box(x+.072,.884,.164,.042,.183,.052,iron)
     }
    }
   })
  }
 }
 function watch({shell,edges}){
  const H=4.753,rail=0x392f2a
  shell(H,0xe3d7c6,6,0x80695d,wood)
  for(const {job,L,i} of edges)job(m=>{
   lip(m,0,H-.175,-.027,L+.144,.138,.212,wood)
   if(i===2){
    hip(m,L+.156,2.489,H,1.305,0x8e5441,.532)
    pane(m,.437,3.012,.045,.882,1.014,16)
    front(m,-.729,2.394,.077,.814,rail,false,1.898)
    front(m,-.729,0,.068,.814,rail,false,1.948)
    m.tread(-.785,2.312,.71,1.145,.162,1.43,rail,23)
    m.flat(-.785,2.401,.71,1.145,1.43,snow,3)
    const a=2.31,b=-.216,n=13,rise=2.393/n
    for(let j=0;j<n;j++){
     const x=mix(a,b,(j+.5)/n),y=rise*(j+1)
     m.tread(x,y-.038,.819,(a-b)/n+.005,.076,1.184,rail,10)
     m.flat(x,y+.005,.819,.169,1.099,snow,3)
    }
    for(let z of [.224,1.416]){
     m.guard((a+b)/2,z,a-b,.064,3.38)
     m.beam([a,.031,z],[b,2.368,z],.086,rail)
     m.beam([a,.896,z],[b,3.272,z],.05,rail)
     for(let q=0;q<=6;q++)m.box(mix(a,b,q/6),.461+2.393*q/6,z,.037,.89,.037,rail)
    }
    m.guard(-.788,1.417,1.15,.064,3.31)
    m.guard(-1.354,.714,.07,1.43,3.32)
    for(let q=0;q<=9;q++)m.box(-1.354+.126*q,2.83,1.416,.032,.87,.032,rail)
    m.box(-.788,3.268,1.416,1.19,.066,.066,rail)
    m.box(-1.354,3.268,.712,.066,.066,1.435,rail)
    m.box(-1.354,1.632,1.416,.069,3.264,.069,rail)
    m.address(0,.018,1.554,.04,.405,.222,'20А')
   }
   if(i===1||i===3){
    pane(m,0,3.026,.061,.799,1.009,16)
    if(i===3){
     panel(m,0,3.021,.096,.043,1.008,white)
     panel(m,0,3.663,.098,.798,.055,white)
     panel(m,0,2.978,.102,1.021,.06,zinc)
    }
   }
   if(i===0){
    pane(m,-.234,3.044,.058,.862,.951,16)
    panel(m,-.234,3.043,.093,.041,.952,white)
    panel(m,-.234,3.688,.095,.858,.049,white)
   }
  })
 }

 // Different cabinet sizes, motor gates and brick plant housings.
 function plantRoom({edges,main,shell,door},kind,c,H,gate=main.i,paint=lead,roof=0xaa8660){
  const corrugated=kind==='box',warm=kind==='heat',garage=kind==='shed'
  shell(H,c,corrugated?10:7,0x766e66,paint)
  for(const e of edges){
   const {i,L,job,level}=e,N=garage?max(1,floor(L/2.54)):1
   job(m=>{
    if(corrugated){
     for(let q=.093;q<L;q+=.137)panel(m,q-L/2,.281,.022,.021,H-.449,tint(c,.799))
     for(let s of [-1,1])lip(m,s*(L/2-.078),.08,.015,.109,H-.163,.047,paint)
    }
    lip(m,0,H-.174,.017,L,.146,.138,paint,10)
    m.flat(0,H+.028,.075,L+.135,.271,snow)
    if(i===gate||e===door){
     const dw=min(garage?2.54:2.17,L/N*.881),h=min(garage?2.634:2.163,H-.303)
     for(let j=0;j<N;j++){
      const x=(j+.5-N/2)*L/N,y=level(x)
      lip(m,x,y+.012,.044,dw,h,.074,iron,10)
      for(let s of [-1,1]){
       const u=x+dw*s*.239
       panel(m,u,y+.086,.143,dw*.459,h-.133,paint,10)
       if(!garage)for(let f=0;f<6;f++)panel(m,u,y+.247+f*.073,.159,dw*.337,.034,iron)
       m.box(x+s*.095,y+1.153,.184,.043,.23,.051,zinc)
       for(let v of [.313,h-.23])panel(m,x+s*dw*.444,y+v,.169,.145,.066,iron)
      }
      if(!garage&&!warm){
       const X=x-dw*.215,Y=y+1.427
       m.tri([X-.171,Y,.17],[X+.171,Y,.17],[X,Y+.282,.17],0xffcc37)
       m.tri([X+.038,Y+.228,.181],[X-.057,Y+.119,.181],[X+.015,Y+.119,.181],iron)
       m.tri([X-.017,Y+.148,.182],[X+.051,Y+.148,.182],[X-.038,Y+.032,.182],iron)
      }
     }
    }else if(!garage&&L>2.34){
     const n=warm?max(1,floor(L/2.19)):1
     for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*L/n
      if(warm&&i%2===0)pane(m,u,1.187,.041,1.193,1.23,16)
      else{
       lip(m,u,H-1.024,.027,1.125,.577,.091,iron)
       for(let f=0;f<7;f++)panel(m,u,H-.996+f*.071,.136,1.07,.037,zinc)
      }
     }
    }
   })
  }
  main.job(m=>{
   if(garage)hip(m,main.L,edges[(main.i+1)%edges.length].L,H,.757,roof,.031)
   else if(warm){
    for(let s of [-1,1]){
     m.cone(s*.52,H,-1.272,.167,.167,1.346,lead,8,10)
     m.cone(s*.52,H+1.351,-1.272,.35,.066,.207,paint,8)
    }
   }else if(!corrugated){
    m.box(-.38,H+.137,-1.066,.543,.294,.614,lead,10)
    m.flat(-.38,H+.302,-1.066,.604,.669,snow)
   }
  })
 }
 function spare({edges,shell,door}){
  // The ochre storefront wraps the corner at Epronovskaya. Public steps
  // face south, the closed side door remains on the east wall.
  const C=0xa98c5c
  shell(4.127,C,11,0x7d695b,0x675044)
  for(const e of edges){
   const {i,L,job}=e
   job(m=>{
    if(L<2.5)return
    const n=Math.ceil(L/1.221),w=L/n
    lip(m,0,3.019,.032,L,.988,.162,C,10)
    for(let j=0;j<n;j++){
     const x=(j+.5-n/2)*w
     panel(m,x-w/2,3.034,.201,.023,.958,lead)
     if(i!==8&&i!==9&&i!==1)continue
     if(e===door&&abs(x)<1.07)continue
     panel(m,x,.49,.068,w-.069,2.503,0x92acaa,17)
     panel(m,x,2.482,.092,w-.031,.055,0x7f785a)
     panel(m,x,1.151,.092,w-.091,.042,0x81785e)
     panel(m,x,.467,.112,w-.089,.076,0xaca78e)
     lip(m,x-w/2,.41,.026,.067,2.618,.115,0xc0ad81)
     m.flat(x,.462,.153,w+.014,.239,snow)
    }
    if(i===9){
     front(m,-1.738,.342,.102,2.174,white)
     for(let j=0;j<4;j++)m.tread(-1.738,j*.079+.056,.391,2.913,.094,1.281-j*.179,0xb7a48b,21)
     for(let s of [-1,1]){
      const x=-1.738+s*1.41
      m.beam([x,1.342,.169],[x,1.022,1.083],.038,zinc)
      for(let z of [.172,1.063])m.box(x,.646,z,.047,.992,.048,zinc)
     }
     lip(m,-1.738,2.907,.033,3.389,.29,1.113,0x8e7858)
     panel(m,-1.738,2.867,1.144,3.38,.064,0x6a5846)
     m.flat(-1.738,3.214,.602,3.4,1.151,snow)
    }
    if(e===door)front(m,0,0,.074,1.711,0xc7c2a8)
   })
  }
 }

 function hugo({shell,edges,door,main},street){
  const c=street?0xc2b39b:0xaf8066,H=street?3.762:3.164
  shell(H,c,street?6:7,0x645f5b,street?0x594334:lead)
  for(const e of edges){
   if(e.L<1.38)continue
   const {i,L,job,level}=e,N=street?4:max(1,floor(L/1.741)),w=L/N
   job(m=>{
    if(e===door)front(m,0,level(0),.059,1.881,lead,false)
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w
     if(e===door&&abs(x)<1.334)continue
     if(street){
      const X=x+(i===2&&j===3?.181:0)
      panel(m,X,.932,.033,.922,1.019,wood)
      panel(m,X,.981,.047,.801,.911,0xa39378,10)
      for(let d=-3;d<=3;d++)panel(m,X+d*.111,.988,.091,.029,.919,iron)
      m.flat(X,.937,.104,1.075,.227,snow)
     }else{
      lip(m,x,H-1.024,.045,.926,.621,.097,0x66544c)
      for(let q=0;q<5;q++)panel(m,x,H-.914+.103*q,.155,.827,.043,iron)
     }
    }
    lip(m,0,H-.22,.028,L+.094,.201,.266,street?0x604836:lead)
   })
  }
  main.job(m=>{
   if(street)hip(m,main.L,6.852,H,1.815,0x8c4a3e,.476)
   else{
    m.box(.334,H+.308,-1.994,1.589,.717,1.314,zinc,10)
    m.flat(.334,H+.694,-1.994,1.706,1.449,snow)
    for(let j=0;j<4;j++)panel(m,.334,H+.14+j*.112,-1.316,1.354,.047,iron)
    m.box(-.672,H+.198,-3.873,3.226,.414,2.146,lead,10)
    m.flat(-.672,H+.419,-3.873,3.376,2.278,snow)
   }
  })
 }
 function schoolWing({shell,edges,door},val){
  const pale=val?0xcfc4a9:0xdad7cc,h=val?2.978:2.886,H=h*2+.695
  shell(H,pale,val?7:37,val?0x645d56:0x8c3934,0x89887b)
  for(const e of edges){
   if(e.L<1.6)continue
   const {i,L,job,level}=e
   job(m=>{
    const hall=i===(val?8:18),N=L>12?5:L>7.35?2:1,w=L/N
    if(val&&i===11){
     for(let s of [-1,1])foundationShrubs(m,s*L*.321,level(s*L*.321),.439,4,.648,1.366)
    }
    if(!val){
     panel(m,0,.355,.021,L,.387,0x8c3934,6)
     for(let v=.749;v<H-.167;v+=.596)panel(m,0,v,.025,L,.019,0xaaa79c)
     const cells=Math.round(L/.597)
     for(let j=1;j<cells;j++)panel(m,(j/cells-.5)*L,.744,.026,.017,H-.893,0xaaa79c)
    }
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w
     const bank=w>4.65,W=bank?3.77:w*.797
     for(let r=0;r<2;r++){
      if(!r&&(hall||e===door&&j===2))continue
      const y=h*r+.868
      panel(m,x,y-.088,.022,W+.281,2.095,0x958977)
      strip(m,x,y,.048,W,1.818,bank?5:3,white)
      lip(m,x,y-.112,.028,W+.203,.075,.216,0x999492)
      m.flat(x,y-.025,.133,W+.24,.226,snow)
     }
    }
    const a=level(0)
    if(e===door||hall){
     front(m,0,a,.068,1.974,0x647477)
     lip(m,0,a+2.42,.013,3.051,.193,.816,lead)
     m.flat(0,a+2.63,.425,3.116,.845,snow)
     if(e===door)m.address(0,val?1.471:1.248,a+1.483,.04,.621,.355,val?'25':'26')
     if(!val)for(const d of [-1,1])m.box(d*1.129,1.23,.694,.124,2.455,.132,0x72695f)
    }
    for(let x of L>7?[-L*.465,L*.465]:[-L*.429])m.box(x,H*.503,.119,.086,H-.137,.102,0x737477)
    for(let h of [3.097,H-.618])panel(m,0,h,.046,L,.094,tint(pale,.76))
    if(L>12)m.box(-5.195,H+.23,-1.827,.69,.79,.981,zinc,10)
   })
  }
 }
 // Waterworks on Novy Val 23A, identified from the municipal address.
 // The winter panorama also shows the upper edge of one pale wall.
 function pumpHouse({shell,edges,door}){
  const H=3.393
  shell(H,0xe7e6df,37,0x696b6c,0x898c8b)
  for(const e of edges)e.job(m=>{
   const {i,L}=e,N=L<3.6?1:L<6?2:L<10?3:7
   lip(m,0,H-.132,.014,L+.163,.162,.179,0x868985)
   m.flat(0,H+.051,.076,L+.165,.291,snow)
   if(i===0||i===6){
    for(let q=1;q<5;q++)panel(m,L*(q*.2-.5),.373,.028,.021,H-.555,0xb5b3aa)
    m.beam([-L*.403,3.168,.101],[L*.392,3.1,.123],.037,0x474846)
    panel(m,0,H-.329,.054,L,.069,0x645f58)
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*L/N
    if(e===door&&j===3||N===1&&i===5){
     front(m,x,0,.033,1.536,0x5d706b,false)
     lip(m,0,2.359,.013,2.168,.118,.549,lead)
     if(e===door)m.address(0,1.207,1.131,.061,.686,.227,'23А')
    }else if(N===1){
     lip(m,x,1.928,.055,1.055,.736,.094,lead)
     for(let q=0;q<5;q++)panel(m,x,2.017+q*.129,.174,.924,.059,iron)
    }else if(i===6&&j===5){
     front(m,x,0,.026,1.962,0x69716c,false,2.669)
     m.label(x,2.927,.091,1.76,.333,'ПОЛОЦКАЯ','#faf0e0','#315368')
    }else if(N===7&&j%3===0){
     lip(m,x,.361,.036,1.838,2.58,.098,0xbcb8af,37)
     lip(m,x,1.769,.152,1.464,.831,.071,lead)
     for(let q=0;q<7;q++)panel(m,x,1.848+q*.099,.249,1.321,.037,iron)
    }else{
     strip(m,x,1.457,.051,L/N-.329,1.163,3,0xeae3d5)
     lip(m,x,1.364,.002,L/N-.104,.078,.199,zinc)
    }
   }
   if(L>6){
    for(let x of [-L*.471,L*.471])m.box(x,1.665,.116,.103,3.262,.093,lead)
    if(i===6||i===0)for(let x of [-5,5]){
     m.box(x,H+.26,-1.61,.812,.687,.788,0x878985,10)
     m.flat(x,H+.62,-1.61,.921,.835,snow)
    }
   }
  })
 }
 function archTop(m,x,y,z,w,c,k=0,rise=w*.28){
  const pt=i=>[x+w*.5*cos(i*PI/6),y+rise*sin(i*PI/6),z]
  for(let i=0;i<6;i++)m.tri(pt(i),pt(i+1),[x,y,z],c,k)
 }
 function lancet(m,x,y,z,w,h,top=false){
  const a=top?.524:.232,w2=w*.49
  panel(m,x,y-.054,z,w+.135,h+.116,0x572e27)
  panel(m,x,y,z+.016,w,h,white,16)
  archTop(m,x,y+h,z,w+.167,0x602e27,0,a+.119)
  archTop(m,x,y+h,z+.024,w,0x8b9b9e,0,a)
  panel(m,x,y+h-.035,z+.045,w,.067,white)
  panel(m,x,y+.019,z+.051,.048,h+.107,white)
  m.flat(x,y-.009,z+.12,w+.183,.226,snow)
  if(top)for(let s of [-1,1])m.beam([x+s*w2,y+h+.157,z+.087],[x,y+h+.791,z+.087],.091,0x783c31)
 }
 function gable(m,x,y,z,w,rise,c,cap){
  const apex=[x,y+rise,z]
  m.tri([x-w/2,y,z],apex,[x+w/2,y,z],c,7)
  for(let s of [-1,1]){
   m.beam([x+s*w/2,y,z+.052],[x,y+rise,z+.052],.148,cap)
   m.beam([x+s*w/2,y+.086,z+.052],[x,y+rise+.086,z+.052],.061,snow)
  }
 }
 function institute({shell,edges,door}){
  const H=13.353,plum=0xc58b77,stucco=0xc56e53,frieze=0xd9c7a6
  shell(H,stucco,6,0x82594d,lead)
  const wings=[[27,8.36],[28,8.989],[22,7.66],[15,8.276],[18,8.042]]
  for(let [i,D] of wings){
   const {L,job}=edges[i]
   job(m=>hip(m,L,D,H,2.638,0xb06043,.271))
  }
  for(const e of edges){
   if(e.L<1.6)continue
   const {i,L,job,level}=e,N=i===27?23:max(1,Math.round(L/2.226)),w=L/N
   const main=i===27,trim=main||i===28||i===22
   if(i===29||i===9||i===4){
    // West entrance in a patch of lilac render. The inner wall at the
    // head of the yard carries a row of segmental classroom arches.
    const port=i===29,arches=i===9,W=L/(port?5:arches?6:8)
    job(m=>{
     panel(m,0,.151,.02,L,H-.337,0xcd8568,7,L/2.35,H/2.35)
     if(port)panel(m,0,.956,.038,L,3.126,0xba9cae,6,L/4,1)
     for(let j=0;j<(port?5:arches?6:8);j++){
      const x=(j+.5)*W-L*.5
      for(let f=0;f<4;f++){
       const y=1.625+2.874*f
       if(!f&&port&&j===2)continue
       if(f===0&&(arches||!port))lancet(m,x,y,.083,W*.706,1.547)
       else if(port&&j===3&&f===2)lip(m,x,y,.092,W*.64,1.811,.046,0xc57858,7)
       else{
        pane(m,x,y,.079,W*.645,1.818,16,j%3===0?0xaf8f72:white)
        panel(m,x,y+1.23,.116,W*.652,.058,j%3===0?wood:white)
       }
      }
      if(!port||j!==2)panel(m,x,.329,.064,.781,.432,iron,16)
     }
     if(port){
      for(let y of [3.916,6.817,12.673])lip(m,0,y,.048,L,.159,.228,0x844938)
      front(m,0,level(0),.128,1.704,wood,false,2.572)
      for(let s of [-1,1]){
       lip(m,s*1.013,.152,.057,.331,2.552,.366,0xd39865)
       lip(m,s*1.013,2.451,.113,.538,.226,.399,0xc28b60)
       lip(m,s*1.674,4.072,.092,.183,2.685,.144,0x9d5439,7)
      }
      lip(m,0,2.682,.108,2.635,.211,.429,0xd7ac7b)
      archTop(m,0,2.861,.272,2.732,0xdfa270,0,.897)
      archTop(m,0,2.861,.297,2.144,0x9e5e3b,0,.676)
      circle(m,0,3.027,.357,.351,0xcf945f)
      circle(m,0,3.027,.379,.219,0xe8c08f)
     }
    })
    continue
   }
   if(i===25||i===26||i===18){
    job(m=>{
     // The brick end wall faces the north approach along Maly Pereulok.
     panel(m,0,.373,.063,L,H-.586,i===26?0xa35b45:0xe3dbbd,i===26?7:6,L/3,H/3)
     if(i===26)lip(m,0,.469,.074,L,.151,.184,0x774038)
     for(let q=0;q<4;q++){
      const n=i===26?1:3
      for(let j=0;j<n;j++){
       const x=L*((j+.5)/n-.5)
       strip(m,x,1.87+q*2.85,.108,i===26?4.361:1.757,i===26?.784:1.644,4,white)
      }
     }
    })
    continue
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w,tower=main&&j===17,raised=main&&(j<5||j>17)
    job(m=>{
     const z=raised?.249:.016
     if(raised)lip(m,0,.261,.014,w,H-.412,.208,0xb56550,6)
     panel(m,0,.352,z+.015,w,1.426,plum,6,w/2,.67)
     if(tower||e===door&&j===11){
      front(m,0,level(x),.192,1.482,white)
      if(tower){
       archTop(m,0,2.183,.246,1.482,wood,0,.489)
       for(let s of [-1,1])lip(m,s*.972,.279,.017,.24,2.637,.318,frieze)
       lip(m,0,2.782,.044,2.527,.205,.405,frieze)
       m.label(1.604,2.455,.312,.591,.266,'32')
      }
     }else panel(m,0,.436,z+.047,.847,1.079,lead,17)
     for(let r=0;r<4;r++){
      const y=2.276+2.787*r,upper=r>1
      if(tower){
       panel(m,0,1.986+2.797*r,.067,w,2.761,0xd1936c,6)
       for(let u of [-.57,0,.57])panel(m,u,y+(r?0:.814),.097,.414,r?2.151:1.291,white,16)
      }else{
       const W=w*(upper?.759:.655),h=upper?1.77:1.992
       if(trim&&r===3&&!raised)panel(m,0,y-.36,z+.036,w,2.261,frieze,6,.72,1)
       panel(m,0,y-.046,z+.059,W+.105,h+.101,wood)
       panel(m,0,y,z+.075,W,h,(r+j)%3?white:0xb89c7a,30+(j+r)%3)
       if(trim)panel(m,0,y+1.285,z+.092,W,.069,(j+r)%3?white:wood)
       if(trim&&!upper)m.flat(0,y,z+.145,W+.175,.143,snow)
       if(main&&!raised&&r===0){
        panel(m,0,4.329,z+.052,W,.691,frieze)
        panel(m,0,4.41,z+.077,W-.118,.534,0xaa624b)
       }
      }
     }
     if(trim){
      if(!tower)lip(m,0,1.859,.012,w,.117,.349,frieze)
      for(let y of [7.372,10.122,H-.385])panel(m,0,y,z+.12,w,.164,frieze)
      if(raised||main&&j%4===0)lip(m,-w*.493,2.006,z+.016,.117,H-2.441,.123,0xb46247,7)
     }
    },x)
   }
  }
 }
 function twinSpires(sector){
  const {edges,shell,door}=sector,brick=0xad543c,cornice=0x663223,bronze=0x4d635e,H=10.832
  shell(H,brick,7,0x684d40,cornice)
  // Two narrow roofs and a cross wing, each pitched into the courtyard.
  for(let [i,D] of [[2,5.486],[0,5.204],[3,4.217]]){
   const {L,job}=edges[i]
   job(m=>hip(m,L,D,H,1.759,bronze,.353))
  }
  for(const e of edges){
   if(e.i===1)continue
   const {L,job,level}=e,N=Math.round(L/1.968),w=L/N
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     if(e===door&&abs(x)<1.334)return
     if(e.i!==0||j!==0){
      for(let f=0;f<3;f++)lancet(m,0,1.433+3.066*f,.044,1.061,1.874)
      panel(m,0,.365,.039,.717,.448,iron,16)
     }
     if(j%3===0)lip(m,w*.5,.996,.021,.181,H-1.071,.184,0x95422e,7)
     for(let v of [.884,4.026,7.045,10.321])panel(m,0,v,.104,w,.121,cornice)
     for(let q=0;q<4;q++)panel(m,(q-1.5)*w/4,10.175,.093,.166,.296,cornice)
    },x)
   }
   if(e===door)job(m=>{
    front(m,0,level(0),.044,1.986,wood,false)
    for(let y of [5.048,8.314])lancet(m,0,y,.041,1.071,1.487)
    gable(m,0,2.246,.239,2.708,1.567,brick,cornice)
   })
  }
  const corner=edges[1]
  corner.job(m=>{
   const w=corner.L
   panel(m,0,H-.118,.014,w,1.345,brick,7,2,1)
   for(let x of [-1.104,0,1.104]){
    for(let f=1;f<3;f++)lancet(m,x,1.483+3.061*f,.072,.685,1.694,true)
    for(let k of [-.272,0,.272])panel(m,x+k,H+.305,.047,.157,.581,cornice)
   }
   for(let y of [3.991,7.082,10.382,H+1.201])lip(m,0,y,.026,w,.165,.235,cornice)
   front(m,0,0,.143,1.794,wood,false)
   archTop(m,0,2.184,.221,1.853,wood,0,.664)
   for(let s of [-1,1])lip(m,s*1.127,.059,.119,.351,2.639,.361,0x883b27,7)
   gable(m,0,2.58,.432,2.713,1.451,brick,0x823829)
   circle(m,0,3.126,.454,.242,cornice)
   circle(m,0,3.126,.472,.147,gold)
   // Bonded courses between the two spires and a small recessed roundel.
   for(let y of [4.227,7.321,10.641])panel(m,0,y,.071,w,.095,0xdfb48f)
   for(let j=-4;j<=4;j++)panel(m,j*.364,H+.926,.059,.212,.211,0x713d31,7)
   for(let s of [-1,1]){
    const x=s*2.016
    m.cone(x,.319,0,.733,.733,13.072,brick,8,7)
    for(let y of [.859,3.944,7.006,10.348,11.551,12.747,13.282])m.cone(x,y,0,.812,.826,.138,cornice,8)
    for(let j=0;j<8;j++){
     const a=(j+.5)*PI/4,pt=(r,y,u)=>[x+r*cos(a)-u*sin(a),y,r*sin(a)+u*cos(a)]
     for(let y of [1.328,4.515,7.641,10.75,11.757]){
      const h=y<9?1.986:.752
      m.quad(pt(.696,y,-.101),pt(.696,y,.101),pt(.696,y+h,.101),pt(.696,y+h,-.101),j%3?cornice:white,j%3?0:16)
     }
     m.tri(pt(.751,13.376,-.286),pt(.751,13.376,.286),pt(.751,14.319,0),0xcb7354,7)
    }
    m.cone(x,13.389,0,.727,.031,4.785,bronze,8,25)
    m.cone(x,18.172,0,.092,.032,.827,gold,6)
    m.cone(x,18.497,0,.113,.113,.186,gold,6)
   }
  })
 }
 function schoolhouse({shell,door,edges},boys){
  const n=boys?4:3,H=1.664+n*2.886,brick=boys?0xa95940:0xb26141,cream=0xd4a374
  shell(H,brick,7,0x684d40)
  const long=boys?edges[3]:edges[13]
  long.job(m=>hip(m,long.L,boys?10.727:7.286,H,boys?2.492:1.923,boys?0x68493f:0x738173))
  for(let e of edges){
   if(e.L<1.6)continue
   const {i,L,job,level}=e,N=boys&&L>20?19:max(1,Math.round(L/1.741)),w=L/N
   const side=boys&&L<15
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w,center=boys&&N>16&&abs(j-9)<=1
    job(m=>{
     if(boys)panel(m,0,H-2.965,.037,w,2.788,cream,6,w/2,1.3)
     if(boys&&(center||j%4===0))panel(m,0,1.425,.062,w,H-1.621,tint(brick,.875),7)
     if(e===door&&abs(x)<1.186)return
     if(!side||j%2)for(let f=0;f<n;f++){
      const W=min(w*.716,1.042),y=1.914+f*2.886
      if(boys&&f===3)pane(m,0,y,.072,W,1.681,16)
      else lancet(m,0,y,.087,W,1.762,center&&f===2)
     }
     if(j===0||j===N-1||boys&&j%4===0)lip(m,w*.496,1.514,.06,.147,H-1.637,.133,0x8c412e,7)
     for(let q=0;q<n;q++)panel(m,0,1.492+q*2.886,.086,w,.105,0x724537)
     panel(m,0,.423,.047,.676,.598,iron,16)
     if((boys&&i===3||!boys&&i===0)&&j%3===0){
       for(let q=0;q<3;q++)panel(m,0,.322+q*.134,.073,.673,.028,0xa39982)
       lip(m,0,1.029,.041,.819,.098,.159,0x855047)
     }
     panel(m,0,H-.288,.093,w,.194,0xe4c89e)
    },x)
   }
   if(e===door)job(m=>{
    front(m,0,level(0),.108,1.989,wood)
    lip(m,0,2.257,.029,2.769,.149,.529,lead)
    if(boys){
     for(let y of [5.017,8.359])lancet(m,0,y,.199,1.126,2.087,true)
     for(let x of [-.947,.947])panel(m,x,H-1.756,.178,.177,1.719,0x722f26)
    }else for(let y of [4.67,7.529])lancet(m,0,y,.092,1.117,1.818)
    m.label(0,2.714,.274,1.742,.334,boys?'МОРЕХОДНАЯ, 3А':'МОРЕХОДНАЯ, 3')
   })
  }
 }
 // The kindergartens on Parusnaya and Serpukhovskaya share a plan,
 // but the stairwells, roof, masonry skirt and sun shades differ.
 function nursery({shell,edges,door},west=false){
  const c=west?0xf0d497:0xd9dfb9,H=6.548,green=west?0x75635c:0x416858
  const sill=west?0xf1dfb0:0xc9cdb5,brick=west?0x836452:0x99533e
  shell(H,c,6,brick,green)
  for(const e of edges){
   if([1,5,8,10].includes(e.i))continue
   const {i,L,job,level}=e,N=L>20?7:L>12?5:L>4?2:1,w=L/N
   job(m=>{
    if(i===9&&west)panel(m,0,3.257,.025,L*.537,H-3.59,0xb36a4e,7,L/5,1.3)
    if(i===3){
     if(!west)for(let s of [-1,1])foundationShrubs(m,s*L*.318,level(s*L*.318),.52,6,.774,1.417)
     const rise=west?.949:2.156
     hip(m,L,7.407,H,rise,green)
     if(!west)for(let s of [-1,1]){
      const x=s*5.774
      m.box(x,H+.759,-1.34,1.352,1.192,1.586,green,25)
      panel(m,x,H+.578,-.528,1.154,.693,iron)
      for(let j=0;j<5;j++)panel(m,x,H+.66+j*.119,-.512,1.038,.052,0x718078)
      m.flat(x,H+1.371,-1.343,1.484,1.771,snow)
     }
    }
    lip(m,0,.24,.012,L,west?.303:.512,.034,brick,6)
    lip(m,0,H-.338,.028,L+.078,.164,.149,green)
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,entrance=j===(N-1)/2&&(e===door||i===9)
     if(entrance){
      const a=level(0),frame=west?0x8e372d:0x477358
      front(m,0,a,.063,1.537,frame,!west,2.184)
      lip(m,0,2.315,.071,2.683,.127,.874,green)
      m.flat(0,2.462,.513,2.801,.914,snow)
      for(const s of [-1,1])m.beam([s*.986,2.315,.812],[s*.986,1.849,.083],.061,iron)
      strip(m,0,2.691,.058,1.449,3.073,3,white)
      panel(m,0,3.752,.102,1.463,.104,white)
      if(west){
       for(let s of [-1,1])m.box(.355*s,a+.942,.246,.055,.199,.063,zinc)
       const metal=0x9ea5a0
       m.box(1.368,3.225,.25,.331,.25,.401,metal,10)
       m.beam([1.37,3.225,.251],[2.539,3.225,.251],.192,metal,10)
       m.beam([2.539,3.225,.251],[2.539,H+.518,.251],.192,metal,10)
       for(let t=0;t<5;t++)m.box(2.539,3.51+t*.751,.251,.254,.059,.257,lead)
       m.box(2.539,H+.542,.251,.317,.113,.316,iron)
      }
     }else for(let r=0;r<2;r++){
      const W=min(w*.731,2.377),y=.967+r*2.961
      panel(m,x,y-.08,.036,W+.189,1.976,sill)
      strip(m,x,y,.061,W,1.793,W>1.91?3:2,white)
      lip(m,x,y-.106,.03,W+.203,.091,.18,white)
      if(!west&&r===0){
       lip(m,x,y+1.727,.084,W+.133,.202,.187,wood)
       for(let f=0;f<=j%4;f++)panel(m,x,y+1.665-f*.066,.104,W,.061,0x73503b)
      }
     }
    }
    if(i!==3&&i!==9)panel(m,0,3.166,.072,L,.174,0xf5ebca)
    for(let s of [-1,1])m.box(s*(L/2-.078),3.231,.124,.091,6.419,.086,green)
   })
  }
 }
 function redCollege({shell,edges,door}){
  const c=0xb86245,cool=0xabafb1,H=11.362
  shell(H,c,7,lead)
  for(let e of edges){
   const {i,L,level,job}=e,N=Math.round(L/2.566),w=L/N
   if(i===4){
    job(m=>{
     panel(m,0,.388,.042,L,H-.512,0xe1c7a6,6,L/4,H/3)
     for(let j=0;j<N;j++){
      const x=w*(j+.5-N/2),wide=j<3
      if(j===0||j===2)panel(m,x-w/2,.397,.077,.394,H-.563,red)
      if(j===3)panel(m,x,.388,.078,w,H-.512,0xb13927)
      for(let r=0;r<4;r++){
       if(!r&&j===1){front(m,x,0,.132,1.83,red);continue}
       const y=.819+2.644*r
       if(wide)strip(m,x,y,.116,w-.21,1.728,3,white)
       else if(j===3){circle(m,x,y+.657,.126,.623,white);circle(m,x,y+.657,.145,.517,glass)}
       else pane(m,x,y,.123,1.226,1.447,30)
      }
     }
     lip(m,-L*.351,2.273,.143,w*2.737,.212,.726,red)
    })
    continue
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     panel(m,0,.343,.039,w,2.691,cool,11,w/2,1.4)
     const slate=i===5&&j<3
     if(!slate){
      strip(m,0,.782,.088,w-.486,1.772,2,zinc)
      if(i===5)for(let y of [2.979,5.575,8.171])panel(m,0,y,.048,w-.278,.885,cool,11)
     }else for(let k=1;k<7;k++)panel(m,0,k*.419,.073,w,.022,0x686b72)
     for(let r=0;r<3;r++)pane(m,0,3.831+r*2.585,.082,w-.532,1.915,30+(j%3))
     lip(m,w*.5,.356,.036,.246,H-.579,.122,0xb06649,7)
    },x)
   }
   if(e!==door)continue
   job(m=>{
    const B=.293
    for(let [x,W,word,colour] of [[-5.556,6.224,'РУССКИЙ ХЛЕБ',0x654130],[1.193,7.284,'СИНДБАД',0xa12f27],[7.993,6.151,'КАНЦТОВАРЫ',0x27508a]]){
     panel(m,x,.179,B,W,2.745,0x51433b,11)
     strip(m,x,.405,B+.04,W-.193,1.997,6,white)
     if(word==='СИНДБАД'){
      for(let j=1;j<=5;j++){
       const u=x+(j-2.5)*(W-.193)/6
       if(u<.77)continue
       panel(m,u,.567,B+.062,.947,1.256,0x337cad,6)
       panel(m,u,1.638,B+.064,.944,.168,0xe6e1d7)
      }
     }
     lip(m,x,2.337,.133,W,.658,.724,ivory)
     m.label(x,2.669,.884,W*.759,.431,word,'#fff6db','#'+colour.toString(16))
    }
    for(let x of [-4.526,0,6.854])front(m,x,level(x),.41,1.294,white)
   })
  }
 }
 // The teaching building on Kazanskaya and the long southern annex.
 function lecture({shell,edges,door},n,c,green){
  const H=2.936*n+.62
  shell(H,c,6,0x615c54,lead)
  for(const e of edges){
   const {L,i,job,level}=e,N=max(1,Math.round(L/2.593)),w=L/N
   if(green&&i===1){
    job(m=>{
     for(let f=0;f<n;f++)pane(m,0,.917+2.936*f,.073,1.019,1.512,16)
     for(let s of [-1,1])m.box((L/2-.168)*s,H/2,.132,.099,H-.171,.116,lead)
    })
    continue
   }
   if(!green&&L>18&&i===0)job(m=>hip(m,L,11.44,H,1.694,0x6c7074,.347))
   if(green&&i===0)job(m=>hip(m,L,8.529,H,2.194,0x699081))
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     for(let f=0;f<n;f++){
      const y=.809+f*2.946
      if(f||e!==door||abs(x)>1.678){
       if(n>2&&f>0)panel(m,0,y,.081,w*.711,1.774,white,30+(j+f)%3)
       else strip(m,0,y,.056,w*.777,1.781,3,white)
      }
      panel(m,0,y+1.964,.052,w,.093,tint(c,.845))
     }
     if(j%3===0)lip(m,w*.491,.477,.033,.162,H-.556,.103,tint(c,.926),6)
    },x)
   }
   if(e===door)job(m=>{
    front(m,0,level(0),.074,1.915,wood)
    lip(m,0,2.335,.066,2.977,.124,.783,lead)
    if(green)m.label(0,2.705,.074,1.938,.315,'КАЗАНСКАЯ, 1')
   })
  }
 }
 function tradeWing({edges,shell,door},main){
  const H=(main?6:4)*2.557+.39
  shell(H,main?0xd2c7af:0xa94e37,main?11:7,0x786859)
  for(let e of edges){
   const {i,L,job,level}=e
   if(main&&i===0||!main&&i===5)continue
   if(main&&i===7){
    job(m=>{
     for(let j=-1;j<=1;j++)for(let r=0;r<6;r++){
      const x=j*L/3,y=.677+2.557*r
      pane(m,x,y,.048,L*.198,1.419,31)
      panel(m,x,y+1.047,.096,L*.201,.063,white)
     }
     lip(m,0,H-.267,.027,L,.231,.284,zinc)
     m.box(0,H+.369,-1.358,2.111,.858,1.723,zinc)
    })
    continue
   }
   const N=Math.ceil(L/4.197),w=L/N
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     for(let f=0;f<(main?6:4);f++){
      if(!f&&e===door&&abs(x)<2)continue
      const y=.677+f*2.557
      if(main)panel(m,0,y,.047,w-.031,1.535,0xbdc7d0,17,2,1)
      if(!main||!(j%2))panel(m,0,y,.073,w*.612,1.535,white,31)
      if(main&&j%3===1)panel(m,0,y-.521,.103,w*.319,2.551,0xd2a452,11)
      if(!main){
       panel(m,0,y+1.113,.105,w*.611,.078,ivory)
       panel(m,0,y,.109,.068,1.529,ivory)
       lip(m,0,y-.087,.05,w*.675,.112,.157,0x713925,7)
      }
     }
    },x)
   }
   if(e===door)job(m=>{
    front(m,0,level(0),.104,1.663,iron)
    lip(m,0,2.263,.043,2.587,.193,.631,lead)
    if(!main)panel(m,1.304,1.493,.165,.584,.414,0x404c60)
   })
  }
 }
 function amberFactory({shell,edges,door}){
  const c=0xc06545,stone=0xd2c3ad,ledge=0xa59383,H=9.843
  shell(H,c,7,0x806454)
  edges[0].job(m=>{
   hip(m,19.442,12.764,H,2.095,0x665956)
   for(let x of [-6.782,0,6.675]){
    m.box(x,H+1.67,-6.414,.827,1.881,.753,0x91513e,7)
    m.flat(x,H+2.617,-6.414,.928,.854,snow)
   }
  })
  for(let e of edges){
   if(e.i===3)continue
   const {i,L,job,level}=e,N=i===1?6:i===0?11:10,w=L/N
   const fancy=i===1||i===0
   job(m=>{
    panel(m,0,.37,.036,L,1.834,stone,21,L/2,.916)
    for(let y of [2.265,2.588,5.973,9.408])lip(m,0,y,.024,L,.13,.261,ledge)
    for(let a of [-1,1]){
     const x=a*(L/2-.121)
     lip(m,x,.272,.023,.264,9.051,.105,stone,21)
     for(let j=0;j<20;j++)panel(m,x,.379+.452*j,.151,.323,.135,0x997d67)
    }
    const K=i===1?2:3
    for(let j=0;j<K;j++){
     const x=L*((j+.5)/K-.5)
     m.box(x,H+.423,-1.895,1.385,1.155,1.567,wood,8)
     pane(m,x,H+.22,-1.078,.749,.656,16)
     gable(m,x,H+.968,-1.076,1.576,.625,wood,iron)
    }
    if(e===door||i===1){
     front(m,0,level(0),.124,1.781,wood,false)
     gable(m,0,2.187,.358,2.556,.852,ledge,stone)
    }
   })
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w,wide=j===0||j===N-1
    job(m=>{
     if(abs(x)>1.666||!fancy){
      panel(m,0,.478,.094,.864,1.162,0x4c4946,16)
      for(let d=-2;d<=2;d++)panel(m,d*.147,.48,.127,.029,1.183,iron)
     }
     for(let r=0;r<2;r++){
      const W=min(w*.535,1.053),y=r?6.647:3.164,h=r?1.861:1.923
      panel(m,0,y-.071,.062,W+.133,h+.223,wood)
      panel(m,0,y,.089,W,h,0x9c806a,31)
      panel(m,0,y+h*.762,.121,W,.072,wood)
      if(fancy){
       panel(m,0,y,.128,.047,h,wood)
       for(let side of [-1,1])panel(m,side*W*.353,y,.117,.037,h,wood)
       panel(m,0,y+h*.758,.135,W,.041,stone)
      }
      lip(m,0,y-.124,.067,W+.357,.124,.189,ledge)
      if(!fancy)continue
      for(let s of [-1,1])lip(m,s*(W*.5+.086),y-.067,.062,.133,h+.173,.138,stone)
      lip(m,0,y+h+.081,.087,W+.341,.132,.147,stone)
      if(!r||wide){
       if(!r)panel(m,0,y+h+.064,.247,W+.442,.113,0x645147)
       if((j+r)%2)gable(m,0,y+h+.179,.241,W+.493,.454,ledge,stone)
       else{
        archTop(m,0,y+h+.162,.237,W+.522,stone,0,.448)
        archTop(m,0,y+h+.17,.257,W+.35,ledge,0,.377)
       }
      }
     }
     if(fancy){
      for(let q=-1;q<=1;q++)lip(m,q*w*.328,9.32,.154,.122,.199,.166,stone)
      lip(m,w*.5,2.711,.027,wide?.217:.113,6.661,.082,stone,21)
     }
    },x)
   }
  }
 }
 function marineWing({shell,edges,door}){
  const brick=0xa4442d,plaster=0xc0ad8e,H=9.437
  shell(H,brick,7,0x66594e)
  edges[7].job(m=>{
   const w=10.667,d=3.294
   for(let s of [-1,1])m.quad([-w,H,.112-d*(1+s)],[w,H,.112-d*(1+s)],[w,H+1.933,-d],[-w,H+1.933,-d],0x777675,25,11,1.82)
   m.beam([-w,H+1.937,-d],[w,H+1.937,-d],.113,lead)
   lip(m,0,2.617,.055,21.184,.161,.143,0x734937)
   lip(m,0,H-.244,.055,21.184,.223,.171,0x623d31)
   front(m,0,0,.073,1.322,wood,false)
  })
  for(const e of edges){
   if(e.i===0)continue
   const {i,L,job}=e,N=i===7?15:max(1,Math.round(L/1.981)),w=L/N
   if(i===6){
    job(m=>{
     panel(m,0,2.788,.044,L,H-2.788,plaster,6,2,2)
     gable(m,0,H-.025,.031,L,1.948,plaster,lead)
     for(let y of [4.364,7.777])panel(m,0,y,.088,.346,.562,iron)
     front(m,0,0,.132,1.467,wood,false)
    })
    continue
   }
   if(i!==7)job(m=>{
    panel(m,0,2.285,.032,L,H-2.417,plaster,6,L/2.471,2)
    if(i===3){
     for(let s of [-1,1])m.box(.352*s,4.545,.177,.067,9.316,.064,iron)
     m.guard(0,.153,.946,.328)
     m.box(0,1.128,.221,.853,2.235,.077,0x514839,10)
     for(let d of [-1,1])m.beam([-.391,.994+d*.843,.287],[.391,.994-d*.843,.287],.065,iron)
     m.box(.345,1.203,.317,.123,.144,.082,0xc79954)
     for(let j=6;j<23;j++)panel(m,0,.257+j*.392,.195,.716,.058,iron)
    }
   })
   for(let j=0;j<N;j++){
    const x=w*(j+.5-N/2)
    job(m=>{
     if(i===3)return
     if(i===7){
      panel(m,0,2.898,.034,w-.227,6.039,plaster,6,1,1.681)
      lip(m,w*.5,2.798,.046,.16,6.416,.125,brick,7)
      circle(m,w*.5,7.786,.179,.215,brick,8)
      circle(m,w*.5,7.786,.191,.144,plaster,8)
      for(let side of [-1,1])panel(m,w*.5+side*.153,2.878,.102,.049,6.106,brick,7)
     }
     for(let f=0;f<3;f++){
      if(!f&&i===7&&j===7)continue
      const y=.476+f*3.114,W=f?.844:.768
      panel(m,0,y-.087,.061,W+.139,1.894,brick,7)
      panel(m,0,y,.094,W,1.711,f?0xa38a6c:0x5c5044,16)
      archTop(m,0,y+1.684,.099,W,wood)
      if(!f&&i===7)for(let k=-2;k<=2;k++)panel(m,.122*k,y,.133,.036,1.711,iron)
      panel(m,0,y+1.286,.145,W,.067,wood)
      if(i===7&&f){
       panel(m,0,y,.147,.044,1.712,wood)
       panel(m,0,y+1.361,.137,W,.052,0xb7a189)
       if(f===1)for(let k=-2;k<=2;k++)panel(m,k*.166,y-.287,.118,.092,.245,brick,7)
      }
      m.flat(0,y-.022,.152,W+.137,.174,snow)
     }
    },x)
   }
  }
 }
 function railway({shell,edges,door}){
  const c=0xe5ca9e,dark=0xb17a52,base=0xcab899,H=12.398
  shell(H,c,6,0x785947)
  edges[3].job(m=>{
   hip(m,36.421,8.64,H,2.517,0xad5943,.236)
   for(let x of [-14.632,-9.116,9.116,14.632]){
    m.box(x,H+.434,-1.876,1.361,1.093,1.244,0x984f3c,8)
    gable(m,x,H+.948,-1.191,1.657,.657,dark,red)
    panel(m,x,H+.361,-1.21,.586,.513,white,16)
   }
   lip(m,0,H-.27,.022,10.477,.929,.258,base,6)
   for(let s of [-1,1]){
    for(let u of [2.713,4.963])m.box(s*u,H+.422,.169,.294,1.122,.347,dark,21)
    m.beam([s*2.114,H+.799,.293],[0,H+1.691,.293],.137,base)
   }
   circle(m,0,H+1.117,.381,.937,base)
   circle(m,0,H+1.117,.401,.761,dark)
   circle(m,0,H+1.117,.422,.699,c)
  })
  for(let e of edges){
   const {i,L,level,job}=e,N=L>20?17:4,w=L/N
   const chief=i===3
   // The 111–117 court has four stairs, separate from the central
   // service entrance. Local offsets follow OSM nodes 1497256637–40.
   if(i===1){
    const stairs=[10.813,3.459,-3.944,-11.298]
    for(const [j,x] of stairs.entries()){
     job(m=>{
      const g=level(x)
      lip(m,0,.334,.036,2.181,H-.61,.148,base,6)
      front(m,0,g,.209,1.568,wood,false)
      lip(m,0,g+2.332,.138,2.16,.177,.939,lead)
      m.flat(0,g+2.526,.542,2.19,1.122,snow,3)
      for(let s of [-1,1])m.beam([s*.87,g+2.331,.961],[s*.87,g+1.875,.193],.052,iron)
      courtNumber(m,1.396,g+1.772,.173,String(111+j*2))
      for(let r=0;r<3;r++){
       const y=3.073+2.785*r
       strip(m,0,y,.211,1.202,1.844,2,wood)
       lip(m,0,y-.103,.186,1.383,.11,.203,dark)
      }
      lip(m,0,H-.443,.133,2.29,.226,.194,dark)
     },x)
    }
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     panel(m,0,.377,.043,w,2.874,0xe0d5bd,21,1,1)
     if(i===1&&[2,3,6,9,10,13,14].includes(j))return
     if(chief)for(let k=1;k<7;k++)panel(m,0,.377+k*.407,.061,w,.022,0x89715c)
     for(let r=1;r<4;r++){
      const y=1.173+2.805*r
      panel(m,0,y-.123,.064,1.411,2.101,dark)
      pane(m,0,y,.09,1.116,1.802,29+(r+j)%4)
      if(r===1&&chief)archTop(m,0,y+1.904,.092,1.357,dark,0,.411)
      if(chief||i===0)lip(m,0,y+1.921,.095,1.589,.095,.193,dark)
      if(chief)lip(m,0,y-.149,.074,1.475,.093,.162,base)
     }
     if(j===0||j===N-1||chief&&abs(j-8)===3)lip(m,w*.484,3.198,.03,.184,9.078,.123,dark)
     if(chief){
      for(let y of [3.323,9.181,H-.482])lip(m,0,y,.015,w,.124,.201,dark)
      for(let u of [-.488,.488])lip(m,u,H-.611,.126,.184,.198,.221,base)
     }
     if(e===door&&abs(x)<1.198||chief&&(j===2||j===8||j===14))front(m,0,level(x),.067,1.552,wood)
     else strip(m,0,.747,.106,1.554,1.787,2,wood)
     if(chief&&j===2)m.label(0,2.843,.234,2.446,.413,'ЮКО','#fff5d5','#934634')
    },x)
   }
  }
 }
 // Oktyabrskaya 55, the projecting staircase over a lilac podium.
 // Corrugated balconies turn around the southwestern corner.
 function lilac({shell,edges,door}){
  const plum=0xa997b9,c=0xdfddd1,slab=0x9ba6b7,H=15.526
  shell(H,c,6,0x776b79)
  for(const e of edges){
   if(e.i===0||e.i===1){
    // Recessed north return, seen down the gap between Nos. 53 and 55.
    e.job(m=>{
     panel(m,0,.329,.037,e.L,2.258,plum,6)
     if(e.i===0){
      for(let x of [-1.724,1.724]){
       panel(m,x,1.391,.074,.845,.463,lead)
       for(let q=0;q<5;q++)panel(m,x-.313+.151*q,1.391,.088,.028,.464,zinc)
      }
      lip(m,0,2.53,.022,e.L,.134,.172,zinc)
      for(let f=0;f<5;f++){
       const y=3.181+f*2.519
       pane(m,-1.521,y,.069,1.682,1.54,30+f%3)
       pane(m,1.528,y,.069,.947,1.54,31)
      }
     }else m.box(.37,H*.5,.111,.115,H-.228,.125,lead)
    })
    continue
   }
   const {i,L,job,level}=e,N=[0,0,3,3,5,3][i],w=L/N
   job(m=>{
    panel(m,0,.323,.037,L,2.284,plum,6,L/2,.854)
    for(let j=0;j<N;j++){
     const x=(j+.5-N/2)*w,stair=i===5&&j===1,porch=i===5&&j===0||i===4&&j===4
     if(stair||e===door&&j===2)front(m,x,level(x),.059,1.496,white)
     else if(i!==4)panel(m,x,1.59,.061,.814,.39,0x534851,16)
     for(let r=0;r<5;r++){
      const y=2.591+r*2.519
      if(porch||stair||i===5){
       const glazed=stair||r===0||r===2||r===4
       const W=w*(stair?.752:.941),d=stair?.711:.928
       m.flat(x,y,d*.49,W,d,zinc)
       panel(m,x,y,d,W,.898,glazed?white:slab,10)
       panel(m,x,y-.029,d+.017,W,.063,iron)
       strip(m,x,y+.74,.089,W-.187,1.49,2,white)
       if(glazed)strip(m,x,y+.906,d,W-.056,1.581,3,white)
       for(let s of [-1,1]){
        const X=x+s*W/2
        m.quad([X,y,.006],[X,y,d],[X,y+.899,d],[X,y+.899,.006],glazed?white:slab,10)
        if(glazed)m.quad([X,y+.914,.016],[X,y+.914,d],[X,y+2.493,d],[X,y+2.493,.016],white,16)
       }
       if(r===4)m.flat(x,y+2.532,d*.496,W+.074,d+.104,snow)
      }else if(j===0&&i!==4)panel(m,x,y+.705,.046,.948,1.4,white,16)
      else pane(m,x,y+.667,.058,1.531,1.536,30+r%3)
     }
    }
    lip(m,0,H-.174,.048,L,.144,.123,zinc)
    if(i===5)m.address(.026,.987,1.672,.092,.524,.265,'55')
   })
  }
 }
 function dentistry({shell,edges,door}){
  const aqua=0x298f9a
  shell(5.773,0xd5d8d1,11,0x666d77)
  for(let i of [0,3]){
   const e=edges[i],w=e.L/3
   e.job(m=>{
    if(i===0){
     for(let j=-1;j<2;j++)strip(m,w*j,3.349,.044,w-.31,1.955,3,white)
     strip(m,-w,.588,.043,w-.217,1.675,3,white)
     front(m,0,e.level(0),.067,1.753,white)
     lip(m,0,2.26,.039,e.L,.676,.142,aqua)
     m.label(0,2.597,.197,3.097,.503,'ДИАЛ-СЕНАТ','#f8fbf8','#288e98')
     m.label(-w,2.579,.198,1.658,.355,'КАМЧАТКА','#fff4d4','#276575')
     lip(m,w,.138,.07,w-.308,2.107,.046,0x6c7780)
     for(let j=0;j<13;j++)panel(m,w,.222+j*.149,.138,w-.362,.079,0xa0a7a5)
    }else{
     strip(m,0,3.573,.041,e.L*.661,1.764,4,white)
     strip(m,0,.581,.041,e.L*.661,1.726,4,white)
    }
   })
  }
  if(door!==edges[0])door.job(m=>lobby(m,0,0,lead))
 }
 function hope({shell,edges,door}){
  const blue=0x89a1bc,H=8.827
  shell(H,blue,11,lead)
  for(let e of edges.slice(2)){
   const {i,L,job,level}=e,N=[0,0,4,7,5,6][i],w=L/N
   job(m=>{
    panel(m,0,.046,.04,L,2.676,0x424957,11)
    lip(m,0,2.582,.009,L,H-2.743,.277,blue,11)
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     if(i!==5||j<3){
      if(e===door&&j===3||i===4&&j===2)front(m,x,level(x),.061,1.662,iron)
      else strip(m,x,.283,.063,w-.272,2.086,3,iron)
      lip(m,x-w/2,.144,.008,.246,2.411,.24,blue,11)
     }
     for(let y of [3.311,6.237]){
      strip(m,x,y,.326,w-.451,1.984,3,0xe5e6df)
      panel(m,x,y+1.926,.353,w-.322,.096,iron)
      if(i===4||i===5){
       panel(m,x,y+.893,.358,w-.45,.068,0xe6e9e9)
       for(let s of [-1,1])panel(m,x+s*(w*.5-.129),y-.387,.302,.056,2.731,0x56697d)
      }
     }
    }
    if(i===4||i===5){
     m.label(0,5.744,.359,4.427,.565,'✚ НАДЕЖДА','#ff5854','#50657e')
     m.label(0,2.955,.358,4.918,.518,'РУБЛЁВКА','#ffdea0','#536982')
    }
    if(i===4){
     for(let s of [-1,1])m.box(s*4.07,H+.416,-1.821,.089,1.336,.088,iron)
     for(let j=0;j<5;j++){
      const x=L*((j+.5)/5-.5)
      panel(m,x,H+.031,-.256,.033,.362,iron)
     }
     panel(m,0,H+.369,-.256,L,.037,iron)
    }
   })
  }
 }
 function arcade({edges,shell,door,main},i,H,c,band,name,adjacent,tiles,style=11){
  shell(H,c,style,0x645d54,band)
  for(const e of edges){
   const {L,job,level}=e,N=max(1,Math.round(L/2.373)),w=L/N
   job(m=>{
    const entrance=e===door||i===e.i,street=e.i===i||e.i===adjacent
    const Y=level(0),glazing=H-.917
    if(street){
     panel(m,0,.387,.054,L-.07,glazing-.387,band,11,L/3,1)
     for(let j=0;j<N;j++){
      const x=w*(j+.5-N/2)
      if(entrance&&abs(x)<w*.6)continue
      strip(m,x,.509,.073,w-.193,glazing-.591,2,white)
      lip(m,x,.424,.032,w-.115,.065,.185,zinc)
     }
     lip(m,0,glazing,.069,L+.125,.763,.245,band,10)
     if(name)m.label(0,glazing+.387,.334,min(L-.461,.515*name.length+.693),.507,name,'#fdf5db','#'+band.toString(16).padStart(6,'0'))
     if(name==='ФЬЮЖН'){
      const x=e.i===i?-L*.358:L*.358
      lip(m,x,.292,.089,w*.785,glazing-.306,.181,c)
      lip(m,x,H-.578,.118,w*.916,.506,.29,0xccc8c2,10)
      if(e.i===i)courtNumber(m,x,1.964,.328,'42В')
     }
    }else if(L>5.43){
     for(let x of [-L*.292,L*.292])pane(m,x,H-1.812,.038,1.441,.985,16)
    }
    if(entrance){
     front(m,0,Y,.102,min(1.627,L*.63),street?white:band,street)
     if(H>3.105)lip(m,0,Y+2.356,.016,2.117,.106,.603,band)
    }
    if(L>3)for(let s of [-1,1])m.box(s*(L/2-.117),H*.489,.126,.091,H-.041,.099,band)
   })
  }
  if(tiles)main.job(m=>hip(m,main.L,tiles[0],H,tiles[1],tiles[2]))
 }
 function comfort({edges,shell,door}){
  const H=3.749,c=0xdbd6d3,trim=0x535360,vinous=0x8c3f41
  shell(H,c,11,vinous,iron)
  for(let e of edges)e.job(m=>{
   const {i,L,level}=e
   lip(m,0,2.718,.012,L+.151,.889,.57,trim,10)
   m.flat(0,3.664,.285,L+.182,.723,snow)
   if(i===2||i===3){
    const X=i===2?-L*.318:L*.322
    const palette=['#b82725','#ec6928','#efc329','#258031','#1c92b6','#343da9','#733b80']
    for(let j=0;j<7;j++)m.label(X+(j-3)*.455,3.165,.61,.419,.611,'КОМФОРТ'[j],'#fff9ec',palette[j])
    m.label(-X*.724,3.185,.609,3.424,.512,'КЕРАМИКА','#fffefa','#494858')
    for(let k=0;k<4;k++)panel(m,(k-1.5)*L*.243,2.903,.595,.036,.61,iron)
    for(let j=0;j<3;j++){
     const x=-X*.728+(j-1)*1.748
     strip(m,x,.987,.049,1.451,1.588,3,white)
     for(let s=-4;s<=4;s++)panel(m,x+s*.158,.989,.132,.029,1.588,lead)
    }
   }
   if(e===door){
    const y=level(0)
    front(m,0,y+.458,.046,1.43,iron)
    for(let j=0;j<4;j++)m.tread(0,y+.066+.124*j,.811-.214*j,2.218,.142,.338,zinc,21)
    for(let s of [-1,1]){
     const X=s*1.127
     m.box(X,y+.243,.624,.211,.548,1.228,vinous)
     m.beam([X,y+1.317,.078],[X,y+.947,1.193],.048,iron)
     for(let d of [.14,1.139])m.box(X,y+.744,d,.044,1.071,.041,iron)
    }
   }
  })
 }
 function spar({shell,edges,door}){
  const c=0xe0c08e,scarlet=0xc52325,H=3.831
  shell(H,c,6,0x534743)
  for(const e of edges){
   if(e.i===8)continue
   const {i,L,job,level}=e,N=Math.round(L/2.42),w=L/N
   job(m=>{
    if(i===1||i===5||i===3){
     panel(m,0,.074,.022,L,.583,0x4e4240,21,L/3,.277)
     for(let j=0;j<N;j++){
      const x=w*(j+.5-N/2)
      if(i===3&&abs(x)<2)continue
      const ad=i===1&&(j===2||j===3)
      panel(m,x,.659,.055,w-.134,2.095,ad?0xb05638:0x648087,ad?11:17)
      if(ad){
       for(let s of [-1,1])circle(m,x+s*.473,1.681,.085,.418,s<0?0xc68a43:0xdbbf89,9)
      }else if(i!==3){
       const r=(j+i)%2?.558:.732
       circle(m,x,1.543,.087,r,white)
       circle(m,x,1.543,.105,r-.084,glass)
       m.tri([x,1.543+r*.93,.129],[x-r*.571,1.543-r*.49,.129],[x+r*.571,1.543-r*.49,.129],white)
       panel(m,x,1.543-r,.138,.093,r*.539,white)
      }
      panel(m,x-w*.5,.575,.106,.112,2.458,white)
      panel(m,x,2.263,.132,w,.058,white)
      if(i!==3)panel(m,x,.688,.109,w-.18,.057,0xc0c6c1)
     }
    }
    lip(m,0,2.721,.012,L+.11,.979,.273,scarlet)
    if(i===1||i===5)panel(m,0,2.689,.297,L+.107,.067,0x4c3b39)
    if(i===3){
     strip(m,0,.458,.106,4.671,2.168,6,white)
     front(m,0,level(0),.125,2.113,white)
     lip(m,0,2.713,.122,L,.991,1.062,scarlet)
     m.label(0,3.195,1.211,3.419,.697,'SPAR','#fffbe7','#bd1717')
     m.flat(0,3.727,.589,L+.119,1.31,snow)
    }
    if(i===7)m.label(0,3.142,.311,2.631,.414,'ПЕКАРНЯ','#f4e3ba','#813f29')
   })
  }
 }
 function parus({shell,door,edges}){
  const stucco=0xede8e1,tan=0xb59982,brown=0x594637,H=15.948
  shell(H,stucco,6,0x615048,lead)
  for(let e of edges){
   const {i,L,job,level}=e,N=Math.round(L/2.264),w=L/N
   job(m=>{
    panel(m,0,.198,.03,L,2.873,brown,7,L/2.69,1.31)
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     if(e===door&&abs(x)<1.956)continue
     panel(m,x,.414,.056,.822,.675,white,16)
     pane(m,x,1.482,.069,.952,1.117,16)
    }
    for(let r=0;r<5;r++){
     const y=3.091+r*2.519
     if(i===3){
      lip(m,0,y,.031,L,.226,.771,tan)
      panel(m,0,y+.224,.621,L,2.306,stucco,6,L/3,.9)
      for(let j=0;j<N;j++){
       const x=w*(j+.5-N/2)
       if(abs(x)>2.519&&abs(x)<L*.5-4.25)pane(m,x,y+.551,.669,1.074,1.582,16)
      }
      // Twin rounded bays flank the central pair of windows.
      for(let s of [-1,1]){
       pane(m,s*1.102,y+.551,.669,.943,1.582,16)
       const pt=(j,Y)=>[s*(L*.5-2.13)+j*.693,Y,.686+.801*(1-j*j/9)]
       for(let j=-3;j<3;j++){
        m.quad(pt(j,y),pt(j+1,y),pt(j+1,y+.447),pt(j,y+.447),brown)
        m.quad(pt(j,y+.447),pt(j+1,y+.447),pt(j+1,y+2.519),pt(j,y+2.519),0xc7d7e6,17)
        panel(m,pt(j,y)[0],y+.447,pt(j,y)[2]+.021,.052,2.028,brown)
       }
       if(r===4)for(let j=-3;j<3;j++){
        const a=pt(j,y+2.519),b=pt(j+1,y+2.519)
        m.quad(a,b,[b[0],b[1],.626],[a[0],a[1],.626],snow,3)
       }
      }
     }else{
      for(let j=0;j<N;j++)pane(m,w*(j+.5-N/2),y+.608,.047,1.044,1.529,30+(j%3))
      panel(m,0,y,.042,L,.192,tan)
     }
    }
    if(i===3){
     for(let x of [-7.82,-4.862,-1.811,1.826,4.879,7.821])m.box(x,1.495,.652,.224,3.317,.241,brown,7)
     for(let j=0;j<5;j++)m.tread(0,.044+.126*j,1.147-.214*j,2.523,.136,.359,tan,21)
     front(m,0,level(0)+.507,.072,1.917,iron)
     for(let s of [-1,1]){
      const x=s*1.324
      m.beam([x,1.49,.098],[x,.885,1.216],.059,iron)
      for(let r=0;r<4;r++)m.box(x,1.026-r*.106,.131+r*.345,.059,.836,.047,iron)
     }
     m.label(0,3.328,.742,2.914,.383,'ПАРУС','#eee4ce','#755443')
     m.flat(0,H-.211,.414,L,.893,snow)
    }
   })
  }
 }
 function clinic({edges,shell,door}){
  const aqua=0x65b3b0,H=3.884
  shell(H,0xf2eee3,6,0x5f5f61)
  edges[0].job(m=>{
   panel(m,0,.151,.019,edges[0].L,3.691,0xeeeae4,6,edges[0].L/5,.82)
   strip(m,3.068,.97,.034,1.446,1.647,2,aqua)
  })
  for(let e of edges){
   if(e.i===2||e.i===3)continue
   const {L,job,level}=e,N=Math.round(L/2.769),w=L/N
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    if(e===door&&abs(x)<4.817)continue
    job(m=>{
     if(e.i===0&&j%3===0)lip(m,-.381,2.173,.04,1.031,.561,.356,white,10)
     else strip(m,0,.881,.057,1.856,1.967,2,aqua)
    },x)
   }
   if(e===door)job(m=>{
    const y=level(0)
    front(m,0,y+.457,.057,1.967,aqua)
    for(let r=0;r<4;r++)m.tread(0,y+.071+.124*r,.966-.228*r,3.124,.143,.431,lead,21)
    for(let s of [-1,1])m.beam([s*.084,y+1.489,.117],[s*.084,y+.934,1.201],.051,zinc)
    lip(m,0,2.754,.013,3.422,.794,.486,lead,11)
    for(let s of [-1,1]){
     foundationShrubs(m,s*4.63,y,.484,2,.66,2.381)
     m.box(s*1.352,y+.714,.557,.053,1.276,.053,zinc)
     m.beam([s*1.352,y+1.373,.143],[s*1.352,y+.943,1.207],.059,zinc)
    }
    m.tri([-4.517,2.418,.063],[-2.814,1.414,.063],[-1.853,2.628,.063],aqua)
    m.label(-3.147,2.119,.083,2.44,.817,'ЭДКАР','#194e8f','#79b6ba')
   })
  }
 }
 function medArcade({shell,edges,ctx}){
  shell(3.64,0xd3c6b3,11,lead)
  ctx.light(...edges[1].at(-edges[1].L/3,1.526),2.464,4.228,0xffddb4)
  for(let i=0;i<3;i++){
   const e=edges[i],n=i===1?3:1,L=e.L/n
   for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*L
    e.job(m=>{
     if(i===1&&j===0){
      // The bank has a separate raised, metal-clad portal. The centre
      // entrance of the row keeps the existing interaction point.
      const y=e.level(x),frame=0x5e5857,W=4.316
      lip(m,0,y-.21,.055,L,3.717,.134,0x92847d,11)
      for(let s of [-1,1]){
       strip(m,s*L*.356,y+.921,.207,L*.229,1.37,2,frame,0xf5c582)
       lip(m,s*2.347,y+.122,.185,.747,3.576,.254,frame,11)
       strip(m,s*1.478,y+.624,.232,.917,2.117,1,iron,0xffd697)
       panel(m,s*1.474,y+1.384,.273,.568,.733,0x287645)
       for(let v of [1.451,1.496,1.939,2.003])panel(m,s*1.474,y+v,.301,.473,.023,0xf1cd66)
       const X=s*2.571
       for(let z of [1.006,2.271])m.box(X,y+(z>2?.463:.783),z,.051,z>2?.926:1.55,.051,zinc)
       m.beam([X,y+.947,2.289],[X,y+1.561,.986],.05,zinc)
       m.guard(X,1.623,.054,1.297,1.5)
      }
      front(m,0,y+.61,.234,1.993,iron,true,2.139)
      lip(m,0,y+2.736,.189,5.439,.962,.254,frame,11)
      m.label(0,y+3.173,.468,5.394,.662,'БАНК АВАНГАРД','#fff9ec','#2f3136')
      m.tread(0,y+.304,.612,W+.282,.608,1.179,lead,21)
      for(let k=1;k<=3;k++){
       const w=W+(4-k)*.451,z=2.411-k*.349
       m.tread(0,y+.076*k,z,w,.152*k,.357,0x666064,21)
       panel(m,0,y+.152*k-.042,z+.185,w,.042,zinc)
      }
      return
     }
     const colour=[0x36797e,0x91453b,0x6a6a69][j]
     strip(m,0,.584,.049,L-.471,1.936,Math.round(L/2),iron)
     lip(m,0,2.584,.04,L,.812,.189,colour,10)
     for(let s of [-1,1]){
      lip(m,s*(L/2-.131),.139,.049,.213,3.206,.259,0xa69b8c,11)
      if(i===1){
       lip(m,s*1.143,.117,.127,.238,2.307,.188,lead)
       lip(m,s*3.393,.416,.132,3.713,.123,.216,zinc)
      }
     }
     if(i===1){
      lip(m,0,2.349,.081,2.563,.116,.707,lead)
      m.flat(0,2.481,.449,2.695,.729,snow)
      m.label(0,2.986,.25,j===2?7.46:4.152,.514,j===2?'МЕДИЦИНСКИЙ ЦЕНТР':'ЛАЛ-АВТО','#fff9e4','#'+colour.toString(16))
      front(m,0,e.level(x),.094,1.692,white)
     }
    },x)
   }
  }
 }
 function autoShop({shell,edges,door}){
  const c=0xd4bb94,H=8.494,scarlet=0xb72221,yellow=0xf5c63a
  shell(H,c,6,0x857867)
  for(const e of edges){
   const {i,L,job,level}=e,N=L>10?8:3,w=L/N
   job(m=>{
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     for(let r=0;r<3;r++)if(r||abs(x)>1.651||e!==door&&i!==0)pane(m,x,.744+2.724*r,.067,1.403,1.591,30)
    }
    lip(m,0,H-.22,.061,L,.215,.322,lead)
    if(i===0){
     const x=-3.708
     lip(m,x,.117,.037,8.802,2.822,.331,scarlet)
     for(let q=0;q<5;q++){
      const X=x+(q-2)*1.549
      panel(m,X,.393,.401,1.454,1.902,q%2?0xa9271e:0xf5e2bd)
      for(let j=0;j<7;j++)panel(m,X,.566+.232*j,.424,1.066,.054,q%2?white:scarlet)
     }
     lip(m,x,2.351,.103,8.816,.705,.465,yellow,10)
     m.label(x-2.683,2.713,.591,2.047,.632,'СЛОН','#fffdde','#b52323')
     m.label(x+1.069,2.698,.589,5.044,.431,'АВТОМАСЛА','#b32627','#f4bd2d')
     // Chevron stripes and yellow-and-black trim on the red shop front.
     for(let u of [x-3.435,x-.83,x+2.121]){
      panel(m,u,.124,.441,.691,2.317,scarlet)
      for(let k=0;k<8;k++)for(let s of [-1,1])m.beam([u,.129+.266*k,.466],[u+s*.313,.347+.266*k,.466],.087,white)
     }
     for(let j=0;j<8;j++){
      const y=.194+j*.309
      m.quad([x-4.366,y,.413],[x-3.824,y+.278,.413],[x-3.824,y+.403,.413],[x-4.366,y+.125,.413],iron)
     }
     panel(m,x-4.089,.128,.401,.555,2.477,yellow)
     panel(m,x,2.364,.58,8.787,.154,ivory)
     front(m,0,level(0),.391,1.239,lead)
     for(let j=0;j<3;j++){
      const u=1.896+j*2.045
      panel(m,u,.347,.091,1.93,2.079,scarlet)
      strip(m,u,.491,.102,1.658,1.828,2,white)
     }
     panel(m,3.904,2.348,.11,6.557,.504,scarlet)
     panel(m,3.904,2.786,.124,6.557,.069,ivory)
    }else if(e===door)front(m,0,level(0),.076,1.775,iron)
    if(i===1){
     lip(m,-1.367,.117,.029,1.547,2.942,.168,yellow)
     front(m,-1.367,0,.217,1.302,iron)
    }
   })
  }
 }
 // The motor court predates the new development. Keep the very
 // narrow interlocking yards clear of protruding ramps and canopies.
 // Portovaya 1. The five self-service wash lanes are open at both ends.
 function carWash({ctx,edges,main}){
  const H=3.331,D=edges[0].L,L=main.L,N=5,w=L/N
  for(let j=0;j<=N;j++){
   const x=w*(j-N/2)
   ctx.lineWall(...main.at(x,-.069),...main.at(x,-D+.069),.173,H)
   if(j<N)ctx.wall(...main.at(x+.253,-.596),.514,.824,2.4)
  }
  const [lx,lz]=main.at(0,-D/2)
  ctx.light(lx,2.87,lz,5.55,0xd4e5e9)
  main.job(m=>{
   m.box(0,H,-D/2,L+.273,.127,D+.372,zinc,10)
   m.flat(0,H+.072,-D/2,L+.289,D+.398,snow,10)
   const k=0xb72d2e
   for(const z of [.021,-D-.021]){
    m.box(0,H-.132,z,L+.254,.406,.207,k)
    panel(m,0,H-.379,z+(z>0?.137:-.137),L+.247,.048,0x9c2029)
    for(let i=0;i<10;i++){
     const a=PI*i/10,b=PI*(i+1)/10
     const point=(s,v)=>[s*(L/2+.126),H-.132+.219*cos(v),z+(z>0?1:-1)*.142*sin(v)]
     m.quad(point(-1,a),point(1,a),point(1,b),point(-1,b),tint(k,1+.17*cos(a)))
    }
   }
   for(let j=0;j<=N;j++){
    const x=w*(j-N/2)
    for(let z of [-.154,-D+.154]){
     m.box(x,H/2,z,.111,H,.113,0xcacbc1,10)
     m.box(x,.105,z,.267,.217,.254,0x817e75,21)
     m.beam([x,H-.562,z],[x+(j===N?-.413:.413),H-.174,z],.05,lead)
    }
    m.box(x,H-.151,-D/2,.133,.182,D+.257,lead)
    m.box(x,1.521,-D/2,.068,2.586,D-.381,0x753738,10)
    for(let s of [-1,1]){
     const X=x+s*.052,Y=x+s*.041
     m.quad([Y,.371,-D+.355],[Y,.371,-.352],[Y,2.665,-.352],[Y,2.665,-D+.355],0xbf4242,10)
     m.quad([X,1.276,-D+.355],[X,2.217,-.352],[X,2.665,-.352],[X,2.665,-D+.355],0x293342)
     m.quad([X,.398,-D+.355],[X,.398,-.352],[X,.941,-.352],[X,.813,-D+.355],0x4a5564)
    }
    if(j===N)continue
    for(let z of [-.385,-D+.385])m.box(x+w/2,H-.119,z,w-.151,.045,.066,ivory,-1)
    for(let z of [-.161,-D+.161])m.box(x,.237,z,.159,.246,.151,0x85817d,21)
    m.box(x+.209,1.41,-.534,.303,.854,.552,k,10)
    m.box(x+.209,1.527,-.231,.226,.398,.062,iron)
    for(let q=0;q<3;q++)circle(m,x+.212,1.649-q*.114,-.194,.036,q===1?gold:0x9cb382,8)
    m.beam([x+.251,H-.203,-1.033],[x+.574,2.083,-.526],.035,iron)
    m.beam([x+.574,2.083,-.526],[x+.391,.941,-.531],.033,iron)
    m.flat(x+w/2,.036,-D/2,w-.092,D+.252,0x656465,21)
    m.flat(x+w/2,.042,-D/2,w-.49,.242,0x242628)
    for(let i=0;i<24;i++)m.flat(x+.32+(w-.64)*i/23,.048,-D/2,.049,.245,lead)
    for(const s of [-1,1])m.flat(x+w/2+s*(w/2-.15),.049,-D/2,.081,D,0xddd2a4)
    m.shadow(x+w/2,.055,-D/2,w,D)
   }
  })
  for(let j of [1,3])edges[j].job(m=>{
   for(let s of [-1,1])fascia(m,s*L*.219,H-.298,.198,3.456,.293,4)
  })
 }
 function hazard(m,x,y,z,w,h){
  panel(m,x,y,z,w,h,white)
  for(let j=0;j<12;j++){
   const Y=y+h*j/12
   m.quad([x-w/2,Y,z+.013],[x+w/2,Y+h*.043,z+.013],[x+w/2,Y+h*.082,z+.013],[x-w/2,Y+h*.04,z+.013],0xb33437)
  }
 }
 function portService({edges,shell,door}){
  const H=4.154
  shell(H,0x9c9b95,37,0x716b63,lead)
  const e=edges[1],w=e.L/6
  e.job(m=>{
   for(let j=0;j<6;j++){
    const x=w*(j-2.5),y=e.level(x)
    motorShutter(m,x,y,.04,w-.453,2.817,j===4?0x9c754c:0x68707a,j!==0&&j!==1)
    if(j<2){
     panel(m,x,2.924,.193,w-.381,.079,0xa52b36)
     panel(m,x,3.091,.195,w-.451,.041,0x6e7477)
     lip(m,x,2.865,.024,w-.238,.996,.154,0xe6e1d6)
     fascia(m,x,3.258,.198,w-.369,.368,5)
     hazard(m,x+(j===0?-1:1)*(w/2-.118),.109,.215,.252,3.736)
     for(let k=0;k<4;k++)panel(m,x-.787+.224*k,3.034,.201,.154,.064,rust)
    }
   }
   lip(m,-w,.064,.175,.589,3.784,.051,0xaf2527)
   for(let j=0;j<4;j++)panel(m,-w,2.518+j*.145,.235,.391,.046,white)
   for(let j=0;j<3;j++){
    let x=-w+(j-1)*.137
    m.beam([x+.052,2.054,.253],[x-.027,1.973,.253],.026,white)
    m.beam([x+.052,1.894,.253],[x-.027,1.973,.253],.026,white)
   }
   for(let x of [-w,.648,6.27]){
    m.beam([x,H-.114,.082],[x,H-.228,.379],.046,iron)
    m.box(x,H-.249,.379,.442,.119,.232,lead)
    panel(m,x,H-.289,.508,.343,.066,snow,-1)
   }
  })
  for(let i of [0,2,3])edges[i].job(m=>{
   if(i===3)for(let q=0;q<5;q++)pane(m,(q-2)*3.159,2.44,.032,1.48,.872,16)
   else if(i===0)front(m,0,.033,.015,1.426,lead,false)
  })
 }
 function portPaint({edges,shell,door}){
  shell(3.617,0xc1b39c,37,0x716956,lead)
  for(let e of edges){
   if(e.L<1.6)continue
   e.job(m=>{
    if(e.i===3||e.i===7){
     const n=e.i===7?4:3,w=e.L/n
     for(let j=0;j<n;j++){
      const x=w*(j+.5-n/2)
      if(e.i===3&&j===0){
       panel(m,x,.432,.051,w-.088,2.262,0xada99d,37)
       lip(m,x,1.353,.059,1.453,.553,.063,0xd3984b)
       fascia(m,x,1.437,.144,1.118,.298,7)
      }else motorShutter(m,x,e.level(x),.059,w-.21,2.863,0xc44834)
     }
     lip(m,0,2.823,.035,e.L, .644,.136,0xcd9452)
     fascia(m,0,2.963,.19,4.512,.397,6)
    }else if(e===door){
     front(m,0,e.level(0),.088,1.307,lead,false)
     // The street side is a long, mostly blank wall behind the trees.
     panel(m,0,.384,.023,e.L,2.941,0xb4b6ae,37,e.L/3,1)
     panel(m,0,.363,.026,e.L,.431,0x898c88,37,e.L/3,1)
     for(let j of [-3,-2,-1,1,2,3])panel(m,j*3.21,.353,.039,.037,3.008,0x858784)
     panel(m,0,3.291,.067,e.L,.152,0x6a7070)
    }
   })
  }
 }
 function portMechanics({edges,shell,door},tires){
  const H=3.538
  shell(H,0x78523e,7,0x5c5246,0x495766)
  for(let e of edges)e.job(m=>{
   const L=e.L
   if(tires&&e.i===0||!tires&&e.i===5){
    // Painted blockwork exposed on the unmarked back of the garage.
    panel(m,0,.319,.035,L,H-.597,0xb7b9b1,37,L/2,.83)
    panel(m,0,.307,.041,L,1.237,0x959a98,37,L/2,.51)
    for(let j=1;j<=6;j++)panel(m,0,.346+j*.416,.047,L,.021,0x878d88)
    for(let j=0;j<7;j++){
     const y=.348+j*.416
     for(let q=0;q<4;q++)panel(m,L*((q+.25+.5*(j%2))/4-.5),y,.048,.019,.41,0x8c9391)
    }
    lip(m,0,H-.243,.022,L+.096,.162,.183,0x494e50)
   }
   if(e.i===(tires?2:0)){
    m.box(0,H-.064,.245,L+.106,.142,.785,0x4b5357,10)
    m.flat(0,H+.024,.245,L+.132,.808,snow)
    for(let i of [-1,1])m.beam([i*(L/2-.222),H-.731,.036],[i*(L/2-.222),H-.106,.595],.06,iron)
    if(tires){
     fascia(m,0,2.657,.098,L-.062,.635,1)
     motorShutter(m,.932,e.level(.93),.044,2.38,2.612,0x695a4c,false)
     strip(m,-1.068,.183,.059,1.453,2.324,2)
     circle(m,-1.048,1.179,.093,.426,iron,18)
     circle(m,-1.048,1.179,.099,.272,zinc,16)
     for(let q=0;q<4;q++)m.cone(-1.697,.036+q*.17,.378,.285,.285,.156,0x2b2c2e,14)
    }else{
     const w=L/5
     panel(m,0,H-.274,.084,L,.136,0x465b6b)
     for(let j=0;j<4;j++){
      const x=(j-2)*w
      lip(m,x,.049,.043,w-.058,2.623,.105,j<2?0x406352:0x994536,10)
      for(let k=-6;k<=6;k++)panel(m,x+k*.143,.118,.165,.025,2.48,j<2?0x32473e:0x743c32)
      m.box(x+.051,1.183,.178,.073,.193,.112,iron)
     }
     front(m,.324,.031,.18,1.099,0x864238,false,1.996)
     panel(m,.324,2.071,.223,1.117,.181,0xe1d4b8)
     lip(m,w,.121,.149,w-.059,2.501,.044,0x46363a)
     fascia(m,w,2.172,.22,w-.106,.415,2)
     for(let j=0;j<9;j++)for(let q of [-1,1])panel(m,w+q*.462,.411+j*.172,.208,j%2?.718:.82,.054,ivory)
     front(m,2*w,.042,.149,1.356,0x874c46,false)
     fascia(m,2*w,2.233,.183,w-.131,.334,3)
     lip(m,0,2.673,.025,L,.616,.145,0x415764)
     for(let j=0;j<3;j++)fascia(m,(j-1)*2.592,2.784,.187,2.531,.377,j===2?3:7)
    }
   }else if(e===door&&L>2.6)front(m,0,e.level(0),.064,1.25,lead,false)
  })
 }
 function serviceBays({shell,edges,main,door},n,c,accent,gates,wash=false){
  const H=n===2?6.002:wash?4.264:3.34
  shell(H,c,wash?11:7,0x665d53,accent)
  for(const e of edges){
   const {L,i,job,level}=e
   if(L<1.81)continue
   const doorRow=gates.includes(i),N=max(1,Math.round(L/(doorRow?3.011:3.521))),w=L/N
   job(m=>{
    lip(m,0,H-.211,.031,L,.196,.183,accent)
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     if(n===2)pane(m,x,3.682,.048,min(w*.636,1.894),1.487,30)
     if(doorRow){
      const W=w-.233
      lip(m,x,.088,.034,W,2.709,.098,0x383c3c)
      panel(m,x,.174,.149,W-.203,2.498,accent,10)
      for(let f=0;f<10;f++)panel(m,x,.297+.235*f,.164,W-.237,.041,0x353c3e)
      strip(m,x,1.637,.179,W-.344,.446,4,iron)
     }else if(e!==door||abs(x)>1.562){
      panel(m,x,1.531,.052,w*.614,.869,white,16)
     }
    }
    if(!doorRow&&e===door)front(m,0,level(0),.081,1.415,accent,false)
    if(i===1){
     // Light pilasters and the flattened roof edge of the repair shop.
     for(let q=0;q<=N;q++)panel(m,L*(q/N-.5),.325,.091,.132,H-.571,0xddd0b6)
     panel(m,0,H-.378,.103,L,.105,0x514f4d)
    }
    if(wash&&(e===door||doorRow)){
     lip(m,0,2.942,.045,L,.726,.124,0x326172)
     m.label(0,3.294,.211,min(3.71,L-.211),.481,'АВТОМОЙКА','#fffdec','#326172')
    }
   })
  }
  main.job(m=>{
   m.box(-main.L*.265,H+.228,-1.341,.594,.521,.788,lead,10)
   m.flat(-main.L*.265,H+.502,-1.341,.638,.837,snow)
  })
 }
 function leninsky109({shell,edges,door}){
  const cool=0x9a9fa1,slate=0x525b65,peach=0xa27869,H=21.891
  shell(H,cool,11,slate,0x514b49)
  for(const e of edges){
   const {i,L,job,level}=e,N=i===6?5:Math.ceil(L/1.696),w=L/N
   job(m=>{
    panel(m,0,.341,.036,L,3.376,peach,11,L/1.551,2)
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     if(e!==door||abs(x)>1.571)strip(m,x,.478,.071,w-.13,2.863,2,iron)
     for(let r=1;r<8;r++){
      const y=3.065+(r-1)*2.617
      // Stagger the wide metal panels on the rounded street corner.
      if(i===0||i===7||i===8){
       const shade=[0xc0c1bf,0x897877,0xb5a6a0,0x9ca6a8][(j+2*i+Math.floor(r/2))%4]
       panel(m,x,y,.118,w-.032,2.598,shade,11,1,1.649)
       if((r+j+i)%3!==1)panel(m,x,y+.743,.131,w*.658,1.689,0xb5c1c6,17)
       panel(m,x,y+.726,.151,w,.036,slate)
       continue
      }
      const tau=(r+j*2+i)%7===0?peach:cool
      panel(m,x,y,.119,w-.037,.884,tau,11)
      panel(m,x,y+.902,.131,w-.047,1.687,0xd8dfe1,17)
      panel(m,x,y+2.434,.152,w,.084,slate)
      if(i===6)panel(m,x,y+.908,.158,.046,1.513,0x9fa6ab)
     }
     lip(m,x-w*.5,.356,.049,.097,H-.498,.154,slate,10)
    }
    if(e===door||i===6){
     front(m,0,level(0),.202,1.778,iron)
     lip(m,0,2.297,.106,2.831,.174,.724,slate)
     m.address(.06,0,2.762,.257,1.195,.352,'109А')
    }
    if(i===7){
     for(let y of [H+.307,H+1.12])m.box(0,y,-.273,2.771,.054,.072,iron)
     for(let u=-2;u<=2;u++){
      m.box(u*.523,H+.628,-.273,.055,1.342,.054,iron)
      m.beam([u*.523,H+1.11,-.27],[u*.523,H,-.96],.054,iron)
     }
    }
   })
  }
 }
 function flowers({shell,door,edges}){
  const H=3.161,cream=0xe1cc9f
  shell(H,cream,6,0x6a483d)
  for(const e of edges){
   const {i,L,job,level}=e,N=L>10?9:1,w=L/N
   if(i===0||i===2){
    job(m=>strip(m,0,.414,.061,L-.552,2.224,3,wood))
    continue
   }
   for(let j=0;j<N;j++){
    const x=(j+.5-N/2)*w
    job(m=>{
     if(i===3){
      strip(m,0,.257,.059,w-.187,2.171,3,wood)
      lip(m,-w*.477,.075,.061,.137,2.555,.177,cream)
      lip(m,0,2.489,.022,w,.445,.419,cream)
      if(j%3===0)m.label(0,2.713,.467,1.893,.333,'ЦВЕТЫ','#7b3b38','#dcc497')
      if(e!==door||j!==4){
       for(let s of [-1,0,1]){
        const X=s*.734
        const hue=[0xc84f3b,0x8ea051,0xdec369][(j+s+2)%3]
        panel(m,X,.323,.124,.411,.468,0x5b4b42,8)
        m.tri([X,.627,.157],[X-.315,1.049,.157],[X+.271,1.16,.157],0x526047)
        for(let q of [-1,1])circle(m,X+q*.134,1.127+.068*q,.177,.173,hue,7)
       }
      }
     }else if(j%2)pane(m,0,1.336,.052,1.281,.733,16)
     if(e===door&&j===4||i===3&&j%3===1)front(m,0,level(x),.173,1.246,wood)
    },x)
   }
  }
 }
 // Old pressed metal stop. Broken strips of paper wrap the back and
 // the north end, with a clear slot between the roof and the sheets.
 function billboard(ctx,S){
  const rand=rng(93893091)
  const paper=['#dedacc','#efdfbb','#b7bac2','#d5d6cd','#d8be62','#dcc4b9','#5194ab']
  ctx.fillStyle='#777b7b';ctx.fillRect(0,0,S,S)
  for(let j=0;j<320;j++){
   ctx.fillStyle=j%3?'#261d1217':'#ddd6bd1c'
   ctx.fillRect(rand()*S,rand()*S,rand()*6,rand()*155)
  }
  for(let j=0;j<31;j++){
   const x=rand()*224,y=12+rand()*152,w=22+rand()*38,h=w*(1+rand()*.63)
   ctx.save();ctx.translate(x,y);ctx.rotate((rand()-.5)*.49)
   ctx.fillStyle='#29232199';ctx.fillRect(1,2,w,h)
   ctx.fillStyle=paper[floor(rand()*paper.length)]
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,h)
   for(let q=6;q>=0;q--)ctx.lineTo(w*q/6,h*(1-.139*rand()))
   ctx.closePath();ctx.fill()
   ctx.fillStyle=j%3?'#3b3940':'#9e3026'
   ctx.font='bold 8px Arial'
   ctx.textAlign='center'
   ctx.fillText(['РЕМОНТ','7 – 8','КУРСЫ','ТУРЫ','СДАМ'][j%5],w/2,10,w-5)
   for(let q=14;q<h*.91;q+=3.8)ctx.fillRect(3,q,w*(.45+.426*rand()),1.2)
   ctx.restore()
  }
  for(let i=0;i<1154;i++){
   ctx.fillStyle=i%2?'#ded6c468':'#44413b55'
   ctx.fillRect(rand()*S,rand()*S,1+rand()*3,1+rand()*4)
  }
 }
 function metalStop({edges},east=false){
  const e=edges[east?3:1],back=east?1:3,L=e.L,D=edges[0].L,rail=east?0x535f64:0x5d5a50
  e.job(m=>{
   const n=14,a=L/2+.102
   function roof(x,j,dy=0){
    const t=j/n
    return [x,2.382+.214*sin(PI*t)+dy,.148-(D+.346)*t]
   }
   for(let j=0;j<n;j++){
    m.quad(roof(-a,j),roof(a,j),roof(a,j+1),roof(-a,j+1),0xc7c5b7,10,1,.136)
    for(const x of [-a,a])m.quad(roof(x,j),roof(x,j+1),roof(x,j+1,-.068),roof(x,j,-.068),rail)
   }
   for(let i=0;i<4;i++){
    const x=(L-.121)*(i/3-.5)
    for(let j=0;j<n;j+=2)m.beam(roof(x,j,-.039),roof(x,j+2,-.039),.059,rail)
    m.box(x,1.211,-D+.043,.076,2.422,.089,rail)
    if(i===0||i===3){
     if(!east)panel(m,x,1.748,-D+.097,.093,.611,0x918b77)
     m.box(x,1.211,-.066,.076,2.422,.089,rail)
     m.box(x,2.183,-D/2,.067,.068,D,rail)
     m.beam([x,2.057,-1.34],[x,2.393,-.817],.058,rail)
    }
   }
   for(let z of [-D-.061,.084])m.box(0,2.364,z,L+.184,.094,.094,rail)
   for(let h of [.172,2.048,2.19])m.box(0,h,-D+.036,L,.067,.081,rail)
   for(let j=0;j<4;j++)m.box(0,.485,-D+.281+j*.111,L-.36,.074,.098,0x765844,8)
   for(let s of [-1,1]){
    m.box(s*.927,.235,-D+.52,.078,.469,.262,lead)
    m.box(s*.927,.432,-D+.441,.087,.038,.625,rail)
   }
  })
  if(east)e.job(m=>{
   lip(m,0,2.111,.033,L,.289,.144,0x1d3955)
   m.label(0,2.249,.188,L-.154,.236,'МУЗЕЙ ИЗОБРАЗИТЕЛЬНЫХ ИСКУССТВ','#fff6da','#1d3955')
  })
  for(let i of [0,2,back]){
   const edge=edges[i],w=edge.L/(i===back?3:1)
   edge.job(m=>{
    const cap=atlas.art?.('leninsky-bills',billboard)??6
    m.box(0,1.106,-.041,edge.L-.129,1.802,.053,0x797972,10)
    if(!east&&i===0){
     // Poster fragments on the closed side panel by the avenue.
     for(let j=0;j<4;j++){
      const x=w*(j*.192-.324)
      panel(m,x,.799+.139*j,.049,w*.163,.321,j===1?0x9c6d41:0xc2bdb2)
      panel(m,x,.825+.139*j,.055,w*.126,.026,lead)
     }
    }
    for(let j=-1;j<2;j++){
     if(i!==back&&j)continue
     const a=j*w
     if(east&&i===back&&j===0){
      lip(m,0,.556,.081,1.137,1.212,.084,lead)
      panel(m,0,.614,.18,1.017,1.094,ivory)
      for(let r=0;r<9;r++)panel(m,0,.677+r*.113,.196,.742,.04,r===8?red:lead)
     }else if(i===0||i===back){
      const offset=j===-1?.11:j===0?.37:0
      for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
       m.point([a+(u-.5)*(w-.116),.216+1.796*v,.003],white,cap,offset+u*.653,1-v)
     }
     for(const s of [-1,1])lip(m,a+s*(w/2-.046),.18,-.073,.052,1.897,.089,rail)
    }
   })
  }
 }
 // Maly lane 29. The two leaves flank a central poster, both under
 // the same backlit pediment. The gamepad is an original pictogram.
 function unitClub({edges,shell,door}){
  const c=0xd6ae7c,black=0x20232b,flame=0xb24632,H=5.229
  shell(H,c,6,0x775548,black)
  for(const e of edges){
   const {i,job,L}=e,N=L>8?6:3,w=L/N
   job(m=>{
    for(let j=0;j<N;j++){
     const x=w*(j+.5-N/2)
     if(e===door&&abs(x)<2)continue
     strip(m,x,3.124,.043,w-.271,1.533,3,iron)
     if(e!==door||j===1||j===4)pane(m,x,1.749,.047,.741,.618,16,iron)
    }
    lip(m,0,2.428,.037,L,.538,.097,flame)
    for(let s of [-1,1])m.box(s*(L/2-.092),2.537,.092,.073,5.092,.094,lead)
    if(i===3)m.label(0,2.696,.148,2.059,.341,'МАЛЫЙ 29')
   })
  }
  door.job(m=>{
   const y=door.level(0),C=0x121827,lit=0xe3eeff
   lip(m,0,y+.056,.034,4.388,2.534,.123,black)
   for(let s of [-1,1]){
    front(m,s*1.383,y+.116,.159,1.204,black)
    m.box(s*2.013,1.436,.623,.108,2.855,.128,iron)
    m.beam([s*2.924,2.775,.674],[0,4.46,.674],.085,lit,-1)
    m.beam([s*2.485,2.782,.698],[s*1.478,3.359,.698],.045,lit,-1)
    m.beam([0,4.193,.705],[s*.576,3.862,.705],.053,lit,-1)
    m.tri([s*3.085,2.676,.635],[0,2.676,.635],[0,4.615,.635],C)
    m.quad([s*3.085,2.676,.635],[s*3.085,2.676,-.012],[0,4.615,-.012],[0,4.615,.635],lead,10)
    m.beam([s*3.085,2.737,.637],[0,4.676,.637],.053,snow)
    m.glow(s*1.411,2.482,.661,.414,0xcbbb9e)
    m.box(s*1.411,2.496,.595,.293,.059,.178,lit,-1)
   }
   lip(m,0,2.539,.038,6.178,.171,.608,C)
   panel(m,0,2.678,.695,5.871,.052,lit,-1)
   m.label(0,3.325,.719,2.058,.497,'U N I T','#eef6ff','#121827')
   m.label(0,2.916,.717,2.116,.245,'CYBER ARENA','#eef6ff','#121827')
   panel(m,0,.276,.174,1.438,2.117,0x2d364e,11)
   circle(m,0,1.342,.201,.571,0x465591)
   for(let s of [-1,1])m.beam([s*.393,1.053,.218],[s*.285,1.507,.218],.168,ivory)
   panel(m,0,1.217,.228,.727,.373,ivory)
   panel(m,-.201,1.372,.235,.158,.057,black)
   panel(m,-.201,1.322,.237,.054,.157,black)
   circle(m,.175,1.356,.237,.059,0x658387)
   circle(m,.274,1.448,.237,.059,red)
   m.tread(0,y+.076,.458,4.518,.117,.756,zinc,21)
   m.flat(0,y+.143,.453,4.517,.752,snow)
  })
 }
 // The river elevation has a stepped outline. The glazed top floor
 // of the smaller entrance bay stops below the two-storey attic.
 function boBo({edges,shell,door}){
  const brick=0x913e35,ochre=0xc39c59,lemon=0xe6bc72,olive=0x839c83
  const h=2.62,H=8.186,top=13.287
  shell(H,brick,6,0x56372e,ochre)
  edges[0].job(m=>{
   const cx=.797,W=4.584,D=8.265,w=W/2,rise=.951
   m.box(cx,(H+top)/2,-D/2,W,top-H,D,brick,6)
   panel(m,cx,10.631,.044,W,top-10.63,ochre,6)
   for(let z of [.061,-D-.024])gable(m,cx,top,z,W,rise,ochre,olive)
   for(let s of [-1,1]){
    let x=cx+s*(w+.109)
    m.quad([x,top,.106],[cx,top+rise,.106],[cx,top+rise,-D-.067],[x,top,-D-.067],olive,25,D/2,W/2)
    m.beam([x,top,.118],[x,top,-D-.109],.118,lead)
    m.beam([x,top+.085,.118],[x,top+.085,-D-.109],.087,snow)
   }
   m.beam([cx,top+rise,.147],[cx,top+rise,-D-.149],.121,snow)
   for(let j=0;j<4;j++){
    const x=cx+(j-1.5)*.931
    lip(m,x,5.538,.039,.873,4.876,.088,lemon)
    for(let f=0;f<5;f++){
     const y=.841+h*f,W=f===4?.516:.7,J=f===4?1.117:1.635
     if(f<=1)lip(m,x,y-.144,.034,W+.162,J+.287,.112,f?lemon:ochre)
     pane(m,x,y,.169,W,J,16)
     panel(m,x,y+J*.703,.21,W,.056,white)
    }
   }
   for(let y of [2.839,5.448,10.517,12.967])lip(m,cx,y,.04,W+.043,.098,.171,ochre)
   // Brass reveal, cream polygonal nameplate and indigo crest.
   const x=-2.182
   lip(m,x,.075,.026,1.849,2.516,.127,ochre)
   front(m,x,.145,.159,1.448,wood)
   for(let d of [-1,1])lip(m,x+d*.817,.147,.145,.156,2.368,.148,lemon)
   lip(m,x,2.484,.044,2.011,.174,.329,gold)
   for(let [r,c,z] of [[.913,wood,.091],[.859,lemon,.113],[.783,0xf5deb0,.134]])circle(m,x,3.864,z,r,c,8)
   m.tri([x,4.562,.164],[x-.4,3.95,.164],[x+.4,3.95,.164],0x293853)
   circle(m,x,4.175,.191,.099,ivory)
   m.label(x,3.667,.188,1.192,.301,'БО-БО','#162234','#efdfbb')
   strip(m,x,6.118,.078,1.632,1.917,3,white)
   lip(m,x,H-.118,.06,1.687,.137,.242,ochre)
  })
  for(let e of edges.slice(1)){
   const {L,i,job,level}=e
   job(m=>{
    if(e===door){
     front(m,0,level(0),.074,1.672,wood)
     lip(m,0,2.341,.038,2.19,.176,.618,ochre)
    }
    for(let v of [2.824,5.582,H-.259])lip(m,0,v,.026,L,.105,.114,ochre)
    if(i===1)strip(m,0,6.065,.084,L-.222,1.881,11,white)
    const n=Math.round(L/1.716)
    for(let j=0;j<n;j++){
     let x=(j+.5-n/2)*L/n
     for(let f=0;f<(i===1?2:3);f++){
      if(!f&&e===door&&abs(x)<1.552)continue
      let y=.866+f*h
      lip(m,x,y-.123,.036,.981,1.772,.065,ochre)
      pane(m,x,y,.137,.766,1.559,16)
     }
    }
    if(i===1)for(let f of [0,1]){
     for(let j=0;j<6;j++)pane(m,4.895-1.341*j,8.648+f*h,-1.448,.812,1.476,16)
    }
   })
  }
 }
 // Continuous slab edges, thin face panels and the later assortment of
 // glazed, timber and open rail fronts visible on the two riverside rows.
 function winterLoggia(m,x,y,w,n,id,paint,depth=.573,clear=false){
  const h=2.55,d=depth,H=h*n
  for(let s of [-1,1])lip(m,x+s*(w/2-.062),y,.038,.123,H,d,paint,6)
  m.flat(x,y,d*.5,w,d,tint(paint,.66))
  m.flat(x,y+H,d*.5,w+.108,d+.247,snow,3)
  for(let f=0;f<n;f++){
   const k=(f*7+id*3)%17,v=y+h*f,open=!clear&&(k===2||k===4||k===7||k===14)
   const frame=k===8||k===12?0x775139:k===10?0x405453:white
   const c=k<3?0xc2c0b3:k<6?0xa9b8ba:k===11?0xe5e2d9:paint
   if(open){
    pane(m,x,v+.192,.091,min(w*.724,1.836),2.086,31)
    for(let j=0;j<=6;j++)panel(m,x+(j/6-.5)*(w-.116),v+.205,d+.012,.032,.743,iron)
    m.flat(x,v+.126,d*.5,w,d,lead)
   }else{
    panel(m,x,v+.843,d-.031,w-.153,1.691,0xe3e9e9,29+k%4)
    if(k%2===0)panel(m,x,v+2.151,d+.024,w-.126,.039,frame)
    const N=Math.round(w/.612)
    for(let j=0;j<=N;j++)panel(m,x+(j/N-.5)*(w-.141),v+.799,d+.041,.055,1.681,frame)
   }
   panel(m,x,v+.016,d+.069,w,.124,tint(paint,.84))
   panel(m,x,v+.14,d+.047,w-.116,open?.529:.729,c,k%3?6:10)
   panel(m,x,v+.847,d+.076,w-.07,.072,open?iron:frame)
   if(f<2)lip(m,x,v+.068,d-.011,w+.02,.078,.115,snow)
  }
  lip(m,x,y+H-.124,d-.186,w+.136,.14,.322,lead)
 }
 function parus29({edges,shell,door}){
  const peach=0xe5b499,blue=0xbeb9ad,almond=0xe6d6c6,H=26.291
  shell(H,peach,6,0x806968,0x89756d)
  for(const e of edges){
   const {i,L,job,level}=e,a=L/2
   if(i%2===0){
    job(m=>{
     panel(m,0,.387,.019,L,7.281,blue,6)
     winterLoggia(m,1.436,2.896,3.456,9,i,almond,.742,true)
     for(let f=0;f<10;f++)pane(m,-1.669,.971+f*2.55,.069,1.124,1.416,29+f%4)
    })
    continue
   }
   // The two pastel shafts are kept separate from the recessed stairs.
   job(m=>{
    panel(m,0,.377,.021,L,7.102,blue,6,L/4,2)
    if(e===door)lobby(m,0,level(0),0x526974)
    for(let s of [-1,1]){
     let x=7.266*s
     lip(m,x,.294,.033,1.5,H-.779,.343,almond,6)
     archTop(m,x,H-.505,.386,1.5,almond,0,.582)
     if(e!==door)lobby(m,x,level(x),lead)
     for(let f=e===door?0:1;f<10;f++){
      let v=.921+2.55*f
      panel(m,x,v,.394,.817,1.32,0x343b44,16)
      panel(m,x,v+.692,.416,.827,.073,zinc)
      if(f===9)archTop(m,x,v+1.316,.395,.817,0x36393e,0,.362)
     }
     m.box(x,H+.464,-1.669,2.24,1.106,2.602,blue,6)
     m.flat(x,H+1.047,-1.661,2.35,2.723,snow)
     for(let t of [9.4,11.528,13.405]){
      for(let f=0;f<10;f++)pane(m,s*t,.936+f*2.55,.056,t===11.528?1.222:.847,1.421,29+(i+f)%4)
     }
     let u=s*3.646
     lip(m,u,.372,.036,2.546,H+.175,.469,blue,6)
     for(let f=0;f<10;f++){
      const y=.95+2.55*f
      if(i!==3||!f){
       pane(m,u,y,.526,1.273,1.417,29+(f+i)%4)
       continue
      }
      panel(m,u,y-.047,.524,2.293,1.538,white,29+(f+i)%4)
      for(let k=-2;k<=2;k++)panel(m,u+k*.572,y-.049,.54,.052,1.543,almond)
      panel(m,u,y-.761,.546,2.358,.682,0xd3c5b7,6)
      panel(m,u,y-.135,.553,2.391,.078,white)
     }
     panel(m,u,H-.333,.556,1.931,.035,0x71777d)
     m.box(u,H+.158,-.566,2.546,.79,1.969,blue)
     m.flat(u,H+.574,-.563,2.659,2.073,snow)
     for(let z of [1.124,5.785]){
      for(let f=1;f<10;f++)panel(m,z*s,.966+2.55*f,.076,1.487,1.443,white,30+(f+i)%3)
      if(z>2)pane(m,z*s,1.022,.076,1.335,1.408)
      lip(m,z*s,24.767,.025,1.802,.841,.13,0x904e3a,25)
     }
     winterLoggia(m,(a-.923)*s,2.934,1.732,9,i+4,almond,.481,true)
     m.box((a-1.855)*s,H/2,.132,.093,H-.159,.107,lead)
    }
   })
  }
 }
 function newVal(site,lower){
  const {edges}=site
  const paint=lower?0xd4c4a4:0xe1dfd4
  const face=lower?'wt.wtw.twt.w':'w.twt.wttw.twt.w'
  walkup(site,paint,0xcdc6b8,['.',face,'.',lower?'wewwwewwwew':'wewwwewwwewwwew'],[[1,lower?3:4,lower?8.21:8.98]])
  for(let i of [0,2])edges[i].job(m=>{
   const w=edges[i].L
   panel(m,0,.399,.027,w,12.784,lower?0xad664a:0xc9c5b7,6,w/4.5,3.1)
   for(let j=0;j<5;j++)pane(m,i===2?1.927:-1.947,.872+2.55*j,.051,1.178,1.483,29+j%4)
  })
  const east=edges[1]
  for(let j=0;j<face.length;j++)if(face[j]==='.'){
   const x=east.L*((j+.5)/face.length-.5)
   east.job(m=>{
    pane(m,0,.811,.073,1.503,1.423,29)
    winterLoggia(m,0,2.784,lower?2.611:3.34,4,j,lower?0xd1d3cb:0xf0f0ea,.569)
    if(!lower)for(let f=0;f<4;f++){
     const y=2.924+2.55*f
     panel(m,0,y,.628,3.221,.724,0xe4e4dd,11,3,1)
    }
   },x)
  }
 }
 function octoberPair({edges,shell,door},east){
  const H=23.571,pale=east?0xd5cfbd:0xd9d3ba,mint=east?0xada99c:0xbfc6b2
  shell(H,pale,11,0x776b5a,0x4e5053)
  for(const e of edges){
   const {i,L,level,job}=e,a=L/2
   if(L<7){
    const s=i===(east?3:0)?-1:1
    job(m=>{
     panel(m,0,.398,.022,L,H-.592,mint,6,1,3)
     for(let f=1;f<9;f++)panel(m,0,.176+f*2.55,.034,L,.037,0x9e9989)
     winterLoggia(m,s*a*.5,2.791,a,8,i+3,east?0x928474:0xb5987a,.672,true)
     pane(m,s*a*.5,.809,.064,a-.329,1.49,31)
     m.box(.058,H*.498,.117,.118,H-.227,.106,zinc)
     if(s<0){
      const x=-s*a*.438
      panel(m,x,.559,.062,1.637,.496,0xb5b3a5,21)
      for(let j=0;j<4;j++)panel(m,x-.531+.362*j,.621,.079,.263,.335,j%2?0xa4a8a4:white)
      panel(m,x,.092,.076,.809,.325,iron)
     }
    })
    continue
   }
   const street=i===(east?2:3),blank=street?[-.389,0,.389]:[-.368,.368]
   if(e===door)job(m=>lobby(m,0,level(0),0x5e6b63))
   if(street){
    for(let [j,t] of blank.entries())job(m=>{
     let w=j===1?4.948:4.19
     if(e!==door||t!==0)pane(m,0,.832,.079,2.911,1.472,29)
     winterLoggia(m,0,2.831,w,8,j+(east?3:1),j===1?0xb7af9b:0xc1aa8c,.623)
    },L*t)
   }else for(let s of [-1,1]){
    let x=s*L*.286
    job(m=>{
     const y=level(x)
     lobby(m,0,y,east?0x67594e:0x43575a)
     for(let q of [-1,1]){
      const u=q*.945
      lip(m,u,y+.086,.036,.129,2.201,.261,mint,6)
      m.beam([u,y+1.972,.248],[u,y+2.289,.646],.068,iron)
     }
     m.tread(0,y+.021,.396,2.034,.135,.834,zinc,21)
     panel(m,0,2.71,.053,1.902,H-2.899,mint,6,1,4)
     for(let f=0;f<8;f++)pane(m,0,3.112+f*2.55,.077,1.03,1.389,30+f%3)
     // Lift headhouses have two colours of metal doors and flat dark caps.
     m.box(0,H+.792,-2.116,2.759,1.84,2.167,0xc0ad8e,11)
     m.box(0,H+1.758,-2.116,2.907,.136,2.329,iron,10)
     m.flat(0,H+1.832,-2.106,2.724,2.161,snow)
     for(let u of [-.724,.724])panel(m,u,H+.021,-.99,.936,1.405,u>0?0x8c4e3e:0x9c9e8d,10)
     for(let j=0;j<3;j++){
      const X=(j-1)*1.12,Z=-4.445
      m.box(X,H+.266,Z,.794,.593,.699,0x8b7b68,6)
      m.box(X,H+.591,Z,.887,.075,.765,iron)
      m.flat(X,H+.631,Z,.735,.622,snow)
     }
    },x)
   }
   for(let t of street?[-.238,-.151,.151,.238]:[-.441,-.362,-.208,-.128,-.049,.049,.128,.208,.362,.441]){
    job(m=>{
     const x=t*L
     for(let f=e===door&&abs(x)<1.674?1:0;f<9;f++)pane(m,0,.876+f*2.55,.072,1.231,1.477,29+(f+i)%4)
     panel(m,.945,.395,.049,.032,H-.527,0xa39a8b)
    },t*L)
   }
   job(m=>{
    for(let f=1;f<9;f++)panel(m,0,.139+f*2.55,.038,L,.043,0xa0998a)
    for(let s of [-1,1])m.box(s*(a-.152),H*.498,.139,.11,H-.25,.117,lead)
   })
  }
 }
 function pavlov32(site){
  walkup(site,0xd4d0c0,0xbfb8a4,['waewbwtwbweaw','.','wabwtwawtwabw','.w.'],[[0,3,6.886]])
  site.edges[1].job(m=>{
   panel(m,0,.341,.072,6.885,10.051,0xaaa79c,6,1.467,2.14)
   panel(m,0,10.379,.073,6.886,2.794,0xe3decd,6)
   panel(m,0,10.289,.077,6.886,.086,zinc)
  })
  const {job,L}=site.edges[0]
  for(let j of [-3,0,3])job(m=>{
   for(let s of [-1,1])panel(m,s*.809,.216,.122,.157,2.021,wood)
   for(let f=0;f<3;f++)m.tread(0,.044+.054*f,.444-.147*f,1.877,.086,.291,zinc,21)
   m.box(.624,2.058,.136,.221,.101,.124,lead)
   panel(m,.624,2.03,.206,.175,.057,white,-1)
  },L*j/9.75)
 }
 function blueStation({edges,shell}){
  const H=3.401,blue=0x4888b2
  shell(H,0xf2eee6,6,0x295a87)
  for(const {job,L,i} of edges)job(m=>{
   lip(m,0,.344,.024,L,.25,.041,0x295a87)
   lip(m,0,H-.173,.029,L+.161,.147,.117,0x5d747d)
   if(i===3){
    for(let j=-1;j<2;j++){
     let x=j*1.665
     lip(m,x,.49,.038,1.148,2.236,.091,iron)
     for(let s of [-1,1]){
      const u=x+s*.261
      panel(m,u,.519,.139,.506,2.171,blue,10)
      for(let f=0;f<6;f++)panel(m,u,.583+f*.062,.158,.442,.034,0x295674)
      for(let y of [.725,2.38])panel(m,x+s*.47,y,.171,.124,.056,zinc)
     }
     m.box(x+.093,1.45,.189,.061,.215,.046,iron)
     m.tri([x-.438,1.77,.172],[x-.119,1.77,.172],[x-.28,2.037,.172],0xf1df7a)
    }
    lip(m,0,.463,.073,L+.047,.121,.589,0xe5e8e2)
    for(let idx=0;idx<4;idx++)m.tread(0,.068+.115*idx,.941-.142*idx,1.518,.139,.265,0xcacbc6,21)
   }else if(i===1){
    lip(m,0,1.847,.086,1.148,.868,.055,blue)
    for(let q=0;q<7;q++)panel(m,0,1.937+q*.101,.152,1.054,.039,0x295574)
   }
  })
 }
 function blueLanding({edges,shell}){
  const H=3.22,blue=0x2d819f
  shell(H,0xc4a788,37,0xaca89e)
  for(const {i,job,L} of edges)job(m=>{
   panel(m,0,.375,.017,L,.426,0xbab7b0,21)
   lip(m,0,H-.131,.022,L+.203,.124,.175,lead)
   m.flat(0,H+.019,.151,L+.247,.341,snow)
   if(i===3){
    lip(m,.391,.84,.042,1.228,1.926,.088,0x4a5b55)
    panel(m,.391,.911,.149,1.09,1.792,blue,10)
    m.box(.781,1.821,.203,.056,.182,.049,iron)
    panel(m,.318,2.064,.179,.221,.164,white)
    m.tread(.352,.832,.476,1.58,.154,.827,lead)
    m.flat(.352,.912,.493,1.62,.901,snow)
    for(let k=0;k<6;k++){
     let x=-1.928+k*.273,y=.111+k*.128
     m.tread(x,y+.005,.5,.293,.082,.777,0x565052,10)
     m.flat(x,y+.046,.5,.274,.734,snow)
    }
    for(let z of [.124,.854]){
     m.guard(-1.14,z,1.81,.036,1.61)
     m.beam([-1.989,.024,z],[-.274,.772,z],.086,lead)
     m.beam([-1.991,.724,z],[-.307,1.524,z],.045,iron)
     for(let j of [0,1,2])m.box(-1.973+j*.827,.397+j*.368,z,.046,.738,.05,iron)
    }
    for(let j=0;j<10;j++)panel(m,-.426,.889+.176*j,.058,.911,.109,0xdedacc,37)
   }else if(i===1){
    lip(m,0,1.812,.015,1.237,.599,.043,iron)
    for(let k=0;k<6;k++)panel(m,0,1.857+k*.084,.076,1.111,.044,zinc)
   }
   for(let s of [-1,1])m.box(s*(L/2-.138),1.584,.083,.086,H-.18,.103,lead)
  })
 }
 function pavlovShop({edges,shell,door}){
  const H=3.348,ash=0x6a7269
  shell(H,0xc7c0ae,6,0x796f63,ash)
  for(let e of edges){
   const {i,L,job,level}=e
   job(m=>{
    if(i===2){
     hip(m,L+.19,6.34,H,1.165,ash,.39)
     lip(m,0,1.818,.017,L,.064,.043,0xb8ab99)
    }
    if(i===0||i===2)for(let s of [-1,1])m.box(s*(L/2-.174),1.63,.151,.078,3.355,.1,lead)
    if(i===1||e===door){
     const x=e===door?0:-.91
     front(m,x,level(x),.054,1.468,0x485343)
     lip(m,x,2.349,.044,2.674,.194,.618,ash)
     if(i===1){
      m.label(-.625,2.786,.115,2.071,.411,'ЭКСТРА','#fff6e2','#4c6446')
      strip(m,1.332,.806,.071,2.153,1.462,3,white)
     }
    }else if(i===3){
     panel(m,0,.233,.018,L*.65,2.697,0x9d9585,6)
     for(let f=0;f<8;f++)panel(m,.874,1.937+.081*f,.071,1.042,.043,iron)
    }
    lip(m,0,H-.115,-.024,L+.124,.145,.264,ash)
   })
  }
 }
 function flatPlant({edges,shell,door},k){
  const H=k===0?3.838:k===1?3.626:3.393
  const finish=[0xe4e5e0,0xb7b39d,0xc0ad95][k],metal=[0x697e89,0x777974,0x756960][k]
  shell(H,finish,k===0?6:37,0x837f74,metal)
  for(const e of edges){
   const {job,L,i,level}=e
   job(m=>{
    lip(m,0,H-.258,.024,L+.085,.17,.138,metal)
    m.flat(0,H+.059,.083,L+.21,.202,snow)
    if(i===1||e===door){
     front(m,0,level(0),.067,1.796,metal,false,2.485)
     lip(m,0,2.624,.054,2.422,.142,.416,metal)
    }
    if(L>5.5)for(let j of [-1,1]){
     const x=L*.311*j
     lip(m,x,1.863,.068,1.261,.782,.065,iron)
     for(let f=0;f<8;f++)panel(m,x,1.922+.081*f,.163,1.174,.038,metal)
    }
    for(let j of [-1,1])m.box(j*(L/2-.155),1.811,.097,.097,H-.105,.117,metal)
    if(i===0)for(let j=0;j<4;j++){
     m.box(0,H+.063,-.651-.808*j,L-.111,.097,.101,metal)
     m.flat(0,H+.129,-.651-.808*j,L-.154,.115,snow)
    }
   })
  }
 }
 // The 2021 street view shows two deep rectangular reveals below
 // a terracotta roof, with vertical timber blades above tinted windows.
 function clothes({edges,shell,door}){
  const H=5.152
  shell(H,0xede2c9,6,0x9b7369,lead)
  for(const e of edges){
   const {i,L,job,level}=e
   if(i===3)continue
   job(m=>{
    panel(m,0,.484,.033,L-.66,1.997,0x3c3128,17,L/1.94,1)
    strip(m,0,.552,.071,L-.732,1.862,i===1?7:2,wood)
    if(e===door)front(m,0,level(0),.088,1.837,wood)
    panel(m,0,2.915,.043,L-.715,1.862,0x684d39,10,L,1)
    const n=Math.round((L-.76)/.125)
    for(let j=0;j<n;j++){
     const x=(j/n-.5)*(L-.76)
     m.box(x,3.865,.109,.067,1.814,.122,tint(wood,j%5===0?1.312:1.04))
    }
    for(let v of [2.508,4.757])lip(m,0,v,.016,L,.297,.259,0xe7dcbf)
    if(i===1)m.label(0,2.247,.248,4.849,.467,'ЖЕНСКАЯ ОДЕЖДА','#ece7dd','#372d25')
   })
  }
 }
 function fashion({edges,shell,door}){
  const H=4.582,slate=0x26282a
  shell(H,slate,11,0x72695f)
  for(const e of edges){
   if(e.i===3)continue
   const {i,L,level,job}=e
   job(m=>{
    strip(m,0,.414,.086,L-.384,2.075,i===1?3:5,slate)
    panel(m,0,2.544,.058,L-.211,1.679,0x333333,10)
    for(let s of [-1,1])lip(m,s*(L/2-.133),.139,.083,.237,H-.258,.197,0x656159,11)
    lip(m,0,2.511,.071,L,.147,.378,0x74706b)
    lip(m,0,H-.206,.053,L+.022,.16,.256,slate)
    if(i===1){
     for(let s of [-1,1])lip(m,s*1.287,.033,.183,.327,2.697,.677,ivory,21)
     for(let j=0;j<3;j++)m.tread(0,level(0)+.036-.04*j,.697+j*.286,3.292+j*.272,.132,.335,0x87817c,21)
     m.label(0,3.858,.104,2.996,.499,'МОДА ЦЕНТР','#e3f0e2','#252829')
    }
    if(i===0){
     panel(m,0,2.752,.096,L,1.474,0x998e7d,11,L/1.76,1)
     for(let j=-1;j<2;j++)panel(m,j*L*.251,2.754,.102,.049,1.474,slate)
    }
    if(e===door||i===1){
     front(m,0,level(0),.154,1.542,0x6a6662)
     for(let s of [-1,1])lip(m,s*.881,.097,.095,.138,2.323,.309,0x916f5e,11)
    }
    if(i!==1){
     for(let x of [-1.592,1.592]){
      // Two warm, recessed shop windows separated by narrow piers.
      panel(m,x,.58,.128,1.014,1.736,0x806452,17)
      panel(m,x,2.181,.14,.917,.072,0xe9ce95,-1)
      m.glow(x,1.684,.199,.35,0xd49961)
     }
    }
   })
  }
 }
 function lenin52(site){
  walkup(site,0xd8b4a1,0xe0c2ae,['.w.','wewwwewwwewwweww','.w','wwbwwawwbwwwabwa'],[[1,4,6.33]],{3:[['',0x52423b],['',0x856152],['',0x644840],['',0x736855]]})
  const e=site.edges[3]
  e.job(m=>{
   for(let s of [-1,1]){
    lip(m,s*1.012,.108,.188,.295,3.131,.238,0x917567,11)
    strip(m,s*2.539,.338,.129,2.697,1.883,2,iron)
    m.cone(s*1.259,.047,.551,.23,.321,.544,0x8c8173,13,10)
    m.cone(s*1.259,.586,.551,.344,.289,.219,0x48533d,10,9)
   }
   lip(m,0,2.286,.177,1.818,.607,.194,0x343436)
   front(m,0,e.level(e.L*.375),.185,1.592,0x665549)
   m.label(0,2.597,.409,1.676,.318,'Max Mara','#f2eeeb','#343436')
  },e.L*.375)
 }
 // The pale service building by the supermarket on Karbysheva.
 // Only six high panes and one louvre on the side facing the car park.
 function redHips({edges,shell}){
  const H=2.484,ruby=0xb34443,drain=0x5d4035
  shell(H,0xe7e2d9,6,0xb7b1a6,ruby)
  for(const {job,L,i} of edges)job(m=>{
   lip(m,0,H-.102,-.029,L+.203,.079,.185,drain)
   if(i===2){
    hip(m,L+.225,3.994,H,.948,ruby,.442)
    for(let s of [-1,1]){
     const x=s*2.424
     m.cone(x,.151,.117,.037,.037,2.139,drain,9)
     m.beam([x,2.273,.117],[x,2.402,.251],.087,drain)
     m.beam([x,.217,.117],[x,.093,.231],.087,drain)
    }
    lip(m,-.381,1.763,.017,3.748,.541,.058,0xb2a693)
    for(let j=0;j<6;j++)panel(m,(j-2.5)*.615-.381,1.798,.089,.568,.454,0x262427,17)
    m.flat(-.38,1.774,.124,3.829,.213,ivory)
    lip(m,1.822,.921,.044,.77,.624,.08,iron)
    for(let j=0;j<11;j++)panel(m,1.822,.961+.052*j,.137,.716,.019,lead)
    m.box(1.822,1.183,.147,.036,.568,.034,iron)
    m.box(.736,H+.738,-2.253,.329,1.371,.358,0xa53436,10)
    m.flat(.736,H+1.436,-2.253,.368,.395,snow)
   }else if(i===3)front(m,0,0,.043,1.293,0x71654d,false,2.06)
   else if(i===1||i===0)for(let j=1;j<5;j++)panel(m,L*(j/5-.5),.322,.03,.028,H-.525,0xbeb9b1)
  })
 }
 function malyShed(site){
  plantRoom(site,'shed',0xb7b5a9,2.795,3,0x54605c,0x898c8b)
  site.edges[3].job(m=>{
   for(let j=0;j<3;j++){
    const x=(j-1)*2.702
    lip(m,x,2.529,.154,2.523,.184,.174,lead)
    panel(m,x,2.551,.334,.434,.112,0xa7a291,10)
    for(let s of [-1,1])for(let n=0;n<6;n++)panel(m,x+s*(.251+.11*n),2.047,.17,.044,.263,iron)
   }
  })
 }
 // Polotskaya. Upper panels behind the long block on Leninsky are
 // visible in 2018. Keep the shop fronts on the opposite side.
 function polotsk(site){
  walkup(site,0xd7b68a,0xc0ad8e,['wewwwewwweww','..','wwbbwwbwbbww','w.'],[[0,3,6.12]],{2:[['АПТЕКА',0x355e37],['OZON',0x2b4d83],['ПРОДУКТЫ',0x604034]]})
  site.edges[1].job(m=>{
   for(let f=0;f<4;f++){
    const y=3.884+f*2.55
    pane(m,-.746,y,.049,1.173,1.512,16)
    lip(m,-.746,y-.081,.057,1.325,.091,.173,lead)
   }
   for(let s of [-1,1])lip(m,s*2.868,.474,.019,.182,13.191,.063,0xd5c8ac)
   panel(m,0,.457,.049,6.081,2.573,0xc19873,6)
  })
  const {job,L}=site.edges[2]
  // Narrow fascia stripes under the three signs, visible through the trees.
  for(let n of [-1,0,1])job(m=>{
   panel(m,0,2.411,.251,L/3-.17,.13,n<0?0xc84332:0x397754)
   for(let x of [-1,1])panel(m,x*(L/6-.093),.211,.117,.127,2.156,0xcacbc6)
   // Shallow steps and individual utility boxes, clear of the street.
   m.tread(0,.067,.346,1.699,.117,.448,zinc,21)
   m.flat(0,.135,.352,1.725,.451,snow)
   lip(m,1.422,.634,.081,.422,.519,.129,lead,10)
   for(let q=0;q<4;q++)panel(m,1.422,.703+q*.067,.224,.348,.029,iron)
   m.box(0,2.302,.316,2.011,.092,.657,lead)
   m.flat(0,2.356,.316,2.034,.671,snow)
   for(let s of [-1,1])m.beam([s*.882,2.262,.589],[s*.882,2.012,.081],.055,iron)
  },L*n/3)
 }
 function lenin44(site){
  const brick=0xc86951
  walkup(site,brick,0x806057,['tawwtbtwtwatwbww','..','wwewwwewwwewwwew','.'],[[2,4,7.079]],{},[3])
  const {L,job}=site.edges[0]
  job(m=>{
   panel(m,-L*.402,.371,.031,L*.193,12.827,0x683b36,7)
   panel(m,-L*.312,.371,.039,.398,12.913,0xc9baae)
   lip(m,0,13.13,.027,L+.171,.156,.211,0xd4c9ba)
  })
  site.edges[1].job(m=>{
   panel(m,0,.347,.024,7.046,12.866,0x76483f,7,1.446,3)
   for(let f=0;f<5;f++){
    let y=.731+2.55*f
    pane(m,-1.729,y,.063,1.123,1.488,16)
    lip(m,-1.729,y-.054,.064,1.269,.091,.146,0xdfd5c6)
   }
  })
 }
 function serp3(site){
  const red=0x8c766b
  slab(site,5,0x9f9485,red,7,['..n','wewwwewwwewwweww','.n.','babwtwawwtwabttw'],[[1,7.556,.862,0x974944,0,0,4]])
  const west=site.edges[3]
  for(let i=0;i<16;i++){
   const x=west.L*((i+.5)/16-.5)
   if(west===site.door&&abs(x)<1.57)continue
   west.job(m=>{
    const w='babwtwawwtwabttw'[i]==='t'?1.925:1.393
    panel(m,0,.782,.084,.052,1.507,white)
    for(let side of [-1,1])panel(m,side*w*.5,.752,.083,.061,1.571,white)
    panel(m,0,2.289,.083,w+.061,.059,white)
   },x)
  }
  const {L,job}=site.edges[1]
  job(m=>{
   lip(m,0,13.143,.016,L,.167,.174,0x744838)
   for(const s of [-1,1]){
    m.cone(s*(L/2-.121),.223,.139,.063,.063,12.817,0x79594f,9)
   }
  })
  for(let j=0;j<4;j++)job(m=>{
   const w=2.214
   lip(m,0,2.248,.053,w,.131,.537,lead)
   m.flat(0,2.387,.284,w+.084,.631,snow)
   for(let q=0;q<4;q++)lip(m,0,4.417+2.55*q,.057,1.134,.069,.153,0xb7a890)
  },((1.5+4*j)/16-.5)*L)
 }
 // Two blocks on opposite sides of the gap between Portovaya and
 // Polotskaya. The two inner wings have different north elevations.
 function serp20(site){
  walkup(site,0xa89b8c,0x8c8175,{1:'wttww',3:'n.',5:'.n.',6:'wabwwbtwwtbwwabt',7:'.w.',8:'wwewwwewwweww',9:'nt',10:'ww.n',11:'nwtw',12:'n.ww',13:'tw',14:'wwewwwewwweww',15:'.',16:'tbawwbtwbawwbwbt',17:'.n.',19:'.w'},[[6,3,6.596],[16,3,6.606]],{1:[['МДФ',0x6f5842]]},[0,2,4,18])
  site.edges[7].job(m=>{
   for(let q=0;q<4;q++){
    const y=3.24+2.55*q
    strip(m,1.068,y+.586,.146,1.622,1.476,3,white)
    lip(m,1.068,y+.047,.028,1.797,.536,.177,0xbdb7a7)
   }
  })
  for(let i of [6,8,14,16]){
   const {L,job}=site.edges[i]
   job(m=>{
    lip(m,0,13.608,.007,L+.111,.146,.119,0xd4c5b4)
    for(let s of [-1,1])m.box(s*(L/2-.102),6.793,.141,.098,13.224,.107,zinc)
   })
  }
 }
 // The narrow white gable of No. 16 is seen between the taller
 // sections. The two staggered window widths distinguish its south side.
 function pavlov16(site){
  walkup(site,0xe3decd,0xc9c9bd,['.','wewwwewwwew','.','wnawnaaawnaw'],[[1,3,6.19]])
  site.edges[0].job(m=>{
   panel(m,0,.307,.037,6.151,12.848,0xdedbc9,6)
   for(let j=1;j<5;j++)panel(m,0,.215+2.587*j,.052,6.149,.045,0xbcb7a7)
   lip(m,0,13.16,.011,6.272,.147,.219,zinc)
  })
 }
 function mos42(site){
  slab(site,9,0xb2aaa4,0x988b81,11,['waewwaewwaew','.','atwwgwwgwwta','.'])
  // Three narrower entrance strips on the court side, opposite the bank.
  const west=site.edges[0]
  for(let j=0;j<3;j++){
   const x=west.L*((2.5+j*4)/12-.5)
   west.job(m=>{
    for(let k=0;k<8;k++)panel(m,0,3.531+k*2.55,.098,.993,.067,white)
    for(let s of [-1,1])lip(m,s*.868,2.596,.034,.118,20.837,.178,0xa18e7a,11)
    lip(m,0,2.479,.025,2.353,.117,.785,0x78797e)
    m.flat(0,2.602,.41,2.394,.835,snow)
   },x)
  }
  const {L,job}=site.edges[3]
  job(m=>{
   panel(m,0,13.094,.038,L-.067,10.024,0xd8c8bc,11)
   panel(m,0,.462,.035,L-.069,12.621,0xa48980,11)
   for(let q=0;q<9;q++)panel(m,0,2.524+2.55*q,.074,L-.027,.045,0x8f8881)
   for(let d of [-1,1])m.box(d*2.617,11.61,.093,.092,22.996,.113,lead)
  })
  site.edges[2].job(m=>{
   for(let s of [-1,1])panel(m,14.806*s,.329,.037,3.187,22.816,0x9b827a,11)
   for(let j=-1;j<2;j++){
    m.box(j*10.678,23.847,-3.589,2.03,1.218,1.817,0x706966,11)
    m.flat(j*10.678,24.477,-3.589,2.119,1.91,snow)
   }
  })
 }
 // Narrow glazed stairs, with the grid continued down to the doors.
 function krasnoyarskaya(site){
  slab(site,10,0xc2b7ad,0xad987f,11,['awewwtwewa','.','awwtpawwtp','w.n'])
  const {L,job,level}=site.edges[2]
  for(let j of [4,9]){
   const x=L*((j+.5)/10-.5)
   job(m=>{
    for(let row=0;row<9;row++){
     let y=2.741+2.55*row
     strip(m,0,y,.126,2.011,2.473,5,0x81796f)
     for(let q=1;q<=3;q++)panel(m,0,y+q*.62,.175,2.053,.052,0xb9ae9d)
    }
    for(let s of [-1,1])lip(m,1.073*s,.117,.114,.116,25.769,.177,0x846455,7)
    front(m,0,level(x),.169,1.493,0x776a5d)
   },x)
  }
 }
 // Similar service courts. A narrow, slotted service door beside the
 // double doors, angles along the parapet and clamps on each downpipe.
 function powerCourt(site,west){
  const gate=west?3:0,c=west?0xb09880:0xc9c5b8,frame=west?0x606868:0x5c829c
  plantRoom(site,'station',c,west?3.294:3.052,gate,frame)
  const {job,L}=site.edges[gate],h=west?3.294:3.052
  job(m=>{
   lip(m,0,2.411,.033,2.459,.099,.441,lead)
   panel(m,0,2.421,.476,.778,.071,ivory)
   m.flat(0,2.528,.248,2.485,.438,snow)
   for(let s of [-1,1]){
    let x=s*(L/2-.178)
    m.cone(x,.164,.177,.054,.054,h-.376,0x737572,9,10)
    for(let v of [.629,2.061])m.box(x,v,.166,.172,.051,.176,iron)
    m.beam([x,.239,.181],[x,.126,.302],.091,lead)
    panel(m,s*.521,1.633,.172,.401,.159,0xebeade)
    for(let q=0;q<3;q++)panel(m,s*.521,1.665+q*.044,.184,.314,.016,0x72423c)
   }
  })
  site.edges[west?1:2].job(m=>{
   lip(m,-1.082,.182,.047,.816,1.764,.091,iron)
   panel(m,-1.082,.227,.162,.713,1.643,frame,10)
   for(let q=0;q<8;q++)panel(m,-1.082,.673+.058*q,.186,.618,.03,iron)
   m.box(-.832,1.235,.214,.032,.17,.055,zinc)
  })
 }
 function schoolPlant(site){
  plantRoom(site,'heat',0xbfb8aa,3.487,1,0x566868)
  site.edges[1].job(m=>{
   for(let s of [-1,1]){
    const x=s*2.081
    lip(m,x,1.043,.048,.985,.819,.088,0x736d5f)
    for(let i=0;i<8;i++)panel(m,x,1.119+.089*i,.152,.895,.047,lead)
    m.cone(x,.157,.109,.066,.066,.796,iron,9)
   }
   m.box(0,2.397,.297,2.776,.124,.741,zinc,10)
   m.flat(0,2.468,.316,2.804,.778,snow)
   m.box(0,2.637,.178,.468,.17,.261,lead,10)
   panel(m,0,2.597,.316,.376,.089,white,-1)
  })
  site.edges[2].job(m=>{
   for(let x of [-.187,.187]){
    m.cone(x,.386,.283,.102,.102,2.392,0x866755,10,10)
    m.beam([x,2.776,.281],[x,2.904,.065],.192,zinc)
   }
   for(let y of [.611,1.814,2.438])m.box(0,y,.226,.648,.061,.126,lead)
  })
 }
 // The other side of the repair row is hidden in the April view. Keep
 // an unobstructed door on the long north wall at the existing prompt.
 function southBays({shell,edges}){
  const H=3.032
  shell(H,0xb1a296,7,0x68594d,lead)
  edges[0].job(m=>{
   front(m,0,0,.066,1.226,lead,false)
   for(let s of [-1,1])strip(m,s*2.302,1.929,.057,1.688,.528,4,iron)
  })
  edges[3].job(m=>{
   panel(m,0,.198,.027,edges[3].L,1.623,0xb1b5b4,37)
   panel(m,0,1.813,.034,edges[3].L,1.019,0x646e6a,11)
   panel(m,0,1.794,.054,edges[3].L,.051,lead)
  })
  const {job,L}=edges[2]
  for(let j=0;j<3;j++)job(m=>{
   const tint=[0x808689,0x66767b,0x82898a][j]
   if(j===0)motorShutter(m,0,.052,.059,2.439,2.625,tint)
   else{
    lip(m,0,.072,.036,2.496,2.542,.112,iron)
    for(let s of [-1,1]){
     panel(m,s*.596,.136,.162,1.151,2.396,tint,10)
     for(let v of [.367,1.264,2.205])m.box(s*1.14,v,.199,.157,.061,.047,zinc)
     m.box(s*.085,1.104,.219,.066,.318,.041,iron)
    }
   }
   m.box(0,2.883,.142,2.788,.174,.349,lead,10)
   if(j===2)panel(m,0,2.642,.044,2.684,.182,0x646e6a)
   m.flat(0,2.981,.138,2.823,.381,snow)
  },L*(j-1)/3)
 }
 // Only the shop address is known. Display shelves are drawn in the
 // windows, below the existing nameplate. No extra sign page is needed.
 function pastry(site){
  arcade(site,2,3.376,0xd1b384,0x823f35,'НИКОЛАЕНКОВ',0)
  site.edges[2].job(m=>{
   for(let s of [-1,1]){
    const x=s*2.214
    panel(m,x,.637,.123,1.806,1.551,0x382c29)
    for(let j=0;j<3;j++){
     let y=.749+.452*j
     lip(m,x,y,.113,1.791,.059,.087,0xc69f76)
     for(let r=0;r<3;r++){
      const u=x+.551*(r-1),icing=[0xd9b8ad,0xf5ebcf,0xbd8668][(j+r)%3]
      panel(m,u,y+.067,.164,.443,.037,ivory)
      panel(m,u,y+.109,.161,.383,.166,0x926350)
      panel(m,u,y+.232,.177,.382,.058,icing)
      for(let meringue of [-1,0,1])circle(m,u+.115*meringue,y+.29,.184,.034,icing,7)
     }
    }
    for(let q of [-1,0,1])m.box(x+q*.918,1.416,.208,.037,1.814,.071,white)
    lip(m,x,2.168,.112,1.794,.113,.113,0x58433c)
    panel(m,x,2.192,.234,1.563,.041,white,-1)
   }
  })
 }
 // The riverside blind side is inferred from the neighbouring stalls.
 function quayCorner(site){
  booths(site,'quay')
  for(let i of [1,3]){
   const {job,L}=site.edges[i]
   job(m=>{
    for(let k=0;k<8;k++){
     let x=L*(k-3.5)/8
     m.box(x,1.083,.049,.051,2.099,.048,0x242329)
    }
    lip(m,0,2.131,.061,L+.075,.119,.162,0x493d33)
    m.flat(0,2.26,.158,L+.097,.221,snow)
    for(let s of [-1,1])m.box(s*(L/2-.042),1.479,.111,.094,2.819,.071,0x4a413b)
   })
  }
  site.edges[2].job(m=>{
   lip(m,0,2.101,.061,2.521,.131,.461,0x3e3b37)
   panel(m,0,2.117,.531,1.617,.05,ivory,-1)
   for(let s of [-1,1])m.beam([s*.984,1.876,.073],[s*.984,2.147,.449],.045,iron)
  })
 }
 // Elevation and measured accents per footprint.
 const models={
  48762219:[victoria],
  49211517:[flowers],
  88216459:[institute],
  88382625:[schoolhouse,false],
  88520898:[schoolWing,false],
  88528087:[schoolWing,true],
  88528093:[nursery,true],
  89558756:[nursery],
  89634950:[academy],
  90306879:[slab,5,0xc1b8aa,0x89796a,11,['.w','wewwewwewwewwewweww','.n','wabwwwabwwabwawwbawa']],
  90306880:[precinct],
  90681620:[polotsk],
  90681638:[lenin52],
  90681648:[walkup,0xb08973,0x9d856e,['wbbwwwwabwwbww','.w.','wwwewwwewwweww','.n.'],[[2,3,7.021]]],
  90681649:[slab,5,0xd3c5a6,0xc0ad99,6,['.n.','wewwwewwwewwwew','.w.','wawwbawwawwbwwa']],
  90681656:[lenin44],
  90681667:[walkup,0xdcc999,0xc2b194,['wewwwewwwewwweww','.tw.','tawbtwbtwwawbtwt','w.n'],[[0,4,9.441]],{2:[['',0x776b5e],['',0x665c4a],['',0x867c65]]}],
  90681673:[railway],
  90681681:[walkup,0xa4998d,0xc4bfb5,['wbbwawwbtwtwbwwtbtwwabww','.','twewwewwwetwwewwtewweww','.w.'],[[2,6,8.018]]],
  90681682:[schoolhouse,true],
  90681725:[redCollege],
  90681741:[serp3],
  90681761:[parus29],
  90861286:[flatPlant,1],
  90861302:[lecture,2,0xa99e95,false],
  90861314:[newVal,true],
  90861318:[pirate],
  90861345:[newVal,false],
  90861350:[mansard],
  90909997:[bridgeFlats,0,0x99b2b4,0x843d31,['.','.','wanwaawaawnnnnaw','.']],
  90910002:[bridgeFlats,2,0xc4c5be,0x96422b,['wanwaawaawnnnnaw','.','.','.']],
  90910004:[bridgeFlats,3,0xd1ae73,0xad6c42,['.','wawnnaaaannnaw','.','.']],
  90910012:[bridgeCorner,7,0xb49b77,0xc35627,['aeww','.','.','awtg'],true],
  90910014:[pavlov32],
  90910023:[pavlov16],
  90910025:[walkup,0xd8d4c8,0xc6bda8,['wewwwewwwew','.','wnawtbaatnw','.'],[[0,3,5.81]]],
  90910033:[solar,true],
  90910042:[solar,false],
  90910044:[blueStation],
  90910045:[pavlovShop],
  90910055:[bridgeCorner,8,0xada18d,0xcac0ad,['n...','.','awwn..','waww']],
  90910065:[powerCourt,false],
  90910068:[site=>{
   flatPlant(site,0)
   site.edges[3].job(m=>{
    for(let s of [-1,1]){
     const x=1.992*s
     m.box(x,1.879,.199,.085,3.682,.098,lead)
     m.beam([x,.061,.243],[x,.206,.193],.089,iron)
    }
    lip(m,0,2.834,.022,5.373,.149,.213,zinc)
   })
  }],
  90910081:[bridgeCorner,8,0xbdb7a5,0xa89368,['agwa','.','.','aaeww']],
  93893091:[metalStop],
  93893093:[metalStop,true],
  98888767:[octoberPair,false],
  98888769:[octoberPair,true],
  98888788:[plantRoom,'heat',0xa3a5a1,3.762,0,0x666d6e],
  98888818:[comfort],
  100116585:[krasny],
  132690540:[pastry],
  132692411:[spar],
  133035091:[moskovsky],
  133035095:[riverside],
  133035100:[mos42],
  133035112:[slab,10,0xb9b2ad,0x897d75,11,['.','wwewwwewwweww','w.n','aawwgwwatwwgaa'],[],{2:[['ПРОДУКТЫ',0x604034]]}],
  133035121:[slab,12,0xbb6a4b,0x969493,7,['wawaatwaawaw','.nt.','wewaawwawaew','.n.']],
  133035122:[krasnoyarskaya],
  133035136:[bTower],
  136496188:[leninsky109],
  136496191:[arcade,1,3.872,0xc24c33,0x3c3934,'ФЬЮЖН',2],
  137240569:[serp20],
  137943743:[portTower],
  137943758:[amberFactory],
  137943776:[autoShop],
  146462876:[lecture,4,0xd6c9b3,true],
  146462881:[maly],
  146462886:[parus],
  146462887:[pink],
  146462890:[pumpHouse],
  146462892:[boBo],
  146462893:[quay],
  146462916:[ochreCourt],
  146462919:[autoLight],
  146462921:[audioCourt,false],
  146462923:[lecture,2,0xb9ae9d,false],
  146462925:[flatPlant,2],
  146462928:[spare],
  148052916:[clinic],
  148564495:[dentistry],
  148564510:[lilac],
  148564525:[hope],
  155144051:[fashion],
  185426194:[hugo,true],
  218993879:[powerCourt,true],
  218998644:[riverStall],
  220332421:[exchangePower],
  220337585:[watch],
  238150714:[medArcade],
  287846969:[twinSpires],
  287846971:[plantRoom,'shed',0x945340,3.253,2,0x6a483d,0x555250],
  287846972:[clothes],
  287846974:[tradeWing,true],
  287846975:[tradeWing,false],
  310493240:[october57],
  469468569:[unitClub],
  571116091:[malyShed],
  571116093:[facilities],
  571116094:[booths,'cash'],
  601588936:[portService],
  601588938:[carWash],
  601588941:[portPaint],
  601588944:[southBays],
  601588946:[serviceBays,1,0xc0ad96,0x646a79,[0,3]],
  601588950:[portMechanics,true],
  601588951:[portMechanics,false],
  627373412:[redHips],
  956387365:[plantRoom,'station',0xc5af95,3.467,1,0x8497b2],
  956387366:[schoolPlant],
  997577058:[parkBox],
  1088943390:[booths,'cakes'],
  1088943391:[booths,'row'],
  1088943392:[booths,'cafe'],
  1230130076:[marineWing],
  1422735489:[hugo,false],
  1464194034:[booths,'corner'],
  1464194035:[booths,'news'],
  1464194055:[booths,'counter'],
  1464194056:[quayCorner],
  1469020393:[blueLanding]
 }
 return function lowbank(ctx,osm,k,n,p,t){
  const model=models[osm]
  if(!model)return false
  const [build,...config]=model
  build(survey(ctx,osm,k,n,p,t),...config)
  return true
 }
})()
