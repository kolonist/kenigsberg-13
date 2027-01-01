'use strict'
// The house numbers here also come from nodes inside OSM outlines. Long houses
// on Leninsky have one shared footprint, but several *different* street faces.
// Widths are proportions in local metres. The viewer faces the positive Z side.
const centre=(()=>{
 const chalk=0xefe9dc,linen=0xe6d4b8,mortar=0xb6aea7,coal=0x31343b,brass=0xb68e55,
       tile=0xb95535,ochre=0xe5ac4e,carmine=0xbc633e,rose=0xe39579,blue=0x8ca4ad,
       moss=0xb9c68a,red=0x993c2d,wood=0x654032,oil=0x202c30,snow=0xd4d8de
 const old={
 // Normal azimuth, frontage width, paint, type of crowning detail and shops.
  90442353:[123,8.52,[0xe4c6a9,0xecd6bd,0xe4c7b6,0xe1bda4],'tvdt',['ЦВЕТОЧНАЯ ЛАВКА','ОПТИКА','ОБУВЬ','КОФЕ']],
  90442351:[136,11.72,[0xe8dfce,0xe7d7ad,0xe8dfce],'aba',['RUMORS','СТОМАТОЛОГИЯ','АПТЕКА']],
  102611497:[130,9,[linen,rose],'dt',['КОФЕ','ЧАСЫ']],
  102611492:[130,9,[linen,0xd3a477],'td',['САЛОН','ОБУВЬ']],
  102611490:[150,9,[0xb46246,0xb46246],'dd',['ОПТИКА','ЯНТАРЬ']],
  102611484:[-66,9.5,[0xe8b84d,0xe9c160],'rr',['АПТЕКА','ПЕКАРНЯ']],
  102611496:[-64,9.1,[0x92b0bc,0x8eacbf],'rr',['ЧАСЫ','САЛОН']],
  102611487:[-64,9.28,[0xedd38d,0xf4dfa0,0xedd38d],'sss',['МУЖСКАЯ ОДЕЖДА','КОМИССИОННЫЙ','ЛОМБАРД']],
  102611480:[-50,11.73,[0xd7b18b,0xd5a689,0xd19b79],'dts',['ОПТИКА','САЛОН','БУЛОЧНАЯ']],
  90442540:[-45,13.1,[0xef9f31,0xecad44],'ff',['КОФЕ','КОРЕЙСКАЯ ЯРМАРКА']],
  90442349:[-44,8.07,[0xe1ab40,0x849365,0xd17a5e,0xe4c6a9,0xe7e2ce,0x7baa77,0xd77d60,0xe6d6c6,0xe8c783,0xe5c8ac,0xe3bc7d,0xc0c97a],'gvstsgvtsdvt',
   ['СТУДИЯ','ОПТИКА','ЯНТАРНАЯ ЛАВКА','АПТЕКА','ЧАСЫ','КОФЕ','ПЕКАРНЯ','КНИГИ','АНТИКВАРИАТ','ЦВЕТЫ','ОБУВЬ','ПЕЧАТЬ']],
  134757758:[-44,8.38,[0xc97a55,0xa9bf83,0xd67f57],'vtv',['САЛОН','ЯНТАРЬ','ЦВЕТЫ']],
  134757757:[-45,8.89,[0xe8d8ae,0xeddfc1,0xe8d8ae],'fff',['ПЕКАРНЯ','ЧАСЫ','КОФЕ']],
  105154977:[-44,8.8,[0xe9cab1,0xdda17e],'st',['МОДА','ЦВЕТЫ']]
 }
 const rad=PI/180
 function pane(m,x,y,z,w,h,color,t=0,U=1,V=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,t,U,V)
 }
 function disc(m,x,y,z,r,color){
  const pt=i=>[x+cos(i*PI/10)*r,y+sin(i*PI/10)*r,z]
  for(let i=0;i<20;i++)m.tri(pt(i),pt(i+1),[x,y,z],color)
 }
 function gable(m,w,h,c,form){
  // Continuous shoulders, stepped parapets or bell-shaped volutes. Sweep a
  // stone coping around the same curve as the render, with a solid return.
  const W=w*.327
  const path=form==='s'?[[1,0],[1,.61],[.72,.61],[.72,1.31],[.46,1.31],[.46,2],[.21,2],[.21,2.4],[0,2.4]]:
   form==='v'?[[1,0],[.97,.46],[.86,.68],[.74,.72],[.6,.69],[.45,.84],[.384,1.13],[.39,1.76],[.32,2.13],[.207,2.39],[.108,2.48],[0,2.52]]:
   [[1,0],[.9,.52],[.56,1.09],[.39,1.42],[.31,1.79],[.23,1.79],[0,2.26]]
  const seam=form==='s'?red:chalk
  for(const s of [-1,1]){
   const pt=i=>[path[i][0]*W*s,h+path[i][1],.142]
   for(let i=1;i<path.length;i++){
    const a=pt(i-1),b=pt(i)
    if(a[0]!==b[0]){
     m.quad([a[0],h-.33,.142],a,b,[b[0],h-.33,.142],c,6,.45,.46)
     m.quad([a[0],h,-.22],[a[0],a[1],-.22],[b[0],b[1],-.22],[b[0],h,-.22],mortar)
    }
    m.quad(a,b,[b[0],b[1],-.22],[a[0],a[1],-.22],seam)
    m.beam(a,b,.136,seam)
    m.beam([a[0],a[1]+.079,.17],[b[0],b[1]+.079,.17],.063,snow)
   }
   if(form==='v'){
    const x=s*W*.709
    disc(m,x,h+.401,.158,.29,chalk);disc(m,x,h+.401,.17,.182,c)
    disc(m,x,h+.401,.178,.081,chalk)
   }else{
    pane(m,s*.467,h+.082,.167,.35,.684,coal,16)
    m.box(s*.467,h+.043,.176,.535,.09,.18,linen)
   }
  }
  if(form==='v'){
    disc(m,0,h+1.431,.161,.543,chalk);disc(m,0,h+1.431,.176,.389,0x314047)
    m.box(0,h+1.431,.191,.033,.78,.024,chalk)
    m.box(0,h+1.431,.191,.781,.038,.024,chalk)
  }else if(form==='s'){
   m.box(0,h+1.09,.18,.16,2.48,.13,red)
   m.box(0,h+2.55,.09,.64,.141,.32,red)
  }else disc(m,0,h+1.17,.169,.231,chalk)
 }
 function tileRoof(m,w,h,d){
   const x=w/2,y=h+min(2.963,d*.413),z=-d*.5
   m.quad([-x,h,.09],[x,h,.09],[x,y,z],[-x,y,z],tile,25,w*.39,d*.226)
   m.quad([-x,h,-d],[x,h,-d],[x,y,z],[-x,y,z],tile,25,w*.39,d*.226)
   m.beam([-x,y,z],[x,y,z],.163,red)
   for(let s of [-1,1])m.tri([s*x,h,0],[s*x,h,-d],[s*x,y,z],0xb26751,7)
   const a=w*.392
   for(let j of [a-.42,a]){
     m.box(j,h+1.89,z-.12,.389,1.79,.477,0x984f3c,7)
     m.box(j,h+2.74,z-.12,.493,.144,.595,0xbb6d48)
     m.box(j,h+2.82,z-.12,.507,.056,.61,snow,3)
   }
 }
 function balcony(m,x,y,w,c){
   m.box(x,y-.05,.436,w,.153,.87,c,21)
   m.box(x,y+.04,.441,w+.03,.045,.882,snow,3)
   for(let s of [-1,1]){
    const a=x+s*(w/2-.078)
    m.beam([a,y+.826,.03],[a,y+.826,.799],.046,coal)
    m.beam([a,y-.412,.04],[a,y-.11,.588],.083,coal)
    for(let i=0;i<4;i++)m.box(a,y+.454,i*.19,.027,.79,.027,coal)
   }
   for(let Y of [.178,.68,.827])m.box(x,y+Y,.798,w-.112,.044,.058,coal)
   for(let j=-5;j<=5;j++)m.box(x+(w-.151)*j/10,y+.446,.797,.033,.778,.033,coal)
 }
 function entrance(m,x,y,z,dark){
   m.box(x,y+1.171,z,1.807,2.356,.107,dark)
   for(const s of [-1,1]){
    const X=x+s*.41
    pane(m,X,y+.21,z+.062,.752,1.974,0x9daaaa,16)
    for(const H of [.26,1,1.94])m.box(X,y+H,z+.064,.763,.088,.039,dark)
    const b=x+s*.134
    m.box(b,y+1.073,z+.141,.032,.598,.034,brass)
    for(const H of [.794,1.356])m.box(b,y+H,z+.112,.038,.026,.097,brass)
   }
   m.tread(x,y+.057,z+.15,1.876,.114,.36,0x8b8178,21)
 }
 // Rounded dormers on the ochre and blue houses across the avenue.
 function archDormer(m,x,h,w,c){
   const edge=(t,r,z)=>[x+w*r*cos(t),h+.12+.87*r*sin(t),z]
   for(let j=0;j<10;j++){
     const a=j*PI/10,b=(j+1)*PI/10
     m.tri([x,h+.12,.097],edge(a,1,.097),edge(b,1,.097),c,6)
     m.quad(edge(a,1,.11),edge(b,1,.11),edge(b,1,-1.62),edge(a,1,-1.62),tile,25)
     m.quad(edge(a,1,.126),edge(b,1,.126),edge(b,.88,.126),edge(a,.88,.126),linen)
   }
   m.box(x,h+.064,.078,w*2,.14,.155,c)
   pane(m,x,h+.13,.158,.67,.514,coal,16)
   pane(m,x,h+.13,.167,.051,.514,chalk)
 }
 // Three brick gables at 10–14. The outer two have a broad stair-stepped cap.
 function brickCrown(m,w,h,c,outer){
   const W=w*(outer?.456:.353),height=outer?3.02:2.68
   const outline=outer?[[1,0],[.57,1.84],[.57,2.24],[.37,2.24],[.37,2.61],[.19,2.61],[.19,height],[0,height]]:[[1,0],[.22,2.15],[.22,height],[0,height]]
   for(const s of [-1,1]){
     const pt=([x,y])=>[s*x*W,h+y,.229]
     for(let j=1;j<outline.length;j++){
       const a=pt(outline[j-1]),b=pt(outline[j])
       if(a[0]!==b[0])m.quad([a[0],h-.19,.229],a,b,[b[0],h-.19,.229],c,6)
       m.quad(a,b,[b[0],b[1],-.282],[a[0],a[1],-.282],red,7)
       m.beam(a,b,.163,red)
     }
   }
   for(let j=-3;j<=3;j++)pane(m,j*W*.164,h-.093,.248,.111,1.744-.29*abs(j),red)
   pane(m,0,h+.943,.255,W*1.23,.117,red)
   disc(m,0,h+1.896,.267,.257,red)
   disc(m,0,h+1.896,.276,.153,linen)
 }
 function traditional(m,d,w,h,n,i,delta,depth,osm){
  const [,pitch,palette,forms,stores]=d
  const c=palette[i%palette.length],f=forms[i%forms.length],label=stores[i%stores.length]
  const accent=osm===90442351?red:osm===90442353?0xf9dfbf:chalk
  const paired=osm===102611490,nr=n-1,floorH=(h-3.29)/nr,nb=paired?6:pitch>11?5:3
  const b=w/nb,shopBase=delta+.015,lintel=2.541+min(.3,delta)
  const random=rng(osm+i*3901),B=(...params)=>m.box(...params)
  pane(m,0,2.81,.025,w,h-2.81,c,6,w/4.5,h/4.45)
  if(osm===90442351){
    pane(m,0,3.228,.034,w,floorH,0xe7c16c,6)
    pane(m,0,h-.84,.034,w,.47,0xdab55e,6)
  }
  if(osm===102611487)pane(m,0,3.123,.036,w*.65,h-3.142,0xeee3d7,6)
  if(osm===90442540)pane(m,0,h-floorH-.184,.034,w,floorH,0xe3d5bf,6)
  if(osm===134757757||f==='r')for(let j of [-1,1])
    pane(m,j*w*.421,3.221,.039,w*.078,h-3.398,0xeee0c4,6)
  pane(m,0,delta-.13,.037,w,3.18-delta,osm===90442353?0xa64c33:osm===90442351?0x79564a:tint(c,.73),21,w/4.1,.94)
  for(const s of [-1,1]){
    B(s*(w/2-.14),h*.5+1.35,.124,.25,h-2.88,.184,accent)
    B(s*(w/2-.183),(3+delta)/2,.095,.35,3.11-delta,.25,tint(c,.84),21)
  }
  for(const [Y,t,a] of [[2.98,.16,.28],[3.23,.073,.24],[h-.397,.109,.195],[h-.109,.187,.392]]){
    B(0,Y,.181,w,t,a,accent)
    if(t>.15)B(0,Y+t*.5,.222,w,.048,a,snow,3)
  }
  for(let j=0;j<nr;j++){
   const Y=3.35+floorH*j
   for(let v=0;v<nb;v++){
    const axis=i?nb-1-v:v,x=(v-(nb-1)/2)*b
    const bal=paired?axis===0||axis===4:f==='a'?v===1||v===3:f==='b'?false:osm===102611487?v!==1:f==='f'||f==='r'?v===1||v===nb-2:v===(nb-1)/2&&(f!=='s'||j===0)
    if(paired&&[0,2,4,5].includes(axis))pane(m,x,Y-.071,.036,b*.837,floorH,0xe6cc9f,6)
    const ww=b*(bal?.687:.563),dh=bal?.45:0
    const light=random()<.045
    const y=Y+.461-dh,H=floorH*.576+dh
    pane(m,x,y-.083,.051,ww+.201,H+.172,accent)
    pane(m,x,y,.069,ww,H,light?0xffdba6:0xe8edeb,light?12:29+floor(random()*4))
    dressedWindow(m,x,y,.078,ww,H,accent,j===0&&!bal?(f==='t'?2:1):0)
    if(!bal&&j===0){
      B(x,y+.76,.136,.053,1.52,.066,wood)
      B(x,y+H*.69,.131,ww,.056,.052,wood)
      for(let q of [-1,1])B(x+q*ww*.35,y-.194,.134,.118,.181,.214,accent,21)
    }
    if(j===0&&f!=='s'){
      B(x,y+H+.109,.099,ww+.33,.14,.245,accent)
      if(!bal&&osm!==90442540)m.tri([x-ww*.61,y+H+.18,.121],[x+ww*.61,y+H+.18,.121],[x,y+H+.39,.121],chalk)
    }
    if(bal)balcony(m,x,Y,b*.929,linen)
    if(osm===90442353||f==='t')B(x-b*.424,Y+floorH*.437,.088,.097,floorH,.128,accent)
   }
  }
  // The two shop bays at 2–4 share one centred brick gable.
  if(paired&&!i){
    const u=w*.5
    for(const dir of [-1,1]){
      const pt=(a,y)=>[u+dir*a,h+y,.436]
      const path=[[2.034,0],[1.968,.47],[1.618,.52],[1.441,1.032],[1.111,1.17],[.951,1.812],[.624,1.879],[.44,2.447],[0,2.714]]
      for(let j=1;j<path.length;j++){
        const a=pt(...path[j-1]),b=pt(...path[j])
        m.quad(pt(path[j-1][0],-.426),a,b,pt(path[j][0],-.426),c,7)
        m.beam(a,b,.136,linen)
      }
      const x=u+dir*.659
      pane(m,x,h-.329,.452,.797,1.104,linen)
      pane(m,x,h-.284,.465,.658,.964,0x49606e,16)
      pane(m,x,h-.281,.479,.054,.966,linen)
    }
    disc(m,u,h+1.414,.467,.297,linen)
    disc(m,u,h+1.414,.476,.201,0x405467)
    B(u,h+2.863,.43,.064,.561,.069,coal)
  }else if(f==='a'||f==='b')brickCrown(m,w,h,c,f==='a')
  else if(f==='r')for(const s of [-1,1])archDormer(m,s*w*.232,h,w*.146,c)
  else if(f==='g'){
    m.tri([-w/2,h-.1,.109],[w/2,h-.1,.109],[0,h+3.038,.109],c,6)
    for(const s of [-1,1])m.beam([s*w/2,h,.156],[0,h+3.061,.156],.16,i?linen:red)
    if(i){
      disc(m,0,h+1.314,.159,.446,linen)
      disc(m,0,h+1.314,.17,.333,0x354956)
      pane(m,0,h+.969,.18,.042,.685,linen)
    }else{
      for(const y of [.347,.901])pane(m,0,h+y,.121,w*(.94-y*.32),.127,red,7)
      pane(m,0,h+.376,.14,.379,1.103,coal,16)
    }
  }else if(!'pdf'.includes(f))gable(m,w,h,osm===102611487?0xeee3d7:c,f)
  if(depth>0){
    if(f==='f'){
      const ridge=1.29
      for(const z of [0,-depth])m.quad([-w/2,h,z],[w/2,h,z],[w/2,h+ridge,-depth/2],[-w/2,h+ridge,-depth/2],osm===90442540?0x53736b:0x746e63,25)
      for(const s of [-1,1])m.tri([s*w/2,h,0],[s*w/2,h,-depth],[s*w/2,h+ridge,-depth/2],c)
      m.box(w*.241,h+1.298,-depth*.41,.318,.962,.398,0x745e50,7)
    }else tileRoof(m,w,h,depth)
    if(f==='p'||f==='d'){
     for(let j of [-1,1]){
      const x=w*(paired?.19:.222)*j
      m.tri([x-.94,h,.017],[x+.94,h,.017],[x,h+1.26,.017],c,6)
      pane(m,x,h+.065,.033,.82,.649,chalk,16)
      for(let s of [-1,1]){
       m.beam([x+s*.91,h,.063],[x,h+1.235,.063],.142,accent)
       m.quad([x+s*.91,h,0],[x,h+1.235,0],[x,h+1.235,-2.61],[x+s*.91,h,-2.61],tile,25)
      }
     }
    }
  }
  const doorX=w*.25*(i%2===0?1:-1),other=-doorX*.81
  for(const s of [-1,1]){
   const x=s*w*.234
   B(s*(w/2-.34),(3+delta)*.5,.143,.076,3.04-delta,.11,coal)
   if(s*doorX>0)continue
   const kind=shopStock(label)
   const span=w*.414
   shopDisplay(m,x,shopBase+.193,.079,span,lintel-shopBase-.279,kind,osm+i)
   B(x,shopBase+.116,.209,span+.11,.214,.456,coal,21)
   for(let j of [-1,1]){
     const u=x+j*(span*.5+.17)
     B(u,(shopBase+lintel)/2,.161,.223,lintel-shopBase,.361,wood,8)
     for(let [H,ht,sz] of [[shopBase+.15,.29,.315],[lintel-.066,.146,.39],[lintel-.221,.054,.303]]){
       B(u,H,.204,sz,ht,.406,accent,21)
     }
   }
   if(w>7.5){
     streetKit(m,/ЛОМБАРД|АПТЕКА/.test(label)?'atm':'planter',x*.19,delta,.61,osm+i)
     if(['coffee','bakery','books'].includes(kind))streetKit(m,'planter',doorX*1.673,delta,.607,osm+i+1)
   }
  }
  for(const s of [-1,1]){
    const u=doorX+s*1.034
    for(let j=0;j<7;j++)B(u,shopBase+.175+.34*j,.196,.275,.329,.326,j%2?accent:tint(accent,.91),21)
    B(u,shopBase+.084,.221,.371,.176,.393,wood)
  }
  B(doorX,shopBase+2.408,.278,2.52,.173,.607,accent,21)
  B(doorX,shopBase+2.521,.321,2.591,.061,.649,snow,3)
  for(let j=-3;j<=3;j++)B(doorX+j*.316,shopBase+2.275,.337,.109,.123,.216,wood,8)
  entrance(m,doorX,shopBase,.105,osm%2?wood:oil)
  if(lintel>shopBase+1.46){
   // Projecting double-faced shop sign on a scroll bracket.
   if(/КОФЕ|КНИГИ|АПТЕКА|ПЕЧАТЬ|ПЕКАРНЯ|ЧАСЫ/.test(label)){
     const X=doorX*1.564,green=label==='АПТЕКА',k=green?0x216349:0x752f25
     B(X,3.019,.628,.057,.058,1.207,coal)
     m.beam([X,3.258,.123],[X,3.019,.719],.036,coal)
     for(let v of [.562,1.038])B(X,2.937,v,.031,.184,.028,coal)
     B(X,2.583,.8,.108,.54,.694,k)
     for(let s of [-1,1]){
       B(X+s*.058,2.583,.8,.023,.481,.649,green?0x24423b:0x252229)
       const u=X+s*.072
       if(green){
         B(u,2.58,.8,.026,.354,.099,0x81ed9e,-1)
         B(u,2.58,.8,.026,.107,.342,0x81ed9e,-1)
       }else if(label==='ЧАСЫ'){
         const hand=(dy,dz)=>[u,2.58+dy,.8+dz]
         for(let j=0;j<12;j++)B(u,2.58+.18*cos(j*PI/6),.8+.18*sin(j*PI/6),.025,.027,.027,0xffd98e,-1)
         for(const end of [hand(.123,.07),hand(.049,-.08)])m.beam(hand(0,0),end,.023,0xffd98e,-1)
       }else if(label==='ПЕКАРНЯ'){
         B(u,2.565,.81,.032,.141,.363,0xffd98e,-1)
         for(const j of [-1,0,1])m.beam([u+s*.018,2.575,.79+j*.093],[u+s*.018,2.64,.83+j*.093],.021,coal)
       }else{
         B(u,2.577,.81,.032,.171,.23,0xffd98e,-1)
         B(u,2.455,.813,.031,.019,.364,0xffc88a,-1)
         if(label==='КНИГИ'||label==='ПЕЧАТЬ')B(u+s*.017,2.577,.81,.019,.205,.018,coal)
         else for(let j of [-1,0,1])B(u,2.735,.815+j*.051,.023,.077,.016,0xe9a64a,-1)
       }
     }
   }
   B(other,2.722,.135,min(w*.48,4.78)+.164,.527,.116,wood,8)
   for(let u of [-1,1]){
     let x=other+u*w*.16
     m.beam([x,2.964,.212],[x,3.051,.671],.029,coal)
     m.cone(x,2.939,.646,.098,.047,.124,coal,8)
     B(x,2.932,.646,.128,.021,.109,0xf6c991,-1)
     m.glow(x,2.899,.653,.421,0xe68839)
   }
   const awning=label==='КОФЕ'||label==='ПЕКАРНЯ'||label==='ЛОМБАРД'
   m.label(other,2.727,.203,min(w*.48,4.78),.413,label,'#f9e3be',awning?'#783930':label==='АПТЕКА'?'#21524b':'#343432',0,awning?'shop':'glass')
   if(awning)for(let k=0;k<12;k++){
     const x=other+(k-6)*w*.04,l=x+w*.04,c=k%2?0xa14840:0xecdac4
     m.quad([x,2.436,.127],[l,2.436,.127],[l,2.19,1],[x,2.19,1],c,8)
     pane(m,(x+l)*.5,2.051,1,w*.04,.14,c)
   }
  }
 }
 function classic(ctx,osm,n,p,t,d){
   const h=n*2.52+.83
   shell(ctx,p,t,h,d[2][0],6,(x,z,a,L,g,at,grade)=>{
    const main=cos(a-rad*d[0])>.978&&L>10
    if(osm===102611497&&!main&&L>10){
     // The 6–8 block has two stairs on the courtyard side. OSM nodes
     // 1319818916 and 1319818912. The playable door remains on the avenue.
     for(const [u,no] of [[-2.99,'6'],[3,'8']]){
      const q=grade(u)
      ctx.job(...at(u),m=>{
       pane(m,0,q,.028,2.127,h-q-.236,0xc1aa91,6,.59,2.13)
       pane(m,0,q,.057,1.58,2.21,coal)
       pane(m,0,q+.08,.075,1.33,2.029,no==='6'?0x485a55:0x60473a,10)
       m.box(.428,q+1.052,.128,.045,.367,.115,brass)
       m.box(-.676,q+1.21,.122,.121,.268,.067,oil)
       courtNumber(m,1.091,q+1.76,.116,no)
       m.box(0,q+2.331,.543,2.182,.135,1.241,0x817566,21)
       m.flat(0,q+2.408,.543,2.203,1.264,snow,3)
       for(let v of [-.854,.854])m.beam([v,q+2.213,1.035],[v,q+2.824,.04],.046,coal)
       for(let j=0;j<3;j++){
        const y=2.988+2.55*j
        pane(m,0,y,.057,1.184,1.415,chalk,16)
        m.box(0,y-.06,.088,1.36,.109,.238,linen)
       }
       m.tread(0,q+.035,.166,1.853,.071,.522,0x847b70,21)
      },false,a,g)
     }
     ctx.job(x,z,m=>{
      for(let u of [-7.64,-5.27,-.88,.88,5.27,7.64]){
       for(let j=0;j<4;j++){
        const y=.676+j*2.72,w=abs(u)<1?1.196:1.591
        pane(m,u,y,.048,w,1.427,chalk,29+(Math.round(abs(u)*3)+j)%4)
        m.box(u,y-.054,.078,w+.123,.081,.217,mortar)
        if(j>0&&abs(u)===5.27)balcony(m,u,y-.43,1.983,linen)
       }
      }
      for(const u of [-6.44,6.44])m.box(u,h/2,.155,.095,h-.187,.123,0x675a4b)
     },false,a,g)
     return
    }
    if(!main){back(ctx,x,z,a,L,h,n,g,d[2][0],osm);return}
    const count=Math.round(L/d[1]),w=L/count
    const depth=({90442353:7.25,90442351:9.1,90442349:7.92,102611480:6.14,90442540:6.95})[osm]||6.68
    for(let i=0;i<count;i++){
     const u=(i+.5)*w-L*.5,[X,Z]=at(u),q=grade(u)
     const doorX=w*.25*(i%2===0?1:-1),[dx,dz]=at(u+doorX,.611)
     ctx.spot(dx,dz,'locked',null,a)
     ctx.projected(X,Z,m=>{
       m.flat(0,.031,1.421,w-.012,2.85,0xb0ada3,291,.952)
     },false,a)
     ctx.job(X,Z,m=>traditional(m,d,w,h,n,i,q,depth,osm),false,a,g)
     const label=d[4][i%d[4].length]
     const [sx,sz]=at(u-doorX*.81,.971)
     ctx.light(sx,2.42,sz,/КОФЕ|ПЕКАРНЯ|КНИГИ/.test(label)?4.85:3.21,i%3?0xffbe76:0xefcf9e)
     if((i+osm)%4===0){
       ctx.light(dx,2.37,dz,4.14,0xffcb8b)
       ctx.job(dx,dz,m=>{
         m.beam([0,2.6,-.46],[0,2.6,.01],.059,coal)
         m.cone(0,2.32,0,.137,.103,.247,0xffd99d,8,-1)
         m.cone(0,2.56,0,.213,.049,.111,oil,8)
         m.glow(0,2.48,0,.662,0xf2bb73)
       },false,a)
     }
    }
   })
 }
 function back(ctx,x,z,a,L,h,n,g,c,id){
   if(L<2.1)return
   const bays=max(1,Math.round(L/2.59))
   for(let j=0;j<bays;j+=7){
    const W=L/bays,l=min(bays-j,7),ofs=W*(j+l/2)-L/2
    ctx.job(x+ofs*cos(a),z-ofs*sin(a),m=>{
     const random=rng(id+j*11)
     for(let k=0;k<l;k++){
       const u=(k+.5-l/2)*W
       for(let r=0;r<n;r++){
        const w=min(1.63,W*.67),y=(r+.24)*h/n
        const lit=random()<.027
        pane(m,u,y,.048,w,h/n*.546,lit?0xfbd7a7:chalk,lit?12:29+floor(random()*4))
        if(r<3)m.box(u,y-.04,.085,w+.16,.068,.207,linen)
        if(r>0&&k%4===2&&r<6&&l>1)balcony(m,u,y-.388,2,c)
       }
     }
    },false,a,g)
   }
 }
 function shell(ctx,p,t,h,col,tex,fn){
   const xs=p.filter((_,i)=>!(i%2)),zs=p.filter((_,i)=>i%2)
   const x0=(min(...xs)+max(...xs))/2,z0=(min(...zs)+max(...zs))/2
   const g=relief.grade(x0,z0)
   ctx.job(x0,z0,m=>{
    m.at()
    const v=(a,j)=>[a[j],h,a[j+1]]
    if(t.length)for(let i=0;i<t.length;i+=6)m.tri(v(t,i),v(t,i+2),v(t,i+4),snow,3)
    else for(let j=4;j<p.length;j+=2)m.tri(v(p,0),v(p,j-2),v(p,j),snow,3)
   },false,0,g)
   ctx.corners(p,(x,z,u,v,L,b)=>{
    ctx.lineWall(x,z,u,v,.063,h)
    const a=PI+b,X=(x+u)/2,Z=(z+v)/2
    const at=(d,f=0)=>[X+cos(a)*d+sin(a)*f,Z-sin(a)*d+cos(a)*f]
    const grade=d=>relief.grade(...at(d))-g
    // Keep individual jobs within the load radius even for the 96 m row.
    const N=Math.ceil(L/16)
    for(let i=0;i<N;i++){
      const W=L/N,U=(i+.5)*W-L*.5,A=at(U)
      const lo=min(0,grade(U),grade(U-W*.5),grade(U+W*.5))-.31
      ctx.job(...A,m=>{
       pane(m,0,lo,0,W+.01,h-lo,col,tex,W/4.38,(h-lo)/4.38)
       pane(m,0,lo,.012,W,.48-lo,0x686460,21,W*.45,.45)
       m.box(0,h-.061,0,W+.008,.181,.235,mortar)
       m.box(0,h+.033,0,W+.028,.075,.267,snow,3)
       m.shadow(0,.044,0,W*1.52,2.3)
      },false,a,g)
    }
    fn(X,Z,a,L,g,at,grade)
   },true)
 }
 // Polychrome glass fins at #16, the corner drum of #7/9, the hotel
 // garden and the telephone building share almost no cladding.
 const shops={
  138936591:['copper',140,5,0x307478,''],
  138936604:['copper',113,2,0x395d5f,''],
  105154968:['drum',-68,5,0xd1d4d7,'Европа'],
  102611494:['ribs',126,4,0xe8dfce,''],
  175963318:['phone',80,9,0xc1c7ce,'Ростелеком'],
  435401094:['ibis',172,5,0xc1aa83,'ibis'],
  435401093:['hugo',47,7,0x693933,'Holiday Inn'],
  133035105:['garage',177,6,0xc2c1b6,'48А'],
  133035104:['park',172,4,0xa5abb0,'P'],
  59850751:['swim',78,5,0xcacccd,'БАССЕЙН'],
  59850752:['rink',78,5,0xd9d3be,'ЮНОСТЬ'],
  48817204:['uni',-40,4,0xe4ddcd,'БФУ  им. И. Канта']
 }
 function bars(m,x,y,z,w,h,pieces,c=coal,t=27){
  m.box(x,y+h/2,z,w+.077,h+.088,.081,coal)
  for(let i=0;i<pieces;i++){
   const X=x-w/2+w/pieces*(i+.5)
   pane(m,X,y,z+.049,w/pieces-.06,h,tint(c,.87+.145*cos(i*2.03+y*4)),t)
   m.box(X-w/pieces*.5,y+h/2,z+.053,.041,h+.021,.055,coal)
  }
  m.box(x,y+h+.063,z+.079,w+.139,.077,.131,coal)
  m.box(x,y-.053,z+.066,w+.091,.092,.168,mortar)
 }
 function glazedCorner(m,u,y,r,h){
  const pt=(i,Y)=>[u-r*cos(i*PI/18),Y,.02+r*sin(i*PI/18)]
  for(let j=1;j<=18;j++){
    m.quad(pt(j-1,y),pt(j,y),pt(j,y+h),pt(j-1,y+h),j%3?0x7596a2:0x44616d,27,.56,3)
    m.beam(pt(j,y),pt(j,y+h),.044,coal)
    for(let k=0;k<=5;k++)m.beam(pt(j-1,y+h*k/5),pt(j,y+h*k/5),k===5?.15:.055,coal)
    m.tri(pt(j-1,y+h),pt(j,y+h),[u,y+h,0],coal,23)
    m.tri(pt(j-1,y),pt(j,y),[u,y,0],mortar,10)
  }
 }
 // Leninsky 7/9, the separate Europa department store across the avenue.
 function departmentStore(m,w,h,base){
   const left=-w/2,right=w/2,ceramic=0xe0e3e5,frame=0x46525b
   glazedCorner(m,left+1.29,.17,1.295,h+.66)
   m.box(left+1.237,h+.433,-.443,2.489,.919,1.107,coal,11)
   // The dark parapet follows the return of the rounded glass corner.
   const cap=(i,v)=>[left+1.29-1.304*cos(i*PI/18),v,.02+1.304*sin(i*PI/18)]
   for(let j=0;j<18;j++){
    m.quad(cap(j,h-.284),cap(j+1,h-.284),cap(j+1,h+.881),cap(j,h+.881),0x48515a,11)
    m.tri(cap(j,h+.887),cap(j+1,h+.887),[left+1.29,h+.887,0],snow,3)
   }
   m.box(right-1.727,h+.219,-1.47,3.148,.523,2.814,coal,11)
   m.flat(right-1.727,h+.508,-1.47,3.231,2.869,snow,3)
   // Four narrow window ribbons wrap the two sides of the deeper centre bay.
   for(let j=0;j<4;j++){
    const y=3.31+j*2.821
    bars(m,.54,y+.477,.079,2.681,1.966,3,0x6994a6,17)
    m.box(.54,y+.198,.177,2.826,.436,.371,ceramic)
    m.box(.54,y+.406,.493,2.871,.128,.753,0x899aa0)
    for(let i=0;i<5;i++)pane(m,.54+(i-2)*.611,y+.481,.878,.044,.533,frame)
    pane(m,.54,y+.984,.879,2.586,.043,frame)
    for(const [a,b] of [[left+1.689,-.762],[1.832,right]]){
     const x=(a+b)/2,L=b-a
     bars(m,x,y+.781,.121,L-.244,1.041,6,0x64879a,17)
     for(const [v,H] of [[.364,.841],[2.312,.981]])m.box(x,y+v,.362,L,H,.496,ceramic)
     for(let i=1;i<5;i++){
      const X=a+i*L/5
      for(const [v,H] of [[-.041,.819],[1.839,.955]])pane(m,X,y+v,.614,.016,H,0xa3afb2)
     }
    }
   }
   m.box(-.843,8.981,.409,.281,11.337,.443,ceramic)
   m.box(2.488,8.981,.396,1.523,11.343,.487,ceramic)
   m.box(.844,h-.056,.271,w-1.684,.498,.777,ceramic)
   m.flat(.844,h+.205,.264,w-1.626,.829,snow,3)
   for(let j=0;j<6;j++){
    const x=left+2.622+j*2.533
    bars(m,x,base+.159,.094,2.501,2.469,3,0x84959a,17)
    m.box(x+1.254,1.369,.184,.087,2.74,.284,frame)
   }
   m.box(.838,2.958,.221,w-1.627,.674,.454,coal,11)
   m.label(5.842,2.951,.464,4.745,.563,'Буквоед','#eeeeec','#333942',0,'glass')
   m.label(-4.362,2.951,.464,4.73,.442,'ОПТИКА','#eeeae2','#333942',0,'glass')
   // Individually mounted red letters with a full-height initial Е.
   function stroke(x,y,X,Y){
    const p=(u,v,d)=>[-6.151+u*.892,8.133+v*.897,d]
    m.beam(p(x,y,.747),p(X,Y,.747),.143,0x832330)
    m.beam(p(x,y,.822),p(X,Y,.822),.107,0xea3c43,-1)
   }
   function curve(x,y,w,h,steps=14){
    const point=i=>[x+w*cos(2*PI*i/steps),y+h*sin(2*PI*i/steps)]
    for(let i=0;i<steps;i++)stroke(...point(i),...point(i+1))
   }
   stroke(0,0,0,1.149)
   for(const y of [0,.57,1.149])stroke(0,y,y===.57?.719:.879,y)
   stroke(1.122,0,1.122,.721)
   for(const y of [.178,.539])curve(1.357,y,.234,.178,10)
   stroke(1.874,-.279,1.874,.71)
   curve(2.195,.372,.321,.342)
   curve(3.018,.372,.321,.342)
   for(const x of [3.58,4.132])stroke(x,0,x,.716)
   stroke(3.58,.716,4.132,.716)
   curve(4.671,.367,.308,.342)
   stroke(4.979,0,4.979,.716)
   m.label(-3.645,7.455,.674,4.995,.588,'УНИВЕРСАЛЬНЫЙ','#2a4278','#e0e3e5',0,'glass')
   m.label(-4.62,6.834,.674,3.045,.528,'МАГАЗИН','#2a4278','#e0e3e5',0,'glass')
 }
 function block(ctx,osm,p,t,[kind,direction,n,c,name]){
   const H=kind==='uni'?3.45:kind==='phone'?2.78:kind==='garage'?2.56:2.86
   const h=kind==='swim'?10.874:osm===133035104?7.63:n*H+.41
   const hotel=kind==='hugo',sports=kind==='swim'||kind==='rink'
   const cladding=hotel?7:kind==='uni'?6:11
   shell(ctx,p,t,h,c,cladding,(x,z,a,L,g,at,grade)=>{
    if(L<1)return
    const front=cos(a-rad*direction)>.98&&L>5&&!(kind==="rink"&&L<19)
    const long=cos(a-rad*direction)>.91
    const count=Math.ceil(L/17.8),W=L/count
    // The existing locked door is on the return. The three recessed
    // glazed doors under the slab face the approach from the pond.
    const campus=kind==='uni'&&L>9&&L<10.5&&sin(a)>.74&&cos(a)>.56
    if(campus)ctx.job(x,z,m=>{
      for(let j=0;j<5;j++)stoneStep(m,0,.103*j+.0275,1.52-j*.258,7.56,.369,0x928982,g+grade(0))
      m.box(0,.22,.295,7.56,.494,.604,0x887f77,21)
      for(let j=-1;j<=1;j++){
        const X=j*2.17
        entrance(m,X,.452,.152,0x586165)
        pane(m,X,2.799,.107,1.793,.493,0x779096,17)
        for(let s of [-1,1])m.box(X+s*.946,1.858,.105,.106,2.932,.216,chalk)
      }
      for(let s of [-1,1]){
        for(let d of [.46,1.62])m.box(3.54*s,1.092-d*.367,d,.056,.998,.056,coal)
        m.beam([s*3.54,1.421,.46],[s*3.54,1.003,1.62],.067,coal)
      }
      m.box(0,3.407,.83,7.741,.199,1.962,linen,21)
      m.flat(0,3.522,.83,7.806,1.999,snow,3)
      for(let s of [-1,1])pane(m,s*1.084,1.627,.163,.241,.518,0x527a52)
    },false,a,g+grade(0))
    const entranceHere=front&&name&&kind!=='park'&&kind!=='garage'
    const actualDoor=kind==='drum'?.54:kind==='swim'?L*.157:0
    const delta=grade(actualDoor)
    if(entranceHere){
      const base=at(actualDoor),step=at(actualDoor,.622)
      ctx.spot(...step,'locked',null,a)
      ctx.light(step[0],2.377,step[1],5.38,hotel?0xe8af84:0xd9e8ef)
      ctx.job(...base,m=>{
        const w=kind==='ibis'?5.38:sports?6.4:hotel?4.7:3.98
        entrance(m,0,0,.39,kind==='uni'?wood:oil)
        if(sports)for(let s of [-1,1])entrance(m,1.816*s,0,.386,blue)
        m.box(0,2.528,.614,w,.162,1.28,hotel?brass:coal)
        m.flat(0,2.618,.615,w+.028,1.341,snow,3)
        m.box(0,2.429,1.151,w*.73,.031,.082,0xffe6c6,-1)
        if(!['drum','phone','ibis','swim','rink'].includes(kind))m.label(0,2.825,.482,w*.879,.487,name,'#f8f6df',kind==='ibis'?'#bc2225':hotel?'#264933':kind==='uni'?'#104271':'#303e4b',0,hotel||kind==='uni'?'glass':'shop')
      },false,a,g+delta)
    }
    for(let q=0;q<count;q++){
     const U=(q+.5)*W-L*.5,xy=at(U),base=grade(U)
     ctx.job(...xy,m=>{
      const B=(...v)=>m.box(...v),C=W*.5
      const bays=max(1,Math.round(W/(kind==='phone'?3.65:kind==='uni'?2.11:2.76))),w=W/bays
      const X=i=>(i+.5)*w-C
      const rand=rng(osm+q+Math.round(a*230))
      if(hotel){
        // Brick warehouse gables interlock with the triangulated glass atria.
        const pieces=max(1,Math.round(W/5.01)),width=W/pieces
        for(let i=0;i<pieces;i++){
         const x=-C+(i+.5)*width,R=width*.5
         const glass=(i+q*(pieces-1))%3===1&&width>3.18

         if(glass){
          pane(m,x,2.695,.146,width,h-2.376,0x658495,27,width/4,n*.72)
          for(let j=1;j<n;j++){
           const Y=j*H
           m.beam([x+(j%2?1:-1)*R,Y,.197],[x-(j%2?1:-1)*R,Y+H,.197],.114,oil)
           B(x,Y,.161,width,.078,.115,0x27323a)
          }
          for(let k=-1;k<=1;k++)B(x+R*k,h*.5+1.4,.221,.15,h-2.34,.213,oil)
         }else{
          for(let j=1;j<n;j++)for(const s of [-1,1]){
           const bx=x+s*width*.215
           const Y=j*H+.46
           B(bx,Y+.821,.073,width*.324,1.866,.163,coal)
           pane(m,bx,Y,.161,width*.276,1.68,0x99a6af,rand()<.028?12:16)
           B(bx,Y-.114,.146,width*.332,.137,.283,0x443738)
          }
          m.tri([x-R,h,.03],[x+R,h,.03],[x,h+R*.749,.03],0x773b2e,7)
          for(let s of [-1,1]){
            const a=[x+R*s,h,.251],b=[x,h+R*.789,.25]
            m.beam(a,b,.161,coal)
            m.quad(a,b,[b[0],b[1],-3],[a[0],a[1],-3],coal,23)
          }
          if(width>3)pane(m,x,h+.048,.116,.84,.826,0x8795a2,16)
         }
        }
        bars(m,0,base+.231,.094,W-.069,2.283,bays,0x526576,17)
      }else if(osm===133035104){
        // The clinic occupies the street floor. Above the blue canopy
        // four peaks per long section carry the mirrored curtain wall.
        const navy=0x203958,red=0xb14331,green=0x227555
        const units=long||L>16?4:2,width=W/units,top=7.691
        const plinth=base+.318,storey=2.866
        pane(m,0,base-.077,.063,W,.409,0x73706a,11,W/5,.117)
        pane(m,0,plinth,.072,W,storey-.342,0x9ca9aa,27,W/2,1)
        for(let i=0;i<units*2;i++){
          const x=(i+.5)*width/2-C
          const entry=front&&q===0&&i===0
          if(entry){
            pane(m,x,base+.029,.102,1.453,2.362,0x51483e)
            pane(m,x,base+.172,.116,1.235,2.041,0xc0c8ce,17)
            B(x+.439,base+1.12,.172,.037,.422,.044,0xccccce)
          }else{
            pane(m,x,plinth,.103,width/2-.117,.349,green)
            for(let s of [-1,1])pane(m,x+s*width*.15,plinth+.698,.116,.21,.094,0xd1d8ce)
            pane(m,x,base+2.297,.113,width/2-.153,.299,0xe6e1d3)
          }
          pane(m,x-width/4,plinth,.118,.074,2.537,red)
          pane(m,x,base+2.585,.12,width/2,.063,red)
        }
        const deck=base+2.886
        B(0,deck,.329,W+.063,.224,.792,navy)
        for(let j=0;j<units;j++){
          const x=(j+.5)*width-C
          const roof=top+(j%2?.87:1.381)
          const u=x-width*.5,v=x+width*.5
          pane(m,x,deck+.098,.141,width,top-deck-.098,0x5c8cae,27,1,2)
          m.tri([u,top,.143],[v,top,.143],[x,roof,.143],0x526986,27)
          for(let k=0;k<4;k++){
            const t=k/4,y=top+(roof-top)*(1-abs(2*t-1))
            pane(m,u+width*t,deck+.084,.161,.064,y-deck-.08,navy)
          }
          for(let y=deck+.985;y<top;y+=.946)pane(m,x,y,.177,width,.061,navy)
          for(let s of [-1,1])m.beam([x+s*width*.5,top,.171],[x,roof,.171],.126,navy)
          if(front&&j%2===0)m.cone(u,base,.512,.136,.136,2.835,0x2d5278,8)
        }
      }else if(kind==='garage'||kind==='park'){
        const floors=n-(kind==='garage'?2:0)
        for(let j=0;j<floors;j++){
         const y=j*H
         pane(m,0,y+.336,.072,W,H-.754,0x161b23)
         B(0,y+.338,.118,W,.521,.26,0xc8cacb,11)
         B(0,y+.97,.15,W,.066,.094,0x626568)
         B(0,y+.054,.162,W,.081,.235,snow,3)
         for(let k=0;k<bays;k++){
           const x=X(k)
           if((k+j)%4===0)B(x,y+H-.693,.117,w*.411,.033,.071,0xffdaa4,-1)
           B(x+w*.5,y+H/2,.116,.296,H,.259,mortar,11)
         }
        }
        if(kind==='garage'){
          bars(m,0,h-H*2-.263,.088,W,2*H-.033,bays*2,0x548496)
          B(0,h-.23,.174,W,.58,.366,0x2d5895)
          B(0,h-H-.061,.141,W,.152,.19,blue)
          B(0,h-2*H-.339,.145,W,.481,.42,0x4092ba)
        }
        // Open decks have low rails. Keep the return next to the blue
        // curtain wall closed around the vertical service shaft.
        if(kind==='garage'&&front&&q===count-1){
          const X=W*.31,d=W*.296
          B(X,h*.5,.197,d,h,.383,0xb6b5b3,11)
          for(let j=0;j<floors;j++)bars(m,X,j*H+1.514,.414,d*.681,.683,4,0x588090)
          B(X,h-.264,.379,d,.468,.152,blue)
        }
        if(front&&q===0)m.address(.27,0,2.61,.376,1.1,1.11,name,'#fff9ee','#2a5587',0,'enamel')
      }else if(kind==='copper'){
        const strip=Math.ceil(W/.533),w=W/strip
        const hue=[0x286a71,0x3f828d,0x4fa9aa,0x80afa6,0x467c85,0x21707c,0x49878f,0x295666]
        for(let k=0;k<strip;k++){
          const x=(k+.5)*w-C
          let y=2.65
          const end=long&&k>strip*.19?min(h,5.379):h
          while(y<end-.001){
           const dh=min(end-y,1.196+rand()*2.918)
           B(x,y+dh/2,.13,w-.024,dh-.02,.173,hue[floor(rand()*8)],11)
           y+=dh
          }
          if(end===h)B(x-w*.5,(h+2.64)/2,.195,.026,h-2.64,.103,0x203c43)
        }
        if(long&&n>2){
         // Three ribbons on the tall wing, with a projecting roof edge.
         B(W*.087,h-.113,.39,W*.844,.173,.914,0x465b63,10)
         for(let j=2;j<n;j++){
           const y=j*H-.294
           B(W*.087,y-.082,.289,W*.817,.144,.233,0xeee9e1,11)
         }
         m.flat(W*.087,h-.018,.39,W*.848,.934,snow,3)
         B(-W*.315,(h+5.4)/2,.247,.194,h-5.4,.155,0x9f4d36,7)
        }
        if(long&&n>2)for(let j=2;j<n;j++){
         bars(m,W*.087,j*H-.294,.156,W*.809,2.244,bays*2,0x5c8290)
         B(W*.087,(j+1)*H-.415,.166,W*.812,.912,.282,0xe2e1d8,11)
        }
        bars(m,0,base+.115,.062,W-.103,2.389,bays*2,0x7d604e,17)
        if(front&&n>2)entrance(m,0,base,.167,wood)
      }else if(sports){
        const swim=kind==='swim'
        if(swim&&front){
          // The tiled pool entrance has a projecting stair tower with a
          // dark sign panel. The ice rink and pool have separate envelopes.
          pane(m,0,-.17,.029,W,4.047,0x775142,7,W/2,1.43)
          pane(m,0,3.892,.031,W,2.786,0xb7a58d,6,W/3,1)
          pane(m,0,6.682,.033,W,h-6.675,0xe9e5d8,11,W/3,1.4)
          for(let j=0;j<bays;j++){
           const x=X(j)
           if(abs(U+x-actualDoor)>3.328)bars(m,x,1.147,.06,w*.48,1.818,2,0x746659,17)
           bars(m,x,4.035,.069,w*.552,1.93,2,0x505c63,17)
           bars(m,x,7.058,.064,w*.81,2.006,3,0x72828c,27)
           B(x,9.221,.199,w*.868,.132,.408,coal)
           B(x-w/2,h*.492,.103,.313,h*.985,.313,chalk,11)
          }
          if(!q){
           const u=W*.378
           B(u,5.816,.249,3.984,12.254,.79,chalk,11)
           B(u,5.311,.663,3.298,10.479,.077,0x2d3948)
           B(u,11.979,.361,4.291,.164,1.199,coal)
           m.flat(u,12.074,.36,4.322,1.246,snow,3)
           m.label(u,8.118,.718,3.015,.335,'ПЛАВАТЕЛЬНЫЙ','#fbfbef','#2d3948',0,'glass')
           m.label(u,7.608,.719,2.967,.59,'БАССЕЙН','#fbfbef','#2d3948',0,'glass')
           m.label(u,6.351,.719,2.111,.438,'ЮНОСТЬ','#fbfbef','#2d3948',0,'glass')
           for(let k=-1;k<=1;k++){
            const pt=j=>[u+k*.545+.102*sin(j*PI/4),8.596+j*.125,.727]
            for(let j=0;j<9;j++)m.beam(pt(j),pt(j+1),.093,chalk)
           }
           const arc=i=>[u+1.24*cos(i*PI/12),9.16+.799*sin(i*PI/12),.735]
           for(let j=0;j<24;j++)m.beam(arc(j),arc(j+1),.074,chalk)
          }
          return
        }
        const high=swim?2.36:3.39
        const broad=abs(sin(a))>.81
        B(0,high-.32,.097,W,.428,.35,0x8c949d,21)
        B(0,.381,.13,W,.53,.285,0x6a747a,21)
        if(front||broad)bars(m,0,.601,.053,W-.117,high-1.11,bays*2,0x9ca9ad,17)
        if(broad){
         const low=swim?high+.058:high+3.072
         bars(m,0,low,.075,W-.094,h-low-1.27,bays*2,swim?0x637b86:0x899aa1,27)
         if(!swim){
          B(0,high+1.53,.145,W,3.072,.081,0xddd8c9,21)
          for(let k=0;k<bays;k++)bars(m,X(k),high+.98,.165,w*.769,1.227,2,0x899aa1,16)
         }
        }
        for(let k=0;k<bays;k++){
          const X1=X(k)
          B(X1-w*.5,h/2,.148,.247,h,.488,0xdbdad1,11)
          if(!broad&&k%2===0)bars(m,X1,high+.59,.047,w*.721,1.53,3,0x8899a1,16)
          if(broad){
           for(let j=0;j<3;j++)B(X1,high+(h-high-1.11)*j/3,.16,w,.093,.194,0x899899)
           B(X1,h*.5+high*.5,.162,.09,h-high,.139,0xadb3ae)
          }
        }
        B(0,h-.7,.164,W,1.28,.431,0xb7b9b6,11)
        if(front&&!swim){
          // Two mosaic panels flank the doors. Keep them on the wall
          // behind the piers and use the colours of the original tilework.
          const span=W*.536,x=(q?1:-1)*W*.118
          B(x,4.119,.431,span,7.959,.152,0xd1c4ad,21)
          for(let s of [-1,1]){
           const pt=(i,r)=>[x+s*(.276+r*cos(i*PI/20)),5.871-r*sin(i*PI/20),.522]
           for(let j=0;j<10;j++)m.quad(pt(j,span*.418),pt(j+1,span*.418),pt(j+1,span*.334),pt(j,span*.334),j%3?0x9b4835:0xb46743,7)
           for(let j=0;j<4;j++)B(x+s*(1.215+j*.429),6.173+j*.196,.535,.224,1.493-j*.241,.038,0x86503b)
          }
          disc(m,x,6.489,.538,.631,0x985637)
          B(x,4.634,.529,.516,2.234,.063,0x9a533a)
          for(let s of [-1,1]){
           m.beam([x,5.328,.548],[x+s*1.537,6.019,.548],.312,0x975538)
           m.beam([x,3.675,.548],[x+s*.712,2.518,.548],.295,0x744030)
          }
          for(let j=0;j<19;j++)pane(m,x,.388+j*.398,.733,span,.03,0xb3a38e)
        }
        if(front&&q===0)m.label(.52,h-.715,.4,6.32,.93,name,'#dbe8f9','#255483',0,'shop')
      }else if(kind==='uni'){
        for(let j=0;j<n;j++)for(let k=0;k<bays;k++){
          const x=X(k),head=j*H+2.906
          if(!j&&(campus||front&&abs(U+x)<2))continue
          const y=j?j*H+.77:max(.77,sillGrade(m,x,.07,w*.654,g)+.202)
          pane(m,x,y,.07,w*.654,head-y,0xe7eeed,29+floor(rand()*4))
          for(const s of [-1,1])pane(m,x+s*w*.114,y,.126,.055,head-y,chalk)
          if(!j)for(let k=-2;k<=2;k++)pane(m,x+k*w*.103,y,.131,.026,head-y-.533,coal)
          B(x,head-.505,.114,w*.686,.062,.105,chalk)
          B(x,y-.108,.108,w*.632,.121,.262,linen)
        }
        B(0,.39,.075,W,.742,.198,0x777375,21)
        B(0,h-.28,.133,W,.455,.481,chalk)
        for(const s of [-1,1])if(front){
         B(s*2.489,h*.48,.176,.62,h*.96,.49,chalk,21)
         m.cone(s*2.489,.054,.4,.32,.32,h-.183,chalk,18,21)
         m.cone(s*2.489,h-.311,.4,.411,.454,.256,mortar,18)
        }
      }else{
        const drum=kind==='drum',ibis=kind==='ibis',ribs=kind==='ribs',phone=kind==='phone'
        if(front&&drum)return departmentStore(m,W,h,base)
        for(let j=1;j<n;j++){
          const Y=j*H
          if(drum){
           bars(m,.02,Y+.465,.071,W-.193,H-.787,bays*2,0x537387)
           B(0,Y+.092,.168,W,.913,.362,0xe8e8e7,11)
           B(0,Y+.516,.31,W,.084,.154,snow,3)
           for(let i=0;i<bays;i++)if(i===0||i===bays-1)B(X(i),Y+H*.54,.258,w*.982,H-.83,.143,c,11)
          }else if(ibis){
           // The top storey is a continuous strip under the projecting cornice.
           const top=j===n-1
           bars(m,0,Y+(top?.37:.855),.074,W-.045,top?1.877:1.168,bays*4,0x607d8b,17)
           if(!top)for(let i=0;i<bays;i++){
            if((i+q*bays+j)%4!==1)continue
            B(X(i),Y+1.439,.135,w*.355,1.321,.12,0xe5dccb,11)
           }
           if(top)for(let i=0;i<bays;i++)B(X(i)-w*.5,Y+1.302,.186,.115,1.94,.298,coal)
          }else for(let i=0;i<bays;i++){
            const x=X(i)
            const width=w*(ribs?.89:.871)
            bars(m,x,Y+(phone?1.211:.843),.068,width,ribs?1.87:phone?.797:1.148,phone?5:ribs?4:2,0x6d8592,27)
            B(x+w/2,Y+H/2,.137,ribs?.159:.319,H,.429,ribs?linen:c,11)
            if(ribs)for(let r=-1;r<=1;r++)B(x+r*w*.25,Y+H/2,.141,.096,H,.257,linen,11)
            if(phone){
             B(x,Y+.083,.067,w,.024,.141,0x666d70)
             for(let r=1;r<4;r++)pane(m,x-w*.5+w*r/4,Y+.113,.045,.02,1.033,0x758186)
             pane(m,x,Y+1.674,.133,width,.032,coal)
            }
          }
        }
        for(let i=0;i<bays;i++){
          const sill=max(base+.278,sillGrade(m,X(i),.166,w-.075,g)+.146)
          bars(m,X(i),sill,.117,w-.075,base+2.622-sill,2,ibis?0x868787:0xa0a5ac,17)
        }
        B(0,h-.314,.121,W,.659,.32,drum?coal:ibis?0x988369:c,11)
        B(0,2.925,.162,W,ibis?.55:.419,.384,drum?coal:0x979594,11)
        if(ibis){
          B(0,h-.172,.311,W,.231,.772,coal)
          m.flat(0,h-.047,.318,W,.782,snow,3)
          for(let i=0;i<bays;i++)B(X(i)-w*.5,base+1.438,.212,.274,2.834,.369,coal)
        }
        if(front&&ibis&&q===count-1){
          for(let x of [-.938,.938])B(W*.204+x,h+.15,.085,.083,1.154,.152,coal)
          B(W*.204,h+.311,.236,2.508,1.32,.144,0xb72929)
          m.label(W*.204,h+.312,.313,2.395,1.154,'ibis','#f6f6ef','#ca2631',0,'shop')
        }
        if(front&&phone&&q===count-1){
          for(let s of [-1,1])B(s*2.88,h+.43,.06,.073,.921,.09,coal)
          B(0,h+.871,.069,6.291,.067,.091,coal)
          m.label(0,h+.564,.134,6.1,.865,name,'#273b52','#d1d1cb',0,'glass')
        }
      }
     },false,a,g)
    }
    if(kind==='drum'&&front)ctx.lineWall(...at(-L*.5+.246,.847),...at(-L*.5+2.275,.847),.731,h)
    if(kind==='ibis'&&front)for(let i=-5;i<=5;i++){
      if(abs(i)<2)continue
      const position=at(i*1.74,2.19+.23*sin(i*4))
      ctx.wall(position[0],position[1],.41,.41,2.37)
      ctx.job(...position,m=>{
       m.juniper(0,-.076,0,.456,3.226,138+i*37)
       m.shadow(0,.046,0,1.993,1.36)
      })
    }
   })
 }
 // 25–29 Epronovskaya. A continuous row of recessed loggias. The old
 // geometry put gables and dark slab balconies over the stairwell windows.
 function epron(ctx,osm,p,t){
  const n=10,H=2.61,h=n*H+.41
  shell(ctx,p,t,h,0xd7d4be,11,(x,z,a,L,g,at,grade)=>{
    if(L<11){
      ctx.job(x,z,m=>{
       for(let j=0;j<n;j++){
         pane(m,0,j*H,.055,L-.15,H-.066,j<6?0xa9aba8:0xe9dec2,11,L/3,1)
         if(j>2)pane(m,0,j*H+.77,.085,1.34,1.14,0xb7bdbe,29)
       }
      },false,a,g);return
    }
    const stairs=sin(a)>0
    for(let i=0;i<3;i++){
     // Nodes 1597534076, 1597534078 and 1597534081 on the court wall.
     const w=L/3,x=(i-1)*w,X=[-11.42,.41,12.09][i]-x,ground=grade(x+X)
     ctx.job(...at(x),m=>{
      const B=(...v)=>m.box(...v),k=w/6,random=rng(3258+i)
      for(let j=0;j<n;j++){
        const Y=j*H,tone=j===9?0xf5ebd2:j>5?0xefe1b6:j===3?0xc2c3be:0x9b9e9d
        pane(m,0,Y,.034,w-.024,H-.026,tone,11,w/4,.7)
        B(0,Y,.079,w,.058,.099,0x67696b)
        for(let l=0;l<(stairs?5:6);l++){
          const stair=stairs&&l===2
          const x=stair?X:stairs?k*[-2.47,-1.34,0,1.33,2.47][l]:k*(l-2.5)
          const bay=stairs?(l===0||l===4):(l===1||l===4)
          if(!j&&stair)continue
          if(!bay){
           pane(m,x,Y+.545,.084,k*.728,stair?.965:1.524,0xeff5f5,random()<.044?12:29+floor(random()*4))
           if(stair)B(x,Y+.425,.164,k*.793,.112,.341,0xd7d6d3)
          }else{
           // Enclosed in different years. Mixed aluminium frames and vinyl
           // sashes sit above either painted concrete or solid white panels.
           const frame=random()<.71?0xe0ded4:0x565b60
           B(x,Y+H/2,.241,k-.049,H-.092,.453,0x283435,10)
           B(x,Y+.387,.491,k-.073,.714,.107,random()<.16?0xf2eee6:tint(tone,.92),11)
           pane(m,x,Y+.793,.487,k-.092,H-.971,0x9ca5a9,random()<.05?12:16)
           B(x,Y+H/2,.528,.054,H-.256,.072,frame)
           B(x,Y+H*.758,.531,k-.099,.055,.076,frame)
           B(x,Y+H-.094,.313,k,.158,.58,0xdfdfdb)
           for(let s of [-1,1])B(x+s*(k*.5-.071),Y+H/2,.37,.09,H,.474,frame)
          }
        }
      }
      if(stairs){
       B(X,ground+1.18,.107,1.986,2.382,.201,0x656363)
       entrance(m,X,ground,.214,0x382e29)
       courtNumber(m,X+1.31,ground+1.74,.105,String(25+i*2))
       B(X,ground+2.49,.582,2.52,.205,1.344,mortar,21)
       B(X,ground+2.606,.582,2.548,.042,1.361,snow,3)
       for(let s of [-1,1])m.beam([X+s*1.104,ground+1.993,.042],[X+s*1.104,ground+2.401,1.017],.054,coal)
       B(X-1.09,ground+1.351,.121,.163,.329,.123,coal)
       for(let q=0;q<4;q++)pane(m,X-1.09,ground+1.241+q*.045,.189,.088,.016,mortar)
      }
     },false,a,g)
     if(stairs)ctx.spot(...at(x+X,.612),'locked',null,a)
    }
  })
 }
 // 88528075 is the outside of a relation. Preserve its courtyard and
 // the covered footway 956387363 through the western classroom wing.
 function gymnasium(ctx){
   const a=.05015,g=relief.grade(-88,161),t=-13.831,b=20.073,R=22.176
   const at=(u,v)=>[-97.94+cos(a)*u+sin(a)*v,161.65-sin(a)*u+cos(a)*v]
   const wall=(u,v,w,d,h=9.6)=>ctx.lineWall(...at(u,v),...at(w,d),.092,h)
   const job=(u,v,k,f)=>ctx.job(...at(u,v),f,false,a+k,g)
   const iron=0x343b40,sill=0xf5ebd6,plaster=0xede4c9,apricot=0xe6a062,port=0xb44f31
   const gate=1.98,lo=5.56,hi=15.84,front=-7.02,end=7.02,H=9.75
   for(const [x,z,u,v] of [[0,t,R,t],[0,b,R,b],[R,t,R,b],[lo,front,hi,front],
    [lo,end,hi,end],[hi,end,hi,front],[0,t,0,-gate],[0,b,0,gate],[lo,front,lo,-gate],
    [lo,end,lo,gate],[0,-gate,lo,-gate],[0,gate,lo,gate]])wall(x,z,u,v)
   job(0,0,0,m=>{
    // Snow above the passage is continuous with the upper storeys.
    for(const [x,z,w,d] of [[lo/2,0,lo,14.04],[hi/2+R/2,0,R-hi,14.04],
      [R/2,(t+front)/2,R,front-t],[R/2,(b+end)/2,R,b-end]]){
      m.box(x,H+.08,z,w,.16,d,0xcacccd,3)
    }
    for(let i=0;i<5;i++){
      const z=4*i-9.2
      m.box(18.9,H+.63,z,1.52,1.08,.72,0x80675a,7)
      m.box(18.9,H+1.23,z,1.71,.16,.88,0x42494e)
    }
    for(const s of [-1,1]){
     m.box(lo/2,1.385,s*(gate+.02),lo,3.54,.06,0xceb190,6)
     m.box(lo/2,.547,s*gate,lo,1.17,.071,0x9a5c43,21)
     m.box(lo/2,2.77,s*(gate-.06),lo,.082,.08,iron,10)
    }
    m.box(lo/2,3.132,0,lo,.194,gate*2,0x858179,6)
    for(const x of [1.32,4.24]){
     m.box(x,2.986,0,.298,.137,1.42,iron)
     m.box(x,2.904,0,.23,.034,1.26,0xffd791,-1)
    }
    m.flat(6.76,.066,0,18.42,3.84,0x9c9792,2,2.44)
    m.flat(12.83,.07,0,5.83,5.44,0xafa59b,2)
    for(const z of [-4.7,4.7]){
     m.box(10.3,.163,z,7.23,.22,2.26,0x696b69,21)
     m.box(10.3,.318,z,7.32,.08,2.31,snow,3)
     for(const x of [8.14,9.52,11.02,12.37]){
      m.boxwood(x,.288,z,.487,1.013,floor(x*45+z*13))
     }
    }
   })
   for(const z of [-4.7,4.7])ctx.wall(...at(10.3,z),7.26,2.25,.84)
   ctx.light(at(2.6,0)[0],2.7,at(2.6,0)[1],5.6,0xffd491)
   function face(u,v,r,L,kind){
    const tunnel=kind==='arch',entry=kind==='front'||kind==='court'
    const num=max(3,Math.round(L/2.39)),step=L/num
    job(u,v,r,m=>{
     const B=(...v)=>m.box(...v),random=rng(floor((r+12)*87+u))
     if(tunnel){
      for(const s of [-1,1])pane(m,s*(L/4+gate/2),-.42,0,L/2-gate,3.61,apricot,6,L/8,1)
     }else pane(m,0,-.43,0,L,3.58,apricot,6,L/5,1.2)
     pane(m,0,3.13,0,L,H-3.13,plaster,6,L/4,2)
     const W=tunnel?L/2-gate:L
     for(const s of (tunnel?[-1,1]:[0])){
      const x=s*(gate+W/2)
      B(x,.173,.027,W,.691,.101,0x765049,21)
      B(x,.523,.065,W,.097,.129,0xe2c4a0,11)
     }
     B(0,H-.046,.066,L+.201,.196,.53,iron)
     B(0,H+.05,.139,L+.211,.069,.51,snow,3)
     for(let i=0;i<num;i++){
      const X=step*(i+.5)-L/2
      const stair=entry&&abs(X)<2.241
      if( (i>1&&i<num-1) || stair) pane(m,X,3.18,.012,step,3.14,i%7?apricot:port,6)
      if(stair)pane(m,X,.36,.031,step,5.9,port,6,1,1.42)
      for(let j=0;j<3;j++){
       if(!j&&((entry&&abs(X)<step*1.42)||(tunnel&&abs(X)<gate+1.13)))continue
       const y=j*3.13+1.11,w=stair?step*.45:step*.763,h=stair?1.83:1.662
       pane(m,X,y,.068,w,h,random()<.054?0xffdda9:0xa8b5b4,random()<.079?12:30)
       for(let s of [-1,1])B(X+s*w/2,y+h/2,.096,.073,h+.087,.124,sill)
       B(X,y-.034,.143,w+.16,.084,.331,sill)
       B(X,y+h+.021,.106,w+.12,.078,.115,sill)
       B(X,y+h*.68,.117,w,.058,.081,sill)
      }
     }
     for(const s of [-1,1]){
       B(s*(L/2-.157),H*.5,.13,.115,H,.106,iron,10)
       if(tunnel)B(s*(gate+.064),1.52,.11,.14,3.1,.19,plaster)
     }
     if(entry){
      for(let s of [-1,1])foundationShrubs(m,s*L*.366,0,.46,4,.725,1.16)
      entrance(m,0,.123,.119,iron)
      B(0,2.785,.55,3.46,.159,1.27,0xd78c45,10)
      B(0,2.681,.59,3.261,.068,1.192,wood)
      m.tread(0,.086,.546,3.51,.167,1.502,0x99827b,21)
      for(const s of [-1,1]){
       B(s*1.521,1.383,1.084,.07,2.66,.08,iron)
       m.guard(s*1.521,1.084,.07,.08,2.71)
      }
      const mid=kind==='front'?4.63:0
      B(mid,3.29,.125,5.917,.816,.172,0xa54a37,6)
      m.label(mid,3.292,.218,5.64,.654,'ГИМНАЗИЯ № 22','#f7eee3','#a54a37',0,'office')
      if(kind==='front'){
       m.address(.022,-2.034,1.774,.077,.67,.48,'23','#eeeeea','#384c61',0,'enamel')
       for(let s of [-1,1]){
        const x=s*2.087
        m.beam([x,6.07,.152],[x,8.739,.614],.046,iron)
        for(let j=0;j<3;j++){
         const pt=(u,v)=>[x+s*u,8.706-v-.189*u,.61-.168*v+.107*sin(u*7)]
         for(let k=0;k<4;k++){
          let l=k*.225,r=l+.225,y=j*.224
          m.quad(pt(l,y),pt(r,y),pt(r,y+.224),pt(l,y+.224),[sill,0x41528a,0xb4413e][j])
         }
        }
       }
      }
      else{
       B(-1.91,1.493,.158,.817,1.097,.125,wood)
       pane(m,-1.91,1.011,.231,.66,.97,0xf5debd,atlas.paper?.('register')??13)
       B(-1.92,2.15,.269,.932,.094,.355,iron)
       B(-1.92,2.057,.278,.743,.043,.144,0xffecb5,-1)
      }
     }
    })
   }
   face(0,0,-PI/2,-2*t,'arch')
   // The arch is off centre. Continue the south end of the west wall.
   face(0,(b-t)/2,-PI/2,b+t,'end')
   face(R,(b+t)/2,PI/2,b-t,'front')
   face(R/2,t,PI,R);face(R/2,b,0,R)
   face(lo,0,PI/2,14.04,'arch')
   face(hi,0,-PI/2,14.04,'court')
   face((hi+lo)/2,front,0,hi-lo);face((hi+lo)/2,end,PI,hi-lo)
   ctx.spot(...at(R+.61,(b+t)/2),'locked','gym',a+PI/2)
   ctx.spot(...at(hi-.457,-1.91),'notice','register',a-PI/2)
   ctx.spot(...at(hi-.457,0),'locked','gym',a-PI/2)
   const [x,z]=at(hi-.64,-1.91)
   ctx.light(x,2.1,z,4.52,0xffcf8a)
   // All panels use their own local origin. The old pickets were shifted
   // along Z a second time, leaving only two rails by the main door.
   function fence(x,z,u,v,sport=false){
    const L=hypot(u-x,v-z),k=Math.atan2(z-v,u-x),h=sport?3.29:1.55
    const steel=sport?0x388879:iron,W=sport?.093:.112
    wall(x,z,u,v,h)
    job(x,z,k,m=>{
     const N=Math.ceil(L/2.42)
     for(let j=0;j<=N;j++){
      const X=L*j/N
      m.box(X,h/2,0,W,h,W,steel)
      m.box(X,h+.016,0,W+.033,.055,W+.033,snow)
      m.box(X,.117,0,.196,.234,.196,0x625e55,21)
     }
     if(sport){
      for(let y of [.156,1.66,3.184])m.box(L/2,y,0,L,.046,.048,steel)
      // Thin crossed wire, clipped at both corner posts.
      for(let slope of [-1,1])for(let t=-h;t<L;t+=.244){
       const l=max(t,0),r=min(t+h,L),height=x=>slope>0?x-t:h-x+t
       if(l>=r)continue
       m.quad([l,height(l),0],[r,height(r),0],[r,height(r)+.014,0],[l,height(l)+.014,0],0x50736a)
      }
     }else{
      for(let y of [.19,1.29])m.box(L/2,y,0,L,.047,.048,iron)
      const n=Math.ceil(L/.181)
      for(let j=1;j<n;j++){
       const X=L*j/n
       pane(m,X,.098,0,.03,1.32,iron)
       m.quad([X,.098,-.015],[X,.098,.015],[X,1.418,.015],[X,1.418,-.015],iron)
       m.tri([X-.034,1.4,0],[X+.034,1.4,0],[X,1.526,0],iron)
      }
     }
    })
   }
   for(const [x,z,u,v] of [[-2.51,-17,-2.51,-3.18],[-2.51,3.15,-2.51,23],
    [26,-17,26,1],[26,5.22,26,23],[-2.51,-17,6,-17],[9,-17,26,-17],
    [-2.51,23,26,23]])fence(x,z,u,v)
   // East service court. The pipe and the bin apron face the workshops.
   job(26,9,PI/2,m=>{
    m.box(0,.69,0,4.83,1.386,.28,0x917560,7)
    m.box(0,1.392,0,4.92,.057,.342,snow,3)
    m.flat(0,.049,1.2,5.26,2.4,0xa9a292,21)
    for(let s of [-1,1]){
     const x=.94*s,c=s<0?0x838e96:0xb76f5a
     m.box(x,.61,.914,1.382,.827,.972,c,10)
     for(let d of [-1,1]){
      m.box(x+d*.71,.844,.9,.084,.085,.57,iron)
      for(let z of [.562,1.294])m.box(x+d*.518,.113,z,.111,.217,.13,oil)
     }
     for(let t=-2;t<=2;t++)m.box(x+t*.236,.593,1.402,.041,.684,.053,c,10)
     m.box(x,1.044,.914,1.448,.121,1.057,iron)
     if(s<0){
      m.box(x,1.152,.914,1.436,.136,.948,c,10)
      m.flat(x,1.224,.914,1.437,.951,snow,3)
     }else{
      for(let j=-1;j<2;j++)m.cone(x+j*.381,1.1,.884,.284,.064,.186-.08*j,oil,8)
      m.box(x,1.551,.375,1.429,.991,.054,c,10)
     }
     m.shadow(x,.057,.938,2.42,1.84)
    }
   })
   wall(27.02,6.85,27.02,11.16,1.18)
   ctx.lineWall(...at(26.38,-14.5),...at(26.38,.83),.211,.72)
   job(26.38,-14.5,0,m=>{
    m.beam([0,.676,0],[0,.676,15.33],.201,0x65777b,10)
    for(let j=0;j<6;j++){
     m.box(0,.283,j*3,.127,.582,.104,iron)
     m.box(0,.675,j*3,.248,.251,.068,iron)
    }
   })
   ctx.bench(...at(11,22.26),a+PI)
   for(let [x,z] of [[24,-11],[24,-3],[24,12],[24,18],[3,21.5],[18,21.5],[19,-15.31],[3,-15.36]])ctx.tree(...at(x,z),1.43)
   // Sports ground across Novy Val. One bay in the green fence opens
   // towards the pedestrian crossing, leading to the centre circle.
   const cx=-21.45,cz=-22.25,w=7.95,d=13.46
   for(let s of [-1,1]){
    fence(cx-w,cz+s*d,cx+w,cz+s*d,true)
    fence(cx+w,cz+s*d,cx+w,cz+s*1.38,true)
    ctx.bench(...at(cx+w+1.12,cz+s*4.29),a+PI/2)
    for(let dz of [-10,s>0?6.7:0,10])ctx.tree(...at(cx+s*(w+3.26),cz+dz),1.31)
   }
   fence(cx-w,cz-d,cx-w,cz+d,true)
   job(cx,cz,0,m=>{
    const chalk=0xd0c8b7
    m.flat(0,.042,0,2*w,2*d,0x867c77,1,3.86)
    m.flat(0,.051,0,13,.057,chalk)
    function arc(x,z,start,angle,r){
     const n=24,p=(i,R)=>[x+R*cos(start+i*angle/n),.052,z+R*sin(start+i*angle/n)]
     for(let i=0;i<n;i++)m.quad(p(i,r),p(i,r+.053),p(i+1,r+.053),p(i+1,r),chalk)
    }
    arc(0,0,0,2*PI,1.57)
    for(let s of [-1,1]){
     m.flat(s*6.51,.051,0,.073,23.18,chalk)
     m.flat(0,.051,s*11.59,13.07,.074,chalk)
     arc(0,s*11.59,0,-s*PI,4.79)
     for(let i of [-1,1])m.flat(i*1.623,.051,s*9.41,.054,4.39,chalk)
     m.flat(0,.051,s*7.24,3.29,.061,chalk)
     arc(0,s*7.24,0,-s*PI,1.62)
     m.flat(s*7.29,.052,0,.872,26.82,snow,3)
     m.flat(0,.052,s*12.69,14.61,.981,snow,3)
    }
   })
   for(const s of [-1,1]){
    const z=cz+s*12.763
    ctx.wall(...at(cx,z),.31,.31,3.31)
    job(cx,z,s>0?PI:0,m=>{
     m.box(0,1.618,0,.146,3.24,.146,0x28645e,10)
     m.beam([0,2.21,0],[0,3.065,1.115],.087,iron)
     m.box(0,3.05,.578,.108,.103,1.18,iron)
     m.box(0,3.086,1.124,1.723,1.067,.107,0xe3e0d1,6)
     for(let h of [2.767,3.161])pane(m,0,h,1.192,.567,.039,red)
     for(let x of [-.273,.273])pane(m,x,2.78,1.192,.04,.406,red)
     const ring=(j,y=0)=>[(.231+y*.173)*cos(j*PI/6),2.799+y,1.422+(.231+y*.173)*sin(j*PI/6)]
     for(let j=0;j<12;j++){
      m.beam(ring(j),ring(j+1),.027,red)
      if(j!==2&&j!==8)m.beam(ring(j),ring(j+2,-.323),.008,linen)
     }
     m.shadow(0,.058,0,.93,1.36)
    })
   }
 }
 // Two very different residential sections on the walk back from the yard.
 function quayHomes(ctx,osm,p,t){
  const orange=osm===135629145,N=orange?10:8,H=orange?2.54:2.705,h=N*H+.592
  shell(ctx,p,t,h,orange?0xe9e6d5:0x584b42,orange?11:7,(x,z,a,L,g,at,grade)=>{
    const publicSide=orange?cos(a)>0:sin(a)>.51||cos(a)<-.54
    const door=publicSide&&L>14, d=grade(0)
    ctx.job(x,z,m=>{
     const B=(...v)=>m.box(...v),r=rng(floor((L+z)*17+354.72))
     if(L<5){pane(m,0,.4,.041,L,h-.4,0x897460,7,L/3.5,h/4);return}
     if(orange){
      // Epronovskaya 33. Two open stair towers. The little slot lights
      // belong to intermediate landings, not to the apartments behind them.
      const salmon=0xda7c60, plaster=0xe6e5db, moss=0xc9c5a6
      const window=(x,y,w,h,z,small=false)=>{
       pane(m,x,y,z,w,h,0xf0f0e9)
       pane(m,x,y+.047,z+.012,w-.086,h-.091,r()<.032?0xeabc84:0x435768,small?10:29+floor(4*r()))
       if(!small){
         pane(m,x-w*.127,y+.047,z+.027,.04,h-.086,plaster)
         pane(m,x,y+h*.762,z+.029,w-.066,.041,plaster)
       }
       B(x,y-.025,z+.041,w+.068,.047,.145,mortar)
      }
      for(let j=0;j<N;j++){
        const Y=j*H+.419
        pane(m,0,Y,.047,L-.011,H-.021,j?j>7?0xcbd1ce:plaster:0xd9d3bb)
        if(L<11){
          window(-L*.287,Y+.542,1.05,1.398,.086)
          if(!j)for(const x of [-.21,1.5]){
            B(x,Y+1.98,.239,.81,.466,.37,plaster)
            for(let v=-2;v<=2;v++)pane(m,x,Y+1.96+v*.061,.432,.58,.02,0x665c53)
          }
          continue
        }
        const w=L/13
        pane(m,0,Y,.058,w*3.07,H-.026,moss)
        for(const u of [-2.49,-1.535,0,1.535,2.49])pane(m,u*w,Y,.064,.021,H,0xb7b9ac)
        if(!j)for(let k=1;k<6;k++)pane(m,0,Y+k*.408,.073,L,.022,0xf4eee0)
        // The large end panels are blind. A narrow return window sits just
        // inside each of them. Preserve the centred playable entrance.
        for(const side of [-1,1]){
          const x=side*3.36*w
          window(side*4.68*w,Y+.497,.966,1.511,.089)
          if(!door||j)window(side*.776*w,Y+.562,1.319,1.34,.089)
          const out=x+side*w*.851,inner=x-side*w*.88
          for(const [u,z] of [[out,.55],[inner,.383]]){
            B(u,Y+H/2,z*.5,w*.704,H,z,salmon,11)
            B(u,Y+H/2,z+.029,w*.705,H-.012,.062,salmon)
          }
          window(out,Y+.518,w*.436,1.424,.628)
          window(inner,Y+1.263,w*.422,.428,.463,true)
          const bw=w*1.066
          pane(m,x,Y,.069,bw,H,0x56352f,7)
          pane(m,x-side*.21,Y+.072,.079,.782,1.895,0x342f30,10)
          B(x,Y+.05,.576,bw+.031,.158,1.095,0xe5e5dd,11)
          B(x,Y+.918,1.063,bw,.054,.06,coal)
          for(let k=-6;k<=6;k++)pane(m,x+k*(bw-.058)/12,Y+.121,1.064,.026,.81,coal)
          for(const [u,z] of [[out-side*w*.35,.589],[inner+side*w*.35,.426]]){
            B(u,Y+.917,(1.09+z)/2,.046,.054,1.09-z,coal)
            for(let v=1;v<4;v++)B(u,Y+.525,z+v*(1.09-z)/4,.022,.78,.024,coal)
          }
          if(!publicSide&&r()<.32)pane(m,x,Y+.938,.947,bw,1.461,0x9ca6a3,31)
        }
      }
      if(L>11){
        // Raised stair heads and the shallow arch of the central parapet.
        const w=L/13
        for(const s of [-1,1]){
          const x=s*3.36*w
          B(x,h+.454,-.367,w*2.39,1.096,2.139,salmon,11)
          B(x,h+1.008,-.367,w*2.48,.138,2.214,mortar)
          B(x,h+1.109,-.367,w*2.49,.068,2.231,snow,3)
          for(const j of [-1,1])pane(m,x+j*w*.472,h+.248,.713,w*.493,.371,coal,16)
        }
        const curve=i=>[w*(i-5)*.381,h+.701-.027*(i-5)**2,.134]
        for(let i=0;i<10;i++){
          const a=curve(i),b=curve(i+1)
          m.quad([a[0],h-.17,.134],a,b,[b[0],h-.17,.134],plaster)
          m.beam(a,b,.116,mortar)
        }
      }
      if(L>11&&door){
        courtNumber(m,1.287,d+1.879,.132,'33')
        // External notice board and telephone entry panel, clear of the sill.
        B(-1.72,d+1.542,.143,.856,.792,.084,0x493f3b)
        for(let q=0;q<5;q++)pane(m,-1.991+q%3*.244,d+1.233+floor(q/3)*.338,.193,.206,.28,q===3?0xe7da9a:0xdfdbd0)
        B(1.084,d+1.285,.389,.15,.307,.054,coal)
        for(let k=0;k<12;k++)pane(m,1.046+k%3*.036,d+1.151+floor(k/3)*.038,.422,.023,.021,mortar)
        B(L*.457,d+1.349,.15,1.151,1.414,.102,0xe9ce32)
        m.label(L*.457,d+1.856,.213,1.05,.27,'РЕМОНТ','#262219','#e9ce32')
        for(let i=0;i<6;i++)pane(m,L*.457,d+.832+i*.139,.214,i%2?.684:.867,.038,coal)
      }
     }else{
      const bays=L>14?Math.round(L/5.23):1,step=L/bays
      const sand=0xe7d7b6,bronze=0x594135,slate=0x6a5a52
      for(let j=0;j<bays;j++){
        const u=(j+.5)*step-L*.5,glass=j%2===0&&L>12
        if(glass){
         const W=step*.868
         B(u,h/2,.286,W,h,.583,slate,7,3.48)
         for(let i=0;i<N;i++){
          const Y=i*H+.468
          if(!i&&door&&abs(u)<step*.61)continue
          pane(m,u,Y,.59,W-.16,H-.07,0x9ca7a9,16)
          pane(m,u,Y,.603,W-.13,.471,0x695951,10)
          for(let q=1;q<5;q++)B(u+(q/5-.5)*W,Y+H/2,.641,.051,H,.073,bronze)
          B(u,Y+H*.741,.654,W,.047,.061,bronze)
          B(u,Y,.63,W,.132,.107,bronze)
          if(i===0||i===4)B(u,Y-.04,.697,W+.52,.432,.221,sand,11)
         }
         for(let q of [-1,1])B(u+q*W/2,h/2,.59,.244,h,.364,sand,11)
         B(u,h-.05,.391,W+.52,.233,.936,sand,11)
        }else{
         const W=step*.57
         pane(m,u,0,.037,W,h,sand,11,W/2,h/4)
         for(const s of [-1,1])B(u+s*W*.505,h/2,.153,.107,h,.295,0x655049,7)
         for(let i=0;i<N;i++){
          if(!i&&door&&abs(u)<step*.61)continue
          const Y=i*H+1.01
          pane(m,u,Y,.078,W*.64,1.41,0xb9b0a1,r()<.052?12:29+floor(4*r()))
          B(u,Y-.031,.162,W*.67,.061,.291,0x49392f)
          for(let s of [-1,1])if(L>12)pane(m,u+s*step*.393,Y,.091,.66,1.42,0x95877d,32)
         }
        }
      }
     }
     if(door){
       const Z=orange?.24:.817
       B(0,d+1.267,Z-.077,2.38,2.625,.205,orange?0xd4aa83:0x4f4139,orange?11:7)
       entrance(m,0,d+.014,Z+.046,orange?0x6f311f:0x372b23)
       B(0,d+2.588,Z+.491,2.787,.203,1.341,orange?0x915444:0xeadaad,11)
       B(0,d+2.458,Z+.841,1.155,.054,.21,0xffdda3,-1)
       m.address(Z,.984,d+1.759,Z+.094,.368,.315,orange?'33':'3','#efeedc','#253950',0,'enamel')
       if(!orange)for(let s of [-1,1])B(s*1.268,d+1.251,Z+.933,.085,2.564,.085,wood)
     }
    },false,a,g)
    if(door)ctx.spot(...at(0,orange?.65:1.131),'locked',null,a)
  })
 }
 // Moskovsky 40. The low blue podium follows the survey, including the
 // notches at the garage. The office floors above it sweep round the corner.
 function baltic(ctx,p,t){
  const silver=0xc6cbcf,mint=0x69bcba,navy=0x27446f,strip=0x0d293e
  const base=5.81,rise=2.49,ledge=base+rise*9,top=base+rise*13
  const X=-378.245,Z=-151.62,R=12.99,A=2.298
  const cx=R*sin(A)+X,cz=R*cos(A)+Z
  const foot=ctx.lineWall
  let G
  shell({...ctx,lineWall:(x,z,u,v,r)=>foot(x,z,u,v,r,ledge)},p,t,base,strip,11,(x,z,a,L,y,at,grade)=>{
    G=y
    const bays=Math.ceil(L/1.26),step=L/bays
    ctx.job(x,z,m=>{
      for(let j=0;j<bays;j++){
        const w=(j+.5)*step-L*.5
        const sill=max(.28,grade(w-step/2)+.15,grade(w+step/2)+.15)
        pane(m,w,sill,.043,step-.041,2.8-sill,tint(0x48839b,1+.17*sin(x+j*3)),27)
        pane(m,w,2.98,.043,step-.041,2.52,tint(0x48839b,1+.17*sin(x+j*3)),27)
        pane(m,w-step*.5,.25,.053,.061,5.49,0x243849)
      }
      pane(m,0,2.86,.066,L,.288,0x1d3f56)
      if(L>7)for(let k=-1;k<=1;k++){
        const w=L*.28*k
        m.box(w,2.901,.116,.255,5.804,.241,0x7f9199,11)
      }
    },false,a,y)
  })
  // Each panel has its own normal. Reflections, snow caps, glass and
  // stainless reveals all meet at the same pair of endpoints.
  const pt=(a,r=R)=>[X+r*sin(a),Z+r*cos(a)]
  const face=(p,q,levels,i,blue=false,start=0)=>{
    const [x,z]=p,[u,v]=q,w=hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
    const n=Math.ceil(w/1.21),c=blue?0x487099:mint
    ctx.job((x+u)/2,(z+v)/2,m=>{
      for(let l=start;l<levels;l++){
        const y=base+l*rise
        pane(m,0,y,0,w+.006,1.08,blue?navy:silver,11,w*.53,.55)
        pane(m,0,y+1.079,0,w+.004,rise-1.071,strip)
        for(let j=0;j<n;j++)
          pane(m,((j+.5)/n-.5)*w,y+1.106,.02,w/n-.027,rise-1.14,tint(c,.86+.18*cos((i*3+j)*.87+l*.33)),27)
        pane(m,0,y+.975,.025,w,.041,blue?strip:0x9ca6b2)
        if(blue&&abs(i)<=2)for(let k=0;k<n;k++){
          const centre=((k+.5)/n-.5)*w
          pane(m,centre,y+1.106,.037,w/n-.039,.563,0x263e5c,27)
        }
      }
      if(i===-3||i===3||i===8||i===-8){
        const h=base+rise*levels
        m.box(0,(h+base)/2,.048,.317,h-base,.136,silver,11)
      }
      m.box(0,base+levels*rise+.118,0,w+.016,.24,.14,silver)
      m.flat(0,base+levels*rise+.241,0,w+.033,.204,snow)
      m.at()
      m.tri([X,base+rise*levels,Z],[x,base+rise*levels,z],[u,base+rise*levels,v],snow,3)
    },false,a,G)
  }
  const corner=i=>pt(A+PI*(i-.5)/38)
  for(let i=-9;i<=9;i++){
    const crown=abs(i)<=6
    face(corner(i),corner(i+1),crown?13:9,i,abs(i)<=2)
    if(crown){
     const x=corner(i),q=corner(i+1)
     ctx.job(...x,m=>{
       m.at()
       m.beam([x[0],top+.27,x[1]],[x[0],top+1.029,x[1]],.047,mortar)
       m.beam([x[0],top+1.029,x[1]],[q[0],top+1.029,q[1]],.065,mortar)
     },false,0,G)
    }
  }
  // Returns on the west and river side. The drum recedes above the ninth floor.
  const outline=[corner(10),[-388.83,-165.27],[-390.34,-139.7],[-366.3,-138.51],corner(-9)]
  for(let i=1;i<outline.length;i++)face(outline[i-1],outline[i],9,i+16,i===3)
  const upper=[corner(7),[X-6,Z-6],[X-7,Z+6],[X+6,Z+7],corner(-6)]
  for(let i=1;i<upper.length;i++)face(upper[i-1],upper[i],13,i+23,true,9)
  const doorstep=relief.grade(cx,cz)-G
  ctx.job(cx,cz,m=>{
    // The white U floats out from the dark spandrels, parallel to the street.
    m.box(0,top-5*rise,.033,2.544,.551,.179,silver,11)
    for(const s of [-1,1])m.box(s*1.013,top-2.5*rise,.042,.516,5*rise+.515,.199,silver,11)
    m.box(0,top+.182,.06,2.56,.429,.25,silver,11)
    const floor=doorstep
    m.box(0,2.67+floor,.416,7.56,5.3,.306,strip,11)
    const sill=max(floor+.158,sillGrade(m,0,.61,5.89,G)+.133)
    bars(m,0,sill,.561,5.89,floor+4.569-sill,7,0x6e9299)
    for(let s of [-1,1]){
     entrance(m,s*.932,floor,.71,0x4c555b)
     const x=s*2.915
     m.cone(x,floor,.67,.734,.734,4.518-floor,silver,18)
     for(let j=0;j<7;j++)m.cone(x,floor+.581*j,.67,.742,.742,.024,mortar,18)
     m.box(s*3.911,2.336+floor*.5,.604,.438,4.662-floor,1.222,mortar,11)
     m.box(s*3.946,2.161+floor*.5,1.232,.105,4.291-floor,.045,coal)
    }
    m.box(0,5.631,.598,8.214,2.336,1.415,0xb8b4b1,11)
    for(let i=-4;i<=4;i++)pane(m,i*.909,4.474,1.324,.018,2.3,0x807d7d)
    for(let y of [4.997,5.63,6.26])pane(m,0,y,1.333,8.202,.021,0x807d7d)
    m.label(0,5.945,1.361,4.908,.699,'БАЛТИЙСКИЙ','#f9f8ed','#746e66',0,'office')
    m.label(0,5.176,1.361,4.196,.571,'БИЗНЕС-ЦЕНТР','#eeede1','#817b73',0,'office')
    m.box(0,4.449,1.111,3.719,.071,.202,0xffe6bd,-1)
    m.box(0,2.489,.687,4.261,.489,.233,0x969da4,11)
    for(const s of [-1,1]){
      const x=s*3.926
      m.cone(x,floor,1.272,.096,.096,4.451-floor,0xb7bdc1,8)
      for(let j=0;j<5;j++)pane(m,x,floor+.361+j*.802,1.375,.211,.024,0x686b72)
      for(let j=0;j<2;j++)pane(m,s*1.801,floor+.286+j*.81,.604,.09,.75,0x304657)
    }
    m.flat(0,6.813,.605,8.307,1.426,snow,3)
    // The lines of bright flagpoles flank the curved entrance on both sides.
    for(let s of [-1,1])for(let j=0;j<3;j++){
      const x=s*(4.813+j*.658),z=-.184-j*.346
      m.cone(x,floor,z,.047,.034,5.832,silver,8)
      m.cone(x,floor,z,.108,.085,.359,mortar,8)
    }
    m.box(0,floor+.04,1.109,5.387,.1,.689,0x8e8881,21)
  },false,A,G)
  ctx.spot(cx+sin(A)*1.61,cz+cos(A)*1.61,'locked',undefined,A)
  ctx.light(cx+sin(A)*1.78,3.64,cz+cos(A)*1.78,5,0xffd5a5)
 }
 // Three street elevations measured separately. Only the window joinery
 // is shared. The office interiors and the police portal are fictional.
 function sash(m,x,y,w,h,frame=chalk,split=true){
   pane(m,x,y-.059,.057,w+.12,h+.12,oil)
   pane(m,x,y,.068,w,h,tint(0xa6b2bb,.95+.16*cos(x*8+y)),16)
   for(let q of [-1,1])pane(m,x+q*w*.5,y,.081,.063,h,frame)
   for(let k of [0,h])pane(m,x,y+k-.024,.083,w+.072,.052,frame)
   if(split){
    pane(m,x,y+h*.762,.088,w,.042,frame)
    pane(m,x+.035,y,.092,.057,h*.779,frame)
   }
   m.box(x,y-.061,.084,w+.17,.072,.191,0x939597)
 }
 function galk(ctx,p,t){
   const [dx,dz,angle]=district.doors.police
   shell(ctx,p,t,11.43,0xe2ddc7,6,(X,Z,a,L,g,at)=>{
     const street=L>43,n=max(1,Math.round(L/2.751)),w=L/n
     if(L<1)return
     ctx.job(X,Z,m=>{
       pane(m,0,.002,.023,L,.536,0xb64d37,6,L/3,.27)
       pane(m,0,.526,.023,L,2.52,0xd3a04d,6,L/4,.71)
       pane(m,0,2.923,.028,L,.3,0xd6c485,6,L/3,.2)
       if(w<1.6)return
       for(let i=0;i<n;i++){
         const x=w*(i+.5)-L/2
         pane(m,x-w*.45,.525,.031,.236,2.4,0xe4cf81,6)
         if(!i||street&&i===12){
           m.box(x-w*.45,5.654,.092,.112,11.297,.113,0x715242,23)
           for(let j=1;j<=4;j++)m.box(x-w*.45,j*2.613,.09,.158,.057,.15,coal)
         }
         for(let j=0;j<4;j++){
           if(!j&&street&&abs(x)<2.78)continue
           const y=1.617+j*2.552
           sash(m,x,y,1.173,1.134,0xe2decc)
           if(j)continue
           for(let k=-5;k<=5;k++)pane(m,x+k*.111,y-.01,.124,.021,1.15,0xc0c0af)
           for(let k=0;k<8;k++)pane(m,x,y+.158*k,.127,1.16,.024,0xc0c0af)
           if(i%6===3){
             m.box(x+.926,y+.914,.241,.518,.39,.39,0xc9c4b8,10)
             disc(m,x+.926,y+.921,.44,.155,0x535657)
             for(let k=-2;k<=2;k++)pane(m,x+.926,y+.91+.049*k,.45,.26,.012,mortar)
           }
         }
       }
     },false,a,g)
   })
   ctx.job(dx,dz,policeEntrance,false,angle)
   ctx.spot(dx+sin(angle)*.56,dz+cos(angle)*.56,'enter','police',angle)
   ctx.light(dx+sin(angle),2.52,dz+cos(angle),7,0xffcf96)
 }
 function bank5(ctx,p,t){
   shell(ctx,p,t,11.92,0xe2e1d8,11,(X,Z,a,L,g,at,grade)=>{
    const main=sin(a)<-.85,cols=L>20?14:5,W=L/cols
    ctx.job(X,Z,m=>{
     pane(m,0,-.1,.022,L,1.178,0x807e79,21,L/1.76,.74)
     for(let j=0;j<24;j++)pane(m,0,1.04+j*.451,.032,L,.019,0x756e65)
     for(let i=0;i<cols;i++){
      const x=-L/2+W*(i+.5)
      for(let j=0;j<2;j++)pane(m,x+W*j/2,1.05,.037,.021,10.81,0xa59c90)
      for(let j=0;j<4;j++){
       if(!j&&main&&i===2)continue
       const y=1.491+j*2.643,w=j?1.036:1.877
       if(!j&&i%3){
        pane(m,x,y-.04,.055,w,1.34,0x524e4b)
        for(let q=0;q<15;q++)pane(m,x,y+.087*q,.071,w,.073,0x96897d,10)
        m.box(x,y+1.36,.097,w+.058,.18,.223,coal)
       }else{
        sash(m,x,y,w,1.293,0x4a4038,false)
        pane(m,x-w*.29,y,.106,.048,1.29,0x624a3b)
        for(let s of [-1,1])m.box(x+s*(w*.5+.057),y+.648,.08,.096,1.42,.161,0xd1c9be)
       }
      }
     }
    },false,a,g)
    if(!main)return
    const d=W*2.5-L/2,pt=at(d)
    ctx.job(...pt,m=>{
     m.box(0,1.47,.051,2.46,3.192,.191,0x666569,21)
     entrance(m,0,.018,.22,0xc3c8c9)
     m.box(0,2.583,.534,2.67,.435,1.078,0xe5e1d7)
     m.box(0,2.853,.541,2.73,.107,1.159,snow,3)
     m.label(-.46,2.601,1.087,1.381,.354,'ВТБ','#1f4568','#eee9db')
     for(let q=0;q<3;q++)pane(m,-1.041-q*.036,2.537+q*.067,1.102,.242,.029,0x3784a9)
     // Turn the deep aluminium entrance casing into the side glazing.
     for(const s of [-1,1]){
      m.box(s*1.223,1.312,.571,.093,2.409,1.023,0x93989b,11)
      m.box(s*1.222,.431,.575,.152,.873,1.016,0x4b575f,21)
      m.box(s*1.216,1.667,.589,.165,1.518,1.031,0x76909b,17)
      m.box(s*1.215,1.673,.582,.184,.054,1.006,chalk)
      m.box(s*1.215,1.676,1.075,.193,1.586,.048,chalk)
     }
     m.address(0,1.43,1.98,.042,.32,.282,'5','#ffffff','#214569')
    },false,a,g+grade(d))
    ctx.spot(...at(d,.799),'locked',undefined,a)
   })
 }
 function riverOffice(ctx,p,t){
  shell(ctx,p,t,11.77,0x91b3a5,6,(X,Z,a,L,g,at,grade)=>{
   const main=cos(a)<-.95&&Z<118,n=Math.round(L/2.12),w=L/n
   if(n<1)return
   ctx.job(X,Z,m=>{
    pane(m,0,-.209,.027,L,1.181,0x357777,6,L/3,.35)
    pane(m,0,.964,.033,L,2.452,0xa6caab,6,L/4,.79)
    m.box(0,3.432,.036,L,.049,.079,0x688d7e)
    if(main&&L>8)foundationShrubs(m,L*.22,grade(L*.22),.411,4,.661,1.119)
    for(let i=0;i<n;i++){
     const x=-L/2+(i+.5)*w
     pane(m,x,.187,.041,1.21,.519,oil)
     for(let j=-4;j<=4;j++)pane(m,x+.134*j,.187,.051,.024,.52,0x748782)
     for(let j=0;j<4;j++){
      if(!j&&main&&X< -60&&i===0)continue
      const y=1.473+j*2.672
      sash(m,x,y,1.081,1.413)
      if(!j&&i===n-1){
       pane(m,x,y,.11,1.12,1.413,0x72685e)
       for(let r=1;r<24;r++)pane(m,x,y+r*.058,.114,1.104,.017,0x473e38)
       m.box(x,y+1.45,.105,1.224,.1,.203,coal)
      }
     }
    }
    m.box(L/2-.23,5.7,.117,.108,11.51,.128,0x838991,23)
   },false,a,g)
   if(!main||X> -60)return
   const d=(w-L)/2,pt=at(d)
   // Outside stair, grating and hooked canopy rails on Staropregolskaya.
   ctx.job(...pt,m=>{
    entrance(m,0,.791,.099,0xc4c7bd)
    m.tread(0,.747,.771,2.06,.107,1.51,0x765540,23)
    for(let s of [-1,1]){
     m.box(.931*s,.292,1.405,.093,.956,.092,coal)
     m.beam([.95*s,2.38,.132],[.95*s,3.074,1.134],.061,coal)
     for(let i=0;i<10;i++){
      const pt=k=>[.95*s,2.757+.189*cos(k*.628),.551+.189*sin(k*.628)]
      m.beam(pt(i),pt(i+1),.027,coal)
     }
    }
    for(let i=0;i<5;i++){
     const x=1.183+i*.324
     m.tread(x,.656-i*.15,.91,.34,.104,1.116,0x875e4b,23)
     m.box(x,.342-i*.075,.91,.056,.705-i*.15,.845,coal)
    }
    for(let z of [1.462]){
     const rail=x=>1.688-clamp((x-.952)/1.69)*.749
     for(let i=0;i<19;i++){
      const x=-.941+i*.2
      m.box(x,rail(x)-.46,z,.035,.945,.039,coal)
      if(i<18)for(let y of [0,-.164,-.749])m.beam([x,rail(x)+y,z],[x+.2,rail(x+.2)+y,z],.039,coal)
     }
    }
    for(let i=-9;i<=9;i++)m.beam([i*.133,3.349,0],[i*.133,3.06,1.49],.151,0xa73626)
    m.address(0,-1.419,2.142,.095,.417,.289,'10А','#efeee3','#1f4664')
    m.glow(-.039,2.812,.574,.751,0xffca80)
   },false,a,g+grade(d))
   ctx.lineWall(...at(d-.984,1.462),...at(d+2.626,1.462),.055,1.7)
   ctx.lineWall(...at(d-.984,.057),...at(d-.984,1.462),.055,1.7)
   ctx.lineWall(...at(d+1.013,.29),...at(d+2.626,.29),.055,1.7)
   ctx.job(...pt,m=>{
    m.beam([-.975,1.684,.072],[-.975,1.684,1.464],.05,coal)
    m.beam([1.013,1.654,.29],[2.626,.939,.29],.054,coal)
    for(let i=0;i<6;i++)m.box(1.013+.32*i,1.207-.143*i,.29,.04,.909,.04,coal)
   },false,a,g+grade(d))
   ctx.spot(...at(d,.256),'locked',undefined,a)
  })
 }
 return (ctx,osm,k,n,p,t)=>{
  if(osm===107141168){galk(ctx,p,t);return true}
  if(osm===77691332){bank5(ctx,p,t);return true}
  if(osm===146462879){riverOffice(ctx,p,t);return true}
  if(osm===88358992){baltic(ctx,p,t);return true}
  if(osm===88528075){gymnasium(ctx);return true}
  if(osm===571116092||osm===135629145){quayHomes(ctx,osm,p,t);return true}
  if(osm===90861289){epron(ctx,osm,p,t);return true}
  if(old[osm]){classic(ctx,osm,n,p,t,old[osm]);return true}
  if(shops[osm]){block(ctx,osm,p,t,shops[osm]);return true}
  return false
 }
})()
