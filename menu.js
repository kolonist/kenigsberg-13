"use strict";
const $=s=>document.getElementById(s),home=$('home'),panel=$('screen'),stage=$('world'),splash=$('splash')
const saveKey='kenigsberg-13.v1'
const accessKey='kek_mode',legacyAccessKey=saveKey+'.line'
let unlocked=false,rehearsal=false
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
// The walking edition starts with a clean journal. Settings and access
// live in their own keys and survive this one-time format boundary.
function freshWalk(){return {walk:1,found:[],phone:null}}
function loadWalk(){
 const saved=read(saveKey,null)
 if(saved?.walk===1&&Array.isArray(saved.found))return saved
 if(saved)try{localStorage.removeItem(saveKey)}catch{}
 return freshWalk()
}
let saveRevision=0
function write(key,value){
 if(key===saveKey)saveRevision++
 if(rehearsal)return true // The phone still connects, but nothing leaves this session.
 try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}
}
let pref={volume:.85,music:.78,muted:false,quality:'auto',fps:false,...read(saveKey+'.sound',{})}
const i18n=createLanguage(pref)
i18n.refresh()
const qualityNames=['Минимум','Низкая','Экономная','Средняя','Высокая','Улучшенная','Максимум']
// Older browsers may still have the original two manual presets saved.
function manualStep(mode){
 if(mode==='low')return 3
 if(mode==='high')return qualityNames.length
 const n=Number(mode)
 return Number.isInteger(n)&&n>=1&&n<=qualityNames.length?n:0
}
pref.quality=String(manualStep(pref.quality)||'auto')
const stepLabel=n=>n+'/'+qualityNames.length
let memory=loadWalk(),game=null,page='home',returnPage='home',busy=false,activeIndex=0,scene='menu',lastTime=0
function updateVolumeButton(){
 const button=$('volume'),enabled=sound.enabled()
 button.classList.toggle('muted',!enabled)
 button.title=i18n.text(enabled?'Выключить звук':'Включить звук')
 button.setAttribute('aria-label',button.title)
}
sound.onstatechange=updateVolumeButton
const fullscreenRoot=document.documentElement
const isFullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
function updateFullscreenButton(){
 const button=$('fullscreen'),full=isFullscreen()
 button.classList.toggle('full',full)
 button.title=i18n.text(full?'Выйти из полноэкранного режима':'На весь экран')
 button.setAttribute('aria-label',button.title)
}
async function toggleFullscreen(){
 try{
  if(isFullscreen())
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (fullscreenRoot.requestFullscreen||fullscreenRoot.webkitRequestFullscreen).call(fullscreenRoot)
 }catch{
  // The browser can deny a request or exit before the second click.
  updateFullscreenButton()
 }
}
$('fullscreen').hidden=!(document.fullscreenEnabled??document.webkitFullscreenEnabled)
document.addEventListener('fullscreenchange',updateFullscreenButton)
document.addEventListener('webkitfullscreenchange',updateFullscreenButton)
updateFullscreenButton()
function applySound(){
 sound.settings(+pref.volume,+pref.music,pref.muted)
 updateVolumeButton()
 write(saveKey+'.sound',pref)
}
function button(act,text){return '<button data-act="'+act+'">'+text+'</button>'}
function navigation(items){return items.map(it=>button(...it)).join('')}
function wordmark(){
 let canvas=$('wordmark'),c=canvas.getContext('2d',{willReadFrequently:true})
 canvas.width=1960;canvas.height=344
 c.font='600 360px Oswald, Impact, sans-serif';c.textBaseline='alphabetic'
 let str='KENIGSBERG-13',met=c.measureText(str)
 let height=met.actualBoundingBoxAscent+met.actualBoundingBoxDescent
 c.setTransform(1928/met.width,0,0,306/height,13,323-met.actualBoundingBoxDescent*306/height)
 c.fillStyle='#e7e5dd';c.fillText('KENIGSBERG',0,0)
 c.fillStyle='#cb4e40';c.fillText('-13',c.measureText('KENIGSBERG').width,0)
 c.resetTransform()
 let image=c.getImageData(0,0,1960,344),p=image.data
 for(let i=3;i<p.length;i+=4)if(p[i])p[i]*=Math.random()<.028?.1:.77+.23*Math.random()
 c.putImageData(image,0,0);c.globalCompositeOperation='destination-out'
 for(let i=0;i<13500;i++){
  c.fillStyle='rgba(0,0,0,'+Math.random()+')'
  c.fillRect(Math.random()*1960,Math.random()*344,Math.random()**4*9+1,Math.random()**4*5+1)
 }
}
wordmark()
let particles=Array.from({length:190},()=>[Math.random(),Math.random(),.15+Math.random()**3,Math.random()*10])
function weather(t,dt){
 let w=$('weather'),c=w.getContext('2d'),W=innerWidth,H=innerHeight
 if(w.width!=W||w.height!=H){w.width=W;w.height=H}
 c.clearRect(0,0,W,H)
 for(let p of particles){
  p[0]=(p[0]+dt*(.011+.018*Math.sin(p[3]+t*.8))*p[2]+1)%1;p[1]=(p[1]+dt*.052*p[2])%1
  c.fillStyle='rgba(222,232,245,'+(.34*p[2])+')';c.beginPath();c.ellipse(p[0]*W,p[1]*H,p[2]*1.7,p[2]*2.4,-.54,0,6.284);c.fill()
 }
}
function selectIndex(i){
 let list=Array.from((panel.hidden?home:panel).querySelectorAll(page==='references'?'.referenceSheets button':'nav button, .workface button, .foot button,.booklist button'))
 activeIndex=(i+list.length)%list.length||0
 list.forEach((b,j)=>b.classList.toggle('chosen',j==activeIndex))
 if(page==='workbench'||page==='replays'||page==='tools'||page=='book'||page==='directory'||page==='bag'||page==='tenant')list[activeIndex]?.scrollIntoView({block:'nearest'})
 return list[activeIndex]
}
function overlay(id,html){
 page=id;panel.innerHTML=html;i18n.render(panel);panel.hidden=false;panel.scrollTop=0;$('hud').hidden=true
 game?.stop();selectIndex(0)
}
function simple(id,title,content){overlay(id,'<div class="panel"><h2>'+title+'</h2>'+content+'</div>')}
const back='<button class="back" data-act="back">Назад</button>'
function hasProgress(){return memory.phone||memory.chart||memory.wireFound||memory.score||memory.tripStarted||memory.europa?.length||memory.houseSeen||memory.found.length||memory.items?.length||memory.marks?.length}
function mainMenu(){
 if(rehearsal){
  rehearsal=false
  memory=loadWalk()
 }
 scene='menu';page='home';panel.hidden=true;home.innerHTML=navigation([
 ...(memory.phone?[['continue','Продолжить']]:hasProgress()?[['continue','Вернуться к машине']]:[]),
 ['new','Новая прогулка'],...(memory.found.length||memory.score?[['book','Блокнот']]:[]),['controls','Управление'],['settings','Настройки'],
 ...(unlocked?[['trial','Режим разработчика']]:[])
 ]);i18n.render(home);splash.hidden=false;$('cinema').hidden=$('hud').hidden=true;$('captions').textContent=''
 selectIndex(0)
}
function pause(){
 if(scene!=='play')return
 if(rehearsal){game.command('tools');return}
 simple('pause','Пауза','<nav>'+navigation([['resume','Вернуться'],...(memory.chart?[['map','Карта']]:[]),['book','Блокнот'],['bag','Сумка'],['controls','Управление'],['settings','Настройки'],['new','Начать заново'],['quit','В главное меню']])+'</nav>')
}
function resume(){
 if(page==='read')panel.innerHTML=''
 fpsMeter.reset()
 page='world';panel.hidden=true;$('hud').hidden=scene!=='play';splash.hidden=true
 game?.stop()
}
function goBack(){
 if(page==='references'){references.close();return}
 if(page==='workbench'){game.command('leave-work');return}
 if(page==='read')sound.eject()
 if(['read','exhibit','cloakNote','doorSlip'].includes(page)&&game?.command('draw-addresses'))return
 if(page=='home')return
 if(page==='receiver'){bag();return}
 if(page==='replays'){game.command('tools');return}
 if(page==='bagSlip'||(page==='waterNote'||page==='read')&&returnPage==='bag'){bag();return}
 if(page==='valves'||page==='waterNote'){resume();return}
 if(page==='tenant'){nightShift.close();return}
 if(page==='slip'){game.command('close-slip');return}
 if(page=='inspect')game.examine.back()
 else if(page==='pair')game.command('bag')
 else if(page==='tripNotes'||page==='score'&&returnPage==='book')game.book()
 else if(['errand','cloakNote','doorSlip','piano','score','fit','bag','passage','exhibit','directory','west','supper'].includes(page))resume()
 else if(page=='error')mainMenu()
 else if(page=='pause'||page==='tools')resume()
 else if((page=='read')&&returnPage=='book')game.book()
 else if(['book','map','read'].includes(page)&&scene=='play')resume()
 else if(scene=='menu')mainMenu()
 else pause()
}
function row(k,v){return '<div class="row"><span>'+k+'</span><span>'+v+'</span></div>'}
function controls(){
 simple('controls','Управление',row('Шаг · назад','W / S  или  ↑ / ↓')+row('Поворот','A / D  или  ← / →')+row('Бег · разворот','Shift  /  X')+
 row('Действие · фонарь','E  /  F')+row('Карта · блокнот','M  /  J')+row('Сумка','I')+row('Камера за спину','C')+row('Пауза · назад','Esc')+
 '<p>Зажмите кнопку мыши или проведите по экрану, чтобы осмотреться. На телефоне двигайтесь левым стиком. Светлая точка отмечает вещь, которую можно забрать. Помехи укажут на находки, входы с ними, плакаты и загадки. Снимите трубку таксофона, чтобы сохранить позицию.</p>'+back)
}
function settings(){
 function range(k,title){return '<label class="row">'+title+'<input type="range" min="0" max="1" step=".01" data-set="'+k+'" value="'+pref[k]+'"></label>'}
 const levels=[['auto','Автоматически'],...qualityNames.map((name,i)=>[String(i+1),stepLabel(i+1)+' · '+name])]
 const language='<label class="row">Язык<select data-set="language">'+
   ['ru','en'].map(code=>'<option lang="'+code+'" value="'+code+'" '+(pref.language===code?'selected':'')+'>'+(code==='ru'?'Русский':'English')+'</option>').join('')+
   '</select></label>'
 simple('settings','Настройки',language+range('volume','Общий звук')+
 range('music','Музыка')+'<label class="row">Графика<select data-set="quality">'+levels.map(([k,v])=>'<option value="'+k+'" '+(pref.quality===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 '<label class="row fps-switch">Счётчик FPS<input type="checkbox" role="switch" data-set="fps" '+(pref.fps?'checked':'')+'></label>'+
 '<p>В блокноте остаются прочитанные объявления. Записки можно перечитать в сумке. Сохранения хранятся в этом браузере.</p>'+back)
}
// RAF timestamps can be older than the callback. Measure the actual
// intervals at the start of the loop, before the simulation clamps dt.
// Keep decreasing peaks so a brief stall remains readable for 3 seconds.
const fpsMeter=(()=>{
 const box=$('fps'),[rate,mode,detail,peak]=box.children
 let start=0,frames=0,previous=0,width=0,height=0,selection,last=0
 const peaks=[]
 function reset(){
   if(!box.hidden)box.hidden=true
 }
 function update(adaptive,factor){
   const now=frameStart||performance.now()
   if(box.hidden){
     start=now;frames=previous=peaks.length=0
     box.hidden=false
     rate.textContent='— FPS';peak.textContent=i18n.text('Макс. за 3 с · — мс')
     peak.classList.remove('slow')
   }else if(now>last){
     const gap=now-last
     while(peaks.length&&peaks[0].at<=now-3000)peaks.shift()
     while(peaks.length&&peaks[peaks.length-1].gap<=gap)peaks.pop()
     peaks.push({at:now,gap})
     frames++
     const refresh=now-start>=500
     if(refresh){
       const value=Math.round(1000*frames/(now-start))+' FPS'
       if(rate.textContent!==value)rate.textContent=value
       start=now;frames=0
     }
     if(refresh||gap>=40&&gap===peaks[0].gap){
       const text=i18n.text('Макс. за 3 с · '+Math.round(peaks[0].gap)+' мс')
       if(peak.textContent!==text)peak.textContent=text
       peak.classList.toggle('slow',peaks[0].gap>=40)
     }
   }
   last=now
   if(previous===factor&&selection===pref.quality&&width===stage.width&&height===stage.height)return
   previous=factor;selection=pref.quality;width=stage.width;height=stage.height
   const manual=manualStep(selection),step=manual||adaptive.step
   mode.textContent=i18n.text(manual?'Вручную ':'Авто ')+stepLabel(step)
   detail.textContent=i18n.text(qualityNames[step-1])+' · '+width+'×'+height
 }
 return {reset,update}
})()
// Keep deferred loads (rooms, maps) on this page's release.
const assetQuery=new URL(document.currentScript.src).search
const scripts=new Map()
function loadScript(name){
 if(!scripts.has(name))scripts.set(name,new Promise((ok,fail)=>{
   const s=document.createElement('script');s.src=name+'.js'+assetQuery;s.async=false;s.onload=ok;s.onerror=()=>{scripts.delete(name);fail(Error('Не удалось загрузить '+name+'.js'))};document.head.appendChild(s)
 }))
 return scripts.get(name)
}
const assets=['render','actor','car','phone','landmarks','district','elevations','terrain','viaduct','gallery','wharf','pregolya','entrances','university','market','office','frontages','facades','exchange','leninsky','october','north','fish','port','centre','pond','south','uptown','island','east','square','westend','lowbank','midway','yards','streets','sidewalks','frost','gardens','wreck','routes','city','case','streetlife','courtlife','sculpture','props','inventory','papers','negatives','tenants','darkroom','mechanisms','last','map','workshop','craft','bench','game']
// file:// can block web fonts and taint the shared WebGL texture canvas.
// If the optional bundle is missing, keep the system font and generated tiles.
const graphics=location.protocol==='file:'
 ?loadScript('local-assets').then(()=>localAssets).catch(e=>{console.warn(e);return {}})
 :Promise.resolve({font:'oswald.ttf'+assetQuery,bridgePrint:'bridge-print.webp'+assetQuery,platformA:'platform-a.webp'+assetQuery,platformB:'platform-b.webp'+assetQuery,coatPrint:'coat-print.webp'+assetQuery,masonry:'masonry.webp'+assetQuery,tabby:'tabby.webp'+assetQuery,finishes:'finishes.webp'+assetQuery,pantry:'pantry.webp'+assetQuery,freezer:'freezer.webp'+assetQuery,
    weathering:'weathering.webp'+assetQuery,casements:'casements.webp'+assetQuery,shops:'shops.webp'+assetQuery,motors:'motors.webp'+assetQuery,
    dusk:Array.from({length:48},(_,i)=>'dusk-'+i+'.webp'+assetQuery)})
graphics.then(({font:src})=>{
 if(!src)return
 const font=new FontFace('Oswald','url('+src+')',{weight:'200 700',display:'swap'})
 document.fonts.add(font)
 return font.load().then(wordmark)
}).catch(e=>console.warn(e))
function preheat(){return Promise.all(assets.map(loadScript))}
function problem(e){
 console.error(e);busy=false;$('black').style.opacity=0
 simple('error','Ошибка','<p id="issue"></p>'+button('home','В главное меню'));$('issue').textContent=i18n.text(e.message)
}
async function start(fresh,trial=false){
 if(busy)return
 busy=true;$('black').style.opacity=1
 try{
  await Promise.all([preheat(),new Promise(r=>setTimeout(r,370))])
  if(!game)game=createGame()
  if(trial){rehearsal=true;memory={found:[],phone:null,chart:true}}
  else if(fresh){memory=freshWalk();write(saveKey,memory)}
  game.begin(fresh,trial?bridgeCrash.exit:null);resume();$('black').style.opacity=0;busy=false
  if(trial)pause()
 }catch(e){problem(e)}
}
function action(act){
 // Decide before unlock() can turn a silent first click into a mute.
 if(act==='mute'){
  pref.muted=sound.enabled()
  if(!pref.muted&&+pref.volume===0){
   pref.volume=pref.lastVolume||.85
   const slider=panel.querySelector('[data-set="volume"]')
   if(slider)slider.value=pref.volume
  }
  applySound()
  if(!pref.muted)sound.unlock()
  updateVolumeButton()
  return
 }
 if(act==='full'){toggleFullscreen();return}
 if(busy)return
 sound.unlock()
 updateVolumeButton()
 if(!['interact','read'].includes(act))sound.fx('click')
 switch(act){
 case 'trial':if(unlocked&&page==='home')start(false,true);break
 case 'disconnect':
  if(rehearsal){
   unlocked=false;mainMenu()
  }
  break
 case 'new':
  if(hasProgress()||scene=='play')simple('reset','Новая прогулка','<p>Сохранение у таксофона, находки и записи в блокноте будут удалены. Начать с первой сцены?</p><nav>'+navigation([['back','Отмена'],['fresh','Начать заново']])+'</nav>')
  else start(true)
  break
 case 'fresh':start(true);break
 case 'continue':start(false);break
 case 'controls':controls();break
 case 'settings':settings();break
 case 'pause':pause();break
 case 'resume':resume();break
 case 'back':goBack();break
 case 'home':mainMenu();break
 case 'quit':simple('quit','Выйти в меню?','<p>Находки и записи сохранятся. Продолжить можно будет только с последнего звонка из таксофона.</p><nav>'+navigation([['resume','Остаться'],['home','Выйти в меню']])+'</nav>');break
 case 'book':if(!game){preheat().then(()=>{game=createGame();game.book()}).catch(problem)}else game.book();break
 default:game?.command(act)
 }
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.buttons)return
 const item=e.target.closest('nav button')
 if(item&&page==='workbench'){
   const i=[...panel.querySelectorAll('.workface button')].indexOf(item)
   if(i>=0&&i!==activeIndex)selectIndex(i)
   return
 }
 if(item&&!item.classList.contains('chosen')){selectIndex([...item.parentNode.children].indexOf(item));sound.fx('select')}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b)return
 // A pointer click must leave Space and Enter available to the walk.
 if(e.detail&&b.closest('#utils'))b.blur()
 action(b.dataset.act)
})
document.addEventListener('input',e=>{
 const k=e.target.dataset.set
 if(!k)return
 if(k==='language'){
   const language=e.target.value
   if(!['ru','en'].includes(language)||pref.language===language)return
   pref.language=language
   write(saveKey+'.sound',pref)
   i18n.refresh()
   updateVolumeButton()
   updateFullscreenButton()
   fpsMeter.reset()
   game?.command('language')
   if(scene==='menu')mainMenu()
   settings()
   panel.querySelector('[data-set="language"]').focus({preventScroll:true})
   return
 }
 if(k==='fps'){
   pref.fps=e.target.checked
   write(saveKey+'.sound',pref)
   fpsMeter.reset()
   return
 }
 pref[k]=e.target.value
 if(k==='volume'&&+pref.volume>0)pref.lastVolume=+pref.volume
 if(k!=='quality')pref.muted=false
 applySound()
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||busy)return
 const k=e.code
 if(e.repeat)return
 if(page==='tools'&&k==='KeyM'){e.preventDefault();action('map');return}
 if(e.target.matches('select,input')&&k!='Escape')return
 if(k=='Tab')return
 if((k==='Enter'||k==='Space')&&e.target.offsetWidth&&e.target.matches('button:focus-visible')&&(page!=='world'||e.target.closest('#utils')))return
 if(k=='Escape'||k=='KeyM'&&page=='map'||k=='KeyJ'&&page=='book'||k=='KeyI'&&page=='bag'){
  e.preventDefault();if(page!='world')goBack();else if(scene=='play')pause();else game?.command('skip');return
 }
 if(page!='world'){
  if(page==='references'&&['ArrowDown','ArrowUp','KeyS','KeyW'].includes(k)){
    e.preventDefault();panel.scrollBy(0,(['KeyS','ArrowDown'].includes(k)?1:-1)*panel.clientHeight*.65);return
  }
  if(page==='piano'&&k==='KeyJ'){e.preventDefault();game.command('peek-score');return}
  if(page==='piano'&&/^(Digit|Numpad)[1-5]$/.test(k)){
   e.preventDefault();game.command('tone-'+k.slice(-1));return
  }
  if(page==='read'&&returnPage==='book'&&k.startsWith('Arrow')){
    e.preventDefault()
    if(k==='ArrowLeft'||k==='ArrowRight')panel.querySelector('[data-turn="'+(k==='ArrowLeft'?'left':'right')+'"]')?.click()
    else{
      const spread=panel.querySelector('.spread')
      const scroll=spread.clientHeight?spread:panel.querySelector('.transcript')
      scroll.scrollBy(0,(k==='ArrowUp'?-1:1)*scroll.clientHeight*.75)
    }
    return
  }
  if(k==='KeyR'&&page==='read'){game?.command('reverse-paper');return}
  if(scene==='play'&&(page==='book'&&k==='KeyM'||page==='map'&&k==='KeyJ')){
    e.preventDefault();if(k==='KeyJ')game.book();else game.command('map')
    return
  }
  let d=['ArrowDown','KeyS'].includes(k)?1:['ArrowUp','KeyW'].includes(k)?-1:0
  if(page==='errand'&&panel.querySelector('.tripPad')){
    if(['ArrowRight','KeyD'].includes(k))d=1
    else if(['ArrowLeft','KeyA'].includes(k))d=-1
    else if(d&&activeIndex<18)d=d>0&&activeIndex>=9?19-activeIndex:activeIndex<9&&d<0?-1-activeIndex:d*9
    else if(d<0)d=9-activeIndex
  }
  if(page==='tenant'||page==='valves'||page==='workbench'){
    if(['ArrowRight','KeyD'].includes(k))d=1
    if(['ArrowLeft','KeyA'].includes(k))d=-1
    if(/^(Digit|Numpad)\d$/.test(k)){
      const n=+k.slice(-1),pad=panel.querySelector('.digits')
      const b=pad?pad.querySelector('[data-act="tenant-'+n+'"]'):panel.querySelectorAll('nav button')[n-1]
      if(b){e.preventDefault();b.click()}
      return
    }
  }
  if(page==='bag'){
    const items=[...panel.querySelectorAll('nav button')]
    if(d&&items.length){
      const cols=items.filter(el=>el.offsetTop===items[0].offsetTop).length
      d=d<0?(activeIndex===items.length?-1:activeIndex<cols?-activeIndex-1:-cols):
        activeIndex===items.length?1:min(cols,items.length-activeIndex)
    }
    if(['ArrowRight','KeyD'].includes(k))d=1
    if(['ArrowLeft','KeyA'].includes(k))d=-1
  }
  if(d){selectIndex(activeIndex+d);sound.fx('select');e.preventDefault()}
  if(['Space','Enter','KeyE'].includes(k)){
   e.preventDefault()
   if(page==='map'){goBack();return}
   let b=selectIndex(activeIndex)||panel.querySelector('button')
   if(b)b.click()
  }
  return
 }
 game.key(k,true);if(k.startsWith('Arrow')||k=='Space')e.preventDefault()
})
document.addEventListener('keyup',e=>game?.key(e.code,false))
document.addEventListener('visibilitychange',()=>{sound.muteForTab(document.hidden);if(document.hidden&&scene=='play'&&page=='world')pause()})
window.addEventListener('blur',()=>game?.stop())
// Carry the fractional frame across refreshes (e.g. 90/144 Hz). Allow for
// rounded RAF timestamps at 60 Hz. Never replay a backlog after a stall.
const frameInterval=1000/60
let frameStart=0,nextFrame=0
function loop(ms){
 if(ms+.5<nextFrame){requestAnimationFrame(loop);return}
 if(!nextFrame||ms-nextFrame>=frameInterval-.5)nextFrame=ms
 // Some refresh clocks tick every 16666 microseconds. Without a bounded
 // rounding correction they lose a whole frame every 10–12 seconds.
 // Keep the 60 Hz target and never advance by more than one clock unit.
 else if(nextFrame-ms>.25)nextFrame-=.001
 nextFrame+=frameInterval
 if(pref.fps)frameStart=performance.now()
 const elapsed=(ms-lastTime)*.001
 lastTime=ms
 const dt=page==='world'?elapsed:Math.min(.06,elapsed)
 try{
 if(scene=='menu'){
  if(panel.hidden)weather(ms/1000,dt)
  sound.update(dt,'menu',0)
 }else if(page=='world')game.frame(dt)
 else if(page=='inspect'){game.examine.draw(dt);sound.update(dt,'study',0)}
 else sound.update(dt,['passage','fit','pair','tenant','valves'].includes(page)?'lock':['read','book','exhibit','bag'].includes(page)?'study':'pause',0)
 }catch(e){problem(e)}
 document.body.classList.toggle('filming',page==='world'&&(scene!=='play'||$('hud').classList.contains('sequence')))
 requestAnimationFrame(loop)
}
applySound();mainMenu();requestAnimationFrame(loop)
// A private bookmark can provision this origin once. Never send its fragment
// to the server or keep it in the address bar. Only the digest ships.
async function listen(){
 const fragment=location.hash.slice(1)
 const install=/^\d{10}$/.test(fragment)
 const stored=install?null:localStorage.getItem(accessKey)
 const token=install?fragment:stored??localStorage.getItem(legacyAccessKey)
 if(!token)return
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 const hash=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
 if(hash!=='6085fee2997a53fe15f195d907590238ec1f717adf6ac7fd4d7ed137f91892aa')return
 if(install)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 // A storage failure must not cancel a verified bookmark for this visit.
 if(!stored)try{
  localStorage.setItem(accessKey,token)
  localStorage.removeItem(legacyAccessKey)
 }catch{}
 unlocked=true
 if(page==='home'&&!busy)mainMenu()
}
window.addEventListener('hashchange',()=>listen().catch(()=>{}))
listen().catch(()=>{})
setTimeout(()=>preheat().catch(()=>{}),950)

