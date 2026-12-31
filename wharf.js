'use strict'
// Floating landing between the lighthouse and the excursion ticket board.
// u follows the masonry quay, v heads out over the water. Cut the bank exactly
// at the two edges of the gangway instead of drawing a second path over it.
const wharf=(()=>{
 const a=-Math.atan2(26.26,25),c=cos(a),s=sin(a)
 const X=37.93,Z=58.83,top=-1.074
 const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
 const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 const edge=[[-2.1,0],[-2.1,4.62],[-10.6,4.62],[-10.6,7.63],[10.6,7.63],[10.6,4.62],[2.1,4.62],[2.1,0]].map(p=>at(...p))
 function split(x,z,u,v,bank){
   if(x!==50.43||z!==71.96||u!==25.43||v!==45.7)return false
   bank(x,z,...edge[7],false);bank(...edge[0],u,v,false)
   return true
 }
 function level(x,z){
   if(abs(x-X)>15||abs(z-Z)>15)return null
   const [u,v]=local(x,z)
   if(v<0||v>7.72)return null
   if(v<4.64&&abs(u)<2.22)return top*clamp(v/4.62)
   return abs(u)<10.65&&v>=4.57?top:null
 }
 const dark=0x32383e,sea=0x2a545a,red=0xc44a38,ivory=0xe1dbcb,ice=0xd6dae1
 const berth=10.06,freeboard=.23,post=9.161,postV=7.44
 // A single rope with a spliced eye. Both bitts share the line's frame,
 // including the difference between deck and pontoon heights.
 function mooring(m,side,u,h,v){
   const {cord}=carving(m,302),hemp=0x947f58,lay=0x806a43
   const x=side*post,z=postV-berth,y=.183-freeboard
   m.cushion(u,h+.019,v,.351,.049,.294,dark,.014,306)
   m.cone(u,h+.025,v,.084,.076,.212,dark,20,10)
   m.cone(u,h+.22,v,.135,.129,.048,dark,20,10)
   const start=h+.155
   const wrap=(X,Y,Z,r,a)=>[X+side*r*sin(a),Y,Z+r*cos(a),.024]
   const angle=Math.atan2(abs(z-v),abs(x-u))
   const path=[]
   // Two turns on the deck fitting, then the short slack tail on deck.
   path.push([u-side*.33,h+.024,v+.18,.003],[u-side*.284,h+.024,v+.17,.023],[u-side*.159,h+.042,v+.074,.024])
   for(let i=0;i<=36;i++)path.push(wrap(u,start-.094*(1-i/36),v,.101,angle+4*PI*(i/36-1)))
   const root=path[path.length-1],eye=wrap(x,y,z,.127,angle)
   const ropePoint=t=>[mix(root[0],eye[0],t),mix(start,y,t)-.56*t*(1-t),mix(root[2],eye[2],t),.024]
   for(let i=1;i<22;i++)path.push(ropePoint(i/22))
   for(let i=0;i<=19;i++)path.push(wrap(x,y+.019*sin(i*PI/19),z,.127,angle+PI*1.35*i/19))
   path.push(ropePoint(.774),ropePoint(.68))
   cord(path,hemp,10,2)
   // Three laid strands twist together along the sagging span. Fade the
   // ridges into the turns at the bitt and into the serving on the eye.
   const span=hypot(root[0]-eye[0],root[2]-eye[2])
   for(let k=0;k<3;k++){
     const points=[]
     for(let i=0;i<=162;i++){
       const t=.654*i/162,[U,H,V]=ropePoint(t)
       const b=2*PI*(t*span/.117+k/3),r=.012*min(1,i/6,(162-i)/6)
       points.push([U+cos(b)*r*(root[2]-eye[2])/span,H+r*sin(b),V+cos(b)*r*(eye[0]-root[0])/span,.0148])
     }
     cord(points,k?hemp:lay,6,1)
   }
   // Short serving where the eye rejoins the standing part.
   for(let i=0;i<8;i++){
     const t=.647+i*.007
     cord([ropePoint(t),ropePoint(t+.006)].map(([X,Y,Z])=>[X,Y,Z,.031]),i%2?lay:hemp,10,1)
   }
 }
 function ship(m){
   // Flared bow, rubbed steel sheer strake, stern transom, low glazed saloon.
   const stations=[[-8.85,.052,.56],[-7.46,1.24,.36],[-5.47,1.82,.22],[-2.06,1.97,.19],[6.68,1.94,.18],[8.34,1.54,.21]]
   function deck(x){
     const j=stations.findIndex(([u])=>u>=x)
     const [a,w,h]=stations[j-1],[b,W,H]=stations[j],f=(x-a)/(b-a)
     return [mix(h,H,f)+.042,1.01*mix(w,W,f)]
   }
   const {cord}=carving(m,302)
   for(const side of [-1,1]){
    for(let i=1;i<stations.length;i++){
     const shape=([x,w,h],j)=>[x,h+[-1.22,-.54,-.453,-.126,-.074,.042,.042][j],side*w*[.64,.94,.978,1,1.024,1.01,0][j]]
     const p=j=>shape(stations[i-1],j),q=j=>shape(stations[i],j)
     for(let j=0;j<6;j++)m.quad(p(j),p(j+1),q(j+1),q(j),[sea,red,ivory,dark,ivory,0x6a726f][j],j===5?8:23,1,.42)
     const bar=(f,h)=>[f(5)[0],f(5)[1]+h,f(5)[2]*.94]
     for(let y of [.42,.76])m.beam(bar(p,y),bar(q,y),.048,dark)
     const n=Math.ceil((q(0)[0]-p(0)[0])/1.46)
     for(let j=0;j<=n;j++){
      const v=bar(p,0).map((w,k)=>mix(w,bar(q,0)[k],j/n))
      m.beam(v,[v[0],v[1]+.76,v[2]],.036,dark)
     }
    }
    for(let j=-4;j<=6;j++){
      const x=j*1.065
      m.box(x,1.257,side*1.497,1.015,1.174,.054,0x293740,10)
      m.box(x-.513,1.24,side*1.53,.062,1.546,.072,0xddd4c6)
      m.box(x,1.639,side*1.541,1.018,.046,.039,0xb6aca2)
      if(j%3===0)m.box(x,.973,side*1.534,.698,.59,.04,0x4d4640,8)
    }
    m.box(.94,.493,side*1.478,11.86,.534,.142,ivory,23)
    m.box(.94,1.91,side*1.488,12.37,.134,.116,sea)
    m.label(-5.859,.352,side*1.86,1.42,.308,'ЛАСТОЧКА','#f4e3bf','#374349',side>0?0:PI)
    for(let i of [-5,1.66,6.12]){
     const z=side*1.995
     const [h,w]=deck(i),rail=side*w*.94
     const tie=[[i,.344,z,.015],[i-.029,h+.41,side*(w+.036),.015],[i-.049,h+.713,rail+side*.046,.015]]
     for(let j=0;j<=18;j++){
       const t=4*PI*j/18
       tie.push([i-.05+.064*j/18,h+.76+.045*sin(t),rail+side*.045*cos(t),.015])
     }
     tie.push([i+.031,h+.658,rail+side*.031,.013],[i+.025,h+.626,rail+side*.025,.001])
     cord(tie,0xac9366,7,2)
     m.cone(i,.351,z,.066,.042,.057,dark,12,10)
     m.cone(i,-.398,z,.147,.147,.77,dark,9,10)
     for(let y of [-.284,.197])m.cone(i,y,z,.16,.16,.082,red,9)
    }
    m.box(-4.4,2.521,side*1.056,.26,.086,.092,dark)
    m.glow(-4.4,2.62,side*1.056,.541,side<0?0x5bc3a4:0xd53329)
   }
   m.box(8.329,-.208,0,.027,.93,3.019,sea,23)
   m.box(.977,1.976,0,12.42,.135,3.23,sea)
   m.box(.977,2.072,0,12.44,.079,3.235,ice,3)
   m.box(-4.33,1.447,0,2.84,1.67,2.37,0x34434a,10)
   m.box(-4.33,2.374,0,2.99,.171,2.51,ivory)
   m.box(-4.33,2.479,0,3.04,.061,2.58,ice,3)
   for(let z of [-1.15,-.383,.383,1.15])m.box(-5.75,1.77,z,.07,1.221,.067,ivory)
   m.box(-5.81,.69,0,.18,.959,2.404,ivory,23)
   m.box(-3.78,3.02,0,.051,1.47,.051,dark)
   m.cone(-3.78,3.68,0,.081,.081,.144,0xff532a,9,-1)
   m.glow(-3.78,3.75,0,.82,0xfa3322)
   for(let i of [-1,2.81,5.17])m.box(i,2.179,.21,.9,.221,.61,ivory,23)
   m.box(6.91,1.034,0,.078,1.72,2.96,0x36444b,10)
   m.box(6.978,.603,0,.071,.79,3.04,ivory)
   for(const u of [-7.01,7.81]){
     const [h,w]=deck(u)
     mooring(m,Math.sign(u),u,h,-w+.207)
   }
 }
 function build({job,lineWall,light,spot,wall}){
  for(let i=1;i<edge.length;i++)lineWall(...edge[i-1],...edge[i],.17,1.09)
  spot(...at(-3.76,6.98),'yard','Причал № 2')
  spot(...at(2.26,.04),'notice','whiskers',a+PI)
  wall(...at(2.26,.04),.29,.29,2.35)
  job(X,Z,m=>{
    // Retaining stone and hinged aluminium ramp.
    m.box(0,-.939,-.081,4.21,1.84,.182,0x717271,21)
    const p=(u,v,h=0)=>[u,h+top*clamp(v/4.62),v]
    m.quad(p(-2.11,0),p(2.11,0),p(2.11,4.62),p(-2.11,4.62),0x6a7372,23,2.22,2.35)
    for(let j=0;j<21;j++)m.beam(p(-2.092,j*.228,.013),p(2.092,j*.228,.013),.049,0xb2b5ae,10)
    m.box(0,top-.226,6.112,21.32,.414,3.095,0x393e42,23)
    m.flat(0,top,6.12,21.3,3.082,0x96836c,8,1.16)
    for(let j=-10;j<=10;j++)m.box(j,top,6.12,.027,.027,3.08,dark)
    for(let side of [-1,1]){
     for(let i=0;i<4;i++){let v=i*1.54;m.beam(p(side*2.06,v),p(side*2.06,v,1.06),.059,dark)}
     for(let h of [.46,1.068])m.beam(p(side*2.06,0,h),p(side*2.06,4.62,h),.055,sea)
     m.beam(p(side*2.06,0,1.104),p(side*2.06,4.62,1.104),.024,ice)
     for(let j=0;j<6;j++)m.box(side*(2.06+1.692*j),top+.466,4.68,.084,.962,.084,sea)
     for(let h of [.39,.907])m.box(side*6.33,top+h,4.68,8.62,.068,.09,sea)
     for(let z of [4.71,7.53]){
      m.cone(10.47*side,-2.07,z,.182,.182,2.594,dark,12,23)
      m.cone(10.47*side,.49,z,.202,.201,.106,ice,12,3)
     }
     m.cone(side*post,top,postV,.188,.161,.046,dark,20,10)
     m.cone(side*post,top+.038,postV,.107,.099,.251,dark,20,10)
     m.cushion(side*post,top+.307,postV,.458,.106,.286,dark,.027,306)
    }
    // A brass ship's bell that can be sounded from the pontoon.
    m.box(-4,top+.956,7.51,.111,1.927,.091,sea)
    m.box(-4,top+1.93,7.33,.142,.08,.56,sea)
    m.cone(-4,top+1.42,7.148,.244,.134,.105,0xc79962,12)
    m.cone(-4,top+1.52,7.148,.134,.103,.234,0xac8449,12)
    m.cone(-4,top+1.75,7.148,.103,.04,.14,0xb49369,12)
    m.beam([-4,top+1.47,7.16],[-4,top+.98,7.12],.034,0xd1bc92)
    m.box(2.26,1.168,.04,.084,2.34,.081,dark)
    streetFlyer(m,'whiskers',2.26,1.055,-.126,.576)
    for(let y of [.76,1.38])m.box(2.26,y,-.041,.076,.061,.14,sea)
    m.box(2.26,2.231,.04,1.55,.47,.091,sea)
    m.label(2.26,2.231,-.011,1.5,.424,'ПРИЧАЛ  № 2','#faeccb','#254e50',PI)
    m.box(2.26,2.502,.04,1.76,.062,.374,ice,3)
    m.box(2.26,2.474,-.156,1.238,.058,.06,0xffe6b9,-1)
    m.glow(2.26,2.51,-.175,.626,0x927341)
    // The operator's enamel sign is readable from the embankment and
    // from the return walk up the ramp. Both pointers head downstream.
    m.box(2.52,1.76,.04,1.47,.344,.074,sea)
    m.box(2.52,1.922,.04,1.48,.027,.093,0x989d95)
    m.box(2.52,1.609,.04,1.48,.023,.09,0x222928)
    for(let s of [-1,1]){
      const z=.04+s*.046
      m.label(2.33,1.763,z,1.024,.24,'КАССА','#e8d6a5','#24464a',s>0?0:PI,'enamel')
      m.box(2.998,1.76,z,.218,.048,.009,ivory)
      for(const q of [-1,1])m.beam([3.035,1.76+q*.079,z],[3.139,1.76,z],.034,ivory)
    }
    // Keep ship, lines and pontoon in one chunk and at the same grade.
    ship(m.at(...at(0,berth),a,top+freeboard))
   },false,a)
   const add=(u,v,h,r,k)=>{const [x,z]=at(u,v);light(x,h,z,r,k)}
   add(2.26,-.39,2.42,5.16,0xd7b37e)
   add(-4,7.3,1.45,7.9,0xffc46d)
   add(-4.4,9.04,top+2.64,4,0x58c5b2)
 }
 // Only damp outward drift when the player is already walking down
 // the ramp or back up. Never steer the camera or override a lateral turn.
 function guide(x,z,vx,vz){
   const [u,v]=local(x,z)
   const f=s*vx+c*vz,r=c*vx-s*vz
   if(abs(u)>1.94||v<-.84||v>5.54||abs(f)<abs(r)*1.12||r*u<=0||
      (v<0&&f<0)||(v>4.62&&f>0))return [vx,vz]
   const q=clamp((abs(u)-.32)/.96),side=r*(1-q*q*(3-2*q))
   const speed=Math.sign(f)*Math.sqrt(max(0,vx*vx+vz*vz-side*side))
   return [c*side+s*speed,c*speed-s*side]
 }
 // A second bell brings the High Bridge legend up beside the bow.
 // Coordinates follow the landing. The nose leads the turn and dive, with
 // progressively more lateral travel and a delayed downstroke at the tail.
 function catfish(time,m,lights,feed=false){
   // During the pause underwater the fish circles back below the bow.
   const returning=feed&&time>=5.56,t=returning?time-5.56:time
   const ease=x=>(x=clamp(x),x*x*(3-2*x))
   const rise=ease((t-1.6)/1.31),dive=ease((t-4.05)/1.34)
   const close=feed?ease((time-5.1)/3.12):0,toss=returning?clamp((t-3.98)/.81):0
   const u=-14.84+rise*1.83+dive*1.54,v=12.49+.18*sin(2*t)+.47*dive
   const aim=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]}
   if(!m){
     // Stay on the first ripple until it settles, then follow the return.
     const hold=returning?1-ease(t/1.82):0,follow=rise+hold
     return {
       cam:aim(-10.52-.43*follow-.97*close,9.21+.53*follow+1.6*close,.38-.61*follow-.44*close),
       look:aim(-13.94+.72*follow+.48*(dive+hold)+.18*close,12.46,-1.81+.22*rise*(1-dive)+.19*close+.4*toss)
     }
   }
   const sea=-1.81
   m.at(X,Z,a,sea)
   const lift=d=>-.87+(1.052+.29*close)*ease((t-1.6-.13*d)/1.31)-1.21*ease((t-4.05-.23*d)/1.34)
   const drift=d=>(.021+.042*d*d)*sin(4.36*t-d*1.7)
   const point=(d,y,z)=>[u-d,lift(d)+y-.086*d,v+drift(d)+z]
   lights.unshift([...aim(u+.6,v-1.62,-.52),4.14,0xd3aa86],[...aim(u-1.7,v+.91,-.62),4.1,0x5395aa])
   // Flattened snout, broad cheek plates and a tapering, laterally compressed tail.
   const sections=[[0,.04,.05],[.059,.293,.123],[.162,.45,.173],[.336,.538,.237],[.57,.553,.286],
    [.76,.507,.322],[1,.438,.361],[1.33,.364,.334],[1.64,.291,.293],[2,.214,.244],
    [2.28,.157,.21],[2.55,.106,.166],[2.81,.062,.105],[2.98,.039,.159],[3.14,.014,.186],[3.23,.004,.03]]
   const N=24
   const rings=sections.map(([d,w,h],j)=>Array.from({length:N},(_,i)=>{
     const b=2*PI*i/N,y=cos(b),z=sin(b)
     const p=point(d,y*h,w*z),nx=clamp(1.12-2.56*d,-.18,1)
     const ny=y*w/h,n=hypot(nx,ny,z)
     const base=y<-.26?0xd4b877:y<.2?0x918953:y<.68?0x56624b:0x394939
     const color=tint(base,.93+.17*sin(i*149+j*73)+.08*cos(i*27+j*34))
     return [p,[nx/n,ny/n,z/n],color]
   }))
   for(let j=1;j<rings.length;j++)for(let i=0;i<N;i++){
     const k=(i+1)%N,A=rings[j-1],B=rings[j]
     for(const q of [A[i],A[k],B[k],A[i],B[k],B[i]])m.smooth(...q,306)
   }
   // The scattered sprats converge as the mouth opens.
   const bite=feed&&!returning?ease((t-2.85)/.34)*(1-ease((t-3.43)/.28)):0
   if(feed&&!returning)for(let i=0;i<5;i++){
     const f=(t-2.28-i*.079)/.91
     if(f<=0||f>=1)continue
     const [x,y,z]=point(0,0,0),r=1-f
     const tip=[x+r*(2.14+.52*sin(i*7)),y+r*(.66+3.2*f),z-r*(1.46+.47*cos(i*9))]
     const angle=3.6*f+.74*i,dx=cos(angle),dy=sin(angle)
     const fin=(d,h=0,w=0)=>[tip[0]+d*dx-h*dy,tip[1]+h*dx+d*dy,tip[2]+w]
     for(const side of [-1,1]){
       const mid=fin(.064,0,.022*side)
       for(const k of [-1,1]){
         const edge=fin(.058,.034*k)
         m.tri(tip,edge,mid,k<0?0xe5d7ad:0x557c84)
         m.tri(mid,edge,fin(.139),k<0?0xffdda1:0x6a8b94)
       }
       m.tri(fin(.122),fin(.174,.031),fin(.174,-.031),0xc88b4b)
       m.tri(fin(.013),fin(.04,.008,.02*side),fin(.067,-.03),0xcf421b)
     }
   }
   // Ochre lips, two long maxillary barbels and four shorter chin barbels.
   for(const s of [-1,1]){
     for(let j=0;j<4;j++){
       const lip=(k,y)=>point(sections[k][0]-.013,y+.034-.009*k+(y?.023:-.074)*bite*(1-k/3),(k?sections[k][1]:0)*s)
       if(bite)m.quad(lip(j,0),lip(j,.016),lip(j+1,.016),lip(j+1,0),0x241512)
       m.beam(lip(j,0),lip(j+1,0),.049,0xb89963)
       m.beam(lip(j,.016),lip(j+1,.016),.036,0x1d1b14)
     }
     const eye=(d,y,z,r,c)=>m.cushion(...point(d,y,z*s),r,r,r,c,r*.46,306)
     eye(.332,.117,.459,.131,0xc79952)
     eye(.314,.132,.481,.092,0x141d20)
     eye(.307,.161,.511,.024,0xffedb5)
     for(const k of [0,1,2]){
       const barb=q=>k===0?
         point(.19-.44*q+1.28*q*q,.054+.156*sin(q*PI)-.265*q*q+.047*q*sin(4*t+4*q),
           s*(.426+1.21*q-.557*q*q+.06*q*sin(5*t-4*q))):
         point(.061+.35*q-k*.036,-.018-.172*q,s*(.081*k+.34*q*k))
       for(let j=0;j<14;j++)m.beam(barb(j/14),barb((j+1)/14),(.032-.0018*j)*(k?.66:1),k?0xd3c58f:0xb8a770)
     }
     const fin=q=>point(.64+.717*q,-.084+.117*sin(PI*q+t*3),s*(.47+.27*sin(PI*q)-.13*q))
     for(let j=0;j<8;j++)m.tri(point(.81,0,s*.32),fin(j/8),fin((j+1)/8),j%2?0x6a6541:0x777555)
   }
   const crest=point(1.45,.484,0)
   for(let j=0;j<6;j++)m.tri(crest,point(1.12+.09*j,.289,0),point(1.21+.09*j,.289,0),0x6c6d47)
   // The fish holds the watch by its bow, then flicks it towards the landing.
   if(returning&&t>1.3&&toss<1){
     const [x,y,z]=point(0,.04,0)
     const [wx,wy,wz]=aim(x+.10+.85*toss, z-.085-1.11*toss,sea+y-.118+1.04*toss+1.39*toss*(1-toss))
     placeModel(m,'watch',wx,wy,wz,.31,time,PI+.12*sin(5*t),-1.09+3*toss,-1.57)
     m.at(X,Z,a,sea)
   }
   // Broken rings travel out from the impact sites, independent of the fish.
   for(const [start,x,z] of [[1.32,-14,12.35],[2.29,-13.7,12.46],[3.13,-13.53,12.6],[4.61,-12.56,12.53],[5.16,-12.66,12.7]]){
     const age=t-start
     if(age<=0||age>2.26)continue
     const radius=.16+age*1.16,foam=.055*(1-age/2.26)
     const wave=(j,r)=>{
       const b=j*PI/48,R=radius+.042*sin(11*b+5*t)+.028*cos(34*b+2*t)+r
       return [x+cos(b)*R*1.17,.014+.005*sin(6*b+t),z+sin(b)*R]
     }
     for(let i=0;i<96;i++)if(sin(i*18.62+start)+sin(i*71)>.04){
       const w=foam*(.51+.39*cos(i*71))
       m.quad(wave(i,0),wave(i+1,0),wave(i+1,w),wave(i,w*.4),0x54818a,-1)
     }
     for(let j=0;j<34;j++){
       const sec=age-j*.006,h=sec*(1.9+1.55*sin(j*77)-4.9*sec)
       if(sec<=0||h<0)continue
       const r=.29+1.41*sec
       m.box(x+r*sin(j*37),h,z+r*cos(j*37),.013,.028,.013,0x8db6bc,-1)
     }
   }
 }
 return {at,local,level,edge,build,split,guide,catfish}
})()
