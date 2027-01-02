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
    clock.textContent=pref.language==='en'?t.toFixed(1)+' s':t.toFixed(1).replace('.',',')+' с'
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
   <g transform="rotate(-8 80 46)"><rect x="43" y="32" width="76" height="23" fill="#d2c19a"/><text x="81" y="49" fill="#282322">19 см/с</text></g>
   <path d="M37 67L39 104" stroke="#b23120" stroke-width="8"/>
   <path d="M148 32v16q0 11 12 11h60q12 0 12-11V32" stroke="#746153" stroke-width="4" fill="none"/>
   <rect x="177" y="40" width="26" height="16" stroke="#aaa287" fill="none"/>
   <text x="190" y="89" fill="#f2dfa7">${s.reverse?'◀':'▶'} ${s.fast?'19,05':'9,53'}</text>
   <rect x="164" y="113" width="52" height="29" rx="5" fill="#191713" stroke="#ba9968"/>
   ${[105,275].map(x=>`<circle cx="${x}" cy="131" r="11" fill="#797264" stroke="#dec69d"/><circle cx="${x}" cy="131" r="4" fill="#201e1a"/>`).join('')}
   <path d="M94 132q10 20 22 0M264 132q10 20 22 0M164 140h52" stroke="#211610" stroke-width="5" fill="none"/>
   <path d="M35 65${s.thread?['Q40 142 105 143','Q160 146 190 143','L275 143Q346 143 345 65'].slice(0,s.thread).join(' '):'L40 100'}" fill="none" stroke="#e1a25b" stroke-width="3"/>
   <text x="105" y="167">I</text><text x="190" y="167">ГОЛОВКА</text><text x="275" y="167">II</text>`,
   s.thread<3?[['left','Ролик I'],['head','Головка'],['right','Ролик II']]:[['reverse',s.reverse?'Вперёд':'Реверс'],['speed','Скорость'],['play','Пуск'],['reset','Снять ленту']])+'<p class="tapePencil">На коробке карандашом. «Снова записал с конца. Начало искать у красного ракорда».</p>'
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
    s.msg=(s.fast?'':'Глухой, растянутый звук. ')+(s.reverse?'Два удара. Долгий звон.':'Звон нарастает и вдруг обрывается. Следом два глухих хлопка.')
   }
   sound.fx('click')
   return false
  },
  mount(s){
   if(!s.running)return ()=>{}
   const stop=sound.tapeTrial?.(s.reverse,s.fast)
   return ()=>{stop?.();s.running=false}
  }
 }
 const bunker={
  start:()=>({lines:[true,true,true],reserve:false,tripped:false}),
  view(s){
   const rows=['СВЕТ','ВЕНТИЛЯЦИЯ','ЛЕСТНИЦА']
   const load=s.lines.filter(Boolean).length*3
   const amps=s.tripped?0:s.reserve?load:0
   const angle=amps*14-63
   const hot=s.reserve&&!s.tripped?'#fbce72':'#948265'
   return face(`<rect x="13" y="12" width="354" height="160" fill="#c7b991" rx="4"/>
   <g fill="#382e21" font-size="14"><text x="70" y="31">ВСТАВКА 6 А</text>
   <path d="M22 131V46H53M77 46H141V149" stroke="#382e21" stroke-width="3" fill="none"/>
   <path d="M51 46l9 -5 -4 10m23 -5 -9 5 4 -11" stroke="#73331d" fill="none" stroke-width="3"/>
   <circle cx="65" cy="46" r="13" fill="#20150c" opacity=".58"/>
   <path d="M36 46V69H97V46" stroke="${s.reserve?'#a2491c':'#635e50'}" stroke-width="3" stroke-dasharray="${s.reserve?'none':'5 5'}" fill="none"/>
   <text x="67" y="85">РЕЗЕРВ</text>
   <path d="M32 153A49 49 0 0 1 120 153" fill="none" stroke="#322a1b" stroke-width="2"/>
   <path d="M94 130Q110 135 120 153" stroke="#af3124" stroke-width="5" fill="none"/>
   <text x="38" y="142">0</text><text x="61" y="122">3</text><text x="91" y="122">6</text><text x="118" y="141">9</text>
   <path d="M76 164V128" stroke="#942518" stroke-width="3" transform="rotate(${angle} 76 164)"/>
   <text x="253" y="31">${s.tripped?'ОТСЕЧКА':'НАГРУЗКА · '+amps+' А'}</text>
   ${rows.map((name,i)=>`<g transform="translate(141 ${50+49*i})"><path d="M0 0H24L54 ${s.lines[i]?0:-18}M54 0H73" stroke="#463725" stroke-width="3" fill="none"/>
    <circle cx="54" r="5" fill="${s.lines[i]?hot:'#392719'}" stroke="#34261a"/><text x="132" y="5">${name}</text><text x="205" y="5">3А</text></g>`).join('')}</g>
   ${s.tripped?'<circle cx="65" cy="46" r="38" opacity="0" fill="#ffe2aa"><animate attributeName="opacity" values=".9;0" dur=".36s"/></circle>':''}`,
   [...rows.map((name,i)=>['line'+(i+1),name+' '+(s.lines[i]?'●':'○')]),['reserve','Резерв '+(s.reserve?'●':'○')],['power','Подать ток']])
  },
  move(s,a){
   const i=['line1','line2','line3'].indexOf(a)
   if(i>=0)s.lines[i]=!s.lines[i]
   else if(a==='reserve')s.reserve=!s.reserve
   else if(a==='power'){
    if(s.lines[0]&&!s.lines[1]&&s.lines[2]&&s.reserve){sound.fx('relay');return true}
    s.msg=!s.reserve?'Стрелка на нуле. На основной шине копоть.':s.lines[1]?'Хлопок. От вентиляции пахнет гарью.':'За дверью по-прежнему темно.'
    Object.assign(s,this.start(),{tripped:true})
    sound.fx('locked');return false
   }else return false
   s.tripped=false
   s.msg=!s.reserve?'Под стеклом чернеет оплавленный провод.':s.lines.every(Boolean)?'Стрелка ушла за красную черту.':'Замкнулась резервная перемычка.'
   sound.fx('click')
   return false
  },
  mount(){return ()=>{}}
 }
 return {redroom,lab,bunker}
})()
