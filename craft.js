;(()=>{
const panel=html=>`<style>
.workface nav.craft{display:block;width:100%;max-width:480px;margin:auto;text-align:center;line-height:1.35;color:#e0d4bd}
.craft .rowC{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:6px auto}
.craft button:before,.craft button:after{display:none}
.craft button.chosen{outline:2px solid #fc9;outline-offset:1px}
.craft button{display:inline-block;text-transform:none;letter-spacing:normal;text-shadow:none;box-sizing:border-box;font:inherit;min-height:34px;padding:4px 8px;text-align:center;border:1px solid #827a68;background:linear-gradient(#464641,#222527);color:#ede2ce;box-shadow:inset 0 1px #fff2,0 2px 3px #0007}
.craft button:hover,.craft button:focus-visible{border-color:#ffdaa4;color:white}
.craft button:has(.onC){color:#201910;background:#edbd81}
.craft .plateC{position:relative;margin:6px auto}
.craft svg{display:block;width:100%;height:auto}
.craft .spotC{position:absolute;transform:translate(-50%,-50%)}
.craft .spotC button{padding:0;min-width:30px;min-height:30px;border-radius:50%;font:bold 15px monospace}
.craft .readC{font:16px/1.5 var(--mono);letter-spacing:.08em;padding:8px;color:#b1d6b3;background:#132422;box-shadow:inset 0 0 16px #000}
.craft .slipC{padding:6px;background:#d7c6a5;color:#453524;font:italic 16px/1.25 Georgia,serif}
</style><nav class="craft">${html}</nav>`
const row=(...items)=>`<div class="rowC">${items.join('')}</div>`
const key=(a,label,on=false)=>toolKey(a,on?`<span class="onC">${label}</span>`:label)
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const plate=(h,svg,keys='',w=360)=>`<div class="plateC" style="max-width:${w}px"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}</svg>${keys}</div>`
const spot=(x,y,w,h,button)=>`<div class="spotC" style="left:${100*x/w}%;top:${100*y/h}%">${button}</div>`
const slip=t=>`<div class="slipC">${t}</div>`
const read=t=>`<div class="readC">${t}</div>`
const lands=['А','Б','В','Г']
const bridges=[[0,3,68,57],[0,3,150,57],[1,3,68,145],[1,3,150,145],[0,2,288,57],[1,2,288,145],[2,3,209,101]]
const ready=s=>s.ch===6&&s.sq===2
const rhythm='••　••'
Object.assign(workshop,{
 lecture:{
  start:()=>({at:-1,ink:0,marks:0}),
  view(s){
   const map=plate(202,`<rect width="360" height="202" fill="#709697"/>
    <path d="M0 0H360V38Q170 20 0 38ZM0 202V168Q150 185 360 164V202ZM360 70Q118 100 360 132ZM20 102Q44 51 185 91Q189 128 55 124Z" fill="#d4c398" stroke="#675f49" stroke-width="2"/>
    ${bridges.map(([a,b,x,y],i)=>`<path transform="translate(${x} ${y}) rotate(${i===6?90:0})" d="M-7 -32V32H7V-32Z" fill="${s.ink>>i&1?'#942e27':'#735139'}" stroke="#ecd5af"/>`).join('')}`,
    [[105,20],[105,182],[305,101],[105,101]].map(([x,y],i)=>spot(x,y,360,202,key('land'+i,lands[i],s.at===i))).join('')+
    bridges.map(([a,b,x,y],i)=>spot(x,y,360,202,key('bridge'+i,s.ink>>i&1?'✕':i+1,!!(s.ink>>i&1)))).join(''))
   return panel('Пройти каждый мост один раз. '+(s.at<0?'Начало пути — буква.':'Сейчас здесь — '+lands[s.at])+map+
    row(key('clear','Стереть путь'))+slip('«У каждого входа есть парный выход. Исключения возможны только в начале и конце пути».')+
    (s.ink?'Отметить участки с нечётным числом выходов'+row(many(4,i=>key('mark'+i,lands[i],!!(s.marks>>i&1)))):'')+
    (s.marks===15?'Положить книгу в ящик'+row(key('even','Чётные степени'),key('odd','Нечётные степени')):''))
  },
  move(s,a){
   s.msg=""
   if(a==='clear')Object.assign(s,this.start())
   else if(/^land[0-3]$/.test(a)){
    if(!s.ink)s.at=+a.slice(-1)
    else s.msg='Чернила ещё не высохли.'
   }else if(/^bridge[0-6]$/.test(a)){
    const i=+a.slice(-1),[u,v]=bridges[i]
    if(s.ink>>i&1)s.msg='На этом мосту уже есть черта.'
    else if(s.at!==u&&s.at!==v)s.msg=s.at<0?'На карте четыре буквы.':'Отсюда до моста не дойти.'
    else{
     s.ink|=1<<i
     s.at=u+v-s.at
     if(!bridges.some(([x,y],j)=>!(s.ink>>j&1)&&(x===s.at||y===s.at)))s.msg='Тупик. Остались чистые мосты.'
    }
   }else if(s.ink&&/^mark[0-3]$/.test(a)){
    s.marks^=1<<+a.slice(-1)
    if(s.marks===15)s.msg='В столе щёлкнуло. Обе ручки подались.'
   }else if(s.ink&&s.marks===15){
    if(a==='odd')return true
    if(a==='even')s.msg='Дно забито старыми формулярами.'
   }
  }
 },
 service:{
  mount(s){
   if(!s.tx&&ready(s)){
    const timers=[0,250,1000,1250].map(t=>setTimeout(()=>sound.fx('key',0,.45),t))
    return ()=>timers.forEach(id=>clearTimeout(id))
   }
  },
  start:()=>({ch:1,sq:0,tx:false,answer:''}),
  view(s){
   const meter=ready(s)?'ЛОЖКА　'+rhythm:s.sq<2?'ШУМ　▂▇▅▆▃▇▆▂':'— ТИШИНА —'
   return panel(read('КАНАЛ '+String(s.ch).padStart(2,'0')+'　'+(s.tx?'ПЕРЕДАЧА':'ПРИЁМ')+'<br>'+meter)+
    (s.tx?read('Ответ　'+(s.answer||'…'))+row(key('tap','Стук'),key('pause','Пауза'),key('rx','На приём')):
    row(many(13,i=>key('ch'+(i+1),i+1,s.ch===i+1)))+
    row(key('minus','−'),read('Шумодав '+'▮'.repeat(s.sq)+'▯'.repeat(4-s.sq)),key('plus','+'))+
    row(key('listen','Слушать'),key('tx','Передача'))))
  },
  move(s,a){
   s.msg=""
   if(!s.tx){
    if(/^ch([1-9]|1[0-3])$/.test(a))s.ch=+a.slice(2)
    if(a==='plus'||a==='minus')s.sq=Math.min(4,Math.max(0,s.sq+(a==='plus'?1:-1)))
    if(a==='tx'){
     if(ready(s))s.tx=true
     else s.msg='Кнопка провалилась без щелчка.'
    }
   }else if(a==='rx'){s.tx=false;s.answer=''}
   else if(a==='tap'||a==='pause'){
    if(a==='tap')sound.fx('key',0,.45)
    s.answer+=a==='tap'?'•':'　'
    if(s.answer===rhythm&&ready(s))return true
    if(!rhythm.startsWith(s.answer)){
     s.answer=''
     s.tx=false
     s.msg='Снова тот же перестук.'
    }
   }
  }
 },
 trains:{
  start:()=>({platform:0,back:false,pins:0}),
  view(s){
   return panel('Платформа'+row(many(3,i=>key('p'+(i+1),['I','II','III'][i],s.platform===i+1)))+
    slip(s.back?'ОБРАТНАЯ СТОРОНА':'СЕВЕРНЫЙ　—　ЗЕЛЕНОГРАДСК')+
    (s.back?plate(95,`<rect width="360" height="49" fill="#d7c6a5"/>${many(6,i=>`<circle cx="${30+i*60}" cy="18" r="10" fill="${i%2?'none':'#241d17'}" stroke="#968261"/>`)}`,
    many(6,i=>spot(30+i*60,72,360,95,key('pin'+(i+1),s.pins>>i&1?'↑':'↓',!!(s.pins>>i&1))))+''):'')+
    row(key('back','Перевернуть билет'),key('wind','Завести часы')))
  },
  move(s,a){
   s.msg=""
   if(/^p[1-3]$/.test(a))s.platform=+a[1]
   if(a==='back')s.back=!s.back
   if(s.back&&/^pin[1-6]$/.test(a))s.pins^=1<<(a[3]-1)
   if(a==='wind'){
    if(s.platform===2&&s.pins===21)return true
    s.msg=s.pins===21?'В проводах глухо гудит.':'Контакты дрогнули и разошлись.'
   }
  }
 },
 berth:{
  start:()=>({bag:-1,checked:false,under:false,found:false}),
  view(s){
   const bags=plate(125,many(3,i=>`<g transform="translate(${i*120} 0)">
    <path d="M43 32V13H77V32" stroke="#ab8b60" stroke-width="7" fill="none"/>
    <rect x="7" y="26" width="106" height="70" rx="8" fill="#224769" stroke="${s.bag===i?'#ffd89c':'#7199ab'}" stroke-width="3"/>
    <path d="M25 27V95M95 27V95" stroke="#563825" stroke-width="10"/>
    ${s.bag===i&&s.under?(i===2&&s.checked&&!s.found?'<path d="M78 64H103V71M85 65V70" stroke="#e9b766" stroke-width="5"/><circle cx="71" cy="64" r="8" fill="none" stroke="#e9b766" stroke-width="4"/>':''):
    `<g transform="rotate(${i*14-17} 60 33)"><path d="M60 13V38" stroke="#c1b695"/><rect x="43" y="36" width="34" height="39" fill="#dac795"/><text x="60" y="64" font-size="24" text-anchor="middle" fill="#342d26">${'ЖБЖ'[i]}</text><ellipse cx="57" cy="64" rx="13" ry="9" fill="#817052" opacity=".37"/></g>`}
    </g>`),many(3,i=>spot(60+120*i,106,360,125,key('case'+i,i+1,s.bag===i))))
   return panel(bags+(s.bag<0?'С бирок течёт вода.':
    (s.checked?slip(['На коже ни пятнышка.','Ручка обмотана бечёвкой.','В шве застряла рыжая кошачья шерсть.'][s.bag]):'')+
    row(!s.under?key('handle','Осмотреть ручку'):'',key('flip','Перевернуть'),
    s.under&&s.bag===2&&s.checked&&!s.found?key('key','Достать ключ из-под ремня'):'',
    s.found?key('open','Открыть ключом'):'')))
  },
  move(s,a){
   s.msg=""
   if(/^case[0-2]$/.test(a)){s.bag=+a[4];s.checked=s.under=false}
   if(s.bag<0)return
   if(a==='handle'&&!s.under)s.checked=true
   if(a==='flip'){
    s.under=!s.under
    if(s.under)s.msg=s.bag===2&&s.checked&&!s.found?'Под ремнём что-то блеснуло.':'Ремни отсырели.'
   }
   if(a==='key'&&s.bag===2&&s.under&&s.checked){s.found=true;s.under=false}
   if(a==='open'&&s.found){
    if(s.bag===2)return true
    s.msg='Бородка не входит в замок.'
   }
  }
 },
 etude:{
  start:()=>({left:0,right:0}),
  view(s){
   const wing='<path d="M0 0Q-49 -50 -105 -56Q-110 -28 -78 -10L-96 -13Q-81 17 -54 18L-67 23Q-50 47 0 36Z"/>'
   const stage=plate(184,`<rect width="360" height="184" fill="#3c302e"/>
    <path d="M0 8H360M0 168H360" stroke="#94754d" stroke-width="4"/>
    <g opacity=".43" fill="#cfa476"><circle cx="180" cy="56" r="18"/><path d="M159 80Q180 63 201 80L214 134H194V166H183V136H177V166H166V134H146Z"/>
    <path d="M161 82L140 107L197 67M199 78L231 79" fill="none" stroke="#cfa476" stroke-width="10"/></g>
    ${['left','right'].map((side,i)=>`<g transform="translate(${i?202:158} 86) scale(${i?-1:1} 1)">
    <g transform="translate(0 ${-6*s[side]})" fill="#ddd1ae" fill-opacity=".72" stroke="#b48b69">
    <path d="M-65 -36V-112M-10 0V-112" stroke="#dcc399"/>${wing}
    <path d="M-90 -41L-8 9M-68 1L-8 18M-48 24L-8 28" stroke="#917056"/></g>
    <g transform="translate(0 ${i?12:-12})" fill="none" stroke="#fff0b9" stroke-dasharray="4 4" stroke-width="2">${wing}</g></g>`).join('')}
    <g transform="translate(199 69) rotate(15)" fill="#b97e45" stroke="#563e32"><path d="M0 0H63" stroke-width="5"/><path d="M-10 0Q-12 -17 5 -11Q11 -3 17 -8Q35 -9 30 0Q35 9 17 8Q11 3 5 11Q-12 17 -10 0"/><path d="M9 -26L19 42" stroke="#fff1cd" stroke-width="2"/></g>`)
   return panel('Вид из зала · шаг в полпальца'+stage+
    row(...['left','right'].map((side,i)=>`<div>${i?'Справа':'Слева'} · ${s[side]/2}${row(key(side+'Up','↑'),key(side+'Down','↓'))}</div>`))+
    row(key('fit','Закрепить нити')))
  },
  move(s,a){
   s.msg=""
   const m=/^(left|right)(Up|Down)$/.exec(a)
   if(m)s[m[1]]=Math.max(-4,Math.min(4,s[m[1]]+(m[2]==='Up'?1:-1)))
   if(a==='fit'){
    if(s.left===2&&s.right===-2)return true
    s.msg='По краю видна старая меловая линия.'
   }
  }
 },
 church:{
  start:()=>({petals:[0,0,0,0]}),
  view(s){
   const clover=(r,stops)=>many(4,i=>`<g transform="rotate(${90*i}) translate(0 -${r})">
    <path d="M0 32C-59 8 -31 -52 0 -29C31 -52 59 8 0 32Z" fill="#776044" stroke="#c89d60" stroke-width="2"/>
    <g transform="rotate(${90*stops[i]})"><path d="M-6 -23L0 -31L6 -23Z" fill="#ffe1a1"/></g></g>`)
   return panel('Ключ и накладка замка'+plate(210,`<g transform="translate(62 68) scale(.66)">
    <path d="M0 72V190H32V173H19V153H0" stroke="#b7925c" stroke-width="11" fill="none"/>
    ${clover(43,[1,2,3,1])}</g>
    <g transform="translate(242 105)"><circle r="102" fill="#252624" stroke="#9e7a4c" stroke-width="3"/>
    <circle r="95" fill="none" stroke="#786246" stroke-dasharray="2 6"/>
    ${clover(53,s.petals)}<path d="M-6 14L-3 0A8 8 0 1 1 3 0L6 14Z" fill="#060605"/></g>`,
    [[242,52],[295,105],[242,158],[189,105]].map(([x,y],i)=>spot(x,y,360,210,key('leaf'+i,'↻'))).join(''))+
    row(key('turn','Повернуть ключ')))
  },
  move(s,a){
   s.msg=""
   if(/^leaf[0-3]$/.test(a)){
    const i=+a[4]
    s.petals[i]=(s.petals[i]+1)%4
   }
   if(a==='turn'){
    if(s.petals.join('')==='1231')return true
    s.msg='Ключ упёрся в латунный выступ.'
   }
  }
 }
})
})()
