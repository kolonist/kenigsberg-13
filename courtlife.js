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
 add('arches',-453,-609,0,lantern,12,17)
 // Keep small details far enough apart that the same gag doesn't show up
 // twice in the same frame. Use world coordinates rather than runtime chance.
 for(const [x,z,id,pad,a] of city.additions){
   if(id==='play')add('beacon',x,z,a,beacon,11,15)
   else if(id==='rest'&&pad>2&&places.filter(p=>p.kind==='amber').length<15&&
     places.every(p=>hypot(p.x-x,p.z-z)>76))add('amber',x,z,a,suitcase,14,9)
   else if(id==='garden'&&pad>2&&places.filter(p=>p.kind==='wind').length<19&&
     places.every(p=>hypot(p.x-x,p.z-z)>86))add('wind',x,z,a,vane,9,16)
 }
 function reset(){for(const q of places){q.time=null;q.prev=-1}}
 reset()
 function draw(m,P,cam,look,lights,time,fx,play){
   for(const q of places){
     const {x,z,h,a,range}=q
     if(abs(x-P.x)>34||abs(z-P.z)>34){q.time=null;continue}
     const d=hypot(x-P.x,z-P.z)
     if(d>range+7)q.time=null
     if(d>31)continue
     const dx=look[0]-cam[0],dz=look[2]-cam[2],u=x-cam[0],v=z-cam[2]
     const len=hypot(dx,dz)*hypot(u,v)||1
     const dot=(u*dx+v*dz)/len,pan=(v*dx-u*dz)/len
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
   light(3.13,2.49,-2.36,2.96,0xf2ab62)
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
   m.cushion(x,y,z,.823,.084,.397,0x9a6f42,.016,8)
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
   light(-.7,1.84,-.23,3.54,0xd4dfec)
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
   m.cone(.78,1.502,-3.916,.072,.062,.28,steel)
   m.cone(.78,1.779,-3.916,.125,.129,.072,brass)
   const view=Math.atan2(cam[0]-q.x,cam[2]-q.z)
   for(let j=0;j<3;j++){
     const start=1.07+j*1.14
     cue(start,'leak',.92)
     for(let i=0;i<14;i++){
       const f=(t-start-i*.041)/1.65
       if(f<=0||f>=1)continue
       const x=.78+f*(.87+.28*cos(i*57)),y=1.84+f*(1.9+.43*sin(i*27)),z=-3.91+f*(.86+.25*sin(i))
       const w=.063+.64*f
       const pt=(u,v)=>[x+u*w*cos(view),y+v*w,z-u*w*sin(view)]
       m.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),tint(0xffffff,sin(f*PI)**.54),-9)
     }
   }
   light(0,2.31,-2.95,2.74,0x8eafa5)
 }
