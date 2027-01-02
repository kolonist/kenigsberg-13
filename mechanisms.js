'use strict'
// Inserts use the same metre scale, material library, hand rig and WebGL pass as
// the walk. Local zero is the working surface, positive Z faces the player.
const mechanisms=(()=>{
 const tau=2*Math.PI
 // A cue is fired once on crossing its time, never from a draw call.
 const scenes={
   winch:[2,[.13,'latch'],[.82,'relay']],
   church:[4.96,[.12,'key'],[.48,'latch'],[.95,'lidStop'],[1.1,'hinge',-.4,.67],[1.68,'leak',-.3,.4]],
   bunker:[2.24,[.08,'ceramic'],[.23,'relay13'],[.55,'lamp'],[.86,'lamp',0,.67],[1.04,'click'],[1.16,'hum'],[1.5,'lamp',0,.4]],
   lab:[2.56,[.09,'click'],[.26,'reel'],[1.16,'breath']],
   cellar:[3.81,[.89,'key'],[1.53,'winder'],[2.03,'latch'],[2.63,'door']],
   hospital:[3.69,[.34,'rustle'],[1.08,'ticket'],[1.42,'click'],[1.61,'click'],[1.82,'click'],[2.32,'latch'],[2.7,'door']],
   lace:[4.14,[.27,'rustle'],[1.38,'winder'],[2.19,'key'],[2.69,'duty']],
   wire:[4.3,[.6,'signal'],[1.54,'click'],[2.24,'ceramic'],[2.96,'ceramic']],
   ships:[5.58,[.67,'click'],[2.29,'glass'],[3.01,'key'],[3.67,'ship']],
   kite:[4.63,[.66,'winder'],[1.36,'rustle'],[1.91,'unfold'],[3.04,'click'],[3.42,'click'],[3.8,'click']],
   film:[7.06,[.14,'rustle',-.41,.46],[.72,'celluloid',.45],[1.53,'celluloid',-.27,.66],
     [2.41,'celluloid',.18,.54],[3.03,'shutter',0,.52],[3.1,'platform',-.33],[5.16,'breath',.19,.47]],
   line:[4.38,[.45,'dial'],[1.24,'click'],[1.89,'relay13'],[2.48,'breath']],
   berth:[4.43,[.6,'latch'],[1.23,'latch'],[1.62,'hinge'],[2.58,'lidStop'],[3.07,'paper']],
   redroom:[9.03,[.11,'paper',.24,.47],[.34,'bath',-.39],[1.12,'click',.54,.36],
     [1.58,'printDrop',.52],[3.23,'printDrop',-.54,.81],[4.86,'rustle',.13,.37],
     [5.96,'smallstep',.23,.42],[6.3,'smallstep',.37,.46],[6.64,'smallstep',.49,.4],
     [6.97,'smallstep',.63,.37],[7.22,'printDrop',.56],[7.32,'smallstep',.76,.22],
     [8.52,'click',.71,.66],[8.65,'bath',.54,.48]],
   service:[4.25,[.56,'interference'],[1.12,'click'],[1.56,'signal'],[2.15,'knock'],[2.46,'knock'],[3.04,'doorTap'],[3.38,'doorTap']],
   lecture:[4.05,[.32,'swing'],[1.13,'paper'],[1.89,'lidStop'],[2.62,'rustle'],[3.01,'unfold']],
   trains:[4.35,[.81,'key'],[1.4,'winder'],[2.03,'click'],[2.47,'ticket'],[3.01,'swing']],
   etude:[4.29,[.51,'winder'],[1.21,'rustle'],[2.02,'paper'],[2.69,'smallstep',-.5],[2.98,'smallstep'],[3.25,'smallstep',.5]],
   claimCheck:[16.4,[.12,'click'],[.32,'click'],[.52,'click'],[.72,'relay13'],[.91,'winder'],[1.52,'ticket'],[2.62,'rustle'],[3.43,'shutter',0,.35],
     [4.9,'squall',-.14,.51],[6.32,'hinge',.16],[7.89,'lidStop',.1,.37],[8.18,'hum',0,.5],
     [10.5,'click',-.46,.61],[10.86,'click',.46,.61],[11.22,'lamp',-.73,.7],[11.58,'lamp',.73,.7],
     [11.77,'breath'],[13.1,'snapRib',0,.95],[13.17,'interference',0,.46],[14.62,'shutter'],[14.81,'rustle']],
   loft:[4.8,[.34,'click'],[.67,'lamp'],[1.1,'lamp'],[1.49,'lamp'],[2.03,'tram'],[3.57,'bell']]
 }
 // Keep the longer hold for reading the notes and watching the print develop.
 const pace={cellar:.66,hospital:.69,lace:.72,wire:.76,ships:.74,kite:.85,line:.64,
   berth:.74,service:.73,lecture:.86,trains:.7,etude:.74,loft:.78}
 for(const [id,f] of Object.entries(pace)){
   const [length,...fx]=scenes[id]
   scenes[id]=[length*f,...fx.map(([at,...sound])=>[at*f,...sound])]
 }
 const labels=['КБ','6 А','РЕЗЕРВ','ОБР. СВЯЗЬ','ЧЁТНЫЕ','ПАЛАТА 13','ВИТЯЗЬ','АТС • 13',
   'КГЦ','КАНАЛ','ПРИЁМ','СЕТЬ','Ж','РЕЧНОЙ','ПЛ. 2','СЕВЕРНЫЙ','СЕМЬ МОСТОВ','НЕЧЁТНЫЕ','ПРОГРАММА','ЭПРОНОВСКАЯ',
   'ВКЛ','ТРОС','','ПУСК','06  13','ФЭД','13','КИЛЬКА','С МОРЯ','1','2','3']
 // Four small atlas layers for all inserts, independent of how often the
 // player changes rooms. Lettering is worn through to bare stock at the rims.
 function enamel(page){
   return atlas.art('insert-type-'+page,(c,w)=>{
     const rand=rng(613+page)
     for(let i=0;i<16;i++){
       c.save();c.translate(i%2*128,(i>>1)*32)
       c.fillStyle='#252928';c.fillRect(0,0,128,32)
       c.lineWidth=1.2;c.strokeStyle='#b79866';c.strokeRect(3,3,122,26)
       c.font='bold 20px Georgia, serif';c.textAlign='center';c.fillStyle='#f6dba7'
       c.fillText(labels[16*page+i],64,23,111)
       for(let j=0;j<320;j++){
         c.fillStyle=j%3?'#1a120c4d':'#d6a86f40'
         c.fillRect(rand()*125,rand()*31,rand()*2.9,.7)
       }
       c.restore()
     }
   })
 }
 function prints(){
   return atlas.art('insert-silver',(c,w)=>{
     const r=rng(613)
     for(let j=2;j<4;j++){
       c.save();c.translate(j%2*128,(j>>1)*128)
       c.beginPath();c.rect(0,0,128,128);c.clip()
       const rect=(x,y,b,h,k)=>{c.fillStyle=k;c.fillRect(x,y,b,h)}
       const pen=(d,k,l=1)=>{c.lineWidth=l;c.strokeStyle=k;c.stroke(new Path2D(d))}
       rect(0,0,128,128,'#e6cc97')
       for(let i=0;i<9;i++)rect(0,16+13*i,128,.7,'#8e987d')
       rect(14,0,.8,128,'#aa634a')
       c.save();c.rotate(-.05);c.transform(1,0,-.17,1,0,0)
       c.fillStyle='#39352d';c.font='italic 13px Georgia, serif'
       const lines=j===2?['Мы с дедушкой','пошли с разных','берегов.','Посередине','мы встретились.','Так считается?']:['Получила.','На третьем этаже','теперь все просят','сказку.','Дальше будем','читать дома.']
       lines.forEach((v,i)=>c.fillText(v,21+i*1.6,31+i*13,91));c.restore()
       pen('M57 115 Q77 93 98 105 Q82 108 88 102 L109 110','#443634',1.8)
       for(let i=0;i<4100;i++)rect(r()*128,r()*128,r()*2,1,i%2?'#251d1327':'#ffe6c129')
       c.restore()
     }
   })
 }
 const brass=0xcb9b55,edge=0xe9c889,iron=0x657270,black=0x171817,cream=0xead8ac,red=0xa73622,teal=0x426263
 const dialColours=[0xba4233,0x35699c,0x346440,0xe4b94f,0x986187]
 function draw(m,q){
   const {kind,duration,data}=q,t=q.t/(pace[kind]||1)
   const rand=rng(613),u=q.t/duration
   const ease=(a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
   const beat=(a,b,c,d)=>ease(a,b)-ease(c,d)
   const arc=(a,b)=>sin(PI*ease(a,b))
   const pos=(x,y,z,r,a)=>[x+r*cos(a),y+r*sin(a),z]
   const box=(x,y,z,w,h,d,k,mat=307,r=.006)=>m.cushion(x,y,z,w,h,d,k,r,mat)
   const rod=(a,b,w,k,mat=307)=>m.beam(a,b,w,k,mat===320?23:mat===307?0:mat)
   const pts=(list,w,k,mat)=>{for(let i=1;i<list.length;i++)rod(list[i-1],list[i],w,k,mat)}
   const polar=(x,y,z,r,a,b,n,w,k,mat=320)=>pts(Array.from({length:n+1},(_,i)=>pos(x,y,z,r,mix(a,b,i/n))),w,k,mat)
   const ring=(x,y,z,r,w,k,mat=320)=>polar(x,y,z,r,0,tau,44,w,k,mat)
   // Turned profiles in the plane of the panel. Keep specular normals across
   // the rolled rim, flat caps and the knurled edge.
   function disc(x,y,z,r,d,k,mat=320,n=40){
     const lip=min(d*.29,r*.13,.004),profile=[[r-lip,0],[r,lip],[r,d-lip],[r-lip,d]]
     const at=(i,j)=>pos(x,y,z+profile[j][1],profile[j][0],tau*i/n)
     for(let i=0;i<n;i++){
       for(let j=0;j<3;j++){
         for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
           const f=tau*(i+a)/n,g=j===1?0:j===2?.79:-.79
           m.smooth(at(i+a,j+b),[cos(f)*cos(g),sin(f)*cos(g),sin(g)],k,mat)
         }
       }
       for(const p of [at(i,3),at(i+1,3),[x,y,z+d]])m.smooth(p,[0,0,1],k,mat)
     }
   }
   function screw(x,y,z,r=.007){
     disc(x,y,z,r,.004,0x978568,320,12)
     const a=rand()*PI
     rod(pos(x,y,z+.004,r*.68,a),pos(x,y,z+.004,r*.68,a+PI),.0014,black)
   }
   function panel(x,y,z,w,h,k,mat=307){
     box(x,y,z-.033,w,h,.064,0x251e19,307,.017)
     box(x,y,z,w-.009,h-.009,.014,k,mat,.012)
     for(const a of [-1,1]){
       for(const b of [-1,1])screw(x+a*(w/2-.022),y+b*(h/2-.022),z+.007)
       box(x,y+a*(h/2-.011),z+.006,w-.047,.0025,.0029,brass,320)
     }
     for(let i=0;i<47;i++){
       const a=rand()-.5,b=rand()>.5?1:-1
       m.box(x+a*(w-.045),y+b*(h/2-.009-rand()**2*.028),z+.0074,.001+rand()**3*.017,.0006+rand()*.0015,.0006,i%2?0xa57c54:0x352a21)
     }
   }
   function tile(x,y,z,w,h,id,col=0xffffff,photo=false){
     const layer=photo?prints():enamel(id>>4),n=photo?2:8
     for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
       m.point([x+(a-.5)*w,y+(.5-b)*h,z],col,layer,(id%2+.013+a*.974)/2,((id>>1)%n+.035+b*.93)/n)
   }
   function tag(x,y,z,w,i){
     box(x,y,z,w+.008,w*.27+.007,.006,brass,320,.003)
     tile(x,y,z+.0033,w,w*.27,i)
   }
   function lamp(x,y,z,on,c=0xffac44,r=.012){
     disc(x,y,z,r*1.48,.011,black)
     disc(x,y,z+.011,r,.006,on?c:0x492c21,on?-1:322)
     if(on)m.glow(x,y,z+.021,r*2.7,c)
   }
   const hands=[]
   function grip(x,y,z,weight,s=1,curl=.41,roll=0){
     if(weight<=0)return
     const retreat=1-weight
     const p=[x+s*.46*retreat,y-.53*retreat,z+.04*retreat]
     const a=roll-.53
     const wrist=kind==='film'?[p[0]+s*.105*cos(a),p[1]+.105*sin(a),p[2]-.001]:
       [p[0]+s*.103*cos(a),p[1]+.103*sin(a),p[2]+.066]
     const local=([x,y,z])=>[x,y+1.23,z-.59]
     hands.push([s,{weight:1,curl,wrist:local(wrist),target:local(p),
       elbow:local([wrist[0]+s*.116,wrist[1]-.127,wrist[2]+.187]),
       back:kind==='film'?[0,0,-1]:[-.3*s*cos(a),-.3*sin(a),1],pole:[s,-.79,.32],
       sleeve:local([wrist[0]+s*.44,wrist[1]-.364,wrist[2]+(kind==='lecture'?.91:.486)])}])
   }
   function knob(x,y,z,r,a,colour=black){
     disc(x,y,z,r*1.32,.014,0x161311)
     disc(x,y,z+.014,r*1.16,.009,brass)
     disc(x,y,z+.023,r,.042,colour,322)
     for(let i=0;i<36;i++){
       const A=tau*i/36+a
       rod(pos(x,y,z+.027,r,A),pos(x,y,z+.06,r,A),r*.049,0x493f33)
     }
     disc(x,y,z+.064,r*.83,.004,0x342f27)
     rod(pos(x,y,z+.069,r*.42,a),pos(x,y,z+.069,r*.81,a),.004,cream)
   }
   function paper(x,y,z,w,h,id,k=0xf5e4bd){
     box(x,y,z,w,h,.004,k,308,.001)
     tile(x,y,z+.0022,w*.94,h*.94,id,k,true)
   }
   let contact
   let eye=[.089-.156*u,.071-.042*u,.78-.056*u],aim=[0,0,.025],fov=1.96
   let warm=0xffc18c,cool=0x9ac4dc
   const lights=[]
   m.at()
   if(kind==='claimCheck'){
     const lift=ease(2.62,3.54),feed=.46*ease(.91,1.44)+.54*ease(1.52,2.22)
     const study=ease(3.92,6.42)-ease(14.63,15.46)
     const recoil=ease(13.1,13.23)-ease(13.23,13.97)
     const tremor=(.0011+.003*recoil)*study
     const start=clamp(t/4.35)
     // Keep the lens normal to the tilted sheet. After the shutter closes,
     // the hand recoils and the ordinary, unexposed receipt is visible again.
     eye=[mix(.06-.065*start,0,study),mix(.11-.12*start,.013,study),mix(.83-.16*start,.49,study)]
     aim=[0,mix(.058-.12*ease(.9,2.2)+.066*lift,-.027,study),mix(.03+.18*lift,.283,study)]
     // First leave the number in shot. Close in as the mirror turns.
     fov=1.96+(.48+.83*ease(6.32,8.48))*study
     box(0,0,-.17,3,2,.22,0x1d2829,317)
     panel(0,.02,0,.81,.94,0x29544b,317)
     const route=returnTrip.route()
     for(const j of route.keys())lamp((j-1.5)*.064,.247,.009,t>=.12+.2*j)
     for(let i=0;i<18;i++){
       const x=(i%9-4)*.078,y=i<9?.148:.065
       disc(x,y,.008,.035,.017,brass,320,18)
       disc(x,y,.025,.029,.012,black,307,18)
       const a=route.indexOf(i+1)
       if(a>=0&&t>=.12+.2*a)disc(x,y,.037,.021,.002,0xf2ba60,-1,18)
     }
     box(0,-.037,.023,.47,.091,.03,iron,317)
     box(0,-.041,.039,.398,.028,.008,black)
     for(const s of [-1,1])screw(s*.215,-.04,.04)
     box(0,-.067,.049,.411,.009,.021,brass,320)
     if(feed>0){
       // Feed the lower edge first, revealing the same print that goes in the bag.
       const layer=atlas.paper('claimCheck'),w=.201,h=w*1.5
       const drop=ease(14.63,14.89)-ease(14.89,15.82)
       const top=-.043-.036*sin(PI*lift)+.188*lift-.012*recoil-.059*drop+tremor*cos(8*t)
       const z=.051+.195*lift-.013*recoil-.061*drop
       const x=tremor*(sin(t*12)+.44*sin(t*33))+.014*drop
       for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]])
         m.point([x+(a-.5)*w,top-b*h*feed,z+b*.064*feed],0xfff5df,layer,a,1-feed+b*feed)
       grip(x+w*.47,top-h*feed+.048,z+.059,ease(2.15,2.62),1,.59)
       if(t>=3.65&&t<15.65){
         // Same pin, rotation and crop as the paper master. Offset the
         // emulsion half a millimetre towards the lens to avoid z fighting.
         const corner=(u,v)=>{
           const a=-.046,U=(212+u*cos(a)-v*sin(a))/420,V=(369+u*sin(a)+v*cos(a))/630
           return [x+(U-.5)*w,top-V*h,z+V*.064+.0005]
         }
         const index=t<4.9||t>=14.76?0:floor(t*24)
         return {...view(),exposure:{index,corners:[...corner(-166,-118),...corner(166,-118),...corner(-166,104)]}}
       }
     }
     return view()
   }
   // Match the miniature to the same hull and cabin pitch as the quay.
   if(kind==='ships'&&t>=3.55){
     oceanLiner(m)
     m.flat(0,.14,0,180,180,0x132839,10)
     m.box(0,12,-31,160,63,.1,0x172733,0)
     for(let j=0;j<5;j++){
       if(t<3.69+j*.216)continue
       const x=4.26+j*1.21
       m.box(x,9.533,3.163,.742,.715,.026,0xffce73,-1)
       m.glow(x,9.53,3.24,1.27,0xff9a34)
       for(let i=0;i<14;i++)m.flat(x+.18*sin(6*t+i),.16,6+i*.34,.11+rand()*.63,.04,0xc7995b,-1)
     }
     for(let i=0;i<260;i++)m.box(rand()*52-17,(rand()*23-t*2+30)%23,rand()*16+6,.031,.067,.028,0xdee6ea)
     return {distant:true,eye:[19-u*6,5.3,25],aim:[8,7.37,0],fov:1.66,lights:[[6,13,9,24,0x8db6de],[21,3.1,8,11,0xf5c38b]]}
   }
   const vault=kind==='cellar',ward=kind==='hospital',stage=kind==='etude'
   const photo=kind==='film',metal=['lab','line','service','wire'].includes(kind)
   const shelf=vault||ward||metal||photo
   box(0,0,-.33,3,3,.12,shelf?0x302d28:0x39211b)
   if(vault||ward){
     const w=ward?.145:.239,h=ward?.146:.087
     for(let j=-7;j<=7;j++)for(let i=-6;i<=6;i++){
       const x=(i+(vault&&j%2?.5:0))*w
       m.box(x,j*h,-.232,w-.004,h-.004,.071+rand()*.007,tint(ward?(j===-2?0x386455:0x9ea797):0x8b5640,.62+.35*rand()),ward?11:7)
     }
     box(0,0,-.149,.722,2,.122,ward?0x496a66:0x33231b,ward?317:307)
     for(const a of [-1,1])box(a*.36,0,-.084,.019,2,.024,iron,317)
     cool=ward?0x90f4df:0x7890b7
   }else if(stage){
     for(let j=-20;j<=20;j++)m.cone(j*.063,-1,-.162,.044,.043,2,j%2?0x722127:0x501b27,16,13)
     for(let s of [-1,1])for(let i=0;i<3;i++)rod([s*(.321+.039*i),-.27,-.054],[s*(.44+i*.041),.34,-.062],.008,brass)
   }else if(photo){
     for(let j=-4;j<=4;j++)box(.18*j,0,-.17,.179,2,.084,0x382820,308)
     panel(0,0,-.066,.849,.498,0x3e4340,317)
     box(0,0,-.049,.77,.431,.022,0x130f0f)
     m.box(0,0,-.031,.752,.414,.021,0xffefd7,-1)
     for(const s of [-1,1]){
       for(let j=-18;j<=18;j++)m.box(.019*j,s*.209,-.018,.001,j%5?.005:.012,.003,brass)
       for(let j=-6;j<=6;j++)box(s*.4,j*.024,-.056,.024,.004,.004,black)
       rod([s*.431,-.21,-.076],[s*.431,.21,-.076],.008,iron,320)
     }
     lamp(-.399,.183,-.057,true,0xff4a16,.008)
     tag(.281,.23,-.054,.086,25)
   }else if(metal){
     for(let j=-3;j<=3;j++){
       box(j*.336,0,-.223,.332,2,.093,0x344442,317)
       for(const y of [-.21,.213])screw(j*.336+.137,y,-.176)
       for(let i=0;i<8;i++)m.box(j*.336,.172-.018*i,-.174,.182,.008,.004,0x171815)
     }
     for(const a of [-1,1])for(let i=0;i<4;i++){
       const x=a*(.44+i*.022)
       pts([[x,1,-.087],[x,.041*i,-.087],[x-a*.125,-.163+.021*i,-.081],[0,-.183+.021*i,-.075]],.011,i===1?0x6a3927:black)
     }
   }else{
     const z=kind==='lecture'?-.311:-.216
     for(let j=-5;j<=5;j++){
       box(j*.214,0,z,.212,2.4,.09,j%2?0x593e32:0x654332,307)
       for(const a of [-1,1])screw(j*.214,a*.235,z+.048)
     }
   }
   box(0,-.306,.126,2.7,.085,2,shelf?0x48433a:0x674331)
   box(0,-.246,-.15,2.3,.048,.036,0x382921)
   if(kind==='lab'){
     const run=ease(.13,.6),spin=run*(t-.13)*5.1
     eye=[-.11+.2*u,.12-.084*u,.824];aim=[0,0,.079]
     panel(0,0,-.022,.78,.484,0x606b63,317)
     tag(.005,.184,0,.17,3)
     for(let s of [-1,1]){
       const x=.162*s,z=.069
       disc(x,.028,0,.155,.018,black)
       placeModel(m,'reel',x,.028,z,.288,t,spin,PI/2)
       disc(x,.028,.024,.013,.099,brass)
       for(let j=0;j<3;j++)rod(pos(x,.028,z+.03,.009,j*tau/3+spin),pos(x,.028,z+.03,.029,j*tau/3+spin),.005,brass,320)
       disc(x,-.161,0,.023,.093,0x353330)
       disc(x,-.161,.094,.017,.006,iron)
     }
     const slack=.071*(1-run)
     pts([[-.293,-.009,.069],[-.182,-.168,.069],[-.162,-.178,.069],[.008,-.178-slack,.069],[.162,-.178,.069],[.182,-.168,.069],[.297,-.013,.069]],.006,0x34221c)
     box(0,-.142,.022,.122,.071,.078,black)
     for(let i=-2;i<=2;i++)box(i*.028,-.203,.048,.023,.046,.039,i===2?red:cream,322)
     lamp(.329,.174,.008,run>0,0xff5b34)
     for(let i=0;i<9;i++)lamp(-.066+i*.016,.122,.009,i<2+run*(4+2*sin(12*t)),i>6?0xff5421:0x9ed67a,.004)
   }
   else if(kind==='cellar'||kind==='hospital'){
     const vault=kind==='cellar',bolt=ease(2.04,2.77),push=ease(.31,1.14),turn=ease(1.13,1.93)
     eye=[-.16+.23*u,.01+.13*u,.75];aim=[0,0,.048]
     panel(0,.01,-.014,.644,.44,vault?0x684730:0x96a293,vault?317:322)
     box(.25-.287*bolt,.004,.03,.44,.034,.033,iron,317)
     for(const s of [-1,1])box(s*.159,.006,.052,.045,.086,.049,0x382f28,317)
     if(vault){
       for(let j=0;j<3;j++){
         const x=(j-1)*.142
         disc(x,.133,.003,.052,.025,black)
         disc(x,.133,.029,.045,.016,brass,317)
         if(j===0)for(let a=-1;a<=1;a++){
           const p=[]
           for(let i=0;i<24;i++)p.push([x-.031+i*.0027,.133+a*.013+.006*sin(i*.49),.046])
           pts(p,.003,black)
         }
         if(j===1){
           pts([[-.026,.117,.048],[-.016,.126,.048],[-.014,.148,.048],[0,.157,.048],[.014,.148,.048],[.016,.126,.048],[.026,.117,.048],[-.026,.117,.048]],.004,black)
           disc(0,.108,.046,.006,.004,black)
         }
         if(j===2){
           for(let s of [-1,1])pts(Array.from({length:18},(_,i)=>[x-.033+i*.0039,.133+s*.018*sin(i*PI/17),.047]),.003,black)
           disc(x,.133,.047,.01,.004,black)
         }
       }
       disc(0,-.078,.024,.079,.047,black)
       const z=.2-.113*push,ang=PI*(.51-.56*turn)
       knob(0,-.075,z-.04,.055,ang)
       tag(0,-.075,z+.03,.053,0)
       grip(...pos(0,-.075,z+.041,.038,ang),1-ease(1.93,2.41),1,.55,-turn)
     }else{
       tag(0,.176,.007,.123,5)
       for(let j=0;j<3;j++){
         const x=(j-1)*.104,a=(j%2?-1:1)*ease(.42+j*.105,1.39+j*.215)*1.57
         disc(x,.093,.017,.041,.013,brass,317)
         for(let i=0;i<14;i++){
           const k=a+i*tau/14
           rod(pos(x,.093,.022,.038,k),pos(x,.093,.022,.051,k),.012,brass,320)
         }
         disc(x,.093,.032,.028,.009,black)
         rod(pos(x,.093,.044,0,a),pos(x,.093,.044,.024,a),.004,cream)
         screw(x,.093,.045)
         lamp(x,.02,.059,t>1.41+.2*j,0x9bebb7,.007)
       }
       const y=-.213+.121*push
       box(0,y,.054,.194,.184,.004,cream,308)
       for(let j=0;j<3;j++)for(let i=0;i<[2,1,3][j];i++)disc((j-1)*.045,y-.055+i*.024,.057,.007,.002,black,307,12)
       box(0,-.046,.059,.257,.027,.035,0x24292a)
       box(0,.011,.078,.213,.088,.012,iron,317)
       grip(.064,y-.062,.061,1-ease(1.07,1.64))
     }
     if(bolt>.04)m.glow(.39,.014,.028,bolt*.43,0xffd497)
   }else if(kind==='wire'||kind==='service'){
     const scope=kind==='wire',tune=ease(.46,1.56)
     eye=[.16-.266*u,.12-.11*u,.75]
     panel(0,.027,-.062,.744,.377,0x603e28)
     panel(0,.03,.018,.699,.333,scope?0x475043:0x2e413e,317)
     for(let i=0;i<2;i++){
       const y=.097-.141*i
       knob(.237,y,.032,.042,1.57+(scope?i:1-i)*(1-tune)*1.92)
       tag(.237,y-.079,.032,.089,i?8:9)
     }
     const y=scope?-.044:.097
     grip(.251,y,.108,beat(.03,.46,1.55,2.21),1,.55,1.04*(1-tune))
     if(scope){
       box(-.085,.038,.045,.403,.223,.053,0x222522,322,.025)
       box(-.085,.038,.072,.362,.187,.008,0x112f24,322)
       for(let j=-8;j<9;j++)m.box(-.085+j*.021,.038,.077,.0008,.174,.001,0x4c755c)
       for(let j=-4;j<5;j++)m.box(-.085,.038+j*.021,.077,.346,.0008,.001,0x4c755c)
       for(let line of [0,1]){
         let last
         for(let i=0;i<190;i++){
           const f=i/189,p=[-.253+f*.336,.038+.061*sin(tau*(f*4+(line?.37*(1-tune):0))),.078+.002*line]
           if(i&&(line||i%6<3))m.beam(last,p,.0023,line?0x7affbb:0xe6b46f,-1)
           last=p
         }
       }
       const lift=ease(2.18,3.38),x=-.126-.139*lift
       placeModel(m,'wire',-.116,-.202,.124,.119,t,0,PI/2)
       const base=-.234+.14*lift
       for(const [h,a,b,d,k] of [[0,.042,.044,.008,cream],[.008,.044,.059,.034,0xb5ab94],[.042,.059,.065,.067,0xbdb7a1],[.109,.065,.067,.004,brass],[.113,.067,.067,.004,cream]])
         m.cone(x,base+h,.119,a,b,d,k,42)
       for(let j=0;j<11;j++)m.cone(x+.014*cos(j*.57),base+.086,.182,.003,.003,.004,0x365679,9)
       m.cone(x,-.118+.14*lift,.119,.059,.059,.003,0x552d16,40)
       ring(x-.066,-.174+.14*lift,.12,.034,.009,cream,322)
       grip(x-.085,-.177+.14*lift,.128,beat(1.54,2.19,3.68,4.27),-1)
       lights.push([-.082,.037,.184,.62,0x6cb893])
     }else{
       tag(-.094,.157,.032,.117,10)
       box(-.08,.087,.045,.399,.091,.026,0x1f211f)
       box(-.08,.087,.06,.366,.067,.007,cream,322)
       for(let i=0;i<=52;i++)m.box(-.239+i*.0061,.082,.065,.001,i%4?.013:.037,.002,black)
       const x=.063-.243*tune
       box(x,.086,.07,.004,.059,.004,red)
       for(let i=0;i<6;i++)box(-.081,-.009-.016*i,.041,.374,.009,.018,black)
       lamp(.146,.113,.034,t>1.4,0xff8948)
       if(tune===1)lights.push([x,.11,.142,.54,0xffb255])
     }
   }else if(kind==='lace'){
     const pull=ease(.35,1.82),fall=ease(1.73,2.28)
     eye=[-.12+.203*u,.105,.679];aim=[0,0,.044];fov=1.77
     const A=[-.067,.019,.012]
     disc(...A,.212,.018,0xd3b88a,308,80)
     for(let i=-23;i<=23;i++){
       const d=.0088*i,h=Math.sqrt(.212**2-d*d)
       m.box(A[0]+d,A[1],.031,.0006,h*2,.0006,0x967954)
       m.box(A[0],A[1]+d,.031,h*2,.0006,.0006,0xead6ac)
     }
     for(const r of [.216,.227])ring(A[0],A[1],.033,r,.011,0x9f6133,307)
     box(A[0],.245,.04,.063,.021,.027,brass,320);screw(A[0],.245,.055)
     const pins=[[-.208,.09],[.074,-.068],[-.067,-.023],[.074,.09],[-.208,-.068]].map(([x,y])=>[x,y,.039])
     const path=data.path,tip=[.074+.15*pull,.09+.025*pull,.068+.119*pull]
     for(let i=1;i<path.length;i++){
       const a=pins[path[i-1]],b=pins[path[i]]
       const list=[]
       for(let j=0;j<=16;j++){
         const f=j/16
         list.push([mix(a[0],b[0],f),mix(a[1],b[1],f)-(i===7?.046*(1-pull)*sin(PI*f):0),.04+.001*sin(f*24)])
       }
       pts(list,.0038,red)
     }
     for(const p of pins)disc(...p,.008,.01,brass,320,16)
     rod(pins[3],tip,.0024,red);rod(tip,[tip[0]+.046,tip[1]+.018,tip[2]+.012],.0024,cream,320)
     grip(...tip,1-ease(1.74,2.31),1,.41)
     const x=-.135+.182*fall,y=-.083-.108*fall+.021*arc(2.28,2.6)
     placeModel(m,'lace',x,y,.069+.06*fall,.155,t,.28-.56*fall,PI/2)
     grip(x-.052,y,.131,beat(1.69,2.28,3.61,4.11),-1)
   }else if(kind==='ships'){
     const lit=ease(.33,.96),fall=ease(1.86,2.99)
     eye=[-.12+.223*u,.074+.06*u,.83-.13*u]
     panel(0,-.164,-.016,.766,.169,0x543224)
     for(let i=-2;i<=2;i++){
       const x=.103*i,k=data.switch===i+2,a=k?lit:1
       disc(x,-.155,.01,.029,.023,brass,317)
       rod([x,-.155,.032],[x,-.183+.061*a,.062],.012,iron,320)
       disc(x,-.183+.061*a,.054,.013,.024,black)
       if(k)grip(x,-.183+.061*a,.078,beat(.06,.48,1.23,1.72))
     }
     // Copper rigging, timber spars and highlights along the glass bottle.
     for(const s of [-1,1]){
       rod([s*.212,.008,.021],[s*.212,.195,.021],.006,brass)
       for(let j=0;j<4;j++)rod([s*.21,.19-j*.013,.023],[s*(.035+j*.069),.008,.026],.0016,cream)
       pts([[-.3,.055+s*.14,.072],[.198,.055+s*.14,.072],[.321,.055+s*.054,.073],[.461,.055+s*.054,.073]],.004,0x95b6ab,321)
     }
     polar(-.295,.055,.073,.14,PI/2,1.5*PI,31,.004,0xc0e1e2,321)
     box(0,.059,0,.284,.071,.073,cream)
     box(0,.111,0,.156,.041,.046,cream)
     for(let i=-3;i<=3;i++)box(i*.033,.07,.039,.023,.02,.005,black)
     box(0,.144,0,.04,.056,.031,red)
     box(0,.178,0,.044,.017,.036,black)
     box(0,-.013,.018,.556,.083,.05,0x202827)
     for(const s of [-1,1])m.tri([s*.272,-.056,.042],[s*.272,.032,.042],[s*.346,.032,.042],0x2d3536)
     box(0,-.051,.045,.561,.017,.006,red)
     for(let j=0;j<5;j++)lamp((j-2)*.08,-.008,.045,t<1.86&&(lit>.43||!!(data.mask&1<<j)),0xffcf6c,.016)
     // The tin sailor lifts his cap just before the cabins go dark.
     const salute=beat(.87,1.55,1.77,2.34)
     box(.156,.057,.032,.019,.036,.014,0x244566)
     disc(.156,.084,.032,.009,.009,brass)
     box(.156+.019*salute,.095+.019*salute,.042,.026,.008,.019,cream)
     pts([[.164,.069,.038],[.182,.074,.038],[.16+.021*salute,.093+.016*salute,.041]],.005,cream)
     tag(.002,-.215,.008,.121,6)
     if(fall){
       const x=.381-.34*fall,y=.018-.184*fall+.068*sin(PI*fall)
       placeModel(m,'ships',x,y,.105+.06*fall,.103,t,4*(1-fall),PI/2)
       grip(x+.046,y,.173,beat(2.27,2.96,3.68,4.11))
     }
   }else if(kind==='kite'){
     panel(0,.02,-.067,.703,.404,0x1b2b39)
     for(let i=0;i<8;i++){
       const x=(i-3.5)*.083,h=.126+rand()*.094
       box(x,-.173+h/2,-.038,.077,h,.023,0x1c232a)
       for(let j=0;j<4;j++)for(let k of [-1,1]){
         const on=rand()<.16
         m.box(x+.015*k,h-.199-.032*j,-.024,.015,.021,.002,on?0xffc475:0x0d1418,on?-1:0)
       }
     }
     for(let j=0;j<73;j++)m.box(rand()*.642-.321,.18-((rand()*.34+t*.087)%.34),-.016,.002,.003,.002,cream,-1)
     const fly=ease(0,1.39),x=-.212+.447*fly,y=.064+.047*sin(PI*fly)
     const tug=.023*(arc(3,3.2)+arc(3.38,3.58)+arc(3.76,3.96))
     const tail=[-.188,-.148+tug,.157]
     for(let j of [-1,1])m.tri([x,y+.093,0],[x+j*.067,y+.017,0],[x,y-.091,0],j<0?cream:red)
     pts([[x,y,0],[x-.06,y-.09,.038],tail],.0024,0x96bdda)
     placeModel(m,'kite',tail[0],tail[1],tail[2],.171,t,.86*(1-fly),PI/2)
     grip(tail[0]-.053,tail[1],tail[2],1,-1)
     const take=ease(1.2,2.43)
     if(take){
       paper(.27-.198*take,.07-.081*take,.08+.122*take,.19*take,.191*take,3)
       grip(.27-.109*take,.071-.084*take,.212,take)
     }
   }

   else if(kind==='film'){
     const slide=ease(.66,2.38),trim=ease(2.42,3.06),push=ease(1.48,5.19)
     const reveal=ease(3.07,5.04),bend=1-ease(.8,2.84)
     const hold=ease(3.07,3.34),breath=.002*sin(t*3.1)
     const sheets=[]
     contact={sheets,bend,reveal,reverse:data.path?.[0]===4}
     warm=0xffdcb3;cool=0xd4e7fc
     for(const side of [-1,1]){
       const left=side<0
       const x=side*((left?.164:.169)*(1-slide)+.004*(1-trim))+.002*sin(2*t)
       const y=(left?-.012:.015)*(1-trim)+side*.009*arc(.84,2.3)+breath
       const a=side*(.071*(1-slide)-.018*(1-trim))+.006*sin(2.37*t)
       const z=.059+(left?0:.002+.033*bend)+.018*bend+.003*hold
       sheets.push([x,y,z,a])
       const dx=side*.126,dy=left?-.064:-.048
       grip(x+dx*cos(a)-dy*sin(a),y+dy*cos(a)+dx*sin(a),z-.023,1,side,.062,.23)
     }
     eye=[.026*(1-push),.043*(1-push)+.005,.602-.263*push]
     aim=[0,breath*.6,.064];fov=1.96+.31*push
   }else if(kind==='berth'){
     const left=ease(.26,.64),right=ease(.87,1.26),open=ease(1.48,2.61)
     const a=1.68*open
     // The lining, studs, straps and clasps move about the same rear hinge.
     eye=[-.17+.306*u,.543+.096*open,.624-.264*open];aim=[0,-.093,.055];fov=1.87+.34*open
     box(0,-.207,0,.684,.09,.44,0x214259,308,.019)
     for(const side of [-1,1]){
       box(side*.326,-.148,0,.032,.105,.438,0x214259,308)
       box(0,-.147,.204*side,.661,.119,.034,0x26485a,308)
       box(side*.236,-.14,.229,.064,.043,.012,brass,317)
     }
     box(0,-.151,0,.616,.012,.386,0xa78369,308)
     for(let j=0;j<2;j++){
       const x=-.19+.343*j
       box(x,-.139,.098,.153,.004,.079,cream,308)
       m.flat(x,-.136,.098,.148,.072,0x985e43)
       m.flat(x,-.135,.098,.144,.068,0xe3c798)
       for(let k=0;k<6;k++)m.flat(x-.017,-.134,.075+.009*k,k%3?.075:.088,.002,0x583f30)
       for(let i=-3;i<=3;i++)m.flat(x-.054,-.133,.098+.009*i,.004,.004,0x472818)
       if(j){
         for(let a=-1;a<=2;a++)m.cone(x+.036+.009*a,-.133,.088+.004*(a-.5)**2,.004,.004,.002,0x52342a,10)
         m.cone(x+.041,-.133,.104,.012,.012,.002,0x50342b,12)
       }else m.flat(x+.044,-.134,.098,.027,.039,0xad5443)
     }
     let last
     for(let j=0;j<24;j++){
       const p=[-.267+.023*j,-.131,-.041+.042*sin(j*.36)]
       if(j)rod(last,p,.035,0x316592)
       if(j===5||j===16){
         const x=p[0],z=p[2]
         for(const s of [-1,1])rod([x+s*.015,-.101,z-.05],[x+s*.015,-.101,z+.05],.004,brass)
         for(let i=-4;i<=4;i++)box(x,-.107,z+i*.011,.034,.005,.009,0xbb7444)
       }
       last=p
     }
     box(.015,-.104,-.041,.124,.021,.054,cream)
     box(.015,-.091,-.041,.092,.008,.035,0xac3b2b)
     for(let i=-2;i<=2;i++)m.cone(.015+.018*i,-.087,-.041,.006,.006,.003,0x2e362f,16)
     m.cone(.015,-.083,-.041,.007,.007,.004,0xb87b4b,18)
     for(const a of [-1,1])m.tri([.015+a*.002,-.078,-.044],[.015+a*.008,-.078,-.051],[.015+a*.007,-.078,-.04],0xbc7749)
     const pivot=(x,y,z)=>[x,-.087+y*cos(a)+(z+.21)*sin(a),-.21+(z+.21)*cos(a)-y*sin(a)]
     const start=m.used
     box(0,.038,0,.687,.076,.443,0x254967,308,.024)
     box(0,-.002,0,.642,.012,.404,0x89654d,308)
     for(const s of [-1,1]){
       box(s*.234,.079,0,.042,.008,.437,0x693e29,307)
       for(let i=-6;i<7;i++)screw(s*.234+.006*i,.04,.222,.003)
       box(s*.233,.016,.224,.056,.058,.017,brass,317)
       box(s*.233,.007+.039*(s<0?left:right),.239,.031,.042,.009,edge,320)
       for(let h of [-1,1])box(s*.317,.046,h*.195,.051,.082,.046,0x997348,317,.01)
     }
     box(0,.019,.251,.161,.026,.035,0x412b20)
     for(let s of [-1,1])box(s*.079,.023,.24,.019,.024,.051,brass,320)
     tag(.109,.041,.225,.06,12)
     const mesh=m.v
     for(let i=start;i<mesh.length;i+=9){
       const p=pivot(mesh[i],mesh[i+1],mesh[i+2])
       mesh[i+1]=p[1];mesh[i+2]=p[2]
       const mat=Math.round(mesh[i+8])
       if(mat>=300){
         const y=mesh[i+7],z=(mesh[i+8]-mat)/.4
         mesh[i+7]=y*cos(a)+z*sin(a);mesh[i+8]=mat+.4*(z*cos(a)-y*sin(a))
       }
     }
     grip(...pivot(-.233,.007+.039*left,.242),beat(0,.27,.68,1.04),-1)
     grip(...pivot(.233,.007+.039*right,.242),beat(.41,.86,2.45,2.83))
   }else if(kind==='lecture'){
     const travel=.234,slide=travel*beat(.16,.82,1.47,1.96),drop=ease(.86,1.38),note=ease(2.14,3.01)
     const lean=beat(.16,.93,1.47,2.14)
     eye=[.16-.266*u,.33+.15*lean-.21*note,.83-.136*note]
     aim=[.105*lean,0,.025+slide*.5]
     // Leave the drawer bays open all the way to the back of the cabinet.
     panel(0,.14,-.048,.743,.226,0x794731)
     box(0,-.177,-.143,.744,.043,.218,0x593321)
     for(const i of [-1,0,1])box(i*.349,-.065,-.143,.035,.186,.218,0x623923)
     for(const s of [-1,1]){
       const z=s===1?slide:0
       box(.174*s,-.067,-.257,.314,.181,.012,0x1f1916)
       box(.174*s,-.132,z-.138,.288,.012,.214,0x62402a)
       for(const i of [-1,1])box(.174*s+i*.138,-.068,z-.138,.012,.116,.214,0x925c37)
       box(.174*s,-.068,z-.239,.264,.116,.012,0x78462c)
       box(.174*s,-.067,z,.308,.162,.062,0x935835)
       box(.174*s,-.067,z+.036,.284,.138,.012,0x573321)
       box(.174*s,-.073,z+.048,.261,.133,.013,0x874c29)
       for(let i of [-1,1])screw(.174*s+i*.088,-.098,z+.057)
       box(.174*s,-.098,z+.069,.128,.021,.031,brass,317)
       box(.174*s,-.128,z+.055,.197,.01,.004,black,307,.001)
       tag(.174*s,-.033,z+.058,.165,s===1?17:4)
     }
     // Release above the rim. Once seated, even the brass title plate
     // stays behind the moving front, with the cover resting on the base.
     const x=mix(-.21,.174,ease(.08,.95)),y=mix(.143,-.095,drop)
     const bookZ=(t<.82?travel:slide)-.132
     box(x,y,bookZ,.215,.062,.14,0x31534a,308)
     box(x,y,bookZ+.068,.207,.039,.008,cream,308)
     for(let j=0;j<5;j++)m.box(x,y-.014+.007*j,bookZ+.073,.186,.001,.001,0xb49565)
     tag(x,y,bookZ+.078,.132,16)
     const release=ease(1.02,1.52)
     if(release<1)grip(x-.091-.57*release,max(y,.086)-.29*release*release,
       bookZ+.086+.29*release,1,-1,.41-.29*release)

     // Feed the slip through the slot below the pull. The hand follows
     // its leading corner until the whole page is clear and can turn up.
     const feed=ease(1.96,2.52),lift=ease(2.52,3.01),reach=ease(1.93,2.14)
     const X=mix(.174,.005,lift),Y=mix(-.128,-.057,lift)
     const Z=.057+.192*feed+.05*ease(2.42,2.52)-.099*lift
     const a=lift*PI/2
     if(feed){
       const layer=prints()
       for(const [i,j] of [[0,1],[0,0],[1,0],[0,1],[1,0],[1,1]]){
         const v=j*feed,d=.192*v
         m.point([X+.18*(i-.5),Y+d*sin(a),Z-d*cos(a)],0xf5e4bd,layer,
           (.013+i*.974)/2,(1.965-v*.93)/2)
       }
     }
     grip(mix(.174,X+.084,reach),mix(-.104,Y+.015*lift,reach),
       mix(.092+slide,Z+.012,reach),1,1,.47-.18*reach)
   }else if(kind==='trains'){
     const wound=ease(.45,1.63),tick=ease(1.94,2.21),out=ease(2.23,3.12)
     eye=[-.102+.25*u,.079,.764];aim=[-.014,.01,.03]
     panel(0,0,-.047,.72,.465,0x375050,317)
     const x=-.112
     disc(x,.018,-.024,.193,.055,black)
     disc(x,.018,.032,.183,.022,brass,317)
     disc(x,.018,.055,.171,.011,cream,307,80)
     for(let i=0;i<60;i++){
       const a=tau*i/60
       rod(pos(x,.018,.067,.158,a),pos(x,.018,.067,i%5?.15:.132,a),i%5?.002:.006,black)
     }
     for(const [l,a,w,k] of [[.094,-1.69,.011,black],[.143,.316-.106*tick,.007,black],[.144,1.19-.11*Math.floor(9*wound+u),.003,red]])rod(pos(x,.018,.073,-.026,a),pos(x,.018,.073,l,a),w,k)
     disc(x,.018,.076,.012,.01,brass)
     tag(.19,.132,.013,.157,15);tag(.19,.071,.013,.084,14)
     const a=1.8-3.1*wound
     knob(.198,-.029,.026,.041,a)
     grip(...pos(.198,-.029,.098,.036,a),beat(0,.47,1.61,2.17),1,.59,-wound)
     box(.187,-.13,.013,.207,.031,.031,black)
     if(out)tag(.187,-.13-.048*out,.036,.159,28)
     const doors=ease(2.43,3.21)
     for(const a of [-1,1]){
       const x=a*.495
       box(x,0,-.118,.252,.664,.076,0x1d3136,317)
       box(x,.02,-.076,.204,.474,.033,0x97683c)
       if(doors)m.glow(x,.027,-.03,.23*doors,0xf69853)
       for(const s of [-1,1]){
         const u=x+s*(.054+.079*doors)
         box(u,0,-.039,.107,.528,.041,0x3e5852,317)
         box(u,.064,-.012,.079,.153,.017,black,322)
         box(u,-.064,-.01,.018,.062,.015,brass,320)
       }
     }
     eye[2]+=.169*doors
   }else if(kind==='etude'){
     const drop=ease(.42,2.05)
     eye=[-.093+.14*u,.069,.732];aim=[0,.031,0]
     panel(0,-.08,-.059,.521,.31,0x462e23)
     tag(0,-.193,-.031,.163,18)
     for(let s of [-1,1]){
       const y=.188-drop*(s<0?.272:.209)
       const tip=[s*.181,y+.117,.048]
       rod([s*.181,.64,.045],tip,.0034,cream)
       for(let j=0;j<19;j++){
         const p=i=>{
           const f=i/19
           return [[s*(.007+.316*f),y+.156*sin(1.61*f),.024+.027*sin(f*PI)],
             [s*(.007+.312*f-.041*sin(PI*f)),y-.067+.199*f-.041*sin(PI*f)+.008*cos(i*2),.034]]
         }
         const [a,b]=p(j),[c,d]=p(j+1)
         m.quad(a,c,d,b,j%2?0xeee4cc:0xd9c8ac,13)
         if(j%3===0)rod(a,b,.0034,0xb8a282)
         rod(a,c,.005,cream)
       }
       grip(...tip,beat(.11,.67,2.04,2.77),s,.67)
     }
   }

   else if(kind==='line'){
     const twist=beat(.19,1.08,1.23,1.89)
     panel(0,0,-.038,.481,.581,0x325052,317)
     tag(0,.204,.014,.134,7)
     disc(0,-.004,.012,.175,.038,black)
     disc(0,-.004,.05,.162,.026,brass,317)
     for(let j=0;j<10;j++){
       const a=.27+.526*j-1.42*twist
       disc(...pos(0,0,.076,.124,a),.024,.006,0x151712,307,28)
       ring(...pos(0,0,.081,.124,a),.025,.002,edge)
     }
     box(.122,-.096,.088,.062,.024,.021,iron,320)
     disc(0,0,.077,.081,.014,0x33231c)
     disc(0,0,.091,.069,.004,cream,308)
     tag(0,0,.098,.084,24)
     grip(...pos(0,0,.083,.124,1.322-1.42*twist),beat(.01,.37,1.1,1.53),1,.21)
     for(let j=-2;j<=2;j++)lamp(j*.052,-.212,.027,t>1.91+.218*(j+2),0xffcf81)
     for(let j=0;j<26;j++)ring(-.31+.02*cos(j*.17),.279-j*.02,.028,.021,.006,black)
     for(const s of [-1,1]){
       const y=s*.159+.154*ease(1.79,3.54),x=-.233-.146*ease(1.79,3.54)
       disc(x,y,.119,.078,.073,black,322)
       disc(x,y,.195,.057,.015,0x262724)
       for(let j=0;j<11;j++)disc(...pos(x,y,.211,.036,tau*j/11),.004,.003,0x050605,307,8)
       rod([x,y,.15],[x,y-s*.16,.15],.063,black)
       if(s===1)grip(x,y-.145,.172,1,-1,.76)
     }
   }
   function view(){
     if(hands.length){
       const pose={t:0,armsOnly:true,left:{weight:0},contact:{weight:0}}
       for(const [s,h] of hands)pose[s===1?'contact':'left']=h
       drawActor(m.at(0,.59,0,-1.23),0,0,t,0,0,-1,null,pose,.8)
       m.at()
     }
     lights.push([-.314,.337,.42,1.14,tint(warm,.83)],[.437,.115,.26,.87,tint(cool,.76)],[-.07,-.195,.35,.647,0x865d42])
     return {eye,aim,lights,fov,contact}
   }
   return view()
 }
 return {draw,scenes}
})()

