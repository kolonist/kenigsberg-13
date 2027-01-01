'use strict'
// Everything below shares the local coordinates of a court or an existing
// fixture. No new obstacles, atlas labels or persistent quest flags.
function courtLife(city){
 const TAU=2*PI,smooth=x=>(x=clamp(x),x*x*(3-2*x))
 const steel=0x343b3e,brass=0xb48b4e,cream=0xe0d5bd,red=0x99392a,navy=0x20486b
 const places=[]
 function add(kind,x,z,a,perform,period,range=13){
   places.push({kind,x,z,a,h:city.grade(x,z),perform,period,range,seed:places.length*7.52})
 }
 add('catch',73,88,0,catchLine,10)
 add('scarf',16,167,0,swing,12)
 add('pipe',-269,-447,0,boiler,13)
 add('arches',passageX,passageZ,0,lantern,12,17)
 // Keep small details far enough apart that the same gag doesn't show up
 // twice in the same frame. Use world coordinates rather than runtime chance.
 for(const [x,z,id,pad,a] of city.additions){
   if(id==='play')add('beacon',x,z,a,beacon,11,15)
   else if(id==='rest'&&pad>2&&places.filter(p=>p.kind==='amber').length<15&&
     places.every(p=>hypot(p.x-x,p.z-z)>76))add('amber',x,z,a,suitcase,14,9)
   else if(id==='garden'&&pad>2&&places.filter(p=>p.kind==='wind').length<19&&
     places.every(p=>hypot(p.x-x,p.z-z)>86))add('wind',x,z,a,vane,9,16)
 }
 for(const [x,z,id,pad,a,shape] of city.additions){
   if(id!=='park'||shape===0||places.some(p=>hypot(p.x-x,p.z-z)<51))continue
   add('flash',x,z,a,flash,24,12)
   places[places.length-1].shape=shape
   if(places.filter(p=>p.kind==='flash').length===9)break
 }
 // Match winterCar's curved tail panels, including local road camber.
 // Three clicks, pause, nine clicks. One group for each digit on the plate.
 function flash(m,q,t,light,cue){
   let power=0
   for(let i=0;i<12;i++){
     const at=.54+.48*i+(i>=3?.86:0)
     cue(at,'relay',.52)
     power+=smooth((t-at)/.065)*(1-smooth((t-at-.22)/.083))
   }
   if(power<=0)return
   const [W,L,,,H]=coachwork[q.shape],crown=[.186,.144,.171,.227,.098][q.shape]
   for(const s of [-1,1])for(const end of [-1,1]){
     const u=(W-.166)/W,Y=H-(end>0?.152:.246)+.021
     const x=s*u*W*.969,z=end*(L+.078-crown*(end>0?.66:1)*u*u)
     const X=q.x+x*cos(q.a)+z*sin(q.a),Z=q.z-x*sin(q.a)+z*cos(q.a)
     const h=Y+city.grade(X,Z)-q.h+.023-clamp((Y-.52)/.31)*(end<0&&q.shape===3?.085:.03)*u*u
     m.box(x,h,z,.064,.071,.014,tint(0xff9f24,power),-1)
     m.glow(x,h,z+.034*end,.62,tint(0xff8a1a,power))
     light(x,h,z+.33*end,2.12,tint(0xb85314,power*.71))
   }
 }
 function reset(){for(const q of places){q.time=null;q.prev=-1}}
 reset()
 function draw(m,P,cam,look,lights,time,fx,play,notice){
   for(const q of places){
     const {x,z,h,a,range}=q
     if(abs(x-P.x)>34||abs(z-P.z)>34){q.time=null;continue}
     const d=hypot(x-P.x,z-P.z)
     if(d>range+7)q.time=null
     if(d>31)continue
     const dx=look[0]-cam[0],dz=look[2]-cam[2]
     const u=x+(q.kind==='catch'?3:0)-cam[0],v=z-(q.kind==='catch'||q.kind==='pipe'||q.kind==='arches'?3.35:0)-cam[2]
     // Use the full sight line: the camera can be high above a narrow gate.
     const dy=look[1]-cam[1]
     const b=h+({catch:2,scarf:1,pipe:1.9,arches:3.13,wind:2.26,amber:.8,beacon:1.2,flash:.74}[q.kind])-cam[1]
     const len=hypot(u,b,v)||1
     const dot=(u*dx+v*dz+b*dy)/len/(hypot(dx,dy,dz)||1)
     const pan=(v*dx-u*dz)/len/(hypot(dx,dz)||1)
     if(dot<.08&&d>6)continue
     if(play&&d<range&&dot>.68&&(q.time===null||time-q.time>q.period)){
       q.time=time;q.prev=-1
     }
     const t=q.time===null?0:min(time-q.time,q.period)
     function cue(at,id,amount){
       if(play&&t>0&&q.prev<at&&t>=at&&t-at<.16&&dot>.5&&d<range)
         fx(id,pan,amount*clamp(1.34-d/range))
     }
     function light(u,y,v,r,c){
       lights.unshift([x+u*cos(a)+v*sin(a),h+y,z-u*sin(a)+v*cos(a),r,c])
     }
     m.at(x,z,a,h)
     if(play&&notice&&dot>.88&&d<range&&t>.92&&(t<3.7||q.kind==='beacon'&&t<8))notice(q.kind,pan,q)
     q.perform(m,q,t,light,cue,cam)
     q.prev=t
   }
 }
 // The drying line sags between the edge of the canopy and the brick pier.
 // Hollow gill covers, narrow tail root, paired fins and two-tone skin.
 function catchLine(m,q,t,light,cue){
   const gust=smooth(t/1.1)*(1-smooth((t-4)/3))
   const wire=k=>[2.15+1.79*k,2.638-.77*k*(1-k),-3.11+.17*k]
   for(let i=0;i<16;i++)m.beam(wire(i/16),wire((i+1)/16),.014,steel)
   cue(.65,'hooks',.63)
   for(let i=0;i<6;i++){
     const [x,y,z]=wire(.096+.159*i)
     const phase=t*3.86+i*.73,roll=.1*sin(i*1.6)+gust*.32*sin(phase)
     const yaw=cos(i*13.9)*.64+.65*gust*cos(phase*.79)
     const length=.53+.11*cos(i*8),width=.078+.031*sin(i*1.5)
     const pin=[x,y-.128,z]
     m.beam([x,y+.024,z],pin,.014,brass)
     m.beam([x-.013,y-.066,z+.01],[x+.017,y+.036,z+.013],.023,0xb39168)
     const point=(k,w=0,d=0)=>{
       const u=w*cos(yaw)+d*sin(yaw),v=d*cos(yaw)-w*sin(yaw)
       return [x+u*cos(roll)-k*length*sin(roll),pin[1]-k*length*cos(roll)-u*sin(roll),z+v]
     }
     const edge=(j,n)=>{
       const f=j/14,r=(.135+.87*sin(PI*f)**.84)*(1.23-.62*f)
       return point(.89*f,r*width*cos(n*TAU/10),r*.041*sin(n*TAU/10))
     }
     for(let j=0;j<14;j++)for(let n=0;n<10;n++){
       const skin=[0xc9a66a,0x966434,0x68401e,0x51331f,0x322d29][min(n,9-n)]
       m.quad(edge(j,n),edge(j+1,n),edge(j+1,n+1),edge(j,n+1),tint(skin,.88+.14*sin(j*77+i)),10)
     }
     for(const side of [-1,1]){
       m.tri(point(.81),point(1.13,side*.074),point(1.01,0),0x6a4326)
       m.tri(point(.34,-width*.88),point(.58,-width*1.45),point(.63,-width*.73),0x754421)
       m.tri(point(.277,.016,.045*side),point(.464,.061,.061*side),point(.323,-.012,.045*side),0x9d6336)
       const eye=point(.113,-.009,.032*side)
       m.beam(eye,point(.113,-.009,.036*side),.021,0xd4a949)
       m.beam(point(.113,-.009,.036*side),point(.113,-.009,.038*side),.013,0x1e1b14)
       m.beam(point(.16,-width*.59,.014*side),point(.23,0,.044*side),.008,0xc1894b)
     }
   }
   light(3.13,2.49,-2.36,2.62,0xbb9367)
 }
 // A damp scarf is pinned by its own weight. Its loose ends lag the chair.
 function swing(m,q,t,light,cue){
   const envelope=smooth(t/.65)*(1-smooth((t-7)/4))
   const theta=.397*envelope*sin(t*2.08),x=-.82,y=2.8-2.207*cos(theta),z=-1.57+2.207*sin(theta)
   cue(.64,'swing',.76);cue(3.69,'swing',.51)
   for(const u of [-1.17,-.47]){
     const link=(i,w)=>[u+w,2.8-2.21*i*cos(theta),-1.57+2.21*i*sin(theta)]
     for(let j=0;j<21;j++)for(const s of [-1,1]){
       const f=j/21,k=s*(j%2?.009:.029)
       m.beam(link(f,0),link(f+.023,k),.012,steel)
       m.beam(link(f+.023,k),link(f+1/21,0),.012,steel)
     }
   }
   m.cushion(x,y,z,.823,.084,.397,0x9a6f42,.016,307)
   m.box(x,y+.051,z,.789,.027,.378,0xbec5ce,3)
   m.shadow(x,.073,z,1.58,.84)
   m.box(x+.07,y+.09,z,.267,.069,.407,navy,8)
   for(const s of [-1,1]){
     const length=s>0?.51:.364
     const pt=(f,u)=>[x+.066+u+.041*f*sin(t*3)*envelope,y+.11-length*f,
       z+s*(.217+.047*sin(PI*f)+.018*cos(u*32))+f*envelope*.139*cos(t*2.08-1.7*f)]
     for(let j=0;j<18;j++){
       const f=j/18,b=f+1/18
       for(let i=-3;i<3;i++){
         const u=i*.043,v=u+.043
         m.quad(pt(f,u),pt(f,v),pt(b,v),pt(b,u),[3,4,11,13,14].includes(j)?cream:navy,8)
       }
     }
     for(let i=-6;i<=6;i++)m.beam(pt(1,i*.02),pt(1.11+.025*sin(i),i*.02),.009,cream)
     if(s>0)m.quad(pt(.91,-.071),pt(.91,.061),pt(.81,.061),pt(.81,-.071),0xc7b99f)
   }
   light(-.65,1.26,-.98,3.86,0xe4d7b4)
 }
 // A cold return pipe exhausts three times, then the pressure falls away.
 function boiler(m,q,t,light,cue,cam){
   const p=smooth(t/1.24)*(1-smooth((t-4)/1.52))
   const a=mix(-1.82,2.23,p)+.134*sin(29*t)*p
   m.beam([-.054*sin(a),1.96-.054*cos(a),-3.728],[.261*sin(a),1.96+.261*cos(a),-3.728],.021,0xa41f0e)
   for(const side of [-1,1]){
     const spin=side*3.14*smooth(t/1.54)*(1-smooth((t-4)/1.12))
     for(let i=0;i<3;i++)m.beam([side,1.04,-3.32],[side+.29*sin(i*TAU/3+spin),1.04+.29*cos(i*TAU/3+spin),-3.32],.042,red)
   }
   m.cone(.6,1.502,-3.826,.071,.058,.247,steel,16)
   m.cone(.6,1.735,-3.826,.098,.098,.063,brass,16)
   m.cone(.6,1.794,-3.826,.065,.065,.013,0x282522,16)
   const view=Math.atan2(cam[0]-q.x-.6,cam[2]-q.z+3.826)
   for(let j=0;j<3;j++){
     const start=1.07+j*1.14
     cue(start,'leak',.92)
     for(let i=0;i<14;i++){
       const f=(t-start-i*.041)/1.65
       if(f<=0||f>=1)continue
       const x=.60+f*(.57+.32*cos(i*57)),y=1.80+f*(1.63+.43*sin(i*27)),z=-3.826+f*(.86+.25*sin(i))
       const w=.063+.64*f
       const pt=(u,v)=>[x+u*w*cos(view),y+v*w,z-u*w*sin(view)]
       m.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),tint(0xffffff,sin(f*PI)**.54),-9)
     }
   }
   light(0,2.31,-2.95,2.12,0x566868)
 }
 // A tiny illuminated waterfront spans the boarded arch. The lighthouse
 // comes on last and the reflection travels over the brass river.
 function lantern(m,q,t,light,cue){
   const x=.72,z=-3.96,y=2.84
   const on=smooth(t/1.82)*(1-smooth((t-7)/2.1))
   m.box(x,y-.07,z,3.54,.133,.244,0x563325,8)
   m.box(x,y-.135,z+.116,3.55,.026,.047,brass)
   for(const s of [-1,1])m.beam([x+s*1.52,y-.08,z],[x+s*1.52,3.95,-4.42],.031,steel)
   cue(.36,'click',.34);cue(1.86,'click',.42)
   for(let j=0;j<9;j++){
     const u=x+(j-4)*.366,w=.158,h=.316+.06*((j*7)%4),v=z+.066
     const power=smooth((t-.155*j)/.47)*on
     m.box(u,y+h/2,z,.337,h,.131,j%2?0x8c4d33:0x676056,8)
     const peak=y+h+(j===2?.603:j===6?.47:.193)
     for(const side of [-1,1]){
       m.tri([u-w,y+h,z+side*.066],[u+w,y+h,z+side*.066],[u,peak,z+side*.066],0x623826)
       m.quad([u+w*side,y+h,z-.117],[u+w*side,y+h,z+.117],[u,peak,z+.117],[u,peak,z-.117],0x327164,10)
       m.beam([u+side*w,y+h,z+.107],[u,peak,z+.107],.021,brass)
     }
     if(j===2||j===6){
       m.cone(u,peak,z,.013,.008,.137,brass)
       m.tri([u,peak+.136,z],[u+.122,peak+.095,z],[u,peak+.064,z],red)
     }
     for(const s of [-1,1])for(let b=0;b<2;b++){
       const Y=y+.104+b*.143
       m.box(u+s*.078,Y,v,.084,.114,.028,0x2d1f1b)
       m.box(u+s*.078,Y,v+.019,.057,.091,.012,tint(0xffaf42,.09+power),-1)
       if(power>.01)m.glow(u+s*.078,Y,v+.038,.283,tint(0xe47834,power*.27))
     }
     const glint=power*(.5+.5*cos(j*1.26-t*4))
     m.box(u,y-.072,z+.128,.247,.028,.012,tint(0xe6a559,.17+.75*glint),-1)
   }
   if(on>.03)light(x+.3,y+.18,z+.54,3.77,tint(0xe18643,on*.22))
 }
 // A turning striped harbour beacon on a playground roundabout.
 function beacon(m,q,t,light,cue){
   const paint=[red,navy,0x35675a][floor(q.seed)%3]
   const a=q.a,spin=TAU*smooth((t-.43)/7.6)
   const x=q.x-cos(a),z=q.z+sin(a),h=q.h
   m.at(x,z,a+spin,h)
   cue(.92,'swing',.36)
   for(const s of [-1,1]){
     const p=(j,y,r=.906)=>[s*r*cos(j*.155),y,s*r*sin(j*.155)]
     for(let j=0;j<13;j++){
       if(j%6===0)m.beam(p(j,.34),p(j,.98),.047,navy)
       m.beam(p(j,.98),p(j+1,.98),.041,red,10)
       m.quad(p(j,.6,.93),p(j+1,.6,.93),p(j+1,.6,.65),p(j,.6,.65),0xa97131,8)
     }
   }
   for(let j=0;j<6;j++)m.cone(0,.35+j*.182,0,.235-j*.018,.217-j*.018,.182,j%2?paint:cream,24,21)
   m.cone(0,1.442,0,.186,.223,.071,steel,20)
   m.cone(0,1.513,0,.114,.114,.23,0x564f42,16,10)
   m.cone(0,1.743,0,.191,.031,.128,paint,20)
   for(let j=0;j<12;j++){
     const point=(k,y)=>[.212*cos(k*TAU/12),y,.212*sin(k*TAU/12)]
     m.beam(point(j,1.502),point(j,1.668),.012,steel)
     m.beam(point(j,1.668),point(j+1,1.668),.013,steel)
   }
   // Pair of short flashes. Leave a dim pilot light.
   const phase=(t+.24)%2.36
   const pulse=at=>smooth((phase-at)/.09)*(1-smooth((phase-at-.28)/.16))
   const power=smooth(t/.61)*(1-smooth((t-8)/1.34))*(.28+.72*(pulse(.21)+pulse(.84)))
   if(power>0){
     m.cone(0,1.557,0,.118,.118,.146,tint(0xffe6aa,power),16,-1)
     m.glow(0,1.63,.151,.93,tint(0xffcf78,power))
     m.glow(0,1.63,-.15,.62,tint(0xffcf78,power))
     light(-1+1.55*sin(spin),1.48,1.55*cos(spin),3.22,tint(0xc48744,power*.61))
   }
 }
 // The worn little case opens onto velvet with a loose strand of amber.
 function suitcase(m,q,t,light,cue){
   const open=smooth((t-.5)/1.37)*(1-smooth((t-6.65)/1.42))
   const a=1.48*open,h=.694,z=-.169
   cue(.45,'click',.55);cue(7.98,'click',.54)
   m.cushion(0,.589,.025,.864,.124,.399,0x653c23,.022)
   m.box(0,.655,.025,.844,.017,.385,0x53271e,8)
   for(const s of [-1,1]){
     m.box(s*.418,.678,.025,.032,.066,.389,0x79543b,8)
     m.box(0,.678,.025+s*.193,.861,.065,.022,0x694331,8)
     m.box(.269*s,.635,.235,.062,.083,.01,brass,10)
     m.beam([s*.102,.619,.228],[s*.102,.619,.278],.016,brass)
   }
   m.cushion(0,.619,.281,.212,.031,.026,steel,.01)
   const point=(x,d,b)=>[x,h+sin(a)*d+cos(a)*b,z+cos(a)*d-sin(a)*b]
   for(const b of [.018,.091])m.quad(point(-.43,0,b),point(.43,0,b),point(.43,.412,b),point(-.43,.412,b),b<.05?0x6d2722:0x613a28,8)
   for(const s of [-1,1]){
     const x=.43*s
     m.quad(point(x,0,.018),point(x,0,.091),point(x,.412,.091),point(x,.412,.018),0x6b4732,8)
     m.beam(point(.284*s,0,.094),point(.284*s,.408,.094),.031,0x382018)
     m.beam(point(x,0,.019),point(x,.411,.019),.014,brass)
     m.beam(point(-.43,s<0?0:.411,.054),point(.43,s<0?0:.411,.054),.079,0x72482c,8)
   }
   if(open>.01){
     const cut=carving(m)
     const glow=.49+.13*sin(t*4)
     for(let j=0;j<26;j++){
       const u=j*TAU/26,r=.022+.011*abs(sin(u)),x=.309*cos(u),v=.018+.113*sin(u)
       const k=[0xc7761c,0xe29d2e,0x813c14,0xffcb61][j%4]
       cut.egg(x,.664+r,v,r,r*.9,r*.96,k,8,315)
       if(j%3===0)m.glow(x,.69+r,v,.113,tint(k,.41*glow*open))
     }
     m.cone(.016,.663,.011,.086,.055,.048,0x9a4812,7,10)
     m.cone(.016,.711,.011,.055,.016,.028,0xf6b13b,7,10)
     m.glow(.017,.755,.033,.423,tint(0xff8a0f,open*glow*.52))
     light(.01,.907,.054,1.64,tint(0xb16a2a,.31*open*glow))
   }
 }
 // Carved Curonian vane. Counterbalanced fish, tiny gables and a split tail.
 function vane(m,q,t,light,cue){
   const k=smooth(t/.93)*(1-smooth((t-5)/2.9))
   const gust=k*(.92*sin(t*2.7)*Math.exp(-t*.33)+.67)
   m.at(q.x,q.z,q.a+gust,q.h)
   m.cone(0,0,0,.043,.033,2.52,0x735640,10,8)
   m.cone(0,2.013,0,.069,.056,.136,brass,12,10)
   m.box(.036,2.19,0,1.68,.085,.046,navy,8)
   m.box(-.23,2.364,0,.918,.269,.044,cream,8)
   for(let j=0;j<4;j++)m.box(-.574+j*.229,2.364,0,.215,.258,.054,(j+(q.seed>520?1:0))%2?red:cream,8)
   for(let i=0;i<5;i++){
     const x=i*.158-.617,h=2.571+.097*(i%2)
     m.box(x,h-.069,0,.116,.14,.044,i%2?navy:cream)
     m.tri([x-.078,h,0],[x+.078,h,0],[x,h+.12,0],red)
   }
   for(const s of [-1,1]){
     m.tri([.201,2.49,0],[.868,2.49,0],[.462,2.49+s*.168,0],s>0?navy:red)
     m.tri([.481,2.491,0],[.604,2.492,0],[.511,2.492+s*.199,0],0x4c6b56)
     m.tri([.181,2.49,0],[.046,2.49+s*.125,0],[.462,2.49,0],cream)
   }
   m.box(.282,2.383,0,.027,.338,.023,brass)
   const tail=(i,j)=>[-.684-i*.059,2.35+.095*j+.09*sin(i*.58-t*4.62)*i/10,.18*sin(i*.58-t*6.71)*i/10]
   for(let i=0;i<10;i++)for(let j of [-1,0])m.quad(tail(i,j),tail(i,j+1),tail(i+1,j+1),tail(i+1,j),j?red:cream,8)
   m.cone(0,2.484,0,.051,.003,.43,brass,12)
   light(.02,2.77,.89,2.55,0xd7b690)
   cue(.79,'hooks',.28)
 }
 return {places,draw,reset}
}
