'use strict'
const instruments={
 floatKey:['Ключ с поплавком','Пробка от бутылки, выкрашенная суриком. К ней на медном кольце подвешен ключик. На боку поплавка выжжено «13». На бородке мелко нацарапано «Чердак».'],
 sprat:['Килька в томате','Балтийская, в томатном соусе. На донышке нацарапано «02». Банка целая, а пахнет речной тиной.'],
 watch:['Карманные часы','Из-под стекла вытекает вода. Шесть тринадцать. Секундная стрелка идёт назад. На крышке выбито «13 13».'],
 key:['Латунный ключ','Бородка сточена с одной стороны. В навершии — четырёхлистник, как в окне собора. Зубцы разной высоты.'],
 fuse:['Фарфоровая вставка','На глазури две синие полосы и клеймо «6 А». Между колпачками натянута тонкая серебряная нить.'],
 reel:['Магнитная лента','На красном ракорде надпись «Обратная связь». Заводская наклейка «19 см/с». Отверстие со скошенным краем. На коробке штамп «Университетская, 2А».']
}
// The tag identifies a specific cylinder. These never occupy a plot socket
// or count as a relic. The player can find the key before seeing its lock.
const apartmentKeys={
 flat15:{home:'postbox',site:'seam',side:1,title:'Ключ с красной биркой',
   note:'Эпроновская, 33, кв. 15. К кольцу прилипла шёлковая нитка. На обороте бирки — выкройка рукава.',
   hint:'Под звонком квитанция. «Запасной оставила на столе находок в швейной мастерской в Малом переулке».'},
 flat12:{home:'flatsea',site:'service',side:-1,title:'Ключ с синей биркой',
   note:'Октябрьская, 27, кв. 12. Ушко припаяли медной проволокой. Пахнет канифолью.',
   hint:'Заперто. На косяке записка. «Ключ в радиомастерской на Ленинском, 32. Заберёшь вместе с наушниками».'},
 flat4:{home:'shiphome',site:'berth',side:1,title:'Ключ с зелёной биркой',
   note:'Ленинский проспект, 85, кв. 4. В отверстии бирки крупинки соли. На кольце вытравлено «Витязь».',
   hint:'За ручку заткнут билет. «Нашли на палубе. Сдали за кассы Речного вокзала на Октябрьской».'},
 flat9:{home:'plants',site:'trains',side:-1,title:'Ключ с жёлтой биркой',
   note:'Иванникова, 10–12, кв. 9. Ключ висел на синей леске. На ней остался узелок из детского шарфа.',
   hint:'Детским почерком. «Мам, я уронил его в электричке из Зеленоградска. На Северном есть стол находок».'},
 flat6:{home:'redroom',site:'stacks',side:1,title:'Ключ с лиловой биркой',
   note:'Зарайская, 19, кв. 6. Вместо имени на обороте бирки номер читательского билета и засвеченная полоска плёнки.',
   hint:'В щели формуляр. «Ваш ключ выпал из фотоальбома. Ищите в библиотеке Чехова на Московском».'}
}
for(const [id,key] of Object.entries(apartmentKeys)){
  key.number=Number(id.slice(4))
  instruments[id]=[key.title,key.note]
}
// The first digit on a brass plate is its position on the exchange.
const keepsakes={
 lace:{key:'flat15',digit:'3',title:'Янтарная ласточка',note:'Брошь с детской варежки. Крыло починили красной шёлковой ниткой. На спине приклёпана пластинка.'},
 wire:{key:'flat12',digit:'9',title:'Телефонный капсюль',note:'На мембране дрожит капля чая. По краю нацарапано «Слышно в обе стороны». На обороте что-то выбито.'},
 ships:{key:'flat4',digit:'0',title:'Значок капитана',note:'«Витязь» под синей эмалью. Соскабливаю соль с застёжки. Под ней две цифры.'},
 kite:{key:'flat9',digit:'1',title:'Катушка с синей леской',note:'Между витками зажата шерстяная нитка. На обратной стороне деревянной щёчки две цифры.'},
 film:{key:'flat6',digit:'3',title:'Шестой отпечаток',note:'Вокзал тонет в молоке. Под лупой различимы шерстинки на чужом пальто. К обороту приклеен кусочек латуни.'}
}
for(const [id,k] of Object.entries(keepsakes))instruments[id]=[k.title,k.note]
const bagPrints=['key','reel','fuse','lens','orbit','veil','bone','sprat','watch',...Object.keys(apartmentKeys),...Object.keys(keepsakes),'floatKey','mobile']
// Shared with tests/satchel.cjs. Keep the print sheet compact on high-DPI screens.
const bagColumns=5,bagRows=Math.ceil(bagPrints.length/bagColumns)
function keyThreads(){
 const notes=[]
 for(const [id,k] of Object.entries(apartmentKeys)){
   if(memory.flatDoors?.[k.home+'/'+k.number]!==undefined)continue
   if(collected(id))notes.push([null,k.title+'. '+k.note])
   else if(memory.triedLocks?.includes(id))notes.push([null,addresses[k.home]+', кв. '+k.number+'. '+k.hint])
 }
 return notes
}
const sockets={
 church:['Скважина в решётке','Решётка заперта. Над скважиной — четырёхлистник, в самой скважине засохла речная тина. Слева перед алтарём лежит журнал. Может, там записали, у кого ключ?','key','Засов ушёл в стену. Внизу горит свет.'],
 bunker:['Аварийный щит','Дверь открыта. На щитке освещения осколки фарфора с двумя синими полосами. На крышке написано от руки «Резерв у кочегара».','fuse','Загорелись лампы. Под полом снова гудит вентилятор.'],
 lab:['Узел обратной связи','Мотор включён. Скошенный шпиндель вращается вхолостую. Под ним пустой конверт из-под фонограммы.','reel','Лента натянулась. В наушниках чьё-то дыхание.']
}
// The watch replaces the tin in one save. Neither goes into the ending pairs.
const collected=id=>memory.items.includes(id)||id==='sprat'&&memory.items.includes('watch')
const things=[
 {id:'sprat',site:'market',x:13.19,z:-9.03,pos:[13.19,1.341,-9.17],scale:.238},
 {id:'key',site:'',x:73.95,z:84.37,pos:[73.97,1.306,84],scale:.396},
 {id:'fuse',site:'',x:-269.74,z:-449.92,pos:[-269.74,1.074,-450.356],scale:.34},
 {id:'reel',site:'cellar',x:2.31,z:-1.6,pos:[2.44,1.018,-1.873],scale:.47}
]
const objectName=id=>id==='mobile'?'Мобильник':instruments[id]?.[0]||archive[id]?.[0]
function pockets(){
 memory.items??=[]
 memory.slots??=[]
 memory.marks??=[]
 memory.pocket??=memory.found.filter(id=>relics.some(r=>r[0]===id))
}
function remaining(){pockets();return [...memory.items.filter(id=>!memory.slots.some(r=>sockets[r]?.[2]===id)),...memory.pocket]}
function placeModel(m,id,x,y,z,scale,t,angle=0,tilt=0,yaw=0,part){
 const start=m.v.length
 propModel(m.at(),id,t,id==='film'?negatives.paper:null,part)
 const v=m.v,h=tilt?propHeight(id)/2:0
 for(let i=start;i<v.length;i+=9){
  let X=v[i],Y=v[i+1]-h,Z=v[i+2]
  let a=X*cos(angle)-Z*sin(angle),b=Z*cos(angle)+X*sin(angle)
  const depth=b*cos(tilt)+Y*sin(tilt)
  v[i]=x+(a*cos(yaw)+depth*sin(yaw))*scale
  v[i+1]=y+(Y*cos(tilt)-b*sin(tilt))*scale
  v[i+2]=z+(depth*cos(yaw)-a*sin(yaw))*scale
 }
}
// A spot, its live geometry, its interaction and the receiver all
// consult the same save flags. Never persist a second inventory of papers.
function removed(s,room){
 if(s.kind==='pickup')return collected(s.id)
 if(s.kind==='relic')return memory.pocket?.includes(s.id)
 if(s.kind==='glass')return memory.found.includes('mirror')
 if(s.kind==='battery')return memory.winch||memory.winchBattery
 if(s.kind==='note')return memory.found.includes(room)
 if(s.kind==='cloak')return memory.cloakNote
 if(s.kind==='cabinet')return memory.found.includes(cabinets[s.id].page)
 if(s.kind==='notice'||s.kind==='paper'||s.kind==='locker'||s.kind==='story'||s.kind==='slip')
   return bagPaper(s.id)&&memory.found.includes(s.id)&&(s.id!=='car'||memory.chart)
 if(s.kind!=='inspect')return false
 if(s.forward)return memory.directions?.includes(s.forward)
 if(s.tenant)return memory.tenants?.[s.tenant]?.letter
 if(s.id==='cinemaSeat')return !!memory.screened
 if(s.id==='plumber')return memory.water?.plumber
 if(s.id==='tackle')return memory.water?.open
 if(s.id==='basin')return collected('floatKey')
 if(keepsakes[s.souvenir])return collected(s.souvenir)
 return false
}
// Only rooms with something still to take advertise their entrance.
// Include nested rooms reached through the same street entrance.
function hasFinds(site){
 if(singleFlats[site])return false
 if(site==='plaza'&&(!memory.found.includes(site)||!memory.found.includes('seatStrip')||!memory.screened))return true
 const missing=id=>bagPaper(id)&&!memory.found.includes(id)
 if(missing(site)||missing(site+'+')||extraSlips.some(s=>s.room===site&&missing(s.id)))return true
 if(things.some(s=>s.site===site&&!collected(s.id)))return true
 if(cabinets[site]&&missing(cabinets[site].page))return true
 if(site==='mall'&&(missing('locker')||missing('claimCheck'))||site==='school'&&!memory.cloakNote)return true
 if(site==='postbox'&&(!memory.water?.plumber||!memory.water?.open||!collected('floatKey')))return true
 for(const [id,k] of Object.entries(apartmentKeys)){
   if(k.site===site&&!collected(id))return true
   if(k.home!==site)continue
   for(const [item,t] of Object.entries(keepsakes))
     if(t.key===id&&(!collected(item)||!memory.tenants?.[item]?.letter))return true
 }
 if(site==='church'&&hasFinds('cellar')||site==='bunker'&&hasFinds('lab'))return true
 return Object.entries(visits).some(([id,v])=>v[1]===null&&v[2]===site&&hasFinds(id))
}
function drawStreetPapers(m,P,city){
 const near=(id,x,z)=>!memory.found.includes(id)&&hypot(x-P.x,z-P.z)<95
 if(near('letter',-62,-140)){
   m.at(-62,-140,PI,city.grade(-62,-140))
   for(const side of [-1,1]){
     const q=(u,v)=>[(.315+u*1.017-v*.172)*side,1.343+v+u*.173,.167*side]
     m.quad(q(-.229,-.34),q(.229,-.34),q(.229,.34),q(-.229,.34),0xfff2d5,atlas.paper('letter'))
     m.box(.341*side,1.702,.172*side,.182,.06,.021,0xcaad7f,21)
     m.glint(.315*side,1.343,.177*side)
   }
 }
 if(near('tram',35.05,-10)){
   m.at(35.05,-10,.251,city.grade(35.05,-10))
   m.quad([-.67,1.693,8.348],[-.17,1.693,8.348],[-.17,1.788,8.511],[-.67,1.788,8.511],0xe8c39b,356)
   m.glint(-.42,1.753,8.44)
 }
 for(const [id,x,z] of [['twice',-488,-700],['coastTrip',-184,-379]])if(near(id,x,z)){
   m.at(x,z,0,city.grade(x,z))
   streetFlyer(m,id)
   for(const side of [-1,1])m.glint(0,1.48,.071*side)
 }
 m.at()
}
function drawPapers(m,inside,room){
 for(const s of inside.spots){
   // The note under the bell can be collected without removing the door.
   const sheet=s.leaf?.loose?s.leaf:s
   if(sheet!==s&&(memory.triedLocks?.includes(sheet.key)||collected(sheet.key)))continue
   if(!(sheet.loose||s.kind==='slip')||removed(s,room))continue
   if(sheet.loose){
     if(m.reserve){m.reserve(sheet.loose.length);m.data.set(sheet.loose,m.used);m.used+=sheet.loose.length}
     else m.v.push(...sheet.loose)
     m.at().glint(...sheet.anchor)
   }else{
     const [x,y,z]=s.pos
     m.at(x,z,s.yaw,y)
     m.box(0,0,.005,.21,.29,.004,0xf5ebca,14)
     m.box(0,.134,.009,.071,.016,.004,0xb7af8b)
     for(let j=0;j<6;j++)m.box(-.011+.008*cos(j),.075-j*.024,.008,.13+.02*sin(j*13),.005,.001,0x434447)
     m.glint(.023,.011,.012)
   }
 }
 m.at()
}
function putThings(area,site){
 crossedDoor(area,site)
 if(site&&typeof extraSlips!=='undefined')for(const {room,id,x,y,z,yaw} of extraSlips)if(room===site)
   area.spots.push({kind:'slip',id,x:x+.22*sin(yaw),z:z+.22*cos(yaw),y:0,pos:[x,y,z],yaw,label:'Взять записку'})
 for(const a of things)if(a.site===site)area.spots.push({...a,kind:'pickup'})
 if(site==='cellar')area.walls.push([2.44,-1.873,1.07,.72,1.025])
}
function animateThings(m,P,time,room,inside,closeup=false){
 if(inside)drawPapers(m,inside,room)
 for(const {x,z,y,yaw,variant} of inside?.screens||[]){
   if(Math.abs((P.y||0)-y)>.6||hypot(P.x-x,P.z-z)>7)continue
   m.at(x,z,yaw,y)
   m.quad([-.429,.802,.336],[.277,.802,.336],[.277,1.33,.336],[-.429,1.33,.336],(variant*73%256)<<16,335)
   m.at()
 }
 for(const a of inside?.lostKeys||[]){
   if(collected(a.id))continue
   placeModel(m,a.id,...a.pos,.41,time,-.19)
   m.at().glint(a.pos[0],a.pos[1]+.41*propHeight(a.id)+.01,a.pos[2])
 }
 for(const a of things){
   if(a.site!==room||hypot(P.x-a.x,P.z-a.z)>95)continue
   let [x,y,z]=a.pos
   const ground=room?0:relief.grade(x,z);y+=ground
   if(a.id==='fuse'){
     m.at(x,z,0,ground)
     m.box(0,1.02,0,.75,.084,.368,0x71443a,23)
     m.box(0,1.045,-.12,.712,.06,.098,0x2c3033,23)
     for(let s of [-1,1])m.beam([s*.31,.68,-.242],[s*.31,.985,.146],.06,0x332929)
   }
   if(a.id==='reel'){
     m.at(x,z);m.box(0,.52,0,.94,.98,.627,0x6a5246,21)
     m.box(0,.979,0,1.07,.071,.72,0xaf9983,21)
     m.flat(0,1.017,0,.76,.53,0x694331,8)
   }
   if(collected(a.id))continue
   placeModel(m,a.id,x,y,z,a.scale,time,-.22)
   m.at().glint(x,y+propHeight(a.id)*a.scale+.008,z)
 }
 if(!inside||!memory.slots.includes(room))return
 const s=inside.spots.find(s=>s.kind==='down'||s.kind==='final')
 if(s?.pos){
   const [x,y,z]=s.pos
   if(room==='lab')placeModel(m,'reel',x,y,z+.04,.418,time,-time*1.6,PI*.5)
   else if(room==='bunker')placeModel(m,'fuse',x,y,z+.017,.21,time,PI/2,PI/2)
   else return // The key turns with the bolt in the cathedral.
   m.at()

 }
}
function evidence(gpu){
 let obj,buffer,twist=0,pitch=0,mode='world',zoom=1,hold=0,drag=null,spin=false
 const note=id=>instruments[id]?.[1]||archive[id]?.[3].split('\n\n')[0]
 let other=null,contact=0,resonance='',rimStart=-Infinity
 function show(id,from='world',second=null){
  other=second;contact=0;resonance=''
  obj=id;mode=from;twist=-.18;pitch=.025;zoom=1;drag=null;hold=performance.now()+800;spin=false
  rimStart=keepsakes[id]&&!memory.tenants?.[id]?.stamp&&memory.items.find(k=>keepsakes[k])===id?performance.now():-Infinity
  const get=mode=='world',extra=!instruments[id]
  const pairable=!get&&extra&&memory.pocket.length>1
  const title=objectName(id)+(other?' · '+objectName(other):'')
  const choice=get?button('take-'+id,'Взять'):other?button('connect','Сблизить')+button('compare','Сменить предмет'):
    (pairable?button('compare','Сопоставить'):'')+(extra?button('read-'+id,'Прочитать запись'):'')
  overlay('inspect','<article class="exam"><p class="examTop">'+(get?'Осмотр предмета':keepsakes[id]?'Ночная смена  ·  В сумке':mode==='gift'?'Со дна Преголи  ·  В сумке':other?'На одной частоте':'В сумке')+'</p>'+
   '<h2>'+title+'</h2><div class="turntable" aria-label="Вращение предмета"></div><footer><div class="examHelp">Тянуть — повернуть &nbsp; · &nbsp; колесо — приблизить</div><p id="pairNote" aria-live="polite">'+(other?'Шорох стал громче. Они будто слышат друг друга.':note(id))+'</p><nav>'+
   choice+button('flip','Перевернуть')+(other?'':button('zoom','Приблизить'))+button('back',get?'Оставить':mode==='gift'||mode==='tenant'?'Закрыть':'Назад')+'</nav></footer></article>')
  const pad=panel.querySelector('.turntable')
  pad.onpointerdown=e=>{rimStart=-Infinity;drag=[e.clientX,e.clientY];spin=false;pad.setPointerCapture(e.pointerId)}
  pad.onpointermove=e=>{if(!drag)return;twist-=(e.clientX-drag[0])*.012;pitch+=(e.clientY-drag[1])*.016;drag=[e.clientX,e.clientY];hold=Infinity}
  pad.onpointerup=pad.onpointercancel=()=>{
    drag=null
    if(keepsakes[obj]){
      if(cos(pitch)<-.75)nightShift.stamp(obj)
      else $('pairNote').textContent=i18n.text(note(obj))
    }
  }
  pad.onwheel=e=>{e.preventDefault();zoom=clamp(zoom-e.deltaY*.0027,.63,1.45)}
 }
 function draw(dt){
   const shape=new Mesh()
   if(!drag&&performance.now()>hold)twist+=dt*.32
   if(spin){
     const n=spin-pitch
     pitch+=n*min(1,dt*10)
     if(abs(n)<.01){pitch=spin;spin=false}
   }
   const small=innerWidth<620||innerHeight<600
   const h=innerHeight,w=innerWidth
   const pad=panel.querySelector('.turntable').getBoundingClientRect()
   const size=min(1,Math.sqrt(1000000/(w*h)))
   if(stage.width!==Math.round(w*size)||stage.height!==Math.round(h*size)){stage.width=Math.round(w*size);stage.height=Math.round(h*size)}
   const fov=2.16*min(1,w/h*1.08)
   let k=2*1.49*min(pad.height*.831,pad.width*.89)/(h*fov)
   let shift=(h/2-pad.top-pad.height/2)*2*1.49/(h*fov)
   const now=performance.now()*.001
   if(other){
     const t=contact?clamp((now-contact)/.89):0,a=t*t*(3-2*t)
     const size=min(k*.677,.87*w/h)*zoom,Y=.934+.52*shift,Z=-.854*shift
     if(resonance==='sky'){
       // A removable insert drops onto the round seat in the lug. Rotate
       // both centres around the same pivot even if the player flips it.
       const s=obj==='lens'?-1:1,depth=sin(t*PI)*.33
       const lens=size*(1+.48*a),u=twist+s*.18*(1-a),v=pitch+.000001
       const x=s*size*.68*(1-a)
       placeModel(shape,'lens',x,Y,Z,lens,now,u,v)
       const r=.381*lens,y=.113*lens
       const X=x+r*cos(u),H=Y+y*cos(v)-r*sin(u)*sin(v),D=Z+y*sin(v)+r*sin(u)*cos(v)
       placeModel(shape,'orbit',mix(-s*size*.68,X,a),mix(Y,H,a)+depth*size,mix(Z,D,a),
         mix(size,.146*lens,a),now,twist-s*.18*(1-a)+PI*2*a,v)
       if(t>.72)shape.at().glow(X,H,D,.164*lens*(.8+.18*sin(now*5)),0x91e5ff)
     }else{
       const tie=resonance==='hell'
       const span=.68-(tie?.231*a:.194*sin(t*PI))
       for(const [s,id] of [[-1,obj],[1,other]])
         placeModel(shape,id,s*size*span,Y,Z,size,now,twist+s*.18,pitch+.000001)
       if(tie&&t>.39){
         const s=obj==='veil'?-1:1
         const thread=t=>[s*size*span*(1-2*t),Y+size*(.15+.048*sin(t*PI*3)),Z+size*(1-a)*.31*sin(t*PI)]
         for(let j=0;j<20;j++){
           const d=clamp((t-.39)*2.23)/20
           shape.beam(thread(j*d),thread((j+1)*d),.011*size,0x971710)
         }
       }
     }
   }else{
     const edge=sin(PI*clamp((performance.now()-rimStart)/1580))**2
     placeModel(shape,obj,0,.934+.52*shift,-.854*shift,k*zoom,now,twist,pitch+.000001-edge*1.09,0,edge>.88?'rim':undefined)
   }
   buffer=gpu.upload(shape,buffer)
   gpu.draw([buffer],[0,2.214,.774],[0,.934,0],{x:0,z:0,lamp:false,a:0},performance.now()*.001,true,[[-1.03,1.86,.55,2.59,0xffd49c],[1.26,.95,-.64,2.75,0x94b9d1],[0,.27,.12,1.62,0x966147]],{fov:2.16,radio:0,snow:0})
 }
 function compare(){
   if(mode!=='bag'||!memory.pocket.includes(obj))return
   const rest=memory.pocket.filter(id=>id!==obj)
   if(rest.length)simple('pair',objectName(obj),'<p>С чем сопоставить?</p><nav>'+rest.map(id=>button('pair-'+id,objectName(id))).join('')+back+'</nav>')
 }
 function connect(aligned=false){
   if(!other||!memory.pocket.includes(obj)||!memory.pocket.includes(other))return
   const hint=$('pairNote'),kind=relicPair([obj,other])
   const now=performance.now()*.001
   if(contact&&now-contact<1.6)return
   if(kind!=='lost'&&!aligned){
     const restore=()=>show(obj,'bag',other)
     bench.open(kind,objectName(obj)+' · '+objectName(other),()=>{restore();connect(true)},restore)
     return
   }
   contact=now;resonance=kind
   if(kind==='lost'){
     sound.fx('click');hint.textContent=i18n.text('Шорох пропал. Похоже, они друг друга не слышат.');return
   }
   // The line answers the most recently completed pair. Keep the dates
   // and order of all notebook entries intact, including on an old save.
   memory.pocket=[...memory.pocket.filter(id=>id!==obj&&id!==other),obj,other]
   memory.heardPair=kind
   const ok=write(saveKey,memory)
   sound.fx(kind==='hell'?'behind':'signal',.43)
   sound.cue(kind==='hell'?'vault':'open',7.4)
   hint.textContent=i18n.text((kind==='hell'?'Нитка натянулась. Слышу шаги. На печати проступила ещё одна бороздка.':
     'Трещит стекло. В отверстиях вместо звёзд загорелись окна.')+(ok?'':' Только до перезагрузки.'))
 }
 return {draw,show,compare,connect,pair(id){
    if(id!==obj&&memory.pocket.includes(obj)&&memory.pocket.includes(id))show(obj,'bag',id)
   },back(){if(mode==='bag')game.command('bag');else resume()},
   flip(){
     rimStart=-Infinity
     if(keepsakes[obj]){
       const reverse=Math.cos(pitch)>0
       spin=reverse?PI:2*PI;twist=0
       if(reverse)nightShift.stamp(obj)
       else $('pairNote').textContent=i18n.text(note(obj))
     }else spin=pitch+PI
     hold=Infinity
   },zoom(){zoom=zoom>1?1:1.39;panel.querySelector('[data-act=zoom]').textContent=i18n.text(zoom>1?'Отдалить':'Приблизить')}}
}
// Documents keep their own progress flags. Reading a copy never calls the
// street trigger, awards a second item or changes the order of paired relics.
let bagFocus='',bagObserver
function slipButton(act,title,sub){
 return button(act,'<b class="slipPrint" aria-hidden="true">'+sub+'</b><span>'+title+'</span>')
}
function addressSlips(){
 const notes=new Map()
 for(const id of memory.directions||[])if(singleFlats[id]){
   const [,address,,,kind]=singleFlats[id]
   notes.set('forward-'+id,[address,'Переезд','«Почту пересылать по новому адресу. '+address+', кв. '+flatNumbers[kind]+'».'])
 }
 for(const id of memory.triedLocks||[]){
   const k=apartmentKeys[id]
   if(k)notes.set('lock-'+id,[addresses[k.home]+', кв. '+k.number,'У двери',k.hint])
 }
 return notes
}
function filesInBag(){
 const notes=[]
 if(memory.cloakNote)notes.push(slipButton('cloak-slip','Листок из гардероба','Школа'))
 if(memory.water?.plumber)notes.push(slipButton('water-slip','Записка слесаря','Подвал'))
 if(waterworks.hasEntry()&&(memory.water.open||!memory.water.plumber||memory.water.lock||memory.water.basin||memory.water.full))
   notes.push(slipButton('water-note',memory.water.open?'Письмо из ящика':'Обратное течение','Кв. 13'))
 notes.push(...nightShift.entries())
 for(const [act,[title,kind]] of addressSlips())notes.push(slipButton(act,title,kind))
 const papers=memory.found.filter(id=>archive[id]&&bagPaper(id)&&!memory.pocket.includes(id)).reverse().map(id=>
   button('inspect-'+id,'<canvas data-copy="'+id+'" width="120" height="180" aria-hidden="true"></canvas><span>'+archive[id][0]+'</span>'))
 return {papers,notes}
}
function bag(){
 const list=['mobile',...remaining()],{papers,notes}=filesInBag()
 const kind=relicPair(memory.pocket)
 const signal=memory.pocket.length>1?({
  lost:'В сумке что-то постукивает. Я ведь стою на месте…',
  hell:'От узла и печати слышны шаги. ',
  sky:'В линзе горят окна. '
 })[memory.heardPair===kind?kind:'lost']:''
 const things=list.map(id=>{
   const n=bagPrints.indexOf(id),x=n%bagColumns,y=Math.floor(n/bagColumns)
   return button('inspect-'+id,'<i aria-hidden="true" style="--x:'+(-100*x)+'%;--y:'+(-100*y)+'%"></i><span>'+objectName(id)+'</span>')
 }).join('')
 const tabs=papers.length||notes.length?button('things','Вещи · '+list.length)+
   (papers.length?button('files','Бумаги · '+papers.length):'')+
   (notes.length?button('slips','Записки · '+notes.length):''):'<b>06·13</b>'
 if(page!=='inspect'&&page!=='pair')sound.fx('satchel')
 overlay('bag','<article class="satchel"><h2>Сумка</h2><div class="leather"><div class="strap" aria-hidden="true"></div>'+
   '<div class="flap"><i></i>'+tabs+'<i></i></div>'+
   '<nav aria-label="Содержимое сумки" style="--sheet-width:'+bagColumns*100+'%;--sheet-height:'+bagRows*100+'%">'+things+papers.join('')+notes.join('')+'</nav>'+
   '<div class="welt" aria-hidden="true"><i></i><i></i></div></div>'+
   (signal?'<p>'+signal+'</p>':'')+'<div class="foot">'+back+'</div></article>')
 const grid=panel.querySelector('.satchel nav')
 if(bagFocus&&page==='bag'){
   const n=[...grid.querySelectorAll('button')].findIndex(b=>b.dataset.act===bagFocus)
   if(n>=0)selectIndex(n)
   bagFocus=''
 }
 // Render only visible copies from the original printed artwork.
 bagObserver?.disconnect()
 if(!papers.length||typeof IntersectionObserver==='undefined')return
 bagObserver=new IntersectionObserver((entries,observer)=>{
   for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected){
     observer.unobserve(target);paperArt(target.dataset.copy,target)
   }
 },{root:grid,rootMargin:'90px'})
 for(const canvas of grid.querySelectorAll('canvas[data-copy]'))bagObserver.observe(canvas)
}
function tryLock(room){
 const [title,text]=sockets[room]
 const bag=remaining(),list=bag.filter(id=>id!=='floatKey'&&!apartmentKeys[id]&&!keepsakes[id])
 const descend=room==='bunker'?button('descend','Спуститься без света'):''
 overlay('fit','<article class="panel"><h2>'+title+'</h2><p>'+text+'</p><p id="rejection">'+(list.length?'Что здесь подойдёт?':bag.length?'Здесь мои находки не пригодятся.':'Сумка пуста.')+'</p><nav>'+descend+list.map(id=>button('use-'+id,objectName(id))).join('')+back+'</nav></article>')
}
