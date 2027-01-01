'use strict'
// Ленинский проспект, 81 and 30. Both buildings keep their OSM outlines.
// Each job is attached to one façade, with local +Z facing the street.
function leninsky(ctx,osm,k,n,p,t){
 if(osm!==48817194&&osm!==138936592)return false
 const hotel=osm===48817194
 const {job,spot,light,lineWall,corners}=ctx
 const steel=0x9ca7ad,frame=0x42484e,black=0x1f252b,ice=0xd9dfe1,ivory=0xe5e2d7
 const warm=0xffd49d,stone=0xbcb8af,glass=0x395069,bronze=0xad8262
 const H=hotel?23.46:17.68
 const x0=hotel?-171.4:-201.7,z0=hotel?-327.1:-302.15
 const datum=relief.grade(x0,z0)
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
  К:'0007 032357 2350',А:'002750 1343',Л:'0010275750',И:'07005750',Н:'0700 0353 5750',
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
   lineWall(x,z,u,v,.063,H)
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
        pane(m,0,y-.192,.081,L,.428,ivory,11,L/3.5,.15)
        pane(m,0,y+.229,.092,L,.044,0x96948f)
      }
      for(let i=0;i<6;i++){
        const x=-L/2+i*L/6
        trim(m,x,4.225,.059,i===0?.34:.156,17.989,i===0?.291:.158,white,11)
      }
      pane(m,0,22.352,.058,L,.543,0x45484b)
      for(let i=0;i<16;i++)pane(m,(i-7.5)*L/16,22.376,.071,.061,.455,0xb7b9b8)
      trim(m,0,22.894,.04,L,.419,.233,white)
      trim(m,0,H-.161,0,L,.161,.306,cap)
      m.flat(0,H+.019,.125,L,.399,ice,3)
      // Dark shopfronts under the rooms.
      pane(m,0,-.708,.012,L,3.728,0x30414d)
      for(let i=0;i<6;i++){
        const x=(i-2.5)*L/6
        if(abs(x+cx+3.84)<4.96)continue
        pane(m,x,.271,.034,L/6-.076,2.216,0x888d91,17)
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
      pane(m,x,.165,.025,1.878,2.56,0x8d999e,17)
      trim(m,4.585*s,-.2,0,.369,3.18,.216,stone,21)
      trim(m,3.906*s,-.1,.15,.641,.605,.535,0x6a5542,21)
      for(let j=0;j<3;j++)m.cone(3.9*s,.49+j*.269,.423,.389-j*.084,.019,.63,0x32473e,9)
      m.cone(3.9*s,1.255,.423,.106,0,.148,ice,7)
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
          pane(m,0,.32,.035,length-.14,2.36,0x738999,17,2,1)
          return
        }
        trim(m,0,h-.196,0,length,.218,.221,cap)
        trim(m,0,3.274,0,length,.489,.194,ivory)
        const bays=max(1,Math.round(length/2.1))
        if([5,12,14].includes(index))return
        for(let i=0;i<bays;i++){
          const x=(i+.5-bays/2)*length/bays
          pane(m,x,.324,.039,length/bays-.258,2.656,0x7d8d98,17)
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
  // Sloping site. The north door meets the top landing, while two additional
  // levels of basement become visible by the southern end of the arcade.
  const metal=0x9ea5a8,carbon=0x30363c,blue=0x45657d,copper=0xbf8d69
  const sill=3.553,grey=0x9a9b97
  function grade(pt,d){return relief.grade(...pt(d))-datum}
  function cylinder(m,x,y,z,r,h,c){
    const steps=16
    for(let i=0;i<steps;i++){
      const point=(k,Y)=>[x+r*sin(tau*k/steps),Y,z+r*cos(tau*k/steps)]
      m.quad(point(i,y),point(i+1,y),point(i+1,y+h),point(i,y+h),
        tint(c,.91+.103*cos((i+.4)*tau/steps)+.041*sin(i*1.12)),10,.417,h/3.2)
      m.tri(point(i,y+h),point(i+1,y+h),[x,y+h,z],ice,3)
    }
  }
  const tau=PI*2
  // Vary mullion reflections gently, leaving a continuous sheet between
  // the exposed metallic joints instead of drawing domestic windows.
  function curtain(m,slope,L,first,bays,w,top,seed){
    let random=rng(seed)
    const levels=[-6.39,-3.208,-.05,3.535,6.897,10.32,13.787,17.254]
    const tinting=[0x30414d,0x465b68,0x445861,0x344c61,0x476173,0x658495,0x7d919e]
    for(let j=0;j<levels.length-1;j++){
      const y=levels[j],h=levels[j+1]-y
      if(y+h<slope-.5)continue
      for(let i=0;i<bays;i++){
        const x=(i+.5-bays/2)*w,shade=tint(tinting[j],.903+random()*.185)
        pane(m,x,y,.041,w-.016,h-.025,shade)
        const f=.24+.69*(.5+.5*sin((first+i)*.37+j*.646))
        if(f>.4&&j>=3){
          const l=x-w*.48,r=x+w*.48,dy=min(.38,h*(1-f))
          m.quad([l,y+f*h-.067,.048],[r,y+f*h+dy,.048],[r,y+h-.061,.048],[l,y+h-.061,.048],tint(shade,1.083))
        }
        if(random()<.087&&j>=2){
          pane(m,x,y+.186,.064,w*.89,h*.53,0x967353,12)
          pane(m,x,y+.306,.077,w*.65,.042,0xffcf84,-1)
        }
      }
      pane(m,0,y+.142,.069,L,.389,0x283942)
      pane(m,0,y+.591,.078,L,.066,metal)
      pane(m,0,y+h*.59,.079,L,.036,0x8c9799)
      trim(m,0,y-.045,.081,L,.153,.102,carbon)
    }
    for(let i=0;i<bays;i++){
      const x=(i-bays/2)*w
      trim(m,x,slope-.23,.076,.053,top-slope+.23,.065,frame)
      pane(m,x+.017,slope,.148,.019,top-slope,metal)
    }
    trim(m,0,top-.404,-.06,L,.289,.812,metal,10)
    trim(m,0,top-.108,-.07,L,.113,.92,ice)
    trim(m,0,sill-.245,-.04,L,.231,.712,metal,10)
    trim(m,0,sill-.284,.42,L,.032,.271,0x922e22)
  }
  for(const [index,{L,a,pt}] of faces.entries()){
    const front=index===4||index===5||index===0
    const bays=Math.ceil(L/1.49),w=L/bays
    for(let first=0;first<bays;first+=10){
      const size=min(10,bays-first),span=size*w,x=(first+.5*size)*w
      const slope=min(grade(pt,x-span*.5),grade(pt,x),grade(pt,x+span*.5))-.31
      mount(...pt(x),a,m=>{
       pane(m,0,slope-.216,0,span+.007,H-slope+.219,front?carbon:grey,front?0:11,span/4,(H-slope)/4)
       if(front)curtain(m,slope,span,first,size,w,H,index*91+first)
       else{
        trim(m,0,H-.182,-.034,span,.19,.211,ice)
        if(index!==7&&index!==6)return
        // Zhytomyrska side. Blank panels, small punched windows and
        // shuttered loading docks, separate from the public glass arcade.
        if(index===7){
         pane(m,0,slope,.024,span,H-.235-slope,0xe5d9bb,11,span/4.2,4.754)
         trim(m,0,3.864,.022,span,.213,.222,0xb6a98d)
         for(let j=0;j<4;j++)for(let i=0;i<size;i+=3){
          const u=(i+.5-size/2)*w,y=4.483+j*3.096
          if((first+i+j)%5===1)continue
          pane(m,u,y,.053,.933,1.478,0x5c758a,16)
          trim(m,u,y-.081,.042,1.034,.077,.131,metal)
         }
         if(first===20||first===30){
          const y=grade(pt,x)
          trim(m,0,y,.029,span*.777,3.734-y,.217,metal,10)
          for(const s of [-1,1]){
           const u=s*span*.168
           pane(m,u,y+.331,.267,span*.304,2.978-y,carbon)
           pane(m,u,y+.446,.284,span*.271,2.733-y,0x939391,5)
           trim(m,u,y+.196,.265,span*.328,.21,.537,0x686967,21)
           for(let j=1;j<11;j++)pane(m,u,y+.443+j*(2.728-y)/11,.297,span*.266,.023,frame)
          }
         }
         return
        }
        for(let j=0;j<5;j++){
          const y=.42+j*3.431
          pane(m,0,y,.034,span,1.509,blue,27,size*.25,.333)
          trim(m,0,y-.127,.04,span,.14,.196,steel)
        }
        for(let i=0;i<size;i+=3)trim(m,(i-size/2)*w,slope,.071,.207,H-slope,.186,metal,10)
       }
       const u=(i,d)=>[(i-size/2)*w,grade(pt,(first+i)*w)+d,.191]
       for(let i=0;i<size;i++){
         m.quad(u(i,-.23),u(i+1,-.23),u(i+1,.32),u(i,.32),0x6a6661,21,w/1.9,.26)
       }
      })
    }
  }
  // The main entrance straddles the change of direction on Leninsky.
  const X=-188.93,Z=-277.48,A=PI/2-.022,base=relief.grade(X,Z),top=H+1.55+datum-base
  const corner=(u,d)=>[X+u*cos(A)+d*sin(A),Z-u*sin(A)+d*cos(A)]
  const sand=0xceb997,azure=0x20567e
  lineWall(...corner(-4.46,1.14),...corner(4.46,1.14),.52,top)
  for(const s of [-1,1])lineWall(...corner(s*4.44,1.19),...corner(s*4.44,-1.37),.19,top)
  spot(...corner(0,1.94),'locked',undefined,A)
  mount(X,Z,A,m=>{
    // A recessed lower curtain wall, with a glazed gallery projecting over
    // the single round support. The narrow right-hand shaft runs full height.
    const cap=11.94
    m.box(0,top*.5-1,-1.16,9.12,top+2,4.52,azure,27)
    function curtain(left,right,low,high,d,n,rows){
      const w=(right-left)/n,h=(high-low)/rows
      for(let j=0;j<n;j++){
        const x=left+(j+.5)*w
        pane(m,x,low,d,w,high-low,tint(0x446e88,.88+.14*sin(x*3)),27,.92,1.26)
        m.box(x-w*.5,(low+high)*.5,d+.036,.055,high-low,.095,steel)
      }
      for(let i=0;i<=rows;i++)m.box((left+right)*.5,low+i*h,d+.058,right-left,.049,.107,metal)
    }
    curtain(-4.42,3.06,3.92,cap,1.19,6,6)
    trim(m,-.68,cap,1.08,7.53,top-cap,1.74,0x69757a,10)
    curtain(-4.43,3.08,cap,top,2.833,6,6)
    trim(m,3.8,-.4,1.08,1.47,top+.4,1.74,0x52636c,10)
    curtain(3.08,4.53,.1,top,2.833,2,15)
    cylinder(m,-3.59,-.34,2.24,.473,cap+.35,0xd1d2c9)
    m.guard(-3.59,2.24,.94,.94,cap)
    for(let i=0;i<5;i++)sign(m,'ПЛАЗА'[i],-3.59,10.36-i*1.127,2.803,1.061,.832,0xe51a22,.22)
    for(let i=0;i<4;i++)m.tread(-.69,.071+i*.07,3.24-i*.378/2,8.05,.142+i*.14,4.16-i*.378,0xb3a38b,21)
    for(let i=-3;i<=2;i++){
      const x=.54+i*1.1
      pane(m,x,.566,1.22,1.09,3.35,abs(x)<1.1?0x524438:0x7094a1,17)
      m.box(x-.55,2.24,1.293,.061,3.35,.105,steel)
      for(let j of [.64,2.79,3.85])m.box(x,j,1.31,1.1,.059,.11,steel)
      for(let q of [-1,1]){
        m.box(x+q*.17,3.33,1.32,.031,.376,.029,ivory,-1)
        m.box(x,3.33+q*.17,1.32,.376,.031,.029,ivory,-1)
      }
      if(abs(x)<1.1)m.box(x*.23,1.66,1.453,.046,.68,.054,bronze)
    }
    for(let q of [-1,1]){
      const x=-.69+q*3.79
      for(let v of [3.04,4.06,5.24])m.box(x,.934-max(0,v-4.06)*.217,v,.061,1.04,.061,steel)
      for(let y of [.91,1.165,1.484]){
        m.box(x,y,3.55,.059,.059,1.08,steel)
        m.beam([x,y,4.09],[x,y-.493,5.36],.059,steel)
      }
      m.guard(x,4.13,.069,2.52,1.49)
    }
    m.box(-.67,4.013,3.129,8.286,.106,4.152,0x546673,27)
    for(let i=-4;i<=3;i++)m.box(i*1.097,3.933,3.138,.102,.127,4.186,carbon)
    m.box(-.672,4.037,5.205,8.32,.16,.152,metal)
    for(let i=-3;i<=2;i++){
      m.box(i+.23,3.94,3.718,.198,.059,.19,warm,-1)
      m.glow(i+.23,3.847,3.717,.48,warm)
    }
    cylinder(m,-3.59,.52,2.24,.503,3.43,0xae9276)
    m.label(-.4,top-2.26,2.974,3.187,1.214,'Эйфория','#eb5456','#172337')
    m.shadow(0,.068,2.1,11,4.5)
  },false,base)
  for(let k of [-1,1]){
    const [u,v]=corner(k*1.93,3.11)
    light(u,3.12,v,5.8,0xffd49b)
  }
  // The tenant boards face the crossing, turning out towards Leninsky.
  const B=A-.56,wing=corner(7.655,3.16)
  mount(...wing,B,m=>{
    trim(m,0,-1,-1.33,7.43,top+1,1.37,sand,6)
    for(let j=0;j<7;j++){
      const x=j-3
      pane(m,x,.065,.09,.973,3.14,0x697b87,17)
      m.box(x-.487,1.616,.159,.057,3.158,.085,steel)
    }
    m.label(-.38,3.374,.223,5.158,.721,'СВЯЗНОЙ','#faf6e9','#454152')
    for(let j=0;j<5;j++)m.box(-2.01+j*.811,3.062,.236,.811,.082,.043,[0x45bbdf,0xe95c37,0x90ae37,0xee962a,0x864898][j])
    for(let pair=0;pair<2;pair++){
      const tile=atlas.art?.('leninsky-'+pair,c=>{
       for(let half=0;half<2;half++){
        const i=pair*2+half
        c.save();c.translate(0,128*half);c.scale(1,.5)
        c.fillStyle=['#d18a53','#101e30','#194e8f','#bb242b'][i];c.fillRect(0,0,256,256)
        c.textAlign='center';c.fillStyle='#fffae7'
        function title(text,x,y,font,w=239){c.font=font;c.fillText(text,x,y,w)}
        if(!i){
          c.fillStyle='#1f2130';c.fillRect(0,0,256,74);c.fillStyle='#fcfbec'
          title('АВТОШКОЛА',128,57,'bold 55px Arial')
          c.beginPath();c.moveTo(45,99);c.lineTo(84,202);c.lineTo(6,202);c.closePath()
          c.fill();c.strokeStyle='#bb3329';c.lineWidth=7;c.stroke();c.fillStyle='#27242c'
          title('У',45,191,'bold 54px Arial');title('СМИЛОДОН',170,130,'bold 39px Arial',153)
          title('В   С   Е',170,187,'bold 45px Arial',142);title('Ленинский проспект, 30',128,242,'bold 26px Arial')
        }else if(i===1){
          title('КАЛИОТА',128,45,'38px Georgia')
          for(let j=0;j<3;j++){
            const x=j*82+6
            c.fillStyle=['#c36951','#58a9b5','#a47750'][j];c.fillRect(x,64,78,129)
            c.fillStyle='#f9ddad';c.beginPath();c.arc(x+48,115-j*11,21,0,tau);c.fill()
            c.fillStyle='#1a3e4c';c.beginPath();c.moveTo(x,193);c.lineTo(x+31,114+j*18);c.lineTo(x+78,193);c.fill()
          }
          c.fillStyle='#fff0c7';title('ГАЛЕРЕЯ ЖИВОПИСИ',128,236,'bold 30px Georgia')
        }else if(i===2){
          c.fillRect(0,73,256,104);c.fillStyle='#153770';title('ЛЭТУАЛЬ',128,159,'italic 83px Georgia')
          c.fillStyle='#ffc45d';c.fillRect(0,177,256,9);title('ПАРФЮМЕРИЯ   •   КОСМЕТИКА',128,227,'23px Arial')
        }else{
          title('zolla',128,157,'italic bold 165px Arial')
          title('М О Д А     /     2  Э Т А Ж',128,219,'26px Arial')
        }
        c.restore()
       }
      })??14
      for(let half=0;half<2;half++){
      const i=pair*2+half,h=(top-4.71)/4
      m.box(0,4.01+(i+.5)*h,.136,6.759,h-.045,.191,frame)
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
        m.point([(u-.5)*6.57,4.098+i*h+v*(h-.209),.241],0xffffff,tile,u,(half+1-v)*.5+(v?1:-1)*.006)
      }
    }
  },false,base)
  mount(...corner(10.855,5.12),A+PI/2,m=>{
    trim(m,3.62,-1,-.375,7.26,top+1,.389,sand,6)
    for(let j=0;j<4;j++)for(let k=0;k<2;k++)pane(m,1.68+k*3.63,4.6+j*3.43,.032,.64,1.84,glass,27)
  },false,base)
  for(let [index,d,w] of [[5,13.43,6.454],[0,9.867,4.75]]){
   const {pt,a}=faces[index]
   door(...pt(d,.194),a,w,steel,1.72)
  }
  for(const index of [4,5]){
   const {pt,a,L}=faces[index],len=L-4.33
   mount(...pt(index===4?L-len/2:len/2),a,m=>{
     trim(m,0,3.175,.124,len,H-3.446,.252,sand,6)
     for(let j=0;j<4;j++){
      const y=4.092+j*3.271
      for(let i=0;i<floor(len/2.63);i++){
       const x=index===4?len*.5-.991-i*2.634:-len*.5+1.184+i*2.634
       trim(m,x,y,.373,index===4?.591:1.814,1.759,.108,0x504e49)
       pane(m,x,y+.08,.496,index===4?.439:1.661,1.563,glass,27)
      }
     }
     trim(m,0,3.084,.296,len,.231,.491,metal)
     if(index===5){
      trim(m,1,9.673,.419,len-2,1.851,.966,0x26466b)
      sign(m,'КИНО',-8.37,10.153,1.473,4.127,.954,0xf1351f)
      sign(m,'КАРО',-.242,9.935,1.473,7.36,1.363,ivory)
      sign(m,'ТЕАТР',8.37,10.153,1.473,5.818,.954,0xf1351f)
      for(let y of [5.844,8.85,11.55])trim(m,0,y,.453,len,.174,.734,ivory)
     }
   })
  }
  // Broad overhanging roof with an open strip of steel fins,
  // and a second roof carried just inside the name board.
  for(const index of [4,5]){
   const {L,a,pt}=faces[index]
   mount(...pt(L/2),a,m=>{
    trim(m,0,H-1.071,.032,L,.122,1.102,carbon)
    for(let j=0;j<9;j++){
      const d=(j+.45)*L/9-L/2
      m.beam([d,H-1.04,.148],[d,H-.208,.788],.089,metal)
    }
    for(let j=0;j<3;j++)m.box(0,H-.984+.146*j,.898-.045*j,L,.038,.053,steel)
    m.flat(0,H-.931,.615,L,1.133,ice,3)
   })
  }
  const at=(index,x,fn,detail=false)=>mount(...faces[index].pt(x),faces[index].a,fn,detail)
  for(const [side,x,y,w,h,title,fg,bg] of [
    [5,12,4.86,7.932,1.32,'БУКВОЕД','#f1e7e4','#732d29'],
    [0,10.729,6.789,10.72,1.623,'КАЛИНИНГРАД   ПЛАЗА','#f3eee1','#414e5e']
  ]){
    at(side,x,m=>{
      trim(m,0,y,.49,w+.148,h+.118,.155,black)
      m.label(0,y+h/2+.045,.668,w,h,title,fg,bg)
      m.flat(0,y+h+.135,.458,w+.13,.53,ice,3)
    })
  }
  // Step the window sills down with the pavement. Recessed display
  // lighting remains visible from the tram tracks on the opposite side.
  for(const [side,centres] of [[4,[10.82,13.71,19.311]],[5,[2.64,5.47,8.35,18.09,22.20,25.13,28.27]]]){
   const {pt,a,L}=faces[side]
   if(side===5){
     // Shop pavement, with a stone curb where it meets the parking strip.
     ctx.projected(...pt(L*.5),m=>{
       m.flat(0,.031,2.053,L,4.087,0xb0a9a0,291,1.021)
       m.box(0,.072,4.147,L,.112,.166,0xb2aaa4,21)
       for(let j=0;j<L;j+=1.02)m.flat(j-L/2,.132,4.147,.018,.167,0x423e3d)
     },false,a)
   }
   lineWall(...pt(1,.376),...pt(L-1,.376),.18,2.74)
   for(const [i,d] of centres.entries()){
    if(side===5&&d>27)continue
    const [x,z]=pt(d),lit=i%3===1
    mount(x,z,a,m=>{
     const h=2.69
     trim(m,0,.105,.174,2.804,h,.135,carbon,10)
     if(side===5&&d>23){
       streetKit(m,'atm',0,0,.643,i)
       streetKit(m,'planter',-.897,0,.651,i)
     }else{
       shopDisplay(m,0,.214,.323,2.53,2.053,side===5?'books':'amber',i)
       m.box(0,.122,.382,2.69,.211,.436,frame,10)
     }
     trim(m,0,2.276,.316,2.617,.385,.128,lit?0x782d2b:0x273439)
     m.box(0,2.172,.449,2.425,.042,.043,lit?0xffd69a:0xb6c4ce,lit?-1:0)
     if(lit)m.glow(0,2.166,.574,1.472,0xf5ab63)
    },false,relief.grade(x,z))
    if(lit){const [u,v]=pt(d,.758);light(u,2.22,v,5.89,0xe89c59)}
   }
  }
  // Backlit cinema frames at the foot of the curtain wall.
  for(let [side,x] of [[4,6.981],[4,16.49],[5,20.145]]){
    const h=grade(faces[side].pt,x)
    at(side,x,m=>{
      for(let j=0;j<(side===5?1:2);j++){
        const u=side===5?0:(j-.5)*1.285,y=h+.607
        trim(m,u,y,.138,1.24,1.962,.085,carbon)
        pane(m,u,y+.063,.234,1.102,1.819,j===0?0x793329:0x274259)
        m.decal(u,y+.968,.243,1.103,1.812,6+j)
        m.box(u,y+1.897,.254,1.077,.036,.088,j===0?0xffcb93:0xbeccde,-1)
      }
    },true)
  }
 }
 roof()
 if(hotel)lodging()
 else shopping()
 return true
}
