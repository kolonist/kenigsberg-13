'use strict'
// Exhibition on the river side of the Exchange. Each bay is a groin
// vault, with two ribs running from the capitals to the central boss.
function museumHall(m){
 m.interior='museum'
 const W=8.24,A=4.16,S=7.65,N=-20.035,L=S-N,D=L/7,cz=(N+S)/2,pi=Math.PI
 const wall=(...b)=>walls.push(b),walls=[],lights=[],spots=[]
 const ink=0x202126,coal=0x12171d,gilt=0xc39858,bronze=0x725335,ivory=0xeee7d6,
  teal=0xb6a58c,sea=0xd2c7af,walnut=0x542a27,wine=0x6a222d,oak=0x884331,stone=0xc9baa1
 const b=(...a)=>m.box(...a),line=(...a)=>m.beam(...a),q=(...a)=>m.quad(...a)
 const {sin,cos,hypot,abs,min,max}=Math
 const face=(x,y,z,w,h,k,t=0,u=1,v=1)=>q([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],k,t,u,v)
 const side=(x,y,z,w,h,k,t=0,u=1,v=1)=>q([x,y,z-w/2],[x,y,z+w/2],[x,y+h,z+w/2],[x,y+h,z-w/2],k,t,u,v)
 const bulb=(x,y,z,r,c)=>lights.push([x,y,z,r,c])
 const base=2.237,rise=1.873
 function vault(x,z,w,d){
  for(let f=0;f<4;f++){
   const a=f*pi/2
   // Each of the four sectors is cut from a horizontal barrel. Along a
   // diagonal the adjacent curved surfaces share their closing vertices.
   function p(i,edge){
    const t=i*pi/14,u=sin(t),v=edge?1:abs(u)
    return [x+w*.5*(u*cos(a)-v*sin(a)),base+rise*cos(t),z+d*.5*(v*cos(a)+u*sin(a))]
   }
   for(let j=-7;j<7;j++){
    const k=tint(ivory,1-abs(j+.5)*.045)
    if(j===-7)m.tri(p(j,1),p(j+1,1),p(j+1,0),k)
    else if(j===6)m.tri(p(j,0),p(j,1),p(j+1,0),k)
    else q(p(j,0),p(j,1),p(j+1,1),p(j+1,0),k)
    const rib=t=>{let [x,y,z]=p(t,0);return [x,y-.032,z]}
    if(j>=0)line(rib(j),rib(j+1),.065,ivory)
   }
  }
  m.cone(x,base+rise-.131,z,.146,.219,.134,bronze,10)
 }
 function arch(x,z,w,along){

  for(let j=0;j<12;j++){
   const p=(i,t,d)=>{
    const a=i*pi/12,r=(w/2-t)*cos(a)
    return [x+(along?d:r),base+(rise-t*.932)*sin(a),z+(along?r:d)]
   }
   for(let d of [-.132,.132])q(p(j,0,d),p(j+1,0,d),p(j+1,.239,d),p(j,.239,d),teal)
   q(p(j,.239,-.132),p(j,.239,.132),p(j+1,.239,.132),p(j+1,.239,-.132),0x2a5155)
   q(p(j,.239,.138),p(j,.239,.154),p(j+1,.239,.154),p(j+1,.239,.138),gilt)
  }
 }
 function pillar(x,z){
  wall(x,z,.582,.582,base+.24)
  m.shadow(x,.03,z,1.95,1.73)
  for(const [y,h,r,R,k] of [[0,.108,.39,.39,ink],[.108,.104,.354,.301,sea],[.212,1.726,.299,.258,sea],[1.938,.096,.285,.315,bronze],[2.034,.058,.332,.338,walnut]]){
   m.cone(x,y,z,r,R,h,k,14,10)
  }
  for(let j=0;j<12;j++){
   const a=j*pi/6
   line([x+.296*cos(a),.214,z+.296*sin(a)],[x+.26*cos(a),1.924,z+.26*sin(a)],.011,0x4f7062)
  }
  b(x,2.117,z,.72,.096,.72,walnut,8)
  b(x,2.166,z,.691,.024,.691,gilt)
  b(x,2.205,z,.766,.071,.766,walnut,8)
 }
 function window(z){
  const x=-W,y=2.193,r=1.221
  wall(x+.21,z,.479,2.976,.78)
  const p=(j,d)=>[x+.114,y+sin(j*pi/12)*d,z+cos(j*pi/12)*d]
  side(x+.106,.781,z,r*2,1.416,0x98b1c6,-1)
  for(let j=0;j<12;j++){
   m.tri([x+.114,y,z],p(j,r),p(j+1,r),0x819db4,-1)
   q(p(j,r),p(j+1,r),p(j+1,r+.167),p(j,r+.167),walnut)
   if(j%3===0)line([x+.154,y,z],p(j,r),.039,ink)
  }
  for(let i of [-1,1])b(x+.166,1.491,z+r*i,.126,1.51,.138,walnut,8)
  for(let i=-1;i<=1;i++)b(x+.172,1.47,z+i*.581,.089,1.537,.047,ink)
  for(let h of [1.525,y])b(x+.183,h,z,.089,.066,r*2,ink)
  b(x+.21,.724,z,.479,.106,2.976,walnut,8)
  b(x+.135,.396,z,.278,.647,2.772,walnut,8)
  for(let j=-10;j<=10;j++)side(x+.276,.113,z+.122*j,.066,.489,ink,10)
  // Narrow opaque lead strips behind frost. The pale reflection falls
  // across the aisle, broken by the mullions and by the parquet border.
  for(let j=0;j<4;j++){
   const t=z-1.144+j*.594
   for(let i of [0,1]){
    let l=x+.342+i*1.52
    const v=t-.31*i
    for(let [X,Z] of [[l,v],[l+1.467,v-.3],[l+1.467,v+.223],[l,v],[l+1.467,v+.223],[l,v+.518]])
     m.point([X,.013,Z],i?0xcbd6e1:0xe1e7f2,22,(X+W)/1.77,(Z-N)/1.77)
   }
  }
 }
 // The spiral is a closed display in an old brick niche. The pierced
 // risers are strips of cast iron, with open spaces between the leaves.
 function spiral(){
  const z=N-.664,r=1.542,iron=0x383537
  for(let j=0;j<16;j++){
   const p=(i,h)=>[r*cos(i*pi/16),h,z-r*sin(i*pi/16)]
   q(p(j,0),p(j+1,0),p(j+1,5),p(j,5),0xb98570,7,.21,2.2)
  }
  b(0,4.466,z-.253,3.073,.089,3.439,coal)
  b(0,.045,z-.416,3.083,.137,2.252,0x35312d)
  for(let i of [-1,1]){
   b(i*1.885,2.028,N-.482,.796,4.196,1.216,0xca9782,7)
   for(let y of [.072,2.253])b(i*1.886,y,N+.105,.859,.15,.317,stone,6)
  }
  m.cone(0,.04,z,.107,.099,4.467,iron,10,10)
  m.cone(0,.039,z,.303,.15,.216,ink,12)
  const p=(a,r,y)=>[cos(a)*r,y,z+sin(a)*r],step=pi/7
  for(let j=0;j<22;j++){
   const a=.832+j*step,h=.174+j*.201
   const pt=(i,r,v=0)=>p(a+i*step,r,h+v)
   // Radiating treads, filigree risers and the helical front rim.
   for(let r of [.166,.371,.929,1.208])line(pt(0,r),pt(1,r),.037,iron)
   for(let k=0;k<5;k++)line(pt(k/5,.107),pt(k/5,1.185),k?.033:.046,iron)
   line(pt(0,1.2),pt(0,1.2,-.192),.034,iron)
   for(let i=0;i<5;i++){
    const v=.149+i*.209
    const a=pt(0,v,-.182),b=pt(0,v+.194,-.02)
    line(a,b,.032,iron)
    m.tri(a,b,pt(0,v+.041,-.054),0x76604d)
    m.tri(a,b,pt(0,v+.148,-.167),iron)
    line(pt(.438,v+.097),pt(.887,v+.224),.018,0x927459)
   }
  }
  wall(0,N+.143,4.727,1.649,4.2)
  for(let i of [-1,1]){
   m.cone(i*1.363,0,N+1.008,.162,.065,.132,bronze)
   m.cone(i*1.363,.106,N+1.008,.039,.037,.836,gilt)
   m.cone(i*1.363,.917,N+1.008,.09,.033,.116,gilt)
  }
  for(let i=-5;i<5;i++){
   const p=j=>[j*.271,.664+.239*(j/5)**2,N+1.016]
   line(p(i),p(i+1),.039,wine)
  }
  m.shadow(0,.044,N+.39,5.616,3.07)
  bulb(-.67,2.638,N-.65,4.87,0xcb9470)
  bulb(.87,2.79,N+.804,4.28,0x98b0c1)
 }
 function counter(){
  const x=W-.974,z=4.638
  b(x,.474,z,1.503,.921,4.136,walnut,8)
  b(x,.968,z,1.652,.079,4.258,0x5a2c28)
  b(x,.92,z,1.61,.043,4.223,gilt)
  b(x,.093,z,1.614,.133,4.203,ink)
  wall(x,z,1.621,4.215,1.017)
  for(let j of [-1,0,1]){
   side(x-.768,.224,z+j*1.313,1.161,.566,bronze)
   side(x-.776,.251,z+j*1.313,1.101,.512,sea,5)
  }
  m.shadow(x,.045,z,3.734,6.127)
  b(x,1.063,z+.313,.462,.093,.386,walnut,8)
  b(x,1.129,z+.313,.437,.052,.376,ivory,14)
  b(x+.005,1.312,z-.856,.104,.62,.592,ink,10)
  b(x-.056,1.349,z-.856,.016,.372,.534,0x304352,12)
  b(x-.067,1.058,z-.856,.012,.014,.032,0x974c34,-1)
  m.glow(x-.089,1.058,z-.856,.075,0xb5492e)
  m.cone(x-.385,1.013,z+.924,.081,.069,.056,bronze,9)
  m.cone(x-.385,1.069,z+.924,.059,.084,.257,walnut,8)
  for(let i=-1;i<=1;i++)line([x-.386,1.212,z+.924],[x-.383,1.513+i*.023,z+.924+i*.074],.014,i?gilt:wine)
  b(x-.218,1.03,z-.847,.203,.053,.507,coal)
  for(let j=0;j<6;j++)m.flat(x-.169,1.013+j*.002,z+1.261+j*.081,.439,.271,ivory,14,.418)
  // Brass service bell, plunger and a fan of punched admission slips.
  const X=x-.514,Z=z-.198
  m.shadow(X,1.012,Z,.384,.392)
  const rings=[[1.009,.122,coal],[1.032,.121,ink],[1.049,.101,gilt],[1.057,.089,coal],
    [1.062,.105,bronze],[1.082,.102,gilt],[1.127,.084,gilt],[1.151,.053,gilt],[1.16,.019,bronze],
    [1.189,.012,ink],[1.192,.031,gilt],[1.205,.029,gilt],[1.207,0,gilt]]
  for(let i=1;i<rings.length;i++)m.cone(X,rings[i-1][0],Z,rings[i-1][1],rings[i][1],rings[i][0]-rings[i-1][0],rings[i][2],20)
  for(let i=0;i<5;i++){
   const Y=1.013+i*.003,u=X+.037*i
   m.flat(u,Y,z+.294,.196,.109,i%2?0xb7bdac:ivory)
   m.flat(u-.071,Y+.001,z+.294,.012,.107,wine)
   m.cone(u-.086,Y+.001,z+.31,.006,.006,.001,ink,7)
  }
  bulb(X+.09,2.426,z+.06,2.91,0xffcf85)
  m.label(x-.786,.524,z,1.021,.239,'КАССА','#e2c99e','#3c3830',-pi/2,'wood')
 }
 // Paint in a 320 by 180 local plane. Layers are separated by a fraction
 // of a millimetre. The varnish, gilt frame and relief all take torchlight.
 function panel(x,z,id){
  const flood=id==='flood',y=1.872,w=2.98,h=1.68
  wall(x,z,w+.41,.18,2.92)
  let seed=flood?614:13
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  b(x,y,z-.105,w+.41,h+.414,.183,walnut,8)
  b(x,y,z+.012,w,h,.054,walnut,8)
  for(const [d,t,k] of [[.352,-.01,bronze],[.292,.004,gilt],[.213,.019,walnut],[.117,.028,bronze],[.068,.037,0xe9c579]]){
   for(let j of [-1,1]){
    face(x,y+j*(h+d)/2-.037,z+t,w+d+.072,.076,k)
    face(x+j*(w+d)/2,y-(h+d)/2,z+t,.074,h+d,k)
   }
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const u=x+i*(w/2+.116),v=y+j*(h/2+.116)
   q([u-.088,v,z+.046],[u,v-.084,z+.045],[u+.088,v,z+.046],[u,v+.084,z+.048],gilt)
  }
  let layer=0
  const pt=(u,v)=>[x+(u-160)*w/320,y+(90-v)*h/180,z+.042+.0013*layer]
  const poly=(k,...v)=>{
   layer+=.06
   for(let i=2;i<v.length-2;i+=2)m.tri(pt(v[0],v[1]),pt(v[i],v[i+1]),pt(v[i+2],v[i+3]),k)
  }
  const bar=(k,u,v,width,height)=>poly(k,u,v,u+width,v,u+width,v+height,u,v+height)
  const grad=(j,t,lo,hi)=>{
   for(let [a,b,k]of [[0,j,lo],[320,j,lo],[320,t,hi],[0,j,lo],[320,t,hi],[0,t,hi]])m.point(pt(a,b),k,0,a/320,b/180)
  }
  function disk(u,v,r,k,n=22){
   layer+=.06
   const f=i=>pt(u+r*cos(i*2*pi/n),v+r*sin(i*2*pi/n))
   for(let i=0;i<n;i++)m.tri(pt(u,v),f(i),f(i+1),k)
  }
  const pale=0xe6cc9f,black=0x1d1b20
  if(flood){
   grad(0,116,0x29354a,0xd89069)
   grad(116,180,0x668396,0x192735)
   layer++
   disk(210,73,25,0xffdba6,28)
   for(let i=0;i<48;i++){
    const u=rand()*258,v=rand()*77
    bar(i%2?0x536171:0x786877,u,v,10+rand()*51,.52+rand()*2.2)
   }
   for(let i=0;i<26;i++){
    const u=i*12,v=82+rand()*28
    bar(0x64636a,u,v,14,116-v)
    poly(0x746565,u,v,u+14,v,u+6,v-10)
   }
   layer++
   // A spire and a stepped gable, with only the roof above the flood.
   poly(0x282e3a,65,112,65,77,76,15,88,77,88,112)
   poly(0x444555,68,76,76,15,75,78)
   poly(0x594348,85,81,138,84,157,102,85,101)
   bar(0x313541,78,101,77,15)
   for(let j=0;j<6;j++)bar(0x101c27,92+j*10,105,4,10)
   poly(0x404350,54,112,72,88,91,112)
   layer++
   disk(76,78,6.51,0x151725,16)
   disk(76,78,5.87,0xdead76,16)
   layer++
   bar(black,75.61,73,.81,5.74)
   bar(black,76,77.69,3.54,.79)
   for(let j=0;j<12;j++)disk(76+4.916*cos(pi*j/6),78+4.916*sin(pi*j/6),.403,black,4)
   bar(0x2a2a2d,75,7,1.1,14)
   bar(0x2a2a2d,72,9,7,.9)
   for(const i of [0,1,2,3]){
    const u=240+i*21,v=87-i*6
    bar(0x3f343a,u,v,12,116-v)
    poly(0x302a2b,u,v,u+12,v,u+7,v-11)
    for(let j=0;j<3;j++)bar(black,u+3,v+4+j*6,4,4)
   }
   layer++
   poly(black,0,85,19,90,35,102,98,111,125,117,0,117)
   for(let i=0;i<124;i++){
    let u=rand()*296,v=117+rand()*62
    const glow=abs(u-206)<rand()*26
    bar(glow?0xd89a69:i%2?0x8a8882:0x364459,u,v,rand()*21+2,.41+rand()*.84)
   }
   layer++
   poly(0x181a24,172,140,225,139,220,145,182,146)
   bar(black,199,124,1.7,17)
   bar(black,196,126,11,1.8)
   disk(204,131,3.8,0xb05a37,8)
   layer++
   disk(204,131,1.99,0xffdd85,8)
   for(let i=0;i<10;i++)bar(0xe4a361,199+rand()*9,148+i*2.7,rand()*7,.92)
   poly(0x161b23,0,156,67,169,113,179,0,180)
   // Gold ground shows through the water damage. The broken line on
   // the exposed gesso joins the crypt to the steps of the castle.
   layer++
   const route=[[80,170],[119,170],[132,174],[149,168],[206,168],[235,173],[261,173],[266,165],[277,165]]
   for(let i=1;i<route.length;i++){
    const [x,y]=route[i-1],[u,v]=route[i]
    poly(0x917143,x,y,u,v,u,v+.64,x,y+.82)
    if(i===1||i===8)disk(i===1?x:u,i===1?y:v,1.376,pale,6)
   }
   for(let i=0;i<42;i++){
    const x=112+rand()*173,y=179-rand()*6.2
    poly(i%2?0x98734a:0x5d4834,x,180,x+4.3*rand(),180,x+1.827,y)
   }
  }else{
   grad(0,180,0x443637,0xca8b57)
   layer++
   bar(0x28202a,101,79,118,101)
   disk(160,79,59,0x28202a,32)
   layer++
   disk(160,79,53,0x9a6f53,32)
   bar(0x9a6f53,107,79,106,82)
   layer++
   bar(black,112,79,96,101)
   disk(160,79,48,black,26)
   layer++
   disk(160,73,23,0xb85b3f,24)
   layer++
   for(let j=0;j<6;j++)bar(j%2?black:0x624437,46-j*4,144+j*6,228+j*8,6)
   for(let sign of [-1,1]){
    const X=x=>sign===1?x:320-x
    const shape=(k,...points)=>poly(k,...points.map((v,i)=>i%2?v:X(v)))
    const plane=(k,j,t,w,h)=>bar(k,X(j),t,sign*w,h)
    plane(0x423136,17,0,23,154)
    plane(0xb28152,18,0,4,154)
    plane(black,9,133,109,47)
    plane(0xcf965d,8,131,111,5)
    plane(0x62493a,20,139,85,41)
    shape(0x43332e,33,131,33,103,63,59,95,72,103,129)
    layer++
    disk(X(80),64,37,0x33262b,17)
    disk(X(53),109,21,0x362b2d,13)
    for(let j=0;j<23;j++){
     let a=j*2*pi/23,r=33+rand()*11
     const P=(u,d)=>[80+d*cos(u),64+d*sin(u)]
     shape(j%3?0x543a32:0x815338,...P(a,13),...P(a+.227,r),...P(a-.14,21))
    }
    layer++
    shape(0x956442,66,47,83,41,102,49,107,67,96,78,76,69)
    shape(0xcf9d63,83,44,103,49,107,65,97,62)
    shape(black,78,55,90,57,85,60)
    shape(black,103,51,98,56,103,57)
    shape(0x33252a,94,62,107,62,101,67)
    shape(0xa37c52,82,74,107,71,99,81,89,82)
    shape(black,76,92,98,85,113,92,108,119,95,133,78,115)
    layer++
    shape(0x594036,78,94,99,88,110,95,105,116,95,129,81,113)
    shape(0xb48552,72,75,83,87,100,86,101,94,86,98,70,94)
    plane(0x785034,51,104,10,26)
    plane(0xb48552,50,125,18,5)
    for(let j=0;j<3;j++)plane(pale,89+j*4,89,2,6)
    plane(pale,83,56,3,1)
    layer++
    if(sign>0){
     shape(0x837364,80,96,98,93,108,96,104,114,95,126,82,111)
     shape(0xb5b8ab,83,101,102,94,105,95,82,106)
     shape(0x5b625d,84,108,107,99,104,114,94,124)
     layer++
     // Tiny reflected figure, identifiable by the scarf.
     disk(95,102,4.78,0x312525,9)
     plane(0xbd8b65,92,102,6,5)
     shape(0x483432,85,110,94,106,103,109,102,115,95,125,86,114)
     shape(0xb93b31,90,106,99,105,100,109,92,109)
     shape(0xdd4d39,90,107,92,109,90,117,87,114)
     plane(black,93,103,1.6,.7)
     plane(black,96,103,1.6,.7)
    }else{
     for(let i of [87,93,99])plane(0x3e2d27,i,96,1.12,i===93?29:19)
     plane(0x9c7951,84,100,20,2.1)
     plane(0x9c7951,86,113,15,2.1)
     plane(black,90,101,8,13)
     plane(0x77523c,92,101,5,13)
     for(let x of [88,100])for(let y of [101,114])disk(X(x),y,1.14,pale,6)
    }
    layer++
   }
  }
  const title=flood?'РАЗЛИВ':'ЩИТОДЕРЖАТЕЛИ'
  b(x,.658,z-.066,.996,.181,.206,bronze)
  m.label(x,.665,z+.049,.932,.153,title,'#eedabb','#352a23',0,'wood')
  b(x,3.135,z+.309,1.024,.082,.107,ink,10)
  for(let j of [-1,1])line([x+j*.342,3.244,z-.164],[x+j*.342,3.136,z+.303],.023,bronze)
  b(x,3.088,z+.319,.934,.023,.084,0xe3c699,-1)
  bulb(x,2.552,z+1.151,4.744,flood?0xc0caca:0xe9bd8f)
  spots.push({x,z:z+.426,kind:'exhibit',id,pos:[x,y,z+.08],yaw:0})
 }
 // Border, parquet, exit doors, two side aisles and a continuous
 // arcade. Only the objects that reach the actor have collision planes.
 m.flat(0,0,cz,2*W,L,0xcac0b2,22,1.77)
 for(let s of [-1,1]){
  const X=W*s
  b(X,2.079,cz,.148,4.23,L,teal,6,3.8)
  wall(X,cz,.258,L,4.4)
  m.flat(s*(A-.008),.008,cz,.764,L,walnut,8)
  m.flat(s*(A-.509),.011,cz,.053,L,gilt)
  m.flat(s*(W-.399),.009,cz,.598,L,walnut,8)
  for(const [h,w,k] of [[.105,.192,walnut],[.726,.066,gilt],[.81,.091,walnut]]){
   b(X-s*.117,h,cz,.193,w,L,k)
  }
  b(X-s*.067,.412,cz,.177,.702,L,walnut,8)
  b(s*(A+1.994),2.084,N,4.237,4.243,.212,0x8e7563,6,3.66)
  b(s*(A+1.994),.247,N+.082,4.347,.498,.144,walnut,8)
  panel(s*(A+2.03),N+.264,s<0?'lions':'flood')
 }
 for(let z of [N,S])wall(0,z,2*W,.239,4.21)
 wall(0,S-.21,2.42,.25,2.48)
 b(0,2.122,S,W*2,4.29,.168,teal,6)
 b(0,1.298,S-.102,2.341,2.598,.187,walnut,8)
 for(let i of [-1,1]){
  face(i*.516,.016,S-.227,1.014,2.248,0xae7950,26)
  b(i*.105,1.188,S-.287,.061,.421,.089,gilt)
  b(i*1.127,1.242,S-.202,.152,2.48,.142,bronze)
 }
 b(0,2.344,S-.189,2.308,.143,.193,walnut,8)
 b(0,2.625,S-.179,1.083,.372,.204,bronze)
 m.label(0,2.594,S-.284,1.018,.281,'ВЫХОД','#fff4d8','#165744',pi,'way')
 b(0,2.802,S-.234,.627,.057,.118,0xadedd1,-1)
 m.glow(0,2.738,S-.398,.397,0x7fbea3)
 spots.push({x:0,z:S-.46,kind:'exit',pos:[0,1.16,S-.33],yaw:pi})
 bulb(0,2.652,S-.837,4.321,0x97b09e)
 // The main saloon rises past the ambulatory to a coffered ceiling.
 // Side vaults support the balcony. Nothing spans the nave at first-floor height.
 b(0,9.792,cz,W*2,.24,L,0x714734,8)
 for(let s of [-1,1]){
  b(s*W,6.918,cz,.213,5.697,L,stone,6)
  b(s*(A+W)/2,4.223,cz,W-A,.223,L,stone,6)
  for(const [y,h,k] of [[4.13,.37,stone],[4.368,.104,walnut],[4.95,.139,ivory],[5.06,.062,gilt],[9.21,.481,stone],[9.47,.128,gilt]])
    b(s*A,y,cz,.482,h,L,k)
  for(let i=0;i<94;i++)m.cone(s*A,4.393,S-(i+.5)*L/94,.062,.047,.55,ivory,7)
  const end=s===1?S:N
  b(0,6.976,end,2*W,5.791,.235,stone,6)
  b(0,4.153,end-s*.124,2*W,.214,.409,walnut,8)
  for(let j=-2;j<=2;j++){
    const x=j*1.607
    b(x,6.89,end-s*.139,1.403,3.91,.121,bronze)
    b(x,6.89,end-s*.214,1.268,3.739,.065,0x705349,8)
    for(let k=0;k<12;k++){
     const p=i=>[x+.705*cos(i*pi/12),8.132+.681*sin(i*pi/12),end-s*.288]
     line(p(k),p(k+1),.072,ivory)
    }
  }
 }
 for(let s of [-1,1])b(s*3.108,2.067,N,1.738,4.22,.209,0x926f54,6)
 for(let x=-4;x<=4;x++)b(x*1.984,9.538,cz,.151,.277,L,walnut,8)
 for(let j=0;j<=14;j++)b(0,9.517,S-j*D/2,2*W,.252,.178,walnut,8)
 for(let i=0;i<=7;i++){
  const z=S-i*D
  for(let s of [-1,1]){
   pillar(A*s,z)
   m.cone(s*A,4.423,z,.272,.211,3.384,ivory,16)
   for(let h of [4.51,5.09,7.618,7.719])m.cone(s*A,h,z,.313,.349,.112,gilt,14)
   b(s*A,7.872,z,.756,.207,.747,walnut,8)
   arch(s*(W+A)/2,z,W-A,false)
   if(i<7)vault(s*(W+A)/2,z-D/2,W-A,D)
  }
  if(i===7)break
  const v=z-D/2
  for(let s of [-1,1]){
   arch(A*s,v,D,true)
   const x=s*(W-.13)
   b(x+s*.034,5.215,v,.082,.088,2.57,walnut,8)
   side(x,5.233,v,2.451,2.14,0x8097ad,-1)
   for(let j=0;j<12;j++){
    const p=(u,r)=>[x,7.366+r*sin(u*pi/12),v+r*cos(u*pi/12)]
    m.tri([x,7.366,v],p(j,1.226),p(j+1,1.226),0xa4b5c1,-1)
    q(p(j,1.226),p(j+1,1.226),p(j+1,1.358),p(j,1.358),walnut)
    const high=k=>[s*A,7.96+1.31*sin(k*pi/12),v+D/2*cos(k*pi/12)]
    line(high(j),high(j+1),.239,ivory)
   }
   for(let j=-2;j<=2;j++)b(x-s*.046,6.31,v+.603*j,.092,2.19,.067,walnut)
   for(let h of [5.232,6.34,7.369])b(x-s*.044,h,v,.089,.073,2.516,walnut)
  }
  window(v)
  if(i===1||i===4){
   line([0,9.611,v],[0,6.839,v],.063,bronze)
   for(let k of [0,1,2]){
    const r=1.531-k*.417,y=5.963+k*.482,n=18-k*4
    m.cone(0,y-.229,v,r*.67,r,.239,gilt,24)
    for(let j=0;j<n;j++){
     const pt=(i,R,H)=>[R*cos(i*2*pi/n),H,v+R*sin(i*2*pi/n)]
     const [u,,w]=pt(j,r,y)
     line(pt(j,r,y),pt(j,r*.39,y+.799),.027,bronze)
     line(pt(j,r,y),pt(j+.5,r,y-.357),.021,ivory)
     line(pt(j+1,r,y),pt(j+.5,r,y-.357),.021,ivory)
     m.cone(u,y,w,.073,.023,.254,0xffdb9b,7,-1)
     m.cone(u,y-.445,w,.009,.071,.168,ivory,6)
     if(j%3===0)m.glow(u,y+.169,w,.64,0xfec580)
    }
   }
   m.cone(0,4.854,v,.133,1.05,.889,0xdfc49d,24)
   m.glow(0,5.467,v,3.18,0xe3aa67)
   bulb(.086,4.667,v,9.897,0xf2bc86)
  }
  // Small coastal landscapes on the wall across from the windows.
  for(let j of [-1,1]){
   const Z=v+.825*j,x=W-.103
   b(x+.017,1.82,Z,.036,1.098,1.28,walnut,8)
   side(x,1.273,Z,1.276,1.093,walnut)
   side(x-.00342,1.324,Z,1.191,.985,gilt)
   side(x-.00594,1.351,Z,1.112,.924,ivory)
   const n=i*2+(j>0?1:0)
   const sky=[0xb89263,0x86989b,0x69667a,0x967965,0xa04d38,0x96402b,0x56656f,0x97756a][n%8]
   const sea=[0x304859,0x243945,0x403842,0x42404d][i%4]
   side(x-.00774,1.419,Z,.963,.784,sky,5)
   const u=Z+.261*sin(n),V=2.002+.046*cos(n),r=.064+.019*sin(i)
   const ray=a=>[x-.009,V+r*sin(a*pi/7),u+r*cos(a*pi/7)]
   for(let k=0;k<14;k++)m.tri(ray(k),ray(k+1),[x-.009,V,u],j===1?0xe9ccb2:0xbba16c)
   side(x-.00954,1.422,Z,.965,.362,sea)
   if(n%3===0){
    const U=Z+.139*cos(n)
    m.tri([x-.01116,1.782,U-.284],[x-.01116,1.782,U],[x-.01116,2.151,U],j<0?0xdec594:0x2d2726)
    m.tri([x-.01116,1.778,U+.016],[x-.01116,1.778,U+.201],[x-.01116,2.117,U+.016],0x773b2d)
    side(x-.01404,1.719,U-.024,.521,.049,ink)
   }else if(n%3===1){
    for(let t=-3;t<=3;t++){
     const U=Z+.129*t,h=.092+.042*cos(t*n)
     side(x-.01314,1.73,U,.112,h,ink)
     m.tri([x-.01332,1.73+h,U-.057],[x-.01332,1.73+h,U+.057],[x-.01332,1.73+h+(t===i?.211:.052),U],ink)
     side(x-.01458,1.748,U,.025,.038,gilt)
    }
   }else{
    for(let k=0;k<6;k++){
     const h=.029+.023*cos(k)
     side(x-.0135,1.772+k*.045,Z+j*.188,.123-k*.009,.046,k%2?ivory:wine)
     side(x-.01494,1.773+k*.045,Z-j*.123,.124,h,0x201e24)
    }
    side(x-.01404,2.045,Z+j*.188,.146,.06,ink)
    side(x-.0144,2.054,Z+j*.188,.075,.037,ivory)
   }
   for(let k=0;k<9;k++)side(x-.01512,1.457+.031*k,Z+.246*sin(i+j+k),.12+.099*cos(n+k),.011,0xb79c75)
   b(x-.011,1.155,Z,.092,.111,.399,bronze)
   side(x-.059,1.113,Z,.362,.084,stone)
  }
 }
 bulb(-6.43,2.142,-7.24,8.146,0x9ec1e6)
 counter()
 spiral()
 // Fixed lenses are chosen with some overlap between neighbouring bays.
 // Reject a shot if a column would hide the actor or clip the lens.
 let last=-1,active=null
 function camera(x,z,yaw){
  const sign=x<0?-1:1,ax=abs(x)
  const id=z< -5.133&&ax>2.066?sign*3:z< -3.155&&ax<2.066?4:
   ax>2.449?sign*2:z>3?1:z>-.934?0:5
  const views=z< -8?[[x*.71,1.485,z+5.25],[x*.75,2.268,z-4.91]]:id===4?[[1.927,1.166,-2.917],[-1.85,2.346,-3.058]]:abs(id)===3?
   [[6.086*sign,1.089,-3.458],[3.139*sign,1.234,-3.307]]:
   abs(id)===2?[[sign*5.25,2.236,min(7.185,z+4.19)],[sign*3.22,2.29,max(-7.496,z-4.52)]]:
   id===1?[[.373,.86,7.316],[-1.621,2.138,2.159]]:
   id===0?[[-1.47,1.436,6.638],[1.735,1.178,-3.22]]:
   [[1.661,1.461,1.318],[-1.7,2.55,-6.733]]
  function clear(c,limit){
   const dx=c[0]-x,dz=c[2]-z,d=hypot(dx,dz)
   if(d<limit||d>7.72||abs(c[0])>W-.383||c[2]<N+.388||c[2]>S-.264)return false
   for(const [u,v,w,h] of walls){
    const l=w/2+.116,r=h/2+.116
    const a=(u-x-l)/(dx||.00001),b=(u-x+l)/(dx||.00001)
    const p=(v-z-r)/(dz||.00001),q=(v-z+r)/(dz||.00001)
    if(max(min(a,b),min(p,q),0)<min(max(a,b),max(p,q),1))return false
   }
   return true
  }
  if(Number.isFinite(yaw)){
   // From the centre of the bay both the painting and the visitor stay in
   // view. Turning in front of the canvas must not reverse the shot.
   if(z< -16.35&&ax>4.49){
    const c=[sign*6.19,2.38,-13.12]
    c.frame=[sign*6.19,1.29,-18.1]
    if(clear(c,2)){c.tripod=true;return c}
   }
   if(ax<2.8&&z>-.84&&z<5.19){
    const c=[-1.47,2.38,7.02]
    if(clear(c,2.1)){c.tripod=true;return c}
   }
   const c=[x-3.73*sin(yaw+.105),2.18,z+3.73*cos(yaw+.105)]
   c.aim=[x+.91*sin(yaw),1.19,z-.91*cos(yaw)]
   return c
  }
  if(last===id&&active&&clear(active,2.144))return active.slice()
  last=id
  for(let c of views)if(clear(c,2.206)){active=c;return c.slice()}
  for(let d of [4.533,3.176,2.339,1.632])for(let i=0;i<16;i++){
   const a=(i%2?-1:1)*Math.ceil(i*.5)*pi/8
   let c=[x+d*sin(a),d>3?1.993:1.518,z+d*cos(a)]
   if(clear(c,d-.01)){active=c;return c.slice()}
  }
  active=null
  return [x*.912,2.04,z*.88]
 }
 // The counter and dedicated exhibit lights also contribute to the bake.
 const lightsAt=p=>lights.slice().sort((a,b)=>distance(a,p)-distance(b,p)).slice(0,8)
 const distance=(a,p)=>((p.x-a[0])**2+(p.z-a[2])**2+1)/(a[3]*a[3])
 const occluders=walls.filter(b=>b[4]>1.08).map(([x,z,w,d,h])=>[x-w/2,x+w/2,z-d/2,z+d/2,h])
 const space={occluders,overhead:[]}
 const frames=[[-W,-A],[-A,A],[A,W]].map(([l,r])=>({l,r,n:N,s:S}))
 return {walls,spots,frames,sight:roomSight(m.v),sources:lights,lights:lightsAt({x:0,z:5}),lightsAt,camera,lensSpace:()=>space}
}
