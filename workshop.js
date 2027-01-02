'use strict'
const workshop=(()=>{
 const face=(drawing,buttons)=>`<style>
 .apparatus{margin:.5em auto;color:#e3c991;text-align:center}
 .apparatus svg{display:block;width:100%;height:auto;max-height:30vh;margin:auto auto .6em;font:15px monospace;fill:currentColor;text-anchor:middle}
 .apparatus .keys{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
 .apparatus .keys button{width:auto;margin:0;min-height:40px;padding:.45em .7em;font-size:clamp(14px,2vw,17px)}
 .apparatus .rotor{transform-box:fill-box;transform-origin:center}
 @keyframes spoolSpin{to{transform:rotate(360deg)}}
 </style><div class="apparatus"><svg viewBox="0 0 380 184">
 <defs><linearGradient id="bakelite" x2="0" y2="1"><stop stop-color="#474139"/><stop offset="1" stop-color="#1b1916"/></linearGradient></defs>
 <rect x="1" y="1" width="378" height="182" rx="9" fill="url(#bakelite)" stroke="#897254"/>
 ${[10,370].map(x=>[10,174].map(y=>`<circle cx="${x}" cy="${y}" r="3" fill="#12110e" stroke="#95866e"/>`).join('')).join('')}
 ${drawing}</svg><nav class="keys">${buttons.map(([a,label])=>toolKey(a,label)).join('')}</nav></div>`
 const redroom={
  start:()=>({step:0,elapsed:0}),
  view(s){
   return face(`<rect x="19" y="15" width="236" height="154" rx="14" fill="#290f0d" stroke="#a86446" stroke-width="5"/>
   <rect x="30" y="26" width="214" height="132" rx="8" fill="#100909" stroke="#78311f"/>
   ${s.step?`<g transform="rotate(-3 137 92)"><rect x="43" y="30" width="188" height="124" fill="${s.step===1?'#bf6551':'#f3d9b4'}"/>
   <image id="bathImage" x="50" y="34" width="174" height="116" opacity="0"/>
   <rect id="bathFog" x="43" y="30" width="188" height="124" fill="#1e0a07" opacity="0"/></g>`:''}
   <circle cx="314" cy="76" r="48" fill="#dec69d" stroke="#110f0d" stroke-width="5"/>
   ${Array.from({length:15},(_,i)=>`<path transform="rotate(${i*24} 314 76)" d="M314 33v${i%5?5:10}" stroke="#422b1f" stroke-width="2"/>`).join('')}
   <path id="bathHand" d="M314 85V40" stroke="#9e2716" stroke-width="3"/><circle cx="314" cy="76" r="4" fill="#251411"/>
   <text id="bathTime" x="314" y="151">0,0 с</text>`,[[['paper','Положить бумагу'],['expose','Дать экспозицию'],['dip','В проявитель'],['lift','Вынуть снимок']][s.step]])
  },
  move(s,a){
   if(['paper','expose','dip','lift'][s.step]!==a)return false
   sound.fx(['paper','click','splash','splash'][s.step],0,.56)
   if(s.step===3){
    if(s.elapsed>=7000&&s.elapsed<=9000)return true
    s.msg=s.elapsed<7000?'Бледная полоска. Больше ничего не видно.':'Вся бумага почернела. В пачке ещё есть листы.'
    s.elapsed=s.step=0
   }else s.msg=['Лист лёг в рамку.','Лампа вспыхнула и погасла.','По краям бумаги пошли пузырьки.'][s.step++]
   return false
  },
  mount(s){
   if(s.step!==3)return ()=>{}
   const plate=$('bathImage'),fog=$('bathFog'),hand=$('bathHand'),clock=$('bathTime')
   graphics.then(files=>{if(plate.isConnected)plate.setAttribute('href',files.bridgePrint)})
   let last=performance.now(),frame
   function advance(){
    const now=performance.now(),previous=s.elapsed
    if(!document.hidden)s.elapsed=Math.min(15000,s.elapsed+now-last)
    last=now
    const t=s.elapsed/1000
    if(Math.floor(t)>Math.floor(previous/1000))sound.fx('click',0,.23)
    plate.setAttribute('opacity',Math.min(1,(t/7)**2))
    fog.setAttribute('opacity',Math.min(1,Math.max(0,(t-9)/2)))
    hand.setAttribute('transform',`rotate(${24*t} 314 76)`)
    clock.textContent=t.toFixed(1).replace('.',',')+' с'
   }
   function tick(){advance();if(s.elapsed<15000)frame=requestAnimationFrame(tick)}
   tick()
   document.addEventListener('visibilitychange',advance)
   return ()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',advance);if(s.step===3)advance()}
  }
 }
 const route=['left','head','right']
 const lab={
  start:()=>({thread:0,reverse:false,fast:false}),
  view(s){
   const spool=(x,r)=>`<g transform="translate(${x} 65)"><circle r="53" fill="#181411" stroke="#a7916e" stroke-width="3"/>
   <circle r="${r}" fill="#59372a"/><g class="rotor" style="${s.running?'animation:spoolSpin '+(s.fast?1:2)+'s linear 2 '+(s.reverse?'reverse':'normal'):''}">
   ${[0,120,240].map(a=>`<path transform="rotate(${a})" d="M-9 0L-6 -50H6L9 0" fill="#b09a78"/>`).join('')}
   <circle r="15" fill="#d2bb92"/><circle r="5" fill="#171414"/></g></g>`
   return face(`${spool(81,46)}${spool(299,19)}
   <text x="190" y="34">ЛЕНТА</text><text x="190" y="55">← 19,05</text>
   <text x="190" y="89" fill="#f2dfa7">${s.reverse?'◀':'▶'} ${s.fast?'19,05':'9,53'}</text>
   <rect x="164" y="113" width="52" height="29" rx="5" fill="#191713" stroke="#ba9968"/>
   ${[105,275].map(x=>`<circle cx="${x}" cy="131" r="11" fill="#797264" stroke="#dec69d"/><circle cx="${x}" cy="131" r="4" fill="#201e1a"/>`).join('')}
   <path d="M35 65${s.thread?['Q40 142 105 143','Q160 146 190 143','L275 143Q319 143 318 65'].slice(0,s.thread).join(' '):'L40 100'}" fill="none" stroke="#e1a25b" stroke-width="3"/>
   <text x="105" y="167">I</text><text x="190" y="167">ГОЛОВКА</text><text x="275" y="167">II</text>`,
   s.thread<3?[['left','Ролик I'],['head','Головка'],['right','Ролик II']]:[['reverse',s.reverse?'Вперёд':'Реверс'],['speed','Скорость'],['play','Пуск'],['reset','Снять ленту']])
  },
  move(s,a){
   s.running=false
   if(a==='reset'){s.thread=0;s.msg='Лента свободна.'}
   else if(s.thread<3){
    if(a!==route[s.thread]){s.thread=0;s.msg='Лента соскочила с направляющей.'}
    else s.msg=['Край лёг в паз.','Плёнка касается головки.','Приёмная катушка натянула ленту.'][s.thread++]
   }else if(a==='reverse'){s.reverse=!s.reverse;s.msg=s.reverse?'К началу.':'К концу.'}
   else if(a==='speed'){s.fast=!s.fast;s.msg=s.fast?'19,05 см/с':'9,53 см/с'}
   else if(a==='play'){
    if(s.reverse&&s.fast){sound.fx('reel');return true}
    s.running=true
    s.msg=!s.fast?'Низкий гул. Удары тянутся один за другим.':'Сперва звон, потом удар. Будто всё задом наперёд.'
    sound.fx(s.fast?'scanner':'breath',s.reverse?-.35:.35,.45)
   }
   sound.fx('click')
   return false
  },
  mount(s){
   if(!s.running)return ()=>{}
   let n=0
   const id=setInterval(()=>{
    sound.fx('click',(s.reverse?-1:1)*(n/8-.5),.32)
    if(++n===9){clearInterval(id);s.running=false}
   },s.fast?200:400)
   return ()=>{clearInterval(id);s.running=false}
  }
 }
 const bunker={
  start:()=>({lines:[true,true,true],reserve:false,tripped:false}),
  view(s){
   const rows=['СВЕТ','ВЕНТИЛЯЦИЯ','ЛЕСТНИЦА']
   return face(`${s.tripped?'<circle cx="96" cy="97" r="44" opacity="0" fill="#ffe2aa"><animate attributeName="opacity" values=".9;0" dur=".36s"/></circle>':''}<text x="99" y="28">ВСТАВКА · 6 А</text><text x="279" y="28" fill="${s.tripped?'#ff8b67':'#e3c991'}">${s.tripped?'ОТСЕЧКА':'ВВОД ОТКЛ.'}</text>
   <path d="M45 51V146M45 51H175M45 146H175M45 97H84l6 -6m12 13l6 -7H175" stroke="#bf9254" stroke-width="3" fill="none"/>
   <circle cx="96" cy="97" r="14" fill="#150e09" opacity=".8"/><path d="M84 94l9 5 -4 -9m17 11l-6 -8" stroke="#d87a43" fill="none"/>
   <path d="M60 97V74H130V97" stroke="${s.reserve?'#ffd88a':'#928572'}" stroke-dasharray="${s.reserve?'none':'4 4'}" fill="none" stroke-width="2"/>
   ${rows.map((name,i)=>`<g transform="translate(175 ${51+i*46})"><circle r="4"/><path d="M0 0L29 ${s.lines[i]?0:-18}" stroke="#f4d390" stroke-width="4"/><circle cx="30" r="4"/><text x="102" y="5">${name}</text><text x="169" y="5">3А</text></g>`).join('')}`,
   [...rows.map((name,i)=>['line'+(i+1),name+' '+(s.lines[i]?'●':'○')]),['reserve','Резерв '+(s.reserve?'●':'○')],['power','Подать ток']])
  },
  move(s,a){
   const i=['line1','line2','line3'].indexOf(a)
   if(i>=0)s.lines[i]=!s.lines[i]
   else if(a==='reserve')s.reserve=!s.reserve
   else if(a==='power'){
    if(s.lines[0]&&!s.lines[1]&&s.lines[2]&&s.reserve){sound.fx('relay');return true}
    s.msg=s.lines[1]?'Хлопок. От второй линии пахнет гарью.':!s.reserve?'Автомат выбило. На основной шине копоть.':'Стрелка дрогнула. Цепь освещения разомкнута.'
    Object.assign(s,this.start(),{tripped:true})
    sound.fx('locked');return false
   }else return false
   s.tripped=false
   s.msg=s.reserve?'Замкнулась резервная перемычка.':'Под стеклом чернеет оплавленный провод.'
   sound.fx('click')
   return false
  },
  mount(){return ()=>{}}
 }
 return {redroom,lab,bunker}
})()
