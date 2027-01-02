'use strict'
// A station can be used before its letter. Only the five keepsakes count
// towards the private exchange, never towards the main line or a relic pair.
const nightShift=(()=>{
 const stories={
  lace:{
   title:'Семь стежков',paper:'Квитанция из ателье',place:'Пяльцы',fx:'winder',
   letter:'«Вера, пришей ласточку на левую варежку. Мама теперь путает улицы. Я ей вышила дорогу от нашей двери до Медового. Сказала, что нитка одна и потеряться ей негде».',
   hint:'На изнанке два узелка. Один у первой булавки, другой у четвёртой. Нитка между ними нигде не обрывается.',
   task:'Протяните нить от 1 до 4 по всем семи намёткам. По каждой можно пройти только раз.',
   finish:'Вытягиваю иглу. Из подкладки выпадает ласточка. На лапке зацепилась синяя шерстинка.\n\nВ трубке старого домофона смеются. «Верочка, я дома. Погляди, я сама дошла!» Запись заедает. «Верочка, я дома…» И опять звонок.'
  },
  wire:{
   title:'Пока кипит чайник',paper:'Журнал радиолюбителя',place:'Приёмник',fx:'interference',
   letter:'«Октябрьская. В 05:48 поймал кухню на другом берегу. Женщина чистит картошку, считает вслух. На седьмой замолчала. Стукнул ложкой по батарее. Сказала спасибо».',
   hint:'На стекле четыре меловые чёрточки. У левого края нарисована стрелка вверх.',
   task:'Совместите светлую волну с пунктиром. Подберите частоту и сдвиг сигнала.',
   finish:'Шипение стихает. Слышно, как на той стороне ставят на стол вторую чашку.\n\n«Я знаю, вы там на дежурстве. Не обязательно разговаривать. Можно я до свистка чайника послушаю, как вы дышите?»\n\nПод чашкой на моём столе лежит ещё один наушник.'
  },
  ships:{
   title:'Вахта в бутылке',paper:'Лист судового журнала',place:'Модель «Витязя»',fx:'ship',
   letter:'«В море я показывал сыну звёзды по телефону. Теперь сижу на кухне у Биржи, а он в рейсе. Мы договорились, что в Новый год на моём „Витязе“ будут гореть все пять кают. Хоть один из нас увидит дом целиком».',
   hint:'У крайнего левого выключателя отпечаток пальца. От него тянется провод к соседней каюте.',
   task:'Зажгите все пять иллюминаторов. Каждый выключатель меняет свет в своей каюте и в соседних.',
   finish:'В бутылке оловянный матрос снимает бескозырку. Свет в каютах гаснет разом. Выглядываю в окно. На настоящем «Витязе» загораются пять огней.\n\nИз узкого горлышка выкатывается тяжёлый значок. На обороте детским почерком выцарапано «Папе от капитана».'
  },
  kite:{
   title:'Выше проводов',paper:'Листок в косую линейку',place:'Воздушный змей',fx:'winder',
   letter:'«Мам, я из окна Северного увидел наш дом. Ты в окошке совсем маленькая. Я научу змея приносить тебе письма, тогда ты сможешь ночевать в больнице и всё равно читать мне перед сном».',
   hint:'В хвост зашита маленькая стрелка. На рисунке дым из труб уносит вправо.',
   task:'Доведите змея до жёлтого окна за шесть ходов. Ветер сдвигает ещё на клетку бесплатно. Берегитесь проводов.',
   finish:'Из детского шарфа выпадает катушка. На конце лески бумажный кулёк с запиской.\n\n«Получила. На третьем этаже теперь все просят сказку. Вчера дошли до места, где девочка открыла дверь. Дальше будем читать дома».\n\nЗа окном пусто. Нитка трижды дёргается в руке.'
  },
  film:{
   title:'Между поездами',paper:'Конверт из фотолаборатории',place:'Контактная печать',fx:'shutter',
   letter:'«Фотографировал их на Южном, пока ждали поезд на Балтийск. Снял дважды, почти не отпуская затвор. Она даже чемодан переложить не успела. А между снимками кто-то прошёл. Девушка просила убрать прохожего. Я его вырезал. Утром он опять был на снимке. А на стекле лупы остался след маленькой ладони».',
   hint:'На конверте карандашом обведены часы и чемодан. В проходе бумага протёрта ластиком.',
   task:'Выберите два кадра. Ведите лупу по снимкам, чтобы сравнить часы и багаж. Совместите негативы на просвет.',
   finish:'На просвет исчезают вокзал, пара, чемодан. Остаётся только мальчик. Он тянет отца за рукав.\n\nНа обороте штамп лаборатории. «Заказ № 13. Снять повторно. В кадре на одного больше».'
  }
 }
 const ids=Object.keys(stories)
 const done=id=>memory.items?.includes(id)
 const full=()=>ids.every(done)
 const count=()=>ids.filter(done).length
 const state=id=>((memory.tenants??={})[id]??={})
 const address=id=>{
   const k=apartmentKeys[keepsakes[id].key]
   return addresses[k.home]+', кв. '+k.number
 }
 const number=()=>ids.map(id=>keepsakes[id].digit).join('')
 const stamps=()=>[...new Set([...(memory.stampOrder||[]),...(memory.items||[]),...ids])]
   .filter(id=>ids.includes(id)&&memory.tenants?.[id]?.stamp)
 const marks=()=>stamps().map(id=>'<span style="white-space:nowrap"><small style="display:inline;font-size:.7em">'+ (ids.indexOf(id)+1)+'</small> <b>'+keepsakes[id].digit+'</b></span>').join('　')
 const log=()=>stamps().length?'<p class="stampLog">Ночная смена · пластинки<br>'+marks()+'</p>':''
 const line='Ночная смена'
 let current='',fromBag=false,digits='',failed=false
 const entry=(id,title,sub)=>slipButton('tenant-'+id,title,sub)
 function entries(){
   const notes=ids.filter(id=>memory.tenants?.[id]?.letter||done(id)).map(id=>
     entry(id,stories[id].title,'Кв. '+apartmentKeys[keepsakes[id].key].number))
   if(full())notes.unshift(entry('line',line,'АТС'))
   return notes
 }
 function stamp(id){
   if(!done(id)||!keepsakes[id])return
   const fresh=!state(id).stamp
   if(fresh){memory.stampOrder=[...stamps(),id];state(id).stamp=true;write(saveKey,memory)}
   $('pairNote').textContent=i18n.text(`На обороте две цифры. Мелкая — ${ids.indexOf(id)+1}, крупная — ${keepsakes[id].digit}.`+(fresh&&stamps().length===3?' Мелкие цифры пока ни разу не повторились.':''))
 }
 const body=text=>text.split('\n\n').map(s=>`<p>${s}</p>`).join('')
 function sheet(heading,title,text,controls){
   overlay('tenant',`<article class="shift letter"><header>${heading}</header><h2>${title}</h2>${body(text)}<nav>${controls}</nav></article>`)
 }
 function read(id,inBag=false,byWindow=false){
   current=id;fromBag=inBag
   if(id==='line'){exchange(false);return}
   const t=stories[id],s=inBag?(memory.tenants?.[id]||{}):state(id)
   if(!inBag&&!byWindow){s.letter=true;write(saveKey,memory)}
   sound.fx('paper')
   let text=s.letter?t.letter:'В прихожей у двери что-то приколото к стене.'
   if(done(id))text+='\n\n'+t.finish+'\n\nВ сумке — '+i18n.text(keepsakes[id].title).toLowerCase()+'.'
   else text+='\n\n'+(s.letter?t.hint+' ':'')+`В дальней комнате у окна — ${i18n.text(t.place).toLowerCase()}.`
   if(s.stamp)text+='\n\nЛатунные пластинки   '+marks()
   sheet(address(id)+'  /  '+t.paper,t.title,text,button('back',inBag?'В сумку':byWindow?'Отойти':'Сложить листок'))
 }
 function station(id){
   current=id;fromBag=false
   if(done(id)){read(id,false,true);return}
   const s=state(id)
   s.work??=puzzles[id].start()
   write(saveKey,memory)
   render()
 }
 function finish(insert,index){
   const t=stories[current]
   if(!done(current))memory.items.push(current)
   const path=state(current).work
   const mask=current==='ships'?path[0]^(((1<<index)*7>>1)&31):0
   delete state(current).work
   const ok=write(saveKey,memory)
   insert(current,{path,mask,switch:index},()=>{
     reward(t,ok)
   })
 }
 function reward(t,ok){
   const extra=count()===2?'\n\nИ здесь такая же латунная пластинка. Даже винтики одинаковые.':full()?'\n\nВсе пять… А этой записки в сумке раньше не было.':''
   sheet(`${address(current)}  /  ${count()} из 5  ·  ${ok?'В сумке':'До перезагрузки'}`,t.title,t.finish+extra,
     button('tenant-see','Осмотреть · '+instruments[current][0])+button('back','Отойти'))
 }
 const connection='— Алло. Сколько у вас сейчас светится окон?\n\nЩёлкают ножницы. Свистит чайник. Гудит пароход. Кто-то переворачивает страницу. Совсем близко щёлкает затвор.\n\n— По ведомости пять. А у меня на щите шестое зажглось. Слышите меня?'
 const replies={
  speak:'— Я здесь.\n\nСразу в пяти трубках раздаётся мой голос. В каждой он заканчивает фразу чуть раньше, чем я.',
  tap:'Стучу два раза. Из трубки отвечают дважды. Подношу её к уху и слышу, как на том конце набирают мой номер.'
 }
 function exchange(dial){
   current='line';fromBag=!dial
   if(memory.nightReply){
     sheet('Городская АТС  /  '+number(),line,(dial?'':connection+'\n\n')+replies[memory.nightReply]+'\n\nЗа стеклом гаснут окна. Одно остаётся гореть. На занавеске проступает тень телефонной будки.',button('back',dial?'Положить трубку':'В сумку'))
   }else if(!dial){
     sheet('Городская АТС',line,'На каждой вещи латунная пластинка. Две цифры, одна совсем мелкая. Мелкие, кажется, не повторяются.\n\n<code class="nightNumber">'+marks()+'</code>',button('back','В сумку'))
   }else if(digits===number()){
     sheet('Соединение установлено  /  06:13',line,connection,button('tenant-speak','«Я здесь»')+button('tenant-tap','Постучать по трубке'))
   }else{
     sheet('Городская АТС  /  Внутренняя связь',line,(failed?'Короткие гудки. Попробую ещё раз.':'В трубке длинный гудок.')+'\n\nНа листке   '+marks()+'\n\nНабрано   '+digits.padEnd(5,'_').split('').join(' '),
       Array.from('1234567890',n=>button('tenant-'+n,n)).join('')+button('tenant-erase','Стереть')+button('back','Отбой'))
     panel.querySelector('nav').classList.add('digits')
   }
 }
 function call(){
   digits='';failed=false;sound.fx('phone');exchange(true)
 }
 function close(){
   if(fromBag)bag()
   else resume()
 }
 function command(a,insert){
   const op=a.slice(7)
   if(page==='bag'){
     if((ids.includes(op)&&(memory.tenants?.[op]||done(op)))||(op==='line'&&full()))read(op,true)
     return
   }
   if(page==='directory'&&op==='call'&&full()){call();return}
   if(page!=='tenant'||fromBag)return
   if(current==='line'){
     if(digits===number()&&replies[op]){
       memory.nightReply=op;write(saveKey,memory);sound.fx(op==='tap'?'knock':'breath');exchange(true)
     }else if(!memory.nightReply&&digits!==number()&&(/^\d$/.test(op)||op==='erase')){
       digits=op==='erase'?digits.slice(0,-1):digits+op
       failed=digits.length===5&&digits!==number()
       if(failed)digits=''
       if(digits===number())insert('line',{},()=>exchange(true))
       else{sound.fx(failed?'locked':'dial');exchange(true)}
     }
     return
   }
   if(op==='see'&&done(current)){game.examine.show(current,'tenant');return}
   const s=state(current),p=puzzles[current]
   if(!s.work||done(current))return
   if(op==='hint'){render(s.letter?stories[current].hint:'В прихожей у двери что-то приколото к стене.');return}
   if(op==='reset')s.work=p.start()
   else if(/^\d$/.test(op)&&+op<p.keys.length){
     const msg=p.move(s.work,+op)
     if(p.won(s.work)){finish(insert,+op);return}
     if(msg)sound.fx('locked')
     else sound.fx(p.sound||'select')
     write(saveKey,memory);render(msg,+op);return
   }else return
   write(saveKey,memory);render()
 }
 function render(message='',index=0){
   const t=stories[current],p=puzzles[current],w=state(current).work
   const adjusting=current==='film'&&w.length===4
   const keys=p.keys.map((k,i)=>{
     if(current==='film'&&(adjusting?i<5:i>5))return ''
     return button('tenant-'+i,adjusting&&i===5?'Печать':k)
   }).join('')
   const content=`<article class="shift bench ${current}"><header>${address(current)}  /  ${t.place}</header>
     <h2>${t.title}</h2><p>${t.task}</p>
     ${current==='film'?negatives.study(w):`<svg class="study" viewBox="0 0 540 210" role="img" aria-label="${p.status(w)}">${p.draw(w)}
       <g pointer-events="none">
         <defs>
           <radialGradient id="rim"><stop offset=".54" stop-color="#110b03" stop-opacity="0"/><stop offset="1" stop-color="#110b03" stop-opacity=".35"/></radialGradient>
           <linearGradient id="sheen" x2=".6" y2="1"><stop stop-color="#ffedbd" stop-opacity=".17"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
         </defs>
         <rect width="540" height="210" fill="url(#rim)"/>
         <path d="M0 0H401L96 210H0Z" fill="url(#sheen)"/>
         <rect x="2" y="2" width="536" height="206" fill="none" stroke="#cfac78" stroke-opacity=".5"/>
         ${[9,531].map(x=>[9,201].map(y=>circle(x,y,4,'#291c14')+circle(x,y-1,3,'#b39971')+path('M'+(x-2)+' '+(y+1)+'l4 -4','#25180f',1)).join('')).join('')}
       </g>${targets(w)}</svg>`}
     <output aria-live="polite">${message||p.status(w)}</output>
     <nav>${keys}</nav><div class="foot">${button('tenant-hint',state(current).letter?'Осмотреть пометки':'Подсказка')}${state(current).letter?references.buttonFor('flat',[[t.title,address(current),t.paper,t.letter]]):''}${button('tenant-reset','Сначала')}${button('back','Отойти')}</div></article>`
   overlay('tenant',content)
   const drawing=panel.querySelector('.study')
   if(current==='film')negatives.paint(drawing)
   // The diagram and the keyboard controls share a single action.
   drawing.onclick=e=>{
     const hit=e.target.closest('[data-choice]')
     if(hit)action('tenant-'+hit.dataset.choice)
   }
   selectIndex(adjusting?Math.max(0,index-5):index)
 }

 // Each drawing is regenerated only when a control changes. Text also
 // describes the instrument, so hearing or colour perception isn't required.
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const text=(x,y,str,fill,size=15)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-size="${size}">${str}</text>`
 const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
 const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
 const path=(d,c,w=1,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${extra}/>`
 const cream='#f6ddb1',ink='#291b19',red='#9d3021'
 const pegs=[[105,55],[435,163],[270,129],[435,55],[105,163]]
 const edges=[[0,4],[4,2],[2,0],[2,1],[1,3],[3,2],[0,3]]
 const span=(a,b)=>edges.findIndex(e=>a!==b&&e.includes(a)&&e.includes(b))
 const sewn=w=>w.slice(1).map((b,i)=>span(w[i],b))
 const unlit=n=>[1,2,3,4,5].filter(i=>!(n&1<<(i-1)))
 const wave=(f,phase)=>repeat(321,i=>`${i?'L':'M'}${56+i} ${(102-46*Math.sin(Math.PI*(i*f/160+phase/4))).toFixed(2)}`)
 const wind={13:1,16:-6,8:-1,19:-6,3:1}
 const wires=[6,9,20,22,1]
 const cells=n=>[82+n%6*75,29+Math.floor(n/6)*50]
 const shots=negatives.shots
 const match=(i,j)=>shots[i][0]===shots[j][0]&&shots[i][1]===shots[j][1]
 function targets(w){
   const area=(i,x,y,b=60,h=60)=>`<rect data-choice="${i}" x="${x-b/2}" y="${y-h/2}" width="${b}" height="${h}" fill="transparent"/>`
   if(current==='lace')return pegs.map(([x,y],i)=>area(i,x,y)).join('')
   if(current==='ships')return repeat(5,i=>area(i,126+i*68,125))
   if(current==='wire')return area(1,471,48,92,92)+area(3,471,148,92,92)
   const a=w.at(-1)
   return [-6,1,6,-1].map((step,i)=>{
     const n=a+step
     if(n<0||n>23||Math.abs(n%6-a%6)>1)return ''
     const [x,y]=cells(n)
     return area(i,x,y,72,48)
   }).join('')
 }
 const puzzles={
  lace:{
   keys:['1','2','3','4','5','Распороть'],sound:'winder',start:()=>[0],
   move(w,i){
     if(i===5){if(w.length>1)w.pop();return}
     const e=span(w.at(-1),i)
     if(e===-1)return 'Нет намётки до этой булавки.'
     if(sewn(w).includes(e))return 'Этот стежок уже сделан. Можно распороть последний.'
     w.push(i)
   },
   won:w=>w.length===8&&w.at(-1)===3,
   status:w=>`Стежков на льне  ${w.length-1} / 7   ·   Игла у ${w.at(-1)+1}   ·   Дальше  ${edges.flatMap(([a,b],i)=>sewn(w).includes(i)?[]:a===w.at(-1)?[b+1]:b===w.at(-1)?[a+1]:[]).join(', ')||'тупик. Распорите стежок.'}`,
   draw:w=>rect(0,0,540,210,'#d7bd94')+
     repeat(135,i=>rect(4*i,0,1,210,'#69482922'))+repeat(53,i=>rect(0,4*i,540,1,'#fffae03a'))+
     path('M-10 91 Q88 106 164 83 T382 87 T550 92 M124 93 Q192 191 284 175 T421 92','#53777377',17)+
     path('M221 126h98M232 126V99l13-38 9 38h34l9-21 7 21v27M234 98h72m-54 9v19m11-19v19m11-19v19m11-19v19','#57362785',2)+
     edges.map(([a,b])=>path('M'+pegs[a]+'L'+pegs[b],'#5d4032',2,'stroke-dasharray="5 6"')).join('')+
     path('M'+w.map(i=>pegs[i]).join('L'),red,4)+
     pegs.map(([x,y],i)=>circle(x+2,y+3,17,'#51302366')+circle(x,y,17,i===w.at(-1)?red:ink)+circle(x-5,y-10,2,'#ffe7b0aa')+text(x,y+6,i+1,cream,19)).join('')+
     text(105,24,'ДОМ',ink)+text(435,24,'МЕДОВЫЙ',ink)+text(270,202,'К Н А Й П Х О Ф',ink,13)
  },
  wire:{
   keys:['Частота −','Частота +','Сдвиг −','Сдвиг +'],sound:'signal',start:()=>[2,3],
   move(w,i){const j=i>>1,n=j?8:6;w[j]=(w[j]+(i%2?1:n-1))%n},
   won:w=>w[0]===3&&w[1]===0,
   status:([f,p])=>`Волн  ${f+1}   ·   Сдвиг  ${p}/8 оборота   ·   ${f===3?'Частота поймана. Слышно ложку.':'Голос тонет в шуме.'}`,
   draw:([f,p])=>rect(0,0,540,210,'#4e4b40')+rect(12,10,398,190,'#171a16',24)+rect(18,16,386,178,'#0e2d27',21)+
     repeat(17,i=>rect(56+i*20,24,1,156,'#85bf9344'))+repeat(9,i=>rect(36,22+i*20,356,1,'#85bf9344'))+
     path(wave(4,0),'#fad691',2.8,'stroke-dasharray="4 6"')+path(wave(f+1,p),'#81ffb533',8)+path(wave(f+1,p),'#b2ffc5',2.2)+
     repeat(46,i=>rect(25,18+3.75*i,371,1,'#031d1d39'))+
     [f,p].map((v,i)=>{
       const y=49+i*100,n=i?8:6
       return circle(471,y,40,'#282820')+repeat(n,j=>`<g transform="rotate(${j*360/n} 471 ${y})">${rect(470,y-39,2,7,cream)}</g>`)+
       circle(471,y,27,'#131413')+circle(471,y-2,24,'#35352e')+`<g transform="rotate(${v*360/n} 471 ${y})">${rect(469,y-25,4,16,'#f8eaca')}</g>`+
       text(471,y+52,i?'ФАЗА':'КГЦ',cream,12)
     }).join('')
  },
  ships:{
   keys:['1','2','3','4','5'],sound:'relay13',start:()=>[14],
   move(w,i){w[0]^=((1<<i)*7>>1)&31},
   won:w=>w[0]===31,
   status:([n])=>'Без света остаются каюты   '+unlit(n).join('  ·  '),
   draw:([n])=>rect(0,0,540,210,'#13262c')+repeat(49,i=>circle(i*71%538,i*47%134,1.3,'#e1e9d8a8'))+
     circle(442,44,28,'#ccc7a5')+circle(431,36,23,'#13262c')+
     path('M91 115V77H173V60H235V36H273V60H335V85H399V117Z','#bca884',2,'style="fill:#3f4640"')+
     path('M116 88V20L196 92M366 87V27L272 68M60 106L116 20Q266 62 366 27L455 104','#dfc8a9',1.5)+
     rect(234,32,40,9,red)+repeat(6,i=>rect(182+i*26,68,17,9,'#171e1d'))+
     path('M34 102L495 102 440 171H85Z','#eadab8',2,'style="fill:#202122"')+
     path('M64 148H455L438 170H85Z',red,1,'style="fill:#84382a"')+text(396,96,'ВИТЯЗЬ',cream,13)+
     repeat(5,i=>{
       const x=126+i*68,lit=n&1<<i
       return circle(x,125,18,'#b49460')+circle(x,125,15,lit?'#ffe477':'#0a161c')+
         (lit?circle(x,125,23,'#ffd44a33')+rect(x-9,181,18,8,'#f7ba6477',4):'')+text(x,131,i+1,lit?ink:cream,18)
     })+repeat(52,i=>rect(i*71%520,173+i*17%34,18,1,'#b0d7e055'))
  },
  kite:{
   keys:['↑ Вверх','→ Вправо','↓ Вниз','← Влево','Смотать'],sound:'winder',start:()=>[18],
   move(w,i){
     if(i===4){if(w.length>1)w.pop();return}
     if(w.length===7)return 'Леска кончилась. Смотайте её на один ход или начните сначала.'
     const a=w.at(-1),b=a+[-6,1,6,-1][i]
     if(b<0||b>23||Math.abs(b%6-a%6)>1)return 'Дальше ветер не пускает.'
     const c=b+(wind[b]||0)
     if(wires.includes(c)||wires.includes(b))return 'Там провода. Отвожу змея в сторону.'
     w.push(c)
   },
   won:w=>w.at(-1)===5,
   status:w=>`Ряд сверху  ${1+Math.floor(w.at(-1)/6)}   ·   Столбец  ${w.at(-1)%6+1}   ·   Осталось ходов  ${7-w.length}`,
   draw:w=>rect(0,0,540,210,'#23384a')+circle(334,56,47,'#dbe7db26')+
     repeat(14,i=>rect(i*41,127+i*67%82,40,88,'#101d2b'))+repeat(76,i=>circle(i*67%539,i*47%210,1.6,'#e6eeff99'))+
     repeat(24,i=>{
       const [x,y]=cells(i)
       return i===5?rect(x-17,y-18,34,36,'#ffcc6d')+rect(x-2,y-18,4,36,ink)+rect(x-17,y-3,34,4,ink):
         wires.includes(i)?path(`M${x-31} ${y-10}q31 12 62 0m-62 8q31 12 62 0M${x} ${y-19}v35`,'#ed8e74',3):
         wind[i]?text(x,y+10,wind[i]===1?'→':wind[i]===-1?'←':'↑','#83e1f3',36):circle(x,y,4,'#b0d4df')
     })+path('M'+w.map(cells).join('L'),cream,2,'stroke-dasharray="5 3"')+
     `<g transform="translate(${cells(w.at(-1))})"><path d="M0 -21 19 -3 0 23 -19 -3Z" fill="#d64f3c" stroke="#fff0cf" stroke-width="2"/><path d="M0 -20 0 22 -18 -3 18 -3Z" fill="#ffda98"/></g>`
  },
  film:{
   keys:['1','2','3','4','5','Совместить','←','→','↑','↓'],sound:'shutter',start:()=>[],
   move(w,i){
     if(w.length===4){
       if(i===5){
         if(w[2]||w[3])return 'На отпечатке всё двоится.'
         w.splice(2,2,'print')
       }else if(i>=6){
         const axis=i<8?2:3
         w[axis]=Math.max(-5,Math.min(5,w[axis]+(i%2?1:-1)))
       }
     }else if(i===5){
       if(w.length!==2)return 'Сначала нужны два кадра.'
       if(match(...w))w.push(2,-1)
       else return shots[w[0]][0]!==shots[w[1]][0]?'У часов двоятся стрелки. Кадры сняты в разные минуты.':'На просвет видны два чемодана.'
     }else if(i<5){
       if(w.includes(i))w.splice(w.indexOf(i),1)
       else{if(w.length===2)w.shift();w.push(i)}
     }
   },
   won:w=>w[2]==='print',
   status:w=>w.length===4?(w[2]||w[3]?'Стрелки сдвигают верхний негатив.':'Контуры совпали.') :
     w.length?w.map(i=>'№ 0'+(i+1)).join('   /   '):'Пять кадров. По краям ещё пахнет уксусом.',
  }
 }
 // A solved puzzle leaves something visible in the flat when Ilya returns.
 function trace(m,s,t){
   m.at(s.x,s.z-.55,0,s.y)
   const warm=0xffbc68
   if(s.souvenir==='lace'){
     const at=i=>[(pegs[i][0]-270)/318,2.38-pegs[i][1]/177,.173]
     for(const [a,b] of edges)m.beam(at(a),at(b),.025,0xda5033)
     for(let i=0;i<5;i++)m.box(...at(i),.04,.04,.055,warm,-1)
   }else if(s.souvenir==='ships'){
     for(let i=-2;i<=2;i++){
       m.box(i*.182-.137,1.238,.16,.047,.046,.013,warm,-1)
       m.glow(i*.182-.137,1.238,.178,.117,warm)
     }
   }else if(s.souvenir==='wire'){
     const x=-.13+.135*Math.sin(t*.7)
     m.box(x,1.144,.204,.014,.134,.009,0xff603a,-1)
     m.glow(x,1.144,.21,.128,warm)
   }else if(s.souvenir==='kite'){
     m.beam([0,1.13,0],[.29,1.27,.138],.009,0x68a1c2)
     m.box(.31,1.158,.136,.324,.214,.016,0xe1ceab)
     for(const a of [-1,1])m.beam([.31+.156*a,1.255,.147],[.31,1.136,.147],.009,0x88674b)
     m.box(.31,1.136,.153,.045,.045,.015,0x972719)
   }else if(s.souvenir==='film'){
     m.at(s.x+.43,s.z-.55,0,s.y+.029)
     m.box(0,1.152,.184,.491,.431,.019,0xeff1df)
     negatives.paper(m,(u,v)=>[(u-.5)*.451,1.18+(.5-v)*.301,.197])
   }
   m.at()
 }
 return {station,read,entries,stamp,log,close,command,full,trace}
})()

// Separate from the exchange, its five stamps and the main case.
const waterworks=(()=>{
 const names=['Ввод','Слив','Верх','Низ','Стояк']
 const note='«Коля, на нижней ветке опять разошёлся шов. В тринадцатой к празднику просят воду на кухню. Только не гони воздух в стояк, как в прошлый раз. Я сперва жду, пока из слива пойдёт ровная струя. Смотри, подвал не залей.\n\nШтифт от ввода здесь же, под изолентой».'
 // Pen strokes on a baseline in a dispatcher's hand. Width includes the
 // connection to the next letter. Keep the saved letter and the ink in sync.
 const linesOfInk=['Дворник,','когда потеряешься в тумане,','стучи по трубе. Два раза коротко,',
   'потом один длинный.','Я услышу с чердака.','Диспетчер']
 function stationery(){
   const script={
     И:[25,'M-4 -18 Q6 -32 5 -19 C3 0 0 11 15 -13 Q26 -33 22 -21 C18 -4 15 7 26 -6'],
     П:[24,'M-3 -18 Q0 -26 10 -24 Q24 -23 27 -26 M5 -23 L3 1 M21 -23 C19 -6 15 6 25 -6'],
     Д:[26,'M-2 2 C7 3 9 -20 12 -23 L23 -25 L21 0 M-1 6 L-1 0 Q11 -2 26 0 L26 6'],
     Я:[23,'M-3 0 C4 3 10 -12 16 -12 C-4 -8 -2 -26 19 -24 C18 -15 12 9 24 -6'],
     а:[15,'M0 -5 C0 -11 9 -19 11 -12 C12 -7 5 1 2 0 Q-2 -2 0 -6 M12 -15 C10 -3 8 5 16 -6'],
     б:[14,'M0 -5 C1 -24 9 -16 13 -25 M0 -5 C0 -15 12 -18 11 -9 C10 1 0 4 0 -5 M10 -10 Q10 -5 15 -6'],
     в:[14,'M0 -5 C0 -17 5 -28 9 -22 C12 -17 3 -9 1 -9 C18 -21 11 3 2 0 Q-1 -2 0 -6 M11 -8 Q11 -5 15 -6'],
     г:[13,'M0 -6 C3 -18 15 -17 7 -9 C-3 1 6 3 14 -6'],
     д:[15,'M0 -6 C2 -14 11 -18 11 -11 C9 -4 1 5 0 -6 M12 -15 C9 3 12 15 5 11 Q-1 8 16 -6'],
     е:[12,'M0 -6 C11 -7 11 -18 4 -13 C-4 -7 -1 8 13 -6'],
     з:[13,'M0 -9 C2 -16 13 -17 9 -10 Q6 -6 3 -6 C18 -11 6 18 2 9 Q0 5 14 -6'],
     и:[16,'M0 -6 Q5 -21 3 -10 C-1 6 6 3 13 -14 C11 0 10 3 17 -6'],
     й:[16,'M0 -6 Q5 -21 3 -10 C-1 6 6 3 13 -14 C11 0 10 3 17 -6 M4 -21 Q7 -14 13 -22'],
     к:[15,'M0 -6 L3 -14 L1 0 M2 -6 C13 -19 9 -15 14 -15 M6 -9 Q10 5 16 -6'],
     л:[16,'M-2 -1 C2 5 6 -8 9 -14 C10 -5 9 6 17 -6'],
     м:[21,'M-1 -2 Q1 3 6 -14 L9 -1 L17 -14 C15 1 16 2 22 -6'],
     н:[16,'M0 -6 L3 -14 L1 0 M2 -6 L12 -8 M14 -15 C12 -7 9 6 17 -6'],
     о:[14,'M1 -6 C3 -19 16 -17 11 -6 C8 1 -1 3 1 -6 M10 -12 Q10 -5 15 -6'],
     п:[16,'M0 -6 L3 -14 L2 0 C5 -11 15 -23 12 -8 Q9 5 17 -6'],
     р:[15,'M0 -6 L3 -15 L0 11 M2 -5 C6 -17 14 -19 12 -8 C11 -2 7 2 4 -1 M11 -6 Q13 -4 16 -6'],
     с:[12,'M9 -11 C10 -20 0 -13 0 -5 Q-1 6 13 -6'],
     т:[23,'M0 -6 L3 -14 L2 0 C5 -12 14 -23 10 0 C13 -12 23 -21 19 -6 Q17 4 24 -6 M5 -18 L20 -19'],
     у:[15,'M0 -7 Q5 -21 3 -9 C0 3 5 2 12 -13 C10 -5 12 15 3 11 Q-2 9 16 -6'],
     ч:[15,'M0 -6 Q4 -18 3 -11 Q0 -3 12 -8 M13 -15 Q9 6 16 -6'],
     ш:[23,'M0 -6 Q5 -21 3 -10 C0 3 5 5 11 -14 C7 5 13 4 20 -14 Q16 6 24 -6'],
     ь:[14,'M0 -7 L3 -14 Q-3 6 8 -1 C16 -8 10 -11 2 -7 M11 -6 Q12 -4 15 -6'],
     ы:[21,'M0 -6 L3 -14 Q-3 6 8 -1 C16 -8 10 -11 2 -7 M12 -6 L18 -14 Q14 6 22 -6'],
     ю:[21,'M0 -6 L3 -14 L2 0 M2 -6 L8 -7 C10 -19 23 -16 17 -5 C13 3 6 1 8 -7 M17 -11 Q17 -4 22 -6'],
     я:[15,'M-1 1 L7 -7 C-4 -6 2 -15 12 -14 C10 -5 9 4 16 -6'],
     ',':[8,'M1 -2 Q4 0 0 5'],'.':[7,'M1 -1 L2 0'],' ':[12,'']
   }
   function ink(ctx,text,x,y,size,limit,seed){
     const random=rng(seed),width=[...text].reduce((w,k)=>w+script[k][0],0)
     ctx.save();ctx.translate(x,y);ctx.scale(min(size,limit/width),size)
     ctx.transform(1,-.011,-.21,1,0,0)
     ctx.lineCap=ctx.lineJoin='round'
     let u=0
     for(const k of text){
       const [advance,path]=script[k]
       ctx.save();ctx.translate(u,1.3*sin(.039*u)+random()*1.1)
       ctx.rotate((random()-.5)*.11);ctx.scale(1,.95+.12*random())
       ctx.strokeStyle='rgba(28,38,53,'+(.82+.16*random())+')'
       ctx.lineWidth=1.48+random()*.61
       ctx.stroke(new Path2D(path));ctx.restore();u+=advance
     }
     ctx.restore()
   }
   function stock(ctx,index){
     const rand=rng(613+index),w=256
     ctx.fillStyle='#e1c692';ctx.fillRect(0,0,w,w)
     for(let i=0;i<56;i++){
       const x=rand()*w,y=rand()*w,r=9+rand()*74,g=ctx.createRadialGradient(x,y,0,x,y,r)
       g.addColorStop(0,i%2?'#78401921':'#fff6d72e');g.addColorStop(1,'#ab762c00')
       ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
     }
     for(let i=0;i<12500;i++){
       ctx.fillStyle=rand()<.44?'#56381a22':'#fffade32'
       ctx.fillRect(rand()*w,rand()*w,.3+rand()*2.2,.3+rand())
     }
     for(let i=0;i<67;i++){
       ctx.fillStyle=i%4?'#8f5a2a3b':'#73340e49'
       ctx.beginPath();ctx.arc(w*rand(),w*rand(),.35+1.6*rand()**3,0,2*PI);ctx.fill()
     }
     for(let i=0;i<4;i++){
       const fold=index<4&&(i===0?index>1:i===1?!(index%2):i===2?index<2:index%2)
       const g=ctx.createLinearGradient(0,0,0,fold?7:22)
       g.addColorStop(0,fold?'#fff8dd9e':'#553417a3')
       g.addColorStop(.22,fold?'#78421760':'#8a571730');g.addColorStop(1,'#92632600')
       ctx.fillStyle=g;ctx.fillRect(0,0,w,w);ctx.translate(w,0);ctx.rotate(PI/2)
     }
   }
   return Array.from({length:6},(_,i)=>atlas.art?.('floatLetter'+i,(ctx,w)=>{
     stock(ctx,i)
     if(i===4)return
     if(i===5){
       ink(ctx,'Дворнику',56,128,1.72,156,29)
       ctx.strokeStyle='#4b4339';ctx.lineWidth=1.7
       ctx.stroke(new Path2D('M47 150 Q102 137 207 141 M96 155 Q144 145 179 146'))
       return
     }
     ctx.translate(2-252*(i%2),2-252*(i>>1));ctx.scale(504/720,504/500)
     ctx.fillStyle='#57748455'
     for(const y of [83,145,207,298,360,422])ctx.fillRect(0,y,720,1.3)
     ctx.fillStyle='#90401e72';ctx.fillRect(47,0,1.9,500)
     linesOfInk.forEach((v,j)=>ink(ctx,v,[97,68,68,72,68,483][j],[78,140,202,293,355,417][j],j===5?1.78:1.55,j===5?191:595,613+j))
     ctx.lineWidth=2;ctx.strokeStyle='#343341cf'
     ctx.stroke(new Path2D('M457 432 Q533 416 639 423 Q607 424 582 437'))
   })??14)
 }
 const letter='На дне лежат тринадцать поплавков. На каждом выжжено имя. Под последним — сложенный вчетверо листок.\n\n«'+linesOfInk.join(' ')+'».\n\nСтучу костяшками по трубе. Из пустой кухни этажами ниже отвечают два коротких и один длинный.'
 const inlet=1,drain=2,upper=4,lower=8,riser=16
 const supply=inlet|upper,delivery=supply|riser
 const initial=drain|riser
 const mask=()=>memory.water?.mask??initial
 // Old saves only recorded wheel positions. Preserve an already running tap.
 const primed=()=>memory.water?.primed??(mask()===delivery)
 const running=()=>mask()===delivery&&primed()
 function hasEntry(){
   const w=memory.water
   return w&&(w.plumber||w.lock||w.basin||w.full||w.open||running())
 }
 function pressure(){
   const bits=mask()
   if(!(bits&inlet))return 'В трубах тихо.'
   if(bits&lower)return 'На нижней трубе из-под хомута брызжет вода.'
   if(!(bits&upper))return 'Вода гудит перед развилкой.'
   if(!primed())return bits&riser?'В стояке булькает. Потом тишина.':'В трубе перекатывается воздушная пробка.'
   if(bits&drain)return 'Из слива бежит ровная струя.'
   if(!(bits&riser))return 'Труба уходит под потолок. Под ладонью чувствуется напор.'
   return 'Под потолком стукнуло. Вода пошла на кухню в квартиру № 13.'
 }
 function refresh(){
   panel.querySelectorAll('.manifold button').forEach((b,i)=>{
     const open=!!(mask()&(1<<i))
     b.setAttribute('aria-pressed',open)
     b.querySelector('small').textContent=i18n.text(open?'Открыт':'Закрыт')
   })
   panel.querySelector('output').textContent=i18n.text(pressure())
 }
 function valves(index=0){
   const wheels=names.map((name,i)=>button('wheel-'+i,`
     <span>${i+1}</span><svg viewBox="-42 -42 84 84" aria-hidden="true">
     <defs>
       <radialGradient id="rim-${i}">
         <stop offset=".72" stop-color="#130c09" stop-opacity=".85"/>
         <stop offset=".81" stop-color="#fff3cc" stop-opacity=".38"/>
         <stop offset=".88" stop-color="#fff" stop-opacity="0"/>
         <stop offset="1" stop-color="#1b100d" stop-opacity=".84"/>
       </radialGradient>
       <linearGradient id="brass-${i}" x2=".4" y2="1">
         <stop stop-color="#fff1b6"/><stop offset=".4" stop-color="#bd965a"/><stop offset="1" stop-color="#664124"/>
       </linearGradient>
     </defs>
     <g stroke="#27170f" stroke-width="1" fill="currentColor">
       ${Array.from({length:6},(_,j)=>`<g transform="rotate(${60*j})">
         <path d="M-5 -6Q-1 -22 -4 -33H4Q1 -22 5 -6Z"/>
         <path d="M-2 -10V-29" stroke="#fff1bc" opacity=".39"/>
       </g>`).join('')}
       <circle r="33" fill="none" stroke="currentColor" stroke-width="11"/>
       <path d="M-4 -38H4L3 -15H-3Z" fill="#ffe4a3" stroke="none"/>
       <circle r="33" fill="none" stroke="url(#rim-${i})" stroke-width="11"/>
       <circle r="33" fill="none" stroke="#522c1b" stroke-width="3" opacity=".82"
         stroke-dasharray="2 2 4 14 1 4 2 36 2 1 1 20" stroke-dashoffset="${i*21}"/>
       <circle r="11"/><circle r="9" fill="#342920" stroke="#8d7c61"/>
       <path d="M-7 0L-3.5 -6H3.5L7 0L3.5 6H-3.5Z" fill="url(#brass-${i})"/>
       <circle r="3" fill="#524739" stroke="#baa276"/>
     </g>
     </svg>${name}<small></small>`)).join('')
   overlay('valves',`<article class="shift plumbing"><header>Эпроновская, 33　/　Подвал</header>
     <h2>Водомерный узел</h2>
     <nav class="manifold">${wheels}</nav>
     <output aria-live="polite"></output><div class="foot">${memory.water?.plumber?references.buttonFor('valves',[['Записка сантехника','Эпроновская, 33','Листок',note]]):''}${button('back','Отойти')}</div></article>`)
   refresh();selectIndex(index)
 }
 function turn(i,s,start){
   const w=memory.water
   if(i===0&&!w.plumber){
     sound.fx('locked')
     panel.querySelector('output').textContent=i18n.text('Нет штифта. На бирке выцарапано «Первый этаж, у стрелки в подвал».')
     return
   }
   const bits=mask()^(1<<i)
   // Bleed through the drain with the riser isolated. Shutting off the
   // supply or opening the split pipe loses pressure again.
   const bleeding=!!w.plumber&&bits===(supply|drain)
   w.primed=bleeding||primed()&&(bits&(supply|lower))===supply
   w.mask=bits
   write(saveKey,memory)
   resume()
   start(s,i,running(),pressure())
 }
 function read(inBag,slip=false,fresh=false){
   returnPage=inBag?'bag':'world'
   const w=memory.water
   const lines=[]
   if(w.plumber&&(slip||!inBag&&!w.open))lines.push(note)
   if(slip){
     if(fresh)lines.push('Снимаю с листка полоску синей изоленты. Под ней стальной штифт. Кладу его в карман.')
   }else if(w.open)lines.push(...letter.split('\n\n'))
   else if(collected('floatKey'))lines.push(instruments.floatKey[1])
   else{
     if(w.lock)lines.push('На чердаке заперт рыбацкий ящик № 13. Под замком записка. «Ключ на поплавке. Опять провалился в слив на кухне».')
     if(w.full)lines.push('В кухонной раковине плавает пробка. К ней что-то привязано.')
     else if(running())lines.push('Вода дошла до кухни в квартире № 13.')
     else if(w.basin)lines.push('На кухне в тринадцатой сухой кран.')
   }
   overlay('waterNote',`<article class="shift letter"><header>Эпроновская, 33　/　${slip?'Первый этаж':'Кв. 13'}</header><h2>${slip?'Записка слесаря':'Обратное течение'}</h2>${lines.map(l=>'<p>'+l+'</p>').join('')}<nav>${button('back',inBag?'В сумку':'Отойти')}</nav></article>`)
 }
 function label(id){
   if(id==='tackle')return memory.water?.open?'Перечитать письмо':collected('floatKey')?'Отпереть ящик № 13':'Осмотреть ящик № 13'
   if(memory.water?.full)return collected('floatKey')?'Заглянуть в раковину':'Достать поплавок'
   return running()?'Наполнить раковину':'Открыть кран'
 }
 function use(s,start,say,examine){
   const w=memory.water??={}
   if(s.id==='plumber'){
     const fresh=!w.plumber
     w.plumber=true;write(saveKey,memory)
     sound.fx('paper');read(false,true,fresh)
   }else if(s.id==='valves'){
     valves()
   }else if(s.id==='basin'){
     w.basin=true;write(saveKey,memory)
     if(collected('floatKey'))say('Вода стоит до краёв. В ней отражаются стропила чердака.')
     else if(w.full)examine.show('floatKey')
     else start(s,null,running(),running()?'Из слива всплыл поплавок. На кольце что-то блеснуло.':'Нет воды.')
   }else{
     w.lock=true
     if(w.open||collected('floatKey')){start(s);return}
     sound.fx('locked')
     write(saveKey,memory);read(false)
   }
 }
 // The control, palm and wrist use the same path in the shot and in the world.
 function motion(q){
   const t=q.t,basin=q.id==='basin',reach=clamp(t/.39)*clamp((1.29-t)/.33)
   const f=clamp((t-.38)/.58),turn=f*f*(3-2*f)
   const angle=basin?-turn*PI*.52:(mask()&(1<<q.index)?1-turn:turn)*PI/2
   const u=basin?.19:.18*sin(angle),v=basin?1.289:1.57+.18*cos(angle)
   const target=[u-q.offset,v-.026,basin?-.797:-.54]
   const wrist=[target[0]-.014,target[1]+(basin?.071:-.034),target[2]+.095]
   const lift=basin?0:clamp((t-1.22)/.87)*clamp((3.91-t)/.62)
   return {angle,pose:{t:0,lean:-(basin?.398:.12)*reach,nod:basin?-.48:-.08+.54*lift,
     glance:basin?-.14:-.29*reach+.58*lift*sin(3.2*t),
     contact:{weight:reach,wrist,target,pole:[.57,-1,.12],back:[cos(angle),-sin(angle),0],curl:.86}}}
 }
 // A four-lobed porcelain grip, including the scallop under each finger.
 // Build the surface once. Both taps share the same centre and rotation
 // as their stems, leaving the hot and cold indices visible in the hubs.
 let gripMesh
 function grip(m,x,y,z,angle){
   if(!gripMesh){
     const rows=[[-.043,.029],[-.04,.04],[-.032,.053],[-.024,.058],[-.012,.059],[-.004,.056],[.001,.05],[.004,.039],[.002,.033],[-.001,.03]]
     const grid=rows.map(([h,r])=>Array.from({length:64},(_,i)=>{
       const a=i*PI/32,k=r+.018*max(0,(r-.034)/.025)*cos(4*a)
       return [k*cos(a),k*sin(a),h]
     }))
     const mesh=new Mesh()
     const ring=grid.map((row,j)=>row.map(([u,v,h],i)=>{
       const prev=row[(i+63)%64],next=row[(i+1)%64]
       const lo=grid[max(0,j-1)][i],hi=grid[min(grid.length-1,j+1)][i]
       const X=next[0]-prev[0],Y=next[1]-prev[1],Z=hi[2]-lo[2]
       const nx=Y*Z,ny=-X*Z,nz=X*(hi[1]-lo[1])-Y*(hi[0]-lo[0]),l=hypot(nx,ny,nz)
       return [[u,v,h],[nx/l,ny/l,nz/l]]
     }))
     for(let j=1;j<ring.length;j++)for(let i=0;i<64;i++){
       const k=(i+1)%64,A=ring[j-1],B=ring[j]
       for(const p of [A[i],A[k],B[k],A[i],B[k],B[i]])mesh.smooth(...p,0xcac8b6,322)
     }
     gripMesh=new Float32Array(mesh.v)
   }
   rotatePart(m,x,y,z,angle,gripMesh)
 }
 function rotatePart(m,x,y,z,angle,v){
   const a=cos(angle),b=sin(angle)
   m.reserve(v.length)
   const start=m.used
   m.data.set(v,start);m.used+=v.length
   for(let j=0;j<v.length;j+=9){
     const i=start+j
     m.data[i]=x+a*v[j]-b*v[j+1];m.data[i+1]=y+b*v[j]+a*v[j+1];m.data[i+2]=z+v[j+2]
     m.data[i+6]=a*v[j+6]-b*v[j+7];m.data[i+7]=b*v[j+6]+a*v[j+7]
   }
 }
 // The mesh stays in the room buffer, including the shadow pass. Per
 // wheel send only its pivot, angle and the sideways travel of the pipe.
 const joints=new Float32Array(20)
 function valvePose(s,time,take){
   const q=take?.id==='valves'?take:null
   const surge=q?.wet?clamp((q.t-.93)*9)*clamp((3.4-q.t)/1.94):0
   for(let i=0;i<5;i++){
     joints[i*4]=s.pos[0]+(i-2)*.72
     joints[i*4+1]=s.y+s.pos[1]
     joints[i*4+2]=q?.index===i&&q.motion?q.motion.angle:mask()&(1<<i)?0:PI/2
     joints[i*4+3]=surge*.027*sin(43*time-i*2.7)
   }
   return joints
 }
 // Macro version of the inventory key. Dimensions follow the normalized
 // collectible, including the ring, the white band and the red cork end.
 let keyMesh
 function closeKey(m,x,y,z,twist){
   if(!keyMesh){
     const mesh=new Mesh(),brass=0xb68947
     const strip=(a,b,c,d)=>{
       for(const p of [a,b,c,a,c,d])mesh.smooth(...p)
     }
     function lathe(rows,n,mat=320){
       let prev
       for(let j=0;j<rows.length;j++){
         const [v,r,c]=rows[j],lo=rows[max(0,j-1)],hi=rows[min(rows.length-1,j+1)]
         const slope=Math.atan2(lo[1]-hi[1],hi[0]-lo[0])
         const ring=Array.from({length:n},(_,i)=>{
           const a=i*2*PI/n,u=cos(a),w=sin(a)
           return [[u*r,w*r,v],[u*cos(slope),w*cos(slope),sin(slope)],c,mat]
         })
         if(prev)for(let i=0;i<n;i++){
           const k=(i+1)%n
           strip(prev[i],prev[k],ring[k],ring[i])
         }
         prev=ring
       }
     }
     lathe([[-.107,.0001,0x52311b],[-.107,.004,0x835630],[-.105,.0062,brass],
       [-.059,.0062,brass],[-.057,.0068,0x644525],[-.055,.009,brass],[-.052,.0098,0xdeb772],
       [-.05,.0085,brass],[-.049,.006,0x634220],[-.038,.006,brass]],32)
     mesh.cushion(0,-.01,-.089,.008,.017,.024,brass,.0012,320)
     for(const v of [-.097,-.082])mesh.cushion(0,-.022,v,.008,.012,.007,0xd1a460,.001,320)
     const eye=(a,b)=>{
       const r=.017+.0047*cos(b)
       return [[.0054*sin(b),r*cos(a),-.023+r*sin(a)],[sin(b),cos(a)*cos(b),sin(a)*cos(b)],brass,320]
     }
     for(let i=0;i<48;i++)for(let j=0;j<12;j++){
       const a=i*PI/24,b=j*PI/6
       strip(eye(a,b),eye(a+PI/24,b),eye(a+PI/24,b+PI/6),eye(a,b+PI/6))
     }
     lathe([[-.006,.0037,0x664725],[.027,.0037,0xa28859],[.029,.008,brass],[.031,.008,0x594330]],18)
     lathe([[.03,.0002,0x59311b],[.03,.019,0x9e6d44],[.032,.023,0xbd9861],[.036,.024,0xc0905a],
       [.064,.024,0xb87f48],[.0642,.024,0xf3daa7],[.069,.024,0xe4c68e],[.0692,.024,0x9c261d],
       [.099,.0235,0xa3271d],[.104,.022,0x862417],[.107,.017,0x69271c],[.107,.0001,0x742419]],40,307)
     const rand=rng(1313)
     for(let j=0;j<190;j++){
       const a=rand()*2*PI,v=.038+.024*rand(),w=.0004+.0014*rand()
       for(const [u,d] of [[a,v],[a+.044,v+w],[a+.066,v-.00037]])
         mesh.smooth([.02412*cos(u),.02412*sin(u),d],[cos(u),sin(u),0],j%4?0x825132:0xe9bd81,307)
     }
     keyMesh=new Float32Array(mesh.v)
   }
   rotatePart(m,x,y,z,-twist,keyMesh)
 }
 // All distances below are in metres, relative to the centre of the box.
 // The animation and the shadow pass use the same hinge angle.
 const openAngle=1.77
 function lidPose(s,take){
   const angle=take?.id==='tackle'?take.motion?.lid||0:memory.water?.open?openAngle:0
   return [s.hinge[0],s.hinge[1],angle]
 }
 function unlock(q){
   const {t,s}=q
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
   const approach=1-ease(.06,.57),insert=ease(.57,.98),withdraw=ease(1.99,2.38)
   const twist=1.51*(ease(1.09,1.58)-ease(1.72,1.97))
   const lower=ease(2.35,3.04),lift=ease(2.82,4.24)
   const lid=openAngle*lift+.034*(ease(4.06,4.23)-ease(4.23,4.44))
   const rise=ease(2.89,3.99)
   const key=[.034*approach+.227*lower,s.pos[1]-.061*approach-.105*lower+.352*rise,
     .638+.063*approach-.139*insert+.132*withdraw+.046*lower]
   const local=([u,h,v])=>[u-q.offset,h-.026,v-q.stand]
   // Seat the bit first. Return to the slot before withdrawing the key.
   // Ilya grips the cork and turns his wrist around the shank.
   const c=cos(-twist),b=sin(-twist)
   const target=local([key[0]+.039*c,key[1]+.039*b,key[2]+.066])
   const wrist=[target[0]-.076*b,target[1]+.076*c,target[2]+.009]
   // Catch the projecting left corner, follow its arc and let the last
   // few degrees of travel settle against the stops.
   const grip=ease(2.11,2.71),release=ease(3.64,4.21),a=min(lid,1.23)
   const y=s.hinge[0]+.053*cos(a)+.72*sin(a),z=s.hinge[1]-s.pos[2]+.72*cos(a)-.053*sin(a)
   const finger=local([-.498,y+.008,z+.028])
   const leftWrist=[finger[0]-.041,finger[1]+.057-.079*sin(a),finger[2]+.086]
   return {lid,key,twist,pose:{t:0,kneel:.79-.59*rise,lean:-.22-.21*rise,nod:-.83+.28*rise,
     glance:-.29+.48*grip,
     contact:{weight:1,target,wrist,pole:[.95,.27,.68],back:[c,b,0],curl:.75},
     left:{weight:grip*(1-release),target:finger,wrist:leftWrist,pole:[-.88,-.75,.28],
       back:[-.89,.43*cos(a),-.43*sin(a)],curl:.29+.54*ease(2.54,2.8)-.5*release}}}
 }
 // Coordinates in the sheet run from -1 to 1, with the origin at the
 // crossing of the two folds. Turn the top half in, then fold left under
 // right. Carry thickness, curl and both fingertip contacts through the folds.
 function paperPose(t){
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
   const lift=ease(7.43,8.86),spread=ease(9.27,10.48),turn=ease(11.04,12.37)
   const read=ease(12.37,13.13),relax=ease(17.76,19.12)
   const tilt=.98*lift+.06*turn+.032*sin(3*t)*lift-.16*relax
   const c=cos(tilt),b=sin(tilt)
   const x=.104-.153*lift+.071*spread+.004*sin(2*t)*read
   const y=.553+.661*lift-.063*turn+.011*lift*sin(2.4*t)-.071*relax
   const z=.087+.229*lift+.054*turn+.006*lift*cos(2*t)
   function point(u,v){
     const f=u<0?(PI-.032)*(1-spread):0
     const g=v<0?(PI-.029)*(1-turn):0
     const V=.122*v,U=.179*u
     let h=-V*sin(g),d=V*cos(g)
     const r=U*cos(f)-h*sin(f)
     h=h*cos(f)+U*sin(f)
     // A loose corner lags behind the hand, then the paper straightens.
     h+=lift*(.009*u*u+.0035*v*v+.003*sin(4*abs(u)+2*t)*abs(v))
       +.012*sin(PI*spread)*min(u,0)*abs(v)+.014*sin(PI*turn)*min(v,0)*u
       +.0015*(Math.exp(-16*abs(u))+Math.exp(-15*abs(v)))
     d+=.005*r*lift*sin(t)+.0011*sin(u*17+v*3)*v*v
     return [x+r,y+c*h-b*d,z+b*h+c*d]
   }
   return {lift,spread,turn,point,c,b}
 }
 function letterMotion(q){
   const t=q.t,paper=paperPose(t),{point,c,b,lift,spread,turn}=paper
   const ease=(a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
   const raise=ease(5.23,5.63),move=ease(5.49,6.23),place=ease(6.11,6.51)
   const cork=[.194-.333*move,.562+.207*raise-.222*place,.159+.093*move]
   const local=([u,h,v])=>[u-q.offset,h-.026,v-q.stand]
   function pinch(side,edge){
     const target=local(edge)
     target[1]-=.026*c;target[2]-=.026*b
     const wrist=[target[0]+side*.084,target[1]-.008*b+.049*(1-lift),target[2]+.008*c]
     return {wrist,target,weight:1,curl:0,back:[0,-c,-b],pole:[.82*side,-.84,.4]}
   }
   const right=pinch(1,point(1,.56))
   const swap=ease(6.53,7.36),arch=.214*sin(PI*swap)
   const grip=local([cork[0]+.038,cork[1]+.051,cork[2]+.004])
   const hand=[grip[0]+.012+.033*move,grip[1]+.043,grip[2]+.075]
   for(let j=0;j<3;j++){
     const off=j===1?arch:0
     right.target[j]=mix(grip[j],right.target[j],swap)+off
     right.wrist[j]=mix(hand[j],right.wrist[j],swap)+off
   }
   right.weight=ease(4.44,5.14)
   right.back=[1-swap,-swap*c,-swap*b]
   right.curl+=.74*(ease(5.02,5.26)-ease(6.34,6.63))
   right.pole=[.89,-.53-.26*lift,.43]
   if(t<7.64){
     right.sleeve=[.396,.91,.097]
     const [u,h,v]=right.wrist
     right.elbow=[u+.075+.068*move*(1-swap),h+.104+.053*swap,v+.228]
   }
   // Take the free edge from below, change grip at the crease, then
   // lift the top corner. Regrip lower down for reading.
   const takeTop=ease(10.47,11.02),settle=ease(12.32,12.96)
   const edge=point(-.26-.74*spread,.56-1.17*takeTop+1.17*settle)
   const left=pinch(-1,edge)
   left.weight=ease(8.42,9.23)
   const slide=.094*sin(PI*takeTop)+.016*sin(PI*settle)
   // Follow the normal of the moving flap, with the thumb on the ink
   // side and the other fingers supporting the back of the paper.
   const roll=(PI-.029)*takeTop*(1-turn),sn=sin(roll),cs=cos(roll)
   left.back=[0,-c*cs+b*sn,-b*cs-c*sn]
   for(const p of [left.target,left.wrist]){
     p[0]-=slide
     p[1]+=.026*(c*(1-cs)+b*sn)
     p[2]+=.026*(b*(1-cs)-c*sn)
   }
   const follow=ease(12.21,17.42),scan=sin(2*PI*follow*4)
   return {lid:openAngle,paper,cork,pose:{t:0,armsOnly:t<7.64||t>=9.21&&t<17.61,kneel:.69-.57*lift,lean:-.66+.46*lift,
     nod:-1.07+.58*lift-.17*follow,glance:-.32+.51*move-.24*swap+.043*scan,
     contact:right,left}}
 }
 // Pick the visible face per quad. Keep the ink in material coordinates
 // as the flaps turn over and the four quarters meet at the central crease.
 function tintPaper(lift){
   return (255-42*lift<<16)|(249-37*lift<<8)|(236-30*lift)
 }
 function drawSheet(m,s,paper,cam){
   const {point}=paper,[x,,z]=s.pos,n=paper.lift?12:3
   const eye=[cam[0]-x,cam[1],cam[2]-z],colour=tintPaper(paper.lift)
   for(let j=0;j<4;j++){
     const grid=[]
     for(let v=0;v<=n;v++){
       const row=[]
       for(let u=0;u<=n;u++){
         const a=u/n,b=v/n
         row.push([point(a-1+j%2,b-1+(j>>1)),a,b])
       }
       grid.push(row)
     }
     for(let u=0;u<n;u++)for(let v=0;v<n;v++){
       const A=grid[v][u],B=grid[v][u+1],C=grid[v+1][u+1],D=grid[v+1][u]
       const [p]=A,[r]=B,[d]=D
       const dx=d[0]-p[0],dy=d[1]-p[1],dz=d[2]-p[2],rx=r[0]-p[0],ry=r[1]-p[1],rz=r[2]-p[2]
       const face=(dy*rz-dz*ry)*(eye[0]-p[0])+(dz*rx-dx*rz)*(eye[1]-p[1])+(dx*ry-dy*rx)*(eye[2]-p[2])>0
       const tex=s.sheet[face?j:j===1?5:4]
       for(const [pos,a,b] of [A,B,C,A,C,D])
         m.point(pos,colour,tex,(2+a*252)/256,(2+(face?b:1-b)*252)/256)
     }
   }
 }
 function contents(m,s,motion,cam){
   const [x,,z]=s.pos
   const [u,h,v]=motion?.cork||[.194,.562,.159]
   m.at(x,z)
   m.cone(u,h,v,.026,.033,.039,0xcb9153,26)
   m.cone(u,h+.039,v,.033,.033,.006,0xffe6bc,26)
   m.cone(u,h+.045,v,.033,.031,.032,0xad321b,26)
   m.cone(u,h+.077,v,.031,.026,.005,0x952517,26)
   m.cone(u,h+.082,v,.005,.003,.008,0xb89c62,12)
   drawSheet(m,s,motion?.paper||paperPose(0),cam)
   m.at()
 }
 function draw(m,s,time,take,cam){
   const [x,y,z]=s.pos
   if(s.id==='tackle'){
     const motion=take?.id==='tackle'?take.motion:null
     if(motion?motion.lid>0:memory.water?.open)contents(m,s,motion,cam)
     if(motion?.key){
       const [u,h,v]=motion.key
       closeKey(m,x+u,h,z+v,motion.twist)
     }
     m.at();return
   }
   const q=take?.id==='basin'?take:null
   const a=q?q.motion.angle*clamp(((q.wet?3.77:1.88)-q.t)*4):0
   grip(m,x-.19,1.289,z-.083,.38)
   grip(m,x+.19,1.289,z-.083,a+.18)
   const t=q?.wet?q.t-.76:memory.water?.full?6:0
   if(t<.31)return
   const h=.992+.136*clamp((t-.32)/2.64)
   const flow=clamp((t-.31)*9)*clamp((3.03-t)*8)
   if(flow){
     const top=1.365,drop=(top-h)*clamp((t-.31)*6)
     const point=(j,k)=>{
       const y=j/18,r=(.0123-.004*y+.0012*cos(85*y-37*t))*flow
       return [[x+r*cos(k),top-y*drop,z+.046+r*sin(k)+.0017*y*sin(61*y-21*t)],[cos(k),.045*sin(85*y-37*t),sin(k)]]
     }
     for(let j=0;j<18;j++)for(let i=0;i<12;i++){
       const a=i*PI/6,b=a+PI/6
       const A=point(j,a),B=point(j,b),C=point(j+1,b),D=point(j+1,a)
       for(const p of [A,B,C,A,C,D])m.smooth(...p,0xaed8e2,324)
     }
     if(t>.51)for(let i=0;i<22;i++){
       const f=(t*5.6+i*.379)%1,r=.009+.049*f,k=i*7.31
       m.cone(x+r*cos(k),h+.047*f*(1-f)*(1+i%4),z+.046+r*sin(k),.0025,.001,.005,0xb7e6ea,5)
     }
   }
   // The bowl itself masks the edges as the horizontal section grows.
   const colour=(Math.round(255*clamp((4.36-t)/1.46))<<16)|(Math.round(255*flow)<<8)
   for(const i of [0,1,2,0,2,3]){
     const u=i===1||i===2?.391:-.391,v=i>=2?.275:-.275
     m.point([x+u,h,z+v],colour,323,u,v)
   }
   if(t>2.21&&!collected('floatKey')){
     const rise=clamp((t-2.21)/1.07)
     placeModel(m,'floatKey',x-.037*rise,h-.086*(1-rise)+.003*sin(4*time),z+.033*rise,.315,time,-.28+.07*sin(2*time),0,(rise-1)*1.21)
     if(!q)m.glint(x-.037,h+.08,z+.033)
   }
 }
 return {hasEntry,label,use,read,turn,draw,valves,motion,valvePose,unlock,lidPose,stationery,letterMotion}
})()
