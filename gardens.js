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
     // On regraded plots seat each crown on its own patch of soil.
     const X=x+u*cos(a)+d*sin(a),Z=z-u*sin(a)+d*cos(a)
     m.y=relief.grade(X,Z)===relief.lotGrade(X,Z)?0:relief.grade(X,Z)-relief.grade(x,z)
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
    m.y=0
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
     const [shape,k]=parkedImport(seed,false)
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
     const g=relief.lotGrade(x,z)
     for(const j of [-1,1])for(const k of [-1,1]){
      const u=x+j*pad*.87,v=z+k*pad*.87
      if(abs(relief.lotGrade(u,v)-g)>.095||inside(u,v)||water(u,v))return false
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
     const n=parking.length,[id,k]=parkedImport(seed,t<3)
     const [x,z]=at(0,1.33)
     fixtures.push([x,z,'car',2.57,a,id]);parking.push([X,Z,a,w,seg])
     const [width,length,,,,height]=coachwork[id]
     const end=length-width+.048
     lineWall(...at(-end,1.33),...at(end,1.33),width*2+.083,height)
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
   job(x,z,m=>{
     const start=m.v.length
     streetKit(m,type,0,.013,0,seed)
     seatFurniture(m,start,relief.grade(x,z))
   },true,a)
 }
 // The old roundabout straddled the east goal on way 1307913680.
 // Refit it after the seeded passes to keep the other yards unchanged.
 const move=additions.find(([x,z,k])=>k==='play'&&ctx.landscaped(x,z)&&hypot(x+157.27,z-257.76)<.1)
 if(move)furnish(-152,259,move[4],'play',move[3])
 ctx.parking=parking
 return {additions,clues,fixtures}
}

// Only for freestanding furniture on bare pavement. Keep the caps level
// and take up the local slope at the feet. Wheels follow the same incline
// as their frames. Do not drape the pots standing on plaza steps.
function seatFurniture(m,start,base){
 const v=m.v
 for(let j=start;j<v.length;j+=9){
   const y=v[j+1],offset=relief.grade(v[j],v[j+2])-base
   const weight=v[j+8]===-3?1:clamp((.55-y)/.38)
   v[j+1]+=offset*weight
 }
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
   m.boxwood(x+u,y+h-size*.084,z+v,size*.612,size,Math.floor(r()*1e7),8,19)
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
   m.vessel(x,y,z,.369,.466,seed%2?0xc88054:0x829c98,seed%2?0xab603e:0x777e77,0x43342d)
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

// Mapped equipment replaces seeded filler only within its footprint.
// Locals are metres along the short (X) and long (Z) edges of each court.
gardens.survey=function(){
 const radii={seat:1.13,basket:.37,rack:1.15,bins:2.1,bars:1.72,slide:2.15,play:2.12}
 const sites=district.courts.filter(([,k])=>k!=='most')
 const reserved=(x,z)=>sites.some(([,k,X,Z,a,w,l])=>{
   const dx=x-X,dz=z-Z
   if(!w)return abs(dx)<3&&hypot(dx,dz)<radii[k]+.48
   if(abs(dx)+abs(dz)>l+w+4)return false
   return abs(dx*cos(a)-dz*sin(a))<w/2+.92&&abs(dz*cos(a)+dx*sin(a))<l/2+.92
 })
 function install(ctx,nearby,safe,commit){
  const {job,projected,lineWall,light,tree,bench,corners}=ctx
  const road=roadIndex(ctx.roads.concat(ctx.paths,ctx.tracks))
  const steel=0x30414a,snow=0xdde1e0,teal=0x32736c,rust=0xaa5038,oak=0xab7541,cream=0xe0d5bf
  function nearest(x,z){
   let gap=Infinity,angle=0
   for(const [u,v,U,V,,,w] of road(x,z)){
    const a=U-u,b=V-v,f=clamp(((x-u)*a+(z-v)*b)/(a*a+b*b||1))
    const dx=u+a*f-x,dz=v+b*f-z,d=hypot(dx,dz)-w/2
    if(d<gap){gap=d;angle=Math.atan2(dx,dz)}
   }
   return [gap,angle]
  }
  const free=(x,z,r)=>!nearby(x,z).some(([u,v,w,d,h,b=0])=>b<2&&abs(x-u)<w*.5+r&&abs(z-v)<d*.5+r)
  function frame(x,z,a){
   const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
   const bar=(u,v,U,V,d,h)=>lineWall(...at(u,v),...at(U,V),d,h)
   const draw=(fn,detail=false)=>job(x,z,fn,detail,a)
   const paint=fn=>projected(x,z,fn,false,a)
   return {at,bar,draw,paint}
  }
  function fence(x,z,a,L,style){
   const mesh=style==='mesh',h=mesh?2.36:style==='low'?.73:1.53
   const c=mesh?teal:steel,N=Math.ceil(L/2.36)
   const {bar,paint}=frame(x,z,a)
   bar(-L/2,0,L/2,0,.097,h)
   paint(m=>{
    for(let i=0;i<=N;i++){
     const u=L*(i/N-.5)
     m.box(u,h/2,0,.086,h,.086,c)
     m.box(u,.098,0,.157,.211,.157,0x777368,21)
     m.box(u,h+.015,0,.123,.046,.128,snow,3)
    }
    for(const y of [.18,h-.159])m.box(0,y,0,L,.051,.041,c)
    if(mesh){
     for(const s of [-1,1])for(let t=-h;t<L;t+=.244){
      const p=max(t,0),q=min(t+h,L),at=(u,y)=>[u-L*.5,s>0?u-t+y:h-u+t+y,0]
      if(p<q)m.quad(at(p,0),at(q,0),at(q,.016),at(p,.016),0x466459)
     }
    }else{
     const n=Math.ceil(L/.179)
     for(let j=1;j<n;j++){
      const u=L*(j/n-.5)
      m.quad([u-.018,.105,0],[u+.018,.105,0],[u+.018,h-.073,0],[u-.018,h-.073,0],c)
      m.quad([u,.105,-.017],[u,.105,.017],[u,h-.073,.017],[u,h-.073,-.017],c)
     }
    }
   })
  }
  // The unmarked pitches share a small-sided football layout. Netting
  // is recessed so the front of either goal stays completely open.
  function field(x,z,a,W,L,tennis,half){
   const {at,bar,paint}=frame(x,z,a),w=W/2-.46,d=L/2-(tennis?.44:1.2)
   paint(m=>{
    m.flat(0,.033,0,W,L,tennis?0xa66652:0x688577,1,1.32)
    const mark=(x,z,w,d)=>m.flat(x,.046,z,w,d,cream)
    mark(0,0,2*w,.059)
    if(!tennis)for(let i=0;i<32;i++){
     const P=(j,r)=>[r*cos(j*PI/16),.046,r*sin(j*PI/16)]
     m.quad(P(i,1.46),P(i,1.52),P(i+1,1.52),P(i+1,1.46),cream)
    }
    for(const s of [-1,1]){
     mark(s*w,0,.06,2*d);mark(0,s*d,2*w,.06)
     if(tennis){mark(s*(w-.38),0,.05,2*d);mark(0,s*d*.56,2*w-.76,.056);mark(0,0,.05,d*1.12)}
     else{
      const k=min(2.4,w-.54)
      mark(0,s*(d-2),2*k,.058)
      for(const q of [-1,1])mark(k*q,s*(d-1),.061,2)
     }
     m.flat(s*(W*.5-.133),.044,0,.244,L,snow,3)
    }
   })
   if(tennis){
    bar(-w,0,w,0,.08,.91)
    paint(m=>{
     for(const s of [-1,1])m.box(w*s,.482,0,.09,.96,.092,teal)
     for(let i=1;i<=8;i++)m.box(0,.109*i,0,2*w,i===8?.049:.012,.015,i===8?cream:steel)
     for(let j=1;j<29;j++)m.box(w*(j/15-1),.467,0,.012,.82,.014,steel)
    })
    return
   }
   for(const s of [-1,1]){
    if(half&&s<0)continue // North end of the school pitch falls behind the boundary.
    const F=frame(...at(0,s*d),s<0?a+PI:a)
    for(const t of [-1,1])F.bar(1.43*t,0,1.43*t,.92,.097,1.99)
    F.bar(-1.43,.92,1.43,.92,.067,1.91)
    F.paint(m=>{
     for(const t of [-1,1]){
      const u=t*1.43
      m.box(u,1,0,.091,2,.096,cream)
      for(let j=0;j<4;j++)m.box(u,.22+.49*j,0,.094,.24,.1,rust)
      m.beam([u,.071,.92],[u,1.964,.37],.044,steel)
      for(const [h,v] of [[.071,.92],[1.964,.37]])m.box(u,h,v*.5,.046,.043,v,steel)
      for(let j=0;j<11;j++)m.box(u,.146+j*.171,.44-.025*j,.021,.015,.88-.05*j,cream)
     }
     m.box(0,1.97,0,2.921,.104,.104,cream)
     m.box(0,2.032,0,2.95,.036,.113,snow,3)
     for(let i=-9;i<=9;i++){
      const u=1.43*i/9
      m.beam([u,.071,.92],[u,1.964,.37],.014,cream)
      m.box(u,1.96,.19,.014,.017,.38,cream)
     }
     for(let j=0;j<=12;j++)m.box(0,.071+j*.157,.92-j*.0458,2.86,.017,.016,cream)
     m.shadow(0,.055,.34,4.24,1.34)
    })
   }
  }
  // Slots between the paired piers of the viaduct. The old stairs and
  // the transverse walks pass through the gaps between the courts.
  function arena(x,z,a){
   const {at}=frame(x,z,a)
   for(const v of [-18.1,7.6,22.58]){
    const [X,Z]=at(0,v),F=frame(X,Z,a)
    F.paint(m=>{
     m.flat(0,.034,0,9.98,12.58,0x487881,1,1.7)
     m.flat(0,.038,-3.93,3.54,3.85,0xb36a43,1,1.7)
     for(const t of [-1,1]){
      m.flat(4.65*t,.048,0,.069,11.76,cream)
      m.flat(0,.048,5.88*t,9.34,.067,cream)
      m.flat(1.76*t,.048,-3.93,.069,3.85,cream)
     }
     m.flat(0,.048,-2,3.57,.066,cream)
     for(const [z,r] of [[-2,1.74],[-5.22,4.57]])for(let i=0;i<24;i++){
      const p=(j,d)=>[d*cos(j*PI/24),.049,z+d*sin(j*PI/24)]
      m.quad(p(i,r),p(i,r+.062),p(i+1,r+.062),p(i+1,r),cream)
     }
    })
    F.bar(-.21,-6.12,.21,-6.12,.39,3.44)
    F.draw(m=>{
     m.box(0,1.592,-6.12,.168,3.17,.169,steel)
     m.box(0,.96,-6.12,.522,1.92,.39,0x29435c,6)
     m.beam([0,2.07,-6.1],[0,3.11,-4.96],.106,steel)
     m.box(0,3.147,-5.56,.146,.119,1.28,steel)
     m.box(0,3.167,-4.91,1.783,1.129,.098,cream,6)
     for(const s of [-1,1]){
      m.box(.302*s,3.082,-4.852,.049,.46,.023,rust)
      m.box(0,3.082+s*.21,-4.852,.63,.047,.021,rust)
     }
     const ring=(j,t=0)=>[(.231-.071*t)*cos(j*PI/7),2.886-t*.329,-4.561+(.231-.071*t)*sin(j*PI/7)]
     m.box(0,2.886,-4.787,.131,.056,.166,rust)
     for(let j=0;j<14;j++){
      m.beam(ring(j),ring(j+1),.029,rust)
      for(const s of [-1,1])m.beam(ring(j),ring(j+s*2,1),.009,cream)
     }
     for(const s of [-1,1])m.box(.739*s,6.248,0,.039,.873,.035,steel)
     m.box(0,5.845,0,1.82,.149,.38,steel)
     m.flat(0,5.762,0,1.746,.34,0xdafbff,-1)
     m.glow(0,5.681,0,1.69,0xbde8f7)
    })
    light(X,5.42,Z,8.6,0xc3ebff)
    for(const s of [-1,1])fence(...at(s*5.25,v>20?v+1.23:v-2.2),a+PI/2,v>20?3.48:5.37,'mesh')
   }
  }
  function ladder(F,slide=false){
   const z=slide?-.72:0
   F.bar(-1.09,z,1.09,z,.14,2.24)
   if(slide)F.bar(.58,-1.23,.58,1.49,.7,1.26)
   else F.bar(.63,-.69,.63,.69,.97,1.17)
   F.paint(m=>{
    for(const x of [-1.09,-.015,1.09]){
     m.box(x,1.106,z,.085,2.218,.085,teal)
     m.box(x,2.231,z,.108,.042,.105,snow,3)
     m.box(x,.123,z,.168,.218,.172,steel)
    }
    for(let i=1;i<=9;i++)m.box(-.55,i*.23,z,1.097,.043,.041,i%3?oak:rust)
    m.box(.54,2.097,z,1.12,.076,.077,steel)
    for(const s of [-1,1]){
     const x=.56+s*.397
     if(slide){
      m.box(x,.731,-1.24,.07,1.481,.068,rust)
      m.box(x,1.366,-.94,.085,.607,.681,oak,8)
      m.beam([x,1.319,-.609],[x,.339,1.229],.113,rust)
      m.beam([x,.339,1.229],[x,.298,1.673],.098,rust)
      m.beam([x,.04,-1.699],[x,1.109,-1.184],.083,teal)
      m.box(x,.144,1.25,.072,.296,.073,steel)
     }else{
      for(const v of [-.511,.511])m.box(x,.598,v,.064,1.218,.07,teal)
      m.box(x,1.18,0,.074,.071,1.44,oak)
     }
    }
    if(slide){
     for(let i=1;i<=5;i++)m.box(.56,i*.217,-1.702+i*.103,.79,.047,.124,oak,8)
     m.box(.56,1.081,-.861,.793,.065,.72,teal)
     m.quad([.155,1.112,-.543],[.961,1.112,-.543],[.961,.194,1.221],[.155,.194,1.221],0xabb7bb,10)
     m.flat(.56,.198,1.443,.784,.461,snow,3)
    }
    m.shadow(0,.067,0,3.98,slide?3.7:1.88)
   })
  }
  function cradle(F,wood){
   const body=wood?0x936643:teal
   F.bar(-1.16,-.51,-1.16,.51,.127,2.49)
   F.bar(1.16,-.51,1.16,.51,.127,2.49)
   F.bar(-.52,0,.52,0,.39,.61)
   F.paint(m=>{
    for(const s of [-1,1]){
     for(const q of [-1,1])m.beam([s*1.16,0,q*.517],[s*1.16,2.52,0],.124,body)
     m.box(s*1.16,.867,0,.097,.083,.695,body)
     m.box(.583*s,2.406,0,.13,.177,.169,steel)
     for(const q of [-1,1])m.beam([s*.584,2.41,0],[s*.518,.506,q*.161],.021,steel)
    }
    m.box(0,2.493,0,2.658,.129,.15,body)
    m.box(0,2.584,0,2.533,.055,.148,snow,3)
    m.box(0,.474,0,1.08,.089,.42,wood?oak:rust,8)
    m.flat(0,.524,.029,1.01,.336,snow,3)
    m.shadow(0,.066,0,2.53,1.42)
   })
  }
  function sandbox(F){
   for(const s of [-1,1])F.bar(-1.15,.356*s,1.15,.356*s,.797,.34)
   F.paint(m=>{
    m.box(0,.134,0,2.96,.237,1.52,0xc0ad8e,1)
    for(const s of [-1,1]){
     m.box(0,.154,s*.805,3.09,.314,.11,teal,8)
     m.box(s*1.51,.154,0,.11,.314,1.61,rust,8)
     m.box(0,.351,s*.824,3.25,.081,.234,oak,8)
     m.flat(0,.396,s*.85,3.22,.169,snow,3)
    }
    for(let i=0;i<15;i++){
     const x=1.09*cos(i*2.39),z=.53*sin(i*1.21)
     m.cone(x,.226,z,.34,.115,.049+.083*cos(i*.77)**2,0xd9d3c4,6,3)
    }
    m.cone(.318,.252,.263,.102,.136,.213,rust,9,10)
    m.cone(.318,.466,.263,.121,.121,.01,0x552a1a,9)
    m.shadow(0,.055,0,4.52,2.7)
   })
  }
  // An open timber frame around the mapped ring. Several empty bays
  // connect the centre of the swing to the surrounding park.
  function carousel(x,z,r){
   const pt=i=>[x+sin(i*PI/6)*r,z+cos(i*PI/6)*r]
   for(let j=0;j<12;j++){
    const [u,v]=pt(j),a=(j+.5)*PI/6,L=2*r*sin(PI/12)
    const F=frame(...pt(j+.5).map((w,k)=>mix(k?z:x,w,cos(PI/12))),a)
    ctx.wall(u,v,.161,.161,2.71)
    const occupied=j%3!==0
    if(occupied)F.bar(-.42,0,.42,0,.39,.69)
    F.paint(m=>{
     m.box(-L/2,1.342,0,.153,2.693,.153,oak,8)
     m.box(-L/2,.154,0,.19,.3,.19,steel)
     m.box(0,2.648,0,L+.084,.185,.172,oak,8)
     m.flat(0,2.75,0,L,.168,snow,3)
     for(const s of [-1,1])m.beam([s*L/2,2.08,0],[s*(L/2-.49),2.643,0],.088,oak)
     if(!occupied)return
     for(const s of [-1,1])m.beam([s*.517,2.63,0],[s*.44,.495,0],.021,steel)
     m.box(0,.497,0,.977,.083,.406,oak,8)
     m.flat(0,.541,.04,.964,.316,snow,3)
     m.shadow(0,.058,0,1.824,.99)
    })
   }
  }
  function courtLight(x,z,a,tall){
   const H=tall?5.84:3.58,c=tall?0xcde3f7:0xffcf84
   ctx.wall(x,z,.21,.21,H)
   job(x,z,m=>{
    m.cone(0,-.041,0,.138,.101,.48,steel,8,10)
    m.cone(0,.381,0,.086,.061,H-.39,steel,8,10)
    m.box(0,H,.31,.069,.077,.747,steel)
    m.beam([0,H-.54,0],[0,H,.53],.047,steel)
    if(tall){
     m.box(0,H,.64,1.169,.065,.076,steel)
     for(const s of [-1,1]){
      m.box(s*.35,H-.09,.64,.553,.168,.417,steel,10)
      m.box(s*.35,H-.18,.64,.485,.042,.353,c,-1)
      m.box(s*.35,H+.016,.64,.546,.033,.42,snow,3)
     }
    }else{
     m.cone(0,H-.42,.63,.159,.217,.351,c,9,-1)
     m.cone(0,H-.106,.63,.311,.071,.142,teal,9,10)
     m.cone(0,H-.072,.63,.282,.069,.126,snow,9,3)
     m.cone(0,H-.451,.63,.133,.188,.052,steel,9)
    }
    m.glow(0,H-.292,.63,1.37,c)
   },false,a)
   light(x+.63*sin(a),H-.43,z+.63*cos(a),tall?9:6.8,c)
  }
  // Timber table with two fixed benches and a patch of snow brushed
  // away from the chequerboard. Keep the end of each plank supported.
  function table(F){
   for(const v of [-.69,0,.69])F.bar(-.94,v,.94,v,v?.358:.682,v?.46:.788)
   F.paint(m=>{
    for(const s of [-1,1]){
     const u=s*.755
     m.box(u,.335,0,.094,.1,1.654,steel)
     for(const t of [-1,1]){
      m.beam([u,0,t*.53],[u,.717,t*.192],.096,teal)
      m.box(u,.67,t*.284,.105,.093,.173,teal)
      m.box(0,.443,t*.698+s*.088,2.179,.093,.166,oak,8)
      m.flat(s*.862,.495,t*.699,.418,.319,snow,3)
     }
    }
    for(let i=-2;i<=2;i++)m.box(0,.746,i*.151,2.2,.085,.146,oak,8)
    for(const s of [-1,1])m.flat(s*.767,.794,0,.646,.719,snow,3)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++)
     m.flat((i-3.5)*.069,.795,(j-3.5)*.069,.069,.069,(i+j)%2?steel:cream)
    m.shadow(0,.05,0,3.54,2.6)
   })
  }
  function bins(F,separate){
   const n=separate?4:3,d=separate?.86:1.05,w=n*d+.27
   F.bar(-(w-1)/2,0,(w-1)/2,0,1.09,1.23)
   F.bar(-w/2,-.54,w/2,-.54,.112,1.54)
   F.paint(m=>{
    m.flat(0,.037,0,w+.39,1.87,0x9b9792,21)
    m.box(0,.781,-.543,w,1.53,.088,0x456259,10)
    m.box(0,1.566,-.543,w+.13,.069,.156,snow,3)
    for(let j=0;j<=n*5;j++)m.box(w*(j/(n*5)-.5),.78,-.544,.047,1.52,.118,teal)
    for(let i=0;i<n;i++){
     const u=(i-(n-1)/2)*d,c=separate?[0xb2943a,0x2a7660,0x325d81,0x55595a][i]:[teal,steel,teal][i]
     for(const s of [-1,1]){
      for(const t of [-1,1])m.box(u+s*d*.31,.14,t*.249,.124,.181,.158,steel)
      m.box(u+s*d*.316,.642,.403,.043,.837,.053,c)
     }
     m.box(u,.619,0,d*.831,.846,.766,c,10)
     m.box(u,.759,.395,.306,.197,.025,cream,21)
     m.box(u,1.107,0,d*.932,.143,.866,steel)
     m.box(u,1.181,0,d*.911,.065,.852,c)
     m.flat(u,1.218,-.09,d*.897,.597,snow,3)
     m.shadow(u,.056,.031,1.74,1.62)
    }
   })
  }
  for(const [id,k,x,z,heading,W,L,tiles] of sites){
   const [gap,angle]=nearest(x,z)
   const a=heading??angle,F=frame(x,z,a)
   if(k==='field'||k==='tennis')field(x,z,a,W,L,k==='tennis',id===1163322795)
   if(k==='arena')arena(x,z,a)
   if(k==='field'&&id!==1163322795){
    for(const s of [-1,1]){
     const [u,v]=F.at(s*(W*.5-.19),s*L*.294)
     if(free(u,v,.58))courtLight(u,v,a-s*PI/2,true)
    }
   }
   if(k==='bars')ladder(id===8851164217?frame(x,z,a+PI):F)
   if(k==='slide')ladder(F,true)
   if(k==='swing')carousel(x,z,W/2)
   if(k==='bins')bins(id===11243532242?frame(x,z,-1.31):F,id===11243532242)
   if(k==='play'){
    const under=id===1088943359
    if(id===1275336296)table(frame(...F.at(3.21,0),a+PI/2))
    if(!under&&W&&id!==1312010056){
     const [u,v]=F.at(-W*.44,L*.31)
     if(free(u,v,.62)&&nearest(u,v)[0]>.46)courtLight(u,v,a+PI/2,false)
    }
    if(tiles)projected(x,z,m=>{
     m.at()
     for(let i=0;i<tiles.length;i+=2)m.point([tiles[i],.034,tiles[i+1]],under?0x50767b:0xab926c,1,tiles[i]/1.48,tiles[i+1]/1.48)
    })
    if(under){
     // The stair axes through this short bay must remain usable below.
     cradle(frame(...F.at(0,1.73),a),true)
     ladder(frame(...F.at(0,-.89),a))
    }else if(id===1312010056)cradle(frame(...F.at(-2.31,-.34),a),false)
    else if(L>12){
     ladder(frame(...F.at(0,-L*.261),a),true)
     cradle(frame(...F.at(0,L*.267),a),true)
     sandbox(frame(x,z,a+PI/2))
    }else if(id===1085817456||id===12131460220)sandbox(F)
    else if(id===1567260994||id===12131460219)cradle(F,false)
    else ladder(F,true)
   }
   if(k==='seat'){
    const alley=id>=9211131381&&id<=9211131388
    if(free(x,z,.59)&&!safe(x,z))bench(x,z,alley?-.162+(id>=9211131385?PI:0):id>=6945583736&&id<=6945583739?.188+(x<91?1:-1)*PI/2:a)
   }
   if(k==='basket'&&free(x,z,.27)){
    ctx.wall(x,z,.41,.41,.75)
    F.draw(m=>{
     m.cone(0,0,0,.206,.245,.691,teal,10,10)
     m.cone(0,.663,0,.251,.254,.067,steel,10)
     m.cone(0,.731,0,.207,.207,.007,0x181921,10)
     m.tri([-.128,.744,.076],[.09,.712,-.132],[.061,.841,.11],cream)
     m.shadow(0,.041,0,1.21,1)
    })
   }
   if(k==='rack'&&free(x,z,.68)&&(id===6989874486||gap>.43&&!safe(x,z))){
    F.bar(-.925,0,.925,0,.423,1.08)
    F.draw(m=>streetKit(m,'cycle',0,0,0,id))
   }
   commit()
  }
  for(const [id,style,p] of district.fences)corners(p,(x,z,u,v,L,a)=>{
   // Limit continuous runs and leave openings for informal shortcuts.
   const n=Math.ceil(L/13),len=L/n-(n>1?2.19:0)
   if(len<1.53)return
   for(let j=0;j<n;j++){
    const X=mix(x,u,(j+.5)/n),Z=mix(z,v,(j+.5)/n)
    const clear=t=>{
     const x=X+t*cos(a),z=Z-t*sin(a)
     // End surveyed railings short of the pedestrian landing.
     return !safe(x,z)&&free(x,z,.68)&&!reserved(x,z)&&nearest(x,z)[0]>.53&&
       !ctx.walks.some(p=>p.lit&&abs((x-p.x)*sin(p.a)+(z-p.z)*cos(p.a))<1.6&&
          abs((x-p.x)*cos(p.a)-(z-p.z)*sin(p.a))<p.w/2+1.89)
    }
    let start=null
    const count=Math.ceil(len/.59)
    for(let i=0;i<=count;i++){
     const t=(i/count-.5)*len,ok=clear(t)
     if(ok&&start===null)start=t
     if((!ok||i===count)&&start!==null){
      const end=ok?t:t-len/count,s=(start+end)/2
      if(end-start>1.52)fence(X+s*cos(a),Z-s*sin(a),a,end-start,style)
      start=null
     }
    }
   }
   commit()
  })
  for(const [id,p] of district.treeRows)corners(p,(x,z,u,v,L)=>{
   const count=Math.round(L/6.85)
   for(let i=0;i<count;i++){
    const f=(i+.5)/count,X=mix(x,u,f),Z=mix(z,v,f)
    if(!safe(X,Z)&&!reserved(X,Z)&&free(X,Z,1.04))tree(X,Z,1.27+.16*sin(id+i))
   }
   commit()
  })
  // Parking envelopes are cut against mapped streets, house walls and
  // footpaths by survey/entrances.py. Drape every triangle at ground level.
  for(const [id,x,z,patch] of doorstepsOSM.lots)projected(x,z,m=>{
    m.at()
    for(let i=0;i<patch.length;i+=2){
     const u=patch[i],v=patch[i+1]
     m.point([u,.012,v],id%2?0x969595:0xa2a09c,1,u/3.7,v/3.7)
    }
  })
  // The door threshold, landing and drive have independent elevations.
  // Stop each concrete walk at the near edge of the drive.
  for(const [id,x,z,a,d] of doorstepsOSM.aprons){
    const F=frame(x,z,a),w=id%3===0?1.52:1.324
    F.paint(m=>{
     const count=Math.ceil(d/1.53),step=d/count
     for(let q=0;q<count;q++){
       const v=step*(q+.5)
       m.flat(0,.026,v,w,step-.018,q%3?0xa9a6a0:0xb3ada3,21,1.91)
       for(let s of [-1,1])m.box(s*(w+.081)*.5,.027,v,.092,.084,step-.023,0xb7b5af,21)
     }
     m.flat(0,.032,d-.072,w+.147,.139,0x737474,21)
    })
  }
  // Gate nodes give the centreline. Keep both leaves open along the
  // drive or leave the barrier arm raised, maintaining the clear span.
  const gateposts=[]
  for(const [id,x,z,a,w,lift] of doorstepsOSM.gates){
    if(safe(x,z)||reserved(x,z)||ctx.spots.some(p=>hypot(p.x-x,p.z-z)<3.15))continue
    const F=frame(x,z,a),side=max(1.13,w*.5+.189)
    if(gateposts.some(q=>hypot(x-q[0],z-q[1])<3.65))continue
    const clear=(u,v)=>{
      const [X,Z]=F.at(u,v)
      return free(X,Z,.38)&&!reserved(X,Z)&&nearest(X,Z)[0]>.026
    }
    const sign=clear(-side,0)?-1:1
    if(!clear(sign*side,0)||!lift&&(!clear(-side,0)||!clear(-side,1.13)||!clear(side,1.13)))continue
    gateposts.push([x,z])
    const red=0xb43b32,c=id%2?0x345150:0x45484b
    if(lift){
     const u=side*sign
     F.bar(u,0,u,.084,.331,1.17)
     F.draw(m=>{
       const y=relief.grade(...F.at(u,0))-relief.grade(x,z)
       m.box(u,y+.504,0,.341,1.176,.298,red,10)
       m.box(u,y+1.084,0,.362,.151,.323,steel)
       m.flat(u,y+1.168,0,.376,.337,snow,3)
       const N=Math.ceil(side*2/.338)
       for(let j=0;j<N;j++){
        const at=i=>[u-sign*(.097+i*.017),y+.92+i*.322,.192]
        m.beam(at(j),at(j+1),.093,j%2?red:cream)
       }
       m.box(u,y+1.208,0,.137,.118,.145,0xd18d37)
       m.shadow(u,y+.043,.032,1.16,.889)
     })
    }else{
     for(let s of [-1,1]){
       const u=side*s,len=min(1.17,side-.08)
       F.bar(u,0,u,len,.086,1.52)
       F.paint(m=>{
         m.box(u,.853,0,.142,1.816,.141,c)
         m.box(u,1.776,0,.193,.069,.189,snow,3)
         for(let j=1;j<=6;j++)m.box(u,.842,len*j/6,.031,1.276,.033,c)
         for(const h of [.236,1.392])m.box(u,h,len*.5,.057,.073,len,c)
         m.beam([u,.263,0],[u,1.371,len],.047,c)
         m.flat(u,1.43,len*.5,.061,len,snow,3)
       })
     }
    }
    commit()
  }
  ctx.entryGates=gateposts
 }
 return {reserved,install}
}
