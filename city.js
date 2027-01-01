'use strict'
const names={museum:'Музей изобразительных искусств',church:'Кафедральный собор',cellar:'Княжеский склеп',tower:'Маяк',market:'Супермаркет «Виктория»',police:'УМВД',hospital:'Поликлиника № 2',school:'Школа искусств им. Чайковского',mall:'ТЦ «Европа»',hall:'Мэрия',bunker:'Музей «Бункер»',lab:'Лаборатория № 13'}
const addresses={museum:'Ленинский проспект, 83',market:'Солнечный бульвар, 1',school:'Эпроновская, 31',mall:'Театральная, 30',hall:'Площадь Победы, 1',police:'Михаила Галковского, 2',church:'Канта, 1',tower:'Октябрьская, 2А',hospital:'Университетская, 1А',bunker:'Университетская, 2А'}
// Centimetre-rounded centres of existing door triggers (not building centroids).
// An inner address uses the parent building's return stack and map position.
// One accessible flat behind each of these street doors. The last field
// selects the original apartment plan and its object, independent of address.
const flatNumbers={train:18,hive:7,bulbs:8,chess:17,stage:8,weave:10,clocks:7,scope:7,cases:5,paint:9,fish:9,boats:16,shells:6,pots:10,preserves:11}
const singleFlats={
 hometrain:['Дом у площади','Угол Ленинского и Черняховского',-437.70,-680.01,'train'],
 homehive:['Дом с пасекой','Черняховского, 32',-201.87,-767.60,'hive'],
 homebulbs:['Дом садовода','Генерала Галицкого, 1/3',-521.11,-518.37,'bulbs'],
 homechess:['Дом шахматиста','Ленинский проспект, 6',-391.28,-509.20,'chess'],
 homestage:['Дом кукольника','Профессора Севастьянова, 21',-228.838,-522.952,'stage'],
 homeweave:['Дом ткачихи','Генерала Соммера, 32–44',-136.85,-550.44,'weave'],
 homeclocks:['Дом часовщика','Больничная, 6',-366.89,-399.18,'clocks'],
 homescope:['Дом наблюдателя','Пролетарская, 5А',-93.41,-335.42,'scope'],
 homecases:['Дом с чемоданами','Московский проспект, 35',-287.13,-222.27,'cases'],
 homepaint:['Дом художника','Московский проспект, 68',203.095,-133.094,'paint'],
 homefish:['Дом с аквариумом','Набережная Генерала Карбышева, 8',195.33,43.08,'fish'],
 homeboats:['Дом у реки','Старопрегольская набережная, 8А',-93.35,126.12,'boats'],
 homeshells:['Дом моряка','Ленинский проспект, 34',-255.81,139.78,'shells'],
 homepots:['Дом с кухней','Октябрьская, 53',157.00,231.51,'pots'],
 homepreserves:['Дом с кладовой','Эпроновская, 15',-8.93,259.55,'preserves']
}
const visits={
 postbox:['Подъезд на Эпроновской','Эпроновская, 33',-16.38,146.99],
 flatsea:['Квартира радиста','Октябрьская, 27',128.02,163.6],
 seam:['Швейная мастерская','Малый переулок, 3',-20.86,193.02],
 shiphome:['Дом у биржи','Ленинский проспект, 85',-184.45,144.71],
 redroom:['Подъезд фотографа','Зарайская, 19',87.48,-228.69],
 plants:['Квартира с оранжереей','Подполковника Иванникова, 10–12',-333,-689.13],
 berth:['Речной вокзал','Октябрьская, 4',53.15,54.28],
 skipper:['«Шкиперская»','Октябрьская, 4А',55.83,69.52],
 sweet:['Кафе · Кондитерская','Октябрьская, 2/3',33.83,23.78],
 stacks:['Библиотека Чехова','Московский проспект, 39',-314.53,-202.05],
 service:['Радиомастерская','Ленинский проспект, 32',-202.72,-227.42],
 keysdesk:['Гостиница «Калининград»','Ленинский проспект, 81',-171.34,-326.59],
 trains:['Северный вокзал','Советский проспект, 2',-532.17,-818.65],
 lecture:['Университет','Университетская, 2',-182.33,-419.75],
 etude:['Кабинет 13',null,'school'],
 beacon:['Фонарный зал',null,'tower'],
 pantry:['Склад и пекарня',null,'market'],
 bureau:['Приёмная',null,'hall'],
 gilding:['Реставрация',null,'cellar'],
 loft:['Чердак макетчика',null,'postbox'],
 ...singleFlats,
 plaza:['ТРЦ «Калининград Плаза»','Ленинский проспект, 30',-194.58,-297.76]
}
const annexes={}
for(const [id,[title,address,at]] of Object.entries(visits)){
 names[id]=title
 addresses[id]=address||addresses[at==='cellar'?'church':at]
 if(!address)annexes[at]=id
}
function openVisits({spots,job,light}){
 for(const [id,[,address,X,Z]] of Object.entries(visits)){
   if(!address)continue
   const door=spots.find(s=>s.kind==='locked'&&Math.abs(s.x-X)<.01&&Math.abs(s.z-Z)<.01)
   if(!door)throw Error('Нет двери у '+address)
   const {x,z,a}=door
   Object.assign(door,{kind:'enter',id,halfDoor:id==='berth'?.86:.61})
   if(id==='berth'||id==='plaza')continue // These entrances carry their own lights.
   job(x,z,m=>{
     m.box(0,2.52,-.23,.56,.11,.68,0x35312d,10)
     m.cushion(0,2.39,.012,.39,.2,.17,0xe29d4c,.055,306)
     m.box(0,2.392,.103,.33,.13,.021,0xffd48e,-1)
     for(let i=-2;i<=2;i++)m.box(i*.072,2.39,.122,.009,.172,.028,0x423c33)
     m.glow(0,2.38,.152,.54,0xffae50)
   },false,a)
   light(x+.56*sin(a),2.24,z+.56*cos(a),3.9,0xec9852)
 }
}
const ringPoints=p=>Array.from({length:p.length/2},(_,i)=>[p[i*2],p[i*2+1]])
function districtContains(p,x,z){
 let hit=false
 for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
  if((p[i+1]>z)!=(p[j+1]>z)&&x<(p[j]-p[i])*(z-p[i+1])/(p[j+1]-p[i+1])+p[i])hit=!hit
 }
 return hit
}
// Rejoin the clipped western edge at the exhibition quay, keeping the
// existing split through the courtyard to the north. Apply once per district.
if(typeof district!=='undefined'){
 const i=district.edge.findIndex((x,i,p)=>x===-347&&p[i+1]===34&&p[i+2]===-350)
 if(i>=0){
  district.edge.splice(i+2,4,-347,26.8,-448,26.8,-448,0,-410,-6)
  district.debris=district.debris.filter(p=>p[0]!==-348.28)
  const bank=district.debris.find(p=>p[0]===-349.55)
  if(bank)bank.splice(0,4,-448,26.8,-448,0,-410,-6)
 }
}
// Two copies taped back to back under an existing enamel street sign.
function streetFlyer(m,id,x=0,y=1.48,z=0,w=.65){
 const i=flyers.indexOf(id),h=1.5*w
 m.box(x,y,z,w+.028,h+.026,.118,0x776752,8)
 for(const side of [-1,1]){
   for(const [u,v] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
     m.point([x+side*(u-.5)*w,y+(.5-v)*h,z+side*.063],0xffffff,293,
       (i%3+.008+.984*u)/3,(floor(i/3)+.011+.978*v)/2)
   for(const k of [-1,1])m.beam([x+k*(w*.5-.091),y+h*.5+.012,z+side*.067],
     [x+k*(w*.5+.012),y+h*.5-.081,z+side*.067],.023,0xbda577)
 }
 m.box(x,y+h*.5+.025,z,w+.058,.035,.16,0xe6e1d7,3)
 if(id!=='stands')return
 // The lost scarf loops round the post, with uneven ends and loose fringe.
 const blue=0x2353ad,white=0xf5efdc
 m.cushion(0,2.095,0,.259,.153,.236,blue,.057)
 for(const s of [-1,1]){
   const strip=(j,k)=>[s*(.064+.026*min(j,13)+.03*sin(j*.47)+k*.071),2.134-j*.053,.114*s+.034*cos(.52*j)]
   const n=s>0?22:17
   for(let j=0;j<n;j++)
    m.quad(strip(j,-1),strip(j,1),strip(j+1,1),strip(j+1,-1),j<2||j%6<3?blue:white)
   for(let j=-5;j<=5;j++)m.beam(strip(n,j/5),strip(n+1.4+.34*sin(j),j/5),.011,j%2?white:blue)
 }
}
function buildCity(){
 const walls=[],spots=[],lights=[],blocks=[],roads=[],water=district.wet,buildings=[],chunks=new Map(),rand=rng(7742),base=new Mesh()
 const iron=0x343b42,ice=0xd8dce2,red=0xb73929,gold=0xffce8f
 const {grade}=relief
 const wall=(x,z,w,d,h=4)=>{
  const box=[x,z,w,d,h]
  box.ground=grade(x,z)
  walls.push(box)
 }
 const spot=(x,z,kind,id,a=0,portal)=>spots.push({x,z,kind,id,a,...(portal?{portal}:{})})
 const light=(x,y,z,r=8,c=gold)=>lights.push([x,y+grade(x,z),z,r,c])
 function absolute(x,z,fn,detail=false,a=0){
  const u=floor(x/22),v=floor(z/22),key=4*(u+128*v)+Number(detail)
  if(!chunks.has(key))chunks.set(key,{id:chunks.size,x:u*22+11,z:v*22+11,detail,tasks:[]})
  const chunk=chunks.get(key)
  chunk.tasks.push(m=>fn(m.at(x,z,a)))
  return chunk
 }
 // Heights are absolute, so a landing can be the base of another flight.
 const steps=[],treads=new Map(),index=(x,z)=>floor(x/10)+floor(z/10)*256
 function stair(x,z,a,left,right,back,front,height,count,landing=0,base=grade(x,z)){
   const c=cos(a),s=sin(a),u=(left+right)*.5,v=(back+front)*.5
   const X=x+c*u+s*v,Z=z-s*u+c*v,r=hypot(right-left,front-back)*.5+.2
   const t={x,z,c,s,left,right,back,front,height,count,landing,base}
   steps.push(t)
   for(let j=floor((Z-r)/10);j<=floor((Z+r)/10);j++)
    for(let i=floor((X-r)/10);i<=floor((X+r)/10);i++){
     const id=i+256*j
     if(!treads.has(id))treads.set(id,[])
     treads.get(id).push(t)
    }
 }
 function stairsAt(x,z){
   const list=treads.get(index(x,z))
   if(!list)return null
   let y=null
   for(const t of list){
     const u=(x-t.x)*t.c-(z-t.z)*t.s,v=(x-t.x)*t.s+(z-t.z)*t.c
     if(u<t.left||u>t.right||v<t.back||v>t.front)continue
     const f=t.count<=1?1:clamp((t.front-v)/(t.front-t.back-t.landing))
     const h=t.base+t.height*(t.count<=1?1:max(1,Math.ceil(f*t.count))/t.count)
     // Wide steps meet the uphill pavement partway across the run.
     // Beyond that seam the exposed surface is the pavement itself.
     if(t.count===1&&h<grade(x,z))continue
     y=y===null?h:max(y,h)
   }
   return y
 }
 // Build a narrow-phase index from the final world-space edges. Unlike
 // footprint boxes these include hand-built quads, deep reveals, side faces
 // and low ledges. Keep them out of the camera and routing broad phase.
 const solids=new Map(),cell=(x,z)=>floor(x/3)+floor(z/3)*1024,empty=[]
 function facadeEdges(v,start,walkable,record){
   for(let j=start;j<v.length;j+=27){
     // A tread is a box of four walls followed by its walking surface.
     if(walkable.has(j)){j+=4*27*2-27;continue}
     const lo=min(v[j+1],v[j+10],v[j+19]),hi=max(v[j+1],v[j+10],v[j+19])
     if(hi-lo<.052||v[j+8]===-3||Math.round(v[j+8])===-2)continue
     // Find the upright edge. Both triangles of a rectangular face share
     // the same 2-D span, so register only the first of a matching pair.
     let a=j,b=j+9,c=j+18
     if(abs(v[a]-v[b])+abs(v[a+2]-v[b+2])>.002){
       if(abs(v[b]-v[c])+abs(v[b+2]-v[c+2])<.002){a=j+9;c=j}
       else if(abs(v[a]-v[c])+abs(v[a+2]-v[c+2])<.002)c=j+9
       else continue
     }
     let x=v[a],z=v[a+2],dx=v[c]-x,dz=v[c+2]-z
     const len=Math.sqrt(dx*dx+dz*dz)
     if(len<.065)continue
     const g=grade(x,z),h=grade(x+dx,z+dz)
     if(lo>max(g,h)+2.64||hi<min(g,h)+.14)continue
     if(dx<0||dx===0&&dz<0){x+=dx;z+=dz;dx=-dx;dz=-dz}
     if(record)record.edges.push(x,z,dx,dz,lo,hi,1/(len*len))
     else indexEdge(x,z,dx,dz,lo,hi,1/(len*len))
   }
 }
 function indexEdge(x,z,dx,dz,lo,hi,inv){
   const L=floor((x-.59)/3),R=floor((x+dx+.59)/3)
   const U=floor((z+min(0,dz)-.59)/3),D=floor((z+max(0,dz)+.59)/3)
   let edge
   for(let X=L;X<=R;X++)for(let Z=U;Z<=D;Z++){
     const u=3*X+1.5-x,w=3*Z+1.5-z,t=clamp((u*dx+w*dz)*inv)
     if(abs(u-t*dx)>2.1||abs(w-t*dz)>2.1)continue
     const id=X+Z*1024
     let list=solids.get(id)
     if(!list)solids.set(id,list=[])
     const prev=list[list.length-1]
     if(prev&&prev.x===x&&prev.z===z&&prev.dx===dx&&prev.dz===dz&&prev.lo===lo&&prev.hi===hi)continue
     edge??={x,z,dx,dz,lo,hi,inv}
     list.push(edge)
   }
 }
 const facesAt=(x,z)=>solids.get(cell(x,z))||empty
 let building=false,civic=false
 function job(x,z,fn,detail=false,a=0,h=grade(x,z)){
   let indexed=false,facade=building,office=civic
   function contact(X,Z,c,s,y,w,d,top,guard){
     if(guard){
       const du=(w>d?c:s)*abs(w-d)*.5,dv=(w>d?-s:c)*abs(w-d)*.5
       const n=walls.length
       lineWall(X-du,Z-dv,X+du,Z+dv,min(w,d),top)
       for(let j=n;j<walls.length;j++)indexWall(walls[j])
     }else stair(X,Z,Math.atan2(s,c),-w/2,w/2,-d/2,d/2,top,1,0,h+y)
   }
   const chunk=absolute(x,z,m=>{
    const i=m.v.length
    m.streetLevel=h
    m.office=office
    if(facade&&!indexed)m.walkable=new Set()
    if(!indexed)m.contact=(u,v,w,d,top,guard)=>{
      const X=m.x+u*m.c+v*m.s,Z=m.z-u*m.s+v*m.c
      if(m.record)m.record.contacts.push([X,Z,m.c,m.s,m.y,w,d,top,guard])
      else contact(X,Z,m.c,m.s,m.y,w,d,top,guard)
    }
    fn(m)
    if(h)for(let j=i+1;j<m.v.length;j+=9)m.v[j]+=h
    if(m.walkable)facadeEdges(m.v,i,m.walkable,m.record)
    m.office=false
    m.walkable=m.streetLevel=m.contact=null
    if(!m.record)indexed=true
   },detail,a)
   // Physics belongs to the main city. A late worker result and a local
   // fallback must never register the same doorstep or facade twice.
   chunk.tasks.at(-1).commit=({contacts,edges})=>{
     if(indexed)return
     for(const args of contacts)contact(...args)
     for(let i=0;i<edges.length;i+=7)indexEdge(edges[i],edges[i+1],edges[i+2],edges[i+3],edges[i+4],edges[i+5],edges[i+6])
     indexed=true
   }
   return chunk
 }
 function projected(x,z,fn,detail=false,a=0){
  absolute(x,z,m=>{
    const start=m.v.length
    fn(m);relief.drape(m,start)
  },detail,a)
 }
 function corners(p,fn,closed=false){
  for(let i=0;i<p.length-(closed?0:2);i+=2){
   let j=(i+2)%p.length,x=p[i],z=p[i+1],u=p[j],v=p[j+1],L=hypot(u-x,v-z)
   if(L>.008)fn(x,z,u,v,L,Math.atan2(z-v,u-x))
  }
 }
 function lineWall(x,z,u,v,th=.085,h=5){
  if(building)th=max(th,.204)
  const n=max(1,Math.ceil(min(abs(u-x),abs(v-z))/.48),Math.ceil(hypot(u-x,v-z)/6))
  // Keep the conservative boxes for indexing and camera queries, with a
  // shared finite segment for exact contact along diagonal kerbs and walls.
  const length=hypot(u-x,v-z)
  const segment=length>.008?{x,z,dx:(u-x)/length,dz:(v-z)/length,length,r:.32+th/2}:null
  for(let i=0;i<n;i++){
   wall(mix(x,u,(i+.5)/n),mix(z,v,(i+.5)/n),abs(x-u)/n+th,abs(z-v)/n+th,h)
   walls[walls.length-1].segment=segment
  }
 }
 function strip(x,z,u,v,fn,length=14,detail=false){
  const l=hypot(u-x,v-z),a=Math.atan2(z-v,u-x),n=Math.ceil(l/length)
  for(let i=0;i<n;i++){
   let k=(i+.5)/n
   projected(mix(x,u,k),mix(z,v,k),m=>fn(m,l/n,i),detail,a)
  }
 }
 function pave(p,y,col,t,size){
  for(let i=0;i<p.length;i+=6)for(let j of [i,i+2,i+4])base.point([p[j],y,p[j+1]],col,t,p[j]/size,p[j+1]/size)
 }
 function floorPoly(p,y,k,t,sz){
  for(let i=2;i<p.length-2;i+=2)pave([p[0],p[1],p[i],p[i+1],p[i+2],p[i+3]],y,k,t,sz)
 }
 base.flat(-200,-1.81,-300,1520,1720,0x40505a,4,5)
 // The Lower Pond has a separate, level water surface.
 base.flat(-14,6.17,-381,88,169,0x40505a,4,5)
 relief.landscape(absolute)
 viaduct.build({job:absolute,grade,wall:(x,z,w,d,h,bottom)=>walls.push([x,z,w,d,h,bottom]),light:(...p)=>lights.push(p)})
 const bridgeNames=['Медовый мост','Деревянный мост','Юбилейный мост','Эстакадный мост']
 district.bridges.slice(0,3).forEach((p,i)=>{
  const start=base.v.length
  floorPoly(p,.036,i===0?0xc2aa94:0x9b9ba0,i===0?8:1,i===0?1.44:4)
  relief.drape(base,start)
  corners(p,(x,z,u,v,l,a)=>{
   strip(x,z,u,v,(m,L)=>m.box(0,-.43,0,L+.03,.9,.16,0x4e5153,23))
  },true)
 })
 const marked=[],baranovaRoads=[]
 let drive
 for(let [t,id,w,p,quay] of district.roads)corners(p,(x,z,u,v)=>{
   // The one-way sett carriageway between City Hall and Clover follows
   // the original service graph. Six metres at the district scale.
   const baranova=t===4&&((x===-478.76&&z===-706.03)||(x===-472.9&&z===-710.76)||(x===-439.31&&z===-738.23))
   const name=district.labels[id],side=t>4
   const width=baranova?3.06:w
   if(viaduct.road(x,z,u,v))return
   roads.push([x,z,u,v,name,t,w])
   if(baranova){
    baranovaRoads.push(roads.at(-1))
    if(x===-472.9)drive=roads.at(-1)
   }
   if(quay)return // Clipped and tiled with the terrain, including the bridge approach.
   if(t<=2)marked.push(roads.at(-1))
   strip(x,z,u,v,(m,L)=>{
     let y=.014+(7-t)*.002
     if(baranova){
       m.flat(0,.028,0,L+.29,width,0x645e5b,2,1.34)
       for(const s of [-1,1]){
         m.flat(0,.032,s*(width/2+.1),L+.1,.2,0xcac1b2,21)
         m.flat(0,.031,s*(width/2-.132),L,.211,0x383435,1)
       }
       return
     }
     if(!side&&t<4){
       // Lower than any road or footpath, so the paving ends at junctions.
       m.flat(0,.011,0,L+.43,w+3.46,0xaba9a4,291,1.14)
     }
     m.flat(0,y,0,L+min(w*.39,.92),w,t>5?0xc5c1b6:t==5?0xdfd5c9:0xa0a3a5,side?(t===5?291:2):1,side?(t===5?1.12:2.45):3.47)
   },19)
 })
 const railPaths=tramPaths()
 layRails(railPaths,projected)
 function bank(x,z,u,v,bridge){
  const midX=(x+u)/2,midZ=(z+v)/2
  const fenced=bridge||x>4&&z>-100&&z<195||!(midX< -28&&midX> -171&&midZ>30)&&[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>districtContains(district.island,midX+i,midZ+j))
  const honey=bridge&&x>-3&&x<25&&abs(z-11)<6
  const dent=honey&&z<10
  // Bow both the load-bearing rails and the decorative detail against
  // the broken headlight. Keep the stone plinth and collision continuous.
  function buckle(m,start){
    if(!dent)return
    const b=m.v
    for(let i=start;i<b.length;i+=9){
      const k=clamp(1-abs(b[i]-bridgeCrash.impact[0])/1.34)
      const force=k*clamp((b[i+1]-.14)/.47)
      b[i+1]-=.32*force
      b[i+2]-=bridgeCrash.bend*force
    }
  }
  lineWall(x,z,u,v,.095,1.08)
  strip(x,z,u,v,(m,L)=>{
   m.box(0,bridge?-.31:-.86,0,L+.02,bridge?.8:2.08,.38,0x777a78,21)
   m.box(0,.19,0,L+.03,.096,.44,ice,3)
   if(fenced){
    const start=m.v.length,pieces=dent&&abs(m.x-bridgeCrash.impact[0])<L/2+1.35?24:1
    for(let i=0;i<pieces;i++){
     const x=L*((i+.5)/pieces-.5)
     for(let y of [.29,.88,1.12])m.box(x,y,0,L/pieces+.02,.056,.076,iron,10)
     m.box(x,1.159,0,L/pieces,.016,.076,ice)
    }
    let n=Math.ceil(L/1.94)
    for(let j=0;j<=n;j++){
     let p=L*(j/n-.5)
     m.box(p,.65,0,.093,1.11,.095,iron)
     m.box(p,1.23,0,.157,.09,.16,iron)
    }
    buckle(m,start)
   }
  },7)
  if(fenced)strip(x,z,u,v,(m,L)=>{
    const start=m.v.length,n=Math.ceil(L/.36),w=L/n
    for(let j=0;j<n;j++){
     const p=-L/2+j*w
     m.box(p,.59,0,.03,.69,.031,iron)
     for(let s of [-1,1]){
      m.beam([p+w*.5,.34,0],[p+w*(.5+.47*s),.857,0],.024,iron)
      if(honey){
       let q=p+w*(.5+.23*s)
       for(let i=0;i<6;i++)m.beam([q+.072*sin(i*PI/3),.764+.071*cos(i*PI/3),0],[q+.072*sin((i+1)*PI/3),.764+.071*cos((i+1)*PI/3),0],.019,iron)
      }
     }
     if(honey){
      m.beam([p,.91,0],[p+w*.5,1.09,0],.027,iron)
      m.beam([p+w,.91,0],[p+w*.5,1.09,0],.027,iron)
      if(j%5==1)m.box(p,.868,.04,.058,.089,.056,0xbc8b52,23)
     }
    }
    buckle(m,start)
  },7,true)
 }
 for(let p of district.coast)corners(p,(x,z,u,v)=>wharf.split(x,z,u,v,bank)||bank(x,z,u,v,false))
 for(let p of district.spans)if(p[0]>-150)corners(p,(x,z,u,v)=>bank(x,z,u,v,true))
 // Timber deck with stone edging, riveted expansion joints and grit against the curbs.
 projected(10.9,10.94,m=>{
  for(let i of [-1,1]){
   m.flat(0,.056,i*3.93,19.5,1.63,0xc1aa96,8,1.22)
   m.box(0,.071,i*3.11,19.4,.123,.16,0xab9c89,21)
   for(let j=0;j<21;j++)m.box(-9.45+j*.935,.063,i*4.43,.94,.06+rand()*.1,.21+.38*rand(),0xddd8de,3)
  }
  for(let x of [-9.48,-4.47,5.78,9.43]){
    m.flat(x,.067,0,.147,9.54,0x4e4a46,23)
    for(let z=-4.5;z<=4.5;z+=.53)m.box(x,.07,z,.043,.019,.045,0x928779)
  }
 })
 function lamp(x,z,a=0,modern=false){
   // A pole must clear every arm of a crossing, including the island paths.
   const clear=(X,Z)=>{
     if(X>-218&&X<-184&&Z>-310&&Z<-294)return false
     const hits=([i,j,u,v,,t,w])=>{
       const dx=u-i,dz=v-j,k=clamp(((X-i)*dx+(Z-j)*dz)/(dx*dx+dz*dz||1))
       return hypot(X-i-k*dx,Z-j-k*dz)<w/2+.39
     }
     if(walks.some(p=>abs((X-p.x)*sin(p.a)+(Z-p.z)*cos(p.a))<(p.lit?3.45:1.85)
       &&abs((X-p.x)*cos(p.a)-(Z-p.z)*sin(p.a))<p.w/2+2.35))return false
     return !paths.some(hits)&&!roadsAt(X,Z).some(hits)&&!railsAt(X,Z).some(hits)&&!spots.some(p=>hypot(X-p.x,Z-p.z)<1.46)
   }
   if(!clear(x,z)){
     let found=false
     for(let r=.7;r<3.6&&!found;r+=.7)for(let k=0;k<12;k++){
       const X=x+r*cos(a+PI+k*PI/6),Z=z-r*sin(a+PI+k*PI/6)
       if(!clear(X,Z)||water.some(p=>districtContains(p,X,Z))||walls.some(([i,j,w,d])=>abs(i-X)<w/2+.42&&abs(j-Z)<d/2+.42))continue
       x=X;z=Z;found=true;break
     }
     if(!found)return
   }
   let h=modern?5.7:4.15,dx=modern?1.32:.76
   wall(x,z,.21,.21,h)
   light(x+dx*cos(a),h-.37,z-dx*sin(a),modern?10:8,modern?0xf9ddbd:gold)
   job(x,z,m=>{
    const zinc=modern?0x767c7c:iron,bronze=0x8e704b
    const foot=streetFoot(m,0,0,.38,.38,grade(x,z))[0]-.012
    m.cone(0,foot,0,.19,.143,.57-foot,iron,8)
    m.cone(0,.57,0,.146,.094,.16,zinc,8)
    m.cone(0,.724,0,.092,.049,h-.62,zinc,8)
    if(modern){
     // Bent galvanized outreach and a shallow sodium bowl.
     m.beam([0,h-.68,0],[.44,h-.099,0],.084,zinc)
     m.beam([.44,h-.099,0],[dx,h+.018,0],.083,zinc)
     m.box(0,.407,.152,.145,.284,.031,0x434847,10)
     for(const y of [.76,.913])m.cone(0,y,0,.098,.097,.063,0xd4cbb2,6)
     m.box(dx,h-.043,0,.687,.112,.306,0x485256,10)
     m.flat(dx,h+.016,0,.631,.275,ice,3)
     m.box(dx,h-.108,0,.531,.04,.259,0xffedcd,-1)
     m.glow(dx,h-.163,0,1.22,0xffdfaa)
    }else{
     // Cast foot, swan neck and a suspended six-sided lantern.
     for(const y of [.079,.57,h-.59,h+.086])m.cone(0,y,0,y<.5?.203:.15,.114,.072,iron,6)
     m.cone(0,h+.155,0,.103,0,.219,bronze,6)
     const arc=[[0,-.52],[.081,-.196],[.27,.048],[.519,.157],[dx,.137],[dx,.019]]
     for(let i=1;i<arc.length;i++)m.beam([arc[i-1][0],h+arc[i-1][1],0],[arc[i][0],h+arc[i][1],0],.059,iron)
     m.beam([0,h-.078,0],[.521,h+.132,0],.033,iron)
     m.cone(dx,h-.43,0,.135,.211,.356,0xffe6bc,6,-1)
     m.cone(dx,h-.473,0,.127,.164,.058,iron,6)
     m.cone(dx,h-.092,0,.268,.067,.175,iron,6)
     m.cone(dx,h-.048,0,.227,.066,.135,ice,6,3)
     for(let i=0;i<6;i++){
      const u=cos(i*PI/3),v=sin(i*PI/3)
      m.beam([dx+.136*u,h-.421,.136*v],[dx+.217*u,h-.077,.217*v],.021,iron)
     }
     m.glow(dx,h-.235,0,1.35,0xffc681)
    }
   },false,a)
 }
 const planted=[],paths=[],tracks=[],roadsAt=roadIndex(roads)
 for(const path of railPaths)for(let i=1;i<path.length;i++){
   const {x,z}=path[i-1],q=path[i]
   tracks.push([x,z,q.x,q.z,'',0,1.76])
 }
 const railsAt=roadIndex(tracks)
 const cloverSteps=(x,z)=>abs(x+439.7)<2&&abs(z+721.6)<2
 function plant(x,z,pad){
   if(cloverSteps(x,z)||stairsAt(x,z)!==null)return false
   if(abs(z+436)<5.3||exchange.clear?.(x,z)||viaduct.contains(x,z,2.4)||abs(z+20.4)<10&&abs(x+46)<24)return false
   function intersects([a,b,u,v,,t,w]){
     const dx=u-a,dz=v-b,f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
     return hypot(x-a-f*dx,z-b-f*dz)<w*.5+(t<4?.76:.36)+pad
   }
   if(pavedCourts.some(p=>districtContains(p,x,z)))return false
   if(paths.some(intersects)||roadsAt(x,z).some(intersects)||railsAt(x,z).some(intersects))return false
   if(planted.some(([a,b,r])=>abs(a-x)<2.7&&hypot(a-x,b-z)<pad+r+.81))return false
   if(district.bridges.some(p=>districtContains(p,x,z)))return false
   planted.push([x,z,pad])
   return true
 }
 // Run the seeded layout once. Reserve its footprint while planning, then
 // replace generic planting and furniture only inside hand-built parks.
 let planning=true
 const europaForecourt=(x,z)=>{
  if(x< -504||x> -457||z< -682||z> -589)return false
  return [district.doors.mall,europaSquareDoor()].some(([u,v,a],i)=>{
    const d=(x-u)*sin(a)+(z-v)*cos(a),side=(x-u)*cos(a)-(z-v)*sin(a)
    return d>-.5&&d<(i?10:13)&&abs(side)<(i?15:6.4)
  })
 }
 const grounds=gardens.survey()
 const landscaped=(x,z)=>exchange.plaza(x,z)||planning&&(castleGround(x,z)||grounds.reserved(x,z)||islandGarden(x,z)||memorialGarden(x,z)||bisonGarden(x,z)||europaForecourt(x,z)||squareGround(x,z))
 const placeholders=new Set()
 function tree(x,z,size=1){
  if(!plant(x,z,.21*size))return
  const seed=floor(rand()*1e6),s=size*.89,radius=.109*s+.027,top=2.05*s+.42
  if(landscaped(x,z)){
    wall(x,z,radius*1.72,radius*1.72,3.8*s)
    placeholders.add(walls[walls.length-1])
    return true
  }
  // Flush cast-iron tree pits only in the paved strip beside the kerb.
  if(roadsAt(x,z).some(([a,b,u,v,,t,w])=>{
    const dx=u-a,dz=v-b,f=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz))
    return t<=3&&hypot(x-a-f*dx,z-b-f*dz)<w*.5+2.32
  }))projected(x,z,m=>{
    const pt=(i,d,h=.044)=>[d*sin(i*PI/16),h,d*cos(i*PI/16)]
    for(let i=0;i<32;i++){
      m.tri([0,.034,0],pt(i,.644,.034),pt(i+1,.644,.034),0x43332a,8)
      for(const [a,b,f,k] of [[.263,.604,.61,0x43403e],[.598,.647,1,0x797573],[.248,.286,1,0x6a6661]]){
        m.quad(pt(i,a),pt(i,b),pt(i+f,b),pt(i+f,a),k)
      }
    }
  },true)
  wall(x,z,radius*1.72,radius*1.72,3.8*s)
  job(x,z,m=>{
   let r=rng(seed),yaw=r()*6.28,spread=.58+r()*.65,k=tint(0x584d45,.77+r()*.35)
   // Tilted sections with a flared root, age cracks and a chalk mark on a few trunks.
   const v=(p,a,e,l)=>[p[0]+l*sin(e)*cos(a),p[1]+l*cos(e),p[2]+l*sin(e)*sin(a)]
   const c1=v([0,0,0],yaw,r()*.117,top*.42),c2=v(c1,yaw+1.67,.02+r()*.14,top*.578)
   const foot=streetFoot(m,0,0,radius*3.76,radius*3.76,grade(x,z))[0]-.012
   let p=[0,foot,0],w=radius*1.88,bark=r()<.17?0xa9a49c:k
   for(let [q,h] of [[[0,.26,0],radius*1.14],[c1,radius],[c2,radius*.79]]){
    const edge=(u,w,i)=>[u[0]+w*cos(yaw+i*.7854),u[1],u[2]+w*sin(yaw+i*.7854)]
    for(let i=0;i<8;i++){
     let ink=tint(bark,.85+.25*sin(i*.7854+yaw)+r()*.12)
     m.quad(edge(p,w,i),edge(p,w,i+1),edge(q,h,i+1),edge(q,h,i),ink,23,.17,(q[1]-p[1])*.57)
    }
    p=q;w=h
   }
   m.shadow(0,.039,0,2.4*s,1.81*s)
   // Forks grow in asymmetric arcs. Offset strips follow the actual limb axis.
   const canopy=rng(seed+1347),bronze=canopy()<.36
   function spray(p,a,e,l){
     const u=canopy()<.5?0:.5,mat=bronze?287:286
     const base=tint(0xefeee9,.72+.45*canopy())
     // Align to the limb and give each tuft its own azimuth.
     const q=v(p,a,e,l),angle=a+canopy()*1.92-.96
     const edge=(b,f)=>[b[0]+l*f*sin(angle),b[1],b[2]-l*f*cos(angle)]
     const point=(b,i,j)=>m.point(edge(b,i-.5),base,mat,u+.5*i,j)
     point(p,0,1);point(p,1,1);point(q,1,0)
     point(p,0,1);point(q,1,0);point(q,0,0)
   }
   function branch(p,a,e,l,w,depth){
    let n=depth==2?4:depth==1?3:2
    for(let i=1;i<=n;i++){
     a+=r()*.77-.385;e+=r()*.47-.278
     let q=v(p,a,e,l/n),h=w*(1-(depth?.58:.93)/(n-i+1))
     if(depth===2){
       const X=-sin(a),Z=cos(a),A=cos(a)*cos(e),B=-sin(e),C=sin(a)*cos(e)
       function side(f,g,b,col,scale=1,dy=0){
         const o=(u,j)=>[u[0]+j*f,u[1]+j*g+dy,u[2]+j*b]
         m.quad(o(p,w*scale),o(p,-w*scale),o(q,-h*scale),o(q,h*scale),col)
       }
       side(X,0,Z,k)
       side(A,B,C,tint(k,.85))
       if(e>.54)side(X,0,Z,0xacb1b8,.79,w*.72)
     }else{
       // A signed tangent times radius fits the same attributes as a
       // shaded vertex. Thin twigs stay continuous as the camera turns.
       const dx=cos(a)*sin(e),dy=cos(e),dz=sin(a)*sin(e)
       const twig=(v,r)=>m.point(v,k,310+r*dz,r*dx,r*dy)
       twig(p,w);twig(p,-w);twig(q,-h)
       twig(p,w);twig(q,-h);twig(q,h)
     }
     if(depth===1&&i>=2){
       spray(q,a,clamp(e+.35*canopy()-.23,-.6,1.52),(.93+canopy()*.99)*s)
       if(i===2)spray(p,a+1.53,e*.58,(1.02+canopy()*.78)*s)
     }
     if(depth&&i>1){
      let dir=i%2?-1:1
      branch(q,a+dir*(.55+r()*1.27),e*(.38+r()*.56)+r()*.88-.29,l*(.29+r()*.29),h*.655,depth-1)
     }
     p=q;w=h
    }
    if(!depth)return
    branch(p,a-.2,e+.12,l*.61,w*.88,depth-1)
   }
   const n=5+floor(3*r())
   for(let j=0;j<n;j++){
    const a=yaw+2.4*j
    branch(j?c2:c1.map((v,i)=>mix(v,c2[i],.58)),a,(.63+r()*.62)*spread, (2.12+r()*2.13)*s,radius*(.31+r()*.27),2)
   }
   branch(c2,yaw-.37,.165,3.86*s,radius*.661,2)
  })
  return true
 }
 function bench(x,z,a=0){
   wall(x,z,abs(cos(a))*1.45+.49,abs(sin(a))*1.45+.49,.77)
   job(x,z,m=>{
    const patina=0x344047,seed=abs(floor(x*131+z*79)),oak=seed%2?0x855539:0x684139
    for(const s of [-.8,.8]){
     const foot=v=>grade(x+s*cos(a)+v*sin(a),z-s*sin(a)+v*cos(a))
     const low=min(foot(-.27),foot(.27),grade(x,z))-grade(x,z)-.024
     const rail=(u,v,w)=>m.beam([s,...u],[s,...v],w,patina)
     for(let side of [-1,1]){
      rail([low,.228*side],[.439,.131*side],.074)
      m.box(s,low+.049,.228*side,.125,.09-low*.2,.136,iron)
     }
     rail([.419,.242],[.419,-.274],.066)
     rail([.39,-.254],[.963,-.374],.055)
     rail([.44,.197],[.655,.227],.044)
     rail([.655,.227],[.722,.145],.046)
     rail([.722,.145],[.73,-.325],.05)
    }
    for(let i=0;i<4;i++){
     const v=.204-i*.137
     m.box(0,.469,v,2.14,.075,.123,tint(oak,1-i*.038),8)
     // Brushed-off seat, with melting snow still caught at the ends.
     for(let side of [-1,1]){
       let u=side*1.065,t=side*(.29+.14*cos(i+seed))
       m.quad([u,.518,v-.061],[u,.518,v+.059],[t,.509,v+.053],[t+side*.139,.51,v-.041],ice,3)
     }
    }
    for(let i=0;i<3;i++){
     const h=.653+i*.133,v=-.26-i*.029
     m.box(0,h,v,2.14,.117,.072,tint(oak,1.12-.086*i),8)
     for(const u of [-.8,.8])m.quad([u-.016,h-.016,v+.037],[u+.016,h-.016,v+.037],[u+.016,h+.016,v+.037],[u-.016,h+.016,v+.037],0xb3a38b)
    }
    m.box(0,.987,-.318,2.131,.021,.075,ice,3)
    if(seed%5===1){
     const u=.49
     m.cone(u,.512,.093,.039,.056,.133,0xae4631,9)
     m.cone(u,.639,.093,.058,.053,.022,0xd5cdb6,9)
     m.flat(-.189,.514,.009,.359,.366,0xd8ceaf)
     m.flat(-.26,.515,-.092,.153,.104,0x585453)
     for(let i=0;i<8;i++)m.flat(-.096,.516,-.101+.03*i,.107,.008,0x56514a)
    }
    m.shadow(0,.04,0,3,1.5)
   },true,a)
 }
 let wreckId=3
 function gate(x,z,w,a){
  const n=wreckId++,bus=n%4===0
  if(bus&&district.blocks.some(([,,,p])=>districtContains(p,x+2.54*sin(a),z+2.54*cos(a))))return
  spot(x+(bus?2.54*sin(a):0),z+(bus?2.54*cos(a):0),'blocked',bus?'bus':'ruins')
  if(bus){
   const X=x+sin(a)*1.02,Z=z+cos(a)*1.02
   lineWall(X-5.55*cos(a),Z+5.55*sin(a),X+5.55*cos(a),Z-5.55*sin(a),2.95,3.2)
   job(X,Z,m=>wreck(m,n),false,a)
  }else if(n%2){
   // A lifted slab rests on the destroyed abutment across the gap.
   // Keep the near lip, both sidewalks and the side view into the cut clear.
   const half=max(4.5,min(9,w*.52))
   // At a bend, the opposite bank may come back into accessible streets.
   // Do not lay a collapsed slab through a shop, a pavement or a player.
   for(let f=-half-1;f<=half+1;f+=.62)for(let d of [-7,-9,-11.8]){
    const i=x+f*cos(a)+d*sin(a),j=z-f*sin(a)+d*cos(a)
    if(districtContains(district.edge,i,j)||district.blocks.some(([,,,p])=>districtContains(p,i,j)))return
   }
   projected(x,z,m=>{
    const r=rng(113*n)
    for(let i=0;i<5;i++){
      const left=-half+2*half*i/5,right=left+2*half/5+.13
      const h=1.94+1.85*r(),d=-8.17-.48*r(),Y=h+r()-.43
      const A=[left,-.77,d-1.6],B=[right,-.87,d-1.6],C=[right,Y,d],D=[left,h,d]
      m.quad(A,B,C,D,0x686668,1,1.4,1.55)
      m.quad(D,C,[right,Y-.14,d-.42],[left,h-.14,d-.42],0xaca298,21)
      m.quad(A,D,[left,h-.14,d-.42],[left,-.92,d-1.95],0x716966,21)
      m.quad(B,C,[right,Y-.14,d-.42],[right,-.92,d-1.95],0x837872,21)
      if(i===2)m.quad([-.08,.09,d-1.12],[.08,.09,d-1.12],[.08,h,d+.09],[-.08,h,d+.09],0xc1bba4)
      for(let j=0;j<4;j++){
        const f=.17+.17*j,x=mix(left,right,f),y=mix(h,Y,f)
        const u=[x-.24,y+.28+r()*.4,d-.24]
        m.beam([x,y-.16,d-.29],u,.067,0x513325,23)
        m.beam(u,[u[0]+.29,u[1]+.17,d-.91],.057,0x553527,23)
      }
    }
    debris(m,0,-8.66,half*2,1.86,n*43+1)
   },false,a)
  }
 }
 const courtWindows=[]
 const walks=pedestrianWalks(roads,tracks,drive)
 roadMarkings(marked,walks,railsAt,projected)
 const afterPlanting=[]
 const ctx={afterPlanting,walks,stair,job,projected,wall,spots,roads,tracks,solid:(...box)=>{walls.push(box);return box},spot,light,tree,bench,lineWall,corners,courtWindows,plant,paths}
 wharf.build(ctx)
 bridgeFittings({...ctx,job:projected})
 december(ctx)
 job(43.4,46.4,galleryRing,true)
 const models={
  church:[-46,-20.4,0,45.9,15.8,cathedral],tower:[43.4,46.4,-1.02,6.45,6.45,lighthouse],
  synagogue:[54,-.74,-1.29,15.8,14,newSynagogue],village:[36.83,38.77,-1.02,11.44,8.52,village],
  savior:[-428,-802,-.92,29,29,savior]
 }
 function footprint(x,z,a,w,d,h){
  let p=[]
  for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(x+cos(a)*i*w/2+sin(a)*j*d/2,z-sin(a)*i*w/2+cos(a)*j*d/2)
  corners(p,(x,z,u,v)=>lineWall(x,z,u,v,.063,h),true)
 }
 building=true
 for(let [osm,k,n,p,t] of district.blocks){
  civic=osm===88259319||osm===1292672725||k==='savior'||k==='mall'
  if(exchange(ctx,osm,k,n,p,t)||leninsky(ctx,osm,k,n,p,t)||october(ctx,osm,k,n,p,t))continue
  if(north(ctx,osm,k,n,p,t)||fish(ctx,osm,k,n,p,t)||port(ctx,osm,k,n,p,t)||centre(ctx,osm,k,n,p,t)||pond(ctx,osm,k,n,p,t)||south(ctx,osm,k,n,p,t)||uptown(ctx,osm,k,n,p,t)||island(ctx,osm,k,n,p,t))continue
  if(east(ctx,osm,k,n,p,t)||square(ctx,osm,k,n,p,t))continue
  if(westend(ctx,osm,k,n,p,t)||lowbank(ctx,osm,k,n,p,t)||midway(ctx,osm,k,n,p,t))continue
  if(k=='column')continue
  if(k in models){
    let [x,z,a,w,d,model]=models[k];job(x,z,model,false,a);footprint(x,z,a,w,d,16)
    if(k==='savior'){
     for(const s of [-1,1])for(const [d,h] of [[16.1,5.19],[20.656,3.6],[24.492,2.04]])
      light(x+s*11.82*cos(a)+d*sin(a),h,z-s*11.82*sin(a)+d*cos(a),6.8,0xffdb9e)
    }
    if(k=='church'){
     spots.push({x:-33,z:-11.63,kind:'enter',id:k,a:0,portal:'south'})
     spots.push({x:-69.41,z:-20.4,kind:'enter',id:k,a:-PI/2,portal:'west'})
     light(-33,2.77,-11,6.3);light(-70.2,2.92,-20.4,5.5,0xf2bc82)
     for(let q of [-66,-55,-45,-26])light(q,.4,-11.1,7,0xf0af6c)
    }
    if(k=='tower'){
     // The 6.45 m footprint used to let the lens inside a 7.86 m shell.
     // Use the actual lower ring plus the flat entrance rather than a square.
     const edge=i=>[x+3.976*sin(i*PI/10+a),z+3.976*cos(i*PI/10+a)]
     for(let i=0;i<20;i++)lineWall(...edge(i),...edge(i+1),.072,12)
     lineWall(x+4.09*sin(a)-1.87*cos(a),z+4.09*cos(a)+1.87*sin(a),x+4.09*sin(a)+1.87*cos(a),z+4.09*cos(a)-1.87*sin(a),.07,5.91)
     spot(x+sin(a)*4.68,z+cos(a)*4.68,'enter','tower',a)
     light(x,15,z,16,0xffa451);light(x+sin(a)*5,2.37,z+cos(a)*5,6.54)
    }
    if(k=='synagogue'){spot(x+sin(a)*7.94,z+cos(a)*7.94,'locked',null,a);light(45,2,1,7)}
   }else urbanBlock(ctx,osm,k,n,p,t,district.doors[k])
 }
 building=civic=false
 openVisits(ctx)
 if(typeof kantIsland=="function")kantIsland(ctx)
 houseOfSoviets(ctx);maritimeWalk(ctx);littleCitizens(ctx)
 museumCourt(ctx)
 victorySquare(ctx)
 // Rounded seating follows the south-eastern corner of the island.
 for(let i=0;i<9;i++){
   let a=i*.21
   bench(-7+7*sin(a),23+6*cos(a),a)
 }
 for(let q of [-22,-42,-79,-105,-132,-158])bench(q,25+q*.029,PI)
 for(let [x,z] of [[-3,5.5],[-3,16.3],[21.5,6.4],[21.47,15.38],[-10,16],[-13,4],[-28,11],[-30,-1.35],[-46,-6],[-54,1.44],[-69,-6],[-77,-11]])lamp(x,z,z>10?PI/2:-PI/2)
 // Walkways are broken up by the old masonry strip and slabs beside the cathedral.
 for(let j=0;j<20;j++)job(-68+2.25*j,-10.65,m=>{
    m.flat(0,.043,0,2.18,1.22,0x9e9589,21)
 })
 const phones=[[-9,7,'Остров Канта'],[47,36,'Рыбная деревня'],[-178,-137,'Эстакадный мост'],[-180,-379,'Университетская'],[-497,-748,'Площадь Победы'],[30,-117,'Московский проспект'],[6,145,'Эпроновская'],[117.35,61,'Солнечный бульвар'],[-442,-682,'Черняховского'],[-183.65,-286.5,'Ленинский проспект'],[-310,-602,'Иванникова']]
 for(let [x,z,id] of phones){wall(x,z,1.12,.65,2.27);spot(x,z+.34,'phone',id);light(x,2.08,z+.34,4.6,0xffac7c)}
 if(typeof backyards=='function')backyards(ctx)
 streetDetails(ctx)
 wall(120.3,69.72,.84,.84,1.94) // snow keeper
 {
   const {x,z,a,at}=bridgeCrash
   footprint(x,z,a,1.91,4.57,1.45)
   const [rx,rz]=at(.663,2.52),[fx,fz]=at(-.58,-2.76)
   light(rx,.74,rz,4.35,0xd62012);light(fx,.596,fz,5.48,0xe3bc86)
   spot(...at(-1.02,-.48),'paper','car',a-PI/2)
   projected(x,z,m=>{
     // The back wheels slide sideways on the approach. Broken amber and
     // clear fragments fan out between the cast curb and the front apron.
     for(const side of [-1,1]){
       const track=(t,w)=>[side*.812+w+1.58*t*t,.063,1.38+4.4*t]
       for(let j=0;j<20;j++){
         const l=j/20,r=(j+1)/20
         m.quad(track(l,-.09),track(r,-.09),track(r,.09),track(l,.09),tint(0x736962,1+l*.42),1)
       }
     }
     const next=rng(613)
     for(let j=0;j<36;j++){
       const u=-.98+1.36*next(),v=-2.34-.72*next(),w=.021+.082*next()
       if(at(u,v)[1]<6.27)continue
       m.tri([u,.071,v],[u+w,.087,v+.03],[u+.023,.072,v+w],j%4?0xbbc5c6:0xdb8031,10)
     }
   },false,a)
 }
 for(let [x,z,id] of [[-56,19,'kant'],[-468,-740,'star'],[-99,-202,'castle'],[72,96,'boat']]){
  spot(x,z+.17,'paper',id);wall(x,z,1.01,.31,1.72)
  if(id==='boat')light(x,2.12,z-.63,4.35,0xfbc88d)
  job(x,z,m=>{
   m.y=(victoryLevel(x,z)??grade(x,z))-grade(x,z)
   m.box(0,.91,0,.94,1.82,.22,0x574738,8)
  for(let s of [-1,1])m.quad([-.4*s,.58,s*.12],[.4*s,.58,s*.12],[.4*s,1.74,s*.12],[-.4*s,1.74,s*.12],0xfbe9d2,atlas.paper?atlas.paper(id):13)
   m.box(0,1.87,0,1.24,.15,.43,ice,3)
   if(id==='boat'){
     // Shell of a ticket kiosk, carrying the two last posters. The
     // closed hatch faces the gangway, the poster faces both paths.
     for(const side of [-1,1]){
       const d=side*.16
       m.box(0,1.799,d,1.21,.074,.163,0x2a474b)
       m.box(0,1.757,side*.213,.8,.034,.052,0xfcd495,-1)
       m.glow(0,1.74,side*.257,.59,0x987747)
       m.box(0,.325,d,1.12,.071,.172,0x2c363a)
       m.label(0,.213,d,.9,.156,'КАССА  № 2','#e1e2d6','#224446',side>0?0:PI,'enamel')
       m.box(side*.485,1.036,0,.066,1.424,.292,0x254849)
     }
   }
  })
 }
 for(let [x,z,id] of [[37.4,.21,'tram'],[25.2,15.35,'lightbox'],[-197.2,-420.4,'medic'],[-187.3,-162.48,'plate'],[-62,-139.8,'letter']])spot(x,z,'paper',id)
 // One record and one map mark, even when the object has several usable faces.
 const reaches={
   // Follow the sides of the duplicate, including the handprint on
   // the rear window. Keep the two bumper readings as well.
   plate:[[-186.607,-167.266],[-187,-165],
     ...[-.86,.86].flatMap(x=>[-1.42,0,1.42].map(z=>
       [-187+x*cos(2.97)+z*sin(2.97),-165+z*cos(2.97)-x*sin(2.97)]))],
   tram:[[36.36,-1.98],[38.27,-1.98]],
   medic:[[-195.5,-421.47],[-195.5,-419.33],[-193.26,-421.47],[-193.26,-419.33]]
 }
 for(const s of spots){
  if(s.kind==='paper'&&reaches[s.id])s.faces=reaches[s.id]
  if(s.kind==='enter'&&(s.id==='tower'||s.id==='church')){
   // The double doors are 2.39 m across. Both leaves, not only the centre
   // of the arch, can be reached from a diagonal approach.
   s.halfDoor=1.195
  }
 }
 for(let [x,z,text,flyer] of [[-2.6,7,'ОСТРОВ КАНТА','stands'],[22.5,14.8,'РЫБНАЯ ДЕРЕВНЯ'],[-176,-164,'ЛЕНИНСКИЙ ПР-Т'],[16,-122,'МОСКОВСКИЙ ПР-Т','robot'],[-488,-700,'ПЛОЩАДЬ ПОБЕДЫ','twice'],[-184,-379,'УЛ. УНИВЕРСИТЕТСКАЯ','coastTrip'],
 [126,54,'СОЛНЕЧНЫЙ БУЛЬВАР'],[-320,-663,'УЛ. ГАЛКОВСКОГО'],[5,148,'ЭПРОНОВСКАЯ УЛ.'],[58,49,'ОКТЯБРЬСКАЯ УЛ.','shaving']]){
  job(x,z,m=>{m.box(0,1.4,0,.09,2.8,.09,iron);for(let a of [0,PI])m.label(0,2.48,.06*cos(a),3.72,.58,text,'#f8f6df','#254061',a)})
  if(flyer){
    spot(x,z,'notice',flyer)
    wall(x,z,.43,.14,2.1)
    if(!['twice','coastTrip'].includes(flyer))job(x,z,m=>streetFlyer(m,flyer))
  }
 }
 // Expose basement masonry wherever an outline crosses a fracture. Its
 // upper edge sits just inside the plinth, clear of the street texture.
 const seams=[...district.debris,[-447,-436,-238,-436],[-210,-436,-99,-436]]
 const faults=[]
 for(const p of seams)corners(p,(x,z,u,v,L)=>faults.push([x,z,u,v,null,null,0,L]))
 const cuts=roadIndex(faults)
 for(const [,,,p] of district.blocks)corners(p,(x,z,u,v,L,a)=>{
   const n=Math.ceil(L/5)
   for(let i=0;i<n;i++){
     const X=mix(x,u,(i+.5)/n),Z=mix(z,v,(i+.5)/n)
     if(!cuts(X,Z).some(([x,z,u,v,,,w,l])=>{
       const f=clamp(((X-x)*(u-x)+(Z-z)*(v-z))/(l*l))
       return hypot(X-mix(x,u,f),Z-mix(z,v,f))<9.86
     }))continue
     const d=L/n*.5+.013
     const h=t=>grade(X+t*cos(a),Z-t*sin(a))
     const left=h(-d),right=h(d)
     job(X,Z,m=>{
       for(const [y,b,c,t] of [[-.054,-.67,0x534d48,21],[-.67,-3.39,0x533935,7],[-3.39,-13.6,0x241e20,21]])
        m.quad([-d,left+y,.027],[d,right+y,.027],[d,right+b,.027],[-d,left+b,.027],c,t,d*.9,(y-b)*.51)
     },false,a,0)
   }
 },true)
 crossTown(ctx)
 // Seal the entire ring. Only draw broken paving on exposed land.
 corners(district.edge,(x,z,u,v,L,a)=>{
   lineWall(x,z,u,v,1.06,5.2)
 },true)
 for(const part of district.debris)corners(part,(x,z,u,v,L,a)=>{
   rift(ctx,x,z,u,v,a)
   if(x<=-410&&z>=-6) return
   for(let [i,j,h,b,name,t,w] of roads){
    if(t>3)continue
    let d=(u-x)*(b-j)-(h-i)*(v-z),k=((i-x)*(b-j)-(h-i)*(j-z))/d,r=((i-x)*(v-z)-(u-x)*(j-z))/d
    if(!d||k<0||k>1||r<0||r>1)continue
    let q=mix(x,u,k)+sin(a)*.69,o=mix(z,v,k)+cos(a)*.69
    if(!spots.some(s=>s.kind=='blocked'&&hypot(s.x-q,s.z-o)<13))gate(q,o,max(9,w*2),a)
   }
 })
 const safe=(x,z)=>abs(x+51)<19&&abs(z+221)<43||cloverSteps(x,z)||abs(z+436)<5.3||exchange.clear?.(x,z)||viaduct.contains(x,z,2.4)||abs(x+299)<3.54&&abs(z+702)<4.15||abs(x+194)<4.21&&abs(z+420)<2||abs(x-117)<7&&abs(z-68)<6||abs(x-73)<5.2&&abs(z-88)<6||abs(x-16)<6&&abs(z-167)<7||abs(x+269)<8&&abs(z+447)<9||abs(x+453)<10&&abs(z+609)<9||abs(x-passageX)<9&&abs(z-passageZ)<9||abs(x+148)<35&&abs(z+135)<9||abs(z+391)<5&&abs(x+167)<6||abs(z+20.4)<10&&abs(x+46)<24||abs(x+480)<19&&abs(z+744)<17||spots.some(p=>hypot(p.x-x,p.z-z)<2.57)
 for(let [x,z] of district.trees)if(!safe(x,z))tree(x,z,.92+rand()*.82)
 for(let x=-15;x>-77;x-=7)for(let s of [-1,1]){let z=10.4+(x+9)*.261+s*6.92;if(!safe(x,z))tree(x,z,1.51+rand()*.68)}
 // Street lighting, neighbour wires, light pools and silhouettes are resampled at metre intervals.
 const parked=[[114.84,67.8,2.19],[106.4,73.84,-.95],[-187,-165,2.97],[-186.3,-258,-.202],[-185.1,-264,-.202],[-311,-500,.73],[-320,-511,.73],[54,41,.65],[88,90,.32],[106,139,.28],...bridgeCars.map(({x,z,a})=>[x,z,a]),[15,-156,1.62],[-79,-162,1.4],[-88,-147,1.59],[-482,-707,2.74],[-310,-716,1.23],europaParkingBay(),[-89,73,-1.58]]
 let poles=[]
 for(let [x,z,u,v,name,t,w] of roads){
  if(t>3||!name)continue
  let L=hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
  for(let i=0;i<L;i+=18){
    let X=mix(x,u,i/L),Z=mix(z,v,i/L)
    if(poles.some(p=>hypot(X-p[0],Z-p[1])<14))continue
    let s=poles.length%2?1:-1,q=X+sin(a)*s*(w*.5+.29),b=Z+cos(a)*s*(w*.5+.29)
    if(safe(q,b))continue
    poles.push([X,Z])
    // The wooden bridge already has cast lanterns at both edges. Keep the
    // generic light placement out of those spans and the parked cars.
    if(abs(q-27.12)<8.7&&abs(b+80.6)<22)continue
    if(parked.some(([x,z,a])=>abs((q-x)*cos(a)-(b-z)*sin(a))<1.38&&abs((q-x)*sin(a)+(b-z)*cos(a))<2.71))continue
    lamp(q,b,a+s*PI/2,true)
  }
 }
 let vehicle=0
 const letters='АВЕКМНОРСТУХ'
 for(let [x,z,a] of parked){
  const n=++vehicle,plate=x===-187?'К 013 КТ  39':letters[n*7%12]+' '+(100+(267+n*193)%900)+' '+letters[(n*5+3)%12]+letters[(n*11+8)%12]+'  39'
  // Keep the double and the rear-window print on the original saloon.
  const donor=bridgeCars.find(c=>c.x===x&&c.z===z)
  const shape=donor?.shape??[9,5,-1,6,7,1,8,5,3,4,null,null,2,8,5,6,9,1,-1][n-1]
  const color=[0x777e81,0xa19986,0x593330,0x222632,0x486074,0xb4b6bd,0x2a292c,0x3e6573,0x813832,0x99a6b0,0x414c63,0x8c8854,0x657275,0x4c3235,0x24404b,0x302d33,0x736c74,0x553535,0x4b6172][n-1]
  const [width,length,,,,height]=shape<0?[.931,2.29,0,0,0,1.47]:coachwork[shape]
  if(donor){
    const nose=(coachwork[shape][6]-length)*.5
    spot(x-.428*cos(a)+nose*sin(a),z+.428*sin(a)+nose*cos(a),'battery',donor.id,a)
  }
  footprint(x,z,a,2*width+.082,2*length+.12,height)
  job(x,z,m=>{
   if(shape<0){sedan(m,false,0,color,plate);m.shadow(0,.064,0,3.43,6.78)}
   else winterCar(m,shape,color,plate,null,!!donor)
   if(donor)donorHood(m,shape,color)
  },false,a)
 }
 streetFurniture({...ctx,roads},true)
 // Index active collision segments instead of scanning the city every frame.
 const table=new Map()
 function indexWall(b){
   let [x,z,w,d]=b
   for(let j=floor((z-d*.5-6)/10);j<=floor((z+d*.5+6)/10);j++)for(let i=floor((x-w*.5-6)/10);i<=floor((x+w*.5+6)/10);i++){
    let id=i+256*j;if(!table.has(id))table.set(id,[]);table.get(id).push(b)
   }
 }
 for(const b of walls)indexWall(b)
 const nearby=(x,z)=>table.get(index(x,z))||[]

 ctx.landscaped=(x,z)=>landscaped(x,z)||x>-220&&x<-184&&z>-314&&z<-295
 // Keep seeded courtyard choices tied to the survey, independent of
 // how densely each curve is tessellated. Fit masts after the furniture.
 const surveyTracks=[]
 for(const line of district.rail)corners(line,(x,z,u,v)=>surveyTracks.push([x,z,u,v,'',0,1.76]))
 const gardenPlan={...ctx,tracks:surveyTracks}
 const {additions,clues,fixtures}=gardens(gardenPlan,nearby,safe)
 ctx.parking=gardenPlan.parking
 for(const list of [planted,additions])for(let i=list.length-1;i>=0;i--)
   if(landscaped(list[i][0],list[i][1]))list.splice(i,1)
 for(let i=walls.length-1;i>=0;i--)if(placeholders.has(walls[i]))walls.splice(i,1)
 // Keep the original survey widths during seeded planting.
 for(const seg of baranovaRoads)seg[6]=3.06
 planning=false
 for(const fit of afterPlanting)fit()
 castleHill(ctx)
 fightingBison(ctx)
 const memorialHeight=motherRussia(ctx)
 exchange.square(ctx)
 islandWalk(ctx,nearby)
 winterStreets({...ctx,job:projected,roads,near:roadsAt,railsAt})
 table.clear()
 for(const b of walls)indexWall(b)
 let indexed=walls.length
 grounds.install(ctx,nearby,safe,()=>{
   for(;indexed<walls.length;indexed++)indexWall(walls[indexed])
 })
 tramWires({railPaths,absolute,nearby,roadsAt,railsAt,safe,post(x,z,h){
   wall(x,z,.173,.173,h)
   indexWall(walls.at(-1))
 }})
 // Shoe contacts use the actual horizontal tops. Keep the existing
 // collision heights for movement, overhead clearance and routing.
 function treadAt(x,z,y){
  const h=viaduct.tread(x,z,y)??stairsAt(x,z)??victoryLevel(x,z)??exchange.level(x,z,true)
  if(h!==null)return h
  const b=bunkerLevel(x,z,true)
  return b?grade(x,z)+b:null
 }
 function surface(x,z,y=0){
  const upper=viaduct.height(x,z,y)
  return upper??stairsAt(x,z)??victoryLevel(x,z)??memorialHeight(x,z)??exchange.level?.(x,z)??wharf.level(x,z)??(grade(x,z)+bunkerLevel(x,z))
 }
 function locate(x,z,y=0){
  const upper=viaduct.height(x,z,y)
  if(upper!==null)return ['Эстакадный мост',2,upper+.01]
  const step=stairsAt(x,z)??victoryLevel(x,z)??memorialHeight(x,z)
  if(step!==null)return ['',2,step+.024]
  const bourse=exchange.level?.(x,z)
  if(bourse!=null)return ['Биржа',2,bourse+.024]
  const pier=wharf.level(x,z)
  if(pier!==null)return ['Причал № 2',3,pier+.027]
  const g=grade(x,z)
  let level=bunkerLevel(x,z)
  if(level)return ['Музей «Бункер»',2,g+level+.026]
  const bridge=district.bridges.findIndex((p,i)=>i<3&&districtContains(p,x,z))
  if(bridge!=-1)return [bridgeNames[bridge],bridge===1?1:2,g+.06]
  let best=9,name='',surface=0
  for(let [i,j,u,v,label,t,w] of roadsAt(x,z)){
   if(abs(i-x)>abs(u-i)+9||abs(j-z)>abs(v-j)+9)continue
   let dx=u-i,dz=v-j,k=clamp(((x-i)*dx+(z-j)*dz)/(dx*dx+dz*dz))
   let d=hypot(i+k*dx-x,j+k*dz-z)-w/2
   if(d<best&&label){best=d;name=label}
   if(d<0)surface=t<=4?1:2
  }
  if(districtContains(district.island,x,z))name='Остров Канта'
  else if(x>19&&x<94&&z>-31&&z<111)name='Рыбная деревня'
  else if(hypot(x+480,z+744)<47)name='Площадь Победы'
  return [name,surface,g+.029]
 }
 return {entryGates:ctx.entryGates,walks,fixtures,walls,additions,clues,steps,stairsAt,treadAt,spots,lights,phones,planted,paths,tracks,blocks,roads,water,buildings,courtWindows,chunks:[...chunks.values()],base,nearby,facesAt,locate,surface,grade}
}

function wayUnit(x,z){
 const L=hypot(x,z)
 return [x/L,z/L]
}
const wayDir=(p,q)=>wayUnit(q[0]-p[0],q[1]-p[1])
const wayMove=(p,[u,v],r)=>[p[0]+u*r,p[1]+v*r]

// The map is compressed, but the rail heads and the tram are full width.
// Keep the two running lines apart where their surveyed spacing drops below
// the gauge. Carry adjusted endpoints through the joins between OSM ways.
function tramPaths(){
 const links=new Map(),ways=district.rail.map(ringPoints)
 for(const line of ways)for(const p of [line[0],line.at(-1)]){
   const key=p.join()
   if(!links.has(key))links.set(key,[])
   links.get(key).push(p)
 }
 function shift(p,x,z){
   for(const q of links.get(p.join())||[p]){q[0]=x;q[1]=z}
 }
 // Use the west track through the parked car as the reference. On the
 // bridge centre both tracks between the kerbs. On Chernyakhovskogo the
 // south track determines the return line.
 function parallel(start,other,offset){
   const path=ways.find(p=>p[0][0]===start),back=ways.find(p=>p[0][0]===other)
   if(!path||!back)return
   const result=path.map((p,i)=>{
     const [u,v]=wayDir(path[max(0,i-1)],path[min(i+1,path.length-1)])
     const normal=[v,-u],d=offset(p)
     return [wayMove(p,normal,d),wayMove(p,normal,d+1.62)]
   })
   for(const [line,k] of [[path,0],[back,1]]){
     const pts=result.map(pair=>pair[k])
     if(k)pts.reverse()
     shift(line[0],...pts[0]);shift(line.at(-1),...pts.at(-1))
     line.splice(1,line.length-2,...pts.slice(1,-1))
   }
 }
 parallel(28.44,172.52,([x,z])=>-.58*clamp((-z-32)/20)-.38*clamp((z-10)/20))
 parallel(-459.22,-99.22,()=>-.38)
 // Both banks of the raised deck use its own cross section and tangent.
 const streets=[]
 for(const line of ways){
   const start=viaduct.railEnd(...line[0]),end=viaduct.railEnd(...line.at(-1))
   if(start&&end)continue
   if(start)line.splice(0,1,...start)
   if(end)line.splice(-1,1,...end.reverse())
   // A siding may branch from an interior survey point.
   let from=0
   for(let i=1;i<line.length;i++)if(i===line.length-1||links.has(line[i].join())){
     streets.push(line.slice(from,i+1))
     from=i
   }
 }
 const {paths,ends}=joinedWays(streets)
 // At a turnout all three rail ends must share a tangent. Use the
 // incoming leg opposite the two diverging branches as the common axis.
 for(const [key,list] of ends){
   if(list.length!==3)continue
   const legs=list.map(line=>line[0].join()===key?line:line.slice().reverse())
   const directions=legs.map(([a,b])=>wayDir(a,b))
   const dot=([x,z],[u,v])=>x*u+z*v
   const axis=directions.find(d=>directions.every(e=>d===e||dot(d,e)<0))
   if(!axis)continue
   for(const path of paths)for(const start of [true,false]){
     const p=path.at(start?0:-1),q=path.at(start?1:-2)
     if(p.join()!==key)continue
     const sign=Math.sign(dot(axis,wayDir(p,q))),d=min(2.4,.28*hypot(p[0]-q[0],p[1]-q[1]))
     path.splice(start?1:-1,0,wayMove(p,axis,d*sign))
   }
 }
 return paths.map(path=>roundWay(path))
}

function joinedWays(streets){
 // Remove artificial cuts between ways, keeping the points at switches.
 const ends=new Map()
 for(const line of streets)for(const p of [line[0],line.at(-1)]){
   const key=p.join()
   if(!ends.has(key))ends.set(key,[])
   ends.get(key).push(line)
 }
 const paths=[],used=new Set()
 for(const line of streets){
   if(used.has(line))continue
   used.add(line)
   const path=line.slice()
   for(let j=0;j<2;j++){
     path.reverse()
     for(;;){
       const end=path.at(-1).join(),list=ends.get(end)
       const next=list.length===2&&list.find(q=>!used.has(q))
       if(!next)break
       used.add(next)
       path.push(...(next[0].join()===end?next:next.slice().reverse()).slice(1))
     }
   }
   paths.push(path)
 }
 return {paths,ends}
}

function roundWay(path,deviation=Infinity){
 const blend=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
 // A quadratic fillet starts and ends tangent to its straights. Sample
 // by change of heading and reuse the exact same cross section at seams.
 const points=[]
 function add([x,z],[u,v]){points.push({x,z,nx:v,nz:-u})}
 add(path[0],wayDir(path[0],path[1]))
 for(let i=1;i<path.length-1;i++){
   const a=path[i-1],b=path[i],c=path[i+1],u=wayDir(a,b),v=wayDir(b,c)
   const angle=Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1))
   const trim=min((i===1?.96:.48)*hypot(a[0]-b[0],a[1]-b[1]),
     (i===path.length-2?.96:.48)*hypot(c[0]-b[0],c[1]-b[1]),max(.5,angle*29),2*deviation/sin(angle/2))
   const l=wayMove(b,u,-trim),r=wayMove(b,v,trim),n=Math.ceil(angle/.032)
   if(n<2){add(b,wayUnit(u[0]+v[0],u[1]+v[1]));continue}
   for(let j=0;j<=n;j++){
     const t=j/n
     add(blend(blend(l,b,t),blend(b,r,t),t),wayUnit(...blend(u,v,t)))
   }
 }
 add(path.at(-1),wayDir(path.at(-2),path.at(-1)))
 return points
}
function layRails(paths,projected){
 for(const path of paths)for(let i=1;i<path.length;i++){
   const p=path[i-1],q=path[i],n=Math.ceil(hypot(q.x-p.x,q.z-p.z)/13)
   const at=(t,d,y)=>[mix(p.x+d*p.nx,q.x+d*q.nx,t),y,mix(p.z+d*p.nz,q.z+d*q.nz,t)]
   for(let j=0;j<n;j++){
     const a=j/n,b=(j+1)/n
     projected(mix(p.x,q.x,(a+b)/2),mix(p.z,q.z,(a+b)/2),m=>{
       m.at()
       function ribbon(d,D,h,H,k,t=0){
         m.quad(at(a,d,h),at(b,d,h),at(b,D,H),at(a,D,H),k,t)
       }
       // Cover the sliver of sidewalk paving between divided asphalt strips.
       ribbon(-1.48,1.48,.0185,.0185,0xa0a3a5,1)
       for(const s of [-1,1]){
         const d=s*.535
         ribbon(d-.08,d+.08,.046,.046,0x35312d,10)
         ribbon(d-.032,d+.032,.056,.056,0xb4babc)
         for(const side of [-.032,.032])ribbon(d+side,d+side,.046,.056,0x797a79)
       }
     })
   }
 }
}

// Straight spans between fixed hangers. The rail mesh follows every terrain
// triangle, but neither a tile boundary nor a grade change can bend a wire.
function tramWires({railPaths,absolute,nearby,roadsAt,railsAt,safe,post}){
 const {grade}=relief,iron=0x343b42,anchors=new Map(),poles=[]
 function anchor(x,z,a){
   const key=x+','+z
   if(!anchors.has(key))anchors.set(key,{x,z,a,y:grade(x,z)+5.75,drop:.39})
   return anchors.get(key)
 }
 function span(p,q){
   const x=(p.x+q.x)/2,z=(p.z+q.z)/2
   absolute(x,z,m=>{
     for(const i of [0,1])m.beam([p.x-x,p.y-i*p.drop,p.z-z],[q.x-x,q.y-i*q.drop,q.z-z],.03,iron)
   })
 }
 function run(p,q){
   const a=Math.atan2(p.z-q.z,q.x-p.x),n=Math.ceil(hypot(q.x-p.x,q.z-p.z)/24)
   let prev=p.portal?p:anchor(p.x,p.z,a)
   for(let i=1;i<=n;i++){
     const next=i===n?(q.portal?q:anchor(q.x,q.z,a)):anchor(mix(p.x,q.x,i/n),mix(p.z,q.z,i/n),a)
     span(prev,next)
     prev=next
   }
 }
 // Simplify dense OSM bends within the width of the collector shoe.
 function route(points,i,j){
   const p=points[i],q=points[j],dx=q.x-p.x,dz=q.z-p.z
   let split=0,worst=.32
   for(let k=i+1;k<j;k++){
     const {x,z}=points[k],t=clamp(((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz))
     const d=hypot(x-p.x-t*dx,z-p.z-t*dz)
     if(d>worst){worst=d;split=k}
   }
   if(split){route(points,i,split);route(points,split,j);return}
   // Meet the torn ends modelled in crossTown on both lips of the cut.
   if((p.z+436)*(q.z+436)<0){
     const lip=s=>({x:mix(p.x,q.x,(-436+s*3.41-p.z)/dz),z:-436+s*3.41})
     const s=Math.sign(p.z+436)
     run(p,lip(s));run(lip(-s),q)
   }else run(p,q)
 }
 for(const line of railPaths){
   const points=line.slice()
   for(const i of [0,points.length-1]){
     const p=points[i],end=viaduct.wireAnchor(p.x,p.z)
     if(end)points[i]=end
   }
   route(points,0,points.length-1)
 }
 function clear(x,z){
   for(const [i,j,u,v,,,w] of roadsAt(x,z).concat(railsAt(x,z))){
     const dx=u-i,dz=v-j,k=clamp(((x-i)*dx+(z-j)*dz)/(dx*dx+dz*dz))
     if(hypot(x-i-k*dx,z-j-k*dz)<w/2+.42)return false
   }
   return !nearby(x,z).some(([i,j,w,d])=>abs(i-x)<w/2+.68&&abs(j-z)<d/2+.68)
     &&!safe(x,z)&&!district.wet.some(p=>districtContains(p,x,z))
 }
 function support({x,z,a},h){
   function mast(u,v){
     const pole={x:u,z:v,top:h+.8}
     poles.push(pole)
     return pole
   }
   const close=poles.find(p=>hypot(p.x-x,p.z-z)<7.8)
   if(close){
     close.top=max(close.top,h+.8)
     return close
   }
   // Mount directly on the east parapet of the Wooden Bridge.
   const bridge=district.bridges[1]
   if(districtContains(bridge,x,z))return mast(mix(bridge[4],bridge[6],(z-bridge[5])/(bridge[7]-bridge[5])),z)
   // Look on both verges, fanning out at a junction or a doorway.
   for(const r of [4.6,5.6,6.6,7.6,9,11,14,17])for(const angle of [0,.28,-.28,.6,-.6,1,-1,1.42,-1.42]){
     if(r<7&&abs(angle)>.3)continue
     for(const s of [-1,1]){
       const u=x+r*s*sin(a+angle),v=z+r*s*cos(a+angle)
       if(!poles.some(p=>hypot(p.x-u,p.z-v)<4)&&clear(u,v))return mast(u,v)
     }
   }
   throw Error('Missing tram support '+x+','+z)
 }
 // Adjacent tracks share an outreach. Short registration arms keep the
 // two clamps on their own centrelines even on staggered curves.
 const groups=[]
 for(const p of anchors.values()){
   const pair=groups.find(g=>g.length===1&&hypot(g[0].x-p.x,g[0].z-p.z)<2.5)
   if(pair)pair.push(p)
   else groups.push([p])
 }
 for(const group of groups){
   const h=max(...group.map(q=>q.y))+.21,pole=support(group[0],h),{x,z}=pole
   const distance=p=>hypot(p.x-x,p.z-z)
   group.sort((p,q)=>distance(q)-distance(p))
   const p=group[0],dx=p.x-x,dz=p.z-z,L=distance(p)
   pole.top=max(pole.top,h+L*.13)
   absolute(p.x,p.z,m=>{
     const root=[-dx,h,-dz]
     m.beam(root,[0,h,0],L>9?.102:.075,iron)
     if(L>9)m.beam([-dx,pole.top-.05,-dz],[-dx*.57,h,-dz*.57],.039,iron)
     m.beam([-dx,pole.top-.05,-dz],[-dx*.26,h,-dz*.26],.039,iron)
     for(const q of group){
       const u=q.x-p.x,v=q.z-p.z,t=(u*dx+v*dz)/(L*L)
       if(hypot(dx*t-u,dz*t-v)>.02)m.beam([dx*t,h,dz*t],[u,h,v],.056,iron)
       m.beam([u,h,v],[u,q.y-q.drop,v],.034,iron)
       m.box(u,h-.093,v,.113,.126,.113,0x897b61)
     }
   })
 }
 for(const {x,z,top} of poles){
   const base=grade(x,z)
   post(x,z,top-base)
   absolute(x,z,m=>m.cone(0,base-.08,0,.112,.072,top-base+.08,iron,9))
 }
}
