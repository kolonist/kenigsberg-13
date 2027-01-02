'use strict'
// Ленинский проспект. OSM 44022248 / 980011164 and tram ways
// 464463459 / 464463461. Local u is east, v follows the bridge south.
const viaduct=(()=>{
 const X=-187.215,Z=-185.685,L=hypot(52.875,304.405),s=-52.875/L,c=304.405/L,a=Math.atan2(s,c)
 const from=(u,v)=>[X+u*c+v*s,Z-u*s+v*c]
 const across=(x,z)=>(x-X)*c-(z-Z)*s,along=(x,z)=>(x-X)*s+(z-Z)*c
 const W=8.25,N=-48,T=152,H=7.74,B=5.12,M=10.02,F=23.42,J=7,R=1.22
 const D=M+R,E=J-R,G=J+R,Q=M-R,A=F-5.5
 const stairs=[],risers=14
 for(let k of [-1,1])for(let j of [-1,1])stairs.push([from(F*k,T+j*J),from(M*k,T+j*J),from(M*k,T),from(6.7*k,T)])
 // Additional run-up along the north approach provides clearance over
 // Московский проспект. Stations include both banks of each river channel.
 const profile=[[N,3.055],[-42,3.24],[-14,4.58],[18,6.12],[53,7.36],[90,7.64],[138,H],[166,H],[197,7.69],[222,7.39],[239,6.78],[252,6.03],[265,5.04],[279,3.49],[303,.516],[L,.055]]
 function level(v){
  for(let i=1;i<profile.length;i++)if(v<=profile[i][0]){
   const [t,y]=profile[i-1],[V,Y]=profile[i]
   return mix(y,Y,clamp((v-t)/(V-t)))
  }
  return profile[profile.length-1][1]
 }
 function contains(x,z,pad=0){
  const u=abs(across(x,z)),v=along(x,z)
  return u<W+pad&&v>=N-pad&&v<=L+pad||pad>0&&u<F+pad&&abs(v-T)<G+pad
 }
 function road(x,z,u,v){
  const t=along(x,z),T=along(u,v)
  return abs(T-t)>abs(across(u,v)-across(x,z))*2.4&&abs(across((x+u)*.5,(z+v)*.5))<4.96&&min(t,T)>=N-.45&&max(t,T)<L+.46
 }
 function lower(u){
  return B*.5*(clamp((F-u)/5.5)+clamp((D+5.5-u)/5.5))
 }
 function upper(t){return mix(H,B,clamp((t-R)/(E-R)))}
 function stairsAt(u,t){
  if(t>G||u>F)return null
  if(u>=D)return t>=E?lower(u):null
  if(u>=Q)return upper(t)
  return t<=R?H:null
 }
 function topAt(x,z){
  const u=abs(across(x,z)),v=along(x,z)
  if(u>6.04&&u<=W&&(v<N||v>L)){
   const end=v<N?N:L,dir=v<N?-1:1
   return abs(end-v)>1.62?null:mix(level(end)+.176,relief.grade(...from(Math.sign(across(x,z))*u,end+1.62*dir))+.021,abs(end-v)/1.62)
  }
  if(v<N||v>L||u>F)return null
  return u<=W?level(v)+(u>6.04?.176:0):stairsAt(u,abs(v-T))
 }
 // Both road ends and all four island stairways. Exclude the walk below.
 function songEntry(x,z,y,deck){
  return deck!==null&&(contains(x,z)||y>=H/2)
 }
 function height(x,z,prevY=0){
  const h=topAt(x,z)
  // Height is continuous on the stair stringer. The visual treads differ
  // by at most half a riser. Never snap up from the open space underneath.
  return h!==null&&abs(h-prevY)<.59?h:null
 }
 // The collision surface is continuous. The top of each stone slab
 // is at the midpoint of the matching segment of the stringer.
 function tread(x,z,y){
  const u=abs(across(x,z)),t=abs(along(x,z)-T)
  if(u<Q||u>F||t>G||height(x,z,y)===null)return null
  const slab=(d,length,base,rise)=>base+rise*(min(risers-1,floor(d*risers/length))+.5)/risers
  if(u>=D){
   if(t<E)return null
   if(u>A)return slab(F-u,5.5,0,B/2)
   if(u<D+5.5)return slab(D+5.5-u,5.5,B/2,B/2)
   return B/2
  }
  return t<=R?H:t>=E?B:slab(E-t,E-R,B,H-B)
 }
 function ceiling(x,z){
  const u=abs(across(x,z)),v=along(x,z)
  if(v<N||v>L||u>F)return Infinity
  if(u<=W)return level(v)-(u<6.87?1.156:.503)
  const h=stairsAt(u,abs(v-T))
  return h===null?Infinity:h-.37
 }
 function boundLens(P,dest){
  const x=dest[0],z=dest[2]
  if(!contains(x,z,5))return
  const u=abs(across(P.x,P.z)),t=abs(along(P.x,P.z)-T)
  // The head may be below the tread behind the player. Decide which
  // surface supports the feet before imposing any ceiling on the lens.
  const landing=u>F&&u<F+5&&t>E-.1&&t<G+.1
  if(landing||height(P.x,P.z,P.y)!==null){
   const h=topAt(x,z)
   if(h!==null)dest[1]=max(dest[1],h+.68)
   return
  }
  const roof=ceiling(x,z)
  if(roof>P.y+1.65)dest[1]=min(dest[1],roof-.16)
 }
 // On a descending run the camera is two metres higher up the same
 // staircase than the player. Lift it before the lens sweep and look
 // down the next flight. Keep a level sightline on the path below.
 function lens(P,dest,focus){
  const u=across(P.x,P.z),v=along(P.x,P.z)-T,x=abs(u),t=abs(v)
  if(x<W-.9||x>F+1||t>G+.35)return
  const h=stairsAt(clamp(x,W,F),min(G,t))
  if(h===null||abs(P.y-h)>.21)return
  const du=u-across(dest[0],dest[2]),dv=v+T-along(dest[0],dest[2])
  const f=2.7/(hypot(du,dv)||1)
  const downU=clamp((abs(u+f*du)-x)/2.07)
  const downV=clamp((abs(v+f*dv)-t)/2.07)
  const low=downU*clamp((x-Q)/2.44)*clamp((F+1-x)/3.18)*clamp((t-E+R)/R)
  const high=downV*clamp((x-W+.9)/2.34)*clamp((D+.82-x)/1.36)*clamp((E+1.04-t)/2.33)
  const w=clamp(low+high),k=w*w*(3-2*w)
  dest[1]=mix(dest[1],max(dest[1],4.21),k)
  focus[1]-=.727*k
  // Keep the lens on the stair side of the illuminated sign when the
  // player turns diagonally off the high landing.
  const side=Math.sign(u),offset=side*across(dest[0],dest[2])-M-.127
  const slide=max(0,offset)*side*high*clamp((J-t)/2.3)
  dest[0]-=c*slide;dest[2]+=s*slide
 }
 // The approaches end on the same crosswires as the deck conductors.
 const portals=Array.from({length:15},(_,i)=>-38.21+i*23.94)
 function railEnd(x,z){
  const u=across(x,z),t=along(x,z)
  if(abs(u)>2||t<N-1||t>L+1)return
  const side=u<0?-.651:.651,v=t<T?N:L
  return [from(side,v),from(side,v+(t<T?-4:4))]
 }
 function wireAnchor(x,z){
  const u=across(x,z),t=along(x,z)
  if(abs(u)>2||t<N-1||t>L+1)return
  const v=t<T?portals[0]:portals.at(-1),[X,Z]=from(u<0?-.651:.651,v)
  return {x:X,z:Z,y:level(v)+5.91,drop:.47,portal:true}
 }
 function build({job,wall,light,grade}){
  profile[0][1]=grade(...from(0,N))+.055
  profile[profile.length-1][1]=grade(...from(0,L))+.055
  const concrete=0x9e9991,dark=0x3a4244,metal=0x596568,snow=0xd6d9dc,ash=0x858489
  const teal=0x3c6567,stone=0xb2b0aa,white=0xe0ded3
  const lamp=(u,y,v,r,k)=>{let [x,z]=from(u,v);light(x,y,z,r,k)}
  // Each object is streamed by its centre, but all vertices share the
  // same local frame. Both end sections and rails meet at exact stations.
  const part=(u,v,fn,d=false)=>job(...from(u,v),m=>fn(m.at(X,Z,a)),d)
  function guard(u,v,U,V,base,top,th=.087,base2=base){
   const [x,z]=from(u,v),[xx,zz]=from(U,V)
   const n=max(1,Math.ceil(min(abs(x-xx),abs(z-zz))/.405),Math.ceil(abs(base2-base)/.23))
   for(let j=0;j<n;j++){
    const t=(j+.5)/n
    wall(mix(x,xx,t),mix(z,zz,t),abs(xx-x)/n+th,abs(zz-z)/n+th,top,mix(base,base2,t))
   }
  }
  // Recover the four shoreline stretches masked by the original, flat
  // road polygon. Only these walls are at water level, never on the deck.
  const caps=[]
  for(const p of district.coast){
   for(const [x,z] of [[p[0],p[1]],[p[p.length-2],p[p.length-1]]]){
    let u=across(x,z),v=along(x,z)
    if(abs(u)<12&&v>45&&v<260)caps.push([u,v])
   }
  }
  caps.sort((a,b)=>a[1]-b[1])
  for(let i=1;i<caps.length;i+=2){
   const section=[caps[i-1],caps[i]],mid=(caps[i-1][1]+caps[i][1])/2
   for(let p of [...district.wet,district.island])for(let n=0;n<p.length;n+=2){
    const u=across(p[n],p[n+1]),v=along(p[n],p[n+1])
    if(abs(v-mid)<4&&u>min(caps[i][0],caps[i-1][0])&&u<max(caps[i][0],caps[i-1][0]))section.push([u,v])
   }
   section.sort((a,b)=>a[0]-b[0])
   for(let k=1;k<section.length;k++){
    const [u,v]=section[k-1],[U,V]=section[k]
    guard(u,v,U,V,-1.92,2.13,.185)
    part(0,mid,m=>{
     m.quad([u,-1.91,v],[U,-1.91,V],[U,.136,V],[u,.136,v],0x777a78,21,hypot(U-u,V-v)/2,1)
     m.beam([u,.021,v],[U,.021,V],.342,concrete,21)
     m.beam([u,.202,v],[U,.202,V],.064,snow,3)
    })
   }
  }
  // Open steel railings. Thin pickets are only built in nearby chunks.
  function rail(u,v,U,V,y,Y,k=teal){
   const p=(t,h)=>[mix(u,U,t),mix(y,Y,t)+h,mix(v,V,t)],length=hypot(U-u,V-v),n=Math.ceil(length/2.2)
   guard(u,v,U,V,y-.181,1.34,.097,Y-.181)
   part((u+U)/2,(v+V)/2,m=>{
    for(let [h,w,col] of [[.171,.066,k],[.865,.053,k],[1.08,.087,k],[1.139,.034,snow]])m.beam(p(0,h),p(1,h),w,col)
    for(let i=0;i<=n;i++)m.beam(p(i/n,-.115),p(i/n,1.079),.094,k,10)
   })
   part((u+U)/2,(v+V)/2,m=>{
    for(let i=0;i<n;i++){
     m.beam(p(i/n,.868),p((i+.5)/n,.181),.037,k)
     m.beam(p((i+.5)/n,.181),p((i+1)/n,.868),.037,k)
     for(let q=1;q<=5;q++){
      let t=(i+q/6)/n,A=p(t,.179),B=p(t,.864),d=(U-u)/length*.019,f=(V-v)/length*.019
      m.quad([A[0]-d,A[1],A[2]-f],[A[0]+d,A[1],A[2]+f],[B[0]+d,B[1],B[2]+f],[B[0]-d,B[1],B[2]-f],dark)
     }
    }
   },true)
  }
  const gaps=[-27,9,47,83,118,T,186,221,255,288]
  const ends=[-2.5,280],stations=[...new Set([...profile.map(q=>q[0]),...ends,...gaps.flatMap(t=>[t-R,t+R])])].sort((a,b)=>a-b)
  for(let i=stations.length-1;i>0;i--){
   let n=Math.ceil((stations[i]-stations[i-1])/14)
   for(let j=n-1;j>0;j--)stations.splice(i,0,mix(stations[i-1],stations[i],j/(j+1)))
  }
  // Terminate both parapets in stone newels, ramp the raised pavements to grade.
  for(const [v,sign] of [[N,-1],[L,1]])for(const side of [-1,1]){
    const y=level(v),x=side*8.15
    part(x,v,m=>{
      m.box(x,y+.498,v,.37,1.49,.47,0x646e6a,21)
      m.box(x,y+1.238,v,.43,.115,.56,teal,10)
      m.box(x,y+1.314,v,.461,.056,.565,snow,3)
      const p=(u,t)=>[u*side,mix(y+.176,grade(...from(u*side,v+1.62*sign))+.021,t),v+1.62*sign*t]
      m.quad(p(6.04,0),p(W,0),p(W,1),p(6.04,1),0xc0bcb2,2,1.12,.8)
      for(let u of [6.04,W]){
        const a=p(u,0),b=p(u,1)
        m.quad(a,b,[b[0],b[1]-.37,b[2]],[a[0],a[1]-.48,a[2]],concrete,21)
      }
    })
  }
  // Two two-lane roads, twin tram tracks on a separate strip, pedestrian
  // walks, expansion joints, cantilevered cornices and longitudinal beams.
  for(let i=1;i<stations.length;i++){
   const v=stations[i-1],z=stations[i],mid=(v+z)/2,l=z-v,h=level(v),H1=level(z),solid=mid<ends[0]||mid>ends[1]
   const point=(u,t=0,y=0)=>[u,mix(h,H1,t)+y,mix(v,z,t)]
   const belt=(m,u,U,y,Y,k,t=0,size=2)=>m.quad(point(u,0,y),point(U,0,Y),point(U,1,Y),point(u,1,y),k,t,hypot(U-u,Y-y)/size,l/size)
   for(let side of [-1,1]){
    if(abs(mid-T)>R)rail(side*8.15,v,side*8.15,z,h+.175,H1+.175)
    if(!gaps.some(t=>abs(mid-t)<R)&&mid>N+1&&mid<L-1){
      // Prefabricated parapet sections. Leave passages at the island stairs
      // and at intervals along the deck so a pedestrian can cross.
      guard(side*6.11,v,side*6.11,z,h,.85,.226,H1)
      part(6.11*side,mid,m=>{
       const count=Math.ceil(l/3.3)
       for(let j=0;j<count;j++){
        const f=(j+.004)/count,g=(j+.996)/count
        const a=(u,y)=>point(u*side,f,y),b=(u,y)=>point(u*side,g,y)
        const profile=[[5.96,.008],[5.96,.21],[6.006,.32],[6.025,.746],[6.053,.779],[6.202,.779],[6.222,.746],[6.222,.17]]
        for(let i=1;i<profile.length;i++){
          const A=profile[i-1],B=profile[i],k=[0,0x787777,0x9a9892,0xb7b5af,0xe2dfd7,snow,0xa7a7a4,0xa39e96][i]
          m.quad(a(...A),a(...B),b(...B),b(...A),k,i===5?3:21,.47,l/count*.56)
        }
        for(const p of [a,b])m.quad(p(5.96,.015),p(6.038,.773),p(6.204,.773),p(6.222,.015),0x726f6c,21)
       }
      })
    }
    if(solid)guard(side*8.055,v,side*8.055,z,-.75,max(h,H1)+.57,.156)
   }
   part(0,mid,m=>{
    belt(m,-6.08,6.08,0,0,0x979b9e,1,3.32)
    belt(m,-1.294,1.294,.014,.014,0x85827e,2,1.912)
    belt(m,-W,W,-.479,-.479,0x6a6b69,6,3)
    for(let side of [-1,1]){
     const b=(u,U,y,Y,k,t=0,sz=2)=>belt(m,u*side,U*side,y,Y,k,t,sz)
     b(6.04,W,.176,.176,0xc0bcb2,2,2.24)
     b(6.04,6.04,0,.176,0x85888b,21)
     b(6.04,6.22,.181,.181,0xc9c9c4,21)
     b(7.85,W,.184,.184,snow,3)
     b(W,W,.18,-.47,concrete,21)
     b(W+.014,W+.014,-.102,-.261,teal,10)
     b(5.74,5.822,.012,.012,0xd1cdc2,6)
     b(1.385,1.466,.012,.012,0xd1cdc2,6)
     const count=Math.ceil(l/4.15)
     for(let j=0;j<count;j++){
      const t=(j+.05)/count,r=t+.473/count
      m.quad(point(side*3.54,t,.012),point(side*3.64,t,.012),point(side*3.64,r,.012),point(side*3.54,r,.012),0xd6d0bb,6)
     }
     for(const rail of [.174,1.119]){
      b(rail-.088,rail+.088,.025,.025,0x292a29,10)
      b(rail-.037,rail+.037,.036,.036,0xc2bdb5,10)
     }
     if(solid){
      const U=side*8.061
      m.quad([U,-.72,v],[U,-.72,z],point(U,1,-.434),point(U,0,-.434),0x837f79,21,l/2,1.63)
     }else{
      for(let u of [1.32,3.92,6.438]){
       b(u-.217,u-.217,-.471,-1.098,0x696963,21)
       b(u+.217,u+.217,-.471,-1.098,0x75756f,21)
       b(u-.364,u+.364,-1.102,-1.102,0x5c5a57)
       b(u+.364,u+.364,-.938,-1.105,0x7f7c74)
       b(u-.364,u-.364,-.938,-1.105,0x7f7c74)
      }
     }
    }
   })
   part(0,mid,m=>{
    for(let side of [-1,1]){
     for(let j=1;j<=6;j++){
      let t=(j-.73)/6,f=t+.038+.049*sin(v+j),u=side*(7.95-.177*sin(v+j))
      m.quad(point(8.09*side,t,.091),point(u,t+.008,.089),point(u-.103*side,f,.09),point(8.09*side,f,.091),snow,3)
     }
     m.beam(point(.651*side,.5,5.44),point(.651*side,.5,5.91),.018,dark)
    }
    if(!solid){
     for(let j of [-1,1])m.beam(point(5.83*j,0,-1.219),point(5.83*j,1,-1.219),.123,0x685846,10)
    }
    // A soft contact stain on the island, not across the two waterways.
    if(mid>84&&mid<213)m.shadow(0,.046,mid,26,l*1.72)
   },true)
  }
  for(const v of ends){
   const y=level(v)
   guard(-W,v,W,v,-1.022,y+.603,.31)
   part(0,v,m=>m.box(0,y/2-.514,v,16.23,y+.671,.447,concrete,21))
  }
  // Paired reinforced-concrete piers, their hammerheads and bearings.
  // Leave the original roads clear at v=9,20 and 275, and preserve the
  // pedestrian route beneath the middle span from Kant's cathedral.
  for(const v of [1.32,31.61,55.25,83.31,108.7,134.58,168.83,193.14,214.12,253.55,267.97]){
   const y=level(v)
   for(let i of [-1,1]){
    const [x,z]=from(4.5*i,v)
    wall(x,z,1.56,1.35,y-1.6,-.38)
   }
   part(0,v,m=>{
    m.box(0,y-1.63,v,14.25,.737,1.331,concrete,21,2.4)
    m.box(0,y-1.353,v,14.52,.213,1.59,0x93908c,6)
    for(let i of [-1,1]){
     const x=4.5*i
     m.box(x,y*.5-1.089,v,1.31,y-1.56,1.104,0xb6a59a,6,2.12)
     m.box(x,.365,v,1.608,.844,1.323,0x706967,21)
     m.box(x,.819,v,1.681,.081,1.351,snow,3)
     m.box(x,y-2.055,v,1.643,.258,1.195,0x887f77,21)
     for(let q of [-1,1]){
      const P=(u,h)=>[x+u*i,y+h,v+q*.568]
      m.quad(P(-2.41,-1.912),P(2.42,-1.912),P(.631,-2.863),P(-.631,-2.863),0x837f7a,6)
      const u=x+i*q*2.39,b=x+i*q*.61
      m.quad([u,y-1.93,v-.564],[u,y-1.93,v+.564],[b,y-2.854,v+.564],[b,y-2.854,v-.564],0x77716b,6)
     }
     for(const u of [1.32,3.92,6.43])m.box(i*u,y-1.169,v,.757,.219,.932,dark,10)
     m.shadow(x,.057,v,4.01,3.66)
    }
    for(let i of [-1,1])m.flat(3.69*i,y+.019,v,4.68,.125,0x4d4642,10)
   })
   part(0,v,m=>{
    for(let i of [-1,1]){
     const x=4.5*i
     for(let j=0;j<4;j++){
      const u=x-.553+j*.272,h=y-2.14
      for(let d of [-1,1])m.tri([u,h,v+.559*d],[u+.104,h,v+.559*d],[u+.043,h-1.17-.66*cos(v+j),v+.559*d],0x79594b,6)
     }
     if(y>6){
      m.box(x,y-2.36,v+.608,.592,.272,.095,white,10)
      for(let j=0;j<3;j++)m.box(x-.168+j*.17,y-2.36,v+.664,.066,.136,.023,0x934135)
     }
    }
   },true)
  }
  for(const v of [34,94,141,163,202,261]){
   const h=level(v)-1.277
   lamp(0,h-.34,v,7.92,v===163?0xc48252:0xbab49e)
   part(0,v,m=>{
    m.box(0,h+.264,v,.093,.821,.078,dark)
    m.box(0,h-.112,v,1.104,.129,.288,metal,10)
    m.box(0,h-.189,v,.964,.041,.219,0xffd498,-1)
    m.glow(0,h-.28,v,.647,0xd7ae88)
   })
  }
  // Traction wire portals and alternating sodium luminaires.
  for(const [n,v] of portals.entries()){
   const h=level(v)
   if(n){
    const u=portals[n-1]
    part(0,(u+v)/2,m=>{
     for(const x of [-.651,.651])for(const y of [5.44,5.91])
       m.beam([x,level(u)+y,u],[x,h+y,v],.027,dark)
    })
   }
   for(let i of [-1,1]){
    const [x,z]=from(7.92*i,v)
    wall(x,z,.162,.162,7.47,h+.036)
    if(i===(n%2?1:-1))lamp(5.41*i,h+6.85,v,10.48,0xffc883)
   }
   part(0,v,m=>{
    m.beam([-7.96,h+6.19,v],[0,h+5.88,v],.042,dark)
    m.beam([7.96,h+6.19,v],[0,h+5.88,v],.042,dark)
    for(let i of [-1,1]){
     let x=7.92*i
     m.box(x,h+3.606,v,.153,7.172,.153,metal,10)
     m.box(x,h+.56,v,.261,.968,.261,teal,10)
     m.beam([x,h+7.13,v],[i*6.37,h+7.42,v],.108,metal)
     m.beam([i*6.37,h+7.42,v],[i*5.56,h+7.42,v],.074,metal)
     m.box(i*5.582,h+7.388,v,.798,.164,.292,metal,10)
     const on=i===(n%2?1:-1)
     m.box(i*5.582,h+7.279,v,.735,.057,.237,on?0xffdda1:0x9d9a8b,on?-1:0)
     if(on)m.glow(i*5.582,h+7.239,v,.988,0xffc278)
     m.box(.651*i,h+5.678,v,.041,.48,.036,dark)
    }
   })
  }
  // Restore the two abandoned vehicles on top of the carriageway.
  for(let [x,z,Y,k] of [[-225,47,-.15,0xa19986],[-220,19,-.17,0x777e81]]){
   const u=across(x,z),v=along(x,z),y=level(v)
   for(let j of [-1,1]){
    guard(u-.937,v+2.271*j,u+.937,v+2.271*j,y,1.383)
    guard(u+j*.937,v-2.271,u+j*.937,v+2.271,y,1.383)
   }
   job(x,z,m=>{
    winterCar(m.at(x,z,Y,y),x===-225?1:2,k,x===-225?'О 462 АТ  39':'Е 921 ТС  39')
    m.shadow(0,.068,0,3.43,6.78)
   })
  }
  // Each staircase has two lower approaches, intermediate rests, a
  // transverse flight and a shared balcony meeting a gap in the parapet.
  function flight(u,v,U,V,y,Y,count){
   const du=U-u,dv=V-v,len=hypot(du,dv),nx=-dv/len,nz=du/len
   const P=(t,off,up=0)=>[mix(u,U,t)+off*nx,mix(y,Y,t)+up,mix(v,V,t)+off*nz]
   for(let j of [-1,1]){
    const d=j*R
    rail(u+d*nx,v+d*nz,U+d*nx,V+d*nz,y,Y,metal)
   }
   part((u+U)/2,(v+V)/2,m=>{
    const f=(Y-y)/count/2
    for(let i=0;i<count;i++){
     let t=i/count,r=(i+1)/count
     m.quad(P(t,-R,f),P(t,R,f),P(r,R,-f),P(r,-R,-f),i%4?stone:0xc2bbb1,21,1,.215)
     m.quad(P(t,-R,-f),P(t,R,-f),P(t,R,f),P(t,-R,f),0x6a6867,21,1,.118)
     m.quad(P(t,-R,f+.006),P(t,R,f+.006),P(t+.19/count,R,.006+.62*f),P(t+.19/count,-R,.006+.62*f),i%count===0?0xc6ac71:snow,3)
    }
    m.quad(P(0,-R,-.369),P(0,R,-.369),P(1,R,-.369),P(1,-R,-.369),0x7d7572,21,1,2.41)
    for(let j of [-1,1]){
     const d=R*j
     m.quad(P(0,d,-.369),P(1,d,-.369),P(1,d,.143),P(0,d,.143),concrete,21,len/2,.27)
     m.beam(P(0,d,.119),P(1,d,.119),.095,snow,3)
    }
   })
  }
  for(let i of [-1,1]){
   const u=i*M
   rail(i*8.15,T-R,i*Q,T-R,H+.077,H,metal)
   rail(i*8.15,T+R,i*Q,T+R,H+.077,H,metal)
   rail(i*D,T-R,i*D,T+R,H,H,metal)
   guard(i*(D+.084),T-1.11,i*(D+.084),T+1.11,H+2.123,1.32,.196)
   part(u,T,m=>{
    m.box(i*(D+8.15)/2,H-.185,T,D-8.15,.37,2*R,stone,21)
    m.box(i*(D+8.15)/2,H-.315,T,D-8.14,.112,2*R+.18,teal,10)
    m.box(i*(D+.084),H+1.67,T,.115,3.512,.115,metal,10)
    m.box(i*(D+.084),H+2.527,T,.174,.655,2.252,teal,10)
    m.label(i*(D-.011),H+2.527,T,2.109,.516,'ОСТРОВ КАНТА','#f8f6df','#254061',-i*PI/2)
    m.box(i*(D+.084),H+3.243,T,.325,.251,.302,0xffe6ca,-1)
    m.glow(i*(D+.083),H+3.271,T,1.145,0xe7bf87)
   })
   lamp(i*D,H+3.021,T,6.177,0xffc788)
   for(let j of [-1,1]){
    const v=T+j*J,rest=(A+D+5.5)/2
    flight(i*F,v,i*A,v,0,B/2,risers)
    flight(i*(D+5.5),v,i*D,v,B/2,B,risers)
    flight(u,T+j*E,u,T+j*R,B,H,risers)
    for(let q of [-1,1]){
     rail(i*A,v+q*R,i*(D+5.5),v+q*R,B/2,B/2,metal)
     guard(i*F,v+q*R,i*A,v+q*R,-.221,2.77,.102)
    }
    guard(i*A,v-R,i*A,v+R,-.162,2.19,.233)
    rail(i*Q,T+j*G,i*D,T+j*G,B,B,metal)
    rail(i*Q,T+j*E,i*Q,T+j*G,B,B,metal)
    const [x,z]=from(u,v)
    wall(x,z,.684,.684,4.603,-.036)
    part(u,v,m=>{
     m.box(u,B-.189,v,2*R,.378,2*R,stone,21)
     m.box(u,B/2-.186,v,.568,B-.264,.568,concrete,21)
     m.box(u,B-.577,v,1.82,.398,1.82,concrete,21)
     m.box(u,.297,v,.766,.593,.766,0x847a70,21)
     m.shadow(u,.066,v,2.021,2.094)
     m.box(i*rest,B/2-.185,v,A-D-5.5,.37,2*R,stone,21)
     m.box(i*A,1.096,v,.348,2.245,2*R,concrete,21)
     for(let d of [-1,1]){
      let h=v+R*d
      m.tri([i*F,0,h],[i*A,B/2,h],[i*A,0,h],concrete,21)
     }
     m.box(i*A,1.24,v,.414,.376,1.721,teal,10)
     m.box(i*A,1.579,v,.42,.092,1.793,metal)
     m.box(i*A,1.522,v,.393,.05,1.642,0xffdea8,-1)
     m.glow(i*(A+.299),1.517,v,.527,0xfbc089)
     m.flat(i*(F+.636),.041,v,1.245,2*R,0xb6a999,2)
     m.flat(i*(F+.188),.045,v,.31,2*R,0xc3aa73,6)
    })
    lamp(i*(A-.572),1.646,v,4.06,0xe8a65d)
   }
  }
 }
 // A soft penumbra on the ground, a tighter cut for falling flakes. Pass the
 // same origin and axes to both shaders. The roof follows the profile between
 // the abutments using a short piecewise-linear approximation of its soffit.
 const canopy=`
 float shelter(vec3 p,float feather){
   if(p.x< -251.||p.x> -172.||p.y>7.7)return 0.;
   vec2 r=p.xz-vec2(${X},${Z});
   float u=abs(dot(r,vec2(${c},${-s}))),v=dot(r,vec2(${s},${c}));
   float roof=min(7.7,min(5.34+.039*v,min(7.46-.037*(v-221.),5.06-.109*(v-265.))));
   float edge=min(${W}-u,min(v+2.5,280.-v));
   return smoothstep(-feather,feather,edge)*(1.-smoothstep(roof-.94,roof-.39,p.y));
 }`
 function overlook(P){
  if(P.y<6||P.x> -175)return null
  const u=across(P.x,P.z),v=along(P.x,P.z)
  if(abs(u)<6.12||abs(u)>W||v<(u<0?158:77)||v>(u<0?238:219)||abs(v-T)<2.4||height(P.x,P.z,P.y)===null)return null
  const [x,z]=from(u<0?-7.84:7.84,v)
  return {kind:'overlook',x,z,fleet:u<0}
 }
 // A recording of the last car. Only the headlamp, lit windows on the
 // snow and arcs at the contact wire survive. Keep them on the actual rails.
 function replayStart(p){
   const v=along(p.x,p.z)
   return v>178&&v<265&&abs(across(p.x,p.z))<W?v:null
 }
 function replay(m,lights,v,t){
   if(t<0||t>=6)return
   const smooth=q=>(q=clamp(q),q*q*(3-2*q))
   const power=smooth(t/1.1)*smooth(6-t),head=v-31+12*t
   const lightAt=(u,d,y,r,k)=>{
     const [x,z]=from(u,d)
     lights.unshift([x,level(d)+y,z,r*power,k])
   }
   m.at(X,Z,a)
   lightAt(-.65,head+2,1.3,9,0xffd294)
   m.glow(-.65,level(head)+1.08,head,2.9*power,0xffde9d)
   for(let i=0;i<13;i++){
     const d=head-1.6-i*1.38,h=level(d)
     // Warm bands of light travel across the paving, interrupted by
     // the door posts and a single unlit compartment.
     if(i!==8)for(const side of [-1,1]){
       m.glow(-.65+side*1.86,h+.084,d,1.26*power,tint(0xffbf6a,.74*power))
     }
     if(i===2||i===10)lightAt(.72,d,1.61,6.45,0xffbc69)
   }
   const spark=max(...[1.63,1.77,3.52].map(q=>clamp(1-abs(q-t)*8)))
   if(spark>0){
     const d=head-4.25
     m.glow(-.651,level(d)+5.44,d,spark*2.7,0xa7ddff)
     lightAt(-.651,d,4.52,10*spark,0x88ceff)
   }
 }
 return {songEntry,railEnd,wireAnchor,replayStart,replay,build,height,tread,topAt,ceiling,contains,road,stairs,lens,boundLens,canopy,overlook}
})()
