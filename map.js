'use strict';
// The plate is shared between openings. The pencil layer is rebuilt from the
// current save only. No undiscovered entrances, passages or items are indexed.
async function cityMap(city,player,roomId,memory,jump,newIds=[]) {
  // The lettering is baked into the cached sheet. Keep the saved pan and zoom.
  const english=pref.language==='en',local=i18n.text
  if(cityMap.plate?.language!==pref.language)cityMap.plate=null
  const cold=cityMap.plate?.data!==district||!cityMap.plate.base;
  const d=district,pi=Math.PI,TAU=2*pi;
  const {min,max,sin,cos,hypot}=Math;
  const clamp=(x,l,h)=>max(l,min(x,h));
  const graphite='#413a2e',burgundy='#931f1b',blue='#16386e',violet='#50296a',green='#174d42',ivory='#e6dcc0';
  const worldScale=.51,north=-.106; // survey/build.py, metres before compression
  const svg=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
  const ctl=(id,title,path)=>'<button type="button" class="mp-tool" id="mp-'+id+'" aria-label="'+title+'" title="'+title+'">'+svg(path)+'</button>';
  overlay('map',`<style>
    #screen:has(#foldmap){padding:0;overflow:hidden;touch-action:none;overscroll-behavior:none;backdrop-filter:none;background:radial-gradient(ellipse at 48% 26%,#24251f,#06090d)}
    #foldmap{
      --left:env(safe-area-inset-left);--right:env(safe-area-inset-right);
      --top:env(safe-area-inset-top);--bottom:env(safe-area-inset-bottom);
      --width:calc(var(--vw,100vw) - var(--left) - var(--right));
      --height:calc(var(--vh,100dvh) - var(--top) - var(--bottom));
      position:absolute;container-type:inline-size;
      left:calc(var(--x,0px) + var(--left) + var(--width)/2);
      top:calc(var(--y,0px) + var(--top) + var(--height)/2);
      transform:translate(-50%,-50%);
      width:min(calc(var(--width)*.95),calc(var(--height)*1.58),1680px);
      height:min(calc(var(--height)*.95),1170px);
      display:flex;flex-direction:column;align-items:stretch;gap:0;isolation:isolate;outline:none}
    #foldmap .gazette{position:absolute;inset:1.9% 1.4% auto auto;z-index:4;width:min(94%,365px);max-height:82%;background:#e8d9b7;color:#2d281e;box-shadow:0 12px 26px #2015057d,0 1px 5px #1e150893;outline:1px solid #6c5139;outline-offset:-6px;padding:20px;touch-action:pan-y}
    #foldmap .gazette:not([hidden]){display:flex;flex-direction:column}
    #foldmap .gazette header{display:flex;align-items:center;justify-content:space-between;font:500 19px Oswald;letter-spacing:.13em;text-transform:uppercase}
    #foldmap .gazette header button{font:26px Georgia;color:#803322;min-width:36px}
    #foldmap .gazette input{background:#fffcf044;box-sizing:border-box;width:100%;margin:12px 0 7px;font:18px Georgia;color:#39281c;outline:none;padding:9px 10px;border:0;border-bottom:1px solid #78593c}
    #foldmap .gazette div{overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
    #foldmap .gazette div button{color:#362821;letter-spacing:0;text-transform:none;display:block;padding:11px 6px;font:17px Georgia;text-align:left;width:100%;border-bottom:1px dotted #563d2866}
    #foldmap .gazette div button:is(:hover,:focus-visible){background:#a6895e44;color:#922d21}
    #foldmap .gazette div small{display:block;color:#714134;padding:10px 0;font:italic 17px/1.35 Georgia,serif;text-transform:none;letter-spacing:normal}
    #foldmap #mp-index{display:flex;align-items:center;gap:6px;min-width:39px;font-size:16px}
    @media(max-width:730px){#foldmap #mp-index span{display:none}}
    #foldmap .mp-sheet{position:relative;min-height:0;flex:1;box-shadow:0 12px 29px #000b,2px 3px 1px #0008;background:#dfd3b6;overflow:hidden;contain:strict}
    #foldmap canvas{position:absolute;left:0;top:0;width:auto;height:auto;max-height:none;box-shadow:none;pointer-events:none;transform-origin:0 0}
    #foldmap .mp-sheet .moving{will-change:transform}
    #foldmap #city-paper{width:100%;height:100%;cursor:grab;pointer-events:auto;touch-action:none;outline:none;overscroll-behavior:none}
    #foldmap #city-paper:active{cursor:grabbing}
    #foldmap .mp-foot{display:flex;align-items:center;gap:clamp(16px,3vw,48px);min-height:65px;padding-top:13px;font:400 16px/1.35 Oswald,Arial,sans-serif}
    #foldmap .back{margin:0;gap:0;min-height:42px}
    #foldmap .back:before{font:29px/1 Arial;margin-right:10px}
    #foldmap .mp-read{flex:1;min-width:0;color:#d4d0c5;line-height:1.32;text-wrap:pretty}
    #foldmap .mp-read strong{letter-spacing:.025em;font:500 19px/1.3 Oswald;color:var(--paper)}
    #foldmap .mp-read span{margin-left:18px;font:400 16px/1.35 Georgia,serif;color:#b8bcc1}
    #foldmap.tracing .mp-read strong{display:block;color:#ffa18d}
    #foldmap.tracing .mp-read span{display:block;margin-left:0;color:#e4dac0}
    @media(max-width:650px){
      #foldmap.tracing .mp-read{height:auto;min-height:44px}
      #foldmap.tracing .mp-read strong,#foldmap.tracing .mp-read span{white-space:normal}
    }
    #foldmap .mp-tools{display:flex;gap:6px;align-items:center}
    #foldmap .mp-tool{display:grid;place-items:center;min-width:44px;min-height:44px;color:#dcddd5}
    #foldmap .mp-tool:hover{color:#ff7866}
    #foldmap .mp-tool svg{width:26px;height:26px;stroke-width:1.65}
    #foldmap #mp-full{margin-right:12px}
    @media(max-width:780px),(max-height:520px){
      #foldmap{width:calc(var(--width)*.97);height:calc(var(--height)*.98)}
      #foldmap .mp-foot{min-height:50px;padding:4px 5px 0;gap:5px;font:15px/1.15 Oswald,Arial,sans-serif}
      #foldmap .mp-tools{gap:0}
      #foldmap .mp-tool{min-width:41px;min-height:42px}
      #foldmap #mp-full{margin-right:2px}
      #foldmap .back{font-size:16px}
      #foldmap .back:before{margin-right:6px}
      #foldmap .mp-read strong,#foldmap .mp-read span{display:block;margin-left:0;font:15px/1.26 Oswald,sans-serif}
    }
    @media(max-width:650px){
      #foldmap .mp-foot{display:grid;grid-template-columns:1fr max-content;gap:0}
      #foldmap .mp-read{grid-row:1;grid-column:span 2;text-align:center;height:44px;display:flex;flex-direction:column;justify-content:center}
      #foldmap .mp-read strong,#foldmap .mp-read span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    }
    @media(max-height:520px) and (min-width:651px){#foldmap{width:calc(var(--width)*.96)}#foldmap .mp-read{padding-left:12px}}
    @container (max-width:330px){
      #foldmap .mp-foot{padding-inline:0}
      #foldmap .mp-tool,#foldmap #mp-index{min-width:36px;padding:0}
      #foldmap .back{letter-spacing:0;padding:0}
    }
    #foldmap[aria-busy] .mp-sheet,#foldmap[aria-busy] .mp-tools{visibility:hidden}
    #foldmap .unfold{position:absolute;inset:0 0 58px;display:grid;align-content:center;justify-items:center;gap:clamp(12px,4vh,36px);color:#e4dac0;font:400 clamp(17px,2.4vh,26px) Oswald,sans-serif;letter-spacing:.06em}
    #foldmap .unfold svg{width:min(68vw,47vh,350px);height:auto;stroke:none;filter:drop-shadow(3px 14px 10px #0009);transform:rotate(-5deg)}
    #foldmap .unfold i{display:block;width:min(45vw,32vh,230px);height:2px;background:#d6ccac33;overflow:hidden}
    #foldmap .unfold i:after{content:'';display:block;width:40%;height:100%;background:#df7357;animation:mp-scan 1.15s ease-in-out infinite alternate}
    @keyframes mp-scan{from{transform:translateX(-20%)}to{transform:translateX(170%)}}
    @media(prefers-reduced-motion:reduce){#foldmap .unfold i:after{animation:none;width:100%}}
  </style>
  <div id="foldmap" class="map" tabindex="-1" ${cold?'aria-busy="true"':''}>
    ${cold?`<div class="unfold" role="status">
      <svg viewBox="0 0 300 183" aria-hidden="true">
        <defs>
          <pattern id="blocks" width="31" height="24" patternTransform="rotate(-24)" patternUnits="userSpaceOnUse">
            <path fill="#706753" d="M1 2h13v9H1zM17 1h12v10H17zM1 14h8v8H1zM12 14h17v8H12z"/>
          </pattern>
          <clipPath id="folds"><path d="M3 19 78 3 150 23 222 3 297 20V179L222 162 150 181 78 161 3 177Z"/></clipPath>
        </defs>
        <g clip-path="url(#folds)">
          <path fill="#e1d3b0" d="M0 0h300v183H0z"/>
          <path fill="url(#blocks)" opacity=".54" d="M0 0h300v183H0z"/>
          <path fill="#91a37e" d="M11 46 62 19 72 43 23 69ZM202 147l30-20 23 33-27 21Z"/>
          <path stroke="#f7e9c2" stroke-width="6" d="M4 20 270 186M-2 86 301 33M204 0 68 184"/>
          <path fill="#72969a" d="M0 144Q54 108 88 118C126 95 160 85 213 99L300 75V99L222 114Q157 171 87 134Q55 126 0 165Z"/>
          <path fill="#b8bc8e" d="M107 125Q148 102 201 111Q158 146 107 125"/>
          <path stroke="#f6e5bb" stroke-width="5" d="m88 111 6 36m95-49 10 31M239 82l9 31"/>
          <path fill="#eadfc1" d="M76 11 222 9V86H76Z"/>
          <text x="150" y="58" text-anchor="middle" fill="#453e33" font-family="Oswald,sans-serif" font-size="18" letter-spacing="1">КАЛИНИНГРАД</text>
          <text x="150" y="75" text-anchor="middle" fill="#8d3526" font-family="monospace" font-size="9" letter-spacing="2">ПЛАН ГОРОДА</text>
          <path fill="#422e1e" opacity=".21" d="M78 0h72v183H78zM222 0h78v183h-78z"/>
          <path stroke="#fff4d8" opacity=".6" d="M78 0v180M150 0v183M222 0v180"/>
          <path stroke="#97271f" stroke-width="2.4" d="M144 111l17 20m1-18-20 17"/>
        </g>
      </svg>
      Разворачиваю карту…<i></i>
    </div>`:''}
    <aside class="gazette" hidden aria-label="Указатель улиц">
     <header>Указатель улиц<button aria-label="Убрать указатель" type="button">×</button></header>
     <input type="search" placeholder="Улица, площадь или мост" autocomplete="off" aria-label="Название на карте">
     <div></div>
    </aside>
    <div class="mp-sheet"><canvas id="city-paper" tabindex="0" aria-label="План центра Калининграда. Стрелки сдвигают карту, плюс и минус меняют масштаб. Нажмите на пометку, чтобы прочитать её."></canvas></div>
    <div class="mp-foot">${back}
      <output class="mp-read" aria-live="polite"></output>
      <div class="mp-tools">
        <button id="mp-index" type="button" class="mp-tool" title="Указатель улиц [F]" aria-label="Указатель улиц" aria-expanded="false">${svg('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6')}<span>Улицы</span></button>
        ${ctl('self','Где я?','M12 2v4m0 12v4M2 12h4m12 0h4M12 4a8 8 0 1 1 0 16a8 8 0 1 1 0-16M12 9l-2 6 2-1 2 1z')}
        ${ctl('full','Весь лист','M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8z')}
        ${ctl('out','Отдалить','M5 12h14')}
        ${ctl('in','Приблизить','M5 12h14M12 5v14')}
      </div>
    </div>
  </div>`);
  const root=document.getElementById('foldmap'),canvas=root.querySelector('canvas'),out=root.querySelector('output');
  const viewport=window.visualViewport;
  function fitViewport(){
    root.style.setProperty('--vw',viewport.width+'px');
    root.style.setProperty('--vh',viewport.height+'px');
    root.style.setProperty('--x',viewport.offsetLeft+'px');
    root.style.setProperty('--y',viewport.offsetTop+'px');
  }
  if(viewport)fitViewport();
  // Let the browser present the folded sheet before drawing the city.
  // A second M, Escape or J must invalidate this opening, even on a quick reopen.
  const active=()=>root.isConnected&&!root.parentElement.hidden;
  const frameReady=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  if(cold){
    root.focus({preventScroll:true});
    await frameReady();await frameReady();
    if(!active())return;
  }
  const btn=id=>root.querySelector('#mp-'+id);
  const sheet=canvas.parentElement;
  const ink=document.createElement('canvas'),ruler=document.createElement('canvas');
  const inkPen=ink.getContext('2d'),paperPen=canvas.getContext('2d'),rulerPen=ruler.getContext('2d');
  let c=paperPen;
  const found=memory.found||[],bag=memory.pocket||found;
  const building=typeof visits!=='undefined'&&visits[roomId]?.[1]===null?visits[roomId][2]:roomId;
  const inside=building==='cellar'?'church':building==='lab'?'bunker':building;
  // Names in a saved mark are data, never markup.
  function describe(title,body=''){
    out.replaceChildren();
    if(!body){out.textContent=local(title);return}
    const a=document.createElement('strong'),b=document.createElement('span');
    a.textContent=local(title);b.textContent=local(body);out.append(a,b);
  }
  function random(seed){
    let u=seed||13;
    return ()=>{u^=u<<13;u^=u>>>17;u^=u<<5;return (u>>>0)/4294967296};
  }
  const shortName={postbox:'подъезд',shiphome:'у биржи',redroom:'фотограф',keysdesk:'отель',plants:'лимон',flatsea:'радист',trains:'северный',sweet:'кафе',lecture:'универ',service:'радио',seam:'ателье',stacks:'чеховка',berth:'вокзал',museum:'биржа',church:'собор',tower:'маяк',police:'полиция',market:'виктория',school:'школа',mall:'европа',hall:'мэрия',hospital:'поликлиника',bunker:'бункер'};
  const marks=[];
  for(const p of memory.marks||[]){
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))continue;
    let {kind,id}=p,word='',title='',info='',ink=blue,rank=0,done=false;
    const saved=kind==='phone'&&memory.phone===id;
    if(kind==='enter'){
      const flat=typeof singleFlats!=='undefined'&&singleFlats[id];
      title=names[id]||id;word=flat?'подъезд':shortName[id]||title;
      done=flat?!!memory.flatsSeen?.includes(id):id==='museum'?found.includes('lions')&&found.includes('flood'):found.includes(id)&&found.includes(id+'+');rank=5;ink=burgundy;
      const street=typeof addresses==='undefined'?'':addresses[id];
      info=[street,flat?(done?'Осмотрено':''):done?'Мои записи':found.includes(id)||found.includes(id+'+')?'Есть запись':''].filter(Boolean).join(' · ');
    }else if(kind==='return'){
      if(id!=='hospital')continue
      title='Санпропускник';info='Сквозной вход в поликлинику со двора'
      word='сквозной';rank=5;ink=green;kind='enter'
    }else if(kind==='phone'){
      title=saved?'Последнее сохранение':'Таксофон';word=saved?'здесь звонил':'тел.';info=id;
      rank=saved?6:3;
    }else if(kind==='blocked'){
      if(id==='ridge')continue // Ignore the retired street closure in older saves.
      if(id==='river'&&(p.x<0||memory.winch)){
        kind='bypass';word='проход';title=p.x>0?'Деревянный мост':'Эстакадный мост';info='Между автобусом и восточными перилами';ink=green;rank=5
        if(marks.some(q=>q.kind===kind&&q.id==='river'&&q.x*p.x>0))continue
      }else{
      if(id==='river'&&marks.some(q=>q.id==='river'&&q.x*p.x>0))continue
      if(id==='river')info=memory.winchReady?'Кнопка горит':'Пульт со стороны острова'
      title=id==='bus'||id==='river'?'Опрокинутый автобус':'Обвал';word=id==='river'?'лебёдка':'тупик';rank=2;ink=burgundy;
      }
    }else if(kind==='locked'){
      title='Дверь заперта';word='закрыто';rank=1;ink='#542e22';
    }else if(kind==='yard'){
      title=id||'Двор';word=id==='Причал № 2'?'причал':'двор';rank=1;ink=green;
    }else if(kind==='paper'||kind==='relic'||kind==='notice'){
      const notice=kind==='notice'
      if(notice)kind='paper'
      const relic=kind==='relic';
      done=(relic?bag:found).includes(id);
      // A glint at a distance must not give away the contents of a cache.
      title=done&&typeof archive!=='undefined'&&archive[id]?archive[id][0]:relic?'Тайник':'Находка';
      info=done?(relic||bagPaper(id)?'В сумке':posted(id)?'В блокноте':'Осмотрено'):'Осмотреть';
      word=id==='car'?'машина':done?'':notice?'ост.':relic?'тайник':'?';rank=notice?1:done?2:4;ink=relic?violet:green;
      if(notice&&!done&&flyers.includes(id)){
        title='Листок на столбе';word='листок';info='Прочесть'
      }else if(notice&&!done){
        const sign=id==='hands'||id==='recital'
        title=id==='register'?'Внутренний двор':sign?'Афиша':'Остановка'
        word=id==='register'?'двор':sign?'?':word;info='За стеклом что-то есть'
      }
    }else continue;
    const seed=1+Math.abs(Math.round(p.x*1713+p.z*91));
    marks.push({x:p.x,z:p.z,kind,id,word:local(word),title,info,ink,rank,saved,done,seed,back:p.kind==='return'});
  }
  // Draw only a passage the player has used, between observed doors.
  const links=[];
  for(const end of marks){
    if(!end.back||!memory.clinicWalk)continue;
    const site=end.id;
    const start=marks.find(p=>p.kind==='enter'&&!p.back&&p.id===site);
    if(start){
      links.push([start,end]);
      start.info+=(start.info?' · ':'')+'Второй выход во двор';
    }
  }
  let street=null;
  function hint(){
    if(jump)describe(street?.name||'Перемещение','Нажмите на место, чтобы перейти туда.');
    else if(street)describe(street.name,'Убрать выделение — коснитесь пустого места на карте');
    else if(roomId)describe(names[roomId],typeof addresses!=='undefined'?addresses[inside]:'');
    else if(matchMedia('(pointer:coarse)').matches)describe('Двигайте карту пальцем. Меняйте масштаб двумя.');
    else describe('Мышь или стрелки двигают карту. Колесо меняет масштаб. F открывает указатель улиц.');
  }

  // Prepare paths once. All roads of a given width share the same engraved
  // stroke, so a detail redraw is independent of the number of source ways.
  function prepare(){
    function surveyed(x,z){
      let inside=false;
      const e=d.edge;
      for(let i=0,j=e.length-2;i<e.length;j=i,i+=2){
        if((e[i+1]>z)!==(e[j+1]>z)&&x<e[i]+(z-e[i+1])*(e[j]-e[i])/(e[j+1]-e[i+1]))inside=!inside;
      }
      return inside;
    }
    function path(q,p=new Path2D(),close=true){
      if(!q||q.length<4)return p;
      p.moveTo(q[0],q[1]);
      for(let j=2;j<q.length;j+=2)p.lineTo(q[j],q[j+1]);
      if(close)p.closePath();
      return p;
    }
    const edge=path(d.edge),land=new Path2D(),greenery=new Path2D(),coast=new Path2D(),trees=new Path2D();
    const bridges=new Path2D(),rail=new Path2D(),spans=new Path2D(),water=new Path2D();
    const buildings=[new Path2D(),new Path2D(),new Path2D()];
    const roads=Array.from({length:8},()=>new Map()),words=[];
    const extent=[Infinity,Infinity,-Infinity,-Infinity];
    for(let i=0;i<d.edge.length;i+=2){
      extent[0]=min(extent[0],d.edge[i]);extent[1]=min(extent[1],d.edge[i+1]);
      extent[2]=max(extent[2],d.edge[i]);extent[3]=max(extent[3],d.edge[i+1]);
    }
    for(let i=0;i<d.land.length;i+=6)path(d.land.slice(i,i+6),land);
    for(const q of d.greens)path(q,greenery);
    for(const q of d.wet||[])path(q,water);
    for(const q of d.coast||[])path(q,coast,false);
    for(const q of d.rail||[])path(q,rail,false);
    for(const q of d.bridges)path(q,bridges);
    if(typeof wharf!=='undefined'){path(wharf.edge.flat(),bridges);path(wharf.edge.flat(),spans,false)}
    for(const q of d.spans||[])path(q,spans,false);
    for(const [x,z] of city.planted||d.trees||[]){
      const r=1.1+.77*Math.abs(sin(x*z));
      trees.moveTo(x+r,z);trees.arc(x,z,r,0,TAU);
    }
    path([-66,-233,-36,-233,-36,-209,-66,-209],buildings[2])
    path([-455,34,-446,31,-404,31,-391,35,-404,39,-446,39],buildings[0])
    path([-389,32,-378,30,-353,30,-344,32,-353,34,-378,34],buildings[0])
    for(const [osm,style,floors,q] of d.blocks){
      if(osm===88528075){
        // Walkable school court and its covered passage (way 956387363).
        path([-98.64,147.83,-97.94,159.67,-92.48,159.39,-92.77,154.39,-82.46,153.85,
        -81.79,167.89,-92.04,168.41,-92.28,163.35,-97.84,163.63,-96.94,181.7,-74.8,180.58,-76.5,146.71],buildings[1])
      }else path(q,buildings[floors<3?0:floors>5?2:1])
    }
    for(const [type,idx,width,q] of d.roads){
      const size=max(.7,Math.round(width*2)/2);
      if(!roads[type].has(size))roads[type].set(size,new Path2D());
      path(q,roads[type].get(size),false);
      if(!idx||type>5||!d.labels[idx]||d.labels[idx].includes('область'))continue;
      const name=english?local(d.labels[idx]).replace('Street','St.').replace('Avenue','Ave.').replace('Embankment','Emb.').replace('Boulevard','Blvd.'):
        d.labels[idx].replace('улица','ул.').replace('переулок','пер.').replace('проспект','пр-т').replace('площадь','пл.').replace('набережная','наб.').replace('бульвар','бул.');
      // Several consecutive short ways often form one straight street. Keep
      // their individual axes for panning, favour the longest visible ones.
      for(let i=2;i<q.length;i+=2){
        const x=q[i-2],z=q[i-1],u=q[i],v=q[i+1],len=hypot(u-x,v-z);
        if(len<5||!surveyed((x+u)/2,(z+v)/2))continue;
        let a=Math.atan2(v-z,u-x);
        if(a>pi/2)a-=pi;if(a< -pi/2)a+=pi;
        words.push({x:(x+u)/2,z:(z+v)/2,name,a,len,type,idx});
      }
    }
    words.sort((a,b)=>a.type-b.type||b.len-a.len);
    const rand=random(13451),texture=document.createElement('canvas');
    texture.width=512;texture.height=512;
    const ct=texture.getContext('2d'),noise=ct.createImageData(512,512);
    for(let i=0;i<noise.data.length;i+=4){
      const k=rand()<.49?28:247;
      noise.data[i]=k+8;noise.data[i+1]=k;noise.data[i+2]=k-17;
      noise.data[i+3]=rand()*32+(rand()<.003?68:0);
    }
    ct.putImageData(noise,0,0);
    for(let i=0;i<950;i++){
      const x=rand()*512,y=rand()*512;
      ct.strokeStyle=i%2?'#53311425':'#fffee43b';ct.lineWidth=.2+rand();
      ct.beginPath();ct.moveTo(x,y);ct.lineTo(x+rand()*12-5,y+rand()*6);ct.stroke();
    }
    return {language:pref.language,edge,land,water,greenery,coast,trees,rail,bridges,spans,buildings,roads,words,extent,texture,data:d};
  }
  if(cityMap.plate?.data!==d)cityMap.plate=prepare();
  const plate=cityMap.plate,[west,top,east,bottom]=plate.extent;
  // Hit-test the original world paths, independent of pan, zoom and DPR.
  const probe=jump&&document.createElement('canvas').getContext('2d');
  function onFoot(x,z){
    const covers=p=>probe.isPointInPath(p,x,z);
    return covers(plate.edge)&&(covers(plate.land)||covers(plate.bridges))&&!plate.buildings.some(covers);
  }
  const stock=paperPen.createPattern(plate.texture,'repeat');
  const runs=plate.words;
  const index=root.querySelector('.gazette'),query=index.querySelector('input'),options=index.querySelector('div')
  // Only geography printed on the sheet belongs in the directory. Hidden
  // buildings, notes, locks and the player's memories never feed it.
  const fold=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim()
  // Keep the full street name on paper but file personal names by surname.
  const alphabet='абвгдежзийклмнопрстуфхцчшщъыьэюя'
  const letters='a b v g d e zh z i y k l m n o p r s t u f kh ts ch sh shch - y - e yu ya'.split(' ')
  const roman=s=>s.replace(/[а-я]/g,c=>letters[alphabet.indexOf(c)]).replace(/-/g,'')
  const keyboard=s=>s.replace(/[a-z]/g,c=>'фисвуапршолдьтщзйкыегмцчня'['abcdefghijklmnopqrstuvwxyz'.indexOf(c)])
  function streets(){
    const table=new Map()
    for(const seg of runs){
      const name=d.labels[seg.idx]
      if(!table.has(name))table.set(name,{name,points:[],ways:new Set()})
      const group=table.get(name);group.ways.add(seg.idx);group.points.push(seg)
    }
    for(const [name,x,z,a,len] of places)if(!table.has(name))table.set(name,{name,points:[{x,z,a,len}]})
    ;['Медовый мост','Деревянный мост','Юбилейный мост','Эстакадный мост'].forEach((name,i)=>{
      const b=d.bridges[i]
      if(!b||table.has(name))return
      const x=(b[0]+b[4])/2,z=(b[1]+b[5])/2
      const a=Math.atan2(b[3]-b[1],b[2]-b[0]),len=hypot(b[3]-b[1],b[2]-b[0])
      table.set(name,{name,points:[{x,z,a,len}]})
    })
    const aliases={
      'о. Канта':['остров канта','кнайпхоф','kneiphof'],
      'о. Октябрьский':['октябрьский остров','остров октябрьский','ломзе','lomse'],
      'пл. Победы':['площадь победы'],
      'Нижнее озеро':['нижний пруд','замковый пруд','шлосстайх','schlossteich'],
      'Эстакадный мост':['эстакада','эстакадка'],
      'Ленинский проспект':['ленпроспект'],
      'Московский проспект':['моспроспект']
    }
    for(const entry of table.values()){
      const name=fold(entry.name)
      entry.sort=name.replace(/^(улица |набережная |ул\. |пл\. |о\. )/,'')
        .replace(/^(михаила|александра|сергея|виктора|маршала|генерала|генерал-полковника|профессора|подполковника) /,'')
      if(english)entry.sort=local(entry.name)
      entry.find=[name,fold(local(entry.name)),roman(name),roman(name).replace(/kh/g,'h').replace(/iy/g,'i'),...(aliases[entry.name]||[])]
    }
    return [...table.values()].sort((a,b)=>a.sort.localeCompare(b.sort,pref.language))
  }
  function toggleIndex(open){
    index.hidden=!open;btn('index').setAttribute('aria-expanded',String(open))
    if(!open){canvas.focus({preventScroll:true});return}
    query.value='';results();query.focus({preventScroll:true})
  }
  function focusOn(group){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
    for(const q of group.points){
      const w=Math.abs(cos(q.a))*q.len/2,h=Math.abs(sin(q.a))*q.len/2
      x0=min(x0,q.x-w);z0=min(z0,q.z-h);x1=max(x1,q.x+w);z1=max(z1,q.z+h)
    }
    cx=(x0+x1)/2;cz=(z0+z1)/2
    k=clamp(min((R-L)/(x1-x0+66),(B-T)/(z1-z0+66)),allZoom,3.54)
    street=group;inkView=tween=null;toggleIndex(false);hint();refresh()
  }
  let entries
  function results(){
    const needle=fold(query.value).replace(/\s+\d+[а-яa-z]?$/,'')
    options.replaceChildren()
    entries??=streets()
    let matched=entries.filter(item=>item.find.some(v=>v.includes(needle)))
    if(!matched.length&&/[a-z]/.test(needle))matched=entries.filter(item=>item.find[0].includes(keyboard(needle)))
    for(const item of matched){
      const b=document.createElement('button');b.type='button';b.textContent=local(item.name)
      b.onclick=()=>focusOn(item);options.append(b)
    }
    // Keep the matches for Мореходная and Мореходный above the aside.
    if(!options.childElementCount||needle==='море'){
      const note=document.createElement('small')
      note.textContent=local(needle==='калик'?'Кто-то зачеркнул и сверху написал «Кёниг».':
        needle==='морюшко'?'Море. У нас оно просто море.':
        needle==='море'||needle==='зелик'?'С Северного электричкой. Если сейчас выйти, к лету соберёмся.':
        needle==='янтарная комната'?'Здесь уже искали.':
        'На этом листе такого названия нет.')
      options.append(note)
    }
    options.scrollTop=0
  }
  btn('index').onclick=()=>toggleIndex(index.hidden)
  index.querySelector('header button').onclick=()=>toggleIndex(false)
  query.oninput=results
  index.onkeydown=e=>{
    e.stopPropagation()
    if(e.code==='Escape'){e.preventDefault();toggleIndex(false)}
    if(e.code==='Enter'&&e.target===query){e.preventDefault();options.querySelector('button')?.click()}
    if(e.code==='ArrowDown'||e.code==='ArrowUp'){
      const list=[query,...options.querySelectorAll('button')]
      const n=list.indexOf(e.target)
      if(n>=0){e.preventDefault();list[clamp(n+(e.code==='ArrowDown'?1:-1),0,list.length-1)].focus()}
    }
  }
  function traceStreet(){
    if(!street)return
    c.save();c.lineCap='round';c.lineJoin='round'
    c.strokeStyle='#8c291fa3';c.lineWidth=clamp(k*2.7,2.4,6.8);c.beginPath()
    if(street.ways){
      for(const [,idx,,q] of d.roads)if(street.ways.has(idx)){
        c.moveTo(X(q[0]),Y(q[1]))
        for(let i=2;i<q.length;i+=2)c.lineTo(X(q[i]),Y(q[i+1]))
      }
    }else{
      const p=street.points[0]
      c.ellipse(X(p.x),Y(p.z),p.len*k*.56,18+min(p.len*.109,20)*k,p.a,0,TAU)
    }
    c.stroke();c.restore()
  }
  let W,H,px,frame,L,T,R,B,midX,midY,k,cx,cz,startZoom,allZoom,travelZoom;
  const X=x=>midX+(x-cx)*k,Y=z=>midY+(z-cz)*k;
  const screenToWorld=(x,y)=>[cx+(x-midX)/k,cz+(y-midY)/k];

  // Print the city once. Its origin is fixed in world coordinates, so the
  // compositor can pan and scale it without rasterising the 1,700 roads again.
  const margin=122,left=west-margin,above=top-margin;
  function engrave(){
    const pad=document.createElement('canvas');
    const mobile=matchMedia('(pointer:coarse)').matches;
    const s=mobile?1.95:2.55,k=2;
    pad.width=Math.ceil((east+margin-left)*s);pad.height=Math.ceil((bottom+margin-above)*s);
    const g=pad.getContext('2d',{alpha:false});
    g.setTransform(s,0,0,s,-left*s,-above*s);
    g.lineJoin='round';g.lineCap='round';
    const fill=(p,col)=>{g.fillStyle=col;g.fill(p)};
    const stroke=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(p)};
    const area=[-3000,-3000,6000,6000];
    const hatch=(color,step,flip=false)=>{
      const p=new Path2D(),l=left,t=above,w=pad.width/s,h=pad.height/s;
      if(flip)for(let z=Math.floor(t/step)*step;z<t+h;z+=step){p.moveTo(l,z);p.lineTo(l+w,z)}
      else for(let x=Math.floor((l+t)/step)*step;x<l+t+w+h;x+=step){p.moveTo(x-t,t);p.lineTo(x-t-h,t+h)}
      stroke(p,color,max(.25,.55/k));
    };
    g.fillStyle='#dfd3b6';g.fillRect(...area);
    // Keep the uncharted part of the sheet as a very pale ghost print.
    fill(plate.water,'#819d99');
    g.save();g.clip(plate.edge);
    g.fillStyle='#8caaa8';g.fillRect(...area);
    hatch('#294c584e',max(1.7,3/k),true);
    fill(plate.land,'#dfd2b2');
    g.restore();
    stroke(plate.coast,'#496773',.91);
    stroke(plate.coast,'#d0e0cb',.26);
    fill(plate.greenery,'#b3b58a');
    g.save();g.clip(plate.greenery);hatch('#606c4940',2.93);g.restore();
    fill(plate.trees,'#717a5544');stroke(plate.trees,'#53624088',.34);
    const bands=(a,b,color,width)=>{
      for(let j=b;j>=a;j--)for(const [size,p] of plate.roads[j])stroke(p,color,max(.46,size+width));
    };
    bands(5,7,'#f3ead0',.18);
    bands(4,4,'#c4b38d',.87);bands(4,4,'#eee4c9',-.28);
    bands(0,3,'#918069',1.22);bands(0,3,'#f5ecd4',.03);
    bands(0,0,'#e1ba7e',-1.42);
    // The railway used by the tram remains visible on the bridge.
    fill(plate.bridges,'#eedbb0');
    stroke(plate.spans,'#514c40',1.08);stroke(plate.spans,'#d4c098',.29);
    stroke(plate.rail,'#775f4d94',.77);
    g.setLineDash([.46,2.65]);stroke(plate.rail,'#59493ca8',1.93);g.setLineDash([]);
    // Both pairs of staircases are part of the street plan, like the bridges.
    if(typeof viaduct!=='undefined'&&viaduct.stairs){
      const paths=new Path2D(),steps=new Path2D();
      for(const flight of viaduct.stairs){
        paths.moveTo(...flight[0]);
        for(let i=1;i<flight.length;i++){
          const [a,b]=flight[i-1],[x,z]=flight[i],len=hypot(x-a,z-b);
          paths.lineTo(x,z);
          const dx=(x-a)/len,dz=(z-b)/len;
          for(let j=.64;j<len-.3;j+=1.29){
            const u=a+dx*j,v=b+dz*j;
            steps.moveTo(u-1.6*dz,v+1.6*dx);steps.lineTo(u+1.6*dz,v-1.6*dx);
          }
        }
      }
      stroke(paths,'#4e4031',4.52);stroke(paths,'#faedce',3.3);stroke(steps,'#61513f',.49);
    }
    for(let i=0;i<plate.buildings.length;i++){
      const p=plate.buildings[i];
      g.save();g.translate(.84,1.06);fill(p,'#57453065');g.restore();
      fill(p,['#a89a80','#928875','#817462'][i]);stroke(p,'#55483b',.62);
      g.save();g.clip(p);hatch('#f2e7cda0',max(1.62,3/k));g.restore();
      stroke(p,'#4e4033aa',.37);
    }
    g.save();
    const outside=new Path2D(plate.edge);outside.rect(...area);
    g.clip(outside,'evenodd');
    g.fillStyle='#e2d6baa1';g.fillRect(...area);
    hatch('#785e3f2a',max(4.37,6/k));g.restore();
    stroke(plate.edge,'#71594399',max(.75,.86/k));
    const grid=new Path2D();
    for(let i=-16;i<=9;i++){
      const v=i*100;
      grid.moveTo(v,-2200);grid.lineTo(v,1500);grid.moveTo(-2100,v);grid.lineTo(1600,v);
    }
    stroke(grid,'#46362237',.79/k);
    // Fade the ghost print into blank paper instead of exposing a tile seam.
    for(const [x,y,dx,dy] of [[left,above,margin,0],[east+margin,above,-margin,0],[left,above,0,margin],[left,bottom+margin,0,-margin]]){
      const wash=g.createLinearGradient(x,y,x+dx,y+dy);
      wash.addColorStop(0,'#dfd3b6');wash.addColorStop(.09,'#dfd3b6');wash.addColorStop(1,'#dfd3b600');
      g.fillStyle=wash;g.fillRect(x,y,dx||pad.width/s,dy||pad.height/s);
    }
    // Wear belongs to the print. Bake the creases and stains at map scale.
    g.setTransform(1,0,0,1,0,0);
    wear(g,pad.width,pad.height);
    return {pad,s};
  }
  if(!plate.base){
    await frameReady();
    if(!active())return;
    plate.base=engrave();
    await frameReady();
    if(!active())return;
  }
  const {pad,s:printScale}=plate.base;
  pad.className=ink.className='moving';
  const stroke=document.createElement('canvas')
  sheet.prepend(pad,ink,stroke);sheet.append(ruler);
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function box(x,y,w,h,col,l=1){c.strokeStyle=col;c.lineWidth=l;c.strokeRect(x,y,w,h)}
  function oval(x,y,rx,ry,col,l=0){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
    if(l){c.lineWidth=l;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function line(a,b,x,y,col,w=1){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
  }
  function write(txt,x,y,font,color=graphite,maxWidth=9999,halo=''){
    c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
    if(halo){c.lineJoin='round';c.lineWidth=3.35;c.strokeStyle=halo;c.strokeText(txt,x,y,maxWidth)}
    c.fillText(txt,x,y,maxWidth);
  }

  // Single-line Cyrillic and Latin alphabets, drawn with the same nib as the
  // little sketches. Coordinates are in mill square units, baseline at y=9.
  const pen={
    'а':'M7 3C4 -1 -1 5 1 9Q4 11 7 3L6 8Q6 10 9 8',
    'б':'M6 4Q2 2 1 7Q1 12 6 8Q9 4 5 3Q1 3 2 0L8 -3',
    'в':'M1 8Q2 -3 5 -3Q9 -3 2 5Q8 1 7 6Q5 11 1 9L9 8',
    'г':'M0 5Q5 0 7 3C9 5 -4 9 4 9L9 7',
    'д':'M7 3C1 -1 -1 12 4 8L7 3Q8 17 2 13Q0 11 8 8',
    'е':'M0 6C5 6 9 3 5 2Q0 2 1 7Q2 11 9 7',
    'ж':'M0 2Q5 5 4 6L0 9M6 2L5 9M11 1Q7 6 5 6L11 9',
    'з':'M0 4Q4 1 6 3Q8 4 3 6C12 5 2 18 0 13Q-1 11 8 8',
    'и':'M0 4L2 2Q-1 15 7 2L6 8Q7 10 9 8',
    'й':'M0 4L2 2Q-1 15 7 2L6 8Q7 10 9 8M3 -2Q4 1 7 -2',
    'к':'M2 2L1 9M8 1Q7 4 1 6C7 3 4 10 9 8',
    'л':'M-1 9Q2 9 5 2Q6 12 9 8',
    'м':'M0 9L3 2L5 9L9 2Q8 11 12 8',
    'н':'M2 2L1 9M1 6L7 5M8 2L7 8Q7 10 9 8',
    'о':'M7 3C5 0 0 3 1 7C1 11 8 9 7 4Q6 2 4 3',
    'п':'M1 2L1 9Q3 2 6 2Q8 2 7 7Q6 10 9 8',
    'р':'M1 2L0 14M1 6Q5 -1 7 3C9 8 4 11 1 8L9 8',
    'с':'M7 4C8 -1 -2 4 1 8Q3 11 8 7',
    'т':'M1 2L1 9Q4 -4 5 9Q10 -4 9 8Q9 10 12 8',
    'у':'M1 2Q1 15 7 2C8 14 2 17 1 13Q0 11 9 8',
    'ф':'M5 8C1 11 -2 3 5 2C11 1 12 9 5 8M6 -3L5 14',
    'х':'M0 2Q3 1 4 6Q5 10 9 8M8 2L0 10',
    'ц':'M1 2Q-1 16 7 2L6 8L9 8L8 13',
    'ч':'M1 2Q0 9 7 5M8 2L7 9',
    'ш':'M1 2Q0 16 6 2Q3 16 11 2L10 8L12 8',
    'щ':'M1 2Q0 16 6 2Q3 16 11 2L10 8L12 8L12 13',
    'ъ':'M-1 4L1 2L3 2L2 9Q9 11 8 6Q7 4 2 6',
    'ы':'M2 2L1 9Q6 10 6 7Q6 4 1 6M10 2L9 8L12 8',
    'ь':'M2 2L1 9Q8 10 7 6Q6 4 1 6',
    'э':'M1 3Q9 -2 7 6Q5 11 0 8M3 6L7 6',
    'ю':'M1 2L1 9M1 5L5 5C7 -2 13 3 10 7C8 11 4 10 5 5',
    'я':'M7 9L7 2C0 1 -1 8 7 6Q4 6 0 10',
    '?':'M1 1Q2 -4 7 -2Q11 1 6 3Q3 4 4 6M4 9L4 10',
    '.':'M2 8L2 9'
  };
  Object.assign(pen,{
    a:pen.а,c:pen.с,e:pen.е,g:pen.д,h:'M2 -3L1 9Q3 2 6 2Q8 2 7 7Q6 10 9 8',
    b:'M3 -3L1 9C3 1 9 0 7 6Q6 10 1 9',d:'M8 -3L6 8Q6 10 9 8M7 3C4 -1 -1 5 1 9Q4 11 7 3',
    f:'M8 -2Q3 -6 3 3L1 14M0 3L7 3',i:'M4 -2L4 -1M3 2L2 8Q2 11 8 7',
    j:'M5 -2L5 -1M5 2L4 10Q3 16 -1 12',k:'M2 -3L1 9M8 1Q7 4 1 6C7 3 4 10 9 8',
    l:'M2 7Q8 -4 4 -3Q2 -3 1 7Q1 11 8 7',m:pen.т,n:pen.п,o:pen.о,p:pen.р,
    q:'M7 3C4 -1 -1 5 1 9Q4 11 7 3L6 14',r:'M1 2L1 9Q3 0 7 3',
    s:'M7 3C2 0 -1 5 4 6C11 9 4 11 0 8',t:'M4 -2L3 7Q3 11 8 7M0 3L7 3',
    u:pen.и,v:'M1 2L3 9Q8 4 7 2',w:'M1 2Q0 16 6 2Q3 16 11 2',x:pen.х,y:pen.у,z:'M1 3L7 2L1 9L8 9'
  })
  const lettering=new Map(Object.entries(pen).map(([key,p])=>[key,new Path2D(p)]));
  const advance=ch=>ch===' '?5:ch==='.'?4:'юмжтшщыфmw'.includes(ch)?11.2:8.45;
  function hand(word,x,y,unit,angle,color,seed,progress=1){
    const rand=random(seed);
    c.save();c.translate(x,y);c.rotate(angle);
    c.transform(unit,0,-.214*unit,unit,0,-5*unit);
    c.strokeStyle=color;
    let letters=word.length*progress
    for(const ch of word){
      if(letters<=0)break
      c.save();c.translate(0,rand()*.91-.47);c.rotate(rand()*.09-.05);
      c.lineWidth=1.1+rand()*.32;
      const glyph=lettering.get(ch)
      if(letters<1)c.setLineDash([letters*36,60])
      if(glyph)c.stroke(glyph)
      letters--
      c.restore();c.translate(advance(ch),0);
    }
    c.restore();
  }
  function nib(path,color,w=1.75,fill){
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p)}
    c.strokeStyle=color;c.lineWidth=w;c.stroke(p);
  }
  function circle(x,y,rx,ry,col,seed,strength=1.6){
    const rand=random(seed),start=rand()*6.2;
    c.save();c.translate(x,y);c.rotate(-.16+rand()*.18);
    c.beginPath();
    for(let i=0;i<60;i++){
      const a=i*.131+start;
      const u=(rx+1.23*sin(a*2.7)+rand()*.67)*cos(a);
      const v=(ry+1.07*cos(a*3.35)+rand()*.55)*sin(a);
      if(!i)c.moveTo(u,v);else c.lineTo(u,v);
    }
    c.strokeStyle=col;c.lineWidth=strength;c.stroke();
    c.restore();
  }
  function doodle(pt){
    const {x,y,s,kind,id,ink,saved,done,seed}=pt;
    const stroke=(path,w=1.82,fill)=>nib(path,ink,w,fill);
    c.save();c.translate(x,y);c.rotate(-.21+.32*(seed%101)/101);c.scale(s,s);
    if(saved)circle(0,0,20,19,blue,seed,2.1);
    oval(0,0,14.58,13.2,'#efe3c6ec');
    if(kind==='phone'){
      stroke('M-8 -8Q-12 1 6 10L10 6L5 1L2 4Q-4 0 -3 -3L0 -5L-5 -11Z',2);
      stroke('M-9 -6L-7 -4M3 6L5 8M-5 -9L-3 -6M7 4L8 6',1.45);
      if(saved)stroke('M4 -7Q7 -7 7 -4M4 -11Q11 -10 11 -4');
    }else if(kind==='bypass'){
      stroke('M-8 -10L-7 11M8 -11L9 10M-1 -9L1 10M-5 -5L-1 -10L3 -5M-3 6L1 10L5 5',1.81)
    }else if(kind==='blocked'){
      stroke('M-12 9L13 -10M-11 -9L12 10M-10 -9L7 9',2.45);
      stroke('M-8 8L9 -10M-9 12L9 -2',1.17);
    }else if(kind==='locked'){
      stroke('M-7 0L8 -2L8 9L-7 10ZM-5 -1Q-6 -11 0 -11Q6 -12 6 -1M0 3L0 6');
      stroke('M-11 0L-8 -4M9 10L12 6',1.12);
    }else if(kind==='relic'){
      stroke('M0 -12L12 6L-11 8L1 -11M-7 3Q0 -4 7 3Q0 9 -7 3M0 2L0 4');
      stroke('M10 0L13 -3M-8 -2L-11 -5M-4 10L-5 12',1.22);
    }else if(kind==='yard'){
      stroke('M-5 9L-11 9L-11 -8L10 -9L9 9L3 9M-2 2L1 -2L4 1M1 -1L0 11');
    }else if(kind==='paper'&&id==='car'){
      stroke('M-12 6L-12 -1L-9 -3L-6 -9L7 -9L10 -3L12 -2L12 6ZM-9 -3L10 -3M-10 7L-10 9L-6 9L-6 7M7 6L7 9L10 9L10 6',1.56);
      stroke('M-10 1L-6 1M-3 3L4 3M7 0L10 2M0 -9L3 -6L1 -3M-2 -5L3 -6',1.51);
    }else if(kind==='paper'){
      stroke('M-7 -8L3 -10L8 -6L7 9L-8 10ZM3 -9L2 -5L8 -6M-4 -1L5 -2M-5 2L3 2M-5 6L0 5',1.55);
    }else{
      circle(0,0,15,14,ink,seed);
      if(id==='church'){
        stroke('M-11 7L-10 -4L-7 -12L-4 -4L-4 7M-10 -4L-4 -4M-4 -2L6 -3L11 2L10 7L-12 8M-1 1L-1 5M3 1L3 4M7 1L7 4',1.53);
      }else if(id==='tower'){
        stroke('M-6 10L-4 -2L4 -2L7 10ZM-6 -3L-6 -6L-1 -11L5 -6L5 -3ZM-4 6L5 0M-2 -6L1 -6M8 -5L13 -8M-8 -5L-12 -7',1.54);
      }else if(id==='hall'){
        stroke('M-12 -4L0 -10L12 -4L-11 -3M-9 -1L-9 5M-4 -2L-4 6M2 -1L2 6M8 -2L7 6M-12 7L10 7M-11 10L13 9',1.71);
      }else if(id==='bunker'){
        stroke('M-12 6L-9 -2Q-1 -12 9 -3L12 5L-12 6M-3 5L-3 0L3 -1L4 5M-12 9L12 8M-8 1L-6 0M6 1L8 1',1.82);
      }else if(id==='hospital'){
        stroke('M-3 -9L3 -10L3 -3L10 -4L10 3L3 3L3 10L-3 10L-3 3L-9 3L-9 -2L-3 -2ZM-1 -7L0 7M-6 1L9 0',1.74);
      }else{
        stroke('M-9 8L-9 -2L0 -10L10 -2L9 8ZM-12 -1L-1 -10L12 -2M-3 8L-2 1L3 0L4 8M6 -5L7 -9L8 -7',1.72);
      }
    }
    if(done){
      nib('M5 9L11 13L20 1',ivory,5.25);
      nib('M4 9L11 13L21 0M10 13L16 4',green,2.29);
    }
    c.restore();
  }
  const civic=[['Дом Советов',-51,-221],['Музей Мирового океана',-376,10]]
  const facilities={
    48003301:'ТРЦ Эпицентр',58649308:'ТЦ Акрополь',58651399:'Кловер Сити-центр',77806551:'ТЦ Маяк',
    138936592:'ТРЦ Калининград Плаза',101820195:'ТРЦ Европа',105154968:'Универмаг Европа',208678341:'ТЦ Гермес',155144051:'ТЦ Мода Центр',146462879:'ТД Европа',
    54989255:'Военкомат',101820203:'ГИБДД',105730105:'Администрация',107141168:'УМВД',152625435:'Арбитражный суд',
    101820211:'Мэрия',89634950:'Школа искусств',91249574:'Школа № 41',442081057:'Гимназия № 22',
    95935537:'Поликлиника ГБ № 3',96057156:'Диспансер',266073062:'Поликлиника № 2',307449229:'Лаборатория',
    88216459:'КГТУ',88382625:'ГУАП'
  }
  for(const [osm,kind,,q] of d.blocks){
    const type=typeof facadesOSM==='undefined'?'':facadesOSM[osm]?.[2]
    const group={school:'Школа',hospital:'Больница',police:'УМВД',hall:'Мэрия',university:'Университет',mall:'ТЦ'}
    const title=facilities[osm]||group[kind]||group[type]
    if(!title)continue
    const xx=q.filter((_,i)=>!(i%2)),zz=q.filter((_,i)=>i%2)
    civic.push([title,(min(...xx)+max(...xx))/2,(min(...zz)+max(...zz))/2])
  }
  const places=[
    ['Новая Преголя',-69,-69,.152,155,1],
    ['Старая Преголя',-119,51,.058,166,1],
    ['о. Канта',-134,-10,.095,91,0],
    ['Рыбная деревня',61,54,1.017,110,0],
    ['пл. Победы',-466,-760,-.408,109,0],
    ['о. Октябрьский',139,3,-.148,127,0],
    ['Нижнее озеро',-23,-364,-1.23,109,1],
    ['Ленинградский район',-232,-561,-.274,206,0],
    ['Московский район',-143,180,.117,174,0],
  ];
  // Coordinates on the unfolded sheet, independent of the screen and camera.
  const units=2.48,pxOnPaper=x=>(x-left)*units,pyOnPaper=z=>(z-above)*units;
  const width=pxOnPaper(east+margin),height=pyOnPaper(bottom+margin);
  const taken=[];
  function reserve(x,y,w,h,a=0,force=false){
    const co=cos(a),si=sin(a),rx=.5*(Math.abs(w*co)+Math.abs(h*si)),ry=.5*(Math.abs(w*si)+Math.abs(h*co));
    const b={x,y,rx,ry,co,si,w:w*.5,h:h*.5};
    if(!force){
      if(x-rx<2||y-ry<2||x+rx>width-2||y+ry>height-2)return false;
      for(const q of taken){
        const u=x-q.x,v=y-q.y;
        if(Math.abs(u)>q.rx+rx||Math.abs(v)>q.ry+ry)continue;
        const da=Math.abs(co*q.co+si*q.si),db=Math.abs(si*q.co-co*q.si);
        if(Math.abs(u*co+v*si)<b.w+q.w*da+q.h*db&&Math.abs(v*co-u*si)<b.h+q.h*da+q.w*db&&
           Math.abs(u*q.co+v*q.si)<q.w+b.w*da+b.h*db&&Math.abs(v*q.co-u*q.si)<q.h+b.h*da+b.w*db)return false;
      }
    }
    taken.push(b);return true;
  }
  function labels(X,Y,k){
    for(const [title,x,z] of civic){
      const txt=local(title)
      const size=clamp(10.3+k*.87,11,16),font='bold '+size+'px Arial, sans-serif'
      c.font=font
      const w=c.measureText(txt).width,U=X(x),V=Y(z)
      for(const dy of [0,-17,17,-32,32]){
        if(!reserve(U,V+dy,w+8,size+4))continue
        write(txt,U,V+dy,font,'#552f28',w+1,'#eee0c8')
        break
      }
    }
    for(const [title,x,z,a,span,water] of places){
      const txt=local(title)
      const U=X(x),V=Y(z),size=clamp(span*k*.126,15,21);
      const font='italic '+size+'px Georgia, serif';
      c.font=font;
      const w=min(c.measureText(txt).width,k*span*.97);
      if(w<size*txt.length*.325||!reserve(U,V,w+12,size+8,a))continue;
      c.save();c.translate(U,V);c.rotate(a);
      write(txt,0,0,font,water?'#1f4653':'#4c4935',w,water?'#aabdb2c9':'#e7dabecc');
      c.restore();
    }
    const shown=[];
    for(const p of runs){
      const x=X(p.x),y=Y(p.z);
      const {type,name,idx,a}=p,main=type<2;
      if(shown.some(r=>r.idx===idx&&hypot(r.x-x,r.y-y)<max(238,min(511,k*215))))continue;
      const size=clamp(k*5.7+(main?4:2),12,main?17:14.5);
      const font=(main?'500 ':'400 ')+size+'px Oswald, Arial, sans-serif';
      const txt=main?name.toUpperCase():name;
      c.font=font;
      const w=c.measureText(txt).width;
      if(p.len*k<(main?.174:.255)*w||!reserve(x,y,w+15,size+6,a))continue;
      shown.push({idx,x,y});c.save();c.translate(x,y);c.rotate(a);
      write(txt,0,0,font,main?'#372b24':'#4b4135',w+2,main?'#eee0bae8':'#eae0cae0');c.restore();
    }
  }
  // Street names belong to the print. Draw them once on the same stock,
  // before laying transparent ink over them, even on a narrow phone.
  if(!plate.base.lettered){
    c=pad.getContext('2d');c.save();c.setTransform(printScale/units,0,0,printScale/units,0,0)
    labels(pxOnPaper,pyOnPaper,units)
    c.restore();c=paperPen;plate.base.lettered=true
  }
  const visible=[],arrows=[];
  function prepareInk(){
    taken.length=0;
    for(const p of marks){
      const u=pxOnPaper(p.x),v=pyOnPaper(p.z)
      const s=p.kind==='locked'||p.kind==='yard'||p.kind==='blocked'?.84:1.13
      // Only coincident marks need a leader. Never displace an old mark
      // to avoid the moving player, compass or edge of the current view.
      let x=u,y=v
      for(let j=0;j<32&&visible.some(q=>hypot(q.x-x,q.y-y)<14*(q.s+s));j++){
        const a=p.seed+j*pi*.81,r=32+15*Math.floor(j/9)
        x=u+r*cos(a);y=v+r*sin(a)
      }
      visible.push({...p,u,v,x,y,s})
      reserve(x,y,32*s,32*s,0,true)
    }
    for(const p of mapDestinations(city,memory)){
      const x=pxOnPaper(p.x),y=pyOnPaper(p.z)
      const marked=visible.some(q=>hypot(q.x-x,q.y-y)<16)
      const word=local(shortName[p.id]||p.word),span=[...word].reduce((n,ch)=>n+advance(ch),0)*1.53
      let best
      for(const a of [-.35,2.88,.41,3.54,-1.03,1.98,-2.16,1.18]){
        const dx=cos(a),dy=sin(a),len=marked?85:71
        const tx=x+len*dx+Math.sign(dx)*(span*.5+7),ty=y+len*dy
        best={...p,x,y,tx,ty,word,span,a,len,marked}
        if(reserve(tx,ty,span+13,32,-.1))break
      }
      arrows.push(best)
      reserve((best.tx+x)/2,(best.ty+y)/2,best.len,18,best.a,true)
    }
    visible.sort((a,b)=>b.rank-a.rank)
    const labelled=[];
    for(const p of visible){
      if(!p.word||arrows.some(q=>q.id===p.id&&hypot(q.x-p.u,q.y-p.v)<12))continue;
      {
        if(labelled.some(q=>q.word===p.word&&hypot(q.x-p.x,q.y-p.y)<(p.kind==='locked'?680:318)))continue;
      }
      const unit=1.55,w=[...p.word].reduce((a,ch)=>a+advance(ch),0)*unit;
      const a=-.21+.309*(p.seed%41)/41,v=23*p.s+w/2+8,h=18*p.s+23;
      const opts=[[v,0],[-v,1],[9,-h],[-5,h]];
      if(p.rank>3)opts.push([v,h*.82],[-v,-h*.79],[v,-h*.79],[-v,h*.82]);
      if(p.seed%2)opts.splice(0,2,opts[1],opts[0]);
      for(const [u,z] of opts){
        const x=p.x+u,y=p.y+z;
        if(!reserve(x,y,w+9,unit*18,a))continue;
        labelled.push(p);
        p.wordPos=[x-w/2*cos(a),y-w/2*sin(a),unit,a,w];break;
      }
    }
  }
  function inkLayer(X,Y,k){
    for(const [a,b] of links){
      const x=X(a.x),y=Y(a.z),dx=X(b.x)-x,dy=Y(b.z)-y,len=hypot(dx,dy);
      if(len<32)continue;
      c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
      const bend=min(53,len*.178)*(a.id==='church'?-1:1);
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(len*.28,bend*.72,len*.52,bend*1.35,len,0);
      c.setLineDash([6,4,3.8,5,7,3]);c.strokeStyle=green;c.lineWidth=1.86;c.stroke();
      c.setLineDash([]);
      for(const s of [-1,1]){
        c.save();if(s>0)c.translate(len,0);
        c.rotate(s<0?Math.atan2(.72*bend,len*.28):Math.atan2(1.35*bend,-len*.48));
        nib('M25 -4L17 0L26 4.5',green,1.52);c.restore();
      }
      c.restore();
    }
    for(const p of visible)if(hypot(p.u-p.x,p.v-p.y)>7){
      const r=random(p.seed),vx=p.x-p.u,vy=p.y-p.v;
      c.strokeStyle=p.ink;c.lineWidth=1.34;
      c.beginPath();c.moveTo(p.u,p.v);c.quadraticCurveTo(p.u+vx*.5+(r()-.5)*8,p.v+vy*.6+3,p.x,p.y);c.stroke();
      oval(p.u,p.v,2.4,2.3,p.ink);
    }
    for(const p of visible){
      if(p.wordPos){
        const [x,y,unit,a,w]=p.wordPos;
        if(p.kind==='enter'||p.saved){
          c.save();c.translate(x,y);c.rotate(a);
          const right=p.x>x;
          nib('M'+(right?-3:w+3)+' 10Q'+(w*.46)+' 7 '+(right?w+2:-2)+' 10',p.ink,1.22);
          if(p.saved)nib('M0 13Q'+(w*.4)+' 10 '+(w*.91)+' 12',p.ink,.95);
          c.restore();
        }
        hand(p.word,x,y,unit,a,p.ink,p.seed);
      }
    }
    for(let i=visible.length-1;i>=0;i--)doodle(visible[i]);
    for(const arrow of arrows)if(!queue.includes(arrow))drawArrow(arrow)
    c.save();c.translate(X(player.x),Y(player.z));
    circle(0,0,18,17,'#9b251deb',4,1.75);
    c.rotate(player.a||0);
    nib('M0 -21L-10 13L0 8L10 13Z','#f2e7cb',5.7);
    nib('M0 -21L-10 13L0 8L10 13Z','#591610',1.8,'#b82217');
    nib('M0 -13L-1 6L-7 9Z','#da3e29',1,'#da3e29');
    c.restore();
  }
  // The same pen paths are used for the live stroke and the finished mark.
  function drawArrow({x,y,tx,ty,a,len,word,span,marked,done},progress=1){
    const red=done?'#863124b5':'#b51d14'
    const t=marked?19:6
    function trace(path,start,end,length,color,w){
      if(progress<=start)return
      if(progress<end)c.setLineDash([length*(progress-start)/(end-start),200])
      nib(path,color,w)
      if(progress<end)c.setLineDash([])
    }
    c.save();c.translate(x,y)
    if(!marked){
      trace('M-6 -5L6 7',0,.085,17,red,2.8)
      trace('M-5 7L7 -7',.085,.17,19,red,2.8)
    }
    c.rotate(a);c.translate(t,0)
    for(const [color,w] of [['#f0d7aeaa',6.3],[red,3.3]]){
      trace('M'+(len-t)+' 0Q35 -4 1 0',marked?0:.19,.45,len-t,color,w)
      trace('M15 -9L0 0L16 8',.46,.60,36,color,w)
    }
    trace('M17 -7L2 1L11 5',.59,.66,28,red,1.46)
    trace('M3 1Q22 -1 44 0',.62,.70,42,red,1.46)
    c.restore()
    hand(word,tx-span/2,ty+.05*span,1.53,-.1,red,718,clamp((progress-.65)/.35,0,1))
    if(done)line(tx-span/2-4,ty+7,tx+span/2+5,ty-6,red,1.95)
  }
  // The wide, folded-out sheet has blank side margins. A sketch is added
  // there only after the player has seen the corresponding entrance.
  function marginalia(){
    for(const cathedral of [true,false]){
      const id=cathedral?'church':'tower';
      if(!marks.some(p=>p.kind==='enter'&&p.id===id))continue;
      const u=pxOnPaper(cathedral?west-margin*.53:east+margin*.53)
      const v=pyOnPaper(top+(bottom-top)*(cathedral?.61:.43))
      const s=units*.474,rand=random(cathedral?8713:4418)
      const ink=cathedral?'#57392f':'#293e56';
      c.save();c.translate(u,v);c.rotate(cathedral?-.095:.065);c.scale(s,s);c.translate(-111,-91);
      function sketch(p,t=1.28){
        nib(p,ink,t);
        c.save();c.translate(rand()*2.2-1.1,rand()*2.4-1.2);nib(p,ink+'85',t*.61);c.restore();
      }
      function hatch(x,y,a,b,w=.69){line(x+rand(),y+rand(),a+rand(),b+rand(),ink+'bb',w)}
      if(cathedral){
        // West front, clock spire, ridge turret and the south aisle.
        sketch('M18 146L16 94L27 68L38 94L39 149M14 95L38 94M32 79L48 61L62 80L64 144M35 95L58 98');
        sketch('M55 154L56 61L81 62L82 155L17 146M56 59L62 48L69 11L77 50L83 63L96 59L94 152L81 155');
        sketch('M70 10L63 55L56 61L81 62L70 10L90 54L95 59M64 6L74 7M69 0L69 15M55 86L80 88L94 84M54 90L82 92L93 88');
        oval(68,74,8,9,ink,1.3);oval(68,74,6,6,ink,.61);sketch('M65 70L69 74L72 72',1.25);
        sketch('M94 150L196 137L195 103L204 103L176 70L93 59M96 98L197 103L95 102M174 70L188 101L190 136');
        sketch('M127 76L128 58L131 48L133 58L134 75M126 59L135 59M126 64L136 64M129 47L130 40M126 43L133 43');
        for(let i=0;i<33;i++)hatch(95+i*2.39,62+i*.32,100+i*2.58,97+i*.13,.68);
        for(let i=0;i<8;i++){hatch(81,66+i*10,93,61+i*10);hatch(68+i*.3,18+i*4.4,79+i*1.53,54)}
        for(let j=0;j<7;j++){
          c.save();c.translate(98+j*13,103+j*.78);c.scale(1-j*.018,1-j*.053);
          sketch('M1 43L2 16L7 6L11 16L11 42L1 43M4 39L4 18L7 9L8 16L8 40M7 8L7 42M0 28L12 28',.76);c.restore();
        }
        for(const x of [19,26,32,59,66,73]){
          c.save();c.translate(x,98);
          sketch('M0 11L1 3L3 0L4 11ZM0 42L1 19L3 16L4 43ZM2 0L2 10M2 19L2 40',.94);c.restore();
        }
        sketch('M40 143L41 124L47 113L53 125L53 149M42 146L44 127L48 119L50 128L51 149M47 119L47 146');
        for(let i=0;i<23;i++)hatch(8+i*7,147+sin(i*.18)*5,32+i*7,151+sin(i*.19)*6);
      }else{
        // Tapered drum, iron gallery, glazed lantern and flag over the river.
        sketch('M80 143L86 62M140 144L133 60M79 142Q100 154 141 144L141 150Q100 160 79 149Z');
        sketch('M83 112Q108 120 138 113M83 109Q111 114 137 110M84 89Q106 95 136 89M84 85Q109 92 135 86');
        sketch('M78 52Q108 43 142 52L141 59Q107 68 78 59ZM75 47Q111 55 145 47M77 58L77 46M143 47L143 57');
        for(let j=0;j<14;j++){const x=78+j*4.99;hatch(x,46+4*sin(j*.237),x+.43,57+6*sin(j*.237),.89)}
        sketch('M89 47L90 31Q110 36 129 31L130 48M85 31Q109 0 135 31ZM89 27L131 27M110 19L110 0M101 6L122 6L118 3L119 9L121 6');
        for(let j=0;j<8;j++)hatch(91+j*5.2,32,92+j*5.2,49,.97);
        for(let j=0;j<13;j++)hatch(110,16,87+j*3.59,29,.91);
        for(const x of [91,107,124])for(let j=0;j<2;j++){
          const y=76+22*j+.014*(110-x)**2;
          c.save();c.translate(x,y);
          sketch('M-3 -7Q0 -11 4 -7L4 4L-3 4ZM0 -8L0 4M-4 -3L4 -3',.93);c.restore();
        }
        sketch('M98 150L99 117L118 117L118 152M102 151L103 131Q110 118 115 131L115 151M110 127L110 153');
        for(let j=0;j<19;j++)hatch(86-j*.29,60+4.4*j,98-j*.21,63+4.4*j);
        sketch('M15 145Q66 140 80 144M132 145L202 139M25 149L8 151M56 151L35 155M132 157L198 148M154 157L213 152M124 38L189 22M124 42L210 49',.74);
        for(let j=0;j<12;j++){const x=27+rand()*138;hatch(x,151+rand()*7,x+23,151+rand()*7)}
      }
      hand(local(shortName[id]),78,177,1.75,-.09,ink,365);
      sketch('M71 189Q100 182 158 183M98 186L139 188',.89);
      c.restore();
    }
  }
  function compass(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size);c.rotate(north);
    oval(0,0,21,21,graphite,.75);oval(0,0,18,18,graphite,1);
    for(let i=0;i<8;i++){
      c.save();c.rotate(i*pi/4);
      if(i%2)c.scale(.61,.61);
      nib('M0 -28L-4 0L0 2Z',graphite,.86,graphite);
      nib('M0 -28L4 0L0 2Z',graphite,.86,'#e7dbb9');c.restore();
    }
    oval(0,0,2.5,2.5,ivory);
    write(local('С'),0,-37,'bold 14px Georgia');
    c.restore();
  }
  function border(){
    rect(0,0,W,T,ivory);rect(0,B,W,H-B,ivory);
    rect(0,T,L,B-T,ivory);rect(R,T,W-R,B-T,ivory);
    const small=H<425,narrow=W<570,title=small?20:narrow?22:30;
    box(L,T,R-L,B-T,graphite,1.48);box(L-3,T-3,R-L+6,B-T+6,graphite,.74);
    const x=(L+R)/2;
    const label=local('К А Л И Н И Н Г Р А Д');
    c.font='600 '+title+'px Oswald';
    const mw=min(c.measureText(label).width+2,W*.67);
    write(label,x,T*.48,'600 '+title+'px Oswald',graphite,mw);
    if(!narrow){
      const gy=T/2,w=(R-L-mw)/2;
      line(L,gy,x-mw/2-20,gy,graphite,.85);line(x+mw/2+20,gy,R,gy,graphite,.85);
      for(const p of [x-mw/2-24,x+mw/2+24])oval(p,gy,2.55,2.55,graphite);
      if(w>219){
        const size=small?12:14;
        rect(L,T*.24,143,T*.56,ivory);rect(R-147,T*.24,147,T*.56,ivory);
        write(local('П Л А Н   Ц Е Н Т Р А'),L+63,gy,size+'px Georgia',graphite,126);
        write(local('Л И С Т    0 1'),R-53,gy,size+'px Georgia',graphite,102);
      }
    }
    if(!narrow&&!small){
      for(let i=0;i<6;i++)for(const r of [L*.44,R+(W-R)*.56])write(local('АБВГДЕ')[i],r,T+(B-T)*(i+.5)/6,'12px Georgia');
    }
    const cy=B+(H-B)*.53,font=small?'11px Arial':narrow?'11.5px Arial':'13px Arial';
    const credits=local('© участники OpenStreetMap · ODbL');
    c.font=font;const width=min(c.measureText(credits).width+1,W-2*L-(narrow?75:165));
    write(credits,L+width/2,cy,font,graphite,width);
    const scale=small||narrow?.79:.98,u=R-43*scale,v=T+53*scale;
    oval(u,v-4*scale,35*scale,43*scale,'#ebe1c7d7');compass(u,v,scale);
    // Keep scale updates to a tiny transparent strip below the sheet.
    const len=max(35,min(R-L-width-21,narrow?86:151));
    ruler.width=Math.ceil((len+6)*px);ruler.height=Math.ceil((H-B)*px);
    Object.assign(ruler.style,{left:(R-len-3)+'px',top:B+'px',width:(len+6)+'px',height:(H-B)+'px'});
    rulerPen.setTransform(px,0,0,px,px*(len+3-R),-B*px);
    return {len,sy:cy+(small?2:3)};
  }
  function legend(){
    const {len,sy}=scaleBar;
    c=rulerPen;c.clearRect(R-len-4,B,len+8,H-B+1);
    const metres=[1,2,5,10,20,25,50,100,200,250,500,1000,2000].filter(n=>n*k*worldScale<len-12).pop()||1;
    const span=metres*k*worldScale,sx=R-span-8;
    box(sx,sy,span,4,graphite,.9);
    for(let i=0;i<4;i+=2)rect(sx+span*i/4,sy,span/4,4,graphite);
    write(metres+local(' м'),sx+span*.5,sy-7,'11px Georgia');
    c=paperPen;
  }
  function wear(c,W,H){
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const rand=random(618);
    const step=clamp(W*.29,212,530),vx=step*.61,vy=step*.89;
    const crease=(pos,tall)=>{
      c.save();if(!tall)c.transform(0,1,1,0,0,0);
      const len=tall?H:W;
      const shade=c.createLinearGradient(pos-34,0,pos+36,0);
      for(const [f,col] of [[0,'#2b1d0f00'],[.435,'#4e311223'],[.476,'#603e2350'],[.497,'#fff5d5b9'],[.523,'#fff5d55e'],[1,'#ffffe600']])shade.addColorStop(f,col);
      rect(pos-34,0,70,len,shade);
      for(let i=0;i<88;i++)rect(pos+rand()*3-1.6,len*rand(),.32+rand()*.91,rand()*13,'#fffce24d');
      c.restore();
    };
    for(let n=vx;n<W;n+=step)crease(n,true);
    for(let n=vy;n<H;n+=step)crease(n,false);
    for(const [x,y,r] of [[.913*W,.13*H,62],[.16*W,.97*H,87],[.037*W,.33*H,54]]){
      const wash=c.createRadialGradient(x,y,0,x,y,r);
      for(const [f,col] of [[0,'#91491905'],[.82,'#a4672f16'],[.86,'#93562028'],[.94,'#79441d0c'],[1,'#ac792000']])wash.addColorStop(f,col);
      rect(x-r,y-r,r*2,r*2,wash);
    }
    const edge=(x,y,w,h,dx,dy)=>{
      const shade=c.createLinearGradient(x,y,x+dx,y+dy);
      shade.addColorStop(0,'#542c126d');shade.addColorStop(.21,'#70441633');shade.addColorStop(1,'#70441600');
      rect(x,y,w,h,shade);
    };
    edge(0,0,39,H,39,0);edge(W,0,-39,H,-39,0);edge(0,0,W,29,0,29);edge(0,H,W,-34,0,-34);
    c.save();c.translate(vx,vy);rect(-vx,-vy,W,H,stock);c.restore();
  }
  // The pencilled notes have their own overscan. While dragging, both layers
  // move by exactly the same world delta. No layout reads, text measurement,
  // hatch clipping or paper effects in the regular animation frame.
  let inkView,scaleBar,scaleShown,scheduled=0,idle=0,tween=null;
  let padX,padY,density,boxRect;
  const place=(layer,x,y,ratio)=>{layer.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+ratio+')'};
  function annotate(){
    c=inkPen;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,ink.width,ink.height);
    c.setTransform(density,0,0,density,padX*density,padY*density);
    c.lineJoin='round';c.lineCap='round';
    traceStreet()
    c.save();c.translate(X(left),Y(above));c.scale(k/units,k/units)
    marginalia();inkLayer(pxOnPaper,pyOnPaper,units)
    c.restore()
    inkView={cx,cz,k};c=paperPen;
  }
  // Fit both the tip and the handwritten caption, including on a phone.
  // Keep the live nib on a small transparent layer. The city and every
  // earlier mark remain cached for the entire stroke.
  const queue=[]
  let lastStroke=null,elapsed=0,finished=false
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  function frameAddress(){
    const {x,y,tx,ty,span,title,address,source}=queue[0]
    const lo=min(x-21,tx-span/2-10),hi=max(x+21,tx+span/2+10)
    const up=min(y,ty)-28,down=max(y,ty)+28
    cx=left+(lo+hi)/2/units;cz=above+(up+down)/2/units
    k=min(3.85,units*(R-L-28)/(hi-lo),units*(B-T-16)/(down-up))
    const scale=k/units
    finished=false
    stroke.width=Math.ceil((hi-lo)*scale*px);stroke.height=Math.ceil((down-up)*scale*px)
    Object.assign(stroke.style,{left:X(left+lo/units)+'px',top:Y(above+up/units)+'px',
      width:stroke.width/px+'px',height:stroke.height/px+'px'})
    stroke.getContext('2d').setTransform(scale*px,0,0,scale*px,-lo*scale*px,-up*scale*px)
    root.classList.add('tracing')
    describe(address+' · '+title,'«'+source+'»')
    inkView=null
  }
  function drawAddress(ms){
    // A slow first paint or a background tab must not swallow the pen stroke.
    if(lastStroke!==null)elapsed+=clamp(ms-lastStroke,0,100)
    lastStroke=ms
    if(queue.length>1&&elapsed>=2700){
      queue.shift()
      lastStroke=null;elapsed=0;frameAddress();refresh();return
    }
    // Hold the final address and its source without polling while the player reads.
    if(!finished||queue.length>1)refresh()
    if(finished)return
    const progress=reduced?1:clamp((elapsed-170)/1210,0,1)
    c=stroke.getContext('2d')
    c.save();c.resetTransform();c.clearRect(0,0,stroke.width,stroke.height);c.restore()
    c.lineJoin=c.lineCap='round'
    drawArrow(queue[0],progress)
    c=paperPen;finished=progress===1
  }
  function inspectMap(e){
    if(!queue.length||e.target.closest('.back'))return
    if(e.type==='keydown'&&!['KeyF','Slash','Home','Digit0','Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code)&&!e.code.startsWith('Arrow'))return
    queue.length=0;stroke.remove();root.classList.remove('tracing')
    inkView=null;refresh()
  }
  function paint(ms){
    scheduled=0;
    if(!canvas.isConnected||panel.hidden||!W||!H)return;
    if(root.hasAttribute('aria-busy')){
      root.querySelector('.unfold').remove();
      root.removeAttribute('aria-busy');
    }
    if(queue.length){
      drawAddress(ms)
      if(!active()||lastStroke===null)return
    }
    if(tween){
      const {scale,x,y,last}=tween;
      // Smooth a notched wheel only. Direct manipulation is always 1:1.
      const f=1-Math.exp(-clamp(ms-last,8,50)/35);
      const next=k+(scale-k)*f;
      if(Math.abs(next/scale-1)<.0008){tween=null;scaleAt(scale,x,y)}
      else{tween.last=ms;scaleAt(next,x,y);refresh()}
    }
    const ratio=inkView?k/inkView.k:0;
    const dx=inkView?X(inkView.cx)-(midX+padX)*ratio:0;
    const dy=inkView?Y(inkView.cz)-(midY+padY)*ratio:0;
    if(!inkView||ratio<.73||ratio>1.47||dx>L-12||dy>T-12||
       dx+(W+2*padX)*ratio<R+12||dy+(H+2*padY)*ratio<B+12){
      annotate();place(ink,-padX,-padY,1);
    }else place(ink,dx,dy,ratio);
    place(pad,X(left),Y(above),k/printScale);
    if(k!==scaleShown){
      scaleShown=k;legend();
      btn('in').disabled=k>=8;btn('out').disabled=k<=allZoom;
      clearTimeout(idle);
      if(!tween&&k!==inkView.k)idle=setTimeout(()=>{
        // Sharpen the pencil strokes at rest without ever moving the view.
        if(inkView&&inkView.k!==k){inkView=null;refresh()}
      },130);
    }
  }
  function refresh(){
    // Restrict only the centre, never the entire viewport. The old viewport
    // clamp recentered a wide screen on every event at low magnification.
    const extra=min(W,H)*.18/k;
    if(!queue.length){
      cx=clamp(cx,west-extra,east+extra);cz=clamp(cz,top-extra,bottom+extra)
    }
    if(!scheduled)scheduled=requestAnimationFrame(paint);
  }
  function resize(){
    if(!sheet.clientWidth||!sheet.clientHeight)return;
    W=sheet.clientWidth;H=sheet.clientHeight;
    px=min(devicePixelRatio||1,2.25,Math.sqrt(3.35e6/(W*H)));
    canvas.width=Math.ceil(px*W);canvas.height=Math.ceil(px*H);
    frame=W<570||H<425?10:24;
    L=frame;T=H<425?35:W<570?46:58;R=W-frame;B=H-(H<425?29:36);
    midX=(L+R)/2;midY=(T+B)/2;
    allZoom=max(.08,min((R-L-16)/(east-west+2*margin),(B-T-16)/(bottom-top+2*margin)));
    startZoom=max(1.11,min((R-L)/388,(B-T)/363,2.64));
    if(!k){
      const last=cityMap.last;
      if(last?.save===memory)travelZoom=last.travelZoom;
      if(last?.save===memory&&hypot(player.x-last.x,player.z-last.z)<4){
        k=last.k;cx=last.cx;cz=last.cz;
      }else{k=travelZoom||startZoom;cx=player.x;cz=player.z}
    }
    if(queue.length)frameAddress()
    k=clamp(k,allZoom,8);
    padX=clamp(Math.round(.22*W),104,242);padY=clamp(Math.round(.25*H),105,198);
    const w=W+padX*2,h=H+padY*2;
    density=min(px,2,Math.sqrt(4.3e6/(w*h)));
    ink.width=Math.ceil(w*density);ink.height=Math.ceil(h*density);
    ink.style.width=ink.width/density+'px';ink.style.height=ink.height/density+'px';
    c=paperPen;c.setTransform(px,0,0,px,0,0);
    scaleBar=border();
    boxRect=canvas.getBoundingClientRect();
    tween=inkView=scaleShown=null;refresh();
  }
  function scaleAt(scale,x,y){
    const shift=1/k-1/scale;
    cx+=(x-midX)*shift;cz+=(y-midY)*shift;k=scale;
  }
  function zoom(factor,x=midX,y=midY,direct=false){
    const scale=clamp((direct?k:(tween?.scale||k))*factor,allZoom,8);
    travelZoom=scale;
    if(direct){tween=null;scaleAt(scale,x,y)}
    else tween={scale,x,y,last:tween?.last??(performance.now()-16)};
    refresh();
  }
  function center(){
    tween=inkView=null;travelZoom=null;k=startZoom;cx=player.x;cz=player.z;street=null;hint();refresh();
  }
  function full(){
    tween=null;k=allZoom;cx=(west+east)/2;cz=(top+bottom)/2;refresh();
  }
  function pointer(e){
    return {x:(e.clientX-boxRect.left)*W/boxRect.width,y:(e.clientY-boxRect.top)*H/boxRect.height};
  }
  const contacts=new Map();
  let grab=null,dragged=false;
  function snapshot(){
    const [a,b]=contacts.values();
    return !a?null:b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,len:max(5,hypot(a.x-b.x,a.y-b.y))}:a;
  }
  function anchor(){
    const p=snapshot();if(!p){grab=null;return}
    const [u,v]=screenToWorld(p.x,p.y);
    grab={...p,u,v,k};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    tween=null;boxRect=canvas.getBoundingClientRect();
    contacts.set(e.pointerId,pointer(e));canvas.setPointerCapture(e.pointerId);
    anchor();dragged=contacts.size>1;
  });
  function move(e){
    if(!contacts.has(e.pointerId))return;
    contacts.set(e.pointerId,pointer(e));
    const next=snapshot();
    if(!dragged&&hypot(next.x-grab.x,next.y-grab.y)<3)return;
    dragged=true;
    if(grab.len&&next.len)travelZoom=k=clamp(grab.k*next.len/grab.len,allZoom,8);
    cx=grab.u-(next.x-midX)/k;cz=grab.v-(next.y-midY)/k;
    refresh();
  }
  function drop(e){
    if(!contacts.has(e.pointerId))return;
    if(e.type==='pointerup'){
      move(e);
      if(!dragged&&!index.hidden)toggleIndex(false);
      else if(!dragged){
        const q=pointer(e),[u,v]=screenToWorld(q.x,q.y),x=pxOnPaper(u),y=pyOnPaper(v)
        const hit=arrows.find(p=>{
          if(Math.abs(x-p.tx)<p.span/2+4&&Math.abs(y-p.ty)<16)return true
          const t=clamp((x-p.x)*cos(p.a)+(y-p.y)*sin(p.a),0,p.len)
          return hypot(x-p.x-t*cos(p.a),y-p.y-t*sin(p.a))<(t<20?20:11)
        })||visible.find(p=>hypot(x-p.x,y-p.y)<20)
        if(jump){
          if(!jump(u,v,onFoot))describe('Здесь не встать','Выберите улицу, мост или набережную.');
        }
        else if(hit)describe(hit.title,hit.info)
        else{if(street){street=inkView=null;refresh()}hint()}
      }
    }
    contacts.delete(e.pointerId);anchor();dragged=true;
  }
  canvas.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,drop);
  let lastWheel=-Infinity,panning=false;
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(contacts.size)return;
    const p=pointer(e),now=performance.now(),lines=e.deltaMode!==0;
    // macOS trackpads emit two-axis pixel deltas and Ctrl+wheel for pinch.
    // Keep a burst in its original mode through small inertial tail events.
    if(now-lastWheel>150)panning=!lines&&Math.abs(e.deltaY)<16;
    if(e.deltaX||e.shiftKey)panning=true;
    lastWheel=now;
    if(panning&&!e.ctrlKey){
      tween=null;
      const scale=(lines?18:1)/k;
      cx+=(e.deltaX||(e.shiftKey?e.deltaY:0))*scale;
      cz+=(e.shiftKey?0:e.deltaY)*scale;
      refresh();
    }else zoom(Math.exp(clamp(-e.deltaY*(lines?.044:e.ctrlKey?.009:.00185),-.68,.68)),p.x,p.y,e.ctrlKey);
  },{passive:false});
  // Safari sends GestureEvents instead of Ctrl+wheel for trackpad pinch.
  let nativeScale=1;
  canvas.addEventListener('gesturestart',e=>{e.preventDefault();nativeScale=e.scale||1});
  canvas.addEventListener('gesturechange',e=>{
    e.preventDefault();
    if(contacts.size||!(e.scale>0))return;
    const p=pointer(e);zoom(e.scale/nativeScale,p.x,p.y,true);nativeScale=e.scale;
  });
  canvas.addEventListener('dblclick',e=>{const p=pointer(e);zoom(1.78,p.x,p.y)});
  btn('in').onclick=()=>zoom(1.47);btn('out').onclick=()=>zoom(1/1.47);
  btn('self').onclick=center;btn('full').onclick=full;
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.code;
    if(key==='KeyF'||key==='Slash'){e.preventDefault();e.stopPropagation();toggleIndex(index.hidden);return}
    const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
    if(arrows[key]){
      const [x,y]=arrows[key];tween=null;cx+=x*48/k;cz+=y*48/k;refresh();
    }else if(key==='Equal'||key==='NumpadAdd')zoom(1.3);
    else if(key==='Minus'||key==='NumpadSubtract')zoom(1/1.3);
    else if(key==='Home')center();
    else if(key==='Digit0')full();
    else return;
    e.preventDefault();e.stopPropagation();
  });
  const panel=root.parentElement;
  const observer=new ResizeObserver(()=>{if(W!==sheet.clientWidth||H!==sheet.clientHeight)resize()});
  const stop=new MutationObserver(()=>{
    if(root.isConnected&&!panel.hidden)return;
    viewport?.removeEventListener('resize',fitViewport);
    viewport?.removeEventListener('scroll',fitViewport);
    observer.disconnect();stop.disconnect();
    // Keep an inspected area when flipping between the notebook and map.
    // Follow the player after walking. Full-sheet and street searches are
    // temporary views and must not overwrite a hand-picked reading scale.
    if(k&&!root.classList.contains('tracing'))cityMap.last={save:memory,x:player.x,z:player.z,k,cx,cz,travelZoom};
    clearTimeout(idle);cancelAnimationFrame(scheduled);
    if(pad.parentElement===sheet)pad.remove();
    stroke.width=stroke.height=ink.width=ink.height=canvas.width=canvas.height=ruler.width=ruler.height=1;
  });
  viewport?.addEventListener('resize',fitViewport);
  viewport?.addEventListener('scroll',fitViewport);
  if(viewport)fitViewport();
  observer.observe(sheet);
  stop.observe(panel,{attributes:true,attributeFilter:['hidden'],childList:true});
  prepareInk()
  for(const id of newIds){
    const arrow=arrows.find(p=>p.id===id&&!p.done)
    if(arrow)queue.push(arrow)
  }
  if(queue.length){
    // Manual navigation takes over from the guided view, even mid-stroke.
    for(const event of ['pointerdown','wheel','gesturestart','keydown','click'])
      root.addEventListener(event,inspectMap,true)
  }else if(newIds.length){resume();return}
  else hint()
  resize();root.focus({preventScroll:true});
}
