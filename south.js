'use strict'
// South of the flyover. Door coordinates and collision edges have to be
// identical to urbanBlock. All of a building's jobs share one vertical datum.
const south=(()=>{
 const fog=0xd4d8db,ecru=0xe6e1d3,pale=0xf7f0db,green=0x488878,
       teal=0x3c7062,dark=0x242f32,steel=0x52575a,gilt=0xb08e58
 function build(ctx,id,k,n,p,t,design){
  let longest=0,front
  const frames=[]
  ctx.corners(p,(x,z,u,v,L,rot)=>{
   const a=rot+PI,C=cos(a),S=sin(a),cx=(x+u)*.5,cz=(z+v)*.5
   function at(x,d=0){return [cx+x*C+d*S,cz-x*S+d*C]}
   const f={x:cx,z:cz,L,a,at}
   if(L>longest){longest=L;front=f}
   frames.push(f)
  },true)
  const base=relief.grade(front.x,front.z),H=.34+n*(k==='white'?2.89:2.68)
  const face=(f,fn,near=false,x=0,d=0,flip=false)=>ctx.job(...f.at(x,d),fn,near,f.a+(flip?PI:0),base)
  function roof(h){
   ctx.job(front.x,front.z,m=>{
    m.at()
    const pos=(p,i)=>[p[i],h,p[i+1]]
    if(t.length)for(let i=0;i<t.length;i+=6)m.tri(pos(t,i),pos(t,i+2),pos(t,i+4),fog,3)
    else for(let j=2;j<p.length-2;j+=2)m.tri(pos(p,0),pos(p,j),pos(p,j+2),fog,3)
   },false,0,base)
  }
  ctx.corners(p,(x,z,u,v)=>ctx.lineWall(x,z,u,v,.063,H),true)
  design({ctx,id,n,H,frames,base,face,roof,front})
  // Number 34 abuts a five-storey shop block on the original longest
  // edge. Place its locked interaction outside on the avenue instead.
  const entrance=id===132690531?frames[2]:front
  ctx.spot(...entrance.at(0,.47),'locked',undefined,entrance.a)
 }
 function pane(m,x,y,d,w,h,c,t=0,U=1,V=1){
  m.quad([x-w/2,y,d],[x+w/2,y,d],[x+w/2,y+h,d],[x-w/2,y+h,d],c,t,U,V)
 }
 function gate(m,x,g,z,w,k=steel,glass=true){
  pane(m,x,g-.069,z,w+.14,2.369,dark)
  for(const s of [-1,1]){
   const X=x+s*w*.25
   pane(m,X,g+.023,z+.026,w*.5-.036,2.181,k)
   pane(m,X,g+.172,z+.047,w*.5-.181,1.929,0x84959a,glass?17:26)
   if(glass)pane(m,X,g+.886,z+.063,w*.5-.076,.092,k)
   for(let h of [.932,1.264])m.box(x+s*.104,g+h,z+.102,.038,.049,.103,gilt)
   m.box(x+s*.104,g+1.086,z+.167,.039,.368,.043,gilt)
  }
 }
 function strip(m,x,y,z,w,h,k,depth=.159){
  m.box(x,y+h/2,z+depth*.5,w,h,depth,k)
 }
 function glazing(m,x,y,z,w,h,k=0x98b3b7,count=4){
  pane(m,x,y,z,w,h,k,17,1,1)
  for(let i=1;i<count;i++)pane(m,x+(i/count-.5)*w,y,z+.016,.037,h,steel)
 }
 function guard(m,w,H){
  for(let r=1;r<5;r++)pane(m,0,H+r*.151,.037,w,.022,0x414341)
  for(let j=0,n=Math.ceil(w/1.26);j<=n;j++)pane(m,w*(j/n-.5),H,.031,.047,.623,0x414341)
 }
 // Number 34. White and green piers flank a paired stack of glazed loggias.
 // One continuous box per stack goes through the wall, including the returns
 // at both ends. The glazed panels meet the sill and are not floating quads.
 function mirror({frames,H,face,front,roof}){
  roof(H)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L,level=(H-3.68)/6
   pane(m,0,-.619,0,w+.011,H+.619,0xefe9d8,11,w/7,H/7)
   pane(m,0,-.621,.016,w,5.673,0x3a4242)
   for(let j=0;j<7;j++)pane(m,0,1.113+j*.594,.041,w,.22,0xe5dfcf)
   pane(m,0,H-4.303,.029,w,4.267,0x35615d,11,w/7,.608)
   strip(m,0,H-.246,-.091,w+.139,.217,green,.332)
   strip(m,0,H-.031,-.103,w+.149,.074,fog,.356)
   for(let j=0;j<6;j++)pane(m,0,H-1.026+j*.125,.079,w-.689,.042,0x21403c)
   guard(m,w,H)
   for(const h of [H-5.265,H-3.314,H-1.274])strip(m,0,h,-.081,w+.191,.173,h<H-4.4?ecru:teal,.325)
   for(const s of [-1,1]){
    const x=s*w*.349
    pane(m,x,2.631,.044,1.053,H-5.429,0x396453)
    if(i===1||i===2)strip(m,s*1.014,2.559,-.064,1.997,H-5.377,green,.604)
    for(let j=0;j<6;j++){
     const y=3.463+j*level
     pane(m,x,y,.068,.961,1.473,j===5?0xc0c7ca:0x857a66,16)
     pane(m,x,y,.084,.049,1.473,0x726857)
     if(j===5||i===0||i===3){
      pane(m,s*1.011,y,.035,1.314,1.563,0xb7bbb9,30)
      pane(m,s*1.011,y+.989,.073,1.347,.057,0xaba597)
     }else{
      const k=j===3&&s===1?0x8a9e9f:0xaabdc1
      glazing(m,s*1.014,y,.563,1.829,1.261,k,j%2?3:4)
      pane(m,s*1.013,y-.163,.577,1.951,.119,teal)
     }
    }
   }
   // The ceramic rainscreen on the two exposed faces of No 34.
   if(i===1||i===2){
    for(let s of [-1,1]){
     const x=s*w*.446
     for(let j=0;j<16;j++){
      const y=4.96+j*.603
      pane(m,x,y,.086,.741,.582,j<13?0xebdfc5:0x344946,11)
     }
     for(const j of [0,1,2,3,4,5]){
      const y=3.463+j*level
      pane(m,s*w*.349,y+1.106,.108,1.017,.049,ecru)
      m.flat(s*w*.349,y-.037,.121,1.027,.239,ecru)
     }
    }
    for(let j=-4;j<=4;j++)pane(m,j*.693,H-2.962,.089,.02,2.617,0x254638)
   }
   if(i===2){
    gate(m,0,.066,.132,1.628,teal)
    m.box(0,2.495,.557,2.303,.176,1.354,0x364c43)
    m.box(0,2.627,.539,2.348,.087,1.418,fog,3)
    m.address(.032,1.425,1.846,.084,.603,.41,'34','#e4eceb','#34405c',0,'enamel')
   }else if(i===0){
    glazing(m,.877,.282,.076,4.136,1.827,0x71898a)
   }else{
    for(let s of [-1,1])pane(m,s,1.441,.067,1.041,.792,0x868375,16)
   }
  })
 }


 // The shopping plinth at the east edge of the Exchange square has a
 // stepped plan. The main slab is narrower and rises behind these shops.
 function riverside({frames,H,base,face,roof,front}){
  const plinth=3.271
  roof(plinth)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   pane(m,0,-.331,.012,w+.021,plinth+.331,i===4?0xddc790:0xe9e1d4,11,w/7,.47)
   pane(m,0,-.367,.034,w,.898,0x514f48,21,w/4.55,.252)
   for(let h of [2.229,2.553])pane(m,0,h,.046,w,.085,0x574332)
   strip(m,0,plinth-.096,-.103,w+.043,.146,steel,.232)
   strip(m,0,plinth+.05,-.109,w+.107,.067,fog,.248)
   if(i===0){
    gate(m,0,.026,.057,1.617)
    for(let j=-10;j<=10;j++)if(j!==0){
     if(j%5===0)gate(m,j*2.661,.024,.044,1.32,0x594731,false)
     else pane(m,j*2.661,.762,.052,1.463,1.241,0x9aafbd,29)
    }
   }else if(i===4||i===6||i===8||i===10||i===12||i===14||i===15){
    const n=max(1,Math.round(w/3.441))
    for(let j=0;j<n;j++){
     const x=((j+.5)/n-.5)*w
     if((i===4&&j===3)||i===6||i===10||i===14){
      if(i!==6)gate(m,x,.052,.054,1.933,0x83756a)
     }else{
      glazing(m,x,.563,.093,w/n-.419,1.704,0xa0b0b1,3)
     }
    }
    if(i===4){
     strip(m,-.861,2.345,0,7.596,.773,0x625e56,.211)
     m.label(-.861,2.734,.227,6.53,.633,'ДВЕРИ   ОПТ','#cee1a3','#5b5c53',0,'glass')
     strip(m,6.762,.135,.064,2.001,2.941,0x584337,.179)
     m.label(6.762,1.921,.26,1.848,.526,'СЫРЫ','#ffe2a6','#554336',0,'glass')
    }
    if(i===6){
     // White entrance vestibule, dark belt and the two-colour emblem.
     const x=.367
     strip(m,0,.033,.048,w,2.62,0xe5e6e5,.109)
     pane(m,0,1.69,.166,w,.204,0x47474a)
     gate(m,x,.052,.171,1.674,0xa9b8bf)
     pane(m,x,2.167,.215,1.52,.434,0x9cabb2,17)
     strip(m,0,2.544,.029,w+.108,1.369,0xeeeef1,.301)
     m.flat(0,3.914,.162,w+.18,.366,fog,3)
     m.label(-.107,3.167,.34,3.811,.598,'ПОЛИКЛИНИКА','#138f9b','#eeeef1',0,'glass')
     m.label(.914,3.588,.346,1.353,.242,'ХОРОШАЯ','#b84444','#eeeef1',0,'glass')
     for(let s of [-1,1]){
      const u=1.871+s*.128,v=3.576+s*.097,col=s<0?0xc64e4b:0x1595a3
      pane(m,u,v,.363,.274,.087,col)
      pane(m,u,v-.094,.366,.087,.272,col)
     }
     m.flat(x,.048,.431,1.706,.531,0xb84839,21)
     for(let s of [-1,1])pane(m,x+s*.359,1.214,.276,.218,.323,0xe1e4dc)
    }else if(i===8){
     strip(m,0,2.224,.033,w,.913,0x5c6166,.123)
     pane(m,0,.583,.139,w-.401,1.631,0xb1bfc6,17)
     for(let k=0;k<4;k++)pane(m,(k/3-.5)*(w-.376),.583,.177,.054,1.638,0xd4dadb)
     for(let j=0;j<3;j++)for(let q=0;q<6;q++)pane(m,(j-1)*w/3,1.022+.14*q,.191,w*.19,.032,0x607079)
    }
   }else if(i===2){
    for(let j=-2;j<=2;j++)pane(m,j*2.819,.538,.079,2.58,2.07,0x96a6a7,17,2,1)
   }
  })
  // Widths are projected onto the long courtyard edge. The roof and the
  // two full-height return faces close both ends of the upper volume.
  const f=frames[0],mid=3.365,span=65.622,depth=6.131,back=-.456
  face(f,m=>{
   m.box(mid,H-.082,back-depth*.5,span+.174,.189,depth+.196,steel)
   m.box(mid,H+.046,back-depth*.5,span+.223,.101,depth+.255,fog,3)
   for(let s of [-1,1]){
    const x=mid+span*.5*s
    m.quad([x,plinth-.014,back],[x,plinth-.014,back-depth],[x,H,back-depth],[x,H,back],0xb8c3b9,11,1,3.4)
   }
  })
  const width=span/10,step=(H-plinth-.603)/9
  for(let j=0;j<10;j++){
   const X=mid+span*(.5-(j+.5)/10),grey=j===0||j===1||j>=8
   face(f,m=>{
    // Opposite the square, a green glazed recess alternates with three
    // narrower window stacks in each pale bay. The end bays are grey.
    const rib=j%2===1,frame=grey?0xa9a291:green,trim=grey?0xd4c4a4:0xf1eddd
    pane(m,0,plinth-.037,0,width+.009,H-plinth+.037,frame,11,.93,3.46)
    if(rib){
     strip(m,0,6.066,-.016,width+.019,12.71,trim,.124)
     for(const y of [5.942,18.652])strip(m,0,y,.034,width+.132,.298,trim,.224)
     for(let v=-1;v<=1;v++){
      const x=v*2.046
      pane(m,x,3.357,.132,1.438,22.641,v===0?0xafb1a7:0x9c9b95,11,.201,3.16)
      for(let r=0;r<9;r++){
       const y=plinth+.713+r*step
       pane(m,x,y,.154,v?1.118:1.415,1.331,0xb7bbb4,(r+j+v)%2?29:31)
       pane(m,x,y-.088,.173,v?1.192:1.462,.1,trim)
      }
     }
     strip(m,0,H-.274,-.016,width+.055,.342,grey?0x9f9e94:teal,.299)
    }else{
     // Continuous painted ceramic facing. Individual sill bands span
     // three windows, the corner returns connect to the same back plane.
     strip(m,0,plinth-.019,-.034,width-.047,H-plinth,frame,.322)
     for(let r=0;r<9;r++){
      const y=plinth+.664+r*step
      for(let s=-1;s<=1;s++)glazing(m,s*width/3,y,.315,width/3-.189,1.317,(j+r*3+s)%7?0x96afbe:0x879497,3)
      pane(m,0,y-.104,.335,width-.088,.134,teal)
     }
     guard(m,width,H)
    }
   },false,X,back-depth,true)
   face(f,m=>{
    pane(m,0,plinth-.043,0,width+.006,H-plinth+.049,grey?0xc8cac4:0xd9dbd2,11,.94,3.46)
    for(let q=-1;q<=1;q++){
     const x=q*width/3
     if(q===0)strip(m,x,plinth-.037,-.036,1.571,H-plinth,grey?0x9c9b96:0x708485,.221)
     for(let r=0;r<9;r++){
      const y=plinth+.67+r*step
      pane(m,x,y,q===0?.194:.036,q?1.461:1.188,1.422,0xb9c2c7,j===4&&r===1&&q===1?12:(j*7+r+q)%2?29:30)
     }
    }
   },false,X,back)
  }
 }


 // Four different rows along the avenue. Their lintels, painted piers and
 // shopfronts differ. Windows on the courts retain the same vertical datum.
 function loggia(m,x,y,size,glazed,tone){
  const z=.617,d=.673
  m.box(x,y-.061,.28,size+.105,.121,d,0x897d6d,21)
  pane(m,x,y,z,size,.722,tone,11,1,.26)
  for(const s of [-1,1]){
   const X=x+s*size*.5
   m.quad([X,y,-.021],[X,y,z],[X,y+.726,z],[X,y+.726,-.021],tone)
   if(glazed)m.quad([X,y+.723,-.021],[X,y+.723,z],[X,y+2.061,z],[X,y+2.061,-.021],0x758993,17)
  }
  if(glazed){
   glazing(m,x,y+.719,z+.016,size,1.35,0x99a9b5)
   m.box(x,y+2.114,.276,size+.083,.102,d,ecru)
  }else pane(m,x,y+.708,z+.016,size+.042,.064,dark)
 }
 function avenue({frames,id,front,face,base,roof}){
  const H=13.42,ochre=0xd77a32,grey=0x9c9083
  const west=id===90681714,arches=id===90681751,beyond=id===90681694
  const main=frames[beyond?2:0]
  roof(H)
  for(const [i,f] of frames.entries()){
   const w=f.L,street=f===main,blank=i%2===1,cy=relief.grade(f.x,f.z)-base
   const bays=blank?2:beyond?15:west?32:16,D=w/bays
   face(f,m=>{
    pane(m,0,-.669,0,w+.011,H+.669,west?0xe9cb9d:arches?0xe8d7ba:beyond?0xe8ba8b:0xe8cfb3,6,w/5,H/5)
    pane(m,0,-.682,.024,w,3.664,street?(arches?0xaea793:grey):0x776a5d,11,w/7,.53)
    strip(m,0,H-.174,-.11,w+.224,.167,steel,.383)
    strip(m,0,H-.006,-.144,w+.255,.061,fog,.436)
    if(street&&!beyond){
     // The lightly projecting eaves continue over the recessed loggias.
     strip(m,0,H-.468,-.032,w+.111,.181,0xafa79b,.539)
     for(let v=1;v<bays;v+=4){
       const x=D*(v-bays/2)
       m.box(x,H+.24,-1.276,.578,.499,.667,0x81796a,21)
       m.flat(x,H+.496,-1.276,.663,.719,fog,3)
     }
    }
    if(beyond&&i===0){
     // Four courtyard stairs, OSM 1523123638/662/684/720. The
     // central service door retains its existing interaction.
     const stairs=[-10,-2.435,5.129,12.694]
     for(let j=0;j<4;j++){
      const x=stairs[j],g=relief.grade(...f.at(x))-base
      pane(m,x,2.573,.04,1.821,H-2.815,0xc99065,6,.45,2)
      gate(m,x,g+.042,.086,1.378,j%2?0x4e5e56:0x6f5542,false)
      strip(m,x,g+2.361,-.053,1.981,.136,0x736d62,1.097)
      m.flat(x,g+2.508,.522,2,1.092,fog,3)
      courtNumber(m,x+1.056,g+1.793,.128,String(60+2*j))
      for(let r=0;r<4;r++){
       const y=2.98+r*2.381
       pane(m,x,y,.061,1.152,1.211,ecru,16)
       pane(m,x,y-.083,.083,1.328,.086,pale)
      }
     }
     for(let x of [-16.19,-13.343,-7.53,-5.093,.138,2.612,7.618,10.184,15.292]){
      for(let r=0;r<5;r++){
       if(!r&&abs(x)<1.618)continue
       const y=r?3.665+(r-1)*2.351:.848
       pane(m,x,y,.051,1.484,1.282,0xbbc5c6,29+(Math.round(abs(x))+r)%4)
       pane(m,x,y-.084,.063,1.597,.075,ecru)
       m.flat(x,y-.018,.135,1.598,.279,ecru)
      }
     }
     for(let x of [-11.694,-3.882,6.571,14.093])m.box(x,H*.5,.16,.109,H-.321,.127,0x665342)
    }else if(blank){
     for(let j=0;j<4;j++)for(let s of [-1,1])pane(m,1.687*s,3.676+j*2.365,.04,1.057,1.273,0xb7bbb4,29)
    }else{
     for(let j=0;j<bays;j++){
      const x=(j-(bays-1)/2)*D
      if(street&&arches&&(j===3||j===7||j===11)){
       pane(m,x,2.983,.027,D-.146,8.589,ochre)
       for(let r=0;r<3;r++)pane(m,x,4.946+r*2.37,.029,D+.648,1.154,ochre)
       for(let k=0;k<12;k++){
        const point=k=>[x+(D*.5-.073)*cos(k*PI/12),11.569+1.062*sin(k*PI/12),.027]
        m.tri(point(k),point(k+1),[x,11.538,.027],ochre)
       }
      }else if(street&&west){
       const color=j%8<3?0xc67855:j%8===5?0xcf9837:0xe8d3b1
       pane(m,x,3.001,.023,D-.015,9.082,color,6,.426,1.82)
       if(j%8<3)pane(m,x,11.894,.03,D-.015,1.012,0xd39737)
      }else if(street&&!arches&&!beyond){
       if(j===6)pane(m,x,2.944,.034,D+.106,10.155,0xc79936)
       if(j>0&&j<5)for(let k=0;k<3;k++)pane(m,x,5.118+k*2.3,.031,D,1.033,0xc09041)
       if(j>=8&&j<12)pane(m,x,3.027,.031,D,7.378,0xd7b39a,6)
       if(j===15)pane(m,x,3.027,.031,D,9.862,0xdecaba,6)
      }
      pane(m,x,12.737,.046,.16,.14,dark)
      for(let r=0;r<4;r++){
       const y=3.665+r*2.351
       const detail=j===7&&r===2&&street&&arches?12:(j+3*r)%9===4?16:(j+r)%2?29:30
       pane(m,x,y,.048,j%3?1.293:1.101,1.219,0xbdbfbc,detail)
       pane(m,x,y-.059,.055,1.367,.073,ecru)
      }
      if(street&&beyond){
       const g=relief.grade(...f.at(x))-base
       pane(m,x,g+.042,.086,D-.142,2.351,j%4?0x646e6a:0x70858b,j%4?5:17)
       pane(m,x,2.523,.083,D-.037,.493,j===7?0x232e36:0xe9e9dd)
       if(j===7)gate(m,x,g+.063,.102,1.591,dark)
       if(j===11)m.label(x,2.764,.129,4.441,.468,'АВТОЗАПЧАСТИ','#fff6eb','#a03128',0,'glass')
      }else if(street){
       const g=relief.grade(...f.at(x))-base
       if(abs(x)>1.619){
        glazing(m,x,g+.37,.071,D-.276,1.922,0x829499,2)
        if(j%5===1)gate(m,x,g+.019,.123,1.48)
        else if(j%4===0){
         pane(m,x,1.174,.113,.461,.785,0x773c2e)
         for(let l=0;l<3;l++)pane(m,x,1.307+l*.143,.118,.334,.044,pale)
        }
       }
       pane(m,x,2.409,.068,D,.409,j%4?0x6a483d:0x433632)
      }else if(abs(x)>1.62)pane(m,x,.848,.048,1.442,1.394,0xbfc6bf,30)
     }
     if(street&&!beyond){
      strip(m,0,2.962,-.033,w+.089,.122,ecru,.206)
      const title=west?'ЗОЛОТОЙ':arches?'ПОЧТА БАНК':'АПТЕКА',x=west?w*.35:arches?w*.409:-w*.324
      m.label(x,2.612,.114,4.744,.552,title,arches?'#325496':'#f1deb3',west?'#943829':arches?'#e7e5d7':'#3e5b42',0,'glass')
     }
    }
    if(f===front||street&&!beyond){
     gate(m,0,cy+.029,.083,1.813,0x705038,street)
     m.box(0,cy+2.362,.436,2.291,.149,.991,0x745a48)
     m.box(0,cy+2.463,.451,2.34,.056,1.03,fog,3)
    }
   })
   // Split the broad rows so details only stream within range of their bay.
   if(!blank&&(!beyond||street))for(let j=1;j<bays;j+=beyond?3:4){
    const x=(j-(bays-1)/2)*D
    face(f,m=>{
     for(let r=0;r<4;r++){
      const closed=beyond?(r+j)%5!==0:(r*3+j)%7<3
      loggia(m,0,3.399+r*2.35,1.605,closed,closed?(r%2?0xa9a59e:0xd9d3c7):west?0x8c8173:0xa47558)
     }
    },true,x)
   }
  }
 }

 // Atlantika. A low restaurant projects in front of a pale office block.
 // The fluted golden frieze and the high roundel are built from triangles.
 function atlantic({ctx,frames,front,face,roof,base}){
  const H=6.58,entry=frames[1],warm=0xd59639,brick=0x8e6151
  const {at,x:X,z:Z,a}=entry,door=8.24
  const toe=relief.grade(...at(door,7.44))-base,mid=toe+.85,top=mid+1.02
  const stone=0x9b9088,cap=0xc9c4b8
  // Two flights, a generous landing, and the same datum for each tread
  // and its walkable surface. The plinth below them extends into the hill.
  function flight(left,right,back,front,landing,steps,y,rise){
   ctx.stair(X,Z,a,left,right,back,front,rise,steps,landing,base+y)
   for(let x of [left,right])ctx.lineWall(...at(x,back),...at(x,front),.24,y+rise+.45)
   face(entry,m=>{
    const w=right-left,x=(right+left)/2,d=(front-back-landing)/steps
    function course(z,D,h){
     m.box(x,(h-.66)/2,z,w,h+.54,D,stone,21)
     m.box(x,h-.06,z,w,.12,D,cap,21)
     pane(m,x,h-.039,z+D/2+.004,w,.024,0x766c62)
    }
    course(back+landing/2,landing,y+rise)
    for(let i=0;i<steps;i++){
     const h=y+rise*(steps-i)/steps,z=back+landing+d*(i+.5)
     course(z,d,h)
     if(i%2===0)m.flat(left+w*.178,h+.004,z,w*.347,d,fog,3)
     if(i%3!==0)m.flat(right-w*.111,h+.005,z,w*.212,d*.83,fog,3)
    }
    for(let x of [left,right]){
     const h=y+rise+.37
     m.box(x,(h-.56)*.5,(back+front)*.5,.276,h+.56,front-back,0x796f63,21)
     m.box(x,h+.027,(back+front)*.5,.36,.069,front-back+.087,cap,21)
     m.flat(x,h+.065,(back+front)*.5,.35,front-back+.062,fog,3)
    }
   })
  }
  flight(4.41,12.07,0,3.54,1.56,6,mid,top-mid)
  flight(2.46,12.41,3.54,7.44,2.1,5,toe,mid-toe)
  for(const [x,u] of [[2.46,4.41],[12.07,12.41]])ctx.lineWall(...at(x,3.54),...at(u,3.54),.18,mid+.34)
  for(let s of [-1,1]){
   ctx.spot(...at(door+s*1.09,.61),'locked',undefined,a)
   ctx.wall(...at(door+s*2.83,.68),.35,.35,5.1)
  }
  const [lx,lz]=at(door,1.21)
  ctx.light(lx,top+2.35,lz,5.2,0xffd49d)
  // Two levels of planting. Winter box, pollarded trees and the metal
  // pickets are between the glazed verandah and the walk along the avenue.
  ctx.lineWall(...at(-12.2,5.18),...at(2.39,5.18),.13,.97)
  ctx.lineWall(...at(-12.2,0),...at(-12.2,5.18),.13,1.35)
  ctx.lineWall(...at(2.42,0),...at(2.42,3.54),.13,1.35)
  face(entry,m=>{
   const r=rng(3321)
   function bush(x,h,z,w,tall){
    const c=tint(0x46523a,.81+r()*.33)
    // Shared silhouettes instead of closed cones inside one another.
    const ring=[],tip=[x,h+tall,z]
    for(let j=0;j<13;j++){
     const a=j*PI*2/13,R=w*(.93+r()*.34),H=tall*(.48+r()*.21)
     const point=(d,y)=>[x+d*R*cos(a),h+y,z+d*R*sin(a)]
     ring.push([point(.73,-.032),point(1,H),point(.57,H*.48+tall*.455)])
    }
    for(let j=0;j<13;j++){
     const [a,b,d]=ring[j],[A,B,D]=ring[(j+1)%13]
     m.quad(a,A,B,b,tint(c,.71+r()*.26),8)
     m.quad(b,B,D,d,tint(c,1.013+r()*.13),8)
     m.tri(d,D,tip,j%5===1?c:fog,j%5===1?8:3)
    }
   }
   m.box(-4.89,(mid-.65)/2,1.72,14.61,mid+.65,3.44,0x877363,21)
   m.flat(-4.89,mid+.012,1.72,14.59,3.44,fog,3)
   m.box(-4.89,-.29,4.31,14.61,.71,1.74,0x655a4e,21)
   m.flat(-4.89,.072,4.31,14.57,1.7,fog,3)
   for(let j=0;j<14;j++)bush(-11.64+j*1.01,mid,1.78+r()*.37,.38+r()*.22,.33+r()*.35)
   for(let j=0;j<8;j++)bush(-11.38+j*1.77,.074,4.21,.55+r()*.13,.68+r()*1.08)
   for(let j=0;j<=60;j++){
    const x=-12.2+j*.243
    m.box(x,mid+.31,3.32,j%10?.024:.065,.632,.031,dark)
   }
   for(let h of [.09,.571])m.box(-4.91,mid+h,3.32,14.63,.036,.048,dark)
   for(let x of [3.39,12.24])m.box(x,.45,3.47,x>10?.34:1.88,1.5,.141,stone,21)
  })
  for(let [x,z,r] of [[-13.5,3.73,1.5],[-10.46,7,1.23],[-4.67,7.02,1.07],[.18,7.05,1.28],[13.84,5.68,1.4],[-14.64,-2.36,1.64]])ctx.tree(...at(x,z),r)
  for(let x of [-7.36,-2.48])ctx.bench(...at(x,5.77),a)
  roof(H)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   pane(m,0,-.539,0,w,H+.539,brick,7,w/3,H/3)
   pane(m,0,-.574,.021,w,1.849,0x514b44,21,w/4.44,.85)
   strip(m,0,H-.118,-.124,w+.109,.131,steel,.313)
   strip(m,0,H+.019,-.129,w+.152,.067,fog,.336)
   if(f===front)gate(m,0,.043,.097,1.531,0x6b5040,false)
   if(i!==1){
    const n=floor(w/2.269)
    for(let j=0;j<n;j++){
     const x=((j+.5)/n-.5)*w
     pane(m,x,3.216,.056,1.282,1.377,0xb9b5af,30)
    }
    return
   }
   const x=-3.711
   glazing(m,x,1.686,.064,16.734,2.077,0xa2adb2,18)
   pane(m,x,3.136,.083,16.742,.074,pale)
   for(let j=0;j<6;j++)strip(m,x-6.841+j*2.719,3.76,-.096,2.724,.195,0x78493c,.84)
   pane(m,x,3.956,.174,16.821,.978,0xa7946e,10,5,1)
   strip(m,door,-.269,-.055,7.416,4.735,0x845d49,.197)
   pane(m,door,.53,.152,7.41,2.36,0x7d695b,21,3.8,1)
   for(let s of [-1,1]){
    gate(m,door+1.095*s,top,.197,1.951,0x46382d,false)
    const col=door+s*2.83
    m.cone(col,top,.68,.197,.193,4.441-top,0xc49738,10,10)
    m.cone(col,top,.68,.224,.219,.789,0x60564a,10,21)
    m.box(col,4.115,.68,.473,.446,.483,dark)
    m.box(col,4.12,.932,.335,.283,.031,0xe6d9bc,-1)
   }
   strip(m,door,4.387,-.121,7.945,.717,0x694e46,1.351)
   m.label(door,4.714,1.245,7.713,.612,'АТЛАНТИКА','#ffe5b5','#523732',0,'glass')
   for(let j=0;j<4;j++)m.box(5.96+j*1.536,4.361,.788,.235,.052,.194,0xffdc99,-1)
   const pt=(j,y,d)=>[-w/2+j*w/35,y,d]
   for(let j=0;j<35;j++)for(let q=0;q<2;q++){
    const y=5.207+q*.478
    m.tri(pt(j,y,.083),pt(j+1,y,.083),pt(j+.5,y+.474,.337),warm)
    m.tri(pt(j+.503,y+.478,.338),pt(j+1,y,.089),pt(j+1.003,y+.478,.102),0xd6a73b)
    m.tri(pt(j,y,.091),pt(j+.498,y+.478,.335),pt(j,y+.478,.097),0x926125)
   }
   m.label(8.221,5.668,.347,7.297,.697,'РЕСТОРАН','#e3ca9c','#4f4033',0,'glass')
   m.label(-3.92,5.668,.347,13.314,.671,'А Т Л А Н Т И К А','#cde4e6','#68553b',0,'glass')
   for(let h of [5.116,6.156])strip(m,0,h,-.14,w+.044,.144,pale,.61)
  })
  // Office is flush with the far wall of the restaurant. Every floor
  // rests on the same roof slab, including the raised staircase.
  face(entry,m=>{
   const x=-6.813,y=H+3.474
   m.box(x,y,-9.443,29.476,7.083,7.925,0xc7b397,7,3)
   m.box(x,H+7.019,-9.443,29.564,.142,8.027,fog,3)
   for(let j=0;j<11;j++){
    const u=-20.042+j*2.272
    for(let r=0;r<2;r++)pane(m,u,H+.812+r*2.827,-5.451,1.632,1.705,0xc0c7ca,29)
    for(let r=0;r<2;r++){
     const y=H+.812+r*2.827
     pane(m,u,y,-5.419,.066,1.705,pale)
     pane(m,u,y+1.195,-5.418,1.632,.073,pale)
     pane(m,u,y-.088,-5.417,1.762,.113,0xe2d6c6)
    }
    pane(m,u,H+6.377,-5.446,1.816,.172,0xa29178)
   }
   m.box(6.788,H+4.348,-8.591,3.95,8.726,6.388,0xbfa98c,7,3)
   m.box(6.788,H+8.74,-8.591,4.049,.101,6.534,fog,3)
   pane(m,6.788,H+.015,-5.376,1.243,5.834,0x778686,17,1,3)
   const medallion=i=>[6.788+1.247*sin(i*PI/12),H+7.228+1.247*cos(i*PI/12),-5.327]
   for(let i=0;i<24;i++)m.tri(medallion(i),medallion(i+1),[6.788,H+7.228,-5.139],i%3===0?0x584937:0x66573e)
   for(let j=-2;j<=2;j++)pane(m,6.793+j*.282,H+6.507,-5.121,.189,1.052+.714*cos(j*1.056),0x948267)
  })
 }


 // Старопрегольская набережная. Each entrance has its own streaming
 // anchor. Even at either end of this 107 m frontage its wall, stair screen
 // and glazing enter or leave the active set together.
 function embankment({H,frames,face,front,roof}){
  const plinth=2.327,levels=11,step=(H-plinth-.296)/levels,copper=0x488882
  roof(H)
  for(const [i,f] of frames.entries()){
   const w=f.L
   if(i%2){
    face(f,m=>{
     pane(m,0,-.309,.008,w,H+.309,0x92a8ab,11,w/7,H/7)
     strip(m,0,H-.046,-.091,w+.117,.096,fog,.203)
     pane(m,0,-.34,.016,w,plinth+.34,teal)
    })
    continue
   }
   // The nine numbered landings run east to west on this local axis.
   const D=w/9
   for(let j=0;j<9;j++){
    const u=(j-4)*D
    face(f,m=>{
     pane(m,0,-.33,0,D+.004,H+.323,j%2?0xa4a8a6:0xb7b8b2,11,D/7,H/7)
     pane(m,0,-.347,.031,D,plinth+.349,teal,11,D/7,.38)
     strip(m,0,H-.186,-.094,D,.185,steel,.293)
     strip(m,0,H-.012,-.11,D,.105,fog,.379)
     if(!i){
      // A slotted green tower in front of the dark stairwell glazing.
      m.guard(0,.27,2.89,.57,3.8)
      strip(m,0,-.198,-.071,2.828,H+.219,copper,.433)
      pane(m,0,plinth+.009,.374,2.182,H-plinth-.295,0x354748,17,1,levels)
      for(let r=-2;r<=2;r++)pane(m,r*.434,plinth+.01,.395,.234,H-plinth-.32,copper)
      for(let q=0;q<22;q++)pane(m,0,plinth+.028+q*step*.5,.402,2.347,q%2?.043:.122,copper)
      gate(m,0,.057,.379,1.397,0x395653,false)
      strip(m,0,2.339,-.068,2.912,.134,teal,.944)
      strip(m,0,2.473,-.068,2.923,.047,fog,.957)
      courtNumber(m,1.055,1.797,.407,String(18-2*j))
      strip(m,-.967,1.158,.346,.145,.322,dark,.084)
      for(let q=0;q<4;q++)pane(m,-.967,1.213+q*.047,.434,.084,.013,pale)
     }else{
      strip(m,0,plinth,-.073,1.496,H-plinth,0x778784,.158)
      for(let s of [-1,1])pane(m,s*1.387,.383,.052,1.016,1.033,0x778c8a,17)
      if(j===4)gate(m,0,.052,.084,1.686,teal,false)
     }
     for(const s of [-1,1]){
      const x=s*2.868
      // The stack is full depth from the plinth to the roof, with no gaps
      // behind the sides or under the lower edge.
      strip(m,x,plinth-.047,-.034,2.793,H-plinth+.046,i?0xabb3b1:teal,.298)
      pane(m,x,.57,.047,.911,.511,0x1c2a2a)
      for(let r=0;r<levels;r++){
       const y=plinth+.794+r*step
       pane(m,x,y,.281,2.527,1.382,(j*r+s)%7===0?0xd4bea0:0xc2cbcb,17,2,1)
       for(let v=-1;v<=1;v++)pane(m,x+.62*v,y,.298,.061,1.388,(r+j*3+s)%5===0?steel:pale)
       pane(m,x,y-.079,.302,2.646,.093,pale)
       if(i||(r+j)%7===1)pane(m,x,y-.72,.298,2.572,.627,(r+j)%4?0xcacdd1:0x989d99)
       pane(m,s*5.066,y,.052,1.474,1.333,0xc4c6c5,j===2&&r===3&&s===1?12:(r+j)%2?30:16)
      }
     }
    },false,u)
   }
  }
 }

 return function south(ctx,osm,k,n,p,t){
  switch(osm){
   case 132690531: build(ctx,osm,k,n,p,t,mirror);return true
   case 956387368: build(ctx,osm,k,n,p,t,riverside);return true
   case 90681714: build(ctx,osm,k,n,p,t,avenue);return true
   case 90681751: build(ctx,osm,k,n,p,t,avenue);return true
   case 90681732: build(ctx,osm,k,n,p,t,avenue);return true
   case 90681694: build(ctx,osm,k,n,p,t,avenue);return true
   case 88360212: build(ctx,osm,k,n,p,t,atlantic);return true
   case 135629159: build(ctx,osm,k,n,p,t,embankment);return true
   default:return false
  }
 }
})()
