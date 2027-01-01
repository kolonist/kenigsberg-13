'use strict'
// Street fronts on the way from Universitetskaya to Victory Square.
// Keep the urbanBlock collision edges, sill elevations and locked door anchors.
const uptown=(()=>{
 const fog=0xd4d8db,ecru=0xe6e1d3,pale=0xf7f0db,
       dark=0x242f32,steel=0x52575a,gilt=0xb08e58
 function build(ctx,id,n,p,t,design){
  let longest=0,front
  const H=.34+n*(n===1?3.62:2.68)
  const frames=[]
  ctx.corners(p,(x,z,u,v,L,rot)=>{
   const a=rot+PI,C=cos(a),S=sin(a),cx=(x+u)*.5,cz=(z+v)*.5
   function at(x,d=0){return [cx+x*C+d*S,cz-x*S+d*C]}
   const f={x:cx,z:cz,L,a,at}
   if(L>longest){longest=L;front=f}
   frames.push(f)
   ctx.lineWall(x,z,u,v,.063,H)
  },true)
  const base=relief.grade(front.x,front.z)
  const face=(f,fn)=>ctx.job(f.x,f.z,fn,false,f.a,base)
  function roof(h=H){
   ctx.job(front.x,front.z,m=>{
    m.at()
    const pos=(p,i)=>[p[i],h,p[i+1]]
    if(t.length)for(let i=0;i<t.length;i+=6)m.tri(pos(t,i),pos(t,i+2),pos(t,i+4),fog,3)
    else for(let j=2;j<p.length-2;j+=2)m.tri(pos(p,0),pos(p,j),pos(p,j+2),fog,3)
   },false,0,base)
  }
  design({id,H,frames,base,face,roof,front})
  ctx.spot(...front.at(0,.47),'locked',undefined,front.a)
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

 // A recessed opening, the lower reveal and its sill cost eight triangles.
 function lightwell(m,x,y,w,h,t=30,d=0,k=0xefe9e1,trim=0xb6b8b2){
  pane(m,x,y-.067,d+.016,w+.146,h+.147,dark)
  pane(m,x,y,d+.032,w,h,k,t)
  m.flat(x,y,d+.101,w+.18,.176,trim)
  pane(m,x,y-.078,d+.189,w+.18,.079,trim)
 }
 function wall(m,w,H,k,t=11,foot=0x5c5b59,b=.54){
  pane(m,0,-.846,0,w+.006,H+.846,k,t,w/6,H/6)
  pane(m,0,-.842,.012,w,b+.842,foot,21,w/4,.46)
  strip(m,0,H-.139,-.143,w+.03,.141,steel,.31)
  m.flat(0,H+.005,.012,w+.06,.344,fog,3)
 }
 function steps(m,x,g,w,n=2){
  for(let i=0;i<n;i++)m.tread(x,g-.105+i*.083,.194,w-.129*i,.34+i*.083,.55+(n-i)*.358,0x888481,21)
 }
 function eave(m,x,y,w,d,k){
  m.box(x,y,d*.45,w,.168,d+.02,k)
  m.box(x,y+.107,d*.45,w+.02,.057,d+.03,fog,3)
  m.box(x,y-.092,.24,.42,.038,.159,0xffdb9e,-1)
  m.glow(x,y-.138,.296,.44,0xffc88a)
 }
 // The central bow is pitched forward from the plaster, with uninterrupted
 // glass above the gold lettering. The lower entrance sits under this bow.
 function jubilee({H,frames,face,roof,front}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,major=i===0||f===front
   wall(m,w,H,0xe9e9e3,11,0x464140,1.52)
   for(let j=0;j<3;j++)pane(m,0,.382+.465*j,.02,w,.051,0xada394)
   for(let s of [-1,1]){
    let count=major?3:2
    for(let j=0;j<count;j++){
     let x=major?s*(3.52+j*2.52):s*(1.34+j*2.59)
     lightwell(m,x,.49,1.091,.742,16,.012)
     for(let q=0;q<5;q++){
      let y=1.971+q*2.396
      lightwell(m,x,y,1.987,1.409,17,.005,0xa0a7a4,ecru)
      for(let d of [-.32,.32])pane(m,x+d,y,.056,.055,1.412,pale)
     }
    }
    strip(m,s*(w/2-.186),1.497,-.019,.31,H-1.621,fog,.139)
    if(major)strip(m,s*7.269,1.497,-.019,.22,H-1.621,0xcac6bd,.214)
   }
   if(!major)return
   for(let s of [-1,1])strip(m,s*2.118,1.504,-.015,.281,H-1.64,ecru,.37)
   glazing(m,0,.112,.042,4.039,3.964,0x707472,6)
   strip(m,0,3.8,-.012,4.158,.862,ecru,.74)
   for(let j=0;j<8;j++){
    const depth=x=>.753+.264*(1-x*x/4.269)
    const a=j*.516-2.064,b=a+.516
    const point=(x,y)=>[x,y,depth(x)]
    m.quad(point(a,3.791),point(b,3.791),point(b,4.632),point(a,4.632),0xaeb9bb)
    m.quad(point(a,4.632),point(b,4.632),[b,4.632,.622],[a,4.632,.622],0xe2e1da)
   }
   for(let j=0;j<8;j++){
    const u=j*.501-2.004,v=u+.501,D=x=>.199+.523*(1-x*x/4.017)
    const Q=(a,b,k)=>m.quad([u,a,D(u)],[v,a,D(v)],[v,b,D(v)],[u,b,D(u)],k)
    m.quad([u,4.65,D(u)],[v,4.65,D(v)],[v,H,D(v)],[u,H,D(u)],j<4?0x9eb0bd:0x899eaa,17,1,3)
    for(let y=5.143;y<H;y+=1.289)Q(y,y+.039,dark)
    m.flat((u+v)/2,H+.018,D(v)*.5,.562,D(v)+.23,fog,3)
    m.beam([u,4.662,D(u)],[u,H,D(u)],.038,steel)
   }
   m.label(0,4.227,1.023,3.831,.616,'ЮБИЛЕЙНЫЙ','#b48a3f','#c4c6bf',0,'office')
   for(let s of [-1,1]){
    strip(m,s*.937,.021,.036,.13,2.52,0xc4c6bf,.29)
    m.box(s*2.118,2.723,.374,.108,.17,.036,0xffe6af,-1)
   }
   gate(m,0,.073,.17,1.739,0xb7b8b5)
   steps(m,0,0,2.49,1)
  })
 }
 function western({H,frames,face,roof,front}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,publicSide=i>=2,door=f===front||i===4
   wall(m,w,H,0xeaded4,11,0x414545,.673)
   let n=door&&w>7?7:Math.max(1,Math.floor(w/2.39)),b=w/n
   pane(m,0,.674,.016,w,2.263,0xdac99c)
   for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*b
    if(!door||Math.abs(x)>.3)glazing(m,x,.74,.034,b-.226,2.095,0x9b9b8e,3)
    for(let q of [3.694,6.019]){
     lightwell(m,x,q,b-.521,1.692,17,.017,0xaca99f,0xede7df)
     pane(m,x,q,.072,.054,1.691,pale)
    }
   }
   // The dark fascia continues around the three short faces on the bend.
   strip(m,0,2.862,-.046,w+.13,.53,dark,publicSide?.664:.328)
   for(let s of [-1,1]){
    let x=s*(w/2-.157)
    strip(m,x,.04,-.061,.312,2.832,0xe4c57e,.202)
    for(let y of [.65,1.25,1.85,2.45])pane(m,x,y,.148,.317,.055,dark)
   }
   if(publicSide){
    for(let side of [-.5,.5]){
     m.box(side*(w-.088),4.054,.217,.048,1.371,.061,dark)
     m.box(side*(w-.088),4.554,.073,.048,.045,.321,dark)
    }
    for(let j=0;j<5;j++)pane(m,0,3.543+.254*j,.238,w+.045,.044,j===4?ecru:steel)
   }
   if(door){
    steps(m,0,0,2.77)
    gate(m,0,.168,.061,1.754,0xb7b0a1)
    if(i===4){
     m.label(.22,3.131,.631,2.874,.486,'ЗАПАДНЫЙ','#7aaada','#222329',0,'shop')
     m.quad([-1.584,3.257,.643],[-1.408,3.463,.643],[-1.042,3.463,.643],[-1.183,3.257,.643],0xc7494b)
     m.tri([-1.394,3.258,.644],[-1.045,3.458,.644],[-1.142,3.056,.644],0xe74848)
     m.quad([-1.487,2.979,.643],[-1.156,3.152,.643],[-1.032,2.926,.643],[-1.433,2.896,.643],0xba3b3e)
     for(let s of [-1,1]){
      m.beam([s*1.12,.99,.17],[s*1.12,.799,.782],.055,ecru)
      m.box(s*1.12,.452,.782,.038,.72,.041,ecru)
     }
    }
   }
  })
 }
 // The southern approach to Barnaulskaya. Small grouped windows sit
 // above a continuous line of shop signs.
 function pieShop({frames,face,front,roof}){
  const h=6.589
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,count=Math.round(w/2.278)
   wall(m,w,h,0xded7c7,6,0x61554b,.462)
   if(i===1)pane(m,0,.457,.019,w,2.452,0xcd9e85,6)
   for(let j=0;j<count;j++){
    const b=w/count,x=(j+.5-count/2)*b
    if(i!==1||j!==0){
     lightwell(m,x,3.448,1.281,1.35,17,.008,0xb7afac)
     pane(m,x,3.448,.083,.045,1.351,ecru)
    }
    if(i===1&&j>=count-2)lightwell(m,x,5.449,1.277,.898,16,.028)
    if(i===1)glazing(m,x,.438,.038,b-.201,2.392,0x7d7775,3)
    else if(!((f===front||!i)&&Math.abs(x)<1.17))lightwell(m,x,.888,b-.516,1.774,30,.01)
   }
   if(!i||f===front){
    gate(m,0,.074,.073,1.654,0x7a3b2e)
    steps(m,0,0,2.34,1)
    if(!i)for(let s of [-1,1])strip(m,s*1.478,.041,-.045,.308,6.487,0x984f44,.298)
   }
   if(i!==1)return
   const cx=1.712,w2=9.822
   strip(m,cx,2.647,.085,w2,.619,0x323336,.211)
   for(let j=0;j<count;j++){
    const b=w/count,x=(j+.5-count/2)*b
    for(let s of [-1,1])pane(m,x+s*b*.46,.433,.075,.069,2.202,ecru)
    pane(m,x,.432,.08,b-.14,.586,0xbeb39f)
    if(Math.abs(x-cx)<3.658)continue
    pane(m,x,2.784,.307,b*.566,.045,gilt)
    pane(m,x,2.991,.307,b*.683,.108,ecru)
   }
   m.label(cx,2.952,.31,2.61,.456,'ШТОЛЛЕ','#f3d9a1','#323336',0,'shop')
  })
 }
 function blueCorner({face,frames,front,roof}){
  const h=7.799,navy=0x284568,silver=0xc4c6bf
  roof(h)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,h,navy,11,0x535852,.336)
   // A narrow belt divides the corner shop from the two slanted
   // panels above. The fold points outwards at the roof.
   if(i>1){
    pane(m,0,3.171,.051,w,h-3.231,0x405987,27,3,2)
    pane(m,0,.227,.053,w,2.351,0x4d6477,27,3,1)
    pane(m,0,2.53,.091,w,.627,silver)
    return
   }
   const n=Math.max(2,Math.round(w/.821))
   glazing(m,0,.219,.087,w-.021,2.351,0x50687d,n)
   strip(m,0,2.53,-.043,w+.043,.627,silver,.301)
   m.flat(0,3.167,.126,w+.035,.341,fog,3)
   const tip=1.26
   const D=(x,y)=>.117+tip*(y-3.171)/(h-3.171)*(1-.73*Math.abs(2*x/w))
   const at=(x,y,k=0)=>[x,y,D(x,y)+k]
   for(let j=0;j<n;j++){
    const l=w*(j/n-.5),r=l+w/n
    m.quad(at(l,3.171),at(r,3.171),at(r,h),at(l,h),j%2?0x4a6688:0x436080,27)
    for(let k=0;k<6;k++){
     const y=3.171+k*.764
     m.quad(at(l,y,.013),at(r,y,.013),at(r,y+.041,.013),at(l,y+.041,.013),navy)
    }
    m.quad(at(l-.024,3.171,.035),at(l+.024,3.171,.035),at(l+.024,h,.035),at(l-.024,h,.035),navy)
    m.quad(at(l,h),at(r,h),[r,h,-.072],[l,h,-.072],fog,3)
    m.quad(at(l,h-.099,.035),at(r,h-.099,.035),at(r,h,.035),at(l,h,.035),steel)
   }
   for(let s of [-1,1]){
    const x=s*w*.5
    m.tri([x,3.171,.117],at(x,h),[x,h,.04],navy)
   }
   if(f===front||i===1){
    const x=f===front?0:-w*.139
    gate(m,x,.153,.158,1.706,0xb7c9cb)
    if(f===front)steps(m,0,0,2.47)
    else{
     // The clinic entrance is recessed in the short return.
     pane(m,x,2.384,.215,1.768,.236,0x35475d)
     for(let q=0;q<7;q++)pane(m,x-.686+q*.196,2.442,.222,.12,.064,0xdedbcf)
    }
   }
  })
 }
 function railing(m,x,y,w,flat=false){
  m.box(x,y,.351,w+.043,.152,.79,ecru)
  for(let s of [-1,1]){
   const X=x+s*w*.49
   if(flat)m.quad([X,y+.919,.728],[X,y+.919,0],[X,y+.971,0],[X,y+.971,.728],dark)
   else m.box(X,y+.949,.326,.038,.054,.805,dark)
   for(let j=0;j<5;j++){
    const z=.717-j*.177
    m.quad([X,y+.097,z-.016],[X,y+.097,z+.016],[X,y+.946,z+.016],[X,y+.946,z-.016],steel)
   }
  }
  for(let j=0;j<13;j++)pane(m,x+w*(j/12-.5),y+.074,.728,.032,.919,dark)
  for(let k of [.142,.792,.983])pane(m,x,y+k,.738,w+.038,.046,dark)
 }
 function balcony(m,x,y,w,kind,k){
  // The slab and the two side returns always intersect the wall. Glass
  // modules and the handrails are built on the slab, in the same mesh job.
  const closed=kind!==0
  m.box(x,y,.328,w+.08,.125,.819,0xbab9af,21)
  const rim=closed?.873:.691
  for(let s of [-1,1]){
   let X=x+s*(w/2-.012)
   m.box(X,y+.484,.349,.052,.897,.759,k)
   if(closed)m.box(X,y+1.481,.342,.047,1.128,.743,0x69787c,17)
  }
  pane(m,x,y+.057,.721,w,rim-.057,k,10,w*.84,.51)
  if(closed){
   glazing(m,x,y+rim,.712,w,2.038-rim,kind>1?0x9ca8a7:0x848682,4)
   m.box(x,y+2.068,.339,w+.063,.092,.818,ecru)
   for(let s of [-1,1])pane(m,x+s*(w/2-.023),y+rim,.746,.055,2.038-rim,ecru)
  }else{
   for(let j=0;j<7;j++)pane(m,x+(j/6-.5)*w,y+rim,.729,.031,.27,steel)
   m.box(x,y+.935,.727,w+.078,.049,.053,dark)
  }
 }
 // Three rendered gables above the shopfronts at Teatralnaya 13–19.
 function theatreCrown(m,w,h,lip){
  for(const s of [-1,0,1]){
   const x=s*(w/2-2.27),y=h-.334
   const outline=[[-2.13,0],[-2.13,.718],[-1.661,.718],[-1.47,1.2],[-1.06,1.67],[-.65,2.13],[0,2.28],[.65,2.13],[1.06,1.67],[1.47,1.2],[1.661,.718],[2.13,.718],[2.13,0]]
   const pt=([u,v],d=.167)=>[x+u,y+v,d]
   for(let j=0;j<outline.length-1;j++){
    const a=outline[j],b=outline[j+1]
    m.tri(pt([0,.474]),pt(a),pt(b),0xc9ae89)
    m.quad(pt(a),pt(b),pt(b,-.206),pt(a,-.206),0x926f57)
    if(j&&j<outline.length-2)m.quad(pt(a,.19),pt(b,.19),pt([b[0],b[1]-.118],.19),pt([a[0],a[1]-.118],.19),lip)
   }
   pane(m,x,y+.775,.206,1.05,.771,lip)
   pane(m,x,y+.858,.218,.818,.588,0x4a5254,16)
   pane(m,x,y+.858,.227,.061,.588,lip)
   pane(m,x,y+.551,.216,3.713,.117,lip)
  }
 }
 // The three blocks have different front/back assignments and construction
 // periods. Only the balcony fittings and reveal sections are shared.
 function tenement({id,H,frames,base,face,roof,front}){
  let theatre=id===90307968,shops=id===90442348,storeys=theatre||shops?4:5
  const stop=shops?11.31:H,bays=shops?8:theatre?16:12
  const colour=theatre?0xdcc6ac:shops?0xede0c7:0xc2a27a,lip=theatre?0xe4ddca:0xbdb9ae
  const plate=theatre?0x946557:shops?0x8e807b:0x7d8171
  const pilot=shops?0:1,step=(stop-3.402)/(storeys-1)
  roof(stop)
  if(theatre||shops)face(front,m=>{
   const w=front.L*.5+.191,d=frames[0].L<9?frames[0].L:frames[1].L,a=stop-.087,b=stop+(shops?.955:2.08),i=w-d*.417
   for(let s of [-1,1]){
    let z=s<0?-d-.153:.153
    m.quad([-w,a,z],[w,a,z],[i,b,-d/2],[-i,b,-d/2],shops?0x473e39:0x915c4c,25,w*.732,1.2)
    m.tri([w*s,a,.154],[w*s,a,-d-.154],[i*s,b,-d/2],0x736359,25)
    m.box(s*w*.602,stop+.64,-d/2,.654,3.519,.684,0xc0ad94,7)
    m.box(s*w*.602,stop+2.467,-d/2,.775,.143,.818,0x685f57)
   }
  })
  for(let [i,f] of frames.entries())face(f,m=>{
   let w=f.L,shopRow=i===pilot,long=w>10
   wall(m,w,stop,colour,shops?11:6,shops?0x514f50:theatre?0x997c66:0x815042,.671)
   strip(m,0,stop-.389,-.029,w,.222,lip,.194)
   const entries=courtAxes(id,i)
   if(entries.length&&!shopRow){
     courtElevation(m,{osm:id,axes:entries,w,h:stop,n:storeys,grade:u=>relief.grade(...f.at(u))-base,
       paint:colour,accent:plate,variant:shops?1:theatre?2:0,service:f===front})
     return
   }
   if(shops||theatre){
    pane(m,0,.659,.015,w,2.548,theatre?0xc1aa92:0xc3b4a9,11,w/4,.7)
    strip(m,0,shops?2.894:3.127,-.043,w,shops?.461:.191,shops?dark:lip,.27)
   }
   for(let s of [-1,1]){
    let X=s*(w/2-.339),y=relief.grade(...f.at(X))-base
    m.box(X,(stop+y)/2,.095,.102,stop-y-.1,.116,0x735e50)
    for(let g of [1.971,stop-1.771])m.box(X,g,.113,.154,.079,.173,dark)
   }
   if(shops){
    for(let q=0;q<24;q++)pane(m,0,3.396+q*.312,.012,w,.012,0xcac1b2)
    for(let j=0;j<6;j++)pane(m,0,.733+j*.416,.031,w,.014,steel)
    if(long)for(let s of [-1,0,1]){
     const X=s*w*.349
     m.box(X,stop-.009,-.721,1.56,1.313,1.103,dark)
     m.box(X,stop+.632,-.738,1.754,.098,1.38,dark)
     glazing(m,X,stop+.092,-.152,1.194,.432,0xa9bfcc,3)
    }
   }
   if(!long){
    for(let j=0;j<storeys;j++){
     let y=j?3.878+(j-1)*step:.858
     if(shops){
      for(let s of [-1,1]){
       lightwell(m,s*1.562,y,1.098,1.396,29,.037)
       if(j)strip(m,s*1.562,y+1.411,-.037,1.399,.156,ecru)
      }
     }else for(let s of [-1,1])lightwell(m,s*w*.244,y,1.294,1.453,29)
     if(theatre&&j){
      pane(m,0,y-.59,.022,w,.443,ecru)
      pane(m,0,y-.155,.019,1.278,1.854,0xeee0ca)
     }
    }
    return
   }
   const b=w/bays
   if(theatre&&shopRow)theatreCrown(m,w,stop,lip)
   for(let j=0;j<bays;j++){
    const x=(j+.5-bays/2)*b,g=relief.grade(...f.at(x))-base
    const hasBay=theatre?j%4===0||j===bays-1:shops?j===1||j===4||j===6:j%4===1||j%4===2
    if(shops)for(let r=1;r<storeys;r++)pane(m,x,5.336+(r-1)*step,.103,b*.739,.146,pale)
    if(theatre&&j%4===2)pane(m,x,3.309,.016,b*.521,stop-3.7,0xf5ebd7)
    if(theatre&&shopRow){
     for(const s of [-1,1])pane(m,x+s*.779,3.382,.064,.149,stop-3.671,lip)
     for(let r=1;r<storeys;r++){
      const y=3.848+(r-1)*step
      pane(m,x,y+1.505,.094,b*.801,.131,lip)
      pane(m,x,y+1.632,.092,b*.669,.098,0xbba48c)
     }
    }
    if((f!==front||Math.abs(x)>1.39)&&(!shops||!shopRow||Math.abs(x)>1.42)){
     if(shopRow){
      glazing(m,x,g+.424,.044,b-.356,2.091,0xa3a5a3,3)
      pane(m,x,g+2.02,.079,b-.354,.052,ecru)
      pane(m,x,g+2.572,.189,b-.051,.377,shops?dark:theatre?0xd9cfcb:0x646764)
      if(!shops&&j%3===0)for(let k=0;k<6;k++)pane(m,x,g+.472+.311*k,.069,b-.385,.302,0xafa89a,10)
     }else lightwell(m,x,.938,b*.652,1.426,29+j%4,.022)
    }
    for(let r=1;r<storeys;r++){
     let y=3.848+(r-1)*step
     if(!hasBay||f!==front&&!shopRow){
      lightwell(m,x,y,b*(j%3?.692:.582),1.481,(j*3+r*5)%29===2?12:29+(j*5+r)%4,.021)
      continue
     }
     lightwell(m,x,y-.456,b*.688,1.943,30,.023)
     const kind=(j+r*2)%4
     if(shops||theatre&&shopRow)railing(m,x,y-.525,b*.821,true)
     else balcony(m,x,y-.525,b*.821,kind===3?0:kind,kind===2?ecru:kind===1?0x606f5b:plate)
    }
   }
   if(f===front||shopRow){
    const c=shops?dark:theatre?0x776a5d:0x803635
    let g=relief.grade(f.x,f.z)-base
    steps(m,0,g,2.417)
    for(let s of [-1,1])strip(m,s*1.013,g+.084,-.057,.267,2.521,c,.331)
    gate(m,0,g+.175,.053,1.707,shopRow?c:steel,shopRow)
    strip(m,0,g+2.44,-.051,2.462,.398,c,.457)
    eave(m,0,g+2.525,2.551,.945,c)
   }
  })
 }
 // Medexpert occupies the low gabled annex on the eastern pavement.
 function clinicAnnex({frames,face,front}){
  const h=3.141,c=0x663b38
  for(let [i,f] of frames.entries())face(f,m=>{
   let w=f.L,r=!(i%2)
   wall(m,w,h,0xe3e6e1,11,0x554b44,.326)
   if(i===2)pane(m,0,.332,.014,w,h-.338,0xe7e9e9)
   for(let j=1,n=Math.round(w/.225);j<n;j++)pane(m,w*(j/n-.5),.331,.018,.012,h-.34,0xb7b9b8)
   if(r){
    m.tri([-w/2,h-.02,0],[w/2,h-.02,0],[0,h+1.264,0],ecru,11)
    for(let s of [-1,1])m.beam([s*(w*.5+.228),h-.042,.218],[0,h+1.306,.218],.181,c)
   }else{
    const j=i===1?0:2,half=frames[j].L/2
    m.quad([-w/2-.229,h,.248],[w/2+.229,h,.248],[w/2+.229,h+1.324,-half],[-w/2-.229,h+1.324,-half],c,25,w/3,1.8)
    strip(m,0,h-.136,-.078,w+.4,.146,c,.329)
   }
   for(let s of [-1,1]){
    let x=s*(w/2-.092)
    m.box(x,h*.5,.126,.112,h-.012,.116,c)
   }
   if(i===2){
    for(let [x,W] of [[-2.278,1.061],[.869,1.214]]){
     pane(m,x,.827,.034,W+.17,1.411,c)
     lightwell(m,x,.931,W,1.184,16,.059)
     for(let q=0;q<4;q++)pane(m,x,1.905+.055*q,.13,W,.055,0xd3cfc5)
    }
    pane(m,.887,1.017,.148,.927,.752,0xd4cdc0)
    for(let [W,H] of [[.33,.107],[.104,.355]])pane(m,1.126,1.227-H/2+.132,.157,W,H,0x9a2c30)
    m.label(-.236,2.816,.086,3.291,.513,'МЕДЭКСПЕРТ','#287486','#dde2df',0,'office')
    const badge=-2.269
    for(let s of [-1,1]){
     pane(m,badge+s*.157,2.712,.071,.342,.409,0x258297)
     pane(m,badge+s*.143,2.756,.081,.064,.287,0xe7643e)
     pane(m,badge+s*.143,2.994,.081,.103,.096,0xe7643e)
    }
    pane(m,badge,2.811,.083,.342,.042,0xe7643e)
    gate(m,2.319,.079,.047,1.349,c)
    m.flat(2.319,2.657,.667,2.694,1.311,0x8c959f,27)
    for(let s of [-1,1]){
     m.box(2.319+s*1.268,1.296,1.241,.045,2.634,.045,steel)
     m.box(2.319+s*1.294,2.604,.638,.059,.067,1.332,c)
     m.beam([2.319+s*1.271,2.421,.058],[2.319+s*1.271,2.633,.645],.046,c)
    }
    m.box(2.319,2.614,1.274,2.713,.092,.084,c)
    steps(m,2.319,0,1.734,1)
   }else{
    for(let s of [-1,1]){
     let x=s*w*.257
     pane(m,x,.82,.04,1.613,1.374,c)
     lightwell(m,x,.904,1.457,1.201,30,.059)
    }
    if(f===front)gate(m,0,0,.056,1.271,c,false)
   }
  })
 }
 function books({frames,face,front,H,roof}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,n=w>10?10:3,b=w/n
   wall(m,w,H,0xdcae94,11,0x364b3c,.532)
   strip(m,0,.532,-.024,w,2.533,0x545450,.076)
   for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*b
    for(let q of [3.557,5.963]){
     lightwell(m,x,q,b*.683,1.578,30,.031,0xecefe9)
     pane(m,x,q+1.171,.099,b*.682,.056,pale)
     pane(m,x,q+.456,.11,b*.673,.041,pale)
     for(let s of [-1,1])pane(m,x+s*b*.153,q,.111,.044,1.573,pale)
     if((j+Math.round(q*2))%4===0){
      const X=x+b*.359
      m.box(X,q,.174,.521,.38,.453,0xc1bba8,10)
      for(let v=0;v<4;v++)pane(m,X+.019,q-.127+v*.063,.408,.388,.031,steel)
     }
    }
    if(n===10&&Math.abs(x)<1.213)continue
    if(i===2){
     const W=b*.839,colours=[0x88af61,0xe9b352,0xb94f38]
     glazing(m,x,.538,.071,W,2.151,0xa7a896,3)
     for(let v=-1;v<=1;v++)pane(m,x+v*W/3,.557,.14,.041,2.114,pale)
     for(const s of [-1,1])pane(m,x+s*W*.487,.539,.15,.061,2.143,pale)
     pane(m,x,.594,.095,W-.098,.618,0xf5eddc)
     for(let u=-1;u<2;u++){
      if((j+3*u)%5===0)continue
      let X=x+u*W*.285,h=.297+(j*4+u*3+4)%5*.123
      pane(m,X,1.166,.098,.291,h,colours[(j+1+u)%3])
      pane(m,X,1.261,.119,.294,.033,0xeadcba)
      pane(m,X,1.398,.119,.164,.053,pale)
      if(h>.559)pane(m,X,1.551,.12,.199,.122,0xb7af8d)
     }
     pane(m,x,2.29,.108,W,.051,ecru)
     for(let s of [-1,1])pane(m,x+s*W*.166,.516,.133,.036,2.217,fog)
    }else lightwell(m,x,.934,b*.692,1.541,31,.059)
   }
   if(i===2||f===front){
    gate(m,0,.153,.083,1.847,i===2?ecru:steel)
    steps(m,0,0,2.856)
    if(i===2){
     for(let s of [-1,1])strip(m,s*1.684,-.056,-.014,.553,.763,0x4c603e,.451)
     eave(m,0,2.661,6.12,.672,steel)
     strip(m,0,2.468,-.022,6.012,.653,0x47474a,.725)
     m.label(0,2.795,.714,5.65,.591,'КНИЖНАЯ ЛАВКА','#f9f4e3','#4c5052',0,'shop')
     for(let j=0;j<4;j++){
      const x=2.443+j*.109
      pane(m,x,2.524,.721,.089,.485-j*.035,[0xb83f34,gilt,0x337ab1,0x75af57][j])
     }
    }
   }
  })
 }
 function offices({frames,face,front,H,roof}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   let w=f.L,n=Math.round(w/2.912),b=w/n
   wall(m,w,H,0xedece3,11,0x694e43,.419)
   for(let y of [2.717,5.427])pane(m,0,y,.034,w,.067,0xc3bba4)
   for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*b
    for(let q=0;q<3;q++){
     const y=.669+q*2.675
     if(!q&&f===front&&Math.abs(x)<1.972)continue
     lightwell(m,x,y,b*.632,1.665,29+(j+q)%4,.021)
     if(!q&&(i===1||i===2)){
      m.box(x,2.469,.087,b*.715,.173,.345,0x675044,10)
      const n=j===3?17:j===2?5:1
      for(let k=0;k<n;k++)pane(m,x,2.26-.09*k,.131,b*.651,.088,0x776157,10)
     }
    }
   }
   if(f===front){
    gate(m,0,0,.047,1.765,0x5e493f)
    eave(m,0,2.57,2.663,.64,dark)
   }
  })
 }
 // The clock and screen are opposite the square. A broken horizontal
 // raster on the display is original scenery for the game.
 function clockBank({frames,face,roof,front,H}){
  roof()
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,H,0xacc0c6,11,0x91443d,.383)
   if(i!==3){
    for(let j=0;j<3;j++){
     let y=.313+j*2.636
     if(!j&&f===front){
      for(let s of [-1,1])glazing(m,s*w*.296,y,.036,w*.389,2.139,0x75939d,4)
     }else glazing(m,0,y,.036,w-.476,2.139,0x75939d,Math.round(w*2/3))
    }
    strip(m,0,2.512,-.04,w+.05,.615,fog,.375)
    if(f===front){
     steps(m,0,0,2.722)
     gate(m,0,.159,.059,1.955,steel)
    }
    return
   }
   for(let s of [-1,1]){
    let x=s*5.419
    gate(m,x,.162,.065,1.691,0x909597)
    for(let u of [.31,1.38])strip(m,x+s*u,2.76,-.099,.364,6.897,0xa9b8ba,.381)
    for(let q=0;q<7;q++)strip(m,x+s*.84,3.456+q*.892,-.023,1.253,.113,steel,.222)
   }
   glazing(m,0,.457,.029,8.981,2.035,0x95afb3,17)
   for(let x of [-6.598,-4.274,.548,4.274,6.598])m.cone(x,.073,.27,.11,.11,2.535,0xb8a279,10)
   steps(m,0,0,w-.235)
   strip(m,0,2.494,-.057,w+.09,.774,0xc0caca,.941)
   m.flat(0,3.286,.429,w+.139,.971,fog,3)
   m.label(-2.154,2.869,.899,3.574,.484,'СБЕРБАНК','#196434','#c7d0cf',0,'office')
   for(let j=-4;j<=4;j++)m.box(1.465+j,2.481,.76,.151,.039,.096,0xffe8bc,-1)
   strip(m,0,H-.111,-1.412,10.399,1.323,0xb2b9ba,1.463)
   strip(m,0,3.323,-.025,9.836,5.992,0x899495,.427)
   strip(m,0,3.704,.245,8.463,5.246,dark,.241)
   pane(m,0,3.747,.509,8.274,5.109,0x162329)
   for(let j=0;j<88;j++){
    const y=3.789+j*.057,v=(j*31)%89
    if(v<36)continue
    pane(m,(v-64)*.057,y,.523,v*.054,.029,v>77?0x687d81:0x354149)
   }
   for(let j=-2;j<=2;j++){
    m.box(j*1.829,3.48,.599,.043,.082,.469,dark)
    m.box(j*1.829,3.571,.794,.28,.126,.118,steel)
   }
   const X=-5.872,Y=8.229
   strip(m,X,Y-.813,-.132,1.663,1.661,0x555d5d,.669)
   pane(m,X,Y-.735,.543,1.478,1.485,ecru)
   const point=(a,r)=>[X+sin(a)*r,Y+cos(a)*r,.569]
   for(let i=0;i<12;i++)m.beam(point(i*PI/6,.462),point(i*PI/6,.634),.049,dark)
   for(let a of [.115,1.36])m.beam(point(a,0),point(a,a<1?.316:.512),.057,dark)
  })
 }
 function arch(m,x,y,d,w,h,k){
  let r=w*.504,base=y+h
  pane(m,x,y,d,w,h,k,17)
  const pt=(i,R,D)=>[x+R*cos(i*PI/9),base+R*.53*sin(i*PI/9),D]
  for(let j=0;j<9;j++){
   m.tri([x,base,d],pt(j,r,d),pt(j+1,r,d),0x6a716c,16)
   m.quad(pt(j,r,d+.02),pt(j,r+.086,d+.02),pt(j+1,r+.086,d+.02),pt(j+1,r,d+.02),pale)
  }
  for(let s of [-1,1])pane(m,x+s*(r+.034),y,d+.012,.082,h,pale)
  pane(m,x,y,d+.023,.051,h+.016,ecru)
  pane(m,x,base-.035,d+.019,w,.063,ecru)
  m.flat(x,y,d+.058,w+.218,.163,ecru)
 }
 function scroll(m,x,H,width){
  const path=[[0,2.17],[.13,2.12],[.19,2.04],[.19,1.78],[.223,1.682],[.206,1.494],[.196,1.22],[.253,1.119],[.358,1.039],[.419,1.116],[.471,1.093],[.5,.967],[.5,-.206]]
  for(let s of [-1,1])for(let j=1;j<path.length;j++){
   const P=(i,d)=>[x+s*path[i][0]*width,H+path[i][1],d],a=P(j-1,.17),b=P(j,.17)
   m.quad([a[0],H-.265,.17],[b[0],H-.265,.17],b,a,ecru)
   m.quad(a,b,P(j,-.224),P(j-1,-.224),0xa69779)
   if(j===1||j===3||j===6||j===9||j===11)m.beam(a,b,.088,pale)
  }
  pane(m,x,H+.276,.184,width*.212,1.281,0xddc886)
  pane(m,x,H+1.763,.184,width*.241,.254,0xddc886)
 }
 function bend({face,frames,front,H,roof}){
  roof()
  // One continuous tiled ridge follows the L bend. Seven external edges
  // converge on a three-point skeleton wholly inside the original footprint.
  face(front,m=>{
   m.at()
   const A=[-437.77,H+2.18,-656.641],B=[-443.421,H+2.18,-668.966],C=[-427.636,H+2.18,-684.186]
   const top=[B,A,A,B,B,C,C]
   for(let i=0;i<frames.length;i++){
    const j=(i+1)%frames.length
    const base=i=>{const [x,z]=frames[i].at(frames[i].L/2);return [x,H-.081,z]}
    if(top[j]===top[i])m.tri(base(i),base(j),top[i],0x695a54,25)
    else m.quad(base(i),base(j),top[j],top[i],i<3?0x975748:0x645854,25,frames[i].L*.62,1.62)
   }
   for(let p of [A,C])m.beam(B,p,.158,steel)
  })
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L,main=i>=3&&i<=4,red=i<3,road=main||i===2
   const bays=[7,3,7,1,13,3,11][i],b=w/bays
   wall(m,w,H,red?0xb25b40:0xefe9cc,red?7:11,0x544e47,.726)
   strip(m,0,H-.293,-.129,w+.062,.233,red?0x9b6b53:pale,.362)
   if(road){
    pane(m,0,.714,.028,w,2.479,red?0x875648:0x8e7369,21,w*.443,.998)
    strip(m,0,3.124,-.054,w+.038,.106,ecru,.216)
   }
   for(let j=0;j<bays;j++){
    const x=(j-(bays-1)/2)*b,cap=i===3||i===4&&(j===0||j===5||j===12)
    if(cap)scroll(m,x,H,2.793)
    if(main){
     pane(m,x,3.226,.041,1.335,6.841,0xe4c377)
     for(let q of [3.639,6.005])lightwell(m,x,q,1.067,1.453,29,.042)
     arch(m,x,8.544,.073,1.026,1.42,0x9aa7ad)
     if(cap)for(let y of i===3?[3.316,5.711]:[5.711])railing(m,x,y,1.655)
    }else{
     for(let j=0;j<3;j++)lightwell(m,x,3.611+j*2.429,b*.582,1.51,30+j,.017)
     if(red&&j%3===0)strip(m,x+b*.417,.354,-.032,.094,H-.433,0x895343,.173)
    }
    if(f===front&&Math.abs(x)<.981)continue
    if(main)arch(m,x,.839,.057,1.075,1.603,0x91a0a9)
    else if(road)glazing(m,x,.525,.047,b*.827,2.108,0x818e98,3)
    else lightwell(m,x,.841,b*.541,1.635,30,.022)
   }
   if(main){
    strip(m,0,8.106,-.025,w,.124,pale,.203)
    strip(m,0,2.783,-.044,w,.359,0x50403a,.275)
    for(let j=0;j<Math.ceil(w/.416);j++)pane(m,j*.412-w*.5+.116,H-.376,.135,.125,.186,ecru)
   }
   if(f===front){
    // Reuse two existing atlas signs from north.js and south.js. The
    // lunettes, frames and brackets here belong to the curved shop strip.
    for(let x of [-3.581,7.355]){
     const gold=x>0
     strip(m,x,2.668,.128,5.194,.539,0x423e37,.284)
     if(gold)m.label(x,2.929,.425,4.412,.478,'ЗОЛОТОЙ','#f1deb3','#943829',0,'glass')
     else m.label(x,2.929,.425,3.911,.478,'ОПТИКА','#ad2021','#e6decf',0,'glass')
     for(let s of [-1,1]){
      const X=x+s*2.206
      m.box(X,3.278,.298,.05,.083,.46,dark)
      m.box(X,3.266,.574,.259,.087,.237,steel)
      m.box(X,3.194,.567,.188,.041,.09,0xffd692,-1)
      m.glow(X,3.167,.594,.378,0xffc694)
     }
    }
    for(let j=0;j<7;j++){
     let X=2.087*(j-3)
     pane(m,X,.139,.036,.76,.422,0x334049,16)
     for(let s of [-.235,0,.235])pane(m,X+s,.144,.059,.03,.418,dark)
    }
    steps(m,0,0,2.241,3)
    gate(m,0,.226,.069,1.624,0x654332)
    eave(m,0,2.61,2.346,.796,0x835634)
    for(let s of [-1,1]){
     let x=s*5.662
     m.box(x,H+1.707,-2.671,.719,3.267,.684,0x886553,7)
     m.box(x,H+3.335,-2.671,.827,.138,.825,0x625e55)
    }
   }
  })
 }
 function sash(m,x,y,d,w,a,b,rust=0x8c4334){
  const point=(j,R,H,z)=>[x+R*cos(j*PI/6),y+a+H*sin(j*PI/6),z]
  pane(m,x,y,d,w+.139,a,0x6f3a29)
  pane(m,x,y+.019,d+.013,w,a-.019,0x9ca7a7,17)
  for(let j=0;j<6;j++){
   const inner=v=>point(v,w*.5,b,d+.026)
   m.tri([x,y+a,d+.022],inner(j),inner(j+1),0x6c8084,16)
   m.quad(inner(j),inner(j+1),point(j+1,w*.5+.116,b+.101,d+.061),point(j,w*.5+.116,b+.101,d+.061),rust)
  }
  for(let s of [-1,1])pane(m,x+s*(w/2-.022),y,d+.069,.042,a,ecru)
  pane(m,x,y+a-.047,d+.063,w,.054,pale)
  pane(m,x,y,d+.067,.043,a+b-.036,ecru)
  pane(m,x,y-.067,d+.112,w+.165,.081,dark)
  m.flat(x,y,d+.046,w+.176,.137,ecru)
 }
 // The former experimental physics institute is now an office building.
 // Its central section spans two deeper wings, with a higher bay above
 // the entrance in the courtyard. All roof coordinates below are derived
 // from the footprint in the coordinate system of its southern edge.
 function institute({frames,face,roof,front}){
  const red=0xc47253,rust=0x8c4334,patina=0x4c766d,h=9.112,R=h+1.926
  roof(h)
  face(front,m=>{
   const points=frames.map(f=>{
    const [x,z]=f.at(f.L/2)
    return [(x-front.x)*cos(front.a)-(z-front.z)*sin(front.a),h-.059,(x-front.x)*sin(front.a)+(z-front.z)*cos(front.a)]
   })
   const A=[-11.064,R,-2.36],B=[11.046,R,-2.36],C=[-10.741,R,-10.51],D=[10.736,R,-10.56]
   const centres=[B,A,A,A,C,C,C,A,A,B,B,D,D,D,B,B]
   for(let j=0;j<points.length;j++){
    const i=(j+1)%points.length
    if(centres[i]===centres[j])m.tri(points[j],points[i],centres[j],patina,10)
    else m.quad(points[j],points[i],centres[i],centres[j],patina,10,frames[j].L/2,1.58)
   }
   for(let [a,b] of [[A,B],[A,C],[B,D]])m.beam(a,b,.137,patina)
   for(let x of [-10.978,0,10.939]){
    const z=x>0?1.011:.501
    m.box(x,h+.331,z-.373,.811,.642,.956,patina,10)
    m.tri([x-.497,h+.599,z+.126],[x+.497,h+.599,z+.126],[x,h+1.035,z+.126],patina,10)
    pane(m,x,h+.059,z+.138,.452,.585,dark)
    for(let k=0;k<6;k++)pane(m,x,h+.114+k*.089,z+.149,.447,.027,0x90a7a4)
    for(let s of [-1,1])m.quad([x+s*.563,h+.596,z+.215],[x,h+1.054,z+.215],[x,h+1.054,z-1.771],[x+s*.563,h+.596,z-1.771],patina,10)
   }
   for(let s of [-1,1]){
    let x=s*8.198
    m.box(x,h+1.225,-1.628,.528,2.669,.542,rust,7)
    m.box(x,h+2.535,-1.628,.624,.126,.683,dark)
   }
  })
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L,frontage=i===8,short=w<3
   wall(m,w,h,red,7,0x57443f,.308)
   for(let y of [1.451,4.132,7.112,h-.464])strip(m,0,y,-.047,w+.019,.105,rust,y===1.451?.198:.141)
   if(short)return
   const bays=w>16?9:w>9?7:3,b=w/bays
   for(let j=0;j<bays;j++){
    const x=(j-(bays-1)/2)*b
    if(frontage&&Math.abs(x)<2.64)continue
    if(f!==front||Math.abs(x)>1.479){
     pane(m,x,.592,.023,.752,.574,0x6c6261,29)
     sash(m,x,1.888,.027,.852,1.633,.146)
    }
    const tall=w<7
    sash(m,x,4.374,.029,tall?1.027:.918,tall?3.245:1.961,.508)
    if(!tall)for(let s of [-1,1])lightwell(m,x+s*.243,7.402,.283,.677,30,.002)
   }
   for(let j=0,n=Math.round(w/.301);j<n;j++){
    let x=(j+.5-n/2)*w/n
    pane(m,x,h-.73,.052,.125,.296,0x914837)
    pane(m,x,h-.761,.077,.124,.091,0xd38762)
   }
   for(let s of [-1,1]){
    let x=s*(w/2-.167)
    m.box(x,4.453,.098,.074,8.885,.084,dark)
   }
   if(frontage){
    m.box(0,4.417,.014,5.359,9.931,.294,red,7)
    for(let x of [-1.537,0,1.537])sash(m,x,4.459,.188,1.218,3.126,.583)
    strip(m,0,4.171,-.02,5.583,.165,rust,.353)
    strip(m,0,h+.187,-.057,5.579,.213,patina,.449)
    for(let s of [-1,1])strip(m,1.234*s,.117,.037,.353,3.029,rust,.263)
    steps(m,0,0,2.194,3)
    gate(m,0,.243,.192,1.833,0x552f22,false)
    eave(m,0,2.831,2.839,.867,dark)
   }else if(f===front){
    steps(m,0,0,2.421)
    gate(m,0,.141,.064,1.692,0x663827,false)
    eave(m,0,2.625,2.669,.854,dark)
   }
  })
 }
 // Planeta on Chernyakhovskogo. Twin ribbons and a ringed sphere model
 // the relief sign. A few dark sections interrupt the coloured light.
 function planet({frames,face,front,roof}){
  const h=9.514,bronze=0x663e32
  roof(h)
  for(let [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,h,0x96685c,11,0x655951,.574)
   if(i===6){
    strip(m,0,3.389,-.057,w+.03,5.756,0xb29b67,.148)
    for(let s of [-1,1]){
     for(let q=0;q<3;q++){
      const pt=(j,O)=>[j*.48,6.182+s*(2.175*sin(j*.133+s*.611)+.137*q+O),.107]
      for(let j=-12;j<12;j++)m.quad(pt(j,0),pt(j+1,0),pt(j+1,.091),pt(j,.091),j===-2&&s>0?bronze:[0xb38a5b,0x753329,0x607a82][q],j===-2&&s>0?0:-1)
     }
     for(let j=0;j<2;j++){
      const x=s*(2.597+j*1.491),y=6.063+s*(j?1.434:-1.373)
      for(let t=0;t<6;t++){
       const point=(k,r)=>[x+r*sin(k*PI/6),y+r*cos(k*PI/6),.136]
       m.tri(point(0,0),point(t*2,.437),point(t*2+1,.197),0x4a6686,0)
       m.tri(point(0,0),point(t*2+1,.197),point(t*2+2,.437),0x4a6686,0)
      }
     }
     glazing(m,s*3.48,.473,.072,3.862,2.184,0x797267,3)
     strip(m,s*1.24,.083,-.021,.312,3.138,bronze,.279)
    }
    // The starburst sits on the tilted diamond at the right of the mural.
    const sun=(j,r)=>[4.28+r*cos(j*PI/12),6.253+r*sin(j*PI/12),.194]
    for(let j=0;j<24;j++){
     m.tri(sun(0,0),sun(j,.303),sun(j+1,.303),0x6a4830)
     if(!(j%2))m.tri(sun(j-1,.278),sun(j,.708),sun(j+1,.278),0x6c4b35)
    }
    const point=(q,R,d)=>[R*cos(q*PI/16),6.253+R*sin(q*PI/16),d]
    for(let q=0;q<32;q++){
     m.tri(point(0,0,.382),point(q,1.22,.171),point(q+1,1.22,.171),q%4===0?0x365877:0x416581)
     m.quad(point(q,1.221,.179),point(q+1,1.221,.179),point(q+1,1.295,.179),point(q,1.295,.179),0x678ccd,-1)
     if(q%2===0)m.quad(point(q,1.001,.316),point(q+1,1.001,.316),point(q+1,1.108,.316),point(q,1.108,.316),0xc1c4c0)
    }
    m.glow(0,6.252,.428,2.143,0x5979ba)
    gate(m,0,.148,.037,1.961,bronze)
    steps(m,0,0,2.753)
    strip(m,0,2.815,-.056,w,.568,bronze,.367)
    strip(m,0,9.094,-.199,5.371,.894,0x5c3329,.364)
    m.label(0,9.531,.189,5.15,.823,'ПЛАНЕТА','#e6ce86','#713831',0,'shop')
   }else if(i===4||i===7){
    strip(m,0,.369,-.023,w,h-.485,0x416073,.213)
    glazing(m,0,.622,.215,w-.238,h-.881,0x83a6bb,Math.ceil(w/.946))
    for(let j=0;j<8;j++)pane(m,0,.654+j*1.179,.241,w-.16,.056,ecru)
    m.tri([-w/2,h-.218,.201],[w/2,h-.218,.201],[0,h+1.876,.201],0x758697,17)
    m.quad([0,h-.111,.25],[.061,h-.129,.25],[.061,h+1.835,.25],[0,h+1.835,.25],ecru)
    for(let s of [-1,1]){
     strip(m,s*(w/2-.078),.328,-.051,.142,h-.435,ecru,.341)
     m.beam([s*w/2,h-.193,.218],[0,h+1.875,.218],.109,pale)
     m.quad([s*w/2,h-.176,.196],[0,h+1.861,.196],[0,h+1.861,-.352],[s*w/2,h-.176,-.352],steel,10)
    }
   }else if(w>3){
    for(let j=0,n=Math.round(w/2.717);j<n;j++){
     let x=(j-(n-1)*.5)*w/n
     for(let q=0;q<3;q++)if(q||f!==front||Math.abs(x)>1.039)lightwell(m,x,.974+2.781*q,1.384,1.797,29+(j+q)%4)
    }
    if(f===front)gate(m,0,.048,.077,1.524,0x684239,false)
   }
  })
 }
 // Gymnasium 32. The original H plan has two parallel wings of different
 // heights, joined by a short cross section.
 function school32({frames,face,roof,front}){
  const h=6.223,lip=0x9b493c
  roof(h)
  face(frames[5],m=>{
   const w=frames[5].L
   m.box(0,h+1.169,-3.596,w-.063,2.624,7.211,0xe4d2ae,11)
   m.flat(0,h+2.489,-3.596,w+.076,7.354,fog,3)
   for(let j=-6;j<=6;j++)lightwell(m,j*2.479,h+.385,1.664,1.577,29,.028)
  })
  for(let f of frames)face(f,m=>{
   const w=f.L,n=Math.round(w/2.466)
   wall(m,w,h,0xe3d8ba,0,lip,.522)
   for(let j=0;j<26;j++)pane(m,0,.561+j*.198,.015,w,.011,0xb1a488)
   for(let j=0,N=Math.floor(w/.514);j<N;j++)pane(m,w*(j/N-.5)+.182,h-.514,.035,.23,.234,0xb06342)
   pane(m,0,.533,.023,w,.693,0x8795a4)
   if(f===front){
    pane(m,0,-.093,.045,w,.689,0x99473f,7,w/3,.33)
    foundationShrubs(m,-w*.368,0,.532,5,.849,1.731)
   }
   for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n,b=w/n
    if(f===front&&x>5.991){
     glazing(m,x,.807,.044,b-.267,4.486,0x96a6a8,3)
     for(let q=1;q<=3;q++)pane(m,x,.823+q*1.14,.067,b-.267,.066,ecru)
    }else{
     lightwell(m,x,3.703,b*.742,1.486,29,.018)
     if(f!==front||Math.abs(x)>3.083)lightwell(m,x,1.364,b*.683,1.021,j%2?29:32,.038)
    }
   }
   if(f!==front)return
   strip(m,0,.241,.006,6.087,2.294,0x944f42,.069)
   for(let j of [-1,0,1])gate(m,j*1.935,.246,.089,1.527,0x774039)
   steps(m,0,0,7.22,5)
   for(let s of [-1,1]){
    strip(m,s*3.619,-.116,.02,.39,.682,0x914a3d,1.183)
    for(let d of [.22,1.13])m.box(s*3.62,.837,d,.042,.589,.042,steel)
    m.beam([s*3.62,1.141,.186],[s*3.62,1.141,1.217],.059,steel)
   }
   for(let j=-1;j<=1;j++)pane(m,j*1.935,.343,.215,1.58,.075,ecru)
   eave(m,0,2.756,6.396,.959,ecru)
   strip(m,0,2.583,-.016,6.382,.605,ecru,.981)
   m.label(0,2.892,.983,5.915,.568,'ГИМНАЗИЯ № 32','#74322e','#ece9df',0,'office')
   for(let s of [-1,1]){
    m.beam([s*2.944,1.203,.19],[s*2.944,.866,.924],.047,dark)
    m.box(s*2.944,.468,.916,.042,.821,.04,dark)
   }
  })
 }
 // Brick and pale plaster around the former agricultural faculty, now
 // the old hospital wing at Ivannikova 7. The projecting stair and pair
 // of gables belong to the street side. The courtyard retains ochre brick.
 function agronomy({frames,face,front,roof}){
  const h=7.923,roofColour=0x5b5757,red=0xa8583c,cream=0xe6d4bd,trim=0x9d503c
  roof(h)
  // The decorative brick band follows the gable rake as well as the eaves.
  function rake(m,x,y,u,v){
   const length=hypot(u-x,v-y),n=Math.ceil(length/.37)
   m.quad([x,y,.043],[u,v,.043],[u,v-.286,.043],[x,y-.286,.043],trim,7,length/2,.21)
   m.beam([x,y,.077],[u,v,.077],.099,0x714339)
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    pane(m,mix(x,u,t),mix(y,v,t)-.211,.057,.134,.119,0xd3a47f)
   }
  }
  function gable(m,w,D,p,colour){
   const b=w*.5,top=h+p
   m.tri([-b,h-.13,.031],[b,h-.13,.031],[0,top,.031],colour,colour===cream?37:7)
   for(let s of [-1,1]){
    const X=s*b
    m.quad([X,h,-D],[X,h,.118],[0,top+.035,.118],[0,top+.035,-D],roofColour,25,D/2,b*.518)
    rake(m,X,h,0,top)
   }
   m.tri([-b,h-.145,-D],[b,h-.145,-D],[0,top,-D],colour,7)
   const W=min(.42,w*.14)
   for(let s of [-1,1])lightwell(m,s*(W*.5+.039),h+.194,W,min(1.161,p*.522),16,.036)
  }
  function cellar(m,x,y){
   const w=.647
   pane(m,x,y,.048,w,.525,0x312c29)
   for(let j=0;j<6;j++){
    const point=i=>[x+w*.5*cos(i*PI/6),y+.525+.106*sin(i*PI/6),.048]
    m.tri([x,y+.525,.048],point(j),point(j+1),0x312c29)
   }
   for(let k=-1;k<=1;k++)pane(m,x+k*.167,y,.062,.025,.541,steel)
   for(let v of [.142,.403])pane(m,x,y+v,.065,w,.027,steel)
  }
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L,street=i<=9,stair=i===4||i===20,colour=stair?red:street?cream:0xc39965
   const wing=i===0||i===25||i===26||i===27
   const H=wing?9.342:h
   const foot=street?0xb65f51:0xa75254
   wall(m,w,H,colour,7,foot,1.377)
   if(street&&!stair)pane(m,0,1.378,.014,w,H-1.378,0xe5be9e,37,w/2.37,(H-1.378)/1.973)
   if(wing)strip(m,0,h-.19,-.026,w,.244,colour,.239)
   strip(m,0,1.342,-.044,w,.119,stair?red:0x967260,.197)
   if(w<1.38)return
   if(i===4||i===20)gable(m,w,2.833,1.995,red)
   if(i===8)gable(m,w,7.912,2.419,colour)
   if(i===9||i===11)gable(m,w,3.911,2.494,colour)
   if(i===2||i===6||i===18||i===22){
    // Close the pitched roof at each return, including the two
    // exposed cross-sections beside the taller wing.
    for(let k of [-1,1])m.tri([k*w/2,h-.032,0],[k*w/2,h,-4.002],[k*w/2,h+2.446,-4.002],colour,7)
    m.quad([-w/2,h-.032,0],[w/2,h-.032,0],[w/2,h+2.446,-4.002],[-w/2,h+2.446,-4.002],roofColour,25,w/2,1.667)
   }
   // The end block has a low third row and a flat roof. The brick
   // brackets on the lower ranges are visible from the street.
   if(i===0){
    // Close the higher wing inside its return walls. The courtyard
    // setback is not a rectangle, even though its roof is level.
    const tip=j=>frames[j].at(frames[j].L/2)
    const point=j=>{
     const [x,z]=tip(j),dx=x-f.x,dz=z-f.z
     return [dx*cos(f.a)-dz*sin(f.a),H+.019,dx*sin(f.a)+dz*cos(f.a)]
    }
    const p0=point(0)
    for(const [a,b] of [[1,2],[2,24],[24,25],[25,26],[26,27]])m.tri(p0,point(a),point(b),fog,3)
   }
   const brackets=Math.round(w/.379)
   pane(m,0,H-.426,.032,w,.302,trim,7,w/3,.19)
   for(let j=0;j<brackets;j++){
    const x=(j+.5-brackets/2)*w/brackets
    pane(m,x,H-.415,.053,.147,.283,0x6a392a)
    pane(m,x,H-.342,.078,.099,.149,0xbb774e)
   }
   const bays=i===8?3:i===0?7:i===27?5:Math.max(1,Math.round(w/2.494))
   for(let j=0;j<bays;j++){
    const x=(j-(bays-1)*.5)*w/bays,door=(f===front||i===4)&&Math.abs(x)<1.213
    const width=i===8?.884:street&&!stair?1.236:1.063
    if(!door){
     cellar(m,x,.388)
     if(i===8&&j===0){
      pane(m,x,1.989,.02,width,1.964,0xc3aa90,37,.414,.994)
      strip(m,x,1.964,.01,width+.143,.071,steel,.14)
     }else sash(m,x,1.989,.019,width,1.899,.218,pale)
    }
    sash(m,x,4.995,.019,width,1.947,.235,pale)
    if(wing)lightwell(m,x,7.937,.848,.815,16,.023)
    if(i===20){
     pane(m,x,3.124,.131,.881,1.449,0x768990,16)
     pane(m,x,3.162,.151,.053,1.359,pale)
     strip(m,x,3.021,.075,1.081,.11,ecru,.145)
    }
    for(let y of [2.002,5.013]){
     if(y<3&&(door||i===8&&j===0))continue
     pane(m,x,y+1.311,.103,width,.063,pale)
     pane(m,x,y,.099,.063,1.963,ecru)
    }
   }
   if(f===front||i===4){
    gate(m,0,.142,.054,1.553,0x583931,false)
    steps(m,0,0,2.383)
    strip(m,0,2.542,-.026,1.806,.167,pale,.251)
   }
   if(i===4){
    // Low green railings stop short of the stair entrance. The planting
    // stays in the two recesses, away from the public sidewalk.
    for(let s of [-1,1]){
     const x=s*1.673
     m.box(x,.409,.312,.362,.818,.361,0xdedbd0,21)
     m.box(x,.839,.312,.433,.072,.428,0x729373)
     const length=2.238
     for(let q=0;q<7;q++){
      const u=x+s*(q+.5)*length/7
      m.juniper(u,relief.grade(...f.at(u,.312))-(m.streetLevel??relief.grade(f.x,f.z))-.027,.312,.218,.672+.21*sin(q),71*q+s)
     }
     for(let q=0;q<10;q++){
      const u=x+s*(q+.5)*length/10
      pane(m,u,.051,.568,.033,.455,0x337352)
      for(let k of [-1,1])m.beam([u,.121,.554],[u+k*.105,.414,.554],.023,0x375c4a)
     }
     for(let y of [.088,.476])pane(m,x+s*length*.5,y,.566,length,.051,0x3e7054)
    }
   }
   for(let s of [-1,1]){
    let x=s*(w/2-.133)
    m.box(x,H*.494,.088,.082,H-.122,.102,0x5a4440)
   }
  })
 }
 // Palaestra Albertina. Double lancets above the tall sports hall,
 // clock and relief on the south end of the western wing.
 function palestra({frames,face,front,roof}){
  const h=10.538,rose=0xcd9d8b,rust=0x823e37
  roof(h)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,h,rose,6,0x793d3d,3.151)
   strip(m,0,h-.379,-.027,w,.318,rust,.227)
   if(i===11)return
   if(w<2.278)return
   const sports=i===0||i===1,bays=Math.round(w/(sports?2.827:2.732))
   for(let j=0;j<bays;j++){
    const x=(j-(bays-1)*.5)*w/bays,projection=sports&&j%5===1
    if(projection&&(f!==front||Math.abs(x)>1.106)){
     strip(m,x,-.311,-.059,2.509,h+1.535,rose,.462)
     strip(m,x,.49,.384,1.397,h-.285,rust,.095)
     strip(m,x,h+1.074,-.162,2.664,.202,steel,.714)
     for(let q=0;q<3;q++)for(let s of [-1,1])lightwell(m,x+s*.331,.996+q*3.239,.482,1.575,29,.473)
     continue
    }
    if(i===0&&j===2){
     gate(m,x,.153,.071,1.782,0x532c24)
     steps(m,x,0,2.447)
     eave(m,x,2.757,2.633,.877,steel)
    }else if(f!==front||Math.abs(x)>1.197)lightwell(m,x,.815,1.268,1.899,30,.026)
    if(sports){
     strip(m,x,3.43,-.025,2.129,2.716,rust,.125)
     lightwell(m,x,3.623,1.864,2.394,29,.097)
     for(let s of [-1,1])pane(m,x+s*.334,3.622,.171,.048,2.389,pale)
     for(let k=1;k<=3;k++)pane(m,x,3.624+k*.596,.183,1.856,.046,pale)
     for(const s of [-1,1])sash(m,x+s*.481,7.383,.038,.746,1.298,.591,rust)
    }else{
     lightwell(m,x,3.842,1.388,1.969,31)
     lightwell(m,x,7.131,1.244,1.966,29)
    }
   }
   if(f===front){
    gate(m,0,.143,.069,1.692,0x603837)
    steps(m,0,0,2.292)
    eave(m,0,2.681,2.511,1.039,steel)
   }
  })
 }
 // The low H block and the neighbouring U-shaped block are footprint
 // studies. Materials for unseen elevations are inferred.
 function annexes({id,frames,face,front,roof}){
  const low=id===102611482,h=low?5.991:8.989
  roof(h)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   if(low&&i===2)for(let s of [-1,1])foundationShrubs(m,s*w*.326,0,.486,3,.684,2.519)
   wall(m,w,h,low?0xb76f55:0xe9bcab,low?7:11,low?0x975e49:0x8c665a,.691)
   if(w<1.918)return
   const n=Math.max(1,Math.floor(w/2.447))
   for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n
    for(let q=0;q<(low?2:3);q++){
     if(q===0&&(f===front||!low&&i===3)&&Math.abs(x)<1.816)continue
     const y=.942+q*2.844
     lightwell(m,x,y,low?2.061:1.393,low?1.661:1.739,low?29:31,.032)
     if(!low)pane(m,x,y+1.796,.101,1.677,.121,ecru)
    }
   }
   if(f===front||!low&&i===3){
    if(!low){
     sash(m,0,.126,.055,1.838,2.205,.599,0x80483b)
     for(let s of [-1,1])strip(m,s*1.095,-.08,-.033,.239,2.541,pale,.231)
    }
    gate(m,0,.148,.157,1.661,low?0x527c72:0x652f23)
    steps(m,0,0,2.486)
    if(low)eave(m,0,2.587,2.578,.98,0x527c72)
    else{
     const node=(i,d)=>[1.375*sin(i*.238),2.273+1.106*cos(i*.238),d]
     for(let q=-4;q<4;q++){
      m.quad(node(q,0),node(q+1,0),node(q+1,.892),node(q,.892),0x6a7167,10)
      m.beam(node(q,.892),node(q+1,.892),.051,steel)
      if(!(q%2))m.beam(node(q,0),node(q,.892),.048,dark)
     }
     for(const s of [-1,1]){
      const x=s*1.107
      m.beam([x,.061,.814],node(s*4,.814),.038,dark)
      m.beam([x,2.39,.814],node(s*3,.814),.029,dark)
     }
    }
   }
   strip(m,0,h-.476,-.014,w,.136,low?0x864939:ecru,.191)
   if(i%2===0)m.box(w*.5-.122,h/2-.186,.071,.089,h-.18,.106,steel,10)
  })
 }
 // The clock relief belongs to the continuation of the hall on a
 // separate OSM outline. The two buildings share a blind party wall.
 function clockWing({frames,face,roof}){
  const h=10.538,rust=0x9a4131
  roof(h)
  for(const [i,f] of frames.entries())face(f,m=>{
   const w=f.L
   wall(m,w,h,0xd7b798,6,0x603e37,2.716)
   if(i===5||w<1.6)return
   if(i===3||i===4)strip(m,0,h-.245,-.133,w,.232,0x502e29,.317)
   if(i===3){
    for(let x of [2.414,4.401]){
     lightwell(m,x,.39,1.573,1.978,17)
     lightwell(m,x,3.664,1.286,1.879)
     sash(m,x,6.901,.041,1.095,1.554,.297)
    }
    strip(m,3.216,2.438,-.127,4.851,.565,0x473e35,1.219)
   }else{
    for(let j=0,n=Math.round(w/2.366);j<n;j++){
     let x=(j-(n-1)*.5)*w/n
     lightwell(m,x,.424,1.535,1.877,17)
     lightwell(m,x,3.633,1.272,1.954,29)
     sash(m,x,6.901,.041,1.115,1.59,.281)
    }
   }
   if(i===3){
    m.at(...f.at(-2.328),f.a)
    const w=6.52
    strip(m,0,2.77,-.064,w,8.921,rust,.199)
    for(let j of [-3,-1,1,3])strip(m,j*(w-.246)/6,2.767,.087,.194,8.996,ecru,.216)
    for(let j=0;j<7;j++){
     let x=j%2?.662:-.653
     strip(m,x,3.017+j*1.092,.137,w-1.446,.122,ecru,.175)
     if(j<5)for(let k=0;k<6;k++){
      let X=k*.832-2.067
      if((j+2*k)%5===0)continue
      strip(m,X,3.224+j*1.092,.145,.673,.711,(k+j)%2?0x49332b:0x594537,.184)
      pane(m,X,3.395+j*1.092,.346,.276,.279,gilt)
     }
    }
    strip(m,0,11.629,.032,w,.174,pale,.331)
    const point=(j,r,d)=>[r*sin(j*PI/12),10.093+r*cos(j*PI/12),d]
    for(let j=0;j<24;j++){
     m.tri(point(0,0,.343),point(j,1.012,.343),point(j+1,1.012,.343),0xc1bba4)
     if(!(j%2))m.beam(point(j,.751,.369),point(j,.916,.369),.068,steel)
    }
    m.beam(point(0,0,.386),point(1,.697,.386),.052,dark)
    m.beam(point(0,0,.385),point(16,.517,.385),.061,dark)
    glazing(m,-.92,.241,.077,4.184,2.145,0x65655a,4)
    gate(m,2.328,.053,.147,1.76,steel)
    strip(m,0,2.439,-.161,w,.564,0x473e35,1.224)
   }
  })
 }
 return function uptown(ctx,osm,k,n,p,t){
  switch(osm){
   case 138936599: build(ctx,osm,n,p,t,jubilee);return true
   case 266073060: build(ctx,osm,n,p,t,western);return true
   case 149097944: build(ctx,osm,n,p,t,pieShop);return true
   case 149097943: build(ctx,osm,n,p,t,blueCorner);return true
   case 90442348: build(ctx,osm,n,p,t,tenement);return true
   case 90307968: build(ctx,osm,n,p,t,tenement);return true
   case 90441058: build(ctx,osm,n,p,t,tenement);return true
   case 105154961: build(ctx,osm,n,p,t,offices);return true
   case 105154960: build(ctx,osm,n,p,t,books);return true
   case 116094610: build(ctx,osm,n,p,t,clinicAnnex);return true
   case 101820200: build(ctx,osm,n,p,t,bend);return true
   case 117557609: build(ctx,osm,n,p,t,clockBank);return true
   case 105730124: build(ctx,osm,n,p,t,institute);return true
   case 105730140: build(ctx,osm,n,p,t,planet);return true
   case 89826307: build(ctx,osm,n,p,t,school32);return true
   case 95948014: build(ctx,osm,n,p,t,agronomy);return true
   case 176281193: build(ctx,osm,n,p,t,palestra);return true
   case 102611482: build(ctx,osm,n,p,t,annexes);return true
   case 105730146: build(ctx,osm,n,p,t,annexes);return true
   case 176281195: build(ctx,osm,n,p,t,clockWing);return true
   default:return false
  }
 }
})()
