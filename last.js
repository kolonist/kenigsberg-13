"use strict";
const rendezvous=[-131,-135]
// Recovered teletype slips stay outside the clue count and never unlock
// a street, a pair, or another ending. Only visited outcomes are shown.
function afterword(kind){
 const [clock,header,message,stamp,fx]={
   lost:['06:13','Городскому узлу связи',
    'СИГНАЛ НА ВЫХОДЕ ОТСУТСТВУЕТ ТЧК КВАРТАЛ ОСТАВИТЬ НА ЛЕНТЕ ДО СЛЕДУЮЩЕЙ ЗИМЫ','Адресат выбыл','ring'],
   sky:['06:14','Диспетчеру маршрута № 5',
    'ДЕВОЧКА ВЫШЛА У МОСТА ТЧК НА СИДЕНЬЕ ОСТАЛАСЬ ПАРА ДЕТСКИХ ВАРЕЖЕК И ДВА БИЛЕТА ТЧК ОБА НА ЗАВТРА','Доставлено','ticket'],
   hell:['06:13','Вахта № 13 · Смена принята',
    'НА БЕРЕГУ ОБНАРУЖЕН ПУСТОЙ САВАН ТЧК ВСЕ АППАРАТЫ ОТВЕЧАЮТ ОДНИМ ГОЛОСОМ ТЧК СМЕНУ НЕ ВЫПУСКАТЬ','Бессрочно','behind']
 }[kind]
 sound.fx(fx,.31,.52)
 overlay('slip','<article class="postscript"><div class="blank"><header>КАЛИНИНГРАД · АТС<span>01 ЯНВ　'+clock+'</span></header>'+
   '<h2>Телеграмма</h2><strong>'+header+'</strong><p>'+message+'</p><i>'+stamp+'</i></div>'+
   '<div class="foot">'+back+'</div></article>')
}
const endingNames={lost:['Глухая линия','На снегу были только мои следы. Телефон погас. Из-под воды ещё минуту доносился гудок.'],sky:['Первый трамвай','На часах 06:14. По ту сторону улицы девочка в красном шарфе помахала мне и исчезла в утренней толпе.'],hell:['Долг Патолсу','В журнале за первое января появилась ещё одна фамилия. Теперь, когда звонит таксофон, на другом конце провода дышу я.']}
function extras(city){
 for(let [id,x,z] of relics)city.spots.push({x,z,id,kind:'relic'})
 // A path made by two children, now burned into the pavement.
 function swallow(m,x,z,a,scale){
  m.at(x,z,a,.044)
  let p=(x,z)=>[x*scale,.01,z*scale]
  let k=0x291e1c
  for(let s of [-1,1]){
   m.tri(p(0,-.55),p(.93*s,-.22),p(.08*s,.09),k)
   m.tri(p(.57*s,-.29),p(.93*s,-.22),p(1.38*s,.48),k)
   m.tri(p(.12*s,-.12),p(0,.35),p(.37*s,1.02),k)
  }
  m.tri(p(-.139,-.29),p(0,-.85),p(.139,-.29),0x78281f)
  m.tri(p(-.17,-.43),p(.17,-.43),p(0,.45),k)
  m.glow(0,.086,0,.409,0x972a1f)
 }
 const trail=new Mesh();trail.offsetX=-92;trail.offsetZ=-73
 for(let i=0;i<8;i++)swallow(trail,-81+5.25*i,-62.47+.56*sin(i*1.35),-PI/2-.16*cos(i*1.31),.82)
 swallow(trail,-40.3,-62,-PI/2,1.18);swallow(trail,-37.7,-62,PI/2,1.18)
 for(let i=0;i<32;i++){
   let point=j=>[-39+.54*sin(PI*j/16),.054,-62+.54*cos(PI*j/16)]
   trail.at().beam(point(i),point(i+1),.061,0x873629)
 }
 return trail
}
function drawRelics(m,P,time,found){
 for(let [id,x,z] of relics){
   if(hypot(P.x-x,P.z-z)>26||found.includes(id))continue
   let sky=id=='lens'||id=='orbit',c=sky?0x87c9e7:0xff9d68
   const ground=relief.grade(x,z)
   m.at(x,z,0,ground)
   m.box(0,.115,0,.54,.23,.37,0x513f38,8)
   m.box(0,.26,0,.552,.067,.384,0x997857,10)
   m.box(0,.305,0,.431,.048,.314,0x2a292c)
   if(sky)m.cone(0,.334,0,.115,.1,.036,0xe2e1d9,14)
   else m.box(0,.36,0,.24,.062,.1,0xc3ac91,6)
   if(typeof placeModel=='function')placeModel(m,id,x,.379+ground,z,.314,time,0)
   m.at(x,z,0,ground);m.glow(0,.42,0,.19+.23*(1+sin(time*2)),c)
   for(let i=0;i<4;i++){
    let a=i*1.57+time,y=(time*.27+i*.25)%1
    m.glow(.074*sin(a),.38+.81*y,.084*cos(a),.045,c)
   }
 }
}
function finaleShot(kind,t){
 const ease=(v)=>(v=clamp(v),v*v*(3-2*v))
 const pt=(x,y,z)=>[x+rendezvous[0],y,z+rendezvous[1]]
 if(kind=='lost'){
  let rise=ease((t-6.1)/9),a=.29+ease((t-.8)/12)*PI*2.85
  let r=3.68-1.11*ease(t/5)+26*rise
  return {cam:pt(sin(a)*r,1.61-.5*ease((t-1.5)/4)+47*rise,cos(a)*r),look:pt(0,1.22-.48*ease((t-2)/2.4),0),fog:64-30*rise,fov:1.9}
 }
 if(kind=='sky'){
  let up=ease((t-6.17)/1.37),down=ease((t-7.5)/1.88),day=ease((t-7.51)/.68)
  let cam=pt(1.21-.47*ease(t/6),1.3-.26*ease(t/5),3.2)
  let look=pt(0,7.63+19.2*up-25.3*down,-29+16*down)
  if(t>11.76&&t<16.25){
   // Cut along his eyeline. A coat crosses from the left and the last
   // traffic on the far carriageway masks the cut back to the embankment.
   const u=ease((t-11.76)/4.49)
   return {cam:pt(.88+.56*u,1.87-.32*u,-32.19-1.024*u),
    look:pt(1.38+.234*u,1.257-.13*u,-36.41),day,fog:128,fov:3.26}
  }
  if(t>10){
   let a=ease((t-10)/8)*2.22
   cam=pt(-4.3*sin(a)-.24,2.38+.62*sin(a),4.3*cos(a))
   look=pt(.5,1.12,-1.47)
  }
  return {cam,look,day,fog:72+day*56,fov:1.67}
 }
 let cam=pt(1.55,1.36,3.54),look=pt(0,1.77,-2.61)
 if(t>4.51){let k=ease((t-4.51)/2.46)
   cam=pt(4.82-1.33*k,1.07,-1.46+1.23*k);look=pt(0,1.54,-1.11+.45*k)
 }
 if(t>=7){
   let k=ease((t-7)/1.37),j=clamp(1-(t-7)*3)
   cam=pt(3.49+.12*sin(62*t)*j,1.07-.66*k,-.23+1.51*k);look=pt(0,1.54-.95*k,-.66+.77*k)
 }
 if(t>10.23){
   let k=ease((t-10.23)/5);cam=pt(-1.54-.68*k,.48+.41*k,3.22+.83*k);look=pt(0,1.07+.35*k,.1)
 }
 return {cam,look,fog:36,fov:1.62,fire:ease((t-1)/2)*(.89+.06*sin(t*4.8))}
}
function showSMS(book){
 returnPage=book?'book':'world'
 overlay('sms','<article class="handset"><div class="statusline"><span>×  Нет сети</span><span>06:13</span><span>▰  13 %</span></div><div class="notch"></div><div class="sender"><b>13</b>АТС-13</div><small>СМС  ·  Сегодня, 06:13</small><p>'+messageText+'</p><div class="foot">'+button('back',book?'В блокнот':'Погасить экран')+'</div></article>')
}

// The crack in the street opens into a vertical tear. Objects behind the
// opaque, charcoal core are clipped by depth as the figure crosses the rim.
function drawGate(m,t){
 if(t<=1.28)return
 const ease=n=>(n=clamp(n),n*n*(3-2*n)),k=ease((t-1.28)/1.61),r=rng(526)
 const h=2.62,w=.02+1.93*k,top=.06+2.94*ease((t-1.28)/.7)
 m.at(-39,-62)
 const p=(a,s,d=0)=>{
  let ripple=(.036*sin(a*7-t*1.6)+.02*sin(a*15+t*2)+.028*cos(27*a+t*3.1))*(.2+.8*s)
  return [w*(s+ripple)*sin(a),h+top*(s+ripple)*cos(a),-4.5+d]
 }
 const n=66,A=i=>2*PI*i/n
 for(let i=0;i<n;i++){
  const a=A(i),b=A(i+1)
  m.tri(p(a,.73),p(b,.73),[0,h,-4.5],0x100b12,-1)
  let rad=.73
  for(let [j,col] of [0x220e14,0x461318,0x7d1816,0xdc3216,0xff9635,0xffd26c,0xe64214,0x5d1b19].entries()){
   let next=rad+[.08,.06,.053,.04,.021,.022,.053,.049][j],depth=j*.005
   m.quad(p(a,rad,depth),p(b,rad,depth),p(b,next,depth+.005),p(a,next,depth+.005),tint(col,.68+.31*r()),-1)
   rad=next
  }
  let [x,y,z]=p(a,1,.08)
  if(i%2==0)m.glow(x,y,z,1.3,0x992104)
  let [u,v]=p(a,1.04+r()*.24,.08)
  m.tri(p(a,1,.05),p(b,1,.05),[u+sin(t*3+i)*.15,v+.43*r(),z],i%3?0xab2411:0xef5b1c,-1)
  if(i%4==0){
   let [u,v,d]=p(a,1.3+.14*sin(t*.9+i),.1+.2*r())
   let j=.02+r()*.15
   m.tri([u-j,v,d],[u+j,v+j,d],[u+.04,v-j,d+.02],0x322022)
  }
 }
 for(let i=0;i<15;i++){
  let a=r()*PI*2,q=[0,.05,-4.5]
  for(let j=1;j<=7;j++){
   a+=.52*(r()-.5)
   let b=[sin(a)*.78*j*k,.058,-4.5+cos(a)*.78*j*k]
   m.beam(q,b,.11-j*.012,0x321515);m.beam([q[0],.118,q[2]],[b[0],.118,b[2]],.012,0xff4315,-1)
   q=b
  }
 }
 for(let i=0;i<114;i++){
  let f=(r()+t*(.14+.21*r()))%1
  let x=(r()-.5)*5.3*k+.38*sin(t+i),y=.11+f*6.4,z=-4.5+r()*4.6
  m.tri([x-.018,y,z],[x+.019,y,z],[x+.03,y+.12*r(),z],i%2?0xffbc41:0xf5510d,-1)
 }
 if(t>=3)drawPatols(m,t)
}

