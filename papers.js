'use strict';
// A single print master for the atlas and for the inspection view. Paper units
// are 420 x 630. The atlas stretches the square upload back onto a 2:3 quad.
function paperArt(id,canvas) {
  // Static street posters keep their original print. Inspection copies follow settings.
  const copy=canvas.dataset?.paper||canvas.dataset?.copy
  const local=copy?i18n.text:s=>s
  const c=canvas.getContext('2d',{willReadFrequently:true}), w=canvas.width, h=canvas.height, tau=Math.PI*2;
  let seed=137;
  for(const s of id) seed=(Math.imul(seed,31)+s.charCodeAt(0))>>>0;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const K='#222329', C='#ebdfc4', R='#a03222', D='#173446', U='#2d6270', G='#b98e54', W='#eee8db', B='#3b555e';
  function silverMark(x,y,r){
    c.save();c.translate(x,y)
    c.beginPath();c.arc(0,0,r,Math.PI,tau);c.strokeStyle=K;c.lineWidth=2;c.stroke()
    for(let i=0;i<13;i++){const a=(i-6)*Math.PI/13;ln(K,2,Math.sin(a)*(r+3),-Math.cos(a)*(r+3),Math.sin(a)*(r-6),-Math.cos(a)*(r-6))}
    ln(K,2,-r,0,r,0);c.restore()
  }
  const face={h:'600 @px Oswald, Impact, sans-serif',m:'bold @px "Courier New",monospace',
    a:'bold @px Arial,sans-serif',g:'@px Georgia,serif',i:'italic @px Georgia,serif',l:'400 @px Oswald,Arial,sans-serif'};
  const rect=(x,y,a,b,k)=>{c.fillStyle=k;c.fillRect(x,y,a,b)};
  function box(x,y,a,b,k,g=1){c.lineWidth=g;c.strokeStyle=k;c.strokeRect(x,y,a,b)}
  function ln(k,g,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=g;c.strokeStyle=k;c.stroke()}
  function disc(x,y,r,k,line=0){c.beginPath();c.arc(x,y,r,0,tau);if(line){c.lineWidth=line;c.strokeStyle=k;c.stroke()}else{c.fillStyle=k;c.fill()}}
  function path(d,k,line=0){const p=new Path2D(d);if(line){c.lineWidth=line;c.strokeStyle=k;c.stroke(p)}else{c.fillStyle=k;c.fill(p)}}
  const text=(s,y,size,k=K,font='h',width=366,x=210,align='center')=>{
    c.font=face[font].replace('@',size);c.fillStyle=k;c.textAlign=align;c.textBaseline='middle';c.fillText(local(s),x,y,width);
  };
  const at=(x,y,a,fn,scale=1)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);fn();c.restore()};
  const grad=(y,Y,a,b)=>{const g=c.createLinearGradient(0,y,0,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
  const page=(k=W)=>rect(0,0,420,630,k);
  function frame(k,g=2,d=18) {box(d,d,420-2*d,630-2*d,k,g)}
  function stamp(title,x,y,a,width=148,size=24,k=R) {
    at(x,y,a,()=>{box(-width/2,-size*.84,width,size*1.68,k,3);box(-width/2+4,-size*.84+4,width-8,size*1.68-8,k);
      text(title,0,size,k,'h',width-18,0)});
  }
  function rules(y,n,step=21,k='#293a513d',x=34,width=352){for(let i=0;i<n;i++)rect(x,y+i*step,width,1,k)}
  function lineText(x,y,s,size=17,k=K,font='m',width=350){text(s,y,size,k,font,width,x,'left')}
  function words(x,y,d,n,gap=11,k='#302a229e'){
    for(let i=0;i<n;i++){
      const end=x+d*(i===n-1?.34+rand()*.5:1);
      for(let j=x;j<end;){const a=Math.min(end-j,4+rand()*27);rect(j,y+i*gap,a,gap*.31,k);j+=a+3}
    }
  }
  function grid(x,y,a,b,k,n=18){for(let j=y;j<=y+b;j+=n)rect(x,j,a,.8,k);for(let i=x;i<=x+a;i+=n)rect(i,y,.8,b,k)}
  function perforate(y,k=K) {
    c.setLineDash([6,5]);ln(k,1.3,0,y,420,y);c.setLineDash([]);
    for(const x of [0,420])disc(x,y,9,k);
  }
  function barcode(x,y,a,b,k=K){for(let j=x;j<x+a;){let s=1+Math.floor(rand()*5);rect(j,y,s,b,k);j+=s+1+Math.floor(rand()*4)}}
  function snow(n=260){for(let i=0;i<n;i++)disc(rand()*420,rand()*630,rand()*2.2+.22,'#fff8e4ae')}
  function rays(x,y,r,n,k){for(let i=0;i<n;i++)at(x,y,i*tau/n,()=>{ln(k,i%5?1:2,0,r*.67,0,r*(i%5?.91:1))})}
  function cross(x,y,s,k){
    at(x,y,0,()=>{for(let i=0;i<4;i++){path('M-10 0L-20 -50L20 -50L10 0Z',k);c.rotate(Math.PI/2)}},s);
  }
  function crown(x,y,s,k){
    at(x,y,0,()=>{path('M-39 -18L-21 -4L-15 -27L0 -7L15 -27L21 -4L39 -18L30 15H-30Z',k);rect(-32,18,64,5,k);
      for(let i=-1;i<=1;i++)disc(i*17,6,3,C)},s);
  }
  function handset(x,y,s,a,k) {
    at(x,y,a,()=>{path('M-93 17Q-113 -10 -79 -35Q-68 -43 0 -43Q71 -43 88 -28Q107 -12 96 14L60 23L45 -8Q35 -14 0 -14Q-41 -14 -49 -6L-56 21Z',k);
      ln(C,2,-86,-17,-67,-28,-36,-31,22,-31);ln(C,2,-96,3,-61,13);ln(C,2,94,4,58,14)},s)
  }
  function reel(x,y,r,k,l) {
    disc(x,y,r,k);disc(x,y,.94*r,l);disc(x,y,r*.89,k,1.8);
    disc(x,y,r*.19,k);disc(x,y,r*.058,l);
    for(let i=0;i<3;i++)at(x,y,i*tau/3,()=>{path('M-28 -73Q-41 -66 -33 -48L-15 -30Q0 -20 16 -30L36 -53Q44 -68 26 -74Q0 -81 -28 -73Z',k);disc(0,18,2,k)},r*.01)
  }
  function cathedral(x,y,s,k,lit) {
    at(x,y,0,()=>{
      path('M-150 0V-54L-111 -104H34V-127H43L49 -182L56 -129H66V-93L85 -118L90 -127V-150L115 -257L139 -150L144 -140V0Z',k);
      ln(k,3,115,-244,115,-273);ln(k,2,105,-265,125,-265);
      ln(lit,2,-144,-54,86,-54,115,-98,142,-55);ln(lit,1,87,-118,141,-118);
      disc(115,-136,14,lit);disc(115,-136,12,k);ln(lit,1.6,115,-146,115,-136,124,-133);
      for(let i=0;i<9;i++)at(-119+i*29,-13,0,()=>path('M-5 0V-20L0 -31L5 -20V0Z',lit));
      for(let i=-105;i<83;i+=29)rect(i,-57,3,57,lit)
    },s)
  }
  function lighthouse(x,y,s,k,lit) {
    at(x,y,0,()=>{
      path('M-41 0L-28 -177H28L40 0Z',k);
      for(let i=-159;i<0;i+=27)rect(-6,i,12,16,lit);
      rect(-43,-182,86,8,k);rect(-34,-216,68,31,k);rect(-25,-212,50,21,lit);
      for(let i=-27;i<=28;i+=13)rect(i,-214,3,28,k);
      path('M-40 -216Q0 -261 40 -216Z',k);ln(k,3,0,-227,0,-257);ln(k,2,-43,-182,-43,-194,43,-194,43,-182);
    },s)
  }
  function human(x,y,s,k){
    at(x,y,0,()=>{disc(0,-71,9,k);path('M-9 -63L-16 -57L-20 -22L-15 -22L-10 -43L-11 -7L-8 12H-2L0 -18L3 12H11L9 -46L15 -22H20L16 -57L8 -63Z',k)},s)
  }
  function clock(x,y,r,fg,bg){
    disc(x,y,r,fg);disc(x,y,r*.93,bg);disc(x,y,r*.89,fg,1);
    for(let i=0;i<60;i++)at(x,y,i*tau/60,()=>ln(fg,i%5?1:3,0,-r*.87,0,-r*(i%5?.82:.74)));
    ln(fg,5,x-r*.04,y+r*.53,x,y,x+r*.7,y-r*.15);disc(x,y,r*.05,fg)
  }
  function snowTree(x,y,s,k){
    at(x,y,0,()=>{for(let i=0;i<9;i++)path('M'+(-20-i*6)+' '+(i*25)+'L0 '+(i*25-52)+'L'+(20+i*6)+' '+i*25+'Z',k);
      rect(-8,200,16,21,k)},s)
  }
  function wheel(x,y,r,fg,bg) {
    disc(x,y,r,fg);disc(x,y,.92*r,bg);disc(x,y,r*.84,fg);
    for(let i=0;i<10;i++)at(x,y,.6+i*.51,()=>disc(0,-r*.665,r*.125,bg));disc(x,y,r*.46,bg);
  }
  c.save();
  c.setTransform(w/420,0,0,h/630,0,0);c.lineJoin='round';c.lineCap='round';
  page(C);
  switch(id) {
    case 'claimCheck': {
      page('#e0d4b8');frame(U,1,16);frame(U,2,21);
      for(let y=13;y<630;y+=19)for(const x of [6,414])disc(x,y,3,'#554c3c');
      text('Е В Р О П А     /     Б Ю Р О   Н А Х О Д О К',49,18,U,'a');
      rect(32,69,356,3,U);
      lineText(34,100,'КВИТАНЦИЯ',33,D,'h');text('№ 0613',101,27,R,'m',140,321);
      rules(130,4,30,U);
      lineText(36,146,'01.01   06:13      хранение',19,D);
      lineText(36,175,'Сумка, чёрная.  Ключ, соль.',19,D);
      lineText(36,204,'Снимки моста ........ 31 шт.',19,D);
      perforate(526,U);barcode(39,552,144,31,D);text('0 1 0 1  6 1 3',594,14,D,'m',151,110);
      stamp('ВЫДАНО',295,574,-.09,162,28,'#9b3930');
      at(212,369,-.046,()=>{
        rect(-173,-125,354,276,'#30281a6a');rect(-177,-129,354,276,W);
        bridgeExposure(c);
        text('Медовый мост',126,18,D,'i',183,-61);text('№ 32',125,24,R,'m',97,117);
        ln('#7c796f',4,-124,-139,-124,-118);
      });
      break;
    }
    case 'seatStrip': {
      page('#b6ac8b');frame(D,1,16);
      text('ЗАЛ  6     /     КОНТРОЛЬ',57,22,D,'m');
      at(210,315,-.061,()=>{
        rect(-119,-233,238,466,'#191718');
        for(let j=0;j<23;j++)for(let d of [-1,1])rect(105*d-6,-225+20*j,12,11,C);
        for(let j=0;j<3;j++){
          const y=(j-1)*153;
          rect(-88,y-72,176,144,'#4e4b40');
          for(let n=0;n<4;n++)for(let k=0;k<6;k++){
            const x=-84+k*29,v=y-66+n*36;
            rect(x,v,25,30,'#221e20');rect(x,v,25,4,'#888571');
          }
          if(j===2){
            path('M-51 225Q-47 192 -20 188Q-49 123 -3 115Q38 110 25 185L56 225Z','#201d1b');
            ln(R,11,-29,182,-4,190,27,178);
          }
          text(hallPhoto.frames[j],y+3,47,W,'i',113,0);
          ln(C,1.1,-74,y+37,73,y+31);
        }
      });
      text('От экрана. Только без снега.',588,23,K,'i');break
    }
    case 'plaza':
    case 'plaza+': {
      const ticket=id==='plaza+';
      page(C);frame(R,2,12);
      rect(22,22,376,98,R);reel(76,71,35,C,R);
      text('КАРО ФИЛЬМ',60,40,W,'h',252,247);
      text('КАЛИНИНГРАД ПЛАЗА',99,18,C,'m',250,247);
      if(ticket){
        text('01  ЯНВАРЯ     06:13',163,34,K,'m');
        for(const [j,label] of ['ЗАЛ','РЯД','МЕСТО'].entries()){
          const x=94+j*116;
          box(x-58,195,116,88,R);
          text(label,216,17,R,'m',100,x);text(['6','6','13'][j],254,37,K,'h',100,x);
        }
        rect(36,302,348,172,D);
        text('Э К Р А Н',313,13,C,'m');
        for(let row=0;row<9;row++){
          text(String(row+1),331+row*16,12,C,'m',15,49);
          for(let n=0;n<13;n++){
            const x=62+n*23+(n>=6?18:0),y=324+row*16;
            rect(x,y,19,13,'#8e3b36');
            if(!hallPhoto.bare[row].includes(n+1))rect(x,y,19,5,W);
            if(row===5&&n===12)rect(x+3,y-2,12,16,K);
          }
        }
        perforate(500,R);barcode(35,524,219,66);
        text('КОНТРОЛЬ',540,19,R,'h',110,322);text('06:13',575,27,K,'m',110,322);
        path('M420 493L351 500L420 505Z',K);
      }else{
        text('НОВОГОДНИЕ СЕАНСЫ',164,31,R);
        text('1 ЯНВАРЯ     /     3 ЭТАЖ',205,19,K,'m');
        for(const [i,s] of ['ПОРТ','СНЕГ','ОТЛИВ','—'].entries()){
          const y=260+i*59;
          ln(R,1,39,y-28,381,y-28);
          lineText(47,y,['00:20','01:45','03:10','06:13'][i],27,R);
          lineText(194,y,s,26,D,'h');
        }
        at(210,523,-.09,()=>{
          text('На этот сеанс билеты не продавать.',0,22,D,'i',351,0);
          text('Один уже лежит на кассе.',34,23,D,'i',330,0);
          ln(D,1.3,-118,51,121,49);
        });
      }
      break
    }
    case 'stands': {
      const blue='#124e85'
      page('#e0e6dd');frame(blue,4);frame(blue,1,25)
      text('НАЙДЕН ШАРФ',83,57,blue)
      text('ПОСЛЕ МАТЧА   •   СОЛНЕЧНЫЙ БУЛЬВАР',139,16,blue,'m')
      for(let j=0;j<20;j++)rect(29,171+7*j,362,3,'#6284a34a')
      at(210,240,-.14,()=>{
        rect(-167,-39,334,78,blue)
        for(const side of [-1,1]){
          for(let j=0;j<3;j++)rect(side*(125+15*j)-4,-39,8,78,W)
          for(let j=-34;j<39;j+=6)ln(j%4?blue:W,3,side*167,j,side*(175+rand()*11),j+rand()*8)
        }
        text('Б А Л Т И К А',-4,38,W,'h',222,0);text('К А Л И Н И Н Г Р А Д',24,11,W,'a',206,0)
      })
      text('Забрать на Острове',358,32,K,'g')
      rules(412,5,39,blue+'58')
      at(199,425,-.06,()=>text('Я у собора. Ты где?',0,28,blue,'i',311,0))
      at(238,500,.05,()=>text('У стадиона!',0,37,R,'i',310,0))
      ln(R,2,114,524,341,534,310,539);break
    }
    case 'whiskers':
      page('#193d41');frame('#e8b755',3);frame(C,1,26)
      text('ПРИЧАЛ   №  2     /     ДЕЖУРНОМУ',55,18,C,'m')
      text('СОМА НЕ КОРМИТЬ',116,43,'#ffd57b')
      disc(210,287,125,'#de9d48')
      for(let j=0;j<13;j++)rect(36,245+j*14,348,6,'#204645')
      path('M60 312Q38 233 166 221Q274 216 320 321L374 283L353 349L364 389L310 365Q252 299 199 333Q99 371 60 312Z','#111f28')
      path('M61 306Q121 281 177 310Q123 293 95 315Q139 338 197 327Q109 371 61 306Z','#ebce90')
      path('M171 308Q93 279 57 354Q35 400 74 405M97 301Q32 263 49 220M158 323Q137 404 202 394',C,4)
      disc(135,265,14,C);disc(132,265,9,K);disc(129,261,3,W)
      text('В РЫНДУ БИТЬ ОДИН РАЗ',464,29,W)
      text('За эхом не повторять',513,21,C,'g')
      at(283,559,-.13,()=>text('Поздно.',0,31,'#ffb656','i',167,0));break
    case 'shaving':
      page('#efe1bd');frame(R);frame(R,1,23)
      text('Р Ы Б Н А Я   Д Е Р Е В Н Я',60,18,R,'a')
      text('СТРОГАНИНА',129,55,D)
      text('из пеламиды',186,35,R,'i')
      at(210,306,-.15,()=>{
        path('M-174 0Q-71 -98 108 -13L168 -55L144 0L168 55L108 13Q-71 98 -174 0Z',U)
        path('M-170 1Q-80 29 107 8Q-45 89 -170 1Z','#8eb7b1')
        path('M-67 -42L-14 -75L6 -42M-61 7L-5 34L-36 5',D)
        for(let i=0;i<7;i++)ln(D,4,-35+i*17,-40+i*3,-15+i*17,-14+i)
        disc(-114,-10,9,W);disc(-114,-10,6,K)
        path('M-88 -28Q-63 1 -87 28M-164 1L-122 10',C,2)
      })
      ln(D,1,44,395,376,395);text('ЛУК     •     ГРЕНКИ     •     ЛИМОН',423,18,D,'m')
      perforate(455,R)
      lineText(38,490,'СТОЛ  03                   2 ГОСТЯ',17,D)
      at(214,554,-.095,()=>text('Лука вдвое больше!',0,33,R,'i',331,0));break
    case 'robot':
      page('#e8e4d8');text('ПРОПАЛА ГОЛОВА',68,49,K)
      rect(33,114,354,270,'#8eafa8');disc(210,231,103,'#e5bf74')
      rect(129,176,162,200,D);rect(185,166,50,207,'#385567')
      for(const s of [-1,1]){
        const x=210+64*s
        rect(x-51,158,102,218,'#5d8195');rect(x-43,152,86,6,D)
        for(let j=0;j<13;j++)for(let i=-2;i<=2;i++)
          rect(x+i*18-6,165+j*16,13,9,(i+j)%9?D:C)
        rect(x-59,206,118,69,D);rect(x-59,199,118,64,'#c6d6d1')
        for(let i=-2;i<=2;i++)rect(x+i*20-9,213,18,33,D)
      }
      rect(33,368,354,16,D);rect(168,322,84,20,K)
      stamp('РОЗЫСК',295,344,-.18,163,28,'#a72f1b')
      text('Отзывается на «Дом Советов»',425,25,K,'g')
      text('Особая примета — стоит у замка',471,18,D,'m')
      perforate(503)
      for(let j=0;j<8;j++){
        ln(K,1,j*52.5,505,j*52.5,630)
        at(26+j*52.5,565,-tau/4,()=>text('ВЕРНИТЕ',0,17,K,'m',101,0))
      }break
    case 'coastTrip':
      page('#efe0b8');rect(0,0,420,102,'#a43725')
      text('В ЭТОМ ГОДУ ТОЧНО',51,35,C)
      text('НА МОРЕ',163,65,D)
      rect(24,222,372,222,'#88b8b8');disc(297,287,47,'#ffe0a2')
      for(let j=0;j<8;j++)path('M24 '+(320+j*15)+'q93 -29 186 0t186 0v24H24Z',[U,C,U,D,U,C,D,U][j])
      for(let x of [88,152,192])at(x,257+rand()*34,rand()*.32,()=>path('M-25 -5Q-11 -10 0 2Q8 -10 25 -6Q9 -5 0 8Q-9 -4 -25 -5Z',D))
      text('СЕВЕРНЫЙ   →   ЗЕЛЕНОГРАДСК',477,23,D)
      perforate(512);text('1  ЯНВАРЯ',561,44,R)
      text('термос / бутерброды',603,18,K,'i');break
    case 'twice':
      page('#832c23');frame(G);frame(C,1,25)
      text('С НОВЫМ ГОДОМ!',78,43,C)
      disc(210,248,116,'#e1a953')
      cathedral(177,339,.71,'#622521',C);lighthouse(298,339,.57,D,C)
      rect(35,339,350,34,D);snow(196)
      for(const side of [-1,1]){
        const x=210+88*side
        disc(x,417,66,C);rays(x,417,64,60,D)
        ln(D,5,x,368,x,417,x+(side<0?-16:0),388)
        disc(x,417,5,R)
        text(side<0?'МОСКВА':'КАЛИНИНГРАД',512,18,C,'h',151,x)
        text(side<0?'23.00':'00.00',552,33,C,'m',151,x)
      }
      text('Время звонков по Калининграду',588,16,C,'i');break
    case 'recital': {
      page('#6d2221');frame(C);frame(G,1,25)
      text('ДЕТСКАЯ ШКОЛА ИСКУССТВ',63,19,C,'m');
      text('ИМ. П. И. ЧАЙКОВСКОГО',88,17,C,'m');
      disc(210,308,156,'#bd8d49');disc(210,308,150,'#d7ad60');
      path('M76 363L76 214Q94 170 128 206C246 281 243 145 336 213L336 363Z','#211915');
      for(let j=0;j<20;j++)rect(76+j*13,343,12,51,'#f1e7c8')
      for(let j=0;j<19;j++)if(![2,6].includes(j%7))rect(85+j*13,342,8,33,K)
      for(let j=0;j<8;j++)disc(145+rand()*133,259+rand()*53,1.8,G)
      text('В ЧЕТЫРЕ РУКИ',494,44,C,'g');text('1 ЯНВАРЯ     /     18:00',549,19,C,'m')
      text('ЭПРОНОВСКАЯ, 31',584,21,C,'h');break;
    }
    case 'hands': {
      page('#1c3741');frame('#bf9d61',1.8);text('ВРЕМЯ',92,70,C,'g')
      text('П Л О Щ А Д И',154,26,C,'g')
      disc(210,353,155,'#decfab');disc(210,353,149,G,2);disc(210,353,126,'#322b26',1)
      for(let i=0;i<60;i++)at(210,353,tau*i/60,()=>rect(-1.5,-144,3,i%5?7:16,K))
      for(let i=0;i<12;i++){
        const a=tau*i/12
        text(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],353-108*Math.cos(a),20,K,'g',45,210+108*Math.sin(a))
      }
      path('M214 337L197 417L208 452L224 415Z',K);disc(210,353,8,G)
      ln(K,4,0,320,419,389);text('КАЛИНИНГРАД    ∙    1 ЯНВАРЯ',567,18,C,'m');break;
    }
    case 'register': {
      page('#c4b8a6');frame('#57483b',1.2);
      text('ГИМНАЗИЯ № 22',57,27,K,'g');text('1 «Б»    /    ПЕРВАЯ ЧЕТВЕРТЬ',91,15,K,'m');
      at(211,248,-.055,()=>{
        rect(-186,-128,372,258,W);rect(-176,-115,352,231,grad(-115,116,'#b3a995','#554d42'));
        for(let i=0;i<24;i++){
          const x=(i%8-3.5)*41+rand()*5,y=Math.floor(i/8)*61-74;
          at(x,y,(rand()-.5)*.167,()=>{
            path('M-18 54L-16 19Q0 3 16 19L19 54Z',K)
            for(let s of [-1,1])ln('#7d7366',2,s*8,18,s*8,54);
            for(let j=25;j<54;j+=11)ln('#7d7366',2,-16,j,16,j);
            disc(0,-4,14+rand()*3,'#493f37');disc(0,0,12,'#b8aa96')
            for(let s of [-1,1])disc(s*5,-1,2.4,K);
            ln(K,1,-2,7,3,7)
          })
        }
        for(let i=0;i<1100;i++)rect(rand()*345-172,rand()*222-113,1.3,1.7,'#f9e9d336');
      });
      rect(33,400,354,183,'#efe3c8');rules(427,6,25,'#4e7aae66');
      ln('#a2423866',1,335,401,335,583);
      at(204,469,.035,()=>{
        text('В четверг хор в школе',0,23,D,'i',310,0);
        text('искусств на Эпроновской, 31',47,23,D,'i',317,0);
      });
      break;
    }
    case 'lostMitten': {
      page('#e0d4b8');text('НАЙДЕНА ВАРЕЖКА',55,41,K);ln(K,2,31,91,389,91);
      at(199,226,.28,()=>{
        path('M-65 74Q-78 24 -71 -53Q-66 -111 -8 -104Q53 -101 50 -38L48 7Q76 -53 98 -24Q117 -1 55 56L50 83Z',R);
        for(let i=0;i<20;i++)ln('#4213132e',2,-60+i*5.3,-77,-57+i*5.35,76);
        rect(-64,74,115,31,'#862a22');for(let i=-62;i<51;i+=5)ln('#dbb29c88',2,i,76,i,103);
        for(let y of [-48,43])for(let x=-66;x<=41;x+=17)ln(C,3,x,y,x+8,y+7,x+16,y);
        path('M-40 20L-37 -2L-46 -11L-33 -7L0 -7L9 -21L26 -21L29 -16L15 -13L9 4L9 24H4L1 5L-28 4L-34 21Z',C);
        ln(C,3,12,-20,3,-32,7,-39);ln(C,3,6,-29,-4,-31,-6,-37);ln(C,3,16,-21,25,-35,24,-41);
      });
      text('Детская, с белым оленем',375,26,K,'g');text('Эпроновская  •  школа искусств',412,22,K,'a');
      text('Оставила у вахтёра',456,29,D,'i');
      for(let x=0;x<420;x+=9)rect(x,486,4,1,K);
      for(let i=0;i<9;i++){
        ln(K,1,i*47,493,i*47,630);at(24+i*47,557,-1.57,()=>text(i<8?'41–06–13':'две левых',0,21,i<8?K:D,i<8?'m':'i',112,0));
      }break;
    }
    case 'flats': {
      page('#b8ae98');frame('#5d5648');text('АРХИВ  ∙  13',60,38,K,'m');text('ОТДЕЛ ИНВЕНТАРИЗАЦИИ',99,15,K,'m');
      at(208,290,-.06,()=>{
        rect(-190,-129,380,273,W);rect(-176,-115,352,229,'#595652');
        for(let i=-114;i<115;i+=11)ln('#706960',2,-176,i,176,i);
        for(const x of [-111,0,111]){
          rect(x-43,-78,86,158,'#343535');rect(x-39,-74,78,149,grad(-78,72,'#504c44','#d0bfa1'));
          disc(x,-7+(x===0?37:0),11,K);path('M'+(x-18)+' 70q-1 '+(x===0?-65:-135)+' 36 0Z',K);
          if(x>0)rect(x-13,17,29,20,C);
          if(x<0)for(let y of [41,43,33])disc(x-19+rand()*12,y,7,K);
          rect(x-44,-39,86,5,'#363532');rect(x-2,-75,4,150,'#393837');rect(x-48,74,96,7,'#8e8374');
        }
        for(let j=0;j<600;j++)rect(rand()*350-175,rand()*220-110,1,1,'#eee4c98f');
      });
      text('Литера Б    /    кв. 6 — 8',474,25,K,'m');
      stamp('СНЕСЁН',216,547,-.11,198,33);break;
    }
    case 'firstRoute':
    case 'lastRoute': {
      const south=id==='lastRoute';
      page(W);rect(0,0,420,119,D);rect(23,23,76,76,C);text('А',58,53,D,'a',66,61);
      lineText(115,43,south?'РЫБНАЯ ДЕРЕВНЯ':'МОСКОВСКИЙ ПР-Т',29,W,'h',285);
      lineText(116,84,'1 ЯНВАРЯ    /    06:13',19,W,'m',286);
      text('ДЕЖУРНЫЙ РЕЙС     № 1301',156,25,D,'m');
      const stops=south?['Рыбная деревня','Солнечный бульвар','Юбилейный мост','Школа искусств']:['Московский пр-т','Ленинский пр-т','Университетская','Поликлиника'];
      ln(U,6,47,218,47,430);
      stops.forEach((s,i)=>{
        const y=219+i*70;
        disc(47,y,12,U);disc(47,y,7,W);ln('#7d8b8c',1,70,y+27,396,y+27);
        lineText(76,y,s,south?23:21,D,south?'i':'l',217);
        text((south?['06:13','06:10','06:07','06:05']:['06:13','06:13','06:13','06:13'])[i],y,22,south?R:K,'m',78,351);
      });
      if(south){
        stamp('НЕТ МЕСТ',226,524,-.14,205,27);
        text('ПОСЛЕДНИЙ АВТОБУС',592,17,D,'m');
      }else at(206,512,-.09,()=>{
        rect(-184,-26,368,58,'#b4956577');rect(-182,-29,366,56,'#dac49b');
        text('Сверить счётчик',0,32,D,'i',340,0);text('у врача',56,25,D,'i',100,111)
      });break;
    }
    case 'car': {
      page('#d6c6a9');frame(K);frame(K,1,25)
      rect(36,38,348,110,K);text('К А Ф Е Д Р А Л Ь Н Ы Й',70,20,C,'m');text('СОБОР',116,54,C)
      text('ВХОД НА ХОРЫ',193,33,K);disc(210,330,96,K);disc(210,330,91,C)
      for(let j=0;j<60;j++)at(210,330,j*Math.PI/30,()=>rect(-1.3,-87,2.6,j%5?6:15,K))
      ln(K,6,205,381,210,330,274,316);disc(210,330,6,R)
      text('01   ЯНВАРЯ     /     06.13',475,24,K,'m')
      for(let x=28;x<394;x+=11)ln(K,1,x,511,x+6,511)
      text('БИЛЕТ   №  000013',555,26,R,'m');stamp('КНАЙПХОФ',210,575,-.09,185,20)
      break;
    }
    case 'tram': {
      page('#dca978');frame('#803933',3);frame('#803933',1,25);text('ГОРОДСКОЙ ТРАМВАЙ',61,32,K);
      text('К А Л И Н И Н Г Р А Д',98,17,R,'m');
      rect(38,118,344,124,R);text('5',177,119,C,'h',106,102);
      lineText(163,148,'БИЛЕТ',35,C,'h');lineText(163,186,'СЕРИЯ  АТ',19,C);lineText(163,216,'№ 130113',24,C);
      const stops=['Южный вокзал','Остров Канта','Набережная','Кёнигсберг-13'];
      ln(K,4,74,279,74,426);
      stops.forEach((s,i)=>{const y=278+49*i;disc(74,y,10,K);disc(74,y,7,i===3?'#1a1513':C);
        lineText(108,y,s,24,i===3?R:K,'h',228)});
      disc(74,425,22,R,3);ln(R,2,49,454,318,430);
      perforate(478);text('КОНТРОЛЬ',513,19,K,'m');barcode(52,539,312,34);text('3 9 0 0 0   1 3   1 3 0 1',590,13,K,'m');
      break;
    }
    case 'lightbox': {
      page(grad(0,625,'#103444','#668990'));disc(268,259,149,'#edc68d');
      for(let n=0;n<6;n++){
        const x=n*78-16,y=340-rand()*64;rect(x,y,78,185,D);path('M'+x+' '+y+'l39 -59l39 59Z',D);
        for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(rand()>.36)rect(x+13+i*19,y+26*j+16,10,16,'#f1cb8e');
      }
      snowTree(218,189,1.38,'#102e2e');
      for(let i=0;i<68;i++){const j=rand()*245;disc(218+(rand()-.5)*(j*.55+24),195+j,rand()*4+1,i%3?'#f4d997':R)}
      path('M0 437Q149 398 295 462L420 432V630H0Z',C);snow(320);
      text('С НОВЫМ',57,63,W);text('ГОДОМ!',123,66,W);
      text('2026',522,107,R);text('Р Ы Б Н А Я   Д Е Р Е В Н Я',600,16,D,'m',244,260);
      path('M0 545L42 559L72 588L142 630H0Z','#7b8b7c');
      at(61,598,.48,()=>text('2025',0,42,C,'h',108,0));
      break;
    }
    case 'medic':
      page('#d8d5be');grid(0,0,420,630,'#477c8333');rect(0,32,420,106,'#a13829');
      rect(40,74,67,22,C);rect(63,52,22,66,C);lineText(138,84,'СКОРАЯ ПОМОЩЬ',38,W,'h',246);
      at(210,330,-.102,()=>{
        rect(-167,-103,334,207,K);rect(-158,-95,316,188,'#383532');rect(-144,-65,288,102,'#140f12');
        rect(-143,-100,55,7,R);text('01.01    06:13',-83,14,C,'m',189,66);
        text('БРИГАДА 13',-38,33,'#f68756','m',252,0);text('ОТБОЙ',1,31,'#f68756','m',234,0);
        for(let i=0;i<6;i++)rect(-139,52+5*i,102,2,K);
        for(const x of [62,109])disc(x,68,14,K);disc(111,66,8,R);
      });
      text('ВЫЗОВ   /   03',508,29,R,'m');text('ОСТАВАТЬСЯ НА МЕСТЕ',563,26,K,'h');
      break;
    case 'plate':
      page('#a6957a');rect(16,18,388,594,'#e1d7be');rect(29,31,362,495,grad(31,526,'#2b363b','#91a3a2'));
      for(let i=0;i<260;i++)rect(29+rand()*360,31,1+rand()*2,rand()*270,'#e5ede827');
      at(198,206,-.39,()=>{
        path('M-46 87L-69 45Q-77 21 -94 -6Q-94 -24 -81 -14L-58 6L-66 -95Q-63 -115 -49 -96L-37 -16L-32 -124Q-25 -139 -18 -123L-11 -20L-1 -115Q9 -128 16 -113L11 -17L37 -76Q49 -89 54 -70L45 28L38 64L25 94Z','#c4d2cca8');
        for(let i=0;i<120;i++)rect(rand()*91-47,rand()*83-16,rand()*5,rand()*2,'#303c3c6b')
      });
      path('M29 375L83 316L332 315L391 374V526H29Z','#1b2227');rect(29,393,362,35,R);
      rect(67,383,287,67,W);box(71,388,279,56,K,3);rect(285,389,3,56,K);text('К 013 КТ',415,44,K,'h',193,175);text('39',412,34,K,'h',51,318);
      text('Эстакада. Одна буква.',567,24,D,'i');break;
    case 'letter':
      page('#e0ceb3');rect(22,21,376,317,grad(15,349,'#536c73','#cfc7ab'));disc(128,140,56,'#e2cb99');
      for(let i=0;i<17;i++)rect(22+22*i,221+rand()*51,23,65,'#645a51');
      cathedral(209,281,.87,'#663f34','#c0a682');rect(22,281,376,57,'#668085');
      for(let i=0;i<43;i++)rect(26+rand()*310,283+rand()*53,rand()*56,1.5,'#e6ddbf97');
      text('Калининград',374,45,'#76372d','i');rect(30,409,360,1,K);
      at(322,468,.07,()=>{rect(-40,-45,82,94,'#876541');box(-35,-40,72,84,C);crown(3,-11,.69,C);text('39',24,23,C,'g',62,0)});
      disc(275,468,49,'#302b236e',3);disc(275,468,40,'#302b2399',1);text('31 XII',468,15,K,'m',72,275);
      lineText(41,447,'Дежурному',26,D,'i');lineText(41,491,'До востребования',24,D,'i',189);
      rules(516,3,37,'#58534687');lineText(42,546,'Разведите концы провода.',20,'#602a26','i');break;
    case 'kant':
      page('#dbd1b3');text('ПРОГУЛКА',66,64,D);text('ПО КНАЙПХОФУ',129,49,D);
      rect(0,178,420,318,'#a3aa96');grid(0,178,420,318,'#304e5334',24);
      path('M-10 252L155 214L307 226L430 197V298L344 339L431 386V466L237 421L0 473Z',U);
      path('M-3 297L50 320L44 385L-3 394ZM112 290L173 266L278 285L300 329L248 359L140 367L105 339Z',C);
      for(const [x,y,a] of [[152,246,.23],[248,254,-.1],[80,325,1.59],[134,393,.41],[232,388,-.11],[333,273,.67],[320,385,-.88]]) {
        at(x,y,a,()=>{rect(-8,-36,16,72,K);rect(-4,-36,8,72,C)})
      }
      ln(R,7,271,312,395,300);disc(388,301,17,R,3);cathedral(203,339,.27,D,C);
      text('СЕМЬ МОСТОВ',552,47,R);text('ПОСЛЕ ПОСЛЕДНЕГО УДАРА ЧАСОВ',601,15,D,'m');break;
    case 'boat-back':{
      page('#cbb993');grid(0,0,420,630,'#544a3b22',17)
      const pencil='#363334'
      // The quay board faces the opening. The locker sits under a small
      // awning, with a life buoy on its right and two bins to the left.
      at(6,16,-.036,()=>{
        const stroke=(s,w=2.7,k=pencil)=>{
          path(s,k,w);at(1.7,-1.1,.003,()=>path(s,k+'97',w*.45))
        }
        text('дежурный причала',47,26,pencil,'i',310)
        stroke('M52 316L86 132L328 138L348 321M88 137V109L329 112V139M52 316H89L116 215M346 321L321 319L309 202')
        stroke('M81 134L81 234L50 315L46 189L81 134M326 139L341 205L344 319L323 243L306 199')
        for(let x=46;x<80;x+=6)ln('#5c534a',1,x,192-(x-46)*1.5,x+4,302-(x-46)*1.8)
        rect(177,145,78,94,'#53786d74')
        stroke('M177 239L178 144L253 145V241ZM213 145L214 241M217 177L250 178M250 145L266 166V259L250 240Z')
        stroke('M151 146L164 126L260 126L273 147L151 146M165 147L177 160M259 146L253 160')
        for(let x of [70,122]){
          rect(x,224,45,47,'#413e3832')
          stroke('M'+x+' 224l4 44l39 2l3 -43Z m-3 -7h50v7h-50Z',2)
        }
        disc(292,177,20,R,6);disc(292,177,14,pencil,1.3)
        for(let t=0;t<4;t++)at(292,177,t*tau/4,()=>rect(-5,-24,10,9,C))
        stroke('M218 164L275 202M257 158L222 209',4,R)
        stroke('M269 199Q323 288 255 341L258 325M255 341L274 336',2.4,R)
        at(218,352,-.15,()=>{
          path('M-29 -13C-54 -34 -64 9 -34 17C-19 20 -13 8 -14 5L43 5V-10H35V-3H29V-9H21V-3L-14 -3Q-15 -12 -29 -13',pencil,3)
          disc(-33,0,8,pencil,2)
        })
        text('№ 13',310,24,R,'m',65,226)
        text('Между сеткой и кирпичной стеной.',429,19,pencil,'i',370)
        text('Не захлопывай дверцу.',466,25,R,'i',338)
      })
      perforate(530)
      for(let i=0;i<9;i++)rect(i*47,531,1,99,pencil)
      at(38,576,-.19,()=>{disc(0,0,27,R,2);text('13',0,24,R,'m',42,0)})
      break;
    }
    case 'boat':
      page('#d9c696');rect(0,0,420,367,U);disc(260,188,126,'#dfad65');lighthouse(322,300,.87,K,C);
      rect(0,300,420,132,D);path('M19 240H338L279 336H88Z',C);
      path('M21 247L338 241L308 271L51 281Z',R);rect(87,190,189,47,C);rect(129,147,90,39,C);rect(184,115,16,38,K);
      for(let i=0;i<6;i++)rect(98+i*29,199,21,24,D);
      for(let i=0;i<62;i++)rect(rand()*420,335+rand()*89,rand()*90,2,'#e7dcb978');
      text('ЛАСТОЧКА',62,64,W);text('БИЛЕТ В ОДИН КОНЕЦ',468,33,D);
      text('01  ЯНВАРЯ     /     ПРЕГОЛЯ',507,17,D,'m');
      perforate(530);
      for(let i=0;i<9;i++)at(i*47+22,580,-Math.PI/2,()=>{rect(-52,-22,103,1,K);text(['ЛЕВ','АННА','МАРК','ИВАН','ТИМУР','ЗОЯ','ВЕРА','ОЛЕГ','ХОР'][i],0,18,i===8?R:K,'h',78,0)});
      break;
    case 'star':
      page('#202a30');frame(G);frame(G,1,26);text('ВОСТОЧНАЯ ЛОЖА',72,28,C,'g');
      for(let i=-1;i<=1;i++)crown(210+i*72,125,.52,G);
      disc(210,318,142,G,2);disc(210,318,119,G,1);rays(210,318,182,72,G);
      path('M210 213L102 402L210 276L318 402Z',C);disc(210,226,17,D);disc(210,226,12,C,4);
      ln(G,14,119,304,210,397,301,304);path('M163 318Q209 275 257 318Q211 359 163 318Z',C);disc(210,318,19,K);disc(215,313,5,C);
      text('ТРИ КОРОНЫ',523,38,G,'g');text('ХРАНИТЬ  ДО  ПЕРВОГО  СНЕГА',567,16,C,'m');break;
    case 'castle':
      page('#254958');grid(0,0,420,630,'#b1dae521',14);frame('#becfd0');text('КОРОЛЕВСКИЙ ЗАМОК',57,31,W);
      text('СЕВЕРНЫЙ ФЛИГЕЛЬ    •    РАЗРЕЗ',97,16,C,'m');ln(C,1.5,23,123,397,123);
      ln(C,2,47,334,47,195,82,143,118,195,118,224,274,224,274,194,327,145,376,194,376,338);
      ln(C,2,47,197,118,197,118,333,274,333,274,197,376,197);
      for(let i=0;i<3;i++)for(let j=0;j<8;j++)box(63+j*41,245+i*29,14,23,C);
      for(let i=0;i<4;i++)path('M'+(59+i*79)+' 436v-36a31 31 0 0 1 62 0v36',C,2);
      for(const y of [338,344,437,443])ln(C,1,31,y,389,y);
      box(213,361,67,76,'#ef6956',4);for(let i=0;i<5;i++)ln('#df6259',2,214+i*11,435,232+i*11,366);
      ln('#eda39a',2,245,436,288,484,372,484);text('1882',499,32,W,'m',106,101);
      box(31,534,358,67,C);ln(C,1,259,535,259,600);text('ФУНДАМЕНТ',567,22,W,'h',198,140);text('1 : 100',568,18,W,'m',99,321);break;

    case 'church':
      page('#6d392c');rect(14,0,9,630,'#332421');rect(26,0,5,630,'#995949');box(46,27,351,574,G,2);box(52,33,339,562,G);
      text('КАФЕДРАЛЬНЫЙ СОБОР',86,25,C,'g',299,220);clock(219,232,111,G,'#452e2c');
      text('ЖУРНАЛ',390,45,C,'g',305,220);text('СМОТРИТЕЛЯ',440,31,C,'g',315,220);
      rect(104,492,230,61,'#dcc6a2');text('31.12  /  01.01',523,20,D,'m',215,218);break;
    case 'cellar':
      page('#c2b49b');rect(0,0,420,108,'#714034');text('МАГНИТНАЯ ЛЕНТА',43,32,C);text('Ф О Н О Т Е К А    •    К Р И П Т А',84,14,C,'m');
      for(let i=0;i<5;i++)rect(0,157+i*69,420,27,'#7f6d5e');
      reel(210,308,156,K,'#acaa99');disc(210,308,49,W);text('13',305,51,R);
      stamp('МАЯК',119,497,.16,122,25);stamp('ОКТЯБРЬСКАЯ, 2А',242,562,-.1,248,22);break;
    case 'tower':
      page('#244955');frame(C);frame(C,1,24);text('КНИГА',76,59,W);text('СИГНАЛОВ',134,46,W);
      disc(210,329,139,'#b7bca9',1);rays(210,329,186,72,'#e1c892');
      path('M198 253L33 210L33 295ZM219 253L387 211L387 295Z','#dfbe7d');
      lighthouse(210,423,.85,W,D);for(let i=0;i<8;i++)ln(W,1.2,47+i*9,426+i*6,354-i*7,426+i*6);
      disc(210,502,13,'#eed5a3');text('06.13',558,36,C,'m');break;
    case 'bunker':
      page('#b8b59f');frame(K);rect(21,24,11,578,'#7d7568');lineText(51,58,'УЗЕЛ СВЯЗИ',28,K,'h');
      lineText(51,93,'Университетская, 2А',19,K);stamp('СЕКРЕТНО',310,67,-.11,150,22);
      ln(K,4,50,128,379,128);text('ПРОТОКОЛ',174,43,K);text('о тишине в аппаратной',216,20,K,'m');
      words(53,263,315,7,17);rect(46,308,319,19,K);rect(144,344,154,16,K);
      words(53,404,315,7,16);rect(130,449,224,19,K);
      stamp('ИМЁН НЕ НАЗЫВАТЬ',217,544,-.17,301,28);break;
    case 'lab':
      page('#d2d7be');for(let i=0;i<17;i++)rect(25,i*38,370,19,'#9bbaa15c');
      for(const x of [13,407])for(let i=0;i<23;i++)disc(x,12+i*28,5,'#2d3128');
      text('АТС     /     КОНТУР  13',53,22,K,'m');text('О П Ы Т   С   К В А Р Т А Л О М',94,17,D,'m');
      for(let i=0;i<13;i++) {
        const y=145+i*28;if(i===7||i===8)rect(31,y-13,358,26,'#ab392833');
        lineText(39,y,('000'+(13101+i)).slice(-5),16,K);lineText(110,y,i===7?'КНАЙПХОФ':i===8?'О. КАНТА':'* * * * * *',16,K);
        text(i===7?'01.01.2013':i===8?'01.01.2026':'--.--.----',y,16,K,'m',115,319)
      }
      ln(K,1,39,509,373,509);text('ЛИНИЯ ЗАНЯТА',555,31,R,'m');text('EOF      0000000000',591,14,K,'m');break;
    case 'market':
      page('#e5dfce');text('ВИКТОРИЯ',71,52,'#41543e');text('КАССОВЫЙ  ЧЕК',123,19,K,'m');perforate(153);
      lineText(40,181,'КАССА 03',19);text('01.01.26',181,19,K,'m',110,327);
      for(const [i,t] of ['Батарейки АА','Телефонная карта','Пакет'].entries()){
        lineText(40,229+i*40,t,19);text(i?'1 ШТ.':'2 ШТ.',229+i*40,19,K,'m',96,337)
      }
      perforate(347);lineText(40,381,'ИТОГ',29);text('13 ЛЕТ',381,28,K,'m',129,317);
      lineText(40,426,'ОСТАТОК',19);text('00.13',426,21,K,'m',100,343);
      barcode(59,469,296,73);text('3 9 0 1 0 0 0  0 0 0 1 3',558,15,K,'m');
      text('СПАСИБО ЗА ПОКУПКУ',594,18,K,'m');break;
    case 'police':
      page('#9d9580');rect(0,0,420,137,D);text('МАТЕРИАЛЫ ДЕЛА',63,38,W);text('ОТДЕЛ  ПОЛИЦИИ   •   № 013',107,16,W,'m');
      for (let j=0;j<2;j++) at(210,243+j*185,(j?1:-1)*.025,()=>{
        rect(-173,-82,346,168,K);rect(-161,-70,322,135,grad(-70,68,'#bbbcb0','#626c6c'));
        for(let i=0;i<16;i++)rect(-152+i*19,-81,11,5,C);
        for(let i=-1;i<2;i+=2)ln('#363f3f',3,22*i,-22,146*i,60);
        path('M-117 32L-102 -2L-69 -8L-43 -38H10L47 -8L72 -4L80 28Z',K);
        path('M-51 -8L-37 -29H-16V-8ZM-12 -29H8L30 -8H-12Z','#838683');
        for(const x of [-83,51]){disc(x,29,18,K);disc(x,29,10,D)}
        human(j?101:33,27,1,K);text(j?'06:13:00':'00:13:00',-53,14,W,'m',100,103);
      });
      stamp('ИЗЪЯТО',119,554,-.082,152,25);
      // The odd frame on the contact sheet points to the left-luggage office.
      at(310,518,.101,()=>{
        rect(-92,-83,188,171,'#16130b79');rect(-94,-86,186,169,'#ddd7c3')
        rect(-87,-79,173,124,'#172026')
        for(let i=0;i<5;i++)for(let j=0;j<3;j++){
          const x=-84+i*33,y=-76+j*39
          rect(x,y,31,37,(13*i+17*j)%7>2?'#647574':'#465051')
          rect(x+10,y+5,10,5,C);disc(x+5,y+20,2,K)
        }
        path('M17 45L-11 0L-37 -11L-42 -26L-38 -30L-30 -19L-28 -27L-34 -43L-28 -48L-19 -34L-13 -45L-7 -40L-1 -22L2 -7L43 45Z',K)
        ln(D,9,-7,14,12,3);disc(2,9,10,C);disc(2,9,8,K);ln(C,1.3,1,3,2,9,7,10)
        text('ЕВРОПА  /  06:12:59',63,15,K,'m',169,0)
      });break;
    case 'hospital':
      page('#cbd5c5');frame(B);rect(43,58,66,21,R);rect(66,36,21,65,R);
      text('ПОЛИКЛИНИКА',54,30,D,'h',254,257);text('КАЛИНИНГРАД',90,16,B,'m',250,257);
      text('ВЫПИСКА',153,48,D);text('БЕЗ ИМЕНИ     /     ПАЛАТА 13',207,18,K,'m');
      grid(32,240,356,124,'#a13e343e',9);box(32,240,356,124,'#913a386b');
      c.save();c.beginPath();c.rect(32,240,356,124);c.clip();
      for(let i=0;i<3;i++){const x=32+i*119;ln('#882f26',2,x,312,x+19,312,x+26,302,x+35,312,x+43,312,x+49,335,x+56,254,x+61,327,x+70,312,x+87,311,x+95,298,x+107,312,x+119,312)}
      c.restore();text('ПУЛЬС   64    /    t   36,6',393,18,D,'m');words(39,422,340,2,12);words(262,456,117,6,12);
      at(142,481,.053,()=>{
        box(-108,-36,216,72,'#285792',3)
        text('РОЗЫСК  /  УМВД',-12,20,'#284e80','h',200,0)
        text('Галковского, 2',14,21,'#234877','m',199,0)
      })
      stamp('ВЫПИСАНА',259,557,-.19,213,29,'#315675');break;
    case 'school':
      page('#e0d9ba');grid(0,0,420,630,'#3f74a84f',20);rect(342,0,1.7,630,'#b2434395');
      text('Проверка',64,34,'#304b74','i');text('слуха',104,35,'#304b74','i');
      lineText(53,152,'Группа № 13',22,'#324f7b','i');
      at(212,316,-.19,()=>{for(let i=0;i<3;i++)handset(rand()*4,rand()*5,1.18,.002*i,'#272b36ba')});
      path('M319 305Q373 328 302 420T183 461Q90 411 187 408Q210 455 135 512L116 598','#232938',3);
      for(let i=0;i<20;i++)ln('#3661897d',1.8,rand()*150,457+i*8,256+rand()*152,461+i*8);
      for(const x of [52,112,271]){ln('#364664',3,x,446,x,369,x+28,368);disc(x+28,376,9,'#b89b43')}
      at(195,557,-.1,()=>text('Пробы прекратить',0,29,R,'i',340,0));break;
    case 'hall':
      page('#d9ceae');frame('#574a3d',1,27);text('АДМИНИСТРАЦИЯ',69,28,D,'g');text('КАЛИНИНГРАДА',103,24,D,'g');
      ln(K,2,43,139,377,139);lineText(47,165,'ИСХ.   №  39-13',16);text('СЛУЖЕБНОЕ ПИСЬМО',220,25,K,'m');
      words(50,268,320,8,14);words(50,397,309,6,14);
      at(296,501,.15,()=>{path('M-35 22L-43 96L-20 82L-5 95L-3 28ZM6 34L22 95L38 78L61 81L37 19Z','#693125');
        for(let i=0;i<17;i++)disc(42*Math.cos(i*tau/17),42*Math.sin(i*tau/17),12+rand()*7,'#863123');
        disc(0,0,49,'#7c211c');disc(0,0,45,'#ba6450',2);cross(0,0,.68,'#461d19')});
      path('M58 547L116 490Q127 473 95 550T166 510L74 561L206 532',D,1.9);break;
    case 'locker':
      page('#e0d9c8');rect(0,0,420,129,D)
      text('ЕВРОПА',52,48,W);text('П О Д З Е М Н А Я   П А Р К О В К А',99,15,C,'m')
      lineText(37,167,'ТАЛОН      /     000013',21)
      text('К 013 КГ 39',233,47,K,'m')
      lineText(38,306,'ВЪЕЗД    01.01.2013   06:13',20,'#b99987')
      lineText(41,294,'ВЪЕЗД    01.01.2026   06:13',20,K)
      lineText(41,351,'ВЫЕЗД    __.__.____   __:__',20,K)
      perforate(396);barcode(33,431,354,62)
      at(208,551,-.058,()=>{
        text('на этот раз в лифте',0,24,D,'i',340,0)
        text('ты поедешь один',31,27,D,'i',340,0)
      })
      break
    case 'mall':
      page('#283d49');text('ЕВРОПА',69,54,C);text('П О С Л Е   З А К Р Ы Т И Я',126,17,C,'m');rect(41,168,338,344,'#122733');
      for(let i=0;i<4;i++){const y=183+i*81;rect(55,y,311,70,i===3?'#a85139':'#47606a');
        text(['03','02','01','−13'][i],y+34,43,W,'h',85,118);rect(173,y+11,1.5,49,C);
        lineText(196,y+35,['КИНО','ГАЛЕРЕЯ','ВЫХОД','ПАРКОВКА'][i],20,C,'h',148)}
      text('ПРОВЕРЬТЕ ДАТУ НА ТАЛОНЕ',561,24,W);break;
    case 'church+':
      page('#422229');frame(G);frame(G,1,24);
      text('КАФЕДРАЛЬНЫЙ СОБОР',58,19,C,'g');text('ОРГАН',127,68,G,'g');
      for(let i=-9;i<=9;i++){
        const x=210+17*i,h=102+Math.abs(i)*16+42*Math.cos(i*.77);
        rect(x-7,436-h,14,h,G);rect(x-5,436-h,3,h,'#e9bf88');rect(x-3,420-h,7,3,'#46252a');
        rect(x-5,415,10,7,'#47262b');
      }
      ln(G,3,44,449,376,449);text('РЕПЕТИЦИЯ',496,39,C,'g');
      text('МИНИАТЮРА ДЛЯ ДВОИХ',553,18,G,'m');break;
    case 'cellar+':
      page('#b29372');for(let y=0;y<630;y+=72){rect(0,y,420,3,'#7a594692');for(let x=-(y%144?104:0);x<420;x+=208)rect(x,y,3,72,'#7a59466b')}
      disc(210,285,163,'#c5ad8b');wheel(210,285,157,'#3d352b','#bdad8e');cross(210,285,1.13,'#32291e');
      for(let [i,d] of ['M3 15Q10 7 16 15T28 15T40 15 M3 25Q10 17 16 25T28 25T40 25 M3 35Q10 27 16 35T28 35T40 35','M3 22Q22 0 41 22Q22 44 3 22ZM17 22A5 5 0 1 0 27 22 A5 5 0 1 0 17 22','M22 4V10M13 16Q21 3 31 16L34 28L38 32H6L10 28ZM19 36Q22 40 25 36','M3 15Q10 7 16 15T28 15T40 15 M3 25Q10 17 16 25T28 25T40 25 M3 35Q10 27 16 35T28 35T40 35'].entries())
       at(63+(3-i)*64,40,.016*i,()=>path(d,D,3))
      // The matrix reads КБ. Ink on the diary page reverses the mark,
      // including the notch on the edge nearest the first punch.
      at(368,59,-.035,()=>{c.scale(-1,1);c.fillStyle=D;c.font='bold 23px Georgia';c.textAlign='left';c.fillText(local('КБ'),0,8)})
      disc(311,61,4,D)
      for(let i=0;i<3;i++)path('M70 '+(476+i*14)+' q18 -10 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0',R,3);
      text('Под руслом',566,28,K,'i');silverMark(354,446,34);break;
    case 'tower+':
      page('#ccbca6');rect(20,25,380,498,grad(12,510,'#564d46','#cbc3af'));disc(135,184,81,'#d7cdb5');
      lighthouse(139,448,1.47,'#ece0c7','#353231');
      for(let i=0;i<3;i++)human(289+24*i,450,2.4-i*.38,['#332f2c','#4e453e','#554f468b'][i]);
      for(let i=28;i<399;i+=34)rect(i,357,5,162,K);
      for(const y of [356,430,492])rect(20,y,380,9,K);
      for(let i=0;i<32;i++)rect(28+rand()*361,31,.88,rand()*451,'#efe0c953');
      text('Смотритель. Январь.',570,27,'#4e433d','i');break;
    case 'school+':
      page('#eac283');text('ШКОЛА ИСКУССТВ',48,21,D,'m');rect(0,85,420,140,R);
      text('ВНИМАНИЕ,',119,53,W);text('РОДИТЕЛИ',184,61,W);
      disc(210,356,102,D);handset(209,354,.89,-.71,C);ln('#d59d57',5,312,268,352,231);ln('#d59d57',5,322,283,379,268);
      text('1 ЯНВАРЯ',514,49,D);text('ЗАНЯТИЯ ОТМЕНЕНЫ',579,28,R);break;
    case 'police+':
      page('#e0d1b3');frame(K);rect(27,25,366,97,R);text('РОЗЫСК',71,67,W);
      text('ТАКСОФОН № 13',159,29,K);rect(70,199,280,296,grad(199,498,'#7a7973','#b2ab9a'))
      rect(184,363,52,132,K);rect(130,226,160,169,R);handset(208,308,.86,-.61,C)
      text('ВЕС С ТУМБОЙ   180 КГ',535,25,R);text('ДЕЖУРНАЯ ЧАСТЬ    02',578,17,K,'m');break;
    case 'hospital+':
      page('#c2ccb6');rect(0,0,420,96,'#365654');text('ПОЛИКЛИНИКА',46,33,W);
      text('ПАЛАТА  № 13',145,46,D);
      path('M210 411L146 280M205 424L268 260M216 426L208 235',D,5);
      for(const [x,y] of [[145,276],[271,254],[207,231]]){for(let i=0;i<7;i++)disc(x+22*Math.cos(i*tau/7),y+22*Math.sin(i*tau/7),11,C);disc(x,y,16,G)}
      path('M153 351L267 351Q265 375 245 391Q221 443 264 446V456H156V446Q200 438 174 392Z','#598b83');
      disc(210,335,157,R,11);ln(R,14,103,225,314,448);text('ЦВЕТЫ',533,47,R);text('НЕ ПРИНОСИТЬ',583,32,D);
      at(286,444,-.166,()=>{
        rect(-123,-57,251,127,'#24190d75');rect(-128,-64,250,124,'#ddcfa9')
        box(-123,-59,240,114,'#815f49',2);lineText(-112,-37,'РГ',23,R)
        lineText(-112,-12,'013',17,K);barcode(-111,8,47,30)
        for(const [i,n] of [2,1,3].entries()){
          const x=i*56-25
          ln('#94795b',1.8,x-28,-59,x-28,54);text(['I','II','III'][i],-39,19,K,'m',48,x)
          for(let j=0;j<n;j++){disc(x,36-j*23,8,W);disc(x+1,34-j*23,7,'#39332c')}
        }
      });break;
    case 'mall+':
      page('#e0d6b7');rect(0,0,420,202,U);text('БЮРО',56,52,C);text('НАХОДОК',134,68,C);
      ln(K,19,107,333,160,225,245,225,317,367);rect(78,319,262,151,K);rect(91,330,234,86,'#393b38');ln(G,3,102,400,310,400);
      for(let i=0;i<7;i++)rect(110+i*34,316,10,120,'#2d2b29');
      for(const i of [-1,0,1])crown(260+17*i,367+Math.abs(i)*7,.17,'#c7a674')
      rect(194,384,32,41,G);rect(201,394,18,24,K);text('НАЙДЕНА СУМКА',526,32,U);text('ТРЦ  «ЕВРОПА»',576,19,K,'m');break;

    case 'hall+':
      page('#c4b090');frame('#785135');frame('#785135',1,27);text('ТРИ КОРОНЫ',78,34,K,'g');
      at(274,297,.047,()=>{
        rect(-11,-137,22,280,'#593e2824');rect(-19,-144,38,12,'#593e2839')
        rect(-22,142,44,12,'#593e2839');rect(-35,153,70,19,'#593e2839')
        ln('#4b382d77',4,-33,185,0,127,33,185);disc(0,127,5,'#4b382da5')
      })
      for(const i of [-1,0,1]) {
        const x=210+106*i; crown(x,182+Math.abs(i)*53,.87,'#64452f');
        const y=236+Math.abs(i)*53;
        path('M'+(x-22)+' '+y+'V375q0 26 22 26t22 -26V'+y,'#414143',10);
        ln('#414143',9,x,399,x,482);disc(x,485,8,'#414143');
        for(const j of [-1,1])for(let n=0;n<3;n++)ln('#835135',1,x+j*(31+n*5),y-6,x+j*(36+5*n),y+57)
      }
      text('Из переписки ложи',535,25,K,'i');text('КОПИЯ   •   ЛИСТ  III',571,15,R,'m');break;
    case 'market+':
      page('#d2c8a9');text('ВИКТОРИЯ',64,48,'#3f5b44');text('УВАЖАЕМЫЕ ПОКУПАТЕЛИ',125,24,K);
      disc(210,315,143,'#856344');disc(210,315,135,'#ccac73');disc(210,315,117,'#715232',2);
      for(let i=0;i<60;i++)at(210,315,i*tau/60,()=>disc(0,125,2.6,'#735129'));
      for(const i of [-1,1])at(210,299,0,()=>{
        c.scale(i,1);path('M0 49L-11 65L-42 60L-16 34L-24 17L-81 40L-58 6L-95 19L-86 -4L-56 -19L-91 -12L-85 -36L-40 -47L-16 -23L-6 -24L-33 -52L-22 -63L-35 -70L-16 -76L3 -54V44Z','#735639')
      });
      text('1945',387,37,'#543b26','g');ln(R,18,89,187,344,447);text('НЕ ПРИНИМАЕМ',527,42,R);text('ОБРАТИТЕСЬ К КАССИРУ',580,17,K,'m');break;
    case 'bunker+':
      page('#947550');rect(14,24,392,570,'#ac8c68');
      at(199,292,-.043,()=>{rect(-166,-222,340,468,'#d7c6a9');text('Городские вести',-188,31,K,'g',303,3);
        rect(-156,-154,319,2,K);rect(-156,-150,319,1,K);text('ТАЙНА ЛАБОРАТОРИИ',-107,29,K,'h',313,3);
        text('КЁНИГСБЕРГ-13',-61,38,K,'h',303,3);
        rect(-150,-23,196,129,'#646057');cathedral(-49,90,.41,'#282922','#c0ab8e');words(-148,124,187,11,9);words(58,-22,103,27,9)
      });
      at(215,60,.06,()=>rect(-61,-21,122,42,'#e2cb8c9c'));stamp('АНЕНЕРБЕ',255,532,-.17,204,34);break;
    case 'lab+':
      page('#e0d6ba');grid(0,0,420,630,'#47717136',14);frame(D);text('ОБРАТНАЯ СВЯЗЬ',61,36,D);text('МОНТАЖНАЯ СХЕМА',109,16,K,'m');
      for(let i=0;i<6;i++) {
        const x=53+i*12,y=169+i*12;
        ln(i===2?R:D,2,210,312,x,312,x,y,420-x,y,420-x,472-i*12,210,472-i*12,210,354);
        disc(x,312,4,K);disc(420-x,y,4,K);
      }
      rect(121,233,178,164,'#d2c4a4');box(121,233,178,164,K,4);
      handset(210,277,.75,0,K);wheel(210,339,46,K,C);
      rect(343,221,17,51,'#e0d6ba');ln(R,3,308,216,377,263);ln(R,3,308,259,377,222);
      text('Медовый мост',535,25,R,'i',153,346);text('левая дверь',572,22,D,'i',151,345);
      at(85,521,-.1,()=>{
        c.scale(1,.33)
        for(const r of [39,54]){
          disc(0,0,r,D,2)
          for(let j=0;j<13;j++)disc(cos(j*tau/13)*r,sin(j*tau/13)*r,3.8,D)
        }
      });
      ln(R,2,84,522,62,571,108,571,84,522);
      ln(D,2,34,594,34,571,51,561,64,571,112,571,119,560,135,572,135,594);
      text('пр.',593,16,D,'m',65,106);silverMark(340,153,29);break;
    case 'console':
      page(K);rect(18,22,384,586,'#43504d');rect(30,40,360,232,'#1f2726');
      reel(123,143,84,K,'#bdbcae');reel(297,143,84,K,'#bdbcae');ln('#be9960',2,45,171,80,252,338,252,373,178);
      for(const x of [80,338])disc(x,252,9,'#92958c');
      for(const x of [51,223]){rect(x,307,146,69,'#dac287');for(let i=0;i<21;i++)rect(x+9+6*i,313,1,i%4?7:13,K);ln(R,2,x+73,376,x+21,321)}
      for(let i=0;i<6;i++)rect(57+52*i,405,46,52,i===1?'#8f3128':'#9a997f');
      rect(43,493,334,92,'#d4c396');text('ГОЛОСА ГОРОДА',523,29,K);text('ФОНОГРАММА   /   13',558,16,K,'m');break;
    case 'lens':
      page('#17212b');for(let i=0;i<100;i++)disc(rand()*420,rand()*630,rand()*1.7,'#edeedd61');
      disc(210,274,167,'#908c80');disc(210,274,161,'#d8d1c5',3);disc(210,274,151,K);disc(210,274,141,grad(130,432,'#3b6272','#222a36'));
      for(let i=0;i<72;i++)at(210,274,i*tau/72,()=>rect(-1.5,151,3,i%9?6:11,K));
      path('M86 305Q80 193 174 156Q107 225 86 305Z','#d4e5eec4');rays(250,238,41,20,'#ede9d5a3');disc(250,238,9,W);disc(322,389,19,K);
      text('СЕРЕБРЯНАЯ ЛИНЗА',523,22,C,'g');text('МАЯК',565,19,G,'m');break;
    case 'orbit':
      page('#2a2320');disc(210,281,165,'#86603b');disc(210,281,159,'#ba9958',4);disc(210,281,149,'#485a50');
      disc(210,281,128,'#ad9760',1);rays(210,281,154,90,'#cea75d');
      for(let i=0;i<47;i++){const a=rand()*tau,r=rand()*121;disc(210+r*Math.cos(a),281+r*Math.sin(a),rand()*4+2,K)}
      lighthouse(211,379,.71,'#c7ab69','#384c46');for(let i=0;i<7;i++)disc(133+i*27,241+Math.sin(i*1.12)*23,5,C);
      text('НЕБЕСНЫЙ ДИСК',514,26,C,'g');text('ПЛОЩАДЬ  ПОБЕДЫ',561,16,G,'m');break;
    case 'veil':
      page('#3c3631');frame('#a89873');rect(58,132,302,283,'#baa887');words(77,156,260,17,14);
      path('M44 74L233 228L268 262L397 149L334 288L393 377L268 334L170 512L62 456L166 291L85 240Z','#ddcfb3');
      path('M53 88L228 281L75 456L194 285ZM182 498L226 292L265 312ZM232 265L353 195L278 285L365 367L223 302Z','#ae9f83');
      path('M121 271Q212 175 269 268Q289 323 230 342Q136 366 121 271','#e1d7bc');
      path('M145 266Q218 205 261 272M135 285Q169 327 252 309M194 240Q151 260 231 309','#a08f77',3);
      text('УЗЕЛ ИЗ САВАНА',554,25,C,'g');break;
    case 'bone':
      page('#322c28');rays(210,286,191,65,G);disc(210,286,145,'#b4a07c');disc(210,286,136,K,2);
      path('M93 272Q133 146 233 166L258 190L275 243L266 255L302 302L278 307L277 334L240 348L213 405L151 385L149 296Z','#d5c7a8');
      path('M107 271Q113 208 176 211Q145 277 199 311L274 316L277 352L241 403L226 370L196 420L145 350L123 369L131 300Z','#756043');
      disc(243,258,14,K);ln('#eee7d6',3,245,257,286,213,284,129,354,55);
      for(let i=0;i<6;i++)ln('#ad956f',2,147+i*18,309,178+i*13,366);
      at(211,507,-.08,()=>{rect(-137,-43,274,86,'#c9bb9d');disc(-120,-24,7,K);text('Хранить раздельно',1,22,K,'i',224,10)});break;
    case 'flood':
    case 'lions':{
      page('#e0d1b3');frame(K,1.5,23)
      text('Б И Р Ж А',84,32,D,'g');text('ИЗ КНИГИ ПОСТУПЛЕНИЙ',131,19,D,'m')
      rect(53,187,314,217,'#6d4931');box(61,195,298,201,G,6)
      rect(70,204,280,183,grad(204,387,'#d7cbaa','#5c6e73'))
      if(id==='flood'){
        cathedral(218,367,.71,'#704339')
        rect(70,313,280,74,'#384b55');for(let j=0;j<93;j++)rect(71+rand()*245,315+rand()*69,rand()*34,1.4,'#a4a59e7a')
        disc(256,322,4,'#ffd3a3')
      }else for(let s of [-1,1])at(210+72*s,294,0,()=>{
        disc(0,-29,41,'#382e28')
        for(let j=0;j<12;j++)disc(Math.cos(j)*29,Math.sin(j)*24-32,14,'#41352b')
        disc(0,-27,23,'#9b7955')
        for(let s of [-1,1])disc(s*10,-34,3,K)
        path('M-8 -25H8L0 -16Z',K)
        path('M-29 1L0 -6L29 1L24 40L0 57L-24 40Z','#705741')
        path('M-29 1L0 -6L29 1L24 40L0 57L-24 40Z',G,4)
        rect(-45,59,90,21,'#453a2b')
      })
      text(archive[id][0],459,31,D,'g');text('Холст, масло',505,20,D,'i')
      stamp('БЕЗ НОМЕРА',244,557,-.14);break
    }
    case 'mirror':case 'backprint':case 'reverseLab':
      page(C);frame(K);text('KÖNIGSBERG',84,34,D,'g');text('XIII',151,48,R)
      disc(210,315,135,K);disc(210,315,128,'#aa8047');disc(210,315,117,grad(210,430,'#acb8b2','#ebefe1'))
      ln(K,4,210,217,129,367,291,367,210,217)
      for(let j=0;j<13;j++)at(210,315,j*2*Math.PI/13,()=>rect(-2,-131,4,15,K))
      if(id==='mirror')silverMark(210,443,34)
      text(archive[id][0],514,26,D,'g');text('06  ·  13',576,19,K,'m');break
    case 'cableSlip':case 'reelSlip':case 'clinicSlip':case 'boneSlip':
    case 'channelSlip':case 'ownerSlip':case 'frequencySlip':case 'lensSlip':{
      const [title,,type,body]=archive[id],hand=type==='Записка'
      page(hand?W:'#e7d5ad')
      if(hand){
        rules(59,18,30,'#3460944d',0,420);rect(41,0,1.3,630,'#b52f3066')
        disc(205,27,6,'#675638');disc(206,26,3,K)
      }else{
        frame(D);frame(D,1,24);text(local(type).toUpperCase(),66,34,D,'h')
        ln(D,1.5,35,102,385,102);perforate(493,D)
      }
      const ink=hand?'#283c72':K,font=hand?'i':'m',size=hand?23:19
      text(title,hand?107:138,hand?30:24,ink,hand?'i':'h',322)
      const words=local(body).split('\n')[0].split(' ')
      c.font=face[font].replace('@',size)
      let y=hand?168:196,line=''
      function row(){
        lineText(hand?57:43,y,line,size,ink,font,321)
        y+=30;line=''
      }
      for(const word of words){
        if(line&&c.measureText(line+' '+word).width>321)row()
        line+=(line?' ':'')+word
      }
      row()
      if(id==='clinicSlip')for(let i=0;i<13;i++)disc(49+i*26.7,469,4.2,K)
      if(id==='cableSlip')for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(217+j*33+(i%2)*16,387+i*17,31,15,'#974d3166',2)
      if(!hand)stamp(id==='clinicSlip'?'ОДИН ПРОЕЗД':id==='ownerSlip'?'ЗАКАЗ  № 39':'ПРОБА  № 13',219,550,-.12,216,25)
      else if(id==='reelSlip')reel(295,469,62,ink,C)
      else if(id==='lensSlip'||id==='channelSlip')lighthouse(278,533,.59,ink,C)
      else if(id==='frequencySlip')for(let i=0;i<92;i++)rect(83+i*3,472-22*Math.sin(i*.27)*Math.cos(i*.12),2.3,3,ink)
      else for(let i=0;i<80;i++)disc(140+rand()*173,442+rand()*87,rand()*3,'#51311d8c')
      break
    }
    default:
      if(typeof neighbourhood!=='undefined'&&neighbourhood[id.replace(/\+$/,'')]){
        const [title,place,type]=archive[id],view=id.replace(/\+$/,'');
        const index=Object.keys(neighbourhood).indexOf(view),post=type==='Открытка';
        const k=[D,'#263b30','#613129',U][index%4],sky=[U,'#717d6a','#ae6643','#589195'][index%4];
        page(post?'#f2dfb6':C);frame(k,1.5,17);
        if(post){
          rect(25,25,370,459,grad(25,458,k,sky));
          disc(259,153,87,'#e6bb76');
          for(let j=0;j<20;j++){
            let x=j*20+21,h=rand()*74+35;
            rect(x,385-h,23,h,k);
            for(let u=0;u<6;u++)if(rand()>.36)rect(x+5,393-h+9*u,4,5,G);
          }
          if(view==='service'){
            lighthouse(119,393,1.03,D,C);
            for(let i=0;i<4;i++)disc(112,177,49+27*i,'#f8e3ae68',1.8);
          }else if(view==='trains'){
            clock(139,212,87,D,C);
            rect(129,289,20,105,D);
            for(let i=0;i<5;i++)snowTree(218+i*31,276-rand()*91,.62,k);
          }else if(view==='etude'){
            for(let a of [-1,1])for(let i=0;i<7;i++)at(210,304,a*(.2+i*.14),()=>{
              path('M0 0Q-48 -90 0 -178Q47 -112 0 0',i%2?W:G);ln(k,1,0,0,0,-169)
            })
            human(210,380,1.33,k);
          }else cathedral(204,387,.97,k,C);
          rect(25,384,370,100,k);
          for(let j=0;j<140;j++)rect(36+rand()*322,396+rand()*81,rand()*26,1+rand()*2,j%5?sky:G);
          if(view==='berth'){
            path('M88 382H330L294 428H132Z',W);rect(125,340,153,43,W);
            for(let i=0;i<5;i++)disc(145+28*i,361,10,k)
            path('M163 360L164 349L170 355L177 350L178 361Z',G)
          }
          if(view==='lecture')for(let j=0;j<7;j++)ln(C,5,45+j*49,367,67+j*49,425);
          if(view==='redroom')human(283,414,.762,R);
          snow(288);rect(25,484,370,123,C);
          text('К А Л И Н И Н Г Р А Д',524,31,k,'h');text(title,567,23,k,'i');
          stamp('01  •  01',305,90,-.197,127,21,C);text('ЭПРОНОВСКАЯ, 33   •   ЧЕРДАК',599,12,k,'m');
        }else{
          text(local(place).toUpperCase(),61,29,k,'h',338);ln(k,1,37,93,382,93);
          grid(34,112,351,284,'#475e5c27',15);
          at(210,264,(rand()-.5)*.24,()=>{
            rect(-149,-117,304,231,'#331a133b');rect(-154,-123,304,231,W);
            rect(-144,-113,283,192,grad(-113,91,sky,C));
            disc(54,-59,36,G);
            if(index%3===0)cathedral(2,56,.61,k,C);
            if(index%3===1)lighthouse(-49,56,.59,k,C);
            if(index%3===2){snowTree(-85,-43,.54,k);snowTree(34,-74,.67,k);human(-8,53,.71,k)}
            rect(-144,54,283,25,k);text('39  /  '+String(index+1).padStart(2,'0'),93,13,k,'m',108,77);
          })
          text(title,432,27,k,'i',338);rules(466,5,25,'#17344663');
          words(48,481,264,3,24);stamp('КАЛИНИНГРАД',279,556,-.18,169,19);
        }
        break
      }
      text(archive[id]?.[0]||'№ 13',274,33,K,'h');
  }
  // Old ink, paper grain, fold marks and moisture damage. Deterministic so that
  // a damaged corner on a street poster is still there in the notebook.
  const antique=c.createRadialGradient(195,300,88,209,309,369);
  antique.addColorStop(0,'#00000000');antique.addColorStop(.79,'#291d100b');antique.addColorStop(1,'#29160853');page(antique);
  for(let i=0;i<9;i++){
    const x=rand()<.5?rand()*60:360+60*rand(),y=rand()*630,r=13+rand()*65;
    const stain=c.createRadialGradient(x,y,0,x,y,r);stain.addColorStop(0,'#582c1215');stain.addColorStop(.81,'#5524070e');stain.addColorStop(.95,'#6732121a');stain.addColorStop(1,'#31180900');
    disc(x,y,r,stain)
  }
  for(const a of [.04,-.05])at(204,195+rand()*219,a,()=>{
    rect(-235,-8,470,11,grad(-8,3,'#20150500','#2c160e30'));rect(-235,3,470,2.2,'#fff6dd55');
    for(let i=0;i<37;i++)rect(rand()*420-210,rand()*5,rand()*9,rand()*1.8,'#e5d7b172')
  });
  for(let i=0;i<18;i++){
    const x=rand()>.5?0:420,y=rand()*630,dir=x?-1:1;
    ln('#291b1238',.4+rand(),x,y,x+12*dir,y+3,x+dir*27,y-5,x+dir*rand()*64,y+8)
  }
  for(let i=0;i<380;i++)rect(rand()*420,rand()*630,.4+rand()*3,.25+rand()*1.6,i%2?'#ead9b76b':'#170e0a57');
  c.restore();
  const im=c.getImageData(0,0,w,h),d=im.data;
  for(let i=0;i<d.length;i+=4){const a=(rand()-.5)*34;d[i]+=a;d[i+1]+=a;d[i+2]+=a}
  c.putImageData(im,0,0);
}

function tapeTransport(canvas){
  const btn=canvas.parentElement.querySelector('.tapeReplay')
  if(!btn)return
  const plate=document.createElement('canvas'),g=canvas.getContext('2d')
  plate.width=canvas.width;plate.height=canvas.height
  plate.getContext('2d').drawImage(canvas,0,0)
  let prev=-2
  function tick(){
    if(!canvas.isConnected)return
    requestAnimationFrame(tick)
    const t=sound.tapeTime()
    if(prev<=t&&t-prev<1/24)return
    prev=t
    g.save()
    g.scale(canvas.width/420,canvas.height/630)
    for(let i=0;i<2;i++){
      const x=i?297:123
      g.save();g.translate(x,143)
      g.beginPath();g.arc(0,0,77,0,Math.PI*2);g.clip()
      g.rotate((i?4.8:3.64)*t)
      g.drawImage(plate,-x,-143,420,630)
      g.restore()
    }
    g.restore()
    btn.textContent=i18n.text(t<0?'↺   Повторить  ·  R':('00:'+String(Math.floor(t)).padStart(2,'0')+'    ↺    '+(t>=13.5?'Ещё раз':'Сначала')+'  ·  R'))
  }
  tick()
}
function paperView(id,foot='',atSource=false) {
  const [title,place,type,body]=archive[id];
  const mode=['lab','market','car','medic','bunker'].includes(id)?'type':type==='Тайник'?'relic':'prose';
  const current=id==='reelSlip'&&memory.items?.includes('reel')
    ?body.replace('За первой дверью справа от входа под арки осталась бобина.',memory.slots?.includes('lab')?'Я узнал бобину из нижнего зала.':'Я забрал бобину из соседней комнаты.')
    :body;
  const glass=mirrorNotes[id]
  const reverse=glass?'<div class="glassNote"><b>'+glass[1]+'</b></div>'+
    (memory.found.includes(glass[0])?'<p>'+glass[1]+'</p>':memory.found.includes('mirror')?(atSource?button('mirror-'+id,'Поднести зеркальце'):'<p>Нужно поднести зеркальце к оригиналу.</p>'):'<p>«Зеркальное письмо?.. Как это прочитать?»</p><p>К полям прилип обрывок этикетки. «Пудреница. Оставлена на крышке бака во дворе у дежурного по причалу».</p>'):''
  const lines=current.split('\n\n').map(s=>'<p>'+s+'</p>').join('');
  setTimeout(()=>{
    const canvas=document.querySelector('article.paperArt canvas[data-paper]');
    if(canvas?.dataset.paper===id){
      paperArt(id,canvas)
      if(id==='console')tapeTransport(canvas)
    }
  },0);
  const exhibit=id==='police'?'<button type="button" class="recorder" data-act="recorder" aria-label="Запись с моста. Пауза или продолжение"><video src="exhibit.mp4?v=11ce50bcdbe25830" muted autoplay playsinline loop></video><span>Ⅱ　·　R</span></button>':'';
  const tape=id==='console'?'<button type="button" class="tapeReplay" data-act="recorder" aria-label="Перемотать и воспроизвести с начала">↺　·　R</button>':''
  return '<article class="paperArt '+mode+'"><div class="paperImage"><canvas width="720" height="1080" data-paper="'+id+'" aria-label="'+type+' — '+title+'"></canvas>'+exhibit+tape+'</div>'+
    '<div class="paperWords"><div class="paperMeta"><strong>'+type+'</strong><span>'+place+'</span></div><h3>'+title+'</h3>'+
    lines+reverse+foot+(id==='boat'?'<button class="reversePaper" data-act="reverse-paper">Перевернуть афишу　·　R</button>':'')+'</div></article>';
}

// The same exposure is printed on the receipt and played inside its white
// border. The shutter only changes the emulsion, never the whole viewport.
function bridgeExposure(c,t=0){
  const PI=Math.PI,sin=Math.sin,cos=Math.cos
  const ease=(a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
  const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
  const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
  function line(k,w,...p){
    c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.strokeStyle=k;c.lineWidth=w;c.stroke()
  }
  function shape(k,d,w=0){
    const path=new Path2D(d)
    if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(path)}
    else{c.fillStyle=k;c.fill(path)}
  }
  function disc(x,y,r,k){
    c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  function wash(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function halo(x,y,r,k){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00')
    rect(x-r,y-r,r*2,r*2,g)
  }
  // Eyelids occlude a turning iris. The catchlights stay on the cornea
  // as the pupil searches across the back seat and settles on the lens.
  function eye(x,y,scale,opening,look,dilation){
    const grain=seed(813)
    c.save();c.translate(x,y);c.scale(scale,scale)
    rect(-250,-120,500,240,wash(-54,99,'#05090b','#584e48','#a99c89','#352f2d','#11141b'))
    const upper=22-75*opening
    const lid='M-101 6 Q-21 '+upper+' 39 '+(upper*.66)+' Q79 '+(upper*.38)+' 102 3'
    const slit=lid+' Q45 37 -31 26 Q-72 21 -101 6Z'
    c.save();c.clip(new Path2D(slit))
    rect(-110,-60,220,116,wash(-39,74,'#31201f','#82756a','#e4dfca','#ab9280','#463131'))
    for(let i=0;i<42;i++){
      const s=i%2?1:-1,h=grain()*46-22
      line('#66222163',.3+grain(),s*101,h,s*70,h*.7,s*62,h*.75+grain()*8,s*(37+grain()*23),h*.91)
    }
    const a=look*34,b=-5+Math.abs(look)*3
    c.save();c.translate(a,b);c.scale(1-Math.abs(look)*.19,1)
    disc(0,0,42,'#171819');disc(0,0,38,'#4e615c')
    for(let i=0;i<360;i++){
      const u=i*.0174533,d=grain()*9+12,r=grain()*7+32
      line(['#eac38c80','#101e2599','#94a6a87b','#1a1111a8'][i%4],.4+grain()*1.25,
        d*cos(u),d*sin(u),26*cos(u+.029),26*sin(u+.029),r*cos(u),r*sin(u))
    }
    disc(0,0,17+dilation*14,'#030507')
    c.restore()
    rect(-105,-58,211,57,wash(-43,44,'#040404ff','#13090600'))
    halo(-13,-12,21,'#b4ddef63')
    for(const s of [-1,1]){
      line('#d6e5e3a9',1.2,-6+4*s,-9,-6+19*s,-4)
      disc(-6+s*10,-12,2.4,'#fff5d8')
      disc(-6+s*6,-12,1.1,'#eeddbf')
    }
    c.restore()
    shape('#220f0e',slit,2)
    shape('#161516',lid,5)
    c.translate(0,-9)
    shape('#21131299',lid,2)
    c.translate(0,9)
    for(let i=0;i<62;i++){
      const u=i/62,x=-96+u*191,h=5+(upper*.76-4)*Math.sin(PI*u)
      line('#181311cd',.5+grain()*1.2,x,h,x+5*(u-.5),h-2-grain()*6)
    }
    shape('#e3d3bd96','M-71 17Q7 42 79 15',1.4)
    shape('#1d1211ab','M-88 17Q-20 62 77 25',2.4)
    c.restore()
  }

  c.save()
  c.lineJoin=c.lineCap='round'
  c.beginPath();c.rect(-166,-118,332,222);c.clip()
  const rnd=seed(613),moving=Math.max(0,t-4.9),turn=ease(6.32,7.88)
  const blackout=ease(10.48,11.86),near=t>=13.1&&t<14.76
  rect(-166,-118,332,222,wash(-99,117,'#172e40','#66818b','#b9cbc6'))
  for(let i=0;i<21;i++){
    const x=i*17-178,y=-26-rnd()*19
    rect(x,y,19,49,'#556971')
    for(let j=0;j<4;j++)if(rnd()>.46)rect(x+4*j,y+5,2,4,'#dcd5a5')
  }
  shape('#384951','M-166 20V-19H-127V-36H-85V-20H-51V-34L-28 -49L4 -34V-23H37V-56L47 -99L57 -56V-25H110V-39H166V20Z')
  rect(-166,-17,332,89,wash(-17,65,'#c7cecb','#71848c'))
  shape('#576a75','M-136 72L-19 -16H27L136 72Z')
  for(const s of [-1,1]){
    line('#d8e3e1',2,22*s,-16,144*s,78)
    for(let i=0;i<10;i++){
      const d=1.6*i*i,X=(23+d)*s
      line('#24343b',.7+d*.018,X,-21+d*.19,X,-15+d*.67)
      const n=1.6*(i+1)**2
      line('#33454d',.5+d*.009,X,-21+d*.19,(23+n)*s,-15+n*.67)
    }
    line('#20282b',3,23*s,-21,156*s,4)
    line('#e1e9e9',1,23*s,-23,156*s,2)
    for(const x of [44,89]){
      const a=x*s,y=8-x*.83
      line('#1a2227',x*.024,a,y,a,-13+(x-21)*.51)
      if(t<10.5+(x===89?.72:0)+(s===1?.36:0)){
        halo(a,y,x*.31,'#ffb35ed9');disc(a,y,x*.044,'#fff7da')
        line('#f1cb9977',.9,a-9,y,a+9,y)
      }
    }
  }
  rect(-166,-118,332,222,'rgba(4,9,15,'+blackout*.987+')')
  if(near){
    eye(0,-12,1.22+.16*ease(13.1,13.3),ease(13.1,13.24),.32*(1-ease(13.31,13.46)),ease(13.4,14.55))
  }
  // Snow moves only within the windscreen. The last flakes drift upwards.
  const drift=moving-2*Math.max(0,t-8.8)
  for(let i=0;i<255;i++){
    const depth=rnd(),x=(rnd()*332+drift*depth*9+332)%332-166
    const y=(rnd()*174+drift*(12+depth*36)+174)%174-97
    disc(x,y,depth**3*1.6+.23,near?'#c6ebff45':'#f1f5f4ae')
  }
  shape('#141d25','M-166 -118H166V-60Q0 -96 -166 -60Z M-166 104V28Q0 8 166 32V104Z')
  // Two worn wipers remain stationary, unlike the flakes behind them.
  line('#11171b',2.8,-90,26,-76,18,-16,13)
  line('#11171b',2.8,14,24,27,17,85,11)
  line('#69757a',.6,-77,17,-16,12)
  line('#69757a',.6,27,16,85,10)
  const mirror=-61+turn*13
  line('#111619',5,0,-94,0,mirror)
  c.save();c.translate(0,mirror);c.rotate(-.05+.078*turn)
  c.scale(1,.66+.34*turn)
  rect(-50,-18,100,36,'#0c1012')
  c.beginPath();c.rect(-47,-15,94,30);c.clip()
  rect(-47,-15,94,30,wash(-15,30,'#415861','#b3c1bf','#364850'))
  if(turn>0){
    const open=ease(7.84,8.35)-ease(11.98,12.24)
    const glance=-.68+1.31*ease(8.82,8.98)-.63*ease(10.03,10.15)
    eye(0,3+56*(1-turn),.46,open,glance,ease(10.5,11.88))
  }
  if(t>=12.24)rect(-47,-15,94,30,'#090d10')
  c.restore()
  shape('#0b1117','M-166 104V-39Q-166 -57 -149 -57H-103Q-83 -56 -83 -37V0Q-84 16 -113 16V35Q-38 37 -42 104Z M166 104V-43Q166 -58 148 -58H105Q80 -56 80 -37V0Q80 13 113 13V34Q43 38 40 104Z')
  shape('#637178','M-104 -55Q-83 -56 -83 -37V0Q-84 16 -113 16M105 -58Q80 -56 80 -37V0Q80 13 113 13',1.3)
  for(const s of [-1,1]){
    for(let i=0;i<2;i++)line('#4a5154',3,s*(102+18*i),12,s*(102+18*i),38)
    for(let i=0;i<8;i++){
      const y=-35+6*i
      line('#1c242c',.85,165*s,y,127*s,y+1,91*s,y)
    }
    for(let i=0;i<5;i++)line('#2a3237',1,34*s,39+i*4,51*s,39+i*4)
  }
  rect(-28,37,56,30,'#233038')
  c.font='bold 14px monospace';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=near?'#fb7955':'#e9dfc6';c.fillText('06:13',0,52)
  const shade=c.createRadialGradient(0,-7,42,0,-7,192)
  shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#000105bc')
  rect(-166,-118,332,222,shade)
  if(t>=14.62&&t<14.76){
    c.globalCompositeOperation='difference';rect(-166,-118,332,222,'#ded9c8')
    c.globalCompositeOperation='source-over'
  }
  // Pin and fold stay on top even during the negative exposure.
  line('#ddd6c931',2,-166,-78,-78,-82,166,-80)
  line('#211b1549',1,-166,-76,-78,-80,166,-78)
  line('#090a0d',5,-123,-119,-123,-97,-114,-92,-109,-97,-109,-120)
  line('#938370',3,-124,-119,-124,-98,-115,-93,-110,-98,-110,-120)
  line('#f2ebd5',.8,-125,-119,-125,-98,-116,-93,-111,-98)
  c.restore()
}
