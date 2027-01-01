'use strict'
// Университетская, Шевченко, Ленинский и кварталы между Больничной и Пролетарской.
// Edges are indexed from the first vertex of the corresponding OSM way.
// Face geometry uses metres relative to that edge, positive Z outwards.
const midway=(()=>{
 const snow=0xd6d9dc, chalk=0xe6e1d7,ink=0x20262c,steel=0x636c70,lead=0x353942,cream=0xe1d4b8
 const plans={
 // id: [elevation, front edge, colour, bays along long edge, accent, roof rise, legend]
  266073062:['clinic',2,0xb97169,13,0x874c46],
  134757756:['bank',3,0xbd6c4a,5,0xa05940],
  285081416:['studio',1,0xe2dfd8,3,0x294e7a],
  966703376:['kiosk',3,0x90a7b2,4,0x343338,0,'ЧЕБУРЕКИ'],
  1547669647:['repair',0,0x989991,3,0xac3d33],
  138936603:['stucco',3,0xe1c48b,7,0x54604f,0,'ОСНОВА ЗДОРОВЬЯ'],
  152625428:['fisher',15,0x8e8477,0,0xbe813c,0,'',[0,1,2,3,4,5,6]],
  152625407:['link',1,0xcecdca,4,0x7388a8,0,'',[0,2]],
  152625439:['blue',2,0xd4d3cc,12,0x7d91b3,0,'',[1]],
  152625440:['blue',1,0xd4d3cc,12,0x7d91b3,0,'',[0,2]],
  152625438:['panels',1,0xcdc0a3,12,0x363738,0,'GOD OF GAMES'],
  90443442:['substation',2,0xe4e4de,2,0x9d9c97],
  89558764:['brick',0,0xc0ad95,11,0x8a4d39,.75],
  90443434:['stucco',1,0xceb98b,15,0x896856],
  90443439:['panels',2,0xae9d80,12,0x716856],
  90443443:['flights',0,0xd6c9ac,10,0x777261,1.614,'',[],'15А',4],
  105154979:['stucco',0,0xe2dfd3,11,0x9d5141,1.04,'РЕШЕНИЯ ДЛЯ ДОМА'],
  90442350:['slab',1,0xd3c9b5,4,0x407744,0,'ОПТИКА'],
  90442355:['panels',3,0xb3a074,11,0x756451],
  90443436:['stucco',3,0xc0a885,11,0x924e3c],
  152625436:['tower',7,0xc78e6a,11,0x794435,0,'КУКЛА'],
  152625437:['schoolhouse',5,0x9d5238,6,0xc8aa8a],
  152625434:['relay',1,0xa7755b,2,0x665a54,0,'',[],'',1],
  207442136:['awning',3,0xd2b087,5,0x763729],
  207442140:['fishhouse',3,0xe29d76,3,0x9b4838,1.58],
  1031947490:['attic',2,0xd0a367,5,0x874738,1.9],
 // Supplement — frontage, unbroken bays, roof, use, number and observed floors.
  77691330:['standards',0,0xe2c499,5,0xa54e43,2.369,'',[],'',4],
  77691333:['ochre',1,0xe6d7bf,5,0x974537,0,'',[],'20',4],
  77691334:['classic',0,0xceb08f,7,0x8c5344,1.303,'',[],'',3],
  77691336:['flights',0,0xb6ac9c,4,0x926f57,0,'',[],'6',4],
  77691337:['flights',1,0xc3b9ab,4,0x705543,1.194,'',[],'8',4],
  88700760:['nursery',8,0xdaae76,3,0x965945,0,'',[],'18А',2],
  89634558:['nursery',5,0x83babb,7,0x5b8583,0,'',[],'24',2],
  90442538:['office',0,0xe4e4df,5,0x919598,0,'',[],'7',4],
  90442539:['stucco',3,0xe4dac1,8,0xd4844b,0,'СВЯЗЬ',[],'11',4],
  90443433:['stucco',2,0xdddad0,7,0x767a74,0,'',[],'13',4],
  133035092:['ribbon',2,0xe3e0d1,15,0xeec043,0,'',[],'',9],
  133035093:['stucco',3,0xd4c7b0,12,0xa42e26,0,'ПОБЕДА',[],'',4],
  133035094:['stucco',1,0xf2c356,10,0x5b4738,1.16,'ХАЧАПУРИЯ 39',[],'14',4],
  133035096:['stucco',1,0xe4cd9d,11,0x635446,1.19,'ОБУВЬ',[],'',4],
  133035101:['stucco',2,0xbcc7af,6,0x67574c,.98,'',[],'',4],
  133035102:['stucco',2,0xd5cfc4,6,0x685b47,1.1,'',[],'21',3],
  133035106:['stucco',2,0xd8b58c,7,0x845334,1.21,'',[],'',4],
  133035107:['ribbon',3,0xdedcda,5,0xebbe4d,0,'',[],'37',9],
  133035108:['stucco',1,0xa0c9ac,7,0xd3ddd4,.83,'',[],'',4],
  133035111:['ribbon',3,0xe4ddd0,6,0xe9b746,0,'',[],'35',9],
  133035113:['stucco',1,0xdab5ab,7,0x97605b,.91,'',[],'',4],
  133035117:['stucco',1,0xabc4a8,7,0x71574b,.85,'',[],'',4],
  133035119:['flights',1,0xceb695,10,0x945f45,1.404,'',[],'5-7',4],
  133035120:['russet',1,0xc0997d,19,0xc25432,0,'',[],'',9],
  133035130:['stucco',5,0xadada5,8,0x604e49,0,'',[],'45',5],
  133035134:['schoolhouse',1,0xe6e7e5,6,0xd4d8da,0,'',[],'42',3],
  133733225:['eaves',3,0xd48b56,15,0x834736,0,'',[],'39',2],
  138936600:['arcade',0,0xe3d9b8,7,0x9a7656,0,'',[],'30А',6],
  138936601:['kiosk',2,0xd6b899,5,0x513c31,0,'AL AROMA',[],'',1],
  144329641:['classic',1,0xa95736,6,0x773f31,1.08,'',[],'24',3],
  144329653:['passage',1,0xa9b2af,7,0x7c6856,0,'',[],'',3],
  144329656:['ochre',4,0xbd936d,9,0x785848,0,'',[],'27',4],
  177144575:['repair',3,0xe2dbcb,4,0xf19837,0,'ПУНКТ ВЫДАЧИ',[],'17',1],
  177144576:['shed',4,0x994c35,2,0x734932,0,'',[],'40',1],
  177144577:['bolnichnaya',3,0xb36a52,3,0x604137,0,'',[],'44',3],
  177144578:['relay',4,0xb39c7c,3,0x93948e,0,'',[],'6',1],
  177144583:['office',1,0xb5bab9,4,0x6f7677,0,'',[],'',3],
  177144584:['office',0,0xd4d8d6,5,0x7d8786,0,'',[],'',3],
  177144585:['bay',1,0xa69a8f,3,0x635653,0,'',[],'',1],
  177144586:['office',1,0xe9e2d8,10,0x63574c,0,'',[],'',3],
  177144587:['office',4,0xc5ccc8,5,0x747976,0,'',[],'2',3],
  1322493664:['roller',1,0x745649,1,0x503932,0,'',[],'',1],
  90307966:['stucco',0,0x85847a,24,0x6d816d,1.21,'',[],'',5],
  90307967:['workshop',1,0xb9a391,15,0x6d7069,1.071,'',[],'',2],
  90307970:['dickens',3,0xd2c5ad,9,0x80776e,0,'',[],'25А',6],
  90307973:['stucco',0,0xc2916b,7,0x6e4a36,0,'',[],'1/3',4],
  90307974:['workshop',6,0xb56445,7,0x604a41,0,'',[],'',2],
  90307976:['stucco',3,0x93968d,14,0x546457,0,'',[],'',5],
  90307977:['workshop',1,0x9d4739,7,0x71463d,0,'',[],'',4],
  90307978:['stucco',1,0xb99872,7,0xb05033,1.17,'GASTORE',[],'',3],
  90307979:['flights',0,0xc86d61,16,0x988e86,1.56,'',[],'7-13',5],
  90307980:['workshop',2,0xb6613d,13,0x656963,0,'',[],'',2],
  90445996:['stucco',0,0xa1a093,20,0x89786d,1.02,'',[],'',5],
  90445998:['panels',3,0xd4b993,10,0x5b7454,0,'',[],'5/9',5],
  90446002:['stucco',2,0xaab19b,10,0x717866,0,'',[],'',5],
  90446015:['panels',0,0xd0ae84,12,0x7c855b,0,'',[],'',5],
  90446018:['flights',1,0x8eac8a,10,0x666456,1.623,'',[],'6-8',4],
  90446020:['panels',3,0xb9b6aa,14,0x567654,0,'',[],'',5],
  149097941:['amber',2,0x68553d,8,0x226355,0,'ЯНТАРНАЯ ШКАТУЛКА',[],'',1],
  149344399:['cornerShop',0,0x3e403d,3,0x805038,0,'',[],'17А',1],
  601604417:['workshop',0,0xb65837,5,0x8e503b,0,'',[],'',4],
  601604422:['workshop',1,0x9c6a51,3,0x504b4a,0,'',[],'',1],
  601604426:['village',1,0xe4b9ad,4,0xb25c43,1.88,'ГОРЯЧИЙ ХЛЕБ',[],'',1],
  601604482:['workshop',2,0xb18a74,11,0x716763,1.161,'',[],'',2],
  627387001:['workshop',0,0xd1c4ab,8,0x7b6751,0,'',[],'16',2],
  627387002:['works',0,0xb2aaa0,7,0x8d7e63,0,'',[],'',5],
  96057156:['schoolhouse',5,0xd58b62,7,0xeed4a6,0,'',[],'6',3],
  102953152:['brick',0,0x92bab7,4,0x237e7a,0,'',[],'6',2],
  102953153:['office',1,0xe9e9e5,5,0x9ca5ac,0,'ПСБ',[],'4',4],
  102953154:['brick',1,0xe4d8c8,5,0x8d6951,0,'',[],'2',2],
  102953155:['clinicblock',12,0xc6c6bd,13,0x71bcb1,0,'',[],'1',4],
  307449221:['schoolhouse',1,0xa75d41,6,0xa38c77,0,'',[],'29',3],
  307449229:['schoolhouse',0,0x9b4239,4,0xf2e7cb,0,'',[],'',2],
  77691335:['office',3,0xd7c7af,4,0x947568,0,'',[],'5',3],
  90443437:['infirmary',2,0xc1956a,8,0x793f3d,1.17,'',[],'',3],
  90443449:['panels',2,0x898888,14,0x669676,0,'',[],'11',5],
  95935523:['shed',1,0x77bbd6,4,0x50869e,0,'',[],'',1],
  95935529:['office',0,0xbabdc3,5,0x596478,0,'',[],'34',2],
  95935541:['schoolhouse',12,0x9d533f,17,0x997564,0,'',[],'38',3],
  95935544:['bay',0,0x8c8574,1,0x3f584e,0,'',[],'',1],
  95935553:['schoolhouse',0,0xca6944,4,0xcca894,0,'',[],'',3],
  133035089:['office',8,0xc09d8c,12,0x704737,0,'',[],'6А',3],
  133035103:['shelter',2,0xb0a595,1,0xae5e3d,.57,'',[],'',3],
  133035123:['russet',3,0xc7906a,6,0xbd5534,0,'',[],'19',12],
  133035131:['office',4,0x8f7362,9,0x654b42,0,'',[],'',2],
  133035135:['infirmary',5,0xb68764,7,0x945643,0,'',[],'8',3],
  144329642:['villa',1,0xf4d3a9,4,0xa4703b,0,'',[],'40',3],
  152196502:['courts',14,0xbab8b7,7,0x696467,0,'',[],'',7],
  211895079:['shed',0,0xe1deda,1,0x514445,0,'',[],'38А',1],
  307449228:['roller',1,0xb99781,5,0x78605b,0,'',[],'',1],
 }
 function pane(m,x,y,z,w,h,c,t=0,U=1,V=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,t,U,V)
 }
 function cap(m,x,y,z,w,d,c=steel){
  m.box(x,y-.07,z,w,.135,d,c)
  m.flat(x,y+.002,z,w+.032,d+.034,snow,3)
 }
 function windowAt(m,x,y,z,w,h,i,frame=chalk,t=16,grille=false){
  pane(m,x,y-.06,z,w+.138,h+.143,ink)
  pane(m,x,y,z+.016,w+.035,h+.025,frame)
  pane(m,x,y+.047,z+.03,w-.067,h-.082,i%11===5?0xdebc85:i%3===0?0xb7c7cd:0xd9dfe2,i%11===5?12:t===16?[16,29,30,31,32][i%5]:t)
  if(y<8.5&&w>.92)dressedWindow(m,x,y,z+.042,w,h,frame,grille?1:0)
  if(w>1.63){
   for(const s of [-1,1])pane(m,x+s*w*.184,y,z+.048,.052,h,frame)
  }else if(w>.81)pane(m,x+.066*w,y,z+.048,.046,h,frame)
  if(h>1.6)pane(m,x,y+h*.718,z+.061,w,.047,frame)
  if(grille){
   for(let j=0;j<8;j++)pane(m,x+w*(j-3.5)/8,y-.028,z+.084,.027,h+.094,0xaaa79c)
   for(let f of [.18,.51,.86])pane(m,x,y+h*f,z+.091,w+.085,.028,0x85847d)
  }
  if(h>1.55||grille)m.box(x,y-.027,z+.073,w+.165,.081,.177,frame)
 }
 function door(m,x,y,z,c,glass=false,w=1.36){
  if(m.streetLevel!=null)y=max(y,streetFoot(m,x,z+.133,w+.44,.37)[1]-.015)
  pane(m,x,y,z,w+.32,2.52,ink)
  pane(m,x,y,z+.032,w+.205,2.43,glass?steel:tint(c,.73))
  for(let j=0;j<2;j++){
    const X=x+(j-.5)*w/2
    pane(m,X,y,z+.049,w/2-.024,2.345,c,glass?0:8)
    pane(m,X,y+(glass?.246:1.923),z+.069,w/2-.106,glass?2.036:.36,0xbec5c8,glass?17:31)
    if(glass)pane(m,X,y+1.41,z+.087,w/2-.05,.054,c)
    else pane(m,X,y+.098,z+.083,w/2-.099,.191,steel,23)
    m.box(x+(j-.5)*.24,y+1.107,z+.122,.03,.504,.092,cream)
  }
  stoneStep(m,x,y+.0625,z+.133,w+.44,.37,steel)
 }
 function ac(m,x,y,z){
  m.box(x,y,z+.191,.69,.454,.39,0xb7b9b1,10)
  pane(m,x-.063,y-.181,z+.401,.439,.363,0x484c4e,23)
  for(let i=0;i<6;i++)pane(m,x-.063,y-.159+i*.061,z+.405,.466,.024,0xc1c0b9)
 }
 function shop(m,x,y,z,w,h,panes,band,c,text='',entry=-1,datum){
  const step=w/panes
  pane(m,x,y,z,w,h,ink)
  for(let j=0;j<panes;j++){
   const X=x-w/2+step*(j+.5)
   if(j===entry)door(m,X,y,z+.061,c,true,min(1.69,step-.136))
   else{
    // Keep one fascia across the row. Each light has its own stone
    // sill and transom, with the jamb continuing down the low side.
    const [foot,crest]=datum==null?[y,y]:streetFoot(m,X,z+.066,step,.132,datum)
    const sill=max(y+.24,crest+.19),head=y+h-.13
    const low=min(y,foot-.06)
    if(datum!=null)pane(m,X,low,z+.011,step,sill-low+.02,0x5c5753,21)
    pane(m,X,sill,z+.02,step-.08,head-sill,0xd3d9d7,33+(j+text.length)%4)
    m.box(X-step*.5,(low+y+h)/2,z+.076,.063,y+h-low,.104,c)
    pane(m,X,head-.16*(head-sill),z+.062,step,.057,c)
    pane(m,X,sill+.019,z+.064,step,.068,c)
   }
  }
  m.box(x,y+h+.35,z+.08,w,.743,.34,band)
  cap(m,x,y+h+.813,z+.16,w+.037,.57)
  if(text)m.label(x,y+h+.365,z+.259,min(w*.93,.334*text.length+.53),.487,text,'#eee8d8','#'+band.toString(16).padStart(6,'0'),0,'shop')
 }
 function clinic(m,e){
  const {w,i,dx}=e
  if(i===2){
    // Each bay is capped by its own red tiled slope. Leave one double
    // bay for the existing interactive entrance and its window grilles.
    const run=(l,r,n)=>{
     if(r-l<1.6)return
     const step=(r-l)/n
     for(let j=0;j<n;j++){
      const x=l+step*(j+.5),B=step*.42
      const rose=0xd59b93,stone=0xb99c7a,lo=2.89,hi=3.967,z=.521
      m.box(x,2,.099,step-.062,4.118,.253,rose,6)
      pane(m,x,.162,.235,step-.18,lo-.105,0xe4aa9d,6)
      const W=min(1.94,step*.642)
      // Flat metal lintels on this annex. Keep the grilles independent of
      // the windows and leave room for the wall units between the piers.
      pane(m,x,.753,.262,W+.116,1.975,0x645d54)
      pane(m,x,.829,.277,W,1.834,0x9eaeb1,17)
      for(let k=0;k<8;k++)pane(m,x+W*(k-3.5)/8,.799,.352,.032,1.921,chalk)
      for(let h of [.81,1.379,2.104,2.691])pane(m,x,h,.361,W+.04,.044,chalk)
      cap(m,x,.8,.329,W+.173,.25,chalk)
      m.quad([x-B,lo,z],[x+B,lo,z],[x+B,hi,.229],[x-B,hi,.229],0x554340,11,1.21,.57)
      cap(m,x,lo+.018,z,B*2+.047,.147,0x654942)
      const pier=x-step*.5
      m.box(pier,2.057,.298,.34,4.37,.463,0xbd8279,6)
      cap(m,pier,4.284,.298,.443,.571,0xdedbd4)
      if(j%4===2)ac(m,x-B*.813,2.407,.353)
      if(j===0||j===6) {
       m.box(pier,1.757,.55,.262,.345,.033,0xe0b649)
       for(let h of [1.672,1.73,1.826])pane(m,pier,h,.573,.19,.021,0x433831)
      }
      // Narrow raised bed against the wall, outside the two-door bay.
      m.box(x,.217,.413,step+.003,.449,.467,stone,21)
      cap(m,x,.483,.427,step+.013,.532,0xc0ad8e)
      for(let q=0;q<7;q++){
       const u=x+(q-3)*step*.122
       const v=.457+q%2*.067
       m.beam([u,.485,v],[u+.12,.761+.113*sin(q+j),v],.028,0x644337)
       m.beam([u,.538,v],[u-.113,.695+.082*cos(q+j),v+.017],.022,0x513b33)
       m.boxwood(u,.454,v,.164,.322+.091*sin(q+j),314+j*41+q,6,12)
      }
     }
    }
    run(-w/2,dx-3.156,2)
    run(dx+3.156,w/2,10)
    m.box(w/2-.08,2.057,.298,.34,4.37,.463,0xbd8279,6)
    cap(m,w/2-.08,4.284,.298,.443,.571,0xdedbd4)
  }else if(i===0){
    for(let j=-5;j<=5;j++){
      const x=j*4.28
      if(j%4===0)ac(m,x,2.51,.031)
      else windowAt(m,x,1.17,.052,1.27,1.24,j+6,chalk,32,true)
    }
  }else if(i===1)pane(m,0,.37,.025,w,1.224,0xcc9284,6,1.97,.41)
 }
 // Shop footprints turn around a run of five houses on Shevchenko.
 // The high parapet and the three short faces are separate from the
 // residential grid behind it. Leave party walls completely bare.
 function fisher(m,{w,i,y,datum}){
   if(i<7)return
   if(w<2){
    m.box(0,y+3.17,.084,w+.023,.736,.315,i>15?steel:0xb97f39)
    return
   }
   const band=i===19||i===20?0x585656:0xb67e3f
   const sign=({7:'ПЕЧАТЬ',11:'ФОТО',13:'АРТ • ТУРИСТИЧЕСКИЙ ЦЕНТР',15:'ТЁТКА   ФИШЕР',17:'ТЁТКА   ФИШЕР',19:'КОФЕ'})[i]
   const n=max(2,Math.round(w/1.82))
   shop(m,0,y,.067,w-.07,2.796,n,band,0x514b45,sign,i===15?floor(n/2):i===7||i===13||i===19?1:-1,datum)
   if(i===15||i===17){
     for(const s of [-1,1]){
       const x=s*(w/2-1.09)
       for(let j=0;j<12;j++){
        const pt=(k,r)=>[x+.62*r*cos(k*PI/6),y+3.157+.24*r*sin(k*PI/6),.371]
        m.quad(pt(j,.89),pt(j+1,.89),pt(j+1,1),pt(j,1),cream)
       }
       for(let j=-1;j<=1;j++){
        m.beam([x+j*.337-.18,y+3.104,.35],[x+j*.337,y+3.38,.35],.045,cream)
        m.beam([x+j*.337,y+3.38,.35],[x+j*.337+.18,y+3.104,.35],.045,cream)
       }
     }
     for(const j of [0,n-1]){
       const X=(j?1:-1)*(w/2-w/(2*n))
       pane(m,X,y+.61,.181,w/n*.775,1.44,0x8d643b,6)
       pane(m,X,y+.832,.202,w/n*.618,.906,0xb1986f,8)
     }
   }
 }
 function blue(m,{w,i,H,front,style}){
   if(style!=='link'&&!front||style==='link'&&i!==3)return false
   const n=style==='link'?3:4,W=w/n
   for(let j=0;j<n;j++){
     const x=-w/2+(j+.5)*W
     if(n===4){
       const X=x-W*.2,c=j===0||j===3?0x8094b2:0xbab9b6
       m.box(X,(H+3.47)/2,.219,W*.468,H-3.361,.529,c,6,4)
       for(let s of [-1,1])m.box(X+s*W*.212,(H+3.64)/2,.512,.173,H-3.07,.226,tint(c,.9))
       cap(m,X,H+.37,.173,W*.5,1.14)
       for(let k=0;k<4;k++){
        let y=4.2+k*2.661
        pane(m,X,y-.657,.502,W*.382,.88,0x8294b1,11)
        windowAt(m,X,y,.521,W*.361,1.413,k+j,chalk,16)
        windowAt(m,x+W*.229,y,.052,1.125,1.363,k*2+j)
       }
     }else{
       for(let k=1;k<=5;k++){
        let Y=1.02+2.69*k
        windowAt(m,x,Y,.049,1.44,1.49,k*3+j)
        if(j===0){
         m.cone(x,Y-.338,.041,.904,.973,.148,chalk,10)
         m.cone(x,Y-.197,.046,.927,.915,.629,0x7889a1,10,11)
        }
       }
     }
   }
   return true
 }
 // A fanlight over the trading arcade fills the middle three floors.
 // The letters follow the curvature of the opening, one UV strip per letter.
 function mercury(m,w,H,y){
  const red=0xe5754c,shale=0x613326,metal=0xb6b8bd,R=w*.196
  m.box(0,H/2+.24,.126,w-.02,H-.34,.245,metal,11,3.8)
  m.box(0,7.661,.277,w*.699,10.03,.168,red,0)
  shop(m,0,y,.27,w*.755,2.528,5,0x683c31,shale,'',2)
  for(const s of [-1,1]){
    m.box(w*.37*s,7.886,.273,.197,10.471,.453,lead)
    m.box(w*.138*s,4.102,.411,.13,2.034,.14,0x874329)
    for(let k=0;k<3;k++)windowAt(m,s*w*(.071+.094*k),10.679,.41,.682,.945,1,shale,16)
    for(let k=0;k<2;k++){
     const x=s*w*.428,z=.269,v=4.275+k*2.479
     pane(m,x,v,z,w*.106,2.315,k?0x415e8f:0xd9ac4b)
     for(let j=0;j<4;j++)pane(m,x,v+.42+j*.32,z+.012,w*(j===1?.074:.051),.084,0xd4dce0)
    }
    m.label(s*w*.271,2.932,.55,w*.266,.33,s<0?'СОВКОМБАНК':'АПТЕКА','#eeeae2','#773d34')
  }
  pane(m,0,3.254,.386,w*.364,1.966,0x7d91a2,29)
  pane(m,0,5.336,.412,2*R,.961,red)
  const Y=6.276,P=(i,r,z)=>[sin(i)*r,Y+cos(i)*r,z]
  for(let j=0;j<20;j++){
    const a=PI*(j/20-.5),b=a+PI/20
    m.tri([0,Y,.415],P(a,R,.415),P(b,R,.415),0x95afb9)
    m.quad(P(a,R,.44),P(b,R,.44),P(b,R+.38,.44),P(a,R+.38,.44),0xc65a39)
    for(let r of [R*.55,R,R+.376])m.beam(P(a,r,.467),P(b,r,.467),.093,r===R*.55?shale:0xf5834f)
    m.quad(P(a,R+.37,.489),P(b,R+.37,.489),P(b,R+.49,.489),P(a,R+.49,.489),0xb8422b)
    if(j%2===0)m.beam([0,Y,.459],P(a,R,.459),.059,lead)
  }
  for(const s of [-1,1]){
    m.box(s*(R+.13),4.776,.423,.271,3.059,.108,0xb45337)
    pane(m,s*(R+.332),3.254,.488,.104,3.059,0xe47551)
    m.box(s*R,4.83,.43,.09,3.07,.197,shale)
  }
  cross(m,.413*w,3.346,.585,.471)
  m.box(0,Y,.438,2*R,.136,.143,shale)
  const tile=atlas.label('М Е Р К У Р И Й','#f9d359','#ab512d','glass',7.9)
  const [id,v,V,u,U]=Array.isArray(tile)?tile:[tile,0,1,0,1]
  const point=(j,k)=>m.point(P((j/20-.5)*2.36,R+.438+k*.994,.534),0xffffff,id,mix(u,U,j/20),k?v:V)
  for(let j=0;j<20;j++){point(j,0);point(j+1,0);point(j+1,1);point(j,0);point(j+1,1);point(j,1)}
  cap(m,0,12.886,.261,w,.657,lead)
  for(let j=-5;j<=5;j++){
    const X=j*w/11
    windowAt(m,X,13.245,.315,.616,1.481,j+6,steel,16)
    m.box(X+w/22,14.18,.366,.133,2.978,.293,shale)
    m.beam([X+w/22,12.703,.508],[X+w/22,H+.052,.828],.073,metal)
  }
  cap(m,0,H+.152,.196,w+.31,.923,lead)
  m.cone(w*.406,H,-.753,1.014,.983,1.11,steel,8,11)
  m.cone(w*.406,H+1.11,-.753,1.25,.214,.616,lead,8)
 }
 function bank(m,{i,w,y,H}){
   const red=0x8e4d35
   if(i===3)return mercury(m,w,H,y)
   if(i===1||i===2){
    for(let j=0;j<5;j++){
      let Y=3.053*j+.38
      pane(m,0,Y,.041,w-.815,2.97,red,7,3.8,1.23)
      const n=i===1?10:6
      for(let k=0;k<n;k++){
       const X=(w-.918)*((k+.5)/n-.5)
       windowAt(m,X,Y+.356,.104,(w-.918)/n-.072,2.082,1+k+j,0x593a34,31)
      }
    }
    for(let j=0;j<=3;j++)m.box((w-.625)*(j/3-.5),H*.5,.204,.31,H,.47,red,7)
    if(i===1)shop(m,0,y,.334,w*.907,2.57,6,0x343331,0x532e29,'АПТЕКА',1)
   }else{
    for(let s of [-1,1]){
     m.box(s*w*.361,(H+2.97)*.5,.179,w*.272,H-2.855,.42,0xce784b,7,4.23)
     m.box(s*w*.361,1.39,.133,.361,3.167,.364,0xa47c6d,21)
     pane(m,s*w*.361,2.732,.409,w*.262,.385,0x763e36)
     m.label(s*w*.361,2.929,.425,w*.245,.283,s<0?'СОВКОМБАНК':'АПТЕКА','#eeeae2','#773d34')
    }
    m.box(0,H/2,.016,w*.4,H,.132,ink)
    for(let j=1;j<5;j++)windowAt(m,0,j*3.04+.48,.099,w*.382,2.54,j,lead,31)
    shop(m,0,y,.016,w*.458,2.541,2,0x553735,0x573d37,'',0)

   }
 }
 function utility(m,e){
  const {style,w,i,H,y,col,c,front,nBays}=e
  const kiosk=style==='repair'||style==='kiosk'
  if(kiosk){
   m.box(0,H-.418,.046,w+.03,.706,.338,c)
   if(!front&&i!==2&&i!==0){
    if(style==='kiosk'&&i===1){
     windowAt(m,w*.26,.933,.043,1.28,1.209,1)
     door(m,-w*.22,y,.043,col)
    }
    return
   }
   if(w>2.42)shop(m,0,y,.048,w-.101,2.37,Math.round(w/1.53),c,lead,e.text||'РЕМОНТ',style==='kiosk'?0:e.text?floor(w/1.53/2):-1)
   else windowAt(m,0,.68,.054,w*.665,1.645,i,steel,31)
   return
  }
  if(!front){
   if(style!=='substation'&&w>6)windowAt(m,-w*.19,1.31,.04,1.472,1.01,i)
   return
  }
  if(style==='substation'||style==='garage'){
    const sub=style==='substation',n=sub?2:1,step=w/(n+.49)
    for(let j=0;j<n;j++){
     const x=-w/2+step*(j+.55),C=sub?0xbfc3c0:0x75797c
     m.box(x,1.43,.04,step-.41,2.927,.138,0x444642,10)
     for(const s of [-1,1])pane(m,x+s*(step-.52)*.25,.04,.128,(step-.526)*.5,2.799,C,10)
     if(sub){
      for(const k of [.27,2.24])for(let u=0;u<8;u++)pane(m,x,k+.061*u,.147,step-.641,.032,0x5b5757)
      m.tri([x-.187,1.62,.166],[x+.187,1.62,.166],[x,1.937,.166],0xf4bf3a)
      pane(m,x,1.679,.172,.028,.141,ink)
     }
     m.box(x+.093,1.103,.196,.035,.311,.097,0x434847)
    }
    if(sub){
      for(let j=0;j<20;j++){
        const point=k=>[w/2-1.42+.062*k,.91+.19*sin(k*.86)+.14*sin(k*.317),.03]
        m.beam(point(j),point(j+1),.027,0x55474a)
      }
    }
    return
  }
  if(style==='awning'){
   cap(m,0,2.731,.745,w*.86,1.79,0x664c39)
   for(let j=-2;j<=2;j++){
    const x=j*w*.209
    m.box(x,2.545,.767,.062,.105,1.663,c)
    m.beam([x,1.86,.079],[x,2.539,1.314],.059,c)
   }
   for(let j=-2;j<3;j++)if(j!==0)windowAt(m,j*w*.172,.768,.031,1.579,1.391,j+3,chalk,16)
   door(m,0,y,.046,c,true)
   m.label(1.043,1.681,.147,.557,.751,'СТОК','#ffedc4','#9d323e')
   return
  }
  for(let j=0;j<nBays;j++){
   const x=(j-(nBays-1)/2)*w/nBays
   if(j===floor(nBays/2))door(m,x,y,.048,c)
   else windowAt(m,x,y+.799,.073,min(1.69,w/nBays*.709),1.497,j)
   if(style==='attic'){
    m.box(x,H+.576,.017,1.07,1.22,.923,0x764130,7)
    windowAt(m,x,H+.22,.494,.742,.89,j,lead)
    cap(m,x,H+1.251,-.256,1.226,1.782,c)
   }
  }
 }
 function balcony(m,x,y,w,c,j){
  cap(m,x,y+.079,.33,w,.843,0x93908c)
  if(j%4===0){
   m.box(x,y+.524,.66,w,.829,.127,lead)
   for(let i=0;i<8;i++)pane(m,x+w*(i-3.5)/8,y+.121,.729,.031,.729,0xc0b39b)
  }else{
   m.box(x,y+.502,.352,w,.781,.708,c,11,1.84)
   if(j%3!==0){
     m.box(x,y+1.591,.349,w,1.476,.682,steel)
     windowAt(m,x,y+.941,.699,w-.103,1.339,j,chalk,31)
   }
  }
 }
 function flats(m,e){
  const {w,H,N,col,c,front,text,style,y,osm,i,nBays,base}=e
  const shopfront=front&&text,modern=style==='tower',med=style==='schoolhouse'||style==='infirmary',link=style==='link'
  if((link||style==='blue')&&blue(m,e))return
  const L=e.long,step=(H-.392)/N,n=L?nBays:Math.max(1,Math.floor(w/2.87))
  const end=!L&&w>5,brick=style==='brick',tier=style==='panels',slab=style==='slab'
  if(w<2.32)return
  if(osm===90446015&&i===1){
   // The end facing the lane on Zvyozdnaya has only one stack of
   // narrow openings. The lighter repair patches stop at the first floor.
   pane(m,0,.387,.022,w,H-.412,0xa47758,6,w/4.61,H/4.71)
   pane(m,0,.364,.04,w,2.301,0xcac1b2,6,w/4,.72)
   pane(m,-w*.315,.357,.049,w*.37,1.94,0xaaa19b)
   pane(m,w*.294,.397,.048,w*.41,2.262,0xbbb2a7)
   for(let q=0;q<N;q++){
    const y=.899+step*q
    windowAt(m,-.323,y,.066,.864,1.268,q+1,0xd3cfc6,16)
    pane(m,-.323,y+.934,.132,.866,.047,0xe5e0d3)
    pane(m,-.323,y-.046,.159,.987,.052,0x88847d)
   }
   for(let q=1;q<N;q++)pane(m,0,step*q,.054,w,.029,0x95816e)
   for(const sign of [-1,1])pane(m,sign*(w/2-.117),.419,.059,.059,H-.509,0x765c4a)
   return
  }
  if(osm===89558764&&i===0){
   for(let s of [-1,1]){
    foundationShrubs(m,s*w*.326,y,.544,5,.794,1.34)
    m.box(s*(w*.5-.132),H*.49,.153,.127,H,.141,steel)
   }
  }
  if(shopfront)shop(m,0,y,.113,w-.111,2.454,Math.round(w/1.826),c,lead,text,floor(Math.round(w/1.826)/2),e.datum)
  if(front&&osm===138936603){
    // Ground floor at 71A–73A. Only the centre has a glazed vestibule.
    const u=w/Math.round(w/1.826)
    const x=Math.round(w/1.826)%2?0:u*.5
    for(const s of [-1,1]){
      const l=s<0?-w*.5:x+u*.58,r=s<0?x-u*.58:w*.5
      const centre=(l+r)*.5
      pane(m,centre,y,.338,r-l,3.257,0xd0b588,6,(r-l)/4,.74)
      pane(m,centre,y,.344,r-l,.383,0x966d5c,21)
      for(let j=0;j<3;j++){
        const X=l+(r-l)*(j+.5)/3
        windowAt(m,X,y+.794,.351,1.399,1.527,j,0xdedbd2,16)
      }
      pane(m,x+s*(u*.5+.021),y+.082,.367,.12,2.589,0xe5e4d7)
      pane(m,x+s*.493,y+.322,.369,.052,1.719,0xe4e0d9)
    }
    pane(m,x,y+2.271,.377,u+.026,.103,0xe0dfd2)
    pane(m,x,y+2.462,.328,u+.169,.753,0xbfb39b)
    cap(m,x,y+2.745,.458,u+.441,.781,0xb2aba2)
  }
  if(front&&osm===152625436){
    // The top storey steps between tall bands of blue glazing.
    const pitch=w/nBays
    for(let j=1;j<nBays;j+=4){
      const x=pitch*(j+.5)-w/2
      pane(m,x,3.167,.463,pitch*1.697,H-3.258,0x798590,11,pitch,H/3.37)
      for(let k=1;k<N;k++){
        const y=k*step+.767
        pane(m,x,y,.502,pitch*1.617,1.452,0x88a2b3,27)
        for(let l=-2;l<=2;l++)pane(m,x+l*pitch*.269,y,.526,.049,1.452,0xb8c3cd)
        pane(m,x,y+1.436,.538,pitch*1.643,.039,0xb3b6b7)
        pane(m,x,y-.534,.515,pitch*1.656,.518,0x5c697d,11)
      }
      for(const s of [-1,1])pane(m,x+s*pitch*.851,3.172,.545,.066,H-3.214,0xd6d2c7)
      m.box(x,H+.284,.143,pitch*1.767,.519,1.139,0x6e5541,7)
      cap(m,x,H+.586,.186,pitch*1.795,1.321,lead)
    }
  }
  if(front&&osm===133035093){
    const step=w/Math.round(w/1.826)
    const x=Math.round(w/1.826)%2?0:step/2
    for(const s of [-1,1]){
      const u=x+s*(step*.5-.089)
      m.box(u,y+1.219,.281,.171,2.434,.157,0xb42b22)
      pane(m,u,y+.234,.372,.128,2.176,0xd13623)
    }
    pane(m,x,y+2.473,.253,step+.372,.707,0xd12f23)
    pane(m,x,y+2.484,.297,step+.317,.078,0xeaa636)
  }
  if(front&&osm===133035094){
    for(let j=0;j<Math.ceil(w/.677);j++){
      const x=-w*.5+.114+j*.677
      pane(m,x,y+2.439,.259,.023,.731,0x222531)
    }
    const n=Math.round(w/1.826),pitch=(w-.111)/n
    for(let j=0;j<n;j++){
      if(j===floor(n/2))continue
      const x=pitch*(j+.5-n/2)
      const [lo,hi]=streetFoot(m,x,.207,pitch,.132,e.datum)
      const top=max(y+.386,hi+.27)
      pane(m,x,lo-.05,.251,pitch,top-lo+.05,0x864939,7,pitch/3,.19)
      pane(m,x,top-.06,.273,.148,y+2.505-top,0x9b5b43,7)
    }
  }
  if(front&&osm===133035096){
    pane(m,-w*.344,y+.098,.273,w*.309,2.387,0xbaa990,6,w/9,1)
    pane(m,-w*.344,y+.041,.288,w*.309,.62,0x995b72)
    pane(m,-w*.273,y+.369,.295,1.948,1.782,0x50403d)
    pane(m,-w*.271,y+.425,.302,1.727,1.695,0x818b93,17)
    for(let j=0;j<6;j++)pane(m,-w*.271,y+.482+j*.248,.313,1.689,.043,0x867174)
  }
  if(front&&osm===90307973){
    pane(m,0,.456,.023,w,2.692,0xaaa69c,6,w/4,1)
    pane(m,0,3.012,.051,w,.112,0xb4a38d)
  }
  if(osm===77691333){
    // Red brick base and narrow red returns on the plastered wall at No. 20.
    pane(m,0,.421,.016,w,2.411,0x984932,7,w/3.2,1.12)
    for(let j=1;j<n;j++)pane(m,w*(j/n-.5),2.848,.018,.193,H-2.946,0xb16450,7)
    for(let k=1;k<N;k++)pane(m,0,k*step+.191,.023,w,.286,0xc69180,7,w/3,.18)
  }
  if(front&&osm===90442539){
    const u=w*.289
    pane(m,u,y+2.344,.271,w*.241,.186,0x456d41)
    pane(m,u,y+2.531,.268,w*.241,.042,0x9ca78a)
  }
  if(tier){
    for(let j=1;j<N;j++)pane(m,0,j*step,.018,w,.059,0xe4ddca)
    for(let j=1;j<n;j+=2)pane(m,w*(j/n-.5),0,.017,.041,H,0xe4ddca)
  }
  if(modern||med){
    for(let j=0;j<w-.2;j+=.476)m.box(j+.118-w*.5,H-.349,.089,.136,.261,.227,c)
    cap(m,0,H-.056,.026,w+.08,.445,cream)
    if(modern){
     pane(m,0,-.209,.033,w,3.407,0x705046,7,w/3.9,.94)
     cap(m,0,3.307,.087,w+.06,.519)
    }
  }
  if(osm===133035134&&i===0){
    // Narrow end towards Bolnichnaya. The dormer has its own dark rake.
    for(let s of [-1,1])pane(m,s*w*.414,.468,.033,.247,H-.484,0xd3d6d3)
    for(let q=0;q<3;q++){
      const Y=.961+q*step
      windowAt(m,0,Y,.053,1.435,1.628,2+q,chalk,31)
      for(let j=1;j<=2;j++)pane(m,0,Y+j*.531,.118,1.398,.041,chalk)
    }
    cap(m,0,3.151,.053,w,.236,0xc3c6c6)
    pane(m,0,H,.034,1.762,1.282,0x795044)
    windowAt(m,0,H+.193,.049,1.253,.971,2,cream,31)
    m.tri([-1,H+1.275,.033],[1,H+1.275,.033],[0,H+1.946,.033],0x725046)
    for(let s of [-1,1]){
      m.quad([0,H+1.946,.11],[s,H+1.245,.11],[s,H+1.245,-1.481],[0,H+1.946,-1.481],0x8d4533,25)
      m.beam([s,H+1.245,.127],[0,H+1.946,.127],.091,steel)
      m.quad([s*.878,H,.034],[s*.878,H+1.324,.034],[s*.878,H+1.324,-1.48],[s*.878,H,-1.48],0x825949)
    }
    return
  }
  const pitch=w/n
  for(let j=0;j<n;j++){
   const X=pitch*(j+.5)-w/2
   const bay=modern&&(j%4===1||j%4===2),can=L&&osm!==144329641&&!(med||brick||link||style==='office'||style==='ochre'||style==='clinicblock'||style==='villa')&&pitch>1.59
   const hasDoor=front&&!shopfront&&j===floor(n/2)
   if(bay)m.box(X,H*.5+1.382,.167,pitch,H-3.403,.454,0xd7b594,6)
   if(bay&&front&&osm===152625436&&j%4===1)continue
   if(hasDoor){
     const u=base(X)
     door(m,X,u,.048,brick?0x8c4334:0x764133,modern||slab)
     if(osm===77691335||osm===102953154)canopy(m,X,u,12,2.34)
     else if(osm===144329641){
       for(const s of [-1,1]){
         m.box(X+s*.979,u+1.347,.274,.332,2.669,.591,0x9b4931,7)
         m.quad([X+s*1.268,u+2.626,.655],[X,u+4.021,.655],
                [X,u+4.021,.02],[X+s*1.268,u+2.626,.02],steel,25)
         m.beam([X+s*1.268,u+2.626,.67],[X,u+4.021,.67],.089,0x453731)
       }
       m.tri([X-1.153,u+2.595,.554],[X+1.153,u+2.595,.554],[X,u+3.921,.554],col,7)
       pane(m,X,u+2.317,.568,1.627,.291,0x6a372a)
       for(let j=0;j<12;j++){
         const pt=k=>[X+.826*cos(k*PI/12),u+2.372+.635*sin(k*PI/12),.573]
         m.tri([X,u+2.372,.573],pt(j),pt(j+1),0x6a372a)
       }
     }
     else cap(m,X,u+2.694,.33,min(2.124,pitch),.837,steel)
     if(e.number&&X+1.281<w/2)m.address(0,X+.989,u+2.113,.129,.406,.244,e.number)
     if(brick)for(let s of [-1,1]){
       m.beam([X+s*.872,u+1.029,.401],[X+s*.872,u+.852,.978],.047,steel)
       m.beam([X+s*.872,u+.852,.978],[X+s*.872,u,.978],.047,steel)
     }
   }
   for(let k=hasDoor||shopfront||link&&i===3?1:0;k<N;k++){
    if(end&&tier&&k===0&&j!==0)continue
    if(style==='passage'&&front&&k===0&&Math.abs(X-w*.247)<1.9)continue
    const Y=.831+k*step,idx=osm+j+7*k
    const cab=can&&k>0&&(slab?j===1||j===n-1:(j+(i%2))%4===1)&&!bay
    const width=min(2.113,pitch*(style==='office'?.711:j%3===0?.533:.63)),h=min(step-.856,med||osm===144329641?1.941:1.403)
    windowAt(m,X,Y,bay?.424:.055,width,h,idx,med?cream:chalk,med?32:16,osm===95935553&&!k)
    if(osm===102953153){
      pane(m,X,Y+h*.69,.131,width,.051,0x413837)
      pane(m,X,Y,.134,.061,h,0x413837)
      for(const s of [-1,1])pane(m,X+s*(width*.5+.047),Y-.079,.121,.064,h+.16,0xd4d7d4)
    }
    if(style==='infirmary'){
       if(!k)pane(m,X,.19,.018,pitch,.597,0x875756,37,pitch*.45,.67)
       for(let q=0;q<5;q++)pane(m,X,Y+h+.287+q*.072,.104,pitch,.023,0xb97e58)
     }
     if(med||osm===144329641){
     const P=(u,r)=>[X+sin(u)*(width/2+r),Y+h-.072+cos(u)*(.222+r),.135]
     for(let q=-4;q<4;q++){
       const a=q*PI/8,b=a+PI/8
       m.quad(P(a,.027),P(b,.027),P(b,.168),P(a,.168),tint(col,q%2?1.23:.98))
     }
    }
    if(cab){
      const lining=front&&osm===90307973?k===1?0x864941:k===2?0x93bac0:chalk:
       front&&osm===133035094?k===1?0xe4ddca:0xaa6745:
       front&&osm===133035096?k===1?0xe3e1d8:0xb0a76e:(k+j)%4?c:steel
      balcony(m,X,Y-.803,pitch*.942,lining,k*2+j)
      if(front&&osm===90307973&&k===2)pane(m,X,Y-.626,.726,pitch*.879,.474,0x83aabc)
      if(front&&(osm===133035094||osm===133035096)&&k===1)
        pane(m,X,Y-.636,.728,pitch*.912,.493,0xe3dbce)
    }
    if(bay&&k>0)cap(m,X,Y+1.544,.264,pitch,.578,cream)
   }
  }
  if(front&&osm===90307978){
    // Blue-green edge strip and white jambs of the narrow shop bays.
    const n=Math.round(w/1.826),d=w/n
    for(let j=1;j<n;j++){
      const x=d*(j-n*.5)
      pane(m,x,y+.276,.276,.098,2.217,0xcfcac3)
    }
    pane(m,-w*.246,y+2.372,.274,w*.329,.137,0x318e86)
    pane(m,w*.283,y+2.374,.274,w*.346,.137,0x4c6c8c)
  }
  if(L&&w>8){
   for(const s of [-1,1])m.box(s*(w/2-.157),H*.492,.075,.097,H*.97,.121,steel)
   if(front&&!modern&&!brick&&w>13)ac(m,w*.224,5.251,.112)
  }
 }
 function depot(m,{i,w,y,H,front,c}){
   if(i%2)pane(m,0,.444,.023,w,H-.48,0xeac079,6,w/4,1)
   cap(m,0,H,.086,w+.145,.243,c)
   m.box(w/2-.157,1.75,.104,.074,3.54,.063,steel,10)
   if(i===2){
     windowAt(m,.28,1.48,.055,1.142,1.202,2,cream,29,true)
     m.box(0,H+.493,-.85,.78,.064,.62,0x5c758a,17)
   }
   if(i%2)for(let j=-1;j<2;j++){
    const x=j*2.016
    if(front&&!j)door(m,0,y,.031,0x62463b)
    else windowAt(m,x,1.29,.052,1.286,1.464,j+2,cream,16,true)
    pane(m,x,H-.027,-.106,1.136,.743,0xe9c289,6)
    windowAt(m,x,H+.1,-.068,.703,.447,3,cream,29)
    m.tri([x-.57,H+.69,-.102],[x+.57,H+.69,-.102],[x,H+1.04,-.102],c,25)
    for(let s of [-1,1]){
      m.quad([x+s*.664,H+.66,-.006],[x,H+1.11,-.006],[x,H+1.11,-2.16],[x+s*.664,H+.66,-1.34],c,25)
      m.quad([x+s*.57,H,-.10],[x+s*.57,H+.686,-.1],[x+s*.57,H+.686,-1.34],[x+s*.57,H,-1.34],0xc57f46,6)
    }
   }
 }
 function roof(m,p,rise,c,hip=false){
  const v=i=>[p[i%8],0,p[(i+1)%8]]
  const start=hypot(p[0]-p[2],p[1]-p[3])<hypot(p[4]-p[2],p[5]-p[3])?0:2
  const ends=[0,4].map(o=>{
   const a=v(start+o),b=v(start+o+2),g=[(a[0]+b[0])/2,rise,(a[2]+b[2])/2]
   if(hip){
     const q=v(start+o+4)
     g[0]+=1.859*(q[0]-b[0])/7.8;g[2]+=1.859*(q[2]-b[2])/7.8
   }
   m.tri(a,b,g,c,hip?25:6)
   return [a,g,b]
  })
  for(let i=0;i<2;i++){
   const [a,b]=ends[i],[,d,e]=ends[1-i]
   const len=hypot(e[0]-a[0],e[2]-a[2])
   m.quad(a,e,d,b,hip?c:0xcc896b,25,len*.47,1.34)
   m.beam(b,d,.187,0xd1cdc4)
  }
 }
 const heights={bolnichnaya:8.948,nursery:6.374,roller:2.942,bay:3.063,relay:3.327,shelter:8.542,village:4.635,clinic:4.021,bank:15.804,substation:3.85,kiosk:3.196,repair:3.177,
   blue:14.465,studio:3.895,fisher:3.543,link:16.671,tower:25.48,attic:3.37}
 // The long white, yellow and red residential ribbons above Moskovsky
 // form a skyline. They sit behind a separate, much lower retail strip.
 function ribbon(m,e){
  const {w,H,N,i,front,long,nBays,col,c,y,style}=e
  const gap=H/N,red=style==='russet'
  const high=e.osm===133035123,row=e.osm===133035092
  if(high)pane(m,0,-.074,.023,w,2.788,0x923f2e,11,w/3.5,1.3)
  if(!long){
   if(w>3.7){
    const blank=e.osm===133035107||high
    pane(m,0,.25,.034,w*(blank?.59:.431),H-.44,red?0xb55337:0xdfb749,11,1.3,H*.25)
    if(!blank)for(let j=1;j<N;j++)windowAt(m,-w*.238,gap*j+.946,.063,1.023,1.145,j)
    if(blank)for(let j=1;j<N;j++)pane(m,0,gap*j,.042,w,.035,0x998e7e)
   }
   return
  }
  const span=w/nBays
  const stairs=front?(row?[[9.93,'29'],[0,'31'],[-9.94,'33']]:
    [[nBays%2?0:span*.5,e.number]]):[]
  // The white staircase in the narrow court opposite Kopernika has
  // slit windows between the landings and a box over its street door.
  for(const [x,num] of stairs){
    const h=e.base(x),wall=red?0xd4b19a:0xf2eee3
    m.box(x,H*.555,.143,span*.987,H*.888,.384,wall,6,3.8)
    for(let k=1;k<N;k++)windowAt(m,x,k*gap+.757,.36,span*.59,.49,k,steel,29)
    door(m,x,h,.177,red?0x543a33:0x39464b,false,1.317)
    pane(m,x,h+2.449,.358,span*.964,.672,c,11,1,.28)
    cap(m,x,h+3.179,.413,span,1.104,steel)
    m.box(x+.859,h+1.285,.213,.176,.387,.245,lead)
    pane(m,x+.859,h+1.579,.351,.098,.047,0xe7ab61,-1)
    if(num)courtNumber(m,x-.923,h+1.845,.228,num)
  }
  for(let j=0;j<nBays;j++){
    const X=span*(j+.5-nBays/2)
    if(stairs.some(([u])=>abs(u-X)<span*.615))continue
    if(j%3===0){
     m.box(X-span*.43,H*.5,.191,span*.194,H,.626,c,11,4.52)
     cap(m,X-span*.43,H+.112,.196,span*.208,.78)
    }
    const wide=(j+(front?1:0))%3!==0,wd=span*(wide?.781:.651)
    if(wide)m.box(X,H*.528,.068,wd+.09,H*.937,.282,red?0xae7a67:row?0xd4cdc0:0xacb5b4,11,4.1)
    for(let k=0;k<N;k++){
      const Y=k*gap+.856
      if((row||e.osm===133035111)&&front&&wide){
        // Deep horizontal strips between the yellow stair pilasters.
        const x=X-.016,depth=.224
        pane(m,x,Y-.043,depth,wd+.027,1.56,0xaba8a1,11)
        pane(m,x,Y+.388,depth+.019,wd-.034,.918,0xc0c9d1,17)
        for(let l=-1;l<=1;l++)pane(m,x+l*wd*.242,Y+.386,depth+.04,.063,.939,0xeee9e1)
        pane(m,x,Y+.384,depth+.041,wd,.043,0xe9e9e3)
        pane(m,x,Y+1.314,depth+.043,wd,.062,0xe8e5d9)
        continue
      }
      if(wide){
        const open=k>1&&(j*3+k*7+i)%11<2
        if(open){
          pane(m,X,Y,.227,wd,1.54,ink)
          pane(m,X,Y+.113,.243,wd*.76,1.41,0x939b95,16)
          pane(m,X,Y+.155,.504,wd,.051,steel)
          for(let t=-3;t<=3;t++)pane(m,X+t*wd/7,Y-.086,.501,.026,.26,steel)
        }else windowAt(m,X,Y,.249,wd-.074,1.536,k+j*11,chalk,31)
        cap(m,X,Y-.142,.217,wd+.083,open?.628:.329,0x868988)
      }else windowAt(m,X,Y+.143,high?.049:.033,wd*.866,1.073,k+j)
    }
  }
  cap(m,0,H,.115,w+.121,.624,0x969da0)
  if(front)for(let f of [-.31,.31]){
   m.box(w*f,H+.369,-1.78,2.77,.838,2.335,0xacb1ac,11)
   cap(m,w*f,H+.878,-1.78,2.971,2.553,lead)
  }
 }
 // The folded tiled eaves belong to the shops at #39, not the tower.
 function eaves(m,e){
   const {w,i,y,H}=e
   if(i!==3&&i!==1){
    if(w>=3.2)for(let j=0;j<Math.ceil(w/4.2);j++)windowAt(m,(j+.5)*w/Math.ceil(w/4.2)-w/2,1.455,.041,1.56,1.32,j)
    return
   }
   const n=i===3?4:1,pitch=w/n
   for(let j=0;j<n;j++){
    const X=(j+.5)*pitch-w/2
    const name=i===1?'ESTEL':['ОПТИКА','ВЕРТИКАЛЬ  •  ДВЕРИ','Бутыль','АПТЕКА'][j]
    shop(m,X,e.base(X),.084,pitch-.09,2.184,5,0xa5532d,0x56372e,'',2,e.datum)
    m.approach(X,e.base(X)+.0625,.463,2.13,steel)
    for(let q=0;q<4;q++)windowAt(m,X+(q-1.5)*pitch*.23,3.349,.079,pitch*.217,.915,q+j,0x918271,31)
    for(const high of [false,true]){
      const B=high?H-1.383:y+2.151,h=high?1.408:1.034
      const L=X-pitch*.5+(n>1&&j===2?1.175:0),R=X+pitch*.5-(n>1&&j===1?1.175:0)
      m.quad([L,B,.654],[R,B,.654],[R,B+h,.092],[L,B+h,.092],0xe9642c,25,(R-L)*.48,h*.64)
      for(let k=1;k<6;k++){
        const f=k/6
        m.quad([L,B+h*f,.669-.562*f],[R,B+h*f,.669-.562*f],
               [R,B+h*f+.028,.669-.562*f],[L,B+h*f+.028,.669-.562*f],0x923a1f)
      }
      cap(m,(L+R)/2,B,.612,R-L,.24,0x694331)
      for(let q of [L,(L+R)*.5,R])m.beam([q,B,.67],[q,B+h,.101],.085,0xc3bbaa)
      if(!high){
        const W=min(R-L-.652,.349*name.length+.893),C=(L+R)*.5
        m.box(C,B+.55,.677,W+.156,.541,.116,0x663223)
        m.label(C,B+.55,.744,W,.497,name,'#f3ded0',j===3?'#285849':j===2?'#9c391e':'#7b371d',0,'shop')
        if(j===3)cross(m,C-W*.5-.702,B+.487,.876,.717)
      }
    }
   }
   if(n===4){
     // The brick spine rises clear of both tiled awnings. The doors are
     // recessed under the edge beside the mirrored return of the canopy.
     for(const s of [-1,1]){
       const X=1.09*s
       m.box(X,H*.511,.454,.212,H+.195,.986,0xbb5935,7,1.73)
       m.beam([X,y+.19,.903],[X,H+1.106,.201],.158,0xd46636,7)
       m.beam([X,H+.136,.704],[X,H+1.223,.232],.218,0xdf945e,25)
       m.box(X,H+1.02,.18,.343,.561,.404,0x673b2d)
     }
     m.box(0,H*.5,.34,1.914,H,.312,0x643a2c,7,3)
     windowAt(m,0,2.966,.535,1.488,2.159,4,0xc9ac8a,31)
     door(m,0,y,.532,0x9c6a43,true,1.461)
     cap(m,0,y+2.674,.839,2.042,.766,0x654130)
     for(let q=0;q<3;q++)m.tread(0,y+.045-q*.044,.883+.183*q,1.962,.089,.256,0x716966,21)
     m.address(.94,1.09,y+2.917,.977,.194,.217,'39')
     for(let side of [-1,1]){
       for(let dz of [1.01,1.395])m.box(.897*side,y+.457,dz,.043,.903,.043,lead)
       m.beam([.897*side,y+.949,.968],[.897*side,y+.876,1.464],.057,steel)
     }
   }
 }
 function cross(m,x,y,z,size){
    for(let f of [-1,1])m.box(x,y,z,f<0?size:size*.316,f>0?size:size*.316,.059,0x68e88b,-1)
    m.glow(x,y,z+.046,size*1.181,0x37a35b)
 }
 function arcade(m,e){
   const {w,H,N,front,y,i}=e
   const bays=w>16?4:3,W=w/bays
   if(i===3){
    // Leninsky 30A. Opaque tiled panels to each side of the ramp,
    // small blue slits on the central pier rather than a grid of offices.
    const bottom=y+3.066
    for(const s of [-1,1]){
     const X=s*w*.301,span=w*.394
     m.box(X,(bottom+H)*.5,.301,span,H-bottom,.648,0xd3c6a9,11)
     for(let q=0;q<8;q++){
      const step=span/8
      for(let j=0;j<14;j++){
       const h=(H-bottom)/14
       pane(m,X+(q-3.5)*step,bottom+.013+j*h,.637,step-.021,h-.025,
         tint(0xeee2be,.908+.084*cos(12*q+j*7.7)))
      }
     }
     for(let j=0;j<5;j++)pane(m,s*w*.076,bottom+1.128+j*2.519,.057,.342,.865,0x1e4d7b)
     m.box(X,y+1.516,.264,.51,3.109,.554,0xb9a382,11)
     pane(m,s*w*.107,bottom,.031,.072,H-bottom,0xa79a83)
     pane(m,s*w*.102,bottom,.026,.057,H-bottom,0xf2e5c4)
    }
    cap(m,0,H+.101,.241,w+.11,.929)
    pane(m,0,y,.043,w,3.045,0x43403b)
    pane(m,0,y,.087,W-.331,3.053,0x1e222b)
    courtNumber(m,1.112,y+2.639,.149,'30А')
    for(let q=-1;q<=1;q++)m.box(q*.638,y+.341,.261,.137,.706,.157,0xca9e31)
    return
   }
   if(i===2){
    for(let j=0;j<N;j++){
     pane(m,0,1.288+j*2.628,.024,w-.52,.796,0x485261,31,bays*2,1)
     pane(m,0,1.188+j*2.628,.098,w-.446,.123,chalk)
    }
    return
   }
   for(let j=0;j<bays;j++){
    const X=W*(j+.5-bays/2)
    // The return drops over two metres towards the yard. Keep the
    // transom level and step the granite base under each pair of lights.
    const bottom=sillGrade(m,X,.104,W,e.datum)
    const foot=min(e.base(X-W/2),e.base(X+W/2))-.24
    const entry=front&&j===1
    const sill=entry?sillGrade(m,X+W*.25,.45,2.1,e.datum):bottom
    m.box(X-W/2+.116,(H+foot)/2,.306,.48,H-foot,.685,0xdedbc8,11,3.27)
    for(let k=1;k<N;k++){
     const Y=2.647*k+.442
     pane(m,X,Y,.043,W-.115,2.513,0x8c9395,11,1.4,1)
     pane(m,X,Y+.165,.081,W-.312,1.981,0xafbdc4,31,2,1)
     m.box(X,Y+.02,.13,W,.353,.437,0xb7b0a7)
     if(j===0&&k%2)ac(m,X+.689,Y+1.115,.141)
    }
    pane(m,X,foot,.067,W-.46,sill-foot+.15,0x686661,21,W*.46,1)
    shop(m,X,sill,.084,W-.49,2.17-sill,2,0xa49475,lead,'',entry?1:-1)
    const span=entry?(W-.49)*.5:W-.49
    m.box(X-(entry?span*.5:0),sill+.168,.168,span,.121,.211,0x857f73,21)
   }
   cap(m,0,H+.101,.241,w+.11,.929)
 }
 function accent(m,e){
  const {style,w,i,front,osm,H,N,nBays,long,c}=e
  if(style==='office'){
   const f=(H-.392)/N
   for(let j=1;j<N;j++)pane(m,0,j*f+.103,.032,w,.48,c,11,Math.ceil(w/1.82),.3)
   if(w>6)cap(m,0,H-.254,.064,w+.14,.334)
   if(front&&w>=8){
    const x=-(w/nBays)*.79
    pane(m,x,0,.033,.229,H,c)
    pane(m,-x,0,.033,.229,H,c)
   }
  }
  if(style==='classic'){
   if(osm===144329641){
     for(const k of [.397,2.913,H-.128])cap(m,0,k,.033,w+.03,.363,0x513b33)
     for(let q=1;q<=5;q++)pane(m,0,.496+q*.412,.034,w,.053,0x473431)
     for(let j=0;j<Math.ceil(w/.281);j++)pane(m,j*.281-w*.5+.108,H-.327,.086,.128,.187,0x773b28)
     return
   }
   for(const k of [.31,2.911,H-.111])cap(m,0,k,.033,w+.03,.363,cream)
   for(let q=1;q<=8;q++)pane(m,0,q*.283,.032,w,.025,0x855446)
   for(const s of [-1,1])for(let q=0;q<7;q++)m.box(s*(w/2-.133),q*.369+.179,.031,.34,.312,.206,0xd18c6c)
  }
  if(style==='passage'&&front){
   const X=.247*w
   m.box(X,1.56,.158,2.341,3.126,.04,0x1b1a19)
   pane(m,X,0,.196,1.841,2.763,0x101215)
   m.box(X,2.964,.2,2.475,.271,.494,0x655f59,6)
   for(let s of [-1,1])m.box(X+s*.991,1.36,.259,.157,2.728,.39,0x5e5952,6)
   for(let j=0;j<2;j++)m.beam([X+(j-.5)*1.793,2.72,.286],[X+(j-.5)*.546,2.12,.286],.061,0x535553)
  }
  if(style==='ochre'){
   m.box(0,2.847,.091,w,.062,.141,0x6a462c)
   cap(m,0,H-.161,.146,w,.279,0x654e3b)
   for(let s of [-1,1])m.box(s*(w/2-.13),1.676,.16,.099,3.429,.163,0x7d654a)
  }
  if(osm===133035134&&long){
    cap(m,0,3.021,.067,w,.334,0xc1c5c6)
    for(const s of [-1,1])m.box(s*(w/2-.166),H*.483,.087,.319,H*.969,.351,0xd9d8d2,6)
    return
  }
  if(style==='schoolhouse'&&long&&osm!==152625437){
    cap(m,0,3.021,.067,w,.334,0xbd9074)
    for(const s of [-1,1])m.box(s*(w/2-.166),H*.483,.087,.319,H*.969,.351,0x945036,7,3)
  }
 }
 // The arched lettering above Leninsky's jewellery pavilion is on the outside
 // of the green cornice. Bend one strip of the sign atlas over the fanlight.
 function amber(m,{w,front,i,text,c,col,y}){
   if(!front){
     if(i!==0)shop(m,0,y,.041,w-.032,2.38,3,c,lead)
     return
   }
   shop(m,0,y,.061,w-.048,2.422,8,c,0x806746,'',3)
   pane(m,0,y+2.921,.323,w-.024,.22,0xe9c291)
   pane(m,0,y+2.889,.337,w-.026,.043,0xa6824c)
   for(let j=0;j<8;j++){
      if(j===3)continue
      const x=w*((j+.5)/8-.5)
      for(const s of [-1,1])pane(m,x+s*w*.046,y+.285,.164,.042,2.061,0xb98c4c)
      pane(m,x,y+.31,.164,w*.092,.044,0xb98c4c)
      pane(m,x,y+2.306,.164,w*.092,.043,0xb98c4c)
   }
   const Y=y+3.073,F=(j,k,z)=>[w*(j/24-.5)*(.408+k*.093),Y+(.98+k*.603)*sin(PI*j/24),z]
   const tile=atlas.label(text,'#ffcb64','#19533f','glass',10)
   const [id,v,V,u,U]=Array.isArray(tile)?tile:[tile,0,1,0,1]
   const point=(j,k)=>m.point(F(j,k,.369),0xffffff,id,mix(u,U,j/24),k?v:V)
   for(let j=0;j<24;j++){
      const a=F(j,0,.345),b=F(j+1,0,.345)
      m.tri([0,Y,.345],b,a,ink)
      if(j%3===0)m.beam([0,Y,.36],a,.033,0x987749)
      if(j%4===0)m.beam(a,F(j+4,0,.345),.047,0xc2a674)
      m.beam(F(j,1,.367),F(j+1,1,.367),.089,0xbdbfaa)
      m.quad(F(j,1,.366),F(j+1,1,.366),F(j+1,1,-.169),F(j,1,-.169),c)
      point(j,0);point(j+1,0);point(j+1,1);point(j,0);point(j+1,1);point(j,1)
   }
   for(let q=-4;q<=4;q++){
      const x=q*w/8
      m.box(x,y+1.236,.212,.064,2.47,.179,0x8c7041)
      if(q!==-1&&q!==0)cap(m,x,y+1.087,.174,.439,.159,0x93724b)
   }
 }
 function works(m,e){
   const {w,H,N,y,front,c,nBays}=e
   if(!front){
     if(e.i===2)flats(m,e)
     else for(let j=1;j<=N;j++)windowAt(m,-w*.264,H*j/N-1.742,.038,1.606,1.23,j)
     return
   }
   const W=.686*w,P=W/nBays
   m.box(.077*w,H/2,.12,W,H,.199,steel,11,3.8)
   for(let j=0;j<nBays;j++){
     const x=.077*w+(j+.5-nBays/2)*P
     for(let q=0;q<N;q++){
       if(!q&&j===floor(nBays/2))door(m,x,y,.25,steel,true)
       else windowAt(m,x,H*q/N+.354,.25,P-.16,H/N-.542,j+q*7,lead,31)
     }
     m.box(x-P/2,H/2,.361,.109,H,.332,c)
   }
   cap(m,0,H,.166,w+.22,.566,steel)
   cap(m,.077*w,3.033,.252,W,.837,lead)
   m.label(.077*w,H*.555,.584,W*.994,.526,'ОАО  ПЕРВЫЙ  ХЛЕБОЗАВОД','#8e2318','#d4c7a8')
   m.box(-w*.211,H+.728,-1.7,1.47,1.526,1.8,0xb3a38c,21)
   cap(m,-w*.211,H+1.543,-1.7,1.515,1.932)
 }
 function village(m,e){
   const {w,y,H,c,front,long,text}=e
   cap(m,0,H-.024,.125,w+.24,.406,0x7d685e)
   if(!long){
     windowAt(m,w*.177,y+.86,.052,1.469,1.419,0)
     return
   }
   for(let j=0;j<4;j++){
     const x=w*(j-1.5)/4
     if(front&&j===2)door(m,x,y,.056,steel,true)
     else windowAt(m,x,y+.765,.069,1.585,1.586,j)
     windowAt(m,x,H-1.317,.088,.999,.988,19+j)
   }
   if(front){
     cap(m,w*.125,y+2.493,.35,2.1,1.021,c)
     m.label(w*.125,y+2.781,.214,2.503,.393,text,'#ffe9c9','#7d4027')
   }
 }
 // The long laboratory wing changes colour around the corner. The moulded
 // window heads on Barnaulskaya belong to the older red brick building.
 function diagnostic(m,e){
   const {w,i,H,y,front,long,nBays,c}=e
   const retail=front&&w>22
   if(!retail)flats(m,e)
   if(w<3)return
   if(retail){
     const n=nBays,W=w/n,X=w*.215
     for(let j=0;j<n;j++){
       const x=(j+.5-n*.5)*W
       for(let q=1;q<4;q++)windowAt(m,x,H*q*.25+.58,.038,W*.627,1.375,j+q*7)
     }
     pane(m,0,y,.054,w,2.978,c,6,9,1)
     shop(m,0,y,.115,w*.313,2.371,7,0x378776,steel,'КРАСНАЯ ЦЕНА',3)
     for(const s of [-1,1]){
       for(let q=0;q<4;q++)windowAt(m,s*w*(.211+q*.079),y+.51,.091,W*.81,1.624,q+4,steel,32,true)
       m.box(s*X,y+2.736,.317,1.383,.873,.694,0x647b8a,10)
       m.box(s*X,y+2.741,.669,1.151,.648,.061,0xb4e4dd)
     }
   }else if(w>6.04){
     const n=long?nBays:Math.max(1,floor(w/2.87))
     for(let q=0;q<n;q++){
       const X=(q+.5-n*.5)*w/n
       if(q%3===0)ac(m,X+.31,3.027,.199)
       if(q%3===2){
         m.box(X,1.543,.186,1.945,1.61,.111,0x87837d,10)
         for(let j=0;j<20;j++)pane(m,X,.807+j*.077,.25,1.951,.017,0x665c5b)
       }else{
         for(let j=0;j<8;j++)pane(m,X+(j-3.5)*.216,.633,.175,.038,1.897,0x555458)
         for(let r of [.732,2.399])pane(m,X,r,.184,1.607,.034,steel)
       }
     }
   }
 }
 function courts(m,e){
   const {H,i,w,y,nBays,c,col}=e
   if(i!==4&&i!==14){
     if(w>4.25)for(let q=1;q<7;q++)windowAt(m,-.16*w,H*q/7+.508,.047,1.652,1.601,q+9,steel)
     return
   }
   const W=w*.789,h=H/7
   m.box(0,H/2+h/2,.281,W,H-h,.48,0xb0aead,11,7)
   for(let q=1;q<7;q++){
     for(let j=0;j<nBays;j++){
       const X=(j+.5-nBays/2)*W/nBays
       windowAt(m,X,h*q+.49,.566,W/nBays-.088,1.218,q*3+j,steel,31)
       if(q<3&&j%3===1)ac(m,X,h*q+.258,.673)
     }
     cap(m,0,h*q+.07,.579,W,.216,0x959394)
   }
   for(let s of [-1,1]){
     m.box(s*w*.456,H*.498,.242,w*.096,H,.683,0xbdb9b2,11,5)
     for(let j=1;j<=3;j++){
       const X=s*W*.136*j
       windowAt(m,X,y+.31,.055,1.118,2.126,j,lead,31,true)
       m.beam([X,y,.18],[X,h+.12,.877],.225,0xbabcbb)
     }
   }
   door(m,0,y,.162,0x865030,true)
   cap(m,0,y+2.686,.448,2.14,1.172,lead)
   m.address(.103,1.46,y+1.863,.206,.574,.291,'5А')
   cap(m,0,H,.291,w+.091,.806,c)
   if(i===14)for(let s of [-1,1]){
     const x=s*W*.34
     m.box(x,H+1.137,-.595,.066,2.4,.066,steel)
     for(let j=-1;j<3;j++)m.box(x,H+1.789+j*.145,-.595,1.056,.023,.021,steel)
   }
 }
 function villa(m,e){
   const {w,y,H,N,front,long}=e
   if(!front&&!long){flats(m,e);return}
   const floorH=H/3
   for(let s of [-1,1]){
     m.box(s*w*.445,H*.503,.336,w*.111,H+.21,.686,0xe3c7ac,6,2)
     m.box(s*w*.387,H*.497,.719,.091,H,.124,0x7d4739)
   }
   for(let q=0;q<3;q++){
     const Y=q*floorH
     for(let s of [-1,1]){
       const x=s*w*.18
       pane(m,x,Y,.062,w*.356,floorH-.042,s===1?0xcf9c54:0xedbc83,6)
       if(!q&&front&&s===1)door(m,x,y,.149,0x704734,true)
       else windowAt(m,x,Y+.702,.093,w*.268,1.554,3*q+s+1,0x5d4034)
     }
     cap(m,0,Y+floorH+.028,.225,w*.754,.534,cream)
   }
 }
 function canopy(m,x,y,n,w){
   for(let j=0;j<n;j++){
     const a=PI*j/n,b=PI*(j+1)/n,X=t=>[x-.5*w*cos(t),y+2.43+.638*sin(t)]
     const [u,h]=X(a),[v,H]=X(b)
     m.quad([u,h,.091],[v,H,.091],[v,H,1.372],[u,h,1.372],0x8c8672,11)
     m.beam([u,h,1.385],[v,H,1.385],.052,steel)
   }
   for(let s of [-1,1])m.beam([x+s*w*.5,y+1.62,.066],[x+s*w*.5,y+2.411,1.348],.056,steel)
 }
 // The long wings face each other across two deep recesses. #87 has a
 // separate hipped roof on each wing and a lower connecting ridge.
 function nurseryRoof(m,p){
   const wing=(a,b,c,d,h)=>roof(m,[a,b,c,d].flatMap(j=>p.slice(j*2,j*2+2)),h,0x964f42,true)
   wing(10,11,0,1,1.3);wing(6,3,4,5,1.3);wing(9,2,3,8,.93)
   for(const j of [1,5,7,10]){
     const x=p[2*j]+(j===10||j===7?1.52:-1.64),z=p[2*j+1]+(j===1||j===7?-2.28:-3.29)
     m.box(x,.95,z,.364,1.91,.413,0x855047,7)
     cap(m,x,1.963,z,.47,.51)
   }
 }
 function nursery(m,{w,i,y,H,front,osm,number,col}){
   const blue=osm===89634558, throat=i===2||i===8
   const frame=0xeee9dd,fascia=blue?0x437276:0xae8057
   pane(m,0,-.17,.029,w,.749,blue?0x3e6669:0x9e593c,21,w/2.5,.4)
   if(!blue&&!throat)pane(m,0,.574,.018,w,H-.592,0xe2d6be,6,w/4,1.591)
   cap(m,0,H,.044,w+.11,.47,blue?0x463c39:0x858d90)
   if(throat&&!front&&blue)return
   const n=front?(blue?7:3):throat?2:w>13?blue?7:6:w>8?3:2
   const pitch=w/n,dark=blue?0x365256:0x6a4832
   for(let j=0;j<n;j++){
     const x=pitch*(j+.5-n*.5),entrance=front&&j===floor(n/2)
     if(entrance){
       door(m,x,y,.048,dark,true,1.247)
       cap(m,x,y+2.687,.36,2.185,1.09,fascia)
       m.address(0,x+.932,y+1.822,.151,.483,.318,number,'#f3f5ec','#293d61')
       for(const s of [-1,1])m.beam([x+s*.91,y+2.16,.071],[x+s*.91,y+2.57,.82],.039,lead)
     }
     for(let q=entrance?1:0;q<2;q++){
       const Y=.79+3.014*q,W=pitch*(blue?.657:throat?.453:.78)
       windowAt(m,x,Y,.049,W,1.784,i+j+q*7,frame,blue?31:32)
       if(!blue&&!throat)for(const d of [-.35,0,.35])pane(m,x+d*W,Y,.124,.044,1.79,frame)
     }
   }
   if(w>6)for(const s of [-1,1]){
     const x=s*(w/2-.155)
     m.box(x,H/2,.112,.084,H,.093,steel)
     m.beam([x,.32,.11],[x,.08,.366],.11,steel)
   }
   if(!blue&&i===5){
     foundationShrubs(m,-w*.264,y,.433,4,.639,1.568)
     foundationShrubs(m,w*.268,y,.433,4,.639,1.173)
   }
   if(blue&&front){
     foundationShrubs(m,-w*.317,y,.457,6,.692,1.002)
     // Steel fire escape and landing outside the first-floor door.
     const x=w*.346
     cap(m,x,3.825,.557,1.639,1.122,lead)
     // Both flights and their rails share the same pitch down to the paving.
     for(let j=0;j<20;j++){
       const u=x-.774-j*.149,h=3.761-(j+1)*(3.761-y)/20
       m.box(u,h,.678,.169,.054,.911,steel)
       if(j%4===0)m.box(u,h+.416,1.12,.041,.832,.042,lead)
     }
     for(const z of [.224,1.12]){
       m.beam([x-.721,3.712,z],[x-3.661,y-.051,z],.081,lead)
       m.beam([x-.721,4.583,z],[x-3.661,y+.853,z],.058,steel)
     }
     for(let d=-2;d<=2;d++)m.box(x+d*.385,4.216,1.091,.033,.867,.033,lead)
     m.box(x,4.623,1.091,1.562,.049,.049,lead)
   }
 }
 // Street-facing service details remain shallow, so the shell still follows
 // the survey contour along narrow paths behind shops and garages.
 function yardService(m,e){
   const {w,H,y,col,c,i,front,style,osm,nBays}=e
   const bunker=style==='shelter',roller=style==='roller',sub=style==='relay'
   if(bunker){
     // Hochbunker, looking north from the courtyard. The tall offset
     // stair tower and the continuous lean-to have different eave lines.
     cap(m,0,H-.109,.067,w+.109,.369,0x645348)
     if(!front)return
     const tower=-w/2+1.251
     m.box(tower,H*.684,-.631,2.512,H*1.382,2.023,0xbba996,6,3.512)
     cap(m,tower,H*1.384,-.637,2.714,2.322,0x695a4b)
     m.guard(tower,.208,2.512,.441,H)
     ac(m,tower-.925,3.391,.366)
     pane(m,tower,y,.409,1.015,2.164,ink)
     pane(m,tower,y+.04,.421,.875,2.016,0xa94932,10)
     m.box(tower+.29,y+1.137,.481,.141,.032,.073,lead)
     m.tread(tower,y+.084,.656,1.328,.168,.583,steel,21)
     m.approach(tower,y+.168,.9475,1.328,steel)
     for(let k=0;k<4;k++){
       const x=1.255+(k-1.5)*1.937
       const pt=j=>[x+.163*cos(PI*j/6),H-1.322+.163*sin(PI*j/6),.046]
       for(let j=0;j<12;j++)m.tri(pt(j),pt(j+1),[x,H-1.322,.088],j<6?0xd4ccbf:0x786f63)
     }
     for(let x of [-1.273,2.631])pane(m,x,H-3.045,.061,.099,.156,ink)
     // Deep canopy over three red shutters, with two concrete props.
     m.quad([-2.626,3.763,.017],[5.16,3.763,.017],[5.16,3.128,1.832],[-2.626,3.128,1.832],0xb8b3ab,3,2.83,1)
     m.box(1.267,3.068,1.817,7.83,.148,.142,0x654e41,10)
     for(let x of [-2.121,4.728]){
       m.box(x,1.474,1.472,.279,3.322,.257,0x908679,21)
       m.guard(x,1.472,.279,.257,3.22)
       m.beam([x,3.661,.012],[x,3.054,1.842],.163,0x554539)
     }
     pane(m,.882,y+.419,.06,4.826,2.303,0x62544b)
     for(let x of [-.792,.903,2.598]){
       pane(m,x,y+.429,.077,1.533,2.218,0xa64534,10)
       if(x>0)pane(m,x,y+1.109,.099,1.009,1.103,0x4b332e,23)
       m.box(x-.602,y+1.452,.123,.204,.062,.1,ink)
     }
     pane(m,1.794,y+1.431,.152,.358,.641,0xf7ba4f)
     m.tread(.887,y+.228,.479,4.811,.456,.994,0x72695f,21)
     m.approach(.887,y+.152,1.7075,5.179,steel)
     for(let j=1;j<=2;j++)m.tread(.887,y+j*.076,1.886-j*.363,5.363-j*.184,j*.152,.369,0x72695f,21)
     return
   }
   const iron=0x42454a
   if(!front){
     if((sub||w>6)&&i%2===0)for(let q=0;q<2;q++)pane(m,w*(q-.5)*.443,2.14,.056,w*.218,.538,iron,23)
     return
   }
   const slot=w/nBays
   for(let j=0;j<nBays;j++){
     const x=slot*(j+.5-nBays/2),W=slot-.283,h=H-(sub?.56:.399),C=tint(c,1-j%3*.081)
     m.box(x,y+h/2,.037,W,h,.144,0x363339,10)
     if(roller){
       const n=floor(h/.103)
       pane(m,x,y+.062,.118,W-.138,h-.102,C,10)
       for(let l=0;l<n;l++)pane(m,x,y+.056+l*.103,.131,W-.164,.014,tint(C,1.45))
       cap(m,x,y+h+.166,.113,W+.052,.295,iron)
       m.box(x,y+.156,.158,.326,.047,.046,steel)
     }else{
       for(let s of [-1,1]){
         pane(m,x+s*W*.239,y+.037,.123,W*.462,h-.083,C,10)
         for(const level of [.41,h-.53])m.box(x+s*W*.437,y+level,.154,.242,.067,.079,iron)
       }
       if(sub){
          for(let l=0;l<7;l++)pane(m,x,y+h-.61+.061*l,.136,W-.431,.027,iron)
          m.tri([x-.17,y+1.671,.14],[x+.17,y+1.671,.14],[x,y+1.956,.14],0xe9c543)
          pane(m,x,y+1.73,.148,.018,.106,ink)
       }
       m.box(x+.111,y+1.202,.185,.049,.286,.082,iron)
     }
   }
   if(osm===1322493664)for(const s of [-1,1])m.box(s*(w/2-.07),H/2,.084,.173,H,.241,0x624139,7)
 }
 // Bolnichnaya 4. The central ribbon is interrupted by the stair landings.
 function standards(m,{front,long,w,H,y}){
   const rose=0xc57480,dark=0x8c435d
   pane(m,0,.395,.026,w,2.537,rose,6,w/4,.72)
   pane(m,0,.086,.031,w,.322,0x80645b,21,w/4,.3)
   pane(m,0,.414,.034,w,.035,0xf1d1b4)
   for(const side of [-1,1]){
     const x=side*(w*.5-.122)
     pane(m,x,.206,.038,.238,2.716,0xe8c496)
     pane(m,x,2.861,.063,.269,.132,cream)
   }
   pane(m,0,2.866,.056,w,.091,cream)
   cap(m,0,H,.073,w+.126,.421,lead)
   const n=long?5:3,step=(w-.827)/n
   for(let j=0;j<n;j++){
     const x=step*(j+.5-n/2)
     if(front&&j===2)continue
     for(let k=0;k<4;k++){
       windowAt(m,x,.974+k*2.581,.08,min(1.592,step*.73),1.427,j+k*4,chalk,k?30:32)
       if(!k)for(let t=0;t<16;t++)pane(m,x,.998+t*.089,.152,1.542,.061,0xbfb8ab)
     }
     for(let s of [-1,1])pane(m,x+s*.334,.141,.062,.519,.277,lead,23)
   }
   if(!front)return
   pane(m,0,.417,.108,2.346,H-.663,dark,6,.83,2)
   for(let k=1;k<=3;k++)windowAt(m,0,.237+2.581*k,.174,.973,2.332,k,chalk,31)
   for(let x of [-1.079,1.079])m.box(x,5.58,.193,.126,H-.466,.266,dark,6)
   door(m,0,y,.229,chalk,true,1.367)
   cap(m,0,y+2.701,.578,2.726,1.295,0x344f77)
   for(const q of [-1,1]){
     m.beam([q*1.229,y+2.366,.091],[q*1.229,y+2.571,.534],.062,steel)
     pane(m,q*1.122,y+2.681,.612,.137,.064,0x8ba9bc)
   }
   pane(m,0,y+2.717,.593,2.717,.032,0x8aa6bd)
   m.label(1.53,y+1.692,.137,.726,.339,'ЦСМ','#dadde7','#284b7e')
   for(const [x,h] of [[-1.534,4.671],[1.566,3.396],[1.637,5.818],[1.637,7.284],[.752,10.006]])ac(m,x,h,abs(x)<1?.183:.007)
   for(let x of [-3.45,0,3.45]){
      m.box(x,H+.734,-1.842,1.107,1.556,1.937,0x734843,6)
      windowAt(m,x,H+.348,-.859,.806,.906,1,chalk,31)
      cap(m,x,H+1.568,-1.76,1.294,2.361,lead)
   }
 }
 // The two sections behind Bolnichnaya, the grey blocks on Proletarskaya
 // and the brick walk-up on Wagner share stairs but not cladding or roofs.
 function stairFlats(m,e){
   const {w,H,N,i,front,osm,y,base,col,c,nBays,long,number}=e
   const bol=osm===77691336||osm===77691337,star=osm===90307979,cosmic=osm===90446018
   const level=(H-.36)/N
   cap(m,0,H-.075,.063,w+.077,.368,star?lead:steel)
   pane(m,0,-.157,.034,w,.915,bol?0xc0ad9a:0x736b65,21,w/2.5,.67)
   if(!long){
     for(let q=0;q<N;q++)windowAt(m,w*(star?.078:-.132),.913+level*q,.049,1.08,1.305,q+1)
     for(let j=0;j<2;j++)pane(m,w*(j-.5)*.49,.239,.048,.671,.307,ink,23)
     return
   }
   const pitch=w/nBays
   const section=bol?4:star?4:5
   for(let j=0;j<nBays;j++){
     const x=pitch*(j+.5-nBays/2)
     const landing=front&&j%section===floor(section/2)
     const bay=!landing&&(front?j%section===0:j%section===1||star&&j%section===2)
     const optician=star&&front&&j>=1&&j<=3
     if(optician&&j===2){
       const g=base(x),w=pitch*3-.057
       m.box(x,g+1.46,.159,w,2.963,.361,0xb78778,21)
       door(m,x,g+.272,.346,lead,true,1.462)
       for(let s of [-1,1]){
         const X=x+s*pitch
         pane(m,X,g+.368,.353,pitch-.395,2.292,lead)
         pane(m,X,g+.426,.372,pitch-.519,2.167,0xd1dad9,33)
         for(let j=-3;j<=3;j++)m.box(X+j*.259,g+.582,1.023,.024,.674,.026,lead)
         m.box(X,g+.913,1.023,1.714,.041,.045,lead)
         m.guard(X,1.023,1.714,.045,1.04)
       }
       m.tread(x,g+.139,.658,w,.278,.814,steel,21)
       m.tread(x,g+.069,1.218,2.286,.138,.331,steel,21)
       m.box(x,g+3.086,.339,w,.679,.38,0x3c393e)
       for(let y of [2.77,3.395])pane(m,x,g+y,.547,w,.035,0xab443c)
       m.label(x,g+3.086,.552,2.386,.547,'ОПТИКА','#efeadd','#4c4143')
     }else if(landing){
       const g=base(x)
       if(!bol)pane(m,x,.691,.027,pitch*.798,H-.824,tint(col,.83),21,.61,N*.77)
       door(m,x,g,.073,bol?0x864637:cosmic?0x415444:0x3e474b,bol,1.118)
       cap(m,x,g+2.505,.433,1.815,1.011,steel)
       m.address(0,x+.676,g+2.081,.206,.321,.229,number,'#f1e7d0','#324c64')
       for(let s of [-1,1])m.beam([x+s*.641,g+1.949,.101],[x+s*.641,g+2.396,.797],.044,lead)
     }
     for(let q=landing||optician?1:0;q<N;q++){
       const Y=.858+q*level-(landing?.421:0)
       windowAt(m,x,Y,.049,landing?.916:min(pitch*.79,1.763),landing?1.17:1.425,j+q*5+i)
       if(q&&bay)balcony(m,x,q*level+.069,pitch*.938,j%3===1?steel:c,(j*3+q+i)%13)
       if(!q&&bol)m.box(x,.799,.121,pitch*.811,.081,.224,snow)
     }
     if(star&&j%4===0)ac(m,x-.414,3.257,.072)
   }
   if(!star&&osm!==133035119){
     for(let q=1;q<N;q++)pane(m,0,.367+level*q,.019,w,.027,tint(col,.748))
     for(let j=1;j<nBays;j+=2)pane(m,pitch*(j-nBays/2),.762,.019,.027,H-.864,tint(col,.784))
   }
   if(star)for(let k=0;k<4;k++){
      const x=w*(k-1.5)*.229
      m.box(x,H+.622,-1.931,.581,1.302,.887,cream,21)
      cap(m,x,H+1.349,-1.931,.732,1.039)
   }
   for(let s of [-1,1])m.box(s*(w/2-.133),H*.492,.103,.071,H,.106,steel)
 }
 function dickens(m,{w,H,N,i,front,y,nBays,base,c}){
   if(i%2===0){
     for(let q=0;q<N;q++)windowAt(m,-.18*w,1.049+q*2.667,.062,1.633,1.31,q+2)
     pane(m,w*.284,.07,.057,.287,H-.412,c)
     return
   }
   // The south elevation along Dickens has a recessed shop row, a bank
   // of enclosed balconies and regularly spaced roof vents.
   const pitch=w/nBays
   cap(m,0,2.788,.289,w+.09,.795)
   cap(m,0,H,.073,w+.118,.383)
   for(let j=0;j<nBays;j++){
     const x=pitch*(j+.5-nBays/2),g=base(x)
     if(front&&j===4){
       door(m,x,g,.091,0x353330,true,1.078)
       pane(m,x-.94,g+.111,.103,.624,1.986,0x21201e)
       m.label(x-.94,g+1.412,.134,.562,.193,'ПИВО','#fff0b0','#302820')
       m.address(0,x+.949,g+1.136,.044,.421,.435,'25А','#e6d9cd','#504338')
     }else{
       windowAt(m,x,.75,.062,front&&j===5?1.251:1.917,1.48,j,cream,31)
       if(front&&j===5){
         m.label(x,1.66,.196,1.103,.174,'АВТОКЛЮЧИ','#ffe364','#33352e')
         for(let l=0;l<4;l++)pane(m,x,2.032+l*.066,.211,1.21,.057,0x938e82)
         pane(m,x+1.008,.807,.199,.617,1.443,0xdbaf51)
         for(let l=0;l<3;l++)for(let d of [-1,1])
           m.beam([x+.74+.174*l,1.118,.22],[x+.906+.174*l,1.118+.183*d,.22],.056,lead)
       }
     }
     if(j%2===0)m.box(x+pitch*.482,1.281,.17,.252,2.73,.454,steel,21)
     if(!front||j%3===1){
       for(let k=1;k<N;k++)windowAt(m,x,k*2.666+.79,.053,1.58,1.414,k+j)
     }else{
       m.box(x,(H+2.95)/2,.23,pitch-.052,H-3.011,.568,c,11,2.218)
       for(let k=1;k<N;k++){
         windowAt(m,x,k*2.664+.696,.529,pitch-.198,1.639,k+j,steel,32)
         m.box(x,k*2.664+.039,.351,pitch,.093,.691,cream)
       }
     }
   }
 }
 function streetShop(m,{w,H,y,front,i,c}){
   cap(m,0,H,.186,w+.135,.717,lead)
   pane(m,0,2.487,.051,w,.611,0x584532,8)
   if(!front&&i!==3)return
   for(let j=-1;j<2;j++){
     const x=j*w*.309
     if(front&&!j)door(m,0,y,.07,chalk,true,1.02)
     else{
       pane(m,x,.309,.06,1.612,1.957,c,8)
       windowAt(m,x,.458,.107,1.297,1.626,j+7,0x93643f,31)
     }
   }
   if(front){
     m.label(0,2.816,.102,2.246,.322,'ПРОДУКТЫ','#d6c596','#382e26')
     for(const x of [-1.34,1.34]){
       m.box(x,2.438,.177,.167,.276,.18,0xe9cc8a,-1)
       m.box(x,2.608,.177,.231,.093,.237,lead)
     }
   }
 }
 function bakehouse(m,e){
   const {w,H,N,i,front,y,c,long,nBays,col,osm}=e
   if(w<1.6)return
   const mill=osm===601604417,silo=osm===90307977,shed=osm===601604422
   if(osm===627387001){
     // The low wing has a pale sawtooth band, a high cornice and
     // a projecting end facing the junction of Baer and Galitskogo.
     cap(m,0,H-.18,.14,w+.1,.417,cream)
     cap(m,0,H-.688,.111,w+.096,.272,0x938570)
     flats(m,e)
     if(front)for(let k=0;k<w-.246;k+=.37)
       m.box(-w/2+k+.113,H-.913,.16,.152,.298,.188,cream)
     return
   }
   if(osm===90307980&&front){
     // North range of the bakery. Six full-height industrial openings
     // and a pair of small vents occupy the east end of the facade.
     for(let j=0;j<6;j++){
       const x=1.927+j*1.723
       pane(m,x,.846,.067,1.121,H-1.383,0x382e2b)
       pane(m,x,.976,.081,.92,H-1.657,0x4c5556,31)
       for(let y of [2.171,3.567])pane(m,x,y,.113,1.039,.078,ink)
       m.box(x,.794,.084,1.259,.117,.211,0x815041,7)
     }
     for(let j=0;j<5;j++){
       const x=-2.271-j*2.345
       for(let r=0;r<2;r++)windowAt(m,x,1.115+r*2.548,.046,1.542,1.276,r+j,steel,31)
     }
     for(let x of [-12.983,-6.654,-1.286,1.114,7.931,11.548]){
       m.box(x,H/2,.132,.096,H,.156,cream,10)
       m.box(x,H+.31,-1.575,.367,.728,.432,lead,21)
       cap(m,x,H+.748,-1.575,.443,.585)
     }
     for(let y of [1.71,3.625])pane(m,12.741,y,.076,1.832,.508,ink,23)
     cap(m,0,H,.166,w+.213,.519,cream)
     cap(m,-7.684,2.833,.627,8.921,1.51,lead)
     door(m,0,y,.073,0x4c4131)
     cap(m,0,2.764,.314,2.111,.876)
     return
   }
   const count=long||front?nBays:max(1,floor(w/3.66)),d=w/count,h=(H-.471)/N
   const frame=mill||silo?cream:steel
   if(w/d>1||w>3.1)for(let j=0;j<count;j++){
      const x=d*(j+.5-count/2)
      const entry=front&&j===floor(count/2)
      for(let k=entry?1:0;k<N;k++){
        if(shed&&!long)break
        const W=min(d*.605,silo?.795:1.482)
        const y=k*h+(shed?1.815:.761)
        const sill=osm===601604482&&!k?max(y,sillGrade(m,x,.048,W,e.datum)+.208):y
        windowAt(m,x,sill,.048,W,(shed?.704:h-1.026)+y-sill,k+j*3,frame,31)
        if(mill||silo)cap(m,x,k*h+h-.093,.111,W+.377,.24,0xab644a)
      }
      if(entry){
        door(m,x,y,.075,c,false,min(1.63,d*.629))
        cap(m,x,y+2.592,.253,min(2.15,d),.717,c)
      }
      if(d>2.42&&j)m.box(x-d/2,H*.498,.073,.198,H,.205,tint(col,.824),7)
   }
   cap(m,0,H-.061,.084,w+.12,.349,lead)
   if(silo){
     cap(m,0,H-.536,.115,w+.109,.296,0xa78766)
     for(let q=1;q<N;q++)pane(m,0,h*q,.031,w,.115,0xcd8862)
     if(front)for(let k=0;k<8;k++){
       const x=(k%4-1.5)*3.042,z=-2.538-floor(k/4)*6.284
       m.box(x,H+.348,z,.618,.716,.815,0x706967,21)
       cap(m,x,H+.756,z,.844,1.104)
     }
   }
   if(long)for(const s of [-1,1]){
     const x=s*(w/2-.136)
     m.box(x,H/2,.132,.093,H,.134,steel)
     if(silo||mill)m.box(x*.952,H/2,.112,.411,H,.212,0x903d2b,7)
   }
   if(!front)return
   if(osm===90307967||osm===601604482)for(let l=0;l<6;l++){
      const x=(l-2.5)*w/6
      m.box(x,H+.307,-1.235,.143,.719,.143,lead)
      cap(m,x,H+.697,-1.235,.331,.312)
   }
   if(mill){
     const x=-w*.335
     m.box(x,H*.553,.063,1.891,H*1.12,.353,0x924e39,7,2.26)
     for(let q=0;q<N;q++)windowAt(m,x,1.021+q*h,.256,.862,1.432,q+1,cream,31)
     cap(m,x,H*1.119,.052,2.034,.587)
     for(let j=0;j<2;j++){
       const x=-.521+j*3.624
       const v=(s,z)=>[x+s*1.813,H+(s?.04:1.352),z]
       for(let z of [.154,-9.491])m.tri(v(-1,z),v(1,z),v(0,z),col,7)
       for(let s of [-1,1]){
         m.quad(v(0,.154),v(s,.154),v(s,-9.491),v(0,-9.491),0x91452f,25,1.38,4)
         m.beam(v(0,.154),v(s,.154),.104,cream)
       }
       pane(m,x,H+.297,.197,.429,.452,lead,23)
     }
   }
 }
 // Больничная, 44. Three bays towards the street and staggered
 // landings on the return. The two concealed elevations are conjectural.
 function redClinic(m,{i,w,y,H,front}){
  const upper=5.986,red=0x9a4935,stucco=0xe6d6ba
  pane(m,0,upper,.024,w,H-upper,stucco,6,w/4.6,.68)
  for(const Y of [upper-.16,upper-.086,H-.18,H-.088])
   m.box(0,Y,.055,w+.061,.067,.117,Y<7?red:stucco,37)
  for(const s of [-1,1]){
    const x=s*(w/2-.063)
    m.box(x,H/2,.095,.073,H,.081,0x4c3b38,10)
    for(let k=0;k<15;k++)m.box(x,upper+.117+.184*k,.059,.19,.093,.069,red,37)
  }
  for(let f=0;f<3;f++){
   for(let j=0;j<3;j++){
    if(i===1&&(j===0||f===2&&j===2)||front&&f===0&&j===1)continue
    const x=(j-1)*w*.321,Y=1.006+f*2.731+(i===1&&j===2?1.417:0)
    const W=i===1?.753:1.021
    if(f===2){
     pane(m,x,Y-.138,.052,W+.268,1.739,red,37)
     for(let k=0;k<8;k++)m.box(x,Y-.05+k*.207,.063,W+.368,.091,.056,red,37)
    }
    windowAt(m,x,Y,.109,W,1.371,j+f*4,chalk)
    for(let k=-4;k<=4;k++){
      m.box(x+k*W*.126,Y+1.489-.006*k*k,.122,.123*W,.133,.105,f===2?0x914431:0xa95840,37)
    }
    if(!f&&i===0&&j!==0){
      pane(m,x,.162,.048,.946,.247,ink,23)
      m.box(x,.436,.087,1.09,.098,.159,red,37)
    }
   }
  }
  if(front)door(m,0,y,.041,0x704638,true,1.12)
  if(i===0)m.address(0,w*.407,2.483,.136,.48,.263,'44')
 }
 function model(ctx,osm,N,p,t,plan){
  const [style,face,col,nBays,c,rise=0,text='',skip=[],number='']=plan
  N=plan[9]||N
  const H=heights[style]||(['schoolhouse','infirmary'].includes(style)?3.417*N+.481:0)||(N===1?3.43:2.68*N+.34)
  const edges=[]
  ctx.corners(p,(x,z,u,v,w,b)=>{
   const a=PI+b,X=(x+u)/2,Z=(z+v)/2
   ctx.lineWall(x,z,u,v,.063,H)
   edges.push({x:X,z:Z,a,w,at:(d,h=0)=>[X+cos(a)*d+sin(a)*h,Z-sin(a)*d+cos(a)*h]})
  },true)
  const length=max(...edges.map(e=>e.w)),f=edges[face]
  if(style==='eaves'){
    // At Moskovsky 39 the glass and brick piers stand proud of the OSM
    // footprint. Sweep the lens against the same entrance as the walker.
    ctx.lineWall(...f.at(-.99,.52),...f.at(.99,.52),.204,H)
    for(const side of [-1,1])
      ctx.lineWall(...f.at(side*1.09,.06),...f.at(side*1.09,.84),.212,H)
  }
  const clinicDoor=district.doors.hospital
  const origin=style==='clinic'?relief.grade(...clinicDoor):relief.grade(f.x,f.z)
  const g=['stucco','panels','blue'].includes(style)?facadeDatum(p,origin,.534):origin
  ctx.job(f.x,f.z,m=>{
   m.at(0,0,0,H)
   if(osm===89634558){nurseryRoof(m,p);return}
   if(rise&&p.length===8){roof(m,p,rise,c,['fishhouse','flights','workshop','shelter','infirmary','classic','standards'].includes(style));return}
   const v=(a,j)=>[a[j],0,a[j+1]]
   if(t.length)for(let j=0;j<t.length;j+=6)m.tri(v(t,j),v(t,j+2),v(t,j+4),snow,3)
   else for(let j=4;j<p.length;j+=2)m.tri(v(p,0),v(p,j-2),v(p,j),snow,3)
  },false,0,g)
  const tex=['schoolhouse','bank'].includes(style)||style==='workshop'&&osm!==627387001?7:osm===133035119?37:['bolnichnaya','brick','substation','ochre','infirmary','clinicblock'].includes(style)?37:['office','tower','arcade'].includes(style)?11:6
  edges.forEach(({x,z,a,w,at},i)=>{
   const front=i===face,base=d=>relief.grade(...at(d))-g
   const y=base(0),lo=min(-.11,base(-w/2),base(w/2),y)-.391
   const long=w>=length*.73
   const dx=(clinicDoor[0]-x)*cos(a)-(clinicDoor[1]-z)*sin(a)
   const e={style,w,i,H,N,nBays,c,col,base,datum:g,y,front,long,osm,number,text,dx}
   ctx.job(x,z,m=>{
    pane(m,0,lo,0,w+.003,H-lo,col,tex,w/4.44,(H-lo)/4.44)
    pane(m,0,lo,.011,w,.445-lo,0x746b63,21,w/2,.521)
    cap(m,0,H+.071,.032,w+.039,.209)
    if(skip.includes(i))return
    const stairs=courtAxes(osm,i)
    // Keep retail bays, service arches and hand-built clinic walls.
    // On the residential return the staircase, not a mirrored balcony,
    // determines the composition of every floor.
    if(stairs.length&&(!front||!text)&&!['ribbon','blue','link','passage'].includes(style)&&
          osm!==90445996&&w>4.1&&!(front&&style==='flights')){
      const variant=style==='ochre'||osm===133035119?2:
         [133035094,133035096,133035113,90307979,90446002,90446015,90442539].includes(osm)?1:0
      courtElevation(m,{osm,axes:stairs,w,h:H,n:N,grade:base,paint:col,accent:c,variant,service:front})
      // Kopernika 8–10. Enclosed balcony beside the second landing,
      // open railings at the other end. Keep both approaches unobstructed.
      if(osm===133035108&&i===3){
        const step=(H-.39)/N
        for(const [,u,no] of stairs){
          const x=u+(no==='10'?-2.263:2.247)
          for(let j=1;j<N;j++)balcony(m,x,j*step+.069,2.127,0xe3e1d5,no==='10'?1:4)
          const b=u+(u<0?-2.468:2.227)
          foundationShrubs(m,b,base(b),.557,4,.663,.964)
        }
      }
      return
    }
    if(style==='bolnichnaya')redClinic(m,e)
    else if(style==='flights')stairFlats(m,e)
    else if(style==='standards')standards(m,e)
    else if(style==='dickens')dickens(m,e)
    else if(style==='cornerShop')streetShop(m,e)
    else if(style==='workshop')bakehouse(m,e)
    else if(style==='nursery')nursery(m,e)
    else if(['roller','relay','bay','shelter'].includes(style))yardService(m,e)
    else if(style==='courts')courts(m,e)
    else if(style==='villa')villa(m,e)
    else if(style==='clinicblock')diagnostic(m,e)
    else if(style==='amber')amber(m,e)
    else if(style==='works')works(m,e)
    else if(style==='village')village(m,e)
    else if(style==='ribbon'||style==='russet')ribbon(m,e)
    else if(style==='arcade')arcade(m,e)
    else if(style==='eaves')eaves(m,e)
    else if(style==='clinic')clinic(m,e)
    else if(style==='bank')bank(m,e)
    else if(style==='fisher')fisher(m,e)
    else if(style==='fishhouse')depot(m,e)
    else if(N===1)utility(m,e)
    else if(style==='studio'){
      // White service wall and the small dark-blue landing seen from
      // Universitetskaya. The shop window is on the other side.
      pane(m,0,.444,.019,w,.236,tint(col,.83),7)
      for(const s of [-1,1])m.box(s*(w/2-.06),H*.5,.033,.072,H,.083,tint(col,.86),10)
      if(i===3)shop(m,0,y,.057,w,2.482,2,0x5c4d43,lead,'kvSALON',-1)
      if(front){
        const x=-.296
        pane(m,x,y+.55,.026,1.28,2.22,ink)
        pane(m,x,y+.605,.034,1.19,2.119,c,10)
        m.box(x+.312,y+1.62,.061,.372,.042,.062,steel)
        m.box(x+.386,y+1.51,.115,.039,.266,.072,snow,10)
        pane(m,x+.063,y+2.01,.046,.276,.119,0xdedbc3,14)
        m.box(0,y+.278,.257,w*.923,.57,.53,c,7)
        m.flat(0,y+.57,.261,w*.934,.56,snow,3)
        for(const s of [-1,1]){
         const edge=s*.449*w,corner=x+s*.678
         for(const X of [edge,corner])m.box(X,y+1.02,.531,.036,.944,.036,lead)
         for(const level of [1.01,1.47])m.box((edge+corner)/2,y+level,.531,abs(edge-corner),.035,.035,0x3c474c)
        }
        for(let j=0;j<3;j++)m.tread(x,y+.082+j*.083,.812-.121*j,1.32,.161+.165*j,.191,steel,21)
      }
    }else{flats(m,e);accent(m,e)}
   },false,a,g)
   if(skip.includes(i))return
   if(w>3.32)ctx.job(x,z,m=>m.shadow(0,.028,.058,w*1.35,1.742),true,a)
   if(!front||['clinic','shed','substation','roller','relay','bay'].includes(style))return
   let D=0
   if(['fisher','courts','clinicblock','fishhouse'].includes(style))D=0
   else if(style==='villa')D=.18*w
   else if(style==='amber')D=-w/16
   else if(style==='village')D=w/8
   else if(style==='works')D=w*(.077+(nBays%2?0:.343/nBays))
   else if(style==='flights')D=w*(2.5/nBays-.5)
   else if(style==='studio')D=-.296
   else if(style==='eaves')D=0
   else if(style==='arcade')D=-w/16
   else if(text&&N>1)D=Math.round(w/1.826)%2?0:w/(2*Math.round(w/1.826))
   else if(N>1&&style!=='bank'||style==='attic')D=nBays%2?0:w/(2*nBays)
   else if(style==='kiosk')D=w*(.5/Math.round(w/1.53)-.5)
   else if(style==='repair')D=(floor(w/1.53/2)+.5)*w/Math.round(w/1.53)-w/2
   if(['blue','link','garage'].includes(style)||style==='repair'&&!text)return
   if(style==='flights'){
     const step=osm===90307979?4:5
     for(let q=2+step;q<nBays;q+=step)
       ctx.spot(...at(w*((q+.5)/nBays-.5),.448),'locked',undefined,a)
   }
   const [X,Z]=at(D,.448)
   if(abs(Z+436)<4.4&&((X> -447&&X< -238)||(X> -210&&X< -99)))return
   ctx.spot(X,Z,'locked',undefined,a)
  })
  if(osm===89634558){
   // The exterior stair has its own footprint, leaving the gate clear.
   const u=-f.w*.329
   ctx.lineWall(...f.at(u-.366,.534),...f.at(u+2.958,.534),1.04,3.8)
  }
  if(osm===627387002||osm===627387001||osm===89634558||osm===88700760){
   // Short lengths either side of the entrance. Leave the street and
   // pedestrian strips open. No impassable game boundary uses this fence.
   const works=osm===627387002||osm===627387001
   const off=works?1.87:osm===88700760?8.21:2.55
   const gate=works?2.135:1.415
   const x0=osm===627387002?.077*f.w:osm===627387001?f.w*.0625:0
   for(const s of [-1,1]){
     const maxD=f.w/2-.157,begin=x0+s*gate,end=s*maxD
     const n=Math.ceil(abs(end-begin)/2.69),d=(end-begin)/n
     ctx.lineWall(...f.at(begin,off),...f.at(end,off),works?.217:.082,works?1.974:1.199)
     for(let j=0;j<n;j++){
       const [x,z]=f.at(begin+d*(j+.5),off)
       ctx.job(x,z,m=>{
          const w=abs(d),red=0xb16650
          for(let k=0;k<=(j===n-1?1:0);k++){
             const X=(k-.5)*d
             if(works){
               m.box(X,.918,0,.298,2.412,.324,red,6)
               cap(m,X,2.172,0,.397,.419,0x964b39)
             }else{
               m.box(X,.489,0,.075,1.481,.075,0x2e524f,10)
               m.box(X,1.24,0,.096,.073,.096,snow)
             }
          }
          if(works){
            m.box(0,.847,0,w,2.166,.177,0xdcbd9f,6)
            cap(m,0,2.028,0,w,.252,0x8e4733)
            m.box(0,.165,0,w,.601,.232,red,6)
            for(let u=0;u<8;u++)m.tri([(u/8-.5)*w,1.902,.098],[((u+.5)/8-.5)*w,1.763,.098],[((u+1)/8-.5)*w,1.902,.098],0xefe3c9)
          }else{
            for(const h of [.189,1.047])m.box(0,h,0,w,.047,.061,0x31534e)
            for(let u=0;u<13;u++)m.box(((u+.5)/13-.5)*w,.631,0,.026,1.103,.026,0x3d5b55)
          }
       },false,f.a)
     }
   }
  }
  if(style==='clinic'){
   const [x,z,a]=clinicDoor
   const xy=(u,h)=>[x+cos(a)*u+sin(a)*h,z-sin(a)*u+cos(a)*h]
   ctx.lineWall(...xy(-2.78,.57),...xy(2.78,.57),.22,3.4)
   ctx.job(x,z,clinicEntrance,false,a)
   ctx.spot(...xy(0,.56),'enter','hospital',a)
   ctx.light(x+sin(a),2.5,z+cos(a),7,0xffcf96)
  }
 }
 return function midway(ctx,osm,k,n,p,t){
    const plan=plans[osm]
    if(!plan)return false
    model(ctx,osm,n,p,t,plan)
    return true
 }
})()
