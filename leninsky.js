'use strict'
// Ленинский проспект, 81 and 30. Use the survey outline except for the recessed mall entrance.
// Each job is attached to one façade, with local +Z facing the street.
// The cadastral ring follows the projection above the entrance. The
// recessed glazing, plinth and collision segments use this street section.
function plazaCorner(p){
 const X=-194.65,Z=-297.25,A=3,turn=3.2,side=11.6
 const corner=(u,d)=>[X+u*cos(A)+d*sin(A),Z-u*sin(A)+d*cos(A)]
 const edge=(i,l)=>{
   const j=i*2,x=p[j+2],z=p[j+3],dx=p[j]-x,dz=p[j+1]-z
   return [x+l*dx/hypot(dx,dz),z+l*dz/hypot(dx,dz)]
 }
 const ring=[p[0],p[1],...edge(0,turn),...corner(4.16,1.98),...corner(2.84,1.98),
   ...corner(2.84,0),...corner(-4.16,0),...edge(4,side),...p.slice(10)]
 return {X,Z,A,turn,side,corner,ring}
}
function leninsky(ctx,osm,k,n,p,t){
 if(osm!==48817194&&osm!==138936592)return false
 const hotel=osm===48817194
 const {job,spot,light,lineWall,corners}=ctx
 const steel=0x9ca7ad,frame=0x42484e,black=0x1f252b,ice=0xd9dfe1,ivory=0xe5e2d7
 const warm=0xffd49d,stone=0xbcb8af,glass=0x395069,bronze=0xad8262
 const H=hotel?23.46:12.43
 const x0=hotel?-171.4:-201.7,z0=hotel?-327.1:-302.15
 const street=relief.grade(x0,z0),datum=hotel?street:street+2.01
 // A single level roof, plinths cut down the slope of the old hill.
 const mount=(x,z,a,fn,detail=false,h=datum)=>job(x,z,fn,detail,a,h)
 const pane=(m,x,y,z,w,h,c,tex=0,u=1,v=1)=>m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,tex,u,v)
 function trim(m,x,y,z,w,h,d,c,tex=0){
  const l=x-w/2,r=x+w/2
  pane(m,x,y,z+d,w,h,c,tex,w/3,h/3)
  m.flat(x,y+h,z+d/2,w,d,c);m.flat(x,y,z+d/2,w,d,tint(c,.6))
  for(let u of [l,r])m.quad([u,y,z],[u,y+h,z],[u,y+h,z+d],[u,y,z+d],tint(c,.74))
 }
 const chars={
  Ь:'0700 034352514000',К:'0007 032357 2350',А:'002750 1343',Л:'0010275750',И:'07005750',Н:'0700 0353 5750',
  Г:'000757',Р:'00074756544303',Д:'011727474150 0151 0100 5150',Ш:'07005057 2720',П:'00075750',З:'061747565443235241401001',
  О:'100106174756514010',С:'5647170601104051',Т:'0757 2720',Ц:'07004047 405050',У:'0723 57231000',
  Ф:'131424445556454010010613 2720',Е:'57070050 0343'
 }
 // Open individual channel letters, including their returns. The framework is
 // visible between the letters of the hotel's rooftop sign.
 function sign(m,text,cx,y,z,span,h,col,thick=.145){
  const step=span/text.length,w=h*thick/2
  for(let i=0;i<text.length;i++)for(let stroke of (chars[text[i]]||'').split(' ')){
   const x=cx+step*(i-(text.length-1)*.5)
   for(let j=0;j+3<stroke.length;j+=2){
    const u=x+(+stroke[j]-2.5)*step*.136,v=y+stroke[j+1]*h/7
    const a=(stroke[j+2]-stroke[j])*step*.136,b=(stroke[j+3]-stroke[j+1])*h/7
    if(!a&&!b)continue
    const r=w/hypot(a,b)
    const pt=(s,l,d)=>[u+a*(l+(2*l-1)*r)+s*b*r,v+b*(l+(2*l-1)*r)-s*a*r,z+d]
    const q=[pt(-1,0,0),pt(1,0,0),pt(1,1,0),pt(-1,1,0)]
    const back=q.map(([x,y,z])=>[x,y,z-w*1.17])
    m.quad(...q,col)
    for(let n=0;n<4;n++){
     const next=(n+1)%4
     m.quad(q[n],q[next],back[next],back[n],tint(col,.49))
    }
   }
  }
 }
 function vestibule(m,w,c,canopy){
  const M=w*.5,half=min(.92,w*.19)
  trim(m,0,.02,-.02,w+.42,.127,.68,0x645d58,21)
  pane(m,0,.135,.064,w,2.77,black)
  for(const s of [-1,1]){
    const x=half*s*.5
    pane(m,s*(M+half)*.5,.184,.076,M-half-.107,2.24,glass)
    pane(m,x,.162,.083,half-.053,2.234,0x283845)
    pane(m,x,.233,.097,half-.113,2.053,0x86909b,17)
    m.box(x,1.52,.118,half-.079,.138,.038,c,10)
    m.box(x,.303,.121,half-.061,.159,.053,steel,10)
    for(let q of [half,M])m.box(q*s,1.5,.128,.071,2.727,.122,c,10)
    m.box(.137*s,1.249,.217,.045,.617,.041,steel)
    for(let y of [.954,1.534])m.box(.137*s,y,.159,.05,.04,.16,steel)
    m.box(s*(M-.28),1.497,.128,.249,.29,.034,0xe0d4b8,14,.36)
  }
  trim(m,0,2.396,.042,w,.073,.118,c)
  m.box(0,1.279,.108,.056,2.258,.126,c)
  pane(m,0,2.504,.088,w-.114,.297,0x344653)
  trim(m,0,2.838,-.036,w+.5,.154,canopy,c,10)
  m.flat(0,3.012,canopy*.5,w+.52,canopy,ice,3)
  for(let x of [-1,1]){
    m.box(x,2.821,canopy*.69,.617,.031,.127,warm,-1)
    m.glow(x,2.807,canopy*.71,.81,0xd18c52)
  }
  m.shadow(0,.045,.521,w*1.66,2.31)
 }
 const faces=[]
 corners(p,(x,z,u,v,L,a)=>{
   // Replace the short returns of the cadastral outline with the
   // recessed public entrance and the angled DNS shopfront below.
   if(hotel||faces.length>4)lineWall(x,z,u,v,.063,H)
   const theta=a+PI,dx=cos(theta),dz=-sin(theta)
   const pt=(l,d=0)=>[u+l*dx+sin(theta)*d,v+l*dz+cos(theta)*d]
   faces.push({x,z,u,v,L,a:theta,pt})
 },true)
 function door(x,z,a,w,col,depth){
   mount(x,z,a,m=>vestibule(m,w,col,depth),false,relief.grade(x,z))
   spot(x+sin(a)*.56,z+cos(a)*.56,'locked',undefined,a)
   light(x+sin(a),2.52,z+cos(a),4.7,0xfac281)
 }
 function roof(){
   mount(x0,z0,0,m=>{
    m.at()
    for(let i=0;i<t.length;i+=6){
      if(hotel&&[0,2,4].some(j=>t[i+j]===p[16]||t[i+j]===p[18]))continue
      const point=j=>[t[i+j],H,t[i+j+1]]
      m.tri(point(0),point(2),point(4),ice,3)
    }
   })
 }
 function lodging(){
  // The wide canopy is in OSM as a projection of the footprint. Its lower
  // level follows that outline; the seven guest floors span it in one plane.
  const X=-166.6,Z=-331.3,A=-.186313604
  const address=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
  const at=(u,v,f,detail=false)=>mount(...address(u,v),A,f,detail)
  const cap=0x605e5b,white=0xe3e0d9
  const floorH=2.61
  function guest(m,x,y,w,j,col){
    const h=1.65,glass0=(col*29+j*17+71)%53===19
    pane(m,x,y,.048,w,h,0x343b42)
    pane(m,x,y+.066,.067,w-.115,h-.125,glass0?0xf8c595:0xa2b4bc,glass0?12:17)
    pane(m,x-w*.157,y,.076,.059,h,0xafacab)
    pane(m,x,y+1.191,.078,w,.043,0x949695)
    m.flat(x,y-.022,.106,w+.076,.241,0x8e8d88)
    pane(m,x,y-.107,.199,w+.06,.086,0x737576)
  }
  for(let b=0;b<4;b++){
    const L=47.074/4,cx=(b-1.5)*L
    at(cx,0,m=>{
      pane(m,0,-1,0,L+.006,H+1,white,11,L/3.5,H/4.2)
      trim(m,0,3.064,.003,L,.41,.327,0xd2cfc8)
      trim(m,0,3.491,.003,L,.501,.176,0xdad7ce,11)
      trim(m,0,4,.075,L,.116,.302,ice)
      for(let j=0;j<7;j++){
        const y=4.442+j*floorH
        pane(m,0,y+.352,.043,L,1.631,0x4b5155)
        for(let i=0;i<6;i++)guest(m,(i-2.5)*L/6,y+.326,1.74,j,b*6+i)
        pane(m,0,y-.192,.081,L,.428,0xeaeae4,11,L/3.5,.15)
        pane(m,0,y+.229,.092,L,.044,0x96948f)
      }
      for(let i=0;i<6;i++){
        const x=-L/2+i*L/6
        trim(m,x,4.225,.059,i===0?.414:.156,17.989,i===0?.313:.158,white,11)
      }
      pane(m,0,22.352,.058,L,.543,0x45484b)
      for(let i=0;i<16;i++)pane(m,(i-7.5)*L/16,22.376,.071,.061,.455,0xb7b9b8)
      trim(m,0,22.894,.04,L,.419,.233,0x53a5bc)
      trim(m,0,H-.161,0,L,.161,.306,cap)
      m.flat(0,H+.019,.125,L,.399,ice,3)
      // Dark shopfronts under the rooms.
      pane(m,0,-.708,.012,L,3.728,0x30414d)
      for(let i=0;i<6;i++){
        const x=(i-2.5)*L/6
        if(abs(x+cx+3.84)<4.96)continue
        const sill=max(.271,sillGrade(m,x,.034,L/6-.076,datum)+.107)
        pane(m,x,sill,.034,L/6-.076,2.487-sill,0x888d91,17)
        m.box(x-L/12,.996,.112,.166,4.204,.27,0xd7d3cb,11)
        m.box(x,2.64,.177,L/6,.102,.22,bronze)
      }
      pane(m,0,-.68,.176,L,.99,0x524f4e,21,L/3,.41)
    })
    at(cx,0,m=>{
      for(let j=0;j<7;j++)for(let i=0;i<6;i++){
        const x=(i-2.5)*L/6,y=4.768+j*floorH
        if((i*73+j*31+b*23)%17===1){
          m.box(x+.402,y-.471,.29,.701,.402,.412,0xcac7bf,10)
          for(let k=0;k<4;k++)pane(m,x+.402,y-.596+k*.071,.502,.515,.024,0x343b40)
        }
        if((i+j+b*2)%7===3)pane(m,x+.42,y+.067,.088,.67,1.5,0xb4a89c,5)
      }
    },true)
  }
  // The canopy and central entrance project to the front of the mapped portico.
  at(-3.782,4.948,m=>{
    trim(m,0,2.96,-5.093,9.94,1.02,6.37,0xddd8cb,11)
    m.flat(0,4.015,-1.92,10.06,6.524,ice,3)
    trim(m,0,2.884,-4.99,9.83,.113,6.287,0x504a42)
    sign(m,'КАЛИНИНГРАД',0,3.193,1.414,8.247,.536,0x845d34,.154)
    pane(m,0,-.116,0,9.57,3.186,0x273238)
    for(let s of [-1,1]){
      const x=3.73*s
      const sill=max(.165,sillGrade(m,x,.025,1.878,datum)+.118)
      pane(m,x,sill,.025,1.878,2.725-sill,0x8d999e,17)
      trim(m,4.585*s,-.2,0,.369,3.18,.216,stone,21)
      trim(m,3.906*s,-.1,.15,.641,.605,.535,0x6a5542,21)
      m.juniper(3.9*s,.473,.423,.354,1.187,473+s)
    }
    for(let i=0;i<10;i++)m.box((i-4.5)*.877,4.161,-.6,.035,.336,.039,0x828381)
  })
  door(...address(-3.782,4.948),A,5.206,bronze,1.094)
  // The hotel name sits in two rows on a raised white panel above
  // the entrance. Leave the corner strips blue down to the shop floor.
  at(-3.782,0,m=>{
    trim(m,0,H-1.397,-1.149,13.716,3.394,1.539,white,11)
    m.flat(0,H+2.033,-.397,13.823,1.683,ice,3)
    sign(m,'ГОСТИНИЦА',0,H+.604,.532,9.746,.849,0xc32c29,.174)
    sign(m,'КАЛИНИНГРАД',0,H-.922,.566,12.363,1.066,0xc32c29,.162)
  })
  for(const s of [-1,1])at(s*22.557,0,m=>{
    for(let j=0;j<7;j++){
     const y=4.225+j*floorH
     trim(m,0,y,.118,1.934,.48,.246,0x4c9cbc,11)
     pane(m,0,y+2.183,.219,1.937,.426,0x448fae,11)
    }
    trim(m,0,22.352,.111,1.942,.917,.221,0x4792ab,11)
    for(const side of [-1,1])trim(m,side*.943,4.209,.181,.085,18.963,.168,0x63b5c8)
  })
  at(-4,-3.987,m=>{
    m.box(0,H+.67,0,7,1.334,3,stone,11)
    m.box(0,H+1.378,0,7.26,.15,3.19,ice,3)
    for(let x of [-1.73,1.73]){
      m.box(x,H+2.931,0,.074,3.167,.075,frame)
      for(let j=0;j<4;j++)m.box(x,H+3.14+j*.366,0,1.94,.035,.046,steel)
    }
  })
  for(const [index,{L,a,pt}] of faces.entries()){
    if(index>=6&&index<=10&&index%2===0)continue
    const lower=index===7||index===9
    const h=lower?2.978:H
    const groups=Math.ceil(L/16)
    for(let g=0;g<groups;g++){
      const length=L/groups
      mount(...pt(length*(g+.5)),a,m=>{
        pane(m,0,-.85,0,length+.01,h+.85,white,11,length/4,h/3)
        pane(m,0,-.72,.012,length,1.13,0x6a6561,21,length/2,.67)
        if(lower){
          const sill=max(.32,sillGrade(m,0,.035,length-.14,datum)+.149)
          pane(m,0,sill,.035,length-.14,2.68-sill,0x738999,17,2,1)
          return
        }
        trim(m,0,h-.196,0,length,.218,.221,cap)
        trim(m,0,3.274,0,length,.489,.194,ivory)
        const bays=max(1,Math.round(length/2.1))
        if([5,12,14].includes(index))return
        for(let i=0;i<bays;i++){
          const x=(i+.5-bays/2)*length/bays
          const sill=max(.324,sillGrade(m,x,.039,length/bays-.258,datum)+.15)
          pane(m,x,sill,.039,length/bays-.258,2.98-sill,0x7d8d98,17)
          for(let j=0;j<7;j++)pane(m,x,4.77+j*floorH,.047,length/bays*.769,1.63,0xa4b4c1,16)
        }
        if(index===13){
          trim(m,0,4.2,.059,3.35,h-4.418,.134,0x535966,27)
          for(let j=0;j<7;j++)trim(m,0,4.153+j*floorH,.166,3.5,.199,.168,ivory)
        }
      })
    }
  }
  for(let [x,text] of [[-16.05,'КАФЕ'],[7.94,'СУШИ']]){
    at(x,0,m=>{
      trim(m,0,2.534,.114,4.486,.572,.367,0x3c3934)
      sign(m,text,0,2.679,.532,3.74,.281,0xd9b782)
      m.flat(0,2.531,.565,4.312,.923,frame)
      for(let i=0;i<4;i++)m.box(i-1.5,2.513,.754,.071,.021,.065,warm,-1)
    })
  }
 }
 function shopping(){
  // Distances run from south to north on edges 5 and 4, east to west on 0.
  const {X,Z,A,turn,side,corner,ring}=plazaCorner(p)
  lineWall(...faces[0].pt(turn),...faces[0].pt(faces[0].L),.063,H)
  lineWall(...faces[4].pt(0),...faces[4].pt(side),.063,H)
  const cream=0xd6c6a9,slate=0x8a7b73,azure=0x426580,red=0xe43224
  const at=(i,u,fn,d=0)=>mount(...faces[i].pt(u,d),faces[i].a,fn)
  const grade=(i,u,d=0)=>relief.grade(...faces[i].pt(u,d))-datum
  const deck=-1.24,high=17.64
  function screen(m,x,y,z,w,h,cols,rows,shade=azure){
    const dx=w/cols,dy=h/rows
    for(let i=0;i<cols;i++){
      const u=x-w/2+i*dx
      pane(m,u+dx/2,y,z,dx,h,tint(shade,.92+.09*sin(i*31+x)),27,1,h/5)
      m.box(u,y+h/2,z+.025,.051,h,.07,steel,10)
    }
    for(let j=0;j<=rows;j++)m.box(x,y+j*dy,z+.037,w,.056,.072,steel,10)
    m.box(x+w/2,y+h/2,z+.025,.051,h,.07,steel,10)
  }
  function window(m,x,y,w=.62,h=1.38,d=.06){
    pane(m,x,y,d,w,h,frame)
    pane(m,x,y+.06,d+.012,w-.086,h-.27,azure,27)
    for(let j=1;j<=3;j++)pane(m,x,y+h-.05*j,d+.02,w-.06,.017,steel)
    trim(m,x,y-.06,d,w+.07,.06,.12,stone)
  }
  // Square cladding seams and the darker service plinth turn all the corners.
  for(const [i,{L}] of faces.entries()){
    if(i>0&&i<4)continue
    const start=i===0?turn:0,run=(i===4?side:L)-start,n=Math.ceil(run/12)
    for(let k=0;k<n;k++){
      const w=run/n,x=start+(k+.5)*w
      at(i,x,m=>{
        const plinth=i===0?1.13:i===7?Math.max(-1,grade(i,x)+3.3):.28
        pane(m,0,-6.8,0,w+.01,H+6.8,cream,6,w/3,(H+6.8)/3)
        // The large porcelain panels are almost the same tone. Use fine
        // recessed joints rather than the alternating stone floor tile.
        if(i!==7){
          const cols=Math.ceil(w/.86),joint=0x9d9380
          for(let j=0;j<cols;j++)pane(m,j*w/cols-w/2,plinth,.009,.017,H-plinth,joint)
          for(let y=H-.28;y>plinth;y-=.81)pane(m,0,y,.009,w,.017,joint)
        }
        pane(m,0,-6.8,.019,w+.005,plinth+6.8,slate,11,w/2.5,(plinth+6.8)/2.5)
        trim(m,0,H-.23,-.05,w,.23,.27,ice)
        if(i!==7)return
        for(let l=0;l<2;l++)for(let r=0;r<(x<29?4:3);r++)for(let s of [-1,1])
          window(m,(l-.5)*w/2+s*.68,plinth+.53+r*2.65,.66,1.3)
        trim(m,0,plinth-.17,.04,w,.17,x<29?1.32:.29,cream)
        const y=grade(i,x)
        if(k===1||k===2||k===4){
          trim(m,0,y,.06,4.36,3.04,.13,frame)
          for(let j=0;j<21;j++)pane(m,0,y+.14*j,.21,4.08,.129,0x939296,10)
          for(let s of [-1,1])m.box(s*2.18,y+.56,.29,.12,1.15,.22,0xeab54b)
        }
      })
    }
  }
  // Office wing above the parking entrance. Five broad banks of windows
  // over two rows of vents, with a terrace returning around the end.
  at(5,10,m=>{
    m.box(0,(high+.3)/2,-5.27,20,high-.3,10.56,cream,6,5)
    for(let i=0;i<28;i++)pane(m,i*.726-9.83,.3,.017,.024,high-.3,0xa69b85)
    for(let j=0;j<22;j++)pane(m,0,.68+j*.8,.018,20,.022,0xa69b85)
    for(let i=0;i<=16;i++)m.box(i*1.225-9.8,high+.32,0,.036,.69,.038,steel)
    m.box(0,high+.67,0,19.65,.042,.044,steel)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const x=-8.49+i*2.91,y=6.7+j*2.67
      trim(m,x,y,.033,2.52,1.95,.104,frame)
      screen(m,x,y+.1,.146,2.39,1.69,4,2)
    }
    for(let j=0;j<6;j++)for(let x of [5.06,6.81])window(m,x,1.05+j*2.72)
    screen(m,8.05,1,.075,1.06,16,2,12)
    for(let j=0;j<2;j++)for(let i=0;i<11;i++){
      if(j&&i<4)continue
      window(m,-9.41+1.31*i+(i%2)*.28,1+j*2.78)
    }
    for(let j=0;j<2;j++)screen(m,-8.28+j*3,3.64,.081,2.72,1.84,4,1)
    trim(m,-6.64,3.33,.038,6.77,.54,1.22,cream,11)
    for(let j=0;j<11;j++)m.box(-9.85+j*.63,4.07,1.19,.035,.43,.035,steel)
    m.box(-6.64,4.29,1.19,6.76,.04,.04,steel)
    for(let j=0;j<10;j++)window(m,-9+j*1.86,-1.54,.79,.68)
    trim(m,9.3,10.2,.04,1.46,7.18,.16,0xba692d)
    for(const [j,label] of ['DNS','ГИПЕР','2 ЭТАЖ'].entries())m.label(9.3,16.75-j*.81,.214,1.43,.62,label,'#fff5df','#ad5224')
    for(let j=0;j<3;j++)for(let s of [-1,1])pane(m,9.3+s*.34,11.67+j*.93,.22,.46,.54,ivory)
    trim(m,0,high-.2,.02,20,.17,.37,ice)
    // The parking ramp is closed for the night.
    const bottom=grade(5,4.12)
    trim(m,-5.88,bottom,.04,4.6,2.47,.16,black)
    for(let j=0;j<17;j++)pane(m,-5.88,bottom+j*.138,.211,4.31,.126,0x393e43,10)
    m.address(.19,-5.88,bottom+2.72,.34,4.35,.61,'P   ПАРКИНГ   ↓','#ffffff','#203854')
    for(let s of [-1,1])for(let i=0;i<6;i++)m.box(-5.88+s*2.17,bottom+.1+i*.2,.27,.15,.2,.17,i%2?black:0xe9b44c)
  })
  // Keep the locked service door at the original office address.
  door(...faces[5].pt(13.43,.194),faces[5].a,2.14,steel,.74)
  at(6,6.52,m=>{
    m.box(0,14.95,-3.3,13,5.38,6.62,cream,11)
    for(let i=0;i<4;i++){
      const h=6.7+i*2.67
      screen(m,.82,h,.08,9.48,1.88,12,2)
      trim(m,4.15,h-.37,.03,4.72,.43,.88,cream)
    }
    trim(m,3.45,3.33,.03,6.17,.54,1.21,cream)
    for(let j=0;j<6;j++)window(m,-5+j*1.98,1.05)
  })
  // Paved apron and the two lines of pedestrian railing on Wagner.
  // Stop at the kerb cuts, leaving both crossings and the phone open.
  ctx.projected(-196,-302,m=>{
    const edge=[[-219,-305.05],[-197.5,-308.36],[-189.8,-309.1],[-186.28,-304.28],[-182.5,-296.6],[-180.49,-286.94],[-190.8,-286],[-195,-297],[-219,-299.34]]
    const put=([x,z])=>m.point([x+196,.033,z+302],0x927c70,2,x/1.26,z/1.26)
    for(let i=2;i<edge.length-2;i++){
      put(edge[1]);put(edge[i+1]);put(edge[i])
    }
    put(edge[8]);put(edge[1]);put(edge[0])
    put(edge[8]);put(edge[7]);put(edge[1])
  })
  function rail([x,z],[u,v],n){
    const L=hypot(u-x,v-z),step=L/n
    lineWall(x,z,u,v,.061,1)
    ctx.projected((x+u)/2,(z+v)/2,m=>{
      for(const h of [.18,.87])m.box(0,h,0,L,.046,.054,steel,10)
      m.flat(0,.898,0,L,.06,ice,3)
      for(let j=0;j<=n;j++){
        const d=step*j-L/2
        m.box(d,.49,0,.071,.96,.071,steel,10)
        m.box(d,.965,0,.091,.045,.091,ice,3)
        if(j<n)for(const h of [.2,.86])m.beam([d,h,0],[d+step,1.06-h,0],.033,steel)
      }
    },true,Math.atan2(z-v,u-x))
  }
  for(const s of [-1,1])rail([-219,-307.09+s*2.08],[-203,-309.45+s*2.08],10)
  rail([-186.37,-304.33],[-182.66,-296.4],6)
  rail([-182.66,-296.4],[-180.79,-287.17],6)
  // The clipped crowns along Leninsky are bare in January. Keep gaps
  // between the pits for the checkpoint and the access to parking.
  ctx.afterPlanting.push(()=>{
    for(const [x,z,size] of [[-183.74,-295.5,1.42],[-181.31,-285.5,1.54],[-180.8,-277,1.44],[-183.78,-268.5,1.39]])
      ctx.tree(x,z,size)
  })
  // Give way and end of one-way street, facing traffic out of Wagner.
  lineWall(-191.75,-308.57,-191.75,-308.49,.082,3.37)
  mount(-191.75,-308.53,-1.424,m=>{
    m.box(0,1.63,0,.073,3.34,.073,steel,10)
    for(const [d,r,c] of [[.032,.49,0x848582],[.061,.48,0xb73228],[.066,.345,ivory]])
      m.tri([-r,3.09+r*.5,d],[0,3.09-r,d],[r,3.09+r*.5,d],c)
    m.box(0,2.18,.04,.765,.753,.043,steel)
    pane(m,0,1.82,.066,.72,.72,0x224e95)
    pane(m,0,1.91,.068,.123,.36,ivory)
    m.tri([-.216,2.23,.07],[.216,2.23,.07],[0,2.465,.07],ivory)
    m.beam([-.328,1.84,.086],[.328,2.503,.086],.065,0xb6312b)
  },false,street)
  // Wagner shop units, starting at the crossing.
  for(const [x,w,name,bg] of [[4.45,2.5,'DNS','#bf501a'],[7.62,3.84,'МегаФон   Yota','#166750'],[11.04,3,'МТС','#c3202a'],[17,8.92,'ГАЗПРОМБАНК','#224588']]){
    mount(...faces[0].pt(x),faces[0].a,m=>{
      const sill=max(.03,sillGrade(m,0,.074,w-.11,street)+.13)
      screen(m,0,sill,.074,w-.11,2.76-sill,Math.ceil(w/1.26),1)
      if(x===7.62){
        m.address(.093,-.62,3.07,.26,2.5,.64,'МегаФон','#ffffff',bg)
        m.address(.093,1.28,3.07,.26,1.27,.64,'Yota','#ffffff','#1486c1')
      }else m.address(.093,0,x>10?3.87:3.07,.26,w-.04,.64,name,'#f9f6ec',bg)
      for(const side of [-1,1]){
        for(const offset of [-.49,.49])window(m,w*.235*side+offset*.74,4.45,.54,1.29)
        m.box(side*w*.35,3.73,.124,.147,.117,.209,frame)
      }
      if(x<15)return
      trim(m,-4.8,6.32,.08,15.2,5.23,.27,frame)
      // An original winter clothing poster for the wide Wagner frame.
      const cloth=atlas.art?.('wagner-coats',c=>{
       const wash=c.createLinearGradient(0,0,226,228)
       wash.addColorStop(0,'#1c2633');wash.addColorStop(.52,'#6c4a44');wash.addColorStop(1,'#231e30')
       c.fillStyle=wash;c.fillRect(0,0,256,256)
       for(let j=0;j<15;j++){
        c.fillStyle=j%2?'#a8784f55':'#281c2f66'
        c.fillRect(j*19,0,4+j%5,205)
       }
       for(let i=0;i<3;i++){
        c.save();c.translate(41+77*i,34-13*i);c.rotate(.06-i*.065)
        c.fillStyle=['#a28b77','#943934','#344758'][i]
        c.beginPath()
        for(const [x,y] of [[-8,3],[-25,27],[-33,116],[-24,120],[-16,58],[-23,173],[23,173],[16,58],[24,120],[33,116],[25,27],[8,3]])c.lineTo(x,y)
        c.fill();c.fillStyle='#ddbb92';c.beginPath();c.moveTo(-10,6);c.lineTo(1,63);c.lineTo(10,6);c.fill()
        for(let y=70;y<148;y+=19)c.fillRect(1,y,1.6,4)
        c.restore()
       }
       c.fillStyle='#fbebd6';c.textAlign='center';c.font='bold 30px Georgia'
       c.fillText('СНЕЖНАЯ  КОРОЛЕВА',128,239,220)
      })??14
      pane(m,-4.8,6.42,.368,15,5.08,0xffffff,cloth)
      for(let j=0;j<8;j++)m.box(-11.78+j*2,6.25,.236,.054,.21,.367,steel)
    },false,street)
  }
  for(const u of [11.04,15.67]){
    mount(...faces[0].pt(u,.12),faces[0].a,m=>{
      vestibule(m,2.17,steel,.41)
      for(let j=0;j<4;j++){
        const d=.84+j*.266,h=.49-j*.1225
        m.tread(0,h/2-.49,d/2,2.94,h,d,stone,21)
      }
    },false,street+.49)
  }
  const bank=faces[0]
  spot(...bank.pt(15.67,.61),'locked',undefined,bank.a)
  for(let i=3;i<12;i++){
    const u=i*1.74
    if(abs(u-11.04)<1.14||abs(u-15.67)<1.14)continue
    at(0,u,m=>{
      m.box(0,grade(0,u,2.23)+.27,2.23,.32,.6,.32,stone,21)
      m.guard(0,2.23,.32,.32,1.36)
    })
  }
  // Two lengths of the terrace follow the bend. The upper glass band
  // continues behind the stepped cinema hoarding.
  for(const [i,l,r] of [[5,20,faces[5].L],[4,0,side]]){
    const w=r-l,c=(r+l)/2
    at(i,c,m=>{
      screen(m,0,8.94,.054,w,H-9.16,Math.round(w/1.48),3)
      const sill=max(deck,sillGrade(m,0,.103,w,datum)+.124)
      screen(m,0,sill,.103,w,deck+3.04-sill,Math.ceil(w/1.23),2,0x72828c)
      trim(m,0,deck+3.06,.04,w,6.74,.34,cream,11)
      const n=Math.ceil(w/3.5)
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w/n,y=grade(i,x+c,3.36)
        // The tall end above the service drive is a retaining wall.
        // Leave the flight on the north side of the bend.
        const retaining=i===5
        const steps=Math.max(1,Math.ceil((deck-y)/.16))
        for(let k=0;k<(retaining?1:steps+5);k++){
          const h=deck-(deck-y)*k/steps,d=2.1+k*.268
          const width=w/n+.003
          const [low]=streetFoot(m,x,d-.134,width,.268,datum)
          if(h<=low+.02)break
          m.tread(x,(h+y-.65)/2,d/2,width,h-y+.65,d,0xb7a69a,21)
          if(h-low<.196)break
        }
        m.label(x,1.54,.41,w/n-.031,.45,(i===4?['БУКВОЕД','ВИКТОРИЯ','Л’ЭТУАЛЬ','585']:['БИЗНЕС ЦЕНТР','SUPPLY','KD market','MIDITI'])[j],'#fff4df','#372d34')
      }
      if(i===5){
        for(let x of [-5.62,-3.91])window(m,x,4.12,.66,1.58,.4)
        m.address(.38,-4.88,8.14,.55,3.8,.89,'DNS  ГИПЕР','#fff3ea','#b64120')
        for(let j=0;j<=12;j++)m.box((j/12-.5)*w,deck+.48,2.05,.047,.97,.047,steel)
        for(let j=0;j<3;j++){
          m.box(0,deck+.47+j*.25,2.05,w,.044,.044,steel)
          m.box(-w/2,deck+.47+j*.25,1.05,.044,.044,2.03,steel)
        }
        m.guard(0,2.05,w,.052,deck-grade(i,c,2.05)+1)
        m.guard(-w/2,1.05,.052,2.04,deck-grade(i,l,1.05)+1)
        for(let j=1;j<10;j++){
          const x=(j/10-.5)*w,h=deck-grade(i,c+x,2.11)
          m.box(x,deck-h/2,2.11,.031,h,.024,slate)
        }
      }else{
        m.address(.38,2.32,4.22,.58,5.79,1.87,'ВИКТОРИЯ','#2a532b','#b6c843')
        m.address(.38,2.32,8.4,.74,5.79,1.08,'РОСГОССТРАХ','#6a2325','#e7dbc8')
      }
    })
  }
  // One continuous billboard across the two slightly different street angles.
  const [x,z]=faces[5].pt(24.05,1.33),[u,v]=faces[4].pt(5.18,1.33)
  const w=hypot(u-x,v-z)
  mount((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),m=>{
    trim(m,0,2.96,-1.74,w,6.17,2.38,frame)
    const tile=atlas.art?.('plaza-films',c=>{
      c.textAlign='center'
      for(let i=0;i<5;i++){
        c.save();c.translate(i*51,0)
        c.fillStyle=['#a22b24','#514443','#1a2a3c','#d89923','#793140'][i]
        c.fillRect(0,0,52,256)
        c.fillStyle=['#efaa6b','#e6ce92','#93b3bd','#b03c32','#f3cda4'][i]
        c.beginPath();c.ellipse(25,92+i*12,18,53,.13,0,PI*2);c.fill()
        for(let k=0;k<8;k++){c.fillStyle='#19202c';c.fillRect(k*7,136+25*sin(i+k),6,67)}
        c.fillStyle='#fff5dc';c.font='bold 18px Arial'
        c.fillText(['СНЕГ','ПОРТ','ШЕСТЬ','ЯНВАРЬ','ОТЛИВ'][i],25,217,46)
        c.fillRect(6,231,38,2);c.fillRect(12,239,26,2);c.restore()
      }
    })??14
    pane(m,0,3.04,.662,w-.14,4.26,0xffffff,tile)
    for(let j=-2;j<=2;j++)m.box(j*w/5,3.02,.7,w/5-.17,.084,.12,steel)
    trim(m,0,7.34,.66,w,1.75,.28,0x1f3555)
    sign(m,'КИНО',-5.22,7.86,1.041,3.65,.78,red,.205)
    sign(m,'КАРО',0,7.99,1.05,5.07,.92,ivory,.205)
    sign(m,'ФИЛЬМ',.79,7.56,1.05,2.88,.27,ivory)
    sign(m,'ТЕАТР',5.04,7.86,1.04,4.28,.78,red,.205)
  })
  // The door faces the crossing on Wagner. Its canopy, round column and
  // flights all use this oblique frame, independent of the avenue bend.
  mount(x0,z0,0,m=>{
    m.at()
    for(let i=0;i<ring.length;i+=2){
      const j=(i+2)%ring.length
      m.tri([-202,H,-286],[ring[j],H,ring[j+1]],[ring[i],H,ring[i+1]],ice,3)
    }
  })
  const floorY=deck+.04,cap=10.12,top=18.41
  lineWall(...corner(-4.16,0),...corner(2.84,0),.21,top)
  lineWall(...corner(2.84,0),...corner(2.84,1.98),.16,top)
  lineWall(...corner(2.84,1.98),...corner(4.16,1.98),.16,top)
  // Walk the sloping return along the shopfront from the same landing.
  const ramp=[3.51,4.76,3.44,8.12]
  ctx.stair(X,Z,A,...ramp,.81,96,0,street)
  spot(...corner(0,.52),'locked',undefined,A)
  mount(X,Z,A,m=>{
    // Recessed sliding doors, a deep blue return and a suspended upper box.
    trim(m,0,-2.16,-5,8.32,top+2.16,5.01,azure,11)
    screen(m,0,floorY,.036,8.28,cap-floorY,6,10,0x59748b)
    trim(m,0,cap,-5,8.32,top-cap,6.96,azure,27)
    screen(m,0,cap,1.98,8.32,top-cap,6,7)
    trim(m,3.5,-2.16,.045,1.32,cap+2.16,1.91,frame)
    screen(m,3.5,-1.92,1.98,1.32,cap+1.92,1,13,0x617c98)
    for(const x of [2.84,4.16])m.box(x,(cap-1.92)/2,2.02,.105,cap+1.92,.1,steel,10)
    // A continuous transom over two sliding leaves and fixed sidelights.
    trim(m,0,floorY,.103,4.95,2.53,.042,black)
    for(const x of [-1.77,-.59,.59,1.77]){
      pane(m,x,floorY+.06,.164,1.165,2.38,abs(x)<1?0x718997:0x556978,27)
      for(const j of [.12,.94,2.4])m.box(x,floorY+j,.182,1.18,j===.94?.09:.075,.07,j===.94?ivory:steel)
      m.box(x-.59,floorY+1.23,.193,.058,2.46,.079,steel)
    }
    m.box(2.36,floorY+1.23,.193,.058,2.46,.079,steel)
    trim(m,0,floorY+2.43,.144,4.88,.099,.149,steel,10)
    for(const s of [-1,1]){
      m.box(s*.36,floorY+1.46,.209,.15,.15,.014,0xe8c048)
      m.box(s*1.62,floorY+1.41,.209,.24,.31,.016,0xe0d4b8,14)
    }
    // Six full granite nosings. Wrap the outer end round the column
    // in shallow sectors, with a matching horizontal contact per strip.
    const bottom=floorY-.85
    for(let i=0;i<6;i++){
      const d=2.97+i*.294,h=floorY-.135*i,r=d-1.64
      const slab=(l,b,f)=>m.tread((l+b)/2,(h+bottom)/2,f/2,b-l,h-bottom,f,0xbda597,21)
      slab(-3.39,2.24,d)
      for(let k=0;k<22;k++){
        const a=k*PI/44,b=(k+1)*PI/44
        slab(-3.39-r*sin(b),-3.39-r*sin(a),1.64+r*cos((a+b)/2))
      }
      m.flat(-.575,h+.004,d-.052,5.63,.045,0xe0cabb,10)
    }
    for(const x of [-2.07,2.08]){
      for(const d of x<0?[1.37,2.91,4.37]:[3.33,4.37])m.box(x,floorY+.47-(d>3.6?.65:d>3?.18:0),d,.052,1.04,.052,steel)
      for(const y of [floorY+.56,floorY+.74,floorY+.98]){
        if(x<0)m.box(x,y,2.13,.049,.049,1.58,steel)
        m.beam(x<0?[x,y,2.91]:[x,y-.18,3.33],[x,y-.65,4.39],.054,steel)
      }
      m.guard(x,x<0?2.88:3.85,.06,x<0?3.02:1.04,1)
      m.cone(x,floorY-.81,4.75,.182,.205,.78,0x28272a,12,10)
      for(const y of [.12,.46,.74])m.cone(x,floorY-.81+y,4.75,.21,.21,.035,frame,12,10)
      m.guard(x,4.75,.39,.39,.8)
    }
    m.cone(-3.39,floorY,1.64,.492,.492,cap-floorY,0xcac7c4,24,10)
    m.guard(-3.39,1.64,.96,.96,cap)
    const [postX,postZ]=corner(-3.39,1.64)
    m.at(postX,postZ,A+.23)
    for(let i=0;i<5;i++)sign(m,'ПЛАЗА'[i],0,8.23-i*1.03,.569,.92,.79,red,.235)
    m.at(X,Z,A)
    m.box(-1.04,2.87,1.91,7.99,.076,3.84,0x6b8999,27)
    for(let i=0;i<8;i++)m.box(-4.96+i*1.11,2.81,1.92,.083,.132,3.89,frame)
    for(const d of [1.29,2.55,3.82])m.box(-1.04,2.83,d,8.04,.14,.103,steel)
    for(let i=-2;i<=2;i++)m.box(i*.85,2.79,1.13,.048,.045,1.54,0xffddaa,-1)
    // Raised stone bed between the stairs and the narrower side approach.
    m.box(2.875,-1.77,4.12,1.26,.58,1.33,0xb49f92,21)
    m.box(2.875,-1.48,4.12,1.29,.085,1.36,stone,21)
    m.flat(2.875,-1.432,4.12,1.12,1.19,0x393126,8)
    m.guard(2.875,4.12,1.26,1.33,.57)
    for(let j=0;j<4;j++)m.juniper(2.59+.56*(j%2),-1.47,3.84+.56*floor(j/2),.34,.73+.09*sin(j*4),83+j)
    const [l,r,b,f]=ramp,y=floorY-.81
    m.tread(2.54,floorY-.42,b/2,.6,.84,b,stone,21)
    m.tread(3.8,floorY-.42,(b+1.98)/2,1.92,.84,b-1.98,stone,21)
    m.quad([l,y,f],[r,y,f],[r,floorY,b],[l,floorY,b],stone,21,1,3)
    for(const x of [l,r]){
      m.tri([x,y,f],[x,y,b],[x,floorY,b],slate,21)
      for(const h of [.59,.91])m.beam([x,floorY+h,b],[x,y+h,f],.052,steel)
      for(let j=0;j<=4;j++)m.box(x,mix(floorY,y,j/4)+.44,mix(b,f,j/4),.045,.92,.045,steel)
      m.guard(x,(b+f)/2,.05,f-b,1.4)
    }
  })
  for(const s of [-1,1]){
    const [x,z]=corner(s*1.55,1.37)
    light(x,4.24,z,5.5,warm)
  }
  // The side of the cantilever and both faces of the open roof cage.
  function crown(m,w,front){
    for(let i=0;i<=8;i++)m.box((i/8-.5)*w,top+1.49,0,.048,3,.051,steel)
    for(let j=0;j<=4;j++)m.box(0,top+j*.74,0,w,.045,.045,steel)
    for(const [x,y,r,c] of [[-w*.37,1.57,1.09,front?0xf5bd26:red],[w*.394,2.39,.5,front?0x389dde:0x42ae57],[w*.214,.69,.36,front?red:0x994b95]]){
      for(let s of [-1,1]){
        m.box(x+s*r,top+y,.106,.133,r*2,.124,c)
        m.box(x,top+y+s*r,.106,r*2+.13,.133,.124,c)
      }
    }
    if(front)sign(m,'КАЛИНИНГРАД',.69,top+1.36,.157,w*.63,.69,ivory,.16)
    else sign(m,'ПЛАЗА',.39,top+1.18,.157,w*.465,.83,ivory,.19)
  }
  mount(...corner(0,1.86),A,m=>crown(m,8.32,true))
  // Join the ends of the new entrance to the two surveyed wings.
  function join([x,z],[u,v],fn){
    const w=hypot(u-x,v-z)
    lineWall(x,z,u,v,.16,H)
    mount((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),m=>fn(m,w))
  }
  join(faces[4].pt(side),corner(-4.16,0),(m,w)=>{
    trim(m,0,-3.1,-1.04,w,top+3.1,1.04,frame)
    screen(m,0,deck,.025,w,top-deck,7,17)
    trim(m,0,-3.1,.029,w,deck+3.1,.023,slate,21)
    for(let j=0;j<=8;j++){
      const d=1.7+j*.28,h=deck-.145*j
      const [low]=streetFoot(m,0,d-.14,w,.28,datum)
      if(h<=low+.02)break
      m.tread(0,(h-3.1)/2,d/2,w,h+3.1,d,stone,21)
    }
    crown(m,w,false)
  })
  // The advertising is on the angled wall ABOVE the DNS windows. Its
  // near edge starts at the outer mullion, clear of the glass return.
  join(corner(4.16,1.98),faces[0].pt(turn),(m,w)=>{
    trim(m,0,-2.23,-1,w,H+2.23,1,cream,6)
    for(let j=1;j<6;j++)pane(m,w*(j/6-.5),1.27,.009,.018,H-1.27,slate)
    for(let y=1.27;y<H;y+=.8)pane(m,0,y,.009,w,.018,slate)
    screen(m,0,-1.86,.044,w,2.67,4,1)
    m.address(.053,0,1.06,.245,w,.64,'DNS   ЦИФРОВАЯ ТЕХНИКА','#fffcee','#bf501a')
    for(const [j,[name,bg]] of [['KDmarket','#ccd5db'],['Л’ЭТУАЛЬ','#26355a'],['zolla','#c6b8ae'],['SUNLIGHT','#9d2630']].entries()){
      const y=3.14+j*2.52
      if(!j){
        // Draw the tablet campaign as artwork so the device, headline and
        // small wordmark fit together without stretching a one-line sign.
        const ad=atlas.art?.('plaza-tablets',c=>{
          c.fillStyle='#eeeef1';c.fillRect(0,0,256,256)
          c.fillStyle='#18273c';c.font='bold 22px Arial'
          c.fillText('Новое поколение',12,33,186);c.fillText('iPad Air 2024',12,58,139)
          for(let i=0;i<3;i++){
            c.save();c.translate(152-23*i,104+26*i);c.transform(1,-.28,-.38,1,0,0)
            c.fillStyle='#171d2d';c.fillRect(-57,-53,114,106)
            const wash=c.createLinearGradient(-55,-47,53,51)
            wash.addColorStop(0,'#426dc6');wash.addColorStop(.52,'#d7eaff');wash.addColorStop(1,'#4762b2')
            c.fillStyle=wash;c.fillRect(-53,-49,106,98)
            c.strokeStyle='#364382';c.lineWidth=7;c.beginPath();c.ellipse(0,0,26,41,.63,0,2*PI);c.stroke()
            c.restore()
          }
          c.fillStyle='#1d2941';c.font='bold 26px Arial';c.fillText('KDmarket.ru',131,234,116)
        })??14
        trim(m,0,y-1.18,.024,w-.31,2.36,.149,frame)
        pane(m,0,y-1.17,.18,w-.33,2.34,0xffffff,ad)
      }else m.address(.024,0,y,.18,w-.33,2.34,name,j%2?'#fff2e4':'#233852',bg)
    }
    for(const x of [-1,0,1])m.box(x,1.64,.113,.163,.09,.22,steel)
  })
 }
 if(hotel){roof();lodging()}
 else shopping()
 return true
}
