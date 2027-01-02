'use strict'
// Loaded only from the private menu. These are starting conditions for the
// live game timelines. Timing, sound, text and camera belong to the game.
function replayCatalogue(city){
 const groups=[]
 function section(title){
  const clips=[]
  groups.push({title,clips})
  return (name,options)=>clips.push({name,...options})
 }
 const puzzle=section('Замки и механизмы')
 const titles={
  church:'Собор · ключ и спуск в крипту',bunker:'Бункер · включение света',lab:'Лаборатория · катушка',
  cellar:'Тайник в склепе',hospital:'Поликлиника · архив',
  lace:'Семь стежков',wire:'Пока кипит чайник',ships:'Вахта в бутылке',
  kite:'Выше проводов',film:'Между поездами',line:'Таксофон · Ночная смена',claimCheck:'Европа · Обратный билет и снимок № 32',loft:'Чердак · оживший макет'
 }
 const tenants=section('Ночная смена'),stories=section('Городские истории')
 for(const kind of Object.keys(mechanisms.scenes)){
  if(kind==='winch')continue // Both steps use the live pendant on the bridge below.
  const location=['church','bunker','loft'].includes(kind)
  const add=errands[kind]||kind==='loft'?stories:keepsakes[kind]||kind==='line'?tenants:puzzle
  const state=kind==='loft'?{found:Object.keys(errands).map(id=>id+'+')}:
   kind==='church'?{slots:[kind],items:['key']}:sockets[kind]?{slots:[kind]}:{}
  const data=kind==='lace'?{path:[0,4,2,1,3,2,0,3]}:kind==='ships'?{switch:3,mask:3}:{}
  add(titles[kind]||errands[kind]?.[1]||kind,{kind,data,state,room:location?kind:''})
 }
 const water=section('Эпроновская, 33')
 water('Поворот вентиля',{room:'postbox',valve:0,state:{water:{plumber:true,mask:18}}})
 water('Последний вентиль · вода пошла',{room:'postbox',valve:4,state:{water:{plumber:true,mask:5,primed:true}}})
 water('Сухой кран',{room:'postbox',fixture:'basin'})
 water('Кран · ключ на поплавке',{room:'postbox',fixture:'basin',state:{water:{mask:21}}})
 for(const open of [false,true])water(open?'Перечитать письмо':'Рыбацкий ящик и письмо',
  {room:'loft',fixture:'tackle',state:{items:['floatKey'],water:{open,mask:21,full:true}}})
 const school=section('Школа искусств · вахта')
 for(const [name,state] of [
  ['Оборванный провод',{wireFound:false}],['Пульс в трубке',{}],['Неверная пара',{waitingPair:12}],
  ['Первый щелчок',{waitingPair:13}],['Второй щелчок',{waitingPair:25,measure:1}],
  ['Третий щелчок · гардероб',{waitingPair:13,measure:2}],['Тишина',{resonance:true,measure:3}]
 ])school(name,{room:'school',pose:[3.423,3.09,PI],use:'lineTest',state:{wireFound:true,...state}})

 const inside=section('Внутри зданий')
 inside('УМВД · камера наблюдения',{room:'police',pose:[-3.1,-7.74,-PI/2],use:'monitor'})
 inside('Европа · лифт на −13',{room:'mall',use:'locked'})
 inside('Европа · звонок с парковки',{room:'mall',pose:[0,-9.99,0,-52],object:'lastLine'})
 inside('Европа · подъём с −13',{room:'mall',pose:[-1.574,-1.35,PI,-52],object:'europaUp',state:{deadLine:true}})
 inside('КАРО · трос на кресле',{room:'plaza',pose:[24.99,-4.67,-PI/2,8.64],event:'seatCable',state:{found:['plaza+','seatStrip']}})
 inside('КАРО · место 13',{room:'plaza',pose:[24.99,-4.67,-PI/2,8.64],object:'cinemaSeat',state:{found:['plaza+','seatStrip'],seatOpen:true}})
 inside('Калининград Плаза · разгром',{room:'plaza',pose:[0,-6,0],event:'plazaWreck'})
 inside('Плаза · тринадцатый этаж',{room:'plaza',pose:[1.91,5.86,Math.PI,4.32],object:'plazaUp'})
 inside('Плаза · брелок',{room:'plaza',pose:[0,-5.38,0,12*4.32],object:'plazaFob'})
 inside('Плаза · обратный лифт',{room:'plaza',pose:[1.91,5.86,Math.PI,12*4.32],object:'plazaDown'})
 inside('В пустой палате',{room:'hospital',pose:[0,-.4,0],event:'ward'})
 inside('Вчерашняя дата на доске',{room:'school',pose:[0,-6,0],event:'school'})
 inside('Лаборатория · дыхание',{room:'lab',pose:[0,.8,0],event:'lab'})

 const island=section('Остров и набережные')
 function face({x,z,a},d){return [x+sin(a)*d,z+cos(a)*d,-a]}
 island('Юлиус Рупп',{pose:face(rupp,1.64),object:'rupp'})
 island('Арка · следы на снегу',{pose:face(creation,1.8),object:'creation'})
 for(const s of city.spots.filter(s=>s.homlin)){
  const {x,z,yaw:a,who}=s.homlin
  island(['Дедушка Карл','Витя в кораблике','Папа Лео'][who],{pose:face({x,z,a},1.53),citizen:s})
 }
 for(const feed of [false,true])island(feed?'Сом · угощение и часы':'Сом · второй удар колокола',
  {pose:[...wharf.at(-3.9,6.1),-2.332],feed,state:{items:feed?['sprat']:[]}})
 const street=section('На улицах')
 const crossed={passages:['cellar']}
 for(const [event,name,pose,state] of [
  ['bell','Шагающие часы',[-32,-1,0]],['tram','Трамвай · кот за рулём',[38,7,0]],
  ['tracks','Следы на Медовом мосту',[2,11,PI/2],{found:['car','church']}],
  ['house','Дом Советов',[-51,-179,0]],['wire','Провод у бункера',[-164,-385,0]],
  ['square','Площадь Победы',[-480,-736,.7]],['lion','Лев у Биржи',[-226,71.5,1.57]],
  ['exposed','Камера на фасаде',[-339,-692,.65]],['motor','Машина под мостом',[-179,-152,-.51]],
  ['break','Край провала',[-295,-851,.52],{sawBreak:false}],
  ['cable','Трос под колёсами',[27,-91,PI],crossed],
  ['coal','Трубы котельной',[-260,-430,-.64]],['ambulance','Скорая помощь',[-192,-414,-.7]]
 ])street(name,{event,pose,state})
 const beacons=city.additions.filter(q=>q[2]==='play')
 for(const carousel of [0,1]){
   const [x,z,,,a]=beacons[carousel]
   street(carousel?'Маяки · ответный огонёк':'Маяк на карусели',{carousel,event:carousel?'beacon':'model',
     pose:[x-cos(a)+5*sin(a),z+sin(a)+5*cos(a),-a]})
 }
 const pendant={pose:[29.76,-77.74,0],use:'winch'}
 const battery={winchSeen:true,winchBattery:'south'}
 street('Деревянный мост · питание',{...pendant,state:battery})
 street('Деревянный мост · лебёдка',{...pendant,state:{...battery,winchReady:true}})
 const calls=section('Таксофон')
 const [from,to]=city.phones
 for(const [name,state] of [
  ['Первый звонок',{lines:[]}],['Второй номер',{lines:[to[2]]}],['Оборванная линия',{}],
  ['Плёнка',{found:['console']}],
  ['Затвор',{found:['police']}],['Пульс',{found:['hospital']}],['Школьный звонок',{found:['school']}],
  ['Три удара',crossed],['Вода в трубке',{found:['boat']}],['Переход между таксофонами',{lines:[from[2],to[2]]}]
 ])calls(name,{pose:[from[0],from[1]+1,0],call:from,to:state.lines?.length===2?to:null,state:{lines:[from[2]],...state}})
 const signs=section('Находки и отголоски')
 const {max}=collection.totals({})
 for(const [count,message] of collection.messages(max)){
   signs('Мобильник · '+count,{special:'mobile',script:{count,...message}})
 }
 for(const [special,name,pose] of [
  ['glass','Зеркальное письмо'],
  ['gust','Зонт над мостом',[5,11,1.57]],['gulls','Улов',[41,61,-.58]],
  ['keeper','Снеговик',[114,71,1.4]],['scope','Перископ',[-363,18,3]],
  ['road','Шум дороги'],['checkout','У кассы'],['station','У перрона']
 ])signs(name,{special,pose,script:mirrorNotes['cellar+'][1]})
 const story=section('Пробуждение')
 story('Пробуждение на Медовом мосту',{intro:true})
 return groups
}

function replayMenu(groups,group,index){
 const {clips}=groups[group]
 simple('replays','Катсцены',`
  <style>
   .panel:has(#replayGroup){display:flex;flex-direction:column;max-height:calc(100dvh - 54px)}
   .panel:has(#replayGroup) h2{margin-bottom:8px}
   #replayGroup{width:77%;min-width:0}
   #replayList{overflow:auto;overscroll-behavior:contain;touch-action:pan-y;gap:2px;margin:12px 0}
   #replayList button{min-height:44px;font-size:clamp(16px,2.4vh,21px);line-height:1.28;letter-spacing:.055em;flex-shrink:0}
   #replayList + .back{margin-top:0}
   @media(max-height:500px){.panel:has(#replayGroup) h2{display:none}}
  </style>
  <label class="row">Раздел<select id="replayGroup">${groups.map(({title,clips},i)=>
   '<option value="'+i+'" '+(i===group?'selected':'')+'>'+title+' · '+clips.length+'</option>').join('')}</select></label>
  <nav id="replayList">${navigation(clips.map(({name},i)=>['play-clip-'+i,name]))}</nav>${back}`)
 $('replayGroup').onchange=e=>game.command('clips-'+e.target.value)
 selectIndex(index)
}
