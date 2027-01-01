'use strict'
// The clinic spans the cut. Its back door works from either side.
const crossings={
 hospital:{site:'hospital',entry:[-1.92,-9.62,PI],outer:[-232.98,-445.18,-2.324],title:'Санитарный выход',place:'Двор поликлиники',back:'Войти в поликлинику'}
}
function sill(id,d){
 const [x,z,a]=crossings[id].outer
 return {x:x+sin(a)*d,z:z+cos(a)*d,a:PI-a}
}
// These two locks are optional. Keep their old save IDs for the close-ups.
const cabinets={
 cellar:{x:2.53,z:-9.98,title:'Ниша в склепе',page:'vault'},
 hospital:{x:.41,z:-11.17,title:'Архив поликлиники',page:'wardCard'}
}
function crossedDoor(area,id){
 const lock=cabinets[id]
 if(lock)area.spots.push({x:lock.x,z:lock.z,kind:'cabinet',id})
}
function crossTown(ctx){
 const {job,light,spot}=ctx
 for(let [id,{outer:[x,z,a]}] of Object.entries(crossings)){
  job(x,z,m=>{
   m.box(0,1.16,.101,1.94,2.41,.189,0x25231f)
   m.box(0,1.124,.196,1.667,2.221,.067,0x727d75,6)
   for(let t of [0,1,2]){
    let y=.33+t*.743
    m.box(0,y,.254,1.77,.082,.08,0x3c3935,10)
    for(let s of [-1,1])m.box(.661*s,y,.298,.05,.052,.04,0xa9906d)
   }
   m.box(0,1.149,.258,.049,2.23,.106,0x302a27)
   for(let s of [-1,1]){
    m.box(s*.965,1.075,.138,.145,2.68,.289,0xaaa18b,21)
    m.box(.12*s,1.191,.401,.036,.33,.041,0xc0ad80)
    for(let h of [1.052,1.342])m.box(.12*s,h,.32,.041,.046,.179,0xc0ad80)
   }
   m.box(0,2.447,.214,2.23,.181,.528,0x96846e,21)
   m.box(0,2.552,.218,2.26,.075,.542,0xcecec6,3)
   m.box(0,2.255,.373,.343,.098,.144,0xffebb2,-1)
   m.glow(0,2.198,.448,.836,0xffb051)
   m.label(0,1.699,.329,1.174,.259,'САНПРОПУСКНИК','#e5d6b7','#254a4a',0,'office')
   m.shadow(0,.044,.391,4.2,2.72)
  },false,a)
  const p=sill(id,.57)
  spot(p.x,p.z,'return',id,a);light(p.x,2.15,p.z,5.46,0xffb85a)
 }
 // The elevated deck and the timber crossing are the only open paths
 // across this branch of the river. Keep the low shore accessible.
 const [x,z]=eastKerb()
 for(const [u,v,a,w,y,index] of [[27.12,-80.6,.076,14.4,relief.grade(27.12,-80.6),2],[x,z,-.172,17.1,viaduct.topAt(x,z),1]]){
   const X=sin(a),Z=cos(a)
   for(let i=-16;i<=16;i++){
    const t=w*i/32
    if(index===1&&t>5.67)continue // east footway above the river
    const box=ctx.solid(u+Z*t,v-X*t,w/32+.052,3.48,4.55,y-.39)
    if(index===2&&t>4.61)box.winch=true
   }
   if(index===2){
    ctx.wall(21.65,-83.04,1.46,1.57,1.93)
    ctx.spots.push({x:21.41,z:-84.44,y,kind:'winch',id:'wooden'})
    ctx.spots.push({x:29.77,z:-78.74,y,kind:'winch',id:'pendant'})
    ctx.light(21.36,1.69,-84.23,4.01,0xff983a)
    job(u,v,m=>debris(m,-5.27,1.48,1.59,.78,83),false,a,y+.014)
   }else job(u,v,m=>{
    wreck(m,index)
    debris(m,-(w+10)*.25,0,(w-10)*.5,1.71,index*43-1)
   },false,a,y+.014)
   for(const s of [-1,1]){
    const x=u+X*1.83*s,z=v+Z*1.83*s
    const point={x,z,y,kind:'blocked',id:'river'}
    if(index===1)point.faces=[-6.64,6.64].map(t=>[x+t*Z,z-t*X])
    ctx.spots.push(point)
   }
 }
 const cut=-436
 rescue.prepare(ctx)
 for(let [l,r] of [[-447,-238],[-210,-99]])rift(ctx,l,cut,r,cut,0,true)
 // Pull the four torn conductors down to the iron in the trench.
 for(const s of [-1,1])for(const [x,z,u,v] of ctx.tracks){
  if((z-cut)*(v-cut)>0||z===v||x< -440||x> -110)continue
  const p=mix(x,u,(cut+s*3.41-z)/(v-z)),q=(u-x)/(v-z)
  ctx.job(p,cut+s*3.41,m=>{
    for(let i of [0,1]){
     const edge=[0,i?5.75:5.36,0],side=(s+i)*.37
     let prev=edge
     for(let j=1;j<=7;j++){
      const f=j/7,pt=[-q*s*.77*f+side*f,edge[1]-6.48*f*f,-s*(.87+.34*i)*f]
      m.beam(prev,pt,.035,0x292a2b,-4);prev=pt
     }
    }
    for(let t of [-1,1]){
      const a=[t*.735,.08,0],b=[t*.735-q*s*1.37,-.107,-s*1.37],c=[t*.92-q*s*2.38,-1.62,-s*2.38]
      for(let [A,B] of [[a,b],[b,c]]){
       m.beam(A,B,.105,0x545353,-4)
       m.beam([A[0],A[1]-.11,A[2]],[B[0],B[1]-.12,B[2]],.087,0x302a29,-4)
      }
    }
  })
 }
 const found=[]
 for(const [x,z,u,v,name,t,w] of ctx.roads){
  if(t>4||(z-cut)*(v-cut)>0||z===v)continue
  const p=mix(x,u,(cut-z)/(v-z))
  if(p< -441||p> -112||abs(p+224)<15||found.some(q=>abs(q-p)<8))continue
  found.push(p)
  for(const s of [-1,1]){
    // A diagonal lane may terminate against the side of a house at
    // the rift. Place a hint only on an exposed, walkable bank.
    const z=cut+s*3.82
    if(!districtContains(district.edge,p,cut+s*4.64))continue
    if(district.blocks.some(([,,,ring])=>districtContains(ring,p,z)))continue
    spot(p,z,'blocked','ridge')
  }
 }
}
// The eastern footway stays open at deck height, separate from the shore.
function eastKerb(u=0,v=0){
 const a=-.172
 return [-187.215-52.875/308.96*71+u*cos(a)+v*sin(a),-185.685+304.405/308.96*71-u*sin(a)+v*cos(a)]
}
function bridgeShoulder(m){
 const smooth=x=>(x=clamp(x),x*x*(3-2*x))
 // Small steps wind out of the traffic lane, between mirror and rail.
 for(let j=0;j<39;j++){
   const v=10.72-j*.566,u=6.83+(j%2?.089:-.089)-3.83*smooth((abs(v)-2.15)/8.45)
   const [q,b]=eastKerb(u,v)
   m.at(q,b,-.172+clamp(v/11,-.74,.74)*smooth((abs(v)-2)/2.3),viaduct.topAt(q,b))
   for(let i=0;i<4;i++)m.shadow(0,.045,.086-i*.066,.161,i===0?.125:.108)
 }
}
// A torn asphalt lip, aggregate underside, broken slabs and steel ties.
function debris(m,x,z,w,h,seed){
 const r=rng(seed)
 for(let i=0;i<Math.ceil(w*2.4);i++){
  let t=(i+r())/Math.ceil(w*2.4),H=(.4+.68*r())*h,p=x+(t-.5)*w,q=z+r()-.5
  const color=[0x675a50,0x6a6d6c,0x4a4741,0x865640][i%4]
  const points=[]
  for(let j=0;j<6;j++){
   let a=PI*j/3,d=.41+r()*.54
   points.push([p+cos(a)*d,-.27,q+sin(a)*d])
  }
  const cap=points.map(([u,_,v])=>[mix(u,p,.24)+.23,H*(.57+r()*.47),mix(v,q,.16)])
  for(let j=0;j<6;j++){
   let k=(j+1)%6
   m.quad(points[j],points[k],cap[k],cap[j],tint(color,.73+.53*r()),6)
   m.tri(cap[j],cap[k],[p,H*1.18,q],r()<.21?0xc2c4c6:color,21)
  }
  if(i%3===0)m.beam([p,.16,q],[p-.53,H+.68,q+.21],.046,0x5a3727)
 }
}
function rift(ctx,x,z,u,v,a,deep=false){
 const length=hypot(u-x,v-z),n=Math.ceil(length/9),l=length/n
 for(let k=0;k<n;k++){
  const t=(k+.5)/n,X=mix(x,u,t),Z=mix(z,v,t)
  // Follow the terrain at each vertex and never span a river with debris.
  if(!deep&&district.wet.some(p=>districtContains(p,X,Z))&&!districtContains(district.island,X,Z))continue
  const seed=floor((X+732)*19+Z*353)
  ctx.projected(X,Z,m=>{
    const r=rng(seed),dark=0x080910,iron=0x51362b
    const W=l*.5
    if(deep){
      // A real cut through the terrain. Concrete skin shears at a different
      // angle from the soil bed; the exposed face fades to black below.
      m.flat(0,-7.41,0,l+.012,7.35,0x040609,-4)
      // Close both ends of each excavated span, including the two faces
      // against the clinic. The soil folds back beneath the pavement.
      for(const dir of [-1,1])if(dir<0?k===0:k===n-1){
        const edge=dir*W,rand=rng(seed+41)
        let prev
        for(let i=0;i<=12;i++){
          const z=(i-6)*.61,h=.041+rand()**3*.205,tear=rand()*.28
          const section=[[edge+dir*(.27+tear),.039,z],[edge-dir*tear,h,z],
            [edge-dir*tear,-.19-rand()*.21,z],[edge,-1.23-rand()*.62,z],[edge,-7.58,z]]
          if(prev){
            const colors=[0x494447,0x2d292a,0x2a2021,0x09080f]
            for(let j=0;j<4;j++)m.quad(prev[j],section[j],section[j+1],prev[j+1],tint(colors[j],.78+rand()*.35),-4)
            if(i%3===1){
              const tip=[edge-dir*(.3+rand()*.48),-.42,z+.23]
              m.beam(section[1],tip,.041,0x783c28,-4)
              m.beam(tip,[tip[0]-.12*dir,-.9-rand(),z],.033,0x512d23,-4)
            }
          }
          prev=section
        }
      }
      for(const s of [-1,1]){
        const count=11
        let last
        for(let i=0;i<=count;i++){
          const a=(i/count-.5)*l,q=a+X,b=i===0||i===count
          const d=3.423-.21*(sin(q*1.83+s)+1)-(b?0:r()*.77)
          const cap=(b?.12:r()**3*.45+.052)
          const pt=(u,h,f)=>[a+u,h,f*s]
          const top=pt(0,.039,4.35+(b?0:r()*.82))
          const edge=pt(0,cap,d),base=pt(b?0:r()*.17-.08,cap-.13-r()*.18,d+.014)
          const cliff=pt(0,-.8-r()*.51,d+(b?.22:r()*.37))
          const pit=pt(0,-4.88,d*.83),btm=pt(0,-7.54,d*.7)
          if(last){
            const [E,T,B,C,P,F]=last
            const face=(a,b,c,d,top,bot)=>{
             const pt=(v,k)=>m.point(v,k,-4,0,0)
             pt(a,top);pt(b,top);pt(c,bot);pt(a,top);pt(c,bot);pt(d,bot)
            }
            const ink=tint(0x505054,.6+r()*.61)
            face(T,top,edge,E,ink,tint(ink,.68))
            face(E,edge,base,B,tint(0x494649,.76+r()*.41),0x242327)
            face(B,base,cliff,C,tint(0x453731,.51+r()*.49),0x181418)
            face(C,cliff,pit,P,0x17141a,0x050509)
            face(P,pit,btm,F,0x050507,0x030304)
            if(r()<.6){
             const bend=pt(-r()*.62,-r()*.4,d-.46)
             m.beam(E,bend,.039,0x72442c,-4)
             m.beam(bend,pt(-r(),-r()*1.14-.433,d-r()*.93),.036,0x51311f,-4)
            }
            if(r()<.78){
             const k=3.79+r()*.91
             const p=pt(.65*r(),.15+r()*.26,k),b=pt(-.37,.114,k+.53)
             m.tri(p,b,E,0x888684,21);m.tri(p,b,edge,0x575958,21)
             m.tri(p,edge,E,0x3e3a32,6)
            }
          }
          last=[edge,top,base,cliff,pit,btm]
        }
      }
      return
    }
    // The accessible side is +Z along every exterior contour. The surface
    // mask removes a seven metre strip of terrain behind this lip. Broken
    // utility lines and concrete layers hang in space over a second, lower
    // fault. The ribs have no upward sloping face that would suggest stairs.
    const count=Math.ceil(l/1.26)
    const face=(a,b,c,d,top,bot)=>{
      m.point(a,top,-4,0,0);m.point(b,top,-4,0,0);m.point(c,bot,-4,0,0)
      m.point(a,top,-4,0,0);m.point(c,bot,-4,0,0);m.point(d,bot,-4,0,0)
    }
    m.flat(0,-12.3,-4.01,l+16,16,0x040409,-4)
    // An angled corner leaves a wedge beyond each end of the outer bank.
    // Back it with a curved black retaining wall, clipped to the void.
    for(const dir of [-1,1])if(dir===-1?k===0:k===n-1){
      const p=(j,y)=>[dir*(W+6.84*sin(j*PI/16)),y,-6.84*cos(j*PI/16)]
      for(let j=0;j<9;j++){
        m.quad(p(j,-12.41),p(j+1,-12.41),p(j+1,.04),p(j,.04),0x241e24,-6)
      }
    }
    for(const s of [1,-1]){
      const near=s===1,first=m.v.length
      let last
      for(let j=0;j<=count;j++){
        const end=j===0||j===count
        const U=l*(j/count-.5),f=(near?0:-7)+s*(end?-.86:-.53-r()*.84)
        const height=end?.074:near?.035+r()**3*.16:.038+r()**2*.39
        const top=[U,near?.076:.031,(near?0:-7)+s*(near?.36+r()*.29:end?1.27:.86+r()*.84)]
        const cut=[U,height,f],base=[U,height-.21-r()*.19,f+s*.039]
        const gravel=[U,-.8-r()*.92,f+s*.18],soil=[U,-3.3-r(),f-s*.32],pit=[U,-12.6,f+s*.59]
        // Adjacent chunks use different random seeds. Their complete
        // vertical profiles must meet, including the part below the road.
        if(end){
          base[1]=-.25;gravel[1]=-1.13;soil[1]=-3.88
          top[2]=near?.49:-8.27
        }
        if(last){
          const [T,C,B,G,S,P]=last
          const rock=.7+r()*.49
          face(T,top,cut,C,tint(0x434a54,rock),tint(0x33343a,rock))
          const line=[U,-.60-r()*.14,f+s*.1],bar=[U,-.77-r()*.16,f+s*.06]
          const old=[C[0],-.66,C[2]+s*.08],low=[C[0],-.81,C[2]+s*.04]
          face(old,line,bar,low,0x514b44,0x332a28)
          face(C,cut,base,B,tint(0x888284,rock),0x383537)
          face(B,base,gravel,G,0x473b38,tint(0x241d21,rock))
          face(G,gravel,soil,S,tint(0x231e21,rock),0x0b0911)
          face(S,soil,pit,P,0x0b0911,0x030207)
          if(r()<.32){
            const bend=[U-.32,-.33-r()*.72,f-s*.34]
            m.beam(base,bend,.042,0x683f2b,-4)
            m.beam(bend,[U+.13,-1.7-r(),f-s*.68],.037,0x492c2a,-4)
          }
          if(near&&r()<.52){
            const p=[U-.46,.08+r()*.153,.64],q=[U-.96,.051,1.08]
            m.tri(p,q,C,0x524f52,2);m.tri(p,C,cut,0x737076,21);m.tri(p,cut,q,0x3c393b,6)
          }
          if(!near&&r()<.25){
            const p=[U-.67,height+r()*.32,f-.32]
            m.tri(p,C,cut,0x686b6a,-4);m.tri(p,C,T,0x585559,-4)
            m.tri(p,cut,T,0x403f44,-4)
          }
        }
        last=[top,cut,base,gravel,soil,pit]
      }
      // Trim any overlapping outer lip at concave corners. Otherwise the
      // return at a right angle makes a convincing bridge across the void.
      if(!near)for(let i=first+8;i<m.v.length;i+=9)m.v[i]=-7
    }
    if(l>4&&r()<.51){
      // Service cables end in the black rather than bridging the street.
      for(let i=0;i<3;i++){
        const point=t=>[i*.29-1.42+.68*t*t,-.41-i*.16-5*t*t,-.18-(3.48+i*.16)*t]
        for(let j=0;j<7;j++)m.beam(point(j/7),point((j+1)/7),.056,0x231c20,-4)
      }
    }
    if(l>3&&r()<.51){
      // A ruptured main. Twin collars, rusty liner, dark bore and a
      // narrower cable falling away below. Nothing spans the two banks.
      const pipe=(x,y,z,rad)=>{
        for(let i=0;i<10;i++){
          const p=(j,d,k=1)=>[x+cos(j*PI/5)*rad*k,y+sin(j*PI/5)*rad*k,d]
          m.quad(p(i,0),p(i+1,0),p(i+1,z),p(i,z),tint(0x734532,.65+sin(i*PI/5)*.49),-4)
          m.quad(p(i,z+.17,1.21),p(i+1,z+.17,1.21),p(i+1,z,1.21),p(i,z,1.21),0x53332a,-4)
          m.quad(p(i,z,1.21),p(i+1,z,1.21),p(i+1,z,.82),p(i,z,.82),0x775044,-4)
          m.tri(p(i,z,.82),p(i+1,z,.82),[x,y,z+.04],0x08070b,-4)
        }
      }
      pipe(-.57,-1.06,-2.14,.37)
      pipe(.38,-1.18,-1.7,.218)
      m.beam([.62,-.54,-.27],[.73,-1.56,-2.49],.059,0x1d1b20,-4)
      m.beam([.73,-1.56,-2.49],[.66,-6.14,-3.24],.052,0x0e0a12,-4)
    }
  },false,a)
 }
}

// A loose section of the opposite bank breaks up on the first approach.
// The chips rotate independently on a ballistic trajectory into the cut.
function fallingStone(m,{x,z,a,y},t){
 const rand=rng(731),turn=cos(a),step=sin(a)
 for(let i=0;i<38;i++){
   const u=t-.62*rand(),x0=(rand()-.5)*2.87,v=.37+rand()*1.45
   const lift=.38+rand()*1.64,size=.025+.13*rand()**3
   const tilt=(.5-rand())*u*23,rock=rand()<.52?0x67636a:0x9d8b7d
   if(u<=0)continue
   const h=.12+u*(lift-4.9*u)
   if(h< -8.45)continue
   const k=x0*(1+.47*u),j=-u*v
   m.at(x+k*turn+j*step,z-k*step+j*turn,tilt,y+h)
   const p=[-size,0,-size],q=[size*.87,-size*.24,0],b=[size*.09,0,size*1.27]
   const top=[0,size*cos(tilt),size*sin(tilt)],low=[0,-size*.65,0]
   for(const [A,B] of [[p,q],[q,b],[b,p]]){
    m.tri(A,B,top,tint(rock,clamp(1.34+.1*h,.13,1.32)),-4)
    m.tri(B,A,low,tint(rock,clamp(.65+.09*h,.12,.64)),-4)
   }
 }
 m.at()
}

// Both locks use three real plungers. The vault is a sequence engraved on
// the seal; radiology is a linked set of three wheels behind one glass.
function passageLock(id,complete){
 const vault=id==='cellar',stamp=id+'+',seen=memory.found.includes(stamp)
 const title=vault?'Печать на кирпиче':'Палата 13'
 const memo=vault?'В центре выемка под печать. На одном из кирпичей блеснула латунь.':'Из паза торчит надорванная полоска бумаги. Край в мелких дырочках.'
 const glyph=[
  '<path d="M4 23 Q10 15 16 23 T28 23 T40 23 M4 31 Q10 23 16 31 T28 31 T40 31 M4 15 Q10 7 16 15 T28 15 T40 15"/>',
  '<path d="M22 4 V10 M13 16 Q21 3 31 16 L34 28 L38 32 H6 L10 28Z M19 36 Q22 40 25 36"/>',
  '<path d="M3 22 Q22 0 41 22 Q22 44 3 22Z"/><circle cx="22" cy="22" r="7"/><path d="M22 19V25"/>'
 ]
 const icon=i=>'<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">'+glyph[i]+'</svg>'
 const key=[0,2,1,0],combination=[],dials=[0,0,0]
 const help=vault?'На латуни выбито «КБ». У первой лунки вмятина.':'Шестерёнка цепляет соседнюю справа. За третьей — обломанный вал. На каждой по четыре деления.'
 const buttons=[0,1,2].map(i=>'<button aria-label="'+(vault?['Волны','Колокол','Глаз'][i]:'Шестерня '+(i+1))+'" data-act="dial-'+i+'">'+(vault?icon(i):['I','II','III'][i])+'</button>').join('')
 const hint=vault?'Свериться с оттиском':'Свериться с перфокартой'
 // The notebook can be consulted without dropping a half-entered sequence.
 // Do not lay out the answer until a reader explicitly opens the relevant page.
 const clue=seen?'<button class="consult" data-act="dial-look" aria-expanded="false">'+hint+'</button><div class="fold" hidden></div>':memo
 const strip=[2,1,3].map((n,i)=>'<svg viewBox="0 0 42 60" aria-label="'+n+'"><text x="21" y="13" text-anchor="middle" fill="currentColor" font-size="16">'+['I','II','III'][i]+'</text>'+Array.from({length:n},(_,j)=>'<circle cx="21" cy="'+(51-j*14)+'" r="5" fill="#362d23" stroke="#ddc9ae"/>').join('')+'</svg>').join('')
 overlay('passage','<article class="comb '+(vault?'vault':'ward')+'"><small>'+cabinets[id].title+'</small><h2>'+title+'</h2><div class="plungers"><div class="rotor"><nav>'+buttons+'</nav></div><div class="grooves" aria-live="polite"></div></div><div class="clue">'+clue+'</div><p id="response" role="status">'+help+'</p><div class="foot">'+button('dial-reset','Сброс')+button('back','Отойти')+'</div></article>')
 const out=panel.querySelector('.grooves'),line=$('response')
 const show=()=>out.innerHTML=vault?key.map((_,j)=>'<i>'+(j<combination.length?icon(combination[j]):'')+'</i>').join(''):dials.map(n=>'<i>'+n+'</i>').join('')
 show()
 return action=>{
  const k=action.slice(5)
  if(k==='look'&&seen){
   const fold=panel.querySelector('.fold'),link=panel.querySelector('.consult')
   if(fold.hidden){
     fold.innerHTML=vault?key.map(icon).join('')+'<b>КБ ·</b>':strip;fold.hidden=false
     link.textContent='Убрать в блокнот'
   }else{fold.hidden=true;fold.innerHTML='';link.textContent=hint}
   link.setAttribute('aria-expanded',String(!fold.hidden))
   sound.fx('paper');return
  }
  if(k==='reset'){combination.length=0;dials.fill(0);show();line.textContent=help;return}
  const i=+k
  if(![0,1,2].includes(i))return
  sound.fx('key')
  if(vault){
    if(combination.length===4)combination.length=0
    combination.push(i)
  }else{
    // One wheel drags its neighbour. Third turns only its own shaft.
    for(let j=i;j<min(3,i+2);j++)dials[j]=(1+dials[j])%4
  }
  show()
  if(vault?combination.join('')===key.join(''):dials.join('')==='213'){
    if(!seen){line.textContent=vault?'Щёлкнуло… Без печати не повернуть.':'Щёлкнуло. Из паза выдвинулись штифты. Здесь должна быть перфокарта.';return}
    complete();return
  }
  if(vault&&combination.length===4){
    sound.fx('locked')
    line.textContent=seen&&combination.join('')===[...key].reverse().join('')?
      'Оттиск… Если глядеть на бумагу с оборота, буквы встанут на место.':
      'Что-то скребёт за кладкой. Кнопки отскочили.'
  }
  else line.textContent=help
 }
}

// One loose battery on each approach. The liftback and compact are the
// existing parked vehicles, so the hood, terminals and pickup share a pose.
const bridgeCars=[
 {id:'south',x:29,z:-73,a:.06,shape:7},
 {id:'north',x:29,z:-93,a:.05,shape:0}
]
function donorHood(m,shape,paint){
 const [w,L,,,h,,A]=coachwork[shape]
 const lip=A-.48,top=h+.84
 const P=(s,t)=>[s*(w-.12-t*.09),mix(h+.03,top,t),mix(A,lip,t)]
 m.quad(P(-1,0),P(-1,1),P(1,1),P(1,0),paint,305)
 for(const s of [-1,1]){
   m.beam(P(s,0),P(s,1),.061,paint)
   m.beam([s*.46,h+.04,A-.12],P(s,.86),.026,0x212426)
   m.beam(P(s,.22),P(0,.84),.038,0x413f41)
 }
 m.beam(P(-1,1),P(1,1),.067,paint)
 const d=L+A
 m.box(0,h-.172,A-d*.48,1.48,.078,d*.95,0x202126,23)
 for(const s of [-1,1])m.box(.698*s,h-.088,A-d*.45,.156,.154,d*.89,0x272829,23)
 m.box(0,h-.075,A-.065,1.55,.208,.124,0x23252a)
 m.box(0,h-.137,-L+.126,1.435,.068,.107,0x303438)
 m.box(.271,h-.039,A-d*.46,.599,.208,.493,0x383c3c,10)
 m.box(.271,h+.104,A-d*.46,.593,.128,.449,0x3e4246,10)
 for(let i=0;i<6;i++)m.box(.09+i*.07,h+.173,A-d*.46,.037,.021,.34,0x727880)
}
function bridgePower(m,t,source,open){
 for(const car of bridgeCars){
  const {x,z,a,shape,id}=car,[,L,,,h,,A]=coachwork[shape]
  m.at(x,z,a,relief.grade(x,z)-.209)
  const b=(...args)=>m.box(...args)
  const u=-.428,v=(A-L)*.5
  b(u,h+.063,v,.484,.033,.345,0x16171b)
  if(source===id)continue
  b(u,h+.199,v,.423,.254,.293,0x363b3e,23)
  b(u,h+.323,v,.446,.048,.316,0xe8a72e)
  b(u,h+.206,v-.149,.363,.149,.013,0xb7b8ac)
  for(const s of [-1,1]){
   b(u+s*.159,h+.371,v,.074,.054,.084,s<0?0xc93b2b:0x151515)
   b(u+s*.112,h+.405,v,.026,.13,.025,0x272423)
  }
  b(u,h+.464,v,.249,.039,.037,0x272423)
  if(!open&&!source)m.glow(u,h+.378,v-.06,.43+.12*sin(t*3),0xffbd49)
 }
 m.at()
}
// The emergency reel moves the wreck 1.2 metres clear of the footway.
function woodenRig(m,q){
 const X=27.12,Z=-80.6,a=.076,h=relief.grade(X,Z)+.014
 const tr=(u,v)=>[X+u*cos(a)+v*sin(a),Z+v*cos(a)-u*sin(a)]
 const shift=.349-1.189*q
 const pos=tr(shift,0)
 wreck(m.at(...pos,a,h),2)
 m.at(X,Z,a,h)
 const iron=0x343838,paint=0xda8b27,steel=0x809099
 const box=(...v)=>m.box(...v)
 // The pendant and the lever operate the same reel from opposite banks.
 const rail=shift+2.139
 m.beam([rail+.46,2.025,1.04],[rail,1.89,1.72],.055,iron)
 m.beam([rail,1.89,1.72],[rail,1.27,1.77],.034,iron)
 box(rail,1.194,1.794,.327,.614,.191,paint,23)
 box(rail,1.181,1.893,.239,.458,.028,iron)
 box(rail,1.317,1.917,.148,.096,.029,q===1?0x56ca98:0xff7c1c,-1)
 box(rail,1.099,1.961,.131,.112,.156,q===1?steel:0xb02b1a)
 for(const s of [-1,1]){
   const v=[rail+s*.164,.711,1.886]
   m.beam([rail+s*.053,.904,1.803],v,.028,iron)
   m.beam(v,[rail+s*.22,.83,1.929],.048,s>0?0xc52c1e:steel)
 }
 m.glow(rail,1.318,1.99,.436,q===1?0x56ca98:0xff6929)
 // Bedplate with a guarded electric motor on one side and geared drum.
 box(-5.272,.219,-2.841,1.34,.265,1.38,iron,23)
 for(const s of [-1,1]){
   box(-5.26,.521,-2.84+s*.409,1.118,.675,.132,paint,23)
   box(-5.26,.82,-2.82+s*.404,1.142,.1,.152,iron)
 }
 box(-5.69,.783,-2.813,.469,.778,.751,0xa34b2c,10)
 for(let i=0;i<8;i++)box(-5.694,.76,-3.14+i*.089,.495,.497,.021,iron)
 box(-5.431,1.379,-3.216,.123,1.14,.111,iron)
 box(-5.431,1.521,-3.28,.511,.609,.195,paint,23)
 box(-5.431,1.521,-3.393,.416,.507,.035,0x423e35)
 m.label(-5.431,1.72,-3.421,.363,.109,'ТЯГА','#eee5d7','#3a3230',PI,'enamel')
 box(-5.431,1.379,-3.451,.193,.109,.089,q===1?iron:0xad2921,10)
 box(-5.431,1.565,-3.434,.129,.058,.072,q===1?0x56ca98:0xff6e1d,-1)
 m.glow(-5.431,1.565,-3.49,.513,q===1?0x56ca98:0xff6226)
 const axis=(j,z,r)=>[-5.027+cos(j*PI/8+q*7.1)*r,.781+sin(j*PI/8+q*7.1)*r,z]
 for(let j=0;j<16;j++){
   m.quad(axis(j,-2.54,.224),axis(j+1,-2.54,.224),axis(j+1,-3.14,.224),axis(j,-3.14,.224),steel,10)
   for(let z of [-2.56,-3.14])m.tri(axis(j,z,.307),axis(j+1,z,.307),axis(0,z,0),j%4===0?paint:iron)
 }
 for(let i=0;i<6;i++)for(let j=0;j<16;j++){
   const z=-2.59-i*.087
   m.beam(axis(j,z,.228),axis(j+1,z,.228),.042,iron)
 }
 // Dual tension lines meet the axle, never the clear pedestrian side.
 for(let k=0;k<2;k++){
   const hook=[shift-2.79+k*.19,.832+k*.072,-1.409]
   m.beam([-4.9,.984,-2.67-k*.11],hook,.058,0x82786b)
   m.beam(hook,[hook[0]+.13,.99,-.92],.086,paint)
 }
 if(q>0&&q<1)for(let k=0;k<17;k++){
   const t=(q*5+k*.347)%1
   const x=shift+3.99+t*1.04,z=-1.24-.4*t
   m.glow(x,.1+.341*sin(PI*t),z,.094*(1-t),0xff8616)
 }
}

// The folded gangway and its control are beside the courtyard exit.
const rescue={
 x:-242,z:-436,
 prepare(ctx){
  const {x,z}=this
  const gap=1.177
  for(const [a,b] of [[-447,x-gap],[x+gap,-99]]){
   for(let i=a;i<b;i+=4){
    const w=min(4,b-i),mid=i+w/2
    ctx.solid(mid,z,w,8.48,6).ground=relief.grade(mid,z)-1.4
   }
  }
  // These boxes sit on terrain. An explicit sixth coordinate describes
  // a suspended obstacle, which is intentionally walkable underneath.
  const part=(u,v,w,d,h)=>Object.assign(ctx.solid(u,v,w,d,h),{ground:relief.grade(u,v)})
  part(x,z,2*gap,7.75,3).rescue=true
  for(let s of [-1,1])part(x+s*gap,z,.086,10,1.128).openRail=true
  part(x,z-4.977,2.38,1.04,.854).rescue=true
  ctx.wall(x-1.621,z-5.156,.602,.693,1.396)
  ctx.spot(x-1.624,z-5.69,'jack','rescue')
  ctx.job(x-1.62,z-5.156,m=>{
   m.box(0,.147,0,.787,.29,.878,0x3c4041,10)
   m.box(0,.78,0,.47,1.092,.571,0x947534,10)
   m.box(0,1.11,0,.609,.652,.638,0xd18c2d)
   m.box(0,1.126,-.33,.464,.514,.052,0x313431,10)
   m.box(0,1.47,0,.677,.098,.71,0x97928a,10)
   m.box(0,1.532,0,.661,.037,.73,0xdcdad4,3)
   m.box(0,1.085,-.413,.051,.056,.197,0x2a2923)
   m.box(0,1.085,-.501,.228,.076,.081,0xd54226)
   m.label(0,1.288,-.359,.441,.125,'ТРАП','#e8d889','#433c30',PI)
   m.label(0,.581,-.291,.405,.218,'МЧС','#f2f1e5','#164c68',PI)
   m.shadow(0,.023,0,1.46,1.419)
   for(let q=0;q<7;q++){
    const P=k=>[k*.128,.063+.631*(k/7)**3,.28*k/7]
    m.beam(P(q),P(q+1),.049,0x181616)
   }
  })
 },
 height(x,z){
   const u=z-this.z
   if(abs(x-this.x)>1.21||abs(u)>6.37)return 0
   const base=relief.grade(this.x,this.z)
   const top=.483+.016*clamp(floor((u+5.025)/2.43),0,3)
   const deck=abs(u)<4.85?base+top:mix(base+(u<0?.488:.543),this.toe(u<0?-1:1),(abs(u)-4.85)/1.52)
   return deck-relief.grade(x,z)
 },
 toe(s){
   return relief.grade(this.x,this.z+s*6.37)+.037
 },
 draw(m,value){
   const smooth=q=>q*q*(3-2*q)
   const {x,z}=this
   m.at(x,z,0,relief.grade(x,z))
   const iron=0x56595b,caution=0xd59131,graphite=0x262a2e
   // Four nested sections, staggered as the travelling beam takes load.
   for(let j=0;j<4;j++){
     const slide=smooth(clamp((value-.083*j)/.751))
     const W=2.402-.077*j,start=-5.025+j*(.08+2.35*slide)
     const h=.531-(3-j)*.016-(1-slide)*.197*j
     m.box(0,h-.097,start+1.231,W,.191,2.526,iron,10)
     if(j===3)m.box(0,h-.031,start+2.538,W,.062,.157,iron,10)
     for(let q=0;q<9;q++){
       m.box(0,h-.013,start+.124+q*.272,W-.136,.03,.239,q%3?0x77797c:0x878686,10)
       for(let s of [-1,1])m.box(s*(W*.5-.161),h+.011,start+.124+q*.272,.195,.017,.154,(j+q)%2?caution:graphite)
     }
     for(const s of [-1,1]){
       const u=(W*.5-.04)*s
       m.box(u,h-.127,start+1.21,.126,.366,2.59,caution,-4)
       m.box(u,h-.307,start+1.21,.193,.054,2.616,iron,-4)
       m.box(u,h+.063,start+1.21,.141,.04,2.615,0xd4d7da,3)
       const pole=(t,k)=>[u,h+.066+1.003*k,start+t+(1-k)*.478*(t-1.22)]
       const k=smooth(clamp((value-.715)/.285))
       for(const t of [.131,1.376,2.33])m.beam(pole(t,0),pole(t,k+.0001),.058,caution)
       for(let f of [.52,1])m.beam(pole(.11,f*k),pole(2.36,f*k),.052,f===1?caution:iron)
     }
   }
   for(let s of [-1,1]){
     const a=s<0?1:smooth(clamp((value-.78)/.22))
     if(a<.003)continue
     const P=(u,t)=>[u,mix(s<0?.488:.543,this.toe(s)-relief.grade(x,z),t),s*(4.85+t*1.52*a)]
     m.quad(P(-1.11,0),P(1.11,0),P(1.11,1),P(-1.11,1),0x6a6e71,10)
     for(let j=0;j<7;j++)m.beam(P(-1.106,j/7),P(1.106,j/7),.033,j%3?graphite:caution)
   }
 }
}
