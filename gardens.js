'use strict'
// Fit small groups of street furniture to the gaps between surveyed paths,
// walls and existing trees. Pieces within a group share one local frame.
function gardens(ctx,nearby,safe){
 const {job,projected,spots,lineWall,corners,tree,bench,tracks,paths}=ctx
 const r=rng(25719),stone=0x948f82,ice=0xd4d8da,blue=0x315e73,red=0x9b4432,iron=0x31383b
 const additions=[],clues=[]
 const road=roadIndex(ctx.roads.concat(paths,tracks))
 const occupied=roadIndex(district.blocks.map(([,,,p])=>{
   const pairs=ringPoints(p),x=pairs.map(v=>v[0]),z=pairs.map(v=>v[1])
   return [min(...x),min(...z),max(...x),max(...z),p,0,0]
 }))
 const inside=(x,z)=>occupied(x,z).some(([i,j,u,v,p])=>x>=i&&x<=u&&z>=j&&z<=v&&districtContains(p,x,z))
 const distance=(x,z,[i,j,u,v])=>{
   const a=u-i,b=v-j,f=clamp(((x-i)*a+(z-j)*b)/(a*a+b*b||1))
   return hypot(i+f*a-x,j+f*b-z)
 }
 const water=(x,z)=>!districtContains(district.island,x,z)&&district.wet.some(p=>districtContains(p,x,z))
 function space(x,z,pad){
   if(!districtContains(district.edge,x,z)||safe(x,z)||abs(z+436)<8||hypot(x-19,z-10)<16)return false
   if(nearby(x,z).some(([u,v,w,d])=>abs(u-x)<w/2+pad&&abs(v-z)<d/2+pad))return false
   if(road(x,z).some(s=>distance(x,z,s)<pad+s[6]/2+(s[5]<4?.96:.44)))return false
   if(inside(x,z)||water(x,z))return false
   if(additions.some(([u,v,,size])=>abs(x-u)<pad+size+1&&hypot(x-u,z-v)<pad+size+.9))return false
   return true
 }
 // Planting beds are low asymmetric earth banks with scalloped edges.
 // Keep the high points under the shrubs and taper to the walkable paths.
 function bed(x,z,a,w,d,seed,border=false){
   projected(x,z,m=>{
    const f=rng(seed),n=18
    const ring=[]
    for(let i=0;i<n;i++){
      const b=2*PI*i/n
      const u=Math.sign(cos(b))*Math.pow(abs(cos(b)),.51)*w*.5
      const v=Math.sign(sin(b))*Math.pow(abs(sin(b)),.76)*d*.5
      const H=.077+f()*.068
      ring.push([[u*(.96+f()*.1),.012,v*(.95+f()*.093)],[u*.913,H*.77,v*.83],[u*.57,H,v*.52]])
    }
    for(let i=0;i<n;i++){
      const [o,l,h]=ring[i],[O,L,H]=ring[(i+1)%n]
      m.quad(o,O,L,l,tint(0x756954,.84+f()*.24),21,.71,.24)
      m.quad(l,L,H,h,tint(0x8a855d,.8+f()*.28),23,.71,.64)
      m.tri(h,H,[0,.149,0],0xb8b8a5,3)
      if(border&&o[2]>.54&&O[2]>.54)m.beam([o[0],.053,o[2]],[O[0],.053,O[2]],.097,stone,21)
      for(let j=0;j<4;j++){
        const t=f(),u=mix(l[0],L[0],t),v=mix(l[2],L[2],t),Y=mix(l[1],L[1],t)
        m.tri([u-.088,Y+.004,v],[u+.044,Y+.009,v+.038],[u+.05,Y+.041,v-.045],0xd3d5ce,3)
        m.tri([u,Y,v],[u+.03,Y,v+.014],[u+f()*.16-.057,Y+.055+.21*f(),v-.04],tint(0xb4915c,.48+.41*f()))
      }
    }
   },false,a)
 }
 function shrub(x,z,a,w){
   const seed=floor(r()*1e6)
   bed(x,z,a,w+.73,1.71,seed,true)
   job(x,z,m=>{
    const f=rng(seed)
    for(let i=0;i<w;i++){
     const u=i-(w-1)/2,d=f()*.44-.22
     m.shadow(u,.037,d,2.1,1.42)
     const H=.48+.65*f()
     // Rose hips, snow on the upper side of forks, and last year's leaves.
     for(let q=0;q<15;q++){
      const b=f()*6.28,k=tint(0x67503b,.67+.48*f()),h=H*(.46+.47*f())
      const p=[u+.16*sin(b),-.03,d+.07*cos(b)],mid=[u+.25*sin(b),h*.51,d+.16*cos(b)]
      m.beam(p,mid,.029,k)
      for(let j of [-1,1]){
       const t=b+.54*j,tip=[u+.47*sin(t),h+.21*f(),d+.43*cos(t)]
       const y=tip[1],X=tip[0],Z=tip[2]
       m.tri([mid[0]-.018,mid[1],mid[2]],[mid[0]+.018,mid[1],mid[2]],tip,k)
       const end=[X+.095*sin(t),y+.127,Z+.094*cos(t)]
       m.tri(tip,[X+.015,y,Z+.016],end,k)
       const c=f()<.23?0xa93926:tint(0x80743d,.63+f()*.51)
       m.tri([X-.062,y+.02,Z+.019],tip,[X+.07,y+.069,Z-.045],c)
       if(f()<.44)m.tri([X-.092,y+.06,Z],[X+.098,y+.052,Z-.021],[X,y+.073,Z+.063],ice,3)
      }
     }
    }
   },false,a)
 }
 function furnish(x,z,a,type,pad){
   const c=cos(a),s=sin(a),at=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
   const edge=(u,v,U,V,w,h)=>lineWall(...at(u,v),...at(U,V),w,h)
   const seat=v=>{
     bench(...at(0,v),a)
     edge(-1.04,v-.32,1.04,v-.32,.13,1)
     edge(-1.04,v+.21,1.04,v+.21,.11,.52)
   }
   const draw=fn=>job(x,z,fn,false,a)
   const seed=floor(r()*1e6)
   additions.push([x,z,type,pad,a])
   if(ctx.landscaped(x,z)){
     // Preserve the shrub seed for the next street.
     if(type==='garden'||type==='rest'&&pad>2)r()
     return
   }
   if(type==='garden'){
     const n=pad>2?4:2
     shrub(x,z,a,n)
     edge(-n*.5+.17,0,n*.5-.17,0,.54,.75)
     if(seed%3===0)return
     edge(-n/2,.67,n/2,.67,.06,.47)
     draw(m=>{
      for(let i=-n/2;i<=n/2;i++){
       m.box(i,.236,.67,.045,.528,.045,0x405b52,10)
       if(i<n/2){
        for(const y of [.12,.416])m.box(i+.5,y,.67,1,.032,.036,0x3e5852)
        for(const j of [0,1])m.beam([i+j,.135,.67],[i+.5,.4,.67],.023,0x405b52)
       }
      }
     })
   }else if(type==='rest'){
     seat(0)
     if(pad>2)shrub(...at(0,-.96),a,3)
     if(pad>2)edge(-1,-.96,1,-.96,.55,.72)
     edge(1.48,0,1.52,0,.36,.78)
     draw(m=>{
       const foot=min(0,relief.grade(...at(1.5,0))-relief.grade(x,z))-.04
       m.cone(1.5,foot,0,.195,.162,.13-foot,iron,10)
       m.cone(1.5,.075,0,.176,.218,.574,0x384343,9,10)
       for(let i=0;i<12;i++){
         const rim=(a,h,r)=>[1.5+r*cos(a*PI/6),h,r*sin(a*PI/6)]
         m.quad(rim(i,.135,.189),rim(i+.71,.135,.189),rim(i+.71,.621,.225),rim(i,.621,.225),i%2?0x967054:0x855939,8)
       }
       m.cone(1.5,.617,0,.231,.227,.057,iron)
       m.cone(1.5,.674,0,.191,.19,.005,0x16181a,10)
       m.tri([1.37,.68,.054],[1.45,.68,-.125],[1.473,.729,.102],0xbfb59e)
       m.tri([1.45,.68,-.125],[1.473,.729,.102],[1.55,.68,-.03],0xefe9d4)
       m.shadow(1.5,.045,0,1.24,1)
     })
   }else if(type==='bins'){
     edge(-1.91,-.97,1.91,-.97,.1,1.58)
     for(const j of [-1,1])edge(j*1.91,-.97,j*1.91,.92,.1,1.58)
     // The bin on the right has rolled forward out of the row.
     edge(-1.44,-.1,1.44,-.1,1.01,1.32)
     edge(.77,.59,1.61,.59,.29,1.18)
     draw(m=>{
      m.box(0,.01,0,4,.09,2.24,stone,21)
      const paint=seed%2?0x4a655b:0x546a76
      m.box(0,.78,-.97,3.8,1.56,.078,paint,10)
      for(const j of [-1,1]){
       m.box(j*1.91,.78,0,.09,1.56,1.98,paint,10)
       m.box(j*1.91,1.57,0,.114,.044,2.04,ice,3)
       for(let i=-4;i<=4;i++)m.box(j*1.91,.781,i*.22,.12,1.55,.058,paint)
       for(let i=-1;i<2;i++)m.box(j*1.91,.77,i*.93,.12,1.62,.12,iron)
      }
      m.box(0,1.57,-.97,3.86,.049,.12,ice,3)
      for(let i=-1;i<=1;i++){
       const u=i*1.19,Z=i===1?.26:-.1,k=i<0?0x38664e:i?0x33506d:0x686652
       for(let j of [-1,1])for(let f of [-1,1])m.box(u+.4*j,.151,Z+.32*f,.107,.196,.154,iron)
       m.box(u,.665,Z,.964,.89,.836,k,10)
       for(let j of [-1,1])m.box(u+j*.392,.646,Z+.44,.039,.84,.042,k,10)
       m.box(u,.839,Z+.428,.34,.19,.012,0xc0ad83,21)
       m.box(u,1.12,Z,1.056,.095,.934,iron,10)
       if(i===1){
        for(let j of [-1,1]){
         m.cone(u+.208*j,1.1,Z,.23,.09,.278,0x303036,7)
         m.cone(u+.208*j,1.37,Z,.049,.088,.062,0x555155,6)
        }
       }else{
        m.box(u,1.208,Z,1.034,.137,.887,k,10)
        m.box(u,1.291,Z,1.013,.051,.835,ice,3)
       }
       m.shadow(u,.065,Z,1.9,1.6)
      }
     })
   }else if(type==='play'){
     seat(-3.22)
     // Near-zero spine gives the rotating platform a circular footprint.
     edge(-1,-.01,-1,.01,2.122,1)
     edge(1.98,-1.18,1.98,1.18,.48,1)
     projected(x,z,m=>{
       m.flat(0,.032,0,6.17,5.5,0xa18b72,1,3)
       for(let j of [-1,1])m.box(0,.069,2.75*j,6.17,.085,.13,stone,21)
     },false,a)
     draw(m=>{
       // Central turntable and two curved safety hoops.
       m.cone(-1,0,0,.128,.116,.92,blue,10)
       m.cone(-1,.216,0,1.061,1.061,.12,0x7d4639,20,8)
       m.cone(-1,.336,0,1.06,1.06,.02,ice,20,3)
       m.shadow(-1,.052,0,3.3,3.3)
       for(const j of [-1,1]){
        m.box(1.98,.275,.13*j,.119,.55,.107,blue,10)
        m.box(1.98,.52,.95*j,.44,.111,.56,red,8)
        m.box(1.98,.581,.95*j,.44,.034,.56,ice,3)
        m.box(1.98,.711,.647*j,.062,.36,.062,blue)
        m.box(1.98,.91,.647*j,.496,.06,.066,blue)
       }
       m.box(1.98,.462,0,.234,.123,2.4,0xc39244,8)
       m.shadow(1.98,.056,0,1.15,3.14)
     })
   }else if(type==='park'){
     const shape=seed%5,k=[0x4c4948,0x758289,0x7a4036,0x363e4b,0x87857c,0x5b675c][seed%6]
     additions[additions.length-1].push(shape)
     const plate='В '+(810+additions.filter(t=>t[2]==='park').length)+' ХЕ  39'
     const [width,length,,,,roof,wind]=coachwork[shape]
     // Keep the corners close to the bumpers, with separate wing mirrors.
     edge(0,-length+width,0,length-width,2*width,roof)
     for(const side of [-1,1]){
       const z=side*(length-.12)
       edge(-width+.09,z,width-.09,z,.32,1.1)
       edge(side*(width-.12),.23-length,side*(width-.12),length-.23,.26,1.1)
       edge(side*width,wind+.24,side*(width+.19),wind+.24,.16,1.2)
     }
     draw(m=>winterCar(m,shape,k,plate))
     projected(x,z,m=>{
       const f=rng(seed)
       for(let j of [-1,1])for(let i=0;i<34;i++){
        const d=.77*j+f()*.088,v=i*.159-2.41
        m.flat(d,.034,v,.25+f()*.11,.135,0x847667,1,.56)
       }
     },false,a)
   }
 }
 const count=type=>additions.filter(t=>t[2]===type).length
 const gardenRoads=[]
 for(const [x,z,u,v,,t,w] of ctx.roads){
   const L=hypot(u-x,v-z)
   if(L<5)continue
   const a=Math.atan2(z-v,u-x)
   for(let j=0;j<L/12;j++){
    const f=(j+.26+.47*r())/Math.ceil(L/12)
    const X=mix(x,u,f),Z=mix(z,v,f)
    for(const dir of [-1,1]){
     const angle=a+(dir>0?PI:0)
     gardenRoads.push([X,Z,angle,w/2,t,r()])
    }
   }
 }
 gardenRoads.sort((a,b)=>a[5]-b[5])
 for(const [X,Z,a,w,t] of gardenRoads){
   const s=sin(a),c=cos(a),isle=districtContains(district.island,X,Z)
   const yard=!isle&&t>=3&&(Z>105||Z< -122)&&abs(Z+750)>32
   const nearHomes=occupied(X,Z).some(([i,j,u,v])=>X>i-26&&X<u+26&&Z>j-26&&Z<v+26)
   if(!isle&&!nearHomes)continue
   function place(type,pad,d,angle=a){
     const x=X-(w+d)*s,z=Z-(w+d)*c
     if(!space(x,z,pad))return false
     const g=relief.grade(x,z)
     for(const j of [-1,1])for(const k of [-1,1]){
      const u=x+j*pad*.87,v=z+k*pad*.87
      if(abs(relief.grade(u,v)-g)>.095||inside(u,v)||water(u,v))return false
     }
     if(type==='tree'){if(!tree(x,z,1.08+r()*.76))return false;additions.push([x,z,'tree',pad,a])}
     else furnish(x,z,angle,type,pad)
     return true
   }
   if(yard&&r()<.21&&count('play')<17&&!additions.some(([x,z,k])=>k==='play'&&hypot(X-x,Z-z)<69)&&place('play',4.35,7.48))continue
   if(yard&&t<=4&&r()<.48&&count('park')<58&&place('park',2.68,4.24,a+PI*.5+(r()-.5)*.24))continue
   if(yard&&t<=6&&r()<.28&&count('bins')<53&&!additions.some(([x,z,k])=>k==='bins'&&hypot(X-x,Z-z)<43)&&place('bins',2.5,4.38))continue
   if(r()<.24&&count('rest')<139&&place('rest',isle?1.83:2.24,3.54))continue
   if(r()<.23&&count('tree')<220&&place('tree',1.19,3.24+r()*3.32))continue
   if(r()<.52&&count('garden')<469)place('garden',r()<.5?2.16:1.26,3.62+r()*1.71)
 }
 // The same clearances apply to the surroundings of a play space.
 // Keep a wide open route from the unrailed side to the footpath.
 for(const [x,z,type,pad,a] of additions.slice()){
   const at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
   if(type==='play'&&!ctx.landscaped(x,z)){
     for(const side of [-1,1]){
       for(const [u,v] of [[4.8,-5.7],[6.93,2.6],[8.93,-2.61]]){
        const [i,j]=at(side*u,v)
        if(!space(i,j,1.08))continue
        if(!tree(i,j,1.35+r()*.63))continue
        additions.push([i,j,'tree',1,a])
       }
       const [i,j]=at(side*4.07,-.12)
       lineWall(...at(side*4.07,-3.3),...at(side*4.07,3.06),.078,.79)
       job(i,j,m=>{
        for(let l=0;l<=6;l++){
          const v=l*1.06-3.18
          m.box(0,.388,v,.082,.86,.084,blue,10)
          m.box(0,.838,v,.11,.041,.117,ice,3)
          if(l===6)break
          const c=[0xc4a453,0x964237,0x568676][l%3]
          for(const y of [.215,.74])m.box(0,y,v+.53,.061,.063,1.064,c,10)
          for(const t of [.21,.42,.63,.84])m.box(0,.47,v+t,.044,.55,.047,c)
        }
       },false,a)
     }
     // A shallow pitched rain shelter over the bench, supported by two
     // uprights beyond the ends of the seat.
     for(const j of [-1,1])ctx.wall(...at(1.46*j,-3.44),.12,.12,2.37)
     job(x,z,m=>{
      for(const j of [-1,1]){
       const u=1.46*j
       m.box(u,1.21,-3.44,.107,2.55,.112,blue,10)
       for(const k of [-1,1]){
        m.beam([u,1.7,-3.44],[u,2.286,-3.44+k*.67],.075,blue,10)
        m.beam([u,2.486,-3.44],[u,2.209,-3.44+k*.94],.09,blue,10)
       }
       const h=-3.44+j*.94
       for(let i=0;i<14;i++){
         const p=-1.87+i*.268
         m.quad([p,2.51,-3.44],[p+.269,2.51,-3.44],[p+.269,2.237,h],[p,2.237,h],i%3?0x8d3f32:0xb15537,10)
         m.quad([p,2.559,-3.44],[p+.272,2.559,-3.44],[p+.272,2.264,h],[p,2.264,h],ice,3)
       }
       m.box(0,2.23,h,3.753,.133,.114,red)
      }
      for(let j=0;j<4;j++)m.box(0,1.16+j*.166,-3.473,3.02,.148,.055,j%2?blue:0x548387,8)
      m.shadow(0,.057,-3.25,4.35,2.78)
     },false,a)
     lineWall(...at(-1.46,-3.45),...at(1.46,-3.45),.09,1.74)
   }
   if(type==='park'&&r()<.86){
     const dir=r()<.5?1:-1
     for(let i=1;i<4&&count('park')<54;i++){
       const [X,Z]=at(0,i*dir*6.28)
       if(!space(X,Z,2.57)||abs(relief.grade(x,z)-relief.grade(X,Z))>.16)break
       furnish(X,Z,a+(r()-.5)*.11,'park',2.57)
     }
   }
 }
 // Only a dead end close to a blank facade counts. Ignore crossing paths,
 // actual doorways, shoreline, normal stairs and places with story prompts.
 for(const seg of ctx.roads){
  const [x,z,u,v,,t]=seg
  if(t<4||hypot(u-x,v-z)<2.13)continue
  for(const [i,j,h,b] of [[x,z,u,v],[u,v,x,z]]){
   if(safe(i,j)||road(i,j).some(s=>s!==seg&&distance(i,j,s)<1.07))continue
   if(spots.some(s=>hypot(s.x-i,s.z-j)<5.4)||clues.some(s=>hypot(s.x-i,s.z-j)<26))continue
   if(![0,1.3,2.1].some(d=>inside(i+d*(i-h)/hypot(i-h,j-b),j+d*(j-b)/hypot(i-h,j-b))))continue
   if(nearby(i,j).some(([X,Z,w,d,H])=>H>2.26&&abs(X-i)<w*.5+1.4&&abs(Z-j)<d*.5+1.4)){
    const L=hypot(i-h,j-b)
    clues.push({x:i,z:j,dx:(i-h)/L,dz:(j-b)/L})
   }
  }
 }
 // Second pass along the curb, independent of the random sequence for
 // courtyards. Test the footprint against paths, junctions and doorways.
 const fixtures=[],parking=[],roll=rng(391013)
 const choices=['bed','cycle','rail','delivery','refuse','bed','planter','rail']
 const candidates=[]
 for(const seg of ctx.roads){
   const [x,z,u,v,,t,w]=seg,L=hypot(u-x,v-z)
   if(t>4||L<5||w<2.8)continue
   const c=(u-x)/L,s=(v-z)/L
   for(const side of [-1,1]){
     const a=Math.atan2(-s,c)+(side>0?PI:0)
     for(let q=3.1+roll()*1.7;q<L-1.6;q+=5.84+roll()*2.2){
       candidates.push({X:x+q*c,Z:z+q*s,a,seg,priority:roll(),seed:floor(1e6*roll())})
     }
   }
 }
 candidates.sort((a,b)=>a.priority-b.priority)
 for(const {X,Z,a,seg,seed} of candidates){
   const w=seg[6]*.5,t=seg[5],c=cos(a),s=sin(a)
   const at=(u,v)=>[X+u*c-(w+v)*s,Z-u*s-(w+v)*c]
   const [x0,z0]=at(0,1.3)
   if(ctx.landscaped(x0,z0)||safe(x0,z0)||hypot(X-19,Z-10)<16||!districtContains(district.edge,x0,z0))continue
   if(ctx.walks.some(p=>hypot(p.x-X,p.z-Z)<4.4))continue
   const near=road(x0,z0),walls=nearby(x0,z0)
   const homes=occupied(x0,z0).some(([x,z,u,v])=>x0>x-24&&x0<u+24&&z0>z-24&&z0<v+24)
   const fits=(x,z,r)=>!inside(x,z)&&!water(x,z)&&!safe(x,z)
    &&!walls.some(([u,v,W,D])=>abs(u-x)<W/2+r&&abs(v-z)<D/2+r)
    &&!near.some(p=>p!==seg&&distance(x,z,p)<p[6]/2+r+(p[5]<=4?.33:.12))
    &&!fixtures.some(([u,v,,pad])=>abs(x-u)<r+pad+.5&&hypot(x-u,z-v)<r+pad+.5)
    &&!additions.some(([u,v,,pad])=>abs(x-u)<r+pad+.35&&hypot(x-u,z-v)<r+pad+.35)
   // Parking bays open into asphalt. Leave the sidewalk on the far side free.
   if(homes&&t<=3&&parking.length<64&&seed%3!==0&&
      [-1.57,0,1.57].every(q=>fits(...at(q,1.33),1.19)&&fits(...at(q,2.88),.51))){
     const n=parking.length,id=seed%5,k=[0x90352c,0x535f70,0xc0c1b6,0x264f52,0x222535,0x604741,0x8c979e][floor(seed/11)%7]
     const [x,z]=at(0,1.33)
     fixtures.push([x,z,'car',2.57,a]);parking.push([X,Z,a,w,seg])
     lineWall(...at(-1.39,1.33),...at(1.39,1.33),1.95,coachwork[id][5])
     job(x,z,m=>winterCar(m,id,k,n),false,a+PI*.5)
     projected(x,z,m=>{
       m.flat(0,.034,0,5.57,2.74,0x949695,1,3.47)
       for(let j of [-1,1]){
         m.flat(j*2.7,.044,.094,.084,2.39,0xdedacc,281)
         m.box(j*2.761,.073,-.032,.105,.112,2.55,0x988e86,21)
       }
       m.box(0,.073,-1.34,5.57,.124,.151,0x9e978e,21)
     },false,a)
     continue
   }
   const type=homes?choices[seed%choices.length]:seed%2?'bed':'rail'
   const [x,z]=at(0,type==='rail'?.48:.89)
   const d=type==='rail'?.21:type==='planter'?.53:.63,b=type==='planter'?.14:type==='refuse'?.71:.95
   if(![-b,0,b].every(q=>fits(x+q*c,z-q*s,d)))continue
   if(abs(relief.grade(x-b*c,z+b*s)-relief.grade(x+b*c,z-b*s))>.105)continue
   // Keep the walk behind railings clear of opposing solid walls.
   if(walls.some(([u,v,W,D])=>abs(x-1.37*s-u)<W*.5+.71&&abs(z-1.37*c-v)<D*.5+.71))continue
   fixtures.push([x,z,type,b+.33,a])
   lineWall(x-b*c,z+b*s,x+b*c,z-b*s,type==='rail'?.067:type==='bed'?.84:.74,type==='cycle'?1.1:.88)
   job(x,z,m=>streetKit(m,type,0,.013,0,seed),true,a)
 }
 ctx.parking=parking
 return {additions,clues,fixtures}
}

// Pavement-scale models. +Z points towards the viewer. Keep these local so
// shops, tram stops and curbside groups can share the same furniture.
function streetKit(m,type,x,y,z,seed=0){
 const r=rng(seed*491+391),iron=0x30363c,zinc=0x93999b,ice=0xdde1e0,oak=0xab7541
 const box=(u,h,v,...args)=>m.box(x+u,y+h,z+v,...args)
 const beam=(a,b,w,c)=>m.beam([x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],w,c)
 const disc=(u,h,v,R,H,c)=>m.cone(x+u,y+h,z+v,R,R,H,c,10)
 const shade=(u,v,w,d)=>m.shadow(x+u,y+.043,z+v,w,d)
 function shrub(u,h,v,size){
   for(let j=0;j<13;j++){
     let a=j*2.4,reach=Math.sqrt(j/13)*size*.63
     let X=x+u+cos(a)*reach,Z=z+v+sin(a)*reach,Y=y+h+size*(.84-j*.028+r()*.24)
     let dx=cos(a+1.3)*size*.45,dz=sin(a+1.3)*size*.45
     m.quad([x+u-dx*.4,y+h,z+v-dz*.4],[x+u+dx*.4,y+h,z+v+dz*.4],[X+dx,Y,Z+dz],[X-dx,Y,Z-dz],tint(0x7bb856,.73+r()*.57),287,.5,1)
     for(let q=0;q<7;q++){
       let t=a+q*.917,w=size*(.1+r()*.17),U=X+dx*(r()-.5),V=Z+dz*(r()-.5),H=Y-size*r()*.49
       const leaf=[U+w*cos(t),H+.067,V+w*sin(t)]
       const k=tint(0x5d733c,.62+.71*r())
       m.tri([U,H,V],leaf,[U+.04,H-.062,V+.036],k)
       if(r()<.22)m.tri([U-.061,H+.022,V],leaf,[U+.02,H+.022,V+.051],ice,3)
     }
   }
 }
 function sack(u,v,size){
   const f=r(),loft=[[.01,.31],[.09,.45],[.42,.51],[.72,.39],[.91,.158],[.975,.047],[1.09,.14]]
   const bands=loft.map(([h,w],i)=>Array.from({length:11},(_,j)=>{
     let a=j*2*PI/11+sin(f+i*.31)*.44,b=w*(.83+r()*.26)
     return [[x+u+size*(cos(a)*b+h*h*.15),y+size*(h+r()*.045),z+v+size*sin(a)*b*.87],[cos(a)*.87,(h-.44)*1.47,sin(a)*.87]]
   }))
   for(let i=1;i<bands.length;i++)for(let j=0;j<11;j++){
     let l=(j+1)%11,k=tint(0x262735,.6+.58*r())
     for(let [b,a] of [[i-1,j],[i-1,l],[i,l],[i-1,j],[i,l],[i,j]])m.smooth(...bands[b][a],k,306)
   }
   disc(u+.14*size,.956*size,v,.048,.023,0xb8a781)
   shade(u,v,size*1.72,size*1.56)
 }
 if(type==='bookstall'){
   const red=0x663023,cover=[0x364b63,0x356556,0xc45c3c,0x9e3741,0xe5bc6b,0x803445]
   shade(0,0,2.1,1.3)
   for(let side of [-1,1]){
     box(side*.615,.38,0,.043,.47,.576,red,8)
     box(0,.388,side*.27,1.228,.34,.038,oak,8)
     for(let q of [-1,1]){
       const X=side*.51,Z=q*.209
       box(X,.162,Z,.025,.166,.081,iron)
       const hub=(i,d)=>[x+X+d*cos(i*PI/6),y+.078+d*sin(i*PI/6),z+Z+.02]
       for(let j=0;j<12;j++)m.tri(hub(j,.078),hub(j+1,.078),hub(0,0),iron)
       box(X,.077,Z+.025,.045,.045,.014,zinc)
     }
   }
   for(let j=-5;j<=5;j++)box(j*.105,.398,.294,.099,.311,.015,tint(oak,.7+.4*r()),8)
   for(let j=-1;j<=1;j++){
     let h=.545-j*.115,v=j*.167
     box(0,h,v,1.207,.036,.172,red,8)
     for(let i=0;i<16;i++){
       let u=(i-7.5)*.074,H=.236+.109*r()
       box(u,h+H/2,v,.071,H,.149,cover[floor(6*r())])
       box(u,h+H-.047,v+.076,.046,.048,.004,0xffebb2)
       box(u,h+.063,v+.076,.062,.009,.004,0xd2975c)
       box(u,h+H+.002,v,.059,.004,.132,0xe6d7bf)
     }
   }
   for(let i=-1;i<=1;i++){
     box(i*.351,.76,-.218,.222,.313,.033,cover[i+2])
     m.decal(x+i*.351,y+.76,z-.199,.215,.312,i===0?2:i<0?4:5)
   }
 }else if(type==='delivery'){
   shade(0,0,2.38,1.43)
   for(let j=-2;j<=2;j++)box(0,.132,j*.152,1.23,.046,.128,oak,8)
   for(let j of [-1,0,1])box(j*.515,.056,0,.148,.114,.762,0x765034,8)
   for(let j=0;j<3;j++){
     let X=j===0?-.3:j===1?.29:.15,Y=j===2?.591:.151,w=j===2?.43:.565,h=j===2?.304:.44,d=.53+j*.042
     box(X,Y+h/2,0,w,h,d,j===1?0xae783f:0xc09261,6)
     box(X,Y+h/2,0,.093,h+.005,d+.01,0x916b47)
     box(X-.118,Y+.16,d/2+.009,.135,.089,.009,0xe4ddca)
     const face=(u,v,W,H,c)=>m.quad(...[[u,v],[u+W,v],[u+W,v+H],[u,v+H]].map(([a,b])=>[x+X+a,y+Y+b,z+d/2+.015]),c)
     for(let i=0;i<7;i++)face(-.163+i*.014,.138,i%3?.006:.011,.051,iron)
     face(-.007,.03,.008,h-.03,0x704830)
     for(let u of [.119,.174]){
       face(u,.104,.013,.081,0x70311e)
       face(u-.013,.173,.039,.012,0x70311e)
     }
     m.flat(x+X,y+Y+h+.004,z,.006,d,0x725031)
     m.flat(x+X,y+Y+h+.005,z-.124,w,.049,0xb28b59)
   }
   sack(-.89,.072,.51)
 }else if(type==='refuse'){
   const k=seed%2?0x305456:0x375142
   shade(-.58,0,1.61,1.27)
   box(-.61,.527,0,.61,.855,.57,k,10)
   box(-.61,.963,0,.689,.077,.64,iron)
   box(-.61,1.014,-.02,.617,.031,.525,ice,3)
   box(-.61,.673,.291,.308,.181,.009,0xb8bca7,21)
   for(let s of [-1,1]){
     box(-.61+s*.244,.093,-.159,.093,.194,.197,iron)
     box(-.61+s*.22,.542,.294,.037,.81,.032,k)
   }
   sack(.102,.034,.72);sack(.643,.121,.491);sack(.427,-.24,.551)
 }else if(type==='planter'){
   shade(0,0,1.36,1.2)
   m.cone(x,y,z,.253,.351,.412,seed%2?0x714734:0x485858,10,21)
   disc(0,.394,0,.369,.072,seed%2?0xab603e:0x777e77)
   disc(0,.46,0,.32,.01,0x43342d)
   shrub(0,.449,0,.622)
 }else if(type==='rail'||type==='bed'){
   const w=2.28
   if(type==='bed'){
     box(0,.069,0,w,.116,.88,0x57483a,21)
     for(let i=-1;i<=1;i++)shrub(i*.72,.104,0,.551+r()*.28)
     shade(0,0,w*1.6,1.6)
   }
   for(let s of type==='rail'?[1]:[-1,1]){
     const v=type==='rail'?0:s*.442
     for(let j=-1;j<=1;j++){
       box(j*w/2,.275,v,.059,.61,.059,iron)
       box(j*w/2,.594,v,.084,.038,.084,zinc)
       m.cone(x+j*w/2,y+.61,z+v,.052,.005,.073,iron,6)
     }
     for(let h of [.117,.486])box(0,h,v,w,.032,.031,iron)
     for(let i=0;i<8;i++){
       let u=w*((i+.5)/8-.5)
       box(u,.314,v,.018,.382,.018,iron)
       for(let sign of [-1,1])beam([u,.311,v],[u+sign*.136,.484,v],.018,iron)
     }
   }
 }else if(type==='cycle'){
   shade(0,0,2.95,1.12)
   for(let X of [-.54,.54]){
     for(let s of [-1,1])disc(X+s*.212,0,0,.026,.64,iron)
     for(let j=0;j<8;j++){
       const at=i=>[X+.212*cos(i*PI/8),.64+.212*sin(i*PI/8),0]
       beam(at(j),at(j+1),.049,iron)
     }
   }
   for(let X of [-.55,.55]){
     const at=i=>[X+.334*cos(i*PI/12),.374+.334*sin(i*PI/12),.19]
     for(let i=0;i<24;i++){
       beam(at(i),at(i+1),.044,0x212329)
       if(i%2===0)beam([X,.374,.19],at(i),.009,zinc)
     }
   }
   const frame=[[-.55,.374],[-.171,.811],[-.045,.348],[.311,.81],[.55,.374]]
   for(let [i,j] of [[0,1],[1,2],[0,2],[1,3],[2,3],[3,4]])
     beam([...frame[i],.19],[...frame[j],.19],.034,seed%2?0xc2874a:0x8c3424)
   beam([-.171,.811,.19],[-.224,.971,.19],.035,zinc);box(-.224,.977,.19,.243,.059,.143,iron)
   beam([.311,.81,.19],[.26,1.04,.19],.031,zinc);box(.26,1.04,.19,.035,.038,.53,iron)
   for(let d of [-.23,.23])box(.26,1.04,.19+d,.043,.045,.122,0x211d19)
 }else if(type==='atm'){
   shade(0,0,1.87,1.83)
   const teal=0x147365
   m.cushion(x,y+.963,z,.97,1.93,.638,teal,.052,306)
   box(0,.481,.297,.859,.928,.142,0x3e4547,10)
   box(0,.957,.386,.847,.105,.28,zinc)
   box(0,.686,.387,.463,.081,.069,iron)
   box(0,.723,.43,.371,.008,.01,0x8aeeb3,-1)
   box(0,1.322,.326,.807,.604,.033,0x20242a)
   m.decal(x,y+1.341,z+.352,.565,.381,1)
   m.decal(x,y+1.751,z+.35,.674,.229,0)
   box(0,1.959,.12,1.083,.095,.923,iron)
   box(0,2.019,.12,1.079,.035,.904,ice,3)
   box(0,1.895,.462,.715,.029,.054,0xc0fff2,-1)
   for(let s of [-1,1])for(let i=0;i<4;i++)box(s*.34,1.196+i*.091,.363,.069,.042,.027,zinc)
   for(let i=-1;i<2;i++)for(let j=0;j<4;j++)box(i*.045,1.018,.386+j*.032,.038,.017,.024,iron)
   box(.241,1.076,.373,.163,.053,.085,0x73bc80,-1)
   m.glow(x,y+1.337,z+.43,.69,0x4ab399)
 }
}

// Pigeons feed on open paving and take off in a staggered group, following
// the clear axis of the street. Flight state is local to this play session.
function pigeons(city){
 // The body, head and feet are rigid. Keep their local vertices and
 // transform them with the current pose. Only the wings and neck flex.
 const greys=[0x969da2,0xd3d5d6,0x646e81,0xa9b8cb],slate=0x323441
 function part(build){
   const mesh=new Mesh()
   build(mesh)
   return mesh.v
 }
 const feet=part(m=>{
   m.shadow(0,.01,0,.37,.55)
   for(const s of [-1,1]){
     m.beam([s*.029,.005,0],[s*.029,.092,.01],.011,0x9e463d)
     m.beam([s*.029,.006,-.013],[s*.029,.006,.035],.009,0xc55844)
   }
 })
 const face=part(m=>{
   m.cone(0,-.04,0,.032,.048,.045,0x36434f,7)
   m.cone(0,.005,0,.048,.022,.035,0x46525c,7)
   m.beam([0,0,.027],[0,-.015,.082],.018,0x292831)
 })
 const bodies=greys.map(grey=>part(m=>{
   m.cone(0,.06,0,.043,.081,.057,grey,8)
   m.cone(0,.117,0,.081,.038,.057,grey,8)
   m.quad([-.039,.141,0],[.039,.141,0],[.047,.098,-.237],[-.047,.098,-.237],slate)
 }))
 function place(m,part,y=0,z=0){
   const p=[0,0,0]
   for(let i=0;i<part.length;i+=9){
     p[0]=part[i];p[1]=part[i+1]+y;p[2]=part[i+2]+z
     const c=(part[i+3]*255<<16)|(part[i+4]*255<<8)|part[i+5]*255
     let t=part[i+8],u=part[i+6]
     if(Math.round(t)===309){
       const w=(t-309)/.4
       t=309+.4*(m.c*w-m.s*u);u=m.c*u+m.s*w
     }
     m.point(p,c,t,u,part[i+7])
   }
 }
 const groups=[
   [-211.1,-347.1,-2.36],[-284,-417,-2.31],[-200,134.8,1.46],
   [-181.4,-268,.19],[-21.4,8,-1.57],[43.5,20.7,.58],
   [-158.7,-160,1.37],[124,-188,1.55]
 ].map(([x,z,a],i)=>({x,z,a,i,launch:null}))
 return (m,P,time,visible)=>{
   for(const g of groups){
     const {x,z,a,i}=g,d=hypot(P.x-x,P.z-z)
     if(d>56){g.launch=null;continue}
     if(d<3.86&&g.launch===null)g.launch=time
     if(g.launch!==null&&time-g.launch>10)continue
     const r=rng(731+i)
     for(let j=0;j<4+i%4;j++){
       const u=(r()-.5)*1.57,v=(j-2.5)*.51+r()*.29,phase=6.28*r()
       const t=g.launch===null?0:max(0,time-g.launch-j*.042)
       const spread=clamp(t*5),beat=sin(t*(29+phase)+phase)
       const turn=a+.056*(j-2)
       const X=x+cos(a)*u+sin(a)*v,Z=z-sin(a)*u+cos(a)*v
       let rise=t*(1.9+r()*.6)+.14*spread,travel=t*(4.25+.28*j)
       const px=X+sin(turn)*travel,pz=Z+cos(turn)*travel,py=city.grade(X,Z)+.052+rise
       if(visible&&!visible(px,py,pz))continue
       const down=(1-spread)*(.5+.5*sin(time*4+phase))**6
       const grey=greys[j%4]
       m.at(px,pz,mix(a+phase,turn,spread),py)
       if(!t)place(m,feet)
       const neck=.083+.08*down+.049*spread,head=.218-.18*down-.029*spread
       m.beam([0,.126,.05],[0,head,neck],.067,0x305254)
       place(m,face,head,neck)
       place(m,bodies[j%4])
       for(const s of [-1,1]){
         m.box(.042*s,head+.004,neck+.01,.009,.009,.009,0xf5b054)
         const w=spread*.31,h=spread*beat*.247
         const root=[s*.056,.158,.066],tip=[s*(.074+w),.116+h,-.142],elbow=[s*(.086+w*.54),.158+h*.63,.034]
         const tail=[s*.056,.09,-.182],mid=[s*(.084+w*.61),.106+h*.61,-.139]
         m.quad(root,elbow,mid,tail,grey)
         m.tri(elbow,mid,tip,slate)
         m.beam(mid,[s*(.08+w*.32),.153+h*.34,-.03],.015,slate)
       }
     }
   }
 }
}
