'use strict'
// Oktyabrskaya 3 and the small riverside pavilion, 2/3.
// Use the original perimeter and existing locked-door interaction, including
// the height of the camera blockers. The gables are purely architectural.
function october(ctx,osm,k,n,p,t){
 const school=osm===148564504
 if(!school&&osm!==159826327)return false
 const edges=[]
 ctx.corners(p,(x,z,u,v,L,a)=>{
   ctx.lineWall(x,z,u,v,.063,(n===1?3.62:n*2.68)+.34)
   edges.push({x:(x+u)/2,z:(z+v)/2,L,a:a+PI})
 },true)
 const door=edges.reduce((a,b)=>a.L>b.L?a:b),{x,z,a}=door
 ctx.spot(x+.47*sin(a),z+.47*cos(a),'locked',undefined,a)
 if(rng(osm%1327339)()<.59)ctx.light(x+sin(a),2.7,z+cos(a),4.5,0xc08d60)
 const floorY=relief.grade(x,z)
 const brick=0xc07858,ox=0x9d503d,soot=0x503936,stone=0xb99d81,ivory=0xe8cda3
 const snow=0xdedfdc,steel=0x43484d,pipe=0x6a645c,wood=0x523c33,glass=0x748894
 function plane(m,x,y,z,w,h,col,tex=0,u=1,v=1){
  m.quad([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],col,tex,u,v)
 }
 // Shallow raised trim with a lit upper ledge, front, dark soffit and two returns.
 function band(m,x,y,z,w,h,d,c,tex=0){
  plane(m,x,y,z+d,w,h,c,tex,w/2.5,h/2)
  m.flat(x,y+h,z+d/2,w,d,tint(c,1.08))
  m.flat(x,y,z+d/2,w,d,tint(c,.49))
  for(let u of [x-w/2,x+w/2])m.quad([u,y,z],[u,y+h,z],[u,y+h,z+d],[u,y,z+d],tint(c,.68))
 }
 function segment(m,x,y,w,r,z,trim,col,deep,count){
   const f=(t,d=0,q=z)=>[x+(w*.5+d)*cos(PI*t/count),y+(r+d)*sin(PI*t/count),q]
   for(let j=0;j<count;j++){
    const u=j+.018,v=j+.982
    let c=tint(col,.88+.05*((j*7)%4))
    m.quad(f(u),f(v),f(v,trim),f(u,trim),c)
    m.quad(f(u),f(v),f(v,0,deep),f(u,0,deep),tint(c,.56))
    m.quad(f(u,trim),f(v,trim),f(v,trim,deep),f(u,trim,deep),tint(c,1.09))
   }
 }
 function casement(m,x,y,w,h,top,rich){
   const y1=y+h,arch=rich
   plane(m,x,y-.038,.02,w+.15,h+.12,0x362a29)
   plane(m,x,y,.048,w,h,0xd1beb1,16)
   for(let s of [-1,1])plane(m,x+s*(w*.5-.024),y,.065,.053,h,ivory)
   plane(m,x,y,.071,.053,h,ivory)
   plane(m,x,y+h*.68,.079,w,.052,ivory)
   band(m,x,y-.118,.008,w+.29,.121,.211,stone,21)
   if(!rich)return
   if(arch){
    const r=top?.255:.137
    segment(m,x,y1-.023,w+.075,r,.129,.19,ox,.013,9)
    for(let i=0;i<8;i++){
     const pt=j=>[x+(w*.5+.039)*cos(PI*j/8),y1+r*sin(PI*j/8),.047]
     m.tri([x,y1-.04,.041],pt(i),pt(i+1),wood)
    }
    if(top)for(let k=-2;k<=2;k++)m.beam([x,y1-.03,.057],[x+w*.49*sin(k*.58),y1+r*cos(k*.58),.057],.025,ivory)
   }else band(m,x,y1,.016,w+.181,.112,.099,ox,7)
   for(let s of [-1,1]){
    const u=x+s*(w*.5+.104)
    plane(m,u,y,.051,.157,h,ox,7,.08,h*.49)
    for(let dy of [.014,h-.18])band(m,u,y+dy,.051,.184,.146,.091,stone)
   }
   m.flat(x,y+.011,.136,w+.173,.171,snow,3)
 }
 function arcade(m,x,w,entry){
   const r=w*.465,Y=2.128,bg=0x362927
   plane(m,x,.085,.023,w,Y,bg)
   for(let i=0;i<14;i++){
    const rim=j=>[x+w*.5*cos(j*PI/14),Y+.014+r*sin(j*PI/14),.025]
    m.tri([x,Y-.01,.025],rim(i),rim(i+1),bg)
   }
   segment(m,x,Y,w,r,.16,.227,ox,.018,17)
   for(let s of [-1,1]){
    const X=x+s*(w*.5+.113)
    band(m,X,.094,0,.224,Y-.102,.161,brick,7)
    for(let [y,h] of [[.035,.308],[Y-.187,.153],[Y-.061,.08]])band(m,X,y,-.004,.325,h,.232,stone,21)
   }
   band(m,x,Y+r-.052,.081,.166,.305,.137,ivory,21)
   if(entry){
    for(let s of [-1,1]){
     plane(m,x+s*w*.236,.153,.078,w*.453,Y-.185,0xcdab89,26)
     plane(m,x+s*w*.236,1.093,.091,w*.319,.84,0x826b57,16)
     m.box(x+s*.11,1.106,.151,.039,.266,.04,0xc59154)
    }
    band(m,x,.004,0,w+.123,.137,.315,stone,21)
    for(let u=-2;u<=2;u++){
     const t=u*.505
     m.beam([x,Y,.1],[x+w*.487*sin(t),Y+r*cos(t),.1],.031,pipe)
    }
    band(m,x,Y-.044,.038,w,.087,.11,wood)
   }else{
    // Grilled casements in the low arcade, set above a rough stone plinth.
    plane(m,x,.635,.043,w-.117,Y-.636,0xb7b4ab,16)
    plane(m,x,.016,.052,w-.112,.625,stone,21)
    for(let j=-4;j<=4;j++){
     let X=x+w*j*.102,H=Y-.64+r*Math.sqrt(1-j*j*.041616)
     plane(m,X,.637,.102,.017,H,steel)
    }
    for(let j of [.65,1.93])band(m,x,j,.065,w,.031,.04,steel)
   }
 }
 function orphan(m,i,L){
  const front=i===0||i===2,rich=front||i===1,back=i===6
  const side=L*.5,H=9.81
  // The Karbysheva end is a blind fire wall. Two pairs of lights sit
  // below the upper pair in the stepped attic, clear of the hipped roof.
  if(i===3){
   const clay=0xb4543c
   plane(m,0,-1.02,0,L+.012,H+1.02,clay,7,L/2.46,(H+1.02)/2.07)
   band(m,0,-.61,0,L,1.016,.087,0x816659,21)
   for(const s of [-1,1])band(m,s*(side-.172),.37,0,.273,H-.42,.106,ox,7)
   for(const y of [3.36,9.52])band(m,0,y,0,L,.095,.134,ox,7)
   casement(m,0,1.02,.739,1.083,false,false)
   for(let j=0;j<5;j++){
    const w=L*(1-.185*j),y=H-.083+j*.894
    m.box(0,y+.447,-.103,w,.902,.206,clay,7,2.38)
    const cap=j===4?w:L*.0925
    for(const s of (j===4?[0]:[-1,1])){
     const x=s*(w-cap)*.5
     m.box(x,y+.89,-.103,cap+.071,.082,.313,soot)
     m.flat(x,y+.939,-.103,cap+.074,.318,snow,3)
    }
   }
   for(const s of [-1,1]){
    for(const x of [1.894,2.47])casement(m,x*s,10.192,.386,.688,false,false)
    casement(m,s*.559,11.551,.443,.73,false,false)
   }
   return
  }
  plane(m,0,-1.02,0,L+.012,H+1.02,brick,7,L/2.46,(H+1.02)/2.07)
  plane(m,0,-1.023,.014,L,1.738,0x998778,21,L/2,.72)
  m.shadow(0,.039,0,L*1.638,2.4)
  for(let [y,h,d,c] of [[3.177,.262,.111,ox],[3.451,.125,.176,stone],[6.341,.153,.092,ox],[6.495,.07,.159,ivory],[9.071,.223,.118,ox],[9.4,.155,.145,brick],[9.602,.191,.23,soot]]){
   band(m,0,y,0,L+.065,h,d,c,c===ox||c===brick?7:0)
  }
  if(rich){
   const N=Math.round(L/.286)
   for(let j=0;j<N;j++)plane(m,(j+.5-N/2)*L/N,9.308,.099,.149,.143,0x743c31)
  }
  const bays=[5,1,4,4,1,1,6,3][i],w=L/bays
  for(let j=0;j<bays;j++){
   const X=i===2?[-2.13,-.612,.612,2.13][j]:(j+.5-bays/2)*w,W=i===2?([0,3].includes(j)?1.05:.68):min(w*.566,1.152)
   for(let floor of [1,2])casement(m,X,floor===1?4.064:7.093,W,floor===1?1.782:1.482,floor===2,rich)
   if(i===2)continue
   if(front||i===1){
    arcade(m,X,min(1.97,w*.725),i===0&&j===0)
   }else if(back&&j===3){
    arcade(m,0,1.63,true)
   }else{
    const x=back&&j===2?X-.793:X
    if(!back||j!==2){
      casement(m,x,1.108,W,1.472,false,false)
      plane(m,x,.178,.044,W,.384,0x242226)
      for(let q=-2;q<=2;q++)plane(m,x+q*.163,.184,.062,.025,.365,pipe)
    }
   }
  }
  if(i===2){
   // The wide brick arch on the short street wing encloses a triplet of narrow windows.
   segment(m,0,1.11,4.52,2.11,.152,.231,ox,.013,25)
   for(let s of [-1,1])band(m,s*2.381,.092,.008,.23,1.018,.146,ox,7)
   for(let s of [-1,0,1]){
    const x=s*1.126,h=s?1.011:1.335
    casement(m,x,.954,.71,h,false,true)
    for(let j=-2;j<=2;j++)plane(m,x+j*.132,.972,.156,.016,h,steel)
    band(m,x,1.747,.124,.764,.029,.045,steel)
   }
   plane(m,0,2.687,.036,.761,.307,stone,21)
   for(let s of [-1,1]){
    band(m,s*1.967,3.669,0,1.118,.315,.13,stone)
    m.label(s*1.967,3.826,.14,.966,.271,s<0?'1904':'2022','#634733','#e4cba3',0,'enamel')
   }
   m.address(0,-side+.254,1.67,.039,.336,.383,'3','#edf0e7','#204469',0,'enamel')
  }
  if(i===0||i===2||i===6){
   let u=side-.19
   m.cone(u,.3,.202,.062,.062,H-.55,pipe,7,10)
   for(let y=.725;y<9.5;y+=1.46)m.box(u,y,.104,.146,.049,.261,steel)
   m.beam([u,.314,.202],[u,.138,.38],.113,pipe)
  }
 }
 function roof(m){
   // The long school wing has a return on the north side. The two
   // ridgelines meet above the crook in this L-shaped footprint.
   const h=9.78,H=12.74,c=0xa8553d
   const section=(u,v,len,d,axis)=>{
    const P=(x,y,z)=>axis?[u+z,y,v-x]:[u+x,y,v+z]
    const r=d*.5,B=axis?len:len-r
    for(const s of [-1,1]){
     const D=d*.5*s
     m.quad(P(0,h,D),P(len,h,D),P(B,H,0),P(r,H,0),c,25,len/2,2)
     if(!axis||s<0)m.tri(P(s<0?0:len,h,-r),P(s<0?0:len,h,r),P(s<0?r:B,H,0),c,25)
     m.beam(P(0,h+.029,D),P(len,h+.029,D),.133,snow,3)
     m.beam(P(0,h+.045,D),P(r,H,0),.128,ox)
     if(!axis)m.beam(P(len,h+.045,D),P(B,H,0),.134,ox)
    }
    m.beam(P(r,H,0),P(B,H,0),.185,ox)
   }
   section(1.476,-6.544,14.441,6.51,false)
   section(3.045,.063,7.991,6.35,true)
   // Eyebrow dormers. Each sinuous lid curves back up to the tiled plane.
   for(let [x,z] of [[3.06,-.636],[8.65,-4.014],[12.72,-4.014]]){
    const q=(j,dz=0,w=1)=>[x+j*.133,10.368+.611*dz+w*.51*(.5+.5*cos(j*PI/10))**2,z-dz]
    for(let j=-10;j<10;j++){
     m.quad(q(j),q(j+1),q(j+1,1,0),q(j,1,0),c,25)
     m.quad(q(j,0,0),q(j+1,0,0),q(j+1),q(j),0x302a29)
     m.beam(q(j),q(j+1),.064,stone)
    }
    for(let j=-3;j<=3;j++)m.beam(q(j,0,0),q(j),.03,ivory)
   }
   m.flat(3.122,h,-7.77,6.44,.613,ox,25)
   for(let x of [3.69,9.54,14.13]){
    m.box(x,H-.28,-5.7,.656,1.469,.668,brick,7,2.2)
    m.box(x,H+.434,-5.7,.793,.186,.775,soot)
    m.box(x,H+.547,-5.7,.803,.066,.796,snow)
   }
 }
 function bakery(m,i,L){
  const end=i%2===0,w=L/(end?4:6),bays=end?4:6
  const frame=0x394246,walnut=0x885d42
  plane(m,0,-.8,0,L+.012,4.059,frame,10,L/3,1)
  band(m,0,-.76,0,L,1.08,.112,0x8c8173,21)
  for(let j=0;j<bays;j++){
   const x=(j+.5-bays/2)*w,entry=i===1&&(j===2||j===3)
   plane(m,x,.331,.024,w-.062,2.445,glass,17)
   for(let s of [-1,1]){
    plane(m,x+s*w*.482,.312,.046,.069,2.589,frame)
    plane(m,x+s*w*.411,.468,.055,.022,2.069,0x7b878a)
   }
   for(let y of [.365,2.329,2.73])band(m,x,y,.039,w-.011,.056,.031,frame)
   if(entry){
    m.box(Math.sign(x)*.198,1.273,.13,.033,.649,.037,0xb5ab9d)
    for(let y of [1,1.53])m.box(Math.sign(x)*.198,y,.089,.033,.03,.13,steel)
   }else{
    band(m,x,.273,.012,w-.105,.647,.072,walnut,8)
    for(let q=-4;q<=4;q++)plane(m,x+q*w*.092,.305,.097,.022,.583,wood)
    band(m,x,.907,.037,w-.052,.089,.142,wood)
    m.flat(x,1.001,.145,w-.081,.13,snow,3)
   }
  }
  band(m,0,2.812,0,L+.056,.512,.167,0x44433f,8)
  band(m,0,3.339,0,L+.163,.094,.291,snow,3)
  m.shadow(0,.049,0,L*1.43,2.27)
  if(i===0||i===1||i===3){
    m.label(0,3.072,.174,4.418,.428,'ЛЕВ БОРОДИНСКИЙ','#f5d9a1','#3d3632',0,'shop')
    const N=Math.ceil(L/.32)
    let prev
    for(let q=0;q<=N;q++){
      const X=L*(q/N-.5),y=2.753-.166*abs(sin(q/N*PI*(end?2:3)))
      const pt=[X,y,.197]
      if(prev)m.beam(prev,pt,.013,steel)
      const lit=q%7!==0
      m.box(X,y-.042,.198,.047,.068,.043,lit?0xffdda1:0x827561,lit?-1:0)
      if(lit&&q%3===0)m.glow(X,y-.067,.218,.204,0xffb54e)
      prev=pt
    }
  }
  if(!end)return
  const R=L/2
  for(let j=0;j<16;j++){
    const f=(i,z)=>[R*cos(i*PI/16),3.327+1.244*sin(i*PI/16),z]
    m.tri([0,3.257,0],f(j,0),f(j+1,0),0x6f858e)
    m.beam(f(j,.018),f(j+1,.018),.097,frame)
    if(j%2===0)m.beam([f(j,0)[0],3.311,.008],f(j,.008),.044,frame)
    if(i===0){
     m.quad(f(j,.041),f(j+1,.041),f(j+1,-10.761),f(j,-10.761),j>4&&j<12?0xabb9c5:0x667380,j>4&&j<12?3:10,1,4)
     if(j%2===0)m.beam(f(j,.04),f(j,-10.768),.055,steel)
    }
  }
 }
 edges.forEach(({x,z,a,L},i)=>ctx.job(x,z,m=>school?orphan(m,i,L):bakery(m,i,L),false,a,floorY))
 if(school)ctx.job(p[6],p[7],roof,false,edges[2].a,floorY)
 return true
}
