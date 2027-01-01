'use strict'
const instruments={
 floatKey:['Ключ с поплавком','Пробка от бутылки, выкрашенная суриком. К ней на медном кольце подвешен ключик. На боку поплавка выжжено «13». На бородке мелко нацарапано «Чердак».'],
 sprat:['Килька в томате','Балтийская, в томатном соусе. На донышке нацарапано «02». Банка целая, а пахнет речной тиной.'],
 watch:['Карманные часы','Из-под стекла вытекает вода. Шесть тринадцать. Секундная стрелка идёт назад. На крышке выбито «13 13».'],
 key:['Латунный ключ','Бородка сточена с одной стороны. В навершии — четырёхлистник, как в окне собора. Зубцы разной высоты.'],
 fuse:['Фарфоровая вставка','На глазури две синие полосы и клеймо «6 А». Между колпачками натянута тонкая серебряная нить.'],
 reel:['Магнитная лента','На ракорде видна надпись «Обратная связь». Отверстие со скошенным краем. На коробке штамп «Университетская, 2А».']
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
const bagPrints=['key','reel','fuse','lens','orbit','veil','bone','sprat','watch',...Object.keys(apartmentKeys),...Object.keys(keepsakes),'floatKey']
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
const objectName=id=>instruments[id]?.[0]||archive[id]?.[0]
function pockets(){
 memory.items??=[]
 memory.slots??=[]
 memory.marks??=[]
 memory.pocket??=memory.found.filter(id=>relics.some(r=>r[0]===id))
}
function remaining(){pockets();return [...memory.items.filter(id=>!memory.slots.some(r=>sockets[r]?.[2]===id)),...memory.pocket]}
function placeModel(m,id,x,y,z,scale,t,angle=0,tilt=0,yaw=0){
 const start=m.v.length
 propModel(m.at(),id,t,id==='film'?negatives.paper:null)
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
function putThings(area,site){
 crossedDoor(area,site)
 for(const a of things)if(a.site===site)area.spots.push({...a,kind:'pickup'})
 if(site==='cellar')area.walls.push([2.44,-1.873,1.07,.72,1.025])
}
function animateThings(m,P,time,room,inside,closeup=false){
 for(const {x,z,y,yaw,variant} of inside?.screens||[]){
   if(Math.abs((P.y||0)-y)>.6||hypot(P.x-x,P.z-z)>7)continue
   m.at(x,z,yaw,y)
   m.quad([-.429,.802,.336],[.277,.802,.336],[.277,1.33,.336],[-.429,1.33,.336],(variant*73%256)<<16,335)
   m.at()
 }
 for(const a of inside?.lostKeys||[]){
   if(collected(a.id))continue
   placeModel(m,a.id,...a.pos,.41,time,-.19)
   m.at().glow(a.x,1.176,a.z,.24+.075*sin(time*2.7),0xffcf80)
 }
 for(const a of things){
   if(a.site!==room||hypot(P.x-a.x,P.z-a.z)>26)continue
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
   const flare=(a.id==='sprat'?.48:1)*(.34+.17*sin(time*2.7))
   m.at().glow(x,y+.066,z+.044,flare,0xffd18c)
 }
 if(!inside||!memory.slots.includes(room))return
 const s=inside.spots.find(s=>s.kind==='down'||s.kind==='final')
 if(s?.pos){
   const [x,y,z]=s.pos
   if(room==='lab')placeModel(m,'reel',x,y,z+.04,.418,time,-time*1.6,PI*.5)
   else if(room==='bunker')placeModel(m,'fuse',x,y,z+.017,.21,time,PI/2,PI/2)
   else return // The key turns with the bolt in the cathedral.
   m.at()
   if(!closeup)m.glow(x+.128,y+.095,z+.156,.254,0x58ffbc)
 }
}
function evidence(gpu){
 let obj,buffer,twist=0,pitch=0,mode='world',zoom=1,hold=0,drag=null,spin=false
 const note=id=>instruments[id]?.[1]||archive[id]?.[3].split('\n\n')[0]
 let other=null,contact=0,resonance=''
 function show(id,from='world',second=null){
  other=second;contact=0;resonance=''
  obj=id;mode=from;twist=-.18;pitch=.025;zoom=1;drag=null;hold=performance.now()+800;spin=false
  const get=mode=='world',extra=!instruments[id]
  const pairable=!get&&extra&&memory.pocket.length>1
  const title=objectName(id)+(other?' · '+objectName(other):'')
  const choice=get?button('take-'+id,'Взять'):other?button('connect','Сблизить')+button('compare','Сменить предмет'):
    (pairable?button('compare','Сопоставить'):'')+(extra?button('read-'+id,'Прочитать запись'):'')
  overlay('inspect','<article class="exam"><p class="examTop">'+(get?'Осмотр предмета':keepsakes[id]?'Ночная смена  ·  В сумке':mode==='gift'?'Со дна Преголи  ·  В сумке':other?'На одной частоте':'В сумке')+'</p>'+
   '<h2>'+title+'</h2><div class="turntable" aria-label="Вращение предмета"></div><footer><div class="examHelp">Тянуть — повернуть &nbsp; · &nbsp; колесо — приблизить</div><p id="pairNote" aria-live="polite">'+(other?'В наушнике шорох. А если поднести их друг к другу?':note(id))+'</p><nav>'+
   choice+button('flip','Перевернуть')+(other?'':button('zoom','Приблизить'))+button('back',get?'Оставить':mode==='gift'||mode==='tenant'?'Закрыть':'Назад')+'</nav></footer></article>')
  const pad=panel.querySelector('.turntable')
  pad.onpointerdown=e=>{drag=[e.clientX,e.clientY];spin=false;pad.setPointerCapture(e.pointerId)}
  pad.onpointermove=e=>{if(!drag)return;twist-=(e.clientX-drag[0])*.012;pitch+=(e.clientY-drag[1])*.016;drag=[e.clientX,e.clientY];hold=Infinity}
  pad.onpointerup=pad.onpointercancel=()=>{
    drag=null
    if(keepsakes[obj]){
      if(cos(pitch)<-.75)nightShift.stamp(obj)
      else $('pairNote').textContent=note(obj)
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
   }else placeModel(shape,obj,0,.934+.52*shift,-.854*shift,k*zoom,now,twist,pitch+.000001)
   buffer=gpu.upload(shape,buffer)
   gpu.draw([buffer],[0,2.214,.774],[0,.934,0],{x:0,z:0,lamp:false,a:0},performance.now()*.001,true,[[-1.03,1.86,.55,2.59,0xffd49c],[1.26,.95,-.64,2.75,0x94b9d1],[0,.27,.12,1.62,0x966147]],{fov:2.16,radio:0,snow:0})
 }
 function compare(){
   if(mode!=='bag'||!memory.pocket.includes(obj))return
   const rest=memory.pocket.filter(id=>id!==obj)
   if(rest.length)simple('pair',objectName(obj),'<p>С чем сопоставить?</p><nav>'+rest.map(id=>button('pair-'+id,objectName(id))).join('')+back+'</nav>')
 }
 function connect(){
   if(!other||!memory.pocket.includes(obj)||!memory.pocket.includes(other))return
   const hint=$('pairNote'),kind=relicPair([obj,other])
   const now=performance.now()*.001
   if(contact&&now-contact<1.6)return
   contact=now;resonance=kind
   if(kind==='lost'){
     sound.fx('click');hint.textContent='Шорох пропал. Похоже, они друг друга не слышат.';return
   }
   // The line answers the most recently completed pair. Keep the dates
   // and order of all notebook entries intact, including on an old save.
   memory.pocket=[...memory.pocket.filter(id=>id!==obj&&id!==other),obj,other]
   memory.heardPair=kind
   const ok=write(saveKey,memory)
   sound.fx(kind==='hell'?'behind':'signal',.43)
   sound.cue(kind==='hell'?'vault':'open',7.4)
   hint.textContent=(kind==='hell'?'Нитка натянулась. Слышу шаги. На печати проступила ещё одна бороздка.':
     'Трещит стекло. В отверстиях вместо звёзд загорелись окна.')+(ok?'':' Только до перезагрузки.')
 }
 return {draw,show,compare,connect,pair(id){
    if(id!==obj&&memory.pocket.includes(obj)&&memory.pocket.includes(id))show(obj,'bag',id)
   },back(){if(mode==='bag')game.command('bag');else resume()},
   flip(){
     if(keepsakes[obj]){
       const reverse=Math.cos(pitch)>0
       spin=reverse?PI:2*PI;twist=0
       if(reverse)nightShift.stamp(obj)
       else $('pairNote').textContent=note(obj)
     }else spin=pitch+PI
     hold=Infinity
   },zoom(){zoom=zoom>1?1:1.39;panel.querySelector('[data-act=zoom]').textContent=zoom>1?'Отдалить':'Приблизить'}}
}
function bag(){
 const list=remaining()
 const kind=relicPair(memory.pocket)
 const signal=memory.pocket.length>1?({
  lost:'Вещи в сумке постукивают. Надо их сопоставить.',
  hell:'От узла и печати слышны шаги. ',
  sky:'В линзе горят окна. '
 })[memory.heardPair===kind?kind:'lost']:''
 const meter=memory.pager?collection.totals(memory):null
 const receiver=meter?'<button class="receiverLink" data-act="receiver">Пейджер　'+meter.count+' / '+meter.max+'</button>':''
 const things=list.map(id=>{
   const n=bagPrints.indexOf(id),x=n%bagColumns,y=Math.floor(n/bagColumns)
   return button('inspect-'+id,'<i aria-hidden="true" style="--x:'+(-100*x)+'%;--y:'+(-100*y)+'%"></i><span>'+objectName(id)+'</span>')
 }).join('')
 if(page!=='inspect'&&page!=='pair')sound.fx('satchel')
 overlay('bag','<article class="satchel"><h2>Сумка</h2>'+receiver+'<div class="leather"><div class="strap" aria-hidden="true"></div>'+
   '<div class="flap" aria-hidden="true"><i></i><b>06·13</b><i></i></div>'+
   '<nav aria-label="Содержимое сумки" style="--sheet-width:'+bagColumns*100+'%;--sheet-height:'+bagRows*100+'%">'+(things||(receiver?'':'<p>Пока пусто.</p>'))+'</nav>'+
   '<div class="welt" aria-hidden="true"><i></i><i></i></div></div>'+
   (signal?'<p>'+signal+'</p>':'')+'<div class="foot">'+back+'</div></article>')
}
function tryLock(room){
 const [title,text]=sockets[room]
 const bag=remaining(),list=bag.filter(id=>id!=='floatKey'&&!apartmentKeys[id]&&!keepsakes[id])
 const descend=room==='bunker'?button('descend','Спуститься без света'):''
 overlay('fit','<article class="panel"><h2>'+title+'</h2><p>'+text+'</p><p id="rejection">'+(list.length?'Что здесь подойдёт?':bag.length?'Здесь мои находки не пригодятся.':'Сумка пуста.')+'</p><nav>'+descend+list.map(id=>button('use-'+id,objectName(id))).join('')+back+'</nav></article>')
}
