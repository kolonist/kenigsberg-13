'use strict'
function toolKey(a,label){return button('tool-'+a,label)}
// Only the serializable instrument settings travel with the walk.
const bench=(()=>{
 let active,unmount
 function clear(){unmount?.();unmount=null}
 function draw(index=0){
  const {tool,title,state}=active
  simple('workbench',title,'<div class="workface">'+tool.view(state)+'</div><p role="status" id="reading"></p><div class="foot">'+back+'</div>')
  $('reading').textContent=state.msg||''
  selectIndex(Math.min(index,Math.max(0,panel.querySelectorAll('.workface button').length-1)))
  if(panel.querySelector('.workface'))unmount=tool.mount?.(state,()=>{clear();draw(activeIndex)})
 }
 function open(id,title,done,cancel=resume){
  const tool=workshop[id],work=memory.work??={}
  active={id,title,tool,state:work[id]??=tool.start(),done,cancel}
  draw()
 }
 function command(a){
  if(!active)return
  const {id,tool,state,done,cancel}=active
  clear()
  if(a==='leave-work'){
   active=null;write(saveKey,memory);cancel();return
  }
  if(tool.move(state,a.slice(5))){
   active=null;delete memory.work[id];done()
  }else{
   write(saveKey,memory);draw(activeIndex)
  }
 }
 return {open,command}
})()

;(()=>{
 const face=(svg,keys)=>'<svg viewBox="0 0 360 200" class="optic" style="touch-action:none;width:100%;max-height:38vh;display:block;margin:auto" fill="#e1c79a" text-anchor="middle">'+svg+'</svg><nav class="dials">'+keys+'</nav>'
 const arrows=()=>toolKey('left','←')+toolKey('right','→')
 for(const [id,[name,line]] of Object.entries(mirrorNotes)){
  workshop[name]={
   start:()=>({x:0,turn:-1}),
   view(s){
    const type='<text x="180" y="106" font-size="16" font-family="monospace">'+line+'</text>'
    return face(`<rect y="38" width="360" height="124" rx="8" fill="#b9a784"/>
     <g transform="translate(360 0) scale(-1 1)" fill="#342a20">${type}</g>
     <path d="M180 31v18M180 151v18" stroke="#fdc472" stroke-width="3"/>
     <g id="glassFrame" transform="translate(${(s.x-3)*30} 0) rotate(${s.turn*15} 180 100)">
     <clipPath id="silver"><rect x="54" y="65" width="252" height="70" rx="21"/></clipPath>
     <rect x="54" y="65" width="252" height="70" rx="21" stroke="#8e6537" stroke-width="9" fill="#bbc7c8"/>
     <g clip-path="url(#silver)" fill="#263134"><g id="silverType" transform="translate(${(3-s.x)*60} 0) rotate(${s.turn*15} 180 100)">${type}</g></g>
     <path d="M180 60v10M180 130v10" stroke="#ffe0a6" stroke-width="3"/></g>`,arrows()+toolKey('rotate','Повернуть')+toolKey('read','Прочесть'))
   },
   mount(s){
    const svg=panel.querySelector('.optic')
    let grab
    svg.onpointerdown=e=>{grab=[e.clientX,s.x];svg.setPointerCapture(e.pointerId)}
    svg.onpointermove=e=>{
     if(!grab)return
     $('reading').textContent=s.msg=''
     const dx=(e.clientX-grab[0])/svg.getScreenCTM().a
     s.x=Math.max(0,Math.min(6,grab[1]+Math.round(dx/30)))
     $('glassFrame').setAttribute('transform',`translate(${(s.x-3)*30} 0) rotate(${s.turn*15} 180 100)`)
     $('silverType').setAttribute('transform',`translate(${(3-s.x)*60} 0) rotate(${s.turn*15} 180 100)`)
    }
    svg.onpointerup=svg.onpointercancel=()=>{grab=null;write(saveKey,memory)}
   },
   move(s,a){
    s.msg=''
    if(a==='left'||a==='right')s.x=Math.max(0,Math.min(6,s.x+(a==='left'?-1:1)))
    if(a==='rotate')s.turn=s.turn===1?-1:s.turn+1
    if(a==='read'){
     if(s.x===3&&!s.turn)return true
     s.msg='Строчка уходит за край оправы.'
    }
   }
  }
 }
 const points=[[159,59],[136,116],[188,145],[216,81]]
 workshop.sky={
  start:()=>({angle:0}),
  view(s){
   return face(`<circle cx="180" cy="100" r="85" fill="#604b31" stroke="#c7a773"/>
    ${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}
    <path d="M174 18h12l-6 10Z"/>
    <g transform="rotate(${(s.angle-3)*30} 180 100)"><circle cx="180" cy="100" r="70" fill="#486982" fill-opacity=".72" stroke="#baced5" stroke-width="4"/>
    <path d="M174 38h12l-6-10Z"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="${s.angle===3?'#ffe593':'#101d29'}" stroke="#87c7e4"/>`).join('')}</g>`,arrows()+toolKey('press','Прижать линзу'))
  },
  move(s,a){
   if(a==='right'||a==='left')s.angle=(s.angle+(a==='right'?1:11))%12
   if(a==='press'&&s.angle===3)return true
   sound.fx('signal',0,s.angle===3?.62:.18)
   s.msg=a==='press'?'Стекло качается в оправе.':''
  }
 }
 const slots=[[217,62],[218,138],[141,62],[141,138]]
 workshop.hell={
  start:()=>({path:[]}),
  view(s){
   return face(`<circle cx="180" cy="100" r="83" fill="#774c35" stroke="#c19d69" stroke-width="6"/>
    <path d="M73 87L141 62L217 62L141 138" stroke="#c88f69" stroke-width="7" fill="none"/>
    ${slots.map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="15" ry="9" stroke="#d7a673" fill="#261512"/><text x="${x}" y="${y+5}" font-size="14">${i+1}</text>`).join('')}
    <polyline points="39,98 73,87 ${s.path.map(i=>slots[i].join(',')).join(' ')}" fill="none" stroke="#ff473a" stroke-width="4"/>`,slots.map((_,i)=>toolKey('slot'+i,''+(i+1))).join('')+toolKey('undo','Вытянуть нить')+toolKey('press','Затянуть'))
  },
  move(s,a){
   if(a==='undo')s.path.pop()
   if(/^slot[0-3]$/.test(a)&&s.path.length<4)s.path.push(+a[4])
   if(a==='press'){
    if(s.path.join()==='2,0,3')return true
    s.path=[];s.msg='Нить соскользнула с печати.';sound.fx('signal',0,.23)
   }else s.msg=''
  }
 }
})()
workshop.bell={
 start:()=>({reply:2,count:0}),
 view:s=>'<p>Под водой　'+ '◉　'.repeat(s.reply)+'</p><p>Рында　'+('●　'.repeat(s.count)||'—')+'</p><nav>'+
   toolKey('strike','Ударить')+toolKey('listen','Прислушаться')+'</nav>',
 move(s,a){
  if(a==='strike'){
   sound.fx('brassStroke');s.count=Math.min(5,s.count+1);s.msg=''
  }
  if(a==='listen'){
   if(s.count===s.reply){
    if(s.reply===1)return true
    s.reply=1;s.msg='Вода качнулась. Теперь один удар.'
   }else s.msg='Под днищем повторяется тот же стук.'
   s.count=0;sound.fx('hullReply',0,s.reply)
  }
 }
}
