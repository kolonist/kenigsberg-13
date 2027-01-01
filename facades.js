'use strict'
// +Z faces the street. All styles share a door opening and a flush threshold.
function frontDoor(m,k,style,number,street='',use='',store='',variant=0,porch=''){
 const historic=['hansa','inn','pier','orphan','cafe','village2'].includes(style)
 const retail=!!store||['commercial','retail','office'].includes(use)
 const wood=(historic||porch==='arched')&&!retail,glass=retail||style==='white'||style==='hotel'||(!wood&&(variant===1||porch==='vestibule'))
 const steel=0x323535,brass=0xb48f52,trim=wood?0x684431:glass?variant%2?0xdfddd3:0x777e81:[0x445752,0x596068,0x6a483d,0x445567,0x615e51][variant%5]
 const w=glass?1.93:wood?1.63:1.26,h=wood?2.45:2.28
 const pane=(x,y,z,w,h,col,t=0)=>m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col,t)
 m.shadow(0,.039,.398,w+2.6,2.1)
 m.tread(0,-.077,.32,w+.58,.39,.78,0x867f75,21)
 m.flat(0,.121,.46,w-.18,.441,0x383432,5)
 // Shadowed reveal and flush fanlight, side jambs set forward of the slab.
 pane(0,1.31,.035,w+.22,2.56,0x171719)
 for(let s of [-1,1]){
  m.box(s*(w+.187)*.5,1.32,.104,.167,2.6,.232,wood?0xe1c79f:0x9d978c,21)
  m.box(s*(w-.045)*.5,h*.5+.085,.113,.067,h,.125,trim)
 }
 m.box(0,h+.062,.15,w+.091,.094,.141,trim)
 if(wood){
  for(let s of [-1,1]){
   pane(s*w*.235,1.295,.113,w*.46,2.328,0xffedde,26)
   pane(s*w*.235,1.811,.153,w*.348,.911,0xc0ad99,16)
   for(let j of [-1,1])m.box(s*w*.235+j*w*.177,1.811,.171,.05,.972,.068,0x664230,8)
   for(let y of [1.32,2.28])m.box(s*w*.235,y,.172,w*.401,.075,.085,0x845736,8)
   if(s>0)for(let j=0;j<7;j++){
    const a=PI*j/7,b=PI*(j+1)/7
    m.beam([s*.977*cos(a),2.51+.483*sin(a),.137],[s*.977*cos(b),2.51+.483*sin(b),.137],.113,0xe4c99c,21)
    m.tri([0,2.504,.061],[s*.947*cos(a),2.51+.442*sin(a),.061],[s*.947*cos(b),2.51+.442*sin(b),.061],0x383537)
   }
   for(let i=0;i<5;i++)m.box(s*1.042,.351+i*.487,.168,.201,.433,.36,0xdac6a8,6)
  }
  m.box(0,2.911,.186,.17,.265,.27,0xd9c298,21)
  m.box(0,1.32,.18,.059,2.411,.063,0x774632,8)
 }else if(glass){
  for(let side of [-1,1]){
   let x=side*.455
   pane(x,1.204,.095,.898,2.12,variant%2?0xa4a9a9:0x8797a0,17)
   for(let y of [.23,1.04,2.244])m.box(x,y,.147,.905,y<.5?.163:.084,.065,trim)
   m.box(side*.04,1.218,.158,.068,2.21,.068,trim)
   m.box(side*.161,1.23,.245,.033,.69,.031,0xcdc6b7)
   for(let y of [.922,1.526])m.box(side*.161,y,.21,.045,.06,.12,0xc4bdac)
   if(retail){
    for(let i=0;i<16;i++){
     let a=i*PI/8,b=a+PI/8
     m.tri([x,1.461,.182],[x+.084*cos(a),1.461+.084*sin(a),.182],[x+.084*cos(b),1.461+.084*sin(b),.182],0xe8c642)
    }
   }
  }
  if(retail)m.label(.45,1.83,.137,.29,.28,'9 – 21','#343031','#ece9d8',0,'paper')
 }else{
  m.box(-.114,1.227,.079,.927,2.172,.07,trim,6)
  m.box(.47,1.227,.092,.183,2.166,.083,trim)
  for(let y of [.271,.978,2.105])m.box(-.11,y,.127,.796,.046,.023,tint(trim,1.33))
  if(variant%2){
   pane(-.132,1.58,.131,.501,.738,0xc7cbc0,16)
   for(let t=-2;t<=2;t++)m.box(-.132+t*.124,1.58,.167,.017,.813,.016,steel)
  }else{
   for(let l=0;l<2;l++){
    m.box(-.107,1.271+l*.461,.126,.683,.353,.028,tint(trim,.76))
    m.box(-.107,1.276+l*.461,.149,.576,.262,.025,tint(trim,1.19))
   }
   for(let j=0;j<5;j++)m.box(-.158,.477+j*.051,.118,.41,.023,.02,steel)
  }
  for(let y of [.45,1.94])m.box(-.585,y,.18,.037,.178,.039,0x7d7a70)
  // Recessed call panel, key fob and a worn numeric keypad.
  m.box(.517,1.352,.18,.162,.378,.06,0x222528)
  m.box(.517,1.454,.218,.122,.061,.014,0x89b077,-1)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)m.box(.517+i*.036,1.22+j*.047,.22,.024,.027,.02,0xc3bdb3)
 }
 if(!glass){
  const u=wood?-.123:.24
  m.box(u,1.167,.183,.081,.271,.06,wood?brass:steel)
  m.beam([u,1.207,.216],[u,1.207,.309],.033,brass)
  m.beam([u,1.207,.309],[u-.175,1.207,.304],.037,brass)
  m.box(u,1.106,.227,.021,.047,.03,0x131111)
 }
 if(wood){
  // An old cast lamp projecting from the arch and a small pierced rosette.
  m.beam([0,2.911,.271],[0,2.846,.629],.051,steel)
  m.box(0,2.807,.624,.301,.073,.281,steel)
  m.box(0,2.736,.624,.192,.086,.173,0xffe2ad,-1)
  m.glow(0,2.709,.693,.511,0xffc37b)
  for(let b of [.24,.51,.78])for(let s of [-1,1])
   m.beam([0,2.522,.119],[s*.912*cos(b*PI*.5),2.52+.427*sin(b*PI*.5),.126],.024,brass)
 }else{
  pane(0,2.458,.098,w-.05,.162,0x8597a1,17)
  const l=w*.5+.28,d=glass?1.24:.95
  if(porch==='bow'){
   // Cold-bent translucent sheet, sprung ribs and triangular brackets.
   const rim=(i,z)=>[(i/5)*l,2.553+.247*(1-(i/5)**2),z]
   for(let j=-5;j<5;j++){
    m.quad(rim(j,-.03),rim(j+1,-.03),rim(j+1,d),rim(j,d),0x46635c,17)
    m.beam(rim(j,d),rim(j+1,d),.043,0x384948)
    if(j%2)m.beam(rim(j,0),rim(j,d),.041,steel)
   }
   m.beam(rim(5,0),rim(5,d),.041,steel)
   for(let s of [-1,1]){
    m.beam([s*l,2.072,.02],rim(s*5,d-.14),.039,steel)
    m.beam([s*l,2.072,.02],rim(s*5,.02),.047,steel)
   }
  }else if(porch==='slab'||porch==='vestibule'){
   const dark=porch==='slab',span=l+(dark?.45:.21),z=.851
   for(const s of [-1,1]){
    const x=s*(span-.104)
    m.box(x,1.255,.397,.196,2.58,z,dark?0xa9a292:0x9ca5aa,21)
    m.box(x,.464,z,.189,.945,.041,dark?0x516568:0x343a42,6)
    m.box(x,1.742,z,.201,1.603,.043,dark?0x93917d:0x727d80,10)
    if(dark&&s<0){
     const u=-w*.5-.317
     pane(u,1.517,.155,.352,1.94,0x949695,29)
     m.box(u,.417,.14,.352,.273,.163,0x243330)
    }
   }
   m.box(0,2.637,.565,span*2+.123,.198,1.214,dark?0xb7af97:0x535f62,21)
   m.box(0,2.762,.565,span*2+.134,.06,1.244,0xe3e2d9,3)
   if(dark)m.box(0,2.612,1.186,span*2+.144,.146,.041,0x38544e,10)
   else m.box(0,2.591,1.188,span*2+.079,.041,.046,0xe4cfab,-1)
  }else{
   for(let s of [-1,1]){
     m.beam([s*(l-.105),2.177,.221],[s*(l-.105),2.56,d-.1],.047,steel)
     m.beam([s*(l-.105),2.589,-.04],[s*(l-.105),2.589,d],.07,steel)
   }
   m.box(0,2.689,d*.49,l*2,glass?.075:.155,d+.1,glass?0x647b79:0x838278,glass?0:21)
   m.box(0,2.792,d*.49,l*2+.042,.069,d+.124,0xe3e2d9,3)
  }
  m.box(0,2.579,.213,.482,.061,.461,steel)
  m.box(0,2.535,.355,.432,.054,.129,0xffebbc,-1)
  m.glow(0,2.49,.51,.681,0xf5c079)
  if(store){
   m.box(0,2.744,d+.076,l*2+.4,.441,.104,steel)
   m.label(0,2.744,d+.134,l*2+.315,.366,store.toUpperCase(),'#f7e7c1',variant%2?'#5c3229':'#28493f',0,'shop')
  }
 }
 if(number){
  const U=w*.5+(porch==='slab'?1.32:wood||porch==='vestibule'?1.062:.838),W=number.length>3?.659:.42
  m.box(U,1.987,.068,W+.064,.413,.15,0x303d55)
  m.label(U,1.987,.151,W,.373,number,'#f2efe1','#204469',0,'enamel')
  if(street){
   const label=street.replace('улица','ул.').replace('проспект','пр-т').toUpperCase()
   m.box(U,1.634,.062,1.027,.276,.141,0x263346)
   m.label(U,1.634,.137,.992,.253,label,'#ece8dd','#224665',0,'way')
  }
 }
}
// Highest point along an opening, including terrain grid and diagonal
// crossings. Each interval between crossings is a straight line.
function facadeCrest(x,z,u,v,sign=1){
 let h=max(sign*relief.grade(x,z),sign*relief.grade(u,v))
 for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
   for(let k=floor(min(a,b)/11)+1;k*11<max(a,b);k++){
     const t=(k*11-a)/(b-a)
     h=max(h,sign*relief.grade(mix(x,u,t),mix(z,v,t)))
   }
 }
 return sign*h
}
// Local range along the four edges of a landing, including crossings
// of the terrain triangles. The walking surface stays horizontal.
function streetFoot(m,x,z,w,d,base=m.streetLevel){
 const point=(u,v)=>[m.x+u*m.c+v*m.s,m.z-u*m.s+v*m.c]
 const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2
 const corners=[point(l,b),point(l,f),point(r,f),point(r,b)]
 let lo=Infinity,hi=-Infinity
 for(let i=0;i<4;i++){
   const [X,Z]=corners[i],[U,V]=corners[(i+1)%4]
   hi=max(hi,facadeCrest(X,Z,U,V))
   lo=min(lo,facadeCrest(X,Z,U,V,-1))
 }
 return [lo-base-m.y,hi-base-m.y]
}
// Keep the tread and its registered contact on exactly the same plane.
// Only solid stone steps use this. Open stairs retain their stringers.
function stoneStep(m,x,top,z,w,d,color,base=m.streetLevel){
 if(base==null)return m.tread(x,top-.05,z,w,.1,d,color,21)
 const [low]=streetFoot(m,x,z,w,d,base)
 if(top<=low+.02)return
 const bottom=min(low-.048,top-.08)
 m.tread(x,(top+bottom)/2,z,w,top-bottom,d,color,21)
}
// Local height above the highest ground directly below a sill.
function sillGrade(m,x,z,w,base){
 const X=m.x+z*m.s+x*m.c,Z=m.z+z*m.c-x*m.s
 const u=w*.5*m.c,v=w*.5*m.s
 return facadeCrest(X-u,Z+v,X+u,Z-v)-base-m.y
}
function facadeDatum(p,origin,allowance){
 let h=origin
 for(let i=0;i<p.length;i+=2){
   const j=(i+2)%p.length
   h=max(h,facadeCrest(p[i],p[i+1],p[j],p[j+1])-allowance)
 }
 return h
}
// Ground every root separately, even on a single facade job. Use the
// supplied facade datum in standalone studies without street metadata.
function foundationShrubs(m,x,base,z,count,spacing,height){
 const seed=floor((m.x+x)*2231+(m.z+z)*431),f=rng(seed)
 for(let j=0;j<count;j++){
   const u=x+(j-(count-1)*.5)*spacing,v=z+(f()-.5)*.07
   const X=m.x+u*m.c+v*m.s,Z=m.z-u*m.s+v*m.c
   const y=m.streetLevel==null?base:relief.grade(X,Z)-m.streetLevel-m.y
   const h=height*(.79+.26*f()),r=min(v*.94,spacing*(.47+.107*f()))
   m.shadow(u,y+.041,v,2.77*r,2.48*r)
   m.cone(u,y-.116,v,r*.265,r*.141,.33*h+.116,0x544335,6,8)
   m.juniper(u,y+.014,v,r,h,seed+j*3197)
 }
}
function urbanBlock(context,osm,style,n,p,top,door){
 const {wall,spot,light,lineWall,corners}=context
 const seed=osm%1327339,r=rng(seed),landmark=!!door
 const [street='',number='',use='',material='',color='',shape='',roofColor='',name='']=facadesOSM[osm]||[]
 if([287846916,117167309,105154972,105154964].includes(osm))style='white'
 if(osm===88700760)style=''
 const modern=['mall','plaza','hotel','white'].includes(style),hanse=style=='hansa',timber=['village2','pier','inn','cafe'].includes(style)
 const registry=osm===90441075,municipal=osm===105730105
 const brick=registry||material==='brick'||['orphan','school'].includes(style)
 const high=n>=8&&!modern
 const hues={yellow:0xe5c585,gray:0xbab9b6,red:0xbb755b,brown:0x916a58,white:0xe3e1d9,black:0x393834}
 const districtPaint=street.includes('Карбышева')?[0xa5bc99,0xc0cba6,0xcbd6cb]:street.includes('Эпроновск')||/Павлова|Октябрьская/.test(street)&&high?[0xe7d2ab,0xe4c695,0xe6c6a9]:/Университетская|Соммера|Иванникова/.test(street)?[0xddd4bb,0xc4b9a3,0xe2d6c6]:[0xc5c1b6,0xccc6b9,0xc7b99f,0xbab8ac,0xe0d4c4]
 const facade=modern?[0xd1d4d1,0xdddeda,0xcad3d8]:hanse?[0xebc988,0xd78c66,0xa7c3ac,0xe2c194]:brick?[0xc47555,0xb5694e]:timber?[0xeecca5,0xcbb693,0xe4d5ba]:districtPaint
 // Visible end walls and intact shop floors on the Ivannikova,
 // Universitetskaya and General Sommer streets (survey/centre.md).
 const specific={90441090:0x728a75,105154962:0xd9c7b1,105730105:0xdacdb9,105730123:0xceb29e,
  90441104:0xc3b39c,95930524:0xa9a89a,90441075:0xaf4b34,90441061:0xc2bdb2,
  105154973:0xd2a47d,90441050:0xb96751,90443445:0xe6d6ad,105154980:0xdbc69e,
  102611477:0xb0b9a2,102611479:0xaeaea3,102611488:0xb48073,90443448:0xe5e6d9}
 const col=specific[osm]||({school:0xb5775e,hospital:0xc2a182,hall:0xe0dccf,market:0xcacaba,police:0xbab19e})[style]||hues[color]||facade[osm%facade.length]
 const tex=brick?7:modern?11:6,trim=modern?0x9ca6aa:timber?0x54382d:0xf4e8cf
 const hgt=style=='market'?4.12:n==1?3.62:modern?2.89:2.68,h=n*hgt+.34,roof=hues[roofColor]||0x5b5753,iron=0x303439
 const commercial=!municipal&&['office','retail','commercial','kiosk'].includes(use)
 const store=name.length<=23&&(commercial||n<=2&&!/теплопункт|гараж|подстанция/i.test(name))?name:''
 let longest=0,edge
 const ax=p.filter((_,i)=>!(i%2)),ay=p.filter((_,i)=>i%2)
 let center=[(min(...ax)+max(...ax))*.5,(min(...ay)+max(...ay))*.5]
 // One level roof per building. The plinth extends down the slope. Entrances
 // stay flush with the pavement regardless of the uphill/downhill end.
 corners(p,(x,z,u,v,L,a)=>{
   if(L>longest){edge=[(x+u)/2,(z+v)/2,a+PI];longest=L}
 },true)
 const entry=door||(longest>5.5?edge:null)
 const hf=relief.grade(...(entry||center))
 const job=(x,z,fn,detail,a)=>context.job(x,z,fn,detail,a,hf)
 const pitched=shape==='gabled'||shape==='hipped'||hanse||timber
 // Fold a low tiled roof along the longest axis. Skip irregular outlines
 // instead of extending sheets across gaps between adjoining buildings.
 if(pitched&&p.length===8&&edge){
   const [x,z,a]=edge,U=longest*.5
   const D=max(...ax.map((X,i)=>(x-X)*sin(a)+(z-ay[i])*cos(a)))
   if(D>1.3&&ax.every((X,i)=>abs(abs((X-x)*cos(a)-(ay[i]-z)*sin(a))-U)<.45))job(x,z,m=>{
     const H=h+min(3.2,D*.322),inset=shape==='hipped'?min(U*.8,D*.41):0
     for(const side of [-1,1]){
       const z=side<0?-D:0
       m.quad([-U,h,z],[U,h,z],[U-inset,H,-D/2],[inset-U,H,-D/2],hues[roofColor]||0xba7055,25,U,.28*D)
       m.tri([side*U,h,0],[side*U,h,-D],[side*(U-inset),H,-D/2],inset?0xbf7054:col,inset?25:tex)
     }
     m.beam([inset-U,H,-D/2],[U-inset,H,-D/2],.14,0xac5d48)
   },false,a)
 }
 job(...center,m=>{
  m.at()
  const f=(i,j,k,a)=>m.tri([a[i],h,a[i+1]],[a[j],h,a[j+1]],[a[k],h,a[k+1]],0xd7d8d5,3)
  if(top.length)for(let i=0;i<top.length;i+=6)f(i,i+2,i+4,top)
  else {f(0,2,4,p);if(p.length>6)f(0,4,6,p)}
 })
 const drive=osm===105730123
 if(drive)ivannikovaDrive(context,p,job,h,hf)
 let wallIndex=0,courtDoor=drive
 corners(p,(x,z,u,v,L,a)=>{
   const side=wallIndex++
   if(drive&&(side===1||side===6))return
   lineWall(x,z,u,v,.063,h)
   const theta=a+PI,dx=cos(theta),dz=-sin(theta),sx=sin(theta),sz=cos(theta)
   const entries=courtAxes(osm,side)
   if(entries.length&&specific[osm]&&[102611477,102611479,102611488,90441104,90441061,90441050,105154973,105154980,90443445].includes(osm)){
     const X=(x+u)/2,Z=(z+v)/2,grade=q=>relief.grade(X+dx*q,Z+dz*q)-hf
     const service=entry&&abs(entry[0]-X)+abs(entry[1]-Z)<.16
     if(service)courtDoor=true
     job(X,Z,m=>{
       const y=min(-.31,grade(-L/2)-.18,grade(L/2)-.18)
       m.quad([-L/2,y,0],[L/2,y,0],[L/2,h,0],[-L/2,h,0],col,tex,L/4,h/4)
       m.box(0,h-.039,0,L+.03,.17,.409,0x737475,10)
       m.flat(0,h+.053,.04,L+.08,.51,0xd4d8da,3)
       courtElevation(m,{osm,axes:entries,w:L,h,n,grade,paint:col,accent:tint(col,.71),variant:osm%3,service})
     },false,theta)
     return
   }
   const bays=max(1,Math.round(L/(modern?3.36:2.72))),w=L/bays
   let count=Math.ceil(bays/6)
   const seed2=seed+floor((x+760)*817+z*8191)
   for(let g=0;g<count;g++){
    let first=g*6,last=min(bays,first+6),length=(last-first)*w,k=(first+last)/2*w
    const cx=u+dx*k,cz=v+dz*k,X=length/2
    const byDoor=entry&&abs((entry[0]-cx)*sx+(entry[1]-cz)*sz)<.26&&cos(entry[2]-theta)>.94
    const doorX=byDoor?(entry[0]-cx)*dx+(entry[1]-cz)*dz:999
    const bespoke=byDoor&&(style=='school'||style=='market')
    const half=style=='mall'||style=='plaza',rseed=seed2+g*171
    // Two houses on the approach from General Sommera St. Cache sockets
    // while laying out the bays, never when the GPU reloads a street.
    if(osm===90441090||osm===105154962){
     for(let i=first;i<last;i++){
      const b=-X+(i-first+.5)*w
      const x=cx+b*dx,z=cz+b*dz
      if(sx*(-301-x)+sz*(-566-z)<1)continue
      for(let j=1;j<n;j++)
       context.courtWindows.push({x,z,theta,sx,sz,y:hf+j*hgt+.54,w:min(w*.79,1.55),h:hgt*.536})
     }
    }
    job(cx,cz,m=>{
     const random=rng(rseed)
     function panel(x,y,z,w,h,color,t=0,U=1,V=1){m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],color,t,U,V)}
     const dzBase=max(.12,hf-min(relief.grade(cx-X*dx,cz-X*dz),relief.grade(cx+X*dx,cz+X*dz))+.22)
     if(dzBase>.12)panel(0,-dzBase,0,length+.028,dzBase,0x696768,21,length/2,dzBase*.49)
     panel(0,-.12,0,length+.028,h+.12,col,tex,length/(brick?2.52:4.83),h/(brick?2.24:4.18))
     panel(0,.002,.013,length,.574,0x6d6b69,21,length/2,.32)
     m.box(0,h-.115,0,length+.033,.21,.388,roof,10)
     m.box(0,h+.029,.06,length+.05,.106,.47,0xd5d4ce,3)
     m.shadow(0,.048,0,length*1.62,2.75)
     if(osm===90441090||osm===105154962){
       for(let j=1;j<n;j++){
        panel(0,j*hgt+.22,.022,length,1.92,osm===90441090?0x657766:0xa29381,11,length/3,.43)
        m.box(0,j*hgt+.17,.116,length,.23,.269,0xd0cec2,21)
       }
     }
     // Smooth gable ends on the inner row off Leninsky. The projecting
     // balconies belong to the long sides, opposite the stair doors.
     if(osm===90443445&&L<9){
       panel(0,.587,.021,length,h-.762,0xe5d6ab,6)
       panel(0,.587,.026,length*.322,h-.762,0xbfaa9e,6)
       panel(0,.035,.029,length,2.494,0x97857c,21)
     }
     if(osm===105154973&&L<9)panel(0,.035,.025,length,.913,0xe5dfcf,21)
     if(osm===95930524){
       m.box(0,h-.523,.049,length,.198,.223,0xbeb9ac,21)
       for(let i=first;i<last;i++)panel(-X+(i-first+.5)*w,h-.852,.047,.433,.192,0x4c4945,23)
     }
     if(municipal){
       panel(0,.488,.018,length,2.184,0xd3d0c6,21,length/2,.83)
       m.box(0,2.704,.071,length,.143,.171,0x92867c,21)
       panel(0,.012,.024,length,.565,0x8e5846,7,length/2.5,.38)
       for(let j=0;j<7;j++)panel(0,.565+j*.312,.029,length,.022,0x9d9c97)
       if(side===1){
         for(let j=0;j<bays;j++){
           const x=-X+(j+.5)*w
           if(abs(x-doorX)<2.06)continue
           for(let k=0;k<2;k++){
             const u=x+(k?-.38:.38)
             m.box(u,2.895,.167,.63,.391,.324,0xb6b8b2,10)
             panel(u,2.764,.341,.518,.263,0x797e80,23)
             panel(u,2.674,.341,.632,.039,0x4c4946)
           }
         }
       }
     }
     if(registry){
       // Sommera 27. Tall white casements above a band of basement shutters.
       panel(0,.007,.023,length,2.142,0x813e32,7,length/2.5,1.04)
       for(let y of [2.192,2.894,6.574,10.254,13.352])
         m.box(0,y,.044,length,.161,.209,y<2.3?0x574242:0x854430,7)
       for(let i=first;i<last;i++){
         const b=-X+(i-first+.5)*w,porch=side===2&&abs(i-bays/2+.5)<1
         if(!porch&&abs(b-doorX)>1.94){
           panel(b,.272,.048,1.076,1.334,0x382d29)
           if(side===2){
             for(let k=0;k<9;k++){
               const pt=(j,r)=>[b+r*cos(j*PI/9),1.608+(r-.293)*sin(j*PI/9),.073]
               m.quad(pt(k,.547),pt(k+1,.547),pt(k+1,.689),pt(k,.689),k%2?0xa64c37:0xb15b3e,7)
             }
             for(const sign of [-1,1])panel(b+sign*.593,.251,.069,.093,1.371,0xa7523a,7)
           }
           for(let k=0;k<8;k++)panel(b,.306+k*.15,.065,.947,.137,0x5d4940)
         }
         for(let q=0;q<3;q++){
           if(!q&&porch)continue
           const y=3.093+q*3.68
           panel(b,y-.084,.042,1.585,2.46,0x70382b,7)
           panel(b,y,.059,1.424,2.245,0xe5e4d8)
           panel(b,y+.068,.071,1.299,2.095,0xbec5ce,17)
           for(let dx of [-.222,.222])panel(b+dx,y+.061,.084,.061,2.111,0xe7e3d8)
           panel(b,y+1.641,.093,1.302,.065,0xe7e3d8)
           m.box(b,y-.078,.12,1.73,.124,.234,0xdac6a9)
         }
         if(porch&&i===floor(bays/2)){
           const x=b-(bays%2?0:w*.5)
           m.box(x,2.274,.124,2.724,4.524,.268,0x85341e,7)
           panel(x,.494,.272,1.952,3.519,0x502f23,23)
           panel(x,3.237,.283,1.726,.583,0x88939c,17)
           panel(x,.516,.288,.062,3.312,0x2a201e)
           for(const sign of [-1,1]){
             panel(x+.497*sign,.56,.297,.856,2.627,0x633f2e,26)
             for(let k=0;k<3;k++){
               panel(x+.497*sign,.66+.764*k,.303,.648,.641,0x553727,23)
               panel(x+.497*sign,.695+.764*k,.311,.581,.581,0x73503b,26)
             }
             m.box(x+sign*.121,1.652,.347,.037,.507,.088,0xbb9862)
           }
           for(let j=0;j<5;j++)panel(x+(j-2)*.262,3.241,.301,.04,.588,0xdbd6c6)
           courtNumber(m,x+1.655,4.121,.158,'27')
           for(let k=0;k<4;k++){
             const top=.117+.132*k,run=k===3?.831:.22
             m.tread(x,top/2-.012,1.491-k*.22-run/2,3.321,top+.024,run+.002,0xae6d49,21)
           }
           for(let d of [-1,1]){
             foundationShrubs(m,x+3.282*d,0,.493,3,.632,1.029)
             m.box(x+1.592*d,2.097,.049,.457,.648,.117,0x9caec2)
             panel(x+1.592*d,1.777,.117,.441,.251,0x385475)
             for(let k=0;k<3;k++)panel(x+1.592*d,1.852+.052*k,.124,.343,.018,0xe4e0d9)
             m.beam([x+d*1.537,1.118,1.372],[x+d*1.537,1.464,.263],.058,0xcacccd)
             m.box(x+d*1.537,.615,1.372,.043,1.041,.043,0xcacccd)
           }
         }
       }
       return
     }
     if(high||hanse){
       for(let i=first;i<last;i+=hanse?3:2){
        const W=min(hanse?3:2,last-i)*w,x=-X+(i-first)*w
        if(hanse||i%4===0){
         let hue=hanse?facade[(osm+floor(i/3))%facade.length]:street.includes('Карбышева')?0x83a792:0xd5996f
         panel(x+W*.5,.564,.019,W,h-.82,hue,6,W/5,h/5)
        }
        m.box(x,h*.5,.057,hanse?.179:.035,h,.103,hanse?trim:0x8c8275)
       }
       if(high)for(let y=hgt;y<h-.5;y+=hgt)panel(0,y,.031,length,.048,0x696460)
     }
     if(bespoke||L<1.6)return
     if(half){
      panel(0,.94,.045,length,h-1.72,style=='mall'?0x90adbb:0xc2c7ca,27,length/6.2,n/3)
      for(let j=1;j<n;j++)m.box(0,hgt*j,.16,length,.221,.38,0x92816d,10)
     }
     if(hanse||timber||style=='hall'||style=='market'){
      m.box(0,2.81,.101,length,.139,.25,trim)
      m.box(0,h-.45,.11,length,.19,.32,trim)
      if(style=='market')m.box(0,h-.94,.18,length,.69,.34,0x516437)
     }
     for(let i=first;i<last;i++){
      const b=-X+(i-first+.5)*w
      if(half){m.box(b-w/2,h*.5,.27,.24,h,.52,0xc5b281,11);continue}
      const wide=timber||hanse,display=wide||landmark||commercial||!!store
      for(let j=0;j<n;j++){
       if(!j&&(abs(b-doorX)<(style==='hospital'?4.21:2.06)||number&&b>doorX&&b-doorX<3.58))continue
       const y=j*hgt+(j===0?.63:.54),windowH=j===0&&display?1.856:hgt*.536
       // Gradient under the stone drip moulding. Its top follows
       // the sill and its feet fade into the plaster in the alpha pass.
       if(j<5&&!half){
         const span=min(w*.49,1.22),bottom=y-(j?.55:.39)
         m.quad([b-span,bottom,.009],[b+span,bottom,.009],[b+span,y-.065,.009],[b-span,y-.065,.009],0x13181e,-3,-1,1)
       }
       let warm=random()<.034,bw=min(w*.79,(j===0&&display)||modern?2.37:1.55)
       if(municipal&&!j){
         for(let k=-4;k<=4;k++)panel(b+.155*k,y,.175,.027,windowH,iron)
         for(let dy of [.289,1.091])panel(b,y+dy,.182,1.495,.039,iron)
       }
       if(!j&&style=='cafe')bw=w*.91
       const pane=warm?12:j===0&&display?17:random()<.34?16:29+floor(random()*4)
       const retail=!j&&!landmark&&(use==='retail'||style==='cafe'||style==='inn'||style==='market')&&bw>1.3&&w-bw>.1
       if(retail){
         const stock=style==='cafe'?'coffee':style==='market'||style==='inn'?'food':store?shopStock(store):['plants','flowers','watch','books'][osm%4]
         shopDisplay(m,b,y,.073,bw,windowH,stock,osm+i)
       }else panel(b,y,.035,bw,windowH,warm?0xffc88a:tint(0xecebe6,.83+random()*.23),pane)
       if(j>0&&j<=3&&!modern&&w-bw>.41)dressedWindow(m,b,y,.055,bw,windowH,trim,brick?1:hanse?2:0)
       else if(j<5)m.box(b,y-.043,.114,bw+.13,.086,.258,modern?0x777e84:0xcfcac2)
      }
      if(timber){
       const low=abs(b-w*.5-doorX)<2.57?2.78:0
       m.box(b-w*.5,(h+low)*.5,.105,.155,h-low,.22,trim,8)
       for(let j=1;j<n;j++){
        m.box(b,hgt*j,.114,w,.185,.21,trim,8)
        if(j>1||abs(b-doorX)>3.6)m.beam([b-w*.45,hgt*j-.087,.095],[b+w*.43,hgt*j-.61,.095],.142,trim,8)
       }
      }
      if(style!=='school'&&(hanse||timber)&&L>8&&w>2.08&&i%3===0&&i+1<bays){
       const g=b+w*.5,H=h+min(3.54,w*1.21)
       m.tri([g-w,h,.031],[g+w,h,.031],[g,H,.031],col,tex)
       for(let s of [-1,1]){
        m.quad([g+s*w,h,.157],[g,H,.157],[g,H,-2.62],[g+s*w,h,-2.62],0xc4765b,25,3,2)
        m.beam([g+s*w,h,.228],[g,H,.228],.157,trim)
       }
       panel(g,h+.38,.076,.88,1.12,0xbbc5c6,16)
       if(hanse){m.box(g,H+.28,0,.24,.68,.28,trim);m.cone(g,H+.62,0,.24,.031,.45,iron,5)}
      }
     }
    },false,theta)
    if(registry||bespoke||L<1.9)continue
    job(cx,cz,m=>{
     const random=rng(rseed)
     let end=-X+.17
     if(abs(end-doorX)>2.79){
       const base=relief.grade(cx+end*dx,cz+end*dz)-hf+.18
       // Galvanised downspout with sockets and a bent discharge shoe.
       m.cone(end,base,.134,.069,.069,h-base,0x808781,8)
       for(let y=base+.221;y<h;y+=2.83){
         m.cone(end,y,.134,.087,.085,.065,0x584b42,6)
         m.flat(end,y+.066,.101,.079,.226,0x57534f)
       }
       m.beam([end,base+.043,.134],[end,base-.055,.262],.126,0x7b756c)
       m.beam([end,base-.055,.232],[end,base-.092,.369],.128,0x68645e)
       m.quad([end-.055,base-.149,.37],[end+.055,base-.149,.37],[end+.055,base-.043,.394],[end-.055,base-.043,.394],0x222326)
     }
     // Recesses already have stone returns on the base mesh. Only draw
     // the visible lips and sash faces in the near-detail pass.
     const face=(x,y,z,w,h,c,t=0)=>m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],c,t)
     if([90441050,90441061,90441090,90441104,102611477,102611479,105154973,105154980,105154962,90443445].includes(osm)){
       for(const s of [-1,1]){
         const x=s*(X-1.25)
         if(X<2.6||abs(x-doorX)<2.64)continue
         const g=relief.grade(cx+x*dx,cz+x*dz)-hf
         foundationShrubs(m,x,g,.692,3,.714,osm===90441050?1.713:.964)
       }
     }
     if(!modern&&!hanse&&w>2.5&&last-first>=3){
       const span=(last-first)*w
       const cable=f=>[-X+span*f,3.126+.46*(2*f-1)**2,.206]
       for(let k=0;k<6;k++)m.beam(cable(k/6),cable((k+1)/6),.022,0x302d28)
       m.box(-X+.302,3.56,.145,.263,.293,.154,0x605e55,10)
       face(-X+.302,3.552,.224,.153,.045,0xd7c18b)
     }
     for(let i=first;i<last;i++){
      const b=-X+(i-first+.5)*w
      for(let j=0;j<min(5,n);j++){
       if(!j&&(abs(b-doorX)<(style==='hospital'?4.21:2.06)||number&&b>doorX&&b-doorX<3.58))continue
       let y=j*hgt+(j===0?.63:.54),display=timber||hanse||landmark||commercial||!!store
       if(half)continue
       if(!j&&display&&abs(b-doorX)>3.4&&w>1.82&&i%2==0){
         let awning=hanse||timber
         m.box(b,2.462,.298,w*.988,.136,.622,awning?0x6e3c33:iron)
         if(awning)for(let f=0;f<7;f++){
            let mid=b+w*(f-3)/7
            m.quad([mid-w/14,2.33,.75],[mid+w/14,2.33,.75],[mid+w/14,2.66,.08],[mid-w/14,2.66,.08],f%2?0x702d24:0xbda381,5)
         }
       }
       const plainEnd=L<9&&(osm===90443445||osm===105154973||osm===95930524)
       if(!plainEnd&&j>0&&(j>1||abs(b-doorX)>1.87+.46*w)&&L>5&&(hanse&&i%3==0||!style&&!commercial&&i%4==1&&n>=4||style=='white'&&i%3==1)){
        m.box(b,y-.42,.39,w*.92,.17,.888,0x909597,21)
        if(modern||high){
          m.box(b,y+.72,.441,w*.876,2.29,.733,0x607382,10)
          let r=w*.417
          m.quad([b-r,y+.095,.813],[b+r,y+.095,.813],[b+r,y+1.706,.813],[b-r,y+1.706,.813],0xdde2e2,17)
          m.box(b,y+.058,.814,r*2,.09,.13,0xcbc8bf)
        }else{
         m.box(b,y-.063,.79,w*.85,.603,.098,random()<.3?0x805642:0x7d8c85,23)
         for(let t of [-1,1]){
          m.box(b+t*(w*.427),y,.41,.057,.824,.773,iron)
          m.beam([b+t*w*.338,y-.489,.713],[b+t*w*.338,y-.921,0],.078,iron)
         }
         if(hanse)for(let f=-6;f<=6;f++)m.box(b+f*w*.066,y-.061,.857,.029,.76,.045,iron)
         m.box(b,y+.33,.79,w*.879,.056,.06,iron)
         m.flat(b,y+.36,.79,w*.871,.059,0xd3dadb,3)
         if((osm+i+3*j)%5===0){
           const u=b-w*.179
           m.box(u,y+.119,.89,.683,.188,.207,0x965945,8)
           m.flat(u,y+.217,.89,.664,.191,0xd6d9d4,3)
           for(let k=0;k<7;k++){
             let p=u+.078*(k-3)
             m.tri([p-.013,y+.219,.884],[p+.013,y+.219,.884],[p+.119*sin(k*2),y+.391+.087*cos(k),.92],0x775434)
           }
         }
        }
       }else{
        let ww=min(w*.79,(!j&&display)||modern?2.37:1.55)
        const wh=!j&&display?1.856:hgt*.536
        for(let s of [-1,1]){
          const u=b+s*ww*.5
          face(u,y-.01,.146,.066,wh+.02,trim,6)
          if(modern||!j||w-ww<=.41){
            for(let edge of [u-.033,u+.033])m.quad([edge,y,.019],[edge,y,.146],[edge,y+wh,.146],[edge,y+wh,.019],tint(trim,.72))
          }
        }
        face(b,y+wh-.01,.167,ww+.12,.072,trim)
        m.flat(b,y+wh-.01,.092,ww+.12,.149,tint(trim,.67))
        if(!modern&&(!display||j>0)&&j<3){
         // The small opening sash is shorter than the full casement.
         face(b-.104*ww,y,.089,.047,wh,0xddd9cb)
         face(b-.308*ww,y+.683*wh-.024,.086,.389*ww,.048,0xd0cec5)
        }
        if(hanse&&j)m.box(b,y+1.583,.099,ww+.38,.128,.21,trim)
       }
       if((!style||brick)&&random()<.075&&j>0&&abs(b-doorX)>2.9){
        m.box(b+.53,y-.15,.27,.712,.4,.43,0xc7c5b7,10)
        const vent=(i,r,z)=>[b+.423+r*cos(i*PI/6),y-.147+r*sin(i*PI/6),z]
        for(let k=0;k<12;k++){
          m.tri(vent(0,0,.49),vent(k,.166,.49),vent(k+1,.166,.49),0x212729)
          if(k%2)m.tri(vent(k,.023,.494),vent(k,.148,.494),vent(k+.92,.128,.494),0x5d6668)
        }
        for(let k=-3;k<=3;k++)face(b+.423,y-.153+k*.041,.499,.32-.014*k*k,.012,0xa5aaa0)
        face(b+.76,y-.069,.492,.151,.049,0x5b7584)
        m.flat(b+.53,y+.055,.27,.711,.428,0xd3d9db,3)
       }
      }
     }
    },true,theta)
   }
 },true)
 if(door){
  const [x,z,a]=door
  const xy=(u,h)=>[x+cos(a)*u+sin(a)*h,z-sin(a)*u+cos(a)*h]
  if(style=='hall'||style=='mall')lineWall(...xy(-4,.68),...xy(4,.68),.15,3.8)
  if(style=='school'){
    for(let i of [-1,1])lineWall(...xy(i*1.32,.15),...xy(i*1.32,1.52),.08,1.2)
    lineWall(...xy(-1.32,.65),...xy(1.32,.65),.14,2)
  }
  if(style=='market'){
    lineWall(...xy(-6.76,.66),...xy(6.76,.66),.12,3.8)
    for(let i=1;i<marketGlass.length;i++)lineWall(...xy(...marketGlass[i-1]),...xy(...marketGlass[i]),.12,9.3)
  }
  if(style=='market')for(let u of [-6.15,-2.36,2.36,6.15])wall(...xy(u,2.65),.43,.43,3.8)
  if(style=='hospital')lineWall(...xy(-2.78,.57),...xy(2.78,.57),.22,3.4)
  job(x,z,m=>{
   if(['school','mall','hall'].includes(style))return entranceModel(m,style)
   if(style=='market')return marketFacade(m)
   if(style=='hospital')return clinicEntrance(m)
   if(style=='police')return policeEntrance(m)
   frontDoor(m,style,style,1)
  },false,a)
  spot(...xy(0,style=='market'?1.12:.56),'enter',style,a)
  light(x+sin(a),2.5,z+cos(a),7,0xffcf96)
 }else if(longest>5.5){
  const [x,z,a]=edge
  if(abs(z+436)<4.4 && ((x> -447&&x< -238)||(x> -210&&x< -99)))return
  const era=(floor(osm/7)+osm)%4
  const porch=style||commercial||store||longest<6.2?'':brick&&n<6?'arched':
    high?['bow','vestibule','slab','slab'][era]:['bow','','slab',''][era]
  if(osm===90443448){
   // Leninsky 28. Blue VTB24 fascia, white frames and the paired
   // wall-mounted condensers above the old bank entrance.
   context.job(x,z,m=>{
    frontDoor(m,'',style,number,street,'office','',1)
    m.box(0,2.809,.288,8.524,.659,.627,0x214996,10)
    m.label(.018,2.812,.608,4.677,.514,'ВТБ24     БАНК','#f6f7fc','#194899',0,'glass')
    for(let i=0;i<3;i++)m.box(-2.516-i*.05,2.693+i*.119,.623,.486,.053,.019,0x9cd6f8)
    for(const [u,y] of [[-.496,3.575],[.496,3.575],[2.312,2.086],[2.312,1.495]]){
     m.box(u,y,.314,.802,.531,.406,0xe7e6df,10)
     for(let i=0;i<12;i++){
      const pt=j=>[u-.093+cos(j*PI/6)*.214,y+sin(j*PI/6)*.214,.528]
      m.tri([u-.093,y,.528],pt(i),pt(i+1),0x363f45)
     }
     for(let i=-2;i<=2;i++)m.box(u-.093,y+i*.067,.537,.398,.018,.017,0xabaeab)
     m.box(u,y-.254,.244,.821,.057,.509,0x75797c)
    }
    for(let u of [-2.471,3.602]){
     m.box(u,1.419,.094,1.762,2.023,.196,0xe3e1da,11)
     m.box(u,1.431,.198,1.562,1.851,.034,0x748e9c,17)
     m.box(u,2.053,.237,1.576,.066,.059,0xe3e1da)
     m.box(u,1.197,.229,1.268,1.235,.028,0xa5bed2,14)
    }
   },false,a)
  }else if(!courtDoor)context.job(x,z,m=>frontDoor(m,'',style,number,longest>7?street:'',use,store,osm%5,porch),false,a)
  spot(x+sin(a)*.47,z+cos(a)*.47,'locked',undefined,a)
  if(r()<.59)light(x+sin(a),2.7,z+cos(a),4.5,0xc08d60)
 }
}

// A knock passes from one block to the other. The windows are aligned to
// existing openings, including the sill offsets and the grade of each house.
function courtyardLights(m,windows,t,lights){
 for(let group of [0,1]){
  let source=null
  for(const pane of windows){
   const {x,z,theta,sx,sz,y,w,h}=pane
   if(Number(z< -570)!==group)continue
   const age=t-group*2.28-.28*(floor((y+1.9)/2.68)%3)-abs(x+300)*.061
   const v=clamp(age*5)*clamp((4.83-age)*1.57)
   if(!v)continue
   const r=.5*w,c=tint(group?0xffbe7c:0xedbe8a,.31+v*.78)
   m.at(x,z,theta,y)
   m.quad([-r,0,.043],[r,0,.043],[r,h,.043],[-r,h,.043],c,12)
   m.glow(0,.71,.24,v*1.52,tint(0xee995d,v*.78))
   if(!source||source[1]>y)source=[x+sx,y+.38,z+sz,1+v*7.2,0xf6a06b]
  }
  if(source)lights.unshift(source)
 }
}

// Profiled reveals catch light along the jambs. Model the shaded underside,
// outer returns and snow lip so they remain visible when looking up the street.
function windowJambs(m,x,y,z,w,h,stone,trim,pane=z,wall=z-.063){
 const Y=y+h
 for(let s of [-1,1]){
   const X=x+s*w*.5
   m.quad([X,y,pane],[X,y,z+.142],[X,Y,z+.142],[X,Y,pane],trim,21,.11,.73)
   m.quad([X,y,z+.142],[X+s*.106,y,z+.118],[X+s*.106,Y,z+.118],[X,Y,z+.142],stone,21,.076,.93)
   m.quad([X+s*.106,y,z+.118],[X+s*.106,y,wall],[X+s*.106,Y,wall],[X+s*.106,Y,z+.118],trim)
 }
}
function dressedWindow(m,x,y,z,w,h,stone,style){
 const l=x-w*.5,r=x+w*.5,Y=y+h,trim=tint(stone,.76)
 windowJambs(m,x,y,z,w,h,stone,trim)
 m.flat(x,Y,z+.064,w+.14,.191,tint(trim,.53))
 m.box(x,y-.067,z+.095,w+.314,.115,.314,trim,21)
 m.flat(x,y-.008,z+.121,w+.27,.265,0xd1d7d9,3)
 if(style===1){
   // Individual wedge-shaped blocks on a shallow segmental arch.
   const edge=(i,k,d)=>[x+(i-4.5)*(w+.34)*(.104+.009*k),Y+.16*(1-((i-4.5)/4.5)**2)+k*.178,z+d]
   for(let j=0;j<9;j++){
     let a=j+.025,b=j+.975,d=j===4?.238:.172,c=j===4?stone:tint(stone,.86+.13*sin(j*5))
     m.quad(edge(a,0,d),edge(b,0,d),edge(b,1,d),edge(a,1,d),c,21,.16,.13)
     m.quad(edge(a,0,d),edge(b,0,d),edge(b,0,-.074),edge(a,0,-.074),trim)
     m.quad(edge(a,1,d),edge(b,1,d),edge(b,1,-.074),edge(a,1,-.074),0xd2d8d9,3)
   }
 }else{
   m.box(x,Y+.062,z+.047,w+.272,.126,.214,stone,21)
   if(style===2){
     m.box(x,Y+.147,z+.114,w+.439,.062,.293,stone)
     for(let q of [-1,1])m.beam([x+q*(w*.5+.214),Y+.174,z+.156],[x,Y+.492,z+.156],.092,stone)
     m.tri([l-.12,Y+.177,z+.111],[r+.12,Y+.177,z+.111],[x,Y+.467,z+.111],trim,21)
   }
 }
}
function shopStock(label){
 switch(label.toUpperCase()){
   case 'ЯНТАРЬ':case 'ЯНТАРНАЯ ЛАВКА':return 'amber'
   case 'КНИГИ':case 'ПЕЧАТЬ':return 'books'
   case 'КОФЕ':case 'КАФЕ':case 'БРАНЧ & БОУЛ':return 'coffee'
   case 'ПЕКАРНЯ':case 'БУЛОЧНАЯ':return 'bakery'
   case 'ЦВЕТЫ':case 'ЦВЕТОЧНАЯ ЛАВКА':return 'flowers'
   case 'ЧАСЫ':case 'АНТИКВАРИАТ':case 'КОМИССИОННЫЙ':case 'ЛОМБАРД':return 'watch'
   case 'АПТЕКА':case 'БЮДЖЕТНАЯ АПТЕКА':return 'pharmacy'
   case 'ОПТИКА':return 'optics'
   case 'ОБУВЬ':return 'shoes'
   case 'МУЖСКАЯ ОДЕЖДА':case 'МОДА':return 'clothes'
   case 'САЛОН':case 'КОРЕЙСКАЯ ЯРМАРКА':return 'cosmetics'
   case 'ПЯТЁРОЧКА':return 'food'
   default:return 'plants'
 }
}
function shopDisplay(m,x,y,z,w,h,kind,seed){
 const r=rng(seed*7951+465),books=kind==='books',food=['coffee','bakery','food'].includes(kind),watch=kind==='watch'
 const wood=books?0x85352c:food?0x245349:watch?0x68442d:0x455665,brass=0xc8995e
 const B=(u,H,v,...args)=>m.box(x+u,y+H,z+v,...args)
 const F=(u,H,v,W,D,c,t=0)=>m.quad([x+u-W/2,y+H,z+v],[x+u+W/2,y+H,z+v],[x+u+W/2,y+H+D,z+v],[x+u-W/2,y+H+D,z+v],c,t)
 // Use curtains or blinds behind displays without a matching shop interior.
 const room={bakery:13,flowers:14,books:15,pharmacy:16,food:17,coffee:18,watch:20,amber:3,clothes:5,shoes:12,cosmetics:5}[kind]||8
 F(0,0,.004,w,h,0xf6daba,17+room*.01)
 // Glazed projecting case with display surface, spandrel panels and transom.
 B(0,.134,.159,w,.268,.335,wood,8)
 B(0,.273,.18,w+.052,.055,.419,brass)
 B(0,h-.039,.171,w+.05,.088,.419,wood,8)
 B(0,h-.095,.195,w*.83,.021,.047,0xffd69a,-1)
 B(0,h*.797,.337,w,.058,.068,wood)
 const n=Math.max(2,Math.round(w/.97))
 for(let i=0;i<=n;i++){
   let u=w*(i/n-.5)
   B(u,h*.5,.34,i===0||i===n?.092:.039,h,.067,wood)
   if(!i||i===n)B(u,h*.5,.147,.072,h,.311,wood,8)
   if(i<n){
     F(u+w/n/2,.031,.33,w/n-.07,.165,tint(wood,.63))
     F(u+w/n/2,.053,.337,w/n-.12,.122,wood)
   }
 }
 for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5),span=w/n-.14
   if(books){
     for(let j=0;j<8;j++){
       const X=u+span*((j+.5)/8-.5),H=.16+r()*.181,W=span*.118
       B(X,.301+H*.5,.162,W,H,.165,[0xbb5743,0x354c56,0xcf9447,0xd7b67a,0x566144,0x802d32][floor(r()*6)])
       F(X,.27+H,.246,W*.74,.012,0xf0cd91)
       F(X,.343,.246,W*.56,.047,0xdfd5bd)
     }
     if(i%2===0){
       B(u,.526,.286,.245,.436,.038,0x493729)
       m.decal(x+u,y+.526,z+.308,.239,.417,4+(seed+i/2)%2)
     }
   }else if(kind==='bakery'){
     for(let shelf=0;shelf<2;shelf++){
       const base=.314+shelf*.288
       B(u,base,.177,span,.025,.278,0xaf7942,8)
       for(let j=-1;j<=1;j++){
         const X=x+u+span*j*.316,Y=y+base+.025
         const crust=tint(0xee9744,.78+.35*r())
         m.cone(X,Y,z+.18,.089,.111,.063,crust,10)
         m.cone(X,Y+.063,z+.18,.111,.065,.059,tint(crust,1.14),10)
         for(let q=-1;q<=1;q++){
           const U=X+q*.044
           m.beam([U-.011,Y+.126,z+.206],[U+.012,Y+.075,z+.284],.012,0xfed48d)
         }
       }
       B(u,base+.029,.316,span,.029,.012,brass)
       B(u,base+.046,.324,.112,.073,.008,0xe7dcb6)
     }
   }else if(kind==='coffee'){
     for(let j=-1;j<=1;j++){
       const X=x+u+span*j*.312,Y=y+.303,Z=z+.17
       const glaze=[0xb34028,0xffe6c1,0x33797d][j+1]
       m.cone(X,Y,Z,.089,.107,.019,0xe9d5a9,12)
       m.cone(X,Y+.019,Z,.048,.077,.124,glaze,12)
       m.cone(X,Y+.143,Z,.077,.077,.008,0xffedc3,12)
       m.cone(X,Y+.151,Z,.069,.069,.003,0x4b2819,12)
       const grip=a=>[X+.062+.052*sin(a),Y+.089+.042*cos(a),Z]
       for(let k=0;k<6;k++)m.beam(grip(k*.57),grip((k+1)*.57),.013,glaze)
       B(X-x,.393,.056,.093,.162,.085,tint(0x653c26,1+r()*.64))
     }
   }else if(kind==='flowers'){
     const X=x+u
     m.cone(X,y+.304,z+.17,.074,.129,.229,0x9ea3ab,10)
     for(let q=0;q<11;q++){
       const d=.06+r()*.136,U=X+cos(q*2.4)*d,V=z+.17+sin(q*2.4)*d*.55,Y=y+.645+.163*r()
       m.beam([X,y+.418,z+.17],[U,Y,V],.014,0x54752e)
       m.cone(U,Y,V,.017,.051,.054,[0xc63426,0xf7ba4b,0xfef1ce][i%3],6)
     }
   }else if(kind==='pharmacy'||kind==='cosmetics'){
     const med=kind==='pharmacy',green=0x187660,ivory=0xf2eee0
     const color=(med?[green,0x327da3,0xba5734]:[0xad626b,0x8e7897,0xb68947])[(seed+i)%3]
     const side=i%2?1:-1
     for(let j=0;j<2;j++){
       const X=u+side*(j*.188-.041),H=j?.281:.394
       B(X,.301+H/2,.143,.171,H,.139,ivory)
       F(X,.331,.214,.171,.061,color)
       F(X,.416,.214,.114,.013,0x53626b)
       if(med){
         F(X,.301+H-.124,.214,.035,.101,green)
         F(X,.301+H-.091,.215,.101,.035,green)
       }else F(X,.301+H-.094,.214,.085,.063,color)
     }
     const X=x+u-side*.226,Z=z+.192,glass=med?0x703416:color
     m.cone(X,y+.301,Z,.073,.073,.205,glass,10)
     m.cone(X,y+.506,Z,.073,.037,.047,glass,10)
     m.cone(X,y+.553,Z,.042,.042,.063,med?ivory:brass,10)
     m.cone(X,y+.35,Z,.075,.075,.096,ivory,10)
     F(X-x,.389,.269,.081,.021,color)
     if(!med){
       B(X-x,.647,.192,.025,.062,.025,brass)
       B(X-x+side*.037,.685,.192,.119,.021,.032,ivory)
     }
   }else if(kind==='optics'){
     const frame=i%2?0xe5a457:0xf2e5c7
     B(u,.324,.172,.41,.047,.208,0xebd8b2)
     B(u,.47,.141,.029,.25,.029,brass)
     B(u,.593,.18,.034,.027,.093,brass)
     B(u,.593,.232,.085,.019,.021,frame)
     for(const s of [-1,1]){
       const rim=(j,r)=>[x+u+s*.137+r*cos(j*PI/6),y+.572+r*.76*sin(j*PI/6),z+.233]
       for(let j=0;j<12;j++){
         m.quad(rim(j,.111),rim(j+1,.111),rim(j+1,.092),rim(j,.092),frame)
         m.tri(rim(j,.092),rim(j+1,.092),rim(0,0),0x526c78,16)
       }
       m.beam([x+u+s*.235,y+.593,z+.233],[x+u+s*.218,y+.565,z+.049],.019,frame)
     }
   }else if(kind==='shoes'){
     const leather=[0x8c492a,0x393133,0x753431][i%3],sole=0x252326
     const X=u-.091,H=i%2?.23:.347
     B(u,.354,.178,.536,.106,.254,0xc3a17c)
     B(u,.432,.178,.431,.05,.151,sole)
     B(u-.019,.51,.178,.364,.106,.144,leather)
     m.cone(x+u+.139,y+.457,z+.178,.076,.068,.091,leather,10)
     m.cone(x+X,y+.541,z+.178,.089,.098,H,leather,10)
     m.cone(x+X,y+.541+H,z+.178,.102,.102,.041,0xe3c9a3,10)
     B(X,.614,.178,.194,.033,.195,sole)
     F(X+.04,.603,.278,.043,.05,brass)
   }else if(kind==='clothes'){
     const wool=[0x964638,0x315055,0xcba365,0x504354][i%4],Y=y+1.23
     B(u,1.411,.158,w/n,.033,.039,brass)
     B(u,1.32,.158,.018,.18,.018,brass)
     for(const s of [-1,1]){
       const shoulder=[x+u+s*.185,Y-.066,z+.158]
       m.beam([x+u,Y,z+.158],shoulder,.028,brass)
       m.beam(shoulder,[x+u+s*.277,Y-.513,z+.158],.112,wool)
     }
     B(u,.891,.158,.347,.592,.142,wool)
     B(u,1.187,.158,.176,.089,.16,tint(wool,.72))
     B(u,.622,.158,.356,.063,.151,tint(wool,.72))
     for(let j=0;j<3;j++)F(u,.741+.048*j,.231,.347,.019,0xeedfbf)
   }else if(food){
     const count=span<.51?1:3
     for(let j=0;j<count;j++){
       const X=x+u+span*(j-(count-1)/2)*.31,Y=y+.303
       m.cone(X,Y,z+.182,.074,.071,.223,0x624636,10)
       m.cone(X,Y+.223,z+.182,.072,.032,.082,0x5b4127,10)
       m.cone(X,Y+.305,z+.182,.031,.031,.098,0x604432,8)
       m.cone(X,Y+.403,z+.182,.037,.037,.024,brass,8)
       F(X-x,.355,.258,.115,.096,0xdfb66f)
     }
   }else if(watch||kind==='amber'){
     B(u,.397,.161,span*.74,.183,.208,0x392c2b,8)
     if(watch){
       const tick=(j,d)=>[x+u+d*cos(j*PI/12),y+.764+d*sin(j*PI/12),z+.233]
       for(let j=0;j<24;j++){
         m.quad(tick(j,.271),tick(j+1,.271),tick(j+1,.24),tick(j,.24),brass)
         m.tri(tick(j,.24),tick(j+1,.24),tick(0,0),0xe9ce99)
       }
       for(let j=0;j<12;j++)F(u+.206*sin(j*PI/6),.751+.206*cos(j*PI/6),.24,.014,.026,0x271e18)
       for(let j of [3+i,11-2*i])m.beam([x+u,y+.764,z+.252],[x+u+.17*sin(j*PI/6),y+.764+.17*cos(j*PI/6),z+.252],.015,0x382625)
     }else if(kind==='amber'){
       m.cone(x+u,y+.49,z+.145,.115,.187,.31,0xc0ad8e,10)
       m.cone(x+u,y+.8,z+.145,.187,.059,.089,0xe7cda6,10)
       for(let j=-6;j<=6;j++)B(u+.022*j,.656+.0018*j*j,.303,.026,.032,.026,brass)
     }
   }else if(i%2===0){
     m.cone(x+u,y+.301,z+.167,.078,.115,.179,0xb67350,10)
     m.cone(x+u,y+.48,z+.167,.122,.122,.038,0xd18c60,10)
     for(let j=-3;j<=3;j++){
       const leaf=(f,d)=>[x+u+j*.086*f+d,y+.508+(.47-.077*abs(j))*f,z+.167+.068*sin(j)*f]
       m.quad(leaf(0,0),leaf(.61,.052),leaf(1,0),leaf(.61,-.052),j%2?0x587344:0x849254)
     }
   }
 }
 if(books||food){
   m.glow(x,y+h-.109,z+.376,.773,0xf09a46)
   if(w>1.51&&kind!=='bakery'&&kind!=='food')m.decal(x-w*.289,y+h*.581,z+.342,.327,.423,books?2:3)
 }
}

// Blue enamel plates share glyphs in the sign atlas. A new combination
// (e.g. 26А) does not reserve a whole new tile on each worker.
function courtNumber(m,x,y,z,text){
 if(!text)return
 const nums=String(text),w=.15+.16*max(1.5,nums.length)
 m.box(x,y,z-.027,w+.036,.343,.048,0xc0c7c7)
 m.box(x,y,z-.01,w,.305,.018,0x1d4261)
 for(let i=0;i<nums.length;i++)m.label(x+(i-(nums.length-1)/2)*.16,y,z,.163,.287,nums[i],'#f6f1db','#1d4261',0,'houseDigit')
}
// Project the actual entrance axes onto a wall section. The interval
// between adjacent landings determines how many apartment windows fit.
function courtAxes(id,edge){
 return (staircaseOSM[id]||[]).filter(s=>s[0]===edge)
}
function courtElevation(m,{osm,axes,w,h,n,grade,paint,accent,variant=0,service=false}){
 const steel=0x343b3e,frost=0xd7dcdc,band=tint(paint,.82),step=(h-.39)/n
 const pane=(x,y,z,W,H,c,t=0)=>m.quad([x-W/2,y,z],[x+W/2,y,z],[x+W/2,y+H,z],[x-W/2,y+H,z],c,t,W*.64,H*.64)
 const jamb=(x,y,z,W,H,C)=>pane(x,y,z,W,H,C,10)
 const primer=[0x3e554e,0x424e5b,0x674038,0x4f5659,0x534635]
 const landing=(x,y,num,j)=>{
   const tone=primer[(osm+j*3)%primer.length],wide=variant===1,frame=wide?accent:tint(paint,.71)
   const W=wide?2.16:1.88,d=wide?.29:.16
   const base=relief.grade(m.x+x*m.c,m.z-x*m.s)-y-m.y
   const [,crest]=streetFoot(m,x,.454,W+.16,.954,base)
   y=max(y,crest-.006)
   m.box(x,y+1.12,d/2-.022,W,2.526,d+.051,frame,21)
   jamb(x,y+.045,d+.011,1.35,2.226,0x1b2122)
   jamb(x,y+.09,d+.026,1.211,2.124,tone)
   jamb(x-.405,y+.09,d+.034,.038,2.108,steel)
   m.box(x+.442,y+1.07,d+.102,.05,.361,.102,0x979586)
   m.box(x-.711,y+1.335,d+.06,.164,.296,.091,steel)
   for(let q=0;q<3;q++)jamb(x-.711,y+1.238+q*.044,d+.108,.099,.013,0xb7b6ac)
   if(wide)for(const dx of [-.26,.27])pane(x+dx+.09,y+1.595,d+.052,.427,.453,0x80969b,16)
   const depth=variant===2?.935:1.17
   m.box(x,y+2.416,depth/2-.018,W+.324,.141,depth,variant===2?steel:0x9a9587,21)
   m.flat(x,y+2.489,depth/2-.018,W+.361,depth+.045,frost,3)
   if(variant!==1)for(const s of [-1,1])m.beam([x+s*.843,y+1.907,d],[x+s*.843,y+2.359,depth-.088],.046,steel)
   stoneStep(m,x,y+.0565,.454,W+.16,.954,0x777677,base)
   m.flat(x,y+.061,.621,1.04,.486,0x464344,5)
   m.shadow(x,y+.027,.68,2.84,1.681)
   courtNumber(m,x,y+2.102,d+.098,num)
   m.box(x,y+2.299,d+.162,.347,.069,.216,steel)
   m.flat(x,y+2.338,d+.16,.351,.226,0x777878)
   if((osm+j)%4!==2){
     pane(x,y+2.238,d+.273,.243,.047,0xffdb9c,-1)
     m.glow(x,y+2.196,d+.292,.344,0xe8c08a)
   }
   if(variant===0||wide){
    const u=x+(x>0?-1:1)*1.309
    if(abs(u)+.32<w/2){
     m.box(u,y+1.445,.061,.551,.759,.104,steel)
     pane(u,y+1.116,.117,.477,.652,0x817460,21)
     for(let q=0;q<4;q++)pane(u+.108*(q%2?1:-1),y+1.177+floor(q/2)*.287,.126,.177,.223,q===j%4?0xdbb87e:0xd9d4c3)
    }
   }
 }
 const windowPane=(x,y,W,H,stair,salt)=>{
   const frame=stair?0xc6c6bf:salt%9?0xe0dfd6:0x785849
   jamb(x,y-.052,.066,W+.135,H+.117,frame)
   const lit=stair?salt%8===1:salt%23===1
   pane(x,y,.077,W,H,lit?0xffdda5:stair?0x8e999b:0xcdc8be,lit?12:stair?16:29+salt%4)
   if(stair)jamb(x,y+H*.676,.084,W,.063,frame)
   else jamb(x-W*.105,y,.084,.049,H,frame)
   jamb(x,y-.11,.217,W+.212,.091,0x93918a)
   m.flat(x,y-.016,.111,W+.239,.216,frost,3)
 }
 pane(0,-.076,.042,w,.657,variant===1?accent:0x77706a,21)
 const stops=[-w/2,...axes.map(q=>q[1]),w/2]
 for(const [j,[,x,num]] of axes.entries()){
   const y=grade(x)
   pane(x,.514,.054,1.845,h-.734,variant===1?tint(paint,1.075):band,variant===2?7:6)
   landing(x,y,num,j)
   if(osm===90443445)pane(x,2.632,.058,2.49,h-2.905,0xb7a3a0,6)
   if(osm===102611488&&num==='6'){
     const u=x-2.531
     m.box(u,y+1.315,.096,2.743,2.629,.257,0xe8e5de,21)
     for(let k=0;k<15;k++)jamb(u,y+.677+k*.102,.235,2.31,.093,0xb8bfc2)
     for(let f=1;f<n;f++){
       const v=f*step+.47
       m.box(u,v,.358,3.291,.159,.782,0x67696b,21)
       jamb(u,v+.064,.763,3.224,.814,f===1?0x337e72:0x939e9b)
       for(let d of [-1,1])m.box(u+d*1.576,v+.452,.424,.075,.847,.72,steel)
       m.box(u,v+.907,.763,3.236,.058,.068,steel)
     }
   }
   for(let q=1;q<n;q++){
     const Y=2.851+(q-1)*step
     windowPane(x,Y,variant===1?1.293:.901,variant===2?1.16:1.388,true,osm+q+j*3)
     if(variant===1)pane(x,Y+1.53,.057,1.83,.396,accent,11)
   }
 }
 // The old inspection point is a small basement hatch if it lies
 // between two numbered entrances. Never add duplicate action targets.
 if(service&&!axes.some(q=>abs(q[1])<1.53)){
   const y=grade(0)
   m.box(0,y+.98,.096,1.372,2.047,.212,steel,23)
   pane(0,y+.145,.21,1.134,1.692,0x525658,23)
   m.box(.467,y+1.01,.248,.055,.23,.087,0xb4ad9a)
 }
 for(let q=1;q<stops.length;q++){
   const l=stops[q-1]+(q===1?.34:1.13),r=stops[q]-(q===stops.length-1?.34:1.13)
   if(r-l<1.067)continue
   const bays=max(1,Math.round((r-l)/2.535)),pitch=(r-l)/bays
   for(let k=0;k<bays;k++){
     const x=l+pitch*(k+.5),W=min(pitch*.69,((k+q+variant)%3===1)?1.696:1.302)
     for(let f=0;f<n;f++){
       if(!f&&service&&abs(x)<1.53)continue
       const Y=.831+f*step
       windowPane(x,Y,W,min(1.439,step-.745),false,osm+q*7+k*31+f*13)
       if(!f&&(k+q)%2)jamb(x,.193,.072,min(.751,W*.631),.246,steel)
     }
   }
 }
 for(const s of [-1,1]){
   const X=s*(w/2-.165)
   m.box(X,h*.5,.111,.099,h,.113,0x686967)
   for(let y=.868;y<h;y+=step)m.box(X,y,.116,.148,.066,.136,steel)
 }
 if(variant===0){
   const H=2.69
   m.box(0,H,.166,w,.052,.054,0xb1934c)
   for(const [,x] of axes)m.box(x+.914,1.54,.166,.057,2.347,.057,0x9d8041)
 }
}

// Ivannikova 1A–1B. Centre the opening on the mapped service road. The
// opposing walls are slightly skewed, so project each portal separately.
function ivannikovaDrive(ctx,p,job,H,base){
 const {lineWall}=ctx,peach=0xe0aa8e,stone=0xb38975,ivory=0xe7ded0,coal=0x323640
 const portals=[],radius=1.49,clearance=3.73
 for(const [i,X,Z] of [[1,-318.05,-563.58],[6,-325.48,-562.58]]){
   const x=p[i*2],z=p[i*2+1],u=p[(2*i+2)%p.length],v=p[(2*i+3)%p.length]
   const L=hypot(u-x,v-z),a=Math.atan2(v-z,x-u),c=cos(a),s=sin(a)
   const dx=(x+u)/2,dz=(z+v)/2,offset=(X-dx)*c-(Z-dz)*s
   const pt=t=>[dx+t*c,dz-t*s],l=offset-radius,r=offset+radius
   const west=i===6
   portals.push([pt(l),pt(r)])
   lineWall(u,v,...pt(l),.09,H)
   lineWall(...pt(r),x,z,.09,H)
   job(dx,dz,m=>{
     const face=(t,y,d,w,h,col,tex=0)=>m.quad([t-w/2,y,d],[t+w/2,y,d],[t+w/2,y+h,d],[t-w/2,y+h,d],col,tex,w/3,h/3)
     const glazing=(t,y,d,w,h)=>{
       face(t,y,d,w,h,ivory)
       face(t,y+.056,d+.01,w-.114,h-.112,0xa7b0b3,17)
       face(t+w*.099,y,d+.02,.044,h,ivory)
     }
     face(0,clearance,0,L,H-clearance,peach,6)
     m.box(0,H-.124,0,L+.01,.215,.349,stone,21)
     m.flat(0,H-.011,0,L+.02,.36,0xdedee1,3)
     // The stair towers stand above the tiled roof. Their lower returns
     // stop at the portal jambs, leaving the full road clearance.
     if(west){
       for(const side of [-1,1]){
         const t=offset+side*2.9
         m.box(t,H+.532,-.976,2.77,1.173,2.336,0xdac0ab,6)
         m.flat(t,H+1.128,-.976,2.874,2.451,0xd9d9db,3)
         for(const d of [-1,1])face(t+d*.464,H+.427,.209,.101,.329,coal)
         m.box(t,H*.5,.014,2.827,H,.071,0xcea88f,6)
       }
       for(const j of [2,3,4]){
         const y=.923+j*2.674
         m.box(offset,y+.441,.236,2*radius-.155,2.176,.471,0x977967,6)
         glazing(offset,y-.082,.482,2*radius-.22,1.529)
         for(const k of [-1,1])face(offset+k*.764,y-.082,.514,.053,1.529,ivory)
         m.box(offset,y-.247,.251,2*radius-.078,.278,.556,0xcdbca6,21)
       }
     }
     for(const [A,B,sign] of [[-L/2,l,-1],[r,L/2,1]]){
       const mid=(A+B)*.5,w=B-A
       face(mid,-.72,0,w,clearance+.72,peach,6)
       face(mid,-.227,.019,w,1.067,stone,21)
       m.box(mid,.836,.04,w,.085,.138,0xd6b296,21)
       const tower=west?offset+sign*2.9:0
       if(west){
         const door=sign>0?0:tower
         const y=relief.grade(...pt(door))-base
         face(tower,.35,.052,2.77,H-.54,0xc3a493,21)
         m.box(door,y+1.069,.107,1.204,2.206,.197,0x523c37,23)
         face(door-.363,y+.88,.215,.062,.357,0xac9f89)
         m.box(tower,y+2.251,.44,2.886,.127,1.022,0x7d7772,21)
         m.flat(tower,y+2.319,.44,2.925,1.067,0xdde2e2,3)
         m.tread(door,y+.001,.315,1.56,.116,.692,0x89857e,21)
         courtNumber(m,tower,y+2.607,.13,sign>0?'1А':'1Б')
         for(let j=0;j<4;j++)glazing(tower,3.015+j*2.7,.091,.82,1.28)
       }
       const lo=A+(west&&sign>0?2.894:0),hi=B-(west&&sign<0?2.894:0)
       const bays=max(2,Math.round((hi-lo)/2.433)),pitch=(hi-lo)/bays
       for(let j=0;j<bays;j++){
         const t=lo+(j+.5)*pitch
         for(let f=0;f<5;f++){
           const y=.923+f*2.674
           if(!west&&j===(sign<0?0:bays-1)){
             m.box(t,y-.191,.168,pitch-.086,.12,.554,0x746e63,21)
             glazing(t,y-.13,.442,pitch-.11,1.673)
             face(t-pitch*.249,y-.132,.466,.044,1.675,ivory)
             face(t,y-.44,.456,pitch-.097,.325,0xb7b5ae,21)
           }else if(f!==1||abs(t-offset)>2.261)glazing(t,y,.067,min(1.37,pitch*.68),1.346)
         }
       }
     }
     face(offset,clearance,.026,3.237,.212,0xc88f74,21)
     if(!west)for(let j=0;j<3;j++)glazing(offset,6.248+2.674*j,.074,1.562,1.411)
   },false,a)
 }
 const [[a,b],[d,c]]=portals
 const at=(p,h)=>[p[0],h,p[1]]
 for(const [u,v] of [[a,c],[d,b]])lineWall(...u,...v,.084,clearance)
 job(-321.75,-563.08,m=>{
   m.at()
   for(const [u,v] of [[a,c],[d,b]]){
     for(const [y,h,col] of [[-.62,.289,stone],[.289,1.616,0x96948f],[1.616,clearance,0xd7c3ac]]){
       m.quad(at(u,y),at(v,y),at(v,h),at(u,h),col,21,2.42,.825)
     }
   }
   m.quad(at(a,clearance),at(b,clearance),at(d,clearance),at(c,clearance),0x92877a,21,1,2.4)
   for(let j=1;j<=3;j++){
     const side=(u,v)=>[mix(u[0],v[0],j/4),clearance-.068,mix(u[1],v[1],j/4)]
     m.beam(side(a,c),side(b,d),.128,0x756955)
   }
   // The yellow lane separators are a low row along the north wall.
   for(let j=0;j<7;j++){
     const x=mix(-318.05,-325.48,(j+.46)/7)-.139,z=mix(-563.58,-562.58,(j+.46)/7)-1.031
     const y=relief.grade(x,z)-base+.035
     m.cone(x,y,z,.156,.121,.087,0xd59816,8)
     m.cone(x,y+.087,z,.121,.019,.054,0xf2bc38,8)
   }
   m.box(-321.74,clearance-.164,-563.08,.61,.079,.157,0xffd791,-1)
 })
 ctx.light(-321.74,clearance-.32,-563.08,4.76,0xecc096)
}
