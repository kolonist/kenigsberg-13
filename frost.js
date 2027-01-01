'use strict'
// Project pedestrian crossings and roadside detail on the same road graph as footsteps.
// Use a small spatial hash for repeated surface, verge and kerb queries.
function roadIndex(roads){
 const grid=new Map(),cell=(x,z)=>floor(x/21)+128*floor(z/21)
 for(const segment of roads){
   const [x,z,u,v,,,w]=segment,r=10+w/2
   for(let j=floor((min(z,v)-r)/21);j<=floor((max(z,v)+r)/21);j++)
    for(let i=floor((min(x,u)-r)/21);i<=floor((max(x,u)+r)/21);i++){
     let id=i+128*j;if(!grid.has(id))grid.set(id,[]);grid.get(id).push(segment)
    }
 }
 return (x,z)=>grid.get(cell(x,z))||[]
}
// Fit each set of stripes and stop bars to a finite, non-elevated
// carriageway. Local +Z runs down the road, local X across it.
const zebraHalf=1.265
function pedestrianWalks(roads,tracks,drive){
 const walks=[],near=roadIndex(roads),traffic=roadIndex(roads.concat(tracks))
 // The survey stores each carriageway separately. Follow the normal to
 // the opposite one only at a parallel, same-name section with room for
 // a complete second set of stripes. Keep both local +Z axes aligned.
 function opposite(p){
   const c=cos(p.a),s=sin(p.a)
   for(const segment of near(p.x,p.z)){
     const [x,z,u,v,name,t,w]=segment
     if(segment===p.segment||!name||name!==p.segment[4]||t>3)continue
     const L=hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L,dot=dx*s+dz*c
     if(abs(dot)<.995)continue
     const along=((p.x-x)*s+(p.z-z)*c)/dot
     if(along<2.6||along>L-2.6)continue
     const X=x+along*dx,Z=z+along*dz,across=(X-p.x)*c-(Z-p.z)*s
     const gap=abs(across)-(p.w+w)/2
     if(gap<=0||gap>6.5||viaduct.contains(X,Z,1))continue
     const side=Math.sign(across)
     return {x:X,z:Z,w,a:Math.atan2(dx*Math.sign(dot),dz*Math.sign(dot)),segment,lit:true,ends:[side],gap}
   }
 }
 function blocked(part,side){
   const [px,pz]=signalSite(part,side)
   return traffic(px,pz).some(([x,z,u,v,,type,width])=>{
     if(type>3)return false
     const h=clamp(((px-x)*(u-x)+(pz-z)*(v-z))/((u-x)**2+(v-z)**2))
     return hypot(px-mix(x,u,h),pz-mix(z,v,h))<width/2+.42
   })
 }
 function place(i,j,lit,offset){
   let best,score=lit?27:4
   for(const segment of lit?roads:near(i,j)){
     const [x,z,u,v,,t,w]=segment,L=hypot(u-x,v-z)
     if(t>3||L<5.4||w<2.2)continue
     const dx=(u-x)/L,dz=(v-z)/L
     const d=clamp((i-x)*dx+(j-z)*dz,2.69,L-2.69)
     const X=x+d*dx,Z=z+d*dz,err=hypot(X-i,Z-j)
     if(err>=score||viaduct.contains(X,Z,1))continue
     const a=Math.atan2(dx,dz)
     const p={x:X,z:Z,a,w,lit,segment,ends:[-1,1]}
     const far=lit&&opposite(p)
     if(far)p.ends=[-far.ends[0]]
     const parts=far?[p,far]:[p]
     if(lit&&parts.some(part=>part.ends.some(side=>blocked(part,side))))continue
     score=err;best=parts
   }
   if(!best||best.some(q=>walks.some(p=>hypot(p.x-q.x,p.z-q.z)<5.4)))return
   if(lit){
     // Both directions, including the two halves of a divided road,
     // share one phase. Allow a full crossing at walking pace plus warning.
     const length=best.reduce((n,p)=>n+p.w+(p.gap||0),0)
     const cycle={offset,walk:max(12,Math.ceil((length+2.4)/1.4)+3)}
     for(const p of best)p.cycle=cycle
   }
   walks.push(...best)
 }
 // Clear the side street at the south end of the Honey Bridge junction.
 const junctions=[[39.04,11.74],[67,54],[26,-127],[-162,-145],[-316,-498],[-478,-684],[105,51],[-200.9,-309.8],[-190.61,-313.77]]
 junctions.forEach(([x,z],i)=>place(x,z,true,i*11))
 // Two walks across the one-way drive. Keep the vehicle signals at
 // the City Hall end clear of the parking entrance and the main junction.
 if(drive){
   const [x,z,u,v]=drive,w=3.06,a=Math.atan2(u-x,v-z)
   for(const [d,lit] of [[6.2,true],[34,false]])walks.push({
     x:x+sin(a)*d,z:z+cos(a)*d,a,w,segment:drive,ends:[-1,1],lit,cycle:lit?{offset:77,walk:12}:undefined
   })
 }
 for(const [x,z] of district.cross)place(x,z,false)
 return walks
}
// Looking into the approaching lane, +X is the driver's right and
// +Z points upstream. The mast stands past the kerb, before the stripes.
function signalSite({x,z,w,a},side){
 const u=side*(w/2+.66),v=side*(zebraHalf+.595)
 return [x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v,a+(side<0?PI:0)]
}
// Clip the centre of a paint stroke against the finite track beds, expanded
// by the brush radius. The returned intervals also work for transverse bars.
function paintGaps(railsAt,x,z,u,v,r){
 let spans=[[0,1]]
 const pad=.81+r
 for(const [a,b,c,d] of railsAt((x+u)/2,(z+v)/2)){
   if(max(x,u)+2*pad<min(a,c)||min(x,u)-2*pad>max(a,c)||
      max(z,v)+2*pad<min(b,d)||min(z,v)-2*pad>max(b,d))continue
   const L=hypot(c-a,d-b),C=(c-a)/L,S=(d-b)/L
   let lo=0,hi=1
   function slab(p,delta,end){
     if(abs(delta)<1e-8)return p>=-pad&&p<=end+pad
     const f=(-pad-p)/delta,g=(end+pad-p)/delta
     lo=max(lo,min(f,g));hi=min(hi,max(f,g))
     return lo<hi
   }
   if(!slab((x-a)*C+(z-b)*S,(u-x)*C+(v-z)*S,L)||
      !slab((z-b)*C-(x-a)*S,(v-z)*C-(u-x)*S,0))continue
   spans=spans.flatMap(([l,h])=>[[l,min(h,lo)],[max(l,hi),h]]).filter(([l,h])=>h>l)
   if(!spans.length)break
 }
 return spans
}

// Branches of a fork often share a name and a node. Stop short of the
// junction instead of wrapping a stripe back onto the other carriageway.
function paintRuns(lines,w){
 const runs=[]
 for(const path of joinedWays(lines).paths){
   let part=[path[0]]
   for(let i=1;i<path.length-1;i++){
     const a=path[i-1],b=path[i],c=path[i+1],u=wayDir(b,a),v=wayDir(b,c)
     if(u[0]*v[0]+u[1]*v[1]<0){part.push(b);continue}
     const end=(p,d)=>wayMove(b,d,min(w*.68,.48*hypot(p[0]-b[0],p[1]-b[1])))
     part.push(end(a,u))
     runs.push(part)
     part=[end(c,v)]
   }
   part.push(path.at(-1))
   runs.push(part)
 }
 return runs
}

// Join consecutive carriageways before measuring the dash pattern. Keep
// the survey segments intact for walking, crossings and kerb placement.
function roadMarkings(segments,walks,railsAt,projected){
 const groups=new Map()
 for(const [x,z,u,v,name,t,w] of segments){
   const key=[name,t,w].join()
   if(!groups.has(key))groups.set(key,{w,lines:[]})
   groups.get(key).lines.push([[x,z],[u,v]])
 }
 for(const {lines,w} of groups.values())for(const path of paintRuns(lines,w)){
   const points=roundWay(path,.24)
   let distance=0
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i],L=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(L/14)
     const at=(t,d)=>[mix(a.x+d*a.nx,b.x+d*b.nx,t),.042,mix(a.z+d*a.nz,b.z+d*b.nz,t)]
     for(let j=0;j<n;j++){
       const start=j/n,end=(j+1)/n,[x,,z]=at((start+end)/2,0),base=distance
       projected(x,z,m=>{
         m.at()
         function stripe(l,h,d,r,k,t){
           const [X,,Z]=at(l,d),[U,,V]=at(h,d)
           if((U-X)*(b.x-a.x)+(V-Z)*(b.z-a.z)<=0)return
           for(const [s,e] of paintGaps(railsAt,X,Z,U,V,r)){
             const p=mix(l,h,s),q=mix(l,h,e)
             m.quad(at(p,d-r),at(q,d-r),at(q,d+r),at(p,d+r),k,t,(q-p)*L/2,r)
           }
         }
         for(const side of [-1,1])stripe(start,end,side*(w/2-.23),.034,0xc0bcb0,6)
         for(let d=floor((base+start*L)/3.8)*3.8;d<base+end*L;d+=3.8){
           const l=max(start,(d-base)/L),h=min(end,(d+1.82-base)/L)
           if(l>=h)continue
           const [X,,Z]=at((l+h)/2,0)
           if(!walks.some(p=>hypot(X-p.x,Z-p.z)<3.54))stripe(l,h,0,.0455,0xd0cec2,281)
         }
       })
     }
     distance+=L
   }
 }
}

function winterStreets({roads,job,near,walks,parking,railsAt}){
 function closest(x,z,[i,j,u,v]){
   let dx=u-i,dz=v-j,k=clamp(((x-i)*dx+(z-j)*dz)/(dx*dx+dz*dz))
   return [i+k*dx,j+k*dz,hypot(i+k*dx-x,j+k*dz-z)]
 }
 for(const {x,z,w,a,lit,ends,gap} of walks){
   job(x,z,m=>{
     // Pave the refuge between the two kerb cuts. Keep rails visible.
     if(gap)m.flat(-ends[0]*(w+gap)/2,.035,0,gap+.08,2.61,0xaba9a4,291,1.14)
     for(const side of ends){
       const u=side*(w*.5+.372)
       m.flat(u,.037,0,.596,2.46,0xb99c5a,21,.63)
       for(let i=-6;i<=6;i++)m.flat(u,.041,i*.179,.463,.039,0xf5c777,6)
     }
     function bar(u,v,width,length,k){
       const along=length>width,L=along?length:width,r=(along?width:length)/2
       const U=x+cos(a)*u+sin(a)*v,V=z-sin(a)*u+cos(a)*v
       const dx=L*.5*(along?sin(a):cos(a)),dz=L*.5*(along?cos(a):-sin(a))
       for(const [l,h] of paintGaps(railsAt,U-dx,V-dz,U+dx,V+dz,r)){
         const offset=(l+h-1)*L*.5,size=L*(h-l)
         if(size<.12)continue
         if(along)m.flat(u,.049,v+offset,width,size,k,281)
         else m.flat(u+offset,.048,v,size,length,k,281)
       }
     }
     const span=w-.36,n=Math.max(3,Math.round(span/.81)),step=span/n
     for(let i=0;i<n;i++){
       let u=-span/2+step*(i+.5)
       bar(u,0,step*.54,zebraHalf*2,0xf1eddd)
       if(lit&&i<n-1)bar(u+step/2,0,step*.44,zebraHalf*2,0xcba65b)
     }
     const divided=ends.length===1
     for(const side of ends)bar(divided?0:side*span*.25,side*2.35,span*(divided ? .96 : .46),.26,0xe3ded0)
   },true,a)
 }
 const r=rng(692)
 for(let seg of roads){
  let [x,z,u,v,name,t,w]=seg
  if(t>3)continue
  let L=hypot(x-u,z-v),a=Math.atan2(z-v,u-x),count=Math.ceil(L/4.42)
  for(let n=0;n<count;n++){
   const X=mix(x,u,(n+.5)/count),Z=mix(z,v,(n+.5)/count),l=L/count
   if(l<1||viaduct.contains(X,Z,1.5)||district.bridges.some(p=>districtContains(p,X,Z)))continue
   if(n===1&&L>14)job(X,Z,m=>m.flat(0,.044,w*.28,.73,.73,0xffffff,288,.73),true,a)
   for(let side of [-1,1]){
    let sx=X+sin(a)*side*(w*.5+.09),sz=Z+cos(a)*side*(w*.5+.09)
    if(near(sx,sz).some(s=>s!==seg&&s[5]<4&&closest(sx,sz,s)[2]<s[6]*.5-.07))continue
    let seed=floor(r()*1e7),c=r()<.27
    // No raised kerb, snowbank or drain inside a running track, even
    // where two mapped carriageways meet under the tracks.
    if(railsAt(sx,sz).some(track=>{
      for(let j=0;j<=5;j++){
        const d=(j/5-.5)*l
        if(closest(sx+d*cos(a),sz-d*sin(a),track)[2]<1.24)return true
      }
    }))continue
    let spans=[[-l/2,l/2]]
    // Break the raised kerb at both ends of a bay or accessible crossing.
    function cut(x,z,half){
      const u=(x-X)*cos(a)-(z-Z)*sin(a)
      spans=spans.flatMap(([p,q])=>[[p,min(q,u-half)],[max(p,u+half),q]]).filter(([p,q])=>q-p>.035)
    }
    for(const [x,z,yaw,,road] of parking){
      if(road===seg&&hypot(x-X,z-Z)<5.3&&side*cos(yaw-a)<-.99)cut(x,z,2.795)
    }
    for(const p of walks)if(p.segment===seg&&hypot(X-p.x,Z-p.z)<4)cut(p.x,p.z,1.31)
    for(const [start,end] of spans){
    const shift=(start+end)/2,l=end-start
    const px=sx+shift*cos(a),pz=sz-shift*sin(a)
    job(px,pz,m=>{
     const random=rng(seed)
     m.box(0,.067,0,l+.016,.112,.179,0x948e89,21,1)
     m.flat(0,.124,0,l,.166,0xb7b4af,21,1)
     m.beam([-l/2,.116,-side*.083],[l/2,.116,-side*.083],.021,0xc0bbb5)
     for(let j=0;j<l*7;j++){
       const u=(random()-.5)*l,v=-side*(.14+.27*random()**3),h=.051+random()*.009
       const edge=[u+.079,h+.013,v+.028]
       const k=[0x9b6634,0xb98243,0x754836,0x665339,0xb89c60][floor(random()*5)]
       m.tri([u-.022,h,v],[u+.031,h,v+.053],edge,k)
       m.tri([u-.026,h,v],[u+.039,h-.002,v-.021],edge,tint(k,.68))
     }
     m.flat(0,.046,-side*.19,l+.018,.196,0x766c60,1)
     for(let q=-l*.5;q<l*.5-.1;q+=1.36)m.flat(q,.128,0,.022,.18,0x5e5953)
     if(c&&l>.76){
       m.flat(.027,.051,-side*.279,.664,.385,0x151620,10)
       for(let j=-4;j<=4;j++)m.flat(j*.067,.056,-side*.284,.029,.366,0x60615c,23)
     }
     if(random()<.37)return
     // Uneven splashes of ploughed snow, faceted to match the low-poly kerb.
     const edge=(x,h,d)=>[x*l,h,d*side]
     let p=edge(-.5,.117,.08),q=edge(-.5,.029,.187)
     for(let j=1;j<=6;j++){
      let i=j/6-.5,f=sin(j*PI/6),a=edge(i,.124+(.015+random()*.198)*f,.07+random()*.062),b=edge(i,.03,.19+random()*.36*f)
      m.quad(p,q,b,a,0xd5d4ce,3)
      m.quad(edge(i-1/6,.066,-.05),p,a,edge(i,.066,-.05),0xaba8a1,3)
      p=a;q=b
     }
    },true,a)
    }
   }
  }
 }
 return near
}
// A few drifting ice crystals of breath close to the jaw, expanding in the wind.
function frostBreath(m,p,time,head){
 let k=time%4.17
 if(k>2.31)return
 m.at(p.x,p.z,-p.a,p.y??bunkerLevel(p.x,p.z))
 for(let i=0;i<7;i++){
   let f=(k-i*.112)/1.62
   if(f<=0||f>=1)continue
   // Follow the mouth at first, then let the wind carry the vapour away.
   const [x,y,z]=head?head(0,.036,-.174-.26*f):[0,1.655,-.22-.26*f]
   m.glow(x*(1-f)+.135*f+.036*sin(i+6*f),y+.254*f+.071*f*sin(3*i),z-.42*f,.108+.38*f,tint(0xa6c0d0,.023*sin(PI*f)))
 }
}
// Footprints advance on their own across the pedestrian bridge. They stop at
// the rail. Neither the actor nor the player can see who made them.
function crossingTraces(m,elapsed,fromEast){
 const s=fromEast?-1:1,baseX=fromEast?17.47:5.7
 for(let i=0;i<17;i++){
   let age=elapsed-.34*i
   if(age<0)break
   const x=baseX+s*.61*i,z=10.72+.115*sin(i*.27)+(i%2?.089:-.089)+.052*i
   let fade=.99-clamp((age-2.42)*.34)
   if(fade<=0)continue
   m.at(x,z,-s*1.52,relief.grade(x,z))
   // Slush stamped onto the dark timber, with a separate heel and tread.
   for(let j=0;j<7;j++){
     const w=[.076,.107,.116,.11,.092,.084,.077][j]*fade
     const z=-.128+j*.034+(j>=5?.041:0)
     m.flat(0,.077,z,w,.03*fade,0xbec4c6,3,.14)
     m.flat(.003,.079,z,w*.65,.017*fade,0x353538,1,.12)
   }
 }
}
// The existing prints lead *to* the scarf. On inspection a second child
// walks away through the missing wicket, just far enough to see the school.
const schoolSteps=(()=>{
 const trail=[],points=[[15.28,164.31],[17.31,163.62],[19.1,163.35],[21.3,163.1],[22.08,162.33],[22.24,157.52],[21.92,151.68],[22.11,149.02]]
 for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],len=hypot(u-x,v-z)
   const steps=Math.round(len/.489),a=Math.atan2(x-u,z-v)
   for(let j=0;j<steps;j++){
    const side=trail.length%2?.089:-.089
    trail.push([mix(x,u,j/steps)+side*cos(a),mix(z,v,j/steps)-side*sin(a),a])
   }
 }
 return trail
})()
function schoolTraces(m,elapsed){
 for(let i=0;i<schoolSteps.length;i++){
   const age=elapsed-.74-.276*i
   if(age<0)break
   const [x,z,a]=schoolSteps[i],f=clamp((37-elapsed)/5)
   m.at(x,z,a,relief.grade(x,z)+(z>161.31&&x<20.79?.078:.058))
   m.flat(0,0,-.041,.121*f,.143*f,0x444249,1,.28)
   m.flat(0,0,.089,.092*f,.068*f,0x434044,1,.212)
 }
}
// A brief wash of light travels through an empty carriage with each contact.
function nightService(m,t,lights){
 if(t<=0||t>5.1)return
 for(let i=0;i<8;i++){
   const k=clamp(sin((t-i*.287)*1.6))*clamp(4.99-t)*clamp(t-i*.287)
   if(k<=0)continue
   m.at(35.05,-10,.246)
   const z=7.15-i*1.96
   for(let s of [-1,1])m.glow(1.13*s,2.1,z,.88*k,tint(0xffcb74,k*.7))
 }
 let l=clamp(.24+sin(7.83*t))*(1-clamp(t-3.7))
 if(l>0)lights.unshift([37.28,.97,-.12,5.6*l,0x986c4c])
}
// Historic spans. Work in a local coordinate system along each centreline,
// with foundation blocks below the deck and the footway inside the railing.
function bridgeFittings({job,light,wall,lineWall}){
 const green=0x465c59,iron=0x36383a,ice=0xd6d9db,stone=0x867c6f
 for(let k of [1,2]){
  let v=district.bridges[k],o=(v[0]+v[2])/2,b=(v[1]+v[3])/2
  const x=(o+(v[4]+v[6])/2)/2,z=(b+(v[5]+v[7])/2)/2
  const a=Math.atan2(v[1]-v[3],v[2]-v[0]),L=hypot(v[0]-v[2],v[1]-v[3])
  const pos=(u,h)=>[x+cos(a)*u+sin(a)*h,z-sin(a)*u+cos(a)*h]
  const wide=k===1,r=wide?6.26:2.22
  // The railing was ripped out where the bus came to rest. Leave gaps on
  // both sides so the cable and the approach to the winch stay clear.
  const ranges=[[-18,-.71],[11.03,20.4]]
  if(wide)for(const s of [-1,1])for(const [A,B] of ranges)
    lineWall(...pos(A,s*4.28),...pos(B,s*4.28),.072,1.24)
  job(x,z,m=>{
    for(let s of [-1,1]){
     for(let i of [-1,1]){
      const u=i*(wide?5.8:4.54)
      m.box(u,-1.03,0,2.4,1.84,r*2+.44,stone,21)
      m.cone(u,-2.16,s*(r+.18),1.186,.877,2.32,stone,10,21)
      m.cone(u,.106,s*(r+.18),.91,.889,.104,ice,12,3)
      m.box(u,.085,0,.098,.065,r*2-.45,iron,23)
     }
     if(wide){
      m.flat(0,.067,s*5.25,L*.906,1.881,0xb49b7e,8,2.06)
      m.box(0,.085,s*4.29,L*.901,.142,.19,0xa69b8a,21)
      for(let [A,B] of ranges){
        const n=Math.ceil((B-A)/2.4)
        for(let i=0;i<=n;i++)m.box(mix(A,B,i/n),.671,s*4.28,.074,1.26,.084,green)
        for(const [y,h,c] of [[1.248,.107,green],[1.309,.021,ice],[.727,.053,green]])
          m.box((A+B)/2,y,s*4.28,B-A,h,.104,c)

       }
     }
    }
    if(!wide){
     m.flat(0,.058,0,L-1.6,4.14,0xb7ae9c,2,2.3)
     for(let i of [-7,-2.83,2.83,7])m.flat(i,.069,0,.13,4.14,iron,23)
    }
  },false,a)
  for(let i of [-1,1])for(let s of [-1,1]){
    let u=i*(wide?6.1:4.55),h=s*(r+.148)
    let [X,Z]=pos(u,h)
    wall(X,Z,.691,.691,4.43)
    light(X,3.98,Z,8.2,0xffd69d)
    job(X,Z,m=>{
     m.box(0,.562,0,.676,1.189,.71,stone,21)
     m.box(0,1.126,0,.818,.164,.817,iron)
     m.box(0,1.23,0,.827,.07,.83,ice,3)
     m.cone(0,1.184,0,.149,.061,2.59,iron,9,23)
     for(let y of [1.32,1.92,3.15,3.66])m.cone(0,y,0,.129,.112,.076,0x897456,10)
     for(let j of [-1,0,1]){
       const f=j*.51,y=j?3.73:4.16
       if(j){
         m.beam([0,3.02,0],[f,3.45,0],.086,iron)
         m.beam([0,3.5,0],[f,3.5,0],.063,iron)
       }
       m.cone(f,y-.294,0,.048,.193,.139,iron,6)
       m.cone(f,y-.17,0,.137,.203,.389,0xffdfad,6,-1)
       m.cone(f,y+.217,0,.264,.039,.196,iron,6)
       m.cone(f,y+.262,0,.236,.014,.19,ice,6,3)
       for(let n=0;n<6;n++)m.beam([f+.14*sin(n*PI/3),y-.157,.14*cos(n*PI/3)],[f+.207*sin(n*PI/3),y+.218,.207*cos(n*PI/3)],.026,iron)
       m.glow(f,y,0,1.17,0xffb978)
     }
    },false,a)
  }
  if(!wide)for(let s of [1]){
    let [X,Z]=pos(15.83,s*2.63)
    job(X,Z,m=>{
      m.box(0,1.55,0,.125,3.17,.145,iron)
      for(let i of [-1,1])m.label(0,2.727,i*.107,2.92,.449,'ЮБИЛЕЙНЫЙ МОСТ','#e8d2a7','#264940',i>0?0:PI)
    },false,a-PI/2)
  }
 }
}
// The square is still dressed for New Year's Eve. Most of the lamps are out.
function december({job,light,wall}){
 const x=-467,z=-753,edge=3.81
 const silver=0xa49786,gold=0xd4a75d,snow=0xd8d7dc,dark=0x20382f
 wall(x,z,7.05,7.05,11)
 light(x,.921,z+3.89,6.78,0xffbb79)
 job(x,z,m=>fir(m,false))
 // Pocket between the diagonal waterside path and Kant Street. The rail
 // of the smaller tree fits the clear paving between the mature trunks.
 const X=-12.61,Z=14.97
 wall(X,Z,3.54,3.54,7.89)
 light(X+.72,1.8,Z-1.62,7.9,0xffac4d)
 job(X,Z,m=>{
    const start=m.v.length
    fir(m,true)
    for(let i=start;i<m.v.length;i+=9){
       const u=m.v[i]-X,v=m.v[i+2]-Z
       m.v[i]=X+.466*v;m.v[i+1]*=.53;m.v[i+2]=Z-.466*u
    }
 })
 // Hang a catenary from the cast lamp standards. Brass eight-point stars
 // have a dark enamel core and a narrow line of tungsten along the edge.
 job(-3,10.9,m=>{
   const at=f=>[0,3.52+2.74*(f-.5)**2,10.8*(f-.5)]
   for(let i=0;i<48;i++){
     m.beam(at(i/48),at((i+1)/48),.019,0x303235)
     const [u,y,v]=at((i+.5)/48)
     const live=i!==33&&i!==34&&i!==12
     m.box(u,y-.023,v,.044,.087,.048,0x66573c)
     m.box(u,y-.097,v,.061,.084,.061,live?0xffdb8a:0x696052,live?-1:10)
     if(live)m.glow(u,y-.097,v,.204,0xed973e)
   }
   for(let j of [-2,-1,0,1,2]){
      const [x,y,z]=at(.5+j/6)
      const R=j===0?.37:abs(j)===1?.203:.277,Y=y-R-.201
      m.beam([0,y,z],[0,Y+R,z],.021,0x6a5946)
      const pt=k=>[0,Y+R*(k%2?.387:1)*cos(k*PI/8),z+R*(k%2?.387:1)*sin(k*PI/8)]
      for(let k=0;k<16;k++){
         m.beam(pt(k),pt(k+1),.027,0xffbe53,-1)
         m.tri([.044,Y,z],pt(k),pt(k+1),k%2?0xb97325:0x773b1d,10)
      }
      m.glow(.063,Y,z,R*2.35,0xff8b2c)
   }
 })
 light(-3,3.24,10.9,7.56,0xffab5a)
 function fir(m,lit){
  const r=rng(1134),tau=PI*2
  const p=(a,h,R)=>[sin(a)*R,h,cos(a)*R]
  m.shadow(0,.067,0,13,11)
  m.cone(0,.016,0,edge,edge,.49,0x423e38,16,8)
  m.cone(0,.485,0,edge+.07,edge+.05,.073,snow,16,3)
  m.cone(0,.46,0,.37,.31,3,0x4c3f31,8,8)
  for(let j=0;j<12;j++){
    const low=1.04+j*.991,R=3.58-j*.274
    m.cone(0,low,0,R,R*.42,2.4,0x24453c,15,5)
    let n=17+floor(R*9)
    for(let i=0;i<n;i++){
      let a=tau*(i/n+.337*j),d=tau/n,h=low+r()*.45,k=R*(.977+r()*.139)
      const l=p(a-d,h-.07,k*.873),v=p(a+d,h+.057,k*.873),end=p(a,h-.33-r()*.27,k),top=p(a,h+1.62,k*.53)
      let ink=tint(dark,.73+r()*.77)
      m.tri(l,end,top,ink,5);m.tri(end,v,top,tint(ink,.77),5)
      if(r()<.64){
        let e=p(a,end[1]+.067,k+.017)
        m.tri(e,p(a-d*.68,h+.108,k*.91),p(a-.012,h+.553,k*.852),0xa7b3b0,3)
      }
      if(i%4==0){
        let [u,y,w]=p(a,h-.014,k+.036)
        const col=[0x90352e,0xb68049,0xb6b8bf][i%3]
        m.cone(u,y-.212,w,.042,.137,.107,col,6,10);m.cone(u,y-.107,w,.137,.053,.138,col,6,10)
      }
    }
  }
  for(let j=0;j<20;j++){
    let a=j*PI*.1
    for(let i=0;i<24;i++){
      let h=.83+i*.52,b=a+.46*h,R=.354+.284*(13.7-h)
      let q=p(b,h,R),ink=lit?((j*i+2*i)%7?0xffb354:0x815233):(i*17+j*7)%23<7?(j%3?0xffcc79:0x9caed8):0x665437
      m.box(...q,.059,.068,.056,ink,ink===0x665437?0:-1)
      if((lit?i%3===0&&ink!==0x815233:j%3===0&&i%2===0)&&ink!==0x665437)m.glow(...q,lit?.49:.51,lit?0xec9031:ink)
    }
  }
  m.cone(0,13.07,0,.088,.057,1.77,gold,6)
  for(let j=0;j<10;j++){
    const a=PI*.2*j,b=a+PI*.2,R=j%2?.429:1.074,r=j%2?1.074:.429
    for(let s of [-1,1])m.tri([0,14.68,.22*s],[sin(a)*R,14.68+R*cos(a),0],[sin(b)*r,14.68+r*cos(b),0],j%2?0xa9744b:gold,j%2?10:-1)
  }
  m.glow(0,14.68,0,1.62,0xffb66b)
  for(let j=0;j<16;j++){
   let a=tau*j/16,b=tau*(j+1)/16
   m.cone(sin(a)*edge,.32,cos(a)*edge,.063,.052,.77,silver,6)
   m.beam(p(a,.93,edge),p(b,.93,edge),.042,silver)
   for(let i=1;i<=5;i++){
    let c=mix(a,b,i/6)
    m.beam(p(c,.35,edge-.061),p(c,.93,edge-.061),.022,silver)
   }
  }
 }
}
